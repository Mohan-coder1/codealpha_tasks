import { formatTime } from './playlist.js';
import { refreshIcons, setLucideIcon } from './icons.js';
import { storage } from './storage.js';

export class PlayerController {
  constructor({ audioEngine, playlistManager, discovery, immersiveMode }) {
    this.audioEngine = audioEngine;
    this.playlist = playlistManager;
    this.discovery = discovery;
    this.immersive = immersiveMode;

    const prefs = storage.getState();
    this.shuffle = Boolean(prefs.shuffle);
    this.repeatMode = prefs.repeatMode || 'none';
    this.isSeeking = false;

    this._cacheElements();
    this._bindAudioListeners();
    this._bindTransportControls();
    this._bindPlaylistControls();
    this._bindProgressScrubber(this.els.progressTrack, false);
    this._bindProgressScrubber(this.els.immersiveProgressTrack, true);
    this._bindMiniPlayerVisibility();
    this._bindKeyboardShortcuts();

    // Restore volume & preferences
    this.audioEngine.setVolume(prefs.volume ?? 0.8);
    this.audioEngine.setMuted(Boolean(prefs.isMuted));
    this._syncVolumeUI(prefs.volume ?? 0.8, Boolean(prefs.isMuted));
    this._syncShuffleUI();
    this._syncRepeatUI();

    const initialTrack =
      this.playlist.getTrackById(prefs.lastTrackId) || this.playlist.tracks[0];
    this.selectTrack(initialTrack.id, false);
    this.renderPlaylist();
    this.renderQueue();
    this._updateFavoriteBadge();
  }

  _cacheElements() {
    const id = (x) => document.getElementById(x);
    this.els = {
      heroArtwork: id('hero-artwork'),
      heroTitle: id('hero-card-title'),
      heroArtist: id('hero-card-artist'),
      heroMood: id('hero-card-mood'),
      heroCardPlay: id('btn-hero-card-toggle'),
      heroPlayBtn: id('btn-hero-play'),

      playerSection: id('player-section'),
      statusLabel: id('playback-status-label'),
      artworkStateBadge: id('artwork-state-badge'),
      activePlaylistLabel: id('active-playlist-label'),
      artwork: id('player-artwork'),
      title: id('player-title'),
      artist: id('player-artist'),
      album: id('player-album'),
      mood: id('player-mood'),
      genre: id('player-genre'),
      bpm: id('player-bpm'),
      licenseShort: id('player-license-short'),

      btnFavorite: id('btn-favorite'),
      btnImmersive: id('btn-immersive'),
      btnTopImmersive: id('btn-top-immersive'),
      btnTrackLicense: id('btn-track-license'),

      errorBanner: id('audio-error-banner'),
      errorMessage: id('audio-error-message'),
      btnRetryAudio: id('btn-retry-audio'),
      btnErrorNext: id('btn-error-next'),

      currentTime: id('current-time'),
      remainingTime: id('remaining-time'),
      totalDuration: id('total-duration'),
      progressTrack: id('progress-track'),
      progressBuffered: id('progress-buffered'),
      progressFill: id('progress-fill'),
      progressThumb: id('progress-thumb'),
      seekTooltip: id('seek-tooltip'),

      btnShuffle: id('btn-shuffle'),
      btnPrev: id('btn-prev'),
      btnPlayPause: id('btn-play-pause'),
      playPauseIcon: id('play-pause-icon'),
      btnNext: id('btn-next'),
      btnRepeat: id('btn-repeat'),
      repeatOneBadge: id('repeat-one-badge'),

      btnMute: id('btn-mute'),
      volumeSlider: id('volume-slider'),
      volumeValue: id('volume-value'),

      playlistSearch: id('playlist-search'),
      btnClearSearch: id('btn-clear-search'),
      playlistList: id('playlist-list'),
      playlistEmpty: id('playlist-empty'),
      playlistEmptyText: id('playlist-empty-text'),
      btnResetFilters: id('btn-reset-filters'),
      visibleTrackCount: id('visible-track-count'),
      favCountBadge: id('fav-count-badge'),
      queueList: id('queue-list'),
      btnClearQueue: id('btn-clear-queue'),

      miniPlayer: id('mini-player'),
      miniProgressFill: id('mini-progress-fill'),
      miniOpenPlayer: id('mini-open-player'),
      miniArtwork: id('mini-artwork'),
      miniTitle: id('mini-title'),
      miniArtist: id('mini-artist'),
      miniPrev: id('mini-prev'),
      miniPlayPause: id('mini-play-pause'),
      miniNext: id('mini-next'),
      miniMute: id('mini-mute'),
      miniImmersive: id('mini-immersive'),

      immersiveArtwork: id('immersive-artwork'),
      immersiveMood: id('immersive-mood'),
      immersiveTitle: id('immersive-title'),
      immersiveArtist: id('immersive-artist'),
      immersiveCurrentTime: id('immersive-current-time'),
      immersiveTotalDuration: id('immersive-total-duration'),
      immersiveProgressTrack: id('immersive-progress-track'),
      immersiveProgressFill: id('immersive-progress-fill'),
      immersiveProgressThumb: id('immersive-progress-thumb'),
      immersiveShuffle: id('immersive-shuffle'),
      immersivePrev: id('immersive-prev'),
      immersivePlayPause: id('immersive-play-pause'),
      immersivePlayIcon: id('immersive-play-icon'),
      immersiveNext: id('immersive-next'),
      immersiveRepeat: id('immersive-repeat'),
      immersiveFavorite: id('immersive-favorite'),
      btnCloseImmersive: id('btn-close-immersive'),

      toastContainer: id('toast-container')
    };
  }

