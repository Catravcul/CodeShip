"""The Wendigo woman in her human form (Berón, 2026-12-26: «te comparto lamina de wendigo mujer»), from her sheet.

    python3 tools/blender/lamina_wendigo_ella.py <human_base_meshes_bundle.blend> salida.glb [libre]     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/wendigomujer[libre].glb

Freed (`libre`), she is the same body gone dark under a deer's skull with great antlers: ribs and spikes of bone, long
claws, a longer ragged skirt, and lines and eyes of blue light.

The body is the base woman's, fitted to the game's skeleton and painted (personas_lamina.py); bone and horn are sculpted
with esculpir.py, and every band, strip and feather follows the skin it hangs from, with the tools of the man's sheet
(lamina_wendigo.py). The sheet is not in the repository.
Blender space: x her left, -y front, z up; arms down.
"""
import math
import os
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from mathutils import Vector

import esculpir as E
import lamina_wendigo as W
import personas_lamina as L
import ropa_lamina as R
from pelo_lamina import hair
from ropa_lamina import ss

ID = "wendigo-ella"
SX = (1, -1)
HUESO, CUERO, ORO = W.HUESO, W.CUERO, W.ORO
ASTA = (0x0d0907, 0x3a3029, 0x8c7f70)                                  # her antlers: weathered, pale only where the light catches
PIEL = (0x0b090c, 0x211c20, 0x4a4046)                                  # hide, almost black
LUZ = 0xb9d2f2                                                         # what is painted on her skin
CY = -.050                                                             # the trunk's axis (the base woman stands a little forward)
LADO = {1: "Left", -1: "Right"}


# ── The skin: what the sheet paints on it ────────────────────────────────────────────────────────

def trazos(X, zona, u, v, lista):
    """A mask of tapered brush strokes: each a line of points (u, v) and its width."""
    m = np.zeros(X.size)
    i = np.where(zona.ravel())[0]
    for p, w in lista:
        m[i] = np.maximum(m[i], W.cuchilla(u.ravel()[i], v.ravel()[i], np.array(p, float), w))
    return m.reshape(X.shape)


def pintar(x, y, z, over, L_):
    """Smoke round the eyes; pale light on the forehead, under the eyes, down the chin, and in lines on arms and legs; dark hands."""
    ax = np.abs(x)
    g = lambda d, w: np.exp(-(d / w) ** 2)
    cara = (y < -.05) & (ax < .085) & (z > 1.53) & (z < 1.75)
    ex, _, ez = L_["eye"]
    humo = np.exp(-np.maximum(((ax - ex) / .027) ** 2 + ((z - ez + .001) / .0160) ** 2 - .55, 0) * 1.1) * cara
    over(humo, 0x09070b, .90)
    # the trunk's shade, as the sheet draws it: the belly's middle and edges, the collar bones, the spine
    delante = ss(-.06, -.10, y) * (ax < .14)
    s = .8 * g(x, .0050) * ss(1.03, 1.06, z) * ss(1.225, 1.20, z)
    borde = np.interp(z, (1.02, 1.10, 1.22), (.050, .058, .064))
    s = np.maximum(s, .6 * g(ax - borde, .008) * ss(1.01, 1.05, z) * ss(1.23, 1.19, z))
    s = np.maximum(s, .7 * g(z - (.985 + .80 * (ax - .050)), .008) * ss(.040, .060, ax) * ss(.150, .125, ax))
    over(s * delante, 0x18121a, .55)
    esp = ss(-.02, .02, y) * (ax < .14) * ss(1.00, 1.06, z) * ss(1.44, 1.38, z)
    over(g(x, .007) * esp, 0x18121a, .5)
    # the light
    m = trazos(x, cara, ax, z, [([(.0000, 1.7030), (.0045, 1.690), (.0030, 1.672), (.0006, 1.652)], .0052),
                                ([(.0040, 1.672), (.0170, 1.686), (.0300, 1.700), (.0400, 1.706)], .0026), ([(.0050, 1.662), (.0160, 1.667), (.0270, 1.676)], .0014), ([(.020, 1.6265), (.027, 1.613), (.031, 1.596), (.031, 1.578)], .0021),
                                ([(.036, 1.6260), (.044, 1.614), (.050, 1.600)], .0015), ([(.0, 1.5700), (.0008, 1.560), (.0, 1.5480)], .0019)])
    cx, cy = R.arm_centre(z)
    th = np.arctan2(y - cy, ax - cx) * .042
    brazo = (ax > .145) & (z > 1.10) & (z < 1.44) & (np.hypot(ax - cx, y - cy) < .08)
    m = np.maximum(m, trazos(x, brazo, th, z, [([(-.030, 1.400), (-.012, 1.360), (-.016, 1.318)], .0030), ([(.008, 1.395), (.016, 1.350), (.006, 1.300)], .0026),
                                               ([(-.012, 1.360), (.000, 1.340), (.004, 1.322)], .0014), ([(-.040, 1.235), (-.022, 1.190), (-.028, 1.150)], .0024)]))
    pierna = (ax > .012) & (z > .36) & (z < .86) & (y < .0)
    u = ax - np.interp(z, (.40, .52, .68, .84), (.103, .097, .105, .100))
    m = np.maximum(m, trazos(x, pierna, u, z, [([(.030, .820), (.018, .760), (.022, .690), (.010, .610)], .0036), ([(.018, .760), (.040, .720), (.046, .670)], .0022),
                                               ([(.022, .690), (-.004, .650), (-.012, .600)], .0020), ([(-.030, .790), (-.022, .735), (-.034, .690)], .0022),
                                               ([(.000, .520), (.016, .488), (.000, .450), (-.016, .488), (.000, .520)], .0024), ([(.000, .500), (.000, .470)], .0016),
                                               ([(.010, .610), (.016, .570), (.008, .545)], .0016), ([(.004, .430), (.010, .400), (.004, .372)], .0020)]))
    over(m, LUZ, .82)
    mano = (ax > .15) & (z < .93)
    over(ss(.905, .800, z) * mano, 0x0d0b10, .78)
    over(ss(.050, .012, z) * (y < -.07), 0x0d0b10, .6)


L.CARAS[ID] = dict(
    base="mujer", craneo=.93, armX=R.ARM_X, skin=0x6b5855, eyes=0x9cc0ee, eyeTex=True, eyeScale=1.02, eyeBack=.0008, lidsOver=True, gazeUp=0.0, irisDeg=29, pupilDeg=5, eyeWhite=(.74, .80, .92), lidShade=.5, nostril=.5,
    robust=-.014, muscle=.003, shoulderDrop=.016, neckSlim=.18, waistIn=.12, hipsOut=.0, smile=0, lamina=True, lipCurve=-.0003, lipW=.0245, lipUp=.0150, lipLo=.0180, lipColor=0x33232a, lipAlpha=.86, mouthLine=.55, lowerFace=0,
    browColor=0x08070a, browArch=.30, browPeak=1.5, browY=.0150, browThick=.0056, browIn=.0115, browOut=.0640, browTail=.0010, browSlope=.0105, browInner=-.0024, browNoise=.15, browHairs=.2, browFade=.006, browSoft=.0013, browAlpha=.97, lashW=.0040, lashOut=.6, creaseA=.6,
    eyeShadow=.6, shadowColor=0x0c0a10, blush=.05, blushColor=0x5a4650, shadows=[("eye", -.013, .009, .008, .007, .34), ("nose_tip", .0120, .012, .0045, .016, .26), ("mouth", 0, -.0200, .015, .0040, .36), ("cheek", .012, -.026, .012, .022, .40)],
    molde=dict(ojo=(0, .004, 0), ojera=(.028,), perfil=[(1.688, 1.688, -.1385), (1.657, 1.657, -.1440), (1.645, 1.641, -.1400), (1.628, 1.628, -.1490), (1.612, 1.615, -.1625), (1.598, 1.600, -.1535),
                                                          (1.588, 1.5905, -.1590), (1.571, 1.574, -.1585), (1.558, 1.565, -.1515), (1.548, 1.546, -.1530), (1.540, 1.532, -.1460)]),
    jawFade=(1.600, 1.515), faceX=[(1.500, 1.0), (1.525, .84), (1.545, .77), (1.562, .81), (1.590, .88), (1.620, .955), (1.650, .985), (1.690, 1.0), (1.730, 1.0)],
    face=[("scale", "eye", (.024, .03, .013), (1.14, 1, .90)), ("move", "eye", (.010, .02, .008), (0, 0, .0034), (.016, 0, .002)), ("move", "eye", (.014, .02, .0045), (0, -.0006, -.0028), (0, -.006, .0090)),
          ("move", "eye", (.014, .02, .0040), (0, 0, .0030), (0, -.004, -.0085)), ("move", "brow", (.022, .02, .008), (0, -.0030, -.0028)),
          ("scale", "nose_tip", (.016, .018, .013), (1.02, 1, .96), (0, .004, -.004)), ("scale", "bridge", (.012, .018, .016), (.86, 1, 1), (0, 0, -.012)), ("move", "ala", (.008, .012, .006), (.0004, 0, .0016)),
          ("move", "mouth", (.018, .012, .0050), (0, -.0024, .0078), (0, 0, -.0045)), ("move", "mouth", (.018, .012, .0055), (0, -.0028, -.0076), (0, 0, -.0145)), ("move", "corner", (.012, .013, .008), (-.0015, 0, .0010)),
          ("move", "cheek", (.018, .030, .013), (.0024, -.0030, .0020), (.006, 0, .002)), ("move", "cheek", (.016, .030, .014), (-.0026, .0020, 0), (.004, 0, -.024)), ("move", "chin", (.016, .02, .013), (0, -.0040, -.0045))])
sys.modules["lamina_" + ID] = types.SimpleNamespace(pintar=pintar)     # (paint_skin asks each sheet's module for its marks)


# ── Tools ────────────────────────────────────────────────────────────────────────────────────

