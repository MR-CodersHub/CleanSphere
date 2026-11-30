/* ============================================================
   CLEANSPHERE — MAIN JAVASCRIPT
   Vanilla ES6 | No frameworks | Interactive UI & State
   ============================================================ */

'use strict';

/** Shared viewport scroll-lock controller for overlays and drawers. */
const ScrollLock = (() => {
  let count = 0;
  let savedY = 0;

  function lock() {
    count += 1;
    if (count > 1) return;
    savedY = window.scrollY || window.pageYOffset || 0;
    const gap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.documentElement.style.setProperty('--scroll-lock-top', `-${savedY}px`);
    document.documentElement.style.setProperty('--scroll-lock-gap', `${gap}px`);
    document.documentElement.classList.add('is-scroll-locked');
  }

  function unlock() {
    if (count === 0) return;
    count -= 1;
    if (count > 0) return;
    document.documentElement.classList.remove('is-scroll-locked');
    document.documentElement.style.removeProperty('--scroll-lock-top');
    document.documentElement.style.removeProperty('--scroll-lock-gap');
    window.scrollTo({ top: savedY, behavior: 'instant' });
  }

  function isLocked() {
    return count > 0;
  }

  return { lock, unlock, isLocked };
})();

// ═══════════════════════════════════════════════
// 1. THEME & DIRECTION (Dark/Light + RTL/LTR)
// ═══════════════════════════════════════════════

const ThemeManager = (() => {
  const THEME_KEY = 'cs-theme';
  const DIR_KEY = 'cs-dir';

  let currentTheme = localStorage.getItem(THEME_KEY) || 'light';
  let currentDir = localStorage.getItem(DIR_KEY) || 'ltr';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    currentTheme = theme;
    localStorage.setItem(THEME_KEY, theme);
    updateThemeButtons();
  }

  function applyDir(dir) {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', dir === 'rtl' ? 'ar' : 'en');
    currentDir = dir;
    localStorage.setItem(DIR_KEY, dir);
    updateDirButtons();
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
  }

  function toggleDir() {
    applyDir(currentDir === 'ltr' ? 'rtl' : 'ltr');
  }

  function updateThemeButtons() {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const icon = btn.querySelector('[data-theme-icon]');
      btn.setAttribute('aria-pressed', String(currentTheme === 'dark'));
      if (icon) {
        icon.innerHTML = currentTheme === 'dark'
          ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      }
    });
  }

  function updateDirButtons() {
    document.querySelectorAll('[data-dir-toggle]').forEach(btn => {
      btn.textContent = currentDir === 'ltr' ? 'RTL' : 'LTR';
      btn.setAttribute('aria-pressed', String(currentDir === 'rtl'));
    });
  }

  function init() {
    applyTheme(currentTheme);
    applyDir(currentDir);

    document.addEventListener('click', e => {
      if (e.target.closest('[data-theme-toggle]')) toggleTheme();
      if (e.target.closest('[data-dir-toggle]')) toggleDir();
    });
  }

  return { init, applyTheme, applyDir, toggleTheme, toggleDir };
})();

// ═══════════════════════════════════════════════
// 2. NAVBAR
// ═══════════════════════════════════════════════

