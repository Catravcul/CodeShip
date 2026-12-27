"""
THE WENDIGO, FREED (Berón 2026-12-26: «la forma liberada es más poderosa y solo la usa cuando es necesario»), sculpted
from his sheet «Wendigo: Liberated Form» (not in the repo): a beast of bone, 3,50 m to the tips of its antlers, a deer's
skull with a long toothed muzzle and blue fire in its sockets, plates and blades of bone over black sinew, arms longer
than its legs with long claws, digitigrade legs, a tail of vertebrae, and torn black cloth.

The game's `Wendigo` (src/adapters/three/wendigo.ts) keeps its bones and all it does with them (its round, its flight
with the grimorio, the knee it bends to receive a newborn): this file only makes what hangs from each bone. Every piece
is one object named as its bone, sculpted in that bone's own space with the game's lengths (the class's units, before its
scale): Blender's x is its left, -y its front, z up, so the exporter's +Y up gives the game's space. A piece named
`<bone>_brillo` is what glows blue. Pieces of the two sides are the same one, mirrored by the game.

    python3 tools/blender/wendigo_liberado.py salida.glb          # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/wendigo_liberado.py salida.blend        # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-liberado.glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import ropa_lamina as R
from lamina_wendigo import garra, llevar, medallon, oso, talla, tira

HUESO, TENDON = (0x08070a, 0x34312f, 0x979087), E.TENDON                 # his bone is old and grey, as his sheet paints it (measured on it)
CRANEO = (0x0e0c0b, 0x57524d, 0xc2baac)                                # the skull, the palest of it
VIEJO = (0x070608, 0x29272a, 0x777169)                                 # bone gone darker, for what lies under
GARRA = (0x040404, 0x18171a, 0x504c48)                                 # the claws: dark, as his sheet's
ESCAMA = (0x040405, 0x1e1d21, 0x77726b)                                # the small plates over the limbs: nearly black, grey only at their ridges
TELA = (0x040406, 0x101016)
PECHO = True                                                           # what the trunk wears down its front: the blades that hang from its ribs, its chain and the fire down its middle
ASTA, ASTA_CARAS = (0x0a0808, 0x393430, 0x938b80), 7000                  # the antlers
AZUL = np.array((.30, .62, 1.0))
SX = (1, -1)
tau = 2 * math.pi


def punta(a, b, ancho, grueso, comba=0.0, normal=(0, -1, 0), medio=.4):
    """A blade of bone from a to its point b, widest at `medio` of its way, bowed `comba` along its normal."""
    a, b, n = np.asarray(a, float), np.asarray(b, float), np.asarray(normal, float)
    m = a + (b - a) * medio + n * comba
    return E.barrido([a, m, b], [ancho * .7, ancho, .012], [grueso, grueso * .9, .010], normal)


def escamas(r, L, r0, r1, filas, n, a0, a1, ancho, cae, caras, semilla, cy=.03):
    """Small blades of bone one row over the next down a limb (from the origin along -z, r0 thick at its top and r1 at its
    end), round it from the angle a0 to a1 (0 its outside, -pi/2 its front), each `cae` long with its point down and out."""
    B = []
    for i in range(filas):
        k = (i + .5) / filas
        z, rad = -L * (.05 + .84 * i / filas), r0 + (r1 - r0) * k
        for j in range(n):
            a = a0 + (a1 - a0) * (j + .5 * (i % 2) + .25) / n + r.normal(0, .07)
            d = np.array((math.cos(a), math.sin(a), 0))
            o = d * rad * .90 + (0, cy, z)
            B.append(punta(o, o + d * (rad * .12 + .04) + (0, 0, -cae * r.uniform(.8, 1.25)), ancho * r.uniform(.8, 1.15), .013, .02, d + (0, 0, .3), .4))
    return talla(E.rugosa(E.une(.005, *B), .004, 26, semilla), .0085, caras, ESCAMA, (0, 0, 1), 24, semilla, .45, .05)


def largo(L, r0, r1, cabeza=1.5, lado=(1, 0, 0)):
    """A long bone from the origin down -z: a shaft that narrows to its middle, and a knuckle at each end."""
    eje = E.barrido([(0, 0, 0), (0, 0, -L * .3), (0, 0, -L * .7), (0, 0, -L)], [r0, r0 * .62, r1 * .62, r1])
    s = np.asarray(lado, float)
    nudos = [E.elipsoide(s * r0 * .5 * k, (r0 * cabeza * .62, r0 * .9, r0 * .8)) for k in SX] + [E.elipsoide(s * r1 * .5 * k + (0, 0, -L), (r1 * cabeza * .62, r1 * .9, r1 * .8)) for k in SX]
    return E.une(r0 * .5, eje, *nudos)


def venas(camino, n, r, grosor=.006, onda=.02):
    """Thin lines of blue fire that wander along a path: (vertices, faces, colours), to glow."""
    P = []
    C, s = E.curva(camino, 26)
    for _ in range(n):
        c = C + r.normal(0, onda, 3) * np.ones((len(C), 1)) + np.c_[np.sin(s * r.uniform(8, 16) + r.uniform(0, 6)), np.cos(s * r.uniform(8, 16)), 0 * s] * onda * .6
        T, A, N = E.marcos(c, (0, -1, .3))
        g = grosor * np.sin(np.pi * np.clip(s, .02, .98)) ** .5
        V = [c[i] + (A[i] * math.cos(t) + N[i] * math.sin(t)) * g[i] for i in range(len(c)) for t in (0, tau / 3, 2 * tau / 3)]
        F = [(i * 3 + j, i * 3 + (j + 1) % 3, i * 3 + 3 + (j + 1) % 3, i * 3 + 3 + j) for i in range(len(c) - 1) for j in range(3)]
        P.append((V, F, [AZUL] * len(V)))
    return P


def tiras(r, raices, cae, n, largos, ancho=.07):
    """Torn black cloth that hangs from the points `raices` towards `cae` (its down, in the piece's space)."""
    P = []
    cae = np.asarray(cae, float) / np.linalg.norm(cae)
    for i in range(n):
        p = np.asarray(raices[i % len(raices)], float) + r.normal(0, .02, 3)
        f = np.array((p[0], p[1], 0))
        f = f / (np.linalg.norm(f) + 1e-9)
        l = r.uniform(*largos)
        c = [p, p + cae * l * .35 + f * .05, p + cae * l * .7 + f * .07 + r.normal(0, .03, 3), p + cae * l + f * .05 + r.normal(0, .05, 3)]
        P.append(tira(c, ancho * r.uniform(.6, 1.3), f + (0, -.2, 0), TELA, r, 9, 3, .6))
    return P


# ── The pieces ──────────────────────────────────────────────────────────────────────────────────────────────────────
def astas(r):
    """The left antler: a beam that sweeps out and up from the crown's side, tines up along it, a brow tine forward (a
    lyre, as his sheet draws them: between a sixth and a fifth of his height over the skull, and as wide as his shoulders)."""
    v = [(.085, .03, .10), (.27, .09, .19), (.44, .10, .40), (.49, .06, .64), (.41, .0, .84)]
    A = [E.barrido(v, [.046, .042, .036, .027, .005])]
    C, _ = E.curva(v, 40)
    for k, (u, l, y, x) in enumerate(((.20, .24, -.10, -.06), (.38, .31, .08, -.10), (.55, .29, -.08, -.10), (.72, .22, .06, -.08), (.86, .14, -.04, .04), (.45, .17, .04, .16), (.64, .14, .0, .14))):
        p = C[int(u * 39)]
        A.append(E.barrido([p, p + (x * .4, y * .5, l * .55), p + (x, y, l)], [.030 - .002 * k, .021, .004]))
    A.append(E.barrido([v[0], (.13, -.13, .16), (.11, -.24, .28)], [.030, .022, .004]))
    A.append(E.barrido([v[1], (.30, .18, .16), (.40, .24, .22)], [.026, .019, .004]))
    return E.une(.03, *A)


def cabeza(r):
    """A deer's skull: the long muzzle down and forward, deep sockets, a crest, its upper teeth, and the antlers."""
    craneo = E.une(.05, E.elipsoide((0, .02, .0), (.135, .17, .125)),
                   E.barrido([(0, -.06, -.01), (0, -.26, -.07), (0, -.44, -.125), (0, -.56, -.16)], [.115, .085, .058, .036], [.085, .068, .048, .030], (0, -.3, 1)),
                   E.espejo(E.barrido([(.105, -.17, -.055), (.150, -.08, -.045), (.140, .04, -.03)], [.022, .026, .02], [.03, .034, .03], (1, 0, 0))),          # the cheek's arch
                   E.espejo(E.barrido([(.045, -.13, .085), (.105, -.085, .095), (.15, -.02, .075)], [.03, .034, .022], [.022, .024, .018], (0, 0, 1))),          # the brow
                   E.barrido([(0, .14, .08), (0, .02, .135), (0, -.16, .075), (0, -.36, -.035)], [.022, .026, .022, .012], [.03, .034, .026, .014], (0, 0, 1)))  # the crest down the face
    cuernos = E.espejo(E.une(.01, E.barrido([(.075, -.04, .11), (.12, -.02, .22), (.10, .03, .33)], [.026, .02, .004]), E.barrido([(.12, .08, .06), (.21, .13, .10), (.30, .22, .07)], [.03, .024, .004])))
    cuenca = E.espejo(E.elipsoide((.118, -.105, .012), (.050, .062, .046), E.eje((.8, -.4, .3))))
    nariz = E.une(.01, E.elipsoide((0, -.50, -.115), (.028, .085, .028)), E.espejo(E.elipsoide((.03, -.33, -.045), (.012, .06, .012))))
    dientes = [E.espejo(E.barrido([(x, y, z), (x * 1.04, y - .006, z - l)], [.0135, .003])) for x, y, z, l in
               ((.030, -.575, -.175, .075), (.047, -.535, -.165, .10), (.058, -.48, -.150, .06), (.066, -.43, -.135, .05), (.074, -.38, -.122, .045), (.082, -.33, -.108, .04), (.090, -.28, -.095, .04), (.098, -.23, -.082, .035))]
    P = [talla(E.rugosa(E.resta(.012, E.une(.012, craneo, cuernos, *dientes), cuenca, nariz), .004, 30, 3, (0, 1, .2)), .0065, 9000, CRANEO, (0, 1, .25), 26, 3, .45, .05)]
    P.append(talla(E.rugosa(E.espejo(astas(r)), .0045, 34, 5, (1, 0, .3)), .0095, ASTA_CARAS, ASTA, (.3, 0, 1), 30, 5, .4, .06))
    # what hangs under the jaw's corners: short chains with a blade of bone
    g = talla(garra(1, .14), .03, 180, HUESO, radio=.1)
    for s in SX:
        for y, l in ((-.02, .16), (.05, .22)):
            a = np.array((s * .135, y, -.07))
            P.append(E.cadena([a, a + (s * .01, 0, -l)], .030, .0042))
            P.append(llevar(g, a + (s * .01, 0, -l), None, .13))
    ojos = [E.malla("o", E.elipsoide((s * .106, -.098, .012), (.017, .020, .017)), .006, lambda P_, N, o: np.tile(AZUL, (len(P_), 1)), E.material("brillo")) for s in SX]
    luz = []
    for o in ojos:
        luz.append((R.coords(o), [tuple(p.vertices) for p in o.data.polygons], np.tile(AZUL, (len(o.data.vertices), 1))))
        bpy.data.objects.remove(o)
    return P, luz


def mandibula(r):
    """The lower jaw: two bars from its corners to the chin, and its teeth up."""
    rama = E.espejo(E.barrido([(.085, .07, .05), (.090, .02, -.02), (.070, -.20, -.035), (.030, -.44, -.04), (.0, -.50, -.035)], [.020, .026, .022, .018, .016], [.045, .040, .028, .022, .018], (1, 0, 0)))
    dientes = [E.espejo(E.barrido([(x, y, -.03), (x * 1.02, y - .004, -.03 + l)], [.012, .003])) for x, y, l in ((.022, -.485, .085), (.040, -.445, .06), (.052, -.40, .05), (.060, -.35, .045), (.066, -.30, .04), (.070, -.25, .04), (.074, -.20, .035))]
    return [talla(E.rugosa(E.une(.010, rama, *dientes), .003, 30, 4, (0, 1, 0)), .0060, 3000, CRANEO, (0, 1, 0), 26, 4, .45, .04),
            talla(E.elipsoide((0, -.20, -.045), (.045, .20, .012)), .010, 300, (0x09070b, 0x1c1016, 0x3a1c22), radio=.04)], []


def cuello(r):
    """Four vertebrae up to the skull, and the black of the throat."""
    P = [talla(E.barrido([(0, .0, -.04), (0, -.05, .14), (0, -.08, .30)], [.085, .07, .06], [.075, .06, .05], (0, -1, 0)), .012, 700, TENDON, (0, 0, 1), 20, 2, .3, .05)]
    v = talla(E.rugosa(E.vertebra(1.3), .02, 6, 2), .03, 520, HUESO, f=7, radio=.14)
    for k in range(4):
        z = .0 + k * .085
        P.append(llevar(v, (0, .035 - .028 * k, z), E.eje((0, -.3, 1), (1, 0, 0)), .105 - .008 * k))
    P += tiras(r, [(s * .07, .0, .20) for s in SX] + [(0, -.08, .16)], (0, -.25, -1), 9, (.18, .40), .05)
    return P, venas([(0, -.085, .0), (.02, -.10, .14), (-.01, -.115, .28)], 3, r, .005, .012)


def torso(r):
    """The trunk, bent forward by the game: black sinew, the ribs open in front, a spine of great vertebrae, the collar
    bones, the blades of both shoulders, and torn cloth that hangs from it."""
    abajo = (0, -math.sin(ENCORVA), -math.cos(ENCORVA))                                          # the world's down, in this bent bone's space
    nucleo = E.une(.08, E.barrido([(0, .06, -.04), (0, .05, .30), (0, .02, .55)], [.17, .15, .21], [.14, .13, .18], (0, -1, 0)), E.elipsoide((0, -.02, .76), (.31, .26, .34)),
                   E.espejo(E.barrido([(.12, .0, .98), (.26, .02, .99), (.34, .0, .95)], [.07, .075, .08], None)))
    P = [talla(E.rugosa(nucleo, .012, 14, 1, (0, 0, 1)), .014, 3600, TENDON, (0, 0, 1), 18, 1, .25, .07)]
    # the ribs: each one from the spine round the side to the breastbone, the lower ones shorter and open
    C = []
    for k in range(8):
        z = .40 + k * .078
        a = .37 - .014 * abs(k - 5) + .004 * k
        f = -.30 + .012 * (7 - k)
        fin = (.035 + .03 * max(0, 3 - k), f + .04 * max(0, 3 - k), z - .13)
        C.append(E.barrido([(.04, .185, z + .03), (a * .78, .14, z + .01), (a, .0, z - .03), (a * .80, f * .62, z - .09), fin], [.026, .032, .032, .027, .014], [.018, .021, .021, .018, .011], (0, 0, 1)))
    C.append(E.barrido([(0, -.27, 1.0), (0, -.31, .82), (0, -.30, .60), (0, -.25, .44)], [.065, .055, .04, .014], [.024, .024, .018, .01], (0, -1, 0)))            # the breastbone
    C += [E.barrido([(.02, -.215, 1.02), (.18, -.15, 1.05), (.33, -.03, 1.02)], [.028, .024, .03], [.022, .02, .024], (0, 0, 1)),                                   # the collar bone
          E.barrido([(.10, .20, 1.0), (.25, .19, .93), (.32, .14, .70), (.22, .19, .56)], [.05, .085, .07, .012], [.016, .018, .016, .010], (0, 1, 0))]              # the shoulder blade
    P.append(talla(E.rugosa(E.espejo(E.une(.014, *C)), .0035, 30, 6, (1, 0, 0)), .0085, 9500, VIEJO, (1, 0, 0), 26, 6, .35, .05))
    # the spine: great vertebrae from the hips to the neck, their spines out behind, taller between the shoulders
    for i, e in enumerate((1.25, 1.1, 1.0)):
        v = talla(E.rugosa(E.vertebra(e), .02, 6, i), .028, 620, HUESO, f=7, radio=.14)
        for k in range(i, 11, 3):
            z = .0 + k * .105
            P.append(llevar(v, (0, .235 + .075 * math.sin(k / 10 * math.pi), z), None, .155 + .05 * math.sin(k / 10 * math.pi)))
    # blades that stand along the back, the tallest between the shoulders
    D = [punta((0, .27 + .07 * math.sin(k / 6 * math.pi), .30 + k * .13), (0, .50 + .16 * math.sin(k / 6 * math.pi), .22 + k * .13 + .10), .055, .018, .02, (0, .4, 1)) for k in range(7)]
    P.append(talla(E.rugosa(E.une(.004, *D), .004, 26, 33), .009, 1400, HUESO, (0, 1, 0), 24, 33, .45, .05))
    # the shoulders' natural armour: blades of bone one over the other, their points up and out
    B = []
    for a, b, w, g, c in (((.20, .0, 1.10), (.63, .02, 1.02), .12, .028, .07), ((.22, -.10, 1.06), (.59, -.16, .92), .10, .026, .06), ((.22, .12, 1.06), (.57, .22, .94), .10, .026, .06),
                          ((.30, .0, .98), (.60, .0, .70), .09, .024, .05), ((.30, -.10, .94), (.53, -.16, .64), .075, .022, .045), ((.30, .12, .94), (.53, .20, .66), .075, .022, .045),
                          ((.22, .02, 1.10), (.36, .04, 1.42), .08, .022, .03), ((.16, .12, 1.08), (.22, .28, 1.36), .07, .02, .03), ((.14, -.14, 1.04), (.24, -.30, 1.22), .06, .018, .03)):
        d = np.array(b) - np.array(a)
        B.append(punta(a, b, w, g, c, np.cross(d, np.cross((.4, 0, 1.0), d)) if abs(d[2]) < .9 * np.linalg.norm(d) else (1, 0, 0), .5))
    P.append(talla(E.rugosa(E.espejo(E.une(.006, *B)), .004, 26, 8, (1, 0, .4)), .0085, 5200, HUESO, (1, 0, .4), 24, 8, .4, .05))
    if PECHO:
        C = [punta((x, y, z), np.array((x, y, z)) + np.array(abajo) * l + (0, -.03, 0), w, .014, .01, (0, -1, .5), .3) for x, y, z, l, w in
             ((.0, -.31, .50, .30, .05), (.08, -.30, .56, .22, .04), (.16, -.27, .60, .26, .045), (.24, -.22, .66, .20, .04), (.11, -.31, .84, .24, .04), (.26, -.23, .90, .30, .05))]
        P.append(talla(E.espejo(E.une(.004, *C)), .008, 1500, HUESO, (0, 0, 1), 24, 9, .45, .05))
    P += tiras(r, [(s * x, y, z) for s in SX for x, y, z in ((.24, -.14, .92), (.30, .0, .86), (.22, .16, .90), (.12, -.20, .70), (.16, .16, .55), (.06, -.17, .50))], abajo, 34, (.35, .95), .085)
    if PECHO:
        P.append(E.cadena([(-.22, -.24, .98), (-.10, -.34, .80), (.04, -.34, .74), (.20, -.27, .92)], .045, .0062))
    centro = venas([(0, -.255, .40), (.03, -.29, .62), (-.02, -.30, .86)], 5, r, .0065, .03) if PECHO else []
    return P, centro + venas([(.16, -.12, .50), (.21, -.13, .70), (.19, -.16, .90)], 2, r, .005, .02) + venas([(-.16, -.12, .50), (-.21, -.13, .70), (-.19, -.16, .90)], 2, r, .005, .02)


def pelvis(r):
    """The hip bones, the chain with the bear's medal and the padlock, and the long torn cloth to the knees."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)), E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.12)], [.03, .03, .03], [.02, .02, .02], (0, -1, 0))))
    sacro = E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))
    P = [talla(E.rugosa(E.une(.02, ala, sacro), .004, 28, 9, (1, 0, 0)), .009, 3600, HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, TENDON, radio=.06)]
    t = np.linspace(-1.9, 1.9, 9)
    P.append(E.cadena(np.c_[.27 * np.sin(t), -.19 * np.cos(t) + .0, -.03 - .10 * np.cos(t * .8) ** 2], .042, .0058))
    m = talla(E.une(.012, medallon(), oso()), .016, 1500, (0x1a120a, 0x7d5a30, 0xd8b074), radio=.06)
    P.append(llevar(m, (0, -.215, -.26), None, .20))
    P.append(E.cadena([(0, -.19, -.13), (0, -.21, -.17)], .03, .0045))
    can = E.une(.008, E.barrido([(0, 0, 0), (0, 0, -.09)], [.045, .045], [.02, .02], (0, 1, 0), tapa=.01), E.barrido(np.c_[.026 * np.cos(np.linspace(0, math.pi, 12)), np.zeros(12), .026 + .034 * np.sin(np.linspace(0, math.pi, 12))], .0075))
    P.append(llevar(talla(can, .005, 700, (0x14110e, 0x5a4a3a, 0xa8957a), radio=.02), (.15, -.20, -.20), None, 1.0))
    P.append(E.cadena([(.16, -.175, -.08), (.15, -.20, -.14)], .03, .0045))
    P += tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(-.42, .42, 6)], (0, -.04, -1), 12, (.95, 1.55), .13)
    P += tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(2.0, tau - 2.0, 12)], (0, -.05, -1), 16, (.6, 1.3), .10)
    P.append(talla(E.espejo(E.une(.006, punta((.10, -.16, .02), (.30, -.16, -.26), .11, .02, .04, (.4, -1, .3)), punta((.20, -.06, .04), (.36, -.02, -.22), .11, .02, .04, (1, -.2, .3)))), .009, 1300, HUESO, (0, 0, 1), 24, 31, .45, .05))
    return P, []


def brazo(r):
    """The upper arm: black sinew round one long bone, and blades of bone over the shoulder and down its outside."""
    P = [talla(E.rugosa(largo(.82, .085, .066), .004, 26, 11, (0, 0, 1)), .0085, 1800, VIEJO, (0, 0, 1), 24, 11, .45, .05),
         talla(E.rugosa(E.barrido([(.0, .03, -.02), (.0, .05, -.36), (.0, .03, -.80)], [.10, .118, .08], [.09, .104, .07], (0, 1, 0)), .010, 12, 3, (0, 0, 1)), .011, 900, TENDON, (0, 0, 1), 18, 3, .3, .05),
         talla(E.rugosa(E.une(.006, punta((.04, 0, .04), (.20, .03, -.30), .10, .020, .03, (1, 0, .5)), punta((.03, .05, -.14), (.15, .12, -.50), .08, .018, .03, (1, .6, .3)), punta((.0, -.07, -.06), (.05, -.17, -.40), .075, .018, .03, (0, -1, .3)),
                                 punta((.05, -.02, -.34), (.14, -.02, -.66), .07, .016, .02, (1, 0, .3))), .004, 26, 12), .008, 1700, HUESO, (0, 0, 1), 24, 12, .45, .05)]
    P.append(escamas(r, .82, .112, .082, 4, 3, -2.1, 2.1, .050, .27, 1100, 41))
    P += tiras(r, [(.05, .0, -.10), (-.03, .05, -.20), (.0, -.05, -.30)], (0, 0, -1), 6, (.22, .5), .05)
    return P, venas([(-.06, -.07, -.10), (-.07, -.075, -.40), (-.05, -.06, -.72)], 2, r, .0045, .012)


def antebrazo(r):
    """The forearm: two bones side by side in black sinew, a spur behind the elbow, and blades along its outside."""
    dos = E.une(.012, E.barrido([(.034, 0, 0), (.040, .0, -.43), (.030, 0, -.86)], [.056, .036, .048]), E.barrido([(-.036, .01, 0), (-.034, .015, -.43), (-.030, 0, -.86)], [.046, .030, .040]),
                E.elipsoide((0, 0, 0), (.10, .07, .065)), E.elipsoide((0, 0, -.86), (.08, .052, .052)), E.barrido([(0, .04, .02), (0, .17, .12), (0, .30, .36)], [.05, .038, .006]))
    P = [talla(E.rugosa(dos, .0035, 26, 13, (0, 0, 1)), .0080, 2200, VIEJO, (0, 0, 1), 24, 13, .45, .05),
         talla(E.rugosa(E.barrido([(0, .02, -.03), (0, .03, -.36), (0, .015, -.84)], [.088, .10, .064], [.076, .086, .055], (0, 1, 0)), .008, 12, 4, (0, 0, 1)), .010, 700, TENDON, (0, 0, 1), 18, 4, .3, .05),
         talla(E.rugosa(E.une(.006, punta((.06, .02, -.04), (.19, .10, -.36), .08, .018, .03, (1, .4, .3)), punta((.055, .02, -.30), (.15, .09, -.60), .065, .016, .025, (1, .4, .3)), punta((.05, .02, -.54), (.12, .06, -.80), .05, .014, .02, (1, .4, .3)),
                                 punta((0, -.05, -.10), (0, -.10, -.46), .055, .014, .02, (0, -1, .2))), .004, 26, 14), .008, 1500, HUESO, (0, 0, 1), 24, 14, .45, .05)]
    P.append(escamas(r, .86, .094, .064, 4, 3, -2.1, 2.1, .044, .26, 1050, 42, .02))
    return P, venas([(-.05, -.04, -.08), (-.05, -.035, -.45), (-.04, -.03, -.80)], 2, r, .004, .010)


def mano(r):
    """The palm: four long bones that fan out, and the thumb, apart, with its claw."""
    H = [E.barrido([(x * .5, 0, -.01), (x, .0, -.17)], [.030, .026]) for x in (-.068, -.023, .023, .068)]
    pulgar = E.barrido([(.06, -.01, -.03), (.14, -.03, -.12), (.175, -.09, -.26), (.14, -.20, -.40)], [.032, .028, .020, .003])
    return [talla(E.rugosa(E.une(.012, E.elipsoide((0, 0, -.03), (.095, .05, .06)), pulgar, *H), .003, 30, 15), .0065, 1500, ESCAMA, (0, 0, 1), 26, 15, .45, .04)], []


def dedo(r):
    return [talla(E.rugosa(largo(.22, .029, .023, 1.3), .002, 30, 16), .0050, 420, ESCAMA, (0, 0, 1), 26, 16, .4, .03)], []


def una(r):
    """A finger's end: its last bone and a long hooked claw."""
    return [talla(E.une(.005, largo(.13, .023, .018, 1.3), E.barrido([(0, 0, -.12), (0, -.03, -.28), (0, -.115, -.43), (0, -.26, -.50)], [.030, .030, .022, .002])), .0048, 560, GARRA, (0, 0, 1), 26, 17, .3, .03)], []


def muslo(r):
    """The thigh: thick with black sinew, a great plate down its front and a blade at its side."""
    P = [talla(E.rugosa(largo(.78, .10, .085), .004, 26, 18, (0, 0, 1)), .0090, 1800, VIEJO, (0, 0, 1), 24, 18, .45, .05),
         talla(E.rugosa(E.barrido([(0, .03, .04), (0, .05, -.34), (0, .03, -.76)], [.165, .180, .115], [.15, .162, .105], (0, 1, 0)), .012, 10, 5, (0, 0, 1)), .013, 1100, TENDON, (0, 0, 1), 16, 5, .3, .06),
         talla(E.rugosa(E.une(.006, punta((0, -.12, .02), (0, -.20, -.52), .13, .022, .05, (0, -1, .2), .35), punta((.12, -.02, -.10), (.21, -.03, -.56), .09, .018, .03, (1, 0, .3)), punta((.06, -.10, -.36), (.10, -.17, -.74), .07, .016, .03, (.5, -1, .2)),
                                 punta((-.05, -.11, -.40), (-.07, -.16, -.72), .06, .016, .03, (-.4, -1, .2)), punta((.14, .02, .06), (.25, .0, -.28), .12, .02, .04, (1, 0, .3)), punta((.15, -.06, -.16), (.24, -.08, -.46), .10, .018, .03, (1, -.3, .3)),
                                 punta((.13, .08, -.12), (.21, .12, -.44), .09, .018, .03, (1, .5, .3))), .004, 26, 19), .0085, 2600, HUESO, (0, 0, 1), 24, 19, .45, .05)]
    P.append(escamas(r, .78, .172, .115, 4, 4, -2.3, 2.3, .070, .28, 1500, 43, .04))
    P += tiras(r, [(.10, .0, -.02), (-.08, .06, -.06), (.0, .10, -.04), (.04, -.10, -.02)], (0, .15, -1), 7, (.3, .7), .07)
    return P, venas([(-.10, -.11, -.10), (-.11, -.12, -.36), (-.07, -.08, -.66)], 2, r, .005, .014)


def pierna(r):
    """The shin: its bone in sinew, the knee's cap as a spike, a blade down its front and one behind."""
    P = [talla(E.rugosa(E.une(.012, largo(.78, .075, .058), E.barrido([(0, -.03, .03), (0, -.12, .06), (0, -.21, .17)], [.05, .036, .006])), .0035, 26, 20, (0, 0, 1)), .0085, 1800, VIEJO, (0, 0, 1), 24, 20, .45, .05),
         talla(E.rugosa(E.barrido([(0, .03, -.02), (0, .06, -.28), (0, .02, -.76)], [.108, .120, .060], [.096, .108, .055], (0, 1, 0)), .009, 12, 6, (0, 0, 1)), .011, 800, TENDON, (0, 0, 1), 18, 6, .3, .05),
         talla(E.rugosa(E.une(.006, punta((0, -.07, -.06), (0, -.12, -.56), .075, .016, .03, (0, -1, .1)), punta((.06, .0, -.10), (.12, .02, -.46), .055, .014, .02, (1, 0, .3)), punta((0, .10, -.14), (0, .19, -.44), .05, .014, .02, (0, 1, .3)), punta((.07, -.04, -.34), (.13, -.06, -.66), .05, .014, .02, (1, -.4, .3)), punta((-.06, -.04, -.20), (-.11, -.06, -.50), .05, .014, .02, (-1, -.4, .3))), .004, 26, 23), .0085, 1300, HUESO, (0, 0, 1), 24, 23, .45, .05)]
    P.append(escamas(r, .78, .116, .062, 4, 3, -2.3, 2.3, .044, .26, 1050, 44, .04))
    P += tiras(r, [(.04, .0, -.06), (-.04, .02, -.10), (.0, .05, -.04)], (0, .2, -1), 5, (.2, .45), .05)
    return P, []


def pie(r):
    """The long foot bone down to the ground, and three thick toes forward with their claws; a spur behind."""
    D = [E.une(.008, E.barrido([(x * .5, -.01, -.45), (x, -.14, -.465), (x * 1.3, -.25, -.48)], [.046, .040, .032]), E.barrido([(x * 1.3, -.25, -.48), (x * 1.45, -.37, -.43), (x * 1.55, -.48, -.495)], [.032, .024, .003])) for x in (-.095, 0, .095)]
    espolon = E.barrido([(0, .03, -.38), (0, .11, -.43), (0, .17, -.50)], [.03, .022, .003])
    placa = punta((0, -.05, -.02), (0, -.09, -.36), .06, .014, .02, (0, -1, .1))
    return [talla(E.rugosa(E.une(.010, largo(.48, .062, .055), espolon, placa, *D), .003, 28, 21, (0, 0, 1)), .0075, 2800, HUESO, (0, 0, 1), 24, 21, .45, .04),
            talla(E.barrido([(0, .03, -.02), (0, .04, -.40)], [.055, .04], [.045, .035], (0, 1, 0)), .011, 300, TENDON, radio=.05)], []


def cola(r, k):
    """One vertebra of the tail (of three sizes), 0,17 long down -z, its spine behind and two blades at its sides."""
    e = (1.15, .9, .65)[k]
    v = E.une(.012, E.barrido([(0, 0, 0), (0, 0, -.085), (0, 0, -.17)], [.058 * e, .038 * e, .054 * e], [.052 * e, .034 * e, .048 * e], (0, 1, 0)),
              E.barrido([(0, .02 * e, -.03), (0, .12 * e, -.07), (0, .20 * e, -.16)], [.024 * e, .02 * e, .004], [.034 * e, .024 * e, .004], (0, 0, 1)),
              E.espejo(E.barrido([(.03 * e, 0, -.04), (.11 * e, .0, -.08), (.15 * e, -.01, -.16)], [.022 * e, .018 * e, .004])))
    return [talla(E.rugosa(v, .003, 30, 22 + k), .0060, 560, HUESO, (0, 0, 1), 26, 22 + k, .45, .04)], []


def punta_cola(r):
    return [talla(E.une(.008, E.barrido([(0, 0, 0), (0, .02, -.12), (0, .07, -.26)], [.03, .024, .003]), E.espejo(E.barrido([(.01, 0, -.02), (.06, 0, -.09), (.07, .01, -.17)], [.016, .012, .003]))), .006, 420, VIEJO, radio=.03)], []


AJUSTE = {}                                                            # piece → what reshapes its vertices, if anything does
PIEZAS = dict(cabeza=cabeza, mandibula=mandibula, cuello=cuello, torso=torso, pelvis=pelvis, brazo=brazo, antebrazo=antebrazo, mano=mano, dedo=dedo, una=una, muslo=muslo, pierna=pierna, pie=pie,
              cola0=lambda r: cola(r, 0), cola1=lambda r: cola(r, 1), cola2=lambda r: cola(r, 2), **{"cola-punta": punta_cola})


def piezas():
    """Every piece as an object named as its bone, and what glows as `<bone>_brillo`."""
    r = np.random.default_rng(7)
    mat, luz = E.material("wendigo", .7, 0, .25), E.material("brillo", .5, 0, .2)
    luz.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*AZUL, 1)
    luz.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 4
    out = {}
    solo = [q for q in os.environ.get("WENDIGO_SOLO", "").split(",") if q]     # to look at one part sooner
    for n, f in PIEZAS.items():
        if solo and n not in solo:
            continue
        P, B = f(r)
        if n in AJUSTE:                                                # (the woman's, slimmer: wendigo_liberada.py)
            P, B = ([(AJUSTE[n](np.asarray(v, float)), c, t) for v, c, t in q] for q in (P, B))
        out[n] = E.juntar(n, P, mat)
        if n in ("torso", "cabeza", "pelvis", "cuello"):
            E.oclusion([out[n]], None, .22, 16, .55)
        if B:
            out[n + "_brillo"] = E.juntar(n + "_brillo", B, luz)
        print("TRI", n, sum(len(p.vertices) - 2 for p in out[n].data.polygons), flush=True)
    return out


