// room.js — paints the keeper's tide room in one frame: perspective walls,
// the arched harbour window with the rising sea, the clue painting, the tide
// clock, the safe, the desk, and the oak door carrying all three locks where
// the player can always see them. Everything is canvas code; no image files.

import { GLYPH_CHAR, locksOpen } from './puzzles.js';

export const W = 1280;
export const H = 720;
export const INK = '#e8dfc8';
export const BRASS = '#c9a24d';
export const BRASS_HI = '#f0d488';
export const SEA = '#123a44';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color || INK;
  ctx.font = (weight || '') + ' ' + size + 'px ' + (font || 'Georgia, "Times New Roman", serif');
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function drawGlyph(ctx, glyph, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size / 9);
  ctx.lineCap = 'round';
  if (glyph === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, size * 0.42, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + size * 0.2, y, size * 0.34, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (glyph === 'wave') {
    for (const dy of [-0.16, 0.16]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - size * 0.45 + (i / 24) * size * 0.9;
        const py = y + dy * size + Math.sin(i / 24 * Math.PI * 2.4) * size * 0.1;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (glyph === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? size * 0.46 : size * 0.19;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (glyph === 'shell') {
    ctx.beginPath(); ctx.arc(x, y, size * 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, size * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, size * 0.09, 0, Math.PI * 2); ctx.fill();
  } else if (glyph === 'anchor') {
    ctx.beginPath(); ctx.arc(x, y - size * 0.34, size * 0.11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.23); ctx.lineTo(x, y + size * 0.4);
    ctx.moveTo(x - size * 0.26, y - size * 0.08); ctx.lineTo(x + size * 0.26, y - size * 0.08);
    ctx.moveTo(x - size * 0.4, y + size * 0.12);
    ctx.quadraticCurveTo(x - size * 0.38, y + size * 0.44, x, y + size * 0.44);
    ctx.quadraticCurveTo(x + size * 0.38, y + size * 0.44, x + size * 0.4, y + size * 0.12);
    ctx.stroke();
  } else { // gull
    ctx.beginPath();
    ctx.moveTo(x - size * 0.45, y + size * 0.1);
    ctx.quadraticCurveTo(x - size * 0.2, y - size * 0.28, x, y + size * 0.02);
    ctx.quadraticCurveTo(x + size * 0.2, y - size * 0.28, x + size * 0.45, y + size * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (id === 'brassKey') {
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.arc(-s * 0.28, 0, s * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.05, 0); ctx.lineTo(s * 0.42, 0); ctx.stroke();
    ctx.lineWidth = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.28, s * 0.24);
    ctx.moveTo(s * 0.42, 0); ctx.lineTo(s * 0.42, s * 0.32);
    ctx.stroke();
  } else if (id === 'oilCan') {
    const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0);
    g.addColorStop(0, '#7a5a22'); g.addColorStop(0.5, '#d8b25e'); g.addColorStop(1, '#7a5a22');
    ctx.fillStyle = g;
    rr(ctx, -s * 0.3, -s * 0.05, s * 0.6, s * 0.48, s * 0.08); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.05); ctx.lineTo(0, -s * 0.34); ctx.lineTo(s * 0.3, -s * 0.05);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(s * 0.34, -s * 0.5); ctx.stroke();
    ctx.fillStyle = '#2c4a52';
    rr(ctx, -s * 0.18, s * 0.1, s * 0.36, s * 0.2, 3); ctx.fill();
    text(ctx, 'OIL', 0, s * 0.2, s * 0.17, INK, 'center', 'bold');
  } else if (id === 'rustyCrank' || id === 'oiledCrank') {
    const rusty = id === 'rustyCrank';
    ctx.strokeStyle = rusty ? '#8a5a3a' : BRASS_HI;
    ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(-s * 0.3, s * 0.28, s * 0.13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.28); ctx.lineTo(-s * 0.3, -s * 0.28);
    ctx.lineTo(s * 0.3, -s * 0.28); ctx.lineTo(s * 0.3, s * 0.12);
    ctx.stroke();
    ctx.fillStyle = rusty ? '#6e4526' : '#5a3d16';
    rr(ctx, s * 0.18, s * 0.1, s * 0.24, s * 0.34, s * 0.1); ctx.fill();
    if (rusty) {
      const rnd = seeded(41);
      ctx.fillStyle = '#a06838';
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.arc(-s * 0.38 + rnd() * s * 0.76, -s * 0.36 + rnd() * s * 0.72, s * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (id === 'tideLens') {
    const g = ctx.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.45);
    g.addColorStop(0, '#cfeee2'); g.addColorStop(0.55, '#4f9a8c'); g.addColorStop(1, '#173f3a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    drawGlyph(ctx, 'wave', 0, s * 0.02, s * 0.5, 'rgba(232,223,200,0.85)');
  }
  ctx.restore();
}

function woodPanel(ctx, x, y, w, h, base, dark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, base); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  const rnd = seeded(Math.floor(x + y));
  for (let i = 0; i < w / 9; i++) {
    const gx = x + rnd() * w;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.bezierCurveTo(gx + 4, y + h * 0.3, gx - 4, y + h * 0.6, gx + 2, y + h);
    ctx.stroke();
  }
}

function drawWallsAndFloor(ctx, G, t) {
  const wall = ctx.createLinearGradient(0, 54, 0, 560);
  wall.addColorStop(0, '#1d3038'); wall.addColorStop(0.7, '#16262e'); wall.addColorStop(1, '#101d24');
  ctx.fillStyle = wall;
  ctx.fillRect(170, 54, 940, 506);
  // side walls, darker toward the viewer
  const sideL = ctx.createLinearGradient(0, 0, 170, 0);
  sideL.addColorStop(0, '#0b171d'); sideL.addColorStop(1, '#1a2c34');
  ctx.fillStyle = sideL;
  ctx.beginPath();
  ctx.moveTo(0, 54); ctx.lineTo(170, 54); ctx.lineTo(170, 560); ctx.lineTo(0, 640);
  ctx.closePath(); ctx.fill();
  const sideR = ctx.createLinearGradient(1110, 0, 1280, 0);
  sideR.addColorStop(0, '#1a2c34'); sideR.addColorStop(1, '#0b171d');
  ctx.fillStyle = sideR;
  ctx.beginPath();
  ctx.moveTo(1110, 54); ctx.lineTo(1280, 54); ctx.lineTo(1280, 640); ctx.lineTo(1110, 560);
  ctx.closePath(); ctx.fill();
  // stone courses on the back wall
  ctx.strokeStyle = 'rgba(120,160,170,0.10)';
  ctx.lineWidth = 1;
  for (let y = 96; y < 560; y += 42) {
    ctx.beginPath(); ctx.moveTo(170, y); ctx.lineTo(1110, y); ctx.stroke();
  }
  for (let row = 0; row < 12; row++) {
    const y = 54 + row * 42;
    for (let x = 170 + (row % 2) * 55; x < 1110; x += 110) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 42); ctx.stroke();
    }
  }
  // wainscot line + skirting
  ctx.fillStyle = '#0e1a20';
  ctx.fillRect(170, 512, 940, 48);
  ctx.fillStyle = BRASS;
  ctx.globalAlpha = 0.35; ctx.fillRect(170, 510, 940, 2); ctx.globalAlpha = 1;
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 560, 0, 640);
  floor.addColorStop(0, '#2a2019'); floor.addColorStop(1, '#171008');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.lineTo(170, 560); ctx.lineTo(1110, 560); ctx.lineTo(1280, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  for (let i = 0; i <= 12; i++) {
    const bx = 170 + i * (940 / 12);
    const fx = i * (1280 / 12);
    ctx.beginPath(); ctx.moveTo(bx, 560); ctx.lineTo(fx, 640); ctx.stroke();
  }
  for (const fy of [578, 600, 622]) {
    ctx.beginPath(); ctx.moveTo(0, fy + (fy - 560) * 0.4); ctx.lineTo(1280, fy + (fy - 560) * 0.4); ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#3d2430';
  ctx.beginPath();
  ctx.moveTo(430, 636); ctx.lineTo(520, 572); ctx.lineTo(820, 572); ctx.lineTo(930, 636);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.5)';
  ctx.lineWidth = 2; ctx.stroke();
  drawGlyph(ctx, 'wave', 680, 606, 54, 'rgba(201,162,77,0.45)');
  // creeping tidewater sheen, rising with the clock
  const frac = Math.min(1, G.elapsed / 3600);
  const waterY = 640 - frac * 46;
  const wg = ctx.createLinearGradient(0, waterY, 0, 640);
  wg.addColorStop(0, 'rgba(64,140,150,0.05)');
  wg.addColorStop(1, 'rgba(64,140,150,0.4)');
  ctx.fillStyle = wg;
  ctx.fillRect(0, waterY, 1280, 640 - waterY);
  ctx.strokeStyle = 'rgba(160,220,225,0.35)';
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = waterY + Math.sin(x / 60 + t / 700) * 1.6;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // ceiling beams
  ctx.fillStyle = '#0d1418';
  for (const bx of [240, 470, 700, 930]) {
    ctx.beginPath();
    ctx.moveTo(bx, 54); ctx.lineTo(bx + 26, 54); ctx.lineTo(bx + 60, 92); ctx.lineTo(bx - 8, 92);
    ctx.closePath(); ctx.fill();
  }
}

function drawWindow(ctx, G, t) {
  const x = 468, y = 100, w = 268, h = 332;
  // stone arch frame
  ctx.fillStyle = '#24363e';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h); ctx.lineTo(x - 14, y + 90);
  ctx.quadraticCurveTo(x - 14, y - 18, x + w / 2, y - 18);
  ctx.quadraticCurveTo(x + w + 14, y - 18, x + w + 14, y + 90);
  ctx.lineTo(x + w + 14, y + h);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#081826'); sky.addColorStop(0.55, '#0e2c3c'); sky.addColorStop(1, '#14404c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(7);
  ctx.fillStyle = '#dfe9e4';
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.7;
    ctx.fillRect(x + rnd() * w, y + rnd() * 190, 1.8, 1.8);
  }
  ctx.globalAlpha = 1;
  // the moon the dial must answer to
  const mx = x + w * 0.68, my = y + 74;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 78);
  halo.addColorStop(0, 'rgba(230,238,220,0.5)'); halo.addColorStop(1, 'rgba(230,238,220,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 80, my - 80, 160, 160);
  ctx.fillStyle = '#e9eed8';
  ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,170,150,0.55)';
  for (const [cx, cy, cr] of [[-8, -6, 6], [9, 8, 4.5], [2, -14, 3.5]]) {
    ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2); ctx.fill();
  }
  // headland + lighthouse blink
  ctx.fillStyle = '#07141c';
  ctx.beginPath();
  ctx.moveTo(x, y + 238); ctx.lineTo(x + 92, y + 196); ctx.lineTo(x + 150, y + 238);
  ctx.lineTo(x + 150, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  const blink = (t % 4000) < 500 ? 1 : 0.15;
  ctx.fillStyle = 'rgba(240,212,136,' + blink + ')';
  ctx.beginPath(); ctx.arc(x + 96, y + 188, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1c26';
  ctx.fillRect(x + 90, y + 188, 12, 26);
  // the sea, climbing as the hour runs out
  const frac = Math.min(1, G.elapsed / 3600);
  const seaY = y + 252 - frac * 44;
  const sea = ctx.createLinearGradient(0, seaY, 0, y + h);
  sea.addColorStop(0, '#1b5a66'); sea.addColorStop(1, '#0a2e3c');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let px = 0; px <= w; px += 12) {
    ctx.lineTo(x + px, seaY + Math.sin(px / 34 + t / 480) * 3.4);
  }
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  // moonpath glitter
  const rnd2 = seeded(23);
  ctx.fillStyle = 'rgba(233,238,216,0.75)';
  for (let i = 0; i < 46; i++) {
    const gy = seaY + 6 + rnd2() * (y + h - seaY - 12);
    const spread = 12 + (gy - seaY) * 0.55;
    const gx = mx + (rnd2() - 0.5) * spread * 2;
    ctx.globalAlpha = 0.25 + rnd2() * 0.6;
    ctx.fillRect(gx, gy, 5 + rnd2() * 11, 1.7);
  }
  ctx.globalAlpha = 1;
  // painted tide mark on the glass: where the water must not reach
  ctx.strokeStyle = 'rgba(240,212,136,0.85)';
  ctx.setLineDash([7, 5]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 8, y + 208); ctx.lineTo(x + w - 8, y + 208); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'HIGH TIDE', x + w - 14, y + 196, 12, BRASS_HI, 'right', 'bold');
  ctx.restore();
  // mullions
  ctx.strokeStyle = '#101d24'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 168); ctx.lineTo(x + w, y + 168);
  ctx.stroke();
  ctx.fillStyle = '#2c3f47';
  ctx.fillRect(x - 20, y + h, w + 40, 12);
}

