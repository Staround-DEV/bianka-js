export declare function md5Hex(str: string): string;
export declare function hmacSHA256Hex(key: string, data: string): Promise<string>;
export declare function toSortedString(payloadMap: Record<string, string>): string;
export declare function randStringBytes(n: number): string;
