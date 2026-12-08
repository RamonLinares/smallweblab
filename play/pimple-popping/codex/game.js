"use strict";

const $ = selector => document.querySelector(selector);
const tray = $(".tool-list");
const portrait = $("#portrait");
const spotLayer = $("#spots");
const effects = $("#effects");
const dialog = $("#dialog");
const frame = $("#game-frame");
const stage = $("#stage");
const spotNote = $("#spot-note");
const spotState = $("#spot-state");
const spotAmount = $("#spot-amount");
const hintBar = $(".game-bar");
const extractionView = new ExtractionView($("#extraction"), $(".face"));
const storageKey = "soft-spot-session-v1";
const tools = {
  fingers: { name: "Fingertips", load: 0.72, radius: 19, pitch: 450, hint: "Press a spot, or pinch inward from both sides." },
  swabs: { name: "Cotton swabs", load: 0.55, radius: 24, pitch: 365, hint: "Press with the swabs. Ease off when the flow slows." },
  loop: { name: "Loop extractor", load: 0.73, radius: 13, pitch: 560, hint: "Center the loop over a spot and press down." }
};
const openingForce = { pearl: 0.30, white: 0.38, deep: 0.52 };
const flowRate = { pearl: 1.70, white: 1.50, deep: 1.30 };
const contacts = new Map();

// Positions are percentages of the artwork, so the spots follow its size and zoom.
const locations = [
  [39, 29, "pearl", "left forehead"], [57, 27, "deep", "right forehead"],
  [51, 41, "white", "between the brows"], [28, 59, "white", "left cheek"],
  [36, 65, "deep", "lower left cheek"], [67, 59, "pearl", "right cheek"],
  [72, 66, "white", "lower right cheek"], [50, 76, "pearl", "chin"]
];
const total = locations.length;
let session = 1;
let tool = "fingers";
let sound = true;
let zoomed = false;
let cleared = new Set();
let gentlePops = 0;
let volumes = Array(total).fill(0);
let lastPartialId = -1;
let strained = Array(total).fill(false);
let positions = [];
let hold = null;
let hovering = false;
let audio;
let tick;
let hintTimer;
let finishTimer;
let dialogAction;

function makePositions(vary) {
  return locations.map(([x, y]) => [
    x + (vary ? Math.random() * 5 - 2.5 : 0),
    y + (vary ? Math.random() * 3 - 1.5 : 0)
  ]);
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ session, tool, sound, positions, gentlePops, volumes, strained, lastPartialId, cleared: [...cleared] }));
  } catch { /* The game also works with storage disabled. */ }
}
function restore() {
  positions = makePositions(false);
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return;
    if (typeof data.sound === "boolean") sound = data.sound;
    if (Object.hasOwn(tools, data.tool)) tool = data.tool;
    const validPositions = Array.isArray(data.positions) && data.positions.length === total &&
      data.positions.every((point, i) => Array.isArray(point) && point.length === 2 &&
        point.every((v, axis) => Number.isFinite(v) && Math.abs(v - locations[i][axis]) <= 3));
    if (!validPositions || !Array.isArray(data.cleared) ||
      !data.cleared.every(i => Number.isInteger(i) && i >= 0 && i < total)) return;
    session = Number.isSafeInteger(data.session) && data.session > 0 ? data.session : 1;
    positions = data.positions;
    cleared = new Set(data.cleared);
    const previousGentle = data.gentlePops ?? data.cleanPulls;
    if (Number.isInteger(previousGentle) && previousGentle >= 0 && previousGentle <= cleared.size) {
      gentlePops = previousGentle;
    }
    if (Array.isArray(data.volumes) && data.volumes.length === total) {
      volumes = data.volumes.map(v => Number.isFinite(v) && v >= 0 && v < 1 ? v : 0);
    }
    if (Number.isInteger(data.lastPartialId)) lastPartialId = data.lastPartialId;
    if (Array.isArray(data.strained) && data.strained.length === total) {
      strained = data.strained.map(v => v === true);
    }
  } catch { /* An incomplete save starts a fresh session. */ }
}
function say(text) {
  $("#announce").textContent = text;
}
function clearedAmount(volume) {
  if (volume > 0 && volume < 0.01) return "<1% cleared";
  return Math.floor(volume * 100) + "% cleared";
}

