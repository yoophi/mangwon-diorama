"""Validate NGII A2_LINK PolyLineZ candidates against individual pilot carriageways.
Produces a review file only. Never infer a vertical datum from the horizontal CRS.
"""

import argparse
from datetime import date
import hashlib
import itertools
import json
import math
from pathlib import Path

import pyproj
import shapefile
from shapely import LineString, Point

# id, clipped road row, OSM way, tile centre, audit target
PILOTS = [
    ("x3z3", 202, 585352846, 6000, 6000, 6810, 5926),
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


def normalizer(meta, grid):
    """Return a verified height conversion. Never download a fallback model."""
    if meta.get("unit") != "m" or not meta.get("evidence"):
        raise ValueError("Missing vertical reference evidence or metre units")
    date.fromisoformat(meta["surveyDate"] if meta.get("surveyDate") else "")
    if meta.get("vertical") == "KVD1964" and grid is None:
        return lambda lon, lat, z: z
    if meta.get("vertical") != "ellipsoidal" or not grid:
        raise ValueError("Use KVD1964 directly or provide a verified geoid grid")
    if meta.get("target") != "KVD1964" or not meta.get("geoidModel"):
        raise ValueError("Missing geoid model name/version or target datum")
    grid = grid.resolve(strict=True)
    if grid.suffix.lower() not in (".gtx", ".tif", ".tiff") or any(c in str(grid) for c in ',@"'):
        raise ValueError("Expected one local PROJ geoid grid")
    if hashlib.sha256(grid.read_bytes()).hexdigest() != meta.get("gridSha256"):
        raise ValueError("Geoid grid checksum mismatch")
    # Geoid undulation N in metres. H = h - N.
    shift = pyproj.Transformer.from_pipeline(
        f'+proj=vgridshift +grids="{grid}" +multiplier=-1'
    )

    def height(lon, lat, h):
        return shift.transform(lon, lat, h, errcheck=True)[2]

    checks = meta.get("controls", [])
    if not checks:
        raise ValueError("An independent height control is required")
    for lon, lat, h, elevation in checks:
        value = height(lon, lat, h)
        if not math.isfinite(value - elevation) or abs(value - elevation) > 0.1:
            raise ValueError("Height control differs by more than 10 cm")
    return height


def verify(src, meta, grid=None):
    height = normalizer(meta, grid)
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
        if not any(s.z) or not all(map(math.isfinite, s.z)):
            continue
        pts = []
        for (a, b), h in zip(s.points, s.z):
            lon, lat = tr.transform(a, b, errcheck=True)
            h = height(lon, lat, h)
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
    parser.add_argument("--geoid-grid", type=Path)
    args = parser.parse_args()
    print(
        json.dumps(
            verify(args.shp, json.loads(args.metadata.read_text()), args.geoid_grid), allow_nan=False
        )
    )
