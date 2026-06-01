import { useRef, useEffect } from 'react'
import { X, Globe2, Sun as SunIcon, Moon, Thermometer, Orbit } from 'lucide-react'

export default function DetailPanel({ planet, onClose, audioControls }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (planet) {
      // Open modal dialog programmatically
      if (!dialog.open) {
        dialog.showModal()
        audioControls.playZoom('in')
      }
    } else {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [planet, audioControls])

  const handleClose = () => {
    audioControls.playZoom('out')
    onClose()
  }

  // Fallback light-dismiss backdrop click detection for Safari/older browsers
  const handleBackdropClick = (event) => {
    const dialog = dialogRef.current
    if (!dialog) return

    // If browser doesn't support declarative closedBy, do a manual click test
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      if (event.target !== dialog) return
      
      const rect = dialog.getBoundingClientRect()
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      )

      if (!isDialogContent) {
        handleClose()
      }
    }
  };

  if (!planet) return null

  // Determine theme colors based on planet highlights
  const isSingularity = planet.id === 'blackhole'
  const accentColor = planet.color || '#3b82f6'

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onCancel={handleClose}
      onClick={handleBackdropClick}
      closedby="any" // Declarative light-dismiss (supported by newer Chrome/Firefox)
      className={`planet-dialog h-full w-full max-w-sm sm:max-w-md bg-transparent focus:outline-none overflow-hidden m-0 ml-auto`}
    >
      <div className={`h-full flex flex-col justify-between p-6 overflow-y-auto relative scanner-effect select-none
        ${isSingularity ? 'glass-panel-purple border-l-purple-500/30' : 'glass-panel border-l-blue-500/30'}`}
      >
        
        {/* Top Header Controls */}
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">
              {isSingularity ? 'ANOMALOUS DATA LINK' : 'TELEMETRY REPORT'}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-orbitron uppercase tracking-wide" style={{ color: accentColor }}>
              {planet.name}
            </h2>
          </div>
          
          <button
            onClick={handleClose}
            className="p-2 rounded-full border border-slate-800 bg-slate-900/40 text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer select-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Planet Description & Stats */}
        <div className="flex-1 my-6 space-y-6">
          {/* Tagline */}
          <p className="text-xs sm:text-sm font-semibold italic text-slate-400 font-mono leading-relaxed">
            &ldquo;{planet.tagline || 'System Anomaly Detected'}&rdquo;
          </p>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed text-justify">
            {planet.description}
          </p>

          {/* Technical Specifications Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            
            {/* Spec 1: Diameter */}
            <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Globe2 className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono tracking-wider">DIAMETER</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-200">{planet.diameter}</span>
            </div>

            {/* Spec 2: Distance from Sun */}
            <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Orbit className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono tracking-wider">SOL DISTANCE</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-200">{planet.distanceFromSun}</span>
            </div>

            {/* Spec 3: Moons */}
            <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Moon className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono tracking-wider">SATELLITES</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-200">
                {planet.moons === 0 ? 'None' : `${planet.moons} Moons`}
              </span>
            </div>

            {/* Spec 4: Temperature */}
            <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Thermometer className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono tracking-wider">SURFACE TEMP</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-200">{planet.surfaceTemp}</span>
            </div>

          </div>

          {/* Educational Fun Trivia Facts */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-400 font-mono tracking-widest uppercase">
              Mission Log Observations:
            </h3>
            <ul className="space-y-2.5">
              {planet.funFacts?.map((fact, index) => (
                <li 
                  key={index}
                  className={`text-[11px] text-slate-300 leading-relaxed pl-3 border-l-2`}
                  style={{ borderColor: accentColor }}
                >
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800/60 pt-4 flex items-center justify-between text-[8px] text-slate-500 font-mono tracking-widest">
          <span>COORDINATES: {planet.orbitRadius ? `${planet.orbitRadius}.000 AU` : '0.000 (SOL CENTER)'}</span>
          <span>STATUS: STABLE</span>
        </div>
      </div>
    </dialog>
  )
}
