"""The two Wendigos of the kingdom of the clouds in their human form (Berón, 2026-12-27). There is no sheet: the design is
ours, provisional; docs/design/jefes-finales.md «En el reino de las nubes» says what each thing is and where it is from.

    python3 tools/blender/lamina_nubes.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/nubeshombre.glb      # (or nubesmujer)

A man and a woman of the high plateau, in wool shorts and a short top; the rest is armour (Berón 2026-12-27: «deberían
llevar hombreras o capas, cinturones, huesos; las alas deben ser puros huesos, pues su referencia es el Wendigo de hielo»).
He wears the bearded vulture's wings, only their bones, its skulls for pauldrons, a torn mantle of wool and a helmet made
of a chiru's skull with its long ringed horns; she, the crane's bare wings, plates of bone laid like feathers and a crown.
Both, a breastplate of ribs, a belt with a skull, plates over the hips and the knees, a broken shackle with its chain, a
bird's legs for greaves and a tail of bone; and a cloud on each shoulder.
Blender space: x their left, -y front, z up; arms down.
"""
import math
import os
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import esculpir as E
import lamina_wendigo as W
import lamina_wendigo_ella as A
import nubes_piezas as N
import personas_lamina as L
import ropa_lamina as R
from nubes_piezas import MARFIL, PLATA, SX, tau
from pelo_lamina import hair
from ropa_lamina import ss

LADO = A.LADO


# ── Their faces and their skin ───────────────────────────────────────────────────────────────────

def pintar(x, y, z, over, L_):
    """The flush the sun and the cold of the heights leave on the cheeks, and a few lines of pale paint, ours: a curl of
    cloud on each upper arm and thigh."""
    ax = np.abs(x)
    cara = (y < -.05) & (ax < .085) & (z > 1.53) & (z < 1.75)
    over(np.exp(-((ax - .046) / .017) ** 2 - ((z - 1.607) / .015) ** 2) * cara, 0xa8402c, .27)
    t = np.linspace(0, 1, 9)

    def rizo(u, v, a, s=1):
        q, g = a * (1 - .8 * t), s * t * tau * 1.2 + .6
        return list(zip(u + q * np.cos(g), v + q * np.sin(g)))
    cx, cy = R.arm_centre(z)
    th = np.arctan2(y - cy, ax - cx) * .042
    brazo = (ax > .145) & (z > 1.10) & (z < 1.44) & (np.hypot(ax - cx, y - cy) < .08)
    m = A.trazos(x, brazo, th, z, [(rizo(-.022, 1.345, .026), .0032), ([(-.040, 1.300), (-.018, 1.292), (.012, 1.302)], .0028), ([(-.036, 1.284), (-.016, 1.277), (.006, 1.284)], .0022)])
    pierna = (ax > .012) & (z > .48) & (z < .80) & (y < .0)
    m = np.maximum(m, A.trazos(x, pierna, ax - .104, z, [(rizo(.008, .650, .032, -1), .0036), ([(-.030, .600), (.004, .590), (.036, .602)], .0030), ([(-.022, .578), (.006, .570), (.028, .578)], .0024)]))
    over(m, 0xe8f6f4, .74)


# The eyes of the plateau's people: the fold of the upper lid over the inner corner, a lower bridge, broad high cheekbones.
L.CARAS["nubes-el"] = dict(
    L.CARAS["wendigo"], skin=0xa36a48, eyes=0x2c1a10, irisDeg=29, pupilDeg=11, eyeWhite=(.78, .75, .71), muscle=.004, robust=-.012, waistIn=.09, neckSlim=.12, raiz=lambda X, Y, Z: np.zeros(X.shape), rootColor=0x0b0908,
    lipColor=0x8a4a3e, lipAlpha=.62, lipUp=.0086, lipLo=.0118, mouthLine=.45, lowerFace=.0125, browColor=0x120d0a, browThick=.0050, browArch=.45, browSlope=.0035, creaseA=.25, blush=.34, blushColor=0xb0523a,
    face=L.CARAS["wendigo"]["face"][3:] + [("move", "cheek", (.020, .034, .016), (.0050, -.0030, .0020), (.010, 0, .002)), ("scale", "jaw", (.05, .08, .05), (.90, 1, 1), (-.062, 0, 0)),
                                           ("move", "bridge", (.012, .020, .014), (0, .0036, 0)), ("move", "eye", (.010, .02, .0050), (0, -.0010, -.0022), (0, -.006, .0085)), ("move", "eye", (.007, .02, .0055), (0, -.0008, -.0020), (-.014, -.004, .004))])
L.RETOQUES["nubes-el"] = dict(
    L.RETOQUES["wendigo"], ojos=1.04, contorno=((1.520, 1), (1.538, .99), (1.553, .91), (1.566, .93), (1.580, .97), (1.600, 1.00), (1.620, 1)),
    nariz=((1.594, 1), (1.602, 1.10), (1.609, 1.16), (1.616, 1.06), (1.624, .94), (1.636, .92), (1.648, .96), (1.660, 1)),
    empujes=[((.066, -.050, 1.622), (.026, .050, .018), (.0052, -.0022, 0)), ((0, -.158, 1.614), (.018, .030, .012), (0, .0026, 0))])
L.CARAS["nubes-ella"] = dict(
    L.CARAS["wendigo-ella"], skin=0xb47c58, eyes=0x2e1b10, irisDeg=29, pupilDeg=11, eyeWhite=(.80, .77, .74), waistIn=.08, robust=-.006, lipColor=0xa3473c, lipAlpha=.66, browColor=0x140e0b, browThick=.0034, browArch=.75, browY=.0178, browSlope=.0010, browInner=.0008, lashW=.0030,
    eyeShadow=.12, shadowColor=0x3a2018, blush=.24, blushColor=0xbc5a42, creaseA=.25, shadows=[("nose_tip", .0120, .012, .0045, .016, .20), ("mouth", 0, -.0200, .015, .0040, .26)],
    face=L.CARAS["wendigo-ella"]["face"][:-3] + [("move", "cheek", (.020, .034, .015), (.0040, -.0030, .0010), (.010, 0, .002)), ("move", "bridge", (.012, .020, .014), (0, .0026, 0)),
                                                 ("move", "eye", (.010, .02, .0045), (0, -.0006, -.0006), (0, -.006, .0085)), ("move", "eye", (.007, .02, .0055), (0, -.0008, -.0014), (-.014, -.004, .004))])
for _i in ("nubes-el", "nubes-ella"):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=pintar)     # (paint_skin asks each sheet's module for its marks)


class Piezas:
    """The small pieces, sculpted once and copied."""

    def __init__(self):
        self.turquesa, self.coral, self.ambar = (N.cuenta(t) for t in (N.TURQUESA, N.CORAL, N.AMBAR))
        self.hueso, self.plata = N.cuenta(MARFIL), N.cuenta(PLATA)
        self.nubes = [N.nube(k, 420, .036) for k in range(3)]
        self.garra = W.talla(W.garra(1, .15), .03, 190, MARFIL, f=8, radio=.1)
        self.una = W.talla(W.garra(1, .15), .03, 190, N.ASTA, f=8, radio=.1)
        self.flor, self.azul = N.leontopodio(), N.amapola()
        self.cuchillas = [N.cuchilla(k, 160) for k in range(2)]
        self.placas = [W.talla(W.placa(k), .020, 250, PLACA, (0, 0, 1), 30, k, .5, .07) for k in range(3)]
        self.ave, self.ciervo, self.grillete = N.craneo_ave(1000), N.craneo_ciervo(1100), N.grillete(360)


