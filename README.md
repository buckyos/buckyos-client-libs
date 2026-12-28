# BuckyOS Client Libraries

Code shared by the [BuckyOS](https://github.com/buckyos/buckyos) runtime and Desktop and by the
[BuckyOS App](https://github.com/buckyos/BuckyOSApp). Nothing here depends on the BuckyOS repository.

| Package | Used as | What it is |
| --- | --- | --- |
| [`buckyos-node-control`](crates/node-control) | Rust, Git dependency on `main` | Checks, starts and stops the runtime installed on this computer |
| [`@buckyos/desktop-shared`](packages/desktop-shared) | npm package | Zone data, appearance and app-frame rules, design tokens |

## Build and test

```sh
cargo test --locked                        # Linux, Windows and macOS each run their own cases
pnpm install --frozen-lockfile
pnpm --dir packages/desktop-shared check
pnpm --dir packages/desktop-shared test
pnpm --dir packages/desktop-shared test:tarball   # installs the packed tarball into an empty project
```

To try a change in BuckyOS or the App before it is released, keep these out of the commit there:

```sh
cargo build --config 'patch."https://github.com/buckyos/buckyos-client-libs.git".buckyos-node-control.path="<this repository>/crates/node-control"'
pnpm --dir packages/desktop-shared build && (cd <consumer> && pnpm link <this repository>/packages/desktop-shared)
```

## Release

The WebSDK is released first when a change needs a new one, then this repository; after that BuckyOS and the App take
it up independently.

- Rust: consumers follow `main`; their `Cargo.lock`, or the build record where there is none, has the commit.
- npm: raise `version` in `packages/desktop-shared/package.json` on `main`, then run the "Publish desktop-shared"
  workflow. Raise the minor version for a change that breaks a consumer, as long as the major is 0.

## License

Apache-2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE). Where the code came from is in [PROVENANCE.md](PROVENANCE.md).
