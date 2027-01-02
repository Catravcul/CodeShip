"""
THE WENDIGOS OF THE UNDERGROUND OASIS, FREED (Berón 2026-12-27: «la versión liberada debe ser más animal… nuestra versión
liberada del wendigo hombre es la que mejor representa»; 2026-12-28, for these: he of water, she of fire, each born from its
colossal). Beasts bent on all fours like the Polo's man, on the same bones of the game's `Wendigo`
(src/adapters/three/wendigo.ts, `CUERPO_OASIS_EL` and `CUERPO_OASIS_ELLA`), but grown through by the oasis: pierced bone,
the colossals' leaves and the light that runs in them.

HE is a caiman's skull with the gills of a cave salamander and a crown of water; leaves of glass fall from his back and drip.
SHE is a jaguar's skull with a mane of petals and flames; her petals rise and arch, a lantern at the tip of each.
The design is ours, provisional; nothing in it is sacred to the peoples of Brazil (oasis_piezas.py).

    python3 tools/blender/oasis_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/oasis_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/oasis-liberado.glb     # (hers: oasis-liberada.glb)

`WENDIGO_SOLO=cabeza,cuello` makes only those pieces, to look at one sooner.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import mar_piezas as M
import oasis_piezas as O
import wendigo_liberado as W
from lamina_wendigo import llevar, talla
from lamina_wendigo_ella import hacia

SX, tau = W.SX, W.tau
ELLA = False
W.HUESO = (0x20150e, 0x9c8568, 0xefe0c6)
W.CRANEO = (0x2c1c12, 0xa98d6c, 0xf0dfc2)
W.VIEJO = (0x140d0a, 0x5e4d3e, 0xb49c80)
W.PECHO = False
ENGANCHE, MUN = (.15, .98, -.20), np.array((.56, .08, .58))             # where each leaf hangs from the trunk (the game's space), and its second piece from there (the game's `ALA`)
ALAS = (.06, .04)                                                       # how far they open, standing (the game's `alas`)
BRILLO, CUERO = None, None                                              # another light, and another hide for each (tierra_liberados.py has its own)
HOJAS, LUZ, PIEDRA = O.HOJA, O.AGUA, O.TURMALINA                         # his (hers: `main`)
torso_polo, antebrazo_polo, pierna_polo, cola_polo, de_pie_sin_hojas = W.torso, W.antebrazo, W.pierna, W.cola, W.de_pie


def brilla(*P):
    """Pieces that glow, in the one colour of the beast's light (the game gives it: `brillo`)."""
    return [(v, f, np.tile(W.AZUL, (len(v), 1))) for v, f, _ in P]


def orbe(p, e, hilo=.30):
    """A globe that hangs from p in its fingers of bone; and, apart, its light and what drips from it."""
    c = np.asarray(p, float) - (0, 0, 1.12 * e)
    return [llevar(O.garras_orbe(), c, None, e)], brilla(llevar(O.bola(LUZ), c, None, e * .96), llevar(O.gota(LUZ), c - (0, 0, e * .45), None, hilo))


def ojos(x, y, z, r):
    return brilla(*[llevar(M.cuenta(LUZ, 10), (s * x, y, z), None, 2 * r) for s in SX])


