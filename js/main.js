/* Modern site JS — vanilla, no jQuery */
(function () {
  'use strict';

  /* ── Navbar scroll effect ── */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('nav--scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Mobile menu toggle ── */
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('active');
      links.classList.toggle('open');
    });
    // Close menu when a link is clicked
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.classList.remove('active');
        links.classList.remove('open');
      });
    });
  }

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
        window.scrollTo({
          top: target.offsetTop - offset,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ── Fade-in on scroll (Intersection Observer) ── */
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.fade-in').forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('.fade-in').forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ── Forms (Formspree, AJAX) ── */
  document.querySelectorAll('form.js-formspree').forEach(function (form) {
    var successEl = form.querySelector('.contact-form__message--success');
    var errorEl = form.querySelector('.contact-form__message--error');
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (submitBtn) { submitBtn.disabled = true; }

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          if (successEl) { successEl.style.display = 'block'; }
          if (errorEl) { errorEl.style.display = 'none'; }
          form.reset();
        } else {
          throw new Error('Form submission failed');
        }
      }).catch(function () {
        if (errorEl) { errorEl.style.display = 'block'; }
        if (successEl) { successEl.style.display = 'none'; }
      }).then(function () {
        if (submitBtn) { submitBtn.disabled = false; }
        var shown = (successEl && successEl.style.display === 'block') ? successEl : errorEl;
        if (shown && shown.scrollIntoView) {
          shown.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  });
})();
