// Screens: home, the journey (with its map), the size picker, awards and settings.
const stopOf=id=>JOURNEY.findIndex(s=>s.id===id);
function openScreen(id){ show(id); ({home:renderHome,journey:renderJourney})[id](); $(id).scrollTop=0; }
function refresh(){ if(!$('home').hidden) renderHome(); if(!$('journey').hidden) renderJourney(); }
const bestOf=s=>SIZES.filter(z=>prof.done[K(s.id,z.n)]||prof.done[K(s.id,z.n,1)]).map(z=>z.n);

// ---------- home ----------
function renderHome(){
  const L=lvl(prof.xp); $('lvN').textContent=L.l; $('lvT').textContent=`Level ${L.l} · ${TITLES[Math.min(L.l-1,9)]}`;
  $('xpFill').style.width=(L.into/L.need*100)+'%'; $('xpTxt').textContent=`${L.into} / ${L.need} XP to level ${L.l+1}`;
  const last=prof.last&&prof.saves[prof.last], [lsid,ln,lr]=prof.last?unK(prof.last):[], lsc=lsid&&Art.byId(lsid);
  if(last&&lsc){ const placed=savedPlaced(last);
    $('cont').innerHTML=`<button class="cont" id="bCont"><canvas></canvas><span><b>Continue ${esc(lsc.name)}</b><small>${nf(placed)} of ${nf(ln)} pieces placed${lr?' · turning':''} · ${fmt(last.elapsed)}</small></span></button>`;
    drawThumb($('cont').querySelector('canvas'),lsid); $('bCont').onclick=()=>{ Snd.init(); play(lsid,ln,lr,'journey'); }; }
  else $('cont').innerHTML='';
  const kd=doneOf(JOURNEY), n=JOURNEY.length, nx=JOURNEY.find(s=>!doneAny(s.id));
  $('modes').innerHTML=`
    <button class="mode" id="mJ"><canvas></canvas><span class="mtxt"><b>Around the world</b>
      <span>${kd===n?`All ${n} stops finished`:kd?`${kd} of ${n} stops · next: ${esc(nx.short)}`:`${n} stops · start in ${esc(nx.name)}, ${esc(nx.country)}`}</span>
      <span class="mbar" aria-hidden="true"><i style="width:${kd/n*100}%"></i></span></span></button>`;
  const cv=$('mJ').querySelector('canvas'), id=!nx||nx===JOURNEY[0]?COVER:nx.id; drawThumb(cv,id);
  Art.load(id).then(()=>{ if(cv.isConnected){ cv.dataset.big=id; const w=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1)); cv.width=w; cv.height=Math.round(w*cv.clientHeight/cv.clientWidth); cv.getContext('2d').drawImage(Art.render(id,cv.width,cv.height),0,0); } }).catch(()=>{});
  $('mJ').onclick=()=>{ Snd.init(); Snd.tap(); openScreen('journey'); };
}

