# AURORA â€” BEYOND THE SOUND

> **"Feel every frequency."**
> CodeAlpha Frontend Development Internship â€” **Task 4: Music Player**

**AURORA â€” BEYOND THE SOUND** is an original, cinematic, futuristic music player crafted with vanilla ES6+ JavaScript, Vite, the HTML5 Audio API, Web Audio API (`AnalyserNode`), Three.js, and GSAP. Built from the ground up to fulfill every CodeAlpha Task 4 requirement cleanly while delivering an immersive digital-art listening studio.

---

## Key Features

### Mandatory Assignment Compliance
- **Real Audio Playback**: Driven by the native HTML5 Audio API (`HTMLAudioElement`) using 12 bundled, studio-synthesized stereo `.mp3` compositions.
- **Full Transport Controls**: Play / Pause, Previous Track, Next Track, Shuffle, and Repeat (`Off` / `Repeat All` / `Repeat One`).
- **Interactive Seekable Progress Bar**: Pointer-drag & click scrubbing with hover timestamp preview, keyboard seeking (`ArrowLeft` / `ArrowRight`), buffered progress indicator, current time, remaining time, and total duration.
- **Volume & Mute Controls**: Real-time gain slider (`0%â€“100%`) plus one-click Mute / Unmute toggle with level-reactive speaker icons.
- **Rich Track Display & Artwork**: High-resolution square album artwork, track title, artist, album, mood, genre, BPM, and live playback status (`READY`, `PLAYING`, `PAUSED`, `LOADING`, `AUDIO ERROR`).
- **Interactive Playlist & Search**: Full 12-track library with active equalizer indicator, live search across title/artist/album/mood/genre, custom Up-Next queue management, and persistent Favourites (`localStorage`).
- **Responsive Design**: Tailored across wide desktop (`1440Ã—900`), compact laptop (`1024Ã—768`), tablet portrait (`768Ã—1024`), and mobile viewports (`390Ã—844` and `360Ã—800`) with zero horizontal overflow.

### Immersive Audio & Visual Enhancements
- **Real-Time Web Audio Visualizer**: Powered by `AudioContext` and `AnalyserNode` (`fftSize = 1024`) with three switchable modes (**Spectrum**, **Waveform**, and **Orbital**) plus live Bass (`43â€“258 Hz`), Mid (`258 Hzâ€“2.4 kHz`), and Treble (`2.4â€“9.5 kHz`) energy meters.
- **3D Immersive Full-Screen Mode**: Three.js particle-sphere and concentric aurora ring scene modulated in real time by actual FFT frequency energy, paired with translucent HUD controls.
- **Music Discovery & Mood Explorer**: Curated collections (*Featured Tracks*, *Recently Added*, *Trending Sounds*, *Recommended Playlists*) and six sonic mood filters (*Dream*, *Focus*, *Energy*, *Chill*, *Cinematic*, *Night Drive*), plus a persistent *Recently Played* shelf.
- **Compact Sticky Mini-Player**: Automatically surfaces via `IntersectionObserver` when scrolling away from the Sound Deck.
- **Dynamic Ambient Backdrop & Parallax Hero**: Mouse-responsive 3D perspective artwork stage, ambient WebGL particle field, and album-tinted aurora backdrop.
- **Keyboard Shortcuts & Error Handling**: `Space` (Play/Pause), `ArrowLeft`/`ArrowRight` (Seek Â±5s), `ArrowUp`/`ArrowDown` (Volume Â±5%), `N`/`P` (Next/Previous), `M` (Mute), `S` (Shuffle), `R` (Repeat), `L` (Favourite), `F` (Immersive Mode), `/` (Search), `Esc` (Close overlays); plus graceful error banners with Retry / Next Track actions if an audio source fails.

---

## Screenshots

| Hero & Studio Fold | Sound Deck & Real-Time Spectrum |
| :---: | :---: |
| ![AURORA Hero](docs/screenshots/hero-desktop.png) | ![Sound Deck](docs/screenshots/studio-player.png) |

| Music Discovery & Sticky Mini-Player | Immersive 3D Mode | Mobile Responsive (390Ã—844) |
| :---: | :---: | :---: |
| ![Discovery](docs/screenshots/discovery-miniplayer.png) | ![Immersive Mode](docs/screenshots/immersive-3d.png) | ![Mobile Player](docs/screenshots/mobile-player.png) |

