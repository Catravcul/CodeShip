"""
THE WENDIGOS OF THE CLOUDS, FREED (Berón 2026-12-27: «la versión liberada debe ser más animal… nuestra versión liberada del
wendigo hombre es la que mejor representa»). Beasts bent on all fours like the Polo's man, on the same bones of the game's
`Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_NUBES_EL` and `CUERPO_NUBES_ELLA`), but of the air: great wings of
bare bone that hang half folded from their backs (Berón 2026-12-27: «las alas deben ser puros huesos, pues su referencia es
el Wendigo de hielo»), his blades of bone on shoulders and limbs over a thinner plumage, the belt, the chains and the broken
shackles of what they wore in peace, a mane of clouds and a bird's scaled legs.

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
from lamina_wendigo import garra, llevar, placa, talla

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


HIERRO = (0x101316, 0x565f68, 0xb4bec6)                                 # the worn silver of the chains, the belt and the shackles


def cuchillas(caras=260):
    return [N.cuchilla(k, caras) for k in range(2)]


def colgadas(r, raices, cae, n, largos, ancho=.07):
    """Long feathers where the Polo's beast wears torn cloth: they hang from the points `raices` towards `cae`."""
    P, cae = [], np.asarray(cae, float) / np.linalg.norm(cae)
    for i in range(14 if n > 30 else n):                                 # (the trunk's, few: behind them are its ribs, its chains and the belt)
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
    """The musk deer's narrow skull with its long curved tusks, and a crest of bare bone, the wings of her crown, in place of antlers."""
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
    H = cuchillas(200)
    for k in range(9):                                                   # the red patch the crane carries on its crown
        b = np.array((.05 * math.sin(k * 2.4) * (k / 9), -.10 + .018 * k, .125))
        P.append(N.pluma([b, b + (0, .05, .045), b + (0, .12, .055)], (0, -.3, 1), .026, N.CORAL, r, 5))
    for s in SX:
        # the crest: two small wings back and up from the temples, as the crown she wears in peace
        for capa, (n, l0, an) in enumerate(((9, 1.0, .042), (7, .50, .040))):
            for i in range(n):
                u = i / (n - 1)
                b = np.array((s * (.105 + .02 * capa), .02 + .10 * (1 - u), .075 + .055 * u - .05 * (1 - u)))
                d = np.array((s * (.46 + .10 * u), 1.0 - .55 * u, .12 + .95 * u))
                d /= np.linalg.norm(d)
                l = (.42 + .50 * u ** 1.2) * l0 * r.uniform(.95, 1.05)
                P.append(N.clavar(H[i % 2], b, d, l, an * 1.55, (s, -.45, .25)))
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
    """The Polo beast's trunk of ribs and vertebrae with its blades of bone on back and shoulders; under them some plumage,
    round the root of its neck a mane of clouds, and across its breast, open, the chains it broke."""
    P, B = W.torso(r)
    arriba = np.array((0, math.sin(W.ENCORVA), math.cos(W.ENCORVA)))
    for i in range(6):                                                   # from the shoulders to the small of the back, each row over the next
        z = 1.02 - .165 * i
        a, b = float(np.interp(z, (.05, .4, .8, 1.1), (.19, .27, .40, .33))), float(np.interp(z, (.05, .4, .8, 1.1), (.17, .21, .29, .20)))
        n = 13
        for j in range(n):
            g = math.pi / 2 + (j + .5 * (i % 2) - n / 2 + .25) / n * 3.9    # round its back, open in front
            d = np.array((math.cos(g), math.sin(g), 0))
            o = np.array((d[0] * a, d[1] * b, z))
            l = r.uniform(.27, .36)
            P.append(N.pluma([o, o + d * l * .22 + (0, 0, -l * .5), o + d * l * .26 + (0, 0, -l)], d + (0, 0, .3), .052, SEGUNDO if (i < 2 and not ELLA) or r.random() < .12 else TON, r, 6, .08, PUNTA if ELLA and i % 4 == 3 else None, .7))
    sitios = []
    for s in SX:
        sitios += [((s * .17, -.23, 1.06), (s * .35, -1, .1), arriba, .32), ((s * .20, .16, 1.16), (s * .5, .8, .6), arriba, .36)]
    P += nubes(sitios)
    J = [talla(placa(k), .018, 460, W.HUESO, (0, 0, 1), 26, k, .45, .06) for k in range(3)]
    cae = -arriba
    for s in SX:                                                         # broken plates over the shoulders, two rows, as on its pauldrons in peace
        for fila, (n, rad, z, l) in enumerate(((5, .40, 1.00, .56), (4, .30, 1.13, .44))):
            for k in range(n):
                g = -1.15 + 2.3 * (k + .25 * fila) / (n - 1)
                f = np.array((s * math.cos(g), math.sin(g) * .75, 0))
                G = -(cae + f * (.42 + .25 * fila)) / np.linalg.norm(cae + f * (.42 + .25 * fila))
                x = np.cross(f, G)
                x /= np.linalg.norm(x)
                P.append(llevar(J[(k + fila) % 3], np.array((s * .06, .02, z)) + f * rad - G * l * .40, np.stack([x, np.cross(G, x), G], 1) @ np.diag((.80, .60, 1)), l))
    for a, b, c in (((-.34, -.14, 1.00), (.02, -.44, .74), (.32, -.16, .98)), ((-.30, -.18, .92), (-.06, -.44, .58), (.34, -.14, .86))):
        P.append(E.cadena([a, b, c], .072, .0105, HIERRO))
    return P, B + W.venas([(0, -.255, .40), (.03, -.29, .62), (-.02, -.30, .86)], 5, r, .0065, .03)