# ── The pieces ──────────────────────────────────────────────────────────────────────────────────────────────────────
def cabeza_el(r):
    """The caiman's skull, its gills and its crown of water."""
    k = np.array((.98, .90, 1.0))
    P, B = [llevar(O.craneo_caiman(.0095, 9500), (0, .02, -.03), None, k)], ojos(.110, -.052, .100, .026)
    for s in SX:
        for j, (z, a, l) in enumerate(((.10, .85, .56), (.02, .38, .62), (-.05, -.06, .48))):
            o = np.array((s * .165, .17 + .02 * j, z))
            d = np.array((s * math.cos(a), .55, math.sin(a) + .12))
            C = E.curva([o, o + d * l * .5 + (0, 0, -.03), o + d * l + (0, 0, .06)], 13)[0]
            P.append(O.hilo(C, .026, .008, W.HUESO, 6))
            for i in range(2, 13):
                for q in SX:
                    v = np.array((0, .35, 1.0)) * q + d * .7
                    v /= np.linalg.norm(v)
                    e = .15 * math.sin(math.pi * (.18 + .70 * i / 12))
                    B += brilla(O.lengua([C[i], C[i] + v * e * .55 + d * .02, C[i] + v * e + d * .06], (s * .3, -1, 0), .015, LUZ, 5))
        P.append(E.cadena([(s * .19, -.02, -.08), (s * .205, -.01, -.21), (s * .19, .0, -.33)], .034, .0048, O.HIERRO))
    for x, y, d, l in ((0, .10, (0, .35, 1), .54), (.10, .09, (.45, .38, 1), .46), (-.10, .09, (-.45, .38, 1), .46)):
        B += brilla(*O.ramas((x, y, .10), d, l, .026, r, LUZ, 2))
    return P, B


def cabeza_ella(r):
    """The jaguar's skull, petals swept back for a mane, flames between them, and a lily at each corner of the jaw."""
    P, B = [llevar(O.craneo_jaguar(.0095, 9500), (0, .03, -.04), None, 1.25)], ojos(.150, -.175, .035, .032)
    for a, l in ((0, .78), (.55, .74), (-.55, .74), (1.10, .66), (-1.10, .66), (1.65, .56), (-1.65, .56)):
        d = np.array((math.sin(a), .0, math.cos(a)))
        o = np.array((0, .20, .06)) + d * (.17, 0, .13)
        P.append(O.petalo([o, o + d * l * .36 + (0, .16, .03), o + d * l * .56 + (0, .40, .02), o + d * l * .54 + (0, .62, -.12)], d * .8 + (0, -.4, .3), .125, HOJAS, .0072, 5, .30))
    for a, l in ((.0, .50), (.30, .44), (-.30, .44), (.80, .42), (-.80, .42), (1.35, .34), (-1.35, .34)):
        d = np.array((math.sin(a), .22, math.cos(a)))
        o = np.array((0, .10, .08)) + d * (.16, 0, .13)
        q = np.array((math.cos(a), 0, -math.sin(a))) * r.uniform(-.05, .05)
        B += brilla(O.lengua([o, o + d * l * .4 + q, o + d * l * .75 - q, o + d * l + q], (0, -1, 0), .042, LUZ))
    flor, luz = O.loto()
    for s in SX:
        G = hacia((0, 0, -1), (s, -.4, .1))
        P.append(llevar(flor, (s * .245, .20, -.03), G, .23))
        B += brilla(llevar(luz, (s * .245, .20, -.03), G, .23))
        q, b = orbe((s * .245, .19, -.10), .062, .14)
        P += q
        B += b
    return P, B


def mandibula(r):
    """The lower jaw: his long and flat as the snout over it, hers short, with its two canines."""
    D = O.diente()
    if ELLA:
        V = [(.150, .10, .03), (.142, -.06, -.02), (.105, -.24, -.045), (.066, -.37, -.050), (0, -.41, -.050)]
        rama = E.espejo(E.barrido(V, [.022, .030, .032, .036, .034], [.075, .056, .042, .044, .044], (1, 0, 0)))
        T = [(.066, -.385, -.02, .165), (.022, -.42, -.01, .055), (.088, -.29, -.01, .07), (.108, -.215, -.0, .08), (.126, -.14, .0, .085)]
    else:
        V = [(.170, .16, .05), (.165, -.02, .0), (.135, -.24, -.025), (.098, -.42, -.020), (.090, -.55, -.020), (.0, -.655, -.015)]
        rama = E.espejo(E.barrido(V, [.026, .032, .030, .030, .034, .036], [.060, .048, .030, .024, .024, .026], (1, 0, 0)))
        T = [(x, y, .0, l) for (x, y, _), l in zip(E.curva(V[1:], 12)[0][:-1], (.05, .055, .06, .07, .05, .055, .085, .06, .07, .10, .07))]
    P = [talla(E.rugosa(rama, .0035, 26, 4, (0, 1, 0)), .0075, 2400, W.CRANEO, (0, 1, 0), 18, 4, .6, .06)]
    for x, y, z, l in T:
        for s in SX:
            P.append(llevar(D, (s * x, y, z), E.eje((-s * .10, .05, -1)), l))
    return P, []


