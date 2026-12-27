"""The final bosses of the Savannah in their human form (Berón, 2026-12-26), from his sheets: here she, «Sabana, forma humana»,
and what both wear; he, in lamina_sabana_el.py.

    python3 tools/blender/lamina_sabana.py <human_base_meshes_bundle.blend> salida.glb      # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/sabanamujer.glb

The body is the base one, sculpted and painted like the others' (personas_lamina.py); locks, wraps, rags, beads and medals
follow the skin they lie on, with the tools of esculpir.py and lamina_wendigo.py. The sheets are not in the repository.
Blender space: x their left, -y front, z up; 1.78 m to the crown, arms down. (The game draws them 1.92 m tall.)
"""
import math
import os
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import lamina_wendigo as W
import personas_lamina as L
import ropa_lamina as R
from ropa_lamina import ss

SX = (1, -1)
ORO = (0x1c0d05, 0x7d4f26, 0xdba75e)
PARDO, OSCURO, ROJO, OLIVA, CREMA, ROJIZO = (0x1f110a, 0x643f25), (0x110b09, 0x33251d), (0x210a07, 0x64231a), (0x1a170e, 0x47412a), (0x4a3726, 0xa98d69), (0x26120b, 0x6b3a22)
FILO = 0xb8864c                                                       # the light edge the sheets draw on every wrap


# ── What both of them wear ─────────────────────────────────────────────────────────────────────────────────────────

class Miembro:
    """A limb of the body: its middle line, measured, and the skin round it."""

    def __init__(self, body, M, zs):
        """`M`: which of the body's vertices are the limb's."""
        from mathutils import Vector
        from mathutils.bvhtree import BVHTree
        c = R.coords(body)
        self.zs, self.V = np.asarray(zs, float), Vector
        self.bv = BVHTree.FromPolygons([Vector(q) for q in c], [tuple(p.vertices) for p in body.data.polygons if M[p.vertices[0]]])
        q = [c[M & (np.abs(c[:, 2] - z) < .008)] for z in self.zs]
        self.C = np.array([(*((k.min(0) + k.max(0)) / 2)[:2], z) for k, z in zip(q, self.zs)])

    def eje(self, z):
        return np.array([np.interp(z, self.zs, self.C[:, 0]), np.interp(z, self.zs, self.C[:, 1]), z])

    def en(self, t, z, f=0.0):
        """The skin at angle t (0 the front, + his left) and height z, f metres out; and the way out."""
        d = np.array((math.sin(t), -math.cos(t), 0))
        c = self.eje(z)
        h = self.bv.ray_cast(self.V(c), self.V(d), .16)
        return (np.array(h[0]) if h[0] is not None else c + d * .045) + d * f, d


def venda(M, z0, z1, a0, vueltas, ancho, tonos, r, f=.0035, filo=FILO, arruga=.25, paso=.17, ladea=0.0):
    """A strip of cloth wound round a limb (or the trunk) from z0 to z1: its middle proud, its edges light, creased."""
    n = max(int(abs(vueltas) * 2 * math.pi / paso), 6)
    a, b, c = E.rgb(tonos[0]), E.rgb(tonos[1]), E.rgb(filo)
    V, C = [], []
    fase = r.uniform(0, 6)
    for i in range(n + 1):
        k = i / n
        t, z = a0 + vueltas * 2 * math.pi * k, z0 + (z1 - z0) * k + ancho * .22 * math.sin(i * .55 + fase) + ladea * math.cos(a0 + vueltas * 2 * math.pi * k - fase)
        w = ancho * (1 - arruga * r.random())
        for j, u in enumerate((-1, -.45, .35, 1)):
            p, d = M.en(t, z + u * w, f + (.0016 + .0016 * math.sin(i * 1.3 + j * 2.6 + fase)) * (1 - u * u) - .0012 * (abs(u) == 1))
            V.append(p)
            C.append((c * r.uniform(.45, 1.0) if abs(u) == 1 else a + (b - a) * (.5 + .5 * math.sin(i * 1.3 + j * 2.6 + fase))) * r.uniform(.75, 1.2))
    F = [(i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + j + 1, i * 4 + j + 1) for i in range(n) for j in range(3)]
    return V, F if vueltas > 0 else [q[::-1] for q in F], C


def pano(camino, ancho, normal, tonos, r, m=14, k=5, pliegue=.25, roto=.10, cola=.35, filo=None):
    """A torn length of cloth along a line, `ancho` half wide at its middle, with folds; its end hangs in uneven points."""
    C, _ = E.curva(camino, m)
    T, A, N = E.marcos(C, normal)
    l = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
    s = np.linspace(0, 1, m)
    fin = 1 - cola * r.random(k) * np.array([1 if j % 2 else .35 for j in range(k)])       # how far each column reaches
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    e = E.rgb(filo) if filo else b * 1.35
    fase = r.uniform(0, 6)
    V, Cc = [], []
    for i in range(m):
        w = ancho * (.62 + .55 * math.sin(math.pi * min(s[i] * .85 + .12, 1))) * (1 - (.86 if k < 5 else .55) * s[i] ** 3)
        for j in range(k):
            u = -1 + 2 * j / (k - 1)
            q = s[i] * fin[j]
            c = np.array([np.interp(q, s, C[:, x]) for x in range(3)])
            on = math.sin(u * 4.4 + fase + 1.4 * s[i])
            V.append(c + A[i] * u * w * (1 - (roto * r.random() if abs(u) == 1 and i else 0)) + N[i] * ancho * pliegue * on * (.4 + s[i]) + T[i] * l * .010 * r.normal())
            borde = abs(u) == 1 or i == m - 1
            Cc.append((e * r.uniform(.35, .85) if borde else a + (b - a) * (.5 + .5 * on)) * r.uniform(.72, 1.18) * (1 - .25 * s[i]))
    F = [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(m - 1) for j in range(k - 1)]
    return V, F, Cc


def correa(bvs, camino, dirs, w, h, tonos, r, paso=.010, lejos=.10, sep=.001):
    """A strap laid on what is under it (R.ribbon), as vertices, faces and colours."""
    o = R.ribbon("correa", bvs, camino, dirs, w, h, R.material("x"), paso, 3, far=lejos, gap=sep)
    v, f = R.coords(o), [tuple(p.vertices) for p in o.data.polygons]
    bpy.data.objects.remove(o)
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    q = np.array([.9, 1.2, .55, .55, 1.2, .9])[np.arange(len(v)) % 6]
    return v, f, np.outer(q, b) * r.uniform(.8, 1.15, (len(v), 1)) + a * .1