# ── Cloth: the skin itself, a little further out ────────────────────────────────────────────────────

def prenda(nombre, body, Q, queda, fuera, color, z0, z1):
    """A garment cut from the body: the vertices `queda` keeps, `fuera` (of the points) metres off the skin, its edges at
    z0 and z1, with the body's own weights."""
    o = body.copy()
    o.data = body.data.copy()
    bpy.context.scene.collection.objects.link(o)
    o.name = nombre
    c = R.coords(o)
    L.quitar(o, ~queda(c, Q.vgroup_weights(o)))
    R.apply_mod(o, "SMOOTH", factor=.5, iterations=8)
    c, n = R.coords(o), R.normals(o)
    p = R.noise3(c, 38, 4) * .0011
    R.put(o, c + n * (np.asarray(fuera(c)) + p)[:, None])
    R.slice_at(o, (0, 0, z0), (0, 0, -1), True)
    R.slice_at(o, (0, 0, z1), (0, 0, 1), True)
    R.apply_mod(o, "DECIMATE", ratio=.30)
    R.thick(o, .0035)
    c = R.coords(o)
    R.shade(o, color(c) * (.86 + .16 * np.clip(R.noise3(c, 120, 6), -1, 1))[:, None])
    o.data.materials.clear()
    o.data.materials.append(E.material("lana", .95, 0, .1))
    return o


