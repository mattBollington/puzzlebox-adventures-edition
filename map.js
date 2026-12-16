// ---------- the journey map ----------
// The journey is split into legs (LEGS in stops.js). Each leg has its own close-up, colour and pin shape, so legs read
// without colour too. "All stops" shows every leg at once. The coastlines are in mapdata.js.
const legOfStops=(st,L=LEGS)=>{ let e=0; return st.map(s=>{ const k=L.findIndex(x=>x.from===s.id); if(k>=0) e=k; return e; }); };

// every pin shape as points on a circle of radius 1 (the circle and heart are drawn as curves)
const ngon=(n,r,a0,r2)=>Array.from({length:r2?n*2:n},(_,i)=>{ const a=a0+i*Math.PI*2/(r2?n*2:n), k=r2&&i%2?r2:r; return [Math.cos(a)*k,Math.sin(a)*k]; });
const PIN={ square:[[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]], diamond:ngon(4,1.24,0), hex:ngon(6,1.08,Math.PI/6), triangle:ngon(3,1.5,-Math.PI/2).map(([x,y])=>[x,y+.25]),
  shield:[[-.95,-.95],[.95,-.95],[.95,.25],[0,1.3],[-.95,.25]],
  star:ngon(5,1.42,-Math.PI/2,.82), plus:[[-.5,-1.1],[.5,-1.1],[.5,-.5],[1.1,-.5],[1.1,.5],[.5,.5],[.5,1.1],[-.5,1.1],[-.5,.5],[-1.1,.5],[-1.1,-.5],[-.5,-.5]] };
const PINW={diamond:1.24,triangle:1.2,star:1.35,plus:1.1,heart:1.25}; // how far each shape reaches sideways
function pinShape(x,shape,cx,cy,r){ x.beginPath();
  if(shape==='circle') x.arc(cx,cy,r,0,Math.PI*2);
  else if(shape==='heart'){ const k=r*1.2; x.moveTo(cx,cy+k*1.02); x.bezierCurveTo(cx-k*1.7,cy-k*.1,cx-k*.85,cy-k*1.35,cx,cy-k*.5); x.bezierCurveTo(cx+k*.85,cy-k*1.35,cx+k*1.7,cy-k*.1,cx,cy+k*1.02); x.closePath(); }
  else { PIN[shape].forEach(([a,b],i)=>i?x.lineTo(cx+a*r,cy+b*r):x.moveTo(cx+a*r,cy+b*r)); x.closePath(); } }
// the same shapes as a small picture, for the buttons under the map and the postcard's stamp
const f1=n=>n.toFixed(1);
const pinPath=shape=>shape==='circle'?'<circle r="6.6"/>':shape==='heart'?'<path d="M0 7.4C-11.6-.7-5.8-9.2 0-3.4 5.8-9.2 11.6-.7 0 7.4z"/>':`<path d="M${PIN[shape].map(([a,b])=>f1(a*6.4)+' '+f1(b*6.4)).join('L')}Z"/>`;
const pinIcon=(e,size=18)=>`<svg width="${size}" height="${size}" viewBox="-10 -10 20 20" aria-hidden="true">${pinPath(e.shape).replace('/>',` fill="${e.c}" stroke="#fff8ec" stroke-width="1.6" stroke-linejoin="round"/>`)}</svg>`;

// coastlines, unpacked once for each view into paths 2000 units wide
const mapPaths={};
function mapPath(v){ if(mapPaths[v]) return mapPaths[v]; const M=MAPS[v], make=rings=>{ const p=new Path2D(); rings.forEach(r=>{ let a=0,b=0; for(let i=0;i<r.length;i+=2){ a+=r[i]; b+=r[i+1]; i?p.lineTo(a,b):p.moveTo(a,b); } p.closePath(); }); return p; };
  return mapPaths[v]={a:M.a,b:M.b,land:make(M.land),hot:make(M.hot)}; }
