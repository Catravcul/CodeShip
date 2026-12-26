"""The man of the Savannah's two final bosses in his human form (Berón, 2026-12-26), from his sheet.

    python3 tools/blender/lamina_sabana_el.py <human_base_meshes_bundle.blend> salida.glb      # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/sabanahombre.glb

Horns and plate on the brow, a mantle and a train of feathers, white paint; the rest, like hers (lamina_sabana.py).
Blender space: x his left, -y front, z up; 1.78 m to the crown, arms down. (The game draws him 1.92 m tall.)
"""
import math
import sys

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import lamina_sabana as S_
import lamina_wendigo as W
import personas_lamina as L
import ropa_lamina as R
from lamina_sabana import CREMA, FILO, ORO, OSCURO, PARDO, ROJIZO, ROJO, SX, cara_a, colgante, pano, pluma, rasta, venda
from ropa_lamina import ss

CUERNO = (0x24130a, 0x8a6238, 0xe0bb84)
P_CREMA, P_ROJA, P_AZUL, P_PARDA, P_NEGRA = (0x5e4a36, 0xb8a27e), (0x2c0e08, 0x7a3222), (0x0e1018, 0x282d3f), (0x20140d, 0x553a28), (0x0b090a, 0x241f1e)


# ── Skin ───────────────────────────────────────────────────────────────────────────────────────────────────────────

def marcas_el(X, Y, Z):
    """White paint on his face: two bars on the forehead, a broken stroke under each eye, the lip and the chin split."""
    ax, t = np.abs(X), S_.trazos
    cara = (Y < -.05) & (ax < .085) & (Z > 1.52) & (Z < 1.76)
    m = t(X, cara, ax, Z, [([(.0122, 1.668), (.0122, 1.692), (.0124, 1.724)], .0036), ([(.0225, 1.6320), (.0330, 1.6270), (.0400, 1.6120), (.0400, 1.5990)], .0042), ([(.0420, 1.6330), (.0540, 1.6360), (.0640, 1.6470)], .0030),
                           ([(.0500, 1.6250), (.0560, 1.6100), (.0550, 1.5950)], .0026), ([(.0002, 1.5800), (.0002, 1.5600), (.0002, 1.5350)], .0030)])
    return m


def pintar_cuerpo(body, Q):
    """White signs on the chest, the belly, the arms and the legs, over the skin's picture."""
    pos, ok = Q.bake_positions(body)
    im = S_.piel_de(body)
    px = np.array(im.pixels[:], np.float32).reshape(*pos.shape[:2], 4)
    p = pos.astype(float)
    X, Y, Z = p[..., 0], p[..., 1], p[..., 2]
    ax, t, m = np.abs(X), S_.trazos, np.zeros(X.shape)
    cuerpo = (Y < -.02) & (ax < .16) & (Z > 1.00) & (Z < 1.50)
    m = np.maximum(m, t(X, cuerpo, ax, Z, [([(.0002, 1.330), (.0002, 1.290), (.0002, 1.235)], .0034), ([(.0002, 1.215), (.0002, 1.195), (.0002, 1.175)], .0020), ([(.070, 1.045), (.088, 1.070), (.098, 1.110)], .0036), ([(.086, 1.040), (.104, 1.062), (.114, 1.095)], .0032),
                                           ([(.100, 1.036), (.118, 1.052), (.128, 1.078)], .0026)]))
    cx, cy = R.arm_centre(Z)
    th = np.arctan2(Y - cy, ax - cx) * .045
    brazo = (ax > .15) & (Z > .98) & (Z < 1.40) & (np.hypot(ax - cx, Y - cy) < .08)
    m = np.maximum(m, t(X, brazo, th, Z, [([(-.052 + d, 1.200 - d * .4), (-.030 + d, 1.215 - d * .4), (-.004 + d, 1.212 - d * .4)], .0026) for d in (0, .010, .020)]
                        + [([(-.050, 1.170), (-.052, 1.140), (-.040, 1.115)], .0024), ([(-.030, 1.085), (-.012, 1.070), (-.028, 1.050), (-.044, 1.066)], .0022)]))
    ojal = lambda x, z, k: [([(x - .020 * k, z + .050 * k), (x - .026 * k, z), (x, z - .032 * k), (x + .024 * k, z - .004 * k), (x + .006 * k, z + .030 * k)], .0030), ([(x + .006 * k, z + .030 * k), (x - .008 * k, z + .006 * k), (x + .004 * k, z - .010 * k)], .0022)]
    pierna = (Y < .02) & (ax < .20) & (Z > .20) & (Z < .82)
    m = np.maximum(m, t(X, pierna, ax, Z, ojal(.118, .640, 1) + ojal(.112, .420, .85) + [([(.140, .720), (.146, .690), (.138, .660)], .0024), ([(.088, .400), (.092, .360), (.084, .330)], .0024)]))
    m = (m * ok * (.72 + .2 * R.noise3(p.reshape(-1, 3), 120, 4).reshape(X.shape)))[..., None]
    c = np.array([((v >> k) & 255) / 255 for v in (0xe6dac6,) for k in (16, 8, 0)], np.float32)      # (the picture is in sRGB)
    px[..., :3] = px[..., :3] * (1 - m) + c * m
    im.pixels.foreach_set(px.ravel())
    im.pack()


