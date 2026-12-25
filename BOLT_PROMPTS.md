# Zomato — Resolution & Trust Layer | Bolt build pack
Independent portfolio concept by Chirag Patel. Not affiliated with Zomato. Simulated data. Budget: ₹0. Do not build production or connect to Zomato.

## 1. Repository structure

```
src/
  engine/decide.ts                   # supplied, pure deterministic engine + shared effects
  engine/rules.v1_1.json             # supplied, ordered config
  engine/decide.test.ts              # supplied, Vitest rule and ablation tests
  eval/scenarios.v1.json             # supplied 12 scenario fixtures; target 40
  eval/run.ts                        # supplied evaluation runner
  styles/tokens.css                   # Prompt 1 creates once
  components/                        # reusable UI, footer, evidence, timeline, queue
  pages/                             # /, /customer/*, /reviewer/*, /eval
  services/                          # AI contract, case/event persistence, state transitions
scripts/eval.ts                      # supplied command-line evaluation
supabase/migrations/                 # Prompt 2
supabase/functions/                  # Prompt 7
package.json, tsconfig.json          # supplied starter; merge into Vite app, do not overwrite
README.md
```

## 2. Engine code and tests
The full code is provided in the downloadable starter ZIP and reproduced in the companion complete Markdown build pack. Import the engine BEFORE Prompt 1; do not let Bolt rewrite it. Use Node 22.18+ (Node 24 recommended); `npm install`, `npm test`, `npm run typecheck`, `npm run eval`. CLI writes JSON to stdout; save with `npm run eval --silent > eval-results.json`. When merging into Vite, retain scripts and add its build scripts, not a second package.json.

Engine contract:
- `decide(state, { safeguards: 'on' })` is the sole automatic outcome selector. UI must not infer outcomes. `decisionEffects()` is shared presentation/context logic. No network, UI imports, model access or state mutation.
- `policyStatus`, `orderVerified`, `verifiedRecord`, and `requiredEvidenceVerified` derive from server-validated mock records and deterministic demo policy, not AI confidence. A photo signal is advisory; it never proves fraud or denial. Store rupees in integer paise; validate issue enums, booleans, integer counts and consistent records at boundary. Wrong item requires photo plus matched order; packaging requires photo; missing item uses item picker and order record, no mandatory photo. Eligible proof is a demo policy sufficiency criterion, not proof of real delivery.
- Increment clarification count only when a new question is issued; record unsuccessful count only after the answer fails to resolve it. One question at a time. If the second answer remains unclear, re-evaluate. No third question in on mode.
- `off` is accepted only with `evaluationOnly: true`, never in customer/reviewer live simulation. Exactly four ablated safeguards: clarification cap; combined safety/human-request bypass; customer-facing denial rationale and clause; structured handoff packet. Appeal remains available and audit reason stays internal. Queue still gets case ID; use identical policy, evidence, thresholds, responses, ordering, and review behavior. Reopen/appeal routing remains active.
- The runner measures *initial* expected rule/action vs actual; terminal outcome and clarification count are separate. If an unclear script reaches the common replay cap, flag incomplete loop, not resolution or a completed denial. No measured customer outcome is inferred from synthetic routing. Not-applicable booleans are null, not failures.
- The 12 fixtures are starter coverage (24 paired runs), not the finished 40-case study. Expand using the same JSON format with frozen expected outcomes reviewed before each run. Do not label 12 as 40.

## 3. Sequential Bolt prompts
Before pasting: create a new Bolt project or import the starter repo; include the 9 original design reference PNGs. The latest corrections below override the visual reference. If you use the ZIP, extract it first; import the repo or copy the files using Code view. Execute ONE prompt, verify its checklist, commit, then paste the next. All prompts deliberately begin with the same instruction.

