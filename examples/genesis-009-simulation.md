# GEN-009 — Virtual directional steps and surface transitions: simulation evidence

C2O-UNIVERSALIS: Genesis — Genesis with Love; Research with Love.
Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic simulation; 21 December 2026 (Central). Human acceptance pending.

## Result

Executed the candidate harness with Node.js v24.24.0 against the source files fetched by blob at the pinned Public PR #1 head `c9b8f5d5d7a10f47b07bf872ac3718696a06aaeea047fd4cd57f0aaf5149d303`. GEN-009: 27/27 test groups passed (exit 0). The harness reuses existing avatar, geometry, interaction, head/chest orientation, guard policy, circular coordinates and synthetic awareness modules. It does not modify Terra runtime.

Run from the repository root:
```sh
node examples/genesis-009-simulation.cjs examples
```

## Validated local behaviors and limitations

- Four fixed cardinal unit moves; periodic aliases select the same local vector. A complete four-step cycle returns to the initial position and identity.
- Garden and Studio retain independent positions. Explicit transfer and return are separate charged operations. The candidate's display-only frame offsets (0 and 90 degrees) demonstrate local versus display angles, not actual differently oriented world geometry, wall walking, or movement through obstacles.
- The guard meters one unit for an admitted move and two for an admitted surface transfer, even if model bounds or state prevent application. Malformed, denied or exhausted requests have zero debit. Free local exit remains available; no free transfer. Receipts distinguish PERMIT/not-applied from PERMIT/applied.
- Synthetic edition, session, source, purpose, evidence and operation/arguments are checked. Closed-by-default, explicit opt-in, pause and confirmed harness reset are tested. The harness does not grant actual authority, guarantee privacy/security, or verify real consent.
- Active 3D view blocks 2D steps and surface transfers. 3D movement preserves the active head/chest local angles; leaving and re-entering restores the position checkpoint but resets the articulation to neutral, as designed by existing view lifecycle. There is no cross-surface persistence of active articulation.
- Expiry, checkpoint return and independent synthetic awareness are tested: cue reads never drive movement. Harness reset creates a fresh closed local exercise, not a claim of durable deletion. No invented physical capability, actual sensing, surveillance, combat, weapons or real-world movement.
- All outcomes are deterministic local model checks, not production reliability, continuous angular movement, physical manifestation, native browser accessibility, or usage savings.

## Prior regression checks

11/12 existing scripts exited zero. Current alignment, circular and awareness integrated verifiers all passed (10, 25, 29 groups respectively); the point and dimension verifiers also passed. The historic GEN-ALIGN-01 **comparative research simulation** exited 1 (25/27), with two failed expectations at remaining budget 2 and 3. It assumes the pre-fix baseline pair rotation still charges on insufficient budget; current integrated guard now correctly reserves aggregate cost and refuses without debit. Source inspection confirms the historical assertion `assert.equal(results.baseline.meetsNoChargeOnRejectedPair,available!==2&&available!==3)` expects false for these two cases, whereas current baseline returns true. No current runtime regression is demonstrated by these particular failures: the current integrated verifier explicitly passes the aggregate insufficient-budget test. Do not report a clean full regression; retain the historical script and independently reconcile its baseline/expectation before broader acceptance. No historical evidence modified.

All per-script exit codes and failure messages are in the companion JSON. Earlier reported results do not replace these executions. Scope is selected Genesis checks, not complete project tests.

## Recommendation

GEN-009 candidate passes its local simulation. Proceed only to a separately approved educational integration that reuses the existing model/guard, keeps the frame as explicit display metadata, preserves prior lifecycle behavior and retains existing restrictions. Reconcile the historical alignment comparison separately without rewriting previous evidence; native browser/accessibility verification, full regression, independent assurance and user acceptance remain pending. No merge, release or signing. This is a candidate for the proposed construction cycle after GEN-010, not an approved construction scope.
