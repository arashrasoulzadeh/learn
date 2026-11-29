import {useState} from 'react';
import PolicyTopology from './PolicyTopology';
import PredictionPrompt from '../PredictionPrompt';
import {faNumber} from '../LabUI';
import type {DesignCase} from './designCases';

export default function SystemDesignConsole({design:d,onTrace,onPractice}:{design:DesignCase;onTrace:()=>void;onPractice?:()=>void}){
 const [load,setLoad]=useState(d.initial),[fault,setFault]=useState(d.initialFault);
 const [left,right]=d.evaluate(load,fault);
 const alternative=d.evaluate(load,!fault);
 const changedMetric=[left,right].flatMap((p,i)=>p.metrics.map((m,j)=>({policy:p.name,current:m,next:alternative[i].metrics[j]}))).find(m=>m.next&&m.next.label===m.current.label&&m.next.value!==m.current.value);
 const reset=()=>{setLoad(d.initial);setFault(d.initialFault);};
 return <section className="design-console" aria-label="میز کنترل طراحی سیستم">
  <header><span className="design-console-kicker">سطح پنج · معماری زیر فشار</span><h2>{d.title}</h2><p>{d.context}</p></header>
  <div className="design-console-controls">
   <label className="design-console-range"><span>{d.control} <output dir="ltr">{faNumber(load)} {d.unit}</output></span><input aria-label={d.control} type="range" min={d.min} max={d.max} step={d.step} value={load} onChange={e=>setLoad(Number(e.target.value))}/><span className="design-console-range-ends"><span>{faNumber(d.min)}</span><span>{faNumber(d.max)}</span></span></label>
   <div className="design-console-fault"><label><input type="checkbox" checked={fault} onChange={e=>setFault(e.target.checked)}/>{d.fault}</label><button type="button" className="secondary" onClick={reset}>بازنشانی</button></div>
  </div>
  {changedMetric&&<PredictionPrompt key={load+"-"+fault} question={"با "+(fault?"غیرفعال":"فعال")+" کردن شرط «"+d.fault+"»، شاخص «"+changedMetric.current.label+"» در طراحی "+changedMetric.policy+" چه تغییری می‌کند؟"} answer={changedMetric.current.value+" → "+changedMetric.next.value} code/>}
  <div className="design-console-condition" role="status"><span>مدل آموزشی · {fault?'شرط آزمایشی فعال':'شرط آزمایشی غیرفعال'}</span><b dir="ltr">{faNumber(load)} {d.unit}</b></div><div className="design-console-results" aria-live="polite">
   {[left,right].map((p,i)=><section className="design-policy" key={p.name} aria-label={'طراحی '+faNumber(i+1)}><span className="design-policy-kicker">طراحی {faNumber(i+1)}</span><h3 dir="ltr">{p.name}</h3><PolicyTopology policy={p}/><dl>{p.metrics.map(m=><div key={m.label} className="design-metric"><dt>{m.label}</dt><dd dir="ltr">{m.value}</dd>{m.amount!==undefined&&m.max!==undefined&&m.max>0&&<div className="design-meter" aria-hidden="true"><i style={{width:Math.min(100,Math.max(0,m.amount/m.max*100))+'%'}}/></div>}</div>)}</dl><p className="design-policy-note">{p.observation}</p></section>)}
  </div>
  <section className="design-console-decision"><h3>تصمیم مهندسی</h3><p>{d.decision}</p><details><summary>در محیط واقعی چه چیزی را اندازه بگیریم؟</summary><p>{d.diagnose}</p></details></section>
  <details className="design-console-limits"><summary>فرض‌ها و محدودیت‌های مدل</summary><p>{d.limits}</p><p>اعداد خروجی محاسبه‌شده در مدل محلی هستند، نه benchmark یا SLA واقعی.</p></details>
  <div className="design-console-actions">{onPractice&&<button type="button" className="primary" onClick={onPractice}>تمرین کوتاه ←</button>}<button type="button" className="secondary design-console-trace" onClick={onTrace}>مشاهدهٔ جزئیات پروتکل و سناریوها ↓</button></div>
 </section>;
}
