// panels.js — close-up examinations: the painting's clue, the symbol drawer,
// the stopped clock, the safe keypad, the door's three locks, and the journal
// where every discovered clue is written down. Each control registers a hit
// region; main.js owns what a click means.

import { GLYPHS, ITEMS, locksOpen } from './puzzles.js';
import { BRASS, BRASS_HI, INK, drawDoorArt, drawGlyph, drawItemIcon, drawPaintingArt, rr, text } from './room.js';

const PX = 190, PY = 80, PW = 900, PH = 528;

function panelFrame(ctx, G, hits, title, subtitle) {
  ctx.fillStyle = 'rgba(3,10,15,0.78)';
  ctx.fillRect(0, 54, 1280, 586);
  const g = ctx.createLinearGradient(0, PY, 0, PY + PH);
  g.addColorStop(0, '#1c303a'); g.addColorStop(1, '#0e1e28');
  ctx.fillStyle = g;
  rr(ctx, PX, PY, PW, PH, 16); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.35)'; ctx.lineWidth = 1.2;
  rr(ctx, PX + 8, PY + 8, PW - 16, PH - 16, 12); ctx.stroke();
  text(ctx, title, PX + 36, PY + 42, 27, '#f6e3a1', 'left', 'bold');
  if (subtitle) text(ctx, subtitle, PX + 36, PY + 74, 16, 'rgba(232,223,200,0.78)', 'left', 'italic');
  const hot = G.hoverId === 'close';
  ctx.fillStyle = hot ? 'rgba(201,162,77,0.5)' : 'rgba(201,162,77,0.16)';
  rr(ctx, PX + PW - 58, PY + 20, 40, 40, 10); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, '✕', PX + PW - 38, PY + 41, 19, INK, 'center', 'bold');
  hits.push({ id: 'close', x: PX + PW - 58, y: PY + 20, w: 40, h: 40, label: 'Close (Esc)' });
  text(ctx, 'Esc closes', PX + PW - 38, PY + PH - 22, 12.5, 'rgba(232,223,200,0.5)', 'center', 'italic');
}

function panelButton(ctx, G, hits, id, x, y, w, h, label, enabled) {
  const hot = enabled !== false && (G.hoverId === id || G.focusId === id);
  ctx.fillStyle = enabled === false ? 'rgba(120,130,135,0.14)'
    : hot ? 'rgba(201,162,77,0.5)' : 'rgba(201,162,77,0.2)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = enabled === false ? 'rgba(160,170,175,0.4)' : hot ? BRASS_HI : BRASS;
  ctx.lineWidth = hot ? 2.6 : 1.7; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, 17, enabled === false ? 'rgba(232,223,200,0.45)' : INK, 'center', 'bold');
  if (enabled !== false) hits.push({ id, x, y, w, h, label });
}

function journalList(ctx, G, x, y, w, maxLines) {
  text(ctx, '📖 CLUE JOURNAL', x, y, 16, BRASS_HI, 'left', 'bold');
  if (!G.journal.length) {
    text(ctx, 'Nothing written yet. Examine the room.', x, y + 32, 15, 'rgba(232,223,200,0.65)', 'left', 'italic');
    return;
  }
  const lines = G.journal.slice(-(maxLines || 9));
  lines.forEach((line, i) => {
    const ly = y + 34 + i * 30;
    ctx.fillStyle = 'rgba(201,162,77,0.12)';
    rr(ctx, x - 8, ly - 13, w, 26, 6); ctx.fill();
    text(ctx, '•  ' + line, x, ly, 14.5, INK, 'left');
  });
}

function paintingPanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'The Keeper’s Tide Chart', 'Oil on board. The clue was never hidden — it hangs in plain sight.');
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(268, 158, 372, 404);
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(252, 142, 388, 420);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4;
  ctx.strokeRect(262, 152, 368, 400);
  drawPaintingArt(ctx, 268, 158, 356, 388, t);
  const x = 690;
  text(ctx, 'What the chart says', x, 186, 20, BRASS_HI, 'left', 'bold');
  const lines = [
    'Three bright stars, linked by a dashed line.',
    'Beneath them, painted left to right:',
    '',
    '        ☾  moon   ›   ≈  wave   ›   ★  star',
    '',
    'In the margin, a tide gauge, marked in red:',
    '',
    '        HIGH TIDE  7.4',
    '',
    'Under the frame, scratched small:',
    '“The drawer remembers the sky.',
    ' The safe remembers the tide.”',
  ];
  lines.forEach((line, i) => {
    const big = line.includes('☾') || line.includes('HIGH');
    text(ctx, line, x, 224 + i * 29, big ? 21 : 16.5, big ? '#f6e3a1' : INK, 'left', big ? 'bold' : '');
  });
  journalList(ctx, G, x, 566 - 60, 360, 2);
}

function drawerPanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'Desk Drawer — Three Symbol Wheels',
    G.drawerOpen ? 'Open. The keeper kept exactly two useful things.' : 'Click a wheel to turn it. The painting knows the order.');
  // the clue, kept beside the lock so the chain is readable at a glance
  text(ctx, 'FROM THE PAINTING', 250, 172, 13.5, BRASS_HI, 'left', 'bold');
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(244, 186, 252, 300);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  ctx.strokeRect(252, 194, 236, 284);
  drawPaintingArt(ctx, 256, 198, 228, 276, t);
  text(ctx, '☾ moon › ≈ wave › ★ star', 370, 514, 17, '#f6e3a1', 'center', 'bold');
  // the drawer itself
  const dx = 548, dy = 190, dw = 480, dh = 250;
  const g = ctx.createLinearGradient(0, dy, 0, dy + dh);
  g.addColorStop(0, G.drawerOpen ? '#1c1206' : '#5f451f');
  g.addColorStop(1, G.drawerOpen ? '#0c0703' : '#33240f');
  ctx.fillStyle = g;
  rr(ctx, dx, dy, dw, dh, 14); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6; ctx.stroke();
  if (G.drawerOpen) {
    text(ctx, 'TAKEN:', dx + dw / 2, dy + 52, 16, 'rgba(232,223,200,0.7)', 'center', 'bold');
    drawItemIcon(ctx, 'brassKey', dx + 140, dy + 128, 84);
    text(ctx, 'Brass key', dx + 140, dy + 196, 17, INK, 'center', 'bold');
    drawItemIcon(ctx, 'oilCan', dx + 340, dy + 128, 84);
    text(ctx, 'Oil can', dx + 340, dy + 196, 17, INK, 'center', 'bold');
  } else {
    G.wheels.forEach((wi, i) => {
      const wx = dx + 92 + i * 148, wy = dy + 118;
      const hot = G.hoverId === 'wheel:' + i;
      ctx.fillStyle = '#0e1e28';
      ctx.beginPath(); ctx.arc(wx, wy, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hot ? BRASS_HI : BRASS;
      ctx.lineWidth = hot ? 4.4 : 3.2; ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        ctx.fillStyle = 'rgba(201,162,77,0.8)';
        ctx.beginPath();
        ctx.arc(wx + Math.sin(a) * 52, wy - Math.cos(a) * 52, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlyph(ctx, GLYPHS[wi], wx, wy, 74, '#f6e3a1');
      text(ctx, GLYPHS[wi].toUpperCase(), wx, wy + 88, 15, INK, 'center', 'bold');
      text(ctx, '▲ click to turn', wx, wy - 82, 13, 'rgba(232,223,200,0.6)', 'center', 'italic');
      hits.push({ id: 'wheel:' + i, x: wx - 62, y: wy - 62, w: 124, h: 124, label: 'Turn wheel ' + (i + 1) });
    });
  }
  text(ctx, G.drawerOpen
    ? 'Both are in your inventory now. The key fits the door; the oil frees rust.'
    : 'All three wheels must match the chart at once. A wrong order simply stays shut.',
    788, 512, 16.5, INK, 'center', 'italic');
  journalList(ctx, G, 548, 548, 480, 1);
}

function clockPanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'The Tide Clock', 'It did not break. It was stopped, deliberately, at 11:47.');
  const cx = 470, cy = 330;
  ctx.fillStyle = '#3a2812';
  rr(ctx, cx - 150, cy - 190, 300, 400, 14); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#e9e0c4';
  ctx.beginPath(); ctx.arc(cx, cy - 78, 104, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = i % 3 === 0 ? 5 : 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 84, cy - 78 - Math.cos(a) * 84);
    ctx.lineTo(cx + Math.sin(a) * 98, cy - 78 - Math.cos(a) * 98);
    ctx.stroke();
    if (i % 3 === 0) {
      text(ctx, String(i === 0 ? 12 : i), cx + Math.sin(a) * 68, cy - 78 - Math.cos(a) * 68, 19, '#3a2c14', 'center', 'bold');
    }
  }
  const hand = (frac, len, width) => {
    const a = frac * Math.PI * 2;
    ctx.strokeStyle = '#241a08'; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 78);
    ctx.lineTo(cx + Math.sin(a) * len, cy - 78 - Math.cos(a) * len);
    ctx.stroke();
  };
  hand(11.783 / 12, 56, 9);
  hand(47 / 60, 84, 6);
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(cx, cy - 78, 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, '11 : 47', cx, cy + 52, 30, '#f6e3a1', 'center', 'bold', 'ui-monospace, Menlo, monospace');
  // pendulum at rest, plate behind it
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy + 76); ctx.lineTo(cx - 34, cy + 164); ctx.stroke();
  const bob = ctx.createRadialGradient(cx - 44, cy + 156, 3, cx - 34, cy + 168, 34);
  bob.addColorStop(0, BRASS_HI); bob.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(cx - 34, cy + 168, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(201,162,77,0.2)';
  rr(ctx, cx + 30, cy + 128, 96, 62, 8); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, '47', cx + 78, cy + 159, 34, BRASS_HI, 'center', 'bold');
  const x = 700;
  text(ctx, 'Behind the pendulum, an engraved plate:', x, 220, 17, INK, 'left', 'italic');
  ctx.fillStyle = 'rgba(201,162,77,0.14)';
  rr(ctx, x - 10, 248, 356, 104, 10); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, '“Tide first,', x + 168, 282, 25, '#f6e3a1', 'center', 'bold italic');
  text(ctx, 'then the hour.”', x + 168, 318, 25, '#f6e3a1', 'center', 'bold italic');
  const lines = [
    'The painting’s gauge reads 7.4.',
    'This clock’s hour is 11.',
    'Four digits, in that order,',
    'are what a safe would want.',
  ];
  lines.forEach((line, i) => text(ctx, line, x, 396 + i * 30, 17, INK, 'left'));
  journalList(ctx, G, x, 540, 356, 1);
}

function safePanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'The Keeper’s Safe',
    G.safeOpen ? 'Open — a crank and a lens were waiting inside.' : 'Four digits. The room has already told you both halves.');
  // safe body
  const x = 250, y = 170, w = 340, h = 360;
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#33505a'); body.addColorStop(0.5, '#1d3038'); body.addColorStop(1, '#101f28');
  ctx.fillStyle = body;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#0a161c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.6)'; ctx.lineWidth = 2;
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 12); ctx.stroke();
  ctx.fillStyle = BRASS;
  for (const [rx, ry] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) {
    ctx.beginPath(); ctx.arc(x + rx, y + ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (G.safeOpen) {
    ctx.fillStyle = '#060f14';
    rr(ctx, x + 44, y + 60, w - 150, h - 120, 10); ctx.fill();
    ctx.fillStyle = 'rgba(240,212,136,0.14)';
    rr(ctx, x + 44, y + 60, w - 150, h - 120, 10); ctx.fill();
    text(ctx, 'EMPTY', x + 139, y + h / 2, 19, 'rgba(232,223,200,0.55)', 'center', 'bold');
    const dg = ctx.createLinearGradient(x + w - 96, y, x + w + 60, y);
    dg.addColorStop(0, '#3a5a66'); dg.addColorStop(1, '#16262e');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(x + w - 96, y + 30); ctx.lineTo(x + w + 62, y + 66);
    ctx.lineTo(x + w + 62, y + h - 66); ctx.lineTo(x + w - 96, y + h - 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
    drawItemIcon(ctx, 'oiledCrank', x + w - 18, y + 140, 62);
    drawItemIcon(ctx, 'tideLens', x + w - 18, y + 238, 62);
  } else {
    // dial
    const cx = x + 104, cy = y + 118;
    ctx.fillStyle = '#0e1e26';
    ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      ctx.strokeStyle = i % 5 === 0 ? BRASS_HI : 'rgba(201,162,77,0.5)';
      ctx.lineWidth = i % 5 === 0 ? 3.6 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 52, cy - Math.cos(a) * 52);
      ctx.lineTo(cx + Math.sin(a) * 62, cy - Math.cos(a) * 62);
      ctx.stroke();
    }
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 246, y + 74); ctx.lineTo(x + 246, y + 164); ctx.stroke();
    // code display
    ctx.fillStyle = '#0a2a22';
    rr(ctx, x + 70, y + 216, 200, 54, 8); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
    const shown = (G.keypad + '····').slice(0, 4).split('').join(' ');
    text(ctx, shown, x + 170, y + 244, 34, '#7fe8b0', 'center', 'bold', 'ui-monospace, Menlo, monospace');
    text(ctx, 'TIDE FIRST, THEN THE HOUR', x + 170, y + 300, 14.5, 'rgba(232,223,200,0.75)', 'center', 'bold');
  }
  // keypad
  const kx = 660, ky = 196, bw = 78, bh = 62, gap = 12;
  text(ctx, 'KEYPAD', kx + (bw * 3 + gap * 2) / 2, ky - 24, 15, BRASS_HI, 'center', 'bold');
  for (let n = 1; n <= 9; n++) {
    const col = (n - 1) % 3, row = Math.floor((n - 1) / 3);
    panelButton(ctx, G, hits, 'digit:' + n, kx + col * (bw + gap), ky + row * (bh + gap), bw, bh,
      String(n), !G.safeOpen);
  }
  panelButton(ctx, G, hits, 'key:clear', kx, ky + 3 * (bh + gap), bw, bh, 'C', !G.safeOpen);
  panelButton(ctx, G, hits, 'digit:0', kx + (bw + gap), ky + 3 * (bh + gap), bw, bh, '0', !G.safeOpen);
  panelButton(ctx, G, hits, 'key:enter', kx + 2 * (bw + gap), ky + 3 * (bh + gap), bw, bh, '⏎', !G.safeOpen);
  if (G.safeOpen) {
    text(ctx, 'Rusty crank + tide lens: taken.', kx + 129, ky + 4 * (bh + gap) + 8, 16, '#9fe8b0', 'center', 'bold');
    text(ctx, 'The crank is seized. Oil it.', kx + 129, ky + 4 * (bh + gap) + 36, 15.5, INK, 'center', 'italic');
  }
  journalList(ctx, G, 660, 520, 392, 2);
}

function doorPanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'The Oak Door — Three Locks',
    'Padlock, tide dial, brass studs. Each one answers a different part of the room.');
  const art = drawDoorArt(ctx, G, t, { x: 252, y: 116, w: 284, h: 456 });
  const x = 600, w = 448;
  // lock 1: padlock
  text(ctx, '1 · PADLOCK ' + (G.locks.padlock ? '✓ OPEN' : ''), x, 176, 18, G.locks.padlock ? '#9fe8b0' : BRASS_HI, 'left', 'bold');
  panelButton(ctx, G, hits, 'door:padlock', x, 192, w, 46,
    G.locks.padlock ? '✓ Padlock open — the brass key did it'
      : G.inv.includes('brassKey') ? '🗝  Turn the brass key in the padlock'
      : 'Locked. It wants a brass key (the desk drawer?)',
    !G.locks.padlock && G.inv.includes('brassKey'));
  // lock 2: tide dial
  text(ctx, '2 · TIDE DIAL ' + (G.locks.dial ? '✓ OPEN' : ''), x, 272, 18, G.locks.dial ? '#9fe8b0' : BRASS_HI, 'left', 'bold');
  if (!G.crankFitted) {
    panelButton(ctx, G, hits, 'door:fitcrank', x, 288, w, 46,
      G.inv.includes('oiledCrank') ? '⚙  Fit the oiled crank into the dial socket'
        : G.inv.includes('rustyCrank') ? 'The socket wants a crank — yours is seized with rust'
        : 'An empty crank socket. The safe may hold its crank.',
      G.inv.includes('oiledCrank'));
  } else if (!G.locks.dial) {
    panelButton(ctx, G, hits, 'door:rotL', x, 288, 140, 46, '◀  Turn');
    panelButton(ctx, G, hits, 'door:rotR', x + 308, 288, 140, 46, 'Turn  ▶');
    text(ctx, 'moon marker: ' + (((G.dialAngle % 360) + 360) % 360) + '°', x + w / 2, 311, 16.5, INK, 'center', 'bold');
    text(ctx, 'Stand the dial’s moon at the top mark, level with the real moon.', x + w / 2, 352, 15, 'rgba(232,223,200,0.8)', 'center', 'italic');
  } else {
    panelButton(ctx, G, hits, 'door:dialdone', x, 288, w, 46, '✓ Moon aligned — the dial bolt has drawn back', false);
  }
  // lock 3: studs + lens
  text(ctx, '3 · BRASS STUDS ' + (G.locks.studs ? '✓ OPEN' : ''), x, 396, 18, G.locks.studs ? '#9fe8b0' : BRASS_HI, 'left', 'bold');
  if (!G.lensFitted) {
    panelButton(ctx, G, hits, 'door:lens', x, 412, w, 46,
      G.inv.includes('tideLens') ? '◎  Fit the tide lens into the peephole and read'
        : 'Something is engraved round the peephole — too fine to read bare-eyed.',
      G.inv.includes('tideLens'));
  } else if (!G.locks.studs) {
    ctx.fillStyle = 'rgba(201,162,77,0.14)';
    rr(ctx, x, 412, w, 46, 10); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.7; ctx.stroke();
    text(ctx, 'Through the lens: “the sea reads backwards.”', x + w / 2, 435, 17.5, '#f6e3a1', 'center', 'bold italic');
    text(ctx, 'Press the three studs on the door in that order. Progress: ' +
      (G.studSeq.length ? G.studSeq.join(' › ') : '—'), x + w / 2, 480, 15.5, INK, 'center');
  } else {
    panelButton(ctx, G, hits, 'door:studsdone', x, 412, w, 46, '✓ Wave › moon › star — the last bolt slides home', false);
  }
  // studs on the door art are clickable too
  if (!G.locks.studs) {
    ['moon', 'wave', 'star'].forEach((glyph, i) => {
      const sx = art.x + art.w * (0.22 + i * 0.28);
      const sy = art.y + art.h * 0.335;
      hits.push({ id: 'door:stud:' + glyph, x: sx - 34, y: sy - 34, w: 68, h: 68, label: 'Press the ' + glyph + ' stud' });
      if (G.hoverId === 'door:stud:' + glyph) {
        ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 38, 0, Math.PI * 2); ctx.stroke();
      }
    });
    // peephole click fits the lens
    hits.push({ id: 'door:lens', x: art.px - 30, y: art.py - 30, w: 60, h: 60, label: 'Peephole' });
  }
  if (locksOpen(G) === 3) {
    panelButton(ctx, G, hits, 'door:push', x, 516, w, 54, '🌊  PUSH THE DOOR — ESCAPE');
  } else {
    text(ctx, 'Locks open: ' + locksOpen(G) + ' / 3', x + w / 2, 540, 17, INK, 'center', 'bold');
  }
}

