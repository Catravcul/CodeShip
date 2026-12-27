"""
THE WENDIGOS OF THE CLOUDS, FREED (Berón 2026-12-27: «la versión liberada debe ser más animal… nuestra versión liberada del
wendigo hombre es la que mejor representa»). Beasts bent on all fours like the Polo's man, on the same bones of the game's
`Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_NUBES_EL` and `CUERPO_NUBES_ELLA`), but made of air: great wings that
hang half folded from their backs, plumage where he has blades of bone, a mane of clouds and a bird's scaled legs.

HE is the bearded vulture under a male chiru's horns: a hooked beak, slate feathers and the rust of its breast.
SHE is the black-necked crane with the musk deer's skull and tusks: white feathers tipped black, a crest swept back.
The design is ours, provisional, and nothing in it is sacred to the people of those mountains (nubes_piezas.py).

    python3 tools/blender/nubes_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/nubes_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/nubes-liberado.glb     # (hers: nubes-liberada.glb)

`WENDIGO_SOLO=cabeza,cuello` makes only those pieces, to look at one sooner.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import nubes_piezas as N
import wendigo_liberado as W
from lamina_wendigo import garra, llevar, talla

SX, tau = W.SX, W.tau
ELLA = False
TON, SEGUNDO, PUNTA = N.PIZARRA, N.OXIDO, 0x12161c                      # its plumage, the second colour of it, and the tips of its long feathers

W.HUESO = N.MARFIL
W.CRANEO = (0x2c2620, 0xb0a38c, 0xf6eedc)
W.VIEJO = (0x241f1a, 0x857a68, 0xd8ccb4)                                # the bone under, bleached too: these two died in the sun, not in the ice
W.TENDON = (0x120e10, 0x3b2c2e, 0x6d5452)
W.ESCAMA = N.ESCUDO
W.GARRA = (0x050505, 0x1c1a1a, 0x5a5450)
W.AZUL = np.array((.16, .86, .78))                                      # what glows in them is turquoise (the game's `brillo`)
W.PECHO = False
W.PELVIS, W.PIERNA = 1.975, (-.25, .75, -.95)
PLANTA = -sum(W.PIERNA)                                                 # how far the foot's bone leans, standing: its toes are laid flat with it
ENGANCHE = (.15, .98, -.20)                                             # where each wing hangs from the trunk (the game's space)
ALAS = (.10, .06)                                                       # how far the wing opens, and its hand on it, standing (the game's `alas`)


def mira(cara, arriba=(0, 0, 1)):
    """The turn of a piece made facing -y so that it faces `cara`, its top towards `arriba`."""
    y = -np.asarray(cara, float) / np.linalg.norm(cara)
    z = np.asarray(arriba, float) - y * np.dot(arriba, y)
    z /= np.linalg.norm(z)
    return np.c_[np.cross(y, z), y, z]


def colgadas(r, raices, cae, n, largos, ancho=.07):
    """Long feathers where the Polo's beast wears torn cloth: they hang from the points `raices` towards `cae`."""
    P, cae = [], np.asarray(cae, float) / np.linalg.norm(cae)
    for i in range(n):
        p = np.asarray(raices[i % len(raices)], float) + r.normal(0, .02, 3)
        f = np.array((p[0], p[1], 0))
        f /= np.linalg.norm(f) + 1e-9
        l = r.uniform(*largos)
        P.append(N.pluma([p, p + cae * l * .5 + f * .07, p + cae * l + f * .05], f + (0, -.2, .1), ancho * r.uniform(.45, .7), SEGUNDO if i % 3 == 0 else TON, r, 7, .1, PUNTA if i % 3 else None))
    return P


