import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';

import '../css/base.css';
import '../css/layout.css';
import '../css/player.css';
import '../css/visualizer.css';
import '../css/responsive.css';

import gsap from 'gsap';
import { TRACKS } from './data/tracks.js';
import { AudioEngine } from './audio-engine.js';
import { PlaylistManager } from './playlist.js';
import { AudioVisualizer } from './visualizer.js';
import { DiscoverySection } from './discovery.js';
import { ImmersiveMode, initHeroThreeField } from './immersive-mode.js';
import { PlayerController } from './player-controller.js';
import { refreshIcons } from './icons.js';

function initHeroParallax() {
  const stage = document.getElementById('hero-parallax-stage');
  const card = document.getElementById('hero-card-3d');
  if (!stage || !card) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg) translateY(-4px)`;
  });

  stage.addEventListener('pointerleave', () => {
    card.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
}

function initGSAPChoreography() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.fromTo(
    '.hero-copy > *',
    { y: 12, opacity: 0.4 },
    { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }
  );
  gsap.fromTo(
    '.hero-stage',
    { scale: 0.97, opacity: 0.5 },
    { scale: 1, opacity: 1, duration: 0.5, delay: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' }
  );
}

function initLicensingModal() {
  const modal = document.getElementById('license-modal');
  const listEl = document.getElementById('license-list');
  const closeBtn = document.getElementById('btn-close-modal');
  const triggers = [
    document.getElementById('btn-open-credits'),
    document.getElementById('btn-footer-credits'),
    document.getElementById('btn-track-license'),
    document.getElementById('btn-mobile-credits')
  ];

  if (listEl) {
    listEl.innerHTML = TRACKS.map((t) => `
      <div class="license-row">
        <div>
          <strong>${t.title} — ${t.artist}</strong>
          <span>${t.attribution}</span>
        </div>
        <span class="license-badge">${t.license}</span>
      </div>
    `).join('');
  }

  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
  };

  triggers.forEach((btn) => btn?.addEventListener('click', openModal));
  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function initMobileMenu() {
  const btn = document.getElementById('btn-mobile-menu');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
  });

  drawer.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', () => {
      drawer.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

function bootstrap() {
  refreshIcons();

  const audioEngine = new AudioEngine();
  const playlistManager = new PlaylistManager();
  const visualizer = new AudioVisualizer(audioEngine);
  const immersiveMode = new ImmersiveMode(audioEngine);

  let controller = null;

  const discovery = new DiscoverySection({
    onPlayTrack: (trackId) => {
      controller?.selectTrack(trackId, true);
      document.getElementById('player-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    onSelectPlaylist: (playlistId) => {
      controller?.switchPlaylist(playlistId, true);
      document.getElementById('playlist-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  controller = new PlayerController({
    audioEngine,
    playlistManager,
    discovery,
    immersiveMode
  });

  initHeroThreeField(audioEngine);
  initHeroParallax();
  initGSAPChoreography();
  initLicensingModal();
  initMobileMenu();

  // Expose cleanly for automated verification
  window.__AURORA_APP__ = {
    audioEngine,
    playlistManager,
    controller,
    visualizer,
    immersiveMode
  };
}

bootstrap();
