# T1. Requirements Baseline and Agile Plan

## 1.1 Target audience
| Audience | Goal on the site |
|---|---|
| KBTU teacher / teaching assistants | Verify required content, languages and engineering evidence |
| Recruiters and employers (Kazakhstan, remote) | Get a quick picture of skills, projects and contacts |
| Fellow students and project partners | See projects and interests, find a way to collaborate |
| Clients of freelance work | Check past work and contact the author |

## 1.2 Scope
**In scope:** a static, multi-page personal website in Kazakh, Russian and English. It covers the introduction, education, completed subjects, projects, hobbies, achievements, extracurricular activities, future plans and contact. It is deployed on an InfinityFree free subdomain over HTTPS.

**Out of scope / exclusions:** authentication and private areas (no private content is published, so no login is needed), contact forms and databases, blog/CMS, analytics and third-party trackers, paid hosting or domains.

## 1.3 Constraints
- Hosting: InfinityFree free plan (static files + PHP only, no Node, no SSH). The site must work as plain files.
- Budget: zero. No paid hosting, domains or AI subscriptions.
- Time: one iteration cycle before the deadline of 06.12.2026 23:59.
- Privacy: no phone number, home address, birth date, grades or documents (assignment rule).
- Individual work. AI assistance is documented in 03_AI_Evidence.

## 1.4 Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Machine-translated Kazakh/Russian text is wrong or unnatural | Medium | High | Author (native kk, C2 ru) proofreads every string |
| R-02 | Oversharing of personal data | Low | High | Privacy classification table (T2), review before deploy |
| R-03 | InfinityFree SSL certificate or account activation delay | Medium | High | Register hosting early; keep GitHub Pages copy as backup evidence only |
| R-04 | AI-generated fabricated claims | Medium | High | Every claim checked against CV/profile; no invented numbers |
| R-05 | Broken links or missing assets after upload | Medium | Medium | Deployed-site test pass (T6/T8) |
| R-06 | Free host injects scripts / ads or has downtime | Low | Medium | Documented as hosting limitation |

## 1.5 Functional requirements
| ID | Requirement |
|---|---|
| FR-01 | The home page shows the author's name, photo, short introduction and a visible language selector. |
| FR-02 | Every page lets the visitor switch between Kazakh, Russian and English. The choice persists across pages and visits. |
| FR-03 | The Education page presents KBTU, the major (Computer Engineering & Software, SITE) and the previous high school (Nazarbayev Intellectual School). |
| FR-04 | The site lists completed subjects with an accurate short description of each. |
| FR-05 | The site presents hobbies, achievements and extracurricular activities. |
| FR-06 | The Projects page shows projects/evidence of skills with technologies used, and links only where safe to publish. |
| FR-07 | The site presents future study and career plans. |
| FR-08 | The Contact page shows email, LinkedIn and GitHub links and a short privacy statement. |
| FR-09 | A consistent navigation menu appears on every page and highlights the current page. |
| FR-10 | Unknown URLs show a custom 404 page with a link back home, in the selected language. |

## 1.6 Non-functional requirements
| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | Layout works from 320 px to 1920 px wide without horizontal scrolling. Navigation collapses to a menu button below 720 px. |
| NFR-02 | Usability | Any page is reachable within 1 click from any other page. The language changes in 1 click. |
| NFR-03 | Accessibility | WCAG 2.1 AA basics: alt text on all images, text contrast ≥ 4.5:1, full keyboard navigation, visible focus, skip link. Lighthouse Accessibility ≥ 90. |
| NFR-04 | Privacy | No phone, address, birth date, grades or identity documents anywhere in the site or repository. |
| NFR-05 | Security | HTTPS enforced by redirect. No secrets in the repository. No third-party scripts. External links use `rel="noopener noreferrer"`. Security headers set where the host allows. |
| NFR-06 | Performance | Each page weighs < 500 KB in total. Lighthouse Performance ≥ 90 on desktop. |
| NFR-07 | Maintainability | Text lives in per-language JSON files separate from markup. One shared CSS and one JS file. README.md and AGENTS.md describe structure and commands. |
| NFR-08 | Internationalisation | UTF-8 everywhere. `<html lang>`, `<title>` and meta description change with the language. Kazakh letters (ә ғ қ ң ө ұ ү һ і) render correctly. |

## 1.7 User stories and acceptance criteria
**US-01** As a recruiter, I want a short overview on the first screen so that I can decide quickly whether the profile is relevant.
- **AC-01** Given the home page is opened on a 375 px screen, when it loads, then the name, role, photo and introduction are visible without scrolling past the second screen.

**US-02** As a Kazakh- or Russian-speaking visitor, I want to read the site in my language so that I understand all content.
- **AC-02** Given any page, when I choose ҚАЗ / РУС / ENG, then all visible text, the page title and `<html lang>` switch to that language.
- **AC-03** Given I chose a language, when I open another page or return later, then the site stays in that language.

