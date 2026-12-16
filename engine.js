// Puzzle engine: cuts the picture into classic tab-and-blank pieces, draws the table,
// and handles dragging, turning, joining pieces together, snapping onto the board, pan and zoom.
(function(){
const E = window.Engine = {};
const TAB=[[.30,0],[.44,-.02],[.41,.07],[.38,.14],[.30,.24],[.50,.25],[.70,.24],[.62,.14],[.59,.07],[.56,-.02],[.70,0],[1,0]];
const Q=Math.PI/2;
let P=null, cv, ctx, dpr=1, vw=0, vh=0, woodPat=null;
let cam={x:0,y:0,z:1};    // screen = world*z + (x,y)
let insets={top:70,bottom:150,left:0,right:0};
const ptrs=new Map(); let drag=null, pan=null, pinch=null, fx=[], anim=null, dirty=true, raf=0;
const hctx=document.createElement('canvas').getContext('2d');
E.on={}; E.opts={assist:.3, strong:false, ghost:false, rm:false};
const emit=(n,...a)=>{ if(P&&n!=='over') P.ver++; return E.on[n]&&E.on[n](...a); };
// rotate a vector by r quarter turns clockwise (screen coordinates, y down)
const rq=(x,y,r)=>{ r&=3; return r===0?[x,y]:r===1?[-y,x]:r===2?[-x,-y]:[y,-x]; };

function edgePts(x0,y0,x1,y1,t,jc,jh){ const dx=x1-x0, dy=y1-y0, pts=[[x0,y0]];
  TAB.forEach(([u,v],i)=>{ const uu=i===11?1:u+(u>.2&&u<.8?jc:0), vv=v*t*jh; pts.push([x0+dx*uu+dy*vv, y0+dy*uu-dx*vv]); }); return pts; }
function trace(path,pts,ox,oy){ if(pts.length===2){ path.lineTo(pts[1][0]-ox,pts[1][1]-oy); return; }
  for(let i=1;i<pts.length;i+=3) path.bezierCurveTo(pts[i][0]-ox,pts[i][1]-oy,pts[i+1][0]-ox,pts[i+1][1]-oy,pts[i+2][0]-ox,pts[i+2][1]-oy); }

E.build=function(o){
  // huge puzzles (over 300 pieces) use a picture up to 4096 pixels across: as sharp as phones allow
  const {cols,rows,seed}=o, big=cols*rows>300, S=big?Math.floor(Math.min(100,4096/cols,4096/rows)):Math.floor(cols>=rows?Math.min(2000/cols,1500/rows,260):Math.min(1500/cols,2000/rows,260)), W=cols*S, H=rows*S, r=Art.rng(seed);
  const img=Art.render(o.scene,W,H);
  const Hs=[],Vs=[]; const rnd=()=>({t:r()<.5?1:-1,jc:(r()-.5)*.12,jh:.88+r()*.22});
  for(let y=1;y<rows;y++){ Hs[y]=[]; for(let x=0;x<cols;x++){ const e=rnd(); Hs[y][x]=edgePts(x*S,y*S,(x+1)*S,y*S,e.t,e.jc,e.jh); } }
  for(let y=0;y<rows;y++){ Vs[y]=[]; for(let x=1;x<cols;x++){ const e=rnd(); Vs[y][x]=edgePts(x*S,y*S,x*S,(y+1)*S,e.t,e.jc,e.jh); } }
  const pieces=[];
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const ox=x*S, oy=y*S, path=new Path2D(); path.moveTo(0,0);
    trace(path, y===0?[[ox,oy],[ox+S,oy]]:Hs[y][x], ox,oy);
    trace(path, x===cols-1?[[ox+S,oy],[ox+S,oy+S]]:Vs[y][x+1], ox,oy);
    trace(path, y===rows-1?[[ox+S,oy+S],[ox,oy+S]]:Hs[y+1][x].slice().reverse(), ox,oy);
    trace(path, x===0?[[ox,oy+S],[ox,oy]]:Vs[y][x].slice().reverse(), ox,oy);
    path.closePath();
    const i=pieces.length;
    pieces.push({i,c:x,r:y,x:0,y:0,g:i,rot:o.rotate?(r()*4)|0:0,locked:false,inBox:true,ord:r(),edge:x===0||y===0||x===cols-1||y===rows-1,path,bmp:null,sh:null,tc:null});
  }
  P={...o,rotate:!!o.rotate,big,ver:0,cache:new Map(),bytes:0,S,W,H,img,pieces,pad:Math.ceil(S*.34),order:[],groups:new Map(pieces.map(p=>[p.i,[p]])),lock:null,elapsed:0,placed:0,edgeFirst:true,ghostUsed:false,peeked:false,done:false};
  P.lock=document.createElement('canvas'); P.lock.width=W; P.lock.height=H;
  if(big) makeMini(); else pieces.forEach(makeBmp);
  return P;
};
function face(g,p){ const S=P.S,pad=P.pad; g.save(); g.clip(p.path);
  const sx=Math.max(0,p.c*S-pad), sy=Math.max(0,p.r*S-pad), ex=Math.min(P.W,(p.c+1)*S+pad), ey=Math.min(P.H,(p.r+1)*S+pad);
  g.drawImage(P.img,sx,sy,ex-sx,ey-sy,sx-p.c*S,sy-p.r*S,ex-sx,ey-sy);
  const k=S*.016; g.lineWidth=S*.045; g.translate(k,k); g.strokeStyle='rgba(255,255,255,.38)'; g.stroke(p.path);
  g.translate(-2*k,-2*k); g.strokeStyle='rgba(0,0,0,.32)'; g.stroke(p.path); g.restore();
  if(E.opts.strong){ g.lineWidth=Math.max(2,S*.03); g.strokeStyle='#000'; g.stroke(p.path); g.lineWidth=Math.max(1,S*.01); g.strokeStyle='#fff'; g.stroke(p.path); }
  else { g.lineWidth=Math.max(1,S*.008); g.strokeStyle='rgba(30,18,10,.5)'; g.stroke(p.path); } }
// each piece keeps a face bitmap and a soft half-resolution shadow, so the shadow
// always falls down-right whichever way the piece is turned
function makeBmp(p){ const S=P.S,pad=P.pad,B=S+2*pad;
  const c=document.createElement('canvas'); c.width=c.height=B; const g=c.getContext('2d'); g.translate(pad,pad); face(g,p); p.bmp=c;
  const h=Math.ceil(B/2), s=document.createElement('canvas'); s.width=s.height=h; const sg=s.getContext('2d');
  sg.shadowColor='rgba(0,0,0,.55)'; sg.shadowBlur=S*.035; sg.shadowOffsetX=4000; sg.scale(.5,.5); sg.translate(pad-8000,pad); sg.fillStyle='#000'; sg.fill(p.path);
  p.sh=s; p.tc=null; }
function lockDraw(p){ const g=P.lock.getContext('2d'); g.save(); g.translate(p.c*P.S,p.r*P.S); face(g,p); g.restore(); }
E.rebuildLook=function(){ if(!P) return; if(P.big){ P.cache.clear(); P.bytes=0; P.pieces.forEach(p=>{ p.tc=null; }); } else P.pieces.forEach(makeBmp); P.ver++; const g=P.lock.getContext('2d'); g.clearRect(0,0,P.W,P.H); P.pieces.filter(p=>p.locked).forEach(lockDraw); req(); };
E.recolour=function(){ if(!P) return; P.img=Art.render(P.scene,P.W,P.H); if(P.big) makeMini(); E.rebuildLook(); };
E.thumb=function(p,size){ if(p.tc) return p.tc; const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d');
  const B=P.S+2*P.pad, s=size/B*1.12, e=P.big?bmpAt(p,s):{b:p.bmp,s:p.sh};
  g.translate(size/2,size/2); g.scale(s,s); g.drawImage(e.s,-B/2+P.S*.012,-B/2+P.S*.035,B,B); g.drawImage(e.b,-B/2,-B/2,B,B); p.tc=c; return c; };

// ---------- huge puzzles ----------
// Over 300 pieces there are no per-piece pictures made up front. Pieces are drawn from a
// cache of small pictures made at the size they appear on screen (about 64 MB at most),
// only the pieces in view are drawn, and when they are too small to see their tabs they
// are drawn as plain squares from a small copy of the picture.
const BUDGET=48e6; let want=[], layer=null, layerKey='', LEV=0, TINY=false, tl=null, tlKey='';
function makeMini(){ const m=P.mS=Math.min(12,P.S), c=document.createElement('canvas'); c.width=P.cols*m; c.height=P.rows*m;
  const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(P.img,0,0,c.width,c.height); P.mini=c; }
function bmpAt(p,sc){ const S=P.S,pad=P.pad,B=S+2*pad, n=Math.max(2,Math.ceil(B*sc)), c=document.createElement('canvas'); c.width=c.height=n;
  const g=c.getContext('2d'); g.scale(n/B,n/B); g.translate(pad,pad); face(g,p);
  const k=n/B/2, h=Math.max(2,Math.ceil(n/2)), s=document.createElement('canvas'); s.width=s.height=h; const sg=s.getContext('2d');
  sg.shadowColor='rgba(0,0,0,.55)'; sg.shadowBlur=Math.max(.5,S*.07*k); sg.shadowOffsetX=4000; sg.scale(k,k); sg.translate(pad-4000/k,pad); sg.fillStyle='#000'; sg.fill(p.path);
  return {b:c,s,bytes:(n*n+h*h)*4}; }
// the cached picture of a piece at detail level lev (1/2^lev of full size), or the nearest one we have
function getBmp(p,lev){ const C=P.cache, k=p.i*8+lev; let e=C.get(k); if(e){ C.delete(k); C.set(k,e); return e; }
  want.push(p,lev); for(let d=1;d<7;d++) for(const l of [lev-d,lev+d]){ if(l<0||l>6) continue; e=C.get(p.i*8+l); if(e) return e; } return null; }
function makeWanted(dg){ if(!want.length) return; const t0=performance.now(); let base=false, more=false;
  for(let i=0;i<want.length;i+=2){ const p=want[i], lev=want[i+1], k=p.i*8+lev; if(P.cache.has(k)) continue;
    if(performance.now()-t0>7){ more=true; break; } const e=bmpAt(p,Math.pow(2,-lev)); P.cache.set(k,e); P.bytes+=e.bytes; if(p.g!==dg) base=true; }
  want=[]; while(P.bytes>BUDGET&&P.cache.size){ const [k,e]=P.cache.entries().next().value; P.cache.delete(k); P.bytes-=e.bytes; }
  if(base) P.ver++; if(base||more) req(); }
function drawBig(p,lift){ const [cx,cy,a]=vis(p), S=P.S, B=S+2*P.pad, k=dpr*cam.z, co=Math.cos(a)*k, si=Math.sin(a)*k, tx=dpr*(cam.x+cx*cam.z), ty=dpr*(cam.y+cy*cam.z);
  const e=TINY?null:getBmp(p,LEV);
  if(!e){ ctx.setTransform(co,si,-si,co,tx,ty); const m=P.mS; ctx.drawImage(P.mini,p.c*m,p.r*m,m,m,-S/2,-S/2,S,S); return; }
  ctx.setTransform(co,si,-si,co,tx+(lift?S*.04:S*.012)*k,ty+(lift?S*.12:S*.035)*k); ctx.drawImage(e.s,-B/2,-B/2,B,B);
  ctx.setTransform(co,si,-si,co,tx,ty-(lift?S*.05*k:0)); ctx.drawImage(e.b,-B/2,-B/2,B,B); }
// zoomed right out, every loose piece is a speck: draw them all once into one picture and reuse it until something moves
function drawTiny(dg){ const S=P.S, key=P.ver+'|'+dg+'|'+P.order.length;
  if(tlKey!==key){ tlKey=key; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const p of P.order){ if(p.g===dg) continue; if(p.x<x0) x0=p.x; if(p.y<y0) y0=p.y; if(p.x>x1) x1=p.x; if(p.y>y1) y1=p.y; }
    if(x0>x1){ if(tl) tl.on=false; return; } x0-=S; y0-=S; x1+=2*S; y1+=2*S;
    const sc=Math.min(6/S,Math.sqrt(4e6/((x1-x0)*(y1-y0)))), w=Math.ceil((x1-x0)*sc), h=Math.ceil((y1-y0)*sc);
    if(!tl) tl=document.createElement('canvas'); if(tl.width!==w||tl.height!==h){ tl.width=w; tl.height=h; } const g=tl.getContext('2d'), m=P.mS; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,w,h);
    for(const p of P.order){ if(p.g===dg) continue; const a=p.rot*Q, co=Math.cos(a)*sc, si=Math.sin(a)*sc; g.setTransform(co,si,-si,co,(p.x+S/2-x0)*sc,(p.y+S/2-y0)*sc); g.drawImage(P.mini,p.c*m,p.r*m,m,m,-S/2,-S/2,S,S); }
    tl.ox=x0; tl.oy=y0; tl.sc=sc; tl.on=true; }
  if(tl&&tl.on){ const k=dpr*cam.z/tl.sc; ctx.setTransform(k,0,0,k,dpr*(cam.x+tl.ox*cam.z),dpr*(cam.y+tl.oy*cam.z)); ctx.drawImage(tl,0,0); } }
