# Subjects of knowledge

Kyle Alexander Steen · Founder and original research author · AI-assisted draft · Unsigned

This working index organizes a community shade project. Each discipline supplies one question. The questions are proposals for investigation. No field results are claimed.

| Subject | Named alchemy | Question |
|---|---|---|
| Formal Sciences | Formal Sciences Alchemy | Does the winning site change when ties are resolved differently? |
| Physical Sciences | Physical Sciences Alchemy | How much sunlight reaches the waiting area at peak use? |
| Life Sciences | Life Sciences Alchemy | Which native trees can survive at the selected site? |
| Health Sciences | Health Sciences Alchemy | Who cannot use the proposed shade? |
| Engineering and Technology | Engineering and Technology Alchemy | Does the shadow fall where people wait? |
| Computer and Information Sciences | Computer and Information Sciences Alchemy | Do old map records change site selection? |
| Social Sciences | Social Sciences Alchemy | Whose priorities disappear in an average score? |
| Business and Economic Sciences | Business and Economic Sciences Alchemy | When does maintenance reverse a low initial cost advantage? |
| Law and Governance | Law and Governance Alchemy | Can residents challenge a siting decision without disclosing identity? |
| Humanities | Humanities Alchemy | Which gathering places are missing from official maps? |
| Language and Communication | Language and Communication Alchemy | Do translated shade maps lead to the same destination? |
| Arts and Creative Expression | Arts and Creative Expression Alchemy | Can users distinguish current shade from planned shade? |
| Education and Learning Sciences | Education and Learning Sciences Alchemy | Can learners predict afternoon shade on an unfamiliar block? |
| Environmental Sciences | Environmental Sciences Alchemy | Does the coolest pavement coincide with the busiest waiting area? |
| Earth, Space, and Planetary Sciences | Earth, Space, and Planetary Sciences Alchemy | Does seasonal sun angle move the shadow off the bench? |
| Human Development and Civilization | Human Development and Civilization Alchemy | Can a slower walker reach each shaded rest point? |
| Security and Protection Sciences | Security and Protection Sciences Alchemy | Does a canopy obstruct accessible routes or exits? |
| Transportation and Infrastructure | Transportation and Infrastructure Alchemy | Which stops have the most unshaded waiting time? |
| Agriculture, Food, and Resource Sciences | Agriculture, Food, and Resource Sciences Alchemy | How much irrigation supports usable shade over time? |
| Meta-Knowledge Sciences | Meta-Knowledge Sciences Alchemy | Do apparently independent maps share a source? |

## Learning example: choices and changing evidence
**Formal Sciences:** Two imaginary sites A and B have scores of 4 and 4. Maximizing score alone does not distinguish them. A declared tie rule can select either one, but does not prove its score is better. If the scores change to 5 and 2, the maximum-score choice becomes A regardless of the tie rule.

