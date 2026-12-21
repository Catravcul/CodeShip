# The savanna's third tree-building, «SAB-003 — Núcleo del Santuario: Matriz Fundacional», after Berón's sheets
# (docs/design/referencias/matriz-fundacional/, 2026-12-21). Sheet 00 (general geometry) rules; 01 to 20 give the pieces.
# Its cotas rule, not its pixels (the drawings are some twice as wide as their numbers): 260 x 200 x 180 m, three living
# trees, A in the middle (0, 0) and B and C 30 m behind it (-85, 30) and (85, 30); decks on seven bands N1 to N7 (46 to
# 180 m), glass halls, the central round hall at N4 with its glowing trunk, covered bridges, the three solar captors, the
# water falling down the hollow core of A into the spring at its foot.
#
#   blender -b --factory-startup --python tools/blender/matriz_fundacional.py -- exportar public/modelos/matriz-fundacional.glb.gz src/modules/lengai/data/matriz-plano.ts
#   ... -- vistas <out dir> [frontal,superior,iso,...] [groups]
#
# Plan: metres, x east, y north, its front to the south (-y); 0 is the foot of the central tree A.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *
from mobiliario_escuela import BRONCE, MARFIL, ORO
from centro_intelectual import anillo, cupula, lampara_cian, nervio, nivelar, pretil, tramos_libres
from mobiliario_escuela import mesa_redonda, silla

BLANDO.update({PENDON, CIAN, AGUA})
TILE.setdefault(AGUA, 4.0)
TILE.setdefault(CIAN, 1.0)
TILE.setdefault(METAL, 1.0)
TILE.setdefault(COLOR, 1.0)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "matriz-fundacional")
RAD = math.radians
CANTO = (0.8, 0.6, 0.34)  # the sheets' honey-gold wood of rims and ribs
AZUL = (0.1, 0.24, 0.62)  # the captors' photonic petals

# The bands of sheet 00 (S11 names what each holds).
BANDAS = {"N1": 46.0, "N2": 62.0, "N3": 78.0, "N4": 96.0, "N5": 120.0, "N6": 138.0, "N7": 160.0}

# The trees' axes: foot, and the trunk's middle line up (x, y, z) with its radius. Each trunk is a bundle of stems (the
# sheets' intertwined figs): one fluted trunk up to `junta`, apart round a hollow core above it (A's from the ground: the
# water falls inside it, sheet 10), opening at `abre` into the limbs that carry the crowns.
TRONCOS = {
    "A": [(0, 0, -3, 14.0), (0, 0, 0, 12.6), (0, 0, 4, 11.8), (0, 0, 40, 11.2), (0, 0, 96, 10.6), (0, 0, 142, 9.0)],
    "B": [(-85, 30, -3, 11.0), (-85, 30, 0, 9.6), (-85, 30, 4, 8.8), (-85.3, 30.2, 46, 8.2), (-85.6, 30.4, 96, 7.4), (-85.8, 30.6, 112, 6.8)],
    "C": [(85, 30, -3, 11.0), (85, 30, 0, 9.6), (85, 30, 4, 8.8), (85.3, 30.2, 46, 8.2), (85.6, 30.4, 96, 7.4), (85.8, 30.6, 112, 6.8)],
}
# The great limbs: plan angle, from z, to z, reach (from the axis).
BRAZOS = {
    "A": [(-40, 50, 86, 48), (220, 50, 86, 48), (90, 54, 88, 44)],
    "B": [(115, 48, 57, 42), (245, 48, 56, 40), (60, 48, 58, 34)],
    "C": [(65, 48, 57, 42), (-65, 48, 56, 40), (120, 48, 58, 34)],
}
TALLOS = {"A": (5, -9.0, 142.0), "B": (4, 58.0, 112.0), "C": (4, 58.0, 112.0)}  # stems, junta, abre

# The decks: id: (tree, z, radius, what stands on it, its glass radius, its height, its centre if not on the axis).
#   «pabellon»: a ring hall of arched glass bays under a planted roof (the sheets' lower rooms); «cupula»: a glass dome
#   (S05); «sala»: S06, the central round hall, Ø 48 m and 28 m high on its Ø 60 m deck; «terraza»: open.
PISOS = {
    "A-n1": ("A", 46.0, 32.0, "pabellon", 27.0, 8.5, None),   # N1 producción vital y cocina
    "A-n4": ("A", 96.0, 30.0, "sala", 24.0, 28.0, None),       # N4 coordinación y salón central
    "A-n6": ("A", 138.0, 34.0, "modulos", 0.0, 0.0, None),     # N6 investigación y salud: two domes
    "A-n7": ("A", 160.0, 22.0, "terraza", 0.0, 0.0, None),     # N7 energía y captación
    "B-n1": ("B", 46.0, 20.0, "terraza", 0.0, 0.0, None),
    "B-n2": ("B", 62.0, 20.0, "pabellon", 16.0, 8.0, None),    # N2 residencia
    "B-n3": ("B", 78.0, 22.0, "pabellon", 18.0, 9.0, None),    # N3 ingeniería y talleres
    "B-n4": ("B", 96.0, 20.0, "cupula", 16.0, 14.0, None),     # N4–N5 formación
    "B-ext": ("B", 96.0, 12.0, "cupula", 9.0, 9.0, (-122.0, 20.0)),
    "C-n1": ("C", 46.0, 20.0, "terraza", 0.0, 0.0, None),
    "C-n2": ("C", 62.0, 20.0, "pabellon", 16.0, 8.0, None),
    "C-n3": ("C", 78.0, 22.0, "pabellon", 18.0, 9.0, None),
    "C-n4": ("C", 96.0, 20.0, "cupula", 16.0, 14.0, None),
    "C-ext": ("C", 96.0, 12.0, "cupula", 9.0, 9.0, (122.0, 20.0)),
}
# The two glass modules on A's N6 deck, east and west (S05: «módulos habitables»): plan angle, distance, radius, height.
MODULOS_N6 = [(0.0, 25.0, 7.5, 9.0), (math.pi, 25.0, 7.5, 9.0)]
# S07: the covered bridges, 7 m wide, from deck to deck (the lowest at 46 m: «altura libre 45–55 m» for the fauna).
PUENTES = [("A-n1", "B-n1"), ("A-n1", "C-n1"), ("A-n4", "B-n4"), ("A-n4", "C-n4"), ("B-n4", "B-ext"), ("C-n4", "C-ext")]
ANCHO_PUENTE = 7.0
# S08: the three solar captors on the trees' tops: centre, radius, height of its rim, the sector it opens to (degrees),
# its tilt outward.
# Sheet 00's roof plan: three fans, A's to the south, B's to the north-west and C's to the north-east, and in the middle
# A's glass funnel, the atmospheric captor (S09) that feeds the water.
CAPTADORES = {
    "A": ((0.0, -14.0, 0), 30.0, 174.0, (212, 328), 0.2),
    "B": ((-92, 40, 0), 30.0, 150.0, (70, 200), 0.2),
    "C": ((92, 40, 0), 30.0, 150.0, (-20, 110), 0.2),
}
EMBUDO = ((0.0, 6.0), 20.0, 178.0)  # S09: its centre, radius and rim
# The crowns (S03: «copas de morfología tipo acacia de sabana, extendidas y estratificadas»): (centre, radius, flatness).
COPAS = {
    "A": [((math.cos(a) * 40, 6 + math.sin(a) * 32, 165 + 5 * math.sin(3 * a)), 16.0, 0.34) for a in (RAD(d) for d in range(10, 370, 40))],
    "B": [((-85 + math.cos(a) * 27, 32 + math.sin(a) * 24, 130 + 4 * math.sin(2 * a)), 14.5, 0.34) for a in (RAD(d) for d in range(15, 375, 60))],
    "C": [((85 + math.cos(a) * 27, 32 + math.sin(a) * 24, 130 + 4 * math.cos(2 * a)), 14.5, 0.34) for a in (RAD(d) for d in range(-15, 345, 60))],
}
# The spring at A's foot where the water comes out between its stems (S10: «manantial y retorno natural»).
MANANTIAL = ((0.0, -36.0), 22.0, 13.0)


