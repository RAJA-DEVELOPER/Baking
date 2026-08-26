'use strict';

/* ============================================================
   FORM.JS — Form Validation, Newsletter & Enrollment Forms
   ============================================================ */

const FormHandler = (() => {

  /* ── Validators ───────────────────────────────────────────── */
  const rules = {
    required: (val) => val.trim() !== '',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
    phone: (val) => /^[\+]?[\d\s\-\(\)]{7,15}$/.test(val.trim()),
    minLength: (val, n) => val.trim().length >= n,
  };

  const messages = {
    required:  'This field is required.',
    email:     'Please enter a valid email address.',
    phone:     'Please enter a valid phone number.',
    minLength: (n) => `Please enter at least ${n} characters.`,
  };

  function showError(input, msg) {
    input.classList.add('error');
    const group = input.closest('.form-group');
    let errEl = group?.querySelector('.form-error-msg');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'form-error-msg';
      group?.appendChild(errEl);
    }
    errEl.textContent = msg;
    errEl.classList.add('visible');
  }

  function clearError(input) {
    input.classList.remove('error');
    const group = input.closest('.form-group');
    const errEl = group?.querySelector('.form-error-msg');
    if (errEl) errEl.classList.remove('visible');
  }

  function validateField(input) {
    const type    = input.getAttribute('type') || 'text';
    const reqd    = input.hasAttribute('required');
    const minLen  = parseInt(input.getAttribute('minlength') || '0');
    const val     = input.value;

    if (reqd && !rules.required(val)) {
      showError(input, messages.required);
      return false;
    }

    if (val && type === 'email' && !rules.email(val)) {
      showError(input, messages.email);
      return false;
    }

    if (val && type === 'tel' && !rules.phone(val)) {
      showError(input, messages.phone);
      return false;
    }

    if (val && minLen && !rules.minLength(val, minLen)) {
      showError(input, messages.minLength(minLen));
      return false;
    }

    clearError(input);
    return true;
  }

  function validateForm(form) {
    const fields = form.querySelectorAll('input, textarea, select');
    let valid = true;
    fields.forEach(field => {
      if (!validateField(field)) valid = false;
    });
    return valid;
  }

  /* ── Live Validation ──────────────────────────────────────── */
  function bindLiveValidation(form) {
    form.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateField(field);
      });
    });
  }

  /* ── Submit Handler ───────────────────────────────────────── */
  function handleSubmit(form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!validateForm(form)) {
        const firstError = form.querySelector('.error');
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError?.focus();
        return;
      }

      // Simulate async submission
      const btn = form.querySelector('[type="submit"]');
      const originalText = btn?.textContent;
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending…';
      }

      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalText;
        }
        form.reset();

        const successMsg = form.getAttribute('data-success') ||
          '✓ Your message has been sent. We\'ll be in touch soon!';
        window.LMP?.showToast(successMsg, 'success');
      }, 1600);
    });
  }

  /* ── Newsletter Inline Form ───────────────────────────────── */
  function initNewsletter() {
    document.querySelectorAll('.newsletter-form').forEach(form => {
      bindLiveValidation(form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        if (!emailInput || !validateField(emailInput)) return;

        const btn = form.querySelector('button');
        const orig = btn?.textContent;
        if (btn) { btn.disabled = true; btn.textContent = '…'; }

        setTimeout(() => {
          if (btn) { btn.disabled = false; btn.textContent = orig; }
          form.reset();
          window.LMP?.showToast('✓ You\'re subscribed! Welcome to La Maison.', 'success');
        }, 1400);
      });
    });
  }

  function init() {
    document.querySelectorAll('form[data-validate]').forEach(form => {
      bindLiveValidation(form);
      handleSubmit(form);
    });
    initNewsletter();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', FormHandler.init);
