"""THE CHIMERAS OF THE WAR'S HERDS (docs/design/macrocosmos.md §7.8; macrocosmos/data/quimeras.ts): one per sanctuary, a mix of its
animals; their looks, our proposal. Made for the war's high camera, about 5 m long.

    pip install bpy scikit-image
    python3 tools/blender/quimeras.py [quimera-sabana …]

writes public/modelos/guerra/<id>.glb.gz: four meshes, `quieto`, `paso1`, `paso2` and `hechizo` (the poses of the war's people), the same
body bent on its bones. The skin is one: balls and cones blended into each other (`Cuerpo.cadena`), skinned by marching cubes and
lightened; what grows on it (horns, feathers, manes, moss) is laid on with the pieces of rts_piezas. Metres, y up, the front towards +z.
"""
import gzip
import json
import math
import os
import struct
import sys

import bpy
import numpy as np
from skimage.measure import marching_cubes

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni  # noqa: E402

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
POSES = ("quieto", "paso1", "paso2", "hechizo")
VOXEL = 0.04


def giro(x=0.0, y=0.0, z=0.0):
    """A turn: about x (its nose down), then y, then z, in radians."""
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Cuerpo(Malla):
    def __init__(self, semilla=1):
        super().__init__(semilla)
        self.huesos = {"raiz": (None, V(0, 0, 0))}
        self.conos = []
        self.tramos = []
        self.piezas = []
        self.fijo = None

    def hueso(self, nombre, padre, pivote):
        self.huesos[nombre] = (padre, V(*pivote))

    def cadena(self, hueso, puntos, radios, c, zona="", n=None, chato=1.0):
        """A stretch of flesh along a curve. `hueso`: one bone, or one per stretch between two of its points; `chato`: how wide it is for its height."""
        P = curva(puntos, n or max(1, (len(puntos) - 1) * 3))
        t = np.linspace(0, 1, len(P))
        R = np.interp(t, np.linspace(0, 1, len(radios)), radios)
        hs = [hueso] if isinstance(hueso, str) else hueso
        for i in range(len(P) - 1):
            h = hs[min(len(hs) - 1, int((i + 0.5) / (len(P) - 1) * len(hs)))]
            self.conos.append((h, P[i], P[i + 1], R[i], R[i + 1], lin(c), zona, chato))
        self.tramos.append(len(P) - 1)

    def pon(self, v, f, c, sombra=1.0):
        antes = self.n
        super().pon(v, f, c, sombra)
        self.piezas.append((antes, self.n, self.fijo))

    @staticmethod
    def dist(cono, p):
        _, a, b, ra, rb, _, _, chato = cono
        e = V(1 / chato, 1, 1)
        q, a, b = p * e, a * e, b * e
        d = b - a
        t = np.clip((q - a) @ d / max(1e-9, d @ d), 0, 1)
        return np.linalg.norm(q - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)

    def pesos(self, p, ancho=0.05):
        """How much each bone moves each point: that of the flesh nearest to it."""
        hs = list(self.huesos)
        W = np.zeros((len(p), len(hs)))
        for k in self.conos:
            i = hs.index(k[0])
            W[:, i] = np.maximum(W[:, i], np.exp(-np.maximum(self.dist(k, p), -0.05) / ancho))
        return W / np.maximum(W.sum(1, keepdims=True), 1e-12)

    def zonas(self, p, ancho=0.05):
        """Its colour before any pattern, and how much of each point belongs to each zone."""
        nombres = sorted({k[6] for k in self.conos})
        C, S, Z = np.zeros((len(p), 3)), np.zeros(len(p)), {n: np.zeros(len(p)) for n in nombres}
        for k in self.conos:
            w = np.exp(-np.maximum(self.dist(k, p), -0.06) / ancho)
            C += w[:, None] * k[5]
            S += w
            Z[k[6]] += w
        S = np.maximum(S, 1e-12)
        return C / S[:, None], {n: z / S for n, z in Z.items()}

    def piel(self, pinta, caras=8000, funde=0.05):
        """The skin over all the flesh laid so far; `pinta(p, n, c, z)`: its pattern, over its positions, normals, colours and zones."""
        lo = np.min([np.minimum(k[1], k[2]) - max(k[3], k[4]) * max(1, k[7]) for k in self.conos], 0) - 0.2
        hi = np.max([np.maximum(k[1], k[2]) + max(k[3], k[4]) * max(1, k[7]) for k in self.conos], 0) + 0.2
        ejes = [np.arange(a, b, VOXEL) for a, b in zip(lo, hi)]
        S = np.zeros([len(e) for e in ejes], np.float32)
        de = 0
        for n in self.tramos:
            # Within a chain, whichever stretch is nearest; between chains, blended (blending every stretch would swell them).
            ks = self.conos[de : de + n]
            de += n
            m = 0.25
            r = [slice(*np.searchsorted(e, (min(min(k[1][i], k[2][i]) - max(k[3], k[4]) * max(1, k[7]) for k in ks) - m, max(max(k[1][i], k[2][i]) + max(k[3], k[4]) * max(1, k[7]) for k in ks) + m))) for i, e in enumerate(ejes)]
            p = np.stack(np.meshgrid(*[e[q] for e, q in zip(ejes, r)], indexing="ij"), -1)
            S[tuple(r)] += np.exp(-np.min([self.dist(k, p) for k in ks], 0) / funde).astype(np.float32)
        D = -funde * np.log(np.maximum(S, 1e-8))
        v, f, _, _ = marching_cubes(D, 0.0, spacing=(VOXEL,) * 3)
        v = v + lo
        me = bpy.data.meshes.new("piel")
        me.from_pydata(v.tolist(), [], f.tolist())
        ob = bpy.data.objects.new("piel", me)
        bpy.context.collection.objects.link(ob)
        m = ob.modifiers.new("menos", "DECIMATE")
        m.ratio = min(1, caras / len(f))
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        ev.calc_loop_triangles()
        v = np.array([w.co[:] for w in ev.vertices])
        f = np.array([t.vertices[:] for t in ev.loop_triangles])
        bpy.data.objects.remove(ob)
        # Facing out.
        cruz = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        if np.einsum("ij,ij->i", v[f[:, 0]], cruz).sum() < 0:
            f, cruz = f[:, ::-1], -cruz
        n = np.zeros_like(v)
        for j in range(3):
            np.add.at(n, f[:, j], cruz)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        c, z = self.zonas(v)
        c = np.clip(pinta(v, n, c, z), 0, 1)
        antes = self.n
        Malla.pon(self, v, f, c)
        self.piezas.append((antes, self.n, "piel"))

    def guarda(self, ruta, poses):
        v, f, c = self.cocida(rayos=28, lejos=0.2, fuerza=0.6)
        hs = list(self.huesos)
        W = np.zeros((len(v), len(hs)))
        for a, b, que in self.piezas:
            if que == "piel":
                W[a:b] = self.pesos(v[a:b])
            elif que:
                W[a:b, hs.index(que)] = 1
            else:  # What grows goes whole with the flesh it grows from: its first corner.
                W[a:b] = self.pesos(v[a : a + 1])
        trozos, vistas, acc, mallas, nodos, o = [], [], [], [], [], 0

        def vista(datos, uso):
            nonlocal o
            vistas.append({"buffer": 0, "byteOffset": o, "byteLength": len(datos), "target": uso})
            datos += b"\0" * (-len(datos) % 4)
            trozos.append(datos)
            o += len(datos)
            return len(vistas) - 1

        # The same corners in every pose: one set of triangles and of colours for the four.
        clave = np.concatenate([np.round(v, 3), np.round(c * 255), np.round(W, 2)], 1)
        _, uno, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True)
        g = inv.reshape(-1)[f]
        g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
        # In the order the triangles meet them: neighbours lie together, and it packs smaller.
        _, prim = np.unique(g.reshape(-1), return_index=True)
        orden = g.reshape(-1)[np.sort(prim)]
        nuevo = np.zeros(len(uno), int)
        nuevo[orden] = np.arange(len(orden))
        g, uno = nuevo[g], uno[orden]
        v, c, W = v[uno], c[uno], W[uno]
        acc.append({"bufferView": vista(g.reshape(-1).astype("<u2").tobytes(), 34963), "componentType": 5123, "count": g.size, "type": "SCALAR"})
        col = np.concatenate([np.round(c * 255).astype("u1"), np.full((len(c), 1), 255, "u1")], 1)
        acc.append({"bufferView": vista(col.tobytes(), 34962), "componentType": 5121, "normalized": True, "count": len(c), "type": "VEC4"})
        for pose in POSES:
            giros = poses.get(pose, {})
            M = {}
            for h, (padre, piv) in self.huesos.items():
                A = np.eye(4)
                R = giro(*giros.get(h, (0, 0, 0))[:3])
                A[:3, :3] = R
                A[:3, 3] = piv - R @ piv + (V(*giros[h][3:]) if len(giros.get(h, ())) > 3 else 0)
                M[h] = (M[padre] if padre else np.eye(4)) @ A
            q = np.zeros_like(v)
            for i, h in enumerate(hs):
                q += W[:, i : i + 1] * (v @ M[h][:3, :3].T + M[h][:3, 3])
            pos = np.round(q, 3).astype("<f4")
            acc.append({"bufferView": vista(pos.tobytes(), 34962), "componentType": 5126, "count": len(pos), "type": "VEC3", "min": [float(x) for x in pos.min(0)], "max": [float(x) for x in pos.max(0)]})
            mallas.append({"name": pose, "primitives": [{"attributes": {"POSITION": len(acc) - 1, "COLOR_0": 1}, "indices": 0}]})
            nodos.append({"mesh": len(mallas) - 1, "name": pose})
        doc = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodos)))}], "nodes": nodos, "meshes": mallas, "accessors": acc, "bufferViews": vistas, "buffers": [{"byteLength": o}]}
        js = json.dumps(doc, separators=(",", ":")).encode()
        js += b" " * (-len(js) % 4)
        b = b"".join(trozos)
        glb = struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(b)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(b), 0x004E4942) + b
        datos = gzip.compress(glb, 9, mtime=0)
        with open(ruta, "wb") as h:
            h.write(datos)
        return len(g), len(datos), v.max(0) - v.min(0)

    # ── What several of them have ─────────────────────────────────────────────────────────────────────────────────
    def pata(self, hueso, puntos, radios, c, zona="", c2=None):
        """A leg in two bones, from the hip (its first point) with the knee at its third; `c2`: the colour of its lower half."""
        self.hueso(hueso, "raiz", puntos[0])
        self.hueso(hueso + "2", hueso, puntos[2])
        self.cadena(hueso, puntos[:3], radios[:3], c, zona)
        self.cadena(hueso + "2", puntos[2:], radios[2:], c if c2 is None else c2, zona)

    def garras(self, p, d, n, abre, largo, r, c, dedo=None, hueso=None):
        """Toes that fan out from a foot, each with its claw (`dedo`: the toes' own colour and length)."""
        self.fijo = hueso
        for i in range(n):
            a = (i - (n - 1) / 2) * abre + math.atan2(d[0], d[2])
            o = V(math.sin(a), 0, math.cos(a))
            q = V(*p) + o * r
            if dedo:
                k, l = dedo
                self.tubo([V(*p) + V(0, r * 0.5, 0), q + o * l * 0.5 + V(0, r * 0.45, 0), q + o * l], [r * 0.55, r * 0.42, r * 0.3], k, 5, 2)
                q = q + o * l
            self.tubo([q + V(0, r * 0.18, 0), q + o * largo * 0.6 + V(0, r * 0.15, 0), q + o * largo - V(0, r * 0.12, 0)], [r * 0.24, r * 0.17, 0.004], c, 4, 2)
        self.fijo = None

    def ojos(self, x, y, z, r, iris, hueso="cabeza"):
        self.fijo = hueso
        for s in (-1, 1):
            self.bola((s * x, y, z), r, iris, None, 7, 5, 0.2)
            self.bola((s * (x + r * 0.55), y + r * 0.1, z + r * 0.35), r * 0.62, 0x0A0806, None, 6, 4, 0.0)
            self.bola((s * (x + r * 1.0), y + r * 0.42, z + r * 0.6), r * 0.2, 0xFFFFFF, None, 4, 3, 0.0)
        self.fijo = None

    def pluma(self, p, d, largo, ancho, c, c2, arriba, cae=0.25, tramos=3):
        """A long feather: a blade along a drooping quill, lighter or darker towards its tip."""
        d, arriba = uni(np.asarray(d, float)), uni(np.asarray(arriba, float))
        l = uni(np.cross(d, arriba))
        filas, col = [], []
        for i in range(tramos + 1):
            k = i / tramos
            w = ancho * (0.35 + 0.65 * math.sin(min(1, k * 1.5) * math.pi / 2)) * (1 - k**4 * 0.85) / 2
            q = V(*p) + d * largo * k - arriba * largo * cae * k * k
            filas.append([q - l * w - arriba * w * 0.25, q, q + l * w - arriba * w * 0.25])
            t = mezcla(c, c2, k * k)
            col.append([t * 0.88, t * 1.08, t * 0.88])
        self.malla(filas, np.clip(np.array(col), 0, 1), 1.0, False)


def celdas(p, tam, semilla):
    """For each point, how far it is from the nearest of scattered seeds, and how much nearer than the second one (0: on the line between two)."""
    from scipy.spatial import cKDTree

    az = np.random.default_rng(semilla)
    lo, hi = p.min(0) - tam, p.max(0) + tam
    g = np.stack(np.meshgrid(*[np.arange(a, b, tam) for a, b in zip(lo, hi)], indexing="ij"), -1).reshape(-1, 3)
    d, i = cKDTree(g + az.uniform(-0.38, 0.38, g.shape) * tam).query(p, 2)
    return d[:, 0], d[:, 1] - d[:, 0], i[:, 0]


def tinta(c, color, k):
    return c * (1 - np.asarray(k)[:, None]) + lin(color) * np.asarray(k)[:, None]


