import { t, getLang } from './i18n.js';
import { showToast, copyText } from './toast.js';

const EMAIL = 'mohammad.ghoreishi530@gmail.com';

export function initPalette() {
  const overlay = document.getElementById('palette-overlay');
  const input = document.getElementById('palette-input');
  const list = document.getElementById('palette-list');
  const hint = document.getElementById('palette-hint');
  if (!overlay || !input || !list) return;

  let items = [];
  let active = 0;
  let open = false;

  function buildItems() {
    items = [
      { id: 'nav-home', label: t('palette.goHome'), hint: '#/', run: () => { window.location.hash = '#/'; } },
      { id: 'nav-projects', label: t('palette.goProjects'), hint: '#/projects', run: () => { window.location.hash = '#/projects'; } },
      { id: 'nav-blog', label: t('palette.goBlog'), hint: '#/blog', run: () => { window.location.hash = '#/blog'; } },
      { id: 'nav-certs', label: t('palette.goCerts'), hint: '#/certificates', run: () => { window.location.hash = '#/certificates'; } },
      { id: 'nav-exp', label: t('palette.goExperience'), hint: '#/experience', run: () => { window.location.hash = '#/experience'; } },
      { id: 'nav-now', label: t('palette.goNow'), hint: '#/now', run: () => { window.location.hash = '#/now'; } },
      { id: 'act-copy-email', label: t('palette.copyEmail'), hint: EMAIL, run: async () => {
        const ok = await copyText(EMAIL);
        showToast(ok ? t('toast.emailCopied') : t('toast.copyFailed'), ok ? 'success' : 'error');
      } },
      { id: 'act-resume', label: t('palette.downloadResume'), hint: 'assets/resumes/resume.' + getLang() + '.pdf', run: () => {
        window.location.hash = '#/';
        setTimeout(() => {
          const a = document.querySelector('a[download]');
          if (a) a.click();
        }, 400);
      } },
      { id: 'act-theme', label: t('palette.toggleTheme'), hint: 'theme', run: () => {
        document.getElementById('theme-toggle')?.click();
      } },
      { id: 'act-lang', label: t('palette.switchLang'), hint: 'EN / فا / DE', run: () => {
        document.getElementById('lang-btn')?.click();
      } },
      { id: 'ext-github', label: 'GitHub', hint: 'github.com/MG-530', run: () => { window.open('https://github.com/MG-530', '_blank'); } },
      { id: 'ext-linkedin', label: 'LinkedIn', hint: 'linkedin.com/in/mg530', run: () => { window.open('https://linkedin.com/in/mg530', '_blank'); } },
      { id: 'ext-telegram', label: 'Telegram', hint: 't.me/mg530', run: () => { window.open('https://t.me/mg530', '_blank'); } },
    ];
  }

  function render(filter = '') {
    const q = filter.toLowerCase().trim();
    const filtered = q ? items.filter(i => i.label.toLowerCase().includes(q) || (i.hint || '').toLowerCase().includes(q)) : items;
    if (active >= filtered.length) active = Math.max(0, filtered.length - 1);
    list.innerHTML = filtered.map((item, i) =>
      '<li class="palette-item' + (i === active ? ' active' : '') + '" data-idx="' + i + '" role="option" aria-selected="' + (i === active) + '">' +
        '<span class="palette-item-label">' + esc(item.label) + '</span>' +
        (item.hint ? '<span class="palette-item-hint">' + esc(item.hint) + '</span>' : '') +
      '</li>'
    ).join('');
    list.querySelectorAll('.palette-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.idx);
        const item = filtered[idx];
        if (item) { close(); item.run(); }
      });
    });
    list._filtered = filtered;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function openPalette() {
    open = true;
    active = 0;
    buildItems();
    overlay.hidden = false;
    input.value = '';
    render();
    input.focus();
  }

  function close() {
    open = false;
    overlay.hidden = true;
  }

  input.addEventListener('input', () => { active = 0; render(input.value); });

  input.addEventListener('keydown', (e) => {
    const filtered = list._filtered || [];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      active = Math.min(active + 1, filtered.length - 1);
      render(input.value);
      list.querySelector('.palette-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      active = Math.max(active - 1, 0);
      render(input.value);
      list.querySelector('.palette-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[active];
      if (item) { close(); item.run(); }
    } else if (e.key === 'Escape') {
      close();
    }
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  hint?.addEventListener('click', openPalette);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (open) close(); else openPalette();
    } else if (e.key === 'Escape' && open) {
      close();
    }
  });
}
