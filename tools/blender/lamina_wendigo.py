"""The Wendigo in his human form (Berón, 2026-12-26: «como se vería en el santuario en tiempos de paz»), from his sheet.

    python3 tools/blender/lamina_wendigo.py <human_base_meshes_bundle.blend> salida.glb      # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/wendigo.glb

The body is the base one, sculpted and painted like Lale's (personas_lamina.py); bone, leather and horn are sculpted with
esculpir.py, and every feather, link and strap follows the skin it hangs from. The sheet is not in the repository.
Blender space: x his left, -y front, z up; 1.78 m to the crown, arms down.
"""
import math
import sys
import os

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from scipy.spatial import cKDTree

import esculpir as E
import personas_lamina as L
import ropa_lamina as R
from pelo_lamina import hair
from ropa_lamina import ss

HUESO = E.HUESO
ASTA = (0x100a08, 0x3b2d25, 0x806d5b)
CUERO = (0x050507, 0x18171d, 0x35333d)
PLACA = (0x030305, 0x121218, 0x3a3b4a)
ORO = (0x170d07, 0x5e452c, 0xb4926a)
NEGRA, AZUL, CLARA = (0x121219, 0x22232e), (0x141a2a, 0x33456c), (0x6d5e50, 0xb3a390)

SX = (1, -1)


# ── The skin: marks and tattoos ────────────────────────────────────────────────────────────────────────────────────

def cuchilla(u, v, puntos, w):
    """How much (0..1) the points (u, v) lie in a tapered brush stroke through `puntos`, w wide at its middle."""
    C, _ = E.curva(np.c_[puntos, np.zeros(len(puntos))], 40)
    d, i = cKDTree(C[:, :2]).query(np.c_[u, v], workers=-1)
    s = i / 39
    return 1 - ss(-.0008, .0008, d - w * np.sin(math.pi * np.clip(s * .94 + .05, 0, 1)) ** .8 * (1.2 - .7 * s))


def marcas(X, Y, Z):
    """Black on the skin: the blades of both arms, the cracks under the eyes, and the scalp under the hair."""
    f = X.shape
    x, y, z = X.ravel(), Y.ravel(), Z.ravel()
    m = np.zeros(len(x))

    def pon(zona, u, v, trazos):
        i = np.where(zona)[0]
        for p, w in trazos:
            m[i] = np.maximum(m[i], cuchilla(u[i], v[i], np.array(p, float), w))
    ax = np.abs(x)
    cx, cy = R.arm_centre(z)
    th = np.arctan2(y - cy, (ax - cx)) * .045                          # metres round the arm: 0 outside, - the front
    brazo = (ax > .15) & (z > .84) & (z < 1.42) & (np.hypot(ax - cx, y - cy) < .075)
    B = [([(-.052, 1.115), (-.020, 1.150), (-.012, 1.200), (-.034, 1.245)], .0105), ([(-.010, 1.120), (.012, 1.165), (.010, 1.215), (-.012, 1.262)], .0100),
         ([(.030, 1.115), (.046, 1.160), (.036, 1.215), (.014, 1.250)], .0090), ([(-.064, 1.165), (-.046, 1.205), (-.056, 1.262)], .0080),
         ([(-.030, 1.250), (-.004, 1.285), (-.014, 1.335)], .0090), ([(.024, 1.250), (.040, 1.290), (.028, 1.340)], .0085), ([(-.048, 1.140), (-.026, 1.128), (.004, 1.140)], .0050),
         ([(-.022, 1.232), (.006, 1.222), (.030, 1.236)], .0045), ([(-.060, 1.280), (-.040, 1.305), (-.050, 1.350)], .0070), ([(.060, 1.130), (.066, 1.180), (.052, 1.230)], .0060)]
    pon(brazo, th, z, B)
    pon(brazo & (x < 0), th, z, [([(-.036, .905), (-.028, .880), (-.034, .850)], .0035), ([(-.004, .900), (.000, .872), (-.006, .846)], .0035)])
    cara = (y < -.06) & (ax < .075) & (z > 1.57) & (z < 1.66)
    G = [([(.024, 1.641), (.023, 1.632), (.025, 1.622)], .0007), ([(.031, 1.640), (.032, 1.627), (.030, 1.612)], .0009), ([(.039, 1.640), (.041, 1.628), (.040, 1.617)], .0008),
         ([(.046, 1.641), (.050, 1.632), (.050, 1.623)], .0007), ([(.052, 1.644), (.058, 1.638), (.062, 1.630)], .0007), ([(.031, 1.622), (.035, 1.616)], .0005)]
    pon(cara, ax, z, G)
    # the shade round his eyes, and thin veins on the flanks and the shins
    d2 = ((ax - .0347) / .019) ** 2 + ((z - 1.6515) / .0110) ** 2
    m = np.maximum(m, .70 * np.exp(-np.maximum(d2 - .6, 0) * .9) * (y < -.07) * (z > 1.60))
    vena = np.exp(-(R.noise3(np.c_[x, y, z * .35], 26, 3) / .035) ** 2) * ss(.1, .7, R.noise3(np.c_[x, y, z], 13, 9))
    zona = (z > 1.03) & (z < 1.20) & (ax < .16) & (ax > .05) | (z > .30) & (z < .46)
    m = np.maximum(m, .45 * vena * zona)
    craneo = ss(1.690, 1.712, z + .10 * np.clip(y + .02, -.2, .1) * -1) * (y < .02) + (y > -.030) * ss(1.585, 1.60, z) * (ax > .055) * (y > .02) + (y > .055) * (z > 1.56)
    m = np.maximum(m, np.clip(craneo, 0, 1))
    return m.reshape(f)


# His body, lean as his sheet draws it: the one of the Sabana's man (lamina_sabana_el.py), which Berón found nearer the
# design (2026-12-27: «el cuerpo del hombre se ve más grueso que el del diseño… el jefe-final de la sabana… reutilizarlo»).
CUERPO_FINO = dict(muscle=0, robust=-.017, waistIn=.13, neckSlim=.22)
L.CARAS["wendigo"] = dict(
    base="hombre", craneo=.90, armX=R.ARM_X, skin=0xa08e8f, eyes=0x7c9fd0, eyeTex=True, eyeScale=1.0, eyeBack=.0010, lidsOver=True, gazeUp=0.0, irisDeg=27, pupilDeg=10, eyeWhite=(.70, .68, .70), lidShade=.5, nostril=.5, nostrilZ=1.6078,
    **CUERPO_FINO, smile=0, lipCurve=-.0008, lipW=.0228, lipUp=.0112, lipLo=.0134, lipColor=0x6c3c42, lipAlpha=.78, lipLine=.45, mouthLine=.30, lowerFace=.0120,
    browColor=0x0c0a0c, browArch=.40, browPeak=1.6, browY=.0128, browThick=.0056, browIn=.0118, browOut=.0620, browTail=.0010, browSlope=.0100, browInner=-.0010, browNoise=.2, browHairs=.22, browFade=.007, browSoft=.0013, browAlpha=.97, lashW=.0034, creaseA=.6,
    blush=.05, blushColor=0x7a4a48, shadows=[("mouth", .0075, .0036, .0085, .0028, .38), ("eye", -.013, .009, .008, .007, .40), ("nose_tip", .0110, .014, .0045, .018, .22), ("mouth", 0, -.0185, .015, .0040, .34), ("cheek", .012, -.026, .012, .024, .20)],
    raiz=marcas, rootColor=0x0b0a0e,
    face=[("scale", "jaw", (.05, .08, .05), (.80, 1, 1), (-.062, 0, 0)), ("move", "jaw", (.016, .05, .035), (-.0060, 0, 0), (.016, 0, .045)), ("move", "cheek", (.018, .03, .016), (-.0050, .0020, 0), (0, 0, -.018)),
          ("move", "cheek", (.014, .03, .012), (.0016, -.0015, .0020), (.014, .004, .008)), ("scale", "chin", (.030, .03, .022), (.72, 1, 1)), ("move", "chin", (.018, .02, .014), (0, -.0040, -.0030)),
          ("scale", "nose_tip", (.012, .013, .010), (.84, .95, 1), (0, .004, 0)), ("scale", "mouth", (.030, .016, .014), (.98, .92, 1.05), (0, .006, 0)),
          ("move", "eye", (.012, .02, .0042), (0, -.0008, .0022), (0, -.01, -.0108)), ("move", "eye", (.012, .02, .0038), (0, -.0007, -.0050), (0, -.008, .0085)), ("move", "eye", (.008, .02, .006), (0, 0, .0014), (.013, 0, 0))])
L.RETOQUES["wendigo"] = dict(
    largo=None, ojos=1.08, dorso=(1.652, 1.6185), contorno=((1.520, 1), (1.538, .98), (1.553, .84), (1.566, .87), (1.580, .91), (1.600, .955), (1.620, 1)),
    nariz=((1.594, 1), (1.602, 1.02), (1.609, 1.06), (1.616, .96), (1.624, .78), (1.636, .68), (1.648, .80), (1.660, 1)),
    empujes=[((.068, -.045, 1.628), (.026, .050, .020), (.0050, 0, 0)), ((0, -.148, 1.574), (.036, .040, .018), (0, .0030, 0)), ((0, -.158, 1.614), (.018, .030, .012), (0, .0016, 0)),
             ((.050, -.095, 1.592), (.018, .035, .020), (-.0030, .0020, 0))])


# ── What hangs from the skin ───────────────────────────────────────────────────────────────────────────────────────

