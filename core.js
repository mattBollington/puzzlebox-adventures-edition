// Core: profile and progression, sound, awards, and the play screen. ui.js builds the other screens.
const $=id=>document.getElementById(id);
// this game shares mattbollington.github.io with the first Puzzle Box, so its saved progress needs its own name
// (it keeps the game's first name, Adventures Edition: changing it would lose everyone's progress)
const KEY='puzzlebox-adventures-v1';
const SIZES=[{n:12,c:4,r:3,lvl:1,name:'Cosy'},{n:24,c:6,r:4,lvl:1,name:'Easy'},{n:48,c:8,r:6,lvl:2,name:'Relaxed'},{n:96,c:12,r:8,lvl:4,name:'Steady'},{n:150,c:15,r:10,lvl:6,name:'Big'},{n:300,c:20,r:15,lvl:9,name:'Epic'},
  {n:500,c:25,r:20,lvl:10,name:'Grand'},{n:1000,c:37,r:27,lvl:10,name:'Thousand'}];
// puzzles over BIG pieces use the sharp copy of the photo, and a size is only offered if each piece gets about 23 pixels of it
const BIG=300, TIP=250;
// upright photos get upright boards: the same sizes, turned on their side
const gridOf=(s,z)=>s.tall?[z.r,z.c]:[z.c,z.r];
const sizeFits=(s,z)=>{ const [c,r]=gridOf(s,z); return z.n<=BIG||(!!s.hiW&&Math.min(s.hiW/c,s.hiH/r)>=23); };
const nf=n=>Number(n).toLocaleString('en-GB');
const savedPlaced=sv=>sv.pl??sv.pieces.filter(p=>p[2]&1).length;
const TITLES=['Beginner','Sorter','Edge finder','Puzzler','Table regular','Pattern spotter','Patient hands','Picture maker','Jigsaw sage','Grand puzzler'];
const ICON={piece:'M5 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 0 0 4v4h-4a2 2 0 1 0-4 0H5v-4a2 2 0 1 1 0-4z',frame:'M4 4h16v16H4zM8.5 8.5h7v7h-7z',eye:'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 4l16 16',clock:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 3',
  stack:'M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',moon:'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
  globe:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',flame:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 3 3 3 0-3-1-5 0-8z',peak:'M3 19l6-10 4 6 3-4 5 8z',
  turn:'M19 12a7 7 0 1 1-2.1-5M19 4v4h-4',flag:'M6 21V4M6 4h12v9H6M12 4v9M6 8.5h12',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7',brush:'M15 4l5 5-8 8-5 1 1-5zM13 6l5 5'};
const SHAPE={round:'<circle cx="32" cy="32" r="27"/>',hex:'<path d="M32 4l25 14v28L32 60 7 46V18z"/>',shield:'<path d="M32 4l24 8v18c0 16-11 26-24 30C19 56 8 46 8 30V12z"/>',
  star:'<path d="'+Array.from({length:16},(_,i)=>{const a=i*Math.PI/8-Math.PI/2,r=i%2?24:30;return (i?'L':'M')+(32+Math.cos(a)*r).toFixed(1)+' '+(32+Math.sin(a)*r).toFixed(1);}).join('')+'Z"/>'};
const JOURNEY=Art.inSet('world'), LEGOF=legOfStops(JOURNEY), legStops=k=>JOURNEY.filter((s,i)=>LEGOF[i]===k);
const ACH=[
  {id:'first',name:'First fit',d:'Snap your first piece onto the board',sh:'round',ic:'piece',c:'#2f6fde'},
  {id:'done1',name:'Picture perfect',d:'Finish a puzzle',sh:'round',ic:'star',c:'#2f6fde'},
  {id:'frame',name:'Frame it',d:'Place every edge piece before any middle piece',sh:'star',ic:'frame',c:'#e07b1a'},
  {id:'nohelp',name:'From memory',d:'Finish without the faint picture or peeking at the lid',sh:'star',ic:'eye',c:'#e07b1a'},
  {id:'quick',name:'Quick fingers',d:'Finish 24 pieces or more in under 4 minutes',sh:'star',ic:'clock',c:'#e07b1a'},
  {id:'roll',name:'On a roll',d:'Snap 5 pieces onto the board within 20 seconds',sh:'star',ic:'flame',c:'#e07b1a'},
  {id:'rot1',name:'Right way up',d:'Finish a puzzle with turning pieces',sh:'star',ic:'turn',c:'#e07b1a'},
  {id:'rot96',name:'Spin doctor',d:'Finish 96 pieces or more with turning pieces',sh:'star',ic:'turn',c:'#e07b1a'},
  {id:'n48',name:'Getting serious',d:'Finish a 48-piece puzzle',sh:'shield',ic:'stack',c:'#7a4ad0'},
  {id:'n96',name:'Tabletop regular',d:'Finish a 96-piece puzzle',sh:'shield',ic:'stack',c:'#7a4ad0'},
  {id:'n150',name:'Marathon',d:'Finish a 150-piece puzzle',sh:'shield',ic:'stack',c:'#7a4ad0'},
  {id:'n300',name:'Grand puzzler',d:'Finish a 300-piece puzzle',sh:'shield',ic:'peak',c:'#7a4ad0'},
  {id:'n500',name:'Half way to a thousand',d:'Finish a 500-piece puzzle',sh:'shield',ic:'peak',c:'#b8860b'},
  {id:'n1000',name:'Thousand club',d:'Finish a 1,000-piece puzzle',sh:'shield',ic:'stack',c:'#b8860b'},
  {id:'five',name:'Shelf of five',d:'Finish 5 puzzles',sh:'hex',ic:'stack',c:'#1f8a7a',goal:5,st:'puzzles'},
  {id:'twenty',name:'Collector',d:'Finish 20 puzzles',sh:'hex',ic:'stack',c:'#1f8a7a',goal:20,st:'puzzles'},
  {id:'k1',name:'Thousand pieces',d:'Snap 1,000 pieces onto boards',sh:'hex',ic:'piece',c:'#1f8a7a',goal:1000,st:'pieces'},
  {id:'go5',name:'On the road',d:'Finish 5 stops on the journey',sh:'round',ic:'flag',c:'#2f6fde',goal:5,st:'stops'},
  {id:'go15',name:'Frequent flyer',d:'Finish 15 stops on the journey',sh:'hex',ic:'globe',c:'#1f8a7a',goal:15,st:'stops'},
  {id:'italy',name:'La dolce vita',d:'Finish every stop in Italy',sh:'hex',ic:'camera',c:'#1f8a7a',goal:legStops(1).length,st:'leg1'},
  {id:'thai',name:'Island hopper',d:'Finish every stop in Thailand',sh:'hex',ic:'camera',c:'#1f8a7a',goal:legStops(3).length,st:'leg3'},
  {id:'fire',name:'Playing with fire',d:'Finish both volcanoes, Mount Etna and Mount Batur',sh:'star',ic:'flame',c:'#e07b1a',goal:2,st:'fire'},
  {id:'dragon',name:'Here be dragons',d:'Finish Komodo Island',sh:'star',ic:'star',c:'#e07b1a',goal:1,st:'dragon'},
  {id:'tour',name:'World tour',d:'Finish every stop on the journey',sh:'hex',ic:'globe',c:'#b8860b',goal:JOURNEY.length,st:'stops'},
  ...[['momma','Momma knows best','heart'],['bruv','Safe, bruv','star'],['edyster','Law and order','star'],['beauty','Happily ever after','heart']].map(([id,name],i)=>({id:'fam-'+id,name,d:'Finish every picture in '+colById(id).name,sh:i%2?'star':'shield',ic:'camera',c:colById(id).c,goal:colById(id).n,st:'col-'+id})),
  {id:'owl',name:'Night owl',d:'Finish a puzzle between midnight and 5am',sh:'round',ic:'moon',c:'#2f6fde'},
  {id:'lvl5',name:'Seasoned',d:'Reach level 5',sh:'hex',ic:'peak',c:'#1f8a7a',goal:5,st:'level'},
  {id:'lvl10',name:'Master of the box',d:'Reach level 10',sh:'hex',ic:'peak',c:'#1f8a7a',goal:10,st:'level'}];
const medal=(a,s=52)=>`<svg class="medal" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><g fill="${a.c}" stroke="#241912" stroke-width="2.5">${SHAPE[a.sh]}</g><g transform="translate(18 18) scale(1.17)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[a.ic]}"/></g></svg>`;
const svgCheck='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1d4fae" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" fill="#e7efff"/><path d="M7 12.5l3.2 3L17 9"/></svg>';
const svgLock='<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
const svgX='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=ms=>{ const s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor(s/60)%60, ss=String(s%60).padStart(2,'0'); return h?`${h}:${String(m).padStart(2,'0')}:${ss}`:`${m}:${ss}`; };
const K=(sid,n,rot)=>`${sid}:${n}${rot?':r':''}`;
const unK=k=>{ const [sid,n,r]=k.split(':'); return [sid,+n,r==='r']; };

// ---------- profile ----------
const fresh=()=>({xp:0,done:{},ach:{},stats:{pieces:0,puzzles:0,scenes:{}},saves:{},last:null,seen:false,
  settings:{vol:.7,haptics:true,cv:'standard',strong:false,assist:'normal',ghost:false,rm:false,rot:false}});
let prof=fresh(), cur=null;  // cur = {key, scene, size, rot, from}
function loadProf(d){ let p=d&&d.prof; if(!p){ try{ p=JSON.parse(localStorage.getItem(KEY)); }catch(_){} } const f=fresh(); if(p) prof={...f,...p,stats:{...f.stats,...p.stats},settings:{...f.settings,...p.settings}}; moved(); }
// stops that were swapped for another place: anything finished or half done at the old one carries over to the new one
const SWAPS={faro:'albufeira',geger:'melasti'};
function moved(){ for(const [a,b] of Object.entries(SWAPS)){ const to=k=>b+k.slice(a.length), mine=o=>Object.keys(o).filter(k=>k.startsWith(a+':'));
  for(const k of mine(prof.done)){ prof.done[to(k)]=Math.min(prof.done[k],prof.done[to(k)]??Infinity); delete prof.done[k]; }
  for(const k of mine(prof.saves)){ if(!prof.saves[to(k)]) prof.saves[to(k)]={...prof.saves[k],scene:b}; delete prof.saves[k]; }
  if(prof.last&&prof.last.startsWith(a+':')) prof.last=to(prof.last);
  if(prof.stats.scenes[a]){ prof.stats.scenes[b]=1; delete prof.stats.scenes[a]; } } }
let saveT=0;
function save(now){ if(cur&&Engine.get()&&!Engine.get().done){ prof.saves[cur.key]=Engine.serialize(); prof.last=cur.key; }
  clearTimeout(saveT); const w=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(prof)); }catch(_){} }; now?w():saveT=setTimeout(w,600); }
