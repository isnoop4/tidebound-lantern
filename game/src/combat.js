// Turn engine: energy, hand, statuses, combos, enemy intents.
// Wet + lightning chains to everyone; Oil + fire ignites.

import { cardDef } from './cards.js';
import { ENEMIES, makeEnemy, intentOf } from './enemies.js';
import { sfx } from './audio.js';

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function enemyCenterX(combat, enemy) {
  const alive = combat.enemies;
  const i = alive.indexOf(enemy);
  const spots = { 1: [920], 2: [730, 1040], 3: [610, 880, 1150], 4: [540, 770, 1000, 1190] };
  return (spots[alive.length] || spots[3])[i] || 880;
}

export function startCombat(G, enemies) {
  const c = {
    enemies, hand: [], drawPile: shuffle(G.rng, G.deck.map((d) => ({ ...d }))),
    discard: [], exhaustPile: [], energy: 3, maxEnergy: 3, block: 0, str: 0,
    heroWeak: 0, turn: 1, selected: -1, powers: {}, over: false, kind: G.roomKind,
  };
  G.combat = c;
  if (G.relics.includes('oilskin')) c.block += 7;
  if (G.relics.includes('anchorcharm')) c.str += 1;
  if (G.relics.includes('feather')) c.energy += 1;
  drawCards(G, 5 + (G.relics.includes('compass') ? 1 : 0));
  G.log = 'Your turn — click a card, then a target. Keys 1–5 play, E ends turn.';
  return c;
}

export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(G.rng, c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function floatAt(G, text, cls, x, y) {
  G.floaters.push({ text, cls, x, y, id: Math.random().toString(36).slice(2) });
  if (G.floaters.length > 14) G.floaters.shift();
}

export function damageEnemy(G, enemy, raw, opts = {}) {
  const c = G.combat;
  if (enemy.hp <= 0) return 0;
  let amount = raw + (opts.fromCard ? c.str : 0);
  if (opts.fromCard && c.heroWeak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  if (enemy.boss && G.relics.includes('wardkey')) amount = Math.floor(amount * 1.25);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  const x = enemyCenterX(c, enemy);
  if (dealt > 0) floatAt(G, `-${dealt}`, opts.cls || '', x, 300);
  else floatAt(G, 'Blocked!', 'blocked', x, 300);
  G.shakeUid = enemy.uid;
  if (enemy.boss && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.str += 3;
    G.banner = `⚠️ ${enemy.name} RAGES — +3 Strength!`;
    sfx.hurt();
  }
  return dealt;
}

function chainLightning(G, target, base) {
  const c = G.combat;
  const bonus = (c.powers.tempest ? 5 : 0) + (G.relics.includes('stormglass') ? 3 : 0);
  G.banner = `⚡ WET + LIGHTNING — CHAIN ${base + bonus} TO ALL!`;
  sfx.chain();
  for (const e of c.enemies) if (e.hp > 0) damageEnemy(G, e, base + bonus, {});
  target.wet = Math.max(0, target.wet - 1);
}

function igniteOil(G, target, base) {
  const c = G.combat;
  const bonus = (G.relics.includes('embercore') ? 4 : 0) + (c.powers.ember ? 4 : 0);
  G.banner = `🔥 OIL + FIRE — IGNITE ${base + bonus}!`;
  sfx.ignite();
  damageEnemy(G, target, base + bonus, {});
  target.oil = 0;
}

export function playCard(G, handIdx, targetUid) {
  const c = G.combat;
  const card = c.hand[handIdx];
  if (!card || c.over) return false;
  const def = cardDef(card);
  if (def.cost > c.energy) { G.log = 'Not enough energy!'; return false; }
  const target = c.enemies.find((e) => e.uid === targetUid && e.hp > 0)
    || c.enemies.find((e) => e.hp > 0);
  if (def.target === 'enemy' && !target) return false;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  const fx = def.fx;
  sfx.card();
  if (fx.power) {
    c.powers[fx.power] = true;
    G.banner = `${def.icon} ${def.name} lit!`;
    if (fx.power === 'lantern') c.block += 4;
  }
  if (fx.block) { c.block += fx.block; sfx.block(); floatAt(G, `+${fx.block} 🛡️`, 'blocked', 185, 330); }
  if (fx.str) c.str += fx.str;
  if (fx.heal) {
    const healed = Math.min(G.maxHp - G.hp, fx.heal);
    G.hp += healed; sfx.heal(); floatAt(G, `+${healed} HP`, 'heal', 185, 300);
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.dmg && target) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) damageEnemy(G, target, fx.dmg, { fromCard: true });
    sfx.hit();
  }
  if (fx.allDmg) { for (const e of c.enemies) if (e.hp > 0) damageEnemy(G, e, fx.allDmg, { fromCard: true }); sfx.hit(); }
  if (target) {
    if (fx.wet) target.wet += fx.wet;
    if (fx.oil) target.oil += fx.oil;
    if (fx.weak) target.weak += fx.weak;
    if (fx.vuln) target.vuln += fx.vuln;
  }
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (fx.allWet) e.wet += fx.allWet;
    if (fx.allOil) e.oil += fx.allOil;
    if (fx.allWeak) e.weak += fx.allWeak;
  }
  if (fx.chain && target && target.wet > 0 && target.hp > 0) chainLightning(G, target, fx.chain);
  if (fx.ignite && target && target.oil > 0 && target.hp > 0) igniteOil(G, target, fx.ignite);
  if (fx.igniteAll) {
    for (const e of [...c.enemies]) if (e.hp > 0 && e.oil > 0) igniteOil(G, e, fx.igniteAll);
  }
  if (fx.draw) drawCards(G, fx.draw);
  if (fx.exhaust || fx.power) c.exhaustPile.push(card); else c.discard.push(card);
  G.log = `Played ${def.name}.`;
  checkCombatEnd(G);
  return true;
}

