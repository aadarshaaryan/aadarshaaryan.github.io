import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import AmoebaMascot from './AmoebaMascot'
import { SoftFloorShadow } from './StudioLighting'
import { setupStudioEnvironment } from './studioEnv'
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useIsMobile'

const CityEnhancements = lazy(() => import('./CityEnhancements'))

function FirstFrameTracker({ onReady }) {
  const doneRef = useRef(false)
  useFrame(() => {
    if (!doneRef.current) {
      doneRef.current = true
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

function NotFoundScene({ hovered = false, onWebGLFailure, onSceneReady }) {
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()
  const envCleanupRef = useRef(null)
  const canvasElRef = useRef(null)
  const [firstFrameRendered, setFirstFrameRendered] = useState(false)
  const [mountEnhancements, setMountEnhancements] = useState(false)
  const [dreiShadowActive, setDreiShadowActive] = useState(false)

  useEffect(() => {
    return () => {
      envCleanupRef.current?.()
    }
  }, [])

  useEffect(() => {
    if (!firstFrameRendered || isMobile || reducedMotion) return
    const timer = window.setTimeout(() => {
      setMountEnhancements(true)
    }, 900)
    return () => window.clearTimeout(timer)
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
      <div className="h-full w-full">
        <Canvas
          camera={{ position: [0, 0, isMobile ? 4.4 : 4.7], fov: 44 }}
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
          <directionalLight position={[-4, -1, 2]} intensity={0.55} color="#96a3ad" />
          <pointLight position={[-3, 1.4, 2.2]} color="#b8fff0" intensity={1.25} />
          <pointLight
            position={[3.2, -1.8, 1.5]}
            color="#42ff83"
            intensity={hovered ? 1.15 : 0.65}
          />

          <AmoebaMascot
            contactHovered={hovered}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            mood="confused"
            pointerCenterXRatio={0.5}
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

          <FirstFrameTracker onReady={handleFirstFrame} />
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

export default NotFoundScene
