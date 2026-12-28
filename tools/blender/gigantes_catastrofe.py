"""THE GIANT FORM OF THE GUARDIANS THAT ARE A NATURAL CATASTROPHE (docs/design/catastrofe-guardian.md): the savanna's dust storm, a colossus
of its kopjes' granite with an acacia on its shoulder; the pole's blizzard, one of ice and snow; the air's thunderstorm, one of cloud
with the lightning inside; the sea's clashing currents, a triton; the Amazon's fog, a puppeteer of leaves; and the oasis's earthquake, one of
cave rock with a geode in its chest. Made for the war's high camera.

    pip install bpy
    python3 tools/blender/gigantes_catastrofe.py [gigante-sabana …]

writes public/modelos/guerra/<id>.glb.gz: five meshes, `cuerpo`, `brazo-i`, `brazo-d`, `pierna-i` and `pierna-d`, each at its joint
(shoulder or hip; the triton's, the two halves of its fluke), so the game makes it walk and strike. Metres of the match, y up, the front towards +z.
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


class Nube(Gigante):
    """The same body, of cloud: every stone a cluster of billows."""

    def bloque(self, p, r, d=(0, 1, 0), puntas=16, piel=None, chato=0.0):
        r = np.broadcast_to(np.asarray(r, float), 3)
        E = ejes(d)
        n = 3 if r.max() > 1.2 else 1
        for i in range(n):
            y = 0.75 - 1.5 * (i + 0.5) / n if n > 1 else 0
            a = i * 2.39996 + self.az.random() * 2
            q = V(*p) + (V(math.cos(a) * 0.45, y, math.sin(a) * 0.45) * r * (n > 1)) @ E
            k = np.abs((r * (0.78 if n > 1 else 1.1)) @ np.abs(E))
            self.billow(q, k * self.az.uniform(0.9, 1.1), piel)

    def billow(self, q, r, piel=None):
        """A ball with bumps, its colour at each corner: the game shades it smooth (`liso`)."""
        r = np.broadcast_to(np.asarray(r, float), 3)
        n, m = 8, 5
        g = self.az.random() * TAU
        filas, c = [], []
        for i in range(m + 1):
            b = i / m * math.pi
            u = [V(math.sin(b) * math.sin(j / n * TAU + g), -math.cos(b), math.sin(b) * math.cos(j / n * TAU + g)) for j in range(n)]
            filas.append([q + x * r * (1 + 0.1 * math.sin(math.atan2(x[0], x[2]) * 3 + b * 4 + g * 5) * math.sin(b)) for x in u])
            c.append([(piel or self.piel)(x, q + x * r, self.az) for x in u])
        self.malla(filas, np.array(c))


def rayo(G, a, b, r, c=0xFFF6B0, quiebros=5, abre=0.9, ramas=1):
    """A bolt from `a` to `b`: broken, thinner at its end, with a fork."""
    a, b = V(*a), V(*b)
    ps = [a + (b - a) * i / quiebros + (V(*(G.az.uniform(-abre, abre) for _ in range(3))) if 0 < i < quiebros else 0) for i in range(quiebros + 1)]
    for i, (p, q) in enumerate(zip(ps, ps[1:])):
        G.tubo([p, q], [r * (1 - 0.75 * i / quiebros), r * (1 - 0.75 * (i + 1) / quiebros)], c, 4, 1, 0.0)
    if ramas:
        k = G.az.randrange(1, quiebros - 1)
        rayo(G, ps[k], ps[k] + (b - a) * 0.4 + V(*(G.az.uniform(-1.6, 1.6) for _ in range(3))), r * 0.55, c, 3, abre * 0.6, 0)


def aire():
    """The thunderstorm: billows dark below and lit above, the lightning between them, bolts for horns and rags of cloud at its feet."""
    def piel(n, p, az):
        t = mezcla(0x27315C, 0x6474AC, min(1, p[1] / 16))
        return mezcla(t, 0xFAFCFF, min(1, max(0, n[1] + 0.1) ** 1.3 * (0.4 + 0.45 * min(1, p[1] / 15))))

    G = Nube(5, piel)
    cuerpo(G, 0xFFE24A, 0xFFFFFF)
    G.parte = "cuerpo"
    # An anvil for shoulders: the flat top of its cloud, spread behind its head.
    for i in range(9):
        a = (i - 4) / 4
        G.billow(V(a * 5.0, 16.9 + 0.35 * math.cos(i * 2.1), -2.6 + 0.8 * abs(a)), V(1.75, 0.75, 1.7 - 0.4 * abs(a)))
    for s in (-1, 1):
        rayo(G, (s * 0.9, 16.4, 2.2), (s * 3.4, 21.6, 1.0), 0.34, quiebros=4, abre=0.7)
        rayo(G, (s * 0.5, 13.9, 3.3), (s * 1.5, 9.2, 2.7), 0.2, quiebros=5, abre=0.45, ramas=1)
    rayo(G, (0, 13.6, -3.4), (0.4, 8.0, -2.5), 0.22, abre=0.6)
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        h, m = V(s * 5.9, 15.4, 0.2), V(s * 7.0, 4.2, 2.6)
        rayo(G, h + V(0, 0.6, 1.6), (s * 8.4, 9.6, 1.6), 0.2, abre=0.5)
        # The bolt it holds in its fist, down to the ground's height.
        rayo(G, m + V(0, 1.2, 1.9), m + V(s * 0.9, -3.6, 3.4), 0.3, quiebros=4, abre=0.6)
        rayo(G, m + V(0, 1.2, 1.9), m + V(-s * 0.6, 5.2, 3.0), 0.3, quiebros=4, abre=0.6)
        polvo(G, V(s * 7.25, 7.6, 1.2), 2.7, 3.4, (0xE6ECFA, 0x7F8BAA))
        G.parte = f"pierna-{l}"
        for i in range(6):
            a = i / 6 * TAU
            G.billow(V(s * 3.1 + math.sin(a) * 1.9, 0.75, 0.5 + math.cos(a) * 2.1), V(1.1, 0.75, 1.1))
        polvo(G, V(s * 3.1, 2.2, 0.4), 2.8, 2.2, (0xE6ECFA, 0x7F8BAA))
    return G


COLA = V(-2.6, 1.7, -9.2)


def agua():
    """The clashing currents: a triton, a man down to his hips and a fish from there, his tail in a coil and its fluke up behind;
    his father's trident in one hand, his conch in the other."""
    def piel(n, p, az):
        t = mezcla(0x1C7F8E, 0x3DB6B0, az.random() * 0.5 + 0.5 * max(0, n[1]))
        return mezcla(t, 0xC4F2DF, max(0, n[2]) * 0.28 if p[1] > 7 else 0) * az.uniform(0.95, 1.05)

    def escama(n, p, az):
        return mezcla(0x0E4F78, 0x23A4B8, 0.5 + 0.5 * math.sin(p[1] * 3.1 + p[2] * 2.7 + p[0] * 1.3)) * az.uniform(0.85, 1.15)

    ALETA, CORAL, ALGA = (0x0F6F9A, 0x8FF3E6), 0xFF7A5C, [0x2F8F5B, 0x57B36A, 0x1F6E57]
    G = Gigante(7, piel)

    def aleta(p, d, lado, largo, ancho, n=5):
        """A fin: rays that open like a fan, and the skin between them."""
        p, d, l = V(*p), uni(V(*d)), uni(V(*lado))
        puntas = [p + (d * math.cos(a) + l * math.sin(a)) * largo * (0.75 + 0.25 * math.cos(a * 2)) for a in np.linspace(-ancho, ancho, n)]
        for q in puntas:
            G.tubo([p, q], [largo * 0.05, 0.03], 0x0B4668, 4, 1, 0.6)
        for a, b in zip(puntas, puntas[1:]):
            v = (a + b) / 2 * 0.88 + p * 0.12
            G.pon([p, a, v, b], [(0, 1, 2), (0, 2, 3)], np.array([lin(ALETA[0]), lin(ALETA[1]), mezcla(*ALETA, 0.6), lin(ALETA[1])]), 0.5)

    G.parte = "cuerpo"
    # The tail: from his hips down, round on the ground and away behind him.
    eje = [V(0, 8.6, 0), V(0, 5.6, 0.7), V(0.6, 2.6, 1.0), V(3.4, 1.7, 0.2), V(4.4, 1.5, -3.2), V(1.6, 1.4, -6.2), V(-1.4, 1.5, -7.6), COLA]
    G.tubo(eje, [2.5, 2.6, 2.4, 1.95, 1.6, 1.25, 0.95, 0.6], 0x176C8C, 12, 34, 0.9, 0x2BB3BE, 0.05)
    P = np.array([(eje[int(t)] * (1 - t % 1) + eje[min(7, int(t) + 1)] * (t % 1)) for t in np.linspace(0, 6.6, 26)])
    for i, q in enumerate(P):
        k = 1 - i / 34
        for j in range(7):
            a = (j + 0.5 * (i % 2)) / 7 * TAU
            t = uni(P[min(25, i + 1)] - P[max(0, i - 1)])
            E = ejes(t)
            o = (E[0] * math.cos(a) + E[2] * math.sin(a))
            G.hoja(q + o * 2.35 * k, t + o * 0.25, 1.7 * k + 0.3, 1.5 * k + 0.2, mezcla(0x0E4F78, 0x1E90A8, G.az.random()), 0x7FF0DC, 0.1, o, 0.8)
    for i in (9, 13, 17):
        aleta(P[i] + V(0, 1.7 - i * 0.05, 0), (0, 1, -0.3), P[i + 1] - P[i - 1], 1.9, 0.7, 4)
    # The trunk of a man: hips, belly, chest and back.
    G.bloque((0, 8.6, 0.1), (2.7, 1.3, 2.1), puntas=30, piel=escama)
    for i, y in enumerate((9.5, 10.6, 11.7)):
        for s in (-1, 1):
            G.bloque((s * 0.75, y, 1.5 + 0.12 * i), (0.85, 0.66, 0.7), puntas=22)
            G.bloque((s * 1.9, y + 0.2, 0.3), (0.95, 0.9, 1.45), puntas=20)
    G.bloque((0, 11.2, -0.7), (2.3, 2.6, 1.6), puntas=30)
    for s in (-1, 1):
        G.bloque((s * 1.65, 13.2, 1.25), (1.85, 1.35, 1.25), (s * 0.2, 1, 0), 34)
        G.bloque((s * 2.2, 14.0, -0.6), (2.1, 1.5, 1.7), (s * 0.4, 1, 0), 30)
        aleta((s * 1.2, 13.6, -2.0), (s * 0.4, 0.75, -1), (s, 0.4, 0), 3.4, 0.55, 5)
    G.tubo([(0, 14.4, 0), (0, 16.4, 0.7)], [1.35, 1.15], 0x2A98A0, 10, 2)
    # His head: brow, nose, ears like fins, a beard and hair of weed, and a crown of coral.
    G.bloque((0, 17.4, 0.9), (1.3, 1.65, 1.35), puntas=36)
    G.bloque((0, 17.95, 1.95), (1.15, 0.28, 0.45), (0, 1, 0.3), 16)
    G.bloque((0, 17.3, 2.25), (0.26, 0.55, 0.36), (0, 1, 0.4), 12)
    for s in (-1, 1):
        G.bola((s * 0.5, 17.6, 2.12), (0.34, 0.22, 0.24), 0xE9FFF4, None, 6, 4, 0.0)
        aleta((s * 1.2, 17.4, 0.7), (s, 0.45, -0.4), (0, 1, 0), 1.7, 0.7, 4)
    for i in range(15):
        a = (i - 7) / 7
        G.cuelga((a * 1.15, 16.75 - 0.25 * math.cos(a * 2), 2.15 - abs(a) * 0.95), 3.7 - abs(a) * 1.9 + G.az.uniform(-0.3, 0.3), G.az.choice(ALGA), 0x9BE08A, 0.62)
    for i in range(16):
        a = math.pi / 2 + (i + 0.5) / 16 * math.pi
        G.cuelga((math.sin(a) * 1.3, 18.2, 0.8 + math.cos(a) * 1.35), G.az.uniform(3.4, 4.8), G.az.choice(ALGA), 0x7CCB7E, 0.75)
    G.bola((0, 18.1, 0.7), (1.3, 0.95, 1.4), 0x1F6E57, 0x3FA06A, 9, 5)
    G.aro(0, 18.35, 0.85, 1.42, 0.45, 0xF2C14E, 14, 0.5, 0.2)
    for i in range(9):
        a = i / 9 * TAU
        p = V(math.sin(a) * 1.4, 18.7, 0.85 + math.cos(a) * 1.4)
        d = V(math.sin(a) * 0.35, 1, math.cos(a) * 0.35)
        l = 1.7 + 0.8 * (math.cos(a) > 0.3)
        G.tubo([p, p + d * l], [0.2, 0.09], CORAL, 5, 2, 0.7, 0xFFC2A6)
        for s in (-1, 1):
            G.tubo([p + d * l * 0.45, p + d * l * 0.85 + V(math.cos(a), 0, -math.sin(a)) * s * 0.5], [0.13, 0.05], CORAL, 4, 1, 0.7, 0xFFC2A6)
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        h, c, m = V(s * 4.3, 14.2, 0.0), V(s * 6.3, 10.6, 0.3), V(s * 6.6, 8.0, 3.6)
        G.bloque(h, (1.7, 1.6, 1.6), puntas=34)
        G.bloque((h + c) / 2 + V(s * 0.1, 0, 0), (1.15, 2.4, 1.15), c - h, 32)
        G.bloque(c, (0.95, 0.95, 0.95), puntas=20)
        G.bloque((c + m) / 2, (1.1, 2.3, 1.1), m - c, 32)
        G.bloque(m, (1.0, 1.0, 1.05), puntas=24)
        aleta(c + V(0, -0.2, -0.7), (s * 0.3, -0.2, -1), (0, 1, 0), 2.6, 0.65, 5)
        # Gold round his wrists.
        q, d = m + (c - m) * 0.28, uni(c - m)
        G.tubo([q - d * 0.35, q + d * 0.35], [1.02, 1.08], 0xF2C14E, 10, 1, 0.5)
        for i in range(4):
            G.bloque(m + V(s * (0.55 if l == "d" else 0.35), 0.75 - i * 0.48, 0.75), (0.5, 0.25, 0.42), puntas=10)
        if l == "d":
            ORO = 0xF2C14E
            x, z = m[0], m[2] + 0.3
            G.tubo([(x, 0.6, z), (x, 19.0, z)], [0.26, 0.26], ORO, 7, 1, 0.5)
            G.tubo([(x - 1.9, 20.0, z), (x - 1.5, 18.8, z), (x, 18.4, z), (x + 1.5, 18.8, z), (x + 1.9, 20.0, z)], [0.28, 0.32, 0.36, 0.32, 0.28], ORO, 6, 10, 0.5)
            for dx, y in ((-1.9, 22.6), (0, 24.0), (1.9, 22.6)):
                G.tubo([(x + dx, 18.6 if dx == 0 else 19.8, z), (x + dx, y - 1.6, z)], [0.28, 0.24], ORO, 6, 1, 0.5)
                G.cristal((x + dx, y - 1.9, z), (0, 1, 0), 2.1, 0.5, lambda n, p, az: mezcla(0xF2C14E, 0xFFF3B8, az.random()), 4, 0.8)
            G.bola((x, 18.4, z), 0.62, 0x35D6F7, 0xD8FFFF, 8, 5, 0.0)
        else:
            # The conch: whorls that shrink to its point, and its pink mouth.
            o, d = m + V(-0.3, 0.6, 1.0), uni(V(-0.35, 0.75, 0.55))
            E = ejes(d)
            filas, col = [], []
            for i in range(27):
                k = i / 26
                giro = [(k * 5 + j / 12) % 1 for j in range(12)]
                filas.append([o + d * (k * 5.6 - 1.2) + (E[0] * math.cos(j / 12 * TAU) - E[2] * math.sin(j / 12 * TAU)) * (1.75 * math.sin(min(1, k * 5 + 0.25) * math.pi / 2) * (1 - k) ** 0.85 * (0.72 + 0.42 * w) + 0.05) for j, w in enumerate(giro)])
                col.append([mezcla(0xB8683E, 0xFFEBD0, w) for w in giro])
            G.malla(filas, np.array(col), 0.8)
            G.bola(o - d * 1.1 + V(0.5, 0.3, 1.0), (0.95, 1.3, 0.7), 0xFF9FA8, 0xFFD6D0, 8, 5, 0.6)
        # Half of his fluke.
        G.parte = f"pierna-{l}"
        aleta(COLA, (s * 0.9, 0.95, -0.75), (s * 0.4, -0.9, -0.5), 6.0, 0.55, 7)
    return G


