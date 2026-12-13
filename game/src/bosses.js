// The two bosses of the climb: the Drowned Admiral holds floor 8,
// the Storm Warden waits on the roof at floor 15. Both telegraph
// their big hit with a charge turn, and rage below half HP.

export const ADMIRAL = {
  name: 'THE DROWNED ADMIRAL', hp: 118, shape: 'admiral', hue: '#6e3a5e', gold: 60, boss: true,
  pattern: [
    { k: 'attack', v: 9 }, { k: 'summon' }, { k: 'guard', v: 14 },
    { k: 'charge' }, { k: 'attack', v: 16, big: true, label: 'Broadside' },
    { k: 'buff', v: 2 }, { k: 'attack', v: 6, hits: 2 },
  ],
};

export const WARDEN = {
  name: 'THE STORM WARDEN', hp: 165, shape: 'warden', hue: '#2a4a7a', gold: 0, boss: true,
  pattern: [
    { k: 'attack', v: 10 }, { k: 'summon' }, { k: 'charge' },
    { k: 'attack', v: 18, big: true, label: 'Storm Surge' },
    { k: 'guard', v: 18 }, { k: 'buff', v: 3 }, { k: 'attack', v: 8, hits: 2 },
  ],
};

export function bossForKind(kind) {
  return kind === 'boss1' ? ADMIRAL : WARDEN;
}
