import { useState, useRef, useEffect } from 'react'
import { X, Calendar, ArrowLeft, ArrowRight } from 'lucide-react'
import planetsData from '../data/planetsData.json'

export default function TimelineModal({ isOpen, onClose, audioControls }) {
  const dialogRef = useRef(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const timeline = planetsData.timeline

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal()
        setActiveIdx(0)
      }
    } else {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [isOpen])

  const handleNext = () => {
    if (activeIdx + 1 < timeline.length) {
      audioControls.playClick()
      setActiveIdx(prev => prev + 1)
    }
  }

  const handlePrev = () => {
    if (activeIdx > 0) {
      audioControls.playClick()
      setActiveIdx(prev => prev - 1)
    }
  }

  const handleClose = () => {
    audioControls.playClick()
    onClose()
  }

  const handleBackdropClick = (event) => {
    const dialog = dialogRef.current
    if (event.target === dialog) {
      handleClose()
    }
  }

  if (!isOpen) return null

  const activeEvent = timeline[activeIdx]

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      className="glass-panel border-glow-blue p-6 rounded-lg w-full max-w-2xl focus:outline-none"
    >
      <div className="flex flex-col relative select-none font-mono">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-500/20 pb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <h2 className="text-md sm:text-lg font-bold font-orbitron text-glow-blue text-blue-400 uppercase">
              Stellar History Timeline
            </h2>
          </div>
          <button 
            onClick={handleClose} 
            className="p-1 text-slate-500 hover:text-white rounded cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chronology slider nodes */}
        <div className="relative mt-6 flex justify-between items-center px-4">
          <div className="absolute left-4 right-4 h-0.5 bg-slate-900 z-0"></div>
          <div 
            className="absolute left-4 h-0.5 bg-blue-500 z-0 transition-all duration-300"
            style={{ width: `${(activeIdx / (timeline.length - 1)) * 90}%` }}
          ></div>
          
          {timeline.map((event, index) => {
            const isActive = index === activeIdx
            const isPassed = index < activeIdx

            return (
              <button
                key={index}
                onClick={() => {
                  audioControls.playClick()
                  setActiveIdx(index)
                }}
                className={`w-6 h-6 rounded-full border z-10 cursor-pointer flex items-center justify-center text-[9px] font-mono transition-all duration-300
                  ${isActive 
                    ? 'border-blue-400 bg-blue-900 text-blue-200 border-glow-blue scale-125' 
                    : isPassed 
                      ? 'border-blue-500/40 bg-slate-950 text-blue-400' 
                      : 'border-slate-800 bg-slate-950 text-slate-600'
                  }`}
              >
                {index + 1}
              </button>
            )
          })}
        </div>

        {/* Detailed Timeline Card Slide */}
        <div className="my-8 min-h-48 bg-slate-950/60 rounded border border-blue-900/25 p-5 relative overflow-hidden scanner-effect flex flex-col justify-between">
          <div className="space-y-4">
            {/* Timestamp Epoch */}
            <span className="text-[10px] text-blue-400 font-bold border border-blue-500/30 px-2 py-0.5 rounded-sm bg-blue-900/10 inline-block uppercase tracking-wider">
              {activeEvent.year}
            </span>
            
            {/* Title */}
            <h3 className="text-sm sm:text-md font-bold text-slate-200 font-orbitron uppercase tracking-wide">
              {activeEvent.title}
            </h3>

            {/* Description */}
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              {activeEvent.desc}
            </p>
          </div>

          {/* Navigation sliders */}
          <div className="flex justify-between items-center pt-6 border-t border-slate-900/60 mt-4 text-[10px]">
            <button
              disabled={activeIdx === 0}
              onClick={handlePrev}
              className={`flex items-center gap-1 cursor-pointer transition-colors
                ${activeIdx === 0 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white'}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              BACK
            </button>
            
            <span className="text-slate-500 font-mono text-[9px]">
              TRANSMISSION INDEX: {activeIdx + 1}/{timeline.length}
            </span>

            <button
              disabled={activeIdx === timeline.length - 1}
              onClick={handleNext}
              className={`flex items-center gap-1 cursor-pointer transition-colors
                ${activeIdx === timeline.length - 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white'}`}
            >
              FORWARD
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </dialog>
  )
}