window.claude?.hot?.snapshot?.(()=>{ if(cur&&Engine.get()&&!Engine.get().done) prof.saves[cur.key]=Engine.serialize(); return {prof,play:cur?cur.key:null}; });
function lvl(xp){ let l=1,need=100; while(xp>=need){ xp-=need; l++; need=100+(l-1)*60; } return {l,into:xp,need}; }
const level=()=>lvl(prof.xp).l;
const doneAny=id=>Object.keys(prof.done).some(k=>k.startsWith(id+':'));
const savedFor=id=>Object.keys(prof.saves).filter(k=>k.startsWith(id+':'));
// a stop opens once the one before it is finished; a stop you have already finished always stays open,
// so stops added to the journey later never lock what you have done
function stopOpen(id){ const l=listOf(colOf(Art.byId(id))), i=l.findIndex(s=>s.id===id); return i<=0||doneAny(id)||doneAny(l[i-1].id); }

// ---------- sound: everything is synthesised, no audio files ----------
let muted=false;
const Snd={c:null,
  init(){ try{ if(!this.c){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const c=this.c=new AC(); this.out=c.createGain(); this.out.connect(c.destination);
      const len=c.sampleRate*1.6, ir=c.createBuffer(2,len,c.sampleRate); for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); }
      this.rv=c.createConvolver(); this.rv.buffer=ir; this.rvg=c.createGain(); this.rvg.gain.value=.28; this.rv.connect(this.rvg).connect(this.out);
      const nb=c.createBuffer(1,c.sampleRate*.1,c.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1; this.nb=nb; }
    if(this.c.state==='suspended') this.c.resume(); this.out.gain.value=prof.settings.vol; }catch(_){} },
  ok(){ return this.c&&prof.settings.vol>0&&!muted; },
  tock(f,g,d=0){ if(!this.ok()) return; const c=this.c,t=c.currentTime+d, o=c.createOscillator(), og=c.createGain(); o.type='sine'; f*=1+(Math.random()-.5)*.08;
    o.frequency.setValueAtTime(f*1.7,t); o.frequency.exponentialRampToValueAtTime(f,t+.035); og.gain.setValueAtTime(0,t); og.gain.linearRampToValueAtTime(g,t+.004); og.gain.exponentialRampToValueAtTime(.0001,t+.16);
    o.connect(og).connect(this.out); og.connect(this.rv); o.start(t); o.stop(t+.18);
    const n=c.createBufferSource(), bp=c.createBiquadFilter(), ng=c.createGain(); n.buffer=this.nb; bp.type='bandpass'; bp.frequency.value=f*8; bp.Q.value=1.4;
    ng.gain.setValueAtTime(g*.5,t); ng.gain.exponentialRampToValueAtTime(.0001,t+.03); n.connect(bp).connect(ng).connect(this.out); n.start(t); n.stop(t+.05); },
  bell(f,g,d=0,type='sine'){ if(!this.ok()) return; const c=this.c,t=c.currentTime+d; [[1,1],[2.76,.18],[5.4,.06]].forEach(([m,a])=>{ const o=c.createOscillator(), og=c.createGain(); o.type=type; o.frequency.value=f*m;
    og.gain.setValueAtTime(0,t); og.gain.linearRampToValueAtTime(g*a,t+.01); og.gain.exponentialRampToValueAtTime(.0001,t+1.4); o.connect(og); og.connect(this.out); og.connect(this.rv); o.start(t); o.stop(t+1.5); }); },
  pick(){ if(!this.ok()) return; const c=this.c,t=c.currentTime, n=c.createBufferSource(), bp=c.createBiquadFilter(), g=c.createGain(); n.buffer=this.nb; bp.type='bandpass'; bp.frequency.value=2600; bp.Q.value=2;
    g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.0001,t+.04); n.connect(bp).connect(g).connect(this.out); n.start(t); n.stop(t+.05); },
  place(){ this.tock(210,.28); },
  join(){ this.tock(230,.32); this.tock(300,.18,.05); },
  turn(){ this.tock(330,.14); },
  step:0, notes:[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5],
  lock(){ this.tock(175,.4); this.bell(this.notes[this.step++%this.notes.length],.05,.02); },
  done(){ [0,2,4,5,7].forEach((k,i)=>this.bell(this.notes[k],.07,i*.13,'triangle')); this.bell(261.6,.05,0,'sine'); },
  award(){ this.bell(784,.05); this.bell(1046.5,.05,.12); },
  flip(){ if(!this.ok()) return; const c=this.c,t=c.currentTime, n=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(); n.buffer=this.nb; n.loop=true; f.type='bandpass'; f.Q.value=.9;
    f.frequency.setValueAtTime(450,t); f.frequency.exponentialRampToValueAtTime(2000,t+.3); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.14,t+.12); g.gain.exponentialRampToValueAtTime(.0001,t+.36);
    n.connect(f).connect(g).connect(this.out); n.start(t); n.stop(t+.38); },
  tap(){ this.tock(420,.1); }
};
const buzz=ms=>{ if(prof.settings.haptics&&navigator.vibrate) try{ navigator.vibrate(ms); }catch(_){} };

