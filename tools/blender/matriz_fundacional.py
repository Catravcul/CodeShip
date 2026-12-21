# The savanna's third tree-building, «SAB-003 — Núcleo del Santuario: Matriz Fundacional», rebuilt (2026-12-21) from
# its ORIGINAL concept image (docs/design/referencias/matriz-fundacional/original.jpg), which Berón's dossier V2.0 puts
# over the numbered sheets: «Decisiones explícitas y modelo aprobado > concepto original > documentos maestros vigentes >
# láminas ilustrativas» (dossier-v2.md). Its explicit numbers rule over the picture's: 260 x 200 x 180 m; A in the
# middle (0, 0), B and C 30 m behind it (-85, 30) and (85, 30); trunks A 22–26 m and B/C 16–20 m across, roots 30 / 25 m;
# the round hall on a Ø 60 m deck, its glass Ø 48 m and 28 m high, at N4 (96–120 m); side decks Ø 35–45 m, pods Ø 24–32 m;
# bridges 6–8 m wide with 45–55 m under them, and no others; captors Ø 40–55 m; B and C 135–145 m high.
# Everything else is the picture's, measured on it section by section and checked with the same view (vista «original»).
#
#   python3 tools/blender/matriz_fundacional.py -- exportar public/modelos/matriz-fundacional.glb.gz src/modules/lengai/data/matriz-plano.ts
#   python3 tools/blender/matriz_fundacional.py -- vistas <out dir> [original,frontal,...] [groups]
#
# Plan: metres, x east, y north, its front to the south (-y); 0 is the foot of the central tree A.
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *
from mobiliario_escuela import BRONCE, MARFIL, ORO, bancal, cama, estanteria, mesa, mesa_redonda, puesto, silla
from centro_intelectual import anillo, lampara_cian, nervio, nivelar, pretil

BLANDO.update({PENDON, CIAN, AGUA, INTERIOR})
TILE.setdefault(AGUA, 4.0)
TILE.setdefault(CIAN, 1.0)
TILE.setdefault(METAL, 1.0)
TILE.setdefault(COLOR, 1.0)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "matriz-fundacional")
RAD = math.radians
CANTO = (0.86, 0.64, 0.34)  # the picture's honey-gold wood of rims and ribs
AZUL = (0.12, 0.25, 0.6)  # the captors' photovoltaic petals
CORTEZA_CLARA = (1.0, 0.88, 0.7)  # its pale fig bark (on the paler photograph «ficus»)


