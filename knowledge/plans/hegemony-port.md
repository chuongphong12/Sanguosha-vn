# Quốc Chiến port plan

This is the current roadmap derived from the source baseline in [source-baseline.json](../source-baseline.json), not a replay of past session logs. The sole target is the [pinned Quốc Chiến source](../rules/source-authority.md). Keep TypeScript, PixiJS and boardgame.io; replace the old Identity product at the final cutover.

## Foundation already present

| Checkpoint group | Implemented scope                                                                                                                                           | Boundary still requiring integration                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parts 1–2        | Paired setup/projection and identity-domain transitions/relationships                                                                                       | `ready` is setup completion, not battle; injected offers/catalogue need production dealing and authority wiring                                             |
| Part 3           | Serializable trigger scheduler, handler registry and dispatch/resume                                                                                        | Package handlers and network command/timeout policy are external                                                                                            |
| Parts 4a–4h      | Normalized physical movement, packet classification, selected special-card routing and wrapped-card lifecycle                                               | Full package/equipment hooks, transport visibility and interruption cleanup                                                                                 |
| Parts 4i–4o      | Common non-Skill card-use/resource/effect/cancellation and Nullification response/counter contracts                                                         | Live card/package identity, overrides and enabled content                                                                                                   |
| Parts 4p–4s      | Slash/Jink, damage/HP/chain, dying/rescue/recovery, death/burial/reward/victory pipelines                                                                   | Concrete package predicates, commands, phase orchestration and full-match wiring                                                                            |
| Parts 4t–4w      | Careerist recruitment, show/hide/reveal rewards and private visibility/relationship consumers                                                               | Production authority synchronization, package/notification policy and remaining general operations                                                          |
| Part 4x          | Normalized halfmaxhp, companion, firstshow and careerman token methods                                                                                      | Generic SkillCard legality/event/cost/use and response integration before registration                                                                      |
| Part 4y          | Isolated SkillCard onUse envelope, default extraCost, real token-cost composition and serializable event/reveal/movement children                           | Shared execution added in 4z; admission/response and production authorities remain separate                                                                 |
| Part 4z          | Shared SkillCard GameRule/resources/common effects, generic damage/recovery card references and real token cost/use composition                             | Admission/history, distinct response paths and live package/reference/transport authorities remain separate                                                 |
| Post-4z #18      | Raw SkillCard Nullification conversion and own shared-event reloads; original/validated identities retained                                                 | Private package conversion/race authorities remain external; generic Room::useCard and other response paths remain pending                                  |
| Part 4aa         | Normal Room use wrapper/history/conversion/wrapped state and authoritative staged Play/targetful response-use requests                                      | Live package/authentication/network authorities, direct response paths, phase orchestration and native unwind remain separate                               |
| Part 4ab.1       | Direct MethodUse CardAsked/provide/acquisition/validation-null retry, event/movement/finish/after lifecycle and real SlashProceed composition               | MethodResponse and remaining methods/retrial, rescue Room composition, live request/package/notification authorities and native unwind remain separate      |
| Part 4ab.2       | Direct MethodResponse acquisition/provide/retry and CardResponded, independent hand/material snapshots, provision-sensitive cleanup and response after-hook | Remaining methods/retrial, rescue Room composition, actual package callers, live authorities and native unwind remain separate                              |
| Part 4ab.3       | None/Discard, retrial acquisition, shared judge replacement/result and Guicai/Guidao cost/reveal/effect composition                                         | Outer judge flow, other retrial packages, rescue Room composition, live authorities and native unwind remain separate                                       |
| Part 4ab.4       | Fixed SinglePeach → Room use(false), current accepted/raw metadata and actual rescue composition                                                            | Concrete packages/live authorities, outer judge/phase orchestration and native unwind remain separate                                                       |
| Part 4ac         | Room judgment owner/three GameRule stages, actual Fetch/draw/recycle/reservations, portable persisted RNG and real Guicai/Guidao composition                | Batch draw/dealing, other packages, live authority, phase/unwind and production remain separate                                                             |
| Part 4ad         | Batch getNCards, single/multiple-recipient drawCards, actual fill-hand/token composition and normalized Draw phase with three real free-chain boundaries    | GameStart/dealing/luck cards, remaining phases/full turns, transport, live authority and unwind remain separate                                             |
| Part 4ae         | Global GameStart, native limited marks/private deputy view/FirstRound, actual initial drawing and luck-card return/shuffle/redeal                           | Full Room/RoomThread startup, per-player package registration, broadcast/deadline/private transport, remaining phases/unwind and production remain separate |