def cuello(r):
    """The neck: vertebrae, a collar of leaves and rags under it."""
    P = [talla(E.barrido([(0, .0, -.04), (0, -.05, .14), (0, -.08, .30)], [.085, .07, .06], [.075, .06, .05], (0, -1, 0)), .012, 700, W.TENDON, (0, 0, 1), 20, 2, .3, .05)]
    v = talla(E.rugosa(E.vertebra(1.3), .02, 6, 2), .03, 420, W.HUESO, f=7, radio=.14)
    for k in range(4):
        P.append(llevar(v, (0, .035 - .028 * k, k * .085), E.eje((0, -.3, 1), (1, 0, 0)), .105 - .008 * k))
    for k in range(9):
        a = tau * (k + .5) / 9
        d = np.array((math.sin(a), -math.cos(a), 0))
        o = d * (.085, .075, 0) + (0, -.03, .12)
        P.append(O.petalo([o, o + d * .11 + (0, 0, .02), o + d * .18 + (0, 0, -.10), o + d * .17 + (0, 0, -.26)], d + (0, 0, .4), .075, HOJAS, .0055, 4, .35, 10, 5))
    P += W.tiras(r, [(s * .10, -.04, .10) for s in SX] + [(0, -.12, .06)], (0, -.45, -1), 6, (.20, .42), .05)
    return P, W.venas([(0, -.085, .0), (.02, -.10, .14), (-.01, -.115, .28)], 4, r, .006, .014)


