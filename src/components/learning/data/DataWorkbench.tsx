import {useState} from 'react';
import {faNumber} from '../LabUI';
import type {Experiment} from './experiments';

export default function DataWorkbench({experiment:e,onTrace}:{experiment:Experiment;onTrace:()=>void}){
 const [choice,setChoice]=useState<0|1>(0),[step,setStep]=useState(0);
 const frames=e.run(choice),frame=frames[step],last=step===frames.length-1;
 const previous=step>0?frames[step-1]:undefined;
 const comparable=previous&&previous.columns.join('|')===frame.columns.join('|');
 const select=(value:0|1)=>{setChoice(value);setStep(0);};
 return <section className="data-workbench" aria-label="آزمایشگاه تعاملی داده">
  <header><span className="data-workbench-kicker">سطح سه · آزمایشگاه داده</span><h2>{e.title}</h2><p>{e.problem}</p></header>
  <fieldset className="data-workbench-modes"><legend>{e.question}</legend>{e.choices.map((label,i)=><button type="button" className="secondary" key={label} aria-pressed={choice===i} onClick={()=>select(i===0?0:1)}>{label}</button>)}</fieldset>
  <div className="data-workbench-command"><span>دستور یا عملیات فعلی</span><code dir="ltr">{frame.command}</code></div>
  <div className="data-workbench-grid"><table dir="ltr"><caption>وضعیت داده در گام {faNumber(step+1)}</caption><thead><tr>{frame.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{frame.rows.map((r,i)=><tr key={i} data-changed={frame.changed?.includes(i)??false}>{r.map((v,j)=>{const old=comparable?previous?.rows.find(row=>row[0]===r[0])?.[j]:undefined;const changed=old!==undefined&&old!==v;return <td key={j+'-'+(changed?step:'stable')} data-value-changed={changed}>{changed&&<small dir="ltr">{old} → </small>}{v}</td>;})}</tr>)}</tbody></table></div>
  <small className="data-workbench-legend">ردیف برجسته: مورد بررسی یا تغییر · مقدار قبلی با فلش مشخص شده است.</small><div className="data-workbench-observation" role="status"><code dir="ltr">{frame.metric}</code><p>{frame.note}</p></div>
  <div className="data-workbench-actions"><button type="button" className="primary" disabled={last} onClick={()=>setStep(s=>Math.min(s+1,frames.length-1))}>اجرای گام بعد</button><button type="button" className="secondary" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>گام قبل</button><button type="button" className="secondary" onClick={()=>setStep(0)}>از نو</button><span>{faNumber(step+1)} / {faNumber(frames.length)}</span></div>
  {last&&<section className="data-workbench-result"><h3>نتیجهٔ آزمایش</h3><p>{e.lesson}</p><p>حالت دیگر را انتخاب کنید و نتیجه‌ها را مقایسه کنید.</p></section>}
  <details className="data-workbench-limit"><summary>فرض‌ها و محدودیت‌های آزمایش</summary><p>{e.limit}</p><p>این یک مدل محلی محاسبه‌شده است؛ موتور SQL یا سرور واقعی در مرورگر اجرا نمی‌شود.</p></details>
  <button type="button" className="secondary data-workbench-trace" onClick={onTrace}>بررسی مسیر فنی و سناریوهای تکمیلی ↓</button>
 </section>;
}