class Percha:
    """Pieces gathered into one mesh, each point with its joints' weights."""

    def __init__(self, body, Q):
        self.Q, self.W = Q, Q.vgroup_weights(body)
        self.M = np.stack([self.W[j] for j in Q.JOINTS], 1)
        self.kd = cKDTree(R.coords(body))
        self.V, self.F, self.C, self.P = [], [], [], []
        self.cuenta = {}                                               # triangles by the function that hung them, for the budget

    def piel(self, p, n=24):
        """The skin's weights at each point p (or one row for one point)."""
        p = np.atleast_2d(np.asarray(p, float))
        _, i = self.kd.query(p, k=n)
        w = self.M[i].mean(1)
        return w / w.sum(1)[:, None]

    def solo(self, w, *huesos):
        """The weights `w` with only these joints' (the first, where none of them has any): beside the hip, the skin's
        nearest points are not always the arm's."""
        w = np.atleast_2d(w) * (sum(self.fijo(**{h: 1}) for h in huesos) > 0)
        t = w.sum(1, keepdims=True)
        return np.where(t > 1e-6, w / np.maximum(t, 1e-6), self.fijo(**{huesos[0]: 1}))

    def fijo(self, **k):
        """Weights by joint name."""
        w = np.zeros((1, len(self.Q.JOINTS)))
        for j, q in k.items():
            w[0, self.Q.JOINTS.index(j)] = q
        return w

    def pon(self, pieza, w):
        """Adds (vertices, faces, colours) with weights: one row for the whole piece, or one per vertex."""
        v, f, c = pieza
        k = sys._getframe(1)
        while k.f_back and k.f_back.f_code.co_name not in ("wendigo", "ella", "el", "libre", "persona"):
            k = k.f_back
        self.cuenta[k.f_code.co_name] = self.cuenta.get(k.f_code.co_name, 0) + sum(len(q) - 2 for q in f)
        b = sum(len(q) for q in self.V)
        self.V.append(np.asarray(v, float))
        self.F += [tuple(int(b + i) for i in q) for q in f]
        self.C.append(np.asarray(c, float))
        self.P.append(np.broadcast_to(w, (len(v), len(self.Q.JOINTS))))

    def malla(self, nombre, mat):
        V, W = np.concatenate(self.V), np.concatenate(self.P)
        o = R.mesh(nombre, V, self.F, mat)
        R.shade(o, np.concatenate(self.C))
        for k, j in enumerate(self.Q.JOINTS):
            g = o.vertex_groups.new(name=j)
            w = np.round(W[:, k], 3)
            for q in np.unique(w[w > .01]):
                g.add([int(i) for i in np.where(w == q)[0]], float(q), "REPLACE")
        self.V, self.F, self.C, self.P = [], [], [], []
        return o


def talla(a, h, caras, tonos, veta=(0, 0, 1), f=90, semilla=1, mancha=.35, radio=None):
    """A sculpted piece as (vertices, faces, colours)."""
    o = E.malla("talla", a, h, E.pintura(tonos, veta, f, semilla, mancha), E.material("talla"), caras, radio)
    c = np.empty(len(o.data.vertices) * 4, np.float32)
    o.data.color_attributes["Col"].data.foreach_get("color", c)
    r = R.coords(o), [tuple(p.vertices) for p in o.data.polygons], c.reshape(-1, 4)[:, :3]
    bpy.data.objects.remove(o)
    return r


def llevar(pieza, en=(0, 0, 0), giro=None, escala=1.0, lado=1):
    """A copy of a piece turned, scaled and moved; lado -1 mirrors it to his right."""
    v, f, c = pieza
    v = np.asarray(v) * escala @ (np.eye(3) if giro is None else np.asarray(giro)).T + np.asarray(en, float)
    if lado < 0:
        v = v * (-1, 1, 1)
    d = 1 if giro is None else np.linalg.det(np.asarray(giro))
    return v, f if d * lado > 0 else [q[::-1] for q in f], c


def color_pluma(r, claras=.12, azules=.28):
    q = r.random()
    a, b = CLARA if q < claras else AZUL if q < claras + azules else NEGRA
    return E.rgb(a), E.rgb(b)


def pluma(raiz, punta, fuera, ancho, r, comba=.12, claras=.12, azules=.28, m=8):
    """A feather from root to tip that bows outwards."""
    a, b, n = (np.asarray(q, float) for q in (raiz, punta, fuera))
    l = np.linalg.norm(b - a)
    n = n / np.linalg.norm(n)
    C, _ = E.curva([a, a * .5 + b * .5 + n * l * comba, b], m)
    return E.pluma(C, n + r.normal(0, .22, 3), ancho, *color_pluma(r, claras, azules), r)


def tira(camino, ancho, normal, tonos, r, m=16, punta=6, roto=.45):
    """A ragged strip of cloth or leather along a line, narrowing to a torn point."""
    C, _ = E.curva(camino, m)
    T, A, N = E.marcos(C, normal)
    s = np.linspace(0, 1, m)
    w = ancho * np.minimum(1, .55 + 1.5 * s) * np.clip(1 - s ** punta, .04, 1)
    V, Cc = [], []
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    for i in range(m):
        for x in (-1, 0, 1):
            k = w[i] * (1 - roto * r.random() * abs(x) * (s[i] > .15))
            V.append(C[i] + A[i] * x * k + N[i] * (.16 * ancho if x == 0 else 0))
            Cc.append((b if x == 0 else a) * r.uniform(.7, 1.15))
    F = [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(m - 1) for j in range(2)]
    return V, F, Cc


# ── Sculpted bone ──────────────────────────────────────────────────────────────────────────────────────────────────

def tocado():
    """The bird's skull over his brow: the beak down to the bridge of the nose, sockets, two white horns and a gem's setting."""
    # its own middle line, from the crown over the forehead to the beak's tip
    lomo = [(0, -.108, 1.792), (0, -.132, 1.776), (0, -.163, 1.742), (0, -.188, 1.704), (0, -.200, 1.666), (0, -.198, 1.632)]
    n = (0, -1, .55)
    base = E.barrido(lomo, [.012, .036, .041, .023, .0125, .0022], [.013, .017, .019, .015, .011, .0022], n)
    filo = E.barrido(lomo, [.004, .006, .006, .0045, .0035, .001], [.018, .024, .026, .021, .0155, .0022], n)
    # the brow's wing: out over the temple and down to a point, like a fang (his sheet); a lesser point up from it
    ceja = E.espejo(E.barrido([(.016, -.176, 1.725), (.042, -.160, 1.724), (.068, -.136, 1.717), (.090, -.106, 1.704), (.099, -.090, 1.676)], [.010, .0095, .0082, .0056, .0012], [.008, .008, .0068, .0048, .0012], (0, -1, 0)))
    gancho = E.espejo(E.barrido([(.066, -.138, 1.718), (.084, -.118, 1.734), (.094, -.100, 1.756)], [.0062, .0048, .0011], None))
    cuerno = E.espejo(E.barrido([(.022, -.158, 1.745), (.048, -.150, 1.760), (.072, -.128, 1.786), (.084, -.105, 1.825), (.078, -.088, 1.868)], [.013, .012, .0095, .0065, .0012], [.010, .009, .0075, .0055, .0012], (0, -1, .3)))
    aro = E.espejo(E.barrido([(.006, -.150, 1.772), (.026, -.140, 1.786), (.036, -.146, 1.768), (.026, -.160, 1.748), (.010, -.168, 1.744)], .0045, None))
    cresta = E.barrido([(0, -.150, 1.768), (0, -.140, 1.792), (0, -.120, 1.812)], [.009, .010, .0015], [.007, .007, .0015], (0, -1, .4))
    a = E.une(.007, base, filo, ceja, gancho, cuerno, aro, cresta)
    cuenca = E.espejo(E.elipsoide((.027, -.178, 1.722), (.0125, .017, .010), E.eje((.35, -.6, .7))))
    nariz = E.espejo(E.barrido([(.0085, -.212, 1.682), (.0060, -.214, 1.662)], .0026, None))
    hueco = E.espejo(E.elipsoide((.022, -.158, 1.768), (.0085, .016, .010)))
    dentro = E.elipsoide((0, -.034, 1.676), (.086, .112, .108))         # his own head, under it
    return E.resta(.003, a, cuenca, nariz, hueco, dentro)


def astas():
    """The antlers: a brown beam out to each side that turns up, with its tines, and a lower branch."""
    v = [(.050, -.100, 1.768), (.092, -.090, 1.772), (.140, -.082, 1.762), (.188, -.078, 1.776), (.226, -.082, 1.822), (.240, -.092, 1.872)]
    r = [.0145, .0135, .0120, .0105, .0080, .0014]
    P = [E.barrido(v, r)]
    for p, q in (([(.130, -.082, 1.764), (.146, -.092, 1.800), (.142, -.104, 1.846), (.156, -.112, 1.886)], [.0095, .0085, .0065, .0012]),
                 ([(.146, -.098, 1.822), (.166, -.106, 1.842), (.176, -.114, 1.864)], [.0060, .0050, .0010]),
                 ([(.190, -.079, 1.778), (.190, -.092, 1.812), (.182, -.102, 1.842)], [.0075, .0060, .0010]),
                 ([(.095, -.088, 1.772), (.128, -.070, 1.742), (.168, -.064, 1.738), (.202, -.072, 1.752)], [.0085, .0075, .0055, .0010]),
                 ([(.218, -.081, 1.806), (.238, -.074, 1.816), (.256, -.074, 1.838)], [.0060, .0045, .0010])):
        P.append(E.barrido(p, q))
    return E.rugosa(E.une(.008, *P), .0009, 210, 4, (1, 0, .2))


