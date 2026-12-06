/*
 * Visual effects (iterations 3–4). Progressive enhancement only: without JS,
 * or with "reduce motion" turned on, every element is shown in its final state
 * and nothing moves.
 *
 *  - scroll reveal of sections and cards
 *  - typing hero line
 *  - big animated name: letter wave + gradient that follows the cursor
 *  - scramble/decode effect on page headings
 *  - mouse-reactive background: colour spotlight, blob parallax, particle net
 *  - card tilt + inner spotlight, magnetic buttons and nav links
 *  - scroll progress bar in the header line
 *
 * CSS variables are set through the CSSOM (style.setProperty), which the
 * Content-Security-Policy allows, unlike inline style="" attributes.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var darkTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Marks that this script runs; CSS only hides the plain name/role text
  // (and shows the animated copies) under this class.
  root.classList.add('fx');

  /* ================= Scroll reveal (+ scramble on reveal) ================= */
  var MAX_STAGGER = 6;
  var REVEAL_SELECTOR = [
    'main > :not(.cards):not(.block):not(.contact-list):not(.timeline)',
    '.block > :not(.cards):not(.timeline)',
    '.cards > *',
    '.timeline > li',
    '.contact-list > li'
  ].join(',');

  // Reveal (opacity only under reduce motion) and the letter fade run for
  // everyone: they do not move anything (D-10).
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
        queueCharReveal(entry.target);
        entry.target.querySelectorAll(SCRAMBLE_SELECTOR).forEach(scramble);
        if (entry.target.matches(SCRAMBLE_SELECTOR)) scramble(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
      var index = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--i', String(Math.min(index, MAX_STAGGER)));
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ================= Scramble / decode headings ================= */
  // Page and section headings only; card titles stay calm (too many at once).
  var SCRAMBLE_SELECTOR = 'main h1:not(.hero-name), main h2:not(.card h2)';
  var GLYPHS = 'АБВГДЕЖЗӘҒҚҢӨҰҮІЯЮ#%&*+=<>/ABCDEFKXYZ0123456789';
  var running = new Map(); // element -> { frame, text }

  function scramble(el) {
    if (reduceMotion) return;
    var prev = running.get(el);
    if (prev) cancelAnimationFrame(prev.frame);
    // While a scramble runs, textContent is noise: use the stored final text.
    var text = prev ? prev.text : el.textContent;
    var start = performance.now();
    var DURATION = 650;
    // Each character settles at its own time, left to right with jitter.
    var settle = Array.prototype.map.call(text, function (ch, i) {
      return (i / Math.max(text.length, 1)) * DURATION * 0.75 + Math.random() * DURATION * 0.25;
    });
    el.setAttribute('aria-label', text); // screen readers get the real text

    var state = { text: text, frame: 0 };
    running.set(el, state);
    (function frame(now) {
      var t = now - start;
      var out = '';
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        out += (t >= settle[i] || ch === ' ') ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < DURATION) {
        state.frame = requestAnimationFrame(frame);
      } else {
        el.textContent = text;
        el.removeAttribute('aria-label');
        running.delete(el);
      }
    })(start);
  }

  // A language switch replaces the text: stop old scrambles first so they
  // cannot write the previous language back.
  function rescrambleVisible() {
    running.forEach(function (state, el) { cancelAnimationFrame(state.frame); el.removeAttribute('aria-label'); });
    running.clear();
    document.querySelectorAll(SCRAMBLE_SELECTOR).forEach(function (el) {
      var host = el.closest('.reveal');
      if (!host || host.classList.contains('is-visible')) scramble(el);
    });
  }

  /* ================= Character reveal on all text ================= */
  // Every text node inside a revealed block is split into letter spans that
  // fade in one after another. When the animation ends the spans are replaced
  // by the original plain text again, so translations, copy-paste and screen
  // readers work on normal text. Words are kept together so lines wrap as usual.
  var CHAR_SKIP = '.hero-name, .typing, [aria-hidden="true"], svg, .visually-hidden, .chars';
  var CHAR_TOTAL_MS = 800;   // a whole block finishes appearing within ~0.8 s
  var CHAR_STEP_MAX = 22;    // at most 22 ms between two letters
  var CHAR_ANIM_MS = 450;    // duration of one letter's animation (see CSS)
  var CHAR_DELAY_STEP = 20;  // ms between the shared delay classes .d0 … .d39
  var CHAR_DELAY_CLASSES = 40;

  function charReveal(container) {
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var parent = node.parentElement;
        if (!parent || parent.closest(CHAR_SKIP)) return NodeFilter.FILTER_REJECT;
        if (parent.closest(SCRAMBLE_SELECTOR)) return NodeFilter.FILTER_REJECT; // headings decode instead
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    if (!nodes.length) return;

    var total = nodes.reduce(function (sum, n) { return sum + n.nodeValue.length; }, 0);
    var step = Math.min(CHAR_STEP_MAX, CHAR_TOTAL_MS / total);
    var index = 0;

    // Letters get one of 40 shared delay classes (d0 … d39, 20 ms apart) instead
    // of an inline style each: identical class lists let the browser share
    // computed styles, which keeps the restyle of ~800 spans cheap (D-09).
    // No extra word wrappers are needed: inline spans never add line breaks.
    nodes.forEach(function (node) {
      var wrap = document.createElement('span');
      wrap.className = 'chars';
      var frag = document.createDocumentFragment();
      Array.from(node.nodeValue).forEach(function (ch) {
        if (/\s/.test(ch)) {
          frag.appendChild(document.createTextNode(ch));
        } else {
          var c = document.createElement('span');
          c.className = 'c d' + Math.min(CHAR_DELAY_CLASSES - 1, Math.round(index * step / CHAR_DELAY_STEP));
          c.textContent = ch;
          frag.appendChild(c);
        }
        index += 1;
      });
      wrap.appendChild(frag);
      node.parentNode.replaceChild(wrap, node);
    });

    // Restore plain text once every letter has finished.
    var wraps = container.querySelectorAll('.chars');
    setTimeout(function () {
      wraps.forEach(function (wrap) {
        // A language switch may already have replaced the text: skip those.
        if (wrap.isConnected) wrap.replaceWith(document.createTextNode(wrap.textContent));
      });
    }, index * step + CHAR_ANIM_MS + 60);
  }

  // Splitting text into letters is DOM-heavy. Blocks are processed one per
  // frame, starting after the first paint, so opening a page never blocks the
  // main thread for a long task (D-09: one 70-108 ms task before this).
  var charQueue = [];
  var charDraining = false;

  function queueCharReveal(el) {
    if (charQueue.indexOf(el) !== -1) return;
    charQueue.push(el);
    if (!charDraining) {
      charDraining = true;
      // Wait for the next frame to be painted first, so the page's own first
      // render is never combined with the letter work in one long task.
      requestAnimationFrame(function () { setTimeout(drainCharQueue, 0); });
    }
  }

  // One block per frame: the cost is mostly the browser restyling the new
  // spans after the script, which a JS time budget cannot see.
  function drainCharQueue() {
    if (charQueue.length) charReveal(charQueue.shift());
    if (charQueue.length) requestAnimationFrame(function () { setTimeout(drainCharQueue, 0); });
    else charDraining = false;
  }

  /* ================= Typing hero line ================= */
  var typingTimer = null;
  var lastTyped = null;

  function runTyping() {
    var box = document.querySelector('.typing');
    if (!box) return;
    var source = box.querySelector('.typing-src');
    var output = box.querySelector('.typed');
    var text = source.textContent;
    if (text === lastTyped) return; // already typed or typing
    lastTyped = text;

    clearTimeout(typingTimer);

    var shown = 0;
    output.textContent = '';
    (function step() {
      shown += 1;
      output.textContent = text.slice(0, shown);
      if (shown < text.length) typingTimer = setTimeout(step, 28 + Math.random() * 38);
    })();
  }

  /* ================= Big name: letters, wave, gradient ================= */
  var nameEl = null;
  var waveTimer = null;

  function buildName() {
    nameEl = document.querySelector('.hero-name');
    if (!nameEl) return;
    var src = nameEl.querySelector('.name-src');
    var fx = nameEl.querySelector('.name-fx');
    fx.textContent = '';
    var index = 0;
    src.textContent.split(' ').forEach(function (word, w) {
      if (w > 0) fx.appendChild(document.createTextNode(' '));
      var wordSpan = document.createElement('span');
      wordSpan.className = 'word';
      Array.prototype.forEach.call(word, function (ch) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.setProperty('--i', String(index++));
        wordSpan.appendChild(s);
      });
      fx.appendChild(wordSpan);
    });
    layoutName();
  }

  // Every letter paints its own slice of one shared gradient, so the colours
  // run continuously across the whole name even though letters move.
  function layoutName() {
    if (!nameEl) return;
    var width = nameEl.getBoundingClientRect().width;
    nameEl.style.setProperty('--nw', (width * 2).toFixed(0) + 'px');
    var left = nameEl.getBoundingClientRect().left;
    nameEl.querySelectorAll('.ch').forEach(function (s) {
      s.style.setProperty('--x', (s.getBoundingClientRect().left - left).toFixed(0) + 'px');
    });
  }

  function startWave() {
    if (!nameEl || reduceMotion) return;
    clearInterval(waveTimer);
    waveTimer = setInterval(function () {
      nameEl.classList.remove('wave');
      void nameEl.offsetWidth; // restart the CSS animation
      nameEl.classList.add('wave');
    }, 7000);
  }

  /* ================= Pointer-driven background & name gradient ================= */
  var pointer = { x: -9999, y: -9999, active: false };
  var pointerFrame = 0;

  function onPointerMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(function () {
      pointerFrame = 0;
      var px = pointer.x / window.innerWidth - 0.5;
      var py = pointer.y / window.innerHeight - 0.5;
      root.style.setProperty('--mx', pointer.x.toFixed(0) + 'px');
      root.style.setProperty('--my', pointer.y.toFixed(0) + 'px');
      root.style.setProperty('--px', px.toFixed(3));
      root.style.setProperty('--py', py.toFixed(3));
      if (nameEl) {
        var w = parseFloat(nameEl.style.getPropertyValue('--nw')) / 2 || 0;
        nameEl.style.setProperty('--gx', (-(px + 0.5) * w).toFixed(0) + 'px');
      }
    });
  }

  /* ================= Particle net (canvas) ================= */
  function initParticles() {
    if (reduceMotion || !window.HTMLCanvasElement) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'bg-particles';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var colors = darkTheme
      ? ['96,165,250', '167,139,250', '248,113,113']   // light stops on dark bg
      : ['29,78,216', '124,58,237', '220,38,38'];       // dark stops on light bg
    var lineAlpha = darkTheme ? 0.32 : 0.18;
    var dotAlpha = darkTheme ? 0.75 : 0.5;
    var LINK = 120;
    var MOUSE_R = 150;
    var ALPHA_STEPS = 4;
    // Canvas at device-pixel ratio 1: thin lines and dots look the same, and on
    // HiDPI screens it is 4x fewer pixels to clear and draw every frame (D-09).
    var W = 0, H = 0, points = [];

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
      var target = Math.round(Math.min(finePointer ? 70 : 35, Math.max(20, (W * H) / 20000)));
      while (points.length < target) {
        points.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
          r: 1 + Math.random() * 1.4,
          c: (Math.random() * colors.length) | 0
        });
      }
      points.length = target;
    }

    // Lines are collected into 3 colours x 4 alpha levels and stroked as 12
    // paths per frame, instead of one stroke() call per line (D-09).
    var buckets = colors.map(function () {
      var row = [];
      for (var k = 0; k < ALPHA_STEPS; k++) row.push([]);
      return row;
    });

    function addLine(colorIdx, strength, x1, y1, x2, y2) {
      var k = Math.min(ALPHA_STEPS - 1, Math.floor(strength * ALPHA_STEPS));
      buckets[colorIdx][k].push(x1, y1, x2, y2);
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      var i, j, p, q;
      for (i = 0; i < points.length; i++) {
        p = points[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        if (pointer.active) {
          var dx = p.x - pointer.x, dy = p.y - pointer.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < MOUSE_R * MOUSE_R && d2 > 0.01) {
            var d = Math.sqrt(d2);
            var push = (MOUSE_R - d) / MOUSE_R * 1.6;
            p.x += dx / d * push; p.y += dy / d * push;
            addLine(p.c, 1 - d / MOUSE_R, p.x, p.y, pointer.x, pointer.y);
          }
        }
        for (j = i + 1; j < points.length; j++) {
          q = points[j];
          var ex = p.x - q.x, ey = p.y - q.y;
          var dist2 = ex * ex + ey * ey;
          if (dist2 < LINK * LINK) addLine(p.c, 1 - Math.sqrt(dist2) / LINK, p.x, p.y, q.x, q.y);
        }
      }

      ctx.lineWidth = 0.8;
      for (var c = 0; c < colors.length; c++) {
        for (var k = 0; k < ALPHA_STEPS; k++) {
          var segs = buckets[c][k];
          if (!segs.length) continue;
          ctx.strokeStyle = 'rgba(' + colors[c] + ',' + (lineAlpha * (k + 1) / ALPHA_STEPS).toFixed(3) + ')';
          ctx.beginPath();
          for (var s = 0; s < segs.length; s += 4) { ctx.moveTo(segs[s], segs[s + 1]); ctx.lineTo(segs[s + 2], segs[s + 3]); }
          ctx.stroke();
          segs.length = 0;
        }
        ctx.fillStyle = 'rgba(' + colors[c] + ',' + dotAlpha + ')';
        ctx.beginPath();
        for (i = 0; i < points.length; i++) {
          p = points[i];
          if (p.c !== c) continue;
          ctx.moveTo(p.x + p.r, p.y);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      requestAnimationFrame(tick); // paused automatically in hidden tabs
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }

  /* ================= Cards: tilt + inner spotlight ================= */
  var MAX_TILT_DEG = 3;

  function initCards() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--ry', (x * 2 * MAX_TILT_DEG).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 2 * MAX_TILT_DEG).toFixed(2) + 'deg');
        card.style.setProperty('--cx', (e.clientX - rect.left).toFixed(0) + 'px');
        card.style.setProperty('--cy', (e.clientY - rect.top).toFixed(0) + 'px');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ================= Magnetic buttons and nav links ================= */
  var MAGNET = 0.25;
  var MAGNET_MAX = 8;

  function initMagnets() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll('.btn, .site-nav a, .more a').forEach(function (el) {
      el.classList.add('magnetic');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * MAGNET;
        var dy = (e.clientY - (r.top + r.height / 2)) * MAGNET;
        dx = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dx));
        dy = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dy));
        el.style.setProperty('--mgx', dx.toFixed(1) + 'px');
        el.style.setProperty('--mgy', dy.toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mgx', '0px');
        el.style.setProperty('--mgy', '0px');
      });
    });
  }

  /* ================= Scroll progress ================= */
  function updateScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll', max > 0 ? (window.scrollY / max).toFixed(3) : '1');
  }

  /* ================= Wiring ================= */
  // The inline fallback text is English, so the first "en" apply changes
  // nothing and must not restart the letter animation.
  var shownLang = 'en';

  document.addEventListener('i18n:applied', function (e) {
    var lang = e.detail && e.detail.lang;
    if (lang && lang !== shownLang) {
      shownLang = lang;
      document.querySelectorAll('.reveal.is-visible').forEach(queueCharReveal);
    }
    runTyping();
    if (nameEl) {
      buildName();
      nameEl.classList.remove('wave');
    }
    rescrambleVisible();
  });

  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    buildName();
    runTyping();
    startWave();
    // Pointer effects and the particle net are not needed for the first paint;
    // starting them a moment later keeps page opening smooth (D-09).
    setTimeout(function () {
      initCards();
      initMagnets();
      initParticles();
    }, 350);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', function () { layoutName(); updateScroll(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutName);
    if (!reduceMotion && finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', function () { pointer.active = false; });
    }
  });
})();
