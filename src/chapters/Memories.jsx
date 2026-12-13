
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'
import '../styles/memories.css'

const base = import.meta.env.BASE_URL

const categories = [
  {
    id: 'childhood',
    title: 'Once Upon a Time',
    subtitle: 'Where it all began...',
  },
  {
    id: 'siblings',
    title: 'Partners in Crime',
    subtitle: 'Four different personalities. One childhood.',
  },
  {
    id: 'family',
    title: 'Where Home Is',
    subtitle: 'The people who make everything worthwhile.',
  },
  {
    id: 'achievements',
    title: 'Look How Far You’ve Come',
    subtitle: 'Every little step meant something.',
  },
  {
    id: 'portraits',
    title: 'Through Our Eyes',
    subtitle: 'Simply being you.',
  },
  {
    id: 'funny',
    title: 'The Real Moti',
    subtitle: 'Some photographs deserve to be remembered forever.',
  },
  {
    id: 'videos',
    title: 'Memories in Motion',
    subtitle: 'Some moments never grow old.',
  },
]

export default function Memories({ onNext }) {
  const sceneRef = useRef(null)
  const mediaRef = useRef(null)
  const lastAudioCueRef = useRef('')

  const [slides, setSlides] = useState(null)
  const [index, setIndex] = useState(0)
  const [error, setError] = useState('')
  const musicRef = useRef(null)
  const currentTypeRef = useRef(null)
  const advancedRef = useRef(-1)
  const onNextRef = useRef(onNext)
  onNextRef.current = onNext

  // Load the automatically generated manifest
  useEffect(() => {
    const controller = new AbortController()

    async function loadMemories() {
      try {
        const response = await fetch(
          `${base}assets/scenes/memories/manifest.json`,
          {
            cache: 'no-store',
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error('Unable to load memories manifest')
        }

        const manifest = await response.json()

        const sequence = [
          {
            type: 'intro',
          },
        ]

        categories.forEach(category => {
          const files = manifest[category.id]

          if (!Array.isArray(files) || !files.length) {
            return
          }

          sequence.push({
            type: 'title',
            ...category,
          })

          files.forEach((file, i) => {
            sequence.push({
              ...file,
              category: category.id,
              number: i + 1,
              total: files.length,
            })
          })
        })

        sequence.push({
          type: 'ending',
        })

        setSlides(sequence)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      }
    }

    loadMemories()

    return () => controller.abort()
  }, [])

  const current = slides?.[index]
  currentTypeRef.current = current?.type

  const next = () => {
    if (advancedRef.current === index) return
    advancedRef.current = index
    audioManager.stopChapter('memories', { fadeOut: 180 })
    setIndex(i => Math.min(i + 1, slides.length - 1))
  }

  // Start the soundtrack only when the first photograph appears.
  const firstPhotoIndex = slides?.findIndex(slide => slide.type === 'image') ?? -1
  const musicStarted = firstPhotoIndex >= 0 && index >= firstPhotoIndex

  useEffect(() => {
    if (!musicStarted) return
    let active = true
    audioManager.setMusicGain(0.8, 0)
    const original = audioManager.playMusic('best-of-luck-nikki.mp3', {
      loop: false, fadeIn: 500,
    })
    musicRef.current = original

    // Switch only after the original song finishes naturally.
    const startInstrumental = () => {
      if (!active || currentTypeRef.current === 'ending') return
      if (audioManager.music && audioManager.music !== original) return
      audioManager.setMusicGain(currentTypeRef.current === 'video' ? 0.35 : 0.8, 0)
      musicRef.current = audioManager.playMusic('best-of-luck-nikki-instrumental.mp3', {
        loop: true, fadeIn: 350,
      })
    }
    original?.addEventListener('ended', startInstrumental, { once: true })
    original?.addEventListener('error', startInstrumental, { once: true })
    return () => {
      active = false
      original?.removeEventListener('ended', startInstrumental)
      original?.removeEventListener('error', startInstrumental)
      if (musicRef.current && audioManager.music === musicRef.current) {
        audioManager.stopMusic()
        audioManager.setMusicGain(1, 0)
      }
      musicRef.current = null
    }
  }, [musicStarted])

  useEffect(() => () => audioManager.stopChapter('memories'), [])

  useEffect(() => {
    if (!current || !musicRef.current || audioManager.music !== musicRef.current) return
    if (index === firstPhotoIndex) return
    audioManager.setMusicGain(current.type === 'ending' ? 0 : current.type === 'video' ? 0.35 : 0.8,
      current.type === 'ending' ? 6500 : 900)
  }, [current, index, firstPhotoIndex])

  // Cinematic entrance animations
  useLayoutEffect(() => {
    if (!current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.memories-slide',
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.2,
          ease: 'power2.out',
        }
      )

      if (current.type === 'image') {
        gsap.fromTo(
          '.memories-photo-frame',
          {
            opacity: 0,
            scale: 0.94,
            y: 30,
            rotation:
              current.category === 'siblings' ||
              current.category === 'funny'
                ? -4
                : 0,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotation: 0,
            duration: 1.5,
            ease: 'power3.out',
          }
        )

        gsap.fromTo(
          '.memories-background',
          { scale: 1 },
          {
            scale: 1.08,
            duration: 6,
            ease: 'none',
          }
        )
      }

      if (current.type === 'image') {
        gsap.fromTo('.memories-photo-frame img', { scale: 1 }, { scale: 1.035, duration: 5, ease: 'none' })
      }

      gsap.fromTo(
        '.memories-copy > *',
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.3,
          stagger: 0.5,
          delay: 0.4,
          ease: 'power2.out',
        }
      )
    }, sceneRef)

    return () => ctx.revert()
  }, [current])

  // Sparse album sounds: one projector cue, page turns at category cards,
  // and one shutter per category rather than one for every photograph.
  useEffect(() => {
    if (!current) return
    let cue = null
    if (current.type === 'intro') cue = ['film-projector', 0.16, 2.2]
    if (current.type === 'title' && current.id !== 'childhood') cue = ['page-turn', 0.12, 1.2]
    if (current.type === 'image' && current.number === 1) cue = ['shutter', 0.16, 0.7]
    if (!cue) return

    const cueKey = `${index}-${cue[0]}`
    if (lastAudioCueRef.current === cueKey) return
    const timer = setTimeout(() => {
      lastAudioCueRef.current = cueKey
      audioManager.playSFX(cue[0], {
        volume: cue[1], duration: cue[2], fadeIn: 120, fadeOut: 260,
        chapter: 'memories',
      })
    }, current.type === 'intro' ? 400 : 450)
    return () => clearTimeout(timer)
  }, [current, index])

  // Automatic playback, including the final handoff.
  useEffect(() => {
    if (!current || current.type === 'video') return
    const durations = { intro: 8500, title: 4000, image: current.category === 'funny' ? 3800 : 5000, ending: 7500 }
    const timer = setTimeout(() => {
      if (current.type === 'ending') onNextRef.current?.()
      else next()
    }, durations[current.type] || 5000)
    return () => clearTimeout(timer)
  }, [current, index, slides])

  useEffect(() => {
    if (current?.type !== 'video') return
    const video = mediaRef.current
    if (!video) return
    let active = true
    let watchdog
    const arm = () => {
      clearTimeout(watchdog)
      watchdog = setTimeout(() => { if (active) next() }, 15000)
    }
    arm()
    video.addEventListener('timeupdate', arm)
    video.play().catch(() => {
      if (!active) return
      video.muted = true
      video.play().catch(() => { if (active) next() })
    })
    return () => {
      active = false
      clearTimeout(watchdog)
      video.removeEventListener('timeupdate', arm)
      video.pause()
    }
  }, [current, index])

  if (error) {
    return (
      <section className="memories">
        <div className="memories-loading">
          <h2>Unable to load memories</h2>
          <p>{error}</p>

          <button onClick={() => window.location.reload()}>
            Try again
          </button>

          <button onClick={onNext}>
            Continue
          </button>
        </div>
      </section>
    )
  }

  if (!current) {
    return (
      <section className="memories">
        <div className="memories-loading">
          Opening the old photo album...
        </div>
      </section>
    )
  }

  return (
    <section
      ref={sceneRef}
      className={`memories memories--${current.category || 'default'}`}
    >
      <div
        className="memories-slide"
        key={`${index}`}
      >
        {/* Opening */}
        {current.type === 'intro' && (
          <div className="memories-copy memories-intro">
            <span>CHAPTER VI</span>

            <h1>Beyond the Animation</h1>

            <p>
              So far, you've seen your story
              through our imagination...
            </p>

            <p>
              But some memories are too beautiful
              to be recreated.
            </p>
          </div>
        )}

        {/* Category title */}
        {current.type === 'title' && (
          <div className="memories-copy">
            <span>THE REAL MEMORIES</span>

            <h1>{current.title}</h1>

            <p>{current.subtitle}</p>
          </div>
        )}

        {/* Photographs */}
        {current.type === 'image' && (
          <>
            <div
              className="memories-background"
              style={{
                backgroundImage:
                  `url("${base}${current.src}")`,
              }}
            />

            <div className="memories-photo-frame">
              <img
                src={base + current.src}
                alt="A cherished memory"
                draggable="false"
                onError={next}
              />

              <div className="memories-photo-caption">
                {current.category === 'funny'
                  ? 'Evidence that cannot be deleted.'
                  : 'A little piece of forever.'}
              </div>
            </div>

            <div className="memories-counter">
              {current.number} / {current.total}
            </div>
          </>
        )}

        {/* Real video clips */}
        {current.type === 'video' && (
          <div className="memories-video-frame">
            <video
              ref={mediaRef}
              src={base + current.src}
              autoPlay
              playsInline
              preload="metadata"
              onEnded={next}
              onError={next}
            />

            <span className="memories-recording">
              ● MEMORIES IN MOTION
            </span>
          </div>
        )}

        {/* Closing screen */}
        {current.type === 'ending' && (
          <div className="memories-copy memories-ending">
            <span>AND THE STORY CONTINUES...</span>

            <h1>So many memories.</h1>

            <p>And so many more yet to be made.</p>


          </div>
        )}
      </div>

      <div className="memories-vignette" />
      <div className="memories-grain" />

      {current.type !== 'ending' && (
        <>
          <div className="memories-progress">
            <div
              style={{
                width: `${(index / Math.max(1, slides.length - 1)) * 100}%`,
              }}
            />
          </div>
        </>
      )}
    </section>
  )
}