// set a canvas up for a view: its height, sharpness, and a function from latitude and longitude to pixels
function mapSetup(cv,v,fallback){ const m=mapPath(v), W=cv.clientWidth||fallback, H=Math.round(W*m.a), dpr=Math.min(2,window.devicePixelRatio||1), [x0,x1,y0,y1]=m.b;
  cv.style.height=H+'px'; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); const x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0);
  const k=W/2000, land=(p,fill,stroke,lw,dx=0,dy=0)=>{ x.save(); x.translate(dx,dy); x.scale(k,k); if(fill){ x.fillStyle=fill; x.fill(p); } if(stroke){ x.strokeStyle=stroke; x.lineWidth=lw/k; x.lineJoin='round'; x.stroke(p); } x.restore(); };
  return {m,W,H,x,land,P:at=>[(at[1]-x0)/(x1-x0)*W,(y1-at[0])/(y1-y0)*H]}; }

// a flight path between two points, bowed a little like the routes in an airline magazine
function flight(x,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy), s=dx<0?-1:1, h=Math.min(.22*d,90); x.beginPath(); x.moveTo(a[0],a[1]); x.quadraticCurveTo((a[0]+b[0])/2+(d?dy/d*h*s:0),(a[1]+b[1])/2-(d?dx/d*h*s:0),b[0],b[1]); x.stroke(); }

// one pin for each place, for the family collections, where many pictures share a town. Tapping it opens the next picture from there
function pinsByPlace(st,stateOf,legs,only){ const by=new Map();
  st.forEach((s,i)=>{ if(!s.at||(only>=0&&legs[i]!==only)) return; const k=legs[i]+'|'+s.pin, q=stateOf(s,i);
    if(!by.has(k)) by.set(k,{s:{id:s.id,at:s.at,short:s.pin},k:legs[i],st:{n:0,done:true,open:false,next:false},todo:false});
    const p=by.get(k), t=p.st; t.n++; t.done=t.done&&q.done; t.open=t.open||q.open; t.next=t.next||q.next; if(q.open&&!q.done&&!p.todo){ p.todo=true; p.s.id=s.id; } });
  return [...by.values()]; }

