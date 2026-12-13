import { useRef, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'

import '../styles/birth.css'
import '../styles/siblings.css'
import audioManager from '../utils/audioManager'

const base = `${import.meta.env.BASE_URL}assets/scenes/growing-up/`

const shots = [
  { image: 'school-morning.png', duration: 7, date: '2007' },
  { image: 'walking-to-school.png', duration: 7 },
  { image: 'cartoon-afternoons.png', duration: 8, date: '2012' },
  { image: 'remote-control-fight.png', duration: 6 },
  { image: 'raksha-bandhan.png', duration: 9 },
  { image: 'diwali-celebration.png', duration: 8, date: '2013' },
  { image: 'homework-together.png', duration: 8, date: '2014', narration: 'The night before school reopened...' },
  { image: 'growing-up-together.png', duration: 10, date: '2015', narration: 'Somewhere between all the laughter and fights, we grew up.' },
]

// Each cue: name, volume, duration (s), delay (s), startAt (s), fadeIn (ms), fadeOut (ms).
const soundCues = {
  'school-morning.png': [['school-bell', 0.65, 5.5, 0.6, 0, 200, 1000]],
  'walking-to-school.png': [['school-ambience', 0.45, 7, 0, 0, 800, 1500]],
  'cartoon-afternoons.png': [['tv-theme', 0.90, 6.2, 0.8, 0, 250, 500]],
  'remote-control-fight.png': [['playful-chime', 0.55, 2.5, 1.4, 0, 100, 700]],
  'raksha-bandhan.png': [['bangles', 0.45, 4, 1.3, 0, 500, 1200]],
  'diwali-celebration.png': [['fireworks', 0.80, 6, 0.7, 0, 150, 1200]],
  'homework-together.png': [
    ['pencil-writing', 0.50, 6.5, 0.5, 0, 500, 1000],
    ['page-turn', 0.60, 1.4, 4.5, 0, 100, 400],
  ],
  'growing-up-together.png': [['children-laughing', 0.50, 6, 1.5, 0, 800, 2000]],
}

export default function GrowingUp({ onNext }) {
  const sceneRef = useRef(null)
  const timelineRef = useRef(null)
  const chapterMusic = useRef(null)
  const [ready, setReady] = useState(false)
  const [finished, setFinished] = useState(false)
  const [missing, setMissing] = useState([])

  const startChapterMusic = () => {
    audioManager.setMusicGain(0.7, 0)
    chapterMusic.current = audioManager.playMusic('ala-barfi.mp3', {
      startAt: 0, fadeIn: 2500, loop: false,
    })
  }

  const changeMusicGain = (gain, duration = 1000) => {
    if (chapterMusic.current && audioManager.music === chapterMusic.current) {
      audioManager.setMusicGain(gain, duration)
    }
  }

  const stopChapterMusic = () => {
    if (chapterMusic.current && audioManager.music === chapterMusic.current) {
      audioManager.stopMusic()
      audioManager.setMusicGain(1, 0)
    }
    chapterMusic.current = null
  }

  // Preload illustrations
  useLayoutEffect(() => {
    let active = true
    Promise.all(shots.map(shot => new Promise(resolve => {
      const img = new Image()
      img.onload = () => resolve(null)
      img.onerror = () => resolve(shot.image)
      img.src = base + shot.image
    }))).then(results => {
      if (!active) return
      const failed = results.filter(Boolean)
      setMissing(failed)
      setReady(failed.length === 0)
    })
    return () => { active = false }
  }, [])

  // Cinematic animation
  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray('.birth-frame')
      const images = gsap.utils.toArray('.birth-image')
      gsap.set(frames, { opacity: 0 })
      gsap.set([
        '.siblings-heading', '.siblings-date',
        '.siblings-narration', '.birth-ending',
      ], { autoAlpha: 0 })

      const tl = gsap.timeline({
        onComplete: () => {
          audioManager.stopChapter('growing-up')
          stopChapterMusic()
          setFinished(true)
        },
      })
      timelineRef.current = tl

      // Chapter title
      tl.to('.siblings-heading', { autoAlpha: 1, duration: 1.5 })
        .to({}, { duration: 2 })
        .to('.siblings-heading', { autoAlpha: 0, duration: 1.5 })

      let start = 5
      shots.forEach((shot, i) => {
        const fade = 1.2
        const cues = soundCues[shot.image] || []
        cues.forEach(([name, volume, duration, delay, startAt, fadeIn, fadeOut]) => {
          tl.call(() => audioManager.playSFX(name, {
            volume, duration, startAt, fadeIn, fadeOut, chapter: 'growing-up',
          }), [], start + delay)
        })

        tl.to(frames[i], {
          opacity: 1, duration: fade, ease: 'sine.inOut',
        }, start)

        tl.fromTo(images[i], { scale: 1.02, x: 0 }, {
          scale: 1.12,
          x: i % 2 === 0 ? -15 : 15,
          duration: shot.duration + fade,
          ease: 'sine.inOut',
        }, start)

        if (i > 0) {
          tl.set(frames[i - 1], { opacity: 0 }, start + fade)
        }

        const date = frames[i].querySelector('.siblings-date')
        const narration = frames[i].querySelector('.siblings-narration')
        if (date) {
          tl.to(date, { autoAlpha: 1, duration: 1.5 }, start + 1)
          tl.to(date, { autoAlpha: 0, duration: 1 }, start + 4)
        }
        if (narration) {
          tl.fromTo(narration, { autoAlpha: 0, y: 15 }, {
            autoAlpha: 1, y: 0, duration: 1.5,
          }, start + 2)
          tl.to(narration, { autoAlpha: 0, duration: 1 }, start + shot.duration - 1)
        }
        start += shot.duration
      })

      // Soundtrack cues (relative to the user's music volume).
      tl.call(startChapterMusic, [], 0.5)
      tl.call(() => changeMusicGain(0.40, 1000), [], 4.5)
      tl.call(() => changeMusicGain(0.65, 1500), [], 12)
      tl.call(() => changeMusicGain(0, 1000), [], 18.5)
      tl.call(() => changeMusicGain(0.85, 1500), [], 27)
      tl.call(() => changeMusicGain(0.55, 1200), [], 33)
      tl.call(() => changeMusicGain(0.45, 1000), [], 42)
      tl.call(() => changeMusicGain(0.65, 1200), [], 50)
      tl.call(() => changeMusicGain(1, 2000), [], 58)
      tl.call(() => changeMusicGain(0, 10000), [], start)

      // Closing transition
      tl.to(frames[frames.length - 1], { opacity: 0, duration: 2.5 }, start)
      tl.to('.birth-ending', { autoAlpha: 1, duration: 2 })
      tl.fromTo('.birth-ending-title', { opacity: 0, y: 20 }, {
        opacity: 1, y: 0, duration: 2,
      })
      tl.fromTo('.siblings-ending-subtitle', { opacity: 0 }, { opacity: 1, duration: 2 })
      tl.to({}, { duration: 2 })
    }, sceneRef)

    return () => {
      ctx.revert()
      stopChapterMusic()
      audioManager.stopChapter('growing-up')
      timelineRef.current = null
    }
  }, [ready])

  const replay = () => {
    stopChapterMusic()
    audioManager.stopChapter('growing-up')
    setFinished(false)
    timelineRef.current?.restart()
  }

  const continueChapter = () => {
    stopChapterMusic()
    audioManager.stopChapter('growing-up')
    onNext?.()
  }

  return (
    <section className="birth siblings" ref={sceneRef}>
      {!ready && (
        <div className="birth-loading">
          {missing.length > 0 ? (
            <>
              <h3>Missing illustrations</h3>
              {missing.map(file => <p key={file}>{file}</p>)}
              <button className="siblings-reload" onClick={() => window.location.reload()}>
                Reload movie
              </button>
            </>
          ) : (
            <>
              <span />
              Revisiting our childhood...
            </>
          )}
        </div>
      )}

      <div className="siblings-heading">
        <p>CHAPTER IV</p>
        <h1>Growing Up Together</h1>
        <small>2007 — 2015</small>
      </div>

      {shots.map((shot, i) => (
        <div className="birth-frame" key={shot.image} style={{ zIndex: i + 1, opacity: 0 }}>
          <img className="birth-image" src={base + shot.image} alt="" draggable="false" />
          {shot.date && (
            <div className="siblings-date"><h2>{shot.date}</h2></div>
          )}
          {shot.narration && (
            <div className="siblings-narration"><p>{shot.narration}</p></div>
          )}
        </div>
      ))}

      <div className="birth-vignette" />
      <div className="birth-grain" />
      <div className="birth-particles">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} style={{
            left: `${(i * 37.7) % 100}%`,
            top: `${(i * 19.3) % 100}%`,
            animationDelay: `${i % 8}s`,
            animationDuration: `${8 + i % 7}s`,
          }} />
        ))}
      </div>
      <div className="birth-letterbox top" />
      <div className="birth-letterbox bottom" />

      <div className="birth-ending">
        <p className="birth-ending-date">2007 — 2015</p>
        <h1 className="birth-ending-title">We didn't know we were making memories.</h1>
        <p className="siblings-ending-subtitle">We were just growing up together.</p>
        {finished && (
          <div className="birth-actions">
            <button onClick={replay}>↻ Replay chapter</button>
            <button onClick={continueChapter}>Continue →</button>
          </div>
        )}
      </div>
    </section>
  )
}
