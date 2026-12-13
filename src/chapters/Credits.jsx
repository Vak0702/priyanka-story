
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'
import '../styles/credits.css'

const base = import.meta.env.BASE_URL

const illustrations = [
  'assets/scenes/growing-up/raksha-bandhan.png',
  'assets/scenes/growing-up/diwali-celebration.png',
  'assets/scenes/growing-up/growing-up-together.png',
  'assets/scenes/adulthood/priyanka-sbi-po.png',
  'assets/scenes/adulthood/proud-parents.png',
  'assets/scenes/adulthood/priyanka-radha.png',
  'assets/scenes/birthday/four-siblings.png',
  'assets/scenes/birthday/family-portrait.png',
]

const credits = [
  {
    label: 'A LITTLE FILM ABOUT',
    name: 'Priyanka',
    description: 'Lovingly known as Moti.',
  },
  {
    label: 'STARRING',
    name: 'Priyanka',
    description: 'As herself, obviously.',
  },
  {
    label: 'THE SUPPORTING CAST',
    name: 'Manjusha',
    description: 'The eldest of the four.',
  },
  {
    name: 'Mayank',
    description: 'Partner in childhood chaos.',
  },
  {
    name: 'Virat',
    description: 'The youngest troublemaker.',
  },
  {
    label: 'THE PEOPLE WHO MADE IT ALL POSSIBLE',
    name: 'Mummy & Papa',
    description: 'The foundation of our little world.',
  },
  {
    label: 'WRITTEN BY',
    name: 'Life itself',
    description: 'Inspired by true events.',
  },
  {
    label: 'DIRECTED & DEVELOPED BY',
    name: 'Virat',
    description: 'Made with love, and a lot of code.',
  },
  {
    label: 'SPECIAL THANKS TO',
    name: 'Shri Radha Rani',
    description: 'For her endless blessings.',
  },
  {
    label: 'DEDICATED TO',
    name: 'Our Moti',
    description: 'For being exactly who you are.',
  },
]