def plumaje(r, L, r0, r1, filas, n, largo, ancho, a0=-math.pi, a1=math.pi, cy=.03, desde=.02, hasta=.86, tonos=None, fuera=.22, punta=None):
    """Rows of feathers down a limb, from the origin along -z: r0 thick at its top and r1 at its end, round it from the
    angle a0 to a1 (0 its outside, -pi/2 its front), each row over the next."""
    P = []
    for i in range(filas):
        k = i / max(1, filas - 1)
        z, rad = -L * (desde + (hasta - desde) * k), r0 + (r1 - r0) * k
        for j in range(n):
            a = a0 + (a1 - a0) * (j + .5 * (i % 2) + .25) / n + r.normal(0, .05)
            d = np.array((math.cos(a), math.sin(a), 0))
            b = d * rad * .92 + (0, cy, z)
            l = largo * r.uniform(.85, 1.15)
            P.append(N.pluma([b, b + d * l * fuera * .8 + (0, 0, -l * .5), b + d * l * fuera + (0, 0, -l)], d + (0, 0, .25), ancho * r.uniform(.85, 1.1), (tonos or (TON,))[(i + j) % len(tonos or (TON,))], r, 6, .08, punta))
    return P


def nubes(sitios, semilla=0):
    """Clouds of the body's mane: (where, which way it faces, its top, how wide)."""
    J = [N.nube(k, 520, .036) for k in range(semilla, semilla + 2)]
    return [llevar(J[i % 2], p, mira(c, a), e) for i, (p, c, a, e) in enumerate(sitios)]


def escudos(camino, radios, n, caras, h=.0075):
    """A bird's scaled leg: a bone with broad scutes one over the next down it."""
    C, _ = E.curva(camino, 60)
    g = np.interp(np.linspace(0, 1, 60), np.linspace(0, 1, len(radios)), radios)
    P = [E.barrido(camino, list(radios))]
    for k in range(n):
        i = int(2 + 54 * k / n)
        j = min(59, i + int(54 / n) + 1)
        P.append(E.barrido([C[i], (C[i] + C[j]) / 2, C[j]], [g[i] * .98, g[i] * 1.12, g[j] * 1.24], tapa=.008))
    return talla(E.une(.006, *P), h, caras, W.ESCAMA, (0, 0, 1), 30, n, .4, .05)


# ── The pieces ──────────────────────────────────────────────────────────────────────────────────────────────────────
def ojos(x, y, z, r):
    luz = []
    for s in SX:
        o = E.malla("o", E.elipsoide((s * x, y, z), (r, r * 1.2, r)), .006, lambda P_, N_, q: np.tile(W.AZUL, (len(P_), 1)), E.material("brillo"))
        luz.append((W.R.coords(o), [tuple(p.vertices) for p in o.data.polygons], np.tile(W.AZUL, (len(o.data.vertices), 1))))
        bpy.data.objects.remove(o)
    return luz


def cabeza_el(r):
    """A great bird of prey's skull, its beak hooked and notched, dark bristles under it; and the chiru's long ringed horns."""
    craneo = E.une(.045, E.elipsoide((0, .02, .01), (.150, .175, .130)),
                   E.barrido([(0, -.08, .0), (0, -.24, -.015), (0, -.40, -.035)], [.112, .080, .060], [.098, .082, .070], (0, -.1, 1)),
                   E.barrido([(0, -.34, -.030), (0, -.50, -.040), (0, -.600, -.115), (0, -.585, -.235)], [.060, .054, .036, .004], [.066, .062, .046, .006], (0, -.3, 1)),
                   E.espejo(E.barrido([(.060, -.20, .070), (.128, -.110, .088), (.165, .0, .060)], [.030, .034, .020], [.018, .022, .016], (0, 0, 1))),                 # the brow that shades its eyes
                   E.espejo(E.barrido([(.066, -.27, -.065), (.120, -.12, -.080), (.128, .05, -.040)], [.016, .017, .020], None)))
    dientes = [E.espejo(E.barrido([(x, y, z), (x * 1.02, y - .008, z - l)], [.0125, .002])) for x, y, z, l in
               ((.040, -.49, -.070, .050), (.050, -.43, -.070, .040), (.056, -.37, -.072, .046), (.062, -.31, -.072, .038), (.070, -.25, -.074, .036))]
    cuenca = E.espejo(E.elipsoide((.128, -.105, .010), (.058, .066, .054), E.eje((.85, -.4, .2))))
    nariz = E.espejo(E.elipsoide((.052, -.355, .0), (.020, .042, .016)))
    P = [talla(E.rugosa(E.resta(.012, E.une(.010, craneo, *dientes), cuenca, nariz), .0035, 30, 3, (0, 1, .2)), .0065, 8000, W.CRANEO, (0, 1, .2), 26, 3, .4, .05)]
    for s in SX:
        P.append(N.cuerno((s * .070, .02, .10), (s * .30, .16, 1.0), 1.02, .043, .0085, 3800, 17))
        for k in range(9):                                               # its beard: the bird's own black bristles by the beak
            b = np.array((s * (.048 + .004 * k), -.42 + .035 * k, -.075))
            P.append(N.pluma([b, b + (s * .02, -.02, -.07), b + (s * .02, .01, -.14 - .008 * (k % 3))], (s, -.4, 0), .012, (0x08080a, 0x2a2a30), r, 5))
        for k in range(16):                                              # and slate feathers swept back over the skull's sides
            a = -.5 + 2.0 * k / 15
            b = np.array((s * .135 * math.cos(a * .6), .07 + .02 * (k % 2), .135 * math.sin(a)))
            l = r.uniform(.22, .34)
            P.append(N.pluma([b, b + np.array((s * .30, .85, .12 + .3 * math.sin(a))) * l * .5, b + np.array((s * .36, 1.0, .02 + .3 * math.sin(a))) * l], (s, -.2, .4), .034, SEGUNDO if k % 3 else TON, r, 6))
    return P, ojos(.112, -.100, .010, .019)


