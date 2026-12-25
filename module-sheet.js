(function(){
const requested=new URLSearchParams(location.search).get('m'), m=modules.find(m=>m.id===requested)||modules[0];
let topics=m.topics,quick=true,scope="all",observer;
const link=(id,hash='')=>'topic.html?m='+m.id+(scope==='all'?'&scope=all':'')+(id?'#'+id:hash);
document.title=m.id+' '+m.name+' – full cheat sheet | GCSE OCR Physics';
$('moduleCode').textContent='OCR GCSE Physics · '+m.id;
$('moduleTitle').textContent=m.name;
$('moduleDescription').textContent=m.subtitle;
$('openLessons').href=link('');
$('openFlashcards').href=link('','#quiz');
$('openExam').href='exam.html?m='+m.id;function render(){topics=scope==='all'?m.topics:listTopics(m);$('allSheets').classList.toggle('quick-sheet',quick);$('coverage').textContent='All '+topics.length+' subtopics · '+(quick?'quick definitions, key visual and memory aid':'detailed facts, examples, diagrams and memory aids');
$('courseNotice').hidden=course==='all'||scope!=='all';if(course!=='all'&&scope==='all'){$('courseNotice').hidden=false;$('courseNotice').textContent='This is the full module, so it also includes topics outside your selected Combined Science checklist.'}
$('jumpTo').innerHTML='<option value="">Choose a subtopic</option>'+topics.map(t=>'<option value="'+t.id+'">'+esc(t.title)+'</option>').join('');

const formulas=banks[m.id]||[];
$('equations').innerHTML=formulas.length?'<h2>Key equations &amp; relationships</h2><div class="equation-grid">'+formulas.map(([label,formula,unit])=>'<div class="equation-cell"><span>'+esc(label)+'</span><strong>'+esc(formula)+'</strong>'+(unit?'<small>'+esc(unit)+'</small>':'')+'</div>').join('')+'</div>':'';
$('equations').hidden=!formulas.length;
const comparisonIds=new Set(['p1-02','p2-02','p2-09','p2-11','p3-03','p3-04','p3-06','p3-07','p4-01','p4-08','p5-01','p5-07','p5-09','p6-02','p6-03','p6-05','p6-06','p7-07','p8-06','p8-10','p8-13','p9-07']);
function visualsFor(t){
 if(t.id==='p5-08')return ['Reflection','Transmission','Refraction','Absorption','Diffraction'].map(label=>({label,visual:{type:'interaction',mode:label.toLowerCase()}}));
 const a=window.PHYSICS_ACTIVITIES[t.id];if(!a)return [];
 if(a.inputs){const v=a.run(Object.fromEntries(a.inputs.map(i=>[i.key,i.value])));return v.visual?[{label:v.headline,visual:v.visual}]:[]}
 if(a.options){return a.options.filter(o=>o.visual).slice(0,comparisonIds.has(t.id)?4:1).map(o=>({label:o.name,visual:o.visual}))}
 return [];
}
const visuals=[];
function figure(v){let i=visuals.length;visuals.push(v.visual);return '<figure><canvas data-visual="'+i+'" role="img" aria-label="'+esc(v.label)+'"></canvas><figcaption>'+esc(v.label)+'</figcaption></figure>'}
$('allSheets').innerHTML=topics.map((t,i)=>{
 const sheet=window.PHYSICS_SHEETS[t.id], ds=quick&&t.id!=='p5-08'?visualsFor(t).slice(0,1):visualsFor(t), many=ds.length>1;
 const facts=sheet.facts.map((f,i)=>'<li><span class="fact-term">'+esc(f.term)+'</span><span class="fact-definition">'+esc(f.definition)+'</span>'+(!quick||i===0?'<span class="fact-example"><strong>Example:</strong> '+esc(f.example)+'</span>':'')+'</li>').join('');
 const href=link(t.id);
 return '<article class="whole-section'+(many?' comparison':'')+'" id="'+t.id+'"><header class="whole-term"><h3>'+esc(t.title)+(shown(t)?'':' <small class="extra-label">Extra</small>')+'</h3><a href="'+href+'">Interactive lesson →</a></header><div class="whole-facts"><ul>'+facts+'</ul><p class="whole-memory"><strong>Remember:</strong> '+esc(sheet.memory)+'</p>'+(!quick?'<p class="field-note"><strong>Exam reminder:</strong> '+esc(window.PHYSICS_ACTIVITIES[t.id].tip)+'</p>':'')+'</div>'+(ds.length?'<div class="whole-visuals'+(many?' multiple':'')+'">'+ds.map(figure).join('')+'</div>':'')+'</article>'
}).join('');
const canvases=[...document.querySelectorAll('canvas[data-visual]')];
function draw(){for(const c of canvases)window.drawPhysicsDiagram(c,visuals[Number(c.dataset.visual)])}
draw();requestAnimationFrame(draw);observer?.disconnect();if('ResizeObserver'in window){observer=new ResizeObserver(entries=>{for(const {target:c} of entries)window.drawPhysicsDiagram(c,visuals[Number(c.dataset.visual)])});canvases.forEach(c=>observer.observe(c))}window.onbeforeprint=draw;
$('printSheet').onclick=()=>{draw();window.print()};}
$('sheetMode').onchange=e=>{quick=e.target.value==='quick';render()};$('sheetScope').onchange=e=>{scope=e.target.value;$('openLessons').href=link('');$('openFlashcards').href=link('','#quiz');$('openExam').href='exam.html?m='+m.id+(scope==='all'?'&scope=all':'');render()};$('sheetScope').disabled=course==='all';$('jumpTo').onchange=e=>{const t=$(e.target.value);if(t)t.scrollIntoView({block:'start'})};$('openLessons').href=link('');$('openFlashcards').href=link('','#quiz');$('openExam').href='exam.html?m='+m.id+'&scope=all';render();
const reminders={P1:'Convert cm³ to m³ and g to kg before using SI equations. Temperature stays constant during melting at constant pressure.',P2:'Use m/s, kg, seconds and metres. Distinguish speed from velocity; area under a velocity–time graph is displacement.',P3:'Ammeters in series; voltmeters in parallel. Current is charge flow, not energy.',P4:'Induction needs a changing magnetic field; a transformer requires alternating current.',P5:'Frequency stays the same in refraction; speed and wavelength change. Angles are measured to the normal.',P6:'Subtract background count rate before using half-life. Activity is measured in Bq.',P7:'Power is energy transferred per second. kWh is energy, not power; efficiency cannot exceed 100%.',P8:'Convert km/h to m/s. Stopping distance = thinking distance + braking distance; transmission losses are I²R.',P9:'Repeat measurements; identify independent, dependent and control variables; label graph axes with units.'};const trap=document.createElement('p');trap.className='module-reminder';trap.textContent=reminders[m.id];$('equations').after(trap);
const index=modules.indexOf(m);
for(const [id,j,prefix,suffix] of [['previousModule',index-1,'← ',''],['nextModule',index+1,'',' →']]){const a=$(id);if(modules[j]){a.href='module-sheet.html?m='+modules[j].id;a.textContent=prefix+modules[j].id+suffix}else a.hidden=true}
})();