class Miembro:
    """A limb's middle and thickness by height, measured on the skin; and points on it by angle (0 out to her left, -pi/2 the front)."""

    def __init__(self, bv, semilla, zs):
        self.bv, C, G = bv, [], []
        for z in zs:
            c, q = np.array((*semilla(z), z)), []
            for _ in range(3):
                h = [bv.ray_cast(Vector(c), Vector((math.cos(t), math.sin(t), 0)), .16) for t in np.linspace(0, 2 * math.pi, 17)[:-1]]
                q = np.array([k[0] for k in h if k[0] is not None])
                if len(q) < 8:
                    break
                c = np.array((*((q.min(0) + q.max(0)) / 2)[:2], z))
            C.append(c)
            G.append(np.linalg.norm(q[:, :2] - c[:2], axis=1).mean() if len(q) >= 8 else .04)
        self.zs, self.C, self.G = np.array(zs), np.array(C), np.array(G)

    def eje(self, z):
        return np.array([np.interp(z, self.zs, self.C[:, 0]), np.interp(z, self.zs, self.C[:, 1]), z])

    def radio(self, z):
        return float(np.interp(z, self.zs, self.G))

    def marco(self, z):
        """Across the limb where it leans: the way out to her left, and the way back."""
        t = self.eje(z + .02) - self.eje(z - .02)
        t /= np.linalg.norm(t)
        a = np.array((1.0, 0, 0)) - t * t[0]
        a /= np.linalg.norm(a)
        return a, np.cross(t, a)

    def en(self, t, z, f=0.0):
        a, b = self.marco(z)
        c, d = self.eje(z), a * math.cos(t) + b * math.sin(t)
        h = self.bv.ray_cast(Vector(c), Vector(d), .2)
        return (np.array(h[0]) if h[0] is not None else c + d * self.radio(z)) + d * f, d


def cinta(C, N, ancho, tonos, r, grueso=.0022, roto=0.0):
    """A band along the points C, flat on the normals N; `ancho` one width or one per point."""
    C, N = np.asarray(C, float), np.asarray(N, float)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    A = np.cross(N, T)
    A /= np.linalg.norm(A, axis=1)[:, None] + 1e-12
    w = np.broadcast_to(np.asarray(ancho, float), (len(C),)) / 2
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    V, K = [], []
    for i in range(len(C)):
        q = r.uniform(.72, 1.18)
        for x in (-1, 0, 1):
            V.append(C[i] + A[i] * x * w[i] * (1 - roto * r.random()) + N[i] * (grueso if x == 0 else 0))
            K.append((b if x == 0 else a) * q)
    return V, [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(len(C) - 1) for j in range(2)], K


def venda(M, z0, z1, a0, vueltas, ancho, tonos, r, f=.003, lado=1):
    """A band wound round a limb from z0 to z1."""
    n = max(8, int(26 * abs(vueltas)))
    u = np.linspace(0, 1, n)
    q = [M.en(a0 + 2 * math.pi * vueltas * k, z0 + (z1 - z0) * k, f) for k in u]
    return W.llevar(cinta([p for p, _ in q], [d for _, d in q], ancho, tonos, r), lado=lado)


def hacia(v, ref=(0, 0, 1)):
    """Axes that carry a piece made along -z (a tusk, a spike) to point along v, its -y towards `ref` as near as it can."""
    z = -np.asarray(v, float) / np.linalg.norm(v)
    y = -np.asarray(ref, float)
    y = y - z * (y @ z)
    if np.linalg.norm(y) < 1e-6:
        y = np.cross(z, (1, 0, 0))
    y /= np.linalg.norm(y)
    return np.stack([np.cross(y, z), y, z], 1)


class Huesos:
    """The small bones, sculpted once and copied: a tusk, a straight spike, a thin quill, a twig, a little bone with its two heads."""

    def __init__(self, rombo=(0x120b07, 0x4a3828, 0x97805f)):
        self.colmillo = W.talla(W.garra(1, .14), .03, 150, HUESO, f=8, radio=.1)
        self.espina = W.talla(E.barrido([(0, 0, 0), (0, .02, -.5), (0, 0, -1)], [.11, .085, .008]), .03, 110, HUESO, f=8, radio=.1)
        self.pua = W.talla(E.barrido([(0, 0, 0), (0, .012, -.5), (0, 0, -1)], [.036, .030, .005]), .011, 120, HUESO, f=8, radio=.04)
        self.ramita = W.talla(E.barrido([(0, 0, 0), (0, .03, -.5), (0, -.01, -1)], [.040, .032, .005]), .011, 120, ASTA, f=8, radio=.04)   # a twig, the antlers' colour
        self.huesito = W.talla(E.une(.05, E.barrido([(0, 0, 0), (0, 0, -1)], [.07, .05, .07]), E.elipsoide((0, 0, 0), (.12, .09, .09)), E.elipsoide((0, 0, -1), (.12, .09, .09))), .03, 130, HUESO, f=8, radio=.1)
        k = E.Forma(lambda p: (np.abs(p[..., 0]) / .34 + np.abs(p[..., 2]) / .5 + np.abs(p[..., 1]) / .10 - 1) * .09, (-.4, -.15, -.55), (.4, .15, .55))
        self.rombo = W.talla(E.une(.03, k, E.elipsoide((0, -.03, 0), (.11, .08, .16))), .025, 140, rombo, f=8, radio=.1)

    def pon(self, P, cual, p, v, largo, w, ref=(0, 0, 1), lado=1):
        P.pon(W.llevar(getattr(self, cual), p, hacia(v, ref), largo, lado), w)


def pega(bv, p, f=.004):
    """The skin's nearest point to p, f metres off it, and the way out."""
    q, n, _, _ = bv.find_nearest(Vector(p))
    q, n = np.array(q), np.array(n)
    if n @ (np.asarray(p, float) - q) < 0:
        n = -n
    return q + n * f, n


# ── The hair and the crown ─────────────────────────────────────────────────────────────────────────────

def melena():
    """Black, wild and very long: parted in the middle, over the shoulders in front to the chest, down to the waist behind."""
    S, r = R.Skull(), np.random.default_rng(31)
    S.close, S.slack = .1, .004
    K = []
    g = lambda a, s=1.0: float(r.normal(0, a) * s)
    c = np.array((0, -.020, 0))

    def mecha(th0, e0, th1, r1, z1, w, h, onda=.008, alto=.016, vuelta=1.6, n=20, frente=0.0, medio=None, via=.5):
        """From the scalp at (th0, e0) over the widest part of the head, then free to (angle th1, radius r1, height z1)."""
        A = [S.at(th0, e0, .003)[0]]
        for k in (.35, .7):
            A.append(S.at(th0 + (th1 - th0) * min(1, k * via), e0 * (1 - k) + 4 * k, alto * (.6 + .4 * k))[0])
        t = math.radians(th1)
        d = np.array((math.sin(t), -math.cos(t), 0))
        z0 = A[-1][2]
        r0 = np.linalg.norm((A[-1] - c)[:2])
        for k in (.2, .45, .72, 1):
            rk = r0 + (r1 - r0) * k ** 1.2
            if medio:                                                  # past the shoulders: no nearer than this
                rk = max(rk, medio * math.sin(math.pi * min(1, k * 1.6)) ** .7)
            A.append(c + d * rk + (0, 0, z0 + (z1 - z0) * k))
        C, s = E.curva(A, n)
        q = C[:, :2] - c[:2]
        q = q / (np.linalg.norm(q, axis=1)[:, None] + 1e-9) * (1 - frente) + np.array((0, -frente))
        T, L_, N = E.marcos(C, np.c_[q, .06 + 0 * q[:, 0]])
        f = r.uniform(0, 6.28)
        C = C + (L_ * np.sin(s * vuelta * 6.28 + f)[:, None] + N * .5 * np.sin(s * vuelta * 6.28 + f + 1.2)[:, None]) * (onda * s ** .7)[:, None]
        K.append((C, N, w, h))
    for i in range(190):                                               # behind, to the waist: no wider than her back
        th = r.uniform(116, 244)
        mecha(th + g(12), r.uniform(10, 84), th + g(10), r.uniform(.118, .176), r.uniform(1.04, 1.32), r.uniform(.016, .030), .0050, r.uniform(.010, .024), r.uniform(.014, .028), r.uniform(1.0, 2.2), 22, medio=.135)
    ATRAS[:] = [np.concatenate([k[0] for k in K])]                     # where the mane behind is, for what gets tied into it
    for i in range(24):                                                # from over the ears, in front of the shoulders, down to the chest and the belly
        s = SX[i % 2]
        th = r.uniform(52, 80)
        mecha(s * r.uniform(76, 112), r.uniform(30, 70), s * (th + g(4)), r.uniform(.150, .185), r.uniform(1.14, 1.40), r.uniform(.008, .015), .0038, r.uniform(.008, .018), r.uniform(.012, .022), r.uniform(1.0, 2.0), 20, .4, medio=.150)
    for i in range(30):                                                # from the parting back over the temples, behind the antlers' feet
        s = SX[i % 2]
        th = r.uniform(66, 96)
        mecha(s * r.uniform(3, 20), r.uniform(48, 84), s * (th + g(5)), .112 + .014 * r.random(), r.uniform(1.44, 1.60), r.uniform(.009, .015), .0034, r.uniform(.004, .009), .012, r.uniform(.7, 1.3), 16, .3, via=1.45)
    for i in range(110):                                               # the crown, from the parting to each side
        s = SX[i % 2]
        th = r.uniform(62, 178)
        mecha(s * (2 + th * .12), r.uniform(56, 89), s * (th + g(8)), r.uniform(.108, .132), r.uniform(1.56, 1.70), r.uniform(.012, .020), .0044, r.uniform(.005, .011), r.uniform(.012, .024), r.uniform(.7, 1.2), 12, via=1.45)
    for i in range(44):                                                # loose ones that stand off the mass
        th = r.uniform(60, 300)
        mecha(th + g(20), r.uniform(20, 85), th + g(14), r.uniform(.170, .270), r.uniform(1.05, 1.60), r.uniform(.0045, .0080), .0026, r.uniform(.012, .026), r.uniform(.022, .036), r.uniform(1.0, 2.0), 20, medio=.150)
    base = R.scalp(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (40, 38, 28, 6, -12, -20, -52)), R.material("pelo-raiz", 0x0b0a0e, .9), .004)
    return [base, hair("pelo", K, 0x191820, .55, 5, 3.6, 4.0)]


BASE_ASTA = np.array((.062, -.060, 1.735))


