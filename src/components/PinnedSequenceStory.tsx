import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  CheckCircle2,
  Clock,
  MessageSquareReply,
  PauseCircle,
  Send,
  Sparkles,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type StoryStateId = 'draft' | 'send' | 'wait' | 'reply' | 'paused'

interface StoryChapter {
  id: StoryStateId
  index: string
  label: string
  title: string
  description: string
  ruleNote: string
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'draft',
    index: '01',
    label: 'Draft',
    title: 'Drafted from one sentence, editable before launch',
    description:
      'Describe who you want to reach. Ampliflow drafts the audience, sequence, and messages with placeholders filled before anything goes out.',
    ruleNote: 'Nothing sends until you launch it.',
  },
  {
    id: 'send',
    index: '02',
    label: 'Send',
    title: 'Connection invite sent inside your daily cap',
    description:
      'Step 1 goes out from the cloud inside your working hours, capped at 25 connection requests a day per LinkedIn account.',
    ruleNote: 'Max 25 connection requests/day · Runs in the cloud.',
  },
  {
    id: 'wait',
    index: '03',
    label: 'Wait',
    title: 'Human-paced wait between steps',
    description:
      'Ampliflow waits inside your schedule with randomized gaps between actions before moving a lead to the follow-up message.',
    ruleNote: 'Working hours & random gaps.',
  },
  {
    id: 'reply',
    index: '04',
    label: 'Reply',
    title: 'A prospect answers and lands in your inbox',
    description:
      'When Priya replies to Step 2, the conversation surfaces in one unified inbox with an AI summary of what she needs next.',
    ruleNote: 'Every reply in one place.',
  },
  {
    id: 'paused',
    index: '05',
    label: 'Paused',
    title: 'Follow-ups stop the moment they reply',
    description:
      'Step 3 is cancelled immediately so no automated nudge ever goes out after a real human conversation has started.',
    ruleNote: 'Stops when they reply.',
  },
]

const STATE_ORDER: StoryStateId[] = ['draft', 'send', 'wait', 'reply', 'paused']

