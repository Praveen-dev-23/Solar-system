import { useState, useMemo, useEffect } from 'react'
import SolarSystemCanvas from './components/SolarSystemCanvas'
import HUD from './ui/HUD'
import Loader from './ui/Loader'
import { useAudio } from './hooks/useAudio'
import planetsData from './data/planetsData.json'

// Dedicated data spec for the secret Easter egg black hole singularity
const blackHoleData = {
  id: 'blackhole',
  name: 'Singularity',
  tagline: 'The Gravitational Abyss',
  description: 'A black hole is a region of spacetime where gravity is so strong that nothing — no particles or even electromagnetic radiation such as light — can escape from it. At its center lies a singularity of infinite density, bending physics to its breaking point.',
  diameter: '3.6 Million km (Event Horizon)',
  distanceFromSun: 'Telemetry Lost',
  moons: 0,
  surfaceTemp: '-273.15 °C ( Hawking Radiation )',
  funFacts: [
    "Time stretches infinitely at the event horizon (gravitational time dilation).",
    "It was unlocked by typing the secret code into the Solaris console search bar.",
    "Matter falling in is crushed and stretched in a process called spaghettification.",
    "This singularity has swallowed all planets of our simulated solar system."
  ],
  color: '#a855f7',
  orbitRadius: 0,
  orbitSpeed: 0,
  size: 1.5
}

function App() {
  // 1. Loader & Simulation Boot state
  const [entered, setEntered] = useState(false)
  
  // 2. 3D Scene Controls & Option Toggles
  const [showOrbits, setShowOrbits] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)
  const [timeSpeed, setTimeSpeed] = useState(1.0)
  
  // 3. Selection & Focusing Celestial states
  const [focusedPlanetId, setFocusedPlanetId] = useState(null)
  
  // 4. Secret Black Hole Easter Egg state
  const [anomalyMode, setAnomalyMode] = useState(false)

  // 5. Audio Synthesizer Hook
  const { isMuted, toggleMute, playClick, playHover, playZoom } = useAudio()

  const audioControls = useMemo(() => ({
    playClick,
    playHover,
    playZoom
  }), [playClick, playHover, playZoom])

  // Look up focused planet object
  const focusedPlanet = useMemo(() => {
    if (!focusedPlanetId) return null
    if (focusedPlanetId === 'blackhole') return blackHoleData
    return planetsData.planets.find(p => p.id === focusedPlanetId) || null
  }, [focusedPlanetId])

  // Select planet handler
  const handleSelectPlanet = (planetId) => {
    if (planetId === 'blackhole') {
      setAnomalyMode(true)
      setFocusedPlanetId('blackhole')
    } else {
      if (planetId !== null && anomalyMode) {
        // Leaving black hole anomaly mode back to solar system
        setAnomalyMode(false)
      }
      setFocusedPlanetId(planetId)
    }
  }

  // Double click escape to go to overview mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSelectPlanet(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [anomalyMode])

  const handleEnterSimulation = () => {
    // Start ambient sounds and transition into space
    setEntered(true)
    // Auto unmute upon clicking since it counts as user interaction
    toggleMute()
    playZoom('in')
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-black select-none">
      {!entered ? (
        /* Cinematic Boot loader screen */
        <Loader onEnter={handleEnterSimulation} />
      ) : (
        /* Active 3D Solar Simulator view */
        <div className="w-full h-full relative flex items-center justify-center">
          
          {/* Main ThreeJS viewport Canvas */}
          <SolarSystemCanvas
            showOrbits={showOrbits}
            showLabels={showLabels}
            autoRotate={autoRotate}
            timeSpeed={timeSpeed}
            focusedPlanetId={focusedPlanetId}
            onSelectPlanet={handleSelectPlanet}
            anomalyMode={anomalyMode}
          />

          {/* Sci-fi Overlay HUD Panels */}
          <HUD
            showOrbits={showOrbits}
            setShowOrbits={setShowOrbits}
            showLabels={showLabels}
            setShowLabels={setShowLabels}
            isAudioMuted={isMuted}
            toggleAudio={toggleMute}
            autoRotate={autoRotate}
            setAutoRotate={setAutoRotate}
            timeSpeed={timeSpeed}
            setTimeSpeed={setTimeSpeed}
            focusedPlanet={focusedPlanet}
            onSelectPlanet={handleSelectPlanet}
            audioControls={audioControls}
          />
        </div>
      )}
    </div>
  )
}

export default App
