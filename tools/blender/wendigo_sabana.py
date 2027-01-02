"""
THE SAVANNAH'S TWO WENDIGOS, FREED, as beasts (Berón 2026-12-27: «la versión liberada debe ser más animal… nuestra versión
liberada del wendigo hombre es la que mejor representa cómo debe verse… los de la sabana también hace falta que tengan una
forma liberada más animal»). On the bones of the game's `Wendigo` (src/adapters/three/wendigo.ts), like the pole's two
(wendigo_liberado.py, whose limbs these keep), but of the savannah and of their own sheets «Sabana, forma liberada» (not
in the repo): bark and roots where the pole's are bone, embers in their cracks, leaves at the neck and the belt.

Both have the pole's figure, stooped, long-armed, on an animal's legs. He: a carved mask with a hooked muzzle and great horns, a mane of roots, grey stone over his chest and shoulders, the
star of embers on his back, a loincloth of splinters and a thick tail that ends in a brush of roots. She: a long narrow
mask with her paint alight, antlers like bare branches over a tiara of gilded blades, roots for hair down her back,
gilded bark over her chest, a skirt of long leaves open in front, and a thin tail with a tuft of leaves (the tail is
ours: her sheet draws none).

    python3 tools/blender/wendigo_sabana.py salida.glb el|ella       # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/wendigo_sabana.py salida.blend el|ella     # the same, standing as in the game, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-sabana-liberad<o|a>.glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import lamina_sabana_libre as S
import wendigo_liberado as W
from lamina_wendigo import llevar, talla

SX, tau = W.SX, W.tau
ELLA = len(sys.argv) > 2 and sys.argv[2] == "ella"

# Their tones (their sheets'): bark, split wood and embers, where the pole's are bone, sinew and blue fire.
TRONCO = (0x0b0604, 0x2e1a0e, 0x5c3a20)                                 # the bark under everything
W.TENDON = TRONCO
W.HUESO = (0x150a05, 0x54301b, 0x9c6c3e)                                # its blades: splinters
W.VIEJO = (0x0d0705, 0x3a2213, 0x74492a)                                # the limbs' wood
W.CRANEO = (0x140b06, 0x553319, 0xb07c44)                               # the mask: carved, paler
W.GARRA = (0x1a0f06, 0x6a4a28, 0xcaa56a)                                # claws of horn
W.ESCAMA = (0x1a0d06, 0x5a3418, 0xd09a54) if ELLA else S.PIEDRA         # the small plates over the limbs: her gilded bark, his grey stone
W.TELA = (0x1c0f08, 0x4f2f18)                                           # what hangs: strips of bark
W.ASTA, W.ASTA_CARAS = (0x120a06, 0x4a2d18, 0xa57c4a), 7000
W.AZUL = np.array((1.0, .56, .16))                                      # their fire is of embers
DORADA = (0x1a0d06, 0x5a3418, 0xe0a85c)
PELO = (0x0e0805, 0x3a2412)                                             # her hair: roots, darker than his mane
CORTEZAS = (S.CORTEZA, S.HONDA, S.CLARA)
HOJAS_SECAS = ((0x2a1a08, 0x7a5a24), (0x1c240e, 0x5f7232), (0x33200c, 0x94682c))

# Both stand as the pole's beast does (the game gives them his figure: `CUERPO_SABANA_EL` and `CUERPO_SABANA_ELLA`).
W.PECHO, W.QUIETA = False, True


def fino(kx, ky=None, cintura=None):
    """What slims or thickens a piece round its bone (its own z): by kx across and ky front to back; `cintura` (z0, z1, k):
    narrower still below z0, easing to nothing at z1 (the trunk's waist). (As wendigo_liberada.py's, which is not imported:
    it turns the pole's beast into the pole's woman as it loads.)"""
    ky = kx if ky is None else ky

    def f(v):
        v = v.copy()
        k = np.ones(len(v))
        if cintura:
            z0, z1, c = cintura
            u = np.clip((v[:, 2] - z0) / (z1 - z0), 0, 1)
            k = c + (1 - c) * u * u * (3 - 2 * u)
        v[:, 0] *= kx * k
        v[:, 1] *= ky * k
        return v
    return f


def abajo_en(a):
    """The world's down and back, in a bone that leans `a` forward."""
    return np.array((0, -math.sin(a), -math.cos(a))), np.array((0, math.cos(a), -math.sin(a)))


def astillas(r, lista, tonos=CORTEZAS, filo=.5, quiebro=.5):
    """Splinters of bark: (root, direction, length, width, outside)."""
    P = []
    for k, (o, d, l, w, n) in enumerate(lista):
        o, d, n = np.asarray(o, float), np.asarray(d, float), np.asarray(n, float)
        d = d / np.linalg.norm(d)
        C = [o, o + d * l * .45 + n * l * .10 + r.normal(0, l * .03, 3), o + d * l + r.normal(0, l * .05, 3)]
        P.append(S.astilla(C, n, w, tonos[k % len(tonos)], r, 6, .42, filo, .03, quiebro=quiebro))
    return P


