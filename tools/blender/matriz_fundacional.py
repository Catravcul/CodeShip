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
from mobiliario_escuela import BRONCE, MARFIL, ORO, arco_macizo, bancal, brazo, mostrador, cama, estanteria, holograma, hoja, mesa, mesa_redonda, puesto, silla
from centro_intelectual import anillo, lampara_cian, nervio, nivelar, pretil

BLANDO.update({PENDON, CIAN, AGUA, INTERIOR})
TILE.setdefault(AGUA, 4.0)
TILE.setdefault(CIAN, 1.0)
TILE.setdefault(METAL, 1.0)
TILE.setdefault(COLOR, 1.0)
TILE.setdefault(SAVIA, 1.0)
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
    "A-n4": {"c": (0.0, 0.0), "z": 83.0, "R": 36.0, "hueco": 5.4, "tipo": "sala", "Rv": 30.0, "h": 35.0, "base": 0.9},  # as high as the picture's
    "A-oeste": {"c": (-60.5, 20.0), "z": 85.0, "R": 22.0, "hueco": 0.0, "tipo": "capsula", "Rv": 19.0, "h": 17.0, "uso": "talleres"},
    "A-este": {"c": (60.5, 20.0), "z": 85.0, "R": 22.0, "hueco": 0.0, "tipo": "capsula", "Rv": 19.0, "h": 17.0, "uso": "salud"},
    "A-biblioteca": {"c": (-40.0, 44.0), "z": 121.0, "R": 24.0, "hueco": 0.9, "tipo": "capsula", "Rv": 21.0, "h": 18.8, "uso": "biblioteca"},
    "A-control": {"c": (40.0, 44.0), "z": 121.0, "R": 24.0, "hueco": 0.9, "tipo": "capsula", "Rv": 21.0, "h": 18.8, "uso": "control"},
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
    ("B-n3", PISOS["B-n2"]["c"], 71.0, 86.0, 0.8, 3.4, ("fin", 118), 0.6),  # it comes out facing the trunk, inside the greenhouse
    ("C-n2", EJE_ALTO["C"], 50.0, 71.0, 11.3, 14.3, ("fin", 242), 0.238),  # gentle, more than a turn: it starts past the bridge
    ("C-n3", PISOS["C-n2"]["c"], 71.0, 86.0, 0.8, 3.4, ("fin", 62), 0.6),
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
SENDAS = [("puerta-A", 3.0, [polar(10.6, PUERTA_A, Z_ANILLO + PISO_M), polar(7.1, PUERTA_A, Z_ANILLO + PISO_M)])]


def centro_de(k):
    P = PISOS[k]
    return Vector((*P["c"], P["z"]))


def corte_de(k, o=None):
    """The well a deck leaves where its stair comes up through it, as a sector round the deck's own centre (inner and
    outer radius, from and to angle), or None. o: the deck's centre, if it is not one of PISOS (a gallery)."""
    for kk, c, z0, z1, r0, r1, v, fin in CARACOLES:
        if kk != k:
            continue
        o = Vector(PISOS[k]["c"] if o is None else o)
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
        if abs(z0 - PISOS[k]["z"]) < 0.1 and kk != k and Vector(c) != o and not kk.endswith("-galeria"):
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
        dentro = [(PUERTA_A, 1.9 / ri)] if k == "A-n1" else []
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
                if i % 3 == 0:  # the picture's purple wisteria, in thick bunches
                    for j in range(8):
                        ramo(m, c + polar(R + 0.5, a + m.rng.uniform(-0.03, 0.03), -1.5 - j * 0.9), polar(1, a, -0.6), 1.2, mat=GLICINA)


def burbuja(m, c, z, R, h, n=24, aros=(0.22, 0.55), puertas=(), techo=0.0, ancho_puerta=3.0, base=0.9, cada=1, grueso=None, tinte=(0.82, 0.96, 0.98), oro=None, mate=False):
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
    # every pane the doorway reaches: ancho_puerta metres each side of its middle at the glass's foot (a bridge's middle
    # line on a seam would otherwise walk into a rib)
    w = ancho_puerta / (R * base)
    pu = {i for a in puertas for i in range(n) if abs(vuelta((i + 0.5) * g - a)) < g / 2 + w}
    alto_puerta = 3.0
    tp = next((t for t in tt if zc + H * math.sin(t) - z > alto_puerta), tt[1])
    b = len(m.nivel)
    for i in range(n):
        for t0_, t1_ in zip(tt, tt[1:]):
            if i in pu and t1_ <= tp + 1e-6:
                continue
            m.add([P(i * g, t0_), P((i + 1) * g, t0_), P((i + 1) * g, t1_), P(i * g, t1_)], [(0, 1, 2, 3)], VIDRIO, m.var(tinte, 0.08), fija=True)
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
    grueso = grueso or 0.12 + 0.006 * R
    oro, MR = oro or ORO, COLOR if mate else METAL
    for i in range(0, n, cada):  # cada: a rib on every cada-th seam (the hall's big panes); over a doorway it starts at its top
        tubo(m, [P(i * g, t) for t in tt if not (i in pu and (i - 1) % n in pu) or t >= tp - 1e-6], grueso, MR, 5, col=oro)
    for f in aros:
        t = t0 + (math.pi / 2 - t0) * f
        if techo and R * math.cos(t) < techo:
            continue
        tubo(m, [P(TAU * j / (n * 3), t) for j in range(n * 3 + 1)], grueso * 0.9, MR, 5, col=oro)
    for i in range(n):  # its foot ring, open at the doorways
        if i not in pu:
            tubo(m, [P(g * (i + j / 3), tt[0]) + Z * 0.1 for j in range(4)], max(grueso, min(grueso * 1.6, 0.4)), MR, 6, col=oro)
    if techo:
        tubo(m, [P(TAU * j / (n * 3), tt[-1]) for j in range(n * 3 + 1)], grueso * 1.4, METAL, 6, col=ORO)
    nivelar(m, b, (0, 1, 2))
    for i in pu:  # the doorway's gold frame: its posts at the ends of the open panes, a lintel over each
        for s in (0, 1):
            if ((i + 2 * s - 1) % n) not in pu:
                viga(m, P((i + s) * g, tt[0]), P((i + s) * g, tp), 0.18, 0.18, mat=METAL, col=ORO, testa=False)
        viga(m, P(i * g, tp), P((i + 1) * g, tp), 0.18, 0.22, mat=METAL, col=ORO, testa=False)
    return zc, H


def arbol_de_luz(m, c, z, alto, R, abre=0.5, sube=0.45):
    """The round hall's tree of water (the picture's glowing tree; S06 «árbol luminoso central»: «tronco biotecnológico»
    and «copa energética»): its trunk a column of water with a bright core rising out of the pool, short roots over the
    pool's rim, and a broad round crown of fine white-blue veins that fills the dome's upper half. abre: the share of
    its height where the crown opens; sube: how far its boughs rise before they bend out (of the crown's height)."""
    c = Vector(c).to_2d().to_3d()
    torno(m, c + Z * z, [(5.2, 0), (5.4, 0.3), (5.4, 0.7), (4.9, 0.75)], 32, COLOR, CANTO)
    torno(m, c + Z * (z + 0.55), [(4.9, 0), (0.01, 0.02)], 32, AGUA, (0.7, 0.95, 1.0))
    ht = alto * abre  # the trunk, to where the crown opens
    Hc = alto - ht  # the crown's height over that
    tronco_ = [c + Vector((0, 0, z + 0.5 + ht * k / 5)) for k in range(6)]
    torno(m, c + Z * (z + 0.5), [(2.8, 0), (2.4, 1.5), (2.3, ht * 0.5), (2.4, ht), (0.01, ht + 0.6)], 20, VIDRIO, (0.6, 0.9, 1.0))  # the water column
    rama(m, tronco_, [0.8, 0.6, 0.55, 0.55, 0.6, 0.7], 10, SAVIA, (1, 1, 1))  # its bright core
    torno(m, c + Z * (z + 0.6), [(1.7, 0), (1.5, ht * 0.5), (1.7, ht - 0.3)], 16, CIAN, (0.3, 0.66, 1.0))  # in S06's column of blue light
    for i in range(10):  # light rising up the column in bands
        a0 = TAU * i / 10
        tubo(m, [c + polar(2.0 if i % 2 else 1.55, a0, z + 0.8 + ht * k / 4) for k in range(5)], 0.16 if i % 2 else 0.24, SAVIA, 4, col=(1, 1, 1))
    for i in range(7):  # its roots over the pool's rim
        a = TAU * i / 7 + 0.3
        rama(m, [c + polar(1.2, a, z + 2.0), c + polar(2.8, a, z + 1.0), c + polar(4.6, a, z + 0.8)], [0.4, 0.28, 0.1], 6, SAVIA, (1, 1, 1))
    base = tronco_[-1]
    # S06's crown: long smooth limbs rising out of the trunk's top and arching out to the glass, each forking twice
    # into finer ones, all ending on the crown's half-ellipsoid (radii R, Hc) like veins over the dome
    rnd = random.Random(31)

    def curva(p, q, sube, n=8):
        """A smooth bough from p to q, rising sube before it bends out."""
        c1 = p.lerp(q, 0.3) + Z * sube
        return [p.lerp(c1, t).lerp(c1.lerp(q, t), t) for t in (i_ / n for i_ in range(n + 1))]

    def punta(az, el, e=1.0):
        return base + Vector((R * e * math.cos(el) * math.cos(az), R * e * math.cos(el) * math.sin(az), Hc * e * math.sin(el)))

    def bough(p, q, sube, r0, r1, nivel, az, el):
        pts = curva(p, q, sube)
        rama(m, pts, [r0 + (r1 - r0) * i_ / (len(pts) - 1) for i_ in range(len(pts))], 6, SAVIA, (1, 1, 1))
        if nivel == 0:
            return
        for t_, da in ((0.45, -1), (0.7, 1)):
            k_ = round(t_ * (len(pts) - 1))
            az2 = az + da * rnd.uniform(0.22, 0.38)
            el2 = max(0.12, min(1.35, el + rnd.uniform(-0.35, 0.3)))
            bough(pts[k_], punta(az2, el2, rnd.uniform(0.9, 1.0)), sube * 0.4, (r0 + (r1 - r0) * t_) * 0.6, r1, nivel - 1, az2, el2)

    for i_ in range(12):
        az = TAU * i_ / 12 + rnd.uniform(-0.12, 0.12)
        el = rnd.uniform(0.3, 1.05)
        bough(base, punta(az, el), Hc * sube, 0.45, 0.05, 3, az, el)
    bough(base - Z * 0.5, base + Z * Hc * 0.98, 0.0, 0.5, 0.12, 1, 0.0, 1.4)  # the leader, straight up to the top


def radio_burbuja(P, dz, base=0.9):
    """The hall's glass radius dz over its floor (burbuja's ellipse)."""
    t0 = -math.asin(math.sqrt(max(0.0, 1 - base * base)))
    H = P["h"] / (1 - math.sin(t0))
    return P["Rv"] * math.cos(math.asin(max(-1.0, min(1.0, (dz + H * math.sin(t0)) / H))))


def radio_h(P, r, base=1.0):
    """How high over its floor a pod's glass is, r from its axis (radio_burbuja the other way round)."""
    t0 = -math.asin(math.sqrt(max(0.0, 1 - base * base)))
    H = P["h"] / (1 - math.sin(t0))
    return H * math.sin(math.acos(min(1.0, r / P["Rv"]))) - H * math.sin(-t0) if base < 1 else P["h"] * math.sqrt(max(0.0, 1 - (r / P["Rv"]) ** 2))


def arbolito(m, p, alto=4.5, r=2.0, tinte=(1.0, 1.0, 1.0)):
    """A small tree in a big round planter (S06's gallery trees)."""
    p = Vector(p)
    torno(m, p, [(r * 0.55, 0), (r * 0.62, 0.7), (r * 0.58, 0.75), (0.01, 0.7)], 16, COLOR, (0.95, 0.72, 0.38))  # (the sheets' smooth honey)
    rama(m, [p + Z * 0.6, p + Vector((0.2, 0, alto * 0.45)), p + Z * alto * 0.7], [0.22, 0.16, 0.1], 7, CORTEZA)
    copa(m, p + Z * alto * 0.78, (r, r, r * 0.75), max(40, round(12 * r * r)), 0.9 if r < 3.5 else 1.3, tinte)


def arbol_dorado(m, p, alto, r):
    """S05's golden tree, glowing in the opening under a pod's gallery: a gold trunk forking into a round bright crown."""
    p = Vector(p)
    torno(m, p, [(r * 0.5, 0), (r * 0.56, 0.6), (r * 0.5, 0.65), (0.01, 0.6)], 16, COLOR, (1.0, 0.8, 0.5))
    tubo(m, [p + Z * 0.5, p + Z * alto * 0.55], 0.18, COLOR, 8, col=(1.0, 0.75, 0.25))
    for i in range(5):
        a = TAU * i / 5
        tubo(m, [p + Z * alto * 0.5, p + polar(r * 0.55, a, alto * 0.72)], 0.08, COLOR, 5, col=(1.0, 0.8, 0.3))
        for j in range(3):
            bola(m, p + polar(r * (0.35 + 0.3 * j), a + 0.5 * j, alto * (0.74 + 0.07 * ((i + j) % 3))), r * 0.3, 7, 5, mat=COLOR, col=(1.0, 0.82, 0.08))
    bola(m, p + Z * alto * 0.9, r * 0.36, 7, 5, mat=COLOR, col=(1.0, 0.86, 0.12))


MIEL = (1.3, 1.02, 0.64)  # the sheets' light honey wood
ORO_MIEL = (1.0, 0.7, 0.24)  # their smooth golden tree-pillars


