/* Draws every still emblem inside its octagon, in the order of SHEET (js/emblems.js). */
'use strict';

const CELL = 144;
const OCTAGON = new Path2D('M26 3H74L97 26V74L74 97H26L3 74V26Z');

function bakeCell(emblem) {
  const figure = document.createElement('canvas');
  figure.width = figure.height = CELL * 2;   // twice as large, for smoother edges
  const time = STILL_TIME[emblem.shape];
  drawFigure(figure.getContext('2d'), emblem, time);

  const cell = document.createElement('canvas');
  cell.width = cell.height = CELL;
  const ctx = cell.getContext('2d');
  const [color, , deep] = PALETTES[emblem.palette];
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(CELL / 100, CELL / 100);
  const back = ctx.createRadialGradient(50, 50, 5, 50, 50, 55);
  back.addColorStop(0, '#12336b');
  back.addColorStop(1, '#050f29');
  ctx.save();
  ctx.clip(OCTAGON);
  ctx.fillStyle = back;
  ctx.fillRect(0, 0, 100, 100);
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = deep;
  ctx.fillRect(0, 0, 100, 100);
  ctx.globalAlpha = 1;
  paintEnergy(emblem, CELL * 2, time);
  ctx.drawImage(energyContext().canvas, 2, 2, 96, 96);
  ctx.drawImage(figure, 2, 2, 96, 96);
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.stroke(OCTAGON);
  return cell;
}

const sheet = document.createElement('canvas');
sheet.width = SHEET_COLUMNS * CELL;
sheet.height = Math.ceil(SHEET.length * VARIANTS / SHEET_COLUMNS) * CELL;
SHEET.forEach((name, i) => {
  const [shape, palette] = name.split('-');
  for (let variant = 0; variant < VARIANTS; variant++) {
    const cell = i * VARIANTS + variant;
    sheet.getContext('2d').drawImage(bakeCell({ shape, palette, variant }),
      cell % SHEET_COLUMNS * CELL, Math.floor(cell / SHEET_COLUMNS) * CELL);
  }
});
document.body.append(sheet);
byId('save').href = sheet.toDataURL('image/webp', 0.9);
