"""
THE WENDIGOS OF THE WATER SHIP, FREED. Provisional and ours, until Berón draws them: the oasis' two beasts (oasis_liberados.py),
on the same bones of the game's `Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_NAVE_EL` and `CUERPO_NAVE_ELLA`), in
the ship's tones and with its skulls: HE the dolphin's, maned with kelp, with the
horseshoe crab's spikes; SHE the coelacanth's, with two shells of nautilus for horns.

    python3 tools/blender/nave_liberados.py salida.glb el|ella     # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/nave_liberados.py salida.blend el|ella   # the same, standing as it walks, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/nave-liberado.glb     # (hers: nave-liberada.glb)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import nave_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import oasis_liberados as OL  # noqa: E402
import oasis_piezas as O  # noqa: E402
from lamina_wendigo import llevar, talla  # noqa: E402

W, SX = OL.W, OL.SX
OL.HOJAS, OL.LUZ, OL.PIEDRA = O.HOJA, O.AGUA, O.TURMALINA


def cabeza_el(r):
    """The dolphin's skull, the crab's spikes standing on it, and a mane of kelp."""
    P, B = [llevar(O.craneo_caiman(.0095, 9500), (0, .02, -.03), None, np.array((1.05, 1.0, 1.05)))], OL.ojos(.176, -.038, .018, .026)
    Q = T.telson()
    for x, y, d, l in ((0, .14, (0, .70, 1), .74), (.11, .15, (.45, .75, 1), .54), (-.11, .15, (-.45, .75, 1), .54), (.18, .16, (1.0, .80, .75), .40), (-.18, .16, (-1.0, .80, .75), .40)):
        P.append(llevar(Q, (x, y, .215 - abs(x) * .45), E.eje(d), l * np.array((1.25, 1.25, 1))))
    P += T.algas([(0, .66, .06), (.55, .70, 0), (-.55, .70, 0), (1.05, .62, 0), (-1.05, .62, 0), (1.55, .54, 0), (-1.55, .54, 0), (.28, .56, .14), (-.28, .56, .14)])
    for x, y, d, l in ((.07, .10, (.25, .45, 1), .44), (-.07, .10, (-.25, .45, 1), .44), (.15, .12, (.8, .5, .8), .36), (-.15, .12, (-.8, .5, .8), .36)):
        B += OL.brilla(*O.ramas((x, y, .17), d, l, .018, r, OL.LUZ, 2))
    for s in SX:
        P.append(E.cadena([(s * .20, .06, -.06), (s * .215, .07, -.20), (s * .20, .08, -.33)], .034, .0048, O.HIERRO))
    return P, B


def cabeza_ella(r):
    """The coelacanth's skull with its fin of rays, and the two shells, their tentacles alight."""
    P, B = [llevar(O.craneo_jaguar(.0095, 11000), (0, .04, -.03), None, 1.18)], OL.ojos(.166, -.180, .112, .034)
    concha, brazos = T.nautilo()
    for s in SX:
        g, o = E.eje((.30, .05, 1), (1, .30, 0)), (.345, .13, .06)
        P.append(llevar(concha, o, g, .235, s))
        B += OL.brilla(llevar(brazos, o, g, .235, s))
    P += [llevar(O.petalo([(0, 0, 0), (0, .16, l * .30), (q, .42, l * .42), (-q, .66, l * .22)], (0, -.4, 1), .11, OL.HOJAS, .0072, 5, .30), (x, .20, z), E.eje((x * 3.0, 0, 1)))
          for x, z, l, q in ((0, .13, .72, .03), (.12, .10, .64, -.04), (-.12, .10, .64, .04), (.19, .0, .52, .05), (-.19, .0, .52, -.05))]
    return P, B


def mandibula(r):
    """The lower jaw: his a long thin beak of even teeth; hers deep, with a few fangs."""
    D = O.diente()
    if OL.ELLA:
        V = [(.150, .12, .05), (.145, -.05, -.02), (.118, -.24, -.055), (.070, -.40, -.060), (0, -.47, -.045)]
        rama = E.espejo(E.barrido(V, [.024, .032, .034, .034, .030], [.085, .080, .068, .056, .044], (1, 0, 0)))
        filas = [(.050, -.430, -.02, .13), (.090, -.345, -.015, .09), (.112, -.265, -.01, .08), (.128, -.180, .0, .07)]
    else:
        V = [(.168, .15, .03), (.150, -.02, -.02), (.100, -.22, -.040), (.062, -.42, -.040), (.044, -.60, -.034), (.0, -.735, -.026)]
        rama = E.espejo(E.barrido(V, [.026, .030, .026, .022, .022, .024], [.072, .060, .036, .026, .022, .020], (1, 0, 0)))
        filas = [(x, y, z + .018, .062) for x, y, z in E.curva(V[2:], 17)[0][:-1]]
    P = [talla(E.rugosa(rama, .0035, 26, 4, (0, 1, 0)), .0075, 2400, W.CRANEO, (0, 1, 0), 18, 4, .6, .06)]
    for x, y, z, l in filas:
        for s in SX:
            P.append(llevar(D, (s * x, y, z), E.eje((-s * .10, .05, -1)), l))
    return P, []


OL.cabeza_el, OL.cabeza_ella, OL.mandibula = cabeza_el, cabeza_ella, mandibula

if __name__ == "__main__":
    a = sys.argv[1:]
    OL.BRILLO = (.25, .95, .92) if a[1] == "el" else (.58, .44, 1.0)
    OL.CUERO = {False: ((0x06090c, 0x1e333c, 0x5a7c86), (0x070c10, 0x2c4650, 0x9fbcc2), (0x050607, 0x20282c, 0x6e7c80), (0x0a1a1e, 0x1e4a52)),
                True: ((0x0a0810, 0x2c2644, 0x6e6490), (0x0c0a12, 0x3c3656, 0xa9a0c4), (0x060508, 0x24202c, 0x76707e), (0x120e24, 0x342c66))}
    OL.main(a)
