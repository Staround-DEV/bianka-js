import { Logger } from "./logger.js";
export type DispatcherHandle = (wsClient: WsClient, msg: {
    header: any;
    payload: Uint8Array;
}) => Promise<void> | void;
export type DispatcherHandleMap = {
    [op: number]: DispatcherHandle;
};
export interface StartResp {
    GetAuthBody(): Uint8Array;
    GetLinks(): string[];
}
export type WsClientCloseCallback = (wsClient: WsClient, startResp: StartResp, closeType: number) => void;
export declare const CloseAuthFailed = 1;
export declare const CloseActively = 2;
export declare const CloseReadingConnError = 3;
export declare const CloseReceivedShutdownMessage = 4;
export declare const CloseTypeUnknown = 5;
export declare class WsClient {
    private logger;
    private conn;
    private msgQueue;
    private dispatcher;
    private startResp;
    private authed;
    private onClose?;
    private heartbeatTimer;
    private authTimer;
    constructor(startResp: StartResp, dispatcherHandleMap: DispatcherHandleMap, logger?: Logger);
    withOnClose(onClose: WsClientCloseCallback): WsClient;
    isAuthed(): boolean;
    dial(...links: string[]): Promise<void>;
    run(): void;
    sendMessage(msg: {
        header: any;
        payload: Uint8Array;
    }): Promise<void>;
    sendAuth(): Promise<void>;
    sendHeartbeat(): Promise<void>;
    close(): void;
    closeWithType(t: number): void;
    authResp(_ws: WsClient, msg: any): Promise<void>;
    heartBeatResp(_ws: WsClient, _msg: any): Promise<void>;
}
