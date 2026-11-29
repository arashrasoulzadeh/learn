import {faNumber} from '../LabUI';
import PredictionPrompt from '../PredictionPrompt';
import type {BackendScenario} from './types';
const views:Record<string,string>={
 'process-thread':'Threads / shared memory','stack-heap':'Call stack / heap','event-loop':'Event loop / queues','async-await':'Promise / continuation',
 'api-routing':'Router / handler','middleware':'Middleware / handler','rest-api':'Resource / HTTP contract','authentication':'Identity / session','authorization':'Policy / decision','jwt':'Token validation / policy'
};
function StateTokens({slug,index,value}:{slug:string;index:number;value:string}){
 const stack=slug==='stack-heap'&&index===0;
 const queue=slug==='event-loop'&&index>0;
 if(stack||queue){
  const values=value==='—'?[]:value.split(/\s*\|\s*|\s*;\s*/);
  return <div className={'debug-tokens '+(stack?'debug-stack':'debug-queue')} dir="ltr">{values.length?values.map((s,i)=><span key={i}>{s}</span>):<span className="debug-empty">empty</span>}</div>;
 }
 return <code dir="ltr">{value}</code>;
}
export default function BackendDebugger({slug,scenario,step,labels,jump}:{slug:string;scenario:BackendScenario;step:number;labels:string[];jump:(step:number)=>void}){
 const current=scenario.steps[step]??scenario.steps[0],previous=step>0?scenario.steps[step-1]:undefined;
 const names=slug==='process-thread'&&scenario.id==='isolation'?['فرایند A','کانال IPC','فرایند B']:labels;
 return <section className="backend-debugger" aria-label="دیباگر تعاملی بک‌اند">
  <header><b dir="ltr">Interactive Debugger</b><span dir="ltr">{views[slug]}</span></header>
  <p>دستور جاری را اجرا کنید و تغییر وضعیت را ببینید. این دیباگر، مدل آموزشی است.</p>
  <div className="debug-workspace">
   <div className="debug-source" aria-label="عملیات برنامه"><h3>مسیر اجرا</h3>
    {scenario.steps.map((s,i)=><button type="button" key={i} data-executed={i<step} aria-pressed={i===step} className="debug-line" onClick={()=>jump(i)}><span>{i===step?'▶':i+1}</span><code dir="ltr">{s.input}</code></button>)}
   </div>
   <div className="debug-watches"><h3>وضعیت و متغیرها</h3>
    {current.state.map((v,i)=>{const before=previous?.state[i],changed=before!==undefined&&before!==v;return <div className="debug-watch" key={i+'-'+(changed?step:'stable')} data-changed={changed}><span>{names[i]}</span>{changed&&<small dir="ltr">{before} →</small>}<StateTokens slug={slug} index={i} value={v}/></div>;})}
   </div>
  </div>
  <div className="debug-output" role="status"><span>خروجی عملیات {faNumber(step+1)}</span><code dir="ltr">{current.output}</code><p>{current.detail}</p><details><summary>علت و نکتهٔ فنی</summary><p>{current.explanation}</p><p>{current.diagnostic}</p></details></div>
  {scenario.steps[step+1]&&<PredictionPrompt key={scenario.id+"-predict-"+step} question={"اگر عملیات بعدی اجرا شود، خروجی یا وضعیت چه تغییری می‌کند؟\n"+scenario.steps[step+1].input} answer={scenario.steps[step+1].output} code/>}
  <div className="debug-actions"><button type="button" className="secondary" disabled={step===0} onClick={()=>jump(step-1)}>گام قبلی دیباگر</button><button type="button" className="primary" disabled={step===scenario.steps.length-1} onClick={()=>jump(step+1)}>گام بعدی دیباگر</button></div>
 </section>;
}
