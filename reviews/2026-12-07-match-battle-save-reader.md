# Internal v3 battle save reader

The internal reader checks the save format, content and registry versions, startup configuration, scheduler budget and ordered physical card catalogue. A profile-supplied Room decoder sees the original Room data under a pure-validation contract. The shared scheduler codec checks continuation data, and the turn owner checks its relationship to the battle cursor. The reader returns a detached snapshot without advancing the scheduler. [Implementation at a572b81](https://github.com/chuongphong12/Sanguosha-vn/blob/a572b81e6e8932d779dce4bfa156c1686915e81b/src/game/hegemony/match-battle-save.ts).

The test profile drives real scheduler dispatch, prompt resume and interruption unwind using fixture operations. Regressions cover a pending prompt, a fault originating in an operation frame, a forged interruption ID, malformed Room input, incompatible metadata, corrupted continuations and a mismatch between the turn cursor and its active operation. Standards and Spec reviews found no remaining issues at tree `452666145aa28b8a62d6bd5401247d8a1aa3da67`. [Regression tests](https://github.com/chuongphong12/Sanguosha-vn/blob/a572b81e6e8932d779dce4bfa156c1686915e81b/tests/hegemony/match-battle-save.test.ts).

GitNexus detected one affected path through the shared scheduler decoder. Its upstream result for the reader was UNKNOWN. The worktree source and CodeGraph confirmed the reader is currently exercised by the test fixture. Both graph file fingerprints matched the reviewed source and tests.

The local check passed 3,369 tests across 120 files and TypeScript validation. Lint reported 42 existing warnings and zero errors. The production bundle built successfully.

The enabled gameplay profile still needs complete Room and continuation codecs. The public v3 entry point and complete-match acceptance remain open. [Recovery specification](../specs/hegemony-match-v3-save.md).
