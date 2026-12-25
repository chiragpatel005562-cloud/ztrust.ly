/*
# Add support demo foreign-key indexes

This additive migration adds covering indexes for the composite foreign keys introduced by the support demo data model. It changes no rows, statuses, policies, or functions.

## Indexes
- `cases(order_id, session_id)` supports order-to-case integrity checks.
- `evidence(case_id, session_id)` supports evidence-to-case checks.
- `case_events(case_id, session_id)` supports append-only event lookups and case deletion checks.
- `decisions(case_id, session_id)` supports decision-to-case checks.
- `decisions(clause_id)` supports policy-clause reference checks.

## Security
- No grants, RLS policies, or callable functions are changed.
- All indexes are created idempotently and contain synthetic support data only.
*/

CREATE INDEX IF NOT EXISTS cases_order_session_idx ON public.cases (order_id, session_id);
CREATE INDEX IF NOT EXISTS evidence_case_session_idx ON public.evidence (case_id, session_id);
CREATE INDEX IF NOT EXISTS case_events_case_session_idx ON public.case_events (case_id, session_id);
CREATE INDEX IF NOT EXISTS decisions_case_session_idx ON public.decisions (case_id, session_id);
CREATE INDEX IF NOT EXISTS decisions_clause_idx ON public.decisions (clause_id);
