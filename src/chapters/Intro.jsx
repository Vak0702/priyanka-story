import { useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import audioManager from '../utils/audioManager'

import '../styles/intro.css'

export default function Intro({ onNext }) {
  const introRef = useRef(null)

  const startStory = () => {
    // Start the unlock attempt directly from the user's click before changing
    // chapters; the click grants the browser permission for later SFX.
    audioManager.unlock()
    onNext?.()
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()

      tl.fromTo('.intro-eyebrow',
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 1.5 }
      )
      .fromTo('.intro-title',
        { opacity: 0, y: 30, filter: 'blur(12px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 2.5,
          ease: 'power2.out'
        },
        '-=0.5'
      )
      .fromTo('.intro-subtitle',
        { opacity: 0 },
        { opacity: 1, duration: 1.8 },
        '-=0.5'
      )
      .fromTo('.intro-date',
        { opacity: 0 },
        { opacity: 1, duration: 1.5 },
        '-=1'
      )
      .fromTo('.intro-button',
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 1.2 }
      )

    }, introRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="intro" ref={introRef}>

      <div className="intro-glow" />

      <div className="stars">
        {Array.from({ length: 80 }, (_, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${(i * 137.508) % 100}%`,
              top: `${(i * 73.17) % 100}%`,
              animationDelay: `${i % 7}s`,
              animationDuration: `${3 + i % 5}s`
            }}
          />
        ))}
      </div>

      <div className="intro-content">

        <p className="intro-eyebrow">
          A LITTLE FILM FOR SOMEONE SPECIAL
        </p>

        <h1 className="intro-title">
          The Story of
          <span>Gullu</span>
        </h1>

        <p className="intro-subtitle">
          Every life has a story. This one is yours.
        </p>

        <p className="intro-date">
          9 JANUARY 2027
        </p>

        <button
          className="intro-button"
          onClick={startStory}
        >
          <span>▷</span> Begin the journey
        </button>

      </div>

      <div className="intro-footer">
        A FILM MADE WITH LOVE
      </div>

    </section>
  )
}
