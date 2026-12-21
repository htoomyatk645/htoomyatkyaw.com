(function(){
  var BOOK = '<!doctype html>\n' + document.documentElement.outerHTML; // before any script changes the page
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG = JSON.parse(document.getElementById('svg-data').textContent);
  var ICON = JSON.parse(document.getElementById('icon-data').textContent);
  function uri(k){ return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SVG[k].svg); }
  document.querySelectorAll('[data-svg]').forEach(function(el){ el.src = uri(el.dataset.svg); });
  document.querySelectorAll('[data-bgsvg]').forEach(function(el){ el.style.backgroundImage='url("'+uri(el.dataset.bgsvg)+'")'; });
  document.getElementById('favicon').href = uri('fav_a');

  var toastEl=document.getElementById('toast'), tt;
  var toast = window.lookToast = function(m){ toastEl.textContent=m; toastEl.classList.add('show'); clearTimeout(tt); tt=setTimeout(function(){toastEl.classList.remove('show')},1600); };
  function copy(t,m){ (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast(m||'Copied')},function(){
    var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast(m||'Copied')}catch(e){toast(t)}a.remove();}); }
  function pressGroup(btns,on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b===on); }); }

  /* voice traits */
  document.querySelectorAll('.trait').forEach(function(t){
    function tog(){t.setAttribute('aria-expanded',t.getAttribute('aria-expanded')!=='true');}
    t.addEventListener('click',tog); t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}});
  });

  /* voice checker */
  var RULES=[
    [/\b(summar(y|ies|ize|ized|izes))\b/gi,'brief','We deliver real audio clips, not written summaries.'],
    [/\b(recaps?|snippets?)\b/gi,'brief','A brief is a real clip from the episode.'],
    [/\bsubscrib(e|es|ed|ing)\b/gi,'Cue','Cue is our verb for adding a show.'],
    [/\bAI[- ]generated\b/gi,'in the host’s own voice','The audio is real. Never imply it was synthesized.'],
    [/\b(users?|consumers?)\b/gi,'listeners','Name people for what they do here.'],
    [/\bcontent\b/gi,'ideas or episodes','Say what the thing actually is.'],
    [/\bconsum(e|es|ed|ing)\b/gi,'listen to','People listen. They don’t consume.'],
    [/\b(hacks?|game[- ]chang(er|ing))\b/gi,'(cut it)','Hype words undercut a confident voice.'],
    [/\u2014/g,', or a new sentence','House style: no em dashes.'],
    [/!{1}/g,'a period','Save exclamation marks; one per screen at most.'],
    [/\b(long[- ]form content)\b/gi,'full episode','Point to what people can press play on.']
  ];
  var vin=document.getElementById('vc-in'),vout=document.getElementById('vc-out'),vlist=document.getElementById('vc-list'),vscore=document.getElementById('vc-score');
  function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function check(){
    var text=vin.value, hits=[];
    RULES.forEach(function(r){ r[0].lastIndex=0; var m; while((m=r[0].exec(text))){ hits.push({i:m.index,l:m[0].length,w:m[0],s:r[1],y:r[2]}); if(m[0].length===0)break; } });
    hits.sort(function(a,b){return a.i-b.i}); var clean=[],end=-1; hits.forEach(function(h){if(h.i>=end){clean.push(h);end=h.i+h.l}});
    var html='',p=0; clean.forEach(function(h){html+=esc(text.slice(p,h.i))+'<mark title="Try: '+esc(h.s)+'">'+esc(h.w)+'</mark>';p=h.i+h.l}); html+=esc(text.slice(p));
    vout.innerHTML=html||'<span style="color:var(--muted)">Start typing to check your copy.</span>';
    var seen={}; vlist.innerHTML=clean.filter(function(h){var k=h.w.toLowerCase();if(seen[k])return false;return seen[k]=1}).map(function(h){return '<li><b>'+esc(h.w)+'</b> → '+esc(h.s)+'. '+esc(h.y)+'</li>'}).join('');
    vscore.textContent=clean.length?clean.length+' to fix':'On voice';
  }
  vin.addEventListener('input',check); check();

  /* logo stage */
  var stage=document.getElementById('stage'),lock=document.getElementById('lockup'),simg=document.getElementById('stageImg'),
      size=document.getElementById('logoSize'),sout=document.getElementById('logoOut'),badge=document.getElementById('sizeBadge'),
      clearTog=document.getElementById('clearTog'),curV='logo_primary',curName='Primary';
  function upLogo(){
    var w=+size.value, v=SVG[curV], h=w*(v.h/v.w);
    lock.style.width=w+'px'; sout.textContent=w+'px';
    var cs = curV==='logo_stacked' ? h*0.22 : h*0.51;
    stage.style.setProperty('--cs',Math.round(cs)+'px');
    var min = curV==='logo_stacked'?80:100, ok=w>=min;
    badge.textContent=curName+' · '+w+'px · '+(ok?'OK':'below minimum');
    badge.classList.toggle('warn',!ok);
  }
  size.addEventListener('input',upLogo);
  clearTog.addEventListener('change',function(){stage.classList.toggle('show-clear',clearTog.checked)});
  var vbtns=document.querySelectorAll('.variants button');
  vbtns.forEach(function(b){b.addEventListener('click',function(){
    pressGroup(vbtns,b); curV=b.dataset.v; curName=b.dataset.name; simg.src=uri(curV);
    stage.style.background=b.dataset.bg; stage.style.setProperty('--stagebg',b.dataset.bg);
    if(curV==='logo_stacked'&&+size.value>320){size.value=300} upLogo();
  })});
  stage.style.background='#fff'; upLogo();
  // On a narrow stage the slider stops where the logo would leave the box.
  if(window.ResizeObserver) new ResizeObserver(function(){var m=Math.min(520,stage.clientWidth-48);if(m<80)return;size.max=m;upLogo();}).observe(stage);

  /* favicons */
  var fb=document.querySelectorAll('.favs button');
  fb.forEach(function(b){b.addEventListener('click',function(){pressGroup(fb,b);document.getElementById('tabFav').src=uri(b.dataset.fav);document.getElementById('favicon').href=uri(b.dataset.fav);})});

  /* colors */
  var COLORS=[
    {n:'Violet',tier:'Primary',hex:'#C471ED',rgb:'196, 113, 237',cmyk:'36, 61, 0, 0',role:'The brand’s signature accent. Active states, highlights, the heart of the gradient.'},
    {n:'Ink',tier:'Primary',hex:'#1C1716',rgb:'28, 23, 22',cmyk:'69, 68, 67, 80',role:'Text, dark surfaces, and the app’s resting base.'},
    {n:'Coral',tier:'Primary',hex:'#F64F59',rgb:'246, 79, 89',cmyk:'0, 84, 59, 0',role:'Warmth and urgency. Gradient end, alerts, and payoff moments.'},
    {n:'Cyan',tier:'Primary',hex:'#12C2E9',rgb:'18, 194, 233',cmyk:'67, 0, 5, 0',role:'Curiosity and discovery. Gradient start.'},
    {n:'Periwinkle',tier:'Secondary',hex:'#7778F1',rgb:'119, 120, 241',cmyk:'62, 56, 0, 0',role:'Informational highlights, secondary buttons, onboarding.'},
    {n:'Void',tier:'Secondary',hex:'#020723',rgb:'2, 7, 35',cmyk:'87, 80, 55, 74',role:'Deep backgrounds, footers, premium and high-contrast layouts.'},
    {n:'Amber',tier:'Secondary',hex:'#DA8346',rgb:'218, 131, 70',cmyk:'12, 56, 82, 1',role:'Notifications, achievements, progress, featured briefs.'},
    {n:'Teal',tier:'Secondary',hex:'#51AAC1',rgb:'81, 170, 193',cmyk:'66, 16, 19, 0',role:'Success states, analytics, and educational callouts.'}
  ];
  var fmt='hex', swWrap=document.getElementById('swatches');
  function renderSw(){
    swWrap.innerHTML=COLORS.map(function(c,i){return '<button class="sw" data-i="'+i+'"><span class="chip" style="background:'+c.hex+'"><em>Copy</em></span><span class="info"><span class="tier">'+c.tier+'</span><span class="name" style="display:block">'+c.n+'</span><span class="val" style="display:block">'+(fmt==='hex'?c.hex:fmt==='rgb'?'rgb('+c.rgb+')':'cmyk('+c.cmyk+')')+'</span><span class="role" style="display:block">'+c.role+'</span></span></button>'}).join('');
  }
  swWrap.addEventListener('click',function(e){var b=e.target.closest('.sw');if(!b)return;var c=COLORS[+b.dataset.i];var v=fmt==='hex'?c.hex:fmt==='rgb'?'rgb('+c.rgb+')':'cmyk('+c.cmyk+')';copy(v,c.n+' '+v+' copied');});
  var fbtns=document.querySelectorAll('[data-fmt]');
  fbtns.forEach(function(b){b.addEventListener('click',function(){pressGroup(fbtns,b);fmt=b.dataset.fmt;renderSw();})});
  renderSw();

  /* contrast */
  var PAL=[{n:'Paper',hex:'#FAF8F7'},{n:'White',hex:'#FFFFFF'}].concat(COLORS);
  var fg='#1C1716', bg='#FAF8F7';
  function lum(h){var r=parseInt(h.substr(1,2),16)/255,g=parseInt(h.substr(3,2),16)/255,b=parseInt(h.substr(5,2),16)/255;
    function f(c){return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)} return .2126*f(r)+.7152*f(g)+.0722*f(b);}
  function ratio(a,b){var l1=lum(a),l2=lum(b);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);}
  function dots(id,cur,set){var el=document.getElementById(id);el.innerHTML=PAL.map(function(p){return '<button aria-pressed="'+(p.hex===cur)+'" title="'+p.n+'" aria-label="'+p.n+'" data-h="'+p.hex+'" style="background:'+p.hex+'"></button>'}).join('');
    el.onclick=function(e){var b=e.target.closest('button');if(!b)return;set(b.dataset.h);el.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});upC();};}
  function upC(){var r=ratio(fg,bg),p=document.getElementById('cPrev');p.style.color=fg;p.style.background=bg;
    document.getElementById('cRatio').textContent=r.toFixed(2)+' : 1';
    var t=[['AA large',r>=3],['AA body',r>=4.5],['AAA body',r>=7]];
    document.getElementById('cPass').innerHTML=t.map(function(x){return '<span class="'+(x[1]?'ok':'')+'">'+(x[1]?'Pass':'Fail')+' · '+x[0]+'</span>'}).join('');}
  dots('cFg',fg,function(h){fg=h}); dots('cBg',bg,function(h){bg=h}); upC();

  /* gradient lab */
  var FAM={primary:['#12C2E9','#C471ED','#F64F59'],secondary:['#7778F1','#51AAC1','#DA8346']};
  var noise="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
  var STY=[
    ['Linear',function(c){return 'linear-gradient(90deg,'+c[0]+' 0%,'+c[1]+' 50%,'+c[2]+' 100%)'},''],
    ['Soft grain',function(c){return 'linear-gradient(120deg,'+c[0]+','+c[1]+','+c[2]+')'},'g1'],
    ['Noise',function(c){return 'linear-gradient(120deg,'+c[0]+','+c[1]+','+c[2]+')'},'g2'],
    ['Subtle texture',function(c){return 'linear-gradient(120deg,'+c[0]+','+c[1]+','+c[2]+')'},'tx'],
    ['Soft blur',function(c){return 'radial-gradient(40% 55% at 25% 40%,'+c[0]+',transparent 70%),radial-gradient(45% 60% at 55% 60%,'+c[1]+',transparent 70%),radial-gradient(40% 55% at 80% 35%,'+c[2]+',transparent 70%),#FFFFFF'},'bl'],
    ['Mesh',function(c){return 'radial-gradient(at 10% 20%,'+c[0]+' 0,transparent 55%),radial-gradient(at 90% 10%,'+c[2]+' 0,transparent 55%),radial-gradient(at 50% 90%,'+c[1]+' 0,transparent 60%),'+c[1]},''],
    ['Duotone',function(c){return 'linear-gradient(135deg,'+c[1]+' 0%,'+c[2]+' 100%)'},''],
    ['Radial',function(c){return 'radial-gradient(circle at 50% 50%,'+c[1]+' 0%,'+c[0]+' 45%,'+c[2]+' 100%)'},''],
    ['Angular',function(c){return 'conic-gradient(from 200deg at 50% 50%,'+c[0]+','+c[1]+','+c[2]+','+c[0]+')'},'']
  ];
  var fam='primary', st=0;
  var gStyles=document.getElementById('gStyles'), gBase=document.getElementById('gBase'), gTex=document.getElementById('gTex');
  gStyles.innerHTML=STY.map(function(s,i){return '<button aria-pressed="'+(i===0)+'" data-s="'+i+'"><i></i>'+s[0]+'</button>'}).join('');
  function tex(k){
    if(k==='g1') return {bg:noise,op:.18,blend:'overlay',f:''};
    if(k==='g2') return {bg:noise,op:.45,blend:'overlay',f:''};
    if(k==='tx') return {bg:'repeating-linear-gradient(45deg,rgba(255,255,255,.12) 0 2px,transparent 2px 6px)',op:1,blend:'normal',f:''};
    return null;
  }
  function upG(){
    var c=FAM[fam], s=STY[st], css=s[1](c), t=tex(s[2]);
    gBase.style.background=css; gBase.style.filter=s[2]==='bl'?'blur(28px) saturate(1.1)':''; gBase.style.inset=s[2]==='bl'?'-40px':'0';
    gTex.style.background=t?t.bg:'none'; gTex.style.opacity=t?t.op:0; gTex.style.mixBlendMode=t?t.blend:'normal';
    document.getElementById('gLbl').textContent=(fam==='primary'?'Primary':'Secondary')+' · '+s[0];
    document.getElementById('gCode').textContent='background: '+css+';';
    gStyles.querySelectorAll('button').forEach(function(b,i){b.querySelector('i').style.background=STY[i][1](c)});
    document.getElementById('gStops').innerHTML=c.map(function(h,i){return '<div><b>'+['0%','50%','100%'][i]+'</b><span style="display:inline-block;width:12px;height:12px;background:'+h+';vertical-align:-1px;margin-right:6px"></span>'+h+'</div>'}).join('');
  }
  gStyles.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st=+b.dataset.s;pressGroup(gStyles.querySelectorAll('button'),b);upG();});
  var famBtns=document.querySelectorAll('[data-fam]');
  famBtns.forEach(function(b){b.addEventListener('click',function(){pressGroup(famBtns,b);fam=b.dataset.fam;upG();})});
  document.getElementById('gCopy').addEventListener('click',function(){copy(document.getElementById('gCode').textContent,'Gradient CSS copied')});
  upG();

  /* type tester */
  var ed=document.getElementById('tEd'), ts=document.getElementById('tSize'), tt2=document.getElementById('tTrack');
  var ffb=document.querySelectorAll('[data-ff]');
  ffb.forEach(function(b){b.addEventListener('click',function(){pressGroup(ffb,b);ed.style.fontFamily=b.dataset.ff;ed.style.fontWeight=b.dataset.fw;})});
  ts.addEventListener('input',function(){ed.style.fontSize=ts.value+'px';document.getElementById('tSizeOut').textContent=ts.value+'px'});
  tt2.addEventListener('input',function(){ed.style.letterSpacing=(tt2.value/100)+'em';document.getElementById('tTrackOut').textContent=tt2.value+'%'});

  /* icons */
  function isvg(k){return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg>'}
  var SHOW=[['earpods','Listen'],['play','Play'],['search','Search'],['bookmark','Save'],['share','Share'],['notification','Alerts']];
  var row=document.getElementById('iconRow');
  row.innerHTML=SHOW.map(function(s){return '<div class="icon">'+isvg(s[0])+'<span class="gridov"></span><span>'+s[1]+'</span></div>'}).join('');
  var iSize=document.getElementById('iSize');
  iSize.addEventListener('input',function(){row.style.setProperty('--isz',iSize.value+'px');document.getElementById('iSizeOut').textContent=iSize.value+'px'});
  document.getElementById('iGrid').addEventListener('change',function(e){row.classList.toggle('show-grid',e.target.checked)});
  var icb=document.querySelectorAll('[data-ic]');
  icb.forEach(function(b){b.addEventListener('click',function(){pressGroup(icb,b);row.style.setProperty('--ic',b.dataset.ic)})});
  var TABS=[['home','Home'],['search','Discover'],['play','Briefs'],['library','Library']];
  var tb=document.getElementById('tabbar');
  tb.innerHTML=TABS.map(function(t,i){return '<button role="tab" aria-selected="'+(i===0)+'">'+isvg(t[0])+t[1]+'</button>'}).join('');
  tb.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;tb.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-selected',x===b)})});

  /* lightbox */
  var lb=document.getElementById('lightbox');
  document.getElementById('photos').addEventListener('click',function(e){var f=e.target.closest('figure');if(!f)return;lb.querySelector('img').src=f.querySelector('img').src;lb.querySelector('img').alt=f.querySelector('img').alt;lb.classList.add('open')});
  lb.addEventListener('click',function(){lb.classList.remove('open')});
  addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('open')});

  /* in use slider */
  var slides=document.querySelectorAll('#slides img'), sn=document.querySelectorAll('#slideNav button'), si=0, timer;
  function show(i){si=i;slides.forEach(function(s,j){s.classList.toggle('on',j===i)});sn.forEach(function(b,j){b.setAttribute('aria-selected',j===i)})}
  sn.forEach(function(b,i){b.addEventListener('click',function(){show(i);clearInterval(timer)})});
  if(!reduce) timer=setInterval(function(){show((si+1)%slides.length)},4500);

  /* downloads */
  var tokens={color:{}}; COLORS.forEach(function(c){tokens.color[c.n.toLowerCase()]=c.hex});
  tokens.color.paper='#FAF8F7';
  tokens.gradient={primary:'linear-gradient(90deg, #12C2E9 0%, #C471ED 50%, #F64F59 100%)',secondary:'linear-gradient(90deg, #7778F1 0%, #51AAC1 50%, #DA8346 100%)'};
  tokens.font={display:'Goodly',body:'Onest'}; tokens.radius={default:'0px'};
  var css=':root{\n'+Object.keys(tokens.color).map(function(k){return '  --briefly-'+k+': '+tokens.color[k]+';'}).join('\n')+'\n  --briefly-gradient-primary: '+tokens.gradient.primary+';\n  --briefly-gradient-secondary: '+tokens.gradient.secondary+';\n  --briefly-font-display: "Goodly", sans-serif;\n  --briefly-font-body: "Onest", sans-serif;\n  --briefly-radius: 0px;\n}\n';
  function save(name,data,type){var b=new Blob([data],{type:type}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast(name+' downloaded');}
  document.getElementById('dl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.dl;
    if(k==='tokens_css') return save(b.dataset.fn,css,'text/css');
    if(k==='tokens_json') return save(b.dataset.fn,JSON.stringify(tokens,null,2),'application/json');
    save(b.dataset.fn,'<?xml version="1.0" encoding="utf-8"?>\n'+SVG[k].svg,'image/svg+xml');});
  document.getElementById('saveBook').addEventListener('click',function(){save('the-briefly-look.html',BOOK,'text/html')});
})();
