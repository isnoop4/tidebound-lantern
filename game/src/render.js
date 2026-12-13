// All screens as HTML strings: combat, map, reward draft, rest, shop,
// event, title, win/lose. Creatures and the keeper are inline SVG.

import { CARDS, RELICS, cardDef } from './cards.js';
import { intentLabel } from './enemies.js';
import { ROOM_META, reachableFrom } from './map.js';
import { isMuted } from './audio.js';
import { POTIONS, potionBeltHtml } from './potions.js';

export function heroSvg(size = 215) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <ellipse cx="100" cy="188" rx="60" ry="10" fill="rgba(0,0,0,.5)"/>
    <circle cx="166" cy="130" r="46" fill="rgba(255,196,86,.20)"/>
    <path d="M100 16 L142 72 L154 186 L46 186 L58 72 Z" fill="#0f4462" stroke="#07263a" stroke-width="4"/>
    <path d="M100 16 L142 72 L130 186 L70 186 L58 72 Z" fill="#1d739c"/>
    <path d="M70 186 L82 96 L92 186 Z M118 186 L126 104 L136 186 Z" fill="rgba(255,255,255,.10)"/>
    <path d="M58 72 Q100 96 142 72 L136 96 Q100 116 64 96 Z" fill="#e8a13a"/>
    <circle cx="100" cy="64" r="28" fill="#f2c894" stroke="#07263a" stroke-width="4"/>
    <path d="M68 60 Q100 10 132 60 L124 40 Q100 22 76 40 Z" fill="#0d3a52"/>
    <path d="M68 60 Q100 30 132 60" stroke="#ffc63e" stroke-width="4" fill="none"/>
    <circle cx="90" cy="64" r="3.8" fill="#14202a"/><circle cx="110" cy="64" r="3.8" fill="#14202a"/>
    <path d="M84 54 Q90 50 96 54 M104 54 Q110 50 116 54" stroke="#5c3a1e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M90 79 Q100 87 110 79" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="79" cy="74" r="5" fill="rgba(255,140,120,.45)"/><circle cx="121" cy="74" r="5" fill="rgba(255,140,120,.45)"/>
    <path d="M130 98 L160 118" stroke="#f2c894" stroke-width="13" stroke-linecap="round"/>
    <path d="M130 98 L146 108" stroke="#0f4462" stroke-width="17" stroke-linecap="round"/>
    <rect x="150" y="108" width="34" height="46" rx="8" fill="#2c1a00" stroke="#ffc63e" stroke-width="4"/>
    <path d="M158 112 L158 150 M176 112 L176 150" stroke="rgba(255,198,62,.55)" stroke-width="3"/>
    <circle cx="167" cy="131" r="12" fill="#ffd97a"/>
    <circle cx="167" cy="131" r="6" fill="#fff3c4"/>
    <path d="M150 108 Q167 90 184 108" stroke="#ffc63e" stroke-width="4" fill="none"/>
    <path d="M62 104 L40 144" stroke="#f2c894" stroke-width="13" stroke-linecap="round"/>
    <path d="M62 104 L50 126" stroke="#0f4462" stroke-width="17" stroke-linecap="round"/>
    <rect x="74" y="148" width="52" height="10" rx="5" fill="#ffc63e"/>
    <rect x="94" y="146" width="13" height="14" rx="3" fill="#7a4b00"/>
    <path d="M66 186 L78 186 L76 196 L60 196 Z M124 186 L136 186 L142 196 L126 196 Z" fill="#241600"/>
  </svg>`;
}

const SHAPE_EXTRA = {
  hound: '<path d="M38 58 L18 20 L62 42 Z" fill="HUE" stroke="rgba(0,0,0,.4)" stroke-width="3"/><path d="M162 58 L182 20 L138 42 Z" fill="HUE" stroke="rgba(0,0,0,.4)" stroke-width="3"/><path d="M42 52 L30 32 L54 44 Z M158 52 L170 32 L146 44 Z" fill="#ffb3c2"/><ellipse cx="100" cy="118" rx="30" ry="22" fill="rgba(255,255,255,.28)"/><path d="M78 126 L100 148 L122 126 L114 144 L100 134 L86 144 Z" fill="#fff"/><path d="M52 168 L44 190 M76 176 L72 194 M124 176 L128 194 M148 168 L156 190" stroke="HUE" stroke-width="11" stroke-linecap="round"/>',
  gull: '<path d="M30 96 Q-6 60 14 34 Q44 66 58 88 Z" fill="HUE"/><path d="M170 96 Q206 60 186 34 Q156 66 142 88 Z" fill="HUE"/><path d="M92 104 L108 104 L100 126 Z" fill="#f5a623"/>',
  crab: '<path d="M30 84 Q-6 62 8 28 Q34 44 44 66 Q58 40 66 70 Q48 96 30 84Z" fill="HUE" stroke="rgba(0,0,0,.4)" stroke-width="3"/><path d="M170 84 Q206 62 192 28 Q166 44 156 66 Q142 40 134 70 Q152 96 170 84Z" fill="HUE" stroke="rgba(0,0,0,.4)" stroke-width="3"/><path d="M46 158 L14 182 M58 170 L30 194 M154 158 L186 182 M142 170 L170 194" stroke="HUE" stroke-width="9" stroke-linecap="round"/><path d="M84 52 L78 30 M116 52 L122 30" stroke="HUE" stroke-width="7" stroke-linecap="round"/>',
  bell: '<path d="M62 30 Q100 6 138 30 L146 92 L54 92 Z" fill="#c9a83a" stroke="#6e5a14" stroke-width="4"/><circle cx="100" cy="104" r="13" fill="#8a6a14"/>',
  eel: '<path d="M100 14 Q150 60 118 104 Q92 140 132 178" stroke="HUE" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M100 14 Q150 60 118 104 Q92 140 132 178" stroke="rgba(255,255,255,.22)" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="4 22"/><path d="M124 52 L162 34 L140 72 Z M96 128 L58 138 L92 156 Z" fill="#2e7a62"/><path d="M68 38 L40 14 M130 42 L160 18" stroke="#ffd97a" stroke-width="6" stroke-linecap="round"/><circle cx="40" cy="14" r="6" fill="#ffe08a"/><circle cx="160" cy="18" r="6" fill="#ffe08a"/><path d="M84 122 L92 138 L100 124 L108 138 L116 122" fill="#fff"/>',
  golem: '<rect x="42" y="44" width="116" height="118" rx="18" fill="HUE"/><rect x="14" y="80" width="34" height="76" rx="14" fill="HUE"/><rect x="152" y="80" width="34" height="76" rx="14" fill="HUE"/>',
  archer: '<path d="M146 34 Q196 100 146 168" stroke="#c9a83a" stroke-width="8" fill="none"/><path d="M146 34 L146 168" stroke="#e8f6ff" stroke-width="3"/><path d="M96 100 L168 100" stroke="#e8f6ff" stroke-width="5"/><path d="M168 100 L150 90 L150 110 Z" fill="#ff5d7e"/>',
  brute: '<path d="M40 170 Q20 90 52 40 M160 170 Q182 90 148 40" stroke="#2e6b3e" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="46" cy="52" r="13" fill="#57d9a3"/><circle cx="154" cy="52" r="13" fill="#57d9a3"/>',
  wisp: '<circle cx="100" cy="92" r="62" fill="rgba(111,216,232,.20)"/><path d="M100 8 Q148 68 130 126 Q116 174 100 148 Q84 174 70 126 Q52 68 100 8Z" fill="HUE" opacity=".9"/><path d="M100 34 Q126 76 116 118 Q106 146 100 130 Q94 146 84 118 Q74 76 100 34Z" fill="rgba(255,255,255,.35)"/>',
  captain: '<path d="M52 44 Q100 8 148 44 L140 60 Q100 38 60 60 Z" fill="#1c1408"/><circle cx="100" cy="26" r="12" fill="#ffd97a"/><path d="M150 110 L188 76" stroke="#dfe9f2" stroke-width="9" stroke-linecap="round"/>',
  herald: '<path d="M100 6 L116 48 L84 48 Z" fill="#ffd97a"/><path d="M34 110 Q6 70 30 40 Q56 74 62 100 Z" fill="HUE"/><path d="M166 110 Q194 70 170 40 Q144 74 138 100 Z" fill="HUE"/>',
  choir: '<circle cx="52" cy="66" r="24" fill="HUE"/><circle cx="148" cy="66" r="24" fill="HUE"/><circle cx="52" cy="66" r="5" fill="#0a141c"/><circle cx="148" cy="66" r="5" fill="#0a141c"/>',
  serpent: '<path d="M100 14 Q150 60 118 104 Q92 140 132 178" stroke="HUE" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M64 30 L36 6 M136 30 L164 6" stroke="#ffd97a" stroke-width="7" stroke-linecap="round"/><path d="M78 128 L88 148 L100 132 L112 148 L122 128" fill="#fff"/><path d="M118 66 L158 48 L138 88 Z" fill="#5a3ac9"/>',
  mimic: '<rect x="52" y="66" width="96" height="104" rx="14" fill="#2c1a00" stroke="#ffc63e" stroke-width="5"/><path d="M66 78 L66 158 M134 78 L134 158" stroke="rgba(255,198,62,.6)" stroke-width="4"/><circle cx="100" cy="118" r="20" fill="#ffd97a"/><path d="M62 140 L76 160 L90 142 L104 160 L118 142 L132 160 L138 138" fill="#fff"/>',
  admiral: '<path d="M40 178 Q16 100 48 52 L70 74 Q52 124 62 178 Z M160 178 Q184 100 152 52 L130 74 Q148 124 138 178 Z" fill="#2c1030"/><path d="M48 46 Q100 6 152 46 L142 64 Q100 40 58 64 Z" fill="#14081c" stroke="#ffd97a" stroke-width="4"/><circle cx="100" cy="28" r="13" fill="#ffd97a"/><path d="M148 116 L192 74" stroke="#dfe9f2" stroke-width="10" stroke-linecap="round"/><path d="M70 148 Q100 172 130 148 L120 184 Q100 196 80 184 Z" fill="rgba(230,220,255,.8)"/>',
  warden: '<path d="M34 178 Q6 96 44 44 L66 66 Q44 118 58 178 Z M166 178 Q194 96 156 44 L134 66 Q156 118 142 178 Z" fill="#16283f"/><path d="M36 54 L8 2 L68 32 Z" fill="#ffd97a" stroke="#8a5a00" stroke-width="3"/><path d="M164 54 L192 2 L132 32 Z" fill="#ffd97a" stroke="#8a5a00" stroke-width="3"/><path d="M100 0 L120 42 L80 42 Z" fill="#ff5d7e" stroke="#8f0f2e" stroke-width="3"/><circle cx="100" cy="34" r="9" fill="#ffe08a"/><path d="M22 152 Q-6 96 28 58 M178 152 Q206 96 172 58" stroke="HUE" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="24" cy="56" r="13" fill="#8fe3ff"/><circle cx="176" cy="56" r="13" fill="#8fe3ff"/><path d="M24 44 L14 28 M24 44 L34 28 M176 44 L166 28 M176 44 L186 28" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/><path d="M70 140 Q100 168 130 140 L122 178 Q100 192 78 178 Z" fill="rgba(220,240,255,.75)"/>',
};

export function enemySvg(enemy, size = 205) {
  const extra = (SHAPE_EXTRA[enemy.shape] || '').replaceAll('HUE', enemy.hue);
  const gid = `g-${enemy.shape}`;
  const body = ['eel','wisp','serpent'].includes(enemy.shape) ? '' :
    `<ellipse cx="100" cy="112" rx="65" ry="67" fill="url(#${gid})" stroke="rgba(0,0,0,.5)" stroke-width="4"/>
     <path d="M48 84 Q74 66 100 84 Q126 66 152 84 M44 116 Q72 98 100 116 Q128 98 156 116 M56 146 Q80 132 100 146 Q120 132 144 146"
       stroke="rgba(0,0,0,.18)" stroke-width="5" fill="none" stroke-linecap="round"/>
     <ellipse cx="100" cy="134" rx="39" ry="41" fill="rgba(255,255,255,.17)"/>
     <ellipse cx="76" cy="66" rx="24" ry="13" fill="rgba(255,255,255,.28)" transform="rotate(-24 76 66)"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <defs><radialGradient id="${gid}" cx="38%" cy="30%" r="85%">
      <stop offset="0%" stop-color="${enemy.hue}"/>
      <stop offset="100%" stop-color="${enemy.hue}" stop-opacity=".42"/>
    </radialGradient></defs>
    <ellipse cx="100" cy="188" rx="63" ry="10" fill="rgba(0,0,0,.55)"/>
    ${body}${extra}
    <circle cx="79" cy="87" r="11" fill="#fff"/><circle cx="121" cy="87" r="11" fill="#fff"/>
    <circle cx="79" cy="89" r="5.5" fill="#c2183f"/><circle cx="121" cy="89" r="5.5" fill="#c2183f"/>
    <circle cx="81" cy="86" r="1.8" fill="#fff"/><circle cx="123" cy="86" r="1.8" fill="#fff"/>
    <path d="M63 68 L93 78 M137 68 L107 78" stroke="#0b1218" stroke-width="7" stroke-linecap="round"/>
    <path d="M80 124 Q100 111 120 124" stroke="#0b1218" stroke-width="5" fill="none" stroke-linecap="round"/>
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
    <div class="logo">🏮 TIDEBOUND LANTERN<small>43 CARDS · 15 FLOORS · 2 BOSSES</small></div>
    <div class="stat hp">❤️ ${G.hp}/${G.maxHp}</div>
    <div class="stat gold">🪙 ${G.gold}</div>
    <div class="stat deck">🃏 Deck ${G.deck.length}</div>
    ${potionBeltHtml(G)}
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
    const cls = ['mm-node', node.kind.startsWith('boss') ? 'boss' : '',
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
      <div class="figure">${enemySvg(e, e.boss ? 190 : 150)}</div>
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
    c.powers.tide ? '<span class="badge wet">🐚 Tidecaller</span>' : '',
    c.powers.ember ? '<span class="badge oil">🪔 Ember Lantern</span>' : '',
    c.powers.dawn ? '<span class="badge str">🌅 Dawn Lantern</span>' : '',
  ].join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? '' : 'spent'}"></span>`).join('');
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'card', idx: i, key: i + 1, selected: c.selected === i,
    unaffordable: cardDef(card).cost > c.energy,
  })).join('');
  const hint = targeting
    ? `🎯 Choose a target for <b>${selectedDef.name}</b> — click an enemy (Esc cancels)`
    : 'Click a card · <b>Wet ⚡ chain</b> · <b>Oil 🔥 ignite</b> · potions are free · read intents first!';
  return `<div class="screen">
    ${topbarHtml(G)}${minimapHtml(G)}
    <div class="field">
      <div class="hero">
        <div class="figure">${heroSvg(160)}</div>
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
      <div class="hand ${c.hand.length > 5 ? 'many' : ''}">${hand || '<div class="turnhint">No cards — end your turn.</div>'}</div>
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
    <div class="bigtitle">🗺️ 15 floors · 2 bosses — choose your road</div>
    <div class="subtitle">⚓ <b>Drowned Admiral</b> holds floor 8 · 🌩️ <b>Storm Warden</b> waits on the roof. Elites guard relics & potions.</div>
    <div class="mapboard"><svg class="edges" viewBox="0 0 1000 1000" preserveAspectRatio="none">${edges.join('')}</svg>${rooms}</div>
    <div class="logline">${G.log || ''}</div>
  </div>`;
}

