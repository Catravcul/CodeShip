"""Sculpting with distance fields: bone, horn and sinew that a tube or a box cannot give (the Wendigo, 2026-12-26).

A shape is a `Forma`: a function that gives the signed distance of many points, and the box that holds it. Shapes are
swept along curves with an elliptic section (`barrido`), joined softly (`une`), carved (`resta`), mirrored and placed, and
`malla` turns one into a Blender mesh painted per vertex: the hollows, read from the same distances, come out dark.
Blender space: x left, -y front, z up, metres. Needs `pip install bpy scikit-image scipy`.
"""
import math

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import zoom
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

import ropa_lamina as R
from ropa_lamina import ss


def rgb(h):
    """A hex colour in linear light."""
    return np.array(R.lin(h))


class Forma:
    def __init__(self, f, lo, hi):
        self.f, self.lo, self.hi = f, np.asarray(lo, float), np.asarray(hi, float)

    def __call__(self, p):
        return self.f(p)


# ── Curves ─────────────────────────────────────────────────────────────────────────────────────────────────────────

def curva(puntos, n=60):
    """n points on a smooth curve through `puntos`, evenly spaced, and each one's place 0..1 along the given points."""
    P = np.asarray(puntos, float)
    t = np.concatenate([[0], np.cumsum(np.maximum(np.linalg.norm(np.diff(P, axis=0), axis=1), 1e-6) ** .5)])
    f = CubicSpline(t, P) if len(P) > 2 else lambda u: P[0] + (P[1] - P[0]) * (np.asarray(u)[:, None] / t[-1])
    u = np.linspace(0, t[-1], n * 6)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(f(u), axis=0), axis=1))])
    v = np.interp(np.linspace(0, d[-1], n), d, u)
    return f(v), np.interp(v, t, np.linspace(0, 1, len(P)))


def marcos(C, normal):
    """Tangent, side and normal of each point of a curve; `normal` one vector, or one per point."""
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    N = np.broadcast_to(np.asarray(normal, float), C.shape).copy()
    N -= T * (N * T).sum(1)[:, None]
    l = np.linalg.norm(N, axis=1)
    if (l < .15).any():                                                # the curve runs along `normal`: any other side will do
        o = np.cross(T, (1.0, 0, 0))
        o[np.linalg.norm(o, axis=1) < .3] = np.cross(T, (0, 1.0, 0))[np.linalg.norm(o, axis=1) < .3]
        N[l < .15] = o[l < .15]
        l = np.linalg.norm(N, axis=1)
    N /= l[:, None] + 1e-12
    return T, np.cross(T, N), N


def tabla(v, s):
    """A radius along a curve: a number, or values evenly spread from its start to its end."""
    v = np.atleast_1d(np.asarray(v, float))
    return np.interp(s, np.linspace(0, 1, len(v)), v)


# ── Shapes ─────────────────────────────────────────────────────────────────────────────────────────────────────────

def barrido(puntos, a, b=None, normal=(0, 0, 1), n=70, tapa=None):
    """A solid swept along a curve: half width `a` to its side and `b` along `normal` (None: round). Its ends are domes, or
    `tapa` metres high (a ring or a cuff, wider than long)."""
    C, s = curva(puntos, n)
    s = np.linspace(0, 1, n)
    T, A, N = marcos(C, normal)
    a = np.maximum(tabla(a, s), 2e-4)
    b = a if b is None else np.maximum(tabla(b, s), 2e-4)
    c = np.minimum(a, b) if tapa is None else np.full(n, tapa)
    kd = cKDTree(C)

    def f(p):
        _, i = kd.query(p, workers=-1)
        q = p - C[i]
        e = np.stack([(q * A[i]).sum(1), (q * N[i]).sum(1), (q * T[i]).sum(1)], 1)
        r = np.stack([a[i], b[i], c[i]], 1)
        e[(i > 0) & (i < n - 1), 2] = 0
        k0, k1 = np.linalg.norm(e / r, axis=1), np.linalg.norm(e / r ** 2, axis=1)
        return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -c[i])
    m = np.maximum(a, b).max()
    return Forma(f, C.min(0) - m, C.max(0) + m)


