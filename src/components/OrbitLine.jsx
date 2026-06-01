import { useMemo } from 'react'
import { Line } from '@react-three/drei'
import * as THREE from 'three'

export default function OrbitLine({ radius, color = '#3b82f6', visible = true }) {
  const points = useMemo(() => {
    const list = []
    const segments = 128
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      list.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius))
    }
    return list
  }, [radius])

  if (!visible) return null

  return (
    <Line
      points={points}
      color={color}
      lineWidth={0.75}
      opacity={0.25}
      transparent
      dashed={false}
    />
  )
}
