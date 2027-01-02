"""The two Wendigos of the sea floor in their human form (Berón, 2026-12-27). There is no sheet: the design is ours,
provisional; docs/design/jefes-finales.md «En el fondo marino» says what each thing is and where it is from.

    python3 tools/blender/lamina_mar.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/marhombre.glb      # (or marmujer)

A man and a woman of the look of the Sama-Bajau, in shorts and a short top. He looks out from the jaws of a shark's skull
and wears a diver's copper corselet and two great fins of bone; she, a hammerhead's skull for a crown with antlers of coral,
wooden goggles pushed up on her brow and a cape of lost fishing net. Both, giant clams on the shoulders, a belt of lead with
broken shackles, fins of bone on arms, legs and feet, and the Wendigo's tail of bone, ended in a shark's fin.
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
import lamina_nubes as LN
import lamina_wendigo as W
import lamina_wendigo_ella as A
import mar_piezas as M
import personas_lamina as L
import ropa_lamina as R
from mar_piezas import HUESO, SX, tau
from pelo_lamina import hair
from ropa_lamina import ss

LADO = A.LADO
TELA = {True: (0x0f4f5c, (0xe2b04a, 0xb8402e, 0xe8e0c8)), False: (0x17324a, (0xb8402e, 0xe2b04a, 0x2f8f8a))}      # the cloth, and the stripes woven at its edges
TOP = {True: 1.386, False: 1.400}                                      # how high the top comes


# ── Their faces and their skin ───────────────────────────────────────────────────────────────────

def pintar(mujer):
    def f(x, y, z, over, L_):
        """Hers, the pale yellow paste the women wear against the sun of the sea (borak); and three lines of waves, ours, round each upper arm (his are strips, `brazos`)."""
        ax = np.abs(x)
        cara = (y < -.05) & (ax < .085) & (z > 1.53) & (z < 1.75)
        if mujer:
            m = np.exp(-(((ax - .044) / .017) ** 2 + ((z - 1.612) / .013) ** 2) ** 2)
            m = np.maximum(m, np.exp(-((ax / .0065) ** 2 + ((z - 1.632) / .020) ** 2) ** 2))
            m = np.maximum(m, np.exp(-((ax / .034) ** 2 + ((z - 1.695) / .009) ** 2) ** 2))
            over(m * cara * (.80 + .2 * np.clip(R.noise3(np.c_[x.ravel(), y.ravel(), z.ravel()], 160, 3).reshape(x.shape), -1, 1)), 0xe8cf86, .62)
        cx, cy = R.arm_centre(z)
        th = np.arctan2(y - cy, ax - cx)
        brazo = (ax > .145) & (z > 1.20) & (z < 1.36) & (np.hypot(ax - cx, y - cy) < .08)
        m = 0 * x
        for z0, a, g in ((1.262, .0065, .0030), (1.243, .0065, .0022), (1.226, .0050, .0016)):
            m = np.maximum(m, 1 - ss(g * .5, g, np.abs(z - z0 - a * np.sin(th * 7))))
        over(m * brazo, 0xe6efe6, .66)
    return f


_el, _ella = L.CARAS["nubes-el"], L.CARAS["nubes-ella"]
# Faces of the island seas: darker by the sun, a broad soft nose, full lips, the lid's fold lighter than the plateau's.
L.CARAS["mar-el"] = dict(
    _el, skin=0x7e4c2e, eyes=0x24140b, lipColor=0x74382e, lipUp=.0104, lipLo=.0136, blush=.10, blushColor=0x8a3f28, eyeWhite=(.80, .77, .72), neckSlim=.10, waistIn=.10,
    browThick=.0054, browArch=.55, browSlope=.0050, face=_el["face"] + [("scale", "nose_tip", (.016, .016, .012), (1.12, 1, 1), (0, .004, 0)), ("move", "mouth", (.030, .014, .012), (0, -.0014, 0)), ("move", "eye", (.012, .02, .0050), (0, 0, .0020), (0, -.006, .0085))])
L.RETOQUES["mar-el"] = dict(L.RETOQUES["nubes-el"], nariz=((1.594, 1), (1.602, 1.16), (1.609, 1.24), (1.616, 1.12), (1.624, .98), (1.636, .92), (1.648, .96), (1.660, 1)))
L.CARAS["mar-ella"] = dict(
    _ella, lipCurve=.0020, skin=0x8d5a38, eyes=0x2a170c, lipColor=0x99463a, lipAlpha=.70, blush=.10, blushColor=0xa04c34, waistIn=.09, browArch=.85, browSlope=.0002,
    face=_ella["face"] + [("scale", "nose_tip", (.016, .016, .012), (1.08, 1, 1), (0, .004, 0)), ("move", "corner", (.012, .013, .008), (.0006, 0, .0010)), ("move", "eye", (.012, .02, .0050), (0, 0, .0014), (0, -.006, .0085))])
for _i, _m in (("mar-el", False), ("mar-ella", True)):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=pintar(_m))     # (paint_skin asks each sheet's module for its marks)


class Piezas:
    """The small pieces, sculpted once and copied."""

    def __init__(self, mujer):
        self.perla, self.cobre, self.coral, self.hueso, self.vidrio = (M.cuenta(t) for t in (M.NACAR, M.COBRE, M.CORAL, HUESO, M.VIDRIO))
        self.concha = [M.concha(k) for k in range(2)]
        self.labio, self.diente, self.perno, self.grillete, self.lastre, self.boya = M.labio(), M.diente(), M.perno(), M.grillete(), M.lastre(), M.boya()
        self.ramas = [M.coral(k, 520, M.CORAL_ELLA if mujer else M.CORAL) for k in range(2)]
        self.garra = W.talla(W.garra(1, .15), .03, 190, HUESO, f=8, radio=.1)


# ── Cloth ──────────────────────────────────────────────────────────────────────────────────────────

def ropa(body, Q, mujer):
    """The shorts and the short top: all the cloth they wear."""
    brazo = lambda w: sum(w[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right"))
    tono = lambda c: np.tile(E.rgb(TELA[mujer][0]), (len(c), 1))
    corto = LN.prenda("corto", body, Q, lambda c, w: (c[:, 2] > .73) & (c[:, 2] < 1.03) & (brazo(w) < .3), lambda c: .0055 + .010 * ss(.86, .76, c[:, 2]), tono, .755, 1.005)
    top = LN.prenda("pupera", body, Q, lambda c, w: (c[:, 2] > 1.17) & (c[:, 2] < 1.43) & (brazo(w) < .45), lambda c: .0050 + 0 * c[:, 0], tono, 1.208, TOP[mujer])
    return [corto, top]


def ribetes(P, tela, r, mujer):
    """Three woven stripes along the edges of the cloth."""
    corto, top = (R.bvh_of([o])[0] for o in tela)
    tonos = TELA[mujer][1]

    def aro(bv, c, z, ancho, h, w):
        tramo = []
        for t in np.r_[np.linspace(0, tau, 73), np.nan]:
            q = (None,) if np.isnan(t) else bv.ray_cast(Vector((c[0] + math.cos(t) * .32, c[1] + math.sin(t) * .32, z)), -Vector((math.cos(t), math.sin(t), 0)), .32)       # (from outside: the cloth has two sides)
            if q[0] is not None and (not tramo or np.linalg.norm(np.array(q[0]) - tramo[-1][0]) < .05):
                tramo.append((np.array(q[0]), np.array((math.cos(t), math.sin(t), 0))))
                continue
            if len(tramo) > 2:                                         # (where the arm's hole leaves no cloth, no stripe)
                b = A.cinta([a + d * .0016 for a, d in tramo], [d for _, d in tramo], ancho, (h, h), r, .0012)
                P.pon(b, P.piel(np.array(b[0]), 12) if w is None else w)
            tramo = []
    for k, (dz, a) in enumerate(((0, .011), (.012, .007), (.021, .005))):
        aro(top, (0, A.CY if mujer else -.01), 1.214 + dz, a, tonos[k], None)
        for s in SX:
            aro(corto, (s * .092, .0), .761 + dz, a, tonos[k], P.fijo(**{f"Thigh{LADO[s]}": 1}))


# ── Hair ─────────────────────────────────────────────────────────────────────────────────────────

def melena(r, mujer):
    """Black waves stiff with salt, burnt copper by the sun at their ends: his to the shoulders, hers to the waist."""
    S = R.Skull()
    S.close, S.slack = .1, .004
    K = []
    c = np.array((0, -.020, 0))

    def mecha(th0, e0, th1, r1, z1, w, h, onda, n, medio=None, via=.5):
        q = [S.at(th0, e0, .003)[0]] + [S.at(th0 + (th1 - th0) * min(1, k * via), e0 * (1 - k) + 4 * k, .012 + .006 * k)[0] for k in (.35, .7)]
        t = math.radians(th1)
        d = np.array((math.sin(t), -math.cos(t), 0))
        z0, r0 = q[-1][2], np.linalg.norm((q[-1] - c)[:2])
        for k in (.2, .45, .72, 1):
            rk = r0 + (r1 - r0) * k ** 1.2
            q.append(c + d * (max(rk, medio * math.sin(math.pi * min(1, k * 1.6)) ** .7) if medio else rk) + (0, 0, z0 + (z1 - z0) * k))
        C, s = E.curva(q, n)
        u = C[:, :2] - c[:2]
        T, X, N = E.marcos(C, np.c_[u / (np.linalg.norm(u, axis=1)[:, None] + 1e-9), .06 + 0 * u[:, 0]])
        f, v = r.uniform(0, 6.28), r.uniform(1.6, 2.8) * (1.5 if mujer else 1)
        K.append((C + (X * np.sin(s * v * 6.28 + f)[:, None] + N * .5 * np.sin(s * v * 6.28 + f + 1.2)[:, None]) * (onda * s ** .7)[:, None], N, w, h))
    for i in range(170 if mujer else 130):                             # behind
        th = r.uniform(104, 256)
        z = r.uniform(1.08, 1.34) if mujer else r.uniform(1.44, 1.52)
        mecha(th + r.normal(0, 10), r.uniform(10, 84), th, r.uniform(.120, .172), z, r.uniform(.013, .026), .0048, r.uniform(.012, .022), 24 if mujer else 16, .135 if mujer else None)
    for i in range(26):                                                # by the face
        s = SX[i % 2]
        mecha(s * r.uniform(80, 112), r.uniform(30, 70), s * r.uniform(66, 96), r.uniform(.128, .165), r.uniform(1.20, 1.42) if mujer else r.uniform(1.47, 1.55), r.uniform(.008, .014), .0036, r.uniform(.009, .018), 20, .145 if mujer else None)
    for i in range(110):                                               # the crown
        s = SX[i % 2]
        th = r.uniform(64, 178)
        mecha(s * (2 + th * .12), r.uniform(56, 89), s * th, r.uniform(.108, .132), r.uniform(1.52, 1.66), r.uniform(.011, .019), .0042, r.uniform(.006, .012), 12, via=1.45)
    base = R.scalp(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (42, 40, 32, 10, -10, -18, -50)), R.material("pelo-raiz", 0x0d0a08, .9), .004)
    pelo = [base, hair("pelo", K, 0x2a1c14 if mujer else 0x1d1510, .60, 5, 3.6, 4.0)]
    for o in pelo:
        g = o.vertex_groups.new(name="Head")
        g.add(list(range(len(o.data.vertices))), 1, "REPLACE")
    return pelo


# ── The head ─────────────────────────────────────────────────────────────────────────────────────

def delante(bvs, x, z, f=.012, lado=-1):
    """What of these surfaces lies foremost at (x, z) (lado 1: hindmost), f metres off it, and the way out."""
    H = [h for h in (b.ray_cast(Vector((x, lado * .5, z)), Vector((0, -lado, 0)), .8) for b in bvs) if h[0] is not None]
    h = min(H, key=lambda q: q[3])
    n = np.array(h[1]) * (1 if h[1].y * lado > 0 else -1)
    return np.array(h[0]) + n * f, n


def dientes(P, J, w, V, N_, hacia, tam, lado_de=None):
    """Teeth along the points V, each pointing towards `hacia(p)`, flat to the way out N_."""
    for i, p in enumerate(V):
        d = np.asarray(hacia(p), float)
        n = np.asarray(N_[i], float)
        P.pon(W.llevar(J.diente, p, A.hacia(d, n), tam[i] if hasattr(tam, "__len__") else tam), w)


def casco(P, J, r):
    """His helmet: a shark's skull over his brow, its snout forward, and its two jaws open round his face; a fin of bone down
    the crown and copper bolts where the jaws hinge."""
    w = P.fijo(Head=1)
    n = (0, -.4, 1)
    cr = E.une(.014, E.barrido([(0, .066, 1.778), (0, -.030, 1.800), (0, -.115, 1.780), (0, -.180, 1.752), (0, -.240, 1.738), (0, -.292, 1.734)], [.070, .092, .084, .066, .042, .012], [.030, .036, .038, .034, .026, .010], n),
               E.espejo(E.barrido([(.044, -.172, 1.778), (.080, -.132, 1.782), (.104, -.070, 1.768), (.100, .020, 1.742)], [.010, .015, .018, .012])),            # the brow over each eye
               E.espejo(E.barrido([(.030, -.232, 1.728), (.066, -.186, 1.728), (.094, -.120, 1.726), (.104, -.050, 1.706)], [.010, .012, .013, .012])))
    hueco = [E.espejo(E.elipsoide((.080, -.150, 1.754), (.022, .030, .015))), E.espejo(E.elipsoide((.026, -.262, 1.724), (.009, .014, .008))), E.elipsoide((0, -.166, 1.796), (.016, .032, .010))]
    P.pon(W.talla(E.rugosa(E.resta(.004, cr, *hueco), .0010, 150, 2, (0, -1, 0)), .0021, 4600, HUESO, (0, -1, .1), 110, 2, .30, .010), w)
    # the jaws: a pointed arch over the brow and another under the chin, met at the hinges by the ears
    t = np.linspace(-1, 1, 25)
    sup = np.c_[.108 * np.sin(t * 1.45), -.040 - .150 * np.cos(t * 1.45), 1.660 + .062 * np.cos(t * 1.45)]
    inf = np.c_[.106 * np.sin(t * 1.45), -.040 - .112 * np.cos(t * 1.45), 1.640 - .128 * np.cos(t * 1.45) ** .8]
    for V, g in ((sup, .0100), (inf, .0095)):
        N_ = V - np.array((0, -.03, 1.63))
        P.pon(W.talla(E.rugosa(E.barrido(V, [g * 1.5, g, g * .9, g, g * 1.5]), .0007, 170, 4), .0022, 1300, HUESO, (1, 0, 0), 120, 4, .35, .008), w)
        arriba = V is sup
        for fila, (m, e, h) in enumerate(((19, .021, .0), (18, .015, .006))):          # two rows, the one behind smaller, as a shark's
            c = E.curva(V[2:-2], m + 2)[0][1:-1]
            q = c - np.array((0, -.03, 1.63))
            q /= np.linalg.norm(q, axis=1)[:, None]
            tam = [e * (1 - .35 * abs(i / (m - 1) * 2 - 1)) for i in range(m)]
            dientes(P, J, w, c + (0, h, 0), q + (0, -.6, 0), lambda p: (-p[0] * 1.2, .10, -1 if arriba else 1), tam)
    for s in SX:
        o = np.array((s * .110, -.036, 1.650))
        P.pon(W.talla(E.elipsoide(o, (.012, .024, .026)), .0030, 260, HUESO, radio=.01), w)
        P.pon(W.llevar(J.perno, o + (s * .012, -.002, 0), A.hacia((0, 0, -1), (s, 0, 0)), .026), w)
        P.pon(W.llevar(J.vidrio, (s * .076, -.146, 1.754), None, .019), w)
        P.pon(M.ensarta([o + (s * .010, .012, -.02), o + (s * .018, .016, -.075), o + (s * .016, .010, -.13)], (J.cobre, J.hueso, J.vidrio, J.hueso), .012), w)
        P.pon(W.llevar(J.diente, o + (s * .016, .010, -.135), A.hacia((0, 0, -1), (s, 0, 0)), .038), w)
    # the fin along the crown
    u = np.linspace(0, 1, 7)
    b = np.c_[0 * u, -.085 + .185 * u, 1.822 - .012 * u - .030 * u ** 3]
    f = np.c_[0 * u, .015 + .225 * u, 1.822 + .200 * np.sin(math.pi * (.40 + .52 * u)) - .02 * u]
    P.pon(M.aleta(b, f, .0085, .0024, 1900), w)


def corona(P, J, r):
    """Her crown: the wide skull of a hammerhead across her brow with a pearl in each socket, antlers of staghorn coral over
    its ends, its jaw of teeth on the forehead; and under it the wooden goggles of the divers, pushed up on her brow."""
    w = P.fijo(Head=1)
    ala = [(-.150, -.090, 1.770), (-.098, -.150, 1.781), (-.045, -.172, 1.785), (0, -.178, 1.787), (.045, -.172, 1.785), (.098, -.150, 1.781), (.150, -.090, 1.770)]
    cr = E.une(.010, E.barrido(ala, [.016, .023, .021, .024, .021, .023, .016], [.013, .011, .013, .016, .013, .011, .013], (0, -.5, 1), 110), E.espejo(E.elipsoide((.152, -.088, 1.770), (.019, .028, .021))),
               E.barrido([(0, -.166, 1.792), (0, -.120, 1.812), (0, -.050, 1.806), (0, .010, 1.790)], [.034, .042, .040, .014], [.015, .017, .015, .008], (0, -.3, 1)))
    hueco = [E.espejo(E.elipsoide((.166, -.098, 1.770), (.010, .014, .012))), E.espejo(E.elipsoide((.070, -.182, 1.777), (.016, .012, .005))), E.espejo(E.elipsoide((.018, -.140, 1.816), (.009, .022, .008)))]
    P.pon(W.talla(E.rugosa(E.resta(.003, cr, *hueco), .0008, 170, 2, (1, 0, 0)), .0019, 4200, HUESO, (1, 0, 0), 120, 2, .30, .009), w)
    c = E.curva([(x, y + .002, z - .011) for x, y, z in ala[1:-1]], 15)[0]
    dientes(P, J, w, c, np.tile((0, -1, .1), (15, 1)), lambda p: (-p[0] * .6, -.1, -1), [.0135 * (1 - .3 * abs(i / 7 - 1)) for i in range(15)])
    v = [(.112, -.092, 1.782), (.140, -.080, 1.822), (.176, -.066, 1.876), (.196, -.060, 1.940), (.190, -.058, 2.004)]
    ramas = [[(.140, -.080, 1.822), (.122, -.090, 1.866), (.116, -.092, 1.908)], [(.176, -.066, 1.876), (.214, -.056, 1.892), (.240, -.050, 1.930)], [(.186, -.063, 1.905), (.160, -.066, 1.950), (.152, -.066, 1.990)],
             [(.196, -.060, 1.940), (.226, -.052, 1.968), (.234, -.050, 2.004)], [(.122, -.088, 1.788), (.156, -.066, 1.796), (.182, -.050, 1.822)], [(.122, -.090, 1.866), (.098, -.092, 1.884), (.088, -.092, 1.914)]]
    asta = M.astas_coral(v, ramas, .0125, .0030, 2300, M.CORAL_ELLA)
    for s in SX:
        P.pon(W.llevar(asta, lado=s), w)
        P.pon(W.llevar(J.perla, (s * .170, -.098, 1.770), None, .021), w)
        P.pon(W.llevar(J.ramas[0], (s * .094, -.066, 1.786), E.eje((s * .4, .5, 1)), .075), w)
        o = np.array((s * .150, -.082, 1.752))
        for k, (dy, l) in enumerate(((-.012, .13), (.006, .18), (.024, .11))):          # strings of pearls from the skull's ends
            P.pon(M.ensarta([o + (0, dy, 0), o + (s * -.006, dy, -l * .5), o + (s * -.010, dy, -l)], (J.perla, J.perla, J.coral), lambda u: .0085 + .003 * u), w)
    # the goggles: two wooden cups with their glass and a cord round the head
    S = R.Skull()
    for s in SX:
        p, n = S.at(s * 19, 20, .012)
        G = A.hacia((0, 0, -1), n)
        t = np.linspace(0, tau, 26)
        copa = E.barrido(np.c_[.5 * np.cos(t), 0 * t, .40 * np.sin(t)], .13, .20, (0, -1, 0), 60, .1)
        P.pon(W.llevar(W.talla(copa, .040, 360, M.MADERA, (1, 0, 0), 9, 3, .3, .12), p, G, .046), w)
        P.pon(W.llevar(W.talla(E.elipsoide((0, -.04, 0), (.46, .06, .37)), .05, 90, M.VIDRIO, radio=.2), p, G, .046), w)
    q = [S.at(a, 20, .020) for a in np.r_[np.linspace(36, 180, 16), np.linspace(-180, -36, 16)[1:]]]
    P.pon(W.talla(E.barrido([S.at(a, 20, .018)[0] for a in (-9, 0, 9)], .0045), .002, 120, M.MADERA, radio=.006), w)
    P.pon(A.cinta([a for a, _ in q], [b for _, b in q], .010, M.CUERDA, r), w)


# ── The trunk ────────────────────────────────────────────────────────────────────────────────────

def corselete(P, body, Q, J, bv, r):
    """The copper corselet of the old diving dress over his collar bones: its neck ring, its rim of bolts and green where the sea ate it."""
    brazo = lambda w: sum(w[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right"))
    cob, ver = E.rgb(M.COBRE[1]), E.rgb(M.VERDIN[1])

    def tono(c):
        k = ss(.05, .8, R.noise3(c, 26, 8))[:, None]
        return (cob * 1.15) * (1 - k * .75) + ver * k * .75
    borde = lambda c: 1.318 + .9 * c[:, 0] ** 2
    o = LN.prenda("corselete", body, Q, lambda c, w: (c[:, 2] > borde(c)) & (c[:, 2] < 1.53) & (brazo(w) < .34) & (np.abs(c[:, 0]) < .165), lambda c: .017 + .006 * ss(1.44, 1.36, c[:, 2]), tono, 1.300, 1.474)
    o.data.materials.clear()
    o.data.materials.append(E.material("cobre", .42, .55, .5))
    c1 = P.fijo(Chest=1)
    bc = R.bvh_of([o, body])
    for y, k in ((-1, 9), (1, 7)):                                     # the bolts, front and back
        for x in np.linspace(-.118, .118, k):
            p, n = delante(bc, x, 1.334 + .9 * x * x, .004, y)
            P.pon(W.llevar(J.perno, p, A.hacia((0, 0, -1), n), .021), c1)
    t = np.linspace(0, tau, 41)
    aro = E.une(.003, *[E.barrido(np.c_[a * np.cos(t), -.020 + a * np.sin(t), 1.474 + dz + .014 * np.sin(t)], g, g * 1.1, n=90) for a, dz, g in ((.090, 0, .0115), (.084, .017, .0085))])
    P.pon(W.talla(aro, .0030, 1300, M.COBRE, (1, 0, 0), 80, 3, .5, .010), P.fijo(Neck=.4, Chest=.6))
    return o


def hombros(P, J, bv, encima, r, mujer):
    """A giant clam's valve on each shoulder over a smaller one, their blue lip showing; coral grown on them; straps; and a chain across his chest."""
    e = .82 if mujer else 1.0
    for s in SX:
        w = P.fijo(**{f"Scapula{LADO[s]}": .6, f"Shoulder{LADO[s]}": .4})
        for k, (p, d, ref, tam) in enumerate((((.206, .000, 1.412), (1, -.10, .10), (.10, 0, 1), .175), ((.186, -.002, 1.462), (1, -.12, .80), (-.80, 0, 1), .215))):
            G = A.hacia(-np.asarray(ref, float), d)                    # (its hinge up and in, its lip out and down)
            P.pon(W.llevar(J.concha[k], np.array(p), G, tam * e, s), w)
            P.pon(W.llevar(J.labio, np.array(p), G, tam * e, s), w)
        for k, (o, d, h) in enumerate((((.158, .036, 1.492), (.2, .5, 1), .085), ((.172, -.050, 1.488), (.5, -.5, 1), .060), ((.140, .060, 1.478), (-.1, 1, .7), .060))):
            P.pon(W.llevar(J.ramas[k % 2], o, E.eje(d), h * e, s), w)
        if mujer:                                                      # the straps of her harness, to a ring on the breastbone
            for C in ([(.160, -.050, 1.462), (.105, -.120, 1.425), (.040, -.150, 1.372), (.0, -.170, 1.345)], [(.150, .060, 1.462), (.095, .115, 1.420), (.0, .130, 1.350)]):
                q = [A.pega(bv, p, .010) for p in E.curva(C, 16)[0]]
                P.pon(W.llevar(A.cinta([p for p, _ in q], [d for _, d in q], .015, (0x1c1712, 0x5a4632), r), lado=s), P.fijo(Chest=1))
    if not mujer:
        q = [delante(encima, x, z, .012)[0] + (0, -.010 * math.sin(math.pi * i / 23), 0) for i, (x, _, z) in enumerate(E.curva([(-.135, 0, 1.425), (-.07, 0, 1.372), (.05, 0, 1.352), (.135, 0, 1.415)], 24)[0])]
        P.pon(E.cadena(q, .019, .0027, M.HIERRO), P.fijo(Chest=1))