L.CARAS["sabana-el"] = dict(
    L.CARAS["wendigo"], skin=0x55362a, eyes=0xb98238, irisDeg=28, pupilDeg=10, eyeWhite=(.72, .67, .62), muscle=0, robust=-.017, waistIn=.13, neckSlim=.22, raiz=marcas_el, rootColor=0xe6dac6,
    lipUp=.0056, lipLo=.0112, lipW=.0262, lipColor=0x8c5b4e, lipAlpha=.70, mouthLine=.55, lowerFace=.0105, browColor=0x0a0706, browY=.0118, browThick=.0060, browAlpha=.97, blushColor=0x8a5038,
    shadows=[("eye", -.013, .009, .008, .007, .36), ("nose_tip", .0120, .013, .0045, .018, .22), ("mouth", 0, -.0190, .015, .0040, .32), ("cheek", .012, -.026, .012, .024, .34)])
L.RETOQUES["sabana-el"] = dict(
    L.RETOQUES["wendigo"], nariz=((1.594, 1), (1.602, 1.16), (1.609, 1.24), (1.616, 1.08), (1.624, .86), (1.636, .74), (1.648, .84), (1.660, 1)),
    empujes=[((.068, -.045, 1.628), (.026, .050, .020), (.0040, 0, 0)), ((0, -.150, 1.592), (.024, .030, .006), (0, -.0046, .0010)), ((0, -.150, 1.578), (.022, .030, .007), (0, -.0062, -.0010)),
             ((0, -.158, 1.614), (.018, .030, .012), (0, .0012, 0)), ((.050, -.095, 1.592), (.018, .035, .020), (-.0030, .0020, 0))])


# ── Head ───────────────────────────────────────────────────────────────────────────────────────────────────────────

