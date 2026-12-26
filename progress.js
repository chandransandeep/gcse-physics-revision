const P=window.RevisionPlanner,S=StudyEngine;
const planKey='ocr-physics-plan-v1';
const activityKey='ocr-physics-activity-v1';
const defaults={exam:'',target:'',minutes:30,perTopic:15,days:[0,1,2,3,4,5,6]};
let settings={...defaults,...getStore(planKey,{})};if(!Array.isArray(settings.days))settings.days=[...defaults.days];
let detailMode='all';
let defaultTarget=settings.target||'';
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const weekdayOrder=[1,2,3,4,5,6,0];
function refreshStoredProgress(){let c=getStore('ocr-physics-confidence-v1',{}),m=getStore('ocr-physics-mastered-v1',{});confidence=c&&typeof c==='object'?c:{};mastered=m&&typeof m==='object'?m:{}}
function currentItems(){S.refresh();return modules.flatMap(m=>listTopics(m).map(t=>({...t,...S.topicStats(t),module:m.id,moduleName:m.name,rating:['red','amber','green'].includes(confidence[t.id])?confidence[t.id]:null,mastered:!!mastered[t.id],practiceMastered:practiceCards(t).filter(c=>mastered[c.id]).length}))).map((t,order)=>({...t,order}))}
function pct(num,total){return total?Math.round(100*num/total):0}
function topicActions(t){return '<div class="item-actions"><a href="topic.html?m='+t.module+'#'+t.id+'">Learn</a><a href="topic.html?m='+t.module+'&view=sheet#'+t.id+'">Sheet</a><a href="topic.html?m='+t.module+'&topic='+t.id+'#quiz">Flashcards</a><a href="exam.html?m='+t.module+'&topic='+t.id+'">Exam practice</a></div>'}
function topicMeta(t){return '<div class="item-meta"><span class="rag-badge '+(t.rating||'')+'">'+esc(confName(t.rating))+'</span><span class="card-pill">'+(t.covered?'Studied':'Not studied')+'</span><span class="card-pill">'+t.known+'/'+t.total+' remembered · '+t.due+' due</span><span class="card-pill">'+t.exam.attempted+'/'+t.exam.total+' questions · '+(t.exam.attemptedMax?pct(t.exam.score,t.exam.attemptedMax)+'% of attempted marks':'No scores')+'</span>'+(P.ready(t)?'<span class="ready-pill">Exam-ready</span>':'')+'</div>'}
function planItem(t){return '<div class="plan-topic"><div class="item-meta">'+esc(t.module+' · '+t.moduleName)+'</div><strong>'+esc(t.title)+'</strong>'+topicMeta(t)+topicActions(t)+'</div>'}
function trackItem(t){
 const cs=cardsForTopic(t).filter(c=>S.cardRecord(c.id)),qs=(window.PHYSICS_EXAM?.[t.id]||[]).filter(q=>S.examRecord(q.id));
 const recorded=t.covered||t.visited||cs.length||qs.length||t.rating;
 const controls=recorded?'<details class="reset-item"><summary>Manage this subtopic</summary><button class="reset-small" type="button" data-reset-topic="'+esc(t.id)+'">Reset entire subtopic</button>'+ (t.rating?'<button class="reset-small" type="button" data-reset-rating="'+esc(t.id)+'">Clear confidence</button>':'')+(S.explicitStudied(t.id)?'<button class="reset-small" type="button" data-reset-studied="'+esc(t.id)+'">Clear studied mark</button>':'')+(cs.length?'<h4>Saved flashcards</h4>'+cs.map(c=>'<div class="reset-item-row"><span>'+esc(c.question)+'</span><button class="reset-small" type="button" data-reset-card="'+esc(c.id)+'">Clear card</button></div>').join(''):'')+(qs.length?'<h4>Saved exam-question marks</h4>'+qs.map(q=>'<div class="reset-item-row"><span>'+esc(q.question)+' <small>'+S.examRecord(q.id).score+'/'+q.marks+' marks</small></span><button class="reset-small" type="button" data-reset-question="'+esc(q.id)+'">Clear score</button></div>').join(''):'')+'</details>':'';
 return '<div class="track-topic" data-topic-id="'+esc(t.id)+'"><strong>'+esc(t.title)+'</strong>'+topicMeta(t)+topicActions(t)+controls+'</div>'
}
function statCard(value,label,cls=''){return '<div class="progress-stat '+cls+'"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>'}
function renderOverview(items){const s=P.stats(items);$('heroCount').textContent=s.ready+'/'+s.total;$('heroProgress').style.width=s.percent+'%';$('courseNote').textContent=courseNames[course]+' · '+s.total+' checklist subtopics';
const a=S.summary(items);$('stats').innerHTML=statCard(a.studied+'/'+a.topics,'Studied · '+pct(a.studied,a.topics)+'%')+statCard(a.known+'/'+a.cards,'Flashcards remembered')+statCard(a.attempted+'/'+a.questions,'Exam questions attempted')+statCard(a.attemptedMarks?pct(a.score,a.attemptedMarks)+'%':'—','Latest attempted practice marks')+statCard(a.examReady+'/'+a.topics,'Exam-ready benchmark','primary')+statCard(a.topics-a.examReady,'Topics below benchmark','left');
const next=S.recommend(items).find(x=>!x.s.examReady);$('recommended').innerHTML='<div class="quick-start"><a href="review.html"><strong>Daily recall →</strong><small>'+a.due+' due · '+a.newCards+' new</small></a>'+(next?'<a href="topic.html?m='+next.t.module+'#'+next.t.id+'"><strong>Recommended next topic →</strong><small>'+esc(next.t.title)+'</small></a>':'')+'</div>';
const ratings=[['red','Red','#d56d60'],['amber','Amber','#e8b34f'],['green','Green','#38af8f'],['unrated','Not rated','#d8e5eb']];
$('readinessBar').innerHTML=ratings.map(([key,label,color])=>'<i style="width:'+(s.total?100*s[key]/s.total:0)+'%;background:'+color+'"></i>').join('');
$('readinessBar').setAttribute('aria-label',ratings.map(([key,label])=>label+': '+s[key]).join(', '));
$('confidenceLegend').innerHTML=ratings.map(([key,label,color])=>'<span><i class="legend-dot" style="background:'+color+'"></i>'+label+'<strong>'+s[key]+'</strong></span>').join('');
$('extraWaves').innerHTML='<strong>'+a.previousReady+'/'+a.topics+' existing checklist-ready topics</strong><p class="sub">Your previous Green ratings and core flashcard mastery are retained. The new benchmark includes exam evidence and current recall.</p>';$('extraWaves').hidden=false;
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
function renderPlan(items){const today=P.localDate(),logs=getStore(activityKey,[]),readyIds=new Set(items.filter(P.ready).map(t=>t.id));const doneToday=Array.isArray(logs)?new Set(logs.filter(x=>x?.date===today&&x.type==='exam-ready'&&readyIds.has(x.id)).map(x=>x.id)).size:0;const plan=P.build(items,{...settings,completedToday:doneToday},today),root=$('planOutput');
if(!plan.valid){root.innerHTML='<div class="plan-banner '+(plan.examDays!==null?'warn':'neutral')+'">'+esc(plan.message)+'</div>';return}
let headline=plan.remainingCount===0?'All checklist topics meet the readiness benchmark':plan.overCapacity?'Target needs more study time':'Plan fits your available time';
let message=plan.message;if(plan.remainingCount&&plan.overCapacity)message+=' Allow at least '+plan.requiredMinutes+' minutes on study days, or adjust your finish date, study days or time per topic.';
let html='<div class="plan-banner '+(plan.overCapacity?'warn':'')+'" role="status">'+headline+'<p>'+esc(message)+'</p></div>';
html+='<div class="plan-metrics">'+planMetric(plan.examDays===0?'Today':plan.examDays+' days','Until exam')+planMetric(plan.studyDays+' days','Study days to target')+planMetric(plan.remainingCount?plan.requiredPerDay+' topics':'0 topics','Daily target (up to)')+planMetric(fmtTime(plan.totalMinutes||0),'Estimated work left')+'</div>';
if(plan.remainingCount){html+='<p class="sub"><strong>Target:</strong> '+esc(P.dateLabel(settings.target,true))+' · <strong>Estimated finish:</strong> '+esc(P.dateLabel(plan.finishDate,true))+' · Up to '+plan.requiredMinutes+' min of study per scheduled day.</p>';
if(settings.target===settings.exam)html+='<p class="note">Your plan includes the exam day. Consider setting your finish date earlier to leave time for recap.</p>';
if(plan.todayScheduled&&plan.todayCompleted){html+='<div class="note"><strong>Today: '+plan.todayCompleted+' of '+plan.todayTarget+' target topics completed.</strong> '+(plan.todayRemaining?'Keep working through the remaining '+plan.todayRemaining+' planned today.':'Today’s target is complete — next session is below.')+'</div>';}const first=plan.sessions[0],heading=first.date===today?'Today’s study session':'Next study session';
html+='<div class="session-card"><h3>'+heading+'</h3><p class="sub">'+esc(P.dateLabel(first.date,true))+' · '+first.topics.length+' topics · about '+fmtTime(first.minutes)+'</p><div class="session-list">'+first.topics.map(planItem).join('')+'</div></div>';
if(plan.sessions.length>1){html+='<h3>Remaining daily plan</h3><p class="sub">The schedule is recalculated from today using your unfinished topics; red and amber topics are prioritised.</p>'+plan.sessions.slice(1).map((s,i)=>'<details class="schedule-details"><summary>'+esc(P.dateLabel(s.date,true))+' · '+s.topics.length+' topics · '+fmtTime(s.minutes)+'</summary><div class="session-list">'+s.topics.map(planItem).join('')+'</div></details>').join('')}
}else html+='<div class="note"><strong>Use your remaining time:</strong> Revisit weaker questions, try past papers and practise explaining answers without notes.</div>';
root.innerHTML=html+'<p class="field-note">Allow extra time for scheduled recall reviews. Estimates are adjustable and include learning and practice.</p>';
}
function moduleStats(t){let s=P.stats(t),deck=cardsForTopics(t),count=deck.filter(c=>mastered[c.id]).length;return s.ready+'/'+s.total+' exam-ready · '+s.left+' left · '+count+'/'+deck.length+' cards historically mastered'}
function renderDetails(items){let root=$('moduleBreakdown'),html='';for(let m of modules){let all=items.filter(t=>t.module===m.id),s=P.stats(all);if(!all.length)continue;let ts=all.filter(t=>detailMode==='all'||(detailMode==='ready'?P.ready(t):!P.ready(t)));if(!ts.length)continue;html+='<details class="module-track" data-module="'+esc(m.id)+'"><summary><div class="row-head"><span>'+esc(m.id+' · '+m.name)+'</span><small>'+s.percent+'%</small></div><p>'+esc(moduleStats(all))+'</p><div class="rail"><i style="width:'+s.percent+'%"></i></div></summary><div class="topic-track-list">'+ts.map(trackItem).join('')+'</div></details>'}
root.innerHTML=html||'<p class="sub">No topics match this filter.</p>';
}
function renderActivity(items){let ids=new Set(items.map(t=>t.id)),logs=getStore(activityKey,[]);if(!Array.isArray(logs))logs=[];let today=P.day(P.localDate()),active=logs.filter(v=>ids.has(v?.id)&&P.day(v?.date)!==null),dates=Array.from({length:7},(_,i)=>P.iso(today-6+i));
let values=dates.map(date=>active.filter(v=>v.date===date));let max=Math.max(1,...values.map(a=>a.length)),count=values.reduce((s,a)=>s+a.length,0),newReady=active.filter(v=>dates.includes(v.date)&&v.becameReady).length;
$('activityStats').innerHTML='<div class="plan-metrics">'+planMetric(count,'Study actions in the last 7 days')+planMetric(newReady,'Original checklist milestones in the last 7 days')+'</div>'+(!count?'<p class="sub">No dated activity recorded yet. Your existing progress is included above.</p>':'')+'<div class="activity-grid" role="img" aria-label="'+dates.map((date,i)=>P.dateLabel(date)+': '+values[i].length+' actions').join('; ')+'">'+values.map((a,i)=>'<div class="activity-day"><strong>'+a.length+'</strong><div class="bar"><i style="height:'+(100*a.length/max)+'%"></i></div><span>'+days[P.weekday(P.day(dates[i]))]+'</span></div>').join('')+'</div>'
}
function renderOfficialPapers(){
 const s=PastPaperStore.summary(PastPaperStore.matching()),stat=(v,l)=>'<div><strong>'+esc(v)+'</strong><span>'+esc(l)+'</span></div>';
 $('officialPaperProgress').innerHTML='<div class="past-progress-grid">'+stat(s.attempted+'/'+s.available,'Papers completed')+stat(s.attempts,'Saved attempts')+stat(s.latest?Math.round(s.latest.score/s.latest.total*100)+'%':'—','Latest score')+stat(s.inProgress,'In progress')+'</div>'+ (s.records.length?'<div class="past-progress-history">'+s.records.slice(0,6).map(r=>{const p=PastPaperStore.paper(r.paperId);return '<a href="past-papers.html?id='+encodeURIComponent(p.id)+'"><span>'+p.year+' · Paper '+p.paper+' · '+esc(p.tier)+' <small>'+new Date(r.finishedAt).toLocaleDateString('en-GB')+'</small></span><strong>'+r.score+'/'+r.total+' · '+Math.round(r.score/r.total*100)+'%</strong></a>'}).join('')+'</div>':'<p class="sub">No completed papers for this course yet.</p>');
}
function renderAll(){renderOfficialPapers();refreshStoredProgress();const items=currentItems();renderOverview(items);renderPlan(items);renderDetails(items);renderActivity(items)}
$('detailFilter').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;detailMode=b.dataset.filter;$('detailFilter').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderDetails(currentItems())});
initForm();courseUI(renderAll);renderAll();
window.addEventListener('pageshow',()=>{const saved=getStore('ocr-physics-course','all');if(courseNames[saved])course=saved;courseUI(renderAll);renderAll()});
window.addEventListener('storage',e=>{const key=window.ProfileSync?.logicalKey(e.key)||e.key;if([planKey,activityKey,'ocr-physics-confidence-v1','ocr-physics-mastered-v1','ocr-physics-course','ocr-physics-past-attempts-v1','ocr-physics-past-drafts-v1'].includes(key)){if(key===planKey){settings={...defaults,...getStore(planKey,{})};if(!Array.isArray(settings.days))settings.days=defaults.days;location.reload();return}if(key==='ocr-physics-course'){let c=getStore('ocr-physics-course','all');if(courseNames[c])course=c;courseUI(renderAll)}renderAll()}});

