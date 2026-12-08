/* ============ Pimple Zen — blemishes & zones ============ */

const BLEMISH_TYPES = {
  whitehead: {
    label: 'whitehead',
    rMin: 12, rMax: 17,
    target: 0.58, tol: 0.13,      // pressure sweet-spot & tolerance
    rate: 0.52,                   // pressure gain per second while held
    score: 100,
    gooColors: ['#fdf6e3', '#f7e9c9', '#f3d9a8', '#fffdf4'],
    headColor: '#fbf0d2',
    stages: 1,
  },
  blackhead: {
    label: 'blackhead',
    rMin: 11, rMax: 15,
    target: 0.72, tol: 0.10,
    rate: 0.42,
    score: 150,
    gooColors: ['#e8d3b8', '#d9bd9a', '#8a6a52', '#f2e4cf'],
    headColor: '#33221a',
    stages: 1,
  },
  cyst: {
    label: 'cyst',
    rMin: 20, rMax: 28,
    target: 0.62, tol: 0.15,
    rate: 0.34,
    score: 250,
    gooColors: ['#f4c9c2', '#e8a89e', '#d98878', '#fbe3da'],
    headColor: '#b06a80',
    stages: 3,                     // needs several strong squeezes
  },
  ingrown: {
    label: 'ingrown hair',
    rMin: 7, rMax: 10,
    target: 0.46, tol: 0.16,
    rate: 0.62,
    score: 80,
    gooColors: ['#fdf3d9', '#f2ddb4'],
    headColor: '#e8b46a',
    stages: 1,
  },
};

const ZONES = [
  {
    id: 'cheek', name: 'Cheek', sub: 'gentle start',
    skin: ['#eec39d', '#d9a67c', '#c08a60'],
    pores: 260, hairs: 8, blotches: 10,
    spawns: [['whitehead', 8], ['ingrown', 2]],
  },
  {
    id: 'forehead', name: 'Forehead', sub: 'the shiny zone',
    skin: ['#e9bd97', '#d3a077', '#ba865e'],
    pores: 320, hairs: 26, blotches: 8,
    spawns: [['whitehead', 5], ['blackhead', 6]],
  },
  {
    id: 'nose', name: 'Nose', sub: 'blackhead central',
    skin: ['#eab58e', '#d49b72', '#b97f57'],
    pores: 520, hairs: 14, blotches: 12,
    spawns: [['blackhead', 7], ['whitehead', 3], ['cyst', 2]],
  },
  {
    id: 'chin', name: 'Chin & jaw', sub: 'stubborn territory',
    skin: ['#e2b28c', '#cd9a71', '#b2805a'],
    pores: 300, hairs: 42, blotches: 9,
    spawns: [['ingrown', 6], ['whitehead', 5], ['cyst', 2]],
  },
  {
    id: 'back', name: 'The Back', sub: 'final boss terrain',
    skin: ['#d9a97f', '#c4926a', '#a97a54'],
    pores: 380, hairs: 70, blotches: 14,
    spawns: [['cyst', 4], ['whitehead', 6], ['blackhead', 6]],
  },
];

class Pimple {
  constructor(x, y, typeKey) {
    const T = BLEMISH_TYPES[typeKey];
    this.typeKey = typeKey;
    this.T = T;
    this.x = x;
    this.y = y;
    this.r = U.rand(T.rMin, T.rMax);
    this.stages = T.stages;
    this.stageMax = T.stages;
    this.target = T.target;
    this.tol = T.tol;
    this.pressure = 0;
    this.inflamed = false;        // released past the green zone
    this.angryHold = false;       // currently over-held (ring flashing red)
    this.held = false;
    this.hovered = false;
    this.alive = true;
    this.phase = U.rand(0, U.TAU);
    this.wobble = 0;              // squeeze visual squash amount
    this.dripTimer = 0;
    this.seedTilt = U.rand(-0.35, 0.35);
    this.spawnT = 0;                    // grow-in animation when spawned
  }

  get ripeFrac() { return this.pressure / this.target; }

