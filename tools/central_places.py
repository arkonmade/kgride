from pathlib import Path
import gzip, json, math, sys, urllib.request

sys.path.insert(0, "data/libs")
from extract import config
from pmtiles.reader import Reader

boxes = [r["box"] for r in config["regions"]]
lon0, lat0 = config["origin"]
sx, sz = config["scale"]
west = lon0 + 250 * min(b[0] for b in boxes) / sx
east = lon0 + 250 * max(b[2] for b in boxes) / sx
north = lat0 - 250 * min(b[1] for b in boxes) / sz
south = lat0 - 250 * max(b[3] for b in boxes) / sz
import mapbox_vector_tile

url = "https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/places.pmtiles"


def read(offset, length):
    f = Path(f"data/places-{offset}-{length}")
    if not f.exists():
        req = urllib.request.Request(
            url, headers={"Range": f"bytes={offset}-{offset+length-1}"}
        )
        with urllib.request.urlopen(req, timeout=45) as res:
            assert res.status == 206
            f.write_bytes(res.read())
    return f.read_bytes()


reader = Reader(read)
z = min(14, reader.header()["max_zoom"])
print(z, flush=True)
n = 2**z
places = []
for x in range(int(west / 360 * n + n / 2), int(east / 360 * n + n / 2) + 1):
    for y in range(
        int((0.5 - math.asinh(math.tan(math.radians(north))) / (2 * math.pi)) * n),
        int((0.5 - math.asinh(math.tan(math.radians(south))) / (2 * math.pi)) * n) + 1,
    ):
        raw = reader.get(z, x, y)
        if not raw:
            continue
        for layer in mapbox_vector_tile.decode(
            gzip.decompress(raw), default_options={"y_coord_down": True}
        ).values():
            for feature in layer["features"]:
                p = feature["properties"]

                u, v = feature["geometry"]["coordinates"]
                lon = (x + u / layer["extent"]) / n * 360 - 180
                lat = math.degrees(
                    math.atan(
                        math.sinh(math.pi * (1 - 2 * (y + v / layer["extent"]) / n))
                    )
                )
                if west < lon < east and south < lat < north:
                    places.append(
                        [
                            lon,
                            lat,
                            p.get("id", feature.get("id")),
                            json.loads(p.get("sources", "[]")),
                            p.get("name", p.get("names", "")),
                        ]
                    )
print(len(places))
Path("data/central-places.json").write_text(json.dumps(places))
