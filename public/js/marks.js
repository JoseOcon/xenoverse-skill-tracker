/* Which skills are owned, and how they are stored in the browser. */
'use strict';

const OWNED_KEY = 'xv2.owned';
const CUSTOM_KEY = 'xv2.custom';
const SETTINGS_KEY = 'xv2.settings';

let canSave = true;

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    canSave = false;
  }
}

const settings = load(SETTINGS_KEY, {});   // c: category, r: race, l: language
let customNames = load(CUSTOM_KEY, []);   // names added by hand
const owned = new Set(load(OWNED_KEY, []));   // owned ids, in the order they were marked

/** Saves in the browser and notifies cloud.js, which uploads when there is a code. */
function saveMarks() {
  save(OWNED_KEY, [...owned]);
  save(CUSTOM_KEY, customNames);
  dispatchEvent(new Event('marks'));
}

function toggleMark(id) {
  if (!owned.delete(id)) owned.add(id);
  saveMarks();
}

/** Game skills plus the ones added by hand. */
function allSkills() {
  const customSkills = customNames.map((name) => ({
    id: 'x:' + name,
    name,
    category: 'custom',
    method: 'other',
    source: t('addedByYou'),
    searchText: normalize(name),
  }));
  return [...SKILLS, ...customSkills];
}

/** Keeps this tab up to date when another tab changes the marks. */
addEventListener('storage', (event) => {
  if (![OWNED_KEY, CUSTOM_KEY, CLOUD_KEY, null].includes(event.key)) return;
  owned.clear();
  load(OWNED_KEY, []).forEach((id) => owned.add(id));
  customNames = load(CUSTOM_KEY, []);
  if (cloudAvailable) cloud = load(CLOUD_KEY, null);
  if (event.key === CLOUD_KEY) renderCode();
  else renderAll();
});
