// Boot, the frame loop, screen transitions after combat, and a
// ?selftest=1 mode that plays whole runs through the real rules.

import { W, H } from './config.js';
import { seedFromQuery, makeRng } from './random.js';
import { newRun, loadRun, finishCombat, enterNode } from './run.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { shotScene } from './shots.js';
import { playCard, endPlayerTurn, canPlay } from './combat.js';
import { cardFx, CARDS } from './cards.js';
import { reachableIds, findNode } from './mapgen.js';
import { dispatch } from './input.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = seedFromQuery();
let state;
let combatEndAt = 0;

if (params.get('shot')) {
  state = shotScene(params.get('shot'), seed);
} else {
  state = newRun(seed);
  state.hasSave = Boolean(loadRun());
  state.screen = 'title';
}
state.mouse = state.mouse || { x: -100, y: -100 };

const hooks = {
  newRun() {
    const freshSeed = params.get('seed') ? seed : (Date.now() % 1000000000);
    state = newRun(freshSeed);
    state.mouse = { x: -100, y: -100 };
    state.screen = 'map';
    state.message = 'Pilih tenda pertama di baris bawah.';
    announce('Run baru: pilih tenda pertama di peta.');
  },
  continueRun() {
    const loaded = loadRun();
    if (loaded) {
      state = loaded;
      state.mouse = { x: -100, y: -100 };
    }
  },
  afterMove() {
    if (state.combat?.over && !combatEndAt) {
      combatEndAt = performance.now() + 1400;
    }
  },
};

attachInput(canvas, () => state, hooks);

function announce(message) {
  if (status) status.textContent = message;
}

function frame(time) {
  if (combatEndAt && performance.now() >= combatEndAt) {
    combatEndAt = 0;
    finishCombat(state);
    announce(state.screen === 'reward' ? 'Menang: pilih hadiah kartu.'
      : state.screen === 'victory' ? 'Ratu Pasar tumbang. Kamu menang!'
      : state.screen === 'defeat' ? 'Lenteramu padam. Run selesai.' : '');
  }
  draw(state, ctx, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A greedy bot plays full runs headlessly: ?selftest=1 reports in the
// page title whether the game is winnable and never soft-locks.
if (params.get('selftest')) {
  const result = selfTest();
  document.title = `selftest ${result}`;
  announce(`selftest ${result}`);
}

function selfTest() {
  let wins = 0;
  let tentsTotal = 0;
  let bossReached = 0;
  const runs = 24;
  for (let r = 0; r < runs; r++) {
    const s = newRun(1000 + r * 37);
    s.mouse = { x: -100, y: -100 };
    s.screen = 'map';
    let guard = 0;
    while (!['victory', 'defeat'].includes(s.screen) && guard++ < 4000) {
      if (s.screen === 'map') {
        const options = reachableIds(s.map, s.currentNodeId)
          .map((id) => findNode(s.map, id));
        const preferred = options.find((n) => n.type === 'rest' && s.hp < s.maxHp * 0.55)
          || options.find((n) => n.type !== 'elite')
          || options[0];
        if (!preferred || !enterNode(s, preferred.id)) return `stuck-map run ${r}`;
      } else if (s.screen === 'combat') {
        let played = true;
        let inner = 0;
        while (played && !s.combat.over && inner++ < 30) {
          played = false;
          // Greedy but not blind: focus the weakest enemy, play the
          // highest-value affordable card, never heal at full HP.
          const alive = s.combat.enemies.filter((e) => e.hp > 0);
          if (alive.length) {
            s.combat.selectedUid = alive.reduce((a, b) => (a.hp <= b.hp ? a : b)).uid;
          }
          let best = -1;
          let bestScore = 0;
          s.combat.hand.forEach((card, i) => {
            if (!canPlay(s, card)) return;
            const fx = cardFx(card);
            if (fx.heal && s.hp >= s.maxHp - 2 && !fx.draw) return;
            const score = (fx.dmg || 0) * (fx.hits || 1) * (fx.aoe ? alive.length : 1)
              + (fx.block || 0) * 0.8 + (fx.draw || 0) * 3 + (fx.energy || 0) * 4
              + (fx.strong || 0) * 5 + (fx.burn || 0) * 2 + (fx.poison || 0) * 1.5
              + (fx.heal || 0) * 0.7 + (fx.weak || 0) * 2 + (fx.vulnerable || 0) * 2;
            if (score > bestScore) { bestScore = score; best = i; }
          });
          if (best >= 0) { playCard(s, best); played = true; }
        }
        if (!s.combat.over) endPlayerTurn(s);
        if (s.combat.over) finishCombat(s);
      } else if (s.screen === 'reward') {
        const rank = { rare: 3, uncommon: 2, common: 1 };
        const best = s.reward.choices.slice()
          .sort((a, b) => rank[CARDS[b].rarity] - rank[CARDS[a].rarity])[0];
        dispatch(s, `reward:${best}`, hooks);
      } else if (s.screen === 'shop') {
        const item = s.shop.cards.findIndex((c) => !c.sold && s.gold >= c.price);
        if (item >= 0 && !s.shop.cards.some((c) => c.sold)) {
          dispatch(s, `shopcard:${item}`, hooks);
        } else {
          dispatch(s, 'leave', hooks);
        }
      } else if (s.screen === 'rest') {
        dispatch(s, s.hp < s.maxHp * 0.7 ? 'heal' : 'upgradeMode', hooks);
        if (s.screen === 'rest') {
          const i = s.deck.findIndex((c) => !c.upgraded);
          if (i >= 0) dispatch(s, `upgrade:${i}`, hooks);
          else dispatch(s, 'heal', hooks);
        }
      } else if (s.screen === 'event') {
        if (s.event.result) dispatch(s, 'leave', hooks);
        else dispatch(s, 'event:2', hooks);
      } else {
        return `unknown-screen ${s.screen} run ${r}`;
      }
    }
    if (guard >= 4000) return `soft-lock run ${r} screen ${s.screen}`;
    if (s.screen === 'victory') wins++;
    tentsTotal += s.stats.tents;
    if (s.currentNodeId === 'boss') bossReached++;
  }
  return `ok wins ${wins}/${runs} avgTents ${(tentsTotal / runs).toFixed(1)} boss ${bossReached}`;
}
