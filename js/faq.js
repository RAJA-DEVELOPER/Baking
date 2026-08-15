'use strict';

/* ============================================================
   FAQ.JS — Accessible Accordion FAQ
   ============================================================ */

const FAQ = (() => {

  function init() {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    items.forEach((item, index) => {
      const btn    = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');

      if (!btn || !answer) return;

      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', `faq-answer-${index}`);
      answer.id = `faq-answer-${index}`;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Close all (accordion behavior)
        items.forEach(i => {
          i.classList.remove('open');
          i.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
        });

        // Open clicked if was closed
        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });

      // Keyboard support
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          btn.click();
        }
      });
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', FAQ.init);