def astas():
    """Her left antler: a beam out from over the temple that sweeps up, with its tines (one in over the brow, one behind)."""
    v = [BASE_ASTA, (.105, -.058, 1.765), (.158, -.052, 1.800), (.208, -.046, 1.850), (.240, -.044, 1.915), (.250, -.044, 1.990)]
    P = [E.barrido(v, [.0175, .0165, .0145, .0120, .0090, .0014])]
    for p, q in (([(.105, -.058, 1.765), (.100, -.072, 1.812), (.112, -.078, 1.852)], [.0095, .0072, .0011]),
                 ([(.158, -.052, 1.800), (.148, -.058, 1.850), (.158, -.062, 1.900), (.148, -.064, 1.942)], [.0100, .0084, .0060, .0011]),
                 ([(.208, -.046, 1.850), (.238, -.036, 1.858), (.266, -.032, 1.884), (.280, -.032, 1.922)], [.0092, .0078, .0056, .0011]),
                 ([(.232, -.045, 1.890), (.214, -.050, 1.928), (.218, -.052, 1.964)], [.0076, .0060, .0011]),
                 ([(.076, -.062, 1.744), (.062, -.096, 1.752), (.042, -.112, 1.776)], [.0090, .0070, .0011]),
                 ([(.122, -.050, 1.776), (.152, -.020, 1.770), (.186, -.004, 1.792)], [.0090, .0070, .0011]),
                 ([(.246, -.044, 1.945), (.262, -.042, 1.962), (.270, -.042, 1.990)], [.0060, .0046, .0011])):
        P.append(E.barrido(p, q))
    return E.rugosa(E.une(.008, *P), .0009, 210, 4, (1, 0, .2))


def corona(P, S, B, r):
    """The antlers, the band of small bones and thorns round the head, the bone trident over the brow, and what hangs by the ears."""
    w = P.fijo(Head=1)
    a = W.talla(astas(), .0036, 2600, ASTA, (0, 0, 1), 60, 3, .45, .014)
    for s in SX:
        P.pon(W.llevar(a, lado=s), w)
    cerco = [S.at(th, 31 - 9 * abs(math.sin(math.radians(th) / 2)) ** 2, .019)[0] for th in np.linspace(-180, 180, 49)]
    C = E.curva(cerco, 120)[0]
    for i in range(0, 117, 3):                                         # the band: bones end to end
        a_, b_ = C[i], C[i + 3]
        B.pon(P, "huesito", a_, b_ - a_, float(np.linalg.norm(b_ - a_)) * .98, w, (C[i] - (0, -.034, 1.68)))
    for i in range(28):                                                # thorns and twigs out of it, longer at the sides
        th = r.uniform(-175, 175)
        p, d = S.at(th, 30 - 8 * abs(math.sin(math.radians(th) / 2)) ** 2 + r.normal(0, 3), .017)[0], None
        d = p - np.array((0, -.034, 1.660))
        d = d / np.linalg.norm(d) + (0, 0, r.uniform(.2, 1.1)) + r.normal(0, .25, 3)
        l = r.uniform(.022, .050) * (1.5 if 40 < abs(th) < 120 else 1)
        B.pon(P, "ramita" if r.random() < .8 else "colmillo", p, d, l * 1.3, w, (0, 0, 1))
    for s in SX:                                                       # twigs and splinters of bone tangled in the hair where each antler leaves it
        for k in range(14):
            o = BASE_ASTA * (s, 1, 1) + (s * r.uniform(-.004, .026), r.uniform(-.024, .034), r.uniform(-.022, .016))
            d = np.array((s * r.uniform(.15, 1), r.uniform(-.7, .8), r.uniform(-.6, .8)))
            B.pon(P, "pua" if k % 4 == 0 else "ramita", o, d, r.uniform(.045, .105), w, (0, 0, 1))
    # the trident over the brow: a bone blade up from the band, two prongs beside it, a point down on the forehead
    f = np.array(S.at(0, 33, .016)[0])
    tri = E.une(.004, E.barrido([f + (0, 0, -.018), f + (0, -.002, .020), f + (0, .006, .062), f + (0, .012, .100)], [.0030, .0075, .0055, .0010], [.0030, .0050, .0040, .0010], (0, -1, 0)),
                E.espejo(E.barrido([f + (.004, 0, .010), f + (.020, .002, .026), f + (.030, .006, .052)], [.0050, .0042, .0009])),
                E.espejo(E.barrido([f + (.004, 0, .000), f + (.022, .004, .004), f + (.040, .012, .016)], [.0045, .0038, .0009])),
                E.barrido([f + (0, -.001, -.006), f + (0, -.003, -.030)], [.0055, .0012], [.0035, .0012], (0, -1, 0)))
    P.pon(W.talla(tri, .0018, 900, HUESO, (0, 0, 1), 90, 2, radio=.01), w)
    for s in SX:                                                       # by each ear: a ring, and strings of bones and feathers down to the collar bone
        o = np.array(S.at(s * 78, 8, .010)[0])
        t = np.linspace(0, 2 * math.pi, 22)
        P.pon(W.talla(E.barrido(np.c_[o[0] + s * .004 + 0 * t, o[1] - .010 + .021 * np.cos(t), o[2] - .040 + .021 * np.sin(t)], .0026, None, (1, 0, 0), 60), .0016, 300, ASTA, radio=.006), w)
        for k, (dy, l) in enumerate(((-.030, .150), (-.012, .215), (.006, .180))):
            a_ = o + (s * .004, dy, -.012)
            b_ = a_ + (s * (.018 + .010 * k), -.012, -l)
            wb = P.fijo(Head=.6, Neck=.4)
            P.pon(E.cadena([a_, (a_ + b_) / 2 + (s * .004, 0, 0), b_], .0125, .0017), wb)
            B.pon(P, "colmillo", b_, (0, 0, -1), .034, wb, (s, 0, 0))
            for j in range(2):
                q = a_ + (b_ - a_) * (.45 + .3 * j)
                P.pon(W.pluma(q, q + (s * .012, -.004, -.060), (s, -.3, 0), .010, r, .04, .5, .35), wb)
                B.pon(P, "huesito", a_ + (b_ - a_) * (.16 + .32 * j), b_ - a_, .030, wb, (s, 0, 0))   # small bones threaded on it


ATRAS = []                                                             # the points of the mane's locks behind (`melena` fills it)


def huesos_del_pelo(P, B, r):
    """Small bones tied into the hair behind, from the nape to the waist (her sheet's back view): each lies on the
    outside of the mane where it hangs, not at a fixed distance from her."""
    c = np.array((0, -.020))
    M = ATRAS[0]
    q = M[:, :2] - c
    ang, rad = np.arctan2(q[:, 0], q[:, 1]), np.linalg.norm(q, axis=1)   # 0 = straight behind
    for i in range(14):
        a, z = math.radians(r.uniform(-30, 30)), r.uniform(1.14, 1.50)
        cerca = (np.abs(ang - a) < .12) & (np.abs(M[:, 2] - z) < .03)
        if not cerca.any():
            continue
        d = np.array((math.sin(a), math.cos(a), 0))
        w = P.fijo(Chest=1) if z < 1.42 else P.fijo(Head=.4, Neck=.6)
        B.pon(P, "huesito", d * (float(np.percentile(rad[cerca], 90)) + .008) + (c[0], c[1], z), (r.normal(0, .15), 0, -1), r.uniform(.030, .045), w, d)


# ── What she wears ────────────────────────────────────────────────────────────────────────────

def corpino(P, T, bv, B, r):
    """Hide over the breasts: two cups joined by a thin bridge, a band round the back, straps to the nape, teeth along its hem."""
    n, m = 110, 8
    alto = lambda a: np.interp(abs(a), (0, .10, .30, .52, .80, 1.05, 1.30, math.pi), (1.268, 1.290, 1.372, 1.398, 1.372, 1.315, 1.290, 1.286))
    bajo = lambda a: np.interp(abs(a), (0, .25, .55, .9, 1.3, math.pi), (1.240, 1.226, 1.220, 1.228, 1.246, 1.250))
    V, K = [], []
    for j in range(m + 1):
        for i in range(n):
            a = -math.pi + 2 * math.pi * i / n
            v = j / m
            z = bajo(a) + (alto(a) - bajo(a)) * v
            p, d = T.en(a, z, .0042 + .0012 * math.sin(i * 1.7) ** 2, CY)
            V.append(p)
            K.append(E.rgb(PIEL[2] if j in (0, m) else PIEL[1]) * (.75 + .4 * math.sin(i * 2.3 + j) ** 2))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)], K), P.piel(np.array(V), 12))
    c = P.fijo(Chest=1)
    for s in SX:
        # the strap: from the cup's top over the collar bone to the nape
        tope = T.en(s * .52, 1.396, .004, CY)[0]
        C = E.curva([tope, (s * .078, -.112, 1.432), (s * .080, -.060, 1.468), (s * .066, .010, 1.478), (s * .040, .052, 1.462), (0, .066, 1.452)], 26)[0]
        q = [pega(bv, p, .0035) for p in C]
        q = cinta([p for p, _ in q], [d for _, d in q], np.interp(np.linspace(0, 1, 26), (0, .2, 1), (.030, .014, .012)), (PIEL[1], PIEL[2]), r)
        P.pon(q, P.piel(np.array(q[0]), 12))
        for a in np.linspace(.12, 1.25, 9):                            # teeth along the hem, and thorns along the cup's upper edge
            p, d = T.en(s * a, bajo(a) + .002, .006, CY)
            B.pon(P, "colmillo", p, (0, 0, -1), r.uniform(.020, .034), c, d)
        for a in (.22, .40, .64, .86):
            p, d = T.en(s * a, alto(a) - .004, .007, CY)
            B.pon(P, "espina", p, d + (0, 0, 1.2), r.uniform(.018, .028), c, d)
        for k in range(7):                                             # torn hide under the band
            a = s * r.uniform(.2, 2.9)
            p, d = T.en(a, bajo(a) + .004, .005, CY)
            P.pon(W.tira([p, p + d * .006 + (0, 0, -.025), p + d * .004 + (0, 0, -r.uniform(.045, .085))], r.uniform(.014, .024), d, (PIEL[0], PIEL[1]), r, 8), c)
    p = T.en(0, 1.262, .010, CY)[0]                                    # between the cups: a bone, and a string of them down to the navel
    B.pon(P, "rombo", p + (0, -.004, .004), (0, 0, -1), .034, c, (0, -1, 0))
    q = [T.en(0, z, .009, CY)[0] for z in (1.240, 1.200, 1.165)]
    P.pon(E.cadena(q, .0120, .0017), P.piel(np.array(q)).mean(0)[None])
    B.pon(P, "colmillo", q[-1], (0, 0, -1), .040, P.fijo(Back=1), (0, -1, 0))


