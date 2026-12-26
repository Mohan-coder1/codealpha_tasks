import { storage } from './storage.js';

export class AudioVisualizer {
  constructor(audioEngine) {
    this.audioEngine = audioEngine;
    this.canvas = document.getElementById('visualizer-canvas');
    this.ctx = this.canvas?.getContext('2d') || null;
    this.mode = storage.getState().visualizerMode || 'spectrum';

    this.bassBar = document.getElementById('meter-bass');
    this.midBar = document.getElementById('meter-mid');
    this.trebleBar = document.getElementById('meter-treble');
    this.bassVal = document.getElementById('meter-bass-val');
    this.midVal = document.getElementById('meter-mid-val');
    this.trebleVal = document.getElementById('meter-treble-val');

    this.width = 600;
    this.height = 315;
    this.peakCaps = new Float32Array(56);
    this.particles = Array.from({ length: 28 }, (_, idx) => ({
      x: (idx * 0.6180339) % 1,
      y: ((idx * 0.381966) % 1),
      size: 1.2 + (idx % 3) * 0.7,
      speed: 0.0005 + (idx % 5) * 0.00025
    }));

    this.smoothBass = 0;
    this.smoothMid = 0;
    this.smoothTreble = 0;
    this.rafId = null;

    this._initModes();
    this._setupResize();
    this.start();
  }