def craneo_lobo():
    """A wolf's skull seen from the front, about 1 tall: ears of bone, slanted sockets, a long snout with teeth."""
    a = E.une(.07, E.elipsoide((0, .06, .16), (.30, .24, .24)), E.barrido([(0, -.02, .16), (0, -.17, -.08), (0, -.24, -.34), (0, -.20, -.44)], [.20, .135, .105, .06], [.14, .12, .10, .05], (0, -1, .3)),
              E.espejo(E.barrido([(.12, -.06, .17), (.27, -.02, .15), (.40, .06, .04), (.36, .12, -.12)], [.07, .06, .05, .03], None)),
              E.espejo(E.barrido([(.17, .02, .30), (.27, .02, .44), (.33, .04, .62)], [.10, .075, .008], [.05, .04, .008], (0, -1, 0))),
              E.barrido([(0, -.10, .36), (0, -.16, .16), (0, -.24, -.10)], [.03, .035, .025], [.06, .05, .04], (0, -1, .3)))
    d = [E.espejo(E.barrido([(x, y, -.38), (x * 1.05, y - .01, z)], [.022, .004])) for x, y, z in ((.075, -.21, -.56), (.035, -.25, -.47), (.095, -.13, -.48))]
    ojo = E.espejo(E.elipsoide((.165, -.16, .10), (.095, .15, .055), E.eje((.55, -.3, .75), (1, 0, -.6))))
    nariz = E.espejo(E.elipsoide((.032, -.33, -.33), (.026, .06, .045)))
    return E.resta(.02, E.une(.015, a, *d), ojo, nariz)


def craneo_hombro():
    """The horned beast's skull on each shoulder, about 1 long: the snout along -y, a horn at each side."""
    a = E.une(.06, E.elipsoide((0, .12, .04), (.25, .27, .20)), E.barrido([(0, .02, .06), (0, -.28, .0), (0, -.56, -.10)], [.19, .13, .075], [.14, .11, .07], (0, 0, 1)),
              E.espejo(E.barrido([(.12, -.02, .08), (.25, .06, .06), (.27, .24, .0)], [.06, .055, .03], None)),
              E.espejo(E.barrido([(.15, .20, .14), (.36, .26, .22), (.52, .12, .22), (.56, -.10, .14)], [.085, .07, .05, .008], None)))
    ojo = E.espejo(E.elipsoide((.17, -.08, .12), (.075, .10, .08)))
    nariz = E.espejo(E.elipsoide((.04, -.56, -.02), (.025, .09, .04)))
    return E.resta(.02, a, ojo, nariz)


def placa(semilla=0):
    """A broken blade of bone about 1 long down -z, bowed outwards (+y), its edge torn into barbs."""
    r = np.random.default_rng(semilla + 3)
    q = r.uniform(-.10, .10, 3)
    a = E.barrido([(q[0], -.02, .5), (.04, .10, .24), (q[1], .14, -.10), (q[2] - .10, .04, -.56)], [.07, .17, .15, .010], [.045, .055, .045, .010], (0, 1, 0))
    b = []
    for k in range(4):
        d = 1 if (k + semilla) % 2 else -1
        z, l = .34 - .19 * k, r.uniform(.20, .38)
        b.append(E.barrido([(d * .06, .09, z), (d * (.12 + l * .5), .10, z - .05), (d * (.13 + l), .02, z - .16 - l * .5)], [.075, .050, .008], [.04, .035, .008], (0, 1, 0)))
    canal = [E.barrido([(q[0] + d, .15, .36), (.02 + d, .185, .05), (q[2] * .6 + d * .4, .12, -.38)], [.012, .024, .008], [.03, .045, .01], (0, 1, 0)) for d in (.055, -.045)]
    return E.resta(.02, E.une(.04, a, *b), *canal)


def sobre(d, inclina=.3, gira=0.0):
    """Axes for a plate laid with its outside towards d, leaning `inclina` outwards at the top and turned `gira` on itself."""
    d = np.asarray(d, float) / np.linalg.norm(d)
    z = np.array((0, 0, 1.0)) + d * inclina
    z /= np.linalg.norm(z)
    y = d - z * (d @ z)
    y /= np.linalg.norm(y)
    x = np.cross(y, z)
    c, k = math.cos(gira), math.sin(gira)
    return np.stack([x * c + z * k, y, z * c - x * k], 1)


def escama(p, d, rho, ancho, alto, t=.0034, gira=0.0, punta=0.0, borde=.0065, alto_r=2.5):
    """An armour plate through the point p, its outside towards d, bowed with radius rho round the upright axis: a patch of
    a shell, `ancho` across and `alto` tall, turned `gira` on itself, with `punta` its ends in points. Returns the plate
    and its rim, as two shapes."""
    p, d = np.asarray(p, float), np.asarray(d, float) / np.linalg.norm(d)
    rr = np.array((rho, rho, rho * alto_r))
    c = p - d * (1 / np.sqrt(((d / rr) ** 2).sum()))
    G = E.eje(d, (0, 0, 1))
    k, q = math.cos(gira), math.sin(gira)
    G = np.stack([G[:, 0] * k + G[:, 1] * q, G[:, 1] * k - G[:, 0] * q, G[:, 2]], 1)
    if punta:
        reg = E.corta(*(E.elipsoide(p + G[:, 1] * punta * s, (alto / 2, ancho / 2 + punta, .06), G) for s in SX))
    else:
        reg = E.elipsoide(p, (alto / 2, ancho / 2, .06), G)
    ell = E.elipsoide(c, rr)
    return E.corta(E.cascara(ell, t), reg), E.corta(E.cascara(ell, t * 1.9), E.Forma(lambda x: np.abs(reg(x) + borde / 2) - borde / 2, reg.lo, reg.hi))


def placas(P, w, lista, lado=1, canto=None, h=.0024):
    """Plates (the arguments of `escama`) with their rims, on the percha with the weights w."""
    for k, a in enumerate(lista):
        cu, ca = escama(*a[:5], **(a[5] if len(a) > 5 else {}))
        P.pon(llevar(talla(cu, h, 200, PLACA, (0, 0, 1), 140, k, .25, .008), lado=lado), w)
        P.pon(llevar(talla(ca, h * .8, 240, canto or (ORO if k % 3 == 1 else HUESO), (1, 0, 0), 160, k, .25, .006), lado=lado), w)


def garra(largo=1.0, r=.13):
    """A tusk about 1 long that starts at the origin going -z and hooks towards -y."""
    return E.barrido([(0, 0, 0), (0, .12, -.30 * largo), (0, .10, -.66 * largo), (0, -.14, -.98 * largo)], [r * .85, r, r * .75, .010])


def medallon():
    """A round bronze medal about 1 wide facing -y: a double rim, a notched ring and a bear in relief."""
    disco = E.elipsoide((0, .03, 0), (.42, .035, .42))
    def anillo(rad, g):
        t = np.linspace(0, 2 * math.pi, 40)
        return E.barrido(np.c_[rad * np.cos(t), 0 * t, rad * np.sin(t)], g, None, (0, 1, 0), 120)
    pomo = E.une(.02, E.elipsoide((0, 0, .52), (.07, .05, .06)), E.elipsoide((0, 0, -.48), (.06, .05, .05)))
    return E.une(.015, disco, anillo(.44, .055), anillo(.33, .022), pomo)


def oso():
    """The bear of the medals, walking to its right, about .5 wide, in low relief."""
    g = .05
    e = lambda x, z, a, b: E.elipsoide((x, -.012, z), (a, g, b))
    pata = lambda x, z0, x1, z1: E.barrido([(x, -.012, z0), (x1, -.012, z1)], [.045, .032], [.04, .035], (0, 1, 0))
    return E.une(.022, e(-.07, .04, .13, .085), e(.06, .055, .11, .075), e(.17, .055, .062, .052), e(.232, .035, .035, .026), e(.150, .105, .018, .018),
                 pata(-.15, 0, -.17, -.13), pata(-.09, -.02, -.075, -.13), pata(.05, 0, .035, -.13), pata(.105, 0, .125, -.13))


def dientes_de(piezas_v, k):
    return piezas_v


# ── The outfit ─────────────────────────────────────────────────────────────────────────────────────────────────────

class Torso:
    """Where the body's surface is: from its axis outwards at each angle and height, and along any line."""

    def __init__(self, body):
        self.b = R.bvh_where(body, lambda c: abs(c.x) < .19)
        self.todo = R.bvh_of([body])

    def en(self, a, z, fuera=0.0, cy=.0):
        """a = 0 the front, + his left; returns the point and its outward direction."""
        from mathutils import Vector
        d = Vector((math.sin(a), -math.cos(a), 0))
        h = max((q for q in (b.ray_cast(Vector((0, cy, z)), d, .3) for b in self.b) if q[0] is not None), key=lambda q: q[3], default=(None,))
        p = Vector((0, cy, z)) + d * .15 if h[0] is None else h[0]
        return np.array(p + d * fuera), np.array(d)


