# SAB-002 (la variación del Centro de Formación Intelectual, Berón 2026-12-24) llevado al juego desde sus GLB:
#   public/modelos/sab-002.glb.gz         media (LOD1) y lejos (LOD2), los nodos «<grupo>-media» y «<grupo>-lejos»
#   public/modelos/sab-002-cerca.glb.gz   cerca (LOD0), «<grupo>-cerca»
#   public/modelos/sab-002-<sala>.glb.gz  cada sala cerrada (las de `dentro` en el plano de la escuela), aparte: su interior
#   public/modelos/sab-002/<imagen>.png   las texturas, una vez para todos (los GLB las nombran por su ruta)
#   src/modules/lengai/data/sab002-salas.ts  medio, suelo, radio y alto de cada sala
# «El interior no se renderiza desde fuera y el exterior no se renderiza desde dentro» (Berón 2026-12-25): lo que hay
# dentro de cada sala (los muebles, que sab002.py exporta en nodos «*mueble») se quita de los tres niveles del exterior y va
# solo a su archivo de sala, que se carga al entrar (escena-interior.ts); lo construido (árbol, cúpulas, toldos, telescopio)
# se queda entero en el exterior, con los nodos «*fuera» (lo poco que se ve desde fuera de los dos laboratorios abiertos).
# Las posiciones, normales y colores se cuantizan (KHR_mesh_quantization, como los demás edificios); nada más cambia.
#
# Corre con el Python de Blender (lleva numpy), sin abrir Blender:
#   "/c/Program Files/Blender Foundation/Blender 5.1/5.1/python/bin/python.exe" tools/blender/sab002_juego.py <carpeta de los GLB>
import gzip
import hashlib
import json
import os
import re
import struct
import sys

import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODELOS = os.path.join(REPO, "public", "modelos")
NOMBRE = "sab-002"
# Las salas cerradas del plano de la escuela (src/modules/lengai/data/escuela-plano.ts: los pisos con `dentro`), el mismo
# plano: SAB-002 es la escuela con sus materiales rehechos. Plano: x al este, y al norte; en el modelo, (x, altura, −y).
SALAS = [
    ("quimica", -22, -9, 11.15, 8.75),
    ("fisica", 25, -7, 13.15, 8.75),
    ("biologia", -19, 3, 22.25, 7.8),
    ("biblioteca", 17, 5, 22.85, 7.9),
    ("observatorio", 2, 6, 37.25, 7.4),
]
# Lo que es del árbol vivo, que pasa por las salas y se ve desde fuera: se queda en el exterior.
ARBOL = {"corteza", "musgo", "hiedra", "follaje", "helecho", "glicina", "flores"}
# De los muebles de estas salas de cristal, lo que se sigue viendo desde fuera: sus plantas, como en el concepto.
CON_PLANTAS = {"biologia", "biblioteca"}
PLANTAS = ARBOL - {"glicina"}
# Las cubiertas de cada sala (su alto: lo más alto de ellas sobre el suelo de la sala).
CUBIERTA = {"vidrio", "tela", "metal"}
# Lo construido que lleva la escena de cada sala: el de su propio grupo hasta ALCANCE m de su eje (su terraza entera; en el
# observatorio, también el telescopio), y el árbol vivo que la cruza (nodos «*arbol»), de cualquier grupo, hasta ARBOL_R m y ARBOL_H m por
# encima (sus hojas, HOJAS_R y HOJAS_H). Lo que cruza el borde se corta limpio por él (recortar): a triángulos enteros, los troncos acababan en astillas,
# el piso en dientes de sierra, y asomaban trozos sueltos de las terrazas vecinas.
GRUPO_DE = {"quimica": "izquierda", "biologia": "izquierda", "fisica": "derecha", "biblioteca": "biblioteca", "observatorio": "observatorio"}
ALCANCE = {"quimica": 11.3, "fisica": 11.3, "biologia": 11.3, "biblioteca": 11.3, "observatorio": 14.5}
ARBOL_R, ARBOL_H = 30.0, 40.0  # troncos y ramas enteros: su corte no se ve
HOJAS_R, HOJAS_H = 24.0, 16.0  # sus hojas, las del nivel medio más allá de la terraza
BAJO_SUELO = 0.8  # bajo el suelo de la sala, el terreno pintado de su escena lo tapa todo
# Los demás pisos del plano (bx, by, z, r, hueco): lo que está sobre uno de ellos es de ese piso, no de la sala de debajo.
PISOS = [(0, 0, 6.45, 14, 0), (-22, -9, 11.15, 10.5, 0), (25, -7, 13.15, 10.5, 0), (8.6, -8.6, 13.15, 7, 0), (-19, 3, 22.25, 10.5, 0),
         (17, 5, 22.85, 10.5, 0), (33.6, 5.6, 22.76, 4.5, 0), (-6.6, -4.2, 25.433, 4, 0), (5.6, -5.4, 29.05, 3.6, 0),
         (17, 5, 29.05, 10.5, 7.7), (-9, 5.6, 29.05, 6, 0), (2, 6, 37.25, 10, 0)]

