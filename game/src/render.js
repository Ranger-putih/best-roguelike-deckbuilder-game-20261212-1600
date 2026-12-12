// Every screen of the game, drawn on one canvas: title, the branching
// tent map, combat with hand / energy / intents, reward, shop, rest,
// event, victory and defeat. Clickable things register themselves in
// state.buttons each frame for input.js.

import { W, H, COLORS, RARITY_COLORS, NODE_STYLE, STATUS_INFO } from './config.js';
import { CARDS, RELICS, cardDef, cardText } from './cards.js';
import { intentLabel, intentHint } from './enemies.js';
import { reachableIds } from './mapgen.js';
import { enemyPos, canPlay } from './combat.js';
import { drawBackground, drawPlayer, drawEnemy, roundRect } from './art.js';
import { isMuted } from './audio.js';

const FONT = 'Georgia, "Times New Roman", serif';

export function draw(state, ctx, time) {
  state.buttons = [];
  const boss = state.screen === 'combat' && state.combat?.nodeType === 'boss';
  drawBackground(ctx, time, boss ? 'boss' : 'market');
  switch (state.screen) {
    case 'title': drawTitle(state, ctx, time); break;
    case 'map': drawMap(state, ctx, time); drawTopBar(state, ctx); break;
    case 'combat': drawCombat(state, ctx, time); drawTopBar(state, ctx); break;
    case 'reward': drawReward(state, ctx, time); drawTopBar(state, ctx); break;
    case 'shop': drawShop(state, ctx, time); drawTopBar(state, ctx); break;
    case 'rest': drawRest(state, ctx, time); drawTopBar(state, ctx); break;
    case 'event': drawEvent(state, ctx, time); drawTopBar(state, ctx); break;
    case 'victory': drawEnd(state, ctx, time, true); break;
    case 'defeat': drawEnd(state, ctx, time, false); break;
    default: drawTitle(state, ctx, time);
  }
  if (state.overlay === 'deck') drawDeckOverlay(state, ctx);
  if (state.overlay === 'help') drawHelpOverlay(state, ctx);
}

function button(state, ctx, x, y, w, h, label, action, opts = {}) {
  const hover = inside(state.mouse, x, y, w, h);
  ctx.save();
  ctx.fillStyle = opts.disabled ? 'rgba(60,50,90,0.85)'
    : hover ? (opts.hover || '#b45309') : (opts.fill || 'rgba(34,21,54,0.92)');
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = opts.border || COLORS.amber;
  ctx.lineWidth = hover && !opts.disabled ? 3.5 : 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#8b7fa8' : (opts.color || COLORS.cream);
  ctx.font = `bold ${opts.size || 19}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  if (!opts.disabled) state.buttons.push({ x, y, w, h, action });
  return hover;
}

function inside(mouse, x, y, w, h) {
  return mouse && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.fillStyle = `rgba(23,16,48,${alpha})`;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.restore();
}

function text(ctx, str, x, y, size, color = COLORS.cream, align = 'center', bold = false) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

function wrap(ctx, str, x, y, maxWidth, size, color, lineHeight = null) {
  ctx.save();
  ctx.font = `${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  ctx.fillStyle = color;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * (lineHeight || size * 1.3)));
  ctx.restore();
  return lines.length;
}

