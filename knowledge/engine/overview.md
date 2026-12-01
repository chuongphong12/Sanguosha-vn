# Engine boundaries

This snapshot describes the web code at the game revision in [source metadata](../source-baseline.json), against the [selected native source](../rules/source-authority.md). Quốc Chiến is the target game model. The running web application still registers the legacy `TqsGame`: `server/server.ts` and `src/client/MatchClient.ts` import it, and `src/game/TqsGame.ts` names it `tam-quoc-sat-standard-2013`. The isolated library checkpoints do not perform the runtime cutover.

The new `src/game/hegemony/` modules provide paired setup and independently registered normalized scheduler operations. `src/game/hegemony/types.ts` defines setup status as `selecting-generals | ready`; `src/game/hegemony/index.ts` explicitly states that **ready is not a playable match**. No implemented library operation should be presented as an enabled player command without a production action, legality and privacy adapter.

The separate [local session experiment](prototype-session.md) now composes real draw/Play/Room/Slash/MethodUse/Jink/movement/damage operations under staged Master, with private prompt and process-crash recovery checks. It uses synthetic fixture authorities, two seats, one Slash allowance and fixture ArcheryAttack; it does not register a playable production mode. Its earlier [checkpoint](../reviews/2026-10-23-hegemony-m0-pending-jink.md) and earlier [service-clock checkpoint](../reviews/2026-10-26-hegemony-m0-service-clocks.md) record execution evidence. Independent persisted prompt/disconnect clocks, room recovery grace and automatic pending Jink/cancel decisions now exist in this fixture; timing precision, other request families, production multi-seat lifecycle, full bot turns and hosted-provider storage remain open. The [separate local PostgreSQL proof](../reviews/2026-10-26-hegemony-m0-postgres.md) now exercises SQL persistence/recovery and writer fencing through the same session.


The [explicit-Leave bot handoff](../reviews/2026-10-26-hegemony-m0-permanent-bot.md) now preserves the fixture character and revokes all departed-human rights, with human-only presence/grace accounting and file/SQL recovery evidence. Full-turn bots and production multi-seat integration remain separate. The [MethodResponse slice](../reviews/2026-10-27-hegemony-m0-method-response.md) additionally executes fixture ArcheryAttack with real CardResponded/movement/damage; response-v4 rejects old fixture saves. Nullification remains disabled, and this is not a complete package.

The later [M1.1 internal match module](match-authority.md) adds a one-time setup-to-Room handoff, private projections and version/settings-bound JSON continuation. Real global GameStart/dealing is exercised for 2–10 seats with internal fixture content; accepted/declined luck composition is exercised through a two-seat collection adapter. The later [M1.2 startup owner](startup-owner.md) adds initial winner/global/player startup with separate static global/full tables, schema-v2 cursor and completed-root recovery. This module is not wired to production or the M0 socket/store coordinator; full phase/turn ownership and native interruption cleanup remain open.

## Read by subsystem

