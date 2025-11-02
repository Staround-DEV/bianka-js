// TypeScript declaration file for bianka-js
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
export interface LiveConfig {
  accessKey: string;
  accessKeySecret: string;
  openPlatformHttpHost?: string;
  appId: number;
}
export interface AnchorInfo { room_id: number; uname: string; uface: string; uid: number }
export interface GameInfo { game_id: string }
export interface WebSocketInfo { auth_body: string; wss_link: string[] }
export interface AppStartResponse { anchor_info: AnchorInfo; game_info: GameInfo; websocket_info: WebSocketInfo }
export interface AppBatchHeartbeatResponse { failed_game_ids: string[] }
export class LiveClient {
  constructor(cfg: LiveConfig);
  appStart(code: string): Promise<AppStartResponse>;
  appEnd(gameId: string): Promise<void>;
  appHeartbeat(gameId: string): Promise<void>;
  appBatchHeartbeat(gameIds: string[]): Promise<AppBatchHeartbeatResponse>;
  verifyH5RequestSignature(url: string): Promise<boolean>;
}

export type DispatcherHandle = (wsClient: WsClient, msg: any) => Promise<void> | void;
export type DispatcherHandleMap = { [op: number]: DispatcherHandle };
export type WsClientCloseCallback = (wsClient: WsClient, startResp: StartResp, closeType: number) => void;
export interface StartResp { GetAuthBody(): Uint8Array; GetLinks(): string[] }
export class WsClient {
  constructor(startResp: StartResp, dispatcherHandleMap: DispatcherHandleMap, logger?: any);
  withOnClose(onClose: WsClientCloseCallback): WsClient;
  isAuthed(): boolean;
  dial(...links: string[]): Promise<void>;
  run(): void;
  sendAuth(): Promise<void>;
  sendHeartbeat(): Promise<void>;
  close(): void;
}

export namespace protoOp {
  const OperationHeartbeat: number;
  const OperationHeartbeatReply: number;
  const OperationMessage: number;
  const OperationUserAuthentication: number;
  const OperationUserAuthenticationReply: number;
}

export namespace protoPack {
  function setInflater(fn: (raw: Uint8Array) => Promise<Uint8Array> | null): void;
  function packMessage(sequenceID: number, operation: number, raw: Uint8Array | null): any;
  function unpackMessage(raw: Uint8Array): Promise<any[]>;
}

