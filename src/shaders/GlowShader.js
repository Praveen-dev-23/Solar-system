import * as THREE from 'three'

export const GlowShader = {
  uniforms: {
    c: { type: 'f', value: 0.15 },
    p: { type: 'f', value: 3.5 },
    glowColor: { type: 'c', value: new THREE.Color('#3b82f6') },
    viewVector: { type: 'v3', value: new THREE.Vector3() }
  },
  
  vertexShader: `
    uniform vec3 viewVector;
    uniform float c;
    uniform float p;
    varying float intensity;
    void main() {
      vec3 vNormal = normalize(normalMatrix * normal);
      vec3 vNormel = normalize(normalMatrix * viewVector);
      intensity = pow(max(0.0, c - dot(vNormal, vNormel)), p);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  
  fragmentShader: `
    uniform vec3 glowColor;
    varying float intensity;
    void main() {
      vec3 glow = glowColor * intensity;
      gl_FragColor = vec4(glow, intensity);
    }
  `
}