# The two steps of a trot (one foreleg with the other side's hind leg) and the blow, for who goes on four legs.
def andares(paso=0.42, dobla=0.5, cola=0.18, golpe=None, dobla_tras=None):
    dt = dobla if dobla_tras is None else dobla_tras

    def lado(s):
        return {
            "di": (-s * paso, 0, 0), "di2": (dobla * max(0, s), 0, 0), "td": (-s * paso, 0, 0), "td2": (dt * max(0, s), 0, 0),
            "dd": (s * paso, 0, 0), "dd2": (dobla * max(0, -s), 0, 0), "ti": (s * paso, 0, 0), "ti2": (dt * max(0, -s), 0, 0),
            "cuello": (0.05 * s, 0.05 * s, 0), "cola": (0, cola * s, 0), "cola2": (0, cola * s, 0), "cola3": (0, -cola * s, 0),
            "ala-i": (0, 0, 0.12 * s), "ala-d": (0, 0, -0.12 * s),
        }

    return {"paso1": lado(1), "paso2": lado(-1), "hechizo": golpe or {}}


# On its hind legs, its forelegs up and its wings open.
def alzada(k=0.42, z=-0.5, y=1.0, ala=0.55, cuello=0.35):
    return {
        "tronco": (-k, 0, 0), "di": (-0.75, 0, 0), "di2": (0.75, 0, 0), "dd": (-0.35, 0, 0), "dd2": (0.95, 0, 0),
        "cuello": (cuello, 0, 0), "cabeza": (0.12, 0, 0), "cola": (0.3, 0, 0), "ala-i": (0, 0, ala), "ala-d": (0, 0, -ala),
    }


def sabana():
    """A lion on a giraffe's neck, with an elephant's tusks, a zebra's haunches and an ostrich's plumes."""
    ORO, CREMA, MELENA = 0xD49A48, 0xF1DDB0, 0x6B3515
    G = Cuerpo(3)
    G.hueso("tronco", "raiz", (0, 1.1, -0.62))
    G.hueso("cuello", "tronco", (0, 1.6, 0.85))
    G.hueso("cabeza", "cuello", (0, 2.72, 1.52))
    G.hueso("cola", "raiz", (0, 1.4, -0.9))
    G.hueso("cola2", "cola", (0, 1.25, -1.55))
    G.cadena("tronco", [(0, 1.42, 0.72), (0, 1.32, 0.15), (0, 1.36, -0.35)], [0.42, 0.37, 0.35], ORO, "torso", chato=0.86)
    G.cadena("raiz", [(0, 1.36, -0.35), (0, 1.38, -0.75)], [0.35, 0.36], ORO, "anca", chato=0.9)
    G.cadena("cuello", [(0, 1.55, 0.82), (0, 1.95, 1.14), (0, 2.4, 1.38), (0, 2.75, 1.52)], [0.33, 0.24, 0.19, 0.18], ORO, "cuello", 8)
    G.cadena("cabeza", [(0, 2.85, 1.56), (0, 2.84, 1.76)], [0.22, 0.2], ORO, "cabeza")
    G.cadena("cabeza", [(0, 2.77, 1.86), (0, 2.71, 2.06)], [0.135, 0.12], CREMA, "morro", chato=1.15)
    G.cadena("cabeza", [(0, 2.62, 1.76), (0, 2.6, 1.98)], [0.09, 0.07], CREMA, "morro")
    G.cadena(["cola", "cola2"], [(0, 1.5, -1.0), (0, 1.35, -1.5), (0, 1.5, -2.0), (0, 1.95, -2.2)], [0.09, 0.06, 0.05, 0.05], ORO, "cola", 9)
    for s, l in ((1, "d"), (-1, "i")):
        G.pata("d" + l, [(s * 0.24, 1.2, 0.72), (s * 0.28, 0.9, 0.68), (s * 0.28, 0.62, 0.66), (s * 0.28, 0.32, 0.72), (s * 0.28, 0.1, 0.78)], [0.25, 0.18, 0.14, 0.12, 0.13], ORO, "pata")
        G.cadena("d" + l + "2", [(s * 0.28, 0.1, 0.78), (s * 0.28, 0.08, 0.92)], [0.13, 0.12], ORO, "pata", chato=1.25)
        G.pata("t" + l, [(s * 0.22, 1.28, -0.7), (s * 0.27, 0.95, -0.6), (s * 0.27, 0.72, -0.68), (s * 0.26, 0.42, -0.86), (s * 0.26, 0.14, -0.8)], [0.27, 0.2, 0.14, 0.085, 0.085], 0xF4EFE4, "anca")
        # Ears of a lion.
        G.cadena("cabeza", [(s * 0.17, 3.02, 1.56), (s * 0.23, 3.1, 1.55)], [0.08, 0.06], ORO, "cabeza")
    # (A giraffe's legs and trunk belong to the root, but for the forelegs, which rise with the trunk.)
    for l in "di":
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.27, 5)
        # The neck's patches, with pale lines between them.
        k = z["cuello"] + z["torso"] * suave(0.25, 0.7, p[:, 2]) * suave(1.0, 1.5, p[:, 1])
        c = tinta(c, CREMA, k * 0.9)
        c = tinta(c, 0x9A5A22, np.clip(k * 1.3, 0, 1) * suave(0.035, 0.07, borde))
        # The haunches' stripes: upright on the flank, across on the leg.
        a = z["anca"] + z["torso"] * suave(0.0, -0.3, p[:, 2])
        a = np.clip(a * 1.25, 0, 1)
        y = p[:, 1]
        fase = np.where(y > 0.85, p[:, 2] * 1.0 + (y - 0.85) * 0.55, -(y - 0.85) * 1.25 + p[:, 2] * 0.55)
        raya = suave(-0.05, 0.3, np.sin(fase * 25 + 2.2 * np.sin(y * 5)))
        c = tinta(c, 0xF4EFE4, a)
        c = tinta(c, 0x17130F, a * raya)
        c = tinta(c, 0x17130F, a * suave(0.2, 0.1, y))
        # A pale belly, and a dark nose.
        c = tinta(c, CREMA, suave(-0.35, -0.85, n[:, 1]) * (z["torso"] + z["pata"]) * 0.8)
        c = tinta(c, 0x3A1E16, suave(2.12, 2.17, p[:, 2]) * suave(2.7, 2.75, y))
        return c

    G.piel(pinta, 9500)
    G.ojos(0.155, 2.92, 1.83, 0.04, 0xF2B632)
    # The mane: rows of locks round the face and down the nape, darker outwards.
    for fila, (y, z, r, l, n) in enumerate(((2.84, 1.62, 0.21, 0.4, 20), (2.76, 1.5, 0.21, 0.52, 22), (2.58, 1.44, 0.19, 0.55, 20), (2.36, 1.35, 0.19, 0.5, 16))):
        for i in range(n):
            a = (i + 0.5 * (fila % 2)) / n * TAU
            o = V(math.sin(a), math.cos(a) * 0.9, -math.cos(a) * 0.35)
            c = mezcla([0xC07A2C, 0x9A5420, MELENA, 0x4A2410][fila], MELENA, G.az.random() * 0.4)
            G.fijo = "cabeza" if fila < 2 else "cuello"
            G.hoja(V(0, y, z) + o * r * 0.7, o + V(0, -0.35, -0.5 + 0.1 * fila), l * G.az.uniform(0.85, 1.15), 0.17, mezcla(c, 0xE0A050, 0.35), c, 0.3, uni(V(0, 0, 1) + o * 0.4))
    G.fijo = None
    for i in range(16):
        k = i / 15
        q = curva([(0, 2.6, 1.33), (0, 2.1, 1.02), (0, 1.75, 0.62), (0, 1.7, 0.3)], 15)[i]
        for s in (-1, 1):
            G.hoja(q, V(s * 0.45, 0.75, -0.7), 0.34 * (1 - 0.45 * k), 0.16, MELENA, 0x9A5420, 0.35, V(0, 0.4, 1))
    G.fijo = "cabeza"
    for s in (-1, 1):
        # The tusks and the ossicones.
        G.tubo([(s * 0.1, 2.68, 1.93), (s * 0.19, 2.5, 2.12), (s * 0.23, 2.47, 2.38), (s * 0.19, 2.6, 2.58)], [0.045, 0.045, 0.034, 0.006], 0xE8D9B4, 7, 8, 0.6, 0xFFFBEF)
        G.tubo([(s * 0.08, 3.0, 1.62), (s * 0.11, 3.24, 1.56)], [0.045, 0.034], 0xB9782F, 6, 1)
        G.bola((s * 0.112, 3.27, 1.555), 0.055, 0x2A160C, None, 6, 4)
    G.fijo = None
    # Wings of plumes: black ones, and white ones at the ends, as an ostrich's.
    for s, l in ((1, "d"), (-1, "i")):
        G.hueso(f"ala-{l}", "tronco", (s * 0.3, 1.62, 0.5))
        G.fijo = f"ala-{l}"
        for fila, (n, largo, ancho) in enumerate(((9, 1.25, 0.27), (8, 0.85, 0.25), (6, 0.5, 0.2))):
            for i in range(n):
                k = i / (n - 1)
                d = V(s * (0.62 + 0.3 * k), 0.95 - 1.0 * k, -0.45 - 0.75 * k)
                c = [0xFFFDF6, 0x2A2420, 0x5A4636][fila]
                G.pluma(V(s * (0.3 + 0.03 * fila), 1.68 - 0.12 * k + 0.02 * fila, 0.55 - 0.42 * k), d, largo * (1 - 0.25 * abs(k - 0.35)), ancho, [0x3A322C, 0x15110E, 0x3A2C22][fila], c, V(s * 0.75, 0.55, 0.25), 0.28)
    G.fijo = "cola2"
    for i in range(16):
        a = i * 2.39996
        r = 0.25 + 0.5 * (i % 3) / 2
        G.pluma((0, 1.92, -2.2), V(math.sin(a) * r, 0.95 - 0.35 * r, math.cos(a) * r - 0.35), 0.75, 0.2, 0x2A2420 if i % 4 == 0 else 0xD8CDBB, 0xFFFDF6, uni(V(math.sin(a), 0.4, math.cos(a))), 0.45)
    for s, l in ((1, "d"), (-1, "i")):
        G.garras((s * 0.28, 0.05, 0.92), V(0, 0, 1), 4, 0.36, 0.09, 0.13, 0x2A1E14, None, f"d{l}2")
        G.fijo = f"t{l}2"
        G.torno(s * 0.26, -0.79, [(0.09, 0.15, 0x2A241E), (0.125, 0.0, 0x15110E)], 0x15110E, 9, ovalo=1.15)
        G.fijo = None
    return G, andares(golpe=alzada())


