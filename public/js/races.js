/* Race portraits: a round badge with the picture of img/races/. */
'use strict';

function createRaceIcon(race) {
  const image = new Image();
  image.className = 'race-icon';
  image.alt = '';
  image.src = `img/races/${race}.webp`;
  return image;
}