def rasta(C, r0, r, tonos=(0x0c0807, 0x463022), oros=0, punta=.55, lados=5):
    """A dreadlock along the points C: a knotted cord, thinner to its end, with `oros` golden bands and wraps."""
    m = len(C)
    s, dorado = np.linspace(0, 1, m), np.zeros(m, bool)
    if oros:                                                           # each band has its own rings, so that its edges are sharp
        l = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
        c = r.uniform(.12, .92, oros)
        w = r.uniform(.0035, .0075, oros) / l
        x = np.concatenate([s] + [[q - k - .0015 / l, q - k, q + k, q + k + .0015 / l] for q, k in zip(c, w)])
        d = np.concatenate([dorado] + [[False, True, True, False]] * oros)
        o = np.argsort(x)
        x, dorado = x[o], d[o]
        for q, k in zip(c, w):
            dorado |= np.abs(x - q) < k
        C, s, m = np.stack([np.interp(x, s, C[:, k]) for k in range(3)], 1), x, len(x)
    T, A, N = E.marcos(C, (0, -1, .3))
    a, b, o1, o2 = E.rgb(tonos[0]), E.rgb(tonos[1]), E.rgb(ORO[1]), E.rgb(ORO[2])
    V, Cc = [], []
    fase = r.uniform(0, 6)
    for i in range(m):
        g = r0 * (1 - (1 - punta) * s[i] ** 1.6) * (1 + .13 * math.sin(s[i] * 40 + fase)) * (.35 if i == m - 1 else 1)
        oro = dorado[i]
        if oro:
            g *= 1.22
        for j in range(lados):
            t = 2 * math.pi * j / lados
            V.append(C[i] + (A[i] * math.cos(t) + N[i] * math.sin(t)) * g)
            v = .5 + .5 * math.sin(t + s[i] * 19 + fase)
            Cc.append((o1 + (o2 - o1) * v if oro else a + (b - a) * v) * r.uniform(.8, 1.2))
    F = [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for i in range(m - 1) for j in range(lados)]
    F += [tuple((m - 1) * lados + j for j in range(lados))]
    return V, F, Cc


def envuelta(C, r0, r, vueltas, ancho=.0045):
    """A golden thread wound round a lock along the points C."""
    m = max(int(vueltas * 9), 12)
    P, _ = E.curva(C, m)
    T, A, N = E.marcos(P, (0, -1, .3))
    V, Cc = [], []
    a, b = E.rgb(ORO[1]), E.rgb(ORO[2])
    for i in range(m):
        t = i / m * vueltas * 2 * math.pi
        o = A[i] * math.cos(t) + N[i] * math.sin(t)
        for u in (-1, 0, 1):
            V.append(P[i] + o * (r0 * 1.12 + (.0012 if u == 0 else 0)) + T[i] * u * ancho * .5)
            Cc.append((b if u == 0 else a) * r.uniform(.7, 1.1))
    return V, [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(m - 1) for j in range(2)], Cc


def pluma(raiz, punta, fuera, ancho, tonos, r, comba=.10, m=8):
    """A feather from root to tip that bows outwards: a light quill, two vanes with their barbs, a notched edge; two colours."""
    a, b, n = (np.asarray(q, float) for q in (raiz, punta, fuera))
    n = n / np.linalg.norm(n)
    C, _ = E.curva([a, a * .5 + b * .5 + n * np.linalg.norm(b - a) * comba, b], m)
    T, A, N = E.marcos(C, n + r.normal(0, .20, 3))
    s = np.linspace(0, 1, m)
    w = ancho * np.interp(s, (0, .10, .35, .60, .82, 1), (.10, .45, .95, 1, .56, .02))
    o, c = E.rgb(tonos[0]), E.rgb(tonos[1])
    V, Cc = [], []
    for i in range(m):
        v = (.93, 1.05)[i % 2] * r.uniform(.94, 1.06) * (.50 + .7 * s[i])
        for x in (-1, -.5, 0, .5, 1):
            q = 1 - (.30 * r.random() if abs(x) == 1 and i % 2 and i > 1 else 0)
            V.append(C[i] + A[i] * x * w[i] * q + N[i] * w[i] * (0, .08, -.06)[int(abs(x) * 2)] - T[i] * w[i] * .55 * abs(x) * (i > 0))
            Cc.append((c * 1.25 + .04 if x == 0 else o + (c - o) * (.75 if abs(x) == .5 else .30)) * v)
    return V, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(m - 1) for j in range(4)], Cc


class Joyas:
    """The beads, medals and drops of the sheets' «detalles de accesorios», sculpted once and hung many times."""

    def __init__(self):
        t = lambda f, h, n, c=ORO, rad=.06: W.talla(f, h, n, c, radio=rad)
        self.medalla = t(E.une(.012, W.medallon(), E.elipsoide((0, -.02, 0), (.13, .07, .13))), .013, 1100)
        self.moneda = t(W.medallon(), .02, 420)
        self.cuenta = t(E.une(.02, E.elipsoide((0, 0, 0), (.42, .42, .36)), E.barrido([(0, 0, -.42), (0, 0, .42)], .20, tapa=.05)), .05, 60)
        self.hueso = t(E.barrido([(0, 0, -.5), (0, 0, 0), (0, 0, .5)], [.17, .11, .17]), .035, 90, E.HUESO)
        a = np.linspace(0, 2 * math.pi, 30)
        self.aro = t(E.barrido(np.c_[.45 * np.cos(a), 0 * a, .45 * np.sin(a)], .065, None, (0, 1, 0)), .03, 260)
        self.gota = t(E.une(.03, E.barrido([(0, 0, 0), (0, 0, -.5), (0, 0, -1)], [.10, .17, .02], [.07, .10, .02], (0, 1, 0)), E.elipsoide((0, 0, .04), (.10, .10, .07))), .03, 160)


def cara_a(d):
    """Axes that turn a piece facing -y towards d, upright."""
    d = np.asarray(d, float) * (1, 1, 0)
    d = d / np.linalg.norm(d)
    return np.stack([np.cross(-d, (0, 0, 1)), -d, np.array((0, 0, 1.0))], 1)


def colgante(P, J, p, d, w, r, largo=.07, plumas=1, tam=.011, tonos=(PARDO, CREMA), medalla=0.0):
    """Beads on a cord from p down, with a medal or feathers at its end: one of the sheet's charms. `w`: a function of the points."""
    p, d = np.asarray(p, float), np.asarray(d, float)
    pon = lambda q: P.pon(q, w(q[0]))
    z = 0.0
    G = cara_a(d)
    while z < largo - tam:
        pon(W.llevar(J.cuenta, p - (0, 0, z + tam * .5) + d * .002, G, tam * r.uniform(.8, 1.15)))
        z += tam * r.uniform(.9, 1.7)
    fin = p - np.array((0, 0, largo))
    if medalla:
        pon(W.llevar(J.moneda, fin - (0, 0, medalla * .5) + d * .004, G, medalla))
        fin = fin - np.array((0, 0, medalla))
    for k in range(plumas):
        t = tonos[int(r.integers(0, len(tonos)))]
        x = (k - (plumas - 1) / 2) * .012
        pon(pluma(fin + G[:, 0] * x, fin + G[:, 0] * x * 2.2 + d * .008 - (0, 0, r.uniform(.055, .085)), d, .0085, t, r))