def pelvis(r):
    """The hips: bone, the belt it wore in peace with its skull, its beads, its plates and its chains, and the long feathers of a bird's rump."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)), E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.12)], [.03, .03, .03], [.02, .02, .02], (0, -1, 0))))
    P = [talla(E.rugosa(E.une(.02, ala, E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))), .004, 28, 9, (1, 0, 0)), .009, 3000, W.HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, W.TENDON, radio=.06)]
    for vuelta, (sx, sy, z, n) in enumerate(((.255, .165, -.04, 14), (.275, .180, -.09, 16))):
        for k in range(n):
            a = tau * (k + .5 * vuelta) / n
            d = np.array((math.sin(a), -math.cos(a), 0))
            o = np.array((sx * d[0], sy * d[1], z))
            frente, lado = max(0, -d[1]), abs(d[0])
            l = (.30 if frente > .75 else .30 if lado > .8 else .75 if d[1] > .5 else .36) * r.uniform(.85, 1.15) * (1 - .25 * vuelta)
            P.append(N.pluma([o, o + d * .09 + (0, 0, -l * .5), o + d * (.10 + .16 * max(0, d[1])) + (0, 0, -l)], d + (0, 0, .2), .062, SEGUNDO if vuelta else TON, r, 8, .1, PUNTA if not vuelta else None))
    J = [N.cuenta(t, .16, 60) for t in (N.TURQUESA, N.CORAL, N.AMBAR)] + [N.cuenta(N.MARFIL, .16, 60)]
    t = np.linspace(-math.pi, math.pi, 25)
    P.append(N.ensarta(np.c_[.285 * np.sin(t), -.195 * np.cos(t), .0 - .05 * np.cos(t) ** 2], [J[0], J[3], J[1], J[3], J[2], J[3]], .046))
    c = np.linspace(-math.pi, math.pi, 41)
    P.append(talla(E.barrido(np.c_[.272 * np.sin(c), -.182 * np.cos(c), .0 - .05 * np.cos(c) ** 2], [.018] * 41, [.052] * 41, (0, 0, 1), 160), .012, 900, (0x15100c, 0x46362a, 0x8a735c), radio=.04))
    P.append(llevar(N.craneo_ciervo(2200) if ELLA else N.craneo_ave(2200), (0, -.30, -.05), None if ELLA else E.eje((0, -1, .55), (1, 0, 0)), .38 if ELLA else .50))
    K = [talla(placa(k + 3), .018, 560, W.HUESO, (0, 0, 1), 26, k, .45, .06) for k in range(3)]
    for s in SX:                                                         # broken plates over the hips, and the chains that swing between them
        for k, (g, l) in enumerate(((.62, .44), (1.05, .54), (1.50, .58), (1.98, .50))):
            f = np.array((s * math.sin(g), -math.cos(g), 0))
            G = (np.array((0, 0, 1.0)) - f * .34) / math.hypot(1, .34)
            x = np.cross(f, G)
            P.append(llevar(K[k % 3], np.array((.30 * f[0], .205 * f[1], -.03)) - G * l * .42, np.stack([x, np.cross(G, x), G], 1) @ np.diag((.90, .60, 1)), l))
        P.append(llevar(N.amapola() if ELLA else N.leontopodio(), (s * .165, -.195, -.03), mira((s * .5, -1, 0)), .13))
        for cae, e in ((.20, .056), (.34, .064)):
            t = np.linspace(.15, 1.45, 9)
            P.append(E.cadena(np.c_[s * .33 * np.sin(t), -.26 * np.cos(t), -.06 - cae * np.sin(np.linspace(0, math.pi, 9))], e, e * .15, HIERRO))
    return P, []


W_brazo, W_antebrazo, W_muslo, W_pierna = W.brazo, W.antebrazo, W.muslo, W.pierna     # the Polo beast's own limbs, for their blades


def brazo(r):
    """The upper arm: bone and sinew under plumage, and the Polo beast's blades over it."""
    P = [talla(E.rugosa(W.largo(.82, .085, .066), .004, 26, 11, (0, 0, 1)), .0085, 1500, W.VIEJO, (0, 0, 1), 24, 11, .45, .05),
         talla(E.rugosa(E.barrido([(.0, .03, -.02), (.0, .05, -.36), (.0, .03, -.80)], [.10, .118, .08], [.09, .104, .07], (0, 1, 0)), .010, 12, 3, (0, 0, 1)), .011, 900, W.TENDON, (0, 0, 1), 18, 3, .3, .05)]
    P += W_brazo(r)[0][2:3] + plumaje(r, .82, .120, .084, 4, 7, .27, .046, -2.4, 2.4, tonos=(TON, TON, SEGUNDO))
    return P, W.venas([(-.06, -.07, -.10), (-.07, -.075, -.40), (-.05, -.06, -.72)], 2, r, .0045, .012)


