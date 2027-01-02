"""The figure of each person, measured on their bare body, for the game to fit a uniform to it.

A uniform is made once on a mannequin (uniformes.py `MANIQUI`) and worn by anyone. For it to keep to the body of whoever
wears it instead of bringing the mannequin's, the game needs to know both builds, height by height. This tool measures
them all the same way, so nobody needs a rule of their own.

    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/figura.py -- \
        public/modelos/uniformes/figuras.json            # pip install scipy scikit-image (the sheets' people need them)

It always measures everyone: the file is written whole. Run it again whenever a body changes: a `talle`, a sculpt, a
new person (src/adapters/three/persona-modelo.test.ts fails if someone the game has a model of has no figure).

Each row is a height of the base body (`y`, every 2 cm) and says, for that person, where that height is (`y1`), the
trunk's half width and its depth in front of and behind the axis (`w`, `f`, `b`), one leg's middle, half width and
depths (`px`, `pw`, `pf`, `pb`), and one arm's middle and half size across and in depth (`ax`, `aw`, `az`, `ad`);
`brazo` says between which heights the arm was measured (outside them the rows only repeat the nearest one).
Below the crotch (`entrepierna`) the legs count; above it, the trunk. Metres, in the game's space (z forwards).
"""
import json
import os
import sys

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ["PERSONA_SIN_MAIN"] = os.environ["UNIFORMES_SIN_MAIN"] = "1"
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
_argv, sys.argv = sys.argv, ["x"]
sys.path.insert(0, HERE)
import uniformes  # noqa: E402  (the mannequins and the clothes a uniform leaves out are its own; it brings persona_realista)

sys.argv = _argv
pr, MANIQUI, ROPA = uniformes.pr, uniformes.MANIQUI, uniformes.ROPA

ALTURAS = np.round(np.arange(0.02, 1.5001, 0.02), 2)
CAMPOS = ("y1", "w", "f", "b", "px", "pw", "pf", "pb", "ax", "aw", "az", "ad")
CENTROS = ("px", "ax", "az")                          # (places, not sizes: they may be zero or negative)


def fichas():
    """Each person the game has a model of (persona-modelo.ts `PERSONAS_MODELADAS`) and the card their body is sculpted from."""
    import lamina_sabana_libre as SL                     # (it brings the sheets' people: personas_lamina and the Sabana's)
    import lamina_nubes  # noqa: F401
    import lamina_mar  # noqa: F401
    import lamina_tierra  # noqa: F401  (first: it dresses the oasis' pieces; the faces, which is all that is measured here, stay)
    import lamina_nave  # noqa: F401
    import lamina_isla  # noqa: F401
    import lamina_oasis  # noqa: F401
    import lamina_wendigo_ella  # noqa: F401
    L = SL.L
    out = dict(pr.PERSONAS)
    out.update({k: v for k, v in L.CARAS.items() if k in out})          # (Josedrilo and Lale: their sheets' cards)
    out.update(wendigo=L.CARAS["wendigo"], wendigomujer=L.CARAS["wendigo-ella"],
               sabanamujer=L.CARAS["sabana-ella"], sabanahombre=L.CARAS["sabana-el"], nubeshombre=L.CARAS["nubes-el"], nubesmujer=L.CARAS["nubes-ella"], marhombre=L.CARAS["mar-el"], marmujer=L.CARAS["mar-ella"],
               oasishombre=L.CARAS["oasis-el"], oasismujer=L.CARAS["oasis-ella"],
               tierrahombre=L.CARAS["tierra-el"], tierramujer=L.CARAS["tierra-ella"],
               navehombre=L.CARAS["nave-el"], navemujer=L.CARAS["nave-ella"], islahombre=L.CARAS["isla-el"], islamujer=L.CARAS["isla-ella"])
    return out


def cuerpo(P, maniqui):
    """Their bare body in its final build: (points, weights by joint)."""
    P = dict(P)
    if maniqui:                                          # (as uniformes.py makes it: without their own clothes or build)
        for k in ROPA + ("talle",):
            P.pop(k, None)
    body, eyes, nmap = pr.body_mesh(P["base"])
    P["_nmap"] = nmap
    body, eyes = pr.fit_to_skeleton(body, eyes, P["base"], P)
    pr.sculpt(body, eyes, P)
    pr.talle([body], P)
    mw = np.array(body.matrix_world)
    c = np.array([tuple(v.co) for v in body.data.vertices]) @ mw[:3, :3].T + mw[:3, 3]
    return c, pr.vgroup_weights(body), P


