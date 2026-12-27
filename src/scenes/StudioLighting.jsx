import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// Single-draw-call radial floor shadow (zero multi-pass offscreen blur render targets).
export function SoftFloorShadow({ position = [0, -1.32, 0], scale = 2.8, opacity = 0.42 }) {
  const shadowTexture = useMemo(() => {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2
      )
      grad.addColorStop(0, `rgba(0, 0, 0, ${opacity})`)
      grad.addColorStop(0.55, `rgba(0, 0, 0, ${opacity * 0.45})`)
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [opacity])

  useEffect(() => {
    return () => {
      shadowTexture.dispose()
    }
  }, [shadowTexture])

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} />
    </mesh>
  )
}
