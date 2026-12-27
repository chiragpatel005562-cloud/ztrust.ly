import {useState} from 'react';
import {demoCustomer} from '../engine/demoCustomers';
import {cakeAttribution,cakeRoute,cakeAddonRows,isCakeOrder} from '../engine/cakeIssue';
import {SAFETY_POLICY} from '../engine/safetyTriage';
import {SafetyOpsPanel} from './SafetyOpsPanel';
import {WRONG_POLICY} from '../engine/wrongItem';
import {PACK_POLICY} from '../engine/packagingIssue';
import {missingFixture,trustScore,loadRefunds,MI_POLICY} from '../engine/missingItem';
import {
  CUSTOMER_ORDERS, customerOrder, ORDER_PHOTOS, OrderThumbnail, customerCaseRef, customerEvidence, issueLabel, customerIssueLabel, cakeAddonSelection, missingAmount, receivedPhoto,
  readDemoHandoffs, recordDemoReviewerDecision, recordDemoSafetyTag, recordDemoSpecialistJoin, REVIEW_DENIAL_CLAUSES,
  type ChatSession, type ReviewerAction,
} from './CustomerSupport';
type QueueCase={id:string;issue:string;tag:string;wait:number;tier:number;tone:'amber'|'neutral'|'red';order:string;active?:boolean};
const snapshot:QueueCase[]=[
 {id:'ZP-1001',issue:'Safety concern',tag:'Safety · Urgent',wait:42,tier:0,tone:'amber',order:'ZP-839270'},
 {id:'ZP-1003',issue:'Missing item',tag:'Human request',wait:27,tier:1,tone:'neutral',order:'ZP-839272'},
 {id:'ZP-1005',issue:'Packaging issue',tag:'Reopened',wait:12,tier:2,tone:'neutral',order:'ZP-839274'},
 {id:'ZP-1002',issue:'Wrong item',tag:'Limit reached',wait:18,tier:3,tone:'red',order:'ZP-839271'},
 {id:'ZP-1004',issue:'Packaging issue',tag:'Limit reached',wait:55,tier:3,tone:'neutral',order:'ZP-839273'},
];
function activeQueue(s:ChatSession):QueueCase {
 const f=s.flow;const d=f.decision;
 const rule=d?.ruleNumber;
 const tier=f.safetyResult&&!f.safetyRerouted?(f.safetyResult.tier==='P0'?-2:-1):d?.action==='urgent_human'?(f.wrongDietary?-1:0):rule===2?1:rule===3?2:3;
 const tag=f.screen!=='review'?'Decision recorded':f.reviewEvidenceRequested?'Awaiting customer evidence':tier===-2?'P0 · Specialist priority':tier===-1?'P1 · Safety async':tier===0?'Safety · Urgent':tier===1?'Human request':tier===2?'Reopened / appealed':rule===4?'Limit reached':'Manual verification';
 // Frozen wait values exist only for the original recorded case. New cases have no observed wait.
 const wait=customerCaseRef(f)==='ZP-1002'&&rule===4?18:0;
 return {id:customerCaseRef(f),issue:(demoCustomer(f.personaId)?demoCustomer(f.personaId)?.name+' · ':'')+(f.safetyRerouted?issueLabel(f.safetyRerouted):f.cakeConcern?'Cake · '+(cakeRoute(f.cakeConcern)?.pillar??'Review'):f.safetyResult?'Safety concern':issueLabel(f.selectedIssue)),tag,wait,tier,tone:tier<=0?'amber':tier===3?'red':'neutral',order:customerOrder(f).order,active:true};
}
export function ReviewerConsole(){
 const [handoffs,setHandoffs]=useState(readDemoHandoffs);
 const [selectedId,setSelectedId]=useState(()=>handoffs[0]?customerCaseRef(handoffs[0].flow):'ZP-1002');
 const updateHandoff=(next:ChatSession)=>setHandoffs(rows=>rows.map(s=>customerCaseRef(s.flow)===customerCaseRef(next.flow)?next:s));
 const [decision,setDecision]=useState<ReviewerAction|null>(null);
 const [rationale,setRationale]=useState('');
 const [clause,setClause]=useState('');
 const [verified,setVerified]=useState(false);
 const [feedback,setFeedback]=useState('');
 const live=handoffs.map(activeQueue);
 const queue=live.length?[...snapshot.filter(x=>!live.some(c=>c.id===x.id)),...live].sort((a,b)=>a.tier-b.tier||b.wait-a.wait):snapshot;
 const selected=queue.find(c=>c.id===selectedId)??queue[0];
 const current=selected.active?handoffs.find(s=>customerCaseRef(s.flow)===selected.id)??null:null;
 const actionable=!!current&&current.flow.screen==='review'&&!current.flow.reviewEvidenceRequested;
 const safety=!!current?.flow.safetyResult;
 const cake=!!current&&isCakeOrder(customerOrder(current.flow));
 const addonBlocked=!!current&&current.flow.cakeConcern==='addons'&&!safety&&!cakeAddonSelection(current.flow);
 const missing=!safety&&current?.flow.selectedIssue==='missing_item';
 const packaging=!safety&&current?.flow.selectedIssue==='damaged_packaging';
 const wrong=!safety&&current?.flow.selectedIssue==='wrong_item';
 const dietary=!!(wrong&&current?.flow.wrongDietary&&current.flow.decision?.action==='urgent_human');
 const wrongBlocked=!!(wrong&&current&&(!current.flow.wrongQty||missingFixture(customerOrder(current.flow).order).priorPaid||loadRefunds().some(r=>r.orderId===customerOrder(current.flow).order)||(current.flow.decision?.action==='urgent_human'&&!dietary)));
 const safetyBlocked=!!(safety&&current&&(!current.flow.safetyQty||!current.flow.safetyResult?.amountPaise||missingFixture(customerOrder(current.flow).order).priorPaid||loadRefunds().some(r=>r.orderId===customerOrder(current.flow).order)));
 const blocked=addonBlocked||safetyBlocked||wrongBlocked||!!((missing||packaging)&&current&&(current.flow.decision?.action==='urgent_human'||current.flow.seal==='broken'||(missing?!current.flow.missingQty:!current.flow.packAffectedQty||!current.flow.packSeverity||!current.flow.seal)||missingFixture(customerOrder(current.flow).order).priorPaid||loadRefunds().some(r=>r.orderId===customerOrder(current.flow).order)));
 const canRecord=actionable&&!(decision==='approve'&&blocked)&&!!decision&&!!rationale.trim()&&rationale.trim().length<=300&&(decision!=='deny'||!!clause&&verified)&&(!(dietary||safety||cake)||decision!=='approve'||verified);
 const select=(id:string)=>{setSelectedId(id);setDecision(null);setRationale('');setClause('');setVerified(false);setFeedback('');};
 const record=()=>{
   if(!canRecord||!decision)return;
   const next=recordDemoReviewerDecision(selected.id,{action:decision,rationale,clause:decision==='deny'?clause:null,independentRecordConfirmed:verified});
   if(next){updateHandoff(next);setFeedback('Decision recorded. Open Customer Support to see it in the same conversation.');}
   else setFeedback('Could not record the decision. Reopen the reviewer console and try again.');
 };
 return <main className="reviewer-page">
  <div className="reviewer-intro"><div><p className="eyebrow">Human operations</p><h1>Reviewer console</h1></div><div className="demo-clock"><span className="live-dot"/> Demo · Same browser tab</div></div>
  <div className="console-layout">
   <aside className="queue-panel"><div className="queue-heading"><div><h2>Review queue</h2><p>Priority, then waiting time</p></div><span className="queue-count">{queue.length}</span></div>
    <div className="queue-list">{queue.map(c=><button className={'queue-item '+(selected.id===c.id?'queue-item-selected':'')} type="button" key={c.id} onClick={()=>select(c.id)}><div className="queue-item-title"><strong>{c.id} · {c.issue}</strong><span>{c.active&&c.wait===0?'New demo case':'Waiting '+c.wait+' min'}</span></div><span className={'queue-tag queue-tag-'+c.tone}>{c.tag}</span>{c.wait>45&&<span className="queue-tag queue-tag-amber">Waiting too long</span>}<small>{c.active?'Current demo case':'Recorded sample · Read only'}</small></button>)}</div>
   </aside>
   <section className="case-panel"><div className="case-panel-heading"><div><p className="eyebrow">{current?'Current case':'Recorded sample'}</p><h2>{selected.id} · {selected.issue}</h2><p>Order #{selected.order}</p></div><span className="waiting-badge">{selected.active&&selected.wait===0?'New demo case':selected.wait+' min · simulated'}</span></div>
    {current?<ActiveDetail session={current}/>:<SnapshotDetail selected={selected}/>}
    {current?.flow.safetyResult&&<SafetyOpsPanel key={selected.id+':'+(current.flow.safetyRerouted??'safety')} session={current} orderId={customerOrder(current.flow).order} onTag={(tag,issue,reason,confirmed)=>{const next=recordDemoSafetyTag(selected.id,tag,issue,reason,confirmed);if(next){updateHandoff(next);setDecision(null);setVerified(false);return true;}return false;}} onJoin={()=>{const next=recordDemoSpecialistJoin(selected.id);if(next){updateHandoff(next);return true;}return false;}}/>}
    <article className="decision-card">
     <div className="decision-heading"><div><h3>Reviewer decision</h3><p>{actionable?'Choose an action and record the rationale.':'Only the current queued demo case can be updated.'}</p></div>{current&&!actionable&&<span className="recorded-chip">{current.flow.reviewEvidenceRequested?'Awaiting evidence':'Decision recorded'}</span>}</div>
     <div className="decision-options">{([['approve','Approve simulated refund'],['evidence','Request more evidence'],['deny','Deny with reason']] as const).map(([action,label])=><button key={action} className={'decision-option '+(decision===action?'decision-option-active':'')} type="button" disabled={!actionable||(action==='approve'&&blocked)||((dietary||safety)&&action==='evidence')} onClick={()=>{setDecision(action);setClause('');setVerified(false);}}><span className={'radio '+(decision===action?'radio-selected':'')}/>{missing&&action==='evidence'?'Request missing-item details':packaging&&action==='evidence'?'Request packaging details':wrong&&action==='evidence'?'Request wrong-item evidence':label}</button>)}</div>{blocked&&<p>Approval unavailable: a prior refund, missing quantity, or safety review must be addressed first.</p>}
     {(dietary||safety||cake)&&decision==='approve'&&<p><label><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)}/> I confirm independent simulated order/claim records and affected amount were checked.</label> {safety?'The safety concern remains a specialist responsibility.':'No real payment will be issued.'}</p>}
     {decision==='deny'&&<><label htmlFor="clause">Policy clause (demo)</label><select id="clause" value={clause} onChange={e=>setClause(e.target.value)} disabled={!actionable}><option value="">Select a verified reason</option>{REVIEW_DENIAL_CLAUSES.map(c=><option key={c.id} value={c.id}>{c.id} · {c.label}</option>)}</select><label><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)} disabled={!actionable}/> I confirm an independent record supports this reason (simulated human verification).</label><p>The customer will see the reason and an appeal option. Photo uncertainty alone cannot justify denial.</p></>}
     <div className="rationale-label"><label htmlFor="rationale">Rationale (required)</label><span>{rationale.length}/300</span></div><textarea id="rationale" disabled={!actionable} value={rationale} maxLength={300} onChange={e=>setRationale(e.target.value)} placeholder="Explain your decision using the available evidence."/>
     <button className="button button-primary decision-submit" type="button" disabled={!canRecord} onClick={record}>Record decision</button>
     {feedback&&<p role="status">{feedback}</p>}
     {!current&&<p>Start a customer complaint, request human review, then return to this console. The original samples are read-only illustrations.</p>}
    </article>
   </section>
  </div>
 </main>;
}
function ActiveDetail({session}:{session:ChatSession}){
 const f=session.flow,order=customerOrder(f),e=customerEvidence(f);
 return <div className="detail-grid">
  <article className="detail-card order-summary-card"><h3>Order summary</h3>{demoCustomer(f.personaId)&&<p><strong>{demoCustomer(f.personaId)?.name}</strong> · Demo trust {trustScore(missingFixture(order.order))}/100 · {demoCustomer(f.personaId)?.label}</p>}<div className="order-summary-row"><OrderThumbnail order={order}/><div><strong>{order.item} · ₹{order.amount} · Qty {order.qty}</strong><span>{order.placed} IST · simulated</span></div></div>
   {isCakeOrder(order)&&<><p><strong>Cake / bakery SKU</strong> · cake price ₹{order.amount} (excluding add-ons)</p><p>Paid add-ons: {cakeAddonRows(order.order).map(a=>a.label+' ₹'+a.paise/100).join(', ')}</p></>}
   {f.selectedIssue==='wrong_item'?<div><h3>Received dish evidence</h3><p>Source: {f.wrongCapture?.source??'Not provided'}</p>{f.wrongCapture?.source==='live'&&<img src={f.wrongCapture.image} alt="Captured open dish and label" style={{width:'100%',maxHeight:240,objectFit:'contain'}}/>}{f.wrongCapture?.source==='simulated'&&<p>Synthetic camera scenario; no actual photo was captured.</p>}<p>Experimental screen signal: {f.wrongCapture?.screen??'Unclear'} (not authentication)</p>{f.wrongCapture?.flags.map(flag=><p key={flag}>{flag}</p>)}</div>:f.selectedIssue==='damaged_packaging'?<div><p>Capture source: {f.packCapture?.source??'Not provided'}</p>{f.packCapture?.source==='live'&&<img src={f.packCapture.image} alt="Local captured packaging evidence" style={{width:'100%',maxHeight:240,objectFit:'contain'}}/>}<p>{f.packCapture?.source==='simulated'?'Synthetic camera scenario, not a real photo.':''}</p><p>Experimental screen signal: {f.packCapture?.screen??'Unclear'} (not authentication)</p>{f.packCapture?.flags.map(flag=><p key={flag}>{flag}</p>)}</div>:f.evidenceAdded&&f.selectedIssue!=='missing_item'&&!isCakeOrder(order)?<div className="received-evidence"><img src={receivedPhoto(f)} alt="Same sample evidence submitted in customer chat"/><div><strong>Received sample photo</strong><span className="advisory-chip">{f.liveAdvisory?.status==='valid'?f.liveAdvisory.advisory?.photoSignal:f.liveAdvisory?.status==='unavailable'?'unclear':e.photoSignal} (advisory)</span></div></div>:<p>{f.cakeConcern==='addons'&&cakeAddonSelection(f)?'Selected paid add-ons: '+cakeAddonSelection(f)?.labels.join(', ')+' · ₹'+missingAmount(f)+'. No photo required.':f.missingSelected?'Customer selected '+(f.missingQty??0)+' missing unit(s). No photo required.':'No sample photo was submitted.'}</p>}
   <p><strong>Receipt:</strong> {f.safetyResult||['missing_item','damaged_packaging','wrong_item'].includes(f.selectedIssue)?'Not required':f.billShared?'Shared (sample)':'Not shared'}</p><p><strong>Clarifications:</strong> {f.questions}/2</p><p className="rule-note">Rule {f.decision?.ruleNumber} · {f.decision?.reasonCode} · {f.safetyResult?SAFETY_POLICY.version:f.selectedIssue==='missing_item'?MI_POLICY.version:f.selectedIssue==='damaged_packaging'?PACK_POLICY.version:f.selectedIssue==='wrong_item'?WRONG_POLICY.version:'demo rule set v1.1'}</p>
  </article>
  <article className="detail-card advisory-card"><h3>Case summary <span>(recorded demo, advisory)</span></h3><p>Customer reported {customerIssueLabel(f).toLowerCase()} for {order.item}. {e.evidenceNote}</p>{f.cakeConcern&&<><h3>Cake execution context · {cakeRoute(f.cakeConcern)?.pillar}</h3><p>{cakeAttribution(f.cakeConcern,f.seal,f.packSeverity)}</p><p>Proposed affected amount: ₹{missingAmount(f)} · synthetic only.</p>{f.cakeConcern==='critical'&&<p><strong>Immediate P0:</strong> bakery dietary/health compliance alert recommended, no real contact sent.</p>}{f.cakeConcern==='addons'&&!f.safetyResult&&<p>Selected paid add-ons: {cakeAddonSelection(f)?.labels.join(', ')??'Not selected'} · no cake-price refund.</p>}</>}{f.liveAdvisory?.status==='valid'&&<><h3>Gemini photo assessment (advisory)</h3><p>{f.liveAdvisory.advisory?.summary}</p><p>Model confidence (uncalibrated): {f.liveAdvisory.advisory?.confidence}</p></>}{f.liveAdvisory?.status==='unavailable'&&<p>Live photo assessment unavailable. Safe fallback applied.</p>}{f.selectedIssue==='missing_item'&&<><h3>Missing item verification · synthetic</h3><p>{f.cakeConcern==='addons'?'Selected paid lines: '+(cakeAddonSelection(f)?.ids.length??0):'Quantity: '+(f.missingQty??'Not selected')+' / '+order.qty} · Seal: {f.seal??'Not reported'}</p>{f.missingResult&&<><p>Route: {f.missingResult.path} · Trust: {f.missingResult.score} ({f.missingResult.band})</p><p>Monthly before claim: {f.missingResult.count}/3 refunds · ₹{f.missingResult.usedPaise/100}/300</p><p>Kitchen response: {f.missingResult.kot} · Missing-item rate: {(missingFixture(order.order).restaurantFaultRate*100).toFixed(1)}% · Rush: {missingFixture(order.order).rush?'Yes':'No'}</p><p>Claim value ₹{f.missingResult.amountPaise/100} · Basis: {f.missingResult.verification}</p><p>{f.missingResult.faultHint}</p></>}</>} {f.selectedIssue==='damaged_packaging'&&<><h3>Packaging verification</h3><p>Damage: {f.packSeverity??'Not selected'} · affected quantity: {f.packAffectedQty??'Not selected'} / {order.qty} · seal: {f.seal??'Not reported'}</p>{f.packResult&&<><p>Route: {f.packResult.path} · synthetic trust: {f.packResult.score}</p><p>Vision: {f.packResult.vision.severity} · {f.packResult.vision.source} · confidence {f.packResult.vision.confidence} (uncalibrated)</p><p>{f.packResult.vision.summary}</p><p>Simulated policy amount: ₹{f.packResult.amountPaise/100} ({f.packResult.percent}% of affected items)</p><p>{f.packResult.faultHint}</p></>}</>}{f.selectedIssue==='wrong_item'&&<><h3>Wrong-item comparison · advisory</h3><p>Expected: {order.item} · affected qty {f.wrongQty??'Not selected'} / {order.qty}</p>{f.wrongDietary&&<p><strong>P0 dietary safety.</strong> No photo or AI required. Recommended full affected-item refund after specialist review; kitchen alert proposed, not sent.</p>}{f.wrongResult&&<><p>Route: {f.wrongResult.path} · synthetic trust {f.wrongResult.score} ({f.wrongResult.band})</p><p>OCR label: {f.wrongResult.vision.labelDish||'Unreadable'} · {f.wrongResult.ocrSignal} · confidence {f.wrongResult.vision.ocrConfidence}</p><p>Label order ID: {f.wrongResult.vision.labelOrderId||'Unreadable'} · {f.wrongResult.labelOrderSignal}</p><p>Menu vision: {f.wrongResult.vision.visualDish||'Unclear'} · {f.wrongResult.visualSignal} · confidence {f.wrongResult.vision.visionConfidence}</p><p>Source: {f.wrongResult.vision.source}; confidence is uncalibrated. Look-alike: {f.wrongResult.vision.lookAlike?'Yes':'Not indicated'}</p><p>{f.wrongResult.vision.summary}</p><p>Proposed affected-item refund: ₹{f.wrongResult.amountPaise/100} (demo)</p><p>{f.wrongResult.faultHint}</p></>}</>}<h3>Suggested action (advisory)</h3><p>Review the submitted evidence and independent records; decide with rationale. AI signals do not independently verify any claim.</p><h3>Event history · Simulated IST</h3><div className="event-history">{f.events.map(ev=><div key={ev.id} style={{display:'contents'}}><span>{ev.time}</span><span>{ev.label}</span></div>)}</div>
   <h3>Customer chat context</h3><div style={{maxHeight:230,overflowY:'auto'}}>{session.messages.map((m,i)=><p key={i}><strong>{m.role==='customer'?'Customer':m.kind==='reviewer'?'Reviewer':'Assistant'} · {m.time}: </strong>{m.text}{m.reviewer?' — '+m.reviewer.rationale:''}</p>)}</div>
  </article>
 </div>;
}
function SnapshotDetail({selected}:{selected:QueueCase}){
 const order=Object.values(CUSTOMER_ORDERS).find(o=>o.order===selected.order);
 return <div className="detail-grid"><article className="detail-card order-summary-card"><h3>Order summary</h3>{order?<div className="order-summary-row"><img src={ORDER_PHOTOS[order.id]} alt={order.item}/><div><strong>{order.item} · ₹{order.amount} · Qty {order.qty}</strong><span>{order.placed} IST · recorded sample</span></div></div>:<p>Recorded packaging case · Veg Thali · ₹310</p>}<p>{selected.tag} · sample queue state</p></article>
 <article className="detail-card advisory-card"><h3>Recorded context</h3>{selected.id==='ZP-1002'?<><p>Wrong item · Unclear photo · Clarifications 2/2.</p><img src={receivedPhoto({caseId:'ZP-1002',selectedIssue:'wrong_item'} as ChatSession['flow'])} alt="Original sample received photo" style={{maxWidth:'100%',maxHeight:180,borderRadius:8}}/><p>Rule 4 · demo rule set v1.1</p><div className="event-history"><span>8:16 PM</span><span>Issue raised</span><span>8:19 PM</span><span>Evidence shared</span><span>8:21 PM</span><span>Clarification 1</span><span>8:26 PM</span><span>Clarification 2</span><span>8:29 PM</span><span>Escalated</span></div></>:<p>This snapshot has no active customer transcript. Run the customer flow to review the full context.</p>}</article></div>;
}
