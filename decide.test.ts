import { describe, it, expect } from 'vitest';
import { decide, decisionEffects, DEMO_CONFIG } from './decide.ts';
import type { CaseState, Flags } from './decide.ts';
import { runEvaluation, baseCase, scenarioList } from '../eval/run.ts';
const on = { safeguards: 'on' } as const;
const off = { safeguards: 'off', evaluationOnly: true } as const;
const state = (patch: Partial<CaseState> = {}): CaseState => ({ ...baseCase, ...patch });
const packet = { caseId: 'ZP-1002', orderId: 'ZP-839271', summary: 'Wrong item', evidenceIds: ['E1'], eventIds: ['EV1'] };
describe('decision table — first matching rule', () => {
  const examples: [number, Partial<CaseState>][] = [
    [1,{safety:true,humanRequested:true,reopened:true}],
    [2,{humanRequested:true,reopened:true}],
    [3,{reopened:true}],
    [4,{clarificationsAsked:2,unsuccessfulClarifications:2,aiStatus:'timeout'}],
    [5,{aiStatus:'invalid',disputed:true}],
    [6,{orderValuePaise:DEMO_CONFIG.highValueAtPaise}],
    [7,{}],
    [8,{policyStatus:'ineligible',verifiedRecord:'order_contradiction'}],
    [9,{policyStatus:'unclear'}],
    [10,{issue:'unknown',policyStatus:'unknown'}],
  ];
  it.each(examples)('matches rule %i', (rule, patch) => expect(decide(state(patch),on).ruleNumber).toBe(rule));
  it('never sends an appeal or reopen back to a bot even in off mode',()=>{
    for (const patch of [{ appealed: true }, { reopened: true }]) {
      for (const flags of [on,off]) expect(decide(state(patch), flags).action).toBe('human_review');
    }
  });
  it('safety bypass also recognizes selected issue',()=>expect(decide(state({issue:'food_safety'}),on).action).toBe('urgent_human'));
  it('honors an explicit human request before the limit',()=>expect(decide(state({humanRequested:true,clarificationsAsked:2,unsuccessfulClarifications:2}),on).ruleNumber).toBe(2));
  it('cannot deny on photo contradiction alone',()=>expect(decide(state({policyStatus:'ineligible',photoSignal:'contradicts',verifiedRecord:'none'}),on).action).toBe('clarify'));
  it('no third clarification even when eligibility evidence is incomplete',()=>expect(decide(state({clarificationsAsked:2,requiredEvidenceVerified:false}),on).action).toBe('human_review'));
  it('low confidence, NaN, timeout, invalid cannot deny',()=>{
    const patches: Partial<CaseState>[] = [{aiStatus:'low_confidence'},{aiConfidence:0.1},{aiConfidence:NaN},{aiStatus:'timeout'},{aiStatus:'invalid'}];
    for(const p of patches) expect(decide(state({policyStatus:'ineligible',verifiedRecord:'order_contradiction',...p}),on).action).toBe('clarify');
  });
  it('missing-item photo optional; other evidence still required',()=>{
    expect(decide(state({issue:'missing_item',photoSignal:'not_provided',aiStatus:'not_needed',aiConfidence:null}),on).clauseId).toBe('3.3');
    expect(decide(state({issue:'missing_item',requiredEvidenceVerified:false}),on).action).toBe('clarify');
  });
  it('disputed and high-value override auto approval and denial',()=>{
    expect(decide(state({disputed:true}),on).ruleNumber).toBe(6);
    expect(decide(state({orderValuePaise:50000,policyStatus:'ineligible',verifiedRecord:'duplicate_refund'}),on).ruleNumber).toBe(6);
  });
  it('duplicate refund has its own demo clause',()=>expect(decide(state({policyStatus:'ineligible',verifiedRecord:'duplicate_refund'}),on).clauseId).toBe('4.2'));
  it('does not mutate case or flags',()=>{
    const input = Object.freeze(state()); expect(()=>decide(input,Object.freeze(on))).not.toThrow();
    expect(input).toEqual(baseCase);
  });
});
describe('ablation',()=>{
  it('off requires evaluation-only flag',()=>expect(()=>decide(state(),{safeguards:'off'} as Flags)).toThrow());
  it('only safety/request bypass and round cap are removed from rule choice',()=>{
    expect(decide(state({humanRequested:true}),off).ruleNumber).toBe(7);
    expect(decide(state({issue:'food_safety',policyStatus:'unclear'}),off).ruleNumber).toBe(9);
    expect(decide(state({clarificationsAsked:2,unsuccessfulClarifications:2,policyStatus:'unclear'}),off).ruleNumber).toBe(9);
    expect(decide(state({disputed:true}),off)).toEqual(decide(state({disputed:true}),on));
  });
  it('denial reason/clause removed only in off; appeal always present',()=>{
    const s=state({policyStatus:'ineligible',verifiedRecord:'duplicate_refund'});
    const a=decide(s,on), b=decide(s,off);
    expect(a.action).toBe(b.action); expect(a.reasonCode).toBe(b.reasonCode);
    expect(decisionEffects(a,on,packet)).toMatchObject({appealAvailable:true,customerClause:'4.2'});
    expect(decisionEffects(b,off,packet)).toMatchObject({appealAvailable:true,customerReason:null,customerClause:null});
  });
  it('handoff packet only removed in off; human still receives case ID via queue',()=>{
    const s=state({reopened:true});
    expect(decisionEffects(decide(s,on),on,packet).handoffContext).toMatchObject({caseId:packet.caseId,ruleNumber:3,ruleVersion:'1.1'});
    expect(decisionEffects(decide(s,off),off,packet).handoffContext).toBeNull();
  });
  it('all starter fixtures have explicit expected rule and action and match',()=>{
    const rows=runEvaluation(); expect(rows).toHaveLength(scenarioList.length*2);
    expect(rows.every(r=>r.match)).toBe(true);
    expect(rows.filter(r=>r.safeguards==='on').every(r=>!r.loopedPastTwo)).toBe(true);
    expect(rows.filter(r=>r.reopenReachedHuman!==null).every(r=>r.reopenReachedHuman)).toBe(true);
  });
});
