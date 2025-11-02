export interface Storage {
    get(key: string): Uint8Array | null;
    set(key: string, val: Uint8Array): void;
    del(key: string): void;
}
export declare class MapStorage implements Storage {
    private m;
    get(key: string): Uint8Array | null;
    set(key: string, val: Uint8Array): void;
    del(key: string): void;
}
