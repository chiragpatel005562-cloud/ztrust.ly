/*
# Create isolated support demo data model

This migration adds the durable synthetic data model for the independent Resolution & Trust portfolio concept. The current browser demo remains local-only; the optional persistence path uses an opaque capability instead of accounts or personal data.

## 1. New tables and columns
- `demo_sessions`: isolated session id, session reference, SHA-256 capability digest, fixed demo clock, expiry, and creation time. The raw capability is returned once and never stored.
- `orders`: session-scoped mock orders with stable references, item names, bounded quantities, integer INR paise amounts, currency, and UTC placement timestamps.
- `cases`: session/order-scoped issue, status, outcome kind, priority, safety and human-request flags, clarification counters, queue time, and separate confirmation, closure, and reopen timestamps.
- `case_events`: append-only event type, JSON payload, UTC occurrence time, and session-scoped idempotency key.
- `evidence`: session/case-scoped synthetic fixture references with bounded advisory photo signal and confidence.
- `decisions`: reviewer action, reason, optional policy clause, rule number/version, required 1-300 character rationale, reviewer label, timestamp, and idempotency key.
- `policy_clauses`: the 15 original demo clauses from the starter README.
- `eval_runs`: session-scoped synthetic run metadata and JSON results without inferred customer metrics.

## 2. Integrity and lifecycle
- Money is stored as integer paise; quantities, confidence, identifiers, enum values, counters, and rationale length are database-constrained.
- Composite foreign keys include `session_id`, so records cannot cross sessions even when a forged identifier is supplied.
- Case events are append-only and idempotent. Reviewer decision, case transition, and event append happen in one locked RPC transaction.
- `customer_confirmed_resolved`, `closed_without_confirmation`, and `reopened` are separate statuses. No path infers success from silence.

## 3. Security
- RLS is enabled on every table.
- Direct anonymous and authenticated table access is denied for session data. Policy clauses are read-only synthetic catalog data.
- Capability-checked functions are the only anonymous persistence surface. Service-role credentials are not exposed or granted to the browser.
- No auth users, personal data, real payments, refunds, or external integrations are created.

## 4. Seed data
- Fixed simulated date: 2026-12-25; fixed demo clock: 20:47 IST (`2026-12-25 15:17:00+00`).
- ZP-1002 / ZP-839271 is Veg Hakka Noodles, quantity 1, ₹250, placed at 20:14 IST. Events are 20:16 issue, 20:19 evidence, 20:21 clarification 1, 20:26 clarification 2, and 20:29 human queued.
- Additional cases seed ZP-1001 safety 42m, ZP-1003 missing human request 27m, ZP-1005 reopened packaging 12m, ZP-1004 packaging limit 55m, ZP-1006 eligible Veg Biryani ₹280, and ZP-1007 prior-refund denial Paneer Tikka ₹250.
- Stored timestamps are UTC and are intended for IST display by the application.
*/

