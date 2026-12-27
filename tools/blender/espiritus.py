"""The spirits of the animals that go with the final bosses (Berón, 2026-12-26), sculpted whole from his sheets.

    python3 tools/blender/espiritus.py public/modelos/espiritus [id,id]        # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py <id>.glb <id>.glb                    # then, for the game

One mesh per animal, about 1 from the crown to the chest, looking along -y (the game's +z), its shoulders near the origin.
The game draws them as light (adapters/three/espiritus.ts), so the colours are not colours: red = how far along the body
the point is, from the head (0) to the last of the tail (1), which is how much of it is manifested; green = the lines the
sheet draws inside (wrinkles, patches, the mane's locks); blue = how near the middle of an eye.
"""
import math
import os
import sys

import bpy
import numpy as np
from scipy.spatial import cKDTree

import esculpir as E
import ropa_lamina as R
from ropa_lamina import ss

B, EL, ESP, U = E.barrido, E.elipsoide, E.espejo, E.une


def pata(x, y, z, largo, r, pie, dobla=(0.0, 0.0), garra=0.0, avanza=0.0):
    """A leg from (x, y, z) down `largo`: its elbow and its wrist bent by `dobla` along y, its foot of radius `pie`."""
    a, b = dobla
    f = y + avanza
    s = [(x * .72, y, z + r * .3), (x, y + a * .6, z - largo * .22), (x * 1.02, (y + f) / 2 + a, z - largo * .50), (x, f + b, z - largo * .80), (x, f - .02, z - largo * .97)]
    P = [B(s, [r * 1.25, r * 1.12, r * .72, r * .52, r * .55], [r * 1.7, r * 1.4, r * .80, r * .56, r * .6], (0, 1, 0)), EL((x, f - pie * .45, z - largo), (pie * .78, pie * 1.15, pie * .55))]
    if garra:
        for k in (-1, 0, 1):
            P.append(EL((x + k * pie * .45, f - pie * 1.35, z - largo - pie * .06), (pie * .30, pie * .52, pie * .38)))
    return U(r * .35, *P)


def ojo(x, y, z, r):
    return (np.array((x, y, z)), r)


def elefante():
    cab = U(.07, EL((0, -.42, .34), (.21, .23, .27)), EL((0, -.36, .52), (.18, .19, .15)), EL((0, -.52, .16), (.17, .16, .18)))
    t = [(0, -.60, .28), (0, -.72, .08), (0, -.77, -.18), (0, -.76, -.44), (0, -.80, -.66), (0, -.94, -.76), (0, -1.08, -.68)]
    trompa = B(t, [.135, .118, .098, .080, .064, .052, .044], None, (0, -1, 0), 110)
    colmillo = ESP(B([(.115, -.60, .08), (.150, -.74, -.12), (.165, -.93, -.24), (.140, -1.13, -.20), (.110, -1.24, -.08)], [.044, .042, .036, .025, .006]))
    # the ear: a great fan held open, folded forward over its top edge, its tip hanging
    oreja = ESP(U(.05, EL((.46, -.24, .30), (.33, .030, .31), E.eje((0, .1, 1), (1, .3, 0))), EL((.44, -.24, .02), (.25, .030, .34), E.eje((0, 0, 1), (1, .3, 0))), EL((.36, -.27, -.27), (.11, .026, .20), E.eje((0, 0, 1), (1, .3, 0))),
                    B([(.16, -.32, .56), (.42, -.30, .635), (.68, -.24, .50), (.77, -.18, .26)], [.040, .045, .040, .022], None, (0, 0, 1))))
    cuerpo = U(.16, B([(0, -.30, .26), (0, .05, .20), (0, .60, .18), (0, 1.12, .22), (0, 1.42, .06)], [.22, .36, .44, .40, .20], [.27, .42, .47, .43, .26], (0, 0, 1)))
    patas = [ESP(pata(.25, .10, -.02, .98, .125, .135, (.02, .0))), ESP(pata(.25, 1.20, -.02, .98, .135, .130, (-.05, .05)))]
    cola = B([(0, 1.52, .16), (0, 1.62, -.10), (0, 1.60, -.46)], [.035, .022, .030])
    a = U(.05, U(.09, cab, cuerpo, *patas, cola), trompa, colmillo, oreja)

    def lineas(P):
        C, s = E.curva(t, 200)
        d, i = cKDTree(C).query(P)
        l = np.linalg.norm(np.diff(C, axis=0), axis=1).sum() * i / 199
        anillos = (.36 + .44 * np.cos(l * 2 * math.pi / .072)) * ss(.17, .12, d) * ss(.02, .10, l) * ss(.125, .07, np.abs(P[:, 0]))
        ax = np.abs(P[:, 0])
        venas = np.clip(-.12 + .84 * np.cos(np.arctan2(P[:, 2] - .44, ax - .16) * 13 + 2 * R.noise3(P, 4, 2)), 0, 1) * ss(.26, .36, ax) * (P[:, 1] < .02) * (P[:, 2] > -.55) * .85
        return np.maximum(anillos, venas)
    return a, [ojo(.185, -.545, .33, .034)], lineas, .92


def jirafa():
    n = [(0, .30, -1.15), (0, .16, -.82), (0, .04, -.40), (0, -.02, .02), (0, -.07, .34)]
    cab = U(.04, EL((0, -.12, .44), (.105, .16, .115)), B([(0, -.18, .44), (0, -.34, .37), (0, -.50, .29), (0, -.60, .235)], [.098, .074, .058, .050], [.092, .070, .052, .040], (0, -.4, 1)),
            B([(0, -.20, .36), (0, -.38, .28), (0, -.555, .200)], [.062, .044, .034], [.040, .030, .022], (0, -.4, 1)))
    osi = ESP(U(.012, B([(.052, -.10, .53), (.064, -.075, .64), (.070, -.055, .735)], [.030, .021, .021]), EL((.071, -.054, .750), (.032, .032, .027))))
    oreja = ESP(B([(.095, -.02, .49), (.170, .035, .56), (.245, .070, .610), (.285, .085, .620)], [.028, .060, .048, .006], [.018, .016, .012, .005], (0, -1, .4)))
    cuello = B(n, [.22, .150, .112, .092, .082], [.26, .175, .135, .115, .105], (0, -1, .3))
    cuerpo = B([(0, .16, -1.22), (0, .55, -1.24), (0, 1.00, -1.32), (0, 1.22, -1.46)], [.21, .26, .24, .14], [.27, .28, .25, .15], (0, 0, 1))
    patas = [ESP(pata(.14, .28, -1.40, 1.42, .070, .065, (.0, .0))), ESP(pata(.14, 1.12, -1.44, 1.38, .075, .062, (-.06, .10)))]
    cola = B([(0, 1.28, -1.36), (0, 1.40, -1.62), (0, 1.38, -1.98)], [.028, .016, .032])
    crin = B([(0, .43, -.92), (0, .20, -.40), (0, .115, .02), (0, .05, .40)], [.012, .014, .014, .010], [.05, .05, .05, .03], (0, 1, .3))
    nar = ESP(EL((.034, -.600, .268), (.010, .018, .010)))
    a = E.resta(.008, U(.05, U(.09, cab, cuello, cuerpo, *patas, cola), osi, oreja, crin), nar)

    def lineas(P):
        r = np.random.default_rng(3)
        S = np.stack([r.uniform(-.5, .5, 760), r.uniform(-.3, 1.5, 760), r.uniform(-2.2, .30, 760)], 1)
        d, _ = cKDTree(S).query(P, 2)
        return np.clip(1 - (d[:, 1] - d[:, 0]) / .030, 0, 1) * ss(.34, .22, P[:, 2])
    return a, [ojo(.092, -.225, .465, .030)], lineas, .80


