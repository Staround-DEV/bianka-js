export interface CommonHeaderInit {
    contentType?: string;
    acceptType?: string;
    timestamp: string;
    signatureMethod: string;
    signatureVersion: string;
    authorization?: string;
    nonce: string;
    accessKeyID: string;
    contentMD5: string;
}
export declare class CommonHeader {
    contentType: string;
    acceptType: string;
    timestamp: string;
    signatureMethod: string;
    signatureVersion: string;
    authorization: string;
    nonce: string;
    accessKeyID: string;
    contentMD5: string;
    constructor(init: CommonHeaderInit);
    toMap(): Record<string, string>;
    toSortMap(): Record<string, string>;
    createSignature(accessKeySecret: string): Promise<string>;
}
export interface BaseResp<T = any> {
    code: number;
    message: string;
    request_id?: string;
    data: T;
}
export declare function success(resp: BaseResp<any>): boolean;
export interface WebSocketInfo {
    auth_body: string;
    wss_link: string[];
}
export interface AnchorInfo {
    room_id: number;
    uname: string;
    uface: string;
    uid: number;
}
export interface GameInfo {
    game_id: string;
}
export interface AppStartRequest {
    code: string;
    app_id: number;
}
export interface AppStartResponse {
    anchor_info: AnchorInfo;
    game_info: GameInfo;
    websocket_info: WebSocketInfo;
}
export interface AppEndRequest {
    game_id: string;
    app_id: number;
}
export interface AppHeartbeatRequest {
    game_id: string;
}
export interface AppBatchHeartbeatRequest {
    game_ids: string[];
}
export interface AppBatchHeartbeatResponse {
    failed_game_ids: string[];
}
export declare function contentMD5(body: string): string;
