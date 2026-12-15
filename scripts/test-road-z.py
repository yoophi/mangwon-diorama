"""Synthetic checks only. No real height product is bundled."""
import hashlib
import json
import runpy
import struct
import tempfile
import unittest
from pathlib import Path

import pyproj
import shapefile

module = runpy.run_path("scripts/road-z.py")
normalize, verify = module["normalizer"], module["verify"]
meta = dict(vertical="KVD1964", unit="m", surveyDate="2026-12-15", evidence="synthetic")


class TestHeights(unittest.TestCase):
    def test_datum(self):
        for invalid in ({}, dict(meta, vertical="unknown"), dict(meta, unit="ft"),
                        dict(meta, surveyDate=""), dict(meta, evidence="")):
            with self.assertRaises(ValueError):
                normalize(invalid, None)
        self.assertEqual(normalize(meta, None)(127, 37, 52), 52)

    def test_conversion(self):
        with tempfile.TemporaryDirectory() as folder:
            grid = Path(folder) / "synthetic grid.gtx"
            grid.write_bytes(struct.pack(">4d2i4f", 36, 126, 2, 2, 2, 2, 27, 27, 27, 27))
            survey = dict(meta, vertical="ellipsoidal", target="KVD1964",
                          geoidModel="synthetic", controls=[[127, 37, 50, 23]],
                          gridSha256=hashlib.sha256(grid.read_bytes()).hexdigest())
            self.assertAlmostEqual(normalize(survey, grid)(127, 37, 50), 23)
            for invalid in (meta, dict(survey, controls=[]), dict(survey, gridSha256=""),
                            dict(survey, controls=[[127, 37, 50, 77]])):
                with self.assertRaises(ValueError):
                    normalize(invalid, grid)
            with self.assertRaises(pyproj.exceptions.ProjError):
                normalize(survey, grid)(0, 0, 50)

            src = Path(folder) / "A2_LINK.shp"
            tr = pyproj.Transformer.from_crs(4326, 5186, always_xy=True)
            road = json.loads(Path("public/tiles/x8z4.json").read_text())["roads"][39][0]
            with shapefile.Writer(str(src), shapeType=shapefile.POLYLINEZ) as w:
                w.field("ID", "N")
                for h in (50, 0):
                    w.linez([[[*tr.transform(126.9035+(x+16000)/88360,
                                             37.5552-(z+8000)/111000), h] for x,z in road]])
                    w.record(h)
            src.with_suffix(".prj").write_text(pyproj.CRS.from_epsg(5186).to_wkt())
            result = verify(src, survey, grid)
            [match] = result["candidates"]
            self.assertEqual(match["target"], ["x8z4", 39, 275632554])
            for _, h, _ in match["xyz"]:
                self.assertAlmostEqual(h, 23)


if __name__ == "__main__":
    unittest.main()