def felino(cabeza, melena=0.0, largo=1.25, fuerte=1.0, abierta=0.0, salta=0.0):
    """A cat: head of size `cabeza`, its mouth open by `abierta` radians, its paws thrown forward by `salta`."""
    c, k = np.array((0, -.52, .40)), cabeza

    def p(*q):
        return tuple(c + k * np.array(q))
    G = np.array([[1, 0, 0], [0, math.cos(abierta), -math.sin(abierta)], [0, math.sin(abierta), math.cos(abierta)]])
    bis = np.array((0, -.02, -.12))

    def m(*q):
        """A point of the lower jaw, swung open round its hinge."""
        return p(*(bis + G @ (np.array(q) - bis)))
    craneo = U(.05 * k, EL(p(0, 0, .02), (.200 * k, .235 * k, .185 * k)), B([p(0, -.12, .02), p(0, -.27, -.01), p(0, -.385, -.045)], [.125 * k, .108 * k, .092 * k], [.105 * k, .085 * k, .070 * k], (0, 0, 1)),
               ESP(EL(p(.054, -.365, -.080), (.058 * k, .064 * k, .050 * k))), ESP(EL(p(.135, -.10, -.02), (.075 * k, .11 * k, .09 * k))), ESP(B([p(.03, -.21, .115), p(.10, -.185, .120), p(.155, -.12, .085)], [.028 * k] * 3)),
               EL(p(0, -.440, -.018), (.044 * k, .026 * k, .028 * k)))
    quijada = U(.03 * k, B([m(.0, -.05, -.13), m(0, -.22, -.165), m(0, -.365, -.160)], [.110 * k, .080 * k, .056 * k], [.045 * k, .042 * k, .042 * k], (0, 0, 1)), EL(m(0, -.35, -.185), (.050 * k, .045 * k, .035 * k)))
    oreja = ESP(U(.01, E.resta(.012 * k, EL(p(.150, .045, .195), (.075 * k, .040 * k, .080 * k), E.eje((.5, .1, 1))), EL(p(.158, .000, .200), (.050 * k, .036 * k, .056 * k), E.eje((.5, .1, 1))))))
    P = [U(.05 * k, craneo, *([] if abierta else [quijada])), oreja]
    if abierta:
        P += [quijada, ESP(B([p(.050, -.395, -.105), p(.054, -.415, -.175), p(.052, -.402, -.235)], [.020 * k, .014 * k, .003 * k])), ESP(B([m(.040, -.375, -.135), m(.044, -.392, -.085), m(.042, -.385, -.045)], [.017 * k, .012 * k, .003 * k])),
              B([m(0, -.10, -.115), m(0, -.24, -.115), m(0, -.33, -.100)], [.050 * k, .048 * k, .028 * k], [.016 * k] * 3, (0, 0, 1))]
    f = fuerte
    cuello = B([p(0, .06, -.02), (0, -.24, .22), (0, .02, .06)], [.165 * k, .165 * f, .21 * f], [.175 * k, .20 * f, .27 * f], (0, 0, 1))
    cuerpo = B([(0, -.06, .04), (0, .25, .02), (0, largo * .62, .05), (0, largo, .05), (0, largo + .16, -.05)], [.19 * f, .215 * f, .165 * f, .175 * f, .08 * f], [.27 * f, .27 * f, .20 * f, .22 * f, .10 * f], (0, 0, 1))
    if salta:
        ant = [B([(.13 * s, .02, -.02), (.17 * s, -.12 - d, -.26), (.17 * s, -.40 - d, -.42 - d * .4), (.16 * s, -.62 - d, -.62 - d * .5)], [.095 * f, .080 * f, .055 * f, .050 * f]) for s, d in ((1, .08), (-1, -.10))]
        ant += [U(.02, *(EL((.16 * s + q * .035, -.665 - d - .02 * (q == 0), -.655 - d * .5), (.026 * f, .056 * f, .032 * f)) for q in (-1, 0, 1))) for s, d in ((1, .08), (-1, -.10))]
    else:
        ant = [ESP(pata(.13 * f, .02, -.04, .80, .075 * f, .066 * f, (.05, .0), 1))]
    pos = [ESP(pata(.13 * f, largo + .02, -.02, .80, .085 * f, .062 * f, (-.10, .13), 1))]
    cola = B([(0, largo + .15, .02), (0, largo + .42, -.14), (0, largo + .68, -.34), (0, largo + .92, -.24)], [.034 * f, .028 * f, .025 * f, .036 * f])
    L = []
    if melena:
        r = np.random.default_rng(5)
        for i in range(190):                                         # locks from round the face, back and down over the chest
            t, q = r.uniform(-math.pi, math.pi), r.random()
            b = p(math.sin(t) * .19, -.02 + .34 * q, .02 + math.cos(t) * .20 - .10 * q)
            d = np.array((math.sin(t) * .55, .55 - .35 * (1 - math.cos(t)) / 2, math.cos(t) * .42 - .75 * (1 - math.cos(t)) / 2 - .15)) * melena * r.uniform(.7, 1.25)
            h = np.array(b)
            L.append(B([h, h + d * .5 + (0, 0, .035), h + d * 1.0 + (0, 0, -.02)], [.060, .052, .008], [.034, .030, .006], (math.sin(t), 0, math.cos(t)), 16))
    a = U(.035, U(.08, *P[:1], cuello, cuerpo, *ant, *pos, cola), *P[1:]) if not L else U(.018, U(.035, U(.08, P[0], cuello, cuerpo, *ant, *pos, cola), *P[1:]), *L)
    return a, [ojo(*p(.094, -.232, .062), .034 * k)], c


