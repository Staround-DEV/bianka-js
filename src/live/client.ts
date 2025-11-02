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
import { HostProdLiveOpen } from "./constants.js";
import { CommonHeader, BaseResp, AppStartResponse, AppBatchHeartbeatResponse, contentMD5 } from "./types.js";
import { BilibiliRequestFailed, BilibiliResponseNotSuccess } from "../errors/index.js";
import { HmacSha256, BiliVersion, JsonType } from "./constants.js";
import { randStringBytes } from "../utils/crypto.js";
import { validateSignature, parseH5SignatureParamsFromURL, H5SignatureParams } from "./h5.js";

export interface LiveConfig {
  accessKey: string;
  accessKeySecret: string;
  openPlatformHttpHost?: string;
  appId: number;
}

export class LiveClient {
  private cfg: LiveConfig;
  constructor(cfg: LiveConfig) {
    this.cfg = { ...cfg, openPlatformHttpHost: cfg.openPlatformHttpHost ?? HostProdLiveOpen };
  }

  private async doRequest(bodyJSON: string, path: string, nonce: string): Promise<BaseResp<any>> {
    const header = new CommonHeader({
      contentType: JsonType,
      acceptType: JsonType,
      timestamp: Math.floor(Date.now() / 1000).toString(),
      signatureMethod: HmacSha256,
      signatureVersion: BiliVersion,
      nonce,
      accessKeyID: this.cfg.accessKey,
      contentMD5: contentMD5(bodyJSON),
    });
    header.authorization = await header.createSignature(this.cfg.accessKeySecret);

    const resp = await fetch(`${this.cfg.openPlatformHttpHost}${path}`, {
      method: "POST",
      mode: "cors",
      headers: header.toMap(),
      body: bodyJSON,
    });

    if (!resp.ok) {
      throw BilibiliRequestFailed;
    }

    const result = (await resp.json()) as BaseResp<any>;
    if (result.code !== 0) {
      // return result along with error semantics; align with Go SDK behavior
      throw BilibiliResponseNotSuccess;
    }
    return result;
  }

  async appStart(code: string): Promise<AppStartResponse> {
    const req = { code, app_id: this.cfg.appId };
    const resp = await this.doRequest(JSON.stringify(req), "/v2/app/start", randStringBytes(32));
    return resp.data as AppStartResponse;
  }

  async appEnd(gameId: string): Promise<void> {
    const req = { game_id: gameId, app_id: this.cfg.appId };
    await this.doRequest(JSON.stringify(req), "/v2/app/end", randStringBytes(32));
  }

  async appHeartbeat(gameId: string): Promise<void> {
    const req = { game_id: gameId };
    await this.doRequest(JSON.stringify(req), "/v2/app/heartbeat", randStringBytes(32));
  }

  async appBatchHeartbeat(gameIds: string[]): Promise<AppBatchHeartbeatResponse> {
    const req = { game_ids: gameIds };
    const resp = await this.doRequest(JSON.stringify(req), "/v2/app/batchHeartbeat", randStringBytes(32));
    return resp.data as AppBatchHeartbeatResponse;
  }

  async verifyH5RequestSignature(url: string): Promise<boolean> {
    const h5sp = parseH5SignatureParamsFromURL(url);
    return this.verifyH5RequestSignatureWithParams(h5sp);
  }

  async verifyH5RequestSignatureWithParams(h5sp: H5SignatureParams): Promise<boolean> {
    return validateSignature(h5sp, this.cfg.accessKeySecret);
  }
}
