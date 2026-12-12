// Deterministic screenshot scenes (?shot=cover|map|shop|boss&seed=N).
// Each scene builds a real run through the real rules, then stages it:
// the cover is a mid-fight hand with energy, intents and piles visible.

import { newRun, enterNode, openShop } from './run.js';
import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';
import { reachableIds } from './mapgen.js';

export function shotScene(name, seed) {
  const state = newRun(seed);
  state.mouse = { x: -100, y: -100 };
  if (name === 'cover') stageCover(state);
  else if (name === 'map') stageMap(state);
  else if (name === 'shop') stageShop(state);
  else if (name === 'boss') stageBoss(state);
  else if (name === 'reward') stageReward(state);
  else state.screen = 'title';
  return state;
}

function stageCover(state) {
  // A grown deck, two relics, some gold, mid-run HP.
  state.deck.push(
    makeCard('kembang'), makeCard('keris', true), makeCard('kopi'),
    makeCard('topeng'), makeCard('sirkus'), makeCard('jimat'),
  );
  state.relics = ['sumbu', 'cermin'];
  state.gold = 137;
  state.hp = 54;
  state.currentNodeId = 'r4n1';
  state.map[4][1].visited = true;
  state.stats = { kills: 9, cardsPlayed: 41, tents: 5 };
  startCombat(state, 'combat', 4);
  // Force the classic cover: two ghosts, readable intents, a full hand
  // with one oil already spent and block up.
  const c = state.combat;
  c.enemies = [spawnEnemy(state.rng, 'boneka', 4), spawnEnemy(state.rng, 'karcis', 4)];
  c.selectedUid = c.enemies[0].uid;
  c.enemies[0].hp = 27;
  c.enemies[1].hp = 21;
  c.enemies[0].intent = { kind: 'attack', dmg: 9, hits: 2, weight: 1 };
  c.enemies[1].intent = { kind: 'guard', block: 12, weight: 1 };
  c.enemies[0].status = { burn: 3 };
  c.enemies[1].block = 8;
  c.hand = [
    makeCard('keris', true), makeCard('payung'), makeCard('kembang'),
    makeCard('kopi'), makeCard('lentera'),
  ];
  c.energy = 2;
  c.block = 5;
  c.turn = 3;
  c.discard = [makeCard('sate'), makeCard('sate'), makeCard('payung'), makeCard('kipas')];
  c.log = [
    'Boneka Kayu: menyerang 5×2.',
    'Kamu memainkan Ayunan Lentera.',
    '— Giliran 3: ambil 5 kartu, minyak 3 —',
    'Kamu memainkan Tikar Anyam.',
  ];
  state.screen = 'combat';
}

function stageMap(state) {
  // Walk a plausible path so visited tents and the choice ahead show.
  state.deck.push(makeCard('kembang'), makeCard('kopi'), makeCard('jimat'), makeCard('keris'));
  state.relics = ['sumbu', 'kantong'];
  state.gold = 164;
  state.hp = 58;
  let current = null;
  for (let row = 0; row < 4; row++) {
    const options = reachableIds(state.map, current);
    const node = state.map[row].find((n) => options.includes(n.id));
    node.visited = true;
    current = node.id;
  }
  state.currentNodeId = current;
  state.stats = { kills: 7, cardsPlayed: 33, tents: 4 };
  state.message = 'Empat tenda dilewati. Ratu Pasar menunggu di ujung pasar.';
  state.screen = 'map';
}

function stageShop(state) {
  state.deck.push(makeCard('kembang'), makeCard('sirkus'), makeCard('jamu'));
  state.relics = ['kompas'];
  state.gold = 212;
  state.hp = 49;
  state.currentNodeId = 'r5n0';
  openShop(state);
  // Make sure the shelf reads well: a rare card in the middle.
  state.shop.cards[1] = { id: 'naga', price: 113, sold: false };
  state.screen = 'shop';
}

function stageBoss(state) {
  state.deck.push(
    makeCard('naga'), makeCard('keris', true), makeCard('bulan'),
    makeCard('seribu'), makeCard('benteng'), makeCard('wedang'),
    makeCard('kembang', true), makeCard('topeng'),
  );
  state.relics = ['sumbu', 'genta', 'kalung', 'duri'];
  state.gold = 86;
  state.hp = 61;
  state.currentNodeId = 'boss';
  state.stats = { kills: 21, cardsPlayed: 96, tents: 9 };
  startCombat(state, 'boss', 8);
  const c = state.combat;
  c.enemies[0].hp = 88;
  c.enemies[0].intent = { kind: 'attack', dmg: 6, hits: 3, weight: 1 };
  c.enemies[0].status = { burn: 4, vulnerable: 2 };
  c.hand = [
    makeCard('naga'), makeCard('payung', true), makeCard('seribu'),
    makeCard('kopi'), makeCard('jimat'),
  ];
  c.energy = 3;
  c.block = 6;
  c.status = { strong: 2 };
  c.turn = 4;
  c.discard = [makeCard('sate'), makeCard('lentera'), makeCard('benteng')];
  c.log = [
    'Ratu Pasar: memanggil teman.',
    'Kamu memainkan Bulan di Atas Tenda.',
    '— Giliran 4: ambil 5 kartu, minyak 3 —',
  ];
  state.screen = 'combat';
}

function stageReward(state) {
  state.deck.push(makeCard('kembang'), makeCard('kopi'));
  state.relics = ['sumbu', 'genta'];
  state.gold = 171;
  state.hp = 52;
  state.currentNodeId = 'r3n2';
  state.reward = { gold: 68, choices: ['keris', 'naga', 'jimat'], relic: 'genta' };
  state.screen = 'reward';
}
