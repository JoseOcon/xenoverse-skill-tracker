/* Lists and helpers shared by the other files. Their labels live in i18n.js. */
'use strict';

/* In-game Bag order. Labels: type_… and typeLong_… */
const CATEGORIES = ['strike', 'ki', 'support', 'ultimate', 'dual', 'evasive', 'awoken', 'custom'];

/* Radar sectors, clockwise. Labels: method_… and methodLong_… */
const METHODS = ['quest', 'instructor', 'expert', 'shop', 'tp', 'shenron', 'friendship', 'other'];

/* Ki costs. "inner" and "outer" are the radii of the radar ring. Labels: ki_0, ki_1… */
const KI_LEVELS = [
  { max: 0, inner: 0, outer: 23 },
  { max: 199, inner: 23, outer: 42 },
  { max: 399, inner: 42, outer: 56 },
  { max: Infinity, inner: 56, outer: 70 },
];

/* Labels: race_… and gender_… */
const RACES = ['hum', 'say', 'nam', 'fri', 'maj'];
const GENDERS = ['male', 'female'];
const GENDERED_RACES = ['hum', 'say', 'maj'];

const byId = (id) => document.getElementById(id);

/** Removes accents, case and punctuation so texts can be compared. */
function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Creates a button with its label and click action. */
function createButton(text, onClick) {
  const button = document.createElement('button');
  button.className = 'control';
  button.textContent = text;
  button.onclick = onClick;
  return button;
}

/** Index in KI_LEVELS for what the skill costs. */
const kiLevelOf = (skill) => KI_LEVELS.findIndex((level) => (skill.ki ?? 0) <= level.max);

/** URL of a skill page. */
const skillUrl = (skill) => '#/skill/' + encodeURIComponent(skill.id);

/* ---- Drawing ---- */

/** Point at a distance from the center. 0 degrees is up, clockwise. */
function polar(radius, degrees) {
  const angle = (degrees - 90) * Math.PI / 180;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

const round1 = (number) => number.toFixed(1);

function circle(x, y, radius) {
  return `M${round1(x - radius)} ${round1(y)}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`;
}