def pilares_arco(m, o, r, n, z0, z1, ab=0.0, salta=lambda a: False, a0=0.0, a1=TAU, g=1.0, col=None, abanico=None, punta=1.0):
    """S06/S11's honey tree-pillars round o at radius r: each trunk forks under z1 into two boughs that bend in as
    pointed arches to meet the next pillar's under the floor or beam at z1. a0..a1: only that arc (both ends get one).
    abanico: S11's fan vault, the web between a pillar's two boughs filled, darker ribs fanning over it and up its
    trunk, and boughs out to both sides (how far, how much higher than z1: up to what they carry there). punta < 1:
    sharper arches (that much of the quarter turn)."""
    col = col or ORO_MIEL
    vena = (col[0] * 0.86, col[1] * 0.66, col[2] * 0.42)
    tope = punta * math.pi / 2
    curva = lambda desde, a_, pasos: [desde + Vector((a_.x - desde.x, a_.y - desde.y, 0)) * ((1 - math.cos(t / pasos * tope)) / (1 - math.cos(tope))) + Z * (a_.z - desde.z) * (math.sin(t / pasos * tope) / math.sin(tope)) for t in range(pasos + 1)]
    entero = a1 - a0 > TAU - 1e-6
    paso = (a1 - a0) / (n if entero else n - 1)
    for j in range(n):
        a = a0 + paso * j + ab
        if salta(a):
            continue
        pie, horca = o + polar(r, a, z0), o + polar(r, a, z1 - min(4.8, (z1 - z0) * 0.45))
        rama(m, [pie + Z * -0.1, pie + Z * 0.6, pie.lerp(horca, 0.5), horca], [0.95 * g, 0.7 * g, 0.55 * g, 0.5 * g], 10, COLOR, col)
        arcos = []
        for s_ in (-1, 1):
            if not entero and ((j == 0 and s_ < 0) or (j == n - 1 and s_ > 0)):
                continue
            arco = curva(horca, o + polar(r, a + s_ * paso / 2, z1), 5)  # a pointed arch: up first, then bending in to its apex
            rama(m, arco, [0.5 * g, 0.44 * g, 0.38 * g, 0.34 * g, 0.31 * g, 0.3 * g], 7, COLOR, col)
            arcos.append(arco)
        if abanico and len(arcos) == 2:
            k_ = len(arcos[0])
            m.add(arcos[0] + arcos[1], [q for i in range(k_ - 1) for q in ((i, i + 1, k_ + i + 1, k_ + i), (k_ + i, k_ + i + 1, i + 1, i))], COLOR, col, fija=True)
            for f in (-0.72, -0.44, -0.16, 0.16, 0.44, 0.72):
                tubo(m, curva(horca, o + polar(r, a + f * paso / 2, z1), 5), 0.07 * g, COLOR, 4, col=vena)
            for i in range(8):
                u = polar(1, a + TAU * (i + 0.5) / 8)
                tubo(m, [pie + u * 0.72 * g + Z * 0.5, pie.lerp(horca, 0.5) + u * 0.56 * g, horca + u * 0.5 * g], 0.05 * g, COLOR, 4, col=vena)
            for s_ in (-1, 1):  # its lamp: a tall strip of light on its inner and outer face
                caja(m, (0, 0, 0), (0.14, 0.3 * g, (horca.z - pie.z) * 0.46), LUZ, (1.0, 0.95, 0.78), M=giro(a, pie.lerp(horca, 0.72) + polar(s_ * 0.57 * g, a)), bisel=0.3)
            for s_ in (-1, 1):
                rama(m, curva(horca, o + polar(r + s_ * abanico[0], a, z1 + abanico[1]), 4), [0.42 * g, 0.36 * g, 0.3 * g, 0.26 * g, 0.24 * g], 6, COLOR, col)


def baranda(m, o, r, z, a0=0.0, a1=TAU, n=64):
    """A honey-wood handrail on gold bars along the arc of radius r round o."""
    k = max(2, round(n * (a1 - a0) / TAU))
    for h in (1.05, 0.55):
        tubo(m, [o + polar(r, a0 + (a1 - a0) * j / k, z + h) for j in range(k + 1)], 0.13 if h > 1 else 0.04, CALIDA if h > 1 else METAL, 6, col=MIEL if h > 1 else ORO)
    for j in range(round(k * 0.75) + 1):
        a = a0 + (a1 - a0) * j / round(k * 0.75)
        tubo(m, [o + polar(r, a, z), o + polar(r, a, z + 1.05)], 0.05, METAL, 4, col=ORO)


def losa(m, o, ri, ro, zm, a0=0.0, a1=TAU, pozo=None):
    """A gallery's floor: boards over a honey underside, from a0 to a1; pozo (inner, outer radius, from, to angle), the
    well its stair comes up through, left open."""
    def capa(r0, r1, b0, b1):
        if r1 - r0 < 0.05 or b1 - b0 < 0.01:
            return
        n = max(4, round(48 * (b1 - b0) / TAU))
        anillo(m, [(r0, zm), (r1, zm), (r1, zm - 0.3), (r0, zm - 0.3)], n, CALIDA, (1.0, 0.8, 0.52), b0, b1)
        anillo(m, [(r0, zm - 0.3), (r1, zm - 0.3), (r1, zm - 0.65), (r0, zm - 0.65)], n, COLOR, (1.0, 0.84, 0.58), b0, b1)
    with m.con(Matrix.Translation(o.to_2d().to_3d())):
        if pozo is None:
            capa(ri, ro, a0, a1)
            return
        p0, p1, w0, w1 = pozo
        capa(ri, max(ri, p0), a0, a1)
        capa(min(ro, p1), ro, a0, a1)
        capa(max(ri, p0), min(ro, p1), w1, w0 + TAU)


def galeria_baranda(m, G):
    """The railing of a pod's gallery: along its straight front, from the glass to its stair's end, and across that end
    beside the stair."""
    o, zm = Vector(G["c"]).to_3d(), G["z"] + PISO_M
    d, ro, a0 = G["ri"], G["ro"], G["a0"]
    fondo = a0 + G_LADO
    u, v = polar(1, fondo - math.pi / 2), polar(1, fondo)
    tramos = [(o + u * (0.3 - math.sqrt(ro * ro - d * d)) + v * (d + 0.12), o + u * d * math.tan(G_LADO) + v * (d + 0.12))]
    tramos += [(o + polar(desde, a0), o + polar(hasta, a0)) for desde, hasta in ((d / math.cos(G_LADO), ro - 3.7), (ro - 0.8, ro))]
    for p, q in tramos:
        p, q = p + Z * zm, q + Z * zm
        for h in (1.05, 0.55):
            tubo(m, [p + Z * h, q + Z * h], 0.13 if h > 1 else 0.04, COLOR if h > 1 else METAL, 6, col=(1.0, 0.8, 0.5) if h > 1 else ORO)
        n = int((q - p).length / 0.6) + 1
        for j in range(n + 1):
            e = p.lerp(q, j / n)
            tubo(m, [e, e + Z * 1.05], 0.05, METAL, 4, col=ORO)