def antebrazo(r):
    """The forearm: two bones in sinew, scaled like a bird's leg towards the wrist, a
    fringe of blades behind it, and a broken shackle at the wrist."""
    dos = E.une(.012, E.barrido([(.034, 0, 0), (.040, .0, -.43), (.030, 0, -.86)], [.056, .036, .048]), E.barrido([(-.036, .01, 0), (-.034, .015, -.43), (-.030, 0, -.86)], [.046, .030, .040]),
                E.elipsoide((0, 0, 0), (.10, .07, .065)), E.elipsoide((0, 0, -.86), (.08, .052, .052)), E.barrido([(0, .04, .02), (0, .17, .12), (0, .30, .36)], [.05, .038, .006]))
    P = [talla(E.rugosa(dos, .0035, 26, 13, (0, 0, 1)), .0080, 1800, W.VIEJO, (0, 0, 1), 24, 13, .45, .05),
         escudos([(0, .015, -.36), (0, .015, -.60), (0, .005, -.85)], [.078, .066, .052], 6, 1200)]
    P += plumaje(r, .86, .112, .090, 4, 9, .26, .046, desde=.0, hasta=.36, tonos=(TON, TON, SEGUNDO))
    H = cuchillas(200)
    for i in range(8):                                                   # the fringe: blades of bone, like a wing's quills along the arm
        u = i / 7
        P.append(N.clavar(H[i % 2], (.02, .055, -.06 - .66 * u), (.03, .62, -.88), (.34 + .14 * math.sin(math.pi * u)) * r.uniform(.94, 1.06), .062, (1, .1, .1)))
    P += W_antebrazo(r)[0][2:3]
    P.append(llevar(N.grillete(900), (0, .005, -.80), None, .200))        # the shackle, and what is left of its chain
    P.append(E.cadena([(0, -.125, -.81), (.02, -.150, -.92), (.02, -.130, -1.10)], .068, .0105, HIERRO))
    return P, W.venas([(-.05, -.04, -.08), (-.05, -.035, -.45), (-.04, -.03, -.80)], 2, r, .004, .010)


def muslo(r):
    """The thigh in a bird's long breeches."""
    P = [talla(E.rugosa(W.largo(.78, .10, .085), .004, 26, 18, (0, 0, 1)), .0090, 1400, W.VIEJO, (0, 0, 1), 24, 18, .45, .05),
         talla(E.rugosa(E.barrido([(0, .03, .04), (0, .05, -.34), (0, .03, -.76)], [.165, .180, .115], [.15, .162, .105], (0, 1, 0)), .012, 10, 5, (0, 0, 1)), .013, 1000, W.TENDON, (0, 0, 1), 16, 5, .3, .06)]
    P += W_muslo(r)[0][2:3] + plumaje(r, .78, .172, .125, 6, 11, .30, .056, desde=-.16, tonos=(TON,) if ELLA else (SEGUNDO, SEGUNDO, TON), hasta=.90)
    return P, []


