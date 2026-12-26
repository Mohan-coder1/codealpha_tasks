# NEXUS 3D â€” Immersive Visual Gallery

> **Explore Beyond the Frame.**  
> *A new dimension of visual storytelling.*

**NEXUS 3D** is an interactive 3D visual photography gallery built for the **CodeAlpha Frontend Development Internship â€” Task 1**. It pairs genuine **Three.js** spatial depth and **GSAP** motion choreography with modular **HTML5**, **CSS3**, and **ES6+ JavaScript** to deliver a fast, accessible, and responsive visual archive across six curated categories.

---

## Project Overview

Rather than presenting flat thumbnails in a basic template grid, NEXUS 3D suspends curated high-resolution photography inside an interactive WebGL hero stage and an asymmetric, masonry-inspired gallery with real-time 3D perspective card tilt, live search, category filtering, deterministic sorting, `localStorage` favourites persistence, and a keyboard- and swipe-ready full-screen lightbox.

---

## Key Features

- **Full-Screen 3D Hero Showcase (`src/js/three-scene.js`)**:
  - Floating 3D photography frames rendered in **Three.js** with luminous violet/cyan borders and dual-depth ambient particle clouds.
  - Mouse-responsive camera parallax and raycasted hover/click inspection (clicking any floating 3D frame opens it in the lightbox).
  - Automatic performance safeguards: pauses rendering when the browser tab is hidden (`visibilitychange`) or hero scrolls out of view (`IntersectionObserver`), scales down cleanly on mobile viewports, respects `prefers-reduced-motion`, and degrades gracefully to a CSS 3D fallback if WebGL is unavailable.
- **Asymmetric 3D Image Gallery (`src/js/gallery.js`)**:
  - 24 distinct, visually verified high-resolution photographs across **6 categories**: `Nature`, `Architecture`, `Technology`, `Space`, `Abstract`, and `Wildlife`.
  - Real-time GPU-accelerated 3D perspective tilt, specular glare follow, hover zoom, progressive shimmer loading skeletons, and SVG fallback handling.
- **Category Filtering, Search & Sorting (`src/js/filters.js`)**:
  - Instant category tabs (`All Images`, `Nature`, `Architecture`, `Technology`, `Space`, `Abstract`, `Wildlife`, plus dedicated `Favourites`) with live matching item counts.
  - Real-time search across image titles, categories, and creators (with keyboard `/` focus shortcut, clear button, and empty-state reset).
  - Deterministic sorting: **Newest first**, **Alphabetical Aâ€“Z**, and **Alphabetical Zâ€“A**.
- **Persistent Favourites System (`src/js/favorites.js`)**:
  - Save/unsave artworks from gallery cards or directly inside the lightbox.
  - Persisted via `localStorage` (`nexus3d_favorites_v1`) with an in-memory fallback and dedicated Favourites empty state.
- **Full-Screen Lightbox (`src/js/lightbox.js`)**:
  - Smooth GSAP open/close and slide transitions, current index counter (`01 / 04`) synced to the active filtered set, image zoom toggle, creator/license attribution, and license-compliant download support.
  - Full keyboard controls (`ArrowLeft`, `ArrowRight`, `Escape`, and `Tab` focus trapping) plus mobile touch swipe gestures.
- **Responsive & Accessible Engineering**:
  - Zero horizontal overflow across desktop (`1440px`), tablet (`768px`), and mobile (`390px`), mobile navigation drawer, semantic HTML landmarks, ARIA labels/live regions, scroll progress hairline, back-to-top button, and `prefers-reduced-motion` support.

---

## Technologies Used

- **HTML5** â€” Semantic structure, accessible landmarks, and ARIA attributes
- **CSS3** â€” Custom properties, asymmetric CSS Grid, glassmorphism (`backdrop-filter`), responsive media queries
- **JavaScript (ES6+)** â€” Clean modular architecture (`gallery-data.js`, `favorites.js`, `filters.js`, `gallery.js`, `lightbox.js`, `three-scene.js`, `main.js`)
- **Three.js** â€” WebGL 3D floating photography frames, particles, raycasting, and camera parallax
- **GSAP** (`gsap` & `ScrollTrigger`) â€” Entrance choreography, gallery stagger reveals, and lightbox transitions
- **Vite** â€” Development server, asset bundling, and optimized production builds
- **Lucide Icons** â€” Lightweight tree-shaken vector UI icons

