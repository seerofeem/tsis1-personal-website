# T7. AI Workflow and Agentic Code Review

## 7.1 Tools
| Tool | Model | Used for |
|---|---|---|
| Claude Code (CLI, Windows) | Claude Opus 5.5 (`claude-opus-5-5`) | Planning, requirements drafting, implementation, translation drafts, testing, deployment steps |
| Claude Code reviewer sub-agent (`cavecrew-reviewer`) | same model family | Independent code review against requirements, security, accessibility and maintainability |
| Claude in Chrome (browser extension) | — | DOM tests on the local site and work in the InfinityFree dashboard |

Vibe-coding platform: **Claude Code**. No paid subscription was bought for this assignment.

## 7.2 Context engineering
The agent was never given a vague "make me a website" prompt. Each step got:
- **Requirements:** `docs/01_requirements.md` with stable IDs (FR/NFR/US/AC), referenced in prompts and commits.
- **Repository map and rules:** `AGENTS.md` (structure, constraints, conventions, acceptance criteria) and `README.md`.
- **Constraints:** InfinityFree static hosting, no frameworks/CDN, CSP-safe markup, privacy classification from `docs/02_content_privacy.md`.
- **Relevant files only:** the source profile/CV for facts, the design doc for architecture, and the exact files under review.
- **Human decisions at checkpoints:** stack, contact method, photo, hobbies, plans, hackathon wording and translations were decided or confirmed by the author through structured questions (see 03_AI_Evidence).

