# 03 — AI Evidence: Software Engineering TSIS #01

**Student:** Arsen Bekeshov · **Project:** trilingual personal website · **Public URL:** https://arsenbekeshov.freedev.app

## AI-use record
| Field | Value |
|---|---|
| Vibe-coding tool / platform | **Claude Code** (Anthropic), command-line agent on Windows 11 |
| Model (visible in the tool) | Claude Opus 5.5 (`claude-opus-5-5`) |
| Helper agents | Claude Code reviewer sub-agent (`cavecrew-reviewer`); Claude in Chrome browser extension |
| Date | 06.12.2026 (one working session) |
| Subscription | No subscription bought for this assignment |
| Full transcript | Claude Code stores the full session log locally (`~/.claude/projects/…/<session>.jsonl`); it can be shown during the demonstration |

| # | Stage | Prompt summary | Output used | Problems found | Changes made | Verification |
|---|---|---|---|---|---|---|
| E1 | Planning | Read the folder, plan the task with my consultation | Task breakdown T1–T8, stack choice, deliverable list | AI could not know my private preferences | I chose the stack, contact method, photo and deliverables | Plan checked against the brief's 8 tasks and submission list |
| E2 | Requirements / content | My hobbies and plans; "grill me" for the rest | Interview questions about extracurriculars, achievements, wording of plans, checkpoints | Plan "job abroad" contradicted my profile ("won't relocate") | Reworded to "remote for international companies or abroad" | Every content item checked against my CV |
| E3 | Implementation | Implementation brief with requirements, constraints and content | Full first version: 6 pages, CSS, JS, 3 dictionaries, .htaccess, check script | AI-proposed subject list inferred from folder names | I confirmed the subject list; proofread KK/RU | `tools/check_i18n.py` passed; local browser tests |
| E4 | Debugging | Screenshots of first version | Diagnosis of 2 layout issues | One "bug" was a headless-browser artifact | Fixed real CSS bug; built a viewport harness to measure overflow | Harness showed scrollWidth 375 = OK |
| E5 | Testing / deployment | "I signed up… do the rest… make it public" | Public GitHub repo, hosting account, upload, deployed tests | CAPTCHA could not be passed by AI; host sets a cookie | I solved the CAPTCHA myself; privacy text corrected | Deployed tests TC-15–TC-18 passed |
| E6 | Review | Agentic review against requirements, security, a11y, maintainability | 14 findings | Some suggestions were wrong for this host | 9 accepted, 1 corrected, 3 rejected, 1 deferred | Each finding checked by code reading / browser test |
| E7 | Refactoring | Apply accepted review findings | Fixes in JS, CSS, .htaccess, check script | Fix for R-1 had to keep shared links working | Stored + stripped `?lang=` | DOM tests `afterSharedLink`, `afterRace` |
| E8 | Redesign (after launch) | Red/blue/purple style and more animations, "grill me" | Palette, animated background, scroll reveal, typing line, hover tilt | Reveal cancelled the hover tilt; typing restarted once; reveal looked broken in headless screenshots | Moved reveal to `translate`; skip duplicate typing; verified in real Chrome | TC-20 – TC-23 |
| E9 | Interactive layer | Mouse-reactive background, text effects, beautiful font for the name | Unbounded font (self-hosted, OFL), spotlight, parallax, particle net, letter wave, scramble, magnetic buttons | Font coverage for Kazakh unknown; scramble on all card titles too noisy | Checked glyphs visually; limited scramble to section headings | TC-25 – TC-28 |
| E10 | Bug fix + polish | Name/header shifts between pages; letter-appearing effect on all text | Diagnosis by measurement; character reveal | The cause was not the font but the scrollbar | `scrollbar-gutter: stable`; font preload; letter spans restored to plain text | TC-30, TC-31 |
| E11 | Performance debugging | "lagging when I go between sections" | Measurement harness, 5 causes found and fixed | First attempt to measure in background tab gave 1 fps (throttling), headless gave no frames | Measured in a foreground tab; before/after numbers | TC-33 |
| E12 | User feedback + feature | Friend sees no animations; contact logos in the top bar | Diagnosis (reduce-motion setting), new motion policy, logo links | Placement and Telegram username were unclear | Asked; placed at the top right after the languages | TC-35, TC-36 |
| E13 | Bug report + revert | mailto not working; then remove the added buttons | Root cause on the PC (Outlook not set up); fallback added, then reverted | Fallback buttons looked bad to me | Restored previous files from git; limitation documented | TC-39 |
| E14 | External review triage | Summarise a peer review; check it against the brief; apply only compatible suggestions | 3 rejected (conflict with brief), 5 accepted, 1 kept by author, 2 deferred | Reviewer did not know the brief | Brief given priority; decisions documented in §7.4 | TC-19 |

