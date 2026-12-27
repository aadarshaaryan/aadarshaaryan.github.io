// Lightweight static fallback matching the exact liquid-chrome 3D cloth ghost mascot.
// Displays immediately in BuilderLoader, Hero before WebGL hydrates, and when WebGL is unavailable.
function GhostMascotFallback({
  className = 'h-48 w-48 sm:h-56 sm:w-56 md:h-72 md:w-72',
  animate = true,
  contactHovered = false,
  priority = false,
  mood = 'happy',
}) {
  const isConfused = mood === 'confused'

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center select-none ${className}`}
    >
      {/* Subtle reactive emerald glow preserved even before WebGL initializes */}
      <div
        className={`pointer-events-none absolute inset-[16%] rounded-full blur-2xl transition-opacity duration-500 ${
          contactHovered
            ? 'bg-[#42ff83]/22 opacity-100'
            : isConfused
              ? 'bg-[#42ff83]/12 opacity-80'
              : 'bg-[#42ff83]/8 opacity-50'
        }`}
      />

      <img
        src="/ghost-mascot.png"
        alt=""
        width={320}
        height={320}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        className={`relative h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.65)] transition-transform duration-500 ${
          animate ? 'animate-ghost-float' : ''
        } ${
          contactHovered
            ? 'scale-[1.04]'
            : isConfused
              ? 'rotate-3'
              : ''
        }`}
      />
    </div>
  )
}

export default GhostMascotFallback
