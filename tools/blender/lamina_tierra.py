"""The two Wendigos of the Earth sanctuary in their human form. There is no sheet of them: the design is ours, provisional
(docs/design/jefes-finales.md «En el santuario de la Tierra»).

    python3 tools/blender/lamina_tierra.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/tierrahombre.glb      # (or tierramujer)

The figures of the oasis' two (lamina_oasis.py: cloth, pierced bone, leaves on the back, broken shackles, the half disc and
the tail) in the Earth's tones, with other faces and heads. He: a tyrannosaur's skull, fern fronds, amber. She: the frill and
the three horns of a triceratops, magnolias, ammolite.
"""
import math
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import tierra_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import lamina_oasis as LO  # noqa: E402
import lamina_wendigo as W  # noqa: E402
import lamina_wendigo_ella as A  # noqa: E402
import oasis_piezas as O  # noqa: E402
import personas_lamina as L  # noqa: E402

SX = O.SX
LO.ID, LO.PELO, LO.EMITE = "tierra", {True: (0x1a0d08, 0x7a2c12), False: (0x0c0a08, 0x33271b)}, {True: 0xffc23a, False: 0x62d040}
LO.TELA = {True: 0x3b2440, False: 0x2c3a1e}
LO.ORO = T.FIBRA

L.CARAS["tierra-el"] = dict(L.CARAS["oasis-el"], skin=0xa06e4a, eyes=0x8a6a2c, lipColor=0x8c5040, blushColor=0xa8553a)
L.RETOQUES["tierra-el"] = dict(L.RETOQUES["oasis-el"], nariz=((1.594, 1), (1.602, 1.06), (1.609, 1.10), (1.616, 1.04), (1.624, 1.0), (1.636, 1.0), (1.648, 1.0), (1.660, 1)))
L.CARAS["tierra-ella"] = dict(L.CARAS["oasis-ella"], skin=0xc8946c, eyes=0x4f7a3c, lipColor=0xb05a52, blushColor=0xcc6a4e)
if "oasis-ella" in L.RETOQUES:
    L.RETOQUES["tierra-ella"] = dict(L.RETOQUES["oasis-ella"])
for _i, _m in (("tierra-el", False), ("tierra-ella", True)):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=LO.pintar(_m))


def casco(P, B, J, r):
    """His helmet: the tyrannosaur's skull over his brow, light in its eyes, and a crest of fronds that falls behind it."""
    w = P.fijo(Head=1)
    k, c = np.array((.56, .46, .58)), np.array((0, -.022, 1.752))
    G = E.eje((0, -.02, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * k) + c
    P.pon(W.llevar(O.craneo_caiman(.0095, 6200, J.diente), c, G, k), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .135, -.075, .150)), None, .030), w)
    for a, l, y in ((0, .34, .02), (.42, .31, .03), (-.42, .31, .03), (.86, .28, .04), (-.86, .28, .04), (1.32, .25, .05), (-1.32, .25, .05), (.20, .26, .08), (-.20, .26, .08), (.66, .24, .08), (-.66, .24, .08)):
        d = np.array((math.sin(a), .0, math.cos(a)))
        o = np.array((0, .060 + y, 1.800)) + d * (.085, 0, .055)
        P.pon(T.fronda([o, o + d * l * .36 + (0, .060, .010), o + d * l * .62 + (0, .150, .0), o + d * l * .66 + (0, .235, -.085)], d * .8 + (0, -.4, .3), .062, T.FRONDA, 11, .0026), w)
    for a, l in ((.1, .13), (-.1, .13), (.5, .12), (-.5, .12), (.95, .10), (-.95, .10)):      # young fronds, still curled: they glow
        d = np.array((math.sin(a), .15, math.cos(a)))
        o = np.array((0, .050, 1.820)) + d * (.085, 0, .045)
        t = np.linspace(0, 1, 16)
        q = np.array((0, 1.0, 0))
        C = [o + d * l * min(u * 1.5, 1) for u in t[:10]] + [o + d * l + (d * math.sin(v) + q * (1 - math.cos(v))) * .020 * (1 - v / 9) for v in np.linspace(.4, 6.2, 12)]
        B.pon(O.hilo(C, .0048, .0024, J.luz, 5), w)


def corona(P, B, J, r):
    """Her crown: the triceratops' skull over her brow, its frill behind her head; magnolias at her temples, and pollen that hangs from them."""
    w = P.fijo(Head=1)
    e, c = .50, np.array((0, -.012, 1.800))
    G = E.eje((0, .10, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * e) + c
    P.pon(W.llevar(O.craneo_jaguar(.0105, 6400, J.diente), c, G, e), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .118, -.095, .090)), None, .034), w)
        for x, y, z, n, l in ((.140, -.070, 1.728, (.8, -.75, .1), .094), (.168, .030, 1.752, (1, -.45, .2), .078), (.150, .070, 1.690, (1, -.1, -.1), .066)):
            o = np.array((s * x, y, z))
            for q, D in zip(J.loto, (P, B)):
                D.pon(W.llevar(q, o, A.hacia((0, 0, -1), np.array(n) * (s, 1, 1)), l), w)
        o = np.array((s * .142, -.064, 1.708))
        P.pon(E.cadena([o, o + (s * .006, .002, -.055)], .0125, .0017, T.FIBRA), w)
        LO.colgar(P, B, J, o + (s * .006, .002, -.050), .024, w, .055)
    for a in np.linspace(-1.15, 1.15, 7):                              # the light in the furrows of the frill
        q = [en((.43 * m * math.sin(a), .235 + .060 * m * math.cos(a) - .045, .115 + .40 * m * math.cos(a))) for m in (.50, .62, .74, .86)]
        B.pon(O.hilo(q, .0026, .0012, J.luz), w)


LO.casco, LO.corona = casco, corona

if __name__ == "__main__":
    LO.main(sys.argv[1:])
