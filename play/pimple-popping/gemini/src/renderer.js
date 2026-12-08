// HiDPI 2.5D Sculpted Spa Face, Macro Pore Shader, Verlet Ribbon & Tool Renderer

export const SKIN_PALETTES = {
  ivory: {
    base: '#F5D3BD',
    mid: '#EAC0A6',
    shadow: '#CFA085',
    deepShadow: '#AD7C62',
    highlight: '#FFF0E5',
    blush: 'rgba(228, 118, 108, 0.22)',
    lipTop: '#D9867F',
    lipBot: '#E59890',
    brow: '#5B4237',
    headband: '#F9E2E7',
    headbandStroke: '#E2BAC4'
  },
  honey: {
    base: '#ECC09B',
    mid: '#DDA980',
    shadow: '#BE865E',
    deepShadow: '#9B6542',
    highlight: '#FFEAD6',
    blush: 'rgba(219, 102, 88, 0.23)',
    lipTop: '#C9726A',
    lipBot: '#D8857C',
    brow: '#463025',
    headband: '#DFF2E6',
    headbandStroke: '#B8DAC5'
  },
  caramel: {
    base: '#C98E67',
    mid: '#B57952',
    shadow: '#935B38',
    deepShadow: '#714123',
    highlight: '#E6B594',
    blush: 'rgba(196, 78, 72, 0.24)',
    lipTop: '#A45552',
    lipBot: '#B86862',
    brow: '#2F1D15',
    headband: '#E6E1FA',
    headbandStroke: '#C5BCEB'
  },
  rose: {
    base: '#F2C9B8',
    mid: '#E4B3A0',
    shadow: '#C6917D',
    deepShadow: '#A26F5C',
    highlight: '#FFEDE6',
    blush: 'rgba(230, 112, 118, 0.24)',
    lipTop: '#D37D82',
    lipBot: '#E19397',
    brow: '#523B35',
    headband: '#FEF0C7',
    headbandStroke: '#E5CE8F'
  }
};