  /* Pressure at which gunk starts emerging (ingrowns never ooze). */
  oozeStart() {
    if (this.typeKey === 'blackhead') return 0.34;
    if (this.typeKey === 'ingrown') return Infinity;
    return 0.16;
  }

  /* 0..1 how much gunk is currently being pushed out */
  oozeAmount() {
    const s = this.oozeStart();
    if (!isFinite(s) || this.pressure <= s) return 0;
    return U.clamp((this.pressure - s) / (0.98 - s), 0, 1);
  }

  /* returns one of: null | 'perfect' | 'partial' | 'angry' */
  release() {
    const p = this.pressure;
    if (p < this.target - this.tol) return 'partial';
    if (p <= this.target + this.tol) return 'perfect';
    return 'angry';               // over-squeezed but let go in time-ish
  }

  update(dt, time, fx) {
    this.spawnT = Math.min(1, this.spawnT + dt * 2.4);
    // idle pulsing & squeeze squash easing
    const pulse = 1 + Math.sin(time * 2.1 + this.phase) * (this.hovered || this.held ? 0.045 : 0.02);
    this.pulse = pulse;
    const targetSquash = this.held ? U.clamp(this.pressure, 0, 1) : 0;
    this.wobble = U.lerp(this.wobble, targetSquash, 1 - Math.pow(0.001, dt));

    if (this.held && this.alive) {
      // pressure builds; eases slightly faster as it goes (gives urgency)
      const rate = this.T.rate * (0.65 + this.pressure * 0.8);
      this.pressure = Math.min(this.pressure + rate * dt, 1.08);

      if (this.pressure > this.target + this.tol && !this.angryHold) {
        this.angryHold = true;    // entered the red — must let go or it blows
      }

      // strain drips scale with how hard the gunk is moving
      const ooze = this.oozeAmount();
      this.dripTimer -= dt;
      if (ooze > 0.1 && this.dripTimer <= 0) {
        this.dripTimer = U.lerp(0.32, 0.07, ooze);
        fx.drip(
          this.x + U.rand(-this.r * 0.5, this.r * 0.5),
          this.y + this.r * U.rand(0.3, 0.6),
          U.pick(this.T.gooColors),
          ooze > 0.6 ? 2 : 1
        );
      }
    }
  }

  /* --- rendering ------------------------------------------------- */

  draw(ctx, time) {
    if (!this.alive) return;
    const grow = U.easeOutCubic(this.spawnT);
    const r = this.r * (this.pulse || 1) * (0.35 + 0.65 * grow);
    const squashY = 1 - this.wobble * 0.22;
    const squashX = 1 + this.wobble * 0.1;

    ctx.save();
    ctx.globalAlpha = grow;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.seedTilt * 0.15);

    const infl = U.clamp(this.inflamLevel(), 0, 1);

    // angry halo (inflamed skin around it)
    if (infl > 0.02) {
      const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.6);
      halo.addColorStop(0, `rgba(211, 74, 54, ${0.28 * infl})`);
      halo.addColorStop(1, 'rgba(211, 74, 54, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.6, 0, U.TAU);
      ctx.fill();
    }

    // soft contact shadow
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#5a2f18';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.55, r * 1.05, r * 0.42, 0, 0, U.TAU);
    ctx.fill();
    ctx.restore();

