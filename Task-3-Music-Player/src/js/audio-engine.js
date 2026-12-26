/**
 * AudioEngine — Manages real HTMLAudioElement playback and Web Audio API AnalyserNode.
 */
export class AudioEngine {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.crossOrigin = 'anonymous';

    this.audioContext = null;
    this.analyser = null;
    this.sourceNode = null;
    this.freqData = null;
    this.timeData = null;

    this.currentTrack = null;
    this.isPlaying = false;
    this.isLoading = false;
    this.lastError = null;
    this._listeners = new Map();

    this._bindAudioEvents();
  }

  on(event, handler) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(handler);
    return () => this._listeners.get(event)?.delete(handler);
  }

  emit(event, payload) {
    this._listeners.get(event)?.forEach((fn) => fn(payload));
  }

  _bindAudioEvents() {
    this.audio.addEventListener('loadstart', () => {
      this.isLoading = true;
      this.lastError = null;
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.isLoading = false;
      this.emit('metadata', {
        duration: this.getDuration(),
        track: this.currentTrack
      });
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('canplay', () => {
      this.isLoading = false;
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.lastError = null;
      this.emit('play', this.getState());
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.emit('pause', this.getState());
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('timeupdate', () => {
      this.emit('timeupdate', {
        currentTime: this.audio.currentTime || 0,
        duration: this.getDuration(),
        buffered: this.getBufferedRatio()
      });
    });

    this.audio.addEventListener('volumechange', () => {
      this.emit('volumechange', {
        volume: this.audio.volume,
        muted: this.audio.muted
      });
    });

    this.audio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.emit('ended', this.currentTrack);
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('error', () => {
      this.isLoading = false;
      this.isPlaying = false;
      const errCode = this.audio.error?.code;
      const messages = {
        1: 'Audio loading was aborted.',
        2: 'Network error occurred while fetching this audio file.',
        3: 'Audio file could not be decoded by this browser.',
        4: 'Audio format or source URL is unavailable.'
      };
      this.lastError = messages[errCode] || 'Unable to load or play this audio source.';
      this.emit('error', { message: this.lastError, track: this.currentTrack });
      this.emit('statechange', this.getState());
    });
  }

  /**
   * Initializes Web Audio API graph lazily on a user gesture so browser autoplay rules are respected.
   */
  ensureAudioGraph() {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      this.audioContext = new AudioCtx();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.8;

      this.sourceNode = this.audioContext.createMediaElementSource(this.audio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);

      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);
      return true;
    } catch {
      // Fallback: continue pure HTMLAudio playback even if Web Audio graph is restricted.
      return false;
    }
  }

  async loadTrack(track, autoplay = false) {
    if (!track) return;
    const isSameTrack = this.currentTrack?.id === track.id && this.audio.src;

    this.currentTrack = track;
    this.lastError = null;

    if (!isSameTrack) {
      this.audio.pause();
      this.audio.src = track.src;
      this.audio.currentTime = 0;
      this.audio.load();
    }

    this.emit('trackchange', track);
    this.emit('statechange', this.getState());

    if (autoplay) {
      await this.play();
    }
  }

  async play() {
    if (!this.currentTrack) return false;
    this.ensureAudioGraph();

    if (this.audioContext?.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch {
        // Ignore resume rejection if triggered outside user gesture.
      }
    }

    try {
      await this.audio.play();
      this.lastError = null;
      return true;
    } catch (err) {
      this.isPlaying = false;
      if (err?.name === 'NotAllowedError') {
        this.lastError = 'Click Play to enable audio playback in your browser.';
      } else {
        this.lastError = err?.message || 'Unable to start audio playback.';
      }
      this.emit('error', { message: this.lastError, track: this.currentTrack });
      this.emit('statechange', this.getState());
      return false;
    }
  }

  pause() {
    this.audio.pause();
  }

  async togglePlay() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  seekTo(seconds) {
    const duration = this.getDuration();
    if (!Number.isFinite(duration) || duration <= 0) return;
    const clamped = Math.max(0, Math.min(duration, seconds));
    this.audio.currentTime = clamped;
    this.emit('timeupdate', {
      currentTime: clamped,
      duration,
      buffered: this.getBufferedRatio()
    });
  }

  seekRatio(ratio) {
    const duration = this.getDuration();
    if (!Number.isFinite(duration) || duration <= 0) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    this.seekTo(clamped * duration);
  }

  setVolume(value) {
    const clamped = Math.max(0, Math.min(1, value));
    this.audio.volume = clamped;
    if (clamped > 0 && this.audio.muted) {
      this.audio.muted = false;
    }
  }

  setMuted(muted) {
    this.audio.muted = Boolean(muted);
  }

  toggleMute() {
    this.audio.muted = !this.audio.muted;
    return this.audio.muted;
  }

  getDuration() {
    const d = this.audio.duration;
    if (Number.isFinite(d) && d > 0) return d;
    return this.currentTrack?.duration || 0;
  }

  getBufferedRatio() {
    const duration = this.getDuration();
    if (!duration || !this.audio.buffered?.length) return 0;
    try {
      const end = this.audio.buffered.end(this.audio.buffered.length - 1);
      return Math.max(0, Math.min(1, end / duration));
    } catch {
      return 0;
    }
  }

  getState() {
    return {
      track: this.currentTrack,
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      currentTime: this.audio.currentTime || 0,
      duration: this.getDuration(),
      volume: this.audio.volume,
      muted: this.audio.muted,
      error: this.lastError
    };
  }

  getFrequencyData() {
    if (!this.analyser || !this.freqData) return null;
    if (!this.isPlaying) {
      this.freqData.fill(0);
      return this.freqData;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }

  getTimeDomainData() {
    if (!this.analyser || !this.timeData) return null;
    if (!this.isPlaying) {
      this.timeData.fill(128);
      return this.timeData;
    }
    this.analyser.getByteTimeDomainData(this.timeData);
    return this.timeData;
  }

  getBandEnergy() {
    const freq = this.getFrequencyData();
    if (!freq || !this.isPlaying) {
      return { bass: 0, mid: 0, treble: 0, overall: 0 };
    }

    const avg = (start, end) => {
      let sum = 0;
      const hi = Math.min(freq.length, end);
      const count = Math.max(1, hi - start);
      for (let i = start; i < hi; i++) sum += freq[i];
      return sum / (count * 255);
    };

    // With fftSize=1024 at 44.1kHz, each bin is ~43Hz:
    // Bass ~43-258Hz (bins 1..6), Mids ~258-2.4kHz (bins 6..56), Treble ~2.4k-9.5kHz (bins 56..220)
    const bass = avg(1, 7);
    const mid = avg(7, 56);
    const treble = avg(56, 220);
    const overall = bass * 0.42 + mid * 0.36 + treble * 0.22;
    return { bass, mid, treble, overall };
  }
}
