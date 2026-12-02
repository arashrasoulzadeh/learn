// Study status is a learner's self-report, not evidence of mastery.
export const STUDY_KEY='learn:study-progress:v1';
export const STUDY_EVENT='learn:study-progress';
export type StudyStatus='studied'|'review';
export type StudyProgress=Record<string,StudyStatus>;
let fallback:StudyProgress={};
let volatile=false;

export function parseStudyProgress(raw:string|null):StudyProgress{
  if(!raw)return {};
  try{
    const parsed:unknown=JSON.parse(raw);
    if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return {};
    return Object.fromEntries(Object.entries(parsed).filter(([id,value])=>
      /^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)&&(value==='studied'||value==='review')
    )) as StudyProgress;
  }catch{return {};}
}

export function readStudyProgress():StudyProgress{
  if(volatile)return {...fallback};
  try{fallback=parseStudyProgress(window.localStorage.getItem(STUDY_KEY));}
  catch{volatile=true;}
  return {...fallback};
}

export function setStudyStatus(id:string,status:StudyStatus|null):boolean{
  const next=readStudyProgress();
  if(status)next[id]=status;else delete next[id];
  fallback=next;
  if(!volatile){
    try{
      if(Object.keys(next).length)window.localStorage.setItem(STUDY_KEY,JSON.stringify(next));
      else window.localStorage.removeItem(STUDY_KEY);
    }catch{volatile=true;}
  }
  window.dispatchEvent(new Event(STUDY_EVENT));
  return !volatile;
}
