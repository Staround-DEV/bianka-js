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
import { checkResp } from "./basic.js";
export class LiveAPI {
    constructor(bs) {
        this.bs = bs;
    }
    get app() { return this.bs.app; }
    async getRoomInfo(accessToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/info?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
        const result = await checkResp(resp);
        return result.data;
    }
    async wsStart(accessToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-start?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, { method: "POST" });
        const result = await checkResp(resp);
        return result.data;
    }
    async wsHeartbeat(accessToken, connID) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-heartbeat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ conn_id: connID }),
        });
        await checkResp(resp);
    }
    async wsBatchHeartbeat(accessToken, connIDs) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/live/room/ws-batch-heartbeat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ conn_ids: connIDs }),
        });
        const result = await checkResp(resp);
        return result.data;
    }
}
