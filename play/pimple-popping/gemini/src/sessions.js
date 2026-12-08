// Curated Spa Client Sessions & Procedural Endless Zen Pore Spawner
import { createBlemish } from './physics.js';

export const SPA_SESSIONS = [
  {
    id: 'nose-reset',
    tag: 'Session 1 · Quick Hook',
    title: 'The Nose Bridge Reset',
    palette: 'ivory',
    initialZoom: 1.48,
    initialCamY: 12,
    endless: false,
    description: 'Oxidized nose-crease blackheads, ripe T-zone whiteheads, and a satisfying cluster of micro-filaments.',
    buildBlemishes() {
      const list = [
        // Juicy ripe whiteheads right near T-zone / nose
        { type: 'whitehead', x: -34, y: -102, scale: 1.08 },
        { type: 'whitehead', x: 26, y: -116, scale: 1.0 },
        { type: 'whitehead', x: -58, y: 18, scale: 1.05 },
        // Classic alar-crease & nose-side oxidized blackheads
        { type: 'blackhead', x: -24, y: 36, scale: 1.05 },
        { type: 'blackhead', x: 25, y: 38, scale: 1.05 },
        { type: 'blackhead', x: -19, y: 16, scale: 0.96 },
        { type: 'blackhead', x: 20, y: 18, scale: 0.96 },
        // Bonus introductory curly ribbon on upper cheek!
        { type: 'ribbon', x: 64, y: 22, scale: 1.02 }
      ];

      // Nose bridge & tip sebaceous filament cluster (perfect for Hydro-Vac!)
      const noseDots = [
        [-8, -6], [7, -4], [0, 5], [-10, 12], [10, 13],
        [-5, 22], [6, 23], [0, 31], [-11, 35], [11, 36],
        [-5, 43], [5, 43]
      ];
      for (const [nx, ny] of noseDots) {
        list.push({ type: 'filament', x: nx, y: ny, scale: 1 });
      }
      return list.map(createBlemish);
    }
  },
  {
    id: 'cheek-ribbons',
    tag: 'Session 2 · Ribbon ASMR',
    title: 'Cheek Ribbon Glow-Up',
    palette: 'honey',
    initialZoom: 1.25,
    initialCamY: 16,
    endless: false,
    description: 'Deep coiling ribbon cysts, ripe cheek whiteheads, and tender papules craving soothing Star Patches.',
    buildBlemishes() {
      return [
        { type: 'ribbon', x: -94, y: 12, scale: 1.12 },
        { type: 'ribbon', x: 88, y: 6, scale: 1.1 },
        { type: 'ribbon', x: -72, y: 58, scale: 1.02 },
        { type: 'angry', x: 98, y: 52, scale: 1.06 },
        { type: 'angry', x: -108, y: 44, scale: 1.02 },
        { type: 'whitehead', x: -64, y: -12, scale: 1.05 },
        { type: 'whitehead', x: 68, y: -15, scale: 1.0 },
        { type: 'whitehead', x: 76, y: 82, scale: 0.98 },
        { type: 'blackhead', x: -24, y: 40, scale: 1.0 },
        { type: 'blackhead', x: 24, y: 40, scale: 1.0 }
      ].map(createBlemish);
    }
  },
  {
    id: 'milia-chin',
    tag: 'Session 3 · Precision',
    title: 'Pearly Milia & Chin Detox',
    palette: 'caramel',
    initialZoom: 1.22,
    initialCamY: 22,
    endless: false,
    description: 'Delicate seed-pearl milia around the cheekbones plus congested chin pores and deep extractions.',
    buildBlemishes() {
      const list = [
        // Pearly milia around upper cheekbones / temples
        { type: 'milium', x: -108, y: -18, scale: 1.08 },
        { type: 'milium', x: -84, y: -6, scale: 1.0 },
        { type: 'milium', x: 105, y: -16, scale: 1.08 },
        { type: 'milium', x: 86, y: -4, scale: 1.0 },
        // Deep chin & jawline blemishes
        { type: 'ribbon', x: -28, y: 164, scale: 1.12 },
        { type: 'angry', x: 32, y: 162, scale: 1.05 },
        { type: 'whitehead', x: 0, y: 178, scale: 1.06 },
        { type: 'blackhead', x: -46, y: 148, scale: 1.0 },
        { type: 'blackhead', x: 48, y: 148, scale: 1.0 }
      ];
      // Chin crease filament cluster
      for (const [cx, cy] of [[-14, 146], [-5, 148], [5, 148], [14, 146], [-9, 155], [0, 156], [9, 155]]) {
        list.push({ type: 'filament', x: cx, y: cy, scale: 1 });
      }
      return list.map(createBlemish);
    }
  },
  {
    id: 'full-glass-skin',
    tag: 'Session 4 · Grand Spa',
    title: 'Full-Face Glass Skin Ritual',
    palette: 'rose',
    initialZoom: 1.05,
    initialCamY: 8,
    endless: false,
    description: 'The ultimate full-face dermatology makeover across forehead, nose, cheeks, and chin.',
    buildBlemishes() {
      const list = [
        // Forehead
        { type: 'whitehead', x: -48, y: -124, scale: 1.04 },
        { type: 'ribbon', x: 12, y: -132, scale: 1.08 },
        { type: 'blackhead', x: 56, y: -116, scale: 1.0 },
        // Cheeks
        { type: 'milium', x: -110, y: -12, scale: 1.05 },
        { type: 'ribbon', x: -88, y: 32, scale: 1.14 },
        { type: 'angry', x: -66, y: 74, scale: 1.04 },
        { type: 'milium', x: 108, y: -10, scale: 1.05 },
        { type: 'ribbon', x: 92, y: 34, scale: 1.12 },
        { type: 'whitehead', x: 68, y: 76, scale: 1.05 },
        // Nose blackheads
        { type: 'blackhead', x: -24, y: 38, scale: 1.04 },
        { type: 'blackhead', x: 24, y: 38, scale: 1.04 },
        // Chin
        { type: 'angry', x: -22, y: 168, scale: 1.05 },
        { type: 'whitehead', x: 24, y: 168, scale: 1.05 }
      ];
      for (const [nx, ny] of [[-7, 10], [7, 10], [0, 20], [-9, 28], [9, 28], [0, 36], [-6, 44], [6, 44]]) {
        list.push({ type: 'filament', x: nx, y: ny, scale: 1 });
      }
      return list.map(createBlemish);
    }
  },
  {
    id: 'endless-zen',
    tag: 'Endless ♾️ · Pure Stress Relief',
    title: 'Endless Zen Freeplay',
    palette: 'ivory',
    initialZoom: 1.12,
    initialCamY: 10,
    endless: true,
    description: 'Zero pressure, infinite soothing pops! Spawn fresh blemishes or curly ribbon cysts anytime.',
    buildBlemishes() {
      return generateRandomFaceBlemishes(14);
    }
  }
];