def sitio_tronco(cual, z):
    P = TRONCOS[cual]
    for (x0, y0, z0, r0), (x1, y1, z1, r1) in zip(P, P[1:]):
        if z <= z1:
            t = max(0, (z - z0) / (z1 - z0))
            return Vector((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z)), r0 + (r1 - r0) * t
    return Vector((*P[-1][:2], z)), P[-1][3]


def centro_de(k):
    t, z, R, que, Rv, h, en = PISOS[k]
    if en:
        return Vector((*en, z))
    p, _ = sitio_tronco(t, z)
    return Vector((p.x, p.y, z))


# ── The stairs: winding stairs round the trunks, deck to deck (the sheets draw no way up: ours) ─────────────────────────

# (the deck it arrives at, tree, from z, to z, inner and outer radius, its start (plan degrees; None: 30° past where the
# one before it arrived), its slope). A's third one winds outside the round hall's glass, from its deck up to N6.
_ESCALERAS = [
    ("A-n1", "A", 0.0, 46.0, 13.4, 17.4, 180, 0.42),
    ("A-n4", "A", 46.0, 96.0, 13.4, 17.4, None, 0.3),
    ("A-n6", "A", 96.0, 138.0, 25.6, 29.4, 278, 0.25),
    ("A-n7", "A", 138.0, 160.0, 13.4, 17.4, 300, 0.3),
    ("B-n2", "B", 46.0, 62.0, 9.6, 13.0, -20, 0.3),
    ("B-n3", "B", 62.0, 78.0, 9.6, 13.0, None, 0.3),
    ("B-n4", "B", 78.0, 96.0, 9.6, 13.0, None, 0.3),
    ("C-n2", "C", 46.0, 62.0, 9.6, 13.0, 200, 0.3),
    ("C-n3", "C", 62.0, 78.0, 9.6, 13.0, None, 0.3),
    ("C-n4", "C", 78.0, 96.0, 9.6, 13.0, None, 0.3),
]


def _cadena():
    out, fin = [], 0.0
    for k, t, z0, z1, r0, r1, a, pend in _ESCALERAS:
        a = fin + RAD(30) if a is None else RAD(a)
        v = (z1 - z0) / (pend * TAU * (r0 + r1) / 2)
        fin = a + TAU * v
        out.append((k, t, z0, z1, r0, r1, v, fin))
    return out


CARACOLES = _cadena()
CORTE_ARCO = RAD(40)  # the sector cut out of a deck where its stair comes up through it


def corte_de(k):
    """(inner, outer radius, from, to) of the well a deck leaves where its stair arrives, or None."""
    for kk, t, z0, z1, r0, r1, v, fin in CARACOLES:
        if kk == k:
            return (r0 - 0.2, r1 + 0.3, fin - CORTE_ARCO, fin)
    return None


def hueco_de(k):
    """The radius of the well round a deck's trunk (its inner stair's ring), or 0."""
    t, z, R, que, Rv, h, en = PISOS[k]
    if en:
        return 0.0
    rs = [r0 for kk, tt, z0, z1, r0, r1, v, fin in CARACOLES if tt == t and r0 < 20 and (abs(z0 - z) < 0.1 or abs(z1 - z) < 0.1)]
    return (min(rs) - 0.2) if rs else sitio_tronco(t, z)[1] + 0.4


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
    return a + d * (PISOS[p][2] - 0.6) + Z * PISO_M, b - d * (PISOS[q][2] - 0.6) + Z * PISO_M


# ── The living trees ─────────────────────────────────────────────────────────────────────────────────────────────────


def tallos(m, cual):
    """The bundle of stems: one fluted trunk up to junta, apart round the hollow core above it, and from abre each one
    curving out and up into a crown; the other crowns on limbs from them. In the round hall (N4) A's stems' veins glow
    (S06: «tronco bioactivo … núcleo del árbol luminoso»)."""
    n, junta, abre = TALLOS[cual]
    copas = COPAS[cual]
    for i in range(n):
        a0 = TAU * (i + 0.5) / n
        pts, rr = [], []
        zs = [-3.0] + list(range(0, round(abre) + 1, 4))
        for z in zs:
            c, R = sitio_tronco(cual, z)
            aparte = min(1, max(0, (z - junta) / 10))
            a = a0 + z * 0.005
            pts.append(c + polar(R * (0.22 + 0.44 * aparte), a))
            rr.append(R * (0.72 - 0.36 * aparte) * (1.2 if z < 2 else 1.0))
        cima = Vector(copas[round(i * len(copas) / n) % len(copas)][0])
        p, r = pts[-1], rr[-1]
        d = cima - p
        for f in (0.25, 0.5, 0.75, 0.95):
            pts.append(p + Vector((d.x * f ** 1.4, d.y * f ** 1.4, d.z * (1 - (1 - f) ** 1.6))))
            rr.append(r * (1 - 0.7 * f))
        rama(m, pts, rr, 14, lobulos=4, hondo=0.12, nivel=(0, 1))
        rama(m, pts[::3] + pts[-1:], rr[::3] + rr[-1:], 7, nivel=(2,))
    if cual == "A":
        z4 = PISOS["A-n4"][1]
        for i in range(n):
            for j in range(3):
                pts = []
                for k in range(13):
                    z = z4 + 0.5 + 26 * k / 12
                    c, R = sitio_tronco(cual, z)
                    a = TAU * (i + 0.5) / n + z * 0.005 + (j - 1) * 0.16 + 0.05 * math.sin(k * 1.3 + j)
                    pts.append(c + polar(R * 0.62 + R * 0.3, a))
                tubo(m, pts, 0.22, CIAN, 5, col=(0.75, 1, 1))


