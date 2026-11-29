import {useState} from 'react';
// Optional self-check: the learner predicts aloud or mentally; no data is stored.
export default function PredictionPrompt({question,answer,code=false}:{question:string;answer:string;code?:boolean}){
 const [revealed,setRevealed]=useState(false);
 return <details className="prediction-prompt"><summary>پیش‌بینی قبل از اجرا</summary><p>{question}</p><small>ابتدا پاسخ خود را در ذهن یا با صدای بلند بگویید؛ سپس با نتیجهٔ مدل مقایسه کنید.</small>
 <button type="button" className="secondary" aria-expanded={revealed} onClick={()=>setRevealed(v=>!v)}>{revealed?'پنهان کردن نتیجه':'بررسی پیش‌بینی'}</button>
 {revealed&&<div className="prediction-answer"><strong>نتیجهٔ مورد انتظار در مدل</strong>{code?<pre dir="ltr">{answer}</pre>:<p>{answer}</p>}</div>}
 </details>;
}
