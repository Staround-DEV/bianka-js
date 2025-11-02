/*
 * MIT License
 *
 * Copyright (c) 2024 VTB-LINK and runstp.
 *
 * Based on bianka (Golang SDK) — https://github.com/VTB-LINK/bianka
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS," WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS
 * OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER LIABILITY,
 * WHETHER IN AN ACTION OF CONTRACT, TORT, OR OTHERWISE, ARISING FROM, OUT OF,
 * OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import assert from 'node:assert';

import { md5Hex, hmacSHA256Hex, toSortedString } from '../dist/utils/crypto.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseH5SignatureParamsFromURL, createSignature } from '../dist/live/h5.js';
import { packMessage, unpackMessage, HeaderDefaultSequence } from '../dist/proto/pack.js';
import { OperationMessage } from '../dist/proto/op.js';

async function testCrypto() {
  assert.strictEqual(md5Hex(''), 'd41d8cd98f00b204e9800998ecf8427e', 'md5 empty');
  const sig = await hmacSHA256Hex('key', 'data');
  assert.strictEqual(sig.length, 64, 'hmac len');
  assert.strictEqual(toSortedString({ b: '2', a: '1' }), 'a:1\nb:2', 'sorted');
  console.log('[ok] crypto tests');
}

async function testH5() {
  const url = 'https://play-live.bilibili.com/plugins-full/1234567?Timestamp=1650012983&Code=460803&Mid=110000345&Caller=bilibili&CodeSign=8c1fa83955d83960680277122bd31fd6f209a82787d57912c1d3817487bfc2ef';
  const p = parseH5SignatureParamsFromURL(url);
  const secret = 'NPRZADNURSKNGYDFMDKJOOTLQMGDHL';
  const sig = await createSignature(p, secret);
  assert.strictEqual(sig.length, 64, 'h5 sig len');
  console.log('[ok] h5 signature tests');
}

async function testProto() {
  const payload = new TextEncoder().encode(JSON.stringify({ cmd: 'LIVE_OPEN_PLATFORM_DM', data: { msg: 'hi' } }));
  const msg = packMessage(HeaderDefaultSequence, OperationMessage, payload);
  const bytes = new Uint8Array(16 + payload.length);
  const v32 = new DataView(bytes.buffer);
  v32.setUint32(0, msg.header.packLength, false);
  v32.setUint16(4, msg.header.headLength, false);
  v32.setUint16(6, msg.header.version, false);
  v32.setUint32(8, msg.header.operation, false);
  v32.setUint32(12, msg.header.sequence, false);
  bytes.set(payload, 16);
  const msgs = await unpackMessage(bytes);
  assert.strictEqual(msgs.length, 1);
  assert.strictEqual(msgs[0].header.operation, OperationMessage);
  console.log('[ok] proto pack/unpack tests');
}

async function testLicenseHeaders() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const root = path.resolve(__dirname, '..');
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf-8');
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright \(c\) 2024 VTB-LINK and runstp\./);

  const filesToCheck = [
    path.join(root, 'src', 'index.ts'),
    path.join(root, 'src', 'live', 'client.ts'),
    path.join(root, 'src', 'basic', 'wsClient.ts'),
    path.join(root, 'src', 'proto', 'pack.ts'),
    path.join(root, 'src', 'openhome', 'basic.ts'),
  ];
  for (const f of filesToCheck) {
    const content = fs.readFileSync(f, 'utf-8');
    assert.match(content, /MIT License/);
    assert.match(content, /Based on bianka \(Golang SDK\)/);
  }
  console.log('[ok] license headers');
}

(async () => {
  await testCrypto();
  await testH5();
  await testProto();
   await testLicenseHeaders();
  // Validate top-level import doesn't throw (circular deps resolved)
  await import('../dist/index.js');
  console.log('[ok] esm index import');
  console.log('All tests passed');
})();
