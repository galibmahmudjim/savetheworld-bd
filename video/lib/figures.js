// Village cast and props. The three supplied cutouts cover Shuddho, Dipti and
// Jangjal; everyone else in the script — Dadi, the children on the mat, the
// elder, the mother — is drawn here in the same flat outlined style.
const { INK, S } = require('./art');
const { fmt: f } = require('./util');

const SKIN = ['#F3C9A0', '#E8B98C', '#D9A273', '#F6D3B0'];
const HAIR = '#2A2320';

/* ------------------------------------------------------------- audience --- */

// Children seen from behind, sitting on the mat. Drawing the backs of their
// heads keeps the focus on Dadi and lets a whole row read as one crowd.
function childBack(x, y, s = 1, shirt = '#E8734A', bob = 0, hairStyle = 0) {
  const braid = hairStyle === 1
    ? `<path d="M -32 -4 q -12 26 -6 44" fill="none" stroke="${HAIR}" stroke-width="9" stroke-linecap="round"/>
       <path d="M 32 -4 q 12 26 6 44" fill="none" stroke="${HAIR}" stroke-width="9" stroke-linecap="round"/>
       <circle cx="-38" cy="42" r="6" fill="#D83C3C" ${S(3)}/>
       <circle cx="38" cy="42" r="6" fill="#D83C3C" ${S(3)}/>`
    : '';
  const bun = hairStyle === 2
    ? `<circle cx="0" cy="-44" r="15" fill="${HAIR}" ${S(4)}/>` : '';
  return `<g transform="translate(${f(x)},${f(y + bob)}) scale(${f(s)})">
    <path d="M -56 70 q 0 -52 56 -52 q 56 0 56 52 Z" fill="${shirt}" ${S(5)}/>
    <circle cx="0" cy="-16" r="38" fill="${HAIR}" ${S(5)}/>
    <path d="M -38 -16 q 38 22 76 0" fill="${HAIR}" stroke="none"/>
    ${bun}${braid}
  </g>`;
}

/* ------------------------------------------------------------------ Dadi -- */

