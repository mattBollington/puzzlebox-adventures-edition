// The collections on the home screen. Around the world is open from the start. The four family ones open at a level,
// and need the family password once on each device, because this website is public and their photos are not.
const COLS=[
  {id:'world',name:'Around the world',lvl:1,one:'stop',many:'stops',legs:LEGS,names:ALLNAMES,note:'From a small town in Poland to the dragons of Komodo and on to one last island. Finish each stop, at any size, to open the next one.',foot:'Bon voyage · Szerokiej drogi · Buon viaggio · Selamat jalan'},
  {id:'momma',name:'Yo Momma',lvl:3,c:'#a82f63',shape:'heart'},
  {id:'bruv',name:'Bruv',lvl:5,c:'#1b7390',shape:'hex'},
  {id:'edyster',name:'Edyster In Law',lvl:8,c:'#7a3fc4',shape:'star'},
  {id:'beauty',name:'Beauty and the Beast',lvl:11,c:'#b3261e',shape:'diamond'}];
COLS.slice(1).forEach(c=>Object.assign(c,{family:true,one:'picture',many:'pictures',n:FAMILY.sets[c.id].n,legs:null,foot:'Made with love'}));
const colById=id=>COLS.find(c=>c.id===id), colOf=s=>colById(s.set), listOf=c=>Art.inSet(c.id);
let curCol=COLS[0]; // the collection on the journey screen

// the family photos: opening them with the password, and keeping them on this device
const Family=(()=>{
  const SAVED='puzzlebox-adventures-family', STORE='pbadventures-family', DIR='photos/family/', S=window.crypto&&crypto.subtle, enc=new TextEncoder();
  const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)), to64=u=>btoa(String.fromCharCode(...u));
  const unseal=async(key,u,name)=>new Uint8Array(await S.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode(name)},key,u.subarray(12)));
  let key=null, names=null, opening=null, films={}; const reels={};
  // files are kept, still scrambled, in a store of their own, so they work offline and survive updates of the game
  const bytes=async name=>{ const url=new URL(DIR+name,location.href).href, box=window.caches?await caches.open(STORE).catch(()=>null):null;
    let r=box&&await box.match(url); if(!r){ r=await fetch(url); if(!r.ok) throw new Error('Could not load '+name); if(box) await box.put(url,r.clone()).catch(()=>{}); }
    return new Uint8Array(await r.arrayBuffer()); };
  const picture=async name=>{ const u=await bytes(name); return new Blob([await unseal(key,u,name)],{type:'image/webp'}); };
  // the game's web address has changed before: bring pictures saved under an old one along, so they are not downloaded twice
  async function adopt(){ if(!window.caches) return; const b=await caches.open(STORE), dir=new URL(DIR,location.href).href;
    for(const q of await b.keys()){ if(q.url.startsWith(dir)) continue; const r=await b.match(q), to=dir+q.url.split('/').pop(); if(r&&!await b.match(to)) await b.put(to,r); await b.delete(q); } }
  async function load(raw){ await adopt().catch(()=>{}); const k=await S.importKey('raw',raw,'AES-GCM',false,['decrypt']), keep=new Set();
    const unpack=async(id,f)=>{ const u=await unseal(k,await bytes(f.pack),f.pack), n=new DataView(u.buffer,u.byteOffset).getUint32(0,true); keep.add(f.pack); return [id,JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),u.subarray(4+n)]; };
    // the list of moving photos is an extra: without it the photos still open
    const [live,[,own,ownThumbs],...packs]=await Promise.all([FAMILY.live?unpack('live',FAMILY.live).catch(()=>null):null,unpack('world',FAMILY.world),...Object.entries(FAMILY.sets).map(([id,f])=>unpack(id,f))]);
    key=k; packs.forEach(([id,d,thumbs])=>{ const c=colById(id); c.legs=d.legs; c.cover=d.cover; d.stops.forEach(s=>keep.add(s.file));
      Art.addFamily(id,d.stops,s=>new Blob([thumbs.subarray(s.t[0],s.t[0]+s.t[1])],{type:'image/webp'}),s=>picture(s.file)); });
    // our own photos of the stops on Around the world
    own.stops.forEach(({file,t,...o})=>{ keep.add(file); Art.swapIn(o,new Blob([ownThumbs.subarray(t[0],t[0]+t[1])],{type:'image/webp'}),()=>picture(file)); });
    films=live?live[1]:{}; Object.values(films).forEach(f=>keep.add(f.file));
    names=keep; if(live||!FAMILY.live) tidy(); }
  // drop saved copies of pictures that are no longer in the game
  const tidy=()=>window.caches&&caches.open(STORE).then(async b=>{ for(const q of await b.keys()) if(!names.has(q.url.split('/').pop())) b.delete(q); }).catch(()=>{});
  // the few seconds of video that came with a Live Photo, as an address a <video> can play. Nothing if the picture has none
  const film=async id=>{ const f=key&&films[id]; if(!f) return null;
    return reels[id]=reels[id]||bytes(f.file).then(async u=>URL.createObjectURL(new Blob([await unseal(key,u,f.file)],{type:'video/mp4'}))).catch(e=>{ delete reels[id]; throw e; }); };
  const saved=()=>{ try{ return localStorage.getItem(SAVED); }catch(_){ return null; } };
  return {
    film, hasFilm:id=>!!(key&&films[id]),
    get ready(){ return !!key; }, get known(){ return !!saved(); },
    // true: opened. false: wrong password. An error means the pictures could not be fetched
    async open(words){ if(!S) throw new Error('no crypto'); words=words.toLowerCase().replace(/[^a-z]+/g,' ').trim(); if(!words) return false; let raw;
      const base=await S.importKey('raw',enc.encode(words),'PBKDF2',false,['deriveKey']), k=await S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(FAMILY.salt),iterations:FAMILY.rounds},base,{name:'AES-GCM',length:256},false,['decrypt']);
      try{ raw=await unseal(k,un64(FAMILY.key),'key'); }catch(_){ return false; }
      await load(raw); try{ localStorage.setItem(SAVED,to64(raw)); }catch(_){} return true; },
    // on later visits the device remembers, so nobody has to type it again
    resume(){ return opening=opening||(async()=>{ const s=saved(); if(!s||!S) return false; try{ await load(un64(s)); return true; }catch(e){ if(e&&e.name==='OperationError') try{ localStorage.removeItem(SAVED); }catch(_){} return false; } })().finally(()=>{ opening=null; }); },
    // give photos that are just being opened a moment, so a puzzle starts with the right picture
    settled(){ return opening?Promise.race([opening,new Promise(r=>setTimeout(r,4000))]):Promise.resolve(); },
    async forget(){ try{ localStorage.removeItem(SAVED); }catch(_){} if(window.caches) await caches.delete(STORE).catch(()=>{}); }
  };
})();
