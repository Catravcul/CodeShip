"""
THE WENDIGOS OF THE ISLAND, FREED. Provisional and ours, until Berón draws them: the oasis' two beasts (oasis_liberados.py),
on the same bones of the game's `Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_ISLA_EL` and `CUERPO_ISLA_ELLA`), in
the island's tones and with its skulls: HE the giant tortoise's, under a hood of
the plates of its shell; SHE the marine iguana's, with its crest of spines.

    python3 tools/blender/isla_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/isla_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/isla-liberado.glb     # (hers: isla-liberada.glb)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import isla_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import oasis_liberados as OL  # noqa: E402
import oasis_piezas as O  # noqa: E402
from lamina_wendigo import llevar, talla  # noqa: E402

W, SX = OL.W, OL.SX
OL.HOJAS, OL.LUZ, OL.PIEDRA = O.HOJA, O.AGUA, O.TURMALINA


def cabeza_el(r):
    """The tortoise's skull under its hood of plates, and the flowers that glow between them."""
    P, B = [llevar(O.craneo_caiman(.0095, 9500), (0, .02, -.03), None, np.array((1.22, 1.20, 1.18)))], OL.ojos(.158, -.150, .094, .042)
    P += T.capucha((0, .20, -.06), (.46, .34, .50), .150)
    for a, l in ((0, .30), (.42, .28), (-.42, .28), (.85, .26), (-.85, .26), (1.3, .22), (-1.3, .22)):
        d = np.array((math.sin(a), -.12, math.cos(a)))
        o = np.array((0, .16, .05)) + d * (.24, 0, .23)
        for t in np.linspace(0, O.tau, 9)[:-1]:
            v = np.array((math.cos(t), math.sin(t) * .6, 0))
            B += OL.brilla(O.lengua([o, o + d * l * .25 + v * l * .16, o + d * l * .52 + v * l * .34], v + d, .032, OL.LUZ, 5))
    for s in SX:
        P.append(E.cadena([(s * .22, .06, -.06), (s * .235, .07, -.20), (s * .22, .08, -.33)], .034, .0048, O.HIERRO))
    return P, B


def cabeza_ella(r):
    """The marine iguana's skull, its crest from the brow to the nape, two lower ones beside it, and fire between them."""
    P, B = [llevar(O.craneo_jaguar(.0095, 11000), (0, .04, -.03), None, 1.22)], OL.ojos(.165, -.095, .108, .036)
    P += T.cresta([(0, -.16, .250), (0, .04, .285), (0, .22, .245), (0, .34, .120), (0, .40, -.06)], (.20, .46, .60, .56, .44, .26), 17)
    for s in SX:
        P += T.cresta([(s * .135, .02, .235), (s * .175, .20, .190), (s * .185, .31, .06), (s * .180, .36, -.08)], (.16, .32, .34, .20), 9)
    for a, l in ((.25, .42), (-.25, .42), (.65, .38), (-.65, .38), (1.1, .34), (-1.1, .34), (1.5, .28), (-1.5, .28)):
        d = np.array((math.sin(a), .35, math.cos(a)))
        o = np.array((0, .14, .06)) + d * (.17, 0, .14)
        q = np.array((math.cos(a), 0, -math.sin(a))) * r.uniform(-.05, .05)
        B += OL.brilla(O.lengua([o, o + d * l * .4 + q, o + d * l * .75 - q, o + d * l + q], (0, -1, 0), .036, OL.LUZ))
    return P, B


def mandibula(r):
    """The lower jaw: his a beak with no teeth, hooked up at its tip; hers short and blunt, with a close row of them."""
    D = O.diente()
    if OL.ELLA:
        V = [(.165, .12, .05), (.158, -.05, -.01), (.130, -.23, -.045), (.085, -.36, -.055), (0, -.415, -.050)]
        rama = E.espejo(E.barrido(V, [.024, .032, .034, .036, .034], [.080, .060, .050, .050, .046], (1, 0, 0)))
        filas = [(x, y, z + .035, .075) for x, y, z in E.curva(V[1:], 12)[0][:-1]]
    else:
        V = [(.175, .14, .06), (.168, -.04, -.01), (.138, -.24, -.045), (.085, -.39, -.060), (0, -.450, -.050)]
        rama = E.une(.02, E.espejo(E.barrido(V, [.028, .034, .034, .034, .030], [.085, .068, .056, .052, .046], (1, 0, 0))), E.barrido([(0, -.41, -.055), (0, -.465, -.030), (0, -.480, .020)], [.060, .040, .006], [.040, .030, .006], (0, -1, 0)))
        filas = []
    P = [talla(E.rugosa(rama, .0035, 26, 4, (0, 1, 0)), .0075, 2400, W.CRANEO, (0, 1, 0), 18, 4, .6, .06)]
    for x, y, z, l in filas:
        for s in SX:
            P.append(llevar(D, (s * x, y, z), E.eje((-s * .10, .05, -1)), l))
    return P, []


OL.cabeza_el, OL.cabeza_ella, OL.mandibula = cabeza_el, cabeza_ella, mandibula

if __name__ == "__main__":
    a = sys.argv[1:]
    OL.BRILLO = (1.0, .80, .22) if a[1] == "el" else (1.0, .40, .14)
    OL.CUERO = {False: ((0x0c0a06, 0x383022, 0x7c6e50), (0x12100a, 0x4c4630, 0xa89c74), (0x070605, 0x2a2620, 0x7a7058), (0x14160a, 0x46481f)),
                True: ((0x070606, 0x26201f, 0x6a4a40), (0x0a0c0b, 0x2e3a36, 0x8ca59c), (0x050505, 0x1e1c1c, 0x6e6864), (0x180809, 0x4a161a))}
    OL.main(a)
