"""The two Wendigos of the island in their human form. There is no sheet of them: the design is ours, provisional
(docs/design/jefes-finales.md «En la isla»).

    python3 tools/blender/lamina_isla.py <human_base_meshes_bundle.blend> salida.glb el|ella     # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/islahombre.glb      # (or islamujer)

The figures of the oasis' two (lamina_oasis.py: cloth, pierced bone, leaves on the back, broken shackles, the half disc and
the tail) in the island's tones, with other faces and heads. He: a giant tortoise's skull and a
hood of the plates of its shell, prickly pear. She: a marine iguana's skull and its crest of spines.
"""
import math
import sys
import types

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import isla_piezas as T

T.viste()                                                               # (before the oasis takes its tones)
import esculpir as E  # noqa: E402
import lamina_oasis as LO  # noqa: E402
import lamina_wendigo as W  # noqa: E402
import lamina_wendigo_ella as A  # noqa: E402
import oasis_piezas as O  # noqa: E402
import personas_lamina as L  # noqa: E402

SX = O.SX
LO.ID, LO.PELO, LO.EMITE = "isla", {True: (0x140a06, 0x4a2c18), False: (0x0c0a0a, 0x2a2422)}, {True: 0xff6a2a, False: 0xffc832}
LO.TELA = {True: 0x3a1418, False: 0x3a3a1c}
LO.ORO = T.FIBRA

L.CARAS["isla-el"] = dict(L.CARAS["oasis-el"], skin=0xb98560, eyes=0x6a4a24, lipColor=0x9a5a48, blushColor=0xb8684a)
L.RETOQUES["isla-el"] = dict(L.RETOQUES["oasis-el"])
L.CARAS["isla-ella"] = dict(L.CARAS["oasis-ella"], skin=0x8a5638, eyes=0x3a8a78, lipColor=0x8a4038, blushColor=0xa04e38)
if "oasis-ella" in L.RETOQUES:
    L.RETOQUES["isla-ella"] = dict(L.RETOQUES["oasis-ella"])
for _i, _m in (("isla-el", False), ("isla-ella", True)):
    sys.modules["lamina_" + _i] = types.SimpleNamespace(pintar=LO.pintar(_m))


def casco(P, B, J, r):
    """His helmet: the tortoise's skull over his brow, light in its great eyes, and behind his head the hood of plates, with
    the flowers of the prickly pear at its foot."""
    w = P.fijo(Head=1)
    k, c = np.array((.60, .56, .58)), np.array((0, -.014, 1.762))
    G = E.eje((0, .04, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * k) + c
    P.pon(W.llevar(O.craneo_caiman(.0095, 6200, J.diente), c, G, k), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .128, -.140, .102)), None, .036), w)
    for q in T.capucha((0, .060, 1.700), (.205, .150, .225), .058):
        P.pon(q, w)
    for a, l in ((.0, .10), (.45, .095), (-.45, .095), (.9, .085), (-.9, .085)):      # the flowers that glow between the skull and the hood
        d = np.array((math.sin(a), .10, math.cos(a)))
        o = np.array((0, .060, 1.800)) + d * (.105, 0, .085)
        for t in np.linspace(0, O.tau, 8)[:-1]:
            v = np.array((math.cos(t), math.sin(t) * .6, 0))
            B.pon(O.lengua([o, o + d * l * .25 + v * l * .16, o + d * l * .52 + v * l * .34], v + d, .011, J.luz, 5), w)


def corona(P, B, J, r):
    """Her crown: the marine iguana's skull over her brow, embers in its eyes, and the crest of spines from there to her nape."""
    w = P.fijo(Head=1)
    e, c = .56, np.array((0, -.014, 1.785))
    G = E.eje((0, .08, 1), (1, 0, 0))
    en = lambda p: G @ (np.asarray(p, float) * e) + c
    P.pon(W.llevar(O.craneo_jaguar(.0105, 6400, J.diente), c, G, e), w)
    for s in SX:
        B.pon(W.llevar(J.ojo, en((s * .134, -.118, .112)), None, .034), w)
        for q in T.cresta([(s * .070, .020, 1.900), (s * .088, .085, 1.860), (s * .092, .115, 1.790)], (.07, .11, .07), 6):
            P.pon(q, w)
    for q in T.cresta([(0, -.070, 1.905), (0, .010, 1.925), (0, .080, 1.890), (0, .118, 1.820), (0, .125, 1.730)], (.07, .17, .22, .20, .15, .09), 15):
        P.pon(q, w)
    for a, l in ((.34, .15), (-.34, .15), (.75, .13), (-.75, .13), (1.15, .11), (-1.15, .11)):      # what the volcano leaves between them
        d = np.array((math.sin(a), .25, math.cos(a)))
        o = np.array((0, .050, 1.820)) + d * (.085, 0, .060)
        q = np.array((math.cos(a), 0, -math.sin(a))) * r.uniform(-.015, .015)
        B.pon(O.lengua([o, o + d * l * .4 + q, o + d * l * .75 - q, o + d * l + q], (0, -1, 0), .012, J.luz), w)


LO.casco, LO.corona = casco, corona

if __name__ == "__main__":
    LO.main(sys.argv[1:])
