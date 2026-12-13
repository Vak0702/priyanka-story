
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'
import '../styles/birthday.css'

const base = `${import.meta.env.BASE_URL}assets/scenes/birthday/`

const scenes = [
  {
    type: 'intro',
    duration: 6000,
  },
  {
    type: 'image',
    image: 'birthday-room.png',
    duration: 7000,
    narration: 'And finally, we arrive at today...',
  },
  {
    type: 'image',
    image: 'birthday-surprise.png',
    duration: 8000,
    narration: "Today, it's all about you.",
  },
  {
    type: 'cake',
  },
  {
    type: 'image',
    image: 'birthday-cake.png',
    duration: 7000,
    narration: 'May all your wishes come true.',
  },
  {
    type: 'image',
    image: 'four-siblings.png',
    duration: 9000,
    narration: 'Older? Definitely. More mature? Debatable.',
  },
  {
    type: 'image',
    image: 'family-portrait.png',
    duration: 12000,
    narration: "No matter where life takes us, we'll always have each other.",
  },
  {
    type: 'ending',
  },
]

const confetti = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  left: `${(i * 37.73) % 100}%`,
  delay: `${(i % 15) * 0.09}s`,
  duration: `${3 + (i % 5) * 0.5}s`,
  color: [
    '#f5c675',
    '#ed91b0',
    '#fff0d5',
    '#c8a8eb',
    '#e9a27b',
  ][i % 5],
  rotation: `${360 + (i % 5) * 180}deg`,
  drift: `${((i * 53) % 240) - 120}px`,
}))