def polo():
    """A white bear with a reindeer's antlers, a walrus' tusks and whiskers, an arctic fox's ears and tail and a ringed seal's back."""
    NIEVE, HIELO, GRIS = 0xF3F1E8, 0xCFDDE6, 0x59646E
    G = Cuerpo(5)
    G.hueso("tronco", "raiz", (0, 1.0, -0.75))
    G.hueso("cuello", "tronco", (0, 1.6, 0.95))
    G.hueso("cabeza", "cuello", (0, 1.88, 1.6))
    G.hueso("cola", "raiz", (0, 1.45, -1.05))
    G.hueso("cola2", "cola", (0, 1.65, -1.75))
    G.cadena("tronco", [(0, 1.42, 0.78), (0, 1.3, 0.1), (0, 1.32, -0.35)], [0.53, 0.52, 0.5], NIEVE, "torso", chato=0.92)
    G.cadena("raiz", [(0, 1.32, -0.35), (0, 1.34, -0.8)], [0.5, 0.47], NIEVE, "anca", chato=0.95)
    G.cadena("cuello", [(0, 1.58, 0.92), (0, 1.8, 1.3), (0, 1.92, 1.6)], [0.42, 0.32, 0.27], NIEVE, "cuello")
    G.cadena("cabeza", [(0, 1.95, 1.62), (0, 1.94, 1.84)], [0.27, 0.23], NIEVE, "cabeza", chato=1.05)
    G.cadena("cabeza", [(0, 1.85, 1.98), (0, 1.8, 2.22)], [0.17, 0.135], NIEVE, "morro", chato=1.15)
    G.cadena(["cola", "cola2"], [(0, 1.45, -1.1), (0, 1.52, -1.5), (0, 1.78, -2.0), (0, 2.25, -2.35), (0, 2.75, -2.3)], [0.16, 0.27, 0.36, 0.33, 0.05], NIEVE, "cola", 12)
    for s, l in ((1, "d"), (-1, "i")):
        G.pata("d" + l, [(s * 0.32, 1.2, 0.82), (s * 0.4, 0.9, 0.8), (s * 0.4, 0.62, 0.76), (s * 0.4, 0.34, 0.8), (s * 0.4, 0.13, 0.84)], [0.33, 0.27, 0.22, 0.19, 0.18], NIEVE, "pata")
        G.cadena("d" + l + "2", [(s * 0.4, 0.1, 0.86), (s * 0.44, 0.07, 1.12)], [0.17, 0.12], NIEVE, "aleta", chato=1.7)
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])
        G.pata("t" + l, [(s * 0.28, 1.2, -0.75), (s * 0.38, 0.88, -0.62), (s * 0.38, 0.62, -0.66), (s * 0.38, 0.34, -0.78), (s * 0.38, 0.13, -0.74)], [0.36, 0.29, 0.21, 0.17, 0.17], NIEVE, "pata")
        G.cadena("t" + l + "2", [(s * 0.38, 0.1, -0.72), (s * 0.42, 0.07, -0.44)], [0.16, 0.12], NIEVE, "aleta", chato=1.7)
        G.cadena("cabeza", [(s * 0.17, 2.12, 1.6), (s * 0.23, 2.33, 1.57), (s * 0.24, 2.42, 1.56)], [0.1, 0.065, 0.02], NIEVE, "cabeza")

    def pinta(p, n, c, z):
        # Its hide: warm above, with the blue of the ice below.
        c = tinta(c, HIELO, suave(0.1, -0.8, n[:, 1]) * 0.75)
        # A saddle of a ringed seal's: pale rings on slate.
        fila = np.round(p[:, 2] / 0.3)
        x = (p[:, 0] + 0.19 * (fila % 2)) / 0.38
        d = np.hypot((x - np.round(x)) * 0.38, p[:, 2] - fila * 0.3)
        lomo = suave(0.05, 0.55, n[:, 1] + 0.12 * np.sin(p[:, 2] * 9)) * (z["torso"] + z["anca"]) * suave(0.95, 0.55, p[:, 2])
        lomo = np.clip(lomo * 1.4, 0, 1)
        c = tinta(c, GRIS, lomo)
        c = tinta(c, 0xE8EEF0, lomo * suave(0.045, 0.025, np.abs(d - 0.105)))
        c = tinta(c, 0x3E4852, z["aleta"] * suave(0.0, 0.4, n[:, 1]) * 0.8)
        # The tip of the tail, dusky as in summer, and the nose.
        c = tinta(c, 0x8FA3B4, z["cola"] * suave(2.1, 2.7, p[:, 1]) * 0.85)
        c = tinta(c, 0x15161A, suave(2.29, 2.33, p[:, 2]) * suave(1.8, 1.85, p[:, 1]))
        return c

    G.piel(pinta, 10500)
    G.ojos(0.2, 2.02, 1.93, 0.034, 0x2C6E9E)
    G.fijo = "cabeza"
    HUESO, PUNTA = 0x8A6A4A, 0xE9DDC4
    for s in (-1, 1):
        # Antlers: the beam goes back, out and forward again; its tines on the way, and the shovel over the brow.
        P = [(s * 0.12, 2.14, 1.66), (s * 0.34, 2.5, 1.42), (s * 0.62, 2.95, 1.25), (s * 0.72, 3.4, 1.42), (s * 0.58, 3.72, 1.78)]
        G.tubo(P, [0.062, 0.055, 0.048, 0.036, 0.008], HUESO, 7, 14, 0.7, PUNTA)
        Q = curva(P, 20)
        for k, d, l in ((2, (s * 0.1, 0.35, 0.95), 0.6), (9, (s * 0.55, 0.65, -0.45), 0.42), (13, (s * 0.35, 0.95, -0.25), 0.5), (16, (s * 0.45, 0.95, 0.15), 0.42), (18, (-s * 0.3, 0.9, 0.35), 0.3)):
            d = uni(V(*d))
            G.tubo([Q[k], Q[k] + d * l * 0.55, Q[k] + d * l + V(0, l * 0.18, 0)], [0.042, 0.032, 0.006], HUESO, 5, 4, 0.7, PUNTA)
            if k == 2:
                for e in (0.55, 0.85):
                    G.tubo([Q[k] + d * l * e, Q[k] + d * l * e + V(0, 0.2, 0.05)], [0.028, 0.005], HUESO, 4, 2, 0.7, PUNTA)
        G.tubo([(s * 0.1, 1.76, 2.14), (s * 0.14, 1.52, 2.2), (s * 0.15, 1.24, 2.14), (s * 0.13, 1.06, 2.05)], [0.052, 0.05, 0.036, 0.006], 0xE6D6B0, 7, 7, 0.5, 0xFFFBEF)
        for i in range(9):
            q = V(s * (0.09 + 0.025 * (i % 3)), 1.78 + 0.035 * (i // 3), 2.27 - 0.02 * (i % 3))
            G.tubo([q, q + V(s * 0.14, -0.05, 0.05), q + V(s * 0.24, -0.15, 0.02)], [0.011, 0.009, 0.004], 0xF7EBCB, 3, 2, 0.2)
    G.fijo = None
    # Its coat: tufts of long hair on the ruff, the elbows and all over the fox's tail.
    for fila in range(4):
        for i in range(13):
            a = (i + 0.5 * (fila % 2)) / 13 * TAU
            o = V(math.sin(a), math.cos(a), 0)
            q = V(0, 1.86 - 0.09 * fila, 1.42 - 0.17 * fila)
            G.hoja(q + o * (0.27 + 0.04 * fila), o * 0.45 + V(0, -0.25, -0.9), 0.36, 0.2, NIEVE, mezcla(NIEVE, HIELO, 0.3 + 0.5 * (math.cos(a) < 0)), 0.1, o)
    C = curva([(0, 1.5, -1.35), (0, 1.62, -1.7), (0, 1.85, -2.03), (0, 2.25, -2.32), (0, 2.6, -2.33)], 9)
    for fila, q in enumerate(C):
        t = uni(np.gradient(C, axis=0)[fila])
        e, w = V(1, 0, 0), np.cross(V(1, 0, 0), t)
        r = [0.23, 0.29, 0.33, 0.35, 0.36, 0.35, 0.32, 0.27, 0.2, 0.12][fila]
        for i in range(12):
            a = (i + 0.5 * (fila % 2)) / 12 * TAU
            o = e * math.cos(a) + w * math.sin(a)
            G.hoja(q + o * r * 0.88, t + o * 0.42, 0.4, 0.22, NIEVE, mezcla(HIELO, 0x8FA3B4, max(0, fila - 4) / 6), 0.05, o)
    for s, l in ((1, "d"), (-1, "i")):
        G.garras((s * 0.43, 0.05, 1.08), V(s * 0.12, 0, 1), 5, 0.3, 0.13, 0.17, 0x23262B, None, f"d{l}2")
        G.garras((s * 0.41, 0.05, -0.48), V(s * 0.12, 0, 1), 5, 0.3, 0.1, 0.16, 0x23262B, None, f"t{l}2")
    return G, andares(0.36, 0.45, golpe=alzada(0.4, cuello=0.2))


def karakorum():
    """A snow leopard with a vulture's wings and ruff, an ibex's horns, a markhor's beard and hind legs and a bar-headed goose's bars."""
    HUMO, CLARO, ROSA = 0xC9C3B6, 0xF5F2EA, 0x2E2B2C
    G = Cuerpo(7)
    G.hueso("tronco", "raiz", (0, 1.05, -0.65))
    G.hueso("cuello", "tronco", (0, 1.55, 0.8))
    G.hueso("cabeza", "cuello", (0, 1.98, 1.3))
    G.hueso("cola", "raiz", (0, 1.4, -0.9))
    G.hueso("cola2", "cola", (0, 1.05, -1.6))
    G.hueso("cola3", "cola2", (0, 1.05, -2.3))
    G.cadena("tronco", [(0, 1.38, 0.72), (0, 1.28, 0.1), (0, 1.33, -0.35)], [0.38, 0.33, 0.33], HUMO, "torso", chato=0.88)
    G.cadena("raiz", [(0, 1.33, -0.35), (0, 1.35, -0.75)], [0.33, 0.33], HUMO, "torso", chato=0.9)
    G.cadena("cuello", [(0, 1.5, 0.82), (0, 1.8, 1.1), (0, 2.02, 1.3)], [0.31, 0.24, 0.2], HUMO, "cuello")
    G.cadena("cabeza", [(0, 2.08, 1.32), (0, 2.08, 1.5)], [0.22, 0.2], HUMO, "cabeza", chato=1.05)
    G.cadena("cabeza", [(0, 2.0, 1.6), (0, 1.96, 1.76)], [0.135, 0.115], CLARO, "morro", chato=1.15)
    G.cadena(["cola", "cola2", "cola3"], [(0, 1.42, -0.95), (0, 1.1, -1.35), (0, 0.95, -1.85), (0, 1.1, -2.4), (0, 1.55, -2.75), (0, 1.95, -2.65)], [0.13, 0.125, 0.13, 0.14, 0.145, 0.09], HUMO, "cola", 15)
    for s, l in ((1, "d"), (-1, "i")):
        G.pata("d" + l, [(s * 0.22, 1.18, 0.72), (s * 0.26, 0.88, 0.68), (s * 0.26, 0.6, 0.64), (s * 0.26, 0.3, 0.72), (s * 0.26, 0.1, 0.77)], [0.23, 0.17, 0.13, 0.115, 0.12], HUMO, "pata")
        G.cadena("d" + l + "2", [(s * 0.26, 0.09, 0.78), (s * 0.27, 0.075, 0.95)], [0.125, 0.115], HUMO, "pata", chato=1.3)
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])
        G.pata("t" + l, [(s * 0.2, 1.26, -0.72), (s * 0.27, 0.94, -0.58), (s * 0.27, 0.72, -0.66), (s * 0.26, 0.42, -0.88), (s * 0.26, 0.13, -0.8)], [0.27, 0.2, 0.13, 0.075, 0.075], 0xA98A66, "cabra")
        G.cadena("cabeza", [(s * 0.17, 2.25, 1.34), (s * 0.215, 2.31, 1.33)], [0.075, 0.05], HUMO, "cabeza")

    def pinta(p, n, c, z):
        c = tinta(c, CLARO, suave(-0.05, -0.65, n[:, 1]) * (1 - z["cabra"]) * 0.9)
        # Rosettes on its flanks, spots on its legs and head, rings on its tail.
        d, borde, i = celdas(p, 0.3, 4)
        cuerpo = np.clip((z["torso"] + z["cuello"] * 0.8) * 1.2, 0, 1) * suave(-0.6, -0.2, n[:, 1])
        c = tinta(c, 0xA39C90, cuerpo * suave(0.12, 0.08, d) * 0.7)
        c = tinta(c, ROSA, cuerpo * suave(0.05, 0.028, np.abs(d - 0.105)))
        d2, _, _ = celdas(p, 0.14, 8)
        c = tinta(c, ROSA, np.clip(z["pata"] + z["cabeza"] * suave(1.4, 1.3, p[:, 2]), 0, 1) * suave(0.045, 0.03, d2))
        largo = np.where(p[:, 1] > 1.3, -p[:, 1] - 1.2, p[:, 2])
        c = tinta(c, ROSA, z["cola"] * suave(0.2, 0.5, np.sin(largo * 17)) * suave(-1.1, -1.4, p[:, 2]))
        # The goose's two bars across the back of a white head.
        cabeza = np.clip((z["cabeza"] + z["cuello"] * suave(1.85, 2.0, p[:, 1])) * 1.2, 0, 1)
        arriba = suave(2.02, 2.12, p[:, 1])
        c = tinta(c, CLARO, cabeza * arriba * 0.85)
        for corte in (1.44, 1.27):
            c = tinta(c, 0x14110F, cabeza * arriba * suave(0.04, 0.022, np.abs(p[:, 2] - corte)))
        # The goat's legs: brown, dark down the front, pale at the hock.
        c = tinta(c, 0x3A2A1C, z["cabra"] * suave(0.6, 0.3, p[:, 1]) * suave(0.0, 0.5, n[:, 2]))
        c = tinta(c, CLARO, z["cabra"] * suave(0.55, 0.3, p[:, 1]) * suave(0.0, -0.5, n[:, 2]) * 0.8)
        c = tinta(c, 0x8A5A55, suave(1.84, 1.87, p[:, 2]) * suave(1.96, 2.0, p[:, 1]))
        return c

    G.piel(pinta, 11500)
    G.ojos(0.155, 2.13, 1.6, 0.036, 0x9FD0C0)
    G.fijo = "cabeza"
    for s in (-1, 1):
        # The ibex's horns: a great arc back, knotted in front.
        P = [(s * 0.09, 2.24, 1.42), (s * 0.15, 2.62, 1.42), (s * 0.24, 2.96, 1.2), (s * 0.34, 3.08, 0.82), (s * 0.42, 2.94, 0.46), (s * 0.45, 2.66, 0.28)]
        G.tubo(P, [0.078, 0.075, 0.066, 0.052, 0.034, 0.007], 0x6B5238, 7, 18, 0.7, 0x3A2A1C)
        Q = curva(P, 30)
        for k in range(2, 24, 2):
            t = uni(Q[k + 1] - Q[k - 1])
            o = uni(np.cross(V(1, 0, 0), t))
            o = o if o @ (V(0, 1.6, 0.6) - Q[k]) < 0 else -o
            r = 0.078 - 0.0021 * k
            G.bola(Q[k] + o * r * 0.55, (r * 0.95, r * 0.62, r * 0.62), 0x8A6C48, 0xB08E62, 6, 4, 0.7)
    # The markhor's beard, down its throat.
    for i in range(12):
        q = V((i % 3 - 1) * 0.05, 1.86 - 0.028 * i, 1.72 - 0.042 * i)
        G.hoja(q, V((i % 3 - 1) * 0.12, -1, -0.12), 0.46 - 0.012 * i, 0.13, 0x4A3A2A, 0xC9BDA6, 0.0, V(1, 0, 0) if i % 2 else V(0, 0, 1))
    G.fijo = "cuello"
    # The vulture's ruff.
    for fila, (n, l) in enumerate(((20, 0.38), (18, 0.3))):
        for i in range(n):
            a = (i + 0.5 * fila) / n * TAU
            o = V(math.sin(a), math.cos(a) * 0.8, -math.cos(a) * 0.55)
            G.pluma(V(0, 1.62 + 0.08 * fila, 0.95 + 0.07 * fila) + o * 0.2, o + V(0, 0.12, 0.28), l, 0.14, 0xD8C6A2, 0xFFFCF2, uni(V(0, 0.7, 0.8)), 0.3, 2)
    # Its wings: flight feathers dark, coverts sandy, on an arm that opens up and back.
    for s, l in ((1, "d"), (-1, "i")):
        G.hueso(f"ala-{l}", "tronco", (s * 0.22, 1.62, 0.45))
        G.fijo = f"ala-{l}"
        B = [(s * 0.2, 1.6, 0.45), (s * 0.6, 2.05, 0.3), (s * 1.05, 2.4, 0.42), (s * 1.6, 2.72, 0.18)]
        G.tubo(B, [0.13, 0.1, 0.075, 0.03], 0xA98455, 6, 9, 1.0, 0x7A5A38)
        Q = curva(B, 40)
        cara = V(s * -0.45, 0.8, 0.25)
        for fila, (n, a0, a1, largo, ancho, c, c2) in enumerate(((17, 0, 1, 1.35, 0.23, 0x3A2C22, 0x17120F), (15, 0.02, 0.97, 0.78, 0.2, 0x8A6840, 0x5A4028), (13, 0.03, 0.92, 0.45, 0.18, 0xD9BE92, 0xA98455))):
            for i in range(n):
                k = a0 + (a1 - a0) * i / (n - 1)
                q = Q[round(k * 40)] + V(0, 0.035 * fila, 0.03 * fila)
                # Those of the hand point out; those of the arm, back.
                h = suave(0.55, 1.0, k)
                d = V(s * (0.12 + 0.85 * h), -0.32 + 0.62 * h, -1.0 + 0.45 * h)
                G.pluma(q, d, largo * (0.72 + 0.28 * math.sin(min(1, k * 1.25) * math.pi / 2) + 0.16 * h), ancho, c, c2, cara, 0.1 + 0.05 * fila, 3)
    G.fijo = None
    for s, l in ((1, "d"), (-1, "i")):
        G.garras((s * 0.27, 0.05, 0.94), V(0, 0, 1), 4, 0.36, 0.08, 0.13, 0x23201E, None, f"d{l}2")
        G.fijo = f"t{l}2"
        G.torno(s * 0.26, -0.79, [(0.08, 0.14, 0x2A241E), (0.115, 0.0, 0x15110E)], 0x15110E, 8, ovalo=1.2)
        G.fijo = None
    return G, andares(golpe=alzada(0.42, ala=0.5))


