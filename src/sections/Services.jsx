import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Search,
  X,
} from 'lucide-react'
import { PRICING_DISCLAIMERS, SERVICES } from '../config/siteConfig'
import { getServiceWhatsAppUrl } from '../utils/whatsapp'
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useIsMobile'

const DESKTOP_CARD_GAP = 24

function ServiceCard({
  service,
  isActive,
  onSelectService,
  onFocusCard,
  isMobile,
}) {
  return (
    <article
      className={`group relative flex shrink-0 flex-col justify-between border transition-all duration-500 ${
        isMobile
          ? 'w-[84vw] max-w-[340px] snap-center border-white/15 bg-[#0a0a0a]/95 p-5'
          : `w-[440px] xl:w-[480px] p-5 ${
              isActive
                ? 'scale-100 border-[#42ff83]/50 bg-[#0b0e0c]/95 opacity-100 shadow-[0_0_42px_rgba(66,255,131,0.09)]'
                : 'scale-[0.9] border-white/10 bg-[#070707]/85 opacity-55 hover:border-white/30 hover:opacity-85'
            }`
      }`}
    >
      {/* Keyboard-accessible click target overlay for inactive peeking desktop cards */}
      {!isMobile && !isActive && (
        <button
          type="button"
          onClick={onFocusCard}
          aria-label={`Focus ${service.name} package`}
          className="absolute inset-0 z-10 cursor-pointer bg-transparent"
        />
      )}

      {/* Top chrome/green accent hairline */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] transition-opacity duration-500 ${
          isActive || isMobile
            ? 'bg-gradient-to-r from-transparent via-[#42ff83]/80 to-transparent opacity-100'
            : 'bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-40'
        }`}
      />

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-[11px] tracking-[0.26em] text-neutral-400">
            / {service.number}
          </span>
          <span className="border border-white/15 bg-white/[0.02] px-2.5 py-0.5 text-[10px] tracking-[0.22em] text-neutral-300 uppercase">
            {service.category}
          </span>
        </div>

        <h3 className="text-xl font-semibold leading-snug tracking-tight text-white lg:text-[1.35rem]">
          {service.name}
        </h3>

        <p className="mt-1.5 text-xs leading-5 text-neutral-300 lg:text-[13px]">
          {service.summary}
        </p>

        {/* Editable starting price */}
        <div className="mt-3.5 flex items-baseline justify-between gap-2 border-y border-white/10 py-2.5">
          <span className="text-[10px] tracking-[0.22em] text-neutral-400 uppercase">
            {service.priceNote}
          </span>
          <span className="text-base font-semibold tracking-wide text-white lg:text-lg">
            {service.indicativePrice}
          </span>
        </div>

        {/* Representative features */}
        <ul className="mt-3 space-y-1.5 md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-1.5 md:space-y-0">
          {service.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-[11.5px] leading-4 text-neutral-300"
            >
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#42ff83]/85" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {/* Tech tags */}
        <p className="mt-3 text-[10.5px] leading-4 tracking-wide text-neutral-400">
          {service.technologies.join(' · ')}
        </p>
      </div>

      {/* Scope conditions + CTAs */}
      <div className="relative z-20 mt-3.5 border-t border-white/10 pt-2.5">
        <div className="mb-2.5 space-y-1 text-[10px] leading-[1.35]">
          {service.scopeNote && (
            <p className="text-neutral-300">{service.scopeNote}</p>
          )}
          {PRICING_DISCLAIMERS.map((line) => (
            <p key={line} className="text-neutral-400">
              {line}
            </p>
          ))}
        </div>

        <div className="flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => onSelectService(service.name)}
            className="flex min-h-[44px] flex-1 items-center justify-center border border-white bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-black uppercase transition hover:bg-transparent hover:text-white active:bg-transparent active:text-white"
          >
            Discuss This Package
          </button>

          <a
            href={getServiceWhatsAppUrl(service.name)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Message on WhatsApp about ${service.name}`}
            title={`Discuss ${service.name} on WhatsApp`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[#42ff83]/45 bg-[#42ff83]/[0.07] px-3 text-[#8dffb6] transition hover:border-[#42ff83] hover:bg-[#42ff83]/18"
          >
            <MessageCircle size={15} />
          </a>
        </div>
      </div>
    </article>
  )
}

function Services({ onSelectService }) {
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [cardWidth, setCardWidth] = useState(480)
  const [isDraggingScroll, setIsDraggingScroll] = useState(false)

  const sectionRef = useRef(null)
  const desktopTrackRef = useRef(null)
  const mobileTrackRef = useRef(null)
  const triggerRef = useRef(null)
  const cardWidthRef = useRef(480)

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SERVICES
    return SERVICES.filter((service) => {
      const haystack = [
        service.name,
        service.category,
        service.summary,
        ...service.technologies,
        ...service.features,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [query])

  const total = filteredServices.length
  const safeIndex = total === 0 ? 0 : Math.min(activeIndex, total - 1)
  const isSearching = query.trim().length > 0
  const usePinnedScroll = !isMobile && !reducedMotion && !isSearching && total > 1

  useEffect(() => {
    if (isMobile) return
    const track = desktopTrackRef.current
    if (!track) return

    const measure = () => {
      const firstCard = track.querySelector('article')
      if (firstCard) {
        cardWidthRef.current = firstCard.offsetWidth
        setCardWidth(firstCard.offsetWidth)
      }
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [isMobile, total])

  // Load GSAP ScrollTrigger dynamically ONLY on desktop (mobile never downloads GSAP).
  useEffect(() => {
    if (!usePinnedScroll || !sectionRef.current) {
      triggerRef.current = null
      return
    }

    let cancelled = false
    let ctx = null
    const sectionEl = sectionRef.current

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !sectionEl) return
        gsap.registerPlugin(ScrollTrigger)

        ctx = gsap.context(() => {
          const st = ScrollTrigger.create({
            trigger: sectionEl,
            start: 'top top',
            end: () => `+=${Math.max(1, total - 1) * 260}`,
            pin: true,
            scrub: 0.15,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onToggle: (self) => {
              const track = desktopTrackRef.current
              if (track) {
                const cw = cardWidthRef.current
                const step = cw + DESKTOP_CARD_GAP
                const offset = cw / 2 + self.progress * (total - 1) * step
                track.style.transform = `translate3d(${-offset}px, 0, 0)`
              }
              setIsDraggingScroll(self.isActive)
            },
            onUpdate: (self) => {
              const track = desktopTrackRef.current
              if (track) {
                const cw = cardWidthRef.current
                const step = cw + DESKTOP_CARD_GAP
                const offset = cw / 2 + self.progress * (total - 1) * step
                track.style.transform = `translate3d(${-offset}px, 0, 0)`
              }
              const next = Math.round(self.progress * (total - 1))
              setActiveIndex((prev) => (prev === next ? prev : next))
            },
          })
          triggerRef.current = st
        }, sectionEl)
      })
      .catch(() => {
        // Fallback gracefully to button/keyboard controls if GSAP fails to load.
      })

    return () => {
      cancelled = true
      triggerRef.current = null
      setIsDraggingScroll(false)
      ctx?.revert()
    }
  }, [usePinnedScroll, total])

  const scrollToMobileIndex = (index) => {
    const track = mobileTrackRef.current
    if (!track) return
    const targetCard = track.children[index]
    if (targetCard) {
      targetCard.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    }
  }

  const goToIndex = (nextIdx) => {
    if (total === 0) return
    const clamped = Math.max(0, Math.min(total - 1, nextIdx))
    setActiveIndex(clamped)

    if (usePinnedScroll && triggerRef.current && total > 1) {
      const st = triggerRef.current
      const progress = clamped / (total - 1)
      const targetScroll = st.start + (st.end - st.start) * progress
      window.scrollTo({
        top: targetScroll,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    } else if (isMobile) {
      scrollToMobileIndex(clamped)
    }
  }

  const handleSkipSection = () => {
    if (usePinnedScroll && triggerRef.current) {
      window.scrollTo({
        top: triggerRef.current.end + 24,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
      return
    }
    const contactEl = document.getElementById('contact')
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  const handleKeyDown = (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goToIndex(safeIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goToIndex(safeIndex - 1)
    }
  }

  const handleMobileScroll = () => {
    const track = mobileTrackRef.current
    if (!track || total === 0) return
    const center = track.scrollLeft + track.clientWidth / 2
    let closest = 0
    let minDiff = Infinity
    for (let i = 0; i < track.children.length; i++) {
      const el = track.children[i]
      const elCenter = el.offsetLeft + el.offsetWidth / 2
      const diff = Math.abs(elCenter - center)
      if (diff < minDiff) {
        minDiff = diff
        closest = i
      }
    }
    if (closest !== safeIndex) {
      setActiveIndex(closest)
    }
  }

  const handleClearSearch = () => {
    setQuery('')
    setActiveIndex(0)
  }

  const stepWidth = cardWidth + DESKTOP_CARD_GAP

  return (
    <section
      id="services"
      ref={sectionRef}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      aria-label="Services and Pricing"
      className="relative z-10 overflow-x-clip border-t border-white/10 py-16 outline-none md:flex md:h-screen md:min-h-[640px] md:flex-col md:justify-between md:pt-[76px] md:pb-5"
    >
      {/* Header + Search inside Services */}
      <div className="mx-auto w-full max-w-7xl px-5 md:px-12 lg:px-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-[10px] tracking-[0.4em] text-neutral-400 md:text-[11px] md:tracking-[0.48em]">
              04 / SERVICES &amp; PRICING
            </p>
            <h2 className="text-3xl font-semibold leading-[1.06] tracking-tight sm:text-4xl lg:text-[2.65rem]">
              WHAT CAN WE{' '}
              <span className="text-neutral-500">BUILD TOGETHER?</span>
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-5 text-neutral-300 md:text-sm">
              From ideas to interfaces, applications and experiences.
            </p>
          </div>

          <div className="w-full lg:max-w-xs xl:max-w-sm">
            <label htmlFor="services-search" className="sr-only">
              Search services, technologies or features
            </label>
            <div className="relative flex items-center">
              <Search
                size={14}
                className="pointer-events-none absolute left-3.5 text-neutral-400"
              />
              <input
                id="services-search"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search services, technologies or features..."
                className="min-h-[44px] w-full border border-white/15 bg-black/75 py-2 pl-9 pr-10 text-xs text-white placeholder-neutral-400 outline-none transition focus:border-[#42ff83]/60 sm:text-[13px]"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear services search"
                  className="absolute right-1.5 flex min-h-[36px] min-w-[36px] items-center justify-center text-neutral-300 transition hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {isSearching && (
              <p className="mt-1.5 text-[10.5px] text-neutral-300">
                Showing {total} matching {total === 1 ? 'service' : 'services'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Empty Search State */}
      {total === 0 ? (
        <div className="mx-auto my-12 w-full max-w-7xl px-5 md:px-12 lg:px-16">
          <div className="border border-white/10 bg-[#080808]/90 p-10 text-center">
            <p className="text-sm text-neutral-300">
              No services match &ldquo;{query.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={handleClearSearch}
              className="mt-4 min-h-[44px] border border-white/30 px-6 py-2 text-xs tracking-widest uppercase transition hover:border-white hover:bg-white hover:text-black"
            >
              Reset Search
            </button>
          </div>
        </div>
      ) : (
        <>
          {isMobile ? (
            <div
              ref={mobileTrackRef}
              onScroll={handleMobileScroll}
              className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filteredServices.map((service, index) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  isActive={index === safeIndex}
                  isMobile
                  onSelectService={onSelectService}
                  onFocusCard={() => goToIndex(index)}
                />
              ))}
            </div>
          ) : (
            <div className="relative my-auto w-full overflow-hidden py-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-[#050505] to-transparent lg:w-28" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-[#050505] to-transparent lg:w-28" />

              <div
                ref={desktopTrackRef}
                className={`relative left-1/2 flex w-max items-stretch gap-6 will-change-transform ${
                  isDraggingScroll
                    ? ''
                    : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
                style={
                  isDraggingScroll
                    ? undefined
                    : {
                        transform: `translate3d(${-(
                          cardWidth / 2 +
                          safeIndex * stepWidth
                        )}px, 0, 0)`,
                      }
                }
              >
                {filteredServices.map((service, index) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    isActive={index === safeIndex}
                    isMobile={false}
                    onSelectService={onSelectService}
                    onFocusCard={() => goToIndex(index)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Accessible controls + touch-safe progress indicators + Skip */}
          <div className="mx-auto mt-5 flex w-full max-w-7xl flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between md:mt-0 md:px-12 lg:px-16">
            <div className="flex items-center gap-2">
              <span className="mr-1 text-xs font-medium tracking-[0.22em] text-neutral-300 tabular-nums">
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1">
                {filteredServices.map((service, index) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => goToIndex(index)}
                    aria-label={`View ${service.name}`}
                    aria-current={index === safeIndex ? 'true' : undefined}
                    className="flex min-h-[28px] min-w-[24px] items-center justify-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 transition-all duration-300 ${
                        index === safeIndex
                          ? 'w-7 bg-[#42ff83]'
                          : 'w-2.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => goToIndex(safeIndex - 1)}
                disabled={safeIndex === 0}
                aria-label="Previous service"
                className="flex min-h-[44px] items-center gap-1.5 border border-white/20 bg-black/50 px-4 py-2 text-[11px] tracking-widest uppercase transition hover:border-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowLeft size={13} />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => goToIndex(safeIndex + 1)}
                disabled={safeIndex >= total - 1}
                aria-label="Next service"
                className="flex min-h-[44px] items-center gap-1.5 border border-white/20 bg-black/50 px-4 py-2 text-[11px] tracking-widest uppercase transition hover:border-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>Next</span>
                <ArrowRight size={13} />
              </button>

              {!isMobile && (
                <button
                  type="button"
                  onClick={handleSkipSection}
                  className="flex min-h-[44px] items-center gap-1.5 border border-[#42ff83]/40 bg-[#42ff83]/[0.05] px-4 py-2 text-[11px] tracking-widest text-[#8dffb6] uppercase transition hover:border-[#42ff83] hover:bg-[#42ff83]/15"
                >
                  <span>Skip</span>
                  <ArrowDown size={13} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Services
