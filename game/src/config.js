// Pasar Malam Terlarang — numbers, palette and layout constants.
// A lantern keeper walks a night market that never closes: lamp oil is
// energy, charms and market food are cards, and the Queen of the Market
// waits at the end of a branching row of tents.

export const W = 1280;
export const H = 720;

export const PLAYER = {
  maxHp: 80,
  energy: 3,          // minyak lampu (lamp oil) per turn
  draw: 5,
  startGold: 99,
};

export const MAP_ROWS = 8;       // tent rows before the boss tent
export const ELITE_FROM = 3;     // elites only appear from this row on

export const COLORS = {
  skyTop: '#0b1026',
  skyMid: '#17204a',
  skyLow: '#3b1d4e',
  ground: '#1d1430',
  groundLine: '#2c1e47',
  teal: '#2dd4bf',
  tealDark: '#0f766e',
  magenta: '#e879c6',
  magentaDark: '#9d2c7a',
  amber: '#fbbf24',
  amberSoft: '#fde68a',
  cream: '#fff7e0',
  ink: '#221536',
  paper: '#f7ead2',
  red: '#fb7185',
  green: '#4ade80',
  blue: '#60a5fa',
  violet: '#a78bfa',
  cardAttack: '#7f1d3a',
  cardSkill: '#134e4a',
  cardPower: '#4c1d95',
  cardCurse: '#27272a',
};

export const RARITY_COLORS = {
  starter: '#94a3b8',
  common: '#e2e8f0',
  uncommon: '#2dd4bf',
  rare: '#fbbf24',
  curse: '#a1a1aa',
};

export const NODE_STYLE = {
  combat: { label: 'Lawan', icon: '⚔', color: '#fb7185' },
  elite: { label: 'Elite', icon: '☠', color: '#e879c6' },
  shop: { label: 'Toko', icon: '◉', color: '#fbbf24' },
  rest: { label: 'Istirahat', icon: '☾', color: '#4ade80' },
  event: { label: 'Kejadian', icon: '?', color: '#60a5fa' },
  boss: { label: 'Ratu Pasar', icon: '♛', color: '#fbbf24' },
};

export const STATUS_INFO = {
  burn: { label: 'Terbakar', icon: '♨', color: '#fb923c', hint: 'kehilangan HP tiap awal giliran' },
  poison: { label: 'Beracun', icon: '☣', color: '#4ade80', hint: 'kehilangan HP, lalu berkurang 1' },
  weak: { label: 'Lemah', icon: '↓', color: '#94a3b8', hint: 'serangan -25%' },
  strong: { label: 'Kuat', icon: '↑', color: '#fbbf24', hint: 'serangan +1 per tumpukan' },
  vulnerable: { label: 'Rentang', icon: '◇', color: '#e879c6', hint: 'menerima serangan +50%' },
};
