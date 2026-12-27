"""
THE WENDIGOS OF THE SEA FLOOR, FREED (Berón 2026-12-27: «la versión liberada debe ser más animal… nuestra versión liberada
del wendigo hombre es la que mejor representa»; for those under the sea, «aletas o similar… cráneo de tiburón»). Beasts bent
on all fours like the Polo's man, on the same bones of the game's `Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_MAR_EL`
and `CUERPO_MAR_ELLA`), but drowned: bone gone green, fins of bare rays, giant clams and coral grown on them, kelp for
rags, a shark's tail and a cold green light, as the deep makes its own.

HE is a shark's skull with its rows of teeth, two great fins of bone on his back and another down his spine.
SHE is a hammerhead with an eye of light at each end, antlers of staghorn coral, and the lost net that drowned so many
hanging from her shoulders. The design is ours, provisional, and nothing in it is sacred to the sea nomads (mar_piezas.py).

    python3 tools/blender/mar_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/mar_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/mar-liberado.glb     # (hers: mar-liberada.glb)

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
import wendigo_liberado as W
from lamina_wendigo import llevar, talla
from lamina_wendigo_ella import hacia

SX, tau = W.SX, W.tau
ELLA = False
W.HUESO = M.HUESO
W.CRANEO = (0x141c1a, 0x8d957f, 0xeceada)
W.VIEJO = (0x0c1615, 0x4c5f56, 0xa9b59e)                                # the bone under, greener
W.TENDON = (0x04090c, 0x122a30, 0x35575a)
W.ESCAMA = (0x061014, 0x24464c, 0x86a8a0)                               # the small plates over its limbs: a shark's skin, slate and sea
W.GARRA = (0x050707, 0x1a2222, 0x58645e)
W.TELA = (0x0b1a0e, 0x3c5a26)                                           # its rags are kelp
W.AZUL = np.array((.20, .95, .52))                                      # what glows in them is green, as most light made in the deep (the game's `brillo`)
W.PECHO = False
ENGANCHE, MUN = (.15, .98, -.20), np.array((.56, .08, .58))             # where each fin hangs from the trunk (the game's space), and its second piece from there (the game's `ALA`)
ALAS = (.10, .06)                                                       # how far the fin opens, and its end on it, standing (the game's `alas`)
torso_polo, antebrazo_polo, pierna_polo, cola_polo, de_pie_sin_aletas = W.torso, W.antebrazo, W.pierna, W.cola, W.de_pie


# ── The pieces ──────────────────────────────────────────────────────────────────────────────────────────────────────
def ojos(x, y, z, r):
    luz = []
    for s in SX:
        o = E.malla("o", E.elipsoide((s * x, y, z), (r, r * 1.2, r)), .006, lambda P_, N_, q: np.tile(W.AZUL, (len(P_), 1)), E.material("brillo"))
        luz.append((W.R.coords(o), [tuple(p.vertices) for p in o.data.polygons], np.tile(W.AZUL, (len(o.data.vertices), 1))))
        bpy.data.objects.remove(o)
    return luz


def dentadura(V, tam, abajo, filas=((0, 1.0), (.030, .72)), n=17, centro=(0, -.10, 0)):
    """Rows of a shark's teeth along the jaw's line V, each row behind the other and smaller; `abajo` -1 they point down, 1 up."""
    d, P = M.diente(), []
    for f, (dentro, e) in enumerate(filas):
        C = E.curva(V, n - f + 2)[0][1:-1]
        for i, p in enumerate(C):
            q = p - np.asarray(centro)
            q = np.array((q[0], q[1], 0)) / np.linalg.norm(q[:2])
            k = 1 - .45 * abs(i / (len(C) - 1) * 2 - 1)
            P.append(llevar(d, p - q * dentro, hacia((q[0] * .18, q[1] * .18, abajo), q), tam * e * k))
    return P


ARCO = [(.132, .02, -.055), (.128, -.16, -.078), (.100, -.31, -.088), (.050, -.42, -.090), (0, -.45, -.090), (-.050, -.42, -.090), (-.100, -.31, -.088), (-.128, -.16, -.078), (-.132, .02, -.055)]      # the upper jaw's line


def cabeza_el(r):
    """A great shark's skull: the snout over its open mouth, deep orbits, its teeth in rows, and a fin of bone from the crown back."""
    craneo = E.une(.045, E.elipsoide((0, .02, .015), (.165, .19, .115)),
                   E.barrido([(0, -.06, .02), (0, -.26, .010), (0, -.42, .010), (0, -.54, .020), (0, -.61, .030)], [.155, .142, .120, .092, .052], [.098, .086, .076, .062, .036], (0, 0, 1)),
                   E.espejo(E.barrido([(.066, -.27, .075), (.140, -.16, .090), (.180, -.03, .070), (.165, .10, .030)], [.026, .034, .034, .020], [.020, .024, .024, .016], (0, 0, 1))),
                   E.barrido([(x, y, z + .022) for x, y, z in ARCO], [.030, .034, .036, .036, .036, .036, .036, .034, .030], [.026] * 9, (0, 0, 1)))
    hueco = [E.espejo(E.elipsoide((.150, -.130, .025), (.060, .080, .048), E.eje((.85, -.35, .2)))), E.espejo(E.elipsoide((.062, -.500, -.030), (.024, .038, .022))), E.elipsoide((0, -.30, .095), (.040, .10, .024))]
    agallas = [E.espejo(E.barrido([(.120, .12 + .055 * k, .04), (.185 - .012 * k, .10 + .06 * k, -.06), (.120, .06 + .055 * k, -.17)], [.013, .015, .008])) for k in range(3)]      # its gills' first arches
    P = [talla(E.rugosa(E.resta(.012, craneo, *hueco), .0035, 30, 3, (0, 1, .1)), .0066, 8500, W.CRANEO, (0, 1, .1), 26, 3, .4, .05),
         talla(E.une(.004, *agallas), .0062, 1500, W.HUESO, (0, 0, 1), 26, 4, .4, .04)]
    P += dentadura(ARCO, .098, -1)
    u = np.linspace(0, 1, 9)
    b = np.c_[0 * u, -.14 + .33 * u, .118 + .015 * np.sin(u * math.pi) - .05 * u]
    f = np.c_[0 * u, .10 + .56 * u, .16 + .60 * np.sin(math.pi * (.42 + .50 * u))]
    P.append(M.aleta(b, f, .021, .0058, 4200, W.HUESO))
    c = M.coral(3, 620)
    for s in SX:
        P.append(llevar(c, (s * .135, .06, .085), E.eje((s * .8, .5, 1)), .20))
        P.append(E.cadena([(s * .150, -.02, -.075), (s * .165, -.01, -.21), (s * .150, .0, -.33)], .034, .0048, M.HIERRO))      # a line's chain, and its hook
        t = np.linspace(-.5, math.pi, 16)
        P.append(llevar(talla(E.barrido(np.c_[0 * t, .045 * np.cos(t), -.045 * np.sin(t)].tolist() + [(0, -.045, .025)], [.009] * 12 + [.002]), .0045, 260, M.HIERRO, radio=.02), (s * .150, -.045, -.40), None, 1.25))
    return P, ojos(.134, -.132, .022, .021)


