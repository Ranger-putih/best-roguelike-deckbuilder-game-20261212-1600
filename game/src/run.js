// One run through the forbidden night market: the tent map, rewards,
// the shop, rest tents and strange events between fights. The run state
// is saved to localStorage so closing the tab does not end the night.

import { PLAYER } from './config.js';
import { makeRng } from './random.js';
import { starterDeck, makeCard, rewardChoices, relicChoices, CARDS } from './cards.js';
import { generateMap, findNode, reachableIds } from './mapgen.js';
import { startCombat, combatGold } from './combat.js';
import { playSound } from './audio.js';

const SAVE_KEY = 'pasar-malam-terlarang-run-v1';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    screen: 'title',
    seed, rng,
    hp: PLAYER.maxHp, maxHp: PLAYER.maxHp,
    gold: PLAYER.startGold,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    combat: null, reward: null, shop: null, event: null,
    restMode: null, overlay: null, message: '',
    playerFlash: 0, hover: null, buttons: [],
    stats: { kills: 0, cardsPlayed: 0, tents: 0 },
    startedAt: Date.now(),
  };
}

export function saveRun(state) {
  try {
    if (['title', 'victory', 'defeat'].includes(state.screen)) {
      localStorage.removeItem(SAVE_KEY);
      return;
    }
    const { rng, buttons, hover, combat, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, savedAt: Date.now() }));
  } catch { /* private mode: the run simply is not saved */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.map || !data.deck) return null;
    const state = { ...newRun(data.seed || 1), ...data };
    state.rng = makeRng((data.seed || 1) + state.stats.tents * 7919 + state.deck.length);
    state.combat = null;
    state.screen = 'map';
    state.buttons = [];
    state.message = 'Run semalam dilanjutkan dari peta tenda.';
    return state;
  } catch {
    return null;
  }
}

export function enterNode(state, nodeId) {
  const node = findNode(state.map, nodeId);
  if (!node || !reachableIds(state.map, state.currentNodeId).includes(nodeId)) return false;
  node.visited = true;
  state.currentNodeId = nodeId;
  state.stats.tents++;
  state.message = '';
  playSound('step');
  if (['combat', 'elite', 'boss'].includes(node.type)) {
    startCombat(state, node.type, node.row);
    state.screen = 'combat';
  } else if (node.type === 'shop') {
    openShop(state);
    state.screen = 'shop';
  } else if (node.type === 'rest') {
    state.restMode = null;
    state.screen = 'rest';
  } else if (node.type === 'event') {
    openEvent(state);
    state.screen = 'event';
  }
  saveRun(state);
  return true;
}

export function finishCombat(state) {
  const c = state.combat;
  if (!c || !c.over) return;
  if (c.over === 'lose') {
    state.screen = 'defeat';
    saveRun(state);
    return;
  }
  if (c.nodeType === 'boss') {
    state.screen = 'victory';
    saveRun(state);
    return;
  }
  if (state.relics.includes('kalung')) {
    state.hp = Math.min(state.maxHp, state.hp + 6);
  }
  const gold = combatGold(state);
  state.gold += gold;
  state.reward = {
    gold,
    choices: rewardChoices(state.rng, 3, c.nodeType === 'elite' ? 20 : 0),
    relic: c.nodeType === 'elite' ? relicChoices(state.rng, state.relics, 1)[0] || null : null,
  };
  if (state.reward.relic) state.relics.push(state.reward.relic);
  state.screen = 'reward';
  playSound('gold');
  saveRun(state);
}

export function takeReward(state, cardId) {
  if (cardId) state.deck.push(makeCard(cardId));
  state.reward = null;
  state.combat = null;
  state.screen = 'map';
  saveRun(state);
}

function priceFor(state, base) {
  return Math.max(1, Math.round(base * (state.relics.includes('kompas') ? 0.75 : 1)));
}

export function openShop(state) {
  const rng = state.rng;
  const ids = rewardChoices(rng, 3, 10);
  const basePrice = { common: 45, uncommon: 75, rare: 150 };
  state.shop = {
    cards: ids.map((id) => ({
      id, sold: false,
      price: priceFor(state, basePrice[CARDS[id].rarity] + rng.int(-5, 10)),
    })),
    relic: (() => {
      const id = relicChoices(rng, state.relics, 1)[0];
      return id ? { id, price: priceFor(state, 160), sold: false } : null;
    })(),
    removePrice: priceFor(state, 75),
    removed: false,
    removing: false,
  };
}

export function buyShopCard(state, index) {
  const item = state.shop.cards[index];
  if (!item || item.sold || state.gold < item.price) { playSound('deny'); return false; }
  state.gold -= item.price;
  item.sold = true;
  state.deck.push(makeCard(item.id));
  playSound('gold');
  saveRun(state);
  return true;
}

export function buyShopRelic(state) {
  const item = state.shop.relic;
  if (!item || item.sold || state.gold < item.price) { playSound('deny'); return false; }
  state.gold -= item.price;
  item.sold = true;
  state.relics.push(item.id);
  playSound('gold');
  saveRun(state);
  return true;
}

