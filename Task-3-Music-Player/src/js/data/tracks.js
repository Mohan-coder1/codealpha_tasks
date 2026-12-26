import audio01 from '../../assets/audio/01-midnight-horizon.mp3';
import audio02 from '../../assets/audio/02-glass-aurora.mp3';
import audio03 from '../../assets/audio/03-subzero-pulse.mp3';
import audio04 from '../../assets/audio/04-deep-lattice.mp3';
import audio05 from '../../assets/audio/05-velvet-drift.mp3';
import audio06 from '../../assets/audio/06-celestial-ascent.mp3';
import audio07 from '../../assets/audio/07-neon-meridian.mp3';
import audio08 from '../../assets/audio/08-cloudline-meditation.mp3';
import audio09 from '../../assets/audio/09-quantum-flow.mp3';
import audio10 from '../../assets/audio/10-starlight-overdrive.mp3';
import audio11 from '../../assets/audio/11-echoes-of-rain.mp3';
import audio12 from '../../assets/audio/12-eclipse-overture.mp3';

import cover01 from '../../assets/images/cover-01.jpg';
import cover02 from '../../assets/images/cover-02.jpg';
import cover03 from '../../assets/images/cover-03.jpg';
import cover04 from '../../assets/images/cover-04.jpg';
import cover05 from '../../assets/images/cover-05.jpg';
import cover06 from '../../assets/images/cover-06.jpg';
import cover07 from '../../assets/images/cover-07.jpg';
import cover08 from '../../assets/images/cover-08.jpg';
import cover09 from '../../assets/images/cover-09.jpg';
import cover10 from '../../assets/images/cover-10.jpg';
import cover11 from '../../assets/images/cover-11.jpg';
import cover12 from '../../assets/images/cover-12.jpg';

export const MOODS = ['All', 'Dream', 'Focus', 'Energy', 'Chill', 'Cinematic', 'Night Drive'];

