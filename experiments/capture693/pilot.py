"""Private by default. Only --external uses the public Matt1up sample."""
from pathlib import Path
import sys, json, time, argparse, hashlib
sys.path[:0]=["data/capture693/libs","data/capture692/libs","data/libs"]
import numpy as np, cv2 as cv
from PIL import Image,ImageOps
cv.setNumThreads(3)
parser=argparse.ArgumentParser()
parser.add_argument("action",choices=["check","solve"])
parser.add_argument("--external",action="store_true")
parser.add_argument("--facade",action="store_true")
args=parser.parse_args()
if args.facade and not args.external:parser.error("Use --external with --facade")
root=Path("data/capture693") if args.external else Path.home()/"KGRide-Private"/"KG17"
source=root/("facade" if args.facade else "external" if args.external else "originals")
if args.facade:
    root=root/"oblique"
    root.mkdir(exist_ok=True)
source.mkdir(exist_ok=True,parents=True)
if not args.external and source.resolve().is_relative_to(Path.cwd().resolve()):
    sys.exit("Move private intake outside the Vite project.")
files=sorted(p for p in source.iterdir() if p.suffix.lower() in [".jpg",".jpeg",".png"])
if not files:
    print("No photos. Place original JPEGs in",source)
    sys.exit(2)
if len(files)>50:sys.exit("Screen one batch of up to 50 frames at a time.")
start=time.perf_counter()
report={"frames":[],"warnings":[],"links":[]}
rows=report["frames"]
if not 30<=len(files)<=40:report["warnings"].append("Target 30-40 photos for the owner pilot.")
features=[]
detector=cv.SIFT_create(1800)
seen={}
hashes=[]
for p in files:
    row=dict(file=p.name,issues=[])
    rows.append(row)
    try:
        with Image.open(p) as im:
            ex=im.getexif()
            tags=ex.get_ifd(34665)
            gps=ex.get_ifd(34853)
            row.update(model=str(ex.get(272,'')),date=str(tags.get(36867,'')),focalMM=float(tags.get(37386,0)),gps=bool(gps.get(2) and gps.get(4)),size=im.size)
            img=ImageOps.exif_transpose(im).convert("L")
            img.thumbnail((960,960))
            gray=np.asarray(img)
    except Exception as e:
        row["issues"].append("Unreadable image. Export as original JPEG.")
        continue
    for k in ("model","date","focalMM","gps"):
        if not row[k]:row["issues"].append("Missing "+k+" metadata. Retain originals and note station.")
    sha=hashlib.sha256(p.read_bytes()).hexdigest()
    row['sha256']=sha
    if sha in seen:
        row["issues"].append("Exact duplicate of "+seen[sha]+". Omit copy.")
        continue
    seen[sha]=p.name
    tiny=cv.resize(gray,(10,9),interpolation=cv.INTER_AREA)
    sig=tiny[:,1:]>tiny[:,:-1]
    for prior,name in hashes:
        if np.count_nonzero(sig!=prior)<4:
            row["issues"].append("Similar to "+name+". Check for a translated viewpoint.")
            break
    hashes.append((sig,p.name))
    sharp=cv.Laplacian(gray,cv.CV_32F).var().item()
    row.update(sharp=round(sharp,2),brightness=float(gray.mean()))
    if sharp<40:row["issues"].append("Possible blur. Check edges at 100 percent.")
    if np.mean((gray<6)|(gray>249))>.18:row["issues"].append("Clipping. Retake with exposure locked.")
    kp,desc=detector.detectAndCompute(gray,None)
    if len(kp)<40:
        row["issues"].append("Too few features. Include adjacent textured areas.")
        continue
    features.append((p,row,np.float32([k.pt for k in kp]),desc))
if features:
    median=np.median([r["brightness"] for _,r,_,_ in features])
    for _,r,_,_ in features:
        if abs(r["brightness"]-median)>35:r["issues"].append("Exposure varies. Inspect against neighbours.")
