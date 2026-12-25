const P=window.RevisionPlanner;
const planKey='ocr-physics-plan-v1';
const activityKey='ocr-physics-activity-v1';
const defaults={exam:'',target:'',minutes:30,perTopic:15,days:[0,1,2,3,4,5,6]};
let settings={...defaults,...getStore(planKey,{})};if(!Array.isArray(settings.days))settings.days=[...defaults.days];
let detailMode='all';
let defaultTarget=settings.target||'';
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const weekdayOrder=[1,2,3,4,5,6,0];
function refreshStoredProgress(){let c=getStore('ocr-physics-confidence-v1',{}),m=getStore('ocr-physics-mastered-v1',{});confidence=c&&typeof c==='object'?c:{};mastered=m&&typeof m==='object'?m:{}}
function currentItems(){return modules.flatMap(m=>listTopics(m).map(t=>({...t,module:m.id,moduleName:m.name,rating:['red','amber','green'].includes(confidence[t.id])?confidence[t.id]:null,mastered:!!mastered[t.id],practiceMastered:practiceCards(t).filter(c=>mastered[c.id]).length}))).map((t,order)=>({...t,order}))}
function pct(num,total){return total?Math.round(100*num/total):0}
function topicActions(t){return '<div class="item-actions"><a href="topic.html?m='+encodeURIComponent(t.module)+'#'+encodeURIComponent(t.id)+'">Learn &amp; rate</a><a href="topic.html?m='+encodeURIComponent(t.module)+'&amp;view=sheet#'+encodeURIComponent(t.id)+'">Cheat sheet</a><a href="topic.html?m='+encodeURIComponent(t.module)+'&amp;card='+encodeURIComponent(t.id)+'#quiz">'+(t.mastered?'Review flashcard':'Practise flashcard')+'</a></div>'}
function topicMeta(t){const cs=cardsForTopic(t),n=cs.filter(c=>mastered[c.id]).length;return '<div class="item-meta"><span class="rag-badge '+(t.rating||'')+'">'+esc(confName(t.rating))+'</span><span class="card-pill '+(t.mastered?'mastered':'')+'">'+(t.mastered?'Core card mastered':'Core card not mastered')+'</span>'+(cs.length>1?'<span class="card-pill">'+n+'/'+cs.length+' total cards mastered</span>':'')+(P.ready(t)?'<span class="ready-pill">Ready</span>':'')+'</div>'}
function planItem(t){return '<div class="plan-topic"><div class="item-meta">'+esc(t.module+' · '+t.moduleName)+'</div><strong>'+esc(t.title)+'</strong>'+topicMeta(t)+topicActions(t)+'</div>'}
function trackItem(t){return '<div class="track-topic"><strong>'+esc(t.title)+'</strong>'+topicMeta(t)+topicActions(t)+'</div>'}
function statCard(value,label,cls=''){return '<div class="progress-stat '+cls+'"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>'}
function renderOverview(items){const s=P.stats(items);$('heroCount').textContent=s.ready+'/'+s.total;$('heroProgress').style.width=s.percent+'%';$('courseNote').textContent=courseNames[course]+' · '+s.total+' checklist subtopics';
$('stats').innerHTML=statCard(s.ready+'/'+s.total,'Revision-ready · '+s.percent+'%','primary')+statCard(s.left,'Topics still to complete','left')+statCard(s.green+'/'+s.total,'Rated Green')+statCard(s.mastered+'/'+s.total,'Core flashcards mastered')+statCard(s.started+'/'+s.total,'Topics started')+statCard(s.notStarted,'Not started');
const ratings=[['red','Red','#d56d60'],['amber','Amber','#e8b34f'],['green','Green','#38af8f'],['unrated','Not rated','#d8e5eb']];
$('readinessBar').innerHTML=ratings.map(([key,label,color])=>'<i style="width:'+(s.total?100*s[key]/s.total:0)+'%;background:'+color+'"></i>').join('');
$('readinessBar').setAttribute('aria-label',ratings.map(([key,label])=>label+': '+s[key]).join(', '));
$('confidenceLegend').innerHTML=ratings.map(([key,label,color])=>'<span><i class="legend-dot" style="background:'+color+'"></i>'+label+'<strong>'+s[key]+'</strong></span>').join('');
let practice=items.flatMap(practiceCards),known=practice.filter(c=>mastered[c.id]).length;
$('extraWaves').innerHTML=practice.length?'<strong>'+known+'/'+practice.length+' additional practice cards mastered</strong><br><span class="sub">Included in the individual topic breakdown; not double-counted as completed checklist topics.</span>':'';
$('extraWaves').hidden=!practice.length;
}
function readSettings(){return {exam:$('examDate').value,target:$('targetDate').value,minutes:Number($('dailyMinutes').value),perTopic:Number($('topicMinutes').value),days:[...$('dayChoices').querySelectorAll('input:checked')].map(x=>Number(x.value))}}
function initForm(){const today=P.localDate();$('examDate').min=today;$('targetDate').min=today;$('examDate').value=settings.exam||'';$('targetDate').value=settings.target||'';$('dailyMinutes').value=Number(settings.minutes)||defaults.minutes;$('topicMinutes').value=Number(settings.perTopic)||defaults.perTopic;
if(settings.exam)$('targetDate').max=settings.exam;
$('dayChoices').innerHTML=weekdayOrder.map(d=>'<label>'+days[d]+'<input type="checkbox" value="'+d+'" aria-label="'+days[d]+'" '+(settings.days.includes(d)?'checked':'')+'></label>').join('');
$('examDate').addEventListener('change',()=>{const exam=P.day($('examDate').value),now=P.day(P.localDate()),target=P.day($('targetDate').value);if(exam===null)return;$('targetDate').max=$('examDate').value;if(target===null||$('targetDate').value===defaultTarget||target>exam||target<now){defaultTarget=P.iso(Math.max(now,exam-2));$('targetDate').value=defaultTarget;}});
$('targetDate').addEventListener('change',()=>{defaultTarget=''});
$('plannerForm').addEventListener('submit',e=>{e.preventDefault();let proposed=readSettings();if(!proposed.days.length){$('formMessage').textContent='Choose at least one day per week.';return}if(P.day(proposed.target)>P.day(proposed.exam)){$('formMessage').textContent='Choose a finish date on or before the exam.';return}settings=proposed;setStore(planKey,settings);$('formMessage').textContent='Plan saved on this device. It will update as your progress changes.';renderPlan(currentItems())})
}
function planMetric(value,label){return '<div class="plan-metric"><strong>'+esc(value)+'</strong>'+esc(label)+'</div>'}
function fmtTime(minutes){if(minutes<60)return minutes+' min';const h=Math.floor(minutes/60),m=minutes%60;return h+'h'+(m?' '+m+'m':'')}
function renderPlan(items){const today=P.localDate(),logs=getStore(activityKey,[]),readyIds=new Set(items.filter(P.ready).map(t=>t.id));const doneToday=Array.isArray(logs)?new Set(logs.filter(x=>x?.date===today&&x.becameReady&&readyIds.has(x.id)).map(x=>x.id)).size:0;const plan=P.build(items,{...settings,completedToday:doneToday},today),root=$('planOutput');
if(!plan.valid){root.innerHTML='<div class="plan-banner '+(plan.examDays!==null?'warn':'neutral')+'">'+esc(plan.message)+'</div>';return}
let headline=plan.remainingCount===0?'All checklist topics revision-ready':plan.overCapacity?'Target needs more study time':'Plan fits your available time';
let message=plan.message;if(plan.remainingCount&&plan.overCapacity)message+=' Allow at least '+plan.requiredMinutes+' minutes on study days, or adjust your finish date, study days or time per topic.';
let html='<div class="plan-banner '+(plan.overCapacity?'warn':'')+'" role="status">'+headline+'<p>'+esc(message)+'</p></div>';
html+='<div class="plan-metrics">'+planMetric(plan.examDays===0?'Today':plan.examDays+' days','Until exam')+planMetric(plan.studyDays+' days','Study days to target')+planMetric(plan.remainingCount?plan.requiredPerDay+' topics':'0 topics','Daily target (up to)')+planMetric(fmtTime(plan.totalMinutes||0),'Estimated work left')+'</div>';
if(plan.remainingCount){html+='<p class="sub"><strong>Target:</strong> '+esc(P.dateLabel(settings.target,true))+' · <strong>Estimated finish:</strong> '+esc(P.dateLabel(plan.finishDate,true))+' · Up to '+plan.requiredMinutes+' min of study per scheduled day.</p>';
if(settings.target===settings.exam)html+='<p class="note">Your plan includes the exam day. Consider setting your finish date earlier to leave time for recap.</p>';
if(plan.todayScheduled&&plan.todayCompleted){html+='<div class="note"><strong>Today: '+plan.todayCompleted+' of '+plan.todayTarget+' target topics completed.</strong> '+(plan.todayRemaining?'Keep working through the remaining '+plan.todayRemaining+' planned today.':'Today’s target is complete — next session is below.')+'</div>';}const first=plan.sessions[0],heading=first.date===today?'Today’s study session':'Next study session';
html+='<div class="session-card"><h3>'+heading+'</h3><p class="sub">'+esc(P.dateLabel(first.date,true))+' · '+first.topics.length+' topics · about '+fmtTime(first.minutes)+'</p><div class="session-list">'+first.topics.map(planItem).join('')+'</div></div>';
if(plan.sessions.length>1){html+='<h3>Remaining daily plan</h3><p class="sub">The schedule is recalculated from today using your unfinished topics; red and amber topics are prioritised.</p>'+plan.sessions.slice(1).map((s,i)=>'<details class="schedule-details"><summary>'+esc(P.dateLabel(s.date,true))+' · '+s.topics.length+' topics · '+fmtTime(s.minutes)+'</summary><div class="session-list">'+s.topics.map(planItem).join('')+'</div></details>').join('')}
}else html+='<div class="note"><strong>Use your remaining time:</strong> Revisit weaker questions, try past papers and practise explaining answers without notes.</div>';
root.innerHTML=html;
}
function moduleStats(t){let s=P.stats(t),deck=cardsForTopics(t),count=deck.filter(c=>mastered[c.id]).length;return s.ready+'/'+s.total+' ready · '+s.left+' left · '+count+'/'+deck.length+' cards mastered'}
function renderDetails(items){let root=$('moduleBreakdown'),html='';for(let m of modules){let all=items.filter(t=>t.module===m.id),s=P.stats(all);if(!all.length)continue;let ts=all.filter(t=>detailMode==='all'||(detailMode==='ready'?P.ready(t):!P.ready(t)));if(!ts.length)continue;html+='<details class="module-track"><summary><div class="row-head"><span>'+esc(m.id+' · '+m.name)+'</span><small>'+s.percent+'%</small></div><p>'+esc(moduleStats(all))+'</p><div class="rail"><i style="width:'+s.percent+'%"></i></div></summary><div class="topic-track-list">'+ts.map(trackItem).join('')+'</div></details>'}
root.innerHTML=html||'<p class="sub">No topics match this filter.</p>';
}
function renderActivity(items){let ids=new Set(items.map(t=>t.id)),logs=getStore(activityKey,[]);if(!Array.isArray(logs))logs=[];let today=P.day(P.localDate()),active=logs.filter(v=>ids.has(v?.id)&&P.day(v?.date)!==null),dates=Array.from({length:7},(_,i)=>P.iso(today-6+i));
let values=dates.map(date=>active.filter(v=>v.date===date));let max=Math.max(1,...values.map(a=>a.length)),count=values.reduce((s,a)=>s+a.length,0),newReady=active.filter(v=>dates.includes(v.date)&&v.becameReady).length;
$('activityStats').innerHTML='<div class="plan-metrics">'+planMetric(count,'Study actions in the last 7 days')+planMetric(newReady,'Readiness milestones in the last 7 days')+'</div>'+(!count?'<p class="sub">No dated activity recorded yet. Your existing progress is included above.</p>':'')+'<div class="activity-grid" role="img" aria-label="'+dates.map((date,i)=>P.dateLabel(date)+': '+values[i].length+' actions').join('; ')+'">'+values.map((a,i)=>'<div class="activity-day"><strong>'+a.length+'</strong><div class="bar"><i style="height:'+(100*a.length/max)+'%"></i></div><span>'+days[P.weekday(P.day(dates[i]))]+'</span></div>').join('')+'</div>'
}
function renderAll(){refreshStoredProgress();const items=currentItems();renderOverview(items);renderPlan(items);renderDetails(items);renderActivity(items)}
$('detailFilter').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;detailMode=b.dataset.filter;$('detailFilter').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderDetails(currentItems())});
initForm();courseUI(renderAll);renderAll();
window.addEventListener('pageshow',()=>{const saved=getStore('ocr-physics-course','all');if(courseNames[saved])course=saved;courseUI(renderAll);renderAll()});
window.addEventListener('storage',e=>{if([planKey,activityKey,'ocr-physics-confidence-v1','ocr-physics-mastered-v1','ocr-physics-course'].includes(e.key)){if(e.key===planKey){settings={...defaults,...getStore(planKey,{})};if(!Array.isArray(settings.days))settings.days=defaults.days;location.reload();return}if(e.key==='ocr-physics-course'){let c=getStore('ocr-physics-course','all');if(courseNames[c])course=c;courseUI(renderAll)}renderAll()}});
