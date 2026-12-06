/*
 * Visual effects (iteration 3): scroll reveal, typing hero line, card tilt.
 * Progressive enhancement only: without JS, or with "reduce motion" turned on,
 * every element is simply shown in its final state.
 * CSS variables are set through the CSSOM (style.setProperty), which the
 * Content-Security-Policy allows, unlike inline style="" attributes.
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MAX_STAGGER = 6;

  /* ---------- Scroll reveal ---------- */
  var REVEAL_SELECTOR = [
    'main > :not(.cards):not(.block):not(.contact-list):not(.timeline)',
    '.block > :not(.cards):not(.timeline)',
    '.cards > *',
    '.timeline > li',
    '.contact-list > li'
  ].join(',');

  function initReveal() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
      var index = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--i', String(Math.min(index, MAX_STAGGER)));
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ---------- Typing effect on the hero role line ---------- */
  var typingTimer = null;
  var lastTyped = null;

  function runTyping() {
    var box = document.querySelector('.typing');
    if (!box) return;
    var source = box.querySelector('.typing-src');
    var output = box.querySelector('.typed');
    var text = source.textContent;
    // Same sentence already typed or being typed: do not restart it.
    if (text === lastTyped) return;
    lastTyped = text;

    clearTimeout(typingTimer);
    if (reduceMotion.matches) {
      output.textContent = text;
      return;
    }

    var shown = 0;
    output.textContent = '';
    (function step() {
      shown += 1;
      output.textContent = text.slice(0, shown);
      if (shown < text.length) {
        typingTimer = setTimeout(step, 28 + Math.random() * 38);
      }
    })();
  }

  /* ---------- Card tilt that follows the pointer (mouse only) ---------- */
  var MAX_TILT_DEG = 3;

  function initTilt() {
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (reduceMotion.matches || !finePointer.matches) return;

    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--ry', (x * 2 * MAX_TILT_DEG).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 2 * MAX_TILT_DEG).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // i18n.js fires this after every language change, so the line is re-typed
  // in the new language.
  document.addEventListener('i18n:applied', runTyping);

  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initTilt();
    runTyping(); // English fallback first; restarted when a dictionary applies
  });
})();