// ---------- the journey ----------
function renderJourney(){
  const st=JOURNEY, kd=doneOf(st); $('jCount').textContent=`${kd} of ${st.length} stops finished`; $('jFill').style.width=(kd/st.length*100)+'%';
  const next=st.find(s=>!doneAny(s.id)&&stopOpen(s.id)); let html='';
  const auto=next?LEGOF[st.indexOf(next)]:-1, shown=mapLeg===null?auto:mapLeg;
  drawMapNow=()=>{ mapPins=drawJourneyMap($('jMap'),st,s=>({done:doneAny(s.id),open:stopOpen(s.id),next:s===next}),shown); }; drawMapNow();
  $('jLegend').innerHTML=`<button data-e="-1" aria-pressed="${shown<0}">All stops</button>`+LEGS.map((e,k)=>`<button data-e="${k}" aria-pressed="${shown===k}">${pinIcon(e)}${esc(e.name)}</button>`).join('');
  st.forEach((s,i)=>{ const leg=LEGS.find(r=>r.from===s.id); if(leg) html+=`${i?'</div>':''}<h2 class="region">${esc(leg.name)}<small>${esc(leg.when)}</small></h2><div class="trail">`;
    const done=doneAny(s.id), open=stopOpen(s.id), isNext=s===next&&open, best=bestOf(s), sv=savedFor(s.id).length;
    const status=done?`Finished up to ${nf(Math.max(...best))} pieces`:!open?`Finish ${st[i-1].short} to open`:sv?'In progress':'Next stop';
    html+=`<button class="stop${done?' done':''}${isNext?' next':''}${open?'':' locked'}" data-s="${s.id}" aria-label="Stop ${i+1}: ${esc(s.name)}. ${esc(status)}">
      <span class="mk" aria-hidden="true">${done?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4L18 8"/></svg>':open?i+1:svgLock.replace(/34/g,'20')}</span>
      <canvas></canvas><span class="st"><b>${esc(s.name)}</b><small>${esc(s.about)}</small><em>${isNext?'<i class="nx">Next stop</i>':''}${isNext?'':esc(status)}</em></span></button>`; });
  $('trailWrap').innerHTML=html+'</div>';
  $('trailWrap').querySelectorAll('.stop').forEach(b=>{ const c=b.querySelector('canvas'); drawThumb(c,b.dataset.s,240,180); });
}
function tapStop(id){ Snd.init(); Snd.tap(); const s=Art.byId(id), i=stopOf(id);
  if(!stopOpen(id)){ toast(`${medal({sh:'round',ic:'flag',c:'#6e5b4b'},44)}<div><b>${esc(s.name)} is further along the journey</b><small>Finish ${esc(JOURNEY[i-1].name)} first, at any size</small></div>`); return; }
  sizePicker(s); }
$('trailWrap').addEventListener('click',e=>{ const b=e.target.closest('.stop'); if(b) tapStop(b.dataset.s); });
// tapping a pin opens that stop, the same as its card; on the whole-journey map it opens that leg's close-up first
let mapPins=[], drawMapNow=()=>{}, mapLeg=null; // mapLeg: the leg picked under the map, or null to follow the next stop
$('jLegend').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; Snd.tap(); showLeg(+b.dataset.e); });
const showLeg=k=>{ mapLeg=k; renderJourney(); };
$('jMap').addEventListener('click',e=>{ const r=$('jMap').getBoundingClientRect(), mx=e.clientX-r.left, my=e.clientY-r.top;
  let best=null, bd=1e9; mapPins.forEach(p=>{ const d=Math.hypot(p.x-mx,p.y-my); if(d<p.r&&d<bd){ best=p; bd=d; } }); if(!best) return; if($('jLegend').querySelector('[data-e="-1"]').getAttribute('aria-pressed')==='true'){ Snd.init(); Snd.tap(); showLeg(best.leg); } else tapStop(best.id); });
addEventListener('resize',()=>{ if(!$('journey').hidden) drawMapNow(); });
if(document.fonts) document.fonts.ready.then(()=>{ if(!$('journey').hidden) drawMapNow(); });
$('jBack').onclick=()=>{ Snd.tap(); openScreen('home'); };

