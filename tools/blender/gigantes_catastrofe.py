"""THE GIANT FORM OF THE GUARDIANS THAT ARE A NATURAL CATASTROPHE (docs/design/catastrofe-guardian.md): the savanna's dust storm, a colossus
of its kopjes' granite with an acacia on its shoulder, and the pole's blizzard, one of ice and snow. Made for the war's high camera.

    pip install bpy
    python3 tools/blender/gigantes_catastrofe.py [gigante-sabana gigante-polo]

writes public/modelos/guerra/<id>.glb.gz: five meshes, `cuerpo`, `brazo-i`, `brazo-d`, `pierna-i` and `pierna-d`, each at its joint
(shoulder or hip), so the game makes it walk and strike. Metres of the match, y up, the front towards +z.
"""
import gzip
import json
import math
import os
import struct
import sys

import bpy  # noqa: F401  (bmesh and mathutils come with it)
import bmesh
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rts_piezas import TAU, Malla, V, lin, mezcla, uni  # noqa: E402

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
PARTES = ("cuerpo", "brazo-i", "brazo-d", "pierna-i", "pierna-d")
CADERA, HOMBRO = V(2.5, 7.6, 0), V(5.1, 14.2, 0.2)


def ejes(d):
    """A frame whose second axis is `d`."""
    d = uni(np.asarray(d, float))
    a = uni(np.cross(d, V(0, 0, 1) if abs(d[2]) < 0.9 else V(1, 0, 0)))
    return np.stack([a, d, np.cross(a, d)])


