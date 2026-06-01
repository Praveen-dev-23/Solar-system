import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

import Sun from '../planets/Sun'
import Planet from '../planets/Planet'
import BlackHole from '../planets/BlackHole'
import OrbitLine from './OrbitLine'
import AsteroidBelt from './AsteroidBelt'
import Nebula from './Nebula'
import CameraController from './CameraController'
import planetsData from '../data/planetsData.json'

import {
  generateMercuryTexture,
  generateVenusTexture,
  generateEarthTexture,
  generateEarthSpecular,
  generateEarthCloudsTexture,
  generateMarsTexture,
  generateJupiterTexture,
  generateSaturnTexture,
  generateUranusTexture,
  generateNeptuneTexture
} from '../utils/textureGenerator'

export default function SolarSystemCanvas({
  showOrbits,
  showLabels,
  autoRotate,
  timeSpeed,
  focusedPlanetId,
  onSelectPlanet,
  anomalyMode // true if secret black hole is active
}) {
  
  // Map procedural texture functions to planets
  const planetTextures = useMemo(() => {
    return {
      mercury: { texture: generateMercuryTexture },
      venus: { texture: generateVenusTexture },
      earth: { texture: generateEarthTexture, specular: generateEarthSpecular, cloud: generateEarthCloudsTexture },
      mars: { texture: generateMarsTexture },
      jupiter: { texture: generateJupiterTexture },
      saturn: { texture: generateSaturnTexture },
      uranus: { texture: generateUranusTexture },
      neptune: { texture: generateNeptuneTexture }
    }
  }, [])

  // Find the size of the focused planet to adjust camera zoom bounds
  const focusedPlanetSize = useMemo(() => {
    if (!focusedPlanetId) return 1.0
    if (focusedPlanetId === 'sun') return 3.8
    if (focusedPlanetId === 'blackhole') return 1.5
    const p = planetsData.planets.find(pl => pl.id === focusedPlanetId)
    return p ? p.size : 1.0
  }, [focusedPlanetId])

  // Click on background double click resets camera
  const handleDoubleClick = () => {
    onSelectPlanet(null)
  }

  return (
    <div className="w-full h-full cursor-grab active:cursor-grabbing select-none" onDoubleClick={handleDoubleClick}>
      <Canvas
        shadows
        gl={{ antialias: true, logarithmicDepthBuffer: false }}
        camera={{ position: [0, 32, 42], fov: 45, near: 0.1, far: 1000 }}
      >
        <color attach="background" args={['#010103']} />
        
        {/* Soft fill light */}
        <ambientLight intensity={0.08} />

        <Suspense fallback={null}>
          {/* Twinkling starfield and drifting cosmic gas */}
          <Nebula />

          {anomalyMode ? (
            /* SECRET EASTER EGG BLACK HOLE MODE */
            <group>
              <BlackHole
                innerRadius={1.8}
                outerRadius={8.5}
                onClick={() => onSelectPlanet('blackhole')}
              />
              {/* Tilted accretion dust rings around singularity */}
              <OrbitLine radius={10.0} color="#8b5cf6" visible={showOrbits} />
              <OrbitLine radius={14.0} color="#8b5cf6" visible={showOrbits} />
              <OrbitLine radius={18.0} color="#8b5cf6" visible={showOrbits} />
              <OrbitLine radius={22.0} color="#8b5cf6" visible={showOrbits} />
              <OrbitLine radius={26.0} color="#8b5cf6" visible={showOrbits} />
            </group>
          ) : (
            /* STANDARD EDUCATIONAL SOLAR SYSTEM MODE */
            <group>
              {/* Central Glowing Sun */}
              <Sun
                size={3.8}
                onClick={() => onSelectPlanet('sun')}
              />

              {/* Render Planetary Bodies */}
              {planetsData.planets.map((planet) => {
                // Skip the Sun data in list mapping since it has a specialized component
                if (planet.id === 'sun') return null

                const textures = planetTextures[planet.id] || {}

                return (
                  <group key={planet.id}>
                    {/* Render Circular Orbit Path Line */}
                    <OrbitLine
                      radius={planet.orbitRadius}
                      color={planet.color}
                      visible={showOrbits}
                    />

                    {/* Render Planet with its physical/orbital properties */}
                    <Planet
                      id={planet.id}
                      name={planet.name}
                      size={planet.size}
                      color={planet.color}
                      orbitRadius={planet.orbitRadius}
                      orbitSpeed={autoRotate ? planet.orbitSpeed : 0}
                      rotationSpeed={planet.rotationSpeed}
                      textureFn={textures.texture}
                      specularFn={textures.specular}
                      cloudFn={textures.cloud}
                      showLabel={showLabels}
                      timeSpeed={timeSpeed}
                      focused={focusedPlanetId === planet.id}
                      onSelect={() => onSelectPlanet(planet.id)}
                    />
                  </group>
                )
              })}

              {/* Rocky asteroid belt orbiting between Mars and Jupiter */}
              <AsteroidBelt timeSpeed={autoRotate ? timeSpeed : 0} />
            </group>
          )}

          {/* Camera Controller to manage smooth camera transitions */}
          <CameraController
            focusedPlanetId={focusedPlanetId}
            planetSize={focusedPlanetSize}
          />
        </Suspense>

        {/* Orbit Controls (Locked max bounds so user doesn't fly out of galaxy) */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          maxDistance={120}
          minDistance={1.8}
        />

        {/* Post-Processing Cinematic Bloom / Glow */}
        <EffectComposer>
          <Bloom
            intensity={1.3}
            luminanceThreshold={0.12}
            luminanceSmoothing={0.8}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