// ---------- toasts, modal, screens ----------
function toast(html){ const d=document.createElement('div'); d.className='toast'; d.innerHTML=html; $('toasts').append(d); setTimeout(()=>d.remove(),3600); }
function openModal(html,label){ $('sheet').innerHTML=html; $('sheet').setAttribute('aria-label',label); $('modal').hidden=false; const x=$('sheet').querySelector('.x'); x&&x.focus(); }
function closeModal(){ $('modal').hidden=true; $('sheet').innerHTML=''; }
$('modal').addEventListener('click',e=>{ if(e.target.id==='modal'||e.target.closest('.x')) closeModal(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(!$('modal').hidden) closeModal(); else if(!$('peek').hidden) $('peek').hidden=true; } });
const head=(t,sub)=>`<div class="shead"><div><h2>${t}</h2>${sub?`<p class="sub">${sub}</p>`:''}</div><button class="x" aria-label="Close">${svgX}</button></div>`;
function show(id){ ['home','journey','play'].forEach(s=>{ $(s).hidden=s!==id; }); }
// draw a scene's 4:3 thumbnail into any canvas, waiting for photo thumbnails to arrive
function drawThumb(c,id,w=480,h=360,whole=false){ c.width=w; c.height=h; const g=c.getContext('2d'), put=t=>{ if(c.width===w&&c.height===h&&c.dataset.big!==id) g.drawImage(t,0,0,w,h); };
  const t=Art.thumb(id,whole); if(t){ put(t); return; } g.fillStyle='#cbbba5'; g.fillRect(0,0,w,h); Art.loadThumb(id).then(()=>{ const t2=Art.thumb(id,whole); if(t2) put(t2); }).catch(()=>{}); }