function drawLoose(dg){ if(TINY&&!anim){ drawTiny(dg); return; } const S=P.S, [x0,y0]=toW(0,0), [x1,y1]=toW(vw,vh);
  for(const p of P.order){ if(p.g===dg||p.x>x1+S||p.x+2*S<x0||p.y>y1+S||p.y+2*S<y0) continue; drawBig(p,false); } }
E.get=()=>P;
E.cam=()=>cam;

// ---------- camera ----------
E.attach=function(canvas){ cv=canvas; ctx=cv.getContext('2d'); woodPat=ctx.createPattern(Art.wood(),'repeat');
  new ResizeObserver(resize).observe(cv); bind(); };
function resize(){ const r=cv.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2); vw=r.width; vh=r.height; cv.width=Math.round(vw*dpr); cv.height=Math.round(vh*dpr); req(); }
// the free part of the screen: below the top bar, beside or above the box (the box sits on the left in landscape)
// drop: when the box is hidden to a small tab, the tab's rectangle is where pieces go back in
E.setInsets=(t,b,l=0,r=0,drop=null)=>{ insets={top:t,bottom:b,left:l,right:r,drop}; };
function area(){ return {l:insets.left,t:insets.top,w:Math.max(120,vw-insets.left-insets.right),h:Math.max(120,vh-insets.top-insets.bottom)}; }
function overBox(sx,sy){ const d=insets.drop; if(d) return sx>d.x0-12&&sx<d.x1+12&&sy>d.y0-12&&sy<d.y1+12; return insets.left?sx<insets.left:sy>vh-insets.bottom; }
function fitZ(){ const {w:aw,h:ah}=area(); return Math.min((aw-24)/(P.W*1.06),(ah-24)/(P.H*1.06)); }
E.fit=function(all){ if(!P) return; if(!vw) resize(); if(!vw) return; let x0=0,y0=0,x1=P.W,y1=P.H;
  if(all){ const tab=P.S*.28; P.pieces.forEach(p=>{ if(!p.inBox&&!p.locked){ x0=Math.min(x0,p.x-tab); y0=Math.min(y0,p.y-tab); x1=Math.max(x1,p.x+P.S+tab); y1=Math.max(y1,p.y+P.S+tab); } }); }
  const {l,t,w:aw,h:ah}=area(), bw=x1-x0, bh=y1-y0; const z=Math.min((aw-24)/(bw*1.06),(ah-24)/(bh*1.06));
  cam.z=z; cam.x=l+aw/2-(x0+bw/2)*z; cam.y=t+ah/2-(y0+bh/2)*z; req(); };
