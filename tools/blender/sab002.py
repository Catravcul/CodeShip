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
import re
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


def telescopio(m, p, a, elev=RAD(30), e=1.6, k=1.45):
    """The concept's great telescope, the building's sign from the air (dossier: «telescopio superior … identificable
    en RTS»): a brass tube in gold rings that leans out through the dome's slot, far longer than the school's silver one.
    Its mount is the school's (e), where the school's stands; the tube, k times longer and wider."""
    LATON = (0.86, 0.66, 0.3)
    with m.con(giro(a, p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(1.4, 0), (1.4, 0.14), (1.28, 0.2), (1.28, 0.3), (1.0, 0.34), (0.86, 0.42), (0.62, 1.1), (0.5, 1.5), (0.64, 1.58), (0.64, 1.74)], 28, METAL, ORO)
        for q in (-1, 1):
            viga(m, (0, q * 0.5, 1.7), (0, q * 0.58, 2.5), 0.42, 0.12, mat=METAL, col=BRONCE, testa=False)
            salas.rueda(m, (0, q * 0.72, 2.4), (0, 1, 0), 0.62, 22, 0.08)
        d = Vector((math.cos(elev), 0, math.sin(elev)))
        c = Vector((0, 0, 2.4))
        T = lambda pts: [(r * k, x * k) for r, x in pts]
        torno(m, c, T([(0.22, -1.2), (0.3, -0.9), (0.36, -0.2), (0.46, 1.6), (0.54, 3.4), (0.58, 4.6), (0.6, 5.0)]), 24, METAL, LATON, eje=d)
        for x0, x1, r in ((-1.45, -1.2, 0.32), (-0.9, -0.7, 0.4), (-0.25, 0.25, 0.5), (1.5, 1.72, 0.56), (3.0, 3.2, 0.64), (4.4, 5.1, 0.7)):
            torno(m, c, T([(r * 0.9, x0), (r, x0 + 0.03), (r, x1 - 0.03), (r * 0.9, x1)]), 24, METAL, ORO, eje=d)
        torno(m, c + d * 5.06 * k, T([(0.62, 0), (0.58, 0.05), (0.34, 0.09), (0.01, 0.11)]), 20, VIDRIO, (0.7, 0.9, 1), eje=d)
        torno(m, c + d * 5.04 * k, T([(0.01, 0), (0.64, 0), (0.64, 0.02)]), 20, METAL, (0.16, 0.24, 0.36), eje=d)
        n = Vector((-d.z, 0, d.x))
        torno(m, c + n * 0.75 * k - d * 0.6, [(0.08, 0), (0.08, 1.5), (0.12, 1.52), (0.12, 1.9)], 12, METAL, ORO, eje=d)


ci.telescopio = lambda m, p, a, elev=None, e=None: telescopio(m, polar(2.0, a), a)


# ── Tanda 2: the way up from the ground, round the back of the central tree ─────────────────────────────────────────

# The concept shows neither the school's gate on the ground (sheet 07) nor the great ramp that winds round the front of the
# central tree: from the front one sees the reception's open deck. The ramp from the ground goes round the back instead
# (from the west, 170°, clockwise by the north to the east, 4°, where it meets the reception as before: 166° at 17,2 m,
# 50 m for its 6,4 m, a slope of 13 %), and the gate goes. ENTRADA_ESCUELA = True brings back the school's way in: export
# again, and the walk plan (sab002-plano.ts) follows, and with it the patio and the door (sabana/domain/edificios.ts).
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


# ── Tanda 3: the mini Commander of the Water, its stream and spring, and the atom emblem ───────────────────────────

