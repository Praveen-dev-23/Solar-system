import { useState } from 'react'
import { Play, Pause, ChevronRight, Zap, RefreshCw, Activity } from 'lucide-react'
import Navbar from './Navbar'
import DetailPanel from './DetailPanel'
import QuizModal from './QuizModal'
import TimelineModal from './TimelineModal'

export default function HUD({
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  isAudioMuted,
  toggleAudio,
  autoRotate,
  setAutoRotate,
  timeSpeed,
  setTimeSpeed,
  focusedPlanet,
  onSelectPlanet,
  audioControls
}) {
  const [isQuizOpen, setIsQuizOpen] = useState(false)
  const [isTimelineOpen, setIsTimelineOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [prevSpeed, setPrevSpeed] = useState(1.0)

  const handlePlayPause = () => {
    audioControls.playClick()
    if (isPlaying) {
      setPrevSpeed(timeSpeed === 0 ? 1.0 : timeSpeed)
      setTimeSpeed(0)
      setIsPlaying(false)
    } else {
      setTimeSpeed(prevSpeed)
      setIsPlaying(true)
    }
  }

  const handleSpeedSliderChange = (e) => {
    const val = parseFloat(e.target.value)
    setTimeSpeed(val)
    audioControls.playHover()
    if (val > 0) {
      setIsPlaying(true)
    } else {
      setIsPlaying(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 pointer-events-none select-none flex flex-col justify-between p-4">
      
      {/* 1. Navbar (Floating Header HUD) */}
      <Navbar
        showOrbits={showOrbits}
        setShowOrbits={setShowOrbits}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        isAudioMuted={isAudioMuted}
        toggleAudio={toggleAudio}
        autoRotate={autoRotate}
        setAutoRotate={setAutoRotate}
        focusedPlanetId={focusedPlanet ? focusedPlanet.id : null}
        onSelectPlanet={onSelectPlanet}
        openQuiz={() => setIsQuizOpen(true)}
        openTimeline={() => setIsTimelineOpen(true)}
        audioControls={audioControls}
      />

      {/* 2. Side Panel / Info Card Drawer (Triggered on Planet selection) */}
      <DetailPanel
        planet={focusedPlanet}
        onClose={() => onSelectPlanet(null)}
        audioControls={audioControls}
      />

      {/* 3. Middle Overlay details / Diagnostic stats */}
      <div className="flex-1 flex justify-between items-end mt-20 mb-4">
        
        {/* Left Telemetry diagnostic panels */}
        <div className="glass-panel border-glow-blue pointer-events-auto p-4 rounded text-[10px] font-mono text-slate-400 flex flex-col gap-2.5 max-w-[220px] self-start md:self-end">
          <div className="flex items-center gap-1.5 border-b border-blue-500/20 pb-1.5 text-blue-400 font-bold text-glow-blue">
            <Activity className="w-3.5 h-3.5" />
            <span>TELEMETRY DIAGNOSTICS</span>
          </div>
          
          <div className="flex justify-between gap-6">
            <span>FLIGHT ENGINE:</span>
            <span className="text-emerald-400 font-bold">NOMINAL</span>
          </div>

          <div className="flex justify-between">
            <span>ORBIT TRACKS:</span>
            <span className={showOrbits ? 'text-blue-400 font-bold' : 'text-slate-600'}>
              {showOrbits ? 'RENDERING' : 'MUTED'}
            </span>
          </div>

          <div className="flex justify-between">
            <span>ROTATION LOCK:</span>
            <span className={autoRotate ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
              {autoRotate ? 'ACTIVE' : 'LOCKED'}
            </span>
          </div>

          <div className="flex justify-between">
            <span>TARGET VECTOR:</span>
            <span className="text-purple-400 font-bold uppercase tracking-wider">
              {focusedPlanet ? focusedPlanet.name : 'OVERVIEW'}
            </span>
          </div>

          <div className="flex justify-between">
            <span>ORBIT VELOCITY:</span>
            <span className="text-amber-400 font-bold">{timeSpeed.toFixed(1)}X SPEED</span>
          </div>
        </div>

        {/* Right side instruction tooltip if nothing selected */}
        {!focusedPlanet && (
          <div className="hidden md:flex flex-col gap-1 text-[9px] font-mono text-slate-500 max-w-[200px] text-right self-start mt-2 border border-dashed border-slate-800 p-2.5 rounded bg-slate-950/20">
            <div className="text-blue-400 font-bold text-[10px] mb-1">PRO TIP:</div>
            <div>- Double click space to reset camera</div>
            <div>- Left-click planets to inspect telemetry</div>
            <div>- Search &ldquo;black hole&rdquo; for anomalies</div>
          </div>
        )}
      </div>

      {/* 4. Bottom Controls: Orbital Time Speed Sliders */}
      <div className="pointer-events-auto w-full max-w-sm sm:max-w-md mx-auto glass-panel border-glow-blue rounded p-3 sm:p-4 font-mono select-none flex items-center justify-between gap-4">
        
        {/* Play/Pause Button */}
        <button
          onClick={handlePlayPause}
          className={`p-2.5 rounded cursor-pointer border transition-all active:scale-95 shrink-0
            ${isPlaying 
              ? 'border-amber-500 bg-amber-950/30 text-amber-400 border-glow-amber hover:bg-amber-900/40' 
              : 'border-emerald-500 bg-emerald-950/30 text-emerald-400 border-glow-green hover:bg-emerald-900/40'}`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        {/* Speed Slider control */}
        <div className="flex-1 flex flex-col gap-1.5">
          <div className="flex justify-between text-[9px] text-slate-500 font-mono">
            <span>TIME DILATION FACTOR</span>
            <span className="text-blue-400 font-bold">{timeSpeed.toFixed(1)}X</span>
          </div>
          
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={timeSpeed}
            onChange={handleSpeedSliderChange}
            className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none"
          />
          
          <div className="flex justify-between text-[8px] text-slate-600 font-mono">
            <span>PAUSED</span>
            <span>REALTIME</span>
            <span>10.0X</span>
          </div>
        </div>
      </div>

      {/* 5. Academy Quiz & Solar Timeline Modals */}
      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        audioControls={audioControls}
      />

      <TimelineModal
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        audioControls={audioControls}
      />

    </div>
  )
}
