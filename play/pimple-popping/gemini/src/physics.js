// Blemish Simulation, Verlet Ribbon Extrusion, Solid Plugs & Aftercare Physics
// Face coordinate space is normalized around origin (0, 0) with radius ~230px vertically.

export const BLEMISH_SPECS = {
  whitehead: {
    label: 'Ripe Whitehead',
    radius: 10.5,
    sealed: false,
    resistance: 0.75,
    needsPatch: false,
    points: 120,
    hint: 'Ready! Hold Squeeze (1) or Steel Loop (3) for a crisp pop.'
  },
  blackhead: {
    label: 'Oxidized Blackhead',
    radius: 9.2,
    sealed: false,
    resistance: 0.95,
    needsPatch: false,
    points: 140,
    hint: 'Open pore plug. Press with Steel Loop (3) or Squeeze (1).'
  },
  ribbon: {
    label: 'Deep Ribbon Cyst',
    radius: 13.5,
    sealed: true,
    resistance: 2.1,
    needsPatch: true,
    points: 280,
    hint: 'Sealed deep sac! Tap with Lancet (2) first, then hold Squeeze (1) to coil out.'
  },
  milium: {
    label: 'Pearly Milium',
    radius: 8.4,
    sealed: true,
    resistance: 0.85,
    needsPatch: false,
    points: 190,
    hint: 'Firm seed pearl under sealed skin. Tap with Lancet (2), then Loop (3).'
  },
  filament: {
    label: 'Sebaceous Filament',
    radius: 4.8,
    sealed: false,
    resistance: 0.28,
    needsPatch: false,
    points: 45,
    hint: 'Tiny congested pore. Sweep across with Hydro-Vac (4)!'
  },
  angry: {
    label: 'Tender Red Papule',
    radius: 12.2,
    sealed: true,
    resistance: 1.15,
    needsPatch: true,
    points: 230,
    hint: 'Delicate! Lance (2) gently, extract with Loop (3), then apply Star Patch (5).'
  }
};

let nextId = 1;

export function createBlemish({ type, x, y, scale = 1, angle = 0 }) {
  const spec = BLEMISH_SPECS[type] || BLEMISH_SPECS.whitehead;
  const r = spec.radius * scale;
  return {
    id: nextId++,
    type,
    label: spec.label,
    x,
    y,
    radius: r,
    scale,
    angle: angle || (Math.random() * Math.PI * 2),
    sealed: spec.sealed,
    lanced: false,
    extracted: false,
    patched: false,
    needsPatch: spec.needsPatch,
    pressure: 0,         // 0..1 extraction progress
    activeSqueeze: 0,    // live visual indentation 0..1
    irritation: 0,       // 0..1 local redness around pore
    shakeTimer: 0,
    popPulse: 0,
    ribbonId: null,
    ribbonTargetNodes: type === 'ribbon' ? Math.floor(18 + Math.random() * 10) : 0,
    ribbonEmittedNodes: 0,
    points: spec.points
  };
}

// Loose extracted items resting on the skin (ribbons, blackhead plugs, seed pearls, creamy drops)
// Players can swipe them clean with Cotton Wipe (5) or Aloe Mist for tactile satisfaction!
export class ExtractionPhysicsWorld {
  constructor() {
    this.ribbons = [];     // Verlet rope chains coiling onto skin
    this.debris = [];      // Solid plugs, seed pearls, popped cream drops resting on skin
    this.particles = [];   // Flying burst droplets, mist sparkles, floating "+120" popups
    this.patches = [];     // Placed hydrocolloid star/heart patches
    this.longestRibbonMm = 0;
  }

  reset() {
    this.ribbons = [];
    this.debris = [];
    this.particles = [];
    this.patches = [];
    this.longestRibbonMm = 0;
  }

  // Start or extend a Verlet-chain coiling sebum ribbon from a deep pore
  ensureRibbon(blemish, pastelMode = false) {
    let rib = this.ribbons.find((r) => r.id === blemish.ribbonId);
    if (!rib) {
      rib = {
        id: nextId++,
        blemishId: blemish.id,
        anchorX: blemish.x,
        anchorY: blemish.y,
        detached: false,
        thickness: 3.5 * blemish.scale,
        hueSeed: Math.random(),
        pastel: pastelMode,
        opacity: 1,
        beingWiped: false,
        nodes: [
          { x: blemish.x, y: blemish.y, ox: blemish.x, oy: blemish.y }
        ]
      };
      blemish.ribbonId = rib.id;
      this.ribbons.push(rib);
    }
    return rib;
  }

