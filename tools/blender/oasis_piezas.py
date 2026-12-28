"""What the four bodies of the underground oasis' Wendigos share (lamina_oasis.py, the man and the woman in peace;
oasis_liberados.py, both freed): their tones and the pieces they are hung with. The design is ours, provisional.

Berón, 2026-12-28: «del [colosal] de fuego saldrá la mujer y del de agua el hombre… el oasis existe gracias a la cooperación
de ambos elementos». So they are cut from his two sheets of the oasis' colossal commanders: the same pierced bone for both,
and over it his, broad leaves of periwinkle glass, hanging globes and threads of water; hers, petals from purple to embers,
flames and lanterns that drip light. What one has bending down, the other has rising. Each wears one half of the same disc.

They are of mixed blood, as most of Brazil is. What they wear of that land is its stones (the copper blue tourmaline of
Paraíba for him, the imperial topaz of Ouro Preto for her) and the coiled golden grass of Jalapão. Nothing sacred is
worn: no feather headdress, no body paint of its peoples, no beads of the saints.
"""
import math

import numpy as np
from scipy.spatial import Voronoi

import esculpir as E
import lamina_wendigo as W
import mar_piezas as M
from nubes_piezas import junta

SX = (1, -1)
tau = 2 * math.pi
HUESO = (0x3a281c, 0xc2a88a, 0xf8ecd6)                                 # the colossals' pierced bone, warm
CRANEO = (0x2c1c12, 0xa98d6c, 0xf0dfc2)                                # their skulls, older
NERVIO = (0xa58560, 0xdcc49e, 0xfaeed6)                                # the ribs of their leaves
BASALTO = (0x07070b, 0x2b2932, 0x6b6878)
ORO = (0x5a3306, 0xc98f28, 0xffe08a)                                   # the golden grass
HOJA = (0x40397e, 0x7f9ae0, 0xdcebff)                                  # his leaves: root, middle, tip
PETALO = (0x4a0a44, 0xb01c58, 0xff7a24)                                # her petals
AGUA = (0x0b5f8c, 0x2fc4ee, 0xc4f8ff)
FUEGO = (0xffe07a, 0xff8f1c, 0xd62d0c)                                 # a flame: root, middle, tip
TURMALINA = (0x044a54, 0x12c0c6, 0xa4fff2)
TOPACIO = (0x7a2204, 0xe26a16, 0xffb45e)
HIERRO = M.HIERRO


def tono3(tonos, k):
    T = np.array([E.rgb(t) for t in tonos])
    k = np.clip(np.asarray(k, float), 0, 1)
    return np.stack([np.interp(k, (0, .5, 1), T[:, c]) for c in range(3)], -1)


def hilo(P, g0, g1, tonos, lados=3):
    """A thin tube along the points P, from g0 thick to g1, its colour through three tones."""
    P = np.asarray(P, float)
    n = len(P)
    T, A, N = E.marcos(P, (.21, .34, .92))
    s = np.linspace(0, 1, n)
    g = g0 + (g1 - g0) * s
    a = tau * np.arange(lados) / lados
    V = (P[:, None] + (A[:, None] * np.cos(a)[None, :, None] + N[:, None] * np.sin(a)[None, :, None]) * g[:, None, None]).reshape(-1, 3)
    K = np.repeat(tono3(tonos, s), lados, 0) * np.tile(np.linspace(.8, 1.1, lados), n)[:, None]
    return V, [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for i in range(n - 1) for j in range(lados)], K