def suave(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def vuelta(a):
    """An angle brought to (-pi, pi]."""
    return (a + math.pi) % TAU - math.pi


# ── The trees ────────────────────────────────────────────────────────────────────────────────────────────────────────
# Each trunk is a lattice of stems twisting both ways round a hollow middle (the picture's intertwined figs): its foot
# on the plan, the stems' distance from the axis at each height (A is an hourglass: wide roots, a waist at 33 m, a vase
# opening under the round hall), how many and how thick.

EJE = {"A": (0.0, 0.0), "B": (-110.0, 30.0), "C": (110.0, 30.0)}  # B and C stand straight under their crowns (Berón: «se ven torcidos… mueve sus bases»)
# B and C lean out as they rise (the picture's side decks reach out past their feet): their axis from 45 m up.
EJE_ALTO = {"A": (0.0, 0.0), "B": (-110.0, 30.0), "C": (110.0, 30.0)}
LEAN = (20.0, 48.0)
PERFIL = {
    # the picture's hollow hourglass: a 40 m waist, as wide as the ring at the bridges and a vase up to the hall's saucer
    "A": [(-1, 22.5), (2, 21.5), (8, 20.0), (18, 18.6), (30, 18.0), (40, 18.2), (50, 19.6), (56, 21.6), (60, 23.0), (64, 24.6), (68, 26.4), (72, 28.6), (76, 30.6), (80, 32.2), (82, 33.0)],
    "B": [(-1, 13.5), (2, 11.5), (6, 10.1), (14, 9.2), (30, 8.4), (46, 8.6), (60, 9.0), (67, 9.0), (74, 10.5), (80, 11.8), (86, 10.6), (94, 9.4), (118, 7.0)],
}
PERFIL["C"] = PERFIL["B"]
TALLOS = {"A": (20, 1.6, 0.5), "B": (12, 1.6, 0.45), "C": (12, 1.6, 0.45)}  # stems, their radius, the two layers apart
# How fast they twist, rad/m: A's two families cross four times between the ground and the ring (each a pair spacing,
# TAU/10, apart), so at both the lattice leaves its doorways where the bridges, the waterfall and the way in are.
GIRO = {"A": 4 * (TAU / 10) / (2 * 62.0), "B": 0.014, "C": 0.014}
PUERTA_A = RAD(306)  # where one goes into A's trunk from its ring of bridges (the stems cross away from it there)
Z_ANILLO = 60.0  # A's ring of bridges
AGUA_R = 26.0  # the waterfall runs down A's front this far from its axis, just outside its stems
RAIZ = {"A": 40.0, "B": 30.0, "C": 30.0}
POD_ANG = {"B": RAD(-62), "C": RAD(-118)}  # where B's and C's hanging pods are, from their axis: in front, towards A
POD_D = 19.5


def radio_perfil(cual, z):
    P = PERFIL[cual]
    if z <= P[0][0]:
        return P[0][1]
    for (z0, r0), (z1, r1) in zip(P, P[1:]):
        if z <= z1:
            t = (z - z0) / (z1 - z0)
            return r0 + (r1 - r0) * (t * t * (3 - 2 * t))
    return P[-1][1]


def tallo(cual, i, z):
    """Stem i of a trunk at height z: the two families twist opposite ways, one a little outside the other; A's cross at
    the ring's height in pairs, leaving a doorway between every two, and bulge out round the water in front."""
    n, g, capa = TALLOS[cual]
    h = n // 2
    s = 1 if i % 2 == 0 else -1
    k = i // 2
    if cual == "A":
        a = PUERTA_A + TAU / h * (k + 0.5) + s * GIRO["A"] * (z - Z_ANILLO - 2.0)
    else:
        a = TAU / h * (k + 0.5) + (0.3 if cual == "C" else 0) + s * GIRO[cual] * z
    r = radio_perfil(cual, z) + s * capa
    w_ = libre(z)  # the picture's stems wander and swell, away from the ring's and the landings' doorways
    r += 1.3 * w_ * math.sin(0.13 * z + 1.7 * i)
    a += 0.09 * w_ * math.sin(0.09 * z + 2.3 * i)
    if cual == "A":
        d = abs(vuelta(a + math.pi / 2))
        w = suave(52.0, 57.0, z) * (1 - suave(RAD(22), RAD(34), d))  # behind the waterfall as the vase opens
        r -= max(0.0, r - (AGUA_R - 2.8)) * w
    else:  # no flare towards the pod that hangs under the deck
        cerca = 1 - suave(RAD(25), RAD(45), abs(vuelta(a - POD_ANG[cual])))
        r -= (r - radio_perfil(cual, 30) - s * capa) * cerca * suave(67, 71, z)
    x, y = eje_en(cual, z)
    return Vector((x + r * math.cos(a), y + r * math.sin(a), z)), a


def libre(z):
    """How free a stem is to wander at height z: not between 44 and 76 m, where the decks and their doors are, nor at
    its foot (where A's first stair starts)."""
    return min(1.0, 1 - suave(44.0, 49.0, z) + suave(70.0, 76.0, z)) * suave(1.0, 6.0, z)


def grosor(i):
    """Each stem's own thickness, in [-1, 1]."""
    return math.sin(i * 12.9898) * 0.5 + math.sin(i * 4.1414 + 1) * 0.5


def eje_en(cual, z):
    t = suave(*LEAN, z)
    (x0, y0), (x1, y1) = EJE[cual], EJE_ALTO[cual]
    return x0 + (x1 - x0) * t, y0 + (y1 - y0) * t


def tallos_de(m, cual):
    n, g, capa = TALLOS[cual]
    alto = PERFIL[cual][-1][0]
    if cual == "A":  # the cyan veins of its bioactive wood up the flare (the picture's glowing lines under the hall)
        for i in range(n):
            pts = []
            for z in range(round(Z_ANILLO) + 5, round(PERFIL["A"][-1][0]) + 1, 2):
                p, a = tallo("A", i, z)
                pts.append(p + polar(g * 0.98, a + 0.35 * (1 if i % 2 else -1)))
            tubo(m, pts, 0.12, CIAN, 4, col=(0.8, 1, 1))
    # the teal water rising up the hollow inside the stems (the picture's «árbol de agua»), over a walker's head
    zs = [6.0 + 4 * j for j in range(11)] if cual == "A" else [4.0 + 4 * j for j in range(11)]
    anillos = []
    for z in zs:
        x, y = eje_en(cual, z)
        r = radio_perfil(cual, z) - (2.6 if cual == "A" else 2.3)
        anillos.append([Vector((x + r * math.cos(TAU * i / 32), y + r * math.sin(TAU * i / 32), z)) for i in range(32)])
    b = len(m.nivel)
    for A_, B_ in zip(anillos, anillos[1:]):
        for i in range(32):
            j = (i + 1) % 32
            m.add([A_[i], A_[j], B_[j], B_[i]], [(0, 1, 2, 3)], AGUA, (0.16, 0.46, 0.52), fija=True)
    nivelar(m, b, (0, 1, 2))
    for i in range(90 if cual == "A" else 40):  # its glowing drops
        z = m.rng.uniform(zs[0], zs[-1])
        x, y = eje_en(cual, z)
        bola(m, Vector((x, y, 0)) + polar(radio_perfil(cual, z) - (2.7 if cual == "A" else 2.4), m.rng.random() * TAU, z), 0.35, 6, 4, mat=CIAN, col=(0.7, 1, 1))
    for i in range(n):
        zs = [-1.0] + [float(z) for z in range(1, round(alto) + 1, 2)]
        pts = [tallo(cual, i, z)[0] for z in zs]
        rr = [g * (1.15 if z < 3 else 1.0) * (1 + 0.25 * grosor(i) * libre(z)) for z in zs]
        rama(m, pts, rr, 9, FICUS, m.var(CORTEZA_CLARA, 0.06), lobulos=3, hondo=0.08, nivel=(0, 1))
        rama(m, pts[::3] + pts[-1:], rr[::3] + rr[-1:], 6, FICUS, CORTEZA_CLARA, nivel=(2,))


def hebras_de(m, cual):
    """The picture's rich weave (Berón: «un entrelazado de muchas maderas, de modo que casi oculta por completo su agua
    interior»): thin stems wandering over and between the big ones, each its own way round, clear of the ring of
    bridges and of the way in at the foot (they start overhead and leave the ring's height to the big stems)."""
    n, g, capa = TALLOS[cual]
    tramos = [(4.0, 56.0), (64.0, 81.0)] if cual == "A" else [(3.0, 46.0)]
    k = 48 if cual == "A" else 18
    for z0, z1 in tramos:
        for i in range(k if z0 < 10 else k // 2):
            a0 = m.rng.random() * TAU
            giro = m.rng.uniform(0.012, 0.035) * (1 if i % 2 else -1)
            f, fase = m.rng.uniform(0.08, 0.2), m.rng.random() * TAU
            gr = m.rng.uniform(0.45, 1.05)
            dr = m.rng.uniform(-0.6, 0.9)
            pts, rr = [], []
            for j in range(round((z1 - z0) / 2) + 1):
                z = z0 + (z1 - z0) * j / round((z1 - z0) / 2)
                a = a0 + giro * (z - z0) + 0.08 * math.sin(f * z + fase)
                r = radio_perfil(cual, z) + dr + 0.5 * math.sin(f * 1.7 * z + fase)
                if cual == "A":  # behind the waterfall, as the big stems
                    d = abs(vuelta(a + math.pi / 2))
                    w = suave(52.0, 57.0, z) * (1 - suave(RAD(22), RAD(34), d))
                    r -= max(0.0, r - (AGUA_R - 2.8)) * w
                x, y = eje_en(cual, z)
                pts.append(Vector((x + r * math.cos(a), y + r * math.sin(a), z)))
                e = min(1.0, (z - z0) / 4, (z1 - z) / 4)  # they taper into the big stems at both ends
                rr.append(gr * (0.35 + 0.65 * max(0.0, e)))
            rama(m, pts, rr, 7, FICUS, m.var(CORTEZA_CLARA, 0.08), nivel=(0, 1) if gr > 0.7 else (0,))
            for j in range(2, len(pts) - 2, 5):  # the picture's little lights along the wood
                bola(m, pts[j] + (pts[j] - Vector((*eje_en(cual, pts[j].z), pts[j].z))).normalized() * (rr[j] + 0.1), 0.16, 5, 3, mat=LUZ, col=(1.0, 0.9, 0.7))


def raices_de(m, cual, libres=()):
    """The picture's great buttress roots: out of the stems' gaps from a fifth of the trunk's height up, swelling as they
    come down, arching over the grass and spreading far round it (most of the base's width), splitting as they go;
    low where a stair winds round the trunk and none in the sectors left free."""
    x, y = EJE[cual]
    base = Vector((x, y, 0))
    r0 = radio_perfil(cual, 2)
    n = 15 if cual == "A" else 11
    for i in range(n):
        a = TAU * (i + 0.5) / n + m.rng.uniform(-0.12, 0.12)
        if any(abs(vuelta(a - c)) < w for c, w in libres):
            continue
        L = RAIZ[cual] * m.rng.uniform(1.12, 1.38)
        g = TALLOS[cual][1] * m.rng.uniform(1.25, 1.75)
        sube = min(r0, 14.0) * m.rng.uniform(1.5, 2.4)
        b = a + m.rng.uniform(-0.2, 0.2)
        arco = m.rng.uniform(1.0, 3.2)
        # a bell: hugging the trunk high up, flaring ever faster as it comes down, then arching over the grass
        pts = [base + polar(radio_perfil(cual, sube) * 0.95, a, sube), base + polar(radio_perfil(cual, sube * 0.6) * 1.05 + 0.05 * (L - r0), a, sube * 0.6),
               base + polar(r0 + (L - r0) * 0.22, b, sube * 0.32), base + polar(r0 + (L - r0) * 0.45, b, max(sube * 0.13, arco + 1)),
               base + polar(r0 + (L - r0) * 0.75, b + 0.04, 0.5 + arco * 0.4), base + polar(L, b + 0.08, -1.2)]
        rama(m, pts, [g * 0.9, g * 1.2, g * 1.35, g * 1.0, g * 0.65, g * 0.3], 9, FICUS, m.var(CORTEZA_CLARA, 0.06), lobulos=3, hondo=0.08, nivel=(0, 1, 2))
        for j in range(3):  # the smaller roots it splits into
            c = pts[3].lerp(pts[4], 0.15 + 0.3 * j)
            e = b + (-0.3, 0.3, -0.15)[j]
            rama(m, [c, c + polar(L * 0.16, e, -0.1), c + polar(L * 0.3, e + 0.1 * (1 if j % 2 else -1), -1.2)], [g * 0.55, g * 0.35, g * 0.15], 6, FICUS, CORTEZA_CLARA, nivel=(0, 1))


def nucleo_A(m):
    """A's bioactive core up its hollow middle (S06: «núcleo del árbol luminoso»): a glass column with cyan veins."""
    with m.con(Matrix.Translation((0, 0, 0))):
        torno(m, (0, 0, 0), [(2.6, 0), (2.4, 2), (2.2, 40), (2.2, PISOS["A-n4"]["z"] - 0.4)], 16, VIDRIO, (0.75, 0.95, 1.0))
    for i in range(8):
        a0 = TAU * i / 8
        tubo(m, [polar(2.0, a0 + z * 0.04, z) for z in range(0, round(PISOS["A-n4"]["z"]), 3)], 0.16, CIAN, 5, col=(0.75, 1, 1))


def cascada_A(m):
    """The water falling from under the round hall down A's front, outside its stems (and round the ring's well), into
    the first basin at its foot: three ribbons of white water and the spray where it lands."""
    zt = PISOS["A-n4"]["z"] - 2.0
    b = len(m.nivel)
    for dx, w, dr, luz in ((0.0, 1.0, -0.2, 1.0), (0.0, 3.4, 0.3, 1.0), (0.3, 2.2, 0.6, 0.95)):  # as thin as the tree of water it falls from
        n = 40
        vs = []
        for i in range(n + 1):
            z = zt - zt * i / n
            ancho = w * (0.8 + 0.5 * (i / n) ** 2)  # it spreads as it falls
            for s_ in (-1, 1):
                vs.append(Vector((dx + s_ * ancho / 2 + 0.2 * math.sin(i * 0.9 + dx), -(AGUA_R + dr) + 0.12 * math.sin(i * 1.3), z)))
        fs = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
        m.add(vs, fs, CIAN if dx == 0 else AGUA, (0.75, 0.95, 1.0) if dx == 0 else (0.85 * luz, 0.97 * luz, 1.0), [[(0, i * 2), (1, i * 2), (1, i * 2 + 2), (0, i * 2 + 2)] for i in range(n)], fija=True)
    nivelar(m, b, (0, 1, 2))
    for i in range(40):  # the spray at its foot
        bola(m, (m.rng.uniform(-4, 4), -AGUA_R - m.rng.uniform(-1, 3), MANANTIAL[0][0][2] + m.rng.uniform(0.2, 1.8)), m.rng.uniform(0.7, 1.5), 8, 5, mat=AGUA, col=(0.94, 0.99, 1.0))


# ── The decks ────────────────────────────────────────────────────────────────────────────────────────────────────────
# id: centre, z, radius, well, what stands on it. The picture's pieces, each measured on it, and the dossier's numbers:
#   «anillo»: an open ring deck round a trunk (A's ring of bridges at 55 m: «altura libre 45–55 m»; B's and C's landings);
#   «sala»: the round hall, Ø 48 m glass and 28 m high on its Ø 60 m deck at N4 (96 m), the glowing tree inside;
#   «capsula»: the four glass pods round it (Ø 30 m decks, Ø 24 m domes; «módulos Ø 24–32 m»), two beside it and two
#     higher behind it, each up its own winding stair from the hall's deck;
#   «colgante»: the glass pod hanging under each side deck, round its trunk;
#   «invernadero»: the side decks (Ø 44 m: «plataformas laterales Ø 35–45 m») with their greenhouse domes round the trunk.
PISOS = {
    "A-n1": {"c": (0.0, 0.0), "z": Z_ANILLO, "R": 20.0, "hueco": 9.4, "tipo": "anillo"},  # inside the vase, the bridges between its stems
    "A-n4": {"c": (0.0, 0.0), "z": 83.0, "R": 36.0, "hueco": 5.4, "tipo": "sala", "Rv": 30.0, "h": 35.0},  # as high as the picture's
    "A-oeste": {"c": (-60.5, 20.0), "z": 85.0, "R": 22.0, "hueco": 0.0, "tipo": "capsula", "Rv": 19.0, "h": 19.0, "uso": "talleres"},
    "A-este": {"c": (60.5, 20.0), "z": 85.0, "R": 22.0, "hueco": 0.0, "tipo": "capsula", "Rv": 19.0, "h": 19.0, "uso": "salud"},
    "A-biblioteca": {"c": (-40.0, 44.0), "z": 121.0, "R": 24.0, "hueco": 0.9, "tipo": "capsula", "Rv": 21.0, "h": 20.0, "uso": "biblioteca"},
    "A-control": {"c": (40.0, 44.0), "z": 121.0, "R": 24.0, "hueco": 0.9, "tipo": "capsula", "Rv": 21.0, "h": 20.0, "uso": "control"},
    "A-biblioteca-pie": {"c": (-40.0, 44.0), "z": 83.0, "R": 4.5, "hueco": 0.9, "tipo": "rellano"},
    "A-control-pie": {"c": (40.0, 44.0), "z": 83.0, "R": 4.5, "hueco": 0.9, "tipo": "rellano"},
}
for _t, _s in (("B", -1), ("C", 1)):
    _c = EJE_ALTO[_t]
    _p = (_c[0] + POD_D * math.cos(POD_ANG[_t]), _c[1] + POD_D * math.sin(POD_ANG[_t]))
    PISOS[f"{_t}-n1"] = {"c": _c, "z": 50.0, "R": 15.5, "hueco": 11.1, "tipo": "anillo"}
    PISOS[f"{_t}-n2"] = {"c": _p, "z": 71.0, "R": 8.5, "hueco": 0.8, "tipo": "colgante", "Rv": 7.8, "h": 7.6, "uso": "cocina" if _t == "B" else "residencia"}
    PISOS[f"{_t}-n3"] = {"c": _c, "z": 86.0, "R": 27.0, "hueco": 11.1, "tipo": "invernadero", "Rv": 24.0, "h": 21.0}

# Bridges: deck to deck (the dossier: «sin puente inferior o lateral adicional sin destino aprobado»).
PUENTES = [("A-n1", "B-n1"), ("A-n1", "C-n1"), ("A-n4", "A-oeste"), ("A-n4", "A-este"), ("A-n4", "A-biblioteca-pie"), ("A-n4", "A-control-pie")]
ANCHO_PUENTE = 7.0

# The winding stairs (the picture draws none; ours): the deck they arrive at, their axis, from z, to z, inner and outer
# radius, their start (plan degrees; None: 30° past where the one before arrived), their slope. They climb anticlockwise.
_ESCALERAS = [
    ("A-n1", EJE["A"], 0.0, Z_ANILLO, 10.5, 14.5, -10, 0.58),  # up A's hollow waist, in through the gap at -18°
    ("A-n4", EJE["A"], Z_ANILLO, PISOS["A-n4"]["z"], 5.2, 9.0, math.degrees(PUERTA_A), 0.55),  # up A's hollow middle
    ("A-biblioteca", PISOS["A-biblioteca"]["c"], 83.0, 121.0, 1.0, 3.6, math.degrees(math.atan2(-44, 40)) + 90, 0.6),
    ("A-control", PISOS["A-control"]["c"], 83.0, 121.0, 1.0, 3.6, math.degrees(math.atan2(-44, -40)) + 90, 0.6),
    # B's and C's: from the bridge's landing round the trunk up into the hanging pod, and up its own post to the deck
    ("B-n2", EJE_ALTO["B"], 50.0, 71.0, 11.3, 14.3, ("fin", 298), 0.44),
    ("B-n3", PISOS["B-n2"]["c"], 71.0, 86.0, 0.8, 2.6, ("fin", 118), 0.6),  # it comes out facing the trunk, inside the greenhouse
    ("C-n2", EJE_ALTO["C"], 50.0, 71.0, 11.3, 14.3, ("fin", 242), 0.238),  # gentle, more than a turn: it starts past the bridge
    ("C-n3", PISOS["C-n2"]["c"], 71.0, 86.0, 0.8, 2.6, ("fin", 62), 0.6),
]


def _cadena():
    out, fin = [], 0.0
    for k, c, z0, z1, r0, r1, a, pend in _ESCALERAS:
        v = (z1 - z0) / (pend * TAU * (r0 + r1) / 2)
        a = fin + RAD(30) if a is None else (RAD(a[1]) - TAU * v if isinstance(a, tuple) else RAD(a))
        fin = a + TAU * v
        out.append((k, c, z0, z1, r0, r1, v, fin))
    return out


CARACOLES = _cadena()
CORTE_ARCO = RAD(40)  # how much of a stair's last turn its deck leaves open over it
# The way into A's trunk from its ring, through the doorway the stems leave, to the foot of the stair up its middle.
SENDAS = [("puerta-A", 2.2, [polar(10.6, PUERTA_A, Z_ANILLO + PISO_M), polar(7.1, PUERTA_A, Z_ANILLO + PISO_M)])]


def centro_de(k):
    P = PISOS[k]
    return Vector((*P["c"], P["z"]))


def corte_de(k):
    """The well a deck leaves where its stair comes up through it, as a sector round the deck's own centre (inner and
    outer radius, from and to angle), or None."""
    for kk, c, z0, z1, r0, r1, v, fin in CARACOLES:
        if kk != k:
            continue
        o = Vector(PISOS[k]["c"])
        pts = [Vector(c) + Vector((r * math.cos(a), r * math.sin(a))) - o for r in (r0, (r0 + r1) / 2, r1) for a in (fin - CORTE_ARCO * j / 8 for j in range(9))]
        if o == Vector(c):
            return (r0 - 0.2, r1 + 0.3, fin - CORTE_ARCO, fin)
        rs = [p.length for p in pts]
        ang = [math.atan2(p.y, p.x) for p in pts]
        a0 = ang[0]
        rel = [vuelta(a - a0) for a in ang]
        f = Vector(c) + Vector((math.cos(fin), math.sin(fin))) * (r0 + r1) / 2 - o
        rf, af = f.length, vuelta(math.atan2(f.y, f.x) - a0)
        # exact (one steps off its top there); the 5th: which side of it the stair comes out by (0, 1: its inner and outer
        # arc; 2, 3: its edges)
        lados = [abs(rf - min(rs)), abs(rf - max(rs)), rf * abs(af - min(rel)), rf * abs(af - max(rel))]
        return (min(rs), max(rs), a0 + min(rel), a0 + max(rel), lados.index(min(lados)))
    return None


def rumbos(k):
    """The plan angles at which a deck's bridges leave it."""
    out = []
    for p, q in PUENTES:
        if k in (p, q):
            a, b = centro_de(k), centro_de(q if k == p else p)
            out.append(math.atan2(b.y - a.y, b.x - a.x))
    return out


def extremos(p, q):
    """A bridge's two ends on its decks' rims (their boards' top)."""
    a, b = centro_de(p), centro_de(q)
    d = (b - a).to_2d().normalized().to_3d()
    return a + d * (PISOS[p]["R"] - 0.6) + Z * PISO_M, b - d * (PISOS[q]["R"] - 0.6) + Z * PISO_M


def pies_de_escalera(k):
    """Where stairs that start on deck k leave it (their foot), as plan angles round the deck's centre, with how wide."""
    o = Vector(PISOS[k]["c"])
    out = []
    for kk, c, z0, z1, r0, r1, v, fin in CARACOLES:
        if abs(z0 - PISOS[k]["z"]) < 0.1 and kk != k and Vector(c) != o:
            p = Vector(c) + Vector((math.cos(fin - TAU * v), math.sin(fin - TAU * v))) * (r0 + r1) / 2 - o
            out.append((math.atan2(p.y, p.x), (r1 + 1.0) / p.length))
    return out


# ── Decks, domes, pods ───────────────────────────────────────────────────────────────────────────────────────────────


def cubierta(m, k, verde=1.0):
    """A deck: boards in rings from its well to the rim (where a stair comes up, left open), the honey-gold saucer under
    it with its ribs, the warm lights along its rim (the picture's glowing edges), the railing (open where a bridge or a
    stair meets it), the green on its rim and the long vines and purple wisteria down from it."""
    P = PISOS[k]
    z, R, ri = P["z"], P["R"], P["hueco"]
    c = centro_de(k)
    corte = corte_de(k)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        radios = sorted({max(ri, 0.3), R - 0.25})
        while any(b - a > 3.4 for a, b in zip(radios, radios[1:])):
            a, b = next((a, b) for a, b in zip(radios, radios[1:]) if b - a > 3.4)
            radios = sorted([*radios, (a + b) / 2])
        for r0, r1 in zip(radios, radios[1:]):
            # the stair's well: the courses it crosses go round the rest of the deck
            if corte and r1 > corte[0] and r0 < corte[1]:
                a0, a1 = corte[3], corte[2] + TAU
            else:
                a0, a1 = 0.0, TAU
            n = max(12, round((a1 - a0) * r1 / 0.55))
            tablas_radiales(m, r0, r1, z + PISO_M, n, 0.05, a0, a1)
            anillo(m, [(r0, z - 0.1), (r1, z - 0.1), (r1, z - 0.4), (r0, z - 0.4)], 36, MADERA, (0.6, 0.48, 0.38), a0, a1, nivel=(0, 1, 2))
        nr = max(48, round(R * 3))
        hondo = min(6.5, 0.2 * R)
        fondo = max(ri + 0.3, R * 0.55)
        sa0, sa1 = (corte[3], corte[2] + TAU) if corte and corte[1] > fondo else (0.0, TAU)
        anillo(m, [(R - 0.3, z + 0.1), (R + 0.2, z - 0.05), (R + 0.25, z - 1.0), (R - 0.6, z - hondo * 0.6), (fondo, z - hondo), (fondo, z - 0.4)], nr, COLOR, CANTO, sa0, sa1, nivel=(0, 1, 2))
        anillo(m, [(R + 0.26, z - 0.25), (R + 0.45, z - 0.5), (R + 0.26, z - 0.8)], nr, LUZ, (1.0, 0.88, 0.6), nivel=(0, 1, 2))
        # the picture's warm-lit undersides: two glowing bands and rows of lamps under the saucer
        bajo = lambda r: z - hondo + (hondo * 0.4) * (r - fondo) / max(0.1, R - 0.6 - fondo) - 0.08
        for f in (0.15, 0.45, 0.78):
            r = fondo + (R - 0.6 - fondo) * f
            anillo(m, [(r - 0.6, bajo(r - 0.6)), (r, bajo(r) - 0.15), (r + 0.6, bajo(r + 0.6))], nr, LUZ, (1.0, 0.8, 0.5), sa0, sa1, nivel=(0, 1, 2))
            k_ = max(8, round(r * 0.9))
            for j in range(k_):
                a = sa0 + (sa1 - sa0) * (j + 0.5) / k_
                bola(m, polar(r, a, bajo(r) - 0.4), 0.45, 6, 4, mat=LUZ, col=(1.0, 0.85, 0.55))
        for i in range(round(R * 0.8)):  # the ribs under the saucer
            a = TAU * (i + 0.5) / round(R * 0.8)
            if sa1 - sa0 < TAU and not (sa0 <= a <= sa1 or sa0 <= a + TAU <= sa1):
                continue
            nervio(m, polar(fondo + 0.2, a, z - hondo - 0.1), polar(R + 0.1, a, z - 1.0), 0.3, CANTO)
        if ri > 0.5:
            anillo(m, [(ri, z + 0.1), (ri + 0.3, z + 0.08), (ri + 0.3, z - 1.2), (ri, z - 1.2)], 48, COLOR, CANTO, nivel=(0, 1, 2))
        if corte:
            for a in (corte[2], corte[3]):
                viga(m, polar(corte[0], a, z - 0.1), polar(corte[1], a, z - 0.1), 0.25, 0.4, mat=COLOR, col=CANTO, testa=False)
            sale = corte[4] if len(corte) > 4 else 3  # a well off the deck's middle is railed round but where its stair comes out
            for lado in range(4 if len(corte) > 4 else 2):
                if lado == sale:
                    continue
                if lado < 2:
                    r = corte[lado] + (0.05 if lado else -0.05)
                    pretil(m, [polar(r, corte[2] + (corte[3] - corte[2]) * i / 10, z + PISO_M) for i in range(11)], 99)
                else:
                    pretil(m, [polar(corte[0] + (corte[1] - corte[0]) * i / 8, corte[lado], z + PISO_M) for i in range(9)], 99)
    huecos = [(a, (ANCHO_PUENTE / 2 + 0.4) / R) for a in rumbos(k)] + pies_de_escalera(k)
    libre = lambda a: all(abs(vuelta(a - h_)) > w for h_, w in huecos)
    nb = round(TAU * R / 0.5)
    run = []
    for i in range(nb + 1):
        if libre(TAU * i / nb):
            run.append(c + polar(R - 0.15, TAU * i / nb, PISO_M))
        else:
            if len(run) > 1:
                pretil(m, run, 4)
            run = []
    if len(run) > 1:
        pretil(m, run, 4)
    if P["tipo"] == "anillo":  # its inner railing, open where its stair comes up and at A's doorway
        dentro = [(PUERTA_A, 1.6 / ri)] if k == "A-n1" else []
        if corte:
            dentro.append(((corte[2] + corte[3]) / 2, (corte[3] - corte[2]) / 2 + 0.02))
        run = []
        nb = round(TAU * ri / 0.5)
        for i in range(nb + 1):
            a = TAU * i / nb
            if all(abs(vuelta(a - h_)) > w for h_, w in dentro):
                run.append(c + polar(ri + 0.15, a, PISO_M))
            else:
                if len(run) > 1:
                    pretil(m, run, 4)
                run = []
        if len(run) > 1:
            pretil(m, run, 4)
    if verde:
        vergel(m, c.to_2d().to_3d(), R + 0.25, z, [h_ for h_, w in huecos], verde, ANCHO_PUENTE)
        for i in range(round(R * 2.0 * verde)):
            a = TAU * (i + m.rng.random()) / round(R * 2.0 * verde)
            if libre(a):
                liana(m, c + polar(R + 0.4, a, -1.2), m.rng.uniform(8, 32 if R > 20 else 18), 2.0, polar(1, a))
                if i % 4 == 0:  # the picture's purple wisteria
                    for j in range(6):
                        ramo(m, c + polar(R + 0.5, a + m.rng.uniform(-0.03, 0.03), -1.5 - j * 0.9), polar(1, a, -0.6), 0.9, mat=GLICINA)


def burbuja(m, c, z, R, h, n=24, aros=(0.22, 0.55), puertas=(), techo=0.0, ancho_puerta=3.0, base=0.9, cada=1):
    """A glass bubble on a deck at z, as the picture's: widest a third of the way up (radius R), narrower at its foot
    (base x R), gold ribs from its foot to the top, gold hoops, a pane in each cell; doorways at the plan angles
    puertas; techo, the radius of an oculus at its top (for a trunk going through)."""
    c = Vector(c).to_2d().to_3d()
    t0 = -math.asin(math.sqrt(max(0.0, 1 - base * base)))  # the angle of its foot on the ellipse
    H = h / (1 - math.sin(t0))
    zc = z - H * math.sin(t0)
    tt = [t0 + (math.pi / 2 - t0) * j / 12 for j in range(13)]
    if techo:
        tt = [t for t in tt if R * math.cos(t) >= techo] + [math.acos(min(1.0, techo / R))]
    P = lambda a, t: c + polar(R * math.cos(t), a, zc + H * math.sin(t))
    g = TAU / n
    pu = {int(((a % TAU) / g)) for a in puertas}
    alto_puerta = 3.0
    tp = next((t for t in tt if zc + H * math.sin(t) - z > alto_puerta), tt[1])
    b = len(m.nivel)
    for i in range(n):
        for t0_, t1_ in zip(tt, tt[1:]):
            if i in pu and t1_ <= tp + 1e-6:
                continue
            m.add([P(i * g, t0_), P((i + 1) * g, t0_), P((i + 1) * g, t1_), P(i * g, t1_)], [(0, 1, 2, 3)], VIDRIO, m.var((0.82, 0.96, 0.98), 0.08), fija=True)
    nivelar(m, b, (0, 1, 2))
    # its painted inside (Berón: «ver lo que yace dentro de las cúpulas pero sin renderizarlas»): a shell just within the
    # glass on which the game draws the room's panorama; the room itself is only loaded when one goes into the tree
    b = len(m.nivel)
    S = lambda a, t: c + polar(R * 0.96 * math.cos(t), a, zc + H * 0.97 * math.sin(t) + 0.03 * H)
    for i in range(n):
        for t0_, t1_ in zip(tt, tt[1:]):
            m.add([S(i * g, t0_), S((i + 1) * g, t0_), S((i + 1) * g, t1_), S(i * g, t1_)], [(0, 1, 2, 3)], INTERIOR, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]], fija=True)
    nivelar(m, b, (0, 1, 2))
    b = len(m.nivel)
    grueso = 0.12 + 0.006 * R
    for i in range(0, n, cada):  # cada: a rib on every cada-th seam (the hall's big panes)
        tubo(m, [P(i * g, t) for t in tt], grueso, METAL, 5, col=ORO)
    for f in aros:
        t = t0 + (math.pi / 2 - t0) * f
        if techo and R * math.cos(t) < techo:
            continue
        tubo(m, [P(TAU * j / (n * 3), t) for j in range(n * 3 + 1)], grueso * 0.9, METAL, 5, col=ORO)
    for i in range(n):  # its foot ring, open at the doorways
        if i not in pu:
            tubo(m, [P(g * (i + j / 3), tt[0]) + Z * 0.1 for j in range(4)], min(grueso * 1.6, 0.4), METAL, 6, col=ORO)
    if techo:
        tubo(m, [P(TAU * j / (n * 3), tt[-1]) for j in range(n * 3 + 1)], grueso * 1.4, METAL, 6, col=ORO)
    nivelar(m, b, (0, 1, 2))
    for i in pu:  # the doorway's gold frame
        for s in (0, 1):
            viga(m, P((i + s) * g, tt[0]), P((i + s) * g, tp), 0.18, 0.18, mat=METAL, col=ORO, testa=False)
        viga(m, P(i * g, tp), P((i + 1) * g, tp), 0.18, 0.22, mat=METAL, col=ORO, testa=False)
    return zc, H


