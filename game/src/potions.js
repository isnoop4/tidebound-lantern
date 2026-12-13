// Potion belt: 3 slots (4 with Deep Pockets), 6 potion types.
// Potions are free to use in combat and feed the Wet/Oil combos:
// storm chains through Wet foes, ember ignites Oily ones.

import { damageEnemy, drawCards, checkCombatEnd } from './combat.js';
import { sfx } from './audio.js';

export const POTIONS = {
  storm:   { name: 'Storm Potion', icon: '⚡', text: 'Chain 14 to ALL (20 if any is WET).' },
  ember:   { name: 'Ember Flask', icon: '🔥', text: 'Ignite: OILY foes take 18, others 8.' },
  tide:    { name: 'Tide Potion', icon: '💧', text: 'Apply 2 Wet to ALL. Draw 2.' },
  iron:    { name: 'Iron Potion', icon: '🛡️', text: 'Gain 16 Block.' },
  swift:   { name: 'Swift Potion', icon: '💨', text: 'Gain 2 Energy. Draw 2.' },
  mending: { name: 'Mending Potion', icon: '❤️', text: 'Heal 18 HP.' },
};

export function randomPotion(rng) {
  const ids = Object.keys(POTIONS);
  return ids[Math.floor(rng() * ids.length)];
}

export function gainPotion(G, id) {
  if (!id || G.potions.length >= G.potionCap) return false;
  G.potions.push(id);
  return true;
}

export function potionBeltHtml(G) {
  const slots = [];
  for (let i = 0; i < G.potionCap; i++) {
    const id = G.potions[i];
    if (id) {
      const p = POTIONS[id];
      slots.push(`<button class="potion" data-action="potion" data-idx="${i}"
        title="${p.name}: ${p.text} (click in combat to use)">${p.icon}<small>${p.name.split(' ')[0]}</small></button>`);
    } else {
      slots.push('<div class="potion empty" title="Empty potion slot">🧪<small>empty</small></div>');
    }
  }
  return `<div class="potions"><span class="cap">POTIONS</span>${slots.join('')}</div>`;
}

export function usePotion(G, idx) {
  const c = G.combat;
  const id = G.potions[idx];
  if (!id || !c || c.over || G.screen !== 'combat') return false;
  G.potions.splice(idx, 1);
  const p = POTIONS[id];
  G.banner = `${p.icon} ${p.name}!`;
  sfx.card();
  if (id === 'storm') {
    const wet = c.enemies.some((e) => e.hp > 0 && e.wet > 0);
    const dmg = wet ? 20 : 14;
    G.banner = `⚡ STORM POTION — CHAIN ${dmg} TO ALL!`;
    sfx.chain();
    for (const e of c.enemies) if (e.hp > 0) damageEnemy(G, e, dmg, {});
  } else if (id === 'ember') {
    G.banner = '🔥 EMBER FLASK — IGNITE!';
    sfx.ignite();
    for (const e of c.enemies) {
      if (e.hp <= 0) continue;
      damageEnemy(G, e, e.oil > 0 ? 18 : 8, {});
      e.oil = 0;
    }
  } else if (id === 'tide') {
    for (const e of c.enemies) if (e.hp > 0) e.wet += 2;
    drawCards(G, 2);
  } else if (id === 'iron') {
    c.block += 16;
    sfx.block();
  } else if (id === 'swift') {
    c.energy += 2;
    drawCards(G, 2);
  } else if (id === 'mending') {
    G.hp = Math.min(G.maxHp, G.hp + 18);
    sfx.heal();
  }
  G.log = `Used ${p.name}.`;
  checkCombatEnd(G);
  return true;
}
