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
shell = {"NOTICE.txt","ODbL-1.0.txt","CDLA-Permissive-2.0.txt","Apache-2.0.txt","index.html","CREDITS.md","THREE-LICENSE.txt"}
actual = {p for p in assets if not p.startswith("assets/")}
if actual != required | shell:
    raise ValueError(actual ^ (required | shell))
if any((root/p).read_bytes() != (Path("public")/p).read_bytes() for p in required):
    raise ValueError("World payload mismatch")
import gzip, re
for name in assets:
    if name.startswith("assets/") and not re.fullmatch(r"assets/[\w.-]+\.(js|css|jpg|glb)", name):
        raise ValueError(name)
    data = (root/name).read_bytes()
    if data.startswith(b"\x1f\x8b"):
        data = gzip.decompress(data)
    if re.search(rb"localhost|127\.0\.0\.1|[A-Z]:\\Users\\|BEGIN [A-Z ]*PRIVATE KEY|AKIA[A-Z0-9]{16}|ghp_[\w]{36}|sk-[A-Za-z0-9]{40}",data,re.I):
        raise ValueError("Review local reference or credential in "+name)
if hashlib.sha256(Path("src/asphalt_02.jpg").read_bytes()).hexdigest()!="1aa5ce99f58a625c71d48cfc3e68b65ca85ccb00f39e045c0a928608a0ea25ed":
    raise ValueError("Unexpected asphalt source")
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
digests = {name: sha(root/name) for name in assets}
world = hashlib.sha256(json.dumps({k:digests[k] for k in sorted(required)}).encode()).hexdigest()
if b'content="kgride-private-review"' not in (root/"index.html").read_bytes():
    raise ValueError("Use npm run build -- --mode beta")
tag = "benchmark-a" if any(p.endswith(".glb") for p in assets) else "review"
manifest = {"candidate":"6-"+tag,"world":world,"sha256":digests}
out = Path(f"data/KGRide-6-{tag}.zip")
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out,"w") as z:
    for name in assets:
        z.writestr(zipfile.ZipInfo(name), (root/name).read_bytes(), zipfile.ZIP_DEFLATED, compresslevel=9)
    z.writestr(zipfile.ZipInfo("release.json"),json.dumps(manifest,sort_keys=True).encode())
with zipfile.ZipFile(out) as z:
    if z.testzip():
        raise ValueError("Corrupt archive")
print(out,out.stat().st_size,sha(out),world)
