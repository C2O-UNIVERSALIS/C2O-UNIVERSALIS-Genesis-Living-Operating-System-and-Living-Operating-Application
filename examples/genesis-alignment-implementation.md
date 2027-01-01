# GEN-ALIGN-01 — Integrated shared guardrail implementation

Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned draft; 21 December 2026 (Central). Local synthetic research implementation; human acceptance pending.

Baseline: `a4302ee8fc4aee509407b553ea2daab2ac5281d63c939f1f21e20c95b24cc158` (existing draft PR #1). [Research](genesis-alignment-research.md) and [historical simulation](genesis-alignment-simulation.md) preserved. Implemented only in the existing local point and dimensional examples, with no new external data, service, capability, trust boundary, physical experiment, authentication or deployment.

## Integrated behavior

- Shared guardrail `execute` records a bounded latest receipt for the actual callback result: PERMIT/applied, PERMIT/not-applied, HOLD/held, DENY/refused. Authorization-only compatibility path reports not-attempted; exceptions report not-confirmed and propagate. The receipt carries synthetic evidence label, reason and modeled before/after/debit; no raw inputs, fixture identity, persistent history or external logging. Local decision does not establish actual permission, verified evidence or completion beyond the applied fixture action.
- `executePair` deducts the two modeled rotation costs together only when the complete synchronous reservation is admitted. If aggregate budget is insufficient, debit is zero and both orientations remain unchanged; admitted pairs still cost four. Individual admitted attempts retain their documented attempt cost even if the underlying model refuses them.
- Point observation uses the shared execution path and visible synthetic label. The dimensional interface routes existing guarded creation, ticks, selection, recreation, entering, exit, movement, inspection, reflection and transfer through it; orientation controller uses the same gate. Precondition refusals produce a fresh HOLD/DENY rather than a stale success receipt; prior status and meter controls remain visible. The legacy raw local model bridge remains, not an enforceable boundary.
- Reset uses native confirmation (fail closed if confirmation unavailable). Decline preserves the exercise exactly; confirmation resets both surface histories/poses/checkpoints and restores the local budget while retaining the opt-in setting. Pause, cancel, neutral and exit preserve bounded recovery. The UI's guard readout reports the last guarded operation, not a claim about every display-only control.
- Earlier mathematical models, geometry, knowledge and original experimental results remain unchanged. The old GEN-006 executable regression expected the intentional former partial debit; its expectation is updated from one unit remaining to three. The focused mock reset harness provides explicit confirmation and its pair-budget expectation is adjusted likewise. All other existing assertions retained. The historical GEN-ALIGN-01 simulation is replayable at its pinned pre-implementation revision; current implementation is verified separately.

## Execution evidence

Native Node v24.24.0, pinned repository source copied locally. New [implementation results](genesis-alignment-implementation-results.json) record red and green runs of the identical command:

```sh
node examples/verify_genesis_alignment.cjs
```

Red on original runtime: 0/10, exit 1; receipt absent, reset did not request confirmation, no actual-execution outcome available. Green: 10/10, exit 0. This verifies actual local guard, orientation and point modules and mocked DOM interactions: aggregate debit at 0–3 available units; successful four-unit pair; invalid scope/arguments/pause; model boundary refusal versus success; reset decline/confirm; free exhausted-budget recovery; stale-decision prevention; evidence label; receipt isolation. Prior focused point/dimension mock interface assertions passed; GEN-005 15/15, GEN-006 16/16 and GEN-GR-02 23/23 passed. Together 64 counted groups plus two focused interface suites in this edition. No hidden skips.

## Remaining assurance

Native browser acceptance not established: Python executable alias denied access, Playwright module unavailable in Node, and the isolated Edge DevTools local connection was denied (EACCES). No browser assertion was observed. Mock confirmation tests establish callback behavior, not accessibility or actual native-dialog acceptance. Full system regression, native browser/keyboard/accessibility, independent CI/review, actual authorization/consent, durable state, hostile-code isolation, concurrent transactions, real resource measurement and human acceptance remain outstanding. No expansion of project scope, no merge, signing, release, physical or biological capability, or endorsement by any external organization. Existing project civilian-only, no military applications, weaponry, harm/destruction, coercion, unauthorized surveillance and nuclear development safeguards remain unchanged.