def arbol_matriz(m, cual):
    """A great tree: its bundle of stems, buttress roots (none where its stair lands, nor at the spring's mouth), the
    limbs under every deck, the limbs into its crowns, the ivy and the purple-flowered creepers, the ferns at its foot."""
    tallos(m, cual)
    pie, r0 = sitio_tronco(cual, 1.0)
    base = Vector((pie.x, pie.y, 0))
    n = 14 if cual == "A" else 11
    libre = (RAD(150), RAD(215)) if cual == "A" else None  # the stair's foot
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.1, 0.1)
        if libre and libre[0] < a % TAU < libre[1]:
            continue
        if cual == "A" and abs((a + math.pi / 2 + math.pi) % TAU - math.pi) < 0.3:
            continue  # the spring's mouth
        L = (34.0 if cual == "A" else 28.0) * m.rng.uniform(0.85, 1.1)  # S01: «radio de raíces A ≈ 30 m, B y C ≈ 25 m», and their tips
        g = r0 * m.rng.uniform(0.18, 0.24)
        sube = r0 * m.rng.uniform(0.7, 1.0)
        rama(m, [base + polar(r0 * 0.7, a, sube + 4), base + polar(r0 * 1.0, a, sube * 0.55), base + polar(r0 + (L - r0) * 0.4, a + 0.05, sube * 0.18), base + polar(L * 0.85, a + 0.1, 0.2), base + polar(L, a + 0.14, -1.6)],
             [g * 0.9, g * 1.2, g * 0.95, g * 0.6, g * 0.3], 9)
    # The limbs under each deck (S02: «ramas principales: soporte de plataformas»; S04: «soportes ramificados»).
    for k, (t, z, R, que, Rv, h, en) in PISOS.items():
        if t != cual:
            continue
        c = centro_de(k)
        if en:  # an outer pod: two long limbs out from the trunk
            for s in (-1, 1):
                p, r = sitio_tronco(cual, z - 30)
                q = c + Vector((0, s * R * 0.5, -1.5))
                d = q - p
                rama(m, [p, p + Vector((d.x * 0.3, d.y * 0.3, d.z * 0.6)), p + Vector((d.x * 0.75, d.y * 0.75, d.z * 0.95)), q], [2.4, 1.9, 1.4, 1.0], 10)
            continue
        nb = 10 if R > 24 else 8
        for i in range(nb):
            a = TAU * (i + 0.5) / nb + (0.15 if cual == "A" else 0)
            p, r = sitio_tronco(cual, z - 14)
            q = c + polar(R * 0.86, a, -2.0)
            d = q - p
            g = 1.7 if R > 24 else 1.25
            rama(m, [p + polar(r * 0.85, a), p + polar(r * 0.85, a) + Vector((d.x * 0.3, d.y * 0.3, d.z * 0.55)), p + Vector((d.x * 0.7, d.y * 0.7, d.z * 0.92)), q], [g * 1.5, g * 1.1, g * 0.85, g * 0.6], 9, nivel=(0, 1))
    # The great limbs that sweep out from the trunk (the sheets' arches under the decks), away from the bridges.
    for a, z0, z1, alcance in BRAZOS[cual]:
        a = RAD(a)
        p, r = sitio_tronco(cual, z0)
        q = p.to_2d().to_3d() + polar(alcance, a, z1)
        d = q - p
        g = r * 0.34
        pts = [p + polar(r * 0.6, a), p + polar(r * 0.6, a) + Vector((d.x * 0.35, d.y * 0.35, d.z * 0.2)), p + Vector((d.x * 0.72, d.y * 0.72, d.z * 0.62)), q]
        rama(m, pts, [g * 1.3, g, g * 0.75, g * 0.45], 11)
        for j in range(3):  # its twigs up to the rim above it and its hanging green
            b = a + (j - 1) * 0.35
            e = pts[2].lerp(q, 0.4 + 0.3 * j)
            rama(m, [e, e + polar(6, b, 7), e + polar(9, b + 0.2, 13)], [g * 0.4, g * 0.25, g * 0.1], 6, nivel=(0, 1))
            copa(m, e + polar(9, b + 0.2, 14), (6.0, 6.0, 2.6), 90, 2.6)
        for j in range(8):
            colgante(m, pts[2].lerp(q, m.rng.random()) - Z * 1.5, m.rng.uniform(4, 16), 1.0)
    # The crowns, each on its limb from the nearest stem's opening.
    _, junta, abre = TALLOS[cual]
    for c, Rc, plano in COPAS[cual]:
        c = Vector(c)
        p, r = sitio_tronco(cual, abre)
        p = p + (c - p).to_2d().normalized().to_3d() * r * 0.5
        d = c - p
        g = r * 0.3
        medio = p + Vector((d.x * 0.5, d.y * 0.5, d.z * 0.7))
        rama(m, [p, p + Vector((d.x * 0.2, d.y * 0.2, d.z * 0.35)), medio, c - Z * 1.0], [g * 1.2, g, g * 0.7, g * 0.35], 9)
        for j in range(6):
            a = TAU * j / 6 + m.rng.uniform(-0.3, 0.3)
            rama(m, [medio.lerp(c, 0.5), c + polar(Rc * 0.5, a, -Rc * plano * 0.5), c + polar(Rc * 0.85, a + 0.1, -Rc * plano * 0.1)], [g * 0.5, g * 0.32, g * 0.12], 6, nivel=(0, 1))
        copa(m, c, (Rc * 1.1, Rc * 1.1, Rc * plano * 1.1), round(26 * Rc), 3.6)
        for j in range(round(Rc * 1.3)):
            colgante(m, c + polar(Rc * m.rng.uniform(0.5, 0.95), m.rng.random() * TAU, -Rc * plano * 0.5), m.rng.uniform(3, 11), 1.1)
    tope = abre
    for i in range(round(tope * r0 * 0.5)):
        z, a = tope * m.rng.random() ** 1.2, TAU * m.rng.random()
        p, r = sitio_tronco(cual, z)
        if noise.noise(Vector((math.cos(a) * 1.4 + p.x * 0.1, math.sin(a) * 1.4, z * 0.05))) < -0.04:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, p + polar(r * 1.02 + m.rng.uniform(0, 0.4), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(1.4, 2.6), (luz, luz, luz * 0.9),
             GLICINA if m.rng.random() < 0.12 else (FOLLAJE if m.rng.random() < 0.35 else HIEDRA), (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(4 * r0)):
        a, q = TAU * m.rng.random(), r0 * m.rng.uniform(1.3, 2.6)
        if libre and libre[0] < a % TAU < libre[1]:
            continue
        for j in range(5):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, base + polar(q + m.rng.uniform(-1, 1), a + m.rng.uniform(-0.2, 0.2), m.rng.uniform(0.2, 1.4)), polar(0.8, a, 0.7), 2.0, (luz, luz, luz * 0.9), FLORES if j > 3 else FOLLAJE, (0, 1, 2) if j < 2 else (0,))