  extrudeRibbonStep(blemish, pastelMode = false) {
    const rib = this.ensureRibbon(blemish, pastelMode);
    // Natural coiling angle that spirals smoothly as more ribbon emerges
    const idx = rib.nodes.length;
    const curlAngle = blemish.angle + idx * 0.52 + Math.sin(idx * 0.7) * 0.35;
    const stepDist = 4.2;

    // Push existing free nodes slightly outward from pore opening
    const head = rib.nodes[0];
    const nx = blemish.x + Math.cos(curlAngle) * stepDist;
    const ny = blemish.y + Math.sin(curlAngle) * stepDist - 1.4;

    // Unshift new node near pore and anchor index 0 at pore until detached
    head.x = nx;
    head.y = ny;
    head.ox = nx - Math.cos(curlAngle) * 1.1;
    head.oy = ny - Math.sin(curlAngle) * 1.1;

    rib.nodes.unshift({
      x: blemish.x,
      y: blemish.y,
      ox: blemish.x,
      oy: blemish.y
    });

    const lengthMm = Number((rib.nodes.length * 0.85).toFixed(1));
    if (lengthMm > this.longestRibbonMm) {
      this.longestRibbonMm = lengthMm;
    }
  }

  detachRibbon(blemish) {
    const rib = this.ribbons.find((r) => r.id === blemish.ribbonId);
    if (rib) {
      rib.detached = true;
      // Give the released root bulb a cheerful little hop
      const root = rib.nodes[0];
      if (root) {
        root.ox = root.x - (Math.random() - 0.5) * 3;
        root.oy = root.y + 3.2;
      }
    }
  }

  // Spawn popped plug / pearl / droplet resting on skin + burst particles
  spawnExtractionResult(blemish) {
    const { type, x, y, scale, angle } = blemish;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle) - 0.45;

