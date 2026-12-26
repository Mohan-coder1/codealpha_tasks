import { MOODS, RECOMMENDED_PLAYLISTS, TRACKS } from './data/tracks.js';
import { formatTime } from './playlist.js';
import { refreshIcons } from './icons.js';
import { storage } from './storage.js';

export class DiscoverySection {
  constructor({ onPlayTrack, onSelectPlaylist }) {
    this.onPlayTrack = onPlayTrack;
    this.onSelectPlaylist = onSelectPlaylist;

    this.activeCollection = 'featured';
    this.activeMood = 'All';
    this.currentTrackId = null;

    this.gridEl = document.getElementById('discovery-grid');
    this.recentStripEl = document.getElementById('recently-played-strip');
    this.recentBlockEl = document.getElementById('recently-played-section');

    this._bindControls();
    this.render();
    this.renderRecentlyPlayed();
  }

  _bindControls() {
    document.querySelectorAll('[data-collection]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.activeCollection = tab.dataset.collection;
        document.querySelectorAll('[data-collection]').forEach((b) => {
          const active = b === tab;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        this.render();
      });
    });

    document.querySelectorAll('[data-mood]').forEach((pill) => {
      pill.addEventListener('click', () => {
        const mood = pill.dataset.mood;
        this.activeMood = MOODS.includes(mood) ? mood : 'All';
        document.querySelectorAll('[data-mood]').forEach((p) => {
          p.classList.toggle('is-active', p.dataset.mood === this.activeMood);
        });
        this.render();
      });
    });
  }

  setCurrentTrack(trackId) {
    this.currentTrackId = trackId;
    this.render();
    this.renderRecentlyPlayed();
  }

  render() {
    if (!this.gridEl) return;

    if (this.activeCollection === 'playlists') {
      const playlists = this.activeMood === 'All'
        ? RECOMMENDED_PLAYLISTS
        : RECOMMENDED_PLAYLISTS.filter((p) => p.mood === this.activeMood || TRACKS.some((t) => t.playlist === p.id && t.mood === this.activeMood));

      this.gridEl.innerHTML = playlists.map((pl) => {
        const count = TRACKS.filter((t) => t.playlist === pl.id).length;
        return `
          <article class="discovery-card" data-playlist-card="${pl.id}" tabindex="0" role="button" aria-label="Load playlist ${pl.title}">
            <div class="discovery-art-wrap">
              <img src="${pl.artwork}" alt="${pl.title} playlist cover" class="discovery-art" loading="lazy" />
              <span class="discovery-play-overlay" aria-hidden="true"><i data-lucide="play"></i></span>
            </div>
            <div class="discovery-card-top">
              <span class="discovery-pill">${pl.mood} Playlist</span>
              <span class="discovery-duration">${count} tracks</span>
            </div>
            <h3 class="discovery-title">${pl.title}</h3>
            <p class="discovery-sub">${pl.subtitle}</p>
          </article>
        `;
      }).join('');

      this.gridEl.querySelectorAll('[data-playlist-card]').forEach((card) => {
        const activate = () => this.onSelectPlaylist?.(card.dataset.playlistCard);
        card.addEventListener('click', activate);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activate();
          }
        });
      });

      refreshIcons(this.gridEl);
      return;
    }

    let items = TRACKS.filter((t) => t.collections.includes(this.activeCollection));
    if (this.activeMood !== 'All') {
      items = items.filter((t) => t.mood === this.activeMood);
      if (items.length === 0) {
        // Fallback across full catalog when a mood has tracks outside current collection tab
        items = TRACKS.filter((t) => t.mood === this.activeMood);
      }
    }

    this.gridEl.innerHTML = items.map((track) => {
      const isCurrent = track.id === this.currentTrackId;
      return `
        <article class="discovery-card ${isCurrent ? 'is-playing-card' : ''}" data-track-card="${track.id}" tabindex="0" role="button" aria-label="Play ${track.title} by ${track.artist}">
          <div class="discovery-art-wrap">
            <img src="${track.artwork}" alt="${track.title} album art" class="discovery-art" loading="lazy" />
            <span class="discovery-play-overlay" aria-hidden="true"><i data-lucide="${isCurrent ? 'disc-3' : 'play'}"></i></span>
          </div>
          <div class="discovery-card-top">
            <span class="discovery-pill">${track.mood}</span>
            <span class="discovery-duration">${formatTime(track.duration)}</span>
          </div>
          <h3 class="discovery-title">${track.title}</h3>
          <p class="discovery-sub">${track.artist} · ${track.genre}</p>
        </article>
      `;
    }).join('');

    this.gridEl.querySelectorAll('[data-track-card]').forEach((card) => {
      const activate = () => this.onPlayTrack?.(card.dataset.trackCard);
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });

    refreshIcons(this.gridEl);
  }

  renderRecentlyPlayed() {
    if (!this.recentStripEl || !this.recentBlockEl) return;
    const recentIds = storage.getRecentlyPlayed();
    const tracks = recentIds
      .map((id) => TRACKS.find((t) => t.id === id))
      .filter(Boolean);

    if (tracks.length === 0) {
      this.recentBlockEl.hidden = true;
      return;
    }

    this.recentBlockEl.hidden = false;
    this.recentStripEl.innerHTML = tracks.map((t) => `
      <button type="button" class="recent-chip" data-recent-id="${t.id}">
        <img src="${t.artwork}" alt="${t.title} artwork" loading="lazy" />
        <div>
          <strong>${t.title}</strong>
          <span>${t.artist}</span>
        </div>
      </button>
    `).join('');

    this.recentStripEl.querySelectorAll('[data-recent-id]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.onPlayTrack?.(chip.dataset.recentId);
      });
    });
  }
}
