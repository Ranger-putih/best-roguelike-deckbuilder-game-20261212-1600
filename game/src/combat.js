// Turn-based combat: draw a hand, spend lamp oil (energy), read enemy
// intents, block what you cannot kill. Statuses tick, the discard pile
// reshuffles into the deck, and exhausted cards leave the fight.

import { PLAYER } from './config.js';
import { cardDef, cardFx, makeCard } from './cards.js';
import { spawnEnemy, rollIntent, encounterFor } from './enemies.js';
import { playSound } from './audio.js';

export function startCombat(state, nodeType, row) {
  const rng = state.rng;
  const ids = encounterFor(rng, nodeType, row);
  const combat = {
    nodeType, row, turn: 0,
    enemies: ids.map((id) => spawnEnemy(rng, id, row)),
    drawPile: rng.shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: PLAYER.energy,
    block: 0, status: {}, selectedUid: null,
    log: [], floaters: [], over: null, cardsPlayed: 0,
  };
  state.combat = combat;
  combat.selectedUid = combat.enemies[0]?.uid ?? null;
  if (state.relics.includes('sumbu')) combat.block += 6;
  if (state.relics.includes('genta')) combat.status.strong = 1;
  log(state, nodeType === 'boss'
    ? 'Ratu Pasar menutup gerbang tenda di belakangmu!'
    : 'Hantu pasar menghadang jalanmu!');
  beginPlayerTurn(state, true);
  return combat;
}

export function log(state, text) {
  const c = state.combat;
  if (!c) return;
  c.log.push(text);
  if (c.log.length > 6) c.log.shift();
}

export function floater(state, x, y, text, color) {
  state.combat?.floaters.push({ x, y, text, color, born: performance.now() });
}

export function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  c.energy = c.maxEnergy
    + (first && state.relics.includes('minyakWangi') ? 1 : 0);
  tickStatuses(state, 'player');
  if (checkEnd(state)) return;
  const drawCount = PLAYER.draw + (first && state.relics.includes('cermin') ? 1 : 0);
  drawCards(state, drawCount);
  log(state, `— Giliran ${c.turn}: ambil ${drawCount} kartu, minyak ${c.energy} —`);
}

export function drawCards(state, count) {
  const c = state.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
      log(state, 'Buangan dikocok kembali jadi dek.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function canPlay(state, card) {
  const c = state.combat;
  if (!c || c.over) return false;
  const fx = cardFx(card);
  return !fx.unplayable && cardDef(card).cost <= c.energy;
}

export function selectedEnemy(state) {
  const c = state.combat;
  return c.enemies.find((e) => e.uid === c.selectedUid && e.hp > 0)
    || c.enemies.find((e) => e.hp > 0)
    || null;
}

export function playCard(state, handIndex) {
  const c = state.combat;
  const card = c.hand[handIndex];
  if (!card || !canPlay(state, card)) {
    playSound('deny');
    return false;
  }
  const def = cardDef(card);
  const fx = cardFx(card);
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  c.cardsPlayed++;
  state.stats.cardsPlayed++;
  log(state, `Kamu memainkan ${def.name}${card.upgraded ? '+' : ''}.`);
  playSound(def.type === 'attack' ? 'hit' : def.type === 'power' ? 'power' : 'card');

  const targets = fx.aoe
    ? c.enemies.filter((e) => e.hp > 0)
    : [selectedEnemy(state)].filter(Boolean);

  if (fx.dmg) {
    for (const target of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        if (target.hp > 0) damageEnemy(state, target, attackDamage(c.status, target, fx.dmg));
      }
    }
  }
  for (const target of targets) {
    if (target.hp <= 0) continue;
    if (fx.burn) addStatus(target, 'burn', fx.burn);
    if (fx.poison) addStatus(target, 'poison', fx.poison);
    if (fx.weak) addStatus(target, 'weak', fx.weak);
    if (fx.vulnerable) addStatus(target, 'vulnerable', fx.vulnerable);
  }
  if (fx.block) {
    c.block += fx.block;
    floater(state, 300, 330, `⛨ +${fx.block}`, '#60a5fa');
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healPlayer(state, fx.heal);
  if (fx.strong) addStatus({ status: c.status }, 'strong', fx.strong);
  if (fx.redraw) {
    c.discard.push(...c.hand);
    c.hand = [];
    drawCards(state, fx.redraw);
  }
  if (fx.draw) drawCards(state, fx.draw);

  if (fx.exhaust) c.exhausted.push(card);
  else c.discard.push(card);

  const alive = c.enemies.filter((e) => e.hp > 0);
  if (alive.length && !alive.some((e) => e.uid === c.selectedUid)) {
    c.selectedUid = alive[0].uid;
  }
  checkEnd(state);
  return true;
}

export function attackDamage(attackerStatus, target, base) {
  let dmg = base + (attackerStatus.strong || 0);
  if (attackerStatus.weak) dmg = Math.floor(dmg * 0.75);
  if (target.status?.vulnerable) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function damageEnemy(state, enemy, amount) {
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = performance.now();
  enemy.shake = performance.now();
  const pos = enemyPos(state, enemy);
  floater(state, pos.x, pos.y - 110, dealt > 0 ? `-${dealt}` : '⛨', dealt > 0 ? '#fb7185' : '#93c5fd');
  if (enemy.hp <= 0) {
    state.stats.kills++;
    log(state, `${enemy.name} buyar jadi asap lampu!`);
    playSound('kill');
  }
  return dealt;
}

export function damagePlayer(state, amount, source = null) {
  const c = state.combat;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  state.hp -= dealt;
  state.playerFlash = performance.now();
  floater(state, 300, 300, dealt > 0 ? `-${dealt}` : '⛨', dealt > 0 ? '#f87171' : '#93c5fd');
  if (dealt > 0) playSound('hurt');
  if (source && state.relics.includes('duri') && source.hp > 0 && amount > 0) {
    damageEnemy(state, source, 3);
  }
  return dealt;
}

export function healPlayer(state, amount) {
  const before = state.hp;
  state.hp = Math.min(state.maxHp, state.hp + amount);
  if (state.hp > before) floater(state, 300, 270, `+${state.hp - before} HP`, '#4ade80');
}

function addStatus(holder, key, amount) {
  holder.status[key] = (holder.status[key] || 0) + amount;
}

function tickStatuses(state, who) {
  const c = state.combat;
  if (who === 'player') {
    if (c.status.burn) {
      state.hp -= c.status.burn;
      floater(state, 300, 300, `♨ -${c.status.burn}`, '#fb923c');
      log(state, `Api membakar kamu ${c.status.burn}.`);
    }
    if (c.status.poison) {
      state.hp -= c.status.poison;
      floater(state, 300, 330, `☣ -${c.status.poison}`, '#4ade80');
      c.status.poison--;
      if (!c.status.poison) delete c.status.poison;
    }
    return;
  }
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.status.burn) {
      enemy.hp -= enemy.status.burn;
      const pos = enemyPos(state, enemy);
      floater(state, pos.x, pos.y - 110, `♨ -${enemy.status.burn}`, '#fb923c');
      if (enemy.hp <= 0) { state.stats.kills++; log(state, `${enemy.name} terbakar habis!`); }
    }
    if (enemy.status.poison && enemy.hp > 0) {
      enemy.hp -= enemy.status.poison;
      const pos = enemyPos(state, enemy);
      floater(state, pos.x, pos.y - 140, `☣ -${enemy.status.poison}`, '#4ade80');
      enemy.status.poison--;
      if (!enemy.status.poison) delete enemy.status.poison;
      if (enemy.hp <= 0) { state.stats.kills++; log(state, `${enemy.name} tumbang kena racun!`); }
    }
  }
}

