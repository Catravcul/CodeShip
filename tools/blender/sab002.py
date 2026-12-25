# SAB-002, the Centro de Formación Intelectual of the new savanna (Berón 2026-12-25: «puedes revisar si el modelo que
# tenemos requiere arreglos, puedes realizar bucles sin límite de iteraciones»). It starts from the savanna's school
# (centro_intelectual.py), which stays as it is in Lengai, and follows the full package SAB-002_Paquete_entero: the
# original concept and the dossier rule (LEEME: «00: concepto original y dossier. Prevalecen sobre todas las láminas»).
# What changes against the school is overridden here; the revision, round by round, is in
# docs/edificios-arbol/sab002-revision.md.
#
#   blender -b --factory-startup --python tools/blender/sab002.py -- vistas <out dir> [concepto,...] [grupos]
#   blender -b --factory-startup --python tools/blender/sab002.py -- exportar <dir de los glb>
#
# The package stays out of the repository: PAQUETE (or the environment variable SAB002_PAQUETE) points at it.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import centro_intelectual as ci
from centro_intelectual import *  # noqa: F401,F403  (the school's kit: Malla, polar, H, …)

PAQUETE = os.environ.get("SAB002_PAQUETE", r"C:\Users\Blein\Documents\SAB-002_Paquete_entero")
CONCEPTO = os.path.join(PAQUETE, "00_Concepto_original", "SAB-002_00_Concepto_original.png")

# The original concept's camera (1536 x 1024), solved from eight points of the image against the model (the three
# trees' feet, the peaks of the domes and tents): eye, target, lens (36 mm wide sensor). 35 px of error on average: the
# rest is where the model and the image differ.
CAM_CONCEPTO = ((-39.1, -135.2, 32.8), (-0.6, -0.4, 20.3), 58.6)


# ── Tanda 1: what tells it from the air (the telescope) and its crowns ──────────────────────────────────────────────

# The domes the crowns must clear, in plan metres: (x, y, the glass's foot, its radius, its height).
def _domos():
    c = ci.CUBIERTAS
    p = ci.PISO_M
    return [(c["observatorio"][0], c["observatorio"][1], c["observatorio"][3] + p + 3.0, 7.4, 8.0),
            (c["biologia"][0], c["biologia"][1], c["biologia"][3] + p, 7.8, 8.4),
            (c["lucernario"][0], c["lucernario"][1], c["lucernario"][3] + p + 0.1, 7.5, 4.6),
            (c["quimica"][0], c["quimica"][1], c["quimica"][3] + p, 10.8, 9.2),
            (c["fisica"][0], c["fisica"][1], c["fisica"][3] + p, 10.8, 9.0)]


# The concept's crowns stand higher, rounder and fuller than the school's flat ones (cmp-concepto: the left one's top is
# over the biology dome, the central one rises behind the observatory to the top of the picture): for each tree, how
# much higher (m), how much wider, and how round (the school: 0.42).
COPAS = {"centro": (9.0, 1.12, 0.62), "izquierdo": (7.0, 1.12, 0.6), "derecho": (4.0, 1.08, 0.6)}


def _libre(c, R, plano, holgura=1.5):
    """Raises a crown (its middle c, radius R before arbol_vivo's 1.28, its flatness) until it clears every dome."""
    import math as _m
    Rr = R * 1.28
    muestras = [(_m.cos(a) * _m.sin(t), _m.sin(a) * _m.sin(t), -_m.cos(t)) for a in [k * _m.tau / 16 for k in range(16)] for t in (0.0, 0.4, 0.8, 1.2, 1.57)]
    c = list(c)
    for _ in range(80):
        choca = False
        for x, y, z0, Rd, h in _domos():
            for u, v, w in muestras:
                px, py, pz = c[0] + Rr * u, c[1] + Rr * v, c[2] + Rr * plano * w
                d = _m.hypot(px - x, py - y)
                if pz >= z0 - holgura and (d / (Rd + holgura)) ** 2 + ((pz - z0) / (h + holgura)) ** 2 <= 1:
                    choca = True
                    break
            if choca:
                break
        if not choca:
            break
        c[2] += 0.5
    return tuple(c)


_arbol_vivo = ci.arbol_vivo


def arbol_vivo(m, cual, copas, *a, **k):
    dz, kr, plano = COPAS[cual]
    nuevas = []
    for c, R, p in copas:
        if p < 0.45 and R > 5:  # the crown proper, not the low tufts
            c, R, p = _libre((c[0], c[1], c[2] + dz), R * kr, plano), R * kr, plano
        nuevas.append((c, R, p))
    return _arbol_vivo(m, cual, nuevas, *a, **k)


ci.arbol_vivo = arbol_vivo