def erizado(r, L, r0, r1, n, largo, ancho, a0=-2.4, a1=2.4, cy=.03, tonos=CORTEZAS):
    """A limb bristling with splinters, their points down and out (from the origin along -z; 0 its outside, -pi/2 its front)."""
    L_ = []
    for i in range(n):
        u = (i + r.random()) / n
        a = r.uniform(a0, a1)
        d = np.array((math.cos(a), math.sin(a), 0))
        o = d * (r0 + (r1 - r0) * u) * .92 + (0, cy, -L * (.04 + .86 * u))
        L_.append((o, d * r.uniform(.25, .6) + (0, 0, -1), largo * r.uniform(.6, 1.25), ancho * r.uniform(.7, 1.2), d))
    return astillas(r, L_, tonos)


def raices(r, lista, tonos=S.CLARA, nudos=.2):
    """Roots: (root, direction, length, thickness); they wander and droop."""
    P = []
    for o, d, l, g in lista:
        o, d = np.asarray(o, float), np.asarray(d, float)
        d = d / np.linalg.norm(d)
        C = [o] + [o + d * l * k + r.normal(0, l * .05, 3) for k in (.3, .6, .85, 1)]
        P.append(S.raiz(C, g, r, tonos, 12, 5, .08, nudos))
    return P


def hojas(r, puntos, n, largo):
    """Green leaves about each point: (place, outwards)."""
    P = []
    for p, d in puntos:
        for _ in range(n):
            v = np.asarray(d, float) * r.uniform(.3, 1) + r.normal(0, .7, 3)
            P.append(S.hoja(np.asarray(p, float) + r.normal(0, .03, 3), v, np.asarray(d, float) + r.normal(0, .3, 3), largo * r.uniform(.6, 1.25), r))
    return P


def losas(r, lista, tonos=S.PIEDRA, alto=.30):
    """Slabs on the body: (place, outwards, half width, half height)."""
    P = []
    for p, d, a, h in lista:
        d = np.asarray(d, float) / np.linalg.norm(d)
        x = np.cross((0, 0, 1), d)
        x = x / np.linalg.norm(x)
        P.append(S.losa(np.asarray(p, float), np.stack([x, d, np.cross(d, x)], 1), a, h, r, tonos, alto))
    return P


def luz(V, F):
    return (np.asarray(V, float), F, np.tile(W.AZUL, (len(V), 1)))


def rombo(c, n, a, h, arriba=(0, 0, 1)):
    """A small diamond of light at c, facing n."""
    c, n = np.asarray(c, float), np.asarray(n, float) / np.linalg.norm(n)
    x = np.cross(arriba, n)
    x = x / np.linalg.norm(x)
    z = np.cross(n, x)
    return luz([c + x * a, c + z * h, c - x * a, c - z * h, c + n * min(a, h) * .5], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])


def espejar(P):
    """What was made for the left, on both sides."""
    return P + [llevar(q, lado=-1) for q in P]


# ── The head ────────────────────────────────────────────────────────────────────────────�
def cuernos_el(r):
    """His left horn: thick, out from over the brow, up and in again at its tip, with two tines; and the blades that sweep
    back from his brow and cheek (his sheet's crown of blades)."""
    v = [(.105, .05, .10), (.32, .12, .15), (.54, .16, .34), (.62, .12, .64), (.52, .04, .92), (.40, -.04, 1.10)]
    A = [E.barrido(v, [.068, .064, .056, .044, .028, .006])]
    C, _ = E.curva(v, 40)
    for u, d, l in ((.34, (.9, -.2, .5), .26), (.58, (.8, .3, .3), .20), (.20, (.3, -.9, .5), .16)):
        p = C[int(u * 39)]
        d = np.array(d) / np.linalg.norm(d)
        A.append(E.barrido([p, p + d * l * .5 + (0, 0, l * .12), p + d * l + (0, 0, l * .40)], [.034, .024, .004]))
    hojas_ = [W.punta(a, b, w, .022, .04, n, .35) for a, b, w, n in
              (((.10, -.02, .12), (.34, .30, .40), .085, (.4, -.5, 1)), ((.15, .04, .06), (.46, .38, .16), .075, (.5, -.3, 1)), ((.16, .02, -.03), (.42, .34, -.10), .065, (1, -.4, .3)),
               ((.05, .06, .13), (.14, .40, .52), .075, (0, -.6, 1)))]
    return E.une(.03, *A), E.une(.006, *hojas_)


