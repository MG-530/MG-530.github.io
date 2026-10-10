import { t, loadLocalizedData } from '../i18n.js';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function renderNow() {
  const data = await loadLocalizedData('now');

  const sections = (data.sections || []).map(sec =>
    '<div class="now-section detail-card fade-in">' +
      '<h3 class="detail-card-title">' + esc(sec.heading) + '</h3>' +
      '<ul class="now-list">' +
        sec.items.map(item => '<li>' + esc(item) + '</li>').join('') +
      '</ul>' +
    '</div>'
  ).join('');

  return '<div class="page">' +
    '<header class="page-header fade-in">' +
      '<h1 class="page-title">' + esc(data.title || t('now.title')) + '</h1>' +
      '<p class="page-subtitle">' + esc(data.subtitle || t('now.subtitle')) + '</p>' +
      '<p class="now-updated">' + esc(t('now.updated')) + ': ' + esc(data.updated || '') + '</p>' +
    '</header>' +
    '<div class="now-grid">' + sections + '</div>' +
  '</div>';
}