def rastas_el(Q):
    """Black dreadlocks to the shoulders, tied in a knot on the crown."""
    K = S_.Rastas(Q, 57)
    S, r, pon, mecha = K.S, K.r, K.pon, K.mecha
    g = lambda a: float(r.normal(0, a))
    for i in range(104):                                               # behind and at the sides, to the shoulders
        th = r.uniform(96, 264)
        lado = abs(((th + 180) % 360) - 180)
        z1 = r.uniform(1.36, 1.50) if lado > 125 else r.uniform(1.42, 1.56)
        mecha(th + g(12), r.uniform(6, 74), th + g(9), r.uniform(.112, .150) + (.040 * r.random() if lado < 125 else 0), z1, r.uniform(.0044, .0068), r.uniform(.012, .030), r.uniform(.010, .022), 15, int(r.random() < .30), 0, r.random() < .06, r.uniform(0, .05))
    for i in range(30):                                                # in front of the ears, some down to the chest
        s = SX[i % 2]
        th = r.uniform(50, 60) if i < 8 else r.uniform(98, 118)
        z1 = r.uniform(1.24, 1.36) if i < 8 else r.uniform(1.40, 1.55)
        mecha(s * (th - 6), r.uniform(24, 60), s * (th - (10 if i < 8 else -6) + g(5)), r.uniform(.104, .138), z1, r.uniform(.0042, .0060), r.uniform(.012, .022), .012, 17, int(r.integers(0, 3)), 0, r.random() < .1, r.uniform(0, .03))
    for i in range(8):                                                 # thin ones that escape beside the forehead
        s = SX[i % 2]
        th = r.uniform(26, 46)
        mecha(s * th * .8, 42, s * (th + 22 + g(4)), .106 + .008 * r.random(), r.uniform(1.58, 1.66), .0028, .012, .006, 11, int(r.random() < .4))
    for i in range(104):                                                # combed up from all round into the knot
        a = r.uniform(-180, 180) if i < 60 else r.uniform(-80, 80)
        C, _ = E.curva([S.at(a, r.uniform(38, 46) if abs(a) < 60 else r.uniform(12, 40), .001)[0], S.at(a, 58, .010)[0], S.at(a + 8, 74, .012)[0], np.array((.016 * math.sin(math.radians(a)), .010 - .016 * math.cos(math.radians(a)), 1.800))], 10)
        pon(rasta(C, r.uniform(.0048, .0066), r, punta=.8))
    for i in range(26):                                                # the knot: turns over one another, and ends that spring out
        a0, h = r.uniform(0, 6.28), r.uniform(-.018, .026)
        t = np.linspace(0, r.uniform(2.6, 4.6), 13)
        q = r.uniform(.024, .038)
        C = np.c_[q * np.cos(t + a0), .012 + q * np.sin(t + a0), 1.806 + h + .010 * np.sin(t * 1.4 + a0)]
        pon(rasta(C, r.uniform(.0056, .0078), r, oros=int(r.random() < .25), punta=.8))
    for i in range(16):
        a = r.uniform(-2.6, 2.6)
        d = np.array((math.sin(a), .55 - .45 * math.cos(a), 0))
        b = np.array((0, .012, 1.812)) + d * .026
        C, _ = E.curva([b, b + d * .030 + (0, 0, .020), b + d * .062 + (0, 0, .008), b + d * r.uniform(.07, .10) - (0, 0, r.uniform(.02, .06))], 11)
        pon(rasta(C, .0050, r, oros=int(r.random() < .3)))
    base = K.base(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (42, 40, 32, 10, -10, -18, -50)))
    return [base, K.P.malla("pelo", E.material("rastas", .7, 0, .25))]