// ---------- size picker ----------
function sizePicker(s){
  const lv=level(); let rot=!!prof.settings.rot;
  const credit=s.by?`<p class="credit">Photograph: ${esc(s.by)} · ${licLink(s)}</p>`:'';
  const sizes=()=>SIZES.map(z=>{ const k=K(s.id,z.n,rot), best=prof.done[k], sv=prof.saves[k], lock=lv<z.lvl;
    const fits=sizeFits(s,z), note=!fits?'Photo too small':lock?`Level ${z.lvl}`:sv?`In progress · ${nf(savedPlaced(sv))}`:best?`Best ${fmt(best)}`:z.n>BIG?z.name:`${z.c} × ${z.r} · ${z.name}`;
    return `<button class="size" data-n="${z.n}" ${lock||!fits?'disabled':''} aria-label="${nf(z.n)} pieces, ${note}">${best?`<span class="done">${svgCheck}</span>`:''}<b>${nf(z.n)}</b><small>pieces</small><small>${note}</small></button>`; }).join('');
  const card=doneAny(s.id)?`<button class="go alt pcopen" id="bCard">Read the postcard</button>`:'';
  openModal(`${head(esc(s.name),s.about?esc(s.about):'Choose how many pieces')}<canvas class="preview" id="pv"></canvas>${credit}${card}
    <div class="tog rotrow"><span id="rotL"><b>Turning pieces</b><small>Harder: pieces start turned, tap one to turn it. 50% more XP.</small></span><button id="rotT" aria-labelledby="rotL" aria-pressed="${rot}"></button></div>
    <div class="sizes" id="szs">${sizes()}</div>`,s.name+' sizes');
  drawThumb($('pv'),s.id);
  if(card) $('bCard').onclick=()=>{ Snd.tap(); Art.load(s.id).then(img=>{ closeModal(); showPostcard(s,{img,go:'Done',done:()=>sizePicker(s)}); }); };
  const bind=()=>$('szs').querySelectorAll('.size').forEach(b=>b.onclick=()=>{ closeModal(); play(s.id,+b.dataset.n,rot,'journey'); });
  $('rotT').onclick=()=>{ rot=!rot; prof.settings.rot=rot; $('rotT').setAttribute('aria-pressed',String(rot)); $('szs').innerHTML=sizes(); bind(); Snd.tap(); save(); }; bind();
}

// ---------- awards ----------
$('bAch').onclick=()=>{ Snd.init(); Snd.tap(); const got=ACH.filter(a=>prof.ach[a.id]).length;
  openModal(`${head('Awards',`${got} of ${ACH.length} earned`)}<div class="achs">${ACH.map(a=>{ const on=!!prof.ach[a.id], v=a.goal?Math.min(statOf(a.st),a.goal):0;
    return `<div class="ach${on?'':' off'}">${medal(a)}<div><h3>${esc(a.name)}</h3><p>${esc(a.d)}</p>${on?`<em>Earned ${new Date(prof.ach[a.id]).toLocaleDateString()}</em>`:a.goal?`<div class="bar"><i style="width:${v/a.goal*100}%"></i></div><em>${v.toLocaleString()} / ${a.goal.toLocaleString()}</em>`:'<em>Not yet earned</em>'}</div></div>`; }).join('')}</div>`,'Awards'); };