def cabeza_ella(r):
    """The musk deer's narrow skull with its long curved tusks, and a crest of the crane's black tipped feathers in place of antlers."""
    craneo = E.une(.045, E.elipsoide((0, .02, .01), (.132, .170, .125)),
                   E.barrido([(0, -.06, -.005), (0, -.24, -.055), (0, -.40, -.105), (0, -.50, -.135)], [.112, .078, .052, .034], [.090, .068, .048, .030], (0, -.3, 1)),
                   E.espejo(E.barrido([(.098, -.17, -.055), (.140, -.08, -.045), (.132, .04, -.03)], [.020, .022, .018], [.026, .030, .026], (1, 0, 0))),
                   E.espejo(E.barrido([(.040, -.15, .078), (.100, -.095, .098), (.145, -.01, .078)], [.026, .030, .020], [.018, .020, .016], (0, 0, 1))))
    cuenca = E.espejo(E.elipsoide((.114, -.105, .014), (.052, .064, .050), E.eje((.8, -.4, .3))))
    nariz = E.une(.01, E.elipsoide((0, -.455, -.095), (.024, .070, .024)), E.espejo(E.elipsoide((.028, -.30, -.040), (.010, .05, .010))))
    colmillos = [E.espejo(E.barrido([(.040, -.440, -.130), (.054, -.475, -.235), (.052, -.440, -.350), (.046, -.385, -.420)], [.022, .019, .013, .002]))]
    dientes = [E.espejo(E.barrido([(x, y, z), (x * 1.04, y - .006, z - l)], [.0125, .003])) for x, y, z, l in
               ((.060, -.375, -.125, .05), (.068, -.325, -.110, .045), (.076, -.275, -.096, .04), (.084, -.225, -.084, .035))]
    P = [talla(E.rugosa(E.resta(.012, E.une(.010, craneo, *colmillos, *dientes), cuenca, nariz), .0035, 30, 3, (0, 1, .2)), .0065, 8500, W.CRANEO, (0, 1, .25), 26, 3, .4, .05)]
    for k in range(9):                                                   # the red patch the crane carries on its crown
        b = np.array((.05 * math.sin(k * 2.4) * (k / 9), -.10 + .018 * k, .125))
        P.append(N.pluma([b, b + (0, .05, .045), b + (0, .12, .055)], (0, -.3, 1), .026, N.CORAL, r, 5))
    for s in SX:
        # the crest: two small wings back and up from the temples, as the crown she wears in peace
        for capa, (n, l0, an) in enumerate(((13, 1.0, .042), (10, .55, .036))):
            for i in range(n):
                u = i / (n - 1)
                b = np.array((s * (.105 + .02 * capa), .02 + .10 * (1 - u), .075 + .055 * u - .05 * (1 - u)))
                d = np.array((s * (.46 + .10 * u), 1.0 - .55 * u, .12 + .95 * u))
                d /= np.linalg.norm(d)
                l = (.42 + .50 * u ** 1.2) * l0 * r.uniform(.95, 1.05)
                P.append(N.pluma([b, b + d * l * .5 + (s * .035, -.01, .0), b + d * l + (0, .06, 0)], (s, -.45, .25), an, TON, r, 8, .1, PUNTA if not capa else None, .64))
        for k in range(12):
            b = np.array((s * .125, .02 + .012 * k, -.02 - .010 * k))
            l = r.uniform(.20, .32)
            P.append(N.pluma([b, b + np.array((s * .32, .6, -.5)) * l * .6, b + np.array((s * .25, .75, -.85)) * l], (s, -.2, .3), .034, TON, r, 6))
    P += nubes([((s * .150, .055, .045), (s, -.25, .2), (0, 0, 1), .17) for s in SX], 5)
    return P, ojos(.100, -.100, .014, .018)


