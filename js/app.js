/* ============================================================
   APP.JS — Global Init: Navbar, Dark Mode, RTL, Back-to-Top,
            Scroll Progress, Page Transitions, Toast
   ============================================================ */

'use strict';

const App = (() => {

  /* ── DOM Refs ─────────────────────────────────────────────── */
  const html       = document.documentElement;
  const body       = document.body;
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.getElementById('hamburger');
  const mobileNav  = document.getElementById('mobile-nav');
  const themeBtn   = document.getElementById('theme-toggle');
  const rtlBtn     = document.getElementById('rtl-toggle');
  const bttBtn     = document.getElementById('back-to-top');
  const progress   = document.getElementById('scroll-progress');
  const loader     = document.getElementById('page-loader');

  /* ── State ────────────────────────────────────────────────── */
  let lastScrollY = 0;
  let ticking = false;

  /* ── Page Loader ──────────────────────────────────────────── */
  function initLoader() {
    if (!loader) return;
    function hideLoader() {
      loader.classList.add('hidden');
    }
    window.addEventListener('load', hideLoader);
    // Hide when restored from back/forward cache — 'load' may not re-fire.
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) hideLoader();
    });
  }

  /* ── Navbar Scroll Behavior ───────────────────────────────── */
  function initNavbar() {
    if (!navbar) return;

    function updateNavbar() {
      const scrollY = window.scrollY;
      if (scrollY > 60) {
        navbar.classList.add('navbar--scrolled');
      } else {
        navbar.classList.remove('navbar--scrolled');
      }
      lastScrollY = scrollY;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    }, { passive: true });

    // Mark active link
    const path = location.pathname.split('/').pop() || 'index.html';
    const currentPage = path.split('?')[0].split('#')[0];
    document.querySelectorAll('.navbar__link, .navbar__mobile-link').forEach(link => {
      const rawHref = link.getAttribute('href') || '';
      const href = rawHref.split('?')[0].split('#')[0];
      const isMatch = (href === currentPage) ||
                      ((currentPage === '' || currentPage === '/') && href === 'index.html') ||
                      (currentPage.indexOf('blog-details') !== -1 && href === 'blog.html');
      if (isMatch) {
        link.classList.add('active');
      }
    });
  }

  /* ── Hamburger / Mobile Nav ───────────────────────────────── */
  function initMobileNav() {
    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open', isOpen);
      body.classList.toggle('no-scroll', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        body.classList.remove('no-scroll');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && !mobileNav.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        body.classList.remove('no-scroll');
      }
    });
  }

  /* ── Dark / Light Mode ────────────────────────────────────── */
  function initTheme() {
    const stored = localStorage.getItem('lmp-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = stored || (prefersDark ? 'dark' : 'light');
    html.setAttribute('data-theme', theme);

    if (!themeBtn) return;

    themeBtn.addEventListener('click', () => {
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('lmp-theme', next);
      themeBtn.setAttribute('aria-label', `Switch to ${current} mode`);
    });
  }

  /* ── RTL / LTR Toggle ─────────────────────────────────────── */
  function initRTL() {
    const stored = localStorage.getItem('lmp-dir') || 'ltr';
    html.setAttribute('dir', stored);
    if (rtlBtn) rtlBtn.setAttribute('data-state', stored);

    if (!rtlBtn) return;

    rtlBtn.addEventListener('click', () => {
      const current = html.getAttribute('dir');
      const next = current === 'rtl' ? 'ltr' : 'rtl';
      html.setAttribute('dir', next);
      localStorage.setItem('lmp-dir', next);
      rtlBtn.setAttribute('data-state', next);
      rtlBtn.textContent = next === 'rtl' ? 'LTR' : 'RTL';
    });

    // Set initial label
    rtlBtn.textContent = stored === 'rtl' ? 'LTR' : 'RTL';
  }

  /* ── Scroll Progress Bar ──────────────────────────────────── */
  function initScrollProgress() {
    if (!progress) return;

    window.addEventListener('scroll', () => {
      const scrollTop    = window.scrollY;
      const docHeight    = document.body.scrollHeight - window.innerHeight;
      const scrolled     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progress.style.width = scrolled + '%';
    }, { passive: true });
  }

  /* ── Back To Top ──────────────────────────────────────────── */
  function initBackToTop() {
    if (!bttBtn) return;

    window.addEventListener('scroll', () => {
      bttBtn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    bttBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Page Transitions ─────────────────────────────────────── */
  function initPageTransitions() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') ||
          href.startsWith('tel:') || href.startsWith('http') ||
          link.getAttribute('target') === '_blank') return;

      e.preventDefault();
      body.style.opacity = '0';
      body.style.transition = 'opacity 0.3s ease';
      setTimeout(() => { window.location.href = href; }, 300);
    });

    // Keep content visible by default; only fade out during local navigation.
    body.classList.add('page-loaded');
    body.style.opacity = '1';
    body.style.transition = 'opacity 0.3s ease';

    // When restored from back/forward cache, reset any inline opacity/transition
    // left behind by the fade-out above (bfcache preserves inline styles).
    window.addEventListener('pageshow', () => {
      body.style.opacity = '1';
      body.style.transition = 'none';
      if (loader) loader.classList.add('hidden');
    });
  }

  /* ── Toast Notification ───────────────────────────────────── */
  function showToast(message, type = 'success', duration = 3500) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }

  /* ── Expose Globally ──────────────────────────────────────── */
  window.LMP = window.LMP || {};
  window.LMP.showToast = showToast;

  /* ── Init ─────────────────────────────────────────────────── */
  function init() {
    initLoader();
    initTheme();
    initRTL();
    initNavbar();
    initMobileNav();
    initScrollProgress();
    initBackToTop();
    initPageTransitions();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
