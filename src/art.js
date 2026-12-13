/* Illustrations SVG générées en code (aucune image externe, aucun droit d'auteur).
   Pour utiliser une vraie photo : ajoute `images: ['images/x.jpg']` au produit. */

const INK = '#2b1a33';
let counter = 0;

const spark = (x, y, s, fill = '#fff', op = 1) =>
  `<path d="M${x} ${y - s} q${s * 0.16} ${s * 0.64} ${s} ${s} q-${s * 0.84} ${s * 0.36} -${s} ${s} q-${s * 0.16} -${s * 0.64} -${s} -${s} q${s * 0.84} -${s * 0.36} ${s} -${s} z" fill="${fill}" opacity="${op}"/>`;

const heart = (cx, cy, r, fill, sw = 0) =>
  `<path d="M${cx} ${cy + r * 0.95} C ${cx - r * 1.45} ${cy - r * 0.2} ${cx - r * 0.95} ${cy - r * 1.15} ${cx} ${cy - r * 0.4} C ${cx + r * 0.95} ${cy - r * 1.15} ${cx + r * 1.45} ${cy - r * 0.2} ${cx} ${cy + r * 0.95} Z" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

const face = (cx, cy, s = 1) => `
  <g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-14 0 q2 12 14 12 q12 0 14 -12" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="-30" cy="-3" r="2.6" fill="${INK}"/>
    <circle cx="30" cy="-3" r="2.6" fill="${INK}"/>
    <ellipse cx="-43" cy="9" rx="6" ry="3.6" fill="#ff9ecd" opacity=".85"/>
    <ellipse cx="43" cy="9" rx="6" ry="3.6" fill="#ff9ecd" opacity=".85"/>
  </g>`;

/* ------------------------------------------------------------------ pièces */

function mug(p) {
  const light = '#ffffff';
  return `
  <ellipse cx="100" cy="166" rx="48" ry="9" fill="${p.accent}" opacity=".18"/>
  <path d="M139 92 c 24 0 33 15 33 28 c 0 14 -9 29 -33 29" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
  <path d="M139 92 c 24 0 33 15 33 28 c 0 14 -9 29 -33 29" fill="none" stroke="${p.to}" stroke-width="7" stroke-linecap="round"/>
  <path d="M62 84 q0 -8 8 -8 h60 q8 0 8 8 v54 q0 26 -26 26 h-24 q-26 0 -26 -26 z" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M62 128 q22 10 48 0 q14 -6 28 0 v10 q0 26 -26 26 h-24 q-26 0 -26 -26 z" fill="${light}" opacity=".22"/>
  <ellipse cx="100" cy="84" rx="38" ry="9" fill="${p.from}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="100" cy="84" rx="29" ry="5.5" fill="${p.accent}" opacity=".5"/>
  ${heart(100, 118, 16, p.accent, 3.5)}
  <g opacity=".55" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M86 58 q-7 -10 0 -18 q7 -8 0 -16"/>
    <path d="M112 54 q-7 -10 0 -18"/>
  </g>
  ${spark(48, 64, 7, '#fff')}
  ${spark(154, 58, 5, '#fff', 0.85)}`;
}

function kitty(p) {
  return `
  <ellipse cx="100" cy="166" rx="46" ry="8" fill="${p.accent}" opacity=".18"/>
  <path d="M58 104 q0 -20 42 -20 q42 0 42 20 v18 q0 26 -42 26 q-42 0 -42 -26 z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M64 86 l -4 -30 l 30 12 z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M136 86 l 4 -30 l -30 12 z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="100" cy="92" rx="46" ry="38" fill="#fff" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="100" cy="98" rx="34" ry="26" fill="${p.from}" opacity=".35"/>
  ${face(100, 96, 0.95)}
  <ellipse cx="100" cy="106" rx="4" ry="3" fill="${p.accent}" stroke="${INK}" stroke-width="2"/>
  <g transform="translate(136 60) rotate(12)">
    <path d="M0 0 q-22 -14 -24 2 q-2 16 24 6 z" fill="${p.accent}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M0 0 q22 -14 24 2 q2 16 -24 6 z" fill="${p.accent}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="0" cy="4" r="7" fill="${p.accent}" stroke="${INK}" stroke-width="3.5"/>
  </g>
  <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round">
    <path d="M40 92 h-18"/><path d="M40 100 h-18"/><path d="M40 108 h-16"/>
    <path d="M160 92 h18"/><path d="M160 100 h18"/><path d="M160 108 h16"/>
  </g>
  ${spark(52, 56, 8, '#fff')}
  ${spark(150, 38, 5, p.accent, 0.9)}
  ${heart(72, 152, 8, p.accent)}`;
}

function globe(p) {
  return `
  <ellipse cx="100" cy="172" rx="44" ry="8" fill="${p.accent}" opacity=".2"/>
  <rect x="58" y="140" width="84" height="26" rx="10" fill="${p.to}" stroke="${INK}" stroke-width="4"/>
  <rect x="68" y="148" width="64" height="7" rx="3.5" fill="#fff" opacity=".65"/>
  <circle cx="100" cy="100" r="50" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4" opacity=".95"/>
  <circle cx="100" cy="100" r="50" fill="none" stroke="${INK}" stroke-width="4"/>
  <g transform="translate(100 106) scale(0.62) translate(-100 -100)">
    <ellipse cx="100" cy="100" rx="40" ry="34" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <path d="M68 76 l -3 -25 l 24 10 z" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <path d="M132 76 l 3 -25 l -24 10 z" fill="#fff" stroke="${INK}" stroke-width="5"/>
    ${face(100, 102, 1)}
    ${heart(134, 70, 11, p.accent, 3)}
  </g>
  <g fill="#fff" opacity=".9">
    <circle cx="70" cy="70" r="3"/><circle cx="128" cy="62" r="2.4"/>
    <circle cx="138" cy="106" r="2.8"/><circle cx="64" cy="120" r="2.2"/>
    <circle cx="118" cy="132" r="2.6"/><circle cx="86" cy="54" r="2"/>
  </g>
  <path d="M72 108 a32 32 0 0 1 12 -32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  ${spark(154, 66, 8, p.accent, 0.85)}
  ${spark(44, 60, 6, '#fff')}`;
}

function gloss(p) {
  return `
  <ellipse cx="100" cy="170" rx="38" ry="8" fill="${p.accent}" opacity=".18"/>
  <rect x="82" y="82" width="36" height="78" rx="14" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4"/>
  <rect x="86" y="118" width="28" height="38" rx="10" fill="#fff" opacity=".45"/>
  <rect x="88" y="62" width="24" height="24" rx="7" fill="${p.accent}" stroke="${INK}" stroke-width="4"/>
  <rect x="92" y="46" width="16" height="18" rx="5" fill="${p.to}" stroke="${INK}" stroke-width="4"/>
  ${heart(100, 134, 12, p.accent, 3)}
  <g transform="translate(146 96) rotate(14)">
    <rect x="0" y="0" width="8" height="46" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="4" cy="48" rx="7" ry="9" fill="${p.accent}" stroke="${INK}" stroke-width="3"/>
  </g>
  ${spark(58, 74, 9, '#fff')}
  ${spark(150, 156, 6, p.accent, 0.8)}`;
}

function liner(p) {
  return `
  <ellipse cx="100" cy="168" rx="40" ry="8" fill="${p.accent}" opacity=".18"/>
  <g transform="rotate(-12 100 100)">
    <rect x="66" y="96" width="68" height="26" rx="13" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4"/>
    <rect x="86" y="102" width="30" height="14" rx="7" fill="#fff" opacity=".55"/>
  </g>
  <g transform="rotate(-12 100 100)">
    <path d="M134 96 l 26 -30 q8 -8 12 -2 q4 6 -4 14 l -26 30 z" fill="${p.to}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M150 74 l 12 12" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="58" y="96" width="14" height="26" rx="6" fill="${p.accent}" stroke="${INK}" stroke-width="4"/>
  </g>
  ${heart(100, 60, 10, p.accent)}
  ${spark(52, 132, 8, '#fff')}
  ${spark(152, 130, 5, '#fff', 0.8)}`;
}

function palette(p) {
  const dots = ['#ffd1e3', '#ff9ecd', '#ff5fa8', '#c9a7ff', '#ffd9a8', '#bff0dc'];
  return `
  <ellipse cx="100" cy="168" rx="42" ry="8" fill="${p.accent}" opacity=".18"/>
  <rect x="48" y="62" width="104" height="96" rx="18" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4"/>
  <rect x="60" y="74" width="80" height="52" rx="12" fill="#fff" opacity=".55"/>
  ${dots
    .map((c, i) => {
      const x = 74 + (i % 3) * 26;
      const y = 90 + Math.floor(i / 3) * 26;
      return `<circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    })
    .join('')}
  <rect x="60" y="136" width="80" height="8" rx="4" fill="${p.accent}" opacity=".7"/>
  ${heart(140, 60, 12, '#fff', 3.5)}
  ${spark(40, 118, 7, '#fff')}`;
}

function mirror(p) {
  return `
  <ellipse cx="100" cy="172" rx="38" ry="7" fill="${p.accent}" opacity=".18"/>
  <circle cx="100" cy="98" r="48" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4"/>
  <circle cx="100" cy="98" r="38" fill="#fff" opacity=".7"/>
  <path d="M76 100 a26 26 0 0 1 16 -30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
  <circle cx="100" cy="98" r="12" fill="${p.accent}" opacity=".35"/>
  ${heart(100, 98, 10, p.accent)}
  <rect x="94" y="146" width="12" height="20" rx="5" fill="${p.to}" stroke="${INK}" stroke-width="3.5"/>
  ${spark(150, 62, 9, '#fff')}
  ${spark(50, 132, 6, '#fff', 0.8)}`;
}

function pack(p) {
  return `
  <ellipse cx="100" cy="170" rx="50" ry="9" fill="${p.accent}" opacity=".18"/>
  <g transform="translate(-6 -4)">
    <rect x="52" y="88" width="78" height="72" rx="12" fill="url(#g${p.id})" stroke="${INK}" stroke-width="4"/>
    <rect x="46" y="70" width="90" height="26" rx="9" fill="${p.to}" stroke="${INK}" stroke-width="4"/>
    <rect x="84" y="70" width="14" height="90" fill="${p.accent}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M91 70 q-26 -6 -26 -18 q0 -12 14 -10 q12 2 12 28 z" fill="${p.accent}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M91 70 q26 -6 26 -18 q0 -12 -14 -10 q-12 2 -12 28 z" fill="${p.accent}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  </g>
  <g transform="translate(140 118) rotate(-8)">
    <circle cx="0" cy="0" r="26" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M-18 -14 l -3 -14 l 14 6 z" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M18 -14 l 3 -14 l -14 6 z" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${face(0, 3, 0.5)}
    ${heart(14, -14, 7, p.accent, 3)}
  </g>
  ${spark(46, 50, 9, '#fff')}
  ${spark(166, 66, 6, '#fff', 0.85)}
  ${spark(38, 122, 5, p.accent, 0.9)}`;
}

const DRAW = { mug, kitty, globe, gloss, liner, palette, makeup: mirror, pack };

/* ------------------------------------------------------------------ export */

export function artSVG(art, { className = 'art' } = {}) {
  const id = `g${++counter}`;
  const p = { ...art, id };
  const draw = DRAW[art.kind] || mug;
  return `<svg class="${className}" viewBox="0 0 200 200" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${art.from}"/>
      <stop offset="1" stop-color="${art.to}"/>
    </linearGradient>
    <radialGradient id="${id}b" cx=".2" cy=".1" r="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".9"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id})" opacity=".55"/>
  <rect width="200" height="200" fill="url(#${id}b)"/>
  <g fill="${art.accent}" opacity=".22">
    <circle cx="30" cy="34" r="2.5"/><circle cx="172" cy="152" r="2"/>
    <circle cx="158" cy="30" r="1.8"/><circle cx="24" cy="150" r="2"/>
  </g>
  ${draw(p)}
</svg>`;
}

/** Illustration statique affichée si WebGL n'est pas disponible. */
export function heroFallbackSVG() {
  const p = { from: '#ffd7ea', to: '#ff9ecd', accent: '#ff4f9e', id: 'fallback' };
  return `<svg class="hero-fallback__art" viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="fallback" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/>
    </linearGradient>
    <radialGradient id="fallback-shadow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#b3266b" stop-opacity=".45"/>
      <stop offset="1" stop-color="#b3266b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="120" cy="228" rx="86" ry="22" fill="url(#fallback-shadow)"/>
  <g transform="translate(10 6)">${mug(p)}</g>
  ${spark(48, 46, 12, '#fff')}
  ${spark(206, 92, 8, '#fff')}
  ${heart(206, 40, 12, '#ff4f9e', 4)}
  </svg>`;
}

/** Petite icône de sac pour le panier. */
export const bagIcon = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`;
