(function () {
  const PREFIX = 'sandforge_';
  const html = document.documentElement;

  function applyLang(lang) {
    const l = lang === 'en' ? 'en' : 'it';
    html.setAttribute('lang', l);
    try { localStorage.setItem(PREFIX + 'lang', l); } catch (e) {}
    const dict = (window.SANDFORGE_I18N && window.SANDFORGE_I18N[l]) || {};
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    const langBtn = document.getElementById('langBtn');
    if (langBtn) langBtn.textContent = l.toUpperCase();
    window.dispatchEvent(new CustomEvent(PREFIX + 'languagechange', { detail: { lang: l } }));
  }

  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', t);
    try { localStorage.setItem(PREFIX + 'theme', t); } catch (e) {}
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(t === 'light'));
      themeBtn.textContent = t === 'light' ? '☀' : '☾';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    let savedLang = 'it';
    let savedTheme = 'dark';
    try {
      savedLang = localStorage.getItem(PREFIX + 'lang') || html.getAttribute('lang') || 'it';
      savedTheme = localStorage.getItem(PREFIX + 'theme') || html.getAttribute('data-theme') || 'dark';
    } catch (e) {}

    const langBtn = document.getElementById('langBtn');
    const themeBtn = document.getElementById('themeBtn');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (langBtn) {
      langBtn.hidden = false;
      langBtn.addEventListener('click', () => {
        applyLang(html.getAttribute('lang') === 'en' ? 'it' : 'en');
      });
    }
    if (themeBtn) {
      themeBtn.hidden = false;
      themeBtn.addEventListener('click', () => {
        applyTheme(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
      });
    }
    if (menuToggle && navLinks) {
      menuToggle.hidden = false;
      menuToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(open));
      });
      navLinks.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
          navLinks.classList.remove('open');
          menuToggle.setAttribute('aria-expanded', 'false');
        }
      });
      window.addEventListener('resize', () => {
        if (window.innerWidth >= 900) {
          navLinks.classList.remove('open');
          menuToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Scroll progress bar & back-to-top
    const bar = document.getElementById('scrollProgress');
    const topBtn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && h > 0) bar.style.width = Math.min(100, (window.scrollY / h) * 100) + '%';
      if (topBtn) topBtn.classList.toggle('visible', window.scrollY > 360);
    }, { passive: true });
    if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    applyLang(savedLang);
    applyTheme(savedTheme);
  });
})();