def leon():
    a, o, c = felino(1.0, .46, 1.25, 1.05, .62, 1)

    def lineas(P):
        d = np.linalg.norm(P - c, axis=1)
        return .8 * np.clip(-.2 + .98 * np.cos(np.arctan2(P[:, 0], P[:, 2] - .35) * 13 + 2 * R.noise3(P, 5, 4)), 0, 1) * ss(.24, .34, d) * ss(.80, .55, d)
    return a, o, lineas, 1.0


def guepardo():
    a, o, c = felino(.74, 0, 1.15, .74)

    def lineas(P):
        r = np.random.default_rng(6)
        S = np.stack([r.uniform(-.3, .3, 900), r.uniform(-.6, 1.5, 900), r.uniform(-.7, .5, 900)], 1)
        d, _ = cKDTree(S).query(P)
        lagrima = ss(.022, .0, np.abs(np.abs(P[:, 0]) - .052)) * (P[:, 1] < c[1] - .16) * (P[:, 2] < c[2] + .02) * (P[:, 2] > c[2] - .09)
        return np.maximum(.66 * ss(.030, .008, d) * ss(-.42, -.25, P[:, 1]), lagrima)
    return a, o, lineas, 1.15


def rinoceronte():
    cab = U(.06, B([(0, -.18, .16), (0, -.42, .10), (0, -.66, -.03), (0, -.86, -.17)], [.175, .150, .118, .112], [.21, .165, .125, .110], (0, -.5, 1)), ESP(EL((.115, -.44, .08), (.06, .10, .07))), EL((0, -.92, -.20), (.095, .075, .085)),
            B([(0, -.46, -.02), (0, -.70, -.16), (0, -.87, -.27)], [.10, .080, .070], [.07, .05, .04], (0, -.5, 1)))
    c1 = B([(0, -.86, -.08), (0, -.97, .04), (0, -1.05, .22), (0, -1.03, .42)], [.066, .056, .036, .005], [.082, .066, .040, .005], (0, -1, 0))
    c2 = B([(0, -.68, .06), (0, -.74, .16), (0, -.77, .27), (0, -.745, .36)], [.052, .042, .026, .004], [.066, .052, .030, .004], (0, -1, 0))
    oreja = ESP(E.resta(.012, B([(.115, -.20, .30), (.165, -.20, .42), (.185, -.19, .54), (.165, -.18, .62)], [.045, .080, .064, .006], [.034, .036, .026, .005], (.2, -1, 0)), B([(.155, -.245, .38), (.180, -.232, .47), (.175, -.215, .55)], [.034, .046, .018], [.030, .030, .015], (.2, -1, 0))))
    cuerpo = B([(0, -.22, .10), (0, .10, .16), (0, .62, .02), (0, 1.12, .08), (0, 1.36, -.06)], [.20, .32, .39, .34, .17], [.25, .37, .38, .36, .20], (0, 0, 1))
    patas = [ESP(pata(.21, .12, -.16, .66, .105, .115, (.02, .0), 1)), ESP(pata(.21, 1.14, -.14, .68, .115, .110, (-.05, .05), 1))]
    cola = B([(0, 1.46, .02), (0, 1.54, -.18), (0, 1.52, -.38)], [.030, .018, .024])
    nar = ESP(EL((.082, -.925, -.165), (.022, .030, .020)))
    boca = ESP(B([(.10, -.74, -.205), (.105, -.88, -.250), (.05, -.985, -.262)], .008))
    a = E.resta(.010, U(.035, U(.10, cab, cuerpo, *patas, cola), c1, c2, oreja), nar, boca)

    def lineas(P):
        pl = np.max([ss(.024, .0, np.abs(P[:, 1] - y - .10 * P[:, 2] - .02 * R.noise3(P, 6, 5))) for y in (-.16, -.02, .28, .92)], 0) * (P[:, 2] > -.45)
        ar = ss(.026, .0, np.abs(np.hypot(P[:, 1] + .60, P[:, 2] - .085) - .072)) * (np.abs(P[:, 0]) > .08) * .8
        return np.maximum(pl, ar)
    return a, [ojo(.128, -.600, .085, .026)], lineas, .95


def chacal():
    c = np.array((0, -.46, .44))
    p = lambda *q: tuple(c + np.array(q) * .92)
    cab = U(.035, EL(p(0, 0, 0), (.145, .180, .140)), B([p(0, -.10, -.01), p(0, -.26, -.065), p(0, -.43, -.110)], [.095, .058, .040], [.085, .052, .034], (0, 0, 1)), B([p(0, -.06, -.09), p(0, -.24, -.125), p(0, -.39, -.150)], [.075, .042, .026], [.036, .026, .020], (0, 0, 1)),
            ESP(EL(p(.095, -.03, -.045), (.055, .085, .065))), EL(p(0, -.462, -.098), (.028, .022, .022)))
    oreja = ESP(E.resta(.010, B([p(.090, .05, .10), p(.125, .06, .24), p(.150, .06, .38), p(.150, .06, .50)], [.062, .078, .054, .005], [.036, .030, .020, .005], (.15, -1, 0)), B([p(.112, .022, .16), p(.132, .028, .27), p(.146, .034, .39)], [.040, .050, .018], [.028, .026, .014], (.15, -1, 0))))
    cuello = B([p(0, .06, -.04), (0, -.24, .20), (0, -.04, .02)], [.105, .115, .135], [.125, .145, .19], (0, 0, 1))
    cuerpo = B([(0, -.08, .0), (0, .22, -.02), (0, .68, .04), (0, .98, .02), (0, 1.08, -.05)], [.13, .15, .105, .115, .06], [.20, .20, .135, .15, .07], (0, 0, 1))
    patas = [ESP(pata(.085, .02, -.06, .74, .048, .042, (.05, .0), 1)), ESP(pata(.09, .98, -.02, .78, .058, .040, (-.10, .14), 1))]
    cola = B([(0, 1.08, .02), (0, 1.28, -.10), (0, 1.46, -.34), (0, 1.50, -.52)], [.030, .055, .058, .008])
    r = np.random.default_rng(8)
    L = []
    for i in range(46):                                              # the ruff
        t, q = r.uniform(-2.7, 2.7), r.random()
        h = np.array((math.sin(t) * .115, -.40 + .28 * q, .36 - .22 * q + math.cos(t) * .125))
        d = np.array((math.sin(t) * .05, .15, -.13 + .02 * math.cos(t))) * r.uniform(.7, 1.2)
        L.append(B([h, h + d * .5 + (math.sin(t) * .018, 0, .012), h + d], [.024, .020, .003], [.014, .012, .003], (math.sin(t), 0, math.cos(t)), 14))
    a = U(.012, U(.03, U(.07, cab, cuello, cuerpo, *patas, cola), oreja), *L)
    return a, [ojo(*p(.076, -.140, .040), .026)], lambda P: .66 * np.clip(-.1 + 1.0 * np.cos(P[:, 1] * 30 + P[:, 2] * 24 + 3 * R.noise3(P, 5, 4)), 0, 1) * ss(-.34, -.18, P[:, 1]), 1.15


