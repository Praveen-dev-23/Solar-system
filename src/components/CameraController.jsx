import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraController({ focusedPlanetId, planetSize = 1, onTransitionComplete }) {
  const { camera, scene } = useThree()
  
  // Keep track of state transitions
  const isTransitioning = useRef(false)
  const transitionTime = useRef(0)
  const lastTargetId = useRef(null)
  
  // Store offset for when the user orbits manually around a moving planet
  const manualOffset = useRef(new THREE.Vector3(10, 5, 10))

  useEffect(() => {
    if (focusedPlanetId !== lastTargetId.current) {
      isTransitioning.current = true
      transitionTime.current = 0
      lastTargetId.current = focusedPlanetId
      
      // Calculate initial zoom offset based on planet size
      const sizeFactor = focusedPlanetId === 'sun' ? 2.5 : 4.0
      const offsetDistance = Math.max(2.0, planetSize * sizeFactor)
      
      if (focusedPlanetId) {
        manualOffset.current.set(offsetDistance, offsetDistance * 0.4, offsetDistance)
      } else {
        // Return to overview camera settings
        manualOffset.current.set(0, 32, 42)
      }
    }
  }, [focusedPlanetId, planetSize])

  useFrame((state, delta) => {
    // Locate the OrbitControls attached to the Canvas
    const controls = state.controls
    if (!controls) return

    const targetPos = new THREE.Vector3()
    
    if (focusedPlanetId) {
      // Find the planet by its ID name in the scene graph
      const targetObj = scene.getObjectByName(focusedPlanetId)
      if (targetObj) {
        targetObj.getWorldPosition(targetPos)
      }
    } else {
      // Default coordinate for Sun / overview is [0, 0, 0]
      targetPos.set(0, 0, 0)
    }

    if (isTransitioning.current) {
      transitionTime.current += delta * 1.5 // 1.5 seconds transition
      
      // Calculate target camera coordinate
      const idealCamPos = new THREE.Vector3().copy(targetPos).add(manualOffset.current)
      
      // Lerp OrbitControls target to focused planet position
      controls.target.lerp(targetPos, 0.08)
      
      // Lerp Camera position to zoom view
      camera.position.lerp(idealCamPos, 0.08)
      
      // Check if close enough to terminate transition phase
      if (camera.position.distanceTo(idealCamPos) < 0.1 && controls.target.distanceTo(targetPos) < 0.1) {
        isTransitioning.current = false
        if (onTransitionComplete) onTransitionComplete()
      }
    } else {
      // Tracking state: The controls target follows the planet's orbit exactly
      controls.target.copy(targetPos)
      
      if (focusedPlanetId) {
        // Keep camera locked to the planet's movement by applying the user-controlled offset
        const currentCamOffset = new THREE.Vector3().copy(camera.position).sub(targetPos)
        camera.position.copy(targetPos).add(currentCamOffset)
      } else {
        // Idle overview camera damping
        const overviewPos = new THREE.Vector3(0, 32, 42)
        camera.position.lerp(overviewPos, 0.02)
      }
    }
  })

  return null
}
