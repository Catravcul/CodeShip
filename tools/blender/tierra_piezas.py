"""What the four bodies of the Earth sanctuary's Wendigos share (lamina_tierra.py, the man and the woman in peace;
tierra_liberados.py, both freed): the oasis' pieces (oasis_piezas.py) in other tones, and two skulls of Hell Creek.
There is no sheet of them: the design is ours, provisional (docs/design/jefes-finales.md «En el santuario de la Tierra»).

He wears the skull of the tyrannosaur, fern fronds and amber; she, the frill and the three horns of the triceratops,
magnolias and ammolite. Amber and magnolias are of that ground, and ammolite is the shell of the ammonites of the sea
beside it. The belt is of bark fibre: there was hardly any grass yet.
"""
import math

import numpy as np

import esculpir as E
import lamina_wendigo as W
import oasis_piezas as O
from nubes_piezas import junta

SX = O.SX
FRONDA = (0x12301a, 0x4c8a38, 0xc6e48c)                                # his fronds: root, middle, tip
MAGNOLIA = (0x5c1f3e, 0xe08fae, 0xfff3e6)                              # her petals
MUSGO = (0x1f7a2c, 0x86e05a, 0xecffb8)                                 # his light: what glows under the moss
POLEN = (0xfff6c8, 0xffd45a, 0xd98a1c)                                 # hers: pollen in the sun
AMBAR = (0x6a2a02, 0xd9821a, 0xffd27a)
AMONITA = (0x0b4f46, 0x35b070, 0xf0623c)                               # ammolite: green that turns red
FIBRA = (0x38210f, 0x94643a, 0xdcb483)
ESPINA = (0x241a12, 0x8d7757, 0xe9d9b6)                                # horn


def viste():
    """The oasis' pieces, in the Earth's tones: to be called before lamina_oasis or oasis_liberados take them."""
    O.HOJA, O.PETALO, O.AGUA, O.FUEGO, O.TURMALINA, O.TOPACIO, O.ORO = FRONDA, MAGNOLIA, MUSGO, POLEN, AMBAR, AMONITA, FIBRA
    O.soga.__defaults__ = (FIBRA, *O.soga.__defaults__[1:])
    O.loto.__defaults__ = (MAGNOLIA, *O.loto.__defaults__[1:])
    O.ramas.__defaults__ = (MUSGO, *O.ramas.__defaults__[1:])
    O.drusa.__defaults__ = (*O.drusa.__defaults__[:2], AMBAR, *O.drusa.__defaults__[3:])
    O.craneo_caiman, O.craneo_jaguar = craneo_tiranosaurio, craneo_triceratops


TIRANO_BORDE = [(.150, -.16, -.015), (.140, -.28, -.040), (.122, -.40, -.052), (.104, -.51, -.046), (.082, -.60, -.036), (.040, -.668, -.030)]      # the line of its upper teeth, on its left


def craneo_tiranosaurio(h=.016, caras=4200, D=None):
    """The tyrannosaur's skull, its jaw apart: as deep as it is wide behind, a narrow tall snout along -y to -,68, eyes that look ahead, the great windows of its cheek, and teeth like bananas."""
    a = E.une(.040, E.barrido([(0, .22, .120), (0, .08, .135), (0, -.06, .130)], [.170, .185, .150], [.105, .125, .120], (0, 0, 1)),
              E.barrido([(0, -.02, .095), (0, -.20, .080), (0, -.38, .062), (0, -.54, .046), (0, -.655, .034)], [.155, .118, .098, .086, .050], [.150, .128, .108, .088, .058], (0, 0, 1)),
              E.espejo(E.barrido([(.120, -.22, -.005), (.190, -.08, -.005), (.222, .08, .010), (.200, .22, .040)], [.026, .030, .032, .024], [.040, .046, .050, .040], (0, 0, 1))),
              E.espejo(E.barrido([(.070, -.24, .190), (.112, -.13, .224), (.140, -.02, .205)], [.026, .036, .024])),              # the horned brow over each eye
              E.barrido([(0, -.20, .196), (0, -.36, .168), (0, -.52, .128)], [.034, .030, .024], [.020, .020, .016], (0, 0, 1)),   # the rough ridge of its nose
              E.barrido([(-.17, .22, .190), (0, .24, .232), (.17, .22, .190)], [.030, .034, .030]))
    hueco = [E.espejo(E.elipsoide((.160, -.080, .165), (.060, .050, .058))), E.espejo(E.elipsoide((.165, -.070, .085), (.050, .026, .060))),      # the eye, a keyhole
             E.espejo(E.elipsoide((.122, -.255, .085), (.055, .078, .056), E.eje((0, .5, 1)))), E.espejo(E.elipsoide((.108, -.375, .045), (.045, .028, .026))),
             E.espejo(E.elipsoide((.064, -.580, .068), (.040, .046, .026))), E.espejo(E.elipsoide((.200, .090, .105), (.060, .052, .070))), E.espejo(E.elipsoide((.070, .140, .255), (.042, .062, .050)))]
    r = np.random.default_rng(4)
    fosas = [E.elipsoide((s * np.interp(-y, (.3, .6), (.108, .080)), y, z), (.014, .010, .009)) for s, y, z in zip(r.choice((-1, 1), 16), r.uniform(-.62, -.28, 16), r.uniform(-.03, .0, 16))]
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco, *fosas), .0055, 24, 3, (0, 1, 0)), h, caras, O.CRANEO, (0, 1, .1), 16, 3, .70, .080)]
    D = D or O.diente()
    C = E.curva(TIRANO_BORDE, 11)[0]
    for p, l in zip(C, (.07, .09, .12, .145, .125, .155, .135, .11, .125, .085, .065)):
        for s in SX:
            P.append(W.llevar(D, p * (s, 1, 1), E.eje((-s * .06, -.16, 1)), l * np.array((1.15, 1.25, 1))))
    return junta(*P)


