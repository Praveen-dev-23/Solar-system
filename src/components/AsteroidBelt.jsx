import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function AsteroidBelt({ count = 800, innerRadius = 19.2, outerRadius = 21.8, timeSpeed = 1 }) {
  const meshRef = useRef()
  const tempObject = useMemo(() => new THREE.Object3D(), [])

  // Create random orbital characteristics for each asteroid once
  const asteroids = useMemo(() => {
    const list = []
    for (let i = 0; i < count; i++) {
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius)
      const angle = Math.random() * Math.PI * 2
      const speed = (0.2 + Math.random() * 0.25) * 0.4
      const scale = 0.03 + Math.random() * 0.06
      const rotSpeed = (Math.random() - 0.5) * 0.5
      
      // Random shape deformations
      const rotX = Math.random() * Math.PI
      const rotY = Math.random() * Math.PI
      
      list.push({ radius, angle, speed, scale, rotX, rotY, rotSpeed })
    }
    return list
  }, [count, innerRadius, outerRadius])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.getElapsedTime() * timeSpeed
    
    asteroids.forEach((asteroid, i) => {
      // Calculate orbital angle based on elapsed time and asteroid speed
      const currentAngle = asteroid.angle + t * asteroid.speed
      const x = Math.cos(currentAngle) * asteroid.radius
      const z = Math.sin(currentAngle) * asteroid.radius
      const y = (Math.random() - 0.5) * 0.35 // slight vertical dispersion

      tempObject.position.set(x, y, z)
      tempObject.rotation.set(
        asteroid.rotX + t * asteroid.rotSpeed,
        asteroid.rotY + t * asteroid.rotSpeed * 1.5,
        0
      )
      tempObject.scale.set(asteroid.scale, asteroid.scale, asteroid.scale)
      tempObject.updateMatrix()
      
      meshRef.current.setMatrixAt(i, tempObject.matrix)
    })
    
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  // Random grey colors for rocky composition
  const colorArray = useMemo(() => {
    const color = new THREE.Color()
    const array = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const shade = 0.3 + Math.random() * 0.35
      color.setRGB(shade, shade * 0.95, shade * 0.9)
      color.toArray(array, i * 3)
    }
    return array
  }, [count])

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} castShadow receiveShadow>
      {/* Low poly sphere/dodecahedron for rocky asteroid look */}
      <dodecahedronGeometry args={[1, 0]}>
        <instancedBufferAttribute
          attach="attributes-color"
          args={[colorArray, 3]}
        />
      </dodecahedronGeometry>
      <meshStandardMaterial vertexColors roughness={0.9} metalness={0.1} />
    </instancedMesh>
  )
}