def arbol_de_luz(m, c, z, alto, R):
    """The round hall's tree of water (the picture's glowing tree, S06 «núcleo del árbol luminoso»), as drawn there: a
    short trunk flaring into roots over the pool, and a broad round crown (twice as wide as high) of branching veins
    that end in a net of glowing cells over its dome."""
    c = Vector(c).to_2d().to_3d()
    torno(m, c + Z * z, [(5.2, 0), (5.4, 0.3), (5.4, 0.7), (4.9, 0.75)], 32, COLOR, CANTO)
    torno(m, c + Z * (z + 0.55), [(4.9, 0), (0.01, 0.02)], 32, AGUA, (0.7, 0.95, 1.0))
    ht = alto * 0.46  # the trunk, to where the crown opens
    Hc = alto - ht  # the crown's height over that
    tronco_ = [c + Vector((0, 0, z + 0.5 + ht * k / 5)) for k in range(6)]
    rama(m, tronco_, [2.3, 1.7, 1.5, 1.45, 1.5, 1.7], 12, CIAN, (0.55, 0.95, 1.0))
    for i in range(7):  # its roots over the pool's rim
        a = TAU * i / 7 + 0.3
        rama(m, [c + polar(1.2, a, z + 2.6), c + polar(2.8, a, z + 1.2), c + polar(4.6, a, z + 0.8)], [0.6, 0.4, 0.15], 6, CIAN, (0.6, 1, 1))
    base = tronco_[-1]
    # the crown as the picture draws it: limbs fanning out of the trunk's top in three upright planes (so it reads the
    # same from every side), each forking again and again into fine twigs that end on the crown's round outline
    rnd = random.Random(31)
    tips = []

    def brote(p, ang, plano, largo, r, nivel):
        d = Vector((math.sin(ang) * math.cos(plano), math.sin(ang) * math.sin(plano), math.cos(ang)))
        q = p + d * largo
        # keep it inside the crown's half-ellipsoid
        v = q - base
        e = math.sqrt((v.x ** 2 + v.y ** 2) / R ** 2 + max(0.0, v.z) ** 2 / Hc ** 2)
        if e > 1:
            q = base + v / e
        medio = p.lerp(q, 0.5) + Vector((0, 0, largo * 0.08))
        tubo(m, [p, medio, q], r, CIAN, 5, col=(0.5, 0.85, 0.9) if nivel < 3 else (0.8, 1, 1))
        if nivel == 0 or e > 0.97:
            tips.append(q)
            bola(m, q, max(0.25, r * 1.4), 6, 4, mat=CIAN, col=(0.95, 1, 1))
            return
        hijos = 2 if nivel < 3 else 3
        for h in range(hijos):
            da = (h - (hijos - 1) / 2) * rnd.uniform(0.32, 0.5)
            brote(q, ang + da * (1.25 if ang * da > 0 else 0.8), plano + rnd.uniform(-0.12, 0.12), largo * rnd.uniform(0.62, 0.74), r * 0.68, nivel - 1)

    for k in range(3):
        plano = math.pi / 3 * k + 0.35
        for ang in (-1.2, -0.62, 0.0, 0.62, 1.2):
            brote(base, ang, plano, Hc * 0.34, 0.45, 4)
    # the round outline the twigs meet: rings of light joining nearby tips
    hechos = set()
    for i_, t in enumerate(tips):
        for j_ in sorted(range(len(tips)), key=lambda j: (tips[j] - t).length)[1:3]:
            if (min(i_, j_), max(i_, j_)) in hechos or (tips[j_] - t).length > R * 0.35:
                continue
            hechos.add((min(i_, j_), max(i_, j_)))
            tubo(m, [t, tips[j_]], 0.13, CIAN, 4, col=(0.45, 0.8, 0.85))