matcher=cv.BFMatcher()
for i,(p,r,a,d) in enumerate(features):
    for j in range(i+1,min(i+3,len(features))):
        q,_,b,e=features[j]
        m=[n for n,k in matcher.knnMatch(d,e,k=2) if n.distance<.73*k.distance]
        support=0
        shift=0
        if len(m)>=12:
            u=np.float32([a[n.queryIdx] for n in m])
            v=np.float32([b[n.trainIdx] for n in m])
            _,mask=cv.findFundamentalMat(u,v,cv.FM_RANSAC,1.5,.999)
            if mask is not None:
                keep=mask.ravel()>0
                support=int(keep.sum())
                if support:shift=float(np.median(np.linalg.norm(u[keep]-v[keep],axis=1)))
        report["links"].append([p.name,q.name,support,round(shift,1)])
        if j==i+1 and support<30:r["issues"].append("Gap before "+q.name+". Add intermediate overlapping views.")
        if j==i+1 and support>=30 and shift<10:r["issues"].append("Small viewpoint change. Step sideways.")
if len(features)>=4:
    baseline=[a[3] for a in report["links"] if a[2]>=30]
    if len(baseline)<len(features)-1:report["warnings"].append("Weak overlap graph. Bridge gaps before solving.")
    if not baseline or np.median(baseline)<20:report["warnings"].append("Small apparent baseline. Add lateral angles.")
    # Low parallax under homography is ambiguous for flat walls and pure rotation.
    planar=0
    for first,second in zip(features,features[2:]):
        m=[a for a,b in matcher.knnMatch(first[3],second[3],k=2) if a.distance<.73*b.distance]
        if len(m)<30:continue
        _,mask=cv.findHomography(np.float32([first[2][a.queryIdx] for a in m]),np.float32([second[2][a.trainIdx] for a in m]),cv.RANSAC,2)
        if mask is not None and mask.mean()>.85:planar+=1
    if planar>=.6*(len(features)-2):report["warnings"].append("Mostly planar matches. Add side returns and translated obliques.")
print(*report["warnings"],sep="; ")
def save():
    report["seconds"]=round(time.perf_counter()-start,2)
    (root/"quality.json").write_text(json.dumps(report,indent=2))
save()
print(len(files),"input,",len(features),"usable;",root/"quality.json",flush=True)
for row in rows:
    if row["issues"]:print(row["file"],*row["issues"],sep=" | ")
if args.action=="check":sys.exit(0 if len(features)>=3 else 2)
if len(features)<4:sys.exit("Need at least four usable frames")
if len({(r['model'],r['size'],r['focalMM']) for _,r,_,_ in features})!=1:sys.exit("Use one lens, focal length and resolution per run.")
import pycolmap as pc
run=root/("solve-"+str(time.time_ns()))
run.mkdir()
db=str(run/"matches.db")
opt=pc.FeatureExtractionOptions()
opt.max_image_size=1500
opt.num_threads=3
opt.sift.max_num_features=4000
pc.extract_features(db,str(source),image_names=[p.name for p,*_ in features],camera_mode=pc.CameraMode.SINGLE,extraction_options=opt,device=pc.Device.cpu)
mo=pc.FeatureMatchingOptions()
mo.num_threads=3
pc.match_exhaustive(db,matching_options=mo,device=pc.Device.cpu)
opt=pc.IncrementalPipelineOptions()
opt.num_threads=3
opt.min_model_size=4
opt.random_seed=17
models=pc.incremental_mapping(db,str(source),str(run),options=opt)
if not models:sys.exit("Pose solution failed. Add overlapping corners and lateral views.")
i=max(models,key=lambda i:models[i].num_reg_images())
model=models[i]
model.export_PLY(str(run/"sparse.ply"))
poses=[im.cam_from_world().rotation.matrix()[2] for im in model.images.values()]
angle=float(np.degrees(np.arccos(np.clip(np.min(np.array(poses)@np.array(poses).T),-1,1))))
report["solution"]=dict(directory=str(run/str(i)),registered=len(poses),points=model.num_points3D(),error=model.compute_mean_reprojection_error(),angle=angle,missing=sorted(set(seen.values())-{im.name for im in model.images.values()}))
if angle<15:report["warnings"].append("Limited camera direction spread. Add obliques at both ends.")
if len(poses)<len(features):report["warnings"].append("Unregistered frames. Check missing list and retake bridging views.")
save()
print(report["solution"],report["warnings"],flush=True)
