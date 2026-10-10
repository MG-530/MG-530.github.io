import { t, loadLocalizedData } from '../i18n.js';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso, lang) {
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString(lang === 'fa' ? 'fa-IR' : lang === 'de' ? 'de-DE' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch (_) {
    return iso;
  }
}

export async function renderBlog() {
  const posts = await loadLocalizedData('blog');

  if (!posts || posts.length === 0) {
    return '<div class="page">' +
      '<header class="page-header fade-in">' +
        '<h1 class="page-title">' + esc(t('blog.title')) + '</h1>' +
        '<p class="page-subtitle">' + esc(t('blog.subtitle')) + '</p>' +
      '</header>' +
      '<div class="blog-empty fade-in visible">' +
        '<p class="nf-msg">' + esc(t('blog.empty')) + '</p>' +
      '</div>' +
    '</div>';
  }

  const list = posts.map(p =>
    '<article class="blog-card fade-in" data-slug="' + esc(p.slug) + '">' +
      '<div class="blog-card-meta">' +
        '<time datetime="' + esc(p.date) + '">' + esc(formatDate(p.date, document.documentElement.lang)) + '</time>' +
        '<span class="blog-card-dot">·</span>' +
        '<span>' + esc(t('blog.readMore')) + '</span>' +
      '</div>' +
      '<h2 class="blog-card-title">' + esc(p.title) + '</h2>' +
      '<p class="blog-card-excerpt">' + esc(p.excerpt) + '</p>' +
      '<div class="skill-list">' +
        p.tags.map(tag => '<span class="skill-chip">' + esc(tag) + '</span>').join('') +
      '</div>' +
    '</article>'
  ).join('');

  return '<div class="page">' +
    '<header class="page-header fade-in">' +
      '<h1 class="page-title">' + esc(t('blog.title')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('blog.subtitle')) + '</p>' +
    '</header>' +
    '<div class="blog-list" id="blog-list">' + list + '</div>' +
    '<div class="blog-full hidden" id="blog-full"></div>' +
  '</div>';
}

export function initBlogPage() {
  const list = document.getElementById('blog-list');
  const full = document.getElementById('blog-full');
  if (!list || !full) return;

  function showPost(slug, push = true) {
    loadLocalizedData('blog').then(posts => {
      const p = posts.find(x => x.slug === slug);
      if (!p) return;
      const paras = p.content.split('\n\n').map(x => '<p>' + esc(x) + '</p>').join('');
      full.innerHTML =
        '<button class="btn btn-secondary blog-back" id="blog-back">← ' + esc(t('blog.backToAll')) + '</button>' +
        '<article class="blog-post fade-in visible">' +
          '<div class="blog-card-meta">' +
            '<time datetime="' + esc(p.date) + '">' + esc(formatDate(p.date, document.documentElement.lang)) + '</time>' +
          '</div>' +
          '<h1 class="blog-post-title">' + esc(p.title) + '</h1>' +
          '<div class="skill-list" style="margin-bottom:20px">' +
            p.tags.map(tag => '<span class="skill-chip">' + esc(tag) + '</span>').join('') +
          '</div>' +
          '<div class="blog-post-content">' + paras + '</div>' +
        '</article>';
      list.classList.add('hidden');
      full.classList.remove('hidden');
      document.getElementById('blog-back').addEventListener('click', () => {
        if (push) window.location.hash = '#/blog';
        full.classList.add('hidden');
        list.classList.remove('hidden');
      });
    });
  }

  list.addEventListener('click', (e) => {
    const card = e.target.closest('.blog-card');
    if (card) showPost(card.dataset.slug);
  });

  const m = window.location.hash.match(/^#\/blog\/(.+)$/);
  if (m) showPost(decodeURIComponent(m[1]), false);
}