# ── The decks, their halls, domes and the round hall ────────────────────────────────────────────────────────────────


def cubierta(m, k):
    """A deck: boards in rings from its well to the rim (the sector where its stair comes up left open), the honey-gold
    structural ring under it (S04 «anillo portante») with its gold line and lights, its railing (open where a bridge
    meets it), the green on its rim and the long vines down from it."""
    t, z, R, que, Rv, h, en = PISOS[k]
    c = centro_de(k)
    ri = hueco_de(k)
    corte = corte_de(k)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        radios = sorted({max(ri, 0.3), R - 0.25, *([corte[0], corte[1]] if corte else [])})
        while any(b - a > 3.4 for a, b in zip(radios, radios[1:])):
            a, b = next((a, b) for a, b in zip(radios, radios[1:]) if b - a > 3.4)
            radios = sorted([*radios, (a + b) / 2])
        for r0, r1 in zip(radios, radios[1:]):
            a0, a1 = 0.0, TAU
            if corte and corte[0] - 0.01 <= r0 and r1 <= corte[1] + 0.01:
                a0, a1 = corte[3], corte[2] + TAU
            n = max(12, round((a1 - a0) * r1 / 0.5))
            tablas_radiales(m, r0, r1, z + PISO_M, n, 0.05, a0, a1)
            anillo(m, [(r0, z - 0.1), (r1, z - 0.1), (r1, z - 0.4), (r0, z - 0.4)], 36, MADERA, (0.6, 0.48, 0.38), a0, a1, nivel=(0, 1, 2))
        nr = max(40, round(R * 3))
        anillo(m, [(R - 0.3, z + 0.08), (R + 0.15, z - 0.05), (R + 0.2, z - 1.6), (R - 0.4, z - 2.3), (R - 2.6, z - 2.3), (R - 2.8, z - 0.4)], nr, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(R + 0.2, z - 0.7), (R + 0.3, z - 0.8), (R + 0.2, z - 0.9)], nr, METAL, ORO, nivel=(0, 1))
        if ri > 0.5:
            anillo(m, [(ri, z + 0.08), (ri + 0.3, z + 0.06), (ri + 0.3, z - 1.2), (ri, z - 1.2)], 48, COLOR, CANTO, nivel=(0, 1, 2))
        for i in range(round(R * 2)):
            a = TAU * (i + 0.5) / round(R * 2)
            caja(m, (0, 0, 0), (0.06, 0.4, 0.12), CIAN, (1, 1, 1), M=giro(a, polar(R + 0.2, a, z - 1.2)))
        if corte:
            for a in (corte[2], corte[3]):
                viga(m, polar(corte[0], a, z - 0.1), polar(corte[1], a, z - 0.1), 0.25, 0.4, mat=COLOR, col=CANTO, testa=False)
            pretil(m, [polar(corte[1] + 0.05, corte[2] + (corte[3] - corte[2]) * i / 10, z + PISO_M) for i in range(11)], 99)
    huecos = rumbos(k)
    libre = lambda a: all(abs((a - h_ + math.pi) % TAU - math.pi) > (ANCHO_PUENTE / 2 + 0.4) / R for h_ in huecos)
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
    vergel(m, c.to_2d().to_3d(), R + 0.2, z, huecos, 1.0, ANCHO_PUENTE)
    for i in range(round(R * 0.9)):
        a = TAU * (i + m.rng.random()) / round(R * 0.9)
        if libre(a):
            colgante(m, c + polar(R + 0.4, a, -2.0), m.rng.uniform(3, 14), 0.9, polar(1, a))


