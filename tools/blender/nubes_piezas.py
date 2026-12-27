"""What the four bodies of the clouds' Wendigos share (lamina_nubes.py, the man and the woman in peace; nubes_liberados.py,
both freed): their tones and the small pieces they are hung with. The design is ours, provisional (Berón 2026-12-27: «puedes
crear unos wendigos provisionales… con apariencia de aire, como alas o piernas de ave o accesorios que parezcan nubes»).

The land is the high mountains of Tibet and the Karakoram. What they wear is of its animals and its flowers, in the stones
its people have long worn (turquoise, coral, amber) and in undyed wool. Nothing sacred is worn: no deities, no writing, no
prayer flags or beads, no mask of the monasteries' dances.
"""
import math

import numpy as np

import esculpir as E
import lamina_wendigo as W

SX = (1, -1)
tau = 2 * math.pi
MARFIL = (0x3c342b, 0xb3a792, 0xf4ecda)                                # bone bleached by the sun of the heights
NUBE = (0x7f95aa, 0xd6e2ec, 0xffffff)
PLATA = (0x1a2024, 0x7d8a92, 0xe2ebef)
TURQUESA, CORAL, AMBAR = (0x0a3436, 0x1c9a97, 0x86e6da), (0x380a08, 0xb83420, 0xf28a68), (0x4a2206, 0xcf8a20, 0xffd47a)
ASTA = (0x090807, 0x2a2521, 0x71675c)                                  # the chiru's horns: nearly black
ESCUDO = (0x1d1a14, 0x6d6450, 0xc9bd9c)                                # the scutes of a bird's leg
LANA = (0x9a917f, 0xe9e1cf)
GRANA = (0x4a0d0c, 0xa82a22)                                           # the red thread of the plateau's braids
PIZARRA, OXIDO = (0x1e242c, 0x5b6976), (0x6d3514, 0xc98246)            # his feathers: the bearded vulture's slate and rust
NIEVE, TINTA = (0xb9c6d2, 0xf6fafd), 0x14161c                          # hers: the black-necked crane's white, and its black tips