def collar(P, T, bv, B, r):
    """A choker of teeth, and under it a string of bones across the collar bones with a bronze lozenge and its pendant."""
    w = P.fijo(Chest=.6, Neck=.4)
    t = np.linspace(-math.pi, math.pi, 44)
    q = [pega(bv, (.062 * math.sin(a), -.012 - .060 * math.cos(a), 1.492 - .012 * math.cos(a)), .0035) for a in t]
    P.pon(cinta([p for p, _ in q], [d for _, d in q], .013, (PIEL[1], PIEL[2]), r), w)
    for a in np.linspace(-1.9, 1.9, 15):
        p, d = pega(bv, (.062 * math.sin(a), -.012 - .060 * math.cos(a), 1.486 - .012 * math.cos(a)), .006)
        B.pon(P, "colmillo", p, (0, 0, -1) + d * .25, .022 + .012 * math.cos(a) ** 2, w, d)
    c = P.fijo(Chest=1)
    sobre = lambda x, z, f=.007: pega(bv, (x, -.20, z), f)
    linea = [sobre(x, z)[0] for x, z in ((-.118, 1.462), (-.085, 1.432), (-.045, 1.404), (0, 1.388), (.045, 1.404), (.085, 1.432), (.118, 1.462))]
    C = E.curva(linea, 31)[0]
    for i in range(0, 30, 2):
        B.pon(P, "huesito", C[i], C[i + 2] - C[i], float(np.linalg.norm(C[i + 2] - C[i])) * .96, c, (0, -1, 0))
    for i in range(3, 29, 3):
        if i != 15:
            B.pon(P, "colmillo", C[i] + (0, -.003, -.004), (0, -.15, -1), .026 + .016 * (1 - abs(i - 15) / 15), c, (0, -1, 0))
    m = sobre(0, 1.368, .010)[0]
    B.pon(P, "rombo", m + (0, 0, .024), (0, 0, -1), .050, c, (0, -1, 0))
    P.pon(E.cadena([m + (0, 0, -.026), sobre(0, 1.318, .012)[0]], .0115, .0017), c)
    B.pon(P, "colmillo", sobre(0, 1.318, .012)[0], (0, -.1, -1), .046, c, (0, -1, 0))
    for s in SX:
        B.pon(P, "espina", sobre(0, 1.330, .012)[0] + (s * .006, 0, .004), (s * .5, -.1, -1), .030, c, (0, -1, 0))


def hombreras(P, bv, B, r):
    """On each shoulder: a tuft of hide and dark feathers, and bone points up and out of it."""
    for s in SX:
        w = P.fijo(**{f"Scapula{LADO[s]}": .55, f"Shoulder{LADO[s]}": .45})
        for k in range(26):
            a = r.uniform(-2.0, 2.0)                                   # round the shoulder's cap: 0 out, - the front
            o, n = pega(bv, (.188 + .030 * math.cos(a), .004 + .060 * math.sin(a), 1.462 + r.uniform(-.012, .012)), .004)
            d = np.array((math.cos(a) * .9, math.sin(a) * .9, -.55))
            l = r.uniform(.060, .115)
            q = W.pluma(o, o + d * l * .55 + n * .012 + (0, 0, -l * .45), n, r.uniform(.012, .019), r, .10, .10, .25)
            P.pon(W.llevar(q, lado=s), w)
        for k in range(10):
            a = r.uniform(-1.8, 1.8)
            o, n = pega(bv, (.180 + .026 * math.cos(a), .004 + .052 * math.sin(a), 1.468), .003)
            q = W.tira([o, o + n * .012 + (math.cos(a) * .02, math.sin(a) * .02, -.020), o + (math.cos(a) * .035, math.sin(a) * .035, -r.uniform(.05, .09))], r.uniform(.018, .030), n, (PIEL[0], PIEL[2]), r, 8)
            P.pon(W.llevar(q, lado=s), w)
        for a, l, up in ((-.9, .060, .9), (-.2, .078, 1.3), (.5, .066, 1.0), (1.3, .052, .7), (-1.6, .044, .5)):
            o, n = pega(bv, (.186 + .020 * math.cos(a), .004 + .045 * math.sin(a), 1.470), .002)
            B.pon(P, "colmillo", o, (math.cos(a) * .8, math.sin(a) * .8, up), l, w, (0, 0, -1), s)


def brazales(P, bv, B, r):
    """A band of hide with bone points on each upper arm; from under the elbow to the wrist, hide wound round and bound,
    with a ridge of points down its outside; a bone over the back of the hand, and claws."""
    c, Wg = R.coords(P.body), P.W
    suyo = sum(Wg[f"{j}Left"] for j in ("Shoulder", "Forearm", "Hand")) > .5
    zs = np.arange(.90, 1.40, .02)
    medio = np.array([(lambda q: (q.min(0) + q.max(0)) / 2)(c[suyo & (np.abs(c[:, 2] - z) < .012)]) for z in zs])
    M = Miembro(bv, lambda z: (np.interp(z, zs, medio[:, 0]), np.interp(z, zs, medio[:, 1])), zs)
    muneca, codo = float(c[Wg["HandLeft"] > .5][:, 2].max()), float(P.Q.world_pivot("ForearmLeft")[1])
    print("BRAZO muneca", muneca, "codo", codo, [tuple(np.round(M.eje(z), 3)) + (round(M.radio(z), 3),) for z in (.92, .98, 1.04, 1.10, 1.28)])
    for s in SX:
        Bz, F, H_ = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Shoulder", "Forearm", "Hand"))
        for z, an in ((1.292, .020), (1.270, .012)):
            P.pon(venda(M, z, z - .006, r.uniform(0, 6), 1.03, an, (PIEL[1], PIEL[2]), r, .004, s), Bz)
        for a in (-1.2, -.5, .2, .9):
            p, d = M.en(a, 1.290, .003)
            B.pon(P, "colmillo", p, d + (0, 0, .75), r.uniform(.034, .050), Bz, (0, 0, -1), s)
        for k in range(6):
            a = r.uniform(-2.2, 1.6)
            p, d = M.en(a, 1.262, .004)
            P.pon(W.llevar(W.tira([p, p + d * .006 + (0, 0, -.030), p + d * .004 + (0, 0, -r.uniform(.05, .09))], .014, d, (PIEL[0], PIEL[1]), r, 7), lado=s), Bz)
        z1, z0 = codo - .035, muneca + .012
        for k in range(4):                                             # the forearm: wound hide, one layer over the other
            P.pon(venda(M, z1 - .004 * k, z0 + .004 * k, 1.6 * k, (2.6 + k * .5) * (1 if k % 2 else -1), .052 - .005 * k, (PIEL[0], PIEL[1 + k % 2]), r, .0035 + .0014 * k, s), F)
        for z in (z1 - .010, z0 + .012):                               # bound with cords
            P.pon(venda(M, z, z - .014, r.uniform(0, 6), 1.3, .006, (0x2a1f18, 0x6b5642), r, .0100, s), F)
        for z in np.linspace(z1 + .004, z0 + .012, 6):                 # the ridge down the outside, towards the elbow
            p, d = M.en(.35, z, .007)
            B.pon(P, "colmillo", p, d + (0, 0, .55), .030 + .030 * (z - z0) / (z1 - z0), F, (0, 0, -1), s)
        for a, z, l in ((-.9, z1, .034), (1.4, z1 - .01, .040), (2.4, z1 - .02, .030), (-.6, z0 + .06, .026), (1.2, z0 + .05, .028)):
            p, d = M.en(a, z, .006)
            B.pon(P, "espina", p, d + (0, 0, .4), l, F, (0, 0, -1), s)
        for k in range(7):                                             # torn hide over its upper edge
            a = r.uniform(0, 6.28)
            p, d = M.en(a, z1 + .004, .006)
            P.pon(W.llevar(W.tira([p, p + d * .012 + (0, 0, .012), p + d * .020 + (0, 0, -.022)], .020, d, (PIEL[1], PIEL[2]), r, 6, 2), lado=s), F)
        # the hand: a blade of bone on its back, bound over the knuckles
        o, n = pega(bv, (.236, R.arm_centre(.87)[1] - .010, .872), .005)
        B.pon(P, "rombo", o, (0, -.25, -1), .060, H_, n, s)
        B.pon(P, "colmillo", o + (0, 0, .020), np.array((.5, 0, .9)), .034, H_, (0, 0, -1), s)