function partialId() {
  if (volumes[lastPartialId] > 0 && !cleared.has(lastPartialId)) return lastPartialId;
  return volumes.findIndex((v,i) => v > 0 && !cleared.has(i));
}

function idleHint() {
  if (cleared.size === total) return "All clear. Start a new session whenever you like.";
  if (partialId() !== -1) return "Press the marked spot again to finish clearing it.";
  return tools[tool].hint;
}

function hint(text, delay = 0, tone = "") {
  clearTimeout(hintTimer);
  $("#hint").textContent = text;
  hintBar.dataset.tone = tone;
  if (delay) hintTimer = setTimeout(() => hint(idleHint()), delay);
}

function showSpotNote(state, label, volume, x, y, below = false) {
  const amount = clearedAmount(volume);
  if (spotState.textContent !== label) spotState.textContent = label;
  if (spotAmount.textContent !== amount) spotAmount.textContent = amount;
  spotNote.dataset.state = state;
  spotNote.classList.toggle("below", below);
  spotNote.style.setProperty("--note-x", x + "px");
  spotNote.style.setProperty("--note-y", y + "px");
  spotNote.hidden = false;
}

function describeSpot(button) {
  const id = Number(button.dataset.id);
  const name = "Clear spot on " + locations[id][3];
  button.setAttribute("aria-label", volumes[id] > 0 ? name + ", " + clearedAmount(volumes[id]) + ". Press again to continue." : name);
}

function displayProgress() {
  $("#session-label").textContent = "SESSION " + String(session).padStart(3, "0");
  $("#score").textContent = cleared.size;
  $("#clean").textContent = gentlePops;
  const track = $("#track");
  track.setAttribute("aria-valuenow", cleared.size);
  track.replaceChildren(...locations.map((_, i) => {
    const segment = document.createElement("i");
    segment.classList.toggle("filled", i < cleared.size);
    return segment;
  }));
}
function displaySound() {
  $("#sound").setAttribute("aria-pressed", sound);
  $("#sound span").textContent = sound ? "Sound on" : "Sound off";
  $("#sound use").setAttribute("href", sound ? "#i-volume" : "#i-mute");
}
function prepareAudio() {
  if (!sound) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ||= new Context();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch { /* Some devices allow silent play only. */ }
}
function popSound() {
  if (!sound || !audio || audio.state !== "running") return;
  const now = audio.currentTime;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(tools[tool].pitch, now);
  oscillator.frequency.exponentialRampToValueAtTime(88, now + 0.075);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.19, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.12);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
}
function displayTool() {
  portrait.dataset.tool = tool;
  for (const button of tray.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.tool === tool);
  }
}
function placeSpots() {
  spotLayer.replaceChildren();
  positions.forEach(([x, y], i) => {
    if (cleared.has(i)) return;
    const button = document.createElement("button");
    button.className = "spot";
    button.dataset.id = i;
    button.dataset.kind = locations[i][2];
    describeSpot(button);
    button.style.left = x + "%";
    button.style.top = y + "%";
    button.style.setProperty("--size", (locations[i][2] === "deep" ? 43 : 54) + "%");
    button.style.setProperty("--remaining", 1-volumes[i]);
    button.innerHTML = '<span class="bump"></span>';
    spotLayer.append(button);
  });
}
function displayZoom() {
  portrait.style.setProperty("--zoom", zoomed ? 1.32 : 1);
  $("#zoom span").textContent = zoomed ? "1.3×" : "1×";
  $("#zoom").setAttribute("aria-label", zoomed ? "Zoom out" : "Zoom in on face");
  $("#zoom").setAttribute("aria-pressed", zoomed);
}
function locationOf(button, rect) {
  const box = button.getBoundingClientRect();
  return {x: box.left + box.width/2 - rect.left, y: box.top + box.height/2 - rect.top};
}

function render(active = null, settle = 0) {
  const rect = extractionView.prepare();
  for (const button of spotLayer.children) {
    const id = Number(button.dataset.id);
    if (volumes[id] > 0 && id !== active?.id) {
      extractionView.drawResting({id, kind:button.dataset.kind, volume:volumes[id], origin:locationOf(button, rect)});
    }
  }
  if (active) {
    const lens = extractionView.drawPress(active, rect, settle);
    if (active === hold) {
      showSpotNote(active.state, active.stateLabel, active.volume, lens.x, lens.y);
    } else {
      spotNote.hidden = true;
    }
  } else {
    const id = partialId();
    const button = id < 0 ? null : spotLayer.querySelector('[data-id="' + id + '"]');
    if (!button) {
      spotNote.hidden = true;
      return;
    }
    const point = locationOf(button, rect);
    const below = point.y < 76;
    showSpotNote("resume", "Press again", volumes[id], point.x, point.y + (below ? 22 : -25), below);
  }
}