COMP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def leer(ruta):
    raw = open(ruta, "rb").read()
    jl = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20:20 + jl])
    off = 20 + jl
    bl = struct.unpack("<I", raw[off:off + 4])[0]
    return j, raw[off + 8:off + 8 + bl]


def accesor(j, b, ai):
    a = j["accessors"][ai]
    bv = j["bufferViews"][a["bufferView"]]
    dt = np.dtype(COMP[a["componentType"]])
    nc = NCOMP[a["type"]]
    start = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = bv.get("byteStride", dt.itemsize * nc)
    if stride == dt.itemsize * nc:
        x = np.frombuffer(b, dtype=dt, count=a["count"] * nc, offset=start).reshape(a["count"], nc).astype(np.float64)
    else:
        x = np.array([np.frombuffer(b, dtype=dt, count=nc, offset=start + i * stride) for i in range(a["count"])], dtype=np.float64)
    if a.get("normalized"):
        x = x / {np.int8: 127, np.uint8: 255, np.int16: 32767, np.uint16: 65535}[dt.type]
    return x


def material_base(nombre):
    return re.sub(r"\.\d{3}$", "", nombre)


def triangulos(ruta):
    """Every primitive of the file, in model space: (group, material, P, N, UV, C, indices)."""
    j, b = leer(ruta)
    out = []
    for n in j["nodes"]:
        if "mesh" not in n:
            continue
        g = n["name"].split("|")[1].strip()
        s = np.array(n.get("scale", [1, 1, 1]))
        t = np.array(n.get("translation", [0, 0, 0]))
        assert "rotation" not in n
        for p in j["meshes"][n["mesh"]]["primitives"]:
            at = p["attributes"]
            P = accesor(j, b, at["POSITION"]) * s + t
            N = accesor(j, b, at["NORMAL"]) if "NORMAL" in at else np.zeros_like(P)
            UV = accesor(j, b, at["TEXCOORD_0"]) if "TEXCOORD_0" in at else np.zeros((len(P), 2))
            C = accesor(j, b, at["COLOR_0"])[:, :3] if "COLOR_0" in at else np.ones_like(P)
            I = accesor(j, b, p["indices"]).astype(np.int64).reshape(-1, 3)
            out.append((g, material_base(j["materials"][p["material"]]["name"]), P, N, UV, C, I))
    return j, b, out


def centros(P, I):
    return P[I].mean(axis=1)


def en_sala(c, sala, margen, abajo, arriba):
    """Triangles (their middles c) inside a room's cylinder: within its wall less `margen`, between floor+abajo and floor+arriba."""
    _, bx, by, z, dentro = sala[:5]
    d = np.hypot(c[:, 0] - bx, -c[:, 2] - by)
    techo = np.full(len(c), z + arriba)
    for fx, fy, fz, fr, hueco in PISOS:
        if fz > z + 0.5:
            df = np.hypot(c[:, 0] - fx, -c[:, 2] - fy)
            techo = np.where((df >= hueco) & (df < fr), np.minimum(techo, fz - 0.15), techo)
    return (d < dentro + margen) & (c[:, 1] > z + abajo) & (c[:, 1] < techo)


