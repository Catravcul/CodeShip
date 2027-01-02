# The photographed surfaces and the fern of kit_arbol.py, cut down from Poly Haven's 1K files (all CC0, polyhaven.com):
# weathered_brown_planks, bark_brown_02, rock_boulder_dry, mossy_rock, fern_02. Only needed to redo tools/blender/texturas/.
#
#   blender -b --factory-startup --python tools/blender/preparar_texturas.py -- <folder with one subfolder per asset>
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_arbol import *

D = os.path.abspath(sys.argv[sys.argv.index("--") + 1])


def foto1k(a, mapa):
    return leer(os.path.join(D, a, f"{a}_{mapa}_1k.jpg"))[..., :3].astype(np.float64)


def guardar(nombre, arr):
    im = imagen(nombre, np.clip(arr, 0, 1))
    im.filepath_raw, im.file_format = os.path.join(FOTOS, nombre + ".jpg"), "JPEG"
    im.save(quality=88)


def tablas():
    """The boards side by side without their gaps: each one's middle, levelled, faded into the next (the grain along v)."""
    a = foto1k("weathered_brown_planks", "diff").mean(2)
    fila = a.mean(1)
    juntas = [0] + [y for y in range(4, 1020) if fila[y] == fila[max(0, y - 25):y + 26].min() and fila[y] < fila.mean() * 0.8]
    tiras = [a[p + 8:q - 8] for p, q in zip(juntas, juntas[1:]) if q - p > 50][:8]
    n, funde = 64, 14
    sal, peso = np.zeros((n * len(tiras), 1024)), np.zeros((n * len(tiras), 1))
    for i, t in enumerate(tiras):
        t = escalar(((t - t.mean()) / t.std())[..., None].repeat(3, 2), 1024, n + funde)[..., 0]
        w = np.minimum(1, np.minimum(np.arange(n + funde) + 1, np.arange(n + funde)[::-1] + 1) / funde)[:, None]
        for k in range(n + funde):
            y = (i * n + k) % len(sal)
            sal[y] += t[k] * w[k]
            peso[y] += w[k]
    print("TABLAS", len(tiras), juntas)
    g = escalar((sal / peso)[..., None].repeat(3, 2).astype(np.float32), TEX, TEX)
    return np.rot90(0.5 + 0.16 * g)


os.makedirs(FOTOS, exist_ok=True)
guardar("madera", tablas())
for nombre, a, mapa in (("piedra", "rock_boulder_dry", "diff"), ("piedra-normal", "rock_boulder_dry", "nor_gl"), ("musgo", "mossy_rock", "diff"),
                        ("corteza", "bark_brown_02", "diff"), ("corteza-normal", "bark_brown_02", "nor_gl")):
    guardar(nombre, escalar(foto1k(a, mapa), TEX, TEX))
guardar("helecho", escalar(leer(os.path.join(D, "fern_02", "textures", "fern_02_diff_1k.jpg"))[..., :3], TEX, TEX))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D, "fern_02", "fern_02_1k.gltf"))
sal = {}
for k in "ad":
    me = bpy.data.objects["fern_02_" + k].data
    me.calc_loop_triangles()
    uv = me.uv_layers[0].data
    sal["v" + k] = np.array([v.co for v in me.vertices], np.float32)
    sal["f" + k] = np.array([t.vertices for t in me.loop_triangles], np.int32)
    sal["u" + k] = np.array([[uv[i].uv for i in t.loops] for t in me.loop_triangles], np.float32)
np.savez_compressed(os.path.join(FOTOS, "helecho.npz"), **sal)