export const TRACKS = [
  {
    id: 'tr-01',
    title: 'Midnight Horizon',
    artist: 'Kaelen Voss',
    album: 'Obsidian Reverie',
    artwork: cover01,
    src: audio01,
    duration: 55.5,
    mood: 'Night Drive',
    genre: 'Synthwave Ambient',
    bpm: 108,
    collections: ['featured', 'trending'],
    playlist: 'Obsidian Nocturne',
    palette: ['#8B5CF6', '#55D6FF'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (01-midnight-horizon.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-02',
    title: 'Glass Aurora',
    artist: 'Lyra Chen',
    album: 'Polar Resonance',
    artwork: cover02,
    src: audio02,
    duration: 58.0,
    mood: 'Dream',
    genre: 'Atmospheric Electronic',
    bpm: 86,
    collections: ['featured', 'recent'],
    playlist: 'Solar Drift',
    palette: ['#B7A0FF', '#55D6FF'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (02-glass-aurora.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-03',
    title: 'Subzero Pulse',
    artist: 'Aetherline',
    album: 'Kinetic Void',
    artwork: cover03,
    src: audio03,
    duration: 52.5,
    mood: 'Energy',
    genre: 'Melodic Techno',
    bpm: 124,
    collections: ['featured', 'trending'],
    playlist: 'Kinetic Pulse',
    palette: ['#55D6FF', '#8B5CF6'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (03-subzero-pulse.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-04',
    title: 'Deep Lattice',
    artist: 'Soren Vale',
    album: 'Silent Architecture',
    artwork: cover04,
    src: audio04,
    duration: 64.8,
    mood: 'Focus',
    genre: 'Minimal Generative',
    bpm: 92,
    collections: ['recent'],
    playlist: 'Deep Horizon',
    palette: ['#6366F1', '#55D6FF'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (04-deep-lattice.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-05',
    title: 'Velvet Drift',
    artist: 'Nora Solis',
    album: 'Moonlit Echoes',
    artwork: cover05,
    src: audio05,
    duration: 57.6,
    mood: 'Chill',
    genre: 'Downtempo Lo-Fi',
    bpm: 78,
    collections: ['trending', 'recent'],
    playlist: 'Solar Drift',
    palette: ['#A78BFA', '#38BDF8'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (05-velvet-drift.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-06',
    title: 'Celestial Ascent',
    artist: 'Vespera Orchestra',
    album: 'Beyond the Sound',
    artwork: cover06,
    src: audio06,
    duration: 64.7,
    mood: 'Cinematic',
    genre: 'Orchestral Synth',
    bpm: 96,
    collections: ['featured'],
    playlist: 'Obsidian Nocturne',
    palette: ['#8B5CF6', '#38BDF8'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (06-celestial-ascent.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-07',
    title: 'Neon Meridian',
    artist: 'Kaelen Voss',
    album: 'Hyperion Avenue',
    artwork: cover07,
    src: audio07,
    duration: 53.9,
    mood: 'Night Drive',
    genre: 'Outrun Electronica',
    bpm: 116,
    collections: ['trending'],
    playlist: 'Kinetic Pulse',
    palette: ['#55D6FF', '#A855F7'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (07-neon-meridian.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-08',
    title: 'Cloudline Meditation',
    artist: 'Lyra Chen',
    album: 'Weightless Hours',
    artwork: cover08,
    src: audio08,
    duration: 62.2,
    mood: 'Dream',
    genre: 'Ambient Drone',
    bpm: 72,
    collections: ['recent'],
    playlist: 'Deep Horizon',
    palette: ['#B7A0FF', '#60A5FA'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (08-cloudline-meditation.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-09',
    title: 'Quantum Flow',
    artist: 'Soren Vale',
    album: 'Neural Clarity',
    artwork: cover09,
    src: audio09,
    duration: 57.6,
    mood: 'Focus',
    genre: 'Ambient Polyrhythm',
    bpm: 104,
    collections: ['featured', 'recent'],
    playlist: 'Deep Horizon',
    palette: ['#38BDF8', '#8B5CF6'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (09-quantum-flow.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-10',
    title: 'Starlight Overdrive',
    artist: 'Aetherline',
    album: 'Eventide',
    artwork: cover10,
    src: audio10,
    duration: 51.0,
    mood: 'Energy',
    genre: 'Future Bass',
    bpm: 128,
    collections: ['trending'],
    playlist: 'Kinetic Pulse',
    palette: ['#8B5CF6', '#22D3EE'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (10-starlight-overdrive.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-11',
    title: 'Echoes of Rain',
    artist: 'Nora Solis',
    album: 'Quiet Telemetry',
    artwork: cover11,
    src: audio11,
    duration: 60.7,
    mood: 'Chill',
    genre: 'Ambient Chillout',
    bpm: 82,
    collections: ['recent'],
    playlist: 'Solar Drift',
    palette: ['#7C3AED', '#55D6FF'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (11-echoes-of-rain.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  },
  {
    id: 'tr-12',
    title: 'Eclipse Overture',
    artist: 'Vespera Orchestra',
    album: 'Astral Monolith',
    artwork: cover12,
    src: audio12,
    duration: 66.2,
    mood: 'Cinematic',
    genre: 'Neo-Classical Electronic',
    bpm: 90,
    collections: ['featured', 'trending'],
    playlist: 'Obsidian Nocturne',
    palette: ['#8B5CF6', '#B7A0FF'],
    attribution: 'Original stereo composition synthesized for AURORA Audio Studio (12-eclipse-overture.mp3).',
    license: 'CC0 1.0 Universal (Original Recording)'
  }
];

export const RECOMMENDED_PLAYLISTS = [
  {
    id: 'Obsidian Nocturne',
    title: 'Obsidian Nocturne',
    subtitle: 'Cinematic synth horizons & nocturnal themes',
    mood: 'Cinematic',
    artwork: cover01
  },
  {
    id: 'Solar Drift',
    title: 'Solar Drift',
    subtitle: 'Luminous chillout, glass bells & moonlit lo-fi',
    mood: 'Dream',
    artwork: cover02
  },
  {
    id: 'Kinetic Pulse',
    title: 'Kinetic Pulse',
    subtitle: 'High-energy melodic techno & outrun drive',
    mood: 'Energy',
    artwork: cover03
  },
  {
    id: 'Deep Horizon',
    title: 'Deep Horizon',
    subtitle: 'Generative focus lattices & weightless calm',
    mood: 'Focus',
    artwork: cover04
  }
];
