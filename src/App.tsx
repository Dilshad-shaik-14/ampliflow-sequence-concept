import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CampaignDrafter, type DraftStage } from './components/CampaignDrafter'
import { FeatureBento } from './components/FeatureBento'
import { HeroSection } from './components/HeroSection'
import { McpAndUseCases } from './components/McpAndUseCases'
import { Navbar } from './components/Navbar'
import { PinnedSequenceStory } from './components/PinnedSequenceStory'
import { RationaleDrawer } from './components/RationaleDrawer'
import { SafetyStage } from './components/SafetyStage'
import { SequenceFlow } from './components/SequenceFlow'
import {
  CAMPAIGN_PRESETS,
  type PersonaId,
  shouldIgnoreShortcut,
} from './data/campaigns'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const [persona, setPersona] = useState<PersonaId>('founders')
  const [prompt, setPrompt] = useState(CAMPAIGN_PRESETS.founders.defaultPrompt)
  const [draftStage, setDraftStage] = useState<DraftStage>('ready')
  const [draftStepIndex, setDraftStepIndex] = useState(3)
  const [draftRunId, setDraftRunId] = useState(0)
  const [personaSwitchId, setPersonaSwitchId] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Track active drafting timers so rapid persona switches / re-drafts never leak stale states
  const timersRef = useRef<number[]>([])
  const workbenchRef = useRef<HTMLDivElement | null>(null)
  const appRef = useRef<HTMLDivElement | null>(null)

  const clearDraftTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => clearDraftTimers()
  }, [clearDraftTimers])

  const runDraftSequence = useCallback(() => {
    clearDraftTimers()
    setDraftRunId((id) => id + 1)
    setDraftStage('drafting')
    setDraftStepIndex(0)

    timersRef.current.push(
      window.setTimeout(() => setDraftStepIndex(1), 220),
      window.setTimeout(() => setDraftStepIndex(2), 440),
      window.setTimeout(() => {
        setDraftStepIndex(3)
        setDraftStage('ready')
      }, 680),
    )
  }, [clearDraftTimers])

  const handleSelectPersona = useCallback(
    (nextPersona: PersonaId) => {
      setPersona(nextPersona)
      setPersonaSwitchId((n) => n + 1)
      setPrompt(CAMPAIGN_PRESETS[nextPersona].defaultPrompt)
      runDraftSequence()
    },
    [runDraftSequence],
  )

  // Keyboard shortcuts: D (draft) and 1/2/3 (switch audience)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return
      const key = e.key.toLowerCase()
      if (key === 'd') {
        e.preventDefault()
        runDraftSequence()
      } else if (key === '1') {
        e.preventDefault()
        handleSelectPersona('founders')
      } else if (key === '2') {
        e.preventDefault()
        handleSelectPersona('recruiters')
      } else if (key === '3') {
        e.preventDefault()
        handleSelectPersona('agencies')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleSelectPersona, runDraftSequence])

  // Once-only staggered rise reveal for content blocks (respects reduced motion)
  useEffect(() => {
    if (!appRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      blocks.forEach((el) => {
        gsap.from(el, {
          y: 16,
          opacity: 0,
          duration: 0.24,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        })
      })
    }, appRef)

    return () => ctx.revert()
  }, [])

  const handleJumpToWorkbench = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    workbenchRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
    const input = document.getElementById('campaign-prompt')
    if (input instanceof HTMLInputElement) {
      window.setTimeout(() => input.focus({ preventScroll: true }), reduced ? 0 : 320)
    }
  }

  const handleLoadPersonaFromUseCase = (nextPersona: PersonaId) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    handleSelectPersona(nextPersona)
    workbenchRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <div
      ref={appRef}
      className="min-h-screen bg-[#fafafa] text-[#171717]"
    >
      <Navbar
        onTryWorkbench={handleJumpToWorkbench}
        onOpenRationale={() => setDrawerOpen(true)}
      />

      <HeroSection
        persona={persona}
        personaSwitchId={personaSwitchId}
        onSelectPersona={handleSelectPersona}
        onTryWorkbench={handleJumpToWorkbench}
        onOpenRationale={() => setDrawerOpen(true)}
      />

      <main className="space-y-0">
        <div
          id="workbench"
          ref={workbenchRef}
          className="mx-auto max-w-[1200px] scroll-mt-20 space-y-8 px-4 py-10 sm:px-6 sm:py-14"
        >
          <CampaignDrafter
            selectedPersona={persona}
            prompt={prompt}
            draftStage={draftStage}
            draftStepIndex={draftStepIndex}
            onSelectPersona={handleSelectPersona}
            onPromptChange={setPrompt}
            onDraft={runDraftSequence}
          />

          <SequenceFlow
            persona={persona}
            draftStage={draftStage}
            draftRunId={draftRunId}
          />
        </div>

        {/* Pinned 5-state scroll story */}
        <PinnedSequenceStory />

        {/* Pale-blue uneven Bento grid */}
        <FeatureBento />

        {/* Act 2: Full-width solid ink-black safety section */}
        <SafetyStage />

        {/* Act 3: MCP AI assistant preview + linked use cases */}
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
          <McpAndUseCases
            activePersona={persona}
            onLoadPersona={handleLoadPersonaFromUseCase}
          />
        </div>
      </main>

      <footer className="mt-8 border-t border-[#e5e5e5] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-6 text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[#171717]">
              Ampliflow Sequence Concept · Built by DilshadShaik
            </p>
            <p>
              Unofficial concept created for the Frontend Developer Intern (vibe
              code) application — not affiliated with Ampliflow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://ampliflow.in"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#525252] hover:text-[#171717]"
            >
              Visit ampliflow.in
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 font-medium text-[#171717] transition-colors hover:bg-[#f0f0f0]"
            >
              Open rationale drawer
            </button>
          </div>
        </div>
      </footer>

      <RationaleDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  )
}

export default App
