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
import { defaultLogger } from "./logger.js";
import { packMessage, unpackMessage, HeaderDefaultSequence } from "../proto/pack.js";
import { OperationHeartbeat, OperationUserAuthentication, OperationUserAuthenticationReply, OperationHeartbeatReply } from "../proto/op.js";
import { BilibiliWebsocketAuthFailed } from "../errors/index.js";
export const CloseAuthFailed = 1;
export const CloseActively = 2;
export const CloseReadingConnError = 3;
export const CloseReceivedShutdownMessage = 4;
export const CloseTypeUnknown = 5;
export class WsClient {
    constructor(startResp, dispatcherHandleMap, logger) {
        this.conn = null;
        this.msgQueue = [];
        this.dispatcher = {};
        this.authed = false;
        this.heartbeatTimer = null;
        this.authTimer = null;
        this.logger = logger ?? defaultLogger();
        this.startResp = startResp;
        this.dispatcher = {
            [OperationUserAuthenticationReply]: this.authResp.bind(this),
            [OperationHeartbeatReply]: this.heartBeatResp.bind(this),
            ...dispatcherHandleMap,
        };
    }
    withOnClose(onClose) { this.onClose = onClose; return this; }
    isAuthed() { return this.authed; }
    async dial(...links) {
        let lastErr = null;
        for (const link of links) {
            try {
                await new Promise((resolve, reject) => {
                    const ws = new WebSocket(link);
                    ws.binaryType = "arraybuffer";
                    ws.onopen = () => resolve();
                    ws.onerror = (ev) => reject(ev);
                    ws.onclose = (ev) => {
                        if (!this.authed)
                            this.closeWithType(CloseAuthFailed);
                    };
                    ws.onmessage = async (ev) => {
                        try {
                            const data = ev.data instanceof ArrayBuffer ? new Uint8Array(ev.data) : new Uint8Array(await ev.data.arrayBuffer());
                            const msgs = await unpackMessage(data);
                            for (const m of msgs) {
                                const handle = this.dispatcher[m.header.operation];
                                if (handle)
                                    await handle(this, m);
                            }
                        }
                        catch (e) {
                            this.logger.error("read message fail", e);
                            this.closeWithType(CloseReadingConnError);
                        }
                    };
                    this.conn = ws;
                });
                this.logger.info("dial success");
                return;
            }
            catch (e) {
                lastErr = e;
                this.logger.error("websocket dial fail", e);
            }
        }
        throw lastErr ?? new Error("websocket dial fail");
    }
    run() {
        // heartbeat every 15s (ws), align with Go client
        this.heartbeatTimer = setInterval(() => {
            this.logger.debug("ws send heartbeat");
            this.sendHeartbeat().catch((e) => this.logger.error("send heartbeat fail", e));
        }, 15000);
        // auth timer 10s
        this.authTimer = setTimeout(() => {
            if (!this.authed) {
                this.logger.error("auth timeout");
                this.closeWithType(CloseAuthFailed);
            }
        }, 10000);
    }
    async sendMessage(msg) {
        if (!this.conn)
            throw new Error("ws not connected");
        const bytes = new Uint8Array(16 + (msg.payload?.length || 0));
        bytes.set(headerToBytes(msg.header), 0);
        if (msg.payload)
            bytes.set(msg.payload, 16);
        this.conn.send(bytes);
    }
    async sendAuth() {
        const payload = this.startResp.GetAuthBody();
        const msg = packMessage(HeaderDefaultSequence, OperationUserAuthentication, payload);
        if (!this.conn)
            throw new Error("ws not connected");
        this.conn.send(new Uint8Array([...headerToBytes(msg.header), ...(msg.payload || new Uint8Array())]));
    }
    async sendHeartbeat() {
        const msg = packMessage(HeaderDefaultSequence, OperationHeartbeat, null);
        if (!this.conn)
            throw new Error("ws not connected");
        this.conn.send(new Uint8Array([...headerToBytes(msg.header)]));
    }
    close() { this.closeWithType(CloseActively); }
    closeWithType(t) {
        this.logger.info("ws client close", t);
        try {
            this.conn?.close();
        }
        catch { }
        if (this.heartbeatTimer)
            clearInterval(this.heartbeatTimer);
        if (this.authTimer)
            clearTimeout(this.authTimer);
        if (this.onClose)
            this.onClose(this, this.startResp, t);
    }
    async authResp(_ws, msg) {
        try {
            const payloadText = new TextDecoder().decode(msg.payload);
            const obj = JSON.parse(payloadText);
            if (obj.code !== 0)
                throw BilibiliWebsocketAuthFailed;
            this.logger.info("auth success");
            this.authed = true;
        }
        catch (e) {
            this.logger.error("auth fail", e);
            this.closeWithType(CloseAuthFailed);
        }
    }
    async heartBeatResp(_ws, _msg) { this.logger.debug("heartbeat success"); }
}
function headerToBytes(h) {
    const b = new Uint8Array(16);
    const v32 = new DataView(b.buffer);
    v32.setUint32(0, h.packLength, false);
    v32.setUint16(4, h.headLength, false);
    v32.setUint16(6, h.version, false);
    v32.setUint32(8, h.operation, false);
    v32.setUint32(12, h.sequence, false);
    return b;
}
