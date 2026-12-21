#!/usr/bin/env python3
"""Build The Briefly Look. python3 brand/briefly/look/build.py [out-dir] [--site https://htoomyatkyaw.com]

Every direction shares content.html, the widgets and base.css/js; only its own
folder differs. Output is one self-contained HTML file per direction."""
import base64, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
args = sys.argv[1:]
site = args.pop(args.index("--site") + 1) if "--site" in args else ""
args = [a for a in args if a != "--site"]
out = pathlib.Path(args[0] if args else HERE / "dist"); out.mkdir(parents=True, exist_ok=True)
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".woff": "font/woff", ".woff2": "font/woff2"}
read = lambda p: (HERE / p).read_text(encoding="utf8")
data = lambda p: f"data:{MIME[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}"
DIRECTIONS = {"board": "The Board", "folders": "The Folders", "bands": "The Bands"}
for key, name in DIRECTIONS.items():
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Briefly Look</title>
<meta name="description" content="The Briefly Look: the digital brand book for Briefly, All Things Podcasts.">
<link rel="icon" id="favicon" href="">
<style>
{read('widgets.css')}{read('base.css')}{read(key + '/style.css')}</style>
</head>
<body class="d-{key}">
{read('bar.html')}{read(key + '/shell.html').replace('{{content}}', read('content.html'))}
<div class="lightbox" id="lightbox" role="dialog" aria-label="Photo"><img alt=""></div>
<div class="toast" id="toast" role="status"></div>
<script id="svg-data" type="application/json">{read('assets/svgs.json').replace('</', '<' + chr(92) + '/')}</script>
<script id="icon-data" type="application/json">{read('assets/icons.json').replace('</', '<' + chr(92) + '/')}</script>
<script>
{read('widgets.js')}
{read('base.js')}
{read(key + '/script.js')}
</script>
</body>
</html>
"""
    html = re.sub(r"\{\{asset:([\w.-]+)\}\}", lambda m: data(HERE / "assets" / m[1]), html)
    html = re.sub(r"\{\{font:([\w.-]+)\}\}", lambda m: data(HERE / "fonts" / m[1]), html)
    html = html.replace("{{site}}", site)
    (out / f"{key}.html").write_text(html, encoding="utf8")
    print(f"{name}: {out / (key + '.html')} ({len(html) // 1024} KB)")
(out / "index.html").write_text(read("compare.html"), encoding="utf8")
