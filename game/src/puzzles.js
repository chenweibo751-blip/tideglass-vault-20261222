// puzzles.js — the interlocking clue chain of The Tideglass Vault.
// One room, three locks on one door, and every answer is read off something
// else in the room: the painting orders the desk drawer, the painting's tide
// gauge plus the stopped tide clock spell the safe code, the safe yields a
// rusty crank and a tide lens, the drawer's oil frees the crank for the door
// dial, and the lens reads the engraving that orders the brass studs.

export const GLYPHS = ['moon', 'wave', 'star', 'shell', 'anchor', 'gull'];
export const GLYPH_CHAR = { moon: '☾', wave: '≈', star: '★', shell: '◎', anchor: '⚓', gull: '⌒' };

// The painting links three bright stars; under them, left to right, the
// keeper painted the order the desk drawer's symbol wheels must show.
export const DRAWER_ORDER = ['moon', 'wave', 'star'];
// Tide gauge on the painting reads 7.4; the clock stopped at 11:47 and its
// plate says "tide first, then the hour" — 74 then 11.
export const SAFE_CODE = '7411';
// The lens engraving: "the sea reads backwards" — the drawer's order reversed.
export const STUD_ORDER = ['wave', 'moon', 'star'];
export const DIAL_STEP = 15;          // degrees per crank click
export const DIAL_START = 135;        // moon marker parked far from the top
export const TIDE_LIMIT_SECONDS = 60 * 60;

export const ITEMS = {
  brassKey:   { name: 'Brass key',    blurb: 'Heavy, warm from the drawer. Teeth like a tiny harbour.' },
  oilCan:     { name: 'Oil can',      blurb: 'Lamp oil, half full. Smells of almonds and rust.' },
  rustyCrank: { name: 'Rusty crank',  blurb: 'Seized solid. It will not turn anything like this.' },
  oiledCrank: { name: 'Oiled crank',  blurb: 'Turns sweetly now. Shaped for the door dial socket.' },
  tideLens:   { name: 'Tide lens',    blurb: 'Ground glass, green as harbour water. Made for the peephole.' },
};

export function freshState() {
  return {
    screen: 'title',            // title | play | escaped
    paused: false,
    panel: null,                // painting | drawer | clock | safe | door | journal
    inv: [],
    selected: null,
    wheels: [3, 5, 0],          // drawer symbol wheels, indices into GLYPHS
    drawerOpen: false,
    safeOpen: false,
    keypad: '',
    dialAngle: DIAL_START,
    crankFitted: false,
    lensFitted: false,
    locks: { padlock: false, dial: false, studs: false },
    studSeq: [],
    journal: [],
    seen: {},
    hints: 0,
    elapsed: 0,
    toast: '',
    toastUntil: 0,
    hoverId: null,
    focusId: null,
    muted: false,
    shake: 0,
    doorSwing: 0,
    lastActionAt: 0,
  };
}

export function locksOpen(G) {
  return (G.locks.padlock ? 1 : 0) + (G.locks.dial ? 1 : 0) + (G.locks.studs ? 1 : 0);
}

export function noteClue(G, key, line) {
  if (G.seen[key]) return false;
  G.seen[key] = true;
  G.journal.push(line);
  return true;
}

export function objective(G) {
  if (G.screen === 'escaped') return 'Out — before the tide took the stair.';
  if (locksOpen(G) === 3) return 'All three locks are open. Push the door.';
  if (!G.drawerOpen) return 'Find a way into the desk drawer.';
  if (!G.safeOpen) return 'The safe wants four digits. The room already knows them.';
  if (G.inv.includes('rustyCrank')) return 'The crank is seized. Something in your pockets frees rust.';
  if (!G.locks.padlock) return 'Three locks on the oak door. Start with the padlock.';
  if (!G.locks.dial) return G.crankFitted
    ? 'Turn the tide dial until its moon matches the window.'
    : 'Fit the oiled crank and turn the tide dial to match the window.';
  if (!G.locks.studs) return 'Read the door the way the keeper read the sea.';
  return 'Escape before high tide.';
}

