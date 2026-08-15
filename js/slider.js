'use strict';

/* ============================================================
   SLIDER.JS — Hero Slider with Ken Burns & Cinematic Transitions
   ============================================================ */

const HeroSlider = (() => {

  function init(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const slides     = container.querySelectorAll('.slider__slide');
    const dots       = container.querySelectorAll('.slider__dot');
    const prevBtn    = container.querySelector('.slider__arrow--prev');
    const nextBtn    = container.querySelector('.slider__arrow--next');
    const countEl    = container.querySelector('.slider__count');
    const total      = slides.length;
    let current      = 0;
    let autoTimer    = null;
    let isAnimating  = false;

    if (!total) return;

    function goTo(index) {
      if (isAnimating || index === current) return;
      isAnimating = true;

      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');

      current = (index + total) % total;

      slides[current].classList.add('active');
      dots[current]?.classList.add('active');

      if (countEl) {
        countEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }

      setTimeout(() => { isAnimating = false; }, 1300);
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAuto() {
      autoTimer = setInterval(next, 6000);
    }

    function stopAuto() {
      clearInterval(autoTimer);
    }

    function resetAuto() {
      stopAuto();
      startAuto();
    }

    // Events
    if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    });

    // Touch / Swipe
    let touchStartX = 0;
    container.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 50) {
        delta < 0 ? next() : prev();
        resetAuto();
      }
    }, { passive: true });

    // Keyboard
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { next(); resetAuto(); }
      if (e.key === 'ArrowLeft')  { prev(); resetAuto(); }
    });

    // Pause on hover
    container.addEventListener('mouseenter', stopAuto);
    container.addEventListener('mouseleave', startAuto);

    // Init first slide
    slides[0].classList.add('active');
    dots[0]?.classList.add('active');
    if (countEl) countEl.textContent = `01 / ${String(total).padStart(2, '0')}`;

    startAuto();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  HeroSlider.init('hero-slider');
});