const zLim=z=>Math.max(fitZ()*(P.big?.1:.35),Math.min(z,Math.max(320/P.S,fitZ()*2)));
E.zoomBy=function(f,sx,sy){ if(!P) return; const a=area(); if(sx==null){ sx=a.l+a.w/2; sy=a.t+a.h/2; } const z=zLim(cam.z*f), wx=(sx-cam.x)/cam.z, wy=(sy-cam.y)/cam.z; cam.z=z; cam.x=sx-wx*z; cam.y=sy-wy*z; req(); };
const toW=(sx,sy)=>[(sx-cam.x)/cam.z,(sy-cam.y)/cam.z];

// ---------- drawing ----------
function req(){ dirty=true; if(!raf) raf=requestAnimationFrame(frame); }
E.req=req;
function frame(t){ raf=0; if(!P) return; if(anim){ anim.e=Math.min(1,(t-anim.t0)/anim.dur); if(anim.e>=1) anim=null; dirty=true; }
  if(!dirty&&!fx.length) return; dirty=false; draw(t); if(fx.length||anim) req(); }
// where a piece is drawn right now: centre and angle, including any turning animation
function vis(p){ let cx=p.x+P.S/2, cy=p.y+P.S/2, a=p.rot*Q;
  if(anim&&p.g===anim.g){ const e=1-Math.pow(1-anim.e,3), back=(1-e)*Q, dx=cx-anim.px, dy=cy-anim.py, c=Math.cos(back), s=Math.sin(back);
    cx=anim.px+dx*c+dy*s; cy=anim.py-dx*s+dy*c; a-=back; }
  return [cx,cy,a]; }
