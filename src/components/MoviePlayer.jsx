import { useState, useRef, useEffect } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'

import Intro from '../chapters/Intro'
import Birth from '../chapters/Birth'
import Childhood from '../chapters/Childhood'
import Siblings from '../chapters/Siblings'
import GrowingUp from '../chapters/GrowingUp'
import Adulthood from '../chapters/Adulthood'
import Memories from '../chapters/Memories'
import Birthday from '../chapters/Birthday'
import Credits from '../chapters/Credits'

import '../styles/movie.css'

const chapters = [
  Intro,
  Birth,
  Childhood,
  Siblings,
  GrowingUp,
  Adulthood,
  Memories,
  Birthday,
  Credits,
]

const chapterNames = [
  'intro', 'birth', 'childhood', 'siblings', 'growing-up',
  'adulthood', 'memories', 'birthday', 'credits',
]

const chapterSFX = {
  1: ['morning-sparrows', 'hospital-crowd', 'newborn-cry', 'baby-laughing'],
  2: ['girls-giggling', 'children-playing'],
  3: ['newborn-cry', 'baby-laughing', 'girls-giggling', 'children-playing'],
  4: ['school-bell', 'school-ambience', 'tv-theme', 'playful-chime', 'bangles', 'fireworks', 'pencil-writing', 'page-turn', 'children-laughing'],
  5: ['temple-bell'],
  6: ['film-projector', 'page-turn', 'shutter'],
  7: ['birthday-chimes', 'birthday-cheer', 'children-laughing', 'shutter'],
  8: ['notification'],
}

export default function MoviePlayer() {
  const [currentChapter, setCurrentChapter] = useState(0)
  const [audioPanelOpen, setAudioPanelOpen] = useState(false)
  const [muted, setMuted] = useState(audioManager.muted)
  const [sfxVolume, setSfxVolume] = useState(audioManager.sfxVolume)
  const [musicVolume, setMusicVolume] = useState(audioManager.musicVolume)

  const transitionRef = useRef(null)
  const isTransitioning = useRef(false)

  const CurrentScene = chapters[currentChapter]

  useEffect(() => {
    audioManager.preloadSFX(chapterSFX[currentChapter + 1] || [])
  }, [currentChapter])

  const nextChapter = () => {
    if (
      isTransitioning.current ||
      currentChapter >= chapters.length - 1
    ) return

    isTransitioning.current = true
    const nextIndex = currentChapter + 1

    if (nextIndex === 6 || nextIndex === 7) {
      audioManager.playSFX('transition', {
        volume: 0.14, duration: 1.6, fadeIn: 180, fadeOut: 900,
        chapter: 'movie-transition',
      })
    }

    gsap.timeline({
      onComplete: () => {
        isTransitioning.current = false
      }
    })
      .to(transitionRef.current, {
        opacity: 1,
        duration: 1.2,
        ease: 'power2.inOut'
      })
      .call(() => {
        audioManager.stopChapter(chapterNames[currentChapter], { fadeOut: 650 })
        setCurrentChapter(prev => prev + 1)
      })
      .to(transitionRef.current, {
        opacity: 0,
        duration: 1.5,
        delay: 0.3,
        ease: 'power2.inOut'
      })
  }

  const restartMovie = () => {
    audioManager.stopAll()
    gsap.set(transitionRef.current, { opacity: 0 })
    isTransitioning.current = false
    setCurrentChapter(0)
  }

  const changeSFXVolume = event => {
    const value = Number(event.target.value)
    setSfxVolume(value)
    audioManager.setSFXVolume(value)
  }

  const changeMusicVolume = event => {
    const value = Number(event.target.value)
    setMusicVolume(value)
    audioManager.setMusicVolume(value)
  }

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    audioManager.setMuted(nextMuted)
  }

  return (
    <main className="movie-player">

      <CurrentScene
        key={currentChapter}
        onNext={nextChapter}
        onRestart={restartMovie}
      />

      <div
        ref={transitionRef}
        className="scene-transition"
      />

      <div className="movie-audio-controls">
        <button
          type="button"
          className="movie-audio-toggle"
          aria-label={muted ? 'Open audio controls, muted' : 'Open audio controls'}
          aria-expanded={audioPanelOpen}
          onClick={() => setAudioPanelOpen(open => !open)}
        >
          {muted ? '♪' : '♫'}
        </button>
        {audioPanelOpen && (
          <div className="movie-audio-panel">
            <h3>Sound</h3>
            <label htmlFor="movie-sfx-volume">
              <span>Sound effects</span><span>{Math.round(sfxVolume * 100)}%</span>
            </label>
            <input id="movie-sfx-volume" type="range" min="0" max="1" step="0.01" value={sfxVolume} onChange={changeSFXVolume} />
            <label htmlFor="movie-music-volume">
              <span>Music</span><span>{Math.round(musicVolume * 100)}%</span>
            </label>
            <input id="movie-music-volume" type="range" min="0" max="1" step="0.01" value={musicVolume} onChange={changeMusicVolume} />
            <button type="button" className="movie-mute-button" onClick={toggleMute} aria-pressed={muted}>
              {muted ? 'Unmute all audio' : 'Mute all audio'}
            </button>
          </div>
        )}
      </div>

    </main>
  )
}