def ropa(body, Q, mujer):
    """The shorts and the short top, of dark wool (slate hers, yak brown his), so that the bone over it is seen: all the
    cloth they wear."""
    brazo = lambda w: sum(w[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right"))
    lana = lambda c: np.tile(E.rgb(0x333d49 if mujer else 0x3a3029), (len(c), 1))
    corto = prenda("corto", body, Q, lambda c, w: (c[:, 2] > .73) & (c[:, 2] < 1.03) & (brazo(w) < .3), lambda c: .0055 + .010 * ss(.86, .76, c[:, 2]), lana, .755, 1.005)
    top = prenda("pupera", body, Q, lambda c, w: (c[:, 2] > 1.17) & (c[:, 2] < 1.43) & (brazo(w) < .45), lambda c: .0050 + 0 * c[:, 0], lana, 1.208, TOP[mujer])
    return [corto, top]


TOP = {True: 1.386, False: 1.400}                                      # how high the top comes


def ribetes(P, tela, r, mujer):
    """The woven stripes along the edges of the cloth: slate, red and turquoise."""
    corto, top = (R.bvh_of([o])[0] for o in tela)

    def aro(bv, c, z, ancho, h, w):
        V = []
        for t in np.linspace(0, tau, 73):
            d = Vector((math.cos(t), math.sin(t), 0))
            q = bv.ray_cast(Vector((*c, z)) + d * .32, -d, .32)        # (from outside: the cloth has two sides)
            V.append((np.array(q[0]) if q[0] is not None else None, np.array(d)))
        # (where the arm's hole leaves no cloth, no stripe)
        tramo = []
        for p, d in V + [(None, None)]:
            if p is not None and (not tramo or np.linalg.norm(p - tramo[-1][0]) < .05):
                tramo.append((p, d))
                continue
            if len(tramo) > 2:
                q = A.cinta([a + b * .0016 for a, b in tramo], [b for _, b in tramo], ancho, (h, h), r, .0012)
                P.pon(q, P.piel(np.array(q[0]), 12) if w is None else w)
            tramo = [(p, d)] if p is not None else []
    for z, a, h in ((1.214, .012, 0x16807e), (1.228, .008, 0xa82a22), (1.239, .006, 0x33404c), (TOP[mujer] - .006, .012, 0x33404c)):
        aro(top, (0, A.CY if mujer else -.01), z, a, h, None)
    for s in SX:
        for z, a, h in ((.761, .012, 0x16807e), (.775, .008, 0xa82a22), (.786, .006, 0x33404c)):
            aro(corto, (s * .092, .0), z, a, h, P.fijo(**{f"Thigh{LADO[s]}": 1}))


# ── Hair ─────────────────────────────────────────────────────────────────────────────────────────

def cae(P, V):
    """How what hangs from the head is held: by the head above, by the trunk below."""
    z = np.asarray(V)[:, 2]
    k, b = ss(1.56, 1.42, z)[:, None], ss(1.26, 1.05, z)[:, None]
    return P.fijo(Head=1) * (1 - k) + k * (P.fijo(Neck=.25, Chest=.75) * (1 - b) + P.fijo(Back=.7, Chest=.3) * b)


def trenza(C, r0, r, hilo=(), lados=7):
    """A braid along C: three strands that cross, thinner to its end; `hilo`, stretches (from, to) wound in red thread."""
    l = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
    m = max(int(l / (r0 * (.75 if lados > 5 else 1.35))), 8)
    C, s = E.curva(C, m)
    T, X, M = E.marcos(C, (0, -1, .2))
    a, b, g = E.rgb(0x0b0908), E.rgb(0x3a2c24), [E.rgb(q) for q in N.GRANA]
    V, K = [], []
    for i in range(m):
        q = r0 * (1 - .55 * s[i] ** 1.5) * (.25 if i == m - 1 else 1)
        atado = any(u <= s[i] <= v for u, v in hilo)
        for j in range(lados):
            t = tau * j / lados
            f = 1.0 if atado else .86 + .30 * abs(math.sin(i * (.80 if lados > 5 else 1.35) + (t if t < math.pi else tau - t)))
            V.append(C[i] + (X[i] * math.cos(t) * 1.18 + M[i] * math.sin(t) * .82) * q * f)
            K.append(g[i % 2] if atado else a + (b - a) * max(0, (f - .86) / .30) ** 2)
    return V, [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for i in range(m - 1) for j in range(lados)], K


def peinado(P, J, r, mujer):
    """Parted in the middle and combed into braids: his, eight thick ones with red thread; hers, very many thin ones to the
    waist, as in the north-east of the plateau, with stones threaded on them."""
    S = R.Skull()
    S.close, S.slack = .1, .004
    K = []
    for i in range(130):                                               # the hair combed down from the parting to where the braids begin
        s = SX[i % 2]
        th = r.uniform(14, 178)
        q, n = S.path([(s * (2 + th * .10), r.uniform(60, 88), .003), (s * th * .75, 48, .009), (s * th, 18, .010), (s * (th + 3), -4 if th > 70 else 12, .008)], 12, .003, 1, r.uniform(0, 6))
        K.append((q, n, r.uniform(.010, .017), .0040))
    base = R.scalp(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (42, 40, 32, 10, -10, -18, -50)), R.material("pelo-raiz", 0x0b0908, .9), .004)
    if mujer:
        haces = [(s * th, .0052, r.uniform(.99, 1.12), th) for s in SX for th in np.linspace(66, 176, 21)]
    else:
        haces = [(s * th, .0125, z, th) for s in SX for th, z in ((68, 1.16), (118, 1.20), (142, 1.16), (166, 1.13))]
    for a, g, z1, th in haces:
        t = math.radians(a + r.normal(0, 2))
        d = np.array((math.sin(t), -math.cos(t), 0))
        o = np.array(S.at(a, 4, .006)[0])
        c = np.array((0, -.020, 0))
        delante = th < 80
        hombro = .150 if delante else (.135 if mujer else .140)
        d2 = np.array((math.sin(t) * (.55 if delante else .85), -.92 if delante else abs(math.cos(t)) * .75 + .35, 0))
        d2 /= np.linalg.norm(d2)
        C = [o, c + d * .108 + (0, 0, 1.56), c + d2 * hombro * .92 + (0, 0, 1.44), c + d2 * hombro * 1.08 + (0, 0, 1.36), c + d2 * (hombro + .010) + (0, 0, (1.36 + z1) / 2), c + d2 * hombro + (0, 0, z1)]
        q = trenza(C, g, r, ((.86, .97),) if mujer else ((.10, .16), (.80, .96)), 5 if mujer else 7)
        P.pon(q, cae(P, q[0]))
        fin = E.curva(C, 40)[0]
        for k in ((14, 24, 33) if mujer else (26,)):                   # stones on it
            if mujer and r.random() < .45:
                continue
            b = (J.turquesa, J.coral, J.ambar)[int(r.integers(3))]
            q = W.llevar(b, fin[k], None, g * (2.5 if mujer else 3.0))
            P.pon(q, cae(P, q[0]))
        for k in range(3 if mujer else 7):                             # its tassel
            e = fin[-1] + (r.normal(0, .010), r.normal(0, .010), -r.uniform(.04, .08))
            q = W.tira([fin[-1], (fin[-1] + e) / 2, e], g * .9, d2, N.GRANA, r, 5, 2)
            P.pon(q, cae(P, q[0]))
    pelo = [base, hair("pelo", K, 0x171210, .55, 5, 3.6, 4.0)]
    for o in pelo:
        g = o.vertex_groups.new(name="Head")
        g.add(list(range(len(o.data.vertices))), 1, "REPLACE")
    return pelo


# ── The head ─────────────────────────────────────────────────────────────────────────────────────

def casco(P, J, r):
    """His helmet: a chiru's skull pushed up over the brow, its nose to between the eyebrows, its long horns; a plate of bone
    over each temple cut as a curl of cloud, and red thread wound round it all with its tassel at his left."""
    w = P.fijo(Head=1)
    n = (0, -1, .6)
    lomo = [(0, -.060, 1.812), (0, -.110, 1.808), (0, -.152, 1.782), (0, -.186, 1.744), (0, -.200, 1.704), (0, -.196, 1.684)]
    cr = E.une(.010, E.barrido(lomo, [.050, .058, .050, .032, .026, .016], [.022, .024, .024, .022, .021, .012], n), E.espejo(E.barrido([(.034, -.140, 1.786), (.056, -.118, 1.784), (.064, -.082, 1.776)], [.013, .015, .010])),
               E.espejo(E.barrido([(.026, -.172, 1.742), (.050, -.132, 1.742), (.070, -.080, 1.738)], [.007, .009, .007])))
    hueco = [E.espejo(E.elipsoide((.047, -.146, 1.766), (.014, .020, .013))), E.espejo(E.elipsoide((.011, -.214, 1.706), (.0060, .016, .012)))]
    P.pon(W.talla(E.rugosa(E.resta(.003, cr, *hueco), .0008, 170, 2, (0, -.5, 1)), .0017, 4200, MARFIL, (0, -.5, 1), 120, 2, .30, .008), w)
    c = N.cuerno((.034, -.098, 1.812), (.30, .10, 1), .44, .0135, .0021, 2200)
    for s in SX:
        P.pon(W.llevar(c, lado=s), w)
        P.pon(W.llevar(J.turquesa, (s * .047, -.150, 1.766), None, .019), w)               # a turquoise in each socket
        P.pon(W.llevar(N.nube(3, 900), (s * .094, -.050, 1.722), E.eje((0, .1, 1), (s * .45, -.9, 0)) @ np.diag((1, 1, 1)), .105), w)
    P.pon(W.llevar(J.coral, (0, -.176, 1.782), None, .026), w)
    S = R.Skull()
    for k in range(6):                                                 # the thread, wound
        t = np.linspace(-172, 172, 60)
        C = np.array([S.at(a, 27 + 2.6 * k - 10 * (1 - math.cos(math.radians(a))) / 2 + 2 * math.sin(math.radians(a * 2 + k * 40)), .016 + .002 * (k % 2))[0] for a in t])
        q = W.talla(E.barrido(C, .0052, n=110), .0032, 620, (N.GRANA[0], N.GRANA[1], 0xd8604c), radio=.006)
        P.pon(q, w)
    o = np.array(S.at(96, 24, .022)[0])
    for k in range(22):
        e = o + (r.uniform(-.004, .026), r.normal(0, .018), -r.uniform(.15, .24))
        q = W.tira([o + r.normal(0, .006, 3), (o + e) / 2 + (.016, 0, 0), e], .0060, (1, 0, 0), N.GRANA, r, 8, 3)
        P.pon(q, cae(P, q[0]))
    P.pon(W.llevar(J.plata, o + (.004, 0, 0), None, .034), w)
    P.pon(W.llevar(J.ambar, o + (.012, 0, -.026), None, .026), w)


def corona(P, J, r):
    """Her crown: a musk deer's small skull over the brow with its two long tusks, set in a band of bone and stones, and the
    bones of a crane's two wings swept back from the temples; clouds behind them and the flowers of the heights."""
    w = P.fijo(Head=1)
    S = R.Skull()
    en = lambda a, e, f=.012: np.array(S.at(a, e, f)[0])
    alto = lambda a: 34 - 12 * (a / 100) ** 2
    P.pon(W.talla(E.rugosa(E.barrido([en(a, alto(a)) for a in np.linspace(-104, 104, 21)], [.005, .010, .011, .012, .011, .010, .005], .0045, (0, -.4, 1), 120), .0006, 200), .0019, 1900, MARFIL, (1, 0, 0), 130, 2, .3, .008), w)
    f = en(0, 36, .016)
    n = (0, -1, .5)
    cr = E.une(.007, E.barrido([f + (0, .040, .046), f + (0, .014, .046), f + (0, -.008, .026), f + (0, -.022, .000), f + (0, -.026, -.026)], [.026, .034, .031, .019, .011], [.014, .018, .017, .014, .009], n),
               E.espejo(E.barrido([f + (.024, .002, .036), f + (.038, .018, .036), f + (.040, .040, .032)], [.008, .009, .006])))
    hueco = [E.espejo(E.elipsoide(f + (.029, -.002, .024), (.0095, .013, .0095))), E.espejo(E.elipsoide(f + (.0068, -.034, -.010), (.0040, .010, .008)))]
    P.pon(W.talla(E.rugosa(E.resta(.002, cr, *hueco), .0006, 190, 2, (0, -.5, 1)), .0014, 3000, MARFIL, (0, -.5, 1), 140, 2, .30, .007), w)
    P.pon(W.llevar(J.coral, f + (0, -.006, .042), None, .020), w)
    for s in SX:
        P.pon(W.llevar(J.turquesa, f + (s * .028, -.004, .024), None, .014), w)
        P.pon(W.talla(E.barrido([f + (s * .012, -.024, -.018), f + (s * .019, -.027, -.040), f + (s * .021, -.021, -.066)], [.0042, .0036, .0007]), .0011, 240, MARFIL, radio=.005), w)      # (the males' tusks, that stand in for antlers)
        for a, b, e in ((26, J.ambar, .013), (36, J.turquesa, .013), (46, J.coral, .012), (56, J.turquesa, .012)):
            P.pon(W.llevar(b, en(s * a, alto(a), .018), None, e), w)
        # the wing: its bone back and up from the temple, three rows of feathers
        o = en(s * 74, 24, .012)
        mun, fin = o + (s * .040, .050, .075), o + (s * .058, .150, .150)
        P.pon(W.talla(E.une(.003, E.barrido([o + (0, -.012, -.010), o + (s * .026, .014, .034), mun], [.0085, .0070, .0070]), E.barrido([mun, (mun + fin) / 2 + (0, -.006, .012), fin], [.0065, .0045, .0010])), .0018, 700, MARFIL, radio=.008), w)
        for capa, (n_, l0, an) in enumerate(((9, 1.0, .0215), (7, .50, .0190))):      # (bare bone, as the wings on her back)
            for k in range(n_):
                u = k / (n_ - 1)
                b = o + (mun - o) * (u * 2) if u < .5 else mun + (fin - mun) * (u * 2 - 1)
                d = np.array((s * (.42 - .12 * u), 1.0, -.10 + .98 * u))
                l = (.150 + .120 * math.sin(math.pi * min(1, .15 + u * .75))) * l0
                P.pon(N.clavar(J.cuchillas[k % 2], b, d, l, an, (s, -.25, .1)), w)
        P.pon(W.llevar(J.nubes[1], o + (s * .010, .004, -.012), A.hacia((0, 0, -1), (s, -.35, 0)), .082, 1), w)
        c = en(s * 82, 6, .012)
        P.pon(W.llevar(J.plata, c, None, .019), w)
        P.pon(N.ensarta([c, c + (s * .010, -.004, -.05), c + (s * .008, -.008, -.125)], (J.turquesa, J.hueso, J.coral, J.hueso), .0115), w)
        for k, (dy, dz, e) in enumerate(((0, 0, .054), (.020, -.036, .042), (.034, .012, .038))):      # blue poppies at her left, edelweiss at her right
            P.pon(W.llevar(J.azul if s > 0 else J.flor, en(s * 108, 14, .026) + (0, dy, dz), A.hacia((0, 0, -1), (s, .25, 0)), e), w)


# ── The trunk ────────────────────────────────────────────────────────────────────────────────────

def hombros(P, J, bvs, r, mujer):                                        # bvs: the body's and the top's (the top ends below the collarbones)
    """The pauldrons: plates of bone rimmed in silver one over the other, bone points up and out of them, a short fringe of
    feathers under them and a cloud behind; his, with the bearded vulture's skull on each; a chain from one to the other."""
    ton = N.NIEVE if mujer else N.PIZARRA
    c0, m = (np.array((.166, .000, 1.398)), .86) if mujer else (np.array((.182, .002, 1.400)), 1.0)
    if mujer:                                                          # laid like a wing's coverts, long and pointed
        lista = (((.35, 0, 1), .16, .15, 0, .030), ((1, -.20, .50), .13, .15, .10, .045), ((1, .30, .45), .13, .15, -.10, .045), ((.75, -.95, .40), .11, .14, .25, .045), ((.70, .95, .40), .11, .14, -.25, .045), ((1, -.10, -.22), .12, .13, .05, .045), ((.9, .60, -.20), .10, .12, -.2, .040))
    else:
        lista = (((.35, 0, 1), .21, .17, 0, .01), ((1, -.15, .45), .20, .14, .12, .025), ((1, .10, -.10), .19, .13, -.08, .035), ((.45, -1, .45), .15, .14, .5, .035), ((.40, 1, .45), .16, .15, -.5, .035), ((.9, -.60, -.38), .13, .12, .3, .04), ((.9, .60, -.38), .13, .12, -.3, .04))
    L_ = []
    for k, (d, an, al, gi, pu) in enumerate(lista):
        d = np.asarray(d, float) / np.linalg.norm(d)
        rr = np.array((.104 + .007 * (k % 3 + (d[2] < 0)), .108, .094 + .003 * k)) * m
        L_.append((c0 + d / np.sqrt(((d / rr) ** 2).sum()), d, float(rr[:2].mean()), an * m, al * m, dict(gira=gi, punta=pu, alto_r=.92)))
    for s in SX:
        w = P.fijo(**{f"Scapula{LADO[s]}": .6, f"Shoulder{LADO[s]}": .4})
        placas(P, w, L_, s)
        for k, (t, z, l, sale) in enumerate(((-1.15, .030, .15, .30), (-.42, .040, .19, .42), (.30, .040, .20, .42), (1.05, .030, .17, .32), (-.75, .078, .13, .60), (.0, .088, .15, .75), (.75, .078, .13, .60))):
            f = np.array((math.cos(t), math.sin(t), 0))                # broken blades of bone over the plates, two rows, open at their points
            o = c0 + (f * (.118 if z < .06 else .080) + (0, 0, z)) * m
            P.pon(W.llevar(J.placas[k % 3], o + (f * sale - (0, 0, 1)) * l * m * .42, np.stack([np.cross(f, G := (np.array((0, 0, 1.0)) - f * sale) / math.hypot(1, sale)), np.cross(G, np.cross(f, G)), G], 1) @ np.diag((.80, .60, 1)), l * m, s), w)
        for t, l, z in ((-.9, .085, .9), (-.2, .125, 1.5), (.55, .105, 1.1), (1.3, .080, .8)):        # the points
            d = np.array((math.cos(t) * .8, math.sin(t) * .8, z))
            o = c0 + np.array((math.cos(t) * .055, math.sin(t) * .060, .080)) * m
            P.pon(W.llevar(J.garra, o, A.hacia(d, (-math.cos(t), -math.sin(t), .3)), l * m * (1 if mujer else 1.15), s), w)
        for k in range(15):                                            # feathers under the plates
            a = -1.9 + 3.8 * (k + r.random() * .5) / 15
            o = c0 + np.array((math.cos(a) * .104, math.sin(a) * .100, -.045)) * m
            d = np.array((math.cos(a) * .22, math.sin(a) * .22, -.95))
            l = r.uniform(.10, .15)
            P.pon(W.llevar(N.pluma([o, o + d * l * .5, o + d * l], (math.cos(a), math.sin(a), .2), .0165, ton if mujer or k % 3 else N.OXIDO, r, 6, punta=N.TINTA if mujer and k % 2 else None), lado=s), w)
        P.pon(W.llevar(J.nubes[0], c0 + (-.040, .078 * m, .070 * m), A.hacia((0, 0, -1), (.3, 1, .4)), .125 * m, s), w)
        if not mujer:
            d = np.array((.80, -.62, -.12))
            y = -d / np.linalg.norm(d)
            z = np.array((0, 0, 1.0)) - y * y[2]
            z /= np.linalg.norm(z)
            P.pon(W.llevar(J.ave, c0 + np.array((.092, -.055, .052)), np.stack([np.cross(y, z), y, z], 1), .125, s), w)
            for q in SX:
                P.pon(W.llevar(J.turquesa, c0 + np.array((.092, -.055, .052)) + (np.cross(y, z) * .165 * q + y * .02 + z * .04) * .125, None, .016, s), w)
        else:
            P.pon(W.llevar(J.turquesa, L_[1][0] + L_[1][1] * .006, None, .024, s), w)
            P.pon(W.llevar(J.coral, L_[3][0] + L_[3][1] * .006, None, .018, s), w)
    # the chains that hold them: over the breast from one to the other, and behind the neck
    c = P.fijo(Chest=1)

    def en(x, z, lado, f):                                             # straight in at that height: the nearest point would slide down to the breast
        q = [t[0] for t in (b.ray_cast(Vector((x, lado * .4, z)), Vector((0, -lado, 0)), .45) for b in bvs) if t[0] is not None]
        return np.array((x, max(lado * t[1] for t in q) * lado + lado * f, z))
    x0 = .184 if mujer else .172                                       # (under the plates' inner edge)
    for x, z, cae, e in ((x0, 1.425, .085, .0230), (x0 - .006, 1.440, .055, .0190)):
        P.pon(E.cadena([en(x * u, z - cae * (1 - u * u), -1, .012) for u in np.linspace(-1, 1, 15)], e, e * .15, HIERRO), c)
    P.pon(E.cadena([en((x0 - .02) * u, 1.436 - .03 * (1 - u * u), 1, .010) for u in np.linspace(-1, 1, 11)], .0165, .0025, HIERRO), c)


PLACA = (0x1f1a14, 0x94866c, 0xe6dac0)                                  # the plates: older bone than the rest, its cuts dark
HIERRO = (0x101316, 0x565f68, 0xb4bec6)                                # their rims, the chains and the shackle: worn silver


def placas(P, w, lista, lado=1, h=.0024):
    """Plates of bone with their silver rims (the arguments of `escama`)."""
    for k, a in enumerate(lista):
        cu, ca = W.escama(*a[:5], **a[5])
        P.pon(W.llevar(W.talla(E.rugosa(cu, .0006, 150, k), h, 240, PLACA, (0, 0, 1), 110, k, .55, .010), lado=lado), w)
        P.pon(W.llevar(W.talla(ca, h * .85, 230, HIERRO, (1, 0, 0), 160, k, .30, .006), lado=lado), w)


def pechera(P, J, bv, r, mujer):
    """A breastplate of ribs over the top: a breastbone, and at each side of it bones that bow round to the flank."""
    c = P.fijo(Chest=1)

    def en(x, z, f=.012):
        d = np.array((math.sin(x / .115), -math.cos(x / .115), 0))
        q = bv.ray_cast(Vector(d * .40 + (0, 0, z)), Vector(-d), .45)[0]
        return A.pega(bv, d * .20 + (0, 0, z), f)[0] if q is None else np.array(q) + d * f
    P.pon(W.talla(E.rugosa(E.barrido([en(0, z) for z in (1.352, 1.310, 1.270, 1.226)], [.008, .013, .011, .004], [.005, .006, .006, .003], (0, -1, 0)), .0006, 180), .0020, 420, MARFIL, radio=.008), c)
    for k, (z, l) in enumerate(((1.336, .118), (1.304, .122), (1.272, .118), (1.243, .100))):
        V = [en(x, z + .016 * (x / l) - .020 * (x / l) ** 3) for x in np.linspace(.010, l, 7)]
        q = W.talla(E.rugosa(E.barrido(V, [.0062, .0072, .0074, .0066, .0022], [.0045, .0050, .0050, .0045, .0020], (0, -1, 0)), .0006, 170, k), .0020, 380, MARFIL, (1, 0, 0), 120, k, .35, .008)
        for s in SX:
            P.pon(W.llevar(q, lado=s), c)


def manto(P, bv, r):
    """His mantle: torn strips of slate and undyed wool and rusty feathers, over his shoulders and his back to above the
    tail. The bones of the wings come out through it."""
    for capa, (z0, largo_, n, f) in enumerate(((1.390, .33, 19, .016), (1.440, .25, 19, .026), (1.470, .16, 17, .035))):
        for k in range(n):
            x = (-1 + 2 * (k + r.random() * .5) / (n - 1)) * (.178 - .018 * capa)
            p, d = A.pega(bv, (x, .30, z0 + r.normal(0, .005) - .02 * abs(x) / .15), f)
            l = largo_ * r.uniform(.80, 1.12)
            sigue = [A.pega(bv, (x * (1 + .10 * u), .30, z0 - l * u), f + .010 + .020 * u)[0] for u in (.35, .7, 1)]
            tono = ((0x1e242c, 0x46535f), (0x2a313a, 0x5b6976), (0x8f8671, 0xd8cfba))[int(r.integers(3)) if capa else int(r.integers(2))]
            if k % 4 == 1:
                q = N.pluma([p, *sigue], d, .020, N.OXIDO, r, 8)
            else:
                q = W.tira([p, *sigue], .030 * r.uniform(.8, 1.15), d, tono, r, 9, 5, .5)
            P.pon(q, P.fijo(Chest=1))


def collares(P, J, bv, r, mujer):
    """Strings of turquoise, coral, amber and bone over the chest, and a pendant: a claw of the snow leopard carved in bone."""
    sobre = lambda x, z, f=.010: A.pega(bv, (x, -.24, z), f)[0]
    c = P.fijo(Chest=1)
    g = lambda ancho, alto, bajo, n=9: [sobre(ancho * math.sin(a), bajo + (alto - bajo) * (abs(math.sin(a)) ** 1.6), .014) for a in np.linspace(-math.pi / 2, math.pi / 2, n)]
    P.pon(N.ensarta(g(.078, 1.470, 1.425), (J.coral, J.coral, J.turquesa), .0135), c)
    P.pon(N.ensarta(g(.100, 1.455, 1.375), (J.ambar, J.hueso, J.turquesa, J.hueso), lambda u: .014 + .013 * math.sin(math.pi * u)), c)
    if not mujer:
        P.pon(N.ensarta(g(.112, 1.440, 1.318), (J.hueso, J.hueso, J.coral), lambda u: .012 + .006 * math.sin(math.pi * u)), c)
    p = sobre(0, 1.355 if mujer else 1.296, .018)
    P.pon(W.llevar(J.plata, p + (0, 0, .012), None, .024), c)
    P.pon(W.llevar(J.garra, p, A.hacia((0, -.05, -1), (1, 0, 0)), .058), c)
    for s in SX:
        P.pon(W.llevar(J.garra, p + (s * .014, 0, .006), A.hacia((s * .35, -.05, -1), (s, 0, 0)), .040), c)


def alas(P, J, bv, r, mujer):
    """The wings, bare bone (Berón 2026-12-27: «las alas deben ser puros huesos»), strapped to the shoulder blades: the arm's
    bones, the hand's, and where a bird has its quills long blades of bone, a joint in each. His, broad, down to the
    knees; hers, slimmer, half raised."""
    for s in SX:
        w = P.fijo(Chest=1)
        o = A.pega(bv, (.070, .3, 1.400), .012)[0]
        if mujer:
            codo, mun, fin = o + (.150, .075, -.060), o + (.225, .085, .165), o + (.300, .120, .030)
        else:
            codo, mun, fin = o + (.155, .090, -.110), o + (.185, .085, .135), o + (.265, .135, -.060)
        lado = np.cross(mun - codo, (0, 1, 0))
        lado = lado / np.linalg.norm(lado) * .011
        hueso = E.une(.005, E.barrido([o, (o + codo) / 2 + (0, .012, 0), codo], [.019, .012, .016]), E.elipsoide(codo, .021),
                      E.barrido([codo + lado, (codo + mun) / 2 + lado * 1.5, mun + lado * .6], [.012, .0080, .011]), E.barrido([codo - lado, (codo + mun) / 2 - lado * 1.3, mun - lado * .6], [.010, .0065, .010]),
                      E.elipsoide(mun, .019), E.barrido([mun, (mun + fin) / 2 + (.02, 0, .02), fin], [.014, .010, .004]), E.barrido([mun, mun + (.022, -.028, .040), mun + (.012, -.062, .062)], [.010, .008, .0012]))
        P.pon(W.llevar(W.talla(E.rugosa(hueso, .0010, 110, 4), .0036, 1900, MARFIL, (0, 0, 1), 70, 3, .35, .014), lado=s), w)
        # the blades: from the elbow's side of the forearm in to the back, from the hand out; and a row of short ones over their heads
        for capa, (n, l0, an, dy) in enumerate(((15, 1.0, .043, .010), (11, .30, .040, -.008))):
            for i in range(n):
                u = i / (n - 1)
                if u < .42:
                    k = u / .42
                    b, v = codo + (mun - codo) * k, np.array((-.12 + .20 * k, .12, -1.0))
                    l = (.44 if mujer else .50) + .14 * k
                else:
                    k = (u - .42) / .58
                    b, v = mun + (fin - mun) * k, np.array(((.10 + (.78 if mujer else .42) * k), .14 + .05 * k, -1.0))
                    l = ((.62 if mujer else .80) + .10 * math.sin(math.pi * k)) * (1 - .20 * k)
                l *= l0 * r.uniform(.93, 1.05) * (.72 if capa == 0 and i in (3, 10) else 1)        # (two of them, broken)
                P.pon(W.llevar(N.clavar(J.cuchillas[i % 2], b + (0, dy, 0), v, l, an * (1.05 - .25 * u), (.35, 1, .1)), lado=s), w)
        # a chain from the elbow to the wrist, and what hangs from the thumb
        P.pon(W.llevar(E.cadena([codo + (0, -.022, 0), (codo + mun) / 2 + (.045, -.030, -.05), mun + (0, -.022, -.01)], .0165, .0024, HIERRO), lado=s), w)
        q = mun + (.016, -.050, .050)
        P.pon(W.llevar(N.ensarta([q, q + (.004, -.004, -.06), q + (.002, -.004, -.12)], (J.turquesa, J.hueso, J.coral, J.hueso), .0145), lado=s), w)
        P.pon(W.llevar(J.garra, q + (.002, -.004, -.12), None, .060, s), w)


def cola(P, J, T, bv, r, mujer):
    """The Wendigo's tail of bone: slim vertebrae from the small of the back to the shins, and at its end a bird's fan, of bone too."""
    ver = [W.talla(E.rugosa(E.vertebra(a), .012, 9, k), .030, 330, MARFIL, f=6, semilla=k, radio=.13) for k, a in enumerate((.7, .85))]
    lado = -1 if mujer else 1
    y0 = A.pega(bv, (0, .5, 1.00), 0)[0][1] + .030
    c = [(0, y0 - .02, 1.075), (0, y0, 1.01), (0, y0 + .055, .92), (lado * .010, y0 + .125, .82), (lado * .040, y0 + .185, .70), (lado * .085, y0 + .235, .58), (lado * .130, y0 + .285, .49)]
    C, _ = E.curva(c, 240)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    x, k, H = 0.0, 0, P.fijo(Hips=1)
    while x < d[-1] - .02:
        e = float(np.interp(x / d[-1], (0, .3, 1), (.050, .056, .026)))
        i = int(np.searchsorted(d, x + e * .5).clip(1, 238))
        P.pon(W.llevar(ver[k % 2], C[i], E.eje(C[i - 1] - C[i + 1], (1, 0, 0)), e * 1.08), H)
        if k % 4 == 3:
            P.pon(W.llevar((J.turquesa, J.coral)[k // 4 % 2], C[i] + (0, -.012, .010), None, .016), H)
        x += e * .98
        k += 1
    t = C[-1] - C[-12]
    t /= np.linalg.norm(t)
    a = np.array((1.0, 0, 0)) - t * t[0]
    a /= np.linalg.norm(a)
    for capa, (n, l, an) in enumerate(((9, .31, .036), (6, .15, .034))):
        for k, q in enumerate(np.linspace(-.80, .80, n)):
            v = t * math.cos(q) + a * math.sin(q)
            b = C[-1] - t * .02
            P.pon(N.clavar(J.cuchillas[k % 2], b, v + (0, 0, .06), l * (1 - .18 * abs(q)) if mujer else l * (1.10 - .45 * abs(q)), an, np.cross(a, t)), H)


def cinto(P, J, T, r, mujer):
    """A broad belt of leather bound in silver with a skull for a buckle (his, the bearded vulture's; hers, the musk deer's), plates
    of bone over the hips one beside the other, chains, and what hangs between them."""
    CY = A.CY if mujer else 0.0
    H = P.fijo(Hips=1)
    baja = lambda t: .020 * math.cos(t)
    en = lambda t, z, f=.013: T.en(t, z - baja(t), f, CY)
    V, K, n = [], [], 84
    filas = ((.950, .008), (.955, .015), (.985, .017), (1.016, .015), (1.021, .008))
    for z, f in filas:
        for i in range(n):
            V.append(en(tau * i / n, z, f)[0])
            K.append(E.rgb(0x6d777e if z in (.955, 1.016) else 0x3f2c1f) * (.8 + .3 * math.sin(i * 2.1) ** 2))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)], K), H)
    for i in range(26):
        t = -math.pi + tau * (i + .5) / 26
        if abs(t) > .32:
            P.pon(W.llevar((J.plata, J.turquesa, J.plata, J.coral)[i % 4], en(t, .990, .018)[0], None, .020 if i % 2 else .015), H)
    p, d = en(0, .985, .030)
    if mujer:
        P.pon(W.llevar(J.ciervo, p + (0, 0, .006), None, .125), H)
    else:                                                              # (seen from above: its beak hangs down over the wool)
        P.pon(W.llevar(J.ave, p + (0, 0, .010), E.eje((0, -1, .55), (1, 0, 0)), .175), H)
    for s in SX:
        P.pon(W.llevar(J.flor, en(s * .36, .990, .022)[0], A.hacia((0, 0, -1), en(s * .36, .990)[1]), .062), H)
    for fila, (z, l, f, ts) in enumerate(((.880, .20, .026, (.60, 1.02, 1.46, 1.92, 2.40)), (.915, .15, .040, (.80, 1.24, 1.70, 2.16)))):      # broken plates of bone, two rows
        for k, t in enumerate(ts):
            for s in SX:
                p, d = en(s * t, z, f)
                G = np.array((0, 0, 1.0)) - d * .16
                G /= np.linalg.norm(G)
                x = np.cross(d, G)
                x /= np.linalg.norm(x)
                P.pon(W.llevar(J.placas[(k + fila) % 3], p, np.stack([x, np.cross(G, x), G], 1) @ np.diag((.95, .55, 1)), l * r.uniform(.92, 1.08)), P.fijo(**{"Hips": .75, f"Thigh{LADO[s]}": .25}))
                if fila:
                    P.pon(W.llevar((J.turquesa, J.coral)[k % 2], en(s * t, .955, .024)[0], None, .020), H)
    for t0, t1, h in ((.15, 1.35, .070), (.25, 1.15, .110), (-.15, -1.35, .070), (-.25, -1.15, .110), (1.6, 2.8, .080), (-1.6, -2.8, .080)):       # chains that swing from it
        t = np.linspace(t0, t1, 11)
        P.pon(E.cadena([en(a, .962 - h * math.sin(math.pi * k / 10), .036 + .008 * math.sin(math.pi * k / 10))[0] for k, a in enumerate(t)], .0170, .0026, HIERRO), H)
    for t, l in ((.85, .24), (-.85, .24), (1.32, .32), (-1.32, .32), (2.28, .28), (-2.28, .28)):                  # tassels and feathers at the hips
        s = 1 if t > 0 else -1
        Hm = P.fijo(**{"Hips": .7, f"Thigh{LADO[s]}": .3})
        a, d = en(t, .955, .034)
        b = a + d * .030 + (0, 0, -l * .55)
        P.pon(N.ensarta([a, (a + b) / 2 + d * .012, b], (J.hueso, J.turquesa, J.hueso, J.coral), .013), Hm)
        P.pon(W.llevar(J.garra, b, A.hacia((0, 0, -1), d), .050), Hm)
        for k in range(4):
            e = b + d * .010 + (r.normal(0, .018), r.normal(0, .018), -l * r.uniform(.40, .55))
            P.pon(N.pluma([b, (b + e) / 2 + d * .008, e], d, .013, N.NIEVE if mujer else (N.OXIDO if k % 2 else N.PIZARRA), r, 7, punta=N.TINTA if mujer else None), Hm)
    s = -1 if mujer else 1
    p, d = en(s * .80, .985, .034)
    if mujer:                                                          # blue poppies at her hip; at his, the gorge's sea buckthorn
        for o, e in (((0, 0, 0), .066), ((.034 * s, .010, -.030), .050), ((-.018 * s, -.006, -.046), .044)):
            P.pon(W.llevar(J.azul, p + o, A.hacia((0, 0, -1), d), e), H)
    else:
        for a, e in ((0, .19), (.5, .15), (-.5, .16)):
            P.pon(W.llevar(N.espino(r), p, A.hacia((math.sin(a) * .5, 0, -1), d), e), H)