  _initModes() {
    const buttons = document.querySelectorAll('[data-vis-mode]');
    buttons.forEach((btn) => {
      const active = btn.dataset.visMode === this.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));

      btn.addEventListener('click', () => {
        this.setMode(btn.dataset.visMode);
      });
    });
  }

  setMode(mode) {
    this.mode = mode;
    storage.setPreference('visualizerMode', mode);
    document.querySelectorAll('[data-vis-mode]').forEach((btn) => {
      const active = btn.dataset.visMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  _setupResize() {
    if (!this.canvas) return;
    const resize = () => {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }
  }

  start() {
    if (this.rafId) return;
    const render = (time) => {
      this._drawFrame(time * 0.001);
      this.rafId = requestAnimationFrame(render);
    };
    this.rafId = requestAnimationFrame(render);
  }

  _getPalette() {
    const style = getComputedStyle(document.documentElement);
    return {
      a: style.getPropertyValue('--track-glow-a').trim() || '#8B5CF6',
      b: style.getPropertyValue('--track-glow-b').trim() || '#55D6FF'
    };
  }

  _drawFrame(t) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const { a, b } = this._getPalette();

    const freq = this.audioEngine.getFrequencyData();
    const wave = this.audioEngine.getTimeDomainData();
    const energy = this.audioEngine.getBandEnergy();
    const isPlaying = this.audioEngine.isPlaying;

    // Smooth energy decay so bars/telemetry never jump awkwardly or fake output
    const lerp = isPlaying ? 0.24 : 0.12;
    this.smoothBass += (energy.bass - this.smoothBass) * lerp;
    this.smoothMid += (energy.mid - this.smoothMid) * lerp;
    this.smoothTreble += (energy.treble - this.smoothTreble) * lerp;

    this._updateTelemetry(this.smoothBass, this.smoothMid, this.smoothTreble);

    ctx.clearRect(0, 0, w, h);

    // Subtle bass-reactive ambient bloom in center
    const bloomRadius = Math.max(w, h) * (0.35 + this.smoothBass * 0.28);
    const bloom = ctx.createRadialGradient(w * 0.5, h * 0.52, 8, w * 0.5, h * 0.52, bloomRadius);
    bloom.addColorStop(0, `rgba(139, 92, 246, ${(0.08 + this.smoothBass * 0.28).toFixed(3)})`);
    bloom.addColorStop(0.55, `rgba(85, 214, 255, ${(0.04 + this.smoothTreble * 0.18).toFixed(3)})`);
    bloom.addColorStop(1, 'rgba(8, 8, 13, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);

    this._drawAmbientParticles(ctx, w, h, t);

    if (this.mode === 'spectrum') {
      this._drawSpectrum(ctx, w, h, freq, wave, a, b, isPlaying);
    } else if (this.mode === 'waveform') {
      this._drawWaveform(ctx, w, h, wave, a, b, isPlaying);
    } else {
      this._drawOrbital(ctx, w, h, freq, wave, a, b, t, isPlaying);
    }
  }

  _updateTelemetry(bass, mid, treble) {
    const pct = (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`;
    if (this.bassBar) this.bassBar.style.width = pct(bass);
    if (this.midBar) this.midBar.style.width = pct(mid);
    if (this.trebleBar) this.trebleBar.style.width = pct(treble);
    if (this.bassVal) this.bassVal.textContent = pct(bass);
    if (this.midVal) this.midVal.textContent = pct(mid);
    if (this.trebleVal) this.trebleVal.textContent = pct(treble);
  }

  _drawAmbientParticles(ctx, w, h, t) {
    const boost = 1 + this.smoothTreble * 5.5;
    for (const p of this.particles) {
      p.y -= p.speed * boost;
      if (p.y < -0.05) p.y = 1.05;
      const px = p.x * w + Math.sin(t + p.y * 6) * 8;
      const py = p.y * h;
      const alpha = 0.18 + this.smoothTreble * 0.55;
      ctx.fillStyle = `rgba(183, 160, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (1 + this.smoothBass * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawSpectrum(ctx, w, h, freq, wave, colorA, colorB, isPlaying) {
    const barCount = 52;
    const padX = 20;
    const usableW = w - padX * 2;
    const gap = Math.max(3, usableW * 0.006);
    const barW = (usableW - gap * (barCount - 1)) / barCount;
    const baselineY = h - 42;
    const maxBarH = h - 78;

    const grad = ctx.createLinearGradient(0, baselineY, 0, 28);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.55, '#B7A0FF');
    grad.addColorStop(1, colorB);

    for (let i = 0; i < barCount; i++) {
      // Musical frequency band mapping (~43 Hz to ~7.6 kHz across full bar width)
      const binIdx = freq ? Math.min(freq.length - 1, Math.floor(Math.pow(i / barCount, 1.55) * 175) + 1) : 0;
      const raw = isPlaying && freq ? freq[binIdx] / 255 : 0;
      // Subtle high-band visual compensation so treble harmonics read crisply
      const boost = 1 + (i / barCount) * 0.48;
      const val = Math.min(1, raw * boost);
      const barH = Math.max(3, val * maxBarH);

      if (barH > this.peakCaps[i]) {
        this.peakCaps[i] = barH;
      } else {
        this.peakCaps[i] = Math.max(3, this.peakCaps[i] - 1.7);
      }

      const x = padX + i * (barW + gap);
      const y = baselineY - barH;

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, Math.min(4, barW * 0.5));
      ctx.fill();

      // Subtle glowing reflection below baseline
      ctx.fillStyle = 'rgba(85, 214, 255, 0.14)';
      ctx.fillRect(x, baselineY + 4, barW, Math.min(18, barH * 0.22));

      // Floating peak cap
      if (this.peakCaps[i] > 6) {
        ctx.fillStyle = '#F4F3FA';
        ctx.fillRect(x, baselineY - this.peakCaps[i] - 4, barW, 2);
      }
    }

    // Fine waveform overlay near top
    if (wave && isPlaying) {
      ctx.strokeStyle = 'rgba(85, 214, 255, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const step = Math.max(1, Math.floor(wave.length / 120));
      for (let i = 0, px = 0; i < wave.length; i += step, px++) {
        const norm = (wave[i] - 128) / 128;
        const x = (i / (wave.length - 1)) * w;
        const y = 34 + norm * 18;
        if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  _drawWaveform(ctx, w, h, wave, colorA, colorB, isPlaying) {
    const midY = h * 0.5;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.5, '#F4F3FA');
    grad.addColorStop(1, colorB);

    // Baseline guide
    ctx.strokeStyle = 'rgba(183, 160, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, midY);
    ctx.lineTo(w - 16, midY);
    ctx.stroke();

    const len = wave ? wave.length : 128;
    const step = Math.max(1, Math.floor(len / 180));

    // Filled echo ribbon
    ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
    ctx.beginPath();
    ctx.moveTo(16, midY);
    for (let i = 0; i < len; i += step) {
      const sample = isPlaying && wave ? (wave[i] - 128) / 128 : 0;
      const x = 16 + (i / (len - 1)) * (w - 32);
      const y = midY + sample * (h * 0.36);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w - 16, midY);
    ctx.closePath();
    ctx.fill();

    // Primary crisp oscilloscope line
    ctx.save();
    ctx.shadowBlur = 16;
    ctx.shadowColor = colorB;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0, idx = 0; i < len; i += step, idx++) {
      const sample = isPlaying && wave ? (wave[i] - 128) / 128 : 0;
      const x = 16 + (i / (len - 1)) * (w - 32);
      const y = midY + sample * (h * 0.36);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawOrbital(ctx, w, h, freq, wave, colorA, colorB, t, isPlaying) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const baseR = Math.min(w, h) * 0.24 + this.smoothBass * 22;

    // Outer halo ring
    ctx.strokeStyle = `rgba(183, 160, 255, ${(0.2 + this.smoothBass * 0.5).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR - 10, 0, Math.PI * 2);
    ctx.stroke();

    const spokes = 72;
    const grad = ctx.createRadialGradient(cx, cy, baseR * 0.6, cx, cy, baseR + 70);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.6, '#B7A0FF');
    grad.addColorStop(1, colorB);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2 + t * 0.25;
      const binIdx = freq ? Math.min(freq.length - 1, Math.floor(Math.pow(i / spokes, 1.45) * 175) + 1) : 0;
      const amp = isPlaying && freq ? Math.min(68, (freq[binIdx] / 255) * 66 * (1 + (i / spokes) * 0.35)) : 4;
      const x1 = cx + Math.cos(angle) * baseR;
      const y1 = cy + Math.sin(angle) * baseR;
      const x2 = cx + Math.cos(angle) * (baseR + amp);
      const y2 = cy + Math.sin(angle) * (baseR + amp);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Inner circular waveform ring
    if (wave && isPlaying) {
      ctx.strokeStyle = 'rgba(85, 214, 255, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const ringSteps = 80;
      for (let i = 0; i <= ringSteps; i++) {
        const wIdx = Math.floor((i % ringSteps) * (wave.length / ringSteps));
        const offset = ((wave[wIdx] - 128) / 128) * 16;
        const ang = (i / ringSteps) * Math.PI * 2;
        const r = baseR * 0.72 + offset;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}
