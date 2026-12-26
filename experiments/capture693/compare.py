from pathlib import Path
import sys
sys.path[:0]=["data/capture692/libs"]
import cv2 as cv,numpy as np
root=Path("data/capture693")
for view in ["","-side"]:
    a,b=[cv.imread(str(root/(k+view+".png"))) for k in ("original","small")]
    assert a.shape==b.shape
    # Exclude the top and bottom HTML overlays. Background remains in the crop.
    a,b=a[145:595,180:920],b[145:595,180:920]
    diff=cv.absdiff(a,b)
    print(view or "front","MAE",diff.mean(),"PSNR",cv.PSNR(a,b),"max channel >10",float(np.mean(diff.max(axis=2)>10)))