# blender -b --factory-startup --python tools/blender/comprobar/comparar.py -- <lamina.jpg> <out.jpg> "x0,y0,x1,y1=render.jpg" ...
# Top row: the blueprint's crops; bottom row: my renders under each, same height.
import bpy, os, sys
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:]
H = 380


def cargar(p):
    im = bpy.data.images.load(os.path.abspath(p))
    w, h = im.size
    px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]  # top row first
    return px


def escalar(px, h):
    sh, sw = px.shape[:2]
    w = max(1, round(sw * h / sh))
    yi = (np.arange(h) * sh / h).astype(int)
    xi = (np.arange(w) * sw / w).astype(int)
    return px[yi][:, xi]


lam = cargar(a[0])
fila1, fila2 = [], []
for par in a[2:]:
    caja, ren = par.split("=", 1)
    x0, y0, x1, y1 = map(int, caja.split(","))
    c = escalar(lam[y0:y1, x0:x1], H)
    r = escalar(cargar(ren), H)
    ancho = max(c.shape[1], r.shape[1])
    for img, fila in ((c, fila1), (r, fila2)):
        pad = np.ones((H, ancho - img.shape[1] + 8, 4), np.float32)
        fila.append(np.concatenate([img, pad], 1))
f1, f2 = np.concatenate(fila1, 1), np.concatenate(fila2, 1)
out = np.concatenate([f1, np.ones((8, f1.shape[1], 4), np.float32), f2], 0)
h, w = out.shape[:2]
im = bpy.data.images.new("cmp", w, h)
im.pixels[:] = out[::-1].ravel()
im.filepath_raw = os.path.abspath(a[1])
im.file_format = "JPEG"
im.save()
print("CMP", a[1], w, h)
