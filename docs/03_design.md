# T3. Software Design and UML

## 3.1 Sitemap
```
/ (index.html) ─ Home: name, role, photo, intro, language selector, quick links
├── education.html ─ KBTU, program, years · Nazarbayev Intellectual School · completed subjects
├── projects.html  ─ Projects (AID agent, grades bots, hackathon, SteamDB clone, UMS, cloud surveillance) · experience
├── about.html     ─ Hobbies · extracurricular activities · achievements · future plans
├── contact.html   ─ Email, LinkedIn, GitHub · privacy statement
└── 404.html       ─ Not found + link home (served by .htaccess ErrorDocument)
```
Every page has the same header (name/logo, nav, ҚАЗ | РУС | ENG switch) and footer. Any page is 1 click from any other page (NFR-02).

## 3.2 Low-fidelity wireframes
**Desktop (≥ 720 px)**
```
┌──────────────────────────────────────────────────────────────┐
│ Arsen Bekeshov   Home Education Projects About Contact  ҚАЗ|РУС|ENG │
├──────────────────────────────────────────────────────────────┤
│  ┌────────┐   Hi, I'm Arsen                                   │
│  │ photo  │   Computer Engineering student at KBTU,           │
│  │        │   building AI agents with Python.                 │
│  └────────┘   [ Projects → ]  [ Contact → ]                   │
│                                                              │
│  ── Now ──────────────────────────────────────────────────   │
│  • Co-founder, AID   • Freelance Python dev   • KBTU, 3rd yr  │
├──────────────────────────────────────────────────────────────┤
│ © 2026 Arsen Bekeshov · No analytics, no tracking               │
└──────────────────────────────────────────────────────────────┘
```
**Mobile (< 720 px)**
```
┌────────────────────────┐
│ Arsen B.     [☰ Menu]  │
│ ҚАЗ | РУС | ENG        │
├────────────────────────┤
│      ┌──────┐          │
│      │photo │          │
│      └──────┘          │
│  Hi, I'm Arsen         │
│  intro text...         │
│ [ Projects → ]         │
│ [ Contact → ]          │
│ ── Now ──              │
│ • ...                  │
├────────────────────────┤
│ © 2026 · No tracking   │
└────────────────────────┘
Menu open: full-width vertical list of 5 links under the header.
```
Content pages (Education, Projects, About) use the same pattern: page heading followed by a single column of cards. On desktop the cards sit in a 2-column grid; on mobile they stack in 1 column.

## 3.3 UML diagrams (editable Mermaid source)
- Use-case diagram: `docs/diagrams/use-case.mmd`
- Sequence diagram (language switching): `docs/diagrams/sequence-language-switch.mmd`
- Component diagram: `docs/diagrams/component.mmd`

Render them on https://mermaid.live or directly in GitHub, which renders Mermaid in Markdown.

## 3.4 Architecture
- **Type:** static multi-page website (MPA), no build step, no server code. Apache on InfinityFree serves the files over HTTPS.
- **Presentation:** semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `footer`). One stylesheet `css/style.css` uses CSS custom properties for colours and spacing. The layout is mobile-first, with Flexbox/Grid and one breakpoint at 720 px.
- **Content:** each translatable element carries a `data-i18n="key"` attribute; attributes use `data-i18n-attr="attr:key"`. The text lives in `i18n/en.json`, `ru.json` and `kk.json`, flat key → string. The English text also stays inline in the HTML as a fallback when JavaScript or the fetch fails (graceful failure).
- **Language switching (`js/i18n.js`):**
  1. Detect the language: `?lang=` URL parameter, then `localStorage.lang`, then the browser language, then `en`.
  2. Fetch the dictionary and replace text. Set `<html lang>`, `<title>` and the meta description.
  3. Mark the active button with `aria-pressed`.
  4. On click: save the choice to `localStorage` and re-render in place without a page reload. The visitor stays on the same page (FR-02, AC-03).
- **Storage:** no database. The only client-side state is `localStorage.lang`. No cookies.
- **Navigation:** the same `<nav>` on each page, with `aria-current="page"` on the active link. On mobile a `<button aria-expanded>` toggles the menu.
- **Server config (`.htaccess`):** HTTPS redirect, `ErrorDocument 404`, `AddDefaultCharset UTF-8`, security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, Content-Security-Policy `default-src 'self'`), and caching for static assets.

## 3.5 Design decisions and trade-offs
**DD-01: Client-side JSON dictionaries instead of three copies of each HTML page.**
- *Chosen:* one HTML file per page plus three JSON dictionaries, with JS swapping the text.
- *Pros:* markup and structure exist once, so the three languages cannot drift apart structurally (consistent structure across translations). Translators edit only JSON. Content is separate from presentation (NFR-07).
- *Cons:* Kazakh and Russian text needs JavaScript. Search engines index English best. A non-English visitor may briefly see English (mitigated by hiding the content until the dictionary loads, for at most 1 s). Local testing needs an HTTP server, because `fetch` does not work over `file://`.
- *Rejected alternative:* `/kk/`, `/ru/`, `/en/` folders of static HTML. Better SEO and no JS needed, but 3× duplicated markup and a high risk of inconsistent pages without a build tool.