// ---------------------------------------------------------------- cards
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const def = cardDef(card);
  const body = {
    attack: COLORS.cardAttack, skill: COLORS.cardSkill,
    power: COLORS.cardPower, curse: COLORS.cardCurse,
  }[def.type];
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  // shadow + body
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x + 4, y + 7, w, h, 14); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, body);
  grad.addColorStop(1, '#171030');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = opts.glow ? '#fde68a' : RARITY_COLORS[def.rarity];
  ctx.lineWidth = opts.glow ? 4.5 : 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  // art window
  const artH = h * 0.40;
  const artGrad = ctx.createLinearGradient(x, y + 34, x, y + 34 + artH);
  artGrad.addColorStop(0, '#2a1a52');
  artGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = artGrad;
  roundRect(ctx, x + 9, y + 36, w - 18, artH, 9); ctx.fill();
  // string lights inside the art window
  ctx.fillStyle = 'rgba(251,191,36,0.9)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + 18 + i * ((w - 36) / 4), y + 48 + Math.sin(i * 1.4) * 5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `${Math.round(h * 0.24)}px serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.icon, x + w / 2, y + 36 + artH / 2 + 4);
  // name
  let nameSize = w > 150 ? 19 : 16;
  ctx.font = `bold ${nameSize}px ${FONT}`;
  const fullName = def.name + (card.upgraded ? ' +' : '');
  while (ctx.measureText(fullName).width > w - 34 && nameSize > 11) {
    nameSize -= 1;
    ctx.font = `bold ${nameSize}px ${FONT}`;
  }
  text(ctx, fullName, x + w / 2 + 8, y + 20, nameSize, COLORS.cream, 'center', true);
  // type + rarity
  const typeLabel = { attack: 'SERANGAN', skill: 'KEAHLIAN', power: 'KEKUATAN', curse: 'KUTUKAN' }[def.type];
  text(ctx, typeLabel, x + w / 2, y + 44 + artH, 12.5, RARITY_COLORS[def.rarity], 'center', true);
  // rules text
  wrap(ctx, cardText(card), x + w / 2, y + 66 + artH, w - 20, w > 150 ? 16.5 : 14.5, '#f3e9d2', 20);
  // cost orb: lamp oil
  const cx = x + 4, cy = y + 4, r = w > 150 ? 21 : 18;
  const orb = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, r + 4);
  orb.addColorStop(0, '#fde68a');
  orb.addColorStop(1, '#b45309');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(def.cost), cx, cy + 1, r + 4, '#451a03', 'center', true);
  if (opts.keyHint) {
    ctx.fillStyle = 'rgba(23,16,48,0.9)';
    roundRect(ctx, x + w - 30, y + h - 28, 24, 22, 6); ctx.fill();
    text(ctx, opts.keyHint, x + w - 18, y + h - 16, 14, COLORS.amberSoft, 'center', true);
  }
  ctx.restore();
}

function pile(ctx, x, y, count, label, faceDown = true) {
  ctx.save();
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = faceDown ? '#31235c' : '#4a3566';
    roundRect(ctx, x + i * 3, y - i * 3, 74, 104, 10); ctx.fill();
    ctx.strokeStyle = COLORS.amber; ctx.lineWidth = 2;
    roundRect(ctx, x + i * 3, y - i * 3, 74, 104, 10); ctx.stroke();
  }
  text(ctx, faceDown ? '🏮' : '▤', x + 40, y + 40, 30);
  text(ctx, String(count), x + 40, y + 76, 24, COLORS.cream, 'center', true);
  text(ctx, label, x + 40, y + 122, 14.5, COLORS.amberSoft, 'center', true);
  ctx.restore();
}

function statusChips(ctx, status, x, y, alignCenter = true) {
  const entries = Object.entries(status || {}).filter(([, v]) => v > 0);
  if (!entries.length) return;
  const widths = entries.map(([k, v]) => 58 + String(v).length * 8);
  const total = widths.reduce((a, b) => a + b + 6, -6);
  let cx = alignCenter ? x - total / 2 : x;
  entries.forEach(([key, value], i) => {
    const info = STATUS_INFO[key];
    ctx.fillStyle = 'rgba(23,16,48,0.92)';
    roundRect(ctx, cx, y, widths[i], 26, 13); ctx.fill();
    ctx.strokeStyle = info.color; ctx.lineWidth = 1.8;
    roundRect(ctx, cx, y, widths[i], 26, 13); ctx.stroke();
    text(ctx, `${info.icon} ${value}`, cx + widths[i] / 2, y + 14, 15, info.color, 'center', true);
    cx += widths[i] + 6;
  });
}