function journalPanel(ctx, G, t, hits) {
  panelFrame(ctx, G, hits, 'Clue Journal', 'Everything the room has told you, in the order you heard it.');
  ctx.fillStyle = '#e6dcc0';
  rr(ctx, 280, 150, 720, 400, 10); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(23,48,58,0.25)'; ctx.lineWidth = 1;
  for (let y = 196; y < 540; y += 38) {
    ctx.beginPath(); ctx.moveTo(308, y); ctx.lineTo(972, y); ctx.stroke();
  }
  if (!G.journal.length) {
    text(ctx, 'Blank — for now. Click the painting first; it hangs in plain sight.', 640, 330, 18, '#3a4a52', 'center', 'italic');
  }
  G.journal.slice(-9).forEach((line, i) => {
    text(ctx, '•  ' + line, 316, 182 + i * 38, 17.5, '#22343e', 'left');
  });
  drawGlyph(ctx, 'wave', 640, 576, 40, 'rgba(201,162,77,0.8)');
}

export function drawPanel(ctx, G, t, hits) {
  if (!G.panel) return;
  if (G.panel === 'painting') paintingPanel(ctx, G, t, hits);
  else if (G.panel === 'drawer') drawerPanel(ctx, G, t, hits);
  else if (G.panel === 'clock') clockPanel(ctx, G, t, hits);
  else if (G.panel === 'safe') safePanel(ctx, G, t, hits);
  else if (G.panel === 'door') doorPanel(ctx, G, t, hits);
  else if (G.panel === 'journal') journalPanel(ctx, G, t, hits);
}
