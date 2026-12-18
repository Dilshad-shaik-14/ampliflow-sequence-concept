import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  CheckCircle2,
  Clock,
  MessageSquareReply,
  PauseCircle,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import {
  CAMPAIGN_PRESETS,
  VERIFIED_SAFETY_RULES,
  type PersonaId,
  type SampleLead,
  shouldIgnoreShortcut,
} from '../data/campaigns'
import type { DraftStage } from './CampaignDrafter'

interface SequenceFlowProps {
  persona: PersonaId
  draftStage: DraftStage
  draftRunId: number
}

type TokenMode = 'template' | 'preview'
type SimState = 'idle' | 'running' | 'paused_on_reply'

interface SimRun {
  runKey: string
  status: SimState
  activeStep: number
}

const TOKEN_REGEX = /(\{\{firstName\}\}|\{\{company\}\}|\{\{role\}\})/g

function renderMessageWithTokens(
  template: string,
  mode: TokenMode,
  lead: SampleLead,
) {
  const parts = template.split(TOKEN_REGEX)
  return parts.map((part, index) => {
    if (part === '{{firstName}}') {
      return mode === 'template' ? (
        <span
          key={index}
          className="rounded bg-[#EEF0FE] px-1 py-0.5 font-mono text-[12px] font-medium text-[#2F37D9]"
        >
          {'{{firstName}}'}
        </span>
      ) : (
        <span
          key={index}
          className="border-b-2 border-[#2F37D9] bg-[#EEF0FE]/60 px-1 py-0.5 font-semibold text-[#171717]"
        >
          {lead.firstName}
        </span>
      )
    }

    if (part === '{{company}}') {
      return mode === 'template' ? (
        <span
          key={index}
          className="rounded bg-[#EEF0FE] px-1 py-0.5 font-mono text-[12px] font-medium text-[#2F37D9]"
        >
          {'{{company}}'}
        </span>
      ) : (
        <span
          key={index}
          className="border-b-2 border-[#2F37D9] bg-[#EEF0FE]/60 px-1 py-0.5 font-semibold text-[#171717]"
        >
          {lead.company}
        </span>
      )
    }

    if (part === '{{role}}') {
      return mode === 'template' ? (
        <span
          key={index}
          className="rounded bg-[#EEF0FE] px-1 py-0.5 font-mono text-[12px] font-medium text-[#2F37D9]"
        >
          {'{{role}}'}
        </span>
      ) : (
        <span
          key={index}
          className="border-b-2 border-[#2F37D9] bg-[#EEF0FE]/60 px-1 py-0.5 font-semibold text-[#171717]"
        >
          {lead.role}
        </span>
      )
    }

    return <span key={index}>{part}</span>
  })
}