def sala_central(m, k):
    """The round hall on A's Ø 72 m deck: its glass bubble Ø 60 m and 39 m high with doors to the pods' bridges and to
    the stairs up to the high pods, the glowing tree in the middle over the pool the waterfall comes from, and the ring of
    seats round it."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    puertas = rumbos(k) + [a for a, w in pies_de_escalera(k)]
    burbuja(m, c, z, P["Rv"], P["h"], n=32, aros=(0.7,), puertas=puertas, base=0.9, cada=2)
    arbol_de_luz(m, c, z, 29.0, 14.5)
    # the deep teal glass behind it, as in the picture (the tree shows against it): over the hall's back half, open at its doors
    zc, H = P["z"] + PISO_M - P["h"] / (1 - math.sin(-math.asin(math.sqrt(1 - 0.81)))) * math.sin(-math.asin(math.sqrt(1 - 0.81))), P["h"] / (1 - math.sin(-math.asin(math.sqrt(1 - 0.81))))
    t0 = -math.asin(math.sqrt(1 - 0.81))
    Q = lambda a, t: c.to_2d().to_3d() + polar(P["Rv"] * 0.9 * math.cos(t), a, zc + H * 0.9 * math.sin(t) + 0.1 * H)
    for i in range(24):
        a0, a1 = RAD(10) + RAD(160) * i / 24, RAD(10) + RAD(160) * (i + 1) / 24
        if any(abs(vuelta((a0 + a1) / 2 - p)) < RAD(9) for p in puertas):
            continue
        for j in range(10):
            t_0, t_1 = t0 + (math.pi / 2 - t0) * j / 10, t0 + (math.pi / 2 - t0) * (j + 1) / 10
            if Q(a0, t_0).z < z + 2.2:  # over one's head: not a wall
                continue
            m.add([Q(a0, t_0), Q(a1, t_0), Q(a1, t_1), Q(a0, t_1)], [(0, 1, 2, 3)], COLOR, (0.03, 0.13, 0.19), fija=True)
    for i in range(18):
        a = TAU * (i + 0.5) / 18
        if any(abs(vuelta(a - p)) < 0.2 for p in puertas):
            continue
        banco(m, c.to_2d().to_3d() + polar(17.0, a, z), a + math.pi / 2, 3.0, tela=(0.36, 0.46, 0.24))
    for i in range(10):
        a = TAU * (i + 0.25) / 10
        if any(abs(vuelta(a - p)) < 0.25 for p in puertas):
            continue
        maceta(m, c.to_2d().to_3d() + polar(P["Rv"] - 3.5, a, z), 1.6, 26)


def capsula(m, k):
    """A glass pod on its deck: the bubble, its gold band, and what it holds (S05: «módulos habitables»)."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    puertas = [a for a in rumbos(k)]
    burbuja(m, c, z, P["Rv"], P["h"], n=20, aros=(0.2, 0.5), puertas=puertas, base=0.94)
    uso = P.get("uso")
    o = c.to_2d().to_3d()
    for f, h, nl in ((0.55, 0.6, 12), (0.82, 0.35, 18)):  # its warm lamps (the picture's lit pods, golden inside)
        for i in range(nl):
            bola(m, o + polar(P["Rv"] * f, TAU * (i + 0.5) / nl, z + P["h"] * h), 0.7, 8, 5, mat=LUZ, col=(1.0, 0.82, 0.5))
    for i in range(24):  # the warm wood lining of its far half, seen through the glass
        a0, a1 = RAD(25) + RAD(130) * i / 24, RAD(25) + RAD(130) * (i + 1) / 24
        if any(abs(vuelta((a0 + a1) / 2 - d)) < 0.25 for d in puertas):
            continue
        r = P["Rv"] - 0.5
        m.add([o + polar(r, a0, z), o + polar(r, a1, z), o + polar(r, a1, z + P["h"] * 0.42), o + polar(r, a0, z + P["h"] * 0.42)], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, (0.98, 0.66, 0.32), fija=True)
    ri = P["hueco"] + 3.2  # round its stair
    if uso == "biblioteca":
        for i in range(16):
            a = TAU * (i + 0.5) / 16
            estanteria(m, o + polar(P["Rv"] * 0.86, a, z), a + math.pi / 2, 2.6, 3.2, 0.4, 6)
        for i in range(6):
            a = TAU * (i + 0.5) / 6
            mesa_redonda(m, o + polar(7.0, a, z), 0.9, 4)
    elif uso == "control":
        for i in range(12):
            a = TAU * (i + 0.5) / 12
            puesto(m, o + polar(7.6, a, z), a + math.pi / 2, 2.2, 0.8, 2)
    elif uso == "talleres":
        for i in range(8):
            a = TAU * (i + 0.5) / 8
            mesa(m, o + polar(7.0, a, z), a + math.pi / 2, 3.0, 1.2, 0.9)
            estanteria(m, o + polar(P["Rv"] * 0.88, a + 0.2, z), a + 0.2 + math.pi / 2, 2.4, 2.6, 0.5, 4, "piezas")
    elif uso == "salud":
        for i in range(8):
            a = TAU * (i + 0.5) / 8
            caja(m, (0, 0, 0), (2.1, 0.95, 0.12), COLOR, (0.95, 0.95, 0.92), M=giro(a, o + polar(8.0, a, z + 0.62)))
            caja(m, (0, 0, 0), (2.1, 0.95, 0.55), METAL, (0.8, 0.82, 0.85), M=giro(a, o + polar(8.0, a, z + 0.28)))
        for i in range(4):
            maceta(m, o + polar(4.2, TAU * i / 4 + 0.4, z), 1.3, 22)
    if P["hueco"]:
        torno(m, o + Z * (P["z"] - 24), [(0.75, 0), (0.75, 24 + P["h"] * 0.3)], 12, METAL, ORO)  # the stair's gold post


CAMAS, ASIENTOS = [], []  # each bed (deck, its foot, mattress height, head angle) and chair (deck, where, height, faces)


def liana(m, p, largo, t, fuera=(0, 0, 0)):
    """The picture's long dark-green vines: dense foliage cards down from p, thinner to the tip, seen from every distance."""
    p, f = Vector(p), Vector(fuera)
    n = max(3, round(largo / (t * 0.45)))
    for i in range(n):
        k = i / n
        o = Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0)) * t * 0.18
        d = f * 0.6 + Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.15))
        g = m.rng.uniform(0.42, 0.62)
        ramo(m, p + o - Z * (largo * k), d, t * (1.0 - 0.5 * k), (g * 0.8, g, g * 0.6), FOLLAJE, (0, 1, 2))
        if i % 4 == 0:
            ramo(m, p + o - Z * (largo * k), d, t * 0.7 * (1.0 - 0.5 * k), (g * 0.8, g, g * 0.6), HIEDRA, (0,))


