import { useEffect, useRef, useState } from 'react'
import { ArrowDown, BookOpen, Menu, X } from 'lucide-react'

export type NavSectionId = 'workbench' | 'safety-stage' | 'mcp-usecases'

interface NavLinkItem {
  id: NavSectionId
  label: string
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'workbench', label: 'Workbench' },
  { id: 'safety-stage', label: 'Safety' },
  { id: 'mcp-usecases', label: 'AI & Use cases' },
]

interface NavbarProps {
  onTryWorkbench: () => void
  onOpenRationale: () => void
}

export function Navbar({ onTryWorkbench, onOpenRationale }: NavbarProps) {
  const [compact, setCompact] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  })

  const navListRef = useRef<HTMLDivElement | null>(null)
  const linkRefs = useRef<Record<NavSectionId, HTMLAnchorElement | null>>({
    workbench: null,
    'safety-stage': null,
    'mcp-usecases': null,
  })

  // Track scroll position for compact header (>40px), 2px progress line, and active section
  useEffect(() => {
    let rafId = 0

    const updateOnScroll = () => {
      rafId = 0
      const scrollY = window.scrollY
      setCompact(scrollY > 40)

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0
      setScrollProgress(ratio)

      // Determine active section only once the visitor scrolls past the hero to Workbench
      const anchorOffset = scrollY + 180
      let current: NavSectionId | null = null
      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id)
        if (el && el.offsetTop <= anchorOffset) {
          current = item.id
        }
      }
      setActiveSection(current)
    }

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnScroll)
      }
    }

    updateOnScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  // Position sliding active-section underline cleanly
  useEffect(() => {
    const updateIndicator = () => {
      if (!activeSection) {
        setIndicator({ left: 0, width: 0 })
        return
      }
      const activeEl = linkRefs.current[activeSection]
      const listEl = navListRef.current
      if (!activeEl || !listEl) return
      const activeRect = activeEl.getBoundingClientRect()
      const listRect = listEl.getBoundingClientRect()
      setIndicator({
        left: activeRect.left - listRect.left,
        width: activeRect.width,
      })
    }

    updateIndicator()
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [activeSection, compact])

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const scrollToSection = (id: NavSectionId) => {
    setMobileOpen(false)
    setActiveSection(id)
    const target = document.getElementById(id)
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <header
      className={`sticky top-0 z-30 w-full bg-white transition-[border-color] duration-200 ${
        compact ? 'border-b border-[#e5e5e5]' : 'border-b border-transparent'
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 transition-[height] duration-200 motion-reduce:transition-none sm:px-6 ${
          compact ? 'h-13' : 'h-16'
        }`}
      >
        {/* Brand + mono status chip */}
        <div className="flex min-w-0 items-center gap-2.5">
          <a
            href="#"
            className="inline-flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9]"
          >
            <span className="inline-flex size-7 items-center justify-center bg-[#2F37D9] text-xs font-bold text-white">
              A
            </span>
            <span className="text-sm font-bold tracking-tight text-[#171717]">
              Ampliflow
            </span>
          </a>

          <span
            title="Unofficial concept, not affiliated with Ampliflow"
            className="af-mono inline-flex items-center gap-1.5 truncate border border-[#e5e5e5] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium text-[#525252]"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 animate-pulse rounded-full bg-[#2F37D9] motion-reduce:animate-none"
            />
            <span className="truncate">concept · sample data</span>
          </span>
        </div>

        {/* Desktop navigation links with sliding blue indicator */}
        <nav
          aria-label="Page sections"
          className="hidden items-center md:flex"
        >
          <div
            ref={navListRef}
            className="relative flex items-center gap-4 lg:gap-6"
          >
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id
              return (
                <a
                  key={item.id}
                  ref={(el) => {
                    linkRefs.current[item.id] = el
                  }}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection(item.id)
                  }}
                  aria-current={active ? 'location' : undefined}
                  className={`py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F37D9] ${
                    active
                      ? 'text-[#171717]'
                      : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}

            {/* Sliding 2px active section marker */}
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${indicator.left}px)`,
                width: `${indicator.width}px`,
                opacity: activeSection ? 1 : 0,
              }}
              className="pointer-events-none absolute -bottom-1 left-0 h-[2px] bg-[#2F37D9] transition-all duration-200 motion-reduce:transition-none"
            />
          </div>
        </nav>

        {/* Desktop Actions + Keycap Hints */}
        <div className="hidden items-center gap-2.5 md:flex">
          <div
            aria-label="Keyboard shortcuts"
            className="af-mono hidden items-center gap-2 pr-1 text-[10px] text-[#525252] xl:flex"
          >
            <span>
              <kbd className="border border-[#d4d4d4] bg-[#fafafa] px-1 py-0.5 font-semibold text-[#171717]">
                D
              </kbd>{' '}
              draft
            </span>
            <span>
              <kbd className="border border-[#d4d4d4] bg-[#fafafa] px-1 py-0.5 font-semibold text-[#171717]">
                R
              </kbd>{' '}
              reply
            </span>
            <span>
              <kbd className="border border-[#d4d4d4] bg-[#fafafa] px-1 py-0.5 font-semibold text-[#171717]">
                1-3
              </kbd>{' '}
              audience
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenRationale}
            className="inline-flex h-8 items-center gap-1.5 border border-[#d4d4d4] bg-white px-3 text-xs font-semibold text-[#171717] transition-colors duration-150 hover:bg-[#fafafa] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9]"
          >
            <BookOpen className="size-3.5 text-[#525252]" />
            <span>Why I built this</span>
          </button>

          <button
            type="button"
            onClick={onTryWorkbench}
            className="inline-flex h-8 items-center gap-1.5 bg-[#2F37D9] px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#252cb8] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9]"
          >
            <span>Try the live workbench</span>
            <ArrowDown className="size-3.5" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-sheet"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex size-9 items-center justify-center border border-[#e5e5e5] bg-white text-[#171717] transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] md:hidden"
        >
          {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {/* Full-width mobile navigation sheet */}
      {mobileOpen && (
        <div
          id="mobile-nav-sheet"
          className="border-t border-[#e5e5e5] bg-white px-4 py-5 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection(item.id)
                  }}
                  aria-current={active ? 'location' : undefined}
                  className={`flex items-center justify-between py-3.5 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F37D9] ${
                    active ? 'text-[#2F37D9]' : 'text-[#171717]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="size-2 bg-[#2F37D9]" aria-hidden="true" />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onTryWorkbench()
              }}
              className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#2F37D9] px-4 text-sm font-semibold text-white active:translate-y-px"
            >
              <span>Try the live workbench</span>
              <ArrowDown className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenRationale()
              }}
              className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#d4d4d4] bg-white px-4 text-sm font-semibold text-[#171717] active:translate-y-px"
            >
              <BookOpen className="size-4 text-[#525252]" />
              <span>Why I built this</span>
            </button>
          </div>

          <p className="af-mono mt-4 text-[11px] text-[#525252]">
            Unofficial concept · not affiliated with Ampliflow · Built by
            DilshadShaik
          </p>
        </div>
      )}

      {/* 2px solid blue scroll-progress line along bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
      >
        <div
          style={{
            transform: `scaleX(${scrollProgress})`,
            transformOrigin: 'left center',
          }}
          className="h-full w-full bg-[#2F37D9]"
        />
      </div>
    </header>
  )
}