def cadera(P, T, bv, B, r, mas=1.0):
    """Low on the hips: a belt of hide with a horned skull, bones and teeth; from it a long point in front and behind, and
    ragged strips and feathers, short over the thighs, long at the sides and the back."""
    H = P.fijo(Hips=1)
    cae = lambda t: .034 * math.cos(t) - .010 * math.cos(2 * t)        # the belt dips in front
    en = lambda t, z, f=.012: T.en(t, z - cae(t), f, CY)
    n, filas = 84, ((.946, .010), (.952, .016), (.972, .018), (.990, .016), (.996, .009))
    V, K = [], []
    for z, f in filas:
        for i in range(n):
            t = 2 * math.pi * i / n
            V.append(en(t, z, f)[0])
            K.append(E.rgb(PIEL[2] if z in (.952, .990) else PIEL[1]) * (.75 + .4 * math.sin(i * 2.1) ** 2))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(filas) - 1) for i in range(n)], K), P.piel(np.array(V)) * .3 + H * .7)
    p, d = en(0, .972, .022)
    cr = E.une(.03, W.craneo_lobo(), E.espejo(E.barrido([(.20, .02, .22), (.50, -.02, .36), (.66, -.08, .70)], [.085, .07, .010])))
    P.pon(W.llevar(W.talla(cr, .014, 1700, HUESO, f=9, radio=.10), p + (0, -.004, -.004), E.eje((0, .10, 1)), .088), H)
    for i in range(34):                                                # bones stood on the belt, teeth hung from it
        t = -math.pi + 2 * math.pi * (i + .5) / 34
        if abs(t) < .30:
            continue
        p, d = en(t, .972, .020)
        if i % 3 == 0:
            B.pon(P, "rombo", p, (0, 0, -1), .052, H, d)
        else:
            B.pon(P, "huesito", p + (0, 0, .020), (0, 0, -1), .040, H, d)
        p, d = en(t, .946, .018)
        B.pon(P, "colmillo", p, (0, 0, -1) + d * .2, r.uniform(.034, .062), H, d)
    largo = lambda t: np.interp(abs(t), (0, .16, .34, .60, 1.00, 1.45, 1.9, 2.4, 2.9, math.pi), (.66, .58, .20, .15, .18, .27, .38, .54, .68, .74))

    def baja(t, l, f, abre):
        """Down from the belt at the angle t for l metres, clear of the legs."""
        p, d = en(t, .950, f)
        bulto = .022 + .040 * float(ss(1.5, 2.3, abs(t)))             # behind, over the buttocks
        return np.array([p] + [p + d * (abre * k + bulto * math.sin(math.pi * .5 * min(1, k * 3))) + (0, 0, -l * k) for k in (.12, .33, .66, 1)]), d

    def sigue(V):
        V = np.asarray(V)
        k = ss(.90, .60, V[:, 2])[:, None] * .55
        i = .5 + .5 * np.tanh(V[:, :1] / .05)
        return H * (1 - k) + (P.fijo(ThighLeft=1) * i + P.fijo(ThighRight=1) * (1 - i)) * k
    for capa, (f, n_, e, w) in enumerate(((.010, 40, .85, .044), (.018, 40, 1.0, .034), (.026, 30, .75, .026))):
        for i in range(n_):
            t = -math.pi + 2 * math.pi * (i + r.random() * .7) / n_
            # (freed: open over the thighs, as her sheet, and longer from the sides round the back, down to the shins)
            l = float(largo(t)) * e * r.uniform(.78, 1.12)
            if mas > 1:                                                # (no step at the hip's side, and none below the shins)
                corto = 1 - .2 * float(ss(.2, .4, abs(t)))
                l = min(l * (corto + (mas * (1 + .15 * float(ss(1.6, 2.6, abs(t)))) - corto) * float(ss(1.0, 1.5, abs(t)))), .72)
            c, d = baja(t, l, f, .006 + .018 * r.random() + .024 * float(ss(1.5, 2.3, abs(t))) + (mas - 1) * .20 * float(ss(.7, 1.5, abs(t))) * r.uniform(.3, 1))
            q = W.tira(c, w * r.uniform(.8, 1.2), d, (PIEL[0], PIEL[1]) if r.random() < .8 else (0x15131a, 0x3a333b), r, 14)
            P.pon(q, sigue(q[0]))
    for i in range(56):                                                # feathers over it, more at the sides and behind
        t = r.uniform(.9 if mas == 1 else 1.35, math.pi) * r.choice(SX)   # (freed, none over the bare thighs)
        z = r.uniform(.62, .93)
        c, d = baja(t, .95 - z, .026, .015 + .022 * float(ss(1.5, 2.3, abs(t))))
        p = c[-1]
        q = W.pluma(p, p + d * .008 + (0, 0, -r.uniform(.09, .16)), d, r.uniform(.012, .019), r, .06, .10, .25)
        P.pon(q, sigue(q[0]))
    if mas > 1:                                                        # freed: long quills of bone hang in front
        for t in np.linspace(-.40, .40, 9):
            p, d = en(t, .944, .024)
            q = W.llevar(B.pua, p, hacia((0, 0, -1) + d * .12, d), r.uniform(.12, .30))
            P.pon(q, sigue(q[0]))
    for t, l, an in ((0, .68, .052), (.07, .56, .034), (-.08, .52, .034), (math.pi, .78, .050), (2.98, .70, .040), (-2.98, .70, .040)):   # the long points, front and back
        c, d = baja(t, l, .030, .030 if abs(t) < 1 else .06)
        q = E.pluma(E.curva(c, 14)[0], d, an, E.rgb(PIEL[0]), E.rgb(PIEL[2]), r)
        P.pon(q, sigue(q[0]))
    for t, l in ((-.42, .30), (.46, .24), (.95, .30), (-1.0, .34), (1.5, .46), (-1.5, .44), (2.3, .36), (-2.3, .40)):      # teeth and feathers on cords
        c, d = baja(t, l, .036, .050)
        k = E.curva(c, 24)[0]
        q = E.cadena(k, .0140, .0018)
        P.pon(q, sigue(q[0]))
        for j in (9, 16, 23):
            q = W.pluma(k[j], k[j] + d * .010 + (0, 0, -r.uniform(.07, .11)), d, .012, r, .04, .5, .3)
            P.pon(q, sigue(q[0]))
        q = W.llevar(B.colmillo, k[-1], hacia((0, 0, -1), d), .050)
        P.pon(q, sigue(q[0]))


def polainas(P, bv, B, r):
    """Bare feet; from the ankle to under the calf's widest, hide wound and bound with bone, points out of it, straps round the instep."""
    M = Miembro(bv, lambda z: (.106, .035), np.arange(.07, .44, .03))
    for s in SX:
        S, F = P.fijo(**{f"Shin{LADO[s]}": 1}), P.fijo(**{f"Foot{LADO[s]}": 1})
        z1, z0 = .372, .092
        for k in range(4):
            P.pon(venda(M, z1 - .010 * k, z0 + .004 * k, 1.3 * k, (3.0 + k * .6) * (1 if k % 2 else -1), .066 - .007 * k, (PIEL[0], PIEL[1 + k % 2]), r, .0035 + .0015 * k, s), S)
        for z, v in ((z1 - .016, 1.4), (.270, -1.6), (.150, 1.5)):          # bound with cords, slanting
            P.pon(venda(M, z, z - .040, r.uniform(0, 6), v, .007, (0x2a1f18, 0x6b5642), r, .0115, s), S)
        for a, z, l, up in ((-.3, .350, .060, .7), (.5, .345, .070, .9), (1.4, .352, .050, .7), (-1.2, .340, .046, .5), (2.4, .350, .040, .6), (.2, .262, .050, .5), (1.0, .250, .044, .4), (-.7, .240, .040, .4),
                            (.3, .170, .040, .3), (1.6, .160, .034, .3), (-1.57, .300, .040, .8), (-1.57, .215, .034, .6)):
            p, d = M.en(a, z, .006)
            B.pon(P, "colmillo", p, d + (0, 0, up), l, S, (0, 0, -1), s)
        for k in range(12):                                            # torn hide over its upper edge, and loose ends down it
            a = r.uniform(0, 6.28)
            z = z1 if k < 8 else r.uniform(.16, .30)
            p, d = M.en(a, z, .007)
            P.pon(W.llevar(W.tira([p, p + d * .014 + (0, 0, .010), p + d * .024 + (0, 0, -r.uniform(.03, .07))], r.uniform(.016, .026), d, (PIEL[1], PIEL[2]), r, 7, 2), lado=s), S)
        for y0, z_ in ((-.030, .058), (-.072, .040)):                  # straps over the instep
            C = [pega(bv, (.106 + .060 * math.cos(a), y0, z_ + .050 * math.sin(a)), .003) for a in np.linspace(-.2, math.pi + .2, 14)]
            P.pon(W.llevar(cinta([p for p, _ in C], [d for _, d in C], .016, (PIEL[1], PIEL[2]), r), lado=s), F)


def garras(P, body, B):
    """A dark claw past each finger's tip."""
    c = R.coords(body)
    for s in SX:
        H_ = P.fijo(**{f"Hand{LADO[s]}": 1})
        q = c[P.W[f"Hand{LADO[s]}"] > .5]
        for y in np.linspace(q[:, 1].min() + .006, q[:, 1].max() - .006, 4):       # the four fingers hang side by side, front to back
            f = q[np.abs(q[:, 1] - y) < .008]
            if len(f):
                p = f[f[:, 2].argmin()]
                P.pon(W.llevar(W.talla(E.barrido([p + (0, 0, .010), p + (0, 0, -.010), p + (-.004 * s, 0, -.026)], [.0048, .0040, .0008]), .0014, 90, (0x050406, 0x17141a, 0x3a3440), radio=.006)), H_)


