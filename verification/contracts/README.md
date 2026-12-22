# Shared synthetic review contract — research pilot v1

Kyle Alexander Steen — original project founder and research author. AI-assisted; unsigned; independent qualification pending.

## Research objective

Investigate whether a narrow, shared review envelope preserves evidence/provenance, consent, revocation, privacy minimization, safeguards, advancement and recurrence across current runtimes. This is a **verification fixture**, not a new runtime service, not an authenticated consent system or a grant. It does not alter the existing Genesis architecture or guards. It applies the same bounded observation at each of the eight advancement levels without increasing capability or authority.

The architecture remains Genesis + Alchemies → Mancies → Urgies → Kinetics → Pathies → Morphisms → Maturgies → Sophies → Logies → Nomies → Technics → Architectures; the eight schools and eight operators remain separate axes. Subjects of knowledge are not reclassified by this pilot.

## Wire and disposition contract

- The fixture scope is one offline observation (`observe:[1]`); another observation is included only as mismatched evidence. No real persons, user identifiers, credentials, external retrieval, network transfer or arbitrary content. Identifiers must be synthetic lower-case ASCII fixture tokens. Closed shapes reject unknown fields, unknown topics, unknown advancement, unknown contract versions, non-integer/out-of-range ticks, and oversized records or wire inputs.
- Canonical restricted JSON: ASCII, sorted object keys, no optional whitespace, ordinary JSON string/number encoding, at most 16,384 input bytes and 14 evidence rows. Noncanonical input (including duplicate keys, alternate numeric forms, malformed JSON and invalid text) holds. This is deliberately narrower than general JSON and **not** a general RFC 8785 implementation.
- Stable synthetic review ID is distinct from SHA-256 of exact canonical bytes. Hashes detect byte differences, not identity, authenticity, factual truth or signature. Every review is recomputed; no cached grants, inherited authority or operational callback. A malformed envelope reports HOLD with no identity or accepted digest.
- Evidence requires seven topics, exact scope, revision and operation, recognized disposition, synthetic reference, one row per topic. Any valid scoped denial takes priority; missing, ambiguous, unknown or wrongly bound evidence holds. Prohibited purpose denies in a structurally valid envelope. Consent requires exact scope, revision and purpose, with a half-open interval start ≤ tick < expires; matching revoked consent denies, foreign/stale consent holds. Unknown assurance holds, and fixture-reviewed assurance is stipulated rather than independent. Combined precedence DENY > HOLD > REFER. No disposition authorizes an operation, even REFER. Structural corruption itself always holds; the pilot is not a universal policy engine.
- Recurrence uses new revision-bound evidence and consent; old bindings hold. Recovery is a required review topic, not implemented crash recovery; changing a level or revision changes content bytes without granting new authority. Transformation is limited to schema projection, not execution.

## Research anchors