# ── Standing, to look at it: the game's bones as it walks (src/adapters/three/wendigo.ts), in the game's space ────────────────────
def rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array(((1, 0, 0, 0), (0, c, -s, 0), (0, s, c, 0), (0, 0, 0, 1.0)))


def rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array(((c, -s, 0, 0), (s, c, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1.0)))


def en(x, y, z):
    m = np.eye(4)
    m[:3, 3] = x, y, z
    return m


def espejo_x():
    return np.diag((-1.0, 1, 1, 1))


ENCORVA = .85                                                          # how far its trunk bends forward (the game's)
COLA = (1.0, 18, 10, -.05, .30)                                        # the tail (the game's): its root's turn, how many vertebrae of 0,2, how many arch down, their turn, the curl's (None: no tail)
CUELLO, CABEZA, HOMBRO, CODO = -.40, -.25, (-.55, .18), -.5            # the neck's turn, the head's, the shoulder's (forward, and out to its side) and the elbow's (the game's)
CADERA = .10                                                           # how far each leg opens to its side (the game's)
QUIETA = False                                                         # standing in its place, both legs the same (the game's `quieta`), not in mid stride
PELVIS, PIERNA = 2.0, (-.25, .75, -.95)                                # the pelvis over the ground, and the hip's turn, the knee's and the ankle's, standing (the game's)


