/*
 * Saving with a code: copies the marks online to use them on other devices.
 *
 * The browser comes first: everything is saved locally (marks.js) and then uploaded.
 * A sync downloads the online copy, merges it with the local one and uploads changes.
 * "base" remembers the last state both sides agreed on, to tell who added or removed what.
 *
 * Only works on the published site; opened from disk, the code section shows a notice instead.
 */
'use strict';

const CLOUD_KEY = 'xv2.cloud';
const UPLOAD_DELAY = 1500;   // milliseconds, to group several marks in a row
const EMPTY = { owned: [], custom: [] };

const cloudAvailable = location.protocol.startsWith('http');
let cloud = cloudAvailable ? load(CLOUD_KEY, null) : null;   // { code, base: { owned, custom } }
let cloudStatus = '';   // suffix of a cloud_… key in i18n.js

const currentProgress = () => ({ owned: [...owned], custom: [...customNames] });
const isEqual = (a, b) => JSON.stringify([a.owned, a.custom]) === JSON.stringify([b.owned, b.custom]);

/* ---- Talking to the server ---- */

class CloudError extends Error {
  constructor(status) { super(status); this.status = status; }
}

async function request(method, code, data) {
  let response;
  try {
    response = await fetch('/api/progress', {
      method,
      cache: 'no-store',
      headers: { ...(code && { 'X-Code': code }), ...(data && { 'Content-Type': 'application/json' }) },
      body: data && JSON.stringify(data),
    });
  } catch {
    throw new CloudError('offline');
  }
  if (response.status === 404) throw new CloudError('notFound');
  if (response.status === 429) throw new CloudError('tooMany');
  if (response.status === 507) throw new CloudError('full');
  if (response.status !== 409 && !response.ok) throw new CloudError('error');
  return { conflict: response.status === 409, ...(await response.json()) };
}

/* ---- Merging changes from two devices ---- */

/** Drops what either side removed and keeps what either side added. */
function mergeLists(base, mine, theirs) {
  const [inBase, inMine, inTheirs] = [new Set(base), new Set(mine), new Set(theirs)];
  return [
    ...theirs.filter((x) => inMine.has(x) || !inBase.has(x)),
    ...mine.filter((x) => !inTheirs.has(x) && !inBase.has(x)),
  ];
}

function merge(base, mine, theirs) {
  if (isEqual(base, theirs)) return mine;   // only this device changed
  if (isEqual(base, mine)) return theirs;   // only the other side changed
  return {
    owned: mergeLists(base.owned, mine.owned, theirs.owned),
    custom: mergeLists(base.custom, mine.custom, theirs.custom),
  };
}

/** Replaces this browser's marks with the merged ones. */
function applyProgress(progress) {
  if (isEqual(progress, currentProgress())) return;
  owned.clear();
  progress.owned.forEach((id) => owned.add(id));
  customNames = [...progress.custom];   // a copy: the original is kept as "base"
  save(OWNED_KEY, progress.owned);
  save(CUSTOM_KEY, customNames);
  renderAll();
}

/* ---- Syncing ---- */

let syncing = null;   // the sync in progress
let rerun = false;   // run once more when it finishes
let timer = 0;

/** Never two at once: a request during a sync runs when it finishes. */
function sync() {
  clearTimeout(timer);
  if (!cloud) return Promise.resolve();
  if (syncing) {
    rerun = true;
    return syncing;
  }
  syncing = syncOnce().finally(() => {
    syncing = null;
    if (rerun) {
      rerun = false;
      sync();
    }
  });
  return syncing;
}

async function syncOnce() {
  const mine = cloud;
  setCloudStatus('saving');
  try {
    let theirs = await request('GET', mine.code);
    for (let attempt = 0; attempt < 5; attempt++) {
      if (cloud !== mine) return requestRerun();   // changed by another tab, or the code was removed
      const merged = merge(mine.base, currentProgress(), theirs);
      applyProgress(merged);
      saveBase(mine, theirs);
      if (isEqual(merged, theirs)) break;

      const response = await request('PUT', mine.code, { ...merged, version: theirs.version });
      if (cloud !== mine) return requestRerun();
      if (!response.conflict) {
        saveBase(mine, merged);
        break;
      }
      theirs = response;   // another device uploaded first: merge again
    }
    setCloudStatus('saved');
  } catch (error) {
    if (cloud !== mine) return requestRerun();
    if (error.status === 'notFound') {
      forgetCode();
      setCloudStatus('deleted');
    } else {
      setCloudStatus(error.status ?? 'offline');
    }
  }
}

/** sync() checks this when it finishes; without a code it does nothing. */
function requestRerun() {
  rerun = true;
}

function saveBase(mine, { owned: marks, custom }) {
  mine.base = { owned: marks, custom };
  save(CLOUD_KEY, mine);
}

function setCloudStatus(status) {
  cloudStatus = status;
  renderCode();
}

/* ---- Actions of the "My progress" dialog ---- */

async function createCode() {
  const progress = currentProgress();
  const { code } = await request('POST', null, progress);
  cloud = { code, base: progress };
  save(CLOUD_KEY, cloud);
  setCloudStatus('saved');
  sync();   // in case something was marked meanwhile
}

/** Uses a code from another device. With an empty base, local marks are added to it. */
async function linkCode(code) {
  await request('GET', code);   // throws here if it does not exist
  cloud = { code, base: EMPTY };
  save(CLOUD_KEY, cloud);
  await sync();
  if (cloudStatus !== 'saved') throw new CloudError(cloudStatus);
}

async function deleteOnline() {
  await request('DELETE', cloud.code);
  forgetCode();
}

function forgetCode() {
  cloud = null;
  cloudStatus = '';
  try {
    localStorage.removeItem(CLOUD_KEY);
  } catch {
    // Without storage there is nothing to delete.
  }
}

/** Returns K7QM-2XRA-…; accepts lower case, spaces and look-alike letters. */
function formatCode(text) {
  const clean = text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-HJKMNP-TV-Z]{16}$/.test(clean) ? clean.match(/.{4}/g).join('-') : null;
}

/** Runs once: when to sync. */
function setupCloud() {
  if (!cloudAvailable) return;
  addEventListener('marks', () => {
    clearTimeout(timer);
    timer = setTimeout(sync, UPLOAD_DELAY);
  });
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
}