---

## E1 — Planning
**Prompt (exact, from me):**
> check the inside of folder and make task step by step with my consultation wherever needed

**Response (exact text shown by Claude Code):**
> Folder has one file: the TSIS #01 brief (55 slides). Task: build a vibe-coded personal website in Kazakh, Russian and English. Host it on InfinityFree over HTTPS. Submit 4 items: `01_Report.pdf`, a repo link, `03_AI_Evidence.pdf`, `04_Demo.txt`. The 8 tasks run T1–T8: requirements, privacy, UML, code, i18n, tests, AI review, launch.
>
> **Deadline is today, 2026-12-06 23:59:59.** Scope must stay tight.
>
> Before I plan, I need some decisions from you.

It then asked four multiple-choice questions:
1. *Which tech stack should the site use? InfinityFree supports static files and PHP, but not Node servers.* Options: Static HTML/CSS/JS (Recommended) · PHP + i18n arrays · Tailwind via CDN + static. **My answer: Static HTML/CSS/JS.**
2. *What is the state of hosting and the repo right now?* **My answer: Have GitHub account.**
3. *How should I get your personal content…?* **My answer: "check in ai-job-search folder".**
4. *Which deliverables should I produce besides the website?* **My answer: 01_Report, 03_AI_Evidence, 04_Demo.txt + README/AGENTS.md.**

After finding my profile, it said:
> Profile found in `ai-job-search/.claude/skills/job-application-assistant/01-candidate-profile.md`, plus your CVs. They cover KBTU, NIS, projects, skills, languages and the Huawei certificate. The site will leave out your phone, GPA and birth date, because the brief forbids publishing private identifiers and grades.
>
> Some content the brief requires is still missing.

It asked about hobbies, subjects (proposing a list inferred from my Desktop folders), the contact method and the photo. I chose: inferred subject list, Email + LinkedIn + GitHub, use the photo. It then wrote a 10-step plan with consultation points (⏸) and created the T1 requirements.

**My evaluation:** Good start. The agent read the brief before doing anything and asked the questions only I could answer. It correctly kept my phone number, birth date and GPA off the site without being told. Weak point: it inferred subjects and hobbies from file names. That is a guess, so I had to verify it, and I did.

---

## E2 — Requirements and content interview
**Prompt (exact):**
> ok, hobbies are gym and video games competition multiplayer, exploring ai, future plans find a good job abroad with AI implementation and usage grill-me for other

**Response (exact):** The agent interviewed me with multiple-choice questions:
1. *Extracurricular activities: which of these did you actually do?* Options: Hackathon (it had found a `hackathon/` folder) · Freelance as extracurricular · Teaching English · Esports tournaments. **I chose: Hackathon, Freelance, Teaching English.**
2. *Which achievements should the site show publicly?* IELTS 7.0 · Huawei certificate · Grades bot: 200+ users · AID co-founder + IRONMACE. **I chose the first three.**
3. *Your future plan is a good job abroad doing AI implementation, but your profile says you won't relocate. How should the site word it?* Remote for foreign company · Relocate abroad · Both + AID. **I chose: Remote for foreign company.**
4. *Did you attend any teacher checkpoints?* **I answered that I attended all of them.**

It then read the hackathon folder and reported:
> Found a hackathon in `hackathon/`: **More Than A Hack 2027** (Mobile World Capital), with a football ball-possession detection task. Two details still need your input.

and asked how to describe participation (**I chose: participant, finished**) and the checkpoint feedback (**I chose: approved, no changes**).

**My evaluation:** Very useful. The agent spotted a real contradiction between my plan ("job abroad") and my profile ("not willing to relocate") and made me decide on the wording instead of choosing for me. It also refused to invent the teacher's checkpoint feedback. Weak point: it promised to fill in the checkpoint dates but could not know them, so I have to add them myself.

