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
};
export class OAuthGenerator {
    constructor(clientID) {
        this.mobileUI = false;
        this.callbackURL = "";
        this.state = "";
        this.navHide = "1"; // OAuth default
        this.callbackType = "skip";
        this.clientID = clientID;
    }
    getState() { return this.state; }
    withEnableMobileUI() { this.mobileUI = true; return this; }
    withCallbackURL(url) { this.callbackURL = url; return this; }
    withState(state) { this.state = state; return this; }
    withNavHideSystemDefault() { this.navHide = "0"; return this; }
    withNavHideOAuthDefault() { this.navHide = "1"; return this; }
    withCallbackTypeSkip() { this.callbackType = "skip"; return this; }
    withCallbackTypeClose() { this.callbackType = "close"; return this; }
    withCallbackTypeBrowser() { this.callbackType = "browser"; return this; }
    generateAuthorizationURL() {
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
export class OAuthAPI {
    constructor(bs) {
        this.bs = bs;
    }
    get app() { return this.bs.app; }
    getOAuthGenerator() { return new OAuthGenerator(this.app.appCfg.client_id); }
    async code2AccessToken(code) {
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
        if (result.code !== 0)
            throw new Error("request fail");
        return result.data;
    }
    async refreshToken(refreshToken) {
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
        if (result.code !== 0)
            throw new Error("request fail");
        return result.data;
    }
}
