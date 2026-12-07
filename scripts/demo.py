#!/usr/bin/env python3
"""Ko‘rgazma: demo/ → demo-build/ (Vercel: uzbtrust-design-system.vercel.app).

  demo-build/index.html          taqqoslash: chapda Straight, o‘ngda Glass, bir xil ishlaydi
  demo-build/straight/*.html      «Bozor» mock sayti Straight’da (dist/uzbtrust.css)
  demo-build/glass/*.html         xuddi shu sayt Glass’da (dist/uzbtrust-glass.css + .js)

Shablonlarda (demo/site.html, demo/app.html) `<!-- straight -->…<!-- /straight -->` va `<!-- glass -->…<!-- /glass -->`
bloklari — faqat o‘sha tizimda qoladi; `<!-- system -->` — tizim fayllari ulanadigan joy. Mazmun va xulq bitta.

Ishga tushirish (repo ildizidan):  python3 scripts/build.py && python3 scripts/demo.py
Faqat standart kutubxona.
"""
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "demo"
OUT = ROOT / "demo-build"
PAGES = ("site.html", "app.html")
SYSTEMS = {
    "straight": {
        "head": '<link rel="stylesheet" href="../dist/uzbtrust.css">\n<link rel="stylesheet" href="../demo.css">\n'
        '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">\n'
        '<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">',
        "title": "Straight",
    },
    "glass": {
        "head": '<link rel="stylesheet" href="../dist/uzbtrust-glass.css">\n<link rel="stylesheet" href="../demo.css">\n'
        '<meta name="theme-color" content="#f7f6ff" media="(prefers-color-scheme: light)">\n'
        '<meta name="theme-color" content="#030507" media="(prefers-color-scheme: dark)">\n'
        '<script src="../dist/uzbtrust-glass.js"></script>',
        "title": "Glass",
    },
}


def render(template: str, system: str) -> str:
    drop = "glass" if system == "straight" else "straight"
    html = re.sub(rf"<!-- {drop} -->.*?<!-- /{drop} -->\n?", "", template, flags=re.S)
    html = re.sub(rf"<!-- /?{system} -->\n?", "", html)
    html = html.replace("<!-- system -->", SYSTEMS[system]["head"])
    return re.sub(r"<title>(.*?)</title>", lambda m: f"<title>{m.group(1)} · {SYSTEMS[system]['title']}</title>", html, count=1)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    for name in ("dist", "fonts"):
        shutil.copytree(ROOT / name, OUT / name)
    shutil.copytree(ROOT / "assets" / "Logos", OUT / "assets" / "Logos")
    for name in ("index.html", "demo.js", "demo.css"):
        shutil.copy2(SRC / name, OUT / name)
    for system in SYSTEMS:
        (OUT / system).mkdir()
        for page in PAGES:
            (OUT / system / page).write_text(render((SRC / page).read_text(encoding="utf-8"), system), encoding="utf-8")
    left = [p for p in OUT.rglob("*.html") if re.search(r"<!-- /?(straight|glass|system) -->", p.read_text(encoding="utf-8"))]
    if left:
        raise SystemExit(f"belgilar qolib ketdi: {left}")
    print(f"demo-build/ tayyor: {sum(1 for _ in OUT.rglob('*') if _.is_file())} fayl")


if __name__ == "__main__":
    main()