# ── The pole's (the two Wendigos' sheets) ────────────────────────────────────────────────────────────

def pelaje(P, f=26, k=.6):
    """Strokes of fur, lying back along the body."""
    return k * np.clip(-.25 + 1.0 * np.cos(P[:, 1] * f + P[:, 2] * f * .8 + 3 * R.noise3(P, 5, 4)), 0, 1)


def oso_polar():
    cab = U(.06, EL((0, -.50, .36), (.185, .21, .175)), B([(0, -.60, .34), (0, -.78, .28), (0, -.92, .225)], [.118, .092, .070], [.100, .078, .058], (0, -.3, 1)), EL((0, -.965, .235), (.046, .032, .036)),
            ESP(EL((.105, -.56, .30), (.06, .10, .07))))
    quijada = B([(0, -.56, .235), (0, -.74, .185), (0, -.88, .150)], [.090, .066, .046], [.040, .034, .028], (0, 0, 1))
    oreja = ESP(E.resta(.012, EL((.150, -.40, .520), (.058, .034, .060)), EL((.152, -.430, .522), (.036, .030, .038))))
    cuello = B([(0, -.42, .30), (0, -.20, .25), (0, .04, .16)], [.20, .25, .31], [.22, .29, .35], (0, 0, 1))
    cuerpo = B([(0, -.05, .13), (0, .36, .18), (0, .86, .13), (0, 1.26, .07), (0, 1.42, -.05)], [.30, .36, .37, .34, .16], [.34, .41, .40, .37, .20], (0, 0, 1))
    patas = [ESP(pata(.21, .10, -.10, .78, .118, .128, (.03, .0), 1)), ESP(pata(.21, 1.18, -.10, .76, .128, .122, (-.06, .08), 1))]
    cola = EL((0, 1.50, .03), (.06, .07, .06))
    colmillo = ESP(B([(.045, -.885, .185), (.048, -.895, .130), (.046, -.885, .085)], [.017, .012, .003]))
    a = U(.02, U(.05, U(.10, cab, cuello, cuerpo, *patas, cola), oreja, quijada), colmillo)
    return a, [ojo(.088, -.665, .405, .024)], lambda P: pelaje(P, 22, .55) * ss(-.50, -.30, P[:, 1]), .98


def reno():
    cab = U(.04, EL((0, -.38, .50), (.105, .15, .115)), B([(0, -.46, .49), (0, -.62, .42), (0, -.765, .355)], [.088, .064, .050], [.082, .060, .042], (0, -.4, 1)), EL((0, -.800, .345), (.034, .024, .026)))
    oreja = ESP(B([(.090, -.30, .56), (.170, -.26, .62), (.250, -.24, .64)], [.030, .052, .006], [.018, .014, .005], (0, -1, .4)))
    asta = ESP(U(.012, B([(.060, -.36, .60), (.140, -.30, .80), (.260, -.22, 1.02), (.300, -.16, 1.26), (.220, -.14, 1.44)], [.032, .029, .025, .020, .006]),
                 B([(.140, -.30, .80), (.160, -.46, .90), (.140, -.56, 1.03)], [.023, .017, .004]), B([(.260, -.22, 1.02), (.380, -.24, 1.12), (.440, -.24, 1.27)], [.021, .016, .004]),
                 B([(.300, -.16, 1.26), (.400, -.12, 1.36), (.420, -.10, 1.51)], [.019, .014, .004]), B([(.290, -.18, 1.14), (.200, -.20, 1.24), (.170, -.20, 1.36)], [.018, .013, .004]),
                 B([(.070, -.38, .62), (.080, -.52, .66), (.060, -.62, .75)], [.021, .015, .004])))
    cuello = B([(0, -.34, .44), (0, -.20, .24), (0, -.02, .04)], [.100, .125, .175], [.125, .170, .230], (0, -1, .3))
    cuerpo = B([(0, -.06, .0), (0, .30, .02), (0, .80, .02), (0, 1.10, .0), (0, 1.22, -.08)], [.17, .21, .20, .19, .09], [.22, .25, .23, .22, .11], (0, 0, 1))
    patas = [ESP(pata(.11, .04, -.12, .92, .056, .052, (.03, .0))), ESP(pata(.11, 1.10, -.10, .94, .066, .050, (-.10, .14)))]
    cola = EL((0, 1.28, .02), (.04, .06, .05))
    r = np.random.default_rng(11)
    L = []
    for i in range(40):                                              # the ruff under the neck
        t, q = r.uniform(-1.2, 1.2), r.random()
        h = np.array((math.sin(t) * .10, -.30 + .26 * q, .30 - .26 * q - math.cos(t) * .12))
        L.append(B([h, h + (math.sin(t) * .02, .03, -.07), h + (math.sin(t) * .03, .05, -.16 * r.uniform(.7, 1.2))], [.024, .020, .003], [.014, .012, .003], (math.sin(t), 0, -math.cos(t)), 14))
    a = U(.012, U(.03, U(.07, cab, cuello, cuerpo, *patas, cola), oreja, asta), *L)
    return a, [ojo(.086, -.470, .535, .027)], lambda P: pelaje(P, 30, .5) * ss(-.34, -.18, P[:, 1]) * (P[:, 2] < .5), .92


