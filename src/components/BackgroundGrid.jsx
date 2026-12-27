import { useEffect, useRef } from 'react'

const CHARS = ['0', '1', '{', '}', '[', ']', '<', '>', '/', '\\', '+', '*', ';', ':', '=']
const DESKTOP_CELL_SIZE = 44
const MOBILE_CELL_SIZE = 40
const DESKTOP_RADIUS = 165
const MOBILE_RADIUS = 155
const DESKTOP_MAX_PUSH = 24
const MOBILE_MAX_PUSH = 28
const DESKTOP_BASE_ALPHA = 0.11

// Deterministic character lookup so the sparse pattern stays anchored while scrolling.
function pickChar(col, row) {
  const n = Math.abs(Math.imul(col * 374761393 + row * 668265263, 1274126177))
  return CHARS[(n >>> 16) % CHARS.length]
}

function BackgroundGrid() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)')
    const mobileWidthQuery = window.matchMedia('(max-width: 767px)')

    let width = 0
    let height = 0
    let dpr = 1
    let cellSize = DESKTOP_CELL_SIZE
    let cols = 0
    let rows = 0
    let offsetsX = new Float32Array(0)
    let offsetsY = new Float32Array(0)
    let glows = new Float32Array(0)

    let rafId = null
    let isRunning = false
    let isDisposed = false

    // Shared active pointer (mouse on desktop, finger on mobile).
    const target = { x: -9999, y: -9999, active: false }
    const smooth = { x: -9999, y: -9999 }
    let scrollY = window.scrollY || 0
    // Track last active touch timestamp so brief browser scroll handoffs don't abruptly hide the wave.
    let lastTouchTime = 0
    let isTouchHeld = false

    const isMobileOrTouch = () =>
      coarsePointerQuery.matches || mobileWidthQuery.matches

    const resize = () => {
      const mobile = isMobileOrTouch()
      cellSize = mobile ? MOBILE_CELL_SIZE : DESKTOP_CELL_SIZE
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
      width = window.innerWidth
      height = window.innerHeight

      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(width / cellSize) + 2
      rows = Math.ceil(height / cellSize) + 2
      const count = cols * rows
      offsetsX = new Float32Array(count)
      offsetsY = new Float32Array(count)
      glows = new Float32Array(count)

      drawFrame(false)
    }

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height)

      const mobile = isMobileOrTouch()
      const activeInteractive = !reducedMotionQuery.matches

      // On mobile/touch, keep the background clean/blank when no finger is active.
      if (mobile && !animate) {
        return false
      }

      const scrollRowBase = Math.floor(scrollY / cellSize)
      const offsetTop = -(scrollY % cellSize)
      const offsetLeft = (width % cellSize) * 0.5 - cellSize * 0.5

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      let needsMoreFrames = false

      if (animate && activeInteractive && target.active) {
        const trackEase = mobile ? 0.42 : 0.18
        smooth.x += (target.x - smooth.x) * trackEase
        smooth.y += (target.y - smooth.y) * trackEase
        if (Math.hypot(target.x - smooth.x, target.y - smooth.y) > 0.35) {
          needsMoreFrames = true
        }
      }

      // Gently allow a short hold grace period during touch-scroll compositor handoff.
      const touchGraceActive =
        mobile && isTouchHeld && performance.now() - lastTouchTime < 1800
      const fieldActive =
        animate && activeInteractive && (target.active || touchGraceActive)

      const radius = mobile ? MOBILE_RADIUS : DESKTOP_RADIUS
      const radiusSq = radius * radius
      const maxPush = mobile ? MOBILE_MAX_PUSH : DESKTOP_MAX_PUSH

      const baseFont = '11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      const waveFont = '13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      ctx.font = baseFont
      let usingWaveFont = false

      for (let r = 0; r < rows; r++) {
        const baseY = offsetTop + r * cellSize + cellSize * 0.5
        const worldRow = scrollRowBase + r

        for (let c = 0; c < cols; c++) {
          const baseX = offsetLeft + c * cellSize + cellSize * 0.5
          const idx = r * cols + c

          let targetOx = 0
          let targetOy = 0
          let targetGlow = 0

          if (fieldActive) {
            const dx = baseX - smooth.x
            const dy = baseY - smooth.y
            const distSq = dx * dx + dy * dy

            if (distSq < radiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq)
              const t = 1 - dist / radius
              // Smooth bell-shaped liquid wave bulge (arches outward cleanly like a flexible surface).
              const bulge = Math.sin(t * Math.PI) * 0.72 + t * t * 0.45
              const glowEase = t * t * (3 - 2 * t)
              const push = bulge * maxPush
              const invDist = 1 / dist
              targetOx = dx * invDist * push
              targetOy = dy * invDist * push
              targetGlow = glowEase
            }
          }

          if (animate && activeInteractive) {
            const followRate = mobile ? 0.28 : 0.16
            const glowRate = mobile ? (targetGlow > glows[idx] ? 0.34 : 0.15) : 0.16
            const ox = offsetsX[idx] + (targetOx - offsetsX[idx]) * followRate
            const oy = offsetsY[idx] + (targetOy - offsetsY[idx]) * followRate
            const gl = glows[idx] + (targetGlow - glows[idx]) * glowRate
            offsetsX[idx] = ox
            offsetsY[idx] = oy
            glows[idx] = gl

            if (Math.abs(ox) > 0.08 || Math.abs(oy) > 0.08 || gl > 0.012) {
              needsMoreFrames = true
            }
          }

          const g = animate && activeInteractive ? glows[idx] : 0

          // Mobile: invisible unless under the active finger (and smoothly fading out on lift).
          if (mobile && g <= 0.018) continue

          const x = baseX + (animate && activeInteractive ? offsetsX[idx] : 0)
          const y = baseY + (animate && activeInteractive ? offsetsY[idx] : 0)
          const char = pickChar(c, worldRow)

          if (g > 0.02) {
            const wantWaveFont = g > 0.32
            if (wantWaveFont !== usingWaveFont) {
              ctx.font = wantWaveFont ? waveFont : baseFont
              usingWaveFont = wantWaveFont
            }

            const red = Math.round(188 - g * 122)
            const green = Math.round(196 + g * 59)
            const blue = Math.round(206 - g * 75)
            const alpha = mobile ? Math.min(1, g * 0.92) : DESKTOP_BASE_ALPHA + g * 0.72

            if (g > 0.32) {
              ctx.fillStyle = `rgba(66, 255, 131, ${(g - 0.3) * 0.22})`
              ctx.beginPath()
              ctx.arc(x, y, 7 + g * 6, 0, Math.PI * 2)
              ctx.fill()
            }

            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`
          } else {
            if (usingWaveFont) {
              ctx.font = baseFont
              usingWaveFont = false
            }
            ctx.fillStyle = `rgba(188, 196, 206, ${DESKTOP_BASE_ALPHA})`
          }

          ctx.fillText(char, x, y)
        }
      }

      // Keep the loop alive while a finger is held down on mobile.
      if (mobile && (target.active || touchGraceActive)) {
        needsMoreFrames = true
      }

      return needsMoreFrames
    }

    const startLoop = () => {
      if (isRunning || isDisposed || reducedMotionQuery.matches) return
      isRunning = true

      const tick = () => {
        if (isDisposed) {
          isRunning = false
          return
        }
        const keepGoing = drawFrame(true)
        if (keepGoing) {
          rafId = window.requestAnimationFrame(tick)
        } else {
          isRunning = false
          rafId = null
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const activatePoint = (x, y, snap) => {
      if (snap || !target.active) {
        smooth.x = x
        smooth.y = y
      }
      target.x = x
      target.y = y
      target.active = true
      startLoop()
    }

    // Works seamlessly for both desktop mouse and mobile touch/pen pointers.
    const handlePointerDown = (event) => {
      if (reducedMotionQuery.matches) return
      if (event.pointerType === 'touch' || event.pointerType === 'pen') {
        isTouchHeld = true
        lastTouchTime = performance.now()
      }
      activatePoint(event.clientX, event.clientY, true)
    }

    const handlePointerMove = (event) => {
      if (reducedMotionQuery.matches) return
      if (isMobileOrTouch()) {
        if (event.pointerType === 'mouse' && !isTouchHeld) return
        isTouchHeld = true
        lastTouchTime = performance.now()
      }
      activatePoint(event.clientX, event.clientY, false)
    }

    const handlePointerUp = () => {
      if (isMobileOrTouch()) {
        isTouchHeld = false
        target.active = false
        startLoop()
      }
    }

    const handlePointerLeave = () => {
      if (!isMobileOrTouch()) {
        target.active = false
        startLoop()
      }
    }

    // Dedicated Touch Events backup for mobile browsers.
    const handleTouchStart = (event) => {
      if (reducedMotionQuery.matches || !isMobileOrTouch()) return
      const touch = event.touches && event.touches[0]
      if (!touch) return
      isTouchHeld = true
      lastTouchTime = performance.now()
      activatePoint(touch.clientX, touch.clientY, true)
    }

    const handleTouchMove = (event) => {
      if (reducedMotionQuery.matches || !isMobileOrTouch()) return
      const touch = event.touches && event.touches[0]
      if (!touch) return
      isTouchHeld = true
      lastTouchTime = performance.now()
      activatePoint(touch.clientX, touch.clientY, false)
    }

    const handleTouchEnd = (event) => {
      if (!isMobileOrTouch()) return
      if (!event.touches || event.touches.length === 0) {
        isTouchHeld = false
        target.active = false
        startLoop()
      }
    }

    const handleScroll = () => {
      scrollY = window.scrollY || 0
      if (!isRunning) {
        drawFrame(!isMobileOrTouch() || target.active || isTouchHeld)
        if (target.active || isTouchHeld) startLoop()
      }
    }

    const handleModeChange = () => {
      isTouchHeld = false
      target.active = false
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
        isRunning = false
      }
      resize()
    }

    resize()

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true })
    document.documentElement.addEventListener('mouseleave', handlePointerLeave)
    reducedMotionQuery.addEventListener('change', handleModeChange)
    coarsePointerQuery.addEventListener('change', handleModeChange)
    mobileWidthQuery.addEventListener('change', handleModeChange)

    return () => {
      isDisposed = true
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchEnd)
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave)
      reducedMotionQuery.removeEventListener('change', handleModeChange)
      coarsePointerQuery.removeEventListener('change', handleModeChange)
      mobileWidthQuery.removeEventListener('change', handleModeChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}

export default BackgroundGrid