def suave(v):
    v = np.array(v, float)
    v[1:-1] = (v[:-2] + 2 * v[1:-1] + v[2:]) / 4
    return v


def medir(ficha, maniqui=False):
    c, W, P = cuerpo(ficha, maniqui)
    x, y, z = c.T
    brazo = sum(W[j] for j in pr.JOINTS if j.startswith(("Shoulder", "Forearm", "Hand")))
    pierna = sum(W[j] for j in pr.JOINTS if j.startswith(("Thigh", "Shin", "Foot")))
    cuerpo_ = (brazo < 0.3) & (W["Head"] < 0.5)
    alto = np.array(P.get("talle", {}).get("alto", [(0, 0), (2, 2)]), float)
    y1 = np.interp(ALTURAS, *alto.T)
    # the crotch: the lowest height at which a leg reaches the middle (what hangs between them is not a leg)
    entre = float(ALTURAS[-1])
    for h, h1 in zip(ALTURAS, y1):
        pi = cuerpo_ & (np.abs(z - h1) < 0.012) & (x > 0) & (pierna > 0.5)
        if h > 0.5 and pi.any() and x[pi].min() < 0.012:
            entre = float(h)
            break
    filas = {k: [] for k in CAMPOS}
    for h, h1 in zip(ALTURAS, y1):
        capa = cuerpo_ & (np.abs(z - h1) < 0.012)
        tr = capa if capa.any() else None
        pi = capa & (x > 0) & (pierna > 0.5)
        filas["y1"].append(h1)
        filas["w"].append(np.abs(x[tr]).max() if tr is not None else np.nan)
        filas["f"].append(-y[tr].min() if tr is not None else np.nan)
        filas["b"].append(y[tr].max() if tr is not None else np.nan)
        ok = pi.any() and h < entre + 0.05
        filas["px"].append((x[pi].min() + x[pi].max()) / 2 if ok else np.nan)
        filas["pw"].append((x[pi].max() - x[pi].min()) / 2 if ok else np.nan)
        filas["pf"].append(-y[pi].min() if ok else np.nan)
        filas["pb"].append(y[pi].max() if ok else np.nan)
        br = (np.abs(z - h) < 0.012) & (x > 0) & (brazo > 0.5)          # (the arms keep their heights)
        ok = br.sum() >= 12                                             # (a sliver of the shoulder's top is not a measure)
        filas["ax"].append((x[br].min() + x[br].max()) / 2 if ok else np.nan)
        filas["aw"].append((x[br].max() - x[br].min()) / 2 if ok else np.nan)
        filas["az"].append(-(y[br].min() + y[br].max()) / 2 if ok else np.nan)
        filas["ad"].append((y[br].max() - y[br].min()) / 2 if ok else np.nan)
    medido = np.flatnonzero(~np.isnan(np.array(filas["aw"], float)))    # (its ends, where the arm thins out, are left out)
    out = {"y": ALTURAS.tolist(), "entrepierna": round(entre, 3), "brazo": [float(ALTURAS[medido[0] + 1]), float(ALTURAS[medido[-1] - 1])]}
    for k in CAMPOS:
        v = np.array(filas[k], float)
        hay = ~np.isnan(v)
        v = np.interp(ALTURAS, ALTURAS[hay], v[hay])     # (a height without points, or a leg above the crotch: its neighbour's)
        out[k] = np.round(v if k == "y1" else suave(v) if k in CENTROS else np.maximum(suave(v), 0.01), 3).tolist()
    return out


def main():
    salida = ARGS[0]
    F = fichas()
    quienes = [("maniquies", base, pr.PERSONAS[pid], True) for base, pid in sorted(MANIQUI.items())]
    quienes += [("personas", pid, F[pid], False) for pid in sorted(F)]
    blend = bpy.data.filepath
    figuras = {"maniquies": {}, "personas": {}}
    for n, (grupo, pid, ficha, maniqui) in enumerate(quienes):
        if n:
            bpy.ops.wm.open_mainfile(filepath=blend)
        figuras[grupo][pid] = medir(ficha, maniqui)
        print("FIGURA", grupo, pid, "entrepierna", figuras[grupo][pid]["entrepierna"], flush=True)
    with open(salida, "w", encoding="utf8") as fh:                      # one person a line: a change shows who changed
        fh.write('{\n' + ',\n'.join(
            f'"{g}": {{\n' + ',\n'.join(f'"{p}": ' + json.dumps(f, separators=(",", ":")) for p, f in figuras[g].items()) + '\n}'
            for g in figuras) + '\n}\n')
    print("FIGURAS", salida, len(figuras["personas"]))


main()