### 01 — Setup, design tokens and shell
```text
Do not modify src/engine/ or the design tokens
Initialize a React + Vite + TypeScript app (merge existing package scripts; do not replace supplied engine, eval, or tests). Create src/styles/tokens.css only if missing; from then on treat it as locked. Use Inter/system sans, 8px spacing, 12–16px radius, 1px borders, background #F4F5F7, white cards, text #111827, muted #6B7280, primary #C8263F, success #E8F5EE/#166B4A, amber #FEF3C7/#92400E, disclaimer #FCE8EC. Ensure contrast.
Use the supplied reference PNGs for the original concept design (not an exact copy of the official Zomato app). Customer width 390 centered, desktop reviewer full-width, responsive on narrow screens. Shared header with fixed logo placeholder, title, EN | हि visual-only; shared footer visible on every view: “Independent concept. Not affiliated with Zomato. Simulated data.” Minimum customer body 14px.
Create role entry demo links to customer and reviewer; reserve /eval. No login, real payments, additional issue types, or partner checks. Use accessible buttons, visible focus, status text, no dead links; links to unfinished views marked unavailable.
Done when
- [ ] npm run build and existing engine tests pass.
- [ ] 390px customer shell and reviewer shell render without horizontal clipping.
- [ ] Header and readable disclaimer appear on all scaffolded routes.
- [ ] Existing engine files are unchanged and tokens exist once.
```

### 02 — Supabase data and seeds
```text
Do not modify src/engine/ or the design tokens
Create SQL migrations and documented seed data for orders, cases, case_events, evidence, decisions, policy_clauses, eval_runs. Use integer paise, UTC timestamps displayed IST, foreign keys, case/session ids, statuses, event type + payload, decision rule/version and required human rationale. Events append-only with unique idempotency keys; atomic state+decision+event writes; use transaction/RPC or server function. Keep customer-confirmed resolved, closed without confirmation, reopened separate. Never infer resolution from silence.
Seed fixed simulated date and demo clock 20:47 IST: ZP-1002 order ZP-839271 Veg Hakka Noodles ₹250 qty1 wrong item placed 20:14; events 20:16 issue, 20:19 evidence, 20:21 clarification1, 20:26 clarification2, 20:29 human queued. Other cases: ZP-1001 safety 42m, ZP-1003 missing human request 27m, ZP-1005 packaging reopened 12m, ZP-1004 packaging limit reached 55m, ZP-1006 eligible wrong item Veg Biryani ₹280, ZP-1007 prior refund denial Paneer Tikka ₹250. Use separate mock orders and evidence. Add 15 original demo clauses from README; 3.2/3.3/3.4/4.1/4.2 match engine.
No real login or personal data. Default public mode uses isolated local synthetic state; optional server persistence uses opaque per-session capability, strict validation and scoped server access. RLS on all tables; no anonymous writes/shared mutable rows or service-role key in browser. Don't provision paid services.
Done when
- [ ] SQL constraints reject invalid amounts and cross-session writes.
- [ ] Seeded timeline and IDs match exactly.
- [ ] Local demo works without Supabase keys.
- [ ] Events and decisions retain rule version, ids, timestamps and rationale.
```

### 03 — Customer screens 1–3
```text
Do not modify src/engine/ or the design tokens
Build mobile Report issue, Share evidence, and Eligible resolution views using supplied UI references and existing shared shell. Food safety highlighted first, then wrong item, missing item, packaging/damaged. Report case ZP-1002 wrong item; show exact mock order data; evidence photo of different dish, use same asset in reviewer. Only supplied or synthetic sample images; no real customer photos. Use clear upload/choose sample evidence, confirmation, targeted clarification and count. Never ask more than two automated clarification questions. UI calls shared decide() and displays result; apply state/event transitions once per interaction, no separate decision logic in components.
Safety and human request are explicit control flags independent of AI. Every customer screen has persistent Talk to a person (except resolution with equivalent No option). Route safety/human immediately to queue, no bot questions. Eligible ZP-1006 is a separate story: Veg Biryani ₹280 simulated refund, reason and clause 3.2, ETA 2–3 days marked demo assumption; ask Was your problem solved? Give Yes and No, talk to a person equal visual weight. Yes logs customer-confirmed resolved; No reopens and goes to human. Never display rule numbers or alternative-outcome wording to customer.
Done when
- [ ] Three screens match the design system and persistent footer.
- [ ] ZP-1002 and ZP-1006 have separate consistent orders/cases.
- [ ] Safety or human request bypasses the evidence bot.
- [ ] Yes and No record distinct states; no third bot question.
```