def colgante_de(m, k):
    """The pod hanging under a side deck round its trunk: a glass drum bulging between its floor and the deck over it,
    under it a honey-gold bowl; inside, round the stair, the tables (B: the kitchen and dining room; C: the rooms)."""
    P = PISOS[k]
    c = centro_de(k).to_2d().to_3d()
    z0, z1 = P["z"] + PISO_M, P["z"] + P["h"]
    Rv = P["Rv"]
    n = 22
    g = TAU / n
    puertas = set()
    alto = z1 - z0
    T = [j / 6 for j in range(7)]
    r_ = lambda t: Rv + 0.9 * math.sin(math.pi * t)
    Pq = lambda a, t: c + polar(r_(t), a, z0 + alto * t)
    b = len(m.nivel)
    for i in range(n):
        for t0, t1 in zip(T, T[1:]):
            m.add([Pq(i * g, t0), Pq((i + 1) * g, t0), Pq((i + 1) * g, t1), Pq(i * g, t1)], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.95, 0.95), 0.08), fija=True)
    nivelar(m, b, (0, 1, 2))
    b = len(m.nivel)
    Sq = lambda a, t: c + polar(r_(t) - 0.35, a, z0 + 0.05 + (alto - 0.15) * t)
    for i in range(n):
        for t0, t1 in zip(T, T[1:]):
            m.add([Sq(i * g, t0), Sq((i + 1) * g, t0), Sq((i + 1) * g, t1), Sq(i * g, t1)], [(0, 1, 2, 3)], INTERIOR, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]], fija=True)
    nivelar(m, b, (0, 1, 2))
    for i in range(n):
        tubo(m, [Pq(i * g, t) for t in T], 0.18, METAL, 5, col=ORO)
    for t in (0.0, 0.5, 1.0):
        tubo(m, [Pq(TAU * j / 66, t) for j in range(67)], 0.24, METAL, 5, col=ORO)
    with m.con(Matrix.Translation(c)):
        anillo(m, [(P["R"], P["z"] + 0.1), (P["R"] - 0.4, P["z"] - 2.2), (P["R"] - 3.0, P["z"] - 4.4), (P["hueco"] + 0.5, P["z"] - 5.2), (P["hueco"] + 0.4, P["z"] - 0.2)], 64, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(P["R"] - 2.4, P["z"] - 4.3), (P["R"] - 2.2, P["z"] - 4.5), (P["R"] - 2.6, P["z"] - 4.6)], 64, LUZ, (1.0, 0.85, 0.55), nivel=(0, 1))
    hacia = math.atan2(*reversed(tuple(Vector(EJE_ALTO[k[0]]) - c.to_2d())))  # towards the trunk: where one comes in
    for i in range(16):  # the warm wood lining of its far half, seen through the glass, open towards the trunk
        a0, a1 = RAD(25) + RAD(130) * i / 16, RAD(25) + RAD(130) * (i + 1) / 16
        if abs(vuelta((a0 + a1) / 2 - hacia)) < 0.6:
            continue
        m.add([c + polar(Rv - 0.4, a0, z0), c + polar(Rv - 0.4, a1, z0), c + polar(Rv - 0.4, a1, z0 + alto * 0.5), c + polar(Rv - 0.4, a0, z0 + alto * 0.5)], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, (0.98, 0.66, 0.32), fija=True)
    if P.get("uso") == "cocina":  # four tables of three round the post, clear of the stair that comes in from the trunk
        for d in (75, 125, 235, 285):
            a = hacia + RAD(d)
            p = c + polar(Rv * 0.68, a, z0)
            mesa_redonda(m, p, 0.75, 0, a0=a)
            for s in range(3):
                u = a + TAU * s / 3
                sp = p + polar(1.05, u)
                silla(m, sp, u + math.pi)
                ASIENTOS.append((k, sp.x, sp.y, z0, u + math.pi))
    else:  # the residence: nine beds, heads to the glass, from one side of the way in to the other
        for j in range(9):
            a = hacia + RAD(60 + 30 * j)
            q = c + polar(Rv - 2.6, a, z0)
            cama(m, q, a, 0.95, CANTO)
            CAMAS.append((k, *(q + polar(0.15, a)).to_2d(), z0 + 0.62, a))
    for i in range(8):
        bola(m, c + polar(Rv * 0.8, TAU * (i + 0.5) / 8, z1 - 1.4), 0.6, 8, 5, mat=LUZ, col=(1.0, 0.8, 0.5))
        bola(m, c + polar(Rv * 0.5, TAU * i / 8, z0 + 2.6), 0.5, 8, 5, mat=LUZ, col=(1.0, 0.8, 0.5))
    torno(m, c + Z * (P["z"] - 4.0), [(0.7, 0), (0.7, 16.0)], 12, METAL, ORO)  # its gold post, hung from the deck


def invernadero(m, k):
    """A side deck's greenhouse dome round its trunk, full of beds of crops and climbing green."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    t = k[0]
    llega = [POD_ANG[t] - RAD(7), POD_ANG[t] + RAD(7)]  # where the pod's stair comes up, under its glass
    burbuja(m, c, z, P["Rv"], P["h"], n=24, aros=(0.2, 0.5, 0.75), puertas=rumbos(k) + [RAD(-90)] + llega, techo=P["hueco"] + 0.3, base=0.92)
    with m.con(Matrix.Translation(c.to_2d().to_3d())):
        for i in range(6):
            a0 = TAU * i / 6 + 0.12
            bancal(m, 14.2, 16.0, a0, a0 + TAU / 6 - 0.24, z, 0.6, 2.2)
    for i in range(round(P["Rv"] * 9)):
        a = m.rng.random() * TAU
        r = m.rng.uniform(13.0, P["Rv"] * 0.92)
        e = m.rng.uniform(1.6, 3.4)
        mata(m, c.to_2d().to_3d() + polar(r, a, z + 0.6), (e, e, e * 2.0), 16, 1.2)


def escalera(m, k):
    """The winding stair that arrives at deck k: treads between its radii, honey-gold strings, railings both sides, and
    its brackets (to the trunk; the pods' ones wind round their gold post)."""
    kk, c, z0, z1, r0, r1, v, fin = next(x for x in CARACOLES if x[0] == k)
    c = Vector(c).to_3d()
    a0 = fin - TAU * v
    H = z1 - z0
    n = round(H / 0.17)
    for i in range(n):
        a = a0 + TAU * v * (i + 0.5) / n
        zz = z0 + H * (i + 1) / n + PISO_M
        w = TAU * v / n * 0.55
        vs = [c + polar(rr, a + s * w, zz + hh) for hh in (-0.08, 0) for rr, s in ((r0, -1), (r1, -1), (r1, 1), (r0, 1))]
        u = m.rng.random()
        cara = [(u, 0.4), (u - 0.1, 2), (u + 0.3, 2), (u + 0.2, 0.4)]
        m.add(vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MADERA, m.var(), [cara[::-1], cara] + [[(u, 0), (u, 1.5), (u + 0.06, 1.5), (u + 0.06, 0)]] * 4, nivel=(0, 1))
    kp = max(8, round(TAU * r1 * v / 0.7))
    for rr in (r0 - 0.05, r1 + 0.05):
        pts = [c + polar(rr, a0 + TAU * v * i / kp, z0 + PISO_M + H * i / kp) for i in range(kp + 1)]
        for p, q in zip(pts, pts[1:]):
            viga(m, p - Z * 0.25, q - Z * 0.25, 0.14, 0.5, mat=COLOR, col=CANTO, testa=False)
        if rr > r0 or r0 > 3:
            pretil(m, [p + Z * 0.08 for p in pts[2:-2]], 6)
    for i in range(0, kp, 6):
        a = a0 + TAU * v * i / kp
        zz = z0 + H * i / kp
        if r0 > 3:
            nervio(m, c + polar(r0 - 1.2, a, zz - 3.0), c + polar(r1, a, zz - 0.4), 0.3, CANTO)


def anillo_puentes(m, k):
    """An open ring deck round a trunk where the bridges meet (A's at 55 m, with the doorway into its trunk)."""
    cubierta(m, k)


def brazos_de(m, k):
    """The limbs that carry a pod round the hall (the picture's pods sit on A's branches, not on posts): out of A's
    flare, the low pods' straight out under them; the high pods' out past the hall deck's rim, either side of its
    bridge, and up under their saucers."""
    P = PISOS[k]
    c = Vector((*P["c"], P["z"]))
    rumbo = math.atan2(c.y, c.x)
    hondo = min(6.5, 0.2 * P["R"])
    for d in (-0.32, 0.0, 0.32) if P["z"] < 110 else (-0.3, 0.3):
        a = rumbo + d
        if P["z"] < 110:
            z0 = Z_ANILLO + 6
            p0 = polar(radio_perfil("A", z0) - 1, a, z0)
            pts = [p0, polar(radio_perfil("A", z0) + 9, a, z0 + 6), c.to_2d().to_3d() + polar(P["R"] * 0.55, a + math.pi + d * 1.6, P["z"] - hondo * 0.9 - 3), c + polar(P["R"] * 0.35, a + math.pi + d * 2, -0.6)]
            pts[2].z = P["z"] - hondo - 2.5
        else:
            p0 = polar(radio_perfil("A", 70) - 1, a, 70)
            pts = [p0, polar(31.0, a, 74), polar(43.0, a + d * 0.2, 90), c + polar(P["R"] * 0.4, a + math.pi + d * 3, -0.6)]
        rama(m, pts, [2.4, 2.0, 1.6, 1.1], 10, FICUS, m.var(CORTEZA_CLARA, 0.05), lobulos=3, hondo=0.08)
        for j in range(3):  # its twigs fanning under the saucer (A's pods)
            e = a + TAU * j / 3 + 0.5
            rama(m, [pts[-1], c + polar(P["R"] * 0.75, e, -hondo * 0.35)], [0.8, 0.4], 6, FICUS, CORTEZA_CLARA, nivel=(0, 1))


def brazos_lado(m, k):
    """B's and C's trunks open like a vase under their greenhouse decks (the picture): limbs from above the stair's top
    out to the saucer's underside, none over the hanging pod and the stair's last turn."""
    t = k[0]
    P = PISOS[k]
    x, y = EJE_ALTO[t]
    o = Vector((x, y, 0))
    hondo = min(6.5, 0.2 * P["R"])
    for i in range(19):
        a = POD_ANG[t] + RAD(50) + (TAU - RAD(100)) * i / 18
        p0 = o + polar(radio_perfil(t, 69) - 0.5, a, 69)
        pts = [p0, o + polar(radio_perfil(t, 69) + 4.5, a + 0.05, 72.0), o + polar(P["R"] * 0.6, a + 0.1, P["z"] - hondo - 1.2), o + polar(P["R"] * 0.82, a + 0.12, P["z"] - hondo * 0.45)]
        rama(m, pts, [3.0, 2.6, 1.9, 1.0], 9, FICUS, m.var(CORTEZA_CLARA, 0.05), lobulos=3, hondo=0.08, nivel=(0, 1, 2))
        if i % 3 == 1:  # and on out past the deck's rim, with vines hanging from them (the picture's side branches)
            q = o + polar(P["R"] + 10, a + 0.2, P["z"] + 1)
            rama(m, [pts[2], o + polar(P["R"] + 1.5, a + 0.13, P["z"] - 3.5), q, o + polar(P["R"] + 16, a + 0.3, P["z"] + 5)], [1.5, 1.3, 1.0, 0.5], 8, FICUS, CORTEZA_CLARA, nivel=(0, 1))
            for j in range(6):
                liana(m, o + polar(P["R"] + 3 + 2.2 * j, a + 0.15 + 0.02 * j, P["z"] - 2.5 + 0.6 * j), m.rng.uniform(5, 18), 1.6)


def g_piso(k):
    def g(m):
        P = PISOS[k]
        t = P["tipo"]
        cubierta(m, k, 0.6 if t == "colgante" else 1.0) if t != "colgante" else None
        if t == "sala":
            sala_central(m, k)
        elif t == "capsula":
            capsula(m, k)
            brazos_de(m, k)
        elif t == "colgante":
            cubierta(m, k, 0.0)
            colgante_de(m, k)
        elif t == "invernadero":
            invernadero(m, k)
            brazos_lado(m, k)
        elif t == "rellano":  # on a limb out of A's flare
            c = centro_de(k)
            p, a = tallo("A", 0, 70)
            p = polar(radio_perfil("A", 70), math.atan2(c.y, c.x), 70)
            rama(m, [p, p.lerp(c, 0.4) + Z * 6, c - Z * 9, c - Z * 2.2], [2.0, 1.6, 1.2, 0.9], 9, FICUS, CORTEZA_CLARA)
        if corte_de(k):
            escalera(m, k)
    return g


# ── Bridges ──────────────────────────────────────────────────────────────────────────────────────────────────────────


def arco_de(p, q):
    """How much a bridge rises in its middle: the picture's long bridges arch over their limbs; the short ones are flat."""
    return 2.2 if (q - p).to_2d().length > 30 else 0.0


def puente_abierto(m, p, q):
    """The picture's open bridges: boards arching gently on the living limb that grows under them out of the far
    tree's trunk, honey-gold edges with their warm lights, railings both sides, vines and wisteria hanging from it."""
    d = q - p
    L = d.length
    u = d.normalized()
    lado = Vector((-u.y, u.x, 0)).normalized()
    w = ANCHO_PUENTE
    arco = arco_de(p, q)
    en = lambda t: p.lerp(q, t) + Z * (4 * arco * t * (1 - t))  # the deck's line (as the plan walks it)
    n = round(L / 0.5)
    for i in range(n):
        a, b = en(i / n), en((i + 1) / n)
        vs = [a - lado * w / 2, b - lado * w / 2, b + lado * w / 2, a + lado * w / 2]
        vs = [v + Z * PISO_M for v in vs] + [v - Z * 0.02 for v in vs]
        uu = m.rng.random()
        m.add(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3)], MADERA, m.var(), [[(uu, 0), (uu + 0.5, 0), (uu + 0.5, w), (uu, w)]] * 2 + [[(0, 0), (0.07, 0), (0.07, 0.4), (0, 0.4)]] * 2, nivel=(0, 1))
    k = 12
    for i in range(k):
        a, b = en(i / k), en((i + 1) / k)
        m.add([a - lado * w / 2 - Z * 0.3, b - lado * w / 2 - Z * 0.3, b + lado * w / 2 - Z * 0.3, a + lado * w / 2 - Z * 0.3], [(0, 1, 2, 3)], MADERA, (0.85, 0.75, 0.6), fija=True, nivel=(2,))
        for s in (-1, 1):
            viga(m, a + lado * (s * (w / 2 + 0.1)) - Z * 0.5, b + lado * (s * (w / 2 + 0.1)) - Z * 0.5, 0.35, 1.1, mat=COLOR, col=CANTO, testa=False)
            viga(m, a + lado * (s * (w / 2 + 0.3)) - Z * 0.8, b + lado * (s * (w / 2 + 0.3)) - Z * 0.8, 0.08, 0.12, mat=LUZ, col=(1.0, 0.85, 0.55), testa=False)
    for s in (-1, 1):
        pretil(m, [en(i / 30) + lado * (s * (w / 2 - 0.15)) + Z * PISO_M for i in range(31)], 5)
    # The limb under it: out of the far tree's trunk a few metres lower, then along under the boards to the near deck.
    k = 14
    pts = [en(i / k) - Z * (1.6 + 5.0 * max(0.0, 1 - i / k / 0.3) ** 2) for i in range(k + 1)]
    pts = [pts[0] - u * 2.5 - Z * 2.0] + pts
    rama(m, pts, [2.4] + [1.6 + 0.9 * max(0.0, 1 - i / k / 0.35) for i in range(k + 1)], 10, FICUS, CORTEZA_CLARA, nivel=(0, 1, 2))
    for i in range(1, k):  # the struts from the limb to the boards
        a = en(i / k)
        for s in (-1, 1):
            nervio(m, pts[i + 1] + lado * (s * 0.6), a + lado * (s * (w / 2 - 0.3)) - Z * 0.5, 0.22, CANTO)
    for i in range(round(L * 1.0)):
        t = m.rng.random()
        s = 1 if m.rng.random() < 0.5 else -1
        liana(m, en(t) + lado * (s * (w / 2 + 0.5)) - Z * 1.0, m.rng.uniform(4, 18), 1.5, lado * s)
    for i in range(round(L * 0.08)):
        t = m.rng.random()
        s = 1 if m.rng.random() < 0.5 else -1
        for j in range(6):
            ramo(m, en(t) + lado * (s * (w / 2 + 0.6)) - Z * (1.2 + j * 0.8), lado * s - Z * 0.5, 0.8, mat=GLICINA)