// ---------- awards ----------
const doneOf=list=>list.filter(s=>doneAny(s.id)).length;
function statOf(k){ if(k==='stops') return doneOf(JOURNEY); if(k.startsWith('col-')) return new Set(Object.keys(prof.done).map(d=>d.split(':')[0]).filter(d=>d.startsWith('f-'+k.slice(4)+'-'))).size; if(k.startsWith('leg')) return doneOf(legStops(+k.slice(3))); if(k==='fire') return ['etna','batur'].filter(doneAny).length; if(k==='dragon') return doneAny('komodo')?1:0;
  return k==='level'?level():prof.stats[k]||0; }
function award(id,quiet){ if(prof.ach[id]) return; prof.ach[id]=Date.now(); const a=ACH.find(a=>a.id===id); if(quiet) return a; Snd.award(); buzz(20);
  toast(`${medal(a,44)}<div><b>${esc(a.name)}</b><small>Award earned · ${esc(a.d)}</small></div>`); return a; }
function checkGoals(){ ACH.forEach(a=>{ if(a.goal&&statOf(a.st)>=a.goal) award(a.id); }); }
let lockTimes=[];

// ---------- play ----------
let filter='all', prevPlaced=null, lastT=performance.now();
async function play(sid,n,rot,from){
  const z=SIZES.find(z=>z.n===n), key=K(sid,n,rot), sc=Art.byId(sid); if(!sc||!z) return; curCol=colOf(sc);
  cur={key,scene:sid,size:z,rot:!!rot,from:from||(cur&&cur.from)||'journey'};
  show('play'); closeModal(); $('box').classList.remove('open'); $('box').classList.toggle('min',!!prof.settings.boxMin); minLabel(); $('boxToggle').setAttribute('aria-expanded','false');
  $('tray').replaceChildren(); $('pCount').textContent=''; $('pFill').style.width='0'; $('boxCount').textContent='…'; $('lid').getContext('2d').clearRect(0,0,116,88);
  $('pTitle').textContent=sc.name; hint('Unpacking the picture…');
  Engine.clear(); applySettings();
  await Family.settled();
  try{ await Art.load(sid,n>BIG); }catch(_){ hint('This picture could not be loaded. Check your connection and try again.'); return; }
  await new Promise(r=>setTimeout(r,30)); if(!cur||cur.key!==key) return;
  const sv=prof.saves[key]; const [cols,rows]=gridOf(sc,z); Engine.start(sv||{scene:sid,cols,rows,seed:(Math.random()*1e9)|0,rotate:!!rot});
  drawThumb($('lid'),sid,116,88); $('bSpill').textContent=n>BIG?`Tip out ${TIP}`:'Tip out';
  $('bGhost').setAttribute('aria-pressed',String(Engine.opts.ghost)); if(Engine.opts.ghost) Engine.get().ghostUsed=true;
  prevPlaced=Engine.get().placed; measure(); Engine.fit(!!sv); renderTray(); hud(); lastT=performance.now();
  if(!prof.seen){ hint('Drag a piece out of the box, or tap one to tip it onto the table',6000); prof.seen=true; }
  else if(n>BIG&&!sv) hint(`A big one! Tip pieces out ${TIP} at a time, and pinch to zoom in and sort them`,6000);
  else if(rot) hint('Turning pieces: tap a piece to turn it',4500); else hint('');
  Family.film(sid).catch(()=>{}); // fetched now, so a moving photo is ready by the time the puzzle is finished
  save();
}
let hintT=0;
function hint(t,ms){ clearTimeout(hintT); $('hintB').textContent=t; $('hintB').hidden=!t; if(t&&ms) hintT=setTimeout(()=>{ $('hintB').hidden=true; },ms); }
// phones on their side: the box becomes a column on the left and the tools move into the top bar
const SIDEWAYS=matchMedia('(orientation:landscape) and (max-height:520px)');
function measure(){ const box=$('box'), top=$('play').querySelector('.hud').offsetHeight, hb=$('hintB');
  if(box.classList.contains('min')){ const r=box.getBoundingClientRect(), c=$('table').getBoundingClientRect();
    Engine.setInsets(top,0,0,!SIDEWAYS.matches&&innerWidth<700?64:0,{x0:r.left-c.left,y0:r.top-c.top,x1:r.right-c.left,y1:r.bottom-c.top}); hb.style.bottom=(r.height+24)+'px'; hb.style.left=''; return; }
  if(SIDEWAYS.matches){ const l=box.offsetWidth, col=196+(parseFloat(getComputedStyle(box).paddingLeft)||0); Engine.setInsets(top,0,l,0); hb.style.bottom='14px'; hb.style.left=(col+(innerWidth-col)/2)+'px'; }
  else { const b=box.offsetHeight; Engine.setInsets(top,b,0,innerWidth<700?64:0); hb.style.bottom=(b+14)+'px'; hb.style.left=''; } }
