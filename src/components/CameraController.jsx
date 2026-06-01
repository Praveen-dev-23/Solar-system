import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraController({ focusedPlanetId, planetSize = 1, onTransitionComplete }) {
  const { camera, scene } = useThree()
  
  // Keep track of state transitions
  const isTransitioning = useRef(false)
  const lastTargetId = useRef(null)
  
  // Store offset for when the user orbits manually around a moving planet
  const manualOffset = useRef(new THREE.Vector3(10, 5, 10))

  // Track the previous target position to compute displacement delta
  const prevTargetPos = useRef(new THREE.Vector3())
  const firstFrame = useRef(true)

  useEffect(() => {
    if (focusedPlanetId !== lastTargetId.current) {
      isTransitioning.current = true
      lastTargetId.current = focusedPlanetId
      firstFrame.current = true
      
      // Calculate a comfortable visual scale factor so planets do not fill the screen
      const sizeFactor = focusedPlanetId === 'sun' ? 3.5 : 5.2
      const offsetDistance = planetSize * sizeFactor + 3.5
      
      if (focusedPlanetId) {
        manualOffset.current.set(offsetDistance, offsetDistance * 0.35, offsetDistance)
      } else {
        // Return to overview camera settings
        manualOffset.current.set(0, 32, 42)
      }
    }
  }, [focusedPlanetId, planetSize])

  useFrame((state) => {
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
      // Transition phase: Smoothly interpolate controls.target and camera.position
      const idealCamPos = new THREE.Vector3().copy(targetPos).add(manualOffset.current)
      
      // Lerp OrbitControls target to focused planet position
      controls.target.lerp(targetPos, 0.08)
      
      // Lerp Camera position to zoom view
      camera.position.lerp(idealCamPos, 0.08)
      
      // Sync controls internal matrix
      controls.update()
      
      // Check if close enough to terminate transition phase
      if (camera.position.distanceTo(idealCamPos) < 0.08 && controls.target.distanceTo(targetPos) < 0.08) {
        isTransitioning.current = false
        firstFrame.current = true // Align tracking reference on completion
        if (onTransitionComplete) onTransitionComplete()
      }
    } else {
      // Tracking state: Apply displacement diff to keep camera locked to orbital movement
      if (focusedPlanetId) {
        if (!firstFrame.current) {
          const displacement = new THREE.Vector3().copy(targetPos).sub(prevTargetPos.current)
          // Shift the camera by the exact same world offset the planet moved
          camera.position.add(displacement)
        }
        controls.target.copy(targetPos)
      } else {
        // Idle overview camera damping
        const overviewPos = new THREE.Vector3(0, 32, 42)
        camera.position.lerp(overviewPos, 0.02)
        controls.target.lerp(targetPos, 0.02)
      }
      
      // Update controls immediately to avoid snapping/flickering loops
      controls.update()
    }

    // Save active position for next frame's displacement calculation
    prevTargetPos.current.copy(targetPos)
    firstFrame.current = false
  }, 1)

  return null
}
