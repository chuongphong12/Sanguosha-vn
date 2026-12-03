# Slot visibility and reveal activity records

The internal lifecycle profile can use createGeneralActivityAdapters with its fixed roster for two records. skill-status records the visibility of a slot. reveal-activity records the slot, visibility and whether to show a log entry. A record with logged=false retains lifecycle activity while indicating that the log entry should be suppressed. The payloads carry booleans and a registered seat identifier. The existing lifecycle notice parser enforces the exact roster and closed shape, and the viewer reads detached records for its own seat.

Both adapters return the existing general-lifecycle-notice operation. A profile using the general owner save hooks binds the pending notice to the captured slot, target, visibility and log preference with validateLifecycleNoticeChild. Use a distinct version when registering new profile semantics. The composed test exercises both slots and logged=false with a JSON restore at every pause. It asserts one ordered record of each kind per revealed slot.

The records support presentation of slot state. Individual skill sharing, log rendering and transport, and production registration are separate work.

- [Implementation](https://github.com/chuongphong12/Sanguosha-vn/blob/9d2510c1ec4b6e1270ae261689cb2b4442af9a09/src/game/hegemony/general-lifecycle-notices.ts)
- [Composition test](https://github.com/chuongphong12/Sanguosha-vn/blob/9d2510c1ec4b6e1270ae261689cb2b4442af9a09/tests/hegemony/general-change-refilter.test.ts)
- [Previous change/refilter contract](general-change-refilter.md)

[Validation checkpoint](../reviews/2026-12-03-general-lifecycle-activity.md).
