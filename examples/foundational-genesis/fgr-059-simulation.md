# FGR-059-S01 — Voluntary disengagement and scoped revocation: matched simulation

C2O-UNIVERSALIS: Genesis — Collection 004, Love. Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic simulation; 21 December 2026 (Central). Human acceptance pending.

## Protocol

Extends [FGR-059 research](fgr-059.md) after the existing [FGR-010/058 shared guardrail implementation](fgr-010-058-implementation.md). Pinned Public draft PR #1 head `01bf1a9b4e5409d65a0da1e1587a1d96e0f2b7ab40d34427d626aecf85789523`. Exploratory developmental experiment: same existing reviewed gate, avatar, orientation controller, and independent actual circle exercise in both arms. Baseline uses existing state, actual operation receipts and status; candidate observes the same before/after transition and adds a non-authorizing educational withdrawal/opt-in/reset receipt. It never calls a new authorization function or modifies state. The confirmed reset adapter reproduces the existing dimensional exercise's local reset behavior; not a new native UI test. Each candidate record is an observation of the instrumented local exercise, not a durable journal or authenticated scope identifier. No identifying data, feelings, personal profiles, persuasion or actual consent. Fixed input cases and author-defined oracle were specified before execution; four separately labeled challenge cases are not independent or blind holdouts.

Cases cover repeated withdrawal, withdrawal and fresh explicit opt-in, depleted meter, return from active representation and saved checkpoint, repeated free recovery (including not-applied), declined and confirmed reset, old and other-instance review declarations, explicit disallowed declared action, nonboolean opt-in, and repeated affirmative opt-in. Independent circle selection, scoped consent and budget remain unchanged throughout every step. Existing gate scope, review epoch, explicit recovery and mandatory prohibitions remain authoritative. Candidate does not infer emotion or grant new authority, and no actual personal data or deletion is involved.

## Execution and results

Node.js v24.24.0, isolated local scratch copies fetched by blob from the pinned repository heads. Reproduce from the corresponding repository root:

```sh
node examples/foundational-genesis/fgr-059-simulation.cjs examples
```

Exit 0 for both editions. [Runnable harness](fgr-059-simulation.cjs); [compact per-step outcome records and module blob identifiers](fgr-059-results.json). Execution emits full snapshots; the committed results retain expected and actual states, receipts, invariant checks, and aggregate metrics. All six aggregate checks passed. Both arms matched on every before/after state and existing execution receipt observation; scoped issued review identifiers are not copied into the comparison. The candidate's trace consistency is checked against observed values, not independent evidence of the user's intent.

| Metric per edition | Existing integrated guard | Candidate with transition receipt |
|---|---:|---:|
| Cases | 15 | 15 |
| Steps matching predefined expectation | 75/75 | 75/75 |
| Steps satisfying all per-step checks | 75/75 | 75/75 |
| Independent circle scope preserved | 75/75 | 75/75 |
| Withdrawal attempts with no debit | 14/14 | 14/14 |
| Free explicit recovery steps | 3/3 | 3/3 |
| Dedicated opt-in/withdrawal/reset attempt receipts | 0/36 | 36/36 |
| Modeled operation units debited | 22 | 22 |
| Additional transition records | 0 | 36 |

The 36 records include opt-in, withdrawal, repeated/unchanged transitions, and reset attempts (declined or confirmed); they do not indicate 36 completed withdrawals. Baseline already exposes the current local consent, epoch, status, reason and operation receipt, so zero dedicated transition receipts is not zero transparency or a security defect. Consent/epoch/meter, avatar state, preserved active-view checkpoint on pause, and all actual execution receipts matched between arms. Repeated withdrawal from a closed state had no new scope, charge or unrelated-state change. Withdrawal remained free at zero modeled budget; old declarations did not authorize operations after re-enable; declined reset did not affect state and a confirmed reset while paused did not opt in.

## Verdict and next step

The existing counterpart satisfied the predeclared functional expectations. The candidate only adds explicit transition evidence. There is **no demonstrated need to replace or duplicate permission, recovery or lifecycle policy**. Recommend, only with further authorization, a minimal detached latest-transition receipt in the existing reviewed gate/interface, distinct from operation receipts, no history retention by default and no raw arguments or personal data. Preserve existing pause, reset and fresh-opt-in semantics; verify no false completion claim. Receipt must remain instance-local, with scope/epoch boundaries; no claim of authenticated or durable authority. If this is not needed for interface assurance, keep the existing controls unchanged.

Modeled operation debit parity is not measured total efficiency: an additional 36 records incur unmeasured compute/storage and display work. No real-world benefit, model improvement, actual consent, psychological/medical effect, production security, independent review, native browser execution, full regression, concurrency or durable revocation verified. No runtime code, prior experiment, merge, release, signing or acceptance changed. All existing safeguards, GEN-001–009, pending GEN-010 and Terra Construction Cycle 001 remain preserved.
