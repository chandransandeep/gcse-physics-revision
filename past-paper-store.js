/* Official paper practice is separate from topic readiness. Only marks and answer
   letters are retained in finished history. Unfinished answers stay on this device. */
(() => {
 const papers=window.PHYSICS_PAST_PAPERS, D='ocr-physics-past-drafts-v1', A='ocr-physics-past-attempts-v1';
 const paper=id=>papers.find(p=>p.id===id);
 const records=()=>{const r=getStore(A,[]);return Array.isArray(r)?r:[]};
 const drafts=()=>{const r=getStore(D,{});return r&&typeof r==='object'&&!Array.isArray(r)?r:{}};
 const draft=id=>drafts()[id]||null;
 const history=id=>records().filter(r=>r.paperId===id).sort((a,b)=>b.finishedAt-a.finishedAt);
 const save=d=>{const ds=drafts();ds[d.paperId]=d;revisionStorage.setItem(D,JSON.stringify(ds));return d};
 const remove=id=>{const ds=drafts();delete ds[id];revisionStorage.setItem(D,JSON.stringify(ds))};
 const create=(p,mode)=>{const t=Date.now();return save({paperId:p.id,id:p.id+'-'+t+'-'+Math.random().toString(36).slice(2,8),mode,startedAt:t,deadline:mode==='timed'?t+p.minutes*60000:null,stage:'answer',current:1,answers:{},onPaper:{},flags:{},scores:{}})};
 const scoreMC=(p,d)=>Array.from({length:p.mc},(_,i)=>d.answers[i+1]===p.key[i]?1:0).reduce((a,b)=>a+b,0);
 const questions=p=>[...Array.from({length:p.mc},(_,i)=>({q:i+1,m:1,mc:true})),...p.written];
 const answered=(d,q)=>Boolean(d.onPaper[q]||String(d.answers[q]||'').trim());
 const finish=(p,d)=>{if(d.stage==='answer'){d.stage='mark';d.submittedAt=Math.min(Date.now(),d.deadline||Infinity);save(d)}return d};
 const markReady=(p,d)=>p.written.every(q=>Number.isInteger(d.scores[q.q])&&d.scores[q.q]>=0&&d.scores[q.q]<=q.m);
 const score=(p,d)=>scoreMC(p,d)+p.written.reduce((a,q)=>a+(Number.isInteger(d.scores[q.q])?d.scores[q.q]:0),0);
 const storeRecords=rs=>revisionStorage.setItem(A,JSON.stringify(rs.sort((a,b)=>b.finishedAt-a.finishedAt).slice(0,150)));
 function complete(p,d){
   if(d.stage!=='mark'||!markReady(p,d))throw Error('Enter a valid mark for every written question.');
   const rec={id:d.id,paperId:p.id,mode:d.mode,finishedAt:Date.now(),elapsed:Math.max(0,Math.round((d.submittedAt-d.startedAt)/1000)),mc:scoreMC(p,d),score:score(p,d),total:p.total,answers:Object.fromEntries(Array.from({length:p.mc},(_,i)=>[i+1,d.answers[i+1]||''])),written:{...d.scores}};
   storeRecords([rec,...records().filter(r=>r.id!==rec.id)]);remove(p.id);return rec;
 }
 function deleteAttempt(paperId,id){if(!paper(paperId))return false;const rs=records(),next=rs.filter(r=>!(r.paperId===paperId&&r.id===id));if(next.length===rs.length)return false;storeRecords(next);revisionStorage.setItem('ocr-physics-reset-v1',String(Date.now())+'-'+Math.random());return true}
 function discardDraft(id){if(!paper(id)||!draft(id))return false;remove(id);revisionStorage.setItem('ocr-physics-reset-v1',String(Date.now())+'-'+Math.random());return true}
 const matching=(c=course)=>papers.filter(p=>c==='all'?p.code==='J249':p.code==='J250'&&p.tier.toLowerCase()===c);
 function summary(ps=papers){const ids=new Set(ps.map(p=>p.id)),rs=records().filter(r=>ids.has(r.paperId)).sort((a,b)=>b.finishedAt-a.finishedAt);return {available:ps.length,attempted:new Set(rs.map(r=>r.paperId)).size,attempts:rs.length,latest:rs[0]||null,records:rs,inProgress:ps.filter(p=>draft(p.id)).length}}
 function cleanRecord(r){const p=paper(r?.paperId);if(!p||typeof r.id!=='string'||r.id.length>100||!['timed','untimed'].includes(r.mode)||!Number.isFinite(r.finishedAt)||r.finishedAt<0)return null;const answers={},written={};for(let q=1;q<=p.mc;q++){const a=r.answers?.[q];answers[q]=typeof a==='string'&&/^[ABCD]$/.test(a)?a:''}for(const q of p.written){const v=r.written?.[q.q];if(!Number.isInteger(v)||v<0||v>q.m)return null;written[q.q]=v}const mc=scoreMC(p,{answers});return {id:r.id,paperId:p.id,mode:r.mode,finishedAt:r.finishedAt,elapsed:Math.max(0,Math.min(999999,Number(r.elapsed)||0)),mc,score:mc+Object.values(written).reduce((a,b)=>a+b,0),total:p.total,answers,written}}
 function mergeBackup(b){if(!b||!Array.isArray(b.attempts))return;const map=new Map(records().map(r=>[r.id,r]));for(const record of b.attempts.slice(0,150)){const r=cleanRecord(record);if(r&&!map.has(r.id))map.set(r.id,r)}storeRecords([...map.values()])}
 window.PastPaperStore={papers,paper,draft,save,remove,create,history,questions,answered,finish,scoreMC,score,markReady,complete,deleteAttempt,discardDraft,summary,matching,backup:()=>({attempts:records()}),mergeBackup};
})();