CREATE TABLE IF NOT EXISTS public.demo_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_ref text NOT NULL UNIQUE CHECK (session_ref ~ '^[a-z0-9][a-z0-9._-]{2,63}$'),
  capability_hash text NOT NULL CHECK (capability_hash ~ '^[0-9a-f]{64}$'),
  demo_now_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  order_ref text NOT NULL CHECK (order_ref ~ '^ZP-[0-9]{6}$'),
  item_name text NOT NULL CHECK (char_length(btrim(item_name)) BETWEEN 1 AND 120),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 100),
  amount_paise bigint NOT NULL CHECK (amount_paise BETWEEN 0 AND 100000000),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  placed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, order_ref), UNIQUE (id, session_id)
);
CREATE TABLE IF NOT EXISTS public.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL,
  case_ref text NOT NULL CHECK (case_ref ~ '^ZP-[0-9]{4}$'),
  issue text NOT NULL CHECK (issue IN ('wrong_item', 'missing_item', 'damaged_packaging', 'food_safety', 'unknown')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'awaiting_evidence', 'queued', 'customer_confirmed_resolved', 'closed_without_confirmation', 'reopened', 'denied')),
  outcome_kind text NOT NULL DEFAULT 'unknown' CHECK (outcome_kind IN ('eligible', 'denial', 'human_review', 'unknown')),
  priority_tier text NOT NULL DEFAULT 'standard' CHECK (priority_tier IN ('urgent', 'human', 'reopened', 'limit', 'standard')),
  safety boolean NOT NULL DEFAULT false,
  human_requested boolean NOT NULL DEFAULT false,
  reopened boolean NOT NULL DEFAULT false,
  appealed boolean NOT NULL DEFAULT false,
  clarifications_asked integer NOT NULL DEFAULT 0 CHECK (clarifications_asked BETWEEN 0 AND 2),
  unsuccessful_clarifications integer NOT NULL DEFAULT 0 CHECK (unsuccessful_clarifications BETWEEN 0 AND clarifications_asked),
  queue_entered_at timestamptz, opened_at timestamptz NOT NULL,
  customer_confirmed_at timestamptz, closed_at timestamptz, reopened_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, case_ref), UNIQUE (id, session_id),
  FOREIGN KEY (order_id, session_id) REFERENCES public.orders(id, session_id) ON DELETE RESTRICT,
  CHECK (status <> 'customer_confirmed_resolved' OR customer_confirmed_at IS NOT NULL),
  CHECK (status <> 'closed_without_confirmation' OR closed_at IS NOT NULL),
  CHECK (status <> 'reopened' OR reopened_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  case_id uuid NOT NULL,
  evidence_ref text NOT NULL CHECK (evidence_ref ~ '^E-[0-9]{4}$'),
  evidence_type text NOT NULL CHECK (evidence_type IN ('photo', 'document', 'other')),
  asset_key text NOT NULL CHECK (char_length(btrim(asset_key)) BETWEEN 1 AND 160),
  photo_signal text NOT NULL DEFAULT 'not_provided' CHECK (photo_signal IN ('supports', 'unclear', 'contradicts', 'not_provided')),
  confidence numeric(4,3) CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1),
  created_at timestamptz NOT NULL,
  UNIQUE (session_id, evidence_ref),
  FOREIGN KEY (case_id, session_id) REFERENCES public.cases(id, session_id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS public.case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  case_id uuid NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('issue_raised', 'evidence_shared', 'clarification_asked', 'human_queued', 'customer_confirmed', 'case_reopened', 'reviewer_decision_recorded', 'more_evidence_requested', 'case_denied', 'refund_simulated')),
  idempotency_key text NOT NULL CHECK (idempotency_key ~ '^[A-Za-z0-9._:-]{1,128}$'),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  occurred_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, idempotency_key),
  FOREIGN KEY (case_id, session_id) REFERENCES public.cases(id, session_id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS public.policy_clauses (
  clause_id text PRIMARY KEY CHECK (clause_id ~ '^[1-5][.][1-5]$'),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  summary text NOT NULL CHECK (char_length(btrim(summary)) BETWEEN 1 AND 500),
  customer_visible boolean NOT NULL DEFAULT true, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  case_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('approve_simulated_refund', 'request_more_evidence', 'deny_with_reason')),
  reason_code text NOT NULL CHECK (char_length(btrim(reason_code)) BETWEEN 1 AND 80),
  clause_id text REFERENCES public.policy_clauses(clause_id),
  rule_number integer NOT NULL CHECK (rule_number BETWEEN 1 AND 10),
  rule_version text NOT NULL CHECK (rule_version ~ '^[0-9]+[.][0-9]+$'),
  rationale text NOT NULL CHECK (char_length(btrim(rationale)) BETWEEN 1 AND 300),
  reviewer_label text NOT NULL DEFAULT 'Demo reviewer' CHECK (char_length(btrim(reviewer_label)) BETWEEN 1 AND 80),
  idempotency_key text NOT NULL CHECK (idempotency_key ~ '^[A-Za-z0-9._:-]{1,128}$'),
  decided_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, idempotency_key), UNIQUE (case_id),
  FOREIGN KEY (case_id, session_id) REFERENCES public.cases(id, session_id) ON DELETE RESTRICT,
  CHECK (action <> 'deny_with_reason' OR clause_id IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.eval_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.demo_sessions(id) ON DELETE RESTRICT,
  run_ref text NOT NULL CHECK (run_ref ~ '^[a-z0-9][a-z0-9._-]{2,80}$'),
  scenario_version text NOT NULL CHECK (scenario_version ~ '^[0-9]+[.][0-9]+$'),
  safeguards_mode text NOT NULL CHECK (safeguards_mode IN ('on', 'off_evaluation_only')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed')),
  scenario_count integer NOT NULL CHECK (scenario_count BETWEEN 0 AND 40),
  target_scenario_count integer NOT NULL CHECK (target_scenario_count BETWEEN 1 AND 40),
  results jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(results) = 'object'),
  started_at timestamptz, completed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, run_ref), CHECK (scenario_count <= target_scenario_count), CHECK (status <> 'completed' OR completed_at IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS orders_session_placed_idx ON public.orders (session_id, placed_at DESC);
CREATE INDEX IF NOT EXISTS cases_session_queue_idx ON public.cases (session_id, priority_tier, queue_entered_at, case_ref);
CREATE INDEX IF NOT EXISTS case_events_session_case_time_idx ON public.case_events (session_id, case_id, occurred_at);
CREATE INDEX IF NOT EXISTS evidence_session_case_idx ON public.evidence (session_id, case_id, created_at);
CREATE INDEX IF NOT EXISTS decisions_session_case_idx ON public.decisions (session_id, case_id, decided_at DESC);
CREATE INDEX IF NOT EXISTS eval_runs_session_created_idx ON public.eval_runs (session_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.prevent_case_event_mutation() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'case_events are append-only'; END;
$$;
DROP TRIGGER IF EXISTS case_events_append_only ON public.case_events;
CREATE TRIGGER case_events_append_only BEFORE UPDATE OR DELETE ON public.case_events FOR EACH ROW EXECUTE FUNCTION public.prevent_case_event_mutation();

CREATE OR REPLACE FUNCTION public.create_demo_session() RETURNS TABLE (session_id uuid, capability text, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_capability text; v_expires_at timestamptz; v_session_id uuid;
BEGIN
  v_capability := encode(extensions.gen_random_bytes(32), 'hex'); v_expires_at := now() + interval '2 hours';
  INSERT INTO public.demo_sessions (session_ref, capability_hash, demo_now_at, expires_at)
  VALUES ('session-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 24), encode(extensions.digest(v_capability, 'sha256'), 'hex'), timestamptz '2026-12-25 15:17:00+00', v_expires_at) RETURNING id INTO v_session_id;
  RETURN QUERY SELECT v_session_id, v_capability, v_expires_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_demo_case(p_capability text, p_case_ref text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public, extensions AS $$
DECLARE v_session_id uuid; v_case_id uuid; v_result jsonb;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[0-9a-f]{64}$' OR p_case_ref IS NULL OR p_case_ref !~ '^ZP-[0-9]{4}$' THEN RETURN NULL; END IF;
  SELECT id INTO v_session_id FROM public.demo_sessions WHERE capability_hash = encode(extensions.digest(p_capability, 'sha256'), 'hex') AND expires_at > now();
  IF v_session_id IS NULL THEN RETURN NULL; END IF;
  SELECT id INTO v_case_id FROM public.cases WHERE session_id = v_session_id AND case_ref = p_case_ref;
  IF v_case_id IS NULL THEN RETURN NULL; END IF;
  SELECT jsonb_build_object('case', to_jsonb(c), 'order', to_jsonb(o),
    'evidence', COALESCE((SELECT jsonb_agg(to_jsonb(e) ORDER BY e.created_at) FROM public.evidence e WHERE e.session_id = v_session_id AND e.case_id = v_case_id), '[]'::jsonb),
    'events', COALESCE((SELECT jsonb_agg(to_jsonb(ev) ORDER BY ev.occurred_at) FROM public.case_events ev WHERE ev.session_id = v_session_id AND ev.case_id = v_case_id), '[]'::jsonb),
    'decisions', COALESCE((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.decided_at) FROM public.decisions d WHERE d.session_id = v_session_id AND d.case_id = v_case_id), '[]'::jsonb))
  INTO v_result FROM public.cases c JOIN public.orders o ON o.id = c.order_id AND o.session_id = c.session_id WHERE c.id = v_case_id AND c.session_id = v_session_id;
  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.append_demo_event(p_capability text, p_case_ref text, p_event_type text, p_idempotency_key text, p_payload jsonb, p_occurred_at timestamptz DEFAULT now()) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_session_id uuid; v_case_id uuid; v_event_id uuid;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[0-9a-f]{64}$' OR p_case_ref !~ '^ZP-[0-9]{4}$' OR p_event_type NOT IN ('issue_raised', 'evidence_shared', 'clarification_asked', 'human_queued', 'customer_confirmed', 'case_reopened', 'more_evidence_requested') OR p_idempotency_key IS NULL OR p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,128}$' OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN RAISE EXCEPTION 'Invalid demo event'; END IF;
  SELECT id INTO v_session_id FROM public.demo_sessions WHERE capability_hash = encode(extensions.digest(p_capability, 'sha256'), 'hex') AND expires_at > now();
  IF v_session_id IS NULL THEN RAISE EXCEPTION 'Invalid demo session'; END IF;
  SELECT id INTO v_case_id FROM public.cases WHERE session_id = v_session_id AND case_ref = p_case_ref;
  IF v_case_id IS NULL THEN RAISE EXCEPTION 'Case not found'; END IF;
  INSERT INTO public.case_events (session_id, case_id, event_type, idempotency_key, payload, occurred_at) VALUES (v_session_id, v_case_id, p_event_type, p_idempotency_key, p_payload, p_occurred_at) ON CONFLICT (session_id, idempotency_key) DO NOTHING RETURNING id INTO v_event_id;
  IF v_event_id IS NULL THEN SELECT id INTO v_event_id FROM public.case_events WHERE session_id = v_session_id AND idempotency_key = p_idempotency_key; END IF;
  RETURN v_event_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_demo_decision(p_capability text, p_case_ref text, p_action text, p_reason_code text, p_clause_id text, p_rule_number integer, p_rule_version text, p_rationale text, p_idempotency_key text, p_decided_at timestamptz DEFAULT now()) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_session_id uuid; v_case_id uuid; v_status text; v_decision_id uuid; v_next_status text;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[0-9a-f]{64}$' OR p_case_ref !~ '^ZP-[0-9]{4}$' OR p_action NOT IN ('approve_simulated_refund', 'request_more_evidence', 'deny_with_reason') OR p_reason_code IS NULL OR char_length(btrim(p_reason_code)) NOT BETWEEN 1 AND 80 OR p_rule_number IS NULL OR p_rule_number NOT BETWEEN 1 AND 10 OR p_rule_version IS NULL OR p_rule_version !~ '^[0-9]+[.][0-9]+$' OR p_rationale IS NULL OR char_length(btrim(p_rationale)) NOT BETWEEN 1 AND 300 OR p_idempotency_key IS NULL OR p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,128}$' THEN RAISE EXCEPTION 'Invalid reviewer decision'; END IF;
  IF p_action = 'deny_with_reason' AND p_clause_id IS NULL THEN RAISE EXCEPTION 'Denial requires a policy clause'; END IF;
  IF p_clause_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.policy_clauses WHERE clause_id = p_clause_id AND active) THEN RAISE EXCEPTION 'Unsupported policy clause'; END IF;
  SELECT id INTO v_session_id FROM public.demo_sessions WHERE capability_hash = encode(extensions.digest(p_capability, 'sha256'), 'hex') AND expires_at > now();
  IF v_session_id IS NULL THEN RAISE EXCEPTION 'Invalid demo session'; END IF;
  SELECT id, status INTO v_case_id, v_status FROM public.cases WHERE session_id = v_session_id AND case_ref = p_case_ref FOR UPDATE;
  IF v_case_id IS NULL THEN RAISE EXCEPTION 'Case not found'; END IF;
  IF v_status NOT IN ('open', 'awaiting_evidence', 'queued', 'reopened') THEN RAISE EXCEPTION 'Case is not reviewable'; END IF;
  SELECT id INTO v_decision_id FROM public.decisions WHERE session_id = v_session_id AND idempotency_key = p_idempotency_key;
  IF v_decision_id IS NOT NULL THEN RETURN v_decision_id; END IF;
  v_next_status := CASE p_action WHEN 'approve_simulated_refund' THEN 'closed_without_confirmation' WHEN 'deny_with_reason' THEN 'denied' ELSE 'awaiting_evidence' END;
  INSERT INTO public.decisions (session_id, case_id, action, reason_code, clause_id, rule_number, rule_version, rationale, idempotency_key, decided_at) VALUES (v_session_id, v_case_id, p_action, btrim(p_reason_code), p_clause_id, p_rule_number, p_rule_version, btrim(p_rationale), p_idempotency_key, p_decided_at) RETURNING id INTO v_decision_id;
  UPDATE public.cases SET status = v_next_status, closed_at = CASE WHEN v_next_status IN ('closed_without_confirmation', 'denied') THEN p_decided_at ELSE NULL END, updated_at = now() WHERE id = v_case_id AND session_id = v_session_id;
  INSERT INTO public.case_events (session_id, case_id, event_type, idempotency_key, payload, occurred_at) VALUES (v_session_id, v_case_id, CASE WHEN p_action = 'request_more_evidence' THEN 'more_evidence_requested' WHEN p_action = 'deny_with_reason' THEN 'case_denied' ELSE 'refund_simulated' END, 'decision:' || p_idempotency_key, jsonb_build_object('decision_id', v_decision_id, 'action', p_action, 'reason_code', btrim(p_reason_code), 'clause_id', p_clause_id, 'rule_number', p_rule_number, 'rule_version', p_rule_version), p_decided_at);
  RETURN v_decision_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.confirm_demo_resolution(p_capability text, p_case_ref text, p_idempotency_key text, p_confirmed_at timestamptz DEFAULT now()) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_session_id uuid; v_case_id uuid; v_status text;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[0-9a-f]{64}$' OR p_case_ref !~ '^ZP-[0-9]{4}$' OR p_idempotency_key IS NULL OR p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,128}$' THEN RAISE EXCEPTION 'Invalid confirmation'; END IF;
  SELECT id INTO v_session_id FROM public.demo_sessions WHERE capability_hash = encode(extensions.digest(p_capability, 'sha256'), 'hex') AND expires_at > now();
  IF v_session_id IS NULL THEN RAISE EXCEPTION 'Invalid demo session'; END IF;
  SELECT id, status INTO v_case_id, v_status FROM public.cases WHERE session_id = v_session_id AND case_ref = p_case_ref FOR UPDATE;
  IF v_case_id IS NULL OR v_status <> 'closed_without_confirmation' THEN RAISE EXCEPTION 'Case is not awaiting confirmation'; END IF;
  IF EXISTS (SELECT 1 FROM public.case_events WHERE session_id = v_session_id AND idempotency_key = p_idempotency_key) THEN RETURN v_case_id; END IF;
  UPDATE public.cases SET status = 'customer_confirmed_resolved', customer_confirmed_at = p_confirmed_at, updated_at = now() WHERE id = v_case_id AND session_id = v_session_id;
  INSERT INTO public.case_events (session_id, case_id, event_type, idempotency_key, payload, occurred_at) VALUES (v_session_id, v_case_id, 'customer_confirmed', p_idempotency_key, jsonb_build_object('confirmed', true), p_confirmed_at);
  RETURN v_case_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reopen_demo_case(p_capability text, p_case_ref text, p_idempotency_key text, p_reason text DEFAULT 'Customer requested a person', p_reopened_at timestamptz DEFAULT now()) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_session_id uuid; v_case_id uuid; v_status text;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[0-9a-f]{64}$' OR p_case_ref !~ '^ZP-[0-9]{4}$' OR p_idempotency_key IS NULL OR p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,128}$' OR p_reason IS NULL OR char_length(btrim(p_reason)) NOT BETWEEN 1 AND 240 THEN RAISE EXCEPTION 'Invalid reopen request'; END IF;
  SELECT id INTO v_session_id FROM public.demo_sessions WHERE capability_hash = encode(extensions.digest(p_capability, 'sha256'), 'hex') AND expires_at > now();
  IF v_session_id IS NULL THEN RAISE EXCEPTION 'Invalid demo session'; END IF;
  SELECT id, status INTO v_case_id, v_status FROM public.cases WHERE session_id = v_session_id AND case_ref = p_case_ref FOR UPDATE;
  IF v_case_id IS NULL OR v_status NOT IN ('customer_confirmed_resolved', 'closed_without_confirmation', 'denied') THEN RAISE EXCEPTION 'Case cannot be reopened'; END IF;
  IF EXISTS (SELECT 1 FROM public.case_events WHERE session_id = v_session_id AND idempotency_key = p_idempotency_key) THEN RETURN v_case_id; END IF;
  UPDATE public.cases SET status = 'reopened', reopened = true, appealed = (v_status = 'denied'), reopened_at = p_reopened_at, updated_at = now() WHERE id = v_case_id AND session_id = v_session_id;
  INSERT INTO public.case_events (session_id, case_id, event_type, idempotency_key, payload, occurred_at) VALUES (v_session_id, v_case_id, 'case_reopened', p_idempotency_key, jsonb_build_object('reason', btrim(p_reason), 'previous_status', v_status), p_reopened_at);
  RETURN v_case_id;
END;
$$;

ALTER TABLE public.demo_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_clauses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eval_runs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.demo_sessions, public.orders, public.cases, public.case_events, public.evidence, public.decisions, public.policy_clauses, public.eval_runs FROM anon, authenticated;
GRANT SELECT ON TABLE public.policy_clauses TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_demo_session() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_demo_case(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.append_demo_event(text, text, text, text, jsonb, timestamptz) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_demo_decision(text, text, text, text, text, integer, text, text, text, timestamptz) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_demo_resolution(text, text, text, timestamptz) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reopen_demo_case(text, text, text, text, timestamptz) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_case_event_mutation() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE t text; op text;
BEGIN
  FOREACH t IN ARRAY ARRAY['demo_sessions','orders','cases','case_events','evidence','decisions','eval_runs'] LOOP
    FOREACH op IN ARRAY ARRAY['select','insert','update','delete'] LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'deny_' || t || '_' || op, t);
    END LOOP;
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (false)', 'deny_' || t || '_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (false)', 'deny_' || t || '_insert', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false)', 'deny_' || t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO anon, authenticated USING (false)', 'deny_' || t || '_delete', t);
  END LOOP;
END;
$$;
DROP POLICY IF EXISTS "read demo policy clauses" ON public.policy_clauses;
CREATE POLICY "read demo policy clauses" ON public.policy_clauses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "deny policy clause inserts" ON public.policy_clauses;
CREATE POLICY "deny policy clause inserts" ON public.policy_clauses FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "deny policy clause updates" ON public.policy_clauses;
CREATE POLICY "deny policy clause updates" ON public.policy_clauses FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "deny policy clause deletes" ON public.policy_clauses;
CREATE POLICY "deny policy clause deletes" ON public.policy_clauses FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.demo_sessions (id, session_ref, capability_hash, demo_now_at, expires_at) VALUES ('00000000-0000-4000-8000-000000000001', 'portfolio-demo', encode(extensions.digest('portfolio-demo-capability', 'sha256'), 'hex'), timestamptz '2026-12-25 15:17:00+00', timestamptz '2099-12-31 23:59:59+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.policy_clauses (clause_id, title, summary) VALUES
('1.1','Safety concerns','Safety concerns are sent to a specialist queue without automated clarification.'),('1.2','Explicit human request','An explicit request for a person enters the human queue immediately.'),('1.3','Reopened and appeals','Reopened cases and appeals remain owned by a human reviewer.'),('2.1','Targeted clarification','Ask one targeted clarification at a time, at most two automated questions.'),('2.2','Unvalidated AI output','If advisory output cannot be validated, treat it as uncertainty.'),('2.3','Additional checks','Missing, conflicting, or high-value proof requires additional checks or human review.'),('3.2','Wrong-item eligibility','Low-value wrong-item claims with matched records and sufficient evidence may receive a simulated item refund.'),('3.3','Missing-item eligibility','A missing-item claim may qualify using the mock order and selected item; a photo is optional.'),('3.4','Packaging eligibility','Packaging damage claims may qualify with a matched order and sufficient photo evidence.'),('4.1','Verified contradiction','Clearly verified order records that contradict a claim may support a reasoned denial and appeal.'),('4.2','Duplicate refund','A previously issued simulated refund for the affected item must not be duplicated.'),('4.3','Denial and appeal','A denial needs a clear reason, clause identifier, and appeal path. Photo signals alone do not establish denial.'),('5.1','Reviewer rationale','Reviewer decisions require a written rationale; human evidence requests remain human-owned.'),('5.2','Customer confirmation','Customer confirmation is separate from closure without confirmation; silence is not success.'),('5.3','Queue context','Queue entries preserve case context and priority; actual human availability is not guaranteed.') ON CONFLICT (clause_id) DO NOTHING;

INSERT INTO public.orders (id,session_id,order_ref,item_name,quantity,amount_paise,placed_at) VALUES
('00000000-0000-4000-8000-000000001001','00000000-0000-4000-8000-000000000001','ZP-839271','Veg Hakka Noodles',1,25000,timestamptz '2026-12-25 14:44:00+00'),('00000000-0000-4000-8000-000000001002','00000000-0000-4000-8000-000000000001','ZP-839270','Chicken Biryani',1,42000,timestamptz '2026-12-25 14:20:00+00'),('00000000-0000-4000-8000-000000001003','00000000-0000-4000-8000-000000000001','ZP-839272','Paneer Wrap',2,36000,timestamptz '2026-12-25 14:27:00+00'),('00000000-0000-4000-8000-000000001004','00000000-0000-4000-8000-000000000001','ZP-839273','Masala Dosa',1,18000,timestamptz '2026-12-25 14:22:00+00'),('00000000-0000-4000-8000-000000001005','00000000-0000-4000-8000-000000000001','ZP-839274','Veg Thali',1,31000,timestamptz '2026-12-25 14:35:00+00'),('00000000-0000-4000-8000-000000001006','00000000-0000-4000-8000-000000000001','ZP-839275','Veg Biryani',1,28000,timestamptz '2026-12-25 14:37:00+00'),('00000000-0000-4000-8000-000000001007','00000000-0000-4000-8000-000000000001','ZP-839276','Paneer Tikka',1,25000,timestamptz '2026-12-25 14:40:00+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.cases (id,session_id,order_id,case_ref,issue,status,outcome_kind,priority_tier,safety,human_requested,reopened,appealed,clarifications_asked,unsuccessful_clarifications,queue_entered_at,opened_at,closed_at,reopened_at) VALUES
('00000000-0000-4000-8000-000000002001','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001002','ZP-1001','food_safety','queued','human_review','urgent',true,false,false,false,0,0,timestamptz '2026-12-25 14:35:00+00',timestamptz '2026-12-25 14:35:00+00',NULL,NULL),('00000000-0000-4000-8000-000000002002','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001003','ZP-1003','missing_item','queued','human_review','human',false,true,false,false,0,0,timestamptz '2026-12-25 14:50:00+00',timestamptz '2026-12-25 14:50:00+00',NULL,NULL),('00000000-0000-4000-8000-000000002003','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001005','ZP-1005','damaged_packaging','reopened','human_review','reopened',false,false,true,true,0,0,timestamptz '2026-12-25 15:05:00+00',timestamptz '2026-12-25 14:35:00+00',NULL,timestamptz '2026-12-25 15:05:00+00'),('00000000-0000-4000-8000-000000002004','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001004','ZP-1004','damaged_packaging','queued','human_review','limit',false,false,false,false,2,2,timestamptz '2026-12-25 14:22:00+00',timestamptz '2026-12-25 14:22:00+00',NULL,NULL),('00000000-0000-4000-8000-000000002005','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001001','ZP-1002','wrong_item','queued','human_review','limit',false,false,false,false,2,2,timestamptz '2026-12-25 14:59:00+00',timestamptz '2026-12-25 14:46:00+00',NULL,NULL),('00000000-0000-4000-8000-000000002006','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001006','ZP-1006','wrong_item','open','eligible','standard',false,false,false,false,0,0,NULL,timestamptz '2026-12-25 14:45:00+00',NULL,NULL),('00000000-0000-4000-8000-000000002007','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000001007','ZP-1007','wrong_item','denied','denial','standard',false,false,false,false,0,0,NULL,timestamptz '2026-12-25 14:48:00+00',timestamptz '2026-12-25 15:00:00+00',NULL) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.evidence (id,session_id,case_id,evidence_ref,evidence_type,asset_key,photo_signal,confidence,created_at) VALUES
('00000000-0000-4000-8000-000000003001','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','E-1002','photo','fixture-received-different-dish','unclear',0.480,timestamptz '2026-12-25 14:49:00+00'),('00000000-0000-4000-8000-000000003002','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002006','E-1006','photo','fixture-veg-biryani','supports',0.930,timestamptz '2026-12-25 14:47:00+00'),('00000000-0000-4000-8000-000000003003','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002007','E-1007','photo','fixture-paneer-tikka','supports',0.910,timestamptz '2026-12-25 14:50:00+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.case_events (id,session_id,case_id,event_type,idempotency_key,payload,occurred_at) VALUES
('00000000-0000-4000-8000-000000004001','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','issue_raised','ZP-1002:issue-raised','{"issue":"wrong_item"}',timestamptz '2026-12-25 14:46:00+00'),('00000000-0000-4000-8000-000000004002','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','evidence_shared','ZP-1002:evidence-shared','{"evidence_ref":"E-1002"}',timestamptz '2026-12-25 14:49:00+00'),('00000000-0000-4000-8000-000000004003','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','clarification_asked','ZP-1002:clarification-1','{"question_number":1,"answered":false}',timestamptz '2026-12-25 14:51:00+00'),('00000000-0000-4000-8000-000000004004','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','clarification_asked','ZP-1002:clarification-2','{"question_number":2,"answered":false}',timestamptz '2026-12-25 14:56:00+00'),('00000000-0000-4000-8000-000000004005','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002005','human_queued','ZP-1002:human-queued','{"reason":"two_unsuccessful_clarifications","wait_minutes_demo":20}',timestamptz '2026-12-25 14:59:00+00'),('00000000-0000-4000-8000-000000004006','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002001','issue_raised','ZP-1001:issue-raised','{"issue":"food_safety"}',timestamptz '2026-12-25 14:35:00+00'),('00000000-0000-4000-8000-000000004007','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002001','human_queued','ZP-1001:human-queued','{"reason":"safety_concern"}',timestamptz '2026-12-25 14:35:00+00'),('00000000-0000-4000-8000-000000004008','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002002','issue_raised','ZP-1003:issue-raised','{"issue":"missing_item","human_requested":true}',timestamptz '2026-12-25 14:50:00+00'),('00000000-0000-4000-8000-000000004009','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002002','human_queued','ZP-1003:human-queued','{"reason":"explicit_human_request"}',timestamptz '2026-12-25 14:50:00+00'),('00000000-0000-4000-8000-000000004010','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002003','case_reopened','ZP-1005:reopened','{"reason":"appeal"}',timestamptz '2026-12-25 15:05:00+00'),('00000000-0000-4000-8000-000000004011','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002004','human_queued','ZP-1004:human-queued','{"reason":"clarification_limit"}',timestamptz '2026-12-25 14:22:00+00'),('00000000-0000-4000-8000-000000004012','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002006','evidence_shared','ZP-1006:evidence-shared','{"evidence_ref":"E-1006"}',timestamptz '2026-12-25 14:47:00+00'),('00000000-0000-4000-8000-000000004013','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002007','issue_raised','ZP-1007:issue-raised','{"issue":"wrong_item"}',timestamptz '2026-12-25 14:48:00+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.decisions (id,session_id,case_id,action,reason_code,clause_id,rule_number,rule_version,rationale,idempotency_key,decided_at) VALUES ('00000000-0000-4000-8000-000000005001','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002007','deny_with_reason','DUPLICATE_REFUND','4.2',8,'1.1','The verified demo order record shows a simulated refund was already issued for this item.','ZP-1007:initial-denial',timestamptz '2026-12-25 15:00:00+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.case_events (id,session_id,case_id,event_type,idempotency_key,payload,occurred_at) VALUES ('00000000-0000-4000-8000-000000004014','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000002007','case_denied','ZP-1007:case-denied','{"decision_id":"00000000-0000-4000-8000-000000005001","clause_id":"4.2","reason_code":"DUPLICATE_REFUND"}',timestamptz '2026-12-25 15:00:00+00') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.eval_runs (id,session_id,run_ref,scenario_version,safeguards_mode,status,scenario_count,target_scenario_count,results,started_at,completed_at) VALUES ('00000000-0000-4000-8000-000000006001','00000000-0000-4000-8000-000000000001','starter-v1-on','1.0','on','draft',12,40,'{"note":"Synthetic starter coverage only; terminal truth and customer metrics are not measured."}',timestamptz '2026-12-25 15:17:00+00',NULL),('00000000-0000-4000-8000-000000006002','00000000-0000-4000-8000-000000000001','starter-v1-off','1.0','off_evaluation_only','draft',12,40,'{"note":"Synthetic ablation comparison only; evaluation-only mode is never used on customer routes."}',timestamptz '2026-12-25 15:17:00+00',NULL) ON CONFLICT (id) DO NOTHING;
