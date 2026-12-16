// Procedural WebAudio 1987 factory horror soundscape & tactile industrial foley
// Zero external MP3 dependencies — pure synthesized rain, fluorescent hum, overhead knocks,
// radio static bursts, heartbeat pulse, and eerie horror stingers.

class FactoryHorrorAudio {
  private ctx: AudioContext | null = null
  private muted = false
  private pulseTimer: number | null = null
  private droneNodes: { stop: () => void } | null = null
  private tension = 0

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (muted) {
      this.stopAmbience()
    } else {
      this.startAmbience()
    }
  }

  isMuted(): boolean {
    return this.muted
  }

  setTension(level: number) {
    this.tension = Math.max(0, Math.min(3, level))
  }

  startAmbience() {
    if (this.muted || typeof window === 'undefined') return
    const ctx = this.ctx
    if (ctx && ctx.state === 'running' && !this.droneNodes) {
      this.startFactoryDrone(ctx)
    }
    if (this.pulseTimer !== null) return
    this.pulseTimer = window.setInterval(() => {
      if (this.muted) return
      const active = this.ctx
      if (!active || active.state !== 'running') return
      if (!this.droneNodes) this.startFactoryDrone(active)
      if (this.tension >= 2) {
        this.playHeartbeat(this.tension >= 3 ? 0.14 : 0.08)
      }
    }, 1550)
  }

  private startFactoryDrone(ctx: AudioContext) {
    try {
      // Soft filtered night-rain noise + low 60Hz fluorescent ballast hum
      const bufferSize = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.03 * white) / 1.03
        lastOut = data[i]
      }
      const rain = ctx.createBufferSource()
      rain.buffer = buffer
      rain.loop = true

      const rainFilter = ctx.createBiquadFilter()
      rainFilter.type = 'bandpass'
      rainFilter.frequency.value = 680
      rainFilter.Q.value = 0.7

      const rainGain = ctx.createGain()
      rainGain.gain.value = 0.022

      const hum = ctx.createOscillator()
      hum.type = 'sawtooth'
      hum.frequency.value = 60
      const humFilter = ctx.createBiquadFilter()
      humFilter.type = 'lowpass'
      humFilter.frequency.value = 140
      const humGain = ctx.createGain()
      humGain.gain.value = 0.012

      rain.connect(rainFilter).connect(rainGain).connect(ctx.destination)
      hum.connect(humFilter).connect(humGain).connect(ctx.destination)
      rain.start()
      hum.start()

      this.droneNodes = {
        stop: () => {
          try {
            rain.stop()
            hum.stop()
          } catch {
            /* ignore */
          }
        },
      }
    } catch {
      /* ignore WebAudio limits */
    }
  }

  stopAmbience() {
    if (this.pulseTimer !== null) {
      window.clearInterval(this.pulseTimer)
      this.pulseTimer = null
    }
    if (this.droneNodes) {
      this.droneNodes.stop()
      this.droneNodes = null
    }
  }

  /** Three hollow damped wooden knocks echoing from the ceiling joists above */
  playCeilingKnock() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const delays = [0, 0.42, 0.9]
    delays.forEach((d, idx) => {
      const now = ctx.currentTime + d
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(118 - idx * 8, now)
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.24, now + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.25)
    })
  }

  /** Fluorescent ballast snap + uneasy dissonant low horror stinger */
  playHorrorStinger() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    ;[73.42, 77.78, 233.08].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i === 2 ? 'sawtooth' : 'sine'
      osc.frequency.setValueAtTime(freq, now)
      osc.frequency.linearRampToValueAtTime(freq * 0.94, now + 1.4)
      const filt = ctx.createBiquadFilter()
      filt.type = 'lowpass'
      filt.frequency.value = i === 2 ? 420 : 180
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(i === 2 ? 0.045 : 0.13, now + 0.06)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55)
      osc.connect(filt).connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 1.6)
    })
  }

  /** Crackling 1987 intercom static hiss followed by ceiling knocks */
  playRadioStaticKnock() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const len = Math.floor(ctx.sampleRate * 0.55)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (Math.random() > 0.12 ? 0.6 : 1)
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1650
    bp.Q.value = 1.4
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(0.09, now + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52)
    src.connect(bp).connect(g).connect(ctx.destination)
    src.start(now)
    window.setTimeout(() => this.playCeilingKnock(), 360)
  }

  /** Deep lub-dub heartbeat pulse for 3F / 4F claustrophobia */
  playHeartbeat(volume = 0.14) {
    const ctx = this.ensureContext()
    if (!ctx) return
    ;[0, 0.24].forEach((offset, idx) => {
      const now = ctx.currentTime + offset
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, now)
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.14)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(idx === 0 ? volume : volume * 0.72, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.2)
    })
  }

  playClick(pitch = 480) {
    const ctx = this.ensureContext()
    if (!ctx) return
    this.startAmbience()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(pitch, now)
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + 0.05)
    gain.gain.setValueAtTime(0.07, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.06)
  }

  playRatchet() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(310, now)
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.05)
    gain.gain.setValueAtTime(0.055, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.06)
  }

  playCelestaNote(freq: number, delaySec = 0) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + delaySec
    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const gain = ctx.createGain()
    const overGain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    overtone.type = 'triangle'
    overtone.frequency.setValueAtTime(freq * 2, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.13, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68)

    overGain.gain.setValueAtTime(0.035, now)
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)

    osc.connect(gain).connect(ctx.destination)
    overtone.connect(overGain).connect(ctx.destination)
    osc.start(now)
    overtone.start(now)
    osc.stop(now + 0.72)
    overtone.stop(now + 0.28)
  }

  playError() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(160, now)
    osc.frequency.linearRampToValueAtTime(112, now + 0.2)
    gain.gain.setValueAtTime(0.075, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.23)
  }

  playSolveChime() {
    // Low tense metallic lock release chord rather than cheerful arcade chime
    const notes = [329.63, 392.0, 493.88]
    notes.forEach((f, i) => this.playCelestaNote(f, i * 0.095))
  }

  playMidnightBell() {
    this.playHorrorStinger()
  }
}

export const sound = new FactoryHorrorAudio()
