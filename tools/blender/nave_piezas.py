"""What the four bodies of the water ship's Wendigos share (lamina_nave.py, the man and the woman in peace;
nave_liberados.py, both freed): the oasis' pieces (oasis_piezas.py) in other tones, and their skulls. There is no sheet of
them: the design is ours, provisional (docs/design/jefes-finales.md «En la nave de agua»).

The animals are the ship's own insignias: he wears the skull of the dolphin and the spike of the horseshoe crab, with kelp
and the light of its water; she, the plated skull of the coelacanth and two shells of nautilus where others have horns.
"""
import math

import numpy as np

import esculpir as E
import lamina_wendigo as W
import oasis_piezas as O
from nubes_piezas import junta

SX = O.SX
tau = 2 * math.pi
ALGA = (0x2a1a06, 0x8c6a1e, 0xeed883)                                  # his kelp: root, middle, tip
NACAR = (0x5e1e10, 0xcc6c40, 0xfff0de)                                 # her petals: the nautilus' russet, to its cream
AGUALUZ = (0x0a6a80, 0x3fe0e0, 0xdcfffa)                               # his light: the ship's water
VIOLETA = (0xe6dcff, 0x9a7cff, 0x3a2ab4)                               # hers: what glows in the deep
AGUAMARINA = (0x0a4a5c, 0x4ab8d0, 0xd4fbff)
PERLA = (0x8a6c80, 0xe2cad8, 0xfffaf4)
CABO = (0x1f2a33, 0x6d8796, 0xd3e2e8)                                  # rope


def viste():
    """The oasis' pieces, in the ship's tones: to be called before lamina_oasis or oasis_liberados take them."""
    O.HOJA, O.PETALO, O.AGUA, O.FUEGO, O.TURMALINA, O.TOPACIO, O.ORO = ALGA, NACAR, AGUALUZ, VIOLETA, AGUAMARINA, PERLA, CABO
    O.soga.__defaults__ = (CABO, *O.soga.__defaults__[1:])
    O.loto.__defaults__ = (NACAR, *O.loto.__defaults__[1:])
    O.ramas.__defaults__ = (AGUALUZ, *O.ramas.__defaults__[1:])
    O.drusa.__defaults__ = (*O.drusa.__defaults__[:2], AGUAMARINA, *O.drusa.__defaults__[3:])
    O.craneo_caiman, O.craneo_jaguar = craneo_delfin, craneo_celacanto


DELFIN_BORDE = [(.100, -.20, -.012), (.078, -.32, -.020), (.062, -.44, -.022), (.050, -.56, -.022), (.036, -.68, -.018), (.012, -.735, -.014)]      # the line of its upper teeth, on its left


def craneo_delfin(h=.016, caras=4200, D=None):
    """The dolphin's skull: a round high braincase with its crest, the blowhole's two holes, and a long beak of small even teeth."""
    a = E.une(.045, E.elipsoide((0, .085, .125), (.205, .175, .175)), E.barrido([(0, -.02, .070), (0, -.18, .045), (0, -.42, .022), (0, -.62, .012), (0, -.735, .004)], [.165, .112, .070, .052, .024], [.095, .060, .042, .034, .020], (0, 0, 1)),
              E.barrido([(-.17, .10, .235), (0, .13, .305), (.17, .10, .235)], [.030, .036, .030]),                                   # the crest across its crown
              E.espejo(E.barrido([(.135, -.135, .085), (.200, -.045, .100), (.212, .060, .060), (.180, .150, .030)], [.028, .032, .030, .030])))      # brow and cheek
    hueco = [E.espejo(E.elipsoide((.178, -.050, .045), (.056, .062, .042))), E.espejo(E.elipsoide((.036, -.045, .185), (.026, .040, .060))),
             E.espejo(E.elipsoide((.195, .115, .135), (.050, .060, .055))), E.barrido([(0, -.16, .100), (0, -.40, .068), (0, -.66, .046)], .011)]
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco), .0045, 24, 5, (0, 1, 0)), h, caras, O.CRANEO, (0, 1, .1), 16, 5, .70, .080)]
    D = D or O.diente()
    for p in E.curva(DELFIN_BORDE, 19)[0][:-1]:
        for s in SX:
            P.append(W.llevar(D, p * (s, 1, 1), E.eje((-s * .25, 0, 1)), np.array((.085, .085, .062))))
    return junta(*P)


def rayo(puntos, g):
    """A bare ray of a fin: a tapering bone."""
    return O.hilo(E.curva(puntos, 12)[0], g, g * .22, O.CRANEO, 5)


