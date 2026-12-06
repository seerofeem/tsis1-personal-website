"""Static checks for the site (run: python tools/check_i18n.py).

1. Every data-i18n / data-i18n-attr key used in HTML exists in en, ru and kk.
2. All three dictionaries have exactly the same keys, with no empty values.
3. Inline English fallback text matches en.json (so no-JS visitors see the same text).
4. Every page has lang, charset, viewport, title, description, skip link and <main id="main">.
5. Every <img> has a non-empty alt; every target="_blank" link has rel="noopener noreferrer".
6. Every local href/src points to an existing file.
7. No private data patterns (phone numbers, birth date) in the site folder.

Exits with code 1 if any check fails.
"""
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
LANGS = ["en", "ru", "kk"]
TITLE_PAGES = {"home", "education", "projects", "about", "contact", "404"}
# Keys read only from JavaScript (not via data-i18n in HTML)
JS_KEYS = {"contact.copied"}

errors = []


def fail(msg):
    errors.append(msg)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.keys = set()
        self.inline = {}          # key -> inline text
        self.stack = []           # open data-i18n elements: [key, tag, text parts]
        self.tags = []            # (tag, attrs dict)
        self.body_page = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if tag == "body":
            self.body_page = a.get("data-page")
        if "data-i18n-attr" in a:
            for pair in a["data-i18n-attr"].split(";"):
                if ":" in pair:
                    self.keys.add(pair.split(":", 1)[1].strip())
        if "data-i18n" in a:
            self.keys.add(a["data-i18n"])
            self.stack.append([a["data-i18n"], tag, []])

    def handle_endtag(self, tag):
        if self.stack and self.stack[-1][1] == tag:
            key, _, parts = self.stack.pop()
            self.inline[key] = " ".join("".join(parts).split())

    def handle_data(self, data):
        if self.stack:
            self.stack[-1][2].append(data)