def cabeza_el(r):
    """His mask become a skull: a long face of carved wood that narrows to a hooked muzzle, heavy brows that sweep back
    like wings, a crest down its middle with a diamond of embers on the brow, its upper fangs, and the horns."""
    craneo = E.une(.05, E.elipsoide((0, .02, .0), (.150, .18, .130)),
                   E.barrido([(0, -.06, -.01), (0, -.27, -.06), (0, -.45, -.125), (0, -.58, -.20), (0, -.62, -.30)], [.125, .098, .066, .036, .010], [.092, .076, .054, .034, .012], (0, -.3, 1)),
                   E.espejo(E.barrido([(.045, -.15, .085), (.115, -.10, .105), (.185, -.01, .095), (.25, .10, .13)], [.034, .040, .030, .010], [.024, .028, .020, .008], (0, 0, 1))),
                   E.espejo(E.barrido([(.105, -.19, -.055), (.165, -.09, -.05), (.185, .05, -.02)], [.026, .032, .02], [.03, .036, .03], (1, 0, 0))),
                   E.barrido([(0, .14, .09), (0, .02, .15), (0, -.17, .095), (0, -.38, -.02), (0, -.54, -.13)], [.026, .034, .030, .018, .010], [.034, .042, .032, .018, .012], (0, 0, 1)))
    cuenca = E.espejo(E.elipsoide((.118, -.110, .010), (.048, .060, .040), E.eje((.8, -.4, .3))))
    nariz = E.espejo(E.elipsoide((.028, -.50, -.125), (.010, .05, .012)))
    colmillos = [E.espejo(E.barrido([(x, y, z), (x * 1.05, y - .01, z - l)], [.016, .003])) for x, y, z, l in
                 ((.036, -.545, -.205, .12), (.056, -.47, -.165, .075), (.070, -.40, -.140, .06), (.082, -.33, -.118, .05), (.094, -.26, -.098, .045))]
    cuerno, hojas_ = cuernos_el(r)
    P = [talla(E.rugosa(E.resta(.012, E.une(.012, craneo, *colmillos), cuenca, nariz), .004, 30, 3, (0, 1, .2)), .0068, 8500, W.CRANEO, (0, 1, .25), 26, 3, .45, .05),
         talla(E.rugosa(E.espejo(cuerno), .006, 34, 5, (1, 0, .3)), .0100, 6000, W.ASTA, (.3, 0, 1), 44, 5, .45, .06),
         talla(E.rugosa(E.espejo(hojas_), .004, 28, 6), .0085, 2600, W.HUESO, (0, 1, .3), 26, 6, .45, .05)]
    # the blade that stands on his brow, and the smaller ones round his face
    lados = ((.14, -.02, -.06, 1, .5, -.5, .34), (.13, .04, -.10, .8, .7, -.9, .40), (.10, .10, -.10, .4, .9, -1, .44), (.16, .06, .04, 1, .9, 0, .36))
    P += astillas(r, [((0, -.06, .14), (0, .25, 1), .46, .10, (0, -1, .3))] + [((s * x, y, z), (s * dx, dy, dz), l, .06, (s * .6, -.6, .5)) for s in SX for x, y, z, dx, dy, dz, l in lados], (S.CLARA, S.CORTEZA), .9, .25)
    B = [luz(*S.facetas(*_bola((s * .108, -.103, .010), (.018, .021, .017)))[:2]) for s in SX]
    B.append(rombo((0, -.150, .128), (0, -1, .9), .022, .050))
    B += W.venas([(0, -.21, .085), (.005, -.33, .015), (0, -.46, -.07)], 1, r, .0055, .004)
    return P, B


def _bola(c, e):
    """A small faceted ball: vertices, faces and a colour for each face."""
    from scipy.spatial import ConvexHull
    V = np.array([(math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b)) for b in (-1.1, -.4, .4, 1.1) for a in np.linspace(0, tau, 7)[:-1]] + [(0, 0, 1), (0, 0, -1)])
    H = ConvexHull(V)
    caras = [tuple(t) if np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]) @ V[t].mean(0) > 0 else (t[0], t[2], t[1]) for t in H.simplices]
    return V * e + c, caras, [W.AZUL] * len(caras)


def ramas_ella(r):
    """Her left antler: a bare branch up and out from over her brow, forking as it climbs (her sheet's), and a lesser one
    behind it."""
    def rama(v, g, hijos, largo):
        v = np.asarray(v, float)
        P = [E.barrido(v, g)]
        C, _ = E.curva(v, 40)
        for k, u in enumerate(hijos):
            o = C[int(u * 39)]
            l = largo * r.uniform(.75, 1.15) * (1 - .4 * u)
            d = np.array((r.uniform(.1, .7) * (1 if k % 2 else -.6), r.uniform(-.4, .4), 1.0))
            d /= np.linalg.norm(d)
            a, b = o + d * l * .5 + r.normal(0, .02, 3), o + d * l + (0, 0, l * .15)
            g0 = np.interp(u, (0, 1), (g[0], g[-2])) * .62
            P.append(E.barrido([o, a, b], [g0, g0 * .7, .004]))
            if l > .22:
                e = d + (r.uniform(-.7, .7), r.uniform(-.5, .5), .2)
                e *= l * .4 / np.linalg.norm(e)
                P.append(E.barrido([a, a + e * .6, a + e + (0, 0, .06)], [g0 * .6, g0 * .42, .004]))
        return P
    P = rama([(.085, .03, .10), (.20, .06, .26), (.36, .08, .46), (.44, .06, .72), (.40, .02, .98), (.46, .0, 1.20)], [.046, .042, .036, .028, .018, .004], (.22, .38, .52, .66, .80), .42)
    P += rama([(.07, .09, .10), (.14, .16, .30), (.24, .22, .50), (.26, .24, .74)], [.032, .028, .020, .004], (.4, .7), .26)
    return E.une(.02, *P)


