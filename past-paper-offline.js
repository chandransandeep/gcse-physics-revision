/* Personal, device-only OCR PDF copies. Never fetch via a proxy or publish the PDF files. */
(()=>{
 const CACHE='gcse-ocr-local-pdfs-v1',MAX=35*1024*1024,root=new URL('./',location.href),P=window.PHYSICS_PAST_PAPERS||[];
 const byId=new Map(P.map(p=>[p.id,p])),saved=new Map(),dialog=document.querySelector('#paperOfflineDialog'),summary=document.querySelector('#paperOfflineSummary'),docsPanel=document.querySelector('#paperOfflineDocs'),tryButton=document.querySelector('#paperOfflineTry'),multi=document.querySelector('#paperOfflineMulti');
 let active=null,ready=false,busy=false,feedback='',enabled=!!window.caches&&'serviceWorker'in navigator;
 const docList=p=>[{label:'Question paper',url:p.question},{label:'Mark scheme',url:p.mark},...p.extras.map(x=>({label:x.label,url:x.url}))];
 const filename=u=>new URL(u).pathname.split('/').pop();
 const fileKey=u=>new URL('__offline_papers__/'+filename(u),root).href;
 const allowed=new Set(P.flatMap(p=>docList(p).map(x=>x.url)));
 const valid=u=>allowed.has(u)&&/^https:\/\/www\.ocr\.org\.uk\/Images\/[0-9]+-[a-zA-Z0-9._-]+\.pdf$/.test(u);
 function url(u){return saved.has(fileKey(u))?fileKey(u):u}
 function status(p){const docs=docList(p);return {count:docs.filter(d=>saved.has(fileKey(d.url))).length,total:docs.length}}
 function renderCards(){
  document.querySelectorAll('[data-paper-offline-status]').forEach(el=>{const p=byId.get(el.dataset.paperOfflineStatus);if(!p)return;const s=status(p),all=ready&&s.count===s.total;el.dataset.ready=String(all);el.textContent=!enabled?'Offline storage unavailable':!ready?'Checking PDFs…':all?'✓ Offline ready':s.count+'/'+s.total+' PDFs saved';const button=el.parentElement.querySelector('[data-offline-paper]');if(button){button.disabled=!enabled;button.textContent=all?'Manage offline':'Save offline'}})
  document.querySelectorAll('[data-paper-url]').forEach(a=>{if(valid(a.dataset.paperUrl))a.href=url(a.dataset.paperUrl)});
  // In-session question links may include a page fragment. Keep it when switching to local copies.
  for(const a of document.querySelectorAll('#currentQuestion a[href],#paperResult a[href]')){
   const original=a.dataset.paperOriginal||a.href.split('#')[0];
   if(!valid(original))continue;
   a.dataset.paperOriginal=original;a.href=url(original)+(a.hash||'')
  }
 }
 function refresh(){
  if(!enabled){ready=true;renderCards();return Promise.resolve()}
  return caches.open(CACHE).then(async c=>{
   const entries=await c.keys(),next=new Map();for(const req of entries){if(!req.url.startsWith(new URL('__offline_papers__/',root).href))continue;const r=await c.match(req);if(r?.ok&&r.headers.get('Content-Type')==='application/pdf')next.set(req.url,Number(r.headers.get('Content-Length'))||0)}
   saved.clear();next.forEach((v,k)=>saved.set(k,v));ready=true;renderCards();window.dispatchEvent(new Event('paper-offline-change'))
  }).catch(()=>{enabled=false;ready=true;renderCards()});
 }
 const fmt=n=>n>=1024*1024?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
 function node(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 function button(text,fn,cls='pp-link'){const b=node('button',text,cls);b.type='button';b.disabled=busy;b.onclick=fn;return b}
 function link(text,href){const a=node('a',text,'pp-link');a.href=href;a.target='_blank';a.rel='noopener';return a}
 function renderDialog(){
  if(!active||!dialog.open)return;
  const docs=docList(active),s=status(active);document.querySelector('#paperOfflineTitle').textContent=active.year+' Paper '+active.paper+' · Offline PDFs';
  summary.textContent=(s.count===s.total?'✓ Offline ready':s.count+'/'+s.total+' PDFs saved')+(feedback?' · '+feedback:'');
  tryButton.hidden=s.count===s.total;tryButton.disabled=busy||!navigator.onLine;multi.disabled=busy;document.querySelector('#paperOfflineClose').disabled=busy;
  docsPanel.replaceChildren();
  for(const d of docs){
   const key=fileKey(d.url),have=saved.has(key),row=node('div','','pp-offline-doc'),top=node('strong',d.label+(have?' · ✓ Saved ('+fmt(saved.get(key))+')':' · Not saved')),fn=node('small',filename(d.url)),actions=node('div','','pp-actions');
   row.append(top,fn);
   if(have){actions.append(link('Open saved PDF',key),button('Remove copy',async()=>{if(!confirm('Remove this local PDF? Other papers may use the same sheet. Revision progress will be kept.'))return;await operation(async()=>{const c=await caches.open(CACHE);await c.delete(key);feedback='Removed local copy.'})}))}
   else {
    actions.append(link('Open official PDF ↗',d.url));
    const label=node('label','Add saved PDF','pp-link pp-file-label'),input=node('input');input.type='file';input.accept='.pdf,application/pdf';input.disabled=busy;input.setAttribute('aria-label','Add '+d.label+' PDF');input.onchange=()=>{const file=input.files[0];if(file)operation(async()=>{await storeFile(d.url,file);feedback=d.label+' saved.'})};label.append(input);actions.append(label);
   }
   row.append(actions);docsPanel.append(row);
  }
 }
 async function storeBlob(u,blob){
  if(!valid(u)||!blob.size||blob.size>MAX)throw Error('Unsupported PDF or file exceeds 35 MB.');
  const sig=await blob.slice(0,5).text(),end=await blob.slice(Math.max(0,blob.size-4096)).text();
  if(sig!=='%PDF-'||!end.includes('%%EOF'))throw Error('That file is not a complete PDF.');
  const c=await caches.open(CACHE);
  await c.put(fileKey(u),new Response(blob,{headers:{'Content-Type':'application/pdf','Content-Length':String(blob.size),'Content-Disposition':'inline; filename="'+filename(u)+'"','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=0'}}));
 }
 async function storeFile(u,file){
  // Match OCR's numeric document reference; common browser duplicate suffixes are okay.
  const id=filename(u).split('-')[0];if(!file.name.toLowerCase().endsWith('.pdf')||!file.name.startsWith(id+'-'))throw Error('Choose the original OCR file starting '+id+'-.');
  await storeBlob(u,file);
 }
 async function operation(fn){
  if(busy)return;busy=true;feedback='Working…';renderDialog();
  try{await fn()}catch(e){feedback=e.message||'Unable to save PDF.'}
  finally{await refresh();busy=false;renderDialog()}
 }
 async function direct(){
  if(!active||!navigator.onLine)return;
  await operation(async()=>{
   let n=0;
   for(const d of docList(active)){
    if(saved.has(fileKey(d.url)))continue;
    try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
     let r;try{r=await fetch(d.url,{mode:'cors',credentials:'omit',signal:controller.signal});if(!r.ok)throw Error('PDF unavailable');await storeBlob(d.url,await r.blob())}finally{clearTimeout(timer)}
     n++;
    }catch(e){feedback=(n?n+' downloaded. ':'')+'OCR does not allow this direct download or is unavailable. Open the official PDF, save it, then add the saved file.';return}
   }
   feedback=n?n+' PDFs saved.':'All PDFs were already saved.';
  })
 }
 tryButton.onclick=direct;
 multi.onchange=()=>{const files=Array.from(multi.files);multi.value='';if(!files.length)return;operation(async()=>{
  let added=0,skipped=0;
  for(const file of files){const d=docList(active).find(x=>file.name.startsWith(filename(x.url).split('-')[0]+'-'));if(!d){skipped++;continue}try{await storeFile(d.url,file);added++}catch{skipped++}}
  feedback=added+' PDF'+(added===1?'':'s')+' added'+(skipped?'; '+skipped+' unmatched or invalid. Keep the original OCR filenames.':'.');
 })};
 document.querySelector('#paperOfflineClose').onclick=()=>{if(!busy)dialog.close()};dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 function open(p){if(!p||!enabled)return;active=p;feedback='';dialog.showModal();renderDialog();refresh().then(renderDialog)}
 window.addEventListener('online',renderDialog);window.addEventListener('offline',renderDialog);
 window.addEventListener('focus',()=>refresh().then(renderDialog));
 window.PaperOffline={url,open,refresh,renderCards};
 refresh();
})();
