/* List tools of the "My progress" dialog: import, export and add. */
'use strict';

/** Finds by exact name (in any of the three languages), ignoring accents. */
function findByName(name) {
  const wanted = normalize(name);
  return SKILLS.filter((item) =>
    Object.values(item.texts).some(({ name: n }) => normalize(n) === wanted));
}

/** Accepts an exported copy or a list of names. */
function parseInput(text) {
  let backup = null;
  try {
    backup = JSON.parse(text);
  } catch {
    // Not JSON: treat it as a list of names.
  }

  // Copies exported before the code was translated use "tengo" and "extra".
  const ids = backup?.owned ?? backup?.tengo;
  if (Array.isArray(ids)) {
    customNames = [...new Set([...customNames, ...(backup.custom ?? backup.extra ?? []).map((name) => String(name).slice(0, 80))])];
    const exists = (id) => SKILLS.some((item) => item.id === id) || String(id).startsWith('x:');
    return { ids: ids.filter(exists), unresolved: ids.filter((id) => !exists(id)) };
  }

  const matched = [];
  const unresolved = [];
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const found = findByName(line);
    if (found.length === 1) matched.push(found[0].id);
    else unresolved.push(line + (found.length ? ' ' + t('ambiguous') : ''));
  }
  return { ids: matched, unresolved };
}

function importMarks() {
  const { ids, unresolved } = parseInput(byId('marks-text').value);
  ids.forEach((id) => owned.add(id));
  saveMarks();
  renderAll();
  byId('marks-message').textContent = t('marked', { n: ids.length })
    + (unresolved.length ? `\n${t('notMarked')}\n${unresolved.join('\n')}` : '');
}

function exportMarks() {
  byId('marks-text').value = JSON.stringify({ owned: [...owned], custom: customNames });
  byId('marks-text').select();
  byId('marks-message').textContent = t('backupHint');
}

function addCustom() {
  const name = byId('marks-text').value.trim();
  const message = byId('marks-message');
  if (!name || name.includes('\n') || name.startsWith('{') || name.length > 80) {
    message.textContent = t('singleName');
  } else if (findByName(name).length || customNames.includes(name)) {
    message.textContent = t('alreadyListed');
  } else {
    customNames.push(name);
    saveMarks();
    byId('marks-text').value = '';
    message.textContent = t('customAdded', { name });
    renderAll();
  }
}

function setupImportExport() {
  byId('marks-import').onclick = importMarks;
  byId('marks-export').onclick = exportMarks;
  byId('marks-add').onclick = addCustom;
}
