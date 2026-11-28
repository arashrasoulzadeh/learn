import type {Policy} from './designCases';
export default function PolicyTopology({policy:p}:{policy:Policy}){
 const nodes=p.path.split(' → ');
 return <div className="design-topology" aria-label={'مسیر طراحی: '+p.path} dir="ltr">{nodes.map((node,i)=><div className="design-topology-segment" key={i}>{i>0&&<span className="design-topology-link" aria-hidden="true">↓</span>}<span className="design-topology-node">{node}</span></div>)}</div>;
}
