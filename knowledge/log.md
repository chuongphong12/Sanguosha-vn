# Knowledge maintenance journal

Append entries for authorized ingest/lint work: date, operation, source IDs, affected pages, checks actually performed and unresolved findings. Read-only queries are not logged here. Earlier checkpoint reports remain in [reviews](reviews/README.md); this journal does not invent retrospective ingest history.

## [2026-10-24] ingest | Maintenance schema and GameStart source pilot

- Input knowledge snapshot: `c471bbe0e020be55750691365e54a3cf911b715a`. User approved schema, source registry, journal, scoped supersession and evidence-backed relations after the Karpathy/v2 assessments.
- Sources: `pattern.karpathy`, `pattern.rohit.v2`, `native.gamerule.game-start`, `web.game-start`, `web.game-start.tests`, `knowledge.game-start.research`, `knowledge.game-start.review`, `knowledge.rules-authority`.
- Changes: [maintenance schema](AGENTS.md), [registry conventions](sources/README.md), [source registry](sources/registry.json), [GameStart evidence navigation](engine/game-start.md) and the [README catalog](README.md). Existing contract prose and game/native baselines remain at their recorded revisions.
- Scope: direct reading of native/web GameStart guard/order, source citation mapping, and registration of the historical research/review as such. Existing reported tests were not re-executed. No full-page, full-match, production or whole-corpus correctness certification follows.
- Open coverage: other contracts retain their existing citations; no full claim catalog, business-owner assignment or demonstrated supersession is fabricated. Historical Windows Temp receipts are not newly published. Runtime MCP, ACL, scheduling, search and budget enforcement are outside this documentation change.
- Validation: JSON parsing, unique IDs, source/page references, relation vocabulary/endpoints/evidence and pilot game/native applicability passed (8 sources, 1 scoped page, 7 relations). All 8 pinned raw sources returned HTTP 200; registered source line ranges were within the retrieved files.
- Navigation: 87 Markdown pages / 382 inline relative path links checked; 0 missing file targets and 0 pages without inbound inline Markdown links (excluding root README). This check does not validate every heading anchor or every external URL. Changed/new Markdown and JSON passed whitespace checks.
- Graph limitation: GitNexus has no index for this documentation repository. Direct reference inspection and the scoped diff establish that no function/class, game source, executable configuration, lock or subtree changed; no graph safety or runtime test result is claimed.

## [2026-10-26] ingest/lint | Reconcile M0 and maintenance knowledge

- Inputs: current M0 knowledge `0204d2a3feb1cdebf549aa9400862018a10a060a`, schema `142c391e371430454114e61faebeb040e637429c`, game delivery `da4b78aa57d64d02008683e47c26ddbb943be7ed` and unchanged runtime code `bc3ceb996054cf6fc42f0204f553bf279e13899b`; native pin remains `ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f`.
- Merged the schema additively, preserving M0 ADRs/research/plans/data/reviews. Added [local session knowledge](engine/prototype-session.md), current navigation/frontier corrections and the explicit game-lock query route. Added immutable `web.m0.*.bc3ceb9`, `web.production.*.bc3ceb9`, `knowledge.m0.pending-jink.0204d2a` and `knowledge.m0.release.0204d2a` source records; retained older GameStart identities and historical scopes.
- Checks and findings: [2026-10-26 maintenance checkpoint](reviews/2026-10-26-knowledge-refresh.md). The full Markdown inventory and its pointers are examined; registered applicability remains limited to GameStart and the bounded session contract. Historical gameplay test results are attributed, not newly executed. No game function/class, package/lock dependency, native source or production registration is changed.
- Official hosting documents were accessed again for the [dated refresh](research/2026-10-26-m0-hosting-refresh.md), keeping the earlier investigation's date intact. These mutable provider citations are outside the scoped registry and require another check before provisioning.
- Open: M0.1/M0.3/M0.4, durable service-time clocks, automatic bot execution/ownership, other requests, external store/provider, full manifest/media/strength/load and release gates. No paid resource or production deployment is introduced.

## [2026-10-26] ingest | M0 service-time clock slice

- Input knowledge `0b57dd50eccf3e5920636830346265267be62e97`; inspected game `fbe60f6b911956d2b432840f0cfe8970218acd35` against fixed base `c075cbd7909393ba552b5a56fceaa5b41597198a`; native pin unchanged. Added immutable `web.m0.*.fbe60f6` source IDs while retaining every older source identity and GameStart scope.
- Updated [session contract](engine/prototype-session.md), architecture/overview, port/release/roadmap navigation, source baseline and scoped registry applicability. Preserved older reports; the earlier session investigation receives only a current checkpoint pointer.
- Newly executed game checks, separate Standards/Spec reviews and graph resource failure/retry, aggregate CRITICAL risk and extraction limits are recorded in [the service-clock checkpoint](reviews/2026-10-26-hegemony-m0-service-clocks.md). These are isolated local session results, not full-game/native/provider certification.
- Limits: only checkpointed uptime survives crash; no hard one-second precision bound. Other request families, permanent explicit-leave replacement, full autonomous turns, external store/provider, M0.1 manifest/media, competitive strength, representative load and production gates remain open. No native pin, production registration, paid resource or deployment changed.
- Maintenance checks: link/pinned Git object/line-bound and registry lint passed; 28 immutable source IDs, 2 scoped pages and 27 relations resolve. Separate knowledge review caught and corrected a stale README clock-frontier claim. Older source identities remain unchanged; the broader corpus is not thereby semantically certified.

## [2026-10-26] ingest | Separate local PostgreSQL M0.4 proof

- Input knowledge `aeb89418fd73a12cdbf4304e7126897c053a3ecc`; inspected game `816191df12e6b9b5849b727104afd4a350d58ca9` against `48d186896a641c63c9f22051162d7ade0be44810`. Native pin and library/GameStart identities unchanged. Added seven immutable `web.m0.*.816191d` sources; retained earlier source identities and only advanced the bounded session page applicability.
- Updated README/catalog, session/architecture/overview, port/release/roadmap, source baseline, review index and the original session investigation's current-evidence pointer. Older research and checkpoint findings remain at their original scopes.
- Newly executed checks, graph pre-edit CRITICAL/post-edit HIGH with extraction limits, exact reviewed blobs, separate Standards/Spec reviews and local Docker ownership are recorded once in [the SQL checkpoint](reviews/2026-10-26-hegemony-m0-postgres.md). Official PostgreSQL/driver/Neon pooling documents were consulted; no provider account/provisioning, paid resource, production merge or deployment occurred.
- Open: other request families, permanent leave replacement, full autonomous turns, hosted durability/failover/connection-loss acceptance, timing precision, content/media/strength/load and release gates. The SQL experiment does not close M0.4 or establish physical deletion from WAL/backups. Mechanical link/object/line-bound/registry lint passed (104 Markdown pages, 35 sources, two scoped pages, 34 relations); knowledge review corrected stale file-only commit wording and prior clock-evidence attribution. This validation does not certify the broader corpus or hosted behavior.