def lobo():
    c = np.array((0, -.46, .44))
    p = lambda *q: tuple(c + np.array(q) * 1.04)
    cab = U(.035, EL(p(0, 0, 0), (.160, .190, .150)), B([p(0, -.10, -.01), p(0, -.26, -.060), p(0, -.42, -.100)], [.105, .070, .050], [.092, .062, .042], (0, 0, 1)),
            B([p(0, -.06, -.095), p(0, -.24, -.135), p(0, -.385, -.160)], [.082, .050, .032], [.034, .028, .024], (0, 0, 1)), ESP(EL(p(.105, -.03, -.045), (.065, .095, .075))), EL(p(0, -.452, -.090), (.032, .024, .024)))
    oreja = ESP(E.resta(.010, B([p(.095, .05, .10), p(.125, .06, .21), p(.140, .06, .30), p(.138, .06, .37)], [.062, .074, .050, .005], [.036, .030, .020, .005], (.15, -1, 0)),
                        B([p(.112, .022, .15), p(.128, .028, .23), p(.136, .034, .31)], [.040, .044, .022], [.020, .018, .012], (.15, -1, 0))))
    cuello = B([p(0, .06, -.04), (0, -.24, .20), (0, -.04, .02)], [.130, .150, .175], [.150, .185, .235], (0, 0, 1))
    cuerpo = B([(0, -.08, .0), (0, .22, -.02), (0, .68, .03), (0, .98, .02), (0, 1.08, -.05)], [.165, .185, .140, .145, .07], [.235, .235, .170, .180, .085], (0, 0, 1))
    patas = [ESP(pata(.10, .02, -.06, .76, .058, .052, (.05, .0), 1)), ESP(pata(.105, .98, -.02, .80, .068, .050, (-.10, .14), 1))]
    cola = B([(0, 1.08, .02), (0, 1.28, -.08), (0, 1.48, -.30), (0, 1.54, -.50)], [.036, .066, .070, .010])
    r = np.random.default_rng(9)
    L = []
    for i in range(70):                                              # the ruff, round the neck and down the chest
        t, q = r.uniform(-2.9, 2.9), r.random()
        h = np.array((math.sin(t) * .140, -.40 + .34 * q, .36 - .24 * q + math.cos(t) * .150))
        d = np.array((math.sin(t) * .07, .17, -.15 + .03 * math.cos(t))) * r.uniform(.7, 1.3)
        L.append(B([h, h + d * .5 + (math.sin(t) * .020, 0, .014), h + d], [.028, .023, .003], [.016, .013, .003], (math.sin(t), 0, math.cos(t)), 14))
    a = U(.012, U(.03, U(.07, cab, cuello, cuerpo, *patas, cola), oreja), *L)
    return a, [ojo(*p(.082, -.140, .042), .027)], lambda P: pelaje(P, 30, .6) * ss(-.34, -.18, P[:, 1]), 1.22


def cuervo():
    """In flight, its wings open."""
    cab = U(.03, EL((0, -.30, .22), (.085, .100, .085)), B([(0, -.37, .215), (0, -.50, .185), (0, -.61, .150)], [.042, .030, .006], [.038, .026, .006], (0, -.3, 1)))
    cuerpo = B([(0, -.24, .18), (0, .05, .10), (0, .35, .04), (0, .56, .02)], [.09, .145, .115, .05], [.09, .135, .105, .04], (0, 0, 1))
    ala = [B([(.08, .0, .12), (.35, -.12, .30), (.70, -.10, .42), (1.05, .05, .40)], [.110, .140, .125, .050], [.024, .022, .017, .010], (0, 0, 1))]
    for k in range(7):                                               # the long feathers of the wing's end and its trailing edge
        ala.append(B([(.50 + .085 * k, -.02 + .02 * k, .40 - .012 * k), (.70 + .095 * k, .18 + .05 * k, .34 - .03 * k), (.84 + .10 * k, .40 + .06 * k, .24 - .04 * k)], [.052, .046, .008], [.012, .010, .005], (0, 0, 1), 30))
    for k in range(5):
        ala.append(B([(.14 + .09 * k, .06, .16 + .05 * k), (.16 + .09 * k, .26, .10 + .04 * k), (.18 + .09 * k, .46, .02 + .03 * k)], [.055, .048, .008], [.012, .010, .005], (0, 0, 1), 30))
    cola = [B([(0, .50, .02), (x * .5, .70, -.02), (x, .90, -.08)], [.045, .050, .008], [.012, .010, .005], (0, 0, 1), 30) for x in (-.16, -.08, 0, .08, .16)]
    garra = ESP(B([(.045, .22, -.04), (.050, .30, -.12), (.050, .26, -.18)], [.022, .014, .004]))
    a = U(.015, U(.05, cab, cuerpo), ESP(U(.02, *ala)), U(.015, *cola), garra)
    return a, [ojo(.064, -.345, .247, .021)], lambda P: .6 * np.clip(-.3 + np.cos(np.abs(P[:, 0]) * 46 + P[:, 1] * 10), 0, 1) * (np.abs(P[:, 0]) > .12), 1.0


def ballena():
    cuerpo = U(.08, B([(0, -.75, .10), (0, -.40, .20), (0, .10, .22), (0, .70, .10), (0, 1.25, -.10), (0, 1.60, -.22)], [.16, .27, .30, .24, .11, .05], [.14, .26, .30, .22, .10, .04], (0, 0, 1)),
               B([(0, -.74, .0), (0, -.35, -.03), (0, .08, .0)], [.145, .23, .25], [.085, .125, .145], (0, 0, 1)))
    aleta = ESP(B([(.24, -.05, .04), (.50, .10, -.10), (.82, .30, -.22)], [.105, .088, .020], [.030, .025, .010], (0, 0, 1)))
    cola = ESP(B([(0, 1.56, -.21), (.26, 1.72, -.25), (.50, 1.87, -.23)], [.105, .088, .015], [.026, .020, .008], (0, 0, 1)))
    lomo = EL((0, .95, .21), (.022, .11, .055))
    boca = ESP(B([(.02, -.90, .045), (.15, -.60, .035), (.235, -.30, .050)], .010))
    a = E.resta(.010, U(.04, cuerpo, aleta, cola, lomo), boca)
    return a, [ojo(.215, -.36, .085, .024)], lambda P: .7 * np.clip(-.2 + np.cos(P[:, 0] * 62), 0, 1) * ss(.04, -.03, P[:, 2]) * ss(.20, .0, P[:, 1]), 1.0


