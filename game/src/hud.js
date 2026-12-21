// hud.js — the frame around the room: objective and tide clock across the
// top, the inventory of found things along the bottom, toasts, and the
// title / pause / escape screens. Buttons register hit regions for main.js.

import { ITEMS, TIDE_LIMIT_SECONDS, formatClock, locksOpen, objective, ratingFor } from './puzzles.js';
import { BRASS, BRASS_HI, INK, W, drawGlyph, drawItemIcon, rr, text } from './room.js';

function brassPlate(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(24,40,48,0.94)');
  g.addColorStop(1, 'rgba(10,22,30,0.96)');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.75)';
  ctx.lineWidth = 1.6; ctx.stroke();
}

function hudButton(ctx, hits, id, x, y, w, label, G) {
  const hot = G.hoverId === id || G.focusId === id;
  ctx.fillStyle = hot ? 'rgba(201,162,77,0.4)' : 'rgba(201,162,77,0.14)';
  rr(ctx, x, y, w, 34, 8); ctx.fill();
  ctx.strokeStyle = hot ? BRASS_HI : 'rgba(201,162,77,0.7)';
  ctx.lineWidth = hot ? 2.4 : 1.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + 17, 15, INK, 'center', 'bold');
  hits.push({ id, x, y, w, h: 34, label });
}

export function drawHud(ctx, G, t, hits) {
  // top bar: title, objective, locks, tide clock, hints
  ctx.fillStyle = 'rgba(6,16,22,0.97)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 54, W, 2);
  drawGlyph(ctx, 'moon', 34, 27, 30, BRASS_HI);
  text(ctx, 'THE TIDEGLASS VAULT', 56, 27, 19, BRASS_HI, 'left', 'bold');
  brassPlate(ctx, 322, 9, 470, 36);
  drawGlyph(ctx, 'star', 344, 27, 17, BRASS_HI);
  text(ctx, objective(G), 360, 27, 15.5, INK, 'left', 'italic');
  // lock pips
  const lockNames = [['padlock', 'Padlock'], ['dial', 'Tide dial'], ['studs', 'Studs']];
  lockNames.forEach(([key, name], i) => {
    const x = 812 + i * 104;
    const open = G.locks[key];
    ctx.fillStyle = open ? 'rgba(80,180,110,0.3)' : 'rgba(201,162,77,0.13)';
    rr(ctx, x, 9, 96, 36, 8); ctx.fill();
    ctx.strokeStyle = open ? '#7fe8a0' : 'rgba(201,162,77,0.65)';
    ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, (open ? '✓ ' : '🔒 ') + name, x + 48, 27, 14.5, open ? '#b8f4c4' : INK, 'center', 'bold');
  });
  text(ctx, 'LOCKS ' + locksOpen(G) + '/3', 812, 27 - 0, 0.1, 'rgba(0,0,0,0)', 'left');
  // tide countdown
  const left = TIDE_LIMIT_SECONDS - G.elapsed;
  const urgent = left < 600 && G.screen === 'play';
  brassPlate(ctx, 1132, 9, 136, 36);
  text(ctx, '🌊 ' + formatClock(left), 1200, 27, 19,
    urgent && Math.floor(t / 500) % 2 ? '#ff9a7a' : INK, 'center', 'bold', 'ui-monospace, Menlo, monospace');

  drawInventory(ctx, G, hits);

  // toast: the room answering back
  if (G.toast && performance.now() < G.toastUntil && G.screen === 'play') {
    ctx.font = 'italic 17px Georgia, serif';
    const tw = Math.min(880, ctx.measureText(G.toast).width + 44);
    const x = (W - tw) / 2, y = 64;
    ctx.fillStyle = 'rgba(8,20,28,0.93)';
    rr(ctx, x, y, tw, 38, 10); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, G.toast, W / 2, y + 19, 17, INK, 'center', 'italic');
  }
}

