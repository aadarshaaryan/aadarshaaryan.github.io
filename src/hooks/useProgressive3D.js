import { useCallback, useEffect, useState } from 'react'

// Safely detects browser WebGL support without crashing constrained or disabled drivers.
export function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
          canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
          canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

// Determines whether current device/network preferences favor lighter static rendering.
export function isConstrainedEnvironment(reducedMotion) {
  if (reducedMotion || typeof navigator === 'undefined') return Boolean(reducedMotion)
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (conn) {
    if (conn.saveData) return true
    if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return true
  }
  return false
}

// Progressively schedules WebGL initialization ONLY when appropriate:
// 1. Shell/UI loader is finished.
// 2. WebGL is supported and connection/motion settings permit 3D.
// 3. Target container is intersecting or near the viewport.
// 4. Either the visitor engages (touch/pointer/scroll/key) OR a post-paint idle window elapses.
export function useProgressive3D({
  loaderDone,
  isMobile,
  reducedMotion,
  targetRef,
}) {
  const [webglSupported] = useState(() => detectWebGLSupport())
  const [shouldMount3D, setShouldMount3D] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)

  const eligible =
    webglSupported && !webglFailed && !isConstrainedEnvironment(reducedMotion)

  useEffect(() => {
    if (!loaderDone || !eligible || shouldMount3D) return

    let cancelled = false
    let inViewport = true
    let engaged = false
    let idleFinished = false
    let idleId = null
    let fallbackTimer = null

    const tryEnable = () => {
      if (cancelled || !inViewport) return
      if (engaged || idleFinished) {
        setShouldMount3D(true)
      }
    }

    const observer =
      targetRef?.current && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]) {
                inViewport = entries[0].isIntersecting
                if (inViewport) tryEnable()
              }
            },
            { rootMargin: '120px 0px', threshold: 0.01 }
          )
        : null

    if (observer && targetRef?.current) {
      observer.observe(targetRef.current)
    }

    const onInteract = () => {
      engaged = true
      tryEnable()
      cleanupInteractionListeners()
    }

    const events = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown']
    const cleanupInteractionListeners = () => {
      events.forEach((ev) => window.removeEventListener(ev, onInteract))
    }
    events.forEach((ev) => window.addEventListener(ev, onInteract, { passive: true, once: true }))

    // Wait longer on throttled mobile GPUs unless the visitor actively touches/interacts first,
    // keeping initial Core Web Vitals (LCP / TBT) unblocked while still upgrading smoothly.
    const idleDelay = isMobile ? 4800 : 1200

    const scheduleIdle = () => {
      if (cancelled) return
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(
          () => {
            idleFinished = true
            tryEnable()
          },
          { timeout: isMobile ? 2000 : 1200 }
        )
      } else {
        idleFinished = true
        tryEnable()
      }
    }

    fallbackTimer = window.setTimeout(scheduleIdle, idleDelay)

    return () => {
      cancelled = true
      observer?.disconnect()
      cleanupInteractionListeners()
      window.clearTimeout(fallbackTimer)
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
    }
  }, [loaderDone, eligible, isMobile, shouldMount3D, targetRef])

  const markWebGLFailed = useCallback(() => {
    setWebglFailed(true)
  }, [])

  return {
    canUse3D: eligible,
    shouldMount3D: eligible && shouldMount3D,
    webglFailed,
    markWebGLFailed,
  }
}