def pinguino():
    """Standing, its flippers a little open."""
    cuerpo = B([(0, -.02, .42), (0, .0, .10), (0, .02, -.40), (0, .02, -.78)], [.110, .190, .220, .140], [.110, .180, .210, .130], (0, -1, 0))
    cab = U(.03, EL((0, -.04, .52), (.100, .110, .100)), B([(0, -.12, .52), (0, -.24, .50), (0, -.335, .470)], [.036, .023, .005], [.032, .020, .005], (0, 0, 1)))
    aleta = ESP(B([(.185, .0, .12), (.300, .02, -.15), (.345, .04, -.45)], [.050, .045, .012], [.100, .085, .030], (1, 0, 0)))
    pie = ESP(EL((.090, -.08, -.845), (.070, .120, .030)))
    cola = B([(0, .14, -.70), (0, .27, -.85)], [.060, .010])
    a = U(.03, U(.06, cab, cuerpo), aleta, pie, cola)
    return a, [ojo(.076, -.112, .548, .021)], lambda P: .7 * ss(.012, .0, np.abs(np.abs(P[:, 0]) - (.12 + .06 * ss(.3, -.5, P[:, 2])))) * (P[:, 1] < .0) * (P[:, 2] < .40) * (P[:, 2] > -.72), .80


def foca(gorda=1.0, colmillos=False):
    g = gorda
    cuerpo = B([(0, -.30, .36), (0, -.12, .14), (0, .25, -.02), (0, .75, -.06), (0, 1.15, -.14), (0, 1.35, -.18)], [.12 * g, .19 * g, .26 * g, .24 * g, .13 * g, .06], [.12 * g, .20 * g, .24 * g, .21 * g, .11 * g, .05], (0, 0, 1))
    cab = U(.04, EL((0, -.36, .44), (.125 * g, .140 * g, .120 * g)), EL((0, -.50 * (.9 + .1 * g), .40), (.075 * g * g, .070 * g, .060 * g)))
    aleta = ESP(B([(.20 * g, .05, -.06), (.36 * g, .0, -.18), (.48 * g, -.10, -.24)], [.070, .060, .020], [.025, .020, .010], (0, 0, 1)))
    cola = ESP(B([(.04, 1.33, -.18), (.12, 1.52, -.20), (.20, 1.68, -.16)], [.070, .065, .015], [.020, .018, .008], (0, 0, 1)))
    P = [U(.05, cab, cuerpo), aleta, cola]
    if colmillos:
        P.append(ESP(B([(.060, -.585, .335), (.072, -.625, .130), (.062, -.600, -.080)], [.032, .027, .006])))
    return U(.03, *P)


def foca_gris():
    def lineas(P):
        r = np.random.default_rng(13)
        S = np.stack([r.uniform(-.3, .3, 500), r.uniform(-.5, 1.4, 500), r.uniform(-.3, .5, 500)], 1)
        d, _ = cKDTree(S).query(P)
        return .6 * ss(.034, .010, d) * ss(-.30, -.12, P[:, 1])
    return foca(), [ojo(.078, -.455, .478, .027)], lineas, .85


def morsa():
    return foca(1.36, True), [ojo(.098, -.470, .492, .024)], lambda P: .7 * np.clip(-.3 + np.cos(P[:, 1] * 44 + 2 * R.noise3(P, 5, 3)), 0, 1) * ss(.60, .0, P[:, 1]) * ss(-.34, -.16, P[:, 1]), 1.05


# The high mountains' six (the clouds' Wendigos; ours, not from a sheet: Berón 2026-12-27, «usar de fantasmas a animales que
# merezcan justicia o visibilidad»). Why each one: docs/design/jefes-finales.md.
def antilope(cuernos):
    """A slender grazer looking ahead: `cuernos`, what grows from its head."""
    cab = U(.04, EL((0, -.38, .50), (.100, .145, .110)), B([(0, -.46, .49), (0, -.61, .425), (0, -.740, .365)], [.084, .066, .056], [.080, .064, .050], (0, -.4, 1)), EL((0, -.775, .355), (.036, .024, .026)))
    oreja = ESP(B([(.088, -.30, .55), (.165, -.25, .61), (.235, -.22, .655)], [.028, .050, .006], [.018, .014, .005], (0, -1, .4)))
    cuello = B([(0, -.34, .44), (0, -.20, .24), (0, -.02, .04)], [.092, .110, .155], [.110, .145, .205], (0, -1, .3))
    cuerpo = B([(0, -.06, .0), (0, .28, .01), (0, .72, .02), (0, .98, .01), (0, 1.09, -.07)], [.155, .190, .175, .170, .08], [.205, .225, .200, .200, .10], (0, 0, 1))
    patas = [ESP(pata(.10, .04, -.10, .88, .050, .046, (.03, .0))), ESP(pata(.10, .98, -.08, .90, .060, .046, (-.10, .14)))]
    return U(.012, U(.03, U(.07, cab, cuello, cuerpo, *patas, B([(0, 1.12, .04), (0, 1.20, -.06), (0, 1.21, -.16)], [.030, .034, .010])), oreja), cuernos)


def chiru():
    """The Tibetan antelope: the male's long ringed horns, nearly straight up."""
    linea = [(.058, -.35, .58), (.105, -.29, .86), (.140, -.28, 1.16), (.150, -.36, 1.46)]
    C, _ = E.curva(linea, 60)
    asta = [B(linea, [.034, .028, .020, .005])] + [B([C[i] - (C[i + 1] - C[i]) * .8, C[i], C[i] + (C[i + 1] - C[i]) * .8], [.026, .041 - .0004 * i, .026], tapa=.004) for i in range(4, 40, 4)]
    return antilope(ESP(U(.004, *asta))), [ojo(.082, -.465, .530, .027)], lambda P: np.maximum(pelaje(P, 30, .4) * ss(-.30, -.10, P[:, 1]) * (P[:, 2] < .4), .7 * ss(.05, .0, np.abs(np.abs(P[:, 0]) - .13)) * ss(.10, .05, np.abs(P[:, 2] + .10)) * (P[:, 1] > 0)), .95