def mandibula(r):
    """The lower jaw: his, the under half of a beak; hers, two slim bars with small teeth."""
    if ELLA:
        rama = E.espejo(E.barrido([(.080, .07, .05), (.084, .02, -.02), (.062, -.18, -.030), (.026, -.36, -.030), (0, -.40, -.022)], [.018, .022, .018, .015, .014], [.040, .034, .024, .019, .015], (1, 0, 0)))
        dientes = [E.espejo(E.barrido([(x, y, -.025), (x * 1.02, y - .004, -.025 + l)], [.011, .003])) for x, y, l in ((.020, -.385, .035), (.040, -.31, .038), (.050, -.26, .036), (.056, -.21, .034))]
    else:
        rama = E.une(.03, E.espejo(E.barrido([(.092, .07, .05), (.094, .0, -.01), (.062, -.20, -.020), (.022, -.40, -.012)], [.020, .024, .024, .022], [.036, .034, .030, .022], (1, 0, 0))), E.barrido([(0, -.24, -.030), (0, -.40, -.022), (0, -.490, .004)], [.052, .034, .006], [.022, .024, .008], (0, 0, 1)))
        dientes = [E.espejo(E.barrido([(x, y, .0), (x * 1.02, y - .004, l)], [.0105, .002])) for x, y, l in ((.038, -.36, .040), (.050, -.30, .036), (.060, -.24, .034))]
    return [talla(E.rugosa(E.une(.010, rama, *dientes), .003, 30, 4, (0, 1, 0)), .0060, 2600, W.CRANEO, (0, 1, 0), 26, 4, .4, .04),
            talla(E.elipsoide((0, -.17, -.010), (.036, .17, .012)), .010, 300, (0x1c0a0e, 0x5a2028, 0x8a3a40), radio=.04)], []


def cuello(r):
    """The neck under a collar of feathers (his, rust; hers, the crane's black one)."""
    P = [talla(E.barrido([(0, .0, -.04), (0, -.05, .14), (0, -.08, .30)], [.085, .07, .06], [.075, .06, .05], (0, -1, 0)), .012, 700, W.TENDON, (0, 0, 1), 20, 2, .3, .05)]
    v = talla(E.rugosa(E.vertebra(1.3), .02, 6, 2), .03, 420, W.HUESO, f=7, radio=.14)
    for k in range(4):
        P.append(llevar(v, (0, .035 - .028 * k, k * .085), E.eje((0, -.3, 1), (1, 0, 0)), .105 - .008 * k))
    ton = (0x08090c, 0x24272e) if ELLA else SEGUNDO
    for i in range(5):
        z = .26 - .062 * i
        for j in range(13):
            a = tau * (j + .5 * (i % 2)) / 13
            d = np.array((math.cos(a), math.sin(a), 0))
            b = d * (.070 + .010 * i) + (0, -.07 * z / .3, z)
            l = r.uniform(.17, .25)
            P.append(N.pluma([b, b + d * l * .45 + (0, 0, -l * .4), b + d * l * .55 + (0, 0, -l)], d + (0, 0, .4), .036, ton, r, 6))
    return P, W.venas([(0, -.085, .0), (.02, -.10, .14), (-.01, -.115, .28)], 3, r, .005, .012)