def cabeza_ella(r):
    """A hammerhead's skull: the wide bar with an eye of light at each end, a smaller mouth under it, and antlers of staghorn coral."""
    ala = [(-.44, .02, .045), (-.31, -.15, .055), (-.15, -.235, .050), (0, -.255, .050), (.15, -.235, .050), (.31, -.15, .055), (.44, .02, .045)]
    craneo = E.une(.040, E.elipsoide((0, .03, .015), (.140, .18, .110)), E.barrido([(0, -.04, .02), (0, -.20, .03), (0, -.29, .045)], [.130, .120, .070], [.090, .070, .040], (0, 0, 1)),
                   E.barrido(ala, [.040, .058, .054, .056, .054, .058, .040], [.034, .031, .036, .042, .036, .031, .034], (0, 0, 1), 110), E.espejo(E.elipsoide((.445, .02, .045), (.046, .072, .054))),
                   E.barrido([(x * .92, y * .74 - .02, z + .022) for x, y, z in ARCO], [.028, .031, .033, .033, .033, .033, .033, .031, .028], [.024] * 9, (0, 0, 1)))
    hueco = [E.espejo(E.elipsoide((.485, .008, .045), (.026, .046, .034))), E.espejo(E.elipsoide((.235, -.215, .036), (.050, .024, .014))), E.espejo(E.elipsoide((.075, -.115, .118), (.034, .070, .022))), E.espejo(E.elipsoide((.200, -.075, .055), (.050, .045, .060)))]
    P = [talla(E.rugosa(E.resta(.010, craneo, *hueco), .0032, 30, 3, (1, 0, .1)), .0066, 9000, W.CRANEO, (1, 0, .1), 26, 3, .4, .05)]
    P += dentadura([(x * .92, y * .74 - .02, z) for x, y, z in ARCO], .080, -1, n=15)
    v = [(.150, -.03, .090), (.250, .02, .22), (.400, .06, .37), (.470, .05, .55), (.430, .02, .76)]
    ramas = [[(.250, .02, .22), (.200, -.04, .34), (.170, -.05, .47)], [(.400, .06, .37), (.540, .09, .41), (.640, .09, .52)], [(.445, .055, .47), (.360, .04, .60), (.330, .03, .74)], [(.470, .05, .55), (.580, .07, .63), (.610, .06, .75)],
             [(.180, -.015, .13), (.290, .09, .17), (.390, .17, .24)], [(.200, -.04, .34), (.120, -.04, .40), (.085, -.04, .49)], [(.540, .09, .41), (.600, .13, .36), (.680, .15, .38)]]
    asta = M.astas_coral(v, ramas, .038, .0085, 4200, M.CORAL_ELLA)
    c, p = M.coral(2, 560, M.CORAL_ELLA), M.cuenta(M.NACAR)
    for s in SX:
        P += [llevar(asta, lado=s), llevar(c, (s * .115, .07, .085), E.eje((s * .6, .6, 1)), .22)]
        for y, l in ((-.030, .30), (.012, .42), (.054, .26)):              # what is left of her strings of pearls
            o = np.array((s * .440, y, .0))
            P.append(M.ensarta([o, o + (0, 0, -l * .5), o + (s * -.01, 0, -l)], [p], .030))
    return P, ojos(.472, .008, .045, .026)


