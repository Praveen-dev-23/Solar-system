import { useState, useRef, useEffect } from 'react'
import { 
  Compass, 
  HelpCircle, 
  Map, 
  Volume2, 
  VolumeX, 
  Orbit, 
  Eye, 
  EyeOff, 
  Search, 
  Flame, 
  HelpCircle as QuizIcon,
  Sparkles
} from 'lucide-react'
import planetsData from '../data/planetsData.json'

export default function Navbar({
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  isAudioMuted,
  toggleAudio,
  autoRotate,
  setAutoRotate,
  focusedPlanetId,
  onSelectPlanet,
  openQuiz,
  openTimeline,
  audioControls // playClick, playHover
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Filter planets based on search query
  const filteredPlanets = planetsData.planets.filter(planet => 
    planet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    planet.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Add Black Hole to search if they type black hole
  const includeBlackHole = "black hole".includes(searchQuery.toLowerCase()) && searchQuery.length > 2

  // Handle clicking outside search dropdown to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <nav className="absolute top-4 left-4 right-4 z-40 flex flex-col md:flex-row gap-4 items-center justify-between pointer-events-none font-mono">
      
      {/* 1. Left Side: Brand Logo */}
      <div 
        onClick={() => {
          audioControls.playClick()
          onSelectPlanet(null)
        }}
        className="glass-panel border-glow-blue pointer-events-auto px-4 py-2 rounded flex items-center gap-2 cursor-pointer group active:scale-98 select-none"
      >
        <Compass className="w-5 h-5 text-blue-400 group-hover:rotate-45 transition-transform duration-500" />
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-widest text-glow-blue text-blue-400 font-orbitron">SOLARIS 3D</span>
          <span className="text-[8px] text-slate-500 tracking-wider">FLIGHT INTERFACE v1.4</span>
        </div>
      </div>

      {/* 2. Middle: Search Planet Bar */}
      <div ref={dropdownRef} className="relative w-full max-w-xs pointer-events-auto">
        <div className="glass-panel border-glow-blue flex items-center px-3 py-1.5 rounded relative">
          <Search className="w-4 h-4 text-blue-400 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setIsDropdownOpen(true)
              audioControls.playHover()
            }}
            onFocus={() => {
              setIsDropdownOpen(true)
              audioControls.playClick()
            }}
            placeholder="Search planets or anomaly..."
            className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 outline-none font-mono"
          />
        </div>

        {/* Dropdown Menu */}
        {isDropdownOpen && searchQuery && (
          <div className="absolute top-full mt-1.5 left-0 right-0 glass-panel border-glow-blue rounded max-h-56 overflow-y-auto z-50 flex flex-col p-1">
            {filteredPlanets.map((planet) => (
              <button
                key={planet.id}
                onClick={() => {
                  audioControls.playClick()
                  onSelectPlanet(planet.id)
                  setIsDropdownOpen(false)
                  setSearchQuery('')
                }}
                className="w-full text-left px-3 py-2 rounded text-xs text-slate-300 hover:bg-blue-600/25 hover:text-blue-400 transition-colors flex items-center justify-between cursor-pointer font-mono"
              >
                <span>{planet.name}</span>
                <span className="text-[9px] text-slate-500 uppercase tracking-widest">{planet.id === 'sun' ? 'Star' : 'Planet'}</span>
              </button>
            ))}
            {includeBlackHole && (
              <button
                onClick={() => {
                  audioControls.playClick()
                  onSelectPlanet('blackhole')
                  setIsDropdownOpen(false)
                  setSearchQuery('')
                }}
                className="w-full text-left px-3 py-2 rounded text-xs text-purple-300 bg-purple-950/20 hover:bg-purple-600/30 hover:text-purple-200 transition-colors flex items-center justify-between cursor-pointer font-mono border border-purple-500/20 border-glow-purple"
              >
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  Singularity [Anomaly]
                </span>
                <span className="text-[9px] text-purple-400 font-bold uppercase tracking-widest">Secret</span>
              </button>
            )}
            {filteredPlanets.length === 0 && !includeBlackHole && (
              <div className="px-3 py-2 text-xs text-slate-500 italic text-center font-mono">
                No telemetry found
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Right Side: Settings & Toggle HUD Controls */}
      <div className="glass-panel border-glow-blue pointer-events-auto p-1 rounded flex items-center gap-1 select-none">
        
        {/* Toggle Orbit Lines */}
        <button
          onClick={() => {
            audioControls.playClick()
            setShowOrbits(!showOrbits)
          }}
          title="Toggle Orbit Tracks"
          className={`p-2 rounded cursor-pointer transition-colors duration-300 hover:bg-slate-800/60
            ${showOrbits ? 'text-blue-400' : 'text-slate-500'}`}
        >
          <Orbit className="w-4 h-4" />
        </button>

        {/* Toggle Labels */}
        <button
          onClick={() => {
            audioControls.playClick()
            setShowLabels(!showLabels)
          }}
          title="Toggle Billboard Labels"
          className={`p-2 rounded cursor-pointer transition-colors duration-300 hover:bg-slate-800/60
            ${showLabels ? 'text-blue-400' : 'text-slate-500'}`}
        >
          {showLabels ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>

        {/* Toggle Orbit Auto-rotation */}
        <button
          onClick={() => {
            audioControls.playClick()
            setAutoRotate(!autoRotate)
          }}
          title="Toggle Orbit Simulation"
          className={`p-2 rounded cursor-pointer transition-colors duration-300 hover:bg-slate-800/60
            ${autoRotate ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <Flame className={`w-4 h-4 ${autoRotate ? 'animate-pulse' : ''}`} />
        </button>

        {/* Sound Ambience Control */}
        <button
          onClick={toggleAudio}
          title={isAudioMuted ? "Enable Ambient Audio" : "Mute Soundscape"}
          className={`p-2 rounded cursor-pointer transition-colors duration-300 hover:bg-slate-800/60
            ${!isAudioMuted ? 'text-purple-400 text-glow-purple' : 'text-slate-500'}`}
        >
          {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="w-px h-5 bg-slate-800/60 mx-1"></div>

        {/* Timeline Modal Trigger */}
        <button
          onClick={() => {
            audioControls.playClick()
            openTimeline()
          }}
          className="px-2.5 py-1.5 rounded bg-blue-600/10 border border-blue-500/20 text-xs text-blue-400 hover:bg-blue-600/20 transition-all cursor-pointer font-mono active:scale-95 flex items-center gap-1.5"
        >
          <Map className="w-3.5 h-3.5" />
          Timeline
        </button>

        {/* Quiz Modal Trigger */}
        <button
          onClick={() => {
            audioControls.playClick()
            openQuiz()
          }}
          className="px-2.5 py-1.5 rounded bg-purple-600/10 border border-purple-500/20 text-xs text-purple-400 hover:bg-purple-600/20 transition-all cursor-pointer font-mono active:scale-95 flex items-center gap-1.5"
        >
          <QuizIcon className="w-3.5 h-3.5" />
          Quiz
        </button>

      </div>
    </nav>
  )
}
