// All screens as HTML strings: combat, map, reward draft, rest, shop,
// event, title, win/lose. Creatures and the keeper are inline SVG.

import { CARDS, RELICS, cardDef } from './cards.js';
import { intentLabel } from './enemies.js';
import { ROOM_META, reachableFrom } from './map.js';
import { isMuted } from './audio.js';

export function heroSvg(size = 215) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <ellipse cx="100" cy="186" rx="58" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M100 22 L138 74 L150 184 L50 184 L62 74 Z" fill="#14506e" stroke="#0a2c40" stroke-width="4"/>
    <path d="M100 22 L138 74 L128 184 L72 184 L62 74 Z" fill="#1b6a8f"/>
    <circle cx="100" cy="66" r="27" fill="#f2c894" stroke="#0a2c40" stroke-width="4"/>
    <path d="M70 62 Q100 18 130 62 L122 46 Q100 30 78 46 Z" fill="#0d3a52"/>
    <circle cx="90" cy="66" r="3.6" fill="#14202a"/><circle cx="110" cy="66" r="3.6" fill="#14202a"/>
    <path d="M90 80 Q100 87 110 80" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M132 96 L162 118" stroke="#f2c894" stroke-width="13" stroke-linecap="round"/>
    <circle cx="168" cy="132" r="30" fill="rgba(255,196,86,.30)"/>
    <rect x="152" y="112" width="32" height="42" rx="7" fill="#2c1a00" stroke="#ffc63e" stroke-width="4"/>
    <circle cx="168" cy="133" r="11" fill="#ffd97a"/>
    <path d="M152 112 Q168 96 184 112" stroke="#ffc63e" stroke-width="4" fill="none"/>
    <path d="M64 104 L44 140" stroke="#f2c894" stroke-width="13" stroke-linecap="round"/>
    <rect x="78" y="150" width="44" height="9" rx="4" fill="#ffc63e"/>
  </svg>`;
}

const SHAPE_EXTRA = {
  hound: '<path d="M38 58 L22 26 L58 44 Z" fill="HUE"/><path d="M162 58 L178 26 L142 44 Z" fill="HUE"/><path d="M78 128 L100 146 L122 128 L114 142 L100 134 L86 142 Z" fill="#fff"/>',
  gull: '<path d="M30 96 Q-6 60 14 34 Q44 66 58 88 Z" fill="HUE"/><path d="M170 96 Q206 60 186 34 Q156 66 142 88 Z" fill="HUE"/><path d="M92 104 L108 104 L100 126 Z" fill="#f5a623"/>',
  crab: '<circle cx="26" cy="70" r="24" fill="HUE"/><circle cx="174" cy="70" r="24" fill="HUE"/><path d="M26 52 L10 30 M174 52 L190 30" stroke="HUE" stroke-width="10" stroke-linecap="round"/>',
  bell: '<path d="M62 30 Q100 6 138 30 L146 92 L54 92 Z" fill="#c9a83a" stroke="#6e5a14" stroke-width="4"/><circle cx="100" cy="104" r="13" fill="#8a6a14"/>',
  eel: '<path d="M100 14 Q150 60 118 104 Q92 140 132 178" stroke="HUE" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M70 40 L44 18 M128 44 L156 22" stroke="#ffd97a" stroke-width="5" stroke-linecap="round"/>',
  golem: '<rect x="42" y="44" width="116" height="118" rx="18" fill="HUE"/><rect x="14" y="80" width="34" height="76" rx="14" fill="HUE"/><rect x="152" y="80" width="34" height="76" rx="14" fill="HUE"/>',
  archer: '<path d="M146 34 Q196 100 146 168" stroke="#c9a83a" stroke-width="8" fill="none"/><path d="M146 34 L146 168" stroke="#e8f6ff" stroke-width="3"/><path d="M96 100 L168 100" stroke="#e8f6ff" stroke-width="5"/><path d="M168 100 L150 90 L150 110 Z" fill="#ff5d7e"/>',
  brute: '<path d="M40 170 Q20 90 52 40 M160 170 Q182 90 148 40" stroke="#2e6b3e" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="46" cy="52" r="13" fill="#57d9a3"/><circle cx="154" cy="52" r="13" fill="#57d9a3"/>',
  wisp: '<path d="M100 16 Q142 70 128 122 Q114 166 100 146 Q86 166 72 122 Q58 70 100 16Z" fill="HUE" opacity=".85"/>',
  captain: '<path d="M52 44 Q100 8 148 44 L140 60 Q100 38 60 60 Z" fill="#1c1408"/><circle cx="100" cy="26" r="12" fill="#ffd97a"/><path d="M150 110 L188 76" stroke="#dfe9f2" stroke-width="9" stroke-linecap="round"/>',
  herald: '<path d="M100 6 L116 48 L84 48 Z" fill="#ffd97a"/><path d="M34 110 Q6 70 30 40 Q56 74 62 100 Z" fill="HUE"/><path d="M166 110 Q194 70 170 40 Q144 74 138 100 Z" fill="HUE"/>',
  choir: '<circle cx="52" cy="66" r="24" fill="HUE"/><circle cx="148" cy="66" r="24" fill="HUE"/><circle cx="52" cy="66" r="5" fill="#0a141c"/><circle cx="148" cy="66" r="5" fill="#0a141c"/>',
  warden: '<path d="M38 52 L14 8 L66 34 Z" fill="#ffd97a"/><path d="M162 52 L186 8 L134 34 Z" fill="#ffd97a"/><path d="M100 2 L118 40 L82 40 Z" fill="#ff5d7e"/><path d="M24 150 Q-4 96 26 62 M176 150 Q204 96 174 62" stroke="HUE" stroke-width="17" fill="none" stroke-linecap="round"/>',
};

export function enemySvg(enemy, size = 205) {
  const extra = (SHAPE_EXTRA[enemy.shape] || '').replaceAll('HUE', enemy.hue);
  const body = enemy.shape === 'eel' || enemy.shape === 'wisp' ? '' :
    `<ellipse cx="100" cy="112" rx="64" ry="66" fill="${enemy.hue}" stroke="rgba(0,0,0,.45)" stroke-width="4"/>
     <ellipse cx="100" cy="132" rx="40" ry="42" fill="rgba(255,255,255,.16)"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <ellipse cx="100" cy="188" rx="62" ry="10" fill="rgba(0,0,0,.5)"/>
    ${body}${extra}
    <circle cx="80" cy="88" r="10" fill="#fff"/><circle cx="120" cy="88" r="10" fill="#fff"/>
    <circle cx="80" cy="90" r="5" fill="#c2183f"/><circle cx="120" cy="90" r="5" fill="#c2183f"/>
    <path d="M66 70 L92 78 M134 70 L108 78" stroke="#10181f" stroke-width="6" stroke-linecap="round"/>
    <path d="M82 122 Q100 110 118 122" stroke="#10181f" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const cls = ['card', def.type, opts.big ? 'big' : '', opts.selected ? 'selected' : '',
    opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx}"` : '';
  return `<div class="${cls}" ${action} title="${def.name}">
    <div class="cost">${def.cost}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="cname">${def.name}</div>
    <div class="cicon">${def.icon}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${def.text}</div>
    <div class="rarity">${def.rarity}</div>
  </div>`;
}

