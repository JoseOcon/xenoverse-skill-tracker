/* Filters shared by the Bag and the Radar. */
'use strict';

const NO_FILTERS = { category: 'all', method: '', kiLevel: null, text: '' };
/* Status and sort belong to each view; the other filters are shared. */
const VIEW_DEFAULTS = {
  bag: { status: '', sort: 'bag' },
  radar: { status: 'missing', sort: 'recent' },
};
const STATUSES = ['', 'owned', 'missing'];

const filters = { ...NO_FILTERS, ...VIEW_DEFAULTS.bag, category: settings.c ?? 'all' };
if (filters.category !== 'all' && !CATEGORIES.includes(filters.category)) filters.category = 'all';

let filtersView = 'bag';
const remembered = { ...VIEW_DEFAULTS };

/** When switching between Bag and Radar, restores that view's status and sort. */
function useFiltersOf(view) {
  if (view === filtersView) return;
  remembered[filtersView] = { status: filters.status, sort: filters.sort };
  Object.assign(filters, remembered[view]);
  filtersView = view;
  resetList();
}

/** Changes one or more filters and redraws, e.g. updateFilters({ method: 'tp' }) */
function updateFilters(changes) {
  Object.assign(filters, changes);
  settings.c = filters.category;
  save(SETTINGS_KEY, settings);
  resetList();
  renderBrowse();
}

/** Can the chosen character use it? The setting looks like "say-male" or "nam". */
function canUse(skill) {
  if (!settings.r || !skill.onlyRaces) return true;
  const [race, gender] = settings.r.split('-');
  if (!skill.onlyRaces.includes(race)) return false;
  return !skill.onlyGender || !gender || skill.onlyGender === gender;
}

/** Skills that match every filter, already sorted. */
function filterSkills() {
  const { category, status, method, kiLevel, text } = filters;
  const words = normalize(text).split(' ').filter(Boolean);

  return sortSkills(allSkills().filter((item) =>
    canUse(item)
    && (category === 'all' || item.category === category)
    && (!method || item.method === method)
    && (kiLevel === null || kiLevelOf(item) === kiLevel)
    && (!status || owned.has(item.id) === (status === 'owned'))
    && words.every((word) => item.searchText.includes(word))));
}

function sortSkills(list) {
  const compare = new Intl.Collator(LANGUAGES[language].lang, { numeric: true }).compare;
  if (filters.sort === 'alphabetical') {
    return list.sort((a, b) => compare(a.name, b.name));
  }
  if (filters.sort === 'source') {
    return list.sort((a, b) => compare(a.source, b.source) || compare(a.name, b.name));
  }
  if (filters.sort === 'recent') {
    // "owned" keeps ids in marking order: the last one goes first.
    // Missing ones follow in Bag order.
    const place = new Map([...owned].map((id, i) => [id, i]));
    const markedAt = (item) => place.get(item.id) ?? -1;
    return sortByBag(list).sort((a, b) => markedAt(b) - markedAt(a));
  }
  return sortByBag(list);
}

function sortByBag(list) {
  // Bag order: by type. Within a type, the data already comes sorted.
  return list.sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category));
}

/* ---- Controls ---- */

/** Creates the buttons and menu options. Runs again when the language changes. */
function fillFilters() {
  byId('categories').replaceChildren(...['all', ...CATEGORIES].map((category) => {
    const button = createButton(t('type_' + category), () => updateFilters({ category }));
    button.dataset.value = category;
    // A made-up skill is enough to draw each tab's icon.
    const sample = category === 'all'
      ? { id: 'spa1', name: 'bomb', category: 'ultimate' }
      : { id: 'spa4', name: category === 'ki' ? 'beam' : 'sample', category };
    button.prepend(createEmblem({ name: emblemOf(sample).name }));
    button.append(document.createElement('small'));
    return button;
  }));

  byId('statuses').replaceChildren(...STATUSES.map((status) => {
    const button = createButton(t(status || 'all'), () => updateFilters({ status }));
    button.dataset.value = status;
    return button;
  }));

  byId('filter-method').replaceChildren(
    new Option(t('anywhere'), ''),
    ...METHODS.map((method) => new Option(t('methodLong_' + method), method)));

  byId('filter-ki').replaceChildren(
    new Option(t('any'), ''),
    ...KI_LEVELS.map((_, i) => new Option(t('ki_' + i), i)));

  byId('filter-race').replaceChildren(
    new Option(t('anyRace'), ''),
    ...RACES.flatMap((race) => (GENDERED_RACES.includes(race)
      ? GENDERS.map((g) => new Option(`${t('race_' + race)} (${t('gender_' + g)})`, `${race}-${g}`))
      : [new Option(t('race_' + race), race)])));
}

/** Runs once: what each control does. */
function setupFilters() {
  byId('search').oninput = (e) => updateFilters({ text: e.target.value });
  byId('filter-method').onchange = (e) => updateFilters({ method: e.target.value });
  byId('filter-ki').onchange = (e) =>
    updateFilters({ kiLevel: e.target.value === '' ? null : Number(e.target.value) });
  byId('sort').onchange = (e) => updateFilters({ sort: e.target.value });
  byId('filter-race').onchange = (e) => {
    settings.r = e.target.value;
    updateFilters({});
  };
  byId('clear-filters').onclick = () =>
    updateFilters({ ...NO_FILTERS, status: VIEW_DEFAULTS[filtersView].status });
}

/** Makes the controls match the current filters. */
function renderFilters() {
  for (const button of byId('statuses').children) {
    button.setAttribute('aria-pressed', button.dataset.value === filters.status);
  }
  if (byId('search').value !== filters.text) byId('search').value = filters.text;
  byId('filter-method').value = filters.method;
  byId('filter-ki').value = filters.kiLevel ?? '';
  byId('filter-race').value = settings.r ?? '';
  byId('sort').value = filters.sort;
  byId('clear-filters').hidden =
    filters.status === VIEW_DEFAULTS[filtersView].status
    && Object.keys(NO_FILTERS).every((name) => filters[name] === NO_FILTERS[name]);
}

/** Progress ring and "owned/total" counts of each type. */
function renderProgress() {
  const list = allSkills().filter(canUse);
  const countOwned = (skills) => skills.filter((item) => owned.has(item.id)).length;
  const marked = countOwned(list);

  byId('progress-arc').setAttribute('stroke-dasharray', `${100 * marked / list.length} 100`);
  byId('progress-text').textContent =
    t('progress', { n: marked, total: list.length, missing: list.length - marked });
  byId('notice').textContent = canSave ? '' : t('cannotSave');

  for (const button of byId('categories').children) {
    const category = button.dataset.value;
    const group = category === 'all' ? list : list.filter((item) => item.category === category);
    button.querySelector('small').textContent = `${countOwned(group)}/${group.length}`;
    button.setAttribute('aria-pressed', category === filters.category);
    button.hidden = category === 'custom' && !customNames.length;
  }
}
