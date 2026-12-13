// Tidebound Lantern — game state, screen flow and input.
// A lantern-keeper climbs a flooded tower: draft cards, read intents,
// chain Wet+lightning and Oil+fire, and face the Storm Warden.

import { CARDS, RELICS, starterDeck, rewardPool } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { combatHtml, mapHtml, rewardHtml, panelHtml, shopHtml, titleHtml, endHtml, deckHtml } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';
import { backdropSvg } from './backdrop.js';
import { POTIONS, randomPotion, gainPotion, usePotion } from './potions.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const G = {
  screen: 'title', prevScreen: 'map', seed: Number(params.get('seed')) || 20261213,
  rng: null, hp: 80, maxHp: 80, gold: 60, deck: [], relics: [], map: [],
  currentId: null, visited: [], combat: null, reward: null, shop: null,
  event: null, roomKind: 'battle', lastGold: 0, log: '', banner: '', potions: [], potionCap: 3,
  floaters: [], shakeUid: null, sticky: false,
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = mulberry32(seed);
  G.hp = 80; G.maxHp = 80; G.gold = 60;
  G.deck = starterDeck();
  G.relics = [];
  G.potionCap = 3;
  G.potions = ['storm'];
  G.map = generateMap(G.rng);
  G.currentId = null; G.visited = [];
  G.combat = null; G.banner = ''; G.floaters = [];
  G.log = 'The tower floods below you. Choose a room to begin the climb.';
  G.screen = 'map';
}

function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'salt') { G.maxHp += 8; G.hp += 8; }
  if (id === 'wickoil') { G.hp = Math.min(G.maxHp, G.hp + 6); G.gold += 10; }
  if (id === 'pockets') { G.potionCap = 4; gainPotion(G, randomPotion(G.rng)); }
}

function randomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
  return pool.length ? pool[Math.floor(G.rng() * pool.length)] : null;
}

G.onCombatWon = function onCombatWon() {
  if (G.roomKind === 'boss') { G.screen = 'win'; return; }
  const elite = G.roomKind === 'elite';
  const boss1 = G.roomKind === 'boss1';
  if (boss1) G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.25));
  const relic = (elite || boss1) ? randomRelic() : (G.rng() < 0.18 ? randomRelic() : null);
  if (relic) gainRelic(relic);
  let potion = null;
  if ((elite || boss1 || G.rng() < 0.32)) {
    const id = randomPotion(G.rng);
    if (gainPotion(G, id)) potion = id;
  }
  G.reward = { choices: rewardPool(G.rng, 3, elite || boss1), relic, potion };
  G.screen = 'reward';
};

const EVENTS = [
  { title: '❓ The Sunken Chapel', body: 'A bell tolls under the water. Something glints in the flooded nave — a relic, or a trap?',
    choices: [
      { label: 'Dive for it (lose 8 HP, gain a relic)', run() { G.hp = Math.max(1, G.hp - 8); const r = randomRelic(); gainRelic(r); return r ? `You surface clutching ${RELICS[r].icon} ${RELICS[r].name}!` : 'Only silt and old bones.'; } },
      { label: 'Ring the bell (gain 40 gold)', run() { G.gold += 40; sfx.coin(); return 'A drowned congregation leaves an offering of 40 gold.'; } },
    ] },
  { title: '❓ The Gull Market', body: 'Revenant gulls haggle over a crate of storm-charged cards.',
    choices: [
      { label: 'Trade 30 gold for a rare card', run() { if (G.gold < 30) return 'The gulls laugh at your empty purse.'; G.gold -= 30; const id = rewardPool(G.rng, 1, true)[0]; G.deck.push({ id, up: false }); return `The gulls surrender ${CARDS[id].icon} ${CARDS[id].name}.`; } },
      { label: 'Share your rations (heal 12)', run() { G.hp = Math.min(G.maxHp, G.hp + 12); sfx.heal(); return 'The gulls guide you to a dry ledge. You rest.'; } },
    ] },
  { title: '❓ The Oil Slick Stair', body: 'Black oil sheets the steps. One spark could clear it — or cook you.',
    choices: [
      { label: 'Ignite it (upgrade 2 cards, lose 6 HP)', run() { G.hp = Math.max(1, G.hp - 6); let n = 0; for (const c of G.deck) { if (!c.up && n < 2) { c.up = true; n++; } } return 'The fire forges your deck stronger.'; } },
      { label: 'Climb carefully (gain 25 gold)', run() { G.gold += 25; sfx.coin(); return 'You find a drowned purse on the landing.'; } },
    ] },
  { title: "❓ The Potion Peddler's Ghost", body: 'A translucent peddler rattles a crate of glowing flasks. "One for the road, keeper?"',
    choices: [
      { label: 'Take 2 potions', run() { const got = []; for (let i = 0; i < 2; i++) { const id = randomPotion(G.rng); if (gainPotion(G, id)) got.push(`${POTIONS[id].icon} ${POTIONS[id].name}`); } return got.length ? `Your belt now holds ${got.join(' and ')}.` : 'Your potion belt is already full.'; } },
      { label: 'Drink the glowing one (heal 16)', run() { G.hp = Math.min(G.maxHp, G.hp + 16); sfx.heal(); return 'It tastes of lightning and plums. You feel wonderful.'; } },
    ] },
];

