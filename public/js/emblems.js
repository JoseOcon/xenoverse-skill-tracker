/*
 * Picks each skill's emblem from its data.
 *   1. pickShape -> which drawing (fist, beam, orb…), from type and name.
 *   2. pickColor -> the type's color, except ice and fire.
 *
 * Lists and tabs cut a still picture from img/emblems.webp: it costs nothing to draw.
 * Only the medallion of the skill page moves. Its files are in img/emblems/: beam-ki.webp is the entrance,
 * played once; beam-ki-loop.webp keeps moving after it; beam-ki-still.webp is for reduced motion.
 */
'use strict';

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

function pickColor(skill) {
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

/** Half of the skills get the drawing mirrored, so they do not all look alike. */
const emblemOf = (skill) => ({
  name: `${pickShape(skill)}-${pickColor(skill)}`,
  mirrored: seed(skill.id) % 2 === 1,
});

/* ---- Still picture, for lists and tabs ---- */

/* Pictures in img/emblems.webp, in order: from left to right and from top to bottom. */
const SHEET_COLUMNS = 8;
const SHEET = [
  'awoken-awoken', 'beam-ice', 'beam-ki', 'beam-ultimate', 'blade-fire', 'blade-ice', 'blade-ki', 'blade-strike',
  'blade-ultimate', 'combo-strike', 'dual-dual', 'dual-fire', 'evasive-evasive', 'evasive-fire', 'fist-strike', 'impact-fire',
  'impact-ki', 'impact-strike', 'impact-ultimate', 'kick-strike', 'orb-custom', 'orb-fire', 'orb-ice', 'orb-ki',
  'orb-ultimate', 'rush-strike', 'support-fire', 'support-support', 'volley-fire', 'volley-ice', 'volley-ki', 'volley-ultimate',
];

function createEmblem({ name, mirrored = false }) {
  const cell = SHEET.indexOf(name);
  const rows = Math.ceil(SHEET.length / SHEET_COLUMNS);
  const emblem = document.createElement('span');
  emblem.className = 'emblem';
  emblem.classList.toggle('mirrored', mirrored);
  emblem.style.backgroundSize = `${SHEET_COLUMNS * 100}% ${rows * 100}%`;
  emblem.style.backgroundPosition =
    `${cell % SHEET_COLUMNS / (SHEET_COLUMNS - 1) * 100}% ${Math.floor(cell / SHEET_COLUMNS) / (rows - 1) * 100}%`;
  return emblem;
}

/* ---- Animation, for the medallion ---- */

/* Milliseconds that each entrance lasts; the loop starts right after */
const ENTRANCE = {
  awoken: 934, beam: 705, blade: 540, combo: 600, dual: 807, evasive: 430, fist: 510,
  impact: 480, kick: 530, orb: 540, rush: 470, support: 585, volley: 485,
};
const PATIENCE = 700;   // on slow connections, show the still picture after this long

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stopEmblem = () => {};   // stops the emblem on screen before showing another

/** Fills "holder" with the emblem: entrance once, then it keeps moving while it is in sight. Tap to repeat. */
function playEmblem(holder, emblem) {
  stopEmblem();
  const { name, mirrored } = emblem;
  const file = `img/emblems/${name}`;
  const abort = new AbortController();
  const image = new Image();
  image.alt = '';
  image.classList.toggle('mirrored', mirrored);
  let timer, address, isVisible = false;
  let turn = 0;   // each entrance cancels what the previous one left pending

  const download = async (url) => {
    const response = await fetch(url, { signal: abort.signal });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response.blob();
  };
  /* A new address every time: with the same one, browsers do not play a finished animation again. */
  const show = async (blob) => {
    const next = URL.createObjectURL(blob);
    const previous = address;
    address = next;
    image.src = next;
    await image.decode().catch(() => {});
    if (previous) URL.revokeObjectURL(previous);
    if (address === next && !image.isConnected && !abort.signal.aborted) holder.replaceChildren(image);
  };
  const showStill = () => {
    clearTimeout(timer);
    holder.replaceChildren(createStill());
  };
  const createStill = () => {
    const still = new Image();
    still.alt = '';
    still.className = image.className;
    still.src = `${file}-still.webp`;
    return still;
  };

  let entrance, loop;
  const keepMoving = async () => {
    const current = turn;
    const blob = await loop;
    if (blob && isVisible && current === turn && !abort.signal.aborted) show(blob);
  };
  const start = async () => {
    clearTimeout(timer);
    const current = ++turn;
    if (reducedMotion.matches) return showStill();
    // The entrance goes first; the loop downloads while it plays.
    entrance ??= download(`${file}.webp`);
    loop ??= entrance.then(() => download(`${file}-loop.webp`)).catch(() => null);
    const wait = new Promise((resolve) => { timer = setTimeout(resolve, PATIENCE); });
    const blob = await Promise.race([entrance, wait]).catch(() => null);
    if (abort.signal.aborted || !isVisible || current !== turn) return;
    clearTimeout(timer);
    if (!blob) {   // late or failed: the still picture, and straight to the loop when it arrives
      showStill();
      return keepMoving();
    }
    await show(blob);
    if (!abort.signal.aborted && current === turn) timer = setTimeout(keepMoving, ENTRANCE[name.split('-')[0]] + 60);
  };

  // Out of sight, or back on the list: nothing moves.
  let hasPlayed = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === isVisible) return;
    isVisible = entry.isIntersecting;
    if (!isVisible) showStill();
    else if (hasPlayed && !reducedMotion.matches) keepMoving();
    else {
      hasPlayed = true;
      start();
    }
  });
  stopEmblem = () => {
    abort.abort();
    observer.disconnect();
    clearTimeout(timer);
    if (address) URL.revokeObjectURL(address);
  };
  holder.replaceChildren();
  holder.onclick = start;
  observer.observe(holder);
}

/* ---- Burst of the dragon ball, when a skill is marked ---- */

const BURST = 655;   // milliseconds that img/ball-burst.webp lasts
let burstFile, burstDownload;
let stopBurst = () => {};

/** Has the burst ready before the first tap. If it never arrives, the ball just pops in with CSS. */
function loadBurst() {
  if (reducedMotion.matches) return;
  burstDownload ??= fetch('img/ball-burst.webp')
    .then((response) => (response.ok ? response.blob() : undefined))
    .then((blob) => { burstFile = blob; })
    .catch(() => {});
}

/** Plays the burst once over the ball of the medallion or the button, and leaves the still ball in its place. */
function playBurst(holder) {
  stopBurst();
  if (!burstFile || reducedMotion.matches) return;
  const address = URL.createObjectURL(burstFile);
  const image = new Image();
  let timer;
  stopBurst = () => {
    clearTimeout(timer);
    image.remove();
    URL.revokeObjectURL(address);
    holder.classList.remove('bursting');
    stopBurst = () => {};
  };
  image.alt = '';
  image.className = 'owned-burst';
  image.onload = () => { timer = setTimeout(stopBurst, BURST + 60); };
  image.onerror = stopBurst;
  image.src = address;
  holder.classList.add('bursting');
  holder.append(image);
}