function drawInventory(ctx, G, hits) {
  ctx.fillStyle = 'rgba(6,16,22,0.97)';
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 640, W, 2);
  text(ctx, 'INVENTORY', 26, 662, 13, BRASS_HI, 'left', 'bold');
  text(ctx, 'click item → click target · 1–9', 26, 686, 12.5, 'rgba(232,223,200,0.6)', 'left', 'italic');
  const slotW = 86, startX = 268;
  for (let i = 0; i < 6; i++) {
    const x = startX + i * (slotW + 10), y = 650;
    const id = G.inv[i];
    const selected = id && G.selected === id;
    const hot = G.hoverId === 'inv:' + i;
    ctx.fillStyle = selected ? 'rgba(201,162,77,0.38)' : 'rgba(201,162,77,0.09)';
    rr(ctx, x, y, slotW, 60, 9); ctx.fill();
    ctx.strokeStyle = selected ? BRASS_HI : hot ? BRASS : 'rgba(201,162,77,0.45)';
    ctx.lineWidth = selected ? 2.8 : 1.5; ctx.stroke();
    text(ctx, String(i + 1), x + 11, y + 12, 11, 'rgba(232,223,200,0.55)', 'center', 'bold');
    if (id) {
      drawItemIcon(ctx, id, x + slotW / 2, y + 27, 40);
      text(ctx, ITEMS[id].name, x + slotW / 2, y + 52, 11.5, selected ? BRASS_HI : INK, 'center', 'bold');
      hits.push({ id: 'inv:' + i, x, y, w: slotW, h: 60, label: ITEMS[id].name });
    }
  }
  // selected item blurb / combine hint
  if (G.selected && ITEMS[G.selected]) {
    text(ctx, ITEMS[G.selected].blurb, 268, 634, 13.5, 'rgba(240,212,136,0.95)', 'left', 'italic');
  }
  hudButton(ctx, hits, 'btn:journal', 880, 662, 118, '📖 Journal (J)', G);
  hudButton(ctx, hits, 'btn:hint', 1008, 662, 118, '💡 Hint (H) · ' + G.hints, G);
  hudButton(ctx, hits, 'btn:pause', 1136, 662, 56, G.paused ? '▶' : '❚❚ P', G);
  hudButton(ctx, hits, 'btn:mute', 1200, 662, 56, G.muted ? '🔇 M' : '🔊 M', G);
}

export function drawTitle(ctx, G, t, hits) {
  ctx.fillStyle = 'rgba(4,12,18,0.66)';
  ctx.fillRect(0, 54, W, 586);
  const cx = W / 2;
  drawGlyph(ctx, 'moon', cx - 150, 196, 44, BRASS_HI);
  drawGlyph(ctx, 'wave', cx, 196, 52, '#8fd0d8');
  drawGlyph(ctx, 'star', cx + 150, 196, 44, BRASS_HI);
  text(ctx, 'THE TIDEGLASS VAULT', cx, 262, 58, '#f6e3a1', 'center', 'bold');
  text(ctx, 'Locked in the lighthouse keeper’s tide room. One door, three locks,', cx, 314, 20, INK, 'center', 'italic');
  text(ctx, 'and the sea climbing the stair. You have until high tide — 60:00.', cx, 342, 20, INK, 'center', 'italic');
  const lines = [
    'Read the room: the painting, the clock and the safe answer each other.',
    'Click hotspots to examine · click an item, then where it belongs · items combine.',
    'Tab + Enter explores by keyboard · J journal · H hint (only when stalled) · P pause · R restart',
  ];
  lines.forEach((line, i) => text(ctx, line, cx, 392 + i * 27, 16.5, 'rgba(232,223,200,0.85)', 'center'));
  const label = G.elapsed > 5 || G.inv.length ? '▶  CONTINUE — ' + formatClock(TIDE_LIMIT_SECONDS - G.elapsed) + ' to high tide' : '▶  BEGIN — BEFORE HIGH TIDE';
  const hot = G.hoverId === 'btn:begin';
  ctx.fillStyle = hot ? 'rgba(201,162,77,0.55)' : 'rgba(201,162,77,0.3)';
  rr(ctx, cx - 240, 496, 480, 56, 12); ctx.fill();
  ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, label, cx, 524, 21, '#fff6da', 'center', 'bold');
  hits.push({ id: 'btn:begin', x: cx - 240, y: 496, w: 480, h: 56, label: 'Begin' });
  if (G.elapsed > 5 || G.inv.length) {
    text(ctx, 'Press R on the title screen to abandon the saved escape and start over.', cx, 584, 14, 'rgba(232,223,200,0.6)', 'center', 'italic');
  }
}