class Falda:
    """What hangs from the belt: at each angle a line down clear of the legs, and the weights of what follows them."""

    def __init__(self, P, T, z=.955):
        self.P, self.T, self.z = P, T, z

    def en(self, t, z, f=.03):
        return self.T.en(t, z - .012 * math.cos(t), f)

    def baja(self, t, l, f, abre, sale=.030, vuela=.13):
        p, d = self.en(t, self.z, f)
        a = np.cross(d, (0, 0, 1)) * (vuela * l * math.sin(t * 7.3 + l * 20))                 # (each falls a little to one side)
        return np.array([p + d * (abre * k ** 2.2 + sale * math.sin(math.pi * min(k * 1.4, 1) * .5)) + a * math.sin(math.pi * k * 1.3) - np.array((0, 0, l * k)) for k in (0, .25, .5, .75, 1)]), d

    def pesos(self, V):
        V = np.asarray(V)
        k = ss(.90, .62, V[:, 2])[:, None] * .55
        i = .5 + .5 * np.tanh(V[:, :1] / .05)
        f = self.P.fijo
        return f(Hips=1) * (1 - k) + (f(ThighLeft=1) * i + f(ThighRight=1) * (1 - i)) * k

    def pon(self, q):
        self.P.pon(q, self.pesos(q[0]))


def cinturon(P, T, H, r, filas, tonos, bulto=.004):
    """The sash: several twisted turns of cloth over one another, tight round the hips (Berón: «el cinturón debe ir ajustado»)."""
    M = type("M", (), {"en": staticmethod(lambda t, z, f: T.en(t, z - .012 * math.cos(t), f))})
    for k, (z0, z1, w, f) in enumerate(filas):
        q = venda(M, z0, z1, r.uniform(0, 6), 1.04, w, tonos[k % len(tonos)], r, f + bulto * .3, arruga=.45, paso=.10, ladea=.002 + .005 * r.random())
        # (it bends a little with the skin under it; never with the hands beside it, which pulled it out)
        P.pon(q, solo(P, P.piel(np.array(q[0])), "Hips", "Back", "ThighLeft", "ThighRight") * .3 + H * .7)


def faldon(P, F, r):
    """Under the rags, a short closed skirt."""
    n, m = 72, 7
    V, C = [], []
    for j in range(m):
        for i in range(n):
            t = 2 * math.pi * i / n
            z = .985 - (.185 + .014 * math.sin(i * 2.3)) * j / (m - 1)
            q, d = F.en(t, max(z, .87), .0015 + .012 * j / (m - 1) + .0012 * math.sin(i * 1.4))     # (under the sash, which is tight)     # (lower there are only the legs)
            q[2] -= max(.87 - z, 0)
            V.append(q)
            C.append(E.rgb(OSCURO[0]) + (E.rgb(OSCURO[1]) - E.rgb(OSCURO[0])) * (.5 + .5 * math.sin(i * 1.4)) * r.uniform(.8, 1.2))
    P.pon((V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m - 1) for i in range(n)], C), F.pesos(V))


def extremidades(P, body):
    """The four limbs measured: arms and legs, left and right."""
    br, pi = {}, {}
    for s, l in ((1, "Left"), (-1, "Right")):
        br[s] = Miembro(body, P.W[f"Shoulder{l}"] + P.W[f"Forearm{l}"] + P.W[f"Hand{l}"] > .5, np.linspace(.87, 1.30, 14))
        pi[s] = Miembro(body, P.W[f"Thigh{l}"] + P.W[f"Shin{l}"] + P.W[f"Foot{l}"] > .5, np.linspace(.10, .62, 14))
    return br, pi


def cabeza_pesos(P, V):
    k = ss(1.56, 1.42, np.asarray(V)[:, 2])[:, None]
    return P.fijo(Head=1) * (1 - k) + (P.fijo(Neck=1) * .45 + P.fijo(Chest=1) * .55) * k


# ── Her ────────────────────────────────────────────────────────────────────────────────────────────────────────────

def trazos(X, zona, u, v, lista):
    """A mask of tapered brush strokes: each a line of points (u, v) and its width."""
    m = np.zeros(X.size)
    i = np.where(zona.ravel())[0]
    for p, w in lista:
        m[i] = np.maximum(m[i], W.cuchilla(u.ravel()[i], v.ravel()[i], np.array(p, float), w))
    return m.reshape(X.shape)


def pintar_ella(x, y, z, over, L_):
    """Gold on her skin: a split dart on the forehead, strokes on each cheek (the shoulders' stripes, in `rayas`)."""
    ax = np.abs(x)
    cara = (y < -.05) & (ax < .085) & (z > 1.54) & (z < 1.75)
    m = trazos(x, cara, ax, z, [([(.0078, 1.668), (.0110, 1.688), (.0140, 1.712)], .0024), ([(.0180, 1.690), (.0210, 1.706), (.0220, 1.722)], .0013),
                                ([(.020, 1.620), (.036, 1.6245), (.052, 1.632), (.068, 1.645)], .0022), ([(.047, 1.627), (.052, 1.610), (.050, 1.592)], .0023), ([(.060, 1.634), (.066, 1.616), (.066, 1.600)], .0017), ([(.056, 1.590), (.060, 1.578), (.058, 1.566)], .0013)])
    over(m, 0xe0a85e, .80)
    musculos(x, y, z, over, .55)


def musculos(x, y, z, over, k):
    """The painted shade of the trunk's muscles, as the sheets draw it."""
    ax = np.abs(x)
    n = lambda d, w: np.exp(-(d / w) ** 2)
    delante = ss(-.01, -.04, y) * (ax < .15)
    s = n(x, .0055) * ss(1.03, 1.06, z) * ss(1.235, 1.21, z)
    borde = np.interp(z, (1.02, 1.10, 1.22), (.052, .062, .070))
    s = np.maximum(s, .8 * n(ax - borde, .008) * ss(1.01, 1.05, z) * ss(1.24, 1.20, z))
    for q in (1.195, 1.150, 1.105):
        s = np.maximum(s, .6 * n(z - q + .012 * (ax / .06) ** 2, .005) * ss(borde, borde - .012, ax))
    s = np.maximum(s, .8 * n(z - (1.000 + .85 * (ax - .055)), .008) * ss(.045, .065, ax) * ss(.145, .125, ax))
    over(s * delante * k, 0x1a0d08, .8)
    esp = ss(.04, .07, y) * (ax < .15) * ss(1.00, 1.06, z) * ss(1.46, 1.40, z)
    over(np.maximum(n(x, .007), .5 * n(ax - .085 - .02 * np.sin((z - 1.1) * 9), .010) * (z > 1.25)) * esp * k, 0x1a0d08, .8)