def cabeza_ella(r):
    """Her mask become a skull: longer and narrower than his, its chin a point, brows like wings, and her paint alight (a
    dart on the brow, two strokes down each cheek, a line to the chin); antlers like bare branches, a tiara of gilded
    blades, and locks of dark roots with rings of gold by her face."""
    craneo = E.une(.05, E.elipsoide((0, .02, .0), (.128, .17, .122)),
                   E.barrido([(0, -.06, -.01), (0, -.28, -.07), (0, -.48, -.15), (0, -.62, -.23), (0, -.68, -.30)], [.105, .078, .050, .026, .008], [.084, .066, .046, .026, .010], (0, -.3, 1)),
                   E.espejo(E.barrido([(.040, -.15, .082), (.105, -.11, .100), (.175, -.03, .100), (.26, .08, .16)], [.028, .034, .026, .008], [.020, .024, .018, .007], (0, 0, 1))),
                   E.espejo(E.barrido([(.095, -.19, -.055), (.150, -.09, -.05), (.165, .05, -.02)], [.022, .028, .018], [.028, .032, .026], (1, 0, 0))),
                   E.barrido([(0, .14, .09), (0, .02, .145), (0, -.17, .090), (0, -.40, -.035), (0, -.58, -.16)], [.022, .028, .024, .014, .008], [.030, .036, .028, .016, .010], (0, 0, 1)))
    cuenca = E.espejo(E.elipsoide((.106, -.112, .012), (.046, .060, .036), E.eje((.8, -.45, .35))))
    colmillos = [E.espejo(E.barrido([(x, y, z), (x * 1.05, y - .01, z - l)], [.013, .003])) for x, y, z, l in ((.028, -.60, -.225, .11), (.044, -.52, -.185, .06), (.058, -.44, -.155, .05), (.070, -.36, -.130, .04))]
    P = [talla(E.rugosa(E.resta(.012, E.une(.012, craneo, *colmillos), cuenca), .004, 30, 3, (0, 1, .2)), .0066, 8000, W.CRANEO, (0, 1, .25), 26, 3, .45, .05),
         talla(E.rugosa(E.espejo(ramas_ella(r)), .005, 34, 5, (1, 0, .3)), .0095, 8000, W.ASTA, (.3, 0, 1), 40, 5, .45, .06)]
    # the tiara: gilded blades up from her brow, the middle one the tallest
    P += astillas(r, [((x, -.07 + .05 * abs(x) / .12, .13), (x * 1.6, .22, 1), l, .075, (0, -1, .35)) for x, l in ((0, .56), (.07, .40), (-.07, .40), (.13, .30), (-.13, .30))], ((0x3a1d0a, 0xb98042), (0x4a2810, 0xd9a552)), 1, .12)
    P += astillas(r, [((s * .14, .0, -.05), (s * .8, .7, -.6), .30, .05, (s * .6, -.6, .5)) for s in SX] + [((s * .12, .08, -.08), (s * .5, .9, -.9), .36, .05, (s * .6, -.5, .5)) for s in SX], (S.CLARA, S.CORTEZA), .9, .25)
    abajo, atras = abajo_en(W.ENCORVA + W.CUELLO + W.CABEZA)
    # (her long hair is on her neck and her back: from the head it would cross her shoulders as she stoops)
    L_ = [((s * .165, .03, .0), abajo + atras * .08 + (s * .12, 0, 0), l, .022) for s in SX for l in (.45, .62, .80)]
    P += raices(r, L_, (0x0e0805, 0x3a2412), .12)
    for s in SX:                                                         # rings of gold on the locks by her face
        for z in (-.26, -.44):
            c = np.array((s * .19, .03, .0)) + (abajo + atras * .08 + (s * .12, 0, 0)) * -z
            P.append(talla(E.barrido([c + (.0, 0, .025), c - (.0, 0, .025)], [.034, .034]), .008, 120, (0x3a2408, 0xb98a3a, 0xf2d48a), radio=.03))
    B = [luz(*S.facetas(*_bola((s * .098, -.108, .012), (.016, .020, .014)))[:2]) for s in SX]
    B.append(rombo((0, -.150, .122), (0, -1, .9), .016, .060))
    for s in SX:                                                         # her paint
        B += W.venas([(s * .060, -.20, .045), (s * .066, -.27, .005), (s * .060, -.34, -.035)], 1, r, .0050, .003)
        B += W.venas([(s * .092, -.16, .020), (s * .098, -.22, -.012), (s * .090, -.28, -.045)], 1, r, .0045, .003)
    B += W.venas([(0, -.44, -.062), (.003, -.52, -.108), (0, -.60, -.165)], 1, r, .0050, .003)
    return P, B


def mandibula(r):
    """The pole's lower jaw, in carved wood."""
    return W.mandibula(r)