function drawPiece(p,lift){ const [cx,cy,a]=vis(p), S=P.S, B=p.bmp.width;
  ctx.save(); ctx.translate(cx+(lift?S*.04:S*.012),cy+(lift?S*.12:S*.035)); if(a) ctx.rotate(a); ctx.drawImage(p.sh,-B/2,-B/2,B,B); ctx.restore();
  ctx.save(); ctx.translate(cx,cy-(lift?S*.05:0)); if(a) ctx.rotate(a); ctx.drawImage(p.bmp,-B/2,-B/2); ctx.restore(); }
function draw(now){
  const S=P.S, m=S*.22, dg=drag?drag.g:-1;
  if(P.big){ TINY=S*cam.z<6; const need=cam.z*dpr; LEV=need>=1?0:Math.min(6,Math.round(Math.log2(1/need))); }
  const key=P.big&&dg>=0?[cam.x,cam.y,cam.z,vw,vh,dpr,dg,P.ver,E.opts.ghost].join():'';
  if(key&&layer&&layerKey===key){ ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(layer,0,0); }
  else { drawTable(dg,m);
    if(key){ if(!layer) layer=document.createElement('canvas'); if(layer.width!==cv.width||layer.height!==cv.height){ layer.width=cv.width; layer.height=cv.height; }
      const lg=layer.getContext('2d'); lg.setTransform(1,0,0,1,0,0); lg.clearRect(0,0,layer.width,layer.height); lg.drawImage(cv,0,0); layerKey=key; } }
  if(drag){ if(P.big) for(const p of P.groups.get(dg)||[]) drawBig(p,true); else { ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y); for(const p of P.groups.get(dg)||[]) drawPiece(p,true); } }
  ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);
  fx=fx.filter(f=>now-f.t0<f.dur);
  for(const f of fx){ const a=(now-f.t0)/f.dur;
    if(f.kind==='glow') for(const p of f.pcs){ const [cx,cy,an]=p.locked?[p.c*S+S/2,p.r*S+S/2,0]:vis(p); ctx.save(); ctx.translate(cx,cy); if(an) ctx.rotate(an); ctx.translate(-S/2,-S/2);
      ctx.lineWidth=S*.09*(1-a)+1/cam.z; ctx.strokeStyle=`rgba(255,246,214,${(1-a)*.95})`; ctx.stroke(p.path); ctx.restore(); }
    if(f.kind==='done'){ ctx.save(); ctx.lineWidth=S*.25*(1-a); ctx.strokeStyle=`rgba(255,226,150,${1-a})`; ctx.strokeRect(-m*.5,-m*.5,P.W+m,P.H+m); ctx.restore(); } }
  if(P.big) makeWanted(dg);
}
function drawTable(dg,m){
  const S=P.S; ctx.setTransform(dpr,0,0,dpr,0,0);
  const s=Math.max(.5,cam.z*2); woodPat.setTransform(new DOMMatrix([s,0,0,s,cam.x,cam.y])); ctx.fillStyle=woodPat; ctx.fillRect(0,0,vw,vh);
  const lamp=ctx.createRadialGradient(vw/2,vh*.4,0,vw/2,vh*.4,Math.max(vw,vh)*.8); lamp.addColorStop(0,'rgba(255,200,130,.12)'); lamp.addColorStop(1,'rgba(0,0,0,.45)'); ctx.fillStyle=lamp; ctx.fillRect(0,0,vw,vh);
  ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(-m+S*.04,-m+S*.1,P.W+2*m,P.H+2*m);
  const fr=ctx.createLinearGradient(0,-m,0,P.H+m); fr.addColorStop(0,'#7a5236'); fr.addColorStop(1,'#4a301f'); ctx.fillStyle=fr; ctx.fillRect(-m,-m,P.W+2*m,P.H+2*m);
  ctx.fillStyle='#1e2329'; ctx.fillRect(0,0,P.W,P.H);
  ctx.strokeStyle='rgba(255,255,255,.06)'; ctx.lineWidth=Math.max(1/cam.z,S*.01); ctx.strokeRect(0,0,P.W,P.H);
  if(E.opts.ghost){ ctx.globalAlpha=.24; ctx.drawImage(P.img,0,0); ctx.globalAlpha=1; }
  ctx.drawImage(P.lock,0,0);
  if(P.big) drawLoose(dg); else for(const p of P.order) if(p.g!==dg) drawPiece(p,false);
}

