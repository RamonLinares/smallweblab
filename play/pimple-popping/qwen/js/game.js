/* ============ Pimple Zen — main game ============ */

(() => {
  'use strict';

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const ctx = canvas.getContext('2d');
  const hud = $('hud');
  const screenTitle = $('screenTitle');
  const screenResult = $('screenResult');
  const modalHow = $('modalHow');

  /* ---------- State ---------- */
  const S = { TITLE: 0, PLAYING: 1, RESULT: 2 };
  let state = S.TITLE;
  let mode = 'classic';                 // 'classic' | 'zen'
  let zone = ZONES[0];
  let unlocked = 0;                     // highest zone index reached
  let blemishes = [];
  let heldBlemish = null;
  let pointer = { x: -999, y: -999, down: false, inside: false };
  let W = 0, H = 0, DPR = 1;
  let skinCanvas = null;                // pre-rendered skin texture
  let decalCanvas = null, decalCtx = null; // permanent splatter marks
  let time = 0;
  let lastTs = 0;
  let sessionStart = 0;
  let score = 0, combo = 0, bestCombo = 0, zenMeter = 50;
  let poppedCount = 0, perfectCount = 0, angryCount = 0, totalToPop = 0;
  let shake = 0;
  let zenSpawnTimer = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Persistent unlock progress */
  try {
    const saved = parseInt(localStorage.getItem('pimplezen.unlocked') || '0', 10);
    if (!Number.isNaN(saved)) unlocked = U.clamp(saved, 0, ZONES.length - 1);
  } catch (e) {}

  const fx = {
    particles: new Particles(),
    floaters: new Floaters(),
    rings: new Rings(),
    bokeh: new Bokeh(reducedMotion ? 8 : 18),
  };

  /* ---------- Canvas sizing & skin texture ---------- */

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    renderSkin();
    renderDecals();
  }

  function makeLayer() {
    const c = document.createElement('canvas');
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
    const g = c.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    return [c, g];
  }

  function renderSkin() {
    const [c, g] = makeLayer();
    skinCanvas = c;
    const [s0, s1, s2] = zone.skin;

    // base tone with a soft top-left light
    const base = g.createLinearGradient(0, 0, W * 0.3, H);
    base.addColorStop(0, s0);
    base.addColorStop(0.55, s1);
    base.addColorStop(1, s2);
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);

    // large soft tonal blotches for organic unevenness
    for (let i = 0; i < zone.blotches; i++) {
      const x = U.rand(0, W), y = U.rand(0, H), r = U.rand(W * 0.12, W * 0.4);
      const lighter = Math.random() > 0.5;
      const bg = g.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, lighter ? 'rgba(255,235,210,0.07)' : 'rgba(120,60,30,0.06)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = bg;
      g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }

    // pores: tiny dimples
    g.save();
    for (let i = 0; i < zone.pores; i++) {
      const x = U.rand(0, W), y = U.rand(0, H);
      const r = U.rand(0.6, 1.7);
      g.globalAlpha = U.rand(0.05, 0.13);
      g.fillStyle = '#7a4526';
      g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
      // pore highlight
      g.globalAlpha *= 0.5;
      g.fillStyle = '#ffe9d2';
      g.beginPath(); g.arc(x - r * 0.3, y - r * 0.4, r * 0.5, 0, U.TAU); g.fill();
    }
    g.restore();

    // fine hairs
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < zone.hairs; i++) {
      const x = U.rand(0, W), y = U.rand(0, H);
      const len = U.rand(14, 46);
      const ang = U.rand(-0.9, 0.9) + (Math.random() > 0.5 ? 0 : Math.PI);
      g.globalAlpha = U.rand(0.10, 0.22);
      g.strokeStyle = '#6b4223';
      g.lineWidth = U.rand(0.6, 1.3);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(ang) * len * 0.5 + U.rand(-6, 6),
        y + Math.sin(ang) * len * 0.5,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      g.stroke();
    }
    g.restore();

    // vignette-ish edge darkening baked in
    const edge = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(40,16,4,0.28)');
    g.fillStyle = edge;
    g.fillRect(0, 0, W, H);
  }

  function renderDecals() {
    const [c, g] = makeLayer();
    decalCanvas = c;
    decalCtx = g;
  }

  function stampSplat(x, y, color, size, count = 7) {
    if (!decalCtx) return;
    decalCtx.save();
    for (let i = 0; i < count; i++) {
      const a = U.rand(0, U.TAU);
      const d = U.rand(0, size * 1.6);
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d * 0.8;
      const pr = U.rand(size * 0.12, size * 0.5) * (1 - d / (size * 2.4));
      decalCtx.globalAlpha = U.rand(0.10, 0.28);
      decalCtx.fillStyle = color;
      decalCtx.beginPath();
      decalCtx.ellipse(px, py, pr, pr * U.rand(0.6, 1), a, 0, U.TAU);
      decalCtx.fill();
    }
    decalCtx.restore();
  }

  /* ---------- Session management ---------- */

  function placeBlemishes(spawns) {
    const list = [];
    const margin = 70;
    const hudSafe = 84; // keep clear of HUD strip
    for (const [typeKey, n] of spawns) {
      for (let i = 0; i < n; i++) {
        const T = BLEMISH_TYPES[typeKey];
        let placed = false;
        for (let attempt = 0; attempt < 240 && !placed; attempt++) {
          const x = U.rand(margin, W - margin);
          const y = U.rand(hudSafe + 30, H - margin);
          const r = U.rand(T.rMin, T.rMax);
          let ok = true;
          for (const b of list) {
            if (U.dist(x, y, b.x, b.y) < r + b.r + 26) { ok = false; break; }
          }
          if (ok) { list.push(new Pimple(x, y, typeKey)); placed = true; }
        }
        if (!placed) {
          // fallback: anywhere valid-ish
          list.push(new Pimple(U.rand(margin, W - margin), U.rand(hudSafe + 30, H - margin), typeKey));
        }
      }
    }
    return list;
  }

  function startSession(zoneIdx, m) {
    zone = ZONES[zoneIdx];
    mode = m;
    blemishes = placeBlemishes(zone.spawns);
    totalToPop = blemishes.reduce((sum, b) => sum + b.stageMax, 0);
    heldBlemish = null;
    score = 0; combo = 0; bestCombo = 0; zenMeter = 50;
    poppedCount = 0; perfectCount = 0; angryCount = 0;
    zenSpawnTimer = 0;
    renderDecals();
    renderSkin();
    sessionStart = performance.now();
    state = S.PLAYING;
    screenTitle.classList.add('hidden');
    screenResult.classList.add('hidden');
    modalHow.classList.add('hidden');
    hud.classList.remove('hidden');
    updateHud();
    ZenAudio.ensure();
    ZenAudio.ui(true);
    ZenAudio.ambience(true);
  }

  function finishSession() {
    state = S.RESULT;
    ZenAudio.squeezeStop();
    const elapsed = (performance.now() - sessionStart) / 1000;
    const mm = Math.floor(elapsed / 60);
    const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');

    const perfectRate = totalToPop ? perfectCount / totalToPop : 0;
    let grade = 'C', note = 'the skin survives. that counts.';
    if (perfectRate >= 0.9 && angryCount === 0) { grade = 'S'; note = 'flawless extraction. unnervingly calm.'; }
    else if (perfectRate >= 0.7) { grade = 'A'; note = 'smooth operator'; }
    else if (perfectRate >= 0.45) { grade = 'B'; note = 'mostly serenity, some chaos'; }

    if (mode === 'classic') {
      // unlocking: finishing a session opens the next zone
      const zIdx = ZONES.indexOf(zone);
      if (zIdx === unlocked && unlocked < ZONES.length - 1) {
        unlocked++;
        try { localStorage.setItem('pimplezen.unlocked', String(unlocked)); } catch (e) {}
      }
    }

    const glyph = $('gradeGlyph');
    glyph.textContent = mode === 'zen' ? '∞' : grade;
    glyph.className = 'grade ' + (mode === 'zen' ? 'S' : grade);
    $('gradeNote').textContent = mode === 'zen' ? 'endless calm achieved' : note;
    $('stPopped').textContent = poppedCount;
    $('stPerfect').textContent = perfectCount;
    $('stCombo').textContent = '×' + bestCombo;
    $('stTime').textContent = `${mm}:${ss}`;
    $('stZen').textContent = Math.round(zenMeter) + '%';

    const nextIdx = ZONES.indexOf(zone) + 1;
    const canNext = mode === 'classic' && nextIdx < ZONES.length && nextIdx <= unlocked;
    $('btnNext').classList.toggle('hidden', !canNext);

    hud.classList.add('hidden');
    screenResult.classList.remove('hidden');
    ZenAudio.ambience(false);
    if (grade === 'S' && mode === 'classic') {
      setTimeout(() => { ZenAudio.ding(7); ZenAudio.ding(5); }, 250);
    }
  }

  /* ---------- Scoring & popping ---------- */

  function addScore(n) {
    score += n;
    updateHud();
  }

  function bumpZen(n) {
    zenMeter = U.clamp(zenMeter + n, 0, 100);
    updateHud();
  }

  function popBlemish(b, quality) {
    // quality: 'perfect' | 'angry' (forced blowout)
    const T = b.T;
    const perfect = quality === 'perfect';

    if (perfect) {
      combo++;
      bestCombo = Math.max(bestCombo, combo);
      const mult = 1 + Math.min(combo - 1, 10) * 0.1;
      const gained = Math.round(T.score * mult);
      addScore(gained);
      perfectCount++;
      bumpZen(4);
      fx.floaters.add(b.x, b.y - b.r - 14, `+${gained}${combo > 1 ? `  ×${combo}` : ''}`, '#ffd9a8', combo > 3 ? 22 : 18);
      if (combo > 1) fx.floaters.add(b.x, b.y - b.r - 38, `combo ×${combo}`, '#9be8c9', 13);
      ZenAudio.ding(combo - 1);
    } else {
      combo = 0;
      angryCount++;
      addScore(Math.round(T.score * 0.2));
      bumpZen(-9);
      fx.floaters.add(b.x, b.y - b.r - 14, 'ow… messy', '#ff7a6b', 16);
      ZenAudio.angry();
    }

    ZenAudio.pop(b.typeKey === 'cyst' ? 1.3 : 1, !perfect);
    vibrate(perfect ? [18, 24, 12] : [40, 30, 60]);

    // more gunk already displaced at release = bigger payoff burst
    const power = (perfect ? 0.9 : 1.5) + U.clamp(b.pressure, 0, 1) * 0.5;
    fx.particles.burst(b.x, b.y, Math.round((perfect ? 26 : 40) * (0.8 + power * 0.3)), perfect ? T.gooColors : T.gooColors.concat('#d96a52'), power);
    fx.rings.add(b.x, b.y, b.r * 0.5, b.r * (perfect ? 3.4 : 4.6), perfect ? 'rgba(255,236,200,0.8)' : 'rgba(255,110,90,0.8)', 3, 0.45);
    stampSplat(b.x, b.y, perfect ? '#f0dcb4' : '#d26e50', perfect ? b.r : b.r * 1.4);
    if (!reducedMotion) shake = perfect ? 5 : 10;

    poppedCount++;

    // remove or stage-down
    if (b.stages > 1) {
      b.stages--;
      b.pressure = 0;
      b.held = false;
      b.inflamed = false;
      b.angryHold = false;
      heldBlemish = null;
      ZenAudio.squeezeStop();
      updateHud();
      return;
    }
    b.alive = false;
    heldBlemish = null;
    ZenAudio.squeezeStop();

    if (mode === 'classic' && blemishes.every(p => !p.alive)) {
      setTimeout(finishSession, 900);
    }
    updateHud();
  }

  function releaseHeld() {
    const b = heldBlemish;
    if (!b || !b.alive) { heldBlemish = null; return; }
    heldBlemish = null;
    b.held = false;
    ZenAudio.squeezeStop();

    const result = b.release();
    if (result === 'perfect') {
      popBlemish(b, 'perfect');
    } else if (result === 'partial') {
      // under-squeezed: a disappointing dribble
      combo = 0;
      b.pressure = 0;
      b.inflamed = false;
      b.angryHold = false;
      fx.particles.drip(b.x, b.y + b.r * 0.5, U.pick(b.T.gooColors), 4);
      stampSplat(b.x, b.y + b.r * 0.3, '#f2e2c4', b.r * 0.5, 3);
      fx.floaters.add(b.x, b.y - b.r - 10, 'not ripe yet…', 'rgba(255,235,215,0.75)', 13);
      ZenAudio.whiff();
      updateHud();
    } else {
      // angry: over-squeezed but released before it blew — it stays mad
      combo = 0;
      b.inflamed = true;
      b.angryHold = false;
      b.pressure = 0;
      bumpZen(-4);
      fx.floaters.add(b.x, b.y - b.r - 12, 'too much!', '#ff9a8a', 14);
      ZenAudio.angry();
      updateHud();
    }
  }

  function vibrate(pattern) {
    try {
      if (reducedMotion || !navigator.vibrate) return;
      // browsers block vibration until the user has genuinely interacted
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      navigator.vibrate(pattern);
    } catch (e) {}
  }

  /* ---------- Input ---------- */

  function pickBlemish(x, y) {
    let best = null, bestD = Infinity;
    for (const b of blemishes) {
      if (!b.alive) continue;
      const d = U.dist(x, y, b.x, b.y);
      const hitR = Math.max(b.r * 1.5, 26); // generous touch target
      if (d < hitR && d < bestD) { best = b; bestD = d; }
    }
    return best;
  }

  function onPointerDown(e) {
    if (state !== S.PLAYING) return;
    ZenAudio.ensure();
    pointer.down = true;
    pointer.inside = true;
    setPointer(e);
    const b = pickBlemish(pointer.x, pointer.y);
    if (b) {
      heldBlemish = b;
      b.held = true;
      b.pressure = 0;
      ZenAudio.squeezeStart();
      vibrate(8);
    } else if (pointer.y < 70) {
      return; // near HUD, ignore
    } else {
      // poke empty skin — tiny ripple feedback
      fx.rings.add(pointer.x, pointer.y, 2, 26, 'rgba(255,240,220,0.35)', 2, 0.3);
    }
  }

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  }

  function onPointerMove(e) {
    setPointer(e);
    pointer.inside = true;
  }

  function onPointerUp() {
    pointer.down = false;
    if (state === S.PLAYING && heldBlemish) releaseHeld();
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      ZenAudio.squeezeStop();
      heldBlemish = null;
      ZenAudio.suspend();
    } else {
      ZenAudio.resume();
    }
  });

  /* ---------- HUD & UI wiring ---------- */

  function updateHud() {
    if (state !== S.PLAYING) return;
    $('scoreVal').textContent = score;
    const remaining = blemishes.filter(b => b.alive).length;
    $('remainVal').textContent = mode === 'zen'
      ? `popped ${poppedCount}`
      : `${remaining} left`;
    $('zenfill').style.width = zenMeter + '%';
    $('zentext').textContent = zenMeter >= 80 ? 'TRANQUIL' : zenMeter >= 55 ? 'ZEN' : zenMeter >= 30 ? 'CALM' : 'TENSE';
  }

  function buildZoneList() {
    const wrap = $('zoneList');
    wrap.innerHTML = '';
    ZONES.forEach((z, i) => {
      const btn = document.createElement('button');
      btn.className = 'zone-chip' + (i === (selectedZone()) ? ' selected' : '');
      btn.disabled = i > unlocked;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(i === selectedZone()));
      btn.innerHTML = `${z.name}<small>${i > unlocked ? '🔒 locked' : z.sub}</small>`;
      btn.addEventListener('click', () => {
        try { localStorage.setItem('pimplezen.zone', String(i)); } catch (e) {}
        ZenAudio.ui(true);
        refreshZoneChips();
      });
      wrap.appendChild(btn);
    });
  }

  function selectedZone() {
    let v = 0;
    try { v = parseInt(localStorage.getItem('pimplezen.zone') || '0', 10) || 0; } catch (e) {}
    return U.clamp(v, 0, unlocked);
  }

  function refreshZoneChips() {
    const chips = $('zoneList').children;
    for (let i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('selected', i === selectedZone());
      chips[i].setAttribute('aria-checked', String(i === selectedZone()));
    }
  }

  $('btnPlay').addEventListener('click', () => startSession(selectedZone(), 'classic'));
  $('btnZen').addEventListener('click', () => startSession(U.clamp(selectedZone(), 0, ZONES.length - 1), 'zen'));
  $('btnHow').addEventListener('click', () => { ZenAudio.ui(true); modalHow.classList.remove('hidden'); });
  $('btnCloseHow').addEventListener('click', () => { ZenAudio.ui(false); modalHow.classList.add('hidden'); });
  modalHow.addEventListener('click', (e) => { if (e.target === modalHow) modalHow.classList.add('hidden'); });

  $('btnAgain').addEventListener('click', () => startSession(ZONES.indexOf(zone), mode));
  $('btnMenu').addEventListener('click', () => {
    state = S.TITLE;
    screenResult.classList.add('hidden');
    hud.classList.add('hidden');
    screenTitle.classList.remove('hidden');
    buildZoneList();
    ZenAudio.ui(false);
    ZenAudio.ambience(false);
  });
  $('btnNext').addEventListener('click', () => startSession(ZONES.indexOf(zone) + 1, 'classic'));

  function goHome() {
    state = S.TITLE;
    heldBlemish = null;
    ZenAudio.squeezeStop();
    ZenAudio.ambience(false);
    hud.classList.add('hidden');
    screenResult.classList.add('hidden');
    screenTitle.classList.remove('hidden');
    buildZoneList();
  }
  $('btnHome').addEventListener('click', goHome);

  const soundBtn = $('btnSound');
  function syncSoundBtn() { soundBtn.textContent = ZenAudio.isMuted() ? '🔇' : '🔊'; }
  soundBtn.addEventListener('click', () => {
    ZenAudio.ensure();
    ZenAudio.setMuted(!ZenAudio.isMuted());
    syncSoundBtn();
    if (!ZenAudio.isMuted()) ZenAudio.ui(true);
  });
  syncSoundBtn();

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalHow.classList.contains('hidden')) modalHow.classList.add('hidden');
      else if (state === S.PLAYING) goHome();
    }
  });

  /* Breathing label on title */
  const breathPhrases = ['breathe in…', 'hold…', 'breathe out…', 'relax your shoulders', 'unclench your jaw'];
  let breathIdx = 0;
  setInterval(() => {
    if (state !== S.TITLE) return;
    const el = $('breathLabel');
    el.style.opacity = '0';
    setTimeout(() => {
      breathIdx = (breathIdx + 1) % breathPhrases.length;
      el.textContent = breathPhrases[breathIdx];
      el.style.opacity = '1';
    }, 800);
  }, 4200);

  /* ---------- Update loop ---------- */

  function update(dt) {
    time += dt;
    fx.bokeh.update(dt);
    fx.particles.update(dt);
    fx.floaters.update(dt);
    fx.rings.update(dt);
    if (shake > 0) shake = Math.max(0, shake - dt * 26);

    if (state !== S.PLAYING) return;

    // hover detection
    let hover = null;
    if (pointer.inside && !heldBlemish) hover = pickBlemish(pointer.x, pointer.y);
    for (const b of blemishes) b.hovered = (b === hover);

    for (const b of blemishes) {
      if (!b.alive) continue;
      b.update(dt, time, fx.particles);
      // over-hold blowout: held past max pressure while angry
      if (b.held && b.angryHold && b.pressure >= 1.06) {
        popBlemish(b, 'angry');
      }
      if (b.held) ZenAudio.squeezeSet(U.clamp(b.pressure, 0, 1), b.angryHold);
    }

    // endless zen mode respawns
    if (mode === 'zen') {
      zenSpawnTimer -= dt;
      const alive = blemishes.filter(b => b.alive).length;
      if (zenSpawnTimer <= 0 && alive < 14) {
        zenSpawnTimer = U.rand(0.8, 2.2);
        const keys = Object.keys(BLEMISH_TYPES);
        const typeKey = U.pick(keys);
        const T = BLEMISH_TYPES[typeKey];
        for (let attempt = 0; attempt < 60; attempt++) {
          const x = U.rand(70, W - 70), y = U.rand(114, H - 70);
          let ok = true;
          for (const b of blemishes) {
            if (b.alive && U.dist(x, y, b.x, b.y) < T.rMax + b.r + 26) { ok = false; break; }
          }
          if (ok) {
            const p = new Pimple(x, y, typeKey);
            blemishes.push(p);
            fx.rings.add(x, y, 2, 30, 'rgba(255,240,220,0.4)', 2, 0.35);
            break;
          }
        }
      }
      blemishes = blemishes.filter(b => b.alive);
    }
  }

  /* ---------- Render ---------- */

  function render() {
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    if (shake > 0 && !reducedMotion) {
      ctx.translate(U.rand(-shake, shake) * 0.5, U.rand(-shake, shake) * 0.5);
    }

    // skin
    if (skinCanvas) ctx.drawImage(skinCanvas, 0, 0, W, H);

    // bokeh floats above skin (steam-like depth)
    fx.bokeh.draw(ctx, W, H, time);

    // old splats stay forever
    if (decalCanvas) ctx.drawImage(decalCanvas, 0, 0, W, H);

    // blemishes
    for (const b of blemishes) b.draw(ctx, time);

    // effects
    fx.particles.draw(ctx);
    fx.rings.draw(ctx);
    fx.floaters.draw(ctx);

    ctx.restore();

    // cursor (drawn without shake so it feels stable)
    drawCursor();
  }

  function drawCursor() {
    if (state !== S.PLAYING || !pointer.inside) return;
    const snapping = heldBlemish || blemishes.find(b => b.alive && b.hovered);
    let x = pointer.x, y = pointer.y, r = 16;
    if (snapping) {
      const b = heldBlemish || snapping;
      x = U.lerp(pointer.x, b.x, 0.55);
      y = U.lerp(pointer.y, b.y, 0.55);
      r = b.r + 11;
    }
    ctx.save();
    ctx.strokeStyle = snapping ? 'rgba(255,217,168,0.9)' : 'rgba(255,240,220,0.5)';
    ctx.lineWidth = snapping ? 2 : 1.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, U.TAU);
    ctx.stroke();
    ctx.fillStyle = snapping ? 'rgba(255,217,168,0.9)' : 'rgba(255,240,220,0.55)';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, U.TAU);
    ctx.fill();
    if (heldBlemish) {
      // little "squeeze" ticks around cursor while holding
      const t = (time * 3) % 1;
      ctx.globalAlpha = 0.5 * (1 - t);
      ctx.beginPath();
      ctx.arc(x, y, r + t * 10, 0, U.TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- Boot ---------- */

  // Tiny debug/QA handle (harmless in production, handy for automated tests)
  window.__pimpleZen = {
    getState: () => state,
    getBlemishes: () => blemishes.filter(b => b.alive).map(b => ({ x: b.x, y: b.y, r: b.r, type: b.typeKey })),
    getStats: () => ({ score, poppedCount, perfectCount, combo }),
    start: (zoneIdx, m) => startSession(zoneIdx || 0, m || 'classic'),
  };

  function frame(ts) {
    const dt = Math.min((ts - lastTs) / 1000 || 0.016, 0.05);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  buildZoneList();
  resize();
  requestAnimationFrame(frame);
})();