new ResizeObserver(()=>{ if(!$('play').hidden) measure(); }).observe($('box'));
// turning the phone: re-measure and fit the board to the new shape once the table has resized
matchMedia('(orientation:landscape)').addEventListener('change',()=>setTimeout(()=>{ if(!$('play').hidden&&Engine.get()){ measure(); Engine.fit(true); } },150));
function hud(){ const P=Engine.get(); if(!P) return; const n=P.pieces.length; $('pCount').textContent=`${nf(P.placed)} of ${nf(n)} placed${P.rotate?' · turning':''}`; $('pFill').style.width=(P.placed/n*100)+'%'; $('pTime').textContent=fmt(P.elapsed);
  const inBox=P.pieces.filter(p=>p.inBox).length; $('boxCount').textContent=nf(inBox); $('boxSub').textContent=$('box').classList.contains('min')?'Tap to bring it back':$('box').classList.contains('open')?'Tap a piece to tip it onto the table':inBox?'Drag one out, or tap to open':'The box is empty'; }
function renderTray(){ const P=Engine.get(); if(!P) return; const list=P.pieces.filter(p=>p.inBox&&(filter==='all'||(filter==='edge')===p.edge)).sort((a,b)=>a.ord-b.ord);
  const shown=P.big?list.slice(0,120):list;
  if(P.big){ const keep=new Set(shown); P.pieces.forEach(p=>{ if(p.tc&&!keep.has(p)) p.tc=null; }); }
  const tr=$('tray'); tr.replaceChildren(...shown.map(p=>{ const c=Engine.thumb(p,168); c.dataset.i=p.i; c.tabIndex=0; c.setAttribute('role','button'); c.setAttribute('aria-label',(p.edge?'Edge':'Middle')+' piece'); c.style.visibility=''; c.style.transform=p.rot?`rotate(${p.rot*90}deg)`:''; return c; }));
  if(list.length>shown.length){ const b=document.createElement('button'); b.className='more'; b.innerHTML=`<b>${nf(list.length-shown.length)} more</b><small>Shuffle to see others</small>`; b.onclick=()=>$('bShuffle').click(); tr.append(b); }
  if(!list.length) tr.innerHTML=`<div class="empty">${P.pieces.some(p=>p.inBox)?'No pieces of this kind left in the box':'Every piece is out of the box'}</div>`; hud(); }
