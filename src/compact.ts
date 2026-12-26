import type { StaticMesh } from "./staticMesh";
export type RuntimeMesh = Omit<StaticMesh, "finishId"> & {
  finishId: Uint8Array;
  index?: Uint16Array | Uint32Array;
};

// Batch.quad emits A B C A C D. Share corners only where both faces
// have identical normals, colors and finish. Retain draw order and hard seams.
export function compact(mesh: StaticMesh): RuntimeMesh {
  const { position, normal, color, finishId } = mesh;
  const n = finishId.length;
  const ids = new Uint8Array(finishId);
  const index = n <= 65535 ? new Uint16Array(n) : new Uint32Array(n);
  function equal(a: number, b: number) {
    if (ids[a] !== ids[b]) return false;
    for (let i = 0; i < 3; i++) {
      const x = a * 3 + i,
        y = b * 3 + i;
      if (
        position[x] !== position[y] ||
        normal[x] !== normal[y] ||
        color[x] !== color[y]
      )
        return false;
    }
    return true;
  }
  let used = 0;
  function emit(i: number) {
    index[i] = used;
    ids[used] = ids[i];
    for (let k = 0; k < 3; k++) {
      const a = used * 3 + k,
        b = i * 3 + k;
      position[a] = position[b];
      normal[a] = normal[b];
      color[a] = color[b];
    }
    used++;
  }
  for (let i = 0; i < n;) {
    const quad = i + 5 < n && equal(i, i + 3) && equal(i + 2, i + 4);
    emit(i++);
    emit(i++);
    emit(i++);
    if (quad) {
      index[i++] = used - 3;
      index[i++] = used - 1;
      emit(i++);
    }
  }
  if (used === n) return { ...mesh, finishId: ids };
  return {
    ...mesh,
    position: position.slice(0, used * 3),
    normal: normal.slice(0, used * 3),
    color: color.slice(0, used * 3),
    finishId: ids.slice(0, used),
    index,
  };
}
