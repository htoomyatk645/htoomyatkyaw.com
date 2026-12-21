# Built content/media/rekursio/intro.html from the Figma frame "41 / Logo intro / Night".
# Needs the exported SVGs in content/media/rekursio/intro/ (they are inlined, then not kept).
import re,os
D='intro'
# name, left, top, w, h, inset(t,r,b,l in %) or None, trim start%, trim end%
lines=[('el1',481.17,376.36,91.224,93.83,(-1.07,-1.1,-1.07,-1.1),5.455,21.818),
('el2',207.5,376.36,93.83,93.83,(-1.06,-1.07,-1.07,-1.07),7.455,23.818),
('el5',530.69,524.92,26.063,54.735,(-1.19,-3.84,-1.83,-3.84),13.455,29.818),
('el6',223.14,524.92,28.67,54.735,(-1.19,-3.49,-1.83,-3.49),15.455,31.818),
('el7',478.56,582.26,31.276,57.34,(-1.3,-3.2,-1.74,-3.2),17.455,33.818),
('el8',272.66,582.26,31.277,57.34,(-1.3,-3.2,-1.74,-3.2),19.455,35.818),
('el9',335.21,608.33,109.468,86.009,(-1.16,-.91,-1.16,-.91),21.455,37.818),
('wl1',699.52,487,132.367,177.249,(-.56,-.76,-.56,-.76),19.091,35.455),
('wl2',699.52,489.28,31.19,174.967,(-.57,-3.21,-.57,-3.21),19.091,35.455),
('wl3',851.39,536.7,117.921,130.592,(-.77,-.85,-.77,-.85),21.273,37.636),
('wl4',1033.39,539.74,80.129,124.506,(-.8,-1.25,-.8,-1.25),23.455,39.818),
('wl5',996.88,486.75,30.936,177.503,(-.56,-3.23,-.56,-3.23),23.455,39.818),
('wl6',1017.67,584.63,28.906,19.78,(-5.06,-3.46,-5.06,-3.46),23.455,39.818),
('wl7',1132.56,539.74,89.513,127.802,(-.78,-1.12,-.78,-1.12),25.636,42),
('wl8',1215.99,539.74,30.683,124.506,(-.8,-3.26,-.8,-3.26),25.636,42),
('wl9',1281.16,539.74,30.683,124.506,(-.8,-3.26,-.8,-3.26),27.818,44.182),
('wl10',1306.52,536.7,59.337,41.587,(-2.4,-1.68,-2.4,-1.69),27.818,44.182),
('wl11',1380.06,536.53,111.065,130.358,(-.77,-.9,-.77,-.9),30,46.364),
('wl12',1519.9,539.74,30.429,124.506,(-.8,-3.29,-.8,-3.29),32.182,48.545),
('wl13',1519.14,485.73,31.95,32.458,(-3.08,-3.13,-3.08,-3.13),32.182,48.545),
('wl14',1580.42,536.7,123.492,130.846,(-.76,-.81,-.76,-.81),34.364,50.727),
('wl15',1612.37,560.03,59.589,83.934,(-1.19,-1.68,-1.19,-1.68),34.364,50.727)]
fills=[('emblem-fill',207.5,376.36,364.894,317.978,'fill'),('wordmark-fill',699.52,485.73,1004.388,181.814,'fill'),
('eye2',275.27,501.46,75.585,59.947,'eye'),('eye1',431.65,501.46,72.979,59.947,'eye')]
def svg(n):
  s=open(f'{D}/{n}.svg').read()
  s=re.sub(r'\sstyle="[^"]*"','',s); s=re.sub(r'\sid="[^"]*"','',s)
  return s.replace('<path ','<path pathLength="1" ')
css=[];html=[]
for i,(n,l,t,w,h,ins,a,b) in enumerate(lines):
  css.append(f'@keyframes t{i}{{0%,{a}%{{stroke-dasharray:0 1;visibility:hidden;animation-timing-function:ease-in-out}}{b}%,100%{{stroke-dasharray:1 1;visibility:visible}}}}.L{i} path{{animation:t{i} var(--T) linear infinite}}')
  html.append(f'<div class="ln L{i}" style="left:{l}px;top:{t}px;width:{w}px;height:{h}px"><div style="position:absolute;inset:{ins[0]}% {ins[1]}% {ins[2]}% {ins[3]}%">{svg(n)}</div></div>')
for n,l,t,w,h,k in fills:
  s=svg(n).replace(' pathLength="1"','')
  html.append(f'<div class="{k}" style="left:{l}px;top:{t}px;width:{w}px;height:{h}px">{s}</div>')
page=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rekursio logo intro, night</title>
<!-- Rekursio "41 / Logo intro / Night", coded from the Figma keyframes (5.5 s loop):
     the emblem and wordmark trace on as lines, the fills fade in, the lines fade out,
     then the eyes open and the snow leopard blinks once. Assets are the Figma exports. -->
<style>
html,body{{margin:0;height:100%;overflow:hidden;background:#101310}}
body{{display:flex;align-items:center;justify-content:center}}
:root{{--T:5.5s}}
.stage{{position:relative;width:1920px;height:1080px;flex:none;background:#101310}}
.stage>div{{position:absolute}}
.stage svg{{display:block;width:100%;height:100%}}
.ln{{animation:lnfade var(--T) linear infinite}}
@keyframes lnfade{{0%,54.545%{{opacity:1;animation-timing-function:ease-out}}67.273%,100%{{opacity:0}}}}
.fill{{animation:fillin var(--T) linear infinite}}
@keyframes fillin{{0%,45.455%{{opacity:0;animation-timing-function:ease-out}}58.182%,100%{{opacity:1}}}}
.eye{{transform-origin:50% 50%;animation:eyeo var(--T) linear infinite,blink var(--T) linear infinite}}
@keyframes eyeo{{0%,59.818%{{opacity:0}}60%,100%{{opacity:1}}}}
@keyframes blink{{0%,60%{{transform:scaleY(.01);animation-timing-function:ease-out}}68.182%{{transform:scaleY(1)}}72.727%{{transform:scaleY(1);animation-timing-function:ease-in}}75.455%{{transform:scaleY(.1);animation-timing-function:ease-out}}83.636%,100%{{transform:scaleY(1)}}}}
{"".join(css)}
@media (prefers-reduced-motion:reduce){{.stage *{{animation:none!important}}.ln{{opacity:0}}}}
</style></head><body>
<div class="stage" id="s">{"".join(html)}</div>
<script>const s=document.getElementById("s");const fit=()=>{{s.style.transform="scale("+Math.min(innerWidth/1920,innerHeight/1080)+")"}};fit();addEventListener("resize",fit);</script>
</body></html>
'''
open('intro.html','w').write(page)
