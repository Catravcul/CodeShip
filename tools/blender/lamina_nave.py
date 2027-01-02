"""The two Wendigos of the water ship in their human form. There is no sheet of them: the design is ours, provisional
(docs/design/jefes-finales.md «En la nave de agua»).

    python3 tools/blender/lamina_nave.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/navehombre.glb      # (or navemujer)

The figures of the oasis' two (lamina_oasis.py: cloth, pierced bone, leaves on the back, broken shackles, the half disc and
the tail) in the ship's tones, with other faces and heads. He: a dolphin's skull, the
horseshoe crab's spike, kelp. She: a coelacanth's skull and two nautilus shells.
"""
import math
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import nave_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import lamina_oasis as LO  # noqa: E402
import lamina_wendigo as W  # noqa: E402
import lamina_wendigo_ella as A  # noqa: E402
import oasis_piezas as O  # noqa: E402
import personas_lamina as L  # noqa: E402

SX = O.SX
LO.ID, LO.PELO, LO.EMITE = "nave", {True: (0x0a0a10, 0x2c2a3c), False: (0x120c08, 0x3a2a1c)}, {True: 0x8a6cff, False: 0x3fe0e0}
LO.TELA = {True: 0x2a2450, False: 0x123a44}
LO.ORO = T.CABO

L.CARAS["nave-el"] = dict(L.CARAS["oasis-el"], skin=0x7a4a30, eyes=0x3f8a8c, lipColor=0x74403a, blushColor=0x8a4634)
L.RETOQUES["nave-el"] = dict(L.RETOQUES["oasis-el"], nariz=((1.594, 1), (1.602, 1.02), (1.609, 1.04), (1.616, 1.02), (1.624, .98), (1.636, .98), (1.648, 1.0), (1.660, 1)))
L.CARAS["nave-ella"] = dict(L.CARAS["oasis-ella"], skin=0xe0b494, eyes=0x6a5ac0, lipColor=0xb0585c, blushColor=0xd88274)
if "oasis-ella" in L.RETOQUES:
    L.RETOQUES["nave-ella"] = dict(L.RETOQUES["oasis-ella"])
for _i, _m in (("nave-el", False), ("nave-ella", True)):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=LO.pintar(_m))


def casco(P, B, J, r):
    """His helmet: the dolphin's skull over his brow, light in its orbits, the crab's spike rising behind it between two of its
    own, smaller, and blades of kelp that stream from under it."""
    w = P.fijo(Head=1)
    k, c = np.array((.58, .46, .58)), np.array((0, -.022, 1.752))
    G = E.eje((0, -.02, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * k) + c
    P.pon(W.llevar(O.craneo_caiman(.0095, 6200, J.diente), c, G, k), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .166, -.062, .048)), None, .026), w)
    Q = T.telson()
    for x, y, d, l in ((0, .085, (0, .55, 1), .30), (.060, .080, (.45, .60, 1), .20), (-.060, .080, (-.45, .60, 1), .20), (.100, .070, (.95, .60, .8), .14), (-.100, .070, (-.95, .60, .8), .14)):
        P.pon(W.llevar(Q, (x, y, 1.870 - abs(x) * .6), E.eje(d), l), w)
    for q in T.algas([(.45, .50, 0), (-.45, .50, 0), (1.0, .46, 0), (-1.0, .46, 0), (1.45, .40, .04), (-1.45, .40, .04)], .40):
        P.pon(W.llevar(q, (0, -.055, 1.715)), w)
    for x, y, d, l in ((.035, .060, (.15, .35, 1), .15), (-.035, .060, (-.15, .35, 1), .15), (.085, .050, (.7, .35, .9), .12), (-.085, .050, (-.7, .35, .9), .12)):
        for q in O.ramas((x, y, 1.850 - abs(x) * .6), d, l, .0060, r, J.luz, 2):
            B.pon(q, w)


def corona(P, B, J, r):
    """Her crown: the coelacanth's skull over her brow, the rays of its fin over it, and a nautilus at each temple, coiled like
    the horns of a ram, its tentacles alight."""
    w = P.fijo(Head=1)
    e, c = .54, np.array((0, -.014, 1.790))
    G = E.eje((0, .10, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * e) + c
    P.pon(W.llevar(O.craneo_jaguar(.0105, 6400, J.diente), c, G, e), w)
    concha, brazos = T.nautilo()
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .140, -.185, .118)), None, .034), w)
        g, o = E.eje((.22, .0, 1), (1, .28, 0)), (.158, .022, 1.768)
        P.pon(W.llevar(concha, o, g, .098, s), w)
        B.pon(W.llevar(brazos, o, g, .098, s), w)


LO.casco, LO.corona = casco, corona

if __name__ == "__main__":
    LO.main(sys.argv[1:])
