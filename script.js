'use strict';

/* ── UTILITIES ────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on  = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);


/* ══════════════════════════════════════════════════════════
   1. LOADER
   ══════════════════════════════════════════════════════════ */
(function initLoader () {
  const loader = qs('#loader');
  if (!loader) return;

  const hide = () => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
  };

  // Lock scroll while loading
  document.body.style.overflow = 'hidden';

  // Hide after fonts + page load, max 2.2 s
  const minDelay = 900;
  const start    = Date.now();

  const done = () => {
    const elapsed = Date.now() - start;
    const wait    = Math.max(0, minDelay - elapsed);
    setTimeout(hide, wait);
  };

  if (document.readyState === 'complete') {
    done();
  } else {
    on(window, 'load', done);
    setTimeout(hide, 2200); // safety net
  }
})();


/* ══════════════════════════════════════════════════════════
   2. CUSTOM CURSOR
   ══════════════════════════════════════════════════════════ */
(function initCursor () {
  const dot   = qs('#cursor');
  const trail = qs('#cursor-trail');
  if (!dot || !trail) return;

  // Detect touch device — hide cursor on touch
  if (window.matchMedia('(hover: none)').matches) {
    dot.style.display   = 'none';
    trail.style.display = 'none';
    document.body.style.cursor = 'auto';
    return;
  }

  let mx = -100, my = -100; // current mouse
  let tx = -100, ty = -100; // trailed position

  on(document, 'mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // Smooth trail via lerp
  const lerp = (a, b, t) => a + (b - a) * t;
  let raf;

  const animateTrail = () => {
    tx = lerp(tx, mx, 0.12);
    ty = lerp(ty, my, 0.12);
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    raf = requestAnimationFrame(animateTrail);
  };
  raf = requestAnimationFrame(animateTrail);

  // Scale up on hoverable elements
  const hoverTargets = 'a, button, .glass-card, .skill-card, input, textarea, .btn';

  on(document, 'mouseover', e => {
    if (e.target.closest(hoverTargets)) {
      dot.style.transform   = 'translate(-50%,-50%) scale(2.5)';
      trail.style.transform = 'translate(-50%,-50%) scale(1.6)';
      trail.style.borderColor = 'rgba(192,132,252,.9)';
    }
  });

  on(document, 'mouseout', e => {
    if (e.target.closest(hoverTargets)) {
      dot.style.transform   = 'translate(-50%,-50%) scale(1)';
      trail.style.transform = 'translate(-50%,-50%) scale(1)';
      trail.style.borderColor = 'rgba(192,132,252,.5)';
    }
  });

  // Hide when leaving window
  on(document, 'mouseleave', () => {
    dot.style.opacity   = '0';
    trail.style.opacity = '0';
  });
  on(document, 'mouseenter', () => {
    dot.style.opacity   = '1';
    trail.style.opacity = '1';
  });
})();


/* ══════════════════════════════════════════════════════════
   3. NAVBAR — scroll style + burger + active link
   ══════════════════════════════════════════════════════════ */
(function initNavbar () {
  const navbar  = qs('#navbar');
  const burger  = qs('#burger');
  const navMenu = qs('#nav-menu');
  const navLinks = qsa('.nav-link');

  if (!navbar) return;

  /* ── Scroll-based style ── */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    // Keep body locked if menu open
    if (navMenu.classList.contains('open')) {
      document.body.style.overflow = 'hidden';
    }
  };
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  /* ── Burger toggle ── */
  const closeMenu = () => {
    navMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  const openMenu = () => {
    navMenu.classList.add('open');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  if (burger) {
    on(burger, 'click', () => {
      const isOpen = navMenu.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    });
  }

  // Close on nav link click
  navLinks.forEach(link => {
    on(link, 'click', () => {
      closeMenu();
    });
  });

  // Close on outside click
  on(document, 'click', e => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !burger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Keyboard ESC closes menu
  on(document, 'keydown', e => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) closeMenu();
  });

  /* ── Active section highlight ── */
  const sections = qsa('section[id]');

  const highlightNav = () => {
    const scrollY = window.scrollY + 120;

    sections.forEach(sec => {
      const top    = sec.offsetTop;
      const height = sec.offsetHeight;
      const id     = sec.getAttribute('id');
      const link   = qs(`.nav-link[href="#${id}"]`);
      if (!link) return;

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  };

  on(window, 'scroll', highlightNav, { passive: true });
  highlightNav();
})();


/* ══════════════════════════════════════════════════════════
   4. SMOOTH SCROLL (polyfill for older Safari)
   ══════════════════════════════════════════════════════════ */
(function initSmoothScroll () {
  qsa('a[href^="#"]').forEach(anchor => {
    on(anchor, 'click', e => {
      const target = qs(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();


/* ══════════════════════════════════════════════════════════
   5. SCROLL REVEAL — Intersection Observer
   ══════════════════════════════════════════════════════════ */
(function initScrollReveal () {
  const revealEls = qsa('.reveal-up, .reveal-left, .reveal-right');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════════════════════
   6. EDUCATION PROGRESS BARS — animate when visible
   ══════════════════════════════════════════════════════════ */
(function initProgressBars () {
  const items = qsa('.timeline__item');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  items.forEach(item => observer.observe(item));
})();


/* ══════════════════════════════════════════════════════════
   7. SKILL CARDS — stagger entrance
   ══════════════════════════════════════════════════════════ */
(function initSkillStagger () {
  const grid = qs('.skills__grid');
  if (!grid) return;

  const cards = qsa('.skill-card', grid);

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          cards.forEach((card, i) => {
            setTimeout(() => {
              card.classList.add('animated');
            }, i * 80);
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(grid);
})();


/* ══════════════════════════════════════════════════════════
   8. HERO TEXT — stagger on load
   ══════════════════════════════════════════════════════════ */
(function initHeroReveal () {
  const heroReveal = qsa('.hero .reveal-up');
  if (!heroReveal.length) return;

  // Small delay after loader hides
  const BASE_DELAY = 800;

  heroReveal.forEach((el, i) => {
    const extra = parseInt(
      el.classList.contains('delay-1') ? 100 :
      el.classList.contains('delay-2') ? 200 :
      el.classList.contains('delay-3') ? 300 :
      el.classList.contains('delay-4') ? 400 : 0
    );
    setTimeout(() => el.classList.add('animated'), BASE_DELAY + extra);
  });
})();


/* ══════════════════════════════════════════════════════════
   9. CONTACT FORM
   ══════════════════════════════════════════════════════════ */
(function initContactForm () {
  const form    = qs('#contact-form');
  const success = qs('#form-success');
  if (!form) return;

  const showMsg = (msg, isError = false) => {
    if (!success) return;
    success.textContent    = msg;
    success.style.color    = isError ? '#f87171' : 'var(--clr-primary)';
    success.style.opacity  = '1';
    setTimeout(() => { success.style.opacity = '0'; }, 4000);
  };

  const validateEmail = email =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  on(form, 'submit', e => {
    e.preventDefault();

    const name    = form.name.value.trim();
    const email   = form.email.value.trim();
    const message = form.message.value.trim();
    const btn     = form.querySelector('button[type="submit"]');

    // Basic validation
    if (!name) {
      showMsg('Please enter your name.', true);
      form.name.focus();
      return;
    }
    if (!validateEmail(email)) {
      showMsg('Please enter a valid email address.', true);
      form.email.focus();
      return;
    }
    if (message.length < 10) {
      showMsg('Message must be at least 10 characters.', true);
      form.message.focus();
      return;
    }

    // Simulate send
    btn.disabled     = true;
    btn.querySelector('span').textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      btn.disabled     = false;
      btn.querySelector('span').textContent = 'Send Message';
      showMsg('✓ Message sent! Aakansha will get back to you soon.');
    }, 1400);
  });

  // Live input border feedback
  qsa('.form-input', form).forEach(input => {
    on(input, 'blur', () => {
      const isValid = input.checkValidity();
      input.style.borderColor = input.value
        ? (isValid ? 'rgba(192,132,252,.5)' : '#f87171')
        : '';
    });
    on(input, 'focus', () => {
      input.style.borderColor = '';
    });
  });
})();


/* ══════════════════════════════════════════════════════════
   10. FOOTER YEAR
   ══════════════════════════════════════════════════════════ */
(function initYear () {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ══════════════════════════════════════════════════════════
   11. GLASS CARD — subtle parallax tilt on hover
   ══════════════════════════════════════════════════════════ */
(function initCardTilt () {
  // Only on pointer devices
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = qsa('.glass-card');

  cards.forEach(card => {
    on(card, 'mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  = dy * -5;
      const tiltY  = dx *  5;

      card.style.transform =
        `translateY(-6px) scale(1.01) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    on(card, 'mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ══════════════════════════════════════════════════════════
   12. SCROLL PROGRESS BAR (top of page)
   ══════════════════════════════════════════════════════════ */
(function initScrollProgress () {
  // Create element
  const bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #a855f7, #818cf8, #f0abfc);
    z-index: 9999;
    transition: width .1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  on(window, 'scroll', () => {
    const scrollTop  = document.documentElement.scrollTop;
    const scrollH    = document.documentElement.scrollHeight - window.innerHeight;
    const pct        = scrollH > 0 ? (scrollTop / scrollH) * 100 : 0;
    bar.style.width  = pct + '%';
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════════════
   13. SECTION BACKGROUND ORBS — follow scroll slightly
   ══════════════════════════════════════════════════════════ */
(function initParallaxOrbs () {
  const orbs = qsa('.hero__bg-orb');
  if (!orbs.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  on(window, 'scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      orbs[0] && (orbs[0].style.transform = `translate(${y * 0.04}px, ${y * 0.06}px) scale(1)`);
      orbs[1] && (orbs[1].style.transform = `translate(${-y * 0.03}px, ${y * 0.04}px) scale(1)`);
      orbs[2] && (orbs[2].style.transform = `translate(${y * 0.02}px, ${-y * 0.03}px) scale(1)`);
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();
