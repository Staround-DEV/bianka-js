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
import {
  AcceptHeader,
  AuthorizationHeader,
  BiliAccessKeyIdHeader,
  BiliContentMD5Header,
  BiliSignatureMethodHeader,
  BiliSignatureNonceHeader,
  BiliSignVersionHeader,
  BiliTimestampHeader,
  ContentTypeHeader,
  HmacSha256,
  JsonType,
} from "./constants.js";
import { hmacSHA256Hex, md5Hex, toSortedString } from "../utils/crypto.js";

export interface CommonHeaderInit {
  contentType?: string;
  acceptType?: string;
  timestamp: string;
  signatureMethod: string;
  signatureVersion: string;
  authorization?: string;
  nonce: string;
  accessKeyID: string;
  contentMD5: string;
}

export class CommonHeader {
  contentType: string;
  acceptType: string;
  timestamp: string;
  signatureMethod: string;
  signatureVersion: string;
  authorization: string = "";
  nonce: string;
  accessKeyID: string;
  contentMD5: string;

  constructor(init: CommonHeaderInit) {
    this.contentType = init.contentType ?? JsonType;
    this.acceptType = init.acceptType ?? JsonType;
    this.timestamp = init.timestamp;
    this.signatureMethod = init.signatureMethod;
    this.signatureVersion = init.signatureVersion;
    this.authorization = init.authorization ?? "";
    this.nonce = init.nonce;
    this.accessKeyID = init.accessKeyID;
    this.contentMD5 = init.contentMD5;
  }

  toMap(): Record<string, string> {
    return {
      [BiliTimestampHeader]: this.timestamp,
      [BiliSignatureMethodHeader]: this.signatureMethod,
      [BiliSignatureNonceHeader]: this.nonce,
      [BiliAccessKeyIdHeader]: this.accessKeyID,
      [BiliSignVersionHeader]: this.signatureVersion,
      [BiliContentMD5Header]: this.contentMD5,
      [AuthorizationHeader]: this.authorization,
      [ContentTypeHeader]: this.contentType,
      [AcceptHeader]: this.acceptType,
    };
  }

  toSortMap(): Record<string, string> {
    return {
      [BiliTimestampHeader]: this.timestamp,
      [BiliSignatureMethodHeader]: this.signatureMethod,
      [BiliSignatureNonceHeader]: this.nonce,
      [BiliAccessKeyIdHeader]: this.accessKeyID,
      [BiliSignVersionHeader]: this.signatureVersion,
      [BiliContentMD5Header]: this.contentMD5,
    };
  }

  async createSignature(accessKeySecret: string): Promise<string> {
    const signStr = toSortedString(this.toSortMap());
    return hmacSHA256Hex(accessKeySecret, signStr);
  }
}

export interface BaseResp<T = any> {
  code: number;
  message: string;
  request_id?: string;
  data: T;
}

export function success(resp: BaseResp<any>) {
  return resp.code === 0;
}

export interface WebSocketInfo {
  auth_body: string;
  wss_link: string[];
}

export interface AnchorInfo { room_id: number; uname: string; uface: string; uid: number; }
export interface GameInfo { game_id: string; }

export interface AppStartRequest { code: string; app_id: number; }
export interface AppStartResponse {
  anchor_info: AnchorInfo;
  game_info: GameInfo;
  websocket_info: WebSocketInfo;
}

export interface AppEndRequest { game_id: string; app_id: number; }
export interface AppHeartbeatRequest { game_id: string; }
export interface AppBatchHeartbeatRequest { game_ids: string[]; }
export interface AppBatchHeartbeatResponse { failed_game_ids: string[]; }

export function contentMD5(body: string): string {
  return md5Hex(body);
}