let tp=null;
$('tray').addEventListener('pointerdown',e=>{ const c=e.target.closest('canvas'); if(!c) return; Snd.init(); try{ $('tray').setPointerCapture(e.pointerId); }catch(_){} tp={id:e.pointerId,x:e.clientX,y:e.clientY,i:+c.dataset.i,el:c,moved:false}; });
$('tray').addEventListener('pointermove',e=>{ if(!tp||tp.id!==e.pointerId) return; const dx=e.clientX-tp.x, dy=e.clientY-tp.y;
  const out=SIDEWAYS.matches?dx>12&&Math.abs(dx)>Math.abs(dy)*1.1:dy<-12&&Math.abs(dy)>Math.abs(dx)*1.1;
  if(!$('box').classList.contains('open')&&out){ tp.el.style.visibility='hidden'; Engine.dragFromBox(Engine.get().pieces[tp.i],e); hint(''); tp=null; }
  else if(Math.hypot(dx,dy)>10) tp.moved=true; });
$('tray').addEventListener('pointerup',e=>{ if(tp&&tp.id===e.pointerId&&!tp.moved){ Engine.dropFromBox(Engine.get().pieces[tp.i]); hint(''); } tp=null; });
$('tray').addEventListener('pointercancel',()=>{ tp=null; });
$('tray').addEventListener('keydown',e=>{ const c=e.target.closest('canvas'); if(c&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); Engine.dropFromBox(Engine.get().pieces[+c.dataset.i]); } });
function toggleBox(){ const b=$('box'), o=!b.classList.contains('open'); b.classList.toggle('open',o); $('boxToggle').setAttribute('aria-expanded',String(o)); Snd.init(); Snd.tap(); hud(); }
$('boxToggle').onclick=()=>$('box').classList.contains('min')?setMin(false):toggleBox(); $('boxChev').onclick=toggleBox;
// hide the box down to a small tab so the table gets the whole screen; remembered for the next puzzle
function minLabel(){ const m=$('box').classList.contains('min'); $('boxMin').setAttribute('aria-label',m?'Show the box':'Hide the box'); $('boxMin').setAttribute('aria-pressed',String(m)); }
function setMin(m){ const b=$('box'); b.classList.toggle('min',m); if(m){ b.classList.remove('open'); $('boxToggle').setAttribute('aria-expanded','false'); }
  prof.settings.boxMin=m; minLabel(); Snd.init(); Snd.tap(); hud(); measure(); save(); }
