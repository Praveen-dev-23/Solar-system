import { useMemo } from 'react'
import * as THREE from 'three'
import { generateSaturnRingsTexture } from '../utils/textureGenerator'

export default function SaturnRings({ innerRadius = 1.9, outerRadius = 4.2 }) {
  // Generate the rings texture canvas once
  const ringsTexture = useMemo(() => {
    const canvas = generateSaturnRingsTexture()
    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.LinearFilter
    return tex
  }, [])

  // Custom shader for Saturn's rings.
  // Calculates radial distance in local space so the concentric texture is perfectly aligned.
  const ringShader = useMemo(() => {
    return {
      uniforms: {
        uRingsTexture: { value: ringsTexture },
        uInnerRadius: { value: innerRadius },
        uOuterRadius: { value: outerRadius }
      },
      vertexShader: `
        varying vec3 vLocalPosition;
        varying vec2 vUv;
        void main() {
          vLocalPosition = position;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uRingsTexture;
        uniform float uInnerRadius;
        uniform float uOuterRadius;
        varying vec3 vLocalPosition;
        varying vec2 vUv;

        void main() {
          // Calculate distance from center in local space (XZ plane)
          float dist = length(vLocalPosition.xy);
          
          if (dist < uInnerRadius || dist > uOuterRadius) {
            discard;
          }
          
          // Map distance to UV range [0.0, 1.0]
          float t = (dist - uInnerRadius) / (uOuterRadius - uInnerRadius);
          
          // Sample the 1D ring texture (we only care about X component of texture UV)
          vec4 ringColor = texture2D(uRingsTexture, vec2(t, 0.5));
          
          if (ringColor.a < 0.05) discard;
          
          gl_FragColor = ringColor;
        }
      `
    }
  }, [ringsTexture, innerRadius, outerRadius])

  return (
    <mesh rotation={[-Math.PI / 2, 0.15, 0]}>
      {/* A ring geometry representing the orbital ring plane */}
      <ringGeometry args={[innerRadius, outerRadius, 128]} />
      <shaderMaterial
        args={[ringShader]}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
