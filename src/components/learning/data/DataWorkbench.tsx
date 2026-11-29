import {useState} from 'react';
import {faNumber} from '../LabUI';
import type {Experiment,Frame} from './experiments';
import DataVisual from './DataVisual';
import PredictionPrompt from '../PredictionPrompt';
const operation=(s:string)=>{
 if(s.startsWith('UPDATE accounts'))return s.includes('-30')?'برداشت ۳۰ از A':'واریز ۳۰ به B';
 if(s==='COMMIT;')return 'ثبت تراکنش';
 if(s==='ROLLBACK;')return 'بازگرداندن تراکنش';
 if(s.startsWith('ERROR'))return 'ایجاد خطای واریز';
 if(s.startsWith('SCAN'))return 'بررسی ردیف '+faNumber(Number(s.split(' ').at(-1)));
 if(s.startsWith('INDEX compare'))return 'مقایسه کلید '+s.split(' ').at(-1);
 if(s.startsWith('READ L'))return 'خواندن برگ '+s.split(' ').at(-1);
 if(s.startsWith('QUERY S'))return 'خواندن '+s.split(' ').at(-1);
 if(s.includes('RETURN')||s.startsWith('MERGE'))return 'نمایش نتیجه';
 if(s.includes('LOCK'))return s;
 if(s.startsWith('acquire'))return 'درخواست اتصال '+s.slice(8,-1);
 if(s.startsWith('release'))return 'آزاد کردن اتصال';
 if(s.includes('timeout'))return 'پایان مهلت انتظار';
 if(s.startsWith('GET'))return 'خواندن قیمت';
 if(s.includes('UPDATE')||s.includes('updateOne'))return 'تغییر داده';
 if(s.includes('invalidate'))return 'حذف کش';
 if(s.includes('populate'))return 'پر کردن کش';
 if(s.includes('retry'))return 'خواندن دوباره';
 if(s.startsWith('APPLY'))return 'اعمال تغییر روی Replica';
 if(s.includes('SELECT')||s.includes('find'))return 'اجرای خواندن';
 return s;
};
const result=(frames:Frame[])=>frames.at(-1)!;
export default function DataWorkbench({slug,experiment:e,onPractice}:{slug:string;experiment:Experiment;onPractice:()=>void}){
 const [choice,setChoice]=useState<0|1>(0),[step,setStep]=useState(0),[completed,setCompleted]=useState<boolean[]>([false,false]),[compare,setCompare]=useState(false);
 const frames=e.run(choice),frame=frames[step],last=step===frames.length-1,previous=step>0?frames[step-1]:undefined;
 const select=(value:0|1)=>{setChoice(value);setStep(0);setCompare(false);};
 const advance=()=>{if(last)return;const next=step+1;setStep(next);if(next===frames.length-1)setCompleted(v=>v.map((done,i)=>i===choice?true:done));};
 return <section className="database-playground" aria-label="آزمایشگاه تعاملی داده">
  <header className="database-problem"><h2>{e.title}</h2><p>{e.problem}</p></header>
  <fieldset className="data-workbench-modes"><legend>{e.question}</legend>{e.choices.map((label,i)=><button type="button" className="secondary" key={label} aria-pressed={choice===i} onClick={()=>select(i===0?0:1)}>{label}{completed[i]&&<span className="database-done" aria-label="آزمایش کامل شده"> ✓</span>}</button>)}</fieldset>
  <div className="database-execution">
   <div className="database-action-panel">
    <div className="database-step-progress"><span>عملیات {faNumber(step+1)} از {faNumber(frames.length)}</span><div aria-hidden="true">{frames.map((_,i)=><i key={i} data-done={i<=step}/>)}</div></div>
    <div className="data-workbench-command"><span>عملیات فعلی</span><code dir="ltr">{frame.command}</code></div>
    <div className="database-action-buttons"><button type="button" className="primary database-next" aria-label="اجرای گام بعد" disabled={last} onClick={advance}>{last?'آزمایش کامل شد':operation(frames[step+1].command)} {!last&&<span aria-hidden="true">←</span>}</button>
     <div><button type="button" className="secondary" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>گام قبل</button><button type="button" className="secondary" onClick={()=>{setStep(0);setCompare(false);}}>از نو</button></div>
    </div>
    {!last&&<PredictionPrompt key={choice+"-predict-"+step} question={"پس از عملیات «"+operation(frames[step+1].command)+"» چه نتیجه‌ای در داده یا شاخص آزمایش انتظار دارید؟"} answer={frames[step+1].metric+"\n"+frames[step+1].note}/>}
    <div className="database-result" role="status"><span>چه اتفاقی افتاد؟</span><code dir="ltr">{frame.metric}</code><p>{frame.note}</p></div>
   </div>
   <DataVisual slug={slug} frame={frame} previous={previous} step={step}/>
  </div>
  {last&&<section className="database-conclusion"><h3>نتیجهٔ آزمایش</h3><p>{e.lesson}</p><div>
   {!completed[1-choice]&&<button type="button" className="primary" onClick={()=>select(choice===0?1:0)}>آزمایش حالت دیگر ←</button>}
   {completed.every(Boolean)&&<button type="button" className="secondary" aria-expanded={compare} onClick={()=>setCompare(v=>!v)}>{compare?'بستن مقایسه':'مقایسهٔ دو نتیجه'}</button>}
   <button type="button" className="secondary" onClick={onPractice}>تمرین کوتاه ←</button>
  </div>{compare&&<div className="database-comparison">{([0,1] as const).map(i=>{const run=e.run(i),end=result(run);const other=e.run(i===0?1:0);const differing=run.find((f,j)=>other[j]&&f.metric!==other[j].metric);return <div key={i}><b>{e.choices[i]}</b>{differing&&differing.metric!==end.metric&&<code dir="ltr">{differing.metric}</code>}<code dir="ltr">{end.metric}</code></div>;})}</div>}</section>}
  <details className="data-workbench-limit"><summary>فرض‌ها و محدودیت‌های مدل</summary><p>{e.limit} این عملیات آموزشی است؛ موتور SQL واقعی اجرا نمی‌شود.</p></details>
 </section>;
}
