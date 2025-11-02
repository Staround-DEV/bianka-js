import { packMessage, unpackMessage, HeaderDefaultSequence } from '../src/proto/pack';
import { OperationMessage } from '../src/proto/op';

async function run() {
  const payload = new TextEncoder().encode(JSON.stringify({cmd:'LIVE_OPEN_PLATFORM_DM', data:{msg:'hi'}}));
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
  console.assert(msgs.length === 1 && msgs[0].header.operation === OperationMessage, 'unpack');
}
run();

