"""Fit exported reference-camera GLB coordinates to surveyed KGRide metres."""
import sys,json
from pathlib import Path
sys.path.insert(0,"experiments/capture692")
from prepare import fit,np

def register(c):
    local=np.asarray(c["local"],float)
    world=np.asarray(c["world"],float)
    if len(local)<6 or local.shape!=world.shape or not np.isfinite([local,world]).all():
        raise ValueError("Use four training controls and two independent checks")
    result=fit(local[:-2],world[:-2])
    predicted=np.c_[local[-2:],np.ones(2)]@np.array(result["matrix"]).T
    result["checkErrorsMetres"]=np.linalg.norm(predicted[:,:3]-world[-2:],axis=1).tolist()
    result["frame"]="GLB local to KGRide east/up/south, row-major"
    return result

if __name__=="__main__":
    if sys.argv[1:]==["check"]:
        a=np.array([[0,0,0],[0,1,0],[1,0,0],[1,1,1],[0,0,1],[1,0,1]])
        result=register(dict(local=a,world=a*2+[10,20,30]))
        assert max(result["checkErrorsMetres"])<1e-7 and abs(result["scale"]-2)<1e-7
        print("Known scale and independent checkpoints passed")
    else:
        root=Path.home()/"KGRide-Private"/"KG17"
        c=json.loads((root/"controls.json").read_text())
        result=register(c)
        (root/"fit.json").write_text(json.dumps(result,indent=2))
        print(result)
