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

export interface UserStatResp { following: number; follower: number; arc_passed_total: number }
export interface ArcStatResp { view: number; danmaku: number; reply: number; favorite: number; coin: number; share: number; like: number }
export interface ArcIncStatsResp { inc_click: number; inc_dm: number; icn_reply: number; inc_fav: number; inc_coin: number; inc_share: number; inc_like: number; inc_elec: number }

export interface ArtStartData {
  id: number;
  title: string;
  summary: string;
  banner_url: string;
  template_id: number;
  state: number;
  image_urls: string[];
  publish_time: number;
  ctime: number;
  stats: { view: number; favorite: number; like: number; dislike: number; reply: number; share: number; coin: number };
  reason: string;
  words: number;
  top_video_bvid: string;
}

export type ArtStatResp = Record<string, ArtStartData>;
export interface ArtIncStatsResp { inc_reply: number; inc_read: number; inc_fav: number; inc_likes: number; inc_share: number; inc_coin: number }

export class DataAPI {
  constructor(private bs: BasicService) {}
  private get app() { return (this.bs as any).app }

  async userStat(accessToken: string): Promise<UserStatResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/data/user/stat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
    const result = await checkResp(resp);
    return result.data as UserStatResp;
  }

  async arcStat(accessToken: string, resourceID: string): Promise<ArcStatResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/data/arc/stat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}&resource_id=${encodeURIComponent(resourceID)}`);
    const result = await checkResp(resp);
    return result.data as ArcStatResp;
  }

  async arcIncStats(accessToken: string): Promise<ArcIncStatsResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/data/arc/inc-stats?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`);
    const result = await checkResp(resp);
    return result.data as ArcIncStatsResp;
  }

  async artStat(accessToken: string, ids: string[]): Promise<ArtStatResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/data/art/stat?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, {
      method: "GET",
      headers: { "x1-bilispy-color": "article-open" },
    });
    const url = new URL(resp.url);
    url.searchParams.set("ids", ids.join(","));
    const resp2 = await fetch(url.toString(), { headers: { "x1-bilispy-color": "article-open" } });
    const result = await checkResp(resp2);
    return result.data as ArtStatResp;
  }

  async artIncStats(accessToken: string): Promise<ArtIncStatsResp> {
    const resp = await fetch(`https://member.bilibili.com/arcopen/fn/data/art/inc-stats?client_id=${this.app.appCfg.client_id}&access_token=${encodeURIComponent(accessToken)}`, { headers: { "x1-bilispy-color": "article-open" } });
    const result = await checkResp(resp);
    return result.data as ArtIncStatsResp;
  }
}
