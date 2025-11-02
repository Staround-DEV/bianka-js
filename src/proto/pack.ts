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
import { Header, Message, headerToBytes } from "./message.js";

export const PackageHeaderTotalLength = 16;
export const BodyProtocolVersionNormal = 0;
export const BodyProtocolVersionZlib = 2;
export const HeaderDefaultVersion = 1;
export const HeaderDefaultOperation = 1;
export const HeaderDefaultSequence = 1;

export type Inflater = (raw: Uint8Array) => Promise<Uint8Array>;

let inflater: Inflater | null = null;

export function setInflater(fn: Inflater | null) {
  inflater = fn;
}

export function packHeader(sequenceID: number, packLength: number, operation: number): Header {
  return {
    packLength: PackageHeaderTotalLength + packLength,
    headLength: PackageHeaderTotalLength,
    version: HeaderDefaultVersion,
    operation,
    sequence: sequenceID,
  };
}

export function unpackHeader(head: Uint8Array): Header {
  if (head.length !== PackageHeaderTotalLength) throw new Error("pack length error: header");
  const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
  return {
    packLength: v.getUint32(0, false),
    headLength: v.getUint16(4, false),
    version: v.getUint16(6, false),
    operation: v.getUint32(8, false),
    sequence: v.getUint32(12, false),
  };
}

async function tryInflate(raw: Uint8Array): Promise<Uint8Array> {
  if (inflater) return inflater(raw);
  // Attempt use of DecompressionStream if available
  if (typeof (globalThis as any).DecompressionStream !== "undefined") {
    const ds = new (globalThis as any).DecompressionStream("deflate");
    const inflating = new Response(raw as any).body!.pipeThrough(ds);
    const ab = await new Response(inflating).arrayBuffer();
    return new Uint8Array(ab);
  }
  throw new Error("zlib inflate not available; please set inflater via setInflater");
}

export async function unpackMessage(raw: Uint8Array): Promise<Message[]> {
  const messages: Message[] = [];
  if (raw.length <= PackageHeaderTotalLength) throw new Error("pack length error: packet defect");

  let head = unpackHeader(raw.subarray(0, PackageHeaderTotalLength));
  if (head.packLength > raw.length) throw new Error("pack length error: packet defect");

  if (head.version === BodyProtocolVersionZlib) {
    raw = await tryInflate(raw.subarray(PackageHeaderTotalLength));
    // after inflate, raw may contain multiple proto packets
  }

  while (raw.length > 0) {
    head = unpackHeader(raw.subarray(0, PackageHeaderTotalLength));
    if (head.packLength > raw.length) throw new Error("pack length error: packet defect");
    const payload = raw.subarray(head.headLength, head.packLength);
    messages.push({ header: head, payload: new Uint8Array(payload) });
    raw = raw.subarray(head.packLength);
  }
  return messages;
}

export function packMessage(sequenceID: number, operation: number, raw: Uint8Array | null): Message {
  const payload = raw ?? new Uint8Array();
  return { header: packHeader(sequenceID, payload.length, operation), payload };
}
