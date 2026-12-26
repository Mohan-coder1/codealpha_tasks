import {
  Activity,
  AlertTriangle,
  Check,
  Compass,
  Disc3,
  Heart,
  Info,
  ListPlus,
  Maximize2,
  Menu,
  Minimize2,
  Music2,
  Pause,
  Play,
  Repeat,
  Search,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
  createIcons
} from 'lucide';

const ICONS = {
  Activity,
  AlertTriangle,
  Check,
  Compass,
  Disc3,
  Heart,
  Info,
  ListPlus,
  Maximize2,
  Menu,
  Minimize2,
  Music2,
  Pause,
  Play,
  Repeat,
  Search,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X
};

export function refreshIcons(root = document) {
  createIcons({
    icons: ICONS,
    root
  });
}

export function setLucideIcon(container, iconName) {
  if (!container) return;
  container.innerHTML = `<i data-lucide="${iconName}"></i>`;
  refreshIcons(container);
}
