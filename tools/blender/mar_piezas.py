"""What the four bodies of the sea floor's Wendigos share (lamina_mar.py, the man and the woman in peace; mar_liberados.py,
both freed): their tones and the small pieces they are hung with. The design is ours, provisional (Berón 2026-12-27: «para los
submarinos… aletas o similar, también podrían tener una cabeza que sea cráneo de tiburón… piezas de armadura y cadenas con
esposas»).

Their people are of the look of the Sama-Bajau, the sea nomads who dive on one breath; their armour, of those who work in
the deep: the copper and the bolts of the standard diving dress, its lead, its chain. Nothing sacred is worn: no carved
grave marker (sunduk), no spirit of the ancestors, nor the dress of their weddings and their dances.
"""
import math

import numpy as np

import esculpir as E
import lamina_wendigo as W
from nubes_piezas import ensarta, junta  # noqa: F401  (the clouds' own small tools serve here too)

SX = (1, -1)
tau = 2 * math.pi
HUESO = (0x18201f, 0x87917f, 0xdfe0cb)                                 # bone long under water: greenish in its hollows
COBRE = (0x1c0d08, 0x9a5430, 0xeaa878)                                 # the diving helmet's copper
VERDIN = (0x0c2a28, 0x3f8b7c, 0xa9dccb)                                # and what the sea makes of it
PLOMO = (0x08090a, 0x34383c, 0x767c80)
HIERRO = (0x0c0a0a, 0x4d443f, 0xa2968c)
NACAR = (0x6f7f8a, 0xdfe2e4, 0xffffff)
CONCHA = (0x2f3a38, 0xa39f88, 0xece4cc)                                # the giant clam's shell
MANTO = (0x04202e, 0x1476a4, 0x5fe0e6)                                 # and the blue of its living lip
CORAL, CORAL_ELLA = (0x3a0d10, 0xc24a3c, 0xffb09a), (0x4a1430, 0xb5486e, 0xffb9bd)
CAREY = (0x120804, 0x6b3a14, 0xdca04c)
MADERA = (0x140b06, 0x5f3d22, 0xb58a58)
VIDRIO = (0x03161c, 0x1d5f6c, 0x9fe6ea)
RED = (0x0d2b26, 0x3f8a74)                                             # a lost fishing net's green twine
CUERDA = (0x3a2f20, 0xa08a62)


def cuenta(tonos, n=8):
    """A round bead of radius ,5, its light on top."""
    T = [E.rgb(t) for t in tonos]
    V, K = [(0, 0, -.5)], [T[0] * .5 + T[1] * .5]
    for i in range(1, 5):
        a = math.pi * i / 5
        for j in range(n):
            V.append((.5 * math.sin(a) * math.cos(tau * j / n), .5 * math.sin(a) * math.sin(tau * j / n), -.5 * math.cos(a)))
            K.append(T[1] + (T[2] - T[1]) * max(0, (i - 1.5) / 2.5))
    V.append((0, 0, .5))
    K.append(T[2])
    F = [(0, 1 + (j + 1) % n, 1 + j) for j in range(n)] + [(33, 25 + j, 25 + (j + 1) % n) for j in range(n)]
    F += [(1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j) for i in range(3) for j in range(n)]
    return np.array(V, float), F, np.array(K)


def concha(semilla=0, caras=1500, h=.022, costillas=5):
    """A giant clam's valve about 1 wide, its outside towards -y and its hinge up: deep ribs that end in a scalloped lip."""
    P, F = [], .62                                                     # (F: how deep the valve is)
    for k in range(costillas):
        u = (k - (costillas - 1) / 2) / ((costillas - 1) / 2)
        x, l = .46 * u, 1 - .24 * u * u
        P.append(E.barrido([(x * .16, -.02 * F, .40), (x * .62, -.27 * F, .22), (x * .96, -.33 * F, -.10 * l), (x * 1.08, -.16 * F, -.40 * l)], [.050, .120, .150, .105], [.05, .085, .095, .05], (0, -1, .25)))
    a = E.une(.030, *P)
    surcos = [E.barrido([(-.62, -.22, .20 - .13 * j), (-.32, -.325, .10 - .13 * j), (0, -.355, .06 - .13 * j), (.32, -.325, .10 - .13 * j), (.62, -.22, .20 - .13 * j)], .026) for j in range(4)]     # its years, ring over ring
    dentro = E.elipsoide((0, .12, -.06), (.52, .24, .44))
    return W.talla(E.rugosa(E.resta(.02, a, dentro, *surcos), .010, 9, semilla), h, caras, CONCHA, f=7, mancha=.30, semilla=semilla, radio=.12)


