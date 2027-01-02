"""The two Wendigos of the underground oasis in their human form (Berón, 2026-12-28). There is no sheet of them: the design
is ours, provisional, on his sheets of the two colossal commanders they are born from; docs/design/jefes-finales.md «En el
santuario subterráneo» says what each thing is and where it is from.

    python3 tools/blender/lamina_oasis.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/oasishombre.glb      # (or oasismujer)

A man and a woman of mixed blood, Brazilians, in shorts and a short top. He, of the colossal of water: a caiman's skull with
gills and a crown of water, leaves of glass that fall from his back like its canopy, globes that drip, a druse of blue
tourmaline on each leg. She, of the colossal of fire: a jaguar's skull with a crest of petals and flames, petals that rise
from her back, lanterns, plates of basalt cracked with embers. Both, the colossals' pierced bone for armour, a belt of golden
grass, broken shackles, half of one same disc on the breast, and the Wendigo's tail of bone.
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
import lamina_mar as LM
import lamina_nubes as LN
import lamina_wendigo as W
import lamina_wendigo_ella as A
import mar_piezas as M
import oasis_piezas as O
import personas_lamina as L
import ropa_lamina as R
from oasis_piezas import HUESO, ORO, SX, tau
from pelo_lamina import hair
from ropa_lamina import ss

LADO = A.LADO
TELA = {True: 0x4a1030, False: 0x16304f}
ID, PELO, EMITE = "oasis", {True: (0x1c0e08, 0x6b3214), False: (0x0d0907, 0x24160f)}, {True: 0xff6a10, False: 0x18a8d8}      # whose faces, the roots and the locks of their hair, and their light (lamina_tierra.py has its own)
TOP = {True: 1.386, False: 1.400}                                      # how high the top comes


# ── Their faces and their skin ───────────────────────────────────────────────────────────────────

def pintar(mujer):
    def f(x, y, z, over, L_):
        """Freckles over the nose and the cheeks: many on her, a few on him."""
        ax = np.abs(x)
        cara = (y < -.06) & (ax < .075) & (z > 1.565) & (z < 1.68)
        r = np.random.default_rng(12 if mujer else 5)
        m = 0 * x
        for _ in range(150 if mujer else 60):
            u, v = r.normal(0, .030), 1.622 + r.normal(0, .013)
            g = r.uniform(.0007, .0015)
            c = np.abs(x - u) + np.abs(z - v) < .006
            m[c] = np.maximum(m[c], np.exp(-(((x[c] - u) ** 2 + (z[c] - v) ** 2) / g ** 2)))
        over(m * cara, 0x6d3416 if mujer else 0x4a2614, .55 if mujer else .40)
    return f


# Of three continents: brown skin and light eyes, a broad nose and full lips under high cheekbones (and no two of them alike).
_el, _ella = L.CARAS["wendigo"], L.CARAS["wendigo-ella"]
L.CARAS["oasis-el"] = dict(
    _el, skin=0x8f5a38, eyes=0x6f8a4a, irisDeg=29, pupilDeg=11, eyeWhite=(.80, .77, .73), waistIn=.10, neckSlim=.12, robust=-.012, muscle=.004, raiz=lambda X, Y, Z: np.zeros(X.shape), rootColor=0x120b08,
    lipColor=0x85463a, lipAlpha=.64, lipUp=.0104, lipLo=.0138, mouthLine=.45, browColor=0x150e0a, browThick=.0054, browArch=.55, browSlope=.0045, creaseA=.5, lidShade=.35, blush=.12, blushColor=0x9a4a30,
    face=_el["face"][3:] + [("move", "cheek", (.020, .034, .016), (.0030, -.0022, .0014), (.010, 0, .002)), ("scale", "jaw", (.05, .08, .05), (.93, 1, 1), (-.062, 0, 0)), ("scale", "nose_tip", (.016, .016, .012), (1.16, 1, 1), (0, .004, 0)),
                            ("move", "mouth", (.030, .014, .012), (0, -.0014, 0))])
L.RETOQUES["oasis-el"] = dict(
    L.RETOQUES["wendigo"], ojos=1.05, contorno=((1.520, 1), (1.538, .98), (1.553, .90), (1.566, .92), (1.580, .96), (1.600, .99), (1.620, 1)),
    nariz=((1.594, 1), (1.602, 1.16), (1.609, 1.24), (1.616, 1.10), (1.624, .94), (1.636, .86), (1.648, .92), (1.660, 1)))
L.CARAS["oasis-ella"] = dict(
    _ella, skin=0xb67a4e, eyes=0xa8752c, irisDeg=29, pupilDeg=11, eyeWhite=(.82, .79, .75), waistIn=.08, robust=-.006, lipCurve=.0016, lipColor=0xa44a3e, lipAlpha=.70, browColor=0x2a160c, browThick=.0036, browArch=.95, browSlope=.0010,
    eyeShadow=.10, shadowColor=0x4a2416, blush=.20, blushColor=0xc0583a, creaseA=.45,
    face=_ella["face"][:-3] + [("move", "cheek", (.020, .034, .015), (.0024, -.0022, .0012), (.010, 0, .002)), ("scale", "nose_tip", (.016, .016, .012), (1.12, 1, 1), (0, .004, 0))])
if "wendigo-ella" in L.RETOQUES:
    L.RETOQUES["oasis-ella"] = dict(L.RETOQUES["wendigo-ella"])
for _i, _m in (("oasis-el", False), ("oasis-ella", True)):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=pintar(_m))     # (paint_skin asks each sheet's module for its marks)


class Piezas:
    """The small pieces, sculpted once and copied; and the tones of each: his leaves and water, or her petals and fire."""

    def __init__(self, mujer):
        self.hoja, self.luz = (O.PETALO, O.FUEGO) if mujer else (O.HOJA, O.AGUA)
        self.piedra = O.TOPACIO if mujer else O.TURMALINA
        self.gema, self.oro, self.hueso = M.cuenta(self.piedra), M.cuenta(ORO), M.cuenta(HUESO)
        self.orbe, self.gota, self.garras = O.bola(self.luz if not mujer else O.FUEGO[::-1]), O.gota(self.luz), O.garras_orbe()
        self.ojo = W.talla(E.elipsoide((0, 0, 0), .5), .09, 260, self.luz if not mujer else O.FUEGO[::-1], f=4, mancha=0, radio=.3)
        self.diente, self.grillete = O.diente(), M.grillete(420)
        self.garra = W.talla(W.garra(1, .15), .03, 190, HUESO, f=8, radio=.1)
        self.drusas = [O.drusa(k, 9, self.piedra) for k in range(2)]
        self.loto = O.loto() if mujer else None


def colgar(P, B, J, p, e, w, hilo=.09, lado=1):
    """A globe of light of size e that hangs from p in its fingers of bone, and what drips from it."""
    c = np.asarray(p, float) - (0, 0, 1.12 * e)
    P.pon(W.llevar(J.garras, c, None, e, lado), w)
    B.pon(W.llevar(J.orbe, c, None, e * .96, lado), w)
    B.pon(W.llevar(J.gota, c - (0, 0, e * .45), None, hilo, lado), w)


# ── Cloth ──────────────────────────────────────────────────────────────────────────────────────────

def ropa(body, Q, mujer):
    """The shorts and the short top: all the cloth they wear."""
    brazo = lambda w: sum(w[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right"))
    tono = lambda c: np.tile(E.rgb(TELA[mujer]), (len(c), 1))
    corto = LN.prenda("corto", body, Q, lambda c, w: (c[:, 2] > .73) & (c[:, 2] < 1.03) & (brazo(w) < .3), lambda c: .0055 + .010 * ss(.86, .76, c[:, 2]), tono, .755, 1.005)
    top = LN.prenda("pupera", body, Q, lambda c, w: (c[:, 2] > 1.17) & (c[:, 2] < 1.43) & (brazo(w) < .45), lambda c: .0050 + 0 * c[:, 0], tono, 1.208, TOP[mujer])
    return [corto, top]


# ── Hair ─────────────────────────────────────────────────────────────────────────────────────────

def melena(r, mujer):
    """Curls: his, dark, to the jaw; hers, a great mane of copper brown over the shoulders."""
    S = R.Skull()
    S.close, S.slack = .1, .004
    K = []
    c0 = np.array((0, -.020, 0))

    def rizo(th, el, sale, z1, radio, paso, w):
        """A lock that leaves the head at (th, el), falls `sale` off it to the height z1, and curls round its own line."""
        p, n = S.at(th, el, .004)
        t = math.radians(th)
        d = np.array((math.sin(t), -math.cos(t), 0))
        q = [p, p + n * sale * .55 + (0, 0, .012)]
        a = c0 + d * (.095 + sale)
        z = q[1][2]
        for k in (.35, .7, 1):
            q.append(np.array((a[0], a[1], z + (z1 - z) * k)) + d * .018 * math.sin(k * 3))
        L_ = sum(np.linalg.norm(np.subtract(u, v)) for u, v in zip(q, q[1:]))
        m = int(np.clip(L_ / paso * 4.8, 9, 28))
        C, s = E.curva(q, m)
        T, X, N = E.marcos(C, np.c_[(C - c0)[:, :2], 0 * s + .02])
        f = r.uniform(0, tau) + s * L_ / paso * tau
        g = radio * np.minimum(1, s * 5)
        C = C + X * (np.cos(f) * g)[:, None] + N * (np.sin(f) * g)[:, None]
        K.append((C, N * np.sin(f)[:, None] + X * np.cos(f)[:, None], w, .0032))      # (a ringlet: the lock lies flat round its line)
    n = 220 if mujer else 190
    for i in range(n):
        th = r.uniform(62, 298)
        atras = abs(th - 180) < 82
        el = r.uniform(2, 84)
        if mujer:
            rizo(th, el, r.uniform(.045, .105), r.uniform(1.30, 1.56) if atras else r.uniform(1.36, 1.56), r.uniform(.010, .0145), r.uniform(.034, .046), r.uniform(.009, .0135))
        else:
            rizo(th, el, r.uniform(.020, .050), r.uniform(1.47, 1.62) if atras else r.uniform(1.55, 1.64), r.uniform(.0085, .012), r.uniform(.030, .040), r.uniform(.009, .013))
    for i in range(34):                                                # over the brow, under the skull
        th = r.uniform(-62, 62)
        rizo(th, r.uniform(48, 70), r.uniform(.008, .020), r.uniform(1.700, 1.722) if abs(th) < 34 else r.uniform(1.60, 1.69), .007, .030, r.uniform(.007, .010))
    base = R.scalp(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (42, 40, 32, 10, -10, -18, -50)), R.material("pelo-raiz", PELO[mujer][0], .9), .004)
    pelo = [base, hair("pelo", K, PELO[mujer][1], .58, 5, 4.2, 4.0)]
    for o in pelo:
        g = o.vertex_groups.new(name="Head")
        g.add(list(range(len(o.data.vertices))), 1, "REPLACE")
    return pelo


# ── The head ─────────────────────────────────────────────────────────────────────────────────────

def casco(P, B, J, r):
    """His helmet: the caiman's skull over his brow, water in its orbits, three gills of bone and water at each side, and the
    colossal's crown of water over it."""
    w = P.fijo(Head=1)
    k = np.array((.62, .41, .62))
    G = E.eje((0, -.02, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * k) + (0, -.030, 1.752)
    P.pon(W.llevar(O.craneo_caiman(.0095, 6200, J.diente), (0, -.030, 1.752), G, k), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .112, -.075, .125)), None, .030), w)
        for j, (z, a, l) in enumerate(((1.772, .75, .20), (1.735, .30, .22), (1.698, -.12, .17))):      # the gills
            o = np.array((s * .108, .030 + .008 * j, z))
            d = np.array((s * math.cos(a), .42, math.sin(a) + .10))
            C = E.curva([o, o + d * l * .5 + (0, 0, -.010), o + d * l + (0, 0, .020)], 12)[0]
            P.pon(O.hilo(C, .0090, .0028, HUESO, 6), w)
            for i in range(2, 12):
                for q in SX:
                    v = np.array((0, .35, 1.0)) * q + d * .7
                    v /= np.linalg.norm(v)
                    e = .050 * math.sin(math.pi * (.18 + .70 * i / 11))
                    B.pon(O.lengua([C[i], C[i] + v * e * .55 + d * .006, C[i] + v * e + d * .020], (s * .3, -1, 0), .0052, J.luz, 5), w)
    for x, y, d, l in ((0, .035, (0, .25, 1), .20), (.045, .030, (.35, .28, 1), .17), (-.045, .030, (-.35, .28, 1), .17), (.080, .020, (.80, .30, .9), .13), (-.080, .020, (-.80, .30, .9), .13)):
        for q in O.ramas((x, y, 1.812 - abs(x) * .35), d, l, .0095, r, J.luz, 2):
            B.pon(q, w)