def reino():
    """A giant scorpion under a sea scorpion's shield, with a griffinfly's wings and eyes, an Arthropleura's red plates and a spiny millipede's spines."""
    GRIS, OLIVA, ROJO, NARANJA, HUESO, AZUL = 0x59606A, 0x66704F, 0x8E2F26, 0xD0703A, 0xE8D8A0, 0x2F74C8
    G = Cuerpo(41)
    G.hueso("cabeza", "raiz", (0, 1.35, 1.0))
    G.hueso("cola", "raiz", (0, 1.35, -1.15))
    G.hueso("cola2", "cola", (0, 1.75, -1.95))
    G.hueso("cola3", "cola2", (0, 2.75, -2.25))
    G.cadena("raiz", [(0, 1.3, 1.0), (0, 1.34, 0.3), (0, 1.34, -0.5), (0, 1.35, -1.15)], [0.5, 0.52, 0.48, 0.3], GRIS, "torso", chato=1.18)
    G.cadena("cabeza", [(0, 1.32, 1.0), (0, 1.24, 1.5)], [0.46, 0.3], GRIS, "cabeza", chato=1.25)
    T = [(0, 1.35, -1.1), (0, 1.48, -1.6), (0, 1.85, -2.05), (0, 2.45, -2.28), (0, 3.05, -2.15), (0, 3.45, -1.7)]
    G.cadena(["cola", "cola", "cola2", "cola2", "cola3", "cola3"], T, [0.27, 0.22, 0.2, 0.185, 0.17, 0.15], GRIS, "cola", 15)
    G.cadena("cola3", [(0, 3.5, -1.6), (0, 3.48, -1.28)], [0.2, 0.16], ROJO, "aguijon")

    for s, l in ((1, "d"), (-1, "i")):
        # The claws: arm, forearm and a broad hand.
        G.hueso("pinza-" + l, "raiz", (s * 0.42, 1.15, 1.2))
        G.hueso("pinza-" + l + "2", "pinza-" + l, (s * 1.05, 1.2, 1.65))
        G.cadena("pinza-" + l, [(s * 0.35, 1.12, 1.15), (s * 0.75, 1.15, 1.35), (s * 1.05, 1.2, 1.65)], [0.16, 0.15, 0.15], GRIS, "pinza")
        G.cadena("pinza-" + l + "2", [(s * 1.05, 1.2, 1.65), (s * 1.0, 1.2, 1.95), (s * 0.85, 1.18, 2.3)], [0.16, 0.25, 0.2], GRIS, "mano", chato=1.2)
        # Four pairs of legs, each up to its knee and down to the ground.
        for k in range(4):
            a = [0.75, 0.3, -0.25, -0.75][k]
            z = 0.75 - 0.42 * k
            r = 1.55 + 0.1 * (k in (0, 3))
            b, rod, pie = V(s * 0.45, 1.15, z), V(s * r * 0.72, 1.62, z + a * 0.55), V(s * r, 0.05, z + a)
            G.hueso(f"p{k}{l}", "raiz", b)
            G.cadena(f"p{k}{l}", [b, b * 0.45 + rod * 0.55 + V(0, 0.08, 0), rod], [0.13, 0.11, 0.095], 0x8A6A3A, "pata")
            G.cadena(f"p{k}{l}", [rod, rod * 0.45 + pie * 0.55 + V(s * 0.08, 0, 0), pie], [0.09, 0.07, 0.035], 0x8A6A3A, "pata")

    def pinta(p, n, c, z):
        # Rings on its tail and its legs; a pale belly.
        c = tinta(c, 0x2F343C, z["cola"] * suave(0.2, 0.55, np.sin((p[:, 1] * 1.0 - p[:, 2]) * 11)))
        c = tinta(c, 0x4A3620, z["pata"] * suave(0.3, 0.7, np.sin(np.abs(p[:, 0]) * 17)) * 0.8)
        c = tinta(c, 0x9AA29A, z["torso"] * suave(-0.3, -0.8, n[:, 1]) * 0.7)
        c = tinta(c, NARANJA, z["mano"] * suave(0.2, 0.8, n[:, 1]) * 0.65)
        return c

    G.piel(pinta, 7600)

    # The red plates, nape to tail, each in three lobes with its pale edge.
    E = curva([(0, 1.34, 0.75), (0, 1.36, 0.2), (0, 1.36, -0.5), (0, 1.36, -1.25)], 9)
    G.fijo = "raiz"
    for k in range(9):
        o, t = E[k], uni(E[min(9, k + 1)] - E[max(0, k - 1)])
        ry = np.interp(k / 9, [0, 0.35, 0.7, 1], [0.52, 0.55, 0.48, 0.3])
        rx = ry * 1.24
        filas, col = [], []
        for e, (atras, sube) in enumerate(((-0.03, 0.0), (0.12, 0.05), (0.24, 0.08), (0.28, 0.05))):
            fila = []
            for j in range(15):
                q = j / 7 - 1
                a = q * math.pi * 0.56
                surco = 0.045 * math.exp(-(((abs(q) - 0.42) / 0.07) ** 2))
                fila.append(o - t * atras * (1 + 0.5 * abs(q)) + V(math.sin(a) * (rx + sube - surco), math.cos(a) * (ry + sube - surco), 0))
            filas.append(fila)
            col.append([mezcla([0x7A261F, ROJO, 0xA83C2C, 0xE8A060][e], NARANJA, 0.75 * (abs(j / 7 - 1) > 0.45)) for j in range(15)])
        G.malla(filas, np.array(col), 0.9, False)
        # The millipede's spines: long ones at each side, a short pair on top.
        for s in (-1, 1):
            b = o + V(s * rx * 0.93, 0.16, -0.12)
            l = 0.75 * (1 - 0.05 * k)
            G.tubo([b, b + V(s * 0.5, 0.22, -0.12) * l, b + V(s * 0.95, 0.3, -0.42) * l], [0.055, 0.04, 0.005], HUESO, 5, 5, 0.9, 0xFFF6D8)
            b = o + V(s * 0.16, ry + 0.02, -0.14)
            G.tubo([b, b + V(s * 0.05, 0.18, -0.04), b + V(s * 0.07, 0.34, -0.14)], [0.04, 0.028, 0.004], HUESO, 4, 3, 0.9, 0xFFF6D8)

    # The shield of its head: wide and round, its rim drawn back in two points.
    G.fijo = "cabeza"
    filas, col = [], []
    for e in range(7):
        k = e / 6
        fila = []
        for j in range(25):
            a = (j / 24 - 0.5) * math.pi * 1.16
            r = 0.98 * k
            fila.append(V(math.sin(a) * r * 0.98, 1.95 - 0.62 * k**2.4, 0.86 + math.cos(a) * r * 0.92 - 0.3 * k * max(0, abs(j / 12 - 1) - 0.75) * 4))
        filas.append(fila)
        col.append([mezcla(OLIVA, [0x7D8660, OLIVA, 0x59633F, 0x59633F, OLIVA, 0x8A8A5C, 0xC8B880][e], 0.8) for _ in range(25)])
    G.malla(filas, np.array(col), 0.9, False)
    for s in (-1, 1):
        for i in range(5):
            a = 0.25 + i * 0.29
            G.bola((s * math.sin(a) * 0.72, 1.62, 0.86 + math.cos(a) * 0.68), 0.045, 0xA09468, None, 5, 3, 0.3)
        # The griffinfly's eyes, huge, under the rim; its jaws.
        G.bola((s * 0.24, 1.3, 1.62), 0.235, AZUL, 0x5FA8DC, 12, 8, 0.25)
        G.bola((s * 0.3, 1.38, 1.8), 0.05, 0xFFFFFF, None, 5, 3, 0.0)
        G.tubo([(s * 0.13, 1.06, 1.68), (s * 0.17, 0.98, 1.88), (s * 0.04, 0.95, 2.0)], [0.07, 0.055, 0.008], NARANJA, 6, 5, 0.85, 0x3A1A12)
        G.tubo([(s * 0.1, 1.52, 1.7), (s * 0.3, 1.85, 2.1), (s * 0.55, 1.85, 2.6)], [0.028, 0.02, 0.006], 0x3A3038, 5, 7)
    G.fijo = "cola3"
    G.tubo([(0, 3.48, -1.25), (0, 3.38, -0.98), (0, 3.1, -0.84)], [0.13, 0.075, 0.004], 0x2A1410, 7, 6, 0.85, 0xFFB050)
    for s, l in ((1, "d"), (-1, "i")):
        # The fingers of its claws.
        G.fijo = "pinza-" + l + "2"
        for q in (-1, 1):
            G.tubo([(s * 0.85 + q * 0.13, 1.18, 2.36), (s * 0.82 + q * 0.19, 1.2, 2.66), (s * 0.8 + q * 0.05, 1.18, 2.98)], [0.115, 0.085, 0.008], NARANJA, 7, 6, 0.85, 0x3A1A12)
        # Its four wings: a long blade, its front vein dark, panes between the others.
        for par, (z, giro_, largo, ancho) in enumerate(((0.45, 0.16, 2.75, 0.62), (-0.05, -0.28, 2.6, 0.8))):
            h = f"ala-{l}" if par == 0 else f"alb-{l}"
            G.hueso(h, "raiz", (s * 0.3, 1.85, z))
            G.fijo = h
            d = V(s * math.cos(giro_), 0.16, math.sin(giro_))
            b = V(s * 0.28, 1.86, z)
            m = 14
            filas, col = [], []
            for e in range(6):
                v = e / 5
                fila = []
                c = []
                for j in range(m + 1):
                    k = j / m
                    w = ancho * (0.28 + 0.72 * math.sin(min(1, k * 1.7) * math.pi / 2)) * (1 - max(0, k - 0.72) ** 2 * 9.5)
                    fila.append(b + d * largo * k + V(0, 0.05 * math.sin(k * 3.0) - 0.03 * (e % 2), 0.1 - w * v))
                    pane = 0xCFEAF4 if (e + j) % 2 else 0xA9D2E6
                    c.append(mezcla(pane, 0x6A4A6A, 0.85 if e == 0 else (0.7 if 0.78 < k < 0.9 and e < 3 else 0.12)))
                filas.append(fila)
                col.append(c)
            G.malla(filas, np.array(col), 0.75, False)
            G.tubo([b + V(0, 0, 0.1), b + d * largo * 0.5 + V(0, 0.06, 0.1), b + d * largo * 0.97 + V(0, 0, 0.08)], [0.05, 0.032, 0.012], 0x4A3A4A, 5, 8)
    G.fijo = None

    def anda(s):
        p = {"cabeza": (0, 0.05 * s, 0), "cola": (0, 0.1 * s, 0), "cola3": (0, -0.14 * s, 0), "pinza-d": (0, 0.1 * s, 0), "pinza-i": (0, 0.1 * s, 0)}
        for k in range(4):
            for l, q in (("d", 1), ("i", -1)):
                w = s * q * (1 if k % 2 else -1)
                p[f"p{k}{l}"] = (0, 0.24 * w, 0.14 * q * max(0, w))
        for l, q in (("d", 1), ("i", -1)):
            p[f"ala-{l}"], p[f"alb-{l}"] = (0, 0, 0.2 * s * q), (0, 0, -0.2 * s * q)
        return p

    golpe = {"raiz": (-0.12, 0, 0), "cola": (0.1, 0, 0), "cola2": (0.25, 0, 0), "cola3": (0.45, 0, 0), "pinza-d": (-0.5, -0.35, 0), "pinza-i": (-0.5, 0.35, 0), "ala-d": (0, 0, 0.65), "ala-i": (0, 0, -0.65), "alb-d": (0, 0, 0.4), "alb-i": (0, 0, -0.4)}
    return G, {"paso1": anda(1), "paso2": anda(-1), "hechizo": golpe}