def cuello(r):
    """A thick neck of bark; his, in a mane of roots that fall round it (a lion's), hers bare under her hair; and leaves at
    its foot."""
    abajo, atras = abajo_en(W.ENCORVA + W.CUELLO)
    P = [talla(E.rugosa(E.barrido([(0, .01, -.06), (0, -.03, .14), (0, -.06, .32)], [.13, .105, .085] if not ELLA else [.095, .078, .066], [.115, .09, .075] if not ELLA else [.085, .07, .06], (0, -1, 0)), .010, 16, 2, (0, 0, 1)),
               .012, 900, TRONCO, (0, 0, 1), 20, 2, .3, .05)]
    if not ELLA:
        L_ = []
        for k in range(54):
            a = r.uniform(-math.pi, math.pi)
            z = r.uniform(-.02, .30)
            o = np.array((.11 * math.sin(a), .0 + .10 * math.cos(a) * -1 + .02, z))
            fuera = np.array((math.sin(a), -math.cos(a), 0))
            L_.append((o, abajo * 1.0 + fuera * r.uniform(.5, 1.1) + atras * r.uniform(0, .5), r.uniform(.40, .95) * (.6 if abs(a) < .7 else 1), r.uniform(.022, .036)))
        P += raices(r, L_, S.CLARA, .22)
        P += astillas(r, [((.10 * math.sin(a), -.10 * math.cos(a) + .02, r.uniform(.0, .26)), np.array((math.sin(a), -math.cos(a), 0)) + abajo * .7, r.uniform(.3, .55), .06, (math.sin(a), -math.cos(a), .3)) for a in r.uniform(-math.pi, math.pi, 22)])
    else:                                                               # her hair: dark roots from the nape, down the sides of her neck
        P += raices(r, [((.09 * math.sin(a), .09 * abs(math.cos(a)) + .02, r.uniform(.05, .30)), abajo + atras * r.uniform(.1, .5) + (math.sin(a) * r.uniform(.2, .6), 0, 0), r.uniform(.55, 1.05), r.uniform(.020, .030))
                        for a in r.uniform(-2.2, 2.2, 30)], PELO, .12)
    P += hojas(r, [((.13 * math.sin(a), -.11 * math.cos(a) + .02, -.02), (math.sin(a), -math.cos(a), .2)) for a in np.linspace(-math.pi, math.pi, 12 if ELLA else 16)[:-1]], 3, .15)
    return P, W.venas([(0, -.11, .0), (.02, -.115, .14), (-.01, -.12, .28)], 2, r, .005, .012)