export function topbarHtml(G) {
  const relics = G.relics.map((id) =>
    `<div class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].icon}</div>`).join('');
  return `<div class="topbar">
    <div class="logo">🏮 TIDEBOUND LANTERN<small>ROGUELIKE DECKBUILDER</small></div>
    <div class="stat hp">❤️ ${G.hp}/${G.maxHp}</div>
    <div class="stat gold">🪙 ${G.gold}</div>
    <div class="stat deck">🃏 Deck ${G.deck.length}</div>
    <div class="relics">${relics}
      <button class="iconbtn" data-action="deck">Deck</button>
      <button class="iconbtn" data-action="mute">${isMuted() ? '🔇' : '🔊'}</button>
    </div>
  </div>`;
}

export function minimapHtml(G) {
  const rows = [...new Set(G.map.map((n) => n.row))].sort((a, b) => a - b);
  const parts = ['<span class="cap">THE CLIMB →</span>'];
  rows.forEach((row, i) => {
    const inRow = G.map.filter((n) => n.row === row);
    const node = inRow.find((n) => n.id === G.currentId)
      || inRow.find((n) => G.visited.includes(n.id)) || inRow[0];
    const meta = ROOM_META[node.kind];
    const cls = ['mm-node', node.kind === 'boss' ? 'boss' : '',
      G.visited.includes(node.id) ? 'done' : '', node.id === G.currentId ? 'here' : ''].join(' ');
    if (i > 0) parts.push(`<span class="mm-link ${G.visited.includes(node.id) ? 'done' : ''}"></span>`);
    parts.push(`<span class="${cls}" title="${meta.label}">${meta.icon}</span>`);
  });
  return `<div class="minimap">${parts.join('')}</div>`;
}

function statusBadges(e) {
  const b = [];
  if (e.block > 0) b.push(`<span class="badge block">🛡️ Block ${e.block}</span>`);
  if (e.str > 0) b.push(`<span class="badge str">💪 Str +${e.str}</span>`);
  if (e.wet > 0) b.push(`<span class="badge wet">💧 WET ${e.wet}</span>`);
  if (e.oil > 0) b.push(`<span class="badge oil">🛢️ OILY ${e.oil}</span>`);
  if (e.weak > 0) b.push(`<span class="badge weak">🌫️ Weak ${e.weak}</span>`);
  if (e.vuln > 0) b.push(`<span class="badge vuln">🎯 Vuln ${e.vuln}</span>`);
  return b.join('');
}

