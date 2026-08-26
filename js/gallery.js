'use strict';

/* ============================================================
   GALLERY.JS — Filterable Gallery with Lightbox
   ============================================================ */

const Gallery = (() => {

  let images   = [];
  let current  = 0;
  let lightbox = null;
  let lbImg    = null;

  function openLightbox(index) {
    if (!lightbox || !images.length) return;
    current = index;
    lbImg.src = images[current];
    lbImg.alt = `Gallery image ${current + 1}`;
    lightbox.classList.add('open');
    document.body.classList.add('no-scroll');
    lbImg.style.opacity = '0';
    setTimeout(() => { lbImg.style.opacity = '1'; lbImg.style.transition = 'opacity 0.3s'; }, 10);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function navigate(dir) {
    current = (current + dir + images.length) % images.length;
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = images[current];
      lbImg.style.opacity = '1';
    }, 200);
  }

  function init() {
    // Collect gallery items
    const items = document.querySelectorAll('.gallery-item');
    images = Array.from(items).map(item => item.querySelector('img')?.src).filter(Boolean);

    // Create lightbox
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <button class="lightbox__close" aria-label="Close lightbox">✕</button>
      <button class="lightbox__nav lightbox__prev" aria-label="Previous image">‹</button>
      <img class="lightbox__img" src="" alt="" style="transition: opacity 0.3s;">
      <button class="lightbox__nav lightbox__next" aria-label="Next image">›</button>
    `;
    document.body.appendChild(lightbox);
    lbImg = lightbox.querySelector('.lightbox__img');

    // Item click
    items.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(i));
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openLightbox(i);
      });
    });

    // Controls
    lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox__prev').addEventListener('click', () => navigate(-1));
    lightbox.querySelector('.lightbox__next').addEventListener('click', () => navigate(1));

    // Background click
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Keyboard nav
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')      closeLightbox();
      if (e.key === 'ArrowRight')  navigate(1);
      if (e.key === 'ArrowLeft')   navigate(-1);
    });
  }

  /* ── Tag Filter ───────────────────────────────────────────── */
  function initFilter() {
    const filterBtns = document.querySelectorAll('.tag-btn[data-filter]');
    const filterItems = document.querySelectorAll('[data-category]');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        filterItems.forEach(item => {
          const cat = item.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            item.style.display = '';
            setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 10);
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95)';
            setTimeout(() => { item.style.display = 'none'; }, 300);
          }
        });
      });
    });
  }

  function initAll() {
    init();
    initFilter();
  }

  return { init: initAll };
})();

document.addEventListener('DOMContentLoaded', Gallery.init);
