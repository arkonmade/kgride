"""CPU multi-view plane sweep from a solved SIMPLE_RADIAL capture.
Output is one reference surface, not a fused or surveyed volume.
"""
import sys,json,time,math,struct
from pathlib import Path
sys.path[:0]=["data/capture693/libs","data/capture692/libs","data/libs"]
import pycolmap as pc, cv2 as cv, numpy as np
cv.setNumThreads(3)
wide="--wide" in sys.argv
start=time.perf_counter()
external="--external" in sys.argv
root=Path("data/capture693") if external else Path.home()/"KGRide-Private"/"KG17"
source=root/("external" if external else "originals")
if external and "--facade" in sys.argv:
    source=root/"facade"
    root=root/"oblique"
report=json.loads((root/"quality.json").read_text())
path=Path(report["solution"]["directory"])
if not path.resolve().is_relative_to(root.resolve()):raise ValueError("Unexpected solution directory")
model=pc.Reconstruction(str(path))
images=sorted(model.images.values(),key=lambda a:a.name)
assert len(images)>=4
index=int(sys.argv[sys.argv.index("--ref")+1]) if "--ref" in sys.argv else len(images)//2
ref=images[index]
neighbors=sorted([i for i in images if i.name!=ref.name],key=lambda a:np.linalg.norm(a.projection_center()-ref.projection_center()))[:6]
camera=ref.camera
assert camera.model.name=="SIMPLE_RADIAL"
w=832
h=round(w*camera.height/camera.width)
K=camera.calibration_matrix()
K[:2]*=w/camera.width
def frame(im):
    file=source/im.name
    img=cv.imread(str(file),cv.IMREAD_COLOR|cv.IMREAD_IGNORE_ORIENTATION)
    if img is None:raise ValueError("Missing original")
    return cv.undistort(cv.resize(img,(w,h),interpolation=cv.INTER_AREA),K,np.array([camera.params[3],0.,0.,0.]))
def gray(img):
    return cv.cvtColor(img,cv.COLOR_BGR2GRAY).astype("f")
def box(g):
    return cv.boxFilter(g,-1,(21,21) if wide else (9,9))
left=frame(ref)
a=gray(left)
mean=box(a)
var=np.maximum(box(a*a)-mean*mean,0)
others=[]
for im in neighbors:
    m=(im.cam_from_world()*ref.cam_from_world().inverse()).matrix()
    others.append((gray(frame(im)),m[:,:3],m[:,3]))
zs=np.array([(ref.cam_from_world()*model.points3D[q.point3D_id].xyz)[2] for q in ref.points2D if q.has_point3D()])
near,far=np.percentile(zs[zs>0],[1,99])
planes=1/np.linspace(1/(near*.87),1/(far*1.13),120 if wide else 72)
best=np.full((h,w),-1,"f")
depth=np.zeros_like(best)
for z in planes:
    scores=[]
    for img,r,t in others:
        hom=K@(r+np.outer(t,[0,0,1/z]))@np.linalg.inv(K)
        b=cv.warpPerspective(img,hom,(w,h),flags=cv.INTER_LINEAR|cv.WARP_INVERSE_MAP)
        avg=box(b)
        score=(box(a*b)-avg*mean)/np.sqrt(np.maximum(box(b*b)-avg*avg,0)*var+4)
        scores.append(score)
    # Require agreement in three other cameras, independent of occluded views.
    quality=np.partition(np.stack(scores),-3,axis=0)[-3]
    update=quality>best
    depth[update]=z
    best[update]=quality[update]
smoothed=cv.medianBlur(depth,5)
ok=(best>.55)&(var>8)&(np.abs(depth-smoothed)<.055*smoothed)
depth=smoothed
if ok.mean()<.1:raise ValueError("Weak support. Try another reference or recapture.")
y,x=np.indices((h,w))
credit="Matt1up, Drone Building Scans, shingle-roof, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ https://huggingface.co/datasets/Matt1up/drone-building-scans . Subset, solved cameras, multi-view depth and textured mesh." if external else "Private owner study. No distribution."
out=root
def export(step, name):
    z,u,v,valid = [arr[::step,::step] for arr in (depth,x,y,ok)]
    points = np.stack([(u-w/2)*z/K[0,0],(h/2-v)*z/K[0,0],-z],axis=-1).reshape(-1,3)
    uv = np.stack([(u+.5)/w,(v+.5)/h],axis=-1).reshape(-1,2)
    ids = np.arange(z.size).reshape(z.shape)
    i,j,k,l = [t.flatten() for t in (ids[:-1,:-1],ids[1:,:-1],ids[:-1,1:],ids[1:,1:])]
    faces = np.stack([np.stack([i,j,k],1),np.stack([k,j,l],1)]).reshape(-1,3)
    faces = faces[valid.flatten()[faces].all(axis=1)]
    dz = z.flatten()[faces]
    faces = faces[np.ptp(dz,axis=1)<dz.min(axis=1)*.09]
    used,indices = np.unique(faces.flatten(),return_inverse=True)
    vertices = points[used].astype('<f4')
    views, binary = [],bytearray()
    def append(data):
        views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(data)))
        binary.extend(data)
        binary.extend(bytes(-len(binary)%4))
    append(vertices.tobytes())
    append(uv[used].astype('<f4').tobytes())
    append(indices.astype('<u4').tobytes())
    texture = left if step==2 else cv.resize(left,(w//2,h//2),interpolation=cv.INTER_AREA)
    append(cv.imencode(".jpg",texture,[cv.IMWRITE_JPEG_QUALITY,90])[1].tobytes())
    doc = dict(asset=dict(version="2.0",copyright=credit),scene=0,scenes=[dict(nodes=[0])],
        nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,TEXCOORD_0=1),indices=2,material=0)])],
        buffers=[dict(byteLength=len(binary))],bufferViews=views,accessors=[
        dict(bufferView=0,componentType=5126,count=len(used),type="VEC3",min=vertices.min(0).tolist(),max=vertices.max(0).tolist()),
        dict(bufferView=1,componentType=5126,count=len(used),type="VEC2"),
        dict(bufferView=2,componentType=5125,count=indices.size,type="SCALAR")],
        images=[dict(bufferView=3,mimeType="image/jpeg")],textures=[dict(source=0)],
        extensionsUsed=["KHR_materials_unlit"],materials=[dict(doubleSided=True,extensions={"KHR_materials_unlit":{}},pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0))])
    import struct
    header = json.dumps(doc).encode()
    header += b" "*(-len(header)%4)
    file = out/(name+".glb")
    file.write_bytes(struct.pack("<4sIII4s",b"glTF",2,28+len(header)+len(binary),len(header),b"JSON")+header+struct.pack("<I4s",len(binary),b"BIN\0")+binary)
    return dict(path=file.name,triangles=len(faces),vertices=len(used),bytes=file.stat().st_size)

asset=dict(wide=wide,credit=credit,ref=ref.name,views=[i.name for i in neighbors],coverage=float(ok.mean()),median=float(np.median(depth[ok])),lod=[export(5,"coarse"),export(2,"surface")],seconds=time.perf_counter()-start)
(out/"surface.json").write_text(json.dumps(asset,indent=2))
print(asset)