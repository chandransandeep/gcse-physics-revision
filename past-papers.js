(() => {
 const S=PastPaperStore, E=esc, el=$;
 let p=null,d=null,result=null,doc='question',showPDF=false,viewerStage=null,widePDF=false;
 const frames=new Map(),rotations=new Map();
 const date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 const pct=r=>Math.round(r.score/r.total*100);
 const name=p=>p.year+' · Paper '+p.paper;
 const qualification=p=>p.code==='J249'?'Triple Physics':'Combined Science';
 const selected=()=>{const [code,tier]=el('paperCourse').value.split('-');return S.papers.filter(x=>x.code===code&&x.tier===tier)};
 const stat=(n,label)=>'<div class="pp-stat"><strong>'+E(n)+'</strong><small>'+E(label)+'</small></div>';
 const error=e=>alert('Could not save on this device. Check that browser storage is available. '+e.message);
 function safely(fn){try{fn()}catch(e){error(e)}}
 function catalogue(){
   const ps=selected(),st=S.summary(ps),year=el('paperYear').value;
   el('catalogueStats').innerHTML=stat(st.attempted+'/'+st.available,'Papers completed')+stat(st.inProgress,'In progress')+stat(st.latest?pct(st.latest)+'%':'—','Latest result');
   el('paperGrid').innerHTML=ps.filter(x=>year==='all'||String(x.year)===year).sort((a,b)=>b.year-a.year||a.paper-b.paper).map(x=>{
     const h=S.history(x.id),draft=S.draft(x.id),best=h.length?Math.max(...h.map(pct)):null;
     return '<article class="card pp-paper-card"><span class="pp-tag">'+E(x.code)+' · '+E(x.tier)+'</span><h2>'+E(name(x))+'</h2><div class="pp-meta"><span class="pp-chip">'+x.minutes+' min</span><span class="pp-chip">'+x.total+' marks</span><span>'+x.mc+' multiple choice</span></div><div class="pp-progress-text">'+(draft?(draft.stage==='mark'?'Awaiting marking':'Session saved'):h.length?'Best '+best+'% · Latest '+h[0].score+'/'+x.total:'Not started')+'</div><div class="pp-actions"><button class="pp-primary" data-start="'+x.id+'">'+(draft?'Resume paper':h.length?'Practise again':'Start paper')+'</button><a class="pp-link" data-paper-url="'+E(x.question)+'" href="'+E(PaperOffline.url(x.question))+'" target="_blank" rel="noopener">View PDF ↗</a>'+(h.length?'<button class="pp-link" data-result="'+x.id+'">Results ('+h.length+')</button>':'')+(draft?'<button class="pp-danger" data-discard="'+x.id+'">Discard session</button>':'')+'</div><div class="pp-offline-row"><span data-paper-offline-status="'+E(x.id)+'">Checking PDFs…</span><button type="button" class="pp-link" data-offline-paper="'+E(x.id)+'">Save offline</button></div></article>';
   }).join('');PaperOffline.renderCards();
 }
 function showCatalogue(){p=null;d=null;result=null;el('paperSession').hidden=true;el('paperCatalogue').hidden=false;clearViewer();catalogue();history.replaceState(null,'',location.pathname);window.scrollTo(0,0)}
 function start(id,force=false){
   p=S.paper(id);if(!p)return;d=S.draft(id);if(force&&d&&!confirm('Replace your unfinished practice session?'))return;
   if(!d||force)d=S.create(p,el('paperMode').value);
   if(d.stage==='answer'&&d.deadline&&Date.now()>=d.deadline)S.finish(p,d);
   result=null;showSession();if(d.stage==='mark')renderMark();else renderAnswer();
 }
 function showResult(id,r){
   p=S.paper(id);d=null;result=r||S.history(id)[0];if(!p||!result)return;
   showSession();renderResult();
 }
 function showSession(){
   clearViewer();el('paperCatalogue').hidden=true;el('paperSession').hidden=false;
   el('sessionMeta').textContent=qualification(p)+' · '+p.tier+' · '+p.code;
   el('sessionTitle').textContent=name(p)+' · '+p.total+' marks';
   history.replaceState(null,'','?id='+encodeURIComponent(p.id));window.scrollTo(0,0);
 }
 function documents(){
   const docs=[{id:'question',label:'Question paper',title:'Official OCR question paper',url:p.question}];
   p.extras.forEach((extra,i)=>docs.push({id:'extra-'+i,label:extra.label==='OCR equation / data sheet'?'Equation / data sheet':extra.label==='Additional equation sheet'?'Extra equation sheet':extra.label,title:extra.label,url:extra.url}));
   if(d?.stage==='mark'||result)docs.push({id:'mark',label:'Mark scheme',title:'Official OCR mark scheme',url:p.mark});
   return docs;
 }
 function clearViewer(){
   frames.clear();rotations.clear();el('pdfViewport').replaceChildren();viewerStage=null;showPDF=false;widePDF=false;el('pdfArea').hidden=true;el('paperWorkspace').classList.remove('pdf-wide');el('expandPDF').setAttribute('aria-pressed','false');el('expandPDF').textContent='Widen PDF';el('showDocument').textContent='Show PDF here';
 }
 function fitPDF(){
   if(!showPDF)return;const frame=frames.get(doc);if(!frame)return;
   const box=el('pdfViewport'),angle=rotations.get(doc)||0,sideways=angle%180!==0;
   frame.style.width=(sideways?box.clientHeight:box.clientWidth)+'px';
   frame.style.height=(sideways?box.clientWidth:box.clientHeight)+'px';
   frame.style.transform='translate(-50%, -50%) rotate('+angle+'deg)';
   el('rotationLabel').textContent=((angle%360+360)%360)+'°';
 }
 function displayPDF(){
   el('pdfArea').hidden=!showPDF;el('showDocument').textContent=showPDF?'Hide PDF':'Show PDF here';
   if(!showPDF)return;
   const active=documents().find(x=>x.id===doc);if(!active)return;
   if(!frames.has(doc)){
     const frame=document.createElement('iframe');frame.title=active.title;frame.src=PaperOffline.url(active.url);el('pdfViewport').appendChild(frame);frames.set(doc,frame);
   }
   for(const [id,frame] of frames)frame.hidden=id!==doc;
   fitPDF();
 }
 function setDocument(type,open=false){
   const ds=documents(),active=ds.find(x=>x.id===type)||ds[0];doc=active.id;el('documentTitle').textContent=active.title;el('openDocument').dataset.paperUrl=active.url;el('openDocument').href=PaperOffline.url(active.url);
   el('documentTabs').innerHTML=ds.map(x=>'<button type="button" data-doc="'+E(x.id)+'" aria-pressed="'+(doc===x.id)+'">'+E(x.label)+'</button>').join('');
   if(open)showPDF=true;displayPDF();
 }
 function stages(stage){
   for(const s of ['answer','mark','result'])el(s+'Stage').hidden=stage!==s;
   if(viewerStage!==stage){viewerStage=stage;setDocument(stage==='answer'?'question':'mark',showPDF||window.innerWidth>740)}
 }
 function updateStatus(){
   if(!p||!d)return;
   const qs=S.questions(p),n=qs.filter(q=>S.answered(d,q.q)).length;
   el('sessionStatus').textContent=d.stage==='answer'?n+' / '+qs.length+' main questions recorded · '+(d.mode==='timed'?'Timed exam':'Untimed practice'):'Marking · '+p.written.filter(q=>Number.isInteger(d.scores[q.q])).length+' / '+p.written.length+' written questions marked';
   el('sessionBar').style.width=(d.stage==='answer'?100*n/qs.length:100*(p.mc+p.written.filter(q=>Number.isInteger(d.scores[q.q])).length)/qs.length)+'%';
 }
 function nav(){
   el('questionNav').innerHTML=S.questions(p).map(q=>'<button type="button" data-q="'+q.q+'" class="'+(S.answered(d,q.q)?'done ':'')+(d.flags[q.q]?'flagged':'')+'" aria-current="'+(q.q===d.current)+'" aria-label="Question '+q.q+(S.answered(d,q.q)?', answered':'')+(d.flags[q.q]?', flagged':'')+'">'+q.q+'</button>').join('');
 }
 function timer(){
   if(!p||!d||d.stage!=='answer')return;
   el('timerBox').classList.remove('urgent');
   if(!d.deadline){el('timerLabel').textContent='Practice mode';el('timerValue').textContent='Untimed';return}
   const sec=Math.max(0,Math.ceil((d.deadline-Date.now())/1000));
   el('timerLabel').textContent='Time left';el('timerValue').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');el('timerBox').classList.toggle('urgent',sec<=300);
   if(!sec)safely(()=>{S.finish(p,d);renderMark()});
 }
 function renderAnswer(){stages('answer');renderQuestion();timer()}
 function renderQuestion(){
   if(d.stage!=='answer')return;
   const qs=S.questions(p),i=qs.findIndex(q=>q.q===d.current),q=qs[i]||qs[0];d.current=q.q;
   el('currentQuestion').innerHTML='<div class="pp-meta"><span class="pp-tag">Section '+(q.mc?'A · Multiple choice':'B · Written')+'</span><span>'+q.m+' mark'+(q.m===1?'':'s')+'</span></div><h2>Question '+q.q+'</h2><p class="sub">'+(q.mc?'Read question '+q.q+' in the official PDF, then select your answer.':'Answer every subpart of question '+q.q+'. Use the paper for calculations, graphs or diagrams.')+'</p>'+(q.page?'<a class="pp-tag" href="'+E(PaperOffline.url(p.question))+'#page='+q.page+'" target="_blank" rel="noopener">Open question page '+q.page+' ↗</a>':'')+
    (q.mc?'<div class="pp-choice-grid">'+['A','B','C','D'].map(a=>'<button type="button" data-choice="'+a+'" aria-pressed="'+(d.answers[q.q]===a)+'">'+a+'</button>').join('')+'</div>':'<textarea id="paperAnswer" aria-label="Your written answer" maxlength="1800" rows="5" placeholder="Type your answer or notes here…">'+E(d.answers[q.q]||'')+'</textarea><label class="pp-check"><input id="onPaper" type="checkbox" '+(d.onPaper[q.q]?'checked':'')+'> I answered this question on paper</label>')+
    '<button type="button" class="pp-clear" id="clearAnswer">Clear answer</button>';
   el('previousQ').disabled=i<=0;el('nextQ').disabled=i>=qs.length-1;el('flagQ').textContent=d.flags[q.q]?'⚑ Unflag':'⚑ Flag';el('flagQ').setAttribute('aria-pressed',String(!!d.flags[q.q]));
   el('currentQuestion').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>safely(()=>{d.answers[q.q]=b.dataset.choice;S.save(d);renderQuestion()}));
   if(!q.mc){el('paperAnswer').oninput=e=>safely(()=>{d.answers[q.q]=e.target.value;S.save(d);nav();updateStatus()});el('onPaper').onchange=e=>safely(()=>{d.onPaper[q.q]=e.target.checked;S.save(d);nav();updateStatus()})}
   el('clearAnswer').onclick=()=>safely(()=>{delete d.answers[q.q];delete d.onPaper[q.q];S.save(d);renderQuestion()});
   nav();updateStatus();
 }
 function next(delta){if(!d||d.stage!=='answer')return;const qs=S.questions(p),i=qs.findIndex(q=>q.q===d.current);if(qs[i+delta]){d.current=qs[i+delta].q;S.save(d);renderQuestion()}}
 function mcHTML(answers){return Array.from({length:p.mc},(_,i)=>{const a=answers[i+1]||'—',c=p.key[i];return '<div class="pp-mc-result '+(a===c?'':'wrong')+'"><strong>Q'+(i+1)+'</strong><span>'+E(a)+' / '+c+'</span></div>'}).join('')}
 function updateMarks(){
   const n=p.written.filter(q=>Number.isInteger(d.scores[q.q])).length;
   el('markScore').innerHTML='<strong>'+S.score(p,d)+' / '+p.total+'</strong><span>'+S.scoreMC(p,d)+' / '+p.mc+' multiple-choice marks · '+n+'/'+p.written.length+' written questions marked</span>';
   el('savePaper').disabled=!S.markReady(p,d);el('markMessage').textContent=!S.markReady(p,d)?'Enter every written question’s mark to save the result.':'All marks entered. Save your result.';updateStatus();
 }
 function renderMark(){
   stages('mark');el('timerBox').classList.remove('urgent');el('timerLabel').textContent='Exam stage';el('timerValue').textContent='Marking';
   el('mcResults').innerHTML=mcHTML(d.answers);el('writtenMarks').innerHTML=p.written.map(q=>'<div class="pp-mark-row"><label for="mark-'+q.q+'">Question '+q.q+' · / '+q.m+' <input id="mark-'+q.q+'" data-mark="'+q.q+'" type="number" inputmode="numeric" min="0" max="'+q.m+'" step="1" value="'+(d.scores[q.q]??'')+'" placeholder="—" aria-label="Question '+q.q+' marks out of '+q.m+'"></label><details><summary>Your answer'+(d.onPaper[q.q]?' (on paper)':'')+'</summary><pre>'+E(d.answers[q.q]||'No typed answer.')+'</pre></details></div>').join('');
   el('writtenMarks').querySelectorAll('input').forEach(input=>input.oninput=()=>safely(()=>{const q=Number(input.dataset.mark),v=input.valueAsNumber;if(input.value!==''&&input.validity.valid&&Number.isInteger(v)){d.scores[q]=v;input.removeAttribute('aria-invalid')}else{delete d.scores[q];if(input.value!=='')input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid')}S.save(d);updateMarks()}));updateMarks();
 }
 function renderResult(){
   stages('result');el('timerBox').classList.remove('urgent');el('timerLabel').textContent='Result';el('timerValue').textContent=pct(result)+'%';
   el('sessionStatus').textContent='Completed '+date(result.finishedAt)+' · '+(result.mode==='timed'?'Timed':'Untimed');el('sessionBar').style.width='100%';
   const h=S.history(p.id);
   el('paperResult').innerHTML='<div class="pp-score"><strong>'+result.score+' / '+p.total+' · '+pct(result)+'%</strong><span>Section A: '+result.mc+'/'+p.mc+' · Section B: '+(result.score-result.mc)+'/'+(p.total-p.mc)+'</span></div><h3>Multiple-choice review</h3><p class="sub">Your answer / correct answer</p><div class="pp-mc-results">'+mcHTML(result.answers)+'</div><h3>Written question breakdown</h3>'+p.written.map(q=>'<div class="pp-result-row"><a href="'+E(PaperOffline.url(p.question))+'#page='+q.page+'" target="_blank" rel="noopener">Question '+q.q+' ↗</a><strong>'+result.written[q.q]+'/'+q.m+'</strong></div>').join('')+'<h3>Attempt history</h3>'+h.map(r=>'<div class="pp-result-row"><span>'+date(r.finishedAt)+' · '+E(r.mode)+'</span><button type="button" class="pp-clear" data-attempt="'+E(r.id)+'">'+r.score+'/'+p.total+' · '+pct(r)+'%</button><button class="pp-danger pp-remove" type="button" data-delete-attempt="'+E(r.id)+'">Remove</button></div>').join('');
   el('paperResult').querySelectorAll('[data-attempt]').forEach(b=>b.onclick=()=>{result=h.find(r=>r.id===b.dataset.attempt);renderResult()});
   el('paperResult').querySelectorAll('[data-delete-attempt]').forEach(b=>b.onclick=()=>safely(()=>{if(!confirm('Remove this single completed attempt? All other paper results and revision progress will be kept.'))return;S.deleteAttempt(p.id,b.dataset.deleteAttempt);const remaining=S.history(p.id);if(!remaining.length){showCatalogue();return}result=remaining.find(r=>r.id===result.id)||remaining[0];renderResult()}));
 }
 el('paperGrid').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.offlinePaper){PaperOffline.open(S.paper(b.dataset.offlinePaper));return}safely(()=>{if(b.dataset.start)start(b.dataset.start);if(b.dataset.result)showResult(b.dataset.result);if(b.dataset.discard&&confirm('Discard this unfinished paper session? Completed attempts and all other progress will be kept.')){S.discardDraft(b.dataset.discard);catalogue()}})};
 el('paperCourse').onchange=catalogue;el('paperYear').onchange=catalogue;
 el('backCatalogue').onclick=showCatalogue;el('questionNav').onclick=e=>{const b=e.target.closest('[data-q]');if(b)safely(()=>{d.current=Number(b.dataset.q);S.save(d);renderQuestion()})};
 el('nextQ').onclick=()=>safely(()=>next(1));el('previousQ').onclick=()=>safely(()=>next(-1));
 el('flagQ').onclick=()=>safely(()=>{d.flags[d.current]=!d.flags[d.current];S.save(d);renderQuestion()});
 el('finishPaper').onclick=()=>safely(()=>{const un=S.questions(p).filter(q=>!S.answered(d,q.q)).length;if(!confirm((un?un+' questions have no recorded answer. ':'')+'Finish this paper and reveal the answers?'))return;S.finish(p,d);renderMark();el('markStage').scrollIntoView({block:'start'})});
 el('zeroMarks').onclick=()=>safely(()=>{if(!confirm('Award zero to every unmarked written question?'))return;p.written.forEach(q=>{if(!Number.isInteger(d.scores[q.q]))d.scores[q.q]=0});S.save(d);renderMark()});
 el('savePaper').onclick=()=>safely(()=>{result=S.complete(p,d);d=null;renderResult();window.scrollTo(0,0)});
 el('tryAgain').onclick=()=>safely(()=>start(p.id,true));
 el('showDocument').onclick=()=>{showPDF=!showPDF;displayPDF()};
 el('documentTabs').addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(b)setDocument(b.dataset.doc,true)});
 function rotate(by){rotations.set(doc,((rotations.get(doc)||0)+by+360)%360);fitPDF()}
 el('rotateLeft').onclick=()=>rotate(-90);el('rotateRight').onclick=()=>rotate(90);
 el('resetRotation').onclick=()=>{rotations.set(doc,0);fitPDF()};
 el('expandPDF').onclick=()=>{widePDF=!widePDF;el('paperWorkspace').classList.toggle('pdf-wide',widePDF);el('expandPDF').setAttribute('aria-pressed',String(widePDF));el('expandPDF').textContent=widePDF?'Side-by-side':'Widen PDF';fitPDF()};
 window.addEventListener('resize',fitPDF);if(window.ResizeObserver)new ResizeObserver(fitPDF).observe(el('pdfViewport'));
 setInterval(timer,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)timer()});
 el('paperCourse').value=course==='all'?'J249-Higher':'J250-'+(course==='foundation'?'Foundation':'Higher');
 const id=new URLSearchParams(location.search).get('id'),initial=S.paper(id);if(initial)el('paperCourse').value=initial.code+'-'+initial.tier;catalogue();if(initial){if(S.draft(id))safely(()=>start(id));else if(S.history(id).length)showResult(id)}
 window.addEventListener('pageshow',()=>{PaperOffline.refresh();if(!p)catalogue();else timer()});
 window.addEventListener('paper-offline-change',()=>{PaperOffline.renderCards();if(p){const active=documents().find(x=>x.id===doc);if(active){el('openDocument').href=PaperOffline.url(active.url);const frame=frames.get(doc);if(frame&&frame.getAttribute('src')!==PaperOffline.url(active.url)){frame.src=PaperOffline.url(active.url)}}}});
})();
