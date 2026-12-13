
// Public assets are served from the site root (including GitHub Pages' base).
const base = `${import.meta.env.BASE_URL}assets/`
const sfxBase = `${base}sfx/`
const musicBase = `${base}music/`
const isDev = import.meta.env.DEV
const availableSFX = new Set([
  'baby-laughing', 'bangles', 'birthday-cheer', 'birthday-chimes',
  'children-laughing', 'children-playing', 'film-projector', 'fireworks',
  'girls-giggling', 'hospital-crowd', 'morning-sparrows', 'newborn-cry',
  'notification', 'page-turn', 'pencil-writing', 'playful-chime',
  'school-ambience', 'school-bell', 'shutter', 'temple-bell', 'transition',
  'tv-theme',
])

const clamp = value => Math.max(0, Math.min(1, value))

class AudioManager {
  constructor() {
    this.music = null
    this.musicTracks = new Set()
    this.musicFadeTimers = new Map()
    this.effects = new Set()
    this.effectData = new Map()
    this.preloadedSFX = new Map()
    this.chapterEffects = new Map()
    this.missingWarnings = new Set()

    this.musicVolume = 0.35
    this.musicGain = 1
    this.sfxVolume = 0.65

    this.muted = false
    this.unlocked = false
    this.unlockPromise = null
    this.fadeTimer = null
  }

  // ==========================================
  // UNLOCK BROWSER AUDIO
  // ==========================================

  unlock() {
    if (this.unlocked) return Promise.resolve(true)
    if (this.unlockPromise) return this.unlockPromise

    const audio = new Audio(`${base}sfx/transition.mp3`)
    audio.volume = 0
    audio.preload = 'auto'

    // Call play immediately in the Start button's click handler so it remains
    // inside the browser's user-activation window.
    this.unlockPromise = audio.play()
      .then(() => {
        audio.pause()
        audio.currentTime = 0
        this.unlocked = true
        if (isDev) console.info('[audio] Browser audio unlocked')
        return true
      })
      .catch(error => {
        if (isDev) console.warn('[audio] Browser audio unlock failed; will retry on a later interaction', {
          src: audio.currentSrc || audio.src,
          error,
        })
        return false
      })
      .finally(() => { this.unlockPromise = null })

    return this.unlockPromise
  }

  // ==========================================
  // PLAY SOUND EFFECT
  // ==========================================

  /** startAt/duration use seconds; fadeIn/fadeOut use milliseconds. */
  playSFX(name, options = {}) {
    if (!name) return

    // Support our previous playSFX(name, volume) syntax
    if (typeof options === 'number') {
      options = { volume: options }
    }

    const {
      volume = 1,
      startAt = 0,
      duration = null,
      fadeIn = 0,
      fadeOut = 0,
      loop = false,
      chapter = null,
    } = options

    // Extensionless names resolve to MP3; explicit extensions stay supported.
    const file = /\.[a-z0-9]+$/i.test(name)
      ? name
      : `${name}.mp3`

    const assetName = file.replace(/\.mp3$/i, '')
    if (!availableSFX.has(assetName)) {
      if (isDev && !this.missingWarnings.has(assetName)) {
        console.warn(`[audio] Skipping unavailable SFX: ${file}`)
        this.missingWarnings.add(assetName)
      }
      return null
    }

    const template = this.preloadedSFX.get(assetName)
    const audio = template
      ? template.cloneNode(true)
      : new Audio(`${sfxBase}${file}`)

    audio.preload = 'auto'
    audio.loop = loop
    audio.muted = this.muted

    const data = {
      volume,
      gain: fadeIn > 0 ? 0 : 1,
      timer: null,
      fadeTimer: null,
      fadeOutTimer: null,
      chapter,
    }

    this.effects.add(audio)
    this.effectData.set(audio, data)
    if (chapter) {
      const chapterSet = this.chapterEffects.get(chapter) || new Set()
      chapterSet.add(audio)
      this.chapterEffects.set(chapter, chapterSet)
    }

    this.updateEffectVolume(audio)

    audio.addEventListener('loadedmetadata', () => {
      if (isDev) console.info('[audio] SFX metadata loaded', {
        file,
        duration: audio.duration,
        volume: audio.volume,
      })
    }, { once: true })

    const cleanup = () => {
      this.stopSFX(audio)
    }

    audio.addEventListener('ended', cleanup, { once: true })
    audio.addEventListener('error', () => {
      const mediaError = audio.error
      if (isDev) console.error('[audio] SFX failed to load', {
        file,
        src: audio.currentSrc || audio.src,
        code: mediaError?.code,
        message: mediaError?.message,
      })
      cleanup()
    }, { once: true })

    const startPlayback = async () => {
      if (!this.effects.has(audio)) return

      try {
        if (startAt > 0) {
          const maxTime = Number.isFinite(audio.duration)
            ? Math.max(0, audio.duration - 0.01)
            : startAt

          audio.currentTime = Math.min(startAt, maxTime)
        }

        await audio.play()
        if (isDev) console.info('[audio] SFX playback started', {
          file,
          currentTime: audio.currentTime,
          volume: audio.volume,
          muted: audio.muted,
        })

        if (!this.effects.has(audio)) {
          audio.pause()
          return
        }

        if (fadeIn > 0) {
          this.fadeSFX(audio, 1, fadeIn)
        }

        const remaining = Number.isFinite(audio.duration)
          ? Math.max(0, audio.duration - audio.currentTime)
          : Infinity

        let playDuration = duration

        if (!loop) {
          playDuration = duration === null
            ? remaining
            : Math.min(duration, remaining)
        }

        if (
          playDuration !== null &&
          Number.isFinite(playDuration)
        ) {
          const totalMs = Math.max(0, playDuration * 1000)
          const fadeMs = Math.min(fadeOut, totalMs)

          if (fadeMs > 0) {
            data.fadeOutTimer = setTimeout(() => {
              this.fadeSFX(audio, 0, fadeMs)
            }, totalMs - fadeMs)
          }

          data.timer = setTimeout(() => {
            this.stopSFX(audio)
          }, totalMs)
        }

      } catch (error) {
        if (isDev) console.error('[audio] SFX playback rejected', {
          file,
          src: audio.currentSrc || audio.src,
          error,
        })
        cleanup()
      }
    }

    if (audio.readyState >= 1 || startAt === 0) {
      startPlayback()
    } else {
      audio.addEventListener(
        'loadedmetadata',
        startPlayback,
        { once: true }
      )
    }

    return audio
  }

