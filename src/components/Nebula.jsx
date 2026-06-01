import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'

export default function Nebula() {
  const pointsRef = useRef()

  // Generate 250 volumetric gas dust particles
  const [positions, colors, sizes] = useMemo(() => {
    const count = 200
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const sz = new Float32Array(count)

    const colorsPalette = [
      new THREE.Color('#3b82f6'), // Blue
      new THREE.Color('#9333ea'), // Purple
      new THREE.Color('#ec4899'), // Pink
      new THREE.Color('#06b6d4'), // Cyan
    ]

    for (let i = 0; i < count; i++) {
      // Scatter in a large sphere surrounding the solar system (distance 60 to 120 units)
      const u = Math.random()
      const v = Math.random()
      const theta = u * 2.0 * Math.PI
      const phi = Math.acos(2.0 * v - 1.0)
      const r = 60 + Math.random() * 70

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = (Math.random() - 0.5) * 35 // spread vertically
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      // Random color from palette
      const baseColor = colorsPalette[Math.floor(Math.random() * colorsPalette.length)]
      const mixedColor = baseColor.clone().multiplyScalar(0.6 + Math.random() * 0.4)
      col[i * 3] = mixedColor.r
      col[i * 3 + 1] = mixedColor.g
      col[i * 3 + 2] = mixedColor.b

      // Very large particles to look like nebulous gas clouds
      sz[i] = 12 + Math.random() * 25
    }

    return [pos, col, sz]
  }, [])

  // Create a soft glowing circular dot texture programmatically
  const gasTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)')
    grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.15)')
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(canvas)
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const t = state.clock.getElapsedTime()
    // Slow rotational drift of the nebula gas clouds
    pointsRef.current.rotation.y = t * 0.003
  })

  return (
    <group>
      {/* 1. Sharp twinkling starfield background */}
      <Stars
        radius={150}
        depth={60}
        count={5000}
        factor={7}
        saturation={0.5}
        fade
        speed={1.5}
      />
      
      {/* 2. Soft volumetric nebula gas clouds */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={20}
          vertexColors
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          map={gasTexture}
          sizeAttenuation={true}
        />
      </points>
    </group>
  )
}