function decayStatuses(status) {
  for (const key of ['weak', 'vulnerable']) {
    if (status[key]) {
      status[key]--;
      if (!status[key]) delete status[key];
    }
  }
}

export function endPlayerTurn(state) {
  const c = state.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  decayStatuses(c.status);
  playSound('turn');
  enemyTurn(state);
}

export function enemyTurn(state) {
  const c = state.combat;
  tickStatuses(state, 'enemies');
  if (checkEnd(state)) return;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    const move = enemy.intent;
    log(state, `${enemy.name}: ${moveLabel(move)}.`);
    if (move.kind === 'attack') {
      for (let h = 0; h < (move.hits || 1); h++) {
        const dmg = attackDamage(enemy.status, { status: c.status }, move.dmg);
        damagePlayer(state, dmg, enemy);
        if (state.hp <= 0) break;
      }
    } else if (move.kind === 'guard') {
      enemy.block += move.block;
    } else if (move.kind === 'curse') {
      c.discard.push(makeCard('karcis'));
      log(state, 'Karcis Sobek masuk ke buanganmu!');
    } else if (move.kind === 'strength') {
      addStatus(enemy, 'strong', move.amount);
    } else if (move.kind === 'weak') {
      addStatus({ status: c.status }, 'weak', move.amount);
    } else if (move.kind === 'burn') {
      addStatus({ status: c.status }, 'burn', move.amount);
    } else if (move.kind === 'summon' && c.enemies.filter((e) => e.hp > 0).length < 3) {
      const friend = spawnEnemy(state.rng, 'kunang', c.row);
      c.enemies.push(friend);
      log(state, 'Kunang-Kunang Liar datang membantu Ratu!');
    }
    decayStatuses(enemy.status);
    rollIntent(state.rng, enemy);
    if (checkEnd(state)) return;
  }
  beginPlayerTurn(state);
}

function moveLabel(move) {
  return {
    attack: `menyerang ${move.dmg}${move.hits > 1 ? `×${move.hits}` : ''}`,
    guard: `bertahan ${move.block}`,
    curse: 'mengutuk',
    strength: `menguat +${move.amount}`,
    weak: 'melemahkanmu',
    burn: 'membakarmu',
    summon: 'memanggil teman',
  }[move.kind] || move.kind;
}

export function checkEnd(state) {
  const c = state.combat;
  if (!c || c.over) return Boolean(c?.over);
  if (state.hp <= 0) {
    state.hp = 0;
    c.over = 'lose';
    log(state, 'Lenteramu padam di tengah pasar…');
    playSound('lose');
    return true;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = 'win';
    log(state, 'Tenda ini bersih. Jalan ke depan terbuka!');
    playSound('win');
    return true;
  }
  return false;
}

// Screen position of an enemy, shared by render and floating numbers.
export function enemyPos(state, enemy) {
  const alive = state.combat.enemies;
  const index = alive.indexOf(enemy);
  const count = alive.length;
  const spacing = count === 1 ? 0 : count === 2 ? 250 : 215;
  const centerX = count === 1 ? 880 : 850;
  return { x: centerX + (index - (count - 1) / 2) * spacing, y: 332 };
}

export function combatGold(state) {
  const c = state.combat;
  let gold = c.nodeType === 'boss' ? 0
    : c.nodeType === 'elite' ? state.rng.int(55, 80)
    : state.rng.int(18, 34) + c.row * 2;
  if (state.relics.includes('kantong')) gold = Math.floor(gold * 1.5);
  return gold;
}