def g_puentes(m):
    for p, q in PUENTES:
        puente_abierto(m, *extremos(p, q))
    for nombre, ancho, pts in SENDAS:  # the doorway into A
        a, b = Vector(pts[0]), Vector(pts[-1])
        d = (b - a)
        lado = Vector((-d.y, d.x, 0)).normalized()
        m.add([a - lado * ancho / 2, b - lado * ancho / 2, b + lado * ancho / 2, a + lado * ancho / 2], [(0, 1, 2, 3)], MADERA, (0.9, 0.8, 0.65))
        for s in (-1, 1):
            viga(m, a + lado * (s * ancho / 2) - Z * 0.3, b + lado * (s * ancho / 2) - Z * 0.3, 0.2, 0.5, mat=COLOR, col=CANTO, testa=False)
            pretil(m, [a.lerp(b, i / 8) + lado * (s * (ancho / 2 - 0.1)) for i in range(9)], 99)
        for s in (-1, 1):  # its gold arch through the stems
            arco = [b.lerp(a, 0.35) + lado * (s * 1.4) + Z * (3.4 * math.sin(math.pi * f / 8)) for f in range(9)]
        tubo(m, [b.lerp(a, 0.35) + lado * (1.5 * math.cos(math.pi * f / 10)) + Z * (2.6 + 0.9 * math.sin(math.pi * f / 10)) for f in range(11)], 0.14, METAL, 5, col=ORO)


# ── Crowns and captors ───────────────────────────────────────────────────────────────────────────────────────────────
# The crowns (S03 «copas tipo acacia, extendidas y estratificadas»): tiers of flat boughs, (centre, radii). A: Ø 120 m
# up to 180 m (the dossier), its top tier over the butterfly captor and two lower tiers out to its sides, as drawn;
# B and C: Ø ~80 m (inside the 260 m envelope), under their captors (135–145 m).
# Fitted on the picture (its camera, calibrated): A's crown one great dome up to ~200 m and ~180 m across; B's and C's
# ~85 m across between 115 and 142 m, under their captors.
_arriba = [((x, (32 if abs(x) < 8 else 8 + 18 * (i % 2)), 187 - 0.0065 * x * x + 1.5 * math.cos(i)), (18, 16, 9)) for i, x in enumerate((-51, -34, -17, 0, 17, 34, 51))]
# A's crown is one great dome (the picture): the top over the butterfly, a ring of boughs round it lower down at its
# sides and back, and the lowest drooping at its edges over the pods; none in front of the butterfly.
COPAS = {
    "A": _arriba + [((0, 30, 186), (30, 22, 9)), ((-64, 12, 160), (17, 14, 8)), ((64, 12, 160), (17, 14, 8)), ((-62, 42, 166), (20, 15, 9)), ((62, 42, 166), (20, 15, 9)),
                    ((-33, 52, 174), (20, 13, 9)), ((33, 52, 174), (20, 13, 9)), ((0, 56, 176), (22, 13, 9)), ((-72, 26, 146), (14, 12, 7)), ((72, 26, 146), (14, 12, 7)),
                    ((-64, 0, 146), (14, 12, 7)), ((64, 0, 146), (14, 12, 7)), ((-44, 34, 156), (18, 13, 8)), ((44, 34, 156), (18, 13, 8)),
                    # the leaves behind the pods (the picture shows no sky between them)
                    ((-62, 66, 138), (22, 13, 10)), ((62, 66, 138), (22, 13, 10)), ((-22, 66, 146), (22, 13, 10)), ((22, 66, 146), (22, 13, 10)),
                    ((-74, 40, 132), (14, 12, 8)), ((74, 40, 132), (14, 12, 8)), ((-58, 62, 112), (18, 12, 9)), ((58, 62, 112), (18, 12, 9)),
                    ((-82, 56, 106), (14, 11, 8)), ((82, 56, 106), (14, 11, 8)),
                    # between its tiers, so it reads as one dome
                    ((-46, 26, 174), (18, 15, 9)), ((46, 26, 174), (18, 15, 9)), ((-74, 30, 164), (14, 12, 8)), ((74, 30, 164), (14, 12, 8))],
}
# fitted to the picture's outline (overlay): pulled in at the sides and down a little
COPAS["A"] = [((x * (0.92 if abs(x) > 40 else 1.0), y, z - 4), r) for (x, y, z), r in COPAS["A"]]
for _t, _s in (("B", -1), ("C", 1)):
    x, y = EJE_ALTO[_t]
    x += -_s * 6  # the picture's side crowns lean back towards A over the decks
    # under the captor's dish: low in front (where it dips), high behind
    COPAS[_t] = [((x + 30 * math.cos(a_), y + 24 * math.sin(a_), 122 + 9 * math.sin(a_)), (18, 15, 8)) for a_ in (TAU * j / 8 + 0.2 for j in range(8))] + [
        ((x, y + 16, 133), (20, 12, 8)), ((x + _s * 34, y + 6, 118), (11, 10, 6)), ((x - _s * 16, y + 32, 124), (13, 11, 7)),
        ((x + 30, y + 10, 132), (14, 12, 8)), ((x - 30, y + 10, 132), (14, 12, 8)), ((x + 13, y + 28, 138), (15, 12, 8)), ((x - 13, y + 28, 138), (15, 12, 8))]
# The captors: hub, how far its petals reach, their tilt to the south (the picture shows their blue faces), its stalk's foot.
CAPTADOR_A = {"cubo": (0.0, 12.0, 161.0), "largo": 46.0, "ancho": 24.0, "sube": 7.0, "inclina": RAD(58), "pie": (0.0, 14.0, 136.0)}
CAPTADORES = {t: {"cubo": (EJE_ALTO[t][0] * 0.9, EJE_ALTO[t][1] - 2, 148.0), "R": 32.0, "inclina": RAD(35), "pie": (EJE_ALTO[t][0], EJE_ALTO[t][1], 118.0), "hondo": 22.0} for t in ("B", "C")}


TOPE_A = (0.0, 30.0, 150.0)  # where A's upper trunk opens into its crown


def copas_de(m, cual):
    """A tree's limbs out of its trunk's top into each tier of its crown, the tiers, and the vines from them."""
    if cual == "A":
        tope = Vector(TOPE_A)
    else:
        tope = Vector((*EJE_ALTO[cual], PERFIL[cual][-1][0]))
    for c, r in COPAS[cual]:
        c = Vector(c)
        d = c - tope
        g = 2.2 if cual == "A" else 1.6
        medio = tope + Vector((d.x * 0.45, d.y * 0.45, d.z * 0.75))
        rama(m, [tope + polar(2, math.atan2(d.y, d.x)), tope + Vector((d.x * 0.15, d.y * 0.15, d.z * 0.4)), medio, c - Z * r[2] * 0.5], [g * 1.2, g, g * 0.7, g * 0.35], 9, FICUS, CORTEZA_CLARA)
        for j in range(5):
            a = TAU * j / 5 + m.rng.uniform(-0.3, 0.3)
            rama(m, [medio.lerp(c, 0.6), c + Vector((math.cos(a) * r[0] * 0.5, math.sin(a) * r[1] * 0.5, -r[2] * 0.4)), c + Vector((math.cos(a) * r[0] * 0.85, math.sin(a) * r[1] * 0.85, -r[2] * 0.1))], [g * 0.5, g * 0.3, g * 0.12], 6, FICUS, CORTEZA_CLARA, nivel=(0, 1))
        copa(m, c, (r[0] * 1.05, r[1] * 1.05, r[2] * 1.1), round(15 * (r[0] + r[1])), 4.6, (1.15, 1.1, 0.6))  # the picture's sunlit yellow-green
        for j in range(round(r[0] * 0.6)):
            liana(m, c + Vector((0, 0, -r[2] * 0.6)) + polar(r[0] * m.rng.uniform(0.4, 0.95), m.rng.random() * TAU), m.rng.uniform(4, 14), 1.6)


def tronco_alto_A(m):
    """Above the round hall the stems behind it climb past its back and gather into A's upper trunk, which opens into
    the crown; thick limbs from the hall's back rim go with them."""
    tope = Vector(TOPE_A)
    n = TALLOS["A"][0]
    for i in range(n):
        p, a = tallo("A", i, PERFIL["A"][-1][0])
        if math.sin(a) < 0.7 or any(abs(vuelta(a - d)) < RAD(16) for d in rumbos("A-n4")):  # behind the hall, clear of its doors
            continue
        q = tope + polar(5.5, a)
        pts = [p, p + polar(0.8, a, 7), p.lerp(q, 0.45) + polar(1.5, a, 8), q]
        rama(m, pts, [2.2, 2.2, 2.0, 1.8], 9, FICUS, m.var(CORTEZA_CLARA, 0.05), lobulos=3, hondo=0.08)
    for a in (RAD(60), RAD(90), RAD(120)):
        p = polar(PISOS["A-n4"]["R"] - 1.5, a, PISOS["A-n4"]["z"] - 3)
        rama(m, [p, p + polar(1, a, 10), tope.lerp(p, 0.5) + Z * 6, tope + polar(3, a)], [2.6, 2.4, 2.2, 2.0], 9, FICUS, CORTEZA_CLARA)
    rama(m, [tope - Z * 6, tope, tope + Z * 10], [7, 6.5, 5], 14, FICUS, CORTEZA_CLARA, lobulos=5, hondo=0.14)