---

## E3 — Implementation (first version)
**Prompt (exact implementation brief, saved in `docs/initial_prompt.md`):**
> Build the first version of my personal website in `site/` from the requirements (FR-01..FR-10, NFR-01..NFR-08), content/privacy rules and design in `docs/`.
> Constraints: static HTML/CSS/JS only (InfinityFree hosting, no build step, no frameworks, no CDN, no inline scripts so a strict CSP works).
> Pages: index, education, projects, about, contact, 404. Same header, nav, language switch (ҚАЗ | РУС | ENG) and footer on every page.
> i18n: every translatable element gets `data-i18n="key"` (attributes via `data-i18n-attr="attr:key"`); English text stays inline as fallback; dictionaries in `site/i18n/{en,ru,kk}.json`; `js/i18n.js` detects language (?lang → localStorage → browser → en), sets `<html lang>`, title and meta description, persists choice, fails gracefully to English.
> Accessibility: skip link, visible focus, aria-current on nav, aria-expanded mobile menu, aria-pressed language buttons, alt text, contrast ≥ 4.5:1, prefers-reduced-motion.
> Content: only facts from my profile; omit phone, birth date, GPA, client names; no invented numbers. Hobbies: gym, competitive multiplayer games, exploring AI. Extracurricular: More Than A Hack 2027 hackathon (finished), freelance + AID startup, teaching English. Achievements: IELTS 7.0, Huawei certificate, grades bots used by 200+ students. Plans: graduate KBTU 2028, work remotely as an AI engineer for international companies implementing AI in business. Subjects: OOP (Java), Software Design & UML, Databases, Operating Systems, Cloud & DevOps, Machine Learning, Data Science, Fuzzy Logic & Neural Networks.
> Also add `.htaccess` (HTTPS redirect, 404, UTF-8, security headers) and a check script that verifies every `data-i18n` key exists in all three dictionaries.

**Response (first usable output):** commit `058ef96 feat: first vibe-coded version of site` with `site/*.html`, `css/style.css`, `js/i18n.js`, `i18n/{en,ru,kk}.json` (122 keys each), `.htaccess`, `img/` and `tools/check_i18n.py`. The agent stripped EXIF metadata from my photo before adding it, and reported:
> Static checks pass: 6 pages × 122 keys × 3 languages. Next, a browser check.

**My evaluation:** The output was usable immediately and followed the constraints (no CDN, no inline scripts). Because the brief contained the requirements and the privacy rules, the generated content stayed factual. The agent itself removed "IELTS Academic" before committing, because my profile does not say which IELTS module I took. I proofread all Kazakh and Russian text myself and approved it ("kz and ru good").

---

## E4 — Debugging
**Prompt:** the agent's own screenshot test of the first version (screenshots `local_home_en_1280.png`, `local_home_kk_390.png`) was the input.

**Response (exact):**
> Two issues found. First, `.container`'s `padding` overrides `main`'s top padding because of CSS specificity, so the photo sits right against the header. Second, at 390 px the page is clipped. Headless Chrome may have a minimum width, so I'm checking that with Playwright.

When Playwright was not installed:
> No Playwright available. Using an iframe harness to emulate 375 px instead.

and after the harness:
> 375 px: no overflow, and Kazakh letters render. The earlier clipping came from headless Chrome's minimum window width, not from the site.

**My evaluation:** A good example of debugging carefully instead of patching blindly. The first issue was a real CSS specificity bug (fixed with `main.container`). The second looked like a bug but was a limitation of the test tool, and the agent proved that by measuring `scrollWidth` instead of "fixing" working CSS. The harness `tools/viewport.html` is now part of the test tools.

---

## E5 — Testing and deployment
**Prompt (exact):**
> i signed up in infinityfree on chrome else do by yourself, kz and ru good, yeah make public

**Response (exact, excerpts in order):**
> Repo is live: https://github.com/seerofeem/tsis1-personal-website. Next, InfinityFree through Chrome.

> InfinityFree is showing a **"Please confirm that you are human"** CAPTCHA. I'm not allowed to complete CAPTCHAs, so you need to do this step.