class Escritor:
    """A glb built from scratch: quantized primitives, materials copied from the source, images by their path."""

    def __init__(self, fuente, imagenes):
        self.j = {"asset": {"version": "2.0", "generator": "Codeship sab002_juego.py"}, "scene": 0, "scenes": [{"nodes": []}],
                  "nodes": [], "meshes": [], "materials": [], "accessors": [], "bufferViews": [], "buffers": [{"byteLength": 0}],
                  "extensionsUsed": ["KHR_mesh_quantization", "KHR_materials_emissive_strength"], "extensionsRequired": ["KHR_mesh_quantization"]}
        self.bin = bytearray()
        self.fuente = fuente
        self.imagenes = imagenes  # source image index → served path
        self.mats = {}
        self.texs = {}

    def vista(self, datos, stride=None, target=34962):
        while len(self.bin) % 4:
            self.bin += b"\0"
        v = {"buffer": 0, "byteOffset": len(self.bin), "byteLength": len(datos)}
        if stride:
            v["byteStride"] = stride
        if target:
            v["target"] = target
        self.bin += datos
        self.j["bufferViews"].append(v)
        return len(self.j["bufferViews"]) - 1

    def acc(self, vista, comp, n, tipo, norm=False, mn=None, mx=None):
        a = {"bufferView": vista, "componentType": comp, "count": n, "type": tipo}
        if norm:
            a["normalized"] = True
        if mn is not None:
            a["min"], a["max"] = mn, mx
        self.j["accessors"].append(a)
        return len(self.j["accessors"]) - 1

    def textura(self, ti):
        if ti in self.texs:
            return self.texs[ti]
        src = self.fuente["textures"][ti]["source"]
        self.j.setdefault("images", []).append({"uri": self.imagenes[src]})
        self.j.setdefault("samplers", [self.fuente["samplers"][0]])
        self.j.setdefault("textures", []).append({"sampler": 0, "source": len(self.j["images"]) - 1})
        self.texs[ti] = len(self.j["textures"]) - 1
        return self.texs[ti]

    def material(self, nombre):
        if nombre in self.mats:
            return self.mats[nombre]
        m = json.loads(json.dumps(next(x for x in self.fuente["materials"] if material_base(x["name"]) == nombre)))
        m["name"] = nombre
        for k in ("normalTexture", "emissiveTexture", "occlusionTexture"):
            if k in m:
                m[k]["index"] = self.textura(m[k]["index"])
        pbr = m.get("pbrMetallicRoughness", {})
        for k in ("baseColorTexture", "metallicRoughnessTexture"):
            if k in pbr:
                pbr[k]["index"] = self.textura(pbr[k]["index"])
        self.j["materials"].append(m)
        self.mats[nombre] = len(self.j["materials"]) - 1
        return self.mats[nombre]

    def nodo(self, nombre, prims):
        """prims: (material, P, N, UV, C, I) with I over that primitive's own vertices."""
        if not prims:
            return
        todo = np.concatenate([p[1] for p in prims])
        lo, hi = todo.min(axis=0), todo.max(axis=0)
        c = (lo + hi) / 2
        h = max(float((hi - lo).max()) / 2, 1e-3)
        salida = []
        for mat, P, N, UV, C, I in prims:
            q = np.clip(np.round((P - c) / h * 32767), -32767, 32767).astype(np.int16)
            q4 = np.zeros((len(q), 4), np.int16)
            q4[:, :3] = q
            pos = self.acc(self.vista(q4.tobytes(), 8), 5122, len(q), "VEC3", True, q.min(axis=0).astype(float).tolist(), q.max(axis=0).astype(float).tolist())
            ln = np.linalg.norm(N, axis=1, keepdims=True)
            ln[ln == 0] = 1
            n4 = np.zeros((len(N), 4), np.int8)
            n4[:, :3] = np.clip(np.round(N / ln * 127), -127, 127)
            nor = self.acc(self.vista(n4.tobytes(), 4), 5120, len(N), "VEC3", True)
            if UV.min() >= 0 and UV.max() <= 1:
                uv = self.acc(self.vista(np.round(UV * 65535).astype(np.uint16).tobytes()), 5123, len(UV), "VEC2", True)
            else:
                uv = self.acc(self.vista(UV.astype(np.float32).tobytes()), 5126, len(UV), "VEC2")
            c4 = np.full((len(C), 4), 255, np.uint8)
            c4[:, :3] = np.clip(np.round(C * 255), 0, 255)
            col = self.acc(self.vista(c4.tobytes(), 4), 5121, len(C), "VEC4", True)
            big = len(P) > 65535
            ind = self.acc(self.vista(I.astype(np.uint32 if big else np.uint16).tobytes(), None, 34963), 5125 if big else 5123, I.size, "SCALAR")
            salida.append({"attributes": {"POSITION": pos, "NORMAL": nor, "TEXCOORD_0": uv, "COLOR_0": col}, "indices": ind, "material": self.material(mat)})
        self.j["meshes"].append({"name": nombre, "primitives": salida})
        self.j["nodes"].append({"name": nombre, "mesh": len(self.j["meshes"]) - 1, "translation": c.tolist(), "scale": [h, h, h]})
        self.j["scenes"][0]["nodes"].append(len(self.j["nodes"]) - 1)

    def guardar(self, ruta):
        self.j["buffers"][0]["byteLength"] = len(self.bin)
        js = json.dumps(self.j, separators=(",", ":")).encode()
        js += b" " * ((4 - len(js) % 4) % 4)
        while len(self.bin) % 4:
            self.bin += b"\0"
        glb = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(self.bin)) + struct.pack("<II", len(js), 0x4E4F534A) + js
        glb += struct.pack("<II", len(self.bin), 0x004E4942) + bytes(self.bin)
        with open(ruta, "wb") as f:
            f.write(gzip.compress(glb, 9, mtime=0))
        print(f"{os.path.relpath(ruta, REPO)}: {os.path.getsize(ruta) / 1e6:.1f} MB, {sum(self.j['accessors'][p['indices']]['count'] for m in self.j['meshes'] for p in m['primitives']) // 3} triángulos")


