import { useEffect, useState, type ReactNode } from 'react';
import { decide, DEMO_CONFIG, decisionEffects } from '../engine/decide';
import type { CaseState, Decision } from '../engine/decide';

// Only the two synthetic reference photographs from the approved concept.
export const DEMO_ORDER_PHOTO = 'data:image/jpeg;base64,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';
export const DEMO_RECEIVED_PHOTO = 'data:image/jpeg;base64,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';
export const CUSTOMER_DEMO_KEY = 'ztrust.customer.demo.v2';

type IssueId = Exclude<CaseState['issue'], 'unknown'>;
type CaseId = 'ZP-1001' | 'ZP-1002' | 'ZP-1003' | 'ZP-1004' | 'ZP-1006' | 'ZP-1007';
type Screen = 'issue' | 'evidence' | 'resolution' | 'denied' | 'review';
type DemoOrder = { id: CaseId; order: string; item: string; amount: number; qty: number; placed: string; issue: IssueId };
export const CUSTOMER_ORDERS: Record<CaseId, DemoOrder> = {
  'ZP-1001': { id:'ZP-1001', order:'ZP-839270', item:'Chicken Biryani', amount:420, qty:1, placed:'7:50 PM', issue:'food_safety' },
  'ZP-1002': { id:'ZP-1002', order:'ZP-839271', item:'Veg Hakka Noodles', amount:250, qty:1, placed:'8:14 PM', issue:'wrong_item' },
  'ZP-1003': { id:'ZP-1003', order:'ZP-839272', item:'Paneer Wrap', amount:360, qty:2, placed:'7:57 PM', issue:'missing_item' },
  'ZP-1004': { id:'ZP-1004', order:'ZP-839273', item:'Masala Dosa', amount:180, qty:1, placed:'7:52 PM', issue:'damaged_packaging' },
  'ZP-1006': { id:'ZP-1006', order:'ZP-839275', item:'Veg Biryani', amount:280, qty:1, placed:'8:07 PM', issue:'wrong_item' },
  'ZP-1007': { id:'ZP-1007', order:'ZP-839276', item:'Paneer Tikka', amount:250, qty:1, placed:'8:10 PM', issue:'wrong_item' },
};
const issueOptions: { id: IssueId; label: string }[] = [
  { id:'food_safety', label:'Food safety or health concern' },
  { id:'wrong_item', label:'Wrong item' },
  { id:'missing_item', label:'Missing item' },
  { id:'damaged_packaging', label:'Packaging issue' },
];
const caseForIssue: Record<IssueId, CaseId> = {
  food_safety:'ZP-1001', wrong_item:'ZP-1002', missing_item:'ZP-1003', damaged_packaging:'ZP-1004',
};
const issueLabel = (id: IssueId) => issueOptions.find(i => i.id === id)?.label ?? 'Issue';
type DemoEvent = { id: string; label: string; time?: string; type: string };
export type CustomerFlow = {
  caseId: CaseId; screen: Screen; evidenceAdded: boolean; missingSelected: boolean;
  questions: number; failures: number; confirmed: boolean; notified: boolean;
  decision: Decision | null; events: DemoEvent[];
};
export function newCustomerFlow(caseId: CaseId = 'ZP-1002'): CustomerFlow {
  return { caseId, screen:'issue', evidenceAdded:false, missingSelected:false,
    questions:0, failures:0, confirmed:false, notified:false, decision:null, events:[] };
}
function getStoredFlow(): CustomerFlow {
  try {
    const raw = sessionStorage.getItem(CUSTOMER_DEMO_KEY);
    if (raw) {
      const state = JSON.parse(raw) as CustomerFlow;
      if (Object.hasOwn(CUSTOMER_ORDERS, state.caseId) &&
        ['issue','evidence','resolution','denied','review'].includes(state.screen) &&
        Number.isInteger(state.questions) && state.questions >= 0 &&
        state.questions <= DEMO_CONFIG.maxClarifications && Array.isArray(state.events)) return state;
    }
  } catch { /* Storage can be unavailable; local demo still works. */ }
  return newCustomerFlow();
}
function withEvent(flow: CustomerFlow, type: string, label: string, time?: string): CustomerFlow {
  const id = flow.caseId + ':' + (flow.events.length + 1);
  return { ...flow, events:[...flow.events, {id,type,label,time}] };
}
export function buildCustomerCase(flow: CustomerFlow, patch: Partial<CaseState> = {}): CaseState {
  const order = CUSTOMER_ORDERS[flow.caseId];
  const eligible = flow.caseId === 'ZP-1006' && flow.evidenceAdded;
  const duplicate = flow.caseId === 'ZP-1007';
  return {
    issue:order.issue, safety:order.issue === 'food_safety', humanRequested:false,
    reopened:false, appealed:false, clarificationsAsked:flow.questions,
    unsuccessfulClarifications:flow.failures, orderValuePaise:order.amount*100,
    disputed:false, aiStatus:flow.evidenceAdded ? 'valid' : 'not_needed',
    aiConfidence:flow.evidenceAdded ? (eligible ? 0.9 : 0.8) : null,
    photoSignal:flow.evidenceAdded ? (eligible ? 'supports' : 'unclear') : 'not_provided',
    policyStatus:duplicate ? 'ineligible' : eligible ? 'eligible' : 'unclear',
    orderVerified:true, requiredEvidenceVerified:eligible,
    verifiedRecord:duplicate ? 'duplicate_refund' : 'none',
    ...patch,
  };
}
export function routeCustomer(flow: CustomerFlow, patch: Partial<CaseState> = {}): CustomerFlow {
  const decision = decide(buildCustomerCase(flow, patch), {safeguards:'on'});
  const next = {...flow, decision};
  switch (decision.action) {
    case 'urgent_human':
    case 'human_review': {
      const time = flow.caseId === 'ZP-1002' && decision.reasonCode === 'LIMIT_REACHED' ? '8:29 PM' :
        flow.caseId === 'ZP-1001' ? '8:05 PM' : undefined;
      return withEvent({...next, screen:'review', confirmed:false}, 'human_queued', 'Human review requested', time);
    }
    case 'auto_resolve':
      return withEvent({...next, screen:'resolution'}, 'simulated_refund', 'Simulated resolution issued');
    case 'deny':
      return withEvent({...next, screen:'denied'}, 'case_denied', 'Decision not approved');
    case 'clarify': {
      // Only issue a new question when the engine requests it.
      const questions = flow.questions + 1;
      const time = flow.caseId === 'ZP-1002' ? (questions === 1 ? '8:21 PM' : '8:26 PM') : undefined;
      return withEvent({...next, screen:'evidence',questions}, 'clarification_asked', 'Clarification ' + questions, time);
    }
  }
}
export function startCustomer(flow: CustomerFlow): CustomerFlow {
  const time = flow.caseId === 'ZP-1002' ? '8:16 PM' : flow.caseId === 'ZP-1001' ? '8:05 PM' : undefined;
  const started = flow.events.length ? flow : withEvent(flow,'issue_raised','Issue raised',time);
  if (flow.caseId === 'ZP-1001' || flow.caseId === 'ZP-1007') return routeCustomer(started);
  return {...started,screen:'evidence'};
}
export function shareCustomerEvidence(flow: CustomerFlow): CustomerFlow {
  if (flow.evidenceAdded) return flow;
  if (flow.caseId === 'ZP-1003' && !flow.missingSelected) return flow;
  const time = flow.caseId === 'ZP-1002' ? '8:19 PM' : undefined;
  const next = withEvent({...flow,evidenceAdded:true}, 'evidence_shared',
    flow.caseId === 'ZP-1003' ? 'Missing item selected (photo optional)' : 'Recorded sample evidence shared',time);
  // Missing-item seed demonstrates an explicit human request, rather than a fabricated approval.
  return flow.caseId === 'ZP-1003' ? routeCustomer(next,{humanRequested:true}) : routeCustomer(next);
}
export function unsuccessfulAnswer(flow: CustomerFlow): CustomerFlow {
  if (flow.screen !== 'evidence' || flow.questions === 0 || flow.failures >= flow.questions) return flow;
  const next = withEvent({...flow,failures:flow.failures+1},'clarification_unsuccessful',
    'Clarification ' + flow.questions + ' could not be confirmed');
  return routeCustomer(next);
}
export function requestCustomerHuman(flow: CustomerFlow): CustomerFlow {
  if (flow.screen === 'review') return flow;
  let next = flow.events.length ? flow : withEvent(flow,'issue_raised','Issue raised',
    flow.caseId === 'ZP-1002' ? '8:16 PM' : undefined);
  if (flow.screen === 'denied') {
    next = withEvent(next,'appeal_requested','Appeal requested');
    return routeCustomer(next,{appealed:true});
  }
  if (flow.screen === 'resolution') {
    next = withEvent({...next,confirmed:false},'case_reopened','Case reopened');
    return routeCustomer(next,{reopened:true});
  }
  next = withEvent(next,'human_requested','Customer requested a person');
  return routeCustomer(next,{humanRequested:true});
}

