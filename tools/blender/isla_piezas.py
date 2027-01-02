"""What the four bodies of the island's Wendigos share (lamina_isla.py, the man and the woman in peace; isla_liberados.py,
both freed): the oasis' pieces (oasis_piezas.py) in other tones, and their skulls. There is no sheet of them: the design is
ours, provisional (docs/design/jefes-finales.md «En la isla»).

The island is one of the Galápagos, and the animals its own insignias: he wears the skull of the giant tortoise and a hood
of plates like its shell, with the prickly pear it eats; she, the skull of the marine iguana and its crest of long spines,
with the red and the green it takes to court, and the salt it sneezes.
"""
import math

import numpy as np

import esculpir as E
import lamina_wendigo as W
import oasis_piezas as O
from nubes_piezas import junta

SX = O.SX
tau = 2 * math.pi
TUNA = (0x24381c, 0x6f9a4a, 0xe4e69a)                                  # his leaves, the prickly pear's: root, middle, tip
CORTEJO = (0x0e3a36, 0x2f9a86, 0xf0583a)                               # her petals: the marine iguana's green that turns red
FLOR = (0xb06a04, 0xffc832, 0xfff6b4)                                  # his light: the prickly pear's flower
LAVA = (0xffe6a0, 0xff6a2a, 0xb41c14)                                  # hers: the island's volcano
OLIVINO = (0x2c4206, 0x9cc832, 0xecff9c)                               # his stone: the green sand of Floreana's beach
CORAL = (0x6a0c10, 0xe0402e, 0xffb09a)
FIBRA = (0x3a2a18, 0x9a7a50, 0xe4cda0)
CAPARAZON = (0x120e0a, 0x4c4034, 0xa8957a)
PUA = (0x1a1a1a, 0x7c7668, 0xf2ead6)                                   # a spine of her crest: dark, its tip crusted with salt


def viste():
    """The oasis' pieces, in the island's tones: to be called before lamina_oasis or oasis_liberados take them."""
    O.HOJA, O.PETALO, O.AGUA, O.FUEGO, O.TURMALINA, O.TOPACIO, O.ORO = TUNA, CORTEJO, FLOR, LAVA, OLIVINO, CORAL, FIBRA
    O.soga.__defaults__ = (FIBRA, *O.soga.__defaults__[1:])
    O.loto.__defaults__ = (CORTEJO, *O.loto.__defaults__[1:])
    O.ramas.__defaults__ = (FLOR, *O.ramas.__defaults__[1:])
    O.drusa.__defaults__ = (*O.drusa.__defaults__[:2], OLIVINO, *O.drusa.__defaults__[3:])
    O.craneo_caiman, O.craneo_jaguar = craneo_tortuga, craneo_iguana


def craneo_tortuga(h=.016, caras=4200, D=None):
    """The giant tortoise's skull: short and high, no teeth but a beak with a saw's edge, great round eyes, and the long crest behind its crown."""
    a = E.une(.035, E.barrido([(0, .20, .100), (0, .04, .125), (0, -.12, .115), (0, -.27, .075), (0, -.375, .040)], [.150, .170, .158, .118, .060], [.110, .140, .135, .105, .062], (0, 0, 1)),
              E.barrido([(0, .05, .245), (0, .22, .250), (0, .42, .215), (0, .52, .170)], [.036, .030, .024, .008], [.050, .052, .040, .010], (0, 0, 1)),
              E.espejo(E.barrido([(.120, -.22, .010), (.188, -.06, .010), (.205, .10, .030), (.180, .21, .060)], [.028, .032, .034, .030], [.044, .050, .060, .060], (0, 0, 1))),
              E.espejo(E.barrido([(.082, -.255, .165), (.130, -.13, .205), (.155, -.00, .180)], [.024, .032, .026])),
              E.barrido([(.145, -.12, -.040), (.118, -.27, -.045), (.040, -.375, -.050), (0, -.395, -.075), (-.040, -.375, -.050), (-.118, -.27, -.045), (-.145, -.12, -.040)], .017, .050, (0, 0, 1)))      # the beak's edge
    hueco = [E.espejo(E.elipsoide((.142, -.135, .105), (.062, .066, .060))), E.elipsoide((0, -.385, .070), (.040, .046, .030)), E.espejo(E.elipsoide((.150, .135, .175), (.085, .100, .062))), E.espejo(E.elipsoide((.205, .190, .020), (.040, .046, .052)))]
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco), .0050, 24, 3, (0, 1, 0)), h, caras, O.CRANEO, (0, 1, .1), 16, 3, .70, .080)]
    D = D or O.diente()
    for x, y in ((.030, -.385), (.066, -.350), (.094, -.305), (.116, -.255), (.132, -.200), (.142, -.145)):
        for s in SX:
            P.append(W.llevar(D, (s * x, y, -.072), E.eje((-s * .05, 0, 1)), np.array((.12, .10, .045))))
    return junta(*P)


