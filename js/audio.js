/**
 * Procedural Web Audio API sound & background music manager for Zoo Keeper.
 * Zero external audio files required.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = "sine", volume = 0.12, delay = 0) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(520, 0.06, "triangle", 0.09);
  }

  playPickup() {
    this._tone(440, 0.08, "sine", 0.11, 0);
    this._tone(660, 0.11, "sine", 0.11, 0.07);
  }

  playFeed() {
    this._tone(523.25, 0.09, "triangle", 0.12, 0);
    this._tone(659.25, 0.09, "triangle", 0.12, 0.08);
    this._tone(783.99, 0.14, "sine", 0.11, 0.16);
  }

  playClean() {
    this._tone(392, 0.07, "sine", 0.09, 0);
    this._tone(587.33, 0.1, "sine", 0.1, 0.06);
  }

  playWarning() {
    this._tone(220, 0.14, "sawtooth", 0.06, 0);
    this._tone(185, 0.18, "sawtooth", 0.06, 0.1);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.22, "triangle", 0.12, i * 0.11));
  }

  playLose() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this._tone(n, 0.25, "sine", 0.11, i * 0.14));
  }

  startMusic() {
    if (this.musicTimer) return;
    const melody = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const note = melody[this.musicStep % melody.length];
      this._tone(note, 0.32, "sine", 0.028);
      this.musicStep += 1;
    }, 520);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
