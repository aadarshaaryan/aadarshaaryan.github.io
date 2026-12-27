import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import AmoebaMascot from './AmoebaMascot'
import { SoftFloorShadow } from './StudioLighting'
import { setupStudioEnvironment } from './studioEnv'
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useIsMobile'

// Lazy-load optional Drei city HDRI & contact shadows strictly after initial WebGL frame.
const CityEnhancements = lazy(() => import('./CityEnhancements'))

// Fires once on the first completed WebGL frame.
function SceneReadyNotifier({ onReady }) {
  const notifiedRef = useRef(false)

  useFrame(() => {
    if (!notifiedRef.current) {
      notifiedRef.current = true
      onReady?.()
    }
  })

  return null
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

function HeroScene({
  contactHovered = false,
  onSceneReady,
  onWebGLFailure,
}) {
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()
  const containerRef = useRef(null)
  const envCleanupRef = useRef(null)
  const canvasElRef = useRef(null)
  const [isVisible, setIsVisible] = useState(true)
  const [firstFrameRendered, setFirstFrameRendered] = useState(false)
  const [mountEnhancements, setMountEnhancements] = useState(false)
  const [dreiShadowActive, setDreiShadowActive] = useState(false)

  useEffect(() => {
    return () => {
      envCleanupRef.current?.()
    }
  }, [])

  // Pause WebGL render loop automatically when Hero scrolls off-screen.
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsVisible(entries[0].isIntersecting)
        }
      },
      { threshold: 0.02 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Progressively load Drei city HDRI & contact shadows strictly after initial render on desktop;
  // on mobile, keep cheaper zero-network studio reflection + single-draw-call shadow.
  useEffect(() => {
    if (!firstFrameRendered || isMobile || reducedMotion) return
    let cancelled = false
    let idleId = null
    const timer = window.setTimeout(() => {
      if (cancelled) return
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(
          () => {
            if (!cancelled) setMountEnhancements(true)
          },
          { timeout: 1500 }
        )
      } else {
        setMountEnhancements(true)
      }
    }, 900)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
    }
  }, [firstFrameRendered, isMobile, reducedMotion])

  const handleFirstFrame = useCallback(() => {
    setFirstFrameRendered(true)
    onSceneReady?.()
  }, [onSceneReady])

  const handleContextLost = useCallback(
    (event) => {
      event.preventDefault()
      onWebGLFailure?.()
    },
    [onWebGLFailure]
  )

  useEffect(() => {
    return () => {
      canvasElRef.current?.removeEventListener('webglcontextlost', handleContextLost)
    }
  }, [handleContextLost])

  return (
    <SceneErrorBoundary onError={onWebGLFailure}>
      <div ref={containerRef} className="h-full w-full">
        <Canvas
          frameloop={isVisible ? 'always' : 'never'}
          camera={{
            position: [0, 0, isMobile ? 4.4 : 5],
            fov: isMobile ? 42 : 45,
          }}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: isMobile ? 'default' : 'high-performance',
          }}
          onCreated={({ gl, scene }) => {
            if (canvasElRef.current !== gl.domElement) {
              canvasElRef.current?.removeEventListener('webglcontextlost', handleContextLost)
              canvasElRef.current = gl.domElement
              gl.domElement.addEventListener('webglcontextlost', handleContextLost)
            }
            envCleanupRef.current?.()
            envCleanupRef.current = setupStudioEnvironment(gl, scene)
          }}
        >
          <ambientLight intensity={0.4} />

          <directionalLight position={[3, 4, 5]} intensity={1.9} color="#eef2f4" />

          <directionalLight
            position={[-4, -1, 2]}
            intensity={0.55}
            color="#96a3ad"
          />

          <pointLight position={[-3, 1.4, 2.2]} color="#b8fff0" intensity={1.25} />

          <pointLight
            position={[3.2, -1.8, 1.5]}
            color="#42ff83"
            intensity={contactHovered ? 1.15 : 0.6}
          />

          <AmoebaMascot
            contactHovered={contactHovered}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            mood="happy"
          />

          {!dreiShadowActive && (
            <SoftFloorShadow position={[0, -1.34, 0]} scale={2.9} opacity={0.42} />
          )}

          {mountEnhancements && (
            <Suspense fallback={null}>
              <EnhancementMountedTracker onMounted={() => setDreiShadowActive(true)} />
              <CityEnhancements includeShadows={!isMobile} />
            </Suspense>
          )}

          <SceneReadyNotifier onReady={handleFirstFrame} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}

function EnhancementMountedTracker({ onMounted }) {
  useEffect(() => {
    onMounted?.()
  }, [onMounted])
  return null
}

export default HeroScene