# Dossier 03: «Un solo mini Comandante del Agua … hilos de agua compactados con apariencia translúcida/holográfica …
# ramas desde la mitad superior, orientadas hacia el cielo … en el centro de la sala de monitoreo en un eje separado del
# tronco portante. El río nace en el mini Comandante y cae por aberturas alineadas de los niveles inferiores hasta un
# manantial naturalizado, nunca desde la cúpula. Proteger los huecos con barandillas». The monitoring room (I01) is the
# reception's open deck, its lowest level: the Commander stands on it before the trunk (where the concept draws its cyan
# hologram), its stream falls through a railed opening in the deck to a spring among the roots, in front (as M15).
MINI = (6.6, -95.0)  # its middle on the reception: radius from the trunk's axis (m), plan angle (degrees)
HUECO = (8.9, 11.1, -102.0, -88.0)  # the opening in the deck: radii and angles
MANANTIAL = (10.0, -95.0)  # the spring's middle on the ground, under the opening
AGUA_C = (0.62, 0.95, 1.0)
ci.CORTES["recepcion"] = HUECO


def mini_comandante(m, c):
    """The water's small tree on its gold basin: twisted threads of water up to half its height, then branches to the sky,
    each ending in a drop of light."""
    c = Vector(c)
    torno(m, c, [(0.01, 0), (1.25, 0), (1.42, 0.42), (1.48, 0.56), (1.36, 0.6), (1.18, 0.42)], 28, METAL, ORO)
    torno(m, c, [(0.01, 0.44), (1.2, 0.44), (1.2, 0.46)], 28, VIDRIO, AGUA_C)
    for i in range(9):  # the lit ring at its foot
        caja(m, (0, 0, 0), (0.04, 0.3, 0.06), CIAN, (1, 1, 1), M=giro(TAU * i / 9, c + polar(1.45, TAU * i / 9, 0.3)))
    alto = 5.2
    for k in range(7):  # the trunk: threads of water that twist round each other
        a0 = TAU * k / 7
        pts = [c + polar(0.32 - 0.08 * t, a0 + 2.4 * t, 0.45 + t * alto * 0.5) for t in (i / 10 for i in range(11))]
        tubo(m, pts, 0.11, VIDRIO, 6, col=AGUA_C)
    barra(m, c + Z * 0.45, c + Z * (alto * 0.55), redondo(0.07, 6), CIAN, (0.85, 1, 1), testa=False)  # its light within
    for j in range(9):  # from its upper half, the branches, up to the sky
        a = TAU * j / 9 + 0.3
        z0 = alto * (0.42 + 0.06 * (j % 3))
        p0 = c + Z * z0
        p1 = c + polar(0.7 + 0.25 * (j % 2), a, z0 + 1.0)
        p2 = c + polar(1.3 + 0.3 * (j % 3), a + 0.25, alto * (0.85 + 0.05 * (j % 3)))
        p3 = c + polar(1.5 + 0.35 * (j % 3), a + 0.4, alto * (0.98 + 0.05 * (j % 2)))
        tubo(m, [p0, p1, p2, p3], 0.075, VIDRIO, 5, col=AGUA_C)
        torno(m, p3, [(0.01, -0.16), (0.12, -0.08), (0.14, 0.02), (0.08, 0.12), (0.01, 0.16)], 8, CIAN, (1, 1, 1))
        q = p1.lerp(p2, 0.5)  # and the twigs off them
        tubo(m, [q, q + polar(0.6, a - 0.5, 0.7)], 0.04, VIDRIO, 4, col=AGUA_C)


def chorro(m, arriba, abajo):
    """A falling stream: braided ribbons of water round a thread of light."""
    arriba, abajo = Vector(arriba), Vector(abajo)
    L = arriba.z - abajo.z
    for k in range(5):
        a0 = TAU * k / 5
        pts = [abajo.lerp(arriba, 1 - t) + polar(0.28 + 0.12 * t, a0 + 1.6 * t) for t in (i / 12 for i in range(13))]
        tubo(m, pts, 0.13, VIDRIO, 6, col=AGUA_C)
    barra(m, abajo, arriba, redondo(0.06, 6), CIAN, (0.85, 1, 1), testa=False)


