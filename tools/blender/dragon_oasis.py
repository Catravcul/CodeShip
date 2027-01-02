"""EL DRAGÓN DEL OASIS (docs/design/oasis.md, lámina 1000004008 de Berón): el guardián del santuario subterráneo, hecho con código.

    pip install numpy scipy scikit-image
    python3 tools/blender/dragon_oasis.py            # → public/modelos/dragon-oasis.glb
    python3 tools/blender/dragon_oasis.py ligero     # → public/modelos/guerra/dragon-oasis.glb.gz (guerras y miniatura)

Metros de la lámina (la cabeza mide 28 cm de alto): x a su lado, y arriba, z hacia delante; en reposo va estirado, con la cola
recta, y son sus huesos los que lo enroscan (src/adapters/three/dragon-oasis.ts). La piel sale de cápsulas fundidas
(marching cubes) y las facetas de mineral, las placas del vientre y el musgo se le dan después, en sus vértices y colores.
"""
import gzip
import json
import math
import os
import struct
import sys

import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

#: 1, the model for its sanctuary; under 1, the light one for the wars: fewer sides, fewer tufts.
DETALLE = 1
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
TAU = math.tau


def V(*a):
    return np.array(a, float)


def lin(h):
    s = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255
    return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)


def uni(v):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def curva(ps, n):
    """Catmull-Rom through `ps`, n + 1 points."""
    ps = [np.asarray(p, float) for p in ps]
    q = [2 * ps[0] - ps[1], *ps, 2 * ps[-1] - ps[-2]]
    out = []
    for i in range(n + 1):
        u = i / n * (len(ps) - 1)
        k = min(int(u), len(ps) - 2)
        t = u - k
        a, b, c, d = q[k : k + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(out)


LILA, ROSA, GRIS, CREMA = lin(0xA08A98), lin(0xC99A98), lin(0x6E6474), lin(0xD9C295)
SURCO, OCRE = lin(0x4A3A40), lin(0xA98A58)
MUSGO = [lin(c) for c in (0x5C5A22, 0x77743A, 0x3F4218, 0x8D8644, 0x68501F)]
HEBRA, HEBRA2, MEMBRANA, NERVIO = lin(0xC98E80), lin(0xF0D4B0), lin(0xC98A86), lin(0xE3BC94)

# ── Its skeleton ────────────────────────────────────────────────────────────────────────────────────────────────────────
COLAS = 22
LARGO_COLA = 3.95
COLA0 = V(0, 0.69, -0.28)
#: The line of its back, from the hips to the head: where each bone of the spine starts, and how thick it is there.
ESPINA = [("cadera", V(0, 0.71, 0.0), 0.19), ("vientre", V(0, 0.72, 0.42), 0.185), ("pecho", V(0, 0.72, 0.86), 0.225), ("cuello", V(0, 0.8, 1.32), 0.2), ("cuello2", V(0, 0.99, 1.56), 0.135), ("cuello3", V(0, 1.17, 1.72), 0.118), ("cabeza", V(0, 1.31, 1.86), 0.12)]

HUESOS = {"raiz": (None, V(0, 0.71, 0.0))}


def hueso(n, padre, p):
    HUESOS[n] = (padre, np.asarray(p, float))


hueso("cadera", "raiz", ESPINA[0][1])
hueso("vientre", "raiz", ESPINA[1][1])
for a, b in zip(ESPINA[1:], ESPINA[2:]):
    hueso(b[0], a[0], b[1])
hueso("quijada", "cabeza", (0, 1.262, 1.93))
for i in range(COLAS):
    hueso(f"cola{i + 1}", f"cola{i}" if i else "cadera", COLA0 + V(0, -0.02 * math.sin(i / COLAS * math.pi), -LARGO_COLA * i / COLAS))
DEL = [V(0.13, 0.7, 1.2), V(0.25, 0.6, 1.14), V(0.33, 0.45, 1.0), V(0.345, 0.27, 1.1), V(0.35, 0.09, 1.2), V(0.355, 0.05, 1.28)]
TRAS = [V(0.1, 0.68, 0.0), V(0.24, 0.6, 0.08), V(0.33, 0.46, 0.17), V(0.355, 0.32, -0.02), V(0.36, 0.2, -0.17), V(0.365, 0.07, -0.09)]
for s, l in ((1, "_der"), (-1, "_izq")):
    e = V(s, 1, 1)
    hueso("muslo_del" + l, "pecho", DEL[1] * e)
    hueso("canilla_del" + l, "muslo_del" + l, DEL[2] * e)
    hueso("pie_del" + l, "canilla_del" + l, DEL[4] * e)
    hueso("muslo_tras" + l, "cadera", TRAS[1] * e)
    hueso("canilla_tras" + l, "muslo_tras" + l, TRAS[2] * e)
    hueso("pie_tras" + l, "canilla_tras" + l, TRAS[4] * e)
    hueso("ala_brazo" + l, "pecho", V(s * 0.15, 0.89, 1.16))
    hueso("ala_mano" + l, "ala_brazo" + l, V(s * 0.31, 1.12, 1.0))
    hueso("hebra_a" + l, "cabeza", V(s * 0.05, 1.41, 1.86))
    hueso("hebra_b" + l, "hebra_a" + l, V(s * 0.16, 1.56, 1.6))
    hueso("hebra_c" + l, "cabeza", V(s * 0.09, 1.3, 1.84))
    hueso("hebra_d" + l, "hebra_c" + l, V(s * 0.3, 1.3, 1.6))
NOMBRES = list(HUESOS)
IX = {n: i for i, n in enumerate(NOMBRES)}

PUNTA = V(0, HUESOS[f"cola{COLAS}"][1][1], COLA0[2] - LARGO_COLA)
#: The whole spine as one line from the tip of its tail to its muzzle, and the bone that holds each stretch.
JUNTAS = np.array([PUNTA] + [HUESOS[f"cola{i}"][1] for i in range(COLAS, 0, -1)] + [p for _, p, _ in ESPINA] + [V(0, 1.27, 2.4)])
DUENOS = [f"cola{i}" for i in range(COLAS, 0, -1)] + ["cadera"] + [n for n, _, _ in ESPINA]


def pesos_espina(p):
    """Each bone of the spine holds its stretch and shares its ends with its neighbours; the head is stiff."""
    n = len(DUENOS)
    mejor = np.full(len(p), np.inf)
    s = np.zeros(len(p))
    for i in range(n):
        a, d = JUNTAS[i], JUNTAS[i + 1] - JUNTAS[i]
        t = np.clip((p - a) @ d / (d @ d), 0, 1)
        q = np.linalg.norm(p - a - t[:, None] * d, axis=1)
        m = q < mejor
        s[m] = (i + t)[m]
        mejor = np.minimum(mejor, q)
    s = np.clip(s, 0.5, n - 0.5)
    W = np.zeros((len(p), len(NOMBRES)))
    for i, h in enumerate(DUENOS):
        W[:, IX[h]] += np.clip(1.0 - np.abs(s - (i + 0.5)), 0, 1)
    cab = suave(n - 1.25, n - 0.95, s)[:, None]
    W = W * (1 - cab)
    W[:, IX["cabeza"]] += cab[:, 0]
    return W


# ── Flesh ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
class Carne:
    """Capsules (from a to b, radii ra to rb, `chato`: how wide for its height) in strands; each strand melts into the skin of
    those before it over `funde` m, and only by their seam, so a toe stays a toe."""

    def __init__(self, funde=0.05):
        self.k = []
        self.hilos = []
        self.funde = funde

    def cap(self, a, b, ra, rb, hueso=None, chato=1.0, funde=None):
        self.k.append((np.asarray(a, float), np.asarray(b, float), ra, rb, hueso, chato))
        self.hilos.append(([len(self.k) - 1], funde or self.funde))

    def hilo(self, ps, rs, hueso=None, n=None, chato=1.0, funde=None):
        P = curva(ps, n or (len(ps) - 1) * 4)
        R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(rs)), rs)
        o = len(self.k)
        for i in range(len(P) - 1):
            self.k.append((P[i], P[i + 1], R[i], R[i + 1], hueso, chato))
        self.hilos.append((list(range(o, len(self.k))), funde or self.funde))

    @staticmethod
    def dist(k, p):
        a, b, ra, rb, _, ch = k
        e = V(1 / ch, 1, 1)
        q, a, b = p * e, a * e, b * e
        d = b - a
        t = np.clip((q - a) @ d / max(1e-9, d @ d), 0, 1)
        return np.linalg.norm(q - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)

    def piel(self, voxel):
        lo = np.min([np.minimum(k[0], k[1]) - max(k[2], k[3]) * max(1, k[5]) for k in self.k], 0) - 0.1
        hi = np.max([np.maximum(k[0], k[1]) + max(k[2], k[3]) * max(1, k[5]) for k in self.k], 0) + 0.1
        ejes = [np.arange(a, b, voxel) for a, b in zip(lo, hi)]
        D = np.full([len(e) for e in ejes], 0.2, np.float32)
        for ks, funde in self.hilos:
            # Each strand in the box it reaches.
            E = np.full(D.shape, 0.2, np.float32) if len(ks) > 1 else None
            caja = []
            for i in ks:
                k = self.k[i]
                m = max(k[2], k[3]) * max(1, k[5]) + funde + 0.03
                r = tuple(slice(*np.searchsorted(e, (min(k[0][q], k[1][q]) - m, max(k[0][q], k[1][q]) + m))) for q, e in enumerate(ejes))
                p = np.stack(np.meshgrid(*[e[q] for e, q in zip(ejes, r)], indexing="ij"), -1)
                d = self.dist(k, p).astype(np.float32)
                if E is None:
                    self._funde(D, r, d, funde)
                else:
                    E[r] = np.minimum(E[r], d)
                    caja.append(r)
            if E is not None:
                r = tuple(slice(min(c[q].start for c in caja), max(c[q].stop for c in caja)) for q in range(3))
                self._funde(D, r, E[r], funde)
        v, f, n, _ = marching_cubes(D, 0.0, spacing=(voxel,) * 3)
        return v + lo, f[:, ::-1] if self._dentro(v, f) else f

    @staticmethod
    def _funde(D, r, d, k):
        a = D[r]
        h = np.maximum(k - np.abs(a - d), 0) / k
        D[r] = np.minimum(a, d) - h * h * k * 0.25

    @staticmethod
    def _dentro(v, f):
        c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        return np.einsum("ij,ij->i", v[f[:, 0]], c).sum() < 0

    def cerca(self, p, que):
        """The melted distance to the capsules `que` accepts."""
        S = np.full(len(p), 1e-12)
        for k in self.k:
            if que(k):
                S += np.exp(-np.maximum(self.dist(k, p), -0.2) / 0.03)
        return S