## [2026-10-26] ingest | Explicit Leave and permanent bot ownership

- Input knowledge `5e40b2aea81a0c94d18383f0bb9b6a62af1f26a0`; game `b00ab435c1c37e982f675a80070c2b5d449a6a78` against `3b546e712fcf31fdb5e5b894d38a8f8eea4d9c51`. Native and library/GameStart pins unchanged. Four immutable `web.m0.*.b00ab43` sources added; earlier source identities retained and only bounded session applicability advanced.
- Updated current session/overview/architecture, README/catalog, port/release/roadmap, baseline, review index and the original session investigation's current evidence pointer. Historical source/review claims remain available at their own revisions.
- Runtime behavior, executed tests, byte/graph verification with retained CRITICAL/HIGH risks and extraction caps, independent Standards/Spec reviews and limits are recorded in [the permanent bot checkpoint](reviews/2026-10-26-hegemony-m0-permanent-bot.md). No engine-library/policy/dependency or production-registration change, account provisioning or paid service was introduced.
- Open: other request families, full-turn and production multi-seat bots/session, content/media/competitive/load acceptance, hosted recovery and timing SLOs. Clock-v3 nullable bot membership does not certify older-code rollback. Knowledge lint passed (105 Markdown pages, 489 relative file links, 39 sources, two scoped pages and 38 relations); review corrected a stale SQL execution caption without rewriting the original evidence. This does not certify the broader corpus or hosted behavior.

## [2026-10-27] ingest | Fixture ArcheryAttack and actual MethodResponse

- Input knowledge `5d34a74dadc773e2c5c0529682a2319b8fb9196f`; inspected game `3c835ce7a4ebdf89e1754d150a3dc31040977e58` against `4f7b68c8389424e5123ef12cd77dd7d92f2aac49`, and pinned native `ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f`. Added nine immutable web source IDs and five native definition IDs; retained all 39 prior identities and the older GameStart applicability.
- Updated bounded session/direct-request knowledge, architecture/overview, README/catalog, port/release/roadmap, source baseline, scoped registry and review navigation. Added [native/caller investigation](research/2026-10-27-m0-method-response.md) and [execution checkpoint](reviews/2026-10-27-hegemony-m0-method-response.md); historical investigations/checkpoints retain their original scopes.
- Fresh regression/typecheck/build, SQL/Chromium execution, separate Standards/Spec source review and final graph comparison are recorded in that checkpoint. The incremental empty-ID graph defect was investigated and fixed by a full rebuild; final risk remains CRITICAL, with extraction limits. No graph all-clear or native runtime differential is claimed.
- Response-v4 intentionally rejects old clock-v3 saves because physical card 2 changed meaning. Start a new scratch file or SQL namespace. Explicit no-Nullification/no-prohibition fixture authorities, other request families, full turns/multi-seat/content/media/competitive/load, hosted recovery/timing and release gates remain open. No library/dependency/production registration, main merge, provisioning or deployment change occurred.
- Independent Standards review found no actionable issues; Spec review caught the missing DamageStruct header attribution for default damage/nature. The pinned header citation/source record now distinguishes declaration defaults from constructor initialization. No runtime change was required.
- Final mechanical lint passed: 107 Markdown pages, 510 relative file links, three heading anchors, 486 pinned GitHub citations/465 line locators, 111 local Git objects, 53 sources, two scoped pages and 52 relations. No missing target/object, duplicate source ID or invalid registry reference was found; production diff is empty. These checks do not validate every semantic claim or external endpoint.

## [2026-10-27] ingest | Internal M1.1 match authority and release frontier

- Input knowledge aaef9e6557f96a3c5215ed5a2f201a4c4fad5618; inspected game 1e705eff4ca1252f0cf771615d5847820a9c8fd3 against 7b3e6c485f49736ecb3433f10bc151259d8d492e, native ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. The user approved approach A/internal M1.1 alongside open M0; this does not reduce the release scope or close upstream acceptance.
- Added [approved scope](specs/hegemony-match-authority.md), [compiled interface](engine/match-authority.md) and [checkpoint](reviews/2026-10-27-hegemony-m1-match-authority.md). Updated affected setup/application scope, navigation/roadmap/baseline and registry; retained every previous source identity and historical applicability. Added seven immutable web and five native sources, and one narrowly scoped reviewed page.
- Newly executed full checks/build, independent source reviews and fixed-head GitHub CI are recorded in the checkpoint. Review findings led to configuration sealing, native hidden-lord correction and declined-luck coverage. Final graph hashes agree; raw CRITICAL/UNKNOWN/capped/excluded evidence remains explicit, including the supplemental uncapped symbol retrieval for the wider foundation PR.
- Production registration, dependencies and existing normalized kernel bytes are unchanged. This is an internal authority/handoff/global-startup slice; full RoomThread startup/turn/unwind, M0 closure, content/media/bot/session/provider/load and cutover gates remain open. PR33 is draft and was not merged.
- Mechanical lint passed: 110 Markdown pages, 536 relative file links, three heading anchors, 499 pinned GitHub citations/472 line locators, 118 local Git objects, 65 sources, three scoped pages and 64 relations. Production/dependency and existing-kernel diffs are empty after excluding the three new internal modules. This validates references and scope checks, not every semantic claim or external endpoint.
- Independent knowledge review corrected the overview's combined seat-count wording: global startup/dealing was tested for 2–10 seats, while accepted/declined luck was tested with the two-seat collection adapter. It also distinguished the unresolved GitNexus impact traversal from context's resolved test reference. No all-seat-count luck, network collection, graph clearance or full-game claim is made.

## [2026-10-28] ingest | M1.2 application-owned startup

- Input knowledge 67956ab2c3a0d03fd8375dcf01ae090212e1b711; inspected game 4cad85771d797f1d960e2faf1f6dcfdb6ac032a4 against 37d6e811d91a77072572205353435f78d51ecff6 and nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Explicit user approval on 2026-10-27 chose A, two static registries/application owner. Source validation/reviews were completed then; publication and this ingest resumed 2026-10-28.
- Added [accepted scope](specs/hegemony-startup-owner.md), [compiled owner](engine/startup-owner.md) and [checkpoint](reviews/2026-10-28-hegemony-m12-startup-owner.md); advanced current match contract, affected navigation/release scope and baseline. Added nine immutable source IDs and one narrow page; retained all 65 prior identities and historical checkpoints/applicability. Existing GameStart/M0 page review pins are unchanged.
- Source checks passed 2,199/92, build and independent 30/30 reviews at exact reviewed bytes. New terminal-condition tests are trusted persistence fixtures with real child operations, not normal complete matches or a new recruitment-prompt proof. GitNexus raw CRITICAL/impact UNKNOWN and extraction limits remain explicit; all three hashes match both indexes.
- Prepared now covers initial winner/global/eligible-player startup only. Generic scheduler/kernel and production/M0/dependencies are unchanged. Full phase/turn/cleanup and M0/content/bot/media/room/provider/load/cutover gates remain open; no new browser/SQL/provider/native-runtime proof or main merge is claimed.
- Mechanical lint passed: 113 Markdown pages, 568 relative file links, three heading anchors, 510 pinned GitHub citations/474 line locators, 130 local Git objects, 74 sources, four scoped pages and 82 relations. Corrected a native getWinner range beyond EOF to lines1058–1151. Production/dependency/existing-kernel differences are empty outside the two application modules. These checks establish reference integrity, not every semantic claim or external endpoint.
- Independent knowledge Standards and Spec reviews each found zero actionable findings across all17 files, including the citation correction. All65 old source records and64 prior relations were retained; old GameStart/M0 applicability remains unchanged. Receipt additions are checked as a final review delta before publication.