def arcada(m, p0, p1, n, alto, g=1.0, col=(0.82, 0.5, 0.16), atras=None, vena=False):
    """S11's honey tree-pillars in a straight row from p0 to p1 (n bays): each forks into boughs that bend in as pointed
    arches to meet its neighbours' alto above, with a thinner one fanning out under each (its tracery); atras: and one
    back to the wall, that far behind."""
    p0, p1 = Vector(p0), Vector(p1)
    nervio_ = (col[0] * 0.86, col[1] * 0.66, col[2] * 0.42)
    for j in range(n + 1):
        pie = p0.lerp(p1, j / n)
        horca = pie + Z * (alto - min(4.8, alto * 0.45))
        rama(m, [pie + Z * -0.1, pie + Z * 0.6, pie.lerp(horca, 0.5), horca], [0.95 * g, 0.7 * g, 0.55 * g, 0.5 * g], 10, COLOR, col)
        for i in range(8):  # S11: its shafts, a shade deeper, up the trunk
            u = polar(1, TAU * (i + 0.5) / 8)
            tubo(m, [pie + u * 0.72 * g + Z * 0.5, pie.lerp(horca, 0.5) + u * 0.56 * g, horca + u * 0.5 * g], 0.05 * g, COLOR, 4, col=nervio_)
        t_ = (p1 - p0).normalized()
        for s_ in (-1, 1):  # and its lamp: a tall strip of light on each face
            caja(m, (0, 0, 0), (0.14, 0.3 * g, (horca.z - pie.z) * 0.46), LUZ, (1.0, 0.95, 0.78), M=giro(math.atan2(t_.y, t_.x) + math.pi / 2, pie.lerp(horca, 0.72) + Vector((-t_.y, t_.x, 0)) * s_ * 0.57 * g), bisel=0.3)

        def bough(q, r):
            d_, sube_ = q - horca, q.z - horca.z  # a pointed arch: up first, then bending in to its apex
            arco = [horca + Vector((d_.x, d_.y, 0)) * (1 - math.cos(t * math.pi / 2)) + Z * sube_ * math.sin(t * math.pi / 2) for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
            if vena and r < 0.4:  # S11 N7: its tracery is blue light
                tubo(m, arco, 0.11, CIAN, 5, col=(0.75, 0.97, 1.0))
                return
            rama(m, arco, [r * g * f for f in (1.0, 0.88, 0.76, 0.68, 0.62, 0.6)], 7, COLOR, col)
            return arco
        for s_ in (-1, 1):
            if (j == 0 and s_ < 0) or (j == n and s_ > 0):
                continue
            arco = bough(p0.lerp(p1, (j + s_ * 0.5) / n) + Z * alto, 0.5)
            # its fan: the web from the bough in to the pillar's line, and ribs over it
            k_ = len(arco)
            m.add(arco + [Vector((horca.x, horca.y, q.z)) for q in arco], [q for i in range(k_ - 1) for q in ((i, i + 1, k_ + i + 1, k_ + i), (k_ + i, k_ + i + 1, i + 1, i))], COLOR, col, fija=True)
            if not vena:
                for f_ in (0.1, 0.36):
                    q = p0.lerp(p1, (j + s_ * f_) / n) + Z * alto
                    d_ = q - horca
                    tubo(m, [horca + Vector((d_.x, d_.y, 0)) * (1 - math.cos(t * math.pi / 10)) + Z * d_.z * math.sin(t * math.pi / 10) for t in range(6)], 0.07 * g, COLOR, 4, col=nervio_)
            bough(p0.lerp(p1, (j + s_ * 0.24) / n) + Z * alto, 0.3)
            if vena:
                for f_ in (0.08, 0.16, 0.34, 0.42):
                    bough(p0.lerp(p1, (j + s_ * f_) / n) + Z * alto, 0.3)
        if atras is not None:
            bough(pie + Vector(atras) + Z * alto, 0.34)

def entreplanta(m, k, puertas):
    """S06's section and its «árbol luminoso» detail: a gallery ring 11 m over the hall's floor, round the tree of water
    (its inner edge a gold railing, trees in planters and desks on it, honey lamps under it), carried by branching wooden
    pillars that make arches round the hall, with blue screens between the outer ones."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    o = c.to_2d().to_3d()
    G = GALERIAS[f"{k}-galeria"]
    zm, ri, ro = G["z"] + PISO_M, G["ri"], G["ro"]
    losa(m, o, ri, ro, zm, pozo=G["corte"])
    escalera(m, f"{k}-galeria")
    lejos = lambda a, d: any(abs(vuelta(a - p)) < d for p in puertas + [ESCALERA_SALON])
    for h in (1.05, 0.55):  # its inner railing: a honey-wood rail on gold bars
        tubo(m, [o + polar(ri + 0.1, TAU * j / 64, zm + h) for j in range(65)], 0.13 if h > 1 else 0.04, CALIDA if h > 1 else METAL, 6, col=(1.3, 1.02, 0.64) if h > 1 else ORO)
    for j in range(48):
        a = TAU * j / 48
        tubo(m, [o + polar(ri + 0.1, a, zm), o + polar(ri + 0.1, a, zm + 1.05)], 0.05, METAL, 4, col=ORO)
    for j in range(12):  # plants along it
        maceta(m, o + polar(ri + 1.0, TAU * (j + 0.25) / 12, zm), 1.6, 24)
    baranda(m, o, 6.8, z, 0.0, TAU, 40)  # S06's «árbol luminoso»: a railing round the tree's pool, where people stand to look
    pilares_arco(m, o, ri + 1.0, 10, z, zm - 0.7, abanico=(0.9, 0.0))  # the branching pillars: pointed arches from one to the next, in fans
    pilares_arco(m, o, ro - 1.95, 14, z, zm - 0.7, 0.11, lambda a: lejos(a, 0.16), abanico=(1.5, 0.0))
    for j in range(24):  # honey lamps under it
        bola(m, o + polar((ri + ro) / 2, TAU * (j + 0.5) / 24, zm - 0.75), 0.28, 6, 4, mat=LUZ, col=(1.0, 0.84, 0.55))
    for j in range(12):  # blue screens between the outer pillars
        a = TAU * (j + 0.5) / 12 + 0.3
        if lejos(a, 0.3):
            continue
        with m.con(giro(a + math.pi / 2, o + polar(ro - 1.35, a, z))):
            hoja(m, (0, 0, 3.3), 3.4, 2.1, PANTALLA)
            caja(m, (0, 0.05, 3.3), (3.6, 0.08, 2.3), METAL, ORO)
    anillo(m, [(ri - 0.3, zm - 1.2), (ri + 0.1, zm - 1.2), (ri + 0.1, zm + 0.08), (ri - 0.3, zm + 0.08)], 64, COLOR, (1.0, 0.74, 0.18))  # its golden fascia
    for j in range(6):  # its trees and desks
        a = TAU * (j + 0.5) / 6
        arbolito(m, o + polar(ri + 4.0, a, zm), 7.0, 5.6)  # S06: stout, broad-crowned
        for r_, da in ((ri + 3.0, 0.5), (ri + 6.5, 0.3)):
            if abs(vuelta(a + da - ESCALERA_SALON)) > 0.35:  # clear of where its stair comes up
                mesa(m, o + polar(r_, a + da, zm), a + da + math.pi / 2, 2.4, 1.0, 0.75)
    for j in range(20):  # the glass rooms under it (S06: «archivo, investigación»), lit blue
        a0, a1 = TAU * j / 20, TAU * (j + 1) / 20
        if lejos((a0 + a1) / 2, 0.3):
            continue
        r = ro - 3.95
        m.add([o + polar(r, a0, z), o + polar(r, a1, z), o + polar(r, a1, zm - 0.7), o + polar(r, a0, zm - 0.7)], [(0, 1, 2, 3)], VIDRIO, (0.6, 0.85, 1.0), fija=True)


def sala_central(m, k):
    """The round hall on A's Ø 72 m deck: its glass bubble Ø 60 m and 39 m high with doors to the pods' bridges and to
    the stairs up to the high pods, the glowing tree in the middle over the pool the waterfall comes from, and the ring of
    seats round it."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    puertas = rumbos(k) + [a for a, w in pies_de_escalera(k)]
    # (seen from inside, por_dentro: S06's low dome, a half ellipse on the deck, and its tree to fit)
    burbuja(m, c, z, P["Rv"], P["h"], n=32, aros=(0.42, 0.74) if P["base"] < 1 else (0.36, 0.7), puertas=puertas, base=P["base"], cada=2, grueso=0.5, tinte=(0.42, 0.68, 1.0))  # (the picture's deep blue glass round the tree of light)
    if P["base"] < 1:
        arbol_de_luz(m, c, z, P["h"] - 1.0, 26.0)
    else:  # (S06, from inside: it forks just over the gallery, its boughs spreading at once)
        arbol_de_luz(m, c, z, P["h"] - 1.0, 23.0, 0.37, 0.24)
    o_ = c.to_2d().to_3d()
    if P["base"] == 1:  # S06's pale honey floor, in rings of boards (open over the well of the stair from below)
        corte = corte_de(k)
        with m.con(Matrix.Translation(o_)):
            for i in range(14):
                r0, r1 = 5.5 + 2.0 * i, 7.5 + 2.0 * i
                a0, a1 = (corte[3], corte[2] + TAU) if corte and r1 > corte[0] and r0 < corte[1] else (0.0, TAU)
                anillo(m, [(r0, z + 0.02), (r1 - 0.05, z + 0.02), (r1 - 0.05, z + 0.05), (r0, z + 0.05)], 48, COLOR, (0.98, 0.86, 0.62), a0, a1)
                anillo(m, [(r1 - 0.05, z + 0.02), (r1, z + 0.02), (r1, z + 0.045), (r1 - 0.05, z + 0.045)], 48, COLOR, (0.9, 0.74, 0.48), a0, a1)
    for h in (1.0, 0.5):  # the honey railing round the tree's pool (S06's detail)
        tubo(m, [o_ + polar(6.4, TAU * j / 48, z + h) for j in range(49)], 0.11 if h > 0.9 else 0.04, MADERA if h > 0.9 else METAL, 6, col=(1.3, 1.02, 0.64) if h > 0.9 else ORO)
    for j in range(24):
        tubo(m, [o_ + polar(6.4, TAU * j / 24, z), o_ + polar(6.4, TAU * j / 24, z + 1.0)], 0.05, METAL, 4, col=ORO)
    if not os.environ.get("SIN_ENTRE"):
        entreplanta(m, k, puertas)
    for i in range(18):
        a = TAU * (i + 0.5) / 18
        if any(abs(vuelta(a - p)) < 0.2 for p in puertas + [ESCALERA_SALON]):
            continue
        banco(m, c.to_2d().to_3d() + polar(17.0, a, z), a + math.pi / 2, 3.0, tela=(0.36, 0.46, 0.24))
    for i in range(10):
        a = TAU * (i + 0.25) / 10
        if any(abs(vuelta(a - p)) < 0.25 for p in puertas):
            continue
        maceta(m, c.to_2d().to_3d() + polar(26.5, a, z), 1.6, 26)


def robot_blanco(m, p, a, e=1.0):
    """S11's workshop robot: a great white industrial arm with dark joints on its round pedestal (e: metres per unit)."""
    p, B, N = Vector(p), (0.95, 0.95, 0.94), (0.14, 0.14, 0.16)
    torno(m, p, [(1.5 * e, 0), (1.5 * e, 0.8 * e), (1.2 * e, 0.9 * e), (0.01, 0.9 * e)], 24, COLOR, (0.82, 0.83, 0.85))
    with m.con(giro(a, p + Z * 0.9 * e)):
        torno(m, (0, 0, 0), [(0.9 * e, 0), (0.85 * e, 0.6 * e), (0.6 * e, 0.9 * e), (0.01, 1.0 * e)], 20, COLOR, B)
        q = [Vector((0, 0, 1.0)) * e, Vector((0.9, 0, 3.4)) * e, Vector((2.9, 0, 3.0)) * e, Vector((3.4, 0, 2.0)) * e]
        for i_, (b, c) in enumerate(zip(q, q[1:])):
            viga(m, b, c, (0.62 - 0.14 * i_) * e, (0.7 - 0.16 * i_) * e, mat=COLOR, col=B, testa=False)
        for i_, c in enumerate(q):
            bola(m, c, (0.5 - 0.09 * i_) * e, 12, 6, mat=COLOR, col=N)
            if i_ < 3:
                bola(m, c + Vector((0, 0.42 - 0.07 * i_, 0)) * e, (0.22 - 0.03 * i_) * e, 10, 5, mat=CIAN, col=(1, 1, 1))
        for s_ in (-1, 1):  # its gripper
            viga(m, q[3], q[3] + Vector((0.15, s_ * 0.25, -0.6)) * e, 0.09 * e, 0.12 * e, mat=COLOR, col=N, testa=False)


def lamina_luz(m, zc, w, h, y=0.0, col=(0.72, 1.0, 1.0)):
    """S11's screens and holograms: a sheet of pale blue light w x h (in the local frame, facing -y, centred zc up), its
    figures drawn darker on it."""
    caja(m, (0, y, zc), (w, 0.04, h), CIAN, col)
    T, e = (0.04, 0.42, 0.5), h / 1.5
    for rx, rz in ((0.42, 0.36), (0.18, 0.36), (0.42, 0.13)):
        tubo(m, [(-0.2 * w + rx * e * math.cos(TAU * i_ / 20), y - 0.04, zc + 0.1 * h + rz * e * math.sin(TAU * i_ / 20)) for i_ in range(21)], 0.02 * e, COLOR, 4, col=T)
    tubo(m, [(0.2 * w + 0.34 * e * math.cos(TAU * i_ / 6), y - 0.04, zc + 0.1 * h + 0.34 * e * math.sin(TAU * i_ / 6)) for i_ in range(7)], 0.02 * e, COLOR, 4, col=T)
    tubo(m, [(-0.36 * w + 0.72 * w * i_ / 24, y - 0.04, zc - 0.33 * h + 0.06 * e * math.sin(i_ * 1.1)) for i_ in range(25)], 0.02 * e, COLOR, 4, col=T)


def pantalla_pie(m, p, a, w=3.4, h=2.1, alto=2.6, clara=False):
    """A big screen on its stand (S11 N3/N6): one picture in a dark frame, facing the plan angle a - 90º; clara: a sheet
    of blue light in a pale frame."""
    p = Vector(p)
    with m.con(giro(a, p)):
        caja(m, (0, 0.06, alto), (w + 0.2, 0.1, h + 0.2), COLOR, (0.86, 0.9, 0.94) if clara else (0.12, 0.13, 0.15))
        if clara:
            lamina_luz(m, alto, w, h, col=(0.4, 0.78, 1.0))
        else:
            hoja(m, (0, 0, alto), w, h, PANTALLA)
        caja(m, (0, 0.06, (alto - h / 2) / 2), (0.22, 0.22, alto - h / 2), METAL, (0.82, 0.84, 0.88))
        caja(m, (0, 0.06, 0.04), (1.2, 0.6, 0.08), METAL, (0.82, 0.84, 0.88))


def mostrador_blanco(m, p, a, w=3.6, d=1.1, h=0.95):
    """S11's white lab and workshop counter: a solid white body under a pale top with a glowing edge."""
    with m.con(giro(a, Vector(p))):
        caja(m, (0, 0, h / 2 - 0.03), (w - 0.1, d - 0.1, h - 0.06), COLOR, (0.93, 0.93, 0.92))
        caja(m, (0, 0, h - 0.03), (w, d, 0.06), COLOR, (0.99, 0.99, 0.98))
        caja(m, (0, -d / 2 + 0.03, h - 0.12), (w - 0.2, 0.02, 0.05), CIAN, (0.8, 1, 1))


def frente_de(k):
    """A pod's front: its bridge's way out, or (the high pods, entered by their stair from below) towards A's axis."""
    c = centro_de(k)
    return (rumbos(k) or [math.atan2(-c.y, -c.x)])[0]


def capsula(m, k):
    """A glass pod on its deck (S05 «módulos habitables»), its inside as S05's «corte interior de módulo»: a gallery over
    its back half on honey tree-pillar arches, rooms with windows and shelves under it, a curved stair up to it, vines
    hanging from the dome, trees along the glass; and in front what S11 draws for its use (N3 talleres, N6 salud, N5
    formación, N7 energía)."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    puertas = [a for a in rumbos(k)]
    burbuja(m, c, z, P["Rv"], P["h"], n=20, aros=(), puertas=puertas, base=1.0, grueso=0.38, oro=(1.0, 0.72, 0.1), mate=True)
    uso, Rv = P.get("uso"), P["Rv"]
    o = c.to_2d().to_3d()
    frente = frente_de(k)
    fondo = frente + math.pi
    libre = P["hueco"] + 4.5  # round its stair from below, if any
    # the gallery over its back half (S05's section): a straight front, a thick golden edge, and its stair up from the
    # floor along the glass
    G = GALERIAS[f"{k}-galeria"]
    zm, d0, rout, a0, a1 = G["z"] + PISO_M, G["ri"], G["ro"], G["a0"], G["a1"]
    rin = d0
    u, v, au = polar(1, fondo - math.pi / 2), polar(1, fondo), fondo - math.pi / 2  # to the right and to the back, seen from the door
    L = lambda x, y, zz=0.0: o + u * x + v * y + Z * zz
    xl, xr = 0.3 - math.sqrt(rout * rout - d0 * d0), d0 * math.tan(G_LADO)
    borde = [L(xl, d0), L(xr, d0)] + [o + polar(rout, a0 + (a1 - a0) * j / 24) for j in range(25)]
    cen = L((xl + xr) / 2, (d0 + rout) / 2)
    for zz, col, arriba in ((zm + 0.02, (1.0, 0.8, 0.5), True), (zm - 0.3, (1.0, 0.84, 0.58), False)):
        for p_, q_ in zip(borde, borde[1:] + borde[:1]):
            tri = [cen + Z * zz, p_ + Z * zz, q_ + Z * zz]
            m.add(tri if arriba else tri[::-1], [(0, 1, 2)], COLOR, col, fija=True)
    galeria_baranda(m, G)
    escalera(m, f"{k}-galeria")
    caja(m, (0, 0, 0), (xr - xl, 0.45, 1.0), COLOR, (1.0, 0.74, 0.18), M=giro(au, L((xl + xr) / 2, d0 - 0.12, zm - 0.45)))  # its edge
    caja(m, (0, 0, 0), (xr - xl, 0.62, 0.16), COLOR, ORO_MIEL, M=giro(au, L((xl + xr) / 2, d0 - 0.12, zm - 1.02)))
    # S11: honey tree-pillars carry that edge on pointed arches
    arcada(m, L(xl + 1.3, d0 + 0.1, z), L(xr - 0.5, d0 + 0.1, z), 4, zm - 1.05 - z, 0.72, (1.0, 0.78, 0.3), v * 3.2, vena=uso == "control")
    for j in range(10):  # warm lamps hanging under it
        q = L(xl + 2.5 + (xr - xl - 3.5) * j / 9, d0 + 1.7, zm - 1.5)
        bola(m, q, 0.28, 8, 5, mat=LUZ, col=(1.0, 0.84, 0.55))
        tubo(m, [q, q + Z * 1.2], 0.02, METAL, 3, col=ORO)
    # the rooms under it (S05): a cream wall with framed windows and doors, shelves on one side, an indoor garden on
    # the other, and the middle left open to the glass with a golden tree in it
    CREMA, MARCO = (1.0, 0.84, 0.6), (0.5, 0.33, 0.16)
    yw = d0 + 3.4
    xw = math.sqrt((radio_burbuja(P, G_ALTO - 1.0, 1.0) - 0.3) ** 2 - yw * yw)
    nb = 12
    for j in range(nb):
        x0, x1 = -xw + 2 * xw * j / nb, -xw + 2 * xw * (j + 1) / nb
        if j in (5, 6):  # the open middle
            continue
        q = [L(x0, yw, z), L(x1, yw, z), L(x1, yw, zm - 0.3), L(x0, yw, zm - 0.3)]
        hueco_ = (0.26, 0.7) if j in (0, 2, 7, 9) else (0.0, 0.6) if j in (4, 11) else None  # a window, a door, plain
        if hueco_ is None:
            m.add(q, [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, CREMA, fija=True)
        else:
            u0, u1 = hueco_
            Q = lambda f, t: q[0].lerp(q[1], f).lerp(q[3].lerp(q[2], f), t)
            for f0, f1, t0_, t1_ in ((0, 0.14, 0, 1), (0.86, 1, 0, 1), (0.14, 0.86, u1, 1), (0.14, 0.86, 0, u0)):
                if t1_ - t0_ > 0.01:
                    m.add([Q(f0, t0_), Q(f1, t0_), Q(f1, t1_), Q(f0, t1_)], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, CREMA, fija=True)
            m.add([Q(0.14, u0), Q(0.86, u0), Q(0.86, u1), Q(0.14, u1)], [(0, 1, 2, 3)], LUZ, (1.0, 0.86, 0.6) if u0 else (0.9, 0.7, 0.42), fija=True)
            for f0, t0_, f1, t1_ in ((0.14, u0, 0.14, u1), (0.86, u0, 0.86, u1), (0.14, u1, 0.86, u1), (0.5, u0, 0.5, u1), (0.14, (u0 + u1) / 2, 0.86, (u0 + u1) / 2)) + (((0.14, u0, 0.86, u0),) if u0 else ()):
                tubo(m, [Q(f0, t0_) - v * 0.05, Q(f1, t1_) - v * 0.05], 0.07, COLOR, 4, col=MARCO)
        xm = (x0 + x1) / 2
        if j in (1, 3):
            estanteria(m, L(xm, yw - 0.35, z), frente, 2.4, 2.8, 0.4, 5, "piezas" if uso == "talleres" else "libros")
        elif j in (8, 10):  # the garden side: big-leaved plants in tubs
            maceta(m, L(xm, yw - 1.0, z), 2.4, 30)
            helecho(m, L(xm + 0.9, yw - 1.7, z), 1.6)
    arbol_dorado(m, L(0.0, yw + 1.6, z), min(zm - z - 1.0, 5.4), 2.2)  # S05's golden tree in the opening
    with m.con(Matrix.Translation(o)):  # the floor: smooth light honey wood
        anillo(m, [(4.0 if P["hueco"] else 0.01, z + 0.02), (Rv * 0.985, z + 0.02), (Rv * 0.985, z - 0.05), (4.0 if P["hueco"] else 0.01, z - 0.05)], 48, COLOR, (1.0, 0.76, 0.4))
    # Round tables with their chairs on the floor before the arches. Where a stair comes up from below (libre), the
    # way from it to the gallery's stair goes round the well at 6.5 m: nothing stands within a metre of that ring.
    mesas = {"talleres": ((-11.5, 1.6, 1.2, 4), (9.6, 0.6, 1.4, 5)), "salud": ((-9.0, 0.0, 1.7, 6), (7.6, 0.0, 1.7, 6)),
             "control": ((-10.4, -0.6, 1.7, 6),)}
    for x_, y_, r_, n_ in mesas.get(uso, ()):
        mesa_redonda(m, L(x_, y_, z), r_, n_)
    # on the gallery (S05): a pavilion of light wood, open in front, its shelves full; tables at the railing where
    # people stand; a leafy tree at each end
    e = Rv / 19.0
    xp0, xp1, yp0, yp1 = -10.0 * e, -0.6 * e, d0 + 2.8, d0 + 4.8
    hp = next((h_ for h_ in (4.0, 3.6, 3.2, 2.8) if radio_burbuja(P, G_ALTO + h_ + 0.4, 1.0) - 0.5 >= math.hypot(xp0, yp1)), 2.6)
    wp, xm, ym, PAB = xp1 - xp0, (xp0 + xp1) / 2, (yp0 + yp1) / 2, (1.0, 0.74, 0.38)
    pieza = lambda x, y, zz, sx, sy, sz, col: caja(m, (0, 0, 0), (sx, sy, sz), COLOR, col, M=giro(au, L(x, y, zm + zz)))
    pieza(xm, yp1, hp / 2, wp, 0.1, hp, (0.78, 0.52, 0.26))  # its back
    for x_ in (xp0, xp1):
        pieza(x_, ym, hp / 2, 0.14, yp1 - yp0, hp, PAB)
    pieza(xm, ym - 0.2, hp + 0.14, wp + 0.8, yp1 - yp0 + 0.9, 0.28, (1.0, 0.72, 0.3))  # its roof
    niveles = [hp * i / 5 for i in range(1, 5)]
    for h_ in niveles:
        pieza(xm, yp1 - 0.42, h_, wp, 0.75, 0.07, (0.62, 0.42, 0.2))
    for j in range(5):
        pieza(xp0 + wp * j / 4, yp0, hp / 2, 0.2, 0.2, hp, PAB)
        if 0 < j < 4:
            pieza(xp0 + wp * j / 4, yp1 - 0.42, hp / 2, 0.1, 0.75, hp, PAB)
    pieza(xm, yp0, 1.0, wp, 0.12, 0.12, PAB)
    for j in range(44):  # what its shelves hold
        e_ = m.rng.uniform(0.32, 0.55)
        pieza(xp0 + 0.4 + (wp - 0.8) * m.rng.random(), yp1 - 0.5, ([0.0] + niveles)[j % 5] + e_ * 0.5 + 0.04, e_, e_ * 0.8, e_ * m.rng.uniform(0.7, 1.2), m.rng.choice(((0.3, 0.5, 0.75), (0.92, 0.92, 0.88), (0.3, 0.6, 0.4), (0.75, 0.3, 0.25), (0.95, 0.75, 0.3))))
    for x_, y_ in ((2.4 * e, d0 + 2.0), (6.0 * e, d0 + 2.3), (-13.0 * e, d0 + 4.6)):
        mesa_redonda(m, L(x_, y_, zm), 0.8, 3)
    for x_, y_ in ((-13.6 * e, d0 + 1.9), (9.4 * e, d0 + 5.6)):
        arbolito(m, L(x_, y_, zm), 3.8, 1.6)
    # vines from the dome's top (S05: thick bright bunches hanging to the gallery's height)
    top = z + P["h"]
    copa(m, o + Z * (top - 0.6), (2.0, 2.0, 0.5), 24, 1.1, (0.75, 1.25, 0.45))
    for x_, largo, n_ in ((1.4, 7.5, 11), (-1.9, 4.2, 5), (-4.4, 3.0, 4)):  # a great bunch and two lesser ones
        for j in range(n_):
            q = L(x_ + 0.5 * math.cos(2.4 * j), 1.0 + 0.5 * math.sin(2.4 * j))
            liana(m, Vector((q.x, q.y, z + radio_h(P, math.hypot(x_, 1.0)) - 0.5)), largo * (1.0 - 0.12 * (j % 3)), 1.4, brillo=1.9)
    for x_ in (-1.2, 5.6, 8.2):  # and vines hanging from the gallery's edge
        liana(m, L(x_, d0 - 0.4, zm - 1.0), 2.4, 1.0, brillo=1.8)
    xa = lambda t: xl + 1.3 + (xr - xl - 1.8) * t  # along the arcade
    for t in (0.07, 0.19, 0.31, 0.43, 0.82, 0.93):  # S11: leafy trees and big plants in its bays
        arbolito(m, L(xa(t), d0 + 1.9, z), 4.7, 2.1)
    for t in (0.25, 0.5, 0.75):
        if math.hypot(xa(t) + 1.0, d0 - 0.9) > libre + 2.0:  # (clear of the way out of a stair from below)
            maceta(m, L(xa(t) + 1.0, d0 - 0.9, z), 2.2, 28)
    # trees along the glass round the front of the room
    for j in range(5):
        b = frente - 1.85 + 0.74 * (j + 0.5)
        if abs(vuelta(b - frente)) > 0.2 and abs(vuelta(b - (a0 - G_ARCO / 2))) > G_ARCO / 2 + 0.2:  # not on the door's way nor the stair's
            arbolito(m, o + polar(Rv * 0.84, b, z), 7.0, 3.0)
    # its warm lamps under the glass (the picture's lit pods)
    for i in range(14):
        bola(m, o + polar(Rv * 0.8, TAU * (i + 0.5) / 14, z + P["h"] * 0.42), 0.25, 8, 5, mat=LUZ, col=(1.0, 0.82, 0.5))
    # what S11 draws for its use, on the floor in front
    hacia = lambda b, r: o + polar(r, frente + b, z)
    if uso == "talleres":  # N3: long white workbenches, a hologram over the middle one, a great robot arm
        for x_, y_, w_ in ((-3.8, 1.0, 4.6), (-12.0, -1.5, 3.6), (-8.0, -13.0, 4.2), (7.0, -13.0, 4.2)):
            mostrador_blanco(m, L(x_, y_, z), au, w_, 1.2)
        with m.con(giro(au, L(-3.8, 1.0, z))):  # the hologram floating over the long bench: a sheet of light, its figures darker
            lamina_luz(m, 1.95, 2.8, 1.5)
            for sx in (-1.4, 1.4):
                tubo(m, [(sx, 0, 1.2), (sx, 0, 2.7)], 0.035, CIAN, 4, col=(1, 1, 1))
        robot_blanco(m, L(4.6, -2.7, z), au + math.pi, 0.85)
    elif uso == "salud":  # N6: big blue screens on stands, white lab desks with glowing displays, great plants
        for x_, y_, w_, h_, alto_ in ((-2.3, -5.0, 1.8, 1.3, 2.0), (3.6, -4.7, 1.6, 1.1, 1.75), (2.9, -1.2, 2.2, 1.2, 1.8), (-7.5, -1.5, 2.4, 1.4, 2.0)):
            pantalla_pie(m, L(x_, y_, z), au, w_, h_, alto_, clara=True)
            mostrador_blanco(m, L(x_ + 0.4, y_ - 1.5, z), au, 2.8, 1.0)
            holograma(m, L(x_ + 1.2, y_ - 1.5, z + 1.0), 0.3)
        with m.con(giro(au, L(-1.5, d0 - 0.6, z))):  # and one hung before the arches
            lamina_luz(m, 3.3, 3.2, 1.2)
        for x_, y_, e_ in ((-5.0, -4.8, 3.2), (5.6, -4.2, 3.0), (-13.5, -5.0, 2.6), (8.0, -1.0, 2.6)):
            maceta(m, L(x_, y_, z), e_, 34)
    elif uso == "biblioteca":  # N5 formación: a round floor ringed with light for movement and balance, low planters
        torno(m, o + Z * (z + 0.02), [(9.0, 0), (9.0, 0.04), (8.4, 0.04), (8.4, 0.0)], 48, CIAN, (0.8, 1, 1))
        torno(m, o + Z * (z + 0.01), [(8.4, 0.0), (8.4, 0.03), (libre, 0.03), (libre, 0.0)], 48, COLOR, (0.84, 0.88, 0.96))  # (S11 N5: pale blue, polished)
        for j in range(8):
            b = TAU * (j + 0.5) / 8
            if abs(vuelta(b - frente)) < 0.5 or abs(vuelta(b - fondo)) < 1.3 or abs(vuelta(b - (a0 - G_ARCO))) < 0.4:  # nor on the way to the gallery's stair
                continue
            caja(m, (0, 0, 0), (3.0, 1.0, 0.7), COLOR, (0.97, 0.78, 0.42), M=giro(b + math.pi / 2, o + polar(11.0, b, z + 0.35)))
            maceta(m, o + polar(11.0, b, z + 0.7), 1.2, 18)
        with m.con(giro(au, L(6.6, d0 - 0.6, z))):
            lamina_luz(m, 3.2, 3.0, 1.3)
        for s_ in (-1, 1):  # S11: a long honey counter down each side of the floor
            caja(m, (0, 0, 0), (1.2, 3.8, 0.9), COLOR, (0.97, 0.78, 0.42), M=giro(au, L(s_ * 8.0, 0.9, z + 0.45)))  # (short of the way to the gallery's stair)
            caja(m, (0, 0, 0), (1.5, 4.1, 0.08), COLOR, (1.0, 0.86, 0.6), M=giro(au, L(s_ * 8.0, 0.9, z + 0.94)))
    elif uso == "control":  # N7 energía: blue light veining the vaults from the tree-pillars up to the top, consoles
        for j in range(10):
            b = TAU * j / 10 + 0.2
            pie = o + polar(Rv * 0.7, b, z + 6.0)
            for s_ in (-0.36, -0.18, 0.0, 0.18, 0.36):  # (S11: fans of light filling the vaults)
                pts = [pie.lerp(o + polar(radio_burbuja(P, 6.0 + 12.0 * t_, 1.0) * (1 - 0.85 * t_ ** 2) - 0.6, b + s_ * (1 - t_), z + 6.0 + (P["h"] - 7.0) * t_), t_ ** 0.3) for t_ in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
                tubo(m, pts, 0.24 if s_ == 0 else 0.15, CIAN, 5, col=(0.75, 0.97, 1.0))
        for j in range(6):
            b = fondo + (j - 2.5) * 0.3
            caja(m, (0, 0, 0), (2.4, 0.12, 3.6), CIAN, (0.6, 0.9, 1.0), M=giro(au, L((j - 2.5) * 3.0 - 3.0, d0 + 0.6, zm + 2.0)))
        for j in range(4):
            b = frente + 1.0 + (j - 1.5) * 0.45 + (math.pi * 0.5 if j > 1 else 0)
            puesto(m, o + polar(9.5, b, z), b + math.pi / 2, 2.0, 0.8, 2)
    if P["hueco"]:
        torno(m, o + Z * (P["z"] - 24), [(0.75, 0), (0.75, 24 - 0.3), (0.28, 24 - 0.1), (0.28, 24 + 1.1), (0.01, 24 + 1.2)], 12, METAL, ORO)  # the stair's gold post, a newel in the room


# The galleries one walks on (S05's module gallery, S06's ring over the hall), each with its stair up from its room's floor:
# its room, centre, deck height, radius (to the glass), well, the sector it keeps (pods: only the back half) or the well its
# stair leaves, and how high over the room's floor.
GALERIAS = {}
G_ALTO = 6.8  # a pod's gallery over its floor (S05's section: at two fifths of the dome's height)
G_ARCO = 0.6  # the arc its stair sweeps along the glass, radians
ESCALERA_SALON = RAD(234)  # the hall's gallery stair: between two inner pillars, clear of doors and benches


G_FRENTE = 4.0  # a pod's gallery front: a straight edge this far behind its centre (S05's section)
G_LADO = 1.2  # its end where the stair arrives, this angle from the back


def _galerias():
    P = PISOS["A-n4"]
    C = polar(21.5, ESCALERA_SALON)
    CARACOLES.append(("A-n4-galeria", (C.x, C.y), P["z"], P["z"] + 11.0, 0.8, 3.4, 11.0 / (0.6 * TAU * 2.1), ESCALERA_SALON + RAD(100)))
    ro = radio_burbuja(P, 11.0) - 0.15
    # The well's inner arc through the middle of the stair's top step (it comes out inwards): drawn by its outermost corner
    # it would leave a strip between the step and the slab where she finds neither.
    cc = corte_de("A-n4-galeria", (0.0, 0.0))
    fin = ESCALERA_SALON + RAD(100)
    rf = (C.to_2d() + Vector((math.cos(fin), math.sin(fin))) * 1.7).length
    GALERIAS["A-n4-galeria"] = {"de": "A-n4", "c": (0.0, 0.0), "z": P["z"] + 11.0, "ri": 15.0, "ro": ro, "R": ro + 0.45, "hueco": 14.9,
                                "corte": (rf if cc[4] == 0 else cc[0],) + tuple(cc[1:4]), "sobre": 11.0}
    for k, P in PISOS.items():
        if P["tipo"] != "capsula":
            continue
        c, frente = centro_de(k), frente_de(k)
        fondo = frente + math.pi
        rout = radio_burbuja(P, G_ALTO, 1.0) - 0.15
        rin = G_FRENTE  # (its front is straight: the plan's ring from there is fenced off by its railing)
        a0, a1 = fondo - G_LADO, fondo + math.acos(G_FRENTE / rout) - 0.03
        CARACOLES.append((f"{k}-galeria", (c.x, c.y), P["z"], P["z"] + G_ALTO, rout - 3.6, rout - 0.9, G_ARCO / TAU, a0))
        GALERIAS[f"{k}-galeria"] = {"de": k, "c": (c.x, c.y), "z": P["z"] + G_ALTO, "ri": rin, "ro": rout, "R": rout + 0.45, "hueco": rin - 0.1,
                                    "a0": a0, "a1": a1, "corte": (rin - 0.5, rout + 1.0, a1, a0 + TAU), "sobre": G_ALTO}


_galerias()


CAMAS, ASIENTOS = [], []  # each bed (deck, its foot, mattress height, head angle) and chair (deck, where, height, faces)


def liana(m, p, largo, t, fuera=(0, 0, 0), brillo=1.0):
    """The picture's long dark-green vines: dense foliage cards down from p, thinner to the tip, seen from every distance."""
    p, f = Vector(p), Vector(fuera)
    n = max(3, round(largo / (t * 0.45)))
    for i in range(n):
        k = i / n
        o = Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0)) * t * 0.18
        d = f * 0.6 + Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.15))
        g = m.rng.uniform(0.42, 0.62) * brillo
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
    # S11 N1/N2 and S05 «residencial»: honey tree-pillar arches inside the glass, open towards the trunk; a ribbed
    # honey ceiling with a ring lamp; plants by the glass
    pilares_arco(m, c, Rv - 0.5, 12, z0, z0 + alto * 0.78, RAD(45) + hacia, lambda a: abs(vuelta(a - hacia)) < 0.6, g=0.42)
    with m.con(Matrix.Translation(c)):
        anillo(m, [(0.8, z1 - 0.25), (Rv - 0.2, z1 - 0.25), (Rv - 0.2, z1 - 0.1), (0.8, z1 - 0.1)], 32, CALIDA, MIEL)
    for i in range(12):
        a = TAU * i / 12
        tubo(m, [c + polar(0.9, a, z1 - 0.3), c + polar(Rv * 0.5, a, z1 - 0.55), c + polar(Rv - 0.4, a, z1 - 0.3)], 0.12, CALIDA, 5, col=MIEL)
    tubo(m, [c + polar(2.6, TAU * j / 32, z1 - 1.1) for j in range(33)], 0.09, LUZ, 6, col=(1.0, 0.9, 0.7))
    for j in range(4):
        tubo(m, [c + polar(2.6, TAU * j / 4, z1 - 1.1), c + polar(2.6, TAU * j / 4, z1 - 0.3)], 0.02, METAL, 3, col=ORO)
    for d in (180, 150, 210) if P.get("uso") == "cocina" else (45, 315):
        maceta(m, c + polar(Rv - 1.3, hacia + RAD(d), z0), 1.5, 24)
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
        # S11 N1: a honey counter along the glass with its produce, and raised beds of greens beside it
        with m.con(Matrix.Translation(c)):
            mostrador(m, Rv - 1.0, hacia + RAD(160), hacia + RAD(200), z0, 0.95, 6)
            mostrador(m, Rv - 3.4, hacia + RAD(166), hacia + RAD(194), z0, 0.95, 5)  # and its island, with greens on it
        for d in (170, 180, 190):
            maceta(m, c + polar(Rv - 3.6, hacia + RAD(d), z0 + 0.95), 0.8, 14)
        for d in (165, 180, 195):
            for q_ in range(3):
                bola(m, c + polar(Rv - 1.15, hacia + RAD(d + q_ * 3 - 3), z0 + 1.02), 0.12, 6, 4, mat=COLOR, col=((0.9, 0.3, 0.1), (0.95, 0.75, 0.15), (0.35, 0.6, 0.2))[q_])
        with m.con(Matrix.Translation(c)):
            for a0 in (RAD(140), RAD(205)):
                bancal(m, Rv - 1.9, Rv - 0.7, hacia + a0, hacia + a0 + RAD(16), z0, 0.6, 1.3)
    else:  # the residence: nine beds, heads to the glass, from one side of the way in to the other
        for j in range(9):
            a = hacia + RAD(60 + 30 * j)
            q = c + polar(Rv - 2.6, a, z0)
            cama(m, q, a, 1.5, (0.92, 0.68, 0.38), (0.93, 0.91, 0.86), base=(1.0, 0.76, 0.48))  # S11 N2: wide beds, white bedding, light honey wood
            if j < 8:  # and a plant between each two, by the glass
                maceta(m, c + polar(Rv - 1.1, a + RAD(15), z0), 1.3, 20)
            CAMAS.append((k, *(q + polar(0.15, a)).to_2d(), z0 + 0.62, a))
    for i in range(8):  # small warm wall lights on the pillars
        bola(m, c + polar(Rv - 0.9, hacia + RAD(45 + 30 * i), z0 + 2.2), 0.14, 6, 4, mat=LUZ, col=(1.0, 0.85, 0.6))
    torno(m, c + Z * (P["z"] - 4.0), [(0.7, 0), (0.7, 16.0)], 12, METAL, ORO)  # its gold post, hung from the deck