def normales(v, f):
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    n = np.zeros_like(v)
    for j in range(3):
        np.add.at(n, f[:, j], c)
    return uni(n)


def cuerpo():
    G = Carne()
    P = [PUNTA, V(0, 0.665, -3.3), V(0, 0.65, -2.5), V(0, 0.64, -1.7), V(0, 0.655, -0.95), COLA0 + V(0, 0, 0.0), V(0, 0.72, 0.05), V(0, 0.735, 0.4), V(0, 0.73, 0.78), V(0, 0.7, 1.1), V(0, 0.76, 1.33), V(0, 0.92, 1.5), V(0, 1.1, 1.64), V(0, 1.25, 1.77), V(0, 1.325, 1.88)]
    R = [0.012, 0.045, 0.082, 0.118, 0.152, 0.178, 0.185, 0.165, 0.195, 0.245, 0.215, 0.158, 0.125, 0.115, 0.112]
    G.hilo(P, R, "espina", 70, 0.96)
    # Haunches and shoulders.
    for s in (1, -1):
        e = V(s, 1, 1)
        G.hilo([q * e for q in DEL[:3]], [0.125, 0.115, 0.07], "muslo_del", 5)
        G.hilo([DEL[2] * e, (DEL[2] * 0.6 + DEL[3] * 0.4) * e + V(s * 0.012, 0, 0), DEL[3] * e, DEL[4] * e], [0.066, 0.068, 0.05, 0.044], "canilla_del", 6)
        G.cap(DEL[2] * e + V(0, 0.01, -0.02), DEL[2] * e + V(0, 0.02, -0.07), 0.05, 0.018, "canilla_del", funde=0.02)
        G.hilo([DEL[4] * e, DEL[5] * e], [0.05, 0.05], "pie_del", 2, 1.2)
        G.hilo([q * e for q in TRAS[:3]], [0.15, 0.145, 0.082], "muslo_tras", 5)
        G.hilo([TRAS[2] * e, (TRAS[2] * 0.6 + TRAS[3] * 0.4) * e, TRAS[3] * e, TRAS[4] * e], [0.076, 0.076, 0.052, 0.042], "canilla_tras", 6)
        G.hilo([TRAS[4] * e, TRAS[5] * e, TRAS[5] * e + V(0, -0.015, 0.07)], [0.045, 0.046, 0.046], "pie_tras", 4, 1.2)
        # Toes: four forward and a spur behind, knuckled.
        for base, h, n in ((DEL[5] * e, "pie_del", 4), (TRAS[5] * e + V(0, -0.015, 0.07), "pie_tras", 4)):
            for i in range(n):
                a = (i - 1.5) * 0.36 + s * 0.12
                d = V(math.sin(a), 0, math.cos(a))
                l = 0.13 if i in (1, 2) else 0.105
                q = base + d * 0.03
                G.hilo([q + V(0, 0.005, 0), q + d * l * 0.5 + V(0, 0.028, 0), q + d * l + V(0, -0.012, 0)], [0.031, 0.027, 0.019], h, 4, funde=0.016)
                G.cap(q + d * l * 0.52 + V(0, 0.03, 0), q + d * l * 0.56 + V(0, 0.032, 0), 0.031, 0.028, h, funde=0.01)
            G.hilo([base + V(0, 0.01, -0.03), base + V(s * -0.03, 0.0, -0.1)], [0.028, 0.016], h, 2, funde=0.02)
    # The head but its jaw: a long wedge, brow ridges, cheeks, the bridge of its nose.
    c = "cabeza"
    G.hilo([(0, 1.35, 1.86), (0, 1.36, 1.97), (0, 1.33, 2.08)], [0.108, 0.105, 0.083], c, 5, 0.95)
    G.hilo([(0, 1.33, 2.06), (0, 1.3, 2.2), (0, 1.268, 2.34), (0, 1.252, 2.42)], [0.078, 0.057, 0.046, 0.04], c, 7, 1.05, funde=0.04)
    G.cap((0, 1.375, 2.05), (0, 1.305, 2.32), 0.03, 0.022, c, funde=0.03)
    for s in (1, -1):
        G.hilo([(s * 0.05, 1.425, 1.93), (s * 0.082, 1.412, 2.04), (s * 0.058, 1.362, 2.15)], [0.026, 0.03, 0.014], c, 5, funde=0.018)
        G.hilo([(s * 0.075, 1.3, 1.9), (s * 0.08, 1.292, 2.02), (s * 0.055, 1.275, 2.16)], [0.056, 0.047, 0.026], c, 4, funde=0.03)
        G.cap((s * 0.024, 1.275, 2.4), (s * 0.026, 1.282, 2.375), 0.021, 0.018, c, funde=0.014)
    return G