// ---------- settings ----------
const CVS=[['standard','Standard','The pictures as they are'],['cvd','Red–green friendly','For protanopia and deuteranopia: reds become orange and greens become blue'],['tri','Blue–yellow friendly','For tritanopia: blues become teal and yellows become pink-red'],['mono','Greyscale, high contrast','Everything by brightness alone, with stronger contrast']];
const ASSIST=[['gentle','Precise',.2],['normal','Normal',.3],['generous','Generous',.45]];
function settingsUI(){ const s=prof.settings, tog=(id,label,on,hint)=>`<div><div class="tog"><span id="${id}L">${label}</span><button id="${id}" aria-labelledby="${id}L" aria-pressed="${on}"></button></div>${hint?`<p class="hint">${hint}</p>`:''}</div>`;
  openModal(`${head('Settings')}<div class="set">
    <div><label for="sVol">Sound volume</label><input type="range" id="sVol" min="0" max="100" value="${Math.round(s.vol*100)}"></div>
    ${navigator.vibrate?tog('sHap','Vibrate when pieces snap',s.haptics):''}
    <div><span class="lab">Colour vision</span><div class="opts" id="sCv">${CVS.map(([k,l])=>`<button data-k="${k}" aria-pressed="${s.cv===k}">${l}</button>`).join('')}</div><p class="hint" id="sCvH">${CVS.find(c=>c[0]===s.cv)[2]}. Works on every picture.</p></div>
    ${tog('sStr','Strong piece outlines',s.strong,'A black and white edge around every piece, so shapes stand out on any colour.')}
    <div><span class="lab">Snap help</span><div class="opts" id="sAs">${ASSIST.map(([k,l])=>`<button data-k="${k}" aria-pressed="${s.assist===k}">${l}</button>`).join('')}</div><p class="hint">How close a piece must be before it clicks into place.</p></div>
    ${tog('sGh','Start with the faint picture on the board',s.ghost,'Using it skips the No peeking bonus.')}
    ${tog('sRm','Reduce motion',s.rm)}
    <div><button class="go alt" id="sCred">Picture credits</button></div>
    <div><button class="go alt" id="sReset">Erase all progress</button></div></div>`,'Settings');
  $('sVol').oninput=e=>{ s.vol=e.target.value/100; Snd.init(); if(Snd.out) Snd.out.gain.value=s.vol; save(); }; $('sVol').onchange=()=>Snd.place();
  const bindTog=(id,k,fn)=>{ const b=$(id); if(b) b.onclick=()=>{ s[k]=!s[k]; b.setAttribute('aria-pressed',String(s[k])); fn&&fn(); save(); }; };
  bindTog('sHap','haptics',()=>buzz(15)); bindTog('sStr','strong',()=>{ applySettings(); Engine.rebuildLook(); if(!$('play').hidden) renderTray(); }); bindTog('sGh','ghost'); bindTog('sRm','rm',applySettings);
  $('sCv').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; s.cv=b.dataset.k; $('sCv').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); $('sCvH').textContent=CVS.find(c=>c[0]===s.cv)[2]+'. Works on every picture.';
    applySettings(); refresh(); if(Engine.get()){ Engine.recolour(); renderTray(); drawThumb($('lid'),cur.scene,116,88); } save(); };
  $('sAs').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; s.assist=b.dataset.k; $('sAs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); applySettings(); save(); };
  $('sCred').onclick=credits;
  $('sReset').onclick=e=>{ const b=e.target; if(b.dataset.arm){ prof=fresh(); save(true); closeModal(); openScreen('home'); toast(`${medal({sh:'round',ic:'piece',c:'#6e5b4b'},44)}<div><b>Progress erased</b><small>A fresh start</small></div>`); }
    else { b.dataset.arm=1; b.textContent='Tap again to erase levels, awards and saves'; b.classList.add('warn'); } };
}
const licLink=s=>s.licurl?`<a href="${esc(s.licurl)}" target="_blank" rel="noopener">${esc(s.lic)}</a>`:esc(s.lic);
function credits(){ openModal(`${head('Picture credits','Every photograph is free to share, thanks to these photographers')}<div class="creds">${JOURNEY.map(s=>`<p><b>${esc(s.name)}</b> · ${esc(s.by)} · ${licLink(s)} · <a href="${esc(s.page)}" target="_blank" rel="noopener">source</a></p>`).join('')}
    <p class="hint">The photographs are from Wikimedia Commons, and one is from Flickr. They have been trimmed and made smaller for the game, and the colour vision settings change their colours. Photographs under a CC BY-SA licence are shared here under that same licence.</p>
    <p class="hint">Maps made with Natural Earth. Fonts: Fredoka and Nunito, under the SIL Open Font License.</p></div>`,'Picture credits'); }
$('bSet').onclick=()=>{ Snd.init(); Snd.tap(); settingsUI(); };
function applySettings(){ const s=prof.settings; Art.setMode(s.cv); Engine.opts.strong=s.strong; Engine.opts.assist=ASSIST.find(a=>a[0]===s.assist)[2]; if(!Engine.get()) Engine.opts.ghost=s.ghost;
  Engine.opts.rm=s.rm||matchMedia('(prefers-reduced-motion: reduce)').matches; document.documentElement.classList.toggle('rm',s.rm); }

// ---------- boot ----------
async function start(data){
  loadProf(data); applySettings(); document.body.style.backgroundImage=`url(${Art.wood().toDataURL()})`;
  Engine.attach($('table')); renderHome();
  ['pointerup','click','keydown'].forEach(ev=>addEventListener(ev,()=>Snd.init(),{passive:true}));
  Object.keys(prof.saves).forEach(k=>{ if(!Art.byId(unK(k)[0])) delete prof.saves[k]; }); if(prof.last&&!prof.saves[prof.last]) prof.last=null;
  const k=data&&data.play; if(k&&prof.saves[k]){ const [sid,n,r]=unK(k); if(Art.byId(sid)){ play(sid,n,r,'journey'); return; } }
}
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude) navigator.serviceWorker.register('sw.js').catch(()=>{});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
