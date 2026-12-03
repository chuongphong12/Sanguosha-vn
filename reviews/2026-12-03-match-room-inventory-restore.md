# Room inventory validation on restore

Source f40b6346a79ddc3e9a8537870b8bf44a4d1c629f, base 5463142fa28600b1562530b64014b822694cdb97. The prepared Room restore now requires a complete set of physical wrappers with valid saved fields and verifies the pile random algorithm and state before advancing startup. Inventory conservation and unsigned state bounds use the existing deck check. The saved format still allows the empty suit accepted by the existing catalogue. [Restore implementation](https://github.com/chuongphong12/Sanguosha-vn/blob/f40b6346a79ddc3e9a8537870b8bf44a4d1c629f/src/game/hegemony/match.ts).

Four regression cases reproduced acceptance of missing or extra wrappers, malformed flags and an out-of-range state. The new checks reject all four. A fifth test verifies a valid empty-suit game can round-trip. Focused match and handoff tests passed 84 checks. The full suite passed 3,358 tests in 119 files, with typecheck and local build passing and 42 existing lint warnings. Standards and Spec re-review found no actionable issues at source tree 93f08a4989b4c0a25f871fbaa40561f7a13f3cc1. [Tests](https://github.com/chuongphong12/Sanguosha-vn/blob/f40b6346a79ddc3e9a8537870b8bf44a4d1c629f/tests/hegemony/match.test.ts).

GitNexus reported low change risk, 0 extracted flows and 0 inspected steps. The targeted restore impact was LOW with incomplete receiver resolution. CodeGraph and GitNexus source fingerprints were checked. Keyword search remains degraded.

This verifies the physical wrapper and RNG subset of v2 restore. Version 3 still requires aggregate Room and scheduler validation, a playable application entry point, and complete-match acceptance. [Recovery specification](../specs/hegemony-match-v3-save.md).