def casco(P, body, Q):
    """Everything on the head: skull, antlers, gem, bands, ear cuffs and what hangs from them."""
    C = P.fijo(Head=1)
    P.pon(talla(tocado(), .0011, 5400, (0x1a1614, 0x857e77, 0xdcd7d0), (0, -.4, 1), 160, 2, .30, .006), C)   # (whiter than his other bones: weathered ivory)
    P.pon(talla(E.espejo(astas()), .0014, 3740, ASTA, (1, 0, .2), 150, 3, .30, .006), C)
    P.pon(talla(E.une(.003, E.elipsoide((0, -.164, 1.766), (.0065, .006, .018)), E.espejo(E.barrido([(.001, -.166, 1.792), (.0125, -.163, 1.770), (.001, -.172, 1.742)], .0022))), .0010, 430, ORO, radio=.004), C)
    r = np.random.default_rng(3)
    for s in SX:                                                       # bone rods round the head, clasped in bronze
        c, _ = E.curva([(.088 * s, -.112, 1.708), (.103 * s, -.060, 1.703), (.112 * s, .000, 1.690), (.100 * s, .060, 1.678), (.060 * s, .106, 1.672), (0, .122, 1.670)], 60)
        for k in range(1, 5):                                          # (from behind the wing's point: before it, a rod read as a bone laid across his brow)
            a, b = c[k * 12 + 1], c[min(k * 12 + 11, 59)]
            m = c[k * 12 + 6]
            P.pon(talla(E.barrido([a, m, b], [.0062, .0040, .0060], None), .0011, 300, HUESO, b - a, 160, k), C)
            P.pon(talla(E.barrido([b - (b - a) * .10, b + (b - a) * .10], .0072, None), .0014, 160, ORO, radio=.004), C)
        o = np.array((.083 * s, -.004, 1.625))                         # the ear: a small beast's skull for a cuff
        P.pon(llevar(talla(craneo_lobo(), .035, 580, HUESO, radio=.12), o + (.006 * s, -.010, -.012), E.eje((s * .25, .15, 1), (.35, s * -.95, 0)), .036), C)
        baja = [o + (.008 * s, -.006, -.026), o + (.012 * s, -.012, -.060), o + (.010 * s, -.016, -.088)]
        P.pon(E.cadena(baja, .0085, .0011), C)
        t = np.linspace(0, 2 * math.pi, 24)
        q = baja[-1] + np.array((0, 0, -.013))
        P.pon(talla(E.une(.002, E.barrido(np.c_[q[0] + 0 * t, q[1] + .0095 * np.cos(t), q[2] + .013 * np.sin(t)], .0018, None, (1, 0, 0)), E.elipsoide(q, (.004, .005, .010))), .0010, 320, ORO, radio=.004), C)
        P.pon(E.cadena([q + (0, 0, -.013), q + (0, .001, -.036)], .0080, .0010), C)
        P.pon(llevar(talla(garra(1, .16), .035, 220, HUESO, radio=.1), q + (0, .001, -.034), None, .036), C)
        P.pon(pluma(q + (0, .002, -.034), q + (.006 * s, .004, -.098), (s, -.4, 0), .0085, r, .04, 1, 0), C)
        # beads threaded in the locks beside the face
        for x, y, z in ((.090, -.074, 1.655), (.098, -.062, 1.560), (.105, -.055, 1.505)):
            P.pon(talla(E.barrido([(x * s, y, z + .009), (x * s, y - .001, z - .009)], [.0060, .0068, .0060]), .0014, 160, ORO, radio=.004), C)
    for s in SX:                                                       # hooked bones clasped on the locks beside the face, over the hair (his sheet)
        for th, z, e in ((52, 1.612, .038), (60, 1.540, .044)):
            t = math.radians(th)
            o = np.array((s * math.sin(t) * .143, -.012 - math.cos(t) * .143, z))
            d = np.array((s * math.sin(t), -math.cos(t), 0))
            P.pon(llevar(talla(garra(1, .11), .03, 240, HUESO, radio=.1), o, np.stack([np.cross(-d, (0, 0, 1)), -d, np.array((0, 0, 1.0))], 1), e), C)
            P.pon(talla(E.barrido([o + (0, 0, .010), o + (0, 0, -.003)], [.0044, .0050, .0044]), .0014, 160, ORO, radio=.004), C)
    for i in range(16):                                                # black feathers among the antlers, behind
        a = r.uniform(-1.0, 1.0)
        p = np.array((math.sin(a) * .080, -.030 + .05 * r.random(), 1.745 + .02 * r.random()))
        d = np.array((math.sin(a) * 1.0 + r.normal(0, .15), .75 + r.normal(0, .2), .35 + r.normal(0, .2)))
        P.pon(pluma(p, p + d * r.uniform(.05, .085), (d[0], -.2, 1), .010, r, .10, .0, .5), C)


def melena():
    """Long, black and wild: over the ears and the shoulders in front, to the shoulder blades behind."""
    S, r = R.Skull(), np.random.default_rng(12)
    S.close, S.slack = .1, .004
    K = []
    g = lambda a, s=1.0: float(r.normal(0, a) * s)

    def mecha(th0, e0, th1, r1, z1, w, h, onda=.008, alto=.016, vuelta=1.6, n=20, frente=0.0, rizo=1.0):
        """From the scalp at (th0, e0) over the widest part of the head, then free to (angle th1, radius r1, height z1)."""
        A = [S.at(th0, e0, .003)[0]]
        for k in (.35, .7):
            A.append(S.at(th0 + (th1 - th0) * k * .5, e0 * (1 - k) + 4 * k, alto * (.6 + .4 * k))[0])
        t = math.radians(th1)
        d = np.array((math.sin(t), -math.cos(t), 0))
        c = np.array((0, -.012, 0))
        z0 = A[-1][2]
        r0 = np.linalg.norm((A[-1] - c)[:2])
        for k in (.33, .68, 1):
            A.append(c + d * (r0 + (r1 - r0) * k ** 1.2) + (0, 0, z0 + (z1 - z0) * k))
        C, s = E.curva(A, n)
        q = C[:, :2] - c[:2]
        q = q / (np.linalg.norm(q, axis=1)[:, None] + 1e-9) * (1 - frente) + np.array((0, -frente))      # `frente`: its face turned to the front
        T, L_, N = E.marcos(C, np.c_[q, .06 + 0 * q[:, 0]])
        f = r.uniform(0, 6.28)
        # `rizo`: wavy and unruly, as his sheet draws the hair that hangs free (wider waves, more of them); the fringe
        # and the crown keep the wave that lies close to the skin and the headpiece
        v = vuelta * (1 + .5 * (rizo - 1) / .7) * 6.28
        C = C + (L_ * rizo * np.sin(s * v + f)[:, None] + N * .5 * (1 if frente else rizo) * np.sin(s * v + f + 1.2)[:, None]) * (onda * s ** .7)[:, None]
        K.append((C, N, w, h))
    for i in range(150):                                               # behind and at the sides, to the shoulder blades
        th = r.uniform(74, 286)
        lado = abs(((th + 180) % 360) - 180)
        z1 = r.uniform(1.38, 1.52) if lado > 110 else r.uniform(1.34, 1.52)
        mecha(th + g(14), r.uniform(14, 80), th + g(8), r.uniform(.112, .158), z1, r.uniform(.016, .028), .0050, r.uniform(.008, .018), r.uniform(.014, .026), r.uniform(.7, 1.3), 15, rizo=1.7)
    for i in range(56):                                                # in front of the ears, down to the chest, over the cheeks' edge
        s = SX[i % 2]
        th = r.uniform(46, 86)
        mecha(s * (th - 16), r.uniform(34, 66), s * (th + g(5)), r.uniform(.100, .140), r.uniform(1.32, 1.54), r.uniform(.011, .020), .0042, r.uniform(.008, .016), r.uniform(.012, .020), r.uniform(.7, 1.3), 16, .8, rizo=1.7)
    for i in range(30):                                                # the fringe, parted under the beak, over the brows' ends and the temples
        s = SX[i % 2]
        th = r.uniform(14, 52)
        z1 = 1.672 - .085 * r.random() ** 1.4 * (th / 52)
        mecha(s * th * .8, r.uniform(33, 46), s * (th + 12 + g(6)), .102 + .010 * r.random(), z1, r.uniform(.0060, .0110), .0030, r.uniform(.004, .009), .016, r.uniform(.7, 1.3), 16, .8)
    for i in range(100):                                               # the crown, tousled
        th = r.uniform(-180, 180)
        t2 = th + g(24)
        if abs(t2) < 46:
            continue
        mecha(th, r.uniform(44, 88), t2, r.uniform(.110, .140), r.uniform(1.58, 1.71), r.uniform(.012, .020), .0044, r.uniform(.006, .012), r.uniform(.018, .030), r.uniform(.7, 1.2), 12)
    for i in range(44):                                                # loose ones that stand off the mass
        th = r.uniform(50, 310)
        mecha(th + g(20), r.uniform(20, 85), th + g(14), r.uniform(.130, .185), r.uniform(1.40, 1.68), r.uniform(.0045, .0075), .0026, r.uniform(.010, .020), r.uniform(.022, .036), r.uniform(.8, 1.6), 18, rizo=1.7)
    base = R.scalp(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (38, 36, 26, 4, -14, -20, -52)), R.material("pelo-raiz", 0x0d0c10, .9), .004)
    return [base, hair("pelo", K, 0x1c1b22, .55, 5, 3.6, 4.0)]