# ── The hanging pods' rooms as scenes apart ───────────────────────────────────────────────────────────────────────
# Berón 2026-12-22: «cada edificio tendrá su interior como si fuese una escena aparte… lo primordial es máxima similitud
# modelo/diseño». S11's bands N1 and N2 draw wide halls; the pods the picture hangs under the decks are small. So the
# room one enters is its own, wider scene; from outside one sees the pod and its painted inside.
RADIO_SALA = {"B-n2": 15.5, "C-n2": 15.5}
ALTO_SALA = 7.6
ANCHA = 1.8  # how much farther from its middle than the pod's the hall has its tables, beds and stair (and its people, in the game)
ARCADA_SALA = 12.3  # its inner ring of tree-pillars, right behind the beds
PARAN = {}  # each such room's obstacles round its middle (x, y, r), for the game
# Its view (one arrives so): the eye and what it looks at (radius, degrees from the way in). N2: along the beds, heads to
# the arches, a pillar between each two; N1: down the path between the beds of greens and the counters.
VISTA_SALA = {"B-n2": ((6.2, 215.0), (11.0, 165.0)), "C-n2": ((7.0, 95.0), (12.3, 140.0))}


def cama_baja(m, q, a):
    """S11 N2's bed: a low honey platform, a thick pale mattress, a grey throw and pillows; its head towards a."""
    L, W = 2.2, 1.9
    with m.con(giro(a, q)):
        caja(m, (L / 2 - 0.05, 0, 0.16), (L + 0.5, W + 0.5, 0.32), COLOR, (0.97, 0.76, 0.42))
        caja(m, (L / 2 - 0.05, 0, 0.45), (L, W, 0.26), TELA, (1.0, 0.99, 0.96), bisel=0.25)
        caja(m, (L * 0.2 - 0.05, 0, 0.59), (L * 0.4, W + 0.04, 0.06), TELA, (0.8, 0.76, 0.7), bisel=0.3)
        for s_ in (-0.48, 0.48):
            caja(m, (L - 0.42, s_, 0.65), (0.42, 0.74, 0.16), TELA, (0.99, 0.98, 0.95), bisel=0.4)
        caja(m, (L - 0.75, 0, 0.66), (0.3, 0.6, 0.14), TELA, (0.4, 0.42, 0.46), bisel=0.4)
        caja(m, (L + 0.14, 0, 0.5), (0.16, W + 0.36, 1.0), TELA, (0.34, 0.36, 0.42), bisel=0.2)