def soga(P, g, tonos=ORO, lados=6, paso=2):
    """A coil of golden grass: a round rope, its stems bound at every step by a darker stitch."""
    v, f, _ = hilo(P, g, g, tonos, lados)
    n = len(P)
    k = np.array([[.55 + .35 * math.sin(j * 2.4) if (i + j // 2) % (paso + 2) else .12 for j in range(lados)] for i in range(n)]).ravel()
    return v, f, tono3(tonos, k)


def petalo(camino, cara, ancho, tonos, g=.004, nervios=5, copa=.22, m=15, n=7, nervio=NERVIO, perfil=(.22, .72, 1, .62, .02), onda=0.0, rama=1.0):
    """A leaf of the colossals: a cupped blade along a line, its face towards `cara`, held in a frame of bone: the rib down its
    middle, the ribs to its edge, the cells between them, and the rim. All of it reads from both sides."""
    C, _ = E.curva(camino, m)
    T, A, N = E.marcos(C, cara)
    s = np.linspace(0, 1, m)
    w = ancho * np.interp(s, np.linspace(0, 1, len(perfil)), perfil)
    w = np.convolve(np.r_[w[0], w, w[-1]], (.25, .5, .25), "valid")

    def en(u, v):
        f = [np.stack([np.interp(u, s, Q[:, c]) for c in range(3)], -1) for Q in (C, A, N)]
        q = np.interp(u, s, w)
        v = np.asarray(v, float)
        return f[0] + f[1] * (q * v)[..., None] - f[2] * (q * copa * v * v + onda * q * np.sin(u * 17) * v * v)[..., None]
    U, Q = np.meshgrid(s, np.linspace(-1, 1, n), indexing="ij")
    V = en(U.ravel(), Q.ravel())
    K = tono3(tonos, (U + .10 * np.cos(Q * 9) * (1 - U) - .10 * (1 - np.abs(Q)))).reshape(-1, 3) * (.86 + .22 * np.abs(Q).ravel())[:, None]
    F = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(m - 1) for j in range(n - 1)]
    P = [(V, F, K), hilo(en(s, 0 * s), g * 1.7, g * .5, nervio, 5)]
    for l in SX:
        P.append(hilo(en(s, l + 0 * s), g, g * .6, nervio))
        medios = []
        for k in range(nervios):
            a = .06 + .70 * k / nervios
            t = np.linspace(0, 1, 5)
            P.append(hilo(en(a + .17 * t ** 1.3 * rama, l * t), g * .85, g * .5, nervio))
            medios.append((a + .17 * .5 ** 1.3, .5))
        for (a, v), (b, _) in zip(medios, medios[1:]):                 # the cells between two ribs
            t = np.linspace(0, 1, 3)
            P.append(hilo(en(a + (b - a) * t, l * (v + .16 * np.sin(t * math.pi))), g * .5, g * .5, nervio))
    return junta(*P)


def lengua(camino, cara, ancho, tonos, m=9, grueso=.45, perfil=(.5, 1, .8, .4, .02)):
    """A tongue of flame, or of water: a soft blade with four edges that ends in a point."""
    C, _ = E.curva(camino, m)
    T, A, N = E.marcos(C, cara)
    s = np.linspace(0, 1, m)
    w = ancho * np.interp(s, np.linspace(0, 1, len(perfil)), perfil)
    V = np.stack([C - A * w[:, None], C + N * w[:, None] * grueso, C + A * w[:, None], C - N * w[:, None] * grueso], 1).reshape(-1, 3)
    K = np.repeat(tono3(tonos, s), 4, 0) * np.tile((.9, 1.1, .9, 1.1), m)[:, None]
    return V, [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(m - 1) for j in range(4)], K


def ramas(base, d, largo, ancho, r, tonos=AGUA, n=2, cara=(0, -1, 0), abre=.55):
    """Water that rises and forks as the crown of the colossal does. A list of tongues."""
    b, d = np.asarray(base, float), np.asarray(d, float) / np.linalg.norm(d)
    lado = np.cross(d, cara)
    lado /= np.linalg.norm(lado) + 1e-9
    o = r.uniform(-.12, .12) * largo
    f = b + d * largo + lado * o
    P = [lengua([b, b + d * largo * .35 - lado * o * .8, b + d * largo * .7 + lado * o * .3, f], cara, ancho, tonos)]
    if n:
        for s in SX:
            q = b + d * largo * r.uniform(.25, .55) - lado * o * .5
            v = d + lado * s * r.uniform(.7, 1.2) * abre + np.asarray(cara, float) * r.uniform(-.25, .25)
            P += ramas(q, v, largo * r.uniform(.45, .62), ancho * .62, r, tonos, n - 1, cara, abre)
    else:
        P.append(W.llevar(M.cuenta(tonos[1:] + tonos[2:], 5), f + d * ancho * 1.6, None, ancho * 1.3))      # the drop that leaves it
    return P


def calado(mapa, nu, nv, g, h, caras, semilla=0, tonos=HUESO, borde=1.25, mueve=.33, quita=0):
    """The colossals' pierced bone over a surface: `mapa(u, v)` a point for u, v in 0..1; about nu by nv holes, bars g thick."""
    r = np.random.default_rng(semilla + 5)
    Q = np.array([((i + .5 + .5 * (j % 2) - .25 + r.uniform(-mueve, mueve)) / nu, (j + .5 + r.uniform(-mueve, mueve)) / nv) for i in range(nu) for j in range(nv)]).clip(.03, .97)
    esp = np.concatenate([Q] + [np.c_[a - Q[:, 0], Q[:, 1]] for a in (0, 2)] + [np.c_[Q[:, 0], a - Q[:, 1]] for a in (0, 2)])      # mirrored over each side, so that the cells end there
    V = Voronoi(esp)
    B, vistos = [], set()
    for a, b in V.ridge_vertices:
        if a < 0 or b < 0:
            continue
        p, q = V.vertices[a], V.vertices[b]
        if min(p.min(), q.min()) < -.001 or max(p.max(), q.max()) > 1.001:
            continue
        c = (round(float(min(p[0], q[0])), 4), round(float(min(p[1], q[1])), 4), round(float(max(p[0], q[0])), 4), round(float(max(p[1], q[1])), 4))
        if c in vistos:
            continue
        vistos.add(c)
        filo = all(min(abs(e - 0), abs(e - 1)) < .002 for e in (p[0], q[0])) and abs(p[0] - q[0]) < .01 or all(min(abs(e), abs(e - 1)) < .002 for e in (p[1], q[1])) and abs(p[1] - q[1]) < .01
        P = [np.asarray(mapa(*(p + (q - p) * t)), float) for t in (0, .5, 1)]
        if np.linalg.norm(P[2] - P[0]) < g * .6:
            continue
        e = g * (borde if filo else 1)
        B.append(E.barrido(P, [e * 1.35, e * .82, e * 1.35], n=14))
    return W.talla(E.rugosa(E.une(g * .9, *B), g * .14, .5 / g, semilla), h, caras, tonos, f=.4 / g, mancha=.28, semilla=semilla, radio=g * 2.6)


def cristal(largo, r, tonos, lados=6):
    """One prism with its point, up z."""
    a = tau * np.arange(lados) / lados
    c = np.c_[np.cos(a), np.sin(a)] * r
    V = np.concatenate([np.c_[c * .9, 0 * a], np.c_[c, 0 * a + largo * .74], [(r * .15, 0, largo)]])
    # (each side its own points, so that its edges stay sharp)
    P, F, K = [], [], []
    for j in range(lados):
        k = (j + 1) % lados
        for q, t in (((j, k, lados + k, lados + j), (.05, .05, .6, .6)), ((lados + j, lados + k, 2 * lados), (.65, .65, 1))):
            F.append(tuple(range(len(P), len(P) + len(q))))
            P += [V[i] for i in q]
            K += list(tono3(tonos, t) * (.72 + .38 * (.5 + .5 * math.cos(a[j] - .8))))
    return np.array(P), F, np.array(K)


def drusa(semilla=0, n=9, tonos=TURMALINA, abre=.75):
    """A druse about 1 tall that grows up z."""
    r = np.random.default_rng(semilla + 3)
    P = []
    for k in range(n):
        a, t = r.uniform(0, tau), (k / n) ** .7 * abre
        d = np.array((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))
        P.append(W.llevar(cristal((1 - .62 * k / n) * r.uniform(.85, 1.1), r.uniform(.085, .13), tonos), d * (1, 1, 0) * .16, E.eje(d, (math.cos(k), math.sin(k), 0))))
    return junta(*P)


def bola(tonos, n=10):
    """A globe of radius ,5 that carries its light inside."""
    v, f, _ = M.cuenta(tonos, n)
    return v, f, tono3(tonos, .55 + .55 * np.abs(v[:, 0] * .8 + v[:, 2] * .9))


def garras_orbe():
    """The four fingers of bone that hold a globe of radius ,5 from above, and its stalk up to z 1,1."""
    P = [E.barrido([(0, 0, 1.15), (0, 0, .80), (0, 0, .52)], [.05, .075, .12])]
    for k in range(4):
        a = tau * k / 4 + .4
        d = np.array((math.cos(a), math.sin(a), 0))
        P.append(E.barrido([(0, 0, .60), d * .38 + (0, 0, .42), d * .56 + (0, 0, .04), d * .44 + (0, 0, -.30)], [.085, .075, .060, .012]))
    return W.talla(E.une(.05, *P), .050, 420, HUESO, f=5, radio=.16)


def gota(tonos):
    """The thread of light that falls from a globe: about 1 long down -z, with its drops."""
    P = [hilo([(0, 0, 0), (0, 0, -.3), (0, 0, -.62)], .035, .012, tonos)]
    for z, e in ((-.70, .10), (-.84, .075), (-.97, .05)):
        P.append(W.llevar(M.cuenta(tonos, 5), (0, 0, z), None, e))
    return junta(*P)


def loto(tonos=PETALO, g=.012):
    """The lily of the fire colossal, about 1 wide, open towards -y; and its heart, which glows, apart."""
    P = []
    for n, l, alza, a0 in ((7, .52, .10, 0), (6, .44, .24, .4), (5, .32, .34, .1)):
        for k in range(n):
            a = a0 + tau * k / n
            d = np.array((math.cos(a), 0, math.sin(a)))
            P.append(petalo([d * .06, d * l * .5 + (0, -alza * .25, 0), d * l * .85 + (0, -alza * .75, 0), d * l + (0, -alza * 1.25, 0)], (0, -1, 0), .125, tonos, g, 2, -.3, 6, 3))
    B = [W.llevar(M.cuenta(FUEGO, 6), (0, -.10, 0), None, .20)]
    for k in range(9):
        a = tau * k / 9
        p = np.array((math.cos(a) * .13, -.30 - .04 * (k % 3), math.sin(a) * .13))
        B += [hilo([(0, -.08, 0), p * (.7, .6, .7), p], .010, .008, FUEGO), W.llevar(M.cuenta(FUEGO, 5), p, None, .045)]
    return junta(*P), junta(*B)


def media(tonos):
    """Half of a broken disc 1 wide, facing -y: its edge runs in waves, and the other's (the same, turned half round) fits in it."""
    def f(p):
        x, y, z = p.T
        return np.max([(.13 * np.sin(z * tau * 1.5) - x) * .75 + .010, np.hypot(x, z) - .5, np.abs(y) - .055, .045 - np.hypot(x - .30, z - .20)], 0)
    return W.talla(E.Forma(f, (-.55, -.1, -.55), (.55, .1, .55)), .022, 620, tonos, f=6, mancha=.45, radio=.08)


def mandala(vueltas=4, g=.045):
    """A disc of coiled golden grass 1 wide, facing -y."""
    t = np.linspace(.6, vueltas * tau, 26 * vueltas)
    q = .5 * t / t[-1]
    return soga(np.c_[q * np.cos(t), 0 * t - .02 * np.cos(q * 5), q * np.sin(t)], .5 / vueltas * .56, ORO, 5)


def diente():
    """A cone tooth 1 long down -z."""
    return W.talla(E.barrido([(0, 0, .12), (0, -.03, -.4), (0, .04, -1)], [.17, .13, .012]), .05, 80, (0x5e4a32, 0xd3bf9a, 0xf8eed8), f=6, radio=.12)


CAIMAN_BORDE = [(.176, -.08, -.030), (.160, -.22, -.045), (.128, -.36, -.022), (.112, -.46, -.040), (.122, -.57, -.052), (.098, -.67, -.040), (.040, -.725, -.030)]      # the line of its upper teeth, on its left


def craneo_caiman(h=.016, caras=4200, D=None):
    """The yacare caiman's skull: its snout along -y to -,73, flat and broad, the orbits on top of it, two windows behind them; and its teeth."""
    a = E.une(.045, E.barrido([(0, .22, .085), (0, .10, .115), (0, -.02, .115)], [.155, .165, .130], [.035, .048, .055], (0, 0, 1)),
              E.barrido([(0, .12, .02), (0, -.10, .035), (0, -.28, .030), (0, -.44, .014), (0, -.58, .006), (0, -.70, .008), (0, -.735, .008)], [.190, .182, .150, .112, .122, .092, .040], [.095, .088, .066, .052, .052, .044, .020], (0, 0, 1)),
              E.espejo(E.barrido([(.135, -.24, .005), (.196, -.06, -.005), (.215, .10, .0), (.205, .24, .015)], [.030, .034, .034, .022])),
              E.espejo(E.barrido([(.030, -.205, .092), (.052, -.12, .150), (.088, -.01, .168), (.120, .08, .150)], [.018, .026, .026, .016])),
              E.espejo(E.barrido([(.130, -.17, .070), (.158, -.06, .110), (.150, .06, .120)], [.016, .020, .018])),
              E.barrido([(-.03, -.655, .048), (0, -.685, .055), (.03, -.655, .048)], [.030, .034, .030]))
    hueco = [E.espejo(E.elipsoide((.108, -.075, .135), (.034, .072, .060))), E.espejo(E.elipsoide((.080, .125, .165), (.034, .045, .045))), E.espejo(E.elipsoide((.024, -.665, .085), (.015, .022, .030))),
             E.espejo(E.elipsoide((.195, .02, .055), (.030, .055, .022)))]
    r = np.random.default_rng(4)
    fosas = [E.elipsoide((x, y, .095 if y > -.2 else .078 - .02 * (y < -.4)), (.013, .018, .022)) for x, y in zip(r.uniform(-.09, .09, 22), r.uniform(-.60, -.16, 22))]      # its bone is pitted
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco, *fosas), .0045, 26, 3, (0, 1, 0)), h, caras, CRANEO, (0, 1, .1), 16, 3, .70, .080)]
    D = D or diente()
    n = 13
    C = E.curva(CAIMAN_BORDE, n)[0]
    for i, p in enumerate(C):
        l = (.055, .06, .075, .06, .05, .05, .085, .105, .07, .06, .10, .07, .05)[i]
        for s in SX:
            P.append(W.llevar(D, p * (s, 1, 1), E.eje((-s * .12, .03, 1)), l))
    return junta(*P)