def collares(P, J, encima, r, mujer):
    """Pearls, copper and sharks' teeth over the chest; hers with a shell of mother of pearl, his with a sawfish's tooth."""
    c = P.fijo(Chest=1)
    sobre = lambda x, z, f=.012: delante(encima, x, z, f)[0]
    g = lambda ancho, alto, bajo: [sobre(ancho * math.sin(a), bajo + (alto - bajo) * abs(math.sin(a)) ** 1.6) for a in np.linspace(-math.pi / 2, math.pi / 2, 11)]
    if mujer:
        P.pon(M.ensarta(g(.080, 1.470, 1.428), (J.perla, J.perla, J.perla, J.coral), .0120), c)
        P.pon(M.ensarta(g(.104, 1.452, 1.384), (J.perla, J.vidrio, J.perla, J.cobre), lambda u: .011 + .008 * math.sin(math.pi * u)), c)
        for x in np.linspace(-.075, .075, 9):
            P.pon(W.llevar(J.diente, sobre(x, 1.386 + 5.5 * x * x, .014), A.hacia((x * 2, -.05, -1), (0, -1, 0)), .028 - .1 * abs(x)), c)
        p = sobre(0, 1.345, .018)
        P.pon(W.llevar(J.concha[0], p + (0, 0, -.006), None, .062), c)
        P.pon(W.llevar(J.perla, p + (0, -.018, -.012), None, .022), c)
    else:
        P.pon(M.ensarta(g(.108, 1.330, 1.292), (J.cobre, J.hueso, J.hueso), .0115), c)
        for x in np.linspace(-.084, .084, 11):
            P.pon(W.llevar(J.diente, sobre(x, 1.288 + 4.6 * x * x, .014), A.hacia((x * 1.5, -.05, -1), (0, -1, 0)), .046 - .22 * abs(x)), c)