**DD-02: Hand-written CSS instead of a CSS framework (Bootstrap/Tailwind).**
- *Chosen:* one ~300-line stylesheet with custom properties.
- *Pros:* no external CDN (CSP `default-src 'self'` stays strict, no third-party requests, privacy), a tiny page weight (NFR-06), and every rule is explainable at the defence.
- *Cons:* slower to write than ready components. Responsive and accessible behaviour must be built and tested manually.

**DD-03: No authentication.**
- *Chosen:* the public site only. Nothing private is published (see T2).
- *Pros:* no threat model for credentials, no PHP sessions, no database, and a smaller attack surface on free hosting.
- *Cons:* private photos cannot be shared. That is an accepted limitation, and a cosmetic login would receive no credit anyway.

## 3.6 Reuse and licences
| Reused item | Where | Licence |
|---|---|---|
| System font stack (`system-ui, -apple-system, Segoe UI, Roboto, …`) | `style.css` | Fonts belong to OS vendors; nothing redistributed |
| Mermaid syntax for diagrams | `docs/diagrams` | Mermaid is MIT; only the syntax is used |
| Font **Unbounded** (The Unbounded Project Authors), variable woff2 subsets latin / cyrillic / cyrillic-ext, downloaded from the Fontsource CDN | `site/fonts/`, used for the name and headings | SIL Open Font License 1.1, licence file `site/fonts/OFL-Unbounded.txt` |
| GitHub, LinkedIn and Telegram logos (SVG paths) from **Simple Icons** 16.40.0 | Header and Contact page, inline SVG | Simple Icons: CC0 1.0. The logos are trademarks of GitHub Inc., LinkedIn Corp. and Telegram FZ-LLC, used only to link to the author's own profiles. The email envelope icon was drawn for this site |
| No third-party JS/CSS libraries | — | — |
| Code written by the author with Claude Code (Anthropic) | `site/` | Released by the author under MIT |

**DD-04: Animations as progressive enhancement (iteration 3).**
- *Chosen:* the background blobs, gradient text, hover effects and photo ring are pure CSS. Scroll reveal, the typing line and the card tilt live in a separate `js/effects.js` that only adds classes and CSS variables (via `style.setProperty`, which the CSP allows). Without JS, or with *reduce motion* turned on, every element is shown in its final state.
- *Pros:* no animation library, so the CSP stays `default-src 'self'` and the page weight stays small. Accessibility is kept: the typed text is a decorative `aria-hidden` copy, while the full sentence stays in the DOM for screen readers and no-JS visitors. All motion stops under `prefers-reduced-motion`.
- *Cons:* reveal depends on `IntersectionObserver`. Content below the fold stays hidden until it is scrolled into view, so print styles force it visible. Some headless tools capture it before it appears.

**Colour palette (iteration 3).** Gradient fill: `#1d4ed8` blue → `#7c3aed` purple → `#dc2626` red. White button text on each stop: 6.7 / 5.7 / 4.8 : 1. Gradient text uses darker stops on the light theme and lighter stops (`#60a5fa`, `#a78bfa`, `#f87171`) on the dark theme, each ≥ 4.5 : 1 on its background. Body text never sits on the gradient.

**DD-05: Interactive effects in plain JS + a self-hosted display font (iteration 4).**
- *Chosen:* one `requestAnimationFrame`-throttled `pointermove` listener writes the CSS variables `--mx/--my/--px/--py`. CSS uses them for the colour spotlight (`html::before`) and the blob parallax (the `translate` property, which stacks with the drift animation). The particle net is a single `<canvas>` created by JS (24–90 points, O(n²) links, mouse repulsion), and it pauses automatically in hidden tabs. The name is split into letter spans that each paint a slice of one shared gradient, so the colours stay continuous while letters move. Headings decode from random glyphs, with the real text kept in `aria-label` meanwhile. The font Unbounded is self-hosted (3 subsets, 84 KB total, `font-display: swap`), and its Kazakh glyph coverage was checked visually.
- *Pros:* still no libraries and no CDN, so the CSP `default-src 'self'` is unchanged. Every effect stops under *reduce motion*, mouse effects only run with a fine pointer (no battery cost on phones from the spotlight or magnets), and the particle count drops to 40 on touch devices.
- *Cons:* about 6 KB more JS and continuous canvas work on desktop. The scramble briefly shows random glyphs to sighted users (by design). Headless screenshot tools can freeze mid-animation.

**Character reveal (iteration 4, B-13).** When a block scrolls into view, or after a language switch, its text nodes are temporarily split into word and letter spans that fade, un-blur and rise one after another (≤ 22 ms apart, ≤ 0.8 s per block). When the animation ends, the spans are replaced by the original plain text node, so translations, text selection and screen readers work on normal text. `i18n.js` now leaves unchanged text untouched, so the first English apply does not restart the effect.

**Performance rules (after D-09).** Animate only `transform`/`translate`/`opacity` on a few large layers, or `color` on small text. Never animate `filter`/`backdrop-filter` or repaint full-screen gradients per frame. Start non-essential effects after the first paint. Measure with `tools/perf.html` before and after any change to effects.