L.CARAS["sabana-ella"] = dict(
    base="mujer", craneo=.93, armX=R.ARM_X, skin=0x5b392a, eyes=0xc9943c, eyeTex=True, eyeScale=1.02, eyeBack=.0008, lidsOver=True, gazeUp=0.0, irisDeg=29, pupilDeg=9, eyeWhite=(.72, .66, .60), lidShade=.5, nostril=.5,
    robust=-.014, muscle=.001, shoulderDrop=.016, neckSlim=.20, waistIn=.06, hipsOut=.0, smile=0, lamina=True, lipCurve=.0004, lipW=.0245, lipUp=.0165, lipLo=.0190, lipColor=0x7c4538, lipAlpha=.80, mouthLine=.55, lowerFace=0,
    browColor=0x0a0706, browArch=.55, browPeak=1.7, browY=.0165, browThick=.0044, browIn=.0125, browOut=.0640, browTail=.0010, browSlope=.0070, browInner=-.0014, browNoise=.15, browHairs=.2, browFade=.006, browSoft=.0013, browAlpha=.97, lashW=.0036, lashOut=.6, creaseA=.6,
    eyeShadow=.5, shadowColor=0x1c0f0b, blush=.06, blushColor=0x9a5a3a, shadows=[("eye", -.013, .009, .008, .007, .30), ("nose_tip", .0120, .012, .0045, .016, .22), ("mouth", 0, -.0200, .015, .0040, .32), ("cheek", .012, -.026, .012, .022, .34)],
    molde=dict(ojo=(0, .004, 0), ojera=(.028,), perfil=[(1.688, 1.688, -.1385), (1.657, 1.657, -.1440), (1.645, 1.641, -.1400), (1.628, 1.628, -.1490), (1.612, 1.615, -.1625), (1.598, 1.600, -.1535),
                                                          (1.588, 1.5905, -.1590), (1.571, 1.574, -.1585), (1.558, 1.565, -.1515), (1.548, 1.546, -.1530), (1.540, 1.532, -.1460)]),
    jawFade=(1.600, 1.515), faceX=[(1.500, 1.0), (1.525, .84), (1.545, .77), (1.562, .81), (1.590, .88), (1.620, .955), (1.650, .985), (1.690, 1.0), (1.730, 1.0)],
    face=[("scale", "eye", (.024, .03, .013), (1.14, 1, .90)), ("move", "eye", (.010, .02, .008), (0, 0, .0034), (.016, 0, .002)), ("move", "eye", (.014, .02, .0045), (0, -.0006, -.0028), (0, -.006, .0090)),
          ("move", "eye", (.014, .02, .0040), (0, 0, .0030), (0, -.004, -.0085)), ("move", "brow", (.022, .02, .008), (0, -.0030, -.0028)),
          ("scale", "nose_tip", (.016, .018, .013), (1.06, 1, .96), (0, .004, -.004)), ("scale", "bridge", (.012, .018, .016), (.88, 1, 1), (0, 0, -.012)), ("move", "ala", (.008, .012, .006), (.0010, 0, .0016)),
          ("move", "mouth", (.018, .012, .0050), (0, -.0024, .0078), (0, 0, -.0045)), ("move", "mouth", (.018, .012, .0055), (0, -.0028, -.0076), (0, 0, -.0145)), ("move", "corner", (.012, .013, .008), (-.0015, 0, .0040)),
          ("move", "cheek", (.018, .030, .013), (.0024, -.0030, .0020), (.006, 0, .002)), ("move", "cheek", (.016, .030, .014), (-.0026, .0020, 0), (.004, 0, -.024)), ("move", "chin", (.016, .02, .013), (0, -.0040, -.0045))])
sys.modules["lamina_sabana-ella"] = types.SimpleNamespace(pintar=pintar_ella)      # (paint_skin asks each sheet's module for its marks)


