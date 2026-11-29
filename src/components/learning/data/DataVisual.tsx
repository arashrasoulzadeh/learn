import type {Frame} from './experiments';
const themes:Record<string,{title:string;kind:string}>={
 'sql-nosql':{title:'رکوردهای نتیجه',kind:'rows'},
 'database-index':{title:'ردیف‌ها و کلیدهای مورد بررسی',kind:'rows'},
 'b-tree':{title:'صفحه‌های درخت',kind:'tree'},
 'transactions-acid':{title:'نمای ثبت‌شده و نمای تراکنش',kind:'rows'},
 'database-locking':{title:'مالکیت قفل و انتظار',kind:'locks'},
 'connection-pooling':{title:'اتصال‌های فعال و صف',kind:'pool'},
 'caching':{title:'نسخهٔ کش و دیتابیس',kind:'cache'},
 'cache-invalidation':{title:'نسخه‌ها در حافظه و دیتابیس',kind:'cache'},
 'replication':{title:'وضعیت دو نسخه',kind:'replica'},
 'sharding':{title:'توزیع سفارش‌ها',kind:'shards'}
};
export default function DataVisual({slug,frame,previous,step}:{slug:string;frame:Frame;previous?:Frame;step:number}){
 const theme=themes[slug]??{title:'وضعیت داده',kind:'rows'};
 const comparable=previous&&previous.columns.join('|')===frame.columns.join('|');
 const delta=(r:string[],j:number)=>{const old=comparable?previous?.rows.find(row=>row[0]===r[0])?.[j]:undefined;return old!==undefined&&old!==r[j]?old:undefined;};
 const tree=theme.kind==='tree'&&frame.columns[0]==='Page';
 const cards=tree||(['locks','pool','cache','replica','shards'].includes(theme.kind)&&frame.columns.length>=2&&frame.columns[0]!=='Matched rows');
 return <section className="database-visual" aria-label={theme.title} data-visual={cards?theme.kind:'rows'}>
  <h3>{theme.title}</h3>
  {tree&&<div className="database-tree-root" dir="ltr"><b>Root</b><code>30 | 40</code><svg className="database-tree-branches" viewBox="0 0 300 44" aria-label="مسیر ریشه به سه برگ" role="img">{[50,150,250].map((x,i)=><path key={i+"-"+step} data-active={frame.changed?.includes(i)??false} d={`M150 0 V12 H${x} V43`} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke"/>)}</svg></div>}
  {cards?<div className="database-state-cards" dir="ltr">{frame.rows.map((r,i)=>{
   const active=frame.changed?.includes(i)??false,changed=r.some((_,j)=>delta(r,j)!==undefined);
   return <div className="database-state-card" key={r[0]} data-active={active} data-delta={changed}><b>{r[0]}{tree&&<small className="database-leaf-range">{["key < 30","30 ≤ key < 40","40 ≤ key"][i]}</small>}</b>{r.slice(1).map((v,j)=><div key={j+'-'+(delta(r,j+1)!==undefined?step:'stable')} data-value-changed={delta(r,j+1)!==undefined}><span>{frame.columns[j+1]}</span><strong>{v}</strong>{delta(r,j+1)!==undefined&&<small>was {delta(r,j+1)}</small>}</div>)}</div>;
  })}</div>:<div className="data-workbench-grid"><table dir="ltr" aria-label={theme.title}><thead><tr>{frame.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{frame.rows.map((r,i)=><tr key={r[0]+'-'+i} data-changed={frame.changed?.includes(i)??false}>{r.map((v,j)=>{const old=delta(r,j);return <td key={j+'-'+(old!==undefined?step:'stable')} data-value-changed={old!==undefined}>{old!==undefined&&<small>{old} → </small>}{v}</td>;})}</tr>)}</tbody></table></div>}
  <small className="data-workbench-legend">برجسته = دادهٔ بررسی‌شده یا تغییرکرده</small>
 </section>;
}
