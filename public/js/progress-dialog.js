/* "My progress" dialog: the save code. The list tools at the bottom are in import-export.js. */
'use strict';

/** Shows one part or the other depending on whether there is a code. */
function renderCode() {
  byId('code-offline').hidden = cloudAvailable;
  byId('code-none').hidden = !cloudAvailable || Boolean(cloud);
  byId('code-active').hidden = !cloud;
  byId('code-value').textContent = cloud?.code ?? '';
  byId('code-status').textContent = cloudStatus ? t('cloud_' + cloudStatus) : '';
}

/** Runs an action with the buttons disabled and shows the result. */
async function runWithFeedback(action, successKey) {
  const buttons = byId('progress-dialog').querySelectorAll('button');
  buttons.forEach((button) => { button.disabled = true; });
  byId('code-message').textContent = '';
  try {
    await action();
    if (successKey) byId('code-message').textContent = t(successKey);
  } catch (error) {
    byId('code-message').textContent = t('cloud_' + (error.status ?? 'offline'));
  }
  buttons.forEach((button) => { button.disabled = false; });
  renderCode();
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(cloud.code);
    byId('code-message').textContent = t('copied');
  } catch {
    getSelection().selectAllChildren(byId('code-value'));   // so it can be copied by hand
  }
}

function setupProgressDialog() {
  byId('open-progress').onclick = () => {
    byId('code-message').textContent = '';
    byId('marks-message').textContent = '';
    byId('list-tools').open = false;
    renderCode();
    byId('progress-dialog').showModal();
  };
  byId('progress-close').onclick = () => byId('progress-dialog').close();
  byId('code-create').onclick = () => runWithFeedback(createCode);
  byId('code-copy').onclick = copyCode;

  byId('code-form').onsubmit = (event) => {
    event.preventDefault();
    const code = formatCode(byId('code-input').value);
    if (!code) {
      byId('code-message').textContent = t('codeIncomplete');
      return;
    }
    runWithFeedback(async () => {
      await linkCode(code);
      byId('code-input').value = '';
    }, 'loaded');
  };

  byId('code-unlink').onclick = () => {
    forgetCode();
    byId('code-message').textContent = t('unlinked');
    renderCode();
  };
  byId('code-delete').onclick = () => {
    if (confirm(t('deleteConfirm'))) runWithFeedback(deleteOnline, 'deleted');
  };
}
