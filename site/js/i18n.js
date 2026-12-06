/*
 * Language switcher and mobile menu.
 * Loaded in <head> without defer so the page can be hidden before first paint
 * when a non-English language is stored (avoids a flash of English text).
 * No inline scripts are used anywhere, so a strict Content-Security-Policy works.
 */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var FALLBACK = 'en';
  var STORAGE_KEY = 'lang';
  var REVEAL_TIMEOUT_MS = 1000;
  var root = document.documentElement;
  var cache = {};
  var currentDict = {};

  // Dictionaries live next to js/, resolved from this script's own URL so the
  // 404 page works at any path depth.
  var scriptSrc = document.currentScript ? document.currentScript.src : location.href;
  var dictBase = new URL('../i18n/', scriptSrc);

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  function readStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function store(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode: ignore */ }
  }

  function detectLanguage() {
    // A shared link such as ?lang=ru wins once: it is saved as the visitor's
    // choice and then removed from the address bar, so later clicks and
    // reloads are not overridden by a stale URL parameter (review finding R-1).
    var params = new URLSearchParams(location.search);
    var fromUrl = (params.get('lang') || '').toLowerCase();
    if (params.has('lang')) {
      params.delete('lang');
      var query = params.toString();
      try {
        history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
      } catch (e) { /* ignore */ }
    }
    if (isSupported(fromUrl)) {
      store(fromUrl);
      return fromUrl;
    }
    var stored = readStored();
    if (isSupported(stored)) return stored;
    var browser = (navigator.language || '').slice(0, 2).toLowerCase();
    return isSupported(browser) ? browser : FALLBACK;
  }

  function loadDictionary(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch(new URL(lang + '.json', dictBase), { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (dict) {
        cache[lang] = dict;
        return dict;
      });
  }

  function applyTranslations(dict, lang) {
    currentDict = dict;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = dict[el.getAttribute('data-i18n')];
      // Unchanged text is left alone, so effects running on it (e.g. the
      // character reveal in effects.js) are not interrupted.
      if (typeof value === 'string' && el.textContent !== value) el.textContent = value;
    });

    // data-i18n-attr="aria-label:nav.label;title:other.key"
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        var attr = (parts[0] || '').trim();
        var value = dict[(parts[1] || '').trim()];
        if (attr && typeof value === 'string') el.setAttribute(attr, value);
      });
    });

    var page = document.body.getAttribute('data-page');
    if (dict['title.' + page]) document.title = dict['title.' + page];
    var meta = document.querySelector('meta[name="description"]');
    if (meta && dict['desc.' + page]) meta.setAttribute('content', dict['desc.' + page]);

    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === lang));
    });

    // Lets js/effects.js re-run language-dependent effects (typing line).
    document.dispatchEvent(new CustomEvent('i18n:applied', { detail: { lang: lang } }));
  }

  function reveal() {
    root.classList.remove('i18n-pending');
  }

  var requestSeq = 0;

  function setLanguage(lang) {
    if (!isSupported(lang)) lang = FALLBACK;
    // Only the latest request may render, so fast RU→KK clicks cannot end
    // with an older response on screen (review finding R-3).
    var mySeq = ++requestSeq;
    return loadDictionary(lang)
      .then(function (dict) { if (mySeq === requestSeq) applyTranslations(dict, lang); })
      .catch(function (err) {
        // Graceful failure: the inline English text stays visible.
        console.warn('[i18n] Could not load "' + lang + '":', err.message);
        if (lang !== FALLBACK) return setLanguage(FALLBACK);
      })
      .then(reveal);
  }

  function initMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  function initSwitcher() {
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang-btn');
        store(lang);
        setLanguage(lang);
      });
    });
  }


  /* ---------- Email: copy as a fallback for missing mail apps ---------- */
  // mailto: links do nothing on many computers (e.g. Windows opens an Outlook
  // that is not set up). Clicking any email link therefore also copies the
  // address and shows a short note; the Copy button only copies (D-12).
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.className = 'visually-hidden';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ }
      area.remove();
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  var toastTimer = null;
  function showToast(message) {
    var toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-shown'); }, 3500);
  }

  function initEmailCopy() {
    function copied() { showToast(currentDict['contact.copied'] || 'Email copied: arsbekeshov@gmail.com'); }
    document.querySelectorAll('[data-email-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        // The mailto navigation still happens; copying is extra.
        copyText(link.getAttribute('href').replace(/^mailto:/, '')).then(copied, function () {});
      });
    });
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy-email')).then(copied, function () {});
      });
    });
  }

  // Runs before <body> is parsed.
  var initial = detectLanguage();
  if (initial !== FALLBACK) {
    root.classList.add('i18n-pending');
    setTimeout(reveal, REVEAL_TIMEOUT_MS);
  }
  root.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initSwitcher();
    initEmailCopy();
    setLanguage(initial);
  });
})();