def fondo():
    """A snailfish in a giant amphipod's armour, with a brittle star's arms, a swimming cucumber's veil and a cusk eel's tail. It swims."""
    PIEL, ROSA, ROJO = 0xF1D3D4, 0xD98A98, 0x9E1F2C
    G = Cuerpo(9)
    G.hueso("cabeza", "raiz", (0, 1.35, 0.95))
    G.hueso("cola", "raiz", (0, 1.4, -0.5))
    G.hueso("cola2", "cola", (0, 1.45, -1.35))
    G.hueso("cola3", "cola2", (0, 1.5, -2.1))
    G.cadena("cabeza", [(0, 1.38, 0.95), (0, 1.34, 1.35), (0, 1.24, 1.68)], [0.5, 0.47, 0.31], PIEL, "cabeza", chato=1.12)
    G.cadena("raiz", [(0, 1.38, 0.95), (0, 1.38, 0.3), (0, 1.4, -0.5)], [0.49, 0.44, 0.31], PIEL, "torso", chato=0.92)
    G.cadena(["cola", "cola2", "cola3"], [(0, 1.4, -0.5), (0, 1.43, -1.0), (0.05, 1.45, -1.6), (-0.05, 1.5, -2.2), (0.04, 1.6, -2.95)], [0.31, 0.22, 0.14, 0.08, 0.02], PIEL, "cola", 14, chato=0.75)

    def pinta(p, n, c, z):
        # Its skin lets its insides show: rosy, darker where the liver and the stomach are, and pale on the lips.
        d, borde, i = celdas(p, 0.4, 3)
        c = tinta(c, ROSA, suave(0.3, 0.1, d) * 0.55)
        c = tinta(c, 0x7A3550, z["torso"] * suave(0.55, 0.0, np.linalg.norm((p - V(0, 1.15, 0.45)) * V(0.6, 1, 0.8), axis=1)) * 0.75)
        c = tinta(c, 0xFFF3EE, suave(0.5, 0.95, n[:, 1]) * 0.4)
        # The mouth, wide under the snout.
        boca = suave(0.035, 0.015, np.abs(p[:, 1] - 1.13 - 0.35 * p[:, 0] ** 2)) * suave(1.5, 1.62, p[:, 2])
        return tinta(c, 0x5A1C2C, boca)

    G.piel(pinta, 6500)
    G.ojos(0.42, 1.5, 1.42, 0.075, 0x1B1420)
    G.fijo = "cabeza"
    for s in (-1, 1):
        # The pores of its snout, lit as those who live without sun.
        for i in range(6):
            a = 0.25 + i * 0.27
            G.bola((s * 0.33 * math.sin(a) * 1.15, 1.32 + 0.12 * math.cos(a), 1.94 - 0.14 * a), 0.022, 0x7FF6FF, None, 5, 3, 0.0)
    G.fijo = None
    # The armour: plates that overlap from the nape to the tail, red as Eurythenes, each with its pale edge.
    E = curva([(0, 1.4, 0.98), (0, 1.4, 0.3), (0, 1.41, -0.5), (0, 1.44, -1.15)], 11)
    for k in range(11):
        o, t = E[k], uni(E[min(11, k + 1)] - E[max(0, k - 1)])
        ry = np.interp(k / 11, [0, 0.4, 0.75, 1], [0.55, 0.51, 0.38, 0.27])
        rx = ry * (0.98 if k < 7 else 0.85)
        filas, col = [], []
        for e, (atras, sube) in enumerate(((-0.02, 0.0), (0.1, 0.035), (0.2, 0.06), (0.235, 0.045))):
            fila = []
            for j in range(13):
                a = (j / 12 - 0.5) * math.pi * 1.22
                fila.append(o - t * atras * (1 + 0.45 * abs(j / 6 - 1)) + V(math.sin(a) * (rx + sube), math.cos(a) * (ry + sube), 0))
            filas.append(fila)
            col.append([mezcla([0xC8452F, 0xB23326, 0x8E1F20, 0xF2B08A][e], 0xE8805A, 0.45 * (abs(j / 6 - 1) > 0.75)) for j in range(13)])
        G.malla(filas, np.array(col), 0.9, False)
        # A crest on the middle of each plate.
        G.hoja(o + V(0, ry, 0) + t * 0.02, V(0, 0.75, 0) - t * 0.9, 0.24 * (1 - 0.04 * k), 0.12, 0x8E1F20, 0xF2B08A, 0.0, V(1, 0, 0))
    # The amphipod's legs, thin and bent, and the swimmers behind them.
    for s in (-1, 1):
        for i in range(7):
            z = 0.72 - 0.2 * i
            abre = 0.5 + 0.1 * math.sin(i * 1.9)
            b = V(s * 0.27, 1.02 + 0.02 * i, z)
            d = -0.28 + 0.1 * i
            G.tubo([b, b + V(s * abre * 0.75, -0.02, -d * 0.5), b + V(s * abre * 0.95, -0.42, -d), b + V(s * abre * 0.6, -0.8, -d * 1.5)], [0.05, 0.042, 0.028, 0.006], 0xC8452F, 5, 7, 0.8, 0xF7C6A8)
        for i in range(4):
            b = V(s * 0.12, 1.13 + 0.03 * i, -0.72 - 0.17 * i)
            G.hoja(b, V(s * 0.45, -1, -0.5), 0.36, 0.12, 0xC8452F, 0xF7C6A8, 0.1, V(0, 0, 1))
    # The veil: a crimson web round its neck, its edge drawn out in points.
    n = 28
    filas, col = [], []
    for e in range(5):
        k = e / 4
        fila = []
        for j in range(n):
            a = j / n * TAU
            pico = 0.5 + 0.5 * math.cos(j / n * TAU * 7)
            r = 0.47 + 0.55 * k * (0.72 + 0.42 * pico) + 0.05 * math.sin(a * 3)
            fila.append(V(math.sin(a) * r * 1.08, 1.37 + math.cos(a) * r * 0.92, 0.92 - 0.1 * k + 0.2 * k * k * (pico - 0.6)))
        filas.append(fila)
        col.append([mezcla(ROJO, 0xFF6A5E, min(1, 0.15 * e + 0.6 * k * (0.5 + 0.5 * math.cos(j / n * TAU * 7)))) for j in range(n)])
    G.fijo = "raiz"
    G.malla(filas, np.array(col), 0.55)
    # The brittle star's five arms, ringed and spiny, from behind the veil.
    for i in range(5):
        a = (i - 2) / 5 * TAU
        o = V(math.sin(a), math.cos(a), 0)
        w = V(math.cos(a), -math.sin(a), 0)
        k = 1 if i % 2 else -1
        b = V(0, 1.38, 0.78) + o * 0.42
        # (None of them under the seabed.)
        baja = max(0.0, -o[1]) * 0.55
        P = [b, b + o * (0.6 - baja) + V(0, 0, -0.1) + w * 0.18 * k, b + o * (0.95 - baja) + V(0, 0, -0.55) - w * 0.2 * k, b + o * (1.05 - baja) + V(0, 0, -1.1) + w * 0.24 * k, b + o * (1.3 - baja) + V(0, 0, -1.6) - w * 0.1 * k]
        Q = curva(P, 26)
        R = np.linspace(0.062, 0.008, 27)
        aro = []
        T = np.gradient(Q, axis=0)
        for j in range(27):
            t = uni(T[j])
            u = uni(np.cross(t, o + V(0.01, 0.02, 0.3)))
            m = np.cross(t, u)
            aro.append([Q[j] + (u * math.cos(g / 6 * TAU) + m * math.sin(g / 6 * TAU)) * R[j] * (1.15 if j % 2 else 0.88) for g in range(6)])
            if j % 2 and j < 25:
                for e in (-1, 1):
                    G.hoja(Q[j], u * e + t * 0.45, 0.13 * (1 - j / 34), 0.03, 0xF3E2C0, 0xFFF8E6, 0.0, m)
        G.malla(aro, np.array([mezcla(0x7A4A5E, 0xF3E2C0, float(j % 4 < 2)) for j in range(27)]), 0.8)
    G.fijo = None

    def aleta(filas_pq, c, c2):
        """A fin: a pleated web between a root line and an edge."""
        P, Q = filas_pq
        filas = [P + (Q - P) * k for k in (0, 0.5, 1)]
        m = len(P)
        G.malla(np.array(filas), np.array([[mezcla(c, c2, k) * (0.8 if j % 2 else 1.05) for j in range(m)] for k in (0, 0.5, 1)]).clip(0, 1), 0.7, False)

    # The long fins over and under its tail, each stretch with its bone.
    L = curva([(0, 1.7, -0.45), (0, 1.63, -1.0), (0.05, 1.56, -1.6), (-0.05, 1.56, -2.2), (0.04, 1.61, -2.95)], 32)
    M = curva([(0, 1.1, -0.45), (0, 1.22, -1.0), (0.05, 1.33, -1.6), (-0.05, 1.44, -2.2), (0.04, 1.59, -2.95)], 32)
    for raiz, sy in ((L, 1), (M, -1)):
        k = np.linspace(0, 1, 33)
        alto = 0.34 * np.sin(np.clip(k * 1.25 + 0.12, 0, 1) * math.pi) ** 0.6 + 0.05
        borde = raiz + np.stack([0.05 * np.sin(k * 26), sy * alto, -0.16 * np.ones(33)], 1)
        for a in range(0, 32, 4):
            aleta((raiz[a : a + 5], borde[a : a + 5]), 0xE8A8B0, 0xFFE9EA)
    for s in (-1, 1):
        # Its broad breast fins, with the threads below.
        m = 13
        a = np.linspace(-0.35, 1.55, m)
        raiz = np.stack([np.full(m, s * 0.42), 1.28 - 0.22 * np.linspace(0, 1, m), 0.82 - 0.12 * np.linspace(0, 1, m)], 1)
        l = 0.95 - 0.28 * np.abs(np.linspace(-1, 1, m)) - 0.05 * (np.arange(m) % 2)
        borde = raiz + np.stack([s * np.cos(a * 0.8) * l, 0.25 - 0.6 * np.linspace(0, 1, m), -np.sin(a) * l * 0.95 + 0.05], 1)
        G.fijo = "raiz"
        aleta((raiz, borde), 0xE39AA6, 0xFFF0EE)
        G.fijo = None
    nada = lambda s: {"cola": (0, 0.2 * s, 0), "cola2": (0, 0.3 * s, 0), "cola3": (0, -0.45 * s, 0), "cabeza": (0, -0.1 * s, 0)}
    return G, {"paso1": nada(1), "paso2": nada(-1), "hechizo": {"raiz": (-0.25, 0, 0, 0, 0.25, -0.1), "cabeza": (-0.2, 0, 0), "cola": (0.35, 0, 0), "cola2": (0.4, 0, 0), "cola3": (0.3, 0, 0)}}