export function drawPaintingArt(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0d2436'); g.addColorStop(0.6, '#123a44'); g.addColorStop(1, '#0a2a34');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(99);
  ctx.fillStyle = '#dfe9e4';
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.2 + rnd() * 0.6;
    ctx.fillRect(x + rnd() * w, y + rnd() * h * 0.55, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  // three bright linked stars — the clue in plain sight
  const stars = [[0.24, 0.2], [0.5, 0.12], [0.76, 0.22]];
  ctx.strokeStyle = 'rgba(240,212,136,0.75)';
  ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6;
  ctx.beginPath();
  stars.forEach(([sx, sy], i) => {
    const px = x + sx * w, py = y + sy * h;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  });
  ctx.stroke(); ctx.setLineDash([]);
  for (const [sx, sy] of stars) {
    const px = x + sx * w, py = y + sy * h;
    const halo = ctx.createRadialGradient(px, py, 2, px, py, w * 0.14);
    halo.addColorStop(0, 'rgba(240,212,136,0.55)'); halo.addColorStop(1, 'rgba(240,212,136,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(px - w * 0.14, py - w * 0.14, w * 0.28, w * 0.28);
    drawGlyph(ctx, 'star', px, py, w * 0.13, '#f6e3a1');
  }
  // harbour waves below
  for (let row = 0; row < 4; row++) {
    const wy = y + h * (0.58 + row * 0.1);
    ctx.strokeStyle = 'rgba(140,200,205,' + (0.75 - row * 0.13) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = wy + Math.sin(px / 26 + row * 1.7 + (t || 0) / 900) * 3;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // the glyph order, painted plainly under the stars
  const order = ['moon', 'wave', 'star'];
  order.forEach((glyph, i) => {
    const px = x + w * (0.24 + i * 0.26), py = y + h * 0.42;
    ctx.fillStyle = 'rgba(8,20,28,0.72)';
    ctx.beginPath(); ctx.arc(px, py, w * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
    drawGlyph(ctx, glyph, px, py, w * 0.13, BRASS_HI);
    if (i < 2) text(ctx, '›', x + w * (0.37 + i * 0.26), py, w * 0.11, BRASS_HI, 'center', 'bold');
  });
  // tide gauge in the margin
  ctx.fillStyle = 'rgba(232,223,200,0.92)';
  ctx.fillRect(x + w - w * 0.17, y + h * 0.52, w * 0.13, h * 0.4);
  ctx.fillStyle = '#17303a';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + w - w * 0.17, y + h * (0.56 + i * 0.075), w * (i % 2 ? 0.05 : 0.08), 2);
  }
  text(ctx, '7.4', x + w - w * 0.105, y + h * 0.86, w * 0.11, '#8a2f24', 'center', 'bold');
}

function drawPainting(ctx, t) {
  const x = 212, y = 116, w = 192, h = 242;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 8, y + 10, w, h);
  woodPanel(ctx, x - 10, y - 10, w + 20, h + 20, '#4a3418', '#2c1e0c');
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  drawPaintingArt(ctx, x, y, w, h, t);
  const plate = ctx.createLinearGradient(x, y + h + 14, x, y + h + 36);
  plate.addColorStop(0, '#d8b25e'); plate.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = plate;
  rr(ctx, x + 6, y + h + 14, w - 12, 22, 3); ctx.fill();
  text(ctx, 'THE KEEPER’S TIDE CHART', x + w / 2, y + h + 25, 12.5, '#241a08', 'center', 'bold');
}

function drawBookshelf(ctx) {
  const x = 26, y = 140, w = 118, h = 360;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 6, y + 8, w, h);
  woodPanel(ctx, x, y, w, h, '#3a2a16', '#211708');
  const rnd = seeded(5);
  const spine = ['#5a2e2e', '#2e4a5a', '#3d5a34', '#6a5326', '#46355e', '#71463a', '#27555a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 18 + shelf * 86;
    let bx = x + 10;
    while (bx < x + w - 18) {
      const bw = 9 + rnd() * 8;
      const bh = 52 + rnd() * 16;
      ctx.fillStyle = spine[Math.floor(rnd() * spine.length)];
      ctx.fillRect(bx, sy + 68 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,212,136,0.65)';
      ctx.fillRect(bx + 1.5, sy + 68 - bh + 7, bw - 3, 2);
      bx += bw + 2.5;
    }
    ctx.fillStyle = '#241708';
    ctx.fillRect(x + 4, sy + 68, w - 8, 7);
  }
  // a brass telescope resting on top shelf
  ctx.save();
  ctx.translate(x + 58, y + 34); ctx.rotate(-0.32);
  ctx.fillStyle = BRASS;
  rr(ctx, -42, -6, 84, 12, 6); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  rr(ctx, 30, -8, 16, 16, 4); ctx.fill();
  ctx.restore();
}

