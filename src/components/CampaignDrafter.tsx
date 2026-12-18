import { ArrowRight, Check, Sparkles, Users } from 'lucide-react'
import { CAMPAIGN_PRESETS, type PersonaId } from '../data/campaigns'

export type DraftStage = 'idle' | 'drafting' | 'ready'

interface CampaignDrafterProps {
  selectedPersona: PersonaId
  prompt: string
  draftStage: DraftStage
  draftStepIndex: number
  onSelectPersona: (persona: PersonaId) => void
  onPromptChange: (value: string) => void
  onDraft: () => void
}

const PERSONA_ORDER: PersonaId[] = ['founders', 'recruiters', 'agencies']
const DRAFT_STAGES = ['Audience', 'Sequence', 'Messages'] as const

export function CampaignDrafter({
  selectedPersona,
  prompt,
  draftStage,
  draftStepIndex,
  onSelectPersona,
  onPromptChange,
  onDraft,
}: CampaignDrafterProps) {
  const preset = CAMPAIGN_PRESETS[selectedPersona]
  const isDrafting = draftStage === 'drafting'

  return (
    <section
      data-reveal
      aria-label="Campaign drafter"
      className="border-b border-[#e5e5e5] pb-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
            01 / Describe &amp; draft
          </p>
          <h2 className="af-display mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#171717] sm:text-3xl">
            From one sentence to a safe 3-step sequence
          </h2>
        </div>

        {/* Persona presets */}
        <div
          role="tablist"
          aria-label="Target persona presets"
          className="inline-flex w-full border border-[#e5e5e5] bg-white p-1 sm:w-auto"
        >
          {PERSONA_ORDER.map((id) => {
            const active = id === selectedPersona
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectPersona(id)}
                className={`flex-1 px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                {CAMPAIGN_PRESETS[id].label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Prompt input + Draft button */}
      <form
        className="mt-5 flex flex-col gap-2.5 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          onDraft()
        }}
      >
        <label htmlFor="campaign-prompt" className="sr-only">
          Who do you want to reach?
        </label>
        <input
          id="campaign-prompt"
          type="text"
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Who do you want to reach and why?"
          className="h-12 flex-1 rounded-lg border border-[#d4d4d4] bg-white px-4 text-sm text-[#171717] placeholder:text-[#a3a3a3] focus:border-[#2F37D9] focus:outline-none"
        />
        <button
          type="submit"
          className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2F37D9] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#252cb8] active:scale-[0.99]"
        >
          <Sparkles className="size-4" />
          <span>{isDrafting ? 'Re-drafting…' : 'Draft campaign'}</span>
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          <kbd className="af-mono hidden rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/90 sm:inline">
            D
          </kbd>
        </button>
      </form>

      {/* Draft progress / ready summary bar */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#525252]">
          <span className="af-mono inline-flex items-center gap-1.5 font-medium text-[#2F37D9]">
            <Users className="size-3.5" />
            {preset.audienceSummary}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2" aria-live="polite">
          {DRAFT_STAGES.map((stageName, idx) => {
            const done =
              draftStage === 'ready' || (isDrafting && draftStepIndex > idx)
            const active = isDrafting && draftStepIndex === idx

            return (
              <span
                key={stageName}
                className={`af-mono inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  done
                    ? 'border-[#171717] bg-[#171717] text-white'
                    : active
                      ? 'border-[#2F37D9] bg-[#EEF0FE] text-[#2F37D9]'
                      : 'border-[#e5e5e5] bg-white text-[#525252]'
                }`}
              >
                {done ? (
                  <Check className="size-3" />
                ) : (
                  <span
                    className={`size-1.5 rounded-full ${
                      active ? 'animate-pulse bg-[#2F37D9]' : 'bg-[#a3a3a3]'
                    }`}
                  />
                )}
                {stageName}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