def torso(r):
    """The Polo beast's trunk of ribs and vertebrae without its blades: over its back and shoulders lies plumage, and
    round the root of its neck a mane of clouds. Its breast stays open: the ribs show, and what glows inside."""
    P, B = W.torso(r)
    P = P[:13] + P[15:]                                                  # (13 and 14: the blades that stand on its back and on its shoulders)
    arriba = np.array((0, math.sin(W.ENCORVA), math.cos(W.ENCORVA)))
    for i in range(9):                                                   # from the shoulders to the small of the back, each row over the next
        z = 1.10 - .125 * i
        a, b = float(np.interp(z, (.05, .4, .8, 1.1), (.19, .27, .40, .33))), float(np.interp(z, (.05, .4, .8, 1.1), (.17, .21, .29, .20)))
        n = 17
        for j in range(n):
            g = math.pi / 2 + (j + .5 * (i % 2) - n / 2 + .25) / n * 3.9    # round its back, open in front
            d = np.array((math.cos(g), math.sin(g), 0))
            o = np.array((d[0] * a, d[1] * b, z))
            l = r.uniform(.27, .36)
            P.append(N.pluma([o, o + d * l * .22 + (0, 0, -l * .5), o + d * l * .26 + (0, 0, -l)], d + (0, 0, .3), .052, SEGUNDO if (i < 2 and not ELLA) or r.random() < .12 else TON, r, 6, .08, PUNTA if ELLA and i % 4 == 3 else None, .7))
    sitios = []
    for s in SX:
        sitios += [((s * .33, -.05, 1.07), (s * .9, -.5, .3), arriba, .46), ((s * .16, -.24, 1.03), (s * .35, -1, .1), arriba, .34), ((s * .22, .20, 1.10), (s * .5, .8, .6), arriba, .44)]
    P += nubes(sitios + [((0, .27, 1.00), (0, 1, .5), arriba, .40)])
    return P, B + W.venas([(0, -.255, .40), (.03, -.29, .62), (-.02, -.30, .86)], 5, r, .0065, .03)