// A hint is only offered once the room has stalled; main.js gates the button
// on time since the last progress, and every hint taken is counted.
export function nextHint(G) {
  if (!G.seen.painting) return 'The tide chart painting is not decoration. Click it and read the margin.';
  if (!G.drawerOpen) return 'Three bright stars, three glyphs beneath them, left to right: that is the drawer order.';
  if (!G.seen.clock) return 'The tide clock stopped on purpose. Look behind its pendulum.';
  if (!G.safeOpen) return 'Tide first, then the hour: the gauge digits, then the clock hour. Four digits.';
  if (G.inv.includes('rustyCrank')) return 'Select the oil can, then click the rusty crank in your inventory.';
  if (!G.locks.padlock) return 'Select the brass key and click the padlock on the door.';
  if (!G.crankFitted) return 'Open the door panel and fit the oiled crank into the dial socket.';
  if (!G.locks.dial) return 'Turn the dial until its moon marker stands at the top, level with the real moon.';
  if (!G.lensFitted) return 'Select the tide lens and click the peephole in the door panel.';
  if (!G.locks.studs) return 'The engraving says the sea reads backwards. Reverse the drawer order on the studs.';
  return 'Push the door. The tide will not wait.';
}

export function tryDrawerWheels(G) {
  const shown = G.wheels.map(i => GLYPHS[i]);
  return shown.every((g, i) => g === DRAWER_ORDER[i]);
}

export function trySafeCode(G) {
  return G.keypad === SAFE_CODE;
}

export function dialAligned(G) {
  const a = ((G.dialAngle % 360) + 360) % 360;
  return a === 0;
}

export function pressStud(G, glyph) {
  G.studSeq.push(glyph);
  const i = G.studSeq.length - 1;
  if (STUD_ORDER[i] !== glyph) {
    G.studSeq = [];
    return 'wrong';
  }
  if (G.studSeq.length === STUD_ORDER.length) return 'solved';
  return 'ok';
}

export function ratingFor(G) {
  const minutes = G.elapsed / 60;
  if (G.hints === 0 && minutes <= 20) return 'S — Keeper of the Tide';
  if (G.hints <= 2 && minutes <= 35) return 'A — Harbour-wise';
  if (G.hints <= 5) return 'B — Out, and mostly dry';
  return 'C — The sea nearly kept you';
}

export function formatClock(secondsLeft) {
  const s = Math.max(0, Math.ceil(secondsLeft));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

// Shot presets: staged, honest mid-game states for the maker's screenshots.
export function stageShot(G, shot) {
  G.screen = 'play';
  G.elapsed = 14 * 60 + 22;
  noteClue(G, 'painting', 'Painting: ☾ ≈ ★ under three linked stars. Tide gauge 7.4.');
  if (shot === 'cover') {
    G.drawerOpen = true; G.safeOpen = true;
    G.wheels = DRAWER_ORDER.map(g => GLYPHS.indexOf(g));
    G.inv = ['brassKey', 'oilCan', 'oiledCrank', 'tideLens'];
    G.locks.padlock = true;
    G.crankFitted = true;
    G.dialAngle = 45;
    noteClue(G, 'clock', 'Tide clock stopped 11:47. Plate: "tide first, then the hour."');
    noteClue(G, 'safe', 'Safe code 7411 — gauge 7.4, then the hour 11.');
    G.toast = 'Padlock open — two locks to go. The dial wants its moon at the top.';
    G.toastUntil = performance.now() + 60000;
  } else if (shot === 'drawer') {
    G.wheels = [0, 1, 4];
    G.panel = 'drawer';
  } else if (shot === 'safe') {
    G.drawerOpen = true;
    G.wheels = DRAWER_ORDER.map(g => GLYPHS.indexOf(g));
    G.inv = ['brassKey', 'oilCan'];
    G.keypad = '74';
    G.panel = 'safe';
    noteClue(G, 'clock', 'Tide clock stopped 11:47. Plate: "tide first, then the hour."');
    noteClue(G, 'drawer', 'Drawer opened: brass key and an oil can.');
  } else if (shot === 'escape') {
    G.drawerOpen = true; G.safeOpen = true;
    G.inv = ['brassKey', 'oilCan', 'tideLens'];
    G.locks = { padlock: true, dial: true, studs: true };
    G.crankFitted = true; G.lensFitted = true; G.dialAngle = 0;
    G.screen = 'escaped';
    G.doorSwing = 1;
    G.elapsed = 18 * 60 + 41;
    G.hints = 1;
  }
  return G;
}