## [2026-10-28] ingest | M1.3.1 opt-in interpreter unwind/yield

- Input knowledge551bc994d5092b33f135996eef04dd484ab3bc60, game32d3e5f68b9d07af9ab6e1cb3f1291939094edd8 against37c3d178766e23e4a497e67c9088ff1fc3376b45, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. User chose B and explicitly approved scheduler-owned opt-in unwind and five checkpoints. Added [accepted design](specs/hegemony-turn-unwind.md), [compiled interface](engine/scheduler-unwind.md), [checkpoint](reviews/2026-10-28-hegemony-m131-scheduler-unwind.md), current scheduler/navigation/baseline and three immutable source IDs/one narrow page. Retained all prior source identities, relations and page applicability.
- Fullcheck2216/93, focused56/56, build and two reviews passed at reviewed source tree7571e05a9e91b76038fb3fb8831cfbc8465797e8. Review found two shared metadata guard failures, reproduced and corrected. Default profiles/production remain unchanged. Trace fixtures establish interpreter behavior; real catch bodies are M1.3.2, phases/turn/recovery/match v3 remain M1.3.3–5. No new browser/SQL/provider/full-game/native runtime proof is claimed.
- Graph receipts retain pre-edit CRITICAL typed-interface impact, final raw risk/extraction limits and matching hashes; they are not a safety or completeness certificate. Mechanical reference lint and independent knowledge reviews are recorded before publication.
- Mechanical lint passed:116 Markdown pages,594 relative file links,3 heading anchors,525 pinned GitHub citations/487 line locators,132 local Git objects,77 sources/5 scoped pages/85 relations; no missing object/link or invalid registry endpoint. Production/dependency/other-kernel diffs are empty outside the changed scheduler. Source CI40624482292 passed at32d3e5f with the previous knowledge snapshot; later import heads require separate verification.
- Knowledge Standards found zero actionable findings. Knowledge Spec corrected one execution-scope phrase: the full regression run includes existing M0 Socket.IO loopback tests, while no new M1.3 network proof or standalone browser/SQL/provider/bot-policy run was performed. Final correction is reviewed before publication; historical sources/page scopes remain intact.

## [2026-10-28] ingest | M1.3.2 protected core catches

- Input knowledgecebbdee6204583e2f82cd5a998055ef5c1b28476; inspected game9024429ba89e7a21b090734d51a2d042e85d7928 against5e525b335975726a4d8f09a5a2db0ed9b52daf8f, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Approved B checkpoint2 adds actual damage/CardUsed/Room cleanup; current profiles still freeze. Added [compiled contract](engine/core-interruption-cleanup.md) and [checkpoint](reviews/2026-10-28-hegemony-m132-core-unwind.md), refreshed affected navigation/spec/baseline and registered eight immutable sources/one page/eight relations. Prior source records, relations and page applicability remain preserved.
- Focused306/306 and fullcheck2318/94/build passed. Two source axes corrected three native semantics with RED regressions; final tree3afb1ccd5e0133039081d24c3d1f95b3bfbdaa5c has zero remaining findings per axis. Graph receipts retain raw risk/UNKNOWN/extraction limits and exact hash agreement; they do not establish complete dependency capture. No new browser/provider/native differential/full-match proof or main merge is claimed.
- Mechanical lint and independent knowledge review receipts are added below before publication. Phase/GameRule cleanup, turns/recovery/bodies and match v3 remain M1.3.3–5; full release gates are unchanged.
- Mechanical lint passed:118 Markdown pages,618 relative file links,3 heading anchors,538 pinned GitHub citations/495 line locators,137 local Git objects,85 sources/6 scoped pages/93 relations. No missing object/link or invalid endpoint; production/dependency/other-kernel diff is empty outside the three owners. These checks validate references and bounded scope, not every semantic claim or external endpoint. Source CI40651148311 passed both jobs at9024429 with the preceding knowledge snapshot; import-head verification remains separate.
- Independent knowledge Standards and Spec reviews each found zero actionable findings across all17 files at tree2f9b100f4a8ab2081c516c43c375c3d4da8d880f, including actual lint/CI receipts. All77 old source records,85 relations and five page records/applicability were verified unchanged. This journal receipt is the final reviewed delta before publication.

## [2026-10-30] ingest | M1.3.3a phase lifecycle

- Input knowledgeb6b09c1034c2abfc0948fb2de9778f9267577072, inspected gamee55e15b37b90fa764de21cd2c94b2e488030d6d8 against3cbea1d62b017c6a72e1926bf02419daa810b0b7, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Approved B checkpoint3 is implemented in vertical slices: this adds [phase lifecycle](engine/phase-lifecycle.md) and [checkpoint](reviews/2026-10-30-hegemony-m133a-phase-lifecycle.md); actual GameRule cleanup remains required before M1.3.4. Updated affected navigation/spec/baseline and registered three immutable sources/one page/three relations. Prior source identities, relations and applicability are retained.
- Baseline210/210; finalfocused66/66 including46 new cases, fullcheck2364/95/build and two source axes0 findings at tree276ae13d7a488e81a16992f21ea64a97f02b955b. Native-derived RED fixes retain skip-continue and dead-entry index behavior. Graph evidence retains raw risk/UNKNOWN/caps and byte comparisons; fixtures are distinguished from the actual bounded Draw composition and production. No new full-match/network/provider/native-runtime proof is claimed.
- Mechanical lint and independent knowledge review receipts are recorded below before publication. No main merge, default-profile migration or release enablement occurred.
- Mechanical lint passed:120 Markdown pages/636 relative file links/three heading anchors,541 pinned GitHub citations/496 line locators/139 local Git objects,88 sources/seven scoped pages/96 relations;0 errors. All85 previous source records,93 relations and six page records/applicability remain unchanged. Production/dependency/other-kernel diff is empty outside the new phase owner. Source CI40989733895 passed at e55e15b with the preceding knowledge snapshot; import-head verification remains separate. Reference integrity does not certify every semantic claim or external endpoint.
- Independent knowledge Standards and Spec reviews each found0 actionable findings across15 files and actual lint/CI receipts at tree9ca333be7372fafe877f61a886ccbe4fd9e93c6f. The reused local lint helper's date was corrected to2026-10-30 and rerun with the same counts/0 errors. Historical records and the initial timeout/uncertain contention explanation remain explicit. This journal receipt is checked as a final review delta before publication.

