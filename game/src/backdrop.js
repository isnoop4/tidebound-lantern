// The flooded tower interior behind every screen: arched storm windows,
// rain streaks, brick courses and black water below.
// Pure inline SVG, drawn once per render, never interactive.

function rainStreaks() {
  let lines = '';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 430;
    lines += `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 44}"
      stroke="rgba(170,225,255,.16)" stroke-width="2" stroke-linecap="round"/>`;
  }
  return lines;
}

function archedWindow(x, lit) {
  return `<g>
    <path d="M${x} 300 L${x} 150 Q${x + 55} 84 ${x + 110} 150 L${x + 110} 300 Z"
      fill="${lit ? 'rgba(255,196,86,.13)' : 'rgba(90,170,220,.12)'}"
      stroke="rgba(150,210,240,.30)" stroke-width="5"/>
    <line x1="${x + 55}" y1="104" x2="${x + 55}" y2="300" stroke="rgba(150,210,240,.25)" stroke-width="4"/>
    <line x1="${x}" y1="208" x2="${x + 110}" y2="208" stroke="rgba(150,210,240,.22)" stroke-width="4"/>
    <path d="M${x + 8} 292 Q${x + 34} 262 ${x + 58} 292 Q${x + 82} 262 ${x + 102} 292 L${x + 102} 300 L${x + 8} 300 Z"
      fill="rgba(40,140,190,.35)"/>
  </g>`;
}

function brickCourses() {
  let rows = '';
  for (let y = 330; y < 560; y += 46) {
    rows += `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(120,190,230,.055)" stroke-width="3"/>`;
  }
  return rows;
}

export function backdropSvg() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="lampglow" cx="16%" cy="12%" r="55%">
        <stop offset="0%" stop-color="rgba(255,205,100,.22)"/>
        <stop offset="100%" stop-color="rgba(255,205,100,0)"/>
      </radialGradient>
      <linearGradient id="stormsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(70,150,205,.16)"/>
        <stop offset="100%" stop-color="rgba(70,150,205,0)"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#stormsky)"/>
    <rect width="1280" height="720" fill="url(#lampglow)"/>
    ${archedWindow(52, true)}${archedWindow(586, false)}${archedWindow(1118, false)}
    ${brickCourses()}
    ${rainStreaks()}
    <path d="M0 648 Q160 612 320 648 T640 648 T960 648 T1280 648 L1280 720 L0 720 Z"
      fill="rgba(10,80,120,.34)"/>
    <path d="M0 676 Q200 644 400 676 T800 676 T1280 676" fill="none"
      stroke="rgba(170,235,255,.28)" stroke-width="3"/>
  </svg>`;
}
