/* Date-only revision planner. UTC day numbers avoid DST and time-zone arithmetic errors. */
(function(root){
  const DAY=86400000;
  const pad=n=>String(n).padStart(2,'0');
  function localDate(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const [y,m,d]=s.split('-').map(Number),v=Date.UTC(y,m-1,d);return new Date(v).toISOString().slice(0,10)===s?v/DAY:null}
  const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
  const weekday=n=>new Date(n*DAY).getUTCDay();
  const dateLabel=(date,full=false)=>{const n=day(date);return n===null?'Not set':new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',...(full?{year:'numeric'}:{}),timeZone:'UTC'}).format(n*DAY)};
  const ready=t=>typeof t.examReady==='boolean'?t.examReady:t.rating==='green'&&!!t.mastered;
  const started=t=>!!t.covered||!!t.visited||!!t.rating||!!t.mastered||Number(t.practiceMastered)>0;
  function stats(items){let s={total:items.length,ready:0,started:0,mastered:0,red:0,amber:0,green:0,unrated:0};for(const t of items){s[t.rating&&['red','amber','green'].includes(t.rating)?t.rating:'unrated']++;if(ready(t))s.ready++;if(started(t))s.started++;if(t.mastered)s.mastered++}s.left=s.total-s.ready;s.notStarted=s.total-s.started;s.percent=s.total?Math.round(100*s.ready/s.total):0;return s}
  function priority(t){return ({red:0,amber:1,green:3})[t.rating]??2}
  function build(items,settings,today=localDate()){
    let remaining=items.filter(t=>!ready(t)).sort((a,b)=>priority(a)-priority(b)||(Number(a.mastered)-Number(b.mastered))||(Number(b.due||0)-Number(a.due||0))||a.order-b.order);
    const result={remaining,remainingCount:remaining.length,valid:false,sessions:[],examDays:null,studyDays:0,requiredPerDay:0,requiredMinutes:0,capacity:0,overCapacity:false,todayScheduled:false,todayCompleted:0,todayTarget:0,todayRemaining:0};
    let start=day(today),exam=day(settings.exam),finish=day(settings.target);
    if(exam===null||finish===null)return {...result,message:'Set an exam date and target finish date to generate your plan.'};
    if(start===null)return {...result,message:'The current date could not be read.'};
    result.examDays=exam-start;result.targetDays=finish-start;
    if(finish>exam)return {...result,message:'Your target completion date must be on or before the exam date.'};
    if(exam<start)return {...result,message:'Your exam date has passed. Set a new exam date.'};
    if(finish<start)return {...result,message:'Your target completion date has passed. Choose a new target date.'};
    if(finish-start>730)return {...result,message:'Choose a target date within the next two years.'};
    let days=new Set((settings.days||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=6));
    let minutes=Number(settings.minutes),per=Number(settings.perTopic);
    if(!days.size)return {...result,message:'Choose at least one study day each week.'};
    if(!Number.isFinite(minutes)||!Number.isFinite(per)||minutes<=0||per<=0)return {...result,message:'Enter a positive daily study time and time per topic.'};
    let dates=[];for(let n=start;n<=finish;n++)if(days.has(weekday(n)))dates.push(n);
    result.studyDays=dates.length;result.capacity=Math.floor(minutes/per);result.estimate=per;result.totalMinutes=remaining.length*per;
    if(!remaining.length)return {...result,valid:true,message:'All selected topics are revision-ready. Use the remaining time for review and practice papers.',finishDate:null};
    if(!dates.length)return {...result,message:'No selected study days fall before your target date. Add a study day or extend the target.'};
    result.todayScheduled=dates[0]===start;
    const doneToday=result.todayScheduled?Math.min(items.length-remaining.length,Math.max(0,Math.floor(Number(settings.completedToday)||0))):0;
    result.todayCompleted=doneToday;
    let required=Math.ceil((remaining.length+doneToday)/dates.length);
    if(result.todayScheduled&&doneToday>required&&dates.length>1)required=Math.ceil(remaining.length/(dates.length-1));
    result.requiredPerDay=required;
    result.requiredMinutes=required*per;
    const availableCapacity=result.todayScheduled?Math.max(0,result.capacity-doneToday)+(dates.length-1)*result.capacity:dates.length*result.capacity;
    result.overCapacity=remaining.length>availableCapacity;
    let pos=0;
    for(let i=0;i<dates.length&&pos<remaining.length;i++){
      let count=Math.ceil((remaining.length-pos)/(dates.length-i));
      if(i===0&&result.todayScheduled){
        count=Math.min(remaining.length,Math.max(0,required-doneToday));
        result.todayTarget=Math.max(required,doneToday);
        result.todayRemaining=count;
      }
      if(!count)continue;
      const assigned=remaining.slice(pos,pos+count);pos+=count;
      result.sessions.push({date:iso(dates[i]),topics:assigned,minutes:count*per});
    }
    result.finishDate=result.sessions.length?result.sessions[result.sessions.length-1].date:null;
    result.valid=true;result.message=result.overCapacity?'Your target requires more daily study time than you have allowed. The schedule below shows the pace needed to meet it.':'Your plan fits the selected study days and daily time budget.';
    return result;
  }
  root.RevisionPlanner={localDate,day,iso,weekday,dateLabel,ready,started,stats,priority,build};
})(typeof window!=='undefined'?window:globalThis);