def bancal_verde(m, r0, r1, a0, a1, z, h=0.62):
    """S11 N1's raised bed (round the origin, in radians): light honey boards, dark soil, rows of bright low greens."""
    n = max(3, round((a1 - a0) * r1 / 0.8))
    arco_macizo(m, r0, r1, z, z + h, a0, a1, n, COLOR, (0.97, 0.76, 0.42))
    arco_macizo(m, r0 + 0.08, r1 - 0.08, z + h - 0.02, z + h + 0.02, a0, a1, n, COLOR, (0.22, 0.14, 0.08))
    for f in (0.2, 0.5, 0.8):
        r = r0 + (r1 - r0) * f
        k_ = max(2, round((a1 - a0) * r / 0.24))
        for i in range(k_):
            luz = m.rng.uniform(0.85, 1.05)
            for _ in range(4):
                ramo(m, polar(r + m.rng.uniform(-0.12, 0.12), a0 + (a1 - a0) * (i + m.rng.random()) / k_, z + h + m.rng.uniform(0.1, 0.34)), polar(0.5, m.rng.random() * TAU, 0.85), m.rng.uniform(0.38, 0.56), (0.7 * luz, 1.0 * luz, 0.36 * luz), FOLLAJE if i % 2 else HIEDRA, (0,))


def sala_colgante(m, k):
    """A hanging pod's room as S11 draws it (N1, the kitchen: beds of greens, curved honey counters with their produce,
    trees; N2, the residence: low wide beds of pale bedding before golden arches, plants and curtains): a wide hall, a
    ring of golden tree-pillars and their pointed arches, a walk of trees beyond it and the glass. Its tables, beds and
    stair stand where the pod's do in the plan, ANCHA times as far from its middle (so do its people, in the game)."""
    P = PISOS[k]
    c = centro_de(k).to_2d().to_3d()
    z0, R, zt = P["z"] + PISO_M, RADIO_SALA[k], P["z"] + PISO_M + ALTO_SALA
    hacia = math.atan2(*reversed(tuple(Vector(EJE_ALTO[k[0]]) - c.to_2d())))
    paran = PARAN.setdefault(k, [])
    paran.clear()
    para = lambda p, r: paran.append((p.x - c.x, p.y - c.y, r))
    en = lambda r, grados, zz=0.0: c + polar(r, hacia + RAD(grados), z0 + zz)
    cocina = P.get("uso") == "cocina"
    oro = (1.0, 0.87, 0.5)
    torno(m, c + Z * (z0 - 0.3), [(R + 0.8, 0), (R + 0.8, 0.3)], 48, COLOR, (0.98, 0.86, 0.62))  # the floor: pale honey, in rings of boards
    with m.con(Matrix.Translation(c)):
        for i in range(1, 11):
            anillo(m, [(1.5 * i - 0.03, z0), (1.5 * i + 0.03, z0), (1.5 * i + 0.03, z0 + 0.006), (1.5 * i - 0.03, z0 + 0.006)], 48, COLOR, (0.9, 0.74, 0.48))
    # S11: the golden tree-pillars and their pointed arches right behind the beds and counters, a pillar between each two
    pilares_arco(m, c, ARCADA_SALA, 12, z0, z0 + 3.8, RAD(45) + hacia, g=0.62, col=oro, abanico=(2.4, ALTO_SALA - 3.95), punta=0.72)
    with m.con(Matrix.Translation(c)):  # (the beam over them, a shade deeper: the arches stand out against it)
        anillo(m, [(ARCADA_SALA - 0.3, z0 + 3.7), (ARCADA_SALA + 0.3, z0 + 3.7), (ARCADA_SALA + 0.3, zt), (ARCADA_SALA - 0.3, zt)], 48, COLOR, (0.95, 0.7, 0.3))
    grande = (168,) if cocina else ()
    for j in range(12):
        d = 45 + 30 * j
        para(en(ARCADA_SALA, d), 0.95)
        maceta(m, en(ARCADA_SALA + 1.0, d), 1.3, 20)
        platanera(m, en(R - 1.2, d), 3.0, 8)  # the walk beyond, full of green: great leaves behind each pillar
        para(en(R - 1.2, d), 0.6)
        d += 15  # and a low broad tree in each arch
        if not any(abs(d - g_) < 25 for g_ in grande):
            arbolito(m, en(R - 1.7, d), 3.4, 2.5)
            para(en(R - 1.7, d), 1.3)
    for d in grande:  # S11 N1: the great tree at the end of the path
        arbolito(m, en(R - 2.2, d), 4.6, 3.6)
        para(en(R - 2.2, d), 1.8)
    n = 16
    for i in range(2 * n):  # the glass, in gold bars
        a0, a1 = hacia + TAU * i / (2 * n), hacia + TAU * (i + 1) / (2 * n)
        m.add([c + polar(R, a0, z0), c + polar(R, a1, z0), c + polar(R, a1, z0 + 6.5), c + polar(R, a0, z0 + 6.5)], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.95, 0.95), 0.06), fija=True)
        tubo(m, [c + polar(R, a0, z0), c + polar(R, a0, z0 + 6.5)], 0.07, METAL, 4, col=ORO)
    for h in (1.05, 3.4):
        tubo(m, [c + polar(R, TAU * j / 64, z0 + h) for j in range(65)], 0.05, METAL, 4, col=ORO)
    pozo = 2.6 * ANCHA + 0.35
    with m.con(Matrix.Translation(c)):  # a gold band over the glass; the ribbed honey ceiling with its rings of light
        anillo(m, [(R - 1.0, z0 + 5.6), (R + 0.1, z0 + 5.6), (R + 0.1, zt), (R - 1.0, zt)], 48, COLOR, oro)
        anillo(m, [(pozo, zt - 0.15), (R, zt - 0.15), (R, zt), (pozo, zt)], 48, CALIDA, MIEL)
        anillo(m, [(pozo, zt - 0.3), (pozo + 0.25, zt - 0.3), (pozo + 0.25, zt + 9.0), (pozo, zt + 9.0)], 24, COLOR, (1.0, 0.8, 0.4))  # the stair's well, on up
    for i in range(n):
        a = hacia + TAU * i / n
        tubo(m, [c + polar(pozo + 0.2, a, zt - 0.3), c + polar(R * 0.6, a, zt - 0.5), c + polar(R - 1.2, a, zt - 0.3)], 0.13, CALIDA, 5, col=MIEL)
    for r_ in (7.0, 10.6):
        tubo(m, [c + polar(r_, TAU * j / 48, zt - 0.75) for j in range(49)], 0.08, LUZ, 6, col=(1.0, 0.9, 0.7))
    torno(m, c + Z * z0, [(0.7, 0), (0.7, ALTO_SALA + 9.0)], 12, METAL, ORO)  # the pod's gold post and the stair up round it,
    with m.con(Matrix.Translation(c) @ Matrix.Diagonal((ANCHA, ANCHA, 1, 1)) @ Matrix.Translation(-c)):  # as wide as the hall
        escalera(m, f"{k[0]}-n3")
    para(c, pozo - 0.1)
    if cocina:
        for d in (75, 125, 235, 285):  # the pod's four tables of three
            a = hacia + RAD(d)
            p = c + polar(P["Rv"] * 0.68 * ANCHA, a, z0)
            mesa_redonda(m, p, 0.75 * ANCHA, 0, a0=a)
            maceta(m, p + Z * 0.74, 0.7, 12)
            for s in range(3):
                u = a + TAU * s / 3
                silla(m, p + polar(1.05 * ANCHA, u), u + math.pi)
            para(p, 1.05 * ANCHA + 0.4)
        with m.con(Matrix.Translation(c)):
            for a0, a1, r0, r1 in BARRAS:  # S11 N1: curved honey counters with a pale top
                arco_macizo(m, r0, r1, z0, z0 + 0.88, hacia + RAD(a0), hacia + RAD(a1), 12, COLOR, (0.97, 0.76, 0.42))
                for r_ in (r0 - 0.01, r1 + 0.01):  # (its boards, upright)
                    for j in range(round(RAD(a1 - a0) * r_ / 0.22) + 1):
                        b = hacia + RAD(a0) + j * 0.22 / r_
                        tubo(m, [polar(r_, b, z0 + 0.04), polar(r_, b, z0 + 0.86)], 0.018, COLOR, 3, col=(0.82, 0.56, 0.26))
                arco_macizo(m, r0 - 0.1, r1 + 0.1, z0 + 0.88, z0 + 0.96, hacia + RAD(a0), hacia + RAD(a1), 12, COLOR, (0.97, 0.93, 0.85))
                for b in (0.18, 0.62):  # its dark hob and sink
                    arco_macizo(m, r0 + 0.15, r1 - 0.15, z0 + 0.955, z0 + 0.975, hacia + RAD(a0 + (a1 - a0) * b), hacia + RAD(a0 + (a1 - a0) * (b + 0.16)), 4, COLOR, (0.16, 0.16, 0.18))
            for a0, a1, r0, r1 in VERDES:  # and raised beds of greens
                bancal_verde(m, r0, r1, hacia + RAD(a0), hacia + RAD(a1), z0)
        for a0, a1, r0, r1 in BARRAS + VERDES:
            pasos = max(1, round(RAD(a1 - a0) * r1 / 1.0))
            for j in range(pasos + 1):
                para(en((r0 + r1) / 2, a0 + (a1 - a0) * j / pasos), (r1 - r0) / 2 + 0.25)
        for a0, a1, r0, r1 in BARRAS:  # their produce: bowls of greens, fruit
            for i, d in enumerate(range(int(a0) + 2, int(a1), 3)):
                q = en((r0 + r1) / 2, d, 0.96)
                if (a1 - a0) * 0.16 < (d - a0) % ((a1 - a0) * 0.44) < (a1 - a0) * 0.36:
                    continue  # (the hob and the sink)
                if i % 3 == 0:
                    maceta(m, q, 0.5, 10)
                else:
                    for j in range(3):
                        bola(m, q + polar(0.13, TAU * j / 3 + d, 0.06), 0.07, 6, 4, mat=COLOR, col=((0.9, 0.3, 0.1), (0.95, 0.75, 0.15), (0.35, 0.6, 0.2))[(j + i) % 3])
    else:
        for j in range(9):  # the pod's nine beds, heads to the arches, each with its table and lamp, a plant and a rug
            a = hacia + RAD(60 + 30 * j)
            q = c + polar((P["Rv"] - 2.6) * ANCHA, a, z0)
            cama_baja(m, q, a)
            para(q + polar(0.55, a), 1.15)
            para(q + polar(1.65, a), 1.15)
            lado = polar(1, a + math.pi / 2)
            caja(m, (0, 0, 0), (0.55, 0.55, 0.5), COLOR, (0.95, 0.72, 0.38), M=giro(a, q + polar(1.95, a) + lado * 1.5 + Z * 0.25))
            bola(m, q + polar(1.95, a) + lado * 1.5 + Z * 0.68, 0.16, 6, 4, mat=LUZ, col=(1.0, 0.86, 0.58))
            caja(m, (0, 0, 0), (1.6, 2.6, 0.03), TELA, (0.9, 0.86, 0.76), M=giro(a, q + polar(-1.0, a) + Z * 0.015), bisel=0.01)
            # between it and the next, at the pillar's foot: a low honey console with its plants
            b = a + RAD(15)
            t = c + polar(ARCADA_SALA - 1.25, b, z0)
            caja(m, (0, 0, 0), (0.5, 1.6, 0.7), COLOR, (0.95, 0.72, 0.38), M=giro(b, t + Z * 0.35))
            caja(m, (0, 0, 0), (0.56, 1.7, 0.05), COLOR, (0.86, 0.6, 0.28), M=giro(b, t + Z * 0.72))
            for y_ in (-0.5, 0.45):
                maceta(m, t + polar(y_, b + math.pi / 2, 0.7), 0.6, 10)
            para(t, 0.9)
        for i in range(0, 2 * n, 8):  # pale curtains gathered at the glass, here and there
            a = hacia + TAU * (i + 0.5) / (2 * n)
            for s_ in (-1, 1):
                caja(m, (0, 0, 0), (0.7, 0.14, 5.6), TELA, (0.97, 0.95, 0.9), M=giro(a + s_ * 0.05 + math.pi / 2, c + polar(R - 0.35, a + s_ * 0.05, z0 + 2.8)), bisel=0.3)
        maceta(m, en(6.3, 134), 1.5, 24)  # (S11 N2: a great fern in the corner of its view)
        para(en(6.3, 134), 0.6)
        q, a = en(10.2, 22), hacia + RAD(22)  # S11 N2: a daybed by the way in
        with m.con(giro(a + math.pi / 2, q)):
            caja(m, (0, 0, 0.2), (2.3, 1.1, 0.4), MADERA, MIEL)
            caja(m, (0, 0, 0.5), (2.2, 1.0, 0.22), TELA, (0.9, 0.88, 0.84), bisel=0.25)
            for x_ in (-0.7, 0.0, 0.7):
                caja(m, (x_, 0.36, 0.78), (0.62, 0.22, 0.5), TELA, (0.62, 0.62, 0.64), bisel=0.4)
        para(q, 1.3)