  // ==========================================
  // UPDATE SOUND EFFECT VOLUME
  // ==========================================

  updateEffectVolume(audio) {
    const data = this.effectData.get(audio)

    if (!data) return

    audio.volume = clamp(
      this.sfxVolume * data.volume * data.gain
    )
  }

  // ==========================================
  // SMOOTH SOUND EFFECT FADING
  // ==========================================

  fadeSFX(audio, targetGain = 0, duration = 1000) {
    const data = this.effectData.get(audio)

    if (!data) return

    clearInterval(data.fadeTimer)

    targetGain = clamp(targetGain)

    if (duration <= 0) {
      data.gain = targetGain
      this.updateEffectVolume(audio)
      return
    }

    const initialGain = data.gain
    const start = performance.now()

    data.fadeTimer = setInterval(() => {
      const progress = Math.min(
        (performance.now() - start) / duration,
        1
      )

      data.gain =
        initialGain +
        (targetGain - initialGain) * progress

      this.updateEffectVolume(audio)

      if (progress >= 1) {
        clearInterval(data.fadeTimer)
        data.fadeTimer = null
      }
    }, 30)
  }

  // ==========================================
  // STOP INDIVIDUAL SOUND EFFECT
  // ==========================================

  stopSFX(audio) {
    if (!audio) return

    const data = this.effectData.get(audio)

    if (data) {
      clearTimeout(data.timer)
      clearTimeout(data.fadeOutTimer)
      clearInterval(data.fadeTimer)
    }

    this.effects.delete(audio)
    this.effectData.delete(audio)
    if (data?.chapter) {
      const chapterSet = this.chapterEffects.get(data.chapter)
      chapterSet?.delete(audio)
      if (!chapterSet?.size) this.chapterEffects.delete(data.chapter)
    }

    audio.pause()

    try {
      audio.currentTime = 0
    } catch {
      // Audio metadata may not be loaded yet
    }
  }

  // ==========================================
  // BACKGROUND MUSIC
  // ==========================================

  playMusic(file, options = {}) {
    if (!file) return

    const crossfade = Number(options.crossfade) || 0
    const outgoing = crossfade > 0 ? this.music : null
    if (!outgoing) this.stopMusic()

    const audio = new Audio(`${musicBase}${file}`)

    audio.loop = options.loop ?? true
    audio.volume = 0
    audio.muted = this.muted

    this.music = audio
    this.musicTracks.add(audio)

    const startPlayback = () => {
      if (this.music !== audio || audio.dataset.started === 'true') return
      audio.dataset.started = 'true'
      if (options.startAt > 0 && Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(options.startAt, Math.max(0, audio.duration - 0.01))
      }
      audio.play()
        .then(() => {
          if (this.music !== audio) return
          this.fadeMusic(
            this.musicVolume * this.musicGain,
            options.fadeIn ?? 2000,
            audio
          )
          if (outgoing && outgoing !== audio) {
            this.fadeMusic(0, crossfade, outgoing)
            setTimeout(() => {
              outgoing.pause()
              this.musicTracks.delete(outgoing)
              this.musicFadeTimers.delete(outgoing)
            }, crossfade)
          }
        })
        .catch(error => {
          if (isDev) console.warn('[audio] Music playback unavailable', {
            file, src: audio.currentSrc || audio.src, error,
          })
          this.musicTracks.delete(audio)
          if (this.music === audio) this.music = null
        })
    }

    audio.addEventListener('ended', () => {
      if (!audio.loop) {
        this.musicTracks.delete(audio)
        if (this.music === audio) this.music = null
      }
    }, { once: true })

    audio.addEventListener('error', () => {
      if (isDev) console.warn('[audio] Music asset could not be loaded', {
        file, src: audio.currentSrc || audio.src, code: audio.error?.code,
      })
      this.musicTracks.delete(audio)
      if (this.music === audio) this.music = outgoing || null
    }, { once: true })

    if (options.startAt > 0 && audio.readyState < 1) {
      audio.addEventListener('loadedmetadata', startPlayback, { once: true })
    } else {
      startPlayback()
    }

    return audio
  }

