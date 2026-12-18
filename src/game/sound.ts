class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('level21_muted');
      if (saved === 'true') this.muted = true;
    } catch {
      // ignore storage restrictions
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem('level21_muted', String(muted));
    } catch {
      // ignore storage restrictions
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    gainPeak = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(): void {
    this.playTone(230, 520, 0.12, 'triangle', 0.08);
  }

  public playLadderStep(): void {
    this.playTone(180, 210, 0.045, 'square', 0.03);
  }

  public playLightHit(): void {
    this.playTone(620, 210, 0.18, 'sawtooth', 0.09);
    this.playTone(440, 170, 0.16, 'square', 0.06, 0.06);
  }

  public playLaserHit(): void {
    this.playTone(190, 95, 0.24, 'sawtooth', 0.11);
    this.playTone(380, 110, 0.2, 'square', 0.07, 0.03);
  }

  public playChaseAlert(): void {
    this.playTone(540, 760, 0.12, 'sawtooth', 0.08);
    this.playTone(540, 820, 0.14, 'sawtooth', 0.08, 0.14);
  }

  public playRushStart(): void {
    this.playTone(420, 660, 0.1, 'square', 0.07);
    this.playTone(660, 420, 0.12, 'square', 0.07, 0.11);
  }

  public playBarLocked(): void {
    this.playTone(165, 110, 0.11, 'square', 0.09);
  }

  public playBarHide(): void {
    this.playTone(390, 620, 0.1, 'triangle', 0.09);
    this.playTone(620, 840, 0.12, 'triangle', 0.08, 0.08);
  }

  public playHideCleared(): void {
    this.playTone(523.25, 659.25, 0.1, 'triangle', 0.08);
    this.playTone(659.25, 783.99, 0.14, 'triangle', 0.08, 0.09);
  }

  public playLadderReveal(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.14, 'triangle', 0.08, idx * 0.07);
    });
  }

  public playEndgame(): void {
    this.playTone(300, 55, 0.55, 'sawtooth', 0.12);
    this.playTone(180, 40, 0.65, 'square', 0.08, 0.08);
  }

  public playAlienLightHit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const masterGain = ctx.createGain();

    oscA.type = 'sine';
    oscB.type = 'triangle';
    oscA.frequency.setValueAtTime(740, now);
    oscA.frequency.exponentialRampToValueAtTime(260, now + 0.34);

    oscB.frequency.setValueAtTime(1110, now);
    oscB.frequency.exponentialRampToValueAtTime(490, now + 0.34);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(55, now);
    lfo.connect(lfoGain);
    lfoGain.connect(oscA.frequency);
    lfoGain.connect(oscB.frequency);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    oscA.connect(masterGain);
    oscB.connect(masterGain);
    masterGain.connect(ctx.destination);

    oscA.start(now);
    oscB.start(now);
    lfo.start(now);
    oscA.stop(now + 0.38);
    oscB.stop(now + 0.38);
    lfo.stop(now + 0.38);
  }

  public playDogBark(): void {
    this.playTone(340, 520, 0.07, 'sawtooth', 0.07);
    this.playTone(460, 220, 0.09, 'sawtooth', 0.07, 0.07);
  }

  public playBoxFall(): void {
    this.playTone(220, 95, 0.16, 'triangle', 0.1);
    this.playTone(130, 70, 0.18, 'square', 0.07, 0.08);
  }

  public playVictory(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      this.playTone(freq, freq, 0.24, 'triangle', 0.09, i * 0.09);
    });
  }
}

export const soundEngine = new ArcadeSoundEngine();
