/*
 * The solid figures that go over the energy: fist, shield and warrior.
 * Drawn on a 2D canvas in a 100 x 100 box; t is the time in seconds.
 */
'use strict';

const smooth = (from, to, x) => {
  const k = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

const gradient = (ctx, [x1, y1, x2, y2], stops) => {
  const paint = ctx.createLinearGradient(x1, y1, x2, y2);
  stops.forEach(([at, color]) => paint.addColorStop(at, color));
  return paint;
};

/** Draws around the center of the box at a given scale. */
function scaled(ctx, scale, draw) {
  ctx.save();
  ctx.translate(50, 50);
  ctx.scale(scale, scale);
  ctx.translate(-50, -50);
  draw();
  ctx.restore();
}

const FIST = {
  back: 'M27 47Q28 42 34 42H69Q76 43 76 51V62Q75 72 67 77L65 90H36L35 78Q26 73 26 62Z',
  fingers: ['M27 37Q27 29 33 29T39 36V52Q38 57 33 57T27 51Z', 'M38.5 33Q39 25 45 25T51 33V52Q50 57 45 57T38.5 51Z', 'M50.5 34Q51 26 57 26T63 34V52Q62 57 57 57T50.5 51Z', 'M62.5 38Q63 31 68.5 31T74.5 38V51Q74 56 69 56T62.5 51Z'],
  thumb: 'M29 57Q24 58 25 64T32 71Q43 72 54 68Q60 65 58 60T50 57Q39 59 29 57Z',
};
const SHIELD = 'M50 9C60 16 72 20 84 21C87 52 78 78 50 93C22 78 13 52 16 21C28 20 40 16 50 9Z';
const SHIELD_INSIDE = 'M50 17C59 23 68 26.5 77 27.5C79 52 71 73 50 85C29 73 21 52 23 27.5C32 26.5 41 23 50 17Z';
const ARROW = 'M50 30L70 50Q73 55 67 57H59.5V70Q59 74 55 74H45Q41 74 40.5 70V57H33Q27 55 30 50Z';
const CHEVRONS = ['M50 30L70 48Q72 57 65 56L50 43L35 56Q28 57 30 48Z', 'M50 50L70 68Q72 77 65 76L50 63L35 76Q28 77 30 68Z'];
/* Head and shoulders against the light, hair standing on end */
const WARRIOR = {
  body: 'M-4 106Q0 84 22 79L38 74Q42 72 42 66V58H58V66Q58 72 62 74L78 79Q100 84 104 106Z',
  face: 'M36 42H64Q65 56 60 63Q54 70 50 70T40 63Q35 56 36 42Z',
  hair: 'M35 58L31 50L22 49L29 42L17 34L30 32L22 19L35 23L36 8L45 18L53 1L57 17L68 8L67 23L80 18L72 32L84 35L72 42L79 49L69 50L65 58L64 47L59 51L57 43L51 52L46 43L42 51L37 47Z',
  eyes: 'M40.5 53L48 56.5Q46.5 59 43.5 58.2Q41 57 40.5 53ZM59.5 53L52 56.5Q53.5 59 56.5 58.2Q59 57 59.5 53Z',
  collar: 'M38 74L50 90L62 74M22 79Q30 88 32 106M78 79Q70 88 68 106',
};

const FIGURES = {
  fist(ctx, t, [color, light, deep]) {
    const beat = (t / 2.4) % 1;
    // From far away to the hit, a small recoil, and out
    const scale = beat < 0.2 ? 0.25 + 0.95 * (beat / 0.2) ** 3 : 1 + 0.2 * Math.exp(-(beat - 0.2) * 26) * Math.cos((beat - 0.2) * 60);
    ctx.globalAlpha = smooth(0, 0.08, beat) * (1 - smooth(0.88, 1, beat));
    scaled(ctx, scale, () => {
      ctx.lineJoin = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      const paint = (d, y1, y2) => {
        const path = new Path2D(d);
        ctx.fillStyle = gradient(ctx, [34, y1, 64, y2], [[0, '#fff'], [0.35, light], [0.8, color], [1, deep]]);
        ctx.fill(path);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = deep;
        ctx.lineWidth = 2;
        ctx.stroke(path);
      };
      paint(FIST.back, 38, 96);
      FIST.fingers.forEach((d) => paint(d, 22, 66));
      paint(FIST.thumb, 50, 80);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M30.5 36Q30.5 32.5 33 32.5M42 32Q42 28.5 44.5 28.5M54 33Q54 29.5 56.5 29.5M66 37Q66 34 68 34M31 61.5Q36 63 41 62.5'));
    });
  },

  support(ctx, t, [color, light, deep], variant) {
    scaled(ctx, 0.92 + 0.02 * Math.sin(t * 3), () => {
      const outside = new Path2D(SHIELD);
      const inside = new Path2D(SHIELD_INSIDE);
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = gradient(ctx, [18, 10, 80, 90], [[0, '#fff'], [0.25, light], [0.5, color], [0.62, light], [1, deep]]);
      ctx.fill(outside);
      ctx.shadowBlur = 0;
      ctx.fillStyle = gradient(ctx, [50, 15, 50, 88], [[0, color], [0.5, deep], [1, '#12063a']]);
      ctx.fill(inside);
      ctx.strokeStyle = deep;
      ctx.lineWidth = 1.2;
      ctx.stroke(inside);

      ctx.save();
      ctx.clip(inside);
      // Lit half, and a shine that crosses from time to time
      ctx.fillStyle = 'rgb(255 255 255 / .1)';
      ctx.fillRect(0, 0, 50, 100);
      const shine = ((t / 3) % 1) * 220 - 60;
      ctx.fillStyle = gradient(ctx, [shine - 14, 0, shine + 14, 12], [[0, 'rgb(255 255 255 / 0)'], [0.5, 'rgb(255 255 255 / .45)'], [1, 'rgb(255 255 255 / 0)']]);
      ctx.fillRect(0, 0, 100, 100);
      const arrows = variant % 2 ? CHEVRONS : [ARROW];
      arrows.forEach((d, i) => {
        const beat = (t / 1.8 + 0.4 - i * 0.12) % 1;
        ctx.save();
        ctx.translate(0, 16 * (1 - smooth(0, 0.35, beat)) - 14 * smooth(0.7, 1, beat));
        ctx.globalAlpha = smooth(0, 0.25, beat) * (1 - smooth(0.75, 1, beat));
        ctx.shadowColor = light;
        ctx.shadowBlur = 9;
        ctx.fillStyle = gradient(ctx, [50, 28, 50, 78], [[0, '#fff'], [1, light]]);
        ctx.fill(new Path2D(d));
        ctx.restore();
      });
      ctx.restore();
    });
  },

  awoken(ctx, t, [color, light, deep]) {
    ctx.save();
    ctx.translate(50 + Math.sin(t * 60) * 0.25, 54);
    ctx.scale(0.86, 0.86);
    ctx.translate(-50, -50);
    /** Dark piece with the light of the aura on its edges only. */
    const piece = (d, dark, rim) => {
      const path = new Path2D(d);
      ctx.fillStyle = dark;
      ctx.fill(path);
      ctx.save();
      ctx.clip(path);
      ctx.strokeStyle = light;
      ctx.lineWidth = rim;
      ctx.stroke(path);
      ctx.restore();
    };
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    piece(WARRIOR.body, gradient(ctx, [50, 70, 50, 104], [[0, '#1c0a02'], [1, deep]]), 3);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke(new Path2D(WARRIOR.collar));
    piece(WARRIOR.face, gradient(ctx, [36, 0, 64, 0], [[0, '#a4550f'], [0.35, '#4a1e05'], [0.65, '#4a1e05'], [1, '#a4550f']]), 1.5);
    ctx.shadowBlur = 6;
    piece(WARRIOR.hair, gradient(ctx, [50, 0, 50, 58], [[0, color], [0.45, '#7a3303'], [1, '#1c0a02']]), 2.4);
    ctx.shadowColor = light;
    ctx.shadowBlur = 8 + 4 * Math.sin(t * 6);
    ctx.fillStyle = '#fff';
    ctx.fill(new Path2D(WARRIOR.eyes));
    ctx.restore();
  },
};