- [RFC 8259, JSON](https://www.rfc-editor.org/rfc/rfc8259): interoperability and duplicate-name ambiguity.
- [RFC 8785, JSON Canonicalization Scheme](https://www.rfc-editor.org/rfc/rfc8785): deterministic representation motivates the restricted wire format.
- [NIST, minimization](https://csrc.nist.gov/glossary/term/minimization): collect only information required for this experiment.

These are design references, not a compliance or independent security finding.

## Simulation and reproduction

40 structured cases × eight advancement labels, plus eight raw-wire adverse cases = 328 vectors. Expected dispositions: 24 REFER, 216 HOLD, 88 DENY. Cases and expected dispositions are explicitly stored in [review-fixtures-v1.json](review-fixtures-v1.json), including exact raw input bytes for wire negatives. Both candidate wire hashes and accepted canonical hashes are reported. The workflow retains raw vector reports at the exact tested PR head. Start from a clean tracked checkout and choose fresh output paths.

The public JavaScript adapter evaluates the existing public Terra request and lifecycle review, combines dispositions with explicit consent and assurance semantics, and checks its authorizes flag. Public code and evidence remain educational synthetic material. No private implementation, provenance, or research records are transferred.

```sh
node verification/contracts/review_adapter.cjs --expected-commit "$(git rev-parse HEAD)" --out /tmp/genesis-review-public.json
```

[Local evidence summary](LOCAL-EVIDENCE.json) records the exercised disposable checkout (not the remote commit), runtime versions and report hashes; the CI run retains the full regenerated reports. Wrong expected commit failed without creating a report.

## Holds and review handoff

Independent reviewers should reproduce exact commits and inspect raw outputs, construct their own duplicate-key, schema-drift, scope/purpose/version, denial precedence, expiry, false referral, digest, and recurrence controls. Challenge the assumption that a restricted fixture and an existing review projection express the same semantics. Investigate actual identity and consent authentication, privacy leakage and deletion, authorization isolation, broader transformations, crash recovery, accessibility, and runtime integrations separately. No operational privacy/security assurance, release approval, verified superpowers, or claim of sentience follows from these synthetic checks. Do not merge solely on this work.

A bounded fictional-source intake may resume after this scoped foundational work and its independent review checkpoint; any source-derived implementation requires its own provenance, risk assessment, simulation, regression and independent verification. Real-world harm, weapons, military uses, coercion and unauthorized surveillance remain prohibited. Prior reviews, unresolved findings and release gates remain intact.


## Compatibility qualification v1 — Grok review reconciliation (2026-12-22)

The existing review adapters remain the only evaluators. [compat-spec-v1.json](compat-spec-v1.json) is a small machine-readable closed result specification, not a general-purpose JSON Schema engine. It fixes contract version, corpus SHA-256, normalized report SHA-256, exact required report/row fields, level labels, row count and disposition counts. The validator checks value types, per-row identity/digest invariants, no extra fields, uniqueness, and zero authority; it refuses unexpected revisions, absent runtimes, dirty tracked checkouts and wrong fixture or result digests. Canonical result bytes are sorted-key compact ASCII JSON, preserving array order. No raw review payload or free-text reason is exported in the compatibility summary.

Both editions independently enforce the **same** pinned normalized report digest. This gives deterministic expected-result parity without a cross-repository token, private-to-public transfer or another Love Gate. A maintainer must still compare the exact spec pins across both draft PRs when modifying the contract; two independently edited locks could otherwise diverge. The lock is neither a signature nor trusted approval. Historical replay pins are unchanged. Reports include the tested commit and edition; the workflow retains compatibility output and negative-control logs.

Public path enforcement checks tracked file names for prohibited private implementation/storage/credential paths and checks an explicit contract-export file allowlist. This is **not** an exhaustive secrets, content, dependencies, Git history or runtime isolation scan. No new access or release rights are created.

Reproduce from a clean exact-revision checkout after executing the existing adapter instructions:

```sh
node verification/contracts/compat-test.cjs /tmp/genesis-review-public.json "$(git rev-parse HEAD)"
node verification/contracts/compat.cjs --edition public --expected-commit "$(git rev-parse HEAD)" --report /tmp/genesis-review-public.json --out /tmp/genesis-compat.json
```

Local development evidence: disposable fixture revision `c7e69b0b0f25e89b514e31f497c72fc41923ed5ff2339a66aea5b8387388fed9` (not the remote PR head); all 20 compatibility controls passed, including drift, unauthorized flags, unknown/missing/duplicate/reordered rows and restricted public path names. All 328 vectors per declared runtime passed; normalized report SHA-256 `c58aa7b815b0c15d706ff3bb13c814f05ac0a1304fc3869074efa11188ef5653`. The existing explicit regression lanes also passed (16/16); no historical input pins were rewritten. Fresh CI evidence is tracked at the resulting PR head.

Independent reviewers should reproduce at the exact final revision, independently challenge the pin and reduced schema, confirm actual public-tree isolation without transferring private content, and review enforcement at the main-branch release gate. No new branch-protection configuration, native-browser acceptance, independent assurance or release granted.


## Requirements-derived oracle (2026-12-22)

`oracle.py` derives 328 normalized results from serialized inputs, without reading the fixture expectations or importing the runtime decision tables. Changing fixture annotations in memory does not change its derivation. It separately constructs 1,920 category combinations plus six malformed-wire cases. `oracle-check.cjs` challenges the JavaScript adapter; the private Python adapter is additionally challenged with `--master`. The public oracle is test-only and imports no private runtime. CI retains summaries; vectors are synthetic, temporary, and never an authorization. These are **same-author development tests**, not independent review or proof of the completeness of the requirements. Independent reviewers must derive their own expectations and challenge assumptions, precedence and malformed-wire handling at the final exact commit.


### Grok F-02/F-06 — focused adverse combinations

The existing 1,926 requirement-derived cases are preserved; 64 additional cases (eight per level) exercise duplicate conflicting scoped evidence, simultaneous consent expiry and denial, wrong-operation denial, structurally invalid assurance, nested duplicate keys, revoked consent with missing evidence, prohibited purpose with foreign consent, and complete current review. Each expected disposition is specified separately from the oracle and all 1,990 outputs must be non-authorizing. The original 328 golden rows, normalized digest and historical qualification pins remain unchanged. This is additional same-author development evidence, not organizational independence.