function releaseContacts() {
  const ids = [...contacts.keys()];
  contacts.clear();
  for (const id of ids) {
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  }
}

function cancelHold() {
  cancelAnimationFrame(tick);
  releaseContacts();
  if (hold) {
    hold.button.classList.remove("active");
    hold.button.style.setProperty("--remaining", 1 - volumes[hold.id]);
    if (volumes[hold.id] > 0) lastPartialId = hold.id;
    describeSpot(hold.button);
    hold = null;
    save();
    hint(idleHint());
  }
  render();
}

function finishVisual(press) {
  const started = performance.now();
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 560;
  function settle(now) {
    const amount = Math.min(1, (now-started)/duration);
    if (amount === 1) render();
    else {
      render(press, amount);
      tick = requestAnimationFrame(settle);
    }
  }
  tick = requestAnimationFrame(settle);
}

function particles(i) {
  const [x, y] = positions[i];
  for (let n = 1; n < 6; n++) {
    const element = document.createElement("span");
    element.className = n === 1 ? "clear-mark" : "twinkle";
    element.style.setProperty("--x", x + "%");
    element.style.setProperty("--y", y + "%");
    if (n > 1) {
      const angle = n * Math.PI / 2 + 0.42;
      element.textContent = "✦";
      element.style.setProperty("--dx", Math.cos(angle) * 31 + "px");
      element.style.setProperty("--dy", Math.sin(angle) * 31 - 7 + "px");
    }
    element.addEventListener("animationend", () => element.remove(), { once: true });
    effects.append(element);
  }
}
function completePress() {
  const press = hold;
  hold = null;
  hovering = false;
  releaseContacts();
  const gentle = !strained[press.id];
  cleared.add(press.id);
  if (gentle) gentlePops++;
  volumes[press.id] = 0;
  press.button.remove();
  finishVisual(press);
  particles(press.id);
  popSound();
  if (navigator.vibrate) navigator.vibrate(15);
  displayProgress();
  save();
  say((gentle ? "Gentle pop. " : "Spot cleared. ") + cleared.size + " of " + total + " cleared.");
  if (cleared.size === total) {
    hint("All clear. Enjoy the calm!");
    finishTimer = setTimeout(showComplete, 650);
  } else {
    hint(gentle ? "Gentle pop!" : "Spot cleared!", 1150);
    if (press.mode === "keyboard") spotLayer.querySelector("button")?.focus({preventScroll:true});
  }
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);

function positionOf(event) {
  const rect = stage.getBoundingClientRect();
  return {x:event.clientX - rect.left, y:event.clientY - rect.top, pressure:event.pressure};
}

function nearestSpot(point, radius) {
  const rect = stage.getBoundingClientRect();
  let nearest = null;
  for (const button of spotLayer.children) {
    const gap = distance(point, locationOf(button,rect));
    if (gap <= radius) {
      nearest = button;
      radius = gap;
    }
  }
  return nearest;
}