### 04 — Customer screens 4–7
```text
Do not modify src/engine/ or the design tokens
Build Decision not approved, Human review queued, Safety concern, and Missing item evidence views. ZP-1007: Paneer Tikka ₹250 prior simulated refund verified against authoritative mock order/refund record; plain denial reason, what checked, demo clause 4.2, Appeal this decision, a person reviews every appeal. Appeal routes directly to human; log it; no bot. Never let AI photo contradiction alone cause denial.
ZP-1002 queue view: review requested after 2 questions; timeline 20:16, 20:19, 20:21, 20:26, 20:29 IST; reviewer receives existing context; estimate about 20 minutes (demo assumption), not a guaranteed connection. Notify me is a simulated local acknowledgement only, no actual notification. Safety ZP-1001: priority specialist request, no questions, availability not guaranteed; note “In India, call 112 for emergency help”; simulation cannot contact emergency services. Missing item ZP-1003: item picker from order, quantity, value; photo optional; no upload requirement. Explicit request bypasses AI.
Do not show Rule N or alternative-outcome copy on customer routes; include persistent Talk to a person and disclaimer.
Done when
- [ ] 4 screens render responsively with appropriate case IDs.
- [ ] Appeal and reopened case route to person without bot.
- [ ] Safety has zero automated turns and emergency note.
- [ ] Missing item can continue without a photo.
- [ ] Queue ETA is marked demo and no real notification sent.
```

### 05 — Reviewer queue and detail
```text
Do not modify src/engine/ or the design tokens
Build original desktop reviewer queue and case detail using supplied design. Sort by priority tier (safety, explicit human, reopened/appeal, rest), then waiting duration descending, then stable case ID. Default clock 20:47 IST; derive wait from queue entry timestamp. Show ZP-1001 42m safety urgent, ZP-1003 27m human request, ZP-1005 12m reopened, ZP-1004 55m limit reached with Waiting too long amber badge, then ZP-1002 18m limit reached. Keep aging threshold configurable (45m demo); do not secretly override tier order. Selected ZP-1002, exact order/received photo, Unclear (advisory), clarifications 2/2, Rule 4 and v1.1, AI summary verify against evidence, suggested action advisory, five event timestamps. Show context packet produced by shared decisionEffects; not fabricated text. Other selected cases load their own real synthetic seed records.
Reviewer decisions none preselected: Approve simulated refund, Request more evidence, Deny with reason. Required 1–300 non-whitespace character rationale, counter, Record decision disabled until valid choice and rationale (denial also requires clause). No other features or late delivery. Button fully inside card.
Done when
- [ ] Exact sorted queue, ZP-1004 before ZP-1002, amber badge.
- [ ] ZP-1002 timeline, wait, context and photo match customer.
- [ ] Selection updates details without mixing case histories.
- [ ] Empty or whitespace rationale blocks Record decision.
```

### 06 — Denial variant and reviewer recording
```text
Do not modify src/engine/ or the design tokens
Extend reviewer decision card, not a duplicate console. Deny with reason selected reveals allowed demo policy clause dropdown and exact customer-visible reason preview + appeal note. Require reviewer-selected clause and substantive rationale within 300 chars, grounded in mock records; no denial based only on AI photo signal, low confidence or timeout. Reject invalid/unsupported grounds server-side. The other options also require rationale. Approve records a simulated refund for verified amount only; no money moves. Request more evidence is a human-authored request, not a return to the bot. Deny records reason, clause, appeal and explicit reviewer rationale. Record exactly one decision and append event with rule version; persist atomically; prevent duplicate refund/record on retries. Human decision is a separate audited transition, not an AI override. Re-evaluate deterministic routing before other automatic transitions; do not rewrite engine.
Keep separate closure states: customer confirmed, closed without confirmation (only a distinct status), reopened. Seven days silence is not success. Customer-facing updated decision shown for same case. Ensure confirmation on human-approved refund and appeal on human denial.
Done when
- [ ] Denial requires clause, evidence-supported reason, and rationale.
- [ ] Record button sits fully inside card and handles double click safely.
- [ ] Decision/event persisted once and customer view reflects it.
- [ ] Review requests stay human-owned; reopen/appeal never returns to bot.
```