def manantial(m, c):
    """The spring where the stream lands: a pool among stones and ferns, at the roots' level."""
    c = Vector(c)
    torno(m, c, [(0.01, 0.08), (2.3, 0.08), (2.5, 0.0)], 28, VIDRIO, (0.32, 0.62, 0.72))
    torno(m, c, [(0.01, -0.3), (2.4, -0.3), (2.5, 0.02)], 28, PIEDRA, (0.5, 0.48, 0.44))
    for i in range(13):
        a = TAU * i / 13 + m.rng.uniform(-0.1, 0.1)
        e = m.rng.uniform(0.45, 0.8)
        roca(m, c + polar(2.65, a, -0.1), (e * 1.3, e, e * 0.7), 900 + i, a)
        if i % 2:
            helecho(m, c + polar(3.4, a + 0.2), m.rng.uniform(0.9, 1.4), a)
    for i in range(10):  # the ripples where it falls
        tubo(m, [c + polar(0.6 + 0.12 * (i % 3), TAU * k / 12, 0.1) for k in range(13)], 0.02, CIAN, 3, col=(0.85, 1, 1))


def g_recepcion(m):
    _g_recepcion(m)
    z = H(18) + ci.PISO_M
    mini_comandante(m, polar(MINI[0], RAD(MINI[1]), z))
    r0, r1, a0, a1 = HUECO
    pts = ([polar(r0 - 0.15, RAD(a0 + (a1 - a0) * k / 8), z) for k in range(9)] + [polar(r1 + 0.15, RAD(a1 - (a1 - a0) * k / 8), z) for k in range(9)])
    pretil(m, pts + pts[:1], 3)
    rc = (r0 + r1) / 2  # the gilded runnel from the basin's lip to the opening
    ini, fin = polar(MINI[0] + 1.4, RAD(MINI[1]), z + 0.45), polar(r0 - 0.1, RAD(MINI[1]), z + 0.3)
    tubo(m, [ini, fin], 0.16, METAL, 6, col=ORO)
    tubo(m, [ini + Z * 0.1, fin + Z * 0.1], 0.1, VIDRIO, 6, col=AGUA_C)
    chorro(m, polar(rc, RAD(MINI[1]), z + 0.2), polar(MANANTIAL[0], RAD(MANANTIAL[1]), 0.1))
    manantial(m, polar(MANANTIAL[0], RAD(MANANTIAL[1]), 0.0))


_g_recepcion = ci.g_recepcion
ci.g_recepcion = g_recepcion
ci.GRUPOS["recepcion"] = (g_recepcion, ci.GRUPOS["recepcion"][1])


def emblema(m, c, ancho=5.6):
    """The great golden atom (dossier: «gran emblema atómico dorado … simbólico»), upright, facing south: three orbits
    round a cyan nucleus, on two brackets."""
    c = Vector(c)
    a, b = ancho / 2, ancho / 2 * 0.36
    for g in (0, math.pi / 3, -math.pi / 3):
        pts = []
        for k in range(49):
            t = TAU * k / 48
            u, v = a * math.cos(t), b * math.sin(t)
            pts.append(c + Vector((u * math.cos(g) - v * math.sin(g), 0, u * math.sin(g) + v * math.cos(g))))
        tubo(m, pts, 0.17, METAL, 6, col=ORO)
    torno(m, c, [(0.01, -0.62), (0.44, -0.44), (0.62, 0.0), (0.44, 0.44), (0.01, 0.62)], 18, CIAN, (1, 1, 1))
    torno(m, c, [(0.01, -0.7), (0.5, -0.5), (0.7, 0.0), (0.5, 0.5), (0.01, 0.7)], 18, VIDRIO, (0.8, 0.95, 1))
    for sx in (-1, 1):
        q = c + Vector((sx * a * 0.55, 0, -b * 0.4))
        viga(m, q, q + Vector((0, 1.8, 0.6)), 0.14, 0.14, mat=METAL, col=ORO, testa=False)


def g_observatorio(m):
    _g_observatorio(m)
    x, y, _, z, _ = ci.CUBIERTAS["observatorio"]
    emblema(m, (x, y - 10.4, z - 2.4))


_g_observatorio = ci.g_observatorio
ci.g_observatorio = g_observatorio
ci.GRUPOS["observatorio"] = (g_observatorio, ci.GRUPOS["observatorio"][1])