def pelvis(r):
    """The hips: bone, the belt of beads and flowers that is left of what it wore in peace, and the long feathers of a bird's rump."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)), E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.12)], [.03, .03, .03], [.02, .02, .02], (0, -1, 0))))
    P = [talla(E.rugosa(E.une(.02, ala, E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))), .004, 28, 9, (1, 0, 0)), .009, 3000, W.HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, W.TENDON, radio=.06)]
    for vuelta, (sx, sy, z, n) in enumerate(((.255, .165, -.04, 20), (.275, .180, -.09, 22))):
        for k in range(n):
            a = tau * (k + .5 * vuelta) / n
            d = np.array((math.sin(a), -math.cos(a), 0))
            o = np.array((sx * d[0], sy * d[1], z))
            frente, lado = max(0, -d[1]), abs(d[0])
            l = (.62 if frente > .75 else .30 if lado > .8 else .85 if d[1] > .5 else .40) * r.uniform(.85, 1.15) * (1 - .25 * vuelta)
            P.append(N.pluma([o, o + d * .09 + (0, 0, -l * .5), o + d * (.10 + .16 * max(0, d[1])) + (0, 0, -l)], d + (0, 0, .2), .062, SEGUNDO if vuelta else TON, r, 8, .1, PUNTA if not vuelta else None))
    J = [N.cuenta(t, .16, 60) for t in (N.TURQUESA, N.CORAL, N.AMBAR)] + [N.cuenta(N.MARFIL, .16, 60)]
    t = np.linspace(-math.pi, math.pi, 25)
    P.append(N.ensarta(np.c_[.285 * np.sin(t), -.195 * np.cos(t), .0 - .05 * np.cos(t) ** 2], [J[0], J[3], J[1], J[3], J[2], J[3]], .046))
    P.append(llevar(N.amapola() if ELLA else N.leontopodio(), (0, -.205, -.055), None, .20))
    P += nubes([((s * .235, -.10, .05), (s, -.7, .2), (0, 0, 1), .26) for s in SX], 3)
    return P, []


def brazo(r):
    """The upper arm: bone and sinew under plumage."""
    P = [talla(E.rugosa(W.largo(.82, .085, .066), .004, 26, 11, (0, 0, 1)), .0085, 1500, W.VIEJO, (0, 0, 1), 24, 11, .45, .05),
         talla(E.rugosa(E.barrido([(.0, .03, -.02), (.0, .05, -.36), (.0, .03, -.80)], [.10, .118, .08], [.09, .104, .07], (0, 1, 0)), .010, 12, 3, (0, 0, 1)), .011, 900, W.TENDON, (0, 0, 1), 18, 3, .3, .05)]
    P += plumaje(r, .82, .130, .088, 6, 9, .30, .050, -2.4, 2.4, tonos=(TON, TON, SEGUNDO))
    return P, W.venas([(-.06, -.07, -.10), (-.07, -.075, -.40), (-.05, -.06, -.72)], 2, r, .0045, .012)


def antebrazo(r):
    """The forearm: two bones in sinew, scaled like a bird's leg towards the wrist, and a fringe of long feathers behind it."""
    dos = E.une(.012, E.barrido([(.034, 0, 0), (.040, .0, -.43), (.030, 0, -.86)], [.056, .036, .048]), E.barrido([(-.036, .01, 0), (-.034, .015, -.43), (-.030, 0, -.86)], [.046, .030, .040]),
                E.elipsoide((0, 0, 0), (.10, .07, .065)), E.elipsoide((0, 0, -.86), (.08, .052, .052)), E.barrido([(0, .04, .02), (0, .17, .12), (0, .30, .36)], [.05, .038, .006]))
    P = [talla(E.rugosa(dos, .0035, 26, 13, (0, 0, 1)), .0080, 1800, W.VIEJO, (0, 0, 1), 24, 13, .45, .05),
         escudos([(0, .015, -.36), (0, .015, -.60), (0, .005, -.85)], [.078, .066, .052], 6, 1200)]
    P += plumaje(r, .86, .112, .090, 4, 9, .26, .046, desde=.0, hasta=.36, tonos=(TON, TON, SEGUNDO))
    for i in range(13):                                                  # the fringe: like a wing's quills along the arm
        u = i / 12
        b = np.array((.02, .055, -.06 - .70 * u))
        l = (.34 + .16 * math.sin(math.pi * u)) * r.uniform(.94, 1.06)
        P.append(N.pluma([b, b + (.03, l * .45, -l * .42), b + (.03, l * .62, -l * .88)], (1, .1, .1), .040, TON, r, 7, .1, PUNTA, .6))
    return P, W.venas([(-.05, -.04, -.08), (-.05, -.035, -.45), (-.04, -.03, -.80)], 2, r, .004, .010)


def muslo(r):
    """The thigh in a bird's long breeches."""
    P = [talla(E.rugosa(W.largo(.78, .10, .085), .004, 26, 18, (0, 0, 1)), .0090, 1400, W.VIEJO, (0, 0, 1), 24, 18, .45, .05),
         talla(E.rugosa(E.barrido([(0, .03, .04), (0, .05, -.34), (0, .03, -.76)], [.165, .180, .115], [.15, .162, .105], (0, 1, 0)), .012, 10, 5, (0, 0, 1)), .013, 1000, W.TENDON, (0, 0, 1), 16, 5, .3, .06)]
    P += plumaje(r, .78, .180, .130, 8, 13, .32, .058, desde=-.16, tonos=(TON,) if ELLA else (SEGUNDO, SEGUNDO, TON), hasta=.90)
    return P, []


def pierna(r):
    """The shin: feathers to its middle, and from there the bare scaled leg."""
    P = [talla(E.rugosa(E.une(.012, W.largo(.78, .075, .058), E.barrido([(0, -.03, .03), (0, -.10, .05), (0, -.17, .12)], [.05, .036, .006])), .0035, 26, 20, (0, 0, 1)), .0085, 1200, W.VIEJO, (0, 0, 1), 24, 20, .45, .05),
         escudos([(0, .035, -.10), (0, .045, -.36), (0, .01, -.76)], [.110, .092, .062], 8, 1700)]
    P += plumaje(r, .78, .128, .105, 4, 11, .27, .048, desde=.0, hasta=.36, tonos=(TON,) if ELLA else (SEGUNDO, SEGUNDO, TON), punta=PUNTA if ELLA else None)
    return P, []


