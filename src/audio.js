// Optional procedural WebAudio observatory soundscape (muted by default)

export class Soundscape {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.master = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.filter = null;
    this.tickTimer = 0;
  }

  toggle() {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(this.ctx.destination);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 260;
      this.filter.connect(this.master);

      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc1.frequency.value = 110;
      const g1 = this.ctx.createGain();
      g1.gain.value = 0.35;
      this.droneOsc1.connect(g1);
      g1.connect(this.filter);
      this.droneOsc1.start();

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.value = 164.81; // E3 subtle fifth
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.14;
      this.droneOsc2.connect(g2);
      g2.connect(this.filter);
      this.droneOsc2.start();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = true;
    this.master.gain.setTargetAtTime(0.08, this.ctx.currentTime, 0.35);
  }

  stop() {
    this.enabled = false;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  playChime(freq = 528, duration = 0.35, gainPeak = 0.09) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  update(dt, kind, mode, energyLevel) {
    if (!this.enabled || !this.ctx) return;
    const targetBase = kind === 1 ? 110 : 130.81; // A2 vs C3
    const modeShift = mode === 'dream' ? 1.0 : 0.94;
    this.droneOsc1.frequency.setTargetAtTime(targetBase * modeShift, this.ctx.currentTime, 0.4);
    this.droneOsc2.frequency.setTargetAtTime(targetBase * 1.5 * modeShift, this.ctx.currentTime, 0.4);
    this.filter.frequency.setTargetAtTime(200 + Math.min(1, energyLevel) * 280, this.ctx.currentTime, 0.3);

    // Subtle escapement / molecular pulse tick
    this.tickTimer += dt * (0.4 + Math.min(2.2, energyLevel * 1.4));
    if (this.tickTimer > 1.15 && energyLevel > 0.12) {
      this.tickTimer = 0;
      this.playChime(kind === 1 ? 660 : 880, 0.09, 0.025);
    }
  }
}
