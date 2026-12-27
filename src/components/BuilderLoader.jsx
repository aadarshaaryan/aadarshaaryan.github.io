import { useEffect, useState } from 'react'
import GhostMascotFallback from './GhostMascotFallback'

const BUILDER_THOUGHTS = [
  "Don't just build a business. Build something people remember.",
  'Your first customer matters more than your first million.',
  'Ideas are common. Execution creates the difference.',
  "A brand is what people remember when you're not in the room.",
  "Build systems that work even when you're not watching.",
  'Revenue keeps a business alive. Trust makes it last.',
  "Don't chase the title of CEO. Build the responsibility behind it.",
  'The best founders solve problems before they chase opportunities.',
  'Technology is powerful. Knowing what to build is more powerful.',
  'Think like an owner. Execute like a builder.',
  'Your network is valuable. Your reputation is priceless.',
  'A small team with a clear vision can build extraordinary things.',
  "Don't confuse being busy with making progress.",
  'Build for real people, not just impressive screenshots.',
  'The future belongs to people who keep learning and building.',
  'A great product earns attention. A great experience earns loyalty.',
  'Start small. Think long-term. Improve relentlessly.',
  "Your first version doesn't need to be perfect. It needs to exist.",
  "The goal isn't to look successful. It's to create something valuable.",
  'Every established brand was once an unknown idea.',
]

const PARTICLES = [
  { left: '12%', top: '22%', size: 3, dur: '5.5s', delay: '0s', green: true },
  { left: '24%', top: '68%', size: 2, dur: '7s', delay: '0.8s', green: false },
  { left: '36%', top: '16%', size: 2, dur: '6.2s', delay: '1.4s', green: false },
  { left: '78%', top: '20%', size: 3, dur: '5.8s', delay: '0.4s', green: true },
  { left: '84%', top: '62%', size: 2, dur: '6.8s', delay: '1.1s', green: false },
  { left: '66%', top: '78%', size: 3, dur: '7.4s', delay: '0.2s', green: true },
  { left: '18%', top: '82%', size: 2, dur: '6.5s', delay: '1.7s', green: false },
  { left: '88%', top: '36%', size: 2, dur: '5.9s', delay: '2.1s', green: true },
]

function BuilderLoader({
  progress = 0,
  status = 'Initializing experience...',
  exiting = false,
  reducedMotion = false,
}) {
  const [thoughtIndex, setThoughtIndex] = useState(0)
  const [thoughtVisible, setThoughtVisible] = useState(true)

  // Rotate founder thoughts every 4.8 seconds if loading stays open longer.
  useEffect(() => {
    let swapTimer = null
    const interval = window.setInterval(() => {
      if (reducedMotion) {
        setThoughtIndex((prev) => (prev + 1) % BUILDER_THOUGHTS.length)
        return
      }
      setThoughtVisible(false)
      swapTimer = window.setTimeout(() => {
        setThoughtIndex((prev) => (prev + 1) % BUILDER_THOUGHTS.length)
        setThoughtVisible(true)
      }, 320)
    }, 4800)

    return () => {
      window.clearInterval(interval)
      if (swapTimer !== null) window.clearTimeout(swapTimer)
    }
  }, [reducedMotion])

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)))

  return (
    <div
      className={`fixed inset-0 z-[70] grid h-[100dvh] grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center justify-items-center overflow-hidden bg-[#050505] px-6 py-7 text-white transition-opacity duration-300 sm:py-10 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle atmospheric charcoal/emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(66,255,131,0.09),rgba(195,205,215,0.03)_36%,#050505_72%)]"
      />

      {/* Lightweight subtle particles */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--dur': p.dur,
                '--delay': p.delay,
              }}
              className={`animate-loader-particle absolute rounded-full ${
                p.green ? 'bg-[#42ff83]/60' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      )}

      {/* Top identity */}
      <div className="relative z-10 self-start text-center">
        <p className="text-base font-bold tracking-[0.22em] text-white sm:text-lg">
          AADARSH <span className="text-neutral-400">AARYAN</span>
        </p>
        <p className="mt-2 text-[10px] tracking-[0.34em] text-neutral-300 uppercase sm:text-[11px]">
          DEVELOPER &bull; CREATOR &bull; BUILDER
        </p>
      </div>

      {/* Center orbital framing + featherweight static 3D ghost mascot */}
      <div className="relative z-10 flex items-center justify-center">
        <div className="relative flex h-[190px] w-[190px] items-center justify-center sm:h-[235px] sm:w-[235px] lg:h-[255px] lg:w-[255px]">
          <div className="absolute inset-0 rounded-full border border-white/10" />

          <svg
            viewBox="0 0 240 240"
            className="animate-orbit-slow absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#42ff83" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#b8fff0" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#42ff83" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="120"
              cy="120"
              r="116"
              fill="none"
              stroke="url(#orbitGrad)"
              strokeWidth="1.5"
              strokeDasharray="240 490"
              strokeLinecap="round"
            />
            <circle cx="120" cy="4" r="3" fill="#42ff83" />
          </svg>

          <div className="animate-orbit-reverse absolute inset-5 rounded-full border border-dashed border-white/10" />

          <GhostMascotFallback
            animate={!reducedMotion}
            priority
            className="h-32 w-32 sm:h-40 sm:w-40"
          />
        </div>
      </div>

      {/* Bottom progress indicator & rotating founder thought */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center self-end text-center">
        <div className="w-full max-w-[290px] sm:max-w-[320px]">
          <div
            role="status"
            aria-live="polite"
            className="mb-2 flex items-center justify-between text-[11px] tracking-[0.16em]"
          >
            <span className="text-neutral-300">{status}</span>
            <span className="font-medium text-[#8dffb6] tabular-nums">
              {clampedProgress}%
            </span>
          </div>
          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-neutral-300 via-[#42ff83] to-[#a8ffd0] shadow-[0_0_12px_rgba(66,255,131,0.6)] transition-[width] duration-300 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        </div>

        <div className="mt-7 w-full border-t border-white/10 pt-5">
          <p className="mb-2 text-[9.5px] tracking-[0.3em] text-[#8dffb6] uppercase">
            Mind of a Builder
          </p>
          <p
            className={`min-h-[2.75rem] text-xs leading-relaxed text-neutral-300 transition-all duration-300 sm:text-sm ${
              thoughtVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-1 opacity-0'
            }`}
          >
            &ldquo;{BUILDER_THOUGHTS[thoughtIndex]}&rdquo;
          </p>
        </div>
      </div>
    </div>
  )
}

export default BuilderLoader
