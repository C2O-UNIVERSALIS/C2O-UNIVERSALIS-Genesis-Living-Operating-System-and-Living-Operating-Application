# GEN-ALIGN-01 — Retrospective alignment research

Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned draft; 21 December 2026 (Central). Research checkpoint only; no operational approval.

## Public research sources and project interpretation

- [OpenAI Charter](https://openai.com/charter/): widely shared benefit, sustained safety research, technical competence and collaboration.
- [OpenAI updated Model Spec discussion](https://openai.com/index/updated-model-spec/): respect human intent and agency, minimize harm, be honest and transparent, and exercise care.
- [xAI Frontier AI Framework](https://data.x.ai/2025-12-31-xai-frontier-artificial-intelligence-framework.pdf): understanding the universe with attention to security and safety, misuse and loss-of-control risks, and revisiting safeguards as capabilities evolve.

These are selected published principles, not an exhaustive policy comparison or incorporation of company policies. Neither company endorses, certifies, partners with or approves this project by virtue of this comparison. No external service integration or data transfer is proposed. Where policies differ or changing capabilities produce uncertainty, retain the stricter applicable project boundary and HOLD unresolved uses. Research with Love means care for people, dignity, truth and freedom; no assertion of subjective machine emotion or supernatural capability. Existing civilian-only, no military application, weaponry, harmful/destructive use, coercion, unauthorized surveillance or nuclear development boundaries remain; no expansion of any previously unresolved exception.

## Proposed testable cross-cutting rules

1. Care / dignity / beneficence: opt-in local learning, meaningful refusal and accessible controls; no deceptive persuasion.
2. Truth / understanding: identify a mathematical or simulated result as such, distinguish guard decision from operation outcome, and retain uncertainty and limitations.
3. Agency / corrigibility: clear pause, cancellation, exit, neutral recovery and deliberate reset; no penalty for bounded recovery.
4. Nonmaleficence / fairness: reject prohibited purposes and out-of-scope operations; handle ambiguous or invalid inputs without a new capability.
5. Privacy / integrity / accountability: fixed local fixtures only, scoped identifiers rather than authenticated identities, no personal data in proposed receipts, no claims of secure deletion or trusted consent.
6. Efficiency / adaptation: account consistently for modeled costs, compare finite tests before and after changes, preserve earlier evidence, and require human acceptance before release.

These group the proposed twelve Genesis values (Love/care, truth/understanding, dignity, agency, beneficence, nonmaleficence, balance/fairness, privacy/integrity, transparency/accountability, corrigibility/restoration, sustainability/efficiency, continuous learning/adaptation). They are project proposals, not an official list attributed to OpenAI or xAI.

## Candidate retrofits to GEN-001–006

| Investigation | Keep | Proposed improvement |
|---|---|---|
| GEN-001 origin / synergy | Local opt-in, immutable origin, bounded representation, sparse synergy lookup | Explicit synthetic evidence and stable fixture scope; distinguish repeated labels from authenticated identity; preserve provenance and report refused/held/failed observations honestly. No claim of reduced platform usage. |
| GEN-002 representation | Original fixed source, bounded height/lifetime and view cap, copied snapshots | Describe manual ticks, expiry vs deletion, retained lineage and charged vs successful operations; explain limits before action. |
| GEN-003 navigation | Bounded movement, checkpoint preservation and safe return | Show distinct outcomes for invalid movement, expired view and scope denial; preserve exit even when paused or budget depleted. |
| GEN-004 avatar | Surface-scoped references, independent surface history and local identity continuity | Communicate session-local identity; test wrong-surface and stale references; keep real data and credentials out of the local panel bridge. |
| GEN-005 articulation | Reversible previews, invariant geometry, neutral pose, safe lifecycle recovery | Distinguish preview, commit, cancel and refused outcomes; preserve original pose and recovery under exhausted budget. |
| GEN-006 orientation | Independent and paired rotation, relative yaw, explicit synthetic marker query | Evaluate aggregate rotation cost before pose change; neither component changes on rejected pair; clear stale marker result and identify simulated observation, not vision or surveillance. |

## Prioritized implementation candidates (not yet implemented)

- P0: Separate policy decision (PERMIT/HOLD/DENY) from actual result (applied/not applied/held/refused/recovered); provide a bounded, local, non-sensitive receipt including reason and modeled cost before/after. Never convert a permitted attempt into proof of successful execution. No persistent or exported personal history.
- P0: Test aggregate preflight for a two-component rotation. Current code can debit the first reservation before the second is held while leaving both poses unchanged. This is documented existing attempt-cost behavior, not evidence of corruption. Compare existing behavior with all-or-nothing pair reservation; preserve documented costs for individual admitted attempts unless deliberately changed. Do not charge rejected aggregate preflight; do not weaken quotas, scope checks, or free bounded recovery.
- P0: Preserve closed-by-default opt-in, refusal of prohibited/unknown purposes, scope isolation and no partial geometry on rejection; distinguish reset from pause and ensure deliberate confirmation before discarding exercise state.
- P1: Improve evidence labels, finite provenance and lifecycle disclosures; test keyboard operation, focus, textual status / screen reader announcements and native browser behavior; no real authorization, physical or biological experiments, persistent personal memory, or new remote access.
- HOLD: Actual authenticated identity/consent, hostile-code isolation, durable persistence, trusted time, production release, physical effects and real resource measurement require an independently reviewed architecture, not stronger labels or local JavaScript guards.

## Proposed simulation and acceptance gates

Run identical bounded scenarios in both editions: disabled and resumed fixture, prohibited and unknown purposes, incorrect edition/surface or stale references, malformed arguments, admitted action refused by model state, success with exact modeled debit, paired rotation with insufficient aggregate budget and unchanged poses/budget, sufficient-budget paired rotation, cancel/neutral/exit while paused or exhausted, expiry and cleared observations, reset cancel/confirm, evidence labels and original geometry/identity invariants. Record policy decision AND action result, before/after budget, before/after state and reason for each scenario. Compare baseline and candidate; count scenarios, failed invariants, unexpected mutations, misleading success indicators and modeled charges. Target zero violations in the finite predeclared negative set, successful bounded recovery in every applicable tested recovery case, and all prior focused suites passing in both editions. These are proposed acceptance targets, not results or a universal safety guarantee. Native browser, keyboard/accessibility, full regression, CI, independent review and human acceptance remain separate obligations.

Research complete only for this focused source/code review. Simulation, runtime retrofit, and acceptance not completed. No merge, signing, release or new capability. Reuse GEN-GR-01/02 and GEN-001–006 rather than replace their architecture; continue GEN-007 only after the retrospective simulation and appropriate implementation/verification checkpoints.

## Public example scope

Baseline: `b794d5af7b94caa7dc78cbaa882fe0166803022735fe8b82340fb064efe9804c` (public draft PR #1). Review covers the public local point and dimensional examples, [local guardrails](genesis-guardrail-implementation.md), [orientation implementation](genesis-006-implementation.md) and [responsible-use proposal](../governance/RESPONSIBLE-USE-PROPOSAL.md). These examples contain invented fixtures only. No private research methodology, credentials, or internal records are included. Existing behavior and tests remain unchanged by this documentation checkpoint.
