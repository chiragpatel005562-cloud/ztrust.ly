# Project memory

## Product intent & audience

- Independent customer-support concept (portfolio piece): simulated complaint/support experience for food-delivery domain; explicitly not affiliated with Zomato; uses simulated data only.
- Two primary audiences: end customers (mobile support flow) and support reviewers (desktop decision console).
- Third section, Evaluation, is reserved for later implementation (runner exists but UI is a placeholder).
- Out of scope for now: real authentication, payments, refund processing.

## Brand personality & voice

- Editorial, neutral, professional support tone; red as energetic action accent rather than playful branding.
- Disclaimer copy reinforces transparency and independence on every screen: "Independent concept. Not affiliated with Zomato. Simulated data."
- Branding uses a compact text label ("Zomato — Resolution & Trust · independent case study") instead of a logo; no official logo asset was supplied and none should be invented.

## Visual design & UX direction

- Inter typeface, 8px spacing system; primary red `#C8263F`; page background `#F4F5F7`; white rounded cards; green for resolution/success states.
- Figma reference screens are the primary visual specification: compact 24px headings, smaller rounded cards, slimmer buttons; avoid oversized headings, decorative progress indicators, excessive whitespace.
- Customer interface: self-contained 390px phone frame centered on desktop; fills available viewport width on real mobile. Header, content, language selector, and disclaimer all render inside the frame. Primary actions and "Talk to a person" pinned near the bottom.
- The Customer Support / Reviewer Console / Evaluation switcher sits outside the phone as a small "Case study views" bar.
- Reviewer Console and Evaluation keep full-width responsive desktop layouts with dense workspace and compact desktop header using the same text-label treatment.
- Pexels food imagery used across customer and reviewer views.
- Design tokens centralized in `src/styles/tokens.css` — treat as frozen like the engine.

## Decisions, constraints & rationale

- `src/engine/`, design tokens, database, API integration, and business logic must not be modified; rules engine, evaluation runner, config, and tests preserved unchanged; UI is a separate layer beside the engine.
- Built with React + Vite + TypeScript on the existing repository.
- AI integration: the existing Supabase edge function `supabase/functions/ztrust-ai/index.ts` was deployed as-is to the Bolt-managed database (status ACTIVE, JWT verification enabled). Its security checks (origin allowlist, access-code comparison, input validation, size/rate limits, JSON schema response validation) and AI fallback behavior must be preserved. A trailing comment was added to the file only to force the deployer to register the function — no behavioral changes.
- Verification bar: production build, type check, all engine tests (25 passing), and evaluation-runner smoke test (24 rows) — all green.

## Open questions & assumptions

- No live browser preview available; responsive rendering validated via build only — visual QA pending, especially phone-frame centering on real devices.
- Evaluation screen is a placeholder; its interaction model is undefined.
- Language selector currently has no defined locale set.
- Deploy tooling quirk: the Supabase deploy step reported "unchanged/already deployed" while function listing appeared empty; change detection may need a forced touch to register new deploys.