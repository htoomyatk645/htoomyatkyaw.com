# Builds content/media/onhand/intro.html (night) and intro-day.html from the Figma frames
# "41 / OnHand logo intro / Night" and "/ Day". Run it from a folder holding the frame's exported
# SVGs (n H a n1 d earL tl bl earR tr br ring eyeL eyeR tagline); they are inlined, not kept.
# usage: python3 make-onhand-intro.py <svg-folder> <output-folder>
import re, sys
from pathlib import Path

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
IN_OUT, OUT_QUART = "cubic-bezier(.76,0,.24,1)", "cubic-bezier(.25,1,.5,1)"
THEMES = {  # file: (label, background, letters, mark, unlit mark)
    "intro.html": ("night", "#101310", "#F1F3EC", "#D5F5A3", "#343C32"),
    "intro-day.html": ("day", "#F1F3EC", "#101310", "#101310", "#CFD4C8"),
}

def svg(name, fill=None):
    s = (SRC / f"{name}.svg").read_text()
    s = re.sub(r'\s(style|id|width|height)="[^"]*"', "", s.split("?>")[-1])
    if fill:
        s = re.sub(r'fill="#[0-9A-Fa-f]{3,6}"', f'fill="{fill}"', s)
    return s.strip()

def box(cls, inset, inner):
    t, r, b, l = inset
    return f'<div class="{cls}" style="inset:{t}% {r}% {b}% {l}%">{inner}</div>'

def frames(name, stops):
    """stops: (percent, declarations, easing for the segment that starts here)"""
    body = "".join(f"{p}%{{{d}" + (f";animation-timing-function:{e}" if e else "") + "}" for p, d, e in stops)
    return f"@keyframes {name}{{{body}}}"

def hold(prop, keys, ease):
    """keys: (percent, value). The curve applies wherever the value changes."""
    return [(p, f"{prop}:{v}", ease if i + 1 < len(keys) and keys[i + 1][1] != v else None)
            for i, (p, v) in enumerate(keys)]

LETTERS = [  # name, inset in the wordmark box, rise start, rise end
    ("n", (34.24, 80.47, 6.5, 5.04), 60.968, 73.548), ("H", (12.21, 59.4, 6.5, 24), 61.855, 74.435),
    ("a", (34.24, 41.33, 5.33, 44.34), 62.742, 75.323), ("n1", (34.24, 22.7, 6.5, 62.81), 63.629, 76.21),
    ("d", (11.03, 4.34, 5.09, 80.86), 64.516, 77.097)]
PIECES = [  # name, inset in the lockup, offset, move start, move end, light start, light end
    ("earL", (0, 94.88, 60.32, 0), "-259.568px -81.906px", 44.194, 53.871, 23.387, 26.935),
    ("tl", (14.13, 88.46, 40.88, .23), "-319.31px 29.612px", 40.323, 50, 25, 28.548),
    ("bl", (56.48, 88.25, 0, .23), "-253.829px 102.608px", 43.226, 52.903, 26.613, 30.161),
    ("earR", (0, 78.03, 60.32, 16.85), "259.568px -76.538px", 44.677, 54.355, 33.065, 36.613),
    ("tr", (14.13, 78.26, 41.1, 10.41), "252.685px 223.146px", 41.129, 50.806, 34.677, 38.226),
    ("br", (55.55, 78.26, 0, 10.19), "-41.832px 136.048px", 42.258, 51.935, 39.516, 43.065)]