# ── Arms and legs ────────────────────────────────────────────────────────────────────────────────

def brazos(P, J, bv, r, mujer):
    """Bracers of wool and bone with a vane of blades down their outside; on one wrist a
    shackle with what is left of its chain; a ring of stones on the upper arm; dark claws
    on the backs of the hands."""
    c = R.coords(P.body)                                               # her arms are not where the man's are: measured, and each on its own (beside it is the hip)
    suyo = sum(P.W[f"{j}Left"] for j in ("Shoulder", "Forearm", "Hand")) > .5
    zs = np.arange(.90, 1.34, .02)
    medio = np.array([(lambda q: (q.min(0) + q.max(0)) / 2)(c[suyo & (np.abs(c[:, 2] - z) < .012)]) for z in zs])
    bv = BVHTree.FromPolygons([Vector(q) for q in c], [tuple(p.vertices) for p in P.body.data.polygons if suyo[p.vertices[0]]])
    M = A.Miembro(bv, lambda z: (np.interp(z, zs, medio[:, 0]), np.interp(z, zs, medio[:, 1])), zs)
    for s in SX:
        if s == (1 if mujer else -1):                                  # the shackle they broke
            q, g = M.eje(.900), M.radio(.900) + .010
            F = P.fijo(**{f"Forearm{LADO[s]}": 1})
            P.pon(W.llevar(J.grillete, q, E.eje(np.cross(*M.marco(.900)), (1, 0, 0)), g / .5, s), F)
            e = q + (.012, -g * 1.22, -.012)
            P.pon(W.llevar(E.cadena([e, e + (.004, -.012, -.05), e + (.0, -.006, -.125)], .0230, .0036, HIERRO), lado=s), F)
        F, B, H = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Forearm", "Shoulder", "Hand"))
        P.pon(A.venda(M, 1.095, .905, .3, 7.0, .036, (0x9a8a72, 0xe2d6bf), r, .005, s), F)
        for z in (1.092, .912):
            P.pon(A.venda(M, z, z - .004, 0, 1.05, .016, (0x3f2c1f, 0x8a6a4c), r, .009, s), F)
        L_ = []
        for t, z, an, al in ((-.55, 1.050, .046, .075), (-.45, .985, .042, .072), (-.35, .925, .036, .058)):       # three plates of bone over its front
            p, d = M.en(t, z, .010)
            L_.append((p, d, .050, an, al, dict(punta=.014, borde=.005, t=.003, alto_r=4)))
        for k, a in enumerate(L_):
            cu, ca = W.escama(*a[:5], **a[5])
            P.pon(W.llevar(W.talla(E.une(.002, cu, ca), .0026, 260, MARFIL, (0, 0, 1), 110, k, .3, .010), lado=s), F)
            P.pon(W.llevar(J.turquesa if k % 2 else J.coral, a[0] + a[1] * .004, None, .014, s), F)
        for k in range(7):                                             # a vane of bone: short at the wrist, long at the elbow, back and down
            u = k / 6
            p, d = M.en(.75, .915 + .17 * u, .008)
            v = d * .80 + np.array((0, .25, -.55 + .35 * u))
            v /= np.linalg.norm(v)
            l = .070 + .080 * u
            P.pon(W.llevar(N.clavar(J.cuchillas[k % 2], p, v, l, .024, np.cross(v, (0, 0, 1))), lado=s), F)
        a = np.linspace(0, tau, 25)
        P.pon(W.llevar(N.ensarta([M.en(q, 1.268 + .006 * math.cos(q), .006)[0] for q in a], (J.turquesa, J.hueso, J.coral, J.hueso), .0140), lado=s), B)
        P.pon(A.venda(M, 1.286, 1.284, 0, 1.05, .010, (0x3f2c1f, 0x8a6a4c), r, .004, s), B)
        o, n = A.pega(bv, (.30, medio[0][1] - .006, .870), .006)
        P.pon(W.llevar(J.plata, o + (0, 0, .018), None, .020, s), H)
        for y in (-.016, 0, .016):
            P.pon(W.llevar(J.una, o + (0, y, .012), A.hacia((.25, y * 6, -1), n), .046, s), H)