export function CustomerSupport() {
  const [flow,setFlow] = useState<CustomerFlow>(getStoredFlow);
  const order = CUSTOMER_ORDERS[flow.caseId];
  useEffect(() => {
    try { sessionStorage.setItem(CUSTOMER_DEMO_KEY,JSON.stringify(flow)); } catch { /* optional storage */ }
  },[flow]);
  const reset = () => setFlow(newCustomerFlow());
  const onHuman = () => setFlow(requestCustomerHuman);
  const chooseCase = (caseId: CaseId) => setFlow(newCustomerFlow(caseId));
  const chooseIssue = (issue: IssueId) => {
    if (issue === order.issue) {
      if (issue === 'food_safety') setFlow(startCustomer(newCustomerFlow('ZP-1001')));
      return;
    }
    const next = newCustomerFlow(caseForIssue[issue]);
    setFlow(issue === 'food_safety' ? startCustomer(next) : next);
  };
  const subtitle = issueLabel(order.issue) + ' · Case ' + order.id;

  if (flow.screen === 'review') {
    const safety = order.issue === 'food_safety';
    const reason = flow.decision?.explanation ?? 'A person will review your case.';
    const packet = flow.decision ? decisionEffects(flow.decision,{safeguards:'on'},{
      caseId:order.id,orderId:order.order,summary:issueLabel(order.issue),
      evidenceIds:flow.evidenceAdded ? ['E-'+order.id] : [],
      eventIds:flow.events.map(e=>e.id),
    }).handoffContext : null;
    return <CustomerShell title={safety ? 'Food safety concern' : 'Human review'} subtitle={subtitle}>
      <section className="review-request-card">
        <h2>{safety ? "We're sending this to a specialist team right away" : 'Review requested'}</h2>
        <p>{reason}</p>
        {!safety && <p>{packet?.evidenceIds.length ? "The reviewer will see your evidence and messages when the handoff is connected." : 'Your existing messages will be included in the demo handoff context.'}</p>}
        <p className="muted-copy">Local simulated queue; not connected to a real support team.</p>
      </section>
      <section className="wait-card">
        <h2>{safety ? 'Priority specialist queue' : 'About '+DEMO_CONFIG.defaultWaitMinutes+' min (demo assumption)'}</h2>
        <p>Queued · Availability is not guaranteed.</p>
      </section>
      {safety && <div className="emergency-note">If you need urgent emergency help in India, call 112. This simulation cannot contact emergency services.</div>}
      <section className="timeline-card">
        <h2>Case timeline · Demo (IST)</h2>
        {flow.events.filter(e=>e.type!=='clarification_unsuccessful').map(e=><div className="timeline-row" key={e.id}><span className="timeline-dot"/><span className="timeline-time">{e.time ?? '—'}</span><span>{e.label}</span></div>)}
      </section>
      <button className="button button-primary" type="button" disabled={flow.notified} onClick={()=>setFlow(f=>({...f,notified:true}))}>{flow.notified ? 'Demo notification requested' : 'Notify me'}</button>
      <button className="button button-secondary" type="button" onClick={reset}>Start another demo case</button>
    </CustomerShell>;
  }
  if (flow.screen === 'resolution') {
    return <CustomerShell title={flow.confirmed ? 'Your issue is resolved' : 'Your resolution'} subtitle={'Case '+order.id} onReview={onHuman}>
      <section className="resolution-card">
        <p className="card-kicker">Simulated refund</p>
        <p className="refund-amount">₹{order.amount}</p>
        <p className="resolution-copy">{flow.decision?.explanation}</p>
        <p className="clause-copy">Policy clause {flow.decision?.clauseId} (demo)</p>
        <p className="muted-copy">Refund ETA: 2–3 days (demo assumption)</p>
      </section>
      {flow.confirmed ? <div className="confirmation-card"><strong>Thanks for confirming.</strong><span>This simulated case is customer-confirmed.</span><button className="text-button" type="button" onClick={reset}>Start another demo case</button></div> :
        <section className="resolution-question"><h2 className="section-heading">Was your problem solved?</h2>
          <button className="button button-secondary" type="button" onClick={()=>setFlow(f=>withEvent({...f,confirmed:true},'customer_confirmed','Customer confirmed resolution'))}>Yes</button>
          <button className="button button-secondary" type="button" onClick={onHuman}>No, talk to a person</button>
        </section>}
    </CustomerShell>;
  }
  if (flow.screen === 'denied') {
    return <CustomerShell title="We couldn't approve this refund" subtitle={'Case '+order.id} onReview={onHuman}>
      <section className="clarification-card"><h2>Why this decision?</h2><p>{flow.decision?.explanation}</p></section>
      <section className="instruction-card"><strong>What we checked</strong><p>Verified simulated order and prior refund record. Policy clause {flow.decision?.clauseId} (demo).</p></section>
      <p>A person reviews every appeal.</p>
      <button className="button button-primary" type="button" onClick={onHuman}>Appeal this decision</button>
    </CustomerShell>;
  }
  if (flow.screen === 'evidence') {
    const missing = order.issue === 'missing_item';
    const hasPhoto = order.id === 'ZP-1002';
    return <CustomerShell title={missing ? 'Select missing item' : 'Share evidence'} subtitle={subtitle} onReview={onHuman}>
      <div className="instruction-card">{missing ? 'Select the item that was missing. A photo is optional.' : 'Share the recorded sample evidence for your simulated order.'}</div>
      {missing ? <button type="button" className={'choice-card '+(flow.missingSelected?'choice-selected':'')} aria-pressed={flow.missingSelected} onClick={()=>setFlow(f=>({...f,missingSelected:!f.missingSelected}))}><span>{order.item} · 1 missing</span><span className={'radio '+(flow.missingSelected?'radio-selected':'')}/></button> :
      hasPhoto ? <img className="evidence-photo" src={DEMO_RECEIVED_PHOTO} alt="Synthetic received-food photo, different dish from noodles"/> : <div className="instruction-card">Recorded demo evidence fixture · No real photo required.</div>}
      {flow.evidenceAdded && <div className="success-card"><h2>Evidence received</h2><p>Your recorded sample evidence is saved in the local demo.</p></div>}
      {flow.questions > 0 && <div className="clarification-card"><h2>Clarification {flow.questions} of {DEMO_CONFIG.maxClarifications}</h2><p>{flow.questions===1 ? 'Can you include the label or bill in the photo?' : 'Can you provide another photo showing the item and packaging?'}</p><p className="muted-copy">This recorded scenario cannot provide further evidence.</p></div>}
      {!flow.evidenceAdded ? <button className="button button-primary" type="button" disabled={missing && !flow.missingSelected} onClick={()=>setFlow(shareCustomerEvidence)}>{missing ? 'Share item and request review' : 'Share sample evidence'}</button> :
      flow.questions > 0 ? <button className="button button-primary" type="button" onClick={()=>setFlow(unsuccessfulAnswer)}>I can't provide this</button> : null}
    </CustomerShell>;
  }
  return <CustomerShell title="Report an issue" subtitle="Choose what went wrong with your order." onReview={onHuman}>
    <label className="muted-copy" htmlFor="demo-order">Demo order · recorded scenarios</label>
    <select id="demo-order" value={flow.caseId} onChange={e=>chooseCase(e.target.value as CaseId)}>
      {Object.values(CUSTOMER_ORDERS).map(o=><option value={o.id} key={o.id}>{o.id} · {o.item}</option>)}
    </select>
    <article className="order-card">
      {order.id==='ZP-1002' && <img className="order-thumb" src={DEMO_ORDER_PHOTO} alt="Synthetic Veg Hakka Noodles order photo"/>}
      <div><h2>{order.item} <span className="order-price">· ₹{order.amount}</span></h2><p>Qty {order.qty} · Order #{order.order}</p><p>Demo date, {order.placed} IST</p></div>
    </article>
    <section className="choice-section" aria-labelledby="problem-heading">
      <h2 id="problem-heading" className="section-heading">What happened?</h2>
      <div className="choice-list">
        {issueOptions.map(option=><button type="button" key={option.id}
          className={'choice-card '+(option.id==='food_safety'?'choice-warning ':'')+(order.issue===option.id?'choice-selected':'')}
          aria-pressed={order.issue===option.id} onClick={()=>chooseIssue(option.id)}>
          <span>{option.label}</span><span className={'radio '+(order.issue===option.id?'radio-selected':'')} aria-hidden="true"/>
        </button>)}
      </div>
    </section>
    <button className="button button-primary" type="button" onClick={()=>setFlow(startCustomer)}>Continue</button>
  </CustomerShell>;
}

function CustomerShell({children,title,subtitle,onReview}:{children:ReactNode;title:string;subtitle:string;onReview?:()=>void}) {
  return <main className="customer-page">
    <div className="customer-heading"><h1>{title}</h1><p className="page-subtitle">{subtitle}</p></div>
    {children}
    {onReview && title!=='Your resolution' && <button className="button button-secondary customer-person-button" type="button" onClick={onReview}>Talk to a person</button>}
  </main>;
}