class Rastas:
    """A head of dreadlocks gathered into one mesh with the head's, the neck's and the chest's weights."""

    def __init__(self, Q, semilla):
        S, self.r = R.Skull(), np.random.default_rng(semilla)
        S.close, S.slack = .1, .004
        P = W.Percha.__new__(W.Percha)
        P.Q, P.V, P.F, P.C, P.P, P.cuenta = Q, [], [], [], [], {}
        self.S, self.P = S, P

    def pon(self, q):
        self.P.pon(q, cabeza_pesos(self.P, q[0]))

    def mecha(self, th0, e0, th1, r1, z1, grosor, alto=.018, onda=.008, m=17, oros=0, envuelve=0.0, tela=False, riza=0.0):
        """From the scalp at (th0, e0) over the head, then free to (angle th1, radius r1, height z1), its end flicked out by `riza`."""
        S, r, c0 = self.S, self.r, np.array((0, -.012, 0))
        A = [S.at(th0, e0, .000)[0], S.at(th0 + (th1 - th0) * .15, e0 * .85 + 8, alto * .8)[0], S.at(th0 + (th1 - th0) * .5, e0 * .45 + 12, alto)[0]]
        t = math.radians(th1)
        d = np.array((math.sin(t), -math.cos(t), 0))
        z0, q0 = A[-1][2], np.linalg.norm((A[-1] - c0)[:2])
        for k in (.30, .65, 1):
            z = z0 + (z1 - z0) * k
            rr = q0 + (r1 - q0) * k ** 1.1
            if z < 1.50:                                               # it lies on the shoulders and the chest, not in them
                rr = max(rr, np.interp(z, (1.20, 1.32, 1.42, 1.50), np.interp(abs(math.cos(t)), (0, 1), (.20, .135)) * np.array((.98, 1, .92, .60))))
            A.append(c0 + d * (rr + riza * k ** 4) + (0, 0, z + riza * .35 * k ** 4))
        C, s = E.curva(A, m)
        f, v = r.uniform(0, 6.28), r.uniform(.8, 1.5)
        T, L_, N = E.marcos(C, (0, -1, .3))
        C = C + (L_ * np.sin(s * v * 6.28 + f)[:, None] + N * .6 * np.sin(s * v * 6.28 + f + 1.2)[:, None]) * (onda * s)[:, None]
        self.pon(rasta(C, grosor, r, (0x3a2012, 0x9a6236) if tela else (0x0c0807, 0x463022), oros))
        if envuelve:
            i = int(r.integers(2, m // 2))
            self.pon(envuelta(C[i:i + int(envuelve * m) + 2], grosor, r, envuelve * 9))

    def base(self, linea):
        """The scalp under them, down to the hairline."""
        o = R.scalp(linea, R.material("pelo-raiz", 0x1f1510, .9), .004)
        o.vertex_groups.new(name="Head").add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
        return o


def rastas_ella(Q):
    """Long dreadlocks gathered over the brow by a golden ring, high on the crown, down over the shoulders and the back."""
    K = Rastas(Q, 31)
    S, r, P, pon, mecha = K.S, K.r, K.P, K.pon, K.mecha
    g = lambda a: float(r.normal(0, a))
    for i in range(92):                                                # the back and the sides, to the shoulder blades and lower
        th = r.uniform(70, 290)
        lado = abs(((th + 180) % 360) - 180)
        z1 = r.uniform(1.22, 1.42) if lado > 125 else r.uniform(1.38, 1.50)
        mecha(th + g(12), r.uniform(8, 78), th + g(9), r.uniform(.124, .165) + (.055 * r.random() if lado < 125 else .02 * r.random()), z1, r.uniform(.0072, .0112), r.uniform(.014, .034), r.uniform(.012, .026), 18, int(r.random() < .55) + int(r.random() < .30), .25 * (r.random() < .16), r.random() < .16, r.uniform(.01, .10))
    for i in range(22):                                                # in front of the ears, over the collarbones
        s = SX[i % 2]
        th = r.uniform(56, 86)
        mecha(s * (th - 8), r.uniform(20, 62), s * (th - 6 + g(7)), r.uniform(.108, .140), r.uniform(1.36, 1.50), r.uniform(.0055, .0080), r.uniform(.014, .024), .010, 18, int(r.integers(1, 4)), .3 * (r.random() < .3), r.random() < .25, r.uniform(0, .05))
    for s in SX:                                                       # the two that frame her face, braided with gold
        for th, e, z, k in ((42, 38, 1.24, .9), (50, 32, 1.31, 0)):
            mecha(s * th, e, s * (th + 10), .104 + .004 * k, z, .0056, .014, .004, 20, 6, k)
    for s, th, z in ((1, 20, 1.625), (-1, 23, 1.610), (-1, 32, 1.590), (1, 34, 1.600)):     # thin ends loose on the forehead's sides
        mecha(s * th * .6, 44, s * (th + 14), .108, z, .0030, .012, .004, 12, 1)
    for i in range(64):                                                # the crown: they spring up from the ring, loop and fall outwards
        a = math.radians(r.uniform(24, 336))
        e = r.uniform(50, 84)
        b = S.at(math.degrees(a), e, .000)[0]
        d = np.array((math.sin(a), -math.cos(a) * .8 + .35, 0))
        d /= np.linalg.norm(d)
        h, l = r.uniform(.026, .058), r.uniform(.040, .080)
        fin = b + d * (l + .02) + (0, 0, -r.uniform(.030, .200))          # (some to the ears, some hardly down)
        C, _ = E.curva([b, b + d * l * .22 + (0, 0, h * .85), b + d * l * .62 + (0, 0, h), fin], 14)
        pon(rasta(C, r.uniform(.0070, .0105), r, oros=int(r.random() < .5)))
    for i in range(16):                                                # the parting: drawn back from the forehead under the ring
        s = SX[i % 2]
        th = r.uniform(2, 34)
        C, _ = E.curva([S.at(s * th, 44 + 2 * r.random(), .001)[0], S.at(s * (th * 1.25 + 3), 58, .011)[0], S.at(s * (th * 1.9 + 8), 74, .018)[0], S.at(s * (th + 95), 80, .024)[0], S.at(s * (th + 105), 55, .030)[0]], 14)
        pon(rasta(C, r.uniform(.0050, .0068), r, oros=int(r.random() < .3)))
    J = Joyas()
    o, n = S.at(0, 47, .016)                                            # the ring and its medal over the forehead
    pon(W.llevar(J.aro, o, cara_a(n), .040))
    pon(W.llevar(J.medalla, o + n * .002, cara_a(n), .026))
    for s in SX:                                                       # a loop of gold behind each ear, and the long drop in it
        q, n = S.at(s * 74, 34, .022)
        pon(W.llevar(J.aro, q, cara_a(n), .036))
        pon(E.cadena([q - (0, 0, .018), S.at(s * 80, 6, .030)[0], np.array((.104 * s, -.020, 1.610))], .012, .0016, ORO))
        e_ = np.array((.090 * s, -.018, 1.612))
        pon(W.llevar(J.gota, e_, cara_a((s, -.5, 0)), .052))
        pon(W.llevar(J.aro, e_ - (0, 0, .010), cara_a((s, -.3, 0)), .024))
    base = K.base(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (44, 42, 34, 14, -8, -16, -50)))
    return [base, P.malla("pelo", E.material("rastas", .7, 0, .25))]


def corpino(P, T, body, r):
    """Her top: leather bound across the chest, tied at its middle, with straps to the neck and cloth over the shoulders."""
    n, m = 96, 9
    a, b = E.rgb(0x1d120d), E.rgb(0x4c3222)
    V, C = [], []
    for j in range(m):
        k = j / (m - 1)
        for i in range(n):
            t = 2 * math.pi * i / n
            u = abs((t + math.pi) % (2 * math.pi) - math.pi)
            zt = 1.300 + .078 * math.exp(-((u - .62) / .34) ** 2) + .010 * (u > 1.5)
            zb = 1.232 + .012 * math.exp(-(u / .22) ** 2) + .010 * ss(1.2, 2.0, u) + .004 * math.sin(i * 1.7)
            z = zb + (zt - zb) * k
            p, d = T.en(t, z, .0045 + .0025 * math.sin(i * 1.1 + k * 7) * (u > .2) + .003 * (j in (0, m - 1)))
            V.append(p)
            C.append((E.rgb(FILO) * .55 if j in (0, m - 1) else a + (b - a) * (.5 + .5 * math.sin(i * .8 + k * 9))) * r.uniform(.8, 1.15))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)], C), P.piel(np.array(V)))
    bv = T.b
    pon = lambda q, f=16: P.pon(q, P.piel(np.array(q[0]), f))
    for s in SX:
        for x0, w in ((.060, .0095), (.098, .0070)):                    # straps over each breast to the shoulder, and behind
            pon(correa(bv, [(x0 * s, -.16, 1.355), (.082 * s, -.13, 1.425), (.092 * s, -.05, 1.475), (.095 * s, .03, 1.475), (.085 * s, .10, 1.42), (.060 * s, .14, 1.31)],
                       [(0, -1, .1), (0, -1, .5), (0, -.4, 1), (0, .5, 1), (0, 1, .5), (0, 1, 0)], w, .003, PARDO, r))
        pon(correa(bv, [(.010 * s, -.16, 1.300), (.060 * s, -.16, 1.262), (.115 * s, -.12, 1.236), (.150 * s, -.02, 1.232)], [(0, -1, 0), (0, -1, 0), (.6 * s, -1, 0), (s, -.2, 0)], .0065, .0035, ROJIZO, r))
        pon(correa(bv, [(.004 * s, -.17, 1.282), (.030 * s, -.17, 1.335), (.075 * s, -.15, 1.378)], [(0, -1, 0)] * 3, .0060, .0035, ORO[1:], r))
        # the lacing down the flanks, ending in rags
        for t, z, l in ((.95, 1.236, .13), (1.25, 1.238, .20), (1.55, 1.240, .17), (2.2, 1.240, .12), (.55, 1.232, .08)):
            p, d = T.en(t * s, z, .006)
            q = W.tira([p, p + d * .012 - (0, 0, l * .5), p + d * .008 - (0, 0, l)], .0060, d, PARDO if r.random() < .6 else ROJO, r, 8)
            P.pon(q, P.piel(p))
        # cloth over each shoulder: one length hangs before, one behind, and rags fall on the arm
        for x, y, tn, w, l in ((.108, -.03, ROJIZO, .046, .19), (.135, -.02, PARDO, .040, .15), (.092, -.03, CREMA, .022, .24), (.100, .04, OSCURO, .044, .20), (.130, .05, ROJO, .036, .17)):
            de = -1 if y < .02 else 1
            c = [R.land(bv + [R.bvh_of([body])[0]], q, dd, .10)[0] for q, dd in (((x * s, .01, 1.46), (0, 0, 1)), ((x * s * 1.02, .06 * de, 1.44), (0, .7 * de, 1)), ((x * s * 1.05, .11 * de, 1.38), (0, de, .2)))]
            c = [np.array(q) + (0, .009 * de, .009) for q in c]
            c.append(c[-1] + np.array((.010 * s, .010 * de, -l * .55)))
            c.append(c[-1] + np.array((.004 * s, .004 * de, -l * .45)))
            q = pano(c, w, (0, .4 * de, 1), tn, r, 13, 5, .16, filo=FILO)
            P.pon(q, P.piel(np.array(c[1]), 40))
        for i in range(26):
            a0 = r.uniform(-1.2, 1.2)
            p = np.array(R.land(R.bvh_of([body]), (.165 * s, .05 * math.sin(a0), 1.45), (.45 * s, .3 * math.sin(a0), 1), .10)[0])
            d = np.array((s * 1.0, .8 * math.sin(a0), 0))
            l = r.uniform(.07, .19)
            q = W.tira([p + (0, 0, .008), p + d * .040 + (0, 0, -.008), p + d * r.uniform(.055, .085) + (0, 0, -l)], r.uniform(.010, .019), d + (0, 0, .5), (PARDO, ROJIZO, OSCURO, ROJO)[i % 4], r, 9)
            P.pon(q, P.piel(np.array((.16 * s, 0, 1.44)), 40))


