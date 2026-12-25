from pathlib import Path
import sys, gzip, json

sys.path.insert(0, "data/libs")
import msgpack

files = list(
    Path(sys.argv[1] if len(sys.argv) > 1 else "public/world").glob("*_*.json")
)
raw = [f.read_bytes() for f in files]
binary = [msgpack.packb(json.loads(b)) for b in raw]
assert all(msgpack.unpackb(b) == json.loads(r) for b, r in zip(binary, raw))
for group in (raw, binary):
    print(
        len(group), sum(map(len, group)), sum(len(gzip.compress(b, 6)) for b in group)
    )