    if (type === 'blackhead') {
      // Cylindrical amber plug with dark oxidized cap tipping out next to the pore
      this.debris.push({
        id: nextId++,
        kind: 'plug',
        x: x + dirX * 4,
        y: y + dirY * 4,
        vx: dirX * 42 + (Math.random() - 0.5) * 18,
        vy: -55 - Math.random() * 25,
        z: 2,
        vz: 75,
        rot: angle,
        vrot: (Math.random() - 0.5) * 7,
        size: 5.8 * scale,
        opacity: 1
      });
    } else if (type === 'milium') {
      // Gleaming spherical solid keratin seed pearl that rolls slightly
      this.debris.push({
        id: nextId++,
        kind: 'pearl',
        x,
        y,
        vx: (Math.random() - 0.5) * 65,
        vy: -50 - Math.random() * 25,
        z: 3,
        vz: 95,
        rot: 0,
        vrot: 0,
        size: 4.8 * scale,
        opacity: 1
      });
    } else if (type === 'whitehead' || type === 'angry') {
      // Juicy pop burst! Several creamy droplets fly outward and land on skin
      const count = type === 'angry' ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.9;
        const spd = 38 + Math.random() * 68;
        this.debris.push({
          id: nextId++,
          kind: 'cream',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 22,
          z: 4,
          vz: 85 + Math.random() * 45,
          rot: a,
          vrot: 0,
          size: (3.2 + Math.random() * 2.4) * scale,
          opacity: 1
        });
      }
    } else if (type === 'filament') {
      // Tiny mini rice-grain plug
      this.debris.push({
        id: nextId++,
        kind: 'miniplug',
        x,
        y,
        vx: (Math.random() - 0.5) * 40,
        vy: -38 - Math.random() * 20,
        z: 2,
        vz: 55,
        rot: Math.random() * Math.PI,
        vrot: 4,
        size: 2.9 * scale,
        opacity: 1
      });
    }

    // Celebratory micro-burst ring particles
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const spd = 35 + Math.random() * 55;
      this.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.48,
        maxLife: 0.48,
        size: 2.2 + Math.random() * 2.2,
        color: type === 'filament' ? '#7dd3fc' : '#fde68a'
      });
    }
  }

  spawnVacuumSuctionPlug(blemish, nozzleX, nozzleY) {
    // Filament plug gets sucked right into the hydro-vac nozzle!
    this.particles.push({
      kind: 'suction',
      x: blemish.x,
      y: blemish.y,
      tx: nozzleX,
      ty: nozzleY,
      life: 0.24,
      maxLife: 0.24,
      size: 3.4
    });
  }

  spawnFloatingText(x, y, text, color = '#fffaf3') {
    this.particles.push({
      kind: 'text',
      x,
      y: y - 8,
      vx: 0,
      vy: -28,
      text,
      color,
      life: 0.95,
      maxLife: 0.95
    });
  }

  spawnMistCloud(centerX = 0, centerY = 0) {
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.random() * 190;
      this.particles.push({
        kind: 'mist',
        x: centerX + Math.cos(a) * dist,
        y: centerY + Math.sin(a) * dist,
        vx: (Math.random() - 0.5) * 26,
        vy: -12 - Math.random() * 18,
        life: 0.85 + Math.random() * 0.4,
        maxLife: 1.25,
        size: 14 + Math.random() * 24,
        color: i % 3 === 0 ? '#bbf7d0' : '#e0f2fe'
      });
    }
  }

  addStarPatch(blemish) {
    if (blemish.patched) return false;
    blemish.patched = true;
    blemish.irritation = Math.max(0, blemish.irritation * 0.15);
    const palettes = [
      { fill: '#fde047', stroke: '#eab308', sheen: '#fef9c3' }, // Sunny yellow star
      { fill: '#f9a8d4', stroke: '#ec4899', sheen: '#fce7f3' }, // Pastel pink star
      { fill: '#a5f3fc', stroke: '#06b6d4', sheen: '#ecfeff' }, // Holo aqua star
      { fill: '#c4b5fd', stroke: '#8b5cf6', sheen: '#ede9fe' }  // Lavender star
    ];
    const pal = palettes[this.patches.length % palettes.length];
    this.patches.push({
      id: nextId++,
      blemishId: blemish.id,
      x: blemish.x,
      y: blemish.y,
      size: Math.max(13.5, blemish.radius * 1.45),
      rot: (Math.random() - 0.5) * 0.5,
      popAnim: 1,
      ...pal
    });
    return true;
  }

  // Wipe away extracted debris & detached ribbons near (wx, wy)
  wipeAt(wx, wy, radius = 34) {
    let wipedCount = 0;
    const r2 = radius * radius;

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      const dx = d.x - wx;
      const dy = d.y - wy;
      if (dx * dx + dy * dy <= r2) {
        this.spawnCleanSparkle(d.x, d.y);
        this.debris.splice(i, 1);
        wipedCount++;
      }
    }

    for (let i = this.ribbons.length - 1; i >= 0; i--) {
      const rib = this.ribbons[i];
      if (!rib.detached) continue;
      const hit = rib.nodes.some((n) => {
        const dx = n.x - wx;
        const dy = n.y - wy;
        return dx * dx + dy * dy <= r2;
      });
      if (hit) {
        const mid = rib.nodes[Math.floor(rib.nodes.length / 2)] || rib.nodes[0];
        this.spawnCleanSparkle(mid.x, mid.y);
        this.ribbons.splice(i, 1);
        wipedCount++;
      }
    }

    return wipedCount;
  }

  sweepAllLooseDebris() {
    let count = 0;
    while (this.debris.length > 0) {
      const d = this.debris.pop();
      this.spawnCleanSparkle(d.x, d.y);
      count++;
    }
    for (let i = this.ribbons.length - 1; i >= 0; i--) {
      if (this.ribbons[i].detached) {
        const mid = this.ribbons[i].nodes[0];
        if (mid) this.spawnCleanSparkle(mid.x, mid.y);
        this.ribbons.splice(i, 1);
        count++;
      }
    }
    return count;
  }

  spawnCleanSparkle(x, y) {
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        kind: 'spark',
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 35,
        vy: -20 - Math.random() * 25,
        life: 0.4,
        maxLife: 0.4,
        size: 2.5,
        color: '#86efac'
      });
    }
  }

  step(dt) {
    const clampedDt = Math.min(0.033, dt);

    // 1. Step Verlet Ribbon Physics
    for (const rib of this.ribbons) {
      for (let i = 0; i < rib.nodes.length; i++) {
        if (i === 0 && !rib.detached) {
          rib.nodes[0].x = rib.anchorX;
          rib.nodes[0].y = rib.anchorY;
          continue;
        }
        const n = rib.nodes[i];
        const vx = (n.x - n.ox) * 0.82; // viscous damping so sebum coils smoothly on skin
        const vy = (n.y - n.oy) * 0.82;
        n.ox = n.x;
        n.oy = n.y;
        n.x += vx;
        n.y += vy + 14 * clampedDt; // slight downward settle on face
      }

      // Distance constraints between adjacent ribbon nodes
      const segLen = 3.9;
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < rib.nodes.length - 1; i++) {
          const a = rib.nodes[i];
          const b = rib.nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - segLen) / dist;
          if (i === 0 && !rib.detached) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }
    }

    // 2. Step Solid Debris (plugs, pearls, cream drops)
    for (const d of this.debris) {
      if (d.z > 0 || d.vz > 0) {
        d.x += d.vx * clampedDt;
        d.y += d.vy * clampedDt;
        d.z += d.vz * clampedDt;
        d.vz -= 360 * clampedDt;
        d.rot += d.vrot * clampedDt;
        if (d.z <= 0) {
          d.z = 0;
          if (d.kind === 'pearl') {
            // Seed pearls bounce slightly!
            d.vz = Math.abs(d.vz) * 0.25;
            if (d.vz < 14) d.vz = 0;
            d.vx *= 0.5;
            d.vy *= 0.5;
          } else {
            d.vz = 0;
            d.vx *= 0.15;
            d.vy *= 0.15;
            d.vrot = 0;
          }
        }
      } else {
        d.x += d.vx * clampedDt;
        d.y += d.vy * clampedDt;
        d.vx *= 0.86;
        d.vy *= 0.86;
      }
    }

    // 3. Step Star Patch bounce animation
    for (const p of this.patches) {
      if (p.popAnim > 0) {
        p.popAnim = Math.max(0, p.popAnim - clampedDt * 4.5);
      }
    }

    // 4. Step Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= clampedDt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.kind === 'suction') {
        const t = 1 - pt.life / pt.maxLife;
        pt.x += (pt.tx - pt.x) * (0.25 + t * 0.5);
        pt.y += (pt.ty - pt.y) * (0.25 + t * 0.5);
      } else {
        pt.x += (pt.vx || 0) * clampedDt;
        pt.y += (pt.vy || 0) * clampedDt;
      }
    }
  }
}
