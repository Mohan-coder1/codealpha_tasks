import * as THREE from 'three';

/**
 * Subtle ambient 3D particle universe behind the Hero & Studio.
 */
export function initHeroThreeField(audioEngine) {
  const canvas = document.getElementById('hero-three-canvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 14;

  const count = 420;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorA = new THREE.Color('#8B5CF6');
  const colorB = new THREE.Color('#55D6FF');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14;

    const c = colorA.clone().lerp(colorB, Math.random());
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 1.1;
  }, { passive: true });

  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();

  const animate = () => {
    requestAnimationFrame(animate);
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    const energy = audioEngine.getBandEnergy();

    if (!reduced) {
      points.rotation.y = t * 0.03 + mouseX * 0.14;
      points.rotation.x = Math.sin(t * 0.12) * 0.06 - mouseY * 0.1;
      material.size = 0.08 + energy.bass * 0.07;
      material.opacity = 0.52 + energy.overall * 0.35;
    }
    renderer.render(scene, camera);
  };
  animate();

  return { renderer, scene };
}

/**
 * Full-Screen Immersive Mode with Three.js Sound-Reactive Sphere & Aurora Rings.
 */
export class ImmersiveMode {
  constructor(audioEngine) {
    this.audioEngine = audioEngine;
    this.overlay = document.getElementById('immersive-overlay');
    this.canvas = document.getElementById('immersive-three-canvas');
    this.haloEl = document.getElementById('immersive-halo');
    this.isOpen = false;

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.sphere = null;
    this.basePositions = null;
    this.ringA = null;
    this.ringB = null;
    this.rafId = null;
    this.clock = new THREE.Clock();
  }

  _initThree() {
    if (this.renderer || !this.canvas) return;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.z = 8.5;

    // Reactive 3D Particle Sphere
    const particleCount = 1100;
    const pos = new Float32Array(particleCount * 3);
    const cols = new Float32Array(particleCount * 3);
    const colA = new THREE.Color('#8B5CF6');
    const colB = new THREE.Color('#55D6FF');

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const rad = 2.4;
      pos[i * 3] = Math.cos(theta) * r * rad;
      pos[i * 3 + 1] = y * rad;
      pos[i * 3 + 2] = Math.sin(theta) * r * rad;

      const c = colA.clone().lerp(colB, (y + 1) * 0.5);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }

    this.basePositions = new Float32Array(pos);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.sphere = new THREE.Points(geo, mat);
    this.scene.add(this.sphere);

    // Concentric Aurora Rings
    const ringGeoA = new THREE.TorusGeometry(3.25, 0.014, 12, 100);
    const ringMatA = new THREE.MeshBasicMaterial({ color: '#55D6FF', transparent: true, opacity: 0.35 });
    this.ringA = new THREE.Mesh(ringGeoA, ringMatA);
    this.ringA.rotation.x = Math.PI * 0.36;
    this.scene.add(this.ringA);

    const ringGeoB = new THREE.TorusGeometry(3.8, 0.012, 12, 100);
    const ringMatB = new THREE.MeshBasicMaterial({ color: '#8B5CF6', transparent: true, opacity: 0.3 });
    this.ringB = new THREE.Mesh(ringGeoB, ringMatB);
    this.ringB.rotation.y = Math.PI * 0.25;
    this.scene.add(this.ringB);

    window.addEventListener('resize', () => this._resize());
    this._resize();
  }

  _resize() {
    if (!this.renderer || !this.camera) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  open() {
    if (!this.overlay || this.isOpen) return;
    this.isOpen = true;
    this.overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    this._initThree();
    this._resize();
    this._startLoop();
  }

  close() {
    if (!this.overlay || !this.isOpen) return;
    this.isOpen = false;
    this.overlay.hidden = true;
    document.body.style.overflow = '';
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  _startLoop() {
    if (this.rafId) return;
    const render = () => {
      if (!this.isOpen) return;
      this.rafId = requestAnimationFrame(render);
      const t = this.clock.getElapsedTime();
      const energy = this.audioEngine.getBandEnergy();

      if (this.haloEl) {
        const haloScale = 1 + energy.bass * 0.28;
        this.haloEl.style.transform = `scale(${haloScale.toFixed(3)})`;
      }

      if (this.renderer && this.sphere && this.basePositions) {
        const posAttr = this.sphere.geometry.attributes.position;
        const arr = posAttr.array;
        const bassPush = energy.bass * 0.65;
        const trebleRipple = energy.treble * 0.25;

        for (let i = 0; i < arr.length; i += 3) {
          const bx = this.basePositions[i];
          const by = this.basePositions[i + 1];
          const bz = this.basePositions[i + 2];
          const wave = Math.sin(t * 2.2 + bx * 1.4 + by * 1.4) * (0.04 + trebleRipple);
          const scale = 1 + bassPush + wave;
          arr[i] = bx * scale;
          arr[i + 1] = by * scale;
          arr[i + 2] = bz * scale;
        }
        posAttr.needsUpdate = true;

        this.sphere.rotation.y = t * 0.16;
        this.sphere.rotation.z = Math.sin(t * 0.2) * 0.15;

        const ringScale = 1 + energy.mid * 0.22;
        this.ringA.scale.setScalar(ringScale);
        this.ringA.rotation.z = t * 0.25;
        this.ringB.scale.setScalar(1 + energy.bass * 0.3);
        this.ringB.rotation.x = t * 0.18;

        this.renderer.render(this.scene, this.camera);
      }
    };
    this.rafId = requestAnimationFrame(render);
  }
}