def craneo_triceratops(h=.015, caras=4200, D=None):
    """The triceratops' skull: the beak, a horn on the nose and two over the eyes that reach ahead, and the whole frill of
    solid bone behind, its rim of small points."""
    fondo = lambda a, k=1.0: np.array((.43 * k * math.sin(a), .235 + .060 * k * math.cos(a), .115 + .40 * k * math.cos(a)))      # the rim of the frill
    gola = E.resta(.05, E.elipsoide((0, .235, .130), (.43, .050, .40), E.eje((0, .16, 1))), E.elipsoide((0, .12, .20), (.34, .040, .28), E.eje((0, .16, 1))), E.elipsoide((0, .20, -.30), (.60, .30, .24)))
    a = E.une(.035, gola, E.elipsoide((0, .07, .060), (.150, .20, .140)), E.barrido([(0, -.02, .060), (0, -.18, .020), (0, -.32, -.025), (0, -.41, -.065)], [.145, .105, .072, .034], [.135, .115, .092, .062], (0, 0, 1)),
              E.barrido([(0, -.36, -.02), (0, -.445, -.075), (0, -.455, -.150)], [.046, .034, .006], [.058, .042, .008], (0, -1, 0)),                    # the beak, hooked
              E.espejo(E.barrido([(.095, -.20, -.050), (.190, -.06, -.030), (.262, .10, -.020), (.300, .19, -.070)], [.034, .036, .034, .010])),      # the cheek and its spike
              E.barrido([(0, .08, .190), (0, .22, .330), (0, .27, .470)], [.030, .024, .018]))                                                       # the bar down its frill
    hueco = [E.espejo(E.elipsoide((.140, -.095, .090), (.050, .048, .046))), E.espejo(E.elipsoide((.066, -.315, -.010), (.046, .052, .038))), E.espejo(E.elipsoide((.155, .035, .010), (.045, .050, .035)))]
    surcos = [E.barrido([fondo(t, .45) + (0, -.030, 0), fondo(t, .68) + (0, -.018, 0), fondo(t, .88) + (0, -.022, 0)], .0065) for t in np.linspace(-1.9, 1.9, 12)]      # where the blood ran
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco, *surcos), .0050, 24, 6, (0, 0, 1)), h, int(caras * 1.25), O.CRANEO, (0, 0, 1), 16, 6, .70, .080)]
    for s in SX:
        P.append(W.talla(E.barrido([(s * .085, -.085, .150), (s * .125, -.170, .270), (s * .155, -.330, .370), (s * .150, -.520, .410), (s * .135, -.640, .430)], [.058, .052, .040, .022, .003]), h * .9, int(caras * .16), ESPINA, (0, 1, 0), 22, 3, .45, .05))
    P.append(W.talla(E.barrido([(0, -.290, .050), (0, -.330, .125), (0, -.365, .200)], [.042, .028, .003], [.052, .032, .003], (0, -1, 0)), h * .8, int(caras * .08), ESPINA, (0, 0, 1), 20, 4, .4, .04))
    D = D or O.diente()
    for t in np.linspace(-2.15, 2.15, 19):                             # the points of its rim
        d = fondo(t, 1.0) - fondo(t, .8)
        P.append(W.llevar(D, fondo(t, .985), E.eje(-d), np.array((.26, .17, .085)) * 1.0))
    return junta(*P)


def fronda(camino, cara, ancho, tonos=FRONDA, pares=13, g=.004):
    """A frond: a stalk along the line with a pair of leaflets at every step, longest near its root third."""
    C, _ = E.curva(camino, 40)
    T, A, N = E.marcos(C, cara)
    P = [O.hilo(C, g * 1.6, g * .5, (tonos[0], tonos[1], tonos[1]), 5)]
    for k in range(pares):
        u = .12 + .86 * k / (pares - 1)
        i = int(u * 39)
        l = ancho * math.sin(math.pi * min(1, .22 + .78 * u) ** .8) + ancho * .10
        for s in SX:
            d = A[i] * s + T[i] * .45
            P.append(O.lengua([C[i], C[i] + d * l * .5 + N[i] * l * .10, C[i] + d * l - N[i] * l * .12], N[i], l * .17 + g, tonos, 4, .25, (.55, 1, .6, .04)))
    return junta(*P)