  showToast(message) {
    if (!this.els.toastContainer) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.innerHTML = `<i data-lucide="check"></i><span>${message}</span>`;
    this.els.toastContainer.appendChild(item);
    refreshIcons(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateX(14px)';
      item.style.transition = 'all 220ms ease';
      setTimeout(() => item.remove(), 230);
    }, 2600);
  }

  _bindAudioListeners() {
    this.audioEngine.on('trackchange', (track) => {
      this._syncTrackMetadata(track);
      this.discovery?.setCurrentTrack(track.id);
      this.renderPlaylist();
      this.renderQueue();
    });

    this.audioEngine.on('metadata', ({ duration }) => {
      this.els.totalDuration.textContent = formatTime(duration);
      this.els.immersiveTotalDuration.textContent = formatTime(duration);
    });

    this.audioEngine.on('statechange', (state) => {
      this._syncPlaybackState(state);
    });

    this.audioEngine.on('timeupdate', ({ currentTime, duration, buffered }) => {
      if (!this.isSeeking) {
        this._syncProgressUI(currentTime, duration, buffered);
      }
    });

    this.audioEngine.on('volumechange', ({ volume, muted }) => {
      this._syncVolumeUI(volume, muted);
    });

    this.audioEngine.on('play', () => {
      const current = this.audioEngine.currentTrack;
      if (current) {
        this.playlist.recordPlay(current.id);
        this.discovery?.renderRecentlyPlayed();
      }
    });

    this.audioEngine.on('ended', () => {
      const currentId = this.audioEngine.currentTrack?.id;
      const nextId = this.playlist.getNextTrackId(currentId, {
        shuffle: this.shuffle,
        repeatMode: this.repeatMode,
        isAutoAdvance: true
      });
      if (nextId) {
        this.selectTrack(nextId, true);
      } else {
        this.showToast('Reached end of playlist.');
      }
    });

    this.audioEngine.on('error', ({ message }) => {
      if (this.els.errorBanner && this.els.errorMessage) {
        this.els.errorMessage.textContent = message;
        this.els.errorBanner.hidden = false;
      }
      this._syncPlaybackState(this.audioEngine.getState());
    });
  }

  _bindTransportControls() {
    const toggle = () => this.audioEngine.togglePlay();
    const prev = () => this.playPrevious();
    const next = () => this.playNext();
    const toggleFav = () => this.toggleCurrentFavorite();
    const toggleShuf = () => this.toggleShuffle();
    const cycleRep = () => this.cycleRepeat();

    this.els.btnPlayPause?.addEventListener('click', toggle);
    this.els.miniPlayPause?.addEventListener('click', toggle);
    this.els.immersivePlayPause?.addEventListener('click', toggle);
    this.els.heroCardPlay?.addEventListener('click', toggle);
    this.els.heroPlayBtn?.addEventListener('click', async () => {
      await this.audioEngine.play();
      this.els.playerSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    this.els.btnPrev?.addEventListener('click', prev);
    this.els.miniPrev?.addEventListener('click', prev);
    this.els.immersivePrev?.addEventListener('click', prev);

    this.els.btnNext?.addEventListener('click', next);
    this.els.miniNext?.addEventListener('click', next);
    this.els.immersiveNext?.addEventListener('click', next);

    this.els.btnShuffle?.addEventListener('click', toggleShuf);
    this.els.immersiveShuffle?.addEventListener('click', toggleShuf);

    this.els.btnRepeat?.addEventListener('click', cycleRep);
    this.els.immersiveRepeat?.addEventListener('click', cycleRep);

    this.els.btnFavorite?.addEventListener('click', toggleFav);
    this.els.immersiveFavorite?.addEventListener('click', toggleFav);

    this.els.btnMute?.addEventListener('click', () => {
      const muted = this.audioEngine.toggleMute();
      storage.setPreference('isMuted', muted);
    });
    this.els.miniMute?.addEventListener('click', () => {
      const muted = this.audioEngine.toggleMute();
      storage.setPreference('isMuted', muted);
    });

    this.els.volumeSlider?.addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      this.audioEngine.setVolume(val);
      storage.setPreference('volume', val);
      storage.setPreference('isMuted', false);
    });

    this.els.btnImmersive?.addEventListener('click', () => this.immersive?.open());
    this.els.btnTopImmersive?.addEventListener('click', () => this.immersive?.open());
    this.els.miniImmersive?.addEventListener('click', () => this.immersive?.open());
    this.els.btnCloseImmersive?.addEventListener('click', () => this.immersive?.close());

    this.els.btnRetryAudio?.addEventListener('click', () => {
      const t = this.audioEngine.currentTrack;
      if (t) {
        this.els.errorBanner.hidden = true;
        this.audioEngine.loadTrack(t, true);
      }
    });

    this.els.btnErrorNext?.addEventListener('click', () => {
      this.els.errorBanner.hidden = true;
      this.playNext();
    });

    this.els.miniOpenPlayer?.addEventListener('click', () => {
      this.els.playerSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  _bindPlaylistControls() {
    document.querySelectorAll('[data-playlist]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.switchPlaylist(tab.dataset.playlist);
      });
    });

    this.els.playlistSearch?.addEventListener('input', (e) => {
      const val = e.target.value;
      this.playlist.setSearchQuery(val);
      if (this.els.btnClearSearch) this.els.btnClearSearch.hidden = !val.trim();
      this.renderPlaylist();
    });

    this.els.btnClearSearch?.addEventListener('click', () => {
      if (this.els.playlistSearch) this.els.playlistSearch.value = '';
      this.playlist.setSearchQuery('');
      this.els.btnClearSearch.hidden = true;
      this.renderPlaylist();
      this.els.playlistSearch?.focus();
    });

    this.els.btnResetFilters?.addEventListener('click', () => {
      if (this.els.playlistSearch) this.els.playlistSearch.value = '';
      this.playlist.setSearchQuery('');
      if (this.els.btnClearSearch) this.els.btnClearSearch.hidden = true;
      this.switchPlaylist('all');
    });

    this.els.btnClearQueue?.addEventListener('click', () => {
      this.playlist.clearCustomQueue();
      this.renderQueue();
      this.showToast('Custom queue cleared');
    });

    document.getElementById('btn-jump-search')?.addEventListener('click', () => {
      this.els.playlistSearch?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => this.els.playlistSearch?.focus(), 250);
    });
  }

  _bindProgressScrubber(trackEl, isImmersive) {
    if (!trackEl) return;

    const getRatioFromEvent = (e) => {
      const rect = trackEl.getBoundingClientRect();
      if (!rect.width) return 0;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    };

    const previewRatio = (ratio) => {
      const duration = this.audioEngine.getDuration();
      const previewTime = ratio * duration;
      if (!isImmersive && this.els.seekTooltip) {
        this.els.seekTooltip.style.left = `${(ratio * 100).toFixed(2)}%`;
        this.els.seekTooltip.textContent = formatTime(previewTime);
      }
      if (this.isSeeking) {
        this._syncProgressUI(previewTime, duration, this.audioEngine.getBufferedRatio());
      }
    };

    trackEl.addEventListener('pointerdown', (e) => {
      this.isSeeking = true;
      trackEl.classList.add('is-dragging');
      trackEl.setPointerCapture?.(e.pointerId);
      const ratio = getRatioFromEvent(e);
      previewRatio(ratio);
      this.audioEngine.seekRatio(ratio);
    });

    trackEl.addEventListener('pointermove', (e) => {
      const ratio = getRatioFromEvent(e);
      previewRatio(ratio);
      if (this.isSeeking) {
        this.audioEngine.seekRatio(ratio);
      }
    });

    const endDrag = (e) => {
      if (!this.isSeeking) return;
      this.isSeeking = false;
      trackEl.classList.remove('is-dragging');
      const ratio = getRatioFromEvent(e);
      this.audioEngine.seekRatio(ratio);
    };

    trackEl.addEventListener('pointerup', endDrag);
    trackEl.addEventListener('pointercancel', endDrag);

    trackEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.audioEngine.seekTo((this.audioEngine.audio.currentTime || 0) + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.audioEngine.seekTo((this.audioEngine.audio.currentTime || 0) - 5);
      }
    });
  }

  _bindMiniPlayerVisibility() {
    if (!this.els.miniPlayer || !this.els.playerSection) return;
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const show = !entry.isIntersecting && !this.immersive?.isOpen;
        this.els.miniPlayer.hidden = !show;
      },
      { threshold: 0.12 }
    );
    observer.observe(this.els.playerSection);
  }

  _bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') e.target.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          this.audioEngine.togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.audioEngine.seekTo((this.audioEngine.audio.currentTime || 0) + 5);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.audioEngine.seekTo((this.audioEngine.audio.currentTime || 0) - 5);
          break;
        case 'ArrowUp': {
          e.preventDefault();
          const vUp = Math.min(1, this.audioEngine.audio.volume + 0.05);
          this.audioEngine.setVolume(vUp);
          storage.setPreference('volume', vUp);
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          const vDn = Math.max(0, this.audioEngine.audio.volume - 0.05);
          this.audioEngine.setVolume(vDn);
          storage.setPreference('volume', vDn);
          break;
        }
        case 'n':
        case 'N':
          this.playNext();
          break;
        case 'p':
        case 'P':
          this.playPrevious();
          break;
        case 'm':
        case 'M': {
          const muted = this.audioEngine.toggleMute();
          storage.setPreference('isMuted', muted);
          this.showToast(muted ? 'Audio muted' : 'Audio unmuted');
          break;
        }
        case 's':
        case 'S':
          this.toggleShuffle();
          break;
        case 'r':
        case 'R':
          this.cycleRepeat();
          break;
        case 'l':
        case 'L':
          this.toggleCurrentFavorite();
          break;
        case 'f':
        case 'F':
          this.immersive?.toggle();
          break;
        case '/':
          e.preventDefault();
          this.els.playlistSearch?.focus();
          break;
        case 'Escape':
          this.immersive?.close();
          document.getElementById('license-modal')?.setAttribute('hidden', '');
          break;
      }
    });
  }

  async selectTrack(trackId, autoplay = true) {
    const track = this.playlist.getTrackById(trackId);
    if (!track) return;
    if (this.els.errorBanner) this.els.errorBanner.hidden = true;
    await this.audioEngine.loadTrack(track, autoplay);
  }

  playNext() {
    const currentId = this.audioEngine.currentTrack?.id;
    const nextId = this.playlist.getNextTrackId(currentId, {
      shuffle: this.shuffle,
      repeatMode: this.repeatMode,
      isAutoAdvance: false
    });
    if (nextId) this.selectTrack(nextId, true);
  }

  playPrevious() {
    const currentId = this.audioEngine.currentTrack?.id;
    const prevId = this.playlist.getPreviousTrackId(currentId, {
      shuffle: this.shuffle
    });
    if (prevId) this.selectTrack(prevId, true);
  }

  switchPlaylist(playlistKey, autoplayFirst = false) {
    this.playlist.setPlaylist(playlistKey);
    document.querySelectorAll('[data-playlist]').forEach((tab) => {
      const active = tab.dataset.playlist === playlistKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const labelMap = {
      all: 'All Tracks',
      favorites: 'Favourites',
      recent: 'Recently Played'
    };
    if (this.els.activePlaylistLabel) {
      this.els.activePlaylistLabel.textContent = labelMap[playlistKey] || playlistKey;
    }

    this.renderPlaylist();
    this.renderQueue();

    if (autoplayFirst) {
      const list = this.playlist.getPlaylistTracks(playlistKey);
      if (list.length > 0) {
        this.selectTrack(list[0].id, true);
        this.showToast(`Playing playlist: ${labelMap[playlistKey] || playlistKey}`);
      }
    }
  }

  toggleShuffle() {
    this.shuffle = !this.shuffle;
    storage.setPreference('shuffle', this.shuffle);
    this._syncShuffleUI();
    this.showToast(this.shuffle ? 'Shuffle enabled' : 'Shuffle disabled');
  }

  cycleRepeat() {
    const order = ['none', 'all', 'one'];
    const idx = order.indexOf(this.repeatMode);
    this.repeatMode = order[(idx + 1) % order.length];
    storage.setPreference('repeatMode', this.repeatMode);
    this._syncRepeatUI();
    const label = this.repeatMode === 'none' ? 'Repeat off' : this.repeatMode === 'all' ? 'Repeat all' : 'Repeat one';
    this.showToast(label);
  }

  toggleCurrentFavorite() {
    const currentId = this.audioEngine.currentTrack?.id;
    if (!currentId) return;
    const isNowFav = storage.toggleFavorite(currentId);
    this._syncFavoriteUI(currentId);
    this._updateFavoriteBadge();
    this.renderPlaylist();
    this.showToast(isNowFav ? 'Added to Favourites' : 'Removed from Favourites');
  }

  _syncTrackMetadata(track) {
    if (!track) return;
    document.documentElement.style.setProperty('--track-glow-a', track.palette?.[0] || '#8B5CF6');
    document.documentElement.style.setProperty('--track-glow-b', track.palette?.[1] || '#55D6FF');

    this.els.artwork.src = track.artwork;
    this.els.artwork.alt = `${track.title} album artwork`;
    this.els.title.textContent = track.title;
    this.els.artist.textContent = track.artist;
    this.els.album.textContent = `Album: ${track.album}`;
    this.els.mood.textContent = track.mood;
    this.els.genre.textContent = track.genre;
    this.els.bpm.textContent = `${track.bpm} BPM`;
    this.els.licenseShort.textContent = `${track.license} · Attribution`;

    // Hero floating card
    if (this.els.heroArtwork) this.els.heroArtwork.src = track.artwork;
    if (this.els.heroTitle) this.els.heroTitle.textContent = track.title;
    if (this.els.heroArtist) this.els.heroArtist.textContent = track.artist;
    if (this.els.heroMood) this.els.heroMood.textContent = track.mood.toUpperCase();

    // Mini-player
    if (this.els.miniArtwork) this.els.miniArtwork.src = track.artwork;
    if (this.els.miniTitle) this.els.miniTitle.textContent = track.title;
    if (this.els.miniArtist) this.els.miniArtist.textContent = track.artist;

    // Immersive mode
    if (this.els.immersiveArtwork) this.els.immersiveArtwork.src = track.artwork;
    if (this.els.immersiveMood) this.els.immersiveMood.textContent = track.mood;
    if (this.els.immersiveTitle) this.els.immersiveTitle.textContent = track.title;
    if (this.els.immersiveArtist) this.els.immersiveArtist.textContent = `${track.artist} — ${track.album}`;

    this._syncFavoriteUI(track.id);
    this._syncProgressUI(0, track.duration, 0);
  }

  _syncPlaybackState({ isPlaying, isLoading, error }) {
    document.body.classList.toggle('is-playing', isPlaying);

    const status = error ? 'AUDIO ERROR' : isLoading ? 'LOADING' : isPlaying ? 'PLAYING' : 'PAUSED';
    if (this.els.statusLabel) this.els.statusLabel.textContent = status;
    if (this.els.artworkStateBadge) this.els.artworkStateBadge.textContent = status;

    const icon = isPlaying ? 'pause' : 'play';
    setLucideIcon(this.els.playPauseIcon, icon);
    setLucideIcon(this.els.miniPlayPause, icon);
    setLucideIcon(this.els.immersivePlayIcon, icon);
    setLucideIcon(this.els.heroCardPlay, icon);

    this.els.btnPlayPause?.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
    this.els.btnPlayPause?.setAttribute('aria-pressed', String(isPlaying));
  }

  _syncProgressUI(currentTime, duration, bufferedRatio = 0) {
    const safeDur = duration > 0 ? duration : 0;
    const pct = safeDur > 0 ? Math.min(100, Math.max(0, (currentTime / safeDur) * 100)) : 0;
    const pctStr = `${pct.toFixed(2)}%`;

    this.els.currentTime.textContent = formatTime(currentTime);
    this.els.totalDuration.textContent = formatTime(safeDur);
    if (this.els.remainingTime) {
      this.els.remainingTime.textContent = `-${formatTime(Math.max(0, safeDur - currentTime))}`;
    }

    this.els.progressFill.style.width = pctStr;
    this.els.progressThumb.style.left = pctStr;
    if (this.els.progressBuffered) {
      this.els.progressBuffered.style.width = `${(bufferedRatio * 100).toFixed(2)}%`;
    }
    this.els.progressTrack?.setAttribute('aria-valuenow', String(Math.round(pct)));

    // Mini-player & Immersive sync
    if (this.els.miniProgressFill) this.els.miniProgressFill.style.width = pctStr;
    if (this.els.immersiveCurrentTime) this.els.immersiveCurrentTime.textContent = formatTime(currentTime);
    if (this.els.immersiveTotalDuration) this.els.immersiveTotalDuration.textContent = formatTime(safeDur);
    if (this.els.immersiveProgressFill) this.els.immersiveProgressFill.style.width = pctStr;
    if (this.els.immersiveProgressThumb) this.els.immersiveProgressThumb.style.left = pctStr;
    this.els.immersiveProgressTrack?.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  _syncVolumeUI(volume, muted) {
    const effective = muted ? 0 : Math.round(volume * 100);
    if (this.els.volumeSlider) {
      this.els.volumeSlider.value = String(effective);
      this.els.volumeSlider.style.setProperty('--vol-pct', `${effective}%`);
    }
    if (this.els.volumeValue) {
      this.els.volumeValue.textContent = muted ? 'Muted' : `${effective}%`;
    }
    const icon = muted || effective === 0 ? 'volume-x' : effective < 50 ? 'volume-1' : 'volume-2';
    setLucideIcon(this.els.btnMute, icon);
    setLucideIcon(this.els.miniMute, icon);
    this.els.btnMute?.setAttribute('aria-pressed', String(muted));
  }

  _syncShuffleUI() {
    this.els.btnShuffle?.classList.toggle('is-active', this.shuffle);
    this.els.btnShuffle?.setAttribute('aria-pressed', String(this.shuffle));
    this.els.immersiveShuffle?.classList.toggle('is-active', this.shuffle);
  }

  _syncRepeatUI() {
    const active = this.repeatMode !== 'none';
    this.els.btnRepeat?.classList.toggle('is-active', active);
    this.els.btnRepeat?.setAttribute('data-mode', this.repeatMode);
    this.els.btnRepeat?.setAttribute('aria-label', `Cycle repeat mode: ${this.repeatMode}`);
    if (this.els.repeatOneBadge) this.els.repeatOneBadge.hidden = this.repeatMode !== 'one';
    this.els.immersiveRepeat?.classList.toggle('is-active', active);
  }

  _syncFavoriteUI(trackId) {
    const fav = storage.isFavorite(trackId);
    this.els.btnFavorite?.classList.toggle('is-favorited', fav);
    this.els.btnFavorite?.setAttribute('aria-pressed', String(fav));
    this.els.immersiveFavorite?.classList.toggle('is-favorited', fav);
  }

  _updateFavoriteBadge() {
    if (this.els.favCountBadge) {
      this.els.favCountBadge.textContent = String(storage.getFavorites().length);
    }
  }

  renderPlaylist() {
    if (!this.els.playlistList) return;
    const tracks = this.playlist.getVisibleTracks();
    const currentId = this.audioEngine.currentTrack?.id;
    const favs = new Set(storage.getFavorites());

    if (this.els.visibleTrackCount) {
      this.els.visibleTrackCount.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    }

    if (tracks.length === 0) {
      this.els.playlistList.innerHTML = '';
      if (this.els.playlistEmpty) this.els.playlistEmpty.hidden = false;
      if (this.els.playlistEmptyText) {
        this.els.playlistEmptyText.textContent = this.playlist.searchQuery
          ? `No tracks found for "${this.playlist.searchQuery}".`
          : 'No tracks in this playlist view yet.';
      }
      return;
    }

    if (this.els.playlistEmpty) this.els.playlistEmpty.hidden = true;

    this.els.playlistList.innerHTML = tracks.map((track, idx) => {
      const isActive = track.id === currentId;
      const isFav = favs.has(track.id);
      return `
        <li
          class="track-row ${isActive ? 'is-active' : ''}"
          data-track-id="${track.id}"
          role="option"
          aria-selected="${isActive}"
          tabindex="0"
        >
          <div class="track-index-cell">
            ${isActive
              ? '<span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>'
              : `<span>${String(idx + 1).padStart(2, '0')}</span>`
            }
          </div>
          <div class="track-main-cell">
            <img src="${track.artwork}" alt="${track.title} artwork" class="track-thumb" loading="lazy" />
            <div class="track-titles">
              <strong class="track-name">${track.title}</strong>
              <span class="track-artist">${track.artist}</span>
            </div>
          </div>
          <div class="track-album-cell">
            <span class="track-album-name">${track.album}</span>
            <span class="track-mood-tag">${track.mood}</span>
          </div>
          <div class="track-duration-cell">${formatTime(track.duration)}</div>
          <div class="track-actions-cell">
            <button
              type="button"
              class="btn-icon track-action-btn ${isFav ? 'is-fav' : ''}"
              data-fav-btn="${track.id}"
              aria-label="${isFav ? 'Remove from favourites' : 'Add to favourites'}"
              title="Toggle favourite"
            >
              <i data-lucide="heart"></i>
            </button>
            <button
              type="button"
              class="btn-icon track-action-btn"
              data-queue-btn="${track.id}"
              aria-label="Add ${track.title} to queue"
              title="Add to queue"
            >
              <i data-lucide="list-plus"></i>
            </button>
          </div>
        </li>
      `;
    }).join('');

    this.els.playlistList.querySelectorAll('.track-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-fav-btn]') || e.target.closest('[data-queue-btn]')) return;
        this.selectTrack(row.dataset.trackId, true);
      });
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.selectTrack(row.dataset.trackId, true);
        }
      });
    });

    this.els.playlistList.querySelectorAll('[data-fav-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.favBtn;
        const added = storage.toggleFavorite(tid);
        if (tid === this.audioEngine.currentTrack?.id) this._syncFavoriteUI(tid);
        this._updateFavoriteBadge();
        this.renderPlaylist();
        this.showToast(added ? 'Added to Favourites' : 'Removed from Favourites');
      });
    });

    this.els.playlistList.querySelectorAll('[data-queue-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.queueBtn;
        const track = this.playlist.getTrackById(tid);
        const added = this.playlist.enqueueTrack(tid);
        this.renderQueue();
        this.showToast(added ? `Queued: ${track?.title}` : `${track?.title} is already queued`);
      });
    });

    refreshIcons(this.els.playlistList);
  }

  renderQueue() {
    if (!this.els.queueList) return;
    const current = this.audioEngine.currentTrack;
    const upcoming = this.playlist.getUpNextPreview(current?.id, 6);

    const items = [];
    if (current) {
      items.push({ track: current, kind: 'Now Playing', isCurrent: true });
    }
    upcoming.forEach((u) => items.push({ ...u, isCurrent: false }));

    this.els.queueList.innerHTML = items.map(({ track, kind, isCurrent }) => `
      <li class="queue-item ${isCurrent ? 'is-current' : ''}" data-queue-play="${track.id}">
        <img src="${track.artwork}" alt="${track.title}" class="queue-item-thumb" loading="lazy" />
        <div class="queue-item-info">
          <strong>${track.title}</strong>
          <span>${track.artist}</span>
        </div>
        <span class="queue-badge">${kind}</span>
      </li>
    `).join('');

    this.els.queueList.querySelectorAll('[data-queue-play]').forEach((item) => {
      item.addEventListener('click', () => {
        this.selectTrack(item.dataset.queuePlay, true);
      });
    });
  }
}
