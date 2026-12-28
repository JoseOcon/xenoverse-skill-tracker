/*
 * The drawings of the emblems, in a 100 x 100 box.
 * Each shape gets the skill's number (s, varies details) and its paints (p) and returns SVG.
 * Every moving part has a class; css/emblems.css animates them on the skill page only.
 *
 * Paints: p.color, p.light, p.deep   flat colors
 *         p.main                     gradient from light to deep, for bodies
 *         p.glow                     round gradient that fades out, for halos
 *         p.ball                     round gradient with a bright center, for energy balls
 *         p.tail                     gradient from transparent to color, for trails
 */
'use strict';

/* ---- Drawing helpers ---- */

/** Point at a distance from the center. 0 degrees is up, clockwise. */
function polar(radius, degrees) {
  const angle = (degrees - 90) * Math.PI / 180;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

const round1 = (number) => number.toFixed(1);

function circle(x, y, radius) {
  return `M${round1(x - radius)} ${round1(y)}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`;
}

/** Star with curved sides: long and short spikes in turns, like a flash of light. */
function flash(x, y, spikes, outer, inner, rotation, short = 0.62) {
  const at = (radius, degrees) => polar(radius, degrees).map((n, i) => round1(n + (i ? y : x))).join(' ');
  const step = 360 / spikes;
  let path = `M${at(outer, rotation)}`;
  for (let i = 0; i < spikes; i++) {
    const next = rotation + (i + 1) * step;
    path += `Q${at(inner, next - step / 2)} ${at((i + 1) % 2 && i + 1 < spikes ? outer * short : outer, next)}`;
  }
  return path + 'Z';
}

/** Comet flying to the right with its head at 0,0. */
const comet = (radius, length) =>
  `M${-length} 0C${-length * 0.55} ${-radius * 0.35} ${-radius * 1.3} ${-radius} 0 ${-radius}`
  + `A${radius} ${radius} 0 0 1 0 ${radius}C${-radius * 1.3} ${radius} ${-length * 0.55} ${radius * 0.35} ${-length} 0Z`;

/** Thin slash pointed at both ends, from x1,y1 to x2,y2, bent and as wide as asked. */
const slash = (x1, y1, x2, y2, bend, width) => {
  const [mx, my] = [(x1 + x2) / 2 + bend, (y1 + y2) / 2 + bend * 0.4];
  return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}Q${mx + width} ${my + width * 0.7} ${x1} ${y1}Z`;
};

const shape = (d, fill, className = '', more = '') =>
  `<path d="${d}" fill="${fill}"${className && ` class="${className}"`}${more && ' ' + more}/>`;
const line = (d, stroke, width, className = '', more = '') =>
  shape(d, 'none', className, `stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}`);
const group = (className, content) => `<g class="${className}">${content}</g>`;
const place = (transform, content) => `<g transform="${transform}">${content}</g>`;

/** Small sparks around the center; each one flies out in its own direction. */
const sparks = (s, p, count, distance) => Array.from({ length: count }, (_, i) => {
  const angle = s * 23 + 360 * i / count + (i % 2) * 14;
  return place(`rotate(${angle % 360} 50 50) translate(50 ${50 - distance + (i % 3) * 3})`,
    shape('M0 -5Q1.3 -1.3 1.6 0Q1.3 2.4 0 6Q-1.3 2.4 -1.6 0Q-1.3 -1.3 0 -5Z', p.light, 'spark'));
}).join('');

/* ---- The shapes ---- */

const SHAPES = {
  /* One hit: flash, shock wave and flying sparks */
  impact: (s, p) => {
    const turn = s * 17 % 45;
    return shape(circle(50, 50, 48), p.glow, 'halo')
      + line(circle(50, 50, 33), p.color, 2.5, 'shock', 'opacity=".55"')
      + group('burst', shape(flash(50, 50, 10 + s % 3 * 2, 47, 15, turn), p.main)
        + shape(flash(50, 50, 8, 28, 11, turn + 20), p.light)
        + shape(circle(50, 50, 8), '#fff'))
      + sparks(s, p, 6, 40);
  },

  /* Fist coming at you, over a flash */
  fist: (s, p) => {
    const finger = (x, y) => `M${x} ${y + 6}Q${x} ${y} ${x + 5.4} ${y}T${x + 10.8} ${y + 6}V${y + 19}Q${x + 10.8} ${y + 24} ${x + 5.4} ${y + 24}T${x} ${y + 19}Z`;
    const outline = `stroke="${p.deep}" stroke-width="2.2" stroke-linejoin="round"`;
    return shape(circle(50, 50, 48), p.glow, 'halo')
      + group('burst', shape(flash(50, 50, 12, 48, 21, s * 13 % 30), p.main))
      + group('punch',
        shape('M27 50Q27 45 32 45H70Q75 45 75 51V61Q75 77 60 78H42Q27 77 27 62Z', p.skin, '', outline)
        + [[27.5, 32], [38.6, 29], [49.7, 29.5], [60.8, 33]].map(([x, y]) => shape(finger(x, y), p.skin, '', outline)).join('')
        + shape('M27 55C20 57 20 67 28 68.5C36 70 45 68 53 66C60 64 59 55.5 52 56C44 56.5 35 56 27 55Z', p.skin, '', outline)
        + line('M31.5 37.5Q31.5 35 33.5 35M42.6 34.5Q42.6 32 44.6 32M53.7 35Q53.7 32.5 55.7 32.5M64.8 38.5Q64.8 36 66.8 36', '#fff', 1.8, '', 'opacity=".9"'));
  },

  /* Several hits in a row */
  combo: (s, p) => {
    const start = s * 19 % 360;
    const hits = [31, 26, 21].map((radius, i) => {
      const [x, y] = polar(23, start + i * 122);
      return group('hit', shape(circle(50 + x, 50 + y, radius), p.glow)
        + shape(flash(50 + x, 50 + y, 8, radius, radius * 0.3, s % 40 + i * 15), p.main)
        + shape(flash(50 + x, 50 + y, 8, radius * 0.55, radius * 0.2, s % 40 + i * 15 + 22), '#fff'));
    });
    return line('M14 70Q30 92 62 88M88 34Q78 10 46 10', p.color, 2.5, 'trace', 'opacity=".5"') + hits.join('');
  },

  /* Body charge wrapped in energy */
  rush: (s, p) => place(`rotate(${-34 + s % 5 * 6} 50 50) translate(8 6) scale(.88)`,
    line('M4 26H34M0 74H30M14 14H40M12 86H36', p.light, 1.8, 'wind', 'opacity=".6"')
    + group('dash',
      shape('M98 50C86 32 66 22 44 25C30 27 16 24 2 14C8 26 14 32 22 36C12 37 4 36 -4 33C2 43 9 47 18 50C9 53 2 57 -4 67C4 64 12 63 22 64C14 68 8 74 2 86C16 76 30 73 44 75C66 78 86 68 98 50Z', p.main, 'flame')
      + shape('M93 50C82 37 66 31 50 33C38 35 28 34 18 30C24 38 30 42 38 44C32 47 28 49 22 50C28 51 32 53 38 56C30 58 24 62 18 70C28 66 38 65 50 67C66 69 82 63 93 50Z', p.light, 'flame', 'opacity=".75"')
      + shape('M90 50C80 42 68 39 56 41C62 45 63 55 56 59C68 61 80 58 90 50Z', '#fff'))),

  /* Sweeping kick: a crescent and the hit at its end */
  kick: (s, p) => group('sweep',
    shape('M13 97C-10 48 24 -2 86 12C52 20 27 46 13 97Z', p.main)
    + shape('M13 84C2 48 30 11 74 14.5C44 22 25 46 13 84Z', p.light, '', 'opacity=".85"')
    + shape('M12 68C8 42 32 16 62 16C38 22 20 40 12 68Z', '#fff')
    + line('M29 86C34 60 50 42 72 35M42 88C46 70 57 56 70 50', p.color, 2, '', 'opacity=".55"'))
    + group('burst', shape(circle(76, 24, 24), p.glow)
      + shape(flash(76, 24, 8, 24, 7, s % 40), p.color)
      + shape(flash(76, 24, 8, 14, 5, s % 40 + 22), '#fff')),

  /* Claw or sword cuts */
  blade: (s, p) => {
    const count = 2 + s % 2;
    const cuts = Array.from({ length: count }, (_, i) => {
      const x = (i - (count - 1) / 2) * 21;
      const short = i === 1 && count === 3 ? 0 : 7;
      const [top, bottom] = [5 + short, 95 - short];
      return group('cut',
        shape(slash(70 + x, top, 26 + x, bottom, -13, 24), p.main)
        + shape(slash(68 + x, top + 5, 29 + x, bottom - 6, -7, 11), '#fff'));
    });
    return shape(circle(50, 50, 48), p.glow, 'halo')
      + shape(flash(50, 50, 8, 46, 6, s % 30), p.color, 'burst', 'opacity=".4"')
      + cuts.join('') + sparks(s, p, 5, 38);
  },

  /* Energy wave: ball in the hands, beam and the big front */
  beam: (s, p) => place(`translate(3 -3) rotate(${-42 + s % 4 * 3} 50 50) translate(6 5) scale(.9)`,
    group('wave',
      shape('M-7 50Q-5 35 9 34C22 32 34 32 45 28C54 25 60 21 74 21C93 21 107 34 107 50C107 66 93 79 74 79C60 79 54 75 45 72C34 68 22 68 9 66Q-5 65 -7 50Z', p.main)
      + shape('M-3 50Q0 39.5 10 39C24 38 36 37 47 34C56 31 62 28 75 28C90 28 101 38 101 50C101 62 90 72 75 72C62 72 56 69 47 66C36 63 24 62 10 61Q0 60.5 -3 50Z', p.light)
      + shape('M2 50Q5 44 14 43.5C28 43 39 42.5 50 40C59 37.5 65 35 76 35C88 35 95.5 42 95.5 50C95.5 58 88 65 76 65C65 65 59 62.5 50 60C39 57.5 28 57 14 56.5Q5 56 2 50Z', '#fff')
      + line('M4 45.5H40M10 54.5H44M0 50H30', p.color, 1.4, 'stream', 'stroke-dasharray="7 9" opacity=".8"')
      + [30, 45].slice(s % 2).map((x) => line(`M${x} 25a5 25 0 1 0 .1 0Z`, p.light, 1.8, 'ring')).join(''))
    + group('source', shape(circle(0, 50, 17), p.glow) + shape(flash(0, 50, 8, 17, 4.5, s % 20), '#fff'))),

  /* Big ball of energy */
  orb: (s, p) => {
    const bolt = (turn) => place(`rotate(${turn} 50 50)`, line('M50 17L46 25L53 29L48 38', '#fff', 1.7, 'bolt'));
    const arc = (radius, turn) => place(`rotate(${turn} 50 50)`,
      shape(`M50 ${50 - radius}A${radius} ${radius} 0 0 1 ${50 + radius} 50A${radius + 3} ${radius - 6} 0 0 0 50 ${50 - radius}Z`, p.light));
    return shape(circle(50, 50, 50), p.glow, 'halo')
      + group('orbit', [0, 120, 240].map((turn) => arc(44, turn + s % 60)).join(''))
      + group('orbit back', [40, 220].map((turn) => arc(38, turn + s % 40)).join(''))
      + group('core', shape(circle(50, 50, 32 - s % 3), p.ball)
        + shape('M30 41C33 30 43 24 53 25C43 28 35 34 30 41Z', '#fff', '', 'opacity=".8"'))
      + bolt(s * 31) + bolt(s * 31 + 130) + bolt(s * 31 + 235)
      + sparks(s, p, 6, 44);
  },

  /* Many small blasts */
  volley: (s, p) => {
    const spots = [[74, 28, 11], [40, 34, 8.5], [66, 62, 9.5], [30, 66, 7.5], [86, 54, 6]].slice(0, 3 + s % 3);
    return spots.map(([x, y, radius], i) => place(`translate(${x} ${y}) rotate(${-40 + (s + i) % 3 * 3})`,
      group('shot',
        shape(circle(0, 0, radius * 1.9), p.glow)
        + shape(comet(radius, radius * 4.6), p.tail)
        + shape(comet(radius * 0.62, radius * 2.6), p.light)
        + shape(circle(0.5, 0, radius * 0.48), '#fff')))).join('');
  },

  /* Two energies spinning around each other */
  dual: (s, p) => {
    const half = (fill, light, turn) => place(`rotate(${turn} 50 50)`,
      shape('M50 5C78 5 96 27 94 53C88 37 73 32 62 41C54 48 45 53 36 48C20 40 24 10 50 5Z', fill)
      + shape('M54 11C74 13 87 27 89 42C80 30 67 28 57 36C50 42 43 45 38 41C29 34 34 15 54 11Z', light, '', 'opacity=".55"')
      + group('twin', shape(circle(45, 29, 13), p.glow) + shape(circle(45, 29, 7), '#fff')));
    return shape(circle(50, 50, 50), p.glow, 'halo')
      + group('swirl', half(p.main, p.light, 0) + half(p.second, '#fff', 180))
      + sparks(s, p, 4, 46);
  },

  /* Vanishing: the body leaves afterimages behind */
  evasive: (s, p) => {
    const chevron = 'M0 0H15Q18 0 20 3L36 26Q38 29 36 32L20 55Q18 58 15 58H0Q-3 58 -1 55L16 32Q18 29 16 26L-1 3Q-3 0 0 0Z';
    return line('M2 30H26M-2 50H20M4 70H28', p.color, 2, 'wind', 'opacity=".7"')
      + place('translate(8 21)', shape(chevron, p.color, 'ghost', 'opacity=".28"'))
      + place('translate(29 21)', shape(chevron, p.color, 'ghost', 'opacity=".6"'))
      + place('translate(51 17) scale(1.14)', group('runner',
        shape(chevron, p.main) + shape('M4 4H14L31 27.5', 'none', '', 'stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"')));
  },

  /* Shield with rising power */
  support: (s, p) => {
    const arrow = (y) => `M50 ${y}L72 ${y + 19}Q73 ${y + 27} 66 ${y + 26}L50 ${y + 13}L34 ${y + 26}Q27 ${y + 27} 28 ${y + 19}Z`;
    return shape(circle(50, 50, 50), p.glow, 'halo')
      + group('shield',
        shape('M50 3C61 11 75 15 89 16C92 52 82 82 50 97C18 82 8 52 11 16C25 15 39 11 50 3Z', p.main)
        + shape('M50 11C60 17 71 21 82 22C84 52 75 76 50 88.5C25 76 16 52 18 22C29 21 40 17 50 11Z', p.deep)
        + shape('M50 11C40 17 29 21 18 22C16 52 25 76 50 88.5Z', p.color, '', 'opacity=".28"'))
      + (s % 2
        ? shape(arrow(26), p.light, 'lift') + shape(arrow(46), p.color, 'lift')
        : shape('M50 24L73 48Q74 54 68 54H60V72Q60 76 56 76H44Q40 76 40 72V54H32Q26 54 27 48Z', p.light, 'lift'));
  },

  /* Warrior bursting with aura */
  awoken: (s, p) => {
    const aura = 'M50 0C53 11 66 14 67 27C73 23 73 16 71 9C83 19 87 31 83 42C88 41 90 37 91 32C98 47 95 62 88 71C92 71 95 69 97 66C95 86 77 98 50 98C23 98 5 86 3 66C5 69 8 71 12 71C5 62 2 47 9 32C10 37 12 41 17 42C13 31 17 19 29 9C27 16 27 23 33 27C34 14 47 11 50 0Z';
    return shape(circle(50, 52, 50), p.glow, 'halo')
      + group('aura', shape(aura, p.main))
      + place('translate(12 19) scale(.76)', group('aura inner', shape(aura, p.light, '', 'opacity=".8"')))
      + group('warrior',
        shape('M41 35L35 27L41 28L39 18L46 23L50 13L54 23L62 18L59 28L65 27L59 35Q59 44 50 45.5Q41 44 41 35Z', p.deep)
        + shape('M44 46H56L58 48C66 48 72 52 74 59L77 73Q77 77 73 77L68 76L65 65L62 73L65 95H53.5L50 80L46.5 95H35L38 73L35 65L32 76L27 77Q23 77 23 73L26 59C28 52 34 48 42 48Z', p.deep))
      + sparks(s, p, 5, 36);
  },
};
