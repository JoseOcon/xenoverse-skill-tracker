/* Race portraits: original drawings in a 64 x 64 round badge. */
'use strict';

const RACE_SHOULDERS = 'M5 66Q7 53 24 50L32 56L40 50Q57 53 59 66Z';
const RACE_NECK = 'M26 42H38V50L40 51L32 60L24 51L26 50Z';
const RACE_SHADE = 'M34 13Q45 14 45 27V34Q44 43 32 50Q41 38 39 26Q38 17 34 13ZM26 46L32 50L38 46V52Q32 55 26 50Z';
const RACE_FACE = 'M19 27Q19 13 32 13T45 27V34Q44 43 32 50Q20 43 19 34Z';

const part = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more && ' ' + more}/>`;
const stroke = (d, color, width) =>
  part(d, 'none', `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);

/** Eyes with brows; "white" is the color around the iris. */
const eyes = (iris, brow, white = '#fff') =>
  part('M22 31Q26 29 30 32.5Q29 36 25.5 36Q22.5 35 22 31ZM42 31Q38 29 34 32.5Q35 36 38.5 36Q41.5 35 42 31Z', white)
  + part(circle(27, 32.6, 2.5) + circle(37, 32.6, 2.5), iris)
  + part(circle(27, 32.8, 1.1) + circle(37, 32.8, 1.1), '#14101c')
  + part(circle(26, 31.8, 0.7) + circle(36, 31.8, 0.7), '#fff')
  + part('M32 34.5L33.8 40L31 40.6Z', '#000', 'opacity=".18"')
  + stroke('M21 28.5L29.5 31M43 28.5L34.5 31', brow, 2);
const mouth = (color) => stroke('M29 43.5Q32 45 35 43.5', color, 1.4);

const shade = part(RACE_SHADE, '#3a1030', 'opacity=".16"');

const RACE_DRAWINGS = {
  hum: part(RACE_SHOULDERS, '#2f6fd0') + part('M24 50L32 60L40 50L43 51L32 66L21 51Z', '#e9f1ff')
    + part(RACE_NECK, '#dc9f74')
    + part('M19 29Q14.5 28 15.5 33T20 38ZM45 29Q49.5 28 48.5 33T44 38Z', '#f0b88c')
    + part(RACE_FACE, '#f7c79d') + shade + eyes('#4b2a16', '#4b2a16') + mouth('#a8623f')
    + part('M17 31Q12 6 33 6Q53 7 47 31L45 24Q42 20 40 16Q34 23 24 22Q20 25 19 30Z', '#5b3420')
    + stroke('M21 17Q26 10 34 10', '#8a5636', 2),

  say: part('M13 40L4 38L12 31L1 24L13 21L6 9L19 12L22 0L32 8L43 0L46 12L58 9L51 21L63 24L52 31L60 38L51 40Z', '#ffc21c')
    + part('M15 33L8 25L17 23L13 14L24 15L27 6L33 13L41 7L42 16L52 14L47 24L56 26L49 33Z', '#ffe27a')
    + part(RACE_SHOULDERS, '#24356b') + part('M7 60Q10 52 22 51L24 66H6ZM57 60Q54 52 42 51L40 66H58Z', '#f1ead6')
    + part(RACE_NECK, '#dc9f74') + part(RACE_FACE, '#f9cda4') + shade + eyes('#19a08c', '#c98a00') + mouth('#a8623f')
    + part('M18 31L17 17L32 9L47 17L46 31L42 21L38 29L34 19L29 30L25 20L21 26Z', '#ffc21c')
    + stroke('M24 15L30 12', '#fff0b0', 2),

  nam: stroke('M27 17Q25 8 18 5M37 17Q39 8 46 5', '#4e9a45', 3.2)
    + part(circle(17.5, 5, 2.8) + circle(46.5, 5, 2.8), '#7cc465')
    + part(RACE_SHOULDERS, '#5b3aa0') + part('M13 53Q32 66 51 53L47 66H17Z', '#f1f0fa')
    + part(RACE_NECK, '#4e9a45')
    + part('M20 27L5 18Q5 32 20 39ZM44 27L59 18Q59 32 44 39Z', '#5cae50')
    + part('M18 29L9 23Q11 31 18 35ZM46 29L55 23Q53 31 46 35Z', '#e59aa8')
    + part(RACE_FACE, '#7cc465') + shade + stroke('M27 19Q32 21.5 37 19M28 23.5Q32 25.5 36 23.5', '#4e9a45', 1.6)
    + eyes('#1d2b1a', '#3b7a35') + mouth('#3b7a35'),

  fri: part('M20 27Q9 24 8 9Q15 18 25 17ZM44 27Q55 24 56 9Q49 18 39 17Z', '#3a3350')
    + part('M11 14Q15 19 21 19L20 23Q13 21 11 14ZM53 14Q49 19 43 19L44 23Q51 21 53 14Z', '#766c96')
    + part(RACE_SHOULDERS, '#f1eef8') + part('M24 52Q32 60 40 52L43 66H21Z', '#8b46c4')
    + part(RACE_NECK, '#cfc8e0') + part(RACE_FACE, '#fbf9ff') + shade
    + part('M20 25Q20 8 32 8T44 25Q38 19 32 19T20 25Z', '#8b46c4') + part('M25 15Q28 11 33 11Q28 13 26 18Z', '#d3a6f2')
    + stroke('M22 38.5L25 44M42 38.5L39 44', '#a45fd6', 1.8)
    + eyes('#c01f3f', '#3a3350') + mouth('#6b5d8d'),

  maj: part('M27 19Q22 2 39 1Q59 2 60 25Q61 38 53 45Q48 41 51 32Q54 13 41 13Q37 14 38 20Z', '#f08fb8')
    + stroke('M33 7Q38 4 43 5.5Q54 9 55.5 24', '#ffc6de', 2)
    + part(RACE_SHOULDERS, '#f7a8c9') + part('M5 66Q7 53 22 51L27 66ZM59 66Q57 53 42 51L37 66Z', '#f6e7c0')
    + part(RACE_NECK, '#e07fab') + part(RACE_FACE, '#fbb5d2') + shade
    + part(circle(27, 19.5, 1.5) + circle(32, 18, 1.5) + circle(37, 19.5, 1.5), '#c25d8c')
    + eyes('#ff3f66', '#c25d8c', '#35152a') + mouth('#a83e70'),
};

function createRaceIcon(race) {
  const template = document.createElement('template');
  template.innerHTML = `<svg class="race-icon" viewBox="0 0 64 64" aria-hidden="true">`
    + `<circle cx="32" cy="32" r="30.5" fill="url(#race-badge)"/><g clip-path="url(#race-clip)">${RACE_DRAWINGS[race]}</g>`
    + '<circle class="race-ring" cx="32" cy="32" r="30.5"/></svg>';
  return template.content.firstChild;
}
