import {useState} from 'react';
import {auditContext,applyAuditReview,loadSafetyOps,saveSafetyOps,safetyLabel,confirmedAbuseCount,type SafetyConcern} from '../engine/safetyTriage';
import {missingFixture} from '../engine/missingItem';
import type {ChatSession} from './CustomerSupport';
type Reroute='wrong_item'|'missing_item'|'damaged_packaging';
export function SafetyOpsPanel({session,orderId,onTag,onJoin}:{session:ChatSession;orderId:string;onTag:(tag:'misclassified'|'confirmed_abuse',issue:Reroute,rationale:string,verified:boolean)=>boolean;onJoin:()=>boolean}){
 const f=session.flow,s=f.safetyResult!;
 const [ops,setOps]=useState(loadSafetyOps),[rationale,setRationale]=useState(''),[auditVerified,setAuditVerified]=useState(false),[message,setMessage]=useState('');
 const [tag,setTag]=useState<'misclassified'|'confirmed_abuse'|''>(''),[issue,setIssue]=useState<Reroute|''>(''),[tagRationale,setTagRationale]=useState(''),[tagVerified,setTagVerified]=useState(false);
 const context=auditContext(orderId,ops),p0=s.tier==='P0'&&!f.safetyRerouted;
 const reviewAudit=(action:'confirmed_audit'|'dismissed_audit')=>{const next=applyAuditReview(orderId,ops,action,rationale,auditVerified);if(next!==ops&&saveSafetyOps(next)){setOps(next);setMessage('Demo audit decision recorded. No listing pause or external action occurred.');}else setMessage('Could not record audit decision. Check the evidence and rationale.');};
 return <article className="detail-card advisory-card" style={{marginTop:16}}>
  <h3>Safety specialist context · demo</h3>
  <p><strong>{f.safetyRerouted?'Standard human review':p0?'P0 · Live specialist priority':'P1 · Priority async / policy refund'}</strong> · {safetyLabel(s.concern)}</p>
  <p>Reported symptom, not a confirmed violation. Affected qty {f.safetyQty??0} · proposed amount ₹{s.amountPaise/100} · synthetic trust {s.score}.</p>
  <p>Customer details: {f.safetyNote||'No additional details provided.'}</p>
  <p>Optional photo: {f.safetyCapture?.source??'Not provided'}{f.safetyCapture?.source==='simulated'?' (synthetic scenario only)':''}</p>
  {f.safetyCapture?.source==='live'&&<img src={f.safetyCapture.image} alt="Locally captured safety evidence" style={{maxWidth:'100%',maxHeight:250,objectFit:'contain',borderRadius:8}}/>}
  {p0&&<><p>Live connection target: under 30 seconds (proposal, not measured). Callback requested: {f.safetyCallback?'Yes (demo)':'No'}.</p><button className="button button-secondary" disabled={f.screen!=='review'||!!f.safetyJoined} onClick={()=>{if(onJoin())setMessage('Simulated specialist accepted handoff.');}}>{f.safetyJoined?'Specialist accepted (demo)':'Accept specialist handoff (demo)'}</button></>}
  <p>Confirmed intentional abuse records: {confirmedAbuseCount(ops.reports,missingFixture(orderId).account)}. An isolated misclassification does not change trust. P0 is never blocked.</p>
  {f.screen==='review'&&!f.safetyTag&&<section className="decision-card" style={{marginTop:12}}>
   <h3>Human routing correction</h3><p>Use this only after reviewing the concern. Misclassification is analytics-only; confirmed intentional abuse requires separate independent evidence.</p>
   <label className="form-field">Classification <select className="field-select" value={tag} onChange={e=>{setTag(e.target.value as typeof tag);setTagVerified(false);}}><option value="">Select classification</option><option value="misclassified">Misclassified / non-safety</option><option value="confirmed_abuse">Confirmed intentional non-safety abuse</option></select></label>
   <label className="form-field">Reroute to <select className="field-select" value={issue} onChange={e=>setIssue(e.target.value as Reroute|'')}> <option value="">Select concern</option><option value="wrong_item">Wrong item</option><option value="missing_item">Missing item</option><option value="damaged_packaging">Packaging</option></select></label>
   <label className="form-field">Rationale <textarea rows={2} maxLength={300} value={tagRationale} onChange={e=>setTagRationale(e.target.value)} /></label>
   {tag==='confirmed_abuse'&&<label><input type="checkbox" checked={tagVerified} onChange={e=>setTagVerified(e.target.checked)}/> Independent record confirms intentional abuse, not an honest mistake.</label>}
   <button className="button button-secondary" disabled={!tag||!issue||!tagRationale.trim()||(tag==='confirmed_abuse'&&!tagVerified)} onClick={()=>{if(tag&&issue&&onTag(tag,issue,tagRationale,tagVerified)){setOps(loadSafetyOps());setMessage('Routing correction recorded. Customer stays in human review.');}}}>Record tag & reroute</button>
  </section>}
  {f.safetyTag&&<p>Recorded routing tag: {f.safetyTag} · {f.safetyRerouted}. No automatic Trust penalty.</p>}
  <section className="decision-card" style={{marginTop:12}}>
   <h3>Kitchen audit review · synthetic</h3><p>{context.kitchen} · {context.dailyOrders} daily demo orders · {context.count} qualified independent accounts today · flag threshold {context.threshold}.</p>
   <p>{context.flag?'Urgent kitchen audit flag — human Ops confirmation required.':'No urgent audit flag under demo threshold.'} No automatic listing pause.</p>
   {s.concern==='seal'&&<p>Broken seal: separate transit-audit recommendation (no partner blame assigned).</p>}
   <details><summary>30-day synthetic kitchen safety record ({context.history.length})</summary>{context.history.map(r=><p key={r.orderId}>{r.day} · {r.account} · {safetyLabel(r.concern as SafetyConcern)} · {r.classification} · trust {r.trust} · {r.independent?'synthetic independent':'not qualified'}</p>)}</details>
   {context.review?<p><strong>Ops decision:</strong> {context.review.action} · {context.review.rationale}. No automatic pause.</p>:context.flag&&<><label className="form-field">Ops rationale <textarea rows={2} maxLength={300} value={rationale} onChange={e=>setRationale(e.target.value)}/></label><label><input type="checkbox" checked={auditVerified} onChange={e=>setAuditVerified(e.target.checked)}/> Simulated Human Ops checked independent records before confirming.</label><div className="decision-options"><button className="button button-secondary" disabled={!rationale.trim()||!auditVerified} onClick={()=>reviewAudit('confirmed_audit')}>Confirm audit flag</button><button className="button button-secondary" disabled={!rationale.trim()} onClick={()=>reviewAudit('dismissed_audit')}>Dismiss audit flag</button></div></>}
  </section>
  {message&&<p role="status">{message}</p>}
 </article>;
}