def labio(caras=420):
    """The blue lip that shows under that shell's edge."""
    t = np.linspace(-1, 1, 23)
    c = np.c_[.52 * t, -.07 - .04 * np.cos(t * 5 * math.pi), -.38 + .13 * t * t - .045 * np.cos(t * 5 * math.pi)]
    return W.talla(E.barrido(c, .040, .055, (0, -1, 0), 90), .022, caras, MANTO, f=12, mancha=.5, radio=.06)


def coral(semilla=0, caras=700, tonos=CORAL, ramas=4, h=.018):
    """A bush of staghorn coral about 1 tall from the origin up z."""
    r = np.random.default_rng(semilla + 11)
    P = []

    def crece(p, d, l, g, n):
        q = p + d * l
        P.append(E.barrido([p, (p + q) / 2 + r.normal(0, .02, 3), q], [g, g * .90, g * .74]))
        if n:
            for s in (-1, 1):
                a = np.cross(d, r.normal(0, 1, 3))
                a /= np.linalg.norm(a)
                v = d + a * s * r.uniform(.45, .75)
                crece(q - d * l * r.uniform(0, .3), v / np.linalg.norm(v), l * r.uniform(.62, .80), g * .76, n - 1)
    for k in range(ramas):
        a = tau * k / ramas + r.uniform(-.3, .3)
        v = np.array((math.cos(a) * .55, math.sin(a) * .4, 1.0))
        crece(np.zeros(3), v / np.linalg.norm(v), r.uniform(.32, .42), .062, 2)
    return W.talla(E.une(.02, *P), h, caras, tonos, f=16, mancha=.1, semilla=semilla, radio=.07)


def astas_coral(v, ramas, r0, h, caras, tonos, semilla=3):
    """Antlers of staghorn coral on her or his left: the beam `v` and its branches (points, where they start among them)."""
    P = [E.barrido(v, [r0, r0 * .95, r0 * .85, r0 * .70, r0 * .45])]
    P += [E.barrido(b, [r0 * .72, r0 * .62, r0 * .42]) for b in ramas]
    P += [E.elipsoide(b[-1], r0 * .50) for b in ramas] + [E.elipsoide(v[-1], r0 * .52)]            # the pale round tips where it grows
    return W.talla(E.rugosa(E.une(r0 * .5, *P), r0 * .10, 1.4 / r0, semilla), h, caras, tonos, (0, 0, 1), 1.2 / r0, semilla, .15, r0 * .9)


def aleta(base, puntas, g, h, caras, tonos=HUESO, tela=.35, grueso=None, veta=(0, 0, 1)):
    """A fin of bone: one ray from each point of `base` to its end in `puntas`, thick `g` at its root, joined by a bony web
    over the first `tela` of their way. The rays stand apart from there on: it reads as bone, not as a sail."""
    P, B, F = [], np.asarray(base, float), np.asarray(puntas, float)
    c = (B.mean(0) + F.mean(0)) / 2
    lado = np.cross(F.mean(0) - B.mean(0), B[-1] - B[0])
    lado /= np.linalg.norm(lado) + 1e-9
    for b, f in zip(B, F):
        m = (b + f) / 2 + (np.cross(lado, f - b) * .06)
        P.append(E.barrido([b, m, f], [g, g * .66, g * .24]))
    q = grueso or g * .42
    for (b0, f0), (b1, f1) in zip(zip(B, F), zip(B[1:], F[1:])):
        a0, a1 = b0 + (f0 - b0) * tela, b1 + (f1 - b1) * tela
        w = max(np.linalg.norm(b1 - b0), np.linalg.norm(a1 - a0)) * .56
        P.append(E.barrido([(b0 + b1) / 2, (a0 + a1) / 2], [w, w * .72], [q, q * .55], lado, 24, q))
    P.append(E.barrido(B, g * 1.15) if len(B) > 2 else E.barrido([B[0], c * 0 + (B[0] + B[1]) / 2, B[1]], g * 1.15))
    return W.talla(E.une(g * .5, *P), h, caras, tonos, veta, 1.0 / g * .35, 5, .3, g * 2.2)


