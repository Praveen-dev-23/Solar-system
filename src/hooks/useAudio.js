import { useEffect, useRef, useState } from 'react'

let audioCtx = null
let masterGain = null
let lowOsc1 = null
let lowOsc2 = null
let filter = null
let lfo = null

export function useAudio() {
  const [isMuted, setIsMuted] = useState(true)
  
  const initAudio = () => {
    if (audioCtx) return
    
    try {
      // 1. Create Audio Context
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      audioCtx = new AudioContextClass()
      
      // 2. Create Master Gain Node
      masterGain = audioCtx.createGain()
      masterGain.gain.setValueAtTime(0, audioCtx.currentTime)
      masterGain.connect(audioCtx.destination)
      
      // 3. Create Low-pass Filter for cosmic rumble
      filter = audioCtx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(80, audioCtx.currentTime)
      filter.Q.setValueAtTime(2.0, audioCtx.currentTime)
      filter.connect(masterGain)
      
      // 4. Create Detuned Oscillators (Stereo rumble effect)
      lowOsc1 = audioCtx.createOscillator()
      lowOsc1.type = 'sawtooth'
      lowOsc1.frequency.setValueAtTime(55, audioCtx.currentTime) // A1
      
      lowOsc2 = audioCtx.createOscillator()
      lowOsc2.type = 'sine'
      lowOsc2.frequency.setValueAtTime(55.4, audioCtx.currentTime) // Slightly detuned
      
      // 5. Connect Oscillators to Filter
      lowOsc1.connect(filter)
      lowOsc2.connect(filter)
      
      // 6. Create LFO to modulate filter frequency (creates "pulsing" nebula effect)
      lfo = audioCtx.createOscillator()
      lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime) // Very slow pulse (12 seconds)
      
      const lfoGain = audioCtx.createGain()
      lfoGain.gain.setValueAtTime(30, audioCtx.currentTime) // Modulate cutoff by +-30Hz
      
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      
      // 7. Start generators
      lowOsc1.start(0)
      lowOsc2.start(0)
      lfo.start(0)
    } catch (e) {
      console.warn("Web Audio API is not supported in this browser:", e)
    }
  }

  const toggleMute = () => {
    initAudio()
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    
    if (isMuted) {
      // Unmuting: Fade in space ambience
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime)
      masterGain.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + 1.5)
      setIsMuted(false)
    } else {
      // Muting: Fade out space ambience
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime)
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5)
      setIsMuted(true)
    }
  }

  const playClick = () => {
    if (isMuted || !audioCtx) return
    try {
      const now = audioCtx.currentTime
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, now) // High-pitch click
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08)
      
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
      
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.08)
    } catch (e) {}
  }

  const playHover = () => {
    if (isMuted || !audioCtx) return
    try {
      const now = audioCtx.currentTime
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      
      osc.type = 'sine'
      osc.frequency.setValueAtTime(660, now) // Clean pop
      
      gain.gain.setValueAtTime(0.015, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
      
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.05)
    } catch (e) {}
  }

  const playZoom = (direction = 'in') => {
    if (isMuted || !audioCtx) return
    try {
      const now = audioCtx.currentTime
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      
      osc.type = 'triangle'
      
      if (direction === 'in') {
        osc.frequency.setValueAtTime(110, now) // Sweep up
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.6)
      } else {
        osc.frequency.setValueAtTime(440, now) // Sweep down
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.6)
      }
      
      gain.gain.setValueAtTime(0.07, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
      
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.6)
    } catch (e) {}
  }

  return {
    isMuted,
    toggleMute,
    playClick,
    playHover,
    playZoom
  }
}
