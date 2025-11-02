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
import { BilibiliRequestFailed, BilibiliResponseNotSuccess } from "../errors/index.js";

export interface PageResp { pn: number; ps: number; total: number }
export interface BaseResp<T = any> { code: number; message: string; ttl?: number; data: T }

export function isSuccess(b: BaseResp<any>) { return b.code === 0 }

export async function checkResp(resp: Response): Promise<BaseResp<any>> {
  if (!resp.ok) throw BilibiliRequestFailed;
  const result = await resp.json();
  if (!isSuccess(result)) throw BilibiliResponseNotSuccess;
  return result;
}

export interface AppConfig { client_id: string; client_secret: string }

// Forward declarations for API classes; actual implementations live in sibling files
import { OAuthAPI } from "./oauth.js";
import { UserAPI } from "./user.js";
import { LiveAPI } from "./live.js";
import { ArchiveAPI } from "./archive.js";
import { DataAPI } from "./data.js";

export class AppClient {
  appCfg: AppConfig;
  OAuth: OAuthAPI; User: UserAPI; Live: LiveAPI; Archive: ArchiveAPI; Data: DataAPI;
  constructor(cfg: AppConfig) {
    this.appCfg = cfg;
    const bs = new BasicService(this);
    this.OAuth = new OAuthAPI(bs);
    this.User = new UserAPI(bs);
    this.Live = new LiveAPI(bs);
    this.Archive = new ArchiveAPI(bs);
    this.Data = new DataAPI(bs);
  }
}

export class BasicService { constructor(public app: AppClient) {} }

export class OAuth extends BasicService {}
export class User extends BasicService {}
export class Live extends BasicService {}
export class Archive extends BasicService {}
export class Data extends BasicService {}