**US-03** As a teacher, I want to see the education history so that I can check the required content.
- **AC-04** Given the Education page, when it loads, then KBTU, the program, the study years and the previous school are shown.
- **AC-05** Given the Education page, when it loads, then completed subjects are listed with a description of each.

**US-04** As an employer, I want to see projects and skills so that I can judge practical experience.
- **AC-06** Given the Projects page, when it loads, then every project shows a description and technologies. Any external link opens a public page in a new tab.

**US-05** As a mobile visitor, I want a layout that fits my screen so that I can read without zooming.
- **AC-07** Given a 375 px wide screen, when I open any page, then there is no horizontal scroll and the menu opens with the menu button by touch or keyboard.

**US-06** As a potential partner, I want a way to contact the author so that I can propose collaboration.
- **AC-08** Given the Contact page, when it loads, then working email, LinkedIn and GitHub links and a privacy statement are visible.

**US-07** As a keyboard or screen-reader user, I want accessible navigation so that I can use the site without a mouse.
- **AC-09** Given any page, when I press Tab, then a "Skip to content" link appears first, focus is always visible, and every image has alt text.

**US-08** As a visitor who follows a broken link, I want a helpful error page so that I am not lost.
- **AC-10** Given a non-existent URL, when it is requested, then a 404 page in the chosen language with a link home is shown.

## 1.8 Prioritised backlog (MoSCoW)
| # | Item | Covers | Priority | Iteration |
|---|---|---|---|---|
| B-01 | Page skeleton, navigation, shared CSS | FR-09, NFR-01, NFR-07 | Must | 1 |
| B-02 | English content for all sections | FR-01, FR-03–FR-08 | Must | 1 |
| B-03 | JSON i18n + language switcher with persistence | FR-02, NFR-08 | Must | 1 |
| B-04 | Kazakh and Russian translations, proofread | FR-02, NFR-08 | Must | 2 |
| B-05 | Accessibility pass (skip link, focus, contrast, alt) | NFR-03 | Must | 2 |
| B-06 | 404 page, `.htaccess` (HTTPS, headers) | FR-10, NFR-05 | Should | 2 |
| B-07 | Agentic code review and fixes | NFR-03, NFR-05, NFR-07 | Must | 2 |
| B-08 | Deployment to InfinityFree + deployed tests | All | Must | 2 |
| B-09 | Subtle animations (respecting reduced motion) | UX | Could | 2 |
| B-15 | Peer-review fixes: accurate client/agent numbers, hackathon organiser, code links for public repos, IRONMACE detail, Open Graph, robots.txt, sitemap.xml | FR-06, NFR-04 | Should | 4 |
| B-16 | Pre-generated static pages per language (SEO, no English flash) | NFR-08 | Could (next release) | — |
| B-17 | Project screenshots / GIFs | FR-06 | Could (next release) | — |
| B-14 | Contact logos (GitHub, LinkedIn, Telegram, Email) at the top right of every page and on the Contact page; gentle fades also under reduced motion | FR-08, NFR-03 | Should (requested by author) | 4 |
| B-13 | Character-by-character appearing effect on all text; fix layout shift between pages | UX, NFR-01 | Should (requested by author) | 4 |
| B-12 | Interactive layer: display font Unbounded for the name and headings, mouse-following colour spotlight, blob parallax, particle net, card spotlight, letter wave, scramble headings, magnetic buttons, scroll progress | UX, NFR-03, NFR-06 | Should (requested by author) | 4 |
| B-11 | Visual redesign: blue → purple → red gradient palette, animated background, scroll reveal, typing hero line, card tilt and gradient hover | UX, NFR-03, NFR-06 | Should (requested by author after launch) | 3 |
| B-10 | Additional language (e.g. Turkish) | — | Won't (this release) | — |

## 1.9 Iterations and supervision checkpoints
| Iteration | Goal | Backlog items |
|---|---|---|
| 1 — Prototype | Working English site with switcher skeleton, run locally | B-01, B-02, B-03 |
| 2 — Release | Full trilingual content, accessibility, review fixes, deployment | B-04 – B-09 |
| 4 — Interactive layer | Mouse- and text-driven effects plus a display font, still CSP-safe and off under reduced motion | B-12 |
| 3 — Visual refresh | New colour palette and animations without breaking contrast, CSP or reduced-motion support | B-11 |

| Checkpoint | Date | Feedback received | What changed |
|---|---|---|---|
| CP-01 Requirements approval | 06.12.2026 | Scope, public/private content, stories and backlog approved; no changes requested | Iteration 1 started as planned |
| CP-02 Design approval | 06.12.2026 | Sitemap, wireframes, UML and i18n plan approved; no changes requested | Implementation started from approved design |
| CP-03 Prototype review | 06.12.2026 | Local prototype and repository structure approved; no changes requested | Iteration 2 (translations, a11y, deploy) started |
| CP-04 Quality review | 06.12.2026 | Traceability, tests and agentic review approved; no changes requested | Review fixes merged, release prepared |
| CP-05 Launch review | 06.12.2026 | Public URL and evidence approved; no changes requested | Release v1.0 tagged |