def pabellon_arcos(m, k):
    """The sheets' lower rooms: a ring hall of tall arched glass bays between honey-gold posts, a gold ring at its foot,
    and a planted roof whose middle is open as the stair's well; a door wherever a bridge arrives."""
    t, z, R, que, Rv, h, en = PISOS[k]
    c = centro_de(k).to_2d().to_3d()
    z += PISO_M
    n = max(14, round(TAU * Rv / 4.2))
    g = TAU / n
    puertas = {int((a % TAU) / g) for a in rumbos(k)}
    zarco = h - 2.2  # where each bay's arch springs
    bb = len(m.nivel)
    for i in range(n):
        p, q = c + polar(Rv, i * g), c + polar(Rv, (i + 1) * g)
        abajo = 3.2 if i in puertas else 0.0
        m.add([Vector((p.x, p.y, z + abajo)), Vector((q.x, q.y, z + abajo)), Vector((q.x, q.y, z + zarco)), Vector((p.x, p.y, z + zarco))], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.95, 0.9), 0.08), fija=True)
        arco_ = [p.lerp(q, s / 8) + Z * (z + zarco + 1.6 * math.sin(math.pi * s / 8) ** 0.7) for s in range(9)]
        m.add([Vector((p.x, p.y, z + zarco)), *arco_[1:-1], Vector((q.x, q.y, z + zarco))], [tuple(range(9))], VIDRIO, (0.85, 0.95, 0.9), fija=True)
        tubo(m, arco_, 0.16, COLOR, 5, col=CANTO)
        viga(m, p + Z * (z + 3.2), q + Z * (z + 3.2), 0.1, 0.12, mat=COLOR, col=CANTO, testa=False) if i not in puertas else None
        viga(m, p + Z * (z + zarco), q + Z * (z + zarco), 0.12, 0.14, mat=COLOR, col=CANTO, testa=False)
    nivelar(m, bb, (0, 1, 2))
    for i in range(n):
        p = c + polar(Rv, i * g, z)
        barra(m, p, p + Z * h, rect(0.42, 0.5), COLOR, CANTO, testa=False)
        torno(m, p + Z * (h - 0.2), [(0.38, 0), (0.48, 0.2), (0.3, 0.5)], 8, METAL, ORO)
    ri = hueco_de(k) + 4.4 if not en else 0.0  # the roof leaves the stair's ring open
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        nb = n * 3
        anillo(m, [(Rv - 0.25, z), (Rv + 0.3, z), (Rv + 0.3, z + 0.4), (Rv - 0.25, z + 0.4)], nb, METAL, ORO, nivel=(0, 1, 2))
        anillo(m, [(ri, z + h + 0.3), (Rv + 1.6, z + h + 0.3), (Rv + 1.6, z + h - 0.5), (Rv - 0.3, z + h - 1.2), (ri, z + h - 1.2)], nb, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(Rv + 1.6, z + h - 0.1), (Rv + 1.7, z + h - 0.2), (Rv + 1.6, z + h - 0.3)], nb, METAL, ORO, nivel=(0, 1))
        anillo(m, [(ri + 0.2, z + h + 0.32), (Rv + 1.2, z + h + 0.32), (Rv + 1.2, z + h + 0.55), (ri + 0.2, z + h + 0.55)], nb, MUSGO, (0.8, 0.9, 0.7), nivel=(0, 1, 2))
    # The roof garden: bushes and flowers in drifts, vines over its eaves.
    for i in range(round(Rv * 5)):
        a, r = m.rng.random() * TAU, m.rng.uniform(ri + 1, Rv + 0.8)
        e = m.rng.uniform(0.7, 1.6)
        mata(m, c + polar(r, a, z + h + 0.6), (e, e, e * 0.8), 10, 0.9)
    vergel(m, c, Rv + 1.6, z + h - 0.3, (), 0.7, 0)
    for i in range(n):  # planters along the glass outside
        if i not in puertas:
            mata(m, c + polar(Rv + 1.1, (i + 0.5) * g, z + 0.2), (1.1, 1.1, 0.8), 12, 0.8)


def cupula_de(m, k, techo):
    t, z, R, que, Rv, h, en = PISOS[k]
    c = centro_de(k)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        cupula(m, Rv, z + PISO_M, h, n=24 if Rv > 20 else (18 if Rv > 12 else 14), aros=5, puertas=rumbos(k), techo=techo, marco=CANTO, plena=0.7, aguja=not techo)
        anillo(m, [(Rv - 0.2, z), (Rv + 0.6, z), (Rv + 0.6, z + 0.7), (Rv - 0.2, z + 0.7)], 48, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(Rv + 0.6, z + 0.3), (Rv + 0.7, z + 0.35), (Rv + 0.6, z + 0.4)], 48, METAL, ORO, nivel=(0, 1))


def modulos_n6(m):
    c = centro_de("A-n6")
    for a, d, R, h in MODULOS_N6:
        with m.con(Matrix.Translation(c + polar(d, a))):
            cupula(m, R, PISO_M, h, n=14, aros=4, puertas=(a + math.pi,), marco=CANTO, plena=0.75)
            anillo(m, [(R - 0.2, 0), (R + 0.6, 0), (R + 0.6, 0.6), (R - 0.2, 0.6)], 32, COLOR, CANTO, nivel=(0, 1, 2))


def escalera(m, k):
    """The winding stair that arrives at deck k: treads between its radii, honey-gold strings, railings both sides, and
    its brackets to the trunk (A's third one, outside the round hall, stands on its own posts on the deck)."""
    kk, t, z0, z1, r0, r1, v, fin = next(c for c in CARACOLES if c[0] == k)
    c = sitio_tronco(t, z0)[0].to_2d().to_3d()
    a0 = fin - TAU * v
    H = z1 - z0
    n = round(H / 0.16)
    for i in range(n):
        a = a0 + TAU * v * (i + 0.5) / n
        zz = z0 + H * (i + 1) / n
        w = TAU * v / n * 0.55
        vs = [c + polar(rr, a + s * w, zz + hh) for hh in (-0.08, 0) for rr, s in ((r0, -1), (r1, -1), (r1, 1), (r0, 1))]
        u = m.rng.random()
        cara = [(u, 0.4), (u - 0.1, 2), (u + 0.3, 2), (u + 0.2, 0.4)]
        m.add(vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MADERA, m.var(), [cara[::-1], cara] + [[(u, 0), (u, 1.5), (u + 0.06, 1.5), (u + 0.06, 0)]] * 4, nivel=(0, 1))
    kp = round(TAU * r1 * v / 0.7)
    for rr in (r0 - 0.05, r1 + 0.05):
        pts = [c + polar(rr, a0 + TAU * v * i / kp, z0 + H * i / kp) for i in range(kp + 1)]
        for p, q in zip(pts, pts[1:]):
            viga(m, p - Z * 0.25, q - Z * 0.25, 0.14, 0.5, mat=COLOR, col=CANTO, testa=False)
        pretil(m, [p + Z * 0.08 for p in pts[2:-2]], 6)
    exterior = r0 > 20
    for i in range(0, kp, 6 if not exterior else 12):
        a = a0 + TAU * v * i / kp
        zz = z0 + H * i / kp
        if exterior:
            for rr in (r0 + 0.3, r1 - 0.3):
                barra(m, c + polar(rr, a, z0), c + polar(rr, a, zz - 0.3), rect(0.36, 0.36), COLOR, CANTO, testa=False)
        else:
            nervio(m, c + polar(r0 - 0.4, a, zz - 4.0), c + polar(r1, a, zz - 0.4), 0.36, (0.55, 0.38, 0.22))