# ── The trunk ───────────────────────────────────────────────────────────────────────────�
def torso(r):
    """A trunk of bark, bent forward by the game. His: deep-chested, grey stone over the chest, the belly and the
    shoulders, a ridge of splinters and roots down his back from the mane, leaves over the shoulders, and the star of
    embers between his shoulder blades. Hers: slimmer, gilded bark over her chest and shoulders, the line of her belly bare."""
    abajo, atras = abajo_en(W.ENCORVA)
    k = .86 if ELLA else 1.0
    nucleo = E.une(.08, E.barrido([(0, .06, -.04), (0, .05, .30), (0, .02, .55)], [.19 * k, .17 * k, .24 * k], [.15 * k, .14 * k, .20 * k], (0, -1, 0)), E.elipsoide((0, -.02, .77), (.34 * k, .27 * k, .35)),
                   E.espejo(E.barrido([(.12, .0, .98), (.27 * k + .02, .02, 1.0), (.36, .0, .96)], [.085, .095, .10] if not ELLA else [.07, .075, .078], None)),
                   E.barrido([(0, .19 * k, .0), (0, .26 * k, .45), (0, .25 * k, .95)], [.05, .06, .05], [.04, .05, .04], (0, 1, 0)))                                  # the spine's ridge
    P = [talla(E.rugosa(nucleo, .014, 14, 1, (0, 0, 1)), .014, 4200, TRONCO, (0, 0, 1), 18, 1, .30, .07)]
    if ELLA:
        P += losas(r, [((s * .135, -.268, .82), (s * .35, -1, .15), .105, .085) for s in SX] + [((s * .255, -.20, .93), (s * .7, -1, .3), .075, .060) for s in SX] +
                      [((s * (.215 - .012 * i), -.19 + .012 * i, .66 - .105 * i), (s * .9, -1, .0), .060, .045) for s in SX for i in range(4)] +
                      [((s * .37, .0, 1.05), (s * .8, -.1, 1), .10, .075) for s in SX] + [((s * .44, .02, .93), (s * 1, 0, .25), .075, .065) for s in SX] +
                      [((0, -.292, .97), (0, -1, .45), .060, .045)] + [((s * .12, .245, .30 + .16 * i), (s * .4, 1, 0), .065, .055) for s in SX for i in range(4)], DORADA, .26)
    else:
        P += losas(r, [((s * .175, -.262, .82), (s * .35, -1, .12), .150, .125) for s in SX] + [((s * (.085 + .004 * i), -.262 + .016 * i, .62 - .125 * i), (s * .25, -1, -.05), .075, .058) for s in SX for i in range(4)] +
                      [((s * (.245 - .012 * i), -.19 + .012 * i, .64 - .125 * i), (s * .9, -1, .0), .070, .055) for s in SX for i in range(3)] +
                      [((s * .41, .0, 1.10), (s * .7, -.1, 1), .17, .13) for s in SX] + [((s * .52, .02, .93), (s * 1, 0, .2), .12, .11) for s in SX] + [((s * .36, .16, 1.04), (s * .5, .8, 1), .12, .10) for s in SX] + [((s * .30, -.19, 1.0), (s * .6, -1, .5), .090, .070) for s in SX] +
                      [((0, -.300, .99), (0, -1, .45), .070, .050)] + [((s * .20, .23, .78), (s * .5, 1, .2), .115, .095) for s in SX], S.PIEDRA, .30)
    # the ridge down the back: splinters that stand up and lean back, the tallest between the shoulders
    L_ = []
    for i in range(30 if not ELLA else 16):
        z = r.uniform(.05, 1.02)
        x = r.normal(0, .07)
        alto = (.26 + .34 * math.sin(z / 1.05 * math.pi)) * (1 if not ELLA else .7)
        L_.append(((x, .25 * k + .04 * math.sin(z * 3), z), (x * 2, 1, .55), alto * r.uniform(.7, 1.2), .08, (0, .3, 1)))
    # and over the shoulders, out and up
    for s in SX:
        for _ in range(9 if not ELLA else 6):
            a = r.uniform(-.9, 2.2)
            o = np.array((s * (.33 + .08 * r.random()), .10 * math.sin(a) - .02, 1.0 + .06 * r.random()))
            L_.append((o, (s * r.uniform(.6, 1.2), math.sin(a) * .8, r.uniform(.2, .9)), r.uniform(.28, .56) * (1 if not ELLA else .75), .075, (s * .3, 0, 1)))
    P += astillas(r, L_)
    # what falls from the trunk: roots from the mane down the back and sides, strips of bark under the chest
    # (the mane lies along the back towards the hips, and falls at the sides)
    P += raices(r, [((r.normal(0, .12), .24 + .04 * r.random(), r.uniform(.70, 1.06)), (r.normal(0, .35), r.uniform(-.05, .30), -1), r.uniform(.45, .95) * (1.25 if ELLA else 1), r.uniform(.022, .034)) for _ in range(30 if ELLA else 34)],
                PELO if ELLA else S.CLARA, .12 if ELLA else .22)
    P += raices(r, [((s * r.uniform(.24, .34), r.uniform(.05, .20), r.uniform(.78, 1.04)), abajo + (s * r.uniform(.1, .5), 0, 0), r.uniform(.45, .85), r.uniform(.020, .030)) for s in SX for _ in range(9)], PELO if ELLA else S.CLARA, .15)
    P += W.tiras(r, [(s * x, y, z) for s in SX for x, y, z in ((.26, -.12, .90), (.31, .02, .84), (.22, .17, .88), (.17, .17, .54))], abajo, 14 if not ELLA else 8, (.30, .75), .08)
    P += hojas(r, [((s * (.20 + .16 * u), .04 - .16 * math.cos(u * 3), 1.04 - .05 * u), (s * .5, -math.cos(u * 3), 1)) for s in SX for u in np.linspace(0, 1, 6)], 5, .24)
    # the embers: cracks up the trunk's middle and sides, and his star on the back
    B = W.venas([(0, -.215, .10), (.03, -.235, .34), (-.02, -.262, .58), (.0, -.29, .90)], 3 if ELLA else 2, r, .010, .028)
    for s in SX:
        B += W.venas([(s * .17, -.13, .12), (s * .21, -.15, .44), (s * .27, -.17, .74)], 2, r, .0085, .022)
        B += W.venas([(s * .12, .17, .10), (s * .16, .21, .48), (s * .22, .23, .86)], 2, r, .0085, .022)
    if not ELLA:
        c, n = np.array((0, .30, .80)), np.array((0, 1, .15))
        B += [rombo(c, n, .030, .26), rombo(c, n, .20, .034), rombo(c, n, .055, .055)]
    return P, B


def cinto(r, P, radio=(.30, .21), z=.03):
    """The belt: two twisted roots round the hips, leaves all along it."""
    t = np.linspace(-math.pi, math.pi, 25)
    for k in SX:
        P.append(S.raiz(np.c_[(radio[0] + .012 * k) * np.sin(t), -(radio[1] + .012 * k) * np.cos(t), z + .022 * k * np.sin(t * 6)], .030, r, S.CLARA, 48, 5, 1, .25))
    P += hojas(r, [((radio[0] * math.sin(a), -radio[1] * math.cos(a), z), (math.sin(a), -math.cos(a), -.3)) for a in np.linspace(-math.pi, math.pi, 21)[:-1]], 4, .15)


