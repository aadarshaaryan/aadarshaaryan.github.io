import { useEffect } from 'react'

// Lightweight IntersectionObserver reveal that automatically handles lazy-mounted sections
// without requiring GSAP on initial page load.
function ScrollAnimations() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observed = new WeakSet()

    const revealImmediately = (el) => {
      el.classList.add('is-revealed')
    }

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('.reveal').forEach(revealImmediately)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealImmediately(entry.target)
            observer.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    )

    const scan = () => {
      document.querySelectorAll('.reveal').forEach((el) => {
        if (observed.has(el)) return
        observed.add(el)
        // Reveal elements already above/in initial viewport without shift
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.95) {
          revealImmediately(el)
        } else {
          observer.observe(el)
        }
      })
    }

    scan()

    const rootEl = document.getElementById('main-content') || document.body
    const mutationObserver = new MutationObserver(scan)
    mutationObserver.observe(rootEl, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutationObserver.disconnect()
    }
  }, [])

  return null
}

export default ScrollAnimations
