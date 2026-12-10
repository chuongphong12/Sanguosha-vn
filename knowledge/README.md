# Sanguosha VN — Quốc Chiến knowledge

Current source-derived knowledge for developers and AI agents porting Quốc Chiến to the [TypeScript web game](https://github.com/chuongphong12/Sanguosha-vn). The selected native authority is **QSanguosha-QuocChien 2.3.43-beta2**, commit `ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f`.

The [source baseline](source-baseline.json) identifies the game revision inspected for this snapshot. Production still registers the legacy Standard 2013 game; paired setup `ready` and normalized operation fixtures do not establish a playable Quốc Chiến match. This repository records the migration target and actual implementation boundaries.

The approved [complete-release plan and M0 route](plans/hegemony-release.md) now govern the first-release scope, bot/media requirements and room lifetime. The linked tracker specification/map own current requirements and dependencies; the normalized library remains at its documented checkpoint until implementation tickets pass their gates.

Current application experiment: the [local session and Slash/Jink contract](engine/prototype-session.md) composes real operations with synthetic fixture authorities. Its [service-clock checkpoint](reviews/2026-10-26-hegemony-m0-service-clocks.md) records independent saved prompt/disconnect clocks, bounded automatic decisions, executed checks and graph limits; the [earlier pending Jink report](reviews/2026-10-23-hegemony-m0-pending-jink.md) remains historical evidence. The [local PostgreSQL checkpoint](reviews/2026-10-26-hegemony-m0-postgres.md) adds real SQL persistence/recovery and writer fencing. The [permanent bot handoff checkpoint](reviews/2026-10-26-hegemony-m0-permanent-bot.md) adds bounded explicit-Leave replacement with revoked human rights. The [MethodResponse/Archery checkpoint](reviews/2026-10-27-hegemony-m0-method-response.md) adds a second real Jink lifecycle in the fixture and response-v4 save identity. M0.3/M0.4 remain open for broader request/bot ownership integration and hosted-provider proofs, including measured timing precision. The [2026-10-26 maintenance review](reviews/2026-10-26-knowledge-refresh.md) records the preceding knowledge reconciliation and its limits.

A separate [internal match authority](engine/match-authority.md) consumes paired setup into one Room. [M1.2 startup ownership](engine/startup-owner.md) now runs the initial winner check, global startup and eligible per-player startup using two static tables. Prepared is still not a playable turn or production game. The [M1.1 checkpoint](reviews/2026-10-27-hegemony-m1-match-authority.md) and [M1.2 checkpoint](reviews/2026-10-28-hegemony-m12-startup-owner.md) retain revision-specific evidence; M0 and full phase/turn gates remain open.

The accepted [M1.3 B route](specs/hegemony-turn-unwind.md) now includes the [scheduler infrastructure](engine/scheduler-unwind.md) and [actual protected core catches](engine/core-interruption-cleanup.md). The [M1.3.2 checkpoint](reviews/2026-10-28-hegemony-m132-core-unwind.md) records102 new tests and source review corrections. The [phase lifecycle](engine/phase-lifecycle.md) and [M1.3.3b GameRule cleanup](engine/phase-cleanup.md) now complete M1.3.3 as a library checkpoint. Current match/M0 profiles still freeze; [M1.3.4a turn roots](engine/turn-order.md) now provide TurnStart/normal/extra/round/recovery as a separate library slice. [M1.3.4b.1 RoundStart/Judge](engine/phase-bodies.md) now provide the first phase-body slice. [M1.3.4b.2 Play](engine/play-phase.md) now adds the activation loop with actual admission/Room/free-chain. [M1.3.4b.3 Discard](engine/discard-phase.md) now supplies token handling and mandatory hand selection as a library slice. Full composed turns and match v3 remain pending.

## Find the relevant contract

| Need                                     | Start here                                                                                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain terms and durable decisions       | [Glossary](CONTEXT.md), [subtree decision](adr/0001-canonical-knowledge-with-subtree.md), [rules authority decision](adr/0002-hegemony-knowledge-authority.md)  |
| Which source defines the rules           | [Source authority](rules/source-authority.md)                                                                                                                   |
| What the web engine implements           | [Engine overview](engine/overview.md), [architecture and production boundary](engine/architecture.md)                                                           |
| Application authority and setup handoff | [Internal match interface](engine/match-authority.md), [approved M1.1 scope](specs/hegemony-match-authority.md) |
| Native startup/table transition | [Startup owner](engine/startup-owner.md), [accepted M1.2 scope](specs/hegemony-startup-owner.md) |
| Setup, hidden information and faction    | [Setup and privacy](engine/setup-and-privacy.md), [general lifecycle and relations](engine/generals-and-relations.md)                                           |
| Opt-in unwind and cooperative work | [Scheduler cleanup interface](engine/scheduler-unwind.md), [accepted five-checkpoint design](specs/hegemony-turn-unwind.md) |
| GameRule cleanup, typed state, temporary skills and ImperialOrder | [Cleanup contract](engine/phase-cleanup.md) |
| Discard token and mandatory hand selection | [Discard phase](engine/discard-phase.md) |
| Play activation and rejected Room attempt handling | [Play phase](engine/play-phase.md) |
| RoundStart reveal and captured Judge resolution | [Phase bodies](engine/phase-bodies.md) |
| TurnStart, normal/extra/round and explicit recovery | [Turn roots](engine/turn-order.md) |
| Phase sequence, skip/insert and direct change | [Phase lifecycle](engine/phase-lifecycle.md) |
| Protected damage/CardUsed/Room interruption | [Core cleanup contract](engine/core-interruption-cleanup.md) |
| Trigger order and persistence            | [Scheduler](engine/scheduler.md)                                                                                                                                |
| Local session, private prompts, clocks and crash recovery | [Prototype session contract](engine/prototype-session.md), [local PostgreSQL checkpoint](reviews/2026-10-26-hegemony-m0-postgres.md), [Leave/bot checkpoint](reviews/2026-10-26-hegemony-m0-permanent-bot.md), [MethodResponse checkpoint](reviews/2026-10-27-hegemony-m0-method-response.md) |
| Movement and card resolution             | [Movement](engine/movement.md), [card use/effects](engine/card-use-and-effects.md), [Nullification/Slash](engine/nullification-and-slash.md)                    |
| SkillCard envelope and shared execution  | [SkillCard onUse](engine/skill-card-on-use.md), [shared execution](engine/skill-card-execution.md), [native boundaries](research/skillcard-shared-execution.md) |
| Room wrapper and authoritative requests  | [Room use and admission](engine/room-use-and-admission.md)                                                                                                      |
| Direct MethodUse/MethodResponse requests | [CardAsked, provide, retry and distinct use/response lifecycles](engine/direct-card-use.md)                                                                     |
| Selection and judgment replacement       | [MethodNone/Discard, retrial and Guicai/Guidao](engine/retrial.md)                                                                                              |
| Judgment and drawing                     | [Room judgment](engine/judgment.md), [draw pile and reservations](engine/draw-pile.md)                                                                          |
| Batch/player drawing and Draw phase      | [Card drawing](engine/card-drawing.md), [Draw-phase owner](engine/draw-phase.md)                                                                                |
| Global startup and luck cards            | [GameStart](engine/game-start.md), [luck-card state and manual transfers](engine/luck-cards.md)                                                                 |
| HP, rescue and terminal flow             | [Damage/rescue](engine/damage-and-rescue.md), [SinglePeach/Room](engine/single-peach.md), [death/careerist](engine/death-and-careerist.md)                      |
| Reveal rewards                           | [Rewards and token methods](engine/reveal-rewards-and-tokens.md)                                                                                                |
| What remains before production           | [Roadmap](roadmap/README.md), [port plan](plans/hegemony-port.md), [initial design baseline](specs/hegemony-engine-baseline.md)                                 |
| Assets and reuse evidence                | [Provenance](assets/provenance.md)                                                                                                                              |
| Free hosting candidate facts | [Original investigation](research/2026-10-22-m0-hosting-options.md), [2026-10-26 official-document refresh](research/2026-10-26-m0-hosting-refresh.md) |
| Why old documents changed                | [Curation assessment](research/architecture-and-provenance-assessment.md), [complete migration manifest](research/migration-manifest.json)                      |
| Historical verification                  | [Evidence index](reviews/README.md)                                                                                                                             |
| Maintain or ingest knowledge             | [Agent schema](AGENTS.md), [source conventions](sources/README.md), [source registry](sources/registry.json), [maintenance journal](log.md) |
| Historical repository design             | [Design investigation](research/knowledge-repository-design.md), [migration specification](specs/knowledge-migration.md) |
| Startup-to-battle transition | [Trusted handoff](engine/match-handoff.md), [turn owner](engine/match-turn.md) |


Code paths in code spans refer to the named game/native repository at the stated baseline. They are not relative links to files in this repository. Historical reports retain their original scope and source identities; their test totals do not certify a later revision.

## Query remotely or maintain knowledge

For a game checkout, use its verified `knowledge.lock.json` revision; do not silently replace it with knowledge `main`. For a standalone query, resolve the requested branch/tag (default `main`) to one full knowledge commit. Read this README, [AGENTS.md](AGENTS.md), [source-baseline.json](source-baseline.json), [source authority](rules/source-authority.md) and relevant linked pages at that commit through GitHub APIs or an available MCP connector. A local clone is optional for querying. Return evidence with repository, commit, path and section/line range; code citations use their recorded game/native revisions.

The existing contracts form the compiled wiki. Immutable external source references provide the raw-source layer; mutable documents need authorized versioned exports when ingested. The schema defines ingest/query/lint. Start new maintenance from the schema and record actual work in the journal. Registry coverage includes scoped GameStart, local session/Slash/Jink, internal match/startup, scheduler/core cleanup, phase lifecycle/cleanup, turn roots, RoundStart/Judge, Play and Discard pages. Consult its page records for the exact applicability; unregistered contracts retain their existing pinned citations.

The hub's query interface supplies evidence for the caller's agent to synthesize. Knowledge writes are a separate reviewed workflow. Remote reads and game subtree imports serve different consumers; the existing subtree decision and import commands below remain applicable to migrated game branches.

## Updating knowledge with the game

This repository is canonical. The game contains an ordinary tracked subtree at `knowledge/` plus a separate `knowledge.lock.json` recording repository URL, full documentation commit and Git tree. A plain clone, ordinary branch switch or worktree checkout includes the matching snapshot on migrated branches. Older branches retain their historical tree. No post-checkout hook, submodule initialization or implicit remote update is involved.

1. Update the relevant contract from the pinned native source and inspected game code. Keep current facts, pending adapters and historical evidence distinct; use the existing game GitHub Issues for requirements/tickets.
2. Validate internal links and source references. Update `source-baseline.json` when the inspected input changes; it is evidence attribution, not an automatic certification of later code.
3. Review and publish the knowledge commit first. In a clean game checkout, run `npm run docs:sync -- FULL_DOCUMENTATION_COMMIT_SHA`. To prepare against a local knowledge checkout, append `--from /absolute/path/to/knowledge-repository`.
4. The sync command fetches only the specified full SHA and creates a squashed subtree commit. Review and commit the changed `knowledge.lock.json` before publishing the related game PR. Keep related source changes and the imported snapshot together in that review.
5. Run `npm run docs:verify` for an offline Git-tree/local-change check and `npm run docs:verify:upstream` to verify that the canonical commit actually exports the recorded tree. A local upstream check can use `npm run docs:verify -- --from /absolute/path/to/knowledge-repository`.

Offline verification checks the lock against the committed snapshot and rejects local subtree edits/untracked additions. It cannot independently prove that a claimed upstream SHA belongs to the canonical repository; the upstream check supplies that evidence. Content equality also does not establish semantic compatibility with later game code. CI performs both checks before publication.

Sync stops on dirty tracked files, local subtree additions, malformed locks, missing commits or mismatched trees. It preserves local work and leaves conflicts for deliberate resolution; it never force-resets files. Ordinary game build/test consumes tracked files and does not fetch this repository. To contribute, edit this repository and reimport a reviewed commit rather than editing the game subtree in isolation.

Publication of a knowledge revision does not establish publication of the corresponding game revision or successful remote CI. Check the named revisions and their actual delivery evidence.

## Latest bounded integration evidence

[M1.3.4c composed core turn](engine/composed-turn.md) now joins the library phase bodies in one three-seat test registry with JSON/yield, extra-turn and explicit recovery evidence. Existing production/M0/M1.2 profiles remain unchanged. Full application/match-v3 and release acceptance remain pending.

## Latest internal turn-owner slice

[M1.3.5a trusted owner](engine/match-turn.md) now pumps the tested turn roots, actual unwind and explicit recovery/fault/terminal classification. Existing match-v2 still stops at prepared. Public v3 handoff/answers/restore/projection and complete matches remain pending.

## Latest internal handoff slice

[M1.3.5b handoff](engine/match-handoff.md) now transfers a completed idle startup candidate into an internal v3 battle branch and validates first turns for2–10 seats. Existing public match-v2/production registration is unchanged; full v3 create/apply/view/restore, combat-to-terminal and release gates remain open.

## Shared scheduler recovery prerequisite

[M1.3.5c.1 shared save decoder](engine/scheduler-save.md) implements the first part of the [user-selected B recovery mechanism](specs/hegemony-match-v3-save.md). Actual profile codecs, Room decoding, public v3 and full-match/release acceptance remain pending.

## Actual pile recovery subset

[M1.3.5c.2a](engine/pile-save.md) supplies four actual pile/game-over save codecs and queued-child/abandonment validation. Complete profile/Room decoding and public v3 remain pending.

## Player-draw recovery subset

[M1.3.5c.2b](engine/player-draw-save.md) adds the actual draw-cards parent codec and 41 tests. Actual movement-internal recovery, remaining profiles/Room decoding and public v3 remain pending.

## Movement recovery subset

[M1.3.5c.2c](engine/movement-save.md) adds actual movement cursor/result codecs; player-draw tests now decode through active movement with no bypass. Complete profile/Room/public-v3 and release gates remain pending.

## Fill-hand recovery subset

[M1.3.5c.2d](engine/fill-hand-save.md) adds opt-in captured-deficit recovery and an explicit draw-adapter validation contract, preserving legacy profiles. Complete handler/Room/public-v3/release gates remain pending.

## Kill-player recovery subset

[M1.3.5c.2e](engine/kill-save.md) adds actual kill-player save validation before free-chain/Draw-phase recovery. Complete profiles/Room/public-v3 and release gates remain pending.

## Free-chain recovery subset

[M1.3.5c.2f](engine/free-chain-save.md) adds captured surrender/save validation and actual reward/kill recovery for opted-in profiles. This advances Group1; remaining phase/startup/battle/Room/public-v3/release gates stay open.

## Draw-phase owner recovery subset

[M1.3.5c.2g](engine/draw-phase-save.md) validates the actual Draw owner and its captured children. Shared bridge/profile/Room/public-v3 and release gates remain open.

## Shared GameRule bridge recovery subset

[M1.3.5c.2h](engine/game-rule-save.md) validates bridge occurrences and captured operation handoffs. Remaining owner/profile/Room/public-v3 and release gates stay open.

## Shared Proceeding owner recovery subset

[M1.3.5c.2i](engine/phase-proceeding-save.md) captures the selected body for opted-in profiles and composes actual shared-bridge/Draw recovery. Remaining owner/profile/Room/public-v3 and release gates remain open.

## RoundStart owner recovery subset

[M1.3.5c.2j](engine/round-start-save.md) captures the reveal-request decision for opted-in profiles. Actual acquisition/reveal codecs, remaining owners/Room/public-v3 and release gates remain open.

## General-show question recovery subset

[M1.3.5c.2k](engine/ask-general-show-save.md) adds actual question/ChoiceMade recovery with pure child contracts and captured notice metadata. Actual show/lord/notification codecs, remaining owners/Room/public-v3 and release gates remain open.

## General reveal owner recovery subset

[M1.3.5c.2l](engine/show-general-save.md) adds actual show-general recovery and composes the real question/reveal owners. Package/presentation child codecs, remaining owners/Room/public-v3 and release gates remain open.

## Native preshow/private notices

[C2m](engine/general-preshow.md) replaces the preshow fixture in a new internal test profile with actual ledger mutation, recipient-only sink/view and save recovery. Other lifecycle adapters, existing Room bootstrap and release gates remain separate.

## Native general change/refilter

[C2n](engine/general-change-refilter.md) adds actual gender/Bianhua/property and in-place initial/final hand/equip filtering with private notices/recovery. The new internal profile still leaves skill/log authorities, Room/public-v3 and release gates separate.

The [slot visibility and reveal activity contract](engine/general-lifecycle-activity.md) describes the internal profile notices and recovery binding.