## [2026-10-30] ingest | M1.3.3b GameRule cleanup

- Input knowledge50ed52f7a83ac288cf51db7c6f0c3becab33b117, inspected game652056e30eafd4faa4198e34d86fc9d33adec0c4 against0bc9bb27f2b37958415db14124869faf546376fd, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Approved B checkpoint3 now combines prior lifecycle and [actual cleanup](engine/phase-cleanup.md); [checkpoint](reviews/2026-10-30-hegemony-m133b-phase-cleanup.md) records tests/reviews/graph/resource boundaries. Added12 immutable sources/one scoped page/12 relations; prior sources/relations/page applicability are retained.
- Baseline236/236; focused229/229 includes48 new cases. Fullcheck2412/96/typecheck/build passed before final indexing. Initial five native/validation review findings plus malformed catalogue checks received RED fixes. Final read-only Standards/Spec reviews found0 actionable findings at e93b9a2bac03c0e8e7dc3bf3eab24b0fe65e819d after earlier review workers hit usage limits. Filter implementation, package/request/presentation policies and missing lethal-rescue composition are explicitly bounded; no new network/provider/native-runtime/full-match proof is claimed.
- Mechanical lint and independent knowledge reviews are recorded below before publication. M1.3.4 turns/recovery/bodies and M1.3.5 match v3 remain required; no application/default-profile/production switch or main merge occurred.
- Mechanical lint passed:122 Markdown pages/663 relative file links/3 heading anchors,557 pinned GitHub citations/505 line locators/145 local Git objects,100 sources/8 scoped pages/108 relations;0 errors. All88 prior sources,7 page records/applicability and96 relations are unchanged. Production/dependency/other-kernel diff is empty outside the five new owners and test. Reference integrity does not certify every semantic claim or external endpoint. Source CI41028444507 passed both jobs at652056e with the preceding knowledge snapshot; import-head verification remains separate.
- Initial independent knowledge Standards and Spec reviews each found0 actionable findings across16 files at treef549bf2f0330b8c6fc6a7c3bc217d8d851e6d90a. These lint/CI receipts are the final review delta before publication.

## [2026-10-30] ingest | M1.3.4a turn roots

- Input knowledge54d385d1a7045c78bf25e27de4ac43f265aa71a2, inspected game33f27aa1da6d74d8d50acb7ba1dabdefcbe9f554 againste25f432a76227402037b139088660d94b8f1e630, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Approved B checkpoint4 proceeds in vertical slices: added [turn roots](engine/turn-order.md) and [checkpoint](reviews/2026-10-30-hegemony-m134a-turn-order.md), updated affected current navigation/status/baseline;8 immutable sources/one narrowly scoped page/8 relations added. Preserve all prior source identities/relations/page applicability.
- Baseline111/111, finalfocused147/147 includes36 new tests; fullcheck2448/97/typecheck/build passed before final indexing. Source Standards0/Spec0 findings at tree0f774ed95e402c515af7be460e48c014e6648d69; Spec independently36/36. Trace/presentation fixtures remain distinct from actual phase/Draw/cleanup operations. No new network/provider/native-runtime/full-match proof or main merge occurred.
- Mechanical lint/registry preservation and independent knowledge review receipts are added before publication. Remaining M1.3.4b bodies and M1.3.5 aggregate pumping/classification/restore/projection/terminal/fault ownership remain required; current application profiles still freeze.
- Mechanical lint passed124 Markdown pages/683 relative file links/3 heading anchors,566 pinned citations/511 line locators/148 local Git objects,108 sources/9 scoped pages/116 relations;0 errors. All100 previous sources/8 page records/applicability/108 relations remain unchanged; executable/dependency/other-kernel diff is empty outside the two new modules and test. These are reference/scope checks, not semantic or native-runtime certification. Source CI41032583614 passed both jobs for PR head33f27aa using synthetic merge ff7d94c and preceding knowledge54d385d; import-head success remains separate.
- Independent knowledge Standards and Spec reviews each found0 actionable findings across17 files at tree1005285d307e2fcb13499ac658c80d6664252cc4, including actual lint/registry/source-CI receipts. This journal outcome is the final reviewed delta before publication; no future import success is inferred.

## [2026-11-02] ingest | M1.3.4b.1 RoundStart/Judge

- Input knowledgeed4bb3cc6b226e1f4996c03da57d66c749b0afa0, inspected game2c39ca61f3ede09e86f45e764d4f3a7b414f83f4 against87bfb61b5541260f45aa5d009856dd801a3c14ed, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [phase bodies](engine/phase-bodies.md)/[checkpoint](reviews/2026-11-02-hegemony-m134b1-phase-bodies.md), affected navigation/current scope/baseline and8 immutable sources/one scoped page/8 relations. Prior source identities/page applicability/relations remain preserved.
- Baseline143/143; finalfocused181/181 includes38 new cases. Finalcheck2486/98/typecheck/build passed; source Standards0/Spec0 unresolved ata099d49907d5e8e037ef41d7d66e2d85ed3539ea. Parent/Spec caught native ignore_rule default; RED reproduced the late-disableShow defect and both reveal children were fixed. Package/lord/presentation adapters, native pointer limits, no full-match/native-runtime proof and remaining Play/Discard/M135/release gates are explicit.
- Mechanical lint, registry preservation, source CI and independent knowledge reviews are recorded before publication. No main merge or existing-profile switch occurred.
- Mechanical lint passed126 Markdown pages/702 relative file links/3 anchors,574 pinned citations/516 line locators/151 local Git objects,116 sources/10 scoped pages/124 relations;0 errors. All108 old sources/9 page records/applicability/116 relations are unchanged. Final source CI41379323456 passed both jobs at PR head2c39ca6/synthetic merge dd595fd with2486/98 and42 old warnings, checking preceding knowledgeed4bb3c. Import-head success remains separate. Final source removed one unused test type import; the build's production bytes are unchanged. Mechanical scope/reference checks do not establish semantic or native-runtime certification.
- Independent knowledge Standards and Spec reviews each found0 actionable findings across17 files at treec7299e8c597051d1d18a444b207aeac7ea220d1d, including actual lint/registry/source-CI receipts. This journal outcome is the final review delta before publication; it does not establish future import success.

## [2026-11-03] ingest | M1.3.4b.2 Play phase

