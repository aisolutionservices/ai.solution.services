"""Static regression checks for the AI Solution Services GitHub Pages site."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = ""
        self.ids = []
        self.refs = []
        self.title = False
        self.description = False
        self.h1 = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html": self.lang = a.get("lang", "")
        if "id" in a: self.ids.append(a["id"])
        if tag == "title": self.title = True
        if tag == "h1": self.h1 += 1
        if tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.description = True
        for key in ("href", "src", "poster"):
            if a.get(key): self.refs.append(a[key])

def check(condition, message):
    if not condition: raise AssertionError(message)

pages = sorted(ROOT.rglob("*.html"))
check(len(pages) >= 40, "Expected the complete bilingual page set")
for path in pages:
    page = Page()
    page.feed(path.read_text(encoding="utf-8"))
    check(bool(page.lang), f"Missing document language: {path.relative_to(ROOT)}")
    check(page.title, f"Missing title: {path.relative_to(ROOT)}")
    check(page.description, f"Missing meta description: {path.relative_to(ROOT)}")
    check(page.h1 == 1, f"Expected one H1, got {page.h1}: {path.relative_to(ROOT)}")
    duplicates = [value for value, count in Counter(page.ids).items() if count > 1]
    check(not duplicates, f"Duplicate IDs in {path.relative_to(ROOT)}: {duplicates}")
    for ref in page.refs:
        if ref.startswith(("http:", "https:", "mailto:", "tel:", "data:", "#", "javascript:")):
            continue
        ref = ref.split("#", 1)[0].split("?", 1)[0]
        if not ref: continue
        target = (ROOT / ref.lstrip("/")) if ref.startswith("/") else (path.parent / ref)
        check(target.exists(), f"Broken local reference in {path.relative_to(ROOT)}: {ref}")

for stem in ("index", "about", "services", "demo", "process", "contact", "start", "refund-policy", "revision-policy", "payment-policy", "privacy-policy", "terms", "faq", "reviews"):
    check((ROOT / "en" / f"{stem}.html").exists(), f"Missing English page: {stem}")
    check((ROOT / "hi" / f"{stem}.html").exists(), f"Missing Hindi page: {stem}")

for file in ("script.js", "assistant.js", "assistant-data.js"):
    subprocess.run(["node", "--check", str(ROOT / file)], check=True, capture_output=True, text=True)

check((ROOT / "CNAME").read_text().strip() == "aisolutionservices.in", "Custom domain CNAME changed")
check("hero-upgraded" in (ROOT / "en/index.html").read_text(encoding="utf-8"), "English homepage hero missing")
check("hero-upgraded" in (ROOT / "hi/index.html").read_text(encoding="utf-8"), "Hindi homepage hero missing")
check("function initThemeControl()" in (ROOT / "script.js").read_text(encoding="utf-8"), "Theme control missing")
for rel in ("en/services.html", "hi/services.html"):
    content = (ROOT / rel).read_text(encoding="utf-8")
    check('class="services-jump"' in content, f"Services quick navigation missing: {rel}")
    check(content.count('id="service-') >= 8, f"Services section anchors missing: {rel}")
print(f"PASS: {len(pages)} HTML pages, local references, SEO basics, bilingual page pairs, JS syntax and GitHub Pages CNAME")
