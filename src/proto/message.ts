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
export interface Header {
  packLength: number;
  headLength: number;
  version: number;
  operation: number;
  sequence: number;
}

export interface Message {
  header: Header;
  payload: Uint8Array;
}

export function headerToBytes(h: Header): Uint8Array {
  const b = new Uint8Array(16);
  const v32 = new DataView(b.buffer);
  v32.setUint32(0, h.packLength, false);
  v32.setUint16(4, h.headLength, false);
  v32.setUint16(6, h.version, false);
  v32.setUint32(8, h.operation, false);
  v32.setUint32(12, h.sequence, false);
  return b;
}

export function messageToBytes(m: Message): Uint8Array {
  const head = headerToBytes(m.header);
  const out = new Uint8Array(head.length + (m.payload?.length || 0));
  out.set(head, 0);
  if (m.payload) out.set(m.payload, head.length);
  return out;
}