// Seated on a low wooden stool: white cotton sari with a green border,
// round glasses, silver hair. `gesture` raises her storytelling hand.
function dadi(x, y, s = 1, gesture = 0, lean = 0) {
  const armA = -20 - gesture * 70;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <rect x="-56" y="-6" width="112" height="22" rx="6" fill="#9B6B3F" ${S(5)}/>
    <rect x="-44" y="16" width="14" height="30" rx="4" fill="#80552F" ${S(4)}/>
    <rect x="30" y="16" width="14" height="30" rx="4" fill="#80552F" ${S(4)}/>
    <g transform="rotate(${f(lean)})">
      <path d="M -74 -6 q 6 -108 74 -108 q 68 0 74 108 Z" fill="#FBF7EE" ${S(5)}/>
      <path d="M -74 -6 q 6 -108 74 -108" fill="none" stroke="#3E8E3C" stroke-width="9"/>
      <path d="M 74 -6 q -6 -108 -74 -108" fill="none" stroke="#3E8E3C" stroke-width="9"/>
      <path d="M -40 -96 q 40 -18 80 0 l -6 90 q -34 12 -68 0 Z" fill="#F4EDE0" ${S(4)}/>
      <path d="M -60 -74 q -24 40 -16 70" fill="none" stroke="#FBF7EE" stroke-width="22" stroke-linecap="round"/>
      <path d="M -60 -74 q -24 40 -16 70" fill="none" ${S(4)}/>
      <g transform="rotate(${f(armA)} 54 -74)">
        <path d="M 54 -74 q 30 22 34 54" fill="none" stroke="#FBF7EE" stroke-width="22" stroke-linecap="round"/>
        <path d="M 54 -74 q 30 22 34 54" fill="none" ${S(4)}/>
        <circle cx="90" cy="-18" r="14" fill="${SKIN[2]}" ${S(4)}/>
      </g>
      <circle cx="-78" cy="-6" r="13" fill="${SKIN[2]}" ${S(4)}/>
      <circle cx="0" cy="-146" r="46" fill="${SKIN[2]}" ${S(5)}/>
      <path d="M -46 -152 q 10 -46 46 -46 q 36 0 46 46 q -46 -20 -92 0 Z" fill="#D8D4CE" ${S(5)}/>
      <circle cx="46" cy="-168" r="17" fill="#D8D4CE" ${S(5)}/>
      <path d="M -46 -150 q -14 10 -16 28" fill="none" stroke="#FBF7EE" stroke-width="14" stroke-linecap="round"/>
      <circle cx="-17" cy="-146" r="13" fill="none" ${S(4)}/>
      <circle cx="17" cy="-146" r="13" fill="none" ${S(4)}/>
      <path d="M -4 -146 L 4 -146 M -30 -148 L -42 -152 M 30 -148 L 42 -152" ${S(3.5)} fill="none"/>
      <circle cx="-17" cy="-146" r="4" fill="${INK}"/>
      <circle cx="17" cy="-146" r="4" fill="${INK}"/>
      <path d="M -14 -120 q 14 14 28 0" fill="none" ${S(4)}/>
      <circle cx="-34" cy="-126" r="7" fill="#F0A58E" opacity="0.6"/>
      <circle cx="34" cy="-126" r="7" fill="#F0A58E" opacity="0.6"/>
    </g>
  </g>`;
}

/* -------------------------------------------------------------- villagers - */

// Elder in lungi and white panjabi.
function elder(x, y, s = 1, nod = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -40 0 L -34 -84 L 34 -84 L 40 0 Z" fill="#C9CEC6" ${S(5)}/>
    <path d="M -42 -84 q 6 -72 42 -72 q 36 0 42 72 Z" fill="#FDFBF6" ${S(5)}/>
    <path d="M 0 -152 L 0 -84" stroke="#DEDAD2" stroke-width="3"/>
    <circle cx="0" cy="-186" r="34" fill="${SKIN[2]}" ${S(5)}/>
    <path d="M -34 -196 q 34 -26 68 0 q -34 -14 -68 0 Z" fill="#E6E3DE" ${S(4)}/>
    <path d="M -22 -166 q 22 20 44 0 q -8 24 -44 0 Z" fill="#E6E3DE" ${S(4)}/>
    <circle cx="-13" cy="-190" r="3.5" fill="${INK}"/>
    <circle cx="13" cy="-190" r="3.5" fill="${INK}"/>
    <g transform="rotate(${f(nod)} 0 -120)">
      <path d="M -40 -130 q -22 34 -16 64" fill="none" stroke="#FDFBF6" stroke-width="19" stroke-linecap="round"/>
      <path d="M -40 -130 q -22 34 -16 64" fill="none" ${S(4)}/>
      <circle cx="-56" cy="-62" r="11" fill="${SKIN[2]}" ${S(4)}/>
      <path d="M 40 -130 q 22 34 16 64" fill="none" stroke="#FDFBF6" stroke-width="19" stroke-linecap="round"/>
      <path d="M 40 -130 q 22 34 16 64" fill="none" ${S(4)}/>
      <circle cx="56" cy="-62" r="11" fill="${SKIN[2]}" ${S(4)}/>
    </g>
  </g>`;
}

