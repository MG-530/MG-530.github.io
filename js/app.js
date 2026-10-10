import { renderHome, initHomePage } from './pages/home.js';
import { renderProjects, initProjectsPage } from './pages/projects.js';
import { renderCertificates, initCertificatesPage } from './pages/certificates.js';
import { renderExperience } from './pages/experience.js';
import { renderBlog, initBlogPage } from './pages/blog.js';
import { renderNow } from './pages/now.js';
import { renderNotFound } from './pages/notfound.js';

import { initTheme } from './theme.js';
import { initI18n, setLang, getLang, onLangChange, applyStaticTranslations } from './i18n.js';
import { initPalette } from './palette.js';

const app = document.getElementById('app');

const routes = {
  '/': { render: renderHome, init: initHomePage },
  '/projects': { render: renderProjects, init: initProjectsPage },
  '/blog': { render: renderBlog, init: initBlogPage },
  '/certificates': { render: renderCertificates, init: initCertificatesPage },
  '/experience': { render: renderExperience },
  '/now': { render: renderNow },
};

function getRoute() {
  const hash = window.location.hash.slice(1) || '/';
  const base = '/' + hash.split('/').filter(Boolean).slice(0, 1).join('');
  return base === '/' ? '/' : base;
}

function updateActiveLink(path) {
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === `#${path}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

async function router() {
  const path = getRoute();
  const route = routes[path];
  const is404 = !route;

  app.innerHTML = '<div class="page-loading"><div class="loading-spinner"></div></div>';
  app.classList.remove('page-enter');
  void app.offsetWidth;

  const content = is404 ? await renderNotFound() : await route.render();
  app.innerHTML = content;
  app.classList.add('page-enter');

  if (!is404 && route.init) {
    route.init();
  }
  if (is404) {
    document.getElementById('nf-home')?.addEventListener('click', () => {
      window.location.hash = '#/';
    });
  }

  updateActiveLink(is404 ? '' : path);
  observeFadeElements();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function observeFadeElements() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
  });
}

const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('open');
});

navLinks.addEventListener('click', (e) => {
  if (e.target.classList.contains('nav-link')) {
    navToggle.classList.remove('active');
    navLinks.classList.remove('open');
  }
});

window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

function initLangSwitcher() {
  const btn = document.getElementById('lang-btn');
  const dropdown = document.getElementById('lang-dropdown');
  if (!btn || !dropdown) return;

  const syncActive = () => {
    const current = getLang();
    dropdown.querySelectorAll('.lang-option').forEach(o => {
      o.classList.toggle('active', o.dataset.lang === current);
    });
    btn.setAttribute('aria-expanded', dropdown.classList.contains('open') ? 'true' : 'false');
  };
  syncActive();

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
    btn.classList.toggle('open');
    syncActive();
  });

  dropdown.querySelectorAll('.lang-option').forEach(opt => {
    opt.addEventListener('click', async (e) => {
      e.stopPropagation();
      const lang = opt.dataset.lang;
      dropdown.classList.remove('open');
      btn.classList.remove('open');
      if (lang !== getLang()) {
        const modal = document.querySelector('.modal-overlay');
        if (modal) modal.remove();
        document.body.classList.remove('modal-open');
        await setLang(lang);
      }
      syncActive();
    });
  });

  document.addEventListener('click', () => {
    dropdown.classList.remove('open');
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  });

  onLangChange(() => {
    syncActive();
    applyStaticTranslations();
    router();
  });
}

initTheme();
initI18n().then(() => {
  initLangSwitcher();
  initPalette();
  router();
});
window.addEventListener('hashchange', router);
