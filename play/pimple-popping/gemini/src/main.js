// PoreZen Main Application Controller
import { AsmrAudioEngine } from './audio.js';
import { BLEMISH_SPECS, ExtractionPhysicsWorld } from './physics.js';
import { FaceSpaRenderer } from './renderer.js';
import { SPA_SESSIONS, generateRandomFaceBlemishes } from './sessions.js';

class PoreZenGame {
  constructor() {
    this.canvas = document.getElementById('faceCanvas');
    this.renderer = new FaceSpaRenderer(this.canvas);
    this.audio = new AsmrAudioEngine();
    this.world = new ExtractionPhysicsWorld();

    this.sessionIndex = 0;
    this.session = SPA_SESSIONS[0];
    this.paletteKey = 'ivory';
    this.blemishes = [];

    this.activeTool = 'squeeze';
    this.pastelMode = false;

    // Session metrics
    this.zenScore = 0;
    this.skinCalm = 100;
    this.extractedCount = 0;
    this.patchesApplied = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.flinchTimer = 0;
    this.victoryShown = false;

    // Snapshots for interactive Before / After wipe slider
    this.beforeSnapshot = null;
    this.afterSnapshot = null;

    // Pointer & Multi-Touch State
    this.pointer = {
      inside: false,
      down: false,
      panning: false,
      sx: 0,
      sy: 0,
      wx: 0,
      wy: 0,
      downSx: 0,
      downSy: 0,
      lastSx: 0,
      lastSy: 0,
      targetBlemish: null
    };
    this.activeTouches = new Map();
    this.pinchStartDist = 0;
    this.pinchStartZoom = 1;
    this.spaceHeld = false;

    this.cacheDom();
    this.installModernWebFallbacks();
    this.bindEvents();
    this.populateSessionsModal();
    this.loadSession(0);

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  cacheDom() {
    this.elSubtitle = document.getElementById('sessionSubtitle');
    this.elClearedCounter = document.getElementById('clearedCounter');
    this.elClearProgress = document.getElementById('clearProgress');
    this.elCalmValue = document.getElementById('calmValue');
    this.elCalmProgress = document.getElementById('calmProgress');
    this.elZenScore = document.getElementById('zenScoreText');

    this.elWhisperBanner = document.getElementById('whisperBanner');
    this.elWhisperText = document.getElementById('whisperText');
    this.elInspector = document.getElementById('targetInspector');
    this.elInspectorType = document.getElementById('inspectorType');
    this.elInspectorHint = document.getElementById('inspectorHint');
    this.elEndlessControls = document.getElementById('endlessControls');
    this.elZoomReadout = document.getElementById('zoomReadout');
    this.elFinishEarlyBtn = document.getElementById('finishEarlyBtn');
    this.elSrStatus = document.getElementById('srStatus');

    this.sessionsDialog = document.getElementById('sessionsDialog');
    this.guideDialog = document.getElementById('guideDialog');
    this.victoryDialog = document.getElementById('victoryDialog');
    this.elSessionsGrid = document.getElementById('sessionsGrid');

    this.baCanvas = document.getElementById('baCanvas');
    this.baRange = document.getElementById('baRange');
  }

  // Progressive-enhancement fallbacks per Modern Web Guidance
  installModernWebFallbacks() {
    // 1. Light-dismiss fallback for <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        dialog.addEventListener('click', (event) => {
          if (event.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const isDialogContent =
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width;
          if (!isDialogContent) dialog.close();
        });
      }
    }

    // 2. Declarative Invoker Commands fallback (command="show-modal" commandfor="...")
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      for (const btn of document.querySelectorAll('button[command][commandfor]')) {
        btn.addEventListener('click', () => {
          const target = document.getElementById(btn.getAttribute('commandfor'));
          const cmd = btn.getAttribute('command');
          if (target instanceof HTMLDialogElement) {
            if (cmd === 'show-modal') target.showModal();
            else if (cmd === 'close') target.close();
          }
        });
      }
    }

    // 3. Toolbar focusgroup roving-tabindex fallback
    const bar = document.querySelector('[role="toolbar"]');
    if (bar && !('focusGroup' in HTMLElement.prototype)) {
      const items = Array.from(bar.querySelectorAll('button'));
      items.forEach((b, i) => { b.tabIndex = i ? -1 : 0; });
      bar.addEventListener('focusin', ({ target }) => {
        if (items.includes(target)) {
          items.forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
        }
      });
      bar.addEventListener('keydown', (e) => {
        const idx = items.indexOf(document.activeElement);
        if (idx < 0) return;
        const rtl = getComputedStyle(bar).direction === 'rtl';
        const steps = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
        let nextIdx = -1;
        if (e.key in steps) {
          nextIdx = (idx + steps[e.key] + items.length) % items.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = items.length - 1;
        }
        if (nextIdx >= 0) {
          e.preventDefault();
          items[nextIdx].focus();
        }
      });
    }

    // 4. Range slider --progress CSS fallback when accent-color is unsupported
    if (!CSS.supports('accent-color', 'auto') && this.baRange) {
      this.baRange.addEventListener('input', (e) => {
        e.target.style.setProperty('--progress', `${e.target.value}%`);
      });
    }

    // Reset dialog returnValue on close to avoid stale values
    for (const dialog of document.querySelectorAll('dialog')) {
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.renderer.resize());

    // Tool selection buttons
    const toolBtns = document.querySelectorAll('.tool-btn[data-tool]');
    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectTool(btn.dataset.tool);
      });
    });

    // Keyboard shortcuts (1-5 tools, +/-/0 zoom, Space+drag pan, M mist)
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea') || document.querySelector('dialog[open]')) return;
      if (e.key === '1') this.selectTool('squeeze');
      else if (e.key === '2') this.selectTool('lancet');
      else if (e.key === '3') this.selectTool('loop');
      else if (e.key === '4') this.selectTool('vacuum');
      else if (e.key === '5') this.selectTool('patch');
      else if (e.key === '=' || e.key === '+') this.adjustZoom(0.32);
      else if (e.key === '-') this.adjustZoom(-0.32);
      else if (e.key === '0') this.resetCamera();
      else if (e.key.toLowerCase() === 'm') this.triggerAloeMist();
      else if (e.code === 'Space') this.spaceHeld = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') this.spaceHeld = false;
    });

    // Header toggles
    const pastelBtn = document.getElementById('pastelToggleBtn');
    pastelBtn.addEventListener('click', () => {
      this.pastelMode = !this.pastelMode;
      pastelBtn.setAttribute('aria-pressed', String(this.pastelMode));
      this.whisper(
        this.pastelMode
          ? 'Cozy Pastel Filter enabled — soft pearlescent pops & sparkles 🌸'
          : 'Macro Dermatology Skin Mode enabled ✨'
      );
      this.announceSr(this.pastelMode ? 'Cozy Pastel Mode on' : 'Cozy Pastel Mode off');
    });

    const audioBtn = document.getElementById('audioToggleBtn');
    audioBtn.addEventListener('click', () => {
      const next = !this.audio.enabled;
      this.audio.setEnabled(next);
      audioBtn.setAttribute('aria-pressed', String(next));
      this.announceSr(next ? 'ASMR sound enabled' : 'ASMR sound muted');
    });

    // Camera zoom buttons & Aloe Mist
    document.getElementById('zoomInBtn').addEventListener('click', () => this.adjustZoom(0.35));
    document.getElementById('zoomOutBtn').addEventListener('click', () => this.adjustZoom(-0.35));
    document.getElementById('zoomResetBtn').addEventListener('click', () => this.resetCamera());
    document.getElementById('sootheMistBtn').addEventListener('click', () => this.triggerAloeMist());
    this.elFinishEarlyBtn.addEventListener('click', () => this.openVictoryModal());

    // Endless mode spawners
    document.getElementById('spawnMoreBtn').addEventListener('click', () => {
      const fresh = generateRandomFaceBlemishes(7, null, this.blemishes);
      this.blemishes.push(...fresh);
      this.audio.playMist();
      this.updateHud();
      this.whisper(`Spawned ${fresh.length} fresh congested pores!`);
    });

    document.getElementById('spawnRibbonBtn').addEventListener('click', () => {
      const fresh = generateRandomFaceBlemishes(2, 'ribbon', this.blemishes);
      this.blemishes.push(...fresh);
      this.audio.playPatchStick();
      this.updateHud();
      this.whisper('Spawned deep Curly Ribbon Cysts — lance (2) then hold Squeeze (1)!');
    });

    // Victory dialog buttons & Before/After range scrub
    this.baRange.addEventListener('input', () => this.drawBeforeAfterComparison());

    document.getElementById('replaySessionBtn').addEventListener('click', () => {
      this.victoryDialog.close();
      this.loadSession(this.sessionIndex);
    });

    document.getElementById('nextSessionBtn').addEventListener('click', () => {
      this.victoryDialog.close();
      const nextIdx = (this.sessionIndex + 1) % SPA_SESSIONS.length;
      this.loadSession(nextIdx);
    });

    document.getElementById('shareReceiptBtn').addEventListener('click', () => this.copyViralReceipt());

    // Canvas Pointer & Wheel Interactions
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = -e.deltaY * 0.0016;
      this.adjustZoom(delta, e.offsetX, e.offsetY);
    }, { passive: false });

    this.canvas.addEventListener('pointerenter', (e) => {
      this.pointer.inside = true;
      this.updatePointerCoords(e);
    });

    this.canvas.addEventListener('pointerleave', () => {
      if (!this.pointer.down) {
        this.pointer.inside = false;
      }
      this.releaseToolAction();
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.init();
      this.canvas.setPointerCapture(e.pointerId);
      this.activeTouches.set(e.pointerId, { x: e.offsetX, y: e.offsetY });

      // Two-finger pinch zoom / pan on touchscreens
      if (this.activeTouches.size === 2) {
        this.releaseToolAction();
        const pts = Array.from(this.activeTouches.values());
        this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this.pinchStartZoom = this.renderer.cam.targetZoom;
        return;
      }

      this.pointer.inside = true;
      this.updatePointerCoords(e);
      this.pointer.downSx = e.offsetX;
      this.pointer.downSy = e.offsetY;
      this.pointer.lastSx = e.offsetX;
      this.pointer.lastSy = e.offsetY;

      // Right-click, middle-click, or Space + drag pans the camera
      if (e.button === 1 || e.button === 2 || this.spaceHeld) {
        this.pointer.panning = true;
        return;
      }

      this.pointer.down = true;
      this.handleToolPressStart();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activeTouches.has(e.pointerId)) {
        this.activeTouches.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      }

      if (this.activeTouches.size === 2) {
        const pts = Array.from(this.activeTouches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const ratio = dist / this.pinchStartDist;
        this.setZoom(this.pinchStartZoom * ratio);
        return;
      }

      if (this.pointer.panning) {
        const dx = e.offsetX - this.pointer.lastSx;
        const dy = e.offsetY - this.pointer.lastSy;
        this.pointer.lastSx = e.offsetX;
        this.pointer.lastSy = e.offsetY;
        const scale = this.renderer.cam.baseScale * this.renderer.cam.zoom;
        this.renderer.cam.targetX = this.clamp(this.renderer.cam.targetX - dx / scale, -155, 155);
        this.renderer.cam.targetY = this.clamp(this.renderer.cam.targetY - dy / scale, -185, 185);
        return;
      }

      this.pointer.inside = true;
      this.updatePointerCoords(e);
      this.pointer.lastSx = e.offsetX;
      this.pointer.lastSy = e.offsetY;

      if (this.pointer.down) {
        this.handleToolDragMove();
      } else {
        this.updateHoverInspector();
      }
    });

    const onUp = (e) => {
      this.activeTouches.delete(e.pointerId);
      if (this.activeTouches.size < 2) {
        this.pointer.panning = false;
        this.releaseToolAction();
      }
    };
    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('pointercancel', onUp);
  }

  populateSessionsModal() {
    this.elSessionsGrid.innerHTML = '';
    SPA_SESSIONS.forEach((sess, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `session-card${idx === this.sessionIndex ? ' active' : ''}`;
      card.innerHTML = `
        <div class="session-card-top">
          <span class="session-tag">${sess.tag}</span>
        </div>
        <h2 class="session-title">${sess.title}</h2>
        <p class="session-desc">${sess.description}</p>
      `;
      card.addEventListener('click', () => {
        this.sessionsDialog.close();
        this.loadSession(idx);
      });
      this.elSessionsGrid.appendChild(card);
    });
  }

  loadSession(index) {
    this.sessionIndex = index;
    this.session = SPA_SESSIONS[index];
    this.paletteKey = this.session.palette;

    this.world.reset();
    this.blemishes = this.session.buildBlemishes();

    this.zenScore = 0;
    this.skinCalm = 100;
    this.extractedCount = 0;
    this.patchesApplied = 0;
    this.combo = 0;
    this.victoryShown = false;
    this.elFinishEarlyBtn.hidden = true;
    this.elInspector.hidden = true;
    this.elEndlessControls.hidden = !this.session.endless;

    // Camera framing
    this.renderer.cam.targetX = 0;
    this.renderer.cam.targetY = this.session.initialCamY || 8;
    this.renderer.cam.targetZoom = this.session.initialZoom || 1.1;
    this.renderer.cam.x = this.renderer.cam.targetX;
    this.renderer.cam.y = this.renderer.cam.targetY;
    this.renderer.cam.zoom = this.renderer.cam.targetZoom;
    this.updateZoomReadout();

    this.elSubtitle.textContent = `${this.session.tag.split('·')[0].trim()} · ${this.session.title}`;
    this.populateSessionsModal();
    this.updateHud();

    // Capture crisp "Before" portrait snapshot at neutral framing
    this.beforeSnapshot = this.capturePortraitSnapshot();

    this.whisper(
      this.session.endless
        ? 'Endless Zen Mode ♾️ — Pop freely and spawn fresh pores anytime!'
        : `Welcome! ${this.session.description}`
    );
  }

  capturePortraitSnapshot() {
    const snap = document.createElement('canvas');
    snap.width = 560;
    snap.height = 340;
    const sctx = snap.getContext('2d');

    // Temporarily render clean full-face portrait to main canvas and copy
    const savedCam = { ...this.renderer.cam };
    this.renderer.cam.x = 0;
    this.renderer.cam.y = 10;
    this.renderer.cam.zoom = 1.18;

    this.renderer.render(this.buildRenderState(true));

    // Crop center region proportionally onto 560x340 snapshot
    const sw = this.canvas.width;
    const sh = this.canvas.height;
    const targetAspect = snap.width / snap.height;
    let cropW = sw;
    let cropH = sw / targetAspect;
    if (cropH > sh) {
      cropH = sh;
      cropW = sh * targetAspect;
    }
    const sx = (sw - cropW) * 0.5;
    const sy = (sh - cropH) * 0.5;
    sctx.drawImage(this.canvas, sx, sy, cropW, cropH, 0, 0, snap.width, snap.height);

    Object.assign(this.renderer.cam, savedCam);
    return snap;
  }

  selectTool(toolName) {
    this.releaseToolAction();
    this.activeTool = toolName;
    for (const btn of document.querySelectorAll('.tool-btn[data-tool]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tool === toolName));
    }

    const descriptions = {
      squeeze: 'Two-Finger Squeeze: Press & hold on ripe pores or lanced cysts to extract.',
      lancet: 'Sterile Micro-Lancet: Tap sealed milia & deep ribbon cysts to open cleanly.',
      loop: 'Comedone Steel Loop: Press over blackheads & lanced pearls for gentle extraction.',
      vacuum: 'Hydro-Pore Vacuum: Hold & sweep across nose filaments for rapid ASMR suction!',
      patch: 'Wipe & Star Patch: Swipe away loose plugs on skin, or tap cleared pores to apply Star Patches ⭐'
    };
    this.whisper(descriptions[toolName] || '');
    this.announceSr(`Selected ${toolName} tool`);
  }

  updatePointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    this.pointer.sx = sx;
    this.pointer.sy = sy;
    const w = this.renderer.screenToWorld(sx, sy);
    this.pointer.wx = w.x;
    this.pointer.wy = w.y;
  }

  findNearestBlemish(wx, wy, maxDist = 24, includeExtracted = false) {
    let best = null;
    let bestScore = Infinity;
    for (const b of this.blemishes) {
      if (!includeExtracted && b.extracted) continue;
      const d = Math.hypot(b.x - wx, b.y - wy);
      const hitRadius = Math.max(maxDist, b.radius * 1.65);
      if (d <= hitRadius && d < bestScore) {
        best = b;
        bestScore = d;
      }
    }
    return best;
  }

  updateHoverInspector() {
    const b = this.findNearestBlemish(this.pointer.wx, this.pointer.wy, 20, this.activeTool === 'patch');
    if (!b) {
      this.elInspector.hidden = true;
      return;
    }
    this.elInspector.hidden = false;
    this.elInspectorType.textContent = b.label;
    if (b.extracted) {
      this.elInspectorHint.textContent = b.patched
        ? 'Protected with Star Patch ⭐'
        : 'Cleared! Tap with Wipe & Patch (5) for a healing Star ⭐';
    } else if (b.sealed && !b.lanced) {
      this.elInspectorHint.textContent = 'Sealed barrier · Tap with Lancet (2) first';
    } else {
      this.elInspectorHint.textContent = BLEMISH_SPECS[b.type]?.hint || 'Ready to extract';
    }
  }

  handleToolPressStart() {
    const { wx, wy } = this.pointer;

    if (this.activeTool === 'lancet') {
      const target = this.findNearestBlemish(wx, wy, 22, false);
      if (!target) return;
      if (target.sealed && !target.lanced) {
        target.lanced = true;
        this.audio.playLancet();
        this.zenScore += 45;
        this.world.spawnFloatingText(target.x, target.y, 'Opened +45 ✨', '#f9a8d4');
        this.whisper(
          target.type === 'ribbon'
            ? 'Clean micro-opening! Now switch to Squeeze (1) and hold to coil out the ribbon!'
            : 'Cleanly lanced! Use Squeeze (1) or Steel Loop (3) to extract effortlessly.'
        );
        this.updateHud();
        this.updateHoverInspector();
      } else if (target.lanced) {
        this.whisper('Already opened cleanly — switch to Squeeze (1) or Steel Loop (3)!');
      } else {
        this.whisper('Open pore — no lancet needed! Use Squeeze (1), Loop (3), or Hydro-Vac (4).');
      }
      return;
    }

    if (this.activeTool === 'patch') {
      // First wipe any loose extracted plugs/ribbons under cotton pad
      const wiped = this.world.wipeAt(wx, wy, 36);
      if (wiped > 0) {
        this.audio.playWipe();
        this.zenScore += wiped * 20;
        this.world.spawnFloatingText(wx, wy, `Clean +${wiped * 20}`, '#86efac');
        this.updateHud();
      }
      // Also check if tapping a cleared pore to stick a cute Star Patch!
      const clearedTarget = this.blemishes.find(
        (b) => b.extracted && !b.patched && b.type !== 'filament' && Math.hypot(b.x - wx, b.y - wy) < 20
      );
      if (clearedTarget) {
        if (this.world.addStarPatch(clearedTarget)) {
          this.patchesApplied++;
          this.audio.playPatchStick();
          const bonus = clearedTarget.needsPatch ? 90 : 45;
          this.zenScore += bonus;
          this.skinCalm = Math.min(100, this.skinCalm + 3);
          this.world.spawnFloatingText(clearedTarget.x, clearedTarget.y, `Star Patch +${bonus} ⭐`, '#fde047');
          this.updateHud();
          this.updateHoverInspector();
          this.checkSessionCompletion();
        }
      }
      return;
    }

    if (this.activeTool === 'vacuum') {
      this.audio.startVacuum();
      this.processVacuumAt(wx, wy);
      return;
    }

    // Squeeze (1) or Steel Loop (3): acquire target blemish
    const target = this.findNearestBlemish(wx, wy, 25, false);
    this.pointer.targetBlemish = target;

    if (target && target.sealed && !target.lanced) {
      // Sealed milium or sealed cyst warns gently!
      target.shakeTimer = 0.36;
      if (!this.session.endless) {
        target.irritation = Math.min(1, target.irritation + 0.22);
        this.skinCalm = Math.max(40, this.skinCalm - 4);
      }
      this.flinchTimer = 0.35;
      this.audio.playSealedBump();
      this.whisper('Sealed surface barrier! Tap gently with Sterile Lancet (2) first for zero trauma.', true);
      this.pointer.targetBlemish = null;
      this.updateHud();
    }
  }

  handleToolDragMove() {
    const { wx, wy } = this.pointer;

    if (this.activeTool === 'patch') {
      const wiped = this.world.wipeAt(wx, wy, 36);
      if (wiped > 0) {
        this.audio.playWipe();
        this.zenScore += wiped * 20;
        this.updateHud();
      }
      return;
    }

    if (this.activeTool === 'vacuum') {
      this.processVacuumAt(wx, wy);
      return;
    }

    // While dragging with Steel Loop or Squeeze, allow smoothly sliding onto next open pore once current pops!
    if ((this.activeTool === 'loop' || this.activeTool === 'squeeze') && (!this.pointer.targetBlemish || this.pointer.targetBlemish.extracted)) {
      const next = this.findNearestBlemish(wx, wy, 20, false);
      if (next && (!next.sealed || next.lanced)) {
        this.pointer.targetBlemish = next;
      }
    }
  }

  processVacuumAt(wx, wy) {
    // Hydro-Vac rapidly suctions filaments & small blackheads within nozzle radius!
    for (const b of this.blemishes) {
      if (b.extracted) continue;
      const d = Math.hypot(b.x - wx, b.y - wy);
      if (d > 18) continue;

      if (b.type === 'filament') {
        this.completeExtraction(b, true);
      } else if (b.type === 'blackhead' || b.type === 'whitehead') {
        b.pressure += 0.08;
        b.activeSqueeze = 0.6;
        if (b.pressure >= 1) {
          this.completeExtraction(b, true);
        }
      }
    }
  }

  releaseToolAction() {
    this.pointer.down = false;
    if (this.pointer.targetBlemish) {
      this.pointer.targetBlemish.activeSqueeze = 0;
      this.pointer.targetBlemish = null;
    }
    this.audio.stopTension();
    this.audio.stopVacuum();
  }

  stepActiveExtraction(dt) {
    if (!this.pointer.down) return;
    if (this.activeTool !== 'squeeze' && this.activeTool !== 'loop') return;

    const b = this.pointer.targetBlemish;
    if (!b || b.extracted) return;

    // Check pointer hasn't wandered way off the pore
    const dist = Math.hypot(b.x - this.pointer.wx, b.y - this.pointer.wy);
    if (dist > 44) {
      b.activeSqueeze = 0;
      this.audio.stopTension();
      return;
    }

    const spec = BLEMISH_SPECS[b.type] || BLEMISH_SPECS.whitehead;
    // Steel Loop is extra efficient on blackheads & milia; Fingers excel at coiling long ribbons!
    let speedMult = 1.0;
    if (this.activeTool === 'loop') {
      speedMult = (b.type === 'blackhead' || b.type === 'milium') ? 1.45 : 1.1;
    } else if (this.activeTool === 'squeeze' && b.type === 'ribbon') {
      speedMult = 1.25;
    }

    b.activeSqueeze = Math.min(1, b.activeSqueeze + dt * 8);
    const rate = speedMult / spec.resistance;
    b.pressure = Math.min(1, b.pressure + dt * rate);

    // Gentle irritation if squeezing angry papule with fingers instead of steel loop
    if (this.activeTool === 'squeeze' && b.type === 'angry' && !this.session.endless) {
      b.irritation = Math.min(0.85, b.irritation + dt * 0.14);
    }

    // Continuous Verlet Ribbon Extrusion!
    if (b.type === 'ribbon') {
      const desiredNodes = Math.floor(b.pressure * b.ribbonTargetNodes);
      while (b.ribbonEmittedNodes < desiredNodes) {
        b.ribbonEmittedNodes++;
        this.world.extrudeRibbonStep(b, this.pastelMode);
      }
      this.audio.updateTension(b.pressure, true);
    } else {
      this.audio.updateTension(b.pressure, false);
    }

    if (b.pressure >= 1) {
      this.completeExtraction(b, false);
    }
  }

  completeExtraction(b, viaVacuum = false) {
    if (b.extracted) return;
    b.extracted = true;
    b.activeSqueeze = 0;
    this.extractedCount++;

    // Combo escalator
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 0;
    this.comboTimer = 2.2;

    if (b.type === 'ribbon') {
      this.world.detachRibbon(b);
    } else if (viaVacuum) {
      this.world.spawnVacuumSuctionPlug(b, this.pointer.wx, this.pointer.wy);
    } else {
      this.world.spawnExtractionResult(b);
    }

    this.audio.playPop(b.type, this.combo);

    // Score & tactile floating text
    const cleanBonus = b.irritation < 0.15 ? 30 : 0;
    const comboBonus = Math.min(120, this.combo * 15);
    const totalPts = b.points + cleanBonus + comboBonus;
    this.zenScore += totalPts;

    const label =
      b.type === 'ribbon' ? `Ribbon Pop! +${totalPts}` :
      this.combo >= 3 ? `${this.combo + 1}× ASMR +${totalPts}` :
      `+${totalPts}`;

    this.world.spawnFloatingText(
      b.x,
      b.y,
      label,
      b.type === 'ribbon' ? '#fde047' : '#fff7ed'
    );

    if (b.needsPatch) {
      this.whisper('Extracted cleanly! Tip: Switch to Wipe & Patch (5) to place a soothing Star Patch ⭐');
    }

    this.updateHud();
    this.updateHoverInspector();
    this.checkSessionCompletion();
  }

  triggerAloeMist() {
    this.audio.playMist();
    this.world.spawnMistCloud(this.renderer.cam.x, this.renderer.cam.y);
    const swept = this.world.sweepAllLooseDebris();

    // Soothe redness across all pores & restore Skin Calm
    for (const b of this.blemishes) {
      b.irritation = Math.max(0, b.irritation - 0.35);
    }
    this.skinCalm = Math.min(100, this.skinCalm + 8);
    if (swept > 0) {
      this.zenScore += swept * 15;
    }
    this.updateHud();
    this.whisper('Cooling Aloe Vera Mist spritzed — skin calmed & loose debris swept away 🌿');
  }

  checkSessionCompletion() {
    if (this.session.endless || this.victoryShown) return;
    const remaining = this.blemishes.filter((b) => !b.extracted).length;
    if (remaining === 0) {
      this.elFinishEarlyBtn.hidden = false;
      // Check if any tender/ribbon pores still want a star patch, or auto-celebrate shortly!
      const unpatchedSpecial = this.blemishes.filter((b) => b.needsPatch && !b.patched).length;
      if (unpatchedSpecial > 0) {
        this.whisper(`All pores extracted! Apply ${unpatchedSpecial} Star Patch(es) (5) for extra Zen points, or click Complete Ritual ✨`);
      } else {
        this.victoryShown = true;
        setTimeout(() => this.openVictoryModal(), 650);
      }
    }
  }

  openVictoryModal() {
    this.victoryShown = true;
    this.releaseToolAction();
    // Sweep any leftover loose plugs so the "After" glass-skin portrait sparkles!
    this.world.sweepAllLooseDebris();
    this.afterSnapshot = this.capturePortraitSnapshot();
    this.audio.playVictoryChord();

    // Populate Spa Receipt
    const grade =
      this.skinCalm >= 95 ? 'GRADE S+ · GLASS SKIN' :
      this.skinCalm >= 85 ? 'GRADE S · SILK GLOW' :
      this.skinCalm >= 72 ? 'GRADE A · FRESH SPA' : 'GRADE B · CLEAR';

    document.getElementById('receiptGrade').textContent = grade;
    document.getElementById('receiptSession').textContent = this.session.title;
    document.getElementById('receiptExtracted').textContent = `${this.extractedCount} pores`;
    document.getElementById('receiptRibbon').textContent = `${this.world.longestRibbonMm.toFixed(1)} mm`;
    document.getElementById('receiptPatches').textContent = `${this.patchesApplied} ⭐`;
    document.getElementById('receiptCalm').textContent = `${Math.round(this.skinCalm)}%`;
    document.getElementById('receiptScore').textContent = `${this.zenScore.toLocaleString()} pts`;

    this.baRange.value = '50';
    this.drawBeforeAfterComparison();
    this.victoryDialog.showModal();
  }

  drawBeforeAfterComparison() {
    if (!this.beforeSnapshot || !this.afterSnapshot) return;
    const ctx = this.baCanvas.getContext('2d');
    const w = this.baCanvas.width;
    const h = this.baCanvas.height;
    const split = (Number(this.baRange.value) / 100) * w;

    ctx.clearRect(0, 0, w, h);
    // Draw AFTER on full canvas
    ctx.drawImage(this.afterSnapshot, 0, 0, w, h);

    // Clip left side for BEFORE
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, split, h);
    ctx.clip();
    ctx.drawImage(this.beforeSnapshot, 0, 0, w, h);
    ctx.restore();

    // Crisp divider handle line
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(split, 0);
    ctx.lineTo(split, h);
    ctx.stroke();

    // Circular handle badge in middle
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(split, h * 0.5, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2A201C';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↔', split, h * 0.5);
    ctx.restore();
  }

  async copyViralReceipt() {
    const stars = '⭐'.repeat(Math.min(5, Math.max(1, this.patchesApplied || 3)));
    const text = [
      '✨ POREZEN DERM SPA · RECEIPT ✨',
      `🧖‍♀️ Ritual: ${this.session.title}`,
      `🫧 Pores Extracted: ${this.extractedCount}`,
      `〰️ Longest Ribbon: ${this.world.longestRibbonMm.toFixed(1)} mm`,
      `🌿 Skin Gentleness: ${Math.round(this.skinCalm)}%`,
      `${stars} Zen Score: ${this.zenScore.toLocaleString()} pts`
    ].join('\n');

    const labelEl = document.getElementById('shareBtnLabel');
    try {
      await navigator.clipboard.writeText(text);
      labelEl.textContent = 'Copied Receipt! ✨';
      this.announceSr('Viral spa receipt copied to clipboard');
    } catch {
      labelEl.textContent = 'Copy unavailable';
      this.announceSr('Clipboard copy failed');
    }
    setTimeout(() => {
      labelEl.textContent = 'Copy Viral Receipt';
    }, 2200);
  }

  adjustZoom(delta, anchorSx = null, anchorSy = null) {
    const prevZoom = this.renderer.cam.targetZoom;
    const nextZoom = this.clamp(prevZoom + delta, 0.85, 2.85);
    if (anchorSx !== null && anchorSy !== null) {
      const before = this.renderer.screenToWorld(anchorSx, anchorSy);
      this.renderer.cam.targetZoom = nextZoom;
      // Nudge camera gently toward cursor zoom point
      const pull = (nextZoom - prevZoom) * 0.25;
      this.renderer.cam.targetX = this.clamp(this.renderer.cam.targetX + (before.x - this.renderer.cam.targetX) * pull, -150, 150);
      this.renderer.cam.targetY = this.clamp(this.renderer.cam.targetY + (before.y - this.renderer.cam.targetY) * pull, -180, 180);
    } else {
      this.renderer.cam.targetZoom = nextZoom;
    }
    this.updateZoomReadout();
  }

  setZoom(val) {
    this.renderer.cam.targetZoom = this.clamp(val, 0.85, 2.85);
    this.updateZoomReadout();
  }

  resetCamera() {
    this.renderer.cam.targetX = 0;
    this.renderer.cam.targetY = 8;
    this.renderer.cam.targetZoom = 1.05;
    this.updateZoomReadout();
  }

  updateZoomReadout() {
    this.elZoomReadout.textContent = `${this.renderer.cam.targetZoom.toFixed(1)}×`;
  }

  updateHud() {
    const total = this.blemishes.length;
    const cleared = this.blemishes.filter((b) => b.extracted).length;
    const pct = total > 0 ? Math.round((cleared / total) * 100) : 0;

    this.elClearedCounter.textContent = this.session.endless
      ? `${this.extractedCount} popped`
      : `${cleared} / ${total}`;
    const progressVal = this.session.endless ? 100 : pct;
    this.elClearProgress.value = progressVal;
    this.elClearProgress.textContent = `${progressVal}%`;

    const calmRounded = Math.round(this.skinCalm);
    this.elCalmValue.textContent = `${calmRounded}%`;
    this.elCalmProgress.value = calmRounded;
    this.elCalmProgress.textContent = `${calmRounded}%`;
    this.elZenScore.textContent = this.zenScore.toLocaleString();
  }

  whisper(msg, isWarning = false) {
    if (!msg) return;
    this.elWhisperText.textContent = msg;
    this.elWhisperBanner.classList.toggle('warn', isWarning);
  }

  announceSr(msg) {
    if (this.elSrStatus) {
      this.elSrStatus.textContent = msg;
    }
  }

  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  buildRenderState(hideCursor = false) {
    const total = this.blemishes.length || 1;
    const cleared = this.blemishes.filter((b) => b.extracted).length;
    return {
      paletteKey: this.paletteKey,
      blemishes: this.blemishes,
      world: this.world,
      activeTool: this.activeTool,
      pastelMode: this.pastelMode,
      pointer: this.pointer,
      clearRatio: cleared / total,
      flinchTimer: this.flinchTimer,
      hideCursor
    };
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.comboTimer > 0) this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.flinchTimer > 0) this.flinchTimer = Math.max(0, this.flinchTimer - dt);

    for (const b of this.blemishes) {
      if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
      // Unpopped partial pressure relaxes slowly if released (except extruded ribbon progress!)
      if (!b.extracted && b !== this.pointer.targetBlemish && b.type !== 'ribbon' && b.pressure > 0) {
        b.pressure = Math.max(0, b.pressure - dt * 0.32);
      }
    }

    this.stepActiveExtraction(dt);
    this.world.step(dt);
    this.renderer.stepCamera(dt);
    this.renderer.render(this.buildRenderState(false));

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.poreZen = new PoreZenGame();
});