class Gigante(Malla):
    """Stones on bones: every piece belongs to the part that was open when it was laid."""

    def __init__(self, semilla, piel):
        super().__init__(semilla)
        self.piel = piel
        self.marcas = []
        self.parte = "cuerpo"

    def pon(self, v, f, c, sombra=1.0):
        antes = self.n
        super().pon(v, f, c, sombra)
        self.marcas.append((PARTES.index(self.parte), self.n - antes))

    def bloque(self, p, r, d=(0, 1, 0), puntas=16, piel=None, chato=0.0):
        """A block broken from the rock: the hull of points on an ellipsoid (r: three radii, the second along `d`), a colour per face."""
        r = np.broadcast_to(np.asarray(r, float), 3)
        E = ejes(d)
        q = []
        for i in range(puntas):
            y = 1 - 2 * (i + 0.5) / puntas
            a = i * 2.39996 + self.az.uniform(-0.35, 0.35)
            s = math.sqrt(1 - y * y)
            k = self.az.uniform(0.82, 1.08)
            u = V(s * math.cos(a), y, s * math.sin(a)) * k
            # Flattened sides: stone breaks along planes.
            u = np.clip(u, -1 + chato, 1 - chato)
            q.append(V(*p) + (u * r) @ E)
        bm = bmesh.new()
        for u in q:
            bm.verts.new(u)
        bmesh.ops.convex_hull(bm, input=bm.verts)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        v, c = [], []
        for cara in bm.faces:
            n = np.array(cara.normal)
            m = np.array(cara.calc_center_median())
            t = (piel or self.piel)(n, m, self.az)
            for w in cara.verts:
                v.append(np.array(w.co))
                c.append(t)
        bm.free()
        self.pon(v, np.arange(len(v)).reshape(-1, 3), np.array(c))

    def cristal(self, p, d, largo, r, piel=None, lados=6, punta=0.35):
        """A prism ending in a point, as ice and spar grow."""
        d = uni(np.asarray(d, float))
        E = ejes(d)
        p = V(*p)
        g = self.az.random() * TAU
        aro = lambda y, k: [p + d * y + (E[0] * math.cos(g + j / lados * TAU) + E[2] * math.sin(g + j / lados * TAU)) * r * k * (1.12 if j % 2 else 0.9) for j in range(lados)]
        a, b, t = aro(0, 0.85), aro(largo * (1 - punta), 1), p + d * largo
        v, c = [], []
        for j in range(lados):
            k = (j + 1) % lados
            for tri in ((a[j], a[k], b[k]), (a[j], b[k], b[j]), (b[j], b[k], t)):
                n = uni(np.cross(tri[1] - tri[0], tri[2] - tri[0]))
                m = sum(tri) / 3
                if n @ (m - p - d * ((m - p) @ d)) < 0:
                    n = -n
                col = (piel or self.piel)(n, m, self.az)
                v += tri
                c += [col] * 3
        self.pon(v, np.arange(len(v)).reshape(-1, 3), np.array(c))

    def miembro(self, puntos, radios, nucleo, chinas=5, piel=None, nudos=None):
        """A limb: its glowing core, a great block per stretch and smaller ones wedged in the joints."""
        ps = [V(*p) for p in puntos]
        self.tubo(ps, [r * 0.55 for r in radios], nucleo, 6, None, 0.0)
        for i, (a, b) in enumerate(zip(ps, ps[1:])):
            l = np.linalg.norm(b - a)
            r = (radios[i] + radios[i + 1]) / 2
            self.bloque((a + b) / 2, (r * 1.02, l * 0.56, r * 0.98), b - a, 22, piel, 0.14)
            E = ejes(b - a)
            for j in range(chinas):
                g = (j + self.az.uniform(-0.2, 0.2)) / chinas * TAU
                q = a + (b - a) * self.az.uniform(0.2, 0.85) + (E[0] * math.cos(g) + E[2] * math.sin(g)) * r * 0.82
                self.bloque(q, r * self.az.uniform(0.3, 0.5), b - a + V(*(self.az.uniform(-1, 1) for _ in range(3))), 10, piel, 0.1)

    def guarda_partes(self, ruta, nombre, giros):
        v, f, c = self.cocida()
        de = np.concatenate([np.full(n, k) for k, n in self.marcas])
        trozos, vistas, acc, mallas, nodos, o, tri = [], [], [], [], [], 0, 0
        for k, parte in enumerate(PARTES):
            g = f[de[f[:, 0]] == k]
            a = np.concatenate([np.round(v - giros[parte], 3), np.round(c * 255)], 1)
            u, inv = np.unique(a[g.reshape(-1)], axis=0, return_inverse=True)
            g = inv.reshape(-1, 3)
            g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
            tri += len(g)
            pos = u[:, :3].astype("<f4")
            col = np.concatenate([u[:, 3:].astype("u1"), np.full((len(u), 1), 255, "u1")], 1)
            ind = g.reshape(-1).astype("<u2").tobytes()
            b0 = len(vistas)
            for t, uso, largo in ((pos.tobytes(), 34962, None), (col.tobytes(), 34962, None), (ind + b"\0" * (-len(ind) % 4), 34963, len(ind))):
                vistas.append({"buffer": 0, "byteOffset": o, "byteLength": largo or len(t), "target": uso})
                trozos.append(t)
                o += len(t)
            acc += [
                {"bufferView": b0, "componentType": 5126, "count": len(u), "type": "VEC3", "min": [float(x) for x in pos.min(0)], "max": [float(x) for x in pos.max(0)]},
                {"bufferView": b0 + 1, "componentType": 5121, "normalized": True, "count": len(u), "type": "VEC4"},
                {"bufferView": b0 + 2, "componentType": 5123, "count": g.size, "type": "SCALAR"},
            ]
            mallas.append({"name": parte, "primitives": [{"attributes": {"POSITION": b0, "COLOR_0": b0 + 1}, "indices": b0 + 2, "material": 0}]})
            nodos.append({"mesh": k, "name": parte, "translation": [float(x) for x in giros[parte]]})
        j = {
            "asset": {"version": "2.0", "generator": "codeship tools/blender/gigantes_catastrofe.py"},
            "scene": 0, "scenes": [{"nodes": list(range(len(nodos)))}], "nodes": nodos, "meshes": mallas,
            "materials": [{"name": nombre, "doubleSided": True, "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.85}}],
            "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": o}],
        }
        js = json.dumps(j, separators=(",", ":")).encode()
        js += b" " * (-len(js) % 4)
        b = b"".join(trozos)
        glb = struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(b)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(b), 0x004E4942) + b
        with open(ruta, "wb") as h:
            h.write(gzip.compress(glb, 9, mtime=0))
        return tri, os.path.getsize(ruta), v.max(0) - v.min(0)


