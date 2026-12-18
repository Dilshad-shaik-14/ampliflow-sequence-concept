import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  ArrowUpRight,
  Bot,
  Briefcase,
  Building2,
  Check,
  Lock,
  Rocket,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { CAMPAIGN_PRESETS, type PersonaId } from '../data/campaigns'

type McpPromptId = 'replies' | 'drafts' | 'scopes'

interface McpPrompt {
  id: McpPromptId
  command: string
  assistantTitle: string
  assistantLines: string[]
  footerNote: string
}

const MCP_PROMPTS: McpPrompt[] = [
  {
    id: 'replies',
    command: 'Who replied to my campaigns this week?',
    assistantTitle: 'Read your Ampliflow inbox (read scope)',
    assistantLines: [
      'Priya Shah (Northwind) — “Thanks for connecting. Tuesday works — send a calendar invite?”',
      'Arjun Patel (BrightLabs) — “Open to a quick chat this week — what is the product?”',
    ],
    footerNote: 'Both sequences paused automatically when they answered.',
  },
  {
    id: 'drafts',
    command: 'Draft replies for everyone waiting on me.',
    assistantTitle: '2 reply drafts prepared — approval required',
    assistantLines: [
      'To Priya Shah: “Sending a calendar invite for Tuesday afternoon.”',
      'To Arjun Patel: “Happy to share a quick 15-min product walkthrough this week.”',
    ],
    footerNote: 'Nothing sends until you say yes. Same daily limits apply.',
  },
  {
    id: 'scopes',
    command: 'What permissions does my AI assistant have?',
    assistantTitle: 'Separate scopes at mcp.ampliflow.in',
    assistantLines: [
      'Read — View campaigns, leads, and inbox threads',
      'Write — Create or edit campaign and reply drafts',
      'Send — Asked for separately; respects working hours & 25/day cap',
    ],
    footerNote: 'You can disconnect any assistant at any time.',
  },
]

interface UseCaseCard {
  personaId: PersonaId
  icon: typeof Rocket
  title: string
  subtitle: string
  description: string
  guardrailNote: string
}

const USE_CASES: UseCaseCard[] = [
  {
    personaId: 'founders',
    icon: Rocket,
    title: 'Founders',
    subtitle: 'Founder-led outreach',
    description:
      'Reach your first customers and design partners yourself, without hiring an SDR or spending all week on manual messages.',
    guardrailNote: 'Drafted from 1 sentence · Pauses on reply',
  },
  {
    personaId: 'recruiters',
    icon: Briefcase,
    title: 'Recruiters',
    subtitle: 'Candidate outreach',
    description:
      'Turn a candidate search into steady, interested replies while keeping your LinkedIn account inside conservative daily limits.',
    guardrailNote: 'Max 25 requests/day · Never messages twice',
  },
  {
    personaId: 'agencies',
    icon: Building2,
    title: 'Agencies',
    subtitle: 'Multi-client workspaces',
    description:
      'Manage client campaigns from one workspace where each LinkedIn account keeps its own limits, working hours, and inbox.',
    guardrailNote: 'Separate limits & inbox per account',
  },
]

interface McpAndUseCasesProps {
  activePersona: PersonaId
  onLoadPersona: (persona: PersonaId) => void
}

