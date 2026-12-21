# GEN-009 — Governed Virtual Navigation: implementation

C2O-UNIVERSALIS: Genesis — Genesis with Love; Research with Love.
Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned educational prototype; 21 December 2026 (Central). Human acceptance pending.

## Implementation

Extend the existing dimensional avatar page, rather than introduce a separate avatar, state store, or guard. Existing movement button IDs and shared guarded move/transfer calls remain. The four local directions are named East (+X), North (+Y), West (−X), South (−Y), with display angles derived via the existing angle normalizer. Garden uses display offset 0°, Studio 90°; these are synthetic display metadata, not rotation of geometry or physical locomotion. Local coordinates are shown even while in a 3D representation. The 2D map now renders +Y upward so the named north direction and diagram agree. No change to the model's coordinate values, limits or grid. Direction and angle labels are available as text and accessible button names; the two-column directional control layout becomes one column on small screens.

Both surfaces retain their own local position and history through the existing guarded transfer, with the same avatar identity. Transfers and returns cost two modeled units, unit moves one; the transfer button disables when fewer than two units remain. Existing gate still refuses an insufficient-budget attempt, and receipts distinguish a permitted but unapplied bound/state refusal from an applied action. Active 3D context blocks surface steps and transfer; safe exit remains free. Existing 3D checkpoints, view-local neutral-on-reentry articulation, expiry and pause remain unchanged. The integrated page retains its pre-existing reset behavior (confirmed reset preserves the current exercise opt-in state, never grants consent from paused state), distinct from the standalone GEN-009 simulation's fresh closed reset. No second gate or new permission, automatic motion, surveillance, tracking, physical movement, military or weapon capability.

## Verification

Pinned pre-change Public PR #1: `0d139f0ded5c82941b242c04080a9d6358970d0b5932cc283b43cca67631d963`. Tested staged source with Node.js v24.24.0:
- New integrated `verify_genesis_navigation.cjs`: 15/15 groups, exit 0, mock DOM using actual page IDs and the current runtime; includes presentation, identity, local position, exact modeled cost, boundary, disabled state, scope/lifecycle, recovery and independent awareness.
- Existing GEN-009 simulation: 27/27 groups, exit 0.
- Existing dimension and point verifiers: pass (exit 0).
- Current alignment/circle/awareness integrated verifiers: 10/10, 25/25, 29/29 groups respectively.
- Selected earlier scripts: 11/12 exited zero. Historical alignment comparison still returns 25/27 (exit 1), two stale assertions expecting the pre-fix partial-charge behavior at remaining budget 2 and 3. Current alignment verification still passes; no new failure relative to the preceding recorded checkpoint. Historical comparison not changed or falsely reported green. Complete regression and independent reconciliation remain outstanding. See companion JSON for per-script results.

From repository root:
```sh
node examples/verify_genesis_navigation.cjs
node examples/verify_dimension_view.cjs
node examples/genesis-009-simulation.cjs examples
```

Limitations: local synthetic fixture, fixed cardinal movement only. No actual authorization, tracking, durable storage, physical-dimensional transition, full browser acceptance, accessibility audit, real usage saving, production reliability or independent assurance demonstrated. Actual native-browser integration and responsive rendering have not been tested in this checkpoint. No merge, release or signing. This is one candidate contribution to the proposed Terra Construction Cycle 001 following GEN-010.
