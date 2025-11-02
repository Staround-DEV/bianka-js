import { BasicService } from "./basic.js";
export declare const Scopes: {
    readonly USER_INFO: "USER_INFO";
    readonly USER_DATA: "USER_DATA";
    readonly ARC_BASE: "ARC_BASE";
    readonly ARC_DATA: "ARC_DATA";
    readonly ATC_BASE: "ATC_BASE";
    readonly ATC_DATA: "ATC_DATA";
    readonly USER_ACTIVITY: "USER_ACTIVITY";
    readonly SHOP_STORE_INFO: "SHOP_STORE_INFO";
    readonly SHOP_ORDER_INFO: "SHOP_ORDER_INFO";
    readonly SHOP_COMMODITY_INFO: "SHOP_COMMODITY_INFO";
    readonly LIVE_ROOM_DATA: "LIVE_ROOM_DATA";
};
export declare class OAuthGenerator {
    private clientID;
    private mobileUI;
    private callbackURL;
    private state;
    private navHide;
    private callbackType;
    constructor(clientID: string);
    getState(): string;
    withEnableMobileUI(): this;
    withCallbackURL(url: string): this;
    withState(state: string): this;
    withNavHideSystemDefault(): this;
    withNavHideOAuthDefault(): this;
    withCallbackTypeSkip(): this;
    withCallbackTypeClose(): this;
    withCallbackTypeBrowser(): this;
    generateAuthorizationURL(): string;
}
export interface AccessToken {
    access_token: string;
    expires_in: number;
    refresh_token: string;
}
export interface Code2AccessTokenResp {
    access_token: string;
    expires_in: number;
    refresh_token: string;
    scopes: string[];
}
export interface RefreshTokenResp {
    access_token: string;
    expires_in: number;
    refresh_token: string;
}
export declare class OAuthAPI {
    private bs;
    constructor(bs: BasicService);
    private get app();
    getOAuthGenerator(): OAuthGenerator;
    code2AccessToken(code: string): Promise<Code2AccessTokenResp>;
    refreshToken(refreshToken: string): Promise<RefreshTokenResp>;
}
