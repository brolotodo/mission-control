"use client";
import { useState, useEffect } from 'react';

const STEPS = [
  { title: 'Start here', body: 'This is your morning overview. Check the top status pill to see if anything needs attention.' },
  { title: 'Trading', body: 'Quick trading summary and last trades appear here. Use Flag to highlight a trade.' },
  { title: 'Inbox', body: 'New links you drop show up here — I will give a one-line gist and a recommendation.' },
];

export default function OnboardingTour(){
  const [open,setOpen] = useState(false);
  const [step,setStep] = useState(0);
  useEffect(()=>{
    const seen = localStorage.getItem('iroh.onboard.v1');
    if(!seen) setOpen(true);
  },[]);
  const done = ()=>{ localStorage.setItem('iroh.onboard.v1','1'); setOpen(false); }
  if(!open) return null;
  const s=STEPS[step];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="bg-black/60 absolute inset-0" onClick={()=>done()} />
      <div className="bg-surface-800 p-6 rounded-lg z-10 w-[520px]">
        <h3 className="text-lg font-bold mb-2">{s.title}</h3>
        <p className="text-sm text-gray-300 mb-4">{s.body}</p>
        <div className="flex justify-between">
          <div className="flex gap-2">
            <button className="btn" onClick={()=>{if(step>0)setStep(step-1);}}>Back</button>
            <button className="btn" onClick={()=>{if(step<STEPS.length-1)setStep(step+1); else done();}}>{step<STEPS.length-1? 'Next':'Done'}</button>
          </div>
          <button className="text-xs text-gray-400" onClick={()=>{localStorage.setItem('iroh.onboard.v1','1'); setOpen(false);}}>Never show again</button>
        </div>
      </div>
    </div>
  )
}