def vista_concepto(ruta):
    ojo, c, lente = CAM_CONCEPTO
    foto(ruta, None, c, 15.36, 10.24, 1024, ojo, lente)


# ── Out to the game: GLBs as Berón's pipeline writes them, then tools/blender/sab002_juego.py ───────────────────────

# Berón's SAB-002 (Santuario_V05/GLB_arquitectura): the school's GLBs with his materials. Its materials and pictures are
# taken by name; the corners go as his do: the school's UVs over each picture's tiles (ESCALA: centro-intelectual.glb.gz's
# KHR_texture_transform), with no transform of their own.
LOD_BERON = os.environ.get("SAB002_GLB", r"C:\Users\Blein\Documents\ChatGPT\Civilización de los edificios-árbol — RTS\Santuario_V05\GLB_arquitectura\SAB-002_LOD0.glb")
ESCALA = {"madera": 11.6931, "piedra": 10.687114, "tela": 4.23214, "corteza": 5.372088, "calida": 9.649088, "musgo": 5.375, "cuerda": 2.872212,
          "helecho": 1.19799, "libros": 1.4}
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))


def _leer_glb(ruta):
    import json
    import struct
    raw = open(ruta, "rb").read()
    jl = struct.unpack("<I", raw[12:16])[0]
    off = 20 + jl
    return json.loads(raw[20:20 + jl]), raw[off + 8:off + 8 + struct.unpack("<I", raw[off:off + 4])[0]]


def _datos(ob):
    """A level's mesh by material: P, N (glTF axes), UV (as Berón's), colours, triangles over its own corners."""
    import numpy as np
    me = ob.data
    me.calc_loop_triangles()
    nt, nl = len(me.loop_triangles), len(me.loops)
    tri, tmat = np.empty(nt * 3, np.int32), np.empty(nt, np.int32)
    me.loop_triangles.foreach_get("loops", tri)
    me.loop_triangles.foreach_get("material_index", tmat)
    lv, co = np.empty(nl, np.int32), np.empty(len(me.vertices) * 3, np.float32)
    me.loops.foreach_get("vertex_index", lv)
    me.vertices.foreach_get("co", co)
    no, uv, col = np.empty(nl * 3, np.float32), np.empty(nl * 2, np.float32), np.empty(nl * 4, np.float32)
    me.corner_normals.foreach_get("vector", no)
    me.uv_layers[0].data.foreach_get("uv", uv)
    me.color_attributes["Color"].data.foreach_get("color", col)
    P = co.reshape(-1, 3)[lv][:, [0, 2, 1]] * (1, 1, -1)
    N = no.reshape(-1, 3)[:, [0, 2, 1]] * (1, 1, -1)
    uv, col, tri = uv.reshape(-1, 2), col.reshape(-1, 4), tri.reshape(-1, 3)
    out = {}
    for i, mat in enumerate(me.materials):
        n = mat.name.split(".")[0]
        t = tri[tmat == i]
        if not len(t):
            continue
        c = t.ravel()
        q = uv[t]
        q = (q - np.floor(q.min(1, keepdims=True))).reshape(-1, 2) / ESCALA.get(n, 1.0)
        if ESCALA.get(n, 1.0) <= 1:
            q[:, 1] = 1 - q[:, 1]
        out.setdefault(n, []).append((P[c], N[c], q.clip(0, 1), col[c], np.arange(len(c)).reshape(-1, 3)))
    return out


