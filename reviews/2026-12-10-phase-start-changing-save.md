# Phase-start and phase-changing cleanup recovery

The scheduler codec now validates saved work owned by `phase-start-cleanup` and `phase-changing-cleanup`. It checks the actor, seat order, phase request, sweep position, notices and linked events or operations. Completed sweeps must reach their final seat before history updates or the pending Imperial Order notice. [Cleanup source](https://github.com/chuongphong12/Sanguosha-vn/blob/3c90c7a3ed02bb6668d3655981936489fcfc38a0/src/game/hegemony/phase-cleanup.ts).

The existing Imperial Order branch retains the selected card ID and descriptor even when a child records a different pending order. Temporary-skill detachment retains the source grants and selected detach list. Both boundaries require pure profile validation for package-owned data so restoration does not call live card or skill mappers.

The regression suite runs the real cleanup rule and owners with the shared scheduler and controlled presentation and package children. It restores `NotActive` flag and mark cleanup, removed-state changes, temporary-skill detachment, phase changes and Imperial Order dispatches. It rejects completed-sweep cursor edits, altered Imperial Order targets and coordinated substitutions of temporary skill data. A separate test confirms the in-flight Imperial Order continues with its original card after a new order becomes pending. [Tests](https://github.com/chuongphong12/Sanguosha-vn/blob/3c90c7a3ed02bb6668d3655981936489fcfc38a0/tests/hegemony/phase-end-save.test.ts).

The focused suites passed 98 tests. The full check passed 3,389 tests in 123 files, with typecheck and build passing and 42 existing lint warnings. Standards and Spec re-reviews cleared the findings. GitNexus and CodeGraph hashes matched both files. The GitNexus aggregate estimate included 1,041 steps attributed to an unresolved test fixture and was checked against direct callers in CodeGraph and source.

The package-owned `room-skill-batch` and `imperial-order-effect` children still need their real enabled-profile codecs. Public v3 recovery and complete-match acceptance remain open. [Recovery specification](../specs/hegemony-match-v3-save.md).