def compactar(P, N, UV, C, I):
    usados, inv = np.unique(I.ravel(), return_inverse=True)
    return P[usados], N[usados], UV[usados], C[usados], inv.reshape(-1).astype(np.int64)


def imagenes(j, b):
    """Writes the source's images once each (by their bytes) and gives their served paths."""
    os.makedirs(os.path.join(MODELOS, NOMBRE), exist_ok=True)
    rutas, vistas = [], {}
    for im in j["images"]:
        bv = j["bufferViews"][im["bufferView"]]
        datos = b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
        h = hashlib.sha1(datos).hexdigest()
        if h not in vistas:
            vistas[h] = f"modelos/{NOMBRE}/{im['name']}.png"
            open(os.path.join(REPO, "public", vistas[h]), "wb").write(datos)
        rutas.append(vistas[h])
    return rutas


def altos(prims):
    """Each room's height over its floor: the top of its roofing (glass, canvas, frame) within its walls."""
    out = {}
    for sala in SALAS:
        top = 0.0
        for g, mat, P, N, UV, C, I in prims:
            if mat not in CUBIERTA or g != GRUPO_DE[sala[0]]:
                continue
            c = centros(P, I)
            m = en_sala(c, sala, 0.3, 0.5, 18)
            if m.any():
                top = max(top, float(c[m, 1].max()) - sala[3])
        out[sala[0]] = round(min(max(top + 0.4, 4.0), 16.0), 2)
    return out


