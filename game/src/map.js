// The branching climb: 15 floors up the flooded tower in two acts.
// The Drowned Admiral holds floor 8; every road then ends at the
// Storm Warden on the roof, floor 15.

export const ROOM_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite:  { icon: '👑', label: 'Elite' },
  event:  { icon: '❓', label: 'Event' },
  rest:   { icon: '🔥', label: 'Rest' },
  shop:   { icon: '🛒', label: 'Shop' },
  boss1:  { icon: '⚓', label: 'BOSS I' },
  boss:   { icon: '🌩️', label: 'FINAL BOSS' },
  start:  { icon: '🏮', label: 'Start' },
};

const ROW_KINDS = [
  ['battle'],
  ['battle', 'event', 'battle'],
  ['battle', 'shop', 'elite'],
  ['event', 'battle', 'rest'],
  ['elite', 'battle', 'event'],
  ['battle', 'shop', 'battle'],
  ['rest', 'battle', 'shop'],
  ['boss1'],
  ['battle', 'event', 'battle'],
  ['elite', 'shop', 'battle'],
  ['battle', 'rest', 'event'],
  ['elite', 'battle', 'shop'],
  ['battle', 'event', 'elite'],
  ['rest'],
  ['boss'],
];

export function generateMap(rng) {
  const nodes = [];
  ROW_KINDS.forEach((kinds, row) => {
    const shuffled = [...kinds];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    shuffled.forEach((kind, col) => {
      const spread = shuffled.length === 1 ? 0.5 : 0.15 + (col / (shuffled.length - 1)) * 0.70;
      nodes.push({
        id: `r${row}c${col}`, row, col, kind,
        x: spread + (rng() - 0.5) * 0.025,
        y: 1 - row / (ROW_KINDS.length - 1),
        next: [],
      });
    });
  });
  for (const node of nodes) {
    if (node.row >= ROW_KINDS.length - 1) continue;
    const above = nodes.filter((n) => n.row === node.row + 1);
    const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
    node.next = sorted.slice(0, above.length === 1 ? 1 : 2).map((n) => n.id);
  }
  // every node above must be reachable from somewhere below
  for (const node of nodes) {
    if (node.row === 0) continue;
    const hasParent = nodes.some((n) => n.next.includes(node.id));
    if (!hasParent) {
      const below = nodes.filter((n) => n.row === node.row - 1)
        .sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))[0];
      below.next.push(node.id);
    }
  }
  return nodes;
}

export function nodeById(map, id) {
  return map.find((n) => n.id === id);
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.filter((n) => n.row === 0).map((n) => n.id);
  return nodeById(map, currentId).next;
}
