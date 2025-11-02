import { BasicService } from "./basic.js";
export interface AccountScopesResp {
    scopes: string[];
    openid: string;
}
export interface AccountInfoResp {
    name: string;
    face: string;
    openid: string;
}
export declare class UserAPI {
    private bs;
    constructor(bs: BasicService);
    private get app();
    getAccountScopes(accessToken: string): Promise<AccountScopesResp>;
    getAccountInfo(accessToken: string): Promise<AccountInfoResp>;
}