| Contract                                                                       | Main web modules                                                                                              | Public regression files under `tests/hegemony/`                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Setup and privacy](setup-and-privacy.md)                                      | `index.ts`, `types.ts`, `identity.ts`                                                                         | `setup.test.ts`, `identity.test.ts`                                           |
| [Scheduler](scheduler.md)                                                      | `scheduler.ts`                                                                                                | `scheduler.test.ts`, `operations.test.ts`                                     |
| [Movement and wrappers](movement.md)                                           | `movement.ts`, `wrapped-cards.ts`                                                                             | `movement*.test.ts`                                                           |
| [Card use and effects](card-use-and-effects.md)                                | `card-on-use.ts`, `card-used.ts`, `card-resources.ts`, `card-use.ts`, `card-effect.ts`, `card-effected.ts`    | corresponding card test files                                                 |
| [SkillCard onUse and shared execution](skill-card-execution.md)                | `skill-card-on-use.ts`                                                                                        | `skill-card-on-use.test.ts`, `skill-card-execution.test.ts`                   |
| [Room wrapper and command admission](room-use-and-admission.md)                | `room-use-card.ts`, `card-command.ts`                                                                         | `room-use-card.test.ts`, `card-command.test.ts`, `card-command-token.test.ts` |
| [Direct requests](direct-card-use.md)                                          | `ask-card-use.ts`                                                                                             | `ask-card-use.test.ts`                                                        |
| [Room judgment](judgment.md), [draw pile](draw-pile.md), [retrial](retrial.md) | `judge.ts`, `draw-pile.ts`, `retrial.ts`, `retrial-skill.ts`                                                  | `judge.test.ts`, `draw-pile.test.ts`, `retrial.test.ts`                       |
| [Batch/player drawing](card-drawing.md), [Draw phase](draw-phase.md)           | `draw-pile.ts`, `draw-cards.ts`, `draw-phase.ts`                                                              | `batch-draw.test.ts`, `player-draw.test.ts`, `draw-phase.test.ts`             |
| [Global GameStart](game-start.md), [luck cards](luck-cards.md)                 | `game-start.ts`, `luck-cards.ts`, `luck-transfer.ts`                                                          | `game-start.test.ts`, `luck-cards.test.ts`, `luck-transfer.test.ts`           |
| [Nullification and Slash](nullification-and-slash.md)                          | `card-cancellation.ts`, `nullification.ts`, `slash.ts`, `slash-response.ts`                                   | corresponding cancellation/response test files                                |
| [Damage/rescue](damage-and-rescue.md), [SinglePeach/Room](single-peach.md)     | `damage.ts`, `damage-rule.ts`, `dying.ts`, `dying-rule.ts`, `peach-response.ts`, `recovery.ts`                | `damage.test.ts`, `dying.test.ts`                                             |
| [Death and careerists](death-and-careerist.md)                                 | `death.ts`, `burial.ts`, `death-rule.ts`, `victory.ts`, `careerist.ts`, `careerist-choice.ts`, `fill-hand.ts` | `death.test.ts`, `careerist.test.ts`                                          |
| [General lifecycle and relations](generals-and-relations.md)                   | `general.ts`, `general-identity.ts`, `general-relations.ts`                                                   | `general.test.ts`, `general-relations.test.ts`                                |
| [Reveal rewards and tokens](reveal-rewards-and-tokens.md)                      | `general-rule.ts`, `general-rewards.ts`, `reward-tokens.ts`                                                   | `general-rule.test.ts`, `reward-tokens.test.ts`                               |

Module paths in the table are relative to `src/game/hegemony/`. These tests use the actual public dispatch/resume boundary, with explicit adapters for unported content and transport. They are useful conformance evidence, not proof of a complete native match or production E2E parity. Historical test totals and graph counts belong in revision-specific reviews, not current contracts.

## Shared invariants

- Authoritative state and continuations are JSON data. Registries, callbacks and package code live outside persisted state and are version-pinned by the scheduler.
- Physical card IDs have one physical location. Reference identity, current string keys, wrapper faces and movement notification groups remain distinct concepts.
- Native local snapshots and mutable event data often differ. Preserve captured source, recipient, material and loop snapshots exactly where the owning caller does; later child rewrites do not universally replace them.
- Preflight rejects malformed selected inputs before allocating a frame. Late boundary errors preserve earlier committed children and eager state. This is not a rollback transaction.
- Default profiles freeze turn-broken, stage-change and game-over with eager effects. [Opt-in unwind/yield](scheduler-unwind.md) and [M1.3.2 protected core catches](core-interruption-cleanup.md) implement bounded library cleanup. Normal-turn ownership and enabled application integration remain subsequent gates.
- Private head/deputy identities, scenario authority, raw card ledgers, resources, event payloads, frames and operation completions are not client state. The setup projection is not a complete battle projection.

Sources: the exported interfaces and dispatch/resume implementation in `scheduler.ts`, authoritative types in `movement.ts`, `card-resources.ts`, `death.ts` and `general-identity.ts`, and projection in `index.ts` at this snapshot.

## Remaining integration gates

