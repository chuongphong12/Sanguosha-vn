# C2m — native preshow and private notices

Approved2026-12-01: user selected A, one native preshow/private-notice slice before the remaining general lifecycle adapters. This extends the [C2 recovery route](hegemony-match-v3-save.md); [implemented contract](../engine/general-preshow.md), [checkpoint](../reviews/2026-12-01-hegemony-m135c2m-general-preshow.md).

## Accepted scope

Implement general-preshow(target,head,enabled) using explicit slot-owned boolean skill maps and immutable canPreshow metadata. Validate both maps and all referenced metadata before any mutation. Change only eligible entries in the selected slot; preserve noneligible/opposite/acquired skills. Capture an OR merge of both maps, then issue update-preshow and update-skill privately to the owner, in that order.

Provide a real in-state recipient-bound sink and detached viewer helper, with save/result codecs from the start. Recovery must bind requests, stages, snapshots and queued/retained notice operations; read must not replay map writes or notifications. Use actual dispatch/JSON decoder/continue/resume/unwind seams, malformed-state tests and explicit interruption fixtures.

Compose with actual RoundStart/question/show-general. Remaining mapped change/skills/notify/filter implementations stay separate; do not label their fixtures native. Keep existing profiles, scheduler, hasRoomSkill semantics and Room bootstrap unchanged. Metadata/catalogue initialization, public router/projection, transport and whole Room authenticity are later contracts.

## Validation and delivery

RED/GREEN, focused/full tests, typecheck/lint/build, impact/change graphs with UNKNOWN/HIGH/truncation limits, separate exact-tree Standards/Spec reviews, canonical knowledge publication/import/pin and actual PR-merge CI receipts. No production enablement or main merge.
