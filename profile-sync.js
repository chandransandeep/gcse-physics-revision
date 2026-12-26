/* Named profile storage. The original guest data is never overwritten.
 * Profile names are identifiers, NOT authentication. No sensitive information.
 * Finished marks and revision data sync; unsubmitted answer drafts stay local. */
(()=>{
 const K=['ocr-physics-confidence-v1','ocr-physics-mastered-v1','ocr-physics-visited-v2','ocr-physics-recall-v2','ocr-physics-exams-v2','ocr-physics-milestones-v2','ocr-physics-activity-v1','ocr-physics-plan-v1','ocr-physics-course','ocr-physics-last-topic-v1','ocr-physics-resume-v2','ocr-physics-past-attempts-v1'];
 const EXTRA=['ocr-physics-past-drafts-v1','ocr-physics-reset-v1','ocr-physics-wave-import-v1','ocr-waves-mastered-v1'];
 const MAPS=K.filter(k=>!['ocr-physics-activity-v1','ocr-physics-plan-v1','ocr-physics-course','ocr-physics-resume-v2','ocr-physics-past-attempts-v1'].includes(k));
 const LISTS=['ocr-physics-activity-v1','ocr-physics-past-attempts-v1'],ACTIVE='ocr-revision-profile-active-v1',GUEST='ocr-revision-profile-guest-v1',LS=localStorage;
 const parse=(t,f)=>{try{return t===null?f:JSON.parse(t)}catch{return f}};
 const read=(k,f=null)=>{try{return parse(LS.getItem(k),f)}catch{return f}};
 const write=(k,v)=>LS.setItem(k,JSON.stringify(v));
 const plain=x=>x&&typeof x==='object'&&!Array.isArray(x), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),cleanName=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ');
 const validName=s=>/^[A-Za-z0-9][A-Za-z0-9 _-]{2,31}$/.test(s);
 let active=read(ACTIVE);if(!active||typeof active.key!=='string'||!validName(active.key)||!validName(active.name))active=null;
 const prefix=k=>'ocr-revision-profile:'+k+':',metaKey=k=>prefix(k)+'meta';
 const scoped=k=>K.includes(k)||EXTRA.includes(k), storageKey=k=>active&&scoped(k)?prefix(active.key)+k:k;
 const logicalKey=k=>active&&k?.startsWith(prefix(active.key))?k.slice(prefix(active.key).length):k;
 function snap(key){const out={};for(const k of K){const v=read(key?prefix(key)+k:k);if(v!==null)out[k]=v}return out}
 function writeState(key,state){for(const k of K){const dest=prefix(key)+k;if(own(state,k)&&state[k]!==null)write(dest,state[k]);else LS.removeItem(dest)}}
 function diff(before,after){const d={};for(const k of K){const b=own(before,k)?before[k]:null,a=own(after,k)?after[k]:null;if(!equal(b,a))d[k]={before:b,after:a}}return d}
 const ident=(k,v)=>k.includes('past-attempts')&&v&&typeof v.id==='string'?v.id:JSON.stringify(v);
 function patch(k,before,after,server){
   if(equal(before,after))return server;if(after===null)return null;
   if(MAPS.includes(k)&&plain(after)){
    const old=plain(before)?before:{},out=plain(server)?{...server}:{};
    for(const id of new Set([...Object.keys(old),...Object.keys(after)])){
     if(['__proto__','prototype','constructor'].includes(id)||equal(old[id],after[id]))continue;
     if(own(after,id))out[id]=after[id];else delete out[id];
    }return out;
   }
   if(LISTS.includes(k)&&Array.isArray(after)){
    const old=new Map((Array.isArray(before)?before:[]).map(v=>[ident(k,v),v])),next=new Map(after.map(v=>[ident(k,v),v])),out=new Map((Array.isArray(server)?server:[]).map(v=>[ident(k,v),v]));
    old.forEach((v,id)=>{if(!next.has(id))out.delete(id)});next.forEach((v,id)=>{if(!old.has(id)||!equal(old.get(id),v))out.set(id,v)});
    const a=[...out.values()];return k.includes('activity')?a.slice(-2000):a.sort((a,b)=>(b.finishedAt||0)-(a.finishedAt||0)).slice(0,150);
   }return after;
 }
 function rebase(base,local,remote){const out={...remote};for(const [k,v] of Object.entries(diff(base,local))){const x=patch(k,v.before,v.after,own(remote,k)?remote[k]:null);if(x===null)delete out[k];else out[k]=x}return out}
 function applyRemote(key){const m=read(metaKey(key),{});if(!plain(m.remote))return;const local=snap(key),merged=rebase(m.base||{},local,m.remote);writeState(key,merged);write(metaKey(key),{base:m.remote,version:m.version,lastSync:m.lastSync})}
 // Apply remote changes only between screens, so in-memory lesson state does not
 // overwrite a just-synced item or interrupt an active exam.
 if(active){try{applyRemote(active.key)}catch{}}
 let timer,flight=null,status='';const listeners=new Set();
 function setStatus(s){status=s;listeners.forEach(fn=>fn(s))}
 const hasPending=key=>Object.keys(diff(read(metaKey(key),{}).base||{},snap(key))).length>0;
 function schedule(){if(!active)return;setStatus('Changes saved locally · syncing…');clearTimeout(timer);timer=setTimeout(()=>sync().catch(()=>{}),1400)}
 window.RevisionStorage={
   getItem:k=>LS.getItem(storageKey(k)),
   setItem(k,v){const dest=storageKey(k);if(LS.getItem(dest)===String(v))return;LS.setItem(dest,v);if(active&&K.includes(k))schedule()},
   removeItem(k){const dest=storageKey(k);if(LS.getItem(dest)===null)return;LS.removeItem(dest);if(active&&K.includes(k))schedule()}
 };
 async function api(body){
   if(!window.GCSE_PROFILE_API)throw Error('Online profiles are not connected yet.');
   const passwordWork=body.action==='upgrade'||((body.action==='signup'||body.action==='enter')&&typeof body.password==='string'&&body.password.length>0);
   const payload=JSON.stringify(body),ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),passwordWork?120000:35000);
   try{
    const r=await fetch(window.GCSE_PROFILE_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:payload,redirect:'follow',credentials:'omit',signal:ctrl.signal,keepalive:body.action==='sync'&&payload.length<30000});
    if(!r.ok)throw Error('The profile service is unavailable. Try again.');
    const data=await r.json();if(!data.ok)throw Error(data.error||'Profile request failed.');return data;
   }catch(e){if(e.name==='AbortError'||e instanceof TypeError||e instanceof SyntaxError)throw Error('Could not reach Google Sheets. Your local progress is safe. Try again.');throw e}finally{clearTimeout(timeout)}
 }
 async function saveFor(name,key,sessionToken=active?.token||''){
  const m=read(metaKey(key),{}),current=snap(key),changes=diff(m.base||{},current);
  const r=await api({action:'sync',name,changes,token:sessionToken});
  // The submitted local view is the baseline; the merged cloud state is staged
  // for safe application on the next page or explicit refresh.
  const latest=read(metaKey(key),{});
  if(Number(latest.version||0)<=r.version){write(metaKey(key),{base:current,remote:r.state,version:r.version,lastSync:Date.now()})}
  return r;
 }
 async function sync(refresh=false){
  if(!active)return null;
  if(flight){await flight;if(refresh){applyRemote(active.key);location.reload()}return}
  const a=active;clearTimeout(timer);setStatus('Syncing…');
  flight=(async()=>{try{
   const r=await (navigator.locks?.request?navigator.locks.request('gcse-profile-'+a.key,()=>saveFor(a.name,a.key)):saveFor(a.name,a.key));
   setStatus(hasPending(a.key)?'Changes saved locally · syncing…':equal(snap(a.key),r.state)?'Synced ✓':'Synced ✓ · refresh to see other-device changes');
   if(refresh){applyRemote(a.key);location.reload()}
   else if(hasPending(a.key))schedule();
   return r;
  }catch(err){setStatus('Saved on this device · sync pending');throw err}finally{flight=null}})();
  return flight;
 }
 async function start(name,signup,copyGuest,password='',authMode='simple'){
  name=cleanName(name);if(!validName(name))throw Error('Use 3–32 letters, numbers, spaces, hyphens or underscores.');
  if(active)await sync(false);
  const key=name.toLowerCase();
  let r=await api(signup?{action:'signup',name,state:copyGuest?snap(null):{},authMode,password}:{action:'enter',name,password});
  if(!signup&&hasPending(key)){const login=r;const saved=await saveFor(r.name,key,r.token||'');r={...saved,token:login.token||'',authMode:login.authMode||'simple'};}
  writeState(key,r.state);write(metaKey(key),{base:r.state,version:r.version,lastSync:Date.now()});
  write(prefix(key)+'ocr-physics-wave-import-v1',true);
  if(signup&&copyGuest){const raw=LS.getItem('ocr-physics-past-drafts-v1');if(raw!==null)LS.setItem(prefix(key)+'ocr-physics-past-drafts-v1',raw)}
  write(ACTIVE,{key:r.key,name:r.name,token:r.token||'',authMode:r.authMode||'simple'});LS.removeItem(GUEST);location.href='index.html';
 }
 async function upgrade(password){
  if(!active)throw Error('Enter your existing profile first.');
  if(active.authMode==='private')throw Error('This profile is already password protected.');
  const r=await api({action:'upgrade',name:active.name,password});
  active={...active,token:r.token,authMode:'private'};write(ACTIVE,active);return r;
 }
 async function guest(){
  if(active){try{await sync(false)}catch(e){if(!confirm('Progress is saved on this device but not fully synced. Switch to guest mode anyway?'))return}}
  LS.removeItem(ACTIVE);write(GUEST,true);location.href='index.html';
 }
 function profileBar(){
  if(document.getElementById('studentProfileBar')||document.body.classList.contains('profile-page'))return;
  const root=document.createElement('div');root.id='studentProfileBar';root.className='student-profile-bar';
  const label=document.createElement('strong');label.textContent=active?'Profile: '+active.name:'Guest revision';root.append(label);
  if(active){const st=document.createElement('span');st.className='student-sync-status';st.textContent=status||'Saved on this device';listeners.add(s=>st.textContent=s);root.append(st);const syncBtn=document.createElement('button');syncBtn.type='button';syncBtn.textContent='Sync now';syncBtn.onclick=async()=>{if(!['index.html','progress.html',''].includes(location.pathname.split('/').pop())&&!confirm('Sync and refresh this screen? Any unmarked answer in a topic practice session will be lost.'))return;try{await sync(true)}catch(e){alert(e.message)}};root.append(syncBtn)}
  const link=document.createElement('a');link.href='profile.html';link.textContent=active?'Switch profile':'Create / enter profile';root.append(link);
  const hero=document.querySelector('.hero');hero?hero.after(root):document.body.prepend(root);
 }
 window.ProfileSync={active,start,upgrade,guest,sync,storageKey,logicalKey,hasGuestProgress:()=>Object.keys(snap(null)).some(k=>k!=='ocr-physics-course'),onStatus:fn=>listeners.add(fn)};
 if(active){
   window.addEventListener('online',()=>sync().catch(()=>{}));
   window.addEventListener('pagehide',()=>{if(hasPending(active.key))sync().catch(()=>{})});
   window.addEventListener('focus',()=>sync().catch(()=>{}));
   setInterval(()=>{if(!document.hidden&&hasPending(active.key))sync().catch(()=>{})},15000);
   // First request on a new page. Refresh only overview screens if newer cloud
   // information is present; lesson views keep their current place.
   document.addEventListener('DOMContentLoaded',()=>{sync().then(r=>{const page=location.pathname.split('/').pop();if(r&&['index.html','progress.html',''].includes(page)&&!hasPending(active.key)&&!equal(snap(active.key),r.state)){applyRemote(active.key);location.reload()}}).catch(()=>{})});
 }
 window.addEventListener('storage',e=>{if(e.key===ACTIVE)location.reload()});
 document.addEventListener('DOMContentLoaded',()=>{
   const page=location.pathname.split('/').pop();
   if(['index.html',''].includes(page)&&!active){
     if(new URLSearchParams(location.search).get('guest')==='1')write(GUEST,true);
     if(!read(GUEST)){location.replace('profile.html');return}
   }
   profileBar();
 });
})();