---

## Project Structure

```text
Task-1-Image-Gallery/
â”œâ”€â”€ index.html
â”œâ”€â”€ package.json
â”œâ”€â”€ vite.config.js
â”œâ”€â”€ README.md
â”œâ”€â”€ .gitignore
â”œâ”€â”€ public/
â”‚   â””â”€â”€ favicon.svg
â””â”€â”€ src/
    â”œâ”€â”€ assets/
    â”‚   â””â”€â”€ images/           # 24 verified local Public Domain / CC photography assets
    â”œâ”€â”€ css/
    â”‚   â”œâ”€â”€ style.css         # Design tokens, navbar, hero, about, footer
    â”‚   â”œâ”€â”€ gallery.css       # Controls, 3D cards, empty states, lightbox
    â”‚   â””â”€â”€ responsive.css    # Laptop, tablet & mobile breakpoints
    â””â”€â”€ js/
        â”œâ”€â”€ main.js           # Entry point, state wiring, GSAP timelines, navigation
        â”œâ”€â”€ gallery-data.js   # Curated 24-item catalog & verified license metadata
        â”œâ”€â”€ gallery.js        # Card rendering, 3D tilt, skeletons, category tabs
        â”œâ”€â”€ filters.js        # Search, category filtering, sorting, counts
        â”œâ”€â”€ favorites.js      # localStorage persistence with safe fallback
        â”œâ”€â”€ lightbox.js       # Full-screen viewer, keyboard & swipe navigation
        â””â”€â”€ three-scene.js    # Three.js hero scene, raycaster, visibility & WebGL guards
```

---

## Installation & Running Locally

### Prerequisites

- **Node.js** `v18+` (verified with `v26.7.0`) and **npm**

### Setup & Commands

