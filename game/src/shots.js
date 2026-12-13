// Screenshot scenes (?shot=cover|map|reward|boss). Each stages a real,
// reachable mid-run state through the game's own systems — same deck,
// map, combat and render code a player sees.

import { ENEMIES, BOSS, makeEnemy } from './enemies.js';
import { startCombat } from './combat.js';

function richDeck(G) {
  G.deck = [
    'strike', 'strike', 'guard', 'guard', 'soak', 'ember', 'splash', 'chainspark',
    'emberburst', 'oilslick', 'breakwater', 'rod', 'squall', 'riposte', 'anchor', 'quickwick',
  ].map((id, i) => ({ id, up: i === 7 || i === 10 }));
}

function climbTo(G, row) {
  G.visited = [];
  for (let r = 0; r <= row; r++) {
    const node = G.map.filter((n) => n.row === r)[r % 2 === 0 ? 0 : 1] || G.map.find((n) => n.row === r);
    G.visited.push(node.id);
    G.currentId = node.id;
  }
}

function coverScene(G, helpers) {
  richDeck(G);
  climbTo(G, 3);
  G.hp = 58; G.maxHp = 80; G.gold = 87;
  ['compass', 'stormglass', 'oilskin', 'feather'].forEach(helpers.gainRelic);
  G.roomKind = 'battle';
  const hound = makeEnemy(ENEMIES.hound, 'e0', 0.1);
  hound.hp = 19; hound.wet = 2; hound.intentIdx = 1; // Attack 10
  const crab = makeEnemy(ENEMIES.crab, 'e1', 0.1);
  crab.hp = 38; crab.oil = 2; crab.block = 6; crab.intentIdx = 0; // Guard +10
  const eel = makeEnemy(ENEMIES.eel, 'e2', 0.1);
  eel.hp = 27; eel.intentIdx = 2; // Charging…
  startCombat(G, [hound, crab, eel]);
  const c = G.combat;
  c.hand = [
    { id: 'splash', up: false }, { id: 'chainspark', up: true },
    { id: 'emberburst', up: false }, { id: 'breakwater', up: true },
    { id: 'perfectstorm', up: false },
  ];
  c.energy = 2; c.block = 8; c.str = 1; c.turn = 3; c.selected = 1;
  c.drawPile = c.drawPile.slice(0, 9);
  c.discard = [{ id: 'strike', up: false }, { id: 'guard', up: false }, { id: 'soak', up: false }];
  G.banner = '⚡ WET + LIGHTNING — CHAIN 14 TO ALL!';
  G.floaters = [
    { text: '-14', cls: 'still', x: 618, y: 258, id: 'a' },
    { text: '+8 🛡️', cls: 'blocked still', x: 178, y: 306, id: 'b' },
  ];
  G.screen = 'combat';
}

function mapScene(G, helpers) {
  richDeck(G);
  climbTo(G, 4);
  G.hp = 47; G.gold = 112;
  ['compass', 'oilskin', 'tidepearl'].forEach(helpers.gainRelic);
  G.log = 'Floor 5 of 8 — an Elite guards a relic on the left road; the shop is safer.';
  G.screen = 'map';
}

function rewardScene(G, helpers) {
  richDeck(G);
  climbTo(G, 5);
  G.hp = 41; G.gold = 149; G.lastGold = 38;
  ['compass', 'oilskin'].forEach(helpers.gainRelic);
  helpers.gainRelic('stormglass');
  G.reward = { choices: ['rod', 'tempest', 'emberburst'], relic: 'stormglass' };
  G.screen = 'reward';
}

function bossScene(G, helpers) {
  richDeck(G);
  climbTo(G, 7);
  G.hp = 31; G.maxHp = 80; G.gold = 64;
  ['compass', 'stormglass', 'oilskin', 'anchorcharm', 'wardkey'].forEach(helpers.gainRelic);
  G.roomKind = 'boss';
  const boss = makeEnemy(BOSS, 'boss', 0);
  boss.hp = 96; boss.wet = 1; boss.oil = 2; boss.str = 3; boss.phase2 = true;
  boss.intentIdx = 3; // Storm Surge 22
  const wisp = makeEnemy(ENEMIES.wisp, 'wisp1', 0);
  wisp.hp = 11; wisp.wet = 2;
  startCombat(G, [boss, wisp]);
  const c = G.combat;
  c.hand = [
    { id: 'chainspark', up: true }, { id: 'lighthouse', up: false },
    { id: 'breakwater', up: true }, { id: 'splash', up: false },
    { id: 'emberburst', up: true },
  ];
  c.energy = 3; c.block = 12; c.str = 2; c.turn = 6;
  c.drawPile = c.drawPile.slice(0, 7);
  c.discard = c.discard.concat([{ id: 'strike', up: false }, { id: 'guard', up: false },
    { id: 'soak', up: false }, { id: 'ember', up: false }, { id: 'gale', up: false }]);
  G.banner = ''; // the boss intent pill itself reads Storm Surge 21
  G.floaters = [{ text: '-18', cls: 'still', x: 748, y: 238, id: 'c' }];
  G.screen = 'combat';
}

export function stageShot(G, name, helpers) {
  if (name === 'map') mapScene(G, helpers);
  else if (name === 'reward') rewardScene(G, helpers);
  else if (name === 'boss') bossScene(G, helpers);
  else coverScene(G, helpers);
}