def mandibula(r):
    """The lower jaw, thrown forward, with its own rows."""
    k = .92 if ELLA else 1.0
    V = [(x * .92 * k, y * (.70 if ELLA else .93) + .03, .020 if abs(y) < .1 else -.010) for x, y, _ in ARCO]
    rama = E.une(.02, E.barrido(V, [.022, .030, .032, .032, .030, .032, .032, .030, .022], [.040, .036, .030, .026, .026, .026, .030, .036, .040], (0, 0, 1)), E.espejo(E.elipsoide((.122 * k, .05, .035), (.026, .040, .045))))
    return [talla(E.rugosa(rama, .003, 30, 4, (0, 1, 0)), .0062, 2300, W.CRANEO, (0, 1, 0), 26, 4, .4, .04)] + dentadura([(x, y, z + .014) for x, y, z in V], .074 if ELLA else .088, 1, n=15, centro=(0, -.08, 0)), []


def cuello(r):
    """The neck: vertebrae, the open arches of the gills one behind the other, and kelp under them."""
    P = [talla(E.barrido([(0, .0, -.04), (0, -.05, .14), (0, -.08, .30)], [.085, .07, .06], [.075, .06, .05], (0, -1, 0)), .012, 700, W.TENDON, (0, 0, 1), 20, 2, .3, .05)]
    v = talla(E.rugosa(E.vertebra(1.3), .02, 6, 2), .03, 420, W.HUESO, f=7, radio=.14)
    for k in range(4):
        P.append(llevar(v, (0, .035 - .028 * k, k * .085), E.eje((0, -.3, 1), (1, 0, 0)), .105 - .008 * k))
    A = []
    for k in range(5):
        z = .27 - .062 * k
        a = .150 + .016 * k
        A.append(E.barrido([(.03, .055 - .02 * k, z + .035), (a, .02 - .03 * (z / .3), z), (a * .74, -.13 - .05 * z / .3, z - .035), (.03, -.175 - .05 * z / .3, z - .05)], [.011, .017, .014, .007], [.017, .024, .020, .009], (0, 0, 1)))
    P.append(talla(E.rugosa(E.espejo(E.une(.003, *A)), .002, 30, 8), .0066, 3000, W.HUESO, (0, 0, 1), 26, 8, .4, .04))
    P += W.tiras(r, [(s * .10, -.04, .10) for s in SX] + [(0, -.12, .06)], (0, -.45, -1), 7, (.20, .42), .05)
    return P, W.venas([(0, -.085, .0), (.02, -.10, .14), (-.01, -.115, .28)], 4, r, .006, .014)