function applyContact(press, elapsed) {
  const points = [...contacts.values()];
  const first = points[0] || press.origin;
  const settings = tools[press.tool];
  let force = Math.min(1.09, 0.12 + elapsed * settings.load);
  let balance = 1;
  if (press.mode === "pinch") {
    const second = points[1];
    const span = distance(first,second);
    press.center = {x:(first.x+second.x)/2, y:(first.y+second.y)/2};
    press.angle = Math.atan2(second.y-first.y, second.x-first.x);
    const travel = press.startSpan-span;
    const seated = clamp((80-press.startSpan)/30,0,1);
    // Opposed contacts can press in place. Once their spacing changes, the
    // player controls the squeeze directly and can relax it by opening up.
    if (Math.abs(travel) > 3 && press.seatedForce == null) press.seatedForce = press.force;
    force = press.seatedForce == null
      ? 0.12 + Math.min(elapsed*0.61,0.84) * seated
      : press.seatedForce + travel / Math.max(12,press.startSpan*0.52);
    press.gap = clamp(span/2 - 5 - 4*Math.min(force,1),2,54);
    const opposed = (first.x-press.origin.x)*(second.x-press.origin.x) +
      (first.y-press.origin.y)*(second.y-press.origin.y) < 0;
    if (!opposed) balance = 0;
  } else if (press.mode === "side") {
    const dx = first.x-press.origin.x;
    const dy = first.y-press.origin.y;
    const along = dx*Math.cos(press.angle) + dy*Math.sin(press.angle);
    const sideways = -dx*Math.sin(press.angle) + dy*Math.cos(press.angle);
    // One pointer controls the near fingertip. Its partner mirrors the motion.
    press.center = {x:press.origin.x-Math.sin(press.angle)*sideways/2,
      y:press.origin.y+Math.cos(press.angle)*sideways/2};
    force = 0.13 + (press.startSpan-along) / Math.max(8,press.startSpan*0.76);
    press.gap = clamp(along-2,2,40);
  } else {
    press.center = first;
    // A pressure-sensitive pen can control the force directly.
    if (press.mode === "pen" && first.pressure > 0 && first.pressure !== 0.5) {
      force = 0.08 + first.pressure;
    }
    press.gap = 16 - 12 * Math.min(1,force);
  }
  const offset = distance(press.center, press.origin);
  press.alignment = balance * clamp(1-(offset/settings.radius)**2,0,1);
  return clamp(force,0,1.09);
}

function pressFrame(now) {
  if (!hold) return;
  const press = hold;
  const dt = clamp((now - press.previous)/1000,0,0.05);
  press.previous = now;
  const requested = applyContact(press, Math.max(0,(now-press.started)/1000));
  press.force += (requested-press.force) * (1-Math.exp(-dt*13));
  const opening = openingForce[press.kind];
  const usefulForce = press.force * press.alignment;
  const openingRatio = clamp((usefulForce-opening)/0.17,0,1);
  // Over-compression closes the opening. Easing the grip restores the flow.
  const flow = openingRatio * clamp((1.04-press.force)/0.15,0,1);
  const toolRate = press.tool === "loop" && press.kind === "deep" ? 1.32 : 1;
  press.volume = Math.min(1, press.volume + dt * flow * flowRate[press.kind] * toolRate);
  volumes[press.id] = press.volume;
  if (press.force > 1.01 || (flow > 0.15 && press.alignment < 0.59)) strained[press.id] = true;
  if (press.volume >= 1) {
    completePress();
    return;
  }
  const manual = press.mode === "pinch" || press.mode === "side";
  let state, label, feedback;
  if (press.alignment < 0.44) {
    state = "align";
    label = "Adjust position";
    feedback = press.tool === "loop" ? "Center the loop around the spot." : "Keep the spot between the two tips.";
  } else if (press.force >= 1.04) {
    state = "paused";
    label = "Flow paused";
    feedback = manual ? "Too much pressure. Relax the squeeze to restart the flow." : "Too much pressure. Lift, then press this spot again.";
  } else if (press.force > 0.96) {
    state = "ease";
    label = "Flow slowing";
    feedback = manual ? "Ease the squeeze a little to keep the flow going." : "Ease off, then press again. Your progress will stay.";
  } else if (flow > 0) {
    state = "flow";
    label = "Releasing";
    feedback = "The spot is releasing.";
  } else {
    state = "press";
    label = press.startVolume > 0 ? "Continuing" : press.kind === "deep" ? "Deeper spot" : "Pressing";
    feedback = manual ? "Squeeze gently inward." : press.kind === "deep" ? "Deeper spot. It may take a second squeeze." : "Pressing gently…";
  }
  if (state !== press.state) {
    press.state = state;
    press.stateLabel = label;
    const attention = state === "ease" || state === "paused";
    hint(feedback, 0, attention ? "attention" : "");
    if (press.mode === "keyboard" || state === "paused") say(label + ". " + feedback);
  }
  render(press);
  tick = requestAnimationFrame(pressFrame);
}