function drawClock(ctx, t) {
  const x = 782, y = 102, w = 118, h = 228;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 7, y + 9, w, h);
  woodPanel(ctx, x, y, w, h, '#4a3418', '#2a1c0a');
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  const cx = x + w / 2, cy = y + 62;
  ctx.fillStyle = '#e9e0c4';
  ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = i % 3 === 0 ? 3.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 34, cy - Math.cos(a) * 34);
    ctx.lineTo(cx + Math.sin(a) * 41, cy - Math.cos(a) * 41);
    ctx.stroke();
  }
  // stopped at 11:47 — the hour is half the safe code
  const hand = (frac, len, width, color) => {
    const a = frac * Math.PI * 2;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len);
    ctx.stroke();
  };
  hand(11.783 / 12, 24, 5, '#241a08');
  hand(47 / 60, 35, 3.4, '#241a08');
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'TIDE CLOCK', cx, y + 122, 12, BRASS_HI, 'center', 'bold');
  // glass pendulum case, bob at rest, engraved plate behind it
  ctx.fillStyle = 'rgba(140,190,200,0.13)';
  rr(ctx, x + 22, y + 134, w - 44, 80, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, y + 138); ctx.lineTo(cx - 14, y + 196); ctx.stroke();
  const bob = ctx.createRadialGradient(cx - 18, y + 192, 2, cx - 14, y + 198, 16);
  bob.addColorStop(0, BRASS_HI); bob.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(cx - 14, y + 198, 14, 0, Math.PI * 2); ctx.fill();
  text(ctx, '47', cx + 22, y + 196, 17, 'rgba(240,212,136,0.9)', 'center', 'bold');
}

