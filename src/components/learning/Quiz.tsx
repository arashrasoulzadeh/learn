import {orderedOptions,useAssessment} from './assessment';
type Props={question:string;options:string[];correct:number;explanation:string;shuffle?:boolean};
export default function Quiz({question,options,correct,explanation,shuffle=true}:Props){
 const a=useAssessment();
 const right=a.selected===correct;
 return <section className="lab assessment"><div className="lab-label" lang="fa" dir="rtl">سنجش یادگیری</div><h3>{question}</h3>
  {orderedOptions(question,options,shuffle).map(({option,index},i)=><button type="button" key={index} data-option-index={index} className="quiz-option" aria-pressed={a.selected===index} data-result={a.visible&&a.selected===index?(right?'correct':'retry'):undefined} onClick={()=>a.choose(index)}>{(i+1).toLocaleString('fa-IR')}. {option}</button>)}
  {a.presentation&&a.selected!==null&&!a.visible&&<button type="button" className="secondary assessment-reveal" onClick={a.reveal}>نمایش نتیجه</button>}
  {a.visible&&<div className="quiz-feedback" role="status"><strong lang="fa" dir="rtl">{right?'آفرین، درست است!':'درست نیست؛ دوباره تلاش کنید.'}</strong><p>{right||a.solution?explanation:'شرایط سؤال را با نتیجهٔ هر گزینه مقایسه کنید.'}</p>{!right&&!a.solution&&<button type="button" className="secondary" onClick={a.showSolution}>نمایش دلیل پاسخ</button>}</div>}
  {a.selected!==null&&<button type="button" className="secondary assessment-reset" onClick={a.reset}>پاسخ دوباره</button>}
 </section>;
}
