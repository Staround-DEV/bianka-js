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
import { toSortedString, hmacSHA256Hex } from "../utils/crypto.js";

export const H5QueryTimestamp = "Timestamp";
export const H5QueryCode = "Code";
export const H5QueryMid = "Mid";
export const H5QueryCaller = "Caller";
export const H5QueryCodeSign = "CodeSign";
export const H5QueryRoomID = "RoomId";
export const H5QueryPlugEnv = "plug_env";

export interface H5SignatureParams {
  Timestamp: string;
  Code: string;
  Mid: string;
  Caller: string;
  CodeSign: string;
  RoomId?: string;
  plug_env?: string;
}

export function toSortMap(h5: H5SignatureParams): Record<string, string> {
  return {
    [H5QueryTimestamp]: h5.Timestamp,
    [H5QueryCode]: h5.Code,
    [H5QueryMid]: h5.Mid,
    [H5QueryCaller]: h5.Caller,
  };
}

export async function createSignature(h5: H5SignatureParams, accessKeySecret: string): Promise<string> {
  const signStr = toSortedString(toSortMap(h5));
  return hmacSHA256Hex(accessKeySecret, signStr);
}

export async function validateSignature(h5: H5SignatureParams, accessKeySecret: string): Promise<boolean> {
  const sig = await createSignature(h5, accessKeySecret);
  return h5.CodeSign === sig;
}

export function parseH5SignatureParamsFromURL(url: string): H5SignatureParams {
  const u = new URL(url);
  const q = u.searchParams;
  return {
    Timestamp: q.get(H5QueryTimestamp) ?? "",
    Code: q.get(H5QueryCode) ?? "",
    Mid: q.get(H5QueryMid) ?? "",
    Caller: q.get(H5QueryCaller) ?? "",
    CodeSign: q.get(H5QueryCodeSign) ?? "",
    RoomId: q.get(H5QueryRoomID) ?? undefined,
    plug_env: q.get(H5QueryPlugEnv) ?? undefined,
  };
}
