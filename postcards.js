// Postcards: finishing a stop lifts the board off the table and turns it over.
// On the back: the picture, a small map with the stop's pin, and a few facts about the place (from stops.js).
// A finished stop can show its postcard again from its picker.

const svgLive='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10" stroke-dasharray="1.4 2.1"/></svg>';
// Live Photos: some of our own photos came with a few seconds of video. Touch and hold the picture to see it move, as on an iPhone.
// Puts the video over the picture's canvas, unseen until it plays. button: also add a button that plays it, for a mouse or a keyboard.
function liven(canvas,s,button){
  const box=document.createElement('span'), v=document.createElement('video'); box.className='live'; canvas.replaceWith(box); box.append(canvas,v);
  v.muted=v.defaultMuted=v.playsInline=v.disablePictureInPicture=v.disableRemotePlayback=true; v.preload='auto'; v.tabIndex=-1; v.setAttribute('aria-hidden','true');
  let run=0, over=null, timer=0, held=false, x=0, y=0;
  const ready=()=>Family.film(s.id).then(u=>{ if(u&&v.src!==u) v.src=u; return !!u; }).catch(()=>false);
  const stop=()=>{ const me=++run; box.classList.remove('on'); if(over) over(); setTimeout(()=>{ if(me===run) v.pause(); },320); };
  const start=async()=>{ const me=++run; if(over) over(); if(!await ready()) return false; if(me!==run) return true;
    try{ v.currentTime=0; await v.play(); }catch(_){ return me!==run; } if(me!==run) return true;
    box.classList.add('on'); await new Promise(r=>{ over=v.onended=r; setTimeout(r,(v.duration||3)*1000+1500); }); over=null; if(me===run) stop(); return true; };
  box.addEventListener('pointerdown',e=>{ held=false; clearTimeout(timer); if(e.button||e.target.closest('.livebtn')||box.classList.contains('on')) return; x=e.clientX; y=e.clientY; timer=setTimeout(()=>{ held=true; buzz(8); start(); },240); });
  box.addEventListener('pointermove',e=>{ if(!held&&Math.hypot(e.clientX-x,e.clientY-y)>10) clearTimeout(timer); });
  ['pointerup','pointercancel','pointerleave'].forEach(t=>box.addEventListener(t,()=>{ clearTimeout(timer); if(held) stop(); }));
  box.addEventListener('click',e=>{ if(held){ held=false; e.preventDefault(); e.stopPropagation(); } },true); // letting go after a hold is not a tap
  box.addEventListener('contextmenu',e=>e.preventDefault());
  if(button){ const b=document.createElement('button'); b.className='livebtn'; b.innerHTML=svgLive+'Live'; b.setAttribute('aria-label','Play the moving photo'); b.onclick=async()=>{ if(!await start()) offlineToast(); }; box.append(b); }
  ready(); return {ready,start,stop};
}