export function combatHtml(G) {
  const c = G.combat;
  const selectedDef = c.selected >= 0 ? cardDef(c.hand[c.selected]) : null;
  const targeting = selectedDef && selectedDef.target === 'enemy';
  const enemies = c.enemies.map((e) => {
    const intent = intentLabel(e);
    const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.hp <= 0 ? 'dead' : ''} ${targeting && e.hp > 0 ? 'targetable' : ''} ${G.shakeUid === e.uid ? 'shake' : ''}"
        data-action="enemy" data-uid="${e.uid}">
      ${e.hp > 0 ? `<div class="intent ${intent.cls}">${intent.icon} ${intent.text}</div>` : '<div class="intent guard">💀 Slain</div>'}
      <div class="figure">${enemySvg(e, e.boss ? 200 : 146)}</div>
      <div class="nameplate">${e.elite ? '👑 ' : ''}${e.name}</div>
      <div class="hpbar"><i style="width:${pct}%"></i><b>❤️ ${e.hp}/${e.maxHp}</b></div>
      <div class="badges">${statusBadges(e)}</div>
    </div>`;
  }).join('');
  const heroBadges = [
    c.block > 0 ? `<span class="badge block">🛡️ Block ${c.block}</span>` : '',
    c.str > 0 ? `<span class="badge str">💪 Str +${c.str}</span>` : '',
    c.heroWeak > 0 ? `<span class="badge weak">🌫️ Weak ${c.heroWeak}</span>` : '',
    c.powers.lantern ? '<span class="badge str">🔆 Storm Lantern</span>' : '',
    c.powers.tempest ? '<span class="badge wet">💙 Tempest Heart</span>' : '',
  ].join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? '' : 'spent'}"></span>`).join('');
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'card', idx: i, key: i + 1, selected: c.selected === i,
    unaffordable: cardDef(card).cost > c.energy,
  })).join('');
  const hint = targeting
    ? `🎯 Choose a target for <b>${selectedDef.name}</b> — click an enemy (Esc cancels)`
    : 'Click a card to play it · <b>Wet ⚡ chain</b> · <b>Oil 🔥 ignite</b> · read intents first!';
  return `<div class="screen">
    ${topbarHtml(G)}${minimapHtml(G)}
    <div class="field">
      <div class="hero">
        <div class="figure">${heroSvg(158)}</div>
        <div class="nameplate">🏮 Lantern Keeper</div>
        <div class="hpbar"><i style="width:${Math.round((G.hp / G.maxHp) * 100)}%"></i><b>❤️ ${G.hp}/${G.maxHp}</b></div>
        <div class="badges">${heroBadges}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="turnhint">${hint}</div>
    <div class="handzone">
      <div class="pile"><div class="stack">${c.drawPile.length}</div><div class="cap">DRAW PILE</div></div>
      <div class="energy"><div class="orbs">${orbs}</div><div class="count">⚡ ${c.energy}/${c.maxEnergy}</div><div class="cap">ENERGY</div></div>
      <div class="hand">${hand || '<div class="turnhint">No cards — end your turn.</div>'}</div>
      <div class="pile discard"><div class="stack">${c.discard.length}</div><div class="cap">DISCARD</div></div>
      <button class="endturn" data-action="endturn">END TURN<small>key: E</small></button>
    </div>
  </div>`;
}

export function mapHtml(G) {
  const reach = reachableFrom(G.map, G.currentId);
  const edges = [];
  for (const n of G.map) for (const toId of n.next) {
    const to = G.map.find((m) => m.id === toId);
    const done = G.visited.includes(n.id) && (G.visited.includes(toId) || toId === G.currentId);
    edges.push(`<line x1="${n.x * 1000}" y1="${60 + n.y * 880}" x2="${to.x * 1000}" y2="${60 + to.y * 880}"
      stroke="${done ? '#57d9a3' : '#4d84a8'}" stroke-width="${done ? 7 : 5}" stroke-dasharray="2 14" stroke-linecap="round"/>`);
  }
  const rooms = G.map.map((n) => {
    const meta = ROOM_META[n.kind];
    const cls = ['room', n.kind, G.visited.includes(n.id) ? 'done' : '',
      n.id === G.currentId ? 'here' : '', reach.includes(n.id) ? 'reachable' : ''].join(' ');
    return `<div class="${cls}" style="left:${n.x * 100}%;top:${6 + n.y * 88}%"
      ${reach.includes(n.id) ? `data-action="room" data-id="${n.id}"` : ''}>
      <span>${meta.icon}</span><small>${meta.label}</small></div>`;
  }).join('');
  return `<div class="screen">
    ${topbarHtml(G)}
    <div class="bigtitle">🗺️ Choose your road up the tower</div>
    <div class="subtitle">Every road ends at the 🌩️ <b>Storm Warden</b> on the roof. Elites guard relics; rest before the boss.</div>
    <div class="mapboard"><svg class="edges" viewBox="0 0 1000 1000" preserveAspectRatio="none">${edges.join('')}</svg>${rooms}</div>
    <div class="logline">${G.log || ''}</div>
  </div>`;
}

