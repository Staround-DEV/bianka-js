import { AppStartResponse, AppBatchHeartbeatResponse } from "./types.js";
import { H5SignatureParams } from "./h5.js";
export interface LiveConfig {
    accessKey: string;
    accessKeySecret: string;
    openPlatformHttpHost?: string;
    appId: number;
}
export declare class LiveClient {
    private cfg;
    constructor(cfg: LiveConfig);
    private doRequest;
    appStart(code: string): Promise<AppStartResponse>;
    appEnd(gameId: string): Promise<void>;
    appHeartbeat(gameId: string): Promise<void>;
    appBatchHeartbeat(gameIds: string[]): Promise<AppBatchHeartbeatResponse>;
    verifyH5RequestSignature(url: string): Promise<boolean>;
    verifyH5RequestSignatureWithParams(h5sp: H5SignatureParams): Promise<boolean>;
}