```bash
# 1. Navigate into the project directory
cd Task-1-Image-Gallery

# 2. Install dependencies
npm install

# 3. Start local Vite development server
npm run dev

# 4. Build optimized production bundle (outputs to dist/)
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## Screenshots

Local verification captures (captured from the production `vite preview` bundle in headless Chromium):

- **Desktop 3D Hero (`1440Ã—900`)**: WebGL floating photography frames, cosmic particles, and glassmorphic navigation.
- **Interactive Asymmetric Gallery (`1440Ã—900`)**: Category filter pills with live counts, search bar, sort selector, and 3D tilt cards.
- **Full-Screen Lightbox (`1440Ã—900`)**: High-resolution preview with filtered counter, zoom, open-license download, and attribution bar.
- **Mobile Navigation & Responsive View (`390Ã—844`)**: Slide-down glassmorphic drawer and single-column responsive layout with zero overflow.

*(If you wish to display screenshots directly on GitHub, place your preferred PNG captures under `docs/screenshots/` and link them here before pushing.)*

---

## Image Attributions & Licenses

All 24 photographs are bundled locally from verified **NASA Public Domain** and **Wikimedia Commons** open-licensed sources. Downloads are enabled only for works whose licenses permit redistribution.

| ID | Title | Category | Creator | Source | License |
| --- | --- | --- | --- | --- | --- |
| `nature-01` | Aurora Borealis Over Iceland | Nature | Francisco Diez | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Aurora_Borealis_-_Iceland_-_2_Nov._2013.jpg) | CC BY 2.0 |
| `nature-02` | Alpine Mirror in the Dolomites | Nature | Dreamy Pixel | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lake_Limedes_in_the_Dolomites.jpg) | CC BY 4.0 |
| `nature-03` | VatnajÃ¶kull Sapphire Ice Cavern | Nature | Tetiana Stepanets | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Blue_ice_cave_with_a_meltwater_stream,_Vatnajokull_glacier,_Iceland_(DSC01538).jpg) | CC BY-SA 4.0 |
| `nature-04` | Sandstone Waves of Antelope Canyon | Nature | Andrew Kearns | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Antelope_Canyon_(25778786794).jpg) | CC BY 2.0 |
| `arch-01` | Museum of the Future Atrium | Architecture | ÐÐ»ÐµÐºÑÐ°Ð½Ð´Ñ€ Ð¡Ð¸Ð³Ð°Ñ‡Ñ‘Ð² | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Museum_of_the_Future_(58918).jpg) | CC BY-SA 4.0 |
| `arch-02` | Supertree Grove Canopy | Architecture | Dietmar Rabich | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Singapore_(SG),_Gardens_By_The_Bay_--_2019_--_4725.jpg) | CC BY-SA 4.0 |
| `arch-03` | Skyward Oculus & Tower | Architecture | Rhododendrites | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:One_World_Trade_Center_through_the_Oculus_(91538).jpg) | CC BY-SA 4.0 |
| `arch-04` | Helical Museum Staircase | Architecture | Daniel Lu | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hyogo_Prefectural_Museum_of_Art_spiral_staircase_Kobe_2026_dllu.jpg) | CC BY-SA 4.0 |
| `tech-01` | Cryogenic Quantum Processor | Technology | OJB Quantum | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:IBM_Quantum_System_One.jpg) | CC BY 4.0 |
| `tech-02` | Iridescent Silicon Wafer Die | Technology | Don DeBold | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Colorful_patterns_in_the_wafers_(5900040461).jpg) | CC BY 2.0 |
| `tech-03` | Laser Guide Star Observatory | Technology | ESO / Yuri Beletsky | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laser_Towards_Milky_Ways_Centre.jpg) | CC BY 4.0 |
| `tech-04` | Perseverance Autonomous Mars Rover | Technology | NASA / JPL-Caltech | [NASA Image Library](https://images.nasa.gov/details/PIA23764) | Public Domain (NASA) |
| `space-01` | Cosmic Cliffs of Carina | Space | NASA / ESA / CSA / STScI | [NASA Image Library](https://images.nasa.gov/details/carina_nebula) | Public Domain (NASA) |
| `space-02` | Bubble Nebula NGC 7635 | Space | NASA / GSFC / STScI | [NASA Image Library](https://images.nasa.gov/details/GSFC_20171208_Archive_e000382) | Public Domain (NASA) |
| `space-03` | The Day the Earth Smiled | Space | NASA / JPL-Caltech / SSI | [NASA Image Library](https://images.nasa.gov/details/PIA17172) | Public Domain (NASA) |
| `space-04` | Andromeda Galactic Core | Space | NASA / JPL-Caltech | [NASA Image Library](https://images.nasa.gov/details/PIA15416) | Public Domain (NASA) |
| `abstract-01` | Iridescent Soap Film Refraction | Abstract | Bruce | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%22Suds%22_-_Flickr_-_Iggy..jpg) | CC BY 2.0 |
| `abstract-02` | Deep Cobalt Azurite Specimen | Abstract | Ivar Leidus | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Azurite_-_New_Nevada_Lode,_La_Sal,_Utah,_USA.jpg) | CC BY-SA 4.0 |
| `abstract-03` | Paramagnetic Ferrofluid Peaks | Abstract | Steve Jurvetson | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ferrofluid_in_magnetic_field.jpg) | CC BY 2.0 |
| `abstract-04` | Coherent Fiber Optic Light | Abstract | Oliver Deisenroth | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:LED_Glasfaser.jpg) | CC BY-SA 3.0 |
| `wildlife-01` | Pelagia Noctiluca Medusa | Wildlife | Hans Hillewaert | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pelagia_noctiluca_(Sardinia).jpg) | CC BY-SA 4.0 |
| `wildlife-02` | Kingfisher Launch at Dawn | Wildlife | Giles Laurent | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:037_Common_kingfisher_taking_off_at_Champ-Pittet_Photo_by_Giles_Laurent.jpg) | CC BY-SA 4.0 |
| `wildlife-03` | Ghost of the High Peaks | Wildlife | Tambako The Jaguar | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Snow_leopard_portrait.jpg) | CC BY-SA 2.0 |
| `wildlife-04` | Silent Barn Owl Portrait | Wildlife | Michael GÃ¤bler | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tyto_alba_(Scopoli,_1769).jpg) | CC BY 3.0 |

---

## Author

Developed by **Mohan A.** for the **CodeAlpha Frontend Development Internship (Task 1 â€” Image Gallery)**.
