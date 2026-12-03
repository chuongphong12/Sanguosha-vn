# Revision-scoped evidence

These reports preserve particular source snapshots, adapters and executed checks. Read [current engine scope](../engine/overview.md) and the [roadmap](../roadmap/README.md) for present implementation boundaries. Earlier “next” statements and totals are historical.

- [M1.3.3b: GameRule phase cleanup](2026-10-30-hegemony-m133b-phase-cleanup.md)
- [M1.3.3a: phase lifecycle slice](2026-10-30-hegemony-m133a-phase-lifecycle.md)
- [M1.3.2: actual protected core catches](2026-10-28-hegemony-m132-core-unwind.md)
- [M1.3.1: opt-in unwind interpreter and cooperative yield](2026-10-28-hegemony-m131-scheduler-unwind.md)
- [M1.2: native startup owner and two static trigger registries](2026-10-28-hegemony-m12-startup-owner.md)
- [M1.1: one authoritative match, setup handoff and global startup](2026-10-27-hegemony-m1-match-authority.md)
- [M0.3/M0.4: ArcheryAttack and distinct MethodResponse](2026-10-27-hegemony-m0-method-response.md)
- [M0.3/M0.4: explicit Leave and permanent bot ownership](2026-10-26-hegemony-m0-permanent-bot.md)
- [M0.4: separate local PostgreSQL recovery and writer fencing](2026-10-26-hegemony-m0-postgres.md)
- [M0.3/M0.4: independent service-time clocks and bounded automatic decisions](2026-10-26-hegemony-m0-service-clocks.md)
- [2026-10-26: reconcile current M0 knowledge and maintenance schema](2026-10-26-knowledge-refresh.md)