function beginPress(button, mode) {
  if (!button || dialog.open || cleared.has(Number(button.dataset.id))) return;
  cancelAnimationFrame(tick);
  if (hold) {
    hold.button.classList.remove("active");
    hold.button.style.setProperty("--remaining", 1-volumes[hold.id]);
    if (volumes[hold.id] > 0) lastPartialId = hold.id;
    describeSpot(hold.button);
  }
  prepareAudio();
  const origin = locationOf(button,stage.getBoundingClientRect());
  const points = [...contacts.values()];
  let angle = 0;
  let startSpan = 0;
  if (mode === "pinch") {
    startSpan = distance(points[0],points[1]);
  } else if (mode === "side") {
    startSpan = distance(points[0],origin);
    angle = Math.atan2(points[0].y-origin.y,points[0].x-origin.x);
  }
  const id = Number(button.dataset.id);
  const now = performance.now();
  hold = {id, button, mode, tool, origin, center:origin, kind:button.dataset.kind,
    angle, startSpan, gap:16, force:0.06, alignment:1, volume:volumes[id],
    previous:now, started:now, startVolume:volumes[id], state:"", stateLabel:""};
  button.classList.add("active");
  pressFrame(now);
}

function easeOff() {
  const press = hold;
  cancelHold();
  if (!press) return;
  if (press.volume > 0 && press.volume > press.startVolume) {
    hint(idleHint());
    say(clearedAmount(press.volume) + ". Press the same spot again to continue.");
  } else {
    let next = "Hold a little longer to start the squeeze.";
    if (press.state === "align") next = press.tool === "loop" ? "Center the loop, then hold to press." : "Press with the spot between the two tips.";
    else if (press.mode === "pinch" || press.mode === "side") next = "Squeeze inward from the sides of the spot.";
    hint(next, 4000);
    say(next);
  }
}