def corona(P, J, r):
    """The plate on his brow, the two pairs of horns, the long pins crossed over the temples, and the hoops of his ears."""
    C = P.fijo(Head=1)
    n = (0, -1, .45)
    c = lambda y, z: (0, y, z)
    placa = E.barrido([c(-.108, 1.822), c(-.128, 1.795), c(-.146, 1.762), c(-.158, 1.728), c(-.162, 1.690)], [.0015, .016, .0275, .017, .0015], [.0020, .0065, .0080, .0070, .0020], n)
    rombo = lambda e, g, y: E.espejo(E.barrido([(.0003, -.150 - y, 1.762 + .024 * e), (.0165 * e, -.149 - y, 1.758), (.0003, -.158 - y, 1.758 - .030 * e)], g, None, n))
    nervio = E.barrido([c(-.118, 1.824), c(-.150, 1.785), c(-.166, 1.700)], [.0010, .0028, .0010], [.002, .004, .002], n)
    alas = E.espejo(E.une(.003, E.barrido([(.010, -.143, 1.784), (.030, -.140, 1.798), (.040, -.132, 1.832)], [.0065, .0065, .0010]), E.barrido([(.014, -.150, 1.752), (.036, -.146, 1.746), (.050, -.142, 1.722), (.044, -.146, 1.704)], [.0060, .0065, .0050, .0010]),
                         E.barrido([(.010, -.156, 1.728), (.022, -.156, 1.712), (.022, -.158, 1.694)], [.0045, .0040, .0008])))
    P.pon(W.talla(E.resta(.0015, E.une(.0035, placa, alas), rombo(1.0, .0016, .009)), .0013, 3400, CUERNO, (0, -.4, 1), 170, 2, .25, .005), C)
    P.pon(W.talla(E.une(.0015, nervio, rombo(.62, .0022, .010), E.elipsoide((0, -.163, 1.757), (.0055, .005, .008))), .0011, 1100, ORO, radio=.004), C)
    grande = E.barrido([(.026, -.136, 1.772), (.068, -.124, 1.776), (.116, -.106, 1.768), (.162, -.092, 1.788), (.188, -.088, 1.836), (.176, -.094, 1.892)], [.0105, .0130, .0140, .0125, .0085, .0010])
    chico = E.barrido([(.050, -.128, 1.764), (.098, -.118, 1.744), (.142, -.108, 1.742), (.170, -.104, 1.762), (.172, -.106, 1.790)], [.0080, .0095, .0085, .0055, .0008])
    fino = E.une(.003, E.barrido([(.040, -.118, 1.786), (.066, -.100, 1.812), (.084, -.090, 1.846), (.080, -.090, 1.878)], [.0075, .0070, .0045, .0008]), E.barrido([(.112, -.106, 1.776), (.118, -.098, 1.806), (.108, -.096, 1.834)], [.0070, .0050, .0008]))
    P.pon(W.talla(E.rugosa(E.espejo(E.une(.006, grande, chico, fino)), .0007, 180, 4, (1, 0, .2)), .0015, 5200, CUERNO, (1, 0, .2), 130, 3, .30, .006), C)
    for s in SX:
        for q, g, l in (([(.016, -.156, 1.744), (.072, -.128, 1.728), (.108, -.062, 1.722), (.112, .016, 1.728)], .0058, 420), ([(.030, -.146, 1.776), (.078, -.110, 1.752), (.108, -.040, 1.712), (.104, .036, 1.690)], .0052, 420), ([(.050, -.144, 1.700), (.084, -.110, 1.734), (.100, -.060, 1.764)], .0050, 300)):
            P.pon(W.talla(E.barrido([(x * s, y, z) for x, y, z in q], [g * .8, g, g * .9, g * 1.1][:len(q)]), .0016, l, CUERNO, (0, 1, 0), 150, 5, .3, .006), C)
        for x, y, z, e in ((.112, .012, 1.728, .022), (.104, .032, 1.692, .020), (.092, -.092, 1.726, .016)):      # knobs that clasp them
            P.pon(W.llevar(J.cuenta, (x * s, y, z), E.eje((s, .2, 0)), e), C)
        # the ear: a great hoop, a smaller one through it, beads up the rim, and feathers under them
        o = np.array((.097 * s, -.030, 1.594))
        P.pon(W.llevar(J.aro, o - (0, 0, .014), cara_a((s * .8, -.6, 0)), .062), C)
        P.pon(W.llevar(J.aro, o - (0, .002, .040), cara_a((s * .4, -.9, 0)), .044), C)
        P.pon(W.llevar(J.cuenta, o + (0, 0, .018), None, .013), C)
        for k in range(4):
            P.pon(W.llevar(J.cuenta, np.array((.088 * s, .012 - .002 * k, 1.622 + .012 * k)), None, .009), C)
        for x in (-.012, 0, .012):
            colgante(P, J, o + (0, x, -.064), (s, -.4, 0), lambda V: C, r, .030, 1, .009, (PARDO, CREMA, ROJIZO))
        for x, y, z, l in ((.150, -.100, 1.770, .05), (.172, -.090, 1.800, .04), (.122, .020, 1.700, .05), (.100, -.090, 1.728, .04)):       # what hangs from the horns and the pins
            colgante(P, J, (x * s, y, z), (s * .5, -1, 0), lambda V: C, r, l * r.uniform(.6, 1), 1, .008, (P_CREMA, ROJIZO))
    for k in range(6):                                                 # the string of beads down the back of the head
        P.pon(W.llevar(J.cuenta if k % 2 else J.gota, (0, .083 + .0045 * k, 1.735 - .036 * k), cara_a((0, 1, 0)), .020 if k % 2 else .034), C)


