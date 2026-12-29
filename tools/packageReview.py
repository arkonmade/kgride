"""Package an existing review build. No source checkout, database or media captures."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
base=Path("data/review-dist")
out=Path("data/KGRide-local-review.zip")
required=["index.html","activity.bin","CREDITS.md","NOTICE.txt","Apache-2.0.txt","ODbL-1.0.txt","CDLA-Permissive-2.0.txt","THREE-LICENSE.txt"]
files=[Path(n) for n in ("package.json","package-lock.json","docs/LOCAL_REVIEW.md")]
files += [Path("tools",name+".mjs") for name in ("rooms","arena","match","courses","profiles","localOps")]
files += [Path("src",name+".ts") for name in ("handling","vehicles","protocol","solids","city")]
files += [Path("src/city.json"),Path("public/city/access.json")]
files += [Path(f"public/world/{i}_{j}.json") for i in range(-3,3) for j in range(-3,3)]
files += [base/p for p in required]
for folder,extensions in [("assets",{".js",".jpg",".css",".glb"}),("world",{".json"}),("city",{".json",".bin"})]:
 for p in sorted((base/folder).iterdir()):
  if p.suffix not in extensions or p.is_symlink(): raise ValueError(p)
  files.append(p)
with ZipFile(out,"w",compression=ZIP_DEFLATED) as package:
 for p in sorted(files):
  if p.is_symlink() or not p.is_file(): raise ValueError(p)
  package.writestr(p.as_posix(),p.read_bytes())
with ZipFile(out) as package:
 if package.testzip() is not None: raise ValueError("Damaged package")
print(len(files),out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
