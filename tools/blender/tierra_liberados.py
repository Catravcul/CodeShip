"""
THE WENDIGOS OF THE EARTH SANCTUARY, FREED. Provisional and ours, until Berón draws them: the oasis' two beasts
(oasis_liberados.py), on the same bones of the game's `Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_TIERRA_EL` and
`CUERPO_TIERRA_ELLA`), in the Earth's tones and with its skulls: HE the tyrannosaur's, maned with fern fronds and hung with
amber; SHE the triceratops', its frill and its horns, magnolias and pollen that glows.

    python3 tools/blender/tierra_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/tierra_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/tierra-liberado.glb     # (hers: tierra-liberada.glb)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import tierra_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import oasis_liberados as OL  # noqa: E402
import oasis_piezas as O  # noqa: E402
from lamina_wendigo import llevar, talla  # noqa: E402
from lamina_wendigo_ella import hacia  # noqa: E402

W, SX, tau = OL.W, OL.SX, OL.tau
OL.HOJAS, OL.LUZ, OL.PIEDRA = O.HOJA, O.AGUA, O.TURMALINA


def melena(filas):
    """Fronds that rise from the back of the skull and fall behind it: (angle, length, how far back)."""
    P = []
    for a, l, y in filas:
        d = np.array((math.sin(a), .0, math.cos(a)))
        o = np.array((0, .22 + y, .10)) + d * (.17, 0, .10)
        P.append(T.fronda([o, o + d * l * .36 + (0, .16, .03), o + d * l * .60 + (0, .42, .02), o + d * l * .62 + (0, .68, -.20)], d * .8 + (0, -.4, .3), .17, T.FRONDA, 13, .0072))
    return P


def cabeza_el(r):
    """The tyrannosaur's skull, a mane of fronds and the young ones that glow over its brow."""
    P, B = [llevar(O.craneo_caiman(.0095, 9500), (0, .02, -.03), None, np.array((1.05, 1.0, 1.05)))], OL.ojos(.140, -.055, .130, .030)
    P += melena([(0, .80, 0), (.50, .74, 0), (-.50, .74, 0), (1.0, .66, 0), (-1.0, .66, 0), (1.5, .56, 0), (-1.5, .56, 0), (.25, .60, .14), (-.25, .60, .14), (.75, .56, .14), (-.75, .56, .14)])
    for a, l in ((.0, .42), (.38, .36), (-.38, .36), (.8, .30), (-.8, .30)):
        d = np.array((math.sin(a), .25, math.cos(a)))
        o = np.array((0, .14, .16)) + d * (.15, 0, .08)
        C = [o + d * l * u for u in np.linspace(0, 1, 9)] + [o + d * l + (d * math.sin(v) + np.array((0, 1.0, 0)) * (1 - math.cos(v))) * .065 * (1 - v / 9) for v in np.linspace(.4, 6.2, 12)]
        B += OL.brilla(O.hilo(C, .016, .008, OL.LUZ, 5))
    for s in SX:
        P.append(E.cadena([(s * .20, .06, -.06), (s * .215, .07, -.20), (s * .20, .08, -.33)], .034, .0048, O.HIERRO))
    return P, B


def cabeza_ella(r):
    """The triceratops' skull with its frill, magnolias where the jaw hangs, and light in the furrows of the frill."""
    P, B = [llevar(O.craneo_jaguar(.0095, 11000), (0, .04, -.02), None, 1.18)], OL.ojos(.142, -.075, .090, .032)
    flor, luz = O.loto()
    for s in SX:
        for x, y, z, n, l in ((.250, .16, -.05, (1, -.5, .1), .26), (.330, .27, .10, (1, -.7, .1), .20), (.300, .25, -.16, (1, -.5, -.3), .18)):
            G = hacia((0, 0, -1), np.array(n) * (s, 1, 1))
            P.append(llevar(flor, (s * x, y, z), G, l))
            B += OL.brilla(llevar(luz, (s * x, y, z), G, l))
        q, b = OL.orbe((s * .255, .13, -.16), .062, .14)
        P += q
        B += b
    for a in np.linspace(-1.3, 1.3, 9):
        B += OL.brilla(O.hilo([np.array((.43 * m * math.sin(a), .235 + .060 * m * math.cos(a) - .045, .115 + .40 * m * math.cos(a))) * 1.18 + (0, .04, -.02) for m in (.50, .62, .74, .86)], .0075, .0035, OL.LUZ))
    P += melena([(1.9, .42, .05), (-1.9, .42, .05), (2.3, .38, .05), (-2.3, .38, .05)])
    return P, B


def mandibula(r):
    """The lower jaw: his deep, with its row of teeth; hers ends in the other half of the beak, and has no fangs."""
    D = O.diente()
    if OL.ELLA:
        V = [(.155, .12, .06), (.140, -.06, .00), (.095, -.24, -.045), (.045, -.38, -.075), (0, -.45, -.060)]
        rama = E.une(.02, E.espejo(E.barrido(V, [.024, .032, .034, .032, .024], [.080, .062, .052, .050, .034], (1, 0, 0))), E.barrido([(0, -.38, -.075), (0, -.47, -.055), (0, -.505, .0)], [.050, .034, .005], [.046, .034, .006], (0, -1, 0)))
        D, filas = None, []
    else:
        V = [(.175, .16, .05), (.160, -.02, -.01), (.128, -.22, -.045), (.098, -.40, -.050), (.070, -.54, -.045), (.0, -.625, -.040)]
        rama = E.espejo(E.barrido(V, [.028, .034, .034, .034, .036, .036], [.085, .078, .062, .052, .048, .046], (1, 0, 0)))
        filas = [(x, y, z + .035, l) for (x, y, z), l in zip(E.curva(V[2:], 11)[0][:-1], (.06, .08, .10, .11, .12, .11, .10, .09, .08, .06))]
    P = [talla(E.rugosa(rama, .0035, 26, 4, (0, 1, 0)), .0075, 2400, W.CRANEO, (0, 1, 0), 18, 4, .6, .06)]
    for x, y, z, l in filas:
        for s in SX:
            P.append(llevar(D, (s * x, y, z), E.eje((-s * .10, .12, -1)), l * np.array((1.15, 1.25, 1))))
    return P, []


OL.cabeza_el, OL.cabeza_ella, OL.mandibula = cabeza_el, cabeza_ella, mandibula

if __name__ == "__main__":
    a = sys.argv[1:]
    OL.BRILLO = (.62, 1.0, .30) if a[1] == "el" else (1.0, .80, .28)
    OL.CUERO = {False: ((0x0c0a06, 0x3a2c1a, 0x7c6644), (0x0d120a, 0x3a4a2a, 0x93a878), (0x070604, 0x2a2218, 0x7a684c), (0x141a0c, 0x3f4a26)),      # bark and moss
                True: ((0x100a08, 0x42281e, 0x86604a), (0x0f0b0c, 0x46343a, 0xa08890), (0x070505, 0x2a201c, 0x7a6658), (0x1a0e18, 0x4e2c4a))}
    OL.main(a)