# ── Feathers ───────────────────────────────────────────────────────────────────────────────────────────────────────

def manto(P, body, J, r):
    """The mantle: three rows of feathers over the shoulders, cream over red over dark; open on the chest."""
    bv = R.bvh_of([body])
    todo = P.piel

    def en(a, rad):
        """Over the shoulders at angle a (0 the front) and `rad` from the neck: the skin under it, and outwards."""
        d = np.array((math.sin(a), -math.cos(a) * .62, 0))
        p = d * rad + (0, .012, 0)
        h = bv[0].ray_cast((p[0], p[1], 1.60), (0, 0, -1), .5)
        return np.array(h[0] if h[0] is not None else (p[0], p[1], 1.36)), d / np.linalg.norm(d)
    filas = ((.212, .175, .020, 44, (P_NEGRA, P_AZUL, P_PARDA, P_AZUL), .010), (.200, .165, .022, 42, (P_AZUL, P_ROJA, P_PARDA, P_NEGRA), .016), (.180, .150, .023, 40, (P_ROJA, P_PARDA, P_ROJA, P_CREMA), .022),
             (.152, .130, .022, 40, (P_PARDA, P_CREMA, P_ROJA, P_CREMA), .028), (.124, .118, .021, 38, (P_CREMA, P_CREMA, P_PARDA), .032), (.098, .085, .016, 32, (P_CREMA, P_CREMA, P_CREMA, P_PARDA), .034))
    for rad, l, w, n, tn, alto in filas:
        for i in range(n):
            u = (i + r.random()) / n * 2 - 1
            a = math.pi + u * (math.pi - .78)                          # (open in front)
            p, d = en(a, rad * (1 - .18 * abs(math.cos(a))))
            cae = 2.6 if rad > .19 else 1.3 if rad > .17 else .7 if rad > .13 else .28
            q = p + d * .004 + (0, 0, alto)
            v = d * r.uniform(.75, 1.1) + (r.normal(0, .12), r.normal(0, .12), -cae * r.uniform(.7, 1.3))
            P.pon(pluma(q, q + v / np.linalg.norm(v) * l * r.uniform(.8, 1.2), d * .3 + (0, 0, 1), w * r.uniform(.6, .9), tn[int(r.integers(0, len(tn)))], r, .14), todo(p, 60))
    for s in SX:                                                       # the edge on the chest: a twisted cord, with charms and a few feathers down
        c = [np.array(R.land(bv, (x * s, y, z), dd, .10)[0]) + np.array(dd) * .010 for x, y, z, dd in ((.070, .02, 1.49, (0, 0, 1)), (.088, -.06, 1.46, (0, -.7, 1)), (.112, -.11, 1.40, (0, -1, .3)), (.128, -.12, 1.33, (0, -1, 0)))]
        P.pon(rasta(E.curva(c, 22)[0], .0085, r, (0x2a1710, 0x7a4a2e), 5, .9), todo(c[2], 60))
        for k, (t, l) in enumerate(((c[1], .05), (c[2], .06), (c[3], .04), ((c[2] + c[3]) / 2, .08))):
            colgante(P, J, t + (0, -.006, 0), (s * .2, -1, 0), lambda V: todo(c[2], 60), r, l, 1 + k % 2, .011, (P_CREMA, ROJIZO, PARDO), .020 * (k % 2))
        for i in range(12):
            q = c[1] + (c[3] - c[1]) * r.random() + (.012 * s, 0, 0)
            P.pon(pluma(q, q + np.array((.045 * s * r.random(), -.010, -r.uniform(.08, .13))), (0, -1, .1), .014, (P_CREMA, P_AZUL, P_PARDA, P_ROJA)[i % 4], r, .08), todo(q, 60))


