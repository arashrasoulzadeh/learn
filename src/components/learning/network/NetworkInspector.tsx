import {useState} from 'react';
import {faNumber} from '../LabUI';
type Props={route:string[];labels:string[];input:string;output:string;drop?:boolean};
export default function NetworkInspector({route,labels,input,output,drop=false}:Props){
 const [selected,setSelected]=useState(0);
 const entries=labels.length?labels:['Local operation'];
 const i=Math.min(selected,entries.length-1),local=route.length<=1;
 return <section className="network-inspector" aria-label="بازرس رویداد شبکه">
  <header><b dir="ltr">Network Inspector</b><span>ردیابی آموزشی · گام جاری</span></header>
  <div className="network-inspector-events" role="group" aria-label="رویدادهای این گام">
   {entries.map((name,j)=>{
    const from=route[j]??route[0]??'Local',to=route[j+1]??from;
    return <button type="button" className="network-inspector-event" key={j} aria-pressed={i===j} data-lost={drop&&j===entries.length-1} onClick={()=>setSelected(j)}>
     <span>{faNumber(j+1)}</span><code dir="ltr">{name}</code><small>{from===to?from:from+' ← '+to}</small>
    </button>;
   })}
  </div>
  <div className="network-inspector-selected" role="status"><code dir="ltr">{entries[i]}</code><span>{drop&&i===entries.length-1?'پیام در مسیر از دست رفته است.':local?'رویداد محلی است؛ ارسال بسته روی شبکه نیست.':'این برچسب، پیام یا گروه پیام‌های همین مسیر است.'}</span></div>
  <details><summary>باز کردن داده‌های ورودی و خروجی این گام</summary><div className="network-inspector-evidence"><div><span>ورودی مدل</span><code dir="ltr">{input||'—'}</code></div><div><span>خروجی مدل</span><code dir="ltr">{output||'—'}</code></div></div><small>جزئیات مربوط به کل گام هستند؛ capture واقعی یا بایت خام بسته نیستند.</small></details>
 </section>;
}
