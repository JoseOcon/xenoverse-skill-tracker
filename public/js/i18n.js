/*
 * Site texts in every language.
 *   - Skill texts come from the game and live in data/skills.js.
 *   - Buttons, filters and messages live here.
 * In the HTML, data-t="key" says which text goes where.
 */
'use strict';

const SITE_NAME = 'Dragon Ball Xenoverse Skill Tracker';

const LANGUAGES = {
  latam: { name: 'Latino', lang: 'es-419' },
  spain: { name: 'Castellano', lang: 'es-ES' },
  english: { name: 'English', lang: 'en' },
};

const LATAM = {
  bag: 'Habilidades', radar: 'Radar', myProgress: 'Mi progreso', language: 'Idioma', help: 'Ayuda', sections: 'Secciones',
  bagTitle: 'Skill Tracker', radarTitle: 'Radar de búsqueda',
  progress: 'Tienes {n} de {total}. Te faltan {missing}.',
  cannotSave: 'Este navegador no guarda el progreso: usa un código o exporta una copia.',

  radarHint: 'La dirección es dónde se consigue. La distancia, cuánto Ki cuesta. Toca una zona para buscar ahí.',
  search: 'Buscar', searchPlaceholder: 'Nombre, efecto o misión', type: 'Tipo', status: 'Estado', all: 'Todas', owned: 'Tengo', missing: 'Me faltan',
  place: 'Se consigue en', anywhere: 'Cualquier lugar', kiCost: 'Costo de Ki', any: 'Cualquiera', anyKi: 'Cualquier Ki',
  character: 'Mi personaje', anyRace: 'Cualquier raza',
  sort: 'Orden', sortBag: 'El del juego', sortRecent: 'Últimas marcadas', sortAlphabetical: 'Alfabético', sortSource: 'Por obtención',
  clearFilters: 'Quitar filtros',
  skill: '{n} habilidad', skills: '{n} habilidades', signal: '{n} señal', signals: '{n} señales',
  noResults: 'Nada coincide con estos filtros. Prueba con otro tipo o borra la búsqueda.',
  pages: 'Páginas', page: 'Página {n}', previous: 'Anterior', next: 'Siguiente',

  type_all: 'Todo', type_strike: 'Golpe', type_ki: 'Ki', type_support: 'Refuerzo', type_ultimate: 'Definitivas', type_dual: 'Dobles', type_evasive: 'Evasivas', type_awoken: 'Despertares', type_custom: 'Agregadas',
  typeLong_strike: 'Súper ataque de golpe', typeLong_ki: 'Súper ataque de Ki', typeLong_support: 'Refuerzo y otras', typeLong_ultimate: 'Ataque definitivo', typeLong_dual: 'Ataque definitivo doble', typeLong_evasive: 'Habilidad evasiva', typeLong_awoken: 'Habilidad despierta', typeLong_custom: 'Agregada por ti',
  method_quest: 'Misiones', method_instructor: 'Instructores', method_expert: 'Experto', method_shop: 'Tienda', method_tp: 'Medallas TP', method_shenron: 'Shen Long', method_friendship: 'Amistad', method_other: 'Otros',
  methodLong_quest: 'Misiones secundarias', methodLong_instructor: 'Instructores', methodLong_expert: 'Misiones de experto', methodLong_shop: 'Tienda de habilidades', methodLong_tp: 'Tienda de medallas TP', methodLong_shenron: 'Deseos de Shen Long', methodLong_friendship: 'Amistad con instructores', methodLong_other: 'Otros métodos',
  ki_0: 'Sin Ki', ki_1: '100 a 199', ki_2: '200 a 399', ki_3: '400 o más',
  race_hum: 'Terrícola', race_say: 'Saiyajin', race_nam: 'Namekuseijin', race_fri: 'Raza de Freezer', race_maj: 'Majin', gender_male: 'hombre', gender_female: 'mujer',

  backToBag: 'Volver a la lista', backToRadar: 'Volver al radar', whatItDoes: 'Qué hace', whereToGet: 'Dónde se consigue', whoCanUse: 'La puede usar',
  kiAmount: '{n} de Ki', usesNoKi: 'No gasta Ki', unverified: '(sin verificar)', noData: 'Sin datos.', dlc: 'DLC (deducido, sin verificar)',
  verifiedTable: 'Confirmado: texto y tabla de recompensas', verifiedText: 'Confirmado: texto del juego', addedByYou: 'Agregada por ti, sin verificar',
  ownedNo: '¿Ya la tienes?', ownedNoHint: 'Toca aquí para marcarla', ownedYes: '¡La tienes!', ownedYesHint: 'Toca aquí para quitarla', ownName: 'Tengo {name}', watchVideo: 'Verla en acción en YouTube', removeFromList: 'Quitar de mi lista', samePlace: 'En el mismo lugar', similarPlace: 'Se consiguen de forma parecida',

  marksIntro: 'Para marcar muchas de una vez: pega sus nombres (uno por línea, en cualquiera de los tres idiomas) o una copia exportada.',
  marksInput: 'Lista de nombres o copia exportada', markThese: 'Marcar estas', exportMarks: 'Exportar copia', addOne: 'Agregar una que no está', close: 'Cerrar',
  marked: '{n} marcadas.', notMarked: 'No se marcaron:', ambiguous: '(hay varias con ese nombre)', backupHint: 'Copia este texto y guárdalo. Para recuperarlo, pégalo aquí y pulsa «Marcar estas».',
  singleName: 'Escribe arriba un solo nombre (80 letras como máximo) y vuelve a pulsar.', alreadyListed: 'Esa ya está en la lista.', customAdded: '«{name}» agregada.',

  localOnly: 'Tu progreso se guarda automáticamente en este navegador. Para guardarlo también en internet con un código, entra a la página publicada: ahora la estás abriendo desde un archivo.',
  listTools: 'Importar o exportar una lista',
  codeIntro: 'Tu progreso ya se guarda automáticamente en este navegador. Crea un código para no perderlo y para abrirlo en otro celular, computadora o navegador.',
  codePrivacy: 'No pedimos correo ni nombre. Solo se guarda qué habilidades tienes.',
  createCode: 'Crear mi código', haveCode: '¿Ya tienes un código?', code: 'Código', linkCode: 'Cargar mi progreso', linkNote: 'Lo que ya marcaste en este navegador se suma a lo del código.',
  yourCode: 'Este es tu código', codeWarning: 'Guárdalo en un lugar seguro. Quien lo tenga puede ver y cambiar tu progreso, y si lo pierdes no se puede recuperar.',
  otherDevice: 'Para usarlo en otro dispositivo: abre esta página ahí, pulsa «Mi progreso», pégalo y elige «Cargar mi progreso».',
  copy: 'Copiar código', copied: 'Copiado', unlink: 'Quitar de este navegador', deleteOnlineButton: 'Borrar de internet',
  unlinked: 'Código quitado de este navegador. Tu progreso sigue aquí y en internet.', deleteConfirm: '¿Borrar tu progreso de internet? El código dejará de funcionar en todos tus dispositivos. El de este navegador se queda.', deleted: 'Borrado de internet. Tu progreso sigue en este navegador.',
  cloud_saving: 'Guardando…', cloud_saved: 'Guardado en internet.', cloud_offline: 'Sin conexión: tu progreso está en este navegador y se subirá después.', cloud_notFound: 'Ese código no existe. Revisa que esté completo.', cloud_deleted: 'Ese código ya no existe. Tu progreso sigue en este navegador.', cloud_tooMany: 'Demasiados intentos. Espera un minuto.', cloud_full: 'No se pudo crear el código. Inténtalo más tarde.', cloud_error: 'No se pudo guardar en internet. Tu progreso sigue en este navegador.', codeIncomplete: 'El código tiene 16 letras y números.', loaded: 'Listo: progreso cargado.',

  helpVerified: 'Confirmado', helpVerifiedText: 'el dato sale del juego. Las misiones secundarias se comprobaron además con la tabla de recompensas.',
  helpUnverified: 'Sin verificar', helpUnverifiedText: 'valor deducido. Son el “DLC” y algunos costos de Ki, que en la lista llevan un “?”.',
  helpLimited: 'Tiempo limitado', helpLimitedText: 'la tienda de medallas TP rota su oferta; no se sabe cuándo vuelve cada habilidad.',
  helpEmblems: 'Emblemas', helpEmblemsText: 'son dibujos propios según el tipo y el nombre; no son los iconos del juego.',
  contactLink: 'Código y contacto en GitHub',
  fanNotice: 'Proyecto de fans, gratuito y no oficial. Sin relación con Bandai Namco, Toei Animation, Shueisha ni Bird Studio. Los nombres y textos del juego pertenecen a sus dueños.',
};

