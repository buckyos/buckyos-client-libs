# buckyos-node-control

Checks, starts and stops the BuckyOS runtime installed on this computer: node_daemon, its services and containers,
through launchd, systemd, the Windows task scheduler, or directly when there is no launcher. Linux, macOS and Windows.
It does not depend on the runtime; `serde`, `serde_json` and, on Unix, `libc` are its only dependencies.

```toml
[dependencies]
buckyos-node-control = { git = "https://github.com/buckyos/buckyos-client-libs.git", branch = "main" }
```

- `node_check`, `node_start`, `node_stop` and the types of their reports are at the root.
- `process_util`: starting child processes on Windows without a console window.
- `pre_release`: the message for data written before the first official release.

License: Apache-2.0. See `LICENSE` and `NOTICE` at the root of the repository.