// ---------- hit test ----------
function hit(wx,wy){ const S=P.S,pad=P.pad;
  for(let i=P.order.length-1;i>=0;i--){ const p=P.order[i], [cx,cy,a]=vis(p), dx=wx-cx, dy=wy-cy; if(Math.abs(dx)>S/2+pad||Math.abs(dy)>S/2+pad) continue;
    const c=Math.cos(a), s=Math.sin(a); if(hctx.isPointInPath(p.path,dx*c+dy*s+S/2,-dx*s+dy*c+S/2)) return p; }
  let best=null, bd=Math.max(S*.5,22/cam.z); for(const p of P.order){ const d=Math.hypot(wx-p.x-S/2,wy-p.y-S/2); if(d<bd){ bd=d; best=p; } } return best; }

// ---------- groups, turning, snapping ----------
function toTop(g){ const set=P.groups.get(g); if(!set) return; P.order=P.order.filter(p=>p.g!==g).concat(set); }
function shift(pcs,dx,dy){ pcs.forEach(p=>{ p.x+=dx; p.y+=dy; }); }
function neighbours(p){ const out=[], {cols,rows}=P; if(p.c>0) out.push(P.pieces[p.i-1]); if(p.c<cols-1) out.push(P.pieces[p.i+1]); if(p.r>0) out.push(P.pieces[p.i-cols]); if(p.r<rows-1) out.push(P.pieces[p.i+cols]); return out; }
function lockGroup(pcs){ const gidBefore=pcs[0].g;
  if(P.edgeFirst&&pcs.some(p=>!p.edge)&&P.pieces.some(q=>q.edge&&!q.locked&&q.g!==gidBefore)) P.edgeFirst=false;
  pcs.forEach(p=>{ p.x=p.c*P.S; p.y=p.r*P.S; p.rot=0; p.locked=true; p.g=-1; lockDraw(p); });
  P.groups.delete(gidBefore); P.order=P.order.filter(p=>!p.locked); P.placed+=pcs.length;
  if(anim&&anim.g===gidBefore) anim=null;
  if(pcs.length<=200) fx.push({kind:'glow',pcs:pcs.slice(),t0:performance.now(),dur:650}); }