def cuerpo(G, nucleo, ojos):
    """What both giants share: a hunched trunk over short legs, long arms with great fists, a small head sunk between its shoulders."""
    G.parte = "cuerpo"
    G.tubo([(0, 6.6, 0), (0, 9.5, -0.3), (0, 13.6, 0.3)], [1.5, 1.75, 2.2], nucleo, 8, 6, 0.0)
    G.bloque((0, 7.6, 0), (3.3, 1.5, 2.3), puntas=24, chato=0.12)
    # Its belly, in plates with the light showing between them, and its loins.
    for i, (y, w) in enumerate(((9.0, 1.35), (10.3, 1.5), (11.6, 1.45))):
        for s in (-1, 1):
            G.bloque((s * w * 0.62, y, 1.45 + 0.12 * i), (w * 0.62, 0.62, 0.85), (s * 0.12, 1, 0), 16, chato=0.14)
            G.bloque((s * 2.0, y + 0.3, 0.2), (0.95, 0.72, 1.5), (s * 0.2, 1, 0), 16, chato=0.12)
            G.bloque((s * 1.0, y - 0.1, -1.45), (1.15, 0.72, 0.8), (s * 0.1, 1, 0), 16, chato=0.12)
    # Its chest: two great slabs with the light between them, and the hump of its back.
    for s in (-1, 1):
        G.bloque((s * 2.15, 12.7, 0.9), (2.15, 2.0, 2.3), (s * 0.25, 1, 0.1), 26, chato=0.14)
        G.bloque((s * 2.7, 14.6, -0.7), (2.2, 1.4, 2.1), (s * 0.5, 1, -0.2), 22, chato=0.1)
        G.bloque((s * 1.5, 8.6, 1.7), (1.1, 0.8, 0.8), (s, 0.6, 0), 12)
    G.bloque((0, 14.3, -1.7), (2.9, 1.9, 1.9), (0, 1, -0.4), 24, chato=0.1)
    G.bloque((0, 11.4, -1.8), (2.3, 2.0, 1.2), (0, 1, 0.1), 20, chato=0.1)
    # The head: a brow over two lights, cheeks and a heavy jaw.
    G.bloque((0, 15.6, 2.3), (1.45, 1.35, 1.35), (0, 1, 0.15), 22, chato=0.12)
    G.bloque((0, 16.35, 3.05), (1.5, 0.42, 0.75), (0, 1, 0.35), 16, chato=0.15)
    G.bloque((0, 14.55, 3.15), (1.15, 0.6, 0.85), (0, 1, 0.1), 16, chato=0.15)
    for s in (-1, 1):
        G.bloque((s * 1.05, 15.25, 3.0), (0.5, 0.65, 0.6), (s * 0.2, 1, 0), 12)
        G.bola((s * 0.52, 15.72, 3.68), (0.46, 0.3, 0.3), ojos, None, 6, 4, 0.0)
    G.bloque((0, 15.35, 3.62), (0.3, 0.55, 0.3), (0, 1, 0.3), 10)
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        h, c, m = V(s * 5.1, 14.2, 0.2), V(s * 7.2, 9.9, 0.3), V(s * 7.0, 5.4, 2.0)
        G.bloque(h + V(s * 0.6, 0.5, 0), (2.25, 1.9, 2.15), (s * 0.5, 1, 0), 26, chato=0.12)
        G.miembro([h, (h + c) / 2 + V(s * 0.3, 0, 0), c], [1.5, 1.35, 1.2], nucleo, 5)
        G.bloque(c + V(s * 0.2, 0, -0.5), (1.35, 1.1, 1.2), (s * 0.2, 1, 0), 16)
        G.miembro([c, (c + m) / 2 + V(s * 0.25, 0, 0), m], [1.3, 1.75, 1.8], nucleo, 6)
        # The fist: its back, four knuckles and the thumb.
        G.bloque(m + V(0, -1.2, 0.3), (1.95, 1.6, 1.75), (0, 1, 0.2), 24, chato=0.16)
        for i in range(4):
            G.bloque(m + V(s * (-1.35 + i * 0.9), -2.0, 1.35), (0.5, 0.85, 0.62), (0, 1, -0.25), 12, chato=0.1)
        G.bloque(m + V(-s * 1.75, -1.3, 1.0), (0.5, 0.9, 0.55), (s * 0.4, 1, -0.5), 12)
        G.parte = f"pierna-{l}"
        k, t = V(s * 3.0, 4.1, 0.9), V(s * 3.1, 1.2, 0.1)
        G.miembro([(s * 2.5, 7.6, 0), k], [1.7, 1.5], nucleo, 6)
        G.bloque(k + V(0, 0.1, 0.75), (1.15, 1.0, 0.8), puntas=14, chato=0.1)
        G.miembro([k, t], [1.45, 1.75], nucleo, 6)
        G.bloque(t + V(0, -0.35, 0.7), (1.9, 0.95, 2.5), puntas=24, chato=0.16)
        for i in range(3):
            G.bloque(t + V(s * (i - 1) * 1.05, -0.6, 2.6), (0.72, 0.6, 0.95), puntas=12, chato=0.1)