def _escribir(ruta, nodos, fuente):
    """A plain GLB (floats; sab002_juego.py packs it) with Berón's materials and pictures. nodos: [(name, {material: parts})]."""
    import json
    import struct
    import numpy as np
    j0, b0 = fuente
    binb = bytearray()

    def vista(datos, objetivo=None):
        while len(binb) % 4:
            binb.append(0)
        v = {"buffer": 0, "byteOffset": len(binb), "byteLength": len(datos)}
        if objetivo:
            v["target"] = objetivo
        binb.extend(datos)
        vistas.append(v)
        return len(vistas) - 1

    vistas, acc, mallas, nodos_j = [], [], [], []
    imgs = []
    for im in j0["images"]:
        bv = j0["bufferViews"][im["bufferView"]]
        imgs.append({"name": im["name"], "mimeType": im["mimeType"], "bufferView": vista(b0[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])})
    mats = {re.sub(r"\.\d{3}$", "", m["name"]): i for i, m in enumerate(j0["materials"])}
    for nombre, por_mat in nodos:
        prims = []
        for n, partes in por_mat.items():
            P = np.concatenate([p[0] for p in partes]).astype(np.float32)
            N = np.concatenate([p[1] for p in partes]).astype(np.float32)
            U = np.concatenate([p[2] for p in partes]).astype(np.float32)
            C = np.concatenate([p[3] for p in partes]).astype(np.float32)
            I = np.arange(len(P), dtype=np.uint32)
            b = len(acc)
            acc += [{"bufferView": vista(P.tobytes(), 34962), "componentType": 5126, "count": len(P), "type": "VEC3", "min": P.min(0).tolist(), "max": P.max(0).tolist()},
                    {"bufferView": vista(N.tobytes(), 34962), "componentType": 5126, "count": len(P), "type": "VEC3"},
                    {"bufferView": vista(U.tobytes(), 34962), "componentType": 5126, "count": len(P), "type": "VEC2"},
                    {"bufferView": vista(C.tobytes(), 34962), "componentType": 5126, "count": len(P), "type": "VEC4"},
                    {"bufferView": vista(I.tobytes(), 34963), "componentType": 5125, "count": len(I), "type": "SCALAR"}]
            assert n in mats, f"material {n} no está en el GLB de Berón"
            prims.append({"attributes": {"POSITION": b, "NORMAL": b + 1, "TEXCOORD_0": b + 2, "COLOR_0": b + 3}, "indices": b + 4, "material": mats[n]})
        mallas.append({"name": nombre, "primitives": prims})
        nodos_j.append({"name": nombre, "mesh": len(mallas) - 1})
    gl = {"asset": {"version": "2.0", "generator": "CodeShip sab002.py"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodos_j)))}], "nodes": nodos_j,
          "meshes": mallas, "accessors": acc, "bufferViews": vistas, "materials": j0["materials"], "textures": j0["textures"], "images": imgs,
          "samplers": j0["samplers"], "buffers": [{"byteLength": len(binb) + (-len(binb)) % 4}], "extensionsUsed": j0.get("extensionsUsed", [])}
    js = json.dumps(gl, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    binb.extend(b"\0" * (-len(binb) % 4))
    with open(ruta, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(binb)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(binb), b"BIN\0") + binb)
    print("GLB", ruta, os.path.getsize(ruta))


def exportar(carpeta):
    """SAB-002_LOD0/1/2.glb in carpeta, for sab002_juego.py; and its walk plan, src/modules/lengai/data/sab002-plano.ts."""
    os.makedirs(carpeta, exist_ok=True)
    fuente = _leer_glb(LOD_BERON)
    mallas = {g: ci.levantar(g) for g in ci.GRUPOS}
    for g, m in mallas.items():
        print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
    for L in range(3):
        _escribir(os.path.join(carpeta, f"SAB-002_LOD{L}.glb"), [(f"SAB-002 | {g} | LOD{L}", _datos(m.objeto(L=L))) for g, m in mallas.items()], fuente)
    tmp = os.path.join(carpeta, "plano.ts")
    ci.escribir_plano(tmp, mallas.values())
    texto = open(tmp, encoding="utf8").read()
    texto = texto.replace("tools/blender/centro_intelectual.py", "tools/blender/sab002.py").replace("PLANO_ESCUELA", "PLANO_SAB002_MODELO").replace("GRUPOS_ESCUELA", "GRUPOS_SAB002")
    with open(os.path.join(REPO, "src", "modules", "lengai", "data", "sab002-plano.ts"), "w", encoding="utf8", newline="\n") as f:
        f.write(texto)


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
    elif modo == "exportar":
        exportar(resto[0])