def craneo_celacanto(h=.015, caras=4200, D=None):
    """The coelacanth's skull: deep and short, in two halves with the joint between them that only it has, plates ridged like
    bark over the gills, a few fangs, and the rays of its first fin standing over it."""
    a = E.une(.030, E.barrido([(0, .22, .110), (0, .05, .135)], [.150, .170], [.125, .145], (0, 0, 1)), E.barrido([(0, .00, .130), (0, -.18, .105), (0, -.36, .060), (0, -.455, .020)], [.165, .150, .112, .055], [.140, .125, .092, .050], (0, 0, 1)),
              E.espejo(E.barrido([(.150, -.20, -.015), (.190, -.03, -.030), (.200, .14, -.010)], [.030, .038, .034], [.050, .060, .055], (0, 0, 1))))
    hueco = [E.espejo(E.elipsoide((.150, -.175, .120), (.056, .066, .062))), E.espejo(E.elipsoide((.050, -.425, .055), (.022, .022, .018))), E.espejo(E.elipsoide((.100, -.350, .070), (.018, .020, .016))),
             E.barrido([(-.20, .025, .10), (-.12, .025, .235), (0, .025, .285), (.12, .025, .235), (.20, .025, .10)], .013)]
    placas = []
    for x, y, z, r in ((.215, .20, .050, (.030, .125, .130)), (.200, .06, -.060, (.028, .110, .075)), (.190, .25, -.090, (.028, .090, .060))):
        q = E.elipsoide((x, y, z), r, E.eje((.12, 0, 1)))
        placas.append(E.resta(.006, q, *[E.barrido([(x + .034, y + r[1] * math.cos(t) * .95, z + r[2] * math.sin(t) * .95), (x + .038, y + .2 * r[1] * math.cos(t) - .02, z + .2 * r[2] * math.sin(t))], .006) for t in np.linspace(0, tau, 11)[:-1]]))
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco), .0055, 26, 7, (0, 1, 0)), h, caras, O.CRANEO, (0, 1, .1), 18, 7, .70, .080)]
    P += [W.talla(E.espejo(q), h * .9, int(caras * .22), O.CRANEO, (0, 1, 0), 22, 7, .5, .05) for q in placas]
    D = D or O.diente()
    for x, y, z, l in ((.045, -.440, -.018, .13), (.088, -.370, -.030, .10), (.112, -.290, -.030, .085), (.130, -.215, -.045, .075)):
        for s in SX:
            P.append(W.llevar(D, (s * x, y, z), E.eje((-s * .1, -.05, 1)), l))
    for t, l in zip(np.linspace(-.35, 1.15, 8), (.22, .31, .37, .40, .39, .35, .29, .22)):      # its fin of rays
        o = np.array((0, .02 + .16 * (t + .35) / 1.5, .270 - .03 * abs(t)))
        d = np.array((0, math.sin(t), math.cos(t)))
        P.append(rayo([o, o + d * l * .55 + (0, -.010, 0), o + d * l + (0, .040, -.01)], .016))
    return junta(*P)


def nautilo(vueltas=2.1, lados=14, pasos=64):
    """A nautilus shell, one unit from its middle to the lip, coiled in the plane y-z with its mouth ahead (-y) and low: cream,
    with the russet flames of its back. And what comes out of its mouth: a hood and its tentacles, apart (they glow)."""
    fin = -.35                                                         # where the coil ends: the mouth looks ahead
    th = np.linspace(-tau * vueltas, 0, pasos)
    r = np.exp(.176 * th)
    u = np.stack([np.zeros(pasos), -np.cos(th + fin), np.sin(th + fin)], -1)      # from the middle outwards
    C = u * (r * .60)[:, None]
    a = tau * np.arange(lados) / lados
    R_ = r * .42
    V = (C[:, None] + u[:, None] * (np.cos(a)[None, :] * R_[:, None])[..., None] + np.array((1.0, 0, 0)) * (np.sin(a)[None, :] * R_[:, None] * .92)[..., None])
    lomo = np.clip((np.cos(a)[None, :] + .55) / 1.2, 0, 1)
    llama = np.clip(np.sin(th[:, None] * 9 + 1.6 * np.sin(a)[None, :] ** 2) * 1.8, 0, 1) * lomo * (th[:, None] < -.55)
    K = O.tono3((0xfff3e2, 0xd98a58, 0x6e2412), np.clip(llama, 0, 1).ravel())
    F = [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for i in range(pasos - 1) for j in range(lados)]
    P = V.reshape(-1, 3)
    n = len(P)
    P = np.vstack([P, C[-1]])                                          # the mouth, closed by its hood
    K = np.vstack([K, O.tono3(NACAR, [.15])])
    F += [(n - lados + j, n - lados + (j + 1) % lados, n) for j in range(lados)]
    boca, sale = C[-1], np.cross((1.0, 0, 0), u[-1])
    if sale @ (C[-1] - C[-3]) < 0:
        sale = -sale
    T = []
    for k, t in enumerate(np.linspace(0, tau, 12)[:-1]):
        o = boca + (u[-1] * math.cos(t) + np.array((1.0, 0, 0)) * math.sin(t)) * .22
        l = .55 + .25 * math.sin(k * 2.3)
        q = (o - boca) * .9
        T.append(O.hilo(E.curva([o, o + sale * l * .5 + q * .6, o + sale * l * .9 + q + (0, 0, -.14 * l), o + sale * l + q * 1.3 + (0, 0, -.40 * l)], 12)[0], .038, .010, VIOLETA, 5))
    return (P, F, K), junta(*T)


def telson(l=1.0):
    """The horseshoe crab's tail spike, three-edged, along z."""
    return W.talla(E.barrido([(0, 0, 0), (0, .02 * l, .35 * l), (0, .07 * l, .70 * l), (0, .16 * l, l)], [.050, .040, .026, .004], [.062, .050, .030, .004], (0, 1, 0)), .011, 900, (0x1c140c, 0x6e5636, 0xc9b184), (0, 0, 1), 20, 3, .45, .05)


def algas(filas, e=1.0):
    """Blades of kelp that rise from the back of the skull and stream behind it: (angle, length, how far back)."""
    P = []
    for k, (a, l, y) in enumerate(filas):
        d = np.array((math.sin(a), .0, math.cos(a)))
        o = np.array((0, .20 + y, .12)) + d * (.16, 0, .10)
        q = .05 * math.sin(k * 2.1)
        P.append(O.petalo([(np.array(v) - (0, .20, .12)) * e + (0, .20, .12) for v in (o, o + d * l * .34 + (q, .14, .02), o + d * l * .50 + (-q, .40, .02), o + d * l * .46 + (q, .70, -.16))], d * .8 + (0, -.4, .3), .085 * e, ALGA, .006 * e, 4, .22, 15, 5, perfil=(.25, .8, 1, .7, .05), onda=.35))
    return P