def ella():
    """The whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    Q.PERSONAS[ID] = L.CARAS[ID]
    body, eyes, teeth = L.desnudo(ID)
    for o in eyes:                                                     # her eyes hold light of their own
        b = o.data.materials[0].node_tree
        n = b.nodes["Principled BSDF"]
        b.links.new(n.inputs["Base Color"].links[0].from_socket, n.inputs["Emission Color"])
        n.inputs["Emission Strength"].default_value = .28
    T, P, r, B = W.Torso(body), W.Percha(body, Q), np.random.default_rng(57), Huesos()
    P.body = body
    bv = R.bvh_of([body])[0]
    pelo = melena()
    for o in pelo:
        c = R.coords(o)
        k, b = ss(1.56, 1.42, c[:, 2]), ss(1.30, 1.08, c[:, 2])
        for j, w in (("Head", 1 - k), ("Neck", k * .4 * (1 - b)), ("Chest", k * (.6 + .4 * b) * (1 - b * .6)), ("Back", k * b * .6)):
            g = o.vertex_groups.new(name=j)
            for i in np.where(w > .01)[0]:
                g.add([int(i)], float(w[i]), "REPLACE")
    sin = os.environ.get("WENDIGO_SIN", "").split(",")                 # to look at one part sooner: the pieces to leave out
    S = R.Skull()
    for f, a in ((corona, (P, S, B, r)), (collar, (P, T, bv, B, r)), (corpino, (P, T, bv, B, r)), (hombreras, (P, bv, B, r)), (brazales, (P, bv, B, r)), (cadera, (P, T, bv, B, r)), (polainas, (P, bv, B, r)), (garras, (P, body, B)), (huesos_del_pelo, (P, B, r))):
        if f.__name__ not in sin:
            f(*a)
    print("TRI por parte", P.cuenta)
    traje = P.malla("traje", E.material("traje", .62, 0, .25))
    R.apply_mod(body, "DECIMATE", ratio=.25)
    L.luz_suave(body, eyes)
    E.oclusion([traje], [traje, body], .07, 20, .62)
    todo = [body] + eyes + teeth + pelo + [traje]
    Q.game_rig(todo)
    return todo


# ── Her freed form ────────────────────────────────────────────────────────────────────────────

HUESO_L = (0x08070a, 0x25262d, 0x70727e)                               # freed, her bones are old iron: dark, pale only at the edges
ASTA_L = (0x050506, 0x1f2026, 0x62646f)
CRANEO_L = (0x060608, 0x25262d, 0x82858f)                              # the skull, the palest thing on her
GARRA_L = (0x050506, 0x26262c, 0x74767f)
MANO_L = 1.42                                                          # how much greater her hands are, freed
IDL = "wendigo-ella-libre"
AZUL = 0x9fd0ff                                                        # the light of her spirits


def pintar_libre(x, y, z, over, L_):
    """The skin gone to shadow: darker still on the face (under the skull), the hands and the feet."""
    ax = np.abs(x)
    n = R.noise3(np.c_[x.ravel(), y.ravel(), z.ravel() * .4], 30, 4).reshape(x.shape)
    over(ss(-.25, .5, n) * .40, 0x0a090c, 1)
    over(np.maximum(ss(1.02, 1.12, z), (ax > .15) * ss(.80, .90, z)) * .7, 0x0c0a0d, 1)   # (the trunk and the arms, down to the hands, darker than the thighs)
    over(((z > 1.50) & (y < -.02)) * 1.0, 0x070608, .85)
    over(ss(.95, .80, z) * (ax > .15), 0x070608, .85)
    over(ss(.14, .02, z), 0x070608, .8)


L.CARAS[IDL] = dict(L.CARAS[ID], skin=0x463c42, eyes=0xd6e8ff, lipColor=0x120e12, eyeShadow=.9, blush=0)
sys.modules["lamina_" + IDL] = types.SimpleNamespace(pintar=pintar_libre)


class Luz:
    """What glows: thin ribbons on the skin and beads, in one mesh of one light."""

    def __init__(self, P):
        self.P = W.Percha.__new__(W.Percha)
        self.P.__dict__.update(P.__dict__, V=[], F=[], C=[], P=[], cuenta={})

    def hilo(self, C, D, ancho, w=None, lado=1):
        C, D = np.asarray(C, float) * (lado, 1, 1), np.asarray(D, float) * (lado, 1, 1)
        T, A, N = E.marcos(C, D)
        m = len(C)
        g = ancho * np.sin(math.pi * np.linspace(.10, 1, m)) ** .7 + .0002
        V = np.stack([C - A * g[:, None], C + A * g[:, None]], 1).reshape(-1, 3)
        self.P.pon((V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(m - 1)] + [(i * 2 + 2, i * 2 + 3, i * 2 + 1, i * 2) for i in range(m - 1)], np.ones((len(V), 3))),
                   self.P.piel(V, 8) if w is None else w)

    def veta(self, M, t, z, largo, r, lado=1, ancho=.0030, f=.004, sube=-1, ramas=2, tuerce=.14, w=None):
        """A jagged line down (or up) the limb M from (t, z), with branches."""
        n = max(int(largo / .014), 4)
        C, D = [], []
        for i in range(n):
            p, d = M.en(t, z, f)
            C.append(p), D.append(d)
            t += r.choice((-1, 1)) * r.uniform(.3, 1) * tuerce
            z += sube * largo / n
        self.hilo(C, D, ancho, w, lado)
        for _ in range(ramas):
            i = int(r.integers(1, n))
            self.veta(M, t + r.uniform(-.5, .5), z - sube * largo * (n - i) / n, largo * r.uniform(.25, .45), r, lado, ancho * .6, f, sube, 0, tuerce * 2, w)

    def gota(self, p, radio, w):
        p = np.asarray(p, float)
        V = [p + np.array(d) * radio for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
        F = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
        self.P.pon((V, F, np.ones((6, 3))), w)

    def malla(self):
        o = self.P.malla("luz", R.material("luz", AZUL, 1))
        n = o.data.materials[0].node_tree.nodes["Principled BSDF"]
        n.inputs["Emission Color"].default_value = (*E.rgb(AZUL), 1)
        n.inputs["Emission Strength"].default_value = 1.0
        return o


def mascara(P, Z, r):
    """The deer's skull she wears for a face: a dome over her brow, the long muzzle down past her chin, deep dark sockets, a
    crest, a blade up from the brow, the upper teeth, and the lower jaw hanging open. Her sheet leaves the sockets dark."""
    w = P.fijo(Head=1)
    lomo = [(0, -.085, 1.752), (0, -.132, 1.722), (0, -.172, 1.668), (0, -.198, 1.608), (0, -.212, 1.552), (0, -.212, 1.508)]
    n = (0, -1, .45)
    hocico = E.barrido(lomo, [.058, .072, .062, .036, .024, .015], [.030, .040, .036, .030, .024, .015], n)
    arco = E.espejo(E.barrido([(.036, -.150, 1.640), (.064, -.120, 1.648), (.080, -.066, 1.664), (.082, -.010, 1.690)], [.014, .017, .015, .011], [.012, .014, .012, .010], (1, -.3, 0)))
    ceja = E.espejo(E.barrido([(.014, -.160, 1.708), (.044, -.154, 1.722), (.070, -.122, 1.722), (.086, -.070, 1.708)], [.012, .014, .013, .009], [.010, .011, .010, .008], (0, -1, .3)))
    cresta = E.barrido([(0, -.070, 1.790), (0, -.128, 1.752), (0, -.178, 1.690), (0, -.210, 1.610), (0, -.224, 1.548)], [.008, .011, .010, .007, .004], [.012, .014, .012, .009, .006], n)
    hoja = E.barrido([(0, -.120, 1.742), (0, -.128, 1.800), (0, -.120, 1.872), (0, -.104, 1.950)], [.017, .014, .009, .0012], [.008, .007, .005, .0012], (0, -1, 0))
    domo = E.corta(E.cascara(E.elipsoide((0, -.040, 1.690), (.094, .118, .100)), .010), E.elipsoide((0, -.120, 1.742), (.110, .090, .075)))
    dientes = [E.espejo(E.barrido([(x, y, z), (x * 1.05, y - .003, z - l)], [.0052, .0010])) for x, y, z, l in
               ((.007, -.214, 1.502, .026), (.014, -.206, 1.512, .036), (.019, -.195, 1.528, .024), (.023, -.184, 1.546, .020), (.027, -.173, 1.564, .018), (.031, -.163, 1.584, .016))]
    # The lower jaw, open: two thin branches from her jaw's corners to a chin of bone, and its teeth.
    quijada = E.espejo(E.barrido([(.062, -.050, 1.585), (.044, -.110, 1.528), (.024, -.164, 1.482), (.006, -.196, 1.462)], [.008, .009, .008, .007], [.006, .006, .0055, .005], (1, 0, 0)))
    abajo = [E.espejo(E.barrido([(x, y, z), (x, y - .004, z + l)], [.0046, .0010])) for x, y, z, l in
                ((.007, -.194, 1.466, .024), (.014, -.180, 1.472, .020), (.021, -.166, 1.482, .016), (.029, -.148, 1.496, .014))]
    # Points of bone back from the cheek and the brow, and one down from each cheek: the skull's outline is all corners.
    puas = E.espejo(E.une(.004, E.barrido([(.080, -.020, 1.690), (.104, .016, 1.708), (.122, .050, 1.742)], [.011, .008, .0012], [.008, .006, .0012], (1, 0, 0)),
                          E.barrido([(.084, -.076, 1.708), (.108, -.050, 1.736), (.124, -.026, 1.780)], [.010, .007, .0012], [.007, .005, .0012], (1, 0, 0)),
                          E.barrido([(.066, -.112, 1.646), (.080, -.104, 1.612), (.084, -.094, 1.574)], [.009, .007, .0012], [.006, .005, .0012], (1, 0, 0))))
    a = E.une(.008, hocico, arco, ceja, cresta, hoja, domo, puas, *dientes)
    # Cracks down the brow and the muzzle, each a thin groove on the bone's face (her sheet's skull is old and split).
    nn = np.array(n) / np.linalg.norm(n)
    Lm, anch, grue = np.array(lomo), np.array([.058, .072, .062, .036, .024, .015]), np.array([.030, .040, .036, .030, .024, .015])
    u = np.linspace(0, 1, len(Lm))

    def sobre(t, fi):
        """A point on the muzzle's face: t along it, fi round it from its ridge (rad)."""
        c = np.array([np.interp(t, u, Lm[:, k]) for k in range(3)])
        return c + np.array((1, 0, 0)) * np.interp(t, u, anch) * math.sin(fi) + nn * np.interp(t, u, grue) * math.cos(fi)
    grietas = E.espejo(E.une(.001, *[E.barrido([sobre(t, f) for t, f in g], .0026) for g in (
        ((.10, .35), (.22, .50), (.33, .42), (.46, .62)), ((.30, .95), (.42, .80), (.55, .95), (.70, .78)), ((.52, .30), (.64, .42), (.78, .30), (.92, .45)), ((.08, .85), (.16, 1.05), (.26, .95)))]))
    cuenca = E.espejo(E.elipsoide((.037, -.176, 1.688), (.023, .034, .027), E.eje((.25, -.85, .45), (1, 0, -.5))))   # (great slanted sockets that look ahead)
    nariz = E.une(.004, E.elipsoide((0, -.228, 1.538), (.0065, .020, .028)), E.espejo(E.elipsoide((.013, -.210, 1.592), (.0045, .012, .024))),
                  E.espejo(E.elipsoide((.036, -.150, 1.628), (.008, .030, .016), E.eje((.4, -.5, .8)))))
    dentro = E.elipsoide((0, -.036, 1.672), (.086, .114, .112))         # her own head, under it
    bajo = E.barrido([(0, -.150, 1.560), (0, -.150, 1.440)], .034, .050, (0, -1, 0))   # open underneath, over her mouth and chin
    P.pon(W.talla(E.rugosa(E.une(.004, E.resta(.004, E.resta(.0012, a, grietas), cuenca, nariz, dentro, bajo), quijada, *abajo), .0012, 90, 3, (0, 1, .2)), .0026, 6000, CRANEO_L, (0, .3, 1), 110, 3, .75, .02), w)