**Computer and Information Sciences:** Distinguish when a map observation applies from when its correction is recorded. [Bitemporal data](https://www.ibm.com/docs/en/ias?topic=tables-bitemporal) provides a way of representing both application and recording history. For example, a correction learned later may change a retrospective view without changing what was known earlier. [Provenance](https://www.w3.org/TR/prov-overview/) helps describe where information comes from. A changed source should prompt review of dependent conclusions. This example is entirely hypothetical, not field research or a claim of operational software.

## Letter, Symbol and Number Alchemy
These proposed learning perspectives apply across all twenty subjects, without changing their disciplinary boundaries. Written forms represent language; a symbol can change meaning with context (such as "%" in a percentage versus a programming remainder expression); a number expresses a value distinct from how it is written. Preserve exact identifiers, explicit units and evidence context. For example, 1.0 and 1.00 express the same mathematical quantity while retaining different written representations. [Unicode normalization](https://www.unicode.org/reports/tr15/) explains canonical text representations. No claim of universal hidden meanings, field measurements, implemented public functionality or completion of the subjects.


## Learning extension: multiple objectives and versioned observations
**Formal Sciences — Decision Theory.** A choice dominates another if it is no worse on every stated objective and strictly better on at least one (with consistent objective directions). A finite nonempty feasible collection has at least one nondominated choice: repeatedly moving to a dominating choice cannot cycle, and must terminate. For strictly positive weights, a weighted-sum maximum cannot be dominated, since domination would strictly increase the sum. The converse is false: for two objectives to maximize, fictional choices (0,6), (2,2), and (6,0) are all nondominated. The middle choice scores 2(w1+w2), but one endpoint scores at least 3(w1+w2) for nonnegative weights not both zero. A weighted sum can therefore miss a legitimate trade-off. A frontier is a set for human review, not an automatic best decision. Relevant noncompensating feasibility and consent constraints apply first. See [MIT OpenCourseWare multi-objective optimization](https://live.ocw.mit.edu/courses/ids-338j-multidisciplinary-system-design-optimization-spring-2010/f091204b62ab5bb46825829fdedc66cd_MITESD_77S10_lec14.pdf).

**Computer and Information Sciences — Database Systems.** When records have effective dates and recording revisions, first filter by both the intended date and the known-through revision; then choose the applicable version under explicitly defined ordering rules. For example, a map observation effective on day 4 and entered on revision 8 cannot appear in a day-4 query limited to revision 7. Identify missing or withdrawn evidence rather than replacing it silently with an older convenient result. Database reference constraints support structural consistency, not truth or permission. See [IBM bitemporal tables](https://www.ibm.com/docs/en/db2-warehouse?topic=tables-bitemporal). These abstract learning examples extend the two existing questions without claiming field measurements, actual systems, complete subject coverage or operational release.


## Learning extension: crystal structure and energy
**Physical Sciences — Crystallography.** Quartz is crystalline silicon dioxide, whereas a silicon crystal is made of silicon atoms. Material composition and arrangement are distinct. In a conventional diamond-cubic silicon cell there are eight atoms; if its side length is a and molar mass is M, the idealized mass per cubic-cell volume is 8M/(N_A a³). Atoms near edges share with neighboring cells; repeating cell geometry does not mean every real specimen is defect-free. See [USGS quartz](https://www.usgs.gov/media/images/quartz), [NIST silicon reference material](https://www.nist.gov/publications/certification-srm-640f-line-position-and-line-shape-standard-powder-diffraction) and [BIPM SI constants](https://www.bipm.org/en/measurement-units/si-defining-constants/).

**Engineering and Technology — Energy Engineering.** One watt is one joule per second; for known constant power, energy equals power multiplied by duration. An imaginary apparatus using 4 watts for 5 seconds consumes 20 joules; 8 watts for 3 seconds consumes 24 joules, despite finishing sooner. Real comparisons need trustworthy measurement, equivalent useful outputs, the relevant system boundary, uncertainty and safety. Physical materials and software structures are distinct; an organizational analogy is not a hardware capability. These learning examples establish no physical experiment, measured savings, subject completion or operational release.


## Learning extension: regular software structures
**Computer and Information Sciences — Algorithms and Data Structures.** A grid can be stored as a list of every vertex and adjacency or as a rule that generates neighbors within its boundaries. For example, in a rectangular grid, an orthogonal neighbor is one step away along a row or column, provided it remains within the grid. If both representations describe exactly the same graph, they have the same possible paths. See [NetworkX grid graphs](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.grid_2d_graph.html) and [Python graphlib](https://docs.python.org/3/library/graphlib.html).

Repeated rules can save representation space, but reconstructing relationships takes work, irregular exceptions can erase savings, and corruption of a shared rule can affect many components. Test equivalence, boundaries, independent integrity and workload-specific resource use. A crystallography-inspired software pattern is an analogy, not physical crystallinity; memory or timing alone does not establish energy savings. This educational example is not an operational architecture, new capability or release.


## Learning extension: semiconductor hardware and reliable memory
**Physical Sciences / Engineering — Materials and electronics.** Silicon and quartz are distinct crystalline materials with different electrical properties. Semiconductor properties can be changed by introducing selected impurities. Crystal defects include missing atoms and line-like dislocations; a regular crystal is not a guarantee of dependable circuitry. See [MIT semiconductor introduction](https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/a37c73e7fcff4bcb5c5f1177e12d0891_MIT6_012F09_lec01.pdf) and [MIT point and line defects](https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/pages/crystalline-materials/19-point-and-line-defects/).

**Computer Engineering.** SRAM and DRAM are volatile; flash retains data without power. Redundant code bits can help correct limited faults, but neither error correction nor nonvolatile storage guarantees accuracy, authorization or permanent recovery. For example, extended Hamming codes can correct one flipped bit and detect two; larger corruptions may be misinterpreted. See [MIT memory systems](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/) and [Wisconsin memory lectures](https://pages.cs.wisc.edu/~sohi/cs752/Spring2024/Slides/09_memory.pdf).

**Energy Engineering.** Compare energy over equivalent verified work including applicable overhead, rather than equating less storage with less energy. Actual device temperatures depend on heat dissipation and surrounding hardware. See [DOE metering guide](https://betterbuildingsinitiative.energy.gov/sites/default/files/attachments/Data_Center_Metering_and_Resource_Guide.pdf) and [TI thermal metrics](https://www.ti.com/lit/an/spra953d/spra953d.pdf). These educational principles concern conventional civilian electronics; they establish no physical construction, energy savings, operational safety or release.


## Learning extension: memory and reliable restoration
**Computer and Information Sciences — Database Systems.** A backup preserves a recoverable representation of information at a particular state. Lossless compression can reconstruct the original bytes; repeated-block storage can avoid keeping multiple copies of identical blocks but may couple failures across versions. Compare exact reconstructed data and expected current state, rather than assuming that smaller storage or a valid historical copy is safer. SQLite distinguishes transactions and backup operations: [SQLite transactions](https://www.sqlite.org/transactional.html), [SQLite backup API](https://www.sqlite.org/backup.html).

**Engineering — Reliability.** A verified backup does not automatically justify restoring obsolete access or superseded information. Keep current authorization, independent trusted reference, verification, validation and human acceptance distinct. Restoring a separate candidate is not the same as activating it. This educational explanation establishes no operational memory, security assurance, energy savings or release.


## Learning extension: continuity and rollback prevention
**Database Systems and Reliability Engineering.** A backup from an earlier time may be valid yet superseded. Transactions group changes within defined boundaries; separate stores and a separate current-state record need explicit coordination when interrupted. See [SQLite transactions](https://www.sqlite.org/transactional.html) and [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html). Keeping an independently maintained current reference helps distinguish a valid historical copy from the current authorized state. An incomplete update should not silently restore older permissions or withdrawn information. A matching digest alone is not proof of freshness, authority or truth; if all trust references can be replaced together, additional protection is needed. Restoration and activation are distinct. These educational principles establish no production security, hardware trust, tested public recovery capability or release.


## Learning extension: trust and custodianship
**Formal Sciences / Computer and Information Sciences.** Several independently verified approvals can distribute responsibility, but multiple keys controlled by the same person or infrastructure may share a failure domain. Two groups of size q chosen from n participants must overlap by at least max(0, 2q−n). This fact is useful when reasoning about conflicting approvals; preventing conflicts additionally requires defined fault assumptions and consistent behavior. A signature binds a message to a key, not necessarily a person's identity or current permission. Key-sharing schemes have a separate purpose; see [NIST split knowledge](https://csrc.nist.gov/glossary/term/split_knowledge) and [Ed25519 documentation](https://cryptography.io/en/latest/hazmat/primitives/asymmetric/ed25519/). Current revocation, human approval and independent verification remain distinct from backup recovery. This educational explanation establishes no operational trust, consensus, key custody or release.


## Learning extension: human-controlled recovery
**Security and Protection Sciences / Governance.** Recovering account control, confirming a current trusted record and restoring resource data are different responsibilities. Account recovery may use pre-established and risk-appropriate methods of verifying identity; notification and current authorization help identify unauthorized recovery. See [NIST account recovery guidance](https://pages.nist.gov/800-63-4-Implementation-Resources/account-recovery/index.html) and [cybersecurity event recovery planning](https://csrc.nist.gov/pubs/sp/800/184/final). A lost credential should not automatically confer access to old data or revive withdrawn rights. Where independent evidence is unavailable or disputed, sensitive operations should await qualified human review. This educational explanation establishes no implemented identity, operational recovery capability or release.


## Learning extension: Life Sciences
**Cell Biology.** Cell membranes are selective boundaries. Net passive diffusion follows a concentration difference for a permeable solute; active transport can maintain gradients using energy. In a fictional equal-volume two-compartment example with amounts 2 and 6, moving one unit from the second to the first leaves 3 and 5: the total stays eight and the difference decreases. Real membranes require appropriate physical and biological evidence. See [OpenStax passive transport](https://openstax.org/books/biology-2e/pages/5-2-passive-transport) and [active transport](https://openstax.org/books/biology-2e/pages/5-3-active-transport).

**Genetics.** In a simple equal-segregation single-locus example, Aa × aa gives one-half Aa and one-half aa in expectation. How these genotypes map to traits requires further evidence; not all traits follow simple dominance. See [OpenStax laws of inheritance](https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance).

**Ecology and Systems Biology.** Richness and relative abundance are distinct from responses to disturbance. Several providers of one ecosystem function may be vulnerable to the same environmental change. A feedback model also needs quantitative stability analysis; merely opposing a deviation does not guarantee convergence. See [OpenStax community ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), [response diversity research](https://doi.org/10.1890/1540-9295(2003)001%5B0488%3ARDECAR%5D2.0.CO%3B2) and [systems biology primer](https://pubmed.ncbi.nlm.nih.gov/30287586/). Educational examples are not physical or clinical experiments and do not imply that software is alive, that a real ecosystem is predictable, or that an operational system has been released.


## Learning extension: Environmental Sciences
**Conservation and Resource Management.** A resource budget tracks what enters, leaves and remains in a declared boundary during a particular interval. Withdrawn water and water consumed are different concepts; returning water later does not necessarily prevent depletion earlier. See [USGS water budgets](https://www.usgs.gov/publications/water-budget-methods) and [water-use terminology](https://www.usgs.gov/mission-areas/water-resources/science/water-use-terminology).

**Environmental Assessment and Sustainability.** Compare equivalent useful services and relevant stages, including manufacture, operation and disposal, when assessing alternatives. Lower use-phase energy can coexist with greater upstream or water burdens. If an imaginary task requires 0.8 times the prior energy and the number of tasks doubles, total task energy becomes 1.6 times the prior total, before other overhead. See [EPA life cycle assessment](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1016DQ0.TXT), [GHG Protocol Product Standard](https://ghgprotocol.org/product-standard) and [IEA rebound discussion](https://www.iea.org/files/28f84ed8-4101-4e95-ae51-9536b6436f14/Multiple_Benefits_of_Energy_Efficiency-148x199.pdf). Biodiversity and ecosystem contributions also matter ([IPBES assessment](https://www.ipbes.net/global-assessment)); no single numerical score establishes ecological sustainability or equitable outcomes. These educational examples establish no real impact, resource allocation, operational safety or release.


## Business and Economic Sciences — learning note (19 December 2026)

**Opportunity cost and resource allocation.** Choosing how to use limited resources involves alternatives we give up. For instance, with ten available work hours, service A requiring two hours and service B requiring one, producing one more A can mean producing two fewer B when time is binding. Other resource constraints can change this tradeoff. See [OpenStax, Principles of Economics 3e, chapter 2](https://openstax.org/books/principles-economics-3e/pages/2-key-terms).

**Productivity and human assistance.** Output relative to work hours is a measure of labor productivity ([BLS](https://www.bls.gov/k12/productivity-101/content/what-is-productivity/what-is-labor-productivity.htm)). A fictional team producing six verified services in twelve paid hours delivers half a service per paid hour. If a tool frees two hours but those hours and output remain unchanged, that particular rate is unchanged, although more time is available for other chosen work. Include review, learning, rework, operating expenses and quality before assessing benefit.

**Employment and economic sustainability.** The [ILO 2025 update on generative AI and jobs](https://www.ilo.org/publications/generative-ai-and-jobs-2025-update?facet=app&mode=light) underscores worker dialogue; the [OECD job-quality framework](https://www.oecd.org/en/topics/job-quality.html) considers earnings, job security and working conditions. Human dignity, choice, fair pay, accessible learning and safety must not be treated as expendable inputs. Our project aims to assist rather than displace people. These educational examples establish neither real economic or employment impacts nor operational authorization. Existing project restrictions and acceptance requirements remain.


## Social Sciences — learning note (19 December 2026)

**Society, relationships and culture.** Sociology studies interactions and organization across groups and institutions; anthropology examines human life in cultural and other contexts. Cultural practices and norms vary, and people may disagree within groups or belong to several communities. Aggregate patterns cannot establish an individual's traits. See [OpenStax, Introduction to Sociology 3e, §1.1](https://openstax.org/books/introduction-sociology-3e/pages/1-1-what-is-sociology) and [chapter 5](https://openstax.org/books/introduction-sociology-3e/pages/5-section-summary).

**Cooperation and distribution.** Shared resources can require collectively understood boundaries and rules ([Elinor Ostrom, 2009 Prize Lecture](https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf)). For a fictional library with four available workshop seats, one group receiving three and another receiving one produces the same total attendance as a two-and-two split, but a different distribution. Neither necessarily meets legitimate needs. Ask about unmet demand, accessibility, existing commitments and human priorities; different fairness criteria may conflict.

**Participation and social sustainability.** Meaningful access, feedback, transparency, accountability, voluntary participation and respectful disagreement help protect human agency. See [OECD Guidelines for Citizen Participation Processes](https://www.oecd.org/en/publications/oecd-guidelines-for-citizen-participation-processes_f765caf6-en/full-report/component-7.html). A numerical majority does not justify overriding privacy or individual rights. The project's educational examples are not social scoring, real allocations or evidence of measured societal benefits; no operational release or legal decision is authorized.


## Law and Governance — learning note (19 December 2026)

**Rights, law and due process.** The [Universal Declaration of Human Rights](https://www.un.org/en/about-us/universal-declaration-of-human-rights), particularly articles 7–11, addresses equality, remedies, impartial proceedings, and protections against arbitrary detention and unproven criminal guilt. Distinguish international principles, applicable jurisdiction-specific law, organizational policies, evidence and findings. A platform is not a court; this educational material does not state which legal obligations apply in a particular case.

**Legitimate authority and integrity.** The [OECD Public Integrity Handbook](https://www.oecd.org/content/dam/oecd/en/publications/reports/2020/05/oecd-public-integrity-handbook_598692a5/ac8ed8e8-en.pdf) examines impartiality, conflicts of interest, appropriate use of public resources and responsibility. For a fictional shared digital notebook, a person permitted to submit proposed access changes is not necessarily authorized to decide them alone. Meaningful notice, response, independent review, current approval, privacy and avenues to contest mistakes matter. Disclosing a possible conflict is not proof of misconduct.

**Peaceful dispute resolution.** Dialogue, voluntary mediation, and other appropriate review processes can help address disagreements; distinguish them from binding adjudication. Article 33 of the [UN Charter](https://www.un.org/en/about-us/un-charter/full-text) concerns peaceful settlement in the international context. Our project aims to protect human rights and sovereignty without assuming legal power over people. The example is not a legal determination, advice, enforcement mechanism or operational release; existing project protections and holds remain.


## Humanities — learning note (19 December 2026)

**Philosophy and knowledge.** A justified belief can still be mistaken ([Stanford Encyclopedia of Philosophy, Epistemology](https://plato.stanford.edu/entries/epistemology/)). Deductive validity concerns whether a conclusion necessarily follows from assumed premises; it does not establish those premises. Separate observations, hypotheses, arguments, meaning and values; acknowledge uncertainty.

**Ethics and morality.** The [Stanford Encyclopedia of Philosophy, Virtue Ethics](https://plato.stanford.edu/entries/ethics-virtue/) distinguishes character-oriented, duty-oriented and consequence-oriented traditions. These offer different perspectives for discussion, not software algorithms for determining moral worth. An educational tool may help people consider potential benefits and harms, duties and values while respecting consent, privacy, dignity, conscience and human judgment.

**History and interpretation.** Historical inquiry examines who produced a record, when, why, in what context, and what other sources reveal. See the [American Historical Association's professional standards](https://www.historians.org/resource/statement-on-standards-of-professional-conduct/) and the [Stanford Encyclopedia of Philosophy, Hermeneutics](https://plato.stanford.edu/entries/hermeneutics/). Five copies of one fictional diary are not five independent witnesses; a disagreement between records deserves contextual examination rather than an automatic verdict. A record can remain insufficient or contested, and responsible interpretations can change with evidence. These educational examples confer no historical, moral, spiritual or legal authority and no operational release.


## Resource stewardship — allowance and capacity (19 December 2026)

Available capacity, an authorized budget and actual use are different quantities. A quota can constrain a team's aggregate consumption ([Kubernetes Resource Quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/)); accounting practices can assign resource use to responsible groups ([FinOps allocation](https://www.finops.org/framework/capabilities/allocation/)). For a fictional ten-unit budget, reserving four for essential work leaves at most six uncommitted units for ordinary tasks. Unused reservations may be released after reconciliation. A static quota may leave capacity idle; fair and authorized allocation requires context. Reserve enough for required checks and recovery rather than seeking maximum utilization.

Replenishment depends on the actual agreed policy and time interval. A capped rate/burst model such as the [IETF token bucket description](https://datatracker.ietf.org/doc/html/rfc2216) is one educational example, not a universal provider reset rule. Do not assume that available capacity confers permission to spend it. Unknown limits require caution and proposed optional work may be deferred. These examples are not measured resource savings, a provider allowance prediction or an operational scheduler; existing protections and holds remain.


## Language and Communication — learning note (19 December 2026)

**Meaning and context.** Syntax concerns linguistic structure; semantics concerns meaning; pragmatics examines use and interpretation in circumstances ([Stanford Encyclopedia of Philosophy, Pragmatics](https://plato.stanford.edu/entries/pragmatics/)). A phrase such as “put it there” needs a referent and destination. A helpful assistant should ask a focused question when different plausible readings materially change the result, and should never infer authority for consequential actions from wording alone.

**Translation and access.** Language diversity supports participation and cultural heritage ([UNESCO](https://www.unesco.org/en/multilingualism-linguistic-diversity?hub=66911)). Preserve negation, numbers and units, conditions, uncertainty and intended audience when communicating across languages. Word-for-word substitution is not guaranteed to preserve meaning; obtain appropriate human review for important translations. Clear instructions, recognizable labels and accessible content aid understanding ([W3C WAI clear content guidance](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o3-clear-content/)). Concision should not remove essential qualifiers or choices. These educational examples demonstrate neither measured translation competence nor operational capability or release.


## Arts and Creative Expression — learning note (19 December 2026)

**Creativity and expression.** Generating, evaluating and improving ideas are teachable creative practices ([OECD creative thinking](https://www.oecd.org/en/topics/sub-issues/creative-thinking/pisa-2022-creative-thinking.html)). Art communicates through form, composition, rhythm, voice, performance, interaction and context. Aesthetic preferences differ; cultural diversity matters ([UNESCO](https://www.unesco.org/en/diversity-cultural-expression?language=en)). Preserve original expression, respect others' rights and credit sources; ownership and permitted use require separate review.

**Design and accessibility.** The [W3C contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) uses 4.5:1 for ordinary web text with defined exceptions, and [use of color guidance](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) addresses information conveyed by more than color alone. A text color that works on an opaque surface can become hard to read when faded or placed on an image/gradient. Test actual presentation and interactions rather than relying on token checks or color alone. Explore creative alternatives within approved scope, assess meaningful constraints, then refine selected ideas using human feedback. No new emblem, rights, accessibility conformance or operational release is established by this educational note.