Later rows supersede earlier rows' then-pending boundaries. These checkpoints complete their stated library slices. They do not certify every native package, a production battle or a full-match E2E run. Current architecture and privacy boundaries are described in [architecture](../engine/architecture.md).

## Next dependency and remaining work

The user approved the [complete-release destination and M0 route](hegemony-release.md) on 2026-10-22. The unified session/room contract was accepted at Q31 and its M0.2 ticket is closed. Manifest/asset M0.1 and bot/storage M0.3/M0.4 remain open. The [local session/Slash/Jink tracer](../engine/prototype-session.md) has bounded operation, private prompt and crash-recovery evidence; its [service-clock slice](../reviews/2026-10-26-hegemony-m0-service-clocks.md) now persists independent deadlines and executes bounded automatic Jink/cancel decisions. The [local PostgreSQL slice](../reviews/2026-10-26-hegemony-m0-postgres.md) now proves separate SQL persistence/recovery and writer fencing. The [explicit-Leave bot handoff](../reviews/2026-10-26-hegemony-m0-permanent-bot.md) now preserves the fixture character and permanently revokes departed-human rights. Next are broader request/bot ownership integration and hosted-provider proofs after authorized provisioning, including measured timing precision. The dependency groups below remain wider implementation scope; do not automatically advance another isolated library operation while treating production integration as already solved. The first small-group release requires the full agreed ordinary-content manifest and complete art/audio, superseding any earlier partial-roster release option.