def telescopio(m, p, a, elev=RAD(30), e=2.2):
    """The concept's great telescope, the building's sign from the air (dossier: «telescopio superior … identificable
    en RTS»): a brass tube in gold rings that leans out through the dome's slot, far longer than the school's silver one."""
    LATON = (0.86, 0.66, 0.3)
    with m.con(giro(a, p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(1.4, 0), (1.4, 0.14), (1.28, 0.2), (1.28, 0.3), (1.0, 0.34), (0.86, 0.42), (0.62, 1.1), (0.5, 1.5), (0.64, 1.58), (0.64, 1.74)], 28, METAL, ORO)
        for q in (-1, 1):
            viga(m, (0, q * 0.5, 1.7), (0, q * 0.58, 2.5), 0.42, 0.12, mat=METAL, col=BRONCE, testa=False)
            salas.rueda(m, (0, q * 0.72, 2.4), (0, 1, 0), 0.62, 22, 0.08)
        d = Vector((math.cos(elev), 0, math.sin(elev)))
        c = Vector((0, 0, 2.4))
        torno(m, c, [(0.22, -2.0), (0.3, -1.4), (0.36, -0.2), (0.46, 1.6), (0.54, 3.4), (0.58, 4.6), (0.6, 5.0)], 24, METAL, LATON, eje=d)
        for x0, x1, r in ((-2.3, -2.0, 0.32), (-1.5, -1.25, 0.4), (-0.25, 0.25, 0.5), (1.5, 1.72, 0.56), (3.0, 3.2, 0.64), (4.4, 5.1, 0.7)):
            torno(m, c, [(r * 0.9, x0), (r, x0 + 0.03), (r, x1 - 0.03), (r * 0.9, x1)], 24, METAL, ORO, eje=d)
        torno(m, c + d * 5.06, [(0.62, 0), (0.58, 0.05), (0.34, 0.09), (0.01, 0.11)], 20, VIDRIO, (0.7, 0.9, 1), eje=d)
        torno(m, c + d * 5.04, [(0.01, 0), (0.64, 0), (0.64, 0.02)], 20, METAL, (0.16, 0.24, 0.36), eje=d)
        n = Vector((-d.z, 0, d.x))
        torno(m, c + n * 0.75 - d * 1.2, [(0.08, 0), (0.08, 1.5), (0.12, 1.52), (0.12, 1.9)], 12, METAL, ORO, eje=d)


ci.telescopio = lambda m, p, a, elev=None, e=None: telescopio(m, polar(1.6, a), a)


# ── Tanda 2: the way up from the ground, round the back of the central tree ─────────────────────────────────────────

# The concept shows neither the school's gate on the ground (sheet 07) nor the great ramp that winds round the front of the
# central tree: from the front one sees the reception's open deck. The ramp from the ground goes round the back instead
# (from the west, 170°, clockwise by the north to the east, 4°, where it meets the reception as before: 166° at 17,2 m,
# 50 m for its 6,4 m, a slope of 13 %), and the gate goes. ENTRADA_ESCUELA = True brings back the school's way in.
ENTRADA_ESCUELA = False
PIE_RAMPA = 170.0  # the plan angle of the ramp's foot (degrees), where the roots leave it room
if not ENTRADA_ESCUELA:
    ci.SENDAS["entrada"] = ([Vector((0, 0, 0)) + polar(21.5, RAD(PIE_RAMPA)), Vector((0, 0, 0)) + polar(19.5, RAD(PIE_RAMPA))]
                            + ci.helice(17.2, 17.2, PIE_RAMPA, 4, 0, H(18)) + [Vector((15.6, 0, H(18))), Vector((13.0, 0, H(18)))], 3.2, False)


def g_centro(m):
    """The central tree with the ramps that wind up it (the school's g_centro, its way in round the back)."""
    if ENTRADA_ESCUELA:
        return _g_centro(m)
    z5, z6 = H(50), H(56)
    arbol_vivo(m, "centro", copas=[((-13, 13, H(61)), 9.5, 0.42), ((-21, 8.5, H(59)), 8.5, 0.42), ((-15, 2.5, H(63)), 7.0, 0.4), ((-5, 18, H(62)), 7.0, 0.42)],
               brazos=[(H(46), (9.5, 8, z6 - 0.8), 1.0), (H(47), (-5, 9.5, z6 - 0.8), 1.0), (H(47), (4.5, -1.5, z6 - 0.8), 0.9), (H(47), (3, 14, z6 - 0.8), 0.9), (H(42), (-11.5, 8, z5 - 0.6), 0.8), (H(36), (11, 3, H(44) - 0.7), 0.9), (H(36), (9, 8, H(44) - 0.7), 0.7),
                       (H(37), (16.6, 4.9, H(44) - 4.4), 0.9), (H(42), (-8.7, 5.4, H(50) - 3.8), 0.6), (H(40), (-6.3, -4.0, H(45) - 3.0), 0.5), (H(45), (5.3, -5.1, H(50) - 3.0), 0.5), (H(24), (8.3, -8.3, H(31) - 3.4), 0.6)],
               libre=(PIE_RAMPA - 20, PIE_RAMPA + 20), raiz=0.6)
    for s, v in (("entrada", 0.3), ("espiral", 0.5), ("subida", 0.5), ("ronda", 0.7), ("paseo", 1.2), ("a-estudio", 0.7), ("galeria", 0.6)):
        senda(m, s, v, desde_tronco=s not in ("galeria",))


_g_centro = ci.g_centro
ci.g_centro = g_centro
ci.GRUPOS["centro"] = (g_centro, ci.GRUPOS["centro"][1])


def vista_concepto(ruta):
    ojo, c, lente = CAM_CONCEPTO
    foto(ruta, None, c, 15.36, 10.24, 1024, ojo, lente)


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    escena()
    if modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 else ci.GRUPOS):
            m = ci.levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto()
        for v in (resto[1].split(",") if len(resto) > 1 else ("concepto",)):
            ruta = os.path.join(salida, v + ".png")
            if v == "concepto":
                vista_concepto(ruta)
                comparar(os.path.join(salida, "cmp-concepto.jpg"), CONCEPTO, [((0, 0, 1536, 1024), ruta)], 620)
            print("VISTA", v, flush=True)
