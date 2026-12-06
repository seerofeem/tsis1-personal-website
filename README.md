# Arsen Bekeshov — personal website (TSIS #01, Software Engineering, KBTU)

A static personal website in **Kazakh, Russian and English**, built through a documented vibe-coding workflow and hosted on InfinityFree.

- **Live site:** https://arsenbekeshov.freedev.app
- **Author:** Arsen Bekeshov, KBTU, Computer Engineering & Software
- **AI assistant used:** Claude Code (CLI), model Claude Opus 5.5

## Structure
```
site/                 Deployable website (upload the contents of this folder to htdocs/)
  *.html              Pages: index, education, projects, about, contact, 404
  css/style.css       Single stylesheet (blue/purple/red gradient palette, animations, light/dark, reduced motion)
  js/i18n.js          Language switcher + mobile menu (no dependencies)
  js/effects.js       Scroll reveal, typing hero line, card tilt (progressive enhancement)
  i18n/{en,ru,kk}.json  All visible text, one dictionary per language
  img/                Own photo (EXIF stripped) and favicon
  fonts/              Unbounded display font (woff2 subsets) + its OFL licence
  .htaccess           HTTPS redirect, 404 page, UTF-8, security headers, caching
docs/                 Engineering evidence: requirements, privacy, design, UML, tests, review, report
  diagrams/*.mmd      Editable Mermaid sources (use-case, sequence, component)
  evidence/           Screenshots
tools/
  check_i18n.py       Static checks: keys, translations, a11y basics, links, private data
  viewport.html       Responsive test harness (fixed-width iframes)
  perf.html           Performance harness: frame times + long tasks for the first seconds of a page
  build_pdf.py        Builds submission/01_Report.pdf and 03_AI_Evidence.pdf (needs: pip install markdown; Chrome)
submission/           Files handed in: 01_Report.pdf, 03_AI_Evidence.pdf, 04_Demo.txt
AGENTS.md             Instructions for AI coding agents working in this repository
```

## Commands
```bash
# Run locally (fetch() needs HTTP, file:// will not load the dictionaries)
cd site && python -m http.server 8000      # open http://localhost:8000

# Static checks (must print "OK: all checks passed.")
python tools/check_i18n.py

# Responsive harness: serve the repository root, then open
python -m http.server 8001                 # http://localhost:8001/tools/viewport.html?src=/site/index.html&lang=kk&w=375,768
```

## Deployment (InfinityFree)
1. Create a free InfinityFree account and a free subdomain. Enable the free SSL certificate in the control panel.
2. Upload **the contents** of `site/` (including `.htaccess`) into `htdocs/` with the online File Manager or FTP (FileZilla).
3. Open `https://<subdomain>` and run the deployed-site tests from `docs/06_testing.md`.

## Adding or changing text
1. Add the key with its text to **all three** files in `site/i18n/`.
2. Put `data-i18n="key"` on the element, with the English text inline as a fallback.
3. Run `python tools/check_i18n.py`.

## Reused components and licences
No third-party libraries or images are used. One third-party font is self-hosted: **Unbounded** (SIL Open Font License 1.1, see `site/fonts/OFL-Unbounded.txt`); body text uses the visitor's system font. Diagrams use Mermaid syntax (the Mermaid project is MIT-licensed; none of its code is included).
Code: MIT licence (see `LICENSE`). Personal text and photo © 2026 Arsen Bekeshov, all rights reserved.
