import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  Ban,
  CheckCircle2,
  Clock,
  Cloud,
  PauseCircle,
  ShieldCheck,
} from 'lucide-react'

type SafetyRuleId = 'cap' | 'hours' | 'reply' | 'dedupe'

interface SafetyRule {
  id: SafetyRuleId
  index: string
  title: string
  summary: string
}

const SAFETY_RULES: SafetyRule[] = [
  {
    id: 'cap',
    index: '01',
    title: 'Max 25 connection requests/day',
    summary:
      'At most 25 connection requests a day per LinkedIn account, on every plan.',
  },
  {
    id: 'hours',
    index: '02',
    title: 'Working hours & random gaps',
    summary:
      'Runs in the cloud inside your working hours with randomized timing between actions.',
  },
  {
    id: 'reply',
    index: '03',
    title: 'Stops when they reply',
    summary:
      'A lead’s sequence pauses the moment they answer so no automatic follow-up goes out.',
  },
  {
    id: 'dedupe',
    index: '04',
    title: 'Never opens a second conversation',
    summary:
      'Anyone you already messaged is skipped automatically across campaigns.',
  },
]

const VERIFIED_PLANS = [
  { name: 'Standard', cap: '25 / day' },
  { name: 'Pro', cap: '25 / day' },
  { name: 'Agency', cap: '25 / account' },
] as const

interface ActivityEvent {
  time: string
  action: string
  lead: string
  tone: 'send' | 'reply' | 'queued'
}

const ACTIVITY_LOG: ActivityEvent[] = [
  { time: '09:03', action: 'Invite sent #12', lead: 'Arjun Patel', tone: 'send' },
  { time: '09:31', action: 'Invite sent #13', lead: 'Emma Torres', tone: 'send' },
  { time: '10:12', action: 'Follow-up sent', lead: 'Omar Haddad', tone: 'send' },
  { time: '11:42', action: 'Replied · Sequence paused', lead: 'Priya Shah', tone: 'reply' },
  { time: '14:32', action: 'Queued · Randomized gap', lead: 'Maya Chen', tone: 'queued' },
]

const WORKING_HOUR_BARS = [
  { hour: '09', count: 4, active: true },
  { hour: '10', count: 3, active: true },
  { hour: '11', count: 5, active: true },
  { hour: '12', count: 2, active: true },
  { hour: '13', count: 1, active: true },
  { hour: '14', count: 4, active: true },
  { hour: '15', count: 3, active: true },
  { hour: '16', count: 2, active: true },
  { hour: '17', count: 1, active: true },
  { hour: '18+', count: 0, active: false },
] as const