def aletas(P, J, bv, r):
    """His two great fins of bone, from the shoulder blades out and down, as a ray of the deep would fold them, and the fin of his spine."""
    w = P.fijo(Chest=1)
    u = np.linspace(0, 1, 9)
    for s in SX:
        o = A.pega(bv, (.070, .3, 1.395), .012)[0]
        codo, fin = o + (.115, .085, .050), o + (.235, .120, -.030)
        brazo = E.curva([o, codo, fin], 9)[0]
        punta = np.c_[o[0] + .16 + .40 * np.sin(u * 1.5), o[1] + .17 + .10 * u, o[2] - .74 + .74 * u ** 1.7]
        P.pon(W.llevar(M.aleta(brazo, punta, .0135, .0040, 4200, tela=.26), lado=s), w)
        P.pon(W.llevar(W.talla(E.une(.006, E.barrido([o, codo, fin], [.019, .016, .010]), E.elipsoide(codo, .022), E.barrido([codo, codo + (.03, .01, .07), codo + (.05, .05, .12)], [.013, .009, .0015])), .0034, 900, HUESO, (0, 0, 1), 70, 3, .3, .014), lado=s), w)
        P.pon(W.llevar(J.perno, o + (0, .012, 0), A.hacia((0, 0, -1), (0, 1, 0)), .040, s), w)
    b = np.array([delante([bv], 0, z, .008, 1)[0] * (0, 1, 1) for z in np.linspace(1.40, 1.16, 7)])
    f = b + np.c_[0 * u[:7], .085 + .115 * np.sin(np.linspace(.5, 2.8, 7)), .05 - .16 * np.linspace(0, 1, 7)]
    P.pon(M.aleta(b, f, .0095, .0032, 1700, tela=.45), P.fijo(Chest=.7, Back=.3))