def de_pie(paso=0.0):
    """(piece, matrix in the game's space) for the whole body as it walks, `paso` the stride's phase."""
    L = []
    pel = en(0, PELVIS, 0)
    L.append(("pelvis", pel))
    tor = pel @ rx(ENCORVA)
    L.append(("torso", tor))
    cue = tor @ en(0, 1.08, .08) @ rx(CUELLO)
    L.append(("cuello", cue))
    cab = cue @ en(0, .28, .12) @ rx(CABEZA)
    L.append(("cabeza", cab))
    L.append(("mandibula", cab @ en(0, -.12, .05) @ rx(.34)))
    for i, s in enumerate((-1, 1)):
        m = np.eye(4) if s > 0 else espejo_x()
        sw = math.sin(paso + (0 if i else math.pi)) * .45
        h = tor @ en(s * .34, .95, 0) @ rz(s * HOMBRO[1]) @ rx(HOMBRO[0] + sw)
        L.append(("brazo", h @ m))
        c = h @ en(0, -.82, 0) @ rx(CODO - .2 * max(0, sw))
        L.append(("antebrazo", c @ m))
        ma = c @ en(0, -.86, 0) @ rx(-.3)
        L.append(("mano", ma @ m))
        for k in range(4):
            d = ma @ en((k - 1.5) * .046, -.17, 0) @ rz((k - 1.5) * .16) @ rx(.45)
            L.append(("dedo", d))
            L.append(("una", d @ en(0, -.22, 0) @ rx(.5)))
        f = paso + (math.pi if i else 0)
        ca = pel @ en(s * .26, -.05, 0) @ rz(s * CADERA) @ rx(PIERNA[0] - math.sin(f) * .4)
        L.append(("muslo", ca @ m))
        ro = ca @ en(0, -.78, 0) @ rx(PIERNA[1] + (0 if QUIETA else max(0, -math.cos(f)) * .5))
        L.append(("pierna", ro @ m))
        L.append(("pie", ro @ en(0, -.78, 0) @ rx(PIERNA[2] - math.sin(f) * .2) @ m))
    c = pel
    for i in range(COLA[1] if COLA else 0):
        c = c @ (en(0, .02, -.2) @ rx(COLA[0]) if i == 0 else en(0, -.2, 0) @ rx(COLA[3] if i < COLA[2] else COLA[4]))
        L.append((f"cola{min(2, i * 3 // COLA[1])}", c @ np.diag((1.18, 1.18, 1.18, 1))))
    if COLA:
        L.append(("cola-punta", c @ en(0, -.2, 0)))
    return L


