import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Award, Download, ExternalLink } from 'lucide-react'
import Navbar from './components/Navbar'
import BackgroundGrid from './components/BackgroundGrid'
import BuilderLoader from './components/BuilderLoader'
import GhostMascotFallback from './components/GhostMascotFallback'
import ScrollAnimations from './components/ScrollAnimations'
import { useIsMobile, usePrefersReducedMotion } from './hooks/useIsMobile'
import { useProgressive3D } from './hooks/useProgressive3D'
import {
  CERTIFICATIONS,
  CONTACT_CONFIG,
  EDUCATION,
  EXPERIENCE,
  QUICK_ANSWERS,
  SERVICES,
  SITE_OWNER,
  SKILL_GROUPS,
} from './config/siteConfig'

// Dynamically import Three.js 3D scene and below-the-fold sections for progressive enhancement.
const HeroScene = lazy(() => import('./scenes/HeroScene'))
const Projects = lazy(() => import('./sections/Projects'))
const Services = lazy(() => import('./sections/Services'))
const Contact = lazy(() => import('./sections/Contact'))

function App() {
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()

  const [contactHovered, setContactHovered] = useState(false)
  const [selectedService, setSelectedService] = useState(SERVICES[0].name)

  // Shell-only readiness milestones: completely decoupled from Three.js / WebGL shaders & HDR loading.
  const [fontsReady, setFontsReady] = useState(false)
  const [uiHydrated, setUiHydrated] = useState(false)
  const [loaderExiting, setLoaderExiting] = useState(false)
  const [loaderDone, setLoaderDone] = useState(false)
  const [displayProgress, setDisplayProgress] = useState(35)
  const [sceneReady, setSceneReady] = useState(false)

  const finishStartedRef = useRef(false)
  const heroSlotRef = useRef(null)

  const { shouldMount3D, webglFailed, markWebGLFailed } = useProgressive3D({
    loaderDone,
    isMobile,
    reducedMotion,
    targetRef: heroSlotRef,
  })

  useEffect(() => {
    document.title = SITE_OWNER.seoTitle
    const frameId = window.requestAnimationFrame(() => {
      setUiHydrated(true)
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [])

  // Track font readiness with a tight cap so slow networks never stall initial paint.
  useEffect(() => {
    let active = true
    const fontCap = window.setTimeout(() => {
      if (active) setFontsReady(true)
    }, 220)

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setFontsReady(true)
        })
        .catch(() => {
          if (active) setFontsReady(true)
        })
    } else {
      window.requestAnimationFrame(() => {
        if (active) setFontsReady(true)
      })
    }

    return () => {
      active = false
      window.clearTimeout(fontCap)
    }
  }, [])

  // Compute shell readiness independent of WebGL initialization.
  const appReady = uiHydrated && fontsReady
  let targetProgress = 42
  let loadingStatus = 'Initializing experience...'

  if (appReady) {
    targetProgress = 100
    loadingStatus = 'Almost ready...'
  } else if (uiHydrated || fontsReady) {
    targetProgress = 76
    loadingStatus = 'Preparing visual elements...'
  }

  useEffect(() => {
    if (loaderDone) return
    const timer = window.setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev >= targetProgress) return prev
        const step = Math.max(4, Math.ceil((targetProgress - prev) * 0.42))
        return Math.min(targetProgress, prev + step)
      })
    }, 24)
    return () => window.clearInterval(timer)
  }, [targetProgress, loaderDone])

  // Prevent scroll jumps under the loader unless deep-linked to a section.
  useEffect(() => {
    if (loaderExiting || loaderDone || window.location.hash) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [loaderExiting, loaderDone])

  // Exit loader promptly once UI shell settles — never waits for WebGL/HDR.
  useEffect(() => {
    if (!appReady || displayProgress < 100 || finishStartedRef.current) return
    finishStartedRef.current = true

    const exitTimer = window.setTimeout(() => {
      setLoaderExiting(true)
    }, 40)
    const doneTimer = window.setTimeout(() => {
      setLoaderDone(true)
    }, 340)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [appReady, displayProgress])

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
  }, [])

  const handleSelectService = (serviceName) => {
    setSelectedService(serviceName)
    const target =
      document.getElementById('contact-inquiry') ||
      document.getElementById('contact')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[#050505] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:border focus:border-[#42ff83] focus:bg-[#050505] focus:px-4 focus:py-2 focus:text-xs focus:tracking-widest focus:text-white focus:uppercase"
      >
        Skip to main content
      </a>

      {!loaderDone && (
        <BuilderLoader
          progress={displayProgress}
          status={loadingStatus}
          exiting={loaderExiting}
          reducedMotion={reducedMotion}
        />
      )}

      <BackgroundGrid />
      <Navbar />

      <main id="main-content">
        <section
          id="home"
          aria-label="Introduction"
          className="relative z-10 flex min-h-screen flex-col justify-center gap-6 overflow-hidden px-5 pt-24 pb-10 md:flex-row md:items-center md:justify-start md:gap-0 md:px-16 md:pt-24 md:pb-0"
        >
          <div className="relative z-10 w-full md:w-[55%]">
            <p className="mb-4 text-[10px] tracking-[0.34em] text-neutral-400 sm:text-xs sm:tracking-[0.42em] md:mb-6 md:tracking-[0.5em]">
              INDEPENDENT DEVELOPER · ENTREPRENEUR · TECH BUILDER · BIHAR, INDIA
            </p>

            <h1 className="text-[2.65rem] font-semibold leading-[1.03] tracking-tight sm:text-6xl md:text-7xl md:leading-[1.05] lg:text-8xl">
              AADARSH
              <br />
              <span className="text-neutral-500">AARYAN.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-6 text-neutral-300 md:mt-7 md:text-base md:leading-7">
              I build software for clients and independent products of my own —
              combining backend engineering, product thinking, and practical problem-solving
              to turn ideas into working tools.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 md:mt-9">
              <a
                href="#projects"
                className="flex min-h-[48px] w-full items-center justify-center border border-white bg-white px-7 py-3 text-xs font-medium tracking-widest text-black transition hover:bg-transparent hover:text-white active:bg-transparent active:text-white sm:w-auto"
              >
                VIEW PROJECTS ↗
              </a>

              <a
                href="#contact"
                onMouseEnter={() => setContactHovered(true)}
                onMouseLeave={() => setContactHovered(false)}
                onFocus={() => setContactHovered(true)}
                onBlur={() => setContactHovered(false)}
                className="flex min-h-[48px] w-full items-center justify-center border border-white/25 px-7 py-3 text-xs tracking-widest transition hover:border-white active:border-white sm:w-auto md:border-white/20"
              >
                CONTACT ME
              </a>
            </div>
          </div>

          {/* Progressive Hero mascot container (zero CLS): renders faithful static ghost immediately,
              then dynamically mounts 3D WebGL scene when appropriate and crossfades smoothly */}
          <div
            ref={heroSlotRef}
            aria-hidden="true"
            className="relative mx-auto flex h-[240px] w-full max-w-[340px] shrink-0 items-center justify-center sm:h-[290px] sm:max-w-[400px] md:absolute md:inset-y-0 md:right-0 md:mx-0 md:h-auto md:w-[60%] md:max-w-none"
          >
            <div
              className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                shouldMount3D && sceneReady && !webglFailed ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <GhostMascotFallback
                animate={!reducedMotion}
                contactHovered={contactHovered}
                priority
                className="h-48 w-48 sm:h-56 sm:w-56 md:h-72 md:w-72"
              />
            </div>

            {shouldMount3D && !webglFailed && (
              <div
                className={`h-full w-full transition-opacity duration-500 ${
                  sceneReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <Suspense fallback={null}>
                  <HeroScene
                    contactHovered={contactHovered}
                    onSceneReady={handleSceneReady}
                    onWebGLFailure={markWebGLFailed}
                  />
                </Suspense>
              </div>
            )}
          </div>

          <div className="pointer-events-none hidden text-[10px] tracking-[0.3em] text-neutral-400 md:absolute md:bottom-8 md:left-16 md:block">
            SCROLL TO EXPLORE ↓
          </div>
        </section>

        <ScrollAnimations />

        <section
          id="about"
          className="relative z-10 scroll-mt-16 border-t border-white/10 px-5 py-20 md:px-16 md:py-28"
        >
          <div className="reveal mx-auto max-w-7xl">
            <p className="mb-6 text-[11px] tracking-[0.4em] text-neutral-400 md:mb-8 md:text-xs md:tracking-[0.5em]">
              01 / ABOUT ME
            </p>

            <div className="grid gap-10 md:grid-cols-2 md:gap-16">
              <h2 className="text-4xl font-semibold leading-[1.08] sm:text-5xl md:text-7xl md:leading-tight">
                NOT JUST
                <br />
                WRITING
                <br />
                <span className="text-neutral-500">CODE.</span>
              </h2>

              <div className="flex flex-col justify-center">
                <p className="text-base leading-7 text-neutral-200 sm:text-lg md:text-xl md:leading-8">
                  I&apos;m Aadarsh Aaryan — a Computer Science and Engineering student,
                  developer, and entrepreneur based in Bihar, India. I focus on software
                  development, backend engineering, AI-powered applications, Android apps,
                  and building practical technology products.
                </p>

                <p className="mt-5 text-sm leading-6 text-neutral-400 md:mt-6 md:leading-7">
                  Beyond client work, I work as an independent tech builder — exploring
                  business ideas, solving real-world problems through software, and
                  developing products of my own such as CerePanel. Alongside engineering,
                  I offer 2D logo creation and 3D logo and motion design, and use this
                  portfolio as a learning space where I experiment as a beginner with
                  React, Tailwind CSS, Three.js, React Three Fiber, GSAP, Blender, and Figma.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={CONTACT_CONFIG.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center justify-center gap-2 border border-white/25 px-5 py-2.5 text-[11px] tracking-[0.18em] text-white uppercase transition hover:border-white hover:bg-white hover:text-black"
                  >
                    <ExternalLink size={14} />
                    <span>View Resume</span>
                  </a>
                  <a
                    href={CONTACT_CONFIG.resumeUrl}
                    download={CONTACT_CONFIG.resumeFilename}
                    className="flex min-h-[44px] items-center justify-center gap-2 border border-[#42ff83]/35 bg-[#42ff83]/[0.05] px-5 py-2.5 text-[11px] tracking-[0.18em] text-[#8dffb6] uppercase transition hover:border-[#42ff83] hover:bg-[#42ff83]/15"
                  >
                    <Download size={14} />
                    <span>Download Resume</span>
                  </a>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-7 md:mt-12 md:gap-8 md:pt-8">
                  <div>
                    <h3 className="text-xl font-semibold md:text-2xl">01.</h3>
                    <p className="mt-2 text-[10px] tracking-widest text-neutral-400 md:text-xs">
                      PRODUCT THINKING
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold md:text-2xl">02.</h3>
                    <p className="mt-2 text-[10px] tracking-widest text-neutral-400 md:text-xs">
                      SYSTEM BUILDING
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Education & Experience from Resume */}
            <div className="mt-14 grid gap-6 border-t border-white/10 pt-10 md:mt-20 md:grid-cols-2 md:gap-8 md:pt-12">
              <article className="border border-white/10 bg-[#080808]/80 p-6 md:p-8">
                <p className="text-[10px] tracking-[0.3em] text-[#42ff83] uppercase">
                  Education
                </p>
                <h3 className="mt-3 text-lg font-semibold text-white md:text-xl">
                  {EDUCATION.degree}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-300">
                  {EDUCATION.institution} · {EDUCATION.location}
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Expected Completion: {EDUCATION.expectedCompletion}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                  {EDUCATION.sgpa.map((item) => (
                    <div key={item.term}>
                      <p className="text-[10px] tracking-widest text-neutral-400 uppercase">
                        {item.term}
                      </p>
                      <p className="mt-1 text-base font-semibold text-white">
                        SGPA {item.score}
                      </p>
                    </div>
                  ))}
                </div>
              </article>

              {EXPERIENCE.map((exp) => (
                <article
                  key={exp.role}
                  className="border border-white/10 bg-[#080808]/80 p-6 md:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] tracking-[0.3em] text-[#42ff83] uppercase">
                      Internship Experience
                    </p>
                    <span className="text-[10px] tracking-widest text-neutral-400 uppercase">
                      {exp.period}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white md:text-xl">
                    {exp.role}
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-300">
                    {exp.organization}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                    {exp.highlights.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-xs leading-5 text-neutral-300"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#42ff83]/80" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Verified Certifications */}
            <div className="mt-8 border border-white/10 bg-[#080808]/80 p-6 md:p-8">
              <div className="mb-5 flex items-center gap-2.5">
                <Award size={16} className="text-[#42ff83]" />
                <h3 className="text-xs font-medium tracking-[0.26em] text-white uppercase">
                  Certifications &amp; Training
                </h3>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CERTIFICATIONS.map((cert) => (
                  <li
                    key={cert.title}
                    className="border border-white/10 bg-black/50 p-4"
                  >
                    <p className="text-sm font-medium text-white">{cert.title}</p>
                    <p className="mt-1 text-xs text-neutral-400">{cert.issuer}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Concise AEO Quick Answers block */}
            <div className="mt-8 border border-white/10 bg-[#070707]/85 p-6 md:p-8">
              <p className="mb-5 text-[10px] tracking-[0.3em] text-[#42ff83] uppercase">
                Quick Overview
              </p>
              <dl className="grid gap-6 md:grid-cols-2">
                {QUICK_ANSWERS.map((item) => (
                  <div key={item.question} className="border-t border-white/10 pt-4">
                    <dt className="text-sm font-semibold text-white">
                      {item.question}
                    </dt>
                    <dd className="mt-2 text-xs leading-5 text-neutral-300">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section
          id="skills"
          className="relative z-10 scroll-mt-16 border-t border-white/10 px-5 py-20 md:px-16 md:py-28"
        >
          <div className="reveal mx-auto max-w-7xl">
            <p className="mb-6 text-[11px] tracking-[0.4em] text-neutral-400 md:mb-8 md:text-xs md:tracking-[0.5em]">
              02 / EXPERTISE
            </p>

            <h2 className="mb-4 text-4xl font-semibold sm:text-5xl md:text-7xl">
              MY <span className="text-neutral-500">TOOLKIT.</span>
            </h2>
            <p className="mb-10 max-w-xl text-sm text-neutral-300 md:mb-14">
              Clearly separated by actual comfort level: established skills,
              tools I am comfortable using actively, previously used libraries,
              and beginner technologies I am currently learning.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_GROUPS.map((skill) => (
                <article
                  key={skill.number}
                  className="group border border-white/10 bg-[#070707]/85 p-6 transition duration-300 hover:border-white/40 md:p-8"
                >
                  <div className="mb-6 flex items-center justify-between gap-2 md:mb-10">
                    <p className="text-xs tracking-widest text-neutral-400">
                      / {skill.number}
                    </p>
                    <span
                      className={`border px-2 py-0.5 text-[9px] tracking-[0.22em] uppercase ${
                        skill.tier === 'ESTABLISHED'
                          ? 'border-[#42ff83]/35 text-[#8dffb6]'
                          : 'border-white/15 text-neutral-300'
                      }`}
                    >
                      {skill.tier}
                    </span>
                  </div>

                  <h3 className="mb-3 text-base font-semibold tracking-wide md:mb-4 md:text-lg">
                    {skill.title}
                  </h3>

                  <p className="text-sm leading-6 text-neutral-300 transition group-hover:text-white md:leading-7">
                    {skill.items}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="relative z-10">
          <Suspense fallback={<div className="min-h-screen border-t border-white/10" />}>
            <Projects />
          </Suspense>
          <Suspense fallback={<div className="min-h-screen border-t border-white/10" />}>
            <Services onSelectService={handleSelectService} />
          </Suspense>
          <Suspense fallback={<div className="min-h-screen border-t border-white/10" />}>
            <Contact
              selectedService={selectedService}
              onServiceChange={setSelectedService}
            />
          </Suspense>
        </div>
      </main>
    </div>
  )
}

export default App