export function enterRoom(node) {
  G.currentId = node.id;
  if (!G.visited.includes(node.id)) G.visited.push(node.id);
  G.roomKind = node.kind;
  G.banner = ''; G.floaters = [];
  if (['battle', 'elite', 'boss', 'boss1'].includes(node.kind)) {
    startCombat(G, encounterFor(G.rng, node.row, node.kind));
    G.screen = 'combat';
    G.banner = node.kind === 'boss' ? '🌩️ THE STORM WARDEN — FINAL BOSS' : node.kind === 'boss1' ? '⚓ THE DROWNED ADMIRAL — BOSS I' : node.kind === 'elite' ? '👑 ELITE — relic & potion at stake!' : '⚔️ Battle!';
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
  } else if (node.kind === 'shop') {
    G.shop = {
      items: rewardPool(G.rng, 3, false).map((id) => ({
        id, sold: false,
        price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 55,
      })),
      removed: false,
    };
    G.screen = 'shop';
  } else if (node.kind === 'event') {
    G.event = EVENTS[Math.floor(G.rng() * EVENTS.length)];
    G.screen = 'event';
  }
  render();
}

function backToMap(log) {
  G.log = log || G.log;
  G.screen = 'map';
  G.banner = '';
  render();
}

function render() {
  const stage = document.getElementById('stage');
  let html = '';
  if (G.screen === 'title') html = titleHtml(G);
  else if (G.screen === 'map') html = mapHtml(G);
  else if (G.screen === 'combat') html = combatHtml(G);
  else if (G.screen === 'reward') html = rewardHtml(G);
  else if (G.screen === 'shop') html = shopHtml(G);
  else if (G.screen === 'deck') html = deckHtml(G);
  else if (G.screen === 'win') html = endHtml(G, true);
  else if (G.screen === 'lose') html = endHtml(G, false);
  else if (G.screen === 'rest') {
    html = panelHtml(G, '🔥 A Dry Landing',
      `Your lantern steadies. Rest here before the climb continues.<br>❤️ ${G.hp}/${G.maxHp} HP · 🃏 ${G.deck.length} cards`,
      `<button class="bigbtn" data-action="restheal">Rest — heal ${Math.round(G.maxHp * 0.35)} HP</button>
       <button class="bigbtn alt" data-action="restupgrade">Forge — upgrade a card</button>`);
  } else if (G.screen === 'event') {
    const buttons = G.event.choices.map((c, i) =>
      `<button class="bigbtn ${i ? 'alt' : ''}" data-action="event" data-idx="${i}">${c.label}</button>`).join('');
    html = panelHtml(G, G.event.title, G.event.body, buttons);
  }
  const floaters = G.floaters.map((f) =>
    `<div class="floater ${f.cls}" style="left:${f.x}px;top:${f.y}px">${f.text}</div>`).join('');
  const banner = G.banner ? `<div class="banner">${G.banner}</div>` : '';
  stage.innerHTML = `${backdropSvg()}<div class="sea"></div>${html}${banner}${floaters}`;
  fitStage();
  if (!G.sticky) {
    clearTimeout(render._t);
    render._t = setTimeout(() => { G.banner = ''; G.floaters = []; G.shakeUid = null; render(); }, 2400);
  }
}

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