def torso(r):
    """The Polo beast's trunk of ribs without its blades: giant clams for its shoulders with coral on them, the fin of the
    spine, a chain with its shackle across the breast, and copper bolts still set in the breastbone."""
    P, B = torso_polo(r)
    P = P[:13] + P[15:]                                                  # (13 and 14: the blades that stand on its back and on its shoulders)
    abajo = np.array((0, -math.sin(W.ENCORVA), -math.cos(W.ENCORVA)))
    atras = np.array((0, math.cos(W.ENCORVA), -math.sin(W.ENCORVA)))     # the world's back and level, in this bent bone's space
    C = [M.concha(k, 2300, .016) for k in range(2)]
    lab = M.labio(520)
    e = .86 if ELLA else 1.0
    for s in SX:
        for k, (p, d, cae, t) in enumerate((((.44, .02, .90), (1, .1, .05), (.12, 0, 0), .50), ((.36, .05, 1.04), (.75, .35, .8), (.75, 0, 0), .60), ((.20, .22, 1.02), (.25, 1, .55), (.25, 0, 0), .42))):
            g = hacia(abajo + np.array(cae), d)
            P += [llevar(C[k % 2], np.array(p), g, t * e, s), llevar(lab, np.array(p), g, t * e, s)]
        for k, (p, d, h) in enumerate((((.27, .10, 1.20), (.3, .3, 1), .30), ((.40, -.04, 1.12), (1, -.2, .8), .20), ((.12, .27, 1.10), (.1, 1, .8), .22))):
            P.append(llevar(M.coral(4 + k, 640, M.CORAL_ELLA if ELLA else M.CORAL), p, E.eje(d), h, s))
    u = np.linspace(0, 1, 13)
    b = np.c_[0 * u, .27 + .07 * np.sin(u * math.pi), 1.06 - .96 * u]
    alto = (.34 if ELLA else .62) * np.sin(math.pi * (.16 + .72 * u)) ** .9
    f = b + atras * alto[:, None] * .55 - abajo * alto[:, None] * .75
    P.append(M.aleta(b, f, .025, .0075, 5200, W.HUESO, tela=.42))
    q = E.curva([(-.30, -.20, .98), (-.12, -.345, .78), (.06, -.350, .72), (.28, -.235, .90)], 22)[0]
    P.append(E.cadena(q, .056, .0078, M.HIERRO))
    P.append(llevar(M.grillete(), (.02, -.375, .64), E.eje((.2, -1, .2), (0, 0, 1)), .17))
    for z in (.95, .84, .73):
        for s in SX:
            P.append(llevar(M.perno(), (s * .034, -.325, z), None, .036))
    return P, B + W.venas([(0, -.255, .40), (.03, -.29, .62), (-.02, -.30, .86)], 6, r, .0075, .035)


