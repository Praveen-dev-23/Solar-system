import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BlackHoleShader } from '../shaders/BlackHoleShader'

export default function BlackHole({ innerRadius = 1.5, outerRadius = 8.0, onClick }) {
  const diskRef = useRef()
  
  // Clone shader parameters to avoid hot-reloading reference issues
  const shaderArgs = useMemo(() => {
    return {
      uniforms: THREE.UniformsUtils.clone(BlackHoleShader.uniforms),
      vertexShader: BlackHoleShader.vertexShader,
      fragmentShader: BlackHoleShader.fragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    }
  }, [])

  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    if (diskRef.current) {
      // Update time uniform to drive swirling accretion gas
      diskRef.current.material.uniforms.uTime.value = time
    }
  })

  return (
    <group name="blackhole" onClick={onClick}>
      {/* 1. The Event Horizon (Pitch-black sphere absorbing all light) */}
      <mesh castShadow={false} receiveShadow={false}>
        <sphereGeometry args={[innerRadius, 32, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* 2. Swirling Accretion Disk (Tilted flat plane simulating gravitational light lensing) */}
      <mesh ref={diskRef} rotation={[1.3, 0.2, 0]}>
        <ringGeometry args={[innerRadius, outerRadius, 128]} />
        <shaderMaterial args={[shaderArgs]} />
      </mesh>
      
      {/* 3. Gravitational Pull / Volumetric Glow Ring around Event Horizon */}
      <mesh rotation={[1.3, 0.2, 0]} scale={[1.05, 1.05, 1.05]}>
        <ringGeometry args={[innerRadius * 0.98, innerRadius * 1.05, 64]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>

      {/* 4. Gravitational Singularity Light Source (dull purple/blue ambient emission) */}
      <pointLight
        color="#8b5cf6"
        intensity={6}
        distance={60}
        decay={1.5}
      />
    </group>
  )
}