def selva():
    """The fog that leads in circles: a puppeteer of leaves, tall and thin under a hat of one great leaf, whose lianas move the puppets
    one takes for the way out."""
    HOJAS = [0x3F7F2C, 0x5B9A35, 0x2F6A2A, 0x86B23E]
    LIANA, LUZ = 0x6E5A2E, 0xD9FF8A

    def piel(n, p, az):
        return mezcla(0xA9824E, 0xD9B679, az.random())

    G = Gigante(13, piel)

    def ramaje(ps, r, n, largo, cae=0.7):
        """A limb: a braid of lianas clad in leaves that lie down along it."""
        P = np.array([V(*p) for p in ps])
        G.tubo(P, [x * 0.55 for x in r], LIANA, 6, None, 1.0, 0x4A3A20)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        for i in range(n):
            k = (i + 0.5) / n
            u = k * L[-1]
            j = min(len(P) - 2, int(np.searchsorted(L, u) - 1))
            j = max(0, j)
            q = P[j] + (P[j + 1] - P[j]) * (u - L[j]) / (L[j + 1] - L[j])
            t = uni(P[j + 1] - P[j])
            E = ejes(t)
            a = i * 2.39996
            o = E[0] * math.cos(a) + E[2] * math.sin(a)
            w = np.interp(k, np.linspace(0, 1, len(r)), r)
            c = G.az.choice(HOJAS)
            G.hoja(q + o * w * 0.6, t * cae + o * 0.75, largo * G.az.uniform(0.8, 1.2), largo * 0.5, mezcla(c, 0x1E4415, 0.45), c, 0.2, o)

    G.parte = "cuerpo"
    ramaje([(0, 8.2, 0), (0, 11.5, -0.5), (0, 15.2, 0.1)], [1.5, 1.35, 2.1], 90, 2.0, -0.5)
    G.tubo([(0, 9.0, 0.1), (0, 14.6, 0.0)], [0.55, 0.9], LUZ, 6, 4, 0.0)
    # His cloak: rows of long leaves from the shoulders to the back of his knees, the lowest ragged and dry.
    for fila in range(6):
        y, r = 15.6 - fila * 2.0, 2.4 + fila * 0.62
        for i in range(15):
            a = math.pi * 0.5 + (i + 0.5 * (fila % 2)) / 14.5 * math.pi
            o = V(math.sin(a), 0, math.cos(a))
            c = mezcla(G.az.choice(HOJAS), 0xB0702E, max(0, fila - 3) * 0.3 * G.az.random())
            G.hoja(V(0, y, 0) + o * r, o * 0.42 + V(0, -1, 0), 3.7, 1.8, mezcla(c, 0x16330F, 0.5), c, 0.1, o)
    # A collar of ferns, his face a mask of bark with two lights, and his hat.
    for i in range(22):
        a = i / 22 * TAU
        o = V(math.sin(a), 0, math.cos(a))
        G.hoja(V(0, 15.7, 0.2) + o * 0.9, o + V(0, 0.3, 0), 2.7, 0.85, 0x2F6A2A, 0xA9CF52, 0.5)
    G.bloque((0, 17.6, 0.8), (1.05, 1.75, 1.0), puntas=30, chato=0.1)
    G.bloque((0, 17.3, 1.75), (0.22, 0.75, 0.42), (0, 1, 0.35), 12)
    for s in (-1, 1):
        G.bola((s * 0.46, 17.85, 1.66), (0.36, 0.26, 0.24), LUZ, 0xF6FFD8, 6, 4, 0.0)
        G.tubo([(s * 0.85, 18.25, 1.45), (s * 0.15, 18.0, 1.85)], [0.16, 0.12], 0x2A1E12, 4, 1)
    G.tubo([(-0.55, 16.75, 1.5), (0, 16.5, 1.75), (0.55, 16.75, 1.5)], [0.05, 0.13, 0.05], LUZ, 4, 6, 0.0)
    for i in range(11):
        a = i / 11 * TAU
        o = V(math.sin(a), 0, math.cos(a))
        G.hoja(V(0, 19.8, 0.3) + o * 0.3, o + V(0, 0.16, 0), 3.5 - 0.5 * math.cos(a), 2.1, 0x2C6B28, 0x8FBE45, 0.3)
    G.tubo([(0, 19.2, 0.6), (0.3, 21.4, 0.1), (-0.5, 23.2, -0.9)], [1.0, 0.55, 0.1], 0x3F7F2C, 7, 6, 1.0, 0x9CCB4A)
    for p, c in (((1.3, 19.9, 1.6), 0xE8478C), ((0.6, 20.1, 2.0), 0xF7B23B), ((1.8, 19.8, 0.8), 0x9A5BD6)):
        G.roseta(V(*p), V(0.3, 1, 0.5), 0.85, [c], 6)

    def muneco(p, clase, giro):
        """A puppet hung from its threads: a person, a bird or a jaguar, of leaves and seeds."""
        p = V(*p)
        d, l = V(math.sin(giro), 0, math.cos(giro)), V(math.cos(giro), 0, -math.sin(giro))
        y = V(0, 1, 0)
        if clase == "persona":
            G.bola(p + y * 2.0, 0.46, 0xC98B4A, 0xF0C27A, 7, 5, 0.6)
            G.bola(p + y * 1.0, (0.42, 0.72, 0.42), 0xC2482E, 0xEE8A4A, 7, 5, 0.6)
            for s in (-1, 1):
                G.tubo([p + y * 1.4 + l * s * 0.3, p + y * (1.2 + 0.5 * (s > 0)) + l * s * 1.1], [0.15, 0.12], 0xE0A050, 4, 1, 0.6)
                G.tubo([p + y * 0.5 + l * s * 0.2, p - y * 0.7 + l * s * 0.35 + d * s * 0.4], [0.17, 0.13], 0xE0A050, 4, 1, 0.6)
        elif clase == "ave":
            G.bola(p + y, (0.55, 0.55, 0.95), 0xD23A2E, 0xFF7A4A, 7, 5, 0.6)
            G.bola(p + y * 1.6 + d * 0.8, 0.4, 0xD23A2E, 0xFF9A5A, 6, 4, 0.6)
            for s in (-1, 1):
                G.hoja(p + y * 1.2, l * s + y * 0.35, 2.2, 1.0, 0x2A6FD0, 0xF7D23B, 0.1)
            G.hoja(p + y * 0.9 - d * 0.8, -d - y * 0.3, 2.0, 0.6, 0x2A6FD0, 0xD23A2E, 0.1)
        else:
            G.bola(p + y * 0.9, (0.6, 0.55, 1.2), 0xC98220, 0xF2B84A, 8, 5, 0.6)
            G.bola(p + y * 1.35 + d * 1.35, 0.5, 0xC98220, 0xF2B84A, 7, 5, 0.6)
            for s in (-1, 1):
                for f in (-0.7, 0.7):
                    G.tubo([p + y * 0.7 + l * s * 0.4 + d * f, p - y * 0.5 + l * s * 0.45 + d * (f + 0.3)], [0.17, 0.12], 0xD9942C, 4, 1, 0.6)
            G.tubo([p + y * 1.0 - d * 1.1, p + y * 2.0 - d * 2.0], [0.13, 0.08], 0xD9942C, 4, 2, 0.6)

    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        h, c, m = V(s * 2.4, 15.0, 0.2), V(s * 5.6, 13.2, 1.0), V(s * 7.4, 14.6, 5.2)
        ramaje([h, c, m], [1.1, 0.8, 0.55], 60, 1.6)
        # A sleeve that hangs from his forearm.
        for i in range(9):
            q = c + (m - c) * (i / 9)
            G.hoja(q, V(s * 0.2, -1, -0.1), 3.4 - i * 0.22, 1.3, 0x2A5E22, G.az.choice(HOJAS), 0.1, V(0, 0, 1))
        # A hand of twigs, and the cross the threads hang from.
        for i in range(5):
            a = (i - 2) * 0.42
            q = m + V(math.sin(a) * 1.3, 0.35 - abs(i - 2) * 0.12, 1.2 + math.cos(a) * 0.6)
            G.tubo([m, q, q + V(math.sin(a) * 0.4, -1.1, 0.5)], [0.3, 0.2, 0.07], 0x4A3A20, 5, 4)
        o = m + V(0, -0.8, 1.4)
        G.tubo([o - V(2.2, 0, 0), o + V(2.2, 0, 0)], 0.2, 0x8A5A2B, 5, 1)
        G.tubo([o - V(0, 0, 1.7), o + V(0, 0, 1.7)], 0.2, 0x8A5A2B, 5, 1)
        for x, z, y, clase in ((s * 2.0, 0, 5.4, "persona"), (-s * 2.0, 0.2, 7.4, "ave" if s > 0 else "persona"), (0, 1.6, 3.2, "jaguar" if s > 0 else "ave")):
            p = o + V(x, 0, z)
            for e in (-0.55, 0.55):
                G.tubo([p + V(e * 0.2, 0, 0), V(p[0] + e, y + 1.6, p[2])], 0.06, 0xE8F0B0, 3, 1, 0.3)
            muneco((p[0], y, p[2]), clase, s * 0.5 + x * 0.2)
        G.parte = f"pierna-{l}"
        k, t = V(s * 1.7, 4.6, 0.8), V(s * 1.9, 0.7, 0)
        ramaje([(s * 1.1, 8.3, 0), k, t], [1.05, 0.75, 0.6], 60, 1.7)
        for i in range(6):
            a = (i - 2.5) * 0.5
            G.hoja(t, V(math.sin(a), 0.12, math.cos(a)), 2.5, 0.9, 0x4A3A20, 0x8FBE45, 0.2)
    return G


