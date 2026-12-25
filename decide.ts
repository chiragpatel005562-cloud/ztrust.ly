import config from './rules.v1_1.json' with { type: 'json' };

export type Issue = 'wrong_item' | 'missing_item' | 'damaged_packaging' | 'food_safety' | 'unknown';
export type Action = 'urgent_human' | 'human_review' | 'clarify' | 'auto_resolve' | 'deny';
export type PolicyStatus = 'eligible' | 'ineligible' | 'unclear' | 'unknown';
export type AIStatus = 'valid' | 'timeout' | 'invalid' | 'low_confidence' | 'not_needed';
export type PhotoSignal = 'supports' | 'unclear' | 'contradicts' | 'not_provided';
export type VerifiedRecord = 'none' | 'order_contradiction' | 'duplicate_refund';
export interface CaseState {
  issue: Issue;
  safety: boolean;
  humanRequested: boolean;
  reopened: boolean;
  appealed: boolean;
  clarificationsAsked: number; // issued questions, not messages
  unsuccessfulClarifications: number;
  orderValuePaise: number;
  disputed: boolean;
  aiStatus: AIStatus;
  aiConfidence: number | null;
  photoSignal: PhotoSignal; // advisory, never the sole denial basis
  policyStatus: PolicyStatus; // deterministic policy evaluator, NOT the AI
  orderVerified: boolean;
  requiredEvidenceVerified: boolean; // policy-level sufficiency, not model confidence
  verifiedRecord: VerifiedRecord; // authoritative mock order/payment history
}
export type Flags = { safeguards: 'on' } | { safeguards: 'off'; evaluationOnly: true };
export interface Decision {
  ruleNumber: number;
  action: Action;
  reasonCode: string;
  clauseId: string | null;
  explanation: string;
}
export const RULE_VERSION = config.version;
export const DEMO_CONFIG = Object.freeze({
  maxClarifications: config.maxClarifications,
  highValueAtPaise: config.highValueAtPaise,
  minConfidence: config.minConfidence,
  agingThresholdMinutes: config.agingThresholdMinutes,
  defaultWaitMinutes: config.defaultWaitMinutes,
});
const eligibleClause: Partial<Record<Issue, string>> = {
  wrong_item: config.clauses.wrongItem,
  missing_item: config.clauses.missingItem,
  damaged_packaging: config.clauses.damagedPackaging,
};

export function decide(state: Readonly<CaseState>, flags: Flags): Decision {
  const on = flags.safeguards === 'on';
  if (!on && (flags.safeguards !== 'off' || flags.evaluationOnly !== true)) {
    throw new Error('Safeguards off is allowed only in isolated evaluation.');
  }
  const reached = on && (
    state.unsuccessfulClarifications >= config.maxClarifications ||
    state.clarificationsAsked >= config.maxClarifications &&
      (state.policyStatus === 'unclear' || state.policyStatus === 'unknown' ||
       state.aiStatus !== 'valid' && state.aiStatus !== 'not_needed')
  );
  const aiUnavailable = !['valid', 'not_needed'].includes(state.aiStatus) ||
    (state.aiStatus === 'valid' && (
      state.aiConfidence === null || !Number.isFinite(state.aiConfidence) ||
      state.aiConfidence < config.minConfidence || state.aiConfidence > 1
    ));
  const validMoney = Number.isSafeInteger(state.orderValuePaise) && state.orderValuePaise >= 0;
  const eligible = Boolean(eligibleClause[state.issue]) &&
    state.policyStatus === 'eligible' && state.orderVerified &&
    state.requiredEvidenceVerified && state.verifiedRecord === 'none' &&
    validMoney && state.orderValuePaise < config.highValueAtPaise;
  const ineligible = Boolean(eligibleClause[state.issue]) &&
    state.policyStatus === 'ineligible' && state.orderVerified &&
    state.verifiedRecord !== 'none';
  const match: Record<string, boolean> = {
    safety: on && (state.safety || state.issue === 'food_safety'),
    humanRequested: on && state.humanRequested,
    reopenedOrAppealed: state.reopened || state.appealed,
    limitReached: reached,
    aiUnavailable,
    highValueOrDisputed: !validMoney || state.orderValuePaise >= config.highValueAtPaise || state.disputed,
    verifiedEligible: eligible,
    verifiedIneligible: ineligible,
    unclear: state.policyStatus === 'unclear' ||
      (state.policyStatus === 'eligible' && !eligible) ||
      (state.policyStatus === 'ineligible' && !ineligible),
    default: true,
  };
  const rule = config.rules.find(r => match[r.predicate])!;
  let action = rule.action as Action;
  let reasonCode = rule.reasonCode;
  let clauseId: string | null = null;
  let explanation = rule.explanation;
  // Last line of defense: no third clarification, even if status fields conflict.
  if (action === 'clarify' && on && state.clarificationsAsked >= config.maxClarifications) {
    action = 'human_review';
    reasonCode = 'CLARIFICATION_BUDGET_EXHAUSTED';
    explanation = 'A person will review your case. We have already asked two questions.';
  }
  if (rule.number === 7) clauseId = eligibleClause[state.issue]!;
  if (rule.number === 8) {
    if (state.verifiedRecord === 'duplicate_refund') {
      reasonCode = 'DUPLICATE_REFUND';
      explanation = 'The verified demo records show a refund was already issued for this item.';
      clauseId = config.clauses.duplicateRefund;
    } else {
      clauseId = config.clauses.orderContradiction;
    }
    if (!on) {
      // Internal audit reasonCode remains; only customer reason/clause removed.
      clauseId = null;
      explanation = 'We could not approve this refund.';
    }
  }
  return { ruleNumber: rule.number, action, reasonCode, clauseId, explanation };
}

export interface ContextPacket {
  caseId: string;
  orderId: string;
  summary: string;
  evidenceIds: string[];
  eventIds: string[];
  ruleNumber: number;
  reasonCode: string;
  ruleVersion: string;
}
export type ContextInput = Omit<ContextPacket, 'ruleNumber' | 'reasonCode' | 'ruleVersion'>;

// Shared by application and evaluation. No network, no mutation.
export function decisionEffects(decision: Decision, flags: Flags, input: ContextInput) {
  if (flags.safeguards === 'off' && flags.evaluationOnly !== true) {
    throw new Error('Evaluation only');
  }
  const handoff = decision.action === 'human_review' || decision.action === 'urgent_human';
  return {
    appealAvailable: decision.action === 'deny', // retained in both modes
    customerReason: decision.action === 'deny' && flags.safeguards === 'off'
      ? null : decision.explanation,
    customerClause: decision.clauseId,
    handoffContext: handoff && flags.safeguards === 'on' ? {
      ...input, evidenceIds: [...input.evidenceIds], eventIds: [...input.eventIds],
      ruleNumber: decision.ruleNumber, reasonCode: decision.reasonCode, ruleVersion: RULE_VERSION,
    } : null,
  };
}
