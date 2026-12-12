// All art is drawn with canvas shapes: a night-market sky, striped
// tents, string lights, a ferris wheel silhouette, the lantern keeper
// and each market ghost. No image files.

import { W, H, COLORS } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawBackground(ctx, time, mood = 'market') {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // stars
  ctx.fillStyle = 'rgba(255,247,224,0.8)';
  for (let i = 0; i < 90; i++) {
    const x = seeded(i) * W;
    const y = seeded(i + 100) * 300;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time / 900 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // moon with halo
  const moonX = 1130, moonY = 92;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(253,230,138,0.5)');
  halo.addColorStop(1, 'rgba(253,230,138,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 140, moonY - 140, 280, 280);
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(moonX, moonY, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.skyTop;
  ctx.beginPath(); ctx.arc(moonX + 16, moonY - 8, 32, 0, Math.PI * 2); ctx.fill();

  drawFerrisWheel(ctx, time);
  drawTents(ctx);
  drawStringLights(ctx, time);

  // ground: market planks
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, 470, W, H - 470);
  ctx.strokeStyle = COLORS.groundLine;
  ctx.lineWidth = 2;
  for (let y = 500; y < H; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = seeded(i + 300) * W;
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 60, H); ctx.stroke();
  }
  // warm pool of lantern light in the middle
  const pool = ctx.createRadialGradient(640, 480, 60, 640, 480, 620);
  pool.addColorStop(0, 'rgba(251,191,36,0.20)');
  pool.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 300, W, H - 300);

  if (mood === 'boss') {
    ctx.fillStyle = 'rgba(157,44,122,0.14)';
    ctx.fillRect(0, 0, W, H);
  }
}

