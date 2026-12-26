import {useState} from 'react';
import {SAFETY_OPTIONS,type SafetyConcern} from '../engine/safetyTriage';
import {GuidedCamera} from './GuidedCamera';
import type {CaptureEvidence} from '../engine/packagingIssue';
export function SafetyTriageCard({t,qty,onChoose,onOther,liveAI=false}:{t:(s:string)=>string;qty:number;onChoose:(v:SafetyConcern,n:number)=>void;onOther:(text:string,qty:number,explicit?:SafetyConcern,consent?:boolean)=>void;liveAI?:boolean}){
 const [other,setOther]=useState(false),[note,setNote]=useState(''),[quantity,setQuantity]=useState(1),[consent,setConsent]=useState(false);
 return <section className="chat-attachment">
  <strong>{t('What happened to your food?')}</strong>
  {qty>1&&<label>{t('Affected quantity')} <select value={quantity} onChange={e=>setQuantity(Number(e.target.value))}>{Array.from({length:qty},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>}
  {SAFETY_OPTIONS.map(([id,label])=><button type="button" key={id} className={'choice-card '+(id==='foreign'||id==='dietary'?'choice-warning ':'')+(id==='other'&&other?'choice-selected':'')} aria-pressed={id==='other'&&other} onClick={()=>id==='other'?setOther(v=>!v):onChoose(id,quantity)}>{t(label)}</button>)}
  {other&&<div className="chat-attachment" style={{margin:0,boxShadow:'none'}}>
    <strong>{t('Tell us what happened')}</strong>
    <button type="button" className="choice-card choice-warning" onClick={()=>onOther(note,quantity,'health')}>{t('Health reaction, allergy or food poisoning')}</button>
    <button type="button" className="choice-card" onClick={()=>onOther(note,quantity,'seal')}>{t('Broken tamper-evident seal')}</button>
    <textarea rows={3} maxLength={500} aria-label={t('Describe the concern')} placeholder={t('Describe the concern')} value={note} onChange={e=>setNote(e.target.value)}/>
    {liveAI&&<label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t('Allow AI to summarize this staged concern only. Do not include personal or medical records.')}</label>}<button className="button button-primary" type="button" disabled={!note.trim()} onClick={()=>onOther(note,quantity,undefined,consent)}>{t('Submit concern')}</button>
  </div>}
 </section>;
}
export function SafetyCamera(props:{t:(s:string)=>string;onCapture:(c:CaptureEvidence)=>void;onSimulate:()=>void;onSkip:()=>void}){
 return <GuidedCamera {...props} purpose="safety" liveAI={false}/>;
}
