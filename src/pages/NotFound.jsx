import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Compass } from 'lucide-react'
import BackgroundGrid from '../components/BackgroundGrid'
import GhostMascotFallback from '../components/GhostMascotFallback'
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useIsMobile'
import { useProgressive3D } from '../hooks/useProgressive3D'

const NotFoundScene = lazy(() => import('../scenes/NotFoundScene'))

function NotFound() {
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()
  const [mascotHovered, setMascotHovered] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const mascotRef = useRef(null)

  const { shouldMount3D, webglFailed, markWebGLFailed } = useProgressive3D({
    loaderDone: true,
    isMobile,
    reducedMotion,
    targetRef: mascotRef,
  })

  useEffect(() => {
    document.title = '404 — Page Not Found | Aadarsh Aaryan'
    let robotsMeta = document.querySelector('meta[name="robots"]')
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta')
      robotsMeta.setAttribute('name', 'robots')
      document.head.appendChild(robotsMeta)
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow')
  }, [])

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[#050505] text-white">
      <BackgroundGrid />

      <header className="relative z-10 w-full px-5 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a
            href="/"
            className="text-base font-bold tracking-[0.12em] sm:text-lg md:text-xl"
          >
            AADARSH<span className="text-neutral-400"> AARYAN.</span>
          </a>
          <a
            href="/"
            className="flex min-h-[44px] items-center text-xs tracking-[0.2em] text-neutral-300 uppercase transition hover:text-white"
          >
            Portfolio ↗
          </a>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center px-5 py-10 md:px-16">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="text-center lg:text-left">
            <p className="mb-3 text-[11px] tracking-[0.42em] text-[#42ff83] uppercase">
              Error 404 · Route Not Found
            </p>
            <h1 className="text-6xl font-bold leading-none tracking-tight sm:text-8xl md:text-9xl">
              4<span className="text-neutral-500">0</span>4
            </h1>
            <p className="mt-5 text-lg font-medium text-neutral-200 sm:text-xl">
              Looks like this page wandered off.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-neutral-300 lg:mx-0">
              Even the ghost isn&apos;t sure where that link goes. Head back to the
              main portfolio or explore projects below.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <a
                href="/"
                onMouseEnter={() => setMascotHovered(true)}
                onMouseLeave={() => setMascotHovered(false)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white bg-white px-7 py-3 text-xs font-semibold tracking-widest text-black uppercase transition hover:bg-transparent hover:text-white"
              >
                <ArrowLeft size={15} />
                <span>Back to Home</span>
              </a>
              <a
                href="/#projects"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/25 px-7 py-3 text-xs font-medium tracking-widest text-white uppercase transition hover:border-[#42ff83] hover:text-[#8dffb6]"
              >
                <Compass size={15} />
                <span>Explore Projects</span>
              </a>
            </div>
          </div>

          <div
            ref={mascotRef}
            aria-hidden="true"
            onMouseEnter={() => setMascotHovered(true)}
            onMouseLeave={() => setMascotHovered(false)}
            className="relative mx-auto flex h-[260px] w-full max-w-[380px] items-center justify-center sm:h-[320px] lg:h-[380px] lg:max-w-[460px]"
          >
            <div
              className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                shouldMount3D && sceneReady && !webglFailed ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <GhostMascotFallback
                animate={!reducedMotion}
                contactHovered={mascotHovered}
                mood="confused"
                priority
                className="h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64"
              />
            </div>

            {shouldMount3D && !webglFailed && (
              <div
                className={`h-full w-full transition-opacity duration-500 ${
                  sceneReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <Suspense fallback={null}>
                  <NotFoundScene
                    hovered={mascotHovered}
                    onSceneReady={() => setSceneReady(true)}
                    onWebGLFailure={markWebGLFailed}
                  />
                </Suspense>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default NotFound
