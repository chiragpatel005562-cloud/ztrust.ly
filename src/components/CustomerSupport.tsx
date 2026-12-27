import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { decide, DEMO_CONFIG } from '../engine/decide';
import type { CaseState, Decision } from '../engine/decide';
import { aiConfigured, aiEnabled, setAIAccessCode, verifyAIConnection, detectLanguage, localIntent, localComplaintIssue, getAdvisory, type Language, type AdvisoryResult } from '../engine/aiAssist';
import { tr, type UiLanguage } from '../engine/language';
const LanguageContext=createContext<UiLanguage>('en');
const useCopy=()=>{const lang=useContext(LanguageContext);return (text:string)=>tr(text,lang);};
import { evaluateMissing, missingFixture, loadRefunds, saveRefund, monthKey, type Seal, type Kot, type RefundEntry, type MissingResult } from '../engine/missingItem';
import { LiveCamera } from './LiveCamera';
import { DemoCustomerPanel } from './DemoCustomerPanel';
import { QuantityStepper } from './QuantityStepper';
import { demoCustomer, personaOrderId, DEFAULT_DEMO_CUSTOMER, type DemoCustomerId } from '../engine/demoCustomers';
import { CakeAddonChecklist } from './CakeAddonChecklist';
import { CAKE_ORDER_PHOTOS } from '../engine/cakePhotos';
import { CAKE_ORDERS, CAKE_ROUTES, cakeRoute, cakeAddonRows, isCakeOrder, selectedCakeAddons, cakeAddonRefund, cakeSeverityLabel, type CakeCaseId, type CakeRouteId, type CakeAddonId } from '../engine/cakeIssue';
import { SafetyTriageCard, SafetyCamera } from './SafetyTriageCard';
import { evaluateSafety, classifySafetyText, isP0, isSafetyConcern, safetyLabel, emptyOps, loadSafetyOps, saveSafetyOps, safetyReport, upsertSafetyReport, classifySafetyReport, recordSafetyReport, type SafetyConcern, type SafetyResult, type SafetyOps } from '../engine/safetyTriage';
import { WrongItemCamera } from './WrongItemCamera';
import { evaluateWrongItem, wrongFixture, wrongMenu, noWrongVision, isWrongSignals, dietaryViolationText, type WrongVision, type WrongResult } from '../engine/wrongItem';
import { evaluatePackaging, packagingFixture, unavailableVision, isCapture, isSeverity, type CaptureEvidence, type Severity, type PackVision, type PackagingResult } from '../engine/packagingIssue';
import { assessDemoEvidence, demoRefundAmount } from '../engine/demoEvidence';

// Only the two synthetic reference photographs from the approved concept.
export const DEMO_ORDER_PHOTO = 'data:image/jpeg;base64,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';
export const DEMO_RECEIVED_PHOTO = 'data:image/jpeg;base64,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';
export const CUSTOMER_DEMO_KEY = 'ztrust.customer.demo.v7';

type IssueId = Exclude<CaseState['issue'], 'unknown'>;
type CaseId = CakeCaseId | 'ZP-1001' | 'ZP-1002' | 'ZP-1003' | 'ZP-1004' | 'ZP-1006' | 'ZP-1007' | 'ZP-1008' | 'ZP-1009';
type Screen = 'orders' | 'issue' | 'evidence' | 'resolution' | 'denied' | 'review';
type DemoOrder = { id: CaseId; order: string; item: string; amount: number; qty: number; placed: string; issue: IssueId; category?:'cake_bakery'; addons?:readonly CakeAddonId[] };
export const CUSTOMER_ORDERS: Record<CaseId, DemoOrder> = {
  'ZP-1002': { id:'ZP-1002', order:'ZP-839271', item:'Veg Hakka Noodles', amount:250, qty:1, placed:'8:14 PM', issue:'wrong_item' },
  'ZP-1001': { id:'ZP-1001', order:'ZP-839270', item:'Chicken Biryani', amount:420, qty:1, placed:'7:50 PM', issue:'food_safety' },
  'ZP-1010':CAKE_ORDERS[0],
  'ZP-1003': { id:'ZP-1003', order:'ZP-839272', item:'Paneer Wrap', amount:360, qty:2, placed:'7:57 PM', issue:'missing_item' },
  'ZP-1004': { id:'ZP-1004', order:'ZP-839273', item:'Masala Dosa', amount:180, qty:1, placed:'7:52 PM', issue:'damaged_packaging' },
  'ZP-1011':CAKE_ORDERS[1],
  'ZP-1006': { id:'ZP-1006', order:'ZP-839275', item:'Veg Biryani', amount:280, qty:1, placed:'8:07 PM', issue:'wrong_item' },
  'ZP-1007': { id:'ZP-1007', order:'ZP-839276', item:'Paneer Tikka', amount:250, qty:1, placed:'8:10 PM', issue:'wrong_item' },
  'ZP-1012':CAKE_ORDERS[2],
  'ZP-1008': { id:'ZP-1008', order:'ZP-839277', item:'Paneer Wrap', amount:120, qty:1, placed:'7:45 PM', issue:'missing_item' },
  'ZP-1009': { id:'ZP-1009', order:'ZP-839278', item:'Paneer Wrap', amount:220, qty:1, placed:'7:48 PM', issue:'missing_item' },
  'ZP-1013':CAKE_ORDERS[3],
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
export const issueLabel = (id: IssueId) => issueOptions.find(i => i.id === id)?.label ?? 'Issue';
type DemoEvent = { id: string; label: string; time?: string; type: string };
export type CustomerFlow = {
  caseId: CaseId; personaId?:DemoCustomerId; attempt?:number; selectedIssue: IssueId; screen: Screen; evidenceAdded: boolean; missingSelected: boolean; billShared: boolean; reviewEvidenceRequested: boolean;
  questions: number; failures: number; confirmed: boolean; notified: boolean;
  decision: Decision | null; events: DemoEvent[]; liveAdvisory?:AdvisoryResult; missingStep?:'item'|'seal'|'ping'|'done'; missingQty?:number; seal?:Seal; missingResult?:MissingResult; resolvedAt?:number; packStep?:'camera'|'details'|'verify'|'done'; packCapture?:CaptureEvidence; packSeverity?:Severity; packAffectedQty?:number; packResult?:PackagingResult; wrongStep?:'dietary'|'camera'|'verify'|'done'; wrongCapture?:CaptureEvidence; wrongQty?:number; wrongDietary?:boolean; wrongResult?:WrongResult; safetyStep?:'intake'|'photo'|'done'; safetyConcern?:SafetyConcern; safetyQty?:number; safetyNote?:string; safetyCapture?:CaptureEvidence; safetyResult?:SafetyResult; safetyRerouted?:Exclude<IssueId,'food_safety'>; safetyTag?:'misclassified'|'confirmed_abuse'; safetyCallback?:boolean; safetyJoined?:boolean; cakeConcern?:CakeRouteId; cakeAddons?:CakeAddonId[];
};
export const customerIssueLabel=(f:CustomerFlow)=>cakeRoute(f.cakeConcern)?.label??issueLabel(f.selectedIssue);
export function customerOrder(flow:Pick<CustomerFlow,'caseId'|'personaId'>):DemoOrder {
 const order=CUSTOMER_ORDERS[flow.caseId];
 return flow.personaId?{...order,order:personaOrderId(order.order,flow.personaId)}:order;
}
export const cakeAddonSelection=(f:CustomerFlow)=>selectedCakeAddons(customerOrder(f).order,f.cakeAddons);
export function newCustomerFlow(caseId: CaseId = 'ZP-1002',personaId?:DemoCustomerId,attempt=1): CustomerFlow {
  return { caseId, ...(demoCustomer(personaId)?{personaId,attempt}:{}), selectedIssue:CUSTOMER_ORDERS[caseId].issue, screen:'issue', evidenceAdded:false, missingSelected:false,billShared:false,reviewEvidenceRequested:false,
    questions:0, failures:0, confirmed:false, notified:false, decision:null, events:[] };
}
function withEvent(flow: CustomerFlow, type: string, label: string, time?: string): CustomerFlow {
  const id = customerCaseRef(flow) + ':' + (flow.events.length + 1);
  time = time ?? nextDemoTime(flow);
  return { ...flow, events:[...flow.events, {id,type,label,time}] };
}
export function customerEvidence(flow:CustomerFlow) {
  const order=customerOrder(flow);
  if(flow.safetyResult||flow.selectedIssue==='food_safety')return {policyStatus:'unclear' as const,requiredEvidenceVerified:false,verifiedRecord:'none' as const,photoSignal:'not_provided' as const,aiStatus:'not_needed' as const,aiConfidence:null,evidenceNote:flow.safetyResult?.decision.explanation??'Silent safety triage: reported concern, not a verified violation.'};
  if(flow.selectedIssue==='missing_item')return {policyStatus:'unclear' as const,requiredEvidenceVerified:false,verifiedRecord:'none' as const,photoSignal:'not_provided' as const,aiStatus:'not_needed' as const,aiConfidence:null,evidenceNote:flow.missingResult?.reason??'Photo-less missing-item verification; no photo or paper bill required.'};
  if(flow.selectedIssue==='damaged_packaging')return {policyStatus:'unclear' as const,requiredEvidenceVerified:false,verifiedRecord:'none' as const,photoSignal:'not_provided' as const,aiStatus:'not_needed' as const,aiConfidence:null,evidenceNote:flow.packResult?.decision.explanation??'Packaging verification: live camera or human review.'};
  if(flow.selectedIssue==='wrong_item')return {policyStatus:'unclear' as const,requiredEvidenceVerified:false,verifiedRecord:'none' as const,photoSignal:'not_provided' as const,aiStatus:'not_needed' as const,aiConfidence:null,evidenceNote:flow.wrongResult?.decision.explanation??'Wrong-item verification: dietary check, guided camera, label and menu comparison.'};
  return assessDemoEvidence(order.order,flow.selectedIssue,{photoShared:flow.evidenceAdded,
    missingItemSelected:false,billShared:flow.billShared});
}
export function buildCustomerCase(flow: CustomerFlow, patch: Partial<CaseState> = {}): CaseState {
  const order = customerOrder(flow);
  const evidence=customerEvidence(flow);
  const ai=flow.liveAdvisory;
  const live=ai?.status==='valid'&&ai.advisory;
  return {issue:flow.selectedIssue,safety:flow.selectedIssue==='food_safety',humanRequested:false,
    reopened:false,appealed:false,clarificationsAsked:flow.questions,unsuccessfulClarifications:flow.failures,
    orderValuePaise:order.amount*100,disputed:!!(live&&live.photoSignal==='contradicts'),aiStatus:ai?.status==='unavailable'?'timeout':live?(live.photoSignal==='unclear'||live.photoSignal==='not_provided'?'low_confidence':'valid'):evidence.aiStatus,aiConfidence:live?live.confidence:evidence.aiConfidence,
    photoSignal:live?live.photoSignal:evidence.photoSignal,policyStatus:evidence.policyStatus,orderVerified:true,
    requiredEvidenceVerified:evidence.requiredEvidenceVerified,verifiedRecord:evidence.verifiedRecord,...patch};
}
export function routeCustomer(flow: CustomerFlow, patch: Partial<CaseState> = {}): CustomerFlow {
  const decision = decide(buildCustomerCase(flow, patch), {safeguards:'on'});
  const next = {...flow, decision};
  switch (decision.action) {
    case 'urgent_human':
    case 'human_review': {
      const time = customerCaseRef(flow) === 'ZP-1002' && decision.reasonCode === 'LIMIT_REACHED' ? '8:29 PM' :
        customerCaseRef(flow) === 'ZP-1001' ? '8:05 PM' : undefined;
      return withEvent({...next, screen:'review', confirmed:false}, 'human_queued', 'Human review requested', time);
    }
    case 'auto_resolve':
      return withEvent({...next, screen:'resolution'}, 'simulated_refund', 'Simulated resolution issued');
    case 'deny':
      return withEvent({...next, screen:'denied'}, 'case_denied', 'Decision not approved');
    case 'clarify': {
      // Only issue a new question when the engine requests it.
      const questions = flow.questions + 1;
      const time = customerCaseRef(flow) === 'ZP-1002' ? (questions === 1 ? '8:21 PM' : '8:26 PM') : undefined;
      return withEvent({...next, screen:'evidence',questions}, 'clarification_asked', 'Clarification ' + questions, time);
    }
  }
}
export function startCustomer(flow: CustomerFlow): CustomerFlow {
  const time = customerCaseRef(flow) === 'ZP-1002' ? '8:16 PM' : customerCaseRef(flow) === 'ZP-1001' ? '8:05 PM' : undefined;
  const started = flow.events.length ? flow : withEvent(flow,'issue_raised','Issue raised',time);
  if (flow.selectedIssue === 'food_safety') return {...started,screen:'evidence',safetyStep:'intake'};
  if (customerEvidence(flow).verifiedRecord==='duplicate_refund') return routeCustomer(started);
  return {...started,screen:'evidence',...(flow.selectedIssue==='missing_item'?{missingStep:'item' as const}:flow.selectedIssue==='damaged_packaging'?{packStep:'camera' as const}:flow.selectedIssue==='wrong_item'?{wrongStep:'dietary' as const}:{})};
}
export function shareCustomerEvidence(flow: CustomerFlow): CustomerFlow {
  if (flow.evidenceAdded) return flow;
  if (['missing_item','damaged_packaging','wrong_item'].includes(flow.selectedIssue)) return flow; // Dedicated Pillar 1 state machine owns missing claims.
  const time = customerCaseRef(flow) === 'ZP-1002' ? '8:19 PM' : undefined;
  const next = withEvent({...flow,evidenceAdded:true}, 'evidence_shared',
    'Recorded sample evidence shared',time);
  return routeCustomer(next);
}
export function submitDemoBill(flow:CustomerFlow):CustomerFlow {
  if(flow.screen!=='evidence'||flow.questions!==1||flow.billShared) return flow;
  const next=withEvent({...flow,billShared:true},'clarification_reply','Sample bill shared; assessed against synthetic records');
  if(customerEvidence(next).requiredEvidenceVerified) return routeCustomer(next);
  return unsuccessfulAnswer(next);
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
    customerCaseRef(flow) === 'ZP-1002' ? '8:16 PM' : undefined);
  if(flow.safetyResult){
    const expired=!!flow.resolvedAt&&Date.now()-flow.resolvedAt>24*60*60*1000;
    const event=flow.screen==='denied'?'appeal_requested':flow.screen==='resolution'&&!expired?'case_reopened':'human_requested';
    const p0=flow.safetyResult.tier==='P0'&&!flow.safetyRerouted;
    const decision:Decision={action:p0?'urgent_human':'human_review',reasonCode:p0?'SAFETY_P0_REVIEW':'SAFETY_HUMAN_REVIEW',ruleNumber:p0?1:20,clauseId:null,explanation:'A person will review your safety case. No further automated decision.'};
    return withEvent(withEvent({...next,screen:'review',confirmed:false,decision,reviewEvidenceRequested:false},event,'Safety case returned to human review'),'human_queued','Safety human review requested');
  }
  if (flow.screen === 'denied') {
    next = withEvent(next,'appeal_requested','Appeal requested');
    return routeCustomer(next,{appealed:true});
  }
  if (flow.screen === 'resolution') {
    const expired=(['missing_item','damaged_packaging','wrong_item'].includes(flow.selectedIssue)||flow.safetyResult)&&flow.resolvedAt&&Date.now()-flow.resolvedAt>24*60*60*1000;
    if(expired)return routeCustomer(withEvent(next,'human_requested','Reopen window expired; new human review requested'),{humanRequested:true});
    next = withEvent({...next,confirmed:false},'case_reopened','Case reopened');
    return routeCustomer(next,{reopened:true});
  }
  next = withEvent(next,'human_requested','Customer requested a person');
  return routeCustomer(next,{humanRequested:true});
}


