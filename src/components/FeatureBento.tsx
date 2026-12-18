import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  Ban,
  Cloud,
  MessageSquareReply,
  PauseCircle,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'

export function FeatureBento() {
  const [replyPaused, setReplyPaused] = useState(true)
  const stampRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    if (!replyPaused || !stampRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const tween = gsap.fromTo(
      stampRef.current,
      { scale: 0.85, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.22, ease: 'back.out(1.7)' },
    )

    return () => {
      tween.kill()
    }
  }, [replyPaused])

  return (
    <section
      data-reveal
      aria-label="Core Ampliflow features"
      className="w-full border-t border-[#d6dafb] bg-[#EEF0FE]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-3 border-b border-[#c7cdf7] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2F37D9]">
              04 / Core guarantees
            </p>
            <h2 className="af-display mt-1.5 text-3xl font-extrabold tracking-[-0.03em] text-[#171717] sm:text-4xl">
              Built around one rule: stop on reply.
            </h2>
          </div>

          <span className="af-mono w-fit border border-[#c7cdf7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#404040]">
            Sample data shown below
          </span>
        </div>

        {/* Uneven 4-tile Bento Grid: 1 big (2x2) + 2 small + 1 wide */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* 1. BIG TILE (largest): Pause-on-reply signature moment */}
          <article className="flex flex-col justify-between border border-[#171717] bg-white p-6 md:col-span-2 md:row-span-2">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="af-mono inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#171717]">
                  <MessageSquareReply className="size-4 text-[#15803d]" />
                  Signature guardrail
                </span>

                {replyPaused ? (
                  <span
                    ref={stampRef}
                    className="af-mono inline-flex items-center gap-1 bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#15803d]"
                  >
                    <PauseCircle className="size-3.5" />
                    Paused · replied 2m ago
                  </span>
                ) : (
                  <span className="af-mono bg-[#EEF0FE] px-2.5 py-1 text-xs font-semibold text-[#2F37D9]">
                    Sequence running
                  </span>
                )}
              </div>

              <h3 className="af-display mt-4 text-2xl font-bold tracking-[-0.025em] text-[#171717]">
                Stops the moment a lead replies
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#404040]">
                Nobody gets an awkward follow-up after answering. A reply in
                your inbox cancels every queued nudge for that person right
                away.
              </p>

              {/* Sample thread snapshot */}
              <div className="mt-5 space-y-2 border-t border-[#e5e5e5] pt-4">
                <div className="border-l-2 border-[#15803d] bg-[#f0fdf4] p-3 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#15803d]">
                    <span>Priya Shah · Northwind (sample)</span>
                    <span className="af-mono text-[11px]">Thu 11:42</span>
                  </div>
                  <p className="mt-1 text-[#166534]">
                    “Thanks for connecting. Tuesday works — send a calendar invite?”
                  </p>
                </div>

                <div className="flex items-center justify-between border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-xs">
                  <span
                    className={
                      replyPaused
                        ? 'text-[#525252] line-through'
                        : 'font-medium text-[#171717]'
                    }
                  >
                    Step 3 · Final follow-up note
                  </span>
                  <span
                    className={`af-mono text-[11px] font-semibold ${
                      replyPaused ? 'text-[#15803d]' : 'text-[#2F37D9]'
                    }`}
                  >
                    {replyPaused ? 'Cancelled' : 'Scheduled'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#e5e5e5] pt-4">
              <span className="af-mono text-[11px] text-[#525252]">
                Same protection on every plan
              </span>
              <button
                type="button"
                onClick={() => setReplyPaused((prev) => !prev)}
                className="inline-flex items-center gap-1.5 bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white transition-all duration-150 hover:bg-[#262626] active:translate-y-px"
              >
                {replyPaused ? (
                  <>
                    <Play className="size-3.5" />
                    <span>Resume sample</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="size-3.5" />
                    <span>Trigger reply pause</span>
                  </>
                )}
              </button>
            </div>
          </article>

          {/* 2. SMALL TILE 1: 25/day ceiling */}
          <article className="flex flex-col justify-between border border-[#c7cdf7] bg-white p-5">
            <div className="flex items-center justify-between">
              <ShieldCheck className="size-4 text-[#2F37D9]" />
              <span className="af-mono text-[11px] font-semibold uppercase text-[#525252]">
                Daily cap
              </span>
            </div>
            <div className="mt-6">
              <p className="af-mono text-3xl font-bold tracking-tight text-[#171717]">
                25/day
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#404040]">
                Maximum connection requests per LinkedIn account on Standard,
                Pro, and Agency.
              </p>
            </div>
          </article>

          {/* 3. SMALL TILE 2: Cloud delivery */}
          <article className="flex flex-col justify-between border border-[#c7cdf7] bg-white p-5">
            <div className="flex items-center justify-between">
              <Cloud className="size-4 text-[#2F37D9]" />
              <span className="af-mono text-[11px] font-semibold uppercase text-[#525252]">
                Cloud 24/7
              </span>
            </div>
            <div className="mt-6">
              <p className="af-display text-xl font-bold text-[#171717]">
                Laptop closed
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#404040]">
                Runs inside your working hours with random gaps between actions.
              </p>
            </div>
          </article>

          {/* 4. WIDE TILE: Never opens a second conversation */}
          <article className="flex flex-col justify-between border border-[#c7cdf7] bg-white p-5 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                <Ban className="size-4 text-[#2F37D9]" />
                Never opens a second conversation
              </span>
              <span className="af-mono bg-[#fafafa] px-2 py-0.5 text-[11px] text-[#525252]">
                Cross-campaign deduplication
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-[#e5e5e5] pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[#404040]">
                If someone was already messaged in another campaign, Ampliflow
                skips them automatically.
              </p>
              <span className="af-mono shrink-0 border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1 text-[11px] font-semibold text-[#171717]">
                Skipped · Already messaged
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
