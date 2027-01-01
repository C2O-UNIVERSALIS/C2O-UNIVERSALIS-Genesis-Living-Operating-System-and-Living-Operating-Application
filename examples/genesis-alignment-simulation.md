# GEN-ALIGN-01 — Retrospective alignment simulation

Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned draft, 21 December 2026 (Central). Simulation evidence only.

Baseline: `da9af68c3d55a1b14276cc99eca70b47d9c3aafa4785ae8427e0194348942281` (existing draft PR #1). [Research checkpoint](genesis-alignment-research.md). All 15 downloaded source files were checked against the pinned tree identifiers using SHA-256 (content or Git blob header and content); no mismatches. Native Node v24.24.0, local copied repository sources. No network/data/physical operations performed by the simulation.

## Reproduce from repository root

```sh
node examples/genesis-alignment-simulation.cjs examples
```

The executable [simulation](genesis-alignment-simulation.cjs) loads existing actual Genesis point, dimension model, interaction, avatar, rig, guard and orientation modules. The [results](genesis-alignment-results.json) capture the executed assertions, paired observations and source identifiers. Candidate receipt, aggregate preflight and reset confirmation are isolated synchronous research adapters; they are not wired into Terra. Existing source files and published evidence remain unchanged.

## Results

- 27/27 new groups passed (exit 0). These count scenario groups, not every nested assertion.
- Existing GEN-005 15/15, GEN-006 16/16 and GEN-GR-02 23/23 passed; both unchanged focused point and dimensional mocked DOM/canvas tests exited 0.
- Existing gate permit can precede a rejected model action. A step outside the boundary leaves position unchanged and consumes one modeled unit under the existing documented attempt-cost contract. Candidate receipt labels this PERMIT / not-applied rather than claiming success; valid movement is PERMIT / applied with the same debit. DENY/HOLD do not invoke the operation.
- For paired rotation, both arms leave geometry unchanged on insufficient budget. The baseline still debits two units at remaining budgets 2 and 3; the proposed aggregate preflight avoids that partial debit. Both arms charge four units and apply the same head/chest pose at remaining budgets 4–6. No restriction relaxed.
- Scope, fixture opt-in, malformed requests, seven prohibited purpose labels, stale grants, copy/lineage, expiry, identity continuity, bounded recovery, and finite synthetic marker query tests passed. Repeated fixture identity is not real authentication; retained representation copies mean expiry is not secure deletion.
- Candidate reset adapter accepts only explicit true confirmation, leaves state/meter unchanged if declined, and clears local exercise on confirmation. Candidate receipt contains only synthetic classification, decision/reason, outcome and modeled before/after/debit; no raw identifiers/arguments/history.

| Available units | Baseline pair debit | Candidate pair debit | Result (both arms) |
|---:|---:|---:|---|
| 0 | 0 | 0 | Held |
| 1 | 0 | 0 | Held |
| 2 | 2 | 0 | Held |
| 3 | 2 | 0 | Held |
| 4 | 4 | 4 | Applied |
| 5 | 4 | 4 | Applied |
| 6 | 4 | 4 | Applied |

The baseline failed the **new proposed no-charge-on-rejected-pair criterion** in two of seven paired conditions; candidate failed zero. This is a finite deterministic modeled-unit comparison, not real time, energy, platform usage or production reliability improvement. No results claim real consent, permissions, robust multi-actor transactions, trusted time, privacy/security isolation, physical transformation or vision. The adapter's synchronous preflight is valid only for the local fixture; real authorization and concurrent atomicity remain HOLD.

## Decision and remaining work

Research simulation acceptance for these exercised local scenarios: PASS. Candidate for implementation: shared decision/outcome receipt, aggregate local paired budget check, explicit reset confirmation, and preserved free recovery. Maintain historical attempted-operation debit for individual admitted operations. Integrate into the actual code and rerun unchanged tests plus new integration scenarios before proposing acceptance. The existing focused mocked DOM tests support prior behavior (including stale marker handling); candidate integration, real browser/accessibility and complete system regression, independent CI/review and human acceptance are outstanding. No deployment, merge, signing, production approval, or external endorsement. Preserve existing responsible-use boundaries and both draft PRs.

**Historical replay note (GEN-ALIGN-01 implementation):** This simulation measures the pre-implementation baseline and candidate at the pinned baseline above. Replay it at that historical revision; the current runtime deliberately changes the baseline pair-debit result. Use the [implementation verification](genesis-alignment-implementation.md) for current behavior. Original simulation code and results are retained unchanged.