def tallo_de_oro(m, pie, cubo, r0, r1, n=8):
    """A captor's stalk: gold ribs flaring like a trumpet from its foot up to its hub, a glowing column inside."""
    pie, cubo = Vector(pie), Vector(cubo)
    H = cubo.z - pie.z
    for i in range(n):
        a = TAU * i / n
        pts = [pie + (cubo - pie) * f + polar(r0 + (r1 - r0) * f ** 2.2, a + 0.6 * f) for f in (0, 0.25, 0.5, 0.75, 1.0)]
        rama(m, pts, [0.5, 0.42, 0.38, 0.36, 0.34], 6, METAL, ORO)
    for f in (0.35, 0.7, 1.0):
        c = pie.lerp(cubo, f)
        tubo(m, [c + polar(r0 + (r1 - r0) * f ** 2.2, TAU * j / 24) for j in range(25)], 0.28, METAL, 5, col=ORO)
    torno(m, pie, [(r0 * 0.5, 0), (r0 * 0.5, H * 0.8), (r1 * 0.3, H)], 12, LUZ, (1.0, 0.9, 0.65))


def captador_A(m):
    """The butterfly captor over A (the picture's two great leaves of blue cells on gold ribs, either side of the glowing
    stalk): each leaf an almond, rising to its tip and tipped to the south."""
    P = CAPTADOR_A
    cubo = Vector(P["cubo"])
    tallo_de_oro(m, P["pie"], cubo, 1.6, 5.5, 10)
    L, W, sube, inc = P["largo"], P["ancho"], P["sube"], P["inclina"]
    for s in (-1, 1):
        def Q(u, v):
            x = s * (2.5 + L * u)
            y = v * W / 2 * math.sin(math.pi * min(1.0, u * 1.08)) ** 0.75
            zz = sube * u ** 1.4
            return cubo + Vector((x, y * math.cos(inc), zz + y * math.sin(inc)))
        U, V = [j / 14 for j in range(15)], [j / 4 - 1 for j in range(9)]
        b = len(m.nivel)
        for u0, u1 in zip(U, U[1:]):
            for v0, v1 in zip(V, V[1:]):
                m.add([Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)], [(0, 1, 2, 3)], COLOR, m.var(AZUL, 0.08), fija=True)
                m.add([Q(u0, v0) - Z * 0.25, Q(u1, v0) - Z * 0.25, Q(u1, v1) - Z * 0.25, Q(u0, v1) - Z * 0.25], [(3, 2, 1, 0)], COLOR, CANTO, fija=True)
        nivelar(m, b, (0, 1, 2))
        for v in V:
            tubo(m, [Q(u, v) + Z * 0.08 for u in U], 0.12 if abs(v) < 0.99 else 0.3, METAL, 5, col=ORO)
        for u in U[2::2]:
            tubo(m, [Q(u, v) + Z * 0.08 for v in V], 0.1, METAL, 4, col=ORO)
        for f in (0.3, 0.6):  # its struts down to the stalk
            nervio(m, cubo - Z * 6, Q(f, 0) - Z * 0.3, 0.4, ORO)


def captador_lado(m, cual):
    """B's and C's captors: a shallow dish of blue petal cells on gold ribs, scalloped at its rim, tipped to the south,
    on its glowing stalk out of the crown."""
    P = CAPTADORES[cual]
    cubo = Vector(P["cubo"])
    R, inc = P["R"], P["inclina"]
    tallo_de_oro(m, P["pie"], cubo - Z * (P["hondo"] + 0.4), 1.4, 3.0, 8)
    giro_ = Matrix.Rotation(inc, 3, "X")
    n = 16
    F = (0.12, 0.35, 0.6, 0.82, 1.0)
    def Q(a, f):
        r = R * f * (1 + 0.05 * math.cos(n * a) * f ** 4)  # the scallops
        return cubo + giro_ @ Vector((r * math.cos(a), r * math.sin(a), 4.0 * f ** 1.5))
    b = len(m.nivel)
    for i in range(n * 2):
        t0, t1 = TAU * i / (n * 2), TAU * (i + 1) / (n * 2)
        for f0, f1 in zip(F, F[1:]):
            m.add([Q(t0, f0), Q(t1, f0), Q(t1, f1), Q(t0, f1)], [(0, 1, 2, 3)], COLOR, m.var(AZUL, 0.08), fija=True)
            m.add([Q(t0, f0) - Z * 0.25, Q(t1, f0) - Z * 0.25, Q(t1, f1) - Z * 0.25, Q(t0, f1) - Z * 0.25], [(3, 2, 1, 0)], COLOR, CANTO, fija=True)
    # its trumpet: a honey-gold funnel from the stalk's head flaring out to the dish's rim (the picture's flower)
    def T(a, f):  # upright under the hub (as the picture's stalk), turning into the dish's tilt as it flares
        r = 2.4 + (R * 0.55 - 2.4) * f ** 2.6
        v = Vector((r * math.cos(a), r * math.sin(a), -P["hondo"] * (1 - f) ** 1.3 - 0.4))
        return cubo + v.lerp(giro_ @ v, f ** 1.5)
    G = [j / 8 for j in range(9)]
    for i in range(n * 2):
        t0, t1 = TAU * i / (n * 2), TAU * (i + 1) / (n * 2)
        for f0, f1 in zip(G, G[1:]):
            m.add([T(t0, f0), T(t0, f1), T(t1, f1), T(t1, f0)], [(0, 1, 2, 3)], COLOR, CANTO, fija=True)
    nivelar(m, b, (0, 1, 2))
    for i in range(n):
        tubo(m, [T(TAU * i / n, f) - Z * 0.1 for f in G], 0.22, METAL, 5, col=ORO)
    for i in range(n):
        tubo(m, [Q(TAU * i / n, f) + Z * 0.08 for f in F], 0.16, METAL, 5, col=ORO)
    for f in F[1:]:
        tubo(m, [Q(TAU * j / (n * 4), f) + Z * 0.08 for j in range(n * 4 + 1)], 0.12 if f < 1 else 0.38, METAL, 5, col=ORO)


# ── The spring ───────────────────────────────────────────────────────────────────────────────────────────────────────
# Down A's front the water falls into a basin of stones at its foot, spills over into a lower one and from it into the
# pool and the stream that runs off to the south (S10: «manantial y retorno natural»): (centre x, y, water), half-length
# across, half-width.
MANANTIAL = [((0.0, -34.0, 4.5), 10.0, 7.0), ((2.0, -80.0, 3.0), 16.0, 10.0), ((-3.0, -125.0, 1.6), 24.0, 15.0), ((4.0, -162.0, 0.1), 30.0, 18.0)]


def canto(m, c, s, n=10):
    """A water-worn boulder (the picture's round brown stones): a lumpy half-buried ball of size s = (x, y, z) on c."""
    c, k = Vector(c), m.rng.random() * 9
    fil = [[c + Vector((s[0] * math.sin(math.pi * v / 6) * math.cos(TAU * u / n), s[1] * math.sin(math.pi * v / 6) * math.sin(TAU * u / n),
                        s[2] * (0.15 + math.cos(math.pi * v / 6) * 0.85))) * (1 + 0.09 * math.sin(3 * u + 2 * v + k))
            for u in range(n)] for v in range(6)]
    col = m.var((0.78, 0.68, 0.56), 0.1)
    for v in range(5):
        for u in range(n):
            w = (u + 1) % n
            m.add([fil[v][u], fil[v + 1][u], fil[v + 1][w], fil[v][w]], [(0, 1, 2, 3)], PIEDRA, col, liso=True)


def estanque(m, c, a_, b_, alto):
    c = Vector(c)
    n = 40
    rim = [Vector((a_ * math.cos(TAU * i / n) * (1 + 0.08 * math.sin(3 * i)), b_ * math.sin(TAU * i / n) * (1 + 0.08 * math.cos(2 * i)), 0)) for i in range(n)]
    m.add([c] + [c + v for v in rim], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AGUA, (0.24, 0.52, 0.68), fija=True, nivel=(0, 1, 2))
    for i in range(n):
        p = c + rim[i] * 1.08
        if i % 2 == 0:
            canto(m, Vector((p.x, p.y, -0.4)), (m.rng.uniform(2.4, 4.6), m.rng.uniform(2.0, 3.4), max(1.8, alto + m.rng.uniform(0.8, 2.0))))
        if i % 2 == 1:
            helecho(m, Vector((p.x, p.y, alto * 0.8)) + rim[i] * 0.12, m.rng.uniform(1.4, 2.4), i)
    if alto > 0.5:  # the mound of stones it stands on
        for i in range(round(a_ * b_ * 0.4)):
            a, r = m.rng.random() * TAU, m.rng.random() ** 0.5
            p = c + Vector((math.cos(a) * a_ * r, math.sin(a) * b_ * r, 0))
            canto(m, Vector((p.x, p.y, -0.5)), (m.rng.uniform(1.6, 2.8), m.rng.uniform(1.4, 2.4), alto * 0.85))


def salto(m, p, q, ancho):
    """A spill of white water from one basin's lip down into the next."""
    p, q = Vector(p), Vector(q)
    for j in range(3):
        n = 10
        vs = []
        for i in range(n + 1):
            t = i / n
            pt = p.lerp(q, t ** 0.6)
            pt.z = p.z + (q.z - p.z) * (t ** 2)
            for s_ in (-1, 1):
                vs.append(pt + Vector((s_ * ancho / 2 * (1 - 0.15 * j) + 0.3 * math.sin(i + j), 0, 0.05 * j)))
        m.add(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], AGUA, (0.92, 0.98, 1.0), fija=True, nivel=(0, 1, 2))


def g_manantial(m):
    for c, a_, b_ in MANANTIAL:
        estanque(m, c, a_, b_, c[2])
    for (p, ap, bp), (q, aq, bq) in zip(MANANTIAL, MANANTIAL[1:]):
        salto(m, (p[0], p[1] - bp * 0.95, p[2]), (q[0], q[1] + bq * 0.8, q[2]), 7.0)
    # the stream that runs off to the south
    c = Vector(MANANTIAL[-1][0])
    pts = [c + Vector((8 * math.sin(i * 0.4), -8 - 5 * i, 0)) for i in range(4)]
    for p, q in zip(pts, pts[1:]):
        d = (q - p).normalized()
        l = Vector((-d.y, d.x, 0)) * 4.5
        m.add([p - l, q - l, q + l, p + l], [(0, 1, 2, 3)], AGUA, (0.55, 0.82, 0.95), fija=True, nivel=(0, 1, 2))
        for s in (-1, 1):
            if m.rng.random() < 0.6:
                canto(m, p + l * (s * 1.3) - Z * 0.3, (m.rng.uniform(0.8, 1.8), m.rng.uniform(0.7, 1.4), m.rng.uniform(0.6, 1.2)))
            helecho(m, p + l * (s * 1.6), m.rng.uniform(1.2, 2.0), len(m.v) % 7)


def arbol_de(cual):
    def g(m):
        tallos_de(m, cual)
        hebras_de(m, cual)
        copas_de(m, cual)
        if cual == "A":
            raices_de(m, "A", [(RAD(-18), RAD(16)), (RAD(-90), RAD(18))])
            nucleo_A(m)
            cascada_A(m)
            tronco_alto_A(m)
            captador_A(m)
        else:
            raices_de(m, cual)
            captador_lado(m, cual)
    return g


GRUPOS = {
    "arbolA": (arbol_de("A"), (0, 0, 90)),
    "arbolB": (arbol_de("B"), (-85, 30, 70)),
    "arbolC": (arbol_de("C"), (85, 30, 70)),
    **{k: (g_piso(k), tuple(centro_de(k))) for k in PISOS},
    "puentes": (g_puentes, (0, 15, 55)),
    "manantial": (g_manantial, (0, -100, 1)),
}


# ── The rooms under glass: drawn from outside as a painted panorama, loaded for real when one goes in ──────────────
_BASE = {"sala": 0.9, "capsula": 0.94, "invernadero": 0.92}


def domos():
    """Each glass room: its deck, middle (plan), floor, radius and height, its ellipsoid (or drum), and the eye its
    panorama is taken from (off its middle, where a trunk, a post or the tree of light stands)."""
    out = []
    for k, P in PISOS.items():
        t = P["tipo"]
        if t not in _BASE and t != "colgante":
            continue
        c, z = centro_de(k), P["z"] + PISO_M
        d = {"k": k, "c": (c.x, c.y), "z": z, "R": P["Rv"] + (0.9 if t == "colgante" else 0.0), "h": P["h"], "tambor": t == "colgante"}
        if t in _BASE:
            t0 = -math.asin(math.sqrt(1 - _BASE[t] ** 2))
            d["H"] = P["h"] / (1 - math.sin(t0))
            d["zc"] = z - d["H"] * math.sin(t0)
        lejos = (P["hueco"] + P["Rv"]) / 2 if t == "invernadero" else P["Rv"] * 0.4
        d["ojo"] = (c.x, c.y - lejos, z + min(max(P["h"] * 0.3, 1.7), 8.0))
        out.append(d)
    return out


