'use strict';

/* ============================================================
   COUNTER.JS — Animated Stat Counters + Countdown Timer
   ============================================================ */

const Counter = (() => {

  /* ── Stat Counters ────────────────────────────────────────── */
  function animateCount(el) {
    const target   = parseFloat(el.getAttribute('data-count'));
    const suffix   = el.getAttribute('data-suffix') || '';
    const prefix   = el.getAttribute('data-prefix') || '';
    const decimals = el.getAttribute('data-decimals') || 0;
    const duration = 2000;
    const step     = 16;
    const increment = target / (duration / step);
    let current    = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
        el.classList.add('counter-animate');
        setTimeout(() => el.classList.remove('counter-animate'), 300);
      }
      el.textContent = prefix + current.toFixed(decimals) + suffix;
    }, step);
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  /* ── Countdown Timer ──────────────────────────────────────── */
  function initCountdown() {
    const countdownEl = document.getElementById('countdown');
    if (!countdownEl) return;

    const targetDate = new Date(countdownEl.getAttribute('data-target'));

    function update() {
      const now  = new Date();
      const diff = targetDate - now;

      if (diff <= 0) {
        countdownEl.innerHTML = '<p class="countdown__label">We\'re live!</p>';
        return;
      }

      const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours   = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      const pad = n => String(n).padStart(2, '0');

      countdownEl.innerHTML = `
        <div class="countdown__unit">
          <span class="countdown__num">${pad(days)}</span>
          <span class="countdown__label">Days</span>
        </div>
        <span class="countdown__sep">:</span>
        <div class="countdown__unit">
          <span class="countdown__num">${pad(hours)}</span>
          <span class="countdown__label">Hours</span>
        </div>
        <span class="countdown__sep">:</span>
        <div class="countdown__unit">
          <span class="countdown__num">${pad(minutes)}</span>
          <span class="countdown__label">Minutes</span>
        </div>
        <span class="countdown__sep">:</span>
        <div class="countdown__unit">
          <span class="countdown__num">${pad(seconds)}</span>
          <span class="countdown__label">Seconds</span>
        </div>
      `;
    }

    update();
    setInterval(update, 1000);
  }

  /* ── Progress Bars ────────────────────────────────────────── */
  function initProgressBars() {
    const bars = document.querySelectorAll('.progress-bar__fill[data-width]');
    if (!bars.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const width = entry.target.getAttribute('data-width');
          entry.target.style.width = width + '%';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    bars.forEach(bar => {
      bar.style.width = '0%';
      observer.observe(bar);
    });
  }

  function init() {
    initCounters();
    initCountdown();
    initProgressBars();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Counter.init);
