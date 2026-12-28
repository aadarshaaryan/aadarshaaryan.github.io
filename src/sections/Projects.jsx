import { useRef } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, Film, Image as ImageIcon } from 'lucide-react'
import { PROJECTS } from '../config/siteConfig'
import { LOGO_SHOWCASE } from '../config/logosConfig'

function RepoIcon({ className = '' }) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  )
}

function LogoCard({ item }) {
  const isVideo = item.type === 'video'

  return (
    <article className="group flex w-[82vw] max-w-[360px] shrink-0 snap-start flex-col border border-white/10 bg-[#080808]/90 transition hover:border-white/35 sm:w-[340px]">
      <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-[#040404]">
        {item.mediaSrc ? (
          isVideo ? (
            <video
              src={item.mediaSrc}
              poster={item.posterSrc || undefined}
              controls
              playsInline
              preload="none"
              aria-label={item.alt || item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={item.mediaSrc}
              alt={item.alt || item.title}
              loading="lazy"
              decoding="async"
              width={640}
              height={360}
              className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top_right,rgba(66,255,131,0.09),transparent_55%)] p-5 text-center">
            <span className="flex h-9 w-9 items-center justify-center border border-white/15 bg-white/[0.03] text-[#8dffb6]">
              {isVideo ? <Film size={16} /> : <ImageIcon size={16} />}
            </span>
            <p className="text-[10px] tracking-[0.24em] text-neutral-300 uppercase">
              {isVideo ? '3D Logo Video Slot' : '2D Logo Image Slot'}
            </p>
            <p className="text-[10px] text-neutral-400">
              Set mediaSrc in src/config/logosConfig.js
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] tracking-[0.25em] text-neutral-400">
              / {item.number}
            </span>
            <span className="border border-white/15 px-2 py-0.5 text-[9px] tracking-[0.2em] text-[#8dffb6] uppercase">
              {item.category}
            </span>
          </div>

          <h4 className="text-base font-semibold text-white">{item.title}</h4>
          <p className="mt-2 text-xs leading-5 text-neutral-300">
            {item.description}
          </p>
        </div>

        <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-neutral-400">
          {item.tools}
        </p>
      </div>
    </article>
  )
}

function Projects() {
  const logoTrackRef = useRef(null)

  const scrollLogos = (direction) => {
    const track = logoTrackRef.current
    if (!track) return
    track.scrollBy({
      left: direction * 360,
      behavior: 'smooth',
    })
  }

  return (
    <section
      id="projects"
      className="scroll-mt-16 border-t border-white/10 px-5 py-20 md:px-16 md:py-28"
    >
      <div className="reveal mx-auto max-w-7xl">
        <p className="mb-6 text-[11px] tracking-[0.4em] text-neutral-400 md:mb-8 md:text-xs md:tracking-[0.5em]">
          03 / PROJECTS &amp; VENTURES
        </p>

        <h2 className="mb-10 text-4xl font-semibold leading-[1.08] sm:text-5xl md:mb-16 md:text-7xl">
          WORK &amp; <span className="text-neutral-500">VENTURES.</span>
        </h2>

        <div className="space-y-4 md:space-y-5">
          {PROJECTS.map((project) => (
            <article
              key={project.number}
              className="group grid gap-4 border border-white/10 p-5 transition hover:border-white/40 md:grid-cols-[100px_1fr_180px] md:gap-8 md:border-x-0 md:border-b-0 md:border-t md:p-0 md:py-10"
            >
              <div className="flex items-center justify-between md:block">
                <span className="text-xs text-neutral-400 md:text-sm">
                  / {project.number}
                </span>
                <span className="text-xs text-neutral-400 md:hidden">
                  {project.year}
                </span>
              </div>

              <div className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center gap-3 md:mb-4">
                  <p className="text-[10px] tracking-[0.28em] text-neutral-400 md:tracking-[0.3em]">
                    {project.category}
                  </p>
                  {project.kind === 'venture' && (
                    <span className="border border-[#42ff83]/45 bg-[#42ff83]/10 px-2 py-0.5 text-[9px] tracking-[0.22em] text-[#8dffb6]">
                      OWN PRODUCT
                    </span>
                  )}
                  {project.status && (
                    <span className="border border-white/15 px-2 py-0.5 text-[9px] tracking-[0.22em] text-[#8dffb6]">
                      {project.status}
                    </span>
                  )}
                </div>

                <h3 className="break-words text-2xl font-semibold transition group-hover:text-neutral-300 sm:text-3xl md:text-5xl">
                  {project.name}
                </h3>

                <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-300 md:mt-5 md:leading-7">
                  {project.description}
                </p>

                <p className="mt-5 text-xs text-neutral-300 md:mt-6">
                  {project.technologies}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-white bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-black uppercase transition hover:bg-transparent hover:text-white active:bg-transparent active:text-white"
                    >
                      <ExternalLink size={14} />
                      <span>Open Project</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title="Currently not for public view"
                      aria-label={`${project.name} live site — currently not for public view`}
                      className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-neutral-400 uppercase"
                    >
                      <ExternalLink size={14} />
                      <span>Open Project</span>
                    </button>
                  )}

                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-white/25 px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-white uppercase transition hover:border-[#42ff83] hover:text-[#8dffb6]"
                    >
                      <RepoIcon />
                      <span>GitHub Repo</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title="Currently not for public view"
                      aria-label={`${project.name} GitHub repository — currently not for public view`}
                      className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-neutral-400 uppercase"
                    >
                      <RepoIcon />
                      <span>GitHub Repo</span>
                    </button>
                  )}
                </div>
              </div>

              <span className="hidden text-xs text-neutral-400 md:block md:text-right">
                {project.year}
              </span>
            </article>
          ))}
        </div>

        {/* Horizontal scrollable 2D Logos & 3D Logo Motion showcase */}
        <div className="mt-16 border-t border-white/10 pt-12 md:mt-20 md:pt-16">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[10px] tracking-[0.35em] text-[#42ff83] uppercase">
                Visual &amp; Brand Work
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                2D Logos &amp; <span className="text-neutral-500">3D Motion Visuals.</span>
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-5 text-neutral-400 sm:text-sm">
                Horizontal reel of 2D brand marks and 3D logo motion clips. Scroll or
                swipe sideways to browse.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollLogos(-1)}
                aria-label="Scroll logo showcase left"
                className="flex min-h-[42px] min-w-[42px] items-center justify-center border border-white/20 bg-black/60 text-white transition hover:border-white"
              >
                <ArrowLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => scrollLogos(1)}
                aria-label="Scroll logo showcase right"
                className="flex min-h-[42px] min-w-[42px] items-center justify-center border border-white/20 bg-black/60 text-white transition hover:border-white"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div
            ref={logoTrackRef}
            aria-label="2D logos and 3D logo motion showcase"
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]"
          >
            {LOGO_SHOWCASE.map((item) => (
              <LogoCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Projects
