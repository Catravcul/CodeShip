# A crop of an image, enlarged, with its source pixels ruled on it (to read boxes off a sheet or look at a gap).
# blender -b --factory-startup --python tools/blender/comprobar/recortar.py -- <img> <out.jpg> x0,y0,x1,y1 <height>
import bpy, os, sys
import numpy as np
a = sys.argv[sys.argv.index("--") + 1:]
im = bpy.data.images.load(os.path.abspath(a[0])); w, h = im.size
px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]
x0, y0, x1, y1 = map(int, a[2].split(",")); H = int(a[3])
c = px[y0:y1, x0:x1]; sh, sw = c.shape[:2]; W = round(sw * H / sh)
c = c[(np.arange(H) * sh / H).astype(int)][:, (np.arange(W) * sw / W).astype(int)]
# a grid every 20 source px, to read coordinates off
for gx in range((x0 // 20 + 1) * 20, x1, 20):
    c[:, round((gx - x0) * W / sw), :3] = [1, 0, 0] if gx % 100 == 0 else [0.6, 0.6, 1]
for gy in range((y0 // 20 + 1) * 20, y1, 20):
    c[round((gy - y0) * H / sh), :, :3] = [1, 0, 0] if gy % 100 == 0 else [0.6, 0.6, 1]
o = bpy.data.images.new("o", W, H); o.pixels[:] = c[::-1].ravel(); o.filepath_raw = os.path.abspath(a[1]); o.file_format = "JPEG"; o.save()
