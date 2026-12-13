import { useRef, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'

import '../styles/birth.css'
import '../styles/childhood.css'

const base = `${import.meta.env.BASE_URL}assets/scenes/childhood/`

const shots = [
  {
    image: 'welcome-home.png',
    duration: 7,
    scale: 1.12,
    x: 0,
    y: 0,
  },
  {
    image: 'sisters-cradle.png',
    duration: 6,
    scale: 1.13,
    x: -15,
    y: 0,
  },
  {
    image: 'priyanka-first-steps.png',
    duration: 7,
    scale: 1.12,
    x: 0,
    y: -10,
  },
  {
    image: 'sisters-playing.png',
    duration: 7,
    scale: 1.14,
    x: -20,
    y: 0,
  },
  {
    image: 'little-radha.png',
    duration: 9,
    scale: 1.15,
    x: -15,
    y: 0,
  },
  {
    image: 'sisters-running.png',
    duration: 7,
    scale: 1.10,
    x: -20,
    y: 0,
  },
  {
    image: 'family-evening.png',
    duration: 8,
    scale: 1.12,
    x: 0,
    y: 0,
  },
]

export default function Childhood({ onNext }) {
  const sceneRef = useRef(null)
  const timelineRef = useRef(null)
  const chapterMusic = useRef(null)

  const [ready, setReady] = useState(false)
  const [finished, setFinished] = useState(false)
  const [missing, setMissing] = useState([])

  // Background music management
  const startChapterMusic = () => {
    audioManager.setMusicGain(0.65, 0)
    chapterMusic.current = audioManager.playMusic('radha-gori-gori.mp3', {
      startAt: 0,
      fadeIn: 2500,
      loop: false,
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

  // Preload and validate all images
  useLayoutEffect(() => {
    let active = true

    Promise.all(
      shots.map(
        shot =>
          new Promise(resolve => {
            const img = new Image()

            img.onload = () => resolve(null)
            img.onerror = () => resolve(shot.image)

            img.src = base + shot.image
          })
      )
    ).then(results => {
      if (!active) return

      const failed = results.filter(Boolean)

      setMissing(failed)
      setReady(failed.length === 0)
    })

    return () => {
      active = false
    }
  }, [])

  // Cinematic animation
  useLayoutEffect(() => {
    if (!ready) return

    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray('.birth-frame')
      const images = gsap.utils.toArray('.birth-image')

      gsap.set(frames, { opacity: 0 })

      gsap.set('.childhood-heading', {
        autoAlpha: 0,
      })

      gsap.set('.birth-ending', {
        autoAlpha: 0,
      })

      gsap.set('.radha-petals', {
        opacity: 0,
      })

      const tl = gsap.timeline({
        onComplete: () => {
          audioManager.stopChapter('childhood')
          stopChapterMusic()
          setFinished(true)
        },
      })

      timelineRef.current = tl

      // Chapter introduction
      tl.to('.childhood-heading', {
        autoAlpha: 1,
        duration: 1.5,
      })
        .to({}, { duration: 2 })
        .to('.childhood-heading', {
          autoAlpha: 0,
          duration: 1.5,
        })

      let start = 5

      shots.forEach((shot, i) => {
        const fade = 1.2

        // ==========================================
        // CINEMATIC SOUND DESIGN
        // ==========================================

        const cues = {
          'welcome-home.png': [
            {
              name: 'baby-laughing',
              delay: 1.5,
              volume: 0.45,
              duration: 4,
              fadeIn: 700,
              fadeOut: 1200,
            },
          ],

          'sisters-cradle.png': [
            {
              name: 'girls-giggling',
              delay: 1,
              volume: 0.40,
              duration: 4,
              fadeIn: 500,
              fadeOut: 1000,
            },
          ],

          'priyanka-first-steps.png': [
            {
              name: 'baby-laughing',
              delay: 2,
              startAt: 4,
              volume: 0.65,
              duration: 4,
              fadeIn: 400,
              fadeOut: 1000,
            },
          ],

          'sisters-playing.png': [
            {
              name: 'girls-giggling',
              delay: 0.8,
              startAt: 5,
              volume: 0.70,
              duration: 5.5,
              fadeIn: 450,
              fadeOut: 1200,
            },
          ],

          'little-radha.png': [
            {
              name: 'temple-bell',
              delay: 0.5,
              volume: 0.40,
              duration: 8,
              fadeIn: 1200,
              fadeOut: 2000,
            },
          ],

          'sisters-running.png': [
            {
              name: 'children-playing',
              delay: 0,
              volume: 0.40,
              duration: 7,
              fadeIn: 800,
              fadeOut: 1500,
            },
            {
              name: 'children-laughing',
              delay: 1.5,
              volume: 0.60,
              duration: 5,
              fadeIn: 500,
              fadeOut: 1200,
            },
          ],
        }[shot.image] || []

        cues.forEach(cue => {
          tl.call(
            () => audioManager.playSFX(cue.name, {
              volume: cue.volume ?? 1,
              startAt: cue.startAt ?? 0,
              duration: cue.duration ?? null,
              fadeIn: cue.fadeIn ?? 0,
              fadeOut: cue.fadeOut ?? 0,
              chapter: 'childhood',
            }),
            [],
            start + (cue.delay ?? 0)
          )
        })

        // Reveal illustration
        tl.to(
          frames[i],
          {
            opacity: 1,
            duration: fade,
            ease: 'sine.inOut',
          },
          start
        )

        // Camera movement
        tl.fromTo(
          images[i],
          {
            scale: 1.03,
            x: 0,
            y: 0,
          },
          {
            scale: shot.scale,
            x: shot.x,
            y: shot.y,
            duration: shot.duration + fade,
            ease: 'sine.inOut',
          },
          start
        )

        // Hide previous illustration
        if (i > 0) {
          tl.set(
            frames[i - 1],
            { opacity: 0 },
            start + fade
          )
        }

        // Special petals during Radha scene
        if (shot.image === 'little-radha.png') {
          tl.to(
            '.radha-petals',
            {
              opacity: 1,
              duration: 2,
            },
            start
          )

          tl.to(
            '.radha-petals',
            {
              opacity: 0,
              duration: 2,
            },
            start + shot.duration - 2
          )
        }

        start += shot.duration
      })

      // Cinematic music cues (seconds on the chapter timeline)
      tl.call(startChapterMusic, [], 0.5)
      tl.call(() => changeMusicGain(0.40, 1500), [], 5)
      tl.call(() => changeMusicGain(0.35, 1200), [], 12)
      tl.call(() => changeMusicGain(0.50, 1500), [], 18)
      tl.call(() => changeMusicGain(0.35, 1000), [], 25)
      // Little Radha: musical highlight
      tl.call(() => changeMusicGain(1, 2500), [], 31)
      tl.call(() => changeMusicGain(0.45, 1500), [], 41)
      tl.call(() => changeMusicGain(0.75, 2000), [], 48)
      tl.call(() => changeMusicGain(0, 8500), [], start)

      // Fade final scene
      tl.to(
        frames[frames.length - 1],
        {
          opacity: 0,
          duration: 2,
        },
        start
      )

      // Closing title
      tl.to('.birth-ending', {
        autoAlpha: 1,
        duration: 1.5,
      })

      tl.fromTo(
        '.birth-ending-date',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 1.5,
        }
      )

      tl.fromTo(
        '.birth-ending-title',
        {
          opacity: 0,
          y: 15,
          filter: 'blur(8px)',
        },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 2,
        },
        '-=0.5'
      )

      tl.to({}, { duration: 2 })

    }, sceneRef)

    return () => {
      ctx.revert()
      audioManager.stopChapter('childhood')
      stopChapterMusic()
      timelineRef.current = null
    }
  }, [ready])

  const replay = () => {
    audioManager.stopChapter('childhood')
    stopChapterMusic()
    setFinished(false)
    timelineRef.current?.restart()
  }

  const continueChapter = () => {
    audioManager.stopChapter('childhood')
    stopChapterMusic()
    onNext?.()
  }

  return (
    <section
      className="birth childhood"
      ref={sceneRef}
    >

      {!ready && (
        <div className="birth-loading">

          {missing.length > 0 ? (
            <>
              <h3>Some illustrations are missing</h3>

              {missing.map(file => (
                <p key={file}>{file}</p>
              ))}

              <button
                className="childhood-reload"
                onClick={() => window.location.reload()}
              >
                Reload movie
              </button>
            </>
          ) : (
            <>
              <span />
              A memory is unfolding...
            </>
          )}

        </div>
      )}

      {/* Chapter title */}

      <div className="childhood-heading">

        <p>CHAPTER II</p>

        <h1>Two Little Sisters</h1>

        <small>1999 — 2003</small>

      </div>

      {/* Illustrations */}

      {shots.map((shot, i) => (
        <div
          className="birth-frame"
          key={shot.image}
          style={{ zIndex: i + 1 }}
        >
          <img
            className="birth-image"
            src={base + shot.image}
            alt=""
            draggable="false"
          />
        </div>
      ))}

      <div className="birth-vignette" />
      <div className="birth-grain" />

      {/* Golden particles */}

      <div className="birth-particles">
        {Array.from({ length: 25 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37.7) % 100}%`,
              top: `${(i * 19.3) % 100}%`,
              animationDelay: `${i % 8}s`,
              animationDuration: `${8 + i % 7}s`,
            }}
          />
        ))}
      </div>

      {/* Radha-inspired flower petals */}

      <div className="radha-petals">

        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="radha-petal"
            style={{
              left: `${(i * 17.3) % 100}%`,
              animationDelay: `${(i * 0.7) % 8}s`,
              animationDuration: `${7 + i % 5}s`,
              width: `${8 + i % 9}px`,
              height: `${12 + i % 8}px`,
            }}
          />
        ))}

      </div>

      <div className="birth-letterbox top" />
      <div className="birth-letterbox bottom" />

      {/* Ending title */}

      <div className="birth-ending">

        <p className="birth-ending-date">
          1999 — 2003
        </p>

        <h1 className="birth-ending-title">
          Their little world was about to grow.
        </h1>

        {finished && (
          <div className="birth-actions">

            <button onClick={replay}>
              ↻ Replay chapter
            </button>

            <button onClick={continueChapter}>
              Continue →
            </button>

          </div>
        )}

      </div>

    </section>
  )
}
