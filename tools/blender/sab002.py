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
COPAS = {"centro": (9.0, 1.12, 0.62), "izquierdo": (3.0, 1.12, 0.6), "derecho": (4.0, 1.08, 0.6)}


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
    b = len(m.f)
    _arbol_vivo(m, cual, nuevas, *a, **k)
    m.arbol = (b, len(m.f))  # the living tree's own faces: exportar gives them a node apart


ci.arbol_vivo = arbol_vivo


def telescopio(m, p, a, elev=RAD(30), e=1.6, k=1.45, kr=1.1):
    """The concept's great telescope, the building's sign from the air (dossier: «telescopio superior … identificable
    en RTS»): a brass tube in gold rings that leans out through the dome's slot, far longer than the school's silver one.
    Its mount is the school's (e), where the school's stands; the tube, k times longer and kr times wider (the concept's mouth
    is 2,5 m across: 45 px of its picture)."""
    LATON = (0.86, 0.66, 0.3)
    with m.con(giro(a, p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(1.4, 0), (1.4, 0.14), (1.28, 0.2), (1.28, 0.3), (1.0, 0.34), (0.86, 0.42), (0.62, 1.1), (0.5, 1.5), (0.64, 1.58), (0.64, 1.74)], 28, METAL, ORO)
        for q in (-1, 1):
            viga(m, (0, q * 0.5, 1.7), (0, q * 0.58, 2.5), 0.42, 0.12, mat=METAL, col=BRONCE, testa=False)
            salas.rueda(m, (0, q * 0.72, 2.4), (0, 1, 0), 0.62, 22, 0.08)
        d = Vector((math.cos(elev), 0, math.sin(elev)))
        c = Vector((0, 0, 2.4))
        T = lambda pts: [(r * kr, x * k) for r, x in pts]
        torno(m, c, T([(0.22, -1.2), (0.3, -0.9), (0.36, -0.2), (0.46, 1.6), (0.54, 3.4), (0.58, 4.6), (0.6, 5.0)]), 24, METAL, LATON, eje=d)
        for x0, x1, r in ((-1.45, -1.2, 0.32), (-0.9, -0.7, 0.4), (-0.25, 0.25, 0.5), (1.5, 1.72, 0.56), (2.5, 2.62, 0.6), (3.0, 3.2, 0.64), (3.7, 3.8, 0.64), (4.4, 5.1, 0.7)):
            torno(m, c, T([(r * 0.9, x0), (r, x0 + 0.03), (r, x1 - 0.03), (r * 0.9, x1)]), 24, METAL, ORO, eje=d)
        torno(m, c + d * 5.06 * k, T([(0.62, 0), (0.58, 0.05), (0.34, 0.09), (0.01, 0.11)]), 20, VIDRIO, (0.7, 0.9, 1), eje=d)
        torno(m, c + d * 5.04 * k, T([(0.01, 0), (0.64, 0), (0.64, 0.02)]), 20, METAL, (0.16, 0.24, 0.36), eje=d)
        n = Vector((-d.z, 0, d.x))
        torno(m, c + n * 0.75 * kr - d * 0.6, [(0.08, 0), (0.08, 1.5), (0.12, 1.52), (0.12, 1.9)], 12, METAL, ORO, eje=d)


ci.telescopio = lambda m, p, a, elev=None, e=None: telescopio(m, polar(2.0, a), a)


# ── Tanda 2: the way up from the ground, round the back of the central tree ─────────────────────────────────────────

# The concept shows neither the school's gate on the ground (sheet 07) nor the great ramp that winds round the front of the
# central tree: from the front one sees the reception's open deck. The ramp from the ground goes round the back instead
# (from the west, 170°, clockwise by the north to the east, 4°, where it meets the reception as before: 166° at 17,2 m,
# 50 m for its 6,4 m, a slope of 13 %), and the gate goes. ENTRADA_ESCUELA = True brings back the school's way in: export
# again, and the walk plan (sab002-plano.ts) follows, and with it the patio and the door (sabana/domain/edificios.ts).
ENTRADA_ESCUELA = os.environ.get("SAB002_ENTRADA_ESCUELA") == "1"
PIE_RAMPA = float(os.environ.get("SAB002_PIE", 170.0))  # the plan angle of the ramp's foot (degrees), where the roots leave it room
if not ENTRADA_ESCUELA:
    # Its foot runs on along the curve (a square corner put each run's railing across the other's way: choques), 1,5 m:
    # further, it starts among the left tree's roots (edificios.test.ts watches it).
    _ini = polar(17.2, RAD(PIE_RAMPA))
    _tan = Vector((math.sin(RAD(PIE_RAMPA)), -math.cos(RAD(PIE_RAMPA)), 0))  # the way up: clockwise
    ci.SENDAS["entrada"] = ([_ini - _tan * 1.5] + ci.helice(17.2, 17.2, PIE_RAMPA, 4, 0, H(18))
                            + [Vector((15.6, 0, H(18))), Vector((13.0, 0, H(18)))], 3.2, False)

# Its narrow ways, wide enough for three abreast (docs/design/reglas.md §2.15; Berón 2026-12-27: «la regla del mínimo de
# separación en estos puentes y caminos»).
# The stair to the balcony is up before its rim (it went under the boards), and the one to the observatory leaves the
# lantern's ring by its outer half, clear of the inner railing, and comes in along a curve (a square corner put one railing across the way).
ci.SENDAS["escalinata"] = (ci.suave((-5.0, -7.0, H(46.5)), (-2.6, -8.6, H(47.2)), (0.2, -8.8, H(48.9)), (2.2, -8.0, H(50)), (5.0, -6.4, H(50))), 2.8, True)
_o = lambda r, g: tuple(Vector((2, 6, 0)) + polar(r, RAD(g), H(56)))
ci.SENDAS["al-observatorio"] = (ci.suave((12.7, 13.1, H(50)), (11.9, 13.4, H(50)), n=3)[:-1] + ci.helice(12.3, 11.7, 37, 132, H(50), H(56), (2, 6))[:-1]
                                + ci.suave(_o(11.7, 132), _o(11.0, 143), _o(9.7, 154), _o(8.0, 163), n=2), 2.8, True)
for _s, (_pts, _w, _b) in list(ci.SENDAS.items()):
    if _w < 2.8:
        ci.SENDAS[_s] = (_pts, 2.8, _b)