stage.addEventListener("pointerdown", event => {
  if (event.button !== 0 || dialog.open || event.target.closest("#expand")) return;
  if (contacts.size && (event.pointerType !== "touch" || tool === "loop" || contacts.size === 2)) return;
  const point = positionOf(event);
  const direct = event.target.closest(".spot");
  if (!direct && !event.target.closest(".portrait") && !contacts.size) return;
  const button = direct || nearestSpot(point, tool === "loop" ? 16 : 27);
  if (!button && event.pointerType !== "touch") return;
  event.preventDefault();
  contacts.set(event.pointerId, point);
  stage.setPointerCapture(event.pointerId);
  if (contacts.size === 2) {
    const [a,b] = contacts.values();
    const midpoint = {x:(a.x+b.x)/2, y:(a.y+b.y)/2};
    const between = nearestSpot(midpoint,24);
    if (between && distance(a,b) >= 14 && distance(a,b) <= 144) beginPress(between,"pinch");
    else cancelHold();
    return;
  }
  if (button) {
    const radius = distance(point,locationOf(button,stage.getBoundingClientRect()));
    const fromSide = tool !== "loop" && radius >= 10;
    beginPress(button, fromSide ? "side" : event.pointerType === "pen" ? "pen" : "direct");
  }
});
stage.addEventListener("pointermove", event => {
  if (contacts.has(event.pointerId)) {
    contacts.set(event.pointerId, positionOf(event));
    return;
  }
  if (event.pointerType !== "mouse" || hold || contacts.size || event.buttons) return;
  const button = event.target.closest(".spot");
  if (button) {
    render();
    const center = positionOf(event);
    const origin = locationOf(button, stage.getBoundingClientRect());
    extractionView.drawTool({tool, center, origin, gap:17, angle:0}, 0.02);
  } else if (hovering) render();
  hovering = !!button;
});
stage.addEventListener("pointerleave", () => {
  if (hovering && !hold) render();
  hovering = false;
});
stage.addEventListener("pointerup", event => {
  if (contacts.has(event.pointerId)) easeOff();
});
for (const type of ["pointercancel", "lostpointercapture"]) {
  stage.addEventListener(type, event => {
    if (contacts.has(event.pointerId)) cancelHold();
  });
}
stage.addEventListener("contextmenu", event => event.preventDefault());
spotLayer.addEventListener("keydown", event => {
  if (event.key === "Escape" && hold) {
    event.preventDefault();
    cancelHold();
    return;
  }
  if (![" ", "Enter"].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat && !hold && !contacts.size) beginPress(event.target.closest(".spot"),"keyboard");
});
spotLayer.addEventListener("keyup", event => {
  if (![" ", "Enter"].includes(event.key)) return;
  event.preventDefault();
  if (hold?.mode === "keyboard") easeOff();
});
spotLayer.addEventListener("focusout", () => { if (hold?.mode === "keyboard") cancelHold(); });
spotLayer.addEventListener("click", event => {
  if (event.detail !== 0 || contacts.size) return;
  if (hold) easeOff();
  else beginPress(event.target.closest(".spot"),"keyboard");
});
window.addEventListener("resize", cancelHold);
window.addEventListener("blur", cancelHold);
document.addEventListener("visibilitychange", () => { if (document.hidden) cancelHold(); });
tray.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  cancelHold();
  tool = button.dataset.tool;
  displayTool();
  hint(idleHint());
  save();
  say(tools[tool].name + " selected.");
});
$("#sound").addEventListener("click", () => {
  sound = !sound;
  displaySound();
  prepareAudio();
  if (sound) popSound();
  save();
});
$("#zoom").addEventListener("click", () => {
  cancelHold();
  zoomed = !zoomed;
  displayZoom();
  render();
});
function showDialog(title, html, actionText, action) {
  cancelHold();
  $("#dialog-title").textContent = title;
  $("#dialog-copy").innerHTML = html;
  $("#dialog-action").textContent = actionText;
  dialogAction = action;
  if (!dialog.open) dialog.showModal();
  $("#dialog-action").focus();
}
function showComplete() {
  showDialog("All clear!", "<p>Eight spots cleared with " + gentlePops + (gentlePops === 1 ? " gentle pop." : " gentle pops.") + "</p>", "Start a new session", newSession);
}
function newSession() {
  cancelHold();
  clearTimeout(finishTimer);
  session++;
  cleared = new Set();
  gentlePops = 0;
  volumes.fill(0);
  lastPartialId = -1;
  strained.fill(false);
  positions = makePositions(true);
  zoomed = false;
  effects.replaceChildren();
  placeSpots();
  render();
  displayZoom();
  displayProgress();
  hint(tools[tool].hint);
  say("New session. Eight spots to clear.");
  save();
}
$("#new").addEventListener("click", newSession);
$("#help").addEventListener("click", () => {
  showDialog("How to play", "<ol><li>With fingertips or swabs, press on opposite sides of a spot. Pinch inward for more pressure, or open your fingers slightly to ease off.</li><li>With a mouse or one finger, press over the spot for a paired squeeze. For finer control, start beside it and slide inward.</li><li>With the loop, center its opening over the spot and press. The white plug comes out under pressure. If excess pressure stops the flow, lift and press the same spot again. The percentage shows how much you have already cleared.</li></ol><p class='key-tip'>On a keyboard, Tab to a spot, hold Space or Enter to press, and lift to ease off.</p>", "Back to the studio");
});
$("#close").addEventListener("click", () => dialog.close());
$("#dialog-action").addEventListener("click", () => { dialog.close(); dialogAction?.(); });
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
function updateExpanded() {
  const expanded = !!document.fullscreenElement || frame.classList.contains("expanded");
  $("#expand").setAttribute("aria-label", expanded ? "Exit expanded view" : "Expand face view");
  $("#expand").title = expanded ? "Exit expanded view (F)" : "Expand face view (F)";
  document.body.style.overflow = expanded ? "hidden" : "";
}
async function toggleExpanded() {
  cancelHold();
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (frame.classList.contains("expanded")) frame.classList.remove("expanded");
  else {
    try {
      if (!frame.requestFullscreen) throw new Error("Use expanded layout");
      await frame.requestFullscreen();
    } catch { frame.classList.add("expanded"); }
  }
  updateExpanded();
}
$("#expand").addEventListener("click", toggleExpanded);
document.addEventListener("fullscreenchange", updateExpanded);
window.addEventListener("keydown", event => {
  if (dialog.open || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key.toLowerCase() === "f") toggleExpanded();
  if (event.key === "Escape" && frame.classList.contains("expanded")) toggleExpanded();
});
restore();
placeSpots();
displayProgress();
displayTool();
displaySound();
displayZoom();
hint(idleHint());
const stageObserver = new ResizeObserver(([entry]) => {
  stage.style.setProperty("--stage-height", entry.contentRect.height + "px");
  render(hold);
});
stageObserver.observe(stage);
portrait.addEventListener("transitionend", () => render(hold));
