export interface PageResp {
    pn: number;
    ps: number;
    total: number;
}
export interface BaseResp<T = any> {
    code: number;
    message: string;
    ttl?: number;
    data: T;
}
export declare function isSuccess(b: BaseResp<any>): boolean;
export declare function checkResp(resp: Response): Promise<BaseResp<any>>;
export interface AppConfig {
    client_id: string;
    client_secret: string;
}
import { OAuthAPI } from "./oauth.js";
import { UserAPI } from "./user.js";
import { LiveAPI } from "./live.js";
import { ArchiveAPI } from "./archive.js";
import { DataAPI } from "./data.js";
export declare class AppClient {
    appCfg: AppConfig;
    OAuth: OAuthAPI;
    User: UserAPI;
    Live: LiveAPI;
    Archive: ArchiveAPI;
    Data: DataAPI;
    constructor(cfg: AppConfig);
}
export declare class BasicService {
    app: AppClient;
    constructor(app: AppClient);
}
export declare class OAuth extends BasicService {
}
export declare class User extends BasicService {
}
export declare class Live extends BasicService {
}
export declare class Archive extends BasicService {
}
export declare class Data extends BasicService {
}
