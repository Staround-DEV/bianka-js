export function headerToBytes(h) {
    const b = new Uint8Array(16);
    const v32 = new DataView(b.buffer);
    v32.setUint32(0, h.packLength, false);
    v32.setUint16(4, h.headLength, false);
    v32.setUint16(6, h.version, false);
    v32.setUint32(8, h.operation, false);
    v32.setUint32(12, h.sequence, false);
    return b;
}
export function messageToBytes(m) {
    const head = headerToBytes(m.header);
    const out = new Uint8Array(head.length + (m.payload?.length || 0));
    out.set(head, 0);
    if (m.payload)
        out.set(m.payload, head.length);
    return out;
}