function drawSafe(ctx, G) {
  const x = 772, y = 392, w = 158, h = 152;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x + 8, y + 10, w, h);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#2e444c'); body.addColorStop(0.5, '#1d3038'); body.addColorStop(1, '#12222a');
  ctx.fillStyle = body;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#0a161c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.55)'; ctx.lineWidth = 1.6;
  rr(ctx, x + 9, y + 9, w - 18, h - 18, 8); ctx.stroke();
  // rivets
  ctx.fillStyle = BRASS;
  for (const [rx, ry] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
    ctx.beginPath(); ctx.arc(x + rx, y + ry, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (G.safeOpen) {
    ctx.fillStyle = '#060f14';
    rr(ctx, x + 24, y + 30, w - 76, h - 60, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240,212,136,0.16)';
    rr(ctx, x + 24, y + 30, w - 76, h - 60, 6); ctx.fill();
    text(ctx, 'EMPTY', x + 65, y + h / 2, 13, 'rgba(232,223,200,0.55)', 'center', 'bold');
    // door swung toward viewer
    const dg = ctx.createLinearGradient(x + w - 52, y, x + w + 26, y);
    dg.addColorStop(0, '#33505a'); dg.addColorStop(1, '#16262e');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(x + w - 52, y + 16); ctx.lineTo(x + w - 2, y + 30);
    ctx.lineTo(x + w - 2, y + h - 30); ctx.lineTo(x + w - 52, y + h - 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + w - 24, y + 52); ctx.lineTo(x + w - 24, y + 92); ctx.stroke();
  } else {
    // combination dial + handle
    const cx = x + 52, cy = y + 62;
    ctx.fillStyle = '#0e1e26';
    ctx.beginPath(); ctx.arc(cx, cy, 33, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      ctx.strokeStyle = i % 5 === 0 ? BRASS_HI : 'rgba(201,162,77,0.5)';
      ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 26, cy - Math.cos(a) * 26);
      ctx.lineTo(cx + Math.sin(a) * 31, cy - Math.cos(a) * 31);
      ctx.stroke();
    }
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 112, y + 44); ctx.lineTo(x + 112, y + 84); ctx.stroke();
    ctx.fillStyle = '#0e1e26';
    rr(ctx, x + 34, y + 108, 92, 26, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,77,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, G.keypad ? G.keypad.padEnd(4, '·') : '· · · ·', x + 80, y + 121, 17, BRASS_HI, 'center', 'bold', 'ui-monospace, Menlo, monospace');
  }
  text(ctx, 'KEEPER’S SAFE', x + w / 2, y - 13, 12, 'rgba(232,223,200,0.8)', 'center', 'bold');
}