def quijada():
    G = Carne(0.03)
    G.hilo([(0, 1.235, 1.88), (0, 1.232, 2.02), (0, 1.222, 2.2), (0, 1.222, 2.38)], [0.066, 0.05, 0.034, 0.024], "quijada", 8, 1.15)
    for s in (1, -1):
        G.hilo([(s * 0.066, 1.252, 1.9), (s * 0.06, 1.246, 2.04), (s * 0.034, 1.234, 2.22), (s * 0.016, 1.228, 2.36)], [0.03, 0.026, 0.02, 0.016], "quijada", 7)
    return G


def celdas(p, tam, az):
    """For each point: how far it is from its facet's seed, how near the line between two of them, and which one it is."""
    lo, hi = p.min(0) - tam, p.max(0) + tam
    g = np.stack(np.meshgrid(*[np.arange(a, b, tam) for a, b in zip(lo, hi)], indexing="ij"), -1).reshape(-1, 3)
    g = g + az.uniform(-0.42, 0.42, g.shape) * tam
    d, i = cKDTree(g).query(p, 2)
    return d[:, 0], d[:, 1] - d[:, 0], i[:, 0], g


class Modelo:
    """Its meshes by material: positions, colours and weights, gathered."""

    def __init__(self):
        self.t = {}
        self.az = np.random.default_rng(4)

    def pon(self, mat, v, f, c, w, n=None):
        v = np.asarray(v, float).reshape(-1, 3)
        c = np.broadcast_to(np.asarray(c, float), v.shape)
        f = np.asarray(f, int).reshape(-1, 3)
        self.t.setdefault(mat, []).append((v, f, c, np.broadcast_to(w, (len(v), len(NOMBRES))), n if n is not None else normales(v, f)))

    def malla(self, mat, filas, c, w, cierra=False):
        P = np.asarray(filas, float)
        a, b, _ = P.shape
        f = []
        for i in range(a - 1):
            for j in range(b if cierra else b - 1):
                p, q = i * b + j, i * b + (j + 1) % b
                f += [(p, q, q + b), (p, q + b, p + b)]
        c = np.asarray(c, float)
        if c.ndim == 2 and len(c) == a:
            c = np.repeat(c, b, 0)
        w = np.asarray(w, float)
        if w.ndim == 2 and len(w) == a:
            w = np.repeat(w, b, 0)
        self.pon(mat, P, f, c.reshape(-1, 3) if c.size > 3 else c, w)

    def tubo(self, mat, P, r, c, c2, w, lados=6):
        P = np.asarray(P, float)
        k = np.linspace(0, 1, len(P))
        R = np.interp(k, np.linspace(0, 1, len(r)), r)
        T = uni(np.gradient(P, axis=0))
        u = uni(np.cross(T[0], V(0.13, 0.21, 0.97)))
        filas = []
        for i, p in enumerate(P):
            u = uni(u - T[i] * (u @ T[i]))
            q = np.cross(T[i], u)
            a = np.arange(lados) / lados * TAU
            filas.append(p + (np.cos(a)[:, None] * u + np.sin(a)[:, None] * q) * R[i])
        self.malla(mat, filas, c * (1 - k[:, None]) + c2 * k[:, None], w, True)


def w1(n):
    w = np.zeros(len(NOMBRES))
    w[IX[n]] = 1
    return w