def capa(P, J, bv, r):
    """Her cape: a lost fishing net, torn, in two falls from under the shells to the calves, with its floats, shells and
    a little coral caught in it. The tail passes between them."""
    for s in SX:
        n, m = 34, 13
        G = np.zeros((n, m, 3))
        for i in range(n):
            u = i / (n - 1)
            for j in range(m):
                v = j / (m - 1)
                x = .035 + .055 * u + v * (.165 + .20 * u ** .8)
                y = .125 + .125 * u ** .7 - .10 * v ** 2 * (1 - .4 * u) + .020 * math.sin(v * 9 + u * 3) * (.3 + u)
                G[i, j] = x, y, 1.452 - .055 * v ** 2 - 1.10 * u * (1 - .10 * v) + .012 * math.sin(v * 12)
        q = M.malla_red(G, .0021, r)
        z = np.array(q[0])[:, 2]
        k = ss(1.30, .95, z)[:, None]
        P.pon(W.llevar(q, lado=s), P.fijo(Chest=1) * (1 - k) + P.fijo(Back=.5, Hips=.5) * k)
        P.pon(W.llevar(A.cinta(G[0], np.tile((0, 1, .2), (m, 1)), .016, M.CUERDA, r, .004), lado=s), P.fijo(Chest=1))
        for i, j, que, e in ((33, 1, "b", .050), (32, 5, "b", .044), (33, 9, "b", .050), (31, 12, "b", .040), (20, 4, "c", .060), (14, 9, "p", .020), (26, 8, "c", .070), (9, 3, "p", .022), (24, 2, "p", .020), (17, 11, "r", .085), (28, 5, "r", .070), (6, 8, "p", .020)):
            g = G[i, j]
            h = ss(1.30, .95, g[2])
            H = P.fijo(Chest=1) * (1 - h) + P.fijo(Back=.5, Hips=.5) * h
            pieza, G_ = {"b": (J.boya, None), "c": (J.concha[1], A.hacia((0, 0, -1), (0, 1, 0))), "p": (J.perla, None), "r": (J.ramas[1], E.eje((.2, 1, .4)))}[que]
            P.pon(W.llevar(pieza, g + (0, .010, 0), G_, e, s), H)