function drawDesk(ctx, G, t) {
  // top surface in perspective
  const top = ctx.createLinearGradient(0, 478, 0, 528);
  top.addColorStop(0, '#5a4020'); top.addColorStop(1, '#3a2812');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(408, 526); ctx.lineTo(448, 478); ctx.lineTo(792, 478); ctx.lineTo(828, 526);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  woodPanel(ctx, 428, 526, 380, 102, '#4a3418', '#2c1e0c');
  // side drawers (decoration) and the symbol drawer in the middle
  for (const dx of [444, 700]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2;
    rr(ctx, dx, 542, 92, 66, 5); ctx.stroke();
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(dx + 46, 575, 5, 0, Math.PI * 2); ctx.fill();
  }
  const dx = 548, dy = 538, dw = 140, dh = 76;
  const dg = ctx.createLinearGradient(dx, dy, dx, dy + dh);
  dg.addColorStop(0, G.drawerOpen ? '#241708' : '#5f451f');
  dg.addColorStop(1, G.drawerOpen ? '#120b04' : '#3a2812');
  ctx.fillStyle = dg;
  rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  if (G.drawerOpen) {
    text(ctx, 'EMPTY — TAKEN', dx + dw / 2, dy + 24, 11, 'rgba(232,223,200,0.6)', 'center', 'bold');
  }
  // three symbol wheels, readable from across the room
  const glyphs = ['moon', 'wave', 'star', 'shell', 'anchor', 'gull'];
  G.wheels.forEach((wi, i) => {
    const wx = dx + 28 + i * 42, wy = dy + 48;
    ctx.fillStyle = '#101d24';
    ctx.beginPath(); ctx.arc(wx, wy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4; ctx.stroke();
    drawGlyph(ctx, glyphs[wi], wx, wy, 24, BRASS_HI);
  });
  text(ctx, 'SYMBOL DRAWER', dx + dw / 2, dy - 11, 11.5, 'rgba(232,223,200,0.85)', 'center', 'bold');
  // chart papers + inkwell
  ctx.save();
  ctx.translate(520, 500); ctx.rotate(-0.06);
  ctx.fillStyle = '#e6dcc0'; ctx.fillRect(-58, -16, 116, 34);
  ctx.strokeStyle = 'rgba(23,48,58,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let px = -50; px <= 50; px += 6) {
    const py = Math.sin(px / 14) * 5;
    px === -50 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  drawGlyph(ctx, 'moon', -38, -6, 15, '#17303a');
  drawGlyph(ctx, 'wave', 0, -6, 15, '#17303a');
  drawGlyph(ctx, 'star', 38, -6, 15, '#17303a');
  ctx.restore();
  ctx.fillStyle = '#101d24';
  rr(ctx, 640, 492, 20, 18, 3); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
  // oil lamp with a living flame — the room's warm heart
  const lx = 748, ly = 478;
  const flicker = Math.sin(t / 90) * 0.12 + Math.sin(t / 37) * 0.06;
  const glow = ctx.createRadialGradient(lx, ly - 44, 6, lx, ly - 44, 190);
  glow.addColorStop(0, 'rgba(255,190,90,' + (0.34 + flicker * 0.2) + ')');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 200, ly - 240, 400, 400);
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.moveTo(lx - 22, ly); ctx.lineTo(lx + 22, ly); ctx.lineTo(lx + 12, ly - 12); ctx.lineTo(lx - 12, ly - 12);
  ctx.closePath(); ctx.fill();
  rr(ctx, lx - 7, ly - 34, 14, 24, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.28)';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly - 30);
  ctx.quadraticCurveTo(lx - 16, ly - 66, lx, ly - 78);
  ctx.quadraticCurveTo(lx + 16, ly - 66, lx + 13, ly - 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,212,136,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  const flame = ctx.createRadialGradient(lx, ly - 48, 1, lx, ly - 48, 17);
  flame.addColorStop(0, '#fff3c8'); flame.addColorStop(0.45, '#ffb84d'); flame.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(lx + flicker * 7, ly - 48, 7.5, 15 + flicker * 9, flicker * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDoorArt(ctx, G, t, big) {
  // The oak door and its three locks. `big` reuses the same art in the panel.
  const x = big ? big.x : 928, y = big ? big.y : 92;
  const w = big ? big.w : 176, h = big ? big.h : 468;
  const u = w / 176; // unit scale
  if (G.screen === 'escaped' || G.doorSwing > 0.02) {
    // moonlit stair beyond, door swung wide
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#b8d4d8'); g.addColorStop(0.5, '#5e8a94'); g.addColorStop(1, '#274b56');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(233,238,216,0.9)';
    ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.16, 22 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16323c';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(x + i * w * 0.09, y + h - (i + 1) * h * 0.075, w * 0.62, h * 0.075);
    }
    drawGlyph(ctx, 'wave', x + w * 0.3, y + h * 0.42, 44 * u, 'rgba(232,223,200,0.8)');
    // swung door slab on the hinge
    const swing = Math.min(1, G.doorSwing);
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1 - swing * 0.6, swing * 0.05, 0, 1, 0, 0);
    woodPanel(ctx, 0, 0, w, h, '#4a3418', '#241708');
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.restore();
    return { x, y, w, h, u };
  }
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x + 8, y + 8, w, h);
  woodPanel(ctx, x, y, w, h, '#543c1c', '#2e2010');
  // planks + iron bands
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * w / 4, y); ctx.lineTo(x + i * w / 4, y + h); ctx.stroke();
  }
  for (const fy of [0.1, 0.52, 0.92]) {
    ctx.fillStyle = '#1a2126';
    ctx.fillRect(x, y + h * fy, w, 13 * u);
    ctx.fillStyle = '#39434a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.1 + i * 0.2), y + h * fy + 6.5 * u, 3 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 5;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  // peephole (the lens socket)
  const px = x + w / 2, py = y + h * 0.17;
  ctx.fillStyle = '#0a141a';
  ctx.beginPath(); ctx.arc(px, py, 15 * u, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3.4 * u; ctx.stroke();
  if (G.lensFitted) {
    const lg = ctx.createRadialGradient(px - 4, py - 4, 2, px, py, 14 * u);
    lg.addColorStop(0, '#cfeee2'); lg.addColorStop(1, '#2c6a5e');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(px, py, 12 * u, 0, Math.PI * 2); ctx.fill();
    drawGlyph(ctx, 'wave', px, py, 17 * u, 'rgba(10,30,34,0.8)');
  } else {
    ctx.fillStyle = 'rgba(160,200,210,0.5)';
    ctx.beginPath(); ctx.arc(px - 4 * u, py - 4 * u, 3.4 * u, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'PEEPHOLE', px, py - 26 * u, 11 * u, 'rgba(232,223,200,0.75)', 'center', 'bold');
  // three brass studs — the final lock
  const studGlyphs = ['moon', 'wave', 'star'];
  studGlyphs.forEach((glyph, i) => {
    const sx = x + w * (0.22 + i * 0.28), sy = y + h * 0.335;
    const lit = G.locks.studs || G.studSeq.length > i;
    const sg = ctx.createRadialGradient(sx - 5 * u, sy - 6 * u, 2, sx, sy, 21 * u);
    sg.addColorStop(0, lit ? '#ffe9a8' : '#d8b25e');
    sg.addColorStop(1, lit ? '#a87e2e' : '#6e521e');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, 20 * u, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241a08'; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, glyph, sx, sy, 25 * u, '#241a08');
  });
  text(ctx, G.locks.studs ? 'STUDS ✓ OPEN' : 'BRASS STUDS', x + w / 2, y + h * 0.335 - 34 * u, 11 * u,
    G.locks.studs ? '#9fe8b0' : 'rgba(232,223,200,0.75)', 'center', 'bold');
  // padlock (lock 1)
  const lx = x + w * 0.27, ly = y + h * 0.565;
  ctx.strokeStyle = G.locks.padlock ? '#9fe8b0' : '#c8ccd0';
  ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
  ctx.beginPath();
  if (G.locks.padlock) ctx.arc(lx + 16 * u, ly - 16 * u, 17 * u, Math.PI * 0.95, Math.PI * 2.25);
  else ctx.arc(lx, ly - 14 * u, 17 * u, Math.PI, Math.PI * 2);
  ctx.stroke();
  const pg = ctx.createLinearGradient(lx - 26 * u, ly, lx + 26 * u, ly);
  pg.addColorStop(0, '#8a6a2a'); pg.addColorStop(0.5, '#e3c06a'); pg.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = pg;
  rr(ctx, lx - 27 * u, ly - 14 * u, 54 * u, 48 * u, 7 * u); ctx.fill();
  ctx.strokeStyle = '#241a08'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241a08';
  ctx.beginPath(); ctx.arc(lx, ly + 4 * u, 6 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(lx - 2.6 * u, ly + 4 * u, 5.2 * u, 13 * u);
  text(ctx, G.locks.padlock ? 'PADLOCK ✓' : 'PADLOCK', lx, ly + 48 * u, 11 * u,
    G.locks.padlock ? '#9fe8b0' : 'rgba(232,223,200,0.8)', 'center', 'bold');
  // keypad (the door's number plate — it mirrors the safe code entry)
  const kx = x + w * 0.74, ky = y + h * 0.565;
  ctx.fillStyle = '#101d24';
  rr(ctx, kx - 30 * u, ky - 40 * u, 60 * u, 82 * u, 7 * u); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4 * u; ctx.stroke();
  ctx.fillStyle = '#0a2a22';
  rr(ctx, kx - 23 * u, ky - 33 * u, 46 * u, 17 * u, 3 * u); ctx.fill();
  text(ctx, G.safeOpen ? '7411' : '····', kx, ky - 24 * u, 13 * u, '#7fe8b0', 'center', 'bold', 'ui-monospace, Menlo, monospace');
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = kx - 18 * u + c * 18 * u, by = ky - 4 * u + r * 17 * u;
      ctx.fillStyle = '#2c3f47';
      ctx.beginPath(); ctx.arc(bx, by, 6.6 * u, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(201,162,77,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
      text(ctx, String(r * 3 + c + 1), bx, by + 0.5, 9 * u, INK, 'center', 'bold');
    }
  }
  text(ctx, 'KEYPAD', kx, ky + 56 * u, 11 * u, 'rgba(232,223,200,0.8)', 'center', 'bold');
  // tide dial ring (lock 2)
  const cx = x + w / 2, cy = y + h * 0.83, rad = 52 * u;
  ctx.fillStyle = '#101d24';
  ctx.beginPath(); ctx.arc(cx, cy, rad + 9 * u, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = G.locks.dial ? '#9fe8b0' : BRASS; ctx.lineWidth = 3.4 * u; ctx.stroke();
  // fixed mark at the top: where the moon marker must stand
  ctx.fillStyle = BRASS_HI;
  ctx.beginPath();
  ctx.moveTo(cx - 8 * u, cy - rad - 20 * u);
  ctx.lineTo(cx + 8 * u, cy - rad - 20 * u);
  ctx.lineTo(cx, cy - rad - 8 * u);
  ctx.closePath(); ctx.fill();
  drawGlyph(ctx, 'moon', cx, cy - rad - 32 * u, 17 * u, BRASS_HI);
  // rotating ring with moon / wave / star markers
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(G.dialAngle * Math.PI / 180);
  ctx.strokeStyle = 'rgba(201,162,77,0.85)'; ctx.lineWidth = 5 * u;
  ctx.beginPath(); ctx.arc(0, 0, rad - 6 * u, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    ctx.strokeStyle = i % 6 === 0 ? BRASS_HI : 'rgba(201,162,77,0.45)';
    ctx.lineWidth = i % 6 === 0 ? 3 * u : 1.6 * u;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (rad - 16 * u), -Math.cos(a) * (rad - 16 * u));
    ctx.lineTo(Math.sin(a) * (rad - 6 * u), -Math.cos(a) * (rad - 6 * u));
    ctx.stroke();
  }
  drawGlyph(ctx, 'moon', 0, -rad + 24 * u, 26 * u, '#f6e3a1');
  drawGlyph(ctx, 'wave', rad - 24 * u, 0, 24 * u, '#8fd0d8');
  drawGlyph(ctx, 'star', 0, rad - 24 * u, 24 * u, '#f6e3a1');
  drawGlyph(ctx, 'shell', -rad + 24 * u, 0, 24 * u, '#d8c8a8');
  ctx.restore();
  // crank socket / fitted crank
  ctx.fillStyle = '#0a141a';
  ctx.beginPath(); ctx.arc(cx, cy, 13 * u, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6 * u; ctx.stroke();
  if (G.crankFitted) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(G.dialAngle * Math.PI / 180);
    ctx.strokeStyle = BRASS_HI; ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34 * u); ctx.lineTo(20 * u, -34 * u); ctx.stroke();
    ctx.fillStyle = '#5a3d16';
    rr(ctx, 13 * u, -46 * u, 14 * u, 26 * u, 6 * u); ctx.fill();
    ctx.restore();
  }
  text(ctx, G.locks.dial ? 'TIDE DIAL ✓ OPEN' : 'TIDE DIAL', cx, cy + rad + 24 * u, 11.5 * u,
    G.locks.dial ? '#9fe8b0' : 'rgba(232,223,200,0.85)', 'center', 'bold');
  return { x, y, w, h, u, cx, cy, rad, px, py };
}

function drawProps(ctx, t) {
  // barrel + coiled rope, left foreground
  const bx = 96, by = 540;
  const bg = ctx.createLinearGradient(bx - 44, by, bx + 44, by);
  bg.addColorStop(0, '#2c1e0c'); bg.addColorStop(0.5, '#543c1c'); bg.addColorStop(1, '#241708');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(bx - 38, by - 74);
  ctx.quadraticCurveTo(bx - 50, by - 36, bx - 38, by + 4);
  ctx.lineTo(bx + 38, by + 4);
  ctx.quadraticCurveTo(bx + 50, by - 36, bx + 38, by - 74);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1a2126'; ctx.lineWidth = 5;
  for (const fy of [-64, -36, -8]) {
    ctx.beginPath(); ctx.moveTo(bx - 44, by + fy); ctx.lineTo(bx + 44, by + fy); ctx.stroke();
  }
  ctx.strokeStyle = '#a8895a'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(212, 606 - i * 7, 44 - i * 8, 13 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // hanging lantern, right foreground, swaying a breath
  const sway = Math.sin(t / 1600) * 6;
  ctx.strokeStyle = 'rgba(20,28,34,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1188, 54); ctx.lineTo(1188 + sway, 150); ctx.stroke();
  const lx = 1188 + sway, ly = 176;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
  glow.addColorStop(0, 'rgba(255,190,90,0.32)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 130, ly - 130, 260, 260);
  ctx.fillStyle = '#1a2126';
  rr(ctx, lx - 24, ly - 30, 48, 60, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,120,0.92)';
  rr(ctx, lx - 16, ly - 20, 32, 40, 6); ctx.fill();
  ctx.fillStyle = '#fff3c8';
  ctx.beginPath(); ctx.ellipse(lx, ly, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
  // crates under the window
  woodPanel(ctx, 500, 540, 86, 66, '#42300f', '#241708');
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(500, 540, 86, 66);
  ctx.beginPath(); ctx.moveTo(500, 540); ctx.lineTo(586, 606); ctx.moveTo(586, 540); ctx.lineTo(500, 606); ctx.stroke();
}

export const HOTSPOTS = [
  { id: 'painting', x: 202, y: 106, w: 212, h: 290, label: 'Tide chart painting — read the clue' },
  { id: 'shelf', x: 26, y: 140, w: 118, h: 360, label: 'Keeper’s bookshelf' },
  { id: 'window', x: 454, y: 82, w: 296, h: 362, label: 'Harbour window — the tide is coming' },
  { id: 'clock', x: 782, y: 102, w: 118, h: 228, label: 'Tide clock, stopped at 11:47' },
  { id: 'safe', x: 772, y: 378, w: 190, h: 166, label: 'Keeper’s safe — four digits' },
  { id: 'drawer', x: 540, y: 520, w: 156, h: 100, label: 'Desk drawer — three symbol wheels' },
  { id: 'lamp', x: 712, y: 392, w: 76, h: 96, label: 'Oil lamp' },
  { id: 'door', x: 928, y: 92, w: 176, h: 468, label: 'Oak door — three locks' },
];

export function drawRoom(ctx, G, t) {
  const shakeX = G.shake > 0 ? Math.sin(t / 18) * G.shake * 5 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  drawWallsAndFloor(ctx, G, t);
  drawWindow(ctx, G, t);
  drawPainting(ctx, t);
  drawBookshelf(ctx);
  drawClock(ctx, t);
  drawSafe(ctx, G);
  drawDesk(ctx, G, t);
  drawDoorArt(ctx, G, t, null);
  drawProps(ctx, t);
  // vignette: the room leans in
  const vg = ctx.createRadialGradient(640, 340, 330, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(2,8,12,0.62)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 54, W, 586);
  ctx.restore();
  // hotspot highlight + label (only while exploring the room itself)
  if (G.screen === 'play' && !G.panel && !G.paused) {
    const hot = HOTSPOTS.find(h => h.id === (G.hoverId || G.focusId));
    if (hot) {
      ctx.strokeStyle = 'rgba(240,212,136,0.95)';
      ctx.lineWidth = 2.6;
      rr(ctx, hot.x - 4, hot.y - 4, hot.w + 8, hot.h + 8, 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(240,212,136,0.14)';
      rr(ctx, hot.x - 4, hot.y - 4, hot.w + 8, hot.h + 8, 10);
      ctx.fill();
      ctx.font = 'bold 16px Georgia, serif';
      const tw = ctx.measureText(hot.label).width + 26;
      const lx = Math.max(10, Math.min(W - tw - 10, hot.x + hot.w / 2 - tw / 2));
      const ly = Math.max(64, hot.y - 38);
      ctx.fillStyle = 'rgba(8,20,28,0.92)';
      rr(ctx, lx, ly, tw, 30, 8); ctx.fill();
      ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
      text(ctx, hot.label, lx + tw / 2, ly + 15, 16, INK, 'center', 'bold');
    }
  }
  if (locksOpen(G) === 3 && G.screen === 'play') {
    text(ctx, 'ALL THREE LOCKS OPEN — CLICK THE DOOR', 1016, 74, 15, '#9fe8b0', 'center', 'bold');
  }
}
