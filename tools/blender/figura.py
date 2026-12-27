"""The figure of a person, measured on their bare body, for the game to take a uniform in to it.

A uniform is made once on a mannequin (uniformes.py `MANIQUI`) and worn by anyone. A person drawn on a design sheet has
a build of their own (`talle`): for the uniform to show that same build, the game needs to know it, height by height,
and the mannequin's too. This tool measures both the same way, so no person needs a rule of their own.

    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/figura.py -- \
        src/adapters/three/figuras.ts [id,id…]

Without ids: the mannequins and everyone with a `talle`. Run it again whenever a `talle` or a body's sculpt changes
(src/adapters/three/persona-modelo.test.ts fails if someone with a `talle` has no figure).

Each row is a height of the base body (`y`, every 2 cm) and says, for that person, where that height is (`y1`), the
trunk's half width and its depth in front of and behind the axis (`w`, `f`, `b`), and one leg's middle, half width and
depths (`px`, `pw`, `pf`, `pb`). Below the crotch (`entrepierna`) the legs count; above it, the trunk.
"""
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
CAMPOS = ("y1", "w", "f", "b", "px", "pw", "pf", "pb")


def cuerpo(pid, maniqui):
    """Their bare body in its final build: (points, weights by joint)."""
    P = dict(pr.PERSONAS[pid])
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


def medir(pid, maniqui=False):
    c, W, P = cuerpo(pid, maniqui)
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
    out = {"y": ALTURAS.tolist(), "entrepierna": round(entre, 3)}
    for k in CAMPOS:
        v = np.array(filas[k], float)
        hay = ~np.isnan(v)
        v = np.interp(ALTURAS, ALTURAS[hay], v[hay])     # (a height without points, or a leg above the crotch: its neighbour's)
        out[k] = np.round(v if k == "y1" else np.maximum(suave(v), 0.01 if k != "px" else 0), 4).tolist()
    return out


def main():
    salida = ARGS[0]
    ids = [s for s in ARGS[1].split(",") if s] if len(ARGS) > 1 else None
    maniquies = sorted(set(MANIQUI.values()))
    quienes = ids or maniquies + sorted(p for p, P in pr.PERSONAS.items() if P.get("talle"))
    blend = bpy.data.filepath
    figuras = {}
    for n, pid in enumerate(quienes):
        if n:
            bpy.ops.wm.open_mainfile(filepath=blend)
        figuras[pid] = medir(pid, pid in maniquies)
        print("FIGURA", pid, "entrepierna", figuras[pid]["entrepierna"])
    lineas = ["// Made by tools/blender/figura.py: do not edit by hand, run it again (see its header).",
              "import type { Figura } from \"./figura\";", "",
              "/** The build of the mannequins the uniforms are made on and of everyone with a build of their own, height by height. */",
              "export const FIGURAS: Readonly<Record<string, Figura>> = {"]
    for pid, f in figuras.items():
        lineas.append(f"  {pid}: {{")
        lineas.append(f"    entrepierna: {f['entrepierna']},")
        for k in ("y",) + CAMPOS:
            lineas.append(f"    {k}: [{', '.join(f'{v:g}' for v in f[k])}],")
        lineas.append("  },")
    lineas += ["};", ""]
    with open(salida, "w", encoding="utf8") as fh:
        fh.write("\n".join(lineas))
    print("FIGURAS", salida, len(figuras))


main()