def astas_libre(r):
    """Her left antler, freed, like a dead tree: a beam out to the side that dips and turns up, long tines that fork along
    it, a second lesser antler up from the crown, and thorns under the beam."""
    def rama(v, g, hijos, largo, sube=1.0):
        """A branch along v, and its tines: each leaves it at u, leans as it likes, bends, and may fork."""
        v = np.asarray(v, float)
        P = [E.barrido(v, g)]
        C, _ = E.curva(v, 40)
        for k, u in enumerate(hijos):
            o = C[int(u * 39)]
            l = largo * r.uniform(.7, 1.2) * (1 - .35 * u)
            d = np.array((r.uniform(-.55, .60), r.uniform(-.45, .40), sube))
            d /= np.linalg.norm(d)
            t = np.array((r.uniform(-.5, .5), r.uniform(-.4, .4), 0)) * l
            a, b = o + d * l * .5 - t * .25, o + d * l + t
            g0 = np.interp(u, (0, 1), (g[0], g[-2])) * .72
            P.append(E.barrido([o, a, b], [g0, g0 * .7, .0012]))
            if l > .11 and r.random() < .6:                              # a fork, half way up
                e = d + (r.uniform(-.6, .6), r.uniform(-.5, .5), 0)
                e *= l * .38 / np.linalg.norm(e)
                P.append(E.barrido([a, a + e * .55 + (0, 0, .012), a + e + (0, 0, .045)], [g0 * .62, g0 * .45, .0011]))
        return P
    # (the beam goes far out before it turns up: her sheet's antlers span more than twice her shoulders)
    viga = [(.060, -.056, 1.752), (.160, -.048, 1.768), (.290, -.040, 1.805), (.420, -.034, 1.865), (.540, -.030, 1.935), (.615, -.030, 2.010)]
    P = rama(viga, [.0180, .0170, .0150, .0125, .0092, .0014], (.12, .23, .34, .45, .56, .67, .78, .89), .21)
    P += rama([(.046, -.050, 1.775), (.090, -.060, 1.850), (.150, -.052, 1.930), (.176, -.040, 2.020)], [.0125, .0110, .0085, .0013], (.35, .60, .82), .12)
    P += rama([(.060, -.060, 1.750), (.110, -.130, 1.752), (.150, -.185, 1.790), (.156, -.200, 1.860)], [.0110, .0095, .0070, .0012], (.6,), .06)   # the brow tine
    P += rama([(.130, -.046, 1.748), (.200, .010, 1.730), (.270, .045, 1.745), (.320, .055, 1.800)], [.0100, .0090, .0065, .0012], (.5, .8), .08)   # one behind
    C, _ = E.curva(viga, 40)
    for u in (.10, .20, .30, .42, .55):                                  # thorns under the beam
        o = C[int(u * 39)]
        P.append(E.barrido([o, o + (r.uniform(-.02, .03), r.uniform(-.03, .02), -r.uniform(.03, .07))], [.0070, .0010]))
    return E.rugosa(E.une(.008, *P), .0010, 170, 4, (1, 0, .2))


def corona_libre(P, S, B, r):
    """The great antlers, a ruff of thorns behind the skull, and what hangs beside it."""
    w = P.fijo(Head=1)
    a = W.talla(astas_libre(r), .0042, 5200, ASTA_L, (0, 0, 1), 50, 3, .50, .014)
    for s in SX:
        P.pon(W.llevar(a, lado=s), w)
    for i in range(54):
        th = r.uniform(40, 320)
        p = S.at(th, r.uniform(8, 62), .016)[0]
        d = p - np.array((0, -.034, 1.640))
        d = d / np.linalg.norm(d) + (0, 0, r.uniform(.1, .9)) + r.normal(0, .25, 3)
        B.pon(P, "espina" if r.random() < .6 else "colmillo", p, d, r.uniform(.035, .085), w, (0, 0, 1))
    wn = P.fijo(Head=.5, Neck=.5)
    for i in range(40):                                                # quills down and out round the neck, behind the jaw
        th = r.uniform(55, 305)
        p = np.array(S.at(th, r.uniform(-28, -6), .020)[0])
        d = p - np.array((0, -.020, 1.640))
        d = d / np.linalg.norm(d) * (1, 1, 0) + (0, 0, -r.uniform(.5, 1.4)) + r.normal(0, .15, 3)
        B.pon(P, "pua", p, d, r.uniform(.09, .21), wn, (0, 0, 1))
    for s in SX:
        for k, (dy, l) in enumerate(((-.040, .19), (-.012, .27), (.016, .22))):
            a_ = np.array(S.at(s * 80, 4, .014)[0]) + (s * .006, dy, -.02)
            b_ = a_ + (s * (.020 + .012 * k), -.010, -l)
            wb = P.fijo(Head=.6, Neck=.4)
            P.pon(E.cadena([a_, (a_ + b_) / 2 + (s * .004, 0, 0), b_], .0125, .0017), wb)
            B.pon(P, "colmillo", b_, (0, 0, -1), .044, wb, (s, 0, 0))


def costillas(P, T, B, Z, r):
    """Bone over her trunk: ribs from the spine round to the breastbone, a blade down the breastbone, spines down the back."""
    c = P.fijo(Chest=.6, Back=.4)
    for k, z0 in enumerate((1.214, 1.178, 1.142, 1.106, 1.072)):
        a1 = .16 + .10 * k
        pts = []
        for a in np.linspace(2.85, a1, 14):
            u = (2.85 - a) / (2.85 - a1)
            pts.append(T.en(a, z0 + .030 * (1 - u) ** 1.5 - .022 * math.sin(math.pi * u) + .012 * u ** 4, .0075 + .004 * math.sin(math.pi * u), CY)[0])
        g = np.interp(np.linspace(0, 1, 14), (0, .2, .8, 1), (.0060, .0078, .0064, .0016))
        q = W.talla(E.barrido(pts, g, g * .72, (0, 0, 1), 90), .0024, 420, HUESO, (1, 0, 0), 90, k, .3, .012)
        for s in SX:
            P.pon(W.llevar(q, lado=s), c)
    p = lambda z, f=.012: T.en(0, z, f, CY)[0]
    P.pon(W.talla(E.une(.004, E.barrido([p(1.262), p(1.200, .014), p(1.130, .012), p(1.060, .010)], [.0105, .0090, .0065, .0015], [.0050, .0045, .0035, .0015], (0, -1, 0)),
                        E.espejo(E.barrido([p(1.232) + (.004, 0, 0), p(1.238) + (.026, -.004, .006), p(1.262) + (.044, -.004, .020)], [.0050, .0042, .0010]))), .0022, 520, HUESO, (0, 0, 1), 90, 2, radio=.012), c)
    for z in np.arange(1.40, 1.02, -.038):                             # the spine's points
        q, d = T.en(math.pi, z, .004, CY)
        B.pon(P, "colmillo", q, d + (0, 0, .55), .060 + .050 * math.sin(math.pi * (1.40 - z) / .38), P.piel(q)[0][None], (0, 0, -1))
    for s in SX:                                                       # light between the ribs, and down the belly
        for z0 in (1.196, 1.160, 1.124):
            C = [T.en(s * a, z0 + .010 * math.sin(a * 5), .0045, CY) for a in np.linspace(.5, 1.7, 9)]
            Z.hilo([q for q, _ in C], [d for _, d in C], .0026)
    C = [T.en(0, z, .0045, CY) for z in np.linspace(1.05, .99, 6)]
    Z.hilo([q for q, _ in C], [d for _, d in C], .0030)


def hombreras_libre(P, bv, B, r):
    """Each shoulder a burst of bone: pointed plates one over the other, up and out, a few thin spines between them, over a
    ruff of dark feathers and torn hide."""
    for s in SX:
        w = P.fijo(**{f"Scapula{LADO[s]}": .55, f"Shoulder{LADO[s]}": .45})
        for k in range(34):
            a = r.uniform(-2.2, 2.2)
            o, n = pega(bv, (.186 + .034 * math.cos(a), .004 + .064 * math.sin(a), 1.458 + r.uniform(-.016, .012)), .004)
            d = np.array((math.cos(a) * .9, math.sin(a) * .9, -.5))
            l = r.uniform(.080, .160)
            P.pon(W.llevar(W.pluma(o, o + d * l * .6 + n * .014 + (0, 0, -l * .4), n, r.uniform(.013, .021), r, .10, 0, .12), lado=s), w)
        H = []
        for a, l, up, an in ((-1.3, .120, .55, .040), (-.7, .165, .75, .046), (-.1, .200, .85, .050), (.5, .175, .75, .046), (1.1, .135, .60, .040), (1.7, .105, .45, .034),
                             (-1.0, .120, .15, .042), (-.3, .150, .20, .048), (.4, .140, .15, .046), (1.0, .110, .10, .040), (-.5, .100, -.25, .040), (.3, .100, -.25, .040)):
            o = np.array((.180 + .030 * math.cos(a), .004 + .052 * math.sin(a), 1.462 + .020 * up))
            d = np.array((math.cos(a) * .9, math.sin(a) * .9, up))
            d /= np.linalg.norm(d)
            n = np.cross(d, np.cross((0, 0, 1.0), d)) + (.001, 0, 0)
            H.append(E.barrido([o, o + d * l * .45 + n / np.linalg.norm(n) * .012, o + d * l], [an * .7, an, .0015], [.0075, .0065, .0015], n))
        P.pon(W.llevar(W.talla(E.rugosa(E.une(.003, *H), .0012, 120, 5, (1, 0, .3)), .0034, 2600, HUESO_L, (1, 0, .4), 60, 5, .5, .014), lado=s), w)
        for a, l, up in ((-.9, .150, 1.0), (.2, .190, 1.1), (.9, .140, .9), (-.2, .110, .5)):
            o, n = pega(bv, (.186 + .020 * math.cos(a), .004 + .044 * math.sin(a), 1.470), .002)
            B.pon(P, "espina", o, (math.cos(a) * .8, math.sin(a) * .8, up), l, w, (0, 0, -1), s)