After I solved it, the agent chose the subdomain, created the hosting account (the password was generated by InfinityFree, and the agent did not type or store it), checked SSL and uploaded the site:
> Free subdomains already have a system-wide SSL certificate, so there's nothing to request.

> The site is live at https://arsenbekeshov.freedev.app. The HTTP→HTTPS redirect works. The `?i=1` in the URL is the trace of InfinityFree's anti-bot challenge, which sets a cookie.

> The host's anti-bot challenge sets a `__test` cookie that lasts 6 hours, which confirms review finding R-2. The footer and privacy text claim "no cookies", so I'm correcting them in all 3 languages.

> All 13 files return 200 on the host, and the new privacy text is live in Kazakh. The one console error came from my own injected iframe test, not from the site.

**My evaluation:** Deployment worked, and the agent respected security boundaries: it did not try to bypass the CAPTCHA and never handled my passwords. The most valuable result was finding the host's cookie, which made my privacy statement false. I would not have noticed that without testing the live site. One test (iframe-based) failed because of our own `X-Frame-Options: DENY` header. The agent recognised that this is correct security behaviour, not a bug, and switched methods.

---

## E6 — Agentic code review
**Prompt (exact, sent to the reviewer agent):**
> Review the static personal website in C:\Users\Arsen\Desktop\software engineering tsis1 against its requirements, security, accessibility and maintainability. Context files: docs/01_requirements.md (FR-01..FR-10, NFR-01..NFR-08, AC-01..AC-10), docs/02_content_privacy.md (privacy rules), docs/03_design.md (architecture), AGENTS.md (conventions). Code: site/*.html, site/css/style.css, site/js/i18n.js, site/i18n/{en,ru,kk}.json, site/.htaccess, tools/check_i18n.py. Hosting is InfinityFree (Apache, free plan). Do NOT edit files. Report findings one per line: path:line: severity (high/medium/low): problem. fix. Cover at least: requirement gaps, JS correctness/edge cases (e.g. ?lang= param persistence, fetch failure, 404 page at nested paths), CSP/.htaccess correctness on shared hosting, WCAG issues (contrast in both themes, focus, aria, lang attributes, screen-reader output), privacy leaks, maintainability (duplicated header markup across 6 pages). Give 8-15 findings, most severe first.

**Response (complete, as returned by the reviewer):**
```
site/js/i18n.js:35: 🔴 bug (high): `?lang=` is read but never stored, and nav links drop it. A shared `index.html?lang=ru` followed by a click on Projects falls back to localStorage or browser language. The switch handler (lines 119-123) also never updates the URL, so a reload keeps the old `?lang=` value (line 36 beats line 38) and undoes the visitor's choice. Fix: on load, write a valid URL `lang` to localStorage and strip it with `history.replaceState`; on click, replace the URL `lang` too. `?lang=KK` is silently ignored (line 36), so lowercase the value first.
site/.htaccess:27: 🟡 risk (medium): The free host may inject its own scripts and cookies into HTML. A strict CSP would then block them, and the footer claim "No cookies, no tracking." (index.html:72, contact.html:66, privacy.text in en.json:123) becomes false. Verify on the live URL: check the console for CSP errors and the response headers for Set-Cookie. Fix: if the host injects anything, disclose it in the privacy text or move hosts.
site/js/i18n.js:87: 🟡 risk (medium): Race. Each `setLanguage` call resolves its own fetch, so the last response wins, not the last click. Clicking RU then KK quickly can leave RU on screen while KK is stored and pressed. Fix: keep a request counter (`var seq = 0; var my = ++seq;`) and skip `applyTranslations` when `my !== seq`.
site/css/style.css:160: 🟡 risk (medium): Focus ring clipped (WCAG 2.4.7). `.lang-switch` has `overflow: hidden`, which clips the 3px outline at offset 3px (lines 58-62) on the outer ҚАЗ and ENG buttons. Fix: drop `overflow:hidden` and round the first and last button corners instead, or set `outline-offset: -3px` on `.lang-switch button`.
site/index.html:31: 🟡 risk (medium): Screen-reader output (WCAG 4.1.2, 2.4.x). The buttons are named "ҚАЗ", "РУС", "ENG", which are not expanded into Kazakh, Russian or English. A language change is never announced: there is no live region and focus stays put (i18n.js:77-80). Fix: add native `aria-label` values ("Қазақша", "Русский", "English") and a visually-hidden `aria-live="polite"` region that `applyTranslations` fills. Same markup on all 6 pages.
site/.htaccess:33: 🟡 risk (medium): CSS and JS are cached for 7 days (lines 33-34) and the URLs are not versioned (`css/style.css`, `js/i18n.js` in index.html:9-10). After a deploy, visitors run stale CSS and JS against new HTML and JSON, so new `data-i18n` keys can fail silently. Fix: add `?v=N` to the asset URLs and/or cut the CSS/JS max-age to 1 hour, to match the JSON.
site/404.html:17: 🟡 risk (medium): Maintainability. The header and footer are copied into 6 pages with no shared source. They have already drifted: 404.html uses absolute hrefs (lines 19, 26-30) and has no `aria-current`. Nothing in `check_i18n.py` compares them. Fix: have `check_i18n.py` extract and diff the header and footer blocks across pages, or add a generator in `tools/`. Do not add runtime includes, since CSP and AGENTS forbid inline script.
README.md:42: 🟡 risk (medium): Missing deliverables. README points to `docs/06_testing.md`, which does not exist. `docs/01_requirements.md:21` points to `03_AI_Evidence`, which is also missing. AGENTS.md:27 requires 375 px checks, but the only mobile evidence is 390 px (`docs/evidence/local_home_kk_390.png`). Fix: add the missing docs and a 375 px screenshot, or fix the references.
tools/check_i18n.py:153: 🟡 risk (medium): Privacy check gaps. The phone regex needs a leading `+7` or `7`, so the Kazakh local form `8 7xx …` passes. The GPA check is English-only (line 155), so Russian and Kazakh grade terms pass. The scan (line 157) skips `img/`, so EXIF or GPS metadata in `arsen.jpg` is never checked. Fix: match `[78]`, add ru/kk grade terms, and scan image metadata. I grepped `arsen.jpg` for GPS/Exif/Make/Model and found nothing, so this is a gap in the check, not a leak now.
site/js/i18n.js:91: 🔵 nit (low): On fetch failure, the catch falls back to English (lines 91-94) but `localStorage` keeps `kk` (line 121). The ENG button shows pressed, with no message, and a reload retries silently. Separately, the 1 s `REVEAL_TIMEOUT_MS` (lines 13, 131) lets a slow fetch flash English and then swap. Fix: show a short notice or skip the store on fallback, and raise the timeout or accept the flash.
site/.htaccess:25: 🔵 nit (low): Security (HSTS). Without HSTS, the first plain-HTTP visit can be downgraded before the 301 runs. Fix: after HTTPS is confirmed on the subdomain, add `Header always set Strict-Transport-Security "max-age=31536000"`. Do not add `includeSubDomains` on a shared host.
site/.htaccess:16: 🔵 nit (low): `Options -Indexes` (line 19) makes directory URLs such as `/img/` or `/css/` return a 403 from the host, not the custom 404. FR-10 and AC-10 expect the custom page. Fix: add `ErrorDocument 403 /404.html`. The status stays 403, so check it on the live host.
site/css/style.css:13: 🔵 nit (low): WCAG 1.4.11. `--border` is about 1.2:1 on `--bg` (light), and `#2e3034` on `#141517` is about 1.4:1 (dark). Those are the only edges of `.menu-toggle` and `.lang-switch`. Text and fill still identify the controls, so this is marginal. Fix: use `--muted` for control borders. Text contrast passes in both themes: muted 7.0 and 8.8, accent 6.1 and high, focus 5.4.
site/projects.html:46: ❓ question: "closed deal" (line 46) and "floods of grade requests" (line 51) are outcome claims. Need the author's confirmation before publishing, per R-04 (no invented claims).
totals: 1🔴 8🟡 4🔵 1❓
```
(Paths shortened from absolute to repository-relative.)

**My evaluation:** This was the most valuable exchange. The review found a real high-severity logic bug (R-1), a real race condition (R-3), and a privacy risk (R-2) that turned out to be true on the live host. It was also wrong or too strong in places. HSTS is dangerous on a certificate I do not control. The border-contrast point misreads WCAG 1.4.11, since the controls are identified by their text. The live-region suggestion would add noise for screen-reader users. My decisions for all 14 findings, with reasons and evidence, are in `docs/07_ai_workflow_review.md` (9 accepted, 1 corrected, 3 rejected, 1 deferred).

---

## E7 — Refactoring (applying the review)
**Prompt:** the agent's triage of the review, approved by me as part of "do the rest by yourself".

**Response (exact):**
> The review is back: 1 high, 8 medium, 4 low, 1 question. I'm sorting each finding into accept, correct or reject, and applying the fixes.

> Both fixes work: a shared `?lang=RU` link is saved and removed from the URL, and quick successive clicks end on the last choice.

Commit `fix: apply agentic review findings`:
```
- persist and strip ?lang= URL parameter, accept any case
- ignore stale dictionary responses after fast language clicks
- keep language button focus ring inside the group
- name language buttons in their own language for screen readers
- show friendly page for 403, shorten CSS/JS cache to 1 hour
- check header/footer drift and more private-data patterns
```
DOM test after the fix:
```
afterSharedLink: { lang: "ru", stored: "ru", url: "http://127.0.0.1:8765/index.html" }
afterRace:       { lang: "en", stored: "en", h1: "Hi, I'm Arsen" }
```

**My evaluation:** The fixes were small and targeted, each with a comment pointing to the review ID, and each was tested before commit. One honesty issue appeared in the review documentation. The agent first wrote that R-1 had been "reproduced", when it had only been confirmed by reading the code. It corrected the text itself before publishing. This is why I check AI-written evidence: claims about testing must match what was actually run.

---

## E8 — Visual redesign (after launch)
**Prompt (exact):**
> i want to improve style and animations  inside site with colors: red,blue, purple and more animations inside the site grill-me

**Response (exact):** the agent asked four multiple-choice questions:
1. *How should red, blue and purple be combined in the site's look?* Gradient accent (Recommended) · One color per section · Purple main + red/blue highlights. **I chose: Gradient accent.**
2. *Which background theme should the site use?* Dark only, neon glow (Recommended) · Follow system (light + dark) · Dark + manual toggle. **I chose: Follow system (light + dark).**
3. *Which animations do you want?* Animated gradient background · Scroll reveal · Typing effect on hero · Hover effects. **I chose all four.**
4. *How intense should the animations be?* Noticeable but calm (Recommended) · Bold / flashy · Subtle. **I chose: Noticeable but calm.**

Then:
> Decisions are set. I'll build them as iteration 3. Constraints still apply: text keeps WCAG contrast in both themes, the CSP stays strict (no inline styles or scripts), and everything turns off under "reduce motion". New file: `js/effects.js`.

During testing it reported:
> Fixing a conflict: the reveal transform would cancel the card hover tilt. Switching reveal to the separate `translate` property.

> Typing finishes. One issue remains: it restarts once when the English dictionary loads. Fix: skip the restart when the text is unchanged.

> In real Chrome it works. At 375 px the 2 hidden cards are below the frame's viewport and reveal on scroll, which is correct. The headless failure is a virtual-time artifact. I'm adding a print safety rule and testing reduced motion.

> Reduced motion works: no reveal classes are added and the full line shows at once.

**My evaluation:** The agent turned a vague style wish into four concrete decisions and kept the earlier requirements (contrast, CSP, reduced motion) instead of trading them for effects. It chose button colours by measured contrast, not by look. It also caught two of its own regressions before release. It did not "fix" the headless-only reveal problem by removing the animation; it confirmed in a real browser that the behaviour was correct. Some screenshot tools still capture content below the fold before it appears, which is noted as a limitation.

---

## E9 — Interactive background, text effects and display font
**Prompt (exact):**
> more style for the background like when i move mouse there is a movement of colors and play with text make it more actions generally palitre is good stylish the Арсен Бекешов with beatiful font on homepage

**Response (exact):** the agent asked four questions:
1. *Which font style for the big "Арсен Бекешов" name on the homepage? The font must contain Cyrillic and Latin. It will be self-hosted, because the CSP blocks Google Fonts.* Unbounded (Recommended) · Playfair Display · Comfortaa · Russo One. **I chose: Unbounded.**
2. *What should the background do when you move the mouse?* Color spotlight follows cursor · Blobs drift toward mouse · Interactive particle net · Card spotlight. **I chose all four.**
3. *Which text effects ("play with text")?* Name letter wave · Scramble/decode headings · Gradient follows cursor · Magnetic buttons + nav. **I chose all four.**
4. *Downloading the font: is it OK to download one font file (about 30–60 KB, .woff2, from the official Google Fonts / Fontsource OFL source) into site/fonts/, and include its OFL licence in the repo?* **I chose: Yes, download it.**

During the work it reported:
> The `cyrillic-ext` file is only 1.8 KB, which is suspicious. Checking whether it really contains the Kazakh letters.

> The font covers all Kazakh letters (ә ғ қ ң ө ұ ү һ і) in the same style. So Unbounded goes on the name, the brand and all page headings.

> Scramble, aria-label, quick language switching and the name rebuild all behave correctly.

> The scramble also runs on every card title (Education, Projects), so 6 to 8 headings decode at once, which is too noisy. I'm limiting it to page and section headings.

**My evaluation:** The agent asked before downloading third-party files and kept the licence with the font. It did not trust the font file blindly: when a subset looked too small, it rendered the Kazakh letters to prove coverage before using the font on headings. Accessibility was kept: the animated name and decoding headings expose the real text to screen readers, and all effects stop under *reduce motion*. It also judged the visual result itself and toned down an effect I had asked for (scrambling every card title) because it was too noisy. I agree with that.

---

## E10 — Layout shift fix and character reveal
**Prompt (exact):**
> slight displacement of homepage with my name at top right when i go between sections other look fine and can you do an appearing char effect on all of the text inside site so it would be perfect

**Response (exact, excerpts):**
> Cause confirmed. Home is the only page short enough to have no scrollbar, so on Windows the 15 px scrollbar appears and disappears between pages, and the whole layout, header and name included, jumps 7.5 px sideways. Fix: `scrollbar-gutter: stable`, plus font preloading so the name doesn't swap fonts. Then the character effect.

> Next, the character effect. Every text block appears letter by letter (fade + blur + rise) as it scrolls into view and after a language switch. Afterwards the original text is restored, so translations and screen readers are unaffected.

> It works: 808 letters animate, then turn back into plain text, and the same happens in Kazakh after a switch. No console errors.

**My evaluation:** The agent did not guess at the bug. It measured the header position on two pages (468 px vs 460.5 px) and found the real cause, the scrollbar, before changing anything. That gave a one-line fix. For the letter effect it chose a design that leaves the page as normal text after the animation. This matters for my three-language switcher and for screen readers. It also changed `i18n.js` so the animation is not interrupted on load.

---

## E11 — Performance debugging
**Prompt (exact):**
> lagging when i go between sections

**Response (exact, excerpts):**
> Measuring where the lag comes from before changing anything: network vs rendering.

> The network is fine (TTFB 118 ms, everything cached), so the lag is rendering. There's also one 107 ms long task on load. The extension can't measure frame rate because Chrome throttles that tab, so I'm writing a measurement harness that runs in headless Chrome, and taking a baseline first.

> The baseline confirms jank: in the first 3 s after opening a page, 16 frames take over 50 ms, the worst takes 167 ms, and there are 3 long JS tasks (88, 95 and 62 ms).

> A large improvement: slow frames dropped from 16 to 2, the long JS tasks are gone entirely, and the 95th-percentile frame went from 78 ms to about 30 ms. The one remaining slow frame is the page's first paint.

> The bisection points clearly to the letter splitting (`off=chars` → no long tasks). The JS itself is sliced now; the cost is the browser restyling about 800 new spans, each with its own inline style, so no two can share a computed style. Fix: quantize the delays into about 40 shared CSS classes and drop the extra word wrappers.

> These numbers are noisy: the screenshot I take right after loading (to bring the tab forward) creates long tasks of its own. Remeasuring without screenshots, 3 runs per variant.

> Final numbers on Education: 0 frames over 50 ms (was 16), 95th percentile 22 ms (was 78), no long tasks (was 3).

**My evaluation:** This was proper debugging: measure, find the causes, fix, measure again. The agent first ruled out the network with real timing data. When its first two measurement methods were unreliable (a throttled background tab, and headless Chrome not running frames), it said so instead of reporting fake numbers, and built a harness that works. The fixes kept the design I chose but changed how each effect is drawn. The before/after numbers are in TC-33. It also wrote performance rules into AGENTS.md so future changes don't bring the lag back.

---

## E12 — Friend's feedback and contact logos
**Prompt (exact):**
> my friend cant see the animations in the site https://arsenbekeshov.freedev.app/education.html i sent him this link, also make contacts as a logo of platforms and on the top bar on the left of the page

The agent's first reply (exact):
> Before I change anything, two things to settle. The likely reason your friend sees no animations: the site switches everything off when the device asks for reduced motion. That's the Windows "Animation effects" setting, iPhone "Reduce Motion", Android "Remove animations", or a battery-saver mode. Your contact logos also need a few decisions.

It asked about the friend's device (**Computer**), the reduced-motion policy (**Keep gentle fades**), the platforms (**GitHub, LinkedIn, Email, Telegram**) and the placement. I corrected myself: **"on the right top imean"**. It then asked where on the right exactly (**after the languages**), for my Telegram username (**@seerofeem**), and for permission to download the logos (**yes**).

**My evaluation:** The agent connected my friend's report to a real browser setting instead of assuming a bug, and asked me before changing an accessibility rule. When my placement request was unclear (I wrote "left" but meant "right"), it asked instead of guessing. It downloaded only small CC0 logo files after I approved, checked them for scripts, and recorded the trademarks in the licence table.

---

## E13 — Email link: fallback added, then removed on my request
**Prompts (exact):**
> mailto isnt working

> delete buttons please they look awful "copy" and "write gmail" leave only if i click email button i go straight to mailto, and leave contacts section with email as it was

**What happened:** The agent checked the live link (correct `mailto:`, clickable, not blocked). It then read the Windows setting and found that my computer opens mailto links in Outlook desktop, which is not set up. It added a copy-on-click note plus Copy and Gmail buttons (v1.7). I did not like how the buttons looked, so it restored the exact previous files from git (v1.8) and documented the mail-app dependency as a known limitation.

Follow-up prompt (exact):
> make a mailto button to send email cause its not working fix only one on top right and not in contacts section

The agent changed only the top-right email icon (all 6 pages) to open Gmail's compose window in a new tab and kept `mailto:` in the Contact section (v1.9). After my next prompt (exact: "same with email link on contacts section") the Contact address got the same Gmail link (v1.10).

**My evaluation:** Finding the real cause (my mail app, not the site) was useful. The added buttons solved the problem but did not fit my design, and the decision was mine. The agent reverted cleanly by restoring the earlier version from git, not by hand-editing, and kept the history in the defect log.

---

## E14 — Peer review triaged against the brief
**Prompts (exact):**
> check review inside folder this review was made without knowing of tech task make a quick summary and what would you recommend me to do next

> does this review conflict with task requirements? remember task req is more important

> hackathon ended/finished then go with suggestions that are not conflict with task req and do them, those that conflict - dont do

**Response (excerpt, exact):**
> Yes, two of his suggestions conflict with the brief and one partly does. The rest are compatible, and the most useful ones are actually backed by the brief.

The agent rejected moving off InfinityFree, a downloadable CV and hiding the language switch, each with the brief's wording as the reason. It applied the compatible fixes: accurate numbers, the hackathon organiser, links only to repositories it had checked were public and free of gated data, IRONMACE details from my CV, Open Graph, robots.txt and a sitemap. It used the review as the required manual test with another person (TC-19) and kept the reviewer anonymous.

**My evaluation:** A good example of putting requirements first. The agent did not apply everything a reviewer suggested. It checked each point against the assignment and explained the conflicts. Before linking repositories, it verified that they were public and that the hackathon repo did not contain the gated match data.

---

## Overall evaluation
- **What worked:** giving the agent requirements with IDs, a privacy table, AGENTS.md and the real profile (context engineering) produced factual content and code that met the constraints on the first try. Checkpoint questions kept me in control of every personal decision.
- **What did not:** the AI tends to infer facts from weak signals (folder names, shortcuts) and to phrase results more strongly than the evidence supports. Every such case needed my confirmation.
- **Security boundaries:** the agent never handled my passwords and did not bypass the CAPTCHA. The repository contains no secrets.
- **My responsibility:** I reviewed all content, approved all translations, and can explain every file in the repository.
