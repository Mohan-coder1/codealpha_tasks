import { TRACKS } from './data/tracks.js';
import { storage } from './storage.js';

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export class PlaylistManager {
  constructor() {
    this.tracks = TRACKS;
    this.activePlaylist = 'all';
    this.searchQuery = '';
    this.customQueue = [];
    this.playHistory = [];
  }

  getTrackById(id) {
    return this.tracks.find((t) => t.id === id) || null;
  }

  getPlaylistTracks(playlistKey = this.activePlaylist) {
    if (playlistKey === 'favorites') {
      const favIds = storage.getFavorites();
      return favIds.map((id) => this.getTrackById(id)).filter(Boolean);
    }
    if (playlistKey === 'recent') {
      const recentIds = storage.getRecentlyPlayed();
      return recentIds.map((id) => this.getTrackById(id)).filter(Boolean);
    }
    if (playlistKey === 'all') {
      return [...this.tracks];
    }
    return this.tracks.filter((t) => t.playlist === playlistKey);
  }

  getVisibleTracks() {
    const base = this.getPlaylistTracks(this.activePlaylist);
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.mood.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q)
    );
  }

  setPlaylist(playlistKey) {
    this.activePlaylist = playlistKey;
  }

  setSearchQuery(query) {
    this.searchQuery = query;
  }

  enqueueTrack(trackId) {
    if (!this.getTrackById(trackId)) return false;
    if (!this.customQueue.includes(trackId)) {
      this.customQueue.push(trackId);
      return true;
    }
    return false;
  }

  clearCustomQueue() {
    this.customQueue = [];
  }

  recordPlay(trackId) {
    if (!trackId) return;
    if (this.playHistory[this.playHistory.length - 1] !== trackId) {
      this.playHistory.push(trackId);
      if (this.playHistory.length > 40) this.playHistory.shift();
    }
    storage.pushRecentlyPlayed(trackId);
  }

  getActivePool(currentId) {
    const playlistTracks = this.getPlaylistTracks(this.activePlaylist);
    if (playlistTracks.length > 0) return playlistTracks;
    const current = this.getTrackById(currentId);
    return current ? [current, ...this.tracks.filter((t) => t.id !== current.id)] : [...this.tracks];
  }

  getNextTrackId(currentId, { shuffle = false, repeatMode = 'none', isAutoAdvance = false } = {}) {
    if (isAutoAdvance && repeatMode === 'one') {
      return currentId;
    }

    if (this.customQueue.length > 0) {
      return this.customQueue.shift();
    }

    const pool = this.getActivePool(currentId);
    if (pool.length === 0) return null;
    if (pool.length === 1) {
      if (isAutoAdvance && repeatMode === 'none') return null;
      return pool[0].id;
    }

    if (shuffle) {
      const candidates = pool.filter((t) => t.id !== currentId);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      return pick.id;
    }

    const idx = pool.findIndex((t) => t.id === currentId);
    if (idx === -1) return pool[0].id;
    if (idx + 1 < pool.length) return pool[idx + 1].id;

    // Reached end of list
    if (isAutoAdvance && repeatMode === 'none') {
      return null;
    }
    return pool[0].id;
  }

  getPreviousTrackId(currentId, { shuffle = false } = {}) {
    if (shuffle && this.playHistory.length > 1) {
      this.playHistory.pop(); // remove current
      const prev = this.playHistory[this.playHistory.length - 1];
      if (prev && prev !== currentId && this.getTrackById(prev)) {
        return prev;
      }
    }

    const pool = this.getActivePool(currentId);
    if (pool.length === 0) return null;
    const idx = pool.findIndex((t) => t.id === currentId);
    if (idx <= 0) return pool[pool.length - 1].id;
    return pool[idx - 1].id;
  }

  getUpNextPreview(currentId, limit = 6) {
    const pool = this.getActivePool(currentId);
    const items = [];

    for (const qId of this.customQueue) {
      const track = this.getTrackById(qId);
      if (track) items.push({ track, kind: 'Queued' });
    }

    const idx = pool.findIndex((t) => t.id === currentId);
    const ordered = idx >= 0
      ? [...pool.slice(idx + 1), ...pool.slice(0, idx)]
      : pool;

    for (const track of ordered) {
      if (items.length >= limit) break;
      if (!items.some((x) => x.track.id === track.id)) {
        items.push({ track, kind: 'Up Next' });
      }
    }
    return items.slice(0, limit);
  }
}
