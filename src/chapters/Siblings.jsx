import { useRef, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'

import '../styles/birth.css'
import '../styles/siblings.css'

const base = `${import.meta.env.BASE_URL}assets/scenes/siblings/`

const shots = [
  {
    image: 'mayank-born.png',
    duration: 8,
    scale: 1.12,
    x: 0,
    y: 0,
    date: '18 February 2003',
    location: 'GTB Hospital, Delhi',
  },
  {
    image: 'priyanka-mayank-first-touch.png',
    duration: 7,
    scale: 1.14,
    x: -10,
    y: 0,
  },
  {
    image: 'sisters-playing-with-mayank.png',
    duration: 7,
    scale: 1.12,
    x: 15,
    y: 0,
  },
  {
    image: 'mayank-growing-up.png',
    duration: 6,
    scale: 1.10,
    x: -15,
    y: 0,
  },
  {
    image: 'mayank-first-steps.png',
    duration: 7,
    scale: 1.13,
    x: -20,
    y: 0,
  },
  {
    image: 'virat-born.png',
    duration: 8,
    scale: 1.12,
    x: 0,
    y: 0,
    date: '7 February 2005',
    location: 'GTB Hospital, Delhi',
  },
  {
    image: 'priyanka-holding-virat.png',
    duration: 10,
    scale: 1.14,
    x: 0,
    y: -10,
    narration:
      'Before I even knew the world, I had a sister to hold my hand.',
  },
  {
    image: 'four-siblings-playing.png',
    duration: 8,
    scale: 1.12,
    x: -20,
    y: 0,
    date: '2007',
  },
  {
    image: 'family-of-six.png',
    duration: 9,
    scale: 1.10,
    x: 0,
    y: 0,
  },
]

export default function Siblings({ onNext }) {
  const sceneRef = useRef(null)
  const timelineRef = useRef(null)
  const chapterMusic = useRef(null)

  const [ready, setReady] = useState(false)
  const [finished, setFinished] = useState(false)
  const [missing, setMissing] = useState([])

  // Chapter soundtrack (gain is relative to the global music slider)
  const startChapterMusic = () => {
    audioManager.setMusicGain(0.65, 0)
    chapterMusic.current = audioManager.playMusic('abhi-kuch-dino-se.mp3', {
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

  // Preload all illustrations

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

  // Cinematic timeline

  useLayoutEffect(() => {
    if (!ready) return

    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray('.birth-frame')
      const images = gsap.utils.toArray('.birth-image')

      gsap.set(frames, { opacity: 0 })

      gsap.set(
        [
          '.siblings-heading',
          '.siblings-date',
          '.siblings-narration',
          '.birth-ending',
        ],
        { autoAlpha: 0 }
      )

      const tl = gsap.timeline({
        onComplete: () => {
          audioManager.stopChapter('siblings')
          stopChapterMusic()
          setFinished(true)
        },
      })

      timelineRef.current = tl

      // Chapter introduction

      tl.to('.siblings-heading', {
        autoAlpha: 1,
        duration: 1.5,
      })
        .to({}, { duration: 2 })
        .to('.siblings-heading', {
          autoAlpha: 0,
          duration: 1.5,
        })

      let start = 5

      shots.forEach((shot, i) => {
        const fade = 1.2

        // Scene-specific sound cues: [name, volume, duration, delay, startAt]
        const cues = {
          'mayank-born.png': [['newborn-cry', 0.60, 4, 0.7, 0]],
          'priyanka-mayank-first-touch.png': [['baby-laughing', 0.40, 4, 1.5, 0]],
          'sisters-playing-with-mayank.png': [['girls-giggling', 0.65, 5, 0.8, 0]],
          'mayank-growing-up.png': [['children-playing', 0.30, 5, 0.5, 10]],
          'mayank-first-steps.png': [['baby-laughing', 0.60, 4, 2, 4]],
          'virat-born.png': [['newborn-cry', 0.60, 3.5, 0.7, 0.5]],
          'priyanka-holding-virat.png': [['baby-laughing', 0.40, 4, 0.8, 1]],
          'four-siblings-playing.png': [
            ['children-playing', 0.45, 7, 0.3, 20],
            ['children-laughing', 0.65, 5, 1.5, 0],
          ],
        }[shot.image] || []

        cues.forEach(([name, volume, duration, delay, startAt]) => {
          tl.call(() => audioManager.playSFX(name, {
            volume, duration, startAt, fadeIn: 450, fadeOut: 1000,
            chapter: 'siblings',
          }), [], start + delay)
        })

        const date = frames[i].querySelector(
          '.siblings-date'
        )

        const narration = frames[i].querySelector(
          '.siblings-narration'
        )

        // Reveal scene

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

        // Hide previous scene

        if (i > 0) {
          tl.set(
            frames[i - 1],
            { opacity: 0 },
            start + fade
          )
        }

        // Animated dates

        if (date) {
          tl.fromTo(
            date,
            {
              autoAlpha: 0,
              y: 20,
            },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.5,
            },
            start + 1.5
          )

          tl.to(
            date,
            {
              autoAlpha: 0,
              duration: 1,
            },
            start + shot.duration - 1
          )
        }

        // Emotional narration

        if (narration) {
          tl.fromTo(
            narration,
            {
              autoAlpha: 0,
              y: 15,
              filter: 'blur(6px)',
            },
            {
              autoAlpha: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 2,
            },
            start + 2
          )

          tl.to(
            narration,
            {
              autoAlpha: 0,
              duration: 1.5,
            },
            start + shot.duration - 1.5
          )
        }

        start += shot.duration
      })

      // Cinematic music cues (seconds on the GSAP timeline)
      tl.call(startChapterMusic, [], 0.5)
      tl.call(() => changeMusicGain(0.25, 1000), [], 4.5)
      tl.call(() => changeMusicGain(0.45, 1200), [], 13)
      tl.call(() => changeMusicGain(0.50, 1200), [], 20)
      tl.call(() => changeMusicGain(0.75, 1800), [], 27)
      tl.call(() => changeMusicGain(0.55, 1000), [], 33)
      tl.call(() => changeMusicGain(0.25, 1000), [], 39.5)
      tl.call(() => changeMusicGain(0.65, 2000), [], 48)
      tl.call(() => changeMusicGain(0.85, 1800), [], 58)
      tl.call(() => changeMusicGain(1, 2000), [], 66)
      tl.call(() => changeMusicGain(0, 10000), [], start)

      // Fade final family portrait

      tl.to(
        frames[frames.length - 1],
        {
          opacity: 0,
          duration: 2.5,
        },
        start
      )

      // Closing screen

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
          duration: 1.2,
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

      tl.fromTo(
        '.siblings-ending-subtitle',
        {
          opacity: 0,
          y: 10,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.5,
        }
      )

      tl.to({}, { duration: 2 })
    }, sceneRef)

    return () => {
      ctx.revert()
      audioManager.stopChapter('siblings')
      stopChapterMusic()
      timelineRef.current = null
    }
  }, [ready])

  const replay = () => {
    audioManager.stopChapter('siblings')
    stopChapterMusic()
    setFinished(false)
    timelineRef.current?.restart()
  }

  const continueChapter = () => {
    audioManager.stopChapter('siblings')
    stopChapterMusic()
    onNext?.()
  }

  return (
    <section
      className="birth siblings"
      ref={sceneRef}
    >
      {/* Loading screen */}

      {!ready && (
        <div className="birth-loading">
          {missing.length > 0 ? (
            <>
              <h3>Some illustrations are missing</h3>

              {missing.map(file => (
                <p key={file}>{file}</p>
              ))}

              <button
                className="siblings-reload"
                onClick={() => window.location.reload()}
              >
                Reload movie
              </button>
            </>
          ) : (
            <>
              <span />
              More memories are unfolding...
            </>
          )}
        </div>
      )}

      {/* Chapter heading */}

      <div className="siblings-heading">
        <p>CHAPTER III</p>

        <h1>And Then There Were Four</h1>

        <small>2003 — 2007</small>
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

          {shot.date && (
            <div className="siblings-date">
              <h2>{shot.date}</h2>

              {shot.location && (
                <p>{shot.location}</p>
              )}
            </div>
          )}

          {shot.narration && (
            <div className="siblings-narration">
              <p>{shot.narration}</p>

              <small>— Virat</small>
            </div>
          )}
        </div>
      ))}

      {/* Cinematic effects */}

      <div className="birth-vignette" />

      <div className="birth-grain" />

      <div className="birth-particles">
        {Array.from({ length: 30 }, (_, i) => (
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

      <div className="birth-letterbox top" />

      <div className="birth-letterbox bottom" />

      {/* Closing screen */}

      <div className="birth-ending">
        <p className="birth-ending-date">
          2003 — 2007
        </p>

        <h1 className="birth-ending-title">
          Four siblings. One home.
        </h1>

        <p className="siblings-ending-subtitle">
          And a childhood full of memories.
        </p>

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