function handleCardClick(idx) {
  const c = G.combat;
  if (!c || c.over) return;
  const def = CARDS[c.hand[idx].id];
  if (def.cost > c.energy) { G.log = 'Not enough energy!'; render(); return; }
  if (def.target === 'enemy') {
    if (c.selected === idx) { c.selected = -1; }
    else c.selected = idx;
    render();
  } else {
    playCard(G, idx, null);
    render();
  }
}

document.getElementById('stage').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const idx = Number(el.dataset.idx);
  if (action === 'start') { newRun(G.seed); render(); }
  else if (action === 'restart') { newRun((Math.random() * 1e9) | 0); render(); }
  else if (action === 'room') enterRoom(nodeById(G.map, el.dataset.id));
  else if (action === 'card') handleCardClick(idx);
  else if (action === 'enemy') {
    const c = G.combat;
    if (c && c.selected >= 0) { playCard(G, c.selected, el.dataset.uid); render(); }
  }
  else if (action === 'endturn') { endTurn(G); render(); }
  else if (action === 'potion') { if (usePotion(G, idx)) render(); }
  else if (action === 'buypotion') {
    if (G.gold >= 45 && G.potions.length < G.potionCap) {
      G.gold -= 45; const id = randomPotion(G.rng); gainPotion(G, id); sfx.coin();
      G.log = `Bought ${POTIONS[id].icon} ${POTIONS[id].name}.`;
    }
    render();
  }
  else if (action === 'reward') {
    const id = G.reward.choices[idx];
    G.deck.push({ id, up: false });
    backToMap(`${CARDS[id].icon} ${CARDS[id].name} added to your deck (${G.deck.length} cards). Choose the next room.`);
  }
  else if (action === 'skipreward') backToMap('You leave the cards to the tide. Choose the next room.');
  else if (action === 'restheal') {
    const healed = Math.min(G.maxHp - G.hp, Math.round(G.maxHp * 0.35));
    G.hp += healed; sfx.heal();
    backToMap(`Rested. +${healed} HP (now ${G.hp}/${G.maxHp}). The boss waits above.`);
  }
  else if (action === 'restupgrade') {
    const card = G.deck.find((c) => !c.up && CARDS[c.id].rarity !== 'starter') || G.deck.find((c) => !c.up);
    if (card) { card.up = true; backToMap(`Forged ${CARDS[card.id].icon} ${CARDS[card.id].name}+ at the landing fire.`); }
    else backToMap('Every card already shines.');
  }
  else if (action === 'event') {
    const result = G.event.choices[idx].run();
    backToMap(result);
  }
  else if (action === 'buycard') {
    const item = G.shop.items[idx];
    if (!item.sold && G.gold >= item.price) {
      G.gold -= item.price; item.sold = true;
      G.deck.push({ id: item.id, up: false }); sfx.coin();
      G.log = `Bought ${CARDS[item.id].name}.`;
    } else G.log = 'Not enough gold!';
    render();
  }
  else if (action === 'removecard') {
    if (G.gold >= 50 && !G.shop.removed && G.deck.length > 5) {
      G.gold -= 50; G.shop.removed = true;
      const i = G.deck.findIndex((c) => c.id === 'strike' || c.id === 'guard');
      const removed = G.deck.splice(i >= 0 ? i : 0, 1)[0];
      G.log = `The peddler eats your ${CARDS[removed.id].name}. Deck: ${G.deck.length} cards.`;
    }
    render();
  }
  else if (action === 'leaveshop') backToMap('The peddler rows away into the mist.');
  else if (action === 'deck') { G.prevScreen = G.screen; G.screen = 'deck'; render(); }
  else if (action === 'back') { G.screen = G.prevScreen; render(); }
  else if (action === 'mute') { setMuted(!isMuted()); render(); }
});

addEventListener('keydown', (ev) => {
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { newRun(G.seed); render(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  const c = G.combat;
  if (ev.key >= '1' && ev.key <= '9') {
    const idx = Number(ev.key) - 1;
    if (idx < c.hand.length) handleCardClick(idx);
  } else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
    ev.preventDefault(); endTurn(G); render();
  } else if (ev.key === 'Escape') { c.selected = -1; render(); }
});

newRun(G.seed);
G.screen = 'title';
const shot = params.get('shot');
if (shot) {
  G.sticky = true;
  stageShot(G, shot, { enterRoom, gainRelic });
}
render();
export { G, render };
