import * as THREE from 'three'

// Zero-network procedural architectural studio/city PMREM environment.
// Replaces flat 4-plane fill with high-contrast vertical city light bands and overhead softbox domes
// so liquid-metal materials reflect crisp dark-and-bright chrome contrast on frame 1.
export function setupStudioEnvironment(gl, scene) {
  const pmrem = new THREE.PMREMGenerator(gl)
  pmrem.compileEquirectangularShader()

  const width = 256
  const height = 128
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Rich dark-to-silver ambient sky & studio backdrop
    const vertical = ctx.createLinearGradient(0, 0, 0, height)
    vertical.addColorStop(0.0, '#ffffff')
    vertical.addColorStop(0.24, '#c7d0d6')
    vertical.addColorStop(0.47, '#181e22')
    vertical.addColorStop(0.55, '#0b0e10')
    vertical.addColorStop(1.0, '#161b1f')
    ctx.fillStyle = vertical
    ctx.fillRect(0, 0, width, height)

    // Soft overhead studio strips
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.fillRect(28, 6, 68, 22)
    ctx.fillRect(148, 8, 76, 20)

    // High-contrast vertical city skyline silhouettes & illuminated window bands along horizon
    const bands = [
      { x: 10, y: 34, w: 22, h: 40, color: 'rgba(218, 228, 235, 0.55)' },
      { x: 42, y: 28, w: 16, h: 46, color: 'rgba(240, 246, 250, 0.72)' },
      { x: 64, y: 40, w: 26, h: 36, color: 'rgba(12, 16, 20, 0.88)' },
      { x: 96, y: 30, w: 18, h: 46, color: 'rgba(205, 220, 230, 0.58)' },
      { x: 122, y: 38, w: 22, h: 38, color: 'rgba(10, 14, 18, 0.92)' },
      { x: 150, y: 26, w: 24, h: 48, color: 'rgba(235, 244, 248, 0.74)' },
      { x: 182, y: 36, w: 20, h: 40, color: 'rgba(14, 18, 22, 0.86)' },
      { x: 208, y: 32, w: 22, h: 44, color: 'rgba(200, 215, 224, 0.6)' },
    ]
    for (const band of bands) {
      ctx.fillStyle = band.color
      ctx.fillRect(band.x, band.y, band.w, band.h)
    }

    // Subtle cool cyan highlight on left studio side + controlled emerald neon bounce on right lower rim
    const cyanGlow = ctx.createRadialGradient(54, 48, 2, 54, 48, 36)
    cyanGlow.addColorStop(0, 'rgba(184, 255, 240, 0.42)')
    cyanGlow.addColorStop(1, 'rgba(184, 255, 240, 0)')
    ctx.fillStyle = cyanGlow
    ctx.fillRect(16, 12, 76, 76)

    const greenGlow = ctx.createRadialGradient(196, 86, 2, 196, 86, 36)
    greenGlow.addColorStop(0, 'rgba(66, 255, 131, 0.45)')
    greenGlow.addColorStop(1, 'rgba(66, 255, 131, 0)')
    ctx.fillStyle = greenGlow
    ctx.fillRect(156, 48, 82, 76)
  }

  const equirectTex = new THREE.CanvasTexture(canvas)
  equirectTex.mapping = THREE.EquirectangularReflectionMapping
  equirectTex.colorSpace = THREE.SRGBColorSpace
  equirectTex.needsUpdate = true

  const envRT = pmrem.fromEquirectangular(equirectTex)
  const targetScene = scene
  const prevEnv = targetScene.environment
  targetScene.environment = envRT.texture

  equirectTex.dispose()
  pmrem.dispose()

  return () => {
    targetScene.environment = prevEnv
    envRT.dispose()
  }
}