/* Spain's Spanish only overrides what the game itself words differently. */
const SPAIN = {
  ...LATAM,
  kiCost: 'Coste de Ki',
  typeLong_strike: 'Ataque especial de golpe', typeLong_ki: 'Ataque especial de Ki', typeLong_awoken: 'Habilidad despertada',
  method_tp: 'Medallas PT', method_shenron: 'Shenron', methodLong_tp: 'Tienda de medallas PT', methodLong_shenron: 'Deseos de Shenron',
  race_say: 'Saiyan', race_nam: 'Namekiano',
  codeIntro: 'Tu progreso ya se guarda automáticamente en este navegador. Crea un código para no perderlo y para abrirlo en otro móvil, ordenador o navegador.',
  helpUnverifiedText: 'valor deducido. Son el “DLC” y algunos costes de Ki, que en la lista llevan un “?”.',
  helpLimitedText: 'la tienda de medallas PT rota su oferta; no se sabe cuándo vuelve cada habilidad.',
};

const ENGLISH = {
  bag: 'Skills', radar: 'Radar', myProgress: 'My progress', language: 'Language', help: 'Help', sections: 'Sections',
  bagTitle: 'Skill Tracker', radarTitle: 'Search radar',
  progress: 'You have {n} of {total}. {missing} to go.',
  cannotSave: 'This browser cannot save your progress: use a code or export a copy.',

  radarHint: 'Direction is where you get it. Distance is how much Ki it costs. Tap an area to search there.',
  search: 'Search', searchPlaceholder: 'Name, effect or quest', type: 'Type', status: 'Status', all: 'All', owned: 'Owned', missing: 'Missing',
  place: 'Obtained from', anywhere: 'Anywhere', kiCost: 'Ki cost', any: 'Any', anyKi: 'Any Ki',
  character: 'My character', anyRace: 'Any race',
  sort: 'Order', sortBag: 'In-game order', sortRecent: 'Last marked', sortAlphabetical: 'Alphabetical', sortSource: 'By source',
  clearFilters: 'Clear filters',
  skill: '{n} skill', skills: '{n} skills', signal: '{n} signal', signals: '{n} signals',
  noResults: 'Nothing matches these filters. Try another type or clear the search.',
  pages: 'Pages', page: 'Page {n}', previous: 'Previous', next: 'Next',

  type_all: 'All', type_strike: 'Strike', type_ki: 'Ki Blast', type_support: 'Support', type_ultimate: 'Ultimate', type_dual: 'Dual', type_evasive: 'Evasive', type_awoken: 'Awoken', type_custom: 'Added',
  typeLong_strike: 'Strike Super Attack', typeLong_ki: 'Ki Blast Super Attack', typeLong_support: 'Support and other', typeLong_ultimate: 'Ultimate Attack', typeLong_dual: 'Dual Ultimate Attack', typeLong_evasive: 'Evasive Skill', typeLong_awoken: 'Awoken Skill', typeLong_custom: 'Added by you',
  method_quest: 'Quests', method_instructor: 'Instructors', method_expert: 'Expert', method_shop: 'Shop', method_tp: 'TP Medals', method_shenron: 'Shenron', method_friendship: 'Friendship', method_other: 'Other',
  methodLong_quest: 'Parallel Quests', methodLong_instructor: 'Instructors', methodLong_expert: 'Expert Missions', methodLong_shop: 'Skill Shop', methodLong_tp: 'TP Medal Shop', methodLong_shenron: 'Shenron wishes', methodLong_friendship: 'Instructor friendship', methodLong_other: 'Other sources',
  ki_0: 'No Ki', ki_1: '100 to 199', ki_2: '200 to 399', ki_3: '400 or more',
  race_hum: 'Earthling', race_say: 'Saiyan', race_nam: 'Namekian', race_fri: 'Frieza Race', race_maj: 'Majin', gender_male: 'male', gender_female: 'female',

  backToBag: 'Back to the list', backToRadar: 'Back to the radar', whatItDoes: 'What it does', whereToGet: 'Where to get it', whoCanUse: 'Who can use it',
  kiAmount: '{n} Ki', usesNoKi: 'Uses no Ki', unverified: '(unverified)', noData: 'No data.', dlc: 'DLC (inferred, unverified)',
  verifiedTable: 'Confirmed: text and reward table', verifiedText: 'Confirmed: in-game text', addedByYou: 'Added by you, unverified',
  ownedNo: 'Do you have it?', ownedNoHint: 'Tap here to mark it', ownedYes: 'You have it!', ownedYesHint: 'Tap here to remove it', ownName: 'I have {name}', watchVideo: 'See it in action on YouTube', removeFromList: 'Remove from my list', samePlace: 'From the same place', similarPlace: 'Obtained in a similar way',

  marksIntro: 'To mark many at once: paste their names (one per line, in any of the three languages) or an exported copy.',
  marksInput: 'List of names or exported copy', markThese: 'Mark these', exportMarks: 'Export copy', addOne: 'Add a missing one', close: 'Close',
  marked: '{n} marked.', notMarked: 'Not marked:', ambiguous: '(several share that name)', backupHint: 'Copy this text and keep it. To restore it, paste it here and press “Mark these”.',
  singleName: 'Type a single name above (80 letters at most) and press again.', alreadyListed: 'That one is already listed.', customAdded: '“{name}” added.',

  localOnly: 'Your progress is saved automatically in this browser. To also save it online with a code, use the published page: right now you are opening it from a file.',
  listTools: 'Import or export a list',
  codeIntro: 'Your progress is already saved automatically in this browser. Create a code so you never lose it and can open it on another phone, computer or browser.',
  codePrivacy: 'No email or name needed. Only the skills you own are stored.',
  createCode: 'Create my code', haveCode: 'Already have a code?', code: 'Code', linkCode: 'Load my progress', linkNote: 'What you marked in this browser is added to the code.',
  yourCode: 'This is your code', codeWarning: 'Keep it somewhere safe. Anyone who has it can see and change your progress, and it cannot be recovered if you lose it.',
  otherDevice: 'To use it on another device: open this page there, press “My progress”, paste it and choose “Load my progress”.',
  copy: 'Copy code', copied: 'Copied', unlink: 'Remove from this browser', deleteOnlineButton: 'Delete online data',
  unlinked: 'Code removed from this browser. Your progress is still here and online.', deleteConfirm: 'Delete your online progress? The code will stop working on all your devices. What is in this browser will stay.', deleted: 'Deleted online. Your progress is still in this browser.',
  cloud_saving: 'Saving…', cloud_saved: 'Saved online.', cloud_offline: 'Offline: your progress is in this browser and will be uploaded later.', cloud_notFound: 'That code does not exist. Check that it is complete.', cloud_deleted: 'That code no longer exists. Your progress is still in this browser.', cloud_tooMany: 'Too many attempts. Wait a minute.', cloud_full: 'The code could not be created. Try again later.', cloud_error: 'Could not save online. Your progress is still in this browser.', codeIncomplete: 'The code has 16 letters and numbers.', loaded: 'Done: progress loaded.',

  helpVerified: 'Confirmed', helpVerifiedText: 'the value comes from the game. Parallel Quests were also checked against the reward table.',
  helpUnverified: 'Unverified', helpUnverifiedText: 'inferred value: “DLC” and some Ki costs, shown with a “?” in the list.',
  helpLimited: 'Limited time', helpLimitedText: 'the TP Medal Shop rotates its stock; there is no way to know when each skill returns.',
  helpEmblems: 'Emblems', helpEmblemsText: 'original drawings based on type and name; they are not the game icons.',
  contactLink: 'Code and contact on GitHub',
  fanNotice: 'Free, unofficial fan project. Not affiliated with Bandai Namco, Toei Animation, Shueisha or Bird Studio. Game names and texts belong to their owners.',
};

