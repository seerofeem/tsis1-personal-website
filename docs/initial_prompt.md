# Initial implementation prompt (T4)

**Tool:** Claude Code (CLI), model Claude Opus 5.5 (`claude-opus-5-5`)
**Date:** 2026-12-06
**Context given to the agent:** `docs/01_requirements.md`, `docs/02_content_privacy.md`, `docs/03_design.md`, `docs/diagrams/*.mmd`, the author's CV/profile (`ai-job-search/.../01-candidate-profile.md`), the assignment brief PDF.

## Exact prompt
> Build the first version of my personal website in `site/` from the requirements (FR-01..FR-10, NFR-01..NFR-08), content/privacy rules and design in `docs/`.
> Constraints: static HTML/CSS/JS only (InfinityFree hosting, no build step, no frameworks, no CDN, no inline scripts so a strict CSP works).
> Pages: index, education, projects, about, contact, 404. Same header, nav, language switch (ҚАЗ | РУС | ENG) and footer on every page.
> i18n: every translatable element gets `data-i18n="key"` (attributes via `data-i18n-attr="attr:key"`); English text stays inline as fallback; dictionaries in `site/i18n/{en,ru,kk}.json`; `js/i18n.js` detects language (?lang → localStorage → browser → en), sets `<html lang>`, title and meta description, persists choice, fails gracefully to English.
> Accessibility: skip link, visible focus, aria-current on nav, aria-expanded mobile menu, aria-pressed language buttons, alt text, contrast ≥ 4.5:1, prefers-reduced-motion.
> Content: only facts from my profile; omit phone, birth date, GPA, client names; no invented numbers. Hobbies: gym, competitive multiplayer games, exploring AI. Extracurricular: More Than A Hack 2027 hackathon (finished), freelance + AID startup, teaching English. Achievements: IELTS 7.0, Huawei certificate, grades bots used by 200+ students. Plans: graduate KBTU 2028, work remotely as an AI engineer for international companies implementing AI in business. Subjects: OOP (Java), Software Design & UML, Databases, Operating Systems, Cloud & DevOps, Machine Learning, Data Science, Fuzzy Logic & Neural Networks.
> Also add `.htaccess` (HTTPS redirect, 404, UTF-8, security headers) and a check script that verifies every `data-i18n` key exists in all three dictionaries.

## First usable output
The first usable output is the commit `feat: first vibe-coded version of site` (see `git log`). It contains `site/*.html`, `site/css/style.css`, `site/js/i18n.js`, `site/i18n/*.json`, `site/.htaccess` and `tools/check_i18n.py`. Later changes are visible as separate commits.
