import { useState, useRef, useEffect } from 'react'
import { X, Award, HelpCircle, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import planetsData from '../data/planetsData.json'

export default function QuizModal({ isOpen, onClose, audioControls }) {
  const dialogRef = useRef(null)
  
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [showSummary, setShowSummary] = useState(false)

  const questions = planetsData.quiz

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal()
        resetQuiz()
      }
    } else {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [isOpen])

  const resetQuiz = () => {
    setCurrentIdx(0)
    setSelectedOption(null)
    setIsAnswered(false)
    setScore(0)
    setShowSummary(false)
  }

  const handleOptionSelect = (option) => {
    if (isAnswered) return
    
    setSelectedOption(option)
    setIsAnswered(true)
    audioControls.playClick()
    
    const correct = questions[currentIdx].answer === option
    if (correct) {
      setScore(prev => prev + 1)
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#3b82f6', '#8b5cf6', '#10b981']
      })
    }
  }

  const handleNext = () => {
    audioControls.playClick()
    setSelectedOption(null)
    setIsAnswered(false)
    
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1)
    } else {
      setShowSummary(true)
      // Big confetti burst for completing!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 }
      })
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

  const currentQuestion = questions[currentIdx]

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      className="glass-panel border-glow-purple p-6 rounded-lg w-full max-w-lg focus:outline-none"
    >
      <div className="flex flex-col relative select-none font-mono">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-purple-400" />
            <h2 className="text-md sm:text-lg font-bold font-orbitron text-glow-purple text-purple-400 uppercase">
              Stellar Academy Quiz
            </h2>
          </div>
          <button 
            onClick={handleClose} 
            className="p-1 text-slate-500 hover:text-white rounded cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!showSummary ? (
          <div className="my-6 space-y-6">
            
            {/* Question Counter */}
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>QUESTION {currentIdx + 1} OF {questions.length}</span>
              <span>SCORE: {score}/{questions.length}</span>
            </div>

            {/* Question Text */}
            <p className="text-sm font-semibold text-slate-200 leading-relaxed font-sans">
              {currentQuestion.question}
            </p>

            {/* Options List */}
            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOption === option
                const isCorrect = currentQuestion.answer === option
                
                let optionStyle = 'border-slate-800 bg-slate-950/40 hover:bg-slate-900/60 text-slate-300'
                if (isAnswered) {
                  if (isCorrect) {
                    optionStyle = 'border-emerald-500 bg-emerald-950/30 text-emerald-400 border-glow-green font-bold'
                  } else if (isSelected) {
                    optionStyle = 'border-rose-500 bg-rose-950/30 text-rose-400 font-bold'
                  } else {
                    optionStyle = 'border-slate-900/60 bg-slate-950/10 text-slate-600 opacity-60'
                  }
                }

                return (
                  <button
                    key={index}
                    disabled={isAnswered}
                    onClick={() => handleOptionSelect(option)}
                    className={`w-full text-left p-3.5 rounded border text-xs transition-all duration-300 flex items-center justify-between cursor-pointer font-sans
                      ${optionStyle}`}
                  >
                    <span>{option}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {isAnswered && isSelected && !isCorrect && <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
                  </button>
                )
              })}
            </div>

            {/* Explanation box */}
            {isAnswered && (
              <div className="p-4 rounded border border-purple-500/10 bg-purple-950/10 text-[11px] text-purple-300 leading-relaxed animate-fadeIn font-sans">
                <span className="font-bold uppercase tracking-wider font-mono text-[9px] block mb-1">Observation Log:</span>
                {currentQuestion.explanation}
              </div>
            )}

            {/* Actions */}
            {isAnswered && (
              <button
                onClick={handleNext}
                className="w-full py-3 rounded bg-purple-600 text-white font-bold text-xs tracking-widest uppercase hover:bg-purple-500 transition-all flex items-center justify-center gap-2 cursor-pointer border border-purple-400 border-glow-purple font-mono active:scale-98"
              >
                <span>{currentIdx + 1 === questions.length ? 'Show Results' : 'Next Transmission'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

          </div>
        ) : (
          /* Summary Screen */
          <div className="my-8 flex flex-col items-center text-center space-y-6">
            
            <div className="w-20 h-20 rounded-full bg-purple-600/10 border-2 border-purple-500/40 flex items-center justify-center border-glow-purple">
              <Award className="w-10 h-10 text-purple-400" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold font-orbitron text-slate-200 uppercase">
                Evaluation Complete
              </h3>
              <p className="text-xs text-slate-400 max-w-xs font-sans">
                Your pilot profile was assessed regarding Solar System navigation metrics.
              </p>
            </div>

            <div className="p-4 px-8 rounded bg-slate-950/60 border border-slate-900 text-slate-200">
              <span className="text-[10px] text-slate-500 block mb-1">SCORE CARD</span>
              <span className="text-2xl font-black text-purple-400 text-glow-purple">{score} / {questions.length}</span>
            </div>

            <div className="flex gap-3 w-full">
              <button
                onClick={resetQuiz}
                className="flex-1 py-3 rounded border border-slate-800 bg-slate-950 hover:bg-slate-900/60 text-slate-400 text-xs font-bold uppercase cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-98"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Quiz
              </button>
              
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold uppercase cursor-pointer border border-purple-400 border-glow-purple transition-all active:scale-98"
              >
                Close Station
              </button>
            </div>

          </div>
        )}
        
      </div>
    </dialog>
  )
}