const BASE_ORDER_PHOTOS = {
 'ZP-1002': DEMO_ORDER_PHOTO,
 'ZP-1001': 'data:image/jpeg;base64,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',
 'ZP-1003': 'data:image/jpeg;base64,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',
 'ZP-1004': 'data:image/jpeg;base64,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',
 'ZP-1005': 'data:image/jpeg;base64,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',
 'ZP-1006': 'data:image/jpeg;base64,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',
 'ZP-1007': 'data:image/jpeg;base64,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',
};
export const ORDER_PHOTOS:Record<CaseId|'ZP-1005',string>={...BASE_ORDER_PHOTOS,'ZP-1008':BASE_ORDER_PHOTOS['ZP-1003'],'ZP-1009':BASE_ORDER_PHOTOS['ZP-1003'],...CAKE_ORDER_PHOTOS};
export function OrderThumbnail({order,className}:{order:DemoOrder;className?:string}){
 return <img className={className} src={ORDER_PHOTOS[order.id]} alt={order.item+(isCakeOrder(order)?' (synthetic catalogue image, not claim evidence)':' (simulated image)')}/>;
}
export function customerCaseRef(flow: CustomerFlow): string {
 const order=customerOrder(flow);
 const id=flow.personaId?flow.caseId+'-'+flow.personaId.toUpperCase()+'-'+String(flow.attempt??1).padStart(2,'0'):flow.caseId;
 return flow.cakeConcern?id+'-CAKE-'+flow.cakeConcern.toUpperCase():flow.selectedIssue===order.issue ? id : id+'-'+flow.selectedIssue.toUpperCase();
}
function nextDemoTime(flow: CustomerFlow): string {
 const last=flow.events[flow.events.length-1]?.time ?? customerOrder(flow).placed;
 const m=last.match(/(\d+):(\d+)\s*(AM|PM)/);
 if(!m) return '8:00 PM';
 const minute=((Number(m[1])%12+(m[3]==='PM'?12:0))*60+Number(m[2])+1)%1440;
 return ((Math.floor(minute/60)%12)||12)+':'+String(minute%60).padStart(2,'0')+' '+(minute>=720?'PM':'AM');
}

function OrderCard({ order, onHelp }: { order: DemoOrder; onHelp?: () => void }) {
  const t=useCopy();
 return <article className={onHelp?'polish-order-list-card':'order-card polish-order-summary'}>
   <div className="polish-order-row"><OrderThumbnail order={order} className="order-thumb"/>
    <div className="polish-order-info"><h2>{t(order.item)}</h2><p>{t("Qty")} {order.qty} · ₹{order.amount}{isCakeOrder(order)?' · '+t("Cake price"):''}</p>{isCakeOrder(order)&&<p>{t("Paid add-ons")}: ₹{cakeAddonRows(order.order).reduce((n,a)=>n+a.paise,0)/100}</p>}<p>{t("Order")} #{order.order}</p><p>{order.placed} IST · {t("Demo order")}</p></div>
   </div>
   {onHelp && <button type="button" className="polish-order-help" onClick={onHelp}>{t("Get help with this order")} <span aria-hidden="true">›</span></button>}
 </article>;
}
const Primary = ({children,onClick,disabled=false}:{children:ReactNode;onClick:()=>void;disabled?:boolean}) => <button type="button" className="button button-primary" disabled={disabled} onClick={onClick}>{children}</button>;
const Secondary = ({children,onClick,disabled=false}:{children:ReactNode;onClick:()=>void;disabled?:boolean}) => <button type="button" className="button button-secondary" disabled={disabled} onClick={onClick}>{children}</button>;