function settle(g){ const S=P.S, snap=S*E.opts.assist; let result='drop';
  for(let pass=0;pass<6;pass++){ const pcs=P.groups.get(g); if(!pcs) break; const p0=pcs[0];
    if(p0.rot===0){ const bx=p0.c*S-p0.x, by=p0.r*S-p0.y; if(Math.hypot(bx,by)<snap){ shift(pcs,bx,by); lockGroup(pcs); return 'lock'; } }
    let found=false;
    for(const p of pcs){ for(const q of neighbours(p)){ if(q.inBox||q.g===g||q.rot!==p.rot) continue;
        const [ox,oy]=rq((q.c-p.c)*S,(q.r-p.r)*S,p.rot), ex=q.x-ox-p.x, ey=q.y-oy-p.y; if(Math.hypot(ex,ey)>=snap) continue;
        shift(pcs,ex,ey); if(q.locked){ lockGroup(pcs); return 'lock'; }
        const og=q.g, other=P.groups.get(og); P.groups.delete(og); other.forEach(o=>{ o.g=g; }); pcs.push(...other); toTop(g); result='join'; found=true; break; }
      if(found) break; }
    if(!found) break; }
  if(result==='join'){ if(anim&&anim.g===g) anim=null; const all=P.groups.get(g); if(all.length<=200) fx.push({kind:'glow',pcs:all.slice(),t0:performance.now(),dur:450}); }
  return result; }
function checkDone(){ if(P.placed===P.pieces.length&&!P.done){ P.done=true; fx.push({kind:'done',t0:performance.now(),dur:1600}); setTimeout(()=>emit('complete'),900); } }
// turn a piece (and anything joined to it) a quarter turn clockwise around the piece's centre
function turn(p){ const g=p.g, pcs=P.groups.get(g); if(!pcs) return; const S=P.S, px=p.x+S/2, py=p.y+S/2;
  pcs.forEach(q=>{ const [nx,ny]=rq(q.x+S/2-px,q.y+S/2-py,1); q.x=px+nx-S/2; q.y=py+ny-S/2; q.rot=(q.rot+1)&3; });
  anim=E.opts.rm?null:{g,px,py,t0:performance.now(),dur:180,e:0}; emit('turn');
  const res=settle(g); if(res!=='drop') emit(res); checkDone(); emit('change'); req(); }