export default function Credits({ onRestart }) {
  const sceneRef = useRef(null)
  const viewportRef = useRef(null)
  const rollRef = useRef(null)
  const timelineRef = useRef(null)

  const [photos, setPhotos] = useState([])
  const [photoIndex, setPhotoIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const [paused, setPaused] = useState(false)
  const [run, setRun] = useState(0)
  const [showNotification, setShowNotification] = useState(false)

  // Collect illustrations and real photographs
  useEffect(() => {
    const controller = new AbortController()

    async function loadPhotos() {
      let realPhotos = []

      try {
        const response = await fetch(
          `${base}assets/scenes/memories/manifest.json`,
          {
            signal: controller.signal,
            cache: 'no-store',
          }
        )

        if (response.ok) {
          const manifest = await response.json()

          realPhotos = Object.values(manifest)
            .flat()
            .filter(file => file.type === 'image')
            .map(file => file.src)
        }
      } catch (error) {
        if (error.name === 'AbortError') return
      }

      if (controller.signal.aborted) return

      // Select up to eight real photographs
      const selected = realPhotos.filter((_, i) =>
        i % Math.max(1, Math.ceil(realPhotos.length / 8)) === 0
      ).slice(0, 8)

      // Alternate between illustrations and real memories
      const combined = []

      illustrations.forEach((src, i) => {
        combined.push({
          src,
          real: false,
        })

        if (selected[i]) {
          combined.push({
            src: selected[i],
            real: true,
          })
        }
      })

      setPhotos(combined)
    }

    loadPhotos()

    return () => controller.abort()
  }, [])

  // Rolling movie credits
  useLayoutEffect(() => {
    if (!rollRef.current || !viewportRef.current) return

    const ctx = gsap.context(() => {
      const viewportHeight = viewportRef.current.clientHeight
      const rollHeight = rollRef.current.scrollHeight

      gsap.set(rollRef.current, {
        y: viewportHeight,
      })

      gsap.set('.credits-final', {
        autoAlpha: 0,
      })

      const tl = gsap.timeline({
        onComplete: () => setFinished(true),
      })

      timelineRef.current = tl

      tl.fromTo(
        '.credits-opening',
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 2 }
      )

      tl.to({}, { duration: 2 })

      tl.to('.credits-opening', {
        autoAlpha: 0,
        duration: 2,
      })

      tl.to(rollRef.current, {
        y: -rollHeight,
        duration: 80,
        ease: 'none',
      })

      tl.to('.credits-gallery', {
        autoAlpha: 0,
        duration: 2,
      })

      tl.to('.credits-final', {
        autoAlpha: 1,
        duration: 3,
      })

      tl.fromTo(
        '.credits-final > *',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 1.5,
          stagger: 0.7,
          ease: 'power2.out',
        }
      )
    }, sceneRef)

    return () => {
      ctx.revert()
      timelineRef.current = null
    }
  }, [run])

  // Automatically change photographs
  useEffect(() => {
    if (paused || finished || photos.length < 2) return

    const timer = setInterval(() => {
      setPhotoIndex(i => (i + 1) % photos.length)
    }, 6000)

    return () => clearInterval(timer)
  }, [photos, paused, finished, run])

  // Photograph entrance animation
  useLayoutEffect(() => {
    if (!photos.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.credits-photo',
        {
          opacity: 0,
          scale: 0.96,
          y: 15,
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 2,
          ease: 'sine.inOut',
        }
      )
    }, sceneRef)

    return () => ctx.revert()
  }, [photoIndex, photos, run])

  const togglePause = () => {
    if (paused) {
      timelineRef.current?.resume()
    } else {
      timelineRef.current?.pause()
    }

    setPaused(value => !value)
  }

  const skipCredits = () => {
    setPaused(false)
    timelineRef.current?.progress(1).pause()
    setFinished(true)
  }

  const replayCredits = () => {
    audioManager.setMusicGain(1, 0)
    audioManager.playMusic('gallan-goodiyaan.mp3', { loop: true, fadeIn: 500 })
    setShowNotification(false)
    setFinished(false)
    setPaused(false)
    setPhotoIndex(0)
    setRun(value => value + 1)
  }

  const restartMovie = () => {
    if (onRestart) {
      onRestart()
    } else {
      window.location.reload()
    }
  }

  // Surprise notification after the final screen animation
  useEffect(() => {
    if (!finished) return

    audioManager.setMusicGain(0, 3000)
    const timer = setTimeout(() => {
      audioManager.stopMusic()
      audioManager.setMusicGain(1, 0)
      audioManager.playSFX('notification', { volume: 0.85, chapter: 'credits' })
      setShowNotification(true)
    }, 4000)

    return () => clearTimeout(timer)
  }, [finished, run])

  const currentPhoto = photos[photoIndex]

  return (
    <section className="credits-chapter" ref={sceneRef}>

      {/* Opening title */}
      <div className="credits-opening">
        <span>EVERY STORY HAS AN ENDING</span>

        <h1>But not every journey.</h1>

        <p>And so, the credits roll...</p>
      </div>

      {/* Rolling credits */}
      <div
        className="credits-viewport"
        ref={viewportRef}
      >
        <div className="credits-roll" ref={rollRef}>

          <div className="credits-movie-title">
            <span>AN ORIGINAL FAMILY STORY</span>

            <h1>28 Years of Moti</h1>

            <p>Est. 9 January 1999</p>
          </div>

          {credits.map((credit, i) => (
            <div className="credits-entry" key={i}>

              {credit.label && (
                <span>{credit.label}</span>
              )}

              <h2>{credit.name}</h2>

              <p>{credit.description}</p>

            </div>
          ))}

          <div className="credits-entry">
            <span>IN CELEBRATION OF</span>

            <h2>28 Beautiful Years</h2>

            <p>And all the years yet to come.</p>
          </div>

          <div className="credits-entry">
            <span>MADE ESPECIALLY FOR YOU</span>

            <h2>9 January 2027</h2>
          </div>

        </div>
      </div>

      {/* Photographic gallery */}
      <div className="credits-gallery">
        {currentPhoto && (
          <div
            className={
              `credits-photo ${currentPhoto.real ? 'real-photo' : ''}`
            }
            key={`${run}-${photoIndex}`}
          >
            <img
              src={base + currentPhoto.src}
              alt="A memory from our journey"
              draggable="false"
              onError={event => {
                event.currentTarget.style.visibility = 'hidden'
              }}
            />

            {currentPhoto.real && (
              <p>A moment worth keeping.</p>
            )}
          </div>
        )}
      </div>

      {/* Golden particles */}
      <div className="credits-particles">
        {Array.from({ length: 30 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37.7) % 100}%`,
              top: `${(i * 23.9) % 100}%`,
              animationDelay: `-${i * 0.7}s`,
              animationDuration: `${6 + i % 8}s`,
            }}
          />
        ))}
      </div>

      {/* Final screen */}
      <div className="credits-final">
        <span>OUR STORY DOESN'T END HERE</span>

        <h1>The End?</h1>

        <p>
          Not quite.
        </p>

        <p>
          There's still a lifetime of memories to make.
        </p>

        <div className="credits-heart">♡</div>

        <h2>Happy Birthday, Moti.</h2>

        <small>With love, always.</small>

        <div className="credits-final-actions">
          <button
            onClick={restartMovie}
            disabled={!finished}
          >
            ↻ Watch again
          </button>

          <button
            onClick={replayCredits}
            disabled={!finished}
          >
            Replay credits
          </button>
        </div>
      </div>

      <div className="credits-vignette" />
      <div className="credits-grain" />

      {!finished && (
        <div className="credits-controls">
          <button onClick={togglePause}>
            {paused ? '▶ Resume' : 'Ⅱ Pause'}
          </button>

          <button onClick={skipCredits}>
            Skip credits →
          </button>
        </div>
      )}

      {showNotification && (
        <div className="credits-notification" role="status">
          <div className="credits-notification-header">
            <span className="notification-icon">💬</span>
            <span>WHATSAPP</span>
            <span className="notification-time">now</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setShowNotification(false)}
            >
              ×
            </button>
          </div>
          <strong>Virat</strong>
          <p>Jyada emotional hone ki jrurat nhi, Moti khi ki. 🤣</p>
        </div>
      )}

    </section>
  )
}
