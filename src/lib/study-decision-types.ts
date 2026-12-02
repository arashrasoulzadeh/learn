export type Control = {label:string; options:readonly string[]; initial:string};
export type DecisionModel = {title:string; assumptions:string; inputs:readonly Control[]; outputs:readonly [string,string]; explain:string; calculate:(v:readonly string[])=>readonly [string,string]};
export const choice=(label:string,options:readonly string[],initial:string):Control=>({label,options,initial});
export const numbers=(label:string,options:readonly number[],initial:number):Control=>choice(label,options.map(String),String(initial));
export const fmt=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2});
