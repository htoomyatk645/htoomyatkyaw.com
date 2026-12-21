#!/usr/bin/env python3
"""Build the brand books. python3 brand/look/build.py [out-dir] [--site https://htoomyatkyaw.com]

Each project has its own style: Briefly is The Board, Recursion is The Folders,
OnHand is The Night Shift. They share shared/ (portfolio bar, type, widgets).
With no out-dir the pages are written to site/. Output is one self-contained
HTML file per book; --site makes the menu links absolute, for previews."""
import base64, html as H, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
args = sys.argv[1:]
site = args.pop(args.index("--site") + 1) if "--site" in args else ""
args = [a for a in args if a != "--site"]
out = pathlib.Path(args[0]) if args else ROOT / "site"
out.mkdir(parents=True, exist_ok=True)
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".woff": "font/woff", ".woff2": "font/woff2"}
read = lambda p: (HERE / p).read_text(encoding="utf8")
data = lambda p: f"data:{MIME[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}"
BOOKS = {
    "briefly": ("the-briefly-look", "board", "The Briefly Look", "The digital brand book for Briefly, All Things Podcasts: voice, logo, color, type, icons and imagery."),
    "recursion": ("the-recursion-look", "folders", "The Recursion Look", "The digital brand book for Recursion, the study app that turns lecture slides into flashcards: voice, logo, color, type and motion."),
    "onhand": ("the-onhand-look", "night", "The OnHand Look", "The digital brand book for OnHand: the snow leopard mark, the Phantom palette, type and the spatial graphic language."),
}
for book, (slug, style, title, desc) in BOOKS.items():
    json = lambda n: read(f"{book}/assets/{n}.json").replace("</", "<\\/") if (HERE / book / "assets" / f"{n}.json").exists() else "{}"
    kit = "" if book == "briefly" else read("shared/kit.js")
    shell = read(f"{style}/shell.html").replace("{{content}}", read(f"{book}/content.html"))
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://htoomyatkyaw.com/{slug}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="icon" id="favicon" href="">
<style>
{read('shared/widgets.css')}{read('shared/base.css')}{read(book + '/book.css')}{read(style + '/style.css')}</style>
</head>
<body class="d-{style}">
{read('shared/bar.html')}{shell}
<div class="lightbox" id="lightbox" role="dialog" aria-label="Photo"><img alt=""></div>
<div class="toast" id="toast" role="status"></div>
<script id="svg-data" type="application/json">{json('svgs')}</script>
<script id="icon-data" type="application/json">{json('icons')}</script>
<script>
{kit}{read(book + '/book.js')}
{read('shared/base.js')}
{read(style + '/script.js')}
</script>
</body>
</html>
"""
    find = lambda n, *dirs: next(p for p in (d / n for d in dirs) if p.exists())
    media = ROOT / "content/media" / book
    html = re.sub(r"\{\{asset:([\w.-]+)\}\}", lambda m: data(find(m[1], HERE / book / "assets", HERE / "shared", media)), html)
    html = re.sub(r"\{\{srcdoc:([\w.-]+)\}\}", lambda m: H.escape((media / m[1]).read_text(encoding="utf8"), quote=True), html)
    html = re.sub(r"\{\{font:([\w.-]+)\}\}", lambda m: data(HERE / "shared/fonts" / m[1]), html)
    html = html.replace("{{site}}", site)
    (out / f"{slug}.html").write_text(html, encoding="utf8")
    print(f"{title}: {out / (slug + '.html')} ({len(html) // 1024} KB)")
