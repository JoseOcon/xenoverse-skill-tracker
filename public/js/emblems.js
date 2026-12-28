/*
 * Draws each skill's emblem from its data.
 *   1. pickShape   -> what to draw (fist, beam, orb…), from type and name.
 *   2. pickPalette -> the type's colors, except ice and fire.
 *   3. SHAPES      -> the drawing itself, in emblem-shapes.js.
 * The ID number changes details (spikes, rotation) so they do not all look alike.
 */
'use strict';

/* [main color, light, deep] */
const PALETTES = {
  strike: ['#ff8a2b', '#ffe3b0', '#8f2f06'],
  ki: ['#35a7ff', '#c4ecff', '#0c3f9c'],
  support: ['#a678ff', '#e9dcff', '#3f1f8f'],
  ultimate: ['#ffc414', '#fff2b0', '#a34f00'],
  dual: ['#ff5f86', '#ffd3dd', '#8a1240'],
  evasive: ['#33d596', '#d2ffec', '#0a6b52'],
  awoken: ['#ffb612', '#fff0a8', '#5a2300'],
  custom: ['#9fb6dc', '#eef4ff', '#3b5281'],
  ice: ['#5fd2ff', '#ecfbff', '#1b6fae'],
  fire: ['#ff4f24', '#ffd98a', '#8c0f05'],
};
/* Second energy of the dual attacks */
const SECOND_ENERGY = ['#ffc93c', '#fff3c4', '#b45a00'];

/* Words in the (Spanish or English) name that decide the shape. First match wins. */
const STRIKE_SHAPES = [
  [/garra|tajo|espada|corte|hoja|cuchill|lanza|slicer|edge/, 'blade'],
  [/patada|kick|rodilla|knee/, 'kick'],
  [/combo|rafaga|rush|barrage|serie|multi|ataque continuo/, 'combo'],
  [/puno|fist|punch|golpe|gancho|smash|mano|palma/, 'fist'],
  [/vuelo|carga|embest|impulso|ascenso|colision|cabez|tackle|charge|torbellino|giro|remolino|dash|flight/, 'rush'],
  [/./, 'impact'],
];
const KI_SHAPES = [
  [/espada|tajo|corte|sword|blade/, 'blade'],
  [/patada|puno|golpe|arremetida|embate|rush|combo|strike/, 'impact'],
  [/bola|esfera|genkidama|disco|bomb|meteor|nova/, 'orb'],
  [/kamehameha|onda|canon|rayo|haz|destello|beam|flash|masenko/, 'beam'],
  [/./, 'volley'],
];

/* Always Latin American and English names, so the emblem does not change with the language. */
const namesOf = ({ texts, name }) =>
  normalize(texts ? `${texts.latam.name} ${texts.english.name}` : name);

function pickShape(skill) {
  const { category } = skill;
  if (category === 'custom') return 'orb';
  if (!['strike', 'ki', 'ultimate'].includes(category)) return category;
  const rules = category === 'strike' ? STRIKE_SHAPES : KI_SHAPES;
  return rules.find(([words]) => words.test(namesOf(skill)))?.[1] ?? 'impact';
}

function pickPalette(skill) {
  const names = namesOf(skill);
  if (/hielo|congel|\bice\b|freez/.test(names)) return 'ice';
  if (/fuego|llama|ardi|quem|abras|burn|flame/.test(names)) return 'fire';
  return skill.category;
}

/** Fixed number for each skill: from its ID, or from its name. */
function seed(id) {
  const number = Number(id.slice(3));
  if (Number.isFinite(number)) return number + id.charCodeAt(0);
  return [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
}

/* Background of the race portraits */
const RACE_BADGE = '<radialGradient id="race-badge" cy=".35" r=".7"><stop offset="0" stop-color="#5b9be0"/><stop offset="1" stop-color="#173a73"/></radialGradient>';

/* Marks owned skills. An original drawing: orange ball with a star. */
const DRAGON_BALL = '<radialGradient id="ball-paint" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#fff0c2"/><stop offset=".25" stop-color="#ffc04d"/><stop offset=".65" stop-color="#ff8f14"/><stop offset="1" stop-color="#b84a00"/></radialGradient>'
  + '<symbol id="dragon-ball" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="url(#ball-paint)"/>'
  + '<path d="M20 10.5L22.7 17L29.7 17.5L24.3 22L26 28.8L20 25.1L14 28.8L15.7 22L10.3 17.5L17.3 17Z" fill="#c4200f" stroke="#c4200f" stroke-width="1.2" stroke-linejoin="round"/>'
  + '<path d="M7.5 15Q10 7.5 17.5 5Q12.5 10 7.5 15Z" fill="#fff" opacity=".85"/></symbol>';

/** The gradients of every palette, once for the whole page. */
function createPaints() {
  const stops = (list) => list.map(([offset, color, opacity = 1]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('');
  const bodyGradient = (id, [color, light, deep]) =>
    `<linearGradient id="main-${id}" x1=".15" y1="0" x2=".85" y2="1">${stops([[0, light], [0.32, color], [0.72, color], [1, deep]])}</linearGradient>`;
  const gradients = Object.entries(PALETTES).map(([id, palette]) => {
    const [color, light, deep] = palette;
    return bodyGradient(id, palette)
      + `<radialGradient id="glow-${id}">${stops([[0, color, 0.75], [0.45, color, 0.3], [1, color, 0]])}</radialGradient>`
      + `<radialGradient id="ball-${id}" cx=".42" cy=".38" r=".66">${stops([[0, '#fff'], [0.28, light], [0.66, color], [1, deep]])}</radialGradient>`
      + `<linearGradient id="tail-${id}">${stops([[0, color, 0], [0.55, color, 0.75], [1, light]])}</linearGradient>`
      + `<linearGradient id="skin-${id}" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fff'], [0.45, light], [1, color]])}</linearGradient>`;
  });
  const template = document.createElement('template');
  template.innerHTML = `<svg class="paints" aria-hidden="true"><defs>${gradients.join('')}${bodyGradient('second', SECOND_ENERGY)}${DRAGON_BALL}${RACE_BADGE}<clipPath id="race-clip"><circle cx="32" cy="32" r="30.5"/></clipPath></defs></svg>`;
  document.body.prepend(template.content);
}
createPaints();

/** Puts it all together: returns the emblem as an SVG element. */
function createEmblem(skill) {
  const shapeName = pickShape(skill);
  const id = pickPalette(skill);
  const [color, light, deep] = PALETTES[id];
  const paints = { color, light, deep, second: 'url(#main-second)' };
  for (const paint of ['main', 'glow', 'ball', 'tail', 'skin']) paints[paint] = `url(#${paint}-${id})`;

  const template = document.createElement('template');
  template.innerHTML = `<svg class="emblem shape-${shapeName}" viewBox="0 0 100 100" aria-hidden="true">`
    + '<path class="emblem-border" d="M26 2H74L98 26V74L74 98H26L2 74V26Z"/>'
    + `<g class="drawing">${SHAPES[shapeName](seed(skill.id), paints)}</g></svg>`;
  const emblem = template.content.firstChild;
  emblem.style.setProperty('--color', color);
  return emblem;
}