def patas(P, J, bv, r, mujer):
    """A bird's legs for greaves: a ruff of feathers under the knee, scutes one under the other down the shin, and over the
    bare foot three long toes of bone with their claws and a spur behind."""
    M = A.Miembro(bv, lambda z: (.106, .035), np.arange(.07, .52, .03))
    ton = N.NIEVE if mujer else N.OXIDO
    esc = ESCUDO_ELLA if mujer else N.ESCUDO
    for s in SX:
        S, F = P.fijo(**{f"Shin{LADO[s]}": 1}), P.fijo(**{f"Foot{LADO[s]}": 1})
        P.pon(A.venda(M, .392, .100, 0, 6.5, .056, (0x2b2620, 0x5e5444), r, .0035, s), S)
        for k in range(11):                                            # the scutes: half rings down the front, each over the next
            z = .345 - .024 * k
            g = M.radio(z)
            V = [M.en(-math.pi / 2 + a, z - .010 * math.cos(a * 1.2), .0085 - .002 * abs(a))[0] for a in np.linspace(-1.35, 1.35, 9)]
            P.pon(W.llevar(W.talla(E.barrido(V, [.006, .0135, .0155, .0135, .006], [.0030, .0050, .0060, .0050, .0030], np.array(M.en(-math.pi / 2, z)[1]), 40), .0032, 260, esc, (1, 0, 0), 90, k, .35, .010), lado=s), S)
        for capa, (z, l, f) in enumerate(((.375, .15, .006), (.395, .11, .012))):       # the ruff
            for k in range(17):
                p, d = M.en(tau * (k + .5 * capa) / 17, z, f)
                q = N.pluma([p, p + d * .024 + (0, 0, -l * .45), p + d * .020 + (0, 0, -l * r.uniform(.9, 1.1))], d, .0165, ton if capa or mujer else N.PIZARRA, r, 7)
                P.pon(W.llevar(q, lado=s), S)
        P.pon(A.venda(M, .402, .400, 0, 1.05, .014, (0x3f2c1f, 0x8a6a4c), r, .016, s), S)
        x = M.eje(.40)[0]                                              # the knee's plate, with its point up
        q, q2 = ((np.array(bv.ray_cast(Vector((x, -.3, z)), Vector((0, 1, 0)), .4)[0]) + (0, -f, 0), np.array((0, -1.0, 0))) for z, f in ((.475, .012), (.415, .024)))
        placas(P, S, [(q[0], q[1] + (0, 0, .15), .062, .092, .135, dict(punta=.030)), (q2[0], q[1], .066, .100, .085, dict(punta=.020))], s)
        P.pon(W.llevar(J.garra, q[0] + q[1] * .003 + (0, 0, .006), A.hacia(q[1] + (0, 0, .9), (0, 0, -1)), .060, s), S)
        for k, (t, e) in enumerate(((.10, .100), (.75, .080), (-1.5, .085))):      # a cloud caught on it
            p, d = M.en(t, .398, .016)
            P.pon(W.llevar(J.nubes[k], p, A.hacia((0, 0, -1), d), e, s), S)
        piso = lambda x, y: np.array((x, y, max(.012, bv.ray_cast(Vector((x, y, .11)), Vector((0, 0, -1)), .11)[0].z if bv.ray_cast(Vector((x, y, .11)), Vector((0, 0, -1)), .11)[0] else 0) + .007))
        o = piso(.106, -.028)
        for x, y in ((.076, -.150), (.106, -.172), (.140, -.142)):      # the toes
            m, e = piso(.106 + (x - .106) * .6, -.088), piso(x, y)
            P.pon(W.llevar(W.talla(E.une(.003, E.barrido([o, m, e], [.0105, .0100, .0090]), *[E.elipsoide(m + (e - m) * q, .0118) for q in (.05, .5, 1)]), .0028, 380, esc, (0, 1, 0), 90, 5, .3, .010), lado=s), F)
            P.pon(W.llevar(J.una, e, A.hacia((e - m) * (1, 1, 0) + (0, 0, -.006), (0, 0, -1)), .046, s), F)
        p, d = M.en(math.pi / 2, .095, .006)
        P.pon(W.llevar(J.una, p, A.hacia((0, 1, -.25), (0, 0, -1)), .060, s), F)


