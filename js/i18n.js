export const SUPPORTED_LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'fa', label: 'فا', name: 'فارسی' },
  { code: 'de', label: 'DE', name: 'Deutsch' },
];

const STORAGE_KEY = 'portfolio-lang';
const DEFAULT_LANG = 'en';
const RTL_LANGS = ['fa'];

let currentLang = DEFAULT_LANG;
let dictionaries = {};
let listeners = [];

function detectBrowserLang() {
  try {
    const nav = (navigator.language || 'en').toLowerCase();
    if (nav.startsWith('fa')) return 'fa';
    if (nav.startsWith('de')) return 'de';
  } catch (_) {}
  return DEFAULT_LANG;
}

export function getLang() {
  return currentLang;
}

export function isRTL(lang = currentLang) {
  return RTL_LANGS.includes(lang);
}

export function t(key) {
  const dict = dictionaries[currentLang] || {};
  const fallback = dictionaries[DEFAULT_LANG] || {};
  return getNested(dict, key) ?? getNested(fallback, key) ?? key;
}

function getNested(obj, key) {
  return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
}

async function loadDict(lang) {
  if (dictionaries[lang]) return dictionaries[lang];
  const res = await fetch(`data/i18n/${lang}.json`);
  if (!res.ok) throw new Error(`Cannot load i18n dict: ${lang}`);
  dictionaries[lang] = await res.json();
  return dictionaries[lang];
}

export async function loadLocalizedData(base) {
  const lang = currentLang;
  if (lang !== DEFAULT_LANG) {
    try {
      const res = await fetch(`data/${base}.${lang}.json`);
      if (res.ok) return await res.json();
    } catch (_) {}
  }
  const res = await fetch(`data/${base}.json`);
  return await res.json();
}

export function onLangChange(cb) {
  listeners.push(cb);
}

function applyDocumentAttrs() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
}

export function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('meta.description'));
  document.title = t('meta.title');
  const label = document.getElementById('lang-current-label');
  if (label) {
    const found = SUPPORTED_LANGS.find((l) => l.code === currentLang);
    label.textContent = found ? found.label : currentLang.toUpperCase();
  }
}

export async function setLang(lang, opts = {}) {
  if (!SUPPORTED_LANGS.some((l) => l.code === lang)) lang = DEFAULT_LANG;
  if (lang === currentLang && dictionaries[lang] && !opts.force) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_) {}
  await loadDict(lang);
  if (lang !== DEFAULT_LANG && !dictionaries[DEFAULT_LANG]) {
    try { await loadDict(DEFAULT_LANG); } catch (_) {}
  }
  applyDocumentAttrs();
  applyStaticTranslations();
  listeners.forEach((cb) => { try { cb(lang); } catch (e) { console.error(e); } });
}

export async function initI18n() {
  let stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch (_) {}
  const initial = SUPPORTED_LANGS.some((l) => l.code === stored) ? stored : detectBrowserLang();
  currentLang = initial;
  try {
    await loadDict(currentLang);
  } catch (_) {
    currentLang = DEFAULT_LANG;
    await loadDict(DEFAULT_LANG);
  }
  if (!dictionaries[DEFAULT_LANG] && currentLang !== DEFAULT_LANG) {
    try { await loadDict(DEFAULT_LANG); } catch (_) {}
  }
  applyDocumentAttrs();
  applyStaticTranslations();
}
