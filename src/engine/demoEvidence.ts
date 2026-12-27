import {parsePersonaOrderId} from './demoCustomers';
import type { CaseState } from './decide.ts';

/** Synthetic records for the independent demo. These are not Zomato policy or real claims. */
export type DemoIssue = Exclude<CaseState['issue'], 'unknown'>;
export type DemoEvidence = { photoShared: boolean; missingItemSelected: boolean; billShared: boolean };
type MockRecord = { orderId: string; issue: DemoIssue; requirement: 'photo'|'missing_selection'|'photo_and_bill'|'prior_refund'; evidenceNote: string };
export const MOCK_VERIFICATION_RECORDS: readonly MockRecord[] = [
  {orderId:'ZP-839275',issue:'wrong_item',requirement:'photo',evidenceNote:'Synthetic order/received-item record confirms a different dish.'},
  {orderId:'ZP-839272',issue:'missing_item',requirement:'missing_selection',evidenceNote:'Synthetic item reconciliation confirms one of two Paneer Wraps was missing.'},
  {orderId:'ZP-839273',issue:'damaged_packaging',requirement:'photo_and_bill',evidenceNote:'Synthetic packaging incident record matches the selected order and sample receipt.'},
  {orderId:'ZP-839276',issue:'wrong_item',requirement:'prior_refund',evidenceNote:'Synthetic payment history confirms a refund was already recorded for this claim.'},
];
export function assessDemoEvidence(orderId:string,issue:DemoIssue,evidence:DemoEvidence) {
  const {persona,original}=parsePersonaOrderId(orderId);
  const record=MOCK_VERIFICATION_RECORDS.find(r=>r.orderId===original && r.issue===issue && (r.requirement!=='prior_refund'||!persona||persona.id==='rohan'));
  const duplicate=record?.requirement==='prior_refund';
  const verified=record?.requirement==='photo' ? evidence.photoShared:
    record?.requirement==='missing_selection' ? evidence.missingItemSelected:
    record?.requirement==='photo_and_bill' ? evidence.photoShared&&evidence.billShared:false;
  const policyStatus:CaseState['policyStatus']=duplicate?'ineligible':verified?'eligible':'unclear';
  const photoSignal:CaseState['photoSignal']=!evidence.photoShared?'not_provided':
    record?.requirement==='photo' || record?.requirement==='photo_and_bill'?'supports':'unclear';
  const verifiedRecord:CaseState['verifiedRecord']=duplicate?'duplicate_refund':'none';
  // Photo signal is an illustrative advisory input; decision is based on synthetic
  // authoritative record + required evidence, not on a model or an image alone.
  return {policyStatus,requiredEvidenceVerified:verified,verifiedRecord,photoSignal,
    aiStatus:'not_needed' as const, aiConfidence:null,
    evidenceNote:duplicate||verified?record!.evidenceNote:'Recorded evidence is insufficient to verify this claim.'};
}
export function demoRefundAmount(orderTotal:number,quantity:number,issue:DemoIssue):number {
  // Demo assumes equal unit price; missing-item selection represents one missing unit.
  if(!Number.isFinite(orderTotal)||orderTotal<0||!Number.isInteger(quantity)||quantity<1) throw new Error('Invalid demo order');
  return issue==='missing_item'?Math.round((orderTotal/quantity)*100)/100:orderTotal;
}