def torso(r):
    """The Polo beast's trunk of ribs without its blades, a cap of pierced bone on each shoulder under leaves (his fall, hers
    rise), pierced bone over the breast with the half disc on it, and a crest down the spine."""
    P, B = torso_polo(r)
    P = P[:13] + P[15:]                                                  # (13 and 14: the blades that stand on its back and on its shoulders)
    ab = np.array((0, -math.sin(W.ENCORVA), -math.cos(W.ENCORVA)))
    at = np.array((0, math.cos(W.ENCORVA), -math.sin(W.ENCORVA)))        # the world's down and its back, level, in this bent bone's space
    x_ = np.array((1.0, 0, 0))
    c = np.array((.34, .03, .98))

    def casquete(u, v):
        a, b = (u - .5) * 4.6, .0 + v * 1.30
        return c + (x_ * math.cos(a) * math.cos(b) + at * math.sin(a) * math.cos(b) - ab * math.sin(b)) * (.205, .205, .205)
    cap = O.calado(casquete, 9, 5, .0165, .0075, 4200, 5, W.HUESO)
    H = []
    for y, l, a in ((-.20, .46, .125), (.02, .54, .135), (.24, .48, .125)):
        o = c + at * y * .45 - ab * .20 - x_ * .08
        H.append(O.petalo([o, o + x_ * .20 + at * y * .5 - ab * .03, o + x_ * .33 + at * y * .9 + ab * l * .38, o + x_ * .36 + at * y + ab * l], x_ * .4 - ab, a, HOJAS, .0080, 5, .35))
    if ELLA:
        for y, l in ((-.16, .46), (.06, .56), (.24, .46)):
            o = c + at * y * .5 - ab * .16 + x_ * .02
            H.append(O.petalo([o, o + x_ * .14 - ab * l * .22 + at * y * .3, o + x_ * .26 - ab * l * .62 + at * y * .7, o + x_ * .24 - ab * l + at * y], -x_ * .5 - at + ab * .1, .095, HOJAS, .0070, 5, .30))
    for s in SX:
        P += [llevar(q, lado=s) for q in [cap] + H]
        if ELLA:
            for y, l in ((-.10, .30), (.10, .36), (.22, .26)):
                o = c + at * y - ab * .17
                B += brilla(llevar(O.lengua([o, o + x_ * .05 - ab * l * .5, o - x_ * .01 - ab * l * .8, o + x_ * .05 - ab * l], -at, .036, LUZ), lado=s))
        else:
            P.append(llevar(O.drusa(1, 9, PIEDRA), (c + at * .10 - ab * .18) * (s, 1, 1), E.eje((s * .5 * x_ + at * .3 - ab)), .22))
    # the breast
    def mapa(u, v):
        x = (u - .5) * .50
        return x, -.335 + 1.15 * x * x + .03 * abs(v - .5), .58 + .36 * v + .5 * x * x
    P.append(O.calado(mapa, 7, 6, .0125, .0062, 4200, 3, W.HUESO))
    P.append(llevar(O.media(PIEDRA), (0, -.375, .76), hacia((0, 0, 1 if ELLA else -1), (0, -1, 0)), .20))
    t = np.linspace(0, tau, 40)
    P.append(O.soga(np.c_[.108 * np.cos(t), 0 * t - .372, .76 + .108 * np.sin(t)], .0090))
    for x in np.linspace(-.16, .16, 6):
        z = np.linspace(.60, .92, 9)
        B += brilla(O.hilo(np.c_[x + .02 * np.sin(z * 30 + x * 40), -.315 + 1.15 * x * x + 0 * z, z], .0065, .0040, LUZ))
    # the crest of the spine
    n = 9
    for k in range(n):
        u = k / (n - 1)
        o = np.array((0, .27 + .07 * math.sin(u * math.pi), 1.04 - .92 * u))
        l = (.42 if ELLA else .30) * math.sin(math.pi * (.22 + .62 * u))
        for s in ((0,) if ELLA else SX):                                 # (his, the caiman's double row)
            v = -ab * .75 + at * .55 + x_ * s * .45
            q = [o + x_ * s * .05, o + x_ * s * .06 + v * l * .5 + at * .02, o + x_ * s * .06 + v * l + at * l * .25]
            P.append(O.petalo(q, x_ if not s else x_ * s, .062, HOJAS, .0058, 3, .15, 9, 5))
            if ELLA and k < n - 1:
                w = o + (0, 0, -.055)
                B += brilla(O.lengua([w, w + v * l * .30, w + v * l * .55 + x_ * .03, w + v * l * .80], x_, .026, LUZ, 7))
    q = E.curva([(-.34, -.18, 1.00), (-.14, -.375, .60), (.08, -.385, .55), (.30, -.24, .92)], 22)[0]
    P.append(E.cadena(q, .056, .0078, O.HIERRO))
    P.append(llevar(M.grillete(), (.02, -.41, .47), E.eje((.2, -1, .2), (0, 0, 1)), .17))
    return P, B + W.venas([(0, -.255, .40), (.03, -.29, .62), (-.02, -.30, .86)], 6, r, .0075, .035)


