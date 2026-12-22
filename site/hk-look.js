// First look: the Playground photo wall. It is blurred and grey except where the
// visitor looks, and it can draw the path they took. hk.js calls hkLook() once
// the section is in place. Photos and wording are in content/site.json under
// playground.gallery; styles are in hk-look.css.
window.hkLook=function(root){
const G=JSON.parse(root.querySelector('script').textContent),D=G.photos;
const $=(s,r=root)=>r.querySelector(s),wall=$('.hkl-wall'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const area=(d,html,tag='div')=>{const e=document.createElement(tag);e.style.gridArea=d.id;e.innerHTML=html;return e};
const im=(d,k)=>`<img src="${G.path}${d.id}${k}.jpg" data-photo="${d.id}" alt="" draggable="false">`;
const cap=$('.hkl-cap'),eye=$('.hkl-eye'),scan=$('.hkl-scan'),box=$('.hkl-box');
const intro=`<h1>${G.heading.join(' <br>')}</h1><p>${G.intro}</p>`;
const title=document.createElement('div');title.className='hkl-title';title.innerHTML=intro;
const ghostTitle=title.cloneNode(true);ghostTitle.setAttribute('aria-hidden','true');
D.forEach(d=>{d.lo=area(d,im(d,'-lo')+im(d,'-mid'));$('.hkl-lo').append(d.lo);$('.hkl-mid').append(area(d,im(d,'-mid')));$('.hkl-hi').append(area(d,im(d,'')));
  d.b=area(d,'','button');d.b.type='button';d.b.setAttribute('aria-label',d.cap+'. Open the photo');$('.hkl-hit').append(d.b);
  d.b.onclick=()=>{if(touch&&!all&&d!==ready)return;show(d)};
  d.b.onfocus=()=>{if(d.b.matches(':focus-visible')&&!all){human();inside=true;aim(...face(d))}}});
$('.hkl-hit').append(title);

let R,all=false,report=false,ready=null,live=false,inside=false;
let gaze={x:0,y:0},want={x:0,y:0},fix=[],cur=null,last=0,run=null,recent=0;
const seen=()=>D.filter(d=>d.got);

// Crop every photo around its face, in all three layers.
function crop(){R=wall.getBoundingClientRect();wall.style.setProperty('--r',Math.round(Math.max(66,Math.min(R.width*.095,150)))+'px');
  D.forEach(d=>{const b=d.b.getBoundingClientRect(),r={x:b.left-R.left,y:b.top-R.top,w:b.width,h:b.height};d.r=r;
    const s=Math.max(r.w/d.w,r.h/d.h),pos=(size,box,f,at)=>size-box<1?50:Math.max(0,Math.min(100,(f*size-at*box)/(size-box)*100));
    const px=pos(d.w*s,r.w,d.face[0],.5),py=pos(d.h*s,r.h,d.face[1],.42);
    d.f=[r.x+d.face[0]*d.w*s-(d.w*s-r.w)*px/100,r.y+d.face[1]*d.h*s-(d.h*s-r.h)*py/100];
    root.querySelectorAll('[data-photo="'+d.id+'"]').forEach(i=>i.style.objectPosition=px+'% '+py+'%')});
  if(report)draw()}
const face=d=>d.f,tile=(x,y)=>D.find(d=>x>=d.r.x&&x<=d.r.x+d.r.w&&y>=d.r.y&&y<=d.r.y+d.r.h);
const aim=(x,y)=>{want.x=x;want.y=y};

function label(d){if(!d){cap.classList.remove('hkl-on');cap.d=null;return}
  if(cap.d!==d){cap.d=d;cap.textContent=d.cap;cap.className='hkl-cap hkl-note hkl-on hkl-t-'+d.tint}
  const w=cap.offsetWidth,h=cap.offsetHeight,rad=parseFloat(wall.style.getPropertyValue('--r'));
  let x=all?d.r.x+d.r.w/2:gaze.x,y=all?d.r.y+d.r.h-h-14:gaze.y+rad-6;if(y+h>R.height-8)y=gaze.y-rad-h+6;
  cap.style.translate=`${Math.max(12,Math.min(R.width-w-12,x-w/2))}px ${Math.max(8,y)}px`}

// A fixation is the gaze holding within 36px for 200ms, as in an eye tracker's dispersion filter.
function track(t,dt){const p=gaze;
  if(cur&&Math.hypot(p.x-cur.x,p.y-cur.y)<36){cur.t=Math.min(4000,cur.t+dt);const k=Math.min(1,dt/cur.t);cur.x+=(p.x-cur.x)*k;cur.y+=(p.y-cur.y)*k}else cur={x:p.x,y:p.y,t:0};
  if(cur.t>200){const d=tile(cur.x,cur.y);
    if(!cur.on){cur.on=true;cur.d=d;if(live){cur.fx=cur.x/R.width;cur.fy=cur.y/R.height;fix.push(cur)}}
    if(live&&d&&!d.got){d.got=true;d.lo.classList.add('hkl-got');count()}
    label(d);recent=t}
  else if(t-recent>260||(cap.d&&tile(p.x,p.y)!==cap.d))label(null)}
function count(){const n=seen().length;$('.hkl-seen').textContent=n+' of '+D.length+' seen';$('.hkl-path').disabled=n<2;
  if(n===D.length)$('.hkl-how').textContent='You saw all of them.'}
function tick(t){run=requestAnimationFrame(tick);const dt=Math.min(60,t-last);last=t;if(!R||all||document.hidden)return;
  if(!live)ghost(t);const k=reduce?1:1-Math.exp(-dt/(live&&!touch?28:55));gaze.x+=(want.x-gaze.x)*k;gaze.y+=(want.y-gaze.y)*k;
  wall.style.setProperty('--x',gaze.x.toFixed(1)+'px');wall.style.setProperty('--y',gaze.y.toFixed(1)+'px');eye.style.transform=`translate(${gaze.x}px,${gaze.y}px)`;
  if(!live||inside||touch)track(t,dt)}

// Until someone takes over, a stand-in gaze hops from face to face.
const hops=['eeg','lily','ufc','oman','kick','mibc','eid','or','cannon','grad'];let hop=0,due=0;
function ghost(t){if(reduce){if(!due){due=1;aim(...face(D.find(d=>d.id==='eeg')))}return}
  if(t>due){const id=hops[hop++%hops.length],f=face(D.find(d=>d.id===id));aim(f[0],f[1]);due=t+1500+Math.random()*500}}
function human(){if(live)return;live=true;cur=null;label(null)}

const at=e=>{R=wall.getBoundingClientRect();return[e.clientX-R.left,e.clientY-R.top]};
$('.hkl-seen').textContent='0 of '+D.length+' seen';
wall.addEventListener('pointerenter',()=>inside=true);wall.addEventListener('pointerleave',()=>{inside=false;cur=null;if(all||live&&!touch)label(null)});
wall.addEventListener('pointermove',e=>{const p=at(e);inside=true;if(all){if(!report)label(tile(...p));return}human();aim(...p)});
wall.addEventListener('pointerdown',e=>{const p=at(e);if(all)return;human();ready=tile(gaze.x,gaze.y)===tile(...p)&&cap.d===tile(...p)?tile(...p):null;aim(...p)});

function mode(m){all=m!=='eye';report=m==='report';wall.classList.toggle('hkl-all',all);wall.classList.toggle('hkl-report',report);label(null);cur=null;
  $('.hkl-lights').setAttribute('aria-pressed',m==='lights');$('.hkl-lights').textContent=m==='lights'?'Lights off':'Lights on';
  $('.hkl-path').textContent=report?'Look again':'Show where I looked';
  $('.hkl-how').textContent=report?'Bigger circle, longer look.':m==='lights'?(touch?'Tap a photo to open it.':'Click a photo to open it.'):HOW;
  title.innerHTML=intro;if(report){draw();const s={};fix.forEach(f=>{if(f.d)s[f.d.id]=(s[f.d.id]||0)+f.t});
    const first=fix.find(f=>f.d),top=D.filter(d=>s[d.id]).sort((a,b)=>s[b.id]-s[a.id])[0],miss=D.length-seen().length;
    const dl=document.createElement('dl');for(const[a,b]of[['First',first?.d.cap],['Longest',top&&`${top.cap}, ${(s[top.id]/1000).toFixed(1)}s`],['Missed',miss?miss+(miss>1?' photos':' photo'):'Nothing']]){const t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b||'';dl.append(t,v)}
    title.replaceChildren(dl)}}
function draw(){const p=fix.map(f=>[f.fx*R.width,f.fy*R.height,Math.min(46,11+Math.sqrt(f.t)*.62)]);
  scan.innerHTML=`<polyline points="${p.map(q=>q[0].toFixed()+','+q[1].toFixed()).join(' ')}"/>`+p.map((q,i)=>`<circle cx="${q[0].toFixed()}" cy="${q[1].toFixed()}" r="${q[2].toFixed(1)}"/><text x="${q[0].toFixed()}" y="${q[1].toFixed()}">${i+1}</text>`).join('');
  const l=scan.firstChild;if(!reduce&&l.getTotalLength&&!draw.done){const n=l.getTotalLength();l.animate([{strokeDasharray:n,strokeDashoffset:n},{strokeDasharray:n,strokeDashoffset:0}],{duration:900,easing:'ease-out'})}}
$('.hkl-lights').onclick=()=>{human();mode(all&&!report?'eye':'lights')};
$('.hkl-path').onclick=()=>{if(report){fix=[];D.forEach(d=>{d.got=false;d.lo.classList.remove('hkl-got')});count();mode('eye')}else mode('report')};

function show(d){const i=$('img',box);i.src=G.path+d.id+'.jpg';i.alt=d.cap;$('.hkl-bcap').textContent=d.cap;const a=$('.hkl-more',box);a.hidden=!d.link;if(d.link){a.href=d.link;a.textContent=d.linkText}box.showModal()}
$('button',box).onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};

const HOW=touch?'Your finger is your eye. Tap or drag.':'Your cursor is your eye. Move it around.';$('.hkl-how').textContent=HOW;
new ResizeObserver(crop).observe(wall);crop();gaze={x:R.width/2,y:R.height/2};want={...gaze};run=requestAnimationFrame(tick);
};

