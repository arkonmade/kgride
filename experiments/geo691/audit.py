"""Read-only source audit. Run from repository root with pinned local dependencies."""
import sys
from collections import Counter
sys.path.insert(0, "data/libs")
import osmium
from shapely import wkb
from shapely.geometry import Point

centres = {"requested": (30.0619, -1.9441), "arena": (30.084+3500/111255, -1.955+250/110575), "KCC": (30.084+1100/111255, -1.955+40/110575)}
factory = osmium.geom.WKBFactory()
stats = {k: Counter() for k in centres}
for area in osmium.FileProcessor("data/central.osm.pbf").with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA)):
    t = area.tags
    if t.get("boundary") == "administrative":
        try:
            shape = wkb.loads(factory.create_multipolygon(area))
        except (ValueError, RuntimeError):
            continue
        for key, xy in centres.items():
            if shape.covers(Point(xy)):
                print(key, t.get("admin_level"), t.get("name"), area.orig_id())
    if "building" not in t and "building:part" not in t:
        continue
    ring = next(iter(area.outer_rings()), None)
    if ring is None:
        continue
    p = ring[0]
    for key,(lon,lat) in centres.items():
        if abs(p.lon-lon)*111255<=500 and abs(p.lat-lat)*110575<=500:
            stats[key]["areas"]+=1
            for tag in ("building:part","height","building:levels","roof:shape","building:material","name"):
                stats[key][tag]+=int(tag in t)
print(stats)
