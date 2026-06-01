import { useRef, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import SaturnRings from './SaturnRings'
import { GlowShader } from '../shaders/GlowShader'

export default function Planet({
  id,
  name,
  size,
  color,
  orbitRadius,
  orbitSpeed,
  rotationSpeed,
  textureFn,
  specularFn,
  cloudFn,
  showLabel = true,
  timeSpeed = 1,
  focused = false,
  onSelect
}) {
  const planetRef = useRef()
  const coreRef = useRef()
  const cloudsRef = useRef()
  const moonRef = useRef()
  const atmosphereRef = useRef()
  
  const [hovered, setHovered] = useState(false)
  
  // Track orbital angle
  const orbitAngle = useRef(Math.random() * Math.PI * 2)

  // 1. Generate Planet Textures programmatically
  const texture = useMemo(() => {
    if (!textureFn) return null
    const canvas = textureFn()
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [textureFn])

  const specularMap = useMemo(() => {
    if (!specularFn) return null
    const canvas = specularFn()
    return new THREE.CanvasTexture(canvas)
  }, [specularFn])

  const cloudTexture = useMemo(() => {
    if (!cloudFn) return null
    const canvas = cloudFn()
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [cloudFn])

  // 2. Specialized Moon configuration (for Earth)
  const moonDetails = useMemo(() => {
    if (id !== 'earth') return null
    // Moon procedural grey canvas texture
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 32
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#888888'
    ctx.fillRect(0, 0, 64, 32)
    // Craters
    ctx.fillStyle = 'rgba(0,0,0,0.15)'
    for(let i=0; i<15; i++) {
      ctx.beginPath()
      ctx.arc(Math.random()*64, Math.random()*32, Math.random()*3 + 1, 0, Math.PI*2)
      ctx.fill()
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return { texture: tex, size: size * 0.22, orbitRadius: size * 2.0, angle: Math.random() * Math.PI * 2 }
  }, [id, size])

  // 3. Volumetric atmosphere material for Earth and Venus
  const atmosphereMaterialArgs = useMemo(() => {
    if (id !== 'earth' && id !== 'venus' && id !== 'mars') return null
    const mat = {
      uniforms: THREE.UniformsUtils.clone(GlowShader.uniforms),
      vertexShader: GlowShader.vertexShader,
      fragmentShader: GlowShader.fragmentShader,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending
    }
    
    // Custom atmosphere colors
    if (id === 'earth') mat.uniforms.glowColor.value.set('#60a5fa') // soft blue
    if (id === 'venus') mat.uniforms.glowColor.value.set('#eab308') // thick orange-yellow
    if (id === 'mars') mat.uniforms.glowColor.value.set('#ef4444')  // thin reddish
    
    mat.uniforms.c.value = 0.18
    mat.uniforms.p.value = 4.5
    return mat
  }, [id])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    
    // A. Calculate orbital position around the Sun on the XZ plane
    if (orbitRadius > 0) {
      // orbital speed scaled by timeSpeed
      orbitAngle.current += orbitSpeed * 0.045 * delta * timeSpeed
      const x = Math.cos(orbitAngle.current) * orbitRadius
      const z = Math.sin(orbitAngle.current) * orbitRadius
      planetRef.current.position.set(x, 0, z)
    }

    // B. Self-rotation on axis
    if (coreRef.current) {
      coreRef.current.rotation.y += rotationSpeed * 0.5 * timeSpeed
    }

    // C. Clouds layer rotation (Earth rotates clouds slightly faster)
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += (rotationSpeed + 0.002) * 0.5 * timeSpeed
    }

    // D. Orbit the Moon around Earth
    if (moonRef.current && moonDetails) {
      const moonAngle = t * 1.5 * timeSpeed + moonDetails.angle
      const mx = Math.cos(moonAngle) * moonDetails.orbitRadius
      const mz = Math.sin(moonAngle) * moonDetails.orbitRadius
      moonRef.current.position.set(mx, 0, mz)
      moonRef.current.rotation.y += 0.01 * timeSpeed
    }

    // E. Update atmospheric shader camera direction vectors
    if (atmosphereRef.current && atmosphereMaterialArgs) {
      const cameraPosition = state.camera.position
      const localCam = new THREE.Vector3().copy(cameraPosition).sub(planetRef.current.position).normalize()
      atmosphereRef.current.material.uniforms.viewVector.value.copy(localCam)
    }
  })

  // Material settings for high specular reflectivity on oceans
  const materialParams = useMemo(() => {
    const params = {
      map: texture,
      roughness: id === 'earth' ? 0.75 : 0.8,
      metalness: 0.05
    }
    if (specularMap) {
      params.roughnessMap = specularMap
      params.metalness = 0.1
    }
    return params
  }, [texture, specularMap, id])

  const handlePointerOver = (e) => {
    e.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (e) => {
    setHovered(false)
    document.body.style.cursor = 'default'
  }

  const handleSelect = (e) => {
    e.stopPropagation()
    if (onSelect) {
      onSelect()
    }
  }

  return (
    <group ref={planetRef}>
      {/* 1. Clickable target group */}
      <group
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleSelect}
      >
        {/* Core Planet Geometry */}
        <mesh ref={coreRef} castShadow receiveShadow>
          <sphereGeometry args={[size, 48, 48]} />
          <meshStandardMaterial {...materialParams} />
        </mesh>

        {/* Dynamic Atmospheric Clouds Layer (Earth) */}
        {cloudTexture && (
          <mesh ref={cloudsRef} scale={[1.015, 1.015, 1.015]}>
            <sphereGeometry args={[size, 48, 48]} />
            <meshStandardMaterial
              map={cloudTexture}
              transparent
              depthWrite={false}
              blending={THREE.NormalBlending}
            />
          </mesh>
        )}

        {/* Volumetric Glowing Atmosphere Shader Overlay */}
        {atmosphereMaterialArgs && (
          <mesh ref={atmosphereRef} scale={[1.07, 1.07, 1.07]}>
            <sphereGeometry args={[size, 32, 32]} />
            <shaderMaterial args={[atmosphereMaterialArgs]} />
          </mesh>
        )}

        {/* Rings System (Saturn / Uranus) */}
        {id === 'saturn' && (
          <SaturnRings innerRadius={size * 1.3} outerRadius={size * 2.8} />
        )}
        
        {id === 'uranus' && (
          // Uranus has thin vertical rings (tilted at 98 degrees axial tilt)
          <group rotation={[0.1, 0, Math.PI / 2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[size * 1.5, size * 1.55, 64]} />
              <meshBasicMaterial color="#a8dadc" side={THREE.DoubleSide} transparent opacity={0.35} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 1.1, 1]}>
              <ringGeometry args={[size * 1.6, size * 1.62, 64]} />
              <meshBasicMaterial color="#a8dadc" side={THREE.DoubleSide} transparent opacity={0.15} />
            </mesh>
          </group>
        )}

        {/* Moon Object (Earth) */}
        {id === 'earth' && moonDetails && (
          <mesh ref={moonRef} castShadow receiveShadow>
            <sphereGeometry args={[moonDetails.size, 16, 16]} />
            <meshStandardMaterial map={moonDetails.texture} roughness={0.9} />
          </mesh>
        )}
      </group>

      {/* 2. Interactive HUD Billboard Labels */}
      {showLabel && !focused && (
        <Html distanceFactor={28} position={[0, size + 0.65, 0]} center>
          <button
            onClick={handleSelect}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={`px-2.5 py-1 rounded-sm border transition-all duration-300 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap cursor-pointer select-none flex items-center gap-1.5 backdrop-blur-sm
              ${hovered 
                ? 'border-blue-400 bg-blue-900/40 text-blue-200 border-glow-blue' 
                : 'border-slate-800 bg-slate-950/80 text-slate-400'
              }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                hovered ? 'bg-blue-400 scale-125' : 'bg-slate-600'
              }`}
              style={{ backgroundColor: hovered ? color : undefined }}
            />
            {name}
          </button>
        </Html>
      )}

      {/* 3. Planet-focused Tooltip on Hover */}
      {hovered && !focused && (
        <Html distanceFactor={22} position={[0, -size - 0.65, 0]} center>
          <div className="px-3 py-1.5 rounded border border-blue-500/25 bg-slate-950/90 text-slate-300 text-xs font-mono select-none pointer-events-none whitespace-nowrap flex flex-col items-center">
            <span className="text-[10px] text-slate-500">RADIUS</span>
            <span className="font-bold text-blue-400" style={{ color: color }}>{size * 1000} KM (scaled)</span>
          </div>
        </Html>
      )}
    </group>
  )
}