- Input knowledge9b251b3d7a2b86a23bdc2614d9bd1a316e99e21a, inspected game1f5a99747619dd78f2f5ed15906c13df4747b798 against8c7b510f62b8aae586e5fa637685c6ec562fd1d7, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [Play contract](engine/play-phase.md)/[checkpoint](reviews/2026-11-03-hegemony-m134b2-play-phase.md), affected navigation/current scope/baseline and7 immutable sources/one scoped page/7 relations. All prior source identities, page applicability and relations remain unchanged.
- Baseline93/93; behavioral REDs preceded implementation. Finalcheck2514/99/typecheck/build passed with42 existing warnings;28 new tests. Source Standards0/Spec0 at treea1fac175c8a77a775acda2feffa6f53794f2a113. HIGH whole-slice graph result, UNKNOWN factory and global extraction limits are explicit; hashes agree across source/GitNexus/CodeGraph.
- Actual phase/admission/Room/movement/free-chain remain distinct from fixture package/surrender/presentation policies. Discard, M135, complete content/matches and all release gates remain open. Main unmerged. Canonical lint/reviews and source/import CI receipts are separate actual checks before publication.
- Mechanical lint passed128 Markdown pages/721 relative links/3 anchors,581 pinned citations/519 line locators/155 local Git objects,123 sources/11 pages/131 relations;0 errors. All116 prior sources/10 pages/applicability/124 relations are unchanged; the game diff contains exactly the four reviewed source/test files. Source CI41568108094 passed both jobs at head1f5a997/synthetic merge341fb27 with2514/99 and42 old warnings, checking preceding knowledge9b251b3. Later import-head CI remains separate.
- Independent canonical Standards0 and Spec0 findings reviewed14 staged files at tree66f8786562492af2e02fb9c3845d942eeb471ef0. The final receipt delta is reviewed separately before publishing; it does not assert later import success.

## [2026-11-03] ingest | M1.3.4b.3 Discard phase

- Input knowledgee3680115f915d32e32c05358fa4b8e1593ef7d47, inspected gamed173185cdddd31bab7c16a79158e43020387c6d3 against48b089bb175e6f0c46315bf4be40b41581c78e1c, nativece4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [Discard contract](engine/discard-phase.md)/[checkpoint](reviews/2026-11-03-hegemony-m134b3-discard-phase.md), current scope/navigation/baseline and10 immutable sources/one page/10 relations; preserve all previous sources/page applicability/relations.
- Baseline223/223, final local check2546/101; build/typecheck passed and two source review axes0 at treece19b182c079de1791d893808df18652e82ec471 after reset/source-fence fixes. Real token cost/movement are distinguished from package/choice/auth/focus/clock adapters. The graph summary, global extraction limits and exact source hashes are in the checkpoint; sole Room writer and composed match-v3 remain required.
- Mechanical lint, independent knowledge reviews, source CI and later integration CI are separate evidence before publication; no main merge or full-match/native-runtime proof is implied.
- Source CI41596777634 passed both jobs at head d173185/synthetic merge c45f8ec with2,546/101 and42 old warnings, checking preceding knowledge e368011. This receipt does not claim later integration-head CI success.

Mechanical lint completed with130 Markdown pages,741 relative file links,3 heading anchors,589 pinned citations,522 line locators and159 local Git objects;0 errors. Registry totals133 sources/12 scoped pages/141 relations preserve all123 prior sources/11 page records/131 relations exactly. These checks establish reference existence and bounded scope, not semantic or native-runtime certification.

Independent canonical Standards and Spec reviews found0 actionable findings after correcting the native forceToDiscard overload locator, review attribution and coverage metadata (reviewed metadata tree6226750d58391a949544bfbc136c122cee116479). This final receipt-only delta is reviewed before publication. Integration-head CI remains a later, separate check.

## [2026-11-05] ingest | M1.3.4c bounded composed turn

- Input knowledge 779f9633b93fe8bc87cf0fe527bd9155e3afee67, game 796e8ed33e9c3f58050114bbc09b68fa25c406dc compared with 438666e117db9e46483c7e78bf8ca4054d6e5a8b, unchanged native ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [composition contract](engine/composed-turn.md)/[checkpoint](reviews/2026-11-05-hegemony-m134c-composed-turn.md), affected navigation/current metadata and one immutable source/page/relation. Prior registry records remain unchanged.
- Baseline109/109;13 new cases; final check2559/102/typecheck passed with42 old warnings. Build used unchanged production bytes before final test-only cleanup. Standards0/Spec0 after resolving skip-test sensitivity by mutation RED/GREEN. Graph incremental blank-ID result was rejected; clean rebuild/limits/hash evidence are recorded in the checkpoint.
- No executable/application profile changed; synthetic package, three seats and one interruption site are explicit. Canonical lint/review and source/import CI receipts remain separate before publication. Main remains unmerged.

## Final pre-publication receipts

Mechanical lint passed132 Markdown pages/756 relative file links/3 anchors,590 pinned citations/522 line locators/160 local Git objects;0 errors. Registry134 sources/13 scoped pages/142 relations preserves all133 previous sources/12 page records/141 relations exactly. Reference/scope checks do not certify semantic correctness or native runtime.