def oasis():
    """A great pale bat that walks on its folded wings, with a cave isopod's armour, an olm's gills and tail, a shrimp's feelers and the
    silver fins of the fish of Popovo polje. (Berón's plate of the oasis is its dragon, not this one.)"""
    PELO, ROSA, AMBAR, PLATA = 0x7A5A4E, 0xE9C2B8, 0xD98A34, 0xC9D4DC
    G = Cuerpo(13)
    G.hueso("tronco", "raiz", (0, 0.95, -0.6))
    G.hueso("cuello", "tronco", (0, 1.45, 0.85))
    G.hueso("cabeza", "cuello", (0, 1.62, 1.25))
    G.hueso("cola", "raiz", (0, 1.05, -0.85))
    G.hueso("cola2", "cola", (0, 0.72, -1.6))
    G.hueso("cola3", "cola2", (0, 0.75, -2.3))
    G.cadena("tronco", [(0, 1.42, 0.72), (0, 1.28, 0.15), (0, 1.12, -0.35)], [0.45, 0.41, 0.36], PELO, "torso")
    G.cadena("raiz", [(0, 1.12, -0.35), (0, 1.04, -0.8)], [0.36, 0.29], ROSA, "anca")
    G.cadena("cuello", [(0, 1.45, 0.85), (0, 1.62, 1.22)], [0.38, 0.28], PELO, "cuello")
    G.cadena("cabeza", [(0, 1.7, 1.28), (0, 1.7, 1.46)], [0.29, 0.25], PELO, "cabeza", chato=1.08)
    G.cadena("cabeza", [(0, 1.62, 1.6), (0, 1.56, 1.8)], [0.165, 0.125], ROSA, "morro", chato=1.25)
    G.cadena(["cola", "cola2", "cola3"], [(0, 1.05, -0.8), (0, 0.85, -1.25), (0, 0.7, -1.75), (0.05, 0.72, -2.25), (-0.03, 0.95, -2.8)], [0.27, 0.22, 0.18, 0.13, 0.05], ROSA, "cola", 12, chato=0.72)
    for s, l in ((1, "d"), (-1, "i")):
        # The arm: up to an elbow over its back, and down to the wrist it walks on.
        G.pata("d" + l, [(s * 0.34, 1.42, 0.62), (s * 0.66, 1.52, 0.3), (s * 0.92, 1.5, 0.05), (s * 0.97, 0.75, 0.5), (s * 0.98, 0.09, 0.85)], [0.21, 0.13, 0.1, 0.075, 0.085], PELO, "brazo", ROSA)
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])
        G.pata("t" + l, [(s * 0.2, 1.0, -0.66), (s * 0.42, 0.85, -0.5), (s * 0.5, 0.62, -0.48), (s * 0.5, 0.32, -0.74), (s * 0.5, 0.08, -0.68)], [0.22, 0.15, 0.1, 0.07, 0.08], ROSA, "pata")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.13, 6)
        pelo = np.clip(z["torso"] + z["cuello"] + z["cabeza"] + z["brazo"] * suave(1.1, 1.4, p[:, 1]), 0, 1)
        c = tinta(c, 0x4E362F, pelo * suave(0.5, 0.2, ((i * 7919) % 97) / 97) * 0.55)
        c = tinta(c, 0xE6CBB4, pelo * suave(-0.1, -0.7, n[:, 1]) * 0.85)
        # The olm's skin: almost white, rosy where the blood shows.
        piel = np.clip(z["anca"] + z["cola"] + z["pata"], 0, 1)
        c = tinta(c, 0xFBEBE2, piel * suave(-0.2, 0.7, n[:, 1]) * 0.7)
        c = tinta(c, 0xD98A8C, piel * suave(0.35, 0.6, np.sin(p[:, 2] * 30)) * suave(0.5, 0.0, n[:, 1]) * 0.4)
        c = tinta(c, 0x5A2C30, suave(1.86, 1.9, p[:, 2]) * suave(1.55, 1.6, p[:, 1]))
        return c

    G.piel(pinta, 8500, 0.045)
    G.ojos(0.2, 1.76, 1.62, 0.04, 0x3A1A12)
    G.fijo = "cabeza"
    for s in (-1, 1):
        # Its ears, twice as long as its face, and the leaf over its nose.
        b, punta = V(s * 0.17, 1.86, 1.34), V(s * 0.52, 2.72, 1.2)
        lado = uni(V(s * 0.75, 0.3, 0.12))
        filas, col = [], []
        for e in range(7):
            k = e / 6
            w = 0.25 * math.sin(min(1, k * 1.15 + 0.22) * math.pi) ** 0.8 * (1 - 0.35 * k) if e < 6 else 0.004
            q = b + (punta - b) * k + V(0, 0, -0.06 * math.sin(k * math.pi))
            filas.append([q - lado * w, q - lado * w * 0.45 + V(0, 0, -0.1) * (1 - k), q + lado * w * 0.45 + V(0, 0, -0.1) * (1 - k), q + lado * w])
            col.append([mezcla(PELO, 0x4E362F, 0.4), mezcla(0xE9A79C, 0xC9787A, k), mezcla(0xE9A79C, 0xC9787A, k), mezcla(PELO, 0x4E362F, 0.4)])
        G.malla(filas, np.array(col), 0.6, False)
        for i in range(5):
            G.hoja(b + (punta - b) * 0.1 * i - lado * 0.08, V(s * 0.15, 0.8, -0.35), 0.2, 0.08, PELO, 0x4E362F, 0.0, V(0, 0, -1))
        G.tubo([(s * 0.05, 1.49, 1.88), (s * 0.055, 1.38, 1.9)], [0.022, 0.003], 0xFFFBEF, 5, 2, 0.3)
        # The shrimp's feelers.
        P = [(s * 0.07, 1.66, 1.86), (s * 0.3, 1.95, 2.2), (s * 0.62, 1.95, 2.38), (s * 0.95, 1.62, 2.2), (s * 1.15, 1.35, 1.85)]
        G.tubo(P, [0.022, 0.017, 0.013, 0.009, 0.003], 0xF2A48E, 4, 14, 0.4, 0xFFE6D8)
        G.tubo([(s * 0.05, 1.62, 1.9), (s * 0.18, 1.72, 2.2), (s * 0.3, 1.6, 2.45)], [0.016, 0.011, 0.003], 0xF2A48E, 4, 7, 0.4, 0xFFE6D8)
    G.hoja((0, 1.62, 1.88), V(0, 1, 0.1), 0.24, 0.17, 0xD98A8C, 0xF3C4B8, 0.0, V(0, 0, 1))
    G.fijo = "cuello"
    # The olm's gills, red with blood: three plumes on each side.
    for s in (-1, 1):
        for i, (dy, dz) in enumerate(((0.55, -0.45), (0.1, -0.55), (-0.35, -0.4))):
            b, d = V(s * 0.27, 1.62 - 0.09 * i, 1.12 - 0.03 * i), uni(V(s, dy, dz))
            G.tubo([b, b + d * 0.3, b + d * 0.55 + V(0, 0.06, 0)], [0.045, 0.034, 0.012], 0xD9505A, 5, 5, 0.5, 0xFF8A80)
            for j in range(9):
                q = b + d * (0.1 + 0.05 * j)
                for u in (V(0, 1, 0.2), V(0, -1, 0.2), V(0, 0.1, 1), V(0, 0.1, -1)):
                    G.hoja(q, d * 0.45 + u, 0.2 - 0.011 * j, 0.05, 0xC4303E, 0xFF9A8C, 0.1, V(s, 0, 0.1))
    # A ruff of fur.
    for fila in range(3):
        for i in range(18):
            a = (i + 0.5 * (fila % 2)) / 18 * TAU
            o = V(math.sin(a), math.cos(a), 0)
            G.hoja(V(0, 1.6 - 0.05 * fila, 1.16 - 0.15 * fila) + o * (0.27 + 0.05 * fila), o * 0.5 + V(0, -0.15, -0.8), 0.3, 0.13, mezcla(PELO, 0xC79A7C, 0.5), PELO, 0.05, o)
    G.fijo = None
    # The isopod's armour, the amber of the cave beetle: seven plates from the nape to the hips, each with its spines.
    E = curva([(0, 1.43, 0.78), (0, 1.3, 0.15), (0, 1.13, -0.4), (0, 0.98, -0.98)], 9)
    for k in range(9):
        o, t = E[k], uni(E[min(9, k + 1)] - E[max(0, k - 1)])
        arriba = uni(np.cross(t, V(1, 0, 0)))
        arriba = arriba if arriba[1] > 0 else -arriba
        r = np.interp(k / 9, [0, 0.35, 0.7, 1], [0.45, 0.45, 0.39, 0.27])
        filas, col = [], []
        for e, (atras, sube) in enumerate(((-0.02, 0.0), (0.11, 0.05), (0.21, 0.085), (0.245, 0.06))):
            filas.append([o + t * atras * (1 + 0.3 * abs(j / 5 - 1)) + (V(1, 0, 0) * math.sin(a) + arriba * math.cos(a)) * (r + sube) for j in range(11) for a in [(j / 10 - 0.5) * math.pi * 0.98]])
            col.append([mezcla([0xA85A1C, AMBAR, 0xF0B25A, 0x7A3E14][e], 0xFFE2A8, 0.25 * (1 - abs(j / 5 - 1)) if e < 3 else 0) for j in range(11)])
        G.malla(filas, np.array(col).clip(0, 1), 0.85, False)
        for a in (-1.05, -0.45, 0.45, 1.05):
            u = V(1, 0, 0) * math.sin(a) + arriba * math.cos(a)
            G.hoja(o + u * (r + 0.05) + t * 0.12, t + u * 0.75, 0.2, 0.08, 0xA85A1C, 0xFFE2A8, 0.0, V(1, 0, 0) * math.cos(a) - arriba * math.sin(a))
    # The silver fins, over and under the tail, and the fan at its end.
    C = curva([(0, 1.05, -0.8), (0, 0.85, -1.25), (0, 0.7, -1.75), (0.05, 0.72, -2.25), (-0.03, 0.95, -2.8)], 28)
    for sy in (1, -1):
        for a in range(6, 28, 4):
            fin = min(a + 5, 29)
            k = np.arange(a, fin) / 28
            raiz = C[a:fin] + np.stack([0 * k, sy * np.interp(k, [0, 1], [0.24, 0.04]), 0 * k], 1)
            borde = raiz + np.stack([0.02 * np.sin(k * 40), sy * (0.12 + 0.2 * np.sin(np.clip(k * 1.1 - 0.1, 0, 1) * math.pi)), -0.12 + 0 * k], 1)
            G.malla(np.array([raiz, borde]), np.array([[mezcla(ROSA, PLATA, 0.4)] * len(k), [mezcla(PLATA, 0xFFFFFF, 0.5 * (j % 2)) for j in range(len(k))]]), 0.7, False)
    for i in range(9):
        a = (i - 4) * 0.24
        G.pluma(C[-1], V(0.0, math.sin(a) + 0.35, -math.cos(a)), 0.62 - 0.03 * abs(i - 4), 0.13, PLATA, 0xF4FAFF, V(1, 0, 0), 0.0, 2)
    # The wings, folded: four fingers back from the wrist, and the skin between them, the elbow and the flank.
    for s, l in ((1, "d"), (-1, "i")):
        mu, codo = V(s * 0.98, 0.14, 0.82), V(s * 0.92, 1.5, 0.05)
        dedos = [V(s * 1.18, 1.78, -0.75), V(s * 1.22, 1.42, -1.12), V(s * 1.1, 0.95, -1.2), V(s * 0.86, 0.55, -0.95)]
        G.fijo = f"d{l}2"
        for q in dedos:
            G.tubo([mu, (mu + q) / 2 + V(s * 0.08, 0.05, 0), q], [0.042, 0.03, 0.007], 0xD9A08E, 5, 6, 0.7, 0xF3DCC0)
        cadena = [codo, *dedos]
        for i in range(4):
            p, q = cadena[i], cadena[i + 1]
            filas, col = [], []
            for e in range(6):
                k = e / 5
                a = mu + (p - mu) * k + V(s * 0.3, 0.2, 0) * k * (1 - k) * (i > 0)
                c = mu + (q - mu) * k + V(s * 0.3, 0.2, 0) * k * (1 - k)
                fila = []
                for j in range(5):
                    w = j / 4
                    m = a + (c - a) * w
                    fila.append(m + (mu - m) * 0.2 * k * math.sin(w * math.pi) * (i > 0) - V(s * 0.07, 0, 0) * math.sin(w * math.pi) * k)
                filas.append(fila)
                col.append([mezcla(0x6E3E46, 0xD98A7A, 0.15 + 0.75 * k) * (0.84 if j % 2 else 1) for j in range(5)])
            G.malla(filas, np.array(col), 0.6, False)
        G.fijo = None
        # A thumb with its claw, and the hooked toes of a beetle behind.
        G.garras((s * 0.98, 0.05, 0.86), V(s * 0.1, 0, 1), 3, 0.5, 0.15, 0.09, 0x5A2E12, (0xE9C2B8, 0.12), f"d{l}2")
        G.garras((s * 0.5, 0.05, -0.66), V(s * 0.15, 0, 1), 4, 0.36, 0.13, 0.08, 0x5A2E12, (0xE9C2B8, 0.1), f"t{l}2")
    golpe = {"tronco": (-0.4, 0, 0), "di": (-0.35, 0, -0.45), "dd": (-0.35, 0, 0.45), "di2": (0.3, 0, -0.35), "dd2": (0.3, 0, 0.35), "cuello": (0.25, 0, 0), "cola": (0.25, 0, 0)}
    return G, andares(0.3, 0.2, 0.2, golpe, 0.4)


def colmillos(G, puntos, largo, r, abajo=True, hueso="cabeza", c=0xF6EFD8):
    """Teeth along both sides of a jaw: [(x, y, z)…] of the +x one."""
    G.fijo = hueso
    P = curva(puntos, len(puntos) * 3)
    d = -1 if abajo else 1
    for s in (-1, 1):
        for i, p in enumerate(P):
            o = V(s * p[0], p[1], p[2])
            l = largo * (1 if i % 2 else 0.68)
            G.tubo([o, o + V(0, d * l * 0.6, -l * 0.06), o + V(0, d * l, -l * 0.24)], [r, r * 0.7, 0.004], c, 5, 2, 0.5)
    G.fijo = None