def chaleco(P, T, r):
    """The black vest: open over the chest, with a high collar, under the feathers."""
    n, m = 90, 26
    V, W, C, F = [], [], [], []
    a, b = E.rgb(CUERO[1]), E.rgb(CUERO[2])
    zs = np.linspace(1.150, 1.462, m)
    for z in zs:
        g = np.interp(z, (1.15, 1.22, 1.34, 1.42, 1.462), (.72, .66, .60, .42, .26))     # half the opening, as an angle
        for i in range(n + 1):
            t = g + (2 * math.pi - 2 * g) * i / n
            p, d = T.en(t, z + (.016 * math.sin(i * 1.9) + .012 * math.sin(i * 4.3) if z == zs[0] else 0), .007 + .002 * math.sin(i * .9 + z * 60))
            V.append(p)
            C.append(a * (1 + .5 * math.sin(i * 1.3 + z * 90) ** 3) + b * .15)
    F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m - 1) for i in range(n)]
    P.pon((V, F, C), P.piel(np.array(V)))
    # the collar: two stiff points open in a V, lined
    n, m = 44, 7
    V, C = [], []
    for j in range(m):
        k = j / (m - 1)
        for i in range(n + 1):
            u = -1 + 2 * i / n
            t = math.pi + u * (math.pi - .30 - .10 * k)
            al = .060 + .016 * math.cos(u * math.pi * .5) + .012 * abs(u) ** 6
            R_ = .070 + .004 * k + .022 * (1 - k) ** 2 + .006 * abs(u) ** 5 * k
            V.append((math.sin(t) * R_, .004 - math.cos(t) * (R_ + .002) * 1.02, 1.462 - .040 * abs(u) ** 3 + al * k))
            C.append(b * .9 if j == m - 1 else a * (.8 + .4 * k))
    F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m - 1) for i in range(n)]
    P.pon((V, F, C), P.fijo(Chest=.55, Neck=.45))


def manto(P, T, r):
    """The feathers over the shoulders, the back and both sides of the chest."""
    from mathutils import Vector
    def raiz(p, d):
        q, n = R.land(T.todo, p, d, .10, .30)
        return np.array(q), np.array(n)
    # down the front edges and the flanks: rows that overlap, the longest below
    for s in SX:
        for z0, l, n, a0, a1 in ((1.215, .105, 13, .62, 1.75), (1.270, .115, 13, .60, 1.7), (1.330, .120, 12, .56, 1.5), (1.385, .120, 11, .46, 1.35), (1.430, .110, 9, .36, 1.2)):
            for k in range(n):
                t = s * (a0 + (a1 - a0) * (k + r.random() * .6) / n)
                p, d = T.en(t, z0 + r.normal(0, .010), .013)
                P.pon(pluma(p, p + d * r.uniform(.012, .034) + (0, 0, -l * r.uniform(.8, 1.25)), d, r.uniform(.011, .017), r, .10, .10, .30), P.piel(p))
    for z0, l, n in ((1.175, .12, 19), (1.235, .13, 19), (1.295, .13, 18), (1.355, .13, 18), (1.415, .13, 16)):
        for k in range(n):
            t = math.pi + (k / (n - 1) - .5) * 2.6 + r.normal(0, .04)
            p, d = T.en(t, z0 + r.normal(0, .010), .012)
            P.pon(pluma(p, p + d * r.uniform(.010, .030) + (0, 0, -l * r.uniform(.8, 1.25)), d, r.uniform(.013, .019), r, .10, .06, .22), P.piel(p))
    # round each shoulder, like a short cape: three tiers
    for s in SX:
        c = np.array((.185 * s, .004, 1.425))
        for h, rad, l, n in ((-.030, .078, .175, 21), (.000, .072, .150, 19), (.022, .056, .125, 16), (.036, .034, .105, 12)):
            for k in range(n):
                t = -2.0 + 4.0 * (k + r.random() * .5) / n                 # 0 = outwards, - the front
                d = np.array((math.cos(t) * s, math.sin(t), 0))
                p, nn = raiz(c + d * rad + (0, 0, h), (d[0], d[1], 1.1))
                p = p + nn * .012
                q = p + d * r.uniform(.030, .060) + (0, 0, -l * r.uniform(.75, 1.25))
                P.pon(pluma(p, q, d + (0, 0, .5), r.uniform(.012, .018), r, .20, .13, .34, 9), P.piel(p) * .6 + P.fijo(**{f"Scapula{'Left' if s > 0 else 'Right'}": .4}))


def hombreras(P, T, r):
    """The shoulders: black plates rimmed with bone, one over the other, great tusks, and what hangs among the feathers."""
    c0 = np.array((.180, .002, 1.400))
    L_ = []
    for rr, d, an, al, gi, pu in (((.098, .100, .090), (.35, 0, 1), .21, .17, 0, 0), ((.112, .108, .094), (1, -.15, .45), .20, .135, .15, .02), ((.121, .113, .100), (1, .10, -.10), .18, .125, -.1, .03),
                                  ((.108, .114, .094), (.45, -1, .45), .15, .135, .5, .03), ((.108, .114, .094), (.40, 1, .45), .16, .145, -.5, .03), ((.126, .116, .104), (.9, -.55, -.38), .125, .11, .3, .035),
                                  ((.126, .116, .104), (.9, .55, -.38), .125, .11, -.3, .035), ((.100, .110, .090), (-.15, -1, .75), .11, .10, .9, .03), ((.100, .110, .090), (-.15, 1, .75), .12, .11, -.9, .03)):
        d = np.asarray(d, float) / np.linalg.norm(d)
        rr = np.asarray(rr)
        p = c0 + d / np.sqrt(((d / rr) ** 2).sum())
        L_.append((p, d, float(rr[:2].mean()), an, al, dict(gira=gi, punta=pu, alto_r=.92)))
    for s in SX:
        w = P.fijo(**{f"Scapula{'Left' if s > 0 else 'Right'}": .62, f"Shoulder{'Left' if s > 0 else 'Right'}": .38})
        placas(P, w, L_, s)
        # the great tusks: one across the front of the shoulder to the chest, one out over the arm, one behind, one on top
        for c, g in (([(.286, -.030, 1.462), (.280, -.098, 1.410), (.226, -.132, 1.380), (.160, -.126, 1.396), (.128, -.112, 1.430)], [.005, .013, .0155, .011, .002]),
                     ([(.215, .020, 1.506), (.266, .012, 1.500), (.302, -.008, 1.462), (.306, -.030, 1.400)], [.010, .013, .011, .0012]),
                     ([(.150, .104, 1.468), (.214, .120, 1.440), (.264, .104, 1.414), (.292, .074, 1.366)], [.009, .013, .011, .0012]),
                     ([(.118, -.066, 1.498), (.165, -.098, 1.482), (.218, -.096, 1.462), (.266, -.060, 1.474)], [.007, .010, .009, .002])):
            P.pon(llevar(talla(E.barrido(c, g), .0022, 360, HUESO, (1, 0, 0), 90, 4, radio=.012), lado=s), w)
        for k in range(7):                                             # small things that hang among the feathers
            t = -1.5 + 3.0 * k / 6
            p = np.array((.205 + .092 * math.cos(t), .104 * math.sin(t), 1.375 + r.normal(0, .010)))
            P.pon(llevar(E.cadena([p, p + (.004, 0, -.030)], .0095, .0013), lado=s), w)
            P.pon(llevar(pluma(p + (.004, 0, -.030), p + (.012 * math.cos(t), .012 * math.sin(t), -.110), (math.cos(t), math.sin(t), 0), .0115, r, .05, .8, .2), lado=s), w)
    m = talla(medallon(), .016, 1010, ORO, radio=.06)
    P.pon(llevar(m, (.128, -.128, 1.442), E.eje((.1, -.35, 1)), .046), P.fijo(Chest=1))
    P.pon(llevar(talla(oso(), .010, 300, HUESO, radio=.05), (.128, -.1295, 1.442), E.eje((.1, -.35, 1)), .046), P.fijo(Chest=1))


def collar(P, T, r):
    """The chain across the chest with its horned skull, and the point of feathers under it."""
    w = P.fijo(Chest=1)
    def sobre(x, z, f=.006):
        q, _ = R.land(T.b, (x, -.12, z), (0, -1, 0), .10, .3)
        return np.array(q) + (0, -f, 0)
    c = [sobre(x, z, .010) for x, z in ((-.105, 1.440), (-.075, 1.405), (-.040, 1.378), (0, 1.366), (.040, 1.378), (.075, 1.405), (.105, 1.440))]
    P.pon(E.cadena(E.curva(c, 60)[0], .0170, .0026), w)
    c = [sobre(x, z, .012) for x, z in ((-.062, 1.452), (-.040, 1.425), (0, 1.408), (.040, 1.425), (.062, 1.452))]
    for a, b in zip(E.curva(c, 9)[0][:-1], E.curva(c, 9)[0][1:]):       # a gorget of small bones
        P.pon(talla(E.barrido([a, (a + b) / 2 + (0, -.002, -.002), b], [.0062, .0042, .0062]), .0013, 192, HUESO, b - a, radio=.005), w)
    r_ = lambda p, e: llevar(p, sobre(0, 1.368, .016), E.eje((0, .12, 1)), e)
    a = E.une(.03, craneo_lobo(), E.espejo(E.barrido([(.22, .02, .26), (.55, -.02, .34), (.78, -.08, .62)], [.085, .07, .010])))
    P.pon(r_(talla(a, .016, 1440, HUESO, f=9, radio=.10), .072), w)
    for k in range(13):
        u = k / 6 - 1
        p = sobre(u * .052, 1.362 - .012 * (1 - abs(u)), .007)
        l = .150 * (1 - .62 * abs(u) ** .9)
        P.pon(pluma(p, sobre(u * .040, max(p[2] - l, 1.12), .011), (0, -1, 0), .0125, r, .02, .10, .40), w)
    P.pon(pluma(sobre(0, 1.315, .013), sobre(0, 1.205, .016), (0, -1, 0), .0115, r, .03, 0, 1), w)


