# bianka-js (Bilibili Open Platform SDK for H5)

This is a browser-oriented JavaScript/TypeScript port of the Go SDK `bianka`, implementing Bilibili Open Platform and Live Open APIs for H5 usage.

MIT License
- This SDK is released under the MIT License, identical to the original `bianka` Golang SDK license.
- Copyright (c) 2024 VTB-LINK and runstp.
- This SDK is based on and derived from `bianka` (Golang SDK): https://github.com/VTB-LINK/bianka
- The Software is provided “AS IS”, without warranty of any kind.

Features
- Live Open: start/end/heartbeat/batchHeartbeat, HTTP signing per official docs
- H5 plugin: signature parsing and validation
- WebSocket long-link client: auth, heartbeat, message dispatch
- Proto parsing: header pack/unpack, zlib-inflate via DecompressionStream or custom inflater
- OpenHome: OAuth, User, Live, Data, Archive APIs
- ES6 modules, TypeScript declarations

Usage
- Live HTTP
```ts
import { LiveClient } from './dist/index.js';
const client = new LiveClient({ accessKey: 'AK', accessKeySecret: 'SK', appId: 123456 });
const start = await client.appStart('anchor-code');
await client.appHeartbeat(start.game_info.game_id);
await client.appEnd(start.game_info.game_id);
```

- H5 signature
```ts
import { LiveClient } from './dist/index.js';
const client = new LiveClient({ accessKey: 'AK', accessKeySecret: 'SK', appId: 123456 });
const ok = await client.verifyH5RequestSignature(window.location.href);
```

- WebSocket long-link
```ts
import { basicWs, protoPack, protoOp } from './dist/index.js';

// Optional: set custom inflater (e.g., pako.inflate)
// protoPack.setInflater(async (raw) => new Uint8Array(pako.inflate(raw)));

const wsClient = new basicWs.WsClient({
  GetAuthBody: () => new TextEncoder().encode(start.websocket_info.auth_body),
  GetLinks: () => start.websocket_info.wss_link,
}, {
  [protoOp.OperationMessage]: async (ws, msg) => {
    console.log(new TextDecoder().decode(msg.payload));
  }
});

await wsClient.dial(...start.websocket_info.wss_link);
await wsClient.sendAuth();
wsClient.run();
```

OpenHome
```ts
import { openhomeBasic } from './dist/index.js';
const app = new openhomeBasic.AppClient({ client_id: 'CLIENT_ID', client_secret: 'CLIENT_SECRET' });
// Directly use pre-wired APIs on the AppClient instance
const oauth = app.OAuth; // OAuthAPI
const live = app.Live;   // LiveAPI
const user = app.User;   // UserAPI
const data = app.Data;   // DataAPI
const archive = app.Archive; // ArchiveAPI
```

Notes on Node ESM
- This package uses NodeNext ESM output; ensure your runtime supports ESM.
- In Node environments, set a zlib inflater via `protoPack.setInflater` if `DecompressionStream` is not available.

Notes
- Follow official docs for headers and signature: https://open-live.bilibili.com/document/74eec767-e594-7ddd-6aba-257e8317c05d
- H5 plugin signature: https://open-live.bilibili.com/document/ad4901b8-c13e-7a20-e07e-410ad182564a
- Long-link protocol and zlib: https://open-live.bilibili.com/document/657d8e34-f926-a133-16c0-300c1afc6e6b
- License: See `LICENSE` file in the repository root for the full text.

Testing
- Unit tests are provided in `tests/` (skeleton). Use vitest/jest to run.
