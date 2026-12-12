// The branching tent map: MAP_ROWS rows of tents, every path winding
// upward through fights, shops, rests and strange events, all of them
// ending at the Queen of the Market's tent. That final tent ends the run.

import { MAP_ROWS, ELITE_FROM } from './config.js';

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `r${r}n${i}`, row: r, col: i, cols: count,
        type: nodeType(rng, r), next: [], visited: false,
        jitter: rng.next() * 2 - 1,
      });
    }
    rows.push(row);
  }
  // Connect each tent to 1–2 tents in the next row, nearest first, and
  // make sure every tent in the next row can be reached from somewhere.
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const x = node.col / Math.max(1, node.cols - 1);
      const sorted = above.slice().sort((a, b) => {
        const ax = a.col / Math.max(1, a.cols - 1);
        const bx = b.col / Math.max(1, b.cols - 1);
        return Math.abs(ax - x) - Math.abs(bx - x);
      });
      node.next.push(sorted[0].id);
      if (rng.chance(0.45) && sorted[1]) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      const reached = here.some((n) => n.next.includes(target.id));
      if (!reached) {
        const donor = rng.pick(here);
        if (!donor.next.includes(target.id)) donor.next.push(target.id);
      }
    }
  }
  const boss = {
    id: 'boss', row: MAP_ROWS, col: 0, cols: 1,
    type: 'boss', next: [], visited: false, jitter: 0,
  };
  for (const node of rows[MAP_ROWS - 1]) node.next.push('boss');
  rows.push([boss]);
  return rows;
}

function nodeType(rng, row) {
  if (row === 0) return 'combat';
  if (row === MAP_ROWS - 1) return rng.weighted([
    ['combat', 4], ['rest', 3], ['shop', 2], ['elite', 1],
  ]);
  const entries = [
    ['combat', 46], ['event', 16], ['shop', 12], ['rest', 12],
  ];
  if (row >= ELITE_FROM) entries.push(['elite', 14]);
  return rng.weighted(entries);
}

export function findNode(rows, id) {
  for (const row of rows) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

// Tents the player may walk to now: the first row at the start, then
// only the tents connected from the tent just visited.
export function reachableIds(rows, currentId) {
  if (!currentId) return rows[0].map((n) => n.id);
  const current = findNode(rows, currentId);
  return current ? current.next.slice() : [];
}
