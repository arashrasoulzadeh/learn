import {architectureMaps} from './architectureMaps';
export default function ArchitectureMap({id}:{id:string}){
 const map=architectureMaps[id];if(!map)return null;
 return <section className="architecture-map" aria-label="مقایسه ساختار طراحی">
  <h3>نقشهٔ تغییر ساختار</h3><p>{map.relation}</p>
  <div className="architecture-map-pair">{[map.before,map.after].map((paths,i)=><div className="architecture-map-side" key={i} data-after={i===1}><b>{i===0?'قبل':'بعد'}</b>{paths.map((path,j)=><div className="architecture-map-path" dir="ltr" key={j}>{path.map((node,k)=><span className="architecture-map-segment" key={k}>{k>0&&<span className="architecture-map-arrow" aria-hidden="true">→</span>}<span className="architecture-map-node">{node}</span></span>)}</div>)}</div>)}</div>
 </section>;
}