export function SafetyStage() {
  const [activeId, setActiveId] = useState<SafetyRuleId>('cap')
  const [tickerOffset, setTickerOffset] = useState(0)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      setTickerOffset((prev) => (prev + 1) % ACTIVITY_LOG.length)
    }, 2400)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!stageRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    tweenRef.current?.kill()

    const ctx = gsap.context(() => {
      tweenRef.current = gsap.from('[data-safety-panel]', {
        opacity: 0,
        y: 10,
        duration: 0.25,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, stageRef)

    return () => {
      tweenRef.current?.kill()
      ctx.revert()
    }
  }, [activeId])

  const activeRule =
    SAFETY_RULES.find((rule) => rule.id === activeId) ?? SAFETY_RULES[0]

  return (
    <section
      id="safety-stage"
      aria-label="How Ampliflow protects your LinkedIn account"
      className="w-full scroll-mt-16 border-y border-[#262626] bg-[#111111] text-white"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
        {/* Top row: Giant "25" focal point + serious safety headline */}
        <div className="grid grid-cols-1 items-end gap-8 border-b border-white/15 pb-10 lg:grid-cols-12 lg:pb-12">
          <div className="lg:col-span-6">
            <div className="flex items-baseline gap-4 sm:gap-6">
              <span
                aria-hidden="true"
                className="af-display select-none text-[140px] font-extrabold leading-[0.8] tracking-[-0.06em] text-white sm:text-[230px] lg:text-[310px]"
              >
                25
              </span>
              <div className="space-y-1 pb-2">
                <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a3a3a3]">
                  Invites / day max
                </p>
                <p className="af-mono text-xs text-white/80">
                  Per LinkedIn account · Every plan
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6 lg:pb-2">
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-300">
              05 / Account safety engine
            </p>
            <h2 className="af-display text-3xl font-extrabold leading-[1.04] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
              Plans change the numbers, never the protection.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base">
              LinkedIn notices accounts that act like machines. Ampliflow paces
              every action in the cloud with the same safety rules on every
              plan.
            </p>

            {/* Verified plan caps (Standard, Pro, Agency) */}
            <dl className="grid grid-cols-3 border-t border-white/15 pt-4">
              {VERIFIED_PLANS.map((plan) => (
                <div key={plan.name} className="pr-3">
                  <dt className="af-mono text-[11px] uppercase tracking-[0.06em] text-neutral-400">
                    {plan.name}
                  </dt>
                  <dd className="af-mono mt-1 text-sm font-semibold text-white">
                    {plan.cap}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Bottom row: Guardrail selector (left) + crisp hairline inspector (right) */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div
            role="tablist"
            aria-label="Ampliflow safety guardrails"
            className="divide-y divide-white/15 border-y border-white/15 lg:col-span-5"
          >
            {SAFETY_RULES.map((rule) => {
              const active = rule.id === activeId
              return (
                <button
                  key={rule.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(rule.id)}
                  className={`flex w-full items-start gap-3.5 py-4 text-left transition-colors ${
                    active ? 'text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <span
                    className={`af-mono mt-0.5 text-xs font-semibold ${
                      active ? 'text-[#818cf8]' : 'text-neutral-400'
                    }`}
                  >
                    {rule.index}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{rule.title}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-neutral-300' : 'text-neutral-400'
                      }`}
                    >
                      {rule.summary}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          <div
            ref={stageRef}
            className="flex items-center lg:col-span-7"
          >
            <div
              key={activeRule.id}
              data-safety-panel
              className="w-full border border-white/20 bg-[#18181b] p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3.5">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                  <ShieldCheck className="size-4 text-[#818cf8]" />
                  {activeRule.title}
                </span>
                <span className="af-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-neutral-400">
                  <Cloud className="size-3.5" />
                  Runs in the cloud
                </span>
              </div>

              {activeId === 'cap' && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs text-neutral-300">
                      Hard daily ceiling per LinkedIn account
                    </span>
                    <span className="af-mono text-xl font-semibold text-white">
                      25 / day
                    </span>
                  </div>
                  <div className="h-2 w-full bg-white/10">
                    <div className="h-full w-full bg-[#2F37D9]" />
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-400">
                    At most 25 connection requests a day on Standard, Pro, and
                    Agency — upgrading adds seats and workflows, never higher
                    spam limits.
                  </p>
                </div>
              )}

              {activeId === 'hours' && (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-neutral-300">
                    <span className="inline-flex items-center gap-1.5 font-medium text-white">
                      <Clock className="size-3.5 text-[#818cf8]" />
                      Inside your timezone’s working hours
                    </span>
                    <span className="af-mono text-[11px] text-neutral-400">
                      Laptop closed
                    </span>
                  </div>

                  <div className="divide-y divide-white/10 border-y border-white/10 text-xs">
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-white">Invite sent</span>
                      <span className="af-mono text-neutral-400">
                        Randomized gap
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-white">Follow-up queued</span>
                      <span className="af-mono text-neutral-400">
                        Non-uniform timing
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5 text-neutral-400">
                      <span>Outside working hours</span>
                      <span className="af-mono">Paused until next day</span>
                    </div>
                  </div>
                </div>
              )}

              {activeId === 'reply' && (
                <div className="mt-5 space-y-3">
                  <div className="border-l-2 border-[#22c55e] bg-[#14532d]/30 p-3.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#86efac]">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5" />
                        Reply detected
                      </span>
                      <span className="af-mono text-[11px]">
                        Sequence stopped
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-neutral-200">
                      “Thanks for connecting. Tuesday works — send a calendar invite?”
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <span className="text-neutral-400 line-through">
                      Scheduled follow-up note
                    </span>
                    <span className="af-mono inline-flex items-center gap-1 text-[11px] font-semibold text-[#86efac]">
                      <PauseCircle className="size-3.5" />
                      Cancelled
                    </span>
                  </div>
                </div>
              )}

              {activeId === 'dedupe' && (
                <div className="mt-5 divide-y divide-white/10 border-y border-white/10 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-semibold text-white">Priya Shah</p>
                      <p className="text-neutral-400">
                        Campaign A · Already messaged
                      </p>
                    </div>
                    <span className="af-mono text-[11px] text-[#a5b4fc]">
                      Existing thread
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-semibold text-white">Priya Shah</p>
                      <p className="text-neutral-400">
                        Campaign B · Imported list
                      </p>
                    </div>
                    <span className="af-mono inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-300">
                      <Ban className="size-3.5" />
                      Skipped automatically
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom real-product detail: Live monospace activity ticker + working-hours 25/day cap strip */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/15 pt-10 lg:grid-cols-12">
          {/* Monospace Activity Ticker */}
          <div className="border border-white/15 bg-[#18181b] p-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-300">
                Sample Cloud Activity Log
              </span>
              <span className="af-mono inline-flex items-center gap-1.5 text-[11px] text-[#86efac]">
                <span className="size-1.5 rounded-full bg-[#22c55e]" />
                Human pace
              </span>
            </div>

            <ul className="mt-3 divide-y divide-white/10">
              {[0, 1, 2, 3].map((slot) => {
                const item =
                  ACTIVITY_LOG[(tickerOffset + slot) % ACTIVITY_LOG.length]
                const isLatest = slot === 0
                return (
                  <li
                    key={`${item.time}-${item.lead}`}
                    className={`af-mono flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs transition-opacity ${
                      isLatest ? 'opacity-100' : 'opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-neutral-400">{item.time}</span>
                      <span
                        className={
                          item.tone === 'reply'
                            ? 'font-semibold text-[#86efac]'
                            : item.tone === 'queued'
                              ? 'text-neutral-400'
                              : 'text-white'
                        }
                      >
                        {item.action}
                      </span>
                    </div>
                    <span className="text-neutral-300">{item.lead}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Working-Hours Time-of-Day Strip with 25/day Cap Line */}
          <div className="flex flex-col justify-between border border-white/15 bg-[#18181b] p-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-300">
                Sample Working-Hours Distribution
              </span>
              <span className="af-mono text-[11px] text-[#a5b4fc]">
                Cap: 25 / day
              </span>
            </div>

            <div className="relative mt-5 pt-5">
              {/* 25/day cap line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1 flex items-center justify-between border-b border-dashed border-[#818cf8]/60 pb-1"
              >
                <span className="af-mono text-[10px] uppercase tracking-[0.06em] text-[#a5b4fc]">
                  Daily ceiling · 25 invites max
                </span>
              </div>

              <div className="grid grid-cols-10 items-end gap-1.5 pt-3 sm:gap-2">
                {WORKING_HOUR_BARS.map((slot) => (
                  <div
                    key={slot.hour}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div className="flex h-20 w-full items-end bg-white/5 p-0.5">
                      {slot.active ? (
                        <div
                          style={{ height: `${(slot.count / 5) * 100}%` }}
                          className="w-full bg-[#2F37D9]"
                        />
                      ) : (
                        <div className="h-1 w-full bg-white/15" />
                      )}
                    </div>
                    <span className="af-mono text-[9px] text-neutral-400 sm:text-[10px]">
                      {slot.hour}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3 text-xs text-neutral-300">
              Spread with random gaps inside working hours · Paused outside
              schedule
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
