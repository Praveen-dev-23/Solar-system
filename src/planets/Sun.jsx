import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SunShader } from '../shaders/SunShader'
import { GlowShader } from '../shaders/GlowShader'

export default function Sun({ size = 3.8, rotationSpeed = 0.002, onClick }) {
  const coreRef = useRef()
  const glowRef = useRef()
  const lightRef = useRef()
  
  // Clone shader definitions to avoid shared uniform references
  const sunMaterialArgs = useMemo(() => {
    return {
      uniforms: THREE.UniformsUtils.clone(SunShader.uniforms),
      vertexShader: SunShader.vertexShader,
      fragmentShader: SunShader.fragmentShader
    }
  }, [])

  const glowMaterialArgs = useMemo(() => {
    return {
      uniforms: THREE.UniformsUtils.clone(GlowShader.uniforms),
      vertexShader: GlowShader.vertexShader,
      fragmentShader: GlowShader.fragmentShader,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending
    }
  }, [])

  // Initialize glow color for the Sun (bright golden-orange)
  glowMaterialArgs.uniforms.glowColor.value.set('#ff8c00')
  glowMaterialArgs.uniforms.c.value = 0.28
  glowMaterialArgs.uniforms.p.value = 4.0

  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    
    // 1. Rotate the Sun core
    if (coreRef.current) {
      coreRef.current.rotation.y += rotationSpeed
      coreRef.current.material.uniforms.uTime.value = time
    }

    // 2. Modulate solar light intensity slightly to simulate solar flare activity
    if (lightRef.current) {
      lightRef.current.intensity = 15 + Math.sin(time * 2.0) * 0.8
    }

    // 3. Update view vector for volumetric atmospheric glow shader
    if (glowRef.current) {
      const cameraPosition = state.camera.position
      glowRef.current.material.uniforms.viewVector.value
        .copy(cameraPosition)
        .sub(glowRef.current.position)
        .normalize()
    }
  })

  return (
    <group onClick={onClick}>
      {/* 1. Core Sun Mesh with boiling plasma shader */}
      <mesh ref={coreRef} castShadow={false} receiveShadow={false}>
        <sphereGeometry args={[size, 64, 64]} />
        <shaderMaterial args={[sunMaterialArgs]} />
      </mesh>

      {/* 2. Solar Corona Atmospheric Glow (Slightly larger back-facing sphere) */}
      <mesh ref={glowRef} scale={[1.15, 1.15, 1.15]}>
        <sphereGeometry args={[size, 32, 32]} />
        <shaderMaterial args={[glowMaterialArgs]} />
      </mesh>

      {/* 3. Central Solar PointLight to illuminate the entire system */}
      <pointLight
        ref={lightRef}
        color="#fff4e0"
        intensity={15}
        distance={200}
        decay={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={100}
        shadow-bias={-0.0005}
      />
    </group>
  )
}