def pelvis(r):
    """The hips: bone, the belt of lead with what hangs of its chains, and kelp to the knees."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)), E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.12)], [.03, .03, .03], [.02, .02, .02], (0, -1, 0))))
    P = [talla(E.rugosa(E.une(.02, ala, E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))), .004, 28, 9, (1, 0, 0)), .009, 3000, W.HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, W.TENDON, radio=.06)]
    t = np.linspace(-math.pi, math.pi, 41)
    borde = lambda a, z=0.0, f=0.0: np.array(((.285 + f) * math.sin(a), -(.195 + f) * math.cos(a), .0 - .05 * math.cos(a) ** 2 + z))
    P.append(talla(E.barrido([borde(a) for a in t], .030, .010, np.array([(math.sin(a), -math.cos(a), 0) for a in np.linspace(-math.pi, math.pi, 90)]), 90), .008, 900, (0x100d0a, 0x3a3026, 0x7a6a52), radio=.03))
    l, g = M.lastre(), M.grillete()
    for a in (.45, .90, 1.40, 1.95, 2.45):
        for s in SX:
            d = (math.sin(s * a), -math.cos(a), 0)
            P.append(llevar(l, borde(s * a, 0, .022), hacia((0, 0, -1), d), .115))
    P += [llevar(M.concha(0, 1500, .020), borde(0, -.01, .03), None, .24), llevar(M.cuenta(M.NACAR if ELLA else M.COBRE), borde(0, -.04, .10), None, .06)]
    for s, h in ((1, .30), (-1, .20)):
        o = borde(s * .68, -.05, .03)
        P += [E.cadena([o, o + (0, -.02, -h * .5), o + (0, -.02, -h)], .044, .0062, M.HIERRO), llevar(g, o + (0, -.02, -h - .07), E.eje((s * .5, -1, .2), (0, 0, 1)), .15)]
    P += W.tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(-.60, .60, 7)], (0, -.04, -1), 13, (.60, 1.15), .11)
    P += W.tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(1.2, tau - 1.2, 14)], (0, -.05, -1), 18, (.45, 1.0), .10)
    return P, []


def antebrazo(r):
    """The Polo beast's forearm, a shackle still shut on its wrist, and a fin of bone behind it."""
    P, B = antebrazo_polo(r)
    z = np.linspace(-.12, -.66, 8)
    b = np.c_[0 * z + .01, 0 * z + .07, z]
    l = .16 + .26 * np.sin(np.linspace(.6, 2.6, 8))
    P.append(M.aleta(b, b + np.c_[0 * z + .04, l * .92, -l * .55], .021, .0068, 2600, W.HUESO, tela=.42))
    P += [llevar(M.grillete(), (0, .005, -.80), None, .185), E.cadena([(0, -.09, -.80), (.01, -.12, -.90), (.0, -.11, -1.02)], .044, .0062, M.HIERRO)]
    return P, B


def pierna(r):
    """The Polo beast's shin with a fin behind the calf."""
    P, B = pierna_polo(r)
    z = np.linspace(-.12, -.62, 7)
    b = np.c_[0 * z, 0 * z + .13, z]
    l = np.array([.20, .27, .29, .27, .22, .17, .12])
    P.append(M.aleta(b, b + np.c_[0 * z, l * .85, -l * .62], .019, .0066, 2000, W.HUESO, tela=.42))
    return P, B


def pie(r):
    """A foot spread into a fin: five long toes of bone, webbed to half their way, each with its claw, laid flat with the leg as it stands."""
    planta = -sum(W.PIERNA)                                              # how far the foot's bone leans, standing
    ad, ab = np.array((0, -math.cos(planta), -math.sin(planta))), np.array((0, math.sin(planta), -math.cos(planta)))
    o, lado = np.array((0, 0, -.44)), np.array((1.0, 0, 0))
    g = np.linspace(-.66, .66, 5)
    d = np.array([ad * math.cos(a) + lado * math.sin(a) for a in g])
    l = np.array([.36, .45, .50, .45, .36])[:, None]
    m = o + d * l * .5 - ab * .035
    fin = o + d * l + ab * .012
    D = [E.barrido([o - ab * .01, p, q], [.042, .034, .024]) for p, q in zip(m, fin)]
    D += [E.barrido([o, (p + p1) / 2 - ab * .0, (p * .45 + q * .55 + p1 * .45 + q1 * .55) / 2], [.03, .060, .050], [.022, .012, .008], -ab, 30, .01) for p, q, p1, q1 in zip(m, fin, m[1:], fin[1:])]
    G = [E.barrido([q - v * .01, q + v * .07 - ab * .022, q + v * .14 + ab * .010], [.023, .019, .002]) for q, v in zip(fin, d)]
    espolon = E.barrido([o - ab * .01, o - ad * .12 - ab * .01, o - ad * .20 + ab * .012], [.036, .024, .003])
    return [talla(E.rugosa(E.une(.010, W.largo(.46, .062, .055), espolon, *D), .003, 28, 21, (0, 0, 1)), .0075, 3000, W.HUESO, (0, 1, 0), 24, 21, .4, .04), talla(E.une(.002, *G), .0062, 800, W.GARRA, (0, 1, 0), 26, 22, .3, .03)], []