### 07 — Server-side advisory AI
```text
Do not modify src/engine/ or the design tokens
Implement three narrow server-side advisory functions (Supabase Edge Function or equivalent): complaint extraction EN/HI/Hinglish -> issue type, item, safety and human-request flags; photo vs mock order -> supports/unclear/contradicts + confidence 0–1; draft plain-language explanation for provided deterministic clause and outcome. Use one provider (Gemini or Groq, configurable model id). No API keys in client, logs or committed files. Validate inputs/outputs with strict schemas, unknown keys rejected; finite bounded confidence; timeouts and invalid/low-confidence -> typed unclear + AI failure; rule 5. Validate clause and outcome match engine; reject new clauses and unsupported claims; fallback to deterministic explanation. Do not allow AI to choose policy, refund amount, denial, or priorities. Trusted manual controls override extracted flag guesses, and a positive safety flag cannot be cleared by AI. Ask human for uncertainty.
Use only fixture photos in live advisory testing; handle missing-item photo as not_needed. Live provider calls disabled in public demo by default; owner-operated local/server environment only, bounded retries/quotas and no billable upgrades. Server validates session and allowed fixture inputs; do not expose an unlimited anonymous inference proxy. Never send real customer data.
Done when
- [ ] Three endpoints have strict validated contracts and secrets server-side.
- [ ] Timeout/invalid/low confidence returns unclear, never denial.
- [ ] Wrong AI clause or outcome falls back to engine wording.
- [ ] Public demo cannot call live provider; no key in frontend.
```

### 08 — Recorded fallback
```text
Do not modify src/engine/ or the design tokens
Implement visible “Demo mode: recorded AI outputs” switch and label when active. Default true for public portfolio. Recorded outputs use the exact same schemas as live provider, same state transitions and engine, deterministic fixtures for wrong item (ZP-1002 unclear after two questions), eligible wrong item ZP-1006, prior refund ZP-1007, missing item, packaging and safety. Mark AI output as recorded, not generated. No silent substitution: if owner live mode fails, show clear advisory-unavailable message, allow explicit switch to recorded outputs for known scenario, otherwise use rule 5. Do not change policy results by provider selection. A safety/human request must not wait for AI, and a reopened/appealed case never invokes bot. Public mode cannot enable unprotected live API; provide read-only explanation of availability.
Done when
- [ ] Entire demo works offline without API keys.
- [ ] Recorded label persists on each applicable screen.
- [ ] Failure path follows rule 5, not guessed approvals or denials.
- [ ] Live switching disabled publicly unless a safe authorized gateway exists.
```

### 09 — Evaluation runner and metrics
```text
Do not modify src/engine/ or the design tokens
Wire existing src/eval/run.ts and scripts/eval.ts into /eval and npm run eval. Use existing 12 fixture seeds and explicitly present “12 of 40 scenarios drafted”; allow extending JSON to 40 manually reviewed scenarios. Run identical scripts with safeguards on and off (isolated, synthetic only; never customer route). No live AI calls in evaluation. Set same inputs across modes; compare expected initial rule/action, actual, match, bot question count, loop >2, denial reason+appeal, handoff full context, reopen reached human, terminal action, replay cap. Null = not applicable. Persist run metadata and event-level simulated outcomes, rule version, scenario version and timestamps in eval_runs/case_events; no synthetic case writes into normal queue.
Metrics tab has Safeguards off/on columns for confirmed resolution, closed without confirmation, reopen, human escalation, average queue wait, reviewer workload, incorrect auto-approvals/denials, cases >2 turns. Initially all “Not yet measured”. Populate only from recorded event-based denominators and frozen expected terminal labels; missing customer confirmations, wait durations, reviewer actions or ground truth remain “Not yet measured”. No inflated projections, no Zomato claims. Label partial/synthetic run and sample size. Export JSON results and rerun npm test.
Done when
- [ ] /eval and CLI use same runner and show both modes.
- [ ] 12 starter scenarios = 24 paired rows, never claim 40.
- [ ] Initial/terminal distinction and not-applicable flags visible.
- [ ] No unmeasured metric gets numeric placeholder or inferred success.
```

