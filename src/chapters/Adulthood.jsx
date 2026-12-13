import { useRef, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import '../styles/birth.css'
import '../styles/siblings.css'
import '../styles/adulthood.css'
import audioManager from '../utils/audioManager'

const base = `${import.meta.env.BASE_URL}assets/scenes/adulthood/`
const shots = [
  { image: 'priyanka-growing-up.png', duration: 8, narration: 'And the little girl began a journey of her own.' },
  { image: 'priyanka-devotion.png', duration: 9, narration: 'With faith in her heart...' },
  { image: 'priyanka-sbi-po.png', duration: 10, date: 'A Moment of Pride', narration: 'She turned her dreams into reality.' },
  { image: 'proud-parents.png', duration: 10, narration: 'And gave Mummy and Papa another reason to smile.' },
  { image: 'priyanka-radha.png', duration: 14, narration: "May Radha Rani's blessings always be with you.", divine: true },
]

export default function Adulthood({ onNext }) {
  const sceneRef = useRef(null)
  const timelineRef = useRef(null)
  const chapterMusic = useRef(null)
  const [ready, setReady] = useState(false)
  const [finished, setFinished] = useState(false)
  const [missing, setMissing] = useState([])

  const stopChapterMusic = () => {
    if (chapterMusic.current && audioManager.music === chapterMusic.current) {
      audioManager.stopMusic()
      audioManager.setMusicGain(1, 0)
    }
    chapterMusic.current = null
  }
  const startChapterMusic = () => {
    stopChapterMusic()
    audioManager.setMusicGain(0.5, 0)
    chapterMusic.current = audioManager.playMusic('aashayein.mp3', {
      startAt: 0, fadeIn: 2500, loop: false,
    })
  }
  const changeMusicGain = (gain, duration) => {
    if (chapterMusic.current && audioManager.music === chapterMusic.current) {
      audioManager.setMusicGain(gain, duration)
    }
  }
  const stopAudio = () => {
    audioManager.stopChapter('adulthood')
    stopChapterMusic()
  }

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

  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray('.birth-frame')
      const images = gsap.utils.toArray('.birth-image')
      gsap.set(frames, { opacity: 0 })
      gsap.set([
        '.siblings-heading', '.siblings-date', '.siblings-narration',
        '.birth-ending', '.divine-petals', '.divine-glow',
      ], { autoAlpha: 0 })
      const tl = gsap.timeline({ onComplete: () => {
        stopAudio()
        setFinished(true)
      } })
      timelineRef.current = tl
      tl.to('.siblings-heading', { autoAlpha: 1, duration: 1.5 })
        .to({}, { duration: 2 })
        .to('.siblings-heading', { autoAlpha: 0, duration: 1.5 })
      let start = 5
      shots.forEach((shot, i) => {
        const fade = 1.5
        // Temple bells accompany both devotional scenes.
        if (shot.divine || shot.image === 'priyanka-devotion.png') {
          tl.call(() => audioManager.playSFX('temple-bell', {
            volume: shot.divine ? 0.45 : 0.35,
            duration: shot.divine ? 7 : 6,
            fadeIn: 900, fadeOut: 1800, chapter: 'adulthood',
          }), [], start + 0.5)
        }
        tl.to(frames[i], { opacity: 1, duration: fade, ease: 'sine.inOut' }, start)
        tl.fromTo(images[i], { scale: 1.02, x: 0 }, {
          scale: shot.divine ? 1.09 : 1.12,
          x: shot.divine ? 0 : i % 2 === 0 ? -12 : 12,
          duration: shot.duration + fade, ease: 'sine.inOut',
        }, start)
        if (i > 0) tl.set(frames[i - 1], { opacity: 0 }, start + fade)
        const date = frames[i].querySelector('.siblings-date')
        const narration = frames[i].querySelector('.siblings-narration')
        if (date) {
          tl.to(date, { autoAlpha: 1, duration: 1.5 }, start + 1)
          tl.to(date, { autoAlpha: 0, duration: 1 }, start + 4)
        }
        if (narration) {
          tl.fromTo(narration, { autoAlpha: 0, y: 15 }, {
            autoAlpha: 1, y: 0, duration: 2,
          }, start + (shot.date ? 5 : 2))
          tl.to(narration, { autoAlpha: 0, duration: 1.5 }, start + shot.duration - 1.5)
        }
        if (shot.divine) {
          tl.to('.divine-petals', { autoAlpha: 1, duration: 3 }, start + 1)
          tl.to('.divine-glow', { autoAlpha: 1, duration: 4 }, start)
          tl.to(['.divine-petals', '.divine-glow'], {
            autoAlpha: 0, duration: 2.5,
          }, start + shot.duration - 1)
        }
        start += shot.duration
      })
      // One continuous soundtrack, with scene-specific relative gain.
      tl.call(startChapterMusic, [], 0.5)
      const musicCues = [
        [5, 0.65, 1500], [12, 0.4, 1000], [21, 1, 2000],
        [32, 0.85, 1500], [41, 0.45, 1500], [49, 1, 3000],
        [start, 0, 11000],
      ]
      musicCues.forEach(([time, gain, fade]) => {
        tl.call(() => changeMusicGain(gain, fade), [], time)
      })
      tl.to(frames[frames.length - 1], { opacity: 0, duration: 3 }, start)
      tl.to('.birth-ending', { autoAlpha: 1, duration: 2 })
      tl.fromTo('.birth-ending-title', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 2 })
      tl.fromTo('.siblings-ending-subtitle', { opacity: 0 }, { opacity: 1, duration: 2 })
      tl.to({}, { duration: 2 })
    }, sceneRef)
    return () => {
      ctx.revert()
      stopAudio()
      timelineRef.current = null
    }
  }, [ready])

  const replay = () => {
    stopAudio()
    setFinished(false)
    timelineRef.current?.restart()
  }
  const continueChapter = () => {
    stopAudio()
    onNext?.()
  }

  return (
    <section className="birth siblings adulthood" ref={sceneRef}>
      {!ready && (
        <div className="birth-loading">
          {missing.length > 0 ? (
            <>
              <h3>Missing illustrations</h3>
              {missing.map(file => <p key={file}>{file}</p>)}
              <button className="siblings-reload" onClick={() => window.location.reload()}>Reload movie</button>
            </>
          ) : (
            <><span />Remembering her journey...</>
          )}
        </div>
      )}
      <div className="siblings-heading">
        <p>CHAPTER V</p>
        <h1>The Woman She Became</h1>
        <small>A journey of faith and dreams</small>
      </div>
      {shots.map((shot, i) => (
        <div className="birth-frame" key={shot.image} style={{ zIndex: i + 1, opacity: 0 }}>
          <img className="birth-image" src={base + shot.image} alt="" draggable="false" />
          {shot.date && <div className="siblings-date"><h2>{shot.date}</h2></div>}
          {shot.narration && <div className="siblings-narration"><p>{shot.narration}</p></div>}
        </div>
      ))}
      <div className="divine-glow" />
      <div className="divine-petals">
        {Array.from({ length: 36 }, (_, i) => (
          <span className="divine-petal" key={i} style={{
            left: `${(i * 37.7) % 100}%`,
            animationDelay: `-${(i * 1.3) % 12}s`,
            animationDuration: `${8 + (i % 7)}s`,
            width: `${8 + (i % 6) * 2}px`,
            height: `${12 + (i % 6) * 2}px`,
            '--drift': `${i % 2 === 0 ? 90 : -90}px`,
          }} />
        ))}
      </div>
      <div className="birth-vignette" />
      <div className="birth-grain" />
      <div className="birth-letterbox top" />
      <div className="birth-letterbox bottom" />
      <div className="birth-ending">
        <p className="birth-ending-date">OUR MOTI</p>
        <h1 className="birth-ending-title">No matter how far you go...</h1>
        <p className="siblings-ending-subtitle">You'll always be our Moti.</p>
        {finished && <div className="birth-actions">
          <button onClick={replay}>↻ Replay chapter</button>
          <button onClick={continueChapter}>Continue →</button>
        </div>}
      </div>
    </section>
  )
}
