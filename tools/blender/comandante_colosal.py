"""BIO-001-A, EL COMANDANTE DEL AGUA COLOSAL, el del mundo abierto (CN2), hecho desde las láminas de Berón.

    python3 tools/blender/comandante_colosal.py vistas <carpeta> [frontal,lateral,posterior,superior,base,v09,portal,…] [ancho]
    python3 tools/blender/comandante_colosal.py exportar            → public/modelos/comandante/
    python3 tools/blender/comandante_colosal.py blend <archivo.blend>

La forma está en comandante_forma.py y las piezas en comandante_piezas.py."""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comandante_forma as F  # noqa: E402
import comandante_piezas as Q  # noqa: E402
from comandante_forma import V, uni  # noqa: E402

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
MADERA = {0: 300000, 1: 80000, 2: 16000}  # triangles of the wood by level: for its pictures and its .blend…
JUEGO = {0: 150000, 1: 45000, 2: 11000}  # …and for the game (near, middle, far)
CORTE = 0.8  # strands thinner than this are tubes apart, not melted into the skin


def construir(niveles=(0,), cuantos=MADERA):
    """{level: {material: (p, n, uv, c, tris)}} of the wood, and the tree's skeleton."""
    import fast_simplification
    A = F.monta()
    X, T, campo, lo, P, ids, V2, NU = F.piel(A)
    out = {}
    for l in niveles:
        x, t = fast_simplification.simplify(X.astype(np.float32), T.astype(np.int32), target_count=cuantos[l], agg=5)
        x, t = np.asarray(x, float), np.asarray(t, np.int64)
        print("PIEL", l, len(t), flush=True)
        N, UV, C, negro = F.vestir(x, t, campo, lo, 0.45, P, ids, V2, NU)
        d = {}
        for nombre, w in (("corteza", ~negro), ("mancha", negro)):
            tt = t[w]
            d[nombre] = [x[tt].reshape(-1, 3), N[tt].reshape(-1, 3), UV[w].reshape(-1, 2), C[tt].reshape(-1, 3), np.arange(len(tt) * 3).reshape(-1, 3)]
        # The thin twigs and the turquoise channels.
        X1, N1, U1, C1, T1, n = [], [], [], [], [], 0
        for i, (c, k) in enumerate(A.tubos):
            if c[:, 3].max() >= CORTE or l == 2:
                continue
            c = c[:: 1 + l] if len(c) > 5 else c
            a, b, u, q = F.tubo_malla(c, 6 - 2 * l, 1, i * 0.37)
            X1.append(a), N1.append(b), U1.append(u), T1.append(q + n), C1.append(np.full((len(a), 3), 0.82) * (V(0.95, 0.9, 0.78) if k == 4 else V(0.62, 0.56, 0.50)))
            n += len(a)
        if n:
            b = d["corteza"]
            m = len(b[0])
            d["corteza"] = [np.vstack([b[0], *X1]), np.vstack([b[1], *N1]), np.vstack([b[2], *U1]), np.vstack([b[3], *C1]), np.vstack([b[4], *[q + m for q in T1]])]
        X1, N1, U1, T1, n = [], [], [], [], 0
        if l < 2:
            for c in A.canales:
                a, b, u, q = F.tubo_malla(c[:: 1 + 2 * l], 5 - l, 1)
                X1.append(a), N1.append(b), U1.append(u), T1.append(q + n)
                n += len(a)
            d["canal"] = [np.vstack(X1), np.vstack(N1), np.vstack(U1), np.ones((n, 3)), np.vstack(T1)]
        out[l] = d
        print("MADERA", l, {k: len(v[4]) for k, v in d.items()}, flush=True)
    return out, A


def matriz(p, f, u, s):
    """Where a piece goes: its front along f, its top near u."""
    f = uni(f)
    l = np.cross(u, f)
    l = uni(l) if np.linalg.norm(l) > 1e-6 else uni(np.cross(V(0, 1, 0), f))
    return np.column_stack([f, l, np.cross(f, l)]) * s, p


def colocar(o):
    """A hung or standing piece keeps its top where it is told; a leaf, its front."""
    pieza, p, f, u, s = o
    if pieza.startswith("hoja"):
        return matriz(p, f, u, s)
    l = np.cross(u, f)
    l = uni(l) if np.linalg.norm(l) > 1e-6 else V(0, 1, 0)
    return np.column_stack([np.cross(l, u), l, u]) * s, p


# ------------------------------------------------------------------------------------------------- Blender
def _img(nombre, arr, normal=False):
    h, w = arr.shape[:2]
    if not normal:
        arr = np.where(arr <= 0.0031308, arr * 12.92, 1.055 * np.maximum(arr, 0.0031308) ** (1 / 2.4) - 0.055)
    im = bpy.data.images.new(nombre, w, h)
    if normal:
        im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(np.concatenate([np.clip(arr, 0, 1), np.ones((h, w, 1))], -1).astype(np.float32).ravel())
    im.pack()
    return im