def tierra():
    """Hell Creek's: a tyrannosaur's jaws and hind legs under a Triceratops' frill and horns, an ankylosaur's armour and club, an Anzu's feathers."""
    OLIVA, ARENA, TEJA, HUESO, OSCURO = 0x66703A, 0xD9C08A, 0xC2582C, 0xEFE3C0, 0x2C3320
    G = Cuerpo(61)
    G.hueso("tronco", "raiz", (0, 1.3, -0.5))
    G.hueso("cuello", "tronco", (0, 1.62, 0.8))
    G.hueso("cabeza", "cuello", (0, 1.9, 1.15))
    G.hueso("quijada", "cabeza", (0, 1.72, 1.3))
    G.hueso("cola", "raiz", (0, 1.5, -0.9))
    G.hueso("cola2", "cola", (0, 1.4, -1.6))
    G.hueso("cola3", "cola2", (0, 1.25, -2.2))
    G.cadena("tronco", [(0, 1.5, 0.78), (0, 1.42, 0.2), (0, 1.5, -0.35)], [0.5, 0.58, 0.54], OLIVA, "torso", chato=1.08)
    G.cadena("raiz", [(0, 1.5, -0.35), (0, 1.5, -0.8)], [0.54, 0.44], OLIVA, "torso")
    G.cadena("cuello", [(0, 1.6, 0.75), (0, 1.86, 1.15)], [0.42, 0.34], OLIVA, "torso")
    G.cadena("cabeza", [(0, 1.98, 1.15), (0, 1.96, 1.5)], [0.33, 0.29], OLIVA, "cabeza")
    G.cadena("cabeza", [(0, 1.95, 1.5), (0, 1.9, 1.95), (0, 1.86, 2.3)], [0.25, 0.225, 0.19], OLIVA, "cabeza", chato=0.92)
    G.cadena("quijada", [(0, 1.66, 1.35), (0, 1.5, 1.75), (0, 1.45, 2.12)], [0.19, 0.14, 0.12], ARENA, "quijada", chato=1.15)
    T = [(0, 1.5, -0.8), (0, 1.42, -1.4), (0, 1.28, -2.0), (0, 1.22, -2.6)]
    G.cadena(["cola", "cola2", "cola3"], T, [0.42, 0.28, 0.18, 0.12], OLIVA, "cola", 12)
    for s, l in ((1, "d"), (-1, "i")):
        G.pata("d" + l, [(s * 0.4, 1.3, 0.62), (s * 0.5, 0.98, 0.58), (s * 0.5, 0.68, 0.56), (s * 0.48, 0.36, 0.66), (s * 0.48, 0.12, 0.72)], [0.3, 0.22, 0.16, 0.14, 0.17], OLIVA, "pata", ARENA)
        G.pata("t" + l, [(s * 0.36, 1.35, -0.55), (s * 0.46, 1.02, -0.34), (s * 0.46, 0.76, -0.42), (s * 0.44, 0.38, -0.7), (s * 0.44, 0.13, -0.6)], [0.4, 0.33, 0.2, 0.13, 0.15], OLIVA, "pata")
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.15, 7)
        c = tinta(c, OSCURO, suave(0.03, 0.0, borde) * 0.45)
        # Bands over its back, as a beast that hides among ferns; a pale belly.
        raya = suave(0.1, 0.6, np.sin(p[:, 2] * 8.5 + 1.3 * np.sin(p[:, 1] * 4)))
        c = tinta(c, OSCURO, raya * (z["torso"] + z["cola"]) * suave(-0.2, 0.5, n[:, 1]) * 0.75)
        c = tinta(c, ARENA, suave(-0.15, -0.75, n[:, 1]) * (z["torso"] + z["cola"] + z["cabeza"]) * 0.9)
        c = tinta(c, TEJA, z["cabeza"] * suave(2.02, 2.16, p[:, 1]) * 0.75)
        return tinta(c, 0x8A2A30, z["quijada"] * suave(0.35, 0.8, n[:, 1]) * 0.9)

    G.piel(pinta, 8000)
    G.ojos(0.2, 2.1, 1.66, 0.055, 0xFFC02A)
    colmillos(G, [(0.17, 1.76, 1.6), (0.17, 1.72, 1.95), (0.11, 1.7, 2.34)], 0.15, 0.034)
    colmillos(G, [(0.14, 1.56, 1.68), (0.12, 1.53, 1.95), (0.06, 1.54, 2.18)], 0.1, 0.026, False, "quijada")
    # The frill: a fan of bone behind its head, with two eyes painted on it and points all round its edge.
    G.fijo = "cabeza"
    m = 26
    filas, col = [], []
    for e in range(6):
        k = e / 5
        fila = []
        for j in range(m + 1):
            a = (j / m - 0.5) * math.pi * 1.28
            r = 0.26 + 0.86 * k
            fila.append(V(math.sin(a) * r * 1.02, 2.02 + math.cos(a) * r * 0.95, 1.2 - 0.52 * k - 0.1 * math.cos(a) * k - 0.16 * k * abs(math.sin(a))))
        filas.append(fila)
        col.append([mezcla([OLIVA, ARENA, TEJA, TEJA, ARENA, OSCURO][e], 0xF0A040, 0.6 * (abs(abs((j / m - 0.5) * 2) - 0.36) < 0.16 and 1 < e < 5)) for j in range(m + 1)])
    col = np.array(col)
    G.malla(filas, col, 0.8, False)
    G.malla([[p - V(0, 0, 0.05) for p in f] for f in filas], np.broadcast_to(lin(OLIVA) * 0.8, col.shape), 0.8, False)
    for s in (-1, 1):
        a = s * 0.72
        o = V(math.sin(a) * 0.78, 2.02 + math.cos(a) * 0.74, 0.98)
        for r, c, h in ((0.17, 0xFFE2A0, 0.0), (0.11, 0x1A1410, 0.025), (0.045, 0x3AA0C0, 0.045)):
            q = [o + V(math.sin(b) * r, math.cos(b) * r, h - 0.05 * math.cos(b) * r * 6 * 0.12) for b in np.arange(12) / 12 * TAU]
            G.pon([o + V(0, 0, h), *q], [(0, 1 + b, 1 + (b + 1) % 12) for b in range(12)], c, 0.3)
    for j in range(1, m, 2):
        b = V(*filas[-1][j])
        d = uni(b - V(0, 2.02, b[2] + 0.1))
        G.tubo([b - d * 0.05, b + d * 0.17], [0.075, 0.008], HUESO, 5, 2, 0.7)
    for s in (-1, 1):  # its three horns
        G.tubo([(s * 0.17, 2.14, 1.5), (s * 0.28, 2.42, 1.75), (s * 0.34, 2.56, 2.15), (s * 0.3, 2.58, 2.55)], [0.115, 0.09, 0.06, 0.006], HUESO, 8, 10, 0.8, 0x8A7450)
    G.tubo([(0, 2.02, 2.12), (0, 2.2, 2.22), (0, 2.33, 2.36)], [0.085, 0.055, 0.006], HUESO, 7, 5, 0.8, 0x8A7450)
    # The armour: rows of keeled plates over its back, spikes at its sides, and the club.
    G.fijo = None
    def placa(p, n_, r, c=HUESO, alto=0.6):
        p, n_ = V(*p), uni(V(*n_))
        t = uni(np.cross(n_, V(1, 0, 0) if abs(n_[0]) < 0.8 else V(0, 1, 0)))
        b = np.cross(n_, t)
        aro = [p - n_ * r * 0.2 + (t * math.sin(a) + b * math.cos(a)) * r for a in np.arange(6) / 6 * TAU]
        G.pon([p + n_ * r * alto, *aro], [(0, 1 + i, 1 + (i + 1) % 6) for i in range(6)], np.array([lin(0xF8EED0), *[lin(c) * 0.72] * 6]), 0.9)
    for z in np.linspace(0.72, -0.95, 8):
        r = float(np.interp(z, [-0.95, -0.4, 0.2, 0.8], [0.38, 0.54, 0.58, 0.48]))
        y = float(np.interp(z, [-0.95, -0.35, 0.2, 0.8], [1.48, 1.5, 1.42, 1.54]))
        for a in (-1.15, -0.72, -0.25, 0.25, 0.72, 1.15):
            o = V(math.sin(a) * 1.08, math.cos(a), 0)
            placa(V(0, y, z + 0.06 * (abs(a) < 0.5)) + o * r, o, 0.14)
        for s in (-1, 1):
            b = V(s * r * 1.08, y - 0.02, z)
            G.tubo([b - V(s * 0.06, 0, 0), b + V(s * 0.22, 0.03, -0.05), b + V(s * 0.4, 0.05, -0.16)], [0.095, 0.06, 0.006], HUESO, 6, 3, 0.8, 0xA08858)
    for i, z in enumerate(np.linspace(-1.15, -2.3, 6)):
        y, r = float(np.interp(z, [-2.6, -2.0, -1.4, -0.8], [1.22, 1.28, 1.42, 1.5])), float(np.interp(z, [-2.6, -2.0, -1.4, -0.8], [0.12, 0.18, 0.28, 0.42]))
        for a in (-0.6, 0.6):
            o = V(math.sin(a), math.cos(a), 0)
            placa(V(0, y, z) + o * r, o, 0.11 - 0.01 * i)
    G.fijo = "cola3"
    for s in (-1, 1):
        G.bola((s * 0.17, 1.24, -2.78), (0.24, 0.17, 0.27), 0xB89A62, HUESO, 9, 6, 0.8)
    G.bola((0, 1.25, -3.02), (0.17, 0.14, 0.16), 0xB89A62, HUESO, 8, 5, 0.8)
    # An Anzu's fans of feathers on its forelegs and on its nape.
    for s, l in ((1, "d"), (-1, "i")):
        G.fijo = "d" + l
        for i in range(7):
            k = i / 6
            b = V(s * 0.58, 1.18 - 0.42 * k, 0.5)
            G.pluma(b, V(s * 0.8, 0.3 - 0.75 * k, -0.75), 0.85 - 0.25 * k, 0.17, 0x1F5A78, 0x6AD0D8 if i % 2 else 0xF0E0B0, V(s * 0.5, 0.8, 0.3), 0.18)
        G.fijo = None
        G.garras((s * 0.48, 0.07, 0.76), V(s * 0.1, 0, 1), 4, 0.42, 0.16, 0.15, 0x2A2018, None, f"d{l}2")
        G.garras((s * 0.44, 0.08, -0.52), V(s * 0.08, 0, 1), 3, 0.5, 0.2, 0.15, 0x2A2018, (OLIVA, 0.24), f"t{l}2")
    golpe = {**alzada(0.3, cuello=0.3), "quijada": (0.3, 0, 0), "cola3": (0, 0.5, 0)}
    return G, andares(0.34, 0.42, 0.22, golpe)