def corona(P, B, J, r):
    """Her crown: the jaguar's skull over her brow, embers in its orbits, and behind it a crest of petals and flames; a lily at
    each temple and a lantern hanging from it."""
    w = P.fijo(Head=1)
    e, c = .58, np.array((0, -.016, 1.812))
    G = E.eje((0, .20, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * e) + c
    P.pon(W.llevar(O.craneo_jaguar(.0105, 5600, J.diente), c, G, e), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .118, -.150, .060)), None, .036), w)
    # the petals of the lily, swept back from the skull as the colossal's canopy is: up, out and over, their tips hanging
    for a, l, y in ((0, .30, .0), (.62, .28, .0), (-.62, .28, .0), (1.22, .25, -.01), (-1.22, .25, -.01), (.32, .20, .05), (-.32, .20, .05)):
        d = np.array((math.sin(a), .0, math.cos(a)))
        o = np.array((0, .060 + y, 1.795)) + d * (.080, 0, .060)
        P.pon(O.petalo([o, o + d * l * .34 + (0, .070, .010), o + d * l * .52 + (0, .165, .0), o + d * l * .50 + (0, .250, -.075)], d * .8 + (0, -.4, .3), .052, J.hoja, .0026, 5, .30), w)
    for a, l in ((.18, .20), (-.18, .20), (.55, .18), (-.55, .18), (.94, .15), (-.94, .15), (0, .22)):
        d = np.array((math.sin(a), .10, math.cos(a)))
        o = np.array((0, .045, 1.815)) + d * (.075, 0, .040)
        q = np.array((math.cos(a), 0, -math.sin(a))) * r.uniform(-.02, .02)
        B.pon(O.lengua([o, o + d * l * .4 + q, o + d * l * .75 - q, o + d * l + q], (0, -1, 0), .017, J.luz), w)
    for s in SX:
        o, n = np.array((s * .142, -.074, 1.728)), np.array((s * .8, -.75, .1))
        for q, D in zip(J.loto, (P, B)):
            D.pon(W.llevar(q, o, A.hacia((0, 0, -1), n), .088), w)
        P.pon(E.cadena([o + (0, .010, -.02), o + (s * .006, .012, -.075)], .0125, .0017, (0x3a1c04, 0xb07a24, 0xffe08a)), w)
        colgar(P, B, J, o + (s * .006, .012, -.070), .024, w, .055)


