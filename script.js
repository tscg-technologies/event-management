/**
 * ABC Events — Interactive Vanilla JavaScript (ES6+)
 * Zero external frameworks or libraries.
 */

(() => {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Graceful Image Fallback (prevents broken image icons if replaced/missing)
     ------------------------------------------------------------------------ */
  const initImageFallbacks = () => {
    const placeholderImages = document.querySelectorAll('.img-placeholder img');
    placeholderImages.forEach((img) => {
      const markMissing = () => {
        img.style.display = 'none';
        const wrapper = img.closest('.img-placeholder');
        if (wrapper) {
          wrapper.classList.add('is-missing');
        }
      };

      img.addEventListener('error', markMissing);
      if (img.complete && img.naturalWidth === 0) {
        markMissing();
      }
    });
  };

  /* ------------------------------------------------------------------------
     2. Sticky Header & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const initScrollControls = () => {
    const header = document.getElementById('site-header');
    const backToTop = document.getElementById('back-to-top');

    const updateOnScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 16);
      }

      if (backToTop) {
        backToTop.hidden = scrollY < 450;
      }
    };

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    }
  };

  /* ------------------------------------------------------------------------
     3. Desktop Dropdown Navigation
     ------------------------------------------------------------------------ */
  const initDesktopDropdowns = () => {
    const dropdownItems = Array.from(document.querySelectorAll('.nav-item.has-dropdown'));
    if (!dropdownItems.length) return;

    const closeAllDropdowns = (exceptItem = null) => {
      dropdownItems.forEach((item) => {
        if (item !== exceptItem) {
          item.classList.remove('is-open');
          const trigger = item.querySelector('.nav-link');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
        }
      });
    };

    dropdownItems.forEach((item) => {
      const trigger = item.querySelector('.nav-link');
      if (!trigger) return;

      trigger.addEventListener('click', (event) => {
        // On desktop, toggle dropdown cleanly if already closed or keep navigation smooth
        const isOpen = item.classList.contains('is-open');
        if (!isOpen) {
          event.preventDefault();
          closeAllDropdowns(item);
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        } else {
          closeAllDropdowns();
        }
      });

      item.addEventListener('mouseenter', () => {
        trigger.setAttribute('aria-expanded', 'true');
      });

      item.addEventListener('mouseleave', () => {
        if (!item.classList.contains('is-open')) {
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      item.querySelectorAll('.dropdown-link').forEach((link) => {
        link.addEventListener('click', () => closeAllDropdowns());
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.nav-item.has-dropdown')) {
        closeAllDropdowns();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllDropdowns();
      }
    });
  };

  /* ------------------------------------------------------------------------
     4. Mobile Hamburger Navigation & Smooth Scroll Link Handling
     ------------------------------------------------------------------------ */
  const initMobileNavigation = () => {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    let closeTimer = null;

    const openDrawer = () => {
      clearTimeout(closeTimer);
      drawer.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'Close navigation menu');
      requestAnimationFrame(() => {
        drawer.classList.add('is-visible');
      });
    };

    const closeDrawer = () => {
      drawer.classList.remove('is-visible');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Open navigation menu');

      const delay = prefersReducedMotion ? 0 : 280;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        if (!drawer.classList.contains('is-visible')) {
          drawer.hidden = true;
        }
      }, delay);
    };

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    // Accordion submenus inside mobile drawer
    drawer.querySelectorAll('.mobile-accordion-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const submenu = trigger.nextElementSibling;
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!expanded));
        if (submenu) {
          submenu.hidden = expanded;
        }
      });
    });

    // Close menu after selecting any navigation link
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeDrawer();
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeDrawer();
      }
    });
  };

  /* ------------------------------------------------------------------------
     5. Service Card Pre-selection & Smooth Anchor Scrolling
     ------------------------------------------------------------------------ */
  const initSmoothLinks = () => {
    const eventTypeSelect = document.getElementById('event-type');

    document.querySelectorAll('.service-inquiry-link').forEach((link) => {
      link.addEventListener('click', () => {
        const serviceName = link.dataset.service;
        if (eventTypeSelect && serviceName) {
          eventTypeSelect.value = serviceName;
        }
      });
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     6. Portfolio Category Filtering & Lightbox Gallery
     ------------------------------------------------------------------------ */
  const initPortfolioAndLightbox = () => {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const portfolioItems = Array.from(document.querySelectorAll('.portfolio-item'));
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCategory = document.getElementById('lightbox-category');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    let activeIndex = 0;
    let lastFocusedTrigger = null;

    const getVisibleTriggers = () => {
      return portfolioItems
        .filter((item) => !item.classList.contains('is-hidden'))
        .map((item) => item.querySelector('.portfolio-trigger'))
        .filter(Boolean);
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';

        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });

        portfolioItems.forEach((item) => {
          const category = item.dataset.category;
          const matches = filter === 'all' || category === filter;
          item.classList.toggle('is-hidden', !matches);
        });
      });
    });

    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxCategory) return;

    const renderLightboxItem = (index) => {
      const triggers = getVisibleTriggers();
      if (!triggers.length) return;

      activeIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[activeIndex];
      const imgInside = trigger.querySelector('img');

      lightboxImg.src = trigger.dataset.src || '';
      lightboxImg.alt = imgInside ? imgInside.alt : trigger.dataset.title || '';
      lightboxTitle.textContent = trigger.dataset.title || '';
      lightboxCategory.textContent = trigger.dataset.category || '';
    };

    const openLightbox = (trigger) => {
      const triggers = getVisibleTriggers();
      const index = triggers.indexOf(trigger);
      lastFocusedTrigger = trigger;
      renderLightboxItem(index >= 0 ? index : 0);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedTrigger) {
        lastFocusedTrigger.focus();
      }
    };

    portfolioItems.forEach((item) => {
      const trigger = item.querySelector('.portfolio-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => openLightbox(trigger));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => renderLightboxItem(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderLightboxItem(activeIndex + 1));

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderLightboxItem(activeIndex - 1);
      if (event.key === 'ArrowRight') renderLightboxItem(activeIndex + 1);
    });
  };

  /* ------------------------------------------------------------------------
     7. Animated Statistics Counters
     ------------------------------------------------------------------------ */
  const initCounters = () => {
    const counters = Array.from(document.querySelectorAll('.counter'));
    if (!counters.length) return;

    const animateCounter = (el) => {
      if (el.dataset.animated === 'true') return;
      el.dataset.animated = 'true';

      const target = parseInt(el.dataset.target || '0', 10);
      const suffix = el.dataset.suffix || '';

      if (prefersReducedMotion || !('requestAnimationFrame' in window)) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const statsSection = document.getElementById('stats');
      if (!statsSection) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              counters.forEach(animateCounter);
              observer.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );

      observer.observe(statsSection);
    } else {
      counters.forEach(animateCounter);
    }
  };

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
     ------------------------------------------------------------------------ */
  const initFaqAccordion = () => {
    const accordion = document.getElementById('faq-accordion');
    if (!accordion) return;

    const items = Array.from(accordion.querySelectorAll('.faq-item'));

    const syncInitialState = () => {
      items.forEach((item) => {
        const btn = item.querySelector('.faq-trigger');
        const panel = item.querySelector('.faq-panel');
        if (!btn || !panel) return;
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        item.classList.toggle('is-open', isOpen);
        panel.hidden = !isOpen;
      });
    };

    syncInitialState();

    items.forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      const panel = item.querySelector('.faq-panel');
      if (!btn || !panel) return;

      btn.addEventListener('click', () => {
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';

        // Close other items for a clean single-open accordion
        items.forEach((otherItem) => {
          const otherBtn = otherItem.querySelector('.faq-trigger');
          const otherPanel = otherItem.querySelector('.faq-panel');
          if (!otherBtn || !otherPanel) return;

          const openState = otherItem === item ? willOpen : false;
          otherBtn.setAttribute('aria-expanded', String(openState));
          otherItem.classList.toggle('is-open', openState);
          otherPanel.hidden = !openState;
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     9. Contact Form Validation (Demo Mode)
     ------------------------------------------------------------------------ */
  const initContactForm = () => {
    const form = document.getElementById('event-inquiry-form');
    if (!form) return;

    const statusBanner = document.getElementById('form-status');
    const dateInput = document.getElementById('event-date');

    // Prevent picking past dates in the date picker
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }

    const fields = {
      name: {
        el: document.getElementById('full-name'),
        err: document.getElementById('error-name'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter your full name.';
          if (val.trim().length < 2) return 'Name must be at least 2 characters.';
          return '';
        },
      },
      email: {
        el: document.getElementById('email'),
        err: document.getElementById('error-email'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter your email address.';
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailPattern.test(val.trim())) return 'Please enter a valid email address.';
          return '';
        },
      },
      phone: {
        el: document.getElementById('phone'),
        err: document.getElementById('error-phone'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter a contact phone number.';
          const digits = val.replace(/\D/g, '');
          if (digits.length < 7 || digits.length > 15) {
            return 'Please enter a valid phone number (7 to 15 digits).';
          }
          return '';
        },
      },
      eventType: {
        el: document.getElementById('event-type'),
        err: document.getElementById('error-event-type'),
        validate: (val) => {
          if (!val) return 'Please select an event type.';
          return '';
        },
      },
      eventDate: {
        el: document.getElementById('event-date'),
        err: document.getElementById('error-event-date'),
        validate: (val) => {
          if (!val) return 'Please choose a preferred event date.';
          const selected = new Date(`${val}T00:00:00`);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          if (selected < today) return 'Please choose today or a future event date.';
          return '';
        },
      },
      message: {
        el: document.getElementById('message'),
        err: document.getElementById('error-message'),
        validate: (val) => {
          if (!val.trim()) return 'Please tell us briefly about your event.';
          if (val.trim().length < 10) return 'Message should be at least 10 characters.';
          return '';
        },
      },
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field || !field.el || !field.err) return true;

      const errorMsg = field.validate(field.el.value);
      field.err.textContent = errorMsg;
      field.el.setAttribute('aria-invalid', errorMsg ? 'true' : 'false');
      if (errorMsg) {
        field.el.setAttribute('aria-describedby', field.err.id);
      } else {
        field.el.removeAttribute('aria-describedby');
      }
      return !errorMsg;
    };

    let hasAttemptedSubmit = false;

    Object.keys(fields).forEach((key) => {
      const { el } = fields[key];
      if (!el) return;
      const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(eventName, () => {
        if (hasAttemptedSubmit) {
          validateField(key);
        }
      });
      el.addEventListener('blur', () => {
        if (el.value.trim() !== '' || hasAttemptedSubmit) {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      hasAttemptedSubmit = true;

      let firstInvalid = null;
      let isFormValid = true;

      Object.keys(fields).forEach((key) => {
        const valid = validateField(key);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalid) firstInvalid = fields[key].el;
        }
      });

      if (!statusBanner) return;

      if (!isFormValid) {
        statusBanner.hidden = false;
        statusBanner.className = 'form-status is-error';
        statusBanner.textContent = 'Please review the highlighted fields before submitting your demo inquiry.';
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const clientName = fields.name.el.value.trim();
      const selectedService = fields.eventType.el.value;

      statusBanner.hidden = false;
      statusBanner.className = 'form-status is-success';
      statusBanner.textContent = `Thank you, ${clientName}! Your ${selectedService} inquiry passed demonstration validation. (Demo notice: No data was sent to a backend server.)`;

      form.reset();
      hasAttemptedSubmit = false;
      Object.keys(fields).forEach((key) => {
        if (fields[key].el) fields[key].el.setAttribute('aria-invalid', 'false');
        if (fields[key].err) fields[key].err.textContent = '';
      });
    });
  };

  /* ------------------------------------------------------------------------
     10. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  const initScrollReveals = () => {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     Initialize All Modules on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initImageFallbacks();
    initScrollControls();
    initDesktopDropdowns();
    initMobileNavigation();
    initSmoothLinks();
    initPortfolioAndLightbox();
    initCounters();
    initFaqAccordion();
    initContactForm();
    initScrollReveals();
  });
})();