def armar(out):
    """Copies of the pieces where the game's bones put them, in Blender's space, and the pieces hidden."""
    A = np.array(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1.0)))          # Blender's space to the game's
    from mathutils import Matrix
    for n, m in de_pie():
        for q in (n, n + "_brillo"):
            if q not in out:
                continue
            o = out[q].copy()
            bpy.context.scene.collection.objects.link(o)
            o.matrix_world = Matrix((np.linalg.inv(A) @ m @ A).tolist())
    alto = max((o.matrix_world @ v.co).z for o in bpy.context.scene.collection.objects if o.name not in out for v in o.data.vertices)
    print("ALTO", round(alto, 3), flush=True)                             # (the game's `altoEsculpido`: how tall it stands, antlers and all)
    for n in ("pie", "una"):                                              # (and how far its feet and its claws are from the ground: the feet's, 0 where `PELVIS` is right)
        print("SUELO", n, round(min(((o.matrix_world @ v.co).z for o in bpy.context.scene.collection.objects if o.name.split(".")[0] == n and o.name not in out for v in o.data.vertices), default=0), 3), flush=True)   # (default: looking at some pieces only, WENDIGO_SOLO)
    for o in out.values():
        o.hide_render = True
        o.location = (0, 0, -50)


def hacer(a):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    out = piezas()
    if a[0].endswith(".glb"):
        bpy.ops.export_scene.gltf(filepath=a[0], export_format="GLB", export_yup=True, export_apply=True, export_animations=False, export_skins=False)
    else:
        armar(out)
        bpy.ops.wm.save_as_mainfile(filepath=a[0])


if __name__ == "__main__":
    hacer(sys.argv[1:])