# ── The trunk ────────────────────────────────────────────────────────────────────────────────────

def pechera(P, B, J, bv, encima, r, mujer):
    """The colossals' pierced bone over the collar bones, front and back, the light of their trunk behind it, and in its
    middle the half of the disc each one has."""
    c = P.fijo(Chest=1)
    for lado, dz in ((-1, 0), (1, .012)):
        def mapa(u, v):
            x = (u - .5) * (.262 - .05 * v)
            return LM.delante(encima, x, 1.312 + dz + .118 * v + 1.9 * x * x * (1 - v) + .9 * x * x * v, .0065, lado)[0]
        P.pon(O.calado(mapa, 7, 4, .0058, .0027, 3600, 3 if mujer else 8), c)
    for x in np.linspace(-.105, .105, 13):                             # the light that runs behind the bone
        a = [LM.delante(encima, x + .006 * math.sin(k * 2.2 + x * 60), 1.325 + 1.9 * x * x + .095 * k / 7, .0030)[0] for k in range(8)]
        B.pon(O.hilo(a, .0022, .0010, J.luz), c)
    p, n = LM.delante(encima, 0, 1.352, .036)
    G = A.hacia((0, 0, 1 if mujer else -1), (0, -1, .1))               # (hers is his, turned half round)
    P.pon(W.llevar(O.media(J.piedra), p, G, .094), c)
    t = np.linspace(0, tau, 40)
    P.pon(O.soga(p + np.c_[.051 * np.cos(t), 0 * t, .051 * np.sin(t)], .0040), c)
    g = lambda ancho, alto, bajo, f=.012: [LM.delante(encima, ancho * math.sin(a), bajo + (alto - bajo) * abs(math.sin(a)) ** 1.6, f)[0] for a in np.linspace(-math.pi / 2, math.pi / 2, 13)]
    P.pon(O.soga(E.curva(g(.090, 1.472, 1.405), 60)[0], .0036), c)
    P.pon(M.ensarta(g(.080, 1.482, 1.434), (J.gema, J.hueso, J.oro, J.hueso), .0118), c)