def hebilla(r, c, n, e=1.0):
    """The carved clasp of both sheets: a ring with rays, a light at its middle."""
    c, n = np.asarray(c, float), np.asarray(n, float) / np.linalg.norm(n)
    x = np.cross((0, 0, 1), n)
    x /= np.linalg.norm(x)
    y = np.cross(n, x)
    aro = E.barrido([c + (x * math.cos(a) + y * math.sin(a)) * .075 * e for a in np.linspace(0, tau, 20)], .020 * e)
    rayos = [E.barrido([c + d * .08 * e, c + d * (.20 if k % 2 else .14) * e + n * .01], [.022 * e, .004]) for k, d in enumerate(x * math.cos(a) + y * math.sin(a) for a in np.linspace(0, tau, 11)[:-1])]
    return talla(E.une(.008, aro, *rayos), .0075, 1200, (0x3a2408, 0xa87a34, 0xf0cf86), radio=.03), rombo(c + n * .012, n, .040 * e, .040 * e, y)


def pelvis(r):
    """The hips in bark, the belt of roots and leaves with its clasp, and what hangs from it. His: long splinters in front
    and behind and strips of bark at the sides, to his knees. Hers: a skirt of long leaves and blades at her sides and
    behind, to her shins, open in front, where only a narrow fall hangs between her thighs."""
    k = .90 if ELLA else 1.0
    P = [talla(E.rugosa(E.une(.05, E.elipsoide((0, .0, -.02), (.27 * k, .17 * k, .17)), E.espejo(E.elipsoide((.20 * k, -.02, -.06), (.13, .14, .16)))), .012, 14, 9, (0, 0, 1)), .014, 1600, TRONCO, (0, 0, 1), 18, 9, .3, .06)]
    R_ = (.30 * k, .21 * k)
    cinto(r, P, R_)
    h, b = hebilla(r, (0, -R_[1] - .035, .0), (0, -1, .1), 1.0 if not ELLA else .85)
    P.append(h)
    borde = lambda a, z=.0: np.array((R_[0] * math.sin(a), -R_[1] * math.cos(a), z))       # noqa: E731
    fuera = lambda a: np.array((math.sin(a), -math.cos(a), 0))                              # noqa: E731
    L_ = []
    if ELLA:
        for a in np.r_[np.linspace(.95, 2.72, 22), np.linspace(-2.72, -.95, 22)]:                 # (a gap behind, for the tail)
            a += r.normal(0, .04)
            L_.append((borde(a, -.02), fuera(a) * (.42 + .25 * abs(math.sin(a))) + (0, .10, -1), r.uniform(1.0, 1.7), r.uniform(.12, .19), fuera(a) + (0, 0, .5)))
        for a in np.linspace(-.20, .20, 5):
            L_.append((borde(a, -.02), fuera(a) * .10 + (0, 0, -1), r.uniform(.65, 1.1), .11, fuera(a) + (0, 0, .4)))
        P += astillas(r, L_, HOJAS_SECAS + CORTEZAS, .6, .30)
    else:
        for a in np.r_[np.linspace(-.5, .5, 9), np.linspace(2.1, 2.72, 6), np.linspace(-2.72, -2.1, 6)]:      # (a gap behind, for the tail)
            a += r.normal(0, .05)
            L_.append((borde(a, -.02), fuera(a) * .22 + (0, 0, -1), r.uniform(.85, 1.5) * (1 if abs(a) < 1 else .85), r.uniform(.10, .16), fuera(a) + (0, 0, .4)))
        for a in np.r_[np.linspace(.6, 2.1, 9), np.linspace(-2.1, -.6, 9)]:
            L_.append((borde(a, -.02), fuera(a) * .45 + (0, 0, -1), r.uniform(.45, .85), r.uniform(.09, .13), fuera(a) + (0, 0, .5)))
        P += astillas(r, L_, CORTEZAS, .6, .40)
        P += raices(r, [(borde(a, -.03), fuera(a) * .25 + (0, 0, -1), r.uniform(.5, 1.1), .024) for a in r.uniform(-math.pi, math.pi, 16)], S.CLARA, .2)
    B = [b] + W.venas([(0, -R_[1] - .06, -.16), (.02, -R_[1] - .10, -.45), (-.01, -R_[1] - .12, -.80)], 2, r, .006, .02)
    return P, B


# ── The limbs: the pole's, in wood, bristling ─────────────────────────────────────────────────────
def con(f, mas):
    """A piece of the pole's beast with more on it."""
    def g(r):
        P, B = f(r)
        return P + mas(r), B
    return g


brazo = con(W.brazo, lambda r: erizado(r, .82, .12, .09, 9 if ELLA else 14, .34, .075, -1.4, 2.6, .03) + ([] if ELLA else losas(r, [((.125, .0, -.16), (1, -.2, .3), .095, .11), ((.115, .0, -.42), (1, -.1, .1), .075, .09)])))
antebrazo = con(W.antebrazo, lambda r: erizado(r, .86, .10, .07, 10 if ELLA else 16, .36, .07, -.6, 2.8, .02))


def de_madera(f):
    """A piece of the pole's beast whose small plates are wood here (the hands)."""
    def g(r):
        antes, W.ESCAMA = W.ESCAMA, W.VIEJO
        try:
            return f(r)
        finally:
            W.ESCAMA = antes
    return g