// ---------- pointer input ----------
function pos(e){ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
function startDrag(p,id,sx,sy){ anim=null; const [wx,wy]=toW(sx,sy); drag={g:p.g,p,id,lx:wx,ly:wy,sx0:sx,sy0:sy,t0:performance.now()}; toTop(p.g); emit('pick'); req(); }
E.dragFromBox=function(p,e){ if(!P) return; const [sx,sy]=pos(e), [wx,wy]=toW(sx,sy);
  p.inBox=false; p.x=wx-P.S/2; p.y=wy-P.S/2-P.S*.25; P.order.push(p);
  ptrs.set(e.pointerId,[sx,sy]); try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  startDrag(p,e.pointerId,sx,sy); drag.fromBox=true; emit('change'); };
E.dropFromBox=function(p){ if(!P) return; const a=area(); const [wx,wy]=toW(a.l+a.w/2+(Math.random()-.5)*Math.min(a.w*.5,200),a.t+a.h*(.35+Math.random()*.3));
  p.inBox=false; p.x=wx-P.S/2; p.y=wy-P.S/2; P.order.push(p); fx.push({kind:'glow',pcs:[p],t0:performance.now(),dur:700}); emit('place'); emit('change'); req(); };
function bind(){
  cv.addEventListener('pointerdown',e=>{ if(!P||P.done) return; const [sx,sy]=pos(e);
    if(e.isPrimary&&!ptrs.has(e.pointerId)){ ptrs.clear(); if(drag){ drag=null; emit('over',false); } pan=null; pinch=null; }
    if(e.button===2) return;
    try{ cv.setPointerCapture(e.pointerId); }catch(_){} ptrs.set(e.pointerId,[sx,sy]);
    if(ptrs.size===1){ const [wx,wy]=toW(sx,sy), p=hit(wx,wy); if(p) startDrag(p,e.pointerId,sx,sy); else pan={id:e.pointerId,sx,sy,x:cam.x,y:cam.y}; }
    else if(ptrs.size===2&&!drag){ pan=null; const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),c:[(a[0]+b[0])/2,(a[1]+b[1])/2],z:cam.z,x:cam.x,y:cam.y}; } });
  cv.addEventListener('pointermove',e=>{ if(!ptrs.has(e.pointerId)) return; const [sx,sy]=pos(e); ptrs.set(e.pointerId,[sx,sy]);
    if(drag&&drag.id===e.pointerId){ const [wx,wy]=toW(sx,sy), dx=wx-drag.lx, dy=wy-drag.ly; drag.lx=wx; drag.ly=wy; shift(P.groups.get(drag.g),dx,dy);
      const edge=40; let px=0,py=0; if(sx<edge&&!insets.left) px=6; else if(sx>vw-edge) px=-6; if(sy<insets.top) py=6; else if(!insets.bottom&&sy>vh-edge) py=-6; if(px||py){ cam.x+=px; cam.y+=py; drag.lx-=px/cam.z; drag.ly-=py/cam.z; }
      emit('over',overBox(sx,sy)&&P.groups.get(drag.g).length===1); req(); }
    else if(pinch&&ptrs.size>=2){ const [a,b]=[...ptrs.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]), c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const z=zLim(pinch.z*d/pinch.d), wx=(pinch.c[0]-pinch.x)/pinch.z, wy=(pinch.c[1]-pinch.y)/pinch.z; cam.z=z; cam.x=c[0]-wx*z; cam.y=c[1]-wy*z; req(); }
    else if(pan&&pan.id===e.pointerId){ cam.x=pan.x+sx-pan.sx; cam.y=pan.y+sy-pan.sy; req(); } });
  const up=e=>{ if(!ptrs.has(e.pointerId)) return; const [sx,sy]=ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if(drag&&drag.id===e.pointerId){ const d=drag, g=d.g, pcs=P.groups.get(g); drag=null; emit('over',false);
      const tap=!d.fromBox&&Math.hypot(sx-d.sx0,sy-d.sy0)<8&&performance.now()-d.t0<450;
      if(pcs.length===1&&overBox(sx,sy)&&e.type!=='pointercancel'){ const p=pcs[0]; p.inBox=true; p.ord=Math.random(); P.order=P.order.filter(q=>q!==p); emit('boxed'); emit('change'); }
      else if(tap&&P.rotate&&e.type!=='pointercancel') turn(d.p);
      else { const res=settle(g); emit(res==='lock'?'lock':res==='join'?'join':'place',res); checkDone(); emit('change'); }
      req(); }
    if(pan&&pan.id===e.pointerId) pan=null;
    if(ptrs.size<2) pinch=null;
    if(ptrs.size===1&&!drag&&!pan){ const [id,[x,y]]=[...ptrs.entries()][0]; pan={id,sx:x,sy:y,x:cam.x,y:cam.y}; } };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('contextmenu',e=>{ e.preventDefault(); if(!P||P.done||!P.rotate) return; const [sx,sy]=pos(e), p=hit(...toW(sx,sy)); if(p){ toTop(p.g); turn(p); } });
  cv.addEventListener('wheel',e=>{ e.preventDefault(); const [sx,sy]=pos(e); if(e.ctrlKey||Math.abs(e.deltaY)>=Math.abs(e.deltaX)) E.zoomBy(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),sx,sy); else { cam.x-=e.deltaX; req(); } },{passive:false});
}

// ---------- tip pieces out around the board ----------
E.spill=function(list){ if(!P||!list.length) return; const S=P.S, step=S*1.35, slots=[], cell=(x,y)=>Math.floor((x+S/2)/step)+','+Math.floor((y+S/2)/step);
  const taken=new Set(P.order.map(p=>cell(p.x,p.y))), add=(x,y)=>{ if(!taken.has(cell(x,y))) slots.push([x,y]); }; let ring=0;
  while(slots.length<list.length&&ring<800){ ring++; const x0=-ring*step-S*.3, y0=-ring*step-S*.3, x1=P.W+ring*step-S*.7, y1=P.H+ring*step-S*.7;
    for(let x=x0;x<=x1;x+=step){ add(x,y0); add(x,y1); } for(let y=y0+step;y<y1;y+=step){ add(x0,y); add(x1,y); } }
  for(let i=slots.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [slots[i],slots[j]]=[slots[j],slots[i]]; }
  slots.sort((a,b)=>Math.max(-a[0],-a[1],a[0]-P.W,a[1]-P.H)-Math.max(-b[0],-b[1],b[0]-P.W,b[1]-P.H));
  list.forEach((p,i)=>{ if(!slots[i]) return; const [x,y]=slots[i]; p.inBox=false; p.x=x+(Math.random()-.5)*S*.2; p.y=y+(Math.random()-.5)*S*.2; P.order.push(p); });
  emit('place'); emit('change'); E.fit(true); };