def pluma(camino, cara, ancho, tonos, r, m=10, abre=.12, punta=None, desde=.62):
    """A feather along a line, its face towards `cara`; `punta`, the colour of its end from `desde` of its way."""
    V, F, C = E.pluma(E.curva(camino, m)[0], cara, ancho, E.rgb(tonos[0]) * .55 + E.rgb(tonos[1]) * .45, E.rgb(tonos[1]), r, abre)
    if punta is not None:
        t = E.rgb(punta)
        for i in range(len(C)):
            k = min(1, max(0, ((i // 5) / (m - 1) - desde) / .12))
            C[i] = C[i] * (1 - k) + t * k
    return V, F, C


def nube(semilla=0, caras=900, h=.028):
    """A cloud about 1 wide facing -y: heaped puffs over a flat foot, and a curl carved on two of them."""
    r = np.random.default_rng(semilla + 40)
    B = [E.elipsoide((0, 0, .02), (.27, .20, .24)), E.elipsoide((-.26, .01, -.05), (.20, .16, .16)), E.elipsoide((.27, .02, -.04), (.21, .16, .17)), E.elipsoide((.10, .02, .19), (.17, .14, .15)),
         E.elipsoide((-.13, .03, .15), (.15, .13, .13)), E.elipsoide((.44, .03, -.10), (.11, .10, .09)), E.elipsoide((-.43, .03, -.11), (.10, .09, .08))]
    B += [E.elipsoide((r.uniform(-.35, .35), .02, r.uniform(-.02, .20)), r.uniform(.07, .11)) for _ in range(5)]
    def rizo(x, z, a, s):
        t = np.linspace(0, 1, 26)
        q = a * (1 - .82 * t)
        g = s * (t * tau * 1.35) + 1.2
        return E.barrido(np.c_[x + q * np.cos(g), -.215 + .10 * (q / a) ** 2 + .02 * t, z + q * np.sin(g)], .021)
    return W.talla(E.resta(.016, E.une(.035, *B), rizo(.0, .02, .17, 1), rizo(.27, -.03, .13, -1)), h, caras, NUBE, f=5, mancha=.10, semilla=semilla, radio=.14)


# ── Armour: bone and silver (Berón 2026-12-27: «deberían llevar hombreras o capas, cinturones, huesos; las alas deben ser puros huesos») ──

def cuchilla(k=0, caras=230):
    """A blade of bone 1 long down -z and about .1 wide, its flat towards y: a head, a joint, a groove down it and a broken
    looking edge. The wings are made of them, where a bird has its quills."""
    d = .012 * (-1) ** k
    a = E.une(.012, E.barrido([(0, 0, .0), (d, .030, -.33), (-d, .022, -.66), (0, -.035, -1)], [.030, .046, .043, .009], [.020, .016, .013, .007], (0, 1, 0)), E.elipsoide((0, 0, 0), (.044, .032, .032)), E.elipsoide((d, .030, -.36), (.054, .026, .026)))
    s = [E.barrido([(d, y, -.42), (0, y, -.60), (-d, y, -.80)], [.008, .013, .003]) for y in (.044, .004)]
    muesca = [E.elipsoide((x, .02, z), (.018, .04, .030)) for x, z in ((.050 * (-1) ** k, -.55 - .06 * k), (-.048 * (-1) ** k, -.76 + .05 * k))]
    return W.talla(E.rugosa(E.resta(.006, a, *s, *muesca), .0025, 26, k), .0095, caras, MARFIL, (0, 0, 1), 34, k, .45, .05)


def clavar(pieza, b, v, largo, ancho, cara):
    """A piece made 1 long down -z and .1 wide, from b along v, its flat towards `cara`."""
    z = -np.asarray(v, float) / np.linalg.norm(v)
    y = np.asarray(cara, float)
    y = y - z * (y @ z)
    y /= np.linalg.norm(y)
    return W.llevar(pieza, b, np.stack([np.cross(y, z), y, z], 1) @ np.diag((ancho * 10, ancho * 10, largo)))


def craneo_ave(caras=1500):
    """The bearded vulture's skull, 1 long, its hooked beak along -y, its crown up."""
    a = E.une(.05, E.elipsoide((0, .20, .05), (.23, .25, .21)), E.barrido([(0, .05, .04), (0, -.20, .02), (0, -.44, -.01)], [.17, .115, .085], [.15, .12, .10], (0, 0, 1)),
              E.barrido([(0, -.38, 0), (0, -.60, -.02), (0, -.72, -.13), (0, -.69, -.31)], [.085, .075, .050, .006], [.095, .090, .065, .008], (0, -.2, 1)),
              E.espejo(E.barrido([(.08, -.12, .13), (.19, .0, .16), (.24, .16, .10)], [.045, .050, .03], [.028, .034, .024], (0, 0, 1))))
    ojo = E.espejo(E.elipsoide((.165, .01, .125), (.085, .105, .080), E.eje((.8, -.3, .5))))
    nariz = E.espejo(E.elipsoide((.058, -.38, .075), (.028, .065, .035)))
    return W.talla(E.rugosa(E.resta(.016, a, ojo, nariz), .005, 20, 3, (0, 1, .2)), .017, caras, MARFIL, (0, 1, .2), 18, 3, .4, .07)


def craneo_ciervo(caras=1500):
    """The musk deer's skull, 1 tall seen from the front (-y), with its two tusks."""
    a = E.une(.05, E.elipsoide((0, .10, .28), (.22, .20, .20)), E.barrido([(0, .02, .22), (0, -.10, -.02), (0, -.16, -.26)], [.17, .115, .070], [.13, .10, .07], (0, -1, .3)),
              E.espejo(E.barrido([(.12, -.02, .30), (.22, .02, .27), (.24, .14, .20)], [.055, .050, .03])))
    d = E.espejo(E.barrido([(.055, -.14, -.22), (.085, -.17, -.40), (.075, -.11, -.60)], [.030, .024, .004]))
    ojo = E.espejo(E.elipsoide((.145, -.08, .20), (.080, .11, .075)))
    nariz = E.espejo(E.elipsoide((.028, -.22, -.18), (.020, .06, .045)))
    return W.talla(E.rugosa(E.resta(.014, E.une(.012, a, d), ojo, nariz), .005, 20, 5), .017, caras, MARFIL, (0, -.4, 1), 18, 5, .4, .07)


def grillete(caras=520):
    """A shackle .5 in radius round the z axis: a thick silver ring with its hinge, its lock and its eye."""
    t = np.linspace(0, tau, 40)
    a = E.une(.03, E.barrido(np.c_[.5 * np.cos(t), .5 * np.sin(t), 0 * t], [.055] * 40, [.15] * 40, (0, 0, 1), 110), E.elipsoide((0, -.56, 0), (.12, .09, .19)), E.elipsoide((0, .55, 0), (.07, .07, .20)))
    return W.talla(a, .030, caras, (0x101316, 0x565f68, 0xb4bec6), (1, 0, 0), 20, 2, .4, .1)


def cuenta(tonos, h=.10, caras=90):
    """A bead of radius ,5."""
    return W.talla(E.elipsoide((0, 0, 0), (.5, .5, .46)), h, caras, tonos, f=5, mancha=.35, radio=.3)


def flor(petalos, ancho, tonos, centro, copa=.25, capas=1):
    """A flower about 1 wide that looks along -y."""
    P = []
    for c in range(capas):
        for k in range(petalos):
            a = tau * (k + .5 * c) / petalos
            d = np.array((math.cos(a), 0, math.sin(a)))
            l = .5 - .13 * c
            P.append(W.talla(E.barrido([d * .05 + (0, -.03 * c, 0), d * l * .6 + (0, -copa * .35 - .04 * c, 0), d * l + (0, -copa - .04 * c, 0)], [ancho * .5, ancho, ancho * .25], [.020, .016, .010], (0, -1, 0), 24), .020, 60, tonos, d, 9, k, .3, .05))
    P.append(W.talla(E.une(.02, *[E.elipsoide((.075 * math.cos(q), -.07 - .06 * capas, .075 * math.sin(q)), .062) for q in np.linspace(0, tau, 7)[:-1]], E.elipsoide((0, -.09 - .06 * capas, 0), .07)), .025, 130, centro, radio=.06))
    return junta(*P)


def leontopodio():
    """The Himalaya's edelweiss (Leontopodium himalayanum): a star of white wool."""
    return flor(9, .085, (0x8f9a93, 0xe6e8dd, 0xffffff), AMBAR, .10, 2)


def amapola():
    """The blue poppy (Meconopsis)."""
    return flor(5, .22, (0x0d2f6e, 0x2f79d6, 0x9fd0ff), AMBAR, .24)


def espino(r, largo=1.0):
    """A sprig of sea buckthorn (Hippophae, the gorge's), down -z: narrow grey leaves and orange berries."""
    P = [W.talla(E.barrido([(0, 0, 0), (.03, 0, -.5 * largo), (0, -.03, -largo)], [.022, .016, .006]), .02, 70, W.ASTA, radio=.03)]
    b = W.talla(E.elipsoide((0, 0, 0), (.058, .058, .066)), .024, 40, (0x7a2a04, 0xf0861a, 0xffd070), radio=.05)
    for k in range(13):
        z, a = -largo * (.08 + .88 * k / 13), k * 2.4
        d = np.array((math.cos(a), math.sin(a), 0))
        P.append(pluma([(0, 0, z), d * .13 + (0, 0, z - .05), d * .24 + (0, 0, z - .15)], (0, -.3, 1), .020, (0x5c6d5c, 0xaebfa6), r, 4))
        if k % 3:
            P.append(W.llevar(b, d * .055 + (0, 0, z - .02)))
    return junta(*P)


def junta(*P):
    """Pieces as one piece."""
    V, F, C = [], [], []
    for v, f, c in P:
        b = len(V)
        V += [np.asarray(q) for q in v]
        F += [tuple(int(b + i) for i in q) for q in f]
        C += [np.asarray(q) for q in c]
    return np.array(V), F, np.array(C)


def cuerno(base, giro, largo, r0, h, caras, anillos=15):
    """A male chiru's horn: long, slender, ringed in front, nearly straight, its point a little forward. `giro`: which way it goes."""
    b, g = np.asarray(base, float), np.asarray(giro, float) / np.linalg.norm(giro)
    ad = np.array((0, -1.0, 0))
    c = [b, b + g * largo * .35 + ad * -.05 * largo, b + g * largo * .7 + ad * -.04 * largo, b + g * largo + ad * .07 * largo]
    C, _ = E.curva(c, 60)
    P = [E.barrido(c, [r0, r0 * .86, r0 * .60, r0 * .10])]
    for k in range(anillos):
        i = int(3 + 40 * k / anillos)
        q = r0 * (1 - .42 * i / 60)
        P.append(E.barrido([C[i] - g * q * .20, C[i], C[i] + g * q * .20], [q * 1.02, q * 1.17, q * 1.02], tapa=q * .15))
    return W.talla(E.une(r0 * .10, *P), h, caras, ASTA, g, 2.2 / r0, 3, .4, r0 * .6)


def ensarta(camino, cuentas, tam, r=None):
    """Beads along a line, end to end: `cuentas` the pieces in turn, `tam` one size or a function of 0..1."""
    C, _ = E.curva(camino, 200)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    P, x, k = [], 0.0, 0
    while True:
        e = tam(x / d[-1]) if callable(tam) else tam
        if x + e > d[-1]:
            return junta(*P)
        P.append(W.llevar(cuentas[k % len(cuentas)], [np.interp(x + e / 2, d, C[:, i]) for i in range(3)], None, e * 1.02))
        x += e
        k += 1