def hombros(P, B, J, r, mujer):
    """A cap of pierced bone on each shoulder under three leaves: his fall over it like the canopy, a globe at two of their
    tips; hers rise like flames over a row that covers."""
    e = .90 if mujer else 1.0
    c = np.array((.186 if mujer else .196, .0, 1.412))

    def casquete(u, v):
        a, b = (u - .5) * 3.6, .05 + v * 1.25
        d = np.array((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b)))
        return c + d * np.array((.088, .088, .092)) * e
    cap = O.calado(casquete, 7, 4, .0066, .0030, 2600, 5)
    baja = [((.135, y0, 1.492), (.215 + dx, y1, 1.502), (.285 + dx, y2, 1.440), (.318 + dx, y3, 1.335)) for y0, y1, y2, y3, dx in ((-.030, -.070, -.110, -.120, -.030), (.040, .080, .120, .135, -.030), (.0, .0, .005, .010, .0))]
    sube = [((.140, y0, 1.480), (.215, y1, 1.492), (.275 + dx, y2, 1.560), (.292 + dx, y3, 1.665)) for y0, y1, y2, y3, dx in ((-.020, -.060, -.085, -.080, -.020), (.045, .085, .110, .115, -.015), (.012, .014, .015, .010, .020))]
    hojas = [O.petalo(q, (.4, 0, 1), .056 * e, J.hoja, .0030, 5, .35) for q in baja]
    if mujer:
        hojas += [O.petalo(q, (-.45, -1, .2), .044, J.hoja, .0028, 5, .30) for q in sube]
    for s in SX:
        w = P.fijo(**{f"Scapula{LADO[s]}": .6, f"Shoulder{LADO[s]}": .4})
        P.pon(W.llevar(cap, lado=s), w)
        for q in hojas:
            P.pon(W.llevar(q, lado=s), w)
        if mujer:
            for y, l in ((-.035, .10), (.010, .13), (.055, .10)):
                B.pon(W.llevar(O.lengua([(.165, y, 1.490), (.195, y, 1.490 + l * .5), (.190, y + .01, 1.490 + l * .8), (.215, y, 1.490 + l)], (0, -1, 0), .013, J.luz), lado=s), w)
        else:
            for q in baja[:2]:
                colgar(P, B, J, np.array(q[-1]) * (s, 1, 1), .034, w, .075)