ESCUDO_ELLA = (0x14171c, 0x3d454f, 0x9aa7b3)                           # the crane's legs are dark


def persona(mujer):
    """The whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    ID = "nubes-ella" if mujer else "nubes-el"
    Q.PERSONAS[ID] = L.CARAS[ID]
    body, eyes, teeth = L.desnudo(ID)
    T, P, r, J = W.Torso(body), W.Percha(body, Q), np.random.default_rng(83 if mujer else 61), Piezas()
    P.body = body
    bv = R.bvh_of([body])[0]
    tela = ropa(body, Q, mujer)
    ribetes(P, tela, r, mujer)
    pelo = peinado(P, J, r, mujer)
    (corona if mujer else casco)(P, J, r)
    sin = os.environ.get("WENDIGO_SIN", "").split(",")                 # to look at one part sooner: the pieces to leave out
    for f, a in ((hombros, (P, J, R.bvh_of([body, tela[1]]), r, mujer)), (pechera, (P, J, R.bvh_of([body, tela[1]])[1], r, mujer)), *([] if mujer else [(manto, (P, bv, r))]), (collares, (P, J, R.bvh_of([body, tela[1]])[1], r, mujer)), (alas, (P, J, bv, r, mujer)), (cola, (P, J, T, bv, r, mujer)), (cinto, (P, J, T, r, mujer)),
                 (brazos, (P, J, bv, r, mujer)), (patas, (P, J, bv, r, mujer))):
        if f.__name__ not in sin:
            f(*a)
    traje = P.malla("traje", E.material("traje", .62, 0, .25))
    R.apply_mod(body, "DECIMATE", ratio=.25)
    L.luz_suave(body, eyes)
    E.oclusion([traje] + tela, [traje, body] + tela, .07, 20, .50)
    todo = [body] + eyes + teeth + pelo + tela + [traje]
    Q.game_rig(todo)
    return todo


if __name__ == "__main__":
    os.environ["PERSONA_SIN_MAIN"] = "1"
    a = sys.argv[1:]
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    for p in persona(a[2] == "ella"):
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons))
    if a[1].endswith(".glb"):
        Q.export(a[1])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[1])
