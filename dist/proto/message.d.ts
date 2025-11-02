export interface Header {
    packLength: number;
    headLength: number;
    version: number;
    operation: number;
    sequence: number;
}
export interface Message {
    header: Header;
    payload: Uint8Array;
}
export declare function headerToBytes(h: Header): Uint8Array;
export declare function messageToBytes(m: Message): Uint8Array;