function hpBar(ctx, x, y, w, hp, maxHp, block = 0) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,24,0.85)';
  roundRect(ctx, x, y, w, 24, 12); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, frac > 0.35 ? '#16a34a' : '#dc2626');
  grad.addColorStop(1, frac > 0.35 ? '#4ade80' : '#fb7185');
  ctx.fillStyle = grad;
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 20, 10); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,247,224,0.5)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 24, 12); ctx.stroke();
  text(ctx, `♥ ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 13, 16, '#fff', 'center', true);
  if (block > 0) {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.arc(x - 4, y + 12, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x - 4, y + 12, 17, 0, Math.PI * 2); ctx.stroke();
    text(ctx, String(block), x - 4, y + 13, 16, '#fff', 'center', true);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- top bar
function drawTopBar(state, ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(13,9,32,0.88)';
  ctx.fillRect(0, 0, W, 52);
  ctx.strokeStyle = 'rgba(251,191,36,0.4)';
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(W, 52); ctx.stroke();
  text(ctx, '🏮 Pasar Malam Terlarang', 18, 27, 19, COLORS.amberSoft, 'left', true);
  text(ctx, `♥ ${state.hp}/${state.maxHp}`, 330, 27, 19, '#fda4af', 'left', true);
  text(ctx, `◉ ${state.gold} emas`, 452, 27, 19, COLORS.amber, 'left', true);
  const tent = state.currentNodeId === 'boss' ? 'Tenda Ratu Pasar'
    : state.currentNodeId ? `Tenda ${Number(state.currentNodeId[1]) + 1} dari 9` : 'Gerbang pasar';
  text(ctx, tent, 600, 27, 17, '#c4b5fd', 'left');
  // relics
  state.relics.forEach((id, i) => {
    const x = 800 + i * 40;
    ctx.fillStyle = 'rgba(76,29,149,0.85)';
    ctx.beginPath(); ctx.arc(x, 26, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COLORS.amber; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, 26, 17, 0, Math.PI * 2); ctx.stroke();
    text(ctx, RELICS[id].icon, x, 27, 17);
    if (inside(state.mouse, x - 17, 9, 34, 34)) {
      panel(ctx, x - 110, 58, 220, 58, 0.95);
      text(ctx, RELICS[id].name, x, 76, 15, COLORS.amberSoft, 'center', true);
      wrap(ctx, RELICS[id].text, x, 96, 204, 13, COLORS.cream, 16);
    }
  });
  button(state, ctx, 1096, 8, 82, 36, `Dek ${state.deck.length}`, 'deck', { size: 15 });
  button(state, ctx, 1186, 8, 82, 36, isMuted() ? 'Suara ✕' : 'Suara ♪', 'mute', { size: 15 });
  ctx.restore();
}

// ---------------------------------------------------------------- title
function drawTitle(state, ctx, time) {
  drawPlayer(ctx, 250, 380, time, false);
  // a few ghosts peeking from the tents
  drawEnemy(ctx, { id: 'kucing', tier: 'normal', uid: 91, flash: 0 }, 1030, 400, time);
  drawEnemy(ctx, { id: 'kunang', tier: 'normal', uid: 92, flash: 0 }, 900, 300, time);
  text(ctx, 'PASAR MALAM', W / 2, 128, 74, COLORS.amberSoft, 'center', true);
  text(ctx, 'TERLARANG', W / 2, 196, 74, COLORS.magenta, 'center', true);
  text(ctx, 'Deckbuilder roguelike — jaga lenteramu, bangun dekmu, hadapi Ratu Pasar', W / 2, 248, 21, COLORS.cream);
  panel(ctx, 390, 282, 500, 168);
  const lines = [
    '🪔 Minyak lampu = energi tiap giliran',
    '🃏 Klik kartu (atau tombol 1–9) untuk memainkannya',
    '⚔ Musuh menunjukkan niatnya — blokir atau bunuh dulu',
    '⛺ Pilih jalan di peta tenda: lawan, toko, istirahat, elite',
    '♛ Tenda terakhir: Ratu Pasar. Menang = run selesai',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 312 + i * 30, 18.5, '#f3e9d2'));
  button(state, ctx, 490, 478, 300, 62, '🏮  MULAI RUN BARU', 'new', { size: 23, fill: '#7f1d3a', hover: '#9d2c7a' });
  if (state.hasSave) {
    button(state, ctx, 490, 556, 300, 52, 'Lanjutkan run semalam', 'continue', { size: 19 });
  }
  text(ctx, 'Enter = mulai · D = lihat dek · H = bantuan · M = suara', W / 2, 656, 16, '#a78bfa');
}

// ---------------------------------------------------------------- map
export function mapNodePos(node) {
  // The market runs left to right: gate tents on the left, the Queen's
  // tent at the far right end of the row of stalls.
  const x = 128 + node.row * 124;
  const y = node.cols === 1
    ? 392
    : 392 + (node.col - (node.cols - 1) / 2) * 132 + node.jitter * 16;
  return { x, y };
}

function drawMap(state, ctx, time) {
  text(ctx, 'PETA TENDA — pilih jalanmu ke Ratu Pasar ♛', W / 2, 82, 27, COLORS.amberSoft, 'center', true);
  if (state.message) text(ctx, state.message, W / 2, 112, 17, COLORS.teal);
  const reachable = reachableIds(state.map, state.currentNodeId);
  // edges
  for (const row of state.map) {
    for (const node of row) {
      const from = mapNodePos(node);
      for (const nextId of node.next) {
        const target = state.map.flat().find((n) => n.id === nextId);
        const to = mapNodePos(target);
        const active = node.id === state.currentNodeId && reachable.includes(nextId);
        ctx.strokeStyle = active ? 'rgba(251,191,36,0.95)' : 'rgba(167,139,250,0.4)';
        ctx.lineWidth = active ? 4 : 2.5;
        ctx.setLineDash(active ? [] : [7, 7]);
        ctx.beginPath();
        ctx.moveTo(from.x + 24, from.y);
        ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2, to.x - 24, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  // nodes
  for (const row of state.map) {
    for (const node of row) {
      const { x, y } = mapNodePos(node);
      const style = NODE_STYLE[node.type];
      const isReachable = reachable.includes(node.id);
      const isCurrent = node.id === state.currentNodeId;
      const r = node.type === 'boss' ? 40 : 29;
      if (isReachable) {
        const pulse = 6 + Math.sin(time / 260) * 4;
        ctx.fillStyle = 'rgba(251,191,36,0.3)';
        ctx.beginPath(); ctx.arc(x, y, r + pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = node.visited ? '#2c1e47' : 'rgba(23,16,48,0.95)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isCurrent ? '#fff' : style.color;
      ctx.lineWidth = isReachable || isCurrent ? 4 : 2.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      text(ctx, node.visited && !isCurrent ? '✓' : style.icon, x, y + 1, node.type === 'boss' ? 34 : 25,
        node.visited && !isCurrent ? '#8b7fa8' : style.color, 'center', true);
      text(ctx, style.label, x, y + r + 15, 14.5,
        isReachable ? COLORS.amberSoft : '#b8a8d9', 'center', isReachable);
      if (isReachable) {
        state.buttons.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, action: `node:${node.id}` });
      }
    }
  }
  // legend
  panel(ctx, 16, 62, 186, 176, 0.85);
  text(ctx, 'Legenda tenda', 109, 86, 16, COLORS.amberSoft, 'center', true);
  Object.values(NODE_STYLE).forEach((style, i) => {
    text(ctx, style.icon, 42, 114 + i * 22, 17, style.color, 'center', true);
    text(ctx, style.label, 64, 114 + i * 22, 15.5, COLORS.cream, 'left');
  });
  text(ctx, 'Klik tenda yang menyala untuk berjalan ke kanan, menuju Ratu Pasar.', 760, 700, 16, '#a78bfa');
}

// ---------------------------------------------------------------- combat
function drawCombat(state, ctx, time) {
  const c = state.combat;
  if (!c) return;
  // combat log
  panel(ctx, 16, 64, 316, 128, 0.78);
  c.log.slice(-5).forEach((line, i) => {
    text(ctx, line, 30, 88 + i * 22, 14.5, i === c.log.slice(-5).length - 1 ? COLORS.cream : '#b8a8d9', 'left');
  });
  text(ctx, `Giliran ${c.turn}`, 640, 84, 20, '#c4b5fd', 'center', true);

  // player
  const flash = performance.now() - state.playerFlash < 160;
  drawPlayer(ctx, 300, 332, time, flash);
  text(ctx, 'Penjaga Lentera', 300, 462, 17, COLORS.teal, 'center', true);
  hpBar(ctx, 196, 474, 208, state.hp, state.maxHp, c.block);
  statusChips(ctx, c.status, 300, 428);

  // enemies with intent badges
  for (const enemy of c.enemies) {
    const pos = enemyPos(state, enemy);
    if (enemy.hp <= 0) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.filter = 'grayscale(1)';
      drawEnemy(ctx, enemy, pos.x, pos.y + 30, time);
      ctx.restore();
      text(ctx, 'buyar…', pos.x, pos.y + 60, 17, '#8b7fa8');
      continue;
    }
    const shakeAge = performance.now() - enemy.shake;
    const shakeX = shakeAge < 300 ? Math.sin(shakeAge / 22) * 7 * (1 - shakeAge / 300) : 0;
    if (enemy.uid === c.selectedUid) {
      ctx.strokeStyle = 'rgba(251,191,36,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 118, 92, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, '▼ TARGET', pos.x, pos.y - (enemy.tier === 'boss' ? 262 : enemy.tier === 'elite' ? 234 : 202), 15, COLORS.amber, 'center', true);
    }
    drawEnemy(ctx, enemy, pos.x + shakeX, pos.y, time);
    // intent badge — what this enemy will do on its turn
    const label = intentLabel(enemy.intent);
    ctx.font = `bold 21px ${FONT}`;
    const bw = ctx.measureText(label).width + 34;
    const bx = pos.x - bw / 2, by = pos.y - (enemy.tier === 'boss' ? 252 : enemy.tier === 'elite' ? 214 : 182);
    ctx.fillStyle = enemy.intent.kind === 'attack' ? 'rgba(127,29,58,0.95)' : 'rgba(23,16,48,0.95)';
    roundRect(ctx, bx, by, bw, 40, 20); ctx.fill();
    ctx.strokeStyle = enemy.intent.kind === 'attack' ? '#fb7185' : COLORS.amber;
    ctx.lineWidth = 2.5;
    roundRect(ctx, bx, by, bw, 40, 20); ctx.stroke();
    text(ctx, label, pos.x, by + 21, 21, '#fff', 'center', true);
    ctx.font = `bold 18px ${FONT}`;
    const nameW = ctx.measureText(enemy.name).width + 26;
    ctx.fillStyle = 'rgba(13,9,32,0.82)';
    roundRect(ctx, pos.x - nameW / 2, pos.y + 122, nameW, 28, 14); ctx.fill();
    text(ctx, enemy.name, pos.x, pos.y + 137, 18, enemy.hue, 'center', true);
    hpBar(ctx, pos.x - 86, pos.y + 154, 172, enemy.hp, enemy.maxHp, enemy.block);
    statusChips(ctx, enemy.status, pos.x, pos.y + 96);
    state.buttons.push({ x: pos.x - 84, y: pos.y - 140, w: 168, h: 260, action: `enemy:${enemy.uid}` });
    if (inside(state.mouse, pos.x - 84, pos.y - 140, 168, 260)) {
      panel(ctx, pos.x - 150, 64, 300, 46, 0.95);
      wrap(ctx, `${enemy.name}: ${intentHint(enemy.intent)}`, pos.x, 88, 284, 15, COLORS.cream, 18);
    }
  }

  // energy orb: lamp oil
  const ex = 92, ey = 612;
  const orb = ctx.createRadialGradient(ex - 14, ey - 16, 8, ex, ey, 62);
  orb.addColorStop(0, '#fde68a');
  orb.addColorStop(0.6, '#f59e0b');
  orb.addColorStop(1, '#92400e');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(ex, ey, 56, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ex, ey, 56, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '🪔', ex, ey - 26, 26);
  text(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey + 8, 34, '#451a03', 'center', true);
  text(ctx, 'MINYAK', ex, ey + 36, 14, '#451a03', 'center', true);

  // deck / discard / exhaust piles
  pile(ctx, 168, 566, c.drawPile.length, 'DEK');
  state.buttons.push({ x: 168, y: 566, w: 84, h: 110, action: 'deck' });
  pile(ctx, 1046, 566, c.discard.length, 'BUANGAN', false);
  if (c.exhausted.length) {
    text(ctx, `habis pakai: ${c.exhausted.length}`, 1086, 548, 14, '#8b7fa8');
  }

  // hand of cards, fanned
  const hand = c.hand;
  const cardW = 150, cardH = 208;
  const step = hand.length <= 5 ? 154 : Math.min(154, 740 / hand.length);
  const totalW = step * (hand.length - 1) + cardW;
  const startX = 640 - totalW / 2;
  hand.forEach((card, i) => {
    const x = startX + i * step;
    const hover = inside(state.mouse, x, 506, cardW, cardH)
      && !hand.slice(i + 1).some((_, j) => inside(state.mouse, startX + (i + 1 + j) * step, 506, step, cardH));
    const y = hover ? 466 : 506;
    const playable = canPlay(state, card);
    drawCard(ctx, card, x, y, cardW, cardH, {
      dim: !playable, glow: hover && playable, keyHint: String(i + 1),
    });
    state.buttons.push({ x, y: 506, w: step, h: cardH, action: `play:${i}` });
  });

  // end turn
  button(state, ctx, 1064, 452, 188, 62, 'AKHIRI GILIRAN ⏎', 'end',
    { size: 19, fill: '#134e4a', hover: '#0f766e', disabled: Boolean(c.over) });
  text(ctx, 'Klik musuh = ganti target', 1158, 534, 14.5, '#a78bfa');

  // floating combat numbers
  const now = performance.now();
  c.floaters = c.floaters.filter((f) => now - f.born < 1100);
  for (const f of c.floaters) {
    const age = (now - f.born) / 1100;
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    text(ctx, f.text, f.x, f.y - age * 64, 30, f.color, 'center', true);
    ctx.restore();
  }

  if (c.over) {
    ctx.fillStyle = 'rgba(10,6,24,0.45)';
    ctx.fillRect(0, 52, W, H - 52);
    text(ctx, c.over === 'win' ? '✦ TENDA BERSIH! ✦' : 'Lenteramu padam…',
      W / 2, 330, 52, c.over === 'win' ? COLORS.amberSoft : '#fda4af', 'center', true);
  }
}

// ---------------------------------------------------------------- reward
function drawReward(state, ctx, time) {
  const r = state.reward;
  panel(ctx, 190, 96, 900, 560);
  text(ctx, '✦ HADIAH TENDA ✦', W / 2, 148, 38, COLORS.amberSoft, 'center', true);
  text(ctx, `Kamu memungut ◉ ${r.gold} emas dari lantai tenda.`, W / 2, 192, 20, COLORS.amber);
  if (r.relic) {
    text(ctx, `Relik elite: ${RELICS[r.relic].icon} ${RELICS[r.relic].name} — ${RELICS[r.relic].text}`,
      W / 2, 226, 18, COLORS.magenta);
  }
  text(ctx, 'Pilih 1 kartu untuk masuk ke dekmu:', W / 2, 262, 20, COLORS.cream);
  r.choices.forEach((id, i) => {
    const x = 300 + i * 240;
    const hover = inside(state.mouse, x, 292, 196, 268);
    drawCard(ctx, { id, upgraded: false }, x, hover ? 278 : 292, 196, 268, { glow: hover });
    state.buttons.push({ x, y: 292, w: 196, h: 268, action: `reward:${id}` });
  });
  button(state, ctx, 540, 588, 200, 48, 'Lewati kartu', 'skip', { size: 17 });
  drawPlayer(ctx, 130, 430, time, false);
}

// ---------------------------------------------------------------- shop
function drawShop(state, ctx, time) {
  const shop = state.shop;
  text(ctx, '◉ TOKO TENDA TENGAH MALAM ◉', W / 2, 92, 34, COLORS.amberSoft, 'center', true);
  text(ctx, '“Silakan, silakan… emasmu, kartuku.”', W / 2, 128, 18, '#c4b5fd');
  if (state.message) text(ctx, state.message, W / 2, 156, 17, COLORS.teal);
  if (shop.removing) {
    text(ctx, `Pilih kartu untuk dibakar (${shop.removePrice} emas):`, W / 2, 186, 20, COLORS.cream);
    drawDeckGrid(state, ctx, 216, (i) => `remove:${i}`);
    button(state, ctx, 540, 640, 200, 48, 'Batal', 'cancelRemove', { size: 17 });
    return;
  }
  shop.cards.forEach((item, i) => {
    const x = 210 + i * 250;
    const hover = inside(state.mouse, x, 190, 200, 274);
    drawCard(ctx, { id: item.id, upgraded: false }, x, hover && !item.sold ? 176 : 190, 200, 274,
      { dim: item.sold || state.gold < item.price, glow: hover && !item.sold });
    if (item.sold) text(ctx, 'TERJUAL', x + 100, 320, 26, '#fda4af', 'center', true);
    else {
      button(state, ctx, x + 25, 476, 150, 44, `◉ ${item.price} emas`, `shopcard:${i}`,
        { size: 18, disabled: state.gold < item.price });
    }
  });
  // relic + card removal service
  panel(ctx, 210, 544, 420, 118);
  if (shop.relic && !shop.relic.sold) {
    text(ctx, `${RELICS[shop.relic.id].icon} ${RELICS[shop.relic.id].name}`, 420, 574, 20, COLORS.magenta, 'center', true);
    wrap(ctx, RELICS[shop.relic.id].text, 420, 600, 390, 15.5, COLORS.cream, 19);
    button(state, ctx, 345, 618, 150, 38, `◉ ${shop.relic.price}`, 'shoprelic',
      { size: 17, disabled: state.gold < shop.relic.price });
  } else {
    text(ctx, shop.relic ? 'Relik sudah terjual.' : 'Tidak ada relik malam ini.', 420, 600, 17, '#8b7fa8');
  }
  panel(ctx, 660, 544, 420, 118);
  text(ctx, '🔥 Tungku Pembakar Kartu', 870, 574, 20, '#fb923c', 'center', true);
  text(ctx, 'Buang 1 kartu dari dekmu selamanya.', 870, 600, 15.5, COLORS.cream);
  button(state, ctx, 795, 618, 150, 38, `◉ ${shop.removePrice}`, 'shopremove',
    { size: 17, disabled: shop.removed || state.gold < shop.removePrice });
  button(state, ctx, 1052, 190, 190, 56, 'Keluar toko →', 'leave', { size: 19, fill: '#134e4a', hover: '#0f766e' });
  drawEnemy(ctx, { id: 'juragan', tier: 'normal', uid: 93, flash: 0 }, 1146, 380, time);
}

// ---------------------------------------------------------------- rest / event
function drawRest(state, ctx, time) {
  text(ctx, '☾ TENDA ISTIRAHAT ☾', W / 2, 104, 36, '#86efac', 'center', true);
  drawPlayer(ctx, 250, 400, time, false);
  if (state.restMode === 'upgrade') {
    text(ctx, 'Pilih kartu untuk diasah di batu api:', W / 2, 160, 21, COLORS.cream);
    drawDeckGrid(state, ctx, 196, (i) => `upgrade:${i}`,
      (card) => !card.upgraded && CARDS[card.id].type !== 'curse');
    button(state, ctx, 540, 640, 200, 48, 'Batal', 'cancelRest', { size: 17 });
    return;
  }
  panel(ctx, 400, 190, 480, 360);
  text(ctx, 'Api unggun kecil, teh hangat, dan', W / 2, 238, 19, COLORS.cream);
  text(ctx, 'tidak ada hantu yang berani mendekat.', W / 2, 266, 19, COLORS.cream);
  button(state, ctx, 470, 310, 340, 64, `☾ Tidur — sembuh ${Math.floor(state.maxHp * 0.3)} HP`, 'heal',
    { size: 20, fill: '#14532d', hover: '#166534' });
  button(state, ctx, 470, 396, 340, 64, '✦ Asah kartu — upgrade 1 kartu', 'upgradeMode',
    { size: 20, fill: '#4c1d95', hover: '#6d28d9' });
  text(ctx, `HP sekarang: ${state.hp}/${state.maxHp}`, W / 2, 508, 17, '#fda4af');
}

function drawEvent(state, ctx, time) {
  const ev = state.event;
  panel(ctx, 290, 120, 700, 500);
  text(ctx, '? KEJADIAN ANEH ?', W / 2, 168, 20, COLORS.blue, 'center', true);
  text(ctx, ev.title, W / 2, 210, 34, COLORS.amberSoft, 'center', true);
  wrap(ctx, ev.text, W / 2, 262, 620, 20, COLORS.cream, 27);
  if (ev.result) {
    wrap(ctx, ev.result, W / 2, 380, 620, 21, COLORS.teal, 28);
    button(state, ctx, 500, 500, 280, 58, 'Lanjut berjalan →', 'leave',
      { size: 20, fill: '#134e4a', hover: '#0f766e' });
  } else {
    ev.choices.forEach((choice, i) => {
      button(state, ctx, 390, 330 + i * 76, 500, 60, choice.label, `event:${i}`, { size: 18 });
    });
  }
  drawEnemy(ctx, { id: 'kunang', tier: 'normal', uid: 94, flash: 0 }, 170, 330, time);
  drawEnemy(ctx, { id: 'kucing', tier: 'normal', uid: 95, flash: 0 }, 1110, 430, time);
}

// ---------------------------------------------------------------- deck grid / overlays / end
function drawDeckGrid(state, ctx, topY, actionFor, enabledFor = () => true) {
  const cols = 8;
  const cardW = 138, cardH = 190;
  const stepX = 150, stepY = 202;
  const startX = W / 2 - ((cols - 1) * stepX + cardW) / 2;
  state.deck.forEach((card, i) => {
    const x = startX + (i % cols) * stepX;
    const y = topY + Math.floor(i / cols) * stepY;
    if (y + cardH > H - 70) return;
    const enabled = enabledFor(card);
    const hover = enabled && inside(state.mouse, x, y, cardW, cardH);
    drawCard(ctx, card, x, hover ? y - 8 : y, cardW, cardH, { dim: !enabled, glow: hover });
    if (enabled) state.buttons.push({ x, y, w: cardW, h: cardH, action: actionFor(i) });
  });
}

function drawDeckOverlay(state, ctx) {
  ctx.fillStyle = 'rgba(8,5,20,0.88)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `DEKMU — ${state.deck.length} kartu`, W / 2, 48, 30, COLORS.amberSoft, 'center', true);
  if (state.combat) {
    const c = state.combat;
    text(ctx, `Di tangan ${c.hand.length} · tumpukan dek ${c.drawPile.length} · buangan ${c.discard.length} · habis pakai ${c.exhausted.length}`,
      W / 2, 82, 17, '#c4b5fd');
  }
  drawDeckGrid(state, ctx, 108, () => 'noop');
  button(state, ctx, 540, 648, 200, 50, 'Tutup (D)', 'closeOverlay', { size: 18 });
}

function drawHelpOverlay(state, ctx) {
  ctx.fillStyle = 'rgba(8,5,20,0.9)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 330, 110, 620, 500);
  text(ctx, 'CARA BERMAIN', W / 2, 160, 32, COLORS.amberSoft, 'center', true);
  const lines = [
    'Klik kartu / tombol 1–9 — mainkan kartu dari tangan',
    'Klik musuh — jadikan target serangan',
    'E / Enter — akhiri giliran (musuh lalu bergerak)',
    'D — lihat dek · H — bantuan · M — suara',
    '',
    '🪔 Minyak = energi. Kartu berbiaya minyak di pojoknya.',
    '⚔ Lencana di atas musuh = niatnya giliran ini.',
    '⛨ Blok menyerap serangan, hilang di awal giliranmu.',
    '♨ Terbakar & ☣ Beracun melukai tiap giliran.',
    '↓ Lemah: serangan -25% · ◇ Rentang: kena +50%',
    '↑ Kuat: serangan +1 per tumpukan.',
    '',
    'Lewati 8 baris tenda, bangun dekmu dari hadiah,',
    'lalu kalahkan Ratu Pasar di tenda terakhir.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 208 + i * 29, 18.5, COLORS.cream));
  button(state, ctx, 540, 640, 200, 50, 'Tutup (H)', 'closeOverlay', { size: 18 });
}

function drawEnd(state, ctx, time, won) {
  if (won) {
    drawPlayer(ctx, 430, 400, time, false);
    drawEnemy(ctx, { id: 'kucing', tier: 'normal', uid: 96, flash: 0 }, 820, 420, time);
    text(ctx, '♛ RATU PASAR TUMBANG ♛', W / 2, 140, 52, COLORS.amberSoft, 'center', true);
    wrap(ctx, 'Gerbang pasar terbuka ke fajar. Lenteramu masih menyala, dan pasar malam akhirnya boleh tutup.',
      W / 2, 206, 760, 21, COLORS.cream, 29);
  } else {
    text(ctx, 'LENTERAMU PADAM', W / 2, 150, 52, '#fda4af', 'center', true);
    wrap(ctx, 'Pasar malam menelan satu penjaga lagi. Tapi tenda-tendanya akan menunggu run berikutnya…',
      W / 2, 216, 760, 21, COLORS.cream, 29);
  }
  panel(ctx, 440, 268, 400, 196);
  const rows = [
    ['Tenda dilewati', `${state.stats.tents} / 9`],
    ['Hantu dibuyarkan', String(state.stats.kills)],
    ['Kartu dimainkan', String(state.stats.cardsPlayed)],
    ['Kartu di dek', String(state.deck.length)],
    ['Relik terkumpul', String(state.relics.length)],
    ['Emas tersisa', String(state.gold)],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 480, 300 + i * 28, 18, '#c4b5fd', 'left');
    text(ctx, value, 800, 300 + i * 28, 18, COLORS.cream, 'right', true);
  });
  button(state, ctx, 490, 510, 300, 62, '🏮 RUN BARU LAGI', 'new',
    { size: 22, fill: '#7f1d3a', hover: '#9d2c7a' });
  text(ctx, 'Enter = run baru', W / 2, 612, 16, '#a78bfa');
}