// show the postcard for journey stop s.
// opt.img: the picture (image or canvas). opt.from: the board's rectangle on screen {x,y,w,h}, frame included, to lift it from.
// opt.frame: the board's wooden frame as a share of the picture's width. opt.go: the main button's words. opt.done: called after it closes.
function showPostcard(s,opt={}){
  const col=colOf(s), st=listOf(col), i=st.indexOf(s), e=col.legs[legOfStops(st,col.legs)[i]], where=!s.place?'':col.family||s.place.includes(s.country)||s.country==='Maldives'?s.place:s.place+', '+s.country, tall=opt.img.height>opt.img.width;
  const rm=document.documentElement.classList.contains('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img=opt.img, back=document.activeElement, moves=Family.hasFilm(s.id);
  const ov=document.createElement('div'); ov.className='pc'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Postcard from '+s.name);
  ov.innerHTML=`<div class="pc-card" id="pcCard">
    <button class="pc-front" id="pcFront" aria-label="Turn the postcard over"><canvas id="pcF"></canvas><span class="pc-hint" hidden>Tap to turn over${moves?', hold to see it move':''}</span></button>
    <div class="pc-back" id="pcBack" hidden>
      <div class="pc-top">
        <div><p class="pc-kick">${col.family?'Picture':'Stop'} ${i+1} of ${st.length} · ${esc(col.family?col.name:e.name)}</p><h2>${esc(s.name)}</h2><p class="pc-by">${col.family?esc(s.when||s.about):s.own?'Our own photo'+(s.when?', '+esc(s.when):''):'Photograph by '+esc(s.by)}</p></div>
        <div class="pc-stamp" aria-hidden="true" style="--c:${e.c}">${pinIcon(e,30)}<span>${esc(s.country||'Family')}</span></div>
      </div>
      <div class="pc-body${where?'':' nomap'}">
        <div class="pc-photo${tall?' tall':''}"><canvas id="pcB" role="img" aria-label="${esc(s.name)}"></canvas>${moves?'<p class="pc-live">Touch and hold to see it move</p>':''}</div>
        ${where?`<div class="pc-where"><canvas id="pcL" role="img" aria-label="Map with ${esc(s.name)} marked"></canvas><p><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="${e.c}"/></svg>${esc(where)}</p></div>`:''}
        <div class="pc-text"><ul>${s.facts.map(f=>`<li style="--c:${e.c}">${esc(f)}</li>`).join('')}</ul></div>
      </div>
      <div class="pc-btns"><button class="go alt" id="pcTurn">Turn over</button><button class="go" id="pcGo">${esc(opt.go||'Continue')}</button></div>
    </div></div>`;
  document.body.appendChild(ov);
  const card=ov.querySelector('#pcCard'), front=ov.querySelector('#pcFront'), backEl=ov.querySelector('#pcBack'), hint=ov.querySelector('.pc-hint');
  // the front: the finished picture in the board's wooden frame, as large as the screen allows
  const vw=innerWidth, vh=innerHeight, a=img.width/img.height, fw=Math.round(Math.min(vw-52,(vh-70)*a,900)), fh=Math.round(fw/a), fr=Math.round(Math.max(5,Math.min(16,fw*(opt.frame||.02))));
  const dpr=Math.min(2,devicePixelRatio||1), F=ov.querySelector('#pcF'); F.width=fw*dpr; F.height=fh*dpr; F.style.width=fw+'px'; F.style.height=fh+'px'; F.getContext('2d').drawImage(img,0,0,F.width,F.height);
  front.style.padding=fr+'px';
  let showingBack=false, busy=false, skip=null;
  const film=moves&&liven(ov.querySelector('#pcF'),s), small=moves&&liven(ov.querySelector('#pcB'),s,true);
  const drawBack=()=>{ const B=ov.querySelector('#pcB'), w=B.clientWidth||300, h=Math.round(w/a); B.style.height=h+'px'; B.width=w*dpr; B.height=h*dpr; B.getContext('2d').drawImage(img,0,0,B.width,B.height); if(where) drawLocator(ov.querySelector('#pcL'),s,e); };
  const side=b=>{ showingBack=b; front.hidden=b; backEl.hidden=!b; if(b){ drawBack(); hint.hidden=true; } else hint.hidden=false; };
  const anim=(kf,ms,ease)=>{ const an=card.animate(kf,{duration:ms,easing:ease,fill:'forwards'}); return an.finished.then(()=>{ card.style.transform=kf[kf.length-1].transform; an.cancel(); }); };
  const PS='perspective(1600px) ';
  const flip=async()=>{ if(busy) return; busy=true; if(moves){ film.stop(); small.stop(); }
    if(rm){ side(!showingBack); } else {
      Snd.flip(); await anim([{transform:PS+'rotateY(0deg)'},{transform:PS+'rotateY(90deg) scale(1.03)'}],260,'cubic-bezier(.5,0,1,.6)');
      side(!showingBack); await anim([{transform:PS+'rotateY(-90deg) scale(1.03)'},{transform:PS+'rotateY(0deg)'}],420,'cubic-bezier(.15,.75,.3,1.15)'); Snd.tock(150,.22); }
    busy=false; if(showingBack) backEl.scrollTop=0; (showingBack?ov.querySelector('#pcGo'):front).focus({preventScroll:true}); };
  const close=()=>{ if(busy) return; busy=true; removeEventListener('keydown',keys,true); ov.classList.remove('on');
    const fin=()=>{ ov.remove(); if(opt.done) opt.done(); else if(back&&back.focus) back.focus(); }; rm?fin():setTimeout(fin,260); card.animate([{opacity:1},{opacity:0,transform:'translateY(20px)'}],{duration:rm?0:240,fill:'forwards'}); };
  const keys=ev=>{ if(ev.key==='Escape'){ ev.preventDefault(); ev.stopPropagation(); skip?skip():close(); }
    else if(ev.key==='Tab'){ const f=[...ov.querySelectorAll('button')].filter(b=>!b.closest('[hidden]')); const k=f.indexOf(document.activeElement); ev.preventDefault(); f[(k+(ev.shiftKey?f.length-1:1))%f.length].focus(); } };
  addEventListener('keydown',keys,true);
  front.onclick=()=>skip?skip():flip(); ov.querySelector('#pcTurn').onclick=flip; ov.querySelector('#pcGo').onclick=close;
  // lift the board off the table, then turn it over
  requestAnimationFrame(()=>{ ov.classList.add('on');
    (async()=>{ busy=true;
      if(rm){ await new Promise(r=>setTimeout(r,250)); }
      else { const r=card.getBoundingClientRect(), b=opt.from;
        const start=b?`translate(${b.x+b.w/2-(r.left+r.width/2)}px,${b.y+b.h/2-(r.top+r.height/2)}px) scale(${b.w/r.width},${b.h/r.height})`:'translateY(30px) scale(.9)';
        await anim([{transform:PS+start},{transform:PS+'translate(0,0) scale(1.04)',offset:.8},{transform:PS+'translate(0,0) scale(1)'}],b?750:380,'cubic-bezier(.3,.7,.2,1)');
        await new Promise(r=>setTimeout(r,b?380:150));
        // a Live Photo comes to life once before the board turns over. A tap moves on, and so does a video that is slow to arrive
        if(moves&&b&&await Promise.race([film.ready(),new Promise(r=>setTimeout(r,2500))])){ await Promise.race([film.start(),new Promise(r=>{ skip=r; })]); skip=null; film.stop(); await new Promise(r=>setTimeout(r,350)); } }
      busy=false; await flip(); })(); });
}
