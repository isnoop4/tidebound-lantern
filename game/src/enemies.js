// Storm-creatures of the drowned coast: 11 enemies, 3 elites, 2 bosses.
// Each has an intent pattern the player can read and plan around: guard
// turns waste attacks, charge turns telegraph the big hit, summoners
// must die first.

import { ADMIRAL, WARDEN, bossForKind } from './bosses.js';

export const BOSS = WARDEN;
export { ADMIRAL };

export const ENEMIES = {
  hound:    { name: 'Brine Hound', hp: 28, shape: 'hound', hue: '#3e7ea6', gold: 12,
              pattern: [{ k: 'attack', v: 6 }, { k: 'attack', v: 8 }, { k: 'buff', v: 2 }] },
  gull:     { name: 'Gull Revenant', hp: 24, shape: 'gull', hue: '#b8c9d4', gold: 11,
              pattern: [{ k: 'attack', v: 5, hits: 2 }, { k: 'debuff', v: 1 }, { k: 'attack', v: 9 }] },
  crab:     { name: 'Rust Crab', hp: 38, shape: 'crab', hue: '#c46a3a', gold: 14,
              pattern: [{ k: 'guard', v: 10 }, { k: 'attack', v: 10 }, { k: 'guard', v: 8 }, { k: 'attack', v: 7 }] },
  bell:     { name: 'Drowned Bellringer', hp: 34, shape: 'bell', hue: '#8a7a3a', gold: 16,
              pattern: [{ k: 'summon' }, { k: 'attack', v: 5 }, { k: 'buff', v: 2 }, { k: 'attack', v: 7 }] },
  eel:      { name: 'Eel Wraith', hp: 27, shape: 'eel', hue: '#4aa68a', gold: 13,
              pattern: [{ k: 'attack', v: 5 }, { k: 'attack', v: 5 }, { k: 'charge' }, { k: 'attack', v: 15, big: true }] },
  golem:    { name: 'Tar Golem', hp: 44, shape: 'golem', hue: '#4a4238', gold: 18,
              pattern: [{ k: 'attack', v: 9 }, { k: 'guard', v: 12 }, { k: 'attack', v: 11 }] },
  archer:   { name: 'Mist Archer', hp: 25, shape: 'archer', hue: '#7a8ab8', gold: 13,
              pattern: [{ k: 'debuff', v: 1 }, { k: 'attack', v: 10 }, { k: 'attack', v: 6 }] },
  brute:    { name: 'Kelp Brute', hp: 41, shape: 'brute', hue: '#3a7a4a', gold: 17,
              pattern: [{ k: 'buff', v: 3 }, { k: 'attack', v: 11 }, { k: 'attack', v: 8 }] },
  wisp:     { name: 'Drowned Wisp', hp: 16, shape: 'wisp', hue: '#6fd8e8', gold: 4,
              pattern: [{ k: 'attack', v: 5 }, { k: 'attack', v: 5 }] },
  serpent:  { name: 'Storm Serpent', hp: 36, shape: 'serpent', hue: '#7a4ae8', gold: 19,
              pattern: [{ k: 'attack', v: 7, hits: 2 }, { k: 'charge' }, { k: 'attack', v: 16, big: true }] },
  mimic:    { name: 'Lantern Mimic', hp: 33, shape: 'mimic', hue: '#c98a2a', gold: 24,
              pattern: [{ k: 'guard', v: 8 }, { k: 'attack', v: 12 }, { k: 'debuff', v: 1 }] },
};

export const ELITES = {
  captain:  { name: 'Captain of Wrecks', hp: 78, shape: 'captain', hue: '#6e3a5e', gold: 38, elite: true,
              pattern: [{ k: 'attack', v: 10 }, { k: 'summon' }, { k: 'charge' }, { k: 'attack', v: 18, big: true }, { k: 'guard', v: 14 }] },
  herald:   { name: 'Storm Herald', hp: 72, shape: 'herald', hue: '#3a5e9c', gold: 38, elite: true,
              pattern: [{ k: 'buff', v: 3 }, { k: 'attack', v: 7, hits: 2 }, { k: 'debuff', v: 2 }, { k: 'attack', v: 14 }] },
  choir:    { name: 'The Drowned Choir', hp: 84, shape: 'choir', hue: '#5e7a8a', gold: 42, elite: true,
              pattern: [{ k: 'summon' }, { k: 'attack', v: 6, hits: 2 }, { k: 'guard', v: 16 }, { k: 'attack', v: 13 }] },
};


export function makeEnemy(def, id, floorScale = 0) {
  const hp = Math.round(def.hp * (1 + floorScale));
  return {
    uid: id, name: def.name, shape: def.shape, hue: def.hue, gold: def.gold,
    elite: !!def.elite, boss: !!def.boss, pattern: def.pattern,
    hp, maxHp: hp, block: 0, str: 0, wet: 0, oil: 0, weak: 0, vuln: 0,
    intentIdx: 0, phase2: false,
  };
}

export function intentOf(enemy) {
  return enemy.pattern[enemy.intentIdx % enemy.pattern.length];
}

export function intentLabel(enemy) {
  const it = intentOf(enemy);
  const dmg = (it.v || 0) + enemy.str;
  switch (it.k) {
    case 'attack': return { cls: it.big ? 'big' : 'attack', icon: '⚔️',
      text: `${it.label || 'Attack'} ${dmg}${it.hits ? '×' + it.hits : ''}` };
    case 'guard': return { cls: 'guard', icon: '🛡️', text: `Guard +${it.v}` };
    case 'buff': return { cls: 'buff', icon: '⬆️', text: `Buff +${it.v} Str` };
    case 'summon': return { cls: 'summon', icon: '🌀', text: 'Summon Wisp' };
    case 'debuff': return { cls: 'debuff', icon: '🌫️', text: `Weaken you ${it.v}` };
    case 'charge': return { cls: 'big', icon: '⚠️', text: 'Charging…' };
    default: return { cls: 'attack', icon: '?', text: it.k };
  }
}

export function encounterFor(rng, row, kind) {
  const scale = row * 0.014;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss' || kind === 'boss1') return [makeEnemy(bossForKind(kind), kind, 0)];
  if (kind === 'elite') {
    const def = pick(Object.values(ELITES));
    return [makeEnemy(def, 'elite', scale * 0.6)];
  }
  const early = ['hound', 'gull', 'crab', 'wisp'];
  const mid = ['hound', 'gull', 'crab', 'bell', 'eel', 'archer', 'mimic'];
  const late = ['bell', 'eel', 'golem', 'archer', 'brute', 'crab', 'serpent', 'mimic'];
  const pool = row <= 2 ? early : row <= 8 ? mid : late;
  const count = row <= 3 ? 2 : (rng() < 0.32 ? 3 : 2);
  const foes = [];
  for (let i = 0; i < count; i++) {
    foes.push(makeEnemy(ENEMIES[pick(pool)], 'e' + i, scale));
  }
  return foes;
}