GIROS = {"cuerpo": V(0, 0, 0), **{f"brazo-{l}": HOMBRO * V(s, 1, 1) for s, l in ((1, "d"), (-1, "i"))}, **{f"pierna-{l}": CADERA * V(s, 1, 1) for s, l in ((1, "d"), (-1, "i"))}}


def sabana():
    """The dust storm: the kopje's granite, ochre above where the dust settles and in bands of laterite, dry grass in its cracks."""
    def piel(n, p, az):
        t = mezcla(0x8C7466, 0xB08E70, az.random())
        if math.sin(p[1] * 2.3 + p[0] * 0.5 + p[2] * 0.4) > 0.55:
            t = mezcla(t, 0xA8492A, 0.6)
        return mezcla(t, 0xE3B670, max(0, n[1]) ** 1.5 * 0.75) * az.uniform(0.86, 1.1)

    G = Gigante(3, piel)
    cuerpo(G, 0xFF9A2E, 0xFFF0A0)
    PAJA = [0xE0BE58, 0xC9A23E, 0xEBD27A]

    def mata(p, r, n=9):
        for i in range(n):
            a = i * 2.4
            d = V(math.sin(a) * 0.55, 1, math.cos(a) * 0.55)
            G.hoja(V(*p), d, r * G.az.uniform(0.8, 1.2), r * 0.16, G.az.choice(PAJA), 0xF6E3A0, 0.25, V(0.3, 0.2, 1))

    G.parte = "cuerpo"
    # The acacia of its shoulder, flat-crowned, rooted in the hump.
    G.tubo([(-2.2, 15.4, -1.6), (-2.7, 17.4, -1.9), (-2.2, 19.2, -2.2)], [0.55, 0.36, 0.26], 0x6E4A2C, 6, 6)
    for a, l in ((0.4, 2.4), (2.4, 2.6), (4.4, 2.2)):
        q = V(-2.2 + math.sin(a) * l, 20.4, -2.2 + math.cos(a) * l)
        G.tubo([(-2.3, 18.4, -2.1), (V(-2.3, 18.4, -2.1) + q) / 2 + V(0, 0.3, 0), q], [0.24, 0.17, 0.08], 0x6E4A2C, 4, 3)
    G.lobulos((-2.2, 20.6, -2.2), 3.9, 0.95, [0x7F9A34, 0x94AB42, 0x6C8A2C], 7, hojas=26)
    for p, r in (((1.8, 16.0, -1.4), 1.5), ((3.4, 15.8, -0.4), 1.2), ((0.3, 16.1, -2.2), 1.6), ((-3.6, 15.8, 0.2), 1.1), ((2.6, 14.5, 2.4), 0.9), ((-1.4, 11.3, 2.4), 0.8), ((0.4, 16.8, 2.0), 1.0), ((-0.5, 16.8, 1.8), 0.9)):
        mata(p, r)
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        mata((s * 5.9, 16.4, 0.3), 1.4)
        mata((s * 7.5, 10.9, -0.6), 0.9)
        # Dust turning round its forearms.
        polvo(G, V(s * 7.25, 7.6, 1.2), 2.5, 3.4, (0xE9C48A, 0xC98E50))
        G.parte = f"pierna-{l}"
        mata((s * 3.1, 4.9, 1.6), 0.8)
        polvo(G, V(s * 3.1, 1.5, 0.4), 2.9, 1.8, (0xE9C48A, 0xC98E50))
    return G


def polvo(G, p, r, alto, tonos, vueltas=1.3, n=3):
    """Ribbons of wind turning round a limb, thin at their ends."""
    for i in range(n):
        g = i / n * TAU + G.az.random()
        filas = []
        m = 14
        for j in range(m + 1):
            k = j / m
            a = g + k * vueltas * TAU * 0.6
            q = r * (0.85 + 0.25 * k)
            w = alto * 0.13 * math.sin(k * math.pi)
            y = p[1] + (k - 0.5) * alto + (i - (n - 1) / 2) * alto * 0.18
            filas.append([(p[0] + math.sin(a) * q, y - w, p[2] + math.cos(a) * q), (p[0] + math.sin(a) * q * 1.04, y + w, p[2] + math.cos(a) * q * 1.04)])
        G.malla(filas, np.array([mezcla(tonos[1], tonos[0], math.sin(j / m * math.pi)) for j in range(m + 1)]), 0.3, False)