def espalda(P, B, J, bv, r, mujer):
    """The canopy on their backs: three leaves to a side on stalks of bone. His fall to the calves, one tier under the other,
    and drip; hers rise and arch, a lantern at the tip of each. Put side by side, one's fill the other's hollows."""
    c = P.fijo(Chest=1)
    y0 = A.pega(bv, (.06, .5, 1.36), 0)[0][1]
    if mujer:
        H = [(((.050, 0, 1.405), (.170, .085, 1.620), (.330, .125, 1.700), (.470, .125, 1.560), (.520, .105, 1.330)), .105, .042, c), (((.050, .004, 1.330), (.180, .100, 1.440), (.330, .145, 1.420), (.425, .140, 1.210)), .088, .036, c),
             (((.045, .006, 1.255), (.150, .095, 1.270), (.260, .135, 1.170), (.310, .125, .985)), .074, .030, P.fijo(Chest=.7, Back=.3))]
    else:
        H = [(((.050, 0, 1.405), (.170, .080, 1.485), (.310, .125, 1.400), (.400, .125, 1.190), (.405, .100, .960)), .112, .046, c), (((.050, .004, 1.320), (.150, .100, 1.340), (.260, .150, 1.190), (.310, .150, .960), (.300, .125, .740)), .098, .040, c),
             (((.040, .006, 1.225), (.105, .100, 1.215), (.170, .165, 1.030), (.190, .180, .780), (.170, .160, .540)), .084, .034, P.fijo(Chest=.5, Back=.5))]
    for C, a, e, w in H:
        C = np.array(C) + (0, y0 - .005, 0)
        q = O.petalo(C, (.35, 1, .55 if mujer else .25), a, J.hoja, .0044, 7, .28, 20, 9, perfil=(.10, .55, 1, .80, .02))
        t = W.talla(E.rugosa(E.barrido([C[0], (C[0] + C[1]) / 2 + (0, .005, .01), C[1]], [.017, .013, .008]), .0008, 160, 2), .0036, 240, HUESO, radio=.012)
        for s in SX:
            P.pon(W.llevar(q, lado=s), w)
            P.pon(W.llevar(t, lado=s), w)
            colgar(P, B, J, C[-1] * (s, 1, 1), e, w, .10 if mujer else .17)
    z = np.linspace(1.44, 1.16, 7)                                     # the light down the spine, between bars of bone
    b = [LM.delante([bv], 0, k, .010, 1)[0] * (0, 1, 1) for k in z]
    B.pon(O.hilo(E.curva(b, 24)[0], .0055, .0035, J.luz, 5), c)
    v = W.talla(E.rugosa(E.vertebra(.8), .012, 9, 2), .034, 260, HUESO, f=6, radio=.13)
    for k in range(7):
        P.pon(W.llevar(v, b[k] + (0, .006, 0), None, .050), P.fijo(Chest=1) if z[k] > 1.27 else P.fijo(Chest=.5, Back=.5))


def cola(P, B, J, bv, r, mujer):
    """The Wendigo's tail of bone: his ends as the caiman's, in a crest of leaves with a druse at its root; hers in a bud of petals with a flame in it."""
    ver = [W.talla(E.rugosa(E.vertebra(a), .012, 9, k), .030, 330, HUESO, f=6, semilla=k, radio=.13) for k, a in enumerate((.7, .85))]
    lado, H = (-1 if mujer else 1), P.fijo(Hips=1)
    y0 = A.pega(bv, (0, .5, 1.00), 0)[0][1] + .030
    C, _ = E.curva([(0, y0 - .02, 1.075), (0, y0, 1.01), (0, y0 + .055, .92), (lado * .010, y0 + .125, .82), (lado * .040, y0 + .185, .70), (lado * .085, y0 + .255, .58), (lado * .130, y0 + .345, .50)], 240)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    x, k = 0.0, 0
    while x < d[-1] - .02:
        e = float(np.interp(x / d[-1], (0, .3, 1), (.050, .056, .028)))
        i = int(np.searchsorted(d, x + e * .5).clip(1, 238))
        P.pon(W.llevar(ver[k % 2], C[i], E.eje(C[i - 1] - C[i + 1], (1, 0, 0)), e * 1.08), H)
        x += e * .98
        k += 1
    f = C[-1]
    t = C[-1] - C[-12]
    t /= np.linalg.norm(t)
    a = np.array((0, 0, 1.0)) - t * t[2]
    a /= np.linalg.norm(a)
    if mujer:
        x = np.cross(t, a)
        for k in range(6):
            v = a * math.cos(tau * k / 6) + x * math.sin(tau * k / 6)
            P.pon(O.petalo([f - t * .01, f + t * .06 + v * .045, f + t * .14 + v * .060, f + t * .22 + v * .035], v, .036, J.hoja, .0024, 4, -.3), H)
        for v, l in ((a, .27), (x, .21), (-x, .21), (-a, .18)):
            B.pon(O.lengua([f, f + t * l * .4 + v * .016, f + t * l * .75 - v * .008, f + t * l + v * .012], x + a, .020, J.luz), H)
    else:
        for i, l in zip((200, 214, 228, 239), (.080, .115, .150, .185)):
            for s, m in ((1, 1), (-1, .62)):
                v = a * s + t * (1.1 + .3 * (i > 235))
                v /= np.linalg.norm(v)
                P.pon(O.petalo([C[i], C[i] + v * l * m * .5 + t * .01, C[i] + v * l * m], (1, .1, 0), .026, J.hoja, .0022, 3, .1, 9, 5), H)
        P.pon(W.llevar(J.drusas[0], C[190], E.eje(a), .060), H)
        colgar(P, B, J, f + t * .02, .030, H, .07)