export function drawPaused(ctx, G, hits) {
  ctx.fillStyle = 'rgba(4,12,18,0.72)';
  ctx.fillRect(0, 54, W, 586);
  text(ctx, '❚❚  PAUSED', W / 2, 300, 44, '#f6e3a1', 'center', 'bold');
  text(ctx, 'The tide waits with you. ' + formatClock(TIDE_LIMIT_SECONDS - G.elapsed) + ' remains.', W / 2, 352, 19, INK, 'center', 'italic');
  const hot = G.hoverId === 'btn:resume';
  ctx.fillStyle = hot ? 'rgba(201,162,77,0.55)' : 'rgba(201,162,77,0.3)';
  rr(ctx, W / 2 - 160, 392, 320, 52, 12); ctx.fill();
  ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '▶  RESUME (P)', W / 2, 418, 20, '#fff6da', 'center', 'bold');
  hits.push({ id: 'btn:resume', x: W / 2 - 160, y: 392, w: 320, h: 52, label: 'Resume' });
}

export function drawEscaped(ctx, G, t, hits) {
  // moonlight wash from the open door on the right
  const g = ctx.createLinearGradient(760, 0, 1280, 0);
  g.addColorStop(0, 'rgba(184,212,216,0)');
  g.addColorStop(1, 'rgba(184,212,216,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 54, W, 586);
  const cx = 470;
  brassPlate(ctx, cx - 300, 138, 600, 424);
  drawGlyph(ctx, 'moon', cx - 110, 216, 38, BRASS_HI);
  drawGlyph(ctx, 'wave', cx, 216, 46, '#8fd0d8');
  drawGlyph(ctx, 'star', cx + 110, 216, 38, BRASS_HI);
  text(ctx, 'YOU ARE OUT', cx, 278, 52, '#f6e3a1', 'center', 'bold');
  text(ctx, 'The stair is wet, the harbour is silver, and the keeper', cx, 326, 18, INK, 'center', 'italic');
  text(ctx, 'owes you an explanation. All three locks stand open behind you.', cx, 352, 18, INK, 'center', 'italic');
  const used = formatClock(G.elapsed);
  const left = formatClock(TIDE_LIMIT_SECONDS - G.elapsed);
  const rows = [
    ['Time inside', used],
    ['Tide to spare', left],
    ['Hints taken', String(G.hints)],
    ['Locks opened', '3 / 3 — padlock · tide dial · brass studs'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 398 + i * 30;
    text(ctx, k, cx - 240, y, 16.5, 'rgba(232,223,200,0.75)', 'left');
    text(ctx, v, cx + 240, y, 16.5, INK, 'right', 'bold');
  });
  text(ctx, ratingFor(G), cx, 534, 24, BRASS_HI, 'center', 'bold');
  const hot = G.hoverId === 'btn:again';
  ctx.fillStyle = hot ? 'rgba(201,162,77,0.55)' : 'rgba(201,162,77,0.3)';
  rr(ctx, cx - 170, 578, 340, 50, 12); ctx.fill();
  ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '↻  ESCAPE AGAIN (R)', cx, 603, 19, '#fff6da', 'center', 'bold');
  hits.push({ id: 'btn:again', x: cx - 170, y: 578, w: 340, h: 50, label: 'Escape again' });
}