def punta_cola(r):
    """The shark's tail: a long upper lobe of bare rays and a shorter one under it, upright."""
    P = [talla(E.barrido([(0, 0, .02), (0, .0, -.12), (0, .05, -.26)], [.036, .030, .010]), .008, 260, W.HUESO, radio=.03)]
    for lob, (a0, a1, l, n) in enumerate(((-.25, .95, .95, 9), (-1.35, -.55, .56, 6))):
        a = np.linspace(a0, a1, n)
        k = np.linspace(0, 1, n) if not lob else np.linspace(1, 0, n)
        b = np.c_[0 * a, 0 * a + .02 * np.sign(a1), -.02 - .13 * (1 - k)]
        P.append(M.aleta(b, b + np.c_[0 * a, np.sin(a), -np.cos(a)] * (l * (.40 + .60 * k ** .8))[:, None], .022, .0070, 3000, W.HUESO, tela=.50))
    return P, []


def cola(r, k):
    """One vertebra of the tail (of three sizes), and on the first ones a small fin over its spine."""
    P, _ = cola_polo(r, k)
    if k < 2:
        e = (1.15, .9)[k]
        z = np.linspace(-.02, -.13, 3)
        b = np.c_[0 * z, 0 * z + .05 * e, z]
        P.append(M.aleta(b, b + np.array([(0, .22, -.02), (0, .26, -.09), (0, .22, -.16)]) * e, .013, .0062, 420, W.HUESO, tela=.55))
    return P, []


def aleta0(r):
    """His great fins, the half that hangs from the back: an arm of bone up to its wrist and its rays down behind it. Hers, the
    lost net, that falls from the shoulder with its floats and what grew on it."""
    if ELLA:
        n, m = 27, 12
        G = np.zeros((n, m, 3))
        for i in range(n):
            u = i / (n - 1)
            for j in range(m):
                v = j / (m - 1)
                G[i, j] = .02 + .06 * u + v * (.46 + .34 * u), .10 + .16 * u ** .7 - .12 * v * v + .05 * math.sin(v * 8 + u * 3) * (.3 + u), .20 - .20 * v * v - 1.62 * u * (1 - .14 * v) + .03 * math.sin(v * 11)
        P = [M.malla_red(G, .0062, r, rotos=.13), llevar(talla(E.barrido(G[0], .017), .010, 700, (0x2a2114, 0x7d6a48, 0xb9a67c), radio=.03))]
        b, c, k, q = M.boya(), M.concha(1, 900, .026), M.coral(1, 520, M.CORAL_ELLA), M.cuenta(M.NACAR)
        for i, j, que, e in ((26, 1, b, .13), (25, 4, b, .115), (26, 7, b, .13), (24, 11, b, .11), (15, 3, c, .17), (20, 8, c, .20), (9, 7, k, .24), (18, 10, k, .24), (22, 2, k, .20), (6, 3, q, .055), (12, 9, q, .055), (17, 5, q, .055), (0, 5, b, .12), (0, 9, c, .20)):
            P.append(llevar(que, G[i, j] + (0, .02, 0), E.eje((.2, 1, .4)) if que is k else hacia((0, 0, -1), (0, 1, .1)) if que is c else None, e))
        return P, []
    CODO = np.array((.32, .22, -.04))
    hueso = E.une(.02, E.barrido([(0, 0, 0), CODO * .5 + (0, .03, .0), CODO], [.066, .046, .054]), E.barrido([CODO, (CODO + MUN) / 2 + (.03, .03, 0), MUN], [.052, .036, .044]), E.elipsoide(CODO, .062), E.elipsoide(MUN, .054),
                  E.barrido([MUN, MUN + (.04, -.02, .14), MUN + (.10, .06, .27)], [.036, .024, .003]), E.barrido([CODO, CODO + (.0, .12, .06), CODO + (-.02, .24, .20)], [.036, .022, .003]))
    P = [talla(E.rugosa(hueso, .004, 26, 51), .0090, 2800, W.HUESO, (0, 0, 1), 24, 51, .4, .05)]
    u = np.linspace(0, 1, 8)
    b = np.array([CODO * (.25 + .75 * min(1, k * 2.2)) if k < .455 else CODO + (MUN - CODO) * ((k - .455) / .545) for k in u]) + (0, .02, 0)
    f = np.c_[.10 + .66 * u, .34 + .06 * u, -1.28 + .36 * u ** 1.5]
    P.append(M.aleta(b, f, .032, .0088, 5200, W.HUESO, tela=.34))
    P += [llevar(M.perno(), (0, .07, 0), hacia((0, 0, -1), (0, 1, 0)), .11), llevar(M.coral(6, 520), MUN + (0, .03, .02), E.eje((.2, .6, 1)), .22)]
    return P, []


