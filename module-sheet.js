(function(){
const requested=new URLSearchParams(location.search).get('m'), m=modules.find(m=>m.id===requested)||modules[0];
const topics=m.topics;
const link=(id,hash='')=>'topic.html?m='+m.id+(id?'#'+id:hash);
document.title=m.id+' '+m.name+' – full cheat sheet | GCSE OCR Physics';
$('moduleCode').textContent='OCR GCSE Physics · '+m.id;
$('moduleTitle').textContent=m.name;
$('moduleDescription').textContent=m.subtitle;
$('openLessons').href=link('');
$('openFlashcards').href=link('','#quiz');
$('coverage').textContent='All '+topics.length+' subtopics · definitions, examples, diagrams and memory aids';
if(course!=='all'){$('courseNotice').hidden=false;$('courseNotice').textContent='This is the full module, so it also includes topics outside your selected Combined Science checklist.'}
$('jumpTo').innerHTML='<option value="">Choose a subtopic</option>'+topics.map(t=>'<option value="'+t.id+'">'+esc(t.title)+'</option>').join('');
$('jumpTo').addEventListener('change',e=>{const t=$(e.target.value);if(t)t.scrollIntoView({block:'start'})});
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
 const sheet=window.PHYSICS_SHEETS[t.id], ds=visualsFor(t), many=ds.length>1;
 const facts=sheet.facts.map(f=>'<li><span class="fact-term">'+esc(f.term)+'</span><span class="fact-definition">'+esc(f.definition)+'</span><span class="fact-example"><strong>Example:</strong> '+esc(f.example)+'</span></li>').join('');
 const href=link(t.id);
 return '<article class="whole-section'+(many?' comparison':'')+'" id="'+t.id+'"><header class="whole-term"><h3>'+esc(t.title)+'</h3><a href="'+href+'">Interactive lesson →</a></header><div class="whole-facts"><ul>'+facts+'</ul><p class="whole-memory"><strong>Remember:</strong> '+esc(sheet.memory)+'</p></div>'+(ds.length?'<div class="whole-visuals'+(many?' multiple':'')+'">'+ds.map(figure).join('')+'</div>':'')+'</article>'
}).join('');
const canvases=[...document.querySelectorAll('canvas[data-visual]')];
function draw(){for(const c of canvases)window.drawPhysicsDiagram(c,visuals[Number(c.dataset.visual)])}
draw();requestAnimationFrame(draw);if('ResizeObserver'in window){const ro=new ResizeObserver(entries=>{for(const {target:c} of entries)window.drawPhysicsDiagram(c,visuals[Number(c.dataset.visual)])});canvases.forEach(c=>ro.observe(c))}else window.addEventListener('resize',draw);window.addEventListener('beforeprint',draw);
$('printSheet').onclick=()=>{draw();window.print()};
const index=modules.indexOf(m);
for(const [id,j,prefix,suffix] of [['previousModule',index-1,'← ',''],['nextModule',index+1,'',' →']]){const a=$(id);if(modules[j]){a.href='module-sheet.html?m='+modules[j].id;a.textContent=prefix+modules[j].id+suffix}else a.hidden=true}
})();
