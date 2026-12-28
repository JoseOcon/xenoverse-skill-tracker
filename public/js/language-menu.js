/* Language menu. Drawn by hand because a <select> cannot show flags. */
'use strict';

/* Flags in a 30 x 20 box, as [color, path] layers. */
const STRIPES = [0, 2, 4, 6, 8, 10, 12].map((i) => `M0 ${(i * 20 / 13).toFixed(2)}H30v1.54H0Z`).join('');
const STARS = [3, 6, 9].map((y) => [2.5, 5.5, 8.5].map((x) => `M${x - 0.6} ${y - 1.2}h1.2v1.2h-1.2Z`).join('')).join('');
const FLAGS = {
  latam: [['#fff', 'M0 0H30V20H0Z'], ['#006847', 'M0 0H10V20H0Z'], ['#ce1126', 'M20 0H30V20H20Z'],
    ['#8c5a2b', 'M12.6 9Q12.6 6.4 15 6.4T17.4 9L16.4 11.4H13.6Z'], ['#4c8a3f', 'M12 11Q15 15 18 11L17.2 13.2Q15 14.8 12.8 13.2Z']],
  spain: [['#c60b1e', 'M0 0H30V20H0Z'], ['#ffc400', 'M0 5H30V15H0Z'], ['#ad1519', 'M7 7.5H11V11Q11 13 9 13T7 11Z']],
  english: [['#fff', 'M0 0H30V20H0Z'], ['#b22234', STRIPES], ['#3c3b6e', 'M0 0H12V10.77H0Z'], ['#fff', STARS]],
};

function createFlag(key) {
  const template = document.createElement('template');
  template.innerHTML = '<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">'
    + FLAGS[key].map(([color, path]) => `<path fill="${color}" d="${path}"/>`).join('') + '</svg>';
  return template.content.firstChild;
}

/** Shows the current language on the button and in the menu. */
function renderLanguageMenu() {
  byId('language').replaceChildren(createFlag(language), LANGUAGES[language].name);
  byId('language').setAttribute('aria-label', `${t('language')}: ${LANGUAGES[language].name}`);
  byId('language-menu').replaceChildren(...Object.entries(LANGUAGES).map(([key, { name, lang }]) => {
    const button = createButton(name, () => {
      toggleLanguageMenu(false);
      chooseLanguage(key);
      byId('language').focus();
    });
    button.lang = lang;
    button.prepend(createFlag(key));
    button.setAttribute('aria-pressed', key === language);
    return button;
  }));
}

function toggleLanguageMenu(open) {
  byId('language-menu').hidden = !open;
  byId('language').setAttribute('aria-expanded', open);
}

/** Runs once: open, and close with Escape or by clicking or moving outside. */
function setupLanguageMenu() {
  const picker = byId('language').parentElement;
  byId('language').onclick = () => toggleLanguageMenu(byId('language-menu').hidden);
  picker.onkeydown = (event) => {
    if (event.key !== 'Escape' || byId('language-menu').hidden) return;
    toggleLanguageMenu(false);
    byId('language').focus();
  };
  document.addEventListener('click', (event) => {
    if (!event.composedPath().includes(picker)) toggleLanguageMenu(false);
  });
  picker.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) toggleLanguageMenu(false);
  });
}
