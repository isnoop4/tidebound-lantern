// Card and relic definitions for Tidebound Lantern: 43 cards, 12 relics.
// Combo core: WET enemies take chain lightning; OILY enemies ignite.
// Tide, Anchor, Lantern-light and Gull cards feed those two combos.
// Effects are data; combat.js resolves them in a fixed order.

export const CARDS = {
  // --- starter deck ---
  strike:   { name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'starter', icon: '🏮', target: 'enemy',
              fx: { dmg: 7 }, text: 'Deal <b>7</b> damage.' },
  guard:    { name: 'Tide Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🌊', target: 'self',
              fx: { block: 7 }, text: 'Gain <b>7 Block</b>.' },
  soak:     { name: 'Soak', cost: 1, type: 'attack', rarity: 'starter', icon: '💧', target: 'enemy',
              fx: { dmg: 3, wet: 2 }, text: 'Deal <b>3</b>. Apply <b>2 Wet</b>.' },
  ember:    { name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'starter', icon: '🔥', target: 'enemy',
              fx: { dmg: 4, oil: 1 }, text: 'Deal <b>4</b>. Apply <b>1 Oil</b>.' },

  // --- commons: set up and cash in combos ---
  brine:    { name: 'Brine Slash', cost: 1, type: 'attack', rarity: 'common', icon: '🗡️', target: 'enemy',
              fx: { dmg: 8 }, text: 'Deal <b>8</b> damage.' },
  splash:   { name: 'Splash!', cost: 0, type: 'skill', rarity: 'common', icon: '🪣', target: 'enemy',
              fx: { wet: 2, draw: 1 }, text: 'Apply <b>2 Wet</b>. Draw <b>1</b>.' },
  oilslick: { name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common', icon: '🛢️', target: 'enemy',
              fx: { oil: 2, weak: 1 }, text: 'Apply <b>2 Oil</b> and <b>1 Weak</b>.' },
  candle:   { name: 'Candle Shield', cost: 1, type: 'skill', rarity: 'common', icon: '🕯️', target: 'self',
              fx: { block: 8 }, text: 'Gain <b>8 Block</b>.' },
  quickwick:{ name: 'Quick Wick', cost: 0, type: 'skill', rarity: 'common', icon: '✨', target: 'self',
              fx: { draw: 2, exhaust: true }, text: 'Draw <b>2</b>. Exhaust.' },
  anchor:   { name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common', icon: '⚓', target: 'enemy',
              fx: { dmg: 12, weak: 1 }, text: 'Deal <b>12</b>. Apply <b>1 Weak</b>.' },
  gale:     { name: 'Gale Push', cost: 1, type: 'attack', rarity: 'common', icon: '💨', target: 'enemy',
              fx: { dmg: 5, weak: 2 }, text: 'Deal <b>5</b>. Apply <b>2 Weak</b>.' },
  mend:     { name: 'Mend the Wick', cost: 1, type: 'skill', rarity: 'common', icon: '🩹', target: 'self',
              fx: { heal: 5, exhaust: true }, text: 'Heal <b>5 HP</b>. Exhaust.' },
  chainspark:{ name: 'Chain Spark', cost: 1, type: 'attack', rarity: 'common', icon: '⚡', target: 'enemy',
              fx: { dmg: 4, chain: 8 }, text: 'Deal <b>4</b>. <b>WET?</b> Chain <b>+8</b> to all.' },
  emberburst:{ name: 'Ember Burst', cost: 1, type: 'attack', rarity: 'common', icon: '💥', target: 'enemy',
              fx: { dmg: 5, ignite: 9 }, text: 'Deal <b>5</b>. <b>OILY?</b> Ignite <b>+9</b>.' },
  harpoon:  { name: 'Harpoon', cost: 1, type: 'attack', rarity: 'common', icon: '🎯', target: 'enemy',
              fx: { dmg: 7, vuln: 1 }, text: 'Deal <b>7</b>. Apply <b>1 Vulnerable</b>.' },
  brace:    { name: 'Brace for Surf', cost: 0, type: 'skill', rarity: 'common', icon: '🧱', target: 'self',
              fx: { block: 4 }, text: 'Gain <b>4 Block</b>.' },
  riptide:  { name: 'Riptide Current', cost: 1, type: 'attack', rarity: 'common', icon: '🌊', target: 'enemy',
              fx: { dmg: 6, wet: 1 }, text: 'Deal <b>6</b>. Apply <b>1 Wet</b>.' },
  flare:    { name: 'Lantern Flare', cost: 1, type: 'skill', rarity: 'common', icon: '🏮', target: 'self',
              fx: { block: 5, draw: 1 }, text: 'Gain <b>5 Block</b>. Draw <b>1</b>.' },
  gullfriend:{ name: 'Gull Friend', cost: 1, type: 'attack', rarity: 'common', icon: '🕊️', target: 'enemy',
              fx: { dmg: 4, hits: 2 }, text: 'Your gull pecks for <b>4</b> ×2.' },
  saltspray:{ name: 'Salt Spray', cost: 1, type: 'attack', rarity: 'common', icon: '🧂', target: 'all',
              fx: { allDmg: 3, allWet: 1 }, text: 'Deal <b>3</b> to <b>ALL</b>. Apply <b>1 Wet</b> to all.' },

  // --- uncommons ---
  rod:      { name: 'Lightning Rod', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌩️', target: 'enemy',
              fx: { dmg: 10, chain: 6, draw: 1 }, text: 'Deal <b>10</b>, draw <b>1</b>. <b>WET?</b> Chain <b>+6</b>.' },
  tarwave:  { name: 'Tar Wave', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌑', target: 'all',
              fx: { allDmg: 4, allOil: 1 }, text: 'Deal <b>4</b> to <b>ALL</b>. Apply <b>1 Oil</b> to all.' },
  breakwater:{ name: 'Breakwater', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🏰', target: 'self',
              fx: { block: 14, draw: 1 }, text: 'Gain <b>14 Block</b>. Draw <b>1</b>.' },
  secondwind:{ name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🍃', target: 'self',
              fx: { draw: 3, exhaust: true }, text: 'Draw <b>3</b>. Exhaust.' },
  heavyanchor:{ name: 'Heavy Anchor', cost: 2, type: 'attack', rarity: 'uncommon', icon: '⚓', target: 'enemy',
              fx: { dmg: 17 }, text: 'Deal <b>17</b> damage.' },
  squall:   { name: 'Squall', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌀', target: 'all',
              fx: { allDmg: 7, allWet: 1 }, text: 'Deal <b>7</b> to <b>ALL</b>. Apply <b>1 Wet</b> to all.' },
  stormlantern:{ name: 'Storm Lantern', cost: 2, type: 'power', rarity: 'uncommon', icon: '🔆', target: 'self',
              fx: { power: 'lantern' }, text: '<b>Power:</b> gain <b>4 Block</b> each turn.' },
  oilfire:  { name: 'Oilfire', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🔥', target: 'all',
              fx: { allDmg: 3, igniteAll: 7 }, text: 'Deal <b>3</b> to <b>ALL</b>. <b>OILY?</b> Ignite <b>+7</b>.' },
  riposte:  { name: 'Lantern Riposte', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🪔', target: 'self',
              fx: { block: 5, str: 1 }, text: 'Gain <b>5 Block</b> and <b>1 Strength</b>.' },
  surge:    { name: 'Surge', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🔋', target: 'self',
              fx: { energy: 1, exhaust: true }, text: 'Gain <b>1 Energy</b>. Exhaust.' },
  anchorchain:{ name: 'Anchor Chain', cost: 2, type: 'attack', rarity: 'uncommon', icon: '⛓️', target: 'enemy',
              fx: { dmg: 9, vuln: 2 }, text: 'Deal <b>9</b>. Apply <b>2 Vulnerable</b>.' },
  tidecaller:{ name: 'Tidecaller', cost: 1, type: 'power', rarity: 'uncommon', icon: '🐚', target: 'self',
              fx: { power: 'tide' }, text: '<b>Power:</b> each turn, apply <b>1 Wet</b> to <b>ALL</b>.' },
  emberlantern:{ name: 'Ember Lantern', cost: 1, type: 'power', rarity: 'uncommon', icon: '🪔', target: 'self',
              fx: { power: 'ember' }, text: '<b>Power:</b> Ignite deals <b>+4</b> more.' },
  crosswind:{ name: 'Crosswind Cut', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🍃', target: 'enemy',
              fx: { dmg: 7, weak: 1, draw: 1 }, text: 'Deal <b>7</b>, draw <b>1</b>. Apply <b>1 Weak</b>.' },
  deepbreath:{ name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🫧', target: 'self',
              fx: { heal: 4, draw: 2, exhaust: true }, text: 'Heal <b>4</b>. Draw <b>2</b>. Exhaust.' },
  oilrain:  { name: 'Oil Rain', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🌧️', target: 'all',
              fx: { allOil: 2, allWeak: 1 }, text: 'Apply <b>2 Oil</b> and <b>1 Weak</b> to <b>ALL</b>.' },

  // --- rares ---
  tempest:  { name: 'Tempest Heart', cost: 2, type: 'power', rarity: 'rare', icon: '💙', target: 'self',
              fx: { power: 'tempest' }, text: '<b>Power:</b> Chain deals <b>+5</b> more.' },
  bell:     { name: 'Leviathan Bell', cost: 3, type: 'attack', rarity: 'rare', icon: '🔔', target: 'all',
              fx: { allDmg: 14, allWeak: 2 }, text: 'Deal <b>14</b> to <b>ALL</b>. Apply <b>2 Weak</b> to all.' },
  phoenix:  { name: 'Phoenix Wick', cost: 2, type: 'skill', rarity: 'rare', icon: '🦅', target: 'self',
              fx: { heal: 12, draw: 2, exhaust: true }, text: 'Heal <b>12</b>. Draw <b>2</b>. Exhaust.' },
  perfectstorm:{ name: 'Perfect Storm', cost: 2, type: 'attack', rarity: 'rare', icon: '⛈️', target: 'enemy',
              fx: { dmg: 6, hits: 3, chain: 5 }, text: 'Deal <b>6</b> ×3. <b>WET?</b> Chain <b>+5</b>.' },
  lighthouse:{ name: 'Lighthouse Beam', cost: 3, type: 'attack', rarity: 'rare', icon: '🔦', target: 'enemy',
              fx: { dmg: 24, vuln: 2 }, text: 'Deal <b>24</b>. Apply <b>2 Vulnerable</b>.' },
  maelstrom:{ name: 'Maelstrom', cost: 3, type: 'attack', rarity: 'rare', icon: '🌀', target: 'all',
              fx: { allDmg: 10, allWet: 2 }, text: 'Deal <b>10</b> to <b>ALL</b>. Apply <b>2 Wet</b> to all.' },
  dawnlantern:{ name: 'Dawn Lantern', cost: 2, type: 'power', rarity: 'rare', icon: '🌅', target: 'self',
              fx: { power: 'dawn' }, text: '<b>Power:</b> heal <b>3 HP</b> each turn.' },
  gullstorm:{ name: 'Gull Storm', cost: 2, type: 'attack', rarity: 'rare', icon: '🕊️', target: 'enemy',
              fx: { dmg: 5, hits: 4 }, text: 'The flock strikes for <b>5</b> ×4.' },
};