muslo = con(W.muslo, lambda r: erizado(r, .78, .18, .12, 8 if ELLA else 14, .36, .085, -1.0, 2.6, .04))
pierna = con(W.pierna, lambda r: erizado(r, .78, .12, .07, 9 if ELLA else 14, .32, .07, -.4, 3.4, .04))


# ── The tail ────────────────────────────────────────────────────────────────────────────�
def cola(r, k):
    """One stretch of the tail (of three sizes), 0,17 long down -z. His: a thick braid of roots that bristles, an ember in
    its cracks. Hers: thin, three roots twisted."""
    e = ((.84, .68, .52) if ELLA else (1.55, 1.25, .95))[k]
    P, B = [], []
    if ELLA:
        t = np.linspace(0, 1, 7)
        for j in range(3):
            P.append(S.raiz(np.c_[.030 * e * np.cos(t * 2.1 + j * tau / 3), .030 * e * np.sin(t * 2.1 + j * tau / 3), .01 - .19 * t], .050 * e, r, S.CLARA, 8, 5, 1, .15))
        P.append(S.raiz(np.c_[0 * t, 0 * t, .01 - .19 * t], .045 * e, r, S.CORTEZA, 6, 5, 1, .1))
    else:
        P.append(talla(E.rugosa(E.barrido([(0, 0, .012), (0, 0, -.085), (0, 0, -.182)], [.064 * e, .058 * e, .062 * e]), .008, 22, 70 + k, (0, 0, 1)), .014, 260, TRONCO, (0, 0, 1), 24, 70 + k, .35, .05))
        L_ = []
        for j in range(6):
            a = tau * j / 6 + r.uniform(-.4, .4)
            d = np.array((math.cos(a), math.sin(a), 0))
            L_.append((d * .050 * e + (0, 0, -r.uniform(0, .07)), d * .30 + (0, 0, -1), .30 * e * r.uniform(.7, 1.2), .075 * e, d))
        P += astillas(r, L_, CORTEZAS, .5, .15)
        P += raices(r, [((math.cos(a) * .06 * e, math.sin(a) * .06 * e, .0), (math.cos(a) * .15, math.sin(a) * .15, -1), .24, .022 * e) for a in r.uniform(0, tau, 3)], S.CLARA)
        B = [q for y in (-1, 1) for q in W.venas([(0, y * .066 * e, .0), (.014, y * .069 * e, -.09), (0, y * .066 * e, -.18)], 1, r, .010, .006)]
    return P, B


def punta_cola(r):
    """The tail's end. His: a brush of roots and splinters with embers in it (his sheet's). Hers: a tuft of leaves."""
    P, B = [], []
    if ELLA:
        P += hojas(r, [((0, 0, -.03 * i), (math.cos(i * 2.4), math.sin(i * 2.4), -1.2)) for i in range(8)], 3, .26)
        P += raices(r, [((0, 0, 0), (r.normal(0, .3), r.normal(0, .3), -1), r.uniform(.18, .34), .016) for _ in range(6)], S.CLARA)
    else:
        L_ = []
        for i in range(40):
            d = np.array((r.normal(0, .55), r.normal(0, .55), -1))
            L_.append((d * .03 + (0, 0, -r.uniform(0, .22)), d, r.uniform(.30, .62), r.uniform(.06, .10), (d[0], d[1], .4)))
        P += astillas(r, L_, CORTEZAS, .8, .45)
        P += raices(r, [((0, 0, -r.uniform(0, .15)), (r.normal(0, .5), r.normal(0, .5), -1), r.uniform(.35, .7), .024) for _ in range(14)], S.CLARA)
        for _ in range(5):
            d = np.array((r.normal(0, .35), r.normal(0, .35), -1))
            B += W.venas([d * .03, d * .22 + r.normal(0, .03, 3), d * .46], 1, r, .0075, .02)
    return P, B


if ELLA:
    W.AJUSTE = dict(torso=fino(.92, .90, (.12, .60, .78)), cuello=fino(.90), brazo=fino(.76), antebrazo=fino(.76), muslo=fino(.80), pierna=fino(.78), pie=fino(.84, 1.0), mano=fino(.88, 1.0),
                    una=lambda v: v * (1, 1, 1.15))
else:                                                                   # he is heavier than the pole's: broad, thick-limbed (his sheet)
    W.AJUSTE = dict(torso=fino(1.12, 1.10), cuello=fino(1.12), pelvis=fino(1.08), brazo=fino(1.30), antebrazo=fino(1.25), mano=fino(1.15), muslo=fino(1.20), pierna=fino(1.15), pie=fino(1.12, 1.0))
W.PIEZAS = {**W.PIEZAS, "cabeza": cabeza_ella if ELLA else cabeza_el, "mandibula": mandibula, "cuello": cuello, "torso": torso, "pelvis": pelvis, "brazo": brazo, "antebrazo": antebrazo, "mano": de_madera(W.mano), "dedo": de_madera(W.dedo), "muslo": muslo, "pierna": pierna,
            "cola0": lambda r: cola(r, 0), "cola1": lambda r: cola(r, 1), "cola2": lambda r: cola(r, 2), "cola-punta": punta_cola}

if __name__ == "__main__":
    W.hacer(sys.argv[1:])
