const modules=window.PHYSICS;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const courses=[['all','Triple Science / all topics'],['higher','Combined Higher'],['foundation','Combined Foundation']];
const courseNames=Object.fromEntries(courses);
function getStore(k,f){try{let v=JSON.parse(localStorage.getItem(k));return v??f}catch{return f}}
function setStore(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let course=getStore('ocr-physics-course','all');if(!courseNames[course])course='all';
let confidence=getStore('ocr-physics-confidence-v1',{});if(!confidence||typeof confidence!=='object')confidence={};
let mastered=getStore('ocr-physics-mastered-v1',{});if(!mastered||typeof mastered!=='object')mastered={};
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
