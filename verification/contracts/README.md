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