def g_centro(m):
    """The central tree with the ramps that wind up it (the school's g_centro, its way in round the back)."""
    if ENTRADA_ESCUELA:
        return _g_centro(m)
    z5, z6 = H(50), H(56)
    arbol_vivo(m, "centro", copas=[((-15, 9.5, H(61)), 9.5, 0.42), ((-21, 8.5, H(59)), 8.5, 0.42), ((-15, 2.5, H(63)), 7.0, 0.4), ((-5, 18, H(62)), 7.0, 0.42)],
               brazos=[(H(46), (9.5, 8, z6 - 0.8), 1.0), (H(47), (-5, 9.5, z6 - 0.8), 1.0), (H(47), (4.5, -1.5, z6 - 0.8), 0.9), (H(55), (3, 14, z6 - 0.8), 0.9), (H(49), (-11.5, 8, z5 - 0.6), 0.8), (H(36), (11, 3, H(44) - 0.7), 0.9), (H(36), (9, 8, H(44) - 0.7), 0.7),
                       (H(37), (16.6, 4.9, H(44) - 4.4), 0.9), (H(35), (-8.7, 5.4, H(50) - 4.4), 0.6), (H(40), (-6.3, -4.0, H(45) - 3.0), 0.5), (H(45), (5.3, -5.1, H(50) - 3.0), 0.5), (H(24), (8.3, -8.3, H(31) - 3.4), 0.6)],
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
# It stands out of the way of the spiral ramp that winds over the reception (r 5.2–8.2 from −14° to −135°, 2.7 m up).
# As sheet I01-A draws it, it rises out of the railed opening itself: its trunk of water is the stream that falls.
MINI = (11.0, -100.0)  # its middle on the reception: radius from the trunk's axis (m), plan angle (degrees)
HUECO = (9.0, 13.0, -110.0, -90.0)  # the opening in the deck, round it: radii and angles
MANANTIAL = (11.0, -100.0)  # the spring's middle on the ground, under the opening
AGUA_C = (0.62, 0.95, 1.0)
ci.CORTES["recepcion"] = HUECO


def mini_comandante(m, c, cuenco=False):
    """The water's small tree: twisted threads of water up to half its height, then branches to the sky, each ending in
    a drop of light. Its foot is the stream that falls through the opening (with cuenco, a gold basin on the deck)."""
    c = Vector(c)
    if cuenco:
        torno(m, c, [(0.01, 0), (1.25, 0), (1.42, 0.42), (1.48, 0.56), (1.36, 0.6), (1.18, 0.42)], 28, METAL, ORO)
        torno(m, c, [(0.01, 0.44), (1.2, 0.44), (1.2, 0.46)], 28, VIDRIO, AGUA_C)
        for i in range(9):  # the lit ring at its foot
            caja(m, (0, 0, 0), (0.04, 0.3, 0.06), CIAN, (1, 1, 1), M=giro(TAU * i / 9, c + polar(1.45, TAU * i / 9, 0.3)))
    else:
        for k in range(3):  # the water widening where the trunk becomes the falling stream
            tubo(m, [c + polar(0.5 + 0.12 * k, TAU * i / 16 + k, 0.1 + 0.18 * k) for i in range(17)], 0.05, VIDRIO, 4, col=AGUA_C)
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
    # Sheet E05-A: lilies on the still side, reeds at its rim, and the brook that leaves it for the savanna (the water
    # the animals reach: dossier 01, «preservar … acceso al agua»).
    for i in range(9):
        q = c + polar(1.2 + 0.9 * m.rng.random(), 0.6 * i + 1.0, 0.09)
        e, t0 = m.rng.uniform(0.18, 0.3), m.rng.random() * TAU
        m.add([q] + [q + polar(e, t0 + 0.2 + (TAU - 0.4) * k / 9, 0.004) for k in range(10)], [(0, k + 1, k + 2) for k in range(9)], COLOR, m.var((0.26, 0.48, 0.16)), fija=True)
    for i in range(6):
        q = c + polar(2.3, TAU * i / 6 + 0.5)
        for k in range(7):
            t = TAU * k / 7
            tubo(m, [q + polar(0.05, t), q + polar(0.12, t, 0.8 + 0.4 * (k % 3)), q + polar(0.2, t + 0.2, 1.2 + 0.4 * (k % 3))], 0.02, COLOR, 3, col=(0.42, 0.58, 0.22))
        barra(m, q + Z * 1.0, q + Z * 1.35, S.redondo(0.04, 6), COLOR, (0.45, 0.3, 0.16), testa=False)
    fuera = math.atan2(c.y, c.x)  # out from the trunk
    # The brook: one ribbon winding out over the plain, just above it (sunk, the ground hid it), narrower to its end.
    n, L = 24, 11.0
    eje = lambda t: c + polar(2.2 + L * t, fuera + 0.2 * math.sin(t * 5.2) * (1 - 0.4 * t), 0.07)
    lado = []
    for i in range(n + 1):
        t = i / n
        u = (eje(min(1, t + 0.02)) - eje(max(0, t - 0.02))).normalized()
        w = 0.95 * (1 - t) ** 0.6 + 0.06 + 0.1 * math.sin(i * 1.7) * (1 - t)
        lado.append((eje(t), Vector((-u.y, u.x, 0)), w))
    for capa, (mas, dz, mat, col) in enumerate(((0.3, -0.03, PIEDRA, (0.5, 0.46, 0.38)), (0.0, 0.0, AGUA, (0.55, 0.85, 0.9)))):  # its bed, its water
        m.add([p_ + n_ * s_ * (w + mas * min(1, w)) + Z * dz for p_, n_, w in lado for s_ in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat, col, fija=True, nivel=(0, 1, 2))
    for i in range(1, n - 3, 2):
        p_, n_, w = lado[i]
        s_ = 1 if i % 4 == 1 else -1
        e = m.rng.uniform(0.3, 0.55)
        roca(m, p_ + n_ * s_ * (w + 0.3) - Z * 0.1, (e * 1.2, e, e * 0.6), 960 + i, fuera + i)
        if i % 3 == 0:
            helecho(m, p_ - n_ * s_ * (w + 0.5) - Z * 0.07, m.rng.uniform(0.6, 0.9), i)


# The school's sails on the reception (by the angle of their mast): where they go in SAB-002 (r, angle, facing, all in
# degrees), or None where the deck now has something else (the toilets stand where the one at 176° was).
VELAS = {-156: (8.4, -141, -141), 176: None}


def g_recepcion(m):
    vela = ci.vela
    fin = [0]

    def vela_movida(m_, p, a, *r, **k):
        t = round(math.degrees(math.atan2(p[1], p[0])))
        if t in VELAS:
            if VELAS[t] is None:
                return
            r_, t_, a_ = VELAS[t]
            p, a = polar(r_, RAD(t_), p[2]), RAD(a_)
        vela(m_, p, a, *r, **k)
        fin[0] = len(m_.f)

    ci.vela = vela_movida
    try:
        _g_recepcion(m)
    finally:
        ci.vela = vela
    # The concept's deck is open, its sails alone over it: the arcade of posts and arches round it (sheet 06), which the
    # school adds after its sails, goes. It also crossed the mini Commander's crown as seen from the front.
    for lista in (m.f, m.mat, m.col, m.uv, m.liso, m.fija, m.nivel):
        del lista[fin[0]:]
    z = H(18) + ci.PISO_M
    mini_comandante(m, polar(MINI[0], RAD(MINI[1]), z))
    r0, r1, a0, a1 = HUECO
    pts = ([polar(r0 - 0.15, RAD(a0 + (a1 - a0) * k / 8), z) for k in range(9)] + [polar(r1 + 0.15, RAD(a1 - (a1 - a0) * k / 8), z) for k in range(9)])
    pretil(m, pts + pts[:1], 3)
    chorro(m, polar(MINI[0], RAD(MINI[1]), z + 0.6), polar(MANANTIAL[0], RAD(MANANTIAL[1]), 0.1))
    manantial(m, polar(MANANTIAL[0], RAD(MANANTIAL[1]), 0.0))


_g_recepcion = ci.g_recepcion
ci.g_recepcion = g_recepcion
ci.GRUPOS["recepcion"] = (g_recepcion, ci.GRUPOS["recepcion"][1])


def emblema(m, c, z_bajo, ancho=5.6):
    """The great golden atom (dossier: «gran emblema atómico dorado … simbólico»), upright, facing south: three orbits
    round a cyan nucleus, hung on two gold rods from the underside of the deck over it (z_bajo)."""
    c = Vector(c)
    a, b = ancho / 2, ancho / 2 * 0.36
    for g in (0, math.pi / 3, -math.pi / 3):
        pts = []
        for k in range(49):
            t = TAU * k / 48
            u, v = a * math.cos(t), b * math.sin(t)
            pts.append(c + Vector((u * math.cos(g) - v * math.sin(g), 0, u * math.sin(g) + v * math.cos(g))))
        tubo(m, pts, 0.17, METAL, 6, col=ORO)
        e = pts[(8 + 16 * round(g / (math.pi / 3))) % 48]  # its electron (sheet I20-D: a cyan bead on each orbit)
        torno(m, e, [(0.01, -0.3), (0.22, -0.2), (0.3, 0.0), (0.22, 0.2), (0.01, 0.3)], 12, CIAN, (1, 1, 1))
    # the nucleus: a gold sphere (sheet I20-D), a cyan glow round its waist
    torno(m, c, [(0.01, -0.7)] + [(0.7 * math.sin(math.pi * k / 10), -0.7 * math.cos(math.pi * k / 10)) for k in range(1, 10)] + [(0.01, 0.7)], 20, METAL, ORO)
    torno(m, c, [(0.71, -0.05), (0.74, 0.0), (0.71, 0.05)], 20, CIAN, (1, 1, 1))
    for s_ in (-1, 1):  # held to the level orbit, over and under it
        barra(m, c + Z * s_ * 0.6, c + Z * s_ * (b + 0.05), redondo(0.08, 8), METAL, ORO, testa=False)
    for sx in (-1, 1):
        q = c + Vector((sx * 1.2, 0, 0.6))
        barra(m, q, Vector((q.x, q.y, z_bajo + 0.1)), redondo(0.09, 8), METAL, ORO, testa=False)
        torno(m, Vector((q.x, q.y, z_bajo - 0.06)), [(0.22, 0), (0.22, 0.06), (0.12, 0.1)], 10, METAL, ORO)


def g_observatorio(m):
    _g_observatorio(m)
    x, y, _, z, _ = ci.CUBIERTAS["observatorio"]
    emblema(m, (x, y - 9.0, z - 3.0), z - 0.55)  # under the deck, within its rim (10 m)


_g_observatorio = ci.g_observatorio
ci.g_observatorio = g_observatorio
ci.GRUPOS["observatorio"] = (g_observatorio, ci.GRUPOS["observatorio"][1])


# ── Tanda 5: chemistry and physics open, as the concept draws them ───────────────────────────────────────────────────

# The concept draws the two labs as open pavilions: the tent on slim posts and pointed arches, a low rail between them,
# the furniture seen from outside (the school, after sheets 09 and 12, glazes them). The bays keep their posts, arches
# and beam; the glass gives way to a rail at the hand's height, none in the doorways.
ABIERTAS = os.environ.get("SAB002_LABS_CERRADOS") != "1"
_fachada = ci.fachada


def fachada(m, R, z, h, n, puertas=(), abierta=None):
    if not ABIERTAS or R != ci.PAREDES["quimica"]:
        return _fachada(m, R, z, h, n, puertas, abierta)
    g = TAU / n
    puerta = {int((a % TAU) / g) for a in puertas}
    for i in range(n):
        if abierta and (RAD(abierta[0]) - g) % TAU <= ((i + 0.5) * g) % TAU <= RAD(abierta[1]) + g:
            continue
        p, q = polar(R, i * g, z), polar(R, (i + 1) * g, z)
        viga(m, p, p + Z * h, 0.2, 0.2, mat=COLOR, col=CANTO)
        viga(m, p + Z * (h - 0.1), q + Z * (h - 0.1), 0.2, 0.3, mat=COLOR, col=CANTO)
        u = q - p
        en = lambda s_, k: p + u * s_ + Z * k
        tubo(m, [en(s_, 2.7 + (h - 3.3) * (1 - abs(2 * s_ - 1) ** 1.7)) for s_ in (0, 0.12, 0.3, 0.5, 0.7, 0.88, 1)], 0.06, METAL, 4, col=BRONCE)
        tubo(m, [en(s_, h - 0.2 - 0.5 * (1 - abs(2 * s_ - 1) ** 1.2)) for s_ in (0, 0.2, 0.5, 0.8, 1)], 0.04, METAL, 4, col=ORO)
        if i in puerta:
            continue
        for k in (0.98, 0.55):
            viga(m, en(0, k), en(1, k), 0.07 if k > 0.9 else 0.04, 0.09 if k > 0.9 else 0.04, mat=METAL, col=ORO if k > 0.9 else BRONCE, testa=False)
        for s_ in (0.25, 0.5, 0.75):
            viga(m, en(s_, 0.05), en(s_, 0.98), 0.04, 0.04, mat=METAL, col=BRONCE, testa=False)


ci.fachada = fachada
S = ci.salas


# ── Tanda 7: the concept's rails, awnings and glass ─────────────────────────────────────────────────────────────────


def pretil(m, pts, lamparas=3):
    """The concept's railing: slender posts, a handrail and three wires, open between them (the school's, after its sheets,
    is glazed: from afar the panes read as pale blue bands round every deck, which the concept has nowhere)."""
    b = len(m.f)
    _pretil(m, pts, lamparas)
    quita = [i for i in range(b, len(m.f)) if m.mat[i] == VIDRIO]
    for lista in (m.f, m.mat, m.col, m.uv, m.liso, m.fija, m.nivel):
        for i in reversed(quita):
            del lista[i]
    if len(pts) > 1:
        for h, L in ((0.4, (0,)), (0.7, (0, 1))):
            b = len(m.nivel)
            tubo(m, [p + Z * h for p in pts], 0.025, METAL, 3, col=BRONCE)
            ci.nivelar(m, b, L)


_pretil = ci.pretil
ci.pretil = pretil


def carpa(m, rc, z, alero, punta, n=8, vuelo=1.6, crema=(), a0=0.0):
    """The concept's awnings: green bays with cream seams, the front one (crema) all cream; the school's come out the other
    way round, cream with green seams."""
    b = len(m.f)
    _carpa(m, rc, z, alero, punta, n, vuelo, crema, a0)
    tiras, trozos = 6, 5  # of each bay, across it and from the peak down (centro_intelectual.carpa: S, T)
    assert all(m.mat[b + i] == ci.TELA for i in range(n * tiras * trozos))
    for i in range(n):
        for t in range(tiras):
            col = m.var(ci.CREMA_T if i in crema or t in (0, tiras - 1) else ci.VERDE, 0.05)
            for k in range(trozos):
                m.col[b + (i * tiras + t) * trozos + k] = col


_carpa = ci.carpa
ci.carpa = carpa

# The concept's glass is a deep teal in the observatory and the library, clear over the plants.
CRISTAL = {7.4: (0.12, 0.36, 0.4), 7.5: (0.12, 0.4, 0.4)}  # by the dome's radius


def cupula(m, R, *a, **k):
    b = len(m.f)
    if R == 7.4:  # the observatory's has canvas over two bays, on the side of the central tree
        k.setdefault("tela", (-128, -92))
    _cupula(m, R, *a, **k)
    if R in CRISTAL:
        for i in range(b, len(m.f)):
            if m.mat[i] == VIDRIO:
                m.col[i] = m.var(CRISTAL[R], 0.15)


_cupula = ci.cupula
ci.cupula = cupula


# What of the rooms is seen from outside. Berón: «lo de dentro no se dibuja desde fuera»; the dossier: «exterior con
# interiores ficticios (malla simple)». Without it the open labs and the glass halls looked empty, where the concept shows
# the tall cyan vessels of chemistry, the great golden armillary sphere of physics, the plants of the glasshouse and the
# library's walls of books: those alone, simple, and drawn only from outside.
def vista_sala(m, k):
    with m.con(ci.en_c(k)):
        if k == "biologia":
            for i in range(44):  # beds of ferns and flowers, all round but for the door
                a = RAD(8 + 324 * i / 43)
                q = polar(5.0 + 1.5 * m.rng.random(), a, 0.1)
                if i % 3 == 0:
                    helecho(m, q, m.rng.uniform(1.3, 2.2), i)
                for j in range(2):
                    S.ramo(m, q + polar(0.5, a + 2 * j, 0.5), polar(0.4, a + j, 0.9), m.rng.uniform(0.9, 1.3), mat=FLORES if i % 3 else HELECHO)
            return
        if k == "biblioteca":
            for i in range(9):
                a = RAD(24 + 15 * i)
                S.estanteria(m, polar(6.9, a), a + math.pi, 1.7, 3.0, 0.38, 5)
            return
        for i in range(9):  # the labs' bench, along the front
            a = RAD(-128 + 8 * i)
            caja(m, (0, 0, 0), (0.86, 0.9, 0.95), MADERA, S.NOGAL, M=giro(a, polar(5.9, a, 0.48)))
            caja(m, (0, 0, 0), (1.05, 0.92, 0.08), COLOR, S.MARFIL, M=giro(a, polar(5.9, a, 0.99)))
        if k == "quimica":
            vasos = ((-124, 0.42, 2.0), (-112, 0.5, 2.1), (-96, 0.48, 1.9), (-86, 0.3, 1.2), (-74, 0.26, 0.9))
        else:
            vasos = ((-126, 0.3, 1.2), (-118, 0.36, 1.6), (-110, 0.3, 1.1))
            c = polar(5.9, RAD(-78), 2.85)  # the armillary sphere, over the bench's east end
            for j, eje in enumerate(((1, 0.2, 0.1), (0.2, 1, 0.3), (0.1, 0.3, 1), (0.6, -0.6, 0.5))):
                w = Vector(eje).normalized()
                u = w.cross(Vector((0.3, 0.2, 1))).normalized()
                v = w.cross(u)
                r = 1.65 - 0.14 * j
                tubo(m, [c + (u * math.cos(TAU * t / 28) + v * math.sin(TAU * t / 28)) * r for t in range(28)], 0.06, METAL, 5, cerrado=True, col=ORO)
            torno(m, c, [(0.01, -0.5)] + [(0.5 * math.sin(math.pi * t / 8), -0.5 * math.cos(math.pi * t / 8)) for t in range(1, 8)] + [(0.01, 0.5)], 14, METAL, ORO)
            torno(m, c - Z * 1.84, [(0.45, 0), (0.4, 0.08), (0.12, 0.16), (0.1, 0.3)], 12, METAL, ORO)
        for a, r, h in vasos:
            p = polar(5.9, RAD(a), 1.03)
            torno(m, p, [(0.01, 0), (r, 0), (r, h * 0.8), (r * 0.45, h * 0.92), (r * 0.45, h)], 12, VIDRIO, (0.7, 1, 1))
            torno(m, p, [(0.01, 0.03), (r * 0.85, 0.03), (r * 0.85, h * 0.62), (0.01, h * 0.62)], 12, CIAN, (0.8, 1, 1))
            torno(m, p, [(r * 0.5, h), (r * 0.5, h + 0.08), (0.01, h + 0.1)], 10, METAL, ORO)
        for a in (28, 40, 165, 177) if k == "quimica" else (118, 130, 28, 40):  # shelves at the back
            S.estanteria(m, polar(7.6, RAD(a)), RAD(a) + math.pi, 1.5, 2.3, 0.36, 4)


VISTAS_PROPIAS = {
    "agua": ((4, -30, H(18) + 7.5), (-0.5, -10.5, H(18) + 1.5), 30),  # the reception's front: the Commander, its stream
    "terrazas": ((-26, -16, H(50) + 9), (-8, 1, H(48)), 34),
    "pie": ((-44, 16, 7), (-17, 0, 1.0), 40),
    "emblema": ((2, -12, H(56) - 2), (2, -3.4, H(56) - 3), 40),
    "mostrador": ((-1, -17, H(18) + 5.5), (7, -7, H(18) + 2.0), 40),
    "aseos": ((-4, 2, H(18) + 4.5), (-11, -4, H(18) + 1.5), 40),  # the foot of the ramp from the ground, the left tree beside it
}


def vista_concepto(ruta):
    ojo, c, lente = CAM_CONCEPTO
    foto(ruta, None, c, 15.36, 10.24, 1024, ojo, lente)


# ── Tanda 4: the rooms, with their activities (I01–I24) and room for three abreast ─────────────────────────────────

# Dossier 04: each code is an activity, «no necesariamente un recinto físico independiente»; they are grouped in the
# pavilions there are («no ampliar ni rediseñar los pabellones»). Berón (2026-12-25, docs/design/reglas.md): between the
# furniture and through the doors, room for three people side by side: PASO m, from the door to every piece.
PASO = 2.0
G = math.radians
PUERTAS_SALA = {"quimica": [3.0], "fisica": [185.0], "biologia": [math.degrees(math.atan2(-1.8, 9.4))],
                "biblioteca": [math.degrees(math.atan2(-8.8, -4.4)), 160.0, 2.0], "observatorio": [150.0]}
AMARILLO, GRIS = (0.95, 0.74, 0.16), (0.82, 0.84, 0.86)


def vitrina_gases(m, p, a, w=1.5, d=0.85):
    """I03's fume cupboard: a cabinet, a glazed box with its sash and flasks inside, a steel hood and its duct up."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0, 0.45), (w, d, 0.9), MADERA, S.MARFIL)
        caja(m, (0, -d / 2 - 0.005, 0.45), (w - 0.1, 0.02, 0.7), MADERA, m.var(S.NOGAL))
        caja(m, (0, 0, 0.93), (w + 0.04, d + 0.04, 0.06), COLOR, S.ORO)
        for sx in (-1, 1):
            caja(m, (sx * (w / 2 - 0.03), 0, 1.5), (0.06, d, 1.1), METAL, GRIS)
        caja(m, (0, d / 2 - 0.03, 1.5), (w, 0.06, 1.1), METAL, GRIS)
        caja(m, (0, -d / 2 + 0.03, 1.72), (w - 0.1, 0.02, 0.66), VIDRIO, (0.8, 0.95, 1))
        caja(m, (0, -d / 2 + 0.03, 1.38), (w - 0.1, 0.05, 0.04), METAL, S.ORO)
        for i in range(3):
            S.matraz(m, (-w / 3 + i * w / 3, 0.05, 0.96), 0.9, i)
        caja(m, (0, 0, 2.15), (w + 0.06, d + 0.06, 0.2), METAL, GRIS)
        torno(m, (0, 0, 2.25), [(w / 2, 0), (0.25, 0.35), (0.2, 0.4)], 4, METAL, GRIS)
        barra(m, (0, 0, 2.6), (0, 0, 3.8), redondo(0.18, 10), METAL, GRIS, testa=False)
        caja(m, (0, -d / 2 - 0.01, 2.15), (w * 0.4, 0.02, 0.08), CIAN, (1, 1, 1))


def armario(m, p, a, que="vidrio", w=1.1, d=0.55, h=2.0):
    """I04's cabinets: glazed ones with flasks, the yellow one for what burns, the cold one."""
    with S.en_sitio(m, p, a):
        col = {"vidrio": S.NOGAL, "seguridad": AMARILLO, "frio": GRIS}[que]
        caja(m, (0, 0, h / 2), (w, d, h), MADERA if que == "vidrio" else METAL, col)
        caja(m, (0, 0, h + 0.03), (w + 0.04, d + 0.04, 0.06), COLOR, S.ORO)
        if que == "seguridad":
            caja(m, (0, -d / 2 - 0.006, h / 2), (0.01, 0.01, h - 0.1), METAL, (0.3, 0.25, 0.1))
            for sx in (-1, 1):
                torno(m, (sx * 0.27, -d / 2 - 0.01, 1.35), [(0.13, 0), (0.0, 0.02)], 3, COLOR, (0.12, 0.12, 0.1))
        else:
            for k in range(4):
                z = 0.25 + k * (h - 0.4) / 4
                for i in range(4):
                    S.matraz(m, (-w / 2 + 0.2 + i * (w - 0.4) / 3, 0, z), 0.55, (i + k) % 3)
            caja(m, (0, -d / 2 + 0.01, h / 2), (w - 0.1, 0.02, h - 0.12), VIDRIO, (0.75, 0.92, 1) if que == "vidrio" else (0.55, 0.8, 1))
            if que == "frio":
                caja(m, (0, -d / 2 - 0.01, h - 0.2), (0.3, 0.02, 0.12), CIAN, (1, 1, 1))


def quimica(m):
    """I02 (the class), I03 (the laboratory) and I04 (the store) in the chemistry tent. Its door to the east (3°), the
    trunk through it at 105–145°. The great round bench at the middle; the class to the west before its big screen, in
    two rows with an aisle down the middle; the fume cupboards and the sinks on the north wall, the benches on the south,
    the store's cabinets to the south-west. Between all that and the middle bench, a ring PASO wide; the door's way, too."""
    S.rosa_suelo(m, 3.0, 3.25, 0)
    S.isla(m, (0, 0, 0), 2.0, 0.92, lambda q: S.matraces_grandes(q))
    for i in range(7):
        S.taburete(m, polar(2.3, TAU * i / 7 + 0.9))
    S.aro_luz(m, (0, 0, 0), 2.8, 4.3, 8.4)
    for x, h in ((-0.55, 3.4), (0.6, 2.9)):
        torno(m, (x, 0.5, 0.92), [(0.22, 0), (0.24, 0.3), (0.12, 0.6), (0.08, h)], 14, VIDRIO, (0.75, 1, 1))
        torno(m, (x, 0.5, 0.95), [(0.18, 0), (0.2, 0.28), (0.08, 0.5)], 12, CIAN, (1, 1, 1))
    # I02: the screen on the west wall, the class before it.
    S.pizarra(m, (-8.35, 0, 0), 0.0, 3.4, 1.9)
    for x in (-6.7, -5.4):
        for y in (2.25, -2.25):
            S.mesa(m, (x, y, 0), math.pi, 2.4, 0.6, 0.74)
            for k in range(3):
                S.silla(m, (x + 0.55, y + (k - 1) * 0.75, 0), math.pi)
    # I03: the fume cupboards and the sink on the north wall; benches to the south.
    for a in (54, 68, 82, 96):
        vitrina_gases(m, polar(7.95, G(a)), G(a) + math.pi)
    S.mesa_lab(m, 7.9, 34, 2.2, 0.85, 2, 0)
    for a, q in ((-28, 0), (-50, 1), (-72, 0)):
        S.mesa_lab(m, 7.9, a, 2.3, 0.85, 2, q)
    S.puesto(m, polar(7.9, G(-92)), G(-92) + math.pi, 1.6, 0.75, 2)
    # I04: the store, to the south-west.
    for a, q in ((-110, "vidrio"), (-121, "seguridad"), (-132, "vidrio"), (-143, "frio")):
        armario(m, polar(8.1, G(a)), G(a) + math.pi, q)
    S.verdes(m, 9.75, (-22, -68, -112, -158, 170, 68, 26), 1.1)
    for a in (-22, -68, -112, -158, 170, 68, 26):
        q = polar(9.75, G(a))
        for j in range(5):
            S.ramo(m, q + polar(0.3, j, 0.7), polar(0.6, j, 0.8), 0.7, mat=FLORES)
    S.faroles(m, 5.8, 3.6, 6, 0.4, 0.26, 1.6)


S.quimica = quimica


def fisica(m):
    """I05 (the class), I06 (the laboratory) and I11 (mechanics) in the physics tent. Its door to the west (185°), the
    trunk through it at 58–102°. The hologram's bench at the middle; the class to the east before its screen; the
    instruments of the laboratory round the south wall (Tesla coil, optical bench, plasma and vacuum, pendulum); the
    mechanics on the north (gears, the armillary sphere, the arm, the parts' shelves)."""
    S.rosa_suelo(m, 3.0, 3.25, 0)
    S.isla(m, (0, 0, 0), 1.9, 0.92, lambda q: S.holograma(q, (0, 0, 0), 1.5, "ruedas"))
    S.aro_luz(m, (0, 0, 0), 2.3, 4.3, 8.2)
    # I05: the screen on the east wall, the class before it.
    S.pizarra(m, (8.35, 0, 0), math.pi, 3.4, 1.9)
    for x in (6.7, 5.4):
        for y in (2.25, -2.25):
            S.mesa(m, (x, y, 0), 0.0, 2.4, 0.6, 0.74)
            for k in range(3):
                S.silla(m, (x - 0.55, y + (k - 1) * 0.75, 0), 0.0)
    # I06: the laboratory, round the south wall.
    S.tesla(m, polar(7.0, G(-158)), 1.15)
    S.mesa(m, polar(7.6, G(-134)), G(-134), 2.4, 0.95, 0.9, lambda q: S.banco_optico(q, 2.0))
    S.mesa(m, polar(7.6, G(-112)), G(-112), 2.0, 0.95, 0.9, lambda q: (S.plasma(q, (-0.5, 0, 0), 0.3), S.vacio(q, (0.45, 0.1, 0))))
    for a in (-90, -67):
        S.mesa_lab(m, 7.9, a, 2.6, 0.85, 2, 2)
    S.pendulo(m, polar(7.0, G(-44)), G(-44) + math.pi, 2.2)
    # I11: mechanics, on the north side.
    S.engranajes(m, polar(7.6, G(36)), G(36) + math.pi, 1.15)
    S.puesto(m, polar(7.8, G(50)), G(50) + math.pi, 1.6, 0.7, 2)
    S.armilar(m, polar(6.0, G(122)), 1.25, 1.0)
    S.brazo(m, polar(7.0, G(147)), G(147) + math.pi * 0.75, 2.3)
    S.estanteria(m, polar(8.3, G(163)), G(163) + math.pi, 1.55, 2.4, 0.4, 4, "piezas")
    S.verdes(m, 9.75, (-22, -68, -112, -158, 158, 112, 22), 1.1)
    S.faroles(m, 5.8, 3.6, 6, 0.2, 0.26, 1.6)


S.fisica = fisica


def cabina_bio(m, p, a, w=1.4, d=0.8):
    """I09's safety cabinet: a white cabinet, the inclined glass front over the bench, its blue light, the filter above."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0, 0.42), (w, d, 0.84), METAL, GRIS)
        caja(m, (0, 0, 0.87), (w, d, 0.06), METAL, (0.7, 0.72, 0.74))
        for sx in (-1, 1):
            caja(m, (sx * (w / 2 - 0.03), 0.05, 1.45), (0.06, d - 0.1, 1.1), METAL, GRIS)
        caja(m, (0, d / 2 - 0.03, 1.45), (w, 0.06, 1.1), METAL, GRIS)
        m.add([(-w / 2 + 0.06, -d / 2 + 0.1, 1.15), (w / 2 - 0.06, -d / 2 + 0.1, 1.15), (w / 2 - 0.06, -d / 2 + 0.3, 1.95), (-w / 2 + 0.06, -d / 2 + 0.3, 1.95)], [(0, 1, 2, 3)], VIDRIO, (0.8, 0.95, 1), fija=True)
        caja(m, (0, 0.05, 2.1), (w, d - 0.1, 0.3), METAL, GRIS)
        caja(m, (0, -d / 2 + 0.25, 2.0), (w * 0.8, 0.02, 0.05), CIAN, (1, 1, 1))
        for i in range(3):
            torno(m, (-0.35 + 0.35 * i, 0.05, 0.9), [(0.07, 0), (0.07, 0.015)], 10, VIDRIO, (0.9, 1, 0.95))
        S.microscopio(m, (0.3, 0.12, 0.9), -math.pi / 2, 0.9)


def acuario(m, p, a, w=2.6, d=0.8, h=1.0):
    """I10's tanks: on a cream cabinet, glass round water, weed, a root and stones, the gold trim."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0, 0.4), (w, d, 0.8), MADERA, S.MARFIL)
        caja(m, (0, 0, 0.82), (w + 0.04, d + 0.04, 0.04), COLOR, S.ORO)
        caja(m, (0, 0, 0.84 + h * 0.44), (w - 0.06, d - 0.06, h * 0.86), AGUA, (0.45, 0.85, 0.85))
        caja(m, (0, 0, 0.84 + h / 2), (w, d, h), VIDRIO, (0.8, 0.97, 1))
        caja(m, (0, 0, 0.86 + h), (w + 0.04, d + 0.04, 0.04), COLOR, S.ORO)
        for i in range(7):
            x = -w / 2 + 0.25 + i * (w - 0.5) / 6
            S.ramo(m, (x, m.rng.uniform(-0.2, 0.2), 0.9 + m.rng.uniform(0.2, 0.5)), (0, 0, 1), 0.45, mat=HELECHO)
            roca(m, (x + 0.1, 0.15, 0.9), (0.12, 0.1, 0.07), 700 + i)
        caja(m, (0, -d / 2 - 0.005, 0.5), (w * 0.3, 0.01, 0.1), CIAN, (1, 1, 1))


def biologia(m):
    """I07 (the glasshouse), I08 (the laboratory), I09 (microbiology) and I10 (water ecosystems) under the biology dome.
    Its door to the east (−11°). The lily pond at the middle, in its railing; a ring PASO wide round it. The crops and the
    tall plants to the west, the side of the living tree; microbiology to the north-east (growth cabinet, bioreactor,
    safety cabinet); the microscope benches and the board to the south-east; the tanks and their analysis to the south."""
    S.estanque(m, (0, 0, 0), 2.0, 0.5)
    for i in range(24):
        a = TAU * i / 24
        barra(m, polar(2.55, a), polar(2.55, a, 0.75), redondo(0.035, 5), METAL, S.ORO, testa=False)
    for h in (0.4, 0.75):
        S.anillo_de(m, (0, 0, h), 2.55, (0, 0, 1), 0.03, n=36)
    S.rosa_suelo(m, 2.8, 3.0, 0)
    # I07: the crops and the tall plants, west.
    S.bancal(m, 5.2, 6.9, G(98), G(162), 0, 0.5, 2.0)
    S.bancal(m, 5.2, 6.9, G(178), G(238), 0, 0.5, 2.0)
    for a, r, h in ((170, 6.4, 4.2), (92, 6.3, 3.4), (132, 6.5, 3.6)):
        S.palmera(m, polar(r, G(a)), h)
    # I09: microbiology, north-east.
    cabina_bio(m, polar(6.75, G(22)), G(22) + math.pi)
    S.camara_cultivo(m, polar(6.9, G(40)), G(40) + math.pi)
    S.biorreactor(m, polar(6.6, G(55)), 1.15)
    S.puesto(m, polar(6.8, G(72)), G(72) + math.pi, 1.5, 0.7, 2)
    # I08: the laboratory, south-east: the microscopes, the board.
    for a in (-38, -60):
        S.mesa_lab(m, 6.75, a, 2.2, 0.8, 2, 1)
    S.pizarra(m, polar(7.0, G(-82)), G(-82) + math.pi, 2.3, 1.5)
    # I10: the tanks and what measures them, south.
    acuario(m, polar(6.8, G(-108)), G(-108) + math.pi, 2.4)
    acuario(m, polar(6.8, G(-132)), G(-132) + math.pi, 2.0)
    for i in range(10):
        a = TAU * i / 10
        S.ramo(m, polar(1.3, a, 0.52), Z, 0.4, mat=FLORES)
        torno(m, polar(1.0 + 0.5 * (i % 2), a + 0.3, 0.5), [(0.01, 0), (0.28, 0), (0.28, 0.01)], 8, HELECHO, (0.6, 0.85, 0.5))
    for i in range(16):
        a = TAU * i / 16 + 0.15
        S.glicina(m, polar(5.4, a, 5.4), m.rng.uniform(0.9, 1.8))
    for i in range(9):
        S.maceta_colgante(m, polar(4.4 + (i % 2) * 1.2, TAU * i / 9 + 0.4, 6.0 - (i % 2) * 0.8), 1.2)
    for a in (-38, -60):
        with S.en_sitio(m, polar(6.9, G(a)), G(a) + math.pi):
            S.hoja(m, (0, 0.3, 2.45), 1.5, 0.95, PANTALLA)
            for sx in (-0.7, 0.7):
                barra(m, (sx, 0.3, 2.9), (sx, 0.3, 4.6), redondo(0.015, 4), METAL, S.ORO, testa=False)
    S.faroles(m, 3.4, 4.0, 4, 0.2, 0.26, 2.4)
    for a in (-60, -100, 40, 85):
        S.banco(m, polar(9.5, G(a)), G(a) + math.pi / 2, 1.8, tela=S.TURQUESA)
    S.verdes(m, 9.75, (-80, -120, -40, 22, 62), 1.2)


S.biologia = biologia


def servidor(m, p, a, w=0.7, d=0.8, h=2.1):
    """I19's digital archive: a dark rack in a timber case, rows of cyan lights, a gold crest."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0, h / 2), (w, d, h), MADERA, m.var(S.NOGAL))
        caja(m, (0, -d / 2 + 0.02, h / 2), (w - 0.12, 0.02, h - 0.2), METAL, (0.12, 0.16, 0.2))
        for k in range(12):
            caja(m, (0, -d / 2 - 0.005, 0.25 + k * 0.14), (w - 0.24, 0.01, 0.03), CIAN if k % 3 else LUZ, (1, 1, 1))
        caja(m, (0, 0, h + 0.03), (w + 0.04, d + 0.04, 0.06), COLOR, S.ORO)


PUERTAS_B = (-116.6, 160, 2)


def biblioteca(m):
    """I15 (the scientific library), I16 (reading), I17 (mathematics) and I19 (the digital archive) under the library's
    dome, round its tree. Doors at −117°, 160° and 2°. A ring PASO wide round the tree's bed; the reading tables beyond
    it, end on to the walls of books; the mathematics class before its board to the south-east; the archive's racks
    beside it."""
    lejos_de = lambda a, d: all(abs((a - q + 180) % 360 - 180) > d for q in PUERTAS_B)
    S.rosa_suelo(m, 1.75, 1.95, 0)
    for i in range(32):
        a = 360 * i / 32
        if lejos_de(a, 13) and not -84 < (a + 180) % 360 - 180 < -22:
            S.estanteria(m, polar(7.35, G(a)), G(a) + math.pi, 1.36, 1.05, 0.38, 2)
    S.arbol_sala(m)
    S.aro_luz(m, (0, 0, 0), 2.6, 4.2, 9.6, 36)
    # I16: reading, round the tree.
    for a in (45, 95, 205):
        S.mesa(m, polar(5.55, G(a)), G(a), 2.0, 0.9, 0.75, lambda q: (S.libros_abiertos(q, 1.4, 0.6), S.lamparita(q, (0, 0, 0))), 2)
    # I17: mathematics, its board on the south-east wall and a row of desks.
    S.pizarra(m, polar(7.1, G(-46)), G(-46) + math.pi, 3.4, 2.0)
    for k in (-1, 1):  # either side of the way to the board
        t = G(-46) + k * 2.2 / 5.7
        S.mesa(m, polar(5.7, t), t, 1.7, 0.6, 0.74, lambda q: (S.abierto(q, (-0.4, 0.05, 0)), S.abierto(q, (0.4, 0.05, 0))))
        for u in (-0.42, 0.42):
            S.silla(m, polar(5.15, t) + polar(u, t + math.pi / 2), t)
    # I19: the digital archive, its racks (each with its own screens) by the south door.
    for a in (-88, -98):
        servidor(m, polar(7.3, G(a)), G(a) + math.pi)
    S.faroles(m, 5.4, 4.0, 8, 0.2, 0.26, 1.0)
    for a in (40, 80, 120, -60):
        S.banco(m, polar(9.75, G(a)), G(a) + math.pi / 2, 1.8, tela=S.TURQUESA)
    S.verdes(m, 9.8, (22, 60, 100, 140, -40, -80), 1.1)


S.biblioteca = biblioteca


def observatorio(m):
    """The school's observatory, its two consoles nearest the south wall and the lectern drawn back to the rest, so that
    three walk abreast to each piece (the school's crowd them by the wall)."""
    S.rosa_suelo(m, 2.6, 2.95, 0, (0.14, 0.2, 0.42))
    S.rosa_suelo(m, 4.5, 4.65, 0)
    for a in (20, 48, 252, 322, 344):
        S.puesto(m, polar(6.3, G(a)), G(a) + math.pi, 2.0, 0.75, 2)
    S.puesto(m, polar(6.2, G(84)), G(84) + math.pi, 2.6, 0.8, 3)  # the telescope's own console
    for a in (182, 196, 210, 112):
        S.estanteria(m, polar(6.6, G(a)), G(a) + math.pi, 1.4, 2.3, 0.36, 5)
    S.astrolabio(m, polar(5.5, G(232)), G(52), 0.75)
    S.celeste(m, polar(5.0, G(66)), 1.15)
    S.armilar(m, polar(4.2, G(190)), 0.7, 0.9)
    S.atril(m, polar(5.6, G(296)), G(116))
    for i in range(8):
        a = G(130 + 23 * i)
        S.lampara(m, polar(5.6, a, 3.4), 0.24, 1.6)
    for a in (140, 175, 205, 235, 262):  # wisteria under the canvas bays
        S.glicina(m, polar(5.7, G(a), 5.6), m.rng.uniform(0.9, 1.7))
    for a in (60, 100, 215, 260):
        S.banco(m, polar(9.1, G(a)), G(a) + math.pi / 2, 1.8, tela=S.TURQUESA)
    S.verdes(m, 9.3, (42, 80, 190, 238, 285), 1.2)


S.observatorio = observatorio


# ── Tanda 6: what the dossier asks for and no room had yet (I01, I12–I14, I22–I24) ─────────────────────────────────


def aseos(m, p, a, w=3.4, d=2.0, h=2.6):
    """I24: two closed cubicles in a timber cabin (privacy), their doors wide and level with the deck (any anatomy), a
    gold sign over each; a basin between them outside."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0.1, h / 2), (w, d - 0.2, h), MADERA, S.NOGAL)
        caja(m, (0, 0.1, h + 0.08), (w + 0.3, d, 0.16), COLOR, S.MARFIL)
        for s_ in (-1, 1):
            x = s_ * w / 4
            caja(m, (x, -d / 2 + 0.17, 1.05), (1.05, 0.06, 2.1), MADERA, (0.55, 0.38, 0.24))  # the door
            barra(m, (x + s_ * 0.38, -d / 2 + 0.12, 1.0), (x + s_ * 0.38, -d / 2 + 0.06, 1.0), S.redondo(0.03, 6), METAL, ORO, testa=False)
            caja(m, (x, -d / 2 + 0.12, 2.32), (0.3, 0.03, 0.18), CIAN, (1, 1, 1))
        caja(m, (0, -d / 2 + 0.05, 0.85), (0.5, 0.32, 0.12), PIEDRA, (0.9, 0.88, 0.84))
        caja(m, (0, -d / 2 + 0.17, 0.4), (0.16, 0.12, 0.8), METAL, ORO)


def instalaciones(m, p, a):
    """I23: water, power and air: two tanks (drinking, irrigation), the pumps' and the panels' cabinet, the pipes up."""
    with S.en_sitio(m, p, a):
        for x, col in ((-1.1, (0.55, 0.78, 0.9)), (1.1, (0.5, 0.72, 0.42))):
            torno(m, (x, 0.2, 0), [(0.55, 0), (0.62, 0.1), (0.62, 1.7), (0.5, 1.9), (0.08, 1.95)], 18, METAL, col)
            for k in (0.4, 1.3):
                torno(m, (x, 0.2, k), [(0.64, 0), (0.64, 0.06)], 18, METAL, ORO)
            barra(m, (x, 0.2, 1.95), (x, 0.2, 3.2), S.redondo(0.07, 8), METAL, BRONCE, testa=False)
        caja(m, (0, 0.25, 0.8), (0.9, 0.6, 1.6), METAL, (0.35, 0.4, 0.42))
        for k in range(3):
            caja(m, (0, -0.06, 0.45 + 0.4 * k), (0.6, 0.02, 0.1), CIAN if k == 2 else METAL, (1, 1, 1) if k == 2 else ORO)


def rover(m, p, a):
    """I14: a small six-wheeled robot on its test mat."""
    with S.en_sitio(m, p, a):
        caja(m, (0, 0, 0.01), (1.4, 1.0, 0.02), COLOR, (0.2, 0.3, 0.32))
        caja(m, (0, 0, 0.32), (0.7, 0.45, 0.18), METAL, ORO)
        for x in (-0.28, 0, 0.28):
            for s_ in (-1, 1):
                barra(m, (x, s_ * 0.26, 0.12), (x, s_ * 0.34, 0.12), S.redondo(0.11, 10), METAL, (0.2, 0.2, 0.2), testa=False)
        barra(m, (0.2, 0, 0.41), (0.2, 0, 0.75), S.redondo(0.03, 6), METAL, BRONCE, testa=False)
        caja(m, (0.2, -0.02, 0.8), (0.18, 0.1, 0.1), CIAN, (1, 1, 1))


PIEZAS, RECEPCION = [], []  # the reception's pieces (name, first face, end face) and its mesh, for choques_muebles


class pieza:
    """Marks the faces of one piece of furniture, so choques_muebles can tell what bumps into what."""

    def __init__(self, m, nombre):
        self.m, self.nombre = m, nombre

    def __enter__(self):
        self.f0 = len(self.m.f)

    def __exit__(self, *a):
        PIEZAS.append((self.nombre, self.f0, len(self.m.f)))


def anillo_suelo(m, r0, r1, z, hueco):
    """S.rosa_suelo with a gap where the floor has its opening (a0, a1 in degrees): no gold strip over the hole."""
    n, (h0, h1) = 96, hueco
    fuera = lambda t: not (h0 - 1 <= math.degrees(math.atan2(math.sin(t), math.cos(t))) <= h1 + 1)
    for a, b, c, dz in ((r0, r1, S.TURQUESA, 0.012), (r0 - 0.06, r0, ORO, 0.014), (r1, r1 + 0.06, ORO, 0.014)):
        for i in range(n):
            t0, t1 = TAU * i / n, TAU * (i + 1) / n
            if fuera(t0) and fuera(t1):
                m.add([polar(a, t0, z + dz), polar(b, t0, z + dz), polar(b, t1, z + dz), polar(a, t1, z + dz)], [(0, 1, 2, 3)], COLOR, c, fija=True, nivel=(0, 1))


def recepcion(m):
    """The school's reception, made the monitoring room (I01) with the mini Commander at its middle-front: the desk
    moves east of it, out of the way of its stream; two monitoring desks face it; the water-research bench (I22) by its
    opening; the toilets (I24) and the technical plant (I23) at the back of the deck."""
    PIEZAS.clear()
    RECEPCION[:] = [m, len(m.f)]
    anillo_suelo(m, 9.4, 9.75, 0, HUECO[2:])
    with pieza(m, "mostrador"), m.con(Matrix.Translation(polar(*MOSTRADOR[:2])) @ Matrix.Rotation(MOSTRADOR[2], 4, "Z")):  # the desk, its atom over it
        S.mostrador(m, 1.7, G(170), G(370), 0)
        S.rosa_suelo(m, 2.15, 2.35, 0)
        for s_ in (-1, 1):  # no arch over it (the school's): the ramp and a branch of the trunk pass over this spot
            S.maceta(m, Vector((s_ * ARCO, -0.2, 0)), 1.5, 26)
        for a in (222, 318):
            S.terminal(m, polar(1.48, G(a), 1.05), G(a) + math.pi, 0.55)
        torno(m, (0, -1.35, 1.05), [(0.36, 0), (0.36, 0.06), (0.2, 0.1), (0.14, 0.4)], 14, METAL, ORO)
        S.atomo(m, (0, -1.35, 2.0), 0.6)  # under the branch
        S.silla(m, (-0.5, -0.4, 0), G(-115))
        S.silla(m, (0.5, -0.4, 0), G(-65))
    c = polar(MINI[0], RAD(MINI[1]))
    for d in (-90, 90):  # I01: the monitoring desks, either side of the Commander's opening, facing it
        g = RAD(MINI[1] + d)
        with pieza(m, f"monitoreo {d}"):
            S.puesto(m, c + polar(3.7, g), g, 1.7, 0.75, 2)  # sat on the side away from it, looking over the screens at it
    with pieza(m, "investigación hídrica"):  # I22: the water-research bench by the opening (mesa_lab takes degrees)
        S.mesa_lab(m, 12.3, -64, 1.8, 0.8, 1, 1)
    for a in ORIENTACION:  # orientation and enrolment, under the sail
        with pieza(m, f"orientación {a}"):
            S.puesto(m, polar(12.1, G(a)), G(a) + math.pi, 1.7, 0.75)
    for a, r in MESAS:  # the original's open tables
        with pieza(m, f"mesa {a}"):
            S.mesa_redonda(m, polar(r, G(a)), 0.68, 4, a0=G(a) + 0.5)
    with pieza(m, "aseos"):
        aseos(m, polar(ASEOS[0], G(ASEOS[1])), G(ASEOS[1] + 180))
    with pieza(m, "instalaciones"):
        instalaciones(m, polar(12.2, G(132)), G(132 + 180))
    for a in (110, 50):  # the waiting area, behind the trunk
        q = polar(11.1, G(a))  # clear of the arcade's posts
        with pieza(m, f"sofá {a}"):
            S.sofa(m, q, 1.75, G(a) - 1.45, G(a) + 1.45, 0, 5)
            S.puf(m, q - polar(0.1, G(a)), 0.62)
    with pieza(m, "holograma"), m.con(Matrix.Translation(polar(11.6, G(155)))):
        S.isla(m, (0, 0, 0), 0.95, 0.8, lambda q: S.holograma(q, (0, 0, 0), 0.62))
    with pieza(m, "pizarra"):
        S.pizarra(m, polar(12.9, G(81)), G(81) + math.pi, 2.4, 1.5)
    for a in VERDES:
        with pieza(m, f"maceta {a}"):
            S.verdes(m, 13.2, (a,), 1.25)


# Where the desk (r, angle, turn), the open tables (angle, r) and the toilets (r, angle) stand; choques_muebles checks them.
MOSTRADOR, ARCO = (9.0, G(-45), G(45)), 2.6  # ARCO: how far its two pots stand to either side
MESAS = ((-6, 10.4), (26, 11.6))
ASEOS = (11.9, -170)
ORIENTACION = (-134, -147)
VERDES = (-140, -156, 160, 96, 66, 30, -22, -42)




S.recepcion = recepcion


def investigacion(m):
    """The open workshop (I12 engineering, I13 design and simulation, I14 robotics) under its sail, where the school
    has its workshop of ideas."""
    S.mesa(m, (-1.6, 0.6, 0), G(60), 2.4, 1.2, 0.9, lambda q: S.engranajes(q, (0, 0.1, 0), 0, 0.32), 0)  # I12
    S.puesto(m, polar(4.4, G(190)), G(10), 1.8, 0.75, 2)  # I13
    S.brazo(m, polar(3.6, G(-58)), G(122), 0.7)  # I14
    rover(m, polar(2.9, G(-125)), G(55))
    S.vela(m, polar(4.9, G(140)), G(-40), 4.0, 3.2)
    S.verdes(m, 5.4, (-35, -78, -125, 165, 215, 100, 62), 1.0)


S.investigacion = investigacion


def paso_sala(m, sala, salida=None):
    """Is there a way PASO wide from the room's door to its furniture? From what is solid between knee and head (as the
    walk plan reads it); a picture of it in salida: red, furniture; green, the wide way from the door; blue, wide but cut off."""
    import numpy as np
    x0, y0, _, z, _ = ci.CUBIERTAS[sala]
    R = ci.PAREDES[sala]
    P = ci.puntos_de([m], 90)
    cel = 0.2
    n = math.ceil(2 * R / cel)
    s = P[(P[:, 2] > z + ci.PISO_M + 0.55) & (P[:, 2] < z + ci.PISO_M + 1.55)]
    i, j = np.floor((s[:, 0] - x0 + R) / cel).astype(int), np.floor((s[:, 1] - y0 + R) / cel).astype(int)
    k = (i >= 0) & (i < n) & (j >= 0) & (j < n)
    g = np.zeros((n, n), bool)
    g[j[k], i[k]] = True
    c = (np.arange(n) + 0.5) * cel - R
    X, Y = np.meshgrid(c, c)
    dentro = np.hypot(X, Y) < R - 0.3
    obst = g & dentro
    libre = dentro & ~g
    pts = np.c_[X[obst], Y[obst]]
    fx, fy = X[libre], Y[libre]
    claro = R - np.hypot(fx, fy)
    for a in range(0, len(pts), 1500):
        q = pts[a:a + 1500]
        claro = np.minimum(claro, np.sqrt((fx[:, None] - q[None, :, 0]) ** 2 + (fy[:, None] - q[None, :, 1]) ** 2).min(1))
    C = np.zeros((n, n))
    C[libre] = claro
    ancho = libre & (C >= PASO / 2 - 0.05)
    visto = np.zeros((n, n), bool)
    pila = []
    for a in PUERTAS_SALA[sala]:
        for r in np.arange(R - 1.6, R - 0.3, 0.2):
            ii, jj = int((math.cos(G(a)) * r + R) / cel), int((math.sin(G(a)) * r + R) / cel)
            pila.append((jj, ii))
    puerta = any(ancho[q] for q in pila)
    while pila:
        jj, ii = pila.pop()
        if not (0 <= jj < n and 0 <= ii < n) or visto[jj, ii] or not ancho[jj, ii]:
            continue
        visto[jj, ii] = True
        pila += [(jj + 1, ii), (jj - 1, ii), (jj, ii + 1), (jj, ii - 1)]
    rx, ry = X[visto], Y[visto]
    alcance = np.full(len(pts), 99.0)
    for a in range(0, len(rx), 1500):
        q = np.c_[rx[a:a + 1500], ry[a:a + 1500]]
        alcance = np.minimum(alcance, np.sqrt((pts[:, None, 0] - q[None, :, 0]) ** 2 + (pts[:, None, 1] - q[None, :, 1]) ** 2).min(1))
    # By pieces (touching furniture cells): a piece is within reach if some of it is an arm's length from the wide way.
    pieza = np.full((n, n), -1)
    piezas = 0
    for q in zip(*np.nonzero(obst)):
        if pieza[q] >= 0:
            continue
        pila2 = [q]
        while pila2:
            jj, ii = pila2.pop()
            if not (0 <= jj < n and 0 <= ii < n) or pieza[jj, ii] >= 0 or not obst[jj, ii]:
                continue
            pieza[jj, ii] = piezas
            pila2 += [(jj + 1, ii), (jj - 1, ii), (jj, ii + 1), (jj, ii - 1)]
        piezas += 1
    cerca = np.zeros(piezas, bool)
    cerca[pieza[obst][alcance <= PASO / 2 + 0.8]] = True
    # The wall's own posts and ribs (small pieces against it) are not furniture.
    tam = np.bincount(pieza[obst], minlength=piezas)
    radio = np.bincount(pieza[obst], np.hypot(X[obst], Y[obst]), minlength=piezas) / np.maximum(tam, 1)
    cerca |= (tam <= 6) & (radio > R - 1.2)
    llega = float(cerca.mean()) if piezas else 1.0
    lejos = [(round(float(X[pieza == k].mean()), 1), round(float(Y[pieza == k].mean()), 1)) for k in np.nonzero(~cerca)[0]]
    print(f"PASO {sala}: puerta {'sí' if puerta else 'NO'}, piezas al alcance de un paso de {PASO} m: {cerca.sum()} de {piezas}; lejos: {lejos}", flush=True)
    if salida:
        import struct
        import zlib
        img = np.zeros((n, n, 3), np.uint8)
        img[libre] = (60, 60, 60)
        img[ancho] = (80, 80, 160)
        img[visto] = (80, 200, 80)
        img[obst] = (200, 60, 60)
        img = img[::-1].repeat(4, 0).repeat(4, 1)
        h, w = img.shape[:2]
        raw = b"".join(b"\0" + img[y].tobytes() for y in range(h))
        ch = lambda t, b: struct.pack(">I", len(b)) + t + b + struct.pack(">I", zlib.crc32(t + b) & 0xffffffff)
        with open(os.path.join(salida, f"paso-{sala}.png"), "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + ch(b"IDAT", zlib.compress(raw)) + ch(b"IEND", b""))
    return puerta, llega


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


# The pictures the sheets ask for and his materials do not have (texturas_sab002.py): a board for each subject, the banner's
# golden leaf. His own stay in public/modelos/sab-002; ORIGINALES puts them back on the next export.
ORIGINALES = os.environ.get("SAB002_TEXTURAS_ORIGINALES") == "1"
CELDA = ("quimica", "fisica", "biologia", "matematicas", "astronomia", "agua")  # pizarras.png, 2 across, 3 down
MATERIA = {"biblioteca": "matematicas", "observatorio": "astronomia", "recepcion": "agua", "aula": "fisica", "investigacion": "fisica", "estudio": "matematicas"}
FOTOS = {"pantalla": ("pantalla", 0.4, [0.02, 0.12, 0.14]), "pendon": ("pendon", 0.9, None),
         "pizarras": ("pizarras", 0.4, "suya"), "pendon-hoja": ("pendon-hoja", 0.9, None)}  # material: (picture, roughness, glow: a flat colour, or its own picture's, so the board stays dark)
RENOMBRE = {} if ORIGINALES else {"pantalla": "pizarras", "pendon": "pendon-hoja"}


def poner_materias(m):
    """Each board and screen shows its deck's subject: its picture's corners go to that cell of pizarras.png."""
    if ORIGINALES:
        return
    for i, f in enumerate(m.f):
        if m.mat[i] != PANTALLA:
            continue
        c = sum((m.v[v] for v in f), Vector()) / len(f)
        k = min((k for k, q in ci.CUBIERTAS.items() if -0.2 < c.z - q[3] < 6), key=lambda k: math.dist((c.x, c.y), ci.CUBIERTAS[k][:2]) - ci.CUBIERTAS[k][2])
        n = CELDA.index(MATERIA.get(k, k))
        m.uv[i] = [((n % 2 + u) / 2, 1 - (n // 2 + 1 - v) / 3) for u, v in m.uv[i]]


def _con_fotos(fuente):
    """fuente with the materials of FOTOS: his where it lacks them, ours always as defined here (not as last published)."""
    j, b = fuente
    b = bytearray(b)
    nuestras = {"pizarras", "pendon-hoja"}
    j["materials"] = [x for x in j["materials"] if x["name"] not in nuestras]
    hay = {re.sub(r"\.\d{3}$", "", x["name"]) for x in j["materials"]}
    for nombre, (foto_, rugoso, brillo) in FOTOS.items():
        if nombre in hay:
            continue
        datos = open(os.path.join(REPO, "public", "modelos", "sab-002", foto_ + ".png"), "rb").read()
        b.extend(b"\0" * (-len(b) % 4))
        j["bufferViews"].append({"buffer": 0, "byteOffset": len(b), "byteLength": len(datos)})
        b.extend(datos)
        j["images"].append({"name": foto_, "mimeType": "image/png", "bufferView": len(j["bufferViews"]) - 1})
        j["textures"].append({"sampler": 0, "source": len(j["images"]) - 1})
        mat = {"doubleSided": True, "name": nombre, "pbrMetallicRoughness": {"baseColorTexture": {"index": len(j["textures"]) - 1}, "metallicFactor": 0, "roughnessFactor": rugoso}}
        if brillo == "suya":
            mat["emissiveFactor"], mat["emissiveTexture"] = [0.75] * 3, {"index": len(j["textures"]) - 1}
            mat["pbrMetallicRoughness"]["baseColorFactor"] = [0.35, 0.35, 0.35, 1]
        elif brillo:
            mat["emissiveFactor"] = brillo
        j["materials"].append(mat)
    return j, bytes(b)


def _fuente():
    """Berón's materials and pictures: from his GLB, or, where that is not at hand, from what was already published from it."""
    if os.path.exists(LOD_BERON):
        return _leer_glb(LOD_BERON)
    import glob
    import gzip
    import json
    import struct
    j = {"materials": [], "textures": [], "images": [], "bufferViews": [], "samplers": [], "extensionsUsed": []}
    binb, vistos, fotos = bytearray(), set(), {}
    for ruta in sorted(glob.glob(os.path.join(REPO, "public", "modelos", "sab-002*.glb.gz"))):
        raw = gzip.open(ruta).read()
        k = json.loads(raw[20:20 + struct.unpack("<I", raw[12:16])[0]])
        j["samplers"] = j["samplers"] or k["samplers"]
        for mat in k["materials"]:
            if mat["name"] in vistos:
                continue
            vistos.add(mat["name"])
            pbr = mat.get("pbrMetallicRoughness", {})
            for t in (mat.get("normalTexture"), mat.get("emissiveTexture"), mat.get("occlusionTexture"), pbr.get("baseColorTexture"), pbr.get("metallicRoughnessTexture")):
                if not t:
                    continue
                uri = k["images"][k["textures"][t["index"]]["source"]]["uri"]
                if uri not in fotos:
                    datos = open(os.path.join(REPO, "public", uri), "rb").read()
                    j["bufferViews"].append({"buffer": 0, "byteOffset": len(binb), "byteLength": len(datos)})
                    binb.extend(datos)
                    j["images"].append({"name": os.path.splitext(os.path.basename(uri))[0], "mimeType": "image/png", "bufferView": len(j["bufferViews"]) - 1})
                    j["textures"].append({"sampler": 0, "source": len(j["images"]) - 1})
                    fotos[uri] = len(j["textures"]) - 1
                t["index"] = fotos[uri]
            j["materials"].append(mat)
    return j, bytes(binb)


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
        out.setdefault(RENOMBRE.get(n, n), []).append((P[c], N[c], q.clip(0, 1), col[c], np.arange(len(c)).reshape(-1, 3)))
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


def choques(mallas, sendas=None):
    """What the views may not show (as sab006.py's): something hard in the way of a ramp or a stair, from the feet to a
    head's height over it. Prints each and returns how many; exportar stops if there are any."""
    import numpy as np
    P = ci.puntos_de(list(mallas), 90)
    n = 0
    for s, (pts, ancho, _) in ci.SENDAS.items():
        if sendas and s not in sendas:
            continue
        for p, q in zip(pts, pts[1:]):
            L = math.hypot(q.x - p.x, q.y - p.y)
            if L < 0.3:
                continue
            ux, uy = (q.x - p.x) / L, (q.y - p.y) / L
            t = ((P[:, 0] - p.x) * ux + (P[:, 1] - p.y) * uy) / L
            lat = np.abs((P[:, 0] - p.x) * uy - (P[:, 1] - p.y) * ux)
            h = P[:, 2] - (p.z + ci.PISO_M + (q.z - p.z) * t)
            malo = (t > 0.02) & (t < 0.98) & (lat < ancho / 2 - 0.4) & (h > 0.75) & (h < 2.2)
            if malo.any():
                n += 1
                print("CHOQUE", s, "de", [round(v, 1) for v in p], "a", [round(v, 1) for v in q], ":", int(malo.sum()), "puntos, hacia", P[malo].mean(0).round(1).tolist(), flush=True)
    # Clear round the mini Commander (the spiral ramp went through it): no way of the building (its ramp with its
    # rails) passes within its branches' reach (2,2 m) below its top (5,8 m over the reception) and a head over it; and no
    # hard point from just over its top to 7 m.
    c = polar(MINI[0], RAD(MINI[1]), H(18) + ci.PISO_M)
    for s, (pts, ancho, _) in ci.SENDAS.items():
        for p, q in zip(pts, pts[1:]):
            for t in np.linspace(0, 1, 9):
                v = p.lerp(q, t)
                if math.hypot(v.x - c.x, v.y - c.y) < ancho / 2 + 0.2 + 2.2 and c.z - 2.2 < v.z + ci.PISO_M < c.z + 5.8:
                    n += 1
                    print("CHOQUE", s, "junto al mini Comandante en", [round(v.x, 1), round(v.y, 1), round(v.z, 1)], flush=True)
                    break
            else:
                continue
            break
    malo = (np.hypot(P[:, 0] - c.x, P[:, 1] - c.y) < 2.2) & (P[:, 2] > c.z + 5.8) & (P[:, 2] < c.z + 7.0)
    if malo.any():
        n += 1
        print("CHOQUE sobre el mini Comandante:", int(malo.sum()), "puntos, hacia", P[malo].mean(0).round(1).tolist(), flush=True)
    n += choques_muebles(mallas)
    print("CHOQUES", n, flush=True)
    return n


def choques_muebles(mallas, holgura=0.12):
    """The reception's furniture (when it was built): no piece within holgura of another, of the building (the posts
    of the sails and the arcade, the rails, the trunk) or of the opening, and none on a way where it reaches the deck,
    from 8 cm over the floor to 2 m."""
    import numpy as np
    if not PIEZAS or not RECEPCION:
        return 0
    m, f_ini = RECEPCION
    z = H(18) + ci.PISO_M
    banda = [(z + 0.08, z + 4.8)]  # up to the top of the desk's arch: the sails' canvas comes down to about 3 m

    class Trozo:
        def __init__(self, v, f, mat):
            self.v, self.f, self.mat = v, f, mat

    def puntos(trozos):
        try:
            P = ci.puntos_de(trozos, 90, banda)
        except ValueError:  # nothing hard in the band
            return np.zeros((0, 3), np.float32)
        return P[np.hypot(P[:, 0], P[:, 1]) < 15.5]

    suyas = set()
    for _, f0, f1 in PIEZAS:
        suyas.update(range(f0, f1))
    resto = [i for i in range(len(m.f)) if i not in suyas]
    fijo = [Trozo(m.v, [m.f[i] for i in resto], [m.mat[i] for i in resto])] + [x for x in mallas if x is not m]
    F = puntos(fijo)
    piezas = [(nombre, puntos([Trozo(m.v, m.f[f0:f1], m.mat[f0:f1])])) for nombre, f0, f1 in PIEZAS]

    def cerca(A, B):
        if not len(A) or not len(B):
            return None
        lo, hi = A.min(0) - holgura, A.max(0) + holgura
        B = B[((B >= lo) & (B <= hi)).all(1)]
        # The other's points in chunks small enough for the piece (never thinning the piece: thinned, a post through it
        # fell between its points and the clash went unseen).
        trozo = max(1, min(4000, int(2e7 // len(A))))
        for k in range(0, len(B), trozo):
            d = np.linalg.norm(A[:, None, :2] - B[None, k:k + trozo, :2], axis=2)
            dz = np.abs(A[:, None, 2] - B[None, k:k + trozo, 2])
            malo = (d < holgura) & (dz < holgura)
            if malo.any():
                i, j = np.argwhere(malo)[0]
                return B[k + j]
        return None

    n = 0
    r0, r1, a0, a1 = HUECO
    for i, (nombre, A) in enumerate(piezas):
        q = cerca(A, F)
        if q is not None:
            n += 1
            print("CHOQUE mueble", nombre, "con el edificio hacia", [round(float(v), 1) for v in q], flush=True)
        r, t = np.hypot(A[:, 0], A[:, 1]), np.degrees(np.arctan2(A[:, 1], A[:, 0]))
        if ((r > r0 - 0.4) & (r < r1 + 0.4) & (t > a0 - 2) & (t < a1 + 2)).any():
            n += 1
            print("CHOQUE mueble", nombre, "sobre el hueco del mini Comandante", flush=True)
        for s, (pts, ancho, _) in ci.SENDAS.items():
            for p, q_ in zip(pts, pts[1:]):
                L = math.hypot(q_.x - p.x, q_.y - p.y)
                if L < 0.3 or max(p.z, q_.z) + ci.PISO_M < z - 2.0 or min(p.z, q_.z) + ci.PISO_M > z + 2.0:
                    continue
                ux, uy = (q_.x - p.x) / L, (q_.y - p.y) / L
                t_ = ((A[:, 0] - p.x) * ux + (A[:, 1] - p.y) * uy) / L
                lat = np.abs((A[:, 0] - p.x) * uy - (A[:, 1] - p.y) * ux)
                h = A[:, 2] - (p.z + ci.PISO_M + (q_.z - p.z) * np.clip(t_, 0, 1))
                if ((t_ > -0.02) & (t_ < 1.02) & (lat < ancho / 2) & (h > -0.1) & (h < 2.0)).any():
                    n += 1
                    print("CHOQUE mueble", nombre, "en la senda", s, flush=True)
                    break
            else:
                continue
            break
        for otro, B in piezas[i + 1:]:
            q = cerca(A, B)
            if q is not None:
                n += 1
                print("CHOQUE mueble", nombre, "con", otro, "hacia", [round(float(v), 1) for v in q], flush=True)
    return n


# What SAB-002 changes against the school, which exportar checks; the school's own ways keep the clashes they have
# (docs/edificios-arbol/sab002-revision.md lists them).
SENDAS_NUEVAS = ("entrada", "escalinata", "a-lucernario", "al-observatorio", "a-estudio", "galeria", "a-velas", "a-quimica")


def exportar(carpeta):
    """SAB-002_LOD0/1/2.glb in carpeta, for sab002_juego.py; and its walk plan, src/modules/lengai/data/sab002-plano.ts."""
    os.makedirs(carpeta, exist_ok=True)
    fuente = _con_fotos(_fuente())
    mallas, muebles = {}, {}
    for g in ci.GRUPOS:
        n = len(ci.levantar(g, muebles=False).f)
        mallas[g] = ci.levantar(g)
        poner_materias(mallas[g])
        muebles[g] = n  # its faces from here on are furniture
    for g, m in mallas.items():
        print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
    if choques(mallas.values(), SENDAS_NUEVAS):
        sys.exit("SAB-002: hay choques; no se exporta")
    for L in range(3):
        # Each group in up to four nodes, for sab002_juego.py: what is built, «*arbol» its living tree, «*mueble» its furniture (of a closed room, only
        # inside it) and «*fuera» what is drawn only from outside.
        nodos = []
        for g, m in mallas.items():
            a0, a1 = getattr(m, "arbol", (0, 0))
            nodos.append((f"SAB-002 | {g} | LOD{L}", _datos(m.objeto(L=L, filtro=lambda i: i < muebles[g] and not a0 <= i < a1))))
            if a1:
                nodos.append((f"SAB-002 | {g}*arbol | LOD{L}", _datos(m.objeto(L=L, filtro=lambda i: a0 <= i < a1))))
            if muebles[g] < len(m.f):
                nodos.append((f"SAB-002 | {g}*mueble | LOD{L}", _datos(m.objeto(L=L, filtro=lambda i: i >= muebles[g]))))
        for g, ks in (("izquierda", ("quimica", "biologia")), ("derecha", ("fisica",)), ("biblioteca", ("biblioteca",))):
            m = Malla(f"vista-{g}", 7)
            for k in ks:
                vista_sala(m, k)
            nodos.append((f"SAB-002 | {g}*fuera | LOD{L}", _datos(m.objeto(L=L))))
        _escribir(os.path.join(carpeta, f"SAB-002_LOD{L}.glb"), nodos, fuente)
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
            elif v in VISTAS_PROPIAS:  # (eye, middle, lens: a close look of its own)
                ojo, c, lente = VISTAS_PROPIAS[v]
                foto(ruta, None, c, 15.36, 10.24, 1024, ojo, lente)
            else:  # the school's views, after its sheets
                hoja, hacia, caja_px, (w, h), c, *ojo = ci.VISTAS[v]
                foto(ruta, None, c, w, h, 620, ojo[0], ojo[1]) if hacia == "persp" else foto(ruta, hacia, c, w, h, 620)
            print("VISTA", v, flush=True)
    elif modo == "paso":
        os.makedirs(resto[0], exist_ok=True)
        for g in (resto[1].split(",") if len(resto) > 1 else ci.GRUPOS):
            m = ci.levantar(g)
            for k in ci.MUEBLES.get(g, ()):
                if k in PUERTAS_SALA:
                    paso_sala(m, k, resto[0])
    elif modo == "choques":
        choques([ci.levantar(g) for g in (resto[0].split(",") if resto else ci.GRUPOS)], resto[1].split(",") if len(resto) > 1 else None)
    elif modo == "exportar":
        exportar(resto[0])
