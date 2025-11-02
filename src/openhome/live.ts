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
import { BasicService, checkResp } from "./basic.js";

export interface RoomInfoResp { open_id: string; room_id: number; title: string; is_streaming: boolean; is_banned: boolean }
export interface WsStartResp { conn_id: string; websocket_info: { auth_body: string; wss_link: string[] } }

export class LiveAPI {
  constructor(private bs: BasicService) {}
  private get app() { return (this.bs as any).app }

  async getRoomInfo(accessToken: string): Promise<RoomInfoResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/info?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
    const result = await checkResp(resp);
    return result.data as RoomInfoResp;
  }

  async wsStart(accessToken: string): Promise<WsStartResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-start?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, { method: "POST" });
    const result = await checkResp(resp);
    return result.data as WsStartResp;
  }

  async wsHeartbeat(accessToken: string, connID: string): Promise<void> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-heartbeat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}` , {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conn_id: connID }),
    });
    await checkResp(resp);
  }

  async wsBatchHeartbeat(accessToken: string, connIDs: string[]): Promise<{ failed_conn_ids: string[] }> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-batch-heartbeat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}` , {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conn_ids: connIDs }),
    });
    const result = await checkResp(resp);
    return result.data as { failed_conn_ids: string[] };
  }
}
