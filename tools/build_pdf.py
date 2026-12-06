"""Build the submission PDFs from Markdown (run: python tools/build_pdf.py).

01_Report.pdf  = docs/01..08 + diagram sources + screenshots
03_AI_Evidence.pdf = submission/03_AI_Evidence.md

Markdown -> HTML with python-markdown, then HTML -> PDF with headless Chrome.
"""
import pathlib
import subprocess
import sys

import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "submission"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

CSS = """
@page { size: A4; margin: 16mm 14mm; }
body { font-family: "Segoe UI", system-ui, Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1d1d1f; }
h1 { font-size: 19pt; border-bottom: 2px solid #0b6e4f; padding-bottom: 4px; margin-top: 28px; page-break-before: always; }
h1.first, .cover + h1 { page-break-before: avoid; }
h2 { font-size: 14pt; color: #0b6e4f; margin-top: 20px; }
h3 { font-size: 12pt; }
table { border-collapse: collapse; width: 100%; margin: 8px 0 14px; font-size: 9pt; page-break-inside: auto; }
th, td { border: 1px solid #c9c7c0; padding: 4px 6px; vertical-align: top; text-align: left; }
th { background: #eef5f1; }
tr { page-break-inside: avoid; }
code { font-family: Consolas, monospace; font-size: 8.8pt; background: #f3f2ee; padding: 0 2px; }
pre { background: #f6f5f1; border: 1px solid #e3e1da; padding: 8px; font-size: 8.2pt; white-space: pre-wrap; word-break: break-word; }
pre code { background: none; }
blockquote { border-left: 3px solid #0b6e4f; margin: 8px 0; padding: 2px 10px; color: #333; background: #fafaf7; }
img { max-width: 100%; border: 1px solid #ccc; margin: 6px 0; }
.cover { text-align: center; padding-top: 70mm; page-break-after: always; }
.cover h1 { border: 0; font-size: 26pt; page-break-before: avoid; }
.cover p { font-size: 12pt; margin: 6px 0; }
"""

REPORT_PARTS = [
    "docs/01_requirements.md",
    "docs/02_content_privacy.md",
    "docs/03_design.md",
    "__DIAGRAMS__",
    "docs/initial_prompt.md",
    "docs/06_testing.md",
    "docs/07_ai_workflow_review.md",
    "docs/08_deployment_reflection.md",
    "__SCREENSHOTS__",
]

COVER = """<div class="cover">
<h1>Software Engineering — TSIS #01</h1>
<p><b>Vibe-Coded Personal Website: Report</b></p>
<p>Arsen Bekeshov · KBTU, Computer Engineering &amp; Software</p>
<p>Public URL: https://arsenbekeshov.freedev.app</p>
<p>Repository: https://github.com/seerofeem/tsis1-personal-website</p>
<p>Vibe-coding tool: Claude Code (model Claude Opus 5.5)</p>
<p>06.12.2026</p>
</div>"""


def diagrams_md():
    parts = ["# T3 (appendix). UML diagram sources (Mermaid)\n",
             "Editable sources are in `docs/diagrams/`. GitHub renders them as diagrams when the files are viewed in the repository; they can also be pasted into https://mermaid.live.\n"]
    for f in sorted((ROOT / "docs" / "diagrams").glob("*.mmd")):
        parts.append(f"## {f.name}\n\n```\n{f.read_text(encoding='utf-8').strip()}\n```\n")
    return "\n".join(parts)


def screenshots_md():
    shots = [
        ("v11_home_kk_1280.png", "v1.11 home page, Kazakh, 1280 px"),
        ("v11_education_ru_1280.png", "v1.11 education page, Russian, 1280 px"),
        ("v11_projects_en_1280.png", "v1.11 projects page, English, 1280 px"),
        ("v11_contact_kk_768.png", "v1.11 contact page and privacy statement, Kazakh, 768 px"),
        ("v11_404_ru_1280.png", "v1.11 custom 404 page, Russian"),
        ("v11_edge_about_ru_1280.png", "v1.11 About page in Microsoft Edge, Russian"),
        ("v7_header_375_ru.png", "Mobile layout at 375 px (viewport harness), Russian"),
        ("v9_projects_code_links_ru.jpg", "v1.11 projects page with code links, Russian (Chrome)"),
    ]
    parts = ["# T8 (appendix). Launch and test screenshots\n"]
    for name, caption in shots:
        path = ROOT / "docs" / "evidence" / name
        if path.exists():
            parts.append(f"**{caption}** — `docs/evidence/{name}`\n\n![{caption}]({path.as_uri()})\n")
    return "\n".join(parts)


def md_to_html(md_text, title, cover=""):
    body = markdown.markdown(md_text, extensions=["tables", "fenced_code", "sane_lists"])
    return f"<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>{title}</title><style>{CSS}</style></head><body>{cover}{body}</body></html>"


def to_pdf(html, pdf_path):
    chrome = next((c for c in CHROME_CANDIDATES if pathlib.Path(c).exists()), None)
    if not chrome:
        sys.exit("Chrome/Edge not found")
    tmp = pdf_path.with_suffix(".html")
    tmp.write_text(html, encoding="utf-8")
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={pdf_path}", tmp.as_uri()],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    tmp.unlink()
    print(f"wrote {pdf_path.relative_to(ROOT)} ({pdf_path.stat().st_size // 1024} KB)")


def main():
    OUT.mkdir(exist_ok=True)
    chunks = []
    for part in REPORT_PARTS:
        if part == "__DIAGRAMS__":
            chunks.append(diagrams_md())
        elif part == "__SCREENSHOTS__":
            chunks.append(screenshots_md())
        else:
            chunks.append((ROOT / part).read_text(encoding="utf-8"))
    to_pdf(md_to_html("\n\n".join(chunks), "01_Report", COVER), OUT / "01_Report.pdf")

    evidence = (OUT / "03_AI_Evidence.md").read_text(encoding="utf-8")
    to_pdf(md_to_html(evidence, "03_AI_Evidence"), OUT / "03_AI_Evidence.pdf")


if __name__ == "__main__":
    main()