// ---------- save / restore ----------
function bits(f){ const u=new Uint8Array((P.pieces.length+7)>>3); P.pieces.forEach((p,i)=>{ if(f(p)) u[i>>3]|=1<<(i&7); }); let s=''; for(const b of u) s+=String.fromCharCode(b); return btoa(s); }
function unbits(b,n){ const s=atob(b||''), out=[]; for(let i=0;i<n;i++) out.push(!!(s.charCodeAt(i>>3)&(1<<(i&7)))); return out; }
E.serialize=function(){ if(!P) return null;
  if(P.big) return {v:2,scene:P.scene,cols:P.cols,rows:P.rows,seed:P.seed,rotate:P.rotate,elapsed:Math.round(P.elapsed),edgeFirst:P.edgeFirst,ghostUsed:P.ghostUsed,peeked:P.peeked,pl:P.placed,
    lk:bits(p=>p.locked),bx:bits(p=>p.inBox),ls:P.order.map(p=>[p.i,Math.round(p.x),Math.round(p.y),p.g,p.rot].map(v=>v.toString(36)).join(',')).join(';')};
  return {scene:P.scene,cols:P.cols,rows:P.rows,seed:P.seed,rotate:P.rotate,elapsed:Math.round(P.elapsed),edgeFirst:P.edgeFirst,ghostUsed:P.ghostUsed,peeked:P.peeked,
  pieces:P.pieces.map(p=>[Math.round(p.x),Math.round(p.y),(p.locked?1:0)|(p.inBox?2:0),p.g,+p.ord.toFixed(4),p.rot])}; };
E.load=function(s){ E.build({scene:s.scene,cols:s.cols,rows:s.rows,seed:s.seed,rotate:s.rotate}); P.elapsed=s.elapsed||0; P.edgeFirst=s.edgeFirst!==false; P.ghostUsed=!!s.ghostUsed; P.peeked=!!s.peeked; P.groups=new Map();
  if(s.v===2){ const n=P.pieces.length, lk=unbits(s.lk,n), bx=unbits(s.bx,n);
    P.pieces.forEach((p,i)=>{ if(lk[i]){ p.locked=true; p.inBox=false; p.g=-1; p.rot=0; p.x=p.c*P.S; p.y=p.r*P.S; lockDraw(p); P.placed++; } else { p.inBox=bx[i]; if(p.inBox) P.groups.set(i,[p]); } });
    (s.ls?s.ls.split(';'):[]).forEach(e=>{ const [i,x,y,g,r]=e.split(',').map(v=>parseInt(v,36)), p=P.pieces[i]; if(!p||p.locked) return;
      p.inBox=false; p.x=x; p.y=y; p.g=g; p.rot=P.rotate?r&3:0; if(!P.groups.has(g)) P.groups.set(g,[]); P.groups.get(g).push(p); P.order.push(p); });
    return P; }
  s.pieces.forEach(([x,y,f,g,o,rot],i)=>{ const p=P.pieces[i]; if(!p) return; p.x=x; p.y=y; p.locked=!!(f&1); p.inBox=!!(f&2); p.ord=o??Math.random(); p.rot=P.rotate?(rot||0)&3:0;
    if(p.locked){ p.g=-1; p.rot=0; p.x=p.c*P.S; p.y=p.r*P.S; lockDraw(p); P.placed++; } else { p.g=g; if(!P.groups.has(g)) P.groups.set(g,[]); P.groups.get(g).push(p); if(!p.inBox) P.order.push(p); } });
  for(const [g,pcs] of P.groups) if(pcs.some(p=>p.inBox)&&pcs.length>1){ P.groups.delete(g); pcs.forEach(p=>{ p.g=p.i; P.groups.set(p.i,[p]); }); }
  P.order.sort((a,b)=>a.g-b.g); return P; };
E.start=function(o){ return o.pieces||o.v===2?E.load(o):E.build(o); };
E.clear=()=>{ P=null; tl=null; tlKey=''; layer=null; layerKey=''; drag=null; pan=null; pinch=null; anim=null; ptrs.clear(); fx=[]; if(ctx){ ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); } };
E.tick=dt=>{ if(P&&!P.done) P.elapsed+=dt; };
})();