    // raised dome body
    const bodyG = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.12, 0, 0, r * 1.15);
    bodyG.addColorStop(0, this.mix('#f7d9bd', '#f0a08a', infl));
    bodyG.addColorStop(0.55, this.mix('#e8b491', '#dd8a6d', infl));
    bodyG.addColorStop(1, this.mix('#c98d64', '#c05f47', infl));
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * squashX, r * squashY, 0, 0, U.TAU);
    ctx.fill();

    // rim darkening for volume
    ctx.strokeStyle = 'rgba(120, 60, 30, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // the head / core, per type
    this.drawHead(ctx, r, time);

    // gunk welling out while squeezing — the satisfying part
    this.drawOoze(ctx, r, time);

    // specular highlight
    ctx.save();
    ctx.globalAlpha = 0.55 * (1 - this.wobble * 0.5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.18, r * 0.11, -0.6, 0, U.TAU);
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // pressure ring (only when engaged)
    if (this.held || this.hovered) this.drawRing(ctx, r);
  }

  drawHead(ctx, r, time) {
    const T = this.T;
    switch (this.typeKey) {
      case 'whitehead': {
        const hr = r * 0.52;
        const g = ctx.createRadialGradient(-hr * 0.3, -hr * 0.35, hr * 0.1, 0, 0, hr);
        g.addColorStop(0, '#fffdf2');
        g.addColorStop(0.7, T.headColor);
        g.addColorStop(1, '#e3c491');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, r * 0.05, hr, 0, U.TAU);
        ctx.fill();
        break;
      }
      case 'blackhead': {
        // dark plugged pore with a ring of inflammation
        const hr = r * 0.42;
        ctx.strokeStyle = 'rgba(150, 80, 50, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, r * 0.05, hr + 1.6, 0, U.TAU);
        ctx.stroke();
        const g = ctx.createRadialGradient(0, r * 0.05, 0, 0, r * 0.05, hr);
        g.addColorStop(0, '#1d120c');
        g.addColorStop(0.75, T.headColor);
        g.addColorStop(1, '#4a3021');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, r * 0.05, hr, 0, U.TAU);
        ctx.fill();
        // tiny sebaceous filaments around larger blackheads
        if (r > 8.5) {
          ctx.strokeStyle = 'rgba(90, 55, 35, 0.28)';
          ctx.lineWidth = 0.8;
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * U.TAU + this.phase;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (hr + 2.4), Math.sin(a) * (hr + 2.4) + r * 0.05);
            ctx.lineTo(Math.cos(a) * (hr + 5.5), Math.sin(a) * (hr + 5.5) + r * 0.05);
            ctx.stroke();
          }
        }
        break;
      }
      case 'cyst': {
        // dusky bluish-purple swollen area with a faint point
        const hr = r * 0.6;
        const g = ctx.createRadialGradient(0, 0, hr * 0.15, 0, 0, hr);
        g.addColorStop(0, 'rgba(230, 170, 185, 0.9)');
        g.addColorStop(0.6, 'rgba(176, 106, 128, 0.55)');
        g.addColorStop(1, 'rgba(150, 80, 100, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, r * 0.04, hr, 0, U.TAU);
        ctx.fill();
        // stage cracks appear as it gets worked on
        const worked = this.stageMax - this.stages;
        if (worked > 0) {
          ctx.strokeStyle = 'rgba(120, 45, 45, 0.5)';
          ctx.lineWidth = 1;
          for (let i = 0; i < worked * 2; i++) {
            const a = this.phase + i * 2.4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
            ctx.quadraticCurveTo(
              Math.cos(a + 0.4) * r * 0.5, Math.sin(a + 0.4) * r * 0.5,
              Math.cos(a + 0.2) * r * 0.78, Math.sin(a + 0.2) * r * 0.78
            );
            ctx.stroke();
          }
        }
        break;
      }
      case 'ingrown': {
        // small bump with a curly hair peeking out
        const hr = r * 0.3;
        ctx.fillStyle = 'rgba(255, 240, 210, 0.85)';
        ctx.beginPath();
        ctx.arc(0, 0, hr, 0, U.TAU);
        ctx.fill();
        ctx.strokeStyle = '#7a4a22';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, hr * 0.4);
        ctx.bezierCurveTo(r * 0.5, -r * 0.3, -r * 0.5, -r * 0.8, r * 0.15, -r * 1.15);
        ctx.stroke();
        break;
      }
    }
  }

  /* Extruded thread of gunk pushed out of the pore while squeezing —
     always one single strand. Blackheads show cream sebum with the dark
     oxidized plug at the head of the thread (it exited first); the dark
     zone shrinks toward the tip as fresh clean gunk pushes through. */
  drawOoze(ctx, r, time) {
    const o = this.oozeAmount();
    if (o <= 0.02) return;
    ctx.save();

    // per-type palette & thickness
    let thick, bodyCol, shadeCol, darkCol = null;
    if (this.typeKey === 'cyst') {
      thick = 1.5; bodyCol = '#f9e0d8'; shadeCol = '#dd9c8e';
    } else if (this.typeKey === 'blackhead') {
      thick = 1.15; bodyCol = '#fdf5e4'; shadeCol = '#e6cfa2';
      darkCol = '#2a1a11';
    } else {
      thick = 1.15; bodyCol = '#fffbee'; shadeCol = '#ead19e';
    }

    const jiggle = 1 + Math.sin(time * 7 + this.phase) * 0.05;

    // wet smear welling around the pore
    const spread = r * (0.55 + 0.85 * o) * jiggle;
    const pool = ctx.createRadialGradient(0, r * 0.15, 0, 0, r * 0.15, spread);
    pool.addColorStop(0, bodyCol);
    pool.addColorStop(0.55, shadeCol);
    pool.addColorStop(1, 'rgba(240,220,180,0)');
    ctx.globalAlpha = 0.4 + 0.4 * o;
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.15, spread, spread * 0.8, 0, 0, U.TAU);
    ctx.fill();

    // --- build one string as a chain of circles along a curving path ---
    // origin/dir in px; wave ripple grows toward the free end so it feels alive;
    // `curl` bends the far end over so the silhouette never reads as a straight tube
    const baseRad = r * 0.78 * thick * (0.35 + 0.65 * o);
    const buildString = (ox, oy, dirX, dirY, len, waveAmp, radScale, steps, phaseOff, curl) => {
      const perpX = -dirY, perpY = dirX;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = len * t;
        const lat = Math.sin(t * 4.5 + phaseOff + time * 2.4) * waveAmp * o * t
                  + (curl || 0) * t * t * t;
        const px = ox + dirX * along + perpX * lat;
        const py = oy + dirY * along + perpY * lat;
        // lumpy organic profile — folds & bulges like real extruded paste,
        // never a smooth uniform cylinder
        let rad = baseRad * radScale
                * (1 - 0.38 * Math.pow(t, 1.25))
                * (1 + 0.17 * Math.sin(t * 13 + phaseOff * 1.5));
        pts.push({ x: px, y: py, r: Math.max(rad, 0.8), t });
      }
      return pts;
    };

    // main thread: hangs down, leans per-blemish, sways slowly like pendulum,
    // curls gently at the far end (direction fixed per blemish)
    const len = r * (0.7 + 6.5 * o) * jiggle;
    const sway = Math.sin(time * 2.1 + this.phase) * r * 0.35 * o;
    const drift = Math.sin(this.seedTilt * 3 + 1) * r * 0.7;
    const lean = (drift + sway) / Math.max(len, 1);   // expressed as dir tilt
    const norm = Math.sqrt(lean * lean + 1);
    const curlDir = Math.sin(this.seedTilt * 5 + 2) > 0 ? 1 : -1;
    const mainPts = buildString(
      0, r * 0.1, lean / norm, 1 / norm,
      len, r * 0.2, 1, 28, this.phase * 2, r * 0.65 * curlDir
    );

    // irregular end: a small asymmetric splat cluster, like gunk breaking
    // off and smearing — deliberately lopsided so nothing reads as a neat bulb
    const tipP = mainPts[mainPts.length - 1];
    const tr = tipP.r;
    mainPts.push(
      { x: tipP.x + tr * 0.55, y: tipP.y + tr * 0.10, r: tr * 0.80, t: 1 },
      { x: tipP.x - tr * 0.30, y: tipP.y + tr * 0.40, r: tr * 0.55, t: 1 },
      { x: tipP.x + tr * 0.15, y: tipP.y + tr * 0.85, r: tr * 0.38, t: 1 },
    );

    const allPts = mainPts;

    // blackhead: the dark oxidized plug sits at the HEAD of the thread (it
    // exited first); fresh cream sebum pushes out behind it, so the dark zone
    // stays confined to the leading tip and shrinks as clean gunk arrives
    const darkFrom = darkCol ? U.lerp(0.5, 0.75, o) : 2;

    // 1) contour shadow — separates the goo from the skin
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = 'rgb(110, 62, 32)';
    for (const p of allPts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y + p.r * 0.24 + 1.6, p.r * 1.18, 0, U.TAU);
      ctx.fill();
    }

    // 2) shaded under-edge
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = shadeCol;
    for (const p of allPts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y + p.r * 0.18, p.r * 1.04, 0, U.TAU);
      ctx.fill();
    }

    // 3) body pass — cream sebum with the dark plug at the leading head
    for (const p of allPts) {
      let col = bodyCol;
      if (darkCol && p.t >= darkFrom) {
        col = this.mix(shadeCol, darkCol, U.clamp((p.t - darkFrom) / 0.15, 0, 1));
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, U.TAU);
      ctx.fill();
    }

    // 4) wet highlight along the upper-left (skips the dark plug head)
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffffff';
    for (const p of allPts) {
      if (p.r < 1.4) continue;
      if (darkCol && p.t >= darkFrom) continue;
      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.34, p.y - p.r * 0.34, p.r * 0.36, 0, U.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  drawRing(ctx, r) {
    const R = r + 12;
    const t0 = -Math.PI / 2;
    const engage = this.held;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineCap = 'round';

    // dark contrast base so the ring reads clearly on any skin tone
    ctx.globalAlpha = engage ? 1 : 0.5;
    ctx.strokeStyle = 'rgba(28, 14, 6, 0.55)';
    ctx.lineWidth = engage ? 10 : 7;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, U.TAU);
    ctx.stroke();

    // release window — green means "let go here"
    const a0 = t0 + (this.target - this.tol) * U.TAU;
    const a1 = t0 + Math.min(this.target + this.tol, 1) * U.TAU;
    const win = this.angryHold ? '255,110,90' : '110,255,196';
    // soft glow under-layer
    ctx.strokeStyle = `rgba(${win},${engage ? 0.4 : 0.25})`;
    ctx.lineWidth = engage ? 17 : 12;
    ctx.beginPath();
    ctx.arc(0, 0, R, a0, a1);
    ctx.stroke();
    // crisp zone arc
    ctx.strokeStyle = `rgba(${win},${engage ? 1 : 0.85})`;
    ctx.lineWidth = engage ? 9 : 6;
    ctx.beginPath();
    ctx.arc(0, 0, R, a0, a1);
    ctx.stroke();

    // pressure fill + knob at the tip
    if (engage && this.pressure > 0.005) {
      const flash = this.angryHold ? (Math.sin(performance.now() / 60) > 0 ? 0.55 : 1) : 1;
      ctx.globalAlpha = flash;
      const pg = ctx.createLinearGradient(-R, -R, R, R);
      pg.addColorStop(0, '#ffe3b8');
      pg.addColorStop(1, this.angryHold ? '#ff6a55' : '#ffb38a');
      ctx.strokeStyle = pg;
      ctx.lineWidth = 6;
      const pEnd = t0 + U.clamp(this.pressure, 0, 1) * U.TAU;
      ctx.beginPath();
      ctx.arc(0, 0, R, t0, pEnd);
      ctx.stroke();
      // knob marks exactly where the pressure is right now
      const kx = Math.cos(pEnd) * R, ky = Math.sin(pEnd) * R;
      ctx.fillStyle = '#fff7ea';
      ctx.strokeStyle = 'rgba(28, 14, 6, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(kx, ky, 5, 0, U.TAU);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  inflamLevel() {
    let level = this.inflamed ? 0.55 : 0;
    if (this.angryHold) level += 0.45;
    return level;
  }

  /* crude color mix helper: hex a -> hex b by t */
  mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(U.lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
    const g = Math.round(U.lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
    const bl = Math.round(U.lerp(pa & 255, pb & 255, t));
    return `rgb(${r},${g},${bl})`;
  }
}