const TEXTS = { latam: LATAM, spain: SPAIN, english: ENGLISH };

let language = 'latam';

/** Text in the current language, e.g. t('page', { n: 3 }) → "Page 3" */
function t(key, values = {}) {
  return TEXTS[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

/** The language the person chose; otherwise, the browser's. */
function initialLanguage(saved) {
  if (LANGUAGES[saved]) return saved;
  const preferred = (navigator.language || '').toLowerCase();
  if (preferred === 'es-es') return 'spain';
  return preferred.startsWith('es') ? 'latam' : 'english';
}

/** Switches the language of the skill data and of the fixed HTML texts. */
function applyLanguage(next) {
  language = next;
  document.documentElement.lang = LANGUAGES[language].lang;

  for (const item of SKILLS) {
    const { latam, spain, english } = item.texts;
    // quest may be missing: reset it so the previous language does not linger.
    Object.assign(item, { quest: undefined }, item.texts[language]);
    item.altName = language === 'english' ? latam.name : english.name;
    item.searchText = normalize(
      [latam.name, spain.name, english.name, item.description, item.source, item.quest ?? ''].join(' '));
  }

  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', t(e.dataset.tLabel));
  for (const e of document.querySelectorAll('[data-t-placeholder]')) e.placeholder = t(e.dataset.tPlaceholder);
}