for file, (label, bg, ink, mark, unlit) in THEMES.items():
    css, letters, parts = [], [], []
    for name, inset, a, b in LETTERS:
        css.append(frames(f"r{name}", hold("translate", [(0, "0 272.8px"), (a, "0 272.8px"), (b, "0 0"), (100, "0 0")], OUT_QUART)))
        letters.append(box(f"p r{name}", inset, svg(name, ink)))
        css.append(f".r{name}{{animation:r{name} var(--T) linear infinite}}")
    for name, inset, off, a, b, c, d in PIECES:
        css.append(frames(f"m{name}", hold("translate", [(0, off), (a, off), (b, "0px 0px"), (100, "0px 0px")], IN_OUT)))
        css.append(frames(f"f{name}", hold("fill", [(0, unlit), (c, unlit), (d, mark), (100, mark)], OUT_QUART)))
        parts.append(box(f"p m{name}", inset, svg(name)))
        css.append(f".m{name}{{animation:m{name} var(--T) linear infinite,show var(--T) linear infinite}}"
                   f".m{name} path{{fill:{mark};animation:f{name} var(--T) linear infinite}}")
    ring = box("p ring", (14.13, 78.26, 0, .23), svg("ring", mark))
    eyes = "".join(box("p eye", (51.09, r, 29.35, l), svg(n)) for n, r, l in
                   (("eyeL", 90.07, 4.56), ("eyeR", 82.59, 12.04)))
    css += [
        frames("show", [(0, "opacity:0", None), (15.323, "opacity:0", None), (21.774, "opacity:1", None), (100, "opacity:1", None)]),
        frames("whole", [(0, "opacity:0", None), (54.677, "opacity:0", None), (54.839, "opacity:1", None), (100, "opacity:1", None)]),
        frames("eyeon", [(0, "opacity:0", None), (7.903, "opacity:0", None), (8.065, "opacity:1", None), (100, "opacity:1", None)]),
        # open, blink, look left and right, glance down, narrow while the mark assembles, blink
        frames("lid", hold("scale", [(0, "1 .01"), (8.065, "1 .01"), (15.323, "1 1"), (16.935, "1 1"), (18.226, "1 .06"),
               (20.484, "1 1"), (41.613, "1 1"), (43.226, "1 .45"), (50, "1 .45"), (54.839, "1 1"), (85.484, "1 1"),
               (86.935, "1 .05"), (89.677, "1 1"), (100, "1 1")], IN_OUT)),
        frames("look", hold("translate", [(0, "0px 0px"), (20.968, "0px 0px"), (23.548, "-15.4px 0px"), (30, "-15.4px 0px"),
               (32.903, "15.4px 0px"), (37.419, "15.4px 0px"), (39.677, "0px 8.8px"), (41.935, "0px 8.8px"),
               (44.355, "0px 0px"), (100, "0px 0px")], IN_OUT)),
        # the camera starts close on the face, takes a breath, then pulls back to the lockup
        frames("zoom", hold("scale", [(0, "2.011923"), (54.194, "2.011923"), (56.129, "1.961624"), (58.065, "2.011923"),
               (70.968, "1"), (100, "1")], IN_OUT)),
        frames("pan", hold("translate", [(0, "963.725px 43.2px"), (54.194, "963.725px 43.2px"), (56.129, "939.716px 43.2px"),
               (58.065, "963.725px 43.2px"), (70.968, "0px 0px"), (100, "0px 0px")], IN_OUT)),
        frames("tag", [(0, "opacity:0;translate:0 8px", None), (74.194, "opacity:0;translate:0 8px", OUT_QUART),
               (83.871, "opacity:1;translate:0 0", None), (100, "opacity:1;translate:0 0", None)]),
    ]
    # the tagline export also carries the frame behind it, so keep just the lettering
    raw = (SRC / "tagline.svg").read_text()
    head = re.search(r'<svg width="([\d.]+)" height="([\d.]+)"', raw)
    path = re.search(r'<path id="Tagline" d="([^"]+)"', raw)[1]
    tagline = (f'<div class="tag"><svg viewBox="0 0 {head[1]} {head[2]}" style="width:{head[1]}px;height:{head[2]}px">'
               f'<path fill="{ink}" d="{path}"/></svg></div>')
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OnHand logo intro, {label}</title>
<!-- Generated by tools/make-onhand-intro.py from the Figma keyframes (6.2 s loop). -->
<style>
html,body{{margin:0;height:100%;overflow:hidden;background:{bg}}}
:root{{--T:6.2s}}
.stage{{position:absolute;left:50%;top:50%;width:1920px;height:1080px;margin:-540px 0 0 -960px;background:{bg}}}
.stage svg{{display:block;width:100%;height:100%;overflow:visible}}
.p{{position:absolute}}
.lockup{{position:absolute;left:344.88px;top:365.46px;width:1223.508px;height:263.12px;animation:zoom var(--T) linear infinite,pan var(--T) linear infinite}}
.word{{position:absolute;left:255.42px;top:5.94px;width:1012px;height:270.6px;overflow:hidden}}
.ring{{animation:whole var(--T) linear infinite}}
.eye{{animation:eyeon var(--T) linear infinite,lid var(--T) linear infinite,look var(--T) linear infinite}}
.tag{{position:absolute;left:619px;top:705px;animation:tag var(--T) linear infinite}}
{"".join(css)}
@media (prefers-reduced-motion:reduce){{.stage *{{animation:none!important}}}}
</style></head><body>
<div class="stage" id="s" role="img" aria-label="OnHand logo intro. Turning spatial intelligence into extraordinary care.">
<div class="lockup"><div class="word">{"".join(letters)}</div>{"".join(parts)}{ring}{eyes}</div>{tagline}</div>
<script>const s=document.getElementById("s");const fit=()=>{{s.style.scale=Math.min(innerWidth/1920,innerHeight/1080)}};fit();addEventListener("resize",fit);</script>
</body></html>
'''
    (OUT / file).write_text(page)