# the kitchen's counters and beds of greens (from, to in degrees from the way in; radii): counters to the right of its
# view's path and beds to its left, as S11 N1; more beds in the walk beyond the arches
BARRAS = ((150, 184, 5.4, 6.3), (155, 172, 7.7, 8.6))
VERDES = ((180, 187, 8.3, 9.5), (189, 196, 8.3, 9.5), (176, 185, 10.2, 11.4), (187, 196, 10.2, 11.4), (198, 207, 10.2, 11.4), (140, 158, 10.2, 11.4), (180, 198, 13.3, 14.6))
SALAS_APARTE = {f"sala-{k}": ((lambda m, k=k: sala_colgante(m, k)), None) for k in RADIO_SALA}


def platanera(m, p, alto=3.8, n=9, mata=False):
    """A banana-like plant (S05's greenhouse): great bright paddle leaves arching up from a short green stem; mata: a
    bush of them, leafy from the ground up."""
    p = Vector(p)
    tubo(m, [p, p + Z * alto * 0.45], 0.15, COLOR, 7, col=(0.42, 0.58, 0.2))
    for i in range(n):
        a = TAU * i / n * 2.4 + m.rng.uniform(-0.3, 0.3)
        largo, sube = alto * m.rng.uniform(0.55, 0.8), m.rng.uniform(0.75, 1.1)
        base, d, lado = p + Z * alto * m.rng.uniform(0.02 if mata else 0.3, 0.45), polar(1, a), polar(1, a + math.pi / 2)
        vs = []
        for j in range(6):
            t = j / 5
            c = base + d * (largo * 0.75 * t) + Z * (largo * 1.2 * (sube * t - 0.55 * t * t))
            w = largo * 0.16 * (0.12 + 0.88 * math.sin(math.pi * min(t, 0.97)) ** 0.7)
            vs += [c - lado * w + Z * w * 0.25, c, c + lado * w + Z * w * 0.25]  # (a shallow V along its midrib)
        fs = [q for j in range(5) for b in (3 * j, 3 * j + 1) for q in ((b, b + 1, b + 4, b + 3), (b + 3, b + 4, b + 1, b))]  # both sides
        g = m.rng.uniform(0.8, 1.0)
        m.add(vs, fs, COLOR, (0.5 * g, 0.82 * g, 0.14 * g) if mata and i % 3 == 0 else (0.36 * g, 0.78 * g, 0.16 * g), fija=True, nivel=(0,))


def invernadero(m, k):
    """A side deck's greenhouse dome round its trunk, full of beds of crops and climbing green."""
    P = PISOS[k]
    c, z = centro_de(k), P["z"] + PISO_M
    t = k[0]
    llega = [POD_ANG[t] - RAD(7), POD_ANG[t] + RAD(7)]  # where the pod's stair comes up, under its glass
    dentro = "nervio" in P  # (seen from inside, por_dentro: S05's thin dark ribs, a pale honey floor)
    burbuja(m, c, z, P["Rv"], P["h"], n=24, aros=(0.2, 0.5, 0.75), puertas=rumbos(k) + [RAD(-90)] + llega, techo=0.0 if dentro else P["hueco"] + 0.3, base=0.92, oro=P.get("nervio"), mate=dentro, grueso=0.17 if dentro else None)  # (inside, a whole dome as S05's: no trunk goes through that scene)
    if dentro:
        corte = corte_de(k)
        with m.con(Matrix.Translation(c.to_2d().to_3d())):
            for i in range(round((P["Rv"] - P["hueco"] - 1.0) / 2.0)):
                r0, r1 = P["hueco"] + 1.0 + 2.0 * i, P["hueco"] + 3.0 + 2.0 * i
                a0, a1 = (corte[3], corte[2] + TAU) if corte and r1 > corte[0] and r0 < corte[1] else (0.0, TAU)
                anillo(m, [(r0, z + 0.02), (r1 - 0.05, z + 0.02), (r1 - 0.05, z + 0.05), (r0, z + 0.05)], 48, COLOR, (0.82, 0.62, 0.34), a0, a1)
                anillo(m, [(r1 - 0.05, z + 0.02), (r1, z + 0.02), (r1, z + 0.045), (r1 - 0.05, z + 0.045)], 48, COLOR, (0.72, 0.52, 0.28), a0, a1)
        # and no trunk goes up through that scene: its middle is a garden of great leaves
        torno(m, c.to_2d().to_3d() + Z * (z + 0.84), [(P["hueco"] + 1.5, 0.0), (0.01, 0.04)], 48, MUSGO, (0.42, 0.32, 0.2))
        for i in range(18):
            platanera(m, c.to_2d().to_3d() + polar((P["hueco"] - 0.5) * math.sqrt((i + 0.5) / 18), 2.4 * i, z + 0.86), m.rng.uniform(2.2, 3.0), 14, mata=True)
    with m.con(Matrix.Translation(c.to_2d().to_3d())):
        for i in range(6):
            a0 = TAU * i / 6 + 0.12
            if i != 4:  # (the arc before the way in is the round bed on legs, below)
                bancal(m, 14.2, 16.0, a0, a0 + TAU / 6 - 0.24, z, 0.8, 0.7)  # S05: a honey-rimmed bed of low greens
    o = c.to_2d().to_3d()
    r0 = P["hueco"] + 1.2  # S05 «producción ligera»: the round raised bed round the trunk in its honey rim
    with m.con(Matrix.Translation(o)):
        anillo(m, [(r0, z), (r0 + 1.8, z), (r0 + 1.8, z + 0.85), (r0 + 1.55, z + 0.9), (r0 + 0.25, z + 0.9), (r0, z + 0.85)], 48, COLOR, (0.97, 0.78, 0.42))
        anillo(m, [(r0 + 0.25, z + 0.86), (r0 + 1.55, z + 0.86), (r0 + 1.55, z + 0.92), (r0 + 0.25, z + 0.92)], 48, MUSGO, (0.42, 0.32, 0.2))
    for i in range(36):
        a = TAU * i / 36 + m.rng.uniform(-0.05, 0.05)
        mata(m, o + polar(r0 + 0.9, a, z + 0.9), (0.9, 0.9, 1.6), 12, 0.8)
        helecho(m, o + polar(r0 + 0.7, a, z + 0.9), 3.2, a)
        if i % 2 == 0:  # and behind them, a wall of great-leaved plants
            platanera(m, o + polar(r0 + 0.8, a, z + 0.9), m.rng.uniform(3.2, 4.4))
    # S05 «producción ligera»: before the way in, the round raised bed on its legs, a thick honey rim full of low greens
    T = o + polar(17.7, RAD(-90), z)
    torno(m, T + Z * 0.86, [(1.86, 0.0), (2.1, 0.08), (2.2, 0.24), (2.09, 0.36), (1.91, 0.34), (1.9, 0.3)], 36, COLOR, (0.97, 0.78, 0.42))
    torno(m, T + Z * 1.15, [(1.9, 0.0), (1.9, 0.025)], 36, COLOR, (0.2, 0.13, 0.08))
    with m.con(Matrix.Translation(T)):
        anillo(m, [(1.58, 0.25), (1.74, 0.25), (1.74, 0.37), (1.58, 0.37)], 36, COLOR, (0.9, 0.68, 0.34))
    for i in range(8):
        caja(m, T + polar(1.66, TAU * (i + 0.5) / 8, 0.44), (0.2, 0.2, 0.88), COLOR, (0.9, 0.68, 0.34))
    for i in range(44):
        q = T + polar(1.7 * math.sqrt(m.rng.random()), m.rng.random() * TAU, 1.18)
        mata(m, q, (0.46, 0.46, 0.4), 7, 0.46)
    helecho(m, T + Z * 1.18, 1.3, 0.4)
    for j in range(15):  # and a wall of great-leaved plants behind it, from side to side
        b = (j - 7) * 0.1
        platanera(m, o + polar(r0 + 1.1 + 0.45 * (j % 2), RAD(-90) + b, z + 0.9), m.rng.uniform(4.2, 5.4) if abs(b) > 0.35 else m.rng.uniform(2.9, 3.7), 18, mata=True)  # (on the bed round the trunk; S05: lower in the middle, the glass over them)
    for b in (-0.62, -0.42, 0.42, 0.62):  # and by the glass either side of the way in
        platanera(m, o + polar(20.6, RAD(-90) + b, z), m.rng.uniform(4.4, 5.4), 11)
    eje_, r_esc = next((Vector((*x[1], z)), x[5]) for x in CARACOLES if x[0] == k)  # the pod's stair, whose landing stays clear
    llegada = lambda q: (q - eje_).to_2d().length < r_esc + 1.8
    for s_ in (-1, 1):  # S05: masses of great leaves either side of the round bed, in honey planters
        for j in range(5):
            q = o + polar(16.6 + 1.3 * (j % 2), RAD(-90) + s_ * (0.25 + 0.055 * j), z)
            if llegada(q):
                continue
            torno(m, q, [(0.5, 0), (0.6, 0.55), (0.52, 0.6), (0.01, 0.55)], 12, COLOR, (0.97, 0.78, 0.42))
            platanera(m, q + Z * 0.5, m.rng.uniform(3.6, 4.8), 22, mata=True)
        for j in range(3):  # (and nearer the way in)
            q = o + polar(19.6 + 0.7 * (j % 2), RAD(-90) + s_ * (0.2 + 0.06 * j), z)
            if llegada(q):
                continue
            torno(m, q, [(0.5, 0), (0.6, 0.55), (0.52, 0.6), (0.01, 0.55)], 12, COLOR, (0.97, 0.78, 0.42))
            platanera(m, q + Z * 0.5, m.rng.uniform(3.2, 4.0), 20, mata=True)
    for i in range(round(P["Rv"] * 1.4)):  # big-leaved plants by the glass
        a = m.rng.random() * TAU
        if any(abs(vuelta(a - d)) < 0.12 for d in rumbos(k) + llega + [RAD(-90)]):
            continue
        helecho(m, o + polar(P["Rv"] * m.rng.uniform(0.84, 0.9), a, z), m.rng.uniform(2.2, 3.4), a)
    for i in range(round(P["Rv"] * 4)):
        a = m.rng.random() * TAU
        r = m.rng.uniform(17.0, P["Rv"] * 0.92)
        e = m.rng.uniform(1.6, 3.4)
        if abs(vuelta(a - RAD(-90))) < 0.3:  # the way in stays open
            continue
        if i < 2:  # (and a great fern either side of it)
            helecho(m, c.to_2d().to_3d() + polar(18.2, RAD(-90) + (0.26 if i else -0.26), z), 4.2, RAD(-90))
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
        sala = k.endswith("-galeria")  # a room's own stair (S05, S06): light honey wood, a wooden balustrade
        m.add(vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], COLOR if sala else MADERA, (1.0, 0.74, 0.38) if sala else m.var(), [cara[::-1], cara] + [[(u, 0), (u, 1.5), (u + 0.06, 1.5), (u + 0.06, 0)]] * 4, nivel=(0, 1))
    kp = max(8, round(TAU * r1 * v / 0.7))
    sala = k.endswith("-galeria")
    for rr in (r0 - 0.05, r1 + 0.05):
        pts = [c + polar(rr, a0 + TAU * v * i / kp, z0 + PISO_M + H * i / kp) for i in range(kp + 1)]
        for p, q in zip(pts, pts[1:]):
            viga(m, p - Z * 0.25, q - Z * 0.25, 0.2 if sala else 0.14, 0.75 if sala else 0.5, mat=COLOR, col=(1.0, 0.72, 0.32) if sala else CANTO, testa=False)
        if sala:  # (its railing starts two posts in, as the others': one comes onto its foot from the side too)
            tubo(m, [p + Z * 1.1 for p in pts[2:-1]], 0.09, COLOR, 6, col=(0.95, 0.68, 0.3))
            for p in pts[2:-1]:
                tubo(m, [p + Z * 0.1, p + Z * 1.1], 0.045, COLOR, 4, col=(1.0, 0.78, 0.42))
        elif rr > r0 or r0 > 3:
            pretil(m, [p + Z * 0.08 for p in pts[2:-2]], 6)
    for i in range(0, kp, 6):
        a = a0 + TAU * v * i / kp
        zz = z0 + H * i / kp
        if r0 > 3 and not sala:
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
    for i in range(round(L * 0.14)):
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


