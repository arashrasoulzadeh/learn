import {useEffect,useRef,useState,type ReactNode} from 'react';
import DataWorkbench from './DataWorkbench';
import type {Experiment} from './experiments';
import type {BackendLesson} from '../backend/types';
import {faNumber} from '../LabUI';
import {PracticeCheck} from '../TeachingTools';
import LearningExtras from '../LearningExtras';
import DeepLab from '../deep/DeepLab';

type View='lab'|'practice'|'trace';
export default function DatabaseLesson({lesson,experiment,trace}:{lesson:BackendLesson;experiment:Experiment;trace:ReactNode}){
 const [view,setView]=useState<View>('lab');
 const heading=useRef<HTMLHeadingElement>(null),labButton=useRef<HTMLButtonElement>(null),focusOnChange=useRef(false);
 const move=(next:View)=>{if(next===view)return;focusOnChange.current=true;setView(next);};
 useEffect(()=>{if(!focusOnChange.current)return;focusOnChange.current=false;if(view==='lab')labButton.current?.focus();else heading.current?.focus();},[view]);
 return <div className="database-lesson" data-lesson={lesson.slug} data-model="database" data-learning-level="3" data-view={view}>
  <header className="database-top">
   <div className="database-mission" aria-label="ماموریت آموزشی" role="region"><b dir="ltr">DATABASE PLAYGROUND</b><span>درس {faNumber(lesson.order-20)} از ۱۰ · یک آزمایش کوچک</span></div>
   <div className="database-nav" role="group" aria-label="بخش درس">
    <button ref={labButton} type="button" className="secondary" aria-pressed={view==='lab'} onClick={()=>move('lab')}>آزمایش</button>
    <button type="button" className="secondary" aria-pressed={view==='practice'} onClick={()=>move('practice')}>تمرین و مرور</button>
    <button type="button" className="secondary" aria-pressed={view==='trace'} onClick={()=>move('trace')}>جزئیات فنی</button>
   </div>
   {view!=='trace'&&<div className="database-tools"><LearningExtras pitfall={lesson.pitfall} takeaway={lesson.takeaway} quiz={lesson.quiz} references={lesson.references} terms={lesson.teaching.terms} fieldExercise={lesson.field}/><DeepLab slug={lesson.slug} onOpen={()=>{}}/></div>}
  </header>
  <div className="database-main" hidden={view!=='lab'}><DataWorkbench slug={lesson.slug} experiment={experiment} onPractice={()=>move('practice')}/></div>
  {view==='practice'&&<section className="database-practice"><h2 ref={heading} tabIndex={-1}>تمرین و مرور</h2><p>{experiment.lesson}</p><PracticeCheck practice={lesson.teaching.practice} nextLesson={lesson.field.next}/><button type="button" className="secondary" onClick={()=>move('lab')}>بازگشت به آزمایش</button></section>}
  {view==='trace'&&<div className="database-trace"><h2 ref={heading} tabIndex={-1} className="data-trace-heading">مسیر فنی و سناریوهای تکمیلی</h2>{trace}</div>}
 </div>;
}