export class FaceSpaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = 800;
    this.height = 600;

    // Camera state in face coordinates (face center = 0,0; head is ~360x470)
    this.cam = {
      x: 0,
      y: 8,
      zoom: 1,
      targetX: 0,
      targetY: 8,
      targetZoom: 1,
      baseScale: 1
    };

    this.grainPattern = null;
    this.currentPaletteKey = 'ivory';
    this.buildSkinGrainPattern();
    this.resize();
  }

  buildSkinGrainPattern() {
    const off = document.createElement('canvas');
    off.width = 140;
    off.height = 140;
    const octx = off.getContext('2d');

    // Subtle procedural micro-pores & fine dermal grain for macro zoom authenticity
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 140;
      const y = Math.random() * 140;
      const r = 0.45 + Math.random() * 0.75;
      octx.fillStyle = i % 3 === 0 ? 'rgba(255,245,238,0.11)' : 'rgba(115,68,48,0.075)';
      octx.beginPath();
      octx.arc(x, y, r, 0, Math.PI * 2);
      octx.fill();
    }
    this.grainCanvas = off;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = Math.max(320, rect.width);
    this.height = Math.max(320, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    // Fit full head nicely at zoom = 1.0
    const fitW = this.width / 430;
    const fitH = this.height / 545;
    this.cam.baseScale = Math.max(0.55, Math.min(fitW, fitH));
  }

  screenToWorld(sx, sy) {
    const scale = this.cam.baseScale * this.cam.zoom;
    return {
      x: (sx - this.width * 0.5) / scale + this.cam.x,
      y: (sy - this.height * 0.5) / scale + this.cam.y
    };
  }

  worldToScreen(wx, wy) {
    const scale = this.cam.baseScale * this.cam.zoom;
    return {
      x: (wx - this.cam.x) * scale + this.width * 0.5,
      y: (wy - this.cam.y) * scale + this.height * 0.5
    };
  }

  stepCamera(dt) {
    const lerp = Math.min(1, dt * 11);
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * lerp;
    this.cam.x += (this.cam.targetX - this.cam.x) * lerp;
    this.cam.y += (this.cam.targetY - this.cam.y) * lerp;
  }

  render(state) {
    const ctx = this.ctx;
    const pal = SKIN_PALETTES[state.paletteKey] || SKIN_PALETTES.ivory;
    const scale = this.cam.baseScale * this.cam.zoom;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Plush Spa Table & Soft Linen Pillow Backdrop
    this.drawSpaBackdrop(ctx);

    // Transform into Face World Coordinates
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.5);
    ctx.scale(scale, scale);
    ctx.translate(-this.cam.x, -this.cam.y);

    // 2. Plush Spa Towel, Neck, Ears, Sculpted Face & Cute Terrycloth Headband
    this.drawClientHeadAndFeatures(ctx, pal, state);

    // 3. Render All Pores / Blemishes
    for (const b of state.blemishes) {
      this.drawBlemish(ctx, b, pal, state);
    }

    // 4. Render Applied Hydrocolloid Star Patches
    for (const patch of state.world.patches) {
      this.drawStarPatch(ctx, patch);
    }

    // 5. Render Extruding & Detached Verlet Sebum Ribbons
    for (const rib of state.world.ribbons) {
      this.drawVerletRibbon(ctx, rib, state.pastelMode);
    }

    // 6. Render Extracted Solid Plugs, Seed Pearls & Creamy Drops on Skin
    for (const deb of state.world.debris) {
      this.drawDebris(ctx, deb, state.pastelMode);
    }

    // 7. Render Mist, Suction & Floating Score Particles (skip on clean Before/After snapshots)
    if (!state.hideCursor) {
      this.drawParticles(ctx, state.world.particles);
    }

    // 8. Render Active Interactive Spa Instrument / Gloved Fingers (unless taking clean snapshot)
    if (!state.hideCursor && state.pointer.inside) {
      this.drawToolCursor(ctx, state);
    }

    ctx.restore();

    // Soft Dermatoscope Ring-Light Vignette when zoomed in
    if (this.cam.zoom > 1.25 && !state.hideCursor) {
      const alpha = Math.min(0.26, (this.cam.zoom - 1.25) * 0.16);
      const vig = ctx.createRadialGradient(
        this.width * 0.5, this.height * 0.5, Math.min(this.width, this.height) * 0.34,
        this.width * 0.5, this.height * 0.5, Math.max(this.width, this.height) * 0.65
      );
      vig.addColorStop(0, 'rgba(255,255,255,0)');
      vig.addColorStop(0.75, 'rgba(255,250,245,0.04)');
      vig.addColorStop(1, `rgba(45, 29, 22, ${alpha})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  drawSpaBackdrop(ctx) {
    const grad = ctx.createRadialGradient(
      this.width * 0.5, this.height * 0.45, 30,
      this.width * 0.5, this.height * 0.5, Math.max(this.width, this.height) * 0.72
    );
    grad.addColorStop(0, '#FFFDFB');
    grad.addColorStop(0.55, '#F5ECE4');
    grad.addColorStop(1, '#E6D6C9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawClientHeadAndFeatures(ctx, pal, state) {
    // Plush spa towel pillow under head
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(72, 45, 32, 0.12)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    this.roundRect(ctx, -215, -255, 430, 505, 95);
    ctx.fill();
    ctx.restore();

    // Inner towel fold border
    ctx.strokeStyle = 'rgba(180, 158, 144, 0.26)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, -198, -238, 396, 472, 84);
    ctx.stroke();

    // Decorative eucalyptus sprig on pillow corner
    ctx.save();
    ctx.translate(-168, -205);
    ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(116, 168, 132, 0.45)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 14, i % 2 === 0 ? -5 : 5, 9, 5.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Neck shadow & neck
    ctx.fillStyle = pal.deepShadow;
    this.roundRect(ctx, -64, 175, 128, 86, 36);
    ctx.fill();

    // Ears
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 165, 8);
      ctx.fillStyle = pal.mid;
      ctx.strokeStyle = pal.deepShadow;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 42, side * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.shadow;
      ctx.beginPath();
      ctx.ellipse(side * -3, 2, 11, 24, side * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sculpted Face Silhouette Path
    ctx.save();
    this.traceFaceOutline(ctx);
    ctx.shadowColor = 'rgba(84, 45, 26, 0.18)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;

    const faceGrad = ctx.createRadialGradient(-18, -35, 25, 0, 10, 235);
    faceGrad.addColorStop(0, pal.highlight);
    faceGrad.addColorStop(0.32, pal.base);
    faceGrad.addColorStop(0.76, pal.mid);
    faceGrad.addColorStop(1, pal.shadow);
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.restore();

    // Clip inside face outline for pores, contours, blush, glass-skin glow
    ctx.save();
    this.traceFaceOutline(ctx);
    ctx.clip();

    // Subtle dermal pore grain texture
    if (this.grainCanvas) {
      const pat = ctx.createPattern(this.grainCanvas, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(-190, -240, 380, 480);
      }
    }

    // Cheek warmth blush
    for (const side of [-1, 1]) {
      const blushGrad = ctx.createRadialGradient(side * 88, 36, 6, side * 88, 36, 66);
      blushGrad.addColorStop(0, pal.blush);
      blushGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = blushGrad;
      ctx.beginPath();
      ctx.arc(side * 88, 36, 66, 0, Math.PI * 2);
      ctx.fill();
    }

    // Forehead & Cheekbone Dewy "Glass-Skin" Glow (brightens as more pores are cleared!)
    const harmonyRatio = state.clearRatio || 0;
    const glowAlpha = 0.14 + harmonyRatio * 0.26;
    for (const spot of [
      { x: 0, y: -112, rx: 74, ry: 34, rot: 0 },
      { x: -78, y: 18, rx: 38, ry: 20, rot: -0.35 },
      { x: 78, y: 18, rx: 38, ry: 20, rot: 0.35 },
      { x: 0, y: 162, rx: 36, ry: 18, rot: 0 }
    ]) {
      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.rotate(spot.rot);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, spot.rx);
      g.addColorStop(0, `rgba(255, 252, 248, ${glowAlpha})`);
      g.addColorStop(1, 'rgba(255, 252, 248, 0)');
      ctx.fillStyle = g;
      ctx.scale(1, spot.ry / spot.rx);
      ctx.beginPath();
      ctx.arc(0, 0, spot.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sculpted 3D Nose Bridge, Alar Creases & Tip Highlight
    this.drawNoseAnatomy(ctx, pal, harmonyRatio);

    // Serene Sleeping Spa Eyes & Eyebrows
    this.drawEyesAndBrows(ctx, pal, state.flinchTimer > 0);

    // Philtrum & Hydrated Spa Lips (gentle smile grows with progress!)
    this.drawLipsAndChin(ctx, pal, harmonyRatio, state.flinchTimer > 0);

    ctx.restore(); // end face clip

    // Face rim stroke
    ctx.save();
    this.traceFaceOutline(ctx);
    ctx.strokeStyle = pal.deepShadow;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Cute Plush Terrycloth Spa Headband & Bow at Top of Forehead
    this.drawSpaHeadband(ctx, pal);
  }

  traceFaceOutline(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.bezierCurveTo(108, -210, 166, -138, 164, -22);
    ctx.bezierCurveTo(162, 78, 128, 152, 58, 196);
    ctx.quadraticCurveTo(0, 224, -58, 196);
    ctx.bezierCurveTo(-128, 152, -162, 78, -164, -22);
    ctx.bezierCurveTo(-166, -138, -108, -210, 0, -210);
    ctx.closePath();
  }

  drawNoseAnatomy(ctx, pal, harmonyRatio) {
    ctx.save();
    // Side bridge soft shadows
    for (const side of [-1, 1]) {
      const nGrad = ctx.createLinearGradient(side * 10, -45, side * 38, 35);
      nGrad.addColorStop(0, 'rgba(140, 85, 58, 0.03)');
      nGrad.addColorStop(0.6, 'rgba(135, 78, 52, 0.17)');
      nGrad.addColorStop(1, 'rgba(135, 78, 52, 0)');
      ctx.fillStyle = nGrad;
      ctx.beginPath();
      ctx.moveTo(side * 12, -55);
      ctx.quadraticCurveTo(side * 24, 2, side * 36, 44);
      ctx.quadraticCurveTo(side * 18, 56, side * 9, 44);
      ctx.closePath();
      ctx.fill();

      // Alar crease curve (classic blackhead crevice!)
      ctx.strokeStyle = pal.deepShadow;
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * 27, 25);
      ctx.bezierCurveTo(side * 38, 33, side * 37, 51, side * 23, 56);
      ctx.stroke();

      // Soft nostril shadow
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = pal.deepShadow;
      ctx.beginPath();
      ctx.ellipse(side * 14, 55, 6.5, 3.3, side * -0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    // Underside nose tip shadow
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = pal.deepShadow;
    ctx.beginPath();
    ctx.ellipse(0, 56, 22, 6.5, 0, 0, Math.PI);
    ctx.fill();

    // Nose bridge & tip specular highlight
    ctx.globalAlpha = 0.35 + harmonyRatio * 0.25;
    ctx.fillStyle = '#FFF9F4';
    ctx.beginPath();
    ctx.ellipse(0, 4, 5.5, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 44, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawEyesAndBrows(ctx, pal, isFlinching) {
    ctx.save();
    for (const side of [-1, 1]) {
      // Soft sculpted eye socket shadow
      const sock = ctx.createRadialGradient(side * 68, -42, 6, side * 68, -42, 38);
      sock.addColorStop(0, 'rgba(130, 76, 54, 0.16)');
      sock.addColorStop(1, 'rgba(130, 76, 54, 0)');
      ctx.fillStyle = sock;
      ctx.beginPath();
      ctx.arc(side * 68, -42, 38, 0, Math.PI * 2);
      ctx.fill();

      // Feathered Eyebrow
      ctx.strokeStyle = pal.brow;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.78;
      const browLift = isFlinching ? 3 : 0;
      ctx.beginPath();
      ctx.moveTo(side * 32, -74 + browLift);
      ctx.quadraticCurveTo(side * 68, -88 - browLift * 0.5, side * 106, -72);
      ctx.stroke();

      // Closed Peaceful Eyelid Curve
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = pal.brow;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (isFlinching) {
        // Slight cute squeeze-shut wince if pressed unlanced cyst
        ctx.moveTo(side * 38, -40);
        ctx.quadraticCurveTo(side * 68, -45, side * 98, -41);
      } else {
        ctx.moveTo(side * 38, -42);
        ctx.quadraticCurveTo(side * 68, -31, side * 98, -42);
      }
      ctx.stroke();

      // Delicate Eyelashes
      ctx.lineWidth = 1.6;
      for (let l = 0; l < 5; l++) {
        const t = (l + 0.5) / 5;
        const lx = side * (42 + t * 52);
        const ly = isFlinching ? -41 : -42 + Math.sin(t * Math.PI) * 8;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + side * (t - 0.3) * 5, ly + (isFlinching ? 3 : 6));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawLipsAndChin(ctx, pal, harmonyRatio, isFlinching) {
    ctx.save();
    // Philtrum dimple
    ctx.fillStyle = 'rgba(140, 82, 58, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 77, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const smileLift = isFlinching ? -2 : 2 + harmonyRatio * 5.5;

    // Upper Lip (Cupid's bow)
    ctx.fillStyle = pal.lipTop;
    ctx.beginPath();
    ctx.moveTo(-42, 108 - smileLift * 0.45);
    ctx.quadraticCurveTo(-18, 95, -7, 99);
    ctx.quadraticCurveTo(0, 102, 7, 99);
    ctx.quadraticCurveTo(18, 95, 42, 108 - smileLift * 0.45);
    ctx.quadraticCurveTo(0, 113, -42, 108 - smileLift * 0.45);
    ctx.fill();

    // Lower Lip
    ctx.fillStyle = pal.lipBot;
    ctx.beginPath();
    ctx.moveTo(-42, 108 - smileLift * 0.45);
    ctx.quadraticCurveTo(0, 113, 42, 108 - smileLift * 0.45);
    ctx.quadraticCurveTo(24, 130 + smileLift * 0.2, 0, 130 + smileLift * 0.2);
    ctx.quadraticCurveTo(-24, 130 + smileLift * 0.2, -42, 108 - smileLift * 0.45);
    ctx.fill();

    // Lip gloss sheen
    ctx.fillStyle = 'rgba(255, 250, 248, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 119, 15, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lip parting line
    ctx.strokeStyle = 'rgba(112, 48, 45, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-43, 108 - smileLift * 0.45);
    ctx.quadraticCurveTo(0, 113 + (isFlinching ? -2 : 1), 43, 108 - smileLift * 0.45);
    ctx.stroke();

    // Chin crease shadow
    ctx.strokeStyle = 'rgba(135, 80, 56, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 158, 22, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.restore();
  }

  drawSpaHeadband(ctx, pal) {
    ctx.save();
    // Fluffy scalloped spa headband wrapping upper forehead
    ctx.fillStyle = pal.headband;
    ctx.strokeStyle = pal.headbandStroke;
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(65, 38, 26, 0.13)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    ctx.beginPath();
    ctx.moveTo(-164, -76);
    ctx.bezierCurveTo(-172, -165, -105, -226, 0, -226);
    ctx.bezierCurveTo(105, -226, 172, -165, 164, -76);
    ctx.bezierCurveTo(118, -142, 62, -162, 0, -162);
    ctx.bezierCurveTo(-62, -162, -118, -142, -164, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plush Cute Center Bow on Headband
    ctx.shadowBlur = 6;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -194);
      ctx.bezierCurveTo(side * 28, -222, side * 66, -214, side * 58, -186);
      ctx.bezierCurveTo(side * 52, -164, side * 20, -174, 0, -190);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Center bow knot
    this.roundRect(ctx, -12, -205, 24, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawBlemish(ctx, b, pal, state) {
    const pastel = state.pastelMode;
    const shakeX = b.shakeTimer > 0 ? Math.sin(b.shakeTimer * 55) * 2.2 : 0;
    const bx = b.x + shakeX;
    const by = b.y;
    const squeeze = b.activeSqueeze || 0;

    ctx.save();
    ctx.translate(bx, by);

    // If already extracted: show tiny clean healing pore (or irritation halo if rough)
    if (b.extracted) {
      if (b.irritation > 0.04) {
        const irGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, b.radius * 1.65);
        irGrad.addColorStop(0, `rgba(225, 92, 86, ${b.irritation * 0.38})`);
        irGrad.addColorStop(1, 'rgba(225, 92, 86, 0)');
        ctx.fillStyle = irGrad;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 1.65, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!b.patched) {
        // Tiny relaxed empty pore dimple
        ctx.fillStyle = 'rgba(128, 74, 52, 0.34)';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.3, b.radius * 0.18), 0, Math.PI * 2);
        ctx.fill();

        // Subtle pulse ring if it wants a soothing star patch
        if (b.needsPatch) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
          ctx.lineWidth = 1.3;
          ctx.setLineDash([2.5, 2.5]);
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.95, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
      return;
    }

    // Active Unextracted Blemish!
    const r = b.radius * (1 + squeeze * 0.14);

    // 1. Elastic skin pinch depression ring when actively squeezed
    if (squeeze > 0.02) {
      ctx.strokeStyle = `rgba(145, 72, 52, ${0.18 + squeeze * 0.25})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Subsurface dermal flush / inflammation halo
    const baseRedness =
      b.type === 'angry' ? 0.52 :
      b.type === 'whitehead' ? 0.34 :
      b.type === 'ribbon' ? 0.28 :
      b.type === 'milium' ? 0.14 : 0.16;
    const totalRed = Math.min(0.75, baseRedness + b.irritation * 0.4 + squeeze * 0.22);

    const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.75);
    halo.addColorStop(0, pastel
      ? `rgba(244, 146, 178, ${totalRed * 0.75})`
      : `rgba(222, 88, 78, ${totalRed})`);
    halo.addColorStop(0.6, pastel
      ? `rgba(244, 146, 178, ${totalRed * 0.25})`
      : `rgba(218, 96, 82, ${totalRed * 0.32})`);
    halo.addColorStop(1, 'rgba(222, 88, 78, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // 3. Raised 3D Blemish Dome
    const domeGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.25, r * 0.1, 0, 0, r);
    if (b.type === 'milium') {
      domeGrad.addColorStop(0, '#FFFDF9');
      domeGrad.addColorStop(0.55, '#F9E8D9');
      domeGrad.addColorStop(1, 'rgba(215, 155, 125, 0)');
    } else if (b.type === 'blackhead' || b.type === 'filament') {
      domeGrad.addColorStop(0, pal.highlight);
      domeGrad.addColorStop(0.65, pal.mid);
      domeGrad.addColorStop(1, 'rgba(180, 120, 95, 0)');
    } else {
      domeGrad.addColorStop(0, pastel ? '#FFF5FA' : '#FFF7E8');
      domeGrad.addColorStop(0.45, pastel ? '#FBCFE8' : '#F4B8A8');
      domeGrad.addColorStop(1, 'rgba(215, 102, 88, 0)');
    }
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // 4. Pore Core / Sebum Center rising with pressure!
    const coreScale = 1 + b.pressure * 0.55;
    if (b.type === 'blackhead') {
      // Rising amber plug underneath dark oxidized cap
      if (b.pressure > 0.15) {
        ctx.fillStyle = pastel ? '#FDE68A' : '#E9C48C';
        ctx.beginPath();
        ctx.ellipse(0, -b.pressure * 3.2, r * 0.38, r * (0.35 + b.pressure * 0.35), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = pastel ? '#7C5E7A' : '#332119';
      ctx.beginPath();
      ctx.arc(0, -b.pressure * 4.2, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.type === 'filament') {
      ctx.fillStyle = pastel ? '#C4B5FD' : 'rgba(92, 62, 48, 0.72)';
      ctx.beginPath();
      ctx.arc(0, -b.pressure * 1.8, Math.max(1.3, r * 0.36 * coreScale), 0, Math.PI * 2);
      ctx.fill();
    } else if (b.type === 'milium') {
      // Firm gleaming white seed pearl visible beneath thin skin
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -b.pressure * 2.2, r * 0.48 * Math.min(1.3, coreScale), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Whitehead, Angry Papule, or Deep Ribbon Cyst creamy head
      const headR = r * (b.type === 'ribbon' ? 0.36 : 0.44) * Math.min(1.45, coreScale);
      ctx.fillStyle = pastel ? '#FEF08A' : '#FFF8DC';
      ctx.beginPath();
      ctx.arc(0, -b.pressure * 2.4, headR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Sealed Skin Barrier Sheen OR Lanced Micro-Opening
    if (b.sealed && !b.lanced) {
      // Intact translucent skin membrane glint (signals: use Lancet!)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    } else if (b.lanced) {
      // Clean sterile micro-slit showing it's ready to glide out!
      ctx.strokeStyle = 'rgba(165, 58, 52, 0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-2.4, -1.2);
      ctx.lineTo(2.4, 1.2);
      ctx.stroke();
    }

    // 6. Tactile Zen Progress Halo while actively extracting
    if (b.pressure > 0.03 && squeeze > 0.01) {
      ctx.strokeStyle = pastel ? '#F472B6' : '#65A30D';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r + 4.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, b.pressure));
      ctx.stroke();
    }

    ctx.restore();
  }

  drawVerletRibbon(ctx, rib, pastelMode) {
    if (rib.nodes.length < 2) return;
    const pastel = pastelMode || rib.pastel;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Soft contact shadow on skin
    ctx.strokeStyle = 'rgba(72, 38, 22, 0.22)';
    ctx.lineWidth = rib.thickness + 1.8;
    ctx.beginPath();
    this.traceSmoothNodes(ctx, rib.nodes, 1.4, 2.2);
    ctx.stroke();

    // 2. Main creamy sebum ribbon body
    ctx.strokeStyle = pastel ? '#FBCFE8' : '#F4E3B8';
    ctx.lineWidth = rib.thickness;
    ctx.beginPath();
    this.traceSmoothNodes(ctx, rib.nodes, 0, 0);
    ctx.stroke();

    // 3. Specular wet highlight ridge along ribbon
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = Math.max(1.1, rib.thickness * 0.34);
    ctx.beginPath();
    this.traceSmoothNodes(ctx, rib.nodes, -0.6, -0.7);
    ctx.stroke();

    ctx.restore();
  }

  traceSmoothNodes(ctx, nodes, ox, oy) {
    ctx.moveTo(nodes[0].x + ox, nodes[0].y + oy);
    for (let i = 1; i < nodes.length - 1; i++) {
      const xc = (nodes[i].x + nodes[i + 1].x) * 0.5 + ox;
      const yc = (nodes[i].y + nodes[i + 1].y) * 0.5 + oy;
      ctx.quadraticCurveTo(nodes[i].x + ox, nodes[i].y + oy, xc, yc);
    }
    const last = nodes[nodes.length - 1];
    ctx.lineTo(last.x + ox, last.y + oy);
  }

  drawDebris(ctx, d, pastelMode) {
    ctx.save();
    // Shadow on skin
    ctx.fillStyle = 'rgba(68, 38, 24, 0.2)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 1.8, d.size * 0.8, d.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Elevated object (accounting for hop height z)
    ctx.translate(d.x, d.y - d.z);
    ctx.rotate(d.rot);

    if (d.kind === 'plug' || d.kind === 'miniplug') {
      // Golden-ivory sebum cylinder + dark oxidized tip
      ctx.fillStyle = pastelMode ? '#FDE68A' : '#EAD09D';
      this.roundRect(ctx, -d.size * 0.42, -d.size * 0.9, d.size * 0.84, d.size * 1.8, d.size * 0.4);
      ctx.fill();
      if (d.kind === 'plug') {
        ctx.fillStyle = pastelMode ? '#8B5CF6' : '#3A241B';
        ctx.beginPath();
        ctx.arc(0, -d.size * 0.65, d.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (d.kind === 'pearl') {
      // Gleaming spherical seed pearl
      const pg = ctx.createRadialGradient(-d.size * 0.25, -d.size * 0.25, 0.5, 0, 0, d.size);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(0.7, pastelMode ? '#E9D5FF' : '#F4ECE1');
      pg.addColorStop(1, '#D5C5B3');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, d.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Creamy popped droplet
      ctx.fillStyle = pastelMode ? '#F9A8D4' : '#FFF6DA';
      ctx.beginPath();
      ctx.arc(0, 0, d.size * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-d.size * 0.2, -d.size * 0.22, d.size * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawStarPatch(ctx, p) {
    ctx.save();
    const bounce = 1 + Math.sin(p.popAnim * Math.PI) * 0.35;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(bounce, bounce);

    ctx.shadowColor = 'rgba(65, 36, 24, 0.18)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = p.fill;
    ctx.strokeStyle = p.stroke;
    ctx.lineWidth = 1.4;
    ctx.lineJoin = 'round';

    this.traceStar(ctx, 0, 0, 5, p.size, p.size * 0.52);
    ctx.fill();
    ctx.stroke();

    // Cute glossy edge sheen on top star ray
    ctx.shadowBlur = 0;
    ctx.strokeStyle = p.sheen;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(-p.size * 0.16, -p.size * 0.42);
    ctx.lineTo(-p.size * 0.05, -p.size * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  traceStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  drawParticles(ctx, particles) {
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.kind === 'mist') {
        const mg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, pt.size);
        mg.addColorStop(0, pt.color);
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'suction') {
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'text') {
        ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(42, 32, 28, 0.75)';
        ctx.fillText(pt.text, pt.x, pt.y + 1);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color || '#FDE047';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawToolCursor(ctx, state) {
    const { wx, wy, down } = state.pointer;
    const tool = state.activeTool;

    ctx.save();
    ctx.translate(wx, wy);

    if (tool === 'squeeze') {
      // Two soft mint-nitrile gloved spa thumbs that pinch inward on press!
      const pinch = down ? 9.5 : 17.5;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * pinch, 12);
        ctx.rotate(side * -0.42);

        ctx.shadowColor = 'rgba(35, 25, 20, 0.22)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;

        // Gloved thumb pad
        ctx.fillStyle = '#99E2D0';
        ctx.strokeStyle = '#3B7A6B';
        ctx.lineWidth = 1.6;
        this.roundRect(ctx, -8.5, -6, 17, 30, 8.5);
        ctx.fill();
        ctx.stroke();

        // Fingernail contour through glove
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        this.roundRect(ctx, -5.2, -3.5, 10.4, 9.5, 4.5);
        ctx.fill();
        ctx.restore();
      }
      // Subtle targeting crosshair dot between fingertips
      ctx.strokeStyle = down ? 'rgba(217, 107, 79, 0.85)' : 'rgba(42, 32, 28, 0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, down ? 4.5 : 6.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tool === 'lancet') {
      // Sterile Surgical Micro-Lancet angled precisely at (0,0)
      const jab = down ? 2.5 : 0;
      ctx.translate(2 - jab, -2 + jab);
      ctx.shadowColor = 'rgba(30, 20, 15, 0.22)';
      ctx.shadowBlur = 6;

      // Needle tip
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(11, -11);
      ctx.stroke();

      // Pastel sterile hub & brushed steel handle
      ctx.save();
      ctx.translate(11, -11);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#F472B6';
      this.roundRect(ctx, 0, -3.5, 10, 7, 2);
      ctx.fill();
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.3;
      this.roundRect(ctx, 10, -4.2, 34, 8.4, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Precision target ring
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-2 + jab, 2 - jab, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tool === 'loop') {
      // Stainless Steel Comedone Extractor Loop centered on pore
      const pressY = down ? 1.8 : 0;
      ctx.translate(0, pressY);
      ctx.shadowColor = 'rgba(30, 20, 15, 0.24)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;

      // Angled handle
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(11, 11);
      ctx.lineTo(42, 42);
      ctx.stroke();

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(9, 9);
      ctx.lineTo(41, 41);
      ctx.stroke();

      // Polished wire loop
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.5, 8.5, Math.PI / 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.5, 8.5, Math.PI / 4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tool === 'vacuum') {
      // Frosted Aqua Glass Hydro-Pore Vacuum Nozzle
      ctx.shadowColor = 'rgba(14, 116, 144, 0.24)';
      ctx.shadowBlur = 10;

      if (down) {
        // Animated swirling water vortex ring
        const t = performance.now() * 0.008;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 15 + Math.sin(t) * 2, t, t + Math.PI * 1.45);
        ctx.stroke();
      }

      // Wand body
      ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(9, -6);
      ctx.lineTo(34, -34);
      ctx.lineTo(43, -25);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Suction cup ring
      ctx.fillStyle = down ? 'rgba(125, 211, 252, 0.42)' : 'rgba(224, 242, 254, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (tool === 'patch') {
      // Fluffy Embossed Cotton Pad + Cute Mini Star preview
      ctx.shadowColor = 'rgba(58, 37, 26, 0.18)';
      ctx.shadowBlur = 8;

      ctx.fillStyle = 'rgba(255, 253, 250, 0.92)';
      ctx.strokeStyle = '#D6C7BC';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mini star emblem on cotton pad
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 1;
      this.traceStar(ctx, 0, 0, 5, 7.5, 3.8);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
}