// The snow leopard over the game cards: its eyes follow the pointer, it blinks,
// and it shuts its eyes while you pet it.
window.hkLeo=function(el){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,eyes=[...el.querySelectorAll('.hkl-pupil')],glints=[...el.querySelectorAll('.hkl-glint')];
let x=0,y=0,tx=0,ty=0,run=0,petting=false,seen=false;
const move=(list,k)=>list.forEach(e=>e.setAttribute('transform',`translate(${(x*k).toFixed(2)} ${(y*k).toFixed(2)})`));
const draw=()=>{const k=reduce?1:.16;x+=(tx-x)*k;y+=(ty-y)*k;move(eyes,1);move(glints,.6);
  run=Math.abs(tx-x)+Math.abs(ty-y)>.05?requestAnimationFrame(draw):0};
// The leopard is flipped, so x is too.
const look=e=>{if(!seen)return;const b=el.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height*.44,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/220);
  tx=-dx/d*m*10;ty=dy/d*m*9;if(!run)run=requestAnimationFrame(draw)};
addEventListener('pointermove',look,{passive:true});addEventListener('pointerdown',look,{passive:true});
const shut=on=>el.classList.toggle('hkl-closed',on);
el.addEventListener('pointerenter',()=>{petting=true;shut(true)});el.addEventListener('pointerleave',()=>{petting=false;shut(false)});
new IntersectionObserver(es=>{seen=es[0].isIntersecting}).observe(el);
if(!reduce)(function blink(){setTimeout(()=>{if(seen&&!petting){shut(true);setTimeout(()=>petting||shut(false),130)}blink()},2600+Math.random()*3400)})();
};