def pelvis(r):
    """The hips: bone, the belt of golden grass with their beast's skull, leaves over the thighs, chains and rags."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)), E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.12)], [.03, .03, .03], [.02, .02, .02], (0, -1, 0))))
    P = [talla(E.rugosa(E.une(.02, ala, E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))), .004, 28, 9, (1, 0, 0)), .009, 3000, W.HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, W.TENDON, radio=.06)]
    B = []
    borde = lambda a, z=0.0, f=0.0: np.array(((.285 + f) * math.sin(a), -(.195 + f) * math.cos(a), .0 - .05 * math.cos(a) ** 2 + z))
    for z, g in ((-.036, .017), (.0, .019), (.036, .017)):
        P.append(O.soga([borde(a, z) for a in np.linspace(-math.pi, math.pi, 80)], g))
    gema = M.cuenta(PIEDRA)
    for a in np.linspace(.5, tau - .5, 10):
        P.append(llevar(gema, borde(a, 0, .018), None, .042))
    P.append(llevar(O.mandala(), borde(0, 0, .03), hacia((0, 0, -1), (0, -1, 0)), .27))
    G = hacia((0, -.45, -1), (0, -1, 0)) @ E.eje((0, -1, .25), (1, 0, 0))
    P.append(llevar((O.craneo_jaguar if ELLA else O.craneo_caiman)(.020, 1500), borde(0, .03, .06), G, .36 if ELLA else .30))
    for t, l in ((.55, .50), (1.00, .62), (1.50, .70), (2.05, .60)):
        for s in SX:
            o = borde(s * t, -.03, .01)
            d = np.array((math.sin(s * t), -math.cos(t), 0))
            q = [o, o + d * .10 + (0, 0, -l * .40), o + d * (.20 if ELLA else .13) + (0, 0, -l * .80), o + d * (.34 if ELLA else .09) + (0, 0, -l * (.96 if ELLA else 1.1))]
            P.append(O.petalo(q, d, .125, HOJAS, .0076, 5, .30, 13, 5))
    g = M.grillete()
    for s, h in ((1, .30), (-1, .20)):
        o = borde(s * .75, -.05, .07)
        P += [E.cadena([o, o + (0, -.02, -h * .5), o + (0, -.02, -h)], .044, .0062, O.HIERRO), llevar(g, o + (0, -.02, -h - .07), E.eje((s * .5, -1, .2), (0, 0, 1)), .15)]
    P += W.tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(-.50, .50, 6)], (0, -.04, -1), 9, (.60, 1.10), .10)
    P += W.tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(1.2, tau - 1.2, 14)], (0, -.05, -1), 10, (.45, .9), .10)
    return P, B


def antebrazo(r):
    """The Polo beast's forearm in a sleeve of pierced bone, a leaf from the elbow and a shackle still shut on its wrist."""
    P, B = antebrazo_polo(r)
    P.append(O.calado(lambda u, v: (.112 * math.cos(tau * u) * (1 - .22 * v), .02 + .105 * math.sin(tau * u) * (1 - .22 * v), -.34 - .36 * v), 8, 5, .0125, .0062, 3000, 6, W.HUESO))
    for z in (-.33, -.71):
        t = np.linspace(0, tau, 34)
        e = 1.02 if z > -.5 else .80
        P.append(O.soga(np.c_[.118 * e * np.cos(t), .02 + .110 * e * np.sin(t), 0 * t + z], .013))
    q = [(.05, .07, -.10), (.13, .22, -.10), (.16, .36, .06), (.15, .42, .26)] if ELLA else [(.05, .07, -.10), (.14, .22, -.14), (.18, .33, -.34), (.17, .34, -.58)]
    P.append(O.petalo(q, (.6, .6, .3), .10, HOJAS, .0072, 5, .30))
    P += [llevar(M.grillete(), (0, .005, -.80), None, .185), E.cadena([(0, -.09, -.80), (.01, -.12, -.90), (.0, -.11, -1.02)], .044, .0062, O.HIERRO)]
    return P, B


def pierna(r):
    """The Polo beast's shin; his with a druse of tourmaline behind the calf and leaves, hers with flames that lick up from it."""
    P, B = pierna_polo(r)
    if ELLA:
        for x, z, l in ((0, -.18, .30), (.05, -.34, .26), (-.04, -.44, .22)):
            B += brilla(O.lengua([(x, .11, z), (x + .02, .11 + l * .55, z + .02), (x - .02, .11 + l * .75, z + l * .35), (x + .01, .11 + l * .85, z + l * .75)], (1, 0, 0), .032, LUZ, 7))
        for z in (-.12, -.30, -.48):
            P.append(O.petalo([(.05, .08, z), (.11, .16, z + .04), (.15, .24, z + .15)], (1, -.5, 0), .06, HOJAS, .0058, 3, .25, 9, 5))
    else:
        for x, z, e in ((.02, -.22, .20), (-.02, -.38, .16), (.03, -.52, .12)):
            P.append(llevar(O.drusa(int(z * -100), 8, PIEDRA), (x, .12, z), E.eje((x * 6, 1, .55)), e))
        for z in (-.10, -.30):
            P.append(O.petalo([(.06, .06, z), (.13, .10, z - .06), (.16, .13, z - .24)], (1, .3, 0), .065, HOJAS, .0058, 3, .25, 9, 5))
    return P, B


