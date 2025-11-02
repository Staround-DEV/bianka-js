import { BasicService } from "./basic.js";
export interface RoomInfoResp {
    open_id: string;
    room_id: number;
    title: string;
    is_streaming: boolean;
    is_banned: boolean;
}
export interface WsStartResp {
    conn_id: string;
    websocket_info: {
        auth_body: string;
        wss_link: string[];
    };
}
export declare class LiveAPI {
    private bs;
    constructor(bs: BasicService);
    private get app();
    getRoomInfo(accessToken: string): Promise<RoomInfoResp>;
    wsStart(accessToken: string): Promise<WsStartResp>;
    wsHeartbeat(accessToken: string, connID: string): Promise<void>;
    wsBatchHeartbeat(accessToken: string, connIDs: string[]): Promise<{
        failed_conn_ids: string[];
    }>;
}
