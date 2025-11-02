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
import { BasicService } from "./basic.js";

export const Scopes = {
  USER_INFO: "USER_INFO",
  USER_DATA: "USER_DATA",
  ARC_BASE: "ARC_BASE",
  ARC_DATA: "ARC_DATA",
  ATC_BASE: "ATC_BASE",
  ATC_DATA: "ATC_DATA",
  USER_ACTIVITY: "USER_ACTIVITY",
  SHOP_STORE_INFO: "SHOP_STORE_INFO",
  SHOP_ORDER_INFO: "SHOP_ORDER_INFO",
  SHOP_COMMODITY_INFO: "SHOP_COMMODITY_INFO",
  LIVE_ROOM_DATA: "LIVE_ROOM_DATA",
} as const;

export class OAuthGenerator {
  private clientID: string;
  private mobileUI = false;
  private callbackURL = "";
  private state = "";
  private navHide = "1"; // OAuth default
  private callbackType = "skip";

  constructor(clientID: string) { this.clientID = clientID }
  getState() { return this.state }
  withEnableMobileUI() { this.mobileUI = true; return this }
  withCallbackURL(url: string) { this.callbackURL = url; return this }
  withState(state: string) { this.state = state; return this }
  withNavHideSystemDefault() { this.navHide = "0"; return this }
  withNavHideOAuthDefault() { this.navHide = "1"; return this }
  withCallbackTypeSkip() { this.callbackType = "skip"; return this }
  withCallbackTypeClose() { this.callbackType = "close"; return this }
  withCallbackTypeBrowser() { this.callbackType = "browser"; return this }

  generateAuthorizationURL(): string {
    if (!this.state) {
      this.state = String(Math.floor(Math.random() * 900000) + 100000);
    }
    const params = new URLSearchParams();
    let basicURL = "https://account.bilibili.com/pc/account-pc/auth/oauth";
    if (this.mobileUI) {
      basicURL = "https://account.bilibili.com/h5/account-h5/auth/oauth";
      params.set("navhide", this.navHide);
      params.set("callback", this.callbackType);
    }
    params.set("client_id", this.clientID);
    params.set("gourl", this.callbackURL);
    params.set("response_type", "code");
    params.set("state", this.state);
    const u = new URL(basicURL);
    u.search = params.toString();
    return u.toString();
  }
}

export interface AccessToken { access_token: string; expires_in: number; refresh_token: string }
export interface Code2AccessTokenResp { access_token: string; expires_in: number; refresh_token: string; scopes: string[] }
export interface RefreshTokenResp { access_token: string; expires_in: number; refresh_token: string }

export class OAuthAPI {
  constructor(private bs: BasicService) {}
  private get app() { return (this.bs as any).app }

  getOAuthGenerator() { return new OAuthGenerator(this.app.appCfg.client_id) }

  async code2AccessToken(code: string): Promise<Code2AccessTokenResp> {
    const resp = await fetch(`https://api.bilibili.com/x/account-oauth2/v1/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: this.app.appCfg.client_id,
        client_secret: this.app.appCfg.client_secret,
        grant_type: "authorization_code",
        code,
      }).toString(),
    });
    const result = await resp.json();
    if (result.code !== 0) throw new Error("request fail");
    return result.data as Code2AccessTokenResp;
  }

  async refreshToken(refreshToken: string): Promise<RefreshTokenResp> {
    const resp = await fetch(`https://api.bilibili.com/x/account-oauth2/v1/refresh_token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: this.app.appCfg.client_id,
        client_secret: this.app.appCfg.client_secret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }).toString(),
    });
    const result = await resp.json();
    if (result.code !== 0) throw new Error("request fail");
    return result.data as RefreshTokenResp;
  }
}