def cintura(P, T, r):
    """The belt with the wolf's skull, its bones, chains, the bear's medal, and the ragged skirt."""
    H = P.fijo(Hips=1)
    n, filas = 80, ((.948, .016), (.953, .022), (.972, .024), (.996, .022), (1.000, .014), (1.004, .018), (1.026, .017), (1.030, .008))
    V, C = [], []
    for z, f in filas:
        for i in range(n):
            t = 2 * math.pi * i / n
            p, d = T.en(t, z - .012 * math.cos(t), f)
            V.append(p)
            C.append(E.rgb(CUERO[2] if z in (.953, .996, 1.026) else CUERO[1]) * (.8 + .35 * math.sin(i * 2.1) ** 2))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(filas) - 1) for i in range(n)], C), P.piel(np.array(V)) * .3 + H * .7)
    en = lambda t, z, f=.030: T.en(t, z - .012 * math.cos(t), f)
    p, d = en(0, .985, .040)
    P.pon(llevar(talla(craneo_lobo(), .011, 2160, HUESO, f=9, radio=.09), p + (0, 0, -.006), E.eje((0, .10, 1)), .150), H)
    ga = talla(garra(1, .15), .02, 192, HUESO, f=8, radio=.08)
    L_ = []
    for t, z, an, al, gi in ((.50, .978, .080, .105, .30), (.84, .962, .100, .130, .15), (1.22, .972, .110, .140, 0), (1.62, .958, .105, .135, -.05), (2.04, .970, .100, .125, -.15), (2.46, .964, .095, .115, -.2), (2.84, .975, .085, .105, -.3)):
        p, d = en(t, z, .012 + .006 * (len(L_) % 2))
        L_.append((p, d + (0, 0, .12), .13, an, al, dict(gira=gi, punta=.022)))
    for s in SX:
        placas(P, H, L_, s)
        for t in (.42, 1.02, 1.45, 2.25):
            p, d = en(s * t, .930, .030)
            P.pon(llevar(ga, p, np.stack([np.cross(-d, (0, 0, 1)), -d, np.array((0, 0, 1.0))], 1), .060), H)
    # chains: two that swag from the skull to each side, and the medal's
    def colgada(a, b, cae, k=30):
        a, b = np.asarray(a), np.asarray(b)
        u = np.linspace(0, 1, k)[:, None]
        return a * (1 - u) + b * u - np.array((0, 0, 1)) * cae * 4 * u * (1 - u) + np.array((0, -1, 0)) * .012 * np.sin(math.pi * u)
    q0, q1 = en(-.42, .965, .040)[0], en(.42, .965, .040)[0]
    P.pon(E.cadena(colgada(q0, q1, .055), .0150, .0024), H)
    P.pon(E.cadena(colgada(en(-.55, .955, .040)[0], en(.50, .955, .040)[0], .095), .0170, .0026), H)
    P.pon(E.cadena(colgada(en(-1.3, .950, .044)[0], en(-.45, .950, .042)[0], .085), .0160, .0025), H)
    m = np.array((0, en(0, .93, .055)[0][1] - .040, .800))
    P.pon(E.cadena([m + (0, .012, .104), m + (0, 0, .050)], .0165, .0028), H)
    P.pon(llevar(talla(medallon(), .010, 2160, ORO, radio=.06), m, None, .094), H)
    P.pon(llevar(talla(oso(), .008, 430, HUESO, radio=.05), m + (0, -.004, -.002), None, .110), H)
    P.pon(E.cadena([m + (0, 0, -.050), m + (0, 0, -.092)], .0110, .0017), H)
    P.pon(pluma(m + (0, 0, -.090), m + (0, .004, -.175), (0, -1, 0), .011, r, .02, 0, .3), H)
    # the skirt: long torn strips and feathers, short in front of the thighs, down to the shins at the sides and behind
    largo = lambda t: np.interp(abs(t), (0, .25, .45, .80, 1.15, 1.6, 2.1, 2.6, 2.9, math.pi), (.52, .40, .24, .22, .46, .66, .50, .52, .62, .72))
    def baja(t, l, f, abre):
        """Down from the belt at the angle t for l metres, clear of the legs; and its weights."""
        p, d = en(t, .950, f)
        c = [p]
        for k in (.33, .66, 1):
            q = p + d * (abre * k + .030 * math.sin(math.pi * k * .5)) + (0, 0, -l * k)
            c.append(q)
        return np.array(c), d

    def sigue(V, t):
        V = np.asarray(V)
        k = ss(.90, .62, V[:, 2])[:, None] * .55
        i = .5 + .5 * np.tanh(V[:, :1] / .05)
        return P.fijo(Hips=1) * (1 - k) + (P.fijo(ThighLeft=1) * i + P.fijo(ThighRight=1) * (1 - i)) * k
    for capa, (f, n_, e, w) in enumerate(((.010, 34, .85, .040), (.017, 34, 1.0, .030), (.024, 26, .75, .024))):
        for i in range(n_):
            t = -math.pi + 2 * math.pi * (i + r.random() * .7) / n_
            l = float(largo(t)) * e * r.uniform(.78, 1.12)
            if abs(t) < .8 and abs(t) > .22 and capa == 0:
                continue
            c, d = baja(t, l, f, .016 + .035 * r.random() + (.045 if abs(t) > 2.2 else 0))
            q = tira(c, w * r.uniform(.8, 1.2), d, (CUERO[0], CUERO[1]) if r.random() < .8 else (0x131a2b, 0x2b3a5c), r, 14)
            P.pon(q, sigue(q[0], t))
    for i in range(70):                                                # feathers over it, more behind
        t = r.uniform(.75, math.pi) * r.choice(SX)
        z = r.uniform(.66, .93)
        c, d = baja(t, .95 - z, .030, .03)
        p = c[-1]
        q = pluma(p, p + d * .02 + (0, 0, -r.uniform(.09, .15)), d, r.uniform(.012, .018), r, .06, .14, .30)
        P.pon(q, sigue(q[0], t))
    for t, l in ((0, .60), (.10, .50), (-.12, .48), (math.pi, .78), (3.02, .66), (-3.02, .66)):   # the long points, front and back
        c, d = baja(t, l, .034, .055 if abs(t) < 1 else .11)
        q = E.pluma(E.curva(c, 14)[0], d, .030, E.rgb(NEGRA[0]), E.rgb(NEGRA[1]), r)
        P.pon(q, sigue(q[0], t))
    for t, z0, l in ((-.36, .93, .30), (.52, .93, .20), (.95, .90, .33), (-.95, .90, .36), (1.35, .90, .50), (-1.35, .90, .50), (2.2, .92, .30), (-2.2, .92, .34), (2.75, .92, .40)):   # charms on cords
        c, d = baja(t, l, .040, .055)
        k = E.curva(c, 24)[0]
        q = E.cadena(k, .0150, .0018)
        P.pon(q, sigue(q[0], t))
        for j in (8, 15, 23):
            q = pluma(k[j], k[j] + d * .010 + (0, 0, -r.uniform(.07, .11)), d, .012, r, .04, .75, .2)
            P.pon(q, sigue(q[0], t))
        q = llevar(ga, k[-1], np.stack([np.cross(-d, (0, 0, 1)), -d, np.array((0, 0, 1.0))], 1), .055)
        P.pon(q, sigue(q[0], t))


def espinazo(P, T, r):
    """The spine worn down his back, that goes on as a tail to the shins, a little to his right."""
    ver = [talla(E.rugosa(E.vertebra(a), .012, 9, k), .026, 450, HUESO, f=6, semilla=k, radio=.13) for k, a in enumerate((.9, 1.05, 1.2))]
    c = [(0, .128, 1.500)] + [T.en(math.pi, z, .046)[0] for z in (1.44, 1.36, 1.27, 1.18, 1.09)] + [(0, .150, 1.00), (-.002, .180, .92), (-.006, .215, .82), (-.024, .255, .70), (-.062, .300, .57), (-.110, .335, .44), (-.140, .355, .33)]
    C, s = E.curva(c, 240)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    x, k = 0.0, 0
    while x < d[-1] - .02:
        u = x / d[-1]
        e = np.interp(u, (0, .12, .30, .52, .75, 1), (.056, .068, .078, .088, .072, .030))
        i = int(np.searchsorted(d, x + e * .5).clip(1, 238))
        z = C[i - 1] - C[i + 1]
        y = np.array((0, 1.0, .0)) + (0, 0, .5 * u)
        G = E.eje(z, (1, 0, 0))
        p = C[i]
        w = P.piel(p) if p[2] > .98 else P.fijo(Hips=1)
        a = 1 + .10 * math.sin(k * 2.3)
        P.pon(llevar(ver[k % 3], p, G, e * 1.10 * a), w)
        x += e * .98
        k += 1
    P.pon(llevar(talla(garra(1, .2), .03, 180, HUESO, radio=.1), C[-1], E.eje((.3, -.4, 1)), .07), P.fijo(Hips=1))