## 7.3 Agentic review
**Prompt (exact):**
> Review the static personal website in C:\Users\Arsen\Desktop\software engineering tsis1 against its requirements, security, accessibility and maintainability. Context files: docs/01_requirements.md (FR-01..FR-10, NFR-01..NFR-08, AC-01..AC-10), docs/02_content_privacy.md (privacy rules), docs/03_design.md (architecture), AGENTS.md (conventions). Code: site/*.html, site/css/style.css, site/js/i18n.js, site/i18n/{en,ru,kk}.json, site/.htaccess, tools/check_i18n.py. Hosting is InfinityFree (Apache, free plan). Do NOT edit files. Report findings one per line: path:line: severity (high/medium/low): problem. fix. Cover at least: requirement gaps, JS correctness/edge cases (e.g. ?lang= param persistence, fetch failure, 404 page at nested paths), CSP/.htaccess correctness on shared hosting, WCAG issues (contrast in both themes, focus, aria, lang attributes, screen-reader output), privacy leaks, maintainability (duplicated header markup across 6 pages). Give 8-15 findings, most severe first.

**Result:** 14 findings: 1 high, 8 medium, 4 low, 1 question. Every important finding was checked by hand before acting (verification column).

| ID | Finding (summary) | Sev. | Decision | Verification / reason | Evidence |
|---|---|---|---|---|---|
| R-1 | `?lang=` is read but never stored; a reload keeps a stale URL language and overrides the visitor's click; uppercase `?lang=KK` is ignored | High | **Accepted** | Confirmed by reading the code: `detectLanguage()` checked the URL before `localStorage` and the click handler never changed the URL, so after a click on ENG a reload of `?lang=ru` would return to Russian. Fix: save the URL language, remove it with `history.replaceState`, lowercase it. Re-test: `?lang=RU` → `lang=ru`, stored `ru`, URL cleaned | commit `fix: apply agentic review findings`; DOM test `afterSharedLink` |
| R-3 | Race: two quick clicks let the older fetch response render last | Medium | **Accepted** | Code inspection confirmed there is no ordering guard. Added a request counter. Re-test: click ҚАЗ then ENG at once → final `lang=en`, stored `en`, English heading | DOM test `afterRace` |
| R-4 | `overflow:hidden` on `.lang-switch` clips the focus outline (WCAG 2.4.7) | Medium | **Accepted** | Seen with keyboard Tab: the outer edges of the ring were cut. Fix: `outline-offset:-3px` on the buttons | `style.css` |
| R-6 | CSS/JS cached 7 days with unversioned URLs → stale code after deploy | Medium | **Accepted** | Valid for a site that will be redeployed during review. Cache cut to 1 hour (same as JSON). The second half of the suggestion (`?v=N` URLs) was added in iteration 3, after the problem really happened on the live site (D-06) | `.htaccess`, `*.html` |
| R-7 | Header/footer copied into 6 pages with nothing to catch drift | Medium | **Accepted** | Added a drift check to `tools/check_i18n.py` that compares the normalised header/footer of every page with `index.html` and checks for exactly one `aria-current` | `check_i18n.py` |
| R-9 | Privacy scan misses `8 7xx…` phone format and ru/kk grade words | Medium | **Accepted** | Regexes extended. The reviewer itself found no EXIF/GPS in the photo, which matches the Pillow check | `check_i18n.py` |
| R-12 | `Options -Indexes` makes `/img/` return the host's 403, not the custom page | Low | **Accepted** | Added `ErrorDocument 403 /404.html` | `.htaccess` |
| R-5 | Language buttons read as "ҚАЗ/РУС/ENG"; add `aria-label`s **and** an `aria-live` region announcing every language change | Medium | **Corrected** | The labels were accepted (`aria-label="Қазақша"/"Русский"/"English"` with matching `lang`). The live region was **not** added: the button the user presses already announces its new `aria-pressed` state, and filling a live region would make screen readers announce a message on top of the state change for one deliberate click. The suggestion was reduced to the part that fixes the real problem (unclear button names) | `*.html` |
| R-11 | Add HSTS `max-age=31536000` | Low | **Rejected** | The free subdomain uses InfinityFree's shared system certificate, which the author cannot control or renew. If the host's HTTPS ever fails, a one-year HSTS policy would lock every past visitor out of the site with no way to undo it. The 301 redirect in `.htaccess` already sends HTTP visitors to HTTPS | `.htaccess` |
| R-13 | Border colour contrast of menu/language controls ≈1.2–1.4:1 (WCAG 1.4.11) | Low | **Rejected** | The controls are identified by their text labels (contrast 7:1 and above) and the filled active state, not by their border. WCAG 1.4.11 applies only to the visual information needed to identify a component, so the border is decorative here | — |
| R-14 | Question: are "closed deal" and "floods of grade requests" confirmed claims? | — | **Rejected (verified)** | Both come from the author's own profile: "1 closed deal" (pilot result) and teachers "stopped receiving large volumes of grade-request messages". The author confirmed the profile on 2026-11-26 and approved the content in this session | `01-candidate-profile.md` |
| R-2 | The free host may inject scripts/cookies, which would make "no cookies" false and trigger CSP errors | Medium | **Accepted, verified on deploy** | Checked on the live site (see 08_deployment.md) | deployed test TC-18 |
| R-8 | README links to docs that did not exist yet; no 375 px evidence | Medium | **Accepted** | `06_testing.md` and this file were added. 375 px evidence: `responsive_home_kk.png` | repository |
| R-10 | On fetch failure the stored language stays `kk` while English is shown | Low | **Deferred** | Only happens if the host fails to serve a JSON file. The page stays usable (TC-12). Logged as a known limitation | 04_Demo.txt |

**Summary:** 9 accepted, 1 corrected, 3 rejected with reasons, 1 deferred.

## 7.4 Manual peer review (another person, TC-19)
A fellow student reviewed the live site without knowing the assignment brief, at 1024 px and 375 px in all three languages. Overall: **7/10**. Everything worked: pages, 404, complete translations (123 keys), remembered language, menu with Esc, no horizontal scroll, skip link, alt text, safe external links, light page. Each suggestion was checked against the assignment brief, **which takes priority**:

| # | Suggestion | Decision | Reason / evidence |
|---|---|---|---|
| P-1 | Move from InfinityFree to GitHub Pages / Netlify / Cloudflare, because the host's anti-bot check hides the site from link previews and search engines | **Rejected (conflicts with brief)** | The brief requires "InfinityFree hosting and a free InfinityFree subdomain" and upload via File Manager or FTP. Kept as a documented hosting limitation (`04_Demo.txt`, §8.4) |
| P-2 | Offer a downloadable CV PDF | **Rejected (conflicts with brief)** | The brief forbids publishing "private identifiers, … phone number, grades or documents"; the CV is a document and contains the phone number |
| P-3 | On phones, move the language switch and logos into the menu (header takes two rows) | **Rejected (conflicts with brief)** | The brief requires a "clear language selector" on the home page and switching "from every main page without becoming lost"; hiding it in the menu weakens that |
| P-4 | Numbers do not add up ("6 bots and 2 agents for 8 clients" vs. three agents shown; grades bots were for students) | **Accepted** | Brief: no fabricated or misleading claims. Texts now say the 8 clients include KBTU (the grades bots + agent were a freelance order for KBTU), and that the AID lead-generation agent is a separate startup project |
| P-5 | Hackathon: name the organiser, role and result | **Accepted (partly)** | Organiser added (Mobile World Capital Barcelona) and described as a team solution; the hackathon has ended. No result is claimed because none was recorded |
| P-6 | Projects have no links to code | **Accepted** | Brief allows links "only when safe to publish". Linked the two public repositories: SteamDB clone (`seerofeem/web-dev-project`, now labelled a team of three) and the hackathon solution (`seerofeem/more-than-a-hack-2027`, gated match data is not in the repo). Client and university projects stay without code links |
| P-7 | IRONMACE is described in one line | **Accepted** | Added facts from the author's CV: server-side play-zone algorithm, C++ and Blueprints, playtested and shipped |
| P-8 | No Open Graph tags; no robots.txt / sitemap.xml | **Accepted** | Added og:title/description/image/url/locale and Twitter card meta to every page, `robots.txt` and `sitemap.xml`. Note: previews still depend on the host's bot check (P-1) |
| P-9 | Use `mailto:` instead of the Gmail compose link | **Not changed (author's decision)** | No conflict with the brief either way ("a clear contact method"). The author explicitly chose Gmail compose because `mailto:` did nothing on their computer (D-12) |
| P-10 | Only English is in the HTML; search engines see English, Russian briefly flashes English | **Deferred** | Documented trade-off DD-01; the reviewer agreed it matters little while P-1 applies. Next improvement: pre-generated static pages per language |
| P-11 | Screenshots or GIFs of projects | **Deferred** | Needs real screenshots from the author; client projects only without names |
