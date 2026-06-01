import { useState, useEffect } from 'react'

export default function Loader({ onEnter }) {
  const [progress, setProgress] = useState(0)
  const [logs, setLogs] = useState([])
  const [loaded, setLoaded] = useState(false)

  const bootLogs = [
    "INITIALIZING COGNITIVE INTERFACE...",
    "ESTABLISHING TELEMETRY CONNECTION...",
    "CALIBRATING ORBITAL MECHANICS ENGINE...",
    "GENERATING PROCEDURAL STELLAR FIELDS...",
    "SIMULATING PLANETARY CORE DENSITIES...",
    "RENDERING ATMOSPHERIC DIFFUSION VECTOR...",
    "SYSTEM FLIGHT CONTROLS: SECURE",
    "DEEP COGNITIVE PROBE: LINK ACTIVE",
    "SOLAR SIMULATOR STATUS: 100% ONLINE"
  ]

  useEffect(() => {
    // Progress loading bar
    const duration = 2500 // 2.5 seconds
    const interval = 30
    const step = 100 / (duration / interval)
    
    let currentProgress = 0
    const timer = setInterval(() => {
      currentProgress += step
      if (currentProgress >= 100) {
        currentProgress = 100
        setLoaded(true)
        clearInterval(timer)
      }
      setProgress(Math.floor(currentProgress))
    }, interval)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    // Add logs dynamically as progress goes up
    const logInterval = 250
    let logIndex = 0
    
    const logTimer = setInterval(() => {
      if (logIndex < bootLogs.length) {
        setLogs(prev => [...prev, bootLogs[logIndex]])
        logIndex++
      } else {
        clearInterval(logTimer)
      }
    }, logInterval)

    return () => clearInterval(logTimer)
  }, [])

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#020205] scanlines font-mono p-6">
      {/* HUD Border Corner elements */}
      <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-blue-500/40"></div>
      <div className="absolute top-8 right-8 w-8 h-8 border-t border-r border-blue-500/40"></div>
      <div className="absolute bottom-8 left-8 w-8 h-8 border-b border-l border-blue-500/40"></div>
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-blue-500/40"></div>

      <div className="w-full max-w-lg glass-panel p-8 rounded-lg border border-blue-500/30 flex flex-col relative overflow-hidden scanner-effect">
        
        {/* Title */}
        <div className="mb-6 border-b border-blue-500/20 pb-4 text-center">
          <h1 className="text-xl sm:text-2xl font-black tracking-widest text-glow-blue text-blue-400 font-orbitron uppercase">
            Solaris Console
          </h1>
          <p className="text-[10px] text-slate-500 tracking-widest mt-1">
            NASA DEEP SPACE TELEMETRY FLIGHT MODULE
          </p>
        </div>

        {/* Console Log Outputs */}
        <div className="h-44 bg-slate-950/80 rounded border border-blue-900/40 p-4 mb-6 text-[10px] text-emerald-400 overflow-y-auto leading-relaxed flex flex-col gap-1 select-text">
          {logs.map((log, index) => (
            <div key={index} className="flex gap-2 items-start">
              <span className="text-emerald-600 font-bold shrink-0">SYS&gt;</span>
              <span className="font-mono">{log}</span>
            </div>
          ))}
          {progress < 100 && (
            <div className="animate-pulse text-blue-400 font-mono flex items-center gap-1 mt-1">
              <span>LOADING SYSTEM RESIDUES</span>
              <span className="dots-anim">...</span>
            </div>
          )}
        </div>

        {/* Circular Progress & Percentage */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-16 h-16 flex items-center justify-center mb-2">
            {/* Spinning background track */}
            <div className="absolute inset-0 rounded-full border-2 border-blue-500/10"></div>
            {/* Spinner segment */}
            <div className="absolute inset-0 rounded-full border-2 border-t-blue-500 border-r-purple-500 animate-spin"></div>
            <span className="text-sm font-bold text-slate-200">{progress}%</span>
          </div>
          <div className="w-full bg-slate-900/60 rounded-full h-1.5 border border-blue-500/20 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Enter Simulator CTA */}
        <button
          onClick={onEnter}
          disabled={!loaded}
          className={`w-full py-3.5 rounded font-orbitron text-xs font-bold tracking-widest uppercase transition-all duration-500 select-none cursor-pointer border
            ${loaded 
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-blue-400 border-glow-blue hover:from-blue-500 hover:to-purple-500 active:scale-98'
              : 'bg-slate-900/40 text-slate-600 border-slate-800/50 cursor-not-allowed'
            }`}
        >
          {loaded ? 'Engage Simulator' : 'Calibrating Systems'}
        </button>
      </div>
    </div>
  )
}
