# Delivery roadmap

Approved release destination and M0 frontier: [complete Quốc Chiến release](../plans/hegemony-release.md). Current requirements and native issue relationships live in the linked release specification/map; a completed library checkpoint is not a playable-release certificate.

Current M0 evidence: [local session/Slash/Jink contract](../engine/prototype-session.md) and its [pending decision checkpoint](../reviews/2026-10-23-hegemony-m0-pending-jink.md). M0.2's contract is accepted/closed; manifest M0.1 and prototypes M0.3/M0.4 remain open. The [local service-clock slice](../reviews/2026-10-26-hegemony-m0-service-clocks.md) now covers independent saved deadlines excluding downtime and bounded automatic pending decisions. The [separate local PostgreSQL proof](../reviews/2026-10-26-hegemony-m0-postgres.md) now exercises SQL persistence/recovery and writer fencing. The [explicit-Leave bot handoff](../reviews/2026-10-26-hegemony-m0-permanent-bot.md) now covers permanent fixture bot ownership, revoked human rights and human-only room lifetime. The immediate frontier is broader request/bot ownership integration and hosted-provider proofs after authorized provisioning, with measured timing precision. Remaining library phase/turn work below belongs to the wider release route, not an instruction to bypass the current M0 slice.

## Engine

See the [current Hegemony port plan](../plans/hegemony-port.md) for completed library boundaries and remaining production gates. Parts 4y/4z provide the [SkillCard envelope](../engine/skill-card-on-use.md) and [shared GameRule/resources/effects](../engine/skill-card-execution.md). Part 4aa adds the [normal Room wrapper and authoritative Play/targetful response-use gateway](../engine/room-use-and-admission.md). Parts 4ab.1/4ab.2 add [MethodUse/MethodResponse CardAsked/provide/acquisition/retry and distinct execution](../engine/direct-card-use.md). Part 4ab.3 adds [None/Discard and normalized retrial/Guicai/Guidao composition](../engine/retrial.md). Part 4ab.4 adds [actual SinglePeach/Room rescue composition](../engine/single-peach.md). Part 4ac adds [Room judgment](../engine/judgment.md) and [draw/recycling/reservations](../engine/draw-pile.md). Part 4ad adds [batch/player drawing](../engine/card-drawing.md) and [Draw-phase orchestration](../engine/draw-phase.md) with real free-chain composition. Part 4ae adds [global GameStart/initial dealing](../engine/game-start.md) and [luck-card state/manual transfers](../engine/luck-cards.md). The later [M1.2 owner](../engine/startup-owner.md) composes initial winner/global/player startup for a supplied profile. Next scope is full phase/turn and native cleanup, then complete package/live application integration. These checkpoints do not enable production SkillCards.

## Knowledge migration

Canonical requirements: [spec #10](https://github.com/chuongphong12/Sanguosha-vn/issues/10). Approved dependent slices: [curation #11](https://github.com/chuongphong12/Sanguosha-vn/issues/11), [subtree #12](https://github.com/chuongphong12/Sanguosha-vn/issues/12), [bootstrap and checkout #13](https://github.com/chuongphong12/Sanguosha-vn/issues/13), [validation and provisioning #14](https://github.com/chuongphong12/Sanguosha-vn/issues/14).

The curation baseline is in [metadata](../source-baseline.json), and every old tracked document is accounted for in the [migration manifest](../research/migration-manifest.json). The source baseline identifies inspected input, not a claim that all later changes remain covered. Publication status and executed migration checks belong to the migration checkpoint, not this durable rules index.

Current response-family evidence: [MethodResponse through fixture ArcheryAttack](../reviews/2026-10-27-hegemony-m0-method-response.md). This keeps MethodUse/Slash distinct, adds no full package/Nullification or full turn, and does not close M0.3/M0.4.

Internal integration progress: [match authority](../engine/match-authority.md) consumes setup into one Room; [M1.2 startup ownership](../engine/startup-owner.md) now composes initial winner/global/eligible-player startup using two static registries. The [checkpoint](../reviews/2026-10-28-hegemony-m12-startup-owner.md) records actual checks and remaining full phase/turn/native-cleanup work. These explicitly authorized internal slices run alongside open M0; neither M0/M1 nor production enablement is complete.

Current internal dependency: [Scheduler unwind/yield](../engine/scheduler-unwind.md) and [M1.3.2 real core catches](../engine/core-interruption-cleanup.md) are complete at their checkpoints; [accepted B scope](../specs/hegemony-turn-unwind.md) now has completed phase lifecycle/cleanup as checkpoint3; M1.3.4a now supplies turn/recovery roots, while core phase bodies and match v3 remain M1.3.4b–5. Current M0/M1.2 consumers have not opted in. This does not close release gates.

The later [M1.3.3a phase lifecycle](../engine/phase-lifecycle.md) was validated separately; M1.3.3b now completes its required GameRule cleanup before the later normal-turn/recovery and match-v3 checkpoints. No release gate is closed by this library slice.

[M1.3.3b cleanup](../engine/phase-cleanup.md) now completes M1.3.3 as a library checkpoint. [M1.3.4a turn roots](../engine/turn-order.md) now implement the bounded turn/recovery library; next is M1.3.4b remaining core bodies, then M1.3.5 match v3; full release gates are unchanged.

[M1.3.4b.1 RoundStart/Judge](../engine/phase-bodies.md) now implements the first core-body slice and a single Proceeding bridge; [M1.3.4b.2 Play](../engine/play-phase.md) now supplies activation/admission/Room/free-chain; [M1.3.4b.3 Discard](../engine/discard-phase.md) adds the remaining library body; full composed-turn proof and M1.3.5 aggregate match ownership still block complete acceptance. No release scope is reduced.

[M1.3.4c bounded composed-turn proof](../engine/composed-turn.md) now exercises the library together in13 integration tests. It is not a complete match or full M1.3.4 acceptance across native packages; next is M1.3.5 aggregate ownership and real setup-to-terminal scenarios.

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