def elipsoide(c, r, giro=None):
    """An ellipsoid of half axes r at c; `giro` a rotation matrix whose columns are its axes."""
    c, r = np.asarray(c, float), np.asarray(r, float) * np.ones(3)
    G = np.eye(3) if giro is None else np.asarray(giro, float)

    def f(p):
        e = (p - c) @ G
        k0, k1 = np.linalg.norm(e / r, axis=1), np.linalg.norm(e / r ** 2, axis=1)
        return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
    return Forma(f, c - r.max(), c + r.max())


def eje(z, x=(1, 0, 0)):
    """A rotation matrix whose third axis is z and whose first is as near x as it can."""
    z = np.asarray(z, float) / np.linalg.norm(z)
    x = np.asarray(x, float) - z * np.dot(x, z)
    if np.linalg.norm(x) < 1e-6:
        x = np.cross(z, (0.3, 1, 0.2))
    x = x / np.linalg.norm(x)
    return np.stack([x, np.cross(z, x), z], 1)


def suma(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def une(k, *fs):
    """Joined, with a fillet of about k metres. Far from a shape's box its distance is only bounded, which is enough."""
    lo, hi = np.min([f.lo for f in fs], 0) - k, np.max([f.hi for f in fs], 0) + k

    def f(p):
        d = np.full(len(p), 1e3)
        for g in fs:
            fuera = np.linalg.norm(np.maximum(np.maximum(g.lo - p, p - g.hi), 0), axis=1)
            cerca = fuera < np.minimum(d, 1e3) + 2 * k                 # farther than that it changes nothing
            e = fuera + 1e-3
            if cerca.any():
                e[cerca] = g(p[cerca])
            d = np.where(cerca, suma(d, e, max(k, 1e-6)), np.minimum(d, e))
        return d
    return Forma(f, lo, hi)


def resta(k, a, *bs):
    """a without the bs, the edge rounded over k metres."""
    def f(p):
        d = a(p)
        for b in bs:
            d = -suma(-d, b(p), max(k, 1e-6))
        return d
    return Forma(f, a.lo, a.hi)


def corta(*fs):
    """What all the shapes share."""
    return Forma(lambda p: np.max([f(p) for f in fs], 0), np.max([f.lo for f in fs], 0), np.min([f.hi for f in fs], 0))


def cascara(a, t):
    """The shape's skin, t thick to each side."""
    return Forma(lambda p: np.abs(a(p)) - t, a.lo - t, a.hi + t)


def espejo(a):
    """The shape on the +x side, and its mirror on the other."""
    m = np.maximum(np.abs(a.lo[0]), np.abs(a.hi[0]))
    return Forma(lambda p: a(p * np.where(p[:, :1] < 0, (-1, 1, 1), (1, 1, 1))), (-m, *a.lo[1:]), (m, *a.hi[1:]))


def poner(a, en=(0, 0, 0), giro=None, escala=1.0):
    """The shape turned (matrix), scaled and moved."""
    G, en = np.eye(3) if giro is None else np.asarray(giro, float), np.asarray(en, float)
    e = np.array([[(a.lo, a.hi)[i][0], (a.lo, a.hi)[j][1], (a.lo, a.hi)[k][2]] for i in (0, 1) for j in (0, 1) for k in (0, 1)]) * escala @ G.T + en
    return Forma(lambda p: a((p - en) @ G / escala) * escala, e.min(0), e.max(0))


def rugosa(a, amp, f, semilla=0, veta=None):
    """The surface roughened by `amp` metres of noise of f waves a metre; `veta` stretches it along a direction."""
    def g(p):
        q = p
        if veta is not None:
            v = np.asarray(veta, float) / np.linalg.norm(veta)
            q = p - np.outer(p @ v, v) * .85
        return a(p) + amp * R.noise3(q, f, semilla)
    return Forma(g, a.lo - amp, a.hi + amp)


# ── From a shape to a mesh ─────────────────────────────────────────────────────────────────────────────────────────

def superficie(a, h):
    """Vertices and faces of the shape's surface with cells of h metres. Only the cells near it are worked out finely."""
    lo, hi, K = a.lo - 3 * h, a.hi + 3 * h, 4
    n = np.maximum(np.ceil((hi - lo) / (h * K)).astype(int), 2) + 1
    ejes = [lo[i] + np.arange(n[i]) * h * K for i in range(3)]
    G = np.stack(np.meshgrid(*ejes, indexing="ij"), -1).reshape(-1, 3)
    basto = a(G).reshape(n)
    fino = zoom(basto, [((k - 1) * K + 1) / k for k in n], order=1, mode="nearest", grid_mode=False)
    cerca = np.abs(fino) < h * K * 1.6
    I = np.argwhere(cerca)
    v = np.empty(len(I))
    for k in range(0, len(I), 400000):
        v[k:k + 400000] = a(lo + I[k:k + 400000] * h)
    fino[cerca] = v
    V, F, _, _ = marching_cubes(fino, 0, gradient_direction="ascent")
    return lo + V * h, F[:, ::-1]


def hueco(a, P, N, d):
    """How open the surface is around each point, 0 a deep hollow, 1 a crest: the distances over it at a few heights."""
    o = np.zeros(len(P))
    for k in (.35, 1, 2):
        o += np.clip(a(P + N * d * k) / (d * k), 0, 1) / 3
    return o


HUESO = (0x1a110b, 0x776351, 0xc9b9a4)
TENDON = (0x07070b, 0x17161d, 0x3d3a45)


def pintura(tonos, veta=(0, 0, 1), f=90, semilla=1, mancha=.35):
    """Colours from hollow to crest through three tones, with grain along `veta` and darker blotches."""
    T = np.array([rgb(t) for t in tonos])
    v = np.asarray(veta, float) / np.linalg.norm(veta)

    def g(P, N, o):
        q = P - np.outer(P @ v, v) * .88
        k = np.clip(ss(.20, 1.0, o) * .92 + .16 * R.noise3(q, f, semilla) - mancha * ss(-.1, .9, R.noise3(P, f * .22, semilla + 7)), 0, 1)
        return np.stack([np.interp(k, (0, .5, 1), T[:, c]) for c in range(3)], 1)
    return g


def material(nombre, rugoso=.6, metal=0.0, brillo=.3):
    """White, times the colour painted on the vertices."""
    m = bpy.data.materials.get(nombre)
    if m is None:
        m = R.material(nombre, 0xffffff, rugoso, metal)
        m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = brillo
        R.see_shade(m)
    return m


def malla(nombre, a, h, pinta=None, mat=None, caras=None, radio=None):
    """A Blender mesh of the shape: cells of h, simplified to about `caras` triangles, painted by `pinta(P, N, open)`."""
    V, F = superficie(a, h)
    o = R.mesh(nombre, V, F, mat or material("hueso"))
    if caras and len(F) > caras:
        R.apply_mod(o, "DECIMATE", ratio=caras / len(F))
    P, N = R.coords(o), R.normals(o)
    R.shade(o, (pinta or pintura(HUESO))(P, N, hueco(a, P, N, radio or h * 5)))
    return o


def oclusion(objs, contra=None, largo=.10, rayos=28, fuerza=.75):
    """Darkens the painted colours where the pieces shade each other, as the sheets paint it: rays from every point."""
    todos = contra or objs
    bvh = R.bvh_of(todos)
    r = np.random.default_rng(5)
    D = r.normal(size=(rayos, 3))
    D /= np.linalg.norm(D, axis=1)[:, None]
    from mathutils import Vector
    for o in objs:
        P, N = R.coords(o), R.normals(o)
        luz = np.zeros(len(P))
        for i in range(len(P)):
            q = Vector(P[i] + N[i] * .0015)
            s = t = 0.0
            for d in D:
                c = d @ N[i]
                d_ = Vector(d if c > 0 else -d)
                c = abs(c)
                t += c
                g = min((h[3] for h in (b.ray_cast(q, d_, largo) for b in bvh) if h[0] is not None), default=largo)
                s += c * (g / largo) ** .6
            luz[i] = s / t if t else 1                                 # (a point of no surface has no way out)
        a = o.data.color_attributes["Col"]
        c = np.empty(len(P) * 4, np.float32)
        a.data.foreach_get("color", c)
        c = c.reshape(-1, 4)
        c[:, :3] *= (1 - fuerza * (1 - ss(.05, .85, luz)))[:, None]
        a.data.foreach_set("color", c.ravel())


# ── Pieces that both forms share ───────────────────────────────────────────────────────────────────────────────────

def vertebra(ancho=1.0):
    """One vertebra seen from behind, about 1 tall, centred: a waisted body, two wings that droop to a point and a spine."""
    cuerpo = une(.06, barrido([(0, 0, -.46), (0, 0, -.30), (0, 0, 0), (0, 0, .30), (0, 0, .46)], [.27, .25, .17, .26, .30], [.20, .19, .15, .19, .21], (0, 1, 0)),
                 barrido([(-.30, .02, .40), (0, .04, .43), (.30, .02, .40)], [.06, .07, .06], [.13, .17, .13], (0, 1, 0)))
    ala = barrido([(.10, .05, .14), (.38 * ancho, .11, .24), (.62 * ancho, .14, .17), (.84 * ancho, .12, -.08)], [.19, .12, .13, .014], [.13, .09, .075, .014], (0, 1, 0))
    alita = barrido([(.10, .04, -.18), (.30 * ancho, .11, -.26), (.46 * ancho, .13, -.46)], [.12, .085, .014], [.09, .06, .014], (0, 1, 0))
    espina = barrido([(0, .06, .18), (0, .30, .08), (0, .48, -.16), (0, .54, -.42)], [.095, .07, .06, .014], [.22, .14, .09, .014], (0, 0, 1))
    return une(.07, cuerpo, espejo(ala), espejo(alita), espina)


def pluma(C, N, ancho, color, borde, r, abre=.35, m=9):
    """One feather along the points C (root to tip), its face towards N: a folded blade with notched barbs. Vertices, faces, colours."""
    T, A, N = marcos(np.asarray(C, float), N)
    k = len(C)
    s = np.linspace(0, 1, k)
    w = ancho * np.minimum(1, .18 + 2.6 * s) * np.clip(1 - s ** 3.2, 0, 1) ** .8
    muesca = 1 - .42 * (r.random((k, 2)) < .28) * (s[:, None] > .25)
    V, cs = [], []
    for i in range(k):
        d = T[i] * w[i] * abre
        for x, up, c in ((-1, -.22, borde), (-.45, .10, color), (0, .20, color), (.45, .10, color), (1, -.22, borde)):
            q = muesca[i, 0 if x < 0 else 1] if abs(x) == 1 else 1
            V.append(C[i] + A[i] * x * w[i] * q + N[i] * up * w[i] + d * abs(x))
            cs.append(np.asarray(c) * (1.5 if x == 0 else 1) * (.45 + .75 * s[i]) * r.uniform(.8, 1.2))
    F = [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(k - 1) for j in range(4)]
    return V, F, cs


def juntar(nombre, piezas, mat):
    """One mesh of many (vertices, faces, colours)."""
    V, F, C = [], [], []
    for v, f, c in piezas:
        b = len(V)
        V += list(v)
        F += [tuple(b + i for i in q) for q in f]
        C += list(c)
    o = R.mesh(nombre, V, F, mat)
    R.shade(o, np.array(C))
    return o


def cadena(camino, largo, grosor, tonos=(0x1d130d, 0x7a5c3f, 0xc9a986), lados=3, vueltas=5):
    """Oval links along a line, one flat and the next on edge. Vertices, faces, colours."""
    P = R.dense(camino, .002)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    n = max(int(d[-1] / (largo * .74)), 1)
    c = np.stack([np.interp((np.arange(n) + .5) / n * d[-1], d, P[:, i]) for i in range(3)], 1)
    e = np.stack([np.interp((np.arange(n) + 1) / n * d[-1], d, P[:, i]) for i in range(3)], 1)
    a = np.stack([np.interp(np.arange(n) / n * d[-1], d, P[:, i]) for i in range(3)], 1)
    T3 = [rgb(t) for t in tonos]
    V, F, Cc = [], [], []
    for i in range(n):
        G = eje(e[i] - a[i], (1, .3, 0))
        x, z = (G[:, 0], G[:, 2]) if i % 2 else (G[:, 1], G[:, 2])
        y = np.cross(z, x)
        b = len(V)
        for j in range(vueltas):
            t = 2 * math.pi * j / vueltas
            q = c[i] + x * math.cos(t) * largo * .30 + z * math.sin(t) * largo * .5
            o = x * math.cos(t) + z * math.sin(t)
            for k in range(lados):
                u = 2 * math.pi * k / lados
                V.append(q + (o * math.cos(u) + y * math.sin(u)) * grosor)
                Cc.append(T3[0] * .4 + (T3[2] if math.cos(u) > .2 else T3[1]) * (.55 + .35 * math.sin(u + 1)))
        F += [(b + j * lados + k, b + ((j + 1) % vueltas) * lados + k, b + ((j + 1) % vueltas) * lados + (k + 1) % lados, b + j * lados + (k + 1) % lados) for j in range(vueltas) for k in range(lados)]
    return V, F, Cc