def brazales(P, body, r):
    """Leather from the elbow to the knuckles, bound with bands and plated with bone; a wrap on the upper arm."""
    for s in SX:
        F, H_, B = (P.fijo(**{f"{j}{'Left' if s > 0 else 'Right'}": 1}) for j in ("Forearm", "Hand", "Shoulder"))
        eje = lambda z: np.array((R.arm_centre(z)[0], R.arm_centre(z)[1], z), float)
        zs = np.linspace(.888, 1.108, 7)
        tubo = E.barrido([eje(z) for z in zs], [.0365, .0385, .0425, .0455, .0485, .0500, .0490], None, (0, 1, 0), tapa=.006)
        aros = [E.barrido([eje(z - .010), eje(z), eje(z + .010)], [g - .003, g, g - .003], tapa=.003) for z, g in ((.900, .0425), (.925, .0425), (.985, .0475), (1.050, .0525), (1.094, .0545))]
        dentro = E.barrido([eje(z) for z in np.linspace(.86, 1.15, 5)], [.030, .032, .036, .040, .042])
        P.pon(llevar(talla(E.rugosa(E.resta(.002, E.une(.004, tubo, *aros), dentro), .0014, 120, 2, (1, 0, .3)), .0024, 1010, CUERO, (1, 0, 0), 120, radio=.010), lado=s), F)
        # bone: a cuff of blades at the elbow, plates down the outside
        def en(t, z, f=0.0):
            c = eje(z)
            d = np.array((math.cos(t), math.sin(t), 0))
            return c + d * (np.interp(z, (.888, 1.10), (.043, .054)) + f), d
        L_ = []
        for t, z, an, al, gi in ((0.0, 1.072, .062, .080, 0), (-1.25, 1.076, .058, .074, .2), (1.25, 1.074, .058, .074, -.2), (2.6, 1.078, .055, .066, 0), (-.6, .990, .058, .078, .15), (.7, .992, .056, .076, -.15), (2.0, .990, .054, .070, 0),
                                 (-2.2, .992, .054, .070, 0), (0.0, .925, .050, .062, 0), (-1.5, .925, .046, .056, 0), (1.5, .925, .046, .056, 0)):
            p, d = en(t, z, .0035)
            L_.append((p, d - (0, 0, .10), .050, an, al, dict(gira=gi, punta=.012, borde=.005, t=.003, alto_r=4)))
        placas(P, F, L_, s)
        for t, z in ((.5, 1.100), (-.6, 1.105), (1.7, 1.100)):              # the horns that point out past the elbow
            p, d = en(t, z, -.004)
            P.pon(llevar(talla(E.barrido([p, p + d * .022 + (0, 0, .012), p + d * .040 + (0, 0, .040)], [.0085, .0065, .001]), .0016, 260, HUESO, radio=.008), lado=s), F)
        for z in (.955, 1.022):
            t = np.linspace(0, 2 * math.pi, 40)
            c = eje(z) + np.stack([np.cos(t), np.sin(t), .10 * np.sin(2 * t)], 1) * np.interp(z, (.888, 1.10), (.046, .056))
            P.pon(llevar(E.cadena(c, .0110, .0016), lado=s), F)
        t = np.linspace(0, 2 * math.pi, 30)                                 # a wrap over the hand's back, up to the knuckles
        bv = R.bvh_of([body])
        V, C = [], []
        for z in np.linspace(.838, .888, 7):
            for q in t[:-1]:
                d = np.array((math.cos(q) * s, math.sin(q), 0))
                c = np.array((R.arm_centre(.90)[0] * s, R.arm_centre(.90)[1] - .012 * (.89 - z) / .09, z))
                h = bv[0].ray_cast(c, d, .045)                          # (no farther: on a lean body the next thing a ray meets is the thigh)
                V.append(np.array(h[0]) + d * .003 if h[0] is not None else c + d * .03)
                C.append(E.rgb(CUERO[1]) * (.8 + .4 * math.sin(z * 700) ** 2))
        n = len(t) - 1
        P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)[::s] for j in range(6) for i in range(n)], C), P.solo(P.piel(np.array(V), 8), *(f"{j}{'Left' if s > 0 else 'Right'}" for j in ("Hand", "Forearm"))))
        for z, g in ((1.262, .0530), (1.276, .0540)) if s > 0 else ((1.285, .0545),):    # the wrap on the upper arm
            a = E.resta(.001, E.barrido([eje(z - .011), eje(z), eje(z + .011)], [g - .004, g, g - .004], tapa=.003), E.barrido([eje(z - .05), eje(z + .05)], .040))
            P.pon(llevar(talla(a, .0022, 320, CUERO, (1, 0, 0), 120, radio=.008), lado=s), B)
        for k in range(3):
            p, d = eje(1.27) + np.array((.050, .012 - .012 * k, -.012)), np.array((1, .1, 0))
            P.pon(llevar(tira([p, p + (.008, 0, -.035), p + (.006, .004, -.075 - .012 * k)], .006, d, (CUERO[0], CUERO[1]), r, 7), lado=s), B)


def pantalon_corto():
    """Black shorts to just over the knee, in two layers."""
    pelvis = [(0, 0.006, 0.815, 0.060, 0.050, 2.0), (0, 0.004, 0.845, 0.120, 0.090, 2.2), (0, 0.006, 0.90, .158, 0.106, 2.3), (0, 0.004, 0.96, .152, 0.104, 2.3), (0, 0.0, 1.03, .140, .096, 2.2)]
    pier = [[(s * .107, .000, .520, .083, .098), (s * .104, -.002, .60, .086, .101), (s * .098, -.002, .70, .087, .102), (s * .090, .002, .80, .084, .098), (s * .080, .004, .90, .076, .090)] for s in SX]
    ap = lambda z: .24 * np.clip(.85 - z, 0, None)
    o = R.tubes("pantalon", [pelvis] + pier, .006, 5, lambda k, v: v if k == 0 else v + np.outer((1 if k == 1 else -1) * ap(v[:, 2]), (1, 0, 0)))
    p = R.coords(o)
    p[:, 0] -= np.sign(p[:, 0]) * ap(p[:, 2])
    R.put(o, p)
    n, z, ax = R.normals(o), p[:, 2], np.abs(p[:, 0])
    q = p.copy()
    q[:, 0] = ax + .41 * (p[:, 0] > 0)
    f = .010
    d = f * (.8 * R.creases(q, (.8, .4, .6), 56, 2, 2.0, 8) * ss(.98, .84, z) + .7 * np.exp(-((z - .65) / .05) ** 2) * R.creases(q, (.6, .4, 1), 80, 4, 2.0, 10))
    x = p + n * d[:, None]
    baja = z < .80
    x[baja, 0] = np.sign(p[baja, 0]) * np.maximum(np.abs(x[baja, 0]), .003)
    R.put(o, x)
    c = np.outer(1 + np.clip(d / f, -1, .5) * .6, E.rgb(0x1d1c22))
    c[(np.abs(z - .612) < .0022)] *= .35
    R.shade(o, c)
    R.apply_mod(o, "DECIMATE", ratio=.13)
    R.slice_at(o, (0, 0, .592), (0, 0, -1), True)
    R.slice_at(o, (0, 0, 1.02), (0, 0, 1), True)
    R.thick(o, .004)
    o.data.materials.clear()
    o.data.materials.append(E.material("tela", .92, 0, .12))
    return o