  crossfadeMusic(file, options = {}) {
    return this.playMusic(file, {
      ...options,
      crossfade: options.crossfade ?? options.fadeOut ?? 1500,
    })
  }

  // ==========================================
  // MUSIC FADING
  // ==========================================

  fadeMusic(targetVolume, duration = 1500, audio = this.music) {
    if (!audio) return

    clearInterval(this.musicFadeTimers.get(audio))
    const initialVolume = audio.volume
    const start = performance.now()

    targetVolume = clamp(targetVolume)

    if (duration <= 0) {
      audio.volume = targetVolume
      if (audio === this.music) this.fadeTimer = null
      return
    }

    const fadeTimer = setInterval(() => {
      const progress = Math.min(
        (performance.now() - start) / duration,
        1
      )

      audio.volume = clamp(
        initialVolume +
        (targetVolume - initialVolume) * progress
      )

      if (progress >= 1) {
        clearInterval(fadeTimer)
        this.musicFadeTimers.delete(audio)
        if (audio === this.music) this.fadeTimer = null
      }
    }, 30)
    this.musicFadeTimers.set(audio, fadeTimer)
    if (audio === this.music) this.fadeTimer = fadeTimer
  }

  // ==========================================
  // VOLUME CONTROLS
  // ==========================================
  setMusicGain(gain = 1, duration = 1000) {
    this.musicGain = clamp(gain)

    if (this.music) {
      this.fadeMusic(
        this.musicVolume * this.musicGain,
        duration
      )
    }
  }


  setMusicVolume(volume) {
    this.musicVolume = clamp(volume)

    if (this.music) {
      this.fadeMusic(
        this.musicVolume * this.musicGain,
        200
      )
    }
  }

  setSFXVolume(volume) {
    this.sfxVolume = clamp(volume)

    this.effects.forEach(audio => {
      this.updateEffectVolume(audio)
    })
  }

  // ==========================================
  // MUTE CONTROLS
  // ==========================================

  setMuted(muted) {
    this.muted = muted

    this.musicTracks.forEach(audio => { audio.muted = muted })

    this.effects.forEach(audio => {
      audio.muted = muted
    })
  }

  // ==========================================
  // STOP BACKGROUND MUSIC
  // ==========================================

  stopMusic() {
    this.musicFadeTimers.forEach(timer => clearInterval(timer))
    this.musicFadeTimers.clear()
    this.musicTracks.forEach(audio => {
      audio.pause()
      try { audio.currentTime = 0 } catch { /* Metadata may not be loaded */ }
    })
    this.musicTracks.clear()
    this.fadeTimer = null
    this.music = null
  }

  // ==========================================
  // STOP ALL SOUND EFFECTS
  // ==========================================

  stopEffects() {
    Array.from(this.effects).forEach(audio => {
      this.stopSFX(audio)
    })
  }

  preloadSFX(names = []) {
    names.forEach(name => {
      const assetName = name.replace(/\.mp3$/i, '')
      if (!availableSFX.has(assetName) || this.preloadedSFX.has(assetName)) return
      const template = new Audio(`${sfxBase}${assetName}.mp3`)
      template.preload = 'auto'
      template.load()
      this.preloadedSFX.set(assetName, template)
    })
  }

  stopChapter(chapter, { fadeOut = 0 } = {}) {
    const sounds = Array.from(this.chapterEffects.get(chapter) || [])
    sounds.forEach(audio => {
      if (fadeOut > 0) {
        this.fadeSFX(audio, 0, fadeOut)
        const data = this.effectData.get(audio)
        if (data) {
          clearTimeout(data.timer)
          clearTimeout(data.fadeOutTimer)
          data.timer = setTimeout(() => this.stopSFX(audio), fadeOut)
        }
      } else {
        this.stopSFX(audio)
      }
    })
  }

  stopAll() {
    this.stopMusic()
    this.stopEffects()
  }
}

const audioManager = new AudioManager()

export default audioManager
