# Phase-end cleanup and mark sweep recovery

The phase cleanup GameRule validates queued and selected occurrences. The cleanup dispatcher validates the handoff and result, and the End owner validates pending history notices, finish-phase recipient order and the per-seat mark sweep. This covers the direct End cleanup used in `recover-normal-turn` after TurnBroken. [Phase cleanup](https://github.com/chuongphong12/Sanguosha-vn/blob/403ab9b9a6cb3342f821e2477f3c30b7531d7ba5/src/game/hegemony/phase-cleanup.ts).

Both mark sweep codecs validate the target, suffix, mark type, ordered ledger keys and pending notice. The saved profile uses presentation-only notice children and a pure mapping check. Ledger keys remain stable while a sweep is paused; the sweep resets values in place. [Mark cleanup](https://github.com/chuongphong12/Sanguosha-vn/blob/403ab9b9a6cb3342f821e2477f3c30b7531d7ba5/src/game/hegemony/phase-state.ts).

Tests run the real End event and direct recovery through the shared scheduler, with a controlled presentation child. They reload at scheduler boundaries without replaying a presentation mapping, clear numeric and typed marks exactly once, and verify that numeric-only cleanup preserves typed marks. They reject an altered queued occurrence, a dropped pending mark, a changed seat order and a substituted notice. [Tests](https://github.com/chuongphong12/Sanguosha-vn/blob/403ab9b9a6cb3342f821e2477f3c30b7531d7ba5/tests/hegemony/phase-end-save.test.ts).

The focused suites passed 98 tests. The full check passed 3,385 tests in 123 files, with typecheck and build passing and 42 existing lint warnings. Standards and Spec re-reviews cleared the findings. CodeGraph impact confirmed the two factory paths currently reach test profiles and the cleanup rule also reaches the startup-to-battle handoff.

GitNexus was reindexed after a Windows metadata write failure. Changed-file fingerprints match CodeGraph. The incremental change report attributed 1,041 steps to an unresolved test fixture, so the aggregate estimate is unreliable. Direct caller findings above were checked against source.

The `phase-start-cleanup` and `phase-changing-cleanup` owners and their package children still need save coverage for the complete enabled profile. Public v3 recovery and complete-match acceptance remain open. [Recovery specification](../specs/hegemony-match-v3-save.md).