export const RELICS = {
  compass:  { name: 'Brass Compass', icon: '🧭', text: 'Draw +1 on turn 1.' },
  salt:     { name: 'Salt Charm', icon: '🧂', text: '+8 Max HP, heal 8.' },
  stormglass:{ name: 'Storm Glass', icon: '🔮', text: 'Chain deals +3.' },
  oilskin:  { name: 'Oilskin Coat', icon: '🧥', text: 'Start combat with 7 Block.' },
  feather:  { name: 'Gull Feather', icon: '🪶', text: '+1 Energy on turn 1.' },
  embercore:{ name: 'Ember Core', icon: '🌋', text: 'Ignite deals +4.' },
  tidepearl:{ name: 'Tide Pearl', icon: '🦪', text: 'Heal 3 after each fight.' },
  anchorcharm:{ name: 'Anchor Charm', icon: '⚓', text: 'Start combat with 1 Strength.' },
  wickoil:  { name: 'Wick Oil', icon: '🫙', text: 'Heal 6 now. +10 gold.' },
  wardkey:  { name: "Warden's Key", icon: '🗝️', text: 'Boss takes +25% damage.' },
  pockets:  { name: 'Deep Pockets', icon: '🧪', text: '+1 potion slot. Gain a potion.' },
  ironkeel: { name: 'Iron Keel', icon: '🛡️', text: 'Gain 3 Block each turn.' },
};