$('boxMin').onclick=()=>setMin(!$('box').classList.contains('min'));
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{ filter=b.dataset.f; document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); renderTray(); });
$('bShuffle').onclick=()=>{ const P=Engine.get(); P.pieces.forEach(p=>{ if(p.inBox) p.ord=Math.random(); }); Snd.pick(); renderTray(); };
$('bSpill').onclick=()=>{ const P=Engine.get(); if(!P) return; let list=P.pieces.filter(p=>p.inBox&&(filter==='all'||(filter==='edge')===p.edge)); if(!list.length) return;
  if(P.big) list=list.sort((a,b)=>a.ord-b.ord).slice(0,TIP); $('box').classList.remove('open'); Engine.spill(list);
  [0,.06,.12,.2,.3].forEach(d=>Snd.tock(260+Math.random()*120,.15,d)); };
$('zIn').onclick=()=>Engine.zoomBy(1.35); $('zOut').onclick=()=>Engine.zoomBy(1/1.35); $('zFit').onclick=()=>Engine.fit(false);
$('bGhost').onclick=()=>{ const o=Engine.opts; o.ghost=!o.ghost; if(o.ghost&&Engine.get()) Engine.get().ghostUsed=true; $('bGhost').setAttribute('aria-pressed',String(o.ghost)); Engine.req(); save(); };
$('bPeek').onclick=()=>{ const P=Engine.get(); if(!P) return; P.peeked=true; const c=$('peekCv'); c.width=P.W; c.height=P.H; c.getContext('2d').drawImage(P.img,0,0); $('peek').hidden=false; };
$('peek').onclick=()=>{ $('peek').hidden=true; };
$('bMute').onclick=()=>{ muted=!muted; $('bMute').setAttribute('aria-pressed',String(muted)); $('bMute').setAttribute('aria-label',muted?'Turn sounds on':'Mute sounds'); $('muteWave').setAttribute('d',muted?'M16 9l6 6M22 9l-6 6':'M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'); };
function leave(){ save(true); Engine.clear(); const from=cur?cur.from:'home'; cur=null; hint(''); openScreen(from); }
$('bBack').onclick=leave;

Engine.on.pick=()=>{ Snd.init(); Snd.pick(); buzz(5); };
Engine.on.place=()=>Snd.place();
Engine.on.join=()=>{ Snd.join(); buzz(10); };
Engine.on.turn=()=>Snd.turn();
Engine.on.boxed=()=>Snd.tock(300,.15);
Engine.on.over=v=>$('box').classList.toggle('drop',v);
Engine.on.lock=()=>{ Snd.lock(); buzz(15); };
Engine.on.change=()=>{ const P=Engine.get(); if(!P) return; const add=P.placed-(prevPlaced??P.placed); prevPlaced=P.placed;
  if(add>0){ prof.stats.pieces+=add; const now=Date.now(); for(let i=0;i<add;i++) lockTimes.push(now); lockTimes=lockTimes.filter(t=>now-t<20000);
    award('first'); if(lockTimes.length>=5) award('roll'); checkGoals(); }
  renderTray(); save(); };