def exterior(prims, sufijo, alto):
    """The groups at one level, without the furniture of the closed rooms (the «*mueble» nodes of sab002.py, within a room's
    walls): what is built stays whole, the telescope that leans out of its dome too."""
    por_grupo = {}
    quitados = 0
    for g, mat, P, N, UV, C, I in prims:
        g, _, parte = g.partition("*")
        fuera = np.ones(len(I), bool)
        if parte == "mueble":
            c = centros(P, I)
            for sala in SALAS:
                if sala[0] in CON_PLANTAS and mat in PLANTAS:
                    continue
                fuera &= ~en_sala(c, sala, 0.1, -0.1, alto[sala[0]])
        quitados += int((~fuera).sum())
        if fuera.any():
            por_grupo.setdefault(g, {}).setdefault(mat, []).append(compactar(P, N, UV, C, I[fuera]))
    print(f"  {sufijo}: {quitados} triángulos de muebles de las salas, fuera del exterior")
    return {g: [(mat, *unir(partes)) for mat, partes in mats.items()] for g, mats in por_grupo.items()}


def unir(partes):
    """Several (P, N, UV, C, I) as one primitive."""
    base, Is = 0, []
    for p in partes:
        Is.append(p[4] + base)
        base += len(p[0])
    return (*(np.concatenate([p[k] for p in partes]) for k in range(4)), np.concatenate(Is))


def recortar(datos, plano):
    """The part of a mesh on the inner side of a cut: plano(points) → signed distance (≥ 0, inside). Triangles across it
    are split along it."""
    P, N, UV, C, I = datos
    d = plano(P, P[I].mean(axis=1), I)  # by corner of each triangle: (n, 3)
    dentro = (d >= 0).all(axis=1)
    cruza = (d >= 0).any(axis=1) & ~dentro
    V = np.concatenate([P, N, UV, C], axis=1)
    nuevos, caras, base = [], [], len(V)
    for t, dt in zip(I[cruza], d[cruza]):
        pol = []
        for k in range(3):
            a, b, da, db = V[t[k]], V[t[(k + 1) % 3]], dt[k], dt[(k + 1) % 3]
            if da >= 0:
                pol.append(a)
            if (da >= 0) != (db >= 0):
                pol.append(a + (b - a) * (da / (da - db)))
        caras += [(base, base + k, base + k + 1) for k in range(1, len(pol) - 1)]
        nuevos += pol
        base += len(pol)
    if nuevos:
        V = np.concatenate([V, np.array(nuevos)])
    Is = np.concatenate([I[dentro], np.array(caras, np.int64).reshape(-1, 3)])
    return V[:, :3], V[:, 3:6], V[:, 6:8], V[:, 8:], Is


def de_la_sala(g, mat, datos, sala, alto, nivel=0):
    """What a room's scene takes of one primitive, or None. nivel 1 gives only the leaves beyond its deck, nivel 0 the rest."""
    sid, bx, by, z, dentro = sala
    g, _, parte = g.partition("*")
    P, N, UV, C, I = datos
    c = centros(P, I)
    if parte == "fuera":
        return None
    if parte == "mueble":
        if nivel or g != GRUPO_DE[sid]:
            return None
        I = I[en_sala(c, sala, ALCANCE[sid] - dentro, -0.1, alto[sid] + 0.5)]
        return (P, N, UV, C, I) if len(I) else None
    arbol = parte == "arbol"  # the living tree itself, not the ivy and the planters of other decks
    if not arbol and g != GRUPO_DE[sid]:
        return None
    R, techo = (ARBOL_R, z + alto[sid] + ARBOL_H) if arbol else (ALCANCE[sid], z + alto[sid] + 1.5)
    # Leaves whole (cards: cut, they would show a straight edge); the rest, cut.
    radio = np.hypot(c[:, 0] - bx, -c[:, 2] - by)
    hojas = mat in ARBOL - {"corteza", "musgo"}
    if nivel and not hojas:
        return None
    if hojas and not arbol:
        I = I[(radio < R) & (c[:, 1] > z - BAJO_SUELO) & (c[:, 1] < techo)] if not nivel else I[:0]
        return (P, N, UV, C, I) if len(I) else None
    if hojas:
        lejos = radio >= ALCANCE[sid]
        I = I[(lejos if nivel else ~lejos) & (radio < HOJAS_R) & (c[:, 1] > z - BAJO_SUELO) & (c[:, 1] < z + alto[sid] + HOJAS_H)]
        return (P, N, UV, C, I) if len(I) else None
    I = I[(radio < R + 6) & (c[:, 1] > z - 8) & (c[:, 1] < techo + 8)]

    def cilindro(P, m, I):  # the tangent plane of the cylinder at each triangle's own bearing
        u = np.stack([m[:, 0] - bx, m[:, 2] + by], axis=1)
        u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-6)
        return R - ((P[I][:, :, 0] - bx) * u[:, None, 0] + (P[I][:, :, 2] + by) * u[:, None, 1])

    datos = recortar((P, N, UV, C, I), cilindro)
    datos = recortar(datos, lambda P, m, I: P[I][:, :, 1] - (z - BAJO_SUELO))
    datos = recortar(datos, lambda P, m, I: techo - P[I][:, :, 1])
    return datos if len(datos[4]) else None