[Source CI41959474706](https://github.com/chuongphong12/Sanguosha-vn/actions/runs/41959474706) passed both jobs at head796e8ed33e9c3f58050114bbc09b68fa25c406dc, synthetic merge9d360f2 into main3cb751449afcd98748a4cebcc54fd5414e5fbce9. It ran2559/102 with0 lint errors/42 old warnings and verified preceding knowledge779f963 offline/upstream. Later imported-head CI is separate.

Canonical Standards0/Spec0 reviewed the13-file draft at f8e1ede4b3641bbbde9349d3898cb5c6c3d4a4ba; this receipt-only delta is reviewed separately before publication. Clean graph returned no affected process steps to inspect; that empty result is not proof of no dependency. Global caps and pre-edit UNKNOWN remain unresolved.

## [2026-11-05] ingest | M1.3.5a trusted turn owner

- Input knowledge 18bac319cffc7964297a7b0ee3c4cf7a22d23206, game 46025ce4653373ecbe3f796bd96093a56c0ee358 against 9235157e2c9ae64d73fe9cc679f8ee9f6cbec605, native ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [owner contract](engine/match-turn.md)/[checkpoint](reviews/2026-11-05-hegemony-m135a-turn-owner.md), affected current metadata/navigation and four immutable sources/one page/four relations. Preserve previous source identities/page applicability/relations.
- Baseline79/79; finalfocused40/40; bounded local fullcheck2586/103/typecheck with42 old warnings. Build passed before only a final unused fixture import removal. Two source axes0 at c8c3f21e after explicit scheduler-rejection RED/GREEN. Failed default-worker timeouts under concurrent workload are recorded separately, not hidden as success.
- The owner is internal and existing application profiles remain unchanged. Graph candidates/property-link ambiguity and extraction caps are explicit. Canonical lint/reviews/source/import CI remain separate actual publication gates.

## Final pre-publication receipts

Mechanical lint passed134 Markdown pages/772 relative file links/3 heading anchors,594 pinned citations/522 line locators/164 local Git objects;0 errors. Registry totals138 sources/14 scoped pages/146 relations preserve all134 previous sources/13 page records/142 relations exactly. These are reference/scope checks, not semantic or native-runtime certification.

[Source CI41966055210](https://github.com/chuongphong12/Sanguosha-vn/actions/runs/41966055210) passed both jobs with its default check configuration at head46025ce4653373ecbe3f796bd96093a56c0ee358, synthetic merge2ef0f84 into main3cb751449afcd98748a4cebcc54fd5414e5fbce9. It ran2586/103 with0 lint errors/42 prior warnings and verified preceding knowledge18bac319 offline/upstream. Imported-head CI remains a later separate check.

Canonical full review at tree5ac45788443cba90b7b228eb44ed4bb212852ce7 found one Standards wording error and0 Spec findings. The contract now states explicitly that Room cleanup applies to TurnBroken/StageChange and GameFinished skips it. The correction at tree13c5f44fe3ae75d6a08e891e44a9e277f0858d85 and this receipt-only delta are reviewed before publication; future integration success is not inferred.

## [2026-11-12] ingest | M1.3.5b trusted startup-to-battle handoff

- Input knowledge 8906647032b254641add0e01d2d5bdc54e8cc3e0, inspected game 1cf3b03c53b54e4b74fc8bf85c52be884fccc122 against d20092745fa4e3e9e98440dbab1e173b8a2825c1, native ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f. Added [handoff contract](engine/match-handoff.md)/[checkpoint](reviews/2026-11-12-hegemony-m135b-handoff.md), affected current navigation/baseline and three immutable sources/one scoped page/three relations. All old registry records remain unchanged.
- Baseline57/57; finalfocused106/106; full lint/typecheck/test maxWorkers2 passed2635/104 with42 old warnings; build passed. Source Standards0/Spec0 at fb4f5ead6dedfc0b2a392f00bd03bff6e9c33aa1. New-slice RED fixes, native constructor citation and graph hash/extraction limits are retained in the checkpoint.
- One Room/scheduler handoff and internal v3 branch do not implement the public v3 controller/restore/projection, native full-match parity or production enablement. Source CI/canonical lint/reviews/import-head CI remain separate publication receipts.

## Final pre-publication receipts

Mechanical lint passed136 Markdown pages/790 relative file links/3 anchors,597 pinned citations/523 line locators/166 local Git objects;0 errors. Registry totals141 sources/15 scoped pages/149 relations preserve all138 previous sources/14 page records/146 relations exactly. These checks establish references and bounded scope, not semantic or native-runtime certification.

[Source CI43172636883](https://github.com/chuongphong12/Sanguosha-vn/actions/runs/43172636883) passed both jobs at head1cf3b03c53b54e4b74fc8bf85c52be884fccc122, synthetic mergefd064ce into main3cb751449afcd98748a4cebcc54fd5414e5fbce9. Default CI ran2635/104 with0 lint errors/42 prior warnings and verified preceding knowledge8906647 offline/upstream. Imported-head CI remains separate.

Independent canonical Standards0/Spec0 reviewed the15-file draft at treeea7e30761157d0aaaebd35418d85bd12cb1b9fe7. This receipt-only delta is reviewed before publishing; it does not assert later integration success.

## [2026-11-13] ingest | M1.3.5c.1 shared scheduler save codec

- Input knowledge6b45f7f28f9e24a58d45721d0645a63719bc84ef; inspected game 9adedb305a364b00eb0e49564dc693058039e21e against c2d4e7eb5069bfcd3143ee736f6b88da9548adbd. User selected shared-scheduler B mechanism; [contract](engine/scheduler-save.md)/[checkpoint](reviews/2026-11-13-hegemony-m135c1-scheduler-save.md) record hooks, envelope checks, synthetic policies, review corrections and pending actual profile/Room/v3 work.
- Final focused130/130, full2712/105/typecheck/build, lint42 prior warnings, source Standards0/Spec0 at455d57670cb9de476807c84a7e8a395a8a5b48cf. Three immutable sources/one page/three relations appended; old registry records preserved.
- Canonical lint/reviews/import/remote CI are distinct delivery receipts; no core package/native full-match or release gate is closed.

## [2026-11-13] ingest | M1.3.5c.2a actual pile save codecs

- Input knowledge5c7f0e1; source 87df5894d23d854736fd51fb8fb5a4fe5fe95d7b, base a68e2236795d5b7d50a2b0b0e13af9528f8038d4. [Contract](engine/pile-save.md) and [checkpoint](reviews/2026-11-13-hegemony-m135c2a-pile-save.md) record four actual codecs, child/abandonment context, C1 valid-boundary correction, fixtures and remaining profile/Room/v3 dependencies.
- Final253 focused,2749/106 full,typecheck/build,42 prior warnings; Standards0/Spec0 at eae8ac8bdc04087191b404bfdf95462c9306a221. Runtime/graph hashes and actual RED corrections retained. Five immutable sources/one scoped page/five relations append without rewriting old registry identities.
- Source CI/canonical review/imported-head CI remain separate; no whole Room/profile/native/full-match or release gate is closed.

## [2026-11-16] ingest | M1.3.5c.2b player-draw recovery

- Knowledge input06664b9; inspected game 13cd4a2557a8934541d6d4d4aaa009ac63b1c604, base 79c18e6d1caae00d12a9ad395c049781f0c43253. [Contract](engine/player-draw-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2b-player-draw-save.md) record actual parent codec, bounded movement fixture, source review correction and pending aggregate gates.
- Baseline72/3, finalfocused190/5 (41new), full2790/107/typecheck/build, lint42 prior warnings. Source Standards0/Spec0 at a1b22d2e728909b4a66927aa504576ed2942f20a; prior callback/interpreter preservation and graph hashes verified. Initial overlapping reform RED failures are distinct from final full-suite success.
- Two immutable source identities/one page/two relations append; prior registry records remain unchanged. Canonical lint/reviews/publication/imported-head CI are distinct gates. PR33 remains draft.

## [2026-11-16] ingest | M1.3.5c.2c movement recovery

- Input knowledge d096694db87e83da409dc588d7775ad00dc9fbb9; inspected game 86dab10c58d808db8acf6adaf45d0221702da392, base e263cf9122b440ffc14e65e2b92c225216b7b4a6. [Contract](engine/movement-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2c-movement-save.md) record actual codec, retained-packet review fixes, fixtures and remaining aggregate gates.
- Baseline73/3, finalfocused153/5 (44new), finalfull2834/108/typecheck/build, lint42 prior warnings; source Standards0/Spec0 at f53bb338bd80647f0a7cd4a0369771e37a1d4e93. Existing runtime/preflight/helper/interpreter AST/hash evidence is preserved.
- Three immutable sources/one page/three relations append without rewriting prior registry identities. Canonical lint/reviews/publication/imported-head CI remain separate delivery gates; PR33 stays draft.

## [2026-11-16] ingest | M1.3.5c.2d fill-hand recovery

- Knowledge input b62250fa6d044d98ddc54550d9d5ee545c9f6d4f; source f9046375c483881079b853935d988fd0bd056b5e, fixed base 51c584cc12eb9afff72ddf4b4f90a21022755219. [Contract](engine/fill-hand-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2d-fill-hand-save.md) record opt-in deficit snapshots, draw validation seam, unchanged legacy cursor, fixtures and pending aggregate gates.
- Baseline231/4, finalfocused261/5 (30new), full2864/109/typecheck/build; lint42 prior warnings. Source Standards0/Spec0 at bba7b477bb0e25143e3d30edb4b845a71c8059b1. UNKNOWN factory impact is supplemented by CodeGraph and actual imports, not dismissed.
- Two immutable sources/one page/two relations append without changing previous identities. Canonical lint/reviews/publication/imported CI remain separate; no production gate closes.

## [2026-11-16] ingest | M1.3.5c.2e kill-player recovery

- Knowledge input 1fa96e73453837310a507e2b606b17b5afaf272e; inspected source 9bb63cf979f7f21060c8f23225d0bf6657399c96, base 5a4ab37871eede44877705c604a277d10d24b535. [Contract](engine/kill-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2e-kill-save.md) record the actual owner codec, captured progress, preserved execution and fixture/aggregate limits.
- Baseline218/3, finalfocused253/4 (35new), full2899/110/typecheck/build, lint42 prior warnings; source Standards0/Spec0 at 01f7fb5cb05eecc9751d3b1814d591fd1f169431. CRITICAL execution impact was warned; runKill AST and emitted scheduler remain equal to base.
- Two immutable sources/one page/two relations append without rewriting earlier identities. Canonical lint/reviews/publication/imported CI remain separate; no production gate closes.

## [2026-11-16] ingest | M1.3.5c.2f free-chain recovery

- Knowledge input 6164a8cccc4db4a1d58b496e4578a48e9374a9bd; source 2e1972108e11873338468a20dc28ca9a4f896a65, base 8382cd6cb5c37b2174182fc00a37a4db23133226. [Contract](engine/free-chain-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2f-free-chain-save.md) record opt-in captured surrender, preserved legacy format, actual reward/kill recovery and fixture/aggregate limits.
- Baseline202/3, finalfocused271/5 (34new), full2933/111/typecheck/build; lint42 prior warnings; source Standards0/Spec0 at 544e0d23ae01b4ab894791f88ef29c7530dd3dea. Award AST/scheduler equality and matching dual-graph hashes retained; factory UNKNOWN remains explicit.
- Two immutable sources/one page/two relations append without rewriting prior identities. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-16] ingest | M1.3.5c.2g Draw-phase owner recovery

- Input knowledge 7a1e41fda365f568a17d5246a98869e2cd71d857; source 2da345ba350dbcdada28d8504fcd623a86725bdc, base 70b9fb9db9472085e4c8bdfa2fcce490550e0993. [Contract](engine/draw-phase-save.md)/[checkpoint](reviews/2026-11-16-hegemony-m135c2g-draw-phase-save.md) record captured children/counts, delayed live integer validation, actual drawing/drains/death and fixture/bridge limits.
- Baseline95/3, finalfocused174/5 (44new), full2977/112/typecheck/build; lint42 prior warnings; source reviews0/0 at d037aca25fbe37da6464aa3b70a86cc88417f26a. Preserved callback AST/scheduler and matching dual-graph hashes; factory UNKNOWN remains explicit.
- Two immutable sources/one page/two relations append without rewriting prior identities. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-18] ingest | M1.3.5c.2h shared GameRule bridge recovery

- Input knowledge a1f89db44a5e9c2ef2fb65516e8d8b8d1b92cc0f; source d2e6a6d279b74f4f5d3a47ca6046bf2f86356511, base 1cb2d5ecc1050127dbac0fe76ce715f40617dc8d. [Contract](engine/game-rule-save.md)/[checkpoint](reviews/2026-11-18-hegemony-m135c2h-game-rule-save.md) record pure occurrence/child validation and actual Draw recovery, with explicit wrapper fixture/aggregate limits.
- Baseline476/7, finalfocused509/8 (33new), full3010/113/typecheck/build; lint42 prior warnings. Source Spec candidate-target finding was RED-confirmed/fixed; final reviews0/0 at d01eb24f52838b9f7a2696ced7d4ecd4fb492122. Callback AST/scheduler equality and matching dual-graph hashes retained.
- Three immutable sources/one page/three relations append; prior identities remain unchanged. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-19] ingest | M1.3.5c.2i shared Proceeding owner recovery

