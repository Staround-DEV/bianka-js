export interface Logger {
    info(...args: any[]): void;
    debug(...args: any[]): void;
    error(...args: any[]): void;
}
export declare function defaultLogger(): Logger;
