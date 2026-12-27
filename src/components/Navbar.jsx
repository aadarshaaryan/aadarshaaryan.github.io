import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const navLinks = [
  { name: 'Home', href: '#home', id: 'home' },
  { name: 'About', href: '#about', id: 'about' },
  { name: 'Skills', href: '#skills', id: 'skills' },
  { name: 'Projects', href: '#projects', id: 'projects' },
  { name: 'Services', href: '#services', id: 'services' },
  { name: 'Contact', href: '#contact', id: 'contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Deterministic scroll-spy that works cleanly across pinned GSAP sections too.
  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.id)
    let rafId = null

    const updateActive = () => {
      rafId = null
      const scrollY = window.scrollY || window.pageYOffset
      const viewportH = window.innerHeight || 1
      const docH = document.documentElement.scrollHeight

      if (scrollY < 80) {
        setActiveId('home')
        return
      }

      if (scrollY + viewportH >= docH - 40) {
        setActiveId(sectionIds[sectionIds.length - 1])
        return
      }

      // Check which section covers the upper-middle focal line (35% down the viewport).
      const probeY = viewportH * 0.35
      let current = sectionIds[0]

      for (let i = 0; i < sectionIds.length; i++) {
        const id = sectionIds[i]
        const el = document.getElementById(id)
        if (!el) continue

        // For GSAP-pinned sections, measure the outer .pin-spacer wrapper so active state holds while pinned.
        const targetEl =
          el.parentElement && el.parentElement.classList.contains('pin-spacer')
            ? el.parentElement
            : el
        const rect = targetEl.getBoundingClientRect()

        if (rect.top <= probeY) {
          current = id
        }
      }

      setActiveId(current)
    }

    const scheduleUpdate = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(updateActive)
    }

    updateActive()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleLinkClick = () => {
    setMenuOpen(false)
  }

  return (
    <header>
      <nav
        aria-label="Primary navigation"
        className={`fixed top-0 left-0 z-50 w-full px-5 py-3.5 transition-all duration-300 md:px-12 ${
          scrolled
            ? 'border-b border-white/10 bg-[#050505]/85 backdrop-blur-md md:py-4'
            : 'border-b border-white/10 bg-[#050505]/85 backdrop-blur-md md:border-b-0 md:bg-transparent md:py-6 md:backdrop-blur-none'
        }`}
      >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <a
          href="#home"
          onClick={handleLinkClick}
          className="truncate text-base font-bold tracking-[0.12em] sm:text-lg md:text-xl"
        >
          AADARSH<span className="text-neutral-400"> AARYAN.</span>
        </a>

        <div className="hidden items-center gap-8 lg:gap-10 md:flex">
          {navLinks.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.name}
                href={link.href}
                className={`relative text-sm transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {link.name}
                <span
                  className={`pointer-events-none absolute inset-x-0 -bottom-1.5 mx-auto h-[2px] rounded-full bg-[#42ff83] transition-all duration-300 ${
                    isActive ? 'w-full opacity-90' : 'w-0 opacity-0'
                  }`}
                />
              </a>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.03] text-white transition active:bg-white/10 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav"
          className="mt-3 flex max-w-full flex-col divide-y divide-white/10 overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a]/95 backdrop-blur-md md:hidden"
        >
          {navLinks.map((link, index) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={handleLinkClick}
                className={`flex min-h-[48px] items-center justify-between px-5 py-3 text-sm tracking-[0.16em] uppercase transition active:bg-white/10 active:text-white ${
                  isActive ? 'text-[#8dffb6]' : 'text-neutral-300'
                }`}
              >
                <span>{link.name}</span>
                <span className="text-[10px] tracking-widest text-neutral-400">
                  0{index}
                </span>
              </a>
            )
          })}
        </div>
      )}
      </nav>
    </header>
  )
}

export default Navbar
