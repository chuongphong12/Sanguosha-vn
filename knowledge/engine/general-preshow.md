# Native general preshow and private notice recovery

C2m at game [0ce1404f4648c752498beeaca00fc88926a663eb](https://github.com/chuongphong12/Sanguosha-vn/blob/0ce1404f4648c752498beeaca00fc88926a663eb/src/game/hegemony/general-preshow.ts), base c5981119efc91e613797501cfd8b6265ce08c001, implements [approved A](../specs/hegemony-general-preshow.md). Native authority2.3.43-beta2/ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f: [setSkillsPreshowed](https://github.com/TamQuocSat-LangKhach/QSanguosha-QuocChien/blob/ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f/src/core/player.cpp#L2136) and [notifyPreshow](https://github.com/TamQuocSat-LangKhach/QSanguosha-QuocChien/blob/ce4e62b31c4d1a65de79188be11ccdd4f0ac6f9f/src/server/serverplayer.cpp#L2228). See [reveal owner](show-general-save.md) and [checkpoint](../reviews/2026-12-01-hegemony-m135c2m-general-preshow.md).

## Explicit internal profile

createGeneralPreshowOperations(definitions) supplies general-preshow and general-preshow-notice, both with save/result codecs. GeneralPreshowGame requires seatOrder, RoomSkillGame.ownedSkills and generalPreshowNotices. The existing ledger type is referenced only; its consumers and hasRoomSkill semantics remain unchanged. The caller must initialize ledger/catalogue data and version the profile. Existing HegemonyRoom/MatchContent/bootstrap/production profiles are not changed or implicitly migrated.

Definitions are detached at construction and contain canPreshow booleans. The owner requires exactly target/head/enabled, a registered target and boolean flags. Both owned slot maps and metadata for every referenced skill are checked before mutation; unknown metadata fails closed. Only selected-slot entries with canPreshow=true change. Opposite-slot/noneligible/acquired skills remain intact. The OR merge includes all keys from both owned maps, including noneligible entries; acquired-only skills are not inserted.

## Ordered private records

The owner mutates the ledger once, captures the merged map and returns the first actual notice child. Stage1 waits for update-preshow; stage2 waits for update-skill. Each notice child appends a detached closed-shape record to the real in-state generalPreshowNotices sink and returns null. Viewer helper generalPreshowView reconstructs detached records and filters solely by target===viewer; other seats, unknown viewers and spectators get no records for that owner. It rejects unknown notice fields. Public match routing/transport and outbox retention/acknowledgment are not implemented by this internal sink.

## Recovery contract

The owner continuation contains exactly target/head/enabled/stage/snapshot. Request fields bind to immutable input; stage must be1or2, snapshot is a known-skill boolean map. The historical snapshot is not recomputed from mutable live maps. Owned prompts/answers/event children/cleanup are rejected. Initial cursors have no child; active stages require the matching queued/retained general-preshow-notice and exact kind/recipient/snapshot. Missing child is accepted only during actual abandonment. Notice cursors have no continuation/owned work. Owner/notice results are null with valid inputs. Reads execute no metadata policies, ledger writes or sink appends. Full Room/configuration/history authenticity remains a separate gate.

## Evidence and limits

[49 new tests](https://github.com/chuongphong12/Sanguosha-vn/blob/0ce1404f4648c752498beeaca00fc88926a663eb/tests/hegemony/general-preshow.test.ts) cover selected-slot eligibility, acquired/noneligible preservation, both-map OR, frozen metadata, snapshot retention under live changes, recipient isolation/detachment, malformed live inputs/cursors/children/results, ordered notices across budgets1/2/7/10000 and actual queued/retained child recovery. Real Proceeding/RoundStart/question/ChoiceMade/show-general/preshow owners compose for both slots, including real notice delivery. Other general lifecycle package adapters remain fixtures.

Three interruption reasons are injected at cooperative boundaries before/after notice commits; they exercise actual decoder/unwind and preserve prior work, without claiming native package skills threw those interruptions. Existing legacy reveal suite remains unchanged and passes; no legacy runtime/profile registration is modified. Baseline56/1; focused231/4; full3273/118/typecheck/build passed, lint0errors/42priorwarnings. Source Standards0/Spec0 at tree 265427c5cb56493972682317a22cace152db9516; independent runs49/1 and231/4. Graph HIGH/UNKNOWN/FTS limits remain explicit in the checkpoint.

Next: implement remaining change/skills/notify/filter and lord/hide owners, remaining startup/battle/phase codecs, aggregate Room/configuration/root decoder and public match-v3/full-match/release gates. Group1 remains in progress, one shared Proceeding bridge is retained, PR33 stays draft.

## Later native change/refilter slice

[C2n](general-change-refilter.md) composes actual change/gender and initial/final refilter with the real reveal/preshow owners. Earlier fixture claims remain scoped to their revisions. Skill/log/package authorities, existing Room bootstrap/public-v3 and release gates remain separate.