// draws the map into cv and returns where each pin ended up, for tapping. only: a leg's number, or -1 for the whole journey
// stops are numbered and joined by flights; with byPlace a pin is a place, and its number is how many pictures are from there
function drawJourneyMap(cv,st,stateOf,only=-1,L=LEGS,byPlace=false){
  const all=only<0, {W,H,x,land,P,m}=mapSetup(cv,all?'all':L[only].view,340), legs=legOfStops(st,L);
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#2d7393'); g.addColorStop(1,'#1c4c69'); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.strokeStyle='#ffffff12'; x.lineWidth=1.2;
  for(let y=14;y<H;y+=18){ x.beginPath(); for(let px=0;px<=W;px+=8){ const py=y+Math.sin(px*.05+y)*2.2; px?x.lineTo(px,py):x.moveTo(px,py); } x.stroke(); }
  // land: the countries on this leg stand out in green and gold, their neighbours stay quiet
  land(m.land,'#0b1e2b55',null,0,2,3); land(m.hot,'#0b1e2b55',null,0,2,3);
  land(m.land,'#66785c','#8d9c80',.8);
  const lg=x.createLinearGradient(0,0,2000,2000*m.a); lg.addColorStop(0,'#a9c873'); lg.addColorStop(1,'#dccb8c'); land(m.hot,lg,'#fff8ec',all?1:1.5);
  const ls=Math.max(10,Math.min(14,W/32)), font=(sz,st)=>`${st} ${sz}px Nunito,sans-serif`;
  // pins start at the real spot, then nudge apart where places crowd together
  const R=all?Math.max(4.5,Math.min(7,W/80)):Math.max(10,Math.min(13,W/30));
  let pins=(byPlace?pinsByPlace(st,stateOf,legs,only):st.map((s,i)=>({s,i,k:legs[i],st:stateOf(s,i)}))).map(p=>{ const [ax,ay]=P(p.s.at); return {...p,ax,ay,x:ax,y:ay,e:L[p.k]}; });
  const before=!all&&pins[pins.findIndex(p=>p.k===only)-1]; if(!all) pins=pins.filter(p=>p.k===only);
  const gap=R*2+(all?.5:4);
  for(let it=0;it<140;it++){
    for(let a=0;a<pins.length;a++) for(let b=a+1;b<pins.length;b++){ const p=pins[a], q=pins[b]; let dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy);
      if(d<gap){ if(d<.01){ const t=a*2.4+b; dx=Math.cos(t); dy=Math.sin(t); d=1; } const push=(gap-d)/2; dx/=d; dy/=d; p.x-=dx*push; p.y-=dy*push; q.x+=dx*push; q.y+=dy*push; } }
    pins.forEach(p=>{ p.x+=(p.ax-p.x)*.05; p.y+=(p.ay-p.y)*.05; p.x=Math.max(R+4,Math.min(W-R-4,p.x)); p.y=Math.max(R+4,Math.min(H-R-4,p.y)); }); }
  // place names go beside the pins, then sea and country names go wherever nothing is in the way
  const wide=p=>R*(PINW[p.e.shape]||1), boxes=pins.map(p=>[p.x-wide(p)-2,p.y-wide(p)-2,p.x+wide(p)+2,p.y+wide(p)+2]), hit=b=>b[0]<3||b[2]>W-3||b[1]<3||b[3]>H-3||boxes.some(c=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]), names=[];
  x.textBaseline='middle'; x.textAlign='left'; x.font=font(ls*.95,'800');
  if(!all) pins.forEach(p=>{ const t=p.s.short, w=x.measureText(t).width, h=ls*1.1, o=wide(p)+5, at=[[p.x+o,p.y],[p.x-o-w,p.y],[p.x-w/2,p.y-o-h*.3],[p.x-w/2,p.y+o+h*.3],[p.x+o*.7,p.y-o],[p.x+o*.7,p.y+o],[p.x-o*.7-w,p.y-o],[p.x-o*.7-w,p.y+o],[p.x-o-w,p.y-h*.8],[p.x-o-w,p.y+h*.8],[p.x+o,p.y-h*.8],[p.x+o,p.y+h*.8],[Math.max(5,Math.min(W-w-5,p.x-w/2)),p.y-o-h*.3],[Math.max(5,Math.min(W-w-5,p.x-w/2)),p.y+o+h*.3]];
    const f=at.find(([a,b])=>!hit([a,b-h/2,a+w,b+h/2])); if(!f) return; boxes.push([f[0],f[1]-h/2,f[0]+w,f[1]+h/2]); names.push([t,...f]); });
  (all?ALLNAMES:L[only].names).forEach(([t,la,lo,kind])=>{ const [a,b]=P([la,lo]), sz=kind==='sea'?ls*.92:kind==='big'?ls*1.2:ls*.78; x.font=font(sz,kind==='sea'?'italic 600':'800'); const w=x.measureText(t).width;
    if(hit([a-w/2,b-sz*.5,a+w/2,b+sz*.5])) return; x.fillStyle=kind==='sea'?'#cfe6f2b0':kind==='big'?'#3d5a2a80':'#e3ead2a0'; x.fillText(t,a-w/2,b); });
  x.textBaseline='alphabetic';
  // the route, dashed: arriving from the leg before, then stop to stop
  x.setLineDash(all?[3,3]:[5,4]); x.lineWidth=all?1.4:2; x.strokeStyle='#fff8ecb0';
  if(before&&!byPlace) flight(x,[before.ax,before.ay],[pins[0].x,pins[0].y]);
  if(!byPlace) for(let i=1;i<pins.length;i++) flight(x,[pins[i-1].x,pins[i-1].y],[pins[i].x,pins[i].y]);
  x.setLineDash([]);
  // leader lines back to the real spot for pins that had to move
  if(!all) pins.forEach(p=>{ if(Math.hypot(p.x-p.ax,p.y-p.ay)<R*.7) return; x.strokeStyle='#fff8eccc'; x.lineWidth=1.2; x.beginPath(); x.moveTo(p.ax,p.ay); x.lineTo(p.x,p.y); x.stroke();
    x.fillStyle=p.e.c; x.beginPath(); x.arc(p.ax,p.ay,2.8,0,Math.PI*2); x.fill(); x.stroke(); });
  // the pins: finished ones filled with a tick, open ones ringed, the next one circled in gold, locked ones faded
  pins.forEach(p=>{ const {done,open,next}=p.st;
    if(next){ x.strokeStyle='#f2b23a'; x.lineWidth=3; x.beginPath(); x.arc(p.x,p.y,R*1.5+(all?2:4),0,Math.PI*2); x.stroke(); }
    pinShape(x,p.e.shape,p.x,p.y,R); x.lineJoin='round';
    x.fillStyle=done||all?p.e.c:open?'#fff8ec':'#d9cbb6'; x.fill(); x.strokeStyle=done||all?'#fff8ec':open?p.e.c:'#8a6340'; x.lineWidth=all?1.2:2.2; x.stroke();
    if(all) return;
    if(done){ x.strokeStyle='#fff'; x.lineWidth=2.4; x.lineCap='round'; x.beginPath(); x.moveTo(p.x-R*.42,p.y+R*.02); x.lineTo(p.x-R*.1,p.y+R*.34); x.lineTo(p.x+R*.44,p.y-R*.3); x.stroke(); x.lineCap='butt'; }
    else { x.fillStyle=open?p.e.c:'#5e4c3d'; const tri=p.e.shape==='triangle'; x.font=`600 ${Math.round(R*(tri?.9:p.i>=9?1.05:1.2))}px Fredoka,sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(p.st.n||p.i+1,p.x,p.y+(tri?R*.3:.5)); x.textBaseline='alphabetic'; } });
  x.font=font(ls*.95,'800'); x.textAlign='left'; x.textBaseline='middle'; x.lineJoin='round'; x.lineWidth=3.4; x.strokeStyle='#16303fd9'; x.fillStyle='#fff8ec';
  names.forEach(([t,a,b])=>{ x.strokeText(t,a,b); x.fillText(t,a,b); }); x.textBaseline='alphabetic';
  return pins.map(p=>({id:p.s.id,leg:p.k,x:p.x,y:p.y,r:R+(all?14:7)}));
}

// the little map on the back of a postcard: this leg's part of the world in old-map colours, with the stop's pin
function drawLocator(cv,s,e){
  const {W,H,x,land,P,m}=mapSetup(cv,e.view,220);
  x.fillStyle='#cfe2e2'; x.fillRect(0,0,W,H); x.strokeStyle='#9fc3c766'; x.lineWidth=1; for(let y=8;y<H;y+=9){ x.beginPath(); x.moveTo(0,y); x.lineTo(W,y); x.stroke(); }
  land(m.land,'#ded5bd','#a8977d',.6); land(m.hot,'#f0e2bb','#6b5038',1);
  x.font='800 '+Math.max(8,Math.round(W/24))+'px Nunito,sans-serif'; x.fillStyle='#6b503899'; x.textAlign='center'; e.names.filter(n=>n[3]==='big').forEach(([t,la,lo])=>{ const [a,b]=P([la,lo]), w=x.measureText(t).width/2+3; if(a>w&&a<W-w) x.fillText(t,a,b); });
  const [px,py]=P(s.at), R=Math.max(6,W/26);
  x.strokeStyle=e.c+'66'; x.lineWidth=R*.6; x.beginPath(); x.arc(px,py,R*2,0,Math.PI*2); x.stroke();
  pinShape(x,e.shape,px,py,R); x.fillStyle=e.c; x.fill(); x.strokeStyle='#fff8ec'; x.lineWidth=2; x.stroke();
}
