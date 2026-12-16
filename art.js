// The pictures: loading the photographs, drawing them at any size, and recolouring them for the
// colour-vision modes, which shift hues so neighbouring areas stay easy to tell apart.
(function(){
const A = window.Art = {};
let mode = 'standard';
A.setMode = m => { mode = m; };
A.getMode = () => mode;

function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
A.rng = rng;
const cl = v => Math.max(0, Math.min(1, v));
const HUES = {
  cvd:[[0,22],[50,42],[75,52],[100,192],[180,200],[240,222],[290,250],[330,382],[360,382]],
  tri:[[0,352],[45,345],[75,338],[100,172],[180,182],[240,198],[290,300],[330,340],[360,352]]
};
function mapHue(h,m){ for(let i=1;i<m.length;i++){ if(h<=m[i][0]){ const [x0,y0]=m[i-1],[x1,y1]=m[i]; return ((y0+(y1-y0)*(h-x0)/(x1-x0))%360+360)%360; } } return h; }
// ---------- photographs ----------
// three copies of each: thumbs/ for lists, the everyday one, and hi/ for puzzles over 300 pieces. PHOTOS is in credits.js
const P0='photos/';
A.scenes = [];
A.addPhotos = (set,list) => list.forEach(s=>{ const p=PHOTOS[s.id]||{}, f=P0+set+'/', n=(p.file||s.id)+'.jpg';
  A.scenes.push({...s,...p,lvl:1,set,kind:'photo',full:f+n,small:f+'thumbs/'+n,hi:p.hiW?f+'hi/'+n:null}); });
// the family pictures come scrambled, so they arrive as blobs: small(s) at once, full(s) when a puzzle starts (collections.js)
A.addFamily = (set,list,small,full) => { A.scenes=A.scenes.filter(s=>s.set!==set); list.forEach(s=>A.scenes.push({...s,lvl:1,set,kind:'photo',tall:s.h>s.w,hiW:s.w,hiH:s.h,hi:null,small:URL.createObjectURL(small(s)),blob:()=>full(s)})); };
// our own photo of a stop takes the place of the public one, with its own words and spot on the map, once the family password is in
A.swapIn = (o,small,full) => { const s=A.byId(o.id); if(!s) return; Object.assign(s,o,{own:true,by:'',tall:o.h>o.w,hiW:o.w,hiH:o.h,hi:null,small:URL.createObjectURL(small),blob:full});
  delete imgs[o.id]; delete smalls[o.id]; Object.keys(cache).forEach(k=>{ if(k.startsWith(o.id+'|')) delete cache[k]; }); if(hiId===o.id){ hiId=null; hiImg=null; } };
A.byId = id => A.scenes.find(s => s.id === id);
A.inSet = set => A.scenes.filter(s => s.set === set);

// the full picture loads only when a puzzle starts; the gallery uses small thumbnails
const imgs={}, smalls={}; let hiId=null, hiImg=null, fam=[];
function loadImg(src){ return new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('Could not load '+src)); i.src=src; }); }
// sharp=true loads the big copy instead; only one is kept at a time, as each takes about 40 MB once opened
A.load = (id,sharp) => { const s=A.byId(id); if(!s) return Promise.resolve();
  if(sharp&&s.hi){ if(hiId===id) return Promise.resolve(hiImg); hiId=null; hiImg=null; return loadImg(s.hi).then(i=>{ hiId=id; return hiImg=i; }); }
  if(imgs[id]) return Promise.resolve(imgs[id]); if(!s.blob) return loadImg(s.full).then(i=>s.blob?A.load(id):imgs[id]=i);
  // family pictures are all large, so only the last two stay open
  return s.blob().then(b=>{ const u=URL.createObjectURL(b); return loadImg(u).finally(()=>URL.revokeObjectURL(u)); }).then(i=>{ fam=fam.filter(k=>k!==id).concat(id); while(fam.length>2) delete imgs[fam.shift()]; return imgs[id]=i; }); };
