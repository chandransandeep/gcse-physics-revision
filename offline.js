(()=>{
 const supported='serviceWorker'in navigator&&'caches'in window&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1');
 const footer=document.querySelector('footer'),guide=document.querySelector('#moduleOfflineMessage'),buttons=()=>[...document.querySelectorAll('[data-offline-module]')],badges=()=>[...document.querySelectorAll('[data-offline-status]')];
 let status,registration=null,ready=null,busy=false,unsupported=!supported,detail='',epoch=0;
 if(footer){status=document.createElement('p');status.id='offlineStatus';footer.append(status)}
 function render(){
  const available=ready===true,checking=ready===null&&!unsupported;
  badges().forEach(b=>{b.textContent=available?'✓ Offline ready':unsupported?'Offline unavailable':checking?'Checking…':'Not saved yet';b.dataset.ready=String(available)});
  buttons().forEach(b=>{b.disabled=unsupported||busy||!registration;b.textContent=busy?'Checking…':available?'Check offline':'Save offline';b.setAttribute('aria-label',(available?'Check ':'Save ')+b.dataset.offlineModule+' offline')});
  if(guide)guide.textContent=detail||(unsupported?'Offline downloads are unavailable in this browser.':available?'All modules are offline-ready on this device.':checking?'Preparing the shared revision download…':'Choose a module to save for offline use.');
  if(status)status.textContent=unsupported?'Offline setup unavailable. Use the site online.':available?(navigator.onLine?'Offline revision available on this device. Progress is saved locally.':'Offline mode · progress remains saved on this device.'):checking?'Preparing offline revision…':'Offline download incomplete. Reconnect and use Save offline on the homepage.';
 }
 window.OfflineRevision={render};render();if(!supported)return;
 let workerReady;
 function callWorker(type,module,timeout){return new Promise((resolve,reject)=>{
  const worker=navigator.serviceWorker.controller||registration?.active;if(!worker){reject(Error('Offline setup is still preparing. Try again shortly.'));return}
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(Error('Offline check timed out. Reopen the site or retry.'))},timeout);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();const r=e.data;if(r?.ok)resolve(r);else reject(Error(r?.error||'Unable to check offline download.'))};
  try{worker.postMessage({type,module},[channel.port2])}catch(e){clearTimeout(timer);channel.port1.close();reject(e)}
 })}
 async function refresh(){
  const attempt=++epoch;
  try{const r=await callWorker('OFFLINE_STATUS',null,8000);if(attempt!==epoch)return;ready=r.ready;detail='';}
  catch(e){if(attempt!==epoch)return;ready=null;detail='Offline setup is updating. Reopen the site if it does not finish.';}
  render();
 }
 async function download(module){
  if(busy)return;const attempt=++epoch;busy=true;detail='Checking and saving '+module+' for offline use…';render();
  try{const r=await callWorker('OFFLINE_DOWNLOAD',module,120000);if(attempt!==epoch)return;ready=r.ready;detail=r.ready?module+' is ready offline. All modules share the saved revision files.':'Download incomplete. Reconnect and try again.';}
  catch(e){if(attempt!==epoch)return;detail=e.message;ready=null;}
  finally{busy=false;render()}
 }
 document.addEventListener('click',e=>{const button=e.target.closest?.('[data-offline-module]');if(button&&!button.disabled)download(button.dataset.offlineModule)});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!busy)refresh()});
 navigator.serviceWorker.register('./sw.js').then(reg=>{registration=reg;render();return navigator.serviceWorker.ready}).then(reg=>{registration=reg;return refresh()}).catch(()=>{unsupported=true;detail='Offline setup unavailable. Reopen the site online.';render()});
 window.addEventListener('online',()=>{if(!busy)refresh()});window.addEventListener('offline',()=>{if(!busy)refresh()});window.addEventListener('pageshow',()=>{if(registration&&!busy)refresh()});
})();
