import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  AlertTriangle,
  ArrowDown,
  BookOpen,
  MessageSquareReply,
  Pause,
  PauseCircle,
  Play,
} from 'lucide-react'
import {
  CAMPAIGN_PRESETS,
  type PersonaId,
  shouldIgnoreShortcut,
} from '../data/campaigns'

interface HeroSectionProps {
  persona: PersonaId
  personaSwitchId: number
  onSelectPersona: (persona: PersonaId) => void
  onTryWorkbench: () => void
  onOpenRationale: () => void
}

type HeroPhase = 'filling' | 'replied'
type PlaybackMode = 'playing' | 'paused' | 'scrubbed'

const PERSONA_TABS: PersonaId[] = ['founders', 'recruiters', 'agencies']
const GRID_CELLS = Array.from({ length: 25 }, (_, i) => i)

function getReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function formatMinutes(totalMins: number): string {
  const clamped = Math.max(0, Math.round(totalMins))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function HeroSection({
  persona,
  personaSwitchId,
  onSelectPersona,
  onTryWorkbench,
  onOpenRationale,
}: HeroSectionProps) {
  const reducedMotion = getReducedMotion()
  const preset = CAMPAIGN_PRESETS[persona]
  const fullName = `${preset.lead.firstName} ${preset.lead.lastName}`

  const heroRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const clockTextRef = useRef<HTMLSpanElement | null>(null)
  const replyRowRef = useRef<HTMLDivElement | null>(null)
  const strike1Ref = useRef<HTMLSpanElement | null>(null)
  const strike2Ref = useRef<HTMLSpanElement | null>(null)
  const stampRef = useRef<HTMLSpanElement | null>(null)

  const loopTlRef = useRef<gsap.core.Timeline | null>(null)
  const isHoveringRef = useRef(false)

  const [panelState, setPanelState] = useState<{
    switchKey: number
    filledCount: number
    phase: HeroPhase
    playback: PlaybackMode
  }>({
    switchKey: personaSwitchId,
    filledCount: reducedMotion ? preset.heroSample.dailyAfter : 0,
    phase: reducedMotion ? 'replied' : 'filling',
    playback: reducedMotion ? 'scrubbed' : 'playing',
  })
  const [autoPause, setAutoPause] = useState(true)

  const filledCount =
    panelState.switchKey === personaSwitchId
      ? panelState.filledCount
      : reducedMotion
        ? preset.heroSample.dailyAfter
        : 0
  const phase: HeroPhase =
    panelState.switchKey === personaSwitchId
      ? panelState.phase
      : reducedMotion
        ? 'replied'
        : 'filling'
  const playback: PlaybackMode =
    panelState.switchKey === personaSwitchId
      ? panelState.playback
      : reducedMotion
        ? 'scrubbed'
        : 'playing'

  const playbackRef = useRef<PlaybackMode>(playback)
  useEffect(() => {
    playbackRef.current = playback
  }, [playback])

  // Fast 240ms entrance on left copy (respects reduced motion)
  useEffect(() => {
    if (!heroRef.current || getReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-enter]', {
        y: 12,
        opacity: 0,
        duration: 0.24,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  // Build 25-square GSAP timeline whenever persona or personaSwitchId changes
  useEffect(() => {
    loopTlRef.current?.kill()
    loopTlRef.current = null

    if (!panelRef.current) return

    const { dailyAfter, replyTime } = preset.heroSample
    const startMins = 540 // 09:00
    const replyMins = parseMinutes(replyTime)
    const fillDuration = dailyAfter * 0.15 // ~150ms per square

    const setClockDom = (mins: number) => {
      if (clockTextRef.current) {
        clockTextRef.current.textContent = formatMinutes(mins)
      }
    }

    // Reduced motion: render final paused state immediately
    if (getReducedMotion()) {
      setClockDom(replyMins)
      gsap.set(replyRowRef.current, { opacity: 1, y: 0 })
      gsap.set([strike1Ref.current, strike2Ref.current], {
        scaleX: 1,
        transformOrigin: 'left center',
      })
      gsap.set(stampRef.current, { opacity: 1, scale: 1 })
      return
    }

    const switchKey = personaSwitchId
    const clockProxy = { mins: startMins }
    const fillProxy = { count: 0 }
    let lastCount = -1

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1 })

      // 0.00s: Reset to 09:00, 0/25 squares
      tl.call(
        () => {
          clockProxy.mins = startMins
          fillProxy.count = 0
          lastCount = 0
          setClockDom(startMins)
          setPanelState({
            switchKey,
            filledCount: 0,
            phase: 'filling',
            playback: playbackRef.current,
          })
        },
        [],
        0,
      )
        .set(replyRowRef.current, { opacity: 0, y: 8 })
        .set([strike1Ref.current, strike2Ref.current], {
          scaleX: 0,
          transformOrigin: 'left center',
        })
        .set(stampRef.current, { opacity: 0, scale: 0.85 })

        // 0.15s -> fillDuration: Roll clock 09:00 -> replyTime & fill squares one by one (~150ms each)
        .to(
          clockProxy,
          {
            mins: replyMins,
            duration: fillDuration,
            ease: 'none',
            onUpdate: () => setClockDom(clockProxy.mins),
          },
          0.15,
        )
        .to(
          fillProxy,
          {
            count: dailyAfter,
            duration: fillDuration,
            ease: 'none',
            onUpdate: () => {
              const next = Math.min(dailyAfter, Math.floor(fillProxy.count))
              if (next !== lastCount) {
                lastCount = next
                setPanelState((prev) => ({
                  ...prev,
                  switchKey,
                  filledCount: next,
                  phase: 'filling',
                }))
              }
            },
          },
          0.15,
        )

        // Reply arrives: final square turns green, Reply row slides in, Day 3 DM & Day 7 note strike through
        .call(
          () =>
            setPanelState((prev) => ({
              ...prev,
              switchKey,
              filledCount: dailyAfter,
              phase: 'replied',
            })),
          [],
          0.15 + fillDuration + 0.12,
        )
        .to(
          replyRowRef.current,
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
          0.15 + fillDuration + 0.14,
        )
        .to(
          [strike1Ref.current, strike2Ref.current],
          {
            scaleX: 1,
            duration: 0.22,
            stagger: 0.06,
            ease: 'power2.out',
          },
          0.15 + fillDuration + 0.2,
        )
        .to(
          stampRef.current,
          { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.7)' },
          0.15 + fillDuration + 0.24,
        )

        // Hold final paused state for ~4 seconds before looping
        .to({}, { duration: 4.0 }, 0.15 + fillDuration + 0.5)

      if (isHoveringRef.current || playbackRef.current !== 'playing') {
        tl.pause()
      }

      loopTlRef.current = tl
    }, panelRef)

    return () => {
      loopTlRef.current?.kill()
      loopTlRef.current = null
      ctx.revert()
    }
  }, [persona, personaSwitchId, preset.heroSample])

  // Sync play/pause state with GSAP timeline
  useEffect(() => {
    const tl = loopTlRef.current
    if (!tl) return
    if (playback === 'playing' && !isHoveringRef.current) {
      tl.resume()
    } else {
      tl.pause()
    }
  }, [playback])

  const jumpToMoment = useCallback(
    (moment: 'start' | 'mid' | 'replied') => {
      const { dailyStart, dailyAfter } = preset.heroSample
      const targetFill =
        moment === 'start' ? 1 : moment === 'mid' ? dailyStart : dailyAfter
      const targetPhase: HeroPhase =
        moment === 'replied' ? 'replied' : 'filling'

      setPanelState({
        switchKey: personaSwitchId,
        filledCount: targetFill,
        phase: targetPhase,
        playback: 'scrubbed',
      })

      const tl = loopTlRef.current
      if (tl && !getReducedMotion()) {
        const fillDuration = dailyAfter * 0.15
        const seekTime =
          moment === 'start'
            ? 0.32
            : moment === 'mid'
              ? 0.15 + dailyStart * 0.15 + 0.05
              : 0.15 + fillDuration + 0.55
        tl.pause(seekTime)
      }
    },
    [personaSwitchId, preset.heroSample],
  )

  const handleSelectChip = useCallback(
    (nextPersona: PersonaId) => {
      loopTlRef.current?.kill()
      loopTlRef.current = null
      onSelectPersona(nextPersona)
    },
    [onSelectPersona],
  )

  const handlePlayToggle = useCallback(() => {
    if (getReducedMotion()) {
      setPanelState({
        switchKey: personaSwitchId,
        filledCount: preset.heroSample.dailyAfter,
        phase: 'replied',
        playback: 'scrubbed',
      })
      return
    }

    if (playback === 'playing') {
      setPanelState((prev) => ({
        ...prev,
        switchKey: personaSwitchId,
        playback: 'paused',
      }))
      loopTlRef.current?.pause()
      return
    }

    if (playback === 'scrubbed' && phase === 'replied') {
      setPanelState({
        switchKey: personaSwitchId,
        filledCount: 0,
        phase: 'filling',
        playback: 'playing',
      })
      loopTlRef.current?.restart()
      return
    }

    setPanelState((prev) => ({
      ...prev,
      switchKey: personaSwitchId,
      playback: 'playing',
    }))
    loopTlRef.current?.resume()
  }, [personaSwitchId, phase, playback, preset.heroSample.dailyAfter])

  // Keyboard shortcuts: Space (play/pause) and R (jump to reply)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return
      const target = e.target as HTMLElement | null

      if (e.code === 'Space') {
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
          return
        }
        e.preventDefault()
        handlePlayToggle()
      } else if (e.key.toLowerCase() === 'r') {
        jumpToMoment('replied')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlePlayToggle, jumpToMoment])

  const isReplied = phase === 'replied'
  const isUnprotectedReply = isReplied && !autoPause

  return (
    <section
      ref={heroRef}
      aria-label="Ampliflow concept hero"
      className="w-full border-b border-[#e5e5e5] bg-white"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:gap-10 lg:py-12 xl:gap-14">
        {/* Left: Compact headline that fits cleanly on 1366x768 */}
        <div className="lg:col-span-6">
          <h1
            data-hero-enter
            className="af-display text-[36px] font-extrabold leading-[1.0] tracking-[-0.035em] text-[#171717] sm:text-[48px] lg:text-[52px] xl:text-[58px]"
          >
            LinkedIn outreach that{' '}
            <em className="af-serif-italic inline-block pr-[0.04em] text-[1.08em] font-normal leading-none text-[#2F37D9]">
              stops
            </em>{' '}
            when they reply.
          </h1>

          <p
            data-hero-enter
            className="mt-4 max-w-[50ch] text-base leading-relaxed text-[#525252] sm:text-[17px]"
          >
            Describe who you want to reach in one sentence. Ampliflow drafts
            the campaign, caps sends at 25 a day, and halts follow-ups once a
            prospect writes back.
          </p>

          <div
            data-hero-enter
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <button
              type="button"
              onClick={onTryWorkbench}
              className="group inline-flex h-11 w-full items-center justify-center gap-2 bg-[#2F37D9] px-5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#252cb8] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] sm:w-auto"
            >
              <span>Try the live workbench</span>
              <ArrowDown className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onOpenRationale}
              className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#171717] bg-white px-5 text-sm font-semibold text-[#171717] transition-all duration-150 hover:bg-[#fafafa] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] sm:w-auto"
            >
              <BookOpen className="size-4 text-[#171717]" />
              <span>Why I built this</span>
            </button>
          </div>

          <p
            data-hero-enter
            className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-[#525252]"
          >
            <span className="whitespace-nowrap">25 invites/day cap</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Working hours &amp; random gaps
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Works with Claude and ChatGPT
            </span>
          </p>
        </div>

        {/* Right: 25-square (5x5) daily cap panel */}
        <div data-hero-enter className="lg:col-span-6">
          {/* Audience chips + Auto-pause switch */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Hero sample audience"
              className="inline-flex border border-[#e5e5e5] bg-[#fafafa] p-0.5"
            >
              {PERSONA_TABS.map((id, idx) => {
                const active = id === persona
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectChip(id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                      active
                        ? 'bg-[#171717] text-white'
                        : 'text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    <span>{CAMPAIGN_PRESETS[id].label}</span>
                    <kbd
                      className={`af-mono hidden text-[10px] sm:inline ${
                        active ? 'text-neutral-300' : 'text-[#525252]'
                      }`}
                    >
                      {idx + 1}
                    </kbd>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoPause}
              onClick={() => setAutoPause((prev) => !prev)}
              className={`af-mono inline-flex items-center gap-2 border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                autoPause
                  ? 'border-[#15803d]/50 bg-[#f0fdf4] text-[#15803d] hover:bg-[#dcfce7]'
                  : 'border-[#b91c1c] bg-[#fef2f2] text-[#b91c1c] hover:bg-[#fee2e2]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  autoPause ? 'bg-[#15803d]' : 'bg-[#b91c1c]'
                }`}
              >
                <span
                  className={`size-3 rounded-full bg-white transition-transform duration-150 ${
                    autoPause ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
              <span>Auto-pause: {autoPause ? 'on' : 'off'}</span>
              <span className="border-l border-current/25 pl-2 text-[10px] uppercase tracking-[0.04em]">
                illustration
              </span>
            </button>
          </div>

          <div className="relative mr-2 mb-2">
            {/* Solid black 8px hard offset shadow block */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 bg-[#171717]"
            />

            <div
              ref={panelRef}
              className="relative border border-[#171717] bg-[#fafafa]"
            >
              {/* Hover/click zone covering header + 5x5 grid + outcome rows */}
              <div
                onMouseEnter={() => {
                  isHoveringRef.current = true
                  if (playback === 'playing') loopTlRef.current?.pause()
                }}
                onMouseLeave={() => {
                  isHoveringRef.current = false
                  if (playback === 'playing') loopTlRef.current?.resume()
                }}
                onClick={() => {
                  if (getReducedMotion()) return
                  setPanelState((prev) => ({
                    ...prev,
                    switchKey: personaSwitchId,
                    playback: playback === 'playing' ? 'paused' : 'playing',
                  }))
                }}
                className="cursor-pointer"
              >
                {/* Header strip: rolling mono clock + Sample data + Paused stamp */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e5] bg-white px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                      <span
                        className={`size-2 rounded-full ${
                          isUnprotectedReply
                            ? 'bg-[#b91c1c]'
                            : isReplied
                              ? 'bg-[#15803d]'
                              : 'animate-pulse bg-[#2F37D9] motion-reduce:animate-none'
                        }`}
                      />
                      <span
                        ref={clockTextRef}
                        className="af-mono tabular-nums"
                      >
                        09:00
                      </span>
                    </span>
                    <span className="af-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#525252]">
                      Sample data · {preset.label}
                      {playback === 'paused' ? ' · Loop paused' : ''}
                    </span>
                  </div>

                  <div className="flex min-h-[24px] items-center">
                    <span
                      ref={stampRef}
                      className={`af-mono inline-flex items-center gap-1 bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#15803d] ${
                        isUnprotectedReply ? 'hidden' : ''
                      }`}
                    >
                      <PauseCircle className="size-3" />
                      Paused
                    </span>

                    {isUnprotectedReply && (
                      <span className="af-mono inline-flex items-center gap-1 bg-[#fee2e2] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#b91c1c]">
                        <AlertTriangle className="size-3" />
                        Not paused
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Body: 5x5 Daily Cap Grid + Counter & Follow-ups */}
                <div className="bg-white p-4 sm:p-5">
                  <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                    {/* Left: 5x5 Grid of 25 squares */}
                    <div className="sm:col-span-6">
                      <div
                        role="img"
                        aria-label={`${filledCount} of 25 daily invites sent`}
                        className="mx-auto grid max-w-[230px] grid-cols-5 gap-1.5 sm:mx-0 sm:max-w-[240px] sm:gap-2"
                      >
                        {GRID_CELLS.map((idx) => {
                          const isFilled = idx < filledCount
                          const isPausedSquare =
                            isReplied &&
                            autoPause &&
                            idx === preset.heroSample.dailyAfter - 1

                          let cellClasses =
                            'border border-[#d4d4d4] bg-white'
                          if (isPausedSquare) {
                            cellClasses =
                              'border border-[#171717] bg-[#171717]'
                          } else if (isFilled) {
                            cellClasses = 'border border-[#2F37D9] bg-[#2F37D9]'
                          }

                          return (
                            <span
                              key={idx}
                              className={`flex aspect-square w-full items-center justify-center transition-colors duration-150 ${cellClasses}`}
                            >
                              {isPausedSquare && (
                                <span
                                  aria-hidden="true"
                                  className="inline-flex items-center gap-[3px]"
                                >
                                  <span className="h-3 w-[2.5px] bg-white" />
                                  <span className="h-3 w-[2.5px] bg-white" />
                                </span>
                              )}
                            </span>
                          )
                        })}
                      </div>
                    </div>

                    {/* Right: Counter + Queued Follow-ups (Day 3 DM, Day 7 note) */}
                    <div className="space-y-4 sm:col-span-6">
                      <div>
                        <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
                          Daily invite cap
                        </p>
                        <p className="af-mono mt-1 text-3xl font-bold tracking-tight tabular-nums text-[#171717]">
                          {filledCount}
                          <span className="text-[#525252]"> / 25</span>
                        </p>
                      </div>

                      {/* Queued follow-ups list */}
                      <div className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
                        <div className="flex items-center justify-between gap-2 py-2.5 text-xs">
                          <span className="relative inline-block font-semibold">
                            <span
                              className={
                                isUnprotectedReply
                                  ? 'text-[#b91c1c]'
                                  : isReplied
                                    ? 'text-[#525252]'
                                    : 'text-[#171717]'
                              }
                            >
                              Day 3 DM
                            </span>
                            <span
                              ref={strike1Ref}
                              aria-hidden="true"
                              className={`pointer-events-none absolute top-1/2 right-0 left-0 h-[1.5px] -translate-y-1/2 bg-[#525252] ${
                                isUnprotectedReply ? 'hidden' : ''
                              }`}
                            />
                          </span>
                          <span
                            className={`af-mono text-[11px] font-semibold ${
                              isUnprotectedReply
                                ? 'text-[#b91c1c]'
                                : isReplied
                                  ? 'text-[#525252]'
                                  : 'text-[#2F37D9]'
                            }`}
                          >
                            {isUnprotectedReply
                              ? 'Active · sending'
                              : isReplied
                                ? 'Paused'
                                : 'Queued'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 py-2.5 text-xs">
                          <span className="relative inline-block font-semibold">
                            <span
                              className={
                                isUnprotectedReply
                                  ? 'text-[#b91c1c]'
                                  : isReplied
                                    ? 'text-[#525252]'
                                    : 'text-[#171717]'
                              }
                            >
                              Day 7 note
                            </span>
                            <span
                              ref={strike2Ref}
                              aria-hidden="true"
                              className={`pointer-events-none absolute top-1/2 right-0 left-0 h-[1.5px] -translate-y-1/2 bg-[#525252] ${
                                isUnprotectedReply ? 'hidden' : ''
                              }`}
                            />
                          </span>
                          <span
                            className={`af-mono text-[11px] font-semibold ${
                              isUnprotectedReply
                                ? 'text-[#b91c1c]'
                                : isReplied
                                  ? 'text-[#525252]'
                                  : 'text-[#2F37D9]'
                            }`}
                          >
                            {isUnprotectedReply
                              ? 'Active · sending'
                              : isReplied
                                ? 'Paused'
                                : 'Queued'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reply received row (focal point below grid) */}
                  <div className="mt-4 min-h-[62px]">
                    {!isReplied && (
                      <div className="flex items-center justify-between border border-dashed border-[#d4d4d4] bg-[#fafafa] px-3.5 py-3 text-xs text-[#525252]">
                        <span>
                          Sending invites to {preset.label.toLowerCase()} inside
                          working hours…
                        </span>
                        <span className="af-mono text-[11px]">
                          {fullName} next
                        </span>
                      </div>
                    )}

                    <div
                      ref={replyRowRef}
                      className={`border px-3.5 py-2.5 transition-colors duration-200 ${
                        isReplied ? '' : 'hidden'
                      } ${
                        autoPause
                          ? 'border-[#15803d] bg-[#f0fdf4]'
                          : 'border-[#b91c1c] bg-[#fef2f2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                          <MessageSquareReply
                            className={`size-4 ${
                              autoPause ? 'text-[#15803d]' : 'text-[#b91c1c]'
                            }`}
                          />
                          Reply received · {fullName}
                        </span>
                        <span
                          className={`af-mono text-[11px] font-semibold ${
                            autoPause ? 'text-[#15803d]' : 'text-[#b91c1c]'
                          }`}
                        >
                          {preset.heroSample.replyTime} · Square #
                          {preset.heroSample.dailyAfter}
                        </span>
                      </div>
                      <p
                        title={`${fullName}: “${preset.lead.replyText}”`}
                        className="mt-1 truncate text-xs text-[#171717]"
                      >
                        “{preset.lead.replyText}”
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Segmented Play/Pause & Simulate reply control */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e5e5] bg-[#fafafa] px-4 py-3 sm:px-5">
                <div className="af-mono flex items-center gap-2 text-[10px] text-[#525252]">
                  <span>
                    <kbd className="border border-[#d4d4d4] bg-white px-1 py-0.5 font-semibold text-[#171717]">
                      Space
                    </kbd>{' '}
                    play/pause
                  </span>
                  <span>
                    <kbd className="border border-[#d4d4d4] bg-white px-1 py-0.5 font-semibold text-[#171717]">
                      R
                    </kbd>{' '}
                    reply
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Hero sequence playback"
                  className="inline-flex border border-[#d4d4d4] bg-white p-0.5"
                >
                  <button
                    type="button"
                    onClick={handlePlayToggle}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                      playback === 'playing'
                        ? 'bg-[#171717] text-white'
                        : 'bg-white text-[#171717] hover:bg-[#fafafa]'
                    }`}
                  >
                    {playback === 'playing' ? (
                      <>
                        <Pause className="size-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="size-3" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToMoment('replied')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                      isReplied && playback === 'scrubbed'
                        ? autoPause
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#fee2e2] text-[#b91c1c]'
                        : 'bg-white text-[#171717] hover:bg-[#fafafa]'
                    }`}
                  >
                    <PauseCircle className="size-3" />
                    <span>Simulate reply</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clickable scrubbable mono event ticker under the hero */}
      <div className="border-t border-[#e5e5e5] bg-[#fafafa]">
        <div className="af-mono mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 text-[11px] sm:px-6">
          <div
            role="group"
            aria-label="Jump to daily cap moment"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="inline-flex items-center font-semibold uppercase tracking-[0.06em] leading-none text-[#525252]">
              Sample log:
            </span>

            <button
              type="button"
              onClick={() => jumpToMoment('start')}
              className={`inline-flex items-center border px-2 py-1 leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                !isReplied && filledCount < preset.heroSample.dailyStart
                  ? 'border-[#2F37D9] bg-[#EEF0FE] font-semibold text-[#2F37D9]'
                  : 'border-transparent text-[#525252] hover:border-[#d4d4d4] hover:text-[#171717]'
              }`}
            >
              09:00 cap 1/25
            </button>

            <button
              type="button"
              onClick={() => jumpToMoment('mid')}
              className={`inline-flex items-center border px-2 py-1 leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                !isReplied && filledCount >= preset.heroSample.dailyStart
                  ? 'border-[#2F37D9] bg-[#EEF0FE] font-semibold text-[#2F37D9]'
                  : 'border-transparent text-[#525252] hover:border-[#d4d4d4] hover:text-[#171717]'
              }`}
            >
              {preset.heroSample.inviteTime} cap {preset.heroSample.dailyStart}
              /25
            </button>

            <button
              type="button"
              onClick={() => jumpToMoment('replied')}
              className={`inline-flex items-center border px-2 py-1 leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                isReplied
                  ? autoPause
                    ? 'border-[#15803d] bg-[#dcfce7] font-semibold text-[#15803d]'
                    : 'border-[#b91c1c] bg-[#fee2e2] font-semibold text-[#b91c1c]'
                  : 'border-transparent text-[#525252] hover:border-[#d4d4d4] hover:text-[#171717]'
              }`}
            >
              {preset.heroSample.replyTime} square #
              {preset.heroSample.dailyAfter}{' '}
              {autoPause ? 'paused' : 'not paused'}
            </button>
          </div>

          <span className="text-[#525252]">
            5×5 daily cap · 25 invites max
          </span>
        </div>
      </div>
    </section>
  )
}
