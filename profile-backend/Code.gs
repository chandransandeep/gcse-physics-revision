/** GCSE Physics profile backend. Supports username-only and password-protected profiles.
 * Revision data stays in the private spreadsheet; password verifiers and the pepper stay in Script Properties.
 * Run setup once as the project owner after updating this code, then deploy a new web-app version.
 */
const KEYS = [
 'ocr-physics-confidence-v1','ocr-physics-mastered-v1','ocr-physics-visited-v2',
 'ocr-physics-recall-v2','ocr-physics-exams-v2','ocr-physics-milestones-v2',
 'ocr-physics-activity-v1','ocr-physics-plan-v1','ocr-physics-course',
 'ocr-physics-last-topic-v1','ocr-physics-resume-v2','ocr-physics-past-attempts-v1'
];
const MAPS = KEYS.filter(k=>!['ocr-physics-activity-v1','ocr-physics-plan-v1','ocr-physics-course','ocr-physics-resume-v2','ocr-physics-past-attempts-v1'].includes(k));
const ARRAY_KEYS = ['ocr-physics-activity-v1','ocr-physics-past-attempts-v1'];
const FIELD_COUNT=25, CHUNK=38000, MAX_PROFILES=300;
function setup(){
 const props=PropertiesService.getScriptProperties();
 if(!props.getProperty('AUTH_PEPPER'))props.setProperty('AUTH_PEPPER',Utilities.getUuid()+Utilities.getUuid());
 if(props.getProperty('DB_ID')) return;
 const book=SpreadsheetApp.create('GCSE Physics Revision — Student Profiles');
 const sheet=book.getSheets()[0]; sheet.setName('Profiles');
 sheet.getRange(1,1,1,FIELD_COUNT).setValues([['Profile key','Profile name','Created','Updated','Version','Flashcards mastered','Topic questions attempted','Past paper attempts',...Array.from({length:FIELD_COUNT-8},(_,i)=>'State '+(i+1))]]);
 sheet.setFrozenRows(1);sheet.getRange(1,1,1,FIELD_COUNT).setFontWeight('bold').setBackground('#10273f').setFontColor('#ffffff');sheet.setColumnWidths(1,8,150);
 props.setProperty('DB_ID',book.getId()); if(!props.getProperty('AUTH_PEPPER'))props.setProperty('AUTH_PEPPER',Utilities.getUuid()+Utilities.getUuid()); console.log('Private spreadsheet created: '+book.getUrl());
}
function json(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){
 const result={ok:false,service:'GCSE Physics profile service',version:2,databaseReady:false};
 try{
  const id=PropertiesService.getScriptProperties().getProperty('DB_ID');
  if(id && SpreadsheetApp.openById(id).getSheetByName('Profiles')){
   result.ok=true;result.databaseReady=true;
  }
 }catch(err){console.error('Profile health check failed.');}
 return json(result);
}
function ensureAuthPepper(){
 const props=PropertiesService.getScriptProperties();
 if(!props.getProperty('AUTH_PEPPER'))props.setProperty('AUTH_PEPPER',Utilities.getUuid()+Utilities.getUuid());
}
function authKey(key){return 'AUTH_'+key}
function authRecord(key){const raw=PropertiesService.getScriptProperties().getProperty(authKey(key));return raw?JSON.parse(raw):{mode:'simple'}}
function validPassword(p){return typeof p==='string'&&p.length>=10&&p.length<=128}
function passwordHash(password,salt){
 const pepper=PropertiesService.getScriptProperties().getProperty('AUTH_PEPPER');
 const key=Utilities.newBlob(password+'|'+pepper).getBytes();
 const msg=Utilities.newBlob(salt+'\x00\x00\x00\x01').getBytes();
 let u=Utilities.computeHmacSha256Signature(msg,key),out=u.map(x=>x);
 for(let i=1;i<60000;i++){
  u=Utilities.computeHmacSha256Signature(u,key);
  for(let j=0;j<out.length;j++)out[j]^=u[j];
 }
 return out.map(b=>(b<0?b+256:b).toString(16).padStart(2,'0')).join('');
}
function constantTimeEqual(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
function issueSession(key){
 const token=Utilities.getUuid()+Utilities.getUuid();
 CacheService.getScriptCache().put('SESSION_'+token,key,21600);
 return token;
}
function requireSession(req,key,auth){
 if(auth.mode!=='private')return true;
 const token=typeof req.token==='string'?req.token:'';
 return !!token&&CacheService.getScriptCache().get('SESSION_'+token)===key;
}
function checkLoginLimit(key){
 const cache=CacheService.getScriptCache(),k='LOGIN_FAIL_'+key,n=Number(cache.get(k)||0);
 if(n>=8)throw Error('Too many attempts. Try again in 15 minutes.');
 return {cache,k,n};
}
function cleanName(name){
 if(typeof name!=='string')throw Error('Enter a profile name.');
 const label=name.normalize('NFKC').trim().replace(/\s+/g,' ');
 if(!/^[A-Za-z0-9][A-Za-z0-9 _-]{2,31}$/.test(label))throw Error('Use 3–32 letters, numbers, spaces, hyphens or underscores.');
 return {label,key:label.toLowerCase()};
}
function plain(v){return v&&typeof v==='object'&&!Array.isArray(v)}
function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function equal(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function safeKey(k){return k!=='__proto__'&&k!=='prototype'&&k!=='constructor'&&k.length<=160}
function cleanValue(k,v){
 if(v===null)return null;
 if(k==='ocr-physics-course'){if(!['all','higher','foundation'].includes(v))throw Error('Invalid course.');return v}
 if(ARRAY_KEYS.includes(k)){
  if(!Array.isArray(v)||v.length>(k.includes('activity')?2000:150))throw Error('Invalid progress list.');
  return v;
 }
 if(!plain(v))throw Error('Invalid progress data.');
 if(Object.keys(v).length>2500||Object.keys(v).some(x=>!safeKey(x)))throw Error('Invalid progress fields.');
 return v;
}
function cleanState(s){
 if(!plain(s))throw Error('Invalid progress data.');
 const out={};KEYS.forEach(k=>{if(own(s,k)&&s[k]!==null)out[k]=cleanValue(k,s[k])});
 if(JSON.stringify(out).length>800000)throw Error('Progress is too large. Export a backup.');
 return out;
}
function count(v){return plain(v)?Object.keys(v).length:0}
function encode(s){
 const v=Utilities.base64EncodeWebSafe(Utilities.gzip(Utilities.newBlob(JSON.stringify(s),'application/json')).getBytes());
 if(v.length>CHUNK*(FIELD_COUNT-8))throw Error('Profile data is too large.');const a=[];
 for(let i=0;i<FIELD_COUNT-8;i++)a.push(v.slice(i*CHUNK,(i+1)*CHUNK));return a;
}
function decode(row){
 const v=row.slice(8).join('');if(!v)return {};
 return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64DecodeWebSafe(v),'application/gzip')).getDataAsString());
}
function ident(k,v){return k.includes('past-attempts')&&v&&typeof v.id==='string'?v.id:JSON.stringify(v)}
function patchValue(k,before,after,server){
 if(equal(before,after))return server;
 if(after===null)return null; // Explicit reset of a whole category.
 if(MAPS.includes(k)&&plain(after)){
  const old=plain(before)?before:{},out=plain(server)?Object.assign({},server):{};
  new Set([...Object.keys(old),...Object.keys(after)]).forEach(id=>{
    if(!safeKey(id))return;if(equal(old[id],after[id]))return;
    if(own(after,id))out[id]=after[id];else delete out[id];
  });return out;
 }
 if(ARRAY_KEYS.includes(k)&&Array.isArray(after)){
  const old=new Map((Array.isArray(before)?before:[]).map(v=>[ident(k,v),v]));
  const next=new Map(after.map(v=>[ident(k,v),v]));
  const out=new Map((Array.isArray(server)?server:[]).map(v=>[ident(k,v),v]));
  old.forEach((v,id)=>{if(!next.has(id))out.delete(id)});next.forEach((v,id)=>{if(!old.has(id)||!equal(old.get(id),v))out.set(id,v)});
  const a=[...out.values()];return k.includes('activity')?a.slice(-2000):a.sort((x,y)=>(y.finishedAt||0)-(x.finishedAt||0)).slice(0,150);
 }
 return after;
}
function doPost(e){
 try{
  const raw=e&&e.postData&&e.postData.contents||'';if(raw.length>1800000)return json({ok:false,error:'Progress request is too large.'});
  const req=JSON.parse(raw),action=req.action;ensureAuthPepper();if(!['signup','enter','sync','upgrade'].includes(action))return json({ok:false,error:'Unknown request.'});
  const name=cleanName(req.name),props=PropertiesService.getScriptProperties(),id=props.getProperty('DB_ID');if(!id)return json({ok:false,error:'Profile service has not been set up.'});
  const auth=authRecord(name.key);
   if(action==='signup'&&req.authMode==='private'&&!validPassword(req.password))return json({ok:false,error:'Use a password or passphrase of at least 10 characters.'});
   let sessionToken='';
   if(action==='enter'&&auth.mode==='private'){
    const limit=checkLoginLimit(name.key);
    if(!validPassword(req.password)||!constantTimeEqual(passwordHash(req.password,auth.salt),auth.hash)){limit.cache.put(limit.k,String(limit.n+1),900);return json({ok:false,error:'Incorrect username or password.',code:'AUTH_FAILED'});}
    limit.cache.remove(limit.k);sessionToken=issueSession(name.key);
   }
   if(action==='enter'&&auth.mode==='simple'&&req.password)return json({ok:false,error:'This is a username-only profile.'});
   const lock=LockService.getScriptLock();if(!lock.tryLock(10000))return json({ok:false,error:'Profile service is busy. Try again.'});
  try{
   const sheet=SpreadsheetApp.openById(id).getSheetByName('Profiles'),lockedAuth=authRecord(name.key),last=sheet.getLastRow();
   const names=last>1?sheet.getRange(2,1,last-1,1).getValues().flat():[],idx=names.indexOf(name.key),rowNum=idx+2;
   if(action==='signup'){
    if(idx>=0)return json({ok:false,error:'That profile name already exists. Choose another name or use Enter profile.',code:'DUPLICATE'});
    if(names.length>=MAX_PROFILES)return json({ok:false,error:'Profile limit reached. Contact the site owner.'});
    const state=cleanState(req.state||{}),now=new Date().toISOString(),version=1;
    sheet.getRange(last+1,1,1,FIELD_COUNT).setValues([[name.key,name.label,now,now,version,count(state['ocr-physics-mastered-v1']),count(state['ocr-physics-exams-v2']),(state['ocr-physics-past-attempts-v1']||[]).length,...encode(state)]]);
    let token='';
    if(req.authMode==='private'){const salt=Utilities.getUuid()+Utilities.getUuid();PropertiesService.getScriptProperties().setProperty(authKey(name.key),JSON.stringify({mode:'private',salt,hash:passwordHash(req.password,salt)}));token=issueSession(name.key);}
    else PropertiesService.getScriptProperties().setProperty(authKey(name.key),JSON.stringify({mode:'simple'}));
    SpreadsheetApp.flush();return json({ok:true,name:name.label,key:name.key,version,state,authMode:req.authMode==='private'?'private':'simple',token});
   }
   if(idx<0)return json({ok:false,error:'No profile with that name. Use Create profile first.',code:'NOT_FOUND'});
   if(action==='upgrade'){
    if(lockedAuth.mode==='private')return json({ok:false,error:'This profile is already password protected.'});
    if(!validPassword(req.password))return json({ok:false,error:'Use a password or passphrase of at least 10 characters.'});
    const salt=Utilities.getUuid()+Utilities.getUuid(),token=issueSession(name.key);
    PropertiesService.getScriptProperties().setProperty(authKey(name.key),JSON.stringify({mode:'private',salt,hash:passwordHash(req.password,salt)}));
    return json({ok:true,name:name.label,key:name.key,version:Number(sheet.getRange(rowNum,5).getValue())||1,authMode:'private',token});
   }
   if(action==='sync'&&!requireSession(req,name.key,lockedAuth))return json({ok:false,error:'Your secure session has expired. Enter your profile again.',code:'SESSION_EXPIRED'});
   const row=sheet.getRange(rowNum,1,1,FIELD_COUNT).getValues()[0];let state=decode(row),version=Number(row[4])||1;
   if(action==='sync'){
    const changes=req.changes;if(!plain(changes))throw Error('Invalid changes.');
    KEYS.forEach(k=>{if(!own(changes,k))return;const diff=changes[k];if(!plain(diff)||!own(diff,'before')||!own(diff,'after'))throw Error('Invalid change.');
      const value=patchValue(k,cleanValue(k,diff.before),cleanValue(k,diff.after),own(state,k)?state[k]:null);
      if(value===null)delete state[k];else state[k]=value;
    });state=cleanState(state);
    if(Object.keys(changes).some(k=>KEYS.includes(k))){
      version++;row[3]=new Date().toISOString();row[4]=version;row[5]=count(state['ocr-physics-mastered-v1']);row[6]=count(state['ocr-physics-exams-v2']);row[7]=(state['ocr-physics-past-attempts-v1']||[]).length;
      sheet.getRange(rowNum,1,1,FIELD_COUNT).setValues([[...row.slice(0,8),...encode(state)]]);SpreadsheetApp.flush();
    }
   }
   return json({ok:true,name:String(row[1]),key:name.key,version,state,authMode:lockedAuth.mode||'simple',token:sessionToken});
  }finally{lock.releaseLock()}
 }catch(err){console.error(String(err.message));return json({ok:false,error:'Could not process the profile request. Check the name and try again.'})}
}
