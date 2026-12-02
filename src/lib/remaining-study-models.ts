import {databaseStudyModels,evaluateDatabaseStudyModel} from './database-study-models';
import {architectureStudyModels} from './architecture-study-models';
import {systemStudyModels} from './system-study-models';
import {infrastructureStudyModels} from './infrastructure-study-models';
import {numbers,fmt,type DecisionModel} from './study-decision-types';
export const remainingStudyModels:Readonly<Record<string,DecisionModel>>={
 ...Object.fromEntries(Object.entries(databaseStudyModels).map(([slug,model])=>['databases/'+slug,{
  title:model.title,assumptions:model.assumptions,inputs:model.inputs.map(i=>numbers(i.label,i.options,i.initial)),outputs:model.outputs,explain:model.explain,calculate:(v:readonly string[])=>evaluateDatabaseStudyModel(slug,v.map(Number)).map(fmt) as [string,string]
 }])),...architectureStudyModels,...systemStudyModels,...infrastructureStudyModels
};
export function getRemainingStudyModel(id:string):DecisionModel|undefined{
 return Object.prototype.hasOwnProperty.call(remainingStudyModels,id)?remainingStudyModels[id]:undefined;
}
export function evaluateRemainingStudyModel(id:string,values:readonly string[]):readonly [string,string]{
 const m=getRemainingStudyModel(id);
 if(!m||values.length!==m.inputs.length||values.some((v,i)=>!m.inputs[i].options.includes(v)))throw new Error('Invalid study model input: '+id);
 const r=m.calculate(values);
 if(r.length!==2||r.some(v=>typeof v!=='string'||!v.trim()||/\b(?:NaN|Infinity)\b/.test(v)))throw new Error('Invalid study model output: '+id);
 return r;
}
