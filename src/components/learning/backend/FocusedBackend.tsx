import {useEffect,useRef,useState} from 'react';
import {StoryMission} from '../StoryMission';
import {LabSelect,LabTimeline,faNumber} from '../LabUI';
import {PracticeCheck} from '../TeachingTools';
import LearningExtras from '../LearningExtras';
import DeepLab from '../deep/DeepLab';
import BackendDebugger from './BackendDebugger';
import ArchitectureWorkshop from '../advanced/ArchitectureWorkshop';
import {workshopFor} from '../advanced/workshops';
import SystemDesignConsole from '../advanced/SystemDesignConsole';
import {designs} from '../advanced/designCases';
import type {BackendLesson} from './types';
import type {ReactNode} from 'react';

type View='primary'|'practice'|'trace';
export default function FocusedBackend({lesson,trace}:{lesson:BackendLesson;trace:ReactNode}){
 const level=Math.ceil(lesson.order/10),[view,setView]=useState<View>('primary'),[id,setId]=useState(lesson.scenarios[0].id),[step,setStep]=useState(0);
 const scenario=lesson.scenarios.find(s=>s.id===id)??lesson.scenarios[0];
 const workshop=level===4?workshopFor(lesson.slug,id):undefined,design=level===5?designs[lesson.slug]:undefined;
 const heading=useRef<HTMLHeadingElement>(null),primary=useRef<HTMLButtonElement>(null),focusOnChange=useRef(false);
 const move=(next:View)=>{if(view===next)return;focusOnChange.current=true;setView(next);};
 useEffect(()=>{if(!focusOnChange.current)return;focusOnChange.current=false;if(view==='primary')primary.current?.focus();else heading.current?.focus();},[view]);
 const select=(value:string)=>{setId(value);setStep(0);};
 const title=level===2?'دیباگر':level===4?'کارگاه طراحی':'میز کنترل';
 const traceTitle=level===4?'شبیه‌سازی تکمیلی طراحی':level===5?'جزئیات پروتکل و سناریوها':'جزئیات اجرای مدل';
 return <div className="focused-lesson" data-lesson={lesson.slug} data-model={lesson.model} data-learning-level={level} data-view={view}>
  <header className="focused-top"><div className="focused-nav" role="group" aria-label="بخش درس">
   <button ref={primary} type="button" className="secondary" aria-pressed={view==='primary'} onClick={()=>move('primary')}>{title}</button>
   <button type="button" className="secondary" aria-pressed={view==='practice'} onClick={()=>move('practice')}>تمرین و مرور</button>
   <button type="button" className="secondary" aria-pressed={view==='trace'} onClick={()=>move('trace')}>جزئیات فنی</button>
  </div>{view!=='trace'&&<div className="focused-tools"><LearningExtras pitfall={lesson.pitfall} takeaway={lesson.takeaway} quiz={lesson.quiz} references={lesson.references} terms={lesson.teaching.terms} fieldExercise={lesson.field}/><DeepLab slug={lesson.slug} onOpen={()=>{}}/></div>}</header>
  <div className="focused-primary" hidden={view!=='primary'}>
   <StoryMission slug={lesson.slug}/>
   {level===2&&<><div className="focused-scenario"><LabSelect label="حالت اجرا" value={id} options={lesson.scenarios.map(s=>({value:s.id,label:s.label}))} onChange={select}/><span>گام {faNumber(step+1)} از {faNumber(scenario.steps.length)}</span></div><BackendDebugger slug={lesson.slug} scenario={scenario} step={step} labels={lesson.visual.labels} jump={setStep}/><LabTimeline steps={scenario.steps} step={step} onChange={setStep}/>{step===scenario.steps.length-1&&<button type="button" className="primary focused-practice-link" onClick={()=>move('practice')}>تمرین کوتاه ←</button>}</>}
   {workshop&&<>{lesson.slug==='solid'&&<div className="focused-scenario"><LabSelect label="اصل طراحی" value={id} options={lesson.scenarios.map(s=>({value:s.id,label:s.label}))} onChange={select}/></div>}<ArchitectureWorkshop key={lesson.slug==='solid'?id:lesson.slug} mapId={lesson.slug==='solid'?lesson.slug+':'+id:lesson.slug} workshop={workshop} onSimulation={()=>move('trace')} onPractice={()=>move('practice')}/></>}
   {design&&<SystemDesignConsole design={design} onTrace={()=>move('trace')} onPractice={()=>move('practice')}/>}
  </div>
  {view==='practice'&&<section className="focused-practice"><h2 ref={heading} tabIndex={-1}>تمرین و مرور</h2><p>{lesson.takeaway}</p><PracticeCheck practice={lesson.teaching.practice} nextLesson={lesson.field.next}/><button type="button" className="secondary" onClick={()=>move('primary')}>بازگشت به {title}</button></section>}
  {view==='trace'&&<div className="focused-trace"><h2 ref={heading} tabIndex={-1}>{traceTitle}</h2>{trace}</div>}
 </div>;
}
