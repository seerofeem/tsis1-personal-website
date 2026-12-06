# AGENTS.md — instructions for AI coding agents

## Scope
Static, trilingual (kk / ru / en) personal website of Arsen Bekeshov for the KBTU TSIS #01 assignment. Requirements: `docs/01_requirements.md` (FR-01..FR-10, NFR-01..NFR-08, AC-01..AC-10). Design: `docs/03_design.md`.

## Hard constraints
- Plain HTML/CSS/JS only. No frameworks, build steps, package managers, CDNs or analytics. The only web font is the self-hosted Unbounded (OFL) in `site/fonts/`. The host is InfinityFree (static + PHP, no Node).
- No inline `<script>` or `style="..."` attributes: the Content-Security-Policy in `site/.htaccess` is `default-src 'self'`.
- Never publish: phone number, birth date, home address, GPA/grades, ID numbers, document scans, client names. See `docs/02_content_privacy.md`.
- Never invent facts, numbers or achievements. Only use facts that are already in the dictionaries or that the author confirms.
- Never commit secrets (FTP/hosting passwords, tokens). Do not add a Claude co-author trailer to commits.

## Conventions
- All visible text lives in `site/i18n/{en,ru,kk}.json` with the same keys in every file. Elements use `data-i18n="key"`; attributes use `data-i18n-attr="attr:key;attr2:key2"`. Keep the English text inline as a fallback.
- Page titles and descriptions use the keys `title.<page>` and `desc.<page>`, where `<page>` is `<body data-page>`.
- Every page has the same header (skip link, brand, menu button, nav with `aria-current="page"`, language buttons with `aria-pressed`) and footer.
- CSS: custom properties in `:root`, mobile-first, one breakpoint at 720px, respect `prefers-reduced-motion`. Palette: `--blue #1d4ed8`, `--purple #7c3aed`, `--red #dc2626` (`--grad`). Never put body text on the gradient.
- Animations are progressive enhancement: CSS first. `js/effects.js` may only add classes or CSS variables (`style.setProperty`), never inline `style=""` markup. Everything must look complete without JS and with reduced motion.
- External links: `target="_blank" rel="noopener noreferrer"` plus a visually hidden "(opens in a new tab)" text.
- When `css/style.css` or any `js/*.js` changes, bump the `?v=N` query on their URLs in all 6 pages (cache busting).
- Commit messages: Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).

## Performance
- Animate only transform/translate/opacity (few big layers) or colour (small text). No animated `filter`/`backdrop-filter`, no per-frame full-screen repaints. Check `tools/perf.html` before and after changing effects.

## Commands
- Run locally: `cd site && python -m http.server 8000`
- Verify: `python tools/check_i18n.py` must pass before every commit.

## Acceptance criteria (definition of done for a change)
1. `tools/check_i18n.py` passes.
2. There is no horizontal scroll at 375 px, and the nav and language switch work at 375, 768 and 1280 px.
3. Switching ҚАЗ / РУС / ENG updates all text, `<title>` and `<html lang>`, and the choice persists across pages.
4. Keyboard only: the skip link appears first, focus is visible, and the menu opens and closes (Esc closes it).
5. No console errors.