export function starterDeck() {
  return ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'soak', 'ember']
    .map((id) => ({ id, up: false }));
}

const UPGRADE_BUMPS = { dmg: 3, allDmg: 3, block: 4, chain: 3, ignite: 4, igniteAll: 4, heal: 4 };

export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.up) return base;
  const fx = { ...base.fx };
  let text = base.text;
  // Bump each printed number by the same amount its effect grows, so the
  // card face never lies (Chain Spark+ really chains for the printed +11).
  for (const [key, bump] of Object.entries(UPGRADE_BUMPS)) {
    if (!fx[key]) continue;
    const before = fx[key];
    fx[key] += bump;
    text = text.replace(new RegExp(`(^|[^0-9])${before}(?![0-9])`),
      (m, lead) => `${lead}${before + bump}`);
  }
  return { ...base, name: base.name + '+', fx, text };
}

export function rewardPool(rng, count, elite) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const picks = [];
  while (picks.length < count) {
    const roll = rng();
    const want = elite ? (roll < 0.35 ? 'rare' : 'uncommon')
      : (roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common');
    const pool = ids.filter((id) => CARDS[id].rarity === want && !picks.includes(id));
    if (!pool.length) continue;
    picks.push(pool[Math.floor(rng() * pool.length)]);
  }
  return picks;
}
