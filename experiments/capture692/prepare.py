"""Local capture screening and similarity fitting. No source images are modified."""
import sys, json, hashlib
from pathlib import Path
sys.path[:0] = ["data/capture692/libs", "data/libs"]
import numpy as np
import cv2 as cv


def screen(paths):
    seen, hashes = {}, []
    for p in paths:
        data = p.read_bytes()
        image = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_GRAYSCALE)
        if image is None:
            yield dict(file=p.name, error="Unreadable")
            continue
        checksum = hashlib.sha256(data).hexdigest()
        small = cv.resize(image, (9, 8), interpolation=cv.INTER_AREA)
        signature = small[:, 1:] > small[:, :-1]
        near = next((q for s,q in hashes if np.count_nonzero(signature != s) <= 3), None)
        sharp = cv.Laplacian(image, cv.CV_32F).var().item()
        yield dict(file=p.name, sha256=checksum, duplicate=seen.get(checksum),
                   similar=near, laplacian=round(sharp,2), dark=float((image<8).mean()),
                   bright=float((image>247).mean()), review_blur=sharp<25)
        seen[checksum] = p.name
        hashes.append((signature,p.name))


def fit(local, world):
    # Least-squares similarity, no reflection. Rows use X east, Y up, Z south.
    a,b = np.asarray(local,float),np.asarray(world,float)
    if a.shape!=b.shape or a.ndim!=2 or a.shape[1]!=3 or len(a)<4:
        raise ValueError("Need four or more paired XYZ controls")
    x,y = a-a.mean(0), b-b.mean(0)
    if any(np.linalg.matrix_rank(v)<2 for v in (x,y)):
        raise ValueError("Collinear controls")
    u,s,v = np.linalg.svd(x.T@y)
    signs = np.array([1,1,np.sign(np.linalg.det(u@v))])
    rotation = (u*signs)@v
    scale = (s@signs)/(x*x).sum()
    matrix = np.eye(4)
    matrix[:3,:3] = rotation.T*scale
    matrix[:3,3] = b.mean(0)-matrix[:3,:3]@a.mean(0)
    error = np.linalg.norm(a@matrix[:3,:3].T+matrix[:3,3]-b,axis=1)
    return dict(matrix=matrix.tolist(),maxError=float(error.max()),scale=float(scale),approved=False)


if __name__ == "__main__":
    if sys.argv[1]=="check":
        p=Path("data/capture692/pair.jpg")
        assert list(screen([p,p]))[1]["duplicate"]==p.name
        a=np.eye(4,3)
        b=a@np.array([[0,0,2],[0,2,0],[-2,0,0]])+[3450,1510,-300]
        assert fit(a,b)["maxError"]<1e-8
        try:
            fit(np.zeros((4,3)),b)
        except ValueError:
            print("Duplicate, known transform and degenerate controls passed")
        else:
            raise AssertionError("Accepted degenerate controls")
    elif sys.argv[1]=="fit":
        print(json.dumps(fit(**json.loads(Path(sys.argv[2]).read_text()))))
    elif sys.argv[1]=="screen":
        paths=sorted(p for p in Path(sys.argv[2]).iterdir() if p.suffix.lower() in (".jpg",".jpeg",".png"))
        print(json.dumps(list(screen(paths)),indent=2))
    else:
        raise SystemExit("Use check, screen FOLDER or fit CONTROLS.json")