---

## Technology Stack

- **Core**: HTML5, CSS3 (modular design system & responsive layouts), JavaScript ES6+
- **Build Tool**: Vite (`v6`)
- **Audio**: HTML Audio API (`HTMLAudioElement`) & Web Audio API (`AudioContext`, `AnalyserNode`)
- **3D & Motion**: Three.js (`v0.174`), GSAP (`v3.12`)
- **Icons & Self-Hosted Fonts**: Lucide (`lucide`), `@fontsource/space-grotesk`, `@fontsource/inter`

---

## Installation & Run Commands

```bash
# 1. Navigate to the project folder
cd Task-4-Music-Player

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Create optimized production build
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Audio Licensing & Credits

All 12 audio tracks bundled in `src/assets/audio/` are **original stereo MP3 compositions** created exclusively for AURORA Audio Studio and licensed under **CC0 1.0 Universal (Public Domain Dedication)**. Zero external unverified streams or cross-origin restrictions.

| ID | Title | Artist | Album | Mood | Duration | License |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `tr-01` | Midnight Horizon | Kaelen Voss | Obsidian Reverie | Night Drive | 0:55 | CC0 1.0 Original |
| `tr-02` | Glass Aurora | Lyra Chen | Polar Resonance | Dream | 0:58 | CC0 1.0 Original |
| `tr-03` | Subzero Pulse | Aetherline | Kinetic Void | Energy | 0:52 | CC0 1.0 Original |
| `tr-04` | Deep Lattice | Soren Vale | Silent Architecture | Focus | 1:04 | CC0 1.0 Original |
| `tr-05` | Velvet Drift | Nora Solis | Moonlit Echoes | Chill | 0:57 | CC0 1.0 Original |
| `tr-06` | Celestial Ascent | Vespera Orchestra | Beyond the Sound | Cinematic | 1:04 | CC0 1.0 Original |
| `tr-07` | Neon Meridian | Kaelen Voss | Hyperion Avenue | Night Drive | 0:53 | CC0 1.0 Original |
| `tr-08` | Cloudline Meditation | Lyra Chen | Weightless Hours | Dream | 1:02 | CC0 1.0 Original |
| `tr-09` | Quantum Flow | Soren Vale | Neural Clarity | Focus | 0:57 | CC0 1.0 Original |
| `tr-10` | Starlight Overdrive | Aetherline | Eventide | Energy | 0:51 | CC0 1.0 Original |
| `tr-11` | Echoes of Rain | Nora Solis | Quiet Telemetry | Chill | 1:00 | CC0 1.0 Original |
| `tr-12` | Eclipse Overture | Vespera Orchestra | Astral Monolith | Cinematic | 1:06 | CC0 1.0 Original |

---

## Project Structure

```text
Task-4-Music-Player/
â”œâ”€â”€ index.html
â”œâ”€â”€ package.json
â”œâ”€â”€ package-lock.json
â”œâ”€â”€ vite.config.js
â”œâ”€â”€ README.md
â”œâ”€â”€ .gitignore
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ screenshots/
â”œâ”€â”€ public/
â”‚   â””â”€â”€ favicon.svg
â””â”€â”€ src/
    â”œâ”€â”€ assets/
    â”‚   â”œâ”€â”€ audio/
    â”‚   â””â”€â”€ images/
    â”œâ”€â”€ css/
    â”‚   â”œâ”€â”€ base.css
    â”‚   â”œâ”€â”€ layout.css
    â”‚   â”œâ”€â”€ player.css
    â”‚   â”œâ”€â”€ visualizer.css
    â”‚   â””â”€â”€ responsive.css
    â””â”€â”€ js/
        â”œâ”€â”€ main.js
        â”œâ”€â”€ icons.js
        â”œâ”€â”€ audio-engine.js
        â”œâ”€â”€ player-controller.js
        â”œâ”€â”€ playlist.js
        â”œâ”€â”€ visualizer.js
        â”œâ”€â”€ discovery.js
        â”œâ”€â”€ storage.js
        â”œâ”€â”€ immersive-mode.js
        â””â”€â”€ data/
            â””â”€â”€ tracks.js
```

---

## Author

Built by **Mohan** for **CodeAlpha Frontend Development Internship â€” Task 4**.
