import {useState} from 'react';
import ArchitectureMap from './ArchitectureMap';
import {type Workshop} from './workshops';

export default function ArchitectureWorkshop({workshop:w,mapId,onSimulation,onPractice}:{workshop:Workshop;mapId:string;onSimulation:()=>void;onPractice?:()=>void}){
 const [selected,setSelected]=useState<number|null>(null),[revealed,setRevealed]=useState(false);
 const correct=selected===w.correct;
 return <section className="architecture-workshop" aria-label="کارگاه طراحی با کد" data-revealed={revealed}>
  <header><span className="workshop-kicker">سطح چهار · یک تغییر در هر تمرین</span><h2>{w.title}</h2><p>{w.problem}</p></header>
  <div className="workshop-change"><strong>درخواست تغییر</strong><p>{w.change}</p></div>
  <div className="workshop-studio-grid">
   <section className="workshop-code"><h3>کد اولیه</h3><pre dir="ltr"><code>{w.before.split("\n").map((line,i)=><span className="workshop-code-line" data-removed={revealed&&!w.after.split("\n").includes(line)} key={i}>{line}{i<w.before.split("\n").length-1?"\n":""}</span>)}</code></pre></section>
   {revealed?<section className="workshop-code"><h3>کد جایگزین</h3><pre dir="ltr"><code>{w.after.split('\n').map((line,i)=><span className="workshop-code-line" data-new={!w.before.split('\n').includes(line)} key={i}>{line}{i<w.after.split('\n').length-1?'\n':''}</span>)}</code></pre></section>:
   <div className="workshop-studio-decision"><div className="workshop-choices"><h3>تصمیم شما چیست؟</h3>{w.choices.map((choice,i)=><button type="button" className="secondary" key={choice} aria-pressed={selected===i} onClick={()=>{setSelected(i);setRevealed(false);}}>{choice}</button>)}</div>
    {selected!==null&&<div className="workshop-feedback" role="status" data-correct={correct}><strong>{correct?'درست است':'دوباره بررسی کنید'}</strong><p>{correct?'حالا نتیجه دو طراحی را مقایسه کنید.':w.wrong}</p></div>}
    <button type="button" className="primary workshop-reveal" disabled={selected===null} aria-expanded={revealed} onClick={()=>setRevealed(true)}>۴. مقایسه کد و نتیجه</button></div>}
  </div>
  {revealed&&<div className="workshop-comparison">
   <div className="workshop-feedback" role="status" data-correct={correct}><strong>{correct?'انتخاب درست بود':'این انتخاب نیاز به اصلاح داشت'}</strong>{!correct&&<p>{w.wrong}</p>}</div><div className="workshop-results"><div><strong>قبل</strong><code dir="ltr">{w.resultBefore}</code></div><div><strong>بعد</strong><code dir="ltr">{w.resultAfter}</code></div></div>
   <div className="workshop-diff-legend"><span>− خط حذف‌شده یا جایگزین‌شده</span><span>+ خط اضافه‌شده یا جایگزین‌شده</span></div><small>خروجی مورد انتظار؛ اجرای واقعی کد نیست.</small><p>{w.why}</p><ArchitectureMap id={mapId}/>
   <details className="workshop-tradeoff"><summary>محدودیت‌ها و هزینهٔ این انتخاب</summary><p>{w.tradeoff}</p><small>کد نمونه و خروجی مورد انتظار هستند؛ در مرورگر کد اجرا نمی‌شود.</small></details>
   <div className="workshop-studio-actions"><button type="button" className="secondary" onClick={()=>{setSelected(null);setRevealed(false);}}>تصمیم دوباره</button>{onPractice&&<button type="button" className="primary" onClick={onPractice}>تمرین کوتاه ←</button>}</div>
  </div>}
  <button type="button" className="secondary workshop-simulation" onClick={onSimulation}>مشاهدهٔ شبیه‌سازی تکمیلی ↓</button>
 </section>;
}