export function SequenceFlow({
  persona,
  draftStage,
  draftRunId,
}: SequenceFlowProps) {
  const preset = CAMPAIGN_PRESETS[persona]
  const currentRunKey = `${persona}-${draftRunId}`

  const [tokenMode, setTokenMode] = useState<TokenMode>('template')
  const [dailyCap, setDailyCap] = useState<number>(25)
  const [simRun, setSimRun] = useState<SimRun>({
    runKey: currentRunKey,
    status: 'idle',
    activeStep: -1,
  })

  const simState: SimState =
    simRun.runKey === currentRunKey ? simRun.status : 'idle'
  const activeSendStep =
    simRun.runKey === currentRunKey ? simRun.activeStep : -1

  const containerRef = useRef<HTMLDivElement | null>(null)
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null)
  const simTlRef = useRef<gsap.core.Timeline | null>(null)
  const pausedStampRef = useRef<HTMLSpanElement | null>(null)

  const scheduleSummary = useMemo(() => {
    const workingDays = Math.ceil(preset.leadPoolSize / dailyCap)
    const dayBatches = Array.from({ length: workingDays }, (_, idx) => {
      const remaining = preset.leadPoolSize - idx * dailyCap
      return Math.min(dailyCap, remaining)
    })
    return {
      workingDays,
      batchToday: Math.min(dailyCap, preset.leadPoolSize),
      dayBatches,
    }
  }, [dailyCap, preset.leadPoolSize])

  // Kill active simulation timeline whenever persona or draft run changes
  useEffect(() => {
    return () => {
      simTlRef.current?.kill()
      simTlRef.current = null
    }
  }, [currentRunKey])

  // Entrance timeline: steps appear -> connector lines draw
  useEffect(() => {
    if (draftStage !== 'ready' || !containerRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    entranceTlRef.current?.kill()

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>('[data-seq-step]')
      const lines = gsap.utils.toArray<SVGPathElement>('[data-seq-line]')

      lines.forEach((line) => {
        const len = line.getTotalLength ? line.getTotalLength() : 64
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len })
      })

      gsap.set(steps, { opacity: 0, y: 12 })

      const tl = gsap.timeline()
      tl.to(steps, {
        opacity: 1,
        y: 0,
        duration: 0.24,
        stagger: 0.08,
        ease: 'power2.out',
      }).to(
        lines,
        {
          strokeDashoffset: 0,
          duration: 0.22,
          stagger: 0.08,
          ease: 'power2.out',
        },
        '-=0.12',
      )

      entranceTlRef.current = tl
    }, containerRef)

    return () => {
      entranceTlRef.current?.kill()
      ctx.revert()
    }
  }, [persona, draftStage])

  // Cleanup simulation timeline on unmount
  useEffect(() => {
    return () => {
      simTlRef.current?.kill()
    }
  }, [])

  // Small bounce when the "Paused · replied 2m ago" stamp lands
  useEffect(() => {
    if (simState !== 'paused_on_reply' || !pausedStampRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const tween = gsap.fromTo(
      pausedStampRef.current,
      { scale: 0.84, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.24, ease: 'back.out(1.7)' },
    )

    return () => {
      tween.kill()
    }
  }, [simState])

  const handleSimulateReply = useCallback(() => {
    if (draftStage !== 'ready' || !containerRef.current) return

    // Stop any previous simulation cleanly before starting a fresh one
    simTlRef.current?.kill()
    const runKey = currentRunKey
    setSimRun({ runKey, status: 'running', activeStep: 0 })

    const tl = gsap.timeline()

    tl.call(() => setSimRun({ runKey, status: 'running', activeStep: 0 }))
      .to({}, { duration: 0.65 })
      .call(() => setSimRun({ runKey, status: 'running', activeStep: 1 }))
      .to({}, { duration: 0.75 })
      .call(() => {
        setSimRun({ runKey, status: 'paused_on_reply', activeStep: 2 })
      })

    simTlRef.current = tl
  }, [currentRunKey, draftStage])

  const handleResetSimulation = useCallback(() => {
    simTlRef.current?.kill()
    simTlRef.current = null
    setSimRun({ runKey: currentRunKey, status: 'idle', activeStep: -1 })
  }, [currentRunKey])

  // Keyboard shortcut: press R (outside inputs and dialogs) to toggle/simulate reply
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault()
        if (simState === 'idle') {
          handleSimulateReply()
        } else {
          handleResetSimulation()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleResetSimulation, handleSimulateReply, simState])

  const isPausedOnReply = simState === 'paused_on_reply'
  const isRunning = simState === 'running'

  return (
    <section
      ref={containerRef}
      data-reveal
      aria-label="Sequence flow and safety pacing"
      className="border border-[#e5e5e5] bg-white"
    >
      {/* Section Header + Token Preview Toggle + Simulate Control */}
      <div className="flex flex-col gap-3 border-b border-[#e5e5e5] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
            02 / Sequence &amp; auto-pause · Sample data
          </p>
          <h2 className="af-display mt-1 text-xl font-bold tracking-[-0.03em] text-[#171717] sm:text-2xl">
            3-step flow for {preset.label.toLowerCase()}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Template vs Live Lead Token Toggle */}
          <div
            role="group"
            aria-label="Message token view"
            className="inline-flex border border-[#e5e5e5] bg-[#fafafa] p-1"
          >
            <button
              type="button"
              onClick={() => setTokenMode('template')}
              className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                tokenMode === 'template'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {'{{Tokens}}'}
            </button>
            <button
              type="button"
              onClick={() => setTokenMode('preview')}
              className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                tokenMode === 'preview'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              Preview ({preset.lead.firstName})
            </button>
          </div>

          {isPausedOnReply && (
            <span
              ref={pausedStampRef}
              className="af-mono inline-flex items-center gap-1 rounded bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#15803d]"
            >
              <PauseCircle className="size-3.5" />
              Paused · replied 2m ago
            </span>
          )}

          {simState === 'idle' ? (
            <button
              type="button"
              disabled={draftStage !== 'ready'}
              onClick={handleSimulateReply}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#171717] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="size-3.5" />
              <span>Simulate reply</span>
              <kbd className="af-mono hidden rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-[10px] text-white/90 sm:inline">
                R
              </kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleResetSimulation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#f5f5f5]"
            >
              <RotateCcw className="size-3.5" />
              <span>{isRunning ? 'Stop' : 'Reset'}</span>
              <kbd className="af-mono hidden rounded border border-[#d4d4d4] bg-[#fafafa] px-1.5 py-0.5 text-[10px] text-[#525252] sm:inline">
                R
              </kbd>
            </button>
          )}
        </div>
      </div>

      {/* Sequence Canvas (dotted grid lives ONLY here where sequence layout is the main idea) */}
      <div className="af-dot-canvas relative px-4 py-5 sm:px-6 sm:py-6">
        {draftStage === 'drafting' && (
          <div className="mb-3 flex items-center justify-between border border-[#2F37D9]/25 bg-white px-3 py-2 text-xs">
            <span className="af-mono font-semibold text-[#2F37D9]">
              Drafting 3-step sequence…
            </span>
            <span className="af-mono text-[11px] text-[#525252]">
              Nothing sends until launch
            </span>
          </div>
        )}

        <div
          className={`transition-opacity duration-200 ${
            draftStage === 'drafting' ? 'opacity-40' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-stretch md:gap-0">
            {preset.steps.map((step, idx) => {
              const isSent =
                (isRunning && activeSendStep >= idx) ||
                (isPausedOnReply && idx < 2)
              const isActiveSending = isRunning && activeSendStep === idx
              const isCancelled = isPausedOnReply && idx === 2

              return (
                <div
                  key={step.id}
                  className="flex flex-1 flex-col md:flex-row md:items-center"
                >
                  {/* Step Card */}
                  <article
                    data-seq-step
                    className={`flex h-full flex-1 flex-col justify-between rounded-xl border bg-white p-4 transition-all duration-300 ${
                      isCancelled
                        ? 'border-[#e5e5e5] opacity-55'
                        : isActiveSending
                          ? 'border-[#2F37D9] ring-2 ring-[#EEF0FE]'
                          : isPausedOnReply && idx === 1
                            ? 'border-[#15803d]/50 ring-2 ring-[#dcfce7]'
                            : 'border-[#e5e5e5]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="af-mono inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#525252]">
                          <span className="inline-flex size-4 items-center justify-center bg-[#f5f5f5] text-[10px] font-semibold text-[#171717]">
                            {idx + 1}
                          </span>
                          {step.dayLabel}
                        </span>

                        {isCancelled ? (
                          <span className="af-mono inline-flex items-center gap-1 rounded bg-[#dcfce7] px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">
                            <PauseCircle className="size-3" />
                            Paused · replied 2m ago
                          </span>
                        ) : isSent ? (
                          <span className="af-mono inline-flex items-center gap-1 rounded bg-[#EEF0FE] px-2 py-0.5 text-[11px] font-semibold text-[#2F37D9]">
                            <CheckCircle2 className="size-3" />
                            {isActiveSending ? 'Sending…' : 'Sent'}
                          </span>
                        ) : (
                          <span className="af-mono rounded bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-medium text-[#525252]">
                            {step.actionLabel}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 text-sm font-semibold text-[#171717]">
                        {step.title}
                      </h3>

                      {step.waitLabel && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#525252]">
                          <Clock className="size-3" />
                          {step.waitLabel}
                        </p>
                      )}

                      <p
                        className={`mt-2.5 border border-[#f0f0f0] bg-[#fafafa] p-2.5 text-xs leading-relaxed text-[#404040] ${
                          isCancelled ? 'line-through decoration-[#a3a3a3]' : ''
                        }`}
                      >
                        {renderMessageWithTokens(
                          step.template,
                          tokenMode,
                          preset.lead,
                        )}
                      </p>
                    </div>

                    {/* Reply event callout on Step 2 when paused */}
                    {isPausedOnReply && idx === 1 && (
                      <div className="mt-3 border-l-2 border-[#15803d] bg-[#f0fdf4] p-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#15803d]">
                          <span className="inline-flex items-center gap-1">
                            <MessageSquareReply className="size-3.5" />
                            {preset.lead.firstName} {preset.lead.lastName} replied
                          </span>
                          <span className="af-mono font-normal text-[#15803d]/80">
                            {preset.lead.replyTimestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#166534]">
                          “{preset.lead.replyText}”
                        </p>
                      </div>
                    )}
                  </article>

                  {/* Connector between cards */}
                  {idx < preset.steps.length - 1 && (
                    <>
                      {/* Mobile vertical connector */}
                      <div
                        aria-hidden="true"
                        className="flex justify-center py-0.5 md:hidden"
                      >
                        <svg width="16" height="22" viewBox="0 0 16 22" fill="none">
                          <path
                            data-seq-line
                            d="M8 0V20"
                            stroke={
                              isPausedOnReply && idx === 1
                                ? '#15803d'
                                : '#2F37D9'
                            }
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeOpacity={isPausedOnReply && idx === 1 ? 0.35 : 0.65}
                          />
                        </svg>
                      </div>

                      {/* Desktop horizontal connector */}
                      <div
                        aria-hidden="true"
                        className="hidden shrink-0 items-center px-1.5 md:flex"
                      >
                        <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
                          <path
                            data-seq-line
                            d="M1 8H24"
                            stroke={
                              isPausedOnReply && idx === 1
                                ? '#15803d'
                                : '#2F37D9'
                            }
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeOpacity={isPausedOnReply && idx === 1 ? 0.35 : 0.7}
                          />
                          <path
                            d="M19 3L24 8L19 13"
                            stroke={
                              isPausedOnReply && idx === 1
                                ? '#15803d'
                                : '#2F37D9'
                            }
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeOpacity={isPausedOnReply && idx === 1 ? 0.35 : 0.7}
                          />
                        </svg>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Verified Safety Bar + Schedule Redraw Slider */}
      <div className="border-t border-[#e5e5e5] bg-white px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive daily cap slider + live-redrawing daily batch bars */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-[205px]">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="daily-cap-slider"
                  className="text-xs font-semibold text-[#171717]"
                >
                  Daily invite cap
                </label>
                <span className="af-mono text-base font-bold tabular-nums text-[#2F37D9]">
                  {dailyCap}/day
                </span>
              </div>
              <input
                id="daily-cap-slider"
                type="range"
                min={10}
                max={25}
                step={1}
                value={dailyCap}
                onChange={(e) => setDailyCap(Number(e.target.value))}
                className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#2F37D9]"
              />
            </div>

            {/* Live schedule redraw strip */}
            <div className="flex flex-col gap-1.5 border-l border-[#e5e5e5] pl-0 sm:pl-4">
              <div
                aria-label={`Schedule spans ${scheduleSummary.workingDays} working days`}
                className="flex h-7 items-end gap-1"
              >
                {scheduleSummary.dayBatches.map((count, dayIdx) => (
                  <span
                    key={dayIdx}
                    title={`Day ${dayIdx + 1}: ${count} invites`}
                    style={{ height: `${Math.max(20, (count / 25) * 100)}%` }}
                    className="w-2.5 bg-[#2F37D9] transition-all duration-150"
                  />
                ))}
              </div>
              <p className="af-mono text-[11px] tabular-nums text-[#525252]">
                <span className="font-semibold text-[#171717]">
                  {scheduleSummary.workingDays} working days
                </span>{' '}
                for {preset.leadPoolSize} leads · {scheduleSummary.batchToday}{' '}
                today
              </p>
            </div>
          </div>

          {/* Verified Ampliflow safety rules + keyboard shortcut legend */}
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {VERIFIED_SAFETY_RULES.map((rule) => (
                <span
                  key={rule}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525252]"
                >
                  <ShieldCheck className="size-3 text-[#2F37D9]" />
                  {rule}
                </span>
              ))}
            </div>
            <p className="af-mono hidden text-[10px] text-[#525252] sm:block">
              Shortcuts: <kbd className="border border-[#d4d4d4] px-1">D</kbd>{' '}
              to draft · <kbd className="border border-[#d4d4d4] px-1">R</kbd>{' '}
              to simulate reply
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
