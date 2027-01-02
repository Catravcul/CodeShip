"""Puts photos and renders of a person side by side at the same scale, to measure a face instead of guessing it.

    blender -b --factory-startup --python tools/blender/comparar_foto.py -- <out.jpg> <image> <x0,y0> <x1,y1> <gamma> [<image> …]

For every image, the pixel of each pupil (the one on the left of the image first) and a gamma (1 as it is, 0.4 to see
into dark hair and clothes). The pupils end up level and equally far apart in every panel, over the same grid. In the
"cara" render of persona_realista.py the pupils are at 338,432 and 564,432 for `base="hombre"`.
The photos stay out of the repository, and so do the sheets made with them.
"""
import sys

import bpy
import numpy as np

N, WIDTH = 900, 4.6                                           # a panel's pixels, and how many pupil distances it spans


def panel(path, left, right, gamma):
    im = bpy.data.images.load(path)
    w, h = im.size
    px = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)[::-1]
    mid, u = (left + right) / 2, right - left
    dist = np.hypot(*u)
    u = u / dist
    g = ((np.arange(N) + 0.5) / N - 0.5) * WIDTH * dist
    gx, gy = np.meshgrid(g, g)
    x, y = mid[0] + gx * u[0] - gy * u[1], mid[1] + gx * u[1] + gy * u[0]
    inside = (x > 0) & (x < w - 1) & (y > 0) & (y < h - 1)
    out = px[np.clip(y, 0, h - 1).astype(int), np.clip(x, 0, w - 1).astype(int)].copy()
    out[..., :3] = np.clip(out[..., :3], 0, 1) ** gamma
    out[~inside] = (0.3, 0, 0.3, 1)
    out[150::150] = (0, 1, 1, 1)
    out[:, 150::100] = out[:, 150::100] * 0.6 + np.array((1, 1, 0, 1)) * 0.4
    return out


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    point = lambda s: np.array([float(v) for v in s.split(",")])
    panels = [panel(args[i], point(args[i + 1]), point(args[i + 2]), float(args[i + 3])) for i in range(1, len(args), 4)]
    sheet = np.hstack(panels)[::-1].copy()
    sheet[..., 3] = 1
    im = bpy.data.images.new("comparar", sheet.shape[1], sheet.shape[0])
    im.pixels.foreach_set(sheet.ravel())
    im.file_format = "JPEG"
    im.filepath_raw = args[0]
    im.save()


main()
