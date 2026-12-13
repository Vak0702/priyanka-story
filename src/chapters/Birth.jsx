
import { useRef, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'

import audioManager from '../utils/audioManager'
import '../styles/birth.css'

const base = `${import.meta.env.BASE_URL}assets/scenes/birth/`

const shots = [
  {
    image: 'delhi-sunrise.png',
    duration: 5,
    scale: 1.12,
    x: 0,
    y: -10,

    sound: {
      name: 'morning-sparrows',
      delay: 0,
      volume: 0.65,
      duration: 5.8,
      fadeIn: 600,
      fadeOut: 1200,
    },
  },
  {
    image: 'delhi-morning-1999.png',
    duration: 5,
    scale: 1.15,
    x: 0,
    y: 0,

    sound: {
      name: 'hospital-crowd',
      delay: 0,
      volume: 0.45,
      duration: 5.8,
      fadeIn: 1000,
      fadeOut: 1200,
    },
  },
  {
    image: 'hospital-corridor.png',
    duration: 6,
    scale: 1.20,
    x: 0,
    y: 0,

    sound: {
      name: 'newborn-cry',
      delay: 0.5,
      volume: 0.65,
      duration: 4.5,
      fadeIn: 300,
      fadeOut: 700,
    },
  },
  {
    image: 'priyanka-born.png',
    duration: 8,
    scale: 1.12,
    x: -10,
    y: 0,
  },
  {
    image: 'manjusha-meets-priyanka.png',
    duration: 7,
    scale: 1.12,
    x: -15,
    y: 0,

    sound: {
      name: 'baby-laughing',
      delay: 0.5,
      volume: 0.75,
      duration: 7,
      fadeIn: 400,
      fadeOut: 1200,
    },
  },
  {
    image: 'first-touch.png',
    duration: 6,
    scale: 1.16,
    x: 0,
    y: 0,
  },
  {
    image: 'priyanka-sleeping.png',
    duration: 7,
    scale: 1.10,
    x: 0,
    y: 0,
  },
]

export default function Birth({ onNext }) {
  const birthRef = useRef(null)
  const timelineRef = useRef(null)

  const chapterSounds = useRef(new Set())
  const chapterMusic = useRef(null)

  const [finished, setFinished] = useState(false)
  const [ready, setReady] = useState(false)

  // ==========================================
  // BACKGROUND MUSIC
  // ==========================================

  const startChapterMusic = () => {
    audioManager.setMusicGain(0.4, 0)

    chapterMusic.current = audioManager.playMusic(
      'iktara.mp3',
      {
        startAt: 0,
        fadeIn: 2500,
        loop: false,
      }
    )
  }

  const changeMusicGain = (gain, duration = 1000) => {
    if (
      chapterMusic.current &&
      audioManager.music === chapterMusic.current
    ) {
      audioManager.setMusicGain(gain, duration)
    }
  }

  const stopChapterMusic = () => {
    if (
      chapterMusic.current &&
      audioManager.music === chapterMusic.current
    ) {
      audioManager.stopMusic()
      audioManager.setMusicGain(1, 0)
    }

    chapterMusic.current = null
  }

  // ==========================================
  // CHAPTER SOUND MANAGEMENT
  // ==========================================

  const playChapterSound = sound => {
    if (!sound) return

    const audio = audioManager.playSFX(sound.name, {
      volume: sound.volume ?? 1,
      startAt: sound.startAt ?? 0,
      duration: sound.duration ?? null,
      fadeIn: sound.fadeIn ?? 0,
      fadeOut: sound.fadeOut ?? 0,
      loop: sound.loop ?? false,
      chapter: 'birth',
    })

    if (audio) {
      chapterSounds.current.add(audio)
    }
  }

  const stopChapterSounds = () => {
    chapterSounds.current.forEach(audio => {
      audioManager.stopSFX(audio)
    })

    chapterSounds.current.clear()
  }

  // ==========================================
  // PRELOAD ALL ILLUSTRATIONS
  // ==========================================

  useLayoutEffect(() => {
    let active = true

    Promise.all(
      shots.map(shot => {
        return new Promise(resolve => {
          const img = new Image()

          img.onload = resolve

          img.onerror = () => {
            console.error('Missing image:', shot.image)
            resolve()
          }

          img.src = base + shot.image
        })
      })
    ).then(() => {
      if (active) setReady(true)
    })

    return () => {
      active = false
    }
  }, [])

  // ==========================================
  // CINEMATIC ANIMATION TIMELINE
  // ==========================================

  useLayoutEffect(() => {
    if (!ready) return

    const activeChapterSounds = chapterSounds.current

    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray('.birth-frame')
      const images = gsap.utils.toArray('.birth-image')

      gsap.set(frames, { opacity: 0 })

      gsap.set('.birth-ending', {
        opacity: 0,
        visibility: 'hidden',
      })

      const tl = gsap.timeline({
        onComplete: () => {
          stopChapterSounds()
          stopChapterMusic()
          setFinished(true)
        },
      })

      timelineRef.current = tl

      let start = 0

      shots.forEach((shot, i) => {
        const fade = 1.2

        // Reveal the current shot
        tl.to(
          frames[i],
          {
            opacity: 1,
            duration: fade,
            ease: 'sine.inOut',
          },
          start
        )

        // Play synchronized scene sound
        if (shot.sound) {
          tl.call(
            () => playChapterSound(shot.sound),
            [],
            start + (shot.sound.delay ?? 0)
          )
        }

        // Slowly move the camera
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

        // Hide the previous shot after crossfade
        if (i > 0) {
          tl.set(
            frames[i - 1],
            { opacity: 0 },
            start + fade
          )
        }

        start += shot.duration
      })

      // ==========================================
      // CINEMATIC MUSIC CUES
      // ==========================================

      // Delhi sunrise: let the sparrows play first
      tl.call(
        startChapterMusic,
        [],
        2
      )

      // Hospital corridor: make room for baby crying
      tl.call(
        () => changeMusicGain(0.2, 1000),
        [],
        9.5
      )

      // Priyanka is born: emotional musical rise
      tl.call(
        () => changeMusicGain(0.75, 2000),
        [],
        15.5
      )

      // Manjusha meets Priyanka: highlight laughter
      tl.call(
        () => changeMusicGain(0.4, 1200),
        [],
        23
      )

      // First touch: restore warmth
      tl.call(
        () => changeMusicGain(0.65, 1800),
        [],
        31.5
      )

      // Closing title: slowly fade the soundtrack
      tl.call(
        () => changeMusicGain(0, 6500),
        [],
        start
      )

      // ==========================================
      // CLOSING SEQUENCE
      // ==========================================

      // Fade the last illustration to black
      tl.to(
        frames[frames.length - 1],
        {
          opacity: 0,
          duration: 2,
          ease: 'sine.inOut',
        },
        start
      )

      // Closing title
      tl.set('.birth-ending', {
        visibility: 'visible',
        opacity: 1,
      })

      tl.fromTo(
        '.birth-ending-date',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 1.5 }
      )

      tl.fromTo(
        '.birth-ending-title',
        { opacity: 0, y: 15, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 2,
          ease: 'power2.out',
        },
        '-=0.5'
      )

      tl.to({}, { duration: 2 })

    }, birthRef)

    return () => {
      ctx.revert()

      audioManager.stopChapter('birth', {
        fadeOut: 250,
      })

      activeChapterSounds.clear()
      stopChapterMusic()

      timelineRef.current = null
    }
  }, [ready])

  // ==========================================
  // REPLAY AND CONTINUE
  // ==========================================

  const replay = () => {
    audioManager.stopChapter('birth')
    stopChapterSounds()
    stopChapterMusic()

    setFinished(false)
    timelineRef.current?.restart()
  }

  const continueChapter = () => {
    audioManager.stopChapter('birth')
    stopChapterSounds()
    stopChapterMusic()

    onNext?.()
  }

  return (
    <section className="birth" ref={birthRef}>

      {!ready && (
        <div className="birth-loading">
          <span />
          A memory is unfolding...
        </div>
      )}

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

      <div className="birth-letterbox top" />
      <div className="birth-letterbox bottom" />

      <div className="birth-ending">

        <p className="birth-ending-date">
          9 JANUARY 1999
        </p>

        <h1 className="birth-ending-title">
          And so, her story began.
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
