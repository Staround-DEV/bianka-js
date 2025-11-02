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
export class UserAPI {
    constructor(bs) {
        this.bs = bs;
    }
    get app() { return this.bs.app; }
    async getAccountScopes(accessToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/user/account/scopes?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
        const result = await checkResp(resp);
        return result.data;
    }
    async getAccountInfo(accessToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/user/account/info?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
        const result = await checkResp(resp);
        return result.data;
    }
}
