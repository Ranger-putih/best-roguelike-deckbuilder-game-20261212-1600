// The card pool: market charms, street food and lantern tricks.
// Effects are data; combat.js interprets them. `up` is merged over `fx`
// when a card is upgraded at a rest tent, and `upText` replaces `text`.

export const CARDS = {
  // ---- starter deck ----
  sate: {
    name: 'Tusuk Sate', cost: 1, type: 'attack', rarity: 'starter', icon: '🍢',
    text: 'Serang 6.', fx: { dmg: 6 },
    upText: 'Serang 9.', up: { dmg: 9 },
  },
  payung: {
    name: 'Payung Kertas', cost: 1, type: 'skill', rarity: 'starter', icon: '☂',
    text: 'Dapat 5 Blok.', fx: { block: 5 },
    upText: 'Dapat 8 Blok.', up: { block: 8 },
  },
  lentera: {
    name: 'Ayunan Lentera', cost: 2, type: 'attack', rarity: 'starter', icon: '🏮',
    text: 'Serang 8. Musuh Terbakar 2.', fx: { dmg: 8, burn: 2 },
    upText: 'Serang 11. Musuh Terbakar 3.', up: { dmg: 11, burn: 3 },
  },

  // ---- common ----
  kembang: {
    name: 'Kembang Api', cost: 1, type: 'attack', rarity: 'common', icon: '✦',
    text: 'Serang SEMUA musuh 5.', fx: { dmg: 5, aoe: true },
    upText: 'Serang SEMUA musuh 8.', up: { dmg: 8 },
  },
  kopi: {
    name: 'Kopi Pahit', cost: 0, type: 'skill', rarity: 'common', icon: '☕',
    text: 'Ambil 2 kartu. Habis pakai.', fx: { draw: 2, exhaust: true },
    upText: 'Ambil 3 kartu. Habis pakai.', up: { draw: 3 },
  },
  tikar: {
    name: 'Tikar Anyam', cost: 1, type: 'skill', rarity: 'common', icon: '▦',
    text: 'Dapat 7 Blok.', fx: { block: 7 },
    upText: 'Dapat 10 Blok.', up: { block: 10 },
  },
  cabai: {
    name: 'Sambal Cabai', cost: 1, type: 'attack', rarity: 'common', icon: '🌶',
    text: 'Serang 4. Musuh Terbakar 3.', fx: { dmg: 4, burn: 3 },
    upText: 'Serang 6. Musuh Terbakar 4.', up: { dmg: 6, burn: 4 },
  },
  gorengan: {
    name: 'Gorengan Hangat', cost: 1, type: 'skill', rarity: 'common', icon: '◍',
    text: 'Sembuh 5 HP. Habis pakai.', fx: { heal: 5, exhaust: true },
    upText: 'Sembuh 8 HP. Habis pakai.', up: { heal: 8 },
  },
  gamelan: {
    name: 'Gamelan Kecil', cost: 1, type: 'skill', rarity: 'common', icon: '♪',
    text: 'Musuh Lemah 2. Ambil 1 kartu.', fx: { weak: 2, draw: 1 },
    upText: 'Musuh Lemah 3. Ambil 1 kartu.', up: { weak: 3 },
  },
  kipas: {
    name: 'Kipas Bambu', cost: 0, type: 'attack', rarity: 'common', icon: '≋',
    text: 'Serang 3.', fx: { dmg: 3 },
    upText: 'Serang 5.', up: { dmg: 5 },
  },
  minyak: {
    name: 'Minyak Cadangan', cost: 0, type: 'skill', rarity: 'common', icon: '🪔',
    text: 'Dapat 1 Minyak. Habis pakai.', fx: { energy: 1, exhaust: true },
    upText: 'Dapat 2 Minyak. Habis pakai.', up: { energy: 2 },
  },

  // ---- uncommon ----
  keris: {
    name: 'Keris Pusaka', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🗡',
    text: 'Serang 14.', fx: { dmg: 14 },
    upText: 'Serang 19.', up: { dmg: 19 },
  },
  jamu: {
    name: 'Jamu Pahit', cost: 1, type: 'attack', rarity: 'uncommon', icon: '⚗',
    text: 'Musuh Beracun 6.', fx: { poison: 6 },
    upText: 'Musuh Beracun 9.', up: { poison: 9 },
  },
  topeng: {
    name: 'Topeng Kayu', cost: 1, type: 'power', rarity: 'uncommon', icon: '🎭',
    text: 'Kuat +2 selama pertarungan.', fx: { strong: 2 },
    upText: 'Kuat +3 selama pertarungan.', up: { strong: 3 },
  },
  benteng: {
    name: 'Tenda Benteng', cost: 2, type: 'skill', rarity: 'uncommon', icon: '⛺',
    text: 'Dapat 14 Blok.', fx: { block: 14 },
    upText: 'Dapat 19 Blok.', up: { block: 19 },
  },
  bianglala: {
    name: 'Bianglala', cost: 1, type: 'skill', rarity: 'uncommon', icon: '◎',
    text: 'Buang tanganmu, ambil 5 kartu.', fx: { redraw: 5 },
    upText: 'Buang tanganmu, ambil 6 kartu.', up: { redraw: 6 },
  },
  lempar: {
    name: 'Lempar Botol', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🍾',
    text: 'Serang 7. Musuh Rentang 2.', fx: { dmg: 7, vulnerable: 2 },
    upText: 'Serang 10. Musuh Rentang 2.', up: { dmg: 10 },
  },
  sirkus: {
    name: 'Akrobat Pasar', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🤸',
    text: 'Serang 4 dua kali.', fx: { dmg: 4, hits: 2 },
    upText: 'Serang 6 dua kali.', up: { dmg: 6 },
  },
  jimat: {
    name: 'Jimat Kuningan', cost: 1, type: 'skill', rarity: 'uncommon', icon: '✿',
    text: 'Dapat 6 Blok. Ambil 1 kartu.', fx: { block: 6, draw: 1 },
    upText: 'Dapat 9 Blok. Ambil 1 kartu.', up: { block: 9 },
  },

  // ---- rare ----
  naga: {
    name: 'Tarian Naga Api', cost: 3, type: 'attack', rarity: 'rare', icon: '🐉',
    text: 'Serang SEMUA musuh 16. Semua Terbakar 3.',
    fx: { dmg: 16, aoe: true, burn: 3 },
    upText: 'Serang SEMUA musuh 22. Semua Terbakar 4.', up: { dmg: 22, burn: 4 },
  },
  bulan: {
    name: 'Bulan di Atas Tenda', cost: 2, type: 'power', rarity: 'rare', icon: '☾',
    text: 'Kuat +2. Ambil 2 kartu.', fx: { strong: 2, draw: 2 },
    upText: 'Kuat +3. Ambil 2 kartu.', up: { strong: 3 },
  },
  raja: {
    name: 'Mahkota Kertas Emas', cost: 2, type: 'skill', rarity: 'rare', icon: '♛',
    text: 'Dapat 12 Blok dan 1 Minyak.', fx: { block: 12, energy: 1 },
    upText: 'Dapat 16 Blok dan 1 Minyak.', up: { block: 16 },
  },
  seribu: {
    name: 'Seribu Lampu', cost: 2, type: 'attack', rarity: 'rare', icon: '✺',
    text: 'Serang 5 tiga kali.', fx: { dmg: 5, hits: 3 },
    upText: 'Serang 7 tiga kali.', up: { dmg: 7 },
  },
  wedang: {
    name: 'Wedang Ronde', cost: 1, type: 'skill', rarity: 'rare', icon: '🍵',
    text: 'Sembuh 8 HP. Ambil 1 kartu. Habis pakai.',
    fx: { heal: 8, draw: 1, exhaust: true },
    upText: 'Sembuh 12 HP. Ambil 1 kartu. Habis pakai.', up: { heal: 12 },
  },

  // ---- curse (put into your deck by enemies and events) ----
  karcis: {
    name: 'Karcis Sobek', cost: 1, type: 'curse', rarity: 'curse', icon: '🎟',
    text: 'Tidak bisa dimainkan. Mengotori tanganmu.', fx: { unplayable: true },
    upText: 'Tidak bisa dimainkan.', up: {},
  },
};

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.up ? { ...def.fx, ...def.up } : def.fx;
}

