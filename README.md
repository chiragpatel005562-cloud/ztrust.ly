# Resolution & Trust Layer — rules starter
Independent concept. Not affiliated with Zomato. Simulated data.

Read BOLT_PROMPTS.md. Engine and evaluation only; no actual application, real orders, payment, login or deployment.

## Setup
Node >=22.18 (24 recommended).
- npm install
- npm test
- npm run typecheck
- npm run eval --silent > eval-results.json

## Original demo policy summaries (not Zomato policy)
| ID | Demo summary |
|---|---|
| 1.1 | Safety concerns are sent to a specialist queue without automated clarification. |
| 1.2 | Explicit requests for a person enter the human queue immediately. |
| 1.3 | Reopened cases and appeals remain owned by a human reviewer. |
| 2.1 | Ask one targeted clarification at a time, at most two automated questions. |
| 2.2 | If AI output cannot be validated, treat it as uncertainty. |
| 2.3 | Cases with missing, conflicting or high-value proof require additional checks or human review. |
| 3.2 | Low-value wrong-item claims with matched records and sufficient evidence may receive a simulated item refund. |
| 3.3 | A missing-item claim may qualify using the mock order and selected item; photo is optional. |
| 3.4 | Packaging damage claims may qualify with matched order and sufficient photo evidence. |
| 4.1 | Clearly verified order records that contradict a claim may support a reasoned denial and appeal. |
| 4.2 | A previously issued simulated refund for the affected item must not be duplicated. |
| 4.3 | A denial needs a clear reason, clause identifier and appeal path. AI photo signals alone do not establish denial. |
| 5.1 | Reviewer decisions require a written rationale; human evidence requests remain human-owned. |
| 5.2 | Customer confirmation is separate from closure without confirmation; silence is not success. |
| 5.3 | Queue entries preserve case context and priority; actual human availability is not guaranteed. |

All clauses are demo policy assumptions. IDs refer to this starter, not actual Zomato policies.
The only four ablated safeguards: automated clarification cap; safety + explicit-human bypass as one routing safeguard; customer-facing denial reason + clause; structured context packet. Reopen/appeal protection and appeal availability retained. Off mode evaluation only, never deploy it on customer routes.

## Event metric definitions (future app)
Count unique case IDs scoped to a run and mode; report numerator/denominator and dates. Customer-confirmed resolution = confirmed cases / cases receiving decision with eligible observation window; closed without confirmation = unconfirmed closed / same eligible cases; reopen rate = reopened unique cases / previously closed or confirmed cases with same observation window; human escalation = queued cases / initiated cases; average wait = mean(first reviewer action time - entry time) for reviewed cases only, disclose count and pending cases; reviewer workload = completed human decisions per reviewer per measured window, not queue entries; incorrect auto-approvals or auto-denials = count of terminal automated decisions inconsistent with independently frozen terminal truth (report denominator if rate used); >2 bot turns = unique cases with >2 new automated questions / cases with automated questions; no bot questions counted on direct escalation. No fake timestamps or reviewer availability. If required data missing, Not yet measured. Event logs are source of truth; no claim about Zomato's current metrics.

Scenario fixtures: 12 of planned 40, two modes, 24 rows. Expected initial route and action explicit. No terminal truth labels yet for metrics: terminal truth must be independently reviewed; the runner is route testing, not production impact. Common replay cap is five additional questions, flag unresolved when capped. Never infer resolution from a refund or absence of contact. No claim of actual deployment.
