const revisionStorage=window.RevisionStorage||localStorage;
const modules=window.PHYSICS;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const courses=[['all','Triple Science / all topics'],['higher','Combined Higher'],['foundation','Combined Foundation']];
const courseNames=Object.fromEntries(courses);
function getStore(k,f){try{let v=JSON.parse(revisionStorage.getItem(k));return v??f}catch{return f}}
function setStore(k,v){try{revisionStorage.setItem(k,JSON.stringify(v))}catch{}}
let course=getStore('ocr-physics-course','all');if(!courseNames[course])course='all';
let confidence=getStore('ocr-physics-confidence-v1',{});if(!confidence||typeof confidence!=='object')confidence={};
let mastered=getStore('ocr-physics-mastered-v1',{});if(!mastered||typeof mastered!=='object')mastered={};
// Import old Waves flashcard marks once; never resurrect a deliberate reset.
function importWaveProgress(){if(getStore('ocr-physics-wave-import-v1',false)||typeof window.migrateWaveMastery!=='function')return;const legacy=getStore('ocr-waves-mastered-v1',[]);mastered=window.migrateWaveMastery(mastered,legacy);setStore('ocr-physics-mastered-v1',mastered);setStore('ocr-physics-wave-import-v1',true)}
importWaveProgress();
function practiceCards(t){return (window.PHYSICS_PRACTICE_CARDS||[]).filter(c=>c.topicId===t.id)}
function cardsForTopic(t){return [{...t,topicId:t.id,practice:false},...practiceCards(t)]}
function cardsForTopics(ts){return ts.flatMap(cardsForTopic)}
function readyCount(ts){return ts.filter(t=>revisionReady(t.id)).length}
function reconcileTopicCard(id){if(id==='p5-01'&&mastered['p5-practice-07']&&mastered['p5-practice-08'])mastered[id]=true}
const shown=t=>course==='all'||t[course]===true;
function listTopics(m){return m.topics.filter(shown)}
function setCourse(c){if(!courseNames[c])return;course=c;setStore('ocr-physics-course',course)}
function courseUI(fn){const root=$('courseSelector');if(!root)return;root.innerHTML=courses.map(([id,label])=>'<button data-course="'+id+'" aria-pressed="'+(course===id)+'">'+esc(label)+'</button>').join('');root.querySelectorAll('button').forEach(b=>b.onclick=()=>{setCourse(b.dataset.course);courseUI(fn);fn()})}
function confName(v){return ({red:'Red',amber:'Amber',green:'Green'})[v]||'Not rated'}
function confCount(ts){return ts.filter(t=>confidence[t.id]==='green').length}
function allShown(){return modules.flatMap(m=>listTopics(m))}
function sectionHead(icon,title,sub){return '<div class="sectionhead"><div class="symbol" aria-hidden="true">'+esc(icon)+'</div><div><h2>'+esc(title)+'</h2><div class="sub">'+esc(sub)+'</div></div></div>'}

function revisionDate(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function revisionReady(id){return confidence[id]==='green'&&!!mastered[id]}
function recordRevisionEvent(id,type,wasReady){let events=getStore('ocr-physics-activity-v1',[]);if(!Array.isArray(events))events=[];events.push({id,type,date:revisionDate(),becameReady:!wasReady&&revisionReady(id)});if(events.length>2000)events=events.slice(-2000);setStore('ocr-physics-activity-v1',events)}

// Refresh other open revision tabs after an explicit reset, to prevent stale
// in-memory marks from being written back. The resetting tab updates itself.
function readResetMarker(){try{return revisionStorage.getItem('ocr-physics-reset-v1')}catch{return null}}
const resetMarker=readResetMarker();
window.addEventListener('storage',e=>{if((window.ProfileSync?.logicalKey(e.key)||e.key)==='ocr-physics-reset-v1')location.reload()});
window.addEventListener('pageshow',e=>{if(e.persisted&&readResetMarker()!==resetMarker)location.reload()});