# ── Hips, arms and legs ────────────────────────────────────────────────────────────────────────────

def cinto(P, B, J, T, r, mujer):
    """A belt of golden grass, coil over coil; for its buckle a small skull of their beast on a coiled disc; leaves over the
    hips, chains with their shackles broken open and strings of stones."""
    CY = A.CY if mujer else 0.0
    H = P.fijo(Hips=1)
    en = lambda t, z, f=.013: T.en(t, z - .020 * math.cos(t), f, CY)
    for z, g in ((.963, .0062), (.976, .0070), (.990, .0074), (1.004, .0070), (1.017, .0062)):
        P.pon(O.soga([en(t, z, .008)[0] for t in np.linspace(0, tau, 90)], g), H)
    for t in np.linspace(.42, tau - .42, 13):
        p, d = en(t, .990, .018)
        P.pon(W.llevar(J.gema, p, A.hacia((0, 0, -1), d), np.array((.018, .012, .024))), H)
    p, d = en(0, .990, .022)
    P.pon(W.llevar(O.mandala(), p, A.hacia((0, 0, -1), d), .118), H)
    k = O.craneo_jaguar(.030, 900, J.diente) if mujer else O.craneo_caiman(.030, 900, J.diente)
    G = A.hacia((0, -.45, -1), (0, -1, 0)) @ E.eje((0, -1, .25), (1, 0, 0))   # (its snout down, its crown to the front)
    P.pon(W.llevar(k, p + (0, -.016, .012), G, .150 if mujer else .125), H)
    for s in SX:
        Hm = P.fijo(**{"Hips": .6, f"Thigh{LADO[s]}": .4})
        for t, l, a in ((.62, .19, .040), (1.05, .24, .046), (1.50, .27, .048), (1.95, .25, .046), (2.42, .21, .042)):
            o, d = en(s * t, .962, .014)
            if mujer:                                                  # hers flare at the end, his close on the thigh
                q = [o, o + d * .030 + (0, 0, -l * .45), o + d * .058 + (0, 0, -l * .82), o + d * .100 + (0, 0, -l * .96)]
            else:
                q = [o, o + d * .034 + (0, 0, -l * .40), o + d * .044 + (0, 0, -l * .80), o + d * .030 + (0, 0, -l * 1.08)]
            P.pon(O.petalo(q, d, a, J.hoja, .0028, 4, .30, 11, 5), Hm)
        a, d = en(s * .33, .958, .024)
        P.pon(M.ensarta([a, a + d * .012 + (0, 0, -.07), a + d * .014 + (0, 0, -.15)], (J.gema, J.oro, J.hueso, J.oro), .0125), Hm)
        P.pon(W.llevar(J.diente, a + d * .014 + (0, 0, -.158), A.hacia((0, 0, -1), d), .044), Hm)
        a, d = en(s * 1.28, .962, .050)
        LM.cadena_rota(P, J, a, .15 if s > 0 else .11, d, Hm)
        t = np.linspace(.22, 1.25, 11)
        P.pon(E.cadena([en(s * a, .958 - .085 * math.sin(math.pi * i / 10), .026 + .022 * math.sin(math.pi * i / 10))[0] for i, a in enumerate(t)], .0165, .0022, O.HIERRO), H)


