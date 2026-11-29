import {orderedOptions,useAssessment} from './assessment';
export type Practice={question:string;options:string[];correct:number;explanation:string;hint:string};
export type Teaching={goal:string;practice:Practice;terms:string[][]};
export function LearningGoal({goal}:{goal:string}){
  return <div className="lesson-goal"><span>هدف یادگیری</span><p>{goal}</p></div>;
}
export function PracticeCheck({practice,nextLesson}:{practice:Practice;nextLesson?:{slug:string;label:string;category?:string}}){
  const a=useAssessment(),selected=a.selected;
  return <section id="applied-practice" tabIndex={-1} className="practice-check" aria-label="تمرین کاربردی"><span className="practice-kicker">تمرین کاربردی</span><h3>{practice.question}</h3>
    <div className="practice-options">{orderedOptions(practice.question,practice.options).map(({option,index:i})=><button key={i} type="button" className="practice-option" data-option-index={i} aria-pressed={selected===i} data-result={a.visible&&selected===i?(i===practice.correct?'correct':'retry'):undefined} onClick={()=>a.choose(i)}>{option}</button>)}</div>
    {a.presentation&&selected!==null&&!a.visible&&<button type="button" className="secondary assessment-reveal" onClick={a.reveal}>نمایش نتیجه</button>}
    {a.visible&&<div className="practice-feedback" role="status" data-correct={selected===practice.correct}><strong>{selected===practice.correct?'درست است! دلیل پاسخ را مرور کنید.':'دوباره فکر کنید.'}</strong><p>{selected===practice.correct?practice.explanation:practice.hint}</p>{selected===practice.correct&&nextLesson&&<a className="practice-next" href={import.meta.env.BASE_URL.replace(/\/$/,'')+'/concepts/'+(nextLesson.category??'networking')+'/'+nextLesson.slug+'/'}>درس بعدی: {nextLesson.label} ←</a>}{selected===practice.correct&&!nextLesson&&<p>این آخرین درس این سطح است؛ سناریوهای دیگر و واژه‌نامه را هم مرور کنید.</p>}</div>}
    {selected!==null&&<button type="button" className="secondary assessment-reset" onClick={a.reset}>پاسخ دوباره</button>}
  </section>;
}