def cola(P, J, bv, r, mujer):
    """The Wendigo's tail of bone: slim vertebrae from the small of the back to the shins, and at its end a shark's upright fin."""
    ver = [W.talla(E.rugosa(E.vertebra(a), .012, 9, k), .030, 330, HUESO, f=6, semilla=k, radio=.13) for k, a in enumerate((.7, .85))]
    lado, H = (-1 if mujer else 1), P.fijo(Hips=1)
    y0 = A.pega(bv, (0, .5, 1.00), 0)[0][1] + .030
    C, _ = E.curva([(0, y0 - .02, 1.075), (0, y0, 1.01), (0, y0 + .055, .92), (lado * .010, y0 + .125, .82), (lado * .040, y0 + .185, .70), (lado * .085, y0 + .255, .58), (lado * .130, y0 + .345, .50)], 240)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    x, k = 0.0, 0
    while x < d[-1] - .02:
        e = float(np.interp(x / d[-1], (0, .3, 1), (.050, .056, .026)))
        i = int(np.searchsorted(d, x + e * .5).clip(1, 238))
        P.pon(W.llevar(ver[k % 2], C[i], E.eje(C[i - 1] - C[i + 1], (1, 0, 0)), e * 1.08), H)
        x += e * .98
        k += 1
    t = C[-1] - C[-12]
    t /= np.linalg.norm(t)
    a = np.array((0, 0, 1.0)) - t * t[2]
    a /= np.linalg.norm(a)
    for g0, g1, l, m in ((.35, 1.12, .34, 6), (-1.05, -.40, .21, 5)):  # the upper lobe, longer, and the lower one
        q = np.linspace(g0, g1, m)
        b = np.array([C[-1] - t * .045 * (1 - j / (m - 1)) + a * math.copysign(.006, g0) for j in range(m)])
        f = np.array([C[-1] + (t * math.cos(w) + a * math.sin(w)) * l * (.45 + .55 * (j / (m - 1) if g0 > 0 else 1 - j / (m - 1)) ** .8) for j, w in enumerate(q)])
        P.pon(M.aleta(b, f, .0085, .0028, 1100, tela=.5), H)


