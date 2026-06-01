import * as THREE from 'three'

export const BlackHoleShader = {
  uniforms: {
    uTime: { value: 0 },
    uInnerRadius: { value: 1.5 },
    uOuterRadius: { value: 8.0 },
    uColorInner: { value: new THREE.Color('#9333ea') }, // Purple inner accretion
    uColorOuter: { value: new THREE.Color('#3b82f6') }  // Blue outer flare
  },

  vertexShader: `
    varying vec2 vUv;
    varying vec3 vLocalPosition;
    
    void main() {
      vUv = uv;
      vLocalPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform float uTime;
    uniform float uInnerRadius;
    uniform float uOuterRadius;
    uniform vec3 uColorInner;
    uniform vec3 uColorOuter;
    
    varying vec2 vUv;
    varying vec3 vLocalPosition;

    // Simplex noise utilities
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
    float snoise2D(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx) ;
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
        dot(x12.zw,x12.zw)), 0.0);
      m = m*m ;
      m = m*m ;
      vec3 x = 2.0 * fract(p * C.www) - 1.0 ;
      vec3 h = abs(x) - 0.5 ;
      vec3 a0 = x - floor(x + 0.5) ;
      vec3 col = 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      // Calculate radial coordinates
      float dist = length(vLocalPosition.xz);
      
      // Cut off inside the event horizon
      if (dist < uInnerRadius) {
        discard;
      }
      
      // Map radius to normalized value 0.0 - 1.0
      float t = (dist - uInnerRadius) / (uOuterRadius - uInnerRadius);
      if (t > 1.0) discard;
      
      // Calculate angle and apply rotation over time (differential rotation: faster inside, slower outside)
      float angle = atan(vLocalPosition.z, vLocalPosition.x);
      float speed = 3.5 / (dist + 0.2); // Differential speed
      float rotatedAngle = angle - uTime * speed;
      
      // Swirling spiral coordinates
      vec2 spiralUv = vec2(dist * 0.8 - uTime * 0.1, rotatedAngle * 2.0);
      
      // Swirl noise
      float noiseVal = snoise2D(spiralUv * 1.5) * 0.5 + 0.5;
      float noiseVal2 = snoise2D(spiralUv * 4.0 - vec2(uTime * 0.2, 0.0)) * 0.25 + 0.25;
      float finalNoise = noiseVal * 0.7 + noiseVal2 * 0.3;
      
      // Core gas density profile: dense inside, tapering off towards edge
      float density = sin(t * 3.14159);
      density = pow(max(0.0, density), 1.5) * (0.3 + 0.7 * finalNoise);
      
      // Accretion disk colors: hotter/purple near singularity, cooler/blue further out
      vec3 color = mix(uColorInner, uColorOuter, t);
      
      // Add white-hot inner ring border
      float innerRim = 1.0 - smoothstep(0.0, 0.4, t);
      color = mix(color, vec3(1.0, 1.0, 1.0), innerRim * 0.7);
      
      // Edge fading
      float edgeAlpha = smoothstep(1.0, 0.7, t) * smoothstep(0.0, 0.08, t);
      float finalAlpha = density * edgeAlpha;
      
      // Discard very faint fragments
      if (finalAlpha < 0.02) discard;
      
      gl_FragColor = vec4(color, finalAlpha);
    }
  `
}