export function rewardHtml(G) {
  const cards = G.reward.choices.map((id, i) =>
    cardHtml({ id, up: false }, { big: true, action: 'reward', idx: i })).join('');
  const potion = G.reward.potion
    ? `<div class="subtitle">Potion gained: ${POTIONS[G.reward.potion].icon} <b>${POTIONS[G.reward.potion].name}</b> — ${POTIONS[G.reward.potion].text}</div>` : '';
  const relic = G.reward.relic
    ? `<div class="subtitle">Relic gained: ${RELICS[G.reward.relic].icon} <b>${RELICS[G.reward.relic].name}</b> — ${RELICS[G.reward.relic].text}</div>` : '';
  return `<div class="screen">
    ${topbarHtml(G)}
    <div class="bigtitle">🏆 Victory! +${G.lastGold} gold — draft a card</div>
    <div class="subtitle">Choose <b>1 of 3</b> to add to your deck (${G.deck.length} cards), or skip to stay lean.</div>
    ${relic}${potion}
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
      <button class="bigbtn alt" data-action="buypotion" ${G.gold < 45 || G.potions.length >= G.potionCap ? 'disabled' : ''}>🧪 Random potion — 🪙 45</button>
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
      <div class="how"><b>43 cards</b> · <b>15 floors</b> · <b>12 relics</b> · <b>6 potions</b> · <b>2 bosses</b><br>
      Draft cards, chain <b>💧 Wet + ⚡ lightning</b>, ignite <b>🛢️ Oil + 🔥 fire</b>.<br>
      Read enemy <b>intents</b>, beat the ⚓ <b>Drowned Admiral</b>, then face the <b>🌩️ Storm Warden</b>.<br>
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