def cola(r, k):
    """One vertebra of the tail (of three sizes), a leaf over its spine on the first ones."""
    P, _ = cola_polo(r, k)
    e = (1.15, .9, .65)[k]
    if ELLA:
        P.append(O.petalo([(0, .05 * e, -.04), (0, .16 * e, -.05), (0, .27 * e, -.13)], (1, 0, 0), .050 * e, HOJAS, .0056, 2, .1, 7, 5))
    else:
        for s in SX:
            P.append(O.petalo([(s * .03, .05 * e, -.03), (s * .07 * e, .17 * e, -.06), (s * .09 * e, .26 * e, -.15)], (s, 0, 0), .046 * e, HOJAS, .0056, 2, .1, 7, 5))
    return P, []


def punta_cola(r):
    """His: the caiman's paddle, of leaves, and a globe that drips. Hers: the bud of the lily with its flame."""
    P, B = [talla(E.barrido([(0, 0, .02), (0, .0, -.12), (0, .02, -.24)], [.036, .030, .010]), .008, 260, W.HUESO, radio=.03)], []
    if ELLA:
        for k in range(7):
            a = tau * k / 7
            v = np.array((math.cos(a), math.sin(a), 0))
            P.append(O.petalo([v * .02 + (0, 0, -.10), v * .16 + (0, 0, -.24), v * .22 + (0, 0, -.46), v * .13 + (0, 0, -.70)], v, .125, HOJAS, .0068, 4, -.3, 12, 5))
        for v, l in (((0, 0, 0), .85), ((.10, .02, 0), .66), ((-.09, .04, 0), .66), ((0, -.10, 0), .60)):
            v = np.array(v)
            B += brilla(O.lengua([(0, 0, -.18), v + (.02, 0, -.18 - l * .4), v * 1.3 + (-.02, 0, -.18 - l * .75), v * 1.2 + (.02, 0, -.18 - l)], (0, 1, 0), .065, LUZ))
    else:
        for z, l in ((-.02, .34), (-.09, .46), (-.16, .56), (-.22, .66)):
            for s, m in ((1, 1), (-1, .6)):
                v = np.array((0, s, -(1.0 + (z < -.2) * .8)))
                v /= np.linalg.norm(v)
                P.append(O.petalo([(0, 0, z), v * l * m * .5 + (0, 0, z - .03), v * l * m + (0, 0, z)], (1, 0, 0), .085, HOJAS, .0062, 4, .1, 11, 5))
    return P, B