def en_capsula(p, mas=1.5):
    """Whether a point is inside one of the glass pods (or within mas of its glass)."""
    for k, P in PISOS.items():
        if P["tipo"] == "capsula" and P["z"] - 1 < p.z < P["z"] + P["h"] + mas and (p.to_2d() - Vector(P["c"])).length < P["Rv"] + mas:
            return True
    return False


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
            pts = [medio.lerp(c, 0.6), c + Vector((math.cos(a) * r[0] * 0.5, math.sin(a) * r[1] * 0.5, -r[2] * 0.4)), c + Vector((math.cos(a) * r[0] * 0.85, math.sin(a) * r[1] * 0.85, -r[2] * 0.1))]
            if any(en_capsula(p.lerp(q, t)) for p, q in zip(pts, pts[1:]) for t in (0, 0.25, 0.5, 0.75, 1)):
                continue  # not through a pod's glass (one ran across the control pod's gallery)
            rama(m, pts, [g * 0.5, g * 0.3, g * 0.12], 6, FICUS, CORTEZA_CLARA, nivel=(0, 1))
        copa(m, c, (r[0] * 1.05, r[1] * 1.05, r[2] * 1.1), round(15 * (r[0] + r[1])), 4.6, (1.3, 1.25, 0.6), 0.22)  # the picture's sunlit yellow-green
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
_BASE = {"sala": 0.9, "capsula": 1.0, "invernadero": 0.92}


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


SIN_ARBOL = ("A-n4", "B-n3", "C-n3")  # the rooms whose scene apart leaves their tree's wood out


def por_dentro():
    """The rooms as scenes apart need not match the outside (Berón 2026-12-21: «una escena de solo interior con exterior
    ficticio… no hace falta que tenga coherencia interior y exterior»): seen from inside, the hall has S06's dome, a low
    half ellipse resting on the deck (wide enough to clear its gallery), where the outside keeps the picture's bubble;
    the greenhouses, S05's thin dark ribs. Both get the sheets' pale honey floor over the deck's boards."""
    PISOS["A-n4"].update(Rv=34.0, h=30.0, base=1.0)
    for k in ("B-n3", "C-n3"):  # and the greenhouses, S05's thin dark ribs
        PISOS[k]["nervio"] = (0.15, 0.23, 0.19)
    next(d for d in DOMOS if d["k"] == "A-n4").update(R=34.0, h=30.0)


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    (GRUPOS.get(grupo) or SALAS_APARTE[grupo])[0](m)  # (a room that is a scene apart is no part of the building)
    return m


# ── Where one walks ──────────────────────────────────────────────────────────────────────────────────────────────────


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas, 200, [(z + 0.5, z + 1.6) for z in sorted({0.0} | {d["z"] for d in (*PISOS.values(), *GALERIAS.values())})])  # only what the plan reads
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    L = ["// Generado por tools/blender/matriz_fundacional.py al exportar el modelo: no se edita a mano. Metros del plano del modelo",
         "// (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "export const PLANO_MATRIZ = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, D in PISOS.items():
        c = centro_de(k)
        corte = corte_de(k)
        cs = f", corte: [{num(*corte[:2], corte[2] % TAU, corte[2] % TAU + (corte[3] - corte[2]))}]" if corte else ""
        if D["tipo"] in _BASE or D["tipo"] == "colgante":  # a glass room: its glass's radius at the floor
            cs += f", dentro: {num(D['Rv'] * _BASE.get(D['tipo'], 1.0))}"
        L.append(f'    {{ id: "{k}", bx: {num(c.x)}, by: {num(c.y)}, r: {num(D["R"])}, z: {num(c.z + PISO_M)}, hueco: {num(D["hueco"])}{cs}, ocupado: "{ocupado(P, c.x, c.y, D["R"], c.z, CELDA)}" }},')
    for k, G in GALERIAS.items():  # the galleries (only their sector, or round their stair's well)
        cx, cy = G["c"]
        r0, r1, b0, b1 = G["corte"]
        L.append(f'    {{ id: "{k}", bx: {num(cx)}, by: {num(cy)}, r: {num(G["R"])}, z: {num(G["z"] + PISO_M)}, hueco: {num(G["hueco"])}, corte: [{num(r0, r1, b0 % TAU, b0 % TAU + (b1 - b0))}], ocupado: "{ocupado(P, cx, cy, G["R"], G["z"], CELDA)}" }},')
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
    # the rooms, one at a time (render with only their group): «corte» views cut the model at the centre plane (the
    # camera clips what is in front of it), as the sheets' sections do
    "salon-corte": ("06-sala-central", (0, -1, 0), (470, 595, 800, 800), (75.0, 46.6), (0, 0, 91.3)),
    # (from the gallery's inner edge, as S06's detail: the far gallery crosses behind the trunk, its pillars at the sides)
    "salon-arbol": ("06-sala-central", "persp", (10, 843, 205, 1005), (1.2, 1), (0, 0, 87.7), (10.25, 10.25, 84.7), 21),  # (from the side away from the stairs' wells)
}
CORTE = {"salon-corte"}
CIELO_DE = {"salon-arbol": (0.1, 0.36, 0.95), "control": (0.1, 0.36, 0.95), "invernadero": (0.6, 0.8, 1.0)}  # the views whose sheet shows a blue sky through the whole dome
CORTE_Y = 0.24  # the pods' sections cut this share of their radius in front of the centre (their stair's foot shows)
SALA_DE = {"salon-corte": "A-n4", "salon-arbol": "A-n4"}  # each room view's room: its painted savanna goes round it
# each pod: its section against S05's «corte interior de módulo», and a look in from its door against its S11 band
_BANDA = {"talleres": (1270, 454, 1530, 522), "salud": (1270, 209, 1530, 277), "biblioteca": (1270, 292, 1530, 360), "control": (1270, 124, 1530, 194)}
for _k, _P in PISOS.items():
    if _P.get("uso") in _BANDA:
        _c, _f = centro_de(_k).to_2d().to_3d(), frente_de(_k)
        _w = 2 * _P["Rv"] * 1.04  # the sheet's dome fills its picture, seen a little from above (its floor shows)
        VISTAS[f"{_P['uso']}-corte"] = ("05-modulos", tuple(Vector((math.cos(_f), math.sin(_f), 0.1)).normalized()), (812, 600, 1165, 775), (_w, _w / 2.02), tuple(_c + polar(CORTE_Y * _P["Rv"], _f, _P["z"] + _w / 2.02 * 0.41)))
        CORTE.add(f"{_P['uso']}-corte")
        SALA_DE[f"{_P['uso']}-corte"] = SALA_DE[_P["uso"]] = _k
        _lente, _mira = (16, 3.4) if _P["uso"] == "control" else (22, 2.2)  # (N7's band looks up into its vaults)
        _ojo = _c + polar(10.7, _f, _P["z"] + 1.7)  # before the gallery's arches, which fill the band
        VISTAS[_P["uso"]] = ("11-interiores", "persp", _BANDA[_P["uso"]], (3.8, 1), tuple(_c + polar(2.0, _f + math.pi, _P["z"] + _mira)), tuple(_ojo), _lente)
        if _P["uso"] == "control":  # N7's band: from one side, across the tree-pillars to the gallery's stair and the lit vaults
            _u, _v = polar(1, _f + math.pi / 2), polar(1, _f + math.pi)
            VISTAS["control"] = VISTAS["control"][:4] + (tuple(_c + _u * 9.0 + _v * 3.0 + Z * (_P["z"] + 4.5)), tuple(_c - _u * 6.0 - _v * 9.0 + Z * (_P["z"] + 1.7)), 16)
for _k, _caja in (("B-n2", (1270, 614, 1530, 682)), ("C-n2", (1270, 534, 1530, 602))):  # the hanging pods: from the way in
    _c = Vector(PISOS[_k]["c"]).to_3d()
    _h = math.atan2(*reversed(tuple(Vector(EJE_ALTO[_k[0]]) - _c.to_2d())))
    SALA_DE[PISOS[_k]["uso"]] = _k
    # (its room as a scene apart, `sala-<k>`)
    VISTAS[PISOS[_k]["uso"]] = ("11-interiores", "persp", _caja, (3.8, 1), tuple(_c + polar(VISTA_SALA[_k][1][0], _h + RAD(VISTA_SALA[_k][1][1]), PISOS[_k]["z"] + 1.4)), tuple(_c + polar(VISTA_SALA[_k][0][0], _h + RAD(VISTA_SALA[_k][0][1]), PISOS[_k]["z"] + 1.4)), 16)
for _k in ("B-n3",):  # a greenhouse against S05's «producción ligera»
    _c = Vector(PISOS[_k]["c"]).to_3d()
    SALA_DE["invernadero"] = _k
    VISTAS["invernadero"] = ("05-modulos", "persp", (278, 848, 398, 958), (1.1, 1), tuple(_c + polar(16.0, RAD(-90), 88.57)), tuple(_c + polar(21.9, RAD(-90), 87.9)), 16)


def suelo_de_prueba():
    """The savanna's ground and sky for the views compared with the picture."""
    s = bpy.context.scene
    s.render.film_transparent = False
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.36, 0.62, 0.95, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    if "suelo" in s.collection.objects:
        return
    me = bpy.data.meshes.new("suelo")
    me.from_pydata([(-2000, -2000, 0), (2000, -2000, 0), (2000, 2000, 0), (-2000, 2000, 0)], [], [(0, 1, 2, 3)])
    mt = bpy.data.materials.new("hierba")
    mt.use_nodes = True
    mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.42, 0.4, 0.12, 1)
    me.materials.append(mt)
    s.collection.objects.link(bpy.data.objects.new("suelo", me))


def quitar_fondos(mundo):
    """Each view has its own backdrop: what the view before left (the section's paper and outline, a room's painted
    savanna, its light) goes before the next one is drawn."""
    for o in [o for o in bpy.data.objects if o.name.split("-")[0] in ("papel", "corte", "fondo")]:
        bpy.data.objects.remove(o, do_unlink=True)
    w = bpy.context.scene.world.node_tree.nodes["Background"]
    w.inputs[0].default_value, w.inputs[1].default_value = mundo


def fondo_de_sala(k, arboles=True, cielo=None):
    """A room's fake exterior for its views (Berón: «una escena de solo interior con exterior ficticio»): the painted
    savanna and its ground at the room's own floor, as the game's interior scene shows it."""
    if "fondo-" + k in bpy.data.objects:
        return
    from residencias_salas import sabana
    d = next(q for q in DOMOS if q["k"] == k)
    f = Malla("fondo-" + k, 3)
    with f.con(Matrix.Translation((*d["c"], d["z"]))):
        if arboles:  # (not behind a section: seen from above without perspective, far trees would stand in the sky)
            sabana(f, RADIO_SALA.get(k, d["R"]))
        r = 70.0  # (small: a section seen from above would show ground up to the sky)
        f.add([(-r, -r, -0.45), (r, -r, -0.45), (r, r, -0.45), (-r, r, -0.45)], [(0, 1, 2, 3)], COLOR, (0.62, 0.6, 0.26), fija=True)
    f.objeto()
    if cielo:  # a blue sky (its colour) over a room whose sheet shows it through the whole dome (unlit: the room's light is warm)
        n, vs, fs = 24, [], []
        for j in range(7):
            t = math.pi / 2 * j / 6
            vs += [(d["c"][0] + 69 * math.cos(t) * math.cos(TAU * i / n), d["c"][1] + 69 * math.cos(t) * math.sin(TAU * i / n), d["z"] + 69 * math.sin(t)) for i in range(n)]
        fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(6) for i in range(n)]
        me = bpy.data.meshes.new("fondo-cielo-" + k)
        me.from_pydata(vs, [], fs)
        mt = bpy.data.materials.new("cielo")
        mt.use_nodes = True
        mt.use_backface_culling = False
        mt.node_tree.nodes.clear()
        em, out = mt.node_tree.nodes.new("ShaderNodeEmission"), mt.node_tree.nodes.new("ShaderNodeOutputMaterial")
        em.inputs[0].default_value = (*cielo, 1)
        mt.node_tree.links.new(em.outputs[0], out.inputs[0])
        me.materials.append(mt)
        bpy.context.scene.collection.objects.link(bpy.data.objects.new("fondo-cielo-" + k, me))
    for o in bpy.data.objects:  # (a backdrop shades nothing: the sun comes into the room)
        if o.name.startswith("fondo-"):
            o.visible_shadow = False


