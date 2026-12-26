import hashlib, json, sys, zipfile
from pathlib import Path
tag = sys.argv[1]
assert tag in ("rc1","rc2")
root = Path("data") / (tag+("-final" if "--final" in sys.argv else ""))
assert not root.exists(), "Use a fresh review directory"
with zipfile.ZipFile(f"data/KGRide-6-{tag}.zip") as z:
    manifest = json.loads(z.read("release.json"))
    assert len(z.namelist()) == len(manifest["sha256"]) + 1
    for name, digest in manifest["sha256"].items():
        assert (root/name).resolve().is_relative_to(root.resolve())
        assert hashlib.sha256(z.read(name)).hexdigest() == digest
    z.extractall(root)
    print(len(z.namelist()),manifest["world"])