def pie(r):
    """A bird of prey's foot: the scaled shank to the ground, three long toes forward and one behind, laid flat with the
    leg as it stands, and a hooked talon at the end of each."""
    ad, ab = np.array((0, -math.cos(PLANTA), -math.sin(PLANTA))), np.array((0, math.sin(PLANTA), -math.cos(PLANTA)))
    o = np.array((0, 0, -.44))
    lado = np.array((1.0, 0, 0))
    D, G = [], []
    for g, l in ((-.50, .34), (0, .42), (.50, .34), (math.pi, .20)):
        d = ad * math.cos(g) + lado * math.sin(g)
        p = [o - ab * .005, o + d * l * .35 - ab * .015, o + d * l * .70 - ab * .002, o + d * l + ab * .004]
        D.append(E.barrido(p, [.050, .042, .037, .032]))
        C, _ = E.curva(p, 30)
        D += [E.barrido([C[i] - d * .012, C[i], C[i] + d * .012], [.036, .047 - .0006 * i, .036], tapa=.006) for i in range(8, 29, 5)]   # its scutes
        G.append(E.barrido([p[3] - d * .01, p[3] + d * .07 - ab * .038, p[3] + d * .15 - ab * .015, p[3] + d * .19 + ab * .032], [.028, .026, .016, .002]))
    return [escudos([(0, 0, .0), (0, .0, -.24), (0, 0, -.44)], [.062, .050, .054], 6, 1100),
            talla(E.une(.008, *D), .0070, 2400, W.ESCAMA, (0, 1, 0), 30, 21, .4, .04), talla(E.une(.002, *G), .0060, 900, W.GARRA, (0, 1, 0), 26, 22, .3, .03)], []


def cola(r, k):
    """One vertebra of the tail (of three sizes) with a feather at each side; every wisp of cloud on hers."""
    P, _ = W.cola(r, k)
    e = (1.15, .9, .65)[k]
    for s in SX:
        for y, an in ((.02, .036), (.05, .030)):
            b, l = np.array((s * .04 * e, y * e, -.04)), (.30 if ELLA else .22) * (.7 + .3 * e)
            P.append(N.pluma([b, b + (s * l * .35, .03, -l * .45), b + (s * l * .5, .04 + y, -l)], (s * .3, 1, .1), an, TON if y < .03 else SEGUNDO, r, 6, .08, PUNTA if ELLA and y < .03 else None))
    return P, []


def punta_cola(r):
    """The fan the tail ends in: his, a wedge like the bearded vulture's; hers, the crane's drooping plumes."""
    P = [talla(E.barrido([(0, 0, .02), (0, .0, -.10), (0, 0, -.22)], [.032, .028, .010]), .008, 200, W.HUESO, radio=.03)]
    for capa, (n, l, an) in enumerate(((13, .88, .070), (9, .48, .056))):
        for q in np.linspace(-.72, .72, n):
            v = np.array((math.sin(q), 0, -math.cos(q)))
            b = v * .04 + (0, -.012 * capa, 0)
            ll = l * ((1 - .16 * abs(q)) if ELLA else (1.08 - .62 * abs(q)))
            P.append(N.pluma([b, b + v * ll * .5 + (0, .03, 0), b + v * ll + (0, -.06 if ELLA else .02, 0)], (0, -1, 0), an, SEGUNDO if capa else TON, r, 9, .1, PUNTA if not capa else None, .62))
    return P, []


CODO, MUN, FIN = np.array((.32, .26, -.06)), np.array((.56, .08, .58)), np.array((.30, .10, -.14))     # the wing's elbow and wrist from its root, and its finger's end from the wrist


def quillas(r, b, v, l, an, tonos, punta, desde=.62):
    v = np.asarray(v, float) / np.linalg.norm(v)
    return N.pluma([b, b + v * l * .5 + (.02, .05, 0), b + v * l + (0, .02, 0)], (.25, 1, .1), an, tonos, r, 10, .10, punta, desde)