- [M0.3/M0.4: pending Slash/Jink, commit and restart tracer](2026-10-23-hegemony-m0-pending-jink.md)
- [M0.3/M0.4: first executable local tracer](2026-10-23-hegemony-m0-prototype-tracer.md)
- [Release M0: publication and initial research](2026-10-22-hegemony-release-m0-initial.md)
- [4ae: global GameStart and luck cards](2026-10-22-hegemony-part4ae.md)
- [4ad: batch/player drawing and Draw phase](2026-10-21-hegemony-part4ad.md)
- [4ac: Room judgment and draw pile engine](2026-10-21-hegemony-part4ac.md)
- [4aa: Room wrapper and authoritative command admission](2026-10-19-hegemony-part4aa.md)
- [4ab.1: MethodUse CardAsked/provide/retry and direct response](2026-10-20-hegemony-part4ab1.md)
- [4ab.2: MethodResponse acquisition and CardResponded lifecycle](2026-10-20-hegemony-part4ab2.md)
- [4ab.4: SinglePeach and actual Room rescue composition](2026-10-21-hegemony-part4ab4.md)
- [4ab.3: None/Discard, judgment replacement and retrial skills](2026-10-20-hegemony-part4ab3.md)
- [Offer equality: key-order false rejection repair](2026-10-19-offer-equality-fix.md)
- [Knowledge migration: local validation, reviews and publication boundary](2026-10-15-knowledge-migration.md)
- [Raw SkillCard Nullification conversion repair (#18)](2026-10-16-nullification-skill-response.md)
- [Admission/history and response audit after 4z](2026-10-16-hegemony-admission-audit.md)
- [4z: shared SkillCard execution](2026-10-16-hegemony-part4z.md)
- [4y: isolated SkillCard onUse](2026-10-15-hegemony-part4y.md)
- [Initial replacement analysis and complete-core scenarios](2026-10-07-hegemony-engine-replacement-analysis.md)
- [Foundation review](2026-10-07-hegemony-foundation-review.md)
- [Early setup/scheduler/movement/card-resolution checkpoints](early-engine-checkpoints.md)
- [4p: Slash/Jink](2026-10-13-hegemony-part4p.md)
- [4q: damage/HP/chain](2026-10-13-hegemony-part4q.md)
- [4r: dying/rescue/recovery](2026-10-13-hegemony-part4r.md)
- [4s: death/burial/reward/victory](2026-10-14-hegemony-part4s.md)
- [4t: careerist recruitment](2026-10-14-hegemony-part4t.md)
- [4u: general lifecycle](2026-10-14-hegemony-part4u.md)
- [4v: reveal rewards](2026-10-14-hegemony-part4v.md)
- [4w: visibility/relationships](2026-10-14-hegemony-part4w.md)
- [4x: reward-token methods](2026-10-15-hegemony-part4x.md)

Original game paths and blob identities are recorded in the [migration manifest](../research/migration-manifest.json). Machine-local links have been normalized to pinned native references or labelled game paths; original evidence remains recoverable from game history. No new native runtime differential or full-match E2E result is implied by moving these records.

- [2026-10-30 M1.3.4a — TurnStart/order/recovery roots](2026-10-30-hegemony-m134a-turn-order.md): bounded library execution; remaining phase bodies and aggregate match ownership pending.

- [2026-11-02 M1.3.4b.1 — RoundStart/Judge bodies](2026-11-02-hegemony-m134b1-phase-bodies.md): real callers/children with explicit package boundaries; Play/Discard/match integration pending.

- [2026-11-03 M1.3.4b.2 — Play phase](2026-11-03-hegemony-m134b2-play-phase.md): actual admission/Room/movement/free-chain, explicit package/surrender/notification adapters; Discard/match-v3 pending.

- [2026-11-03 M1.3.4b.3 — Discard phase](2026-11-03-hegemony-m134b3-discard-phase.md): real movement/token cost with explicit package, auth, choice, focus and notification authorities; full-match integration pending.

- [2026-11-05 M1.3.4c composed core turn](2026-11-05-hegemony-m134c-composed-turn.md):13 test-only integration cases; fullcheck2559/102; synthetic package and remaining match/release limits explicit.

- [2026-11-05 M1.3.5a trusted turn owner](2026-11-05-hegemony-m135a-turn-owner.md):27 new tests; bounded local fullcheck2586/103; real cleanup/recovery with explicit synthetic and pending application boundaries.

- [2026-11-12 M1.3.5b startup-to-battle handoff](2026-11-12-hegemony-m135b-handoff.md):49 new cases, fullcheck2635/104; internal branch only, full v3/public play and release still pending.

- [2026-11-13 M1.3.5c.1 shared scheduler save codec](2026-11-13-hegemony-m135c1-scheduler-save.md):77 new cases; opt-in shared decoder, not actual profile codecs or full match-v3.

- [2026-11-13 actual pile save codecs](2026-11-13-hegemony-m135c2a-pile-save.md):37 new cases, real pile/game-over/scheduler with fixture notification/Fetch/cleanup adapters; no full profile/Room/v3 certification.

- [2026-11-16 player-draw recovery](2026-11-16-hegemony-m135c2b-player-draw-save.md):41 new cases; actual acquisition/movement runtime with explicit boundary-only movement codec, not complete movement/Room recovery.

- [2026-11-16 actual movement recovery](2026-11-16-hegemony-m135c2c-movement-save.md):44 new cases, real movement/wrapper/scheduler and player-draw decoding; explicit fixture and whole-Room/profile/release limits.

- [2026-11-16 fill-hand recovery](2026-11-16-hegemony-m135c2d-fill-hand-save.md):30 new cases; explicit snapshot/adapter opt-in, real draw/movement runtime and preserved legacy path; whole Room/profile/release pending.

- [2026-11-16 kill-player recovery](2026-11-16-hegemony-m135c2e-kill-save.md):35 new cases, preserved execution AST, actual nested kills/game-over with fixture event policies; burial/Room/release pending.

- [2026-11-16 free-chain recovery](2026-11-16-hegemony-m135c2f-free-chain-save.md):34 new cases; actual drain/kill and legacy preservation, explicit mapper/predicate/event fixtures; Group1/Room/release pending.

- [2026-11-16 Draw-phase owner recovery](2026-11-16-hegemony-m135c2g-draw-phase-save.md):44 new cases; actual drawing/movement/drains, captured count and late-validation behavior; bridge/Room/release pending.

- [2026-11-18 GameRule bridge recovery](2026-11-18-hegemony-m135c2h-game-rule-save.md):33 new cases; actual Draw composition, forged-candidate replay regression and explicit result-producing wrapper fixtures; Group1/Room/release pending.

- [2026-11-19 shared Proceeding owner recovery](2026-11-19-hegemony-m135c2i-phase-proceeding-save.md):32 new cases; actual shared bridge/Draw recovery, captured dispatch, legacy JSON and explicit other-body fixtures; Group1/Room/release pending.

- [2026-11-19 RoundStart owner recovery](2026-11-19-hegemony-m135c2j-round-start-save.md):34 new cases; actual shared owners with explicitly fixture acquisition; captured mark decision/legacy JSON/standalone opt-in, actual reveal/Room/release pending.

- [2026-11-19 general-show question recovery](2026-11-19-hegemony-m135c2k-ask-general-show-save.md):92 new cases; actual question/ChoiceMade/shared owners, captured eligibility/notice, explicit child fixtures and legacy JSON; child/Room/release gates pending.

- [2026-11-25 actual general reveal owner recovery](2026-11-25-hegemony-m135c2l-show-general-save.md):56 new tests; actual identity/reveal lifecycle and composed question owners, with explicit mapped-child fixtures and remaining Group1 gates.

- [2026-12-01 native preshow/private notice recovery](2026-12-01-hegemony-m135c2m-general-preshow.md):49new cases; real ledger/sink and composed reveal owners, with explicit remaining fixture and injected-interruption limits.

- [2026-12-01 native general change/refilter recovery](2026-12-01-hegemony-m135c2n-general-change-refilter.md):80new cases; actual gender/Bianhua/initial-final filter/sink; explicit package/inventory/interruption fixture limits and HIGH graph evidence.

- [Slot visibility and reveal activity](2026-12-03-general-lifecycle-activity.md).

- [Room inventory validation on restore](2026-12-03-match-room-inventory-restore.md).
