export const PackageHeaderTotalLength = 16;
export const BodyProtocolVersionNormal = 0;
export const BodyProtocolVersionZlib = 2;
export const HeaderDefaultVersion = 1;
export const HeaderDefaultOperation = 1;
export const HeaderDefaultSequence = 1;
let inflater = null;
export function setInflater(fn) {
    inflater = fn;
}
export function packHeader(sequenceID, packLength, operation) {
    return {
        packLength: PackageHeaderTotalLength + packLength,
        headLength: PackageHeaderTotalLength,
        version: HeaderDefaultVersion,
        operation,
        sequence: sequenceID,
    };
}
export function unpackHeader(head) {
    if (head.length !== PackageHeaderTotalLength)
        throw new Error("pack length error: header");
    const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
    return {
        packLength: v.getUint32(0, false),
        headLength: v.getUint16(4, false),
        version: v.getUint16(6, false),
        operation: v.getUint32(8, false),
        sequence: v.getUint32(12, false),
    };
}
async function tryInflate(raw) {
    if (inflater)
        return inflater(raw);
    // Attempt use of DecompressionStream if available
    if (typeof globalThis.DecompressionStream !== "undefined") {
        const ds = new globalThis.DecompressionStream("deflate");
        const inflating = new Response(raw).body.pipeThrough(ds);
        const ab = await new Response(inflating).arrayBuffer();
        return new Uint8Array(ab);
    }
    throw new Error("zlib inflate not available; please set inflater via setInflater");
}
export async function unpackMessage(raw) {
    const messages = [];
    if (raw.length <= PackageHeaderTotalLength)
        throw new Error("pack length error: packet defect");
    let head = unpackHeader(raw.subarray(0, PackageHeaderTotalLength));
    if (head.packLength > raw.length)
        throw new Error("pack length error: packet defect");
    if (head.version === BodyProtocolVersionZlib) {
        raw = await tryInflate(raw.subarray(PackageHeaderTotalLength));
        // after inflate, raw may contain multiple proto packets
    }
    while (raw.length > 0) {
        head = unpackHeader(raw.subarray(0, PackageHeaderTotalLength));
        if (head.packLength > raw.length)
            throw new Error("pack length error: packet defect");
        const payload = raw.subarray(head.headLength, head.packLength);
        messages.push({ header: head, payload: new Uint8Array(payload) });
        raw = raw.subarray(head.packLength);
    }
    return messages;
}
export function packMessage(sequenceID, operation, raw) {
    const payload = raw ?? new Uint8Array();
    return { header: packHeader(sequenceID, payload.length, operation), payload };
}