def puntas_dedos(P, s, aparte=.0135):
    """The four fingertips, from the index back to the little one, and the thumb's, on the body of side s. `aparte`: how far
    apart two tips are at least (a greater hand, a greater gap)."""
    c = R.coords(P.body)[P.W[f"Hand{LADO[s]}"] > .5]
    libres, puntas = c.copy(), []
    for _ in range(4):
        q = libres[np.argmin(libres[:, 2])]
        puntas.append(q)
        libres = libres[np.linalg.norm((libres - q)[:, :2], axis=1) > aparte]
        if not len(libres):
            break
    k = c[c[:, 2] > np.quantile(c[:, 2], .35)]
    return sorted(puntas, key=lambda q: q[1]), k[np.argmin(k[:, 1] + .3 * k[:, 2])]   # (the arm hangs: the fingers are a row from front to back)


def brazos_libre(P, bv, B, Z, r):
    """The arms: bands and points like before, more of them; ragged hide and feathers hang from the forearm like a wing's
    edge; long claws of bone; light down the arm."""
    brazales(P, bv, B, r)
    c, Wg = R.coords(P.body), P.W
    suyo = sum(Wg[f"{j}Left"] for j in ("Shoulder", "Forearm", "Hand")) > .5
    zs = np.arange(.90, 1.40, .02)
    medio = np.array([(lambda q: (q.min(0) + q.max(0)) / 2)(c[suyo & (np.abs(c[:, 2] - z) < .012)]) for z in zs])
    M = Miembro(bv, lambda z: (np.interp(z, zs, medio[:, 0]), np.interp(z, zs, medio[:, 1])), zs)
    for s in SX:
        Bz, F, H_ = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Shoulder", "Forearm", "Hand"))
        for k in range(46):                                            # the wing's edge: behind and outside, from the upper arm to the wrist
            z = r.uniform(.93, 1.32)
            p, d = M.en(r.uniform(.3, 2.1), z, .006)
            l = r.uniform(.18, .46)
            w = Bz if z > 1.17 else F
            if k % 3:
                q = W.tira([p, p + d * .020 + (0, 0, -l * .4), p + d * .030 + (0, .010, -l)], r.uniform(.016, .030), d, (PIEL[0], PIEL[1]), r, 10)
            else:
                q = W.pluma(p, p + d * .035 + (0, .010, -l * .8), d, r.uniform(.014, .022), r, .08, .06, .22)
            P.pon(W.llevar(q, lado=s), w)
        for a, z, l in ((.2, 1.33, .09), (-.5, 1.31, .07), (.9, 1.25, .08), (.3, 1.20, .07)):
            p, d = M.en(a, z, .003)
            B.pon(P, "colmillo", p, d + (0, 0, .5), l, Bz, (0, 0, -1), s)
        puntas, pulgar = puntas_dedos(P, s, .0135 * MANO_L)
        for j, q in enumerate(puntas + [pulgar]):
            v = np.array((0, -.22, -1.0)) if j < 4 else np.array((-.2 * s, -.8, -.7))
            v /= np.linalg.norm(v)
            v = v + (0, .10 * (j - 1.5) if j < 4 else 0, 0)                   # (the fingers spread, front to back)
            v /= np.linalg.norm(v)
            l = (.215, .245, .225, .180, .130)[j]
            g = E.barrido([q - v * .026, q + v * l * .4 + (0, .008, 0), q + v * l * .8 + (0, .002, 0), q + v * l + (0, -.034, 0)], [.0118, .0100, .0062, .0009])
            P.pon(W.talla(g, .0026, 170, GARRA_L, (0, 0, 1), 60, j, radio=.012), H_)
        for t, z, l in ((.2, 1.36, .26), (-.9, 1.30, .20), (1.1, 1.12, .16)):
            Z.veta(M, t, z, l, r, s, w=None)


def piernas_libre(P, bv, B, Z, r):
    """The legs: hide and bone on the thigh's outside, a point at the knee, the wound shins with greater points, claws at the
    toes; light down the thighs."""
    polainas(P, bv, B, r)
    M = Miembro(bv, lambda z: (.104, -.018), np.arange(.44, .82, .03))
    Ms = Miembro(bv, lambda z: (.100, .005), np.arange(.14, .47, .03))  # the shin
    c = R.coords(P.body)
    for s in SX:
        Th, Sh, F = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Thigh", "Shin", "Foot"))
        for k in range(3):
            P.pon(venda(M, .780 - .012 * k, .640 + .02 * k, 1.1 * k, (1.4 + .3 * k) * (1 if k % 2 else -1), .050 - .006 * k, (PIEL[0], PIEL[1 + k % 2]), r, .0035 + .0014 * k, s), Th)
        for a, z, l in ((.1, .770, .075), (.6, .730, .060), (-.4, .720, .055), (.2, .670, .050), (1.0, .680, .045)):
            p, d = M.en(a, z, .006)
            B.pon(P, "colmillo", p, d + (0, 0, .5), l, Th, (0, 0, -1), s)
        p, d = M.en(-math.pi / 2, .475, .004)
        B.pon(P, "colmillo", p, d + (0, 0, .7), .085, Sh, (0, 0, -1), s)
        p, d = M.en(-math.pi / 2, .520, .006)                              # the plate of bone on the knee
        B.pon(P, "rombo", p + (0, 0, .060), (0, 0, -1), .115, Th, d, s)   # (on the thigh, down to the joint: it does not bend with the shin)
        for t, z, l in ((-1.2, .78, .26), (-2.0, .74, .22), (-.5, .62, .14), (-1.6, .80, .20), (-.9, .74, .18), (-2.3, .66, .14)):
            Z.veta(M, t, z, l, r, s, ancho=.0042)
        for k in range(16):                                            # rags off the shin, more behind and outside, and spines among them
            p, d = Ms.en(r.uniform(-.6, 2.4), r.uniform(.24, .45), .008)
            l = r.uniform(.10, .21)
            q = W.tira([p, p + d * .030 + (0, 0, -l * .5), p + d * .050 + (0, 0, -l)], r.uniform(.016, .028), d, (PIEL[0], PIEL[1]), r, 10)
            P.pon(W.llevar(q, lado=s), Sh)
        for a, z, l in ((0, .40, .070), (1.2, .36, .060), (2.4, .40, .060), (.6, .28, .055), (1.9, .27, .050)):
            p, d = Ms.en(a, z, .006)
            B.pon(P, "espina", p, d + (0, 0, .6), l, Sh, (0, 0, -1), s)
        pie = c[(c[:, 0] * s > .02) & (c[:, 2] < .045) & (c[:, 1] < -.10)]
        for x in np.linspace(pie[:, 0].min() + .008 * s, pie[:, 0].max() - .008 * s, 5) if len(pie) else ():
            q = pie[np.abs(pie[:, 0] - x) < .010]
            if len(q):
                o = q[q[:, 1].argmin()] * (s, 1, 1)                    # (built on her left, mirrored)
                g = E.barrido([o + (0, .020, .006), o + (0, -.030, .010), o + (0, -.064, -.004), o + (0, -.082, -.024)], [.0105, .0090, .0058, .0010])
                P.pon(W.llevar(W.talla(g, .0024, 150, HUESO_L, (0, 1, 0), 60, 1, radio=.008), lado=s), F)


def libre():
    """Her freed form on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    Q.PERSONAS[IDL] = L.CARAS[IDL]
    body, eyes, teeth = L.desnudo(IDL)
    c, Wg = R.coords(body), Q.vgroup_weights(body)                     # greater hands, grown about the wrist
    for lado in ("Left", "Right"):
        m = Wg[f"Hand{lado}"] > .5
        o = c[m][np.argsort(-c[m][:, 2])[:30]].mean(0)
        c = c + (c - o) * ((MANO_L - 1) * ss(.2, .9, Wg[f"Hand{lado}"]))[:, None]
    R.put(body, c)
    global HUESO
    HUESO = HUESO_L                                                    # (every piece shared with her human form takes it)
    T, P, r, B = W.Torso(body), W.Percha(body, Q), np.random.default_rng(73), Huesos(HUESO_L)
    P.body = body
    Z = Luz(P)
    bv = R.bvh_of([body])[0]
    pelo = melena()
    for o in pelo:
        c = R.coords(o)
        k, b = ss(1.56, 1.42, c[:, 2]), ss(1.30, 1.08, c[:, 2])
        for j, w in (("Head", 1 - k), ("Neck", k * .4 * (1 - b)), ("Chest", k * (.6 + .4 * b) * (1 - b * .6)), ("Back", k * b * .6)):
            g = o.vertex_groups.new(name=j)
            for i in np.where(w > .01)[0]:
                g.add([int(i)], float(w[i]), "REPLACE")
    sin = os.environ.get("WENDIGO_SIN", "").split(",")
    S = R.Skull()
    for f, a in ((mascara, (P, Z, r)), (corona_libre, (P, S, B, r)), (collar, (P, T, bv, B, r)), (corpino, (P, T, bv, B, r)), (costillas, (P, T, B, Z, r)), (hombreras_libre, (P, bv, B, r)),
                 (brazos_libre, (P, bv, B, Z, r)), (cadera, (P, T, bv, B, r, 1.6)), (piernas_libre, (P, bv, B, Z, r))):
        if f.__name__ not in sin:
            f(*a)
    print("TRI por parte", P.cuenta)
    traje, luz = P.malla("traje", E.material("traje", .62, 0, .25)), Z.malla()
    L.quitar(body, P.W["Head"] > .8)                                   # (under the skull)
    R.apply_mod(body, "DECIMATE", ratio=.20)
    E.oclusion([traje], [traje, body], .07, 20, .62)
    todo = [body] + pelo + [traje, luz]
    for o in eyes + teeth:
        bpy.data.objects.remove(o)
    Q.game_rig(todo)
    return todo



if __name__ == "__main__":
    os.environ["PERSONA_SIN_MAIN"] = "1"
    a = sys.argv[1:]
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    todo = libre() if len(a) > 2 and a[2] == "libre" else ella()
    for p in todo:
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons))
    if a[1].endswith(".glb"):
        Q.export(a[1])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[1])
