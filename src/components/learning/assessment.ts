import {useState,useSyncExternalStore} from 'react';

// Stable ordering across SSR and hydration; preserve source IDs for tests and feedback.
export function orderedOptions(question:string,options:readonly string[],shuffle=true){
 let hash=2166136261;
 for(const char of question)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
 const ordered=options.map((option,index)=>({option,index}));
 for(let i=shuffle?ordered.length-1:0;i>0;i--){
  hash=(Math.imul(hash,1664525)+1013904223)>>>0;
  const j=hash%(i+1);[ordered[i],ordered[j]]=[ordered[j],ordered[i]];
 }
 return ordered;
}
const subscribe=(notify:()=>void)=>{window.addEventListener('learn:presentation',notify);return()=>window.removeEventListener('learn:presentation',notify);};
const snapshot=()=>document.documentElement.dataset.presentation==='true';
const serverSnapshot=()=>false;
export function useAssessment(){
 const presentation=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
 const [selected,setSelected]=useState<number|null>(null),[revealed,setRevealed]=useState(false),[solution,setSolution]=useState(false);
 const choose=(index:number)=>{setSelected(index);setRevealed(false);setSolution(false);};
 const reset=()=>{setSelected(null);setRevealed(false);setSolution(false);};
 return {selected,choose,reset,presentation,visible:selected!==null&&(!presentation||revealed),reveal:()=>setRevealed(true),solution,showSolution:()=>setSolution(true)};
}