def hojas0(r):
    """What hangs from the back: a stalk of bone to its wrist and the first two leaves, and a globe at the tip of each."""
    CODO = np.array((.30, .20, .06 if ELLA else .02))
    hueso = E.une(.02, E.barrido([(0, 0, 0), CODO * .5 + (0, .03, .02), CODO], [.060, .042, .046]), E.barrido([CODO, (CODO + MUN) / 2 + (.02, .03, .03), MUN], [.044, .032, .036]), E.elipsoide(CODO, .054), E.elipsoide(MUN, .046),
                  E.barrido([CODO, CODO + (.0, .10, .06), CODO + (-.02, .20, .18)], [.032, .020, .003]))
    P, B = [talla(E.rugosa(hueso, .004, 26, 51), .0090, 2400, W.HUESO, (0, 0, 1), 24, 51, .4, .05)], []
    if ELLA:
        L = [((CODO * .6, (.34, .34, .46), (.66, .46, .42), (.84, .44, -.02)), .20, .10), ((CODO * .3, (.20, .34, .02), (.44, .46, -.20), (.56, .44, -.62)), .17, .085)]
    else:
        L = [((CODO * .8, (.42, .34, .10), (.62, .42, -.40), (.62, .36, -1.02)), .23, .11), ((CODO * .3, (.20, .32, .0), (.34, .44, -.62), (.32, .40, -1.30)), .20, .10)]
    for C, a, e in L:
        P.append(O.petalo(C, (.35, 1, .4), a, HOJAS, .0125, 7, .28, 19, 7, perfil=(.10, .60, 1, .80, .02)))
        q, b = orbe(C[-1], e, .24 if ELLA else .36)
        P += q
        B += b
    return P, B


def hojas1(r):
    """The last leaf, the longest, from the stalk's wrist."""
    C = ((0, 0, 0), (.22, .10, .42), (.60, .16, .40), (.86, .12, -.12)) if ELLA else ((0, 0, 0), (.26, .10, .12), (.52, .16, -.34), (.56, .12, -1.00))
    P = [O.petalo(C, (.35, 1, .4), .24 if ELLA else .25, HOJAS, .0135, 8, .28, 21, 7, perfil=(.10, .55, 1, .85, .02))]
    q, b = orbe(C[-1], .12, .26 if ELLA else .40)
    return P + q, b


def de_pie(paso=0.0):
    """The game's bones, and the leaves: hung from the trunk, upright however far it bends."""
    L = de_pie_sin_hojas(paso)
    tor = dict(L)["torso"]
    for s in (-1, 1):
        m = np.eye(4) if s > 0 else W.espejo_x()
        a = tor @ W.en(s * ENGANCHE[0], ENGANCHE[1], ENGANCHE[2]) @ W.rx(-W.ENCORVA) @ W.rz(s * ALAS[0])
        L += [("ala0", a @ m), ("ala1", a @ W.en(s * MUN[0], MUN[2], -MUN[1]) @ W.rz(s * ALAS[1]) @ m)]
    return L


def main(a):
    global ELLA, HOJAS, LUZ, PIEDRA
    ELLA = a[1] == "ella"
    if ELLA:
        HOJAS, LUZ, PIEDRA = O.PETALO, O.FUEGO, O.TOPACIO
        W.TENDON, W.ESCAMA, W.GARRA, W.TELA = (0x0c0507, 0x2c1016, 0x5e2a24), (0x0a090c, 0x2c2831, 0x7d6a70), (0x050404, 0x201a1c, 0x6a5a58), (0x14060e, 0x4a1230)      # basalt, and what fire leaves
        W.AZUL = np.array((1.0, .36, .06))
    else:
        W.TENDON, W.ESCAMA, W.GARRA, W.TELA = (0x04080f, 0x142840, 0x3a5c80), (0x070d16, 0x2a4666, 0x92b4cf), (0x04060a, 0x1a2430, 0x5e7488), (0x0a1026, 0x263a70)
        W.AZUL = np.array((.10, .66, .95))
    if BRILLO:
        W.AZUL = np.array(BRILLO)
    if CUERO:
        W.TENDON, W.ESCAMA, W.GARRA, W.TELA = CUERO[ELLA]
    W.de_pie = de_pie
    W.PIEZAS.update(cabeza=cabeza_ella if ELLA else cabeza_el, mandibula=mandibula, cuello=cuello, torso=torso, pelvis=pelvis, antebrazo=antebrazo, pierna=pierna,
                    cola0=lambda r: cola(r, 0), cola1=lambda r: cola(r, 1), cola2=lambda r: cola(r, 2), **{"cola-punta": punta_cola}, ala0=hojas0, ala1=hojas1)
    W.hacer(a)


if __name__ == "__main__":
    main(sys.argv[1:])
