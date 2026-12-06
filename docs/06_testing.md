# T6. Testing, Security and Quality

## 6.1 Test environment
| Environment | Details |
|---|---|
| Local | `python -m http.server` serving `site/`, Windows 11, Google Chrome (desktop), Microsoft Edge (headless) |
| Automated static checks | `python tools/check_i18n.py` (keys, translations, meta tags, alt text, link targets, CSP-unsafe markup, private-data patterns) |
| Responsive harness | `tools/viewport.html`: fixed-width iframes 375 / 768 px plus `scrollWidth` overflow check; desktop 1280 px |
| DOM tests | JavaScript run in the live page through Claude in Chrome (click language buttons, read `lang`, `title`, `localStorage`, ARIA states) |
| Deployed | https://arsenbekeshov.freedev.app (InfinityFree) |

## 6.2 Test cases and results
| Test | Type | Steps | Expected | Result | Evidence |
|---|---|---|---|---|---|
| TC-01 Navigation links | Navigation | Run `check_i18n.py`; click every nav item on every page | All local links resolve; current page has `aria-current` | **Pass** | Script output "OK"; DOM test `navCurrent=index.html` |
| TC-02 Switch to Kazakh | Language | Home → click ҚАЗ | Text, `<title>`, `<html lang="kk">` change; button `aria-pressed=true` | **Pass** | DOM test: `lang=kk`, h1 "Сәлем, мен Арсенмін" |
| TC-03 Switch to Russian incl. metadata | Language | Click РУС | Title and meta description in Russian | **Pass** | DOM test: title/description in Russian |
| TC-04 Language persists | Language | Choose РУС, open projects.html | Projects page opens in Russian | **Pass** | DOM test: `persist_lang=ru`, h1 "Проекты" |
| TC-05 No untranslated text | Language | Compare every rendered `[data-i18n]` with the English dictionary | 0 English leftovers in RU/KK | **Pass** | DOM test: `T_ru_untranslated=[]` |
| TC-06 Dictionary completeness | Language / maintainability | `check_i18n.py` | Same 122 keys in en/ru/kk, no empty values, no unused keys | **Pass** | Script output |
| TC-07 Mobile 375 px | Responsive | Harness at 375 px, kk | No horizontal scroll; menu button visible | **Pass** | `docs/evidence/responsive_home_kk.png` (scrollWidth 375) |
| TC-08 Tablet 768 px / desktop 1280 px | Responsive | Harness 768; Chrome 1280 | No overflow; 2-column cards; horizontal nav | **Pass** | `responsive_home_kk.png`, `local_home_en_1280.png`, `local_projects_ru_1280.png` |
| TC-09 Mobile menu | Accessibility / forms | Click menu button, press Esc | `aria-expanded` true → false, menu opens/closes | **Pass** | DOM test `afterOpen.expanded=true`, `afterEsc.expanded=false` |
| TC-10 Keyboard & alt text | Accessibility | Tab from page top; count images without alt | First focusable = skip link; 0 images without alt; visible focus ring | **Pass** | DOM test `T_first_tab=skip-link`, `imgs_without_alt=0` |
| TC-11 External links safe | Security | Inspect `target=_blank` links | All have `rel="noopener noreferrer"` and hidden "opens in new tab" text | **Pass** | DOM test, `check_i18n.py` |
| TC-12 Graceful failure | Error handling | Remove `kk.json`, open `?lang=kk` | Page stays usable in English, no blank page | **Pass** | Headless DOM dump: `<html lang="en">`, h1 "Hi, I'm Arsen" |
| TC-13 Browser compatibility | Compatibility | Open About page in Edge (ru) and Chrome | Same layout and text | **Pass** | `docs/evidence/edge_about_ru_1280.png` |
| TC-14 Privacy scan | Privacy | `check_i18n.py` regex scan for phone, birth date, GPA; photo EXIF stripped | None found | **Pass** | Script output; Pillow re-save showed empty EXIF |
| TC-15 HTTPS on deployed site | Deployed / security | Open `http://arsenbekeshov.freedev.app/` | Redirect to `https://`, valid certificate | **Pass** | Browser redirected to `https://arsenbekeshov.freedev.app/`; headers include CSP and `X-Frame-Options: DENY` |
| TC-16 Kazakh glyphs on deployed site | Deployed / i18n | Open `?lang=kk` on host | ә ғ қ ң ө ұ ү һ і render correctly | **Pass** | `docs/evidence/deployed_home_kk_1280.jpg` ("Сәлем, мен Арсенмін", "ҚБТУ", "Қазақстан") |
| TC-17 Custom 404 on host | Deployed / error handling | Open `/no-such-page` and `/img/` | Custom page with styles and home link, in the chosen language | **Pass** | Status 404 and 403, both serve the custom page; `deployed_404_ru.jpg` |
| TC-18 All pages and assets on host | Deployed | Fetch all 6 pages and 7 assets; open pages in kk/ru/en | All 200; correct language; no console errors from the site | **Pass** | Fetch results all 200; `deployed_education_ru_1280.jpg`, `deployed_projects_en_desktop.jpg`; headless DOM of `http://…/contact.html?lang=ru` → `lang="ru"`, h1 "Контакты" |
| TC-20 Iteration 3: animations work | Visual / regression | Load home and projects in Chrome; hover a card; scroll | Hero line types itself in the chosen language; cards tilt and show a gradient border; sections reveal on scroll | **Pass** | `docs/evidence/v3_home_kk_dark.jpg`; DOM test: `typed` = full sentence, 5/5 `.reveal.is-visible` at 768 px |
| TC-21 Iteration 3: light theme contrast | Accessibility | Render with light colour scheme | Text readable, gradients use dark stops | **Pass** | `docs/evidence/v3_home_light_ru.png` |
| TC-22 Iteration 3: reduced motion | Accessibility | Chrome `--force-prefers-reduced-motion` | No reveal classes, full hero text immediately, no animation | **Pass** | Headless DOM dump: no `reveal` class; `typed` holds the full sentence |
| TC-24 Iteration 3 on live site | Deployed | Open https://arsenbekeshov.freedev.app after upload | New palette, typing line, photo ring, reveal; CSS loaded as `style.css?v=3` | **Pass** (after D-06 fix) | `docs/evidence/v3_deployed_home_en.jpg` |
| TC-23 Iteration 3: responsive | Responsive | Harness 375 / 768 px, kk | No horizontal overflow | **Pass** | `docs/evidence/v3_responsive_kk.png` (scrollWidth 375 / 768) |
| TC-25 Iteration 4: name font and letters | Visual / i18n | Home in kk/ru/en; hover letters | Name in Unbounded with continuous gradient; letters bounce; gradient moves with cursor; Kazakh letters ә ғ қ ң ө ұ ү һ і drawn in the same font | **Pass** | `docs/evidence/v4_home_kk_name_hover.jpg`; DOM: font-family Unbounded, `document.fonts.check('800 40px Unbounded','Ә')` = true |
| TC-26 Iteration 4: scramble + language race | Language / accessibility | Switch ҚАЗ, then РУС→ENG within 60 ms | Heading decodes to the new language; `aria-label` holds the real text during the effect and is removed afterwards; final text = last chosen language | **Pass** | DOM test: mid `ҚА<<Y` with aria-label `Қазір`; final `Now`, name `Arsen Bekeshov` |
| TC-27 Iteration 4: background interactivity | Visual / performance | Move the mouse over the page | Spotlight follows the cursor, blobs shift, particles avoid the cursor and link to it; no console errors | **Pass** | `v4_education_kk_dark.jpg`; console: 0 errors |
| TC-28 Iteration 4: reduced motion + no overflow | Accessibility / responsive | `--force-prefers-reduced-motion`; harness 375/768 | No canvas, no reveal classes; no horizontal overflow | **Pass** | DOM dump without `<canvas>`/`reveal`; `v4_responsive_home_kk.png` (scrollWidth 375 / 768; headings captured mid-decode because headless Chrome freezes animation frames) |
| TC-29 Iteration 4 on live site | Deployed | Open https://arsenbekeshov.freedev.app?lang=ru after upload | `style.css?v=4`; font file 200 and loaded under CSP; name letters, particles and effects active; no console errors | **Pass** | `docs/evidence/v4_deployed_home_ru.jpg` |
| TC-30 No layout shift between pages | Regression | Measure `.brand` left edge on home (no scrollbar) and about (scrollbar) at 1920 px | Same position | **Pass** (after D-08 fix) | Before: 468 px vs 460.5 px; after: 460.5 px on both |
| TC-31 Character reveal on all text | Visual / i18n / accessibility | Open about.html; read DOM at 250 ms and 2.75 s; switch to ҚАЗ and repeat | Letters animate (808 letter spans), then plain text is restored; after switching, Kazakh text animates and is restored; scrambled headings and the name are excluded | **Pass** | DOM test: t1 808 spans, t2 0 spans + plain `<li>` text, t3 877 spans `lang=kk`, t4 0 spans + Kazakh text; 0 console errors |
| TC-32 v1.3 on live site | Deployed | Home → About on https://arsenbekeshov.freedev.app | `style.css?v=5`, `scrollbar-gutter: stable`; brand at 460.5 px on both pages; 808 letter spans then plain text; no console errors | **Pass** | DOM test on the live site |
| TC-33 Page-open smoothness | Performance | `tools/perf.html` loads a page in a 1280×800 frame in desktop Chrome and records frame times and long tasks for the first 3 s; long tasks also checked on the top-level page with effects on vs. off | No long tasks; almost no frames over 50 ms | **Pass** (after D-09 fix) | Education before: 16 frames > 50 ms, p95 77.8 ms, long tasks 88/95/62 ms → after: 0 frames > 50 ms, p95 22.2 ms, no long tasks. Projects 16 → 2, About → 1 (p95 22 ms). Top-level page: 1,299 letters animated, ~100 fps, 0 long tasks in 2 runs |
| TC-34 v1.4 on live site | Deployed / performance | Open Projects, Education, About and Home on https://arsenbekeshov.freedev.app; observe long tasks for 2.5 s | `style.css?v=7`; letters animate (1,299 spans on Projects); no long tasks on Education, About, Home | **Pass** | Live DOM test; only one 85 ms task on the very first (uncached) load after upload |
| TC-35 Reduced motion keeps gentle fades | Accessibility | `--force-prefers-reduced-motion` on about.html | Sections get the opacity-only reveal; no canvas, no tilt, wave or decoding | **Pass** | Headless DOM: 5 `reveal` elements, no `<canvas>` |
| TC-36 Contact logos | Navigation / accessibility | Header on all pages at 375 / 768 / 1920 px; Contact page | GitHub, LinkedIn, Telegram and Email logos at the top right after the languages; each link has a translated accessible name (e.g. "GitHub (жаңа бетте ашылады)"); fits in two rows on 375 px | **Pass** | `docs/evidence/v6_header_mobile_kk.png`, `v6_contact_kk.jpg`; DOM test of link names |
| TC-37 v1.5 on live site | Deployed | Open https://arsenbekeshov.freedev.app/education.html | `style.css?v=9`; 4 logo links (GitHub, LinkedIn, t.me/seerofeem, mailto) with icons; sections revealed; no console errors | **Pass** | `docs/evidence/v6_deployed_education_logos.jpg` |
| TC-38 Header in every language | Responsive / i18n | Switch EN → RU → KK at 1920 px; harness at 1000 and 375 px in Russian | Logos stay at the top right, on the same row as the name, in all languages; compact layout below 1080 px | **Pass** (after D-11 fix) | Before: RU needed 985 px of 984 → logos wrapped under the name. After: same row in en/ru/kk (header 71 px), also verified on the live site (`style.css?v=11`); `v7_header_desktop_ru.jpg`, `v7_header_1000_ru.png`, `v7_header_375_ru.png` |
| TC-39 Email links | Usability | Header email icon on every page and the address on the Contact page | Both open a new Gmail message to arsbekeshov@gmail.com in a new tab (works without a mail app); no extra buttons | **Pass** | Live site `style.css?v=15`: header icon and Contact address are Gmail compose links, 0 `mailto:` links |
| TC-19 Manual user test with another person | Usability | A fellow student, without knowing the assignment brief, used every page at laptop (1024 px) and phone (375 px) width in all three languages and wrote a review | Pages, language switching, menu, mobile layout and accessibility work without help; defects and suggestions recorded | **Pass** (7/10) | Written peer review (kept by the author); findings and decisions in `07_ai_workflow_review.md` §7.4 |

