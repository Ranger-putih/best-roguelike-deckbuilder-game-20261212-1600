// Market ghosts and their telegraphed intents. Every enemy always shows
// what it will do next — attack for X, guard, curse, strengthen or call
// a friend — so the player can plan the hand around it.

export const ENEMIES = {
  karcis: {
    name: 'Penjaga Karcis', hp: [26, 32], tier: 'normal', hue: '#60a5fa',
    moves: [
      { kind: 'attack', dmg: 7, weight: 3 },
      { kind: 'curse', weight: 1 },
      { kind: 'guard', block: 8, weight: 1 },
    ],
  },
  boneka: {
    name: 'Boneka Kayu', hp: [34, 42], tier: 'normal', hue: '#fbbf24',
    moves: [
      { kind: 'attack', dmg: 9, weight: 3 },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2 },
      { kind: 'strength', amount: 2, weight: 1 },
    ],
  },
  gerobak: {
    name: 'Gerobak Hidup', hp: [36, 44], tier: 'normal', hue: '#4ade80',
    moves: [
      { kind: 'attack', dmg: 8, weight: 2 },
      { kind: 'guard', block: 12, weight: 2 },
      { kind: 'attack', dmg: 12, weight: 1 },
    ],
  },
  kucing: {
    name: 'Kucing Pasar', hp: [24, 30], tier: 'normal', hue: '#e879c6',
    moves: [
      { kind: 'attack', dmg: 4, hits: 3, weight: 2 },
      { kind: 'attack', dmg: 8, weight: 2 },
      { kind: 'weak', amount: 2, weight: 1 },
    ],
  },
  kunang: {
    name: 'Kunang-Kunang Liar', hp: [18, 24], tier: 'normal', hue: '#fde68a',
    moves: [
      { kind: 'attack', dmg: 6, weight: 3 },
      { kind: 'burn', amount: 2, weight: 1 },
    ],
  },
  juragan: {
    name: 'Juragan Bayangan', hp: [68, 78], tier: 'elite', hue: '#a78bfa',
    moves: [
      { kind: 'attack', dmg: 12, weight: 3 },
      { kind: 'attack', dmg: 7, hits: 2, weight: 2 },
      { kind: 'strength', amount: 3, weight: 1 },
      { kind: 'weak', amount: 2, weight: 1 },
    ],
  },
  ondel: {
    name: 'Ondel-Ondel Raksasa', hp: [82, 94], tier: 'elite', hue: '#fb7185',
    moves: [
      { kind: 'attack', dmg: 14, weight: 2 },
      { kind: 'guard', block: 16, weight: 2 },
      { kind: 'attack', dmg: 9, hits: 2, weight: 2 },
    ],
  },
  ratu: {
    name: 'Ratu Pasar', hp: [104, 104], tier: 'boss', hue: '#fbbf24',
    moves: [
      { kind: 'attack', dmg: 12, weight: 3 },
      { kind: 'attack', dmg: 6, hits: 3, weight: 2 },
      { kind: 'summon', weight: 1 },
      { kind: 'strength', amount: 3, weight: 1 },
      { kind: 'guard', block: 20, weight: 1 },
    ],
  },
};

export function intentLabel(move) {
  switch (move.kind) {
    case 'attack': return move.hits > 1 ? `⚔ ${move.dmg}×${move.hits}` : `⚔ ${move.dmg}`;
    case 'guard': return `⛨ Blok ${move.block}`;
    case 'curse': return '🎟 Kutuk';
    case 'strength': return `↑ Kuat +${move.amount}`;
    case 'weak': return `↓ Lemahkan ${move.amount}`;
    case 'burn': return `♨ Bakar ${move.amount}`;
    case 'summon': return '✦ Panggil teman';
    default: return '?';
  }
}

export function intentHint(move) {
  switch (move.kind) {
    case 'attack': return `Akan menyerang ${move.dmg}${move.hits > 1 ? ` sebanyak ${move.hits} kali` : ''}`;
    case 'guard': return `Akan dapat ${move.block} Blok`;
    case 'curse': return 'Akan memasukkan Karcis Sobek ke buanganmu';
    case 'strength': return `Akan Kuat +${move.amount}`;
    case 'weak': return `Akan membuatmu Lemah ${move.amount}`;
    case 'burn': return `Akan membuatmu Terbakar ${move.amount}`;
    case 'summon': return 'Akan memanggil Kunang-Kunang Liar';
    default: return '';
  }
}

let enemyUid = 1;
export function spawnEnemy(rng, id, row = 0) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + Math.floor(row * 1.5);
  const enemy = {
    uid: enemyUid++, id, name: def.name, hue: def.hue, tier: def.tier,
    hp, maxHp: hp, block: 0, status: {}, intent: null, flash: 0, shake: 0,
  };
  rollIntent(rng, enemy);
  return enemy;
}

export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  enemy.intent = rng.weighted(moves.map((m) => [m, m.weight]));
  return enemy.intent;
}

// Encounter table by tent row: early tents are gentle, later tents pair
// ghosts up, and the boss tent is always the Queen of the Market.
export function encounterFor(rng, nodeType, row) {
  if (nodeType === 'boss') return ['ratu'];
  if (nodeType === 'elite') return [rng.pick(['juragan', 'ondel'])];
  const singles = ['karcis', 'boneka', 'kucing', 'kunang'];
  if (row <= 1) return [rng.pick(singles)];
  if (row <= 3) return rng.chance(0.55)
    ? [rng.pick(singles), rng.pick(['kunang', 'kucing'])]
    : [rng.pick([...singles, 'gerobak'])];
  return rng.chance(0.7)
    ? [rng.pick(['boneka', 'gerobak', 'karcis']), rng.pick(['kucing', 'kunang', 'karcis'])]
    : [rng.pick(['gerobak', 'boneka'])];
}