Concrete package/catalog discovery and its live legality authorities, complete Room/RoomThread startup, per-player startup package registration and full phase/turn policy, movement visibility notifications, equipment installation/uninstallation, general removal/transformation, full older GameRule guard integration, exception unwind and native mutable pointer/subcard adapters remain incomplete. The normalized direct request family now covers Use/Response/None/Discard and retrial acquisition, with representative Guicai/Guidao composition. Part 4ac adds actual Room judgment and draw/recycle/reservation with a versioned portable RNG; Part 4ad adds actual batch/player drawing, fill-hand/token composition and the Draw-phase owner with three real free-chain boundaries; Part 4ae adds actual global GameStart, limited marks/private view/FirstRound, initial drawing and luck-card state/manual transfer, with explicit catalogue/broadcast/private delivery adapters; other package callers still need integration. SkillCard onUse composes shared GameRule/resources/effects. Package dispatch, live card/reference ancestry and reveal/transport remain explicit authorities. [M1.3.3b](phase-cleanup.md) now consumes pending ImperialOrder diversion through actual NotActive effects under the no-treasure policy. Setup-to-battle private authority synchronization, filtered battle views, authoritative routing, UI/AI/network migration, native differential tests and Standard runtime retirement remain required before production cutover.

Evidence: external adapter interfaces across the modules above; absence of battle status in setup types; unchanged `TqsGame` production registration. A later implementation must narrow this list using inspected code and new validation, never by carrying forward a checkpoint's old “next seam” paragraph.

## Later phase lifecycle slice

[M1.3.3a phase lifecycle](phase-lifecycle.md) adds native sequence/change/execute/skip/insert/query as a separate library slice. It reuses current Room.playerPhases and the existing scheduler. At the M1.3.3a source input, GameRule cleanup was pending; its later implementation is linked below; remaining phase bodies and match v3 remain M1.3.4b–5. Current application profiles and production registration are unchanged. Historical evidence above retains its named revision.

## Later complete phase library checkpoint

[M1.3.3b cleanup](phase-cleanup.md) now completes the library phase checkpoint together with [lifecycle](phase-lifecycle.md). It adds real typed/history/limitation/skill/ImperialOrder effects, with declared metadata/filter/request/presentation adapters. Current application and production profiles remain unchanged; remaining phase-body/aggregate-match ownership remains M1.3.4b–5. Earlier evidence retains its named source revision.

## Later turn-root slice

[M1.3.4a turn roots](turn-order.md) now provide TurnStart, normal/extra/round progression and explicit recovery after trusted unwind. Remaining phase bodies are M1.3.4b; aggregate v3 pumping/classification/restore/projection are M1.3.5. Current application/production profiles remain unchanged. Earlier evidence retains its named revision.

## Later RoundStart/Judge slice

[M1.3.4b.1 phase bodies](phase-bodies.md) now add a single Proceeding bridge plus RoundStart reveal and captured Judge resolution. Draw is delegated once; Play/Discard remain required missing operations in this slice. Aggregate match v3 and release gates remain open; earlier evidence retains its named revision.

## Later Play slice

[M1.3.4b.2 Play](play-phase.md) adds the activation loop using actual admission/Room/free-chain and a Play-only Room-failure completion policy. Discard and aggregate match-v3 remain pending. Earlier checkpoint statements retain their inspected revisions; production remains unchanged.

## Later Discard slice

[M1.3.4b.3](discard-phase.md) adds Discard token choices, authoritative mandatory hand selection and real movement. Package maximum/Jilei, choice/auth/notification and service-clock wiring remain authorities or adapters. Full turn/match-v3 and production remain pending.

## Later composed-turn proof

[M1.3.4c](composed-turn.md) supplies13 tests joining existing turn/phase/admission/Room/movement/cleanup owners in one bounded test profile. It changes no production module. Match-v3, setup-to-terminal and all broader release gates remain pending.

## Later M1.3.5a owner

[Trusted turn ownership](match-turn.md) is implemented as a separate internal slice. It is not connected to the existing match-v2/startup/M0 profiles. Startup handoff, v3 save/answer/projection and complete setup-to-terminal gameplay remain required; earlier revision-scoped claims above retain their original scope.

## Later M1.3.5b handoff

[Trusted startup-to-battle handoff](match-handoff.md) now consumes an idle completed v2 startup candidate into the internal v3 battle branch on the same Room/scheduler. This does not wire the public application/API or replace its v2 restore/view. Full v3 save/routing/projection and complete-match/release acceptance remain required.

## Later shared save prerequisite

The [M1.3.5c.1 decoder](scheduler-save.md) adds explicit shared saved-state hooks and opt-in scheduler-envelope checks. Existing runtime/profile behavior above retains its source scope. Full enabled-profile codecs, aggregate restore and public v3 integration remain pending.

