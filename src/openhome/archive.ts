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

export interface ArchiveEditReq { resource_id: string; title: string; cover: string; tid: number; desc: string; no_reprint: number }
export interface ArchiveEditResp { resource_id: string }
export interface ArchiveViewResp {
  resource_id: string; title: string; cover: string; tid: number; no_reprint: number; desc: string; tag: string; copyright: number; ctime: number; ptime: number;
  video_info: { cid: any; filename: string; duration: number; share_url: string; iframe_url: string };
  addit_info: { state: number; state_desc: string; reject_reason: string };
}
export interface ArchiveViewListResp { page: { pn: number; ps: number; total: number }; list: ArchiveViewResp[] }
export const ArchiveStatus = { all: "all", is_pubing: "is_pubing", pubed: "pubed", not_pubed: "not_pubed" } as const;
export interface ArchiveViewListReq { pn: number; ps: number; status: string }
export interface ArchiveType { id: number; parent: number; name: string; description: string }
export interface ArchiveTypeListResp extends ArchiveType { children: ArchiveType[] }
export interface UploadInitResp { upload_token: string }
export const UploadUTypeSmallFile = 0; export const UploadUTypePart = 1;
export interface UploadInitReq { name: string; utype: number }
export interface ArchiveSubmitResp { resource_id: string }
export interface ArchiveSubmitReq { title: string; cover: string; tid: number; tag: string; desc: string; copyright: number; source: string; no_reprint: number; topic_id: number }
export interface ArchiveUploadCoverResp { url: string }

export class ArchiveAPI {
  constructor(private bs: BasicService) {}
  private get app() { return (this.bs as any).app }

  async edit(accessToken: string, req: ArchiveEditReq): Promise<ArchiveEditResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/edit?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const result = await checkResp(resp);
    return result.data as ArchiveEditResp;
  }

  async delete(accessToken: string, resourceID: string): Promise<void> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/delete?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource_id: resourceID }),
    });
    await checkResp(resp);
  }

  async view(accessToken: string, resourceID: string): Promise<ArchiveViewResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/view?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}&resource_id=${encodeURIComponent(resourceID)}`);
    const result = await checkResp(resp);
    return result.data as ArchiveViewResp;
  }

  async viewList(accessToken: string, req: ArchiveViewListReq): Promise<ArchiveViewListResp> {
    const u = new URL(`https://member.bilibili.com/arcopen/fn/archive/view/list`);
    u.searchParams.set("client_id", this.app.appCfg.client_id);
    u.searchParams.set("access_token", accessToken);
    u.searchParams.set("pn", String(req.pn));
    u.searchParams.set("ps", String(req.ps));
    u.searchParams.set("status", req.status);
    const resp = await fetch(u.toString());
    const result = await checkResp(resp);
    return result.data as ArchiveViewListResp;
  }

  async typeList(accessToken: string): Promise<ArchiveTypeListResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/type/list?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
    const result = await checkResp(resp);
    return result.data as ArchiveTypeListResp;
  }

  async uploadInit(accessToken: string, req: UploadInitReq): Promise<UploadInitResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/video/init?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const result = await checkResp(resp);
    return result.data as UploadInitResp;
  }

  async uploadComplete(uploadToken: string): Promise<void> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/archive/video/complete?upload_token=${encodeURIComponent(uploadToken)}`, { method: "POST", headers: { "Content-Type": "application/json" } });
    await checkResp(resp);
  }

  async submit(accessToken: string, uploadToken: string, req: ArchiveSubmitReq): Promise<ArchiveSubmitResp> {
    const u = new URL(`https://member.bilibili.com/arcopen/fn/archive/add-by-utoken`);
    u.searchParams.set("client_id", this.app.appCfg.client_id);
    u.searchParams.set("access_token", accessToken);
    u.searchParams.set("upload_token", uploadToken);
    const resp = await fetch(u.toString(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
    const result = await checkResp(resp);
    return result.data as ArchiveSubmitResp;
  }

  async uploadCover(accessToken: string, file: Blob): Promise<ArchiveUploadCoverResp> {
    const form = new FormData();
    form.append("file", file);
    const u = new URL(`https://uat-member.bilibili.com/arcopen/fn/archive/cover/upload`);
    u.searchParams.set("client_id", this.app.appCfg.client_id);
    u.searchParams.set("access_token", accessToken);
    const resp = await fetch(u.toString(), { method: "POST", body: form });
    const result = await checkResp(resp);
    return result.data as ArchiveUploadCoverResp;
  }
}
