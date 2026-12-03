# C2n — native general change and in-place refilter

Approved2026-12-01: user selected A, both connected child owners with save recovery, validating the refilter layer before change/composition. [Contract](../engine/general-change-refilter.md), [checkpoint](../reviews/2026-12-01-hegemony-m135c2n-general-change-refilter.md), [C2 route](hegemony-match-v3-save.md).

## Accepted scope

Implement general-change(target,head,name), preserving property audience rules, all four native genders, intrinsic Bianhua choice/fallback and suppression of unchanged gender. Emit property then changed gender notices and run actual initial refilter. Map the existing reveal owner's final filter to the same operation, which captures current resources on each invocation.

Implement general-refilter(target) over an explicitly initialized ordered hand/equip inventory. Reset modified wrappers across the packet before selecting ordered eligible pure package filters; bound repeated passes by filter count. Preserve flags/tags, physical zones and RNG. Hand notices are owner-only, equipment notices reach registered seats including dead. Capture closed notice payloads/audiences; no tags in views.

Add immutable native gender/intrinsic-Bianhua metadata, player gender state and recipient-bound sink only in a new internal profile. Existing Room bootstrap/MatchContent/profiles/movement/scheduler remain unchanged. Do not guess metadata from Standard2013. Reuse existing Bianhua choice with native unresolved-choice fallback. Both owners and notice child get save/result codecs; read must not recompute historical gender/filter decisions or replay mutations/notices. Whole Room/configuration/history validation remains separate.

## Acceptance

Real dispatch/JSON decoder/continue/resume/unwind seams; RED before implementation; branches for head/deputy/show/conceal/Bianhua/gender, filter/reset/no-op/multiple-pass, privacy/flags/tags, fresh final inventory, malformed saves/results and explicit injected interruptions. Compose actual RoundStart/question/reveal/preshow/change and initial/final refilter; remaining skill/log/package authorities retain fixture labels. Focused/full tests/typecheck/lint/build, exact-tree source/knowledge reviews, graph evidence with unresolved limits and canonical import/pin/actual PR-merge CI. No production/main cutover.
