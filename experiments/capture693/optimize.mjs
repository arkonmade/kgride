// Specific to the texture + positions + UV + index layout produced by capture692.
import { MeshoptEncoder as E, MeshoptSimplifier as S } from "meshoptimizer";
import { readFileSync, writeFileSync } from "node:fs";
await Promise.all([S.ready, E.ready]);
const src = readFileSync("data/capture692/detail.glb");
const n = src.readUInt32LE(12);
const doc = JSON.parse(src.subarray(20, 20 + n));
const views = doc.bufferViews;
function input(i, T) {
  const v = views[i];
  return new T(
    src.buffer,
    src.byteOffset + n + 28 + v.byteOffset,
    v.byteLength / T.BYTES_PER_ELEMENT,
  );
}
const pos = input(0, Float32Array),
  uv = input(1, Float32Array),
  faces = input(2, Uint32Array);
const [indices, error] = S.simplify(
  faces,
  pos,
  3,
  Math.floor((faces.length * 0.48) / 3) * 3,
  0.0015,
  ["LockBorder"],
);
const [remap, count] = E.reorderMesh(indices, true, true);
const p = new Float32Array(count * 3),
  u = new Uint16Array(count * 2);
for (let i = 0; i < remap.length; i++) {
  const j = remap[i];
  if (j >= count) continue;
  p.set(pos.subarray(i * 3, i * 3 + 3), j * 3);
  for (let a = 0; a < 2; a++) u[j * 2 + a] = Math.round(65535 * uv[i * 2 + a]);
}
const ext = "EXT_meshopt_compression";
doc.extensionsUsed.push(ext);
doc.extensionsRequired = [ext];
let bytes = 0,
  decoded = 0;
const parts = [];
function append(b) {
  const offset = bytes,
    pad = (4 - (b.length % 4)) % 4;
  parts.push(b, Buffer.alloc(pad));
  bytes += b.length + pad;
  return offset;
}
for (const [i, array, stride, mode] of [
  [0, p, 12, "ATTRIBUTES"],
  [1, u, 4, "ATTRIBUTES"],
  [2, indices, 4, "TRIANGLES"],
]) {
  const num = array.byteLength / stride;
  const b = E.encodeGltfBuffer(
    new Uint8Array(array.buffer, array.byteOffset, array.byteLength),
    num,
    stride,
    mode,
  );
  views[i] = {
    buffer: 1,
    byteLength: array.byteLength,
    byteOffset: decoded,
    extensions: {
      [ext]: {
        buffer: 0,
        byteOffset: append(b),
        byteLength: b.length,
        byteStride: stride,
        count: num,
        mode,
      },
    },
  };
  decoded += array.byteLength;
  doc.accessors[i].count = num;
}
Object.assign(doc.accessors[1], { normalized: true, componentType: 5123 });
const jpg = input(3, Uint8Array);
views[3] = { buffer: 0, byteLength: jpg.length, byteOffset: append(jpg) };
doc.buffers = [
  { byteLength: bytes },
  { byteLength: decoded, extensions: { [ext]: { fallback: true } } },
];
doc.asset.copyright += " Simplified and compressed mesh.";
const json = Buffer.from(JSON.stringify(doc)),
  len = Math.ceil(json.length / 4) * 4;
const h = Buffer.alloc(28 + len, 32);
h.write("glTF");
h.writeUInt32LE(2, 4);
h.writeUInt32LE(h.length + bytes, 8);
h.writeUInt32LE(len, 12);
h.write("JSON", 16);
json.copy(h, 20);
h.writeUInt32LE(bytes, 20 + len);
h.write("BIN\0", 24 + len);
const result = Buffer.concat([h, ...parts]);
writeFileSync("data/capture693/small.glb", result);
console.log({
  triangles: indices.length / 3,
  count,
  error,
  bytes: result.length,
  decoded,
  jpeg: jpg.length,
});
