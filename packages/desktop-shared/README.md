# @buckyos/desktop-shared

What the BuckyOS Desktop and the BuckyOS App share: reading a Zone's activity, messages, apps and appearance, the
title-row rules of the app frame, and the design tokens. TypeScript without React; it reaches a Zone only through the
`ZoneChannel` its caller passes.

```sh
pnpm add @buckyos/desktop-shared buckyos
```

`buckyos` (the WebSDK) is a peer dependency, so the page has one copy of it.

```ts
import '@buckyos/desktop-shared/tokens.css'
import { ActivityFeed } from '@buckyos/desktop-shared/activity/feed'
import { headerModel } from '@buckyos/desktop-shared/appframe/header'
```

Each file under `src/` is a subpath of its own, without the extension; there is no root export.

License: Apache-2.0. See `LICENSE` and `NOTICE`.