def main():
    dicts = {}
    for lang in LANGS:
        path = SITE / "i18n" / f"{lang}.json"
        try:
            dicts[lang] = json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001
            fail(f"{path.name}: cannot parse JSON ({exc})")
            dicts[lang] = {}

    base = set(dicts["en"])
    for lang in LANGS[1:]:
        missing = base - set(dicts[lang])
        extra = set(dicts[lang]) - base
        if missing:
            fail(f"{lang}.json missing keys: {sorted(missing)}")
        if extra:
            fail(f"{lang}.json has extra keys: {sorted(extra)}")
    for lang, d in dicts.items():
        for k, v in d.items():
            if not isinstance(v, str) or not v.strip():
                fail(f"{lang}.json: empty value for '{k}'")

    pages = sorted(SITE.glob("*.html"))
    used = set()
    for page in pages:
        text = page.read_text(encoding="utf-8")
        p = PageParser()
        p.feed(text)
        used |= p.keys
        name = page.name

        for lang in LANGS:
            for key in p.keys:
                if key not in dicts[lang]:
                    fail(f"{name}: key '{key}' missing in {lang}.json")
        for key, inline in p.inline.items():
            expected = " ".join(dicts["en"].get(key, "").split())
            if inline and inline != expected:
                fail(f"{name}: inline text for '{key}' differs from en.json\n    html: {inline}\n    json: {expected}")

        if p.body_page not in TITLE_PAGES:
            fail(f"{name}: body data-page '{p.body_page}' unknown")
        for prefix in ("title.", "desc."):
            if p.body_page and prefix + p.body_page not in dicts["en"]:
                fail(f"{name}: no '{prefix}{p.body_page}' in dictionaries")

        tag_names = [t for t, _ in p.tags]
        html_attrs = next((a for t, a in p.tags if t == "html"), {})
        if not html_attrs.get("lang"):
            fail(f"{name}: <html> has no lang")
        metas = [a for t, a in p.tags if t == "meta"]
        if not any(m.get("charset", "").lower() == "utf-8" for m in metas):
            fail(f"{name}: no <meta charset=utf-8>")
        if not any(m.get("name") == "viewport" for m in metas):
            fail(f"{name}: no viewport meta")
        if not any(m.get("name") == "description" and m.get("content") for m in metas):
            fail(f"{name}: no meta description")
        if "title" not in tag_names:
            fail(f"{name}: no <title>")
        if not any(t == "main" and a.get("id") == "main" for t, a in p.tags):
            fail(f"{name}: no <main id=main>")
        if not any(t == "a" and a.get("href") == "#main" for t, a in p.tags):
            fail(f"{name}: no skip link")
        if re.search(r"<script(?![^>]*\bsrc=)[^>]*>", text):
            fail(f"{name}: inline <script> breaks the CSP")
        if re.search(r"\sstyle=\"", text):
            fail(f"{name}: inline style attribute breaks the CSP")

        for t, a in p.tags:
            if t == "img" and not (a.get("alt") or "").strip():
                fail(f"{name}: <img src={a.get('src')}> has no alt")
            if t == "a" and a.get("target") == "_blank":
                rel = set((a.get("rel") or "").split())
                if not {"noopener", "noreferrer"} <= rel:
                    fail(f"{name}: target=_blank link without rel=noopener noreferrer ({a.get('href')})")
            for attr in ("href", "src"):
                ref = a.get(attr)
                if not ref or re.match(r"^(https?:|mailto:|#|data:)", ref):
                    continue
                local = ref.split("#")[0].split("?")[0]
                target = (SITE / local.lstrip("/")) if local.startswith("/") else (page.parent / local)
                if local and not target.exists():
                    fail(f"{name}: broken local {attr} '{ref}'")

    unused = set(dicts["en"]) - used - JS_KEYS - {f"title.{p}" for p in TITLE_PAGES} - {f"desc.{p}" for p in TITLE_PAGES}
    if unused:
        fail(f"Unused dictionary keys: {sorted(unused)}")

    # Shared header/footer must be identical on every page (review finding R-7).
    # Allowed differences: aria-current on the active link and root-relative
    # paths on 404.html.
    def chrome_blocks(text):
        blocks = re.findall(r"<header\b.*?</header>|<footer\b.*?</footer>", text, re.S)
        norm = "\n".join(blocks)
        norm = norm.replace(' aria-current="page"', "")
        return re.sub(r'(href|src)="/', r'\1="', norm)

    reference = chrome_blocks((SITE / "index.html").read_text(encoding="utf-8"))
    for page in pages:
        if chrome_blocks(page.read_text(encoding="utf-8")) != reference:
            fail(f"{page.name}: header/footer differs from index.html")
        if page.name != "404.html" and page.read_text(encoding="utf-8").count('aria-current="page"') != 1:
            fail(f"{page.name}: expected exactly one aria-current=\"page\" link")

    private = [
        # +7 / 8 followed by a 7xx mobile prefix, with any separators
        (re.compile(r"(\+?7|\b8)[\s(-]*7\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}"), "phone number"),
        (re.compile(r"17\s*(April|апреля|сәуір)|2005-04-17|17\.04\.2005", re.I), "birth date"),
        (re.compile(r"\bGPA\b|средний балл|орташа балл|\bоценки:\s*\d", re.I), "GPA / grades"),
    ]
    for f in SITE.rglob("*"):
        if f.suffix in {".html", ".json", ".js", ".css"}:
            content = f.read_text(encoding="utf-8")
            for rx, label in private:
                if rx.search(content):
                    fail(f"{f.relative_to(SITE)}: contains a {label}")

    print(f"Checked {len(pages)} pages, {len(base)} keys x {len(LANGS)} languages.")
    if errors:
        print(f"\nFAILED: {len(errors)} problem(s)")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print("OK: all checks passed.")


if __name__ == "__main__":
    main()