def diente(largo=1.0):
    """A shark's tooth about 1 long, its point down -z, flat towards -y."""
    return W.talla(E.une(.05, E.barrido([(0, 0, 0), (.02, 0, -.45), (.10, 0, -1.0 * largo)], [.33, .22, .015], [.085, .06, .012], (0, -1, 0)), E.barrido([(-.38, 0, .06), (0, 0, .0), (.38, 0, .06)], [.10, .13, .10], [.08, .09, .08], (0, -1, 0))),
                   .035, 120, (0x5b655f, 0xe3e6da, 0xffffff), f=6, radio=.12)


def perno():
    """A bolt with its wing nut's square head, about 1 wide, facing -y."""
    return W.talla(E.une(.04, E.elipsoide((0, 0, 0), (.5, .16, .5)), E.elipsoide((0, -.18, 0), (.27, .22, .27))), .08, 90, COBRE, f=5, radio=.2)


def grillete(caras=520):
    """A shackle (half a pair of handcuffs, opened by force) about 1 wide round z: two halves, the hinge, the lug of its chain and a broken bolt."""
    t = np.linspace(.35, tau - .35, 40)
    u = np.linspace(.35, tau - .35, 80)
    aro = E.barrido(np.c_[.44 * np.sin(t), -.44 * np.cos(t), 0 * t], .135, .050, np.c_[np.sin(u), -np.cos(u), 0 * u], 80, .03)
    bisagra = E.barrido([(0, .47, -.17), (0, .47, .17)], .062)
    orejas = [E.elipsoide((s * .16, -.46, 0), (.040, .10, .10)) for s in SX]
    remaches = [E.elipsoide((.49 * math.sin(a), -.49 * math.cos(a), z), .035) for a in (1.0, 2.0, tau - 2.0, tau - 1.0) for z in (-.075, .075)]
    return W.talla(E.une(.015, aro, bisagra, *orejas, *remaches), .026, caras, HIERRO, f=7, mancha=.45, radio=.10)


def lastre():
    """A block of lead of a diver's belt, about 1 wide and 1,2 tall, facing -y, with the slots its strap goes through."""
    b = E.Forma(lambda p: np.linalg.norm(np.maximum(np.abs(p) - (.36, .10, .48), 0), axis=1) - .12, (-.52, -.26, -.64), (.52, .26, .64))
    return W.talla(E.resta(.03, b, *[E.barrido([(-.26, -.24, z), (.26, -.24, z)], .045) for z in (-.30, .30)]), .045, 260, PLOMO, f=6, mancha=.5, radio=.12)


def boya(tonos=CORAL):
    """A net's float: a ball with its groove, about 1 wide."""
    t = np.linspace(0, tau, 30)
    return W.talla(E.resta(.03, E.elipsoide((0, 0, 0), .5), E.barrido(np.c_[.5 * np.cos(t), .5 * np.sin(t), 0 * t], .05)), .06, 220, tonos, f=5, mancha=.5, radio=.1)


def malla_red(rejilla, grosor, r, tonos=RED, rotos=.10):
    """A fishing net over a grid of points (rows, columns, 3): the twine of its diamonds, with some meshes torn. (vertices, faces, colours)"""
    G = np.asarray(rejilla, float)
    n, m = G.shape[:2]
    V, F, K = [], [], []
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    for i in range(n - 1):
        for j in range(m):
            for d in (-1, 1):
                k = j + d
                if (i + j) % 2 or not 0 <= k < m or r.random() < rotos * (i / n) * 2:
                    continue
                p, q = G[i, j], G[i + 1, k]
                t = (q - p) / (np.linalg.norm(q - p) + 1e-9)
                x = np.cross(t, (.3, 1, .2))
                x /= np.linalg.norm(x)
                y = np.cross(t, x)
                o = len(V)
                c = (a + (b - a) * r.uniform(.4, 1.0))
                for e in (p, q):
                    for s in range(3):
                        V.append(e + (x * math.cos(tau * s / 3) + y * math.sin(tau * s / 3)) * grosor)
                        K.append(c * (.75 + .25 * s))
                F += [(o + s, o + (s + 1) % 3, o + 3 + (s + 1) % 3, o + 3 + s) for s in range(3)]
    return V, F, K