## Later actual pile recovery subset

The [M1.3.5c.2a save contract](pile-save.md) adds four actual handler codecs and precise queued-child/abandonment checks at its own source revision. This does not complete draw-cards/movement/startup/battle profile or Room/public-v3 decoding; earlier revision-scoped claims above retain their scope.

## Later player-draw recovery slice

The [M1.3.5c.2b contract](player-draw-save.md) adds actual draw-cards cursor/result and handoff validation at its own revision. Actual movement save decoding and complete profile/Room/public-v3 gates remain open; earlier source-scoped claims retain their scope.

## Later actual movement recovery

The [M1.3.5c.2c contract](movement-save.md) adds actual movement codecs and replaces the prior player-draw test-only movement boundary with real decoding at its own source revision. This does not complete remaining profile/Room/public-v3/release gates; earlier revision-scoped evidence retains its scope.

## Later fill-hand recovery

The [M1.3.5c.2d contract](fill-hand-save.md) adds explicit opt-in snapshots and draw-adapter save validation at its own source revision. Earlier source-scoped evidence retains its applicability; complete profiles/Room/public-v3 and release gates remain open.

## Later kill-player recovery

The [M1.3.5c.2e contract](kill-save.md) adds actual kill-player cursor/result validation at its own source revision, preserving the live state machine. It does not certify burial/reward, free-chain, complete profiles/Room or release gates; earlier source-scoped claims retain their scope.

## Later free-chain recovery

The [M1.3.5c.2f contract](free-chain-save.md) supplies opt-in captured surrender/reveal recovery with actual kill composition at its own revision. Earlier source-scoped claims retain their applicability; complete profiles/Room/public-v3 and release gates remain open.

## Later Draw-phase recovery

The [M1.3.5c.2g contract](draw-phase-save.md) adds actual owner save validation, preserving captured counts and late validation timing. Earlier source-scoped claims retain their applicability; standalone/shared GameRule bridge and complete profiles/Room/public-v3 remain separate work.

## Later shared GameRule bridge recovery

The [M1.3.5c.2h contract](game-rule-save.md) adds pure bridge skill validation and closes a forged candidate-target replay gap. Earlier missing-bridge claims apply to their pinned revision; complete owner/profile/Room/public-v3 and release gates remain separate. Keep one shared Proceeding bridge in composed profiles.

## Later Proceeding owner recovery

The [M1.3.5c.2i contract](phase-proceeding-save.md) captures dispatch choice for opted-in profiles while keeping legacy boolean/no-hook behavior. Earlier missing-owner claims apply to their pinned revision; remaining phase/startup/battle bodies, full profiles/Room/public-v3 and release gates stay separate.

## Later RoundStart owner recovery

The [M1.3.5c.2j contract](round-start-save.md) captures the request change decision independently of Proceeding recovery and preserves legacy behavior. Earlier missing-owner statements apply to their pinned revision; actual acquisition/reveal and remaining body/profile/Room/public-v3/release acceptance stay separate.

## Later general-show question recovery

The [M1.3.5c.2k contract](ask-general-show-save.md) now composes actual question/ChoiceMade recovery with shared owners. Earlier acquisition-fixture claims apply to their pinned revision; show/lord/notification children still use fixtures in the new tests, and complete profiles/Room/public-v3/release acceptance remains separate.

## Later actual general reveal owner recovery

The [C2l contract](show-general-save.md) adds opt-in actual show-general recovery. Earlier fixture claims retain their pinned revision; the new composed test uses real reveal owners while mapped package/presentation children remain fixtures. Complete profiles/Room/public-v3/release acceptance remains pending.

## Later native preshow slice

[C2m](general-preshow.md) implements actual preshow/private notices in an explicitly initialized internal profile. Earlier fixture statements retain their revision scope; remaining lifecycle package adapters, Room bootstrap/public-v3 and release acceptance stay open.

## Later native change/refilter slice

[C2n](general-change-refilter.md) composes actual change/gender and initial/final refilter with the real reveal/preshow owners. Earlier fixture claims remain scoped to their revisions. Skill/log/package authorities, existing Room bootstrap/public-v3 and release gates remain separate.