export type ChatMessage = {
  role: 'customer' | 'assistant'; text: string; time: string;
  kind?: 'order' | 'photo' | 'pack_photo' | 'wrong_photo' | 'safety_photo' | 'bill' | 'item' | 'decision' | 'notification' | 'reviewer';
  reviewer?: ReviewerRecord; language?:Language; literal?:boolean; evidenceImage?:string;
  outcome?: 'resolution' | 'denied' | 'review'; decision?: Decision;
};
export type ChatSession = { flow: CustomerFlow; messages: ChatMessage[]; replyLanguage?:Language; intakeAcknowledged?:boolean };
export type ChatAction = 'start' | 'cake_select' | 'cake_addons' | 'review_cake_addons' | 'safety_choose' | 'safety_other' | 'safety_capture' | 'safety_simulate' | 'safety_skip' | 'safety_note' | 'safety_callback' | 'safety_advisory' | 'wrong_dietary' | 'wrong_capture' | 'wrong_simulate' | 'wrong_skip' | 'wrong_verify' | 'review_wrong_capture' | 'review_wrong_simulate' | 'review_wrong_skip' | 'pack_capture' | 'pack_simulate' | 'pack_skip' | 'pack_details' | 'pack_verify' | 'review_pack_details' | 'photo' | 'missing' | 'missing_seal' | 'missing_ping' | 'review_missing_details' | 'bill' | 'second_photo' | 'missing_confirm' | 'review_evidence' | 'review_skip' | 'skip' | 'human' | 'yes' | 'notify' | 'text';
export function newChat(caseId: CaseId = 'ZP-1002', showOrders = true,personaId?:DemoCustomerId,attempt=1): ChatSession {
  const flow = newCustomerFlow(caseId,personaId,attempt);
  return {flow: {...flow, screen:showOrders?'orders':'issue'}, messages:[]};
}
function loadChat(): ChatSession {
  try {
    const raw = sessionStorage.getItem(CUSTOMER_DEMO_KEY);
    if(raw) {
      const state = JSON.parse(raw) as ChatSession;
      const f = state.flow;
      if(f && Object.hasOwn(CUSTOMER_ORDERS, f.caseId) && (!f.personaId||!!demoCustomer(f.personaId)) && issueOptions.some(i=>i.id===f.selectedIssue)
        && ['orders','issue','evidence','resolution','denied','review'].includes(f.screen)
        && Array.isArray(f.events) && Array.isArray(state.messages)
        && Number.isInteger(f.questions) && f.questions>=0 && f.questions<=DEMO_CONFIG.maxClarifications) {
          if(isCakeOrder(customerOrder(f))&&f.cakeConcern&&!cakeRoute(f.cakeConcern))return newChat(f.caseId,false,f.personaId,f.attempt);
           if(f.screen==='evidence'&&((f.selectedIssue==='missing_item'&&!f.missingStep)||(f.selectedIssue==='damaged_packaging'&&!f.packStep)||(f.selectedIssue==='wrong_item'&&!f.wrongStep)||(f.selectedIssue==='food_safety'&&!f.safetyStep)))return newChat(f.caseId,false,f.personaId,f.attempt);
          if(f.screen==='orders'&&!f.personaId)return newChat(f.caseId,true,DEFAULT_DEMO_CUSTOMER);
          const messages=state.messages.map((m,i)=>i===0&&m.role==='customer'&&!m.kind?{...m,kind:'order' as const}:m);
          return {...state,messages};
        }
    }
  } catch { /* optional session storage */ }
  return newChat('ZP-1002',true,DEFAULT_DEMO_CUSTOMER);
}
const lastTime = (f: CustomerFlow) => f.events.at(-1)?.time ?? customerOrder(f).placed;
function addMessage(s: ChatSession, role: ChatMessage['role'], text: string, extra: Partial<ChatMessage> = {}): ChatSession {
  return {...s,messages:[...s.messages,{role,text,time:lastTime(s.flow),language:s.replyLanguage,...extra}]};
}
export function receivedPhoto(f: CustomerFlow): string {
  // All are preloaded illustrations, not actual submitted images or evidence of fraud.
  // Cake catalogue photos identify the purchased SKU only, never the received/damaged evidence.
  if(isCakeOrder(customerOrder(f)))return '';
  if(f.caseId==='ZP-1002' && f.selectedIssue==='wrong_item') return DEMO_RECEIVED_PHOTO;
  if(f.selectedIssue==='wrong_item') return ORDER_PHOTOS[f.caseId==='ZP-1003'?'ZP-1004':'ZP-1003'];
  return ORDER_PHOTOS[f.caseId];
}
function nextAssistant(s: ChatSession): ChatSession {
  const f=s.flow;
  if(f.screen==='review'&&f.safetyResult){
    const p0=f.safetyResult.tier==='P0'&&!f.safetyRerouted;
    return addMessage(s,'assistant',p0?'We are prioritizing your safety concern. A specialist review is requested (demo).':'Your safety concern will be reviewed by a person. You do not need to repeat the details.',{kind:'decision',outcome:'review',decision:f.decision??undefined});
  }
  if(f.screen==='review') {
    const safety=f.decision?.action==='urgent_human';
    const msg=safety?"We're sending this to a specialist team right away.":
      f.decision?.reasonCode==='LIMIT_REACHED'?"I couldn't confirm the issue after 2 questions. I'm forwarding your case for human review.":
      "I've requested a person to review your case.";
    return addMessage(s,'assistant',msg,{kind:'decision',outcome:'review',decision:f.decision??undefined});
  }
  if(f.screen==='resolution'&&f.safetyResult)return addMessage(s,'assistant','The demo safety policy allows a full affected-item refund. This does not verify a hygiene violation.',{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='resolution'&&f.cakeConcern==='addons')return addMessage(s,'assistant','Your selected paid add-ons qualify for a simulated refund. The cake price is not included.',{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='resolution'&&f.selectedIssue==='missing_item')return addMessage(s,'assistant',f.missingResult?.verification==='partner_confirmation'?'The simulated kitchen record confirms your claim.':'Your claim qualifies under the simulated goodwill policy.',{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='resolution'&&f.selectedIssue==='damaged_packaging')return addMessage(s,'assistant','The packaging demo rules confirm a simulated affected-item refund.',{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='resolution'&&f.selectedIssue==='wrong_item')return addMessage(s,'assistant',f.wrongResult?.path==='trust_fallback'?'The demo trust policy allows a goodwill refund. The dish mismatch is not verified.':'The demo label or menu comparison supports a simulated refund.',{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='resolution') return addMessage(s,'assistant',"The demo records confirm you're eligible for a simulated refund.",{kind:'decision',outcome:'resolution',decision:f.decision??undefined});
  if(f.screen==='denied') return addMessage(s,'assistant',"We couldn't approve this refund. Here's the reason and how to appeal.",{kind:'decision',outcome:'denied',decision:f.decision??undefined});
  if(f.safetyStep==='photo')return addMessage(s,'assistant','You may share a photo if it is safe and available. You can skip without losing access to review.');
  if(f.selectedIssue==='food_safety')return addMessage(addMessage(s,'assistant','I am sorry about your food safety concern.'),'assistant','What happened to your food?');
  if(f.selectedIssue==='missing_item') {
    if(f.missingStep==='item'&&f.cakeConcern==='addons')return addMessage(addMessage(s,'assistant',"I'm sorry your cake add-ons were missing."),'assistant','Choose the missing paid add-ons. No photo or bill is needed.');
    if(f.missingStep==='seal')return addMessage(s,'assistant','Was the tamper-evident seal broken?');
    if(f.missingStep==='ping')return addMessage(s,'assistant','I am checking the simulated kitchen record. No photo or bill is needed.');
    return addMessage(addMessage(s,'assistant',"I'm sorry an item was missing."),'assistant','Select the missing item and quantity. No photo or paper bill is needed.');
  }
  if(f.selectedIssue==='damaged_packaging'){
    if(f.packStep==='details')return addMessage(s,'assistant','Select the damage severity, affected quantity and seal status. No bill is needed.');
    if(f.packStep==='camera'&&f.cakeConcern==='damage')return addMessage(addMessage(s,'assistant',"I'm sorry your celebration cake was damaged."),'assistant','Please capture the cake and its box using the in-app camera. You can skip to human review.');
    if(f.packStep==='verify')return addMessage(s,'assistant','Checking the photo and damage details.');
    return addMessage(addMessage(s,'assistant',"I'm sorry about the packaging issue."),'assistant','Please capture the damaged packaging using the in-app camera.');
  }
  if(f.selectedIssue==='wrong_item'){
    if(f.wrongStep==='camera')return addMessage(s,'assistant','Please capture the open dish with its lid sticker or KOT slip if available.');
    if(f.wrongStep==='verify')return addMessage(s,'assistant','Checking the label and comparing the dish with the demo menu.');
    return addMessage(addMessage(s,'assistant',"I'm sorry you received the wrong item."),'assistant','Did you receive a non-veg item in a veg order?');
  }
  // Acknowledgement and question are separate assistant messages.
  if(f.questions===1) return addMessage(addMessage(s,'assistant',"Thank you for sharing the sample photo."),'assistant',"Could you also share the bill or packaging label?\nClarification 1 of 2");
  if(f.questions===2) return addMessage(addMessage(s,'assistant',"I still couldn't verify the claim from the recorded information."),'assistant',"Could you share another photo showing both the item and its packaging?\nClarification 2 of 2");
  const acknowledgement="I'm sorry you received the wrong item.";
  const question="Could you share a clear photo of what you received?";
  return addMessage(addMessage(s,'assistant',acknowledgement),'assistant',question);
}
export function missingAmount(flow:CustomerFlow):number {
 const o=customerOrder(flow);
 if(flow.safetyResult)return flow.safetyResult.amountPaise/100;
 if(flow.cakeConcern==='addons')return (cakeAddonSelection(flow)?.paise??0)/100;
 if(flow.selectedIssue==='wrong_item')return Math.round(o.amount*100*(flow.wrongQty??0)/o.qty)/100;
 if(flow.selectedIssue==='damaged_packaging')return Math.round(o.amount*100*(flow.packAffectedQty??0)/o.qty*(flow.packSeverity==='minor'?.3:flow.packSeverity==='partial'?.5:1))/100;
 return flow.selectedIssue==='missing_item'?Math.round(o.amount*100*(flow.missingQty??0)/o.qty)/100:demoRefundAmount(o.amount,o.qty,flow.selectedIssue);
}
function finishMissing(s:ChatSession,kot:Kot,ledger:RefundEntry[],ops:SafetyOps=emptyOps):ChatSession {
 const f=s.flow,o=customerOrder(f);
 const result=f.cakeConcern==='addons'?cakeAddonRefund(o.order,f.cakeAddons,f.seal??'no_seal',ledger):evaluateMissing({orderId:o.order,orderPaise:o.amount*100,orderedQty:o.qty,missingQty:f.missingQty??0,seal:f.seal??'no_seal',kot,fixture:missingFixture(o.order),ledger,month:monthKey()});
 if(!result)return s;
 let next:CustomerFlow={...f,missingResult:result};
 if(f.seal==='broken')return finishSafety({...s,flow:{...next,missingStep:'done'}},'seal',f.missingQty??1,ledger,ops);
 if(!result.decision){
   next=withEvent({...next,missingStep:'ping'},'kot_ping','Simulated 60-second kitchen ping started');
   return nextAssistant({...s,flow:next});
 }
 if(kot!=='not_requested')next=withEvent(next,'kot_response','Synthetic kitchen response: '+kot);
 const d=result.decision,screen=d.action==='auto_resolve'?'resolution':d.action==='deny'?'denied':'review';
 next=withEvent({...next,missingStep:'done',decision:d,screen,confirmed:false,...(screen==='resolution'?{resolvedAt:Date.now()}:{} )},screen==='resolution'?'simulated_refund':screen==='denied'?'case_denied':'human_queued',result.reason);
 return nextAssistant({...s,flow:next});
}
export function recordMissingRefund(f:CustomerFlow,automatic:boolean):boolean{
 const o=customerOrder(f),fixture=missingFixture(o.order);
 const quantity=f.cakeConcern==='addons'?cakeAddonSelection(f)?.ids.length:f.missingQty;
 return !fixture.priorPaid&&!!quantity&&missingAmount(f)>0&&saveRefund({orderId:o.order,account:fixture.account,month:monthKey(),quantity,paise:Math.round(missingAmount(f)*100),automatic});
}
export function recordPackagingRefund(f:CustomerFlow,automatic:boolean):boolean{
 const o=customerOrder(f),fixture=missingFixture(o.order);
 return !fixture.priorPaid&&!!f.packAffectedQty&&!!f.packSeverity&&saveRefund({orderId:o.order,account:fixture.account,month:monthKey(),quantity:f.packAffectedQty,paise:Math.round(missingAmount(f)*100),automatic});
}
const severityLabel=(v:Severity)=>v==='minor'?'Minor outer bag tear or leak':v==='partial'?'Partially spilled':'Heavily spilled or crushed';
function packDetails(input:string,qty:number){
 const [severity,seal,q]=input.split(':');const n=Number(q);
 return isSeverity(severity)&&['intact','broken','no_seal'].includes(seal)&&Number.isInteger(n)&&n>=1&&n<=qty?{packSeverity:severity,seal:seal as Seal,packAffectedQty:n}:null;
}
function finishPackaging(s:ChatSession,vision:PackVision,ledger:RefundEntry[],ops:SafetyOps=emptyOps):ChatSession{
 const f=s.flow,o=customerOrder(f);
 if(!f.packSeverity||!f.packCapture||!f.seal)return s;
 const result=evaluatePackaging({orderId:o.order,orderPaise:o.amount*100,orderedQty:o.qty,affectedQty:f.packAffectedQty??0,severity:f.packSeverity,seal:f.seal,capture:f.packCapture,vision,ledger});
 if(f.seal==='broken')return finishSafety({...s,flow:{...f,packResult:result,packStep:'done',safetyCapture:f.packCapture}},'seal',f.packAffectedQty??1,ledger,ops);
 const d=result.decision,screen=d.action==='auto_resolve'?'resolution':d.action==='deny'?'denied':'review';
 const next=withEvent({...f,packResult:result,packStep:'done',decision:d,screen,confirmed:false,...(screen==='resolution'?{resolvedAt:Date.now()}:{} )},screen==='resolution'?'simulated_refund':screen==='denied'?'case_denied':'human_queued',d.explanation);
 return nextAssistant({...s,flow:next});
}
export function recordWrongRefund(f:CustomerFlow,automatic:boolean):boolean{
 const o=customerOrder(f),fixture=missingFixture(o.order);
 return !fixture.priorPaid&&!!f.wrongQty&&saveRefund({orderId:o.order,account:fixture.account,month:monthKey(),quantity:f.wrongQty,paise:Math.round(missingAmount(f)*100),automatic});
}
function finishWrong(s:ChatSession,vision:WrongVision,ledger:RefundEntry[],ops:SafetyOps=emptyOps):ChatSession{
 const f=s.flow,o=customerOrder(f);
 const result=evaluateWrongItem({orderId:o.order,expected:o.item,orderPaise:o.amount*100,orderedQty:o.qty,affectedQty:f.wrongQty??0,dietary:!!f.wrongDietary,capture:f.wrongCapture,vision,ledger});
 if(f.wrongDietary)return finishSafety({...s,flow:{...f,wrongResult:result,wrongStep:'done'}},'dietary',f.wrongQty??1,ledger,ops);
 const d=result.decision,screen=d.action==='auto_resolve'?'resolution':d.action==='deny'?'denied':'review';
 let next:CustomerFlow={...f,wrongStep:'done',wrongResult:result,decision:d,screen,confirmed:false,...(screen==='resolution'?{resolvedAt:Date.now()}: {})};
 if(result.path==='safety')next=withEvent(next,'safety_p0','Reported dietary mix-up: P0 specialist priority; kitchen compliance alert proposed');
 if(vision.source!=='unavailable')next=withEvent(next,'wrong_vision','OCR and menu vision advisory: '+result.ocrSignal+' / '+result.visualSignal);
 next=withEvent(next,screen==='resolution'?'simulated_refund':screen==='denied'?'case_denied':'human_queued',d.explanation);
 return nextAssistant({...s,flow:next});
}
function wrongCaptureFrom(action:ChatAction,input:string,order:DemoOrder):CaptureEvidence|null{
 if(action==='wrong_simulate'||action==='review_wrong_simulate')return wrongFixture(order.order,order.item).capture;
 if(action==='wrong_skip'||action==='review_wrong_skip')return {source:'skipped',screen:'uncertain',flags:[],consent:false};
 try{const parsed=JSON.parse(input);return isCapture(parsed)&&parsed.source==='live'?parsed:null;}catch{return null;}
}
export function recordSafetyRefund(f:CustomerFlow,automatic:boolean):boolean{
 const o=customerOrder(f),fixture=missingFixture(o.order);
 return !fixture.priorPaid&&!!f.safetyQty&&!!f.safetyResult&&f.safetyResult.amountPaise>0&&saveRefund({orderId:o.order,account:fixture.account,month:monthKey(),quantity:f.safetyQty,paise:f.safetyResult.amountPaise,automatic});
}
function safetyQuantity(f:CustomerFlow){return f.safetyQty??f.wrongQty??f.missingQty??f.packAffectedQty??1;}
function finishSafety(s:ChatSession,concern:SafetyConcern,qty:number,ledger:RefundEntry[],ops:SafetyOps,humanRequested=false):ChatSession{
 const f=s.flow,o=customerOrder(f);
 const addonSeal=f.cakeConcern==='addons'&&concern==='seal';
 const result=evaluateSafety({orderId:o.order,orderPaise:addonSeal?(cakeAddonSelection(f)?.paise??0):o.amount*100,orderedQty:addonSeal?1:o.qty,affectedQty:addonSeal?1:qty,concern,capture:f.safetyCapture,ledger,ops,humanRequested});
 const d=result.decision,screen=d.action==='auto_resolve'?'resolution':'review';
 const next=withEvent({...f,safetyConcern:concern,safetyQty:qty,safetyResult:result,safetyStep:'done',safetyRerouted:undefined,safetyTag:undefined,decision:d,screen,confirmed:false,reviewEvidenceRequested:false,...(screen==='resolution'?{resolvedAt:Date.now()}: {})},screen==='resolution'?'simulated_refund':'human_queued',d.explanation);
 return nextAssistant({...s,flow:next});
}
function pickSafety(s:ChatSession,concern:SafetyConcern,qty:number,ledger:RefundEntry[],ops:SafetyOps,note=''):ChatSession{
 const f=withEvent({...s.flow,safetyConcern:concern,safetyQty:qty,safetyNote:note||s.flow.safetyNote,safetyStep:'photo'},'safety_intake','Reported concern: '+concern+'; affected quantity: '+qty);
 let next=addMessage({...s,flow:f},'customer',safetyLabel(concern));
 if(note)next=addMessage({...next,replyLanguage:detectLanguage(note,next.replyLanguage)},'customer',note,{literal:true});
 return isP0(concern)||concern==='seal'||concern==='other'?finishSafety(next,concern,qty,ledger,ops):nextAssistant(next);
}
// All transitions are local and rule-driven. Text is retained but never treated as verified evidence.
export function chatTransition(s: ChatSession, action: ChatAction, input = '', advisory?:AdvisoryResult, ui:UiLanguage='en', ledger:RefundEntry[]=[], ops:SafetyOps=emptyOps): ChatSession {
  let f=s.flow;
  
  const active=f.screen==='evidence';
  if(action==='cake_select'){
    const route=cakeRoute(input);if(f.screen!=='issue'||!isCakeOrder(customerOrder(f))||!route)return s;
    return chatTransition({...s,flow:{...f,cakeConcern:route.id,selectedIssue:route.issue}},'start','',advisory,ui,ledger,ops);
  }
  if(action==='start') {
    if(f.screen!=='issue') return s;
    const cake=isCakeOrder(customerOrder(f)),route=cakeRoute(f.cakeConcern);
    if(cake&&(!route||route.issue!==f.selectedIssue))return s;
    f=startCustomer(f);
    const started=addMessage({...s,flow:f},'customer',customerIssueLabel(f),{kind:'order',time:f.events[0]?.time});
    if(cake&&route&&(route.id==='critical'||route.id==='spoiled')){
      const concern:SafetyConcern=route.id==='critical'?'egg_health':'spoiled';
      const next=withEvent({...f,safetyConcern:concern,safetyQty:1,safetyNote:route.label,safetyStep:'photo'},'safety_intake','Reported cake concern: '+route.label);
      return route.id==='critical'?finishSafety({...started,flow:next},concern,1,ledger,ops):nextAssistant({...started,flow:next});
    }
    return nextAssistant(started);
  }
  if(action==='cake_addons'&&active&&f.cakeConcern==='addons'&&f.missingStep==='item'){
    let ids:unknown;try{ids=JSON.parse(input);}catch{return s;}
    const selection=selectedCakeAddons(customerOrder(f).order,ids);if(!selection)return s;
    const next=withEvent({...f,cakeAddons:selection.ids,missingQty:1,missingSelected:true,missingStep:'seal'},'cake_addons_selected','Missing paid add-ons: '+selection.labels.join(', '));
    return nextAssistant(addMessage({...s,flow:next},'customer',selection.labels.map(label=>tr(label,s.replyLanguage??ui)).join(', ')+' · ₹'+selection.paise/100,{kind:'item',literal:true}));
  }
  if(action==='review_cake_addons'&&f.cakeConcern==='addons'&&f.screen==='review'&&f.reviewEvidenceRequested){
    try{
      const data=JSON.parse(input),selection=selectedCakeAddons(customerOrder(f).order,data.ids);
      if(!selection||!['intact','broken','no_seal'].includes(data.seal))return s;
      const next=withEvent({...f,cakeAddons:selection.ids,missingQty:1,missingSelected:true,seal:data.seal,reviewEvidenceRequested:false},'reviewer_evidence_reply','Customer updated paid add-ons and seal status');
      if(data.seal==='broken')return finishSafety(addMessage({...s,flow:next},'customer','Seal was broken'),'seal',1,ledger,ops,true);
      return addMessage(addMessage({...s,flow:next},'customer',selection.labels.map(label=>tr(label,s.replyLanguage??ui)).join(', ')+' · ₹'+selection.paise/100,{literal:true}),'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
    }catch{return s;}
  }
  if(action==='safety_choose'||action==='safety_other'){
    if(!active||f.safetyStep!=='intake')return s;
    try{const data=JSON.parse(input);const qty=Number(data.qty),order=customerOrder(f),note=typeof data.note==='string'?data.note.trim().slice(0,500):'';
      if(!Number.isInteger(qty)||qty<1||qty>order.qty)return s;
      const textConcern=classifySafetyText(note);
      const concern=action==='safety_choose'?data.concern:data.explicit==='health'?'health':textConcern&&isP0(textConcern)?textConcern:data.explicit==='seal'?'seal':textConcern??'other';
      if(!isSafetyConcern(concern)||(action==='safety_other'&&!note&&!data.explicit))return s;
      return pickSafety(s,concern,qty,ledger,ops,note);
    }catch{return s;}
  }
  if(['safety_capture','safety_simulate','safety_skip'].includes(action)&&((active&&f.safetyStep==='photo')||(f.screen==='review'&&f.safetyResult&&!f.safetyRerouted))){
    const capture:CaptureEvidence=action==='safety_simulate'?{source:'simulated',screen:'clear',flags:[],consent:false}:action==='safety_skip'?{source:'skipped',screen:'uncertain',flags:[],consent:false}:(()=>{try{return JSON.parse(input);}catch{return null;}})();
    if(!isCapture(capture)||(action==='safety_capture'&&capture.source!=='live'))return s;
    const next=withEvent({...f,safetyCapture:capture,evidenceAdded:f.evidenceAdded||capture.source!=='skipped'},'safety_evidence','Optional safety evidence: '+capture.source);
    const reply=addMessage({...s,flow:next},'customer',capture.source==='skipped'?"I can't provide a photo.":capture.source==='live'?'I have shared a camera photo.':'Synthetic camera scenario selected.',capture.source==='live'?{kind:'safety_photo',evidenceImage:capture.image}:{});
    if(f.screen==='review')return addMessage(reply,'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
    return finishSafety(reply,f.safetyConcern??'other',safetyQuantity(f),ledger,ops);
  }
  if(action==='safety_advisory'&&f.screen==='review'&&f.safetyResult?.concern==='other'&&!f.safetyRerouted){
    const a=advisory?.status==='valid'?advisory.advisory:undefined;
    if(!a?.safetyConcern||!isSafetyConcern(a.safetyConcern))return s;
    const next=withEvent(f,'safety_ai_advisory','AI safety suggestion (unverified): '+a.safetyConcern+'; '+a.summary);
    if(isP0(a.safetyConcern))return finishSafety({...s,flow:next},a.safetyConcern,safetyQuantity(f),ledger,ops,true);
    return {...s,flow:next};
  }
  if(action==='safety_callback'&&f.screen==='review'&&f.safetyResult?.tier==='P0'&&!f.safetyRerouted&&!f.safetyCallback){
    return addMessage({...s,flow:withEvent({...f,safetyCallback:true},'safety_callback','Simulated callback preference recorded')},'assistant','Callback preference saved in this demo. No real call will be made.');
  }
  if(action==='safety_note'&&f.screen==='review'&&f.safetyResult){
    const note=input.trim().slice(0,500);if(!note)return s;
    const next=withEvent({...f,safetyNote:((f.safetyNote??'')+' '+note).trim().slice(0,1000)},'safety_note','Additional concern details provided');
    const withNote=addMessage({...s,flow:next,replyLanguage:detectLanguage(note,s.replyLanguage??ui)},'customer',note,{literal:true});
    const concern=classifySafetyText(note);
    if(concern&&isP0(concern)&&(f.safetyResult.tier!=='P0'||f.safetyRerouted))return finishSafety(withNote,concern,safetyQuantity(f),ledger,ops);
    return addMessage(withNote,'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
  }
  if(action==='text') {
    const text=input.trim().slice(0,500);
    if(!text || !['evidence','resolution','denied'].includes(f.screen) || f.confirmed) return s;
    const detected=detectLanguage(text,s.replyLanguage??ui);
    const a=advisory?.status==='valid'?advisory.advisory:undefined;
    const lang=detected==='hi'||detected==='hinglish'?detected:a?.language??detected;
    const intent=localIntent(text);
    if(a) f=withEvent(f,'ai_advisory','AI advisory (unverified): '+a.summary);
    if(advisory?.status==='unavailable') f=withEvent(f,'ai_unavailable','AI unavailable; deterministic fallback');
    const withText=addMessage({...s,flow:f,replyLanguage:lang},'customer',text,{literal:true});
    // Explicit requests and possible safety signals take priority over the scripted path.
    if(f.selectedIssue==='wrong_item'&&dietaryViolationText(text)){
      return finishWrong({...withText,flow:{...f,wrongDietary:true,wrongQty:f.wrongQty??1}},noWrongVision,ledger,ops);
    }
    if(intent==='safety'||classifySafetyText(text)||a?.intent==='safety'||a?.issue==='food_safety') {
      const marked=withEvent(f,'safety_flag','Possible safety concern reported');
      const concern=classifySafetyText(text)??(a?.issue==='food_safety'?'other':'health');
      return finishSafety({...withText,flow:{...marked,safetyNote:text}},concern,safetyQuantity(marked),ledger,ops,true);
    }
    if(active&&(f.safetyStep==='intake'||f.safetyStep==='photo')){
      const concern=classifySafetyText(text)??f.safetyConcern??'other';
      return finishSafety({...withText,flow:{...f,safetyNote:text}},concern,safetyQuantity(f),ledger,ops,true);
    }
    if(intent==='human'||a?.intent==='human')
      return nextAssistant({...withText,flow:requestCustomerHuman(f)});
    if(f.screen==='denied' && /\b(appeal|disagree|review)\b/i.test(text)) return nextAssistant({...withText,flow:requestCustomerHuman(f)});
    if(f.screen==='resolution' && /^(no|not solved|not resolved|nahi|nahin|नहीं|नही)[.! ]*$/i.test(text)) return nextAssistant({...withText,flow:requestCustomerHuman(f)});
    if(f.screen==='resolution' && /^(yes|solved|resolved|haan|ha|हाँ|हां)[.! ]*$/i.test(text)) return confirmChat(withText);
    if(active && f.questions>0) {
      const answered=withEvent(f,'clarification_reply','Customer reply recorded');
      return nextAssistant({...withText,flow:unsuccessfulAnswer(answered)});
    }
    if(active && !s.intakeAcknowledged && ((a?.intent==='complaint' && a.issue===f.selectedIssue && a.confidence>=DEMO_CONFIG.minConfidence)||(!a && advisory?.status!=='unavailable' && localComplaintIssue(text)===f.selectedIssue))){
      return addMessage({...withText,intakeAcknowledged:true},'assistant',"I understand your concern. Please use the evidence option below so we can check it.");
    }
    if(active) {
      // No AI is available to infer content. Avoid repeated intake prompts by escalating unhandled text.
      return nextAssistant({...withText,flow:requestCustomerHuman(withEvent(f,'customer_text','Customer message recorded'))});
    }
    return nextAssistant({...withText,flow:requestCustomerHuman(f)});
  }
  if(action==='human') {
    if(f.screen==='review' || f.screen==='orders') return s;
    if((f.selectedIssue==='food_safety'||f.safetyStep==='photo')&&!f.safetyResult){
      const initial=f.screen==='issue'?addMessage({...s,flow:startCustomer(f)},'customer',issueLabel(f.selectedIssue),{kind:'order'}):s;
      return finishSafety(addMessage(initial,'customer','Talk to a person'),f.safetyConcern??'other',safetyQuantity(f),ledger,ops,true);
    }
    if(f.screen==='issue') {
      const initial=addMessage(s,'customer',issueLabel(f.selectedIssue),{kind:'order'});
      return nextAssistant({...addMessage(initial,'customer','Talk to a person'),flow:requestCustomerHuman(f)});
    }
    return nextAssistant({...addMessage(s,'customer',f.screen==='denied'?'I want to appeal this decision.':f.screen==='resolution'?'No, my problem is not solved.':'Talk to a person'),flow:requestCustomerHuman(f)});
  }
  if(action==='yes' && f.screen==='resolution' && !f.confirmed) return confirmChat(addMessage(s,'customer','Yes, my problem was solved.'));
  if(f.selectedIssue==='missing_item'&&action==='review_missing_details'&&f.screen==='review'&&f.reviewEvidenceRequested){
    if(f.cakeConcern==='addons')return s;
    const [qtyRaw,sealRaw]=input.split(':');const quantity=Number(qtyRaw),order=customerOrder(f);
    if(!Number.isInteger(quantity)||quantity<1||quantity>order.qty||!['intact','broken','no_seal'].includes(sealRaw))return s;
    const next=withEvent({...f,missingQty:quantity,missingSelected:true,seal:sealRaw as Seal,reviewEvidenceRequested:false},'reviewer_evidence_reply','Customer updated missing quantity and seal status');
    if(sealRaw==='broken')return finishSafety(addMessage({...s,flow:next},'customer','Seal was broken'),'seal',quantity,ledger,ops);
    return addMessage(addMessage({...s,flow:next},'customer','Missing: '+order.item+' × '+quantity),'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
  }
  if(f.selectedIssue==='damaged_packaging'&&action==='review_pack_details'&&f.screen==='review'&&f.reviewEvidenceRequested){
    const details=packDetails(input,customerOrder(f).qty);if(!details)return s;
    const next=withEvent({...f,...details,packResult:undefined,reviewEvidenceRequested:false},'reviewer_evidence_reply','Customer updated packaging details');
    if(details.seal==='broken')return finishSafety(addMessage({...s,flow:next},'customer','Seal was broken'),'seal',details.packAffectedQty,ledger,ops);
    return addMessage(addMessage({...s,flow:next},'customer',(f.cakeConcern==='damage'?cakeSeverityLabel(details.packSeverity):severityLabel(details.packSeverity))),'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
  }
  if(f.selectedIssue==='wrong_item'&&f.screen==='review'&&f.reviewEvidenceRequested&&['review_wrong_capture','review_wrong_simulate','review_wrong_skip'].includes(action)){
    const order=customerOrder(f);let qty:number;let payload='';
    try{const parsed=JSON.parse(input);qty=Number(parsed.quantity);payload=JSON.stringify(parsed.capture);}catch{return s;}
    if(!Number.isInteger(qty)||qty<1||qty>order.qty)return s;
    const capture=wrongCaptureFrom(action,payload,order);if(!capture)return s;
    // Keep earlier photo if the customer cannot supply another. No re-run of automation.
    const next=withEvent({...f,wrongQty:qty,wrongCapture:capture.source==='skipped'&&f.wrongCapture?f.wrongCapture:capture,wrongResult:undefined,reviewEvidenceRequested:false,evidenceAdded:f.evidenceAdded||capture.source!=='skipped'},'reviewer_evidence_reply','Wrong item evidence updated for human review; no automated decision');
    return addMessage(addMessage({...s,flow:next},'customer',capture.source==='skipped'?"I can't provide a photo.":capture.source==='live'?'I have shared a camera photo.':'Synthetic camera scenario selected.',capture.source==='live'?{kind:'wrong_photo',evidenceImage:capture.image}:{}),'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
  }
  if((action==='review_evidence'||action==='review_skip')&&f.screen==='review'&&f.reviewEvidenceRequested&&!['missing_item','damaged_packaging','wrong_item'].includes(f.selectedIssue)) {
    const provided=action==='review_evidence';
    const updated=withEvent({...f,reviewEvidenceRequested:false,billShared:f.billShared||provided},'reviewer_evidence_reply',provided?'Sample receipt shared with reviewer':'Customer has no additional evidence');
    return addMessage(addMessage({...s,flow:updated},'customer',provided?'Here is my available sample receipt.':"I don't have any additional evidence.",provided?{kind:'bill'}:{}),'assistant','Your update is saved for the reviewer. Your case stays with the human team.');
  }
  if(action==='notify' && f.screen==='review' && !f.notified) return addMessage({...s,flow:{...f,notified:true}},'assistant','Notification preference saved in this demo. No external message will be sent.',{kind:'notification'});
  if(!active||f.safetyStep==='intake'||f.safetyStep==='photo'||f.safetyResult) return s;
  if(f.selectedIssue==='wrong_item'){
    const order=customerOrder(f);
    if(f.wrongStep==='dietary'&&action==='wrong_dietary'){
      const [dietary,rawQty]=input.split(':');const qty=Number(rawQty);
      if(!['yes','no'].includes(dietary)||!Number.isInteger(qty)||qty<1||qty>order.qty)return s;
      const yes=dietary==='yes';
      const next=withEvent({...f,wrongDietary:yes,wrongQty:qty,wrongStep:'camera'},'wrong_dietary_check',(yes?'Dietary mix-up reported':'No dietary mix-up reported')+'; affected quantity: '+qty);
      const reply=addMessage({...s,flow:next},'customer',yes?'Yes, received non-veg in a veg order.':'No, this is a different item.');
      return yes?finishWrong(reply,noWrongVision,ledger,ops):nextAssistant(reply);
    }
    if(f.wrongStep==='camera'&&['wrong_capture','wrong_simulate','wrong_skip'].includes(action)){
      const capture=wrongCaptureFrom(action,input,order);if(!capture)return s;
      const next=withEvent({...f,wrongCapture:capture,wrongStep:'verify',evidenceAdded:capture.source!=='skipped'},'wrong_capture','Wrong-item evidence source: '+capture.source);
      const reply=addMessage({...s,flow:next},'customer',capture.source==='skipped'?"I can't provide a photo.":capture.source==='live'?'I have shared a camera photo.':'Synthetic camera scenario selected.',capture.source==='live'?{kind:'wrong_photo',evidenceImage:capture.image}:{});
      return capture.source==='skipped'||capture.screen!=='clear'?finishWrong(reply,noWrongVision,ledger,ops):nextAssistant(reply);
    }
    if(f.wrongStep==='verify'&&action==='wrong_verify'){
      const a=advisory?.status==='valid'?advisory.advisory:undefined;
      if(a?.intent==='safety'||a?.issue==='food_safety')return finishSafety({...s,flow:withEvent(f,'safety_flag','Possible safety concern in AI advisory')},'other',safetyQuantity(f),ledger,ops,true);
      const vision:WrongVision=f.wrongCapture?.source==='simulated'?wrongFixture(order.order,order.item).vision:f.wrongCapture?.consent&&a?.wrongSignals&&isWrongSignals(a.wrongSignals)?{...a.wrongSignals,source:'gemini',summary:a.summary}:noWrongVision;
      return finishWrong(s,vision,ledger,ops);
    }
    return s;
  }
  if(f.selectedIssue==='damaged_packaging'){
    const order=customerOrder(f);
    if(f.packStep==='camera'&&['pack_capture','pack_simulate','pack_skip'].includes(action)){
      let capture:CaptureEvidence;
      if(action==='pack_capture'){try{const x=JSON.parse(input);if(!isCapture(x)||x.source!=='live')return s;capture=x;}catch{return s;}}
      else capture=action==='pack_simulate'?packagingFixture(order.order).capture:{source:'skipped',screen:'uncertain',flags:[],consent:false};
      const updated=withEvent({...f,packCapture:capture,evidenceAdded:capture.source!=='skipped',packStep:'details'},'pack_capture','Packaging evidence source: '+capture.source);
      if(f.cakeConcern==='damage'&&capture.source==='skipped'){
        const d:Decision={action:'human_review',ruleNumber:15,reasonCode:'CAKE_NO_PHOTO',explanation:'No photo was available. A person will review your complaint.',clauseId:null};
        const next=withEvent({...updated,screen:'review',packStep:'done',decision:d,confirmed:false},'human_queued',d.explanation);
        return nextAssistant(addMessage({...s,flow:next},'customer',"I can't provide a photo."));
      }
      return nextAssistant(addMessage({...s,flow:updated},'customer',capture.source==='live'?'I have shared a camera photo.':capture.source==='simulated'?'Synthetic camera scenario selected.':"I can't provide a photo.",capture.source==='live'?{kind:'pack_photo'}:{}));
    }
    if(f.packStep==='details'&&action==='pack_details'){
      const details=packDetails(input,order.qty);if(!details)return s;
      const next=withEvent({...f,...details,packStep:'verify'},'pack_details','Damage severity: '+details.packSeverity+'; quantity: '+details.packAffectedQty+'; seal: '+details.seal);
      const replied=addMessage(addMessage(addMessage({...s,flow:next},'customer',(f.cakeConcern==='damage'?cakeSeverityLabel(details.packSeverity):severityLabel(details.packSeverity))),'customer','Affected quantity: '+details.packAffectedQty),'customer',details.seal==='broken'?'Seal was broken':details.seal==='intact'?'Seal was intact':'There was no seal');
      return details.seal==='broken'||f.packCapture?.source==='skipped'?finishPackaging(replied,unavailableVision,ledger,ops):nextAssistant(replied);
    }
    if(f.packStep==='verify'&&action==='pack_verify'){
      const a=advisory?.status==='valid'?advisory.advisory:undefined;
      const vision:PackVision=f.packCapture?.source==='simulated'?packagingFixture(order.order).vision:f.packCapture?.consent&&a?.damageSeverity?{source:'gemini',severity:a.damageSeverity,confidence:a.confidence,supports:a.photoSignal==='supports',summary:a.summary}:unavailableVision;
      if(a?.intent==='safety'||a?.issue==='food_safety')return finishSafety({...s,flow:withEvent(f,'safety_flag','Possible safety concern in AI advisory')},'other',safetyQuantity(f),ledger,ops,true);
      return finishPackaging(s,vision,ledger,ops);
    }
    return s;
  }
  if(f.selectedIssue==='missing_item'){
    const order=customerOrder(f);
    if(action==='missing'&&f.missingStep==='item'){
      if(f.cakeConcern==='addons')return s;
      const quantity=Number(input);
      if(!Number.isInteger(quantity)||quantity<1||quantity>order.qty)return s;
      const updated=withEvent({...f,missingQty:quantity,missingSelected:true,missingStep:'seal'},'missing_item_selected','Missing quantity selected: '+quantity);
      return nextAssistant(addMessage({...s,flow:updated},'customer','Missing: '+order.item+' × '+quantity,{kind:'item'}));
    }
    if(action==='missing_seal'&&f.missingStep==='seal'&&['intact','broken','no_seal'].includes(input)){
      const seal=input as Seal;
      const updated=withEvent({...f,seal,missingStep:'done',evidenceAdded:true},'seal_status','Customer reported seal: '+seal);
      const label=seal==='broken'?'Seal was broken':seal==='intact'?'Seal was intact':'There was no seal';
      return finishMissing(addMessage({...s,flow:updated},'customer',label), 'not_requested',ledger,ops);
    }
    if(action==='missing_ping'&&f.missingStep==='ping')return finishMissing(s,missingFixture(order.order).kot,ledger,ops);
    return s;
  }
  if(action==='photo' && !f.evidenceAdded && f.questions===0) {
    const n=shareCustomerEvidence(advisory&&advisory.status!=='demo'?withEvent({...f,liveAdvisory:advisory},'ai_photo_advisory',advisory.status==='valid'?'AI photo advisory: '+advisory.advisory?.photoSignal+' (not verification)':'AI photo check unavailable'):f);
    return nextAssistant(addMessage({...s,flow:n},'customer','I have shared the sample photo.',{kind:'photo',time:n.events.find(e=>e.type==='evidence_shared')?.time??lastTime(n)}));
  }
  if(action==='skip' && !f.evidenceAdded && f.questions===0)
    return nextAssistant({...addMessage(s,'customer',"I can't provide a photo."),flow:requestCustomerHuman(f)});
  if(f.questions>0 && f.failures<f.questions && (action==='skip' || action==='bill' && f.questions===1 || action==='second_photo' && f.questions===2)) {
    const kind=action==='bill'?'bill':action==='second_photo'?'photo':undefined;
    const msg=action==='bill'?'I have shared the sample bill.':action==='second_photo'?'This is the only sample photo available.':f.questions===1?"I don't have the bill or label.":"I can't provide another photo.";
    const sent=kind==='bill'?submitDemoBill(f):unsuccessfulAnswer(withEvent(f,'clarification_reply',kind==='photo'?'Sample photo resubmitted':'Evidence unavailable'));
    const withReply=addMessage({...s,flow:sent},'customer',msg,{kind,time:[...sent.events].reverse().find(e=>e.type==='clarification_reply')?.time??lastTime(sent)});
    return nextAssistant(withReply);
  }
  return s;
}
export type ReviewerAction = 'approve'|'evidence'|'deny';
export type ReviewerRecord = {action:ReviewerAction;rationale:string;clause:string|null;independentRecordConfirmed:boolean};
export const REVIEW_DENIAL_CLAUSES = [
  {id:'4.1',label:'Verified order record contradicts the claim'},
  {id:'4.2',label:'Verified prior refund'},
] as const;
export function applyReviewerDecision(s:ChatSession,record:ReviewerRecord,ledger:RefundEntry[]=[]):ChatSession {
  const f=s.flow;
  const rationale=record.rationale.trim();
  if(f.screen!=='review'||f.reviewEvidenceRequested||!rationale||rationale.length>300) return s;
  if(f.safetyResult&&record.action==='evidence')return s;
  if(f.safetyResult&&record.action==='approve'&&(!record.independentRecordConfirmed||!f.safetyQty||f.safetyResult.amountPaise<=0||missingFixture(customerOrder(f).order).priorPaid||ledger.some(r=>r.orderId===customerOrder(f).order)))return s;
  if(!f.safetyResult&&f.selectedIssue==='wrong_item'&&f.wrongDietary&&f.decision?.action==='urgent_human'&&record.action==='evidence')return s;
  if(record.action==='deny' && (!record.independentRecordConfirmed||!REVIEW_DENIAL_CLAUSES.some(c=>c.id===record.clause))) return s;
  if(isCakeOrder(customerOrder(f))&&record.action==='approve'&&!record.independentRecordConfirmed)return s;
  if(!f.safetyResult&&f.cakeConcern==='addons'&&record.action==='approve'&&!cakeAddonSelection(f))return s;
  if(!f.safetyResult&&f.selectedIssue==='missing_item'&&record.action==='approve'&&(!f.missingQty||f.seal==='broken'||f.decision?.action==='urgent_human'||missingFixture(customerOrder(f).order).priorPaid||ledger.some(r=>r.orderId===customerOrder(f).order)))return s;
  if(!f.safetyResult&&f.selectedIssue==='damaged_packaging'&&record.action==='approve'&&(!f.packAffectedQty||!f.packSeverity||!f.seal||f.seal==='broken'||f.decision?.action==='urgent_human'||missingFixture(customerOrder(f).order).priorPaid||ledger.some(r=>r.orderId===customerOrder(f).order)))return s;
  if(!f.safetyResult&&f.selectedIssue==='wrong_item'&&record.action==='approve'&&(!f.wrongQty||missingFixture(customerOrder(f).order).priorPaid||ledger.some(r=>r.orderId===customerOrder(f).order)||(f.decision?.action==='urgent_human'&&(!f.wrongDietary||!record.independentRecordConfirmed))))return s;
  const updated=withEvent({...f,screen:record.action==='approve'?'resolution':record.action==='deny'?'denied':'review',confirmed:false,
    reviewEvidenceRequested:record.action==='evidence',...(record.action==='approve'?{resolvedAt:Date.now()}:{})},'reviewer_decision','Reviewer: '+record.action);
  const message=record.action==='approve'?'A human reviewer approved your simulated refund.':record.action==='deny'?'A human reviewer could not approve this refund.':f.selectedIssue==='missing_item'?'A human reviewer requested missing-item details.':f.selectedIssue==='damaged_packaging'?'A human reviewer requested packaging details.':f.selectedIssue==='wrong_item'?'A human reviewer requested wrong-item evidence.':'A human reviewer requested more evidence.';
  return addMessage({...s,flow:updated},'assistant',message,{kind:'reviewer',reviewer:{...record,rationale,clause:record.action==='deny'?record.clause:null}});
}
const CASE_ARCHIVE_KEY='ztrust.demo.cases.v12';
export function readDemoCases():ChatSession[]{
 try{
  const rows=JSON.parse(sessionStorage.getItem(CASE_ARCHIVE_KEY)??'[]');
  return Array.isArray(rows)?rows.filter((s:ChatSession)=>s?.flow&&!!demoCustomer(s.flow.personaId)&&Object.hasOwn(CUSTOMER_ORDERS,s.flow.caseId)&&Array.isArray(s.flow.events)&&Array.isArray(s.messages)&&s.flow.events.length>0):[];
 }catch{return [];}
}
export function archiveDemoCase(s:ChatSession):boolean{
 if(!s.flow.personaId||!s.flow.events.length)return true;
 try{
  const ref=customerCaseRef(s.flow),rows=readDemoCases().filter(r=>customerCaseRef(r.flow)!==ref);
  sessionStorage.setItem(CASE_ARCHIVE_KEY,JSON.stringify([s,...rows]));return true;
 }catch{return false;}
}
export function nextDemoAttempt(caseId:CaseId,persona:DemoCustomerId):number{
 return Math.max(0,...readDemoCases().filter(s=>s.flow.caseId===caseId&&s.flow.personaId===persona).map(s=>s.flow.attempt??1))+1;
}
export function readDemoHandoffs():ChatSession[]{
 const current=readDemoHandoff();
 const found=readDemoCases().filter(s=>s.flow.screen==='review'||s.flow.events.some(e=>e.type==='human_queued'));
 return current?[current,...found.filter(s=>customerCaseRef(s.flow)!==customerCaseRef(current.flow))]:found;
}
function saveReviewedCase(previous:ChatSession,next:ChatSession){
 if(!archiveDemoCase(next))return false;
 const current=loadChat();
 if(customerCaseRef(current.flow)===customerCaseRef(previous.flow)&&current.flow.screen!=='orders'&&current.flow.screen!=='issue')
  sessionStorage.setItem(CUSTOMER_DEMO_KEY,JSON.stringify({...next,presentation:{shown:previous.messages.length,ready:false,streamedWords:0}}));
 return true;
}
/** Same-tab demonstration bridge. Not live Supabase persistence, auth or a real review queue. */
export function readDemoHandoff():ChatSession|null {
  const s=loadChat();
  return (s.flow.screen==='review'||s.flow.events.some(e=>e.type==='human_queued')||(!s.flow.personaId&&(s.flow.safetyResult||(s.flow.cakeConcern&&s.flow.decision))))?s:null;
}
export function recordDemoReviewerDecision(caseId:string,record:ReviewerRecord):ChatSession|null {
  try {
    const previous=readDemoHandoffs().find(row=>customerCaseRef(row.flow)===caseId);
    if(!previous) return null;
    const next=applyReviewerDecision(previous,record,loadRefunds());
    if(next===previous) return null;
    if(record.action==='approve'&&previous.flow.safetyResult&&!recordSafetyRefund(next.flow,false))return null;
    if(record.action==='approve'&&!previous.flow.safetyResult&&previous.flow.selectedIssue==='missing_item'&&!recordMissingRefund(next.flow,false))return null;
    if(record.action==='approve'&&!previous.flow.safetyResult&&previous.flow.selectedIssue==='damaged_packaging'&&!recordPackagingRefund(next.flow,false))return null;
    if(record.action==='approve'&&!previous.flow.safetyResult&&previous.flow.selectedIssue==='wrong_item'&&!recordWrongRefund(next.flow,false))return null;
    return saveReviewedCase(previous,next)?next:null;
  } catch { return null; }
}
export function applySafetyTag(s:ChatSession,tag:'misclassified'|'confirmed_abuse',issue:Exclude<IssueId,'food_safety'>,rationale:string,verified:boolean):ChatSession{
 if(s.flow.screen!=='review'||!s.flow.safetyResult||s.flow.safetyTag||!['wrong_item','missing_item','damaged_packaging'].includes(issue)||!rationale.trim()||rationale.trim().length>300||(tag==='confirmed_abuse'&&!verified))return s;
 const d:Decision={action:'human_review',reasonCode:'SAFETY_REROUTED',explanation:'Your case has been moved to standard human review with your original details. You do not need to restart.',ruleNumber:2,clauseId:null};
 const f=withEvent({...s.flow,safetyTag:tag,safetyRerouted:issue,decision:d,reviewEvidenceRequested:false},'safety_reclassified','Reviewer routed as '+issue+'; '+tag);
 return nextAssistant({...s,flow:f});
}
export function recordDemoSafetyTag(caseId:string,tag:'misclassified'|'confirmed_abuse',issue:Exclude<IssueId,'food_safety'>,rationale:string,verified:boolean):ChatSession|null{
 try{const s=readDemoHandoffs().find(row=>customerCaseRef(row.flow)===caseId);if(!s)return null;
 const next=applySafetyTag(s,tag,issue,rationale,verified);if(next===s)return null;
 const order=customerOrder(s.flow).order,ops=loadSafetyOps(),rows=upsertSafetyReport(ops.reports,safetyReport(order,s.flow.safetyConcern??'other'));
 const reports=classifySafetyReport(rows,order,tag,rationale,verified);
 if(!saveSafetyOps({...ops,reports}))return null;
 return saveReviewedCase(s,next)?next:null;}catch{return null;}
}
export function recordDemoSpecialistJoin(caseId:string):ChatSession|null{
 try{const s=readDemoHandoffs().find(row=>customerCaseRef(row.flow)===caseId);if(!s||s.flow.screen!=='review'||s.flow.safetyResult?.tier!=='P0'||s.flow.safetyRerouted||s.flow.safetyJoined)return null;
 const next=addMessage({...s,flow:withEvent({...s.flow,safetyJoined:true},'specialist_joined','Simulated specialist accepted handoff')},'assistant','A specialist accepted this simulated handoff. No real support team is connected.');
 return saveReviewedCase(s,next)?next:null;}catch{return null;}
}
function confirmChat(s: ChatSession): ChatSession {
  return addMessage({...s,flow:withEvent({...s.flow,confirmed:true},'customer_confirmed','Customer confirmed resolution')},'assistant','Thank you for confirming. Your simulated case is now marked resolved.');
}
export type ChatPresentation = {session:ChatSession; shown:number; ready:boolean; streamedWords:number};
export function makeChatPresentation(session:ChatSession):ChatPresentation {
  return {session,shown:session.messages.length,ready:true,streamedWords:0};
}
const messageText=(message:ChatMessage,ui:UiLanguage)=>message.literal?message.text:tr(message.text,message.language??ui);
const messageWords=(message:ChatMessage,ui:UiLanguage='en')=>messageText(message,ui).match(/\S+\s*/g)??[];
export function partialChatText(view:ChatPresentation,ui:UiLanguage='en'):string {
  const next=view.session.messages[view.shown];
  return next && view.streamedWords>0 ? messageWords(next,ui).slice(0,view.streamedWords).join(''):'';
}
function restorePresentation():ChatPresentation {
  const session=loadChat();
  try {
    const saved=JSON.parse(sessionStorage.getItem(CUSTOMER_DEMO_KEY)??'null')?.presentation;
    if(saved && Number.isInteger(saved.shown) && saved.shown>=0 && saved.shown<=session.messages.length && typeof saved.ready==='boolean') {
      const next=session.messages[saved.shown];
      const streamedWords=next && Number.isInteger(saved.streamedWords)?Math.max(0,Math.min(saved.streamedWords,messageWords(next).length-1)):0;
      return {session,shown:saved.shown,ready:saved.ready && saved.shown===session.messages.length,streamedWords};
    }
  } catch { /* old or unavailable storage */ }
  return makeChatPresentation(session);
}
export function beginChatPresentation(view:ChatPresentation,action:ChatAction,input='',advisory?:AdvisoryResult,ui:UiLanguage='en',ledger:RefundEntry[]=[],ops:SafetyOps=emptyOps):ChatPresentation {
  // Human bypass remains reachable while visual messages are being revealed.
  if(!view.ready && action!=='human') return view;
  const next=chatTransition(view.session,action,input,advisory,ui,ledger,ops);
  if(next===view.session) return view;
  let shown=view.session.messages.length;
  while(shown<next.messages.length && next.messages[shown].role==='customer') shown++;
  return {session:next,shown,ready:false,streamedWords:0};
}
const immediateReview=(m:ChatMessage)=>m.decision?.action==='urgent_human'||m.decision?.reasonCode==='HUMAN_REQUEST';
export function advanceChatPresentation(view:ChatPresentation,ui:UiLanguage='en'):ChatPresentation {
  if(view.ready) return view;
  const next=view.session.messages[view.shown];
  if(!next) return {...view,ready:true,streamedWords:0};
  if(next.role==='customer'||immediateReview(next)) return {...view,shown:view.shown+1,streamedWords:0};
  // Finish one whole message before allowing the next message to start.
  const words=messageWords(next,ui);
  const count=view.streamedWords+1;
  if(count>=words.length) return {...view,shown:view.shown+1,streamedWords:0};
  return {...view,streamedWords:count};
}
export function chatRevealDelay(view:ChatPresentation):number {
  if(view.ready) return 0;
  const next=view.session.messages[view.shown];
  if(!next) return 500;
  if(immediateReview(next)) return 180;
  if(next.role==='customer') return 100;
  return view.streamedWords>0?105:650;
}
function OrderChatCard({flow}:{flow:CustomerFlow}) {
  const t=useCopy();
  const order=customerOrder(flow);
  return <div className="chat-input-order">
    <div className="chat-input-order-label">{t('Order selected')}{flow.personaId?' · '+demoCustomer(flow.personaId)?.name:''}</div>
    <div className="chat-input-order-row"><OrderThumbnail order={order}/><div>
      <strong>{t(order.item)}</strong><p>{t("Qty")} {order.qty} · ₹{order.amount}{isCakeOrder(order)?' · '+t('Cake price'):''}</p>{isCakeOrder(order)&&<p>{t('Paid add-ons')}: ₹{cakeAddonRows(order.order).reduce((n,a)=>n+a.paise,0)/100}</p>}<p>{t("Order")} #{order.order}</p><p>{order.placed} IST</p>
    </div></div>
    <div className="chat-input-concern"><span>{t('Concern')}</span><strong>{t(customerIssueLabel(flow))}</strong></div>
  </div>;
}
function ChatTyping() {
  const t=useCopy();
  return <div className="chat-row chat-assistant" role="status" aria-label="Support assistant is preparing a demo reply"><div className="chat-bubble chat-typing"><span/><span/><span/></div></div>;
}

function ChatStreaming({text,reviewer=false}:{text:string;reviewer?:boolean}) {
  const t=useCopy();
  return <div className="chat-row chat-assistant" aria-hidden="true"><div className="chat-bubble chat-streaming"><div className="chat-author">{t(reviewer?'Human reviewer':'Support assistant')} <span>· {t('Demo')}</span></div><div className="chat-text">{text}<span className="chat-stream-cursor"/></div></div></div>;
}
function Bill({order}:{order:DemoOrder}) {
  const t=useCopy();
  return <div className="chat-bill"><div className="chat-bill-head"><strong>{t('ORDER RECEIPT')}</strong><span>{t('SAMPLE')}</span></div><p>#{order.order} · {order.placed} IST</p><div className="chat-bill-line"><span>{t(order.item)} × {order.qty}</span><b>₹{order.amount}</b></div><div className="chat-bill-line chat-bill-total"><strong>{t('Total')}</strong><strong>₹{order.amount}</strong></div><small>{t('Illustrative receipt · Not a verified bill')}</small></div>;
}
function OutcomeCard({message,flow}:{message:ChatMessage;flow:CustomerFlow}) {
  const t=useCopy();
  const order=customerOrder(flow); const d=message.decision;
  if(message.outcome==='resolution') return <div className="chat-outcome chat-success"><strong>{t('Simulated refund')}</strong><div className="chat-refund">₹{missingAmount(flow)}</div><p>{t(d?.explanation??"")}</p><p>{flow.safetyResult?t('Refund is for the selected affected quantity.'):flow.selectedIssue==='missing_item'?t(flow.cakeConcern==='addons'?'Only the selected paid add-ons are included.':'Only the selected missing quantity is included.'):t(customerEvidence(flow).evidenceNote)}</p><small>{t("Policy clause")} {d?.clauseId} · {t("Refund ETA 2–3 days (demo assumption)")}</small><p><b>{t('Was your problem solved?')}</b></p></div>;
  if(message.outcome==='denied') return <div className="chat-outcome chat-denial"><strong>{t('Refund not approved')}</strong><p>{t(d?.explanation??"")}</p><small>{t("Checked: verified demo order and prior refund record.")}</small><small>{t("Policy clause")} {d?.clauseId} · {t("Demo")}</small><p>{t('A person reviews every appeal.')}</p></div>;
  if(flow.safetyResult){
    const p0=flow.safetyResult.tier==='P0'&&!flow.safetyRerouted;
    return <div className="chat-outcome chat-queue"><strong>{t(flow.safetyRerouted?'Standard human review':p0?'P0 · Priority specialist review':'P1 · Priority safety review')}</strong><p>{t(d?.explanation??'')}</p><p>{t('Concern')}: {t(flow.safetyResult.concern==='spoiled'&&flow.cakeConcern==='spoiled'?customerIssueLabel(flow):safetyLabel(flow.safetyResult.concern))}</p><small>{t(flow.safetyRerouted?'Standard review · Wait unavailable':p0?'Under 30 seconds (demo target)':'5–10 min (demo target)')}</small><p>{t('No real support request has been sent.')}</p>{p0&&<p>{t('If you are in immediate danger, contact local emergency services. This demo cannot arrange emergency help.')}</p>}{['dietary','egg_health'].includes(flow.safetyResult.concern)&&!flow.safetyResult.duplicate&&<p>{t('Proposed specialist-reviewed full affected-item refund')}: ₹{missingAmount(flow)}</p>}<small>{t('Case')} {customerCaseRef(flow)}</small><details className="chat-timeline"><summary>{t('View case timeline')}</summary>{flow.events.map(e=><div key={e.id}><time>{e.time}</time><span>{t(e.label)}</span></div>)}</details></div>;
  }
  const safety=d?.action==='urgent_human';
  return <div className="chat-outcome chat-queue"><strong>{t(safety?'Priority specialist review':'Review requested')}</strong><p>{t(d?.explanation??"")}</p><p>{t("Your case details and messages are retained locally in this demo, so you would not need to repeat them.")}</p><small>{safety?t("Priority queue · Wait unavailable"):t(['missing_item','damaged_packaging','wrong_item'].includes(flow.selectedIssue)?'10–15 min (demo target)':'About 20 min (demo assumption)')}</small><small>{t("Case")} {customerCaseRef(flow)} · {t("Rule")} {d?.ruleNumber}</small>{safety&&flow.wrongDietary&&<><p><b>{t('P0 dietary priority · No AI verification')}</b></p><p>{t('Proposed specialist-reviewed full affected-item refund')}: ₹{missingAmount(flow)}</p><small>{t('No refund has been issued yet.')}</small></>}{safety&&<p>{t('If you are in immediate danger, contact local emergency services. This demo cannot arrange emergency help.')}</p>}<small>{t('No real support request has been sent.')}</small><details className="chat-timeline"><summary>{t('View case timeline')}</summary>{flow.events.filter(e=>!['clarification_unsuccessful','clarification_reply'].includes(e.type)).map(e=><div key={e.id}><time>{e.time}</time><span>{t(e.label)}</span></div>)}</details></div>;
}
function ChatBubble({message,flow}:{message:ChatMessage;flow:CustomerFlow}) {
  const t=useCopy(); const ui=useContext(LanguageContext);
  return <div className={'chat-row chat-'+message.role}><div className="chat-bubble">
    {message.role==='assistant'&&<div className="chat-author">{t(message.kind==='reviewer'?'Human reviewer':'Support assistant')} <span>· {t('Demo')}</span></div>}
    {message.kind==='order'?<OrderChatCard flow={flow}/>:<div className="chat-text">{messageText(message,ui)}</div>}
    {message.kind==='photo'&&<figure className="chat-photo"><img src={receivedPhoto(flow)} alt="Preloaded simulated food evidence"/><figcaption>{t('Sample photo · Not live verification')}</figcaption></figure>}
    {message.kind==='pack_photo'&&flow.packCapture?.source==='live'&&<figure className="chat-photo"><img src={flow.packCapture.image} alt={t('Captured packaging photo')}/><figcaption>{t('Captured locally. This is not proof of image authenticity.')}</figcaption></figure>}
    {message.kind==='wrong_photo'&&message.evidenceImage&&<figure className="chat-photo"><img src={message.evidenceImage} alt={t('Captured dish and label photo')}/><figcaption>{t('Captured locally. This is not proof of image authenticity.')}</figcaption></figure>}
    {message.kind==='safety_photo'&&message.evidenceImage&&<figure className="chat-photo"><img src={message.evidenceImage} alt={t('Captured safety photo')}/><figcaption>{t('Captured locally. This is not proof of image authenticity.')}</figcaption></figure>}
    {message.kind==='bill'&&<Bill order={customerOrder(flow)}/>}
    {message.kind==='decision'&&<OutcomeCard message={message} flow={flow}/>}
    {message.kind==='reviewer'&&message.reviewer&&<div className={'chat-outcome '+(message.reviewer.action==='approve'?'chat-success':message.reviewer.action==='deny'?'chat-denial':'chat-queue')}>
      {message.reviewer.action==='approve'&&<><strong>{t('Simulated refund')}</strong><div className="chat-refund">₹{missingAmount(flow)}</div><small>{t("Refund ETA 2–3 days (demo assumption)")}</small></>}
      <p><strong>{t("Reviewer rationale:")}</strong> {message.reviewer.rationale}</p>
      {message.reviewer.action==='deny'&&<small>{t("Policy clause")} {message.reviewer.clause} · {t("Appeal available")}</small>}
      {message.reviewer.action==='approve'&&<p><strong>{t('Was your problem solved?')}</strong></p>}
    </div>}
    <div className="chat-time">{message.time} {message.role==='customer'?' · '+t('Sent'):''}</div>
  </div></div>;
}
export function CustomerSupport({language='en'}:{language?:UiLanguage}) {return <LanguageContext.Provider value={language}><CustomerSupportView language={language}/></LanguageContext.Provider>;}
function CustomerSupportView({language}:{language:UiLanguage}) {
  const t=useCopy();
  const [view,setView]=useState<ChatPresentation>(restorePresentation);
  const {session,shown,ready,streamedWords}=view;
  const [draft,setDraft]=useState('');
  const [safetyNote,setSafetyNote]=useState('');
  const [safetyCameraOpen,setSafetyCameraOpen]=useState(false);
  const [missingQty,setMissingQty]=useState(1);
  const [packSeverity,setPackSeverity]=useState<Severity|''>('');
  const [packSeal,setPackSeal]=useState<Seal|''>('');
  const [reviewSeal,setReviewSeal]=useState<Seal>('no_seal');
  const [busy,setBusy]=useState(false);
  const [pendingText,setPendingText]=useState('');
  const [live,setLive]=useState(aiEnabled);
  const [lastAI,setLastAI]=useState<AdvisoryResult['status']>('demo');
  const [code,setCode]=useState('');
  const [connecting,setConnecting]=useState(false);
  const [connectionMessage,setConnectionMessage]=useState('');
  const connectAI=async()=>{
   if(connecting||!code.trim())return;
   setConnecting(true);setConnectionMessage('');
   const result=await verifyAIConnection(code);
   setConnecting(false);setCode('');setLive(result.status==='valid');setLastAI(result.status);
   setConnectionMessage(result.status==='valid'?'Live Gemini connection verified.':'Connection test failed. Check the endpoint, access code and server secrets.');
  };
  const requestVersion=useRef(0);
  useEffect(()=>()=>{requestVersion.current++;},[]);
  const [attachmentOpen,setAttachmentOpen]=useState(true);
  const scroll=useRef<HTMLDivElement>(null);
  const flow=session.flow; const order=customerOrder(flow);
  const commit=(action:ChatAction,text?:string,advisory?:AdvisoryResult)=>{
    let next=beginChatPresentation(view,action,text,advisory,language,loadRefunds(),loadSafetyOps());
    if(next!==view&&next.session.flow.safetyResult&&next.session.flow.safetyConcern&&(!view.session.flow.safetyResult||view.session.flow.safetyConcern!==next.session.flow.safetyConcern))recordSafetyReport(customerOrder(next.session.flow).order,next.session.flow.safetyConcern);
    if(next!==view&&(next.session.flow.safetyResult||['missing_item','damaged_packaging','wrong_item'].includes(next.session.flow.selectedIssue))&&next.session.flow.screen==='resolution'&&next.session.flow.decision?.action==='auto_resolve'&&view.session.flow.screen!=='resolution'){
      if(!(next.session.flow.safetyResult?recordSafetyRefund(next.session.flow,true):next.session.flow.selectedIssue==='missing_item'?recordMissingRefund(next.session.flow,true):next.session.flow.selectedIssue==='damaged_packaging'?recordPackagingRefund(next.session.flow,true):recordWrongRefund(next.session.flow,true))){
        const queued=requestCustomerHuman({...next.session.flow,screen:'evidence',decision:null,events:next.session.flow.events.filter(e=>e.type!=='simulated_refund')});
        const replaced=nextAssistant({...next.session,flow:queued,messages:next.session.messages.filter(m=>m.outcome!=='resolution')});
        next={session:replaced,shown:Math.min(next.shown,replaced.messages.length),ready:false,streamedWords:0};
      }
    }
    setView(next);
  };
  const dispatch=async(action:ChatAction,text?:string)=>{
    setAttachmentOpen(true);
    const urgent=action==='human'||(action==='text'&&(['human','safety'].includes(localIntent(text??''))||!!classifySafetyText(text??'')));
    if(busy&&!urgent)return;
    const version=++requestVersion.current;
    if(urgent){setBusy(false);setPendingText('');commit(action,text);return;}
    if(action==='safety_other'){
      commit(action,text);
      try{const data=JSON.parse(text??'');const note=typeof data.note==='string'?data.note.trim():'';
        if(live&&data.consent===true&&note&&!data.explicit&&!classifySafetyText(note)){
          const result=await getAdvisory({mode:'safety_triage',text:note.slice(0,500),issue:'food_safety',item:order.item,language:detectLanguage(note,language)});
          if(version!==requestVersion.current)return;
          setLastAI(result.status);
          if(result.status==='valid')setView(current=>{
            if(customerCaseRef(current.session.flow)!==customerCaseRef(flow)||current.session.flow.safetyResult?.concern!=='other')return current;
            const next=chatTransition(current.session,'safety_advisory','',result,language,loadRefunds(),loadSafetyOps());
            if(next===current.session)return current;
            if(next.flow.safetyConcern&&next.flow.safetyConcern!==current.session.flow.safetyConcern)recordSafetyReport(order.order,next.flow.safetyConcern);
            return next.messages.length===current.session.messages.length?{...current,session:next}:{session:next,shown:current.session.messages.length,ready:false,streamedWords:0};
          });
        }
      }catch{/* Silent advisory is optional; local safety route already recorded. */}
      return;
    }
    if(action==='wrong_verify'&&live&&flow.wrongCapture?.source==='live'&&flow.wrongCapture.consent&&flow.wrongCapture.screen==='clear'){
      setBusy(true);
      const result=await getAdvisory({mode:'wrong_item',text:'Customer reports a different item.',issue:flow.selectedIssue,item:order.item,orderId:order.order,menu:wrongMenu(order.item),language:session.replyLanguage??language,photo:flow.wrongCapture.image});
      if(version!==requestVersion.current)return;
      setBusy(false);setLastAI(result.status);commit(action,text,result);return;
    }
    if(action==='pack_verify'&&live&&flow.packCapture?.source==='live'&&flow.packCapture.consent&&flow.packCapture.screen==='clear'){
      setBusy(true);
      const result=await getAdvisory({mode:'packaging',text:'Claimed packaging severity: '+flow.packSeverity,issue:flow.selectedIssue,item:order.item,language:session.replyLanguage??language,photo:flow.packCapture.image});
      if(version!==requestVersion.current)return;
      setBusy(false);setLastAI(result.status);commit(action,text,result);return;
    }
    if(live&&(action==='text'||action==='photo')&&!flow.safetyStep&&!flow.safetyResult&&flow.selectedIssue!=='food_safety'){
      setBusy(true);setPendingText(text??'');
      const result=await getAdvisory({mode:action==='photo'?'photo':'text',text:text??'',issue:flow.selectedIssue,item:order.item,language:session.replyLanguage??language,...(action==='photo'?{photo:receivedPhoto(flow)}:{})});
      if(version!==requestVersion.current)return;
      setBusy(false);setPendingText('');setLastAI(result.status);
      commit(action,text,result);
    }else commit(action,text);
  };
  const setNewSession=(s:ChatSession)=>{archiveDemoCase(session);requestVersion.current++;setBusy(false);setPendingText('');setDraft('');setAttachmentOpen(true);setMissingQty(1);setSafetyNote('');setSafetyCameraOpen(false);setPackSeverity('');setPackSeal('');setView(makeChatPresentation(s));};
  useEffect(()=>{if(ready&&flow.screen==='evidence'&&!flow.safetyStep&&flow.missingStep==='ping'&&!busy){const id=window.setTimeout(()=>commit('missing_ping'),2500);return ()=>window.clearTimeout(id);}},[ready,flow.screen,flow.missingStep,busy,view]);
  useEffect(()=>{if(ready&&flow.screen==='evidence'&&!flow.safetyStep&&flow.packStep==='verify'&&!busy){const id=window.setTimeout(()=>dispatch('pack_verify'),1200);return ()=>window.clearTimeout(id);}},[ready,flow.screen,flow.packStep,busy,view]);
  useEffect(()=>{if(ready&&flow.screen==='evidence'&&!flow.safetyStep&&flow.wrongStep==='verify'&&!busy){const id=window.setTimeout(()=>dispatch('wrong_verify'),1200);return ()=>window.clearTimeout(id);}},[ready,flow.screen,flow.wrongStep,busy,view]);
  useEffect(()=>{
    if(ready) return;
    const timer=window.setTimeout(()=>setView(current=>current===view?advanceChatPresentation(current,language):current),chatRevealDelay(view));
    return ()=>window.clearTimeout(timer);
  },[view,ready,language]);
  useEffect(()=>{archiveDemoCase(session);},[session]);
  useEffect(()=>{try{sessionStorage.setItem(CUSTOMER_DEMO_KEY,JSON.stringify({...session,presentation:{shown,ready,streamedWords}}));}catch{/* optional demo persistence */}},[session,shown,ready,streamedWords]);
  useEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight;},[shown,ready,attachmentOpen,streamedWords,busy]);
  const reset=()=>{requestVersion.current++;setBusy(false);setPendingText('');setDraft('');setAttachmentOpen(true);setNewSession(newChat('ZP-1002',true,flow.personaId??DEFAULT_DEMO_CUSTOMER));};
  if(flow.screen==='orders'){
    const cases=readDemoCases().filter(c=>c.flow.personaId===flow.personaId);
    const persona=flow.personaId;
    return <CustomerShell title="Your orders" subtitle="Select an order to get support.">
      <DemoCustomerPanel selected={persona} onSelect={id=>setNewSession(newChat('ZP-1002',true,id))} t={t} ledger={loadRefunds()}
       cases={cases.map(c=>({id:customerCaseRef(c.flow),item:customerOrder(c.flow).item,issue:customerIssueLabel(c.flow),status:c.flow.confirmed?'Resolved':c.flow.screen==='review'?'Human review':c.flow.screen==='resolution'?'Refund offered':c.flow.screen==='denied'?'Decision not approved':'In progress',reason:c.flow.decision?.reasonCode??'—'}))}
       onResume={id=>{const c=cases.find(row=>customerCaseRef(row.flow)===id);if(c)setNewSession(c);}}/>
      <details className="demo-ai-panel">
        <summary><span>{t('AI connection')}</span><span className={'demo-ai-status '+(live?'is-connected':'')}>{t(live?'Verified live AI':aiConfigured()?'Not connected':'Demo mode')}</span></summary>
        <div className="demo-ai-body">
         <p>{t('AI assists with language, text triage and consented camera analysis. Rules decide refunds.')}</p>
         {!aiConfigured()?<p>{t('Live AI endpoint is not configured. All sample workflows remain available.')}</p>:live?<Secondary onClick={()=>{setAIAccessCode('');setLive(false);setLastAI('demo');setConnectionMessage('');}}>{t('Disable live AI')}</Secondary>:<>
          <small>{t('Private AI demo: only use synthetic complaint text and sample photos. They are sent to the AI provider when enabled.')}</small>
          <input type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} placeholder={t('Enter private demo access code')} aria-label={t('Enter private demo access code')} disabled={connecting}/>
          <Primary disabled={connecting||code.trim().length<24} onClick={connectAI}>{t(connecting?'Testing AI connection…':'Test connection & enable AI')}</Primary>
         </>}
         {connectionMessage&&<p role="status">{t(connectionMessage)}</p>}
        </div>
      </details>
      <h2 className="section-heading demo-order-heading">{t('Order history')}{demoCustomer(persona)?' · '+demoCustomer(persona)?.name:''}</h2>
      <div className="polish-order-list">{Object.values(CUSTOMER_ORDERS).map(o=><OrderCard key={o.id} order={customerOrder({caseId:o.id,personaId:persona})} onHelp={()=>{const id=persona??DEFAULT_DEMO_CUSTOMER;setNewSession(newChat(o.id,false,id,nextDemoAttempt(o.id,id)));}}/>)}</div>
    </CustomerShell>;
  }
  if(flow.screen==='issue') return <CustomerShell title="Report an issue" subtitle="Choose what went wrong with your order." onBack={reset}
      actions={<>{!isCakeOrder(order)&&<Primary onClick={()=>dispatch('start')}>{t('Continue to chat')}</Primary>}<Secondary onClick={()=>dispatch('human')}>{t('Talk to a person')}</Secondary></>}>
    <OrderCard order={order}/>
    <section className="choice-section"><h2 className="section-heading">{t('What happened?')}</h2><div className="choice-list">
      {isCakeOrder(order)?CAKE_ROUTES.map(o=><button type="button" key={o.id} className={'choice-card '+(o.id==='critical'?'choice-warning':'')} onClick={()=>dispatch('cake_select',o.id)}><span>{o.id==='critical'?'⚠ ':''}{t(o.label)}</span><span aria-hidden="true">›</span></button>):issueOptions.map(o=><button type="button" key={o.id} className={'choice-card '+(o.id==='food_safety'?'choice-warning ':'')+(flow.selectedIssue===o.id?'choice-selected':'')} aria-pressed={flow.selectedIssue===o.id} onClick={()=>setView(v=>({...v,session:{...v.session,flow:{...v.session.flow,selectedIssue:o.id}}}))}><span>{o.id==='food_safety'?'⚠ ':''}{t(o.label)}</span><span className={'radio '+(flow.selectedIssue===o.id?'radio-selected':'')} aria-hidden="true"/></button>)}
    </div></section>
  </CustomerShell>;
  const active=flow.screen==='evidence';
  const terminal=ready&&(flow.screen==='review'||flow.confirmed);
  const safety=!!flow.safetyResult||!!flow.safetyStep||flow.selectedIssue==='food_safety';
  const missing=flow.selectedIssue==='missing_item'&&!safety;
  const packaging=flow.selectedIssue==='damaged_packaging'&&!safety;
  const wrong=flow.selectedIssue==='wrong_item'&&!safety;
  const pending=ready && !busy && active && !missing && !packaging && !wrong && !safety && (flow.questions===0?'photo':flow.questions===1?'bill':'second_photo');
  const send=()=>{if(!draft.trim()||terminal||!ready||busy)return;dispatch('text',draft);setDraft('');};
  return <main className="customer-page chat-page">
    <header className="chat-header">
      <button type="button" className="chat-icon-button" aria-label={t("Back to orders")} onClick={reset}>←</button>
      <div><h1>{t('Support chat')}</h1><p>{t("Case")} {customerCaseRef(flow)}</p></div>
      <button type="button" className="chat-human-link" disabled={flow.screen==='review'} onClick={()=>dispatch('human')}>{t(flow.screen==='review'?(flow.reviewEvidenceRequested?'Reviewer requested evidence':'Review queued'):'Talk to a person')}</button>
    </header>
    <div className="chat-thread" ref={scroll} role="log" aria-label="Support conversation" aria-live="polite">
      <div className="chat-date">{t('Today · Simulated IST')}</div>
      {session.messages.slice(0,shown).map((m,i)=><ChatBubble key={i} message={m} flow={flow}/>)}
      {busy&&pendingText&&<div className="chat-row chat-customer"><div className="chat-bubble"><div className="chat-text">{pendingText}</div></div></div>}{busy&&<ChatTyping/>}
      {!ready && session.messages[shown]?.role==='assistant'&&(streamedWords>0?<ChatStreaming text={partialChatText(view,language)} reviewer={session.messages[shown]?.kind==='reviewer'}/>:<ChatTyping/>)}
      {ready&&active&&flow.safetyStep==='intake'&&<SafetyTriageCard t={t} qty={order.qty} liveAI={live} onChoose={(concern,qty)=>dispatch('safety_choose',JSON.stringify({concern,qty}))} onOther={(note,qty,explicit,consent)=>dispatch('safety_other',JSON.stringify({note,qty,explicit,consent}))}/>}
      {ready&&active&&flow.safetyStep==='photo'&&<SafetyCamera t={t} onCapture={e=>dispatch('safety_capture',JSON.stringify(e))} onSimulate={()=>dispatch('safety_simulate')} onSkip={()=>dispatch('safety_skip')}/>}
      {ready&&flow.screen==='review'&&flow.safetyResult&&<div className="chat-attachment">
        {flow.safetyResult.tier==='P0'&&!flow.safetyRerouted&&<><strong>{t(flow.safetyJoined?'Specialist accepted (demo)':'Priority specialist connection requested')}</strong><Secondary disabled={!!flow.safetyCallback} onClick={()=>dispatch('safety_callback')}>{t(flow.safetyCallback?'Callback preference saved':'Request callback (demo)')}</Secondary></>}
        <label>{t('Add details for the reviewer')}<textarea rows={3} maxLength={500} value={safetyNote} onChange={e=>setSafetyNote(e.target.value)} placeholder={t('Describe the concern')}/></label>
        <Primary disabled={!safetyNote.trim()} onClick={()=>{dispatch('safety_note',safetyNote);setSafetyNote('');}}>{t('Send details')}</Primary>
        {!flow.safetyRerouted&&<Secondary onClick={()=>setSafetyCameraOpen(x=>!x)}>{t(safetyCameraOpen?'Hide camera':'Add optional photo')}</Secondary>}
        {safetyCameraOpen&&!flow.safetyRerouted&&<SafetyCamera t={t} onCapture={e=>{setSafetyCameraOpen(false);dispatch('safety_capture',JSON.stringify(e));}} onSimulate={()=>{setSafetyCameraOpen(false);dispatch('safety_simulate');}} onSkip={()=>setSafetyCameraOpen(false)}/>}
      </div>}
      {ready&&active&&missing&&flow.cakeConcern==='addons'&&flow.missingStep==='item'&&<CakeAddonChecklist orderId={order.order} t={t} onSubmit={ids=>dispatch('cake_addons',JSON.stringify(ids))}/>}
      {ready&&active&&missing&&flow.cakeConcern!=='addons'&&flow.missingStep==='item'&&<div className="chat-attachment">
        <div className="chat-attachment-heading"><strong>{t('Select missing item and quantity')}</strong></div>
        <div className="chat-item"><img src={ORDER_PHOTOS[order.id]} alt=""/><div><strong>{t(order.item)}</strong><p>{t('Qty')} {order.qty} · ₹{order.amount}</p></div></div>
        <QuantityStepper label={t('Missing quantity')} value={missingQty} max={order.qty} onChange={setMissingQty} t={t}/>
        <Primary onClick={()=>dispatch('missing',String(missingQty))}>{t('Confirm missing quantity')}</Primary>
        <p className="chat-hint">{t('No photo or paper bill needed.')}</p>
      </div>}
      {ready&&active&&missing&&flow.missingStep==='seal'&&<div className="chat-attachment">
        <strong>{t('Was the tamper-evident seal broken?')}</strong>
        <Secondary onClick={()=>dispatch('missing_seal','broken')}>{t('Yes, broken')}</Secondary>
        <Secondary onClick={()=>dispatch('missing_seal','intact')}>{t('No, intact')}</Secondary>
        <Secondary onClick={()=>dispatch('missing_seal','no_seal')}>{t('No seal')}</Secondary>
      </div>}
      {ready&&active&&missing&&flow.missingStep==='ping'&&<div className="chat-attachment" role="status"><strong>{t('Checking the simulated kitchen record.')}</strong><p>{t('60-second partner ping · accelerated demo')}</p><progress style={{width:'100%'}}/></div>}
      {ready&&!busy&&active&&packaging&&flow.packStep==='camera'&&<LiveCamera t={t} liveAI={live} onCapture={e=>dispatch('pack_capture',JSON.stringify(e))} onSimulate={()=>dispatch('pack_simulate')} onSkip={()=>dispatch('pack_skip')}/>}
      {ready&&!busy&&packaging&&((active&&flow.packStep==='details')||(flow.screen==='review'&&flow.reviewEvidenceRequested))&&<div className="chat-attachment">
        <strong>{t('Damage severity')}</strong>
        {(['minor','partial','severe'] as const).map(v=><button key={v} className={'choice-card '+(packSeverity===v?'choice-selected':'')} aria-pressed={packSeverity===v} onClick={()=>setPackSeverity(v)}>{t(flow.cakeConcern==='damage'?cakeSeverityLabel(v):severityLabel(v))}</button>)}
        <QuantityStepper label={t('Affected quantity')} value={missingQty} max={order.qty} onChange={setMissingQty} t={t}/>
        <strong>{t('Seal status')}</strong>
        {(['intact','broken','no_seal'] as const).map(v=><button key={v} className={'choice-card '+(packSeal===v?'choice-selected':'')} aria-pressed={packSeal===v} onClick={()=>setPackSeal(v)}>{t(v==='intact'?'No, intact':v==='broken'?'Yes, broken':'No seal')}</button>)}
        <Primary disabled={!packSeverity||!packSeal} onClick={()=>dispatch(flow.screen==='review'?'review_pack_details':'pack_details',packSeverity+':'+packSeal+':'+missingQty)}>{t('Confirm damage details')}</Primary>
      </div>}
      {ready&&active&&packaging&&flow.packStep==='verify'&&<div className="chat-attachment" role="status"><strong>{t('Checking the photo and damage details.')}</strong><progress style={{width:'100%'}}/></div>}
      {ready&&!busy&&active&&wrong&&flow.wrongStep==='dietary'&&<div className="chat-attachment">
        <strong>{t('Dietary safety check')}</strong>
        {order.qty>1&&<QuantityStepper label={t('Affected quantity')} value={missingQty} max={order.qty} onChange={setMissingQty} t={t}/>}
        <button type="button" className="choice-card choice-warning" onClick={()=>dispatch('wrong_dietary','yes:'+missingQty)}>{t('Yes, received non-veg in a veg order.')}</button>
        <Secondary onClick={()=>dispatch('wrong_dietary','no:'+missingQty)}>{t('No, this is a different item.')}</Secondary>
      </div>}
      {ready&&!busy&&active&&wrong&&flow.wrongStep==='camera'&&<WrongItemCamera t={t} liveAI={live} onCapture={e=>dispatch('wrong_capture',JSON.stringify(e))} onSimulate={()=>dispatch('wrong_simulate')} onSkip={()=>dispatch('wrong_skip')}/>}
      {ready&&active&&wrong&&flow.wrongStep==='verify'&&<div className="chat-attachment" role="status"><strong>{t('Checking the label and comparing the dish with the demo menu.')}</strong><progress style={{width:'100%'}}/></div>}
      {ready&&wrong&&flow.screen==='review'&&flow.reviewEvidenceRequested&&<div className="chat-attachment"><strong>{t('Wrong item details for reviewer')}</strong><QuantityStepper label={t('Affected quantity')} value={missingQty} max={order.qty} onChange={setMissingQty} t={t}/><WrongItemCamera t={t} liveAI={false} onCapture={e=>dispatch('review_wrong_capture',JSON.stringify({quantity:missingQty,capture:e}))} onSimulate={()=>dispatch('review_wrong_simulate',JSON.stringify({quantity:missingQty}))} onSkip={()=>dispatch('review_wrong_skip',JSON.stringify({quantity:missingQty}))}/></div>}
      {pending&&attachmentOpen&&<div className="chat-attachment">
        <div className="chat-attachment-heading"><strong>{t(pending==='bill'?'Sample bill selected':pending==='second_photo'?'Available sample photo':'Sample photo selected')}</strong><span>{t('✓ Selected')}</span></div>
        {pending==='bill'?<Bill order={order}/>:<img className="chat-preview" src={receivedPhoto(flow)} alt="Preselected sample food photo"/>}
        {pending==='second_photo'&&<p className="chat-hint">{t('Only the original demo photo is available; resubmitting does not verify the complaint.')}</p>}
        <Primary onClick={()=>dispatch(pending)}>{t(pending==='bill'?'Share bill':pending==='second_photo'?'Share available photo':'Share photo')}</Primary>
        <button className="chat-skip" type="button" onClick={()=>dispatch('skip')}>{t(pending==='bill'?"I don't have the bill":pending==='second_photo'?"I can't provide another photo":"I can't provide a photo")}</button>
      </div>}
      {ready&&flow.screen==='resolution'&&!flow.confirmed&&<div className="chat-options"><Primary onClick={()=>dispatch('yes')}>{t('Yes')}</Primary><Secondary onClick={()=>dispatch('human')}>{t('No, talk to a person')}</Secondary></div>}
      {ready&&flow.screen==='denied'&&<Primary onClick={()=>dispatch('human')}>{t('Appeal this decision')}</Primary>}
      {ready&&flow.screen==='review'&&flow.reviewEvidenceRequested&&missing&&flow.cakeConcern==='addons'&&<CakeAddonChecklist orderId={order.order} t={t} selected={flow.cakeAddons} review onSubmit={(ids,seal)=>dispatch('review_cake_addons',JSON.stringify({ids,seal}))}/>}
      {ready&&flow.screen==='review'&&flow.reviewEvidenceRequested&&missing&&flow.cakeConcern!=='addons'&&<div className="chat-attachment"><strong>{t('Missing item details for reviewer')}</strong><QuantityStepper label={t('Missing quantity')} value={missingQty} max={order.qty} onChange={setMissingQty} t={t}/><label>{t('Seal status')} <select value={reviewSeal} onChange={e=>setReviewSeal(e.target.value as Seal)}><option value="intact">{t('No, intact')}</option><option value="broken">{t('Yes, broken')}</option><option value="no_seal">{t('No seal')}</option></select></label><Primary onClick={()=>dispatch('review_missing_details',missingQty+':'+reviewSeal)}>{t('Share with reviewer')}</Primary></div>}
      {ready&&flow.screen==='review'&&flow.reviewEvidenceRequested&&!missing&&!packaging&&!wrong&&!safety&&<div className="chat-attachment"><strong>{t('Available sample receipt')}</strong><Bill order={order}/><Primary onClick={()=>dispatch('review_evidence')}>{t('Share with reviewer')}</Primary><Secondary onClick={()=>dispatch('review_skip')}>{t('I have no additional evidence')}</Secondary></div>}
      {ready&&flow.screen==='review'&&!flow.reviewEvidenceRequested&&<div className="chat-options"><Primary disabled={flow.notified} onClick={()=>dispatch('notify')}>{t(flow.notified?'Demo notification saved':'Notify me')}</Primary><Secondary onClick={reset}>{t('Back to orders')}</Secondary></div>}
      {ready&&flow.confirmed&&<>{(['missing_item','damaged_packaging','wrong_item'].includes(flow.selectedIssue)||flow.safetyResult)&&flow.resolvedAt&&Date.now()-flow.resolvedAt<=24*60*60*1000&&<Secondary onClick={()=>dispatch('human')}>{t('Reopen within 24 hours')}</Secondary>}<Secondary onClick={reset}>{t('Back to orders')}</Secondary></>}
    </div>
    <div className="chat-bottom">
      {terminal?<p className="chat-terminal">{t(flow.confirmed?'Customer-confirmed resolution':flow.reviewEvidenceRequested?'Awaiting your evidence · Human team':'Human review queued · Demo only')}</p>:<form className="chat-composer" onSubmit={e=>{e.preventDefault();send();}}>
        <button type="button" onClick={()=>setAttachmentOpen(v=>!v)} disabled={!pending} className="chat-icon-button chat-paperclip" aria-label="Show sample attachment" aria-expanded={attachmentOpen}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5 12 20.5a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4.2 4.2l-9 9a1.5 1.5 0 0 1-2.1-2.1l8-8"/></svg></button>
        <input aria-label={t("Type your message...")} placeholder={t(ready&&!busy?"Type your message...":"Waiting for reply...")} disabled={!ready||busy} value={draft} maxLength={500} onChange={e=>setDraft(e.target.value)}/>
        <button className="chat-send" type="submit" disabled={!ready||busy||!draft.trim()} aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="m22 2-11 11"/></svg></button>
      </form>}
      <small>{t(busy?'Checking with AI…':live?(lastAI==='valid'?'Gemini advisory received · Rules decide':lastAI==='unavailable'?'AI unavailable · Safe fallback':'AI requested · Rules decide'):'Demo replies · Live AI not connected')}</small>
    </div>
  </main>;
}

function CustomerShell({children,title,subtitle,actions,onBack}:{children:ReactNode;title:string;subtitle:string;actions?:ReactNode;onBack?:()=>void}){
  const t=useCopy();
 return <main className="customer-page polish-customer">
   <div className="polish-content">
    {onBack&&<button type="button" className="polish-back" onClick={onBack}>← {t("Your orders")}</button>}
    <div className="customer-heading"><h1>{t(title)}</h1><p className="page-subtitle">{t(subtitle)}</p></div>
    {children}
   </div>
   {actions&&<div className="polish-actions">{actions}</div>}
 </main>;
}
