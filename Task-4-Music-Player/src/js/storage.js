const STORAGE_KEY = 'aurora_music_player_v1';

const DEFAULT_STATE = {
  favorites: ['tr-01', 'tr-02', 'tr-06'],
  recentlyPlayed: [],
  volume: 0.8,
  isMuted: false,
  shuffle: false,
  repeatMode: 'none',
  lastTrackId: 'tr-01',
  visualizerMode: 'spectrum'
};

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [...DEFAULT_STATE.favorites],
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed : []
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function writeStore(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable in restricted contexts; fail silently.
  }
}

export const storage = {
  getState() {
    return readStore();
  },

  getFavorites() {
    return readStore().favorites;
  },

  isFavorite(trackId) {
    return readStore().favorites.includes(trackId);
  },

  toggleFavorite(trackId) {
    const state = readStore();
    const exists = state.favorites.includes(trackId);
    state.favorites = exists
      ? state.favorites.filter((id) => id !== trackId)
      : [trackId, ...state.favorites];
    writeStore(state);
    return !exists;
  },

  getRecentlyPlayed() {
    return readStore().recentlyPlayed;
  },

  pushRecentlyPlayed(trackId) {
    const state = readStore();
    const filtered = state.recentlyPlayed.filter((id) => id !== trackId);
    state.recentlyPlayed = [trackId, ...filtered].slice(0, 8);
    state.lastTrackId = trackId;
    writeStore(state);
    return state.recentlyPlayed;
  },

  setPreference(key, value) {
    const state = readStore();
    state[key] = value;
    writeStore(state);
  }
};