export function McpAndUseCases({
  activePersona,
  onLoadPersona,
}: McpAndUseCasesProps) {
  const [selectedPrompt, setSelectedPrompt] = useState<McpPromptId>('replies')
  const outputRef = useRef<HTMLDivElement | null>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    if (!outputRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    tweenRef.current?.kill()

    const ctx = gsap.context(() => {
      tweenRef.current = gsap.from('[data-mcp-output]', {
        opacity: 0,
        y: 8,
        duration: 0.25,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, outputRef)

    return () => {
      tweenRef.current?.kill()
      ctx.revert()
    }
  }, [selectedPrompt])

  const activeMcp =
    MCP_PROMPTS.find((item) => item.id === selectedPrompt) ?? MCP_PROMPTS[0]

  return (
    <section
      id="mcp-usecases"
      aria-label="AI assistants and use cases"
      className="scroll-mt-20 space-y-14"
    >
      {/* Part A: 05 / AI Assistant MCP Integration (borderless hairline split) */}
      <div data-reveal className="space-y-6">
        <div className="flex flex-col gap-3 border-b border-[#e5e5e5] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
              06 / AI assistant integration
            </p>
            <h2 className="af-display mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#171717] sm:text-3xl">
              Drive Ampliflow from Claude, ChatGPT, or Cursor
            </h2>
          </div>

          <span className="af-mono inline-flex w-fit items-center gap-1.5 border border-[#e5e5e5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2F37D9]">
            <Terminal className="size-3.5" />
            mcp.ampliflow.in
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Prompt picker */}
          <div className="space-y-2 lg:col-span-5">
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
              Plain-language commands (sample data)
            </p>
            <div className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] bg-white">
              {MCP_PROMPTS.map((item) => {
                const active = item.id === selectedPrompt
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPrompt(item.id)}
                    className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-xs transition-colors ${
                      active
                        ? 'border-l-2 border-l-[#2F37D9] bg-[#EEF0FE]/45 font-semibold text-[#171717]'
                        : 'text-[#525252] hover:bg-[#fafafa] hover:text-[#171717]'
                    }`}
                  >
                    <span>“{item.command}”</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Assistant response preview */}
          <div ref={outputRef} className="lg:col-span-7">
            <div
              key={activeMcp.id}
              data-mcp-output
              className="flex h-full flex-col justify-between bg-[#171717] p-5 text-white sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Bot className="size-4 text-[#a5b4fc]" />
                    {activeMcp.assistantTitle}
                  </span>
                  <span className="af-mono inline-flex items-center gap-1 text-[11px] text-neutral-300">
                    <Lock className="size-3" />
                    Same safety rules
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-white/10">
                  {activeMcp.assistantLines.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 py-2.5 text-xs leading-relaxed text-neutral-200"
                    >
                      <Check
                        className={`mt-0.5 size-3.5 shrink-0 ${
                          activeMcp.id === 'replies'
                            ? 'text-[#86efac]'
                            : 'text-[#a5b4fc]'
                        }`}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="af-mono mt-4 flex items-center gap-1.5 border-t border-white/15 pt-3 text-[11px] text-neutral-400">
                <ShieldCheck className="size-3.5 shrink-0 text-[#a5b4fc]" />
                <span>{activeMcp.footerNote}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: 06 / Use Cases — hairline-divided 3-column grid (no dotted grid, no stacked rounded boxes) */}
      <div data-reveal className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
              07 / Built for how you sell
            </p>
            <h2 className="af-display mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#171717] sm:text-3xl">
              Load any workflow directly into the workbench
            </h2>
          </div>

          <span className="af-mono inline-flex w-fit items-center gap-1.5 border border-[#e5e5e5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2F37D9]">
            <span className="size-1.5 rounded-full bg-[#2F37D9]" />
            Active: {CAMPAIGN_PRESETS[activePersona].label}
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
          {USE_CASES.map((item) => {
            const isActive = activePersona === item.personaId
            const preset = CAMPAIGN_PRESETS[item.personaId]
            const Icon = item.icon

            return (
              <article
                key={item.personaId}
                className={`flex flex-col justify-between p-5 transition-colors sm:p-6 ${
                  isActive ? 'bg-[#EEF0FE]/25' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex size-8 items-center justify-center ${
                          isActive
                            ? 'bg-[#2F37D9] text-white'
                            : 'bg-[#f5f5f5] text-[#171717]'
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <p className="af-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
                          {item.subtitle}
                        </p>
                        <h3 className="text-base font-bold text-[#171717]">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    {isActive && (
                      <span className="af-mono bg-[#EEF0FE] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#2F37D9]">
                        Active
                      </span>
                    )}
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-[#525252]">
                    {item.description}
                  </p>

                  {/* Hairline sequence spec summary */}
                  <div className="mt-4 space-y-2 border-t border-[#e5e5e5] pt-3">
                    <div className="af-mono flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#171717]">
                        Preset sequence
                      </span>
                      <span className="tabular-nums text-[#525252]">
                        {preset.leadPoolSize} leads
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#404040]">
                      {preset.steps.map((step, idx) => (
                        <span
                          key={step.id}
                          className="inline-flex items-center gap-1"
                        >
                          <span className="border border-[#e5e5e5] bg-[#fafafa] px-1.5 py-0.5">
                            {step.title}
                          </span>
                          {idx < preset.steps.length - 1 && (
                            <span className="text-[#2F37D9]">→</span>
                          )}
                        </span>
                      ))}
                    </div>

                    <p className="af-mono text-[10px] text-[#525252]">
                      {item.guardrailNote}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLoadPersona(item.personaId)}
                  className={`group mt-5 inline-flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border border-[#2F37D9] bg-[#EEF0FE] text-[#2F37D9] hover:bg-[#e3e6fd]'
                      : 'bg-[#171717] text-white hover:bg-[#262626]'
                  }`}
                >
                  <span>
                    {isActive
                      ? 'Loaded in workbench'
                      : `Load ${item.title.toLowerCase()} flow`}
                  </span>
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
