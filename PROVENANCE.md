# Provenance

Imported on 2026-12-28 from `buckyos/buckyos` at commit `49d2f7aae` (branch `main`), licensed there under AGPL-3.0-only.
Authorship is what `git blame` reports for that commit, following copies for the Desktop directory.

| Here | From `buckyos/buckyos` | Authors of the lines | Commits |
| --- | --- | --- | --- |
| `crates/node-control/src/lib.rs`, `src/tests.rs` | `src/kernel/buckyos-api/src/node_control.rs`, `node_control_tests.rs` | Liu Zhicong (3,633 and 349 lines, all) | `4532115f4` (2026-05-03) to `9d8620747` (2026-12-18) |
| `crates/node-control/src/process_util.rs` | `src/kernel/buckyos-api/src/process_util.rs`, without the Tokio function | Liu Zhicong (all) | `ccb48d147` (2026-08-25) |
| `crates/node-control/src/pre_release.rs` | `src/kernel/buckyos-api/src/completed_install.rs`, the hint and its function | Liu Zhicong (all) | up to `bd037c156` (2026-12-17) |
| `packages/desktop-shared/src` | `src/frame/desktop/src/shared` (36 files), which gathered code of `src/frame/desktop/src/{app/messagehub,presentation,desktop,api}` in `87b93cdcb` | Liu Zhicong (4,252 lines), X-MAN (1 line: `presentation/model.ts`, `be8fee296`, 2026-11-26) | up to `49d2f7aae` |
| `packages/desktop-shared/tests` | `src/frame/desktop/tests/datamodel/{activity,appframe-header,appframe-scroll-hide,shared-boundary,shared-control-panel,shared-music,system-apps}.test.ts`, `src/kernel/node_active/test/sn-username.test.cjs` | see the commits there | up to `49d2f7aae` |
| `direct_spawn_…` and `service_probe_…` in `crates/node-control/src/tests.rs` | `buckyos/BuckyOSApp`, `src-tauri/src/node_control_tests.rs` | see the commits there | up to `763558c` (2026-12-25) |

Changed at import:

- node-control: the way a detached process is started is a function of its own (`spawn_detached`), which node_daemon and
  the console tests both use; a test of the Unix session was added; the launchd plist test runs on Unix only.
- desktop-shared: the comment of `channel.ts`; tests moved from Deno to Vitest; the expired-session reply of the fake
  Zone in `music.test.ts` has the `reason` the server sends.