def brazos(P, B, J, bv, r, mujer):
    """A sleeve of pierced bone over each forearm with its light under it, a leaf from the elbow, the shackle still shut on the
    wrist with what is left of its chain, a coil of grass with a stone on the upper arm and claws over the knuckles."""
    c = R.coords(P.body)                                               # (their arms measured, and each on its own: beside it is the hip)
    suyo = sum(P.W[f"{j}Left"] for j in ("Shoulder", "Forearm", "Hand")) > .5
    zs = np.arange(.90, 1.34, .02)
    medio = np.array([(lambda q: (q.min(0) + q.max(0)) / 2)(c[suyo & (np.abs(c[:, 2] - z) < .012)]) for z in zs])
    bv = BVHTree.FromPolygons([Vector(q) for q in c], [tuple(p.vertices) for p in P.body.data.polygons if suyo[p.vertices[0]]])
    Mi = A.Miembro(bv, lambda z: (np.interp(z, zs, medio[:, 0]), np.interp(z, zs, medio[:, 1])), zs)
    aro = lambda z, f, n=40: [Mi.en(t, z, f)[0] for t in np.linspace(0, tau, n)]
    manga = O.calado(lambda u, v: Mi.en(tau * u, .962 + .122 * v, .0070)[0], 9, 5, .0050, .0025, 3000, 6)
    hoja = [Mi.en(.35, 1.075, .008)[0]]
    d = Mi.en(.35, 1.075)[1]
    hoja += [hoja[0] + d * k + (0, y, z) for k, y, z in (((.050, .020, .045), (.075, .040, .110), (.070, .055, .175)) if mujer else ((.050, .025, .020), (.080, .045, -.045), (.078, .050, -.125)))]
    hoja = O.petalo(hoja, d + (0, .5, .2), .036, J.hoja, .0026, 5, .3)
    for s in SX:
        F, S, H = (P.fijo(**{f"{j}{LADO[s]}": 1}) for j in ("Forearm", "Shoulder", "Hand"))
        P.pon(W.llevar(manga, lado=s), F)
        P.pon(W.llevar(hoja, lado=s), F)
        for z in (.958, 1.088):
            P.pon(W.llevar(O.soga(aro(z, .008), .0052), lado=s), F)
        for k in range(5):
            a = tau * k / 5 + .4
            B.pon(W.llevar(O.hilo([Mi.en(a + .5 * math.sin(q * 5 + k), .965 + .115 * q, .0030)[0] for q in np.linspace(0, 1, 10)], .0022, .0012, J.luz), lado=s), F)
        P.pon(W.llevar(W.talla(E.barrido(aro(.944, .007, 25), .011, .0045, np.array([Mi.en(t, .944)[1] for t in np.linspace(0, tau, 70)]), 70, .006), .0030, 520, O.HIERRO, (1, 0, 0), 90, 3, .5, .010), lado=s), F)
        p, q = Mi.en(-1.2, .944, .012)
        P.pon(W.llevar(E.cadena([p, p + q * .018 + (0, 0, -.045), p + q * .010 + (0, 0, -.095)], .0165, .0023, O.HIERRO), lado=s), F)
        for z in (1.262, 1.273):
            P.pon(W.llevar(O.soga(aro(z, .006), .0052), lado=s), S)
        p, q = Mi.en(-.7, 1.268, .012)
        P.pon(W.llevar(J.gema, p, A.hacia((0, 0, -1), q), .026, s), S)
        o, n = A.pega(bv, (.30, medio[0][1] - .006, .870), .006)
        for y in (-.016, 0, .016):
            P.pon(W.llevar(J.garra, o + (0, y, .012), A.hacia((.25, y * 6, -1), n), .042, s), H)