def oasis():
    """The earthquake: a colossus of dark cave rock veined with gold, a geode open in its chest, stalagmites of travertine down its back,
    stalactites for a beard, and on its shoulders the glowing mushrooms of the oasis."""
    ORO, TRAV = 0xFFB23A, (0xB9823F, 0xF4D79A)

    def piel(n, p, az):
        t = mezcla(0x4A3852, 0x7A5C6E, az.random())
        # The bed it was laid in, layer by layer, some of them gold.
        k = math.sin(p[1] * 1.9 + p[0] * 0.35 - p[2] * 0.3)
        if k > 0.72:
            t = mezcla(t, 0xD9A24C, 0.75)
        return mezcla(t, 0x3FA79C, max(0, n[1]) ** 2 * 0.55) * az.uniform(0.88, 1.1)

    def travertino(n, p, az):
        return mezcla(*TRAV, 0.35 * az.random() + 0.65 * max(0, n[1])) * az.uniform(0.92, 1.06)

    def amatista(n, p, az):
        return mezcla(0x6A2FC0, 0xD9B0FF, az.random() * 0.6 + 0.4 * max(0, n[1]))

    G = Gigante(17, piel)
    cuerpo(G, ORO, 0xFFE9A8)

    def seta(p, alto, r, c, luz):
        p = V(*p)
        q = p + V(0, alto, 0)
        G.tubo([p, q], [r * 0.26, r * 0.16], 0xE9D8C4, 6, 2)
        G.torno(q[0], q[2], [(r, q[1] - r * 0.12), (r * 0.94, q[1] + r * 0.2), (r * 0.6, q[1] + r * 0.5), (0.02, q[1] + r * 0.62)], c, 11)
        G.torno(q[0], q[2], [(r * 0.16, q[1] - r * 0.02), (r * 0.98, q[1] - r * 0.14)], luz, 11, 0.0)

    G.parte = "cuerpo"
    # The geode: a ring of pale rock and its crystals, pointing out from the light in its chest.
    G.bola((0, 12.6, 2.6), (1.35, 1.7, 0.6), 0xFFE0FF, 0xC88CFF, 10, 6, 0.0)
    for i in range(14):
        a = i / 14 * TAU
        G.bloque((math.sin(a) * 1.75, 12.6 + math.cos(a) * 2.1, 2.95), (0.55, 0.5, 0.55), puntas=10, piel=travertino)
    for i in range(13):
        a, k = i * 2.39996, math.sqrt((i + 0.5) / 13)
        d = (math.sin(a) * k * 0.65, math.cos(a) * k * 0.65, 1)
        G.cristal((math.sin(a) * k * 1.15, 12.6 + math.cos(a) * k * 1.5, 2.75), d, 1.9 - 0.8 * k, 0.3, amatista)
    # Its back, the floor of a cave; its beard, the ceiling.
    for x, y, z, dx, dz, l, r in ((0, 15.2, -2.0, 0, -0.35, 6.6, 1.1), (-1.8, 15.0, -2.0, -0.3, -0.35, 5.0, 0.9), (1.9, 15.0, -1.9, 0.35, -0.3, 5.5, 0.95), (-1.0, 13.0, -2.8, -0.2, -0.8, 3.8, 0.75), (1.1, 12.6, -2.8, 0.25, -0.8, 3.4, 0.7), (0, 10.8, -2.6, 0, -1, 2.6, 0.6)):
        G.cristal((x, y, z), (dx, 1 if y > 14 else 0.6, dz), l, r, travertino, 8, 0.85)
    for i in range(9):
        a = (i - 4) / 4
        G.cristal((a * 1.05, 14.45, 3.65 - abs(a) * 0.55), (a * 0.1, -1, 0.1), 1.25 - abs(a) * 0.5 + G.az.uniform(-0.15, 0.2), 0.22, travertino, 6, 0.8)
    for i in range(10):
        a = i / 10 * TAU
        G.cristal((math.sin(a) * 2.9, 7.3, math.cos(a) * 2.1), (math.sin(a) * 0.1, -1, math.cos(a) * 0.1), G.az.uniform(1.1, 2.1), 0.28, travertino, 6, 0.8)
    seta((-3.0, 15.6, -0.5), 3.0, 1.9, 0x8A4FC0, 0x8FFFF0)
    seta((-4.1, 15.3, 0.7), 1.6, 1.1, 0xE08A34, 0xFFE0A0)
    seta((-1.8, 16.0, 0.0), 1.5, 0.9, 0x38B8B0, 0xB8FFF4)
    for s, l in ((1, "d"), (-1, "i")):
        G.parte = f"brazo-{l}"
        for dx, dz, k in ((0.8, 0, 3.0), (0.45, -0.5, 2.4), (0.4, 0.5, 2.0)):
            G.cristal((s * 5.9, 15.2, 0.2 + dz * 1.5), (s * dx, 1, dz), k, 0.55, amatista)
        for i in range(4):
            G.cristal((s * 7.6, 9.4 - i * 0.9, -0.7 + i * 0.35), (s * 0.35, -1, -0.45), G.az.uniform(1.0, 1.7), 0.25, travertino, 6, 0.8)
        # The cracks of its fists: what it strikes with.
        for i in range(4):
            G.cristal((s * 7.0 + s * (-1.35 + i * 0.9), 3.3, 3.9), (0, -0.5, 1), 0.9, 0.28, amatista, 5, 0.6)
        polvo(G, V(s * 7.25, 7.6, 1.2), 2.5, 3.2, (0xF0D29A, 0xA87A5A))
        G.parte = f"pierna-{l}"
        seta((s * 4.0, 4.4, 1.0), 0.9, 0.75, 0x38B8B0, 0xB8FFF4)
        polvo(G, V(s * 3.1, 1.5, 0.4), 2.9, 1.8, (0xF0D29A, 0xA87A5A))
    return G


GIGANTES = {"gigante-sabana": sabana, "gigante-polo": polo, "gigante-aire": aire, "gigante-agua": agua, "gigante-selva": selva, "gigante-oasis": oasis}
# The joints of those who have others.
SUYOS = {
    "gigante-agua": {"brazo-d": V(4.3, 14.2, 0), "brazo-i": V(-4.3, 14.2, 0), "pierna-d": COLA, "pierna-i": COLA},
    "gigante-selva": {"brazo-d": V(2.4, 15.0, 0.2), "brazo-i": V(-2.4, 15.0, 0.2), "pierna-d": V(1.1, 8.3, 0), "pierna-i": V(-1.1, 8.3, 0)},
}

if __name__ == "__main__":
    for k in sys.argv[1:] or GIGANTES:
        G = GIGANTES[k]()
        n, b, t = G.guarda_partes(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), k, {**GIROS, **SUYOS.get(k, {})})
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.1f} × {t[1]:.1f} × {t[2]:.1f} m", flush=True)