export function PinnedSequenceStory() {
  const [activeState, setActiveState] = useState<StoryStateId>('draft')
  const sectionRef = useRef<HTMLElement | null>(null)
  const gridRef = useRef<HTMLDivElement | null>(null)
  const pinnedRef = useRef<HTMLDivElement | null>(null)

  // Desktop GSAP ScrollTrigger pinning + 5 scroll-triggered states
  useEffect(() => {
    if (!sectionRef.current || !gridRef.current || !pinnedRef.current) return

    const mm = gsap.matchMedia()

    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const pinTrigger = ScrollTrigger.create({
          trigger: gridRef.current,
          start: 'top 96px',
          end: 'bottom bottom',
          pin: pinnedRef.current,
          pinSpacing: false,
          invalidateOnRefresh: true,
        })

        const stepEls = gsap.utils.toArray<HTMLElement>('[data-story-chapter]')
        const stepTriggers = stepEls.map((el) => {
          const id = el.dataset.storyChapter as StoryStateId | undefined
          return ScrollTrigger.create({
            trigger: el,
            start: 'top 52%',
            end: 'bottom 52%',
            onEnter: () => {
              if (id) setActiveState(id)
            },
            onEnterBack: () => {
              if (id) setActiveState(id)
            },
          })
        })

        return () => {
          pinTrigger.kill()
          stepTriggers.forEach((t) => t.kill())
        }
      },
    )

    return () => mm.revert()
  }, [])

  // Subtle state pulse inside pinned card whenever activeState changes
  useEffect(() => {
    if (!pinnedRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-pinned-status]',
        { y: 6, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' },
      )
    }, pinnedRef)

    return () => ctx.revert()
  }, [activeState])

  const activeIdx = STATE_ORDER.indexOf(activeState)
  const activeChapter =
    STORY_CHAPTERS.find((c) => c.id === activeState) ?? STORY_CHAPTERS[0]

  const isDraft = activeState === 'draft'
  const isSend = activeState === 'send'
  const isWait = activeState === 'wait'
  const isReply = activeState === 'reply'
  const isPaused = activeState === 'paused'

  return (
    <section
      ref={sectionRef}
      aria-label="Scroll-driven sequence walkthrough"
      className="w-full border-t border-[#e5e5e5] bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
        {/* Section header */}
        <div className="flex flex-col gap-3 border-b border-[#e5e5e5] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
              03 / How one sequence runs
            </p>
            <h2 className="af-display mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171717] sm:text-4xl lg:text-[44px] lg:leading-[1.06]">
              Five states, from draft to auto-pause.
            </h2>
          </div>

          {/* 5-state quick jump pills (works on mobile & desktop) */}
          <div
            role="tablist"
            aria-label="Sequence lifecycle states"
            className="flex flex-wrap gap-1.5"
          >
            {STORY_CHAPTERS.map((chapter) => {
              const active = chapter.id === activeState
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveState(chapter.id)}
                  className={`af-mono rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                    active
                      ? chapter.id === 'paused' || chapter.id === 'reply'
                        ? 'border-[#15803d]/40 bg-[#dcfce7] text-[#15803d]'
                        : 'border-[#2F37D9] bg-[#EEF0FE] text-[#2F37D9]'
                      : 'border-[#e5e5e5] bg-[#fafafa] text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  {chapter.index} {chapter.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Scroll-story grid: narrative chapters left, pinned sequence card right */}
        <div
          ref={gridRef}
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12"
        >
          {/* Left: 5 narrative scroll chapters (mobile: compact active card + taps; desktop: full scroll chapters) */}
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-5 lg:space-y-0">
            {/* Mobile compact active narrative */}
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-4 lg:hidden">
              <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2F37D9]">
                {activeChapter.index} / {activeChapter.label}
              </p>
              <h3 className="mt-1 text-base font-semibold text-[#171717]">
                {activeChapter.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                {activeChapter.description}
              </p>
              <p className="af-mono mt-3 border-t border-[#e5e5e5] pt-2.5 text-[11px] text-[#525252]">
                {activeChapter.ruleNote}
              </p>
            </div>

            {/* Desktop scroll chapters */}
            <div className="hidden lg:block lg:divide-y lg:divide-[#e5e5e5]">
              {STORY_CHAPTERS.map((chapter) => {
                const active = chapter.id === activeState
                const isGreen =
                  chapter.id === 'reply' || chapter.id === 'paused'

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    data-story-chapter={chapter.id}
                    onClick={() => setActiveState(chapter.id)}
                    className={`flex min-h-[220px] w-full flex-col justify-center py-8 text-left transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-40 hover:opacity-75'
                    }`}
                  >
                    <span
                      className={`af-mono text-xs font-semibold uppercase tracking-[0.08em] ${
                        active
                          ? isGreen
                            ? 'text-[#15803d]'
                            : 'text-[#2F37D9]'
                          : 'text-[#525252]'
                      }`}
                    >
                      {chapter.index} / {chapter.label}
                    </span>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#171717]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                      {chapter.description}
                    </p>
                    <p className="af-mono mt-4 text-[11px] text-[#525252]">
                      {chapter.ruleNote}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Pinned Sequence Stage */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              ref={pinnedRef}
              className="border border-[#e5e5e5] bg-[#fafafa] p-4 sm:p-6"
            >
              {/* Stage Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e5] pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="af-mono text-xs font-semibold uppercase text-[#525252]">
                    State {activeChapter.index}/05
                  </span>
                  <span
                    data-pinned-status
                    className={`af-mono rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      isReply || isPaused
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#EEF0FE] text-[#2F37D9]'
                    }`}
                  >
                    {activeChapter.label}
                  </span>
                </div>

                <span className="af-mono text-[11px] text-[#525252]">
                  Sample lead: Priya Shah · Northwind
                </span>
              </div>

              {/* 5-step progress rail */}
              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {STATE_ORDER.map((id, idx) => {
                  const passed = idx <= activeIdx
                  const isGreen = id === 'reply' || id === 'paused'
                  return (
                    <div
                      key={id}
                      className={`h-1 transition-colors duration-300 ${
                        passed
                          ? isGreen && (isReply || isPaused)
                            ? 'bg-[#15803d]'
                            : 'bg-[#2F37D9]'
                          : 'bg-[#e5e5e5]'
                      }`}
                    />
                  )
                })}
              </div>

              {/* 3-Step Sequence Cards reflecting the 5 GSAP States */}
              <div className="mt-5 space-y-3">
                {/* Step 1: Invite */}
                <div
                  className={`border bg-white p-4 transition-all duration-300 ${
                    isSend
                      ? 'border-[#2F37D9]'
                      : 'border-[#e5e5e5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                      {isDraft ? (
                        <Sparkles className="size-3.5 text-[#2F37D9]" />
                      ) : isSend ? (
                        <Send className="size-3.5 text-[#2F37D9]" />
                      ) : (
                        <CheckCircle2 className="size-3.5 text-[#2F37D9]" />
                      )}
                      Step 1 · Connection Invite
                    </span>

                    <span
                      className={`af-mono rounded px-2 py-0.5 text-[11px] font-semibold ${
                        isDraft
                          ? 'bg-[#f5f5f5] text-[#525252]'
                          : isSend
                            ? 'bg-[#EEF0FE] text-[#2F37D9]'
                            : 'bg-[#EEF0FE] text-[#2F37D9]'
                      }`}
                    >
                      {isDraft ? 'Drafted' : isSend ? 'Sending' : 'Sent'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#525252]">
                    Hi{' '}
                    <span className="rounded bg-[#EEF0FE] px-1 font-mono text-[11px] text-[#2F37D9]">
                      {isDraft ? '{{firstName}}' : 'Priya'}
                    </span>
                    , following what you’re building at{' '}
                    <span className="rounded bg-[#EEF0FE] px-1 font-mono text-[11px] text-[#2F37D9]">
                      {isDraft ? '{{company}}' : 'Northwind'}
                    </span>
                    .
                  </p>
                </div>

                {/* Step 2: Wait + Follow-up DM + Reply */}
                <div
                  className={`border bg-white p-4 transition-all duration-300 ${
                    isWait
                      ? 'border-[#2F37D9]'
                      : isReply || isPaused
                        ? 'border-[#15803d]'
                        : 'border-[#e5e5e5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                      {isWait ? (
                        <Clock className="size-3.5 text-[#2F37D9]" />
                      ) : isReply || isPaused ? (
                        <MessageSquareReply className="size-3.5 text-[#15803d]" />
                      ) : (
                        <Sparkles className="size-3.5 text-[#525252]" />
                      )}
                      Step 2 · Follow-up DM
                    </span>

                    <span
                      className={`af-mono rounded px-2 py-0.5 text-[11px] font-semibold ${
                        isWait
                          ? 'bg-[#EEF0FE] text-[#2F37D9]'
                          : isReply || isPaused
                            ? 'bg-[#dcfce7] text-[#15803d]'
                            : 'bg-[#f5f5f5] text-[#525252]'
                      }`}
                    >
                      {isDraft
                        ? 'Drafted'
                        : isSend
                          ? 'Queued'
                          : isWait
                            ? 'Wait 2d · Working hours'
                            : 'Replied'}
                    </span>
                  </div>

                  {(isReply || isPaused) ? (
                    <div className="mt-2.5 border-l-2 border-[#15803d] bg-[#f0fdf4] px-3 py-2 text-xs text-[#166534]">
                      “Thanks for connecting. Tuesday works — send a calendar invite?”
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-[#525252]">
                      {isWait
                        ? 'Waiting 2 days after acceptance inside working hours before sending.'
                        : 'Sends only if the invite is accepted and no reply exists.'}
                    </p>
                  )}
                </div>

                {/* Step 3: Last Note -> Paused */}
                <div
                  className={`border bg-white p-4 transition-all duration-300 ${
                    isPaused ? 'border-[#e5e5e5] opacity-55' : 'border-[#e5e5e5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 text-xs font-semibold ${
                        isPaused
                          ? 'text-[#525252] line-through'
                          : 'text-[#171717]'
                      }`}
                    >
                      <PauseCircle
                        className={`size-3.5 ${
                          isPaused ? 'text-[#15803d]' : 'text-[#525252]'
                        }`}
                      />
                      Step 3 · Last Note
                    </span>

                    <span
                      className={`af-mono rounded px-2 py-0.5 text-[11px] font-semibold ${
                        isPaused
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#f5f5f5] text-[#525252]'
                      }`}
                    >
                      {isPaused ? 'Paused · Replied' : 'Scheduled'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#525252]">
                    {isPaused
                      ? 'Automatically cancelled — Ampliflow never sends a follow-up after an answer.'
                      : 'Final nudge if no reply after 4 days.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
