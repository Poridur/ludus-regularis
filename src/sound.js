// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later

// Dezente, synthetisch erzeugte Klänge (keine Audiodateien nötig).
export class Sound {
  constructor(enabled) { this.enabled = enabled; this.ctx = null; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.idleLater(0);
    }
  }

  // Audio-Hardware nach kurzer Stille wieder schlafen legen (spart Akku auf dem iPad).
  idleLater(secs) {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.ctx && this.ctx.state === 'running' && this.ctx.suspend(), (secs + 1.5) * 1000);
  }

  tone(freq, { at = 0, dur = 0.12, type = 'sine', gain = 0.08, slide = 0 } = {}) {
    if (!this.enabled() || !this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.idleLater(at + dur);
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // Würfel klappern: kurze, unregelmäßige Holztöne
  rattle(n = 7) {
    for (let k = 0; k < n; k++) {
      const at = k * 0.055 + Math.random() * 0.03;
      this.tone(380 + Math.random() * 520, { at, dur: 0.035, type: 'triangle', gain: 0.035 });
    }
  }
  // Aufpralle aus der Würfel-Physik: Holz auf Brett dumpfer, Würfel gegen Würfel heller und kürzer
  knocks(hits) {
    if (!this.enabled() || !this.ctx || !hits.length) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.noise) {
      const len = Math.floor(this.ctx.sampleRate * 0.08);
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    let end = 0;
    for (const h of hits) {
      if (h.v < 4) continue;
      const k = Math.min(1, h.v / 30);
      const t = this.ctx.currentTime + 0.02 + h.t;
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      src.buffer = this.noise;
      f.type = 'bandpass';
      f.frequency.value = h.dice ? 3000 + Math.random() * 1500 : 1100 + Math.random() * 700;
      f.Q.value = h.dice ? 7 : 3.5;
      const dur = h.dice ? 0.03 : 0.05;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime((h.dice ? 0.5 : 0.7) * k * k + 0.001, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(this.ctx.destination);
      src.start(t); src.stop(t + dur + 0.01);
      // Körper des Bretts: kurzer tiefer Ton beim Aufschlag
      if (!h.dice && k > 0.3) this.tone(150 + Math.random() * 60, { at: 0.02 + h.t, dur: 0.06, type: 'sine', gain: 0.12 * k });
      end = Math.max(end, h.t + dur);
    }
    this.idleLater(end);
  }
  land() { this.tone(190, { dur: 0.08, type: 'triangle', gain: 0.09, slide: 0.8 }); }
  tick() { this.tone(1200, { dur: 0.02, gain: 0.015 }); }
  gain() { [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, { at: i * 0.07, dur: 0.5, gain: 0.045 })); }
  union() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, { at: i * 0.08, dur: 0.7, gain: 0.045 })); }
  miss() { this.tone(160, { dur: 0.12, type: 'triangle', gain: 0.05 }); }
  over() { [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, { at: i * 0.2, dur: 0.9, gain: 0.05 })); }
}
