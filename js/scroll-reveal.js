'use strict';

/* ============================================================
   SCROLL-REVEAL.JS — IntersectionObserver-based Reveal
   ============================================================ */

const ScrollReveal = (() => {

  function init() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    // Respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(el => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    });

    elements.forEach(el => observer.observe(el));
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', ScrollReveal.init);
