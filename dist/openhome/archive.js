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
export const ArchiveStatus = { all: "all", is_pubing: "is_pubing", pubed: "pubed", not_pubed: "not_pubed" };
export const UploadUTypeSmallFile = 0;
export const UploadUTypePart = 1;
export class ArchiveAPI {
    constructor(bs) {
        this.bs = bs;
    }
    get app() { return this.bs.app; }
    async edit(accessToken, req) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/edit?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req),
        });
        const result = await checkResp(resp);
        return result.data;
    }
    async delete(accessToken, resourceID) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/delete?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ resource_id: resourceID }),
        });
        await checkResp(resp);
    }
    async view(accessToken, resourceID) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/view?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}&resource_id=${encodeURIComponent(resourceID)}`);
        const result = await checkResp(resp);
        return result.data;
    }
    async viewList(accessToken, req) {
        const u = new URL(`https://member.bilibili.com/arcopen/fn/archive/view/list`);
        u.searchParams.set("client_id", this.app.appCfg.client_id);
        u.searchParams.set("access_token", accessToken);
        u.searchParams.set("pn", String(req.pn));
        u.searchParams.set("ps", String(req.ps));
        u.searchParams.set("status", req.status);
        const resp = await fetch(u.toString());
        const result = await checkResp(resp);
        return result.data;
    }
    async typeList(accessToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/type/list?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
        const result = await checkResp(resp);
        return result.data;
    }
    async uploadInit(accessToken, req) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/video/init?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req),
        });
        const result = await checkResp(resp);
        return result.data;
    }
    async uploadComplete(uploadToken) {
        const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/video/complete?upload_token=${encodeURIComponent(uploadToken)}`, { method: "POST", headers: { "Content-Type": "application/json" } });
        await checkResp(resp);
    }
    async submit(accessToken, uploadToken, req) {
        const u = new URL(`https://member.bilibili.com/arcopen/fn/archive/add-by-utoken`);
        u.searchParams.set("client_id", this.app.appCfg.client_id);
        u.searchParams.set("access_token", accessToken);
        u.searchParams.set("upload_token", uploadToken);
        const resp = await fetch(u.toString(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
        const result = await checkResp(resp);
        return result.data;
    }
    async uploadCover(accessToken, file) {
        const form = new FormData();
        form.append("file", file);
        const u = new URL(`https://uat-member.bilibili.com/arcopen/fn/archive/cover/upload`);
        u.searchParams.set("client_id", this.app.appCfg.client_id);
        u.searchParams.set("access_token", accessToken);
        const resp = await fetch(u.toString(), { method: "POST", body: form });
        const result = await checkResp(resp);
        return result.data;
    }
}