export function damageHero(G, raw, source) {
  const c = G.combat;
  let amount = raw;
  if (source && source.weak > 0) amount = Math.floor(amount * 0.75);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.hp = Math.max(0, G.hp - dealt);
  if (dealt > 0) { floatAt(G, `-${dealt}`, 'hurt', 185, 300); sfx.hurt(); }
  else floatAt(G, 'Blocked!', 'blocked', 185, 330);
  return dealt;
}

export function endTurn(G) {
  const c = G.combat;
  if (c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  G.banner = '🌩️ Enemy turn…';
  sfx.turn();
  for (const enemy of [...c.enemies]) {
    if (enemy.hp <= 0 || G.hp <= 0) continue;
    const it = intentOf(enemy);
    enemy.block = 0;
    if (it.k === 'attack') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h++) damageHero(G, it.v + enemy.str, enemy);
    } else if (it.k === 'guard') {
      enemy.block += it.v;
      floatAt(G, `+${it.v} 🛡️`, 'blocked', enemyCenterX(c, enemy), 300);
    } else if (it.k === 'buff') {
      enemy.str += it.v;
      floatAt(G, `+${it.v} Str`, 'hurt', enemyCenterX(c, enemy), 300);
    } else if (it.k === 'summon') {
      if (c.enemies.filter((e) => e.hp > 0).length < 4) {
        const wisp = makeEnemy(ENEMIES.wisp, 'wisp' + Math.floor(G.rng() * 1e6), 0);
        c.enemies.push(wisp);
        G.banner = '🌀 A Drowned Wisp rises!';
      }
    } else if (it.k === 'debuff') {
      c.heroWeak += it.v;
      floatAt(G, `Weak ${it.v}`, 'hurt', 185, 300);
    }
    enemy.intentIdx += 1;
    if (enemy.wet > 0) enemy.wet -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
  }
  if (G.hp <= 0) { c.over = true; G.screen = 'lose'; sfx.defeat(); return; }
  c.turn += 1;
  c.block = (c.powers.lantern ? 4 : 0) + (G.relics.includes('ironkeel') ? 3 : 0);
  if (c.powers.tide) for (const e of c.enemies) if (e.hp > 0) e.wet += 1;
  if (c.powers.dawn) G.hp = Math.min(G.maxHp, G.hp + 3);
  c.energy = c.maxEnergy;
  if (c.heroWeak > 0) c.heroWeak -= 1;
  drawCards(G, 5);
  G.banner = `🏮 Turn ${c.turn} — your move`;
  G.log = 'Your turn. Read the intents, then plan the combo.';
  checkCombatEnd(G);
}

export function checkCombatEnd(G) {
  const c = G.combat;
  if (!c || c.over) return false;
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    const gold = c.enemies.reduce((sum, e) => sum + e.gold, 0);
    G.gold += gold;
    G.hp = Math.min(G.maxHp, G.hp + 7 + (G.relics.includes('tidepearl') ? 3 : 0)); // lantern rekindles
    G.lastGold = gold;
    sfx.victory(); sfx.coin();
    G.onCombatWon();
    return true;
  }
  return false;
}