const Navbar = (() => {
  function init() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;

    const handleScroll = () => {
      if (ScrollLock.isLocked()) return;
      if (window.scrollY > 40) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const hamburger = document.querySelector('.nav-hamburger');
    const drawer = document.querySelector('.nav-drawer');
    const backdrop = document.querySelector('.nav-drawer-backdrop');
    const closeBtn = document.querySelector('.nav-drawer-close');
    let isDrawerOpen = false;

    function openDrawer() {
      if (isDrawerOpen) return;
      isDrawerOpen = true;
      if (drawer) drawer.scrollTop = 0;
      hamburger?.classList.add('open');
      hamburger?.setAttribute('aria-expanded', 'true');
      drawer?.classList.add('open');
      backdrop?.classList.add('open');
      ScrollLock.lock();
    }

    function closeDrawer() {
      if (!isDrawerOpen) return;
      isDrawerOpen = false;
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
      drawer?.classList.remove('open');
      backdrop?.classList.remove('open');
      ScrollLock.unlock();
    }

    hamburger?.addEventListener('click', () => (isDrawerOpen ? closeDrawer() : openDrawer()));
    closeBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('wheel', e => e.preventDefault(), { passive: false });
    backdrop?.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

    drawer?.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeDrawer);
    });

    document.querySelectorAll('.nav-drawer-link[data-sub]').forEach(link => {
      const toggleSub = () => {
        const targetId = link.dataset.sub;
        const sub = document.getElementById(targetId);
        const isOpen = sub?.classList.contains('open');
        document.querySelectorAll('.nav-drawer-sub').forEach(s => s.classList.remove('open'));
        document.querySelectorAll('.nav-drawer-link[data-sub]').forEach(l => l.setAttribute('aria-expanded', 'false'));
        if (!isOpen && sub) {
          sub.classList.add('open');
          link.setAttribute('aria-expanded', 'true');
        }
      };
      link.addEventListener('click', toggleSub);
      link.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleSub();
        }
      });
    });

    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link, .nav-drawer-link').forEach(link => {
      const href = link.getAttribute('href') || '';
      const hrefFile = href.split('#')[0];
      const hrefName = hrefFile.split('/').pop();
      if (!hrefName) return;

      const isHome = (currentFile === 'index.html' || currentFile === '') && hrefName === 'index.html';
      const isExact = hrefName === currentFile && !href.includes('#');
      const isServiceMatch = currentFile === 'service-details.html' && hrefName === 'services.html';
      const isBlogMatch = currentFile === 'blog-details.html' && hrefName === 'blog.html';
      const isHome2Industries = currentFile === 'home2.html' && hrefName === 'home2.html' && href.endsWith('#industries');

      if (isHome || isExact || isServiceMatch || isBlogMatch || isHome2Industries) {
        link.classList.add('active');
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 3. SCROLL REVEAL
// ═══════════════════════════════════════════════

const ScrollReveal = (() => {
  function init() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    elements.forEach(el => observer.observe(el));
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 4. BACK TO TOP
// ═══════════════════════════════════════════════

const BackToTop = (() => {
  function init() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 450);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 5. TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════

const Toast = (() => {
  function show({ type = 'info', title = '', message = '', duration = 5000 }) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = {
      success: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
      error: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      info: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <div class="toast__icon">${icons[type] || icons.info}</div>
      <div class="toast__body">
        <div class="toast__title">${title}</div>
        ${message ? `<div class="toast__message">${message}</div>` : ''}
      </div>
      <button class="toast__close" aria-label="Close notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));

    const timer = setTimeout(() => removeToast(toast), duration);
    toast.querySelector('.toast__close').addEventListener('click', () => {
      clearTimeout(timer);
      removeToast(toast);
    });
  }

  function removeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }

  return { show };
})();

// ═══════════════════════════════════════════════
// 6. ACCORDION
// ═══════════════════════════════════════════════

const Accordion = (() => {
  function init() {
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const content = trigger.nextElementSibling;

        const group = trigger.closest('[data-accordion-group]');
        if (group) {
          group.querySelectorAll('.accordion-trigger').forEach(t => {
            t.setAttribute('aria-expanded', 'false');
            t.nextElementSibling?.classList.remove('is-open');
          });
        }

        if (!expanded) {
          trigger.setAttribute('aria-expanded', 'true');
          content?.classList.add('is-open');
        }
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 7. FORM VALIDATION (Honest Frontend Demo States)
// ═══════════════════════════════════════════════

const FormValidator = (() => {
  const rules = {
    required: (val) => val.trim() !== '' || 'This field is required.',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Please enter a valid email address.',
    phone: (val) => val.trim() === '' || /^[+\d\s\-()]{7,20}$/.test(val.trim()) || 'Please enter a valid phone number.',
    minlen: (val, len) => val.trim().length >= +len || `Minimum ${len} characters required.`,
    password: (val) => val.length >= 8 || 'Password must be at least 8 characters.',
    match: (val, field) => {
      const other = document.getElementById(field);
      return !other || val === other.value || 'Passwords do not match.';
    }
  };

  function validate(input) {
    const ruleStr = input.dataset.validate || '';
    if (!ruleStr) return true;

    const ruleList = ruleStr.split('|');
    let error = null;

    for (const rule of ruleList) {
      const [name, param] = rule.split(':');
      const fn = rules[name];
      if (!fn) continue;
      const result = fn(input.value, param);
      if (result !== true) { error = result; break; }
    }

    const group = input.closest('.form-group');
    const errorEl = group?.querySelector('.form-error');

    if (error) {
      input.classList.add('error');
      input.classList.remove('success');
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) { errorEl.textContent = error; errorEl.style.display = 'block'; }
      return false;
    } else {
      input.classList.remove('error');
      input.classList.add('success');
      input.setAttribute('aria-invalid', 'false');
      if (errorEl) errorEl.style.display = 'none';
      return true;
    }
  }

  function initForm(form) {
    if (!form) return;

    const inputs = form.querySelectorAll('[data-validate]');
    const feedbackBanner = form.querySelector('.form-feedback-banner');

    inputs.forEach(input => {
      input.addEventListener('blur', () => validate(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('error')) validate(input);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      inputs.forEach(input => {
        if (!validate(input)) valid = false;
      });

      const requiredCheck = form.querySelector('input[type="checkbox"][data-required-check]');
      if (requiredCheck && !requiredCheck.checked) {
        valid = false;
        Toast.show({
          type: 'error',
          title: 'Agreement Required',
          message: 'Please accept the Terms of Service and Privacy Policy to continue.'
        });
      }

      if (valid) {
        const mode = form.dataset.demoMode || 'enquiry';
        const messages = {
          quote: {
            title: 'Quotation Request Received',
            body: 'Thank you for contacting CleanSphere. Our team has received your enquiry and will contact you soon with a tailored proposal.'
          },
          visit: {
            title: 'Site Visit Request Received',
            body: 'Thank you! We have received your facility walkthrough request and our team will contact you soon to confirm the schedule.'
          },
          login: {
            title: 'Sign-In Successful',
            body: 'Welcome back to CleanSphere. We will direct you to your requested facility services shortly.'
          },
          register: {
            title: 'Account Request Submitted',
            body: 'Thank you for registering with CleanSphere. Our team will verify your details and contact you soon.'
          },
          enquiry: {
            title: 'Message Sent',
            body: 'Thank you for contacting CleanSphere. A member of our team will contact you soon.'
          }
        };

        const info = messages[mode] || messages.enquiry;

        if (feedbackBanner) {
          feedbackBanner.className = 'form-feedback-banner form-feedback-banner--success is-visible';
          feedbackBanner.innerHTML = `<strong>${info.title}:</strong> ${info.body}`;
        }

        Toast.show({
          type: 'success',
          title: info.title,
          message: info.body
        });

        form.reset();
        inputs.forEach(i => i.classList.remove('success', 'error'));
      } else {
        if (feedbackBanner) {
          feedbackBanner.className = 'form-feedback-banner form-feedback-banner--error is-visible';
          feedbackBanner.innerHTML = '<strong>Please Review Highlighted Fields:</strong> Some required fields are incomplete or contain invalid information.';
        }

        Toast.show({
          type: 'error',
          title: 'Validation Error',
          message: 'Please complete all required fields accurately.'
        });

        const firstError = form.querySelector('.error');
        firstError?.focus();
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  function init() {
    document.querySelectorAll('form[data-validate-form]').forEach(initForm);
  }

  return { init, validate, initForm };
})();

// ═══════════════════════════════════════════════
// 8. ENQUIRY TYPE SWITCHER (Contact Page)
// ═══════════════════════════════════════════════

const EnquirySwitcher = (() => {
  function init() {
    const selector = document.querySelector('.enquiry-selector');
    const panels = document.querySelectorAll('[data-enquiry-panel]');
    if (!selector || !panels.length) return;

    const btns = selector.querySelectorAll('[data-enquiry]');

    function activate(type, shouldScroll = false) {
      btns.forEach(b => {
        const match = b.dataset.enquiry === type;
        b.classList.toggle('active', match);
        b.setAttribute('aria-pressed', String(match));
      });

      panels.forEach(panel => {
        const isMatch = panel.dataset.enquiryPanel === type;
        const wrapper = panel.querySelector('.enquiry-panel-wrapper') || panel;
        wrapper.classList.toggle('is-active', isMatch);
        wrapper.classList.toggle('is-collapsed', !isMatch);
        panel.setAttribute('data-expanded', String(isMatch));
      });

      if (shouldScroll) {
        const targetPanel = document.querySelector(`[data-enquiry-panel="${type}"]`);
        if (targetPanel) {
          const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
          const top = targetPanel.getBoundingClientRect().top + window.scrollY - navH - 20;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    }

    btns.forEach(btn => {
      btn.addEventListener('click', () => activate(btn.dataset.enquiry, true));
    });

    document.querySelectorAll('[data-expand-enquiry]').forEach(btn => {
      btn.addEventListener('click', () => activate(btn.dataset.expandEnquiry, false));
    });

    const hash = window.location.hash.replace('#', '');
    if (hash === 'visit') {
      activate('visit', false);
    } else {
      activate('quote', false);
    }

    window.addEventListener('hashchange', () => {
      const newHash = window.location.hash.replace('#', '');
      if (newHash === 'visit' || newHash === 'quote') {
        activate(newHash, true);
      }
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 9. AUTH TABS (Login/Register)
// ═══════════════════════════════════════════════

const AuthTabs = (() => {
  function init() {
    const tabs = document.querySelectorAll('.auth-tab');
    const panels = document.querySelectorAll('.auth-panel');
    if (!tabs.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        panels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        document.querySelector(`.auth-panel[data-panel="${target}"]`)?.classList.add('active');
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 10. PASSWORD VISIBILITY TOGGLE
// ═══════════════════════════════════════════════

const PasswordToggle = (() => {
  const eyeOpen = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
  const eyeClosed = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

  function init() {
    document.querySelectorAll('.password-toggle').forEach(btn => {
      btn.innerHTML = eyeOpen;
      btn.addEventListener('click', () => {
        const input = btn.closest('.password-field')?.querySelector('input');
        if (!input) return;

        const isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        btn.innerHTML = isText ? eyeOpen : eyeClosed;
        btn.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 11. LIGHTBOX
// ═══════════════════════════════════════════════

const Lightbox = (() => {
  let overlay, img;

  function create() {
    overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image preview');
    overlay.innerHTML = `
      <button class="lightbox-close" aria-label="Close lightbox">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <img class="lightbox-img" src="" alt="" />
    `;
    document.body.appendChild(overlay);

    img = overlay.querySelector('.lightbox-img');
    overlay.querySelector('.lightbox-close').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  function open(src, alt = '') {
    if (!overlay) create();
    img.src = src;
    img.alt = alt;
    const wasOpen = overlay.classList.contains('active');
    overlay.classList.add('active');
    if (!wasOpen) ScrollLock.lock();
  }

  function close() {
    if (!overlay?.classList.contains('active')) return;
    overlay.classList.remove('active');
    ScrollLock.unlock();
  }

  function init() {
    document.querySelectorAll('[data-lightbox]').forEach(el => {
      el.style.cursor = 'zoom-in';
      el.addEventListener('click', () => {
        const src = el.dataset.lightbox || el.getAttribute('src') || el.querySelector('img')?.src;
        const alt = el.dataset.lightboxAlt || el.getAttribute('alt') || '';
        if (src) open(src, alt);
      });
    });
  }

  return { init, open, close };
})();

// ═══════════════════════════════════════════════
// 12. FOOTER NEWSLETTER & COMING SOON NOTIFY
// ═══════════════════════════════════════════════

const Newsletter = (() => {
  function init() {
    document.querySelectorAll('.footer-newsletter-form, [data-notify-form]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const val = input?.value.trim() || '';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!val || !emailRegex.test(val)) {
          Toast.show({
            type: 'error',
            title: 'Valid Email Required',
            message: 'Please enter a valid business or personal email address.'
          });
          input?.focus();
          return;
        }

        const isNotify = form.hasAttribute('data-notify-form');
        Toast.show({
          type: 'success',
          title: isNotify ? 'Notification Request Received' : 'Thank You for Subscribing',
          message: isNotify
            ? 'Thank you — we will notify you soon when CleanSphere maintenance updates are complete.'
            : 'Thank you for subscribing to CleanSphere Insights — we will stay in touch with you soon.'
        });
        input.value = '';
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 13. SMOOTH SCROLL FOR ANCHOR LINKS
// ═══════════════════════════════════════════════

const SmoothScroll = (() => {
  function init() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) return;
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
          const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 14. COMING SOON COUNTDOWN
// ═══════════════════════════════════════════════

const Countdown = (() => {
  function init() {
    const el = document.getElementById('countdown');
    if (!el) return;

    const target = new Date();
    target.setDate(target.getDate() + 14);

    function update() {
      const now = new Date();
      const diff = target - now;
      if (diff <= 0) {
        el.textContent = 'Scheduled window complete';
        return;
      }

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pad = n => String(n).padStart(2, '0');

      el.innerHTML = `
        <span class="cd-block"><span class="cd-num">${pad(d)}</span><span class="cd-label">Days</span></span>
        <span class="cd-sep" aria-hidden="true">:</span>
        <span class="cd-block"><span class="cd-num">${pad(h)}</span><span class="cd-label">Hours</span></span>
        <span class="cd-sep" aria-hidden="true">:</span>
        <span class="cd-block"><span class="cd-num">${pad(m)}</span><span class="cd-label">Mins</span></span>
        <span class="cd-sep" aria-hidden="true">:</span>
        <span class="cd-block"><span class="cd-num">${pad(s)}</span><span class="cd-label">Secs</span></span>
      `;
    }

    update();
    setInterval(update, 1000);
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 15. BLOG CATEGORY FILTER
// ═══════════════════════════════════════════════

const BlogFilter = (() => {
  function init() {
    const filterBtns = document.querySelectorAll('[data-blog-filter]');
    const cards = document.querySelectorAll('[data-blog-category]');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.blogFilter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        cards.forEach(card => {
          const match = filter === 'all' || card.dataset.blogCategory === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 16. DYNAMIC SERVICE DETAILS LOADER
// ═══════════════════════════════════════════════

const assetPrefix = window.location.pathname.replace(/\\/g, '/').includes('/pages/') ? '../' : '';

const ServiceDetailsController = (() => {
  const catalog = {
    office: {
      badge: 'Office Cleaning',
      title: 'Professional Office Cleaning Services',
      subtitle: 'Routine daily and scheduled workplace care designed to keep offices, meeting rooms, and shared workstations fresh, organized, and hygienic.',
      heroImg: `${assetPrefix}images/hero-office-cleaning.jpg`,
      overviewImg: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=80',
      overviewTitle: 'Structured Care for Productive Workplaces',
      overviewP1: 'A consistently clean office directly supports employee comfort, workplace hygiene, and the impression your business creates for visiting clients. CleanSphere builds routine office cleaning programs tailored to your building layout, team size, and working hours.',
      overviewP2: 'Whether your workplace requires daily after-hours upkeep or scheduled weekly maintenance, our teams follow clear area checklists and communicate directly with your facility coordinator.',
      scope: [
        'Workstation & desk surface wiping',
        'Reception & lobby area presentation',
        'Meeting room & boardroom reset',
        'Floor vacuuming, sweeping & damp mopping',
        'Washroom cleaning & consumable restocking',
        'Staff pantry & breakroom sanitation',
        'High-touch surface care (handles & switches)',
        'Glass partition & entry door detailing',
        'Waste & recycling bin emptying and lining',
        'Common corridor & staircase upkeep'
      ],
      facilities: [
        'Corporate Headquarters',
        'Business Centres',
        'Co-working Spaces',
        'Multi-tenant Office Floors',
        'Client Reception Suites',
        'Administrative & Studio Offices'
      ]
    },
    commercial: {
      badge: 'Commercial Cleaning',
      title: 'Commercial & Hospitality Cleaning',
      subtitle: 'Presentable, customer-ready cleaning routines for retail showrooms, dining venues, hospitality properties, and commercial buildings.',
      heroImg: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1400&q=80',
      overviewImg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80',
      overviewTitle: 'Front-of-House Standards That Protect Your Brand',
      overviewP1: 'Customer-facing spaces experience continuous foot traffic throughout the day. CleanSphere supports commercial properties with structured opening, daytime, and closing cleaning routines that keep floors, display areas, and guest facilities spotless.',
      overviewP2: 'Our schedules are designed around trading hours and guest patterns so cleaning remains thorough without interrupting your customer experience.',
      scope: [
        'Showroom & retail floor care',
        'Display shelf & counter dusting',
        'Entrance glass & storefront cleaning',
        'Guest washroom hygiene & upkeep',
        'Lobby & seating area maintenance',
        'Dining area surface & floor cleaning',
        'Back-of-house corridor upkeep',
        'Waste collection & disposal staging'
      ],
      facilities: [
        'Retail Stores & Boutiques',
        'Shopping Centres',
        'Hotels & Hospitality Venues',
        'Restaurants & Cafes',
        'Showrooms & Galleries',
        'Commercial Lobbies'
      ]
    },
    industrial: {
      badge: 'Industrial Cleaning',
      title: 'Industrial & Warehouse Cleaning',
      subtitle: 'Site-assessed cleaning support for factories, warehouses, and production facilities adapted to operational schedules and safety conditions.',
      heroImg: `${assetPrefix}images/industrial-floor-care.jpg`,
      overviewImg: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=900&q=80',
      overviewTitle: 'Operational Discipline for Industrial Environments',
      overviewP1: 'Industrial facilities require cleaning teams who respect floor traffic lanes, shift schedules, and site-specific access rules. Every industrial cleaning program begins with an on-site assessment to establish clear boundaries, safety protocols, and scheduling windows.',
      overviewP2: 'All industrial engagements are subject to facility assessment and agreed site safety conditions; CleanSphere focuses on non-hazardous industrial upkeep, floor maintenance, and surrounding work areas.',
      scope: [
        'Warehouse aisle & concrete floor care',
        'Factory floor sweeping & scrubbing',
        'Equipment surrounding area cleaning',
        'Loading bay & dispatch zone upkeep',
        'Staff locker room & canteen cleaning',
        'Industrial washroom maintenance',
        'Storage rack lower-level dusting',
        'Facility administrative office care'
      ],
      facilities: [
        'Manufacturing Plants',
        'Warehouses & Distribution Hubs',
        'Logistics & Fulfilment Centres',
        'Production Facilities',
        'Packaging & Assembly Premises',
        'Commercial Storage Units'
      ]
    },
    housekeeping: {
      badge: 'Housekeeping Services',
      title: 'Professional Housekeeping & Upkeep',
      subtitle: 'Attentive daily housekeeping, washroom maintenance, and shared-space care that keep busy buildings comfortable and orderly.',
      heroImg: `${assetPrefix}images/housekeeping-lounge.jpg`,
      overviewImg: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=900&q=80',
      overviewTitle: 'Consistent Everyday Care for Shared Environments',
      overviewP1: 'High-occupancy properties benefit from dedicated housekeeping attention throughout the day. CleanSphere provides trained personnel to maintain washrooms, lounges, kitchens, and common corridors so spaces stay tidy between full cleaning shifts.',
      overviewP2: 'We coordinate closely with your reception or operations team to respond quickly to routine upkeep needs and scheduled hygiene checks.',
      scope: [
        'General daily housekeeping rounds',
        'Washroom sanitation & supply checks',
        'Common lounge & kitchen upkeep',
        'Conference & meeting room turnarounds',
        'Spill response & spot floor care',
        'Interior glass & touchpoint wiping',
        'Waste & recycling station tidying',
        'Amenity & shared facility upkeep'
      ],
      facilities: [
        'Corporate Campuses',
        'Hotels & Serviced Residences',
        'Educational Institutions',
        'Healthcare Waiting & Admin Areas',
        'Co-working Communities',
        'Multi-Tenant Commercial Buildings'
      ]
    },
    'deep-cleaning': {
      badge: 'Deep Cleaning',
      title: 'Intensive Facility Deep Cleaning',
      subtitle: 'Detailed top-to-bottom cleaning for workplaces, commercial interiors, and premises preparing for handovers, seasonal resets, or audits.',
      heroImg: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=1400&q=80',
      overviewImg: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=900&q=80',
      overviewTitle: 'Thorough Restoration Beyond Routine Upkeep',
      overviewP1: 'Even well-maintained buildings benefit from periodic deep cleaning to address corners, fixtures, vents, and high-traffic surfaces that accumulate buildup over time. CleanSphere plans deep cleans as standalone one-time projects or scheduled quarterly resets.',
      overviewP2: 'Prior to work starting, we review target zones and floor materials to ensure appropriate tools and cleaning agents are selected for every surface.',
      scope: [
        'Detailed floor edge, corner & skirting care',
        'Partition glass, frames & door track cleaning',
        'Washroom tile, grout & fixture descaling',
        'Pantry appliance exteriors & cabinetry',
        'Air vent & diffuser exterior dusting',
        'High-level fixture & ledge dusting',
        'Furniture upholstery & base detailing',
        'Post-refurbishment dust removal'
      ],
      facilities: [
        'Offices Preparing for Occupancy',
        'Retail & Hospitality Venues',
        'Educational Facilities (Term Breaks)',
        'Commercial Common Areas',
        'Industrial Admin & Support Zones',
        'Pre- & Post-Tenancy Premises'
      ]
    },
    maintenance: {
      badge: 'Customized Maintenance',
      title: 'Customized Facility Maintenance Plans',
      subtitle: 'Flexible multi-frequency cleaning programs combining daily routine upkeep, weekly floor care, and scheduled deep cleaning under one plan.',
      heroImg: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1400&q=80',
      overviewImg: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
      overviewTitle: 'One Coordinated Program Built Around Your Building',
      overviewP1: 'Large or multi-use properties rarely fit inside a single rigid schedule. CleanSphere builds customized maintenance programs that match cleaning intensity to how each zone is actually used — from busy reception lobbies to quieter storage wings.',
      overviewP2: 'Plans can combine daily, weekly, monthly, and periodic deep-cleaning tasks with regular quality reviews and flexible adjustments as your occupancy changes.',
      scope: [
        'Zone-by-zone cleaning schedule design',
        'Daily, weekly & monthly task blending',
        'Scheduled periodic deep-cleaning cycles',
        'Dedicated floor care maintenance',
        'Washroom & common area upkeep',
        'Flexible shift & after-hours coverage',
        'Periodic service quality reviews',
        'Single point of coordination'
      ],
      facilities: [
        'Multi-Floor Commercial Buildings',
        'Mixed-Use Office & Retail Sites',
        'Educational Campuses',
        'Hospitality & Business Complexes',
        'Warehousing + Office Facilities',
        'Growing Organizations'
      ]
    }
  };

  function render(key) {
    const data = catalog[key] || catalog.office;
    const activeKey = catalog[key] ? key : 'office';

    const el = id => document.getElementById(id);
    if (el('sd-badge')) el('sd-badge').textContent = data.badge;
    if (el('sd-breadcrumb-current')) el('sd-breadcrumb-current').textContent = data.badge;
    if (el('sd-title')) el('sd-title').textContent = data.title;
    if (el('sd-subtitle')) el('sd-subtitle').textContent = data.subtitle;
    if (el('sd-hero-img')) {
      el('sd-hero-img').src = data.heroImg;
      el('sd-hero-img').alt = data.title;
    }
    if (el('sd-overview-img')) {
      el('sd-overview-img').src = data.overviewImg;
      el('sd-overview-img').alt = data.overviewTitle;
      el('sd-overview-img').setAttribute('data-lightbox', data.overviewImg);
    }
    if (el('sd-overview-title')) el('sd-overview-title').textContent = data.overviewTitle;
    if (el('sd-overview-p1')) el('sd-overview-p1').textContent = data.overviewP1;
    if (el('sd-overview-p2')) el('sd-overview-p2').textContent = data.overviewP2;

    if (el('sd-scope-grid')) {
      el('sd-scope-grid').innerHTML = data.scope.map(item => `
        <div class="scope-item">
          <span class="scope-dot" aria-hidden="true"></span>
          <span class="scope-text">${item}</span>
        </div>
      `).join('');
    }

    if (el('sd-facilities-list')) {
      el('sd-facilities-list').innerHTML = data.facilities.map(fac => `
        <div class="facility-pill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-emerald)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          <span>${fac}</span>
        </div>
      `).join('');
    }

    document.title = `${data.title} – CleanSphere`;

    document.querySelectorAll('[data-service-select]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.serviceSelect === activeKey);
    });
  }

  function init() {
    if (!document.getElementById('sd-title')) return;
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('service') || 'office';
    render(initial);

    document.querySelectorAll('[data-service-select]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.serviceSelect;
        render(key);
        const url = new URL(window.location);
        url.searchParams.set('service', key);
        window.history.replaceState({}, '', url);
      });
    });
  }

  return { init, render };
})();

// ═══════════════════════════════════════════════
// 17. DYNAMIC BLOG DETAILS LOADER
// ═══════════════════════════════════════════════

const BlogDetailsController = (() => {
  const articles = {
    productivity: {
      category: 'Office Cleaning',
      badgeClass: 'badge--sage',
      readTime: '8 min read',
      title: 'Why Regular Office Cleaning Matters for Workplace Comfort and Focus',
      img: `${assetPrefix}images/blog-office-focus.jpg`,
      intro: 'A clean, orderly office does far more than create a tidy appearance at reception — it supports daily workplace hygiene, reduces distractions, and reflects the standards an organization holds for both staff and visitors.',
      leadP2: 'Across corporate offices, co-working suites, and business centres, consistency matters most. Sporadic cleanups quickly fall behind daily foot traffic, shared kitchen usage, and high-touch workstation wear.',
      sec1Heading: 'Building Consistency Across Every Zone of Your Facility',
      sec1P1: 'Every workplace contains distinct zones that age and accumulate dust at different speeds. Reception areas and client boardrooms set first impressions, while open workstations, pantries, and washrooms require reliable everyday hygiene routines.',
      bullets: [
        'Focus daily care on high-touch surfaces including door handles, meeting tables, desk zones, and breakroom counters.',
        'Keep shared washrooms and consumables checked at consistent intervals aligned with staff occupancy.',
        'Pair routine floor vacuuming and mopping with periodic deep cleaning for carpets, glass partitions, and vents.'
      ],
      quote: 'Consistent workplace cleaning is easiest to maintain when tasks are matched to how each zone of the office is actually used throughout the week.',
      sec2Heading: 'Planning Around Real Operational Schedules',
      sec2P1: 'A well-structured cleaning service should never disrupt staff productivity or client appointments. Before starting work, a site walkthrough clarifies access hours, key-holder routines, quiet periods, and priority rooms so cleaning teams operate seamlessly.',
      inlineImg: `${assetPrefix}images/hero-office-cleaning.jpg`,
      inlineAlt: 'Commercial cleaning professionals detailing office glass and conference tables',
      inlineCaption: 'CleanSphere crew sanitizing boardroom glass partitions and executive workstations.',
      sec3Heading: 'Reviewing Service Quality Over Time',
      sec3P1: 'Building usage evolves as teams grow, meeting calendars change, or seasonal foot traffic rises. Periodic walkthrough reviews with your cleaning provider allow schedules and task checklists to adapt smoothly without unnecessary overhead.',
      takeaways: [
        'Prioritize high-touch surfaces such as door handles, meeting tables, and shared appliances every service visit.',
        'Coordinate cleaning schedules around peak staff hours so work continues without disruption.',
        'Combine daily routine upkeep with scheduled periodic deep cleaning for carpets, glass, and vents.',
        'Establish a clear checklist between your facility coordinator and cleaning team.'
      ],
      related: ['workplace', 'shared-spaces', 'deep-vs-routine']
    },
    workplace: {
      category: 'Office Cleaning',
      badgeClass: 'badge--green',
      readTime: '6 min read',
      title: 'Creating a Cleaner, More Organized Workplace Environment',
      img: `${assetPrefix}images/blog-workplace-organized.jpg`,
      intro: 'Maintaining an inviting workplace requires practical routines that balance clear desk practices, accessible waste stations, and dependable professional cleaning support.',
      leadP2: 'When shared zones like kitchens, printer alcoves, and conference rooms stay orderly, teams transition smoothly between meetings and collaborative sessions.',
      sec1Heading: 'Structuring Daily Zone Resets and Waste Flow',
      sec1P1: 'Workspace clutter rarely comes from major messes — it accumulates through full bins near coffee stations, smeared glass doors, and unreset collaboration tables between team huddles.',
      bullets: [
        'Establish a daily end-of-day checklist covering open desk rows, monitor dust, and glass partition smudges.',
        'Position dual-stream waste and recycling receptacles at logical corridor hubs to prevent desk overflow.',
        'Treat reception seating, phone booths, and printer alcoves as mid-day priority reset zones.'
      ],
      quote: 'Clear workspace zones and predictable daily reset routines keep high-traffic offices looking crisp from Monday morning through Friday close.',
      sec2Heading: 'Preventing Bottlenecks in Open-Plan Workspaces',
      sec2P1: 'Clear communication between office coordinators and morning or evening cleaning crews keeps pantry supplies stocked before staff arrive and ensures equipment trolleys stay unobtrusive in lift lobbies.',
      inlineImg: `${assetPrefix}images/service-office.jpg`,
      inlineAlt: 'Office cleaning team buffing corridor tiles, wiping desks, and cleaning glass dividers',
      inlineCaption: 'Multi-zone office team buffing corridors, dusting glass dividers, and sanitizing shared desks.',
      sec3Heading: 'Preserving Finishes Between Deep Cleans',
      sec3P1: 'Using pH-neutral glass and laminate solutions prevents streaks on acoustic panels and architectural glass, extending intervals between heavier floor and upholstery restoration visits.',
      takeaways: [
        'Keep reception, glass entryways, and client meeting rooms on a daily inspection routine.',
        'Place clearly labelled waste and recycling stations in shared corridors and pantries.',
        'Review washroom supply restocking intervals against daily building occupancy.',
        'Schedule periodic glass and floor detailing to preserve finishes.'
      ],
      related: ['productivity', 'shared-spaces', 'choosing-service']
    },
    'commercial-planning': {
      category: 'Commercial Cleaning',
      badgeClass: 'badge--sage',
      readTime: '5 min read',
      title: 'Commercial Cleaning Planning: Building an Effective Service Schedule',
      img: `${assetPrefix}images/blog-commercial-planning.jpg`,
      intro: 'Retail spaces, showrooms, and customer-facing venues depend on spotless floors, clear display glass, and fresh washrooms before doors open each day.',
      leadP2: 'Planning a commercial schedule begins with mapping customer traffic paths, display surfaces, and peak operating windows so cleaning crews work efficiently ahead of or between rush periods.',
      sec1Heading: 'Mapping Customer Touchpoints from Entrance to Counter',
      sec1P1: 'Customer-facing venues are judged within seconds of entry. Threshold matting, storefront glass, display plinths, and fitting or consultation rooms absorb concentrated foot traffic throughout trading hours.',
      bullets: [
        'Schedule glass door polishing and threshold vacuuming prior to daily store or showroom opening.',
        'Assign rapid midday spot-checks for checkout counters, payment terminals, and customer washrooms.',
        'Separate overnight auto-scrubbing and bin haulage from quick daytime presentation touch-ups.'
      ],
      quote: 'An effective commercial cleaning plan treats entrances, floors, and customer washrooms as continuous brand touchpoints.',
      sec2Heading: 'Synchronizing Cleaning Shifts with Foot Traffic',
      sec2P1: 'Rather than running one rigid checklist year-round, structured commercial programs flex evening hours ahead of weekend rushes, seasonal campaigns, and promotional showroom events.',
      inlineImg: `${assetPrefix}images/service-commercial.jpg`,
      inlineAlt: 'Retail showroom crew auto-scrubbing marble floor and wiping storefront glass',
      inlineCaption: 'Opening-shift retail specialists auto-scrubbing display floors, entry glass, and service counters.',
      sec3Heading: 'Documenting Key Access and Handover Logs',
      sec3P1: 'Clear alarm-code procedures, restricted stockroom boundaries, and supervisor sign-off sheets give retail managers confidence that after-hours cleaning teams secure premises reliably every shift.',
      takeaways: [
        'Align cleaning shifts with store opening and closing times.',
        'Separate daily presentation tasks from weekly or monthly intensive floor care.',
        'Document site access, alarm procedures, and storage guidelines upfront.',
        'Update cleaning frequency seasonally when customer foot traffic increases.'
      ],
      related: ['choosing-service', 'shared-spaces', 'deep-vs-routine']
    },
    industrial: {
      category: 'Industrial Cleaning',
      badgeClass: 'badge--lime',
      readTime: '7 min read',
      title: 'Industrial Facility Cleaning: Key Considerations for Factories & Warehouses',
      img: `${assetPrefix}images/blog-industrial-facility.jpg`,
      intro: 'Factories, warehouses, and logistics hubs require structured cleaning programs built around operational safety, floor conditions, and active shift patterns.',
      leadP2: 'Unlike standard offices, industrial premises contain racking aisles, loading docks, and equipment surroundings that must always be assessed on-site before work begins.',
      sec1Heading: 'Controlling Floor Dust Along Forklift Lanes and Racking',
      sec1P1: 'Warehouse concrete slabs shed fine aggregate dust under constant pallet-jack and forklift traffic. Without scheduled mechanical scrubbing, airborne dust settles onto inventory packaging, floor markings, and lower racking.',
      bullets: [
        'Define clear aisle-access schedules for auto-scrubbers across active forklift lanes and marshaling bays.',
        'Remove dock plate grit, shrink-wrap scraps, and pallet debris before wet scrubbing commences.',
        'Maintain strict separation between plant-floor tools and canteen, locker, or administrative office kits.'
      ],
      quote: 'Every industrial cleaning plan should start with an on-site walkthrough to align cleaning scope with active safety zones and shift schedules.',
      sec2Heading: 'Coordinating Around Multi-Shift Operations and PPE Rules',
      sec2P1: 'Industrial cleaning succeeds when scheduled during quiet bay handovers or planned maintenance windows. High-visibility vests, hazard cones, and site safety inductions protect both warehouse operators and cleaning personnel.',
      inlineImg: `${assetPrefix}images/industrial-floor-care.jpg`,
      inlineAlt: 'High-visibility technician operating walk-behind floor scrubber in warehouse aisle',
      inlineCaption: 'Certified operator running a walk-behind auto-scrubber along safety-demarcated warehouse lanes.',
      sec3Heading: 'Managing Dispatch Bays and High-Level Dust',
      sec3P1: 'Pairing weekly loading-bay degreasing with periodic high-level duct and beam dusting keeps ventilation intakes clear and reduces slip risks near shutter doors during wet weather.',
      takeaways: [
        'Always conduct a thorough site assessment before finalizing industrial cleaning scope.',
        'Keep pedestrian walkways, loading bays, and aisle floors free of dust and debris.',
        'Separate administrative offices, canteens, and washrooms from warehouse floor tasks.',
        'Confirm site-specific safety briefings and PPE requirements ahead of each visit.'
      ],
      related: ['deep-vs-routine', 'commercial-planning', 'choosing-service']
    },
    'deep-vs-routine': {
      category: 'Facility Maintenance',
      badgeClass: 'badge--green',
      readTime: '5 min read',
      title: 'Deep Cleaning vs Routine Cleaning: Understanding When You Need Each',
      img: `${assetPrefix}images/blog-deep-vs-routine.jpg`,
      intro: 'Routine cleaning maintains everyday cleanliness across desks, floors, and washrooms, while deep cleaning targets accumulated buildup in corners, fixtures, and harder-to-reach surfaces.',
      leadP2: 'Understanding how these two approaches complement each other helps facility managers budget realistically and preserve interior surfaces over time.',
      sec1Heading: 'Where Routine Upkeep Stops and Deep Restoration Begins',
      sec1P1: 'Daily janitorial visits keep visible worktops, bins, floors, and washrooms hygienic, yet heavy foot traffic and HVAC airflow steadily embed fine soil into grout joints, upholstery, carpet backing, and ceiling diffusers.',
      bullets: [
        'Reserve routine visits for daily surface wiping, waste collection, spot mopping, and restroom restocking.',
        'Deploy scheduled deep cleans for floor machine stripping or scrubbing, grout detailing, vents, and high ledges.',
        'Book restorative one-time deep cleans ahead of office fit-outs, inspections, or tenant handovers.'
      ],
      quote: 'Routine cleaning protects day-to-day hygiene; periodic deep cleaning restores the baseline standard across the entire property.',
      sec2Heading: 'Building a Balanced Annual Maintenance Calendar',
      sec2P1: 'Waiting too long between deep cleans forces daily crews to spend extra minutes fighting stubborn residue. Combining consistent weekly upkeep with quarterly deep resets extends stone, vinyl, and carpet service life.',
      inlineImg: `${assetPrefix}images/service-deep-cleaning.jpg`,
      inlineAlt: 'Rotary brush machine performing deep floor agitation with cleaning solution',
      inlineCaption: 'Mechanical deep-scrub agitation lifting embedded soils from commercial hard-floor joints.',
      sec3Heading: 'Spotting Early Wear Indicators Across Key Zones',
      sec3P1: 'Watch practical signals — dulled reception floor sealants, darkened pantry tile grout, or dust rings around air vents — so facility teams trigger targeted deep visits before permanent surface staining sets in.',
      takeaways: [
        'Use routine cleaning daily or weekly for visible surfaces, floors, bins, and washrooms.',
        'Schedule deep cleaning periodically for vents, skirting, grout, and high ledges.',
        'Book one-time deep cleaning prior to office moves, events, or tenant handovers.',
        'Combine both into an annual maintenance calendar for predictable facility upkeep.'
      ],
      related: ['industrial', 'shared-spaces', 'choosing-service']
    },
    'shared-spaces': {
      category: 'Housekeeping',
      badgeClass: 'badge--sage',
      readTime: '4 min read',
      title: 'Maintaining Clean Shared Spaces: A Practical Guide for Facility Managers',
      img: `${assetPrefix}images/blog-shared-spaces.jpg`,
      intro: 'Common lounges, breakrooms, corridors, and washrooms experience the highest wear in any commercial building and benefit most from structured housekeeping attention.',
      leadP2: 'Because shared areas are used by everyone on-site, small gaps in upkeep are noticed immediately. Clear task checklists keep shared amenities welcoming all day.',
      sec1Heading: 'High-Frequency Care for Lobbies, Pantries, and Washrooms',
      sec1P1: 'Shared building zones see ten times the daily touch frequency of private offices. When a communal coffee counter runs sticky or a lobby washroom runs out of paper supplies before noon, building comfort drops immediately.',
      bullets: [
        'Schedule timed midday washroom rounds checking mirrors, taps, soap dispensers, and floor dryness.',
        'Assign rapid breakroom resets for coffee bars, microwaves, and dining tables right after lunch peaks.',
        'Vacuum and rotate heavy-duty entrance mats daily to trap street moisture and grit at the door.'
      ],
      quote: 'Well-maintained shared areas raise comfort across the entire building and reduce wear on flooring and fixtures.',
      sec2Heading: 'Keeping Multi-Tenant Corridors Consistently Presentable',
      sec2P1: 'Across busy commercial hubs and hospitality properties, discreet daytime housekeeping porters keep elevator touchpanels, glass balustrades, and seating clusters inviting without interrupting guest movement.',
      inlineImg: `${assetPrefix}images/housekeeping-lounge.jpg`,
      inlineAlt: 'Housekeeping specialist sanitizing marble concierge desk in commercial lobby',
      inlineCaption: 'Daytime housekeeping specialist sanitizing marble concierge surfaces and restocking amenities.',
      sec3Heading: 'Using Logs for Consumable Control and Early Repairs',
      sec3P1: 'Simple hourly replenishment logs prevent mid-week stockouts of soap, sanitizer, and towels while helping building teams catch dripping taps or slow floor drains before unpleasant odors develop.',
      takeaways: [
        'Monitor washrooms and pantries at scheduled intervals during busy hours.',
        'Reset lounge seating, coffee stations, and meeting tables between uses.',
        'Keep entry mats clean to minimize tracked-in dust across common floors.',
        'Use structured housekeeping logs to track consumable replenishment.'
      ],
      related: ['workplace', 'commercial-planning', 'deep-vs-routine']
    },
    'choosing-service': {
      category: 'Cleaning Tips',
      badgeClass: 'badge--lime',
      readTime: '6 min read',
      title: 'Choosing a Commercial Cleaning Service for Your Business Facility',
      img: `${assetPrefix}images/blog-choosing-service.jpg`,
      intro: 'Selecting a cleaning partner is about more than an initial checklist — reliability, clear communication, site assessment thoroughness, and flexible scheduling make the long-term difference.',
      leadP2: 'Before committing to a cleaning plan, evaluate how thoroughly a provider inspects your premises and listens to your operational constraints.',
      sec1Heading: 'Five Walkthrough Checks Every Provider Should Cover',
      sec1P1: 'A dependable contractor never quotes from floor area alone. During an on-site walkthrough, look closely at whether they inspect flooring substrates, washroom fixture counts, water access points, and waste disposal routes.',
      bullets: [
        'Verify that daily, weekly, and monthly deliverables are itemized clearly rather than bundled vaguely.',
        'Confirm color-coded cloth and mop separation between washrooms, kitchens, and general desks.',
        'Ask how standby relief staff cover leave or absences so scheduled cleaning shifts are never missed.'
      ],
      quote: 'The right cleaning partner asks detailed questions about your facility operations before proposing a schedule.',
      sec2Heading: 'Evaluating Supervision Quality and Accountability',
      sec2P1: 'An attractive quote loses value quickly if crews work without active supervision. Prioritize teams that assign an accountable supervisor, run routine quality audits, and respond rapidly to feedback.',
      inlineImg: `${assetPrefix}images/service-maintenance.jpg`,
      inlineAlt: 'Clean commercial amenity facility with standardized cleaning equipment cart and polished floor',
      inlineCaption: 'Standardized commercial equipment setup and inspected high-gloss floor ready for handover.',
      sec3Heading: 'Structuring a Smooth 30-Day Onboarding Handover',
      sec3P1: 'A thoughtful transition plan covers key-holder sign-in, site inductions, safe chemical storage setup, and an early two-week walkthrough review to fine-tune scope before settling into long-term cadence.',
      takeaways: [
        'Request an on-site assessment so the cleaning scope reflects real facility conditions.',
        'Look for clear scope documentation covering daily, weekly, and periodic tasks.',
        'Confirm flexibility to adjust schedules as your team or facility footprint evolves.',
        'Prioritize responsive communication and regular service quality reviews.'
      ],
      related: ['commercial-planning', 'productivity', 'deep-vs-routine']
    }
  };

  function renderRelated(art) {
    const grid = document.getElementById('bd-related-grid');
    if (!grid || !art.related) return;
    grid.innerHTML = art.related.map(relKey => {
      const rel = articles[relKey];
      if (!rel) return '';
      return `
        <article class="blog-card">
          <div class="blog-card__image"><img src="${rel.img}" alt="${rel.title}" loading="lazy" /></div>
          <div class="blog-card__body">
            <div class="blog-card__meta"><span class="badge ${rel.badgeClass || 'badge--sage'}">${rel.category}</span><span class="blog-card__meta-sep"></span><span>${rel.readTime}</span></div>
            <h3 class="blog-card__title"><a href="blog-details.html?article=${relKey}">${rel.title}</a></h3>
            <div class="blog-card__footer"><span>CleanSphere Guide</span><a href="blog-details.html?article=${relKey}" class="btn btn--sm btn--secondary">Read</a></div>
          </div>
        </article>
      `;
    }).join('');
  }

  function render(key) {
    const art = articles[key] || articles.productivity;
    const el = id => document.getElementById(id);

    if (el('bd-cat')) {
      el('bd-cat').textContent = art.category;
      el('bd-cat').className = `badge ${art.badgeClass || 'badge--sage'}`;
    }
    if (el('bd-breadcrumb-cat')) el('bd-breadcrumb-cat').textContent = art.category;
    if (el('bd-read-time')) el('bd-read-time').textContent = art.readTime;
    if (el('bd-title')) el('bd-title').textContent = art.title;
    if (el('bd-hero-img')) {
      el('bd-hero-img').src = art.img;
      el('bd-hero-img').alt = art.title;
    }
    if (el('bd-intro-lead')) el('bd-intro-lead').textContent = art.intro;
    if (el('bd-intro-p2')) el('bd-intro-p2').textContent = art.leadP2;
    if (el('bd-sec1-heading')) el('bd-sec1-heading').textContent = art.sec1Heading;
    if (el('bd-sec1-p1')) el('bd-sec1-p1').textContent = art.sec1P1;
    if (el('bd-bullets') && art.bullets) {
      el('bd-bullets').innerHTML = art.bullets.map(b => `<li>${b}</li>`).join('');
    }
    if (el('bd-quote')) el('bd-quote').textContent = art.quote;
    if (el('bd-sec2-heading')) el('bd-sec2-heading').textContent = art.sec2Heading;
    if (el('bd-sec2-p1')) el('bd-sec2-p1').textContent = art.sec2P1;
    if (el('bd-inline-img') && art.inlineImg) {
      el('bd-inline-img').src = art.inlineImg;
      el('bd-inline-img').alt = art.inlineAlt || art.title;
      el('bd-inline-img').setAttribute('data-lightbox', art.inlineImg);
    }
    if (el('bd-inline-caption') && art.inlineCaption) {
      el('bd-inline-caption').textContent = art.inlineCaption;
    }
    if (el('bd-sec3-heading')) el('bd-sec3-heading').textContent = art.sec3Heading;
    if (el('bd-sec3-p1')) el('bd-sec3-p1').textContent = art.sec3P1;
    if (el('bd-takeaways')) {
      el('bd-takeaways').innerHTML = art.takeaways.map((t, idx) => `
        <div class="takeaway-item">
          <div class="takeaway-num">0${idx + 1}</div>
          <p style="margin:0;color:var(--text-primary);font-size:var(--text-sm);line-height:var(--leading-relaxed)">${t}</p>
        </div>
      `).join('');
    }
    renderRelated(art);
    document.title = `${art.title} – CleanSphere Insights`;
  }

  function init() {
    if (!document.getElementById('bd-title')) return;
    const params = new URLSearchParams(window.location.search);
    const key = params.get('article') || 'productivity';
    render(key);
  }

  return { init, render };
})();

// ═══════════════════════════════════════════════
// 18. INFO MODAL (For Privacy/Terms/Social Links)
// ═══════════════════════════════════════════════

const InfoModal = (() => {
  function init() {
    document.querySelectorAll('[data-info-modal]').forEach(trigger => {
      trigger.addEventListener('click', e => {
        e.preventDefault();
        const modal = document.getElementById('info-modal');
        if (!modal) {
          Toast.show({
            type: 'info',
            title: trigger.dataset.infoTitle || 'Information',
            message: trigger.dataset.infoBody || 'Front-end demonstration placeholder.'
          });
          return;
        }
        modal.querySelector('[data-info-modal-title]').textContent = trigger.dataset.infoTitle || 'Notice';
        modal.querySelector('[data-info-modal-body]').textContent = trigger.dataset.infoBody || '';
        modal.classList.add('active');
      });
    });

    const modal = document.getElementById('info-modal');
    if (modal) {
      modal.querySelector('[data-info-modal-close]')?.addEventListener('click', () => modal.classList.remove('active'));
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('active'); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('active'); });
    }
  }

  return { init };
})();

// ═══════════════════════════════════════════════
// 19. INIT ALL
// ═══════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Navbar.init();
  ScrollReveal.init();
  BackToTop.init();
  Accordion.init();
  FormValidator.init();
  EnquirySwitcher.init();
  AuthTabs.init();
  PasswordToggle.init();
  Lightbox.init();
  Newsletter.init();
  SmoothScroll.init();
  Countdown.init();
  BlogFilter.init();
  ServiceDetailsController.init();
  BlogDetailsController.init();
  InfoModal.init();
});

window.CleanSphere = {
  Toast, ThemeManager, Lightbox, FormValidator
};
