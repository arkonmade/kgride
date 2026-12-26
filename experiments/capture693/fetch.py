import sys,urllib.request,json
from pathlib import Path
target=Path("data/capture693")
target.mkdir(parents=True,exist_ok=True)
url='https://huggingface.co/api/datasets/Matt1up/drone-building-scans/revision/fde325fbd1d3636ffcf5d48aedc24cdbfc9a630f'
if not (target/"catalog.json").exists():
    (target/"catalog.json").write_bytes(urllib.request.urlopen(url,timeout=45).read())
import concurrent.futures
root=Path("data/capture693")
d=json.loads((root/"catalog.json").read_text())
assert d['sha']=='fde325fbd1d3636ffcf5d48aedc24cdbfc9a630f'
assert d['cardData']['license']=='cc-by-4.0'
folder=root/('facade' if '--facade' in sys.argv else 'external')
folder.mkdir(exist_ok=True)
def get(item):
    name=item['rfilename']
    dst=folder/Path(name).name
    if dst.exists():return
    for rev in [d['sha']]:
        try:
            url='https://huggingface.co/datasets/Matt1up/drone-building-scans/resolve/'+rev+'/'+name
            with urllib.request.urlopen(url,timeout=65) as f: data=f.read(24000000)
            assert data.startswith(b'\xff\xd8') and b'\xff\xd9' in data and len(data)==int(f.headers['Content-Length'])
            dst.write_bytes(data)
            print(dst.name,len(data),flush=True)
            return
        except Exception as e: print(name,type(e).__name__,flush=True)
samples=[i for i in d["siblings"] if i['rfilename'].startswith('shingle-roof/images/')]
with concurrent.futures.ThreadPoolExecutor(3) as pool:
    list(pool.map(get,samples[296:305] if '--facade' in sys.argv else samples[100:112]))
if len(list(folder.glob("*.JPG"))) < (9 if "--facade" in sys.argv else 12):sys.exit("Incomplete sample. Retry download.")