# ── Hips, arms and legs ────────────────────────────────────────────────────────────────────────────

def cadena_rota(P, J, a, largo, d, w, esposa=.062):
    """A chain that hangs from a, with an open shackle at its end."""
    b = a + d * .022 + (0, 0, -largo)
    P.pon(E.cadena([a, (a + b) / 2 + d * .012, b], .021, .0029, M.HIERRO), w)
    P.pon(W.llevar(J.grillete, b + (0, 0, -esposa * .50), E.eje(d + (0, 0, .25), (0, 0, 1)) @ np.array(((0, 1, 0), (-1, 0, 0), (0, 0, 1.0))), esposa), w)


def cinto(P, J, T, r, mujer):
    """A diver's belt with its blocks of lead, a shell for a buckle, chains with their shackles broken open, and a fin of bone at each hip."""
    CY = A.CY if mujer else 0.0
    H = P.fijo(Hips=1)
    en = lambda t, z, f=.013: T.en(t, z - .020 * math.cos(t), f, CY)
    n = 84
    filas = ((.962, .008), (.967, .014), (.990, .015), (1.013, .014), (1.018, .008))
    V, K = [], []
    for z, f in filas:
        for i in range(n):
            V.append(en(tau * i / n, z, f)[0])
            K.append(E.rgb(0x7a6248 if z in (.967, 1.013) else 0x231c16) * (.8 + .3 * math.sin(i * 2.1) ** 2))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)], K), H)
    for t in (.44, .84, 1.24, 1.66, 2.10):                             # the lead
        for s in SX:
            p, d = en(s * t, .990, .024)
            P.pon(W.llevar(J.lastre, p, A.hacia((0, 0, -1), d), .050 if mujer else .056), H)
    p, d = en(0, .990, .028)
    P.pon(W.llevar(J.concha[0], p, A.hacia((0, 0, -1), d), .100 if mujer else .112), H)
    P.pon(W.llevar(J.perla if mujer else J.cobre, p + (0, -.030, -.014), None, .030), H)
    for t0, t1, h in ((.15, 1.30, .075), (-.15, -1.30, .075), (.30, 1.05, .125), (-.30, -1.05, .125)):
        t = np.linspace(t0, t1, 11)
        P.pon(E.cadena([en(a, .966 - h * math.sin(math.pi * k / 10), .022 + .006 * math.sin(math.pi * k / 10))[0] for k, a in enumerate(t)], .0165, .0022, M.HIERRO), H)
    for s in SX:
        Hm = P.fijo(**{"Hips": .7, f"Thigh{LADO[s]}": .3})
        a, d = en(s * 1.12, .962, .026)
        cadena_rota(P, J, a, .13 if s > 0 else .09, d, Hm)
        # the fin at the hip: its rays back and down
        b = np.array([en(s * t, .978, .012)[0] for t in np.linspace(1.42, 2.25, 6)])
        dd = np.array([en(s * t, .978, .012)[1] for t in np.linspace(1.42, 2.25, 6)])
        l = np.linspace(.27, .15, 6)[:, None]
        f = b + (dd * .55 + (0, .45, -.95)) * l
        P.pon(M.aleta(b, f, .0088, .0030, 1300, tela=.40), Hm)
        a, d = en(s * .62, .962, .024)
        P.pon(M.ensarta([a, a + d * .012 + (0, 0, -.08), a + d * .016 + (0, 0, -.17)], (J.perla, J.hueso, J.vidrio, J.hueso) if mujer else (J.cobre, J.hueso, J.vidrio, J.hueso), .0125), Hm)
        P.pon(W.llevar(J.diente, a + d * .016 + (0, 0, -.175), A.hacia((0, 0, -1), d), .046), Hm)


