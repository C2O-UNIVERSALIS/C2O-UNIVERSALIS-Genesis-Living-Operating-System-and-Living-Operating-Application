# Genesis — reproducible educational verification

Kyle Alexander Steen — original project founder and research author. AI-assisted, unsigned, unaccepted · 22 December 2026 (Central).

This record covers the Public educational edition only. The preceding PR #1 head was `7e7583a0d3c01fcdad3046bd1ee430ae41dd511cdfd302ed51b6ceb89786c4d3` on `prototype/terra-public-demo-v01`. [Review inventory](REVIEW-INVENTORY.csv) records its 138 changed paths with provisional review lanes. [Manifest](manifest.json) records 34 exact scoped input Git blobs and the 15 current root Node verification scripts. Path and test inventory do not establish complete file review or research qualification. No other edition's method, data, or private evidence is included.

## Reproduce

Use Python 3.12 and Node.js 24 in a clean Git checkout. No product-specific external dependency is needed for this bounded Node/mock regression lane. From repository root choose a new output directory outside Git:
```sh
python -B verification/verify.py --expected-commit "$(git rev-parse HEAD)" --out /tmp/genesis-public-evidence
```
Manifest pins are historical; the clean-checkout mode records actual input hashes at the tested revision. Baseline-snapshot mode verifies exact archived input blobs and is not a Git checkout claim. Explicit script inventory, source/tool fingerprints, complete sequential runs in isolated disposable copies, nonzero exits/timeouts, and raw log hashes provide scoped reproducibility. Missing required files, an incorrect revision, modified tracked tree, inventory mismatch or missing dependencies block verification. Unexpected mutations and outputs in disposable copies fail. This is not a hostile-code sandbox or independent attestation.

[Workflow](../.github/workflows/genesis-regression.yml) uses pinned official Actions revisions, exact requested owner-repository PR revision against main, read-only permissions and no persisted checkout credentials. Ubuntu 24.04 with Python 3.12.x and Node 24.x; patch versions are recorded. Artifacts are retained for 14 days; no merge rule or release permission changes. A committed definition alone is not an executed CI check.

## Evidence and limits

[Local baseline evidence](LOCAL-BASELINE-EVIDENCE.json) contains scoped matching source blobs, recorded new tooling hashes, command logs and negative controls. Linux, Python 3.12.16 and Node 24.24.0: 15/15 Node scripts and 10/10 harness tests; 16 command checks exited zero. Separate disposable synthetic Git checkout mode passed; incorrect revision and missing input were blocked before execution. This is local development verification, not GitHub Actions evidence.

Prior fictional historical research executions require their own exact revisions and input protocols; the manifest excludes historical replay candidates from current regression. Native-browser acceptance, accessibility, rights, security/privacy, independent source and test verification and personal acceptance remain open. Fictional educational behavior is not physical, psychological or medical evidence, real identity/permission, operational security or authorization. No military, weapons, nuclear development, coercion, harm or destructive application. No merge, deployment, adoption, license, or signing.

Independent reviewer: inspect the actual pinned source and test oracle, rerun from a clean checkout, challenge missing/extra/duplicate checks and output mutations, report exact evidence and limitations. No approval or release inference from test count.

### Additional security qualification checkpoint

The separate native-browser workflow job requires a real Playwright Chromium installation, checks the exact PR head and uses a fresh isolated browser context and a loopback HTTP server. It exercises initial-load browser storage and external-request boundaries in public education. No genuine journals or credentials are involved; no complete interaction, malicious script, browser accessibility, or operational security certification follows. Local execution must fail if Chromium is unavailable; CI status is separate from the core mock/contract suite. Browser test and public boundary scanning do not verify required branch rules, secret history, binary content or every possible leak. No branch settings or release authority changed.


## Grok review follow-up — bounded corrective qualification

The same original golden corpus and compatibility pins remain; the requirements-derived oracle now exercises 1,990 cases per declared runtime (the previous 1,926 plus 64 focused adverse cases). `evidence-manifest.py` creates and verifies a closed byte inventory keyed to exact commit, edition, workflow run, attempt and preceding job status. The inventory is integrity evidence only; it cannot attest that a test is correct, or that a workflow has not been weakened, or that GitHub's archive bytes match without separately hashing the downloaded archive. Failed preceding tests remain failures and their partial evidence is explicitly labeled. Six disposable negative controls include changed bytes, missing/extra files, symlinks and wrong commit.

Required main-branch check enforcement, branch rule configuration, independent workflow ownership, genuine external oversight and signatures remain unverified; no repository settings, release permissions or keys are changed. Native browser qualification is scenario-limited, not accessibility, all-browser or comprehensive security acceptance. See `BOUNDED-ADVANCEMENT-RESEARCH.md` for the test-only advancement state-model scope.

Public scans have separate current-tree, reachable-HEAD text-blob history and candidate evidence-directory scopes. Supported credential formats and narrow explicitly named sensitive assignments are heuristic rules, not an exhaustive secrets detector. No actual secret is ever planted; disposable controls use synthetic strings. History rejects shallow/incomplete or over-budget scans, excludes binary bodies, commit messages, other refs and unreachable objects; current-tree binary content is excluded. Each candidate evidence file must be regular, visible, bounded UTF-8 JSON or text. Matching content, filenames and historical object identifiers are not logged. Evidence upload is conditional on successful manifest and candidate-file screening; this is not proof that older uploaded artifacts, other histories, dependencies or every dynamic interaction are safe. Native public interactions exercise the six educational timeline states and retest storage at the page boundary.
