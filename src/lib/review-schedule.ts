// Optional local-only, self-reported review schedule. Dates are local calendar days.
export const REVIEW_KEY='learn:review-schedule:v1';
export const REVIEW_EVENT='learn:review-schedule';
export const intervals=[1,3,7,14,30,60] as const;
export type ReviewEntry={stage:number;due:string;last:string};
export type ReviewSchedule=Record<string,ReviewEntry>;
let fallback:ReviewSchedule={};
let volatile=false;

export function localDay(date=new Date()):string{
  return [String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function validDay(value:unknown):value is string{
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const [y,m,d]=value.split('-').map(Number);
  const date=new Date(y,m-1,d,12);
  return localDay(date)===value;
}
export function addLocalDays(day:string,days:number):string{
  if(!validDay(day))throw new Error('Invalid calendar day');
  const [y,m,d]=day.split('-').map(Number);
  const date=new Date(y,m-1,d,12);
  date.setDate(date.getDate()+days);
  return localDay(date);
}
export function nextReview(previous:ReviewEntry|undefined,grade:'good'|'again',today=localDay()):ReviewEntry{
  // Early or repeated practice cannot accelerate the interval.
  if(grade==='good'&&previous&&previous.due>today)return previous;
  const stage=grade==='again'||!previous?0:Math.min(previous.stage+1,intervals.length-1);
  return {stage,due:addLocalDays(today,intervals[stage]),last:today};
}
export function parseReviewSchedule(raw:string|null):ReviewSchedule{
  try{
    const parsed:unknown=JSON.parse(raw??'{}');
    if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return {};
    const entries=Object.entries(parsed).filter(([id,value])=>{
      if(!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)||!value||typeof value!=='object')return false;
      const e=value as Partial<ReviewEntry>;
      return Number.isInteger(e.stage)&&e.stage!>=0&&e.stage!<intervals.length&&validDay(e.due)&&validDay(e.last)&&e.due===addLocalDays(e.last,intervals[e.stage!]);
    });
    return Object.fromEntries(entries) as ReviewSchedule;
  }catch{return {};}
}
export function readReviewSchedule():ReviewSchedule{
  if(!volatile){try{fallback=parseReviewSchedule(window.localStorage.getItem(REVIEW_KEY));}catch{volatile=true;}}
  return {...fallback};
}
export function updateReviewSchedule(id:string,grade:'good'|'again'|'clear',today=localDay()):boolean{
  const next=readReviewSchedule();
  if(grade==='clear')delete next[id];else next[id]=nextReview(next[id],grade,today);
  fallback=next;
  if(!volatile){
    try{
      if(Object.keys(next).length)window.localStorage.setItem(REVIEW_KEY,JSON.stringify(next));else window.localStorage.removeItem(REVIEW_KEY);
    }catch{volatile=true;}
  }
  window.dispatchEvent(new Event(REVIEW_EVENT));
  return !volatile;
}