- Knowledge input 5ec0ec46112c02d34c4438757d99fabb5b907863; source cba5e7dfcb6906b4eb679942c1542aee2dd3693b, base b4b82bcac5e535179764260a3b47a99e1ef73812. [Contract](engine/phase-proceeding-save.md)/[checkpoint](reviews/2026-11-19-hegemony-m135c2i-phase-proceeding-save.md) record opt-in captured dispatch, exact child validation, unchanged legacy format and actual shared bridge/Draw recovery, with explicit other-body fixture limits.
- Baseline115/3, finalfocused147/4 (32new), full3042/114/typecheck/build; lint42 prior warnings; source reviews0/0 at a047ac6e0cdc82d5c0471bcc4aea7a67e15c93b3. Default callback/scheduler preservation and matching dual-graph hashes retained; factory UNKNOWN remains explicit.
- Two immutable sources/one page/two relations append without rewriting previous records. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-19] ingest | M1.3.5c.2j RoundStart owner recovery

- Input knowledge 96065f5876057323dff988a47218ac97784427a2; source 590c161c2d540f87abd1e1319c2f49fc805f6c80, base a39b50b5201bd5c1f98988f69cf15f82dfb65534. [Contract](engine/round-start-save.md)/[checkpoint](reviews/2026-11-19-hegemony-m135c2j-round-start-save.md) record independent opt-in/captured decision/exact acquisition request, unchanged legacy format and explicitly fixture acquisition boundaries.
- Baseline70/2, finalfocused104/3 (34new), full3076/115/typecheck/build; lint42 prior warnings; source reviews0/0 at 7503c9dc946aaa2be33cdea7eb9389da91940654. Default callback/scheduler preservation and matching dual-graph hashes retained; factory UNKNOWN stays explicit.
- Two immutable sources/one page/two relations append without rewriting prior identities. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-19] ingest | M1.3.5c.2k general-show question recovery

