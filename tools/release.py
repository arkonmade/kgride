"""Create the local review archive after a Vite beta build."""
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile

root = Path("dist")
assets = sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file())
tracked = subprocess.check_output(["git", "ls-files", "public/city", "public/world", "public/activity.bin"], text=True).splitlines()
required = {p[7:] for p in tracked}
shell = {"index.html","CREDITS.md","THREE-LICENSE.txt"}
actual = {p for p in assets if not p.startswith("assets/")}
if actual != required | shell:
    raise ValueError(actual ^ (required | shell))
if any((root/p).read_bytes() != (Path("public")/p).read_bytes() for p in required):
    raise ValueError("World payload mismatch")
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
digests = {name: sha(root/name) for name in assets}
world = hashlib.sha256(json.dumps({k:digests[k] for k in sorted(required)}).encode()).hexdigest()
manifest = {"candidate":"6-rc1","world":world,"sha256":digests}
out = Path("data/KGRide-6-rc1.zip")
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out,"w") as z:
    for name in assets:
        z.writestr(zipfile.ZipInfo(name), (root/name).read_bytes(), zipfile.ZIP_DEFLATED, compresslevel=9)
    z.writestr(zipfile.ZipInfo("release.json"),json.dumps(manifest,sort_keys=True).encode())
with zipfile.ZipFile(out) as z:
    if z.testzip():
        raise ValueError("Corrupt archive")
print(out,out.stat().st_size,sha(out),world)