def brazos(P, J, bv, r, mujer):
    """Copper cuffs of the diving dress over a wrapped forearm, a fin of bone down its outside, the shackle still shut on each
    wrist with what is left of its chain, a ring of beads on the upper arm and bone over the knuckles."""
    c = R.coords(P.body)                                               # her arms are not where the man's are: measured, and each on its own (beside it is the hip)
    suyo = sum(P.W[f"{j}Left"] for j in ("Shoulder", "Forearm", "Hand")) > .5
    zs = np.arange(.90, 1.34, .02)
    medio = np.array([(lambda q: (q.min(0) + q.max(0)) / 2)(c[suyo & (np.abs(c[:, 2] - z) < .012)]) for z in zs])
    bv = BVHTree.FromPolygons([Vector(q) for q in c], [tuple(p.vertices) for p in P.body.data.polygons if suyo[p.vertices[0]]])
    Mi = A.Miembro(bv, lambda z: (np.interp(z, zs, medio[:, 0]), np.interp(z, zs, medio[:, 1])), zs)
    aro = lambda z, f, g, h, tonos, caras: W.talla(E.barrido([Mi.en(t, z, f)[0] for t in np.linspace(0, tau, 25)], h, g, np.array([Mi.en(t, z)[1] for t in np.linspace(0, tau, 70)]), 70, .006), .0030, caras, tonos, (1, 0, 0), 90, 3, .5, .010)
    puno, codo = aro(.958, .006, .0045, .016, M.HIERRO, 620), aro(1.088, .008, .0050, .013, M.COBRE, 620)
    placa = [W.escama(*Mi.en(t, z, .010), .050, an, al, punta=.012, borde=.005, t=.003, alto_r=4) for t, z, an, al in ((-.75, 1.040, .050, .078), (-.65, .992, .044, .066))]
    placas = [W.talla(E.une(.002, *q), .0026, 280, t, (0, 0, 1), 90, k, .4, .010) for k, (q, t) in enumerate(zip(placa, (M.COBRE, M.VERDIN)))]
    for s in SX:
        F, B, H = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Forearm", "Shoulder", "Hand"))
        P.pon(A.venda(Mi, 1.085, .930, .3, 6.0, .036, (0x2a2a26, 0x7d7a68), r, .004, s), F)
        for q in [puno, codo] + placas:
            P.pon(W.llevar(q, lado=s), F)
        for t in np.linspace(0, tau, 7)[:-1]:
            p, d = Mi.en(t, 1.088, .015)
            P.pon(W.llevar(J.perno, p, A.hacia((0, 0, -1), d), .015, s), F)
        p, d = Mi.en(-1.2, .958, .012)                                 # the broken chain of the shackle
        P.pon(W.llevar(E.cadena([p, p + d * .018 + (0, 0, -.045), p + d * .010 + (0, 0, -.100)], .0165, .0023, M.HIERRO), lado=s), F)
        z = np.linspace(.975, 1.078, 6)                                # the fin
        b = np.array([Mi.en(.70, q, .006)[0] for q in z])
        d = np.array([Mi.en(.70, q, .006)[1] for q in z])
        P.pon(W.llevar(M.aleta(b, b + (d * .85 + (0, .35, .32)) * np.linspace(.060, .165, 6)[:, None] ** 1.0 + (0, 0, .015), .0068, .0024, 900, tela=.45), lado=s), F)
        P.pon(W.llevar(M.ensarta([Mi.en(q, 1.292 + .006 * math.cos(q), .006)[0] for q in np.linspace(0, tau, 25)], (J.perla, J.hueso, J.coral, J.hueso) if mujer else (J.cobre, J.hueso, J.vidrio, J.hueso), .0135), lado=s), B)
        if not mujer:                                                  # his waves, as strips on the skin (on this body's texture so thin a line is lost)
            t = np.linspace(0, tau, 61)
            for z0, a, g in ((1.262, .0065, .0048), (1.243, .0065, .0036), (1.226, .0050, .0026)):
                q = [Mi.en(k, z0 + a * math.sin(k * 7), .0012) for k in t]
                P.pon(W.llevar(A.cinta([k for k, _ in q], [k for _, k in q], g, (0xb9b6a4, 0xd8dccb), r, .0003), lado=s), B)
        o, n = A.pega(bv, (.30, medio[0][1] - .006, .870), .006)
        for y in (-.016, 0, .016):
            P.pon(W.llevar(J.garra, o + (0, y, .012), A.hacia((.25, y * 6, -1), n), .042, s), H)


