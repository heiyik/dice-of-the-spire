const MUTE_STORAGE_KEY = 'dice_spire_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = typeof window !== 'undefined' && window.localStorage?.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? '1' : '0');
      }
    } catch {
      // ignore
    }
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType, volume = 0.14, delay = 0, endFreq?: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  public diceRoll() {
    // Wooden clatter clicks
    [0, 0.055, 0.12, 0.19, 0.27].forEach((d, idx) => {
      this.tone(240 + idx * 45 + (idx % 2) * 80, 0.045, 'triangle', 0.12, d, 130);
    });
  }

  public diceSelect(selected: boolean) {
    this.tone(selected ? 520 : 390, 0.08, 'sine', 0.1, 0, selected ? 680 : 310);
  }

  public socketInstall() {
    this.tone(440, 0.12, 'triangle', 0.16, 0, 880);
    this.tone(660, 0.18, 'sine', 0.14, 0.07, 990);
  }

  public attackHit() {
    this.tone(170, 0.14, 'sawtooth', 0.16, 0, 55);
    this.tone(320, 0.09, 'square', 0.08, 0.02, 110);
  }

  public aoeBlast() {
    this.tone(200, 0.26, 'sawtooth', 0.16, 0, 48);
    this.tone(440, 0.22, 'triangle', 0.12, 0.04, 140);
  }

  public elementCrit() {
    this.tone(587, 0.1, 'sine', 0.13, 0);
    this.tone(880, 0.18, 'triangle', 0.14, 0.06, 1175);
  }

  public shieldGain() {
    this.tone(310, 0.15, 'triangle', 0.14, 0, 465);
  }

  public healChime() {
    this.tone(523, 0.15, 'sine', 0.12, 0);
    this.tone(659, 0.15, 'sine', 0.12, 0.08);
    this.tone(784, 0.25, 'sine', 0.12, 0.16);
  }

  public coinClink() {
    this.tone(1180, 0.08, 'sine', 0.1, 0);
    this.tone(1560, 0.14, 'sine', 0.1, 0.06);
  }

  public enemyHit() {
    this.tone(130, 0.16, 'sawtooth', 0.15, 0, 62);
  }

  public victoryFanfare() {
    this.tone(523, 0.14, 'triangle', 0.14, 0);
    this.tone(659, 0.14, 'triangle', 0.14, 0.11);
    this.tone(784, 0.16, 'triangle', 0.14, 0.22);
    this.tone(1046, 0.35, 'triangle', 0.16, 0.34);
  }

  public defeatTone() {
    this.tone(293, 0.22, 'sawtooth', 0.12, 0, 220);
    this.tone(220, 0.35, 'sawtooth', 0.12, 0.2, 130);
  }
}

export const soundEngine = new SoundEngine();
