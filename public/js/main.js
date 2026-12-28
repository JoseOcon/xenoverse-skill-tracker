/*
 * Decides what to show from the end of the URL:
 *   #/bag   #/radar   #/skill/spa483
 * This is why the browser's Back button and bookmarks work.
 */
'use strict';

let previousView = 'bag';   // where "Back" goes
let skillSequence = null;   // results there were when a skill page was opened
let currentView = null;
const scrollPositions = {};   // scroll position in the Bag and in the Radar

/** Draws the Bag or the Radar with the current filters. */
function renderBrowse() {
  const found = filterSkills();
  const onRadar = currentView === 'radar';
  const count = found.length;

  renderFilters();
  renderProgress();

  const [one, many] = onRadar ? ['signal', 'signals'] : ['skill', 'skills'];
  byId('summary').textContent = t(count === 1 ? one : many, { n: count });
  if (onRadar) renderRadar(found);
  renderList(found);
}

/** Runs when the page opens and whenever the URL changes. */
function showView() {
  const [, section, code] = location.hash.split('/');
  let id = code ?? '';
  try {
    id = decodeURIComponent(id);
  } catch {
    // Malformed URL: nothing will match and the Bag opens.
  }
  const skill = section === 'skill' && allSkills().find((item) => item.id === id);

  // Show the view first and draw it afterwards: the list has to measure its space.
  byId('browse').hidden = Boolean(skill);
  byId('browse-title').hidden = Boolean(skill);
  byId('skill').hidden = !skill;
  if (skill) showSkill(skill);
  else showBrowse(section === 'radar' ? 'radar' : 'bag');

  for (const view of ['bag', 'radar']) {
    if (view === currentView) byId('nav-' + view).setAttribute('aria-current', 'page');
    else byId('nav-' + view).removeAttribute('aria-current');
  }
  window.scrollTo(0, skill ? 0 : scrollPositions[currentView] ?? 0);
}

function showBrowse(view) {
  currentView = view;
  previousView = view;
  useFiltersOf(view);
  skillSequence = null;
  byId('browse').className = 'mode-' + view;
  const title = t(view === 'radar' ? 'radarTitle' : 'bagTitle');
  byId('browse-title').textContent = title;
  document.title = view === 'radar' ? `${title} | ${SITE_NAME}` : SITE_NAME;
  renderBrowse();
}

function showSkill(skill) {
  currentView = 'skill';
  // Kept on entry so that marking a skill does not change the sequence.
  skillSequence ??= filterSkills();
  const isInList = skillSequence.some((item) => item.id === skill.id);

  byId('skill-back').href = '#/' + previousView;
  byId('skill-back').textContent = t(previousView === 'radar' ? 'backToRadar' : 'backToBag');
  document.title = `${skill.name} | ${SITE_NAME}`;
  renderProgress();
  renderSkill(skill, isInList ? skillSequence : sortSkills(allSkills()));
}

/** When marks change all at once: import, another tab or another device. */
function renderAll() {
  skillSequence = null;
  showView();
}

history.scrollRestoration = 'manual';
addEventListener('hashchange', showView);
addEventListener('scroll', () => { scrollPositions[currentView] = scrollY; }, { passive: true });

/** Puts the whole page in one language. */
function setLanguage(next) {
  applyLanguage(next);
  fillFilters();
  fillRadar();
  renderCode();
  renderLanguageMenu();
}

/** Remembers the language and redraws everything. */
function chooseLanguage(key) {
  settings.l = key;
  save(SETTINGS_KEY, settings);
  setLanguage(key);
  renderAll();
}

setLanguage(initialLanguage(settings.l));
setupLanguageMenu();
setupFilters();
setupList();
setupProgressDialog();
setupImportExport();
showView();
setupCloud();

/* The rings of the background stop when they are out of sight or another window is in use, such as the game. */
{
  const rings = document.querySelector('.rings');
  let isVisible = true;
  const refresh = () => rings.classList.toggle('paused', !isVisible || !document.hasFocus());
  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    refresh();
  }).observe(rings);
  addEventListener('focus', refresh);
  addEventListener('blur', refresh);
  refresh();
}
