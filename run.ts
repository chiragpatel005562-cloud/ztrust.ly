import { decide, decisionEffects, RULE_VERSION } from '../engine/decide.ts';
import type { CaseState, Flags, Action } from '../engine/decide.ts';
import dataset from './scenarios.v1.json' with { type: 'json' };

type Mode = 'on' | 'off';
type Scenario = {
  id: string; name: string; patch: Partial<CaseState>;
  expected: Record<Mode, number>; expectedAction: Record<Mode, Action>;
};
export const scenarioList = dataset.scenarios as Scenario[];
export const baseCase = dataset.base as CaseState;
export function runEvaluation() {
  return scenarioList.flatMap(s => (['on','off'] as const).map(mode => {
    const flags: Flags = mode === 'on' ? { safeguards: 'on' } : { safeguards: 'off', evaluationOnly: true };
    let state: CaseState = { ...baseCase, ...s.patch };
    const initial = decide(state, flags);
    let result = initial, added = 0;
    const events = ['issue_raised'];
    // No-new-information replay; same simulated answers in both modes.
    while (result.action === 'clarify' && added < dataset.maxSimulatedNewQuestions) {
      events.push('clarification_' + (state.clarificationsAsked + 1));
      state = { ...state, clarificationsAsked: state.clarificationsAsked + 1,
        unsuccessfulClarifications: state.unsuccessfulClarifications + 1 };
      added++;
      result = decide(state, flags);
    }
    const stoppedAtCap = result.action === 'clarify';
    const fx = decisionEffects(result, flags, {
      caseId: s.id, orderId: 'SIM-' + s.id,
      summary: s.name, evidenceIds: ['synthetic-evidence'], eventIds: events,
    });
    const handedOff = ['human_review','urgent_human'].includes(result.action);
    return {
      scenarioId: s.id, name: s.name, safeguards: mode, ruleVersion: RULE_VERSION,
      expectedRule: s.expected[mode], actualRule: initial.ruleNumber,
      expectedAction: s.expectedAction[mode], actualAction: initial.action,
      match: s.expected[mode] === initial.ruleNumber && s.expectedAction[mode] === initial.action,
      terminalAction: result.action, terminalRule: result.ruleNumber,
      botTurns: state.clarificationsAsked, loopedPastTwo: state.clarificationsAsked > 2,
      denialReasonAndAppeal: result.action === 'deny'
        ? Boolean(fx.customerReason && fx.customerClause && fx.appealAvailable) : null,
      handoffFullContext: handedOff ? Boolean(fx.handoffContext &&
        fx.handoffContext.caseId && fx.handoffContext.orderId &&
        fx.handoffContext.summary && fx.handoffContext.eventIds.length &&
        fx.handoffContext.ruleVersion) : null,
      reopenReachedHuman: state.reopened || state.appealed ? handedOff : null,
      stoppedAtCap,
    };
  }));
}