export function removeDeckCard(state, deckIndex) {
  const shop = state.shop;
  if (!shop || shop.removed || state.gold < shop.removePrice) { playSound('deny'); return false; }
  if (deckIndex < 0 || deckIndex >= state.deck.length) return false;
  state.gold -= shop.removePrice;
  const [gone] = state.deck.splice(deckIndex, 1);
  shop.removed = true;
  shop.removing = false;
  state.message = `${CARDS[gone.id].name} dibakar di tungku toko.`;
  playSound('gold');
  saveRun(state);
  return true;
}

export function leaveToMap(state) {
  state.shop = null;
  state.event = null;
  state.restMode = null;
  state.screen = 'map';
  saveRun(state);
}

export function restHeal(state) {
  const amount = Math.floor(state.maxHp * 0.3);
  state.hp = Math.min(state.maxHp, state.hp + amount);
  state.message = `Kamu tidur di bawah tenda. +${amount} HP.`;
  playSound('power');
  leaveToMap(state);
}

export function restUpgrade(state, deckIndex) {
  const card = state.deck[deckIndex];
  if (!card || card.upgraded || CARDS[card.id].type === 'curse') { playSound('deny'); return false; }
  card.upgraded = true;
  state.message = `${CARDS[card.id].name} kini lebih tajam (+).`;
  playSound('power');
  leaveToMap(state);
  return true;
}

const EVENTS = [
  {
    id: 'sumur',
    title: 'Sumur di Belakang Tenda',
    text: 'Air sumur berkilau seperti cermin. Bayanganmu tersenyum lebih dulu darimu.',
    choices: [
      { label: 'Minum airnya (sembuh 12 HP)', apply: (s) => { s.hp = Math.min(s.maxHp, s.hp + 12); return 'Rasanya seperti teh melati. +12 HP.'; } },
      { label: 'Lempar koin (bayar 30 emas, dapat relik acak)', apply: (s) => {
        if (s.gold < 30) return 'Koinmu kurang. Bayanganmu menggeleng.';
        s.gold -= 30;
        const relic = relicChoices(s.rng, s.relics, 1)[0];
        if (relic) { s.relics.push(relic); return 'Sesuatu berkilau naik dari dasar sumur…'; }
        s.gold += 60; return 'Sumur mengembalikan dua kali lipat. +60 emas.';
      } },
      { label: 'Pergi saja', apply: () => 'Kamu tidak menoleh lagi.' },
    ],
  },
  {
    id: 'pedagang',
    title: 'Pedagang Tanpa Wajah',
    text: '“Kartu bagus, murah saja,” katanya dari balik topeng polos. “Bayarnya pakai ingatan.”',
    choices: [
      { label: 'Tukar 8 HP dengan kartu langka acak', apply: (s) => {
        s.hp = Math.max(1, s.hp - 8);
        const id = rewardChoices(s.rng, 3, 80).find((c) => CARDS[c].rarity === 'rare')
          || rewardChoices(s.rng, 1, 0)[0];
        s.deck.push(makeCard(id));
        return `${CARDS[id].name} masuk ke dekmu. Kepalamu berdenyut.`;
      } },
      { label: 'Beli jimat (50 emas, sembuh penuh separuh)', apply: (s) => {
        if (s.gold < 50) return 'Emasmu kurang. Ia melambai pelan.';
        s.gold -= 50;
        s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp / 2));
        return 'Jimatnya hangat di telapak tanganmu.';
      } },
      { label: 'Tolak dengan sopan', apply: () => '“Lain kali,” bisiknya, sudah di belakangmu.' },
    ],
  },
  {
    id: 'panggung',
    title: 'Panggung Kosong',
    text: 'Gamelan berbunyi sendiri. Penonton bayangan menunggumu naik panggung.',
    choices: [
      { label: 'Menari bersama bayangan (dapat kartu acak)', apply: (s) => {
        const id = rewardChoices(s.rng, 1, 15)[0];
        s.deck.push(makeCard(id));
        return `Tepuk tangan tanpa suara. ${CARDS[id].name} jadi milikmu.`;
      } },
      { label: 'Tidur di bangku penonton (sembuh 15 HP)', apply: (s) => {
        s.hp = Math.min(s.maxHp, s.hp + 15);
        return 'Mimpi pasar yang ramah. +15 HP.';
      } },
      { label: 'Upgrade 1 kartu acak', apply: (s) => {
        const candidates = s.deck.filter((c) => !c.upgraded && CARDS[c.id].type !== 'curse');
        if (!candidates.length) return 'Semua kartumu sudah tajam.';
        const card = s.rng.pick(candidates);
        card.upgraded = true;
        return `${CARDS[card.id].name} berkilau lebih terang (+).`;
      } },
    ],
  },
];

export function openEvent(state) {
  state.event = { ...state.rng.pick(EVENTS), result: null };
}

export function chooseEvent(state, index) {
  const choice = state.event.choices[index];
  if (!choice) return;
  state.event.result = choice.apply(state);
  playSound('power');
  saveRun(state);
}