def main(carpeta):
    j0, b0, lod0 = triangulos(os.path.join(carpeta, "SAB-002_LOD0.glb"))
    rutas = imagenes(j0, b0)
    alto = altos(lod0)
    print("altos de las salas:", alto)

    # The main file: media and lejos.
    w, lod1 = Escritor(j0, rutas), None
    for archivo, nivel in (("SAB-002_LOD1.glb", "media"), ("SAB-002_LOD2.glb", "lejos")):
        _, _, prims = triangulos(os.path.join(carpeta, archivo))
        lod1 = prims if nivel == "media" else lod1
        for g, ps in exterior(prims, nivel, alto).items():
            w.nodo(f"{g}-{nivel}", ps)
    w.guardar(os.path.join(MODELOS, f"{NOMBRE}.glb.gz"))
    w = Escritor(j0, rutas)
    for g, ps in exterior(lod0, "cerca", alto).items():
        w.nodo(f"{g}-cerca", ps)
    w.guardar(os.path.join(MODELOS, f"{NOMBRE}-cerca.glb.gz"))

    # Each room apart: its furniture, its deck and the tree through it (de_la_sala), its middle at 0, its floor at 0.
    lineas = []
    for sala in SALAS:
        sid, bx, by, z, dentro = sala
        juntos = {}
        for nivel, prims in enumerate((lod0, lod1)):
            for g, mat, *datos in prims:
                suyo = de_la_sala(g, mat, datos, sala, alto, nivel)
                if suyo:
                    Pc, *resto = compactar(*suyo)
                    juntos.setdefault(mat, []).append((Pc - np.array([bx, z, -by]), *resto))
        unidos = [(mat, *unir(partes)) for mat, partes in juntos.items()]
        w = Escritor(j0, rutas)
        w.nodo("sala", unidos)
        w.guardar(os.path.join(MODELOS, f"{NOMBRE}-{sid}.glb.gz"))
        # And its furniture alone, for the inside «unido» to the building's own floor (salas-sitio.ts).
        suyos = {}
        for g, mat, *datos in lod0:
            suyo = de_la_sala(g, mat, datos, sala, alto) if g.endswith("*mueble") else None
            if suyo:
                Pc, *resto = compactar(*suyo)
                suyos.setdefault(mat, []).append((Pc - np.array([bx, z, -by]), *resto))
        w = Escritor(j0, rutas)
        w.nodo("muebles", [(mat, *unir(partes)) for mat, partes in suyos.items()])
        w.guardar(os.path.join(MODELOS, f"{NOMBRE}-{sid}-sitio.glb.gz"))
        lineas.append(f'  {{ id: "{sid}", bx: {bx}, by: {by}, z: {z}, r: {dentro}, alto: {alto[sid]} }},')

    ts = os.path.join(REPO, "src", "modules", "lengai", "data", "sab002-salas.ts")
    with open(ts, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Generado por tools/blender/sab002_juego.py: no se edita a mano. Las salas cerradas de SAB-002, cada una un modelo\n")
        f.write("// aparte (public/modelos/sab-002-<id>.glb.gz): su medio y su suelo en el plano de la escuela, su radio y su alto (m).\n")
        f.write("export const SALAS_SAB002 = [\n" + "\n".join(lineas) + "\n] as const;\n")
    print(os.path.relpath(ts, REPO))


if __name__ == "__main__":
    main(sys.argv[1])
