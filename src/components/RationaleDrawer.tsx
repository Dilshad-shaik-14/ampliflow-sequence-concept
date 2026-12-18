import { useEffect } from 'react'
import { ExternalLink, X } from 'lucide-react'

interface RationaleDrawerProps {
  open: boolean
  onClose: () => void
}

const RATIONALE = [
  {
    label: '01',
    title: "See it work, don't just read about it",
    body: 'Instead of describing what the product does, the hero plays a short sample day. Pick Founders, Recruiters or Agencies and the lead, the message and the counts change with it.',
  },
  {
    label: '02',
    title: 'Show what the auto-pause protects you from',
    body: "Switch auto-pause off and the follow-up goes out after a reply. It's an illustration, labelled as one, and it shows why the pause matters better than a sentence would.",
  },
  {
    label: '03',
    title: 'Keep it small and honest',
    body: "I left out particles, glow and tilt effects because they don't explain the product. All data is sample data, and the 25/day cap is the only limit I show.",
  },
] as const

const APPLICANT_LINKS = [
  {
    label: 'Loom walkthrough',
    value: 'loom.com/share/55164189529a...',
    href: 'https://www.loom.com/share/55164189529a4a7398b8d1b3d27a3888',
  },
  {
    label: 'GitHub repo',
    value: 'Dilshad-shaik-14/ampliflow-sequence-concept',
    href: 'https://github.com/Dilshad-shaik-14/ampliflow-sequence-concept',
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/dilshadsk',
    href: 'https://www.linkedin.com/in/dilshadsk/',
  },
] as const

export function RationaleDrawer({ open, onClose }: RationaleDrawerProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rationale-drawer-title"
    >
      {/* Solid dimmed backdrop (no blur) */}
      <button
        type="button"
        aria-label="Close rationale drawer"
        onClick={onClose}
        className="fixed inset-0 bg-neutral-950/40"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#171717] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5e5e5] px-5 py-4">
          <div>
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2F37D9]">
              Application Note
            </p>
            <h2
              id="rationale-drawer-title"
              className="af-display mt-0.5 text-lg font-bold tracking-tight text-[#171717]"
            >
              Why I built this sandbox
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex size-8 items-center justify-center border border-[#e5e5e5] text-[#525252] transition-colors hover:bg-[#f5f5f5] hover:text-[#171717]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
            {RATIONALE.map((item) => (
              <div key={item.label} className="py-4">
                <span className="af-mono text-[11px] font-semibold text-[#2F37D9]">
                  {item.label}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-[#171717]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <p className="af-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
              Applicant Links
            </p>
            <dl className="mt-2.5 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#525252]">Name</dt>
                <dd className="font-semibold text-[#171717]">DilshadShaik</dd>
              </div>
              {APPLICANT_LINKS.map((link) => (
                <div
                  key={link.label}
                  className="flex items-center justify-between py-2.5"
                >
                  <dt className="text-[#525252]">{link.label}</dt>
                  <dd>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#2F37D9] hover:underline"
                    >
                      <span>{link.value}</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </aside>
    </div>
  )
}
