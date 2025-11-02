export declare const H5QueryTimestamp = "Timestamp";
export declare const H5QueryCode = "Code";
export declare const H5QueryMid = "Mid";
export declare const H5QueryCaller = "Caller";
export declare const H5QueryCodeSign = "CodeSign";
export declare const H5QueryRoomID = "RoomId";
export declare const H5QueryPlugEnv = "plug_env";
export interface H5SignatureParams {
    Timestamp: string;
    Code: string;
    Mid: string;
    Caller: string;
    CodeSign: string;
    RoomId?: string;
    plug_env?: string;
}
export declare function toSortMap(h5: H5SignatureParams): Record<string, string>;
export declare function createSignature(h5: H5SignatureParams, accessKeySecret: string): Promise<string>;
export declare function validateSignature(h5: H5SignatureParams, accessKeySecret: string): Promise<boolean>;
export declare function parseH5SignatureParamsFromURL(url: string): H5SignatureParams;
