export class MapStorage {
    constructor() {
        this.m = new Map();
    }
    get(key) { return this.m.get(key) ?? null; }
    set(key, val) { this.m.set(key, val); }
    del(key) { this.m.delete(key); }
}