1. **Complete remaining direct response/rescue integration.** The [post-4z audit](../reviews/2026-10-16-hegemony-admission-audit.md) reproduced [raw SkillCard Nullification conversion gap #18](https://github.com/chuongphong12/Sanguosha-vn/issues/18); see its [bounded repair](../reviews/2026-10-16-nullification-skill-response.md). Part 4aa supplies the [normal Room wrapper and authoritative staged Play/targetful response-use request](../engine/room-use-and-admission.md). Parts 4ab.1/4ab.2 supply [direct MethodUse/MethodResponse acquisition and distinct execution](../engine/direct-card-use.md), including CardAsked, shared provision and validation-null retry; see [4ab.1](../reviews/2026-10-20-hegemony-part4ab1.md) and [4ab.2](../reviews/2026-10-20-hegemony-part4ab2.md) checkpoints. Part 4ab.3 adds [None/Discard and normalized retrial](../engine/retrial.md), including shared judgment replacement/result and representative Guicai/Guidao cost/reveal/effect; see [spec #20](https://github.com/chuongphong12/Sanguosha-vn/issues/20) and its [checkpoint](../reviews/2026-10-20-hegemony-part4ab3.md). Part 4ab.4 adds [actual SinglePeach/Room rescue composition](../engine/single-peach.md), with current metadata and distinct response/Room hooks; see [spec #21](https://github.com/chuongphong12/Sanguosha-vn/issues/21) and its [checkpoint](../reviews/2026-10-21-hegemony-part4ab4.md). Part 4ac adds actual [Room judgment](../engine/judgment.md) and [draw/recycling/reservations](../engine/draw-pile.md), including persisted portable RNG and representative Guicai/Guidao from pending judgment; see [spec #22](https://github.com/chuongphong12/Sanguosha-vn/issues/22) and its [checkpoint](../reviews/2026-10-21-hegemony-part4ac.md). Part 4ad adds [actual batch/player drawing](../engine/card-drawing.md) and the [Draw-phase owner](../engine/draw-phase.md), including actual fill-hand/token composition and three real free-chain boundaries; see [spec #23](https://github.com/chuongphong12/Sanguosha-vn/issues/23) and its [checkpoint](../reviews/2026-10-21-hegemony-part4ad.md). Part 4ae adds [global GameStart and initial drawing](../engine/game-start.md) with [real luck-card state/manual transfers](../engine/luck-cards.md); see [spec #24](https://github.com/chuongphong12/Sanguosha-vn/issues/24) and its [checkpoint](../reviews/2026-10-22-hegemony-part4ae.md). Next scope remaining phase/turn and complete startup/package orchestration. Other retrial wrappers remain separate. Do not collapse these into the targetful request or Nullification race lifecycle. The [response matrix](../research/2026-10-20-part4ab-response-matrix.md), [MethodUse native investigation](../research/2026-10-20-direct-response-native.md) and [MethodResponse investigation](../research/2026-10-20-method-response.md) record distinct semantics. Parts 4y/4z provide the [shared SkillCard execution domain](../engine/skill-card-execution.md). Keep availability/target checks, extra cost, event/cost/use and response legality distinct. Live package/reference/transport authorities and permission gates remain necessary before enabling reward tokens.
2. **Complete core lifecycle composition.** Wire phase/turn progression and remaining normalized behavior, including deferred ImperialOrder/end-of-turn work and general removal/transformation as required by enabled content. Implement interruption/unwind and resource cleanup; test exceptions, consumed events, nested prompts and reload at relevant boundaries. Preserve eager child effects according to the native contract rather than assuming transaction rollback.
3. **Define enabled content and a playable slice.** Pin package/card/general metadata, legal actions, identities and RNG/dealing. Only selectable content with executable handlers and conformance coverage may enter the manifest. Audit package overrides and source discrepancies; any approved departure from native executable semantics must be explicit. The careerist recruitment-bonus discrepancy needs coverage before production enablement.
4. **Integrate the application.** Establish the registered Quốc Chiến boardgame.io state, authenticated moves and continuation responses; synchronize private authorities. Implement reconnect/timeout behavior, projection, local/online/bot consumers and Pixi controls. Drive controls from actual engine contracts and test hidden information across view, notifications and assets.
5. **Validate complete matches and cut over.** Exercise setup through winner with enabled content, multiple actors, invalid/stale/duplicate replies, nested skills, deaths and reconnect/reload. Run source-derived conformance scenarios and native runtime differential tests where claimed. Replace server/client registration, then remove Standard roles/setup/handlers/types and obsolete tests. Old matches/saves require an explicit incompatibility/migration policy.
6. **Port the remaining packages/scenarios in bounded slices.** Each enabled addition gets its own source authority, tests, integration/privacy checks and checkpoint. Report a partial roster honestly; do not label an unported source package supported.

These are dependency groups, not fixed-duration tickets or a claim that six small coding sessions remain. Content breadth and cross-package interactions need specification before a reliable completion estimate.

## Gate before advancing each slice

- Rebuild relevant knowledge from the pinned primary source; define observable acceptance cases and remaining adapters.
- Query GitNexus/CodeGraph before exploring dependencies or editing existing functions. Investigate UNKNOWN and partial/truncated output; report HIGH/CRITICAL impact before edits.
- Start with failing public-boundary behavior tests, implement the smallest change, and validate focused cases, lint/typecheck, full regression and build as appropriate.
- Rebuild both graphs, inspect affected flows and record extraction limits. Obtain separate Standards and Spec reviews, fix findings and revalidate affected behavior.
- Store commands, revision-specific results and limitations once in a checkpoint. Update this roadmap and durable contracts without turning current knowledge into an accumulating test-count log.

The original full-core acceptance set remains required: its 18 conformance scenarios were defined in the baseline replacement analysis. Passing narrow fixtures does not satisfy those complete-core scenarios or establish 100% coverage. Consult the preserved revision-labelled evidence for their exact definitions; do not derive acceptance rules from obsolete Standard audits.

Current response-family evidence: [MethodResponse through fixture ArcheryAttack](../reviews/2026-10-27-hegemony-m0-method-response.md). This keeps MethodUse/Slash distinct, adds no full package/Nullification or full turn, and does not close M0.3/M0.4.

Internal integration progress: [match authority](../engine/match-authority.md) consumes setup into one Room; [M1.2 startup ownership](../engine/startup-owner.md) now composes initial winner/global/eligible-player startup using two static registries. The [checkpoint](../reviews/2026-10-28-hegemony-m12-startup-owner.md) records actual checks and remaining full phase/turn/native-cleanup work. These explicitly authorized internal slices run alongside open M0; neither M0/M1 nor production enablement is complete.

Current internal dependency: [Scheduler unwind/yield](../engine/scheduler-unwind.md) and [M1.3.2 real core catches](../engine/core-interruption-cleanup.md) are complete at their checkpoints; [accepted B scope](../specs/hegemony-turn-unwind.md) now has completed phase lifecycle/cleanup as checkpoint3; M1.3.4a now supplies turn/recovery roots, while core phase bodies and match v3 remain M1.3.4b–5. Current M0/M1.2 consumers have not opted in. This does not close release gates.

The later [M1.3.3a phase lifecycle](../engine/phase-lifecycle.md) was validated separately; M1.3.3b now completes its required GameRule cleanup before the later normal-turn/recovery and match-v3 checkpoints. No release gate is closed by this library slice.

[M1.3.3b cleanup](../engine/phase-cleanup.md) now completes M1.3.3 as a library checkpoint. [M1.3.4a turn roots](../engine/turn-order.md) now implement the bounded turn/recovery library; next is M1.3.4b remaining core bodies, then M1.3.5 match v3; full release gates are unchanged.

[M1.3.4b.1 RoundStart/Judge](../engine/phase-bodies.md) now implements the first core-body slice and a single Proceeding bridge; remaining Play/Discard and M1.3.5 aggregate match ownership still block complete M1.3.4/M1.3.5 acceptance. No release scope is reduced.

## Current Play checkpoint

[M1.3.4b.2](../engine/play-phase.md) now adds the library activation loop and the optional rejected-attempt admission completion. [Checkpoint](../reviews/2026-11-03-hegemony-m134b2-play-phase.md) records28 new tests and source review/graph evidence. Next complete Discard, then M1.3.5 aggregate matches; no release scope is reduced.

## Current Discard checkpoint

[M1.3.4b.3](../engine/discard-phase.md) adds the library token and mandatory hand-discard body. [Checkpoint](../reviews/2026-11-03-hegemony-m134b3-discard-phase.md) records source/reviews/graph evidence. Next establish the composed turn and match-v3 owner; no release scope is reduced.

## M1.3.4c update

[Bounded composed turns](../engine/composed-turn.md) pass in a test-only three-seat synthetic package profile. No existing application/production profile changed; M1.3.5 and the broader accepted content/session/bot/media/load/cutover gates remain open.

## M1.3.5a progress

[Trusted turn owner](../engine/match-turn.md) adds bounded pumping and explicit native unwind classification without changing existing application profiles. Next is v3 handoff/save/routing/projection, followed by actual minimal-profile setup-to-terminal for2–10 seats. This does not reduce accepted scope or close M1.3.5/release gates.

## M1.3.5b progress

[Trusted handoff](../engine/match-handoff.md) now follows the turn-owner slice, with actual setup/dealing/first-turn cases for2–10 seats. It does not complete public v3 create/apply/view/restore, combat-to-terminal or release gates; the accepted scope is unchanged.

## M1.3.5c.1 progress

The [shared scheduler save codec](../engine/scheduler-save.md) implements the first part of the [selected B mechanism](../specs/hegemony-match-v3-save.md). Complete actual profile codecs and aggregate decoding next, then public v3 and actual combat-to-terminal. No release scope is reduced.

## M1.3.5c.2a progress

The [actual pile save subset](../engine/pile-save.md) completes four handler codecs and shared queued-child context. Whole enabled profiles/Room decoding and the public v3/full-match/release gates remain open.

## M1.3.5c.2b progress

The [player-draw codec](../engine/player-draw-save.md) validates actual draw-cards state and acquisition/movement handoffs. It does not complete movement-internal recovery, enabled profiles/Room decoding or public v3/full-match/release gates.

## M1.3.5c.2c progress

The [movement save codec](../engine/movement-save.md) validates actual physical movement and its retained packet boundaries. Player-draw recovery now uses it internally. Remaining handlers, aggregate Room/configuration/root decoding, public v3 and full-match/release acceptance remain open.

## M1.3.5c.2d progress

[Fill-hand recovery](../engine/fill-hand-save.md) now captures the original deficit for opted-in profiles while preserving legacy booleans. Remaining handlers and aggregate Room/configuration/root decoding precede public v3/full-match/release acceptance.

## M1.3.5c.2e progress

[Kill-player recovery](../engine/kill-save.md) now supplies the actual death-owner codec needed before free-chain/Draw-phase recovery. Remaining handlers and aggregate Room/configuration/root decoding still precede public v3/full-match/release acceptance.

## M1.3.5c.2f progress

[Free-chain recovery](../engine/free-chain-save.md) now validates captured reveals and surrender-to-kill handoffs for opted-in profiles. Draw-phase and remaining startup/battle codecs, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2g progress

[Draw-phase owner recovery](../engine/draw-phase-save.md) now validates the actual owner and its child handoffs. Remaining startup/battle/bridge codecs, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2h progress

[Shared GameRule bridge recovery](../engine/game-rule-save.md) now validates actual bridge occurrences/captured children and rejects forged stable target keys. Remaining startup/battle/phase owners, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2i progress

[Shared Proceeding owner recovery](../engine/phase-proceeding-save.md) now validates captured dispatch and composes actual Draw recovery for opted-in profiles. Remaining phase/startup/battle codecs, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2j progress

[RoundStart owner recovery](../engine/round-start-save.md) now validates captured acquisition requests for opted-in profiles. Actual ask-general-show/reveal/lord/notification codecs, Judge/remaining owners, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2k progress

[General-show question recovery](../engine/ask-general-show-save.md) now validates saved prompts/decisions/ChoiceMade/mapped children and composes actual shared owners. Actual show/lord/notification codecs, Judge/remaining owners, aggregate Room/configuration/root decoding and public v3 remain Group1 work. No playable-release gate closes.

## M1.3.5c.2l progress

[General reveal owner recovery](../engine/show-general-save.md) adds the actual show-general codec and real composed question/reveal ownership. Mapped package/presentation, lord/notice/hide and remaining handlers/Room/public-v3/release acceptance remain open.

## C2m progress

[Approved preshow A](../specs/hegemony-general-preshow.md) now has a [real preshow/private sink recovery slice](../engine/general-preshow.md). Other lifecycle child implementations, existing Room bootstrap, complete codecs/Room/public-v3/full-match/release gates remain pending.

## C2n progress

[Approved change/refilter A](../specs/hegemony-general-change-refilter.md) now has [actual owners/private sink recovery](../engine/general-change-refilter.md). Remaining skill/log/lord/hide handlers, complete codecs/Room/public-v3/full-match/release gates remain open.
