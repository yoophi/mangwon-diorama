"""Validate NGII A2_LINK PolyLineZ candidates against individual pilot carriageways.
Produces a review file only. Never infer a vertical datum from the horizontal CRS.
"""

import argparse
import itertools
import json
import math
from pathlib import Path

import pyproj
import shapefile
from shapely import LineString, Point

# id, clipped road row, OSM way, tile centre, audit target
PILOTS = [
    ("x8z4", 39, 275632554, 16000, 8000, 15342, 7574),
    ("x8z4", 145, 522341591, 16000, 8000, 15328, 7598),
    ("x2z2", 13, 525856592, 4000, 4000, 3850, 4202),
    ("x8z-1", 1624, 1455063489, 16000, -2000, 15327, -1260),
]


def profile(points):
    if len(points) < 2 or any(
        not all(map(math.isfinite, p)) or not -20 < p[1] < 500 for p in points
    ):
        return False
    if all(p[1] == 0 for p in points):
        return False
    for (x, y, z), (u, v, w) in itertools.pairwise(points):
        length = math.hypot(x - u, z - w)
        if length < 0.01 or abs(v - y) > 0.25 * length:
            return False
    return True


def verify(src, meta):
    if (
        meta.get("vertical") != "KVD1964"
        or meta.get("unit") != "m"
        or not meta.get("surveyDate")
        or not meta.get("evidence")
    ):
        raise ValueError(
            "Provide the survey date and evidence for KVD1964 orthometric metres"
        )
    crs = pyproj.CRS.from_wkt(src.with_suffix(".prj").read_text())
    tr = pyproj.Transformer.from_crs(crs, 4326, always_xy=True)
    rd = shapefile.Reader(str(src))
    if rd.shapeType != shapefile.POLYLINEZ:
        raise ValueError("A2_LINK must be PolyLineZ")
    ids = json.loads(Path("scripts/road-ids.json").read_text())
    pilots = []
    for tile, row, way, x, z, u, v in PILOTS:
        if ids[tile][row] != way:
            raise ValueError("Pilot index drift")
        p, width, *_ = json.loads(Path("public/tiles/" + tile + ".json").read_text())[
            "roads"
        ][row]
        pilots.append(
            (
                tile,
                row,
                way,
                LineString([(x + a, z + b) for a, b in p]),
                width,
                Point(u, v),
            )
        )
    review = []
    for i, s in enumerate(rd.iterShapes()):
        if len(s.parts) != 1 or len(s.points) != len(s.z):
            continue
        pts = []
        for (a, b), h in zip(s.points, s.z):
            lon, lat = tr.transform(a, b)
            pts.append(((lon - 126.9035) * 88360, h, (37.5552 - lat) * 111000))
        if not profile(pts):
            continue
        line = LineString([(a, b) for a, _, b in pts])
        matches = []
        for tile, row, way, road, width, target in pilots:
            if line.distance(target) > width / 2 + 2:
                continue
            samples = [
                line.interpolate(t, normalized=True) for t in (0.1, 0.3, 0.5, 0.7, 0.9)
            ]
            if max(road.distance(pt) for pt in samples) > width / 2 + 1:
                continue
            if (
                abs(road.project(samples[0]) - road.project(samples[-1]))
                < 0.7 * line.length
            ):
                continue
            matches.append([tile, row, way])
        if len(matches) == 1:
            review.append({"record": i, "target": matches[0], "xyz": pts})
    return {"source": src.name, "metadata": meta, "candidates": review}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("shp", type=Path)
    parser.add_argument("metadata", type=Path)
    args = parser.parse_args()
    print(
        json.dumps(
            verify(args.shp, json.loads(args.metadata.read_text())), allow_nan=False
        )
    )