DOMOS = domos()


def en_domo(p):
    """The glass room a point lies in, if any."""
    for d in DOMOS:
        r = math.hypot(p[0] - d["c"][0], p[1] - d["c"][1])
        if p[2] < d["z"] - 0.6:
            continue
        if d["tambor"]:
            if r < d["R"] - 1.2 and p[2] < d["z"] + d["h"] - 0.2:
                return d
        elif (r / d["R"]) ** 2 + ((p[2] - d["zc"]) / d["H"]) ** 2 < 0.9:
            return d
    return None


def dentro_de(m):
    """Which faces of a part are inside a glass room (its shell and its glass are not), by their middles."""
    import numpy as np
    if not m.f:
        return set()
    V = np.array([tuple(v) for v in m.v], float)
    F = np.array([(f[0], f[1], f[2]) for f in m.f])
    p = V[F].mean(1)
    mat = np.array(m.mat)
    sí = np.zeros(len(F), bool)
    for d in DOMOS:
        r = np.hypot(p[:, 0] - d["c"][0], p[:, 1] - d["c"][1])
        alto = p[:, 2] >= d["z"] - 0.6
        if d["tambor"]:
            sí |= alto & (r < d["R"] - 1.2) & (p[:, 2] < d["z"] + d["h"] - 0.2)
        else:
            sí |= alto & ((r / d["R"]) ** 2 + ((p[:, 2] - d["zc"]) / d["H"]) ** 2 < 0.9)
    sí &= (mat != INTERIOR) & (mat != VIDRIO)
    return set(np.nonzero(sí)[0].tolist())


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    GRUPOS[grupo][0](m)
    return m


# ── Where one walks ──────────────────────────────────────────────────────────────────────────────────────────────────


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas, 200, [(z + 0.5, z + 1.6) for z in sorted({0.0} | {d["z"] for d in PISOS.values()})])  # only what the plan reads
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    L = ["// Generado por tools/blender/matriz_fundacional.py al exportar el modelo: no se edita a mano. Metros del plano del modelo",
         "// (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "export const PLANO_MATRIZ = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, D in PISOS.items():
        c = centro_de(k)
        corte = corte_de(k)
        cs = f", corte: [{num(*corte[:2], corte[2] % TAU, corte[2] % TAU + (corte[3] - corte[2]))}]" if corte else ""
        L.append(f'    {{ id: "{k}", bx: {num(c.x)}, by: {num(c.y)}, r: {num(D["R"])}, z: {num(c.z + PISO_M)}, hueco: {num(D["hueco"])}{cs}, ocupado: "{ocupado(P, c.x, c.y, D["R"], c.z, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for p, q in PUENTES:
        a, b = extremos(p, q)
        L.append(f"    {{ p: [{num(a.x, a.y, a.z)}], q: [{num(b.x, b.y, b.z)}], ancho: {num(ANCHO_PUENTE)}, cae: {num(-arco_de(a, b))} }},")
    L += ["  ],", "  caracoles: ["]
    for k, c, z0, z1, r0, r1, v, fin in CARACOLES:
        L.append(f'    {{ id: "{k}", bx: {num(c[0])}, by: {num(c[1])}, r0: {num(r0)}, r1: {num(r1)}, z0: {num(z0 + (PISO_M if z0 else 0))}, z1: {num(z1 + PISO_M)}, vueltas: {num(v)}, fin: {num(fin % TAU)} }},')
    L += ["  ],", "  sendas: ["]
    for k, ancho, pts in SENDAS:
        L.append(f'    {{ id: "{k}", ancho: {num(ancho)}, pts: [{", ".join(f"[{num(p.x, p.y, p.z)}]" for p in pts)}] }},')
    RS = 185  # out to the lake
    L += ["  ],", f'  suelo: {{ r: {RS}, celda: 0.5, ocupado: "{ocupado(P, 0, 0, RS, 0, 0.5)}" }},', "  troncos: ["]
    for k in ("A", "B", "C"):
        L.append(f"    [{num(*EJE[k], RAIZ[k])}], // {k}")
    L += ["  ],", "  huecos: [[0, 0, 18.5]], // A's hollow foot, where its stair climbs", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_MATRIZ = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {num(c[0])}, by: {num(c[1])}, z: {num(c[2])} }},')
    L += ["] as const;", "", "/** Cada cama de la residencia (C-n2): su piso, dónde quedan los pies, la altura del colchón, hacia dónde queda la cabecera", " * y el sitio libre desde el que se sube. */", "export const CAMAS_MATRIZ = ["]
    sitio = lambda k, x, y, z: acceso_en(P, *PISOS[k]["c"], PISOS[k]["Rv"], x, y, z)
    for k, x, y, z, a in CAMAS:
        ax, ay = sitio(k, x, y, z - 0.62)
        L.append(f'  {{ piso: "{k}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, cabecera: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", "", "/** Cada silla de la cocina (B-n2): su piso, dónde, hacia dónde mira y el sitio libre desde el que se sienta. */", "export const ASIENTOS_MATRIZ = ["]
    for k, x, y, z, a in ASIENTOS:
        ax, ay = sitio(k, x, y, z)
        L.append(f'  {{ piso: "{k}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, mira: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta), "camas", len(CAMAS), "asientos", len(ASIENTOS))


# ── The views ────────────────────────────────────────────────────────────────────────────────────────────────────────

VISTAS = {
    # sheet, looking towards, its crop (sheet px), metres across and up, centre; or "persp", crop, size, target, eye, lens
    # «original»: the concept picture's own view, from 330 m south and 22.5 m up (its horizon and the trees' feet).
    "original": ("original", "persp", (0, 0, 1536, 1536), (1, 1), (0, 0, 53.1), (0, -330, 22.5), 45),
    "frontal": ("00-geometria", (0, -1, 0), (20, 106, 690, 336), (260, 180), (0, 0, 90)),
    "superior": ("00-geometria", (0, 0, 1), (838, 393, 1097, 555), (260, 200), (0, 2, 0)),
    "lateral": ("00-geometria", (-1, 0, 0), (10, 380, 370, 570), (200, 180), (0, 10, 90)),
    # our own close looks (against the picture too)
    "cerca": ("original", "persp", (0, 0, 1536, 1536), (1, 1), (-10, 0, 62), (-150, -190, 85), 28),
    "alto": ("original", "persp", (0, 0, 1536, 1536), (1, 1), (0, 10, 100), (60, -150, 190), 24),
}


def suelo_de_prueba():
    """The savanna's ground and sky for the views compared with the picture."""
    s = bpy.context.scene
    s.render.film_transparent = False
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.36, 0.62, 0.95, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    me = bpy.data.meshes.new("suelo")
    me.from_pydata([(-2000, -2000, 0), (2000, -2000, 0), (2000, 2000, 0), (-2000, 2000, 0)], [], [(0, 1, 2, 3)])
    mt = bpy.data.materials.new("hierba")
    mt.use_nodes = True
    mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.42, 0.4, 0.12, 1)
    me.materials.append(mt)
    s.collection.objects.link(bpy.data.objects.new("suelo", me))


def foto_lejos(ruta, hacia, centro, ancho, alto, px=620, persp=None, lente=50):
    s = bpy.context.scene
    cam = s.camera
    cam.data.clip_start, cam.data.clip_end = 0.5, 5000
    s.render.resolution_y, s.render.resolution_x = px, round(px * ancho / alto)
    c = Vector(centro)
    if persp:
        cam.data.type, cam.data.lens, cam.location = "PERSP", lente, Vector(persp)
        cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    else:
        d = Vector(hacia)
        cam.data.type, cam.data.ortho_scale, cam.location = "ORTHO", max(ancho, alto), c + d * 900
        cam.rotation_euler = (0, 0, 0) if d.z > 0.9 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    escena()
    if modo == "exportar":
        mallas = {g: levantar(g) for g in GRUPOS}
        for g, m in mallas.items():
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
        escribir_plano(resto[1], mallas.values())
        dentro = {g: dentro_de(m) for g, m in mallas.items()}
        fuera = lambda g: (lambda i: i not in dentro[g])
        nodos = lambda *L: [(f"{g}-{('cerca', 'media', 'lejos')[i]}", m.objeto(L=i, filtro=fuera(g))) for g, m in mallas.items() for i in L]
        lejos, cerca = nodos(1, 2), nodos(0)
        salas = [(f"{g}-dentro", m.objeto(L=0, filtro=dentro[g].__contains__)) for g, m in mallas.items() if dentro[g]]
        comunes = {"madera", "testa", "tallado", "piedra", "musgo", "cuerda", "tela", "hiedra", "flores", "glicina", "corteza", "follaje", "helecho"}
        fotos = escribir_glb(resto[0], lejos, cerca + salas, comunes)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos + salas, fotos | comunes)
        escribir_glb(resto[0].replace(".glb", "-interior.glb"), salas, lejos + cerca, fotos | comunes)
    elif modo == "interiores":
        # Each glass room's panorama from its eye (only what lies inside it), in one picture, a row each, for the game to
        # paint on its shell; and the rooms' table (resto: picture, TS file).
        s = bpy.context.scene
        for g in GRUPOS:
            m = levantar(g)
            d_ = dentro_de(m)
            if d_:
                m.objeto(L=0, filtro=d_.__contains__)
        s.render.engine = "CYCLES"
        s.cycles.samples = int(os.environ.get("MUESTRAS", "24"))
        s.cycles.use_denoising = False
        s.render.film_transparent = True
        s.render.resolution_x, s.render.resolution_y = 512, 256
        cam = s.camera
        cam.data.type, cam.data.panorama_type = "PANO", "EQUIRECTANGULAR"
        cam.rotation_euler = (math.pi / 2, 0, -math.pi / 2)  # +X at the middle of the picture, up at its top
        from PIL import Image
        filas = []
        for d in DOMOS:
            cam.location = Vector(d["ojo"])
            cam.data.clip_start, cam.data.clip_end = 0.2, d["R"] * 1.9 + d["h"]
            s.render.filepath = f"/tmp/interior-{d['k']}.png"
            bpy.ops.render.render(write_still=True)
            filas.append(Image.open(s.render.filepath).convert("RGBA"))
            print("INTERIOR", d["k"], flush=True)
        atlas = Image.new("RGBA", (512, 256 * len(filas)))
        for i, im in enumerate(filas):
            atlas.paste(im, (0, 256 * i))
        atlas.save(resto[0], "WEBP", quality=82, method=6)
        num = lambda *v: ", ".join(f"{x:.2f}".rstrip("0").rstrip(".") for x in v)
        L = ["// Generado por tools/blender/matriz_fundacional.py (modo «interiores»): no se edita a mano.",
             "// Cada sala de cristal de la Matriz: su panorama es la fila `fila` de public/modelos/matriz-fundacional-interiores.webp, tomado desde",
             "// `ojo`; la caja de la sala (medio y semilados) para pintarlo con paralaje. Metros del plano (x este, y norte, z arriba).",
             "export const INTERIORES_MATRIZ = ["]
        for i, d in enumerate(DOMOS):
            L.append(f'  {{ id: "{d["k"]}", fila: {i}, ojo: [{num(*d["ojo"])}], medio: [{num(d["c"][0], d["c"][1], d["z"] + d["h"] / 2)}], semi: [{num(d["R"], d["R"], d["h"] / 2)}] }},')
        L += ["] as const;", ""]
        open(resto[1], "w").write("\n".join(L))
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto(L=int(os.environ.get("NIVEL", "0")), filtro=lambda i, m=m: m.mat[i] != INTERIOR)  # the real rooms, not their shells
        vistas = resto[1].split(",") if len(resto) > 1 else list(VISTAS)
        for v in vistas:
            hoja, hacia, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            if v == "original":
                suelo_de_prueba()
            if hacia == "persp":
                foto_lejos(ruta, None, c, w, h, int(os.environ.get("PX", "620")), ojo[0], ojo[1])
            else:
                foto_lejos(ruta, hacia, c, w, h, 620)
            comparar(os.path.join(salida, f"cmp-{v}.jpg"), os.path.join(DIR, hoja + ".jpg"), [(caja_px, ruta)], int(os.environ.get("PX", "620")))
            print("VISTA", v, flush=True)