def polo():
    """The blizzard: glacier ice, blue where it breaks and white where the snow lies, seracs on its back and a beard of icicles."""
    def piel(n, p, az):
        t = mezcla(0x4C93C8, 0x9FD3EC, az.random())
        return mezcla(t, 0xF8FCFF, min(1, max(0, n[1] - 0.15) * 1.5)) * az.uniform(0.9, 1.05)

    def hielo(n, p, az):
        return mezcla(0x6FC0E8, 0xD8F3FF, az.random() * 0.7 + 0.3 * max(0, n[1]))

    G = Gigante(11, piel)
    cuerpo(G, 0x39D0FF, 0xE8FFFF)
    G.parte = "cuerpo"
    # The seracs of its back, a crown of them on its head, and its beard.
    for x, y, z, dx, dz, l, r in ((0, 15.2, -2.2, 0.0, -0.45, 6.2, 1.05), (-1.9, 15.0, -2.0, -0.4, -0.4, 5.0, 0.9), (1.9, 15.0, -2.0, 0.4, -0.4, 5.3, 0.9), (-3.3, 14.8, -1.2, -0.75, -0.3, 3.9, 0.75), (3.3, 14.8, -1.2, 0.75, -0.3, 3.6, 0.75), (-1.0, 12.9, -2.8, -0.25, -0.9, 3.6, 0.7), (1.1, 12.7, -2.8, 0.25, -0.9, 3.8, 0.7), (0, 10.9, -2.6, 0, -1, 2.6, 0.6)):
        G.cristal((x, y, z), (dx, 1 if y > 14 else 0.5, dz), l, r, hielo)
    for i in range(7):
        a = (i - 3) / 3
        G.cristal((a * 1.15, 16.5 - abs(a) * 0.3, 2.2 - abs(a) * 0.2), (a * 0.6, 1, -0.25), 1.9 - abs(a) * 0.7, 0.3, hielo, 5)
    for i in range(9):
        a = (i - 4) / 4
        G.cristal((a * 1.05, 14.45, 3.65 - abs(a) * 0.55), (a * 0.12, -1, 0.12), 2.6 - abs(a) * 1.3 + G.az.uniform(-0.2, 0.3), 0.23, hielo, 5, 0.7)
    for i in range(12):
        a = i / 12 * TAU
        G.cristal((math.sin(a) * 2.9, 7.3, math.cos(a) * 2.1), (math.sin(a) * 0.1, -1, math.cos(a) * 0.1), G.az.uniform(1.2, 2.3), 0.27, hielo, 5, 0.75)
    for x, y, z, rx, rz in ((0, 16.0, -1.0, 2.5, 1.3), (-2.8, 16.0, -0.4, 1.7, 1.3), (2.8, 16.0, -0.4, 1.7, 1.3)):
        G.bloque((x, y, z), (rx, 0.55, rz), puntas=18, piel=lambda n, p, az: mezcla(0xDCEBF5, 0xFFFFFF, max(0, n[1])))
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        for dx, dz, k in ((0.9, 0, 3.3), (0.5, -0.5, 2.7), (0.45, 0.5, 2.3)):
            G.cristal((s * 5.9, 15.2, 0.2 + dz * 1.5), (s * dx, 1, dz), k, 0.62, hielo)
        G.bloque((s * 5.7, 16.1, 0.2), (1.9, 0.5, 1.6), puntas=16, piel=lambda n, p, az: mezcla(0xDCEBF5, 0xFFFFFF, max(0, n[1])))
        for i in range(5):
            G.cristal((s * 7.6, 9.6 - i * 0.75, -0.7 + i * 0.35), (s * 0.35, -1, -0.45), G.az.uniform(1.2, 1.9), 0.24, hielo, 5, 0.75)
        polvo(G, V(s * 7.25, 7.6, 1.2), 2.6, 3.4, (0xFFFFFF, 0xB8DDF2))
        G.parte = f"pierna-{l}"
        G.cristal((s * 3.6, 4.2, 1.2), (s * 0.5, 1, 0.5), 1.9, 0.4, hielo)
        polvo(G, V(s * 3.1, 1.5, 0.4), 2.9, 1.8, (0xFFFFFF, 0xB8DDF2))
    return G


GIGANTES = {"gigante-sabana": sabana, "gigante-polo": polo}

if __name__ == "__main__":
    for k in sys.argv[1:] or GIGANTES:
        G = GIGANTES[k]()
        n, b, t = G.guarda_partes(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), k, GIROS)
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.1f} × {t[1]:.1f} × {t[2]:.1f} m", flush=True)