def ala0(r):
    """The wing's arm: from the back up to the wrist, its quills hanging behind it in three layers."""
    hueso = E.une(.02, E.barrido([(0, 0, 0), CODO * .5 + (0, .03, .0), CODO], [.062, .042, .052]), E.barrido([CODO, (CODO + MUN) / 2 + (.03, .03, 0), MUN], [.050, .034, .046]), E.elipsoide(CODO, .06), E.elipsoide(MUN, .055),
                  E.barrido([MUN, MUN + (.02, -.09, .10), MUN + (.0, -.20, .13)], [.036, .024, .003]))
    P = [talla(E.rugosa(hueso, .004, 26, 51), .0090, 2600, W.HUESO, (0, 0, 1), 24, 51, .4, .05)]
    for capa, (n, l0, an, dy) in enumerate(((13, 1.0, .074, .03), (12, .60, .066, .0), (11, .32, .056, -.03))):
        for i in range(n):
            u = i / (n - 1)
            b = (CODO * (.35 + .65 * min(1, u * 3)) if u < 1 / 3 else CODO + (MUN - CODO) * (u * 1.5 - .5)) + (0, dy, 0)
            P.append(quillas(r, b, (-.10 + .30 * u, .16, -1), (.90 + .50 * u) * l0 * r.uniform(.95, 1.05), an, SEGUNDO if capa == 2 and not ELLA else TON, PUNTA if capa == 0 else None, .70))
    return P, []


def ala1(r):
    """The wing's hand, from the wrist: one long finger and the great primaries, fanned outwards."""
    P = [talla(E.rugosa(E.une(.01, E.barrido([(0, 0, 0), FIN * .5 + (.05, .01, .04), FIN], [.046, .032, .008]), E.barrido([(0, 0, .0), (.07, -.02, .05), (.15, -.02, .04)], [.028, .020, .004])), .003, 26, 52), .0085, 1100, W.HUESO, (0, 0, 1), 24, 52, .4, .05)]
    for capa, (n, l0, an, dy) in enumerate(((11, 1.0, .072, .03), (9, .52, .062, .0), (8, .28, .052, -.03))):
        for i in range(n):
            u = i / (n - 1)
            l = (1.42 + .34 * math.sin(math.pi * min(1, u * .85))) * (1 - .22 * u) * l0
            P.append(quillas(r, FIN * u + (0, dy, 0), (.20 + .62 * u, .16 - .04 * u, -1), l * r.uniform(.97, 1.03), an, SEGUNDO if capa == 2 and not ELLA else TON, PUNTA if capa == 0 else None, .58))
    return P, []


de_pie_sin_alas = W.de_pie


def de_pie(paso=0.0):
    """The game's bones, and the wings: hung from the trunk, upright however far it bends."""
    L = de_pie_sin_alas(paso)
    tor = dict(L)["torso"]
    for s in (-1, 1):
        m = np.eye(4) if s > 0 else W.espejo_x()
        a = tor @ W.en(s * ENGANCHE[0], ENGANCHE[1], ENGANCHE[2]) @ W.rx(-W.ENCORVA) @ W.rz(s * ALAS[0])
        L.append(("ala0", a @ m))
        L.append(("ala1", a @ W.en(s * MUN[0], MUN[2], -MUN[1]) @ W.rz(s * ALAS[1]) @ m))
    return L


def main(a):
    global ELLA, TON, SEGUNDO, PUNTA, ALAS
    ELLA = a[1] == "ella"
    if ELLA:
        TON, SEGUNDO, PUNTA, ALAS = N.NIEVE, (0x7d92a6, 0xdfe9f1), N.TINTA, (.22, .16)
    W.tiras, W.de_pie = colgadas, de_pie
    W.PIEZAS.update(cabeza=cabeza_ella if ELLA else cabeza_el, mandibula=mandibula, cuello=cuello, torso=torso, pelvis=pelvis, brazo=brazo, antebrazo=antebrazo, muslo=muslo, pierna=pierna, pie=pie,
                    cola0=lambda r: cola(r, 0), cola1=lambda r: cola(r, 1), cola2=lambda r: cola(r, 2), **{"cola-punta": punta_cola}, ala0=ala0, ala1=ala1)
    W.hacer(a)


if __name__ == "__main__":
    main(sys.argv[1:])
