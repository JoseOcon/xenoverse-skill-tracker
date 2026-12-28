/*
 * Draws each skill's emblem from its data.
 *   1. pickShape   -> what to draw (fist, beam, orb…), from type and name.
 *   2. pickPalette -> the type's colors, except ice and fire.
 *   3. drawEmblem  -> energy (emblem-energy.js) plus, in some shapes, a figure (emblem-figures.js).
 *
 * Lists and tabs show a still picture cut from img/emblems.webp: it costs nothing to draw.
 * Only the medallion of the skill page is animated, and it stops by itself. After changing a drawing, run
 * "npm run dev" and open http://localhost:8787/bake to create that image again.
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

/** Hidden SVG with the paints that races and dragon balls share. */
function createPaints() {
  const template = document.createElement('template');
  template.innerHTML = `<svg class="paints" aria-hidden="true"><defs>${DRAGON_BALL}${RACE_BADGE}`
    + '<clipPath id="race-clip"><circle cx="32" cy="32" r="30"/></clipPath></defs></svg>';
  document.body.prepend(template.content);
}
createPaints();

/* ---- Drawing ---- */

/* The moment (in seconds) that best shows each shape when it is still */
const STILL_TIME = {
  beam: 2.1, orb: 1.32, volley: 7.04, impact: 0.42, fist: 1.1, combo: 0.62, rush: 1.2,
  kick: 0.72, blade: 0.62, dual: 0.9, evasive: 0.85, support: 0.62, awoken: 1.55,
};
const VARIANTS = 2;   // versions of each drawing, so they do not all look alike

const emblemOf = (skill) => ({ shape: pickShape(skill), palette: pickPalette(skill), variant: seed(skill.id) % VARIANTS });

/** Draws the solid figure, in the shapes that have one, on a square canvas. */
function drawFigure(ctx, { shape, palette, variant }, time) {
  const pixels = ctx.canvas.width;
  ctx.save();
  ctx.clearRect(0, 0, pixels, pixels);
  ctx.scale(pixels / 100, pixels / 100);
  FIGURES[shape]?.(ctx, time, PALETTES[palette], variant);
  ctx.restore();
}

/* ---- Still picture, for lists and tabs ---- */

/* Pictures in img/emblems.webp, in order; each one takes VARIANTS cells. */
const SHEET = [
  'awoken-awoken', 'beam-ice', 'beam-ki', 'beam-ultimate', 'blade-fire', 'blade-ice', 'blade-ki',
  'blade-strike', 'blade-ultimate', 'combo-strike', 'dual-dual', 'dual-fire', 'evasive-evasive',
  'evasive-fire', 'fist-strike', 'impact-fire', 'impact-ki', 'impact-strike', 'impact-ultimate',
  'kick-strike', 'orb-custom', 'orb-fire', 'orb-ice', 'orb-ki', 'orb-ultimate', 'rush-strike',
  'support-fire', 'support-support', 'volley-fire', 'volley-ice', 'volley-ki', 'volley-ultimate',
];
const SHEET_COLUMNS = 8;

function createEmblem(skill) {
  const { shape, palette, variant } = emblemOf(skill);
  const cell = SHEET.indexOf(`${shape}-${palette}`) * VARIANTS + variant;
  const rows = Math.ceil(SHEET.length * VARIANTS / SHEET_COLUMNS);
  const emblem = document.createElement('span');
  emblem.className = 'emblem';
  emblem.style.backgroundSize = `${SHEET_COLUMNS * 100}% ${rows * 100}%`;
  emblem.style.backgroundPosition =
    `${cell % SHEET_COLUMNS / (SHEET_COLUMNS - 1) * 100}% ${Math.floor(cell / SHEET_COLUMNS) / (rows - 1) * 100}%`;
  return emblem;
}

/* ---- Animation, for the medallion ---- */

const MAX_PIXELS = 512;
const MIN_PIXELS = 160;
const FRAME = 1000 / 30;   // 30 images per second are enough, and half the work
const SLOW_FRAME = 60;   // milliseconds
/* Seconds that each shape takes to repeat; the ones without a clear start use 3 */
const CYCLE = { beam: 3.6, impact: 2.4, fist: 2.4, kick: 2.4, blade: 2.4, combo: 1.8, evasive: 1.7 };
const REPEATS = 2;

let sharpness = 1;   // goes down on devices that cannot keep up
let playing = null;   // the emblem being animated; a new one stops the previous

/** Fills "holder" with the emblem. It plays a few times and rests; hover or tap plays it again. */
function playEmblem(holder, skill) {
  const emblem = emblemOf(skill);
  const gl = energyContext();
  playing = emblem;
  if (!gl) {
    holder.replaceChildren(createEmblem(skill));
    return;
  }
  const { shape } = emblem;
  const wanted = Math.round(holder.clientWidth * Math.min(devicePixelRatio, 2));
  const pixels = Math.min(MAX_PIXELS, Math.max(200, wanted));
  const energyPixels = () => Math.max(MIN_PIXELS, Math.round(pixels * sharpness));
  const figure = document.createElement('canvas');
  figure.width = figure.height = pixels;
  const ctx = figure.getContext('2d');
  const hasFigure = shape in FIGURES;
  const draw = (time) => {
    paintEnergy(emblem, energyPixels(), time);
    if (hasFigure) drawFigure(ctx, emblem, time);
  };

  // It ends on the moment that looks best still.
  const end = STILL_TIME[shape] + REPEATS * (CYCLE[shape] ?? 3);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let isRunning = false;
  let time, previous, slowFrames;

  const frame = (now) => {
    const box = holder.getBoundingClientRect();
    isRunning = playing === emblem && box.width > 0;   // another skill, or back to the list
    if (!isRunning) return;
    if (gl.isContextLost()) return playEmblem(holder, skill);
    if (!isEnergyReady(shape)) return requestAnimationFrame(frame);

    // Someone using another window does not need it moving here.
    const canRest = time >= end || reduced.matches || !document.hasFocus() || box.bottom < 0 || box.top > innerHeight;
    if (canRest) {
      isRunning = false;
      draw(end);
      return;
    }
    const elapsed = now - previous;
    if (elapsed >= FRAME - 4) {
      // Ten slow images in a row: paint fewer pixels
      slowFrames = previous && elapsed > SLOW_FRAME ? slowFrames + 1 : 0;
      if (slowFrames === 10) {
        sharpness *= 0.7;
        slowFrames = 0;
      }
      time += previous ? Math.min(elapsed, 100) / 1000 : 0;
      previous = now;
      draw(time);
    }
    requestAnimationFrame(frame);
  };
  const start = () => {
    if (isRunning) return;
    isRunning = true;
    time = previous = slowFrames = 0;
    requestAnimationFrame(frame);
  };

  gl.clear(gl.COLOR_BUFFER_BIT);
  holder.replaceChildren(gl.canvas, ...(hasFigure ? [figure] : []));
  holder.onpointerenter = start;
  holder.onclick = start;
  start();
}

/* Starting WebGL takes a moment: better while nothing is happening than on the first skill. */
addEventListener('load', () => setTimeout(() => (window.requestIdleCallback ?? setTimeout)(energyContext), 1000));
