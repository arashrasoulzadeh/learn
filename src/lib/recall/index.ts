import {networking} from './networking';
import {backend} from './backend';
import {data} from './data';
import {architecture} from './architecture';
import {systems} from './systems';
import {infrastructure} from './infrastructure';
import type {RecallBank} from './types';

export const recallBank:RecallBank={...networking,...backend,...data,...architecture,...systems,...infrastructure};
export function assertRecallCoverage(ids:readonly string[]){
  const expected=new Set(ids);
  for(const id of Object.keys(recallBank))if(!expected.has(id))throw new Error('Unknown recall lesson: '+id);
  for(const id of ids){
    const cards=recallBank[id];
    if(!cards||cards.length!==3||cards.some(([prompt,answer])=>!prompt.trim()||!answer.trim())||new Set(cards.map(([prompt])=>prompt)).size!==3)throw new Error('Incomplete recall set: '+id);
  }
}
