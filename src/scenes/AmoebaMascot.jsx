import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Averages vertex normals along the u=0 / u=2π seam so chrome reflections wrap seamlessly.
function computeSeamlessNormals(geo, segsU, segsV) {
  geo.computeVertexNormals()
  const norm = geo.attributes.normal
  const stride = segsU + 1

  for (let iv = 0; iv <= segsV; iv++) {
    const iStart = iv * stride
    const iEnd = iv * stride + segsU
    const nx = norm.getX(iStart) + norm.getX(iEnd)
    const ny = norm.getY(iStart) + norm.getY(iEnd)
    const nz = norm.getZ(iStart) + norm.getZ(iEnd)
    const len = Math.hypot(nx, ny, nz) || 1
    norm.setXYZ(iStart, nx / len, ny / len, nz / len)
    norm.setXYZ(iEnd, nx / len, ny / len, nz / len)
  }
  norm.needsUpdate = true
}

// Evaluates exact front Z on the resting ghost surface for flush eye/mouth seating.
function getGhostFrontZ(x, s) {
  const flare = s * s * (3 - 2 * s)
  const r = 0.74 + flare * 0.34
  const underRoot = Math.max(0.04, r * r - x * x)
  return Math.sqrt(underRoot) * 0.88
}

// Individual glossy eye that tracks the pointer, shares a synced blink timer,
// and adapts to happy (^ ^) or curious/confused expression.
function Eye({
  position,
  pointerRef,
  blinkRef,
  contactHovered,
  mood = 'happy',
  side = 1,
}) {
  const openGroupRef = useRef(null)
  const pupilRef = useRef(null)
  const happyArcRef = useRef(null)
  const happyAmountRef = useRef(0)

  const happyArcGeometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.18, -0.025, 0.03),
      new THREE.Vector3(0, 0.145, 0.075),
      new THREE.Vector3(0.18, -0.025, 0.03)
    )
    return new THREE.TubeGeometry(curve, 20, 0.034, 10, false)
  }, [])

  useEffect(() => {
    return () => {
      happyArcGeometry.dispose()
    }
  }, [happyArcGeometry])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const isConfused = mood === 'confused'

    happyAmountRef.current = THREE.MathUtils.damp(
      happyAmountRef.current,
      !isConfused && contactHovered ? 1 : 0,
      9,
      dt
    )
    const h = happyAmountRef.current
    const closeAmount = Math.min(1, Math.max(h, blinkRef.current * 0.94))

    if (openGroupRef.current) {
      const curiousEyeScale = isConfused && side > 0 ? 1.07 : isConfused ? 0.93 : 1
      const openScaleY = Math.max(0.06, (1 - closeAmount * 0.96) * curiousEyeScale)
      const openScaleX = (1 + closeAmount * 0.08) * (isConfused && side > 0 ? 1.04 : 1)
      openGroupRef.current.scale.set(openScaleX, openScaleY, 1)
      openGroupRef.current.visible = h < 0.72
    }

    if (happyArcRef.current) {
      const arcShow = THREE.MathUtils.smoothstep(h, 0.25, 0.85)
      happyArcRef.current.visible = arcShow > 0.02
      happyArcRef.current.scale.set(
        THREE.MathUtils.lerp(0.65, 1.04, arcShow),
        THREE.MathUtils.lerp(0.25, 1.05, arcShow),
        1
      )
      happyArcRef.current.position.y = THREE.MathUtils.lerp(-0.02, 0.02, arcShow)
      happyArcRef.current.rotation.z = side * -0.06 * arcShow
    }

    if (pupilRef.current) {
      const { x, y } = pointerRef.current
      const targetX = THREE.MathUtils.clamp(x, -1, 1) * 0.085
      const targetY = THREE.MathUtils.clamp(y, -1, 1) * 0.06

      pupilRef.current.position.x = THREE.MathUtils.damp(
        pupilRef.current.position.x,
        targetX,
        6.5,
        dt
      )
      pupilRef.current.position.y = THREE.MathUtils.damp(
        pupilRef.current.position.y,
        targetY,
        6.5,
        dt
      )
    }
  })

  return (
    <group position={position}>
      <group ref={openGroupRef}>
        <mesh scale={[0.25, 0.285, 0.14]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial
            color="#f7faf9"
            roughness={0.14}
            metalness={0.02}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        <group ref={pupilRef} position={[0, 0, 0.108]}>
          <mesh scale={[0.145, 0.175, 0.08]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshPhysicalMaterial
              color="#070a0c"
              roughness={0.06}
              metalness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.04}
            />
          </mesh>

          <mesh position={[-0.046, 0.066, 0.066]}>
            <sphereGeometry args={[0.036, 12, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          <mesh position={[0.042, -0.05, 0.068]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshBasicMaterial color="#b9eee0" />
          </mesh>
        </group>
      </group>

      <mesh
        ref={happyArcRef}
        geometry={happyArcGeometry}
        position={[0, 0.02, 0.045]}
        visible={false}
      >
        <meshPhysicalMaterial
          color="#0a0e10"
          roughness={0.16}
          metalness={0.22}
          clearcoat={0.95}
        />
      </mesh>
    </group>
  )
}

function NeonHeart({ coreGeo, haloGeo, visible, config }) {
  const groupRef = useRef(null)
  const coreMatRef = useRef(null)
  const haloMatRef = useRef(null)
  const progressRef = useRef(0)

  useFrame((state, delta) => {
    if (!groupRef.current || !coreMatRef.current || !haloMatRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    progressRef.current = THREE.MathUtils.damp(
      progressRef.current,
      visible ? 1 : 0,
      config.speed,
      dt
    )
    const p = progressRef.current
    const active = p > 0.02
    groupRef.current.visible = active
    if (!active) return

    const floatCycle = Math.sin(t * config.bobSpeed + config.phase)
    const pulse = 1 + Math.sin(t * 4.4 + config.phase) * 0.08
    const scale = Math.max(0.001, p * config.scale * pulse)

    groupRef.current.scale.setScalar(scale)
    groupRef.current.position.x =
      config.x + Math.cos(t * config.driftSpeed + config.phase) * 0.06
    groupRef.current.position.y =
      config.y + p * config.rise + floatCycle * 0.08
    groupRef.current.position.z = config.z
    groupRef.current.rotation.z =
      config.rotZ + Math.sin(t * 1.9 + config.phase) * 0.14
    groupRef.current.rotation.y = Math.sin(t * 1.4 + config.phase) * 0.25

    coreMatRef.current.opacity = p * 0.98
    haloMatRef.current.opacity = p * 0.34
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={haloGeo}>
        <meshBasicMaterial
          ref={haloMatRef}
          color={config.glowColor}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={coreGeo}>
        <meshBasicMaterial
          ref={coreMatRef}
          color={config.coreColor}
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function NeonHearts({ visible, singleAmbient = false }) {
  const { coreGeo, haloGeo } = useMemo(() => {
    const pts = []
    const steps = 42
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const x = 16 * Math.pow(Math.sin(a), 3) * 0.0095
      const y =
        (13 * Math.cos(a) -
          5 * Math.cos(2 * a) -
          2 * Math.cos(3 * a) -
          Math.cos(4 * a)) *
        0.0095
      pts.push(new THREE.Vector3(x, y, 0))
    }
    const curve = new THREE.CatmullRomCurve3(pts, true)
    return {
      coreGeo: new THREE.TubeGeometry(curve, 48, 0.014, 8, true),
      haloGeo: new THREE.TubeGeometry(curve, 48, 0.036, 8, true),
    }
  }, [])

  useEffect(() => {
    return () => {
      coreGeo.dispose()
      haloGeo.dispose()
    }
  }, [coreGeo, haloGeo])

  const hearts = useMemo(
    () =>
      singleAmbient
        ? [
            {
              x: 1.05,
              y: 0.92,
              z: 0.5,
              scale: 0.94,
              rise: 0.14,
              rotZ: 0.2,
              speed: 4.5,
              bobSpeed: 2.0,
              driftSpeed: 1.2,
              phase: 0.4,
              coreColor: '#a8ffd0',
              glowColor: '#2dff78',
            },
          ]
        : [
            {
              x: -1.04,
              y: 1.08,
              z: 0.56,
              scale: 1.28,
              rise: 0.22,
              rotZ: -0.22,
              speed: 6.5,
              bobSpeed: 2.6,
              driftSpeed: 1.6,
              phase: 0,
              coreColor: '#a8ffd0',
              glowColor: '#2dff78',
            },
            {
              x: 1.08,
              y: 1.0,
              z: 0.52,
              scale: 1.0,
              rise: 0.28,
              rotZ: 0.24,
              speed: 5.2,
              bobSpeed: 3.1,
              driftSpeed: 1.9,
              phase: 1.8,
              coreColor: '#d0ffe8',
              glowColor: '#42ff83',
            },
            {
              x: -0.56,
              y: 1.4,
              z: 0.46,
              scale: 0.72,
              rise: 0.24,
              rotZ: 0.14,
              speed: 4.4,
              bobSpeed: 3.4,
              driftSpeed: 2.2,
              phase: 3.4,
              coreColor: '#9effca',
              glowColor: '#1ae867',
            },
            {
              x: 0.72,
              y: 1.42,
              z: 0.42,
              scale: 0.64,
              rise: 0.22,
              rotZ: -0.18,
              speed: 4.8,
              bobSpeed: 2.9,
              driftSpeed: 1.5,
              phase: 4.7,
              coreColor: '#c2ffe0',
              glowColor: '#42ff83',
            },
          ],
    [singleAmbient]
  )

  return (
    <>
      {hearts.map((cfg, idx) => (
        <NeonHeart
          key={idx}
          coreGeo={coreGeo}
          haloGeo={haloGeo}
          visible={visible}
          config={cfg}
        />
      ))}
    </>
  )
}

export default function AmoebaMascot({
  contactHovered = false,
  isMobile = false,
  reducedMotion = false,
  mood = 'happy',
  pointerCenterXRatio = null,
}) {
  const rootRef = useRef(null)
  const bodyMeshRef = useRef(null)
  const faceRef = useRef(null)
  const closedSmileRef = useRef(null)
  const openSmileRef = useRef(null)
  const confusedMouthRef = useRef(null)
  const blushLeftRef = useRef(null)
  const blushRightRef = useRef(null)
  const bodyMatRef = useRef(null)
  const hoverAmountRef = useRef(0)

  const pointerRef = useRef({ x: 0, y: 0 })
  const blinkTimerRef = useRef(2.4)
  const blinkRef = useRef(0)

  // Per-row spring-chain cloth state so waves and motion travel naturally down the hollow skirt.
  const rowCount = isMobile ? 24 : 32
  const clothRowsRef = useRef(null)

  const isConfused = mood === 'confused'

  // True open-bottomed hollow cloth ghost geometry (DoubleSide + rolled hem).
  const {
    bodyGeometry,
    basePositions,
    uAngles,
    skirtProgress,
    clothFlexMask,
    rowIndices,
    segsU,
    segsV,
  } = useMemo(() => {
    const uSegs = isMobile ? 44 : 60
    const vSegs = isMobile ? 24 : 32
    const vertCount = (uSegs + 1) * (vSegs + 1)

    const positions = new Float32Array(vertCount * 3)
    const uvs = new Float32Array(vertCount * 2)
    const base = new Float32Array(vertCount * 3)
    const us = new Float32Array(vertCount)
    const sProg = new Float32Array(vertCount)
    const flexMask = new Float32Array(vertCount)
    const rIdx = new Uint16Array(vertCount)
    const indices = []

    const crownSplit = 0.36

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs

      let baseR
      let baseY
      let s

      if (v <= crownSplit) {
        // Smooth rounded dome crown from apex (y=+1.18) down to brow (y=+0.56).
        const theta = (v / crownSplit) * (Math.PI * 0.5)
        baseR = Math.sin(theta) * 0.74
        baseY = 0.56 + Math.cos(theta) * 0.62
        s = 0
      } else {
        // Open flaring cloth skirt draping smoothly down to y=-0.92.
        s = (v - crownSplit) / (1 - crownSplit)
        const flare = s * s * (3 - 2 * s)
        baseR = 0.74 + flare * 0.34
        baseY = 0.56 - s * 1.48
      }

      for (let iu = 0; iu <= uSegs; iu++) {
        const idx = iv * (uSegs + 1) + iu
        const uFrac = iu / uSegs
        const u = uFrac * Math.PI * 2
        us[idx] = u
        sProg[idx] = s
        rIdx[idx] = iv

        const cosU = Math.cos(u)
        const sinU = Math.sin(u)

        // Keep front face zone smooth & free of pleats so eyes + mouth sit proud and clean.
        const inFrontMask = sinU > 0 ? THREE.MathUtils.smoothstep(sinU, 0.1, 0.75) : 0
        const pleatStart = THREE.MathUtils.smoothstep(s, 0.42, 0.92)
        const sideAndBackPleat = (1 - inFrontMask * 0.85) * Math.pow(s, 1.35) + inFrontMask * pleatStart
        const pleatRadial =
          (Math.sin(u * 5 + 0.55) * 0.065 + Math.cos(u * 3 - 0.35) * 0.035) *
          sideAndBackPleat

        // Subtle, soft sweeping sheet fold on the bottom-left (gentle curve, not a hard horn).
        const leftCurl =
          Math.pow(Math.max(0, -cosU), 1.8) *
          Math.exp(-Math.pow((s - 0.78) / 0.22, 2))
        const tailRadial = leftCurl * 0.11
        const tailLift = leftCurl * 0.08

        // Soft wavy open bottom hem + delicate rolled rim curl.
        const hemWave = Math.sin(u * 5 + 0.55) * 0.065 * Math.pow(s, 2.2)
        const rimCurl = s > 0.93 ? Math.pow((s - 0.93) / 0.07, 2) * 0.024 : 0

        const rFinal = baseR + pleatRadial + tailRadial + rimCurl * 0.5
        const x = cosU * rFinal
        const z = sinU * rFinal * 0.88
        const y = baseY - hemWave + tailLift + rimCurl

        const i3 = idx * 3
        positions[i3] = x
        positions[i3 + 1] = y
        positions[i3 + 2] = z
        base[i3] = x
        base[i3 + 1] = y
        base[i3 + 2] = z

        uvs[idx * 2] = uFrac
        uvs[idx * 2 + 1] = 1 - v

        // Face center (v=0.32..0.64) stays calm so face features stay firmly attached;
        // skirt below s=0.42 flows freely with real multi-row cloth chain physics.
        const faceHold =
          sinU > 0.2 && v > 0.28 && v < 0.64
            ? THREE.MathUtils.smoothstep(sinU, 0.2, 0.72) *
              (1 - Math.abs(v - 0.46) / 0.18)
            : 0
        flexMask[idx] = Math.max(0.02, Math.pow(s, 0.9) * (1 - faceHold * 0.95))
      }
    }

    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * (uSegs + 1) + iu
        const b = a + uSegs + 1
        const c = a + 1
        const d = b + 1
        indices.push(a, b, c)
        indices.push(c, b, d)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    computeSeamlessNormals(geo, uSegs, vSegs)

    return {
      bodyGeometry: geo,
      basePositions: base,
      uAngles: us,
      skirtProgress: sProg,
      clothFlexMask: flexMask,
      rowIndices: rIdx,
      segsU: uSegs,
      segsV: vSegs,
    }
  }, [isMobile])

  // Exact surface Z for eyes (y=0.31 -> s=0.17) and mouth (y=0.05 -> s=0.345).
  const eyeZ = useMemo(() => getGhostFrontZ(0.225, 0.17) - 0.015, [])
  const mouthZ = useMemo(() => getGhostFrontZ(0, 0.345) + 0.02, [])
  const blushZ = useMemo(() => getGhostFrontZ(0.35, 0.28) + 0.01, [])

  // Idle closed curved smile sitting clearly in front of the cloth face.
  const closedSmileGeometry = useMemo(() => {
    const sideZ = getGhostFrontZ(0.135, 0.33) + 0.015
    const midZ = getGhostFrontZ(0, 0.37) + 0.03
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.135, 0.075, sideZ),
      new THREE.Vector3(0, -0.02, midZ),
      new THREE.Vector3(0.135, 0.075, sideZ)
    )
    return new THREE.TubeGeometry(curve, 24, 0.024, 10, false)
  }, [])

  // Curious wavy mouth for confused 404 expression.
  const confusedMouthGeometry = useMemo(() => {
    const zEdge = getGhostFrontZ(0.12, 0.35) + 0.022
    const zMid = getGhostFrontZ(0.035, 0.35) + 0.032
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, 0.035, zEdge),
      new THREE.Vector3(-0.035, 0.062, zMid),
      new THREE.Vector3(0.035, 0.02, zMid),
      new THREE.Vector3(0.12, 0.042, zEdge),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.023, 10, false)
  }, [])

  // Cute open smiling D-shaped mouth + little soft tongue shown when hovered.
  const { openMouthGeo, tongueGeo } = useMemo(() => {
    const mouthShape = new THREE.Shape()
    mouthShape.moveTo(-0.24, 0.055)
    mouthShape.quadraticCurveTo(0, 0.085, 0.24, 0.055)
    mouthShape.quadraticCurveTo(0.22, -0.185, 0, -0.195)
    mouthShape.quadraticCurveTo(-0.22, -0.185, -0.24, 0.055)

    const mGeo = new THREE.ExtrudeGeometry(mouthShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    })
    mGeo.center()

    const tongueShape = new THREE.Shape()
    tongueShape.moveTo(-0.12, -0.02)
    tongueShape.quadraticCurveTo(0, 0.075, 0.12, -0.02)
    tongueShape.quadraticCurveTo(0, -0.085, -0.12, -0.02)

    const tGeo = new THREE.ExtrudeGeometry(tongueShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.008,
    })
    tGeo.center()

    return { openMouthGeo: mGeo, tongueGeo: tGeo }
  }, [])

  useEffect(() => {
    return () => {
      bodyGeometry.dispose()
      closedSmileGeometry.dispose()
      confusedMouthGeometry.dispose()
      openMouthGeo.dispose()
      tongueGeo.dispose()
    }
  }, [bodyGeometry, closedSmileGeometry, confusedMouthGeometry, openMouthGeo, tongueGeo])

  useEffect(() => {
    if (isMobile || reducedMotion) {
      pointerRef.current.x = 0
      pointerRef.current.y = 0
      return
    }

    const handlePointerMove = (event) => {
      const width = window.innerWidth || 1
      const height = window.innerHeight || 1
      const centerRatio =
        pointerCenterXRatio !== null
          ? pointerCenterXRatio
          : width >= 768
            ? 0.7
            : 0.5
      const centerX = width * centerRatio
      const centerY = height * 0.5

      const normX = (event.clientX - centerX) / (width * 0.48)
      const normY = -(event.clientY - centerY) / (height * 0.48)

      pointerRef.current.x = THREE.MathUtils.clamp(normX, -1, 1)
      pointerRef.current.y = THREE.MathUtils.clamp(normY, -1, 1)
    }

    const handlePointerLeave = () => {
      pointerRef.current.x = 0
      pointerRef.current.y = 0
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', handlePointerLeave)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave)
    }
  }, [isMobile, reducedMotion, pointerCenterXRatio])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    if (!clothRowsRef.current || clothRowsRef.current.x.length !== rowCount + 1) {
      clothRowsRef.current = {
        x: new Float32Array(rowCount + 1),
        z: new Float32Array(rowCount + 1),
        vx: new Float32Array(rowCount + 1),
        vz: new Float32Array(rowCount + 1),
        prevRootX: 0,
        prevRootY: 0,
        prevRotY: 0,
        prevRotX: 0,
      }
    }

    if (isConfused || !contactHovered) {
      blinkTimerRef.current -= dt
      if (blinkTimerRef.current <= -0.18) {
        blinkTimerRef.current = 3.1 + ((t * 1.37) % 2.0)
      }
      blinkRef.current =
        blinkTimerRef.current < 0
          ? Math.sin(((blinkTimerRef.current + 0.18) / 0.18) * Math.PI)
          : 0
    } else {
      blinkRef.current = THREE.MathUtils.damp(blinkRef.current, 0, 12, dt)
    }

    hoverAmountRef.current = THREE.MathUtils.damp(
      hoverAmountRef.current,
      contactHovered ? 1 : 0,
      7.5,
      dt
    )
    const h = hoverAmountRef.current

    let headVelX = 0
    let headVelY = 0
    let headVelRotY = 0
    let headVelRotX = 0

    if (rootRef.current && !reducedMotion) {
      const happyBounce = !isConfused ? h * Math.abs(Math.sin(t * 4.8)) * 0.08 : 0
      const floatY = isMobile
        ? Math.sin(t * 1.15) * 0.08
        : Math.sin(t * 1.55) * 0.14 + h * 0.07 + happyBounce
      const floatX = isMobile ? Math.cos(t * 0.75) * 0.04 : Math.cos(t * 1.05) * 0.085

      const nextY = THREE.MathUtils.damp(rootRef.current.position.y, floatY, 5, dt)
      const nextX = THREE.MathUtils.damp(rootRef.current.position.x, floatX, 4.5, dt)

      const rows = clothRowsRef.current
      const safeDt = Math.max(dt, 0.001)
      headVelX = (nextX - rows.prevRootX) / safeDt
      headVelY = (nextY - rows.prevRootY) / safeDt
      rows.prevRootX = nextX
      rows.prevRootY = nextY

      rootRef.current.position.y = nextY
      rootRef.current.position.x = nextX

      const px = isMobile ? 0 : pointerRef.current.x
      const py = isMobile ? 0 : pointerRef.current.y
      const targetRotY = isMobile
        ? Math.sin(t * 0.7) * 0.1
        : !isConfused && h > 0.01
          ? THREE.MathUtils.lerp(px * 0.24, -0.22, h)
          : px * 0.28
      const targetRotX = isMobile
        ? Math.cos(t * 0.6) * 0.05
        : !isConfused && h > 0.01
          ? THREE.MathUtils.lerp(-py * 0.14, 0.08, h)
          : -py * 0.16
      const baseTiltZ = isConfused ? 0.14 + h * 0.08 : 0
      const targetRotZ = isMobile
        ? baseTiltZ + Math.sin(t * 0.9) * 0.04
        : baseTiltZ +
          Math.sin(t * 1.15) * 0.065 +
          (!isConfused ? h * (0.05 + Math.sin(t * 4.2) * 0.025) : 0)

      const nextRotY = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        5.5,
        dt
      )
      const nextRotX = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX,
        5.5,
        dt
      )
      headVelRotY = (nextRotY - rows.prevRotY) / safeDt
      headVelRotX = (nextRotX - rows.prevRotX) / safeDt
      rows.prevRotY = nextRotY
      rows.prevRotX = nextRotX

      rootRef.current.rotation.y = nextRotY
      rootRef.current.rotation.x = nextRotX
      rootRef.current.rotation.z = THREE.MathUtils.damp(
        rootRef.current.rotation.z,
        targetRotZ,
        5,
        dt
      )

      const baseScale = isMobile ? 0.84 : 1
      const breath = Math.sin(t * (isMobile ? 1.5 : 2.1)) * (isMobile ? 0.02 : 0.032)
      const hopSquish = !isMobile && !isConfused ? h * Math.sin(t * 9.6) * 0.025 : 0
      const sx = baseScale * (1 + breath + h * 0.035 - hopSquish)
      const sy = baseScale * (1 - breath * 0.85 + h * 0.02 + hopSquish)
      const sz = baseScale * (1 + breath * 0.45 + h * 0.025)

      rootRef.current.scale.set(
        THREE.MathUtils.damp(rootRef.current.scale.x, sx, 6.5, dt),
        THREE.MathUtils.damp(rootRef.current.scale.y, sy, 6.5, dt),
        THREE.MathUtils.damp(rootRef.current.scale.z, sz, 6.5, dt)
      )
    }

    // Multi-row damped cloth chain solver + gentle air current waves traveling down the skirt.
    const geo = bodyMeshRef.current?.geometry
    if (geo && !reducedMotion) {
      const rows = clothRowsRef.current
      const rx = rows.x
      const rz = rows.z
      const rvx = rows.vx
      const rvz = rows.vz

      // Top anchor row is pushed inversely by head & cursor turning velocity for authentic fabric lag.
      const windX = Math.sin(t * 1.9) * 0.055 + Math.cos(t * 3.1) * 0.025
      const windZ = Math.cos(t * 1.6) * 0.045
      const impulseX = THREE.MathUtils.clamp(
        -headVelX * 0.35 - headVelRotY * 0.25 + windX,
        -0.36,
        0.36
      )
      const impulseZ = THREE.MathUtils.clamp(
        headVelRotX * 0.25 + windZ,
        -0.28,
        0.28
      )

      const splitRow = Math.floor(segsV * 0.38)
      for (let iv = 0; iv <= splitRow; iv++) {
        rx[iv] = 0
        rz[iv] = 0
      }

      // Propagate row-by-row spring chain downward to the open skirt hem so waves cascade cleanly.
      const springK = 52
      const dampC = 6.2
      for (let iv = splitRow + 1; iv <= segsV; iv++) {
        const s = (iv - splitRow) / (segsV - splitRow)
        const targetX = rx[iv - 1] + impulseX * 0.032 * (0.4 + s * 1.2)
        const targetZ = rz[iv - 1] + impulseZ * 0.032 * (0.4 + s * 1.2)

        const ax = (targetX - rx[iv]) * springK - rvx[iv] * dampC
        const az = (targetZ - rz[iv]) * springK - rvz[iv] * dampC
        rvx[iv] += ax * dt
        rvz[iv] += az * dt
        rx[iv] += rvx[iv] * dt
        rz[iv] += rvz[iv] * dt
      }

      const pos = geo.attributes.position
      const arr = pos.array
      const waveAmp = 0.08 + h * 0.03
      // Rising lifts air underneath, slightly expanding the bottom hem; falling pulls skirt gently inward.
      const airFlare = THREE.MathUtils.clamp(-headVelY * 0.14, -0.07, 0.12)

      for (let i = 0; i < pos.count; i++) {
        const i3 = i * 3
        const bx = basePositions[i3]
        const by = basePositions[i3 + 1]
        const bz = basePositions[i3 + 2]
        const u = uAngles[i]
        const s = skirtProgress[i]
        const flex = clothFlexMask[i]
        const row = rowIndices[i]

        // Flowing traveling fabric waves cascading downward along the skirt pleats.
        const phase1 = t * 3.1 - s * 4.6
        const phase2 = t * 2.2 - s * 3.2
        const ripple =
          (Math.sin(u * 4 + phase1) * 0.55 + Math.cos(u * 6 - phase2) * 0.35) *
          waveAmp *
          flex

        const radialFactor = 1 + ripple + airFlare * s * flex

        arr[i3] = bx * radialFactor + rx[row] * flex
        arr[i3 + 1] =
          by +
          Math.sin(u * 5 + phase1) * 0.034 * s * flex -
          Math.abs(rx[row]) * 0.18 * s
        arr[i3 + 2] = bz * radialFactor + rz[row] * flex
      }

      pos.needsUpdate = true
      computeSeamlessNormals(geo, segsU, segsV)
    }

    if (faceRef.current) {
      faceRef.current.position.y = Math.sin(t * 1.55) * 0.008
    }

    if (closedSmileRef.current) {
      const showClosed = !isConfused
      const closedVisible = showClosed ? 1 - THREE.MathUtils.smoothstep(h, 0.05, 0.45) : 0
      closedSmileRef.current.visible = showClosed && closedVisible > 0.02
      closedSmileRef.current.scale.set(1 + h * 0.2, Math.max(0.05, closedVisible), 1)
    }

    if (confusedMouthRef.current) {
      confusedMouthRef.current.visible = isConfused
      confusedMouthRef.current.scale.set(1 + h * 0.12, 1 + Math.sin(t * 2.4) * 0.06, 1)
    }

    if (openSmileRef.current) {
      const openAmt = !isConfused ? THREE.MathUtils.smoothstep(h, 0.12, 0.85) : 0
      openSmileRef.current.visible = !isConfused && openAmt > 0.02
      openSmileRef.current.scale.set(
        THREE.MathUtils.lerp(0.55, 0.88, openAmt),
        Math.max(0.001, openAmt * 0.88 * (1 + Math.sin(t * 5.2) * 0.05)),
        1
      )
      openSmileRef.current.position.y = THREE.MathUtils.lerp(0.045, 0.025, openAmt)
    }

    const blushOpacity = !isConfused ? THREE.MathUtils.smoothstep(h, 0.1, 0.9) * 0.38 : 0
    if (blushLeftRef.current && blushRightRef.current) {
      blushLeftRef.current.material.opacity = blushOpacity
      blushRightRef.current.material.opacity = blushOpacity
      blushLeftRef.current.visible = blushOpacity > 0.01
      blushRightRef.current.visible = blushOpacity > 0.01
    }

    if (bodyMatRef.current) {
      bodyMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        bodyMatRef.current.emissiveIntensity,
        0.04 + h * 0.14,
        5,
        dt
      )
    }
  })

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {/* Open-bottomed hollow liquid-metal cloth ghost (DoubleSide shows dark hollow interior) */}
      <mesh ref={bodyMeshRef} geometry={bodyGeometry}>
        <meshPhysicalMaterial
          ref={bodyMatRef}
          color="#c2cad0"
          metalness={0.95}
          roughness={0.14}
          clearcoat={0.72}
          clearcoatRoughness={0.08}
          envMapIntensity={1.3}
          emissive="#1a5c32"
          emissiveIntensity={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Face group seated flush in front of the sleek ghost dome */}
      <group ref={faceRef}>
        <group position={[-0.225, 0.31, eyeZ]} scale={0.85}>
          <Eye
            position={[0, 0, 0]}
            pointerRef={pointerRef}
            blinkRef={blinkRef}
            contactHovered={contactHovered}
            mood={mood}
            side={-1}
          />
        </group>
        <group position={[0.225, 0.31, eyeZ]} scale={0.85}>
          <Eye
            position={[0, 0, 0]}
            pointerRef={pointerRef}
            blinkRef={blinkRef}
            contactHovered={contactHovered}
            mood={mood}
            side={1}
          />
        </group>

        {/* Soft cute cheek glow during happy smile */}
        <mesh
          ref={blushLeftRef}
          position={[-0.35, 0.11, blushZ]}
          scale={[0.11, 0.06, 0.02]}
          visible={false}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial
            color="#5bff9a"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        <mesh
          ref={blushRightRef}
          position={[0.35, 0.11, blushZ]}
          scale={[0.11, 0.06, 0.02]}
          visible={false}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial
            color="#5bff9a"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Idle closed curved smile */}
        <mesh ref={closedSmileRef} geometry={closedSmileGeometry}>
          <meshPhysicalMaterial
            color="#0e1214"
            roughness={0.18}
            metalness={0.25}
            clearcoat={0.9}
          />
        </mesh>

        {/* Confused / curious wavy mouth on 404 */}
        <mesh ref={confusedMouthRef} geometry={confusedMouthGeometry} visible={false}>
          <meshPhysicalMaterial
            color="#0e1214"
            roughness={0.18}
            metalness={0.25}
            clearcoat={0.9}
          />
        </mesh>

        {/* Cute open smiling mouth shown when Contact is hovered */}
        <group ref={openSmileRef} position={[0, 0.03, mouthZ]} visible={false}>
          <mesh geometry={openMouthGeo}>
            <meshPhysicalMaterial
              color="#0a0d0f"
              roughness={0.16}
              metalness={0.1}
              clearcoat={0.75}
            />
          </mesh>
          <mesh geometry={tongueGeo} position={[0, -0.055, 0.022]}>
            <meshPhysicalMaterial
              color="#58e697"
              emissive="#1e8a4c"
              emissiveIntensity={0.35}
              roughness={0.35}
              clearcoat={0.5}
            />
          </mesh>
        </group>
      </group>

      {/* Preserved glowing neon hearts detail */}
      <NeonHearts
        visible={isMobile || isConfused ? true : contactHovered}
        singleAmbient={isMobile || isConfused}
      />
    </group>
  )
}