def cola(P, T, J, r):
    """Down his back: the great medal, the string under it, and the train of feathers from the shoulder blades to the ankles."""
    H, Ch, Bk = P.fijo(Hips=1), P.fijo(Chest=1), P.fijo(Back=1)

    def peso(z):
        k, q = float(ss(1.12, 1.24, z)), float(ss(.98, 1.08, z))
        return Ch * k + (Bk * q + H * (1 - q)) * (1 - k)

    def fondo(x, z):
        y = np.array(R.land(T.b, (x, .13, max(z, .93)), (0, 1, 0), .14, .30)[0])[1] if abs(x) < .15 else .06
        return y + np.interp(z, (.20, .60, .95, 1.10, 1.45), (.150, .100, .036, .014, .012))
    # height, half width, how many, length, half width of each, tones (the last ones at the edges)
    for z, w, n, l, g, tn, orilla in ((.36, .035, 6, .24, .020, (P_NEGRA,), None), (.48, .060, 9, .22, .022, (P_NEGRA, P_AZUL), None), (.60, .090, 11, .22, .023, (P_AZUL, P_NEGRA, P_AZUL), P_ROJA), (.72, .115, 12, .22, .023, (P_AZUL, P_NEGRA, P_CREMA, P_AZUL), P_ROJA),
                                      (.84, .150, 14, .24, .024, (P_CREMA, P_AZUL, P_PARDA), P_ROJA), (.95, .120, 12, .23, .022, (P_CREMA, P_PARDA, P_NEGRA), P_CREMA), (1.05, .075, 9, .20, .018, (P_PARDA, P_CREMA, P_NEGRA), P_PARDA),
                                      (1.14, .085, 11, .18, .016, (P_NEGRA, P_PARDA, P_CREMA), P_PARDA), (1.23, .115, 13, .17, .016, (P_PARDA, P_NEGRA, P_PARDA), P_NEGRA), (1.31, .145, 15, .17, .018, (P_PARDA, P_CREMA, P_NEGRA), P_ROJA)):
        for i in range(n):
            u = (i + .2 + .6 * r.random()) / n * 2 - 1
            x, zz = u * w, z + r.uniform(-.05, .05)
            p = np.array((x, fondo(x, zz) + .006 * r.random(), zz))
            t = orilla if orilla and abs(u) > .62 else tn[int(r.integers(0, len(tn)))]
            ll = l * r.uniform(.7, 1.3)
            q = np.array((x * (1.22 + .25 * abs(u)), fondo(x, zz - ll) + .012, zz - ll))
            P.pon(pluma(p, q, (0, 1, .1), g * r.uniform(.85, 1.2), t, r, .06), peso(zz))
    y = lambda z: fondo(0, z) + .034 * float(ss(1.05, 1.30, z)) + .018
    P.pon(W.llevar(J.medalla, (0, y(1.345) + .024, 1.345), cara_a((0, 1, 0)), .098), Ch)
    P.pon(W.llevar(J.aro, (0, y(1.345) + .026, 1.345), cara_a((0, 1, 0)), .124), Ch)
    for z, q, e in ((1.425, J.gota, .050), (1.462, J.medalla, .030), (1.272, J.medalla, .032), (1.235, J.cuenta, .020), (1.205, J.gota, .040), (1.150, J.cuenta, .020), (1.120, J.medalla, .026), (1.085, J.gota, .050)):
        P.pon(W.llevar(q, (0, y(z) + .004, z), cara_a((0, 1, 0)), e), peso(z))


# ── Trunk and hips ─────────────────────────────────────────────────────────────────────────────────────────────────

