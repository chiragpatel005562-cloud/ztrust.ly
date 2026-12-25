# Project memory

## Product intent & audience

- Independent customer-support concept (portfolio piece): simulated complaint/support experience for food-delivery domain; explicitly not affiliated with Zomato; uses simulated data only.
- Two primary audiences: end customers (mobile support flow) and support reviewers (desktop decision console).
- Third section, Evaluation, is reserved for later implementation (runner exists but UI is a placeholder).
- Out of scope for now: AI integration, Supabase, real authentication, payments, refund processing.

## Brand personality & voice

- Editorial, neutral, professional support tone; red as energetic action accent rather than playful branding.
- Disclaimer copy reinforces transparency and independence on every screen: "Independent concept. Not affiliated with Zomato. Simulated data."

## Visual design & UX direction

- Inter typeface, 8px spacing system.
- Primary red `#C8263F`; page background `#F4F5F7`; white cards with rounded corners; green used for resolution/success states.
- Shared app shell: logo placeholder, language selector, navigation (Customer Support / Reviewer Console / Evaluation), footer disclaimer visible on every screen.
- Customer interface is a fixed 390px mobile layout; Reviewer Console is responsive desktop with a dense workspace (queue selection + decision recording).
- Pexels food imagery used across customer and reviewer views.
- Design tokens centralized in `src/styles/tokens.css` — treat as frozen like the engine.

## Decisions, constraints & rationale

- `src/engine/` and design tokens must not be modified; rules engine, evaluation runner, config, and all tests preserved unchanged.
- Built with React + Vite + TypeScript on the existing repository; UI added as a separate layer beside the untouched engine.
- Simulation-only scope (no backend/auth) keeps focus on UX and the engine integration.
- Verification bar: production build, type check, all engine tests (25 passing), and evaluation-runner smoke test (24 rows) — all green.

## Open questions & assumptions

- No live browser preview was available; responsive rendering validated via build and styling only — visual QA pending.
- Evaluation screen is a placeholder; its eventual interaction model (how users configure/run evaluations) is undefined.
- Real content, backend, and auth will replace simulation in later phases; language selector currently has no defined locale set.