// Mother seated with a baby in her lap.
function motherWithBaby(x, y, s = 1, rock = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -62 0 q 4 -92 62 -92 q 58 0 62 92 Z" fill="#C2577E" ${S(5)}/>
    <path d="M -46 -62 q 46 -22 92 0" fill="none" stroke="#E07BA0" stroke-width="7"/>
    <circle cx="0" cy="-124" r="38" fill="${SKIN[1]}" ${S(5)}/>
    <path d="M -38 -132 q 14 -40 38 -40 q 24 0 38 40 q -38 -22 -76 0 Z" fill="${HAIR}" ${S(5)}/>
    <path d="M -46 -76 q -22 30 -10 56" fill="none" stroke="#C2577E" stroke-width="17" stroke-linecap="round"/>
    <path d="M -46 -76 q -22 30 -10 56" fill="none" ${S(4)}/>
    <circle cx="-54" cy="-18" r="11" fill="${SKIN[1]}" ${S(4)}/>
    <circle cx="-11" cy="-124" r="3.6" fill="${INK}"/>
    <circle cx="11" cy="-124" r="3.6" fill="${INK}"/>
    <path d="M -7 -108 q 7 7 14 0" fill="none" ${S(3.5)}/>
    <g transform="translate(26,-44) rotate(${f(rock)})">
      <ellipse cx="0" cy="6" rx="24" ry="19" fill="#F6E27A" ${S(4)}/>
      <circle cx="4" cy="-18" r="18" fill="${SKIN[3]}" ${S(4)}/>
      <path d="M -12 -24 q 16 -14 32 0 q -16 -6 -32 0 Z" fill="${HAIR}" ${S(3)}/>
      <circle cx="-2" cy="-18" r="2.6" fill="${INK}"/>
      <circle cx="11" cy="-18" r="2.6" fill="${INK}"/>
    </g>
  </g>`;
}

// Generic standing child, used for the clean-up at the end.
function childStanding(x, y, s = 1, frock = '#4FA9D8', armUp = 0, hop = 0, flip = false) {
  return `<g transform="translate(${f(x)},${f(y - hop)}) scale(${f(flip ? -s : s)},${f(s)})">
    <path d="M -14 0 q -10 -4 -2 -10 l 12 0 Z" fill="#D8503C" ${S(3.5)}/>
    <path d="M 14 0 q 10 -4 2 -10 l -12 0 Z" fill="#D8503C" ${S(3.5)}/>
    <path d="M -9 -10 L -9 -48 M 9 -10 L 9 -48" stroke="${SKIN[0]}" stroke-width="12" stroke-linecap="round"/>
    <path d="M -34 -48 q 4 -58 34 -58 q 30 0 34 58 Z" fill="${frock}" ${S(5)}/>
    <circle cx="0" cy="-130" r="30" fill="${SKIN[0]}" ${S(5)}/>
    <path d="M -30 -138 q 12 -32 30 -32 q 18 0 30 32 q -30 -18 -60 0 Z" fill="${HAIR}" ${S(5)}/>
    <circle cx="-9" cy="-130" r="3.4" fill="${INK}"/>
    <circle cx="9" cy="-130" r="3.4" fill="${INK}"/>
    <path d="M -7 -116 q 7 8 14 0" fill="none" ${S(3.4)}/>
    <circle cx="-20" cy="-120" r="5" fill="#F0A58E" opacity="0.55"/>
    <circle cx="20" cy="-120" r="5" fill="#F0A58E" opacity="0.55"/>
    <path d="M -30 -94 q -20 24 -16 48" fill="none" stroke="${SKIN[0]}" stroke-width="12" stroke-linecap="round"/>
    <g transform="rotate(${f(-armUp * 110)} 30 -94)">
      <path d="M 30 -94 q 20 24 16 48" fill="none" stroke="${SKIN[0]}" stroke-width="12" stroke-linecap="round"/>
    </g>
  </g>`;
}

/* ----------------------------------------------------------------- props -- */

// Dipti's red-and-green pinwheel, drawn as vector so it can actually spin.
// The painted one is erased from her cutout and this sits on the same hub.
function pinwheel(x, y, s = 1, rot = 0, glow = 0) {
  const blade = (a, fill) => `<path d="M 0 0 L 92 -34 Q 112 8 74 42 Q 34 40 0 0 Z" fill="${fill}" ${S(5)}
      transform="rotate(${a})"/>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    ${glow > 0 ? `<circle cx="0" cy="0" r="190" fill="#FFE27A" opacity="${f(glow * 0.30)}"/>
                  <circle cx="0" cy="0" r="128" fill="#FFF3C4" opacity="${f(glow * 0.40)}"/>` : ''}
    <path d="M 0 0 L 0 232" stroke="#E6E6E6" stroke-width="13" stroke-linecap="round"/>
    <path d="M 0 0 L 0 232" fill="none" ${S(3)}/>
    <g transform="rotate(${f(rot)})">
      ${blade(0, '#D8363C')}${blade(90, '#2E9B47')}${blade(180, '#D8363C')}${blade(270, '#2E9B47')}
    </g>
    <circle cx="0" cy="0" r="15" fill="#F2C94C" ${S(5)}/>
  </g>`;
}

// Single-use plastic litter. kind: bottle | wrapper | bag | juice | mask | cup
function trash(kind, x, y, s = 1, rot = 0, op = 1) {
  const body = {
    bottle: `<path d="M -11 -34 q 11 -8 22 0 l 4 56 q -15 8 -30 0 Z" fill="#CFE9F5" ${S(3.5)}/>
             <rect x="-7" y="-46" width="14" height="14" rx="3" fill="#8FC9E2" ${S(3.5)}/>
             <path d="M -6 -22 l 0 38" stroke="#FFFFFF" stroke-width="4" opacity="0.8"/>`,
    wrapper: `<path d="M -30 -14 q 30 -12 60 0 q -8 16 0 28 q -30 10 -60 0 q 8 -14 0 -28 Z"
             fill="#F2C94C" ${S(3.5)}/><path d="M -14 2 l 28 0" stroke="#C98F18" stroke-width="4"/>`,
    bag: `<path d="M -26 -18 q 26 -16 52 0 q 10 34 -4 44 q -22 8 -44 0 q -14 -10 -4 -44 Z"
             fill="#E9F1F4" ${S(3.5)} opacity="0.95"/>
             <path d="M -12 -18 q 12 -12 24 0" fill="none" ${S(3)}/>`,
    juice: `<rect x="-16" y="-26" width="32" height="48" rx="3" fill="#F09A3E" ${S(3.5)}/>
             <rect x="-10" y="-16" width="20" height="16" rx="2" fill="#FBE3C2"/>
             <path d="M 8 -26 l 10 -18" stroke="#D8503C" stroke-width="4" stroke-linecap="round"/>`,
    mask: `<path d="M -24 -12 q 24 -14 48 0 q 4 24 -24 30 q -28 -6 -24 -30 Z" fill="#BFE0F0" ${S(3.5)}/>
             <path d="M -24 -10 l -12 -8 M 24 -10 l 12 -8" stroke="#DDE9EE" stroke-width="4" stroke-linecap="round"/>
             <path d="M -20 0 l 40 0 M -20 8 l 40 0" stroke="#9CC6DA" stroke-width="3"/>`,
    cup: `<path d="M -16 -20 l 32 0 l -5 42 l -22 0 Z" fill="#F4F6F7" ${S(3.5)}/>
             <ellipse cx="0" cy="-20" rx="16" ry="5" fill="#DCE4E8" ${S(3)}/>`,
  }[kind];
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})" opacity="${f(op)}">${body}</g>`;
}

const TRASH_KINDS = ['bottle', 'wrapper', 'bag', 'juice', 'mask', 'cup'];

// The red notched sack-mask Jangjal wears, for the moment it is knocked loose.
function jangjalMask(x, y, s = 1, rot = 0, op = 1) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})" opacity="${f(op)}">
    <path d="M -44 -46 l 88 0 l -14 92 l -60 0 Z" fill="#D9452A" ${S(5)}/>
    <path d="M -44 -46 l 11 -14 l 11 14 l 11 -14 l 11 14 l 11 -14 l 11 14 l 11 -14 l 11 14 Z"
          fill="#D9452A" ${S(5)}/>
    <path d="M -26 -6 l 20 10 l -20 8 Z" fill="#FFC53D" ${S(3)}/>
    <path d="M 26 -6 l -20 10 l 20 8 Z" fill="#FFC53D" ${S(3)}/>
    <path d="M -22 28 l 10 -10 l 10 10 l 10 -10 l 10 10" fill="none" ${S(4)}/>
  </g>`;
}

module.exports = {
  childBack, dadi, elder, motherWithBaby, childStanding,
  pinwheel, trash, TRASH_KINDS, jangjalMask, SKIN, HAIR,
};