def collares_el(P, T, J, r):
    pecho = P.fijo(Chest=1)
    pon = lambda q: P.pon(q, pecho)

    def lazo(x0, z0, cae, f=.006, n=40):
        return np.array([np.array(R.land(T.b, (x0 * u * (1 + .12 * (1 - u * u)), -.13, z0 - cae * (1 - abs(u) ** 2.2)), (0, -1, .15), .14, .34)[0]) + (0, -f, .001) for u in np.linspace(-1, 1, n)])
    c = lazo(.066, 1.485, .052, .006)
    pon(rasta(c, .0044, r, (0x0c0807, 0x33241b), 4, 1.0))
    pon(W.llevar(J.moneda, c[20] + (0, -.005, -.006), None, .030))
    pon(W.llevar(W.talla(E.elipsoide((0, 0, 0), (.4, .25, .4)), .06, 160, (0x6a6158, 0xb9b0a4, 0xf0ebe2), radio=.1), c[20] + (0, -.009, -.006), None, .015))
    c = lazo(.088, 1.474, .108, .008)
    pon(rasta(c, .0036, r, (0x170d08, 0x5a3a26), 3, 1.0))
    for i in (5, 8, 11, 28, 31, 34):                                   # barrels, and what hangs from them
        pon(W.llevar(J.cuenta, c[i], E.eje(c[i + 1] - c[i - 1]), .021))
        if i in (8, 31):
            colgante(P, J, c[i], (0, -1, 0), lambda V: pecho, r, .040, 1, .010, (P_CREMA, ROJIZO), .030)
    pon(W.llevar(J.medalla, c[20] + (0, -.006, -.008), None, .040))
    t = np.linspace(math.pi * 1.0, math.pi * 2.0, 24)                    # the crescent
    pon(W.talla(E.barrido(np.c_[.032 * np.cos(t), 0 * t + c[20][1] - .008, c[20][2] - .016 + .036 * np.sin(t)], [.0008, .0052, .0076, .0052, .0008], None, (0, 1, 0)), .0014, 520, ORO, radio=.004))
    colgante(P, J, c[20] + (0, -.008, -.054), (0, -1, 0), lambda V: pecho, r, .026, 0, .011)
    pon(W.llevar(J.gota, c[20] + (0, -.008, -.082), None, .064))


def cadera_el(P, T, J, r):
    """The belt of cords and discs, and the skirt: a cream length before, red and dark strips, feathers and beads at the sides."""
    H = P.fijo(Hips=1)
    S_.cinturon(P, T, H, r, ((.958, .964, .019, .016), (.984, .976, .018, .022), (1.004, 1.000, .014, .018), (1.024, 1.018, .011, .012), (.975, 1.015, .010, .032)), (OSCURO, PARDO, OSCURO, OSCURO, ROJIZO))
    F = S_.Falda(P, T, .962)
    for k in range(5):                                                 # golden cords over it
        z = r.uniform(.955, 1.020)
        c = np.array([F.en(t, z + .012 * math.sin(t * 2 + k), .036)[0] for t in np.linspace(0, 2 * math.pi, 60)])
        q = rasta(c, .0042, r, (0x3a2010, 0x9a6636) if k % 2 else (0x120c09, 0x3a281d), 9, 1.0)
        P.pon(q, H)
    for t, z, e in ((-.16, .996, .056), (.16, .990, .046), (-.52, .985, .044), (.52, .985, .044), (.92, .990, .034), (-.92, .990, .034), (1.4, .985, .036), (-1.4, .985, .036), (2.2, .985, .034), (-2.2, .985, .034), (0.34, .935, .046), (-.34, .930, .030)):
        p, d = F.en(t, z, .044)
        P.pon(W.llevar(J.medalla if e > .042 else J.moneda, p, cara_a(d), e), H)
    S_.faldon(P, F, r)
    ps = [(0, .70, .026, P_CREMA, .032, .03), (.12, .50, .022, P_CREMA, .028, .03), (-.13, .56, .022, P_CREMA, .028, .03), (.06, .40, .016, P_PARDA, .036, .03), (0, .80, .062, OSCURO, .012, .02), (.20, .66, .050, OSCURO, .016, .03), (-.20, .70, .050, OSCURO, .016, .03),
          (.26, .44, .024, ROJO, .030, .03), (-.27, .48, .024, ROJO, .030, .03), (.34, .36, .020, P_CREMA, .034, .03), (-.36, .30, .020, P_CREMA, .034, .03), (.44, .40, .024, PARDO, .026, .04), (-.44, .42, .024, OSCURO, .026, .04), (-.05, .28, .016, ROJIZO, .038, .02)]
    for t, l, w, tn, f, ab in ps:
        c, d = F.baja(t, l, f, ab, vuela=.035)
        F.pon(pano(c, w, d, tn, r, 12, 5, .16))
    tn = (OSCURO, P_AZUL, PARDO, ROJO, OSCURO, ROJIZO, P_CREMA)
    for s in SX:
        for i in range(20):
            t = r.uniform(.55, 2.7)
            c, d = F.baja(s * t, r.uniform(.16, .34), .016 + .0008 * i, .030 + .03 * r.random(), .02)
            F.pon(pano(c, r.uniform(.020, .032), d, tn[i % 7], r, 9, 5, cola=.5, filo=FILO if i % 6 == 0 else None))
        for t, l, w, q in ((.70, .50, .022, OSCURO), (.95, .56, .022, ROJO), (1.15, .60, .022, OSCURO), (1.40, .62, .022, PARDO), (1.65, .56, .022, P_AZUL), (1.95, .60, .024, OSCURO), (2.3, .56, .024, ROJIZO)):
            c, d = F.baja(s * t, l * r.uniform(.9, 1.08), .024, .06, .03)
            F.pon(pano(c, w, d, q, r, 13, 4, .30, .3, .4))
        for i in range(16):                                            # feathers over the strips
            t, z0 = r.uniform(.5, 2.6), r.uniform(.10, .40)
            c, d = F.baja(s * t, z0, .036, .05, .03)
            q = pluma(c[-1], c[-1] + d * .02 - (0, 0, r.uniform(.12, .18)), d, r.uniform(.014, .020), (P_ROJA, P_CREMA, P_AZUL, P_PARDA)[i % 4], r, .06)
            F.pon(q)
        for t, l in ((.30, .20), (.62, .14), (.85, .24), (1.2, .16), (1.7, .20), (2.4, .18)):
            c, d = F.baja(s * t, .03, .042, .01, .01)
            colgante(P, J, c[-1], d, F.pesos, r, l * .7, 1 + int(r.random() < .5), .012, (P_CREMA, ROJIZO, P_ROJA), .022 * (r.random() < .6))