def patas(P, B, J, bv, r, mujer):
    """Greaves: his of pierced bone with a druse of tourmaline behind the calf; hers of basalt, embers in its cracks and a lily
    on the knee. Over the bare foot, roots of bone that end in claws."""
    Mi = A.Miembro(bv, lambda z: (.106, .035), np.arange(.07, .46, .03))
    pi2 = math.pi / 2
    piezas, luces = [], []
    if mujer:
        for k in range(6):                                             # the plates, one over the next, and the fire between
            z = .350 - .046 * k
            V = [Mi.en(-pi2 + a, z - .016 * math.cos(a * 1.2) + r.uniform(-.004, .004), .012 - .002 * abs(a))[0] for a in np.linspace(-1.75, 1.75, 11)]
            piezas.append(W.talla(E.rugosa(E.barrido(V, [.012, .021, .025, .021, .012], [.0035, .0058, .0072, .0058, .0035], np.array(Mi.en(-pi2, z)[1]), 40), .0016, 95, k), .0033, 380, O.BASALTO, (0, 0, 1), 60, k, .3, .010))
            luces.append(O.hilo([Mi.en(-pi2 + a, z - .024 - .016 * math.cos(a * 1.2) + .003 * math.sin(a * 9 + k), .0085)[0] for a in np.linspace(-1.7, 1.7, 22)], .0050, .0050, (O.FUEGO[1],) * 3))
    else:
        piezas.append(O.calado(lambda u, v: Mi.en(-pi2 + (u - .5) * 4.4, .105 + .262 * v, .0085)[0], 7, 8, .0060, .0029, 4200, 9))
        luces += [O.hilo([Mi.en(-pi2 + a + .25 * math.sin(q * 7 + a * 3), .110 + .25 * q, .0035)[0] for q in np.linspace(0, 1, 14)], .0026, .0014, J.luz) for a in np.linspace(-1.7, 1.7, 7)]
        for z, a, e in ((.300, 1.05, .085), (.245, 1.30, .070), (.190, 1.05, .055), (.330, 1.75, .062)):
            p, d = Mi.en(a, z, .002)
            piezas.append(W.llevar(J.drusas[e < .07], p, E.eje(d + (0, 0, .75)), e))
    piso = lambda x, y: np.array((x, y, max(.012, (lambda h: h[0].z if h[0] else 0)(bv.ray_cast(Vector((x, y, .11)), Vector((0, 0, -1)), .11))) + .008))
    raiz = []
    for k, x in enumerate(np.linspace(.070, .146, 5)):                 # the roots, from the ankle to past the toes
        y1 = -.190 + .9 * abs(x - .098)
        raiz.append(E.barrido([Mi.en(-pi2 + (x - .106) * 22, .092, .004)[0], piso(x * .6 + .106 * .4, -.055), piso(x, -.120), piso(x, y1), (x + (x - .106) * .3, y1 - .045, .010)], [.0066, .0078, .0070, .0062, .0012]))
    raiz = W.talla(E.une(.004, *raiz), .0030, 1300, HUESO, (0, 1, 0), 70, 5, .3, .010)
    for s in SX:
        S, F = P.fijo(**{f"Shin{LADO[s]}": 1}), P.fijo(**{f"Foot{LADO[s]}": 1})
        for q in piezas:
            P.pon(W.llevar(q, lado=s), S)
        for q in luces:
            B.pon(W.llevar(q, lado=s), S)
        for z in (.386, .396):
            P.pon(W.llevar(O.soga([Mi.en(t, z, .006)[0] for t in np.linspace(0, tau, 46)], .0056), lado=s), S)
        p, d = Mi.en(-pi2, .404, .010)
        if mujer:
            for q, D in zip(J.loto, (P, B)):
                D.pon(W.llevar(q, p, A.hacia((0, 0, -1), d), .098, s), S)
        else:
            for a, l in ((-.55, .085), (.55, .085), (0, .105)):
                v = np.array((math.sin(a), 0, math.cos(a)))
                P.pon(W.llevar(O.petalo([p - v * .012, p + v * l * .5 + d * .018, p + v * l + d * .012], d, .030, J.hoja, .0024, 4, .35), lado=s), S)
            P.pon(W.llevar(J.gema, p + d * .008, None, .026, s), S)
        P.pon(W.llevar(raiz, lado=s), F)
        P.pon(W.llevar(O.soga([Mi.en(t, .090, .006)[0] for t in np.linspace(0, tau, 40)], .0050), lado=s), S)


def persona(mujer):
    """The whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    quien = ID + ("-ella" if mujer else "-el")
    Q.PERSONAS[quien] = L.CARAS[quien]
    body, eyes, teeth = L.desnudo(quien)
    T, P, r, J = W.Torso(body), W.Percha(body, Q), np.random.default_rng(43 if mujer else 29), Piezas(mujer)
    B = W.Percha.__new__(W.Percha)                                     # what glows, in a mesh of its own
    B.__dict__.update(P.__dict__, V=[], F=[], C=[], P=[], cuenta={})
    P.body = body
    bv = R.bvh_of([body])[0]
    tela = ropa(body, Q, mujer)
    encima = R.bvh_of([body] + tela[1:])                               # what the breastplate lies on
    pelo = melena(r, mujer)
    sin = os.environ.get("WENDIGO_SIN", "").split(",")                 # to look at one part sooner: the pieces to leave out
    for f, a in ((corona if mujer else casco, (r,)), (pechera, (bv, encima, r, mujer)), (hombros, (r, mujer)), (espalda, (bv, r, mujer)), (cola, (bv, r, mujer)), (cinto, (T, r, mujer)), (brazos, (bv, r, mujer)), (patas, (bv, r, mujer))):
        if f.__name__ not in sin:
            f(P, B, J, *a)
    print("PIEZAS", P.cuenta, B.cuenta)
    traje, luz = P.malla("traje", E.material("traje", .5, 0, .35)), B.malla("luz", E.material("luz", .5, 0, .2))
    n = luz.data.materials[0].node_tree.nodes["Principled BSDF"]
    n.inputs["Emission Color"].default_value = (*E.rgb(EMITE[mujer]), 1)
    n.inputs["Emission Strength"].default_value = .8
    R.apply_mod(body, "DECIMATE", ratio=.25)
    L.luz_suave(body, eyes)
    E.oclusion([traje] + tela, [traje, body] + tela, .06, 20, .45)
    todo = [body] + eyes + teeth + pelo + tela + [traje, luz]
    Q.game_rig(todo)
    return todo


def main(a):
    os.environ["PERSONA_SIN_MAIN"] = "1"
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    for p in persona(a[2] == "ella"):
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons))
    if a[1].endswith(".glb"):
        Q.export(a[1])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[1])


if __name__ == "__main__":
    main(sys.argv[1:])