export function rewardHtml(G) {
  const cards = G.reward.choices.map((id, i) =>
    cardHtml({ id, up: false }, { big: true, action: 'reward', idx: i })).join('');
  const relic = G.reward.relic
    ? `<div class="subtitle">Relic gained: ${RELICS[G.reward.relic].icon} <b>${RELICS[G.reward.relic].name}</b> — ${RELICS[G.reward.relic].text}</div>` : '';
  return `<div class="screen">
    ${topbarHtml(G)}
    <div class="bigtitle">🏆 Victory! +${G.lastGold} gold — draft a card</div>
    <div class="subtitle">Choose <b>1 of 3</b> to add to your deck (${G.deck.length} cards), or skip to stay lean.</div>
    ${relic}
    <div class="choices">${cards}</div>
    <div class="btnrow"><button class="bigbtn alt" data-action="skipreward">Skip — keep deck lean</button></div>
  </div>`;
}

export function panelHtml(G, title, body, buttons) {
  return `<div class="screen">${topbarHtml(G)}${minimapHtml(G)}
    <div class="panel"><h2>${title}</h2><p>${body}</p>
    <div class="btnrow">${buttons}</div></div>
    <div class="logline">${G.log || ''}</div></div>`;
}

export function shopHtml(G) {
  const items = G.shop.items.map((item, i) => `
    <div>${cardHtml({ id: item.id, up: false }, { big: true, action: item.sold ? '' : 'buycard', idx: i })}
    <div class="pricetag">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  return `<div class="screen">
    ${topbarHtml(G)}
    <div class="bigtitle">🛒 The Drowned Peddler</div>
    <div class="subtitle">"Cards for the climb, keeper. Gold for my boat."</div>
    <div class="shoprow">${items}</div>
    <div class="btnrow">
      <button class="bigbtn alt" data-action="removecard" ${G.gold < 50 || G.shop.removed ? 'disabled' : ''}>Remove a card — 🪙 50</button>
      <button class="bigbtn" data-action="leaveshop">Leave →</button>
    </div>
  </div>`;
}

export function titleHtml(G) {
  return `<div class="screen">
    <div class="title-hero">
      <div>${heroSvg(190)}</div>
      <h1>🏮 TIDEBOUND LANTERN</h1>
      <div class="tag">A roguelike deckbuilder — climb the flooded tower, out-plan the storm.</div>
      <div class="how">Draft cards, chain <b>💧 Wet + ⚡ lightning</b>, ignite <b>🛢️ Oil + 🔥 fire</b>.<br>
      Read enemy <b>intents</b>, choose your road on the map, and face the <b>🌩️ Storm Warden</b>.<br>
      Mouse or keys <b>1–5</b> to play cards, <b>E</b> to end turn.</div>
      <div class="btnrow"><button class="bigbtn" data-action="start">▶ Start the climb</button></div>
      <div class="subtitle">Seed ${G.seed} · every run drafts a different deck</div>
    </div>
  </div>`;
}

export function endHtml(G, won) {
  return `<div class="screen">
    <div class="title-hero">
      <div style="font-size:110px">${won ? '🌅' : '🌊'}</div>
      <h1>${won ? 'THE LAMP STILL BURNS' : 'THE TIDE TAKES YOU'}</h1>
      <div class="tag">${won
        ? 'The Storm Warden falls. Dawn breaks over the drowned coast.'
        : 'Your lantern sinks beneath the black water… this time.'}</div>
      <div class="how">Rooms cleared: <b>${G.visited.length}</b> · Deck: <b>${G.deck.length} cards</b> · Relics: <b>${G.relics.length}</b> · Gold: <b>${G.gold}</b></div>
      <div class="btnrow"><button class="bigbtn" data-action="restart">↻ New run (new seed)</button></div>
    </div>
  </div>`;
}

export function deckHtml(G) {
  const cards = G.deck.map((card) => cardHtml(card, {})).join('');
  return `<div class="screen">
    ${topbarHtml(G)}
    <div class="bigtitle">🃏 Your deck — ${G.deck.length} cards</div>
    <div class="deckgrid">${cards}</div>
    <div class="btnrow"><button class="bigbtn" data-action="back">← Back</button></div>
  </div>`;
}

export { CARDS };