MATES = {  # roughness, metal, emission (of its colour), alpha
    "corteza": (0.82, 0, 0, 1), "mancha": (0.55, 0, 0, 1), "hoja": (0.42, 0, 0, 1), "petalo": (0.45, 0, 0.18, 1), "ascua": (0.5, 0, 3.0, 1),
    "verde": (0.6, 0, 0, 1), "oro": (0.4, 0.5, 0, 1), "vidrio": (0.08, 0, 0.12, 0.5), "aguafruto": (0.1, 0, 0.55, 1), "canal": (0.3, 0, 0.9, 1), "nucleo": (0.35, 0, 0, 1)}


def material(n):
    if n in bpy.data.materials:
        return bpy.data.materials[n]
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]
    r, metal, emi, alfa = MATES[n]
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value, b.inputs["Alpha"].default_value = r, metal, alfa
    if n == "canal":
        col = N.new("ShaderNodeRGB")
        col.outputs[0].default_value = (*Q.lin(0x16B8BC), 1)
        sal = col.outputs[0]
    else:
        at = N.new("ShaderNodeVertexColor")
        at.layer_name = "Color"
        sal = at.outputs[0]
    if n in Q.TEXTURAS or n == "nucleo":
        c, nm = Q.TEXTURAS["mancha" if n == "nucleo" else n]()
        t = N.new("ShaderNodeTexImage")
        t.image = _img(n, c)
        mx = N.new("ShaderNodeMix")
        mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
        mx.inputs[0].default_value = 1
        L.new(sal, mx.inputs[6])
        L.new(t.outputs[0], mx.inputs[7])
        sal = mx.outputs[2]
        if nm is not None:
            tn, nn = N.new("ShaderNodeTexImage"), N.new("ShaderNodeNormalMap")
            tn.image = _img(n + "-normal", nm, True)
            L.new(tn.outputs[0], nn.inputs[1])
            L.new(nn.outputs[0], b.inputs["Normal"])
    L.new(sal, b.inputs["Base Color"])
    if emi:
        L.new(sal, b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emi
    return m


def objeto(nombre, partes, donde=None):
    """A Blender object from {material: (p, n, uv, c, tris)}."""
    X, Ns, U, C, T, mi, n = [], [], [], [], [], [], 0
    me = bpy.data.meshes.new(nombre)
    for i, (k, (x, nn, u, c, t)) in enumerate(partes.items()):
        me.materials.append(material(k))
        X.append(x), Ns.append(nn), U.append(u), C.append(c), T.append(np.asarray(t) + n)
        mi.append(np.full(len(t), i))
        n += len(x)
    X, Ns, U, C, T, mi = np.vstack(X), np.vstack(Ns), np.vstack(U), np.vstack(C), np.vstack(T), np.concatenate(mi)
    me.vertices.add(len(X))
    me.vertices.foreach_set("co", X.astype(np.float32).ravel())
    me.loops.add(len(T) * 3)
    me.loops.foreach_set("vertex_index", T.astype(np.int32).ravel())
    me.polygons.add(len(T))
    me.polygons.foreach_set("loop_start", np.arange(0, len(T) * 3, 3, dtype=np.int32))
    me.polygons.foreach_set("material_index", mi.astype(np.int32))
    me.uv_layers.new(name="UV").data.foreach_set("uv", U[T.ravel()].astype(np.float32).ravel())
    me.color_attributes.new("Color", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.column_stack([C, np.ones(len(C))]).astype(np.float32).ravel())
    me.update(calc_edges=True)
    me.normals_split_custom_set_from_vertices(Ns.astype(np.float32).tolist())
    ob = bpy.data.objects.new(nombre, me)
    (donde or bpy.context.scene.collection).objects.link(ob)
    return ob


def escena(nivel=0):
    from mathutils import Matrix
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    maderas, A = construir((nivel,))
    objeto("madera", maderas[nivel])
    mallas = {}
    for k, hacer in Q.PIEZAS.items():
        ob = objeto(k, hacer(min(nivel, 1)).cerrar())
        mallas[k] = ob.data
        bpy.data.objects.remove(ob)
    for i, o in enumerate(A.org):
        R, p = colocar(o)
        ob = bpy.data.objects.new(f"{o[0]}.{i:04d}", mallas[o[0]])
        M = np.eye(4)
        M[:3, :3], M[:3, 3] = R, p
        ob.matrix_world = Matrix(M.tolist())
        bpy.context.scene.collection.objects.link(ob)
    x, y, z, r = F.NUCLEO
    o = Q.Pieza()
    P = [[(x + r * math.sin(b) * math.cos(a), y + r * math.sin(b) * math.sin(a), z - r * math.cos(b)) for a in np.linspace(0, F.TAU, 65)] for b in np.linspace(0, math.pi, 33)]
    o.rejilla("nucleo", P, [[(a * 3, b * 1.5) for a in np.linspace(0, 1, 65)] for b in np.linspace(0, 1, 33)], (0.8, 0.8, 0.85))
    objeto("nucleo", o.cerrar())
    return A


# view: direction the camera looks along, its target, the width it covers (0: perspective, with its place)
CAMARAS = {
    "frontal": ((0, 1, 0), (0, 0, 74), 172, 1.08), "lateral": ((-1, 0, 0), (0, 0, 74), 124, 1.36), "posterior": ((0, -1, 0), (0, 0, 74), 160, 1.05),
    "superior": ((0, 0, -1), (0, 0, 70), 160, 1), "base": ((0, 1, 0), (0, 0, -8), 160, 0.55), "bajo": ((0, 1, 0), (0, 0, -22), 80, 0.8),
    "v09": ((-6, -190, 14), (0, 0, 66), 0, 1.33), "tresc": ((120, -140, 60), (0, 0, 66), 0, 1.1), "portal": ((4, -75, 9), (0, 0, 16), 0, 0.8), "tronco": ((10, -80, 70), (0, 0, 72), 0, 1.3),
    "copa": ((50, -110, 150), (0, 0, 128), 0, 0.8), "vientre": ((8, -46, -26), (0, 0, -26), 0, 1.0), "raiz": ((70, -60, 14), (28, -20, 8), 0, 0.8)}


def pintar(ruta, vista, ancho=900, muestras=24, sumergido=False):
    from mathutils import Vector
    s = bpy.context.scene
    d, m, w, alto = CAMARAS[vista]
    cam = bpy.data.objects.get("camara") or bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    if cam.name not in s.collection.objects:
        s.collection.objects.link(cam)
    s.camera = cam
    cam.data.clip_end = 2000
    if w:
        cam.data.type, cam.data.ortho_scale = "ORTHO", w * max(1, alto)
        cam.location = Vector(m) - Vector(d) * 400
        mira = Vector(d)
    else:
        cam.data.type, cam.data.lens = "PERSP", 30
        cam.location = Vector(d)
        mira = Vector(m) - Vector(d)
    cam.rotation_euler = mira.to_track_quat("-Z", "Y").to_euler()
    s.render.engine = "CYCLES"
    s.cycles.device, s.cycles.samples, s.cycles.use_denoising = "CPU", muestras, True
    s.cycles.max_bounces, s.cycles.transparent_max_bounces = 4, 12
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y = ancho, int(ancho * alto)
    s.view_settings.view_transform = "Standard"
    if not s.world:
        s.world = bpy.data.worlds.new("cielo")
    s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.64, 0.68, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.85
    if "sol" not in bpy.data.objects:
        l = bpy.data.lights.new("sol", "SUN")
        l.energy, l.angle, l.color = 2.6, 0.12, (1, 0.94, 0.85)
        o = bpy.data.objects.new("sol", l)
        o.rotation_euler = (0.75, 0.1, -0.5)
        s.collection.objects.link(o)
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------------------------------------- for the game
class Caja:
    """The binary: every mesh's welded corners as steps (positions int16 of its own box, normals and colours a byte, UVs int16)."""

    def __init__(self):
        self.b = bytearray()

    def mete(self, a):
        while len(self.b) % 4:
            self.b.append(0)
        en = len(self.b)
        self.b.extend(a.tobytes())
        return en

    def malla(self, p, n, uv, c, t, color_max):
        # In the game +y is up and the front looks along +z.
        eje = lambda a: np.column_stack([a[:, 0], a[:, 2], -a[:, 1]])
        p, n = eje(np.asarray(p, float)), eje(np.asarray(n, float))
        uv, t = np.asarray(uv, float), np.asarray(t, np.int64)
        # Whole tiles off, strand by strand it does not matter: only what stays under the int16's reach.
        paso_uv = max(1e-6, float(np.abs(uv).max())) / 32767
        lo, hi = p.min(0), p.max(0)
        centro, esc = (lo + hi) / 2, float((hi - lo).max() / 2) / 32767
        q = np.column_stack([np.round((p - centro) / esc), np.round(uv / paso_uv), np.round(np.clip(n, -1, 1) * 127), np.round(np.clip(np.asarray(c)[:, :3] / color_max, 0, 1) * 255)]).astype(np.int32)
        # Welding: corners in the same place with the same picture; their normals and shades are the first one's.
        clave = np.column_stack([q[:, :3], np.round(uv * 96).astype(np.int32), q[:, 5:8] // 24])
        _, primero, cual = np.unique(clave, axis=0, return_index=True, return_inverse=True)
        t = cual.reshape(-1)[t]
        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        # In the order they are used (the card's cache, and it packs better).
        orden = np.full(len(primero), -1, np.int64)
        usados, donde = np.unique(t.ravel(), return_index=True)
        usados = usados[np.argsort(donde)]
        orden[usados] = np.arange(len(usados))
        q, t = q[primero[usados]], orden[t]
        cuatro = lambda a, tipo: np.column_stack([a, np.zeros(len(a), np.int32)]).astype(tipo)
        return {"n": len(q), "t": len(t), "centro": [round(float(x), 4) for x in centro], "esc": esc, "uv": paso_uv, "color": color_max,
                "p": self.mete(cuatro(q[:, :3], np.int16)), "u": self.mete(q[:, 3:5].astype(np.int16)), "nn": self.mete(cuatro(q[:, 5:8], np.int8)),
                "c": self.mete(cuatro(q[:, 8:11], np.uint8)), "i": self.mete(t.astype(np.uint32 if len(q) > 65535 else np.uint16)), "i32": len(q) > 65535}


def exportar(carpeta=os.path.join(RAIZ, "public", "modelos", "comandante")):
    """comandante.bin.gz (wood by level, pieces near and far), comandante.json (where everything goes) and its textures."""
    import gzip
    import json

    from PIL import Image
    os.makedirs(carpeta, exist_ok=True)
    maderas, A = construir((0, 1, 2), JUEGO)
    B = Caja()
    doc = {"madera": [{k: B.malla(*v, 1.0) for k, v in maderas[l].items() if len(v[4])} for l in (0, 1, 2)], "piezas": {}}
    for k, hacer in Q.PIEZAS.items():
        doc["piezas"][k] = [{m: B.malla(*v, max(1.0, float(np.max(v[3])))) for m, v in hacer(l).cerrar().items()} for l in (0, 1)]
    # Every piece: its place and its two directions, metres, in the game's axes.
    j = lambda v, d=2: [round(float(v[0]), d), round(float(v[2]), d), round(float(-v[1]), d)]
    doc["puestas"] = {}
    for o in A.org:
        R, p = colocar(o)
        s = float(np.linalg.norm(R[:, 0]))
        doc["puestas"].setdefault(o[0], []).append([*j(p), *j(R[:, 0] / s, 3), *j(R[:, 2] / s, 3), round(s, 2)])
    # What stops her: the wood as polylines of round cones [x, y, z, r, …], a point every few metres.
    doc["madera_solida"] = []
    for c, k in A.tubos:
        if c[:, 3].max() < 0.9:
            continue
        q, d = [c[0]], 0.0
        for a, b in zip(c[:-1], c[1:]):
            d += float(np.linalg.norm(b[:3] - a[:3]))
            if d >= max(3.0, 1.6 * b[3]):
                q.append(b)
                d = 0.0
        if d:
            q.append(c[-1])
        doc["madera_solida"].append([v for w in q for v in (*j(w, 1), round(float(w[3]), 2))])
    doc["rios"] = [[*j(r[:3]), round(float(r[3]), 2)] for r in A.rios]
    doc["nucleo"] = [*j(F.NUCLEO), F.NUCLEO[3]]
    doc["vientres"] = [[*j(v), v[3]] for v in (F.VIENTRE, *F.VIENTRES)]
    with open(os.path.join(carpeta, "comandante.json"), "w") as f:
        json.dump(doc, f, separators=(",", ":"))
    with open(os.path.join(carpeta, "comandante.bin.gz"), "wb") as f:
        f.write(gzip.compress(bytes(B.b), 9, mtime=0))
    for k, hacer in Q.TEXTURAS.items():
        c, n = hacer()
        c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0.0031308) ** (1 / 2.4) - 0.055)
        for nombre, a, q in ((k, c, 82), (k + "-normal", n, 86)):
            if a is not None:
                Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(carpeta, nombre + ".webp"), quality=q, method=6)
    print({f: os.path.getsize(os.path.join(carpeta, f)) for f in sorted(os.listdir(carpeta))})


if __name__ == "__main__":
    modo = sys.argv[1]
    if modo == "vistas":
        carpeta = sys.argv[2]
        os.makedirs(carpeta, exist_ok=True)
        escena()
        for v in (sys.argv[3].split(",") if len(sys.argv) > 3 else CAMARAS):
            pintar(os.path.join(carpeta, v + ".png"), v, int(sys.argv[4]) if len(sys.argv) > 4 else 900)
    elif modo == "exportar":
        exportar()
    elif modo == "blend":
        escena()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[2]), compress=True)
