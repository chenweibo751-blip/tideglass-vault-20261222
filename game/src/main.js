// main.js — game state, input and the loop for The Tideglass Vault.
// Canvas point-and-click: hotspots in the room, close-up panels, an inventory
// that combines, a journal, stalled-only hints, a 60-minute tide clock,
// autosave, and full keyboard play (Tab/Enter, 1–9, arrows on the dial).

import {
  DIAL_STEP, ITEMS, TIDE_LIMIT_SECONDS, dialAligned, freshState, locksOpen,
  nextHint, noteClue, pressStud, stageShot, tryDrawerWheels, trySafeCode,
} from './puzzles.js';
import { HOTSPOTS, drawRoom } from './room.js';
import { drawPanel } from './panels.js';
import { drawEscaped, drawHud, drawPaused, drawTitle } from './hud.js';
import { setMuted, sfx, wakeAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const SAVE_KEY = 'tideglass-vault-save-v1';

let G = freshState();
let hits = [];
let lastProgressAt = 0;
let lastSaveAt = 0;

function toast(msg, seconds) {
  G.toast = msg;
  G.toastUntil = performance.now() + (seconds || 4.2) * 1000;
}

function progress() {
  lastProgressAt = G.elapsed;
  save();
}

function save() {
  if (shot) return;
  try {
    const { screen, panel, hoverId, focusId, toast: _t, toastUntil: _u, shake: _s, ...rest } = G;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch (e) { /* private mode: play on without saving */ }
}

function load() {
  if (shot || params.get('fresh')) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    G = Object.assign(freshState(), data);
    G.screen = 'title';
    G.panel = null;
    lastProgressAt = G.elapsed;
  } catch (e) { /* corrupted save: start clean */ }
}

function restart() {
  const muted = G.muted;
  G = freshState();
  G.muted = muted;
  G.screen = 'play';
  lastProgressAt = 0;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  toast('Locked in again. The tide chart hangs in plain sight — start there.', 5);
  sfx.bell();
}

function give(item) {
  if (!G.inv.includes(item)) G.inv.push(item);
}

function take(item) {
  G.inv = G.inv.filter(i => i !== item);
  if (G.selected === item) G.selected = null;
}

function openDrawerIfSolved() {
  if (G.drawerOpen || !tryDrawerWheels(G)) return false;
  G.drawerOpen = true;
  give('brassKey');
  give('oilCan');
  noteClue(G, 'drawer', 'Drawer opened: brass key and an oil can.');
  toast('The wheels settle — moon, wave, star. Inside: a brass key and an oil can.', 5.5);
  sfx.drawer();
  progress();
  return true;
}

function openSafeIfSolved() {
  if (G.safeOpen) return false;
  if (!trySafeCode(G)) {
    toast('The safe refuses ' + G.keypad + '. Tide first, then the hour.', 4);
    G.keypad = '';
    G.shake = 1;
    sfx.denied();
    return false;
  }
  G.safeOpen = true;
  give('rustyCrank');
  give('tideLens');
  noteClue(G, 'safe', 'Safe code 7411 — gauge 7.4, then the hour 11.');
  toast('Tumblers fall: 7-4-1-1. Inside: a rusty crank and a green tide lens.', 5.5);
  sfx.safe();
  setTimeout(() => sfx.unlock(), 220);
  progress();
  return true;
}

function checkDial() {
  if (G.locks.dial || !dialAligned(G)) return;
  G.locks.dial = true;
  noteClue(G, 'dial', 'Tide dial aligned: its moon stands at the top mark.');
  toast('The dial’s moon stands at the top, level with the real one. Bolt two draws back. (' + locksOpen(G) + '/3)', 5.5);
  sfx.unlock();
  progress();
}

function escape() {
  G.screen = 'escaped';
  G.panel = null;
  G.selected = null;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  sfx.door();
}

function combineOilAndCrank() {
  take('rustyCrank');
  give('oiledCrank');
  G.selected = 'oiledCrank';
  noteClue(G, 'oil', 'Oil freed the crank. It fits the door dial socket.');
  toast('Oil, patience, a squeak — the crank turns sweetly now.', 4.5);
  sfx.pickup();
  progress();
}

function useHint() {
  if (G.screen !== 'play') return;
  const stalledFor = G.elapsed - lastProgressAt;
  if (stalledFor < 25 && G.hints >= 0 && lastProgressAt > 0) {
    toast('The room has not stalled yet — look once more before asking. (Hint in ' + Math.ceil(25 - stalledFor) + 's)', 3.6);
    sfx.click();
    return;
  }
  G.hints += 1;
  lastProgressAt = G.elapsed;
  toast('💡 ' + nextHint(G), 7);
  sfx.bell();
  save();
}

function activate(id) {
  if (!id) return;
  wakeAudio();
  if (id === 'btn:begin') {
    G.screen = 'play';
    toast(G.inv.length ? 'Back in the tide room. The sea kept climbing without you.' :
      'Locked in. One door, three locks — and a painting that hangs in plain sight.', 5);
    sfx.bell();
    return;
  }
  if (id === 'btn:again') { restart(); return; }
  if (id === 'btn:resume' || id === 'btn:pause') {
    if (G.screen === 'play') { G.paused = !G.paused; sfx.click(); }
    return;
  }
  if (id === 'btn:mute') {
    G.muted = !G.muted;
    setMuted(G.muted);
    toast(G.muted ? 'Muted. The sea goes quiet.' : 'Sound on — hear that? The tide.', 2.6);
    save();
    return;
  }
  if (G.screen !== 'play' || G.paused) return;
  if (id === 'btn:journal') { G.panel = G.panel === 'journal' ? null : 'journal'; sfx.click(); return; }
  if (id === 'btn:hint') { useHint(); return; }
  if (id === 'close') { G.panel = null; sfx.click(); return; }

  if (id.startsWith('inv:')) {
    const item = G.inv[Number(id.slice(4))];
    if (!item) return;
    const pair = [G.selected, item].sort().join('+');
    if (pair === 'oilCan+rustyCrank') { combineOilAndCrank(); return; }
    G.selected = G.selected === item ? null : item;
    toast(ITEMS[item].name + ' — ' + ITEMS[item].blurb, 3.4);
    sfx.click();
    return;
  }

  if (id.startsWith('wheel:')) {
    const i = Number(id.slice(6));
    G.wheels[i] = (G.wheels[i] + 1) % 6;
    sfx.wheel();
    if (!openDrawerIfSolved()) save();
    return;
  }
  if (id.startsWith('digit:')) {
    if (G.keypad.length < 4) {
      G.keypad += id.slice(6);
      sfx.keypad();
      if (G.keypad.length === 4) setTimeout(openSafeIfSolved, 240);
    }
    return;
  }
  if (id === 'key:clear') { G.keypad = ''; sfx.click(); return; }
  if (id === 'key:enter') {
    if (G.keypad.length === 4) openSafeIfSolved();
    else { toast('Four digits. The gauge and the clock each hold two.', 3.6); sfx.denied(); }
    return;
  }

  if (id === 'door:padlock') {
    if (G.locks.padlock) return;
    if (G.inv.includes('brassKey')) {
      G.locks.padlock = true;
      G.selected = null;
      noteClue(G, 'padlock', 'Padlock open with the brass key. Two locks remain.');
      toast('The brass key turns like it was made for this — it was. Padlock open. (' + locksOpen(G) + '/3)', 5);
      sfx.unlock();
      progress();
    } else {
      toast('A serious padlock. It wants its brass key.', 3.6);
      sfx.denied();
    }
    return;
  }
  if (id === 'door:fitcrank') {
    if (G.inv.includes('oiledCrank')) {
      take('oiledCrank');
      G.crankFitted = true;
      toast('The oiled crank seats into the dial socket with a soft clunk.', 4.2);
      sfx.crank();
      progress();
    } else if (G.inv.includes('rustyCrank')) {
      toast('The crank is seized solid. Oil first — select the oil can, then the crank.', 4.5);
      sfx.denied();
    }
    return;
  }
  if (id === 'door:rotL' || id === 'door:rotR') {
    if (!G.crankFitted || G.locks.dial) return;
    G.dialAngle = ((G.dialAngle + (id === 'door:rotR' ? DIAL_STEP : -DIAL_STEP)) % 360 + 360) % 360;
    sfx.crank();
    checkDial();
    save();
    return;
  }
  if (id === 'door:lens') {
    if (G.lensFitted) { toast('Through the lens: “the sea reads backwards.”', 4); return; }
    if (G.inv.includes('tideLens')) {
      G.lensFitted = true;
      G.selected = null;
      noteClue(G, 'lens', 'Lens engraving: “the sea reads backwards” — reverse the drawer order.');
      toast('The lens seats in the peephole. Round it, fine engraving: “the sea reads backwards.”', 6);
      sfx.pickup();
      progress();
    } else {
      toast('Fine engraving round the peephole — too small to read bare-eyed. A lens would do it.', 4.5);
      sfx.click();
    }
    return;
  }
  if (id.startsWith('door:stud:')) {
    if (G.locks.studs) return;
    const glyph = id.slice(10);
    const result = pressStud(G, glyph);
    if (result === 'wrong') {
      toast('A dull clunk — wrong order. The studs reset. What did the engraving say?', 4.5);
      G.shake = 0.8;
      sfx.denied();
    } else if (result === 'solved') {
      G.locks.studs = true;
      noteClue(G, 'studs', 'Studs pressed wave › moon › star — the sea read backwards.');
      toast('Wave, moon, star — the sea read backwards. The last bolt slides home. (' + locksOpen(G) + '/3)', 5.5);
      sfx.stud();
      setTimeout(() => sfx.unlock(), 200);
      progress();
    } else {
      toast('The ' + glyph + ' stud sinks and stays. ' + G.studSeq.length + ' of 3.', 3);
      sfx.stud();
    }
    save();
    return;
  }
  if (id === 'door:push') {
    if (locksOpen(G) === 3) escape();
    return;
  }

  // room hotspots
  const hot = HOTSPOTS.find(h => h.id === id);
  if (!hot) return;
  if (id === 'door') {
    if (locksOpen(G) === 3) { escape(); return; }
    G.panel = 'door';
    if (G.selected === 'brassKey' && !G.locks.padlock) { activate('door:padlock'); return; }
    if (G.selected === 'tideLens' && !G.lensFitted) { activate('door:lens'); return; }
    sfx.click();
    return;
  }
  if (id === 'painting') {
    G.panel = 'painting';
    if (noteClue(G, 'painting', 'Painting: ☾ ≈ ★ under three linked stars. Tide gauge 7.4.')) progress();
    sfx.click();
    return;
  }
  if (id === 'clock') {
    G.panel = 'clock';
    if (noteClue(G, 'clock', 'Tide clock stopped 11:47. Plate: “tide first, then the hour.”')) progress();
    sfx.click();
    return;
  }
  if (id === 'drawer') { G.panel = 'drawer'; sfx.click(); return; }
  if (id === 'safe') { G.panel = 'safe'; sfx.click(); return; }
  if (id === 'shelf') {
    toast('Tide tables, harbour law, a novel with the last page torn out. Nothing that opens a lock.', 4.5);
    noteClue(G, 'shelf', 'Bookshelf: tide tables and harbour law. No key hidden there.');
    sfx.click();
    return;
  }
  if (id === 'window') {
    const left = Math.max(0, Math.round((TIDE_LIMIT_SECONDS - G.elapsed) / 60));
    toast('The moon stands over the harbour and the sea is climbing the stair. About ' + left + ' minutes to high tide.', 4.5);
    sfx.click();
    return;
  }
  if (id === 'lamp') {
    toast('The oil lamp burns steady. Its light makes the brass locks gleam — padlock, dial, studs.', 4.2);
    sfx.click();
    return;
  }
}

function hitAt(x, y) {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function canvasPoint(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * 1280 / r.width,
    y: (ev.clientY - r.top) * 720 / r.height,
  };
}

canvas.addEventListener('mousemove', ev => {
  const p = canvasPoint(ev);
  const hit = hitAt(p.x, p.y);
  const id = hit ? hit.id : null;
  if (id !== G.hoverId) {
    G.hoverId = id;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  }
});
canvas.addEventListener('click', ev => {
  const p = canvasPoint(ev);
  const hit = hitAt(p.x, p.y);
  if (hit) activate(hit.id);
  else if (G.screen === 'title') activate('btn:begin');
});

window.addEventListener('keydown', ev => {
  const key = ev.key;
  if (key === 'Tab') {
    ev.preventDefault();
    const ids = hits.map(h => h.id);
    if (!ids.length) return;
    const i = ids.indexOf(G.focusId);
    G.focusId = ids[(i + (ev.shiftKey ? -1 : 1) + ids.length) % ids.length];
    G.hoverId = G.focusId;
    sfx.hover();
    return;
  }
  if (key === 'Enter' || key === ' ') {
    ev.preventDefault();
    if (G.screen === 'title') activate('btn:begin');
    else if (G.screen === 'escaped') activate('btn:again');
    else if (G.focusId) activate(G.focusId);
    return;
  }
  const k = key.toLowerCase();
  if (k === 'escape') { if (G.panel) { G.panel = null; sfx.click(); } return; }
  if (k === 'p') { activate('btn:pause'); return; }
  if (k === 'm') { activate('btn:mute'); return; }
  if (k === 'r') {
    if (G.screen === 'escaped' || G.screen === 'title' || confirmRestart()) restart();
    return;
  }
  if (G.screen !== 'play' || G.paused) return;
  if (k === 'h') { useHint(); return; }
  if (k === 'j') { activate('btn:journal'); return; }
  if (/^[1-9]$/.test(k)) { activate('inv:' + (Number(k) - 1)); return; }
  if (G.panel === 'safe' && /^[0-9]$/.test(k)) { activate('digit:' + k); return; }
  if (G.panel === 'door' && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    ev.preventDefault();
    activate(key === 'ArrowRight' ? 'door:rotR' : 'door:rotL');
  }
});

let restartArmedUntil = 0;
function confirmRestart() {
  if (performance.now() < restartArmedUntil) return true;
  restartArmedUntil = performance.now() + 3000;
  toast('Press R again within 3 seconds to abandon this escape and restart.', 3);
  return false;
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (G.screen === 'play' && !G.paused) {
    G.elapsed += dt;
    if (G.elapsed >= TIDE_LIMIT_SECONDS) {
      G.elapsed = TIDE_LIMIT_SECONDS - 300;
      G.paused = true;
      noteClue(G, 'drowned', 'High tide reached the stair — the keeper hauled you back. Five minutes, no more.');
      toast('🌊 High tide takes the stair! The keeper hauls you back — five minutes of grace. Press P.', 7);
      sfx.bell();
      save();
    }
    if (now - lastSaveAt > 5000) { lastSaveAt = now; save(); }
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3.2);
  const swingTarget = G.screen === 'escaped' ? 1 : 0;
  G.doorSwing += (swingTarget - G.doorSwing) * Math.min(1, dt * 2.2);
  if (shot === 'escape') G.doorSwing = 1;

  hits = [];
  ctx.clearRect(0, 0, 1280, 720);
  drawRoom(ctx, G, now);
  if (G.screen === 'play' && !G.panel && !G.paused) {
    for (const h of HOTSPOTS) hits.push({ ...h });
  }
  drawHud(ctx, G, now, hits);
  if (G.screen === 'title') drawTitle(ctx, G, now, hits);
  if (G.screen === 'play' && G.panel) drawPanel(ctx, G, now, hits);
  if (G.paused && G.screen === 'play') drawPaused(ctx, G, hits);
  if (G.screen === 'escaped') drawEscaped(ctx, G, now, hits);
  requestAnimationFrame(frame);
}

load();
if (shot) stageShot(G, shot);
setMuted(G.muted);
window.__tideglass = {
  get state() { return G; },
  get hits() { return hits; },
  activate,
};
requestAnimationFrame(frame);
