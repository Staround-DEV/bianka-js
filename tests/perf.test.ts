// Simple performance test: proto parsing throughput
import { packMessage, unpackMessage, HeaderDefaultSequence } from '../src/proto/pack';
import { OperationMessage } from '../src/proto/op';

async function run() {
  const payload = new TextEncoder().encode(JSON.stringify({ cmd: 'LIVE_OPEN_PLATFORM_DM', data: { msg: 'hi' } }));
  const sample = new Uint8Array(16 + payload.length);
  const v32 = new DataView(sample.buffer);
  v32.setUint32(0, 16 + payload.length, false);
  v32.setUint16(4, 16, false);
  v32.setUint16(6, 0, false);
  v32.setUint32(8, OperationMessage, false);
  v32.setUint32(12, HeaderDefaultSequence, false);
  sample.set(payload, 16);

  const N = 1000;
  const t0 = performance.now();
  for (let i = 0; i < N; i++) {
    await unpackMessage(sample);
  }
  const t1 = performance.now();
  console.log(`[perf] ${N} parses in ${(t1 - t0).toFixed(1)}ms`);
}
run();