def botas(P, body, r):
    """Black runners (the sole dark too, pale only its laces and trim: his sheet), and over them leather to the knee bound
    with bones and buckles."""
    out = []
    def pinta(p):
        x, y, z = np.abs(p[:, 0] - .003), p[:, 1], p[:, 2]
        punta = (y < -.150) & (z < .062) & (y > -.172)
        lado = (np.abs((z - .058) - .55 * (y + .030)) < .0060) & (y > -.105) & (y < .050) & (x > .022)
        lado2 = (np.abs((z - .070) + .75 * (y + .010)) < .0050) & (y > -.060) & (y < .055) & (x > .022)
        talon = (y > .064) & (z > .045) & (z < .098)
        ojal = (np.abs(x - .026) < .0045) & (y > -.105) & (y < -.012) & (z > .055)
        return ((punta & (z < .040)) | lado | lado2 | talon | ojal).astype(int)   # (the toe: pale only its rim, as his sheet)
    Z = dict(top=.150, soleH=.032, paint=pinta, rough=.45, name="zapatilla", sole=R.material("suela", 0x4b443e, .7), outsole=R.material("piso", 0x1b1a1f, .85), lace=R.material("cordones", 0xc9b9a4, .85))
    bv = R.bvh_of([body])[0]
    from mathutils import Vector
    for s in SX:
        lado = "Left" if s > 0 else "Right"
        out.append(R.shoe(Z, s, (0x19181d, 0xb3a28d)))
        S, F = P.fijo(**{f"Shin{lado}": 1}), P.fijo(**{f"Foot{lado}": 1})
        # the shin's own middle and thickness, measured
        def mide(z):
            c = np.array((.103 * s, .02, z))
            for _ in range(3):
                h = [bv.ray_cast(Vector(c), Vector((math.cos(t), math.sin(t), 0)), .15) for t in np.linspace(0, 2 * math.pi, 17)[:-1]]
                q = np.array([k[0] for k in h if k[0] is not None])
                if len(q) < 8:
                    break
                c = np.array((*((q.min(0) + q.max(0)) / 2)[:2], z))
            return c, (np.ptp(q[:, 0]) / 2, np.ptp(q[:, 1]) / 2) if len(q) >= 8 else (.045, .05)
        zs = np.array((.120, .160, .205, .260, .315, .360, .400))             # (up to under the knee, as his sheet; it hangs from the shin alone, so no nearer the knee's hinge at 0,465 than the thigh's thickness)
        M = [mide(z) for z in zs]
        c = np.array([m[0] for m in M])
        rr = np.array([max(m[1]) for m in M]) + .007
        cana = E.barrido(c, rr * .97, rr * 1.03, (0, 1, 0), 60, tapa=.004)
        en = lambda z: (np.array([np.interp(z, zs, c[:, k]) for k in range(3)]), float(np.interp(z, zs, rr)))
        aros = []
        for z, g in ((.380, .006), (.350, .006), (.300, .0035), (.235, .0035), (.200, .0075), (.150, .007), (.128, .008)):
            q, g_ = en(z)
            aros.append(E.barrido([q - (0, 0, .011), q, q + (0, 0, .011)], [g_ + g - .003, g_ + g, g_ + g - .003], tapa=.003))
        boca = E.barrido([c[-1] + (0, 0, -.02), c[-1] + (0, 0, .06)], rr[-1] - .004, tapa=.004)
        P.pon(talla(E.rugosa(E.resta(.002, E.une(.005, cana, *aros), boca), .0016, 95, 3, (1, 0, .2)), .0030, 1150, CUERO, (0, 0, 1), 110, radio=.012), S)
        # the buckle under the knee
        ZH = .350
        q, g = en(ZH)
        t = np.linspace(0, 2 * math.pi, 26)
        P.pon(talla(E.une(.003, E.barrido(np.c_[q[0] + .021 * np.cos(t), q[1] - g - .010 + 0 * t, ZH + .024 * np.sin(t)], .0040, None, (0, 1, 0)), E.barrido([(q[0], q[1] - g - .014, ZH + .020), (q[0], q[1] - g - .014, ZH - .020)], [.004, .009, .002]),
                         E.barrido([(q[0] - .015, q[1] - g - .012, ZH + .012), (q[0], q[1] - g - .015, ZH + .004), (q[0] + .015, q[1] - g - .012, ZH + .012)], .0035)), .0016, 430, ORO, radio=.006), S)
        for z in (ZH + .018, ZH - .016):
            a = np.linspace(0, 2 * math.pi, 50)
            q, g = en(z)
            P.pon(E.cadena(np.c_[q[0] + (g + .009) * np.cos(a), q[1] + (g + .009) * np.sin(a), z + 0 * a], .0125, .0019), S)
        # the great bones round the shin and the ankle: pairs of tusks that close in front
        for z, e, cae, w in ((.300, .0110, .028, S), (.212, .0125, .030, S), (.140, .0135, .026, S), (.112, .0105, .018, F)):
            q, g = en(z)
            for t0, t1 in ((2.75, 4.55), (6.65, 4.90), (2.6, .45)):       # angles: 3pi/2 is the front
                a = np.linspace(t0, t1, 5)
                k = np.linspace(0, 1, 5)
                g_ = g + .013 + .010 * np.sin(math.pi * k)
                C = np.c_[q[0] + g_ * np.cos(a), q[1] + g_ * np.sin(a), z + .012 - cae * k + .012 * np.sin(math.pi * k)]
                P.pon(talla(E.barrido(C, [e * .55, e, e * .95, e * .6, .0015], [e * .5, e * .75, e * .7, e * .5, .0015], (0, 0, 1)), .0022, 320, HUESO, (1, 0, 0), 90, int(z * 1000), radio=.012), w)
        for t, z in ((3.6, .270), (5.9, .262), (1.2, .275), (4.71, .262)):        # small plates and charms
            q, g = en(z)
            d = np.array((math.cos(t), math.sin(t), 0))
            P.pon(llevar(talla(garra(1, .17), .03, 260, HUESO if t < 5 else ORO, radio=.1), q + d * (g + .005), np.stack([np.cross(-d, (0, 0, 1)), -d, np.array((0, 0, 1.0))], 1), .052), S)
        for k in range(8):                                             # torn leather over the edge
            t = 2 * math.pi * k / 8
            d = np.array((math.cos(t), math.sin(t), 0))
            q, g = en(.394)
            p = q + d * (g + .002)
            P.pon(tira([p, p + d * .010 + (0, 0, .010), p + d * .016 + (0, 0, -.018)], .020, d, (CUERO[1], CUERO[2]), r, 6, 2), S)
        P.Q.rigid(out[-1], f"Foot{lado}")
    return out


def surcos(p):
    """Where the lines between the muscles of the bare trunk fall (0..1): the belly's segments, its edges, the ribs' side."""
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    g = lambda d, w: np.exp(-(d / w) ** 2)
    recto = ss(1.005, 1.04, z) * ss(1.262, 1.235, z)
    borde = np.interp(z, (1.00, 1.08, 1.16, 1.25), (.046, .060, .066, .060))
    m = .9 * g(x, .0050) * recto
    m = np.maximum(m, .8 * g(x - borde, .0070) * recto)
    for q, k in ((1.206, .9), (1.152, 1), (1.098, .8)):
        m = np.maximum(m, k * g(z - q - .012 * (x / .06) ** 2 + .006, .0048) * ss(borde + .004, borde - .012, x) * ss(.002, .010, x))
    for k in range(4):                                                 # the serratus and the ribs
        m = np.maximum(m, .55 * g(z - (1.255 - .034 * k) + .55 * (x - .10), .0055) * ss(.078, .095, x) * ss(.150, .130, x))
    m = np.maximum(m, .9 * g(z - (.985 + .85 * (x - .055)), .0075) * ss(.045, .065, x) * ss(.145, .125, x))      # the groin's line
    m = np.maximum(m, .7 * g(z - 1.268 - .030 * (x / .09) ** 2, .0070) * ss(.012, .03, x) * ss(.125, .105, x))    # under the chest
    m = np.maximum(m, .6 * g(x, .0060) * ss(1.27, 1.30, z) * ss(1.42, 1.38, z))
    return m * ss(-.01, -.04, y)


def curtir(body, Q):
    """The trunk's muscles cut deeper, and the skin's picture shaded as the sheet does: the grooves, the joints, cold blotches."""
    c = R.coords(body)
    R.put(body, c - R.normals(body) * .0046 * surcos(c)[:, None])
    pos, ok = Q.bake_positions(body)
    im = next(n.image for n in body.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.name.startswith("piel"))
    px = np.array(im.pixels[:], np.float32).reshape(*pos.shape[:2], 4)
    p = pos.astype(float)
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    ax = np.abs(x)
    n = R.noise3(p.reshape(-1, 3), 34, 5).reshape(x.shape)
    s = .42 * surcos(p) + .10 * ss(.1, .9, n)
    s += .20 * ss(.62, .50, z) * ss(.40, .47, z) * ss(-.2, .6, R.noise3(p.reshape(-1, 3), 60, 8).reshape(x.shape))         # the knees
    s += .30 * ss(1.535, 1.49, z) * ss(1.40, 1.44, z) * (ax < .11)                                                          # the neck, under the jaw and the hair
    s += .34 * ss(.90, .72, z) * (ax > .15) * ss(.1, .9, R.noise3(p.reshape(-1, 3), 150, 2).reshape(x.shape) + .4)       # the fingers
    s += .22 * ss(.050, .070, ax) * (z > 1.55) * (y > -.12)                                                               # the face's sides, under the hair
    frio = np.array((.80, .84, .96), np.float32)
    k = np.clip(s, 0, .8)[..., None]
    px[..., :3] *= np.where(ok[..., None], (1 - k) + k * frio * .28, 1)
    im.pixels.foreach_set(px.ravel())
    im.pack()


def wendigo():
    """The whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    # The smoke round his eyes (his sheet) goes on here and not in CARAS["wendigo"]: the Sabana's man copies that face
    # (lamina_sabana_el.py) and his sheet shows none.
    L.CARAS["wendigo"].update(eyeShadow=.55, shadowColor=0x17131b)
    body, eyes, teeth = L.desnudo("wendigo")
    curtir(body, Q)
    for o in eyes:                                                     # his eyes hold a little light of their own
        b = o.data.materials[0].node_tree
        n = b.nodes["Principled BSDF"]
        b.links.new(n.inputs["Base Color"].links[0].from_socket, n.inputs["Emission Color"])
        n.inputs["Emission Strength"].default_value = .12
    T, P, r = Torso(body), Percha(body, Q), np.random.default_rng(21)
    pelo = melena()
    for o in pelo:
        c = R.coords(o)
        k = ss(1.56, 1.42, c[:, 2])
        for j, w in (("Head", 1 - k), ("Neck", k * .5), ("Chest", k * .5)):
            g = o.vertex_groups.new(name=j)
            for i in np.where(w > .01)[0]:
                g.add([int(i)], float(w[i]), "REPLACE")
    corto = pantalon_corto()
    Q.with_skin(corto, body, 10)
    L.cada_pierna(corto, Q)
    sin = os.environ.get("WENDIGO_SIN", "").split(",")                 # to look at one part sooner: the pieces to leave out
    zap = botas(P, body, r)
    for f, a in ((casco, (P, body, Q)), (hombreras, (P, T, r)), (espinazo, (P, T, r)), (brazales, (P, body, r)), (collar, (P, T, r)), (cintura, (P, T, r)), (chaleco, (P, T, r)), (manto, (P, T, r))):
        if f.__name__ not in sin:
            f(*a)
    print("TRI por parte", P.cuenta)
    traje = P.malla("traje", E.material("traje", .62, 0, .25))
    c = R.coords(body)                                                 # under the boots and the shorts there is no body
    w = Q.vgroup_weights(body)
    mano = sum(w[f"{j}{q}"] for j in ("Hand", "Forearm", "Shoulder") for q in ("Left", "Right")) > .5
    L.quitar(body, ~mano & ((c[:, 2] < .30) | (c[:, 2] > .65) & (c[:, 2] < .96)))
    R.apply_mod(body, "DECIMATE", ratio=.25)
    L.luz_suave(body, eyes)
    E.oclusion([traje, corto], [traje, corto, body], .07, 20, .62)
    todo = [body] + eyes + teeth + pelo + [corto, traje] + zap
    Q.game_rig(todo)
    return todo


if __name__ == "__main__":
    os.environ["PERSONA_SIN_MAIN"] = "1"
    a = sys.argv[1:]
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    todo = wendigo()
    for p in todo:
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons))
    if a[1].endswith(".glb"):
        Q.export(a[1])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[1])