def almizclero():
    """The musk deer: no antlers, great ears, long tusks, and its back higher than its shoulders."""
    cab = U(.04, EL((0, -.40, .40), (.115, .150, .120)), B([(0, -.48, .39), (0, -.62, .335), (0, -.735, .290)], [.090, .062, .046], [.082, .058, .042], (0, -.4, 1)), EL((0, -.768, .285), (.034, .024, .026)))
    oreja = ESP(E.resta(.008, B([(.075, -.32, .49), (.130, -.29, .62), (.150, -.27, .76), (.145, -.26, .84)], [.040, .072, .055, .006], [.026, .024, .018, .005], (.2, -1, .1)), B([(.095, -.345, .57), (.142, -.310, .66), (.152, -.290, .76)], [.034, .046, .020], [.018, .018, .012], (.2, -1, .1))))
    colmillo = ESP(B([(.040, -.690, .285), (.054, -.705, .195), (.056, -.675, .105), (.050, -.630, .060)], [.019, .016, .012, .003]))
    cuello = B([(0, -.34, .34), (0, -.20, .17), (0, -.02, .02)], [.100, .120, .160], [.120, .150, .200], (0, -1, .3))
    cuerpo = B([(0, -.06, -.02), (0, .22, .02), (0, .58, .12), (0, .82, .12), (0, .96, .0)], [.155, .190, .200, .195, .09], [.200, .225, .235, .240, .11], (0, 0, 1))
    patas = [ESP(pata(.10, .02, -.12, .72, .050, .044, (.03, .0))), ESP(pata(.115, .84, -.02, .82, .072, .044, (-.13, .17)))]
    a = U(.012, U(.03, U(.07, cab, cuello, cuerpo, *patas, EL((0, 1.0, .06), (.03, .05, .04))), oreja), colmillo)
    return a, [ojo(.092, -.480, .435, .029)], lambda P: pelaje(P, 34, .6) * ss(-.34, -.18, P[:, 1]) * (P[:, 2] > -.35), 1.12


def leopardo_nieves():
    """The snow leopard: broad paws and a tail as long and thick as a scarf."""
    a, o, c = felino(.80, 0, 1.25, 1.0)
    cola = B([(0, 1.36, .02), (0, 1.66, -.22), (0, 1.98, -.34), (0, 2.28, -.16), (0, 2.38, .14), (0, 2.26, .34)], [.060, .078, .088, .092, .088, .040])
    r = np.random.default_rng(3)
    manchas = r.uniform((-.35, -.10, -.45), (.35, 2.4, .40), (420, 3))
    Q = [manchas[0]]
    for q in manchas:                                                      # its spots, apart from each other
        if min(np.linalg.norm(q - w) for w in Q) > .175:
            Q.append(q)
    T = cKDTree(np.array(Q))

    def lineas(P):
        # (a slope, not a disc: the game cuts it at its middle, and the points are too far apart to draw its edge)
        return np.clip(1.05 - T.query(P)[0] / .095, 0, 1) * ss(-.25, -.05, P[:, 1]) * ss(-.62, -.45, P[:, 2])
    return U(.05, a, cola), o, lineas, 1.0


def yak():
    """The wild yak: a high hump, horns out and up, and a skirt of hair to its knees."""
    cab = U(.05, EL((0, -.50, .20), (.150, .180, .165)), B([(0, -.58, .17), (0, -.74, .04), (0, -.86, -.08)], [.135, .110, .092], [.120, .100, .080], (0, -.6, 1)), EL((0, -.90, -.10), (.080, .040, .056)))
    asta = ESP(B([(.110, -.46, .33), (.300, -.44, .38), (.440, -.50, .52), (.430, -.60, .74), (.360, -.62, .86)], [.052, .050, .042, .026, .006]))
    oreja = ESP(B([(.140, -.42, .24), (.250, -.36, .20), (.330, -.34, .12)], [.030, .048, .008], [.018, .016, .006], (0, -1, .3)))
    cuerpo = U(.14, B([(0, -.34, .18), (0, .02, .22), (0, .55, .10), (0, 1.05, .12), (0, 1.28, -.02)], [.20, .29, .33, .29, .13], [.24, .38, .33, .30, .17], (0, 0, 1)), EL((0, .06, .46), (.15, .30, .20)))
    patas = [ESP(pata(.18, .08, -.10, .80, .085, .080, (.02, .0))), ESP(pata(.18, 1.06, -.10, .80, .095, .078, (-.06, .07)))]
    r = np.random.default_rng(17)
    L = []
    for i in range(120):                                                 # the hair, down from its flanks, its breast and its tail
        t = r.uniform(0, 1)
        lado = r.choice((-1, 1))
        y = -.40 + 1.62 * t
        x = lado * (.12 + .20 * math.sin(math.pi * min(1, max(0, (t + .12) / 1.2))))
        z = r.uniform(-.16, .06)
        l = r.uniform(.34, .50)
        L.append(B([(x, y, z), (x * 1.10, y + .02, z - l * .5), (x * 1.0, y + r.uniform(-.03, .06), z - l)], [.050, .044, .005], [.026, .022, .004], (lado, 0, .1), 14))
    for i in range(14):
        q = r.uniform(-.07, .07)
        L.append(B([(q * .5, 1.36, .02), (q, 1.46, -.26), (q * 1.4, 1.44, -.62)], [.038, .044, .006], [.030, .030, .005], (0, 1, 0), 14))
    a = U(.016, U(.03, U(.08, cab, cuerpo, *patas), oreja, asta), *L)
    return a, [ojo(.128, -.605, .220, .028)], lambda P: pelaje(P, 30, .5) * ss(-.40, -.25, P[:, 1]), .98


def ave(cab, cuerpo, ancho, plumas, cola, extra=()):
    """A great bird in flight, its wings open: `ancho` how far they reach, `plumas` how many fingers they end in."""
    k = ancho
    ala = [B([(.08, -.02, .10), (.38 * k, -.14, .26), (.78 * k, -.12, .36), (1.12 * k, .04, .36)], [.130, .165, .140, .055], [.028, .024, .018, .010], (0, 0, 1))]
    for i in range(plumas):
        u = i / (plumas - 1)
        g = math.radians(8 + 78 * u)
        b = np.array(((1.10 - .46 * u) * k, .02 + .04 * u, .355 - .02 * u))
        d = np.array((math.cos(g), math.sin(g), -.10 - .10 * u))
        ala.append(B([b, b + d * .28, b + d * (.56 - .06 * u)], [.046, .042, .008], [.012, .010, .005], (0, 0, 1), 30))
    for i in range(7):
        u = i / 6
        b = np.array(((.12 + .50 * u) * k, .06, .13 + .20 * u))
        ala.append(B([b, b + (.02, .22, -.05), b + (.04, .42, -.12)], [.062, .056, .010], [.013, .011, .005], (0, 0, 1), 30))
    return U(.015, U(.05, cab, cuerpo), ESP(U(.02, *ala)), U(.015, *cola), *extra)


def plumas_ala(P):
    return .6 * np.clip(-.3 + np.cos(np.abs(P[:, 0]) * 46 + P[:, 1] * 10), 0, 1) * (np.abs(P[:, 0]) > .12)