def patas(P, J, bv, r, mujer):
    """Greaves of shell and copper, a fin behind each calf, and over the bare foot a swimmer's fin of bone."""
    Mi = A.Miembro(bv, lambda z: (.106, .035), np.arange(.07, .46, .03))
    esc = []
    for k in range(6):                                                 # half rings of shell down the shin, one over the next
        z = .345 - .043 * k
        V = [Mi.en(-math.pi / 2 + a, z - .020 * math.cos(a * 1.2), .010 - .002 * abs(a))[0] for a in np.linspace(-1.30, 1.30, 9)]
        esc.append(W.talla(E.barrido(V, [.010, .022, .027, .022, .010], [.0030, .0050, .0062, .0050, .0030], np.array(Mi.en(-math.pi / 2, z)[1]), 40), .0032, 300, M.CONCHA if k % 3 else M.COBRE, (1, 0, 0), 70, k, .35, .010))
    piso = lambda x, y: np.array((x, y, max(.012, (lambda h: h[0].z if h[0] else 0)(bv.ray_cast(Vector((x, y, .11)), Vector((0, 0, -1)), .11))) + .009))
    b = np.array([piso(x, -.045 - .02 * math.cos((x - .106) * 40)) for x in np.linspace(.076, .140, 5)])
    f = np.array([(.106 + (x - .106) * 2.5, y, .012) for x, y in zip(np.linspace(.076, .140, 5), (-.262, -.300, -.314, -.302, -.268))])
    pala = E.une(.002, *[E.barrido([p, piso(p[0] + (q[0] - p[0]) * .40, -.120) + (0, 0, .004), (p + q) / 2 * (1, 1, 0) + (0, -.05, .022), q], [.0088, .0082, .0064, .0018]) for p, q in zip(b, f)],
                 *[E.barrido([(p + p1) / 2, (p + p1 + q + q1) / 4 * (1, 1, 0) + (0, -.030, .030), (p * .25 + p1 * .25 + q * .75 + q1 * .75) / 2 * (1, 1, 0) + (0, 0, .017)], [.007, .013, .012], [.0032, .0030, .0022], (0, 0, 1), 30, .004) for p, q, p1, q1 in zip(b, f, b[1:], f[1:])])
    pala = W.talla(pala, .0030, 1700, HUESO, (0, 1, 0), 70, 5, .3, .010)
    for s in SX:
        S, F = P.fijo(**{f"Shin{LADO[s]}": 1}), P.fijo(**{f"Foot{LADO[s]}": 1})
        P.pon(A.venda(Mi, .392, .100, 0, 6.5, .056, (0x1c1e1c, 0x4c4c42), r, .0035, s), S)
        for q in esc:
            P.pon(W.llevar(q, lado=s), S)
        p, d = Mi.en(-math.pi / 2, .398, .012)
        P.pon(W.llevar(J.concha[0], p, A.hacia((0, 0, -1), d), .098, s), S)
        P.pon(W.llevar(J.labio, p, A.hacia((0, 0, -1), d), .098, s), S)
        P.pon(A.venda(Mi, .402, .400, 0, 1.05, .014, (0x231c16, 0x7a6248), r, .010, s), S)
        z = np.linspace(.360, .150, 7)
        q = [Mi.en(1.25, k, .004) for k in z]
        b_ = np.array([k[0] for k in q])
        P.pon(W.llevar(M.aleta(b_, b_ + (np.array([k[1] for k in q]) + (0, 0, -.55)) * np.array([.12, .15, .16, .15, .125, .10, .07])[:, None], .0080, .0028, 1200, tela=.42), lado=s), S)
        P.pon(W.llevar(pala, lado=s), F)
        P.pon(W.llevar(A.cinta([Mi.en(t, .085 + .012 * math.cos(t), .006)[0] for t in np.linspace(0, tau, 24)], [Mi.en(t, .085)[1] for t in np.linspace(0, tau, 24)], .016, (0x231c16, 0x7a6248), r), lado=s), F)


def persona(mujer):
    """The whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    ID = "mar-ella" if mujer else "mar-el"
    Q.PERSONAS[ID] = L.CARAS[ID]
    body, eyes, teeth = L.desnudo(ID)
    T, P, r, J = W.Torso(body), W.Percha(body, Q), np.random.default_rng(97 if mujer else 71), Piezas(mujer)
    P.body = body
    bv = R.bvh_of([body])[0]
    tela = ropa(body, Q, mujer)
    ribetes(P, tela, r, mujer)
    pelo = melena(r, mujer)
    (corona if mujer else casco)(P, J, r)
    if not mujer:
        tela.append(corselete(P, body, Q, J, bv, r))
    encima = R.bvh_of([body] + tela[1:])                               # what a necklace may lie on
    sin = os.environ.get("WENDIGO_SIN", "").split(",")                 # to look at one part sooner: the pieces to leave out
    for f, a in ((hombros, (P, J, bv, encima, r, mujer)), (collares, (P, J, encima, r, mujer)), (capa if mujer else aletas, (P, J, bv, r)), (cola, (P, J, bv, r, mujer)), (cinto, (P, J, T, r, mujer)),
                 (brazos, (P, J, bv, r, mujer)), (patas, (P, J, bv, r, mujer))):
        if f.__name__ not in sin:
            f(*a)
    print("PIEZAS", P.cuenta)
    traje = P.malla("traje", E.material("traje", .58, 0, .3))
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