def luces_de_sala(k):
    """The lamps' warm glow in a room's views (the game lights its rooms itself): the light from all round turns warm
    (point lights at its lamps cost the render minutes)."""
    w = bpy.context.scene.world.node_tree.nodes["Background"]
    w.inputs[0].default_value, w.inputs[1].default_value = (1.0, 0.9, 0.7, 1), 0.6
    # and pools of lamplight round it, without shadows (those are what cost): the sheets' glow on pillars and floor
    P = PISOS[k]
    o = centro_de(k).to_2d().to_3d() + Z * (P["z"] + PISO_M)
    R = RADIO_SALA.get(k, P["Rv"])
    dia = P["tipo"] == "invernadero"  # (S05's greenhouse is drawn by daylight: only a little of it)
    for n, f in ((6, 0.3), (10, 0.58), (14, 0.84)):
        for i in range(n):
            luz = bpy.data.objects.new(f"fondo-luz-{k}", bpy.data.lights.new("lampara", "POINT"))
            luz.data.energy, luz.data.color, luz.data.use_shadow, luz.data.shadow_soft_size = 40.0 if dia else 150.0, (1.0, 0.92, 0.75) if dia else (1.0, 0.78, 0.46), False, 0.6
            luz.location = o + polar(R * f, TAU * (i + 0.5 * (n % 4)) / n, 3.0)
            bpy.context.scene.collection.objects.link(luz)


def fondo_de_corte(k, f=None, cy=CORTE_Y, inclina=0.1, base=1.0, zc=None, bajo=True, cielo=((0.8, 0.92, 1.0), (0.22, 0.55, 0.95))):
    """What a pod's section is drawn on (S05's «corte interior de módulo»): white paper outside its cut, the cut's golden
    outline and base, and beyond the glass a blue sky with clouds over the plain and its trees."""
    if "corte-" + k in bpy.data.objects:
        return
    P = PISOS[k]
    o, f, Rv, h = centro_de(k).to_2d().to_3d() + Z * (P["z"] + PISO_M), frente_de(k) if f is None else f, P["Rv"], P["h"]
    yc, zc = -cy * Rv, 2 * Rv * 1.04 / 2.02 * 0.41 if zc is None else zc  # (f: towards the camera; bajo: paper under the floor too)
    u, v = polar(1, f + math.pi / 2), polar(1, f + math.pi)
    L = lambda x, y, zz=0.0: o + u * x + v * y + Z * zz
    C = lambda x, zz: L(x, yc + inclina * (zz - zc) + 0.06, zz)  # on the cut (the camera looks a little down: it leans back)
    rc = lambda dz: math.sqrt(max(0.01, radio_burbuja(P, dz, base) ** 2 - yc * yc))
    n = 28
    zs = [h * (1 - (1 - i / n) ** 2) for i in range(n + 1)]
    W, B = Rv * 1.6, (1.0, 1.0, 1.0)
    caras = []  # (its corners, its colour): flat, unlit
    for z0, z1 in zip(zs, zs[1:]):  # the paper, either side of the cut
        for s_ in (-1, 1):
            caras.append(([C(s_ * rc(z0), z0), C(s_ * W, z0), C(s_ * W, z1), C(s_ * rc(z1), z1)], B))
    caras.append(([C(-W, h), C(W, h), C(W, h + 8.0), C(-W, h + 8.0)], B))
    if bajo:  # (under the floor, right on the cut: the limb that carries the pod crosses it, and a gap would show slivers of it)
        caras.append(([C(-W, -30.0) - v * 0.05, C(W, -30.0) - v * 0.05, C(W, -1.3) - v * 0.05, C(-W, -1.3) - v * 0.05], B))
    for s_ in (-1, 1):
        if bajo:
            caras.append(([C(s_ * (rc(0) + 0.7), 0.0), C(s_ * W, 0.0), C(s_ * W, -1.3), C(s_ * (rc(0) + 0.7), -1.3)], B))
    yf = Rv + 3.0  # beyond the glass
    for i in range(12):
        t0, t1 = i / 12, (i + 1) / 12
        c0 = Vector(cielo[0]).lerp(Vector(cielo[1]), t0)  # (the sky, from the plain up)
        caras.append(([L(-W, yf, h * 1.2 * t0), L(W, yf, h * 1.2 * t0), L(W, yf, h * 1.2 * t1), L(-W, yf, h * 1.2 * t1)], tuple(c0)))
    caras.append(([L(-W, yf - 0.1, -3.0), L(W, yf - 0.1, -3.0), L(W, yf - 0.1, 1.9), L(-W, yf - 0.1, 1.9)], (0.82, 0.78, 0.3)))  # the plain
    caras.append(([L(-W, yf - 0.05, 1.9), L(W, yf - 0.05, 1.9), L(W, yf - 0.05, 3.0), L(-W, yf - 0.05, 3.0)], (0.5, 0.66, 0.8)))  # far hills
    for x_, z_, r_ in ((-0.55, 0.62, 1.5), (-0.3, 0.8, 1.2), (0.2, 0.7, 1.6), (0.5, 0.55, 1.3), (0.72, 0.3, 1.1), (-0.8, 0.3, 1.0)):  # clouds
        for j in range(4):
            cx, cz, rr = Rv * x_ + (j - 1.5) * r_ * 0.9, h * z_ + (0.3 if j in (1, 2) else 0), r_ * (1.0 if j in (1, 2) else 0.7)
            caras.append(([L(cx + rr * math.cos(TAU * i / 14), yf - 0.3, cz + rr * 0.6 * math.sin(TAU * i / 14)) for i in range(14)], B))
    me = bpy.data.meshes.new("papel-" + k)
    vs, fs = [], []
    for q, _ in caras:
        fs.append(tuple(range(len(vs), len(vs) + len(q))))
        vs.extend(tuple(p_) for p_ in q)
    me.from_pydata(vs, [], fs)
    tintas = {}
    for i, (_, col) in enumerate(caras):
        if col not in tintas:
            mt = bpy.data.materials.new("tinta")
            mt.use_nodes = True
            mt.use_backface_culling = False
            nt = mt.node_tree
            nt.nodes.clear()
            em, out = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
            em.inputs[0].default_value = (*col, 1)
            nt.links.new(em.outputs[0], out.inputs[0])
            me.materials.append(mt)
            tintas[col] = len(tintas)
        me.polygons[i].material_index = tintas[col]
    bpy.context.scene.collection.objects.link(bpy.data.objects.new("papel-" + k, me))
    m = Malla("corte-" + k, 3)
    tubo(m, [C(-rc(z_), z_) + v * 0.5 for z_ in zs] + [C(rc(z_), z_) + v * 0.5 for z_ in zs[::-1]], 0.6, COLOR, 8, col=(1.0, 0.74, 0.1))  # the cut's outline
    if bajo:
        caja(m, (0, 0, 0), (2 * rc(0) + 1.4, 0.5, 1.25), COLOR, (1.0, 0.76, 0.18), M=giro(f + math.pi / 2, C(0, -0.68) + v * 0.35))  # and its base
    for x_ in (-0.93, -0.84, -0.74, 0.74, 0.84, 0.93):  # trees outside, close to the glass
        arbolito(m, L(Rv * x_ * 1.02, yf - 4.0 - Rv * 0.35, -0.6), 6.5 + 2.0 * abs(x_), 2.6)
    m.objeto()
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.95, 1.0, 1)
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.75


def foto_lejos(ruta, hacia, centro, ancho, alto, px=620, persp=None, lente=50, corte=False):
    s = bpy.context.scene
    cam = s.camera
    cam.data.clip_start, cam.data.clip_end = (900.0 if corte else 0.5), 5000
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
        # the rooms themselves are scenes apart (mode «salas»): here only their faces' materials, for the tiling
    elif modo == "salas":
        # Each glass room its own scene (Berón 2026-12-21 21:52: «una escena de solo interior con exterior ficticio»): the
        # room with its deck, glass and ribs, its floor at 0 round its own middle, and the painted savanna round it
        # (resto: out dir, [rooms or «todas»], [the TS file of the rooms that are scenes apart]). The game's interior scene
        # loads them (lengai/domain/salas-interiores.ts).
        from residencias_salas import sabana
        os.makedirs(resto[0], exist_ok=True)
        por_dentro()
        quiero = resto[1].split(",") if len(resto) > 1 and resto[1] != "todas" else [d["k"] for d in DOMOS]
        arboles = {}
        for d in DOMOS:
            if d["k"] not in quiero:
                continue
            o = Vector((*d["c"], d["z"]))
            hasta = d["R"] + (2.0 if d["tambor"] else 1.2)
            nodos = []
            # the room's own part, and its tree's wood that crosses it (the trunk up a greenhouse, a limb through a pod);
            # or the room built as a scene apart (the hanging pods' wide halls of S11)
            aparte = d["k"] in RADIO_SALA
            if aparte:
                m = levantar("sala-" + d["k"])
                viejo, m.v = m.v, [v - o for v in m.v]
                nodos.append((d["k"], m.objeto(L=0)))
                m.v = viejo
            # (the hall and the greenhouses are drawn whole, with no wood through them: S06, S05; por_dentro. Of a room that is
            # a scene apart, the pod's own inside, as large as it is: for the inside «unido», salas-sitio.ts)
            propios = []
            for g in (d["k"],) if aparte else (d["k"],) if d["k"] in SIN_ARBOL else (d["k"], "arbol" + d["k"][0]):
                if g not in arboles:
                    arboles[g] = levantar(g)
                m = arboles[g]
                V = [v - o for v in m.v]

                def en_sala(i, m=m, V=V, hasta=hasta, d=d):
                    f = m.f[i]
                    p = sum((V[j] for j in f), Vector()) / len(f)
                    return m.mat[i] != INTERIOR and p.to_2d().length < hasta and -1.5 < p.z < d["h"] + 2.0
                ix = [i for i in m.en_nivel(0) if en_sala(i)]
                if ix:
                    viejo, m.v = m.v, V
                    propios.append((g, m.objeto(L=0, filtro=set(ix).__contains__)))
                    m.v = viejo
                if g == d["k"]:
                    del arboles[g]
            if aparte:
                escribir_glb(os.path.join(resto[0], f"matriz-{d['k']}-sitio.glb.gz"), propios)
            else:
                nodos += propios
            f = Malla("fondo", 3)
            sabana(f, RADIO_SALA.get(d["k"], d["R"]))
            ruta = os.path.join(resto[0], f"matriz-{d['k']}.glb.gz")
            escribir_glb(ruta, nodos + [("sabana", f.objeto(L=1))])
            print("SALA", d["k"], os.path.getsize(ruta), flush=True)
        if len(resto) > 2:  # the rooms that are scenes apart: where one walks in them (resto[2]: the TS file)
            num = lambda *v: ", ".join(f"{x:.2f}".rstrip("0").rstrip(".") for x in v)
            L = ["// Generado por tools/blender/matriz_fundacional.py (modo «salas»): no se edita a mano.",
                 "// Las salas de la Matriz que son escena aparte, más amplias que su cápsula (S11 N1 y N2): radio que se pisa, alto,",
                 "// cuánto más lejos de su centro que en la cápsula quedan sus mesas, camas, escalera y gente (`ancha`), dónde se llega",
                 "// y adónde se mira (la vista de la lámina) y lo que para (x, y, radio); en metros desde su centro (x este, y norte).",
                 "export const SALAS_APARTE_MATRIZ: Readonly<Record<string, { readonly r: number; readonly alto: number; readonly ancha: number; readonly llegada: readonly [number, number]; readonly mira: readonly [number, number]; readonly paran: readonly (readonly [number, number, number])[] }>> = {"]
            for k in RADIO_SALA:
                if k not in PARAN:
                    levantar("sala-" + k)
                c = centro_de(k)
                hacia = math.atan2(*reversed(tuple(Vector(EJE_ALTO[k[0]]) - c.to_2d())))
                ll, mi = (polar(r_, hacia + RAD(a_)) for r_, a_ in VISTA_SALA[k])
                L.append(f'  "{k}": {{ r: {num(RADIO_SALA[k] - 0.5)}, alto: {num(ALTO_SALA)}, ancha: {num(ANCHA)}, llegada: [{num(ll.x, ll.y)}], mira: [{num(mi.x, mi.y)}], paran: [{", ".join("[" + num(*q) + "]" for q in PARAN[k])}] }},')
            L += ["};", ""]
            open(resto[2], "w").write("\n".join(L))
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
        bpy.context.scene.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))  # fewer for the rooms' drafts
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        if len(resto) > 1 and all(v in SALA_DE for v in resto[1].split(",")):
            por_dentro()
        for g in (resto[2].split(",") if len(resto) > 2 else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto(L=int(os.environ.get("NIVEL", "0")), filtro=lambda i, m=m: m.mat[i] != INTERIOR)  # the real rooms, not their shells
        for mt in bpy.data.materials:  # the sun comes in through the glass (a blended pane would shade the whole room)
            if mt.name == "vidrio":
                mt.use_transparent_shadow = True
        vistas = resto[1].split(",") if len(resto) > 1 else list(VISTAS)
        cielo = bpy.context.scene.world.node_tree.nodes["Background"]
        mundo = (tuple(cielo.inputs[0].default_value), cielo.inputs[1].default_value)
        for v in vistas:
            hoja, hacia, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            quitar_fondos(mundo)
            if v == "original" or v in CORTE or hacia == "persp":
                suelo_de_prueba()
            if v == "salon-corte":
                fondo_de_corte("A-n4", RAD(-90), 0.0, 0.0, PISOS["A-n4"]["base"], 0.0, False, ((0.3, 0.62, 1.0), (0.06, 0.34, 0.9)))  # (S06's deep blue)
            elif v in SALA_DE and v in CORTE:
                fondo_de_corte(SALA_DE[v])
            elif v in SALA_DE:
                fondo_de_sala(SALA_DE[v], v not in CORTE, CIELO_DE.get(v))
                luces_de_sala(SALA_DE[v])
            if hacia == "persp":
                foto_lejos(ruta, None, c, w, h, int(os.environ.get("PX", "620")), ojo[0], ojo[1])
            else:
                foto_lejos(ruta, hacia, c, w, h, int(os.environ.get("PX", "620")), corte=v in CORTE)
            comparar(os.path.join(salida, f"cmp-{v}.jpg"), os.path.join(DIR, hoja + ".jpg"), [(caja_px, ruta)], int(os.environ.get("PX", "620")))
            print("VISTA", v, flush=True)