A.loadThumb = id => { const s=A.byId(id); if(!s) return Promise.resolve(); if(smalls[id]) return Promise.resolve(smalls[id]); const f=s.small; return loadImg(f).then(i=>s.small===f?smalls[id]=i:A.loadThumb(id)); };
// fill w by h with the picture, trimming what sticks out; fx and fy (0 to 1) say which part to keep in the middle
function cover(x,img,w,h,s={}){ const k=Math.max(w/img.width,h/img.height), dw=img.width*k, dh=img.height*k, at=(f,d,a)=>Math.min(0,Math.max(a-d,a/2-(f??.5)*d)); x.drawImage(img,at(s.fx,dw,w),at(s.fy,dh,h),dw,dh); }
function h2(p,q,t){ if(t<0)t+=1; if(t>1)t-=1; return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p; }
// recolour a photo for the chosen colour-vision mode, pixel by pixel
function adapt(x,w,h){ if(mode==='standard') return; let d; try{ d=x.getImageData(0,0,w,h); }catch(_){ return; }
  const a=d.data, mono=mode==='mono', k=mono?1.35:1.18, map=HUES[mode], lut=new Float32Array(361);
  if(!mono) for(let i=0;i<=360;i++) lut[i]=mapHue(i,map);
  for(let i=0;i<a.length;i+=4){ const r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255;
    if(mono){ const v=cl(.5+(.2126*r+.7152*g+.0722*b-.5)*k)*255; a[i]=a[i+1]=a[i+2]=v; continue; }
    const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, L=cl(.5+(l-.5)*k);
    if(mx===mn){ a[i]=a[i+1]=a[i+2]=L*255; continue; }
    const dd=mx-mn, s=l>.5?dd/(2-mx-mn):dd/(mx+mn); let hh=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4;
    hh=lut[Math.round(hh*60)]/360; const q=L<.5?L*(1+s):L+s-L*s, p=2*L-q;
    a[i]=h2(p,q,hh+1/3)*255; a[i+1]=h2(p,q,hh)*255; a[i+2]=h2(p,q,hh-1/3)*255; }
  x.putImageData(d,0,0); }
// render a scene to a canvas of the given size; same seed always gives the same picture
A.render = function(id, w, h){
  const cv=document.createElement('canvas'); cv.width=Math.round(w); cv.height=Math.round(h);
  const x=cv.getContext('2d'), img=(hiId===id&&hiImg)||imgs[id]||smalls[id];
  x.fillStyle='#555'; x.fillRect(0,0,cv.width,cv.height); if(img) cover(x,img,cv.width,cv.height,A.byId(id)); adapt(x,cv.width,cv.height); return cv;
};
const cache={};
// small 4:3 picture for cards; null while a photo thumbnail is still loading. whole: keep an upright photo upright
A.thumb = function(id,whole){ const sc=A.byId(id), up=!!(whole&&sc&&sc.tall), k=id+'|'+mode+(up?'|up':''), W=up?360:480, H=up?480:360; if(!sc) return null; if(cache[k]) return cache[k];
  const t=smalls[id]||imgs[id]; if(!t) return null; const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); cover(x,t,W,H,sc); adapt(x,W,H); return cache[k]=c; };

// walnut table texture, used for the page and the play table
A.wood = function(){
  const cv=document.createElement('canvas'); cv.width=600; cv.height=600; const x=cv.getContext('2d'), r=rng(42);
  x.fillStyle='#2e1f17'; x.fillRect(0,0,600,600);
  const T=Math.PI*2/600;
  for(let i=0;i<90;i++){ const y=r()*600, a=.03+r()*.08; x.strokeStyle=r()<.5?`rgba(90,58,38,${a*2})`:`rgba(10,5,2,${a*2})`; x.lineWidth=1+r()*5;
    for(const off of [-600,0,600]){ x.beginPath(); for(let k=0;k<=600;k+=10){ const yy=y+off+Math.sin(k*T+i)*8+Math.sin(k*T*5+i*3)*2; k?x.lineTo(k,yy):x.moveTo(0,yy); } x.stroke(); } }
  x.globalAlpha=.08; x.globalCompositeOperation='overlay'; for(let i=0;i<3000;i++){ x.fillStyle=r()<.5?'#000':'#fff'; x.fillRect(r()*600,r()*600,r()*8,1); }
  return cv;
};
})();