def craneo_jaguar(h=.015, caras=4200, D=None):
    """The jaguar's skull: short and broad, wide arches for the strongest bite of the cats, a crest, and four great canines (here the upper two)."""
    a = E.une(.045, E.elipsoide((0, .07, .065), (.165, .22, .150)), E.barrido([(0, -.04, .05), (0, -.20, .020), (0, -.33, -.015), (0, -.395, -.030)], [.150, .128, .108, .072], [.135, .110, .082, .055], (0, 0, 1)),
              E.espejo(E.barrido([(.095, -.24, -.045), (.205, -.17, -.035), (.262, -.02, -.012), (.215, .13, .012), (.13, .17, .03)], [.034, .034, .030, .028, .024], [.026, .044, .040, .030, .022], (0, 0, 1))),
              E.espejo(E.barrido([(.036, -.205, .125), (.110, -.155, .152), (.185, -.060, .118)], [.026, .034, .018])),
              E.barrido([(0, -.06, .200), (0, .10, .232), (0, .25, .205), (0, .33, .130)], [.016, .017, .018, .020], [.030, .040, .046, .040], (0, 0, 1)),
              E.barrido([(-.06, -.375, -.075), (0, -.405, -.078), (.06, -.375, -.075)], [.026, .028, .026]), E.espejo(E.elipsoide((.080, -.345, -.070), (.036, .042, .046))))
    hueco = [E.espejo(E.elipsoide((.122, -.185, .060), (.054, .070, .054), E.eje((.75, -.6, .2)))), E.elipsoide((0, -.405, .012), (.040, .062, .042)), E.espejo(E.elipsoide((.170, .01, .030), (.045, .085, .070))), E.espejo(E.elipsoide((.070, -.270, .035), (.010, .016, .012)))]
    suturas = [E.espejo(E.barrido([(.012, -.330, .048), (.020, -.240, .108), (.014, -.150, .168), (.0, -.080, .196)], .0055)), E.espejo(E.barrido([(.128, .02, .150), (.100, .09, .188), (.030, .12, .230)], .0055))]
    P = [W.talla(E.rugosa(E.resta(.010, a, *hueco, *suturas), .0045, 26, 6, (0, 1, 0)), h, caras, CRANEO, (0, 1, .1), 16, 6, .70, .080)]
    D = D or diente()
    for x, y, z, l, inc in ((.080, -.372, -.080, .170, .04), (.018, -.412, -.092, .052, 0), (.042, -.405, -.092, .062, 0), (.104, -.285, -.075, .06, 0), (.112, -.225, -.070, .10, .1), (.116, -.165, -.065, .075, .1)):
        for s in SX:
            P.append(W.llevar(D, (x * s, y, z), E.eje((-s * .04, inc, 1)), l * np.array((1.5, 1.5, 1)) if l < .2 else l * np.array((1.25, 1.35, 1))))
    return junta(*P)