def aleta1(r):
    """The fin's end, from its wrist: the longest rays, fanned outwards (hers: nothing but the last floats of the net's line)."""
    if ELLA:
        c = E.curva([(-.08, -.085, -.58), (-.03, -.07, -.78), (.01, -.05, -1.00)], 9)[0]
        return [talla(E.barrido(c, .008), .006, 160, (0x2a2114, 0x7d6a48, 0xb9a67c), radio=.02), llevar(M.boya(), c[4], None, .10), llevar(M.boya(), c[-1], None, .13)], []
    u = np.linspace(0, 1, 9)
    b = np.c_[.02 + .30 * u, .01 + .02 * u, .0 - .07 * u ** 2]
    a = np.linspace(.16, 1.42, 9)
    l = 1.52 - .62 * u ** 1.3
    f = b + np.c_[np.sin(a), 0 * a + .10, -np.cos(a)] * l[:, None]
    return [talla(E.rugosa(E.barrido([(0, 0, 0), (.16, .01, .0), (.33, .03, -.08)], [.048, .036, .014]), .003, 26, 52), .0085, 700, W.HUESO, (0, 0, 1), 24, 52, .4, .05), M.aleta(b, f, .030, .0088, 5600, W.HUESO, tela=.30)], []


def de_pie(paso=0.0):
    """The game's bones, and the fins: hung from the trunk, upright however far it bends."""
    L = de_pie_sin_aletas(paso)
    tor = dict(L)["torso"]
    for s in (-1, 1):
        m = np.eye(4) if s > 0 else W.espejo_x()
        a = tor @ W.en(s * ENGANCHE[0], ENGANCHE[1], ENGANCHE[2]) @ W.rx(-W.ENCORVA) @ W.rz(s * ALAS[0])
        L += [("ala0", a @ m), ("ala1", a @ W.en(s * MUN[0], MUN[2], -MUN[1]) @ W.rz(s * ALAS[1]) @ m)]
    return L


def main(a):
    global ELLA, ALAS
    ELLA = a[1] == "ella"
    if ELLA:
        ALAS = (.04, .02)
    W.de_pie = de_pie
    W.PIEZAS.update(cabeza=cabeza_ella if ELLA else cabeza_el, mandibula=mandibula, cuello=cuello, torso=torso, pelvis=pelvis, antebrazo=antebrazo, pierna=pierna, pie=pie,
                    cola0=lambda r: cola(r, 0), cola1=lambda r: cola(r, 1), cola2=lambda r: cola(r, 2), **{"cola-punta": punta_cola}, ala0=aleta0, ala1=aleta1)
    W.hacer(a)


if __name__ == "__main__":
    main(sys.argv[1:])