def collares(P, T, J, r):
    """Three necklaces: a chain with a heart, a rope of big beads with a stone, a medal low between the breasts; and charms."""
    from mathutils import Vector
    pecho = P.fijo(Chest=1)

    def lazo(x0, z0, cae, f=.006, n=40, frente=True):
        out = []
        for u in np.linspace(-1, 1, n):
            x, z = x0 * u * (1 + .12 * (1 - u * u)), z0 - cae * (1 - abs(u) ** 2.2)
            h = R.land(T.b, (x, -.13, z), (0, -1, .15), .14, .34)[0]
            out.append(np.array(h) + (0, -f, .001))
        return np.array(out)
    pon = lambda q: P.pon(q, pecho)
    c = lazo(.062, 1.485, .050)
    pon(E.cadena(c, .0085, .0011, ORO))
    pon(W.llevar(W.talla(E.une(.05, E.espejo(E.elipsoide((.17, 0, .12), (.22, .13, .24))), E.elipsoide((0, 0, -.18), (.20, .12, .32))), .05, 260, ORO, radio=.1), c[20] + (0, -.003, -.010), None, .026))
    c = lazo(.082, 1.478, .086, .009)
    k = 0
    for i in range(1, len(c) - 1):
        if i % 2:
            pon(W.llevar(J.cuenta if i % 4 == 1 else J.hueso, c[i], E.eje(c[i + 1] - c[i - 1]), .0145 if i % 4 == 1 else .017))
            k += 1
    pon(W.llevar(J.moneda, c[20] + (0, -.004, -.004), None, .030))
    pon(W.llevar(W.talla(E.elipsoide((0, 0, 0), (.4, .25, .4)), .06, 160, (0x2a1206, 0x8a4a1c, 0xe8a860), radio=.1), c[20] + (0, -.009, -.004), None, .018))
    c = lazo(.098, 1.470, .150, .008)
    pon(E.barrido and W.talla(E.barrido(c, .0032), .0016, 900, (0x170d08, 0x4a3020, 0x8a6240), radio=.004))
    pon(W.llevar(J.medalla, c[20] + (0, -.006, -.014), None, .042))
    for x, l, md in ((0, .055, 0), (-.012, .035, 0), (.012, .040, 0)):
        colgante(P, J, c[20] + (x, -.004, -.036), (0, -1, 0), lambda V: pecho, r, l, 1, .009)
    for i in (6, 10, 14, 26, 30, 34):
        colgante(P, J, c[i], (0, -1, 0), lambda V: pecho, r, .016, 1 if i in (10, 30) else 0, .009, medalla=.015 if i in (6, 14, 26, 34) else 0)