def pierna(r):
    """The shin: feathers to its middle, and from there the bare scaled leg."""
    P = [talla(E.rugosa(E.une(.012, W.largo(.78, .075, .058), E.barrido([(0, -.03, .03), (0, -.10, .05), (0, -.17, .12)], [.05, .036, .006])), .0035, 26, 20, (0, 0, 1)), .0085, 1200, W.VIEJO, (0, 0, 1), 24, 20, .45, .05),
         escudos([(0, .035, -.10), (0, .045, -.36), (0, .01, -.76)], [.110, .092, .062], 8, 1700)]
    P += W_pierna(r)[0][2:3] + plumaje(r, .78, .120, .100, 3, 10, .25, .046, desde=.0, hasta=.30, tonos=(TON,) if ELLA else (SEGUNDO, SEGUNDO, TON), punta=PUNTA if ELLA else None)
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
    """The fan of bone the tail ends in: his, a wedge like the bearded vulture's; hers, rounder."""
    P = [talla(E.barrido([(0, 0, .02), (0, .0, -.10), (0, 0, -.22)], [.032, .028, .010]), .008, 200, W.HUESO, radio=.03)]
    H = cuchillas()
    for capa, (n, l, an) in enumerate(((9, .84, .100), (6, .40, .090))):
        for k, q in enumerate(np.linspace(-.72, .72, n)):
            v = np.array((math.sin(q), 0, -math.cos(q)))
            P.append(N.clavar(H[k % 2], v * .04 + (0, -.014 * capa, 0), v, l * ((1 - .16 * abs(q)) if ELLA else (1.08 - .62 * abs(q))), an, (0, -1, 0)))
    return P, []


CODO, MUN, FIN = np.array((.32, .26, -.06)), np.array((.56, .08, .58)), np.array((.30, .10, -.14))     # the wing's elbow and wrist from its root, and its finger's end from the wrist


def ala0(r):
    """The wing's arm: from the back up to the wrist, two bones side by side past the elbow, and blades of bone where a bird
    has its quills, a row of short ones over their heads."""
    H = cuchillas(300)
    d = np.cross(MUN - CODO, (0, 1, 0))
    d = d / np.linalg.norm(d) * .036
    hueso = E.une(.016, E.barrido([(0, 0, 0), CODO * .5 + (0, .03, .0), CODO], [.074, .046, .058]), E.elipsoide(CODO, .072),
                  E.barrido([CODO + d, (CODO + MUN) / 2 + d * 1.5 + (.01, .02, 0), MUN + d * .6], [.040, .028, .038]), E.barrido([CODO - d, (CODO + MUN) / 2 - d * 1.3 + (.01, .02, 0), MUN - d * .6], [.034, .022, .034]),
                  E.elipsoide(MUN, .064), E.barrido([MUN, MUN + (.02, -.11, .13), MUN + (.0, -.25, .16)], [.040, .028, .004]))
    P = [talla(E.rugosa(hueso, .004, 26, 51), .0090, 3800, W.HUESO, (0, 0, 1), 24, 51, .4, .05)]
    for capa, (n, l0, an, dy) in enumerate(((9, 1.0, .125, .03), (7, .34, .110, -.03))):
        for i in range(n):
            u = i / (n - 1)
            b = (CODO * (.45 + .55 * min(1, u * 3)) if u < 1 / 3 else CODO + (MUN - CODO) * (u * 1.5 - .5)) + (0, dy, 0)
            P.append(N.clavar(H[i % 2], b, (-.10 + .30 * u, .16, -1), (.86 + .50 * u) * l0 * r.uniform(.93, 1.06) * (.66 if capa == 0 and i == 4 else 1), an, (.25, 1, .1)))
    P.append(E.cadena([CODO + (0, -.07, 0), (CODO + MUN) / 2 + (.05, -.13, -.14), MUN + (0, -.07, -.03)], .070, .0105, HIERRO))
    return P, []


def ala1(r):
    """The wing's hand, from the wrist: one long finger and the great blades of bone, fanned outwards."""
    H = cuchillas(300)
    P = [talla(E.rugosa(E.une(.01, E.barrido([(0, 0, 0), FIN * .5 + (.05, .01, .04), FIN], [.054, .038, .010]), E.barrido([(0, 0, .0), (.07, -.02, .05), (.15, -.02, .04)], [.034, .024, .005])), .003, 26, 52), .0085, 1300, W.HUESO, (0, 0, 1), 24, 52, .4, .05)]
    for capa, (n, l0, an, dy) in enumerate(((8, 1.0, .130, .03), (6, .32, .110, -.03))):
        for i in range(n):
            u = i / (n - 1)
            l = (1.42 + .34 * math.sin(math.pi * min(1, u * .85))) * (1 - .22 * u) * l0
            P.append(N.clavar(H[i % 2], FIN * u + (0, dy, 0), (.20 + .62 * u, .16 - .04 * u, -1), l * r.uniform(.96, 1.04) * (.70 if capa == 0 and i == 5 else 1), an * (1 - .2 * u), (.25, 1, .1)))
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