def hebra(M, b, d, largo, r, w, onda=0.13, rizo=0.5, arriba=V(0, 1, 0), n=16, c=HEBRA, c2=HEBRA2, lados=5):
    """A tendril: it leaves along `d`, sways once and ends in a curl towards `arriba`. `w`: one bone's weights, or (from, to) along it."""
    if DETALLE < 1:
        n, lados, r = max(6, n // 3), 3, r * 1.25
    d, arriba = uni(d), uni(arriba)
    u = uni(np.cross(d, arriba))
    k = np.linspace(0, 1, n)
    ang = rizo * (np.maximum(0, k - 0.62) / 0.38) ** 1.5 * 5.6 + onda * np.sin(k * 6.0)
    pasos = (np.cos(ang)[:, None] * d + np.sin(ang)[:, None] * arriba + (0.35 * onda * np.cos(k * 4.4))[:, None] * u) * (largo / (n - 1))
    pasos *= np.where(k > 0.75, 0.62, 1.08)[:, None]
    P = np.asarray(b, float) + np.concatenate([np.zeros((1, 3)), np.cumsum(pasos[:-1], 0)])
    W = w if not isinstance(w, tuple) else np.outer(1 - suave(0.1, 0.7, k), w[0]) + np.outer(suave(0.1, 0.7, k), w[1])
    M.tubo("piel", P, [r, r * 0.8, r * 0.62, r * 0.45, r * 0.22], c, c2, W, lados)
    return P


def fronda(M, b, d, largo, ancho, w, arriba, c=MEMBRANA, c2=HEBRA2, dientes=4, cae=0.35):
    """A fin of skin: a spine that bends back with a ragged web on one side of it."""
    d, arriba = uni(d), uni(arriba)
    k = np.linspace(0, 1, 9 if DETALLE == 1 else 4)
    c2 = c * 0.55 + c2 * 0.45
    eje = np.asarray(b, float) + np.outer(k * largo, d) + np.outer(-cae * largo * k * k, arriba)
    ala = ancho * np.sin(np.clip(k * 1.25, 0, 1) * math.pi * 0.62) * (1 - k**3) * (0.72 + 0.28 * np.abs(np.cos(k * dientes * math.pi)))
    lado = uni(np.cross(d, arriba)) * 0.25 - arriba
    filas = np.stack([eje, eje + np.outer(ala * 0.55, lado), eje + np.outer(ala, lado * 1.0 - d * 0.35)], 1)
    q = np.stack([np.outer(1 - k, NERVIO) + np.outer(k, c2), np.outer(1 - k, c) + np.outer(k, c2 * 0.9), np.outer(1 - k, c * 0.8) + np.outer(k, c2 * 0.8)], 1)
    M.malla("membrana", filas, q, w)
    if DETALLE == 1:
        M.tubo("piel", eje, [0.006 + largo * 0.018, 0.004 + largo * 0.008, 0.002], NERVIO, c2, w, 4)


def bajo_piel(v, n):
    """What is belly: the underside of trunk, neck and tail, and the front of its chest and throat."""
    z = v[:, 2]
    frente = suave(1.18, 1.42, z)
    abajo = suave(-0.3, -0.72, n[:, 1]) * (1 - frente) + frente * suave(0.12, -0.35, n[:, 1] - 0.9 * n[:, 2] + 0.55)
    dentro = suave(0.17, 0.1, np.abs(v[:, 0]) - 0.02 * suave(0.6, 1.1, z)) * suave(-4.0, -3.0, z)
    return np.clip(abajo * dentro, 0, 1)


def mengua(v, f, caras):
    """The same skin in fewer triangles (Blender's own decimation: pip install bpy)."""
    import bpy

    me = bpy.data.meshes.new("piel")
    me.from_pydata(v.tolist(), [], f.tolist())
    ob = bpy.data.objects.new("piel", me)
    bpy.context.collection.objects.link(ob)
    ob.modifiers.new("menos", "DECIMATE").ratio = min(1, caras / len(f))
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    ev.calc_loop_triangles()
    q = np.array([w.co[:] for w in ev.vertices])
    g = np.array([t.vertices[:] for t in ev.loop_triangles])
    bpy.data.objects.remove(ob)
    return q, g


def hacer(voxel=0.0145):
    M = Modelo()
    az = M.az
    G = cuerpo()
    v, f = G.piel(voxel)
    n0 = normales(v, f)
    es = G.cerca(v, lambda k: k[4] in ("espina", "cabeza"))
    W = pesos_espina(v) * es[:, None]
    for l, s in (("_der", 1), ("_izq", -1)):
        for h in ("muslo_del", "canilla_del", "pie_del", "muslo_tras", "canilla_tras", "pie_tras"):
            W[:, IX[h + l]] += G.cerca(v, lambda k: k[4] == h and k[0][0] * s > 0) * (v[:, 0] * s > 0)
    W /= W.sum(1, keepdims=True)
    pata = sum(W[:, IX[h + l]] for l in ("_der", "_izq") for h in ("muslo_del", "canilla_del", "pie_del", "muslo_tras", "canilla_tras", "pie_tras"))
    cabeza = suave(1.8, 1.95, v[:, 2]) * suave(1.12, 1.2, v[:, 1])
    vientre = bajo_piel(v, n0) * (1 - np.clip(pata * 1.4, 0, 1)) * (1 - cabeza)
    # Facets of mineral: each one a plane a little turned, with a groove round it.
    d1, b1, i1, g1 = celdas(v * V(1, 1, 0.62), 0.082, az)
    d2, b2, i2, g2 = celdas(v, 0.042, az)
    fino = np.clip(cabeza + suave(0.42, 0.2, v[:, 1]) * pata + suave(-1.8, -3.2, v[:, 2]), 0, 1)
    giro = az.uniform(-1, 1, (len(g1), 3))
    giro2 = az.uniform(-1, 1, (len(g2), 3))
    plano1 = np.einsum("ij,ij->i", v * V(1, 1, 0.62) - g1[i1], giro[i1]) * 0.42 - 0.004 * suave(0.01, 0.0, b1)
    plano2 = np.einsum("ij,ij->i", v - g2[i2], giro2[i2]) * 0.3 - 0.002 * suave(0.006, 0.0, b2)
    grosor = np.clip(suave(-4.2, -2.4, v[:, 2]), 0.15, 1)
    alza = (plano1 * (1 - fino) + plano2 * (0.45 + 0.55 * fino)) * grosor * (1 - vientre) * (1 - 0.55 * cabeza)
    # Plates of the belly, each over the next one.
    s = np.where(v[:, 2] > 1.2, v[:, 2] * 0.35 + v[:, 1] * 1.15, v[:, 2])
    paso = np.where(v[:, 2] > 1.2, 0.062, 0.075)
    q = (s / paso + 0.8 * np.abs(v[:, 0])) % 1
    alza += vientre * grosor * (0.013 * q - 0.004 - 0.008 * suave(0.12, 0.0, q))
    v = v + n0 * alza[:, None]
    n = normales(v, f)
    # Its colours: marbled lilac, rose and grey; cream below; olive under the moss; rose at the muzzle.
    t = az.random(len(g1))[i1]
    t2 = az.random(len(g2))[i2]
    c = np.outer(1 - t, LILA) + np.outer(t, LILA * 0.55 + ROSA * 0.45)
    c = c + (GRIS - c) * (0.75 * suave(0.62, 0.9, t2) + 0.25 * suave(0.4, 0.1, t))[:, None]
    c = c + (ROSA - c) * (0.6 * suave(0.35, 0.1, t2))[:, None]
    c = c * (0.86 + 0.28 * az.random(len(g2))[i2])[:, None]
    c = c + (ROSA * 1.02 - c) * (0.55 * cabeza * suave(1.95, 2.35, v[:, 2]) + 0.25 * cabeza)[:, None]
    ocre = 0.35 * suave(0.7, 0.95, az.random(len(g1))[i1]) * (1 - vientre)
    c = c + (OCRE - c) * ocre[:, None]
    linea = np.maximum(suave(0.012, 0.001, b1) * (1 - fino), suave(0.006, 0.0005, b2) * 0.75)
    c = c + (SURCO - c) * (0.42 * linea * (1 - vientre))[:, None]
    # (a paler vein along some of the grooves)
    c = c + (CREMA - c) * (0.35 * suave(0.03, 0.016, b1) * suave(0.012, 0.018, b1) * (1 - vientre))[:, None]
    placa = CREMA * (0.8 + 0.3 * q)[:, None]
    placa = placa + (OCRE * 0.6 - placa) * (0.75 * suave(0.16, 0.0, q))[:, None]
    c = c + (placa - c) * vientre[:, None]
    # How much moss grows on it: along the whole back, thick on the nape and the shoulders.
    lomo = suave(0.45, 0.9, n0[:, 1] + 0.25 * suave(1.3, 1.5, v[:, 2]) * -n0[:, 2]) * (1 - np.clip(pata * 1.2, 0, 1)) * (1 - suave(1.86, 1.98, v[:, 2]))
    mancha = 0.55 + 0.45 * np.sin(v[:, 2] * 9 + 3 * np.sin(v[:, 2] * 4.1)) * np.cos(v[:, 0] * 14)
    musgo = np.clip(lomo * (0.55 + 0.6 * mancha), 0, 1)
    c = c + (MUSGO[2] - c) * (0.9 * musgo)[:, None]
    # Hollows darker, ridges lighter (what the plate's light does).
    c = c * (1 + 13 * np.clip(alza, -0.02, 0.02))[:, None]
    # The nostrils and the line of the lips.
    for sx in (1, -1):
        c = c * (1 - 0.85 * suave(0.016, 0.007, np.linalg.norm(v - V(sx * 0.034, 1.287, 2.415), axis=1)))[:, None]
    labio = cabeza * suave(1.97, 2.02, v[:, 2]) * suave(0.016, 0.004, np.abs(v[:, 1] - (1.243 + 0.02 * suave(2.2, 2.42, v[:, 2]) * -0.8)))
    c = c * (1 - 0.6 * labio)[:, None]
    if DETALLE < 1:
        q, g = mengua(v, f, 4300)
        k = cKDTree(v).query(q)[1]
        M.pon("piel", q, g, np.clip(c[k], 0, 1), W[k])
    else:
        M.pon("piel", v, f, np.clip(c, 0, 1), W, n)

    # The jaw, apart, so it opens.
    J = quijada()
    v2, f2 = J.piel(min(voxel, 0.009))
    n2 = normales(v2, f2)
    dj, bj, ij, gj = celdas(v2, 0.035, az)
    c2 = np.outer(np.ones(len(v2)), ROSA * 0.7 + LILA * 0.3) * (0.82 + 0.34 * az.random(len(gj))[ij])[:, None]
    c2 = c2 + (CREMA - c2) * (0.8 * suave(0.1, -0.7, n2[:, 1]))[:, None]
    c2 = c2 + (SURCO - c2) * (0.5 * suave(0.005, 0.0005, bj))[:, None]
    c2 = c2 + (lin(0x7A2F34) - c2) * (suave(0.6, 0.9, n2[:, 1]) * suave(0.05, 0.02, np.abs(v2[:, 0])))[:, None]
    if DETALLE < 1:
        q, g = mengua(v2, f2, 260)
        M.pon("piel", q, g, c2[cKDTree(v2).query(q)[1]], w1("quijada"))
    else:
        M.pon("piel", v2, f2, c2, w1("quijada"), n2)
    CAB = w1("cabeza")
    marfil = lin(0xF0E2C4)
    for s in (1, -1):
        for i in range(9):
            z = 2.1 + i * 0.036
            x = s * (0.058 - 0.036 * suave(2.05, 2.42, z))
            l = 0.013 + 0.009 * (i in (6, 7))
            M.tubo("piel", [V(x, 1.248, z), V(x, 1.248 - l, z + 0.002)], [0.0045, 0.0006], marfil, marfil, CAB, 4)
            M.tubo("piel", [V(x * 0.9, 1.238, z + 0.016), V(x * 0.9, 1.238 + l * 0.8, z + 0.018)], [0.004, 0.0006], marfil, marfil, w1("quijada"), 4)

    # Its eyes: amber, slit, under a heavy lid.
    for s in (1, -1):
        o = V(s * 0.094, 1.374, 2.07)
        mira = uni(V(s * 0.93, 0.12, 0.34))
        th = np.linspace(0, math.pi, 13 if DETALLE == 1 else 6)
        ph = np.arange(18 if DETALLE == 1 else 8) / (18 if DETALLE == 1 else 8) * TAU
        u = uni(np.cross(V(0, 1, 0), mira))
        w = np.cross(mira, u)
        filas = [[mira * math.cos(a) + (u * math.cos(b) + w * math.sin(b)) * math.sin(a) for b in ph] for a in th]
        D = np.array(filas)
        x, y = D @ u, D @ w
        r = np.sqrt(x * x + y * y)
        col = np.where((r < 0.74)[..., None], lin(0xE8721C) * (0.75 + 0.8 * suave(0.6, 0.2, r))[..., None], lin(0x3A2018))
        col = np.where((np.abs(x) < 0.13 * np.sqrt(np.maximum(0, 1 - (y / 0.6) ** 2)))[..., None] & (r < 0.7)[..., None], lin(0x080404), col)
        col = np.where((np.hypot(x - 0.2, y - 0.26) < 0.13)[..., None], V(1, 1, 1), col)
        M.malla("ojo", o + D * 0.034, col, CAB, True)
        # Lids, round it like an almond.
        for arriba in (1, -1):
            a = np.linspace(-0.15, math.pi + 0.15, 12)
            P = [o + mira * 0.013 + u * math.cos(q) * 0.043 + w * arriba * max(0, math.sin(q)) * (0.027 if arriba > 0 else 0.03) for q in a]
            M.tubo("piel", P, [0.005, 0.009, 0.0105, 0.009, 0.005], LILA * 0.75, ROSA * 0.8, CAB, 6)

    # Claws.
    for s, l in ((1, "_der"), (-1, "_izq")):
        e = V(s, 1, 1)
        for base, h in ((DEL[5] * e, "pie_del"), (TRAS[5] * e + V(0, -0.015, 0.07), "pie_tras")):
            for i in range(4):
                a = (i - 1.5) * 0.36 + s * 0.12
                d = V(math.sin(a), 0, math.cos(a))
                q = base + d * (0.03 + (0.13 if i in (1, 2) else 0.105) - 0.004)
                M.tubo("piel", curva([q + V(0, -0.008, 0), q + d * 0.032 + V(0, 0.004, 0), q + d * 0.062 + V(0, -0.012, 0), q + d * 0.078 + V(0, -0.036, 0)], 7), [0.014, 0.012, 0.007, 0.001], lin(0xC9A878), lin(0xF4E8CC), w1(h + l), 6)
            q = base + V(s * -0.03, 0.0, -0.1)
            M.tubo("piel", curva([q, q + V(0, 0.0, -0.03), q + V(0, -0.02, -0.05)], 4), [0.011, 0.007, 0.001], lin(0xC9A878), lin(0xF4E8CC), w1(h + l), 5)

    # ── The gills and the tendrils of the head ──
    for s, l in ((1, "_der"), (-1, "_izq")):
        A, B, C, D = (w1(f"hebra_{x}{l}") for x in "abcd")
        # Long ones over the brow and back, each side (the plate's side view): up and back, ending in curls.
        for b, d, largo, r in (((0.045, 1.43, 1.93), (0.35, 0.95, -0.35), 0.5, 0.016), ((0.06, 1.43, 1.89), (0.32, 0.72, -0.85), 0.86, 0.019), ((0.075, 1.415, 1.87), (0.5, 0.4, -1), 0.95, 0.018), ((0.05, 1.42, 1.84), (0.2, 0.45, -1), 0.62, 0.014)):
            hebra(M, V(*b) * V(s, 1, 1), V(*d) * V(s, 1, 1), largo, r, (A, B), 0.16, 0.8, V(s * 0.25, 1, 0.1), 20)
        # Horn-like: the pale ones that frame its face from the front.
        for b, d, largo, r in (((0.085, 1.4, 1.95), (0.62, 0.75, -0.3), 0.36, 0.021), ((0.095, 1.37, 1.9), (0.95, 0.45, -0.5), 0.42, 0.021), ((0.1, 1.33, 1.88), (1, 0.12, -0.6), 0.46, 0.019), ((0.1, 1.29, 1.88), (0.95, -0.25, -0.6), 0.4, 0.017), ((0.09, 1.25, 1.87), (0.8, -0.6, -0.5), 0.34, 0.015)):
            hebra(M, V(*b) * V(s, 1, 1), V(*d) * V(s, 1, 1), largo, r, (C, D), 0.2, 0.7, V(0, -1 if b[1] < 1.31 else 1, 0), 16)
        # Fronds between them, an axolotl's gills.
        for i in range(17):
            a = -1.15 + 2.2 * (i / 16)
            b = V(s * (0.086 + 0.012 * math.cos(a)), 1.335 + 0.085 * math.sin(a), 1.92 - 0.028 * (i % 3))
            d = V(s * (0.62 + 0.25 * az.random()), 0.95 * math.sin(a), -0.75 - 0.3 * az.random())
            fronda(M, b, d, 0.2 + 0.13 * az.random() * (1.2 - abs(a) * 0.4), 0.052, C * 0.75 + CAB * 0.25, V(0, 1 if a > 0 else -1, 0.2), dientes=3, cae=0.2)
        # Barbels under the chin and at the lip.
        for b, d, largo in (((0.022, 1.21, 2.37), (0.2, -1, 0.05), 0.36), ((0.04, 1.215, 2.24), (0.35, -1, -0.15), 0.3), ((0.055, 1.22, 2.1), (0.4, -1, -0.35), 0.26)):
            hebra(M, V(*b) * V(s, 1, 1), V(*d) * V(s, 1, 1), largo, 0.0055, w1("quijada"), 0.3, 0.6, V(0, 0.2, -1), 14, lados=4)

    # ── The ornamental wings ──
    for s, l in ((1, "_der"), (-1, "_izq")):
        e = V(s, 1, 1)
        B1, B2 = w1("ala_brazo" + l), w1("ala_mano" + l)
        hombro, codo = HUESOS["ala_brazo" + l][1], HUESOS["ala_mano" + l][1]
        M.tubo("piel", curva([hombro - V(s * 0.03, 0.03, 0), (hombro + codo) / 2 + V(0, 0.03, 0.03), codo], 6), [0.036, 0.028, 0.02], LILA, NERVIO, np.linspace(1, 0.2, 7)[:, None] * B1 + np.linspace(0, 0.8, 7)[:, None] * B2, 7)
        # Its fingers fan back from the elbow; the lowest are short and come from the shoulder.
        puntas = [codo + V(*q) * e for q in ((0.1, 0.24, -0.22), (0.34, 0.3, -0.52), (0.4, 0.05, -0.6), (0.33, -0.16, -0.54), (0.2, -0.3, -0.4))]
        bases = [codo, codo, codo, (codo * 2 + hombro) / 3, (codo + hombro * 2) / 3]
        dedos = []
        for i, (b, q) in enumerate(zip(bases, puntas)):
            P = curva([b, (b + q) / 2 + V(0, 0.055, 0.02) + V(s * 0.02, 0, 0), q], 12)
            wd = B2 if i < 3 else B2 * 0.6 + B1 * 0.4
            M.tubo("piel", P, [0.015, 0.011, 0.007, 0.0015], NERVIO * 0.8, HEBRA2, wd, 5)
            dedos.append((P, wd))
        for (P, wa), (Q, wb) in zip(dedos, dedos[1:]):
            filas, col, wt = [], [], []
            FI, CO = (12, 8) if DETALLE == 1 else (3, 2)
            for i in range(FI + 1):
                k = i / FI
                fila, cc, ww = [], [], []
                for j in range(CO + 1):
                    m = j / CO
                    # Between two fingers the edge draws in, a scallop.
                    kk = k * (1 - 0.34 * math.sin(m * math.pi) ** 0.8)
                    x = kk * 12
                    i0 = min(11, int(x))
                    a = P[i0] + (P[i0 + 1] - P[i0]) * (x - i0)
                    b = Q[i0] + (Q[i0 + 1] - Q[i0]) * (x - i0)
                    fila.append(a * (1 - m) + b * m + V(s * 0.018, -0.012, 0) * math.sin(m * math.pi) * k)
                    vena = abs(math.sin((m * 3 + k * 4) * math.pi)) ** 8 * 0.5
                    q = GRIS * 0.55 + MEMBRANA * 0.45 if (i // 2 + j * 3) % 5 == 0 else MEMBRANA
                    cc.append(np.clip(q * (0.75 + 0.35 * k) * (1 - vena) + HEBRA2 * vena, 0, 1))
                    ww.append(wa * (1 - m) + wb * m)
                filas.append(fila)
                col.append(cc)
                wt.append(ww)
            M.malla("membrana", filas, np.array(col), np.array(wt).reshape(-1, len(NOMBRES)))
        for i in range(5):
            fronda(M, hombro + V(s * 0.03, -0.03 * i, -0.03 * i), V(s * 0.6, 0.25 - 0.3 * i * 0.5, -0.9), 0.24 - 0.02 * i, 0.07, B1, V(0, 1, 0), dientes=2, cae=0.15)

    # ── What grows along its back and its tail ──
    arbol = cKDTree(v)

    def en_piel(z, a):
        """The skin at `z` along it, at the angle `a` from its top (its point, its way out and its weights)."""
        if z > 1.3:
            q = curva([V(0, 0.76, 1.33), V(0, 0.92, 1.5), V(0, 1.1, 1.64), V(0, 1.25, 1.77), V(0, 1.325, 1.88)], 20)
            k = np.argmin(np.abs(q[:, 2] - z))
            o, t = q[k], uni(q[min(20, k + 1)] - q[max(0, k - 1)])
        else:
            o, t = V(0, np.interp(z, [-4.23, -3.3, -1.7, -0.28, 0.4, 1.1, 1.33], [0.69, 0.665, 0.64, 0.69, 0.735, 0.7, 0.76]), z), V(0, 0, 1)
        up = uni(V(0, 1, 0) - t * t[1])
        d = up * math.cos(a) + np.cross(up, t) * math.sin(a)
        ds, ks = arbol.query(o + d * np.linspace(0.005, 0.3, 40)[:, None])
        k = ks[np.argmin(ds)]
        return v[k], d, W[k], t

    hojas_v, hojas_c, hojas_w = [], [], []
    N = 3300 if DETALLE == 1 else 620
    for i in range(N):
        z = -3.9 + 5.72 * az.random() ** 0.8
        ancho = 0.95 if z > -0.6 else 0.7
        p, d, w, t = en_piel(z, az.normal(0, 0.42) * ancho)
        fuerza = 0.55 + 0.45 * math.sin(z * 7 + 2 * math.sin(z * 3.1))
        if az.random() > 0.35 + 0.65 * fuerza:
            continue
        r = (0.024 + 0.026 * az.random()) * (1 if DETALLE == 1 else 2.1) * (1.25 if z > 0.6 else 1) * np.interp(z, [-3.9, -2, 0], [0.5, 0.85, 1])
        tono = MUSGO[az.integers(len(MUSGO))]
        a = uni(np.cross(d, V(0.3, 0.2, 0.9)))
        b = np.cross(d, a)
        for j in range(4 if DETALLE == 1 else 3):
            q = az.random() * TAU
            o = uni((a * math.cos(q) + b * math.sin(q)) * 0.9 + d * (0.35 + 0.8 * az.random()) - t * 0.45)
            l = uni(np.cross(o, d)) * r * 0.3
            k = 0.75 + 0.6 * az.random()
            hojas_v += [p - d * 0.006 - l * 0.6, p + o * r * 0.55 + l, p + o * r * 1.25]
            hojas_c += [tono * 0.42, tono * k, tono * k * 1.35]
            hojas_w += [w, w, w]
    hv = np.array(hojas_v)
    hf = np.arange(len(hv)).reshape(-1, 3)
    M.pon("musgo", hv, hf, np.clip(np.array(hojas_c), 0, 1), np.array(hojas_w))
    # Tendrils out of the moss, lying back; from the hips on, fins of skin at both sides, longer where the tail curls.
    for i in range(30):
        z = 1.5 - i * 0.155 + az.uniform(-0.04, 0.04)
        s = 1 if i % 2 else -1
        p, d, w, t = en_piel(z, s * az.uniform(0.15, 0.75))
        hebra(M, p - d * 0.01, d * 0.5 - t + V(s * 0.12, 0, 0), az.uniform(0.2, 0.34), 0.0085, w, 0.22, 0.75, d, 13, lados=4)
    for i in range(54):
        k = i / 53
        z = -0.75 - 3.35 * k
        s = 1 if i % 2 else -1
        p, d, w, t = en_piel(z, s * az.uniform(0.75, 1.5))
        fronda(M, p - d * 0.012, d * 0.62 - t, np.interp(k, [0, 0.35, 0.8, 1], [0.12, 0.26, 0.28, 0.2]), np.interp(k, [0, 0.4, 1], [0.05, 0.1, 0.07]), w, d, dientes=2, cae=0.2)
        if i % 3 == 0:
            hebra(M, p - d * 0.01, d * 0.75 - t, np.interp(k, [0, 0.5, 1], [0.24, 0.42, 0.5]), 0.0095, w, 0.2, 0.9, d, 15, lados=4)
    for a in (-0.9, 0.0, 0.9, 2.4, 3.9):
        hebra(M, PUNTA + V(0, 0, 0.03), V(math.sin(a) * 0.35, math.cos(a) * 0.35, -1), 0.42, 0.009, w1(f"cola{COLAS}"), 0.15, 0.8, V(math.sin(a), math.cos(a), 0), 14, lados=4)
    return M


# ── Out to a file ───────────────────────────────────────────────────────────────────────────────────────────────────────
MATERIALES = {
    "piel": {"pbrMetallicRoughness": {"metallicFactor": 0.0, "roughnessFactor": 0.55}},
    "musgo": {"pbrMetallicRoughness": {"metallicFactor": 0.0, "roughnessFactor": 1.0}, "doubleSided": True},
    "membrana": {"pbrMetallicRoughness": {"metallicFactor": 0.0, "roughnessFactor": 0.6}, "doubleSided": True},
    "ojo": {"pbrMetallicRoughness": {"metallicFactor": 0.0, "roughnessFactor": 0.12}},
}


def junta(M):
    out = {}
    for mat, ps in M.t.items():
        o, V_, F, C, W, N = 0, [], [], [], [], []
        for v, f, c, w, n in ps:
            V_.append(v), F.append(f + o), C.append(c), W.append(w), N.append(n)
            o += len(v)
        out[mat] = (np.concatenate(V_), np.concatenate(F), np.concatenate(C), np.concatenate(W), np.concatenate(N))
    return out


class Glb:
    def __init__(self):
        self.b, self.vistas, self.acc, self.o = [], [], [], 0

    def pon(self, a, tipo, comp, uso=34962, norm=False, lim=False):
        d = a.tobytes()
        self.vistas.append({"buffer": 0, "byteOffset": self.o, "byteLength": len(d), **({"target": uso} if uso else {})})
        d += b"\0" * (-len(d) % 4)
        self.b.append(d)
        self.o += len(d)
        x = {"bufferView": len(self.vistas) - 1, "componentType": comp, "count": len(a), "type": tipo}
        if norm:
            x["normalized"] = True
        if lim:
            x["min"], x["max"] = [float(q) for q in a.min(0)], [float(q) for q in a.max(0)]
        self.acc.append(x)
        return len(self.acc) - 1

    def fin(self, doc):
        doc = {"asset": {"version": "2.0", "generator": "tools/blender/dragon_oasis.py"}, "scene": 0, **doc, "accessors": self.acc, "bufferViews": self.vistas, "buffers": [{"byteLength": self.o}]}
        js = json.dumps(doc, separators=(",", ":")).encode()
        js += b" " * (-len(js) % 4)
        b = b"".join(self.b)
        return struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(b)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(b), 0x004E4942) + b


def exporta(M, ruta):
    g = Glb()
    mats, mallas, nodos = [], [], []
    for i, n in enumerate(NOMBRES):
        padre, p = HUESOS[n]
        hijos = [j for j, q in enumerate(NOMBRES) if HUESOS[q][0] == n]
        nodos.append({"name": n, "translation": [float(x) for x in (p - (HUESOS[padre][1] if padre else 0))], **({"children": hijos} if hijos else {})})
    inv = np.tile(np.eye(4), (len(NOMBRES), 1, 1))
    for i, n in enumerate(NOMBRES):
        inv[i, 3, :3] = -HUESOS[n][1]
    piel = g.pon(inv.reshape(-1, 16).astype("<f4"), "MAT4", 5126, None)
    total = 0
    raices = [0]
    for mat, (v, f, c, w, n) in junta(M).items():
        orden = np.argsort(-w, 1)[:, :4]
        pw = np.take_along_axis(w, orden, 1)
        pw = np.round(pw / pw.sum(1, keepdims=True) * 255)
        pw[:, 0] += 255 - pw.sum(1)
        orden = np.where(pw > 0, orden, 0)
        at = {
            "POSITION": g.pon(v.astype("<f4"), "VEC3", 5126, lim=True),
            "NORMAL": g.pon(np.concatenate([np.round(n * 127).astype("i1"), np.zeros((len(n), 1), "i1")], 1), "VEC3", 5120, norm=True),
            "COLOR_0": g.pon(np.concatenate([np.round(np.clip(c, 0, 1) * 255).astype("u1"), np.full((len(c), 1), 255, "u1")], 1), "VEC4", 5121, norm=True),
            "JOINTS_0": g.pon(orden.astype("u1"), "VEC4", 5121),
            "WEIGHTS_0": g.pon(pw.astype("u1"), "VEC4", 5121, norm=True),
        }
        g.vistas[g.acc[at["NORMAL"]]["bufferView"]]["byteStride"] = 4
        idx = g.pon(f.reshape(-1).astype("<u4"), "SCALAR", 5125, 34963)
        mats.append({"name": mat, **MATERIALES[mat]})
        mallas.append({"name": mat, "primitives": [{"attributes": at, "indices": idx, "material": len(mats) - 1}]})
        raices.append(len(nodos))
        nodos.append({"name": f"malla-{mat}", "mesh": len(mallas) - 1, "skin": 0})
        total += len(f)
    b = g.fin({"extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scenes": [{"nodes": raices}], "nodes": nodos, "meshes": mallas, "materials": mats, "skins": [{"joints": list(range(len(NOMBRES))), "inverseBindMatrices": piel, "skeleton": 0}]})
    with open(ruta, "wb") as h:
        h.write(b)
    print(f"{ruta}: {total} triángulos, {len(b) / 1e6:.1f} MB")


def ligero(ruta):
    """The light one for the wars: one still mesh as it stands in the plate, its tail curled over it, in vertex colours."""
    global DETALLE
    DETALLE = 0.3
    M = hacer(0.026)
    # Its tail up and round (rad at each bone), turning on itself so its moss and its fins look out, as in the plate.
    sube = [0.1, 0.08, 0.05, 0, -0.05, -0.12, -0.2, -0.28, -0.34, -0.36, -0.36, -0.34, -0.3, -0.26, -0.22, -0.2, -0.22, -0.28, -0.4, -0.5, -0.6, -0.6]
    T = {}
    for n in NOMBRES:
        padre, p = HUESOS[n]
        A = np.eye(4)
        if n.startswith("cola"):
            i = int(n[4:]) - 1
            a = -sube[i]
            c, s = math.cos(a), math.sin(a)
            gira = lambda q: np.array([[math.cos(q), -math.sin(q), 0], [math.sin(q), math.cos(q), 0], [0, 0, 1]])
            antes, luego = (math.pi * float(suave(4, 13, x)) for x in (i, i + 1))
            A[:3, :3] = gira(-antes) @ np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) @ gira(luego)
        A[:3, 3] = p - A[:3, :3] @ p
        T[n] = (T[padre] if padre else np.eye(4)) @ A
    Ts = np.stack([T[n] for n in NOMBRES])
    vs, fs, cs, o = [], [], [], 0
    luz = uni(V(0.35, 0.85, 0.4))
    for mat, (v, f, c, w, _) in junta(M).items():
        q = np.einsum("ij,jkl,il->ik", w, Ts[:, :3, :], np.concatenate([v, np.ones((len(v), 1))], 1))
        # A little of the sky's light in its colours, as the rest of the light models have.
        k = 0.72 + 0.4 * np.clip(normales(q, f) @ luz, -0.4, 1)
        vs.append(q), fs.append(f + o), cs.append(np.clip(c * (k if mat == "piel" else k * 0 + 1)[:, None], 0, 1))
        o += len(q)
    v, f, c = np.concatenate(vs), np.concatenate(fs), np.concatenate(cs)
    v[:, 1] -= v[:, 1].min()
    g = Glb()
    at = {
        "POSITION": g.pon(np.round(v, 3).astype("<f4"), "VEC3", 5126, lim=True),
        "COLOR_0": g.pon(np.concatenate([np.round(c * 255).astype("u1"), np.full((len(c), 1), 255, "u1")], 1), "VEC4", 5121, norm=True),
    }
    idx = g.pon(f.reshape(-1).astype("<u2"), "SCALAR", 5123, 34963)
    b = g.fin({"scenes": [{"nodes": [0]}], "nodes": [{"name": "dragon-oasis", "mesh": 0}], "meshes": [{"name": "dragon-oasis", "primitives": [{"attributes": at, "indices": idx}]}]})
    datos = gzip.compress(b, 9, mtime=0)
    with open(ruta, "wb") as h:
        h.write(datos)
    print(f"{ruta}: {len(f)} triángulos, {len(datos) / 1024:.0f} KB")


if __name__ == "__main__":
    if sys.argv[1:] == ["ligero"]:
        ligero(os.path.join(RAIZ, "public", "modelos", "guerra", "dragon-oasis.glb.gz"))
    else:
        exporta(hacer(), os.path.join(RAIZ, "public", "modelos", "dragon-oasis.glb"))
