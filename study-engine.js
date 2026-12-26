/* Local-only study, spaced review and exam evidence. Legacy confidence/mastery
   keys are read without rewriting or resetting them. */
(function(){
 const K={visits:'ocr-physics-visited-v2',recall:'ocr-physics-recall-v2',exams:'ocr-physics-exams-v2',last:'ocr-physics-resume-v2'};
 const validTopics=new Set(modules.flatMap(m=>m.topics.map(t=>t.id)));
 const allCards=modules.flatMap(m=>cardsForTopics(m.topics));
 const cardIds=new Set(allCards.map(c=>c.id)), examIds=new Map(Object.values(window.PHYSICS_EXAM||{}).flat().map(q=>[q.id,q]));
 let visits={},recall={},exams={};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 function refresh(){visits=obj(getStore(K.visits,{}));recall=obj(getStore(K.recall,{}));exams=obj(getStore(K.exams,{}))}
 refresh();
 const today=()=>revisionDate(), now=()=>new Date().toISOString();
 function addDays(date,n){let x=new Date(date+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
 const dateOk=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
 function event(id,type){recordRevisionEvent(id,type,revisionReady(id));milestone(id)}
 function visit(topicId,mode='learn'){if(!validTopics.has(topicId))return;refresh();let old=obj(visits[topicId]);visits[topicId]={...old,opened:old.opened||now(),last:now()};setStore(K.visits,visits);setStore(K.last,{topicId,mode,date:now()})}
 function studied(t){return !!(visits[t.id]?.studied||confidence[t.id]||cardsForTopic(t).some(c=>mastered[c.id]))}
 function markStudied(t){refresh();const old=obj(visits[t.id]);const first=!old.studied;visits[t.id]={...old,opened:old.opened||now(),last:now(),studied:old.studied||now()};setStore(K.visits,visits);if(first)event(t.id,'studied')}
 function known(c){return !!mastered[c.id]&&recall[c.id]?.grade!=='again'}
 function due(c){const r=recall[c.id];if(r?.grade==='again')return true;if(!mastered[c.id])return false;return !r||!dateOk(r.due)||r.due<=today()}
 function isNew(c){return !mastered[c.id]&&!recall[c.id]}
 function queueCards(cards,mode='due'){if(mode==='all')return [...cards];if(mode==='unmastered')return cards.filter(c=>!known(c));return cards.filter(c=>!known(c)||due(c)).sort((a,b)=>{
  const rank=c=>recall[c.id]?.grade==='again'?0:due(c)?1:2;return rank(a)-rank(b)||(recall[a.id]?.due||'').localeCompare(recall[b.id]?.due||'');
 })}
 function storeReview(card,correct){if(!cardIds.has(card.id))return;refresh();const old=obj(recall[card.id]),streak=correct?Math.max(0,Math.floor(Number(old.streak)||0))+1:0,interval=[1,3,7,14,30,60][Math.min(5,Math.max(0,streak-1))];recall[card.id]={streak,lapses:(Number(old.lapses)||0)+(correct?0:1),grade:correct?'good':'again',last:now(),due:correct?addDays(today(),interval):today()};setStore(K.recall,recall);event(card.topicId||card.id,'recall')}
 function resetRecall(cards){refresh();const milestones=getStore('ocr-physics-milestones-v2',{});cards.forEach(c=>{delete recall[c.id];delete milestones[c.topicId||c.id]});setStore(K.recall,recall);setStore('ocr-physics-milestones-v2',milestones)}
 function recordExam(q,score){if(!examIds.has(q.id)||!Number.isInteger(score)||score<0||score>q.marks)return;refresh();let old=obj(exams[q.id]);exams[q.id]={score,max:q.marks,best:Math.max(Number(old.best)||0,score),attempts:(Number(old.attempts)||0)+1,type:q.type,updated:now()};setStore(K.exams,exams);event(q.topicId,'exam')}
 function examStats(t){const questions=window.PHYSICS_EXAM?.[t.id]||[],rows=questions.map(q=>({q,record:exams[q.id]}));const attempted=rows.filter(r=>r.record&&Number.isFinite(r.record.score));return {total:rows.length,attempted:attempted.length,max:rows.reduce((a,r)=>a+r.q.marks,0),attemptedMax:attempted.reduce((a,r)=>a+r.q.marks,0),score:attempted.reduce((a,r)=>a+Math.max(0,Math.min(r.q.marks,r.record.score)),0),autoAttempted:attempted.filter(r=>r.q.type==='choice').length,writtenAttempted:attempted.filter(r=>r.q.type==='written').length}}
 function milestone(id){const t=modules.flatMap(m=>m.topics).find(t=>t.id===id);if(!t)return;const a=getStore('ocr-physics-milestones-v2',{});const ready=topicStats(t).examReady;if(ready&&!a[id]){a[id]=today();recordRevisionEvent(id,'exam-ready',true)}else if(!ready&&a[id])delete a[id];setStore('ocr-physics-milestones-v2',a)}
 function topicStats(t){const cs=cardsForTopic(t),es=examStats(t),count=cs.filter(known).length,covered=studied(t);const ratio=cs.length?count/cs.length:0,examRatio=es.attemptedMax?es.score/es.attemptedMax:0;
  const examReady=confidence[t.id]==='green'&&covered&&ratio>=.8&&es.total>0&&es.attempted===es.total&&examRatio>=.7;
  return {covered,visited:!!visits[t.id]?.opened,previousReady:revisionReady(t.id),known:count,total:cs.length,due:cs.filter(due).length,newCards:cs.filter(isNew).length,exam:es,examReady};
 }
 function summary(ts){refresh();let r={topics:ts.length,studied:0,previousReady:0,examReady:0,known:0,cards:0,due:0,newCards:0,questions:0,attempted:0,marks:0,attemptedMarks:0,score:0};for(let t of ts){const s=topicStats(t);r.studied+=+s.covered;r.previousReady+=+s.previousReady;r.examReady+=+s.examReady;r.known+=s.known;r.cards+=s.total;r.due+=s.due;r.newCards+=s.newCards;r.questions+=s.exam.total;r.attempted+=s.exam.attempted;r.marks+=s.exam.max;r.attemptedMarks+=s.exam.attemptedMax;r.score+=s.exam.score}return r}
 function examRecord(id){refresh();return exams[id]||null}
 function resume(){let v=getStore(K.last,null);return v&&validTopics.has(v.topicId)?v:null}
 function recommend(ts){refresh();return ts.map(t=>({t,s:topicStats(t)})).sort((a,b)=>{
  function rank(x){const {t,s}=x;return (confidence[t.id]==='red'?0:confidence[t.id]==='amber'?100:!s.covered?200:!s.examReady?300:500)-Math.min(60,s.due*10)-(s.exam.attemptedMax?Math.round((1-s.exam.score/s.exam.attemptedMax)*30):0)}
  return rank(a)-rank(b);
 })}
 // Targeted resets never remove study-plan or course settings.
 const resetKey='ocr-physics-reset-v1', milestoneKey='ocr-physics-milestones-v2', activityKey='ocr-physics-activity-v1';
 function write(k,v){revisionStorage.setItem(k,JSON.stringify(v))}
 function resetNotice(){revisionStorage.setItem(resetKey,String(Date.now())+'-'+Math.random())}
 function clearMilestone(id){const m=obj(getStore(milestoneKey,{}));delete m[id];write(milestoneKey,m)}
 function clearEvents(id,types=null){const a=getStore(activityKey,[]);write(activityKey,Array.isArray(a)?a.filter(e=>e.id!==id||(types&&!types.includes(e.type))):[])}
 function resetTopic(id){
  const t=modules.flatMap(m=>m.topics).find(t=>t.id===id);if(!t)return false;refresh();
  const c=obj(getStore('ocr-physics-confidence-v1',{})),m=obj(getStore('ocr-physics-mastered-v1',{}));
  delete c[id];for(const card of cardsForTopic(t)){delete m[card.id];delete recall[card.id]}
  for(const q of (window.PHYSICS_EXAM?.[id]||[]))delete exams[q.id];delete visits[id];
  write('ocr-physics-confidence-v1',c);write('ocr-physics-mastered-v1',m);write(K.visits,visits);write(K.recall,recall);write(K.exams,exams);
  const last=obj(getStore('ocr-physics-last-topic-v1',{}));for(const key of Object.keys(last)){if(last[key]===id)delete last[key]}write('ocr-physics-last-topic-v1',last);
  if(resume()?.topicId===id)revisionStorage.removeItem(K.last);
  clearMilestone(id);clearEvents(id);confidence=c;mastered=m;resetNotice();return true;
 }
 function resetConfidence(id){
  if(!validTopics.has(id))return false;const c=obj(getStore('ocr-physics-confidence-v1',{}));delete c[id];write('ocr-physics-confidence-v1',c);confidence=c;clearMilestone(id);clearEvents(id,['confidence','exam-ready']);resetNotice();return true;
 }
 function resetStudied(id){
  if(!validTopics.has(id))return false;refresh();if(visits[id])delete visits[id].studied;write(K.visits,visits);clearMilestone(id);clearEvents(id,['studied','exam-ready']);resetNotice();return true;
 }
 function explicitStudied(id){refresh();return !!visits[id]?.studied}
 function resetCard(id){
  const card=allCards.find(c=>c.id===id);if(!card)return false;refresh();const m=obj(getStore('ocr-physics-mastered-v1',{}));delete m[id];delete recall[id];
  write('ocr-physics-mastered-v1',m);write(K.recall,recall);mastered=m;clearMilestone(card.topicId||card.id);clearEvents(card.topicId||card.id,['exam-ready']);resetNotice();return true;
 }
 function resetExam(id){
  const q=examIds.get(id);if(!q)return false;refresh();delete exams[id];write(K.exams,exams);clearMilestone(q.topicId);clearEvents(q.topicId,['exam-ready']);resetNotice();return true;
 }
 function cardRecord(id){refresh();return !!mastered[id]||!!recall[id]}
 function resetProgress(scope){
  if(!['past','exam','all'].includes(scope))throw Error('Choose what to reset.');
  if(scope==='past'||scope==='all'){revisionStorage.removeItem('ocr-physics-past-attempts-v1');revisionStorage.removeItem('ocr-physics-past-drafts-v1')}
  if(scope==='exam'||scope==='all'){
   revisionStorage.removeItem(K.exams);revisionStorage.removeItem(milestoneKey);
   if(scope==='exam'){const a=getStore(activityKey,[]);write(activityKey,Array.isArray(a)?a.filter(e=>!['exam','exam-ready'].includes(e.type)):[])}
  }
  if(scope==='all'){
   for(const k of [K.visits,K.recall,K.last,'ocr-physics-confidence-v1','ocr-physics-mastered-v1','ocr-physics-last-topic-v1',activityKey,'ocr-waves-mastered-v1'])revisionStorage.removeItem(k);
   // Suppress legacy Waves migration after the deliberate reset.
   write('ocr-physics-wave-import-v1',true);confidence={};mastered={};
  }
  refresh();resetNotice();
 }
 function backup(){refresh();return {format:'ocr-physics-progress',version:2,created:now(),course:getStore('ocr-physics-course','all'),confidence:obj(getStore('ocr-physics-confidence-v1',{})),mastered:obj(getStore('ocr-physics-mastered-v1',{})),visits,recall,exams,activity:getStore('ocr-physics-activity-v1',[]),plan:getStore('ocr-physics-plan-v1',null),last:getStore('ocr-physics-last-topic-v1',{}),resume:resume(),pastPapers:window.PastPaperStore?.backup()}}
 function mergeBackup(b){if(!b||b.format!=='ocr-physics-progress'||b.version!==2)throw Error('Not a supported Physics revision backup.');refresh();
 const knownConf=obj(getStore('ocr-physics-confidence-v1',{})),knownMaster=obj(getStore('ocr-physics-mastered-v1',{}));
 let imported=0;for(const [id,value] of Object.entries(obj(b.confidence)))if(validTopics.has(id)&&['red','amber','green'].includes(value)&&!knownConf[id])knownConf[id]=value;
 for(const [id,value] of Object.entries(obj(b.mastered)))if(cardIds.has(id)&&value===true&&!knownMaster[id]){knownMaster[id]=true;imported++}
 for(const [id,v] of Object.entries(obj(b.visits)))if(validTopics.has(id)&&v&&typeof v==='object'){let old=obj(visits[id]);visits[id]={opened:old.opened||String(v.opened||now()),last:String(old.last||'')>String(v.last||'')?old.last:String(v.last||now()),studied:old.studied||((typeof v.studied==='string')?v.studied:null)}}
 for(const [id,v] of Object.entries(obj(b.recall)))if(cardIds.has(id)&&v&&['good','again'].includes(v.grade)&&dateOk(v.due)&&typeof v.last==='string'&&v.last>String(recall[id]?.last||'')){recall[id]={grade:v.grade,last:v.last,due:v.due,streak:Math.max(0,Math.min(1000,Number(v.streak)||0)),lapses:Math.max(0,Math.min(1000,Number(v.lapses)||0))}}
 for(const [id,v] of Object.entries(obj(b.exams))){const q=examIds.get(id);if(q&&v&&Number.isInteger(v.score)&&v.score>=0&&v.score<=q.marks&&typeof v.updated==='string'&&v.updated>String(exams[id]?.updated||''))exams[id]={score:v.score,max:q.marks,best:Math.max(v.score,Math.min(q.marks,Number(v.best)||0)),attempts:Math.max(1,Math.floor(Number(v.attempts)||1)),type:q.type,updated:v.updated}}
 let logs=getStore('ocr-physics-activity-v1',[]);if(!Array.isArray(logs))logs=[];const sig=x=>JSON.stringify([x.id,x.type,x.date,x.becameReady,x.timestamp||'']);const seen=new Set(logs.map(sig));for(const e of Array.isArray(b.activity)?b.activity.slice(-2000):[])if(e&&validTopics.has(e.id)&&dateOk(e.date)&&['confidence','mastered','practice','studied','recall','exam','exam-ready'].includes(e.type)&&!seen.has(sig(e))){logs.push({id:e.id,type:e.type,date:e.date,becameReady:!!e.becameReady});seen.add(sig(e))}
 setStore('ocr-physics-confidence-v1',knownConf);setStore('ocr-physics-mastered-v1',knownMaster);setStore(K.visits,visits);setStore(K.recall,recall);setStore(K.exams,exams);setStore('ocr-physics-activity-v1',logs.slice(-2000));if(!getStore('ocr-physics-course',null)&&courseNames[b.course])setStore('ocr-physics-course',b.course);
 const bp=b.plan;if(!getStore('ocr-physics-plan-v1',null)&&bp&&dateOk(bp.exam)&&dateOk(bp.target)&&Array.isArray(bp.days)&&Number.isFinite(bp.minutes)&&bp.minutes>=5&&bp.minutes<=600&&Number.isFinite(bp.perTopic)&&bp.perTopic>=5&&bp.perTopic<=180)setStore('ocr-physics-plan-v1',{exam:bp.exam,target:bp.target,days:bp.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6),minutes:bp.minutes,perTopic:bp.perTopic});
 if(!getStore(K.last,null)&&validTopics.has(b.resume?.topicId))setStore(K.last,{topicId:b.resume.topicId,mode:['learn','sheet','quiz','exam'].includes(b.resume.mode)?b.resume.mode:'learn',date:String(b.resume.date||now())});
 window.PastPaperStore?.mergeBackup(b.pastPapers);confidence=knownConf;mastered=knownMaster;return imported;
 }
 window.StudyEngine={refresh,visit,studied,markStudied,known,due,isNew,queueCards,storeReview,resetRecall,milestone,recordExam,examStats,topicStats,summary,examRecord,resume,recommend,backup,mergeBackup,resetTopic,resetConfidence,resetStudied,explicitStudied,resetCard,resetExam,cardRecord,resetProgress};
})();
