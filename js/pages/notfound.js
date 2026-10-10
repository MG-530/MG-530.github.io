import { t } from '../i18n.js';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function renderNotFound() {
  return '<div class="page">' +
    '<div class="nf-page fade-in visible">' +
      '<div class="nf-code">404</div>' +
      '<p class="nf-msg">' + esc(t('notFound.message')) + '</p>' +
      '<button class="btn btn-primary" id="nf-home">' + esc(t('notFound.home')) + '</button>' +
    '</div>' +
  '</div>';
}