def grulla():
    """The black-necked crane, its neck and its legs stretched out in flight."""
    cab = U(.02, EL((0, -.98, .30), (.052, .080, .055)), B([(0, -1.03, .295), (0, -1.16, .275), (0, -1.29, .250)], [.026, .017, .004], [.024, .015, .004], (0, 0, 1)), B([(0, -.95, .295), (0, -.72, .245), (0, -.46, .215), (0, -.22, .15)], [.042, .038, .046, .085]))
    cuerpo = B([(0, -.26, .15), (0, .05, .10), (0, .34, .06), (0, .54, .05)], [.08, .135, .110, .05], [.08, .125, .10, .04], (0, 0, 1))
    cola = [B([(x * .4, .48, .05), (x * .8, .68, .0), (x, .84, -.10)], [.045, .052, .010], [.014, .012, .005], (0, 0, 1), 30) for x in (-.15, -.05, .05, .15)]
    zanca = ESP(U(.006, B([(.045, .40, .0), (.045, .80, -.03), (.045, 1.22, -.02)], [.026, .015, .013]), *[B([(.045, 1.20, -.02), (.045 + q, 1.32, -.03), (.045 + q * 1.6, 1.42, -.05)], [.013, .010, .003]) for q in (-.03, 0, .03)]))
    cuello = lambda P: .56 * ss(.10, .06, np.abs(P[:, 0])) * ss(-.30, -.42, P[:, 1]) * ss(-.99, -.90, P[:, 1])
    return ave(cab, cuerpo, 1.0, 7, cola, (zanca,)), [ojo(.040, -1.005, .315, .016)], lambda P: np.maximum(plumas_ala(P), cuello(P)), 1.0


def quebrantahuesos():
    """The bearded vulture: long pointed wings, a wedge of a tail, and its beard under the beak."""
    cab = U(.025, EL((0, -.40, .22), (.078, .110, .078)), B([(0, -.47, .220), (0, -.58, .205), (0, -.655, .165), (0, -.650, .115)], [.046, .036, .022, .004], [.046, .036, .024, .004], (0, -.4, 1)), B([(0, -.36, .20), (0, -.20, .15)], [.080, .100]))
    barba = [B([(q, -.545, .185), (q * 1.4, -.560, .13), (q * 1.6, -.545, .065)], [.012, .010, .002]) for q in (-.018, 0, .018)]
    cuerpo = B([(0, -.26, .16), (0, .05, .09), (0, .35, .04), (0, .58, .02)], [.10, .155, .120, .06], [.10, .145, .110, .05], (0, 0, 1))
    cola = [B([(x * .35, .50, .02), (x * .8, .82, -.03), (x, 1.22 - 1.5 * abs(x), -.09)], [.052, .064, .010], [.013, .011, .005], (0, 0, 1), 30) for x in (-.20, -.12, -.04, .04, .12, .20)]
    garra = ESP(B([(.05, .22, -.05), (.055, .32, -.13), (.055, .28, -.19)], [.024, .015, .004]))
    return ave(cab, cuerpo, 1.12, 6, cola, (*barba, garra)), [ojo(.060, -.455, .245, .021)], plumas_ala, 1.0


ANIMALES = {"elefante": elefante, "jirafa": jirafa, "leon": leon, "rinoceronte": rinoceronte, "guepardo": guepardo, "chacal": chacal,
            "oso-polar": oso_polar, "reno": reno, "lobo": lobo, "cuervo": cuervo, "ballena": ballena, "pinguino": pinguino, "foca": foca_gris, "morsa": morsa,
            "chiru": chiru, "almizclero": almizclero, "leopardo-nieves": leopardo_nieves, "yak": yak, "grulla": grulla, "quebrantahuesos": quebrantahuesos}


def a_lo_largo(P, F, cabeza):
    """How far each point is from the head over the surface, 0..1 (so that a paw thrown forward is not taken for the face)."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    a = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    g = coo_matrix((np.linalg.norm(P[a[:, 0]] - P[a[:, 1]], axis=1), (a[:, 0], a[:, 1])), (len(P), len(P))).tocsr()
    d = dijkstra(g, False, cKDTree(P).query(cabeza)[1])
    d[~np.isfinite(d)] = np.nan
    return d


def hacer(nombre, salida, h=.0085, caras=6000):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    forma, ojos, lineas, escala = ANIMALES[nombre]()
    m = R.material("luz", 0xffffff, .6)
    R.see_shade(m)
    o = E.malla(nombre, forma, h, lambda P, N, a: np.ones((len(P), 3)), m)
    R.apply_mod(o, "DECIMATE", ratio=caras / len(o.data.polygons))
    import bmesh
    b = bmesh.new()                                                  # and no long edge over the flat parts: the lines are drawn by the points
    b.from_mesh(o.data)
    for _ in range(3):
        bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .070], cuts=1)
        bmesh.ops.triangulate(b, faces=[q for q in b.faces if len(q.verts) > 3])
    b.to_mesh(o.data)
    b.free()
    P, N = R.coords(o), R.normals(o)
    F = np.array([q for p in o.data.polygons for q in ([p.vertices[0], p.vertices[i], p.vertices[i + 1]] for i in range(1, len(p.vertices) - 1))])
    d = a_lo_largo(P, F, ojos[0][0])
    d = np.where(np.isnan(d), np.nanmin(d) if np.isnan(d).all() else 0, d)
    hueco = 1 - E.hueco(forma, P, N, .045)
    ax = np.abs(P * (1, 0, 0)) + P * (0, 1, 1)
    # the eye, an almond: how near its middle, as a slope the game cuts sharp into the light, its dark and its lid
    luz = np.max([np.clip(1 - np.linalg.norm((ax - q) * (1, .72, 1.25), axis=1) / (r * 2.0), 0, 1) for q, r in ojos], 0)
    g = np.clip(np.max([lineas(P), ss(.5, 1, hueco) * .75], 0) * (luz < .12), 0, 1)
    R.shade(o, np.stack([np.clip(d / d.max(), 0, 1), g, luz], 1))
    R.put(o, P * escala)
    os.makedirs(salida, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    f = os.path.join(salida, nombre + ".glb")
    bpy.ops.export_scene.gltf(filepath=f, export_format="GLB", export_vertex_color="ACTIVE", export_yup=True, export_materials="EXPORT")
    print("ESPIRITU", nombre, len(P), "puntos", len(F), "caras", round(float(d.max()), 2), "m", os.path.getsize(f) // 1024, "KB")


if __name__ == "__main__":
    sal = sys.argv[1]
    for n in (sys.argv[2].split(",") if len(sys.argv) > 2 else ANIMALES):
        hacer(n, sal)