export function cardText(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.upText ? def.upText : def.text;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('sate'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('payung'));
  deck.push(makeCard('lentera'));
  return deck;
}

export function rewardChoices(rng, count = 3, rareBoost = 0) {
  const pool = Object.keys(CARDS).filter(
    (id) => !['starter', 'curse'].includes(CARDS[id].rarity),
  );
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rng.weighted([
      ['common', 62], ['uncommon', 30], ['rare', 8 + rareBoost],
    ]);
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !chosen.includes(id));
    if (ofRarity.length) chosen.push(rng.pick(ofRarity));
  }
  return chosen;
}

export const RELICS = {
  sumbu: {
    name: 'Sumbu Perak', icon: '🕯',
    text: 'Awal tiap pertarungan: dapat 6 Blok.',
  },
  kantong: {
    name: 'Kantong Koin Sobek', icon: '👛',
    text: 'Emas hadiah +50%.',
  },
  cermin: {
    name: 'Cermin Kecil', icon: '🪞',
    text: 'Ambil 1 kartu ekstra di giliran pertama.',
  },
  minyakWangi: {
    name: 'Minyak Wangi', icon: '🧴',
    text: 'Minyak +1 di giliran pertama tiap pertarungan.',
  },
  duri: {
    name: 'Duri Bambu', icon: '🌵',
    text: 'Musuh yang menyerangmu kena 3 kerusakan.',
  },
  kalung: {
    name: 'Kalung Melati', icon: '🌸',
    text: 'Sembuh 6 HP setelah tiap pertarungan.',
  },
  kompas: {
    name: 'Kompas Pasar', icon: '🧭',
    text: 'Harga toko -25%.',
  },
  genta: {
    name: 'Genta Kecil', icon: '🔔',
    text: 'Awal tiap pertarungan: Kuat +1.',
  },
};

export function relicChoices(rng, owned, count = 1) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return rng.shuffle(pool).slice(0, count);
}