$('exportProgress').onclick=()=>{const b=new Blob([JSON.stringify(S.backup(),null,2)],{type:'application/json'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='physics-progress-'+revisionDate()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('backupMessage').textContent='Backup created. Keep it somewhere safe.'};
$('importProgress').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2000000)throw Error('Backup exceeds 2 MB.');const b=JSON.parse(await file.text());if(!confirm('Merge this backup with your current progress? Existing confidence ratings are kept.'))return;S.mergeBackup(b);location.reload()}catch(err){$('backupMessage').textContent='Could not merge backup: '+err.message}finally{e.target.value=''}};

// Keep the selected module open while correcting individual items.
$('moduleBreakdown').addEventListener('click',e=>{
 const b=e.target.closest('[data-reset-topic],[data-reset-card],[data-reset-question],[data-reset-rating],[data-reset-studied]');if(!b)return;
 const topic=b.dataset.resetTopic,card=b.dataset.resetCard,q=b.dataset.resetQuestion,rating=b.dataset.resetRating,studied=b.dataset.resetStudied;
 const module=b.closest('.module-track')?.dataset.module;
 const description=topic?'all saved progress for this subtopic (confidence, studied mark, flashcards and exam-question scores)':card?'this flashcard’s saved mastery and recall history':rating?'this subtopic’s confidence rating':studied?'this subtopic’s explicit studied mark (it may still show as studied if you have rated it or mastered a flashcard)':'all saved scores for this exam question';
 if(!confirm('Clear '+description+(window.ProfileSync?.active?' in your synced profile':' on this browser')+'? Other subtopics and past-paper results will be kept.'))return;
 try{if(topic)S.resetTopic(topic);else if(card)S.resetCard(card);else if(rating)S.resetConfidence(rating);else if(studied)S.resetStudied(studied);else S.resetExam(q);renderAll();const group=[...$('moduleBreakdown').querySelectorAll('.module-track')].find(x=>x.dataset.module===module);if(group)group.open=true;$('resetMessage').textContent='Selected item cleared.'}catch(err){alert('Could not reset: '+err.message)}
});
$('reset-progress').addEventListener('click',e=>{
 const b=e.target.closest('[data-reset-scope]');if(!b)return;const scope=b.dataset.resetScope;
 const desc={past:'all past-paper results and unfinished paper sessions',exam:'all topic exam-question scores',all:'ALL revision progress, including past papers, flashcards, topic marks and activity'}[scope];
 if(!confirm('Reset '+desc+(window.ProfileSync?.active?' in your synced profile (including other devices)':' on this browser')+'? Your course and study plan will be kept. This cannot be undone without a backup of completed results.'))return;
 try{S.resetProgress(scope);renderAll();$('resetMessage').textContent='Reset complete. Your study plan and course settings were kept.'}catch(err){$('resetMessage').textContent='Could not reset: '+err.message}
});

// Lesson links go straight to the selected subtopic's saved progress.
const requestedTopic=new URLSearchParams(location.search).get('topic');
if(requestedTopic){const row=[...$('moduleBreakdown').querySelectorAll('[data-topic-id]')].find(x=>x.dataset.topicId===requestedTopic);if(row){row.closest('.module-track').open=true;const manage=row.querySelector('.reset-item');if(manage)manage.open=true;requestAnimationFrame(()=>row.scrollIntoView({block:'start'}))}}
