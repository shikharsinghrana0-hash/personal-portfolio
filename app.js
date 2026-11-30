(() => {
  'use strict';

  const THEME_KEY = 'portfolio-color-scheme';
  const metaTheme = document.querySelector('meta[name="color-scheme"]');
  const darkMatcher = window.matchMedia('(prefers-color-scheme: dark)');

  /* ---------- 1. Two-State Dark Mode Toggle ---------- */
  const themeBtn = document.getElementById('theme-toggle');

  function applyStoredScheme(value) {
    metaTheme.content = value ?? 'light dark';
  }

  function currentRenderedScheme() {
    if (metaTheme.content === 'light' || metaTheme.content === 'dark') {
      return metaTheme.content;
    }
    return darkMatcher.matches ? 'dark' : 'light';
  }

  themeBtn?.addEventListener('click', () => {
    const target = currentRenderedScheme() === 'dark' ? 'light' : 'dark';
    const systemScheme = darkMatcher.matches ? 'dark' : 'light';
    try {
      if (target === systemScheme) {
        localStorage.removeItem(THEME_KEY);
        applyStoredScheme(null);
      } else {
        localStorage.setItem(THEME_KEY, target);
        applyStoredScheme(target);
      }
    } catch {
      applyStoredScheme(target === systemScheme ? null : target);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY) {
      applyStoredScheme(event.newValue);
    }
  });

  /* ---------- 2. Adaptive Navbar (ResizeObserver + Popover) ---------- */
  const header = document.getElementById('site-header');
  const headerInner = header?.querySelector('.header-inner');
  const siteMenu = document.getElementById('site-menu');
  let lastHeaderWidth = 0;

  function updateNavbarLayout() {
    if (!header || !headerInner || !siteMenu) return;

    const wasOpen = siteMenu.matches(':popover-open');
    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    siteMenu.removeAttribute('popover');

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

    if (!fitsInline) {
      header.classList.remove('is-wide');
      siteMenu.setAttribute('popover', 'auto');
      if (wasOpen) {
        siteMenu.showPopover();
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  }

  if (header && siteMenu && 'ResizeObserver' in window) {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        const isWide = header.classList.contains('is-wide');
        if (isWide || width > lastHeaderWidth || entry.target === siteMenu) {
          lastHeaderWidth = width;
          updateNavbarLayout();
        } else {
          lastHeaderWidth = width;
        }
      }
    });
    observer.observe(header);
    observer.observe(siteMenu);
    updateNavbarLayout();
  }

  const navLinks = [...document.querySelectorAll('.site-menu a')];
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((item) => item.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'page');
      if (!header.classList.contains('is-wide') && siteMenu.matches(':popover-open')) {
        siteMenu.hidePopover();
      }
    });
  });

  /* ---------- 3. Scroll Reveal Fallback (IntersectionObserver) ---------- */
  const cards = [...document.querySelectorAll('.project-card')];
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    'IntersectionObserver' in window
  ) {
    cards.forEach((card) => card.classList.add('reveal-pending'));
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            entry.target.classList.remove('reveal-pending');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 }
    );
    cards.forEach((card) => revealObserver.observe(card));
  }

  /* ---------- 4. Project Category Filter ---------- */
  const filterButtons = [...document.querySelectorAll('.filter-btn')];
  const projectsStatus = document.getElementById('projects-status');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const match = selected === 'all' || card.dataset.category === selected;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (projectsStatus) {
        projectsStatus.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}.`;
      }
    });
  });

  /* ---------- 5. Project Case Study Modal (<dialog>) ---------- */
  const CASE_STUDIES = {
    ledgerflow: {
      title: 'LedgerFlow Expense Analytics',
      meta: 'Web App · 2026 · FinTech Dashboard',
      summary:
        'Designed and engineered a personal finance workspace that tracks income, category budgets, and multi-month cashflow trends entirely client-side with instant filtering and CSV export.',
      metrics: [
        { value: '12 ms', label: 'Filter & Sort Latency' },
        { value: '100%', label: 'Keyboard Navigable' },
        { value: '0 KB', label: 'Runtime Dependencies' }
      ],
      highlights: [
        'Built a responsive data table using CSS @container queries that transforms into stacked cards on narrow viewports.',
        'Implemented Intl.Collator text sorting and raw data-value numeric sorting while preserving DOM row identity.',
        'Added native modal confirmation dialogs with light-dismiss and focus restoration.'
      ]
    },
    kora: {
      title: 'Kora Component Library',
      meta: 'UI System · 2026 · Design Tokens',
      summary:
        'A modular set of accessible UI primitives powered by native HTML dialog/popover APIs and perceptual OKLCH light-dark color tokens.',
      metrics: [
        { value: '24', label: 'Core Primitives' },
        { value: '48%', label: 'Smaller CSS Bundle' },
        { value: 'AA', label: 'WCAG Contrast Target' }
      ],
      highlights: [
        'Eliminated custom focus-trap JavaScript by leaning on top-layer <dialog> semantics.',
        'Structured light and dark color schemes around a single :root token layer.',
        'Verified full keyboard operability and screen reader announcements across macOS VoiceOver.'
      ]
    },
    pulse: {
      title: 'Pulse Interactive Quiz Studio',
      meta: 'Web App · 2025 · Assessment Engine',
      summary:
        'An interactive frontend knowledge quiz supporting topic selection, per-question countdowns, keyboard number shortcuts, and answer explanations.',
      metrics: [
        { value: '30+', label: 'Curated Questions' },
        { value: '99', label: 'Lighthouse Accessibility' },
        { value: '60 fps', label: 'SVG Ring Animation' }
      ],
      highlights: [
        'Preserved native radio button semantics inside styled option cards for effortless arrow-key navigation.',
        'Used polite live regions to announce score milestones without interrupting active reading.',
        'Persisted personal best scores per topic in localStorage.'
      ]
    },
    formsync: {
      title: 'FocusRing & FormSync',
      meta: 'Open Source · 2025 · Accessibility Utility',
      summary:
        'A tiny progressive-enhancement script pairing CSS :user-invalid with aria-invalid, dynamic aria-describedby error linking, and non-intrusive live announcements.',
      metrics: [
        { value: '1.8 KB', label: 'Minified + Gzipped' },
        { value: '1,400+', label: 'Weekly Downloads' },
        { value: '98%', label: 'Unit Test Coverage' }
      ],
      highlights: [
        'Prevents premature "invalid entry" announcements before a user touches or leaves a required field.',
        'Uses a WeakMap fallback automatically on older browser engines lacking :user-invalid.',
        'Supports form reset cleanup and custom validation messages.'
      ]
    },
    monolith: {
      title: 'Monolith Magazine Grid',
      meta: 'UI System · 2025 · Editorial Layout',
      summary:
        'A flexible publishing layout system using CSS Subgrid and fluid clamp() scales so articles read comfortably across phones, tablets, and wide monitors.',
      metrics: [
        { value: '3', label: 'Media Breakpoints Removed' },
        { value: '0.00', label: 'Cumulative Layout Shift' },
        { value: '4.2x', label: 'Faster Theme Authoring' }
      ],
      highlights: [
        'Aligned card headers and action footers across uneven content lengths using CSS Subgrid.',
        'Added reduced-motion-safe scroll reveals driven by CSS view() timelines.',
        'Included print stylesheets for clean PDF article exports.'
      ]
    },
    vitals: {
      title: 'Vitals Inspector Overlay',
      meta: 'Open Source · 2024 · Developer Tooling',
      summary:
        'An unobtrusive top-layer popover HUD that surfaces real-time LCP, INP, and CLS metrics directly inside local staging environments.',
      metrics: [
        { value: '< 1 ms', label: 'Observer Overhead' },
        { value: 'Top Layer', label: 'Zero Z-Index Collisions' },
        { value: 'MIT', label: 'Open License' }
      ],
      highlights: [
        'Promoted the HUD via popover="manual" so host application z-index stacks never obscure it.',
        'Isolated styles inside Shadow DOM to avoid leaking rules into host apps.',
        'Highlighted layout-shifting nodes on hover for rapid CLS debugging.'
      ]
    }
  };

  const projectDialog = document.getElementById('project-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogMeta = document.getElementById('dialog-meta');
  const dialogSummary = document.getElementById('dialog-summary');
  const dialogMetrics = document.getElementById('dialog-metrics');
  const dialogHighlights = document.getElementById('dialog-highlights');

  if (projectDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = projectDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    projectDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    projectDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) projectDialog.close();
    });
  }

  projectDialog?.addEventListener('close', () => {
    projectDialog.returnValue = '';
  });

  document.querySelectorAll('.view-case-study').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = CASE_STUDIES[btn.dataset.projectId];
      if (!data || !projectDialog) return;

      dialogTitle.textContent = data.title;
      dialogMeta.textContent = data.meta;
      dialogSummary.textContent = data.summary;

      dialogMetrics.replaceChildren(
        ...data.metrics.map((metric) => {
          const box = document.createElement('div');
          box.className = 'metric-box';
          const strong = document.createElement('strong');
          strong.textContent = metric.value;
          const span = document.createElement('span');
          span.textContent = metric.label;
          box.append(strong, span);
          return box;
        })
      );

      dialogHighlights.replaceChildren(
        ...data.highlights.map((text) => {
          const li = document.createElement('li');
          li.textContent = text;
          return li;
        })
      );

      projectDialog.showModal();
    });
  });

  /* ---------- 6. Toast Notifications ---------- */
  const toastRegion = document.getElementById('toast-region');

  function showToast(message) {
    if (!toastRegion) return;
    if (projectDialog?.open) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('popover', 'manual');

    const text = document.createElement('span');
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', () => {
      toast.hidePopover?.();
      toast.remove();
    });

    toast.append(text, closeBtn);
    toastRegion.append(toast);
    toast.showPopover?.();

    let timer = setTimeout(() => {
      if (!toast.matches(':focus-within')) {
        toast.hidePopover?.();
        toast.remove();
      }
    }, 5000);

    toast.addEventListener('focusout', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!toast.matches(':focus-within')) {
          toast.hidePopover?.();
          toast.remove();
        }
      }, 3000);
    });
  }

  /* ---------- 7. Contact Form Validation & ARIA Sync ---------- */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(':user-invalid');
    const state = dirtyState.get(el);
    return Boolean(state?.hasBlurred && !el.validity.valid);
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = isFieldInvalid(el);
    if (!supportsUserInvalid && dirtyState.get(el)?.hasBlurred) {
      el.classList.toggle('user-invalid-fallback', invalid);
      el.classList.toggle('user-valid-fallback', !invalid);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  if (contactForm) {
    const fields = [...contactForm.querySelectorAll('input, select, textarea')];
    fields.forEach((el) => syncAria(el));

    contactForm.addEventListener(
      'blur',
      (e) => {
        if (!supportsUserInvalid) {
          const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
          state.hasBlurred = true;
          dirtyState.set(e.target, state);
        }
        syncAria(e.target, true);
      },
      true
    );

    contactForm.addEventListener('input', (e) => {
      if (!supportsUserInvalid) {
        const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(e.target, state);
      }
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });

    contactForm.addEventListener(
      'change',
      (e) => {
        if (!supportsUserInvalid) {
          const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
          state.hasInteracted = true;
          state.hasBlurred = true;
          dirtyState.set(e.target, state);
        }
        syncAria(e.target, true);
      },
      true
    );

    contactForm.addEventListener(
      'invalid',
      (e) => {
        if (!supportsUserInvalid) {
          dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(e.target);
        syncAria(e.target);
      },
      true
    );

    contactForm.addEventListener('reset', () => {
      setTimeout(() => {
        fields.forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        const firstInvalid = fields.find((el) => !el.validity.valid);
        firstInvalid?.focus();
        return;
      }

      const nameVal = document.getElementById('contact-name').value.trim();
      contactForm.reset();
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.textContent = `Thanks, ${nameVal}! Your message has been received (demo mode).`;
      }
      showToast(`Message sent from ${nameVal}.`);
    });
  }

  /* ---------- 8. Footer Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