function BirthdayCake({ blown }) {
  return (
    <svg
      className="birthday-cake-svg"
      viewBox="0 0 500 380"
      role="img"
      aria-label="Pink birthday cake with animated candles"
    >
      <defs>
        <linearGradient id="bd-cake-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe0d1" />
          <stop offset="100%" stopColor="#d88da0" />
        </linearGradient>

        <linearGradient id="bd-cake-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7e8" />
          <stop offset="100%" stopColor="#f4c4ba" />
        </linearGradient>

        <linearGradient id="bd-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ff8a38" />
          <stop offset="55%" stopColor="#ffd064" />
          <stop offset="100%" stopColor="#fff9c7" />
        </linearGradient>

        <radialGradient id="bd-glow">
          <stop offset="0%" stopColor="#ffc86b" stopOpacity=".6" />
          <stop offset="100%" stopColor="#ffc86b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Candlelight */}
      {!blown && (
        <ellipse
          className="birthday-candle-glow"
          cx="250"
          cy="125"
          rx="230"
          ry="145"
          fill="url(#bd-glow)"
        />
      )}

      {/* Cake stand */}
      <ellipse cx="250" cy="340" rx="190" ry="18" fill="#b98b67" />
      <rect x="235" y="315" width="30" height="28" fill="#d7b18b" />
      <ellipse cx="250" cy="315" rx="195" ry="17" fill="#e8c8a4" />

      {/* Cake body */}
      <rect
        x="80"
        y="190"
        width="340"
        height="120"
        rx="15"
        fill="url(#bd-cake-body)"
      />

      <ellipse
        cx="250"
        cy="190"
        rx="170"
        ry="35"
        fill="url(#bd-cake-top)"
      />

      {/* Frosting */}
      <path
        d="M80 190
        Q100 238 122 201
        Q144 245 166 204
        Q188 242 210 208
        Q232 245 254 208
        Q276 245 298 206
        Q320 242 342 203
        Q364 238 386 199
        Q405 228 420 190"
        fill="#fff1e0"
      />

      {/* Decorative frosting pearls */}
      {Array.from({ length: 18 }, (_, i) => (
        <circle
          key={i}
          cx={94 + i * 18.3}
          cy={295 + (i % 2) * 3}
          r="7"
          fill="#ffe9da"
        />
      ))}

      {/* Flowers */}
      {[115, 160, 340, 385].map((x, i) => (
        <g key={i} transform={`translate(${x} ${187 - (i % 2) * 8})`}>
          {[0, 72, 144, 216, 288].map(angle => (
            <ellipse
              key={angle}
              cx="0"
              cy="-9"
              rx="7"
              ry="11"
              fill={i % 2 ? '#f9e3d7' : '#ed94ae'}
              transform={`rotate(${angle})`}
            />
          ))}
          <circle r="5" fill="#e5b464" />
        </g>
      ))}

      {/* Age topper */}
      <text
        x="250"
        y="176"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="75"
        fontWeight="bold"
        fill="#e9bd67"
        stroke="#b8893d"
        strokeWidth="1.2"
      >
        28
      </text>

      {/* Candles */}
      {[145, 195, 305, 355].map((x, i) => {
        const y = 105 + (i % 2) * 12

        return (
          <g key={i}>
            <rect
              x={x - 5}
              y={y}
              width="10"
              height="65"
              rx="3"
              fill={i % 2 ? '#d7b5e6' : '#f5c88d'}
            />

            <path
              d={`M${x - 5} ${y + 10}
              l10 7 m-10 8 l10 7 m-10 8 l10 7`}
              stroke="#fff4e8"
              strokeWidth="3"
              fill="none"
            />

            <line
              x1={x}
              y1={y - 8}
              x2={x}
              y2={y}
              stroke="#49352c"
              strokeWidth="2"
            />

            {!blown ? (
              <g
                className="birthday-flame"
                style={{
                  animationDelay: `${i * 0.15}s`,
                }}
              >
                <circle
                  cx={x}
                  cy={y - 22}
                  r="35"
                  fill="url(#bd-glow)"
                />

                <path
                  d={`M${x} ${y - 48}
                  Q${x - 24} ${y - 13} ${x} ${y - 8}
                  Q${x + 24} ${y - 13} ${x} ${y - 48}`}
                  fill="url(#bd-flame)"
                />

                <ellipse
                  cx={x}
                  cy={y - 16}
                  rx="5"
                  ry="9"
                  fill="#fff9d8"
                />
              </g>
            ) : (
              <path
                className="birthday-smoke"
                style={{
                  animationDelay: `${i * 0.12}s`,
                }}
                d={`M${x} ${y - 9}
                q-14 -15 0 -28
                t0 -28`}
                fill="none"
                stroke="#e5d7d4"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
          </g>
        )
      })}

      {/* Cake inscription */}
      <text
        x="250"
        y="270"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="35"
        fontStyle="italic"
        fill="#a14f68"
      >
        Moti ♡
      </text>
    </svg>
  )
}

export default function Birthday({ onNext }) {
  const sceneRef = useRef(null)
  const chapterMusic = useRef(null)
  const lastCueIndexRef = useRef(null)
  const candlesBlownRef = useRef(false)
  const [index, setIndex] = useState(0)
  const [blown, setBlown] = useState(false)
  const [ready, setReady] = useState(false)
  const [missing, setMissing] = useState([])

  const current = scenes[index]

  const stopAudio = () => {
    audioManager.stopChapter('birthday')
    if (chapterMusic.current && audioManager.music === chapterMusic.current) {
      audioManager.stopMusic()
      audioManager.setMusicGain(1, 0)
    }
    chapterMusic.current = null
  }

  useEffect(() => () => {
    stopAudio()
    lastCueIndexRef.current = null
  }, [])

  // Follow the actual scene, including the variable-length cake interaction.
  useEffect(() => {
    if (!ready || index === 0) return
    if (index === 1 && !chapterMusic.current) {
      audioManager.setMusicGain(0.35, 0)
      chapterMusic.current = audioManager.playMusic('gallan-goodiyaan.mp3', {
        startAt: 0, fadeIn: 2500, loop: true,
      })
    }
    if (!chapterMusic.current || audioManager.music !== chapterMusic.current) return
    const gains = { 2: 0.85, 3: blown ? 0.85 : 0.25, 4: 0.8, 5: 0.9, 6: 1, 7: 1 }
    if (index in gains) audioManager.setMusicGain(gains[index], 1200)
  }, [index, ready, blown])

  // Scene cues follow this chapter's slide state (rather than an unrelated
  // timer), and the ref prevents Strict Mode effect replay from duplicating it.
  useEffect(() => {
    if (!ready) return
    const cues = {
      0: ['birthday-chimes', 0.65, 5.5],
      2: ['birthday-cheer', 0.65, 4.2],
      5: ['children-laughing', 0.14, 3],
      6: ['shutter', 0.15, 0.8],
    }
    const cue = cues[index]
    if (!cue || lastCueIndexRef.current === index) return
    lastCueIndexRef.current = index
    audioManager.playSFX(cue[0], {
      volume: cue[1], duration: cue[2], fadeIn: 350, fadeOut: 900,
      chapter: 'birthday',
    })
  }, [index, ready])

  // Preload illustrations
  useEffect(() => {
    let active = true

    Promise.all(
      scenes
        .filter(scene => scene.image)
        .map(
          scene =>
            new Promise(resolve => {
              const img = new Image()

              img.onload = () => resolve(null)
              img.onerror = () => resolve(scene.image)

              img.src = base + scene.image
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

  // Cinematic animations
  useLayoutEffect(() => {
    if (!ready) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.birthday-slide',
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.5,
          ease: 'sine.inOut',
        }
      )

      if (current.type === 'image') {
        gsap.fromTo(
          '.birthday-scene-image',
          { scale: 1 },
          {
            scale: 1.09,
            duration: current.duration / 1000,
            ease: 'sine.inOut',
          }
        )

        gsap.fromTo(
          '.birthday-narration',
          { opacity: 0, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 1.8,
            delay: 1.5,
          }
        )
      } else {
        gsap.fromTo(
          '.birthday-copy > *',
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.3,
            ease: 'power2.out',
          }
        )
      }
    }, sceneRef)

    return () => ctx.revert()
  }, [index, ready, current])

  // Automatically advance cinematic scenes
  useEffect(() => {
    if (!ready || !current.duration) return

    const timer = setTimeout(() => {
      setIndex(i => Math.min(i + 1, scenes.length - 1))
    }, current.duration)

    return () => clearTimeout(timer)
  }, [current, ready])

  // Continue after blowing out the candles
  useEffect(() => {
    if (!blown || current.type !== 'cake') return

    const timer = setTimeout(() => {
      setIndex(i => i + 1)
    }, 5500)

    return () => clearTimeout(timer)
  }, [blown, current])

  const blowCandles = () => {
    if (candlesBlownRef.current) return
    candlesBlownRef.current = true
    setBlown(true)
    audioManager.playSFX('birthday-cheer', {
      volume: 0.85, duration: 5, fadeIn: 100, fadeOut: 1000,
      chapter: 'birthday',
    })
  }

  const continueChapter = () => {
    audioManager.stopChapter('birthday')
    // Transfer ownership without stopping the playing track.
    chapterMusic.current = null
    onNext?.()
  }

  const replay = () => {
    stopAudio()
    candlesBlownRef.current = false
    lastCueIndexRef.current = null
    setBlown(false)
    setIndex(0)
  }

  if (!ready) {
    return (
      <section className="birthday-chapter">
        <div className="birthday-loading">
          {missing.length ? (
            <>
              <h2>Missing birthday illustrations</h2>

              {missing.map(file => (
                <p key={file}>{file}</p>
              ))}

              <button onClick={() => window.location.reload()}>
                Reload movie
              </button>
            </>
          ) : (
            <p>Preparing a little surprise...</p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section
      className="birthday-chapter"
      ref={sceneRef}
    >
      <div className="birthday-slide" key={index}>

        {/* Chapter introduction */}
        {current.type === 'intro' && (
          <div className="birthday-copy">
            <span>CHAPTER VII</span>

            <h1>Happy Birthday, Moti!</h1>

            <p>9 January 2027</p>

            <small>28 years. Countless memories.</small>
          </div>
        )}

        {/* Cinematic illustrations */}
        {current.type === 'image' && (
          <>
            <img
              className="birthday-scene-image"
              src={base + current.image}
              alt=""
              draggable="false"
            />

            <div className="birthday-image-shade" />

            <p className="birthday-narration">
              {current.narration}
            </p>
          </>
        )}

        {/* Interactive birthday cake */}
        {current.type === 'cake' && (
          <div className="birthday-cake-scene">
            <div className="birthday-copy birthday-cake-heading">
              <span>9 JANUARY 2027</span>

              <h1>
                {blown
                  ? 'Happy Birthday, Moti!'
                  : 'Make a wish, Moti!'}
              </h1>
            </div>

            <BirthdayCake blown={blown} />

            <p className="birthday-wish-text">
              {blown
                ? 'May all your wishes come true.'
                : 'Close your eyes and make a wish...'}
            </p>

            {!blown && (
              <button
                className="birthday-button"
                onClick={blowCandles}
              >
                Blow out the candles ♡
              </button>
            )}

            {blown && (
              <div className="birthday-confetti">
                {confetti.map(piece => (
                  <i
                    key={piece.id}
                    style={{
                      left: piece.left,
                      background: piece.color,
                      animationDelay: piece.delay,
                      animationDuration: piece.duration,
                      '--rotation': piece.rotation,
                      '--drift': piece.drift,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Final birthday message */}
        {current.type === 'ending' && (
          <div className="birthday-copy birthday-ending">
            <span>9 JANUARY 2027</span>

            <h1>Happy Birthday, Moti!</h1>

            <div className="birthday-age">28</div>

            <p>
              From fighting over the TV remote to watching
              you achieve your dreams, growing up with you
              has been quite an adventure.
            </p>

            <p>
              May Radha Rani always bless you with happiness,
              good health, and everything your heart wishes for.
            </p>

            <p>
              And no matter how old you get,
              you're still Moti to us.
            </p>

            <small>
              With love, Manjusha, Mayank & Virat
            </small>

            <div className="birthday-actions">
              <button
                className="birthday-button"
                onClick={replay}
              >
                ↻ Replay celebration
              </button>

              <button
                className="birthday-button"
                onClick={continueChapter}
              >
                One last thing →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ambient golden particles */}
      <div className="birthday-particles">
        {Array.from({ length: 35 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37.7) % 100}%`,
              top: `${(i * 23.3) % 100}%`,
              animationDelay: `-${i * 0.4}s`,
              animationDuration: `${5 + i % 7}s`,
            }}
          />
        ))}
      </div>

      <div className="birthday-vignette" />
    </section>
  )
}