def puente_cubierto(m, p, q):
    """S07: a covered bridge, 7 m wide: a deck of boards on two honey-gold girders, railings, living ribs that arch over
    it every 4 m with glass between them (its «cobertura climática»), and vines hanging from it."""
    d = q - p
    L = d.length
    u = d.normalized()
    lado = Vector((-u.y, u.x, 0)).normalized()
    w = ANCHO_PUENTE
    n = round(L / 0.5)
    for i in range(n):
        a, b = p + d * (i / n), p + d * ((i + 1) / n)
        vs = [a - lado * w / 2, b - lado * w / 2, b + lado * w / 2, a + lado * w / 2]
        vs = [v + Z * PISO_M for v in vs] + [v - Z * 0.02 for v in vs]
        uu = m.rng.random()
        m.add(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3)], MADERA, m.var(), [[(uu, 0), (uu + 0.5, 0), (uu + 0.5, w), (uu, w)]] * 2 + [[(0, 0), (0.07, 0), (0.07, 0.4), (0, 0.4)]] * 2, nivel=(0, 1))
    m.add([p - lado * w / 2 - Z * 0.3, q - lado * w / 2 - Z * 0.3, q + lado * w / 2 - Z * 0.3, p + lado * w / 2 - Z * 0.3], [(0, 1, 2, 3)], MADERA, (0.85, 0.75, 0.6), fija=True, nivel=(2,))
    for s in (-1, 1):
        viga(m, p + lado * (s * (w / 2 + 0.1)) - Z * 0.6, q + lado * (s * (w / 2 + 0.1)) - Z * 0.6, 0.4, 1.4, mat=COLOR, col=CANTO, testa=False)
        pretil(m, [p.lerp(q, i / 24) + lado * (s * (w / 2 - 0.15)) + Z * PISO_M for i in range(25)], 5)
    k = max(3, round(L / 4))
    alto = 6.2
    arco = lambda t, f: p.lerp(q, t) + lado * (w / 2 + 0.3) * math.cos(math.pi * f) + Z * (alto * math.sin(math.pi * f) ** 0.8 + 0.1)
    for i in range(k + 1):
        t = i / k
        tubo(m, [arco(t, f / 10) for f in range(11)], 0.28, CORTEZA, 7)
    bb = len(m.nivel)
    for i in range(k):
        for f in range(10):
            a, b2 = i / k, (i + 1) / k
            m.add([arco(a, f / 10), arco(b2, f / 10), arco(b2, (f + 1) / 10), arco(a, (f + 1) / 10)], [(0, 1, 2, 3)], VIDRIO, (0.82, 0.96, 0.92), fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(round(L * 0.7)):
        t = m.rng.random()
        s = 1 if m.rng.random() < 0.5 else -1
        colgante(m, p.lerp(q, t) + lado * (s * (w / 2 + 0.5)) - Z * 1.2, m.rng.uniform(2, 9), 0.8, lado * s)
        if i % 2:
            luz = m.rng.uniform(0.6, 1)
            ramo(m, arco(t, m.rng.uniform(0.05, 0.95)) + Z * 0.3, (0, 0, 1), m.rng.uniform(1.0, 1.8), (luz, luz, luz * 0.9), HIEDRA)


def captador(m, cual):
    """S08: a captor of photonic petals on its living stalk: gold ribs from the stalk's crown out to the rim, a blue
    petal panel between each two, a gold rim; A's is a whole flower (a wide funnel), B's and C's open to their side."""
    (cx, cy, _), R, zr, (g0, g1), incl = CAPTADORES[cual]
    cima, rt = sitio_tronco(cual, TALLOS[cual][2] - 4)
    base = Vector((cx, cy, zr - 12.0))
    a0, a1 = RAD(g0), RAD(g1)
    entero = g1 - g0 >= 360
    n = 16 if entero else 9
    medio = (a0 + a1) / 2
    def P(a, f):
        r = R * f
        p = base + polar(r, a, 12.0 * f ** 1.6)
        if not entero:  # tilted outward, lower at its far edge
            p.z -= incl * r * max(0, math.cos(a - medio))
        return p
    # The stalk from the tree's top into its crown.
    rama(m, [cima - Z * 8, cima, cima.lerp(base, 0.6) + Z * 2, base + Z * 0.5], [rt * 0.9, rt * 0.75, rt * 0.5, 2.0], 12)
    F = (0.08, 0.3, 0.55, 0.8, 1.0)
    bb = len(m.nivel)
    for i in range(n if entero else n):
        t0, t1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        for f0, f1 in zip(F, F[1:]):
            m.add([P(t0, f0), P(t1, f0), P(t1, f1), P(t0, f1)], [(0, 1, 2, 3)], COLOR, m.var(AZUL, 0.1), fija=True)
            m.add([P(t0, f0) - Z * 0.3, P(t1, f0) - Z * 0.3, P(t1, f1) - Z * 0.3, P(t0, f1) - Z * 0.3], [(3, 2, 1, 0)], COLOR, CANTO, fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(n + (0 if entero else 1)):
        a = a0 + (a1 - a0) * i / n
        tubo(m, [P(a, f) + Z * 0.1 for f in F], 0.3, METAL, 6, col=ORO)
        for f in (0.3, 0.55, 0.8):
            b2 = a0 + (a1 - a0) * (i + 1) / n
            if i < n:
                viga(m, P(a, f) + Z * 0.1, P(b2, f) + Z * 0.1, 0.12, 0.12, mat=METAL, col=ORO, testa=False)
    rim = [P(a0 + (a1 - a0) * i / (n * 4), 1.0) for i in range(n * 4 + 1)]
    tubo(m, rim, 0.45, METAL, 7, col=ORO)
    if not entero:
        for a in (a0, a1):
            tubo(m, [P(a, f) for f in F], 0.4, METAL, 6, col=ORO)
    # Its glowing heart (sheets 08 and 15: «nodos de conversión»).
    bola(m, base + Z * 1.4, 1.8, 14, 8, mat=LUZ, col=(1, 0.95, 0.7))


def embudo(m):
    """S09: A's atmospheric captor in the middle of its top, a wide glass funnel of hygroscopic membranes on gold ribs,
    on the stalk that rises from the stems' opening; the water it gathers goes down the hollow core."""
    (x, y), R, zr = EMBUDO
    c = Vector((x, y, 0))
    cima, rt = sitio_tronco("A", TALLOS["A"][2] - 6)
    z0 = zr - 13
    rama(m, [cima, cima + Z * 6, c + Z * (z0 - 2)], [rt * 0.55, rt * 0.45, 3.2], 12)
    perfil = [(3.0, z0), (6.0, z0 + 3.0), (11.0, z0 + 7.0), (16.0, z0 + 10.5), (R, zr)]
    n = 20
    bb = len(m.nivel)
    for i in range(n):
        for (r0, a0), (r1, a1) in zip(perfil, perfil[1:]):
            t, u = TAU * i / n, TAU * (i + 1) / n
            m.add([c + polar(r0, t, a0), c + polar(r0, u, a0), c + polar(r1, u, a1), c + polar(r1, t, a1)], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.97, 1.0), 0.06), fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(n):
        tubo(m, [c + polar(r, TAU * i / n, zz + 0.1) for r, zz in perfil], 0.28, METAL, 5, col=ORO)
    for r, zz in perfil[1:]:
        tubo(m, [c + polar(r, TAU * i / 40, zz + 0.1) for i in range(41)], 0.3 if r < R else 0.5, METAL, 6, col=ORO)
    bola(m, c + Z * (z0 + 0.8), 2.2, 14, 8, mat=CIAN, col=(0.8, 1, 1))


def cascada(m):
    """S10: the water collected up high falls down A's hollow core from the round hall's oculus and comes out between its
    stems into the spring: a pool with stones, ferns and a stream running off to the south."""
    b0 = len(m.nivel)
    zt = PISOS["A-n4"][1] - 2.3
    y0 = -12.4  # between the stems and the stair's ring
    for x0, w, dy in ((0.0, 5.0, 0.0), (-1.4, 2.2, -0.35), (1.6, 1.8, 0.3)):
        n = 30
        vs = [Vector((x0 + s_ * w / 2 + 0.25 * math.sin(i * 0.9 + x0), y0 + dy + 0.15 * math.sin(i * 1.3), zt - zt * i / n)) for i in range(n + 1) for s_ in (-1, 1)]
        fs = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
        m.add(vs, fs, AGUA, (0.8, 0.95, 1.0), [[(0, i * 2), (1, i * 2), (1, i * 2 + 2), (0, i * 2 + 2)] for i in range(n)], fija=True, nivel=(0, 1, 2))
    for i in range(14):  # the spray at its foot
        bola(m, (m.rng.uniform(-4, 4), y0 - m.rng.uniform(0, 3), m.rng.uniform(0.2, 1.6)), m.rng.uniform(0.6, 1.4), 8, 5, mat=AGUA, col=(0.92, 0.98, 1.0))
    (x, y), a_, b_ = MANANTIAL
    with m.con(Matrix.Translation((x, y, 0))):
        n = 48
        rim = [Vector((a_ * math.cos(TAU * i / n) * (1 + 0.08 * math.sin(3 * i)), b_ * math.sin(TAU * i / n) * (1 + 0.08 * math.cos(2 * i)), 0.25)) for i in range(n)]
        m.add([Vector((0, 0, 0.25))] + rim, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AGUA, (0.55, 0.78, 0.9), fija=True, nivel=(0, 1, 2))
        for i in range(n):
            if i % 2 == 0:
                p = rim[i] * 1.05
                roca(m, p - Z * 0.3, (m.rng.uniform(1.2, 2.6), m.rng.uniform(1.0, 2.0), m.rng.uniform(0.8, 1.6)), 700 + i, i)
            if i % 3 == 0:
                helecho(m, rim[i] * 1.15, m.rng.uniform(1.4, 2.2), i)
    # The water's way from the core's mouth to the pool.
    m.add([Vector((-3.5, -12, 0.3)), Vector((3.5, -12, 0.3)), Vector((4, -22, 0.27)), Vector((-4, -22, 0.27))], [(0, 1, 2, 3)], AGUA, (0.55, 0.8, 0.95), fija=True, nivel=(0, 1, 2))
    nivelar(m, b0, (0, 1, 2))


# ── The building, group by group ─────────────────────────────────────────────────────────────────────────────────────


def g_arbol(cual):
    def g(m):
        arbol_matriz(m, cual)
        captador(m, cual)
        if cual == "A":
            embudo(m)
            cascada(m)
    return g


def sala_central(m):
    """S06: the round hall on A's deck, Ø 48 m and 28 m high; the trunk goes up through it and out of its crown."""
    t, z, R, que, Rv, h, en = PISOS["A-n4"]
    cupula_de(m, "A-n4", sitio_tronco("A", z + h)[1] + 1.4)


# Where the 16 humans who live in the Matriz sleep and eat (Berón 2026-12-21: «se pueden distribuir entre el maestro y el
# nuevo edificio de residencias»; ours: N2 of the side trees as dormitories, the community kitchen of N1 as their dining
# hall). Each bed: (deck, plan angle); the beds run along the glass, the walk between them and the stair stays clear.
CAMAS_N2 = {"B-n2": [RAD(d) for d in range(0, 360, 45)], "C-n2": [RAD(d) for d in range(22, 382, 45)]}
CAMAS, ASIENTOS = [], []


def dormitorio(m, k):
    """A ring of single beds along the glass, each with its curtain and lantern (the N2 residence)."""
    from residencias_comunitarias import cama
    t, z, R, que, Rv, h, en = PISOS[k]
    c = centro_de(k)
    z1 = z + PISO_M
    for a in CAMAS_N2[k]:
        r = Rv - 0.75
        p = c.to_2d().to_3d() + polar(r, a, z1)
        # Along the glass: its head to the next bay (the tangent).
        cama(m, p - polar(1.05, a + math.pi / 2), a + math.pi / 2, 0.95)
        pie = p - polar(0.9, a + math.pi / 2)  # where the feet lie
        CAMAS.append((k, pie.x, pie.y, z1 + 0.62, a + math.pi / 2))
        lampara(m, p + Z * 3.2, 0.3, 0.8)


def mesas_cocina(m, k):
    """Round tables with three chairs each in the community kitchen (N1), between the stair and the glass."""
    t, z, R, que, Rv, h, en = PISOS[k]
    c = centro_de(k).to_2d().to_3d()
    z1 = z + PISO_M
    rt = 22.0
    for i in range(7):
        b = TAU * (i + 0.5) / 7 + 0.2
        if any(abs((b - a + math.pi) % TAU - math.pi) < 0.25 for a in rumbos(k)):
            continue
        p = c + polar(rt, b, z1)
        mesa_redonda(m, p, 0.6, 0, 0.75)
        for s in range(3):
            u = b + math.pi / 2 + s * TAU / 3
            sp = p + polar(1.0, u)
            silla(m, sp, u + math.pi)
            ASIENTOS.append((k, sp.x, sp.y, z1, u + math.pi))


def g_piso(k):
    def g(m):
        t, z, R, que, Rv, h, en = PISOS[k]
        cubierta(m, k)
        if k in CAMAS_N2:
            dormitorio(m, k)
        if k == "A-n1":
            mesas_cocina(m, k)
        if que == "pabellon":
            pabellon_arcos(m, k)
        elif que == "cupula":
            cupula_de(m, k, 0.0 if en else sitio_tronco(t, z + h)[1] + 1.2)
        elif que == "sala":
            sala_central(m)
        elif que == "modulos":
            modulos_n6(m)
        if corte_de(k):
            escalera(m, k)
    return g


def g_puentes(m):
    for p, q in PUENTES:
        puente_cubierto(m, *extremos(p, q))


GRUPOS = {
    "arbolA": (g_arbol("A"), (0, 0, 90)),
    "arbolB": (g_arbol("B"), (-85, 30, 70)),
    "arbolC": (g_arbol("C"), (85, 30, 70)),
    **{k: (g_piso(k), tuple(centro_de(k))) for k in PISOS},
    "puentes": (g_puentes, (0, 15, 70)),
}


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    GRUPOS[grupo][0](m)
    return m


# ── Where one walks ──────────────────────────────────────────────────────────────────────────────────────────────────


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas, 200)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    L = ["// Generado por tools/blender/matriz_fundacional.py al exportar el modelo: no se edita a mano. Metros del plano del modelo",
         "// (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "export const PLANO_MATRIZ = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, (t, z, R, que, Rv, h, en) in PISOS.items():
        c = centro_de(k)
        ri = hueco_de(k)
        corte = corte_de(k)
        cs = f", corte: [{num(*corte[:2], corte[2] % TAU, corte[2] % TAU + CORTE_ARCO)}]" if corte else ""
        L.append(f'    {{ id: "{k}", bx: {num(c.x)}, by: {num(c.y)}, r: {num(R)}, z: {num(c.z + PISO_M)}, hueco: {num(ri)}{cs}, ocupado: "{ocupado(P, c.x, c.y, R, c.z, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for p, q in PUENTES:
        a, b = extremos(p, q)
        L.append(f"    {{ p: [{num(a.x, a.y, a.z)}], q: [{num(b.x, b.y, b.z)}], ancho: {num(ANCHO_PUENTE)}, cae: 0 }},")
    L += ["  ],", "  caracoles: ["]
    for k, t, z0, z1, r0, r1, v, fin in CARACOLES:
        c = sitio_tronco(t, z0)[0]
        L.append(f'    {{ id: "{k}", bx: {num(c.x)}, by: {num(c.y)}, r0: {num(r0)}, r1: {num(r1)}, z0: {num(z0 + (PISO_M if z0 else 0))}, z1: {num(z1 + PISO_M)}, vueltas: {num(v)}, fin: {num(fin % TAU)} }},')
    RS = 140
    L += ["  ],", f'  suelo: {{ r: {RS}, celda: 0.5, ocupado: "{ocupado(P, 0, 0, RS, 0, 0.5)}" }},', "  troncos: ["]
    for k, r in (("A", 30), ("B", 24), ("C", 24)):
        L.append(f"    [{num(*TRONCOS[k][1][:2], r)}], // {k}")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_MATRIZ = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {num(c[0])}, by: {num(c[1])}, z: {num(c[2])} }},')
    L += ["] as const;", ""]
    from residencias_comunitarias import acceso_en
    plano = {k: (centro_de(k), PISOS[k][2]) for k in PISOS}
    L += ["/** Las camas de la residencia (N2 de los árboles de los lados): su piso, el punto y la altura del colchón, hacia dónde queda", " * la cabecera, y el sitio libre desde el que se sube. */", "export const CAMAS_MATRIZ = ["]
    for k, x, y, z, a in CAMAS:
        ax, ay = acceso_en(P, plano[k][0].x, plano[k][0].y, plano[k][1], x, y, z - 0.62)
        L.append(f'  {{ piso: "{k}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, cabecera: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", "", "/** Las sillas de la cocina comunitaria (N1): su piso, dónde, hacia dónde mira y el sitio libre desde el que se sienta. */", "export const ASIENTOS_MATRIZ = ["]
    for k, x, y, z, a in ASIENTOS:
        ax, ay = acceso_en(P, plano[k][0].x, plano[k][0].y, plano[k][1], x, y, z)
        L.append(f'  {{ piso: "{k}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, mira: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta))


# ── The sheet's views ────────────────────────────────────────────────────────────────────────────────────────────────

VISTAS = {
    # sheet, looking towards, its crop (sheet px), metres across and up, centre; or "persp", crop, size, target, eye, lens
    "frontal": ("00-geometria", (0, -1, 0), (20, 106, 690, 336), (260, 180), (0, 0, 90)),
    "superior": ("00-geometria", (0, 0, 1), (838, 393, 1097, 555), (260, 200), (0, 2, 0)),
    "seccion": ("00-geometria", (0, -1, 0), (290, 612, 640, 860), (260, 180), (0, 0, 90)),
    "lateral": ("00-geometria", (-1, 0, 0), (10, 380, 370, 570), (200, 180), (0, 10, 90)),
    "iso": ("00-geometria", "persp", (10, 600, 500, 845), (19.6, 9.8), (0, 15, 80), (-260, -330, 150), 30),
}


def foto_lejos(ruta, hacia, centro, ancho, alto, px=620, persp=None, lente=50):
    s = bpy.context.scene
    cam = s.camera
    cam.data.clip_start, cam.data.clip_end = 0.5, 3000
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
        nodos = lambda *L: [(f"{g}-{('cerca', 'media', 'lejos')[i]}", m.objeto(L=i)) for g, m in mallas.items() for i in L]
        lejos, cerca = nodos(1, 2), nodos(0)
        comunes = {"madera", "testa", "tallado", "piedra", "musgo", "cuerda", "tela", "hiedra", "flores", "glicina", "corteza", "follaje", "helecho"}
        fotos = escribir_glb(resto[0], lejos, cerca, comunes)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos, fotos | comunes)
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto(L=int(os.environ.get("NIVEL", "0")))
        for v in (resto[1].split(",") if len(resto) > 1 else VISTAS):
            hoja, hacia, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            if hacia == "persp":
                foto_lejos(ruta, None, c, w, h, 620, ojo[0], ojo[1])
            else:
                foto_lejos(ruta, hacia, c, w, h, 620)
            comparar(os.path.join(salida, f"cmp-{v}.jpg"), os.path.join(DIR, hoja + ".jpg"), [(caja_px, ruta)], 620)
            print("VISTA", v, flush=True)