def craneo_iguana(h=.015, caras=4200, D=None):
    """The marine iguana's skull: short, its snout blunt to graze the rocks, cones of bone over the crown, small close teeth."""
    a = E.une(.032, E.barrido([(0, .22, .100), (0, .06, .120), (0, -.12, .112), (0, -.26, .085), (0, -.345, .055)], [.155, .172, .150, .112, .078], [.105, .130, .122, .100, .066], (0, 0, 1)),
              E.espejo(E.barrido([(.115, -.24, .0), (.182, -.07, -.010), (.212, .10, .0), (.190, .24, .030)], [.026, .030, .034, .028], [.040, .042, .052, .046], (0, 0, 1))),
              E.espejo(E.barrido([(.080, -.235, .170), (.128, -.11, .210), (.150, .02, .190)], [.024, .034, .028])))
    hueco = [E.espejo(E.elipsoide((.142, -.110, .115), (.060, .060, .056))), E.espejo(E.elipsoide((.046, -.345, .085), (.024, .030, .022))), E.espejo(E.elipsoide((.090, .130, .225), (.050, .078, .050))), E.espejo(E.elipsoide((.205, .120, .090), (.050, .066, .042)))]
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco), .0060, 26, 6, (0, 0, 1)), h, caras, O.CRANEO, (0, 0, 1), 18, 6, .70, .080)]
    cono = W.talla(E.barrido([(0, 0, -.2), (0, .03, .45), (0, .12, 1.0)], [.50, .34, .05]), .09, 160, PUA, (0, 0, 1), 6, 2, .3, .1)
    for x, y, z, e in ((.040, -.285, .175, .060), (.085, -.235, .185, .052), (.0, -.235, .195, .066), (.045, -.180, .215, .074), (.0, -.125, .225, .070), (.060, -.095, .235, .078), (.115, -.190, .200, .052), (.130, -.080, .228, .064), (.095, -.010, .228, .066), (.145, .030, .200, .056)):
        for s in (SX if x else (1,)):
            P.append(W.llevar(cono, (s * x, y, z), E.eje((s * x * 2.2, -.25, 1)), e))
    D = D or O.diente()
    for x, y, z in E.curva([(.030, -.385, -.008), (.078, -.345, -.014), (.108, -.265, -.022), (.135, -.17, -.030), (.150, -.08, -.034)], 11)[0]:
        for s in SX:
            P.append(W.llevar(D, (s * x, y, z), E.eje((-s * .1, 0, 1)), np.array((.11, .13, .070))))
    return junta(*P)


def placa(anillos=6, alto=.34, tonos=CAPARAZON):
    """A plate of the tortoise's shell, one unit across its half, its face towards z: six-sided, a step for each year it grew."""
    V, K, F = [(0, 0, alto)], [.75], []
    for i in range(1, 2 * anillos + 1):
        q = (i + 1) // 2 / anillos                                     # two rings of points at each step: its edge and its foot
        z = alto * (1 - q ** 1.7) - (.030 if i % 2 == 0 else 0)
        for j in range(18):
            t = tau * j / 18
            m = 1 / max(.866, math.cos((t % (tau / 6)) - tau / 12)) * .90
            V.append((q * m * math.cos(t), q * m * math.sin(t), z))
            K.append((.62 - .35 * q + .05 * math.sin(j * 5 + i)) if i % 2 else .06)
    F += [(0, 1 + j, 1 + (j + 1) % 18) for j in range(18)]
    for i in range(2 * anillos - 1):
        a, b = 1 + i * 18, 1 + (i + 1) * 18
        F += [(a + j, b + j, b + (j + 1) % 18, a + (j + 1) % 18) for j in range(18)]
    return np.array(V, float), F, O.tono3(tonos, K)


def capucha(c, R_, e, filas=((.35, 5), (.80, 7), (1.22, 9))):
    """A hood of those plates behind the head, open to the front like the shell of the saddlebacked ones: a piece of a dome
    of radius R_ round c, its plates e big."""
    Q, P = placa(), []
    for el, n in filas:
        for t in np.linspace(-1.35, 1.35, n):
            d = np.array((math.sin(t) * math.sin(el + .25), math.cos(t) * math.sin(el + .25) * .9 + .10, math.cos(el + .25)))
            d /= np.linalg.norm(d)
            P.append(W.llevar(Q, np.asarray(c, float) + d * np.asarray(R_, float), E.eje(d + (0, -.18, .12)), np.array((e, e, e)) * (1 - .10 * abs(t))))
    return P


def pua(l=1.0):
    """A spine of the crest, flat and a little bent back, along z."""
    return W.talla(E.barrido([(0, 0, -.06), (0, .0, .35), (0, .06, .72), (0, .20, 1.0)], [.050, .040, .026, .004], [.120, .095, .055, .006], (0, 1, 0)), .024, 420, PUA, (0, 0, 1), 9, 4, .35, .05)


def cresta(camino, largos, n=15):
    """The crest: spines along a line over the crown and down the nape, each standing away from it."""
    C, _ = E.curva(camino, n)
    T = np.gradient(C, axis=0)
    Q, P = pua(), []
    for p, t, l in zip(C, T, np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(largos)), largos)):
        d = np.cross((1.0, 0, 0), t / np.linalg.norm(t))
        d = d if d[2] > -.3 and d @ (p - C.mean(0)) > -1 else -d
        P.append(W.llevar(Q, p, E.eje(d + t / np.linalg.norm(t) * .35), l))
    return P