function drawFerrisWheel(ctx, time) {
  const cx = 150, cy = 300, r = 190;
  ctx.save();
  ctx.strokeStyle = 'rgba(45,212,191,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.stroke();
  const rot = time / 24000;
  for (let i = 0; i < 8; i++) {
    const a = rot + (i / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    ctx.strokeStyle = 'rgba(45,212,191,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = i % 2 ? 'rgba(232,121,198,0.75)' : 'rgba(251,191,36,0.8)';
    roundRect(ctx, x - 13, y - 4, 26, 20, 6); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(45,212,191,0.4)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy); ctx.lineTo(cx - 90, 480);
  ctx.moveTo(cx, cy); ctx.lineTo(cx + 90, 480);
  ctx.stroke();
  ctx.restore();
}

function drawTents(ctx) {
  const tents = [
    { x: 330, w: 240, h: 150, c1: '#134e4a', c2: '#2dd4bf' },
    { x: 590, w: 300, h: 185, c1: '#7f1d3a', c2: '#e879c6' },
    { x: 900, w: 260, h: 160, c1: '#4c1d95', c2: '#a78bfa' },
  ];
  for (const t of tents) {
    const baseY = 475;
    // body
    ctx.fillStyle = 'rgba(20,12,38,0.92)';
    ctx.fillRect(t.x, baseY - t.h * 0.45, t.w, t.h * 0.45);
    // striped roof
    const stripes = 8;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? t.c1 : t.c2;
      ctx.globalAlpha = 0.85;
      const x0 = t.x - 14 + (t.w + 28) * (i / stripes);
      const x1 = t.x - 14 + (t.w + 28) * ((i + 1) / stripes);
      ctx.beginPath();
      ctx.moveTo(t.x + t.w / 2, baseY - t.h);
      ctx.lineTo(x0, baseY - t.h * 0.45);
      ctx.lineTo(x1, baseY - t.h * 0.45);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // flag
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(t.x + t.w / 2, baseY - t.h);
    ctx.lineTo(t.x + t.w / 2, baseY - t.h - 26);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(t.x + t.w / 2, baseY - t.h - 26);
    ctx.lineTo(t.x + t.w / 2 + 26, baseY - t.h - 18);
    ctx.lineTo(t.x + t.w / 2, baseY - t.h - 10);
    ctx.closePath(); ctx.fill();
    // glowing doorway
    const door = ctx.createRadialGradient(
      t.x + t.w / 2, baseY - 30, 4, t.x + t.w / 2, baseY - 30, 70,
    );
    door.addColorStop(0, 'rgba(251,191,36,0.55)');
    door.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = door;
    ctx.fillRect(t.x + t.w / 2 - 70, baseY - 110, 140, 110);
  }
}

function drawStringLights(ctx, time) {
  const rows = [
    { y: 66, sag: 56, n: 15 },
    { y: 128, sag: 64, n: 13 },
  ];
  const bulbColors = ['#fbbf24', '#e879c6', '#2dd4bf', '#fb7185'];
  rows.forEach((row, ri) => {
    ctx.strokeStyle = 'rgba(255,247,224,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = (i / 40) * W;
      const y = row.y + Math.sin((i / 40) * Math.PI) * row.sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < row.n; i++) {
      const t = (i + 0.5) / row.n;
      const x = t * W;
      const y = row.y + Math.sin(t * Math.PI) * row.sag + 10;
      const glow = 0.65 + 0.35 * Math.sin(time / 500 + i * 1.7 + ri * 3);
      ctx.fillStyle = bulbColors[(i + ri) % bulbColors.length];
      ctx.globalAlpha = glow;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = glow * 0.25;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

export function drawShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, w / 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The lantern keeper: teal cloak, magenta scarf, a lit paper lantern.
export function drawPlayer(ctx, x, y, time, flash) {
  const bob = Math.sin(time / 420) * 4;
  drawShadow(ctx, x, y + 118, 150);
  ctx.save();
  ctx.translate(x, y + bob);
  if (flash) ctx.filter = 'brightness(2.2)';
  // cloak
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(58, -30, 52, 112);
  ctx.quadraticCurveTo(0, 128, -52, 112);
  ctx.quadraticCurveTo(-58, -30, 0, -78);
  ctx.fill();
  ctx.fillStyle = '#115e59';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(30, -20, 26, 116);
  ctx.quadraticCurveTo(0, 124, -26, 116);
  ctx.quadraticCurveTo(-30, -20, 0, -78);
  ctx.fill();
  // scarf
  ctx.fillStyle = '#e879c6';
  roundRect(ctx, -30, -62, 60, 18, 9); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -48); ctx.lineTo(44, 6); ctx.lineTo(24, 12); ctx.lineTo(6, -44);
  ctx.closePath(); ctx.fill();
  // head + cap
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -88, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#134e4a';
  ctx.beginPath(); ctx.arc(0, -96, 28, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-34, -98, 68, 7);
  // eyes
  ctx.fillStyle = '#221536';
  ctx.beginPath(); ctx.arc(-9, -86, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -86, 3.4, 0, Math.PI * 2); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, -34); ctx.lineTo(78, 6); ctx.stroke();
  const sway = Math.sin(time / 380) * 5;
  const lx = 88 + sway, ly = 44;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 86);
  glow.addColorStop(0, 'rgba(251,191,36,0.75)');
  glow.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 90, ly - 90, 180, 180);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(78, 6); ctx.lineTo(lx, ly - 30); ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.ellipse(lx, ly, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.ellipse(lx + dx * 0.4, ly, Math.max(4, 24 - Math.abs(dx)), 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('燈', lx, ly + 6);
  ctx.restore();
}

export function drawEnemy(ctx, enemy, x, y, time) {
  const bob = Math.sin(time / 460 + enemy.uid * 2.1) * 5;
  const big = enemy.tier === 'boss' ? 1.45 : enemy.tier === 'elite' ? 1.2 : 1;
  drawShadow(ctx, x, y + 118 * big, 150 * big);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(big, big);
  if (performance.now() - enemy.flash < 160) ctx.filter = 'brightness(2.4) saturate(0.4)';
  const draw = ENEMY_ART[enemy.id] || ENEMY_ART.karcis;
  draw(ctx, time, enemy);
  ctx.restore();
}

const ENEMY_ART = {
  karcis(ctx) {
    // a walking paper ticket with a conductor cap
    ctx.fillStyle = '#dbeafe';
    roundRect(ctx, -46, -86, 92, 168, 12); ctx.fill();
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(-46, -86, 92, 34);
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(-46, 18); ctx.lineTo(46, 18); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('KARCIS', 0, -62);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('sekali jalan', 0, 52);
    ctx.fillText('★ ★ ★', 0, 76);
    // eyes + mouth
    ctx.fillStyle = '#17204a';
    ctx.beginPath(); ctx.arc(-17, -22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(17, -22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#17204a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // cap + arms
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.arc(0, -86, 34, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-42, -90, 84, 8);
    ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-46, -10); ctx.lineTo(-78, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, -10); ctx.lineTo(78, -30); ctx.stroke();
  },
  boneka(ctx, time) {
    // wooden puppet on strings
    ctx.strokeStyle = 'rgba(255,247,224,0.55)'; ctx.lineWidth = 2;
    for (const [sx, sy] of [[-58, 8], [58, 8], [-20, 96], [20, 96]]) {
      ctx.beginPath(); ctx.moveTo(sx * 0.4, -190); ctx.lineTo(sx, sy); ctx.stroke();
    }
    ctx.fillStyle = '#b45309';
    roundRect(ctx, -34, -52, 68, 92, 14); ctx.fill();
    ctx.fillStyle = '#d97706';
    roundRect(ctx, -34, -52, 68, 26, 12); ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    const swing = Math.sin(time / 350) * 8;
    ctx.beginPath(); ctx.moveTo(-32, -36); ctx.lineTo(-62, 8 + swing); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(32, -36); ctx.lineTo(62, 8 - swing); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, 40); ctx.lineTo(-24, 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 40); ctx.lineTo(24, 104); ctx.stroke();
    for (const [jx, jy] of [[-32, -36], [32, -36], [-18, 40], [18, 40]]) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(jx, jy, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(0, -86, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath(); ctx.arc(0, -98, 33, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#221536';
    ctx.beginPath(); ctx.arc(-11, -86, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -86, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -70, 14, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(-21, -72, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(21, -72, 6, 0, Math.PI * 2); ctx.fill();
  },
  gerobak(ctx) {
    // a living food cart
    ctx.fillStyle = '#14532d';
    roundRect(ctx, -72, -34, 144, 104, 10); ctx.fill();
    ctx.fillStyle = '#166534';
    ctx.fillRect(-72, 6, 144, 14);
    // striped canopy
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f7ead2' : '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-84 + i * 28, -34);
      ctx.lineTo(-70 + i * 28, -92);
      ctx.lineTo(-42 + i * 28, -92);
      ctx.lineTo(-56 + i * 28, -34);
      ctx.closePath(); ctx.fill();
    }
    // glass case with snacks
    ctx.fillStyle = 'rgba(186,230,253,0.5)';
    roundRect(ctx, -56, -26, 112, 52, 8); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#f59e0b', '#fb7185', '#fbbf24', '#e879c6'][i];
      ctx.beginPath(); ctx.arc(-36 + i * 24, 8, 10, 0, Math.PI * 2); ctx.fill();
    }
    // eyes on the canopy, toothy grin on the body
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.arc(-26, -66, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(26, -66, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#221536';
    ctx.beginPath(); ctx.arc(-26, -64, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(26, -64, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#052e16';
    roundRect(ctx, -38, 34, 76, 24, 10); ctx.fill();
    ctx.fillStyle = '#fff7e0';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-32 + i * 16, 36); ctx.lineTo(-24 + i * 16, 36); ctx.lineTo(-28 + i * 16, 48);
      ctx.closePath(); ctx.fill();
    }
    // wheels
    for (const wx of [-48, 48]) {
      ctx.fillStyle = '#27272a';
      ctx.beginPath(); ctx.arc(wx, 88, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a1a1aa'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(wx, 88, 11, 0, Math.PI * 2); ctx.stroke();
    }
  },
  kucing(ctx, time) {
    // the great black market cat, green collar
    const tail = Math.sin(time / 300) * 14;
    ctx.strokeStyle = '#18122b'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(52, 78);
    ctx.quadraticCurveTo(112, 60, 104 + tail, -16);
    ctx.stroke();
    ctx.fillStyle = '#18122b';
    ctx.beginPath(); ctx.ellipse(0, 34, 62, 76, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -52, 46, 0, Math.PI * 2); ctx.fill();
    // ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 38, -78); ctx.lineTo(s * 46, -122); ctx.lineTo(s * 12, -94);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e879c6';
      ctx.beginPath();
      ctx.moveTo(s * 34, -84); ctx.lineTo(s * 40, -110); ctx.lineTo(s * 18, -92);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#18122b';
    }
    // green collar + bell
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -22, 40, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0, 16, 9, 0, Math.PI * 2); ctx.fill();
    // eyes + whiskers
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.ellipse(-17, -56, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -56, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#052e16';
    ctx.beginPath(); ctx.ellipse(-17, -56, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -56, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,247,224,0.7)'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 22, -38 + i * 5);
      ctx.lineTo(s * 62, -44 + i * 8);
      ctx.stroke();
    }
    // paws
    ctx.fillStyle = '#18122b';
    ctx.beginPath(); ctx.ellipse(-34, 104, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, 104, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
  },
  kunang(ctx, time) {
    // a wild firefly, glowing abdomen
    const flap = Math.sin(time / 60) * 0.5;
    ctx.fillStyle = 'rgba(186,230,253,0.65)';
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 14, -34);
      ctx.rotate(s * (0.7 + flap * 0.4));
      ctx.beginPath(); ctx.ellipse(s * 34, 0, 40, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    const glow = ctx.createRadialGradient(0, 34, 4, 0, 34, 92);
    glow.addColorStop(0, 'rgba(253,224,71,0.9)');
    glow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-96, -60, 192, 192);
    ctx.fillStyle = '#3f3005';
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.ellipse(0, 38, 27, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f3005';
    ctx.beginPath(); ctx.arc(0, -62, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.arc(-9, -66, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -66, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#221536';
    ctx.beginPath(); ctx.arc(-9, -64, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -64, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3f3005'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 8, -84); ctx.quadraticCurveTo(s * 26, -108, s * 36, -100); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(s * 36, -100, 5, 0, Math.PI * 2); ctx.fill();
    }
  },
  juragan(ctx) {
    // a tall shadow in a suit and hat, gold chain
    ctx.fillStyle = '#1b1035';
    ctx.beginPath();
    ctx.moveTo(-42, 112); ctx.lineTo(-34, -52); ctx.lineTo(34, -52); ctx.lineTo(42, 112);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a1a52';
    ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(20, 6); ctx.lineTo(0, 66); ctx.lineTo(-20, 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -18, 30, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0, 14, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241445';
    ctx.beginPath(); ctx.arc(0, -82, 31, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#120826';
    ctx.fillRect(-52, -104, 104, 10);
    roundRect(ctx, -34, -142, 68, 42, 6); ctx.fill();
    ctx.fillStyle = '#9d2c7a';
    ctx.fillRect(-34, -112, 68, 9);
    ctx.fillStyle = '#c4b5fd';
    ctx.beginPath(); ctx.ellipse(-12, -84, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -84, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -62, 15, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#1b1035'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-36, -38); ctx.lineTo(-70, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -38); ctx.lineTo(72, -6); ctx.stroke();
    // cane
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(72, -6); ctx.lineTo(80, 108); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(72, -12, 8, 0, Math.PI * 2); ctx.fill();
  },
  ondel(ctx, time) {
    // giant festival puppet with a coconut-leaf headdress
    const sway = Math.sin(time / 500) * 4;
    ctx.save(); ctx.translate(sway, 0);
    ctx.fillStyle = '#7f1d3a';
    ctx.beginPath();
    ctx.moveTo(-56, 112); ctx.lineTo(-40, -40); ctx.lineTo(40, -40); ctx.lineTo(56, 112);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-44, 8, 88, 13);
    ctx.strokeStyle = '#7f1d3a'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-40, -26); ctx.lineTo(-84, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -26); ctx.lineTo(84, 40); ctx.stroke();
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(0, -74, 36, 0, Math.PI * 2); ctx.fill();
    // headdress leaves
    for (let i = -4; i <= 4; i++) {
      ctx.strokeStyle = i % 2 ? '#e879c6' : '#2dd4bf';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(i * 8, -104);
      ctx.quadraticCurveTo(i * 17, -150, i * 21, -118 - Math.abs(i) * -4);
      ctx.stroke();
    }
    ctx.fillStyle = '#221536';
    ctx.beginPath(); ctx.arc(-13, -78, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -78, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9d2c7a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -58, 17, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(-24, -62, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -62, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  ratu(ctx, time) {
    // the Queen of the Market: magenta gown, gold crown, folding fan
    const sway = Math.sin(time / 600) * 3;
    ctx.save(); ctx.translate(sway, 0);
    const gown = ctx.createLinearGradient(0, -40, 0, 120);
    gown.addColorStop(0, '#9d2c7a');
    gown.addColorStop(1, '#581c4a');
    ctx.fillStyle = gown;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.quadraticCurveTo(66, 30, 78, 116);
    ctx.quadraticCurveTo(0, 132, -78, 116);
    ctx.quadraticCurveTo(-66, 30, 0, -52);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    for (let i = 0; i < 7; i++) {
      const gx = -54 + i * 18;
      ctx.beginPath(); ctx.arc(gx, 96 - Math.abs(i - 3) * -6, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillRect(-30, -14, 60, 10);
    // fan
    ctx.save();
    ctx.translate(58, -8);
    ctx.rotate(-0.5 + Math.sin(time / 400) * 0.12);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 ? '#fde68a' : '#e879c6';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const a = -Math.PI / 2 + (i - 3) * 0.24;
      ctx.lineTo(Math.cos(a - 0.11) * 72, Math.sin(a - 0.11) * 72);
      ctx.lineTo(Math.cos(a + 0.11) * 72, Math.sin(a + 0.11) * 72);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#9d2c7a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -36); ctx.lineTo(-74, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -36); ctx.lineTo(58, -8); ctx.stroke();
    // head, hair, crown
    ctx.fillStyle = '#1b1035';
    ctx.beginPath(); ctx.arc(0, -84, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(0, -80, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-30, -104);
    ctx.lineTo(-30, -132); ctx.lineTo(-15, -114); ctx.lineTo(0, -140);
    ctx.lineTo(15, -114); ctx.lineTo(30, -132); ctx.lineTo(30, -104);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e879c6';
    ctx.beginPath(); ctx.arc(0, -112, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#221536';
    ctx.beginPath(); ctx.ellipse(-11, -82, 4, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -82, 4, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9d2c7a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -66, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(-20, -68, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -68, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
};
