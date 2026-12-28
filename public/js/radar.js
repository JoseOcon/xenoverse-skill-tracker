/*
 * The radar is another way to choose filters:
 *   direction = where to get it (filters.method)
 *   distance  = how much Ki it costs (filters.kiLevel)
 * The map goes from -100 to 100 with the center at 0,0.
 */
'use strict';

const SECTOR_ANGLE = 360 / METHODS.length;   // degrees of each sector
const BUTTONS_RADIUS = 88;

/** Fixed place of a skill: inside its sector and ring, spread out to avoid clumps. */
function radarPosition(skill) {
  const { inner, outer } = KI_LEVELS[kiLevelOf(skill)];
  const min = inner + (inner ? 2 : 6);
  const max = outer - 1;
  const number = seed(skill.id);
  const spreadA = (number * 0.61803) % 1;
  const spreadB = (number * 0.75488 + 0.3) % 1;

  const radius = Math.sqrt(min ** 2 + spreadA * (max ** 2 - min ** 2));
  const degrees = METHODS.indexOf(skill.method) * SECTOR_ANGLE + (spreadB - 0.5) * (SECTOR_ANGLE - 5);
  return polar(radius, degrees);
}

/** All the dots in a single path: much faster than 600 circles. */
const dotsPath = (skills, size) =>
  skills.map((item) => circle(...radarPosition(item), size)).join('');

/** Outline of the selection: a sector, a ring or where they cross. */
function selectionPath() {
  const sector = METHODS.indexOf(filters.method);
  const { inner, outer } = KI_LEVELS[filters.kiLevel] ?? { inner: 0, outer: 100 };
  if (sector < 0 && filters.kiLevel === null) return '';
  if (sector < 0) return circle(0, 0, outer) + (inner ? circle(0, 0, inner) : '');

  const start = (sector - 0.5) * SECTOR_ANGLE;
  const end = start + SECTOR_ANGLE;
  const point = (radius, degrees) => polar(radius, degrees).map(round1).join(' ');
  return `M${point(inner, start)}L${point(outer, start)}A${outer} ${outer} 0 0 1 ${point(outer, end)}`
    + `L${point(inner, end)}` + (inner ? `A${inner} ${inner} 0 0 0 ${point(inner, start)}` : '') + 'Z';
}

/** Lines, rings and buttons. Runs again when the language changes. */
function fillRadar() {
  byId('radar-lines').setAttribute('d',
    METHODS.map((_, i) => `M0 0L${polar(100, (i + 0.5) * SECTOR_ANGLE).map(round1).join(' ')}`).join(''));
  byId('radar-rings').innerHTML = KI_LEVELS.map((level) => `<circle r="${level.outer}"/>`).join('');

  byId('radar-buttons').replaceChildren(...METHODS.map((method, i) => {
    const button = createButton(t('method_' + method), () =>
      updateFilters({ method: filters.method === method ? '' : method }));
    const [x, y] = polar(BUTTONS_RADIUS, i * SECTOR_ANGLE);
    button.style.left = `${50 + x / 2}%`;
    button.style.top = `${50 + y / 2}%`;
    button.dataset.value = method;
    return button;
  }));

  byId('radar-ki').replaceChildren(
    createButton(t('anyKi'), () => updateFilters({ kiLevel: null })),
    ...KI_LEVELS.map((_, i) => createButton(t('ki_' + i), () => updateFilters({ kiLevel: i }))));

  byId('radar-map').onclick = onMapClick;
}

/** Turns the clicked point into a sector and a ring. */
function onMapClick(event) {
  const box = byId('radar-map').getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width * 200 - 100;
  const y = (event.clientY - box.top) / box.height * 200 - 100;
  const radius = Math.hypot(x, y);
  const degrees = Math.atan2(y, x) * 180 / Math.PI + 90 + 360;

  const level = KI_LEVELS.findIndex((n) => radius < n.outer);
  updateFilters({
    method: METHODS[Math.round(degrees / SECTOR_ANGLE) % METHODS.length],
    kiLevel: level < 0 ? null : level,
  });
}

function renderRadar(found) {
  const ids = new Set(found.map((item) => item.id));
  const rest = allSkills().filter((item) => canUse(item) && !ids.has(item.id));
  byId('radar-dots-off').setAttribute('d', dotsPath(rest, 0.8));
  byId('radar-dots-on').setAttribute('d', dotsPath(found, 1.3));
  byId('radar-selection').setAttribute('d', selectionPath());

  for (const button of byId('radar-buttons').children) {
    button.setAttribute('aria-pressed', button.dataset.value === filters.method);
  }
  [...byId('radar-ki').children].forEach((button, i) => {
    button.setAttribute('aria-pressed', filters.kiLevel === (i ? i - 1 : null));
  });
}