def selva():
    """The flooded forest's: a jaguar in a black caiman's armour, with a hoatzin's crest and wings, a pirarucu's red scales on its tail."""
    ORO, CREMA, NEGRO, CAIMAN, ROJO = 0xD89038, 0xF2E2BE, 0x1A1512, 0x2F3A30, 0xC43A2A
    G = Cuerpo(67)
    G.hueso("tronco", "raiz", (0, 1.15, -0.6))
    G.hueso("cuello", "tronco", (0, 1.5, 0.75))
    G.hueso("cabeza", "cuello", (0, 1.8, 1.15))
    G.hueso("quijada", "cabeza", (0, 1.62, 1.3))
    G.hueso("cola", "raiz", (0, 1.3, -0.95))
    G.hueso("cola2", "cola", (0, 1.15, -1.65))
    G.hueso("cola3", "cola2", (0, 1.0, -2.25))
    G.cadena("tronco", [(0, 1.38, 0.7), (0, 1.28, 0.1), (0, 1.32, -0.4)], [0.46, 0.44, 0.4], ORO, "torso", chato=0.95)
    G.cadena("raiz", [(0, 1.32, -0.4), (0, 1.33, -0.85)], [0.4, 0.38], ORO, "torso")
    G.cadena("cuello", [(0, 1.45, 0.7), (0, 1.78, 1.12)], [0.37, 0.29], ORO, "torso")
    G.cadena("cabeza", [(0, 1.88, 1.15), (0, 1.86, 1.42)], [0.31, 0.27], ORO, "cabeza", chato=1.06)
    G.cadena("cabeza", [(0, 1.8, 1.5), (0, 1.76, 1.72), (0, 1.73, 1.95)], [0.2, 0.185, 0.16], ORO, "morro", chato=1.15)
    G.cadena("quijada", [(0, 1.62, 1.35), (0, 1.5, 1.66), (0, 1.47, 1.86)], [0.15, 0.115, 0.1], CREMA, "quijada", chato=1.2)
    T = [(0, 1.32, -0.85), (0, 1.18, -1.45), (0, 1.02, -2.05), (0, 1.1, -2.75)]
    G.cadena(["cola", "cola2", "cola3"], T, [0.36, 0.26, 0.2, 0.07], CAIMAN, "cola", 12)
    for s, l in ((1, "d"), (-1, "i")):
        G.cadena("cabeza", [(s * 0.2, 2.12, 1.1), (s * 0.25, 2.18, 1.08)], [0.09, 0.07], ORO, "cabeza")
        G.pata("d" + l, [(s * 0.3, 1.2, 0.66), (s * 0.36, 0.9, 0.62), (s * 0.36, 0.62, 0.58), (s * 0.35, 0.32, 0.66), (s * 0.35, 0.11, 0.74)], [0.28, 0.21, 0.16, 0.14, 0.16], ORO, "pata")
        G.cadena("d" + l + "2", [(s * 0.35, 0.11, 0.74), (s * 0.35, 0.09, 0.9)], [0.16, 0.14], ORO, "pata", chato=1.2)
        G.pata("t" + l, [(s * 0.28, 1.25, -0.72), (s * 0.34, 0.92, -0.56), (s * 0.34, 0.68, -0.66), (s * 0.33, 0.36, -0.86), (s * 0.33, 0.12, -0.78)], [0.33, 0.26, 0.17, 0.12, 0.14], ORO, "pata")
        G.cadena("t" + l + "2", [(s * 0.33, 0.12, -0.78), (s * 0.33, 0.09, -0.62)], [0.14, 0.13], ORO, "pata", chato=1.2)
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])

    def pinta(p, n, c, z):
        pelo = np.clip(z["torso"] + z["pata"] + z["cabeza"], 0, 1)
        c = tinta(c, CREMA, suave(-0.3, -0.8, n[:, 1]) * (z["torso"] + z["cabeza"]) * 0.9)
        # A jaguar's rosettes: broken rings, with a dot inside; only dots on head and legs.
        d, borde, i = celdas(p, 0.31, 11)
        ang = np.sin(np.arctan2(p[:, 1] * 1.0, p[:, 2]) * 23 + i * 2.1)
        anillo = suave(0.07, 0.085, d) * suave(0.14, 0.125, d) * suave(-0.75, -0.45, ang)
        c = tinta(c, 0xB0682A, z["torso"] * suave(0.1, 0.08, d) * 0.6)
        c = tinta(c, NEGRO, np.clip(z["torso"] * (anillo + suave(0.035, 0.022, d)), 0, 1))
        d, borde, i = celdas(p, 0.17, 13)
        c = tinta(c, NEGRO, (z["pata"] + z["cabeza"] * 0.9) * suave(0.056, 0.042, d))
        c = tinta(c, CREMA, z["morro"] * np.clip(suave(1.84, 1.95, p[:, 2]) * suave(1.84, 1.78, p[:, 1]) + suave(1.74, 1.7, p[:, 1]), 0, 1))
        for q in (-1, 1):  # the pale marks over and under its eyes
            c = tinta(c, CREMA, z["cabeza"] * suave(0.1, 0.06, np.linalg.norm(p - V(q * 0.14, 2.07, 1.6), axis=1)) * 0.9)
        c = tinta(c, 0xE8A0A0, z["morro"] * suave(2.04, 2.08, p[:, 2]) * suave(1.74, 1.78, p[:, 1]))
        # The caiman's tail, with the pirarucu's red scales towards its end.
        d, borde, i = celdas(p, 0.11, 17)
        c = tinta(c, 0x59664A, z["cola"] * suave(0.03, 0.06, borde) * 0.6)
        c = tinta(c, ROJO, z["cola"] * suave(-1.5, -2.1, p[:, 2]) * suave(0.015, 0.045, borde))
        return tinta(c, 0x8A2A30, z["quijada"] * suave(0.4, 0.8, n[:, 1]) * 0.85)

    G.piel(pinta, 13000)
    G.ojos(0.155, 1.97, 1.63, 0.046, 0xB8E04A)
    colmillos(G, [(0.15, 1.64, 1.7), (0.12, 1.61, 2.0)], 0.15, 0.03)
    colmillos(G, [(0.11, 1.57, 1.68), (0.08, 1.54, 1.86)], 0.1, 0.022, False, "quijada")
    G.fijo = "cabeza"
    G.bola((0, 1.84, 2.07), (0.085, 0.055, 0.05), 0x7A3A3A, 0xC07070, 7, 5, 0.5)
    # The hoatzin's crest: a spiky fan of rufous plumes, and the blue round its eye.
    for i in range(11):
        k = i / 10
        a = (k - 0.5) * 1.5
        b = V(math.sin(a) * 0.17, 2.14, 1.22 - 0.25 * abs(a))
        G.pluma(b, V(math.sin(a) * 0.9, 1, -0.55), 0.62 - 0.1 * abs(a), 0.075, 0x8A3A1A, 0xF0B050, V(0, 0.3, 1), 0.12, 2)
    # The caiman's scutes: two rows that rise into one down its tail.
    E = curva([(0, 1.84, 0.72), (0, 1.76, 0.1), (0, 1.74, -0.5), (0, 1.66, -0.95), (0, 1.42, -1.5), (0, 1.2, -2.1), (0, 1.16, -2.7)], 26)
    G.fijo = None
    for i in range(26):
        k = i / 25
        for s in (-1, 1) if i < 17 else (0,):
            b = V(s * 0.17 * (1 - 0.5 * max(0, k - 0.35)), E[i][1] - (0.03 if s else 0), E[i][2])
            h = 0.15 + 0.1 * math.sin(min(1, k * 1.5) * math.pi / 2)
            G.pon([b + V(-0.05, -0.06, 0.1), b + V(0.05, -0.06, 0.1), b + V(0.05, -0.06, -0.1), b + V(-0.05, -0.06, -0.1), b + V(0, h, -0.09)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([lin(CAIMAN)] * 4 + [lin(0x8A9A6A)]), 0.9)
    # The wings, folded out: bronze and cream, as a hoatzin's.
    for s, l in ((1, "d"), (-1, "i")):
        G.hueso("ala-" + l, "tronco", (s * 0.3, 1.66, 0.45))
        G.fijo = "ala-" + l
        brazo = [V(s * 0.28, 1.64, 0.45), V(s * 0.75, 2.05, 0.3), V(s * 1.25, 2.3, 0.1), V(s * 1.6, 2.2, -0.12)]
        G.tubo(brazo, [0.11, 0.085, 0.06, 0.03], 0x6A3A1E, 7, 9)
        P = curva(brazo, 15)
        for i in range(15):
            k = i / 14
            d = V(s * (0.12 + 0.95 * k**1.6), -0.35 + 0.15 * k, -1)
            G.pluma(P[i], d, 1.0 + 0.6 * k, 0.3, 0x6A3A1E, 0x3F8A6A if i % 2 else 0xC07A34, V(s * 0.25, 1, 0), 0.14)
            G.pluma(P[i] + V(0, 0.035, 0.02), d, 0.55 + 0.15 * k, 0.27, 0xE8C888, 0xF6E8C0, V(s * 0.25, 1, 0), 0.1, 2)
        G.fijo = None
        G.garras((s * 0.35, 0.07, 0.95), V(s * 0.08, 0, 1), 4, 0.34, 0.12, 0.1, 0x241A14, None, f"d{l}2")
        G.garras((s * 0.33, 0.07, -0.58), V(s * 0.08, 0, 1), 4, 0.34, 0.11, 0.1, 0x241A14, None, f"t{l}2")
    return G, andares(0.42, 0.5, 0.2, {**alzada(0.38), "quijada": (0.3, 0, 0)})


def guardian_tierra():
    """The guardian of medium Earth: a colossal tyrannosaur that carries its land, moss and woods on its back, earth and roots for hide."""
    TIERRA, ARCILLA, MUSGO, HUESO, LUZ = 0x5A4634, 0xC09A68, 0x5E8A34, 0xEFE6C8, 0xD8FF7A
    G = Cuerpo(71)
    G.hueso("tronco", "raiz", (0, 2.1, 0))
    G.hueso("cuello", "tronco", (0, 2.5, 1.2))
    G.hueso("cabeza", "cuello", (0, 3.05, 1.75))
    G.hueso("quijada", "cabeza", (0, 2.86, 1.95))
    G.hueso("cola", "raiz", (0, 2.1, -0.7))
    G.hueso("cola2", "cola", (0, 2.1, -1.8))
    G.hueso("cola3", "cola2", (0, 2.1, -2.8))
    G.cadena("tronco", [(0, 2.12, 0.0), (0, 2.16, 0.65), (0, 2.32, 1.2)], [0.66, 0.7, 0.54], TIERRA, "torso", chato=0.9)
    G.cadena("raiz", [(0, 2.12, 0.0), (0, 2.12, -0.6)], [0.66, 0.56], TIERRA, "torso", chato=0.9)
    G.cadena("cuello", [(0, 2.4, 1.15), (0, 2.8, 1.55), (0, 3.1, 1.8)], [0.5, 0.42, 0.4], TIERRA, "torso", 6)
    G.cadena("cabeza", [(0, 3.2, 1.85), (0, 3.18, 2.25)], [0.44, 0.38], TIERRA, "cabeza")
    G.cadena("cabeza", [(0, 3.16, 2.3), (0, 3.1, 2.8), (0, 3.06, 3.2)], [0.33, 0.28, 0.23], TIERRA, "cabeza", chato=0.92)
    G.cadena("quijada", [(0, 2.84, 1.95), (0, 2.62, 2.45), (0, 2.56, 2.98)], [0.26, 0.19, 0.15], ARCILLA, "quijada", chato=1.15)
    G.cadena(["cola", "cola2", "cola3"], [(0, 2.12, -0.5), (0, 2.1, -1.4), (0, 2.08, -2.4), (0, 2.2, -3.4), (0, 2.45, -4.1)], [0.54, 0.4, 0.27, 0.15, 0.05], TIERRA, "cola", 14)
    for s, l in ((1, "d"), (-1, "i")):
        G.pata("t" + l, [(s * 0.42, 2.05, -0.15), (s * 0.58, 1.55, 0.2), (s * 0.58, 1.2, 0.22), (s * 0.56, 0.55, -0.3), (s * 0.56, 0.16, -0.1)], [0.58, 0.46, 0.3, 0.19, 0.2], TIERRA, "pata")
        G.pata("d" + l, [(s * 0.4, 2.0, 1.2), (s * 0.5, 1.8, 1.42), (s * 0.5, 1.72, 1.52), (s * 0.48, 1.72, 1.72)], [0.16, 0.11, 0.085, 0.07], TIERRA, "pata")
        G.huesos["d" + l] = ("tronco", G.huesos["d" + l][1])

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.26, 7)
        cuerpo = z["torso"] + z["cola"] + z["cabeza"] + z["pata"]
        c = tinta(c, 0x6E5A44, suave(0.02, 0.09, borde) * 0.7)
        c = tinta(c, 0x2A2018, suave(0.035, 0.0, borde) * 0.7)
        c = tinta(c, ARCILLA, suave(-0.3, -0.8, n[:, 1]) * (z["torso"] + z["cola"] + z["cabeza"]) * 0.85)
        # The moss of its back, that runs down its sides in tongues.
        m = n[:, 1] + 0.28 * np.sin(p[:, 2] * 5.3) * np.sin(p[:, 2] * 2.1 + p[:, 0] * 3)
        c = tinta(c, MUSGO, suave(0.25, 0.6, m) * cuerpo)
        c = tinta(c, 0x86B048, suave(0.7, 1.0, m) * suave(0.05, 0.1, borde) * cuerpo * 0.6)
        return tinta(c, 0x8A2A30, z["quijada"] * suave(0.35, 0.8, n[:, 1]) * 0.9)

    G.piel(pinta, 9000)
    G.ojos(0.27, 3.4, 2.38, 0.075, LUZ)
    colmillos(G, [(0.23, 2.97, 2.4), (0.22, 2.93, 2.85), (0.13, 2.9, 3.25)], 0.2, 0.045)
    colmillos(G, [(0.19, 2.7, 2.35), (0.15, 2.66, 2.75), (0.08, 2.66, 3.05)], 0.14, 0.035, False, "quijada")
    G.fijo = "cabeza"
    for s in (-1, 1):  # the crests over its eyes, of stone
        G.tubo([(s * 0.16, 3.46, 2.62), (s * 0.28, 3.56, 2.42), (s * 0.36, 3.6, 2.1)], [0.05, 0.1, 0.03], 0x8A7A62, 6, 5, 0.8)
        for i in range(4):
            b = V(s * 0.12, 3.42 - 0.035 * i, 2.5 + 0.17 * i)
            G.tubo([b, b + V(s * 0.02, 0.1, -0.03)], [0.06, 0.01], 0x8A7A62, 5, 2, 0.8)
    G.fijo = None

    def conifera(p, h):
        p = V(*p)
        G.tubo([p - V(0, 0.08, 0), p + V(0, h * 0.9, 0)], [h * 0.055, h * 0.02], 0x4A3020, 5, 2, 0.7)
        for i in range(4):
            k = i / 3
            y, r = h * (0.24 + 0.52 * k), h * (0.27 - 0.17 * k)
            aro = [p + V(math.cos(a) * r * (1 if j % 2 else 0.74), y, math.sin(a) * r * (1 if j % 2 else 0.74)) for j, a in enumerate(np.arange(10) / 10 * TAU)]
            G.pon([p + V(0, y + h * 0.33, 0), *aro], [(0, 1 + (j + 1) % 10, 1 + j) for j in range(10)], np.array([lin(0x6FA04A), *[lin(0x1E4A2A)] * 10]), 0.9)

    def helecho(p, r, n=8):
        p = V(*p)
        for i in range(n):
            a = i / n * TAU + p[2] * 7
            G.pluma(p, V(math.cos(a), 0.75, math.sin(a)), r, r * 0.32, 0x2E6A2A, 0x9CC850, V(0, 1, 0), 0.5, 2)

    def magnolia(p, r):
        p = V(*p)
        for q, n, e in ((1.0, 7, 0.35), (0.65, 5, 1.1)):
            for i in range(n):
                a = i / n * TAU + e
                G.pluma(p, V(math.cos(a), e, math.sin(a)), r * q, r * 0.55, 0xF0B8C8, 0xFFF6EE, V(0, 1, 0), -0.15, 2)
        G.bola(p + V(0, r * 0.12, 0), (r * 0.16, r * 0.22, r * 0.16), 0xC8A030, 0xF0D860, 6, 4, 0.8)

    # Its wood: taller over its hips, smaller towards its neck and its tail.
    for x, z, h in ((0.0, 0.35, 1.5), (-0.34, 0.0, 1.15), (0.33, -0.2, 1.3), (0.02, -0.5, 1.05), (0.36, 0.55, 0.85), (-0.34, 0.72, 0.95), (0.05, 0.98, 0.75), (0.0, -1.0, 0.8), (0.12, -1.5, 0.55)):
        r = float(np.interp(z, [-1.5, -0.5, 0.0, 0.65, 1.2], [0.39, 0.54, 0.66, 0.7, 0.54]))
        y = float(np.interp(z, [-1.5, 0.0, 0.65, 1.2], [2.1, 2.12, 2.16, 2.34]))
        G.fijo = "tronco" if z > 0.1 else "raiz" if z > -0.7 else "cola"
        conifera((x, y + math.sqrt(max(0.01, r * r - x * x)) - 0.03, z), h)
    G.fijo = None
    for x, y, z, r in ((0.44, 2.58, 0.2, 0.42), (-0.46, 2.6, 0.4, 0.45), (-0.4, 2.5, -0.5, 0.38), (0.34, 2.45, -0.75, 0.36), (0.28, 2.85, 1.22, 0.34), (-0.25, 2.95, 1.3, 0.34), (0, 2.42, -1.9, 0.3), (0, 2.33, -2.5, 0.24), (0, 2.34, -3.1, 0.18)):
        helecho((x, y, z), r)
    G.fijo = "cabeza"
    for x, y, z, r in ((0.0, 3.62, 1.8, 0.3), (0.2, 3.55, 1.62, 0.22), (-0.2, 3.56, 1.66, 0.24)):
        magnolia((x, y, z), r)
    G.fijo = None
    # Roots that run down its thighs, and its claws.
    for s, l in ((1, "d"), (-1, "i")):
        G.fijo = "t" + l
        for i in range(3):
            x = 0.86 + 0.05 * i
            z0 = -0.25 + 0.3 * i
            G.tubo([(s * (x - 0.16), 2.3, z0), (s * (x + 0.06), 1.95, z0 + 0.06), (s * (x + 0.08), 1.6, z0 + 0.02), (s * (x - 0.02), 1.3, z0 + 0.12)], [0.07, 0.06, 0.045, 0.01], 0x7A5A3A, 5, 7, 0.7)
        G.fijo = None
        G.garras((s * 0.56, 0.11, 0.0), V(s * 0.08, 0, 1), 3, 0.5, 0.3, 0.2, 0x2A2018, (TIERRA, 0.42), f"t{l}2")
        G.garras((s * 0.48, 1.7, 1.74), V(s * 0.05, -0.5, 1), 2, 0.4, 0.14, 0.08, 0x2A2018, None, f"d{l}2")
    # It roars, its body low and its tail high.
    golpe = {"tronco": (0.12, 0, 0), "cuello": (-0.45, 0, 0), "cabeza": (0.15, 0, 0), "quijada": (0.45, 0, 0), "cola": (0.15, 0, 0), "di": (-0.5, 0, 0), "dd": (-0.5, 0, 0)}
    return G, andares(0.5, 0.6, 0.12, golpe)


HECHAS = {"quimera-sabana": sabana, "quimera-polo-dragon": polo, "quimera-karakorum": karakorum, "quimera-reino": reino, "quimera-fondo": fondo, "quimera-oasis": oasis, "quimera-earth-medium": tierra, "quimera-selva": selva, "tiranosaurio-colosal": guardian_tierra}

if __name__ == "__main__":
    for k in sys.argv[1:] or HECHAS:
        G, poses = HECHAS[k]()
        n, b, t = G.guarda(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), poses)
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.1f} × {t[1]:.1f} × {t[2]:.1f} m", flush=True)
