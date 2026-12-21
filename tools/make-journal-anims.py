# Writes the coded journal animations in content/media/journal/.
# Run: python3 tools/make-journal-anims.py content/media/journal
import os,sys
OUT=sys.argv[1]
HEAD='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>
<style>
html,body{{margin:0;height:100%;background:{bg};overflow:hidden}}
svg{{display:block;width:100%;height:100%}}
text{{font-family:"DM Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:15px;letter-spacing:-.02em;fill:#111212}}
.sans{{font-family:Inter,system-ui,sans-serif;letter-spacing:-.02em}}
:root{{--e:cubic-bezier(.16,1,.3,1)}}
{css}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}{still}}}
</style></head><body>
<svg viewBox="0 0 800 450" role="img" aria-label="{title}">{svg}</svg>
</body></html>
'''
A={}

# 1. A non-linear path: a winding route through four stops.
A['a-non-linear-path']=dict(title='A winding path from the Senate to the OR, the lab and a startup',bg='#F6F5F0',
css='''.route{fill:none;stroke:#111212;stroke-width:3;stroke-dasharray:1400;stroke-dashoffset:1400;stroke-linecap:round;animation:draw 9s var(--e) infinite}
.stop{opacity:0;transform-box:fill-box;transform-origin:center;animation:pop 9s infinite}
.s2{animation-delay:.9s}.s3{animation-delay:1.8s}.s4{animation-delay:2.7s}
.dot{offset-path:path("M90 330 C170 120 260 100 300 220 S420 380 480 250 S560 60 650 130 S720 300 700 330");animation:walk 9s var(--e) infinite}
@keyframes draw{0%{stroke-dashoffset:1400}45%,85%{stroke-dashoffset:0}95%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes pop{0%,8%{opacity:0;transform:scale(.6)}14%,85%{opacity:1;transform:none}95%,100%{opacity:0}}
@keyframes walk{0%{offset-distance:0%}45%,85%{offset-distance:100%;opacity:1}95%,100%{offset-distance:100%;opacity:0}}''',
still='.route{stroke-dashoffset:0}.stop{opacity:1}.dot{offset-distance:100%}',
svg='''<path class="route" d="M90 330 C170 120 260 100 300 220 S420 380 480 250 S560 60 650 130 S720 300 700 330"/>
<g class="stop s1"><rect x="40" y="340" width="120" height="44" fill="#36C5F0" stroke="#111212" stroke-width="2"/><text x="100" y="368" text-anchor="middle">SENATE</text></g>
<g class="stop s2"><rect x="250" y="100" width="110" height="44" fill="#E01E5A" stroke="#111212" stroke-width="2"/><text x="305" y="128" text-anchor="middle" style="fill:#fff">THE OR</text></g>
<g class="stop s3"><rect x="420" y="330" width="120" height="44" fill="#2EB67D" stroke="#111212" stroke-width="2"/><text x="480" y="358" text-anchor="middle">RNA LAB</text></g>
<g class="stop s4"><rect x="600" y="70" width="130" height="44" fill="#ECB22E" stroke="#111212" stroke-width="2"/><text x="665" y="98" text-anchor="middle">STARTUP</text></g>
<circle class="dot" r="9" fill="#111212"/>''')

# 2. Caviar and white chocolate: shared compounds vs contrast.
A['caviar-and-white-chocolate']=dict(title='Two ingredients: what they share, and how they differ',bg='#F6F5F0',
css='''.l{stroke:#111212;stroke-width:2;stroke-dasharray:6 6;opacity:0;animation:link 8s infinite}
.l2{animation-delay:.4s}.l3{animation-delay:.8s}
.m{transform-box:fill-box;transform-origin:center;animation:bob 4s ease-in-out infinite}
.m2{animation-delay:-2s}
.cap{opacity:0;animation:cap 8s infinite}.cap2{animation-delay:4s}
@keyframes link{0%,10%{opacity:0}20%,45%{opacity:1}55%,100%{opacity:0}}
@keyframes bob{50%{transform:translateY(-8px)}}
@keyframes cap{0%,8%{opacity:0}15%,45%{opacity:1}52%,100%{opacity:0}}''',
still='.l{opacity:1}.cap{opacity:1}.cap2{opacity:0}',
svg='''<g class="m"><circle cx="220" cy="210" r="110" fill="#111212"/>
<g fill="#3a3f45">'''+''.join(f'<circle cx="{180+(i%4)*28}" cy="{170+(i//4)*28}" r="11"/>' for i in range(12))+'''</g>
<text x="220" y="360" text-anchor="middle">CAVIAR</text></g>
<g class="m m2"><rect x="470" y="110" width="200" height="200" rx="18" fill="#F3E9D2" stroke="#111212" stroke-width="2"/>
<path d="M470 177 H670 M470 243 H670 M537 110 V310 M603 110 V310" stroke="#d8c9a6" stroke-width="2"/>
<text x="570" y="360" text-anchor="middle">WHITE CHOCOLATE</text></g>
<line class="l l1" x1="330" y1="170" x2="470" y2="170"/><line class="l l2" x1="335" y1="210" x2="470" y2="210"/><line class="l l3" x1="330" y1="250" x2="470" y2="250"/>
<text class="cap" x="400" y="60" text-anchor="middle">SHARED FLAVOR COMPOUNDS</text>
<text class="cap cap2" x="400" y="60" text-anchor="middle">OR OPPOSITES THAT COMPLETE EACH OTHER</text>''')

# 3. Directing the build: design vs build, gap gets ruled closed.
A['directing-the-build-not-just-the-design']=dict(title='The Figma design and the build, and the gap between them closing',bg='#F6F5F0',
css='''.b{transform-box:fill-box;animation:fix 7s var(--e) infinite}
.b1{--dx:14px;--dy:6px}.b2{--dx:-10px;--dy:10px;animation-delay:.3s}.b3{--dx:18px;--dy:-4px;animation-delay:.6s}
.gap{fill:none;stroke:#E01E5A;stroke-width:2;stroke-dasharray:5 4;animation:gap 7s infinite}
.g2{animation-delay:.3s}.g3{animation-delay:.6s}
.ok{opacity:0;animation:ok 7s infinite}
@keyframes fix{0%,25%{transform:translate(var(--dx),var(--dy))}50%,100%{transform:none}}
@keyframes gap{0%,25%{opacity:1}45%,100%{opacity:0}}
@keyframes ok{0%,55%{opacity:0}62%,92%{opacity:1}100%{opacity:0}}''',
still='.b{transform:none}.gap{opacity:0}.ok{opacity:1}',
svg='''<text x="210" y="56" text-anchor="middle">FIGMA</text><text x="590" y="56" text-anchor="middle">THE BUILD</text>
<g><rect x="130" y="72" width="160" height="320" rx="22" fill="#fff" stroke="#111212" stroke-width="2"/>
<rect x="150" y="100" width="120" height="16" fill="#111212"/><rect x="150" y="136" width="120" height="110" fill="#C86DD7"/><rect x="150" y="262" width="80" height="12" fill="#999"/><rect x="150" y="330" width="120" height="36" fill="#FF6B5B"/></g>
<g><rect x="510" y="72" width="160" height="320" rx="22" fill="#fff" stroke="#111212" stroke-width="2"/>
<rect class="gap g1" x="528" y="132" width="124" height="118"/><rect class="gap g2" x="528" y="258" width="88" height="20"/><rect class="gap g3" x="528" y="326" width="124" height="44"/>
<rect x="530" y="100" width="120" height="16" fill="#111212"/>
<rect class="b b1" x="530" y="136" width="120" height="110" fill="#C86DD7"/><rect class="b b2" x="530" y="262" width="80" height="12" fill="#999"/><rect class="b b3" x="530" y="330" width="120" height="36" fill="#FF6B5B"/></g>
<path d="M320 232 H480" stroke="#111212" stroke-width="2" marker-end="url(#a)"/>
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#111212"/></marker></defs>
<text x="400" y="220" text-anchor="middle">RULING</text>
<g class="ok"><rect x="535" y="404" width="110" height="30" fill="#2EB67D" stroke="#111212" stroke-width="2"/><text x="590" y="424" text-anchor="middle">DONE</text></g>''')

# 4. Eight show pages, one kept.
cards=''.join(f'<g class="c c{i}" style="--x:{(i-3.5)*82}px;--r:{(i-3.5)*3}deg"><rect x="365" y="135" width="70" height="140" rx="10" fill="#fff" stroke="#111212" stroke-width="2"/><rect x="375" y="148" width="50" height="40" fill="{["#C86DD7","#36C5F0","#ECB22E","#E01E5A","#2EB67D","#FF6B5B","#6E7BF2","#111212"][i]}"/><rect x="375" y="198" width="40" height="6" fill="#999"/><rect x="375" y="210" width="30" height="6" fill="#ccc"/><text x="400" y="300" text-anchor="middle">{i+1:02d}</text></g>' for i in range(8))
A['eight-show-pages-and-the-one-we-kept']=dict(title='Eight show page directions narrowed down to one',bg='#F6F5F0',
css='''.c{transform-box:view-box;transform-origin:400px 205px;animation:fan 8s var(--e) infinite}
.c5{animation-name:keep}
@keyframes fan{0%,5%{transform:none;opacity:1}25%,45%{transform:translateX(var(--x)) rotate(var(--r));opacity:1}60%,90%{transform:translateX(var(--x)) rotate(var(--r)) translateY(40px);opacity:0}100%{transform:none;opacity:0}}
@keyframes keep{0%,5%{transform:none}25%,45%{transform:translateX(var(--x)) rotate(var(--r))}62%,90%{transform:scale(1.55)}100%{transform:none}}
.lab{opacity:0;animation:lab 8s infinite}@keyframes lab{0%,60%{opacity:0}66%,90%{opacity:1}100%{opacity:0}}''',
still='.c{opacity:0}.c5{opacity:1;transform:scale(1.55)}.lab{opacity:1}',
svg=cards+'<text class="lab" x="400" y="420" text-anchor="middle">THE ONE WE KEPT</text><text x="400" y="50" text-anchor="middle">EXPLORE WIDE, THEN CUT HARD</text>')

# 5. Light mode is not dark mode inverted: colour jobs.
A['light-mode-is-not-dark-mode-inverted']=dict(title='Dark and light themes where each colour keeps one job',bg='#F6F5F0',
css='''.th{animation:flip 8s infinite}.lt{animation-name:flip2}
@keyframes flip{0%,40%{opacity:1}50%,90%{opacity:0}100%{opacity:1}}
@keyframes flip2{0%,40%{opacity:0}50%,90%{opacity:1}100%{opacity:0}}
.job{opacity:0;animation:job 8s infinite}.j2{animation-delay:.4s}.j3{animation-delay:.8s}
@keyframes job{0%,5%{opacity:0;transform:translateX(-8px)}12%,95%{opacity:1;transform:none}100%{opacity:0}}''',
still='.lt{opacity:0}.job{opacity:1}',
svg='''<g class="th"><rect x="80" y="70" width="200" height="320" rx="24" fill="#0B0B0C" stroke="#111212" stroke-width="2"/><rect x="104" y="104" width="120" height="14" fill="#F2F2F2"/>
<rect x="104" y="140" width="152" height="90" rx="8" fill="#1C1C1E"/><circle cx="130" cy="260" r="12" fill="#36C5F0"/><rect x="104" y="330" width="152" height="36" rx="18" fill="#FF6B5B"/><rect x="150" y="254" width="70" height="12" fill="#8E7CF0"/></g>
<g class="th lt"><rect x="80" y="70" width="200" height="320" rx="24" fill="#FFFFFF" stroke="#111212" stroke-width="2"/><rect x="104" y="104" width="120" height="14" fill="#111212"/>
<rect x="104" y="140" width="152" height="90" rx="8" fill="#F1EFEA"/><circle cx="130" cy="260" r="12" fill="#1597C4"/><rect x="104" y="330" width="152" height="36" rx="18" fill="#F0553F"/><rect x="150" y="254" width="70" height="12" fill="#6B57E0"/></g>
<text x="180" y="420" text-anchor="middle">SAME JOBS, TUNED PER THEME</text>
<g class="job j1"><rect x="360" y="110" width="40" height="40" fill="#FF6B5B" stroke="#111212" stroke-width="2"/><text x="420" y="136">CORAL  →  ACTIONS</text></g>
<g class="job j2"><rect x="360" y="190" width="40" height="40" fill="#36C5F0" stroke="#111212" stroke-width="2"/><text x="420" y="216">CYAN   →  WHAT YOU FOLLOW</text></g>
<g class="job j3"><rect x="360" y="270" width="40" height="40" fill="#8E7CF0" stroke="#111212" stroke-width="2"/><text x="420" y="296">PURPLE →  POINTS THE WAY</text></g>
<text x="360" y="360" style="fill:#666">HEADINGS GET NO BRAND COLOUR.</text>''')

# 6. My first loss in the OR: a quiet monitor trace that slows to a horizon.
A['my-first-loss-in-the-or']=dict(title='A quiet monitor line',bg='#0E1113',
css='''.tr{fill:none;stroke:#2EB67D;stroke-width:2.5;stroke-linejoin:round;stroke-dasharray:1700;stroke-dashoffset:1700;animation:tr 10s linear infinite}
@keyframes tr{0%{stroke-dashoffset:1700;opacity:1}70%{stroke-dashoffset:0;opacity:1}90%,100%{stroke-dashoffset:0;opacity:0}}
.grid{stroke:#1d2a25;stroke-width:1}''',
still='.tr{stroke-dashoffset:0}',
svg=''.join(f'<line class="grid" x1="{x}" y1="40" x2="{x}" y2="410"/>' for x in range(40,800,40))+''.join(f'<line class="grid" x1="0" y1="{y}" x2="800" y2="{y}"/>' for y in range(50,420,40))+
'<path class="tr" d="M0 225 H80 l10 -8 l8 8 h12 l6 -70 l8 120 l6 -50 h30 l10 -10 l10 10 H250 l8 -6 l6 6 h10 l5 -50 l7 90 l5 -40 h40 l9 -8 l9 8 H430 l6 -4 l5 4 h10 l4 -26 l6 46 l4 -20 h60 l6 -3 l6 3 H800"/>')

# 8. The decisive moment: viewfinder, figure crosses thirds, shutter.
A['the-decisive-moment']=dict(title='A figure crosses the frame and the shutter fires at the moment it lands on the grid',bg='#F6F5F0',
css='''.fig{animation:run 6s linear infinite}
@keyframes run{0%{transform:translate(-120px,0)}55%{transform:translate(267px,0)}100%{transform:translate(267px,0)}}
.sh{opacity:0;animation:sh 6s infinite}@keyframes sh{0%,54%{opacity:0}55%{opacity:1}58%{opacity:0}100%{opacity:0}}
.fr{opacity:0;animation:fr 6s infinite}@keyframes fr{0%,56%{opacity:0}60%,94%{opacity:1}100%{opacity:0}}''',
still='.fig{transform:translate(267px,0)}.fr{opacity:1}',
svg='''<rect x="100" y="60" width="600" height="330" fill="#E9E6DD" stroke="#111212" stroke-width="2"/>
<path d="M300 60 V390 M500 60 V390 M100 170 H700 M100 280 H700" stroke="#111212" stroke-opacity=".25" stroke-width="1.5"/>
<path d="M100 330 H700" stroke="#111212" stroke-width="2"/><ellipse cx="420" cy="345" rx="160" ry="12" fill="#C9D9E0"/>
<g class="fig"><g transform="translate(130 0)"><circle cx="0" cy="190" r="13" fill="#111212"/><path d="M0 204 L-6 250 M-6 250 L-34 272 M-6 250 L26 262 M-2 214 L-30 222 M-2 214 L28 200" stroke="#111212" stroke-width="7" stroke-linecap="round" fill="none"/></g></g>
<g fill="none" stroke="#111212" stroke-width="3"><path d="M100 90 V60 H130 M670 60 H700 V90 M700 360 V390 H670 M130 390 H100 V360"/></g>
<circle class="fr" cx="400" cy="250" r="6" fill="#E01E5A"/><text class="fr" x="414" y="256" style="fill:#E01E5A">CLICK</text>
<rect class="sh" x="100" y="60" width="600" height="330" fill="#111212"/>
<text x="400" y="428" text-anchor="middle">SEE IT BEFORE IT HAPPENS</text>''')

# 9. Honeycomb that swells in the middle.
import math
cells=''
cols=['#C86DD7','#36C5F0','#ECB22E','#E01E5A','#2EB67D','#FF6B5B','#6E7BF2','#F2A5C0']
k=0
for r in range(-3,4):
  for q in range(-6,7):
    x=400+q*64+(r%2)*32; y=225+r*56
    if 30<x<770 and 20<y<430:
      d=math.hypot(x-400,y-225)
      cells+=f'<circle class="h" cx="{x}" cy="{y}" r="24" fill="{cols[k%8]}" style="--d:{d:.0f}"/>';k+=1
A['the-one-place-briefly-is-allowed-to-be-new']=dict(title='A honeycomb of show covers that swell as they reach the centre',bg='#0B0B0C',
css='''.w{animation:pan 9s ease-in-out infinite}
@keyframes pan{0%,100%{transform:translate(0,0)}33%{transform:translate(-64px,28px)}66%{transform:translate(48px,-28px)}}
.h{transform-box:fill-box;transform-origin:center}''',
still='',
svg=f'<g class="w">{cells}</g><circle cx="400" cy="225" r="40" fill="none" stroke="#fff" stroke-opacity=".0"/>'+'''
<script>
const hs=[...document.querySelectorAll('.h')],w=document.querySelector('.w');
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function f(){const m=new DOMMatrix(getComputedStyle(w).transform);hs.forEach(h=>{const x=+h.getAttribute('cx')+m.e-400,y=+h.getAttribute('cy')+m.f-225;const d=Math.hypot(x,y);const s=Math.max(.35,1.45-d/260);h.style.transform='scale('+s+')';h.style.opacity=Math.max(.25,1.2-d/330)});if(!rm)requestAnimationFrame(f)}f();
</script>''')

# 10. Trade as a relationship: scale finds balance.
A['trade-as-a-relationship']=dict(title='A balance scale settling level: honest dealing, fair value, mutual consent',bg='#F6F5F0',
css='''.beam{transform-origin:400px 150px;animation:bal 7s var(--e) infinite}
.pan{animation:counter 7s var(--e) infinite}
@keyframes bal{0%{transform:rotate(-12deg)}20%{transform:rotate(8deg)}38%{transform:rotate(-4deg)}52%,100%{transform:rotate(0)}}
.p{opacity:0;animation:p 7s infinite}.p2{animation-delay:.5s}.p3{animation-delay:1s}
@keyframes p{0%,52%{opacity:0}60%,95%{opacity:1}100%{opacity:0}}''',
still='.beam{transform:none}.p{opacity:1}',
svg='''<path d="M400 150 V360 M330 360 H470" stroke="#111212" stroke-width="5" stroke-linecap="round"/><circle cx="400" cy="150" r="9" fill="#111212"/>
<g class="beam"><path d="M220 150 H580" stroke="#111212" stroke-width="5" stroke-linecap="round"/>
<path d="M220 150 L180 250 H260 Z M580 150 L540 250 H620 Z" fill="none" stroke="#111212" stroke-width="2"/>
<path d="M175 250 H265 a45 18 0 0 1 -90 0z" fill="#36C5F0" stroke="#111212" stroke-width="2"/><path d="M535 250 H625 a45 18 0 0 1 -90 0z" fill="#ECB22E" stroke="#111212" stroke-width="2"/></g>
<text class="p p1" x="150" y="405">HONEST DEALING</text><text class="p p2" x="400" y="405" text-anchor="middle">FAIR VALUE</text><text class="p p3" x="650" y="405" text-anchor="end">MUTUAL CONSENT</text>''')

# 11. Who will thrive: three figures, artist, hungry, curious.
A['who-will-thrive']=dict(title='Artists, hungry people and people who ask questions',bg='#F6F5F0',
css='''.t{transform-box:fill-box;transform-origin:center bottom;animation:up 6s var(--e) infinite}.t2{animation-delay:.4s}.t3{animation-delay:.8s}
@keyframes up{0%{transform:scaleY(.2);opacity:0}25%,85%{transform:none;opacity:1}100%{opacity:0}}
.q{animation:q 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes q{50%{transform:translateY(-6px) rotate(8deg)}}
.brush{stroke-dasharray:240;stroke-dashoffset:240;animation:brush 6s infinite}@keyframes brush{0%,20%{stroke-dashoffset:240}50%,100%{stroke-dashoffset:0}}''',
still='.brush{stroke-dashoffset:0}',
svg='''<g class="t t1"><rect x="110" y="120" width="160" height="230" fill="#E01E5A" stroke="#111212" stroke-width="2"/>
<path class="brush" d="M135 300 C160 220 200 320 245 170" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>
<g class="t t2"><rect x="320" y="120" width="160" height="230" fill="#ECB22E" stroke="#111212" stroke-width="2"/>
<path d="M400 160 l14 40 h42 l-34 25 l13 40 l-35 -24 l-35 24 l13 -40 l-34 -25 h42z" fill="#111212"/></g>
<g class="t t3"><rect x="530" y="120" width="160" height="230" fill="#36C5F0" stroke="#111212" stroke-width="2"/>
<text class="q sans" x="610" y="275" text-anchor="middle" style="font-size:120px;font-weight:600">?</text></g>
<text x="190" y="390" text-anchor="middle">ARTISTS</text><text x="400" y="390" text-anchor="middle">THE HUNGRY</text><text x="610" y="390" text-anchor="middle">THE CURIOUS</text>''')

# 12. Why Briefly stays audio: waveform, the brief is cut from the real audio.
import random
random.seed(4)
bars=''
hs=[random.randint(14,90) for _ in range(60)]
sel=set(list(range(8,15))+list(range(27,33))+list(range(45,51)))
for i,h in enumerate(hs):
  x=70+i*11
  bars+=f'<rect class="w{" s" if i in sel else ""}" x="{x}" y="{170-h/2}" width="6" height="{h}" rx="3"/>'
bh=[hs[i] for i in sorted(sel)]
brief=''.join(f'<rect x="{400-len(bh)*11/2+j*11}" y="{340-h/2}" width="6" height="{h}" rx="3" fill="#C86DD7"/>' for j,h in enumerate(bh))
A['why-briefly-stays-audio']=dict(title='The brief is cut from the real podcast audio, not rewritten as text',bg='#0B0B0C',
css='''.w{fill:#5b5b60}.s{animation:sel 8s infinite}
@keyframes sel{0%,15%{fill:#5b5b60}25%,100%{fill:#C86DD7}}
.br{opacity:0;animation:br 8s var(--e) infinite}@keyframes br{0%,35%{opacity:0;transform:translateY(-30px)}50%,92%{opacity:1;transform:none}100%{opacity:0}}
.ph{animation:ph 8s linear infinite}@keyframes ph{0%{transform:translateX(0)}100%{transform:translateX(660px)}}
text{fill:#F2F2F2}''',
still='.s{fill:#C86DD7}.br{opacity:1}',
svg=f'<text x="70" y="70">FULL EPISODE</text>{bars}<rect class="ph" x="68" y="110" width="2" height="120" fill="#fff"/><g class="br"><text x="400" y="285" text-anchor="middle">THE BRIEF · SAME VOICES, SHORTER</text>{brief}</g>')

# 13. Wrapping the new in the familiar.
A['wrapping-the-new-in-the-familiar']=dict(title='Something new arrives wrapped in something familiar',bg='#F6F5F0',
css='''.nw{transform-box:fill-box;transform-origin:center;animation:nw 7s var(--e) infinite}
@keyframes nw{0%{transform:translate(-220px,0) rotate(-40deg)}35%,90%{transform:none}100%{transform:none}}
.wr{stroke-dasharray:900;stroke-dashoffset:900;animation:wr 7s var(--e) infinite}
@keyframes wr{0%,35%{stroke-dashoffset:900}65%,90%{stroke-dashoffset:0;fill-opacity:1}100%{stroke-dashoffset:0}}
.wf{opacity:0;animation:wf 7s infinite}@keyframes wf{0%,55%{opacity:0}65%,92%{opacity:1}100%{opacity:0}}''',
still='.nw{transform:none}.wr{stroke-dashoffset:0}.wf{opacity:1}',
svg='''<g class="wf"><circle cx="400" cy="220" r="130" fill="#ECB22E"/></g>
<circle class="wr" cx="400" cy="220" r="130" fill="none" stroke="#111212" stroke-width="4"/>
<path class="nw" d="M400 160 l18 34 l40 -6 l-22 34 l26 30 l-40 4 l-6 40 l-28 -28 l-34 20 l4 -40 l-36 -18 l36 -18 l-8 -40 l34 20z" fill="#E01E5A" stroke="#111212" stroke-width="2"/>
<text x="400" y="400" text-anchor="middle">THE NEW THING, INSIDE THE FAMILIAR ONE</text>''')

for k,v in A.items():
  open(os.path.join(OUT,k+'.html'),'w').write(HEAD.format(**v))
print(len(A))

import random
random.seed(7)
dots=''
for i in range(140):
  x=random.uniform(60,740); y=random.uniform(60,390)
  tx=400+random.gauss(0,1)*150; ty=225+random.gauss(0,1)*80
  c=['#36C5F0','#ECB22E','#E01E5A','#2EB67D','#111212'][i%5]
  dots+=f'<circle class="p" cx="{tx:.0f}" cy="{ty:.0f}" r="6" fill="{c}" style="--x:{x-tx:.0f}px;--y:{y-ty:.0f}px;animation-delay:{-random.random()*0.6:.2f}s"/>'
links=''.join(f'<line class="k" x1="{400+random.gauss(0,1)*120:.0f}" y1="{225+random.gauss(0,1)*60:.0f}" x2="{400+random.gauss(0,1)*120:.0f}" y2="{225+random.gauss(0,1)*60:.0f}" style="animation-delay:{i*0.15:.2f}s"/>' for i in range(14))
B=dict(title='A crowd gathering in one room and finding each other',bg='#F6F5F0',
css='''.p{animation:g 8s var(--e) infinite}@keyframes g{0%{transform:translate(var(--x),var(--y));opacity:.35}40%,85%{transform:none;opacity:1}100%{transform:translate(var(--x),var(--y));opacity:.35}}
.k{stroke:#111212;stroke-width:1.5;opacity:0;animation:k 8s infinite}@keyframes k{0%,45%{opacity:0}55%,85%{opacity:.5}95%,100%{opacity:0}}''',
still='.p{transform:none;opacity:1}.k{opacity:.5}',
svg=links+dots+'<text x="400" y="430" text-anchor="middle">ONE ROOM, THOUSANDS OF PEOPLE BUILDING WITH THEIR VALUES</text>')
open(os.path.join(OUT,'notes-from-muslims-in-business.html'),'w').write(HEAD.format(**B))