// Safe anatomical face zones (avoiding eyes, eyebrows, nostrils, and lips!)
const SAFE_SPAWN_ZONES = [
  { xMin: -72, xMax: 72, yMin: -142, yMax: -98, types: ['whitehead', 'blackhead', 'ribbon'] }, // Forehead
  { xMin: -128, xMax: -56, yMin: -10, yMax: 84, types: ['whitehead', 'ribbon', 'milium', 'angry', 'blackhead'] }, // Left Cheek
  { xMin: 56, xMax: 128, yMin: -10, yMax: 84, types: ['whitehead', 'ribbon', 'milium', 'angry', 'blackhead'] },   // Right Cheek
  { xMin: -25, xMax: 25, yMin: -6, yMax: 44, types: ['blackhead', 'filament'] }, // Nose Bridge
  { xMin: -46, xMax: 46, yMin: 146, yMax: 184, types: ['whitehead', 'ribbon', 'angry', 'blackhead'] } // Chin
];

export function generateRandomFaceBlemishes(count = 8, forcedType = null, existing = []) {
  const results = [];
  let attempts = 0;
  while (results.length < count && attempts < count * 18) {
    attempts++;
    const zone = SAFE_SPAWN_ZONES[Math.floor(Math.random() * SAFE_SPAWN_ZONES.length)];
    const x = zone.xMin + Math.random() * (zone.xMax - zone.xMin);
    const y = zone.yMin + Math.random() * (zone.yMax - zone.yMin);
    const type = forcedType || zone.types[Math.floor(Math.random() * zone.types.length)];

    // Keep nice spacing from existing unextracted pores
    const minDist = type === 'filament' ? 11 : 25;
    const collides = [...existing, ...results].some((b) => {
      if (b.extracted && b.patched) return false;
      return Math.hypot(b.x - x, b.y - y) < minDist;
    });
    if (collides) continue;

    results.push(createBlemish({
      type,
      x: Math.round(x),
      y: Math.round(y),
      scale: 0.94 + Math.random() * 0.2
    }));
  }
  return results;
}
