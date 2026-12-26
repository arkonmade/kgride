"""Two-view demonstration. Relative scale only. Run from project root."""
import hashlib, json, sys, time
from pathlib import Path
sys.path[:0] = ["data/capture692/libs", "data/libs"]
import cv2 as cv
import numpy as np

out = Path("data/capture692")
source = out / "pair.jpg"
assert hashlib.sha256(source.read_bytes()).hexdigest() == "cfd60ad6707de86a979433f04fc615cef1f95ee4f136e8491352b070584c575b"
start = time.perf_counter()
cv.setNumThreads(3)
cv.setRNGSeed(17)
pair = cv.imread(str(source))
left, right = pair[8:1392, 6:1366], pair[8:1392, 1382:2742]
h, w = left.shape[:2]
gray = [cv.cvtColor(a, cv.COLOR_BGR2GRAY) for a in (left, right)]
sharp = [round(cv.Laplacian(g, cv.CV_32F).var().item(), 2) for g in gray]
assert min(sharp)>5 and not np.array_equal(*gray)
sift = cv.SIFT_create(5000)
(k1,d1),(k2,d2) = [sift.detectAndCompute(g,None) for g in gray]
pairs = [m for m,n in cv.BFMatcher().knnMatch(d1,d2,k=2) if m.distance < .7*n.distance]
a,b = [np.float32(points) for points in zip(*[(k1[m.queryIdx].pt,k2[m.trainIdx].pt) for m in pairs])]
F, mask = cv.findFundamentalMat(a,b,cv.FM_RANSAC,1.25,.999)
keep = mask.ravel().astype(bool)
a,b = a[keep],b[keep]
assert len(a)>100
print("matched",len(a),"offsets",np.percentile(a-b,[2,50,98],axis=0), flush=True)
# The published parallel views already have near-horizontal epipolar lines.
# Fit the residual vertical misalignment only, retaining horizontal parallax.
coeff = np.linalg.lstsq(np.c_[b,np.ones(len(b))],a[:,1],rcond=None)[0]
residual = np.abs(np.c_[b,np.ones(len(b))]@coeff-a[:,1])
assert np.median(residual)<2
right = cv.warpAffine(gray[1],np.float32([[1,0,0],coeff]),(w,h))
lo = int(np.percentile(a[:,0]-b[:,0],1))-12
n = int(np.ceil((np.percentile(a[:,0]-b[:,0],99)+12-lo)/16))*16
assert 16<=n<=224
def match(i,j,offset):
    stereo = cv.StereoSGBM_create(offset,n,5,8*25,32*25,1,31,8,100,2,cv.STEREO_SGBM_MODE_SGBM_3WAY)
    return stereo.compute(cv.equalizeHist(i),cv.equalizeHist(j)).astype('f')/16
disp = match(gray[0],right,lo)
back = match(right,gray[0],1-lo-n)
y,x = np.indices((h,w))
xr = np.rint(x-disp).astype(int)
ok = (disp>=lo)&(xr>2)&(xr<w-3)&(abs(disp+back[y,xr.clip(0,w-1)])<1.1)
assert ok.mean()>.25
# Rectified JPG lacks calibration and convergence offset. Use an explicit
# inverse-depth prior. Do not infer physical dimensions or GPS coordinates.
zero = float(np.percentile(disp[ok],1)-23)
# Estimate small gaps only where neighbourhood disparity is consistent.
measured = float(ok.mean())
cv.imwrite(str(out/"measured.png"),ok.astype('uint8')*255)
values = disp.copy()
for radius in [4,9,16]:
    def mean(a):
        return cv.boxFilter(a.astype("f"), -1, (radius*2+1,)*2)
    support = mean(ok)
    avg = mean(values*ok)/np.maximum(support,1e-5)
    variance = mean(values*values*ok)/np.maximum(support,1e-5)-avg*avg
    fill = (~ok)&(support>.26)&(variance<2.5)
    values[fill] = avg[fill]
    ok |= fill
depth = 300/np.maximum(cv.medianBlur(values,5)-zero,18)
cv.imwrite(str(out/"depth.png"),np.where(ok,np.clip((values-zero)*2,0,255),0).astype('uint8'))
credit = "Kim Scarborough, Art Institute of Chicago Lion Statue (parallel stereo pair), CC BY-SA 3.0 US. Split, stereo matched, triangulated and JPEG textured. https://creativecommons.org/licenses/by-sa/3.0/us/ https://commons.wikimedia.org/wiki/File:Art_Institute_of_Chicago_Lion_Statue_(parallel_stereo_pair).jpg"
def export(step, name):
    z,u,v,valid = [arr[::step,::step] for arr in (depth,x,y,ok)]
    points = np.stack([(u-w/2)*z/1250,(h/2-v)*z/1250,-z],axis=-1).reshape(-1,3)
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
    texture = left if step==3 else cv.resize(left,(w//2,h//2),interpolation=cv.INTER_AREA)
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
report = dict(site="Chicago",registered=False,credit=credit,sharpness=sharp,matches=len(pairs),inliers=len(a),
    verticalMedian=float(np.median(residual)),zero=zero,measured=measured,valid=float(ok.mean()),lod=[export(7,"preview"),export(3,"detail")])
report["seconds"]=round(time.perf_counter()-start,3)
(out/"manifest.json").write_text(json.dumps(report,indent=2))
print(report)
