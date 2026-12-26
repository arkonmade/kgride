"""Extract local OSM primitives from a pinned country PBF."""

import sys, json, hashlib
from pathlib import Path

sys.path.insert(0, "data/libs")
import osmium, osmium.io

config = json.loads(
    Path(sys.argv[1] if len(sys.argv) > 1 else "tools/kigali.json").read_text()
)


def project(lon, lat):
    return [
        round((lon - config["origin"][0]) * config["scale"][0], 2),
        round((config["origin"][1] - lat) * config["scale"][1], 2),
    ]


def inside(x, z):
    return any(
        a * 250 - 300 < x < c * 250 + 300 and b * 250 - 300 < z < d * 250 + 300
        for a, b, c, d in [r["box"] for r in config["regions"]]
    )


if __name__ == "__main__":
    p = Path("data/central.osm.pbf")
    header = osmium.io.Reader(str(p)).header()
    out = dict(
        config=config,
        sha256=hashlib.sha256(p.read_bytes()).hexdigest(),
        timestamp=header.get("osmosis_replication_timestamp"),
        nodes=[],
        ways=[],
    )

    class Local(osmium.SimpleHandler):
        def node(self, n):
            if not n.tags:
                return
            pt = project(n.location.lon, n.location.lat)
            if inside(*pt):
                out["nodes"].append([n.id, pt, dict(n.tags)])

        def way(self, w):
            if not w.tags or not len(w.nodes):
                return
            if (
                w.nodes[0].location.valid()
                and not inside(*project(w.nodes[0].lon, w.nodes[0].lat))
                and not any(
                    k in w.tags for k in ("highway", "waterway", "natural", "landuse")
                )
            ):
                return
            if not any(
                k in w.tags
                for k in (
                    "building",
                    "highway",
                    "landuse",
                    "natural",
                    "waterway",
                    "leisure",
                    "barrier",
                    "name",
                )
            ):
                return
            if w.nodes[0].location.valid() and (
                abs(w.nodes[0].lon - config["origin"][0]) > 0.1
                or abs(w.nodes[0].lat - config["origin"][1]) > 0.1
            ):
                return
            pts = [project(n.lon, n.lat) for n in w.nodes if n.location.valid()]
            if len(pts) == len(w.nodes) and any(inside(*p) for p in pts):
                out["ways"].append([w.id, pts, dict(w.tags)])

    Local().apply_file(str(p), locations=True)
    Path("data/central.json").write_text(json.dumps(out, separators=(",", ":")))
    print(out["timestamp"], len(out["nodes"]), len(out["ways"]))
    for id, pts, t in out["ways"]:
        if any(
            n in t.get("name", "").lower() for n in ["golf","nyarutarama lake","amahoro", "arena","bk arena","parliament","imbuga","kigali city tower"]
        ):
            print(id, t.get("name"), t.get("building"), len(pts), pts[0])