def cadera_ella(P, T, J, r):
    """The sash with its great medal, the smaller ones at its sides, and the torn skirt open over the thighs."""
    H = P.fijo(Hips=1)
    cinturon(P, T, H, r, ((.958, .966, .024, .007), (.985, .975, .022, .010), (1.006, 1.002, .018, .008), (1.026, 1.018, .014, .007), (.985, 1.020, .013, .013), (1.015, .968, .015, .012)), (PARDO, ROJIZO, PARDO, OSCURO, CREMA, ROJIZO))
    F = Falda(P, T, .962)
    p, d = F.en(0, .980, .020)
    P.pon(W.llevar(J.medalla, p, cara_a(d), .074), H)
    P.pon(W.llevar(J.aro, p + (0, -.004, -.004), cara_a(d), .094), H)
    for t, z, e, f in ((.50, .998, .046, .019), (-.50, .998, .046, .019), (1.25, .990, .040, .018), (-1.25, .990, .040, .018), (math.pi, .985, .080, .020), (2.6, .996, .040, .018), (-2.6, .996, .040, .018)):
        p, d = F.en(t, z, f)
        P.pon(W.llevar(J.medalla if e > .06 else J.moneda, p, cara_a(d), e), H)
    p, d = F.en(0, .905, .030)
    P.pon(W.llevar(J.medalla, p, cara_a(d), .050), H)
    colgante(P, J, p - (0, 0, .026), d, lambda V: H, r, .055, 3, .012)
    ch = lambda a, b, cae: np.array([np.array(a) * (1 - u) + np.array(b) * u - np.array((0, 0, cae * 4 * u * (1 - u))) + np.array((0, -.012 * math.sin(math.pi * u), 0)) for u in np.linspace(0, 1, 24)])
    for t0, t1, cae in ((-.50, 0, .040), (0, .50, .040), (-1.2, -.5, .035), (.5, 1.2, .035), (2.6, math.pi, .035), (-math.pi, -2.6, .035)):
        P.pon(E.cadena(ch(F.en(t0, .975, .022)[0], F.en(t1, .975, .022)[0], cae), .0130, .0018, ORO), H)
    faldon(P, F, r)
    # cloth: (angle, length, half width, tones, out, opens)
    ps = [(0, .66, .062, OSCURO, .012, .02), (-.16, .56, .050, OSCURO, .018, .02), (.17, .72, .050, OSCURO, .020, .03), (.08, .48, .040, PARDO, .024, .02), (.30, .46, .026, PARDO, .024, .03), (-.30, .50, .026, ROJIZO, .024, .03), (-.05, .36, .024, PARDO, .030, .03),
          (.27, .26, .020, CREMA, .036, .02), (-.27, .30, .021, CREMA, .036, .02), (.40, .20, .020, CREMA, .034, .02), (-.42, .17, .020, ROJO, .036, .02),
          (math.pi, .66, .075, OSCURO, .014, .05), (2.88, .58, .062, OSCURO, .020, .06), (-2.88, .62, .062, OSCURO, .020, .06), (2.72, .48, .034, PARDO, .026, .06), (-2.70, .44, .034, ROJO, .026, .06), (3.05, .36, .026, CREMA, .034, .06), (-3.0, .30, .026, OLIVA, .034, .06)]
    for t, l, w, tn, f, ab in ps:
        c, d = F.baja(t, l, f * .5, ab)
        F.pon(pano(c, w, d, tn, r, 15, 5, filo=None))
    tn = (PARDO, ROJO, ROJIZO, OSCURO, OLIVA, PARDO, CREMA)
    for s in SX:
        for i in range(17):                                            # short overlapping rags round each hip
            t = r.uniform(.62, 2.6)
            c, d = F.baja(s * t, r.uniform(.12, .22), .008 + .0006 * i, .020 + .03 * r.random(), .02)
            F.pon(pano(c, r.uniform(.022, .036), d, tn[i % 7], r, 8, 5, cola=.5, filo=FILO if i % 4 == 0 else None))
        for t, l, w, q in ((.80, .40, .030, PARDO), (.92, .36, .028, ROJIZO), (1.12, .52, .034, OSCURO), (1.35, .60, .030, ROJO), (1.55, .48, .034, PARDO), (1.80, .58, .034, OSCURO), (2.1, .54, .036, PARDO), (2.4, .56, .036, ROJIZO)):
            c, d = F.baja(s * t, l * r.uniform(.9, 1.08), .012, .11, .03)                # and the long ones that fly out
            F.pon(pano(c, w, d, q, r, 14, 4, .30, .3, .4, FILO if q in (ROJIZO, OSCURO) else None))
        for t, l in ((.36, .20), (.75, .11), (1.05, .16), (1.7, .13), (2.5, .15)):
            c, d = F.baja(s * t, .03, .018, .01, .01)
            colgante(P, J, c[-1], d, F.pesos, r, l * .6, 1 + int(r.random() < .5), .011, (PARDO, CREMA, ROJIZO), .020 * (r.random() < .6))


def solo(P, w, *huesos):
    """The weights `w` with only these joints': beside the hip, the skin's nearest points are not always the arm's."""
    w = np.atleast_2d(w) * (sum(P.fijo(**{h: 1}) for h in huesos) > 0)
    s = w.sum(1, keepdims=True)
    return np.where(s > 1e-6, w / np.maximum(s, 1e-6), P.fijo(**{huesos[0]: 1}))


def vendas_brazo(P, M, s, J, r, alto, muneca=True):
    """The forearm bound from under the elbow to the hand, in many turns, with golden hoops and loose ends."""
    lado = "Left" if s > 0 else "Right"
    pon = lambda q: P.pon(q, solo(P, P.piel(np.array(q[0]), 10), *(f"{h}{lado}" for h in ("Forearm", "Hand", "Shoulder"))))
    n = 9
    zs = np.linspace(alto, .892, n)
    tn = (PARDO, ROJIZO, OSCURO, PARDO, CREMA, ROJIZO, PARDO, OSCURO, PARDO)
    for k in range(n - 1):
        pon(venda(M, zs[k], zs[k + 1] + (.018 if k % 2 else -.006), r.uniform(0, 6), 1.25, .0125, tn[k], r, .003 + .0012 * (k % 3)))
    for k in range(3):
        pon(venda(M, zs[0] - .01 - .03 * k, zs[-1] + .05 - .012 * k, r.uniform(0, 6), -.9, .0065, ORO[:2] if k else CREMA, r, .0085))
    for z, w in ((.985, .0075), (.918, .0070), (.900, .0045)):
        q = venda(M, z, z + .004, r.uniform(0, 6), 1.02, w, ORO[1:], r, .0095, 0xf2c680, .1)
        pon(q)
    for k in range(6):
        t, z = r.uniform(.3, 4), r.uniform(.93, alto)
        p, d = M.en(t * s, z, .008)
        q = W.tira([p, p + d * .020 - (0, 0, .015), p + d * .026 - (0, 0, r.uniform(.04, .08))], .0065, d, tn[k], r, 7)
        P.pon(q, P.fijo(**{f"Forearm{lado}": 1}))


def vendas_pierna(P, M, s, J, r, alto=.42):
    """Strips crossed up the shin, bound at the ankle, and the foot tied like a sandal."""
    lado = "Left" if s > 0 else "Right"
    S, Fp = P.fijo(**{f"Shin{lado}": 1}), P.fijo(**{f"Foot{lado}": 1})
    tn = (PARDO, OSCURO, ROJIZO, CREMA, PARDO)
    pon = lambda q: P.pon(q, S)
    for k in range(5):
        a = r.uniform(0, 6)
        z0 = alto - .035 * k - .01
        pon(venda(M, z0, max(z0 - .17, .13), a, 1.15, .0085, tn[k], r, .0035 + .001 * k))
        pon(venda(M, z0 - .01, max(z0 - .19, .13), a + 1, -1.15, .0075, tn[(k + 2) % 5], r, .0045 + .001 * k))
    pon(venda(M, alto, alto - .008, r.uniform(0, 6), 1.03, .012, ROJIZO, r, .006))
    pon(venda(M, alto - .045, alto - .06, r.uniform(0, 6), 1.03, .009, PARDO, r, .008))
    for k, (z, w) in enumerate(((.205, .013), (.180, .012), (.158, .012), (.136, .011), (.118, .009))):
        pon(venda(M, z, z - .006, r.uniform(0, 6), 1.04, w, tn[(k + 2) % 5], r, .0075 + .002 * (k % 2)))
    for z in (.193, .147, .262):
        pon(venda(M, z, z - .004, r.uniform(0, 6), 1.02, .0040, ORO[1:], r, .0125, 0xf2c680, .1))
    for k in range(9):
        z = r.choice((alto, alto - .05, .20, .17))
        p, d = M.en(r.uniform(-2.6, 2.6), z, .008)
        q = W.tira([p, p + d * .024 - (0, 0, .012), p + d * .030 - (0, 0, r.uniform(.04, .075))], .0075, d, tn[k % 5], r, 7)
        pon(q)
    p, d = M.en(.5 * s, .165, .013)
    P.pon(W.llevar(J.moneda, p, cara_a(d), .026), S)
    # the foot: two straps over the instep, one round the heel
    bf = R.bvh_where(P.body, lambda c: c.z < .13 and c.x * s > 0)
    x0 = M.C[0][0]
    for y0, y1, tn_ in ((-.035, -.075, PARDO), (-.070, -.030, ROJIZO), (-.085, -.092, ORO[:2])):
        c = [(x0 - .050 * s, y0, .012), (x0 - .030 * s, (y0 * 2 + y1) / 3, .06), (x0 + .004 * s, (y0 + y1) / 2, .08), (x0 + .034 * s, (y0 + y1 * 2) / 3, .05), (x0 + .052 * s, y1, .012)]
        try:
            q = correa(bf, c, [(-s, 0, .1), (-.6 * s, 0, 1), (0, -.2, 1), (.6 * s, 0, 1), (s, 0, .1)], .0085, .0035, tn_, r, .007, .06)
            P.pon(q, Fp)
        except ValueError:
            pass