- Input knowledge 791f7216fe2447d23a58fa1dc06ca485666cddf9; source d7b6cb0c3ba1a62a880aedbedccb6ec51cec8e89, base e147e4c4156835dfec25ad163e23d3e54f8445d7. [Contract](engine/ask-general-show-save.md)/[checkpoint](reviews/2026-11-19-hegemony-m135c2k-ask-general-show-save.md) record pure mapped-child contracts, saved prompts/decisions/notice and actual question/ChoiceMade composition, with explicit child-fixture limits.
- Baseline72/2, finalfocused164/3 (92new), full3168/116/typecheck/build; lint42 prior warnings. Initial cross-field finding was RED-confirmed/fixed; final source reviews0/0 at 2e6ae78dbf3b48f75079c1e9ee70cff9f9664021. Bounded AST/scheduler receipts and matching dual-graph hashes retained; full raw AST equivalence not claimed and factory UNKNOWN remains explicit.
- Two immutable sources/one page/two relations append without rewriting prior identities. Canonical lint/reviews/publication/imported CI are separate gates. Group1 remains in progress.

## [2026-11-25] ingest | M1.3.5c.2l general reveal owner recovery

- Input knowledge de2a8655cc3df481acd54b3c08ed6167946db4ac; source 4b9a78541c82f36a1348a962fb1567800a708db5, base 9f376b752d95a5e4c4d7fba12747a153d601cdf5. [Contract](engine/show-general-save.md)/[checkpoint](reviews/2026-11-25-hegemony-m135c2l-show-general-save.md) distinguish actual identity/reveal owners from mapped package/presentation fixtures.
- Baseline204/3, focused260/4 (56new), full3224/117/typecheck/build; lint42 prior warnings; source reviews0/0 at e4168748a98afa34ee846038b8afb2dabf33b1bc. Runtime AST/scheduler preservation and matching graph hashes retained; factory UNKNOWN remains explicit.
- Appended2immutable sources/1page/2relations; prior identities preserved. Publication/import/remote CI are separate receipts. Group1 remains in progress.

C2l delivery receipt: source CI45534713885 passed; canonical reference checks0errors (163Markdown/1033relative links/630pinned citations), registry171/27/179 preserved. Draft Standards0/Spec0; receipt-only final delta is reviewed separately before publication/import.

## [2026-12-01] ingest | C2m native preshow/private notice recovery

- User approved A; source 0ce1404f4648c752498beeaca00fc88926a663eb, base c5981119efc91e613797501cfd8b6265ce08c001, input knowledge 6c8af02c84bb3325ee84c4a74a3cff71db0b1e0e. [Spec](specs/hegemony-general-preshow.md)/[contract](engine/general-preshow.md)/[checkpoint](reviews/2026-12-01-hegemony-m135c2m-general-preshow.md) distinguish actual preshow/sink/owners from remaining package fixtures.
-49new cases; focused231/4/full3273/118/typecheck/build; lint42priorwarnings; exact source reviews0/0. HIGH graph evidence, UNKNOWN factory/FTS limitations and all22new-module steps retained.
- Append2immutable sources/1registered page/2relations, preserving history. Canonical delivery/remote CI are separate gates. Group1 remains in progress.

C2m delivery receipt: source PR-merge CI46560097639 passed for head0ce1404; mechanical checks0errors (166Markdown/1057relative links/634pinned citations), registry173/28/181 preserved. Draft Standards0/Spec0; final receipt-only delta reviewed separately before publication/import.

## [2026-12-01] ingest | C2n native general change/refilter

- User approved A; source 049a3f9a5c46690df862d30a016bc426c4f5e2f3, base 09a51ab6fc8a128b2d22142d47993d53fa1b70cd, input knowledge 1d4f981133916f761711983c54ef1b1fe392136e. [Spec](specs/hegemony-general-change-refilter.md)/[contract](engine/general-change-refilter.md)/[checkpoint](reviews/2026-12-01-hegemony-m135c2n-general-change-refilter.md) distinguish actual owners/sink from package/inventory/interruption fixtures.
-80new cases; focused277/4/full3353/119/typecheck/build; lint42priorwarnings; exact source reviews0/0 at 3fb1b5e7dfbe2ce3641283fe7cddf57501961256. HIGH12processes/41complete steps, UNKNOWN/FTS/callback limits and matching dual-graph hashes retained.
- Append4immutable sources/1page/4relations preserving history. Canonical review/delivery and PR-merge CI are separate receipts. Group1 remains in progress.

C2n delivery receipt: source PR-merge CI46580799164 passed for head049a3f9; mechanical checks0errors (169Markdown/1083relative links/642pinned citations), registry175/29/183 preserved. Draft reviews0/0; receipt-only final delta reviewed separately before publication/import.

## [2026-12-03] Internal lifecycle activity

Recorded slot visibility and reveal activity, including the recovery binding and validation limits. [Contract](engine/general-lifecycle-activity.md).

## [2026-12-03] Room inventory restore

Added wrapper and RNG validation to v2 restore and verified saved-format compatibility. [Checkpoint](reviews/2026-12-03-match-room-inventory-restore.md).

## [2026-12-07] Internal battle save reader

Recorded the battle reader and regression tests at game commit `a572b81e6e8932d779dce4bfa156c1686915e81b`. The [recovery spec](specs/hegemony-match-v3-save.md) links to the [checkpoint](reviews/2026-12-07-match-battle-save-reader.md), including graph checks, review and remaining enabled-profile work.

## [2026-12-08] Core battle Room restore

Recorded the shared inventory checks and the core Room decoder at game commit `bc6ea5e8ad6ce79e3fc4e790b1acebc3d12a8081`. The [checkpoint](reviews/2026-12-08-match-battle-room-restore.md) records the handoff and scheduler regression tests, graph checks and enabled-profile work still open.

## [2026-12-08] Normal turn and TurnBroken save codecs

Recorded turn root validation and the scheduler recovery tests at game commit `bd16d8cee5583d58d2c7392f609b5701b66ac910`. The [checkpoint](reviews/2026-12-08-normal-turn-save.md) records validation results and the child codecs still needed for public v3.

## [2026-12-08] TurnStart and phase lifecycle save codecs

Recorded the TurnStart and phase-owner codecs at game commit `d23db725402ea066c2a046e887791ce9c363e3a8`. The [checkpoint](reviews/2026-12-08-turn-phase-save.md) records the fixture boundaries, review and remaining enabled handlers.

## [2026-12-10] Phase-end cleanup and mark sweep recovery

Recorded the cleanup rule, End owner and mark sweeps at game commit `403ab9b9a6cb3342f821e2477f3c30b7531d7ba5`. The [checkpoint](reviews/2026-12-10-phase-end-save.md) records the scheduler recovery tests and remaining cleanup coverage.

## [2026-12-10] Phase-start and phase-changing cleanup recovery

Recorded the Start and Changing cleanup owners at game commit `3c90c7a3ed02bb6668d3655981936489fcfc38a0`. The [checkpoint](reviews/2026-12-10-phase-start-changing-save.md) records the new resume validation and package codecs still needed for public v3.
