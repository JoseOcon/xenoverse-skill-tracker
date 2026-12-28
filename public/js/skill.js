/* The page of a skill (the medallion). */
'use strict';

const KI_BARS = 5;
const KI_PER_BAR = 100;

/** "list" holds the skills that Previous and Next go through. */
function renderSkill(skill, list) {
  const isCustom = skill.category === 'custom';
  const text = (id, value) => {
    byId(id).textContent = value ?? '';
    byId(id).hidden = !value;
  };

  text('skill-type', t('typeLong_' + skill.category));
  text('skill-name', skill.name);
  text('skill-alt-name', skill.altName);
  byId('skill-alt-name').lang = language === 'english' ? 'es' : 'en';
  text('skill-description', skill.description ?? t('noData'));
  text('skill-ki', kiText(skill, isCustom));
  text('skill-source', skill.source);
  text('skill-quest', skill.quest && `«${skill.quest}»`);
  text('skill-verified', !isCustom && (skill.rewardVerified
    ? t('verifiedTable')
    : t('verifiedText')));
  renderKiBars(skill);
  renderRaces(skill, isCustom);
  byId('skill-dlc').hidden = !skill.dlc;

  playEmblem(byId('skill-emblem'), emblemOf(skill));
  const fillPercent = Math.min(100, 100 * (skill.ki ?? 0) / (KI_BARS * KI_PER_BAR));
  byId('skill-ki-ring').setAttribute('stroke-dasharray', `${fillPercent} 100`);

  byId('skill-video').href = 'https://www.youtube.com/results?search_query='
    + encodeURIComponent(`Dragon Ball Xenoverse 2 ${skill.texts?.english.name ?? skill.name} skill`);
  setupActions(skill, isCustom);
  setupNeighbors(skill, list);
  renderRelated(skill);

  // Removing and adding the class again replays the entrance animation.
  const body = byId('skill-body');
  body.classList.remove('enter');
  void body.offsetWidth;
  body.classList.add('enter');
}

function kiText(skill, isCustom) {
  if (isCustom) return t('noData');
  if (!skill.ki) return t('usesNoKi');
  return t('kiAmount', { n: skill.ki }) + (skill.kiUnverified ? ' ' + t('unverified') : '');
}

/** Five bars of 100 Ki, filled up to the cost. */
function renderKiBars(skill) {
  byId('skill-ki-bars').replaceChildren(...Array.from({ length: KI_BARS }, (_, i) => {
    const bar = document.createElement('i');
    const filled = Math.min(1, Math.max(0, (skill.ki ?? 0) / KI_PER_BAR - i));
    bar.style.setProperty('--filled', `${100 * filled}%`);
    return bar;
  }));
}

/** One icon per race; the ones that cannot use the skill are dimmed and crossed out. */
function renderRaces(skill, isCustom) {
  if (isCustom) {
    byId('skill-races').textContent = t('noData');
    return;
  }
  byId('skill-races').replaceChildren(...RACES.map((race) => {
    const allowed = !skill.onlyRaces || skill.onlyRaces.includes(race);
    const item = document.createElement('li');
    item.classList.toggle('not-allowed', !allowed);
    const label = document.createElement('span');
    label.textContent = t('race_' + race)
      + (allowed && skill.onlyGender ? ` (${t('gender_' + skill.onlyGender)})` : '');
    item.append(createRaceIcon(race), label);
    if (!allowed) item.setAttribute('aria-hidden', 'true');
    return item;
  }));
}

function setupActions(skill, isCustom) {
  const button = byId('skill-owned');
  const medallion = document.querySelector('.medallion');
  button.setAttribute('aria-label', t('ownName', { name: skill.name }));
  const refresh = () => {
    const isOwned = owned.has(skill.id);
    button.setAttribute('aria-pressed', isOwned);
    byId('owned-title').textContent = t(isOwned ? 'ownedYes' : 'ownedNo');
    byId('owned-hint').textContent = t(isOwned ? 'ownedYesHint' : 'ownedNoHint');
    medallion.classList.toggle('owned', isOwned);
  };
  button.onclick = () => {
    toggleMark(skill.id);
    refresh();
    renderProgress();
    stopBurst();
    medallion.classList.toggle('just-owned', owned.has(skill.id));   // plays the wave
    if (!owned.has(skill.id)) return;
    // On phones the medallion may be out of sight: then the burst goes on the button.
    const seal = document.querySelector('.owned-seal').getBoundingClientRect();
    playBurst(seal.bottom > 0 && seal.top < innerHeight ? medallion : button);
  };
  stopBurst();
  loadBurst();
  medallion.classList.remove('just-owned');
  refresh();

  byId('skill-remove').hidden = !isCustom;
  byId('skill-remove').onclick = () => {
    customNames = customNames.filter((name) => name !== skill.name);
    owned.delete(skill.id);
    saveMarks();
    if (!customNames.length && filters.category === 'custom') updateFilters({ category: 'all' });
    location.hash = '#/bag';
  };
}

function setupNeighbors(skill, list) {
  const place = list.findIndex((item) => item.id === skill.id);
  const neighbor = (step) => list[(place + step + list.length) % list.length];
  byId('skill-prev').href = skillUrl(neighbor(-1));
  byId('skill-next').href = skillUrl(neighbor(1));
}

/** Skills from the exact same place first; otherwise, from a similar one. */
function renderRelated(skill) {
  const withoutNumber = (item) => item.source.replace(/\s*[\d("].*$/, '');
  const others = allSkills().filter((item) => item.id !== skill.id && canUse(item));
  const samePlace = others.filter((item) => item.source === skill.source);
  const similar = others.filter((item) => withoutNumber(item) === withoutNumber(skill));
  const chosen = (samePlace.length ? samePlace : similar).slice(0, 4);

  byId('related').hidden = !chosen.length;
  byId('related-title').textContent =
    samePlace.length ? t('samePlace') : t('similarPlace');
  byId('related-list').replaceChildren(...chosen.map(createLinkRow));
}