Engine.on.complete=()=>{ const P=Engine.get(), n=P.pieces.length, nn=cur.size.n, key=cur.key, sc=Art.byId(cur.scene), first=!prof.done[key], noHelp=!P.ghostUsed&&!P.peeked, ms=P.elapsed, before=level();
  let xp=n*3; const lines=[[`${nf(nn)} pieces`,n*3]];
  if(P.rotate){ const b=Math.round(n*1.5); xp+=b; lines.push(['Turning pieces',b]); }
  if(noHelp){ xp+=n; lines.push(['No peeking',n]); } if(first){ xp+=30; lines.push(['First time at this size',30]); } if(P.edgeFirst){ xp+=10; lines.push(['Edges first',10]); }
  prof.xp+=xp; prof.done[key]=prof.done[key]?Math.min(prof.done[key],ms):ms; prof.stats.puzzles++; prof.stats.scenes[cur.scene]=1; delete prof.saves[key]; if(prof.last===key) prof.last=null;
  const earned=[]; const add=id=>{ const a=award(id,true); if(a) earned.push(a); };
  add('done1'); if(P.edgeFirst) add('frame'); if(noHelp) add('nohelp'); if(n>=24&&ms<240000) add('quick');
  if(P.rotate){ add('rot1'); if(nn>=96) add('rot96'); } [48,96,150,300,500,1000].forEach(k=>{ if(nn>=k) add('n'+k); });
  if(new Date().getHours()<5) add('owl'); ACH.forEach(a=>{ if(a.goal&&statOf(a.st)>=a.goal) add(a.id); });
  save(true); Snd.done(); buzz(40);
  const after=level(); let next=null, nextLabel='';
  const col=colOf(sc), all=listOf(col), nx=all[all.indexOf(sc)+1]; if(nx){ next=()=>play(nx.id,n,cur.rot,'journey'); nextLabel=`Next ${col.one}: ${nx.short}`; }
  const finish=()=>{ openModal(`${head('Puzzle complete',esc(sc.name)+' · '+nf(nn)+' pieces'+(P.rotate?' · turning':''))}<canvas class="done-img" id="doneImg"></canvas>
    <div class="stats"><div><b>${fmt(ms)}</b><span>Time</span></div><div><b>${nf(nn)}</b><span>Pieces</span></div><div><b>+${nf(xp)}</b><span>XP earned</span></div></div>
    <div class="achs">${lines.map(([t,v])=>`<div class="ach line"><p>${t}</p><em>+${nf(v)} XP</em></div>`).join('')}</div>
    ${after>before?`<div class="ach" style="margin-top:10px;border-color:var(--blue)">${medal({sh:'hex',ic:'peak',c:'#2f6fde'})}<div><h3>Level ${after} reached</h3><p>${esc(unlockText(before,after))}</p></div></div>`:''}
    ${earned.length?`<h3 style="margin:16px 0 8px">Awards earned</h3><div class="newach">${earned.map(a=>`<div class="ach">${medal(a)}<div><h3>${esc(a.name)}</h3><p>${esc(a.d)}</p></div></div>`).join('')}</div>`:''}
    <div class="row2">${next?`<button class="go" id="bNext">${esc(nextLabel)}</button>`:''}<button class="go alt" id="bHome" ${next?'':'style="grid-column:span 2"'}>Back to ${col.family?'the collection':'the journey'}</button></div>`,'Puzzle complete');
  const di=$('doneImg'); di.width=P.W; di.height=P.H; di.classList.toggle('tall',P.H>P.W); di.getContext('2d').drawImage(P.img,0,0);
  if(next) $('bNext').onclick=next; $('bHome').onclick=()=>{ closeModal(); leave(); }; };
  // lift the finished board off the table and turn it over to show its postcard first
  const r=$('table').getBoundingClientRect(), c=Engine.cam(), m=P.S*.22;
  setTimeout(()=>showPostcard(sc,{img:P.img,from:{x:r.left+c.x-m*c.z,y:r.top+c.y-m*c.z,w:(P.W+2*m)*c.z,h:(P.H+2*m)*c.z},frame:m/P.W,done:finish}),250);
};
function unlockText(a,b){ const u=COLS.filter(c=>c.lvl>a&&c.lvl<=b).map(c=>'the '+c.name+' collection'); SIZES.forEach(z=>{ if(z.lvl>a&&z.lvl<=b) u.push(nf(z.n)+'-piece puzzles'); });
  return u.length?'Unlocked: '+u.join(', '):'Keep going for bigger puzzles'; }

setInterval(()=>{ const now=performance.now(), dt=now-lastT; lastT=now; if(!$('play').hidden&&document.visibilityState==='visible'&&$('modal').hidden&&Engine.get()){ Engine.tick(Math.min(dt,2000)); $('pTime').textContent=fmt(Engine.get().elapsed); } },1000);
setInterval(()=>{ if(cur) save(); },8000);
addEventListener('pagehide',()=>save(true));
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') save(true); });