### 10 — QA, polish, version and deployment
```text
Do not modify src/engine/ or the design tokens
Polish existing screens without redesign. Test all seven customer and three reviewer states, 390px mobile and desktop, keyboard/focus/contrast, every clickable control; footer on all routes, case consistency, no Rule N on customer, no alternative-outcome wording, no additional features. Run npm test, npm run typecheck and npm run build; run npm run eval only as a labeled starter smoke test. Verify direct refresh /reviewer and /eval with SPA rewrites. Inspect git diff, lock engine and tokens, check no secrets or real user data, no payment calls, no real login. README documents demo policy, assumptions, 12/40 status, four ablation changes only, local recorded default and server secret setup. Include explicit note no Zomato affiliation and no real refunds.
Prepare GitHub export (user connects), Vercel Hobby Vite build npm run build and dist output; create vercel.json SPA rewrite, ensure static assets remain served. Do not provision paid resources or publish without user approval. Do not promise LinkedIn warning removal.
Done when
- [ ] All tests, typecheck and build pass or exact blockers reported.
- [ ] Main customer, reviewer, eval journeys work with no provider key.
- [ ] No leaked secrets; demo data/assumptions are clearly labeled.
- [ ] GitHub export and free-host steps documented, deployment waits approval.
```

## 4. Credits and deployment
- Use a single scoped prompt per stage. Test the checklist manually; if something breaks, paste only the failing step, error and relevant file. Avoid whole-project rewrites. Commit before next stage. Do not add paid integrations or buy credits.
- Bolt supports GitHub connection and import. Connect your GitHub account and export/sync the project to a private repo if desired; verify commit and exact engine files before exiting Bolt. If Bolt credits stop, clone the repository into VS Code, run npm install, npm run dev, npm test, and continue locally. No second paid AI builder is required. See https://support.bolt.new/get-started/intro-bolt and https://support.bolt.new/release-notes.
- For this independent non-commercial portfolio, Vercel Hobby is a reasonable free hosting option within quotas. Import GitHub repo, choose Vite, build `npm run build`, output `dist`. Use `vercel.json` with `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}` for SPA history routing; verify direct URL refresh and static assets after deploy. Keep only public Supabase URL/publishable key in Vite if needed; provider/server secrets in Supabase functions. Default public site is recorded/local data, optional server persistence gated. Review actual limits and do not upgrade. See https://vercel.com/docs/frameworks/frontend/vite and https://vercel.com/docs/plans/hobby. No guarantee that LinkedIn will remove suspicious-link warnings.
- Safety emergency note is sourced from the official India helpline directory: https://www.india.gov.in/directory/helpline (112 integrated emergency services). Demo does not connect any services.

## 5. Assumptions requiring review
1. ₹500 and above = high-value band, inclusive; ₹500 threshold, confidence 0.70, 45-minute aging and 20-minute wait are demo config assumptions, not Zomato policy or operations. ETA 2–3 days is also a demo assumption. Clarification time not counted as conversational messages; count new bot questions only.
2. ZP-1007 previous refund is a verified order/refund-record contradiction under Rule 8; use distinct demo clause 4.2 (4.1 = a verified order contradiction). This clarifies the older Figma denial placeholder. No claim of fraud.
3. Queue sorted by tier then longest waiting; amber aging warning is informational, no hidden promotion. With the revised case order ZP-1004 precedes ZP-1002. Demo clock frozen at 20:47 IST.
4. No real login: shared public demo defaults to isolated browser-local simulated state rather than insecure anonymous cross-user database writes. Optional Supabase persistent mode needs a securely scoped capability; do not expose real credentials or real data. Provider calls local/authorized; user approves any exposure.
5. The 40-scenario target remains incomplete until 28 more scenarios are reviewed. Synthetic test results cannot establish live satisfaction, costs, actual queue SLA, business impact or fraud accuracy. No outcomes fabricated.
6. Original screenshot-based design is a concept, not an official app clone. Logo placeholder stays consistent. Safety concern has no automated questions; emergency note never promises human availability.
7. No real deployment, IDs provisioned or account changes in this pack. Approve build scope before final deployment.