## 6.3 Requirements traceability
| Acceptance criterion | Requirement(s) | Test(s) | Result |
|---|---|---|---|
| AC-01 Overview visible on mobile | FR-01, NFR-01 | TC-07 | Pass |
| AC-02 Language switch updates text, title, lang | FR-02, NFR-08 | TC-02, TC-03, TC-05, TC-06 | Pass |
| AC-03 Language persists | FR-02 | TC-04 | Pass |
| AC-04 Education history shown | FR-03 | TC-01, TC-18 | Pass |
| AC-05 Subjects with descriptions | FR-04 | TC-06, TC-18 | Pass |
| AC-06 Projects with tech, safe external links | FR-06, NFR-05 | TC-11 | Pass |
| AC-07 No horizontal scroll, mobile menu | NFR-01, NFR-02 | TC-07, TC-08, TC-09 | Pass |
| AC-08 Contact links and privacy statement | FR-08, NFR-04 | TC-01, TC-14 | Pass |
| AC-09 Keyboard, skip link, alt text | NFR-03 | TC-10 | Pass |
| AC-10 Custom 404 | FR-10 | TC-17 | Pass |

## 6.4 Defects found and corrected
| ID | Found by | Defect | Correction | Commit |
|---|---|---|---|---|
| D-01 | Screenshot review (TC-08) | Top padding of `<main>` was ignored: the `.container` class shorthand `padding` overrode the `main` element rule, so the photo touched the header | Selector changed to `main.container` | included in first usable version |
| D-02 | Screenshot review (TC-07) | Mobile screenshot looked clipped at 390 px | Investigation showed the clipping came from headless Chrome's minimum window width, not the site; added `tools/viewport.html` harness to measure real overflow (none) | `tools/viewport.html` |
| D-03 | Agentic review R-2, verified on host | The privacy statement said "no cookies", but InfinityFree's anti-bot page sets a `__test` cookie (6 h) | Privacy text and footer changed in all 3 languages to disclose the host cookie | `fix: disclose host security cookie in privacy statement` |
| D-05 | Self-review of iteration 3 | The reveal effect used `transform`, which cancelled the card hover tilt; the typing line restarted once when the English dictionary loaded | Reveal moved to the separate `translate` property; typing skips a restart when the text is unchanged | `feat: gradient palette and animations (iteration 3)` |
| D-12 | Author | Clicking the email link did nothing | The site link was correct (`mailto:`, not covered, no script blocking it). Windows on the author's computer opens mailto links in Outlook desktop (`Outlook.URL.mailto.15`), which is not set up. v1.7 added a copy note and Copy / Write in Gmail buttons, which the author rejected as visually poor (v1.8 reverted them). v1.9: the top-right email icon opens Gmail's compose window in a new tab, which works without a mail app; v1.10: the address on the Contact page does the same, at the author's request | `feat: email copy and Gmail fallback` → `revert: plain mailto links` → `fix: header email icon opens Gmail compose` → `fix: contact email opens Gmail compose` |
| D-11 | Author | After switching to Russian, the logos jumped under the name | The Russian menu is longer: the bar needed 985 px but had 984, so it wrapped. Fixed: the top bar may be up to 1216 px wide (76rem), and below 1080 px it uses the compact layout (menu button, languages and logos together on the right) | `fix: keep header logos top right in every language` |
| D-10 | Manual user test (a friend on a Windows computer) | The friend saw no animations at all | Most likely cause: the computer reports `prefers-reduced-motion: reduce` (Windows "Animation effects" off), and the site switched every effect off. New policy: movement stays off for these visitors, but the letter fade and the opacity-only section reveal run, because fades do not move anything | `feat: contact logos in header; keep fades under reduced motion` |
| D-09 | Author ("lagging when I go between sections"); measured with `tools/perf.html` | Opening a page stuttered for ~1–2 s | Causes: (1) the letter reveal animated opacity + blur + transform on ~800 inline-blocks, i.e. one GPU layer per letter; (2) the background blobs used `filter: blur(80px)` while moving; (3) the spotlight repainted a full-screen gradient on every mouse move, plus an animated `hue-rotate`; (4) `backdrop-filter` re-blurred the moving background under the header every frame; (5) the canvas drew one stroke per line at 2× pixel ratio. Fixes: colour-only letter animation; gradient blobs without filter; spotlight moved with `translate`; no backdrop blur; batched canvas drawing at 1× and 70 points max; pointer effects start 350 ms after load; cross-page fade with the View Transitions API. A bisection with per-feature switches then showed the remaining 70–108 ms long task came only from the letter split: fixed by 40 shared delay classes instead of an inline style per letter (style sharing), no word wrappers, and one block per frame starting after the first paint | `perf: remove load jank`, `perf: split letters one block per frame` |
| D-08 | Author (manual check) | The home page and the name in the header jumped slightly sideways when moving between pages | Cause: the home page has no scrollbar and the other pages do, so the centred layout shifted by half the scrollbar width (7.5 px). Fixed with `scrollbar-gutter: stable`; fonts are now preloaded, so the name no longer changes font while loading | `fix: stop layout shift between pages; character reveal on all text` |
| D-07 | Self-review of iteration 4 | Decoding all card titles at once (6–8 headings) looked noisy | Scramble limited to page and section headings (`main h2:not(.card h2)`) | `feat: interactive background, name font and text effects (iteration 4)` |
| D-06 | Deployed test of iteration 3 | After upload, a browser that had visited before used the cached old `style.css` with the new HTML: the hero line appeared twice and the old green colours showed | Asset URLs versioned (`style.css?v=3`, `i18n.js?v=3`, `effects.js?v=3`), as review finding R-6 had suggested; verified on the live site | `fix: version CSS/JS URLs to bust stale cache` |
| D-04 | Agentic review R-1 | A shared `?lang=` link overrode the visitor's later choice on reload | Saved and removed from the URL | `fix: apply agentic review findings` |

## 6.5 Security and dependability review
| Area | Status |
|---|---|
| HTTPS | Forced by `.htaccess` rewrite. InfinityFree covers free subdomains with a system-wide certificate. |
| Input validation | The site has no forms and no server-side code. The only input is the `?lang=` parameter, which is validated against a whitelist (`kk`, `ru`, `en`). Text is inserted with `textContent`, never `innerHTML`, so dictionary content cannot inject markup. |
| Secret handling | No secrets exist in the code. FTP/hosting passwords are never stored in the repository (`.gitignore` blocks `.env` and FTP credential files). The hosting password was generated by InfinityFree and is not recorded anywhere in the submission. |
| Authentication | Not used (see DD-03). |
| Security headers | CSP `default-src 'self'`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| Graceful failure | If JS is off, all text shows in English and the nav is visible. If a dictionary fails to load, the page falls back to English (TC-12). |
| Backup of sources | Full source in the GitHub repository https://github.com/seerofeem/tsis1-personal-website plus the local copy; release tagged `v1.0`. |
