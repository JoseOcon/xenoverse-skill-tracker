/*
 * The paginated results list.
 * Rows and columns are computed from the space left on the screen.
 */
'use strict';

const MIN_WIDTH = 400;   // of each skill, in pixels
const MIN_HEIGHT = 84;
const GAP = 10;   // same as the "gap" of #list in styles.css
const SCROLL_ROWS = 8;   // phones do scroll

let results = [];
let firstVisible = 0;   // index of the first skill on the page
let capacity = { columns: 1, rows: SCROLL_ROWS };

const resetList = () => { firstVisible = 0; };

/** How many columns and rows fit right now. */
function measureCapacity() {
  const space = byId('results');
  const fit = (space, min) => Math.max(1, Math.floor((space + GAP) / (min + GAP)));
  const fullScreen = getComputedStyle(byId('list')).position === 'absolute';
  return {
    columns: fit(space.clientWidth, MIN_WIDTH),
    rows: fullScreen ? fit(space.clientHeight, MIN_HEIGHT) : SCROLL_ROWS,
  };
}

/** Runs once: lays the list out again when the window size changes. */
function setupList() {
  new ResizeObserver(() => {
    if (byId('browse').hidden) return;
    const next = measureCapacity();
    if (next.columns !== capacity.columns || next.rows !== capacity.rows) renderList(results);
  }).observe(byId('results'));
}

function renderList(skills) {
  results = skills;
  capacity = measureCapacity();
  const perPage = capacity.columns * capacity.rows;
  const total = Math.max(1, Math.ceil(skills.length / perPage));
  const current = Math.min(total - 1, Math.floor(firstVisible / perPage));
  const start = current * perPage;

  const rows = skills.slice(start, start + perPage).map(createRow);
  if (!rows.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = t('noResults');
    rows.push(empty);
  }
  byId('list').style.setProperty('--columns', capacity.columns);
  byId('list').style.setProperty('--rows', capacity.rows);
  byId('list').replaceChildren(...rows);
  renderPagination(current, total, perPage);
}

/** Buttons: Previous, 1 … 4 5 6 … 13, Next. */
function renderPagination(current, total, perPage) {
  const goTo = (page, label) => {
    firstVisible = page * perPage;
    renderList(results);
    // The buttons are new: give focus back to the one that was pressed.
    const buttons = [...byId('pages').querySelectorAll('button')];
    const same = buttons.find((b) => b.textContent === label && !b.disabled);
    (same ?? byId('pages').querySelector('[aria-current]')).focus({ preventScroll: true });
    if (scrollY) byId('categories').scrollIntoView();
  };
  const create = (text, page) => {
    const button = createButton(text, () => goTo(page, text));
    button.disabled = page < 0 || page >= total;
    return button;
  };

  const items = [create(t('previous'), current - 1)];
  // First, last and the ones near the current page (always the same number of buttons).
  const center = Math.min(Math.max(current, 2), total - 3);
  for (let page = 0; page < total; page++) {
    const isShown = page === 0 || page === total - 1 || Math.abs(page - center) <= 1;
    if (isShown) {
      const button = create(String(page + 1), page);
      button.classList.add('number');
      button.setAttribute('aria-label', t('page', { n: page + 1 }));
      if (page === current) button.setAttribute('aria-current', 'page');
      items.push(button);
    } else if (items.at(-1).localName !== 'span') {
      const dots = document.createElement('span');
      dots.textContent = '…';
      items.push(dots);
    }
  }
  items.push(create(t('next'), current + 1));
  byId('pages').replaceChildren(...items);
  byId('pages').hidden = total === 1;
}

/** Copies the row template from the HTML and fills it with a skill. It only links to its page. */
function createLinkRow(skill) {
  const row = byId('row-template').content.firstElementChild.cloneNode(true);
  const part = (className) => row.querySelector('.' + className);

  part('row-link').href = skillUrl(skill);
  part('row-link').title = `${skill.name}\n${skill.source}`;
  part('row-emblem').append(createEmblem(emblemOf(skill)));
  part('row-name').textContent = skill.name;
  part('row-ki').textContent =
    skill.ki ? `${skill.ki} Ki${skill.kiUnverified ? ' ?' : ''}` : t('ki_0');
  part('row-source').textContent = skill.source;
  return row;
}

/** Row of the results list: a link plus the dragon ball that marks the skill as owned. */
function createRow(skill) {
  const row = createLinkRow(skill);
  const orb = byId('orb-template').content.firstElementChild.cloneNode(true);
  orb.setAttribute('aria-label', t('ownName', { name: skill.name }));
  orb.setAttribute('aria-pressed', owned.has(skill.id));
  orb.onclick = () => {
    toggleMark(skill.id);
    orb.setAttribute('aria-pressed', owned.has(skill.id));
    renderProgress();
  };
  row.append(orb);
  return row;
}