def el():
    import persona_realista as Q
    Q.PERSONAS["sabana-el"] = L.CARAS["sabana-el"]
    body, eyes, teeth = L.desnudo("sabana-el")
    W.curtir(body, Q)
    pintar_cuerpo(body, Q)
    S_.sellar(body, Q)
    S_.brillo(eyes)
    T, P, r, J = W.Torso(body), W.Percha(body, Q), np.random.default_rng(73), S_.Joyas()
    P.body = body
    pelo = rastas_el(Q)
    br, pi = S_.extremidades(P, body)
    corona(P, J, r)
    collares_el(P, T, J, r)
    cola(P, T, J, r)
    manto(P, body, J, r)
    cadera_el(P, T, J, r)
    for s in SX:
        S_.vendas_brazo(P, br[s], s, J, r, 1.045)
        lado = "Left" if s > 0 else "Right"
        for z, w, tn in ((1.236, .007, ORO[:2]), (1.222, .009, OSCURO), (1.208, .006, ORO[:2])):
            q = venda(br[s], z, z - .004 * s, r.uniform(0, 6), 1.04, w, tn, r, .005)
            P.pon(q, P.piel(np.array(q[0]), 10))
        for k in range(3):
            p, d = br[s].en(s * (1.0 + .5 * k), 1.212, .008)
            colgante(P, J, p, d, lambda V: P.fijo(**{f"Shoulder{lado}": 1}), r, .016, 1, .008, (P_CREMA, ROJIZO))
        S_.vendas_pierna(P, pi[s], s, J, r, .315)
        for z in (.468, .455):                                         # a cord under the knee
            q = venda(pi[s], z, z - .004, r.uniform(0, 6), 1.03, .006, PARDO if z > .46 else ORO[:2], r, .005)
            P.pon(q, P.fijo(**{f"Shin{lado}": 1}))
    return S_.terminar(Q, P, body, eyes, teeth, pelo)


if __name__ == "__main__":
    S_.hacer(el, sys.argv[1:])