def rayas(P, M, s, linea, huesos, color=0xe0a85e, ancho=.0042):
    """Three stripes of paint laid on the skin, whose picture is too coarse off the face for a clean edge. `linea`: of the
    stripe k at u, 0 to 1, the angle and the height."""
    for k in range(3):
        n = 14
        V, C = [], []
        for i in range(n):
            u = i / (n - 1)
            t, z = linea(k, u)
            w = ancho * math.sin(math.pi * min(u * .9 + .1, 1)) ** .7 + .0003
            for q in (-1, 0, 1):
                V.append(M.en(s * t, z + q * w, .0016 if q == 0 else .0010)[0])
                C.append(E.rgb(color) * (1 if q == 0 else .8))
        F = [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(n - 1) for j in range(2)]
        P.pon((V, F if s < 0 else [f[::-1] for f in F], C), solo(P, P.piel(np.array(V), 10), *huesos))


def ella():
    import persona_realista as Q
    Q.PERSONAS["sabana-ella"] = L.CARAS["sabana-ella"]
    body, eyes, teeth = L.desnudo("sabana-ella")
    sellar(body, Q)
    brillo(eyes)
    T, P, r, J = W.Torso(body), W.Percha(body, Q), np.random.default_rng(41), Joyas()
    P.body = body
    pelo = rastas_ella(Q)
    br, pi = extremidades(P, body)
    corpino(P, T, body, r)
    collares(P, T, J, r)
    cadera_ella(P, T, J, r)
    for s in SX:
        rayas(P, br[s], s, lambda k, u: (.55 + .95 * u, 1.335 - .020 * k + .052 * u - .012 * math.sin(u * 3)), tuple(f"{h}{'Left' if s > 0 else 'Right'}" for h in ("Shoulder", "Scapula")) + ("Chest",))
        vendas_brazo(P, br[s], s, J, r, 1.075 if s > 0 else 1.090)
        for z, w, tn in ((1.262, .010, ROJIZO), (1.246, .009, ORO[:2]), (1.275, .007, PARDO)):
            q = venda(br[s], z, z - .010 * s, r.uniform(0, 6), 1.04, w, tn, r, .005)
            P.pon(q, solo(P, P.piel(np.array(q[0]), 10), *(("ShoulderLeft", "ForearmLeft") if s > 0 else ("ShoulderRight", "ForearmRight"))))
        for k in range(4):
            p, d = br[s].en(s * (1.0 + .4 * k), 1.245, .008)
            colgante(P, J, p, d, lambda V: P.fijo(**{f"Shoulder{'Left' if s > 0 else 'Right'}": 1}), r, .020, 1, .008)
        vendas_pierna(P, pi[s], s, J, r)
    return terminar(Q, P, body, eyes, teeth, pelo)


def piel_de(body):
    """The skin's picture."""
    return next(n.image for n in body.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.name.startswith("piel"))


def sellar(body, Q):
    """Past the edges of the skin's islands, the colour of the edge: without it paint near a seam shows it as a jagged line."""
    from scipy.ndimage import binary_erosion, distance_transform_edt
    pos, ok = Q.bake_positions(body)
    ok = binary_erosion(np.asarray(ok, bool), iterations=1)
    im = piel_de(body)
    px = np.array(im.pixels[:], np.float32).reshape(*pos.shape[:2], 4)
    d, i = distance_transform_edt(~ok, return_indices=True)
    k = d < 9
    px[k] = px[i[0][k], i[1][k]]
    im.pixels.foreach_set(px.ravel())
    im.pack()


def brillo(eyes, k=.16):
    """The eyes hold a little light of their own."""
    for o in eyes:
        b = o.data.materials[0].node_tree
        n = b.nodes["Principled BSDF"]
        b.links.new(n.inputs["Base Color"].links[0].from_socket, n.inputs["Emission Color"])
        n.inputs["Emission Strength"].default_value = k


def menor(todo, k, z0=1.500):
    """A smaller head on the same body, as the sheets draw them (some eight heads tall): what the head carries, drawn in to the neck."""
    for o in todo:
        g = o.vertex_groups.get("Head")
        if not g:
            continue
        w = np.zeros(len(o.data.vertices))
        for v in o.data.vertices:
            for q in v.groups:
                if q.group == g.index:
                    w[v.index] = q.weight
        c = R.coords(o)
        R.put(o, c + (c - (0, -.020, z0)) * ((k - 1) * w)[:, None])


def terminar(Q, P, body, eyes, teeth, pelo, cuerpo=.10):
    """The outfit as one mesh, the hollows darkened, and everything on the game's skeleton."""
    print("TRI por parte", P.cuenta)
    traje = P.malla("traje", E.material("traje", .62, 0, .25))
    R.apply_mod(body, "DECIMATE", ratio=cuerpo)
    L.luz_suave(body, eyes)
    E.oclusion([traje] + pelo[1:], [traje, body] + pelo, .06, 14, .55)
    todo = [body] + eyes + teeth + pelo + [traje]
    menor(todo, .90)
    Q.game_rig(todo)
    return todo


def hacer(persona, a):
    """The script's command line: <bundle.blend> <salida.glb|blend>."""
    os.environ["PERSONA_SIN_MAIN"] = "1"
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    for p in persona():
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons))
    if a[1].endswith(".glb"):
        Q.export(a[1])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[1])


if __name__ == "__main__":
    hacer(ella, sys.argv[1:])
