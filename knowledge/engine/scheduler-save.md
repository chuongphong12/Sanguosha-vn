# Shared opt-in scheduler save decoding

Game [9adedb305a364b00eb0e49564dc693058039e21e](https://github.com/chuongphong12/Sanguosha-vn/blob/9adedb305a364b00eb0e49564dc693058039e21e/src/game/hegemony/scheduler-save.ts), base c2d4e7eb5069bfcd3143ee736f6b88da9548adbd; native authority remains ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f/2.3.43-beta2. M1.3.5c.1 adds shared opt-in scheduler save validation under the user-selected B design. Core profile codecs, aggregate Room validation, public match-v3 and full-match/release gates remain pending. See [approved mechanism](../specs/hegemony-match-v3-save.md) and [executed checkpoint](../reviews/2026-11-13-hegemony-m135c1-scheduler-save.md).

## Contract and compatibility

createTriggerSaveCodec(registry).read(unknown, validatedGame) is a separate shared scheduler decoder. It returns a detached scheduler; it never dispatches/resumes/continues/unwinds work. Old profiles still use their existing execution entries without opting in. Existing interpreter output is byte-equivalent after removing only the new export of the unchanged pure actorChoices helper; optional type hooks erase at compilation.

The [shared handler contracts](https://github.com/chuongphong12/Sanguosha-vn/blob/9adedb305a364b00eb0e49564dc693058039e21e/src/game/hegemony/scheduler.ts) add optional OperationHandler.validateSave/validateResult, TriggerSkill.validateSave and TriggerRegistry.validateEvent. The codec requires complete coverage for every registered handler plus the event contract at construction, captures registry configuration, and binds saved registryVersion. Callback semantics must be versioned by the profile owner. Merely supplying a function does not establish that it is a correct validator.

Operation save hooks receive detached game, full frame (input/continuation/answer/children/optional cleanup.normalContinuation), active unwind interruption and top pending prompt. Skill save hooks receive detached game, event frame and its top prompt. Handler codecs must check their own payload/cursor/cleanup and step-prompt actor/choices/cancel semantics; an operation may legitimately ask a different seat from its current actor. Result hooks validate retained child/root operation payloads. validateEvent covers retained events, including child/root completions. These validators are distinct from live operation preflight, whose assumptions may no longer hold after eager state changes.

## Envelope checks and progress

The decoder checks finite acyclic JSON, table identity, seats, safe monotonic allocation identities across prefixes, registered operation/event tables, cyclic actor order, descending priority bands and stable registration order within ties, event cursors/candidates/selected/consumed state, prompt ownership and actor-order choices, nested parent/child actor inheritance and cleared parent results, mutually exclusive completions, paused/yield/interruption/unwind/cleanup composition and opt-in unwind completion. It reuses the live pure actorChoices derivation to compare order prompts without invoking skill callbacks.

Dynamic priority functions are not executed during decoding; the skill's explicit save codec must validate its recorded priority semantics. Package data, generated step choices and allowed occurrence semantics also remain the profile validator's contract. Copies prevent a validator from mutating candidate/caller state through its arguments. Purity outside those arguments and resource limits are not enforced; this is not an untrusted-code sandbox, storage authentication, historical authenticity proof or CPU/time bound.

The application must validate Room, inventory/RNG/content/settings, seat binding and startup/turn roots before publishing/resuming the decoded scheduler. No complete core/startup/battle profile codec or application v3 controller is registered by this slice. Existing match-v2, M0, server and production registration are unchanged. The decoder does not expose a player command or replace Play/Discard/response admissions.

## Evidence and remaining work

[77 new tests](https://github.com/chuongphong12/Sanguosha-vn/blob/9adedb305a364b00eb0e49564dc693058039e21e/tests/hegemony/scheduler-save.test.ts) exercise real dispatch/resume/continue/unwind using explicit synthetic handlers. JSON checkpoints preserve a paid prompt without replay, trigger order/skill prompt/completion, and cleanup prompt/unwind completion at budgets 1/2/7/10000. Negative cases mutate saved envelope/cursor/result/prompt/order/stack/reason/policy state. Validator input isolation and profile capture are tested. They do not certify all native packages, actual Room persistence, network privacy or a full match.

Next: actual enabled profile codecs and aggregate decoder; v3 create/apply/view/restore/trusted continuation and admission routing; actual setup-to-terminal for 2–10 seats; then the unchanged content/session/bot/media/provider/load/cutover gates. PR #33 stays draft.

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
