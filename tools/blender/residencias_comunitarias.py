# The savanna's fourth tree-building, «SAB-004 — Residencias Comunitarias», after Berón's dossier V2.0 and its sheets
# (docs/design/referencias/residencias/, 2026-12-21). The original picture (dossier-1.jpg) and the dossier's cotas rule;
# the sheets S02–S20 give the pieces. Three living trees apart, no common footing: A01 (0, 0) 60 m, A02 (-46, -14) 48 m and
# A03 (16, 38) 42 m; nine decks at 19/27/35/43 m round their trunks; the 24 glass-domed homes (S04: compact Ø 6, standard
# Ø 9, wide Ø 12, special Ø 15) each on its own pod at a deck's rim, the community dining hall round A01's glowing trunk,
# the greenhouses, the nursery dome, the bridges, the solar leaves and the water captor with its waterfall into the pool.
#
#   python3 tools/blender/residencias_comunitarias.py -- exportar public/modelos/residencias.glb.gz src/modules/lengai/data/residencias-plano.ts
#   ... -- vistas <out dir> [frontal,superior,iso,...] [groups]
#
# Plan: metres, x east, y north, its front to the south (-y); 0 is the foot of A01. 1 unit = 1 m (dossier).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *
from mobiliario_escuela import BRONCE, MARFIL, NOGAL, LINO, TURQUESA, ORO, arco_macizo, bancal, cama, estanteria, mesa, mesa_redonda, puf, silla, sofa
from centro_intelectual import anillo, cupula, lampara_cian, nervio, nivelar, pretil as _pretil

BLANDO.update({PENDON, CIAN, AGUA})
TILE.setdefault(AGUA, 4.0)
TILE.setdefault(CIAN, 1.0)
TILE.setdefault(METAL, 1.0)
TILE.setdefault(COLOR, 1.0)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "residencias")
RAD = math.radians
CANTO = (0.84, 0.62, 0.32)  # the sheets' honey-gold living wood of rims, ribs and railings
CORTEZA_CLARA = (1.0, 0.95, 0.88)  # the picture's pale fig-baobab bark
ACACIA = (1.0, 1.06, 0.57)  # the picture's light yellow-green crowns
_rama = rama
AZUL = (0.1, 0.22, 0.6)  # the solar leaves' cells

# ── The measures (dossier §02, its tables) ───────────────────────────────────────────────────────────────────────────

# Tree: its foot, total height, basal radius (Ø 10/8/7 m), crown radius (Ø 46/36/32), visible roots' radius (12/10/9), the
# fork where its great limbs open (S02: «N03 ramificaciones principales, N04 zona de ramificación superior»), and its
# winding stair's inner and outer radius (ours: the sheets draw no way up; S08 «rampa espiral integrada, 3–4 m»).
# Their feet as S03's plan draws them (A02 to the west, A03 to the east, a little north; the table's are only orientative).
ARBOLES = {
    "A01": dict(c=(0.0, 0.0), H=60.0, rb=5.0, copa=23.0, raiz=12.0, horca=38.0, esc=(5.9, 8.4)),
    "A02": dict(c=(-39.5, -7.2), H=48.0, rb=4.0, copa=18.0, raiz=10.0, horca=31.0, esc=(4.6, 7.2)),
    "A03": dict(c=(35.9, 17.2), H=42.0, rb=3.5, copa=16.0, raiz=9.0, horca=24.0, esc=(4.1, 6.7)),
}

# The decks (S03 table «Dimensiones de plataformas»: Ø and useful ring), and what each holds (S12): id: (tree, z, radius, use).
PISOS = {
    "A01-N1": ("A01", 19.0, 12.0, "comedor"),   # servicios y alimentación: el comedor comunitario
    "A01-N2": ("A01", 27.0, 14.0, "talleres"),  # producción y formación: invernadero y talleres
    "A01-N3": ("A01", 35.0, 16.0, "reunion"),   # viviendas y comunidad: salas de reunión
    "A01-N4": ("A01", 43.0, 17.0, "estudio"),   # residencias y estudio: biblioteca de barrio
    "A02-N1": ("A02", 19.0, 10.0, "despensa"),  # alimentación y apoyo: cocina auxiliar y despensa
    "A02-N2": ("A02", 27.0, 12.0, "huerto"),    # producción alimentaria: el gran invernadero
    "A02-N3": ("A02", 35.0, 14.0, "mirador"),   # viviendas y descanso: miradores
    "A03-N1": ("A03", 19.0, 10.0, "salud"),     # comunidad y apoyo: salud y espacios infantiles
    "A03-N2": ("A03", 27.0, 12.0, "crianza"),   # viviendas y crianza
}
GRUESO = 1.0  # S03: «espesor de plataforma 0,6–1,2 m»

# S04 module types: radius, inner height, beds (S04/dossier «plazas hipotéticas»: 1/3/4/2) as (width, spots) each.
TIPOS = {
    "compacta": (3.0, 3.5, [(1.4, 1)]),
    "estandar": (4.5, 4.5, [(1.6, 2), (0.95, 1)]),
    "amplia": (6.0, 6.0, [(1.6, 2), (1.6, 2)]),
    "especial": (7.5, 9.0, [(1.8, 2)]),
    "invernadero": (6.0, 6.0, []),     # S06 «rango de trabajo 8–16 m»
    "invernadero-g": (7.0, 6.5, []),   # the original's great glass greenhouse full of fruit, on A02
    "crianza": (8.0, 7.0, []),         # S05 «Ø 16 m de referencia; 7,5 m solo donde encaje»
}
# The 24 homes (S12's codes V01–V24, on the decks it gives) and the other domes: id: (deck, plan angle from its tree, type).
MODULOS = {
    "V01": ("A01-N1", 70, "compacta"), "V02": ("A01-N1", 130, "estandar"), "V03": ("A01-N1", 295, "estandar"),
    "V04": ("A01-N2", 65, "estandar"), "V05": ("A01-N2", 125, "amplia"), "V06": ("A01-N2", 225, "compacta"),
    "inv-A01": ("A01-N2", 300, "invernadero"),
    "V07": ("A01-N3", 30, "estandar"), "V08": ("A01-N3", 150, "amplia"), "V09": ("A01-N3", 270, "estandar"),
    "V10": ("A01-N4", 330, "especial"), "V11": ("A01-N4", 90, "amplia"), "V12": ("A01-N4", 210, "estandar"),
    "V13": ("A03-N1", 150, "compacta"), "V14": ("A03-N1", 340, "estandar"),
    "V15": ("A02-N1", 120, "compacta"), "V16": ("A02-N1", 250, "estandar"),
    "V17": ("A02-N2", 90, "compacta"), "V18": ("A02-N2", 155, "estandar"), "V19": ("A02-N2", 320, "amplia"),
    "inv-A02": ("A02-N2", 240, "invernadero-g"),
    "V20": ("A02-N3", 200, "especial"), "V21": ("A02-N3", 80, "amplia"), "V22": ("A02-N3", 320, "estandar"),
    "V23": ("A03-N2", 160, "amplia"), "V24": ("A03-N2", 330, "compacta"),
    "crianza": ("A03-N2", 80, "crianza"),
}
# The dining hall's glass ring on A01-N1 (S12 «comedor comunitario» round the glowing trunk): its radius and height.
COMEDOR = (11.3, 5.6)
BALCON = 1.4  # the walk round each dome on its pod

# S08: the bridges (3–6 m wide; A01–A02 and A01–A03, at 19 m as S08 draws, and at 27 m as the original shows).
PUENTES = [("A01-N1", "A02-N1"), ("A01-N1", "A03-N1"), ("A01-N2", "A02-N2"), ("A01-N2", "A03-N2")]
ANCHO_PUENTE = 4.0
ARCO_PUENTE = 1.6  # how much each rises in its middle (S08: «módulo curvo estándar»)

# S09: the photovoltaic leaves (6–12 m) on their stalks over the crowns: tree, plan angle, distance, height, length.
HOJAS = [("A01", 200, 15.0, 62.5, 12.0), ("A01", 320, 15.0, 62.0, 10.0), ("A01", 85, 14.0, 63.0, 10.0), ("A02", 215, 11.5, 50.5, 10.0),
         ("A02", 35, 11.5, 50.8, 9.0), ("A03", 160, 10.0, 44.5, 9.0), ("A03", 340, 10.0, 44.8, 6.0)]  # just over the crowns' edge, on gold stalks  # over the crowns, on gold stalks
# S10: the water captor, a funnel Ø 6–10 m on A01's top; the waterfall from the glass cone under A01-N1's rim into the pool.
EMBUDO = (8.0, 61.0)
CASCADA = 335.0  # its plan angle from A01
ESTANQUE = ((15.5, -10.5), 9.0, 6.5)



def pretil(m, pts, lamparas=3):
    """The sheets' organic railing (S03 «barandilla orgánica, h 1,2 m»): a thick honey-gold handrail on gold posts with a
    rail between, and a cyan lamp every few posts."""
    if len(pts) < 2:
        return
    b = len(m.nivel)
    tubo(m, [p + Z * 1.15 for p in pts], 0.09, COLOR, 6, col=CANTO)
    tubo(m, [p + Z * 0.55 for p in pts], 0.05, COLOR, 4, col=CANTO)
    nivelar(m, b, (0, 1))
    largo, i = 0.0, 0
    for p, q in zip(pts, pts[1:] + [None]):
        if largo >= 1.6 * i or q is None:
            if lamparas < 50 and i % lamparas == 1:
                lampara_cian(m, p)
            else:
                tubo(m, [p, p + Z * 1.15], 0.06, COLOR, 5, col=CANTO)
            i += 1
        if q is not None:
            largo += (q - p).length

def tronco_r(t, z):
    A = ARBOLES[t]
    f = min(1.0, max(0.0, z / A["horca"]))
    return A["rb"] * (1 - 0.3 * f)


def eje(t, z):
    """The trunk's middle line: a slight living sway."""
    x, y = ARBOLES[t]["c"]
    k = min(1, z / 8) * 0.6
    return Vector((x + k * math.sin(z * 0.09 + x), y + k * math.cos(z * 0.07 + y), z))


def centro_piso(k):
    t, z, R, uso = PISOS[k]
    x, y = ARBOLES[t]["c"]
    return Vector((x, y, z))


def borde_de(k):
    """Where a dome's inside edge stands from its tree's axis: just past the deck's rim (or the dining hall's glass), so that
    its balcony meets the deck in front of its door."""
    t, z, R, uso = PISOS[k]
    return COMEDOR[0] + 1.0 if uso == "comedor" else R - 0.2


def modulo(i):
    """A dome's pod: (deck, centre, plan angle from its tree, dome radius, height, pod radius, type)."""
    k, ang, tipo = MODULOS[i]
    rm, h, _ = TIPOS[tipo]
    a = RAD(ang)
    d = borde_de(k) + rm
    return k, centro_piso(k) + polar(d, a), a, rm, h, rm + BALCON, tipo


# ── The stairs: a winding stair round each trunk, deck to deck (ours; A01's from the ground) ────────────────────────

# (the deck it arrives at, tree, from z, to z, its start (plan degrees; None: 30° past where the one before arrived), slope)
_ESCALERAS = [
    ("A01-N3", "A01", 27.0, 35.0, 232, 0.3),
    ("A01-N4", "A01", 35.0, 43.0, None, 0.3),
    ("A02-N2", "A02", 19.0, 27.0, 60, 0.3),
    ("A02-N3", "A02", 27.0, 35.0, None, 0.3),
    ("A03-N2", "A03", 19.0, 27.0, 300, 0.3),
]


def _cadena():
    out, fin = [], 0.0
    for k, t, z0, z1, a, pend in _ESCALERAS:
        r0, r1 = ARBOLES[t]["esc"]
        a = fin + RAD(30) if a is None else RAD(a)
        v = (z1 - z0) / (pend * TAU * (r0 + r1) / 2)
        fin = a + TAU * v
        out.append((k, t, z0, z1, r0, r1, v, fin))
    return out


# S08 «movilidad vertical, rampa espiral integrada» (Berón 2026-12-21: the dining hall open like S12, so the stair leaves
# it): a tower of its own beside A01, a living column with the stair winding round it, from the ground to A01-N1 and on to
# A01-N2, each reached by a short landing bridge. Plan angle and distance from A01, the stair's radii.
TORRE = (RAD(165), 17.4, 0.8, 3.0)
TORRE_C = Vector((17.4 * math.cos(TORRE[0]), 17.4 * math.sin(TORRE[0]), 0))
# (deck reached, from z, to z, turns: whole, so its landings face A01; from the ground, its foot facing the yard)
_TORRE = [("A01-N1", 0.0, 19.0, 7.125), ("A01-N2", 19.0, 27.0, 3.0)]


def _torre():
    fin = TORRE[0] + math.pi + 0.06  # every landing faces A01 (its bridge lands just before the flight's end)
    return [(k, "A01", z0, z1, TORRE[2], TORRE[3], v, fin) for k, z0, z1, v in _TORRE]


CARACOLES = _cadena() + _torre()
EN_TORRE = {k for k, *_ in _TORRE}


def centro_caracol(k):
    if k in EN_TORRE:
        return TORRE_C.copy()
    t = next(c[1] for c in CARACOLES if c[0] == k)
    return Vector((*ARBOLES[t]["c"], 0))


def rellanos():
    """The tower's landing bridges: (deck, its end on the deck, its end at the stair's middle line)."""
    out = []
    for k, z0, z1, v in _TORRE:
        t, z, R, uso = PISOS[k]
        out.append((k, Vector((*ARBOLES[t]["c"], z + PISO_M)) + polar(R - 0.6, TORRE[0]), TORRE_C + polar((TORRE[2] + TORRE[3]) / 2, TORRE[0] + math.pi, z + PISO_M)))
    return out


ANCHO_RELLANO = 2.4
CORTE_ARCO = RAD(40)


def corte_de(k):
    for kk, t, z0, z1, r0, r1, v, fin in CARACOLES:
        if kk == k and k not in EN_TORRE:
            return (r0 - 0.2, r1 + 0.3, fin - CORTE_ARCO, fin)
    return None


def hueco_de(k):
    """The well round the trunk: wide enough for its winding stair, or (no stair through it) just round the bark."""
    t, z, R, uso = PISOS[k]
    if any(c[1] == t and c[0] not in EN_TORRE and z in (c[2], c[3]) for c in CARACOLES):
        return ARBOLES[t]["esc"][0] - 0.2
    return tronco_r(t, z) + 1.0


def rumbos(k):
    """The plan angles at which a deck's bridges leave it, with their half-width (radians) at its rim."""
    out = []
    R = PISOS[k][2]
    for p, q in PUENTES:
        if k in (p, q):
            a, b = centro_piso(k), centro_piso(q if k == p else p)
            out.append((math.atan2(b.y - a.y, b.x - a.x), (ANCHO_PUENTE / 2 + 0.4) / R))
    if k in EN_TORRE:
        out.append((TORRE[0], (ANCHO_RELLANO / 2 + 0.4) / R))
    return out


def pods_de(k):
    """The plan angles at which a deck's domes sit on its rim, with their half-width (radians)."""
    out = []
    R = PISOS[k][2]
    for i in MODULOS:
        kk, c, a, rm, h, rp, tipo = modulo(i)
        if kk == k:
            out.append((a, math.asin(min(0.99, (rp - 0.2) / (R + rm)))))
    return out


def extremos(p, q):
    a, b = centro_piso(p), centro_piso(q)
    d = (b - a).to_2d().normalized().to_3d()
    return a + d * (PISOS[p][2] - 0.6) + Z * PISO_M, b - d * (PISOS[q][2] - 0.6) + Z * PISO_M


# ── S01/S02: the living trees ────────────────────────────────────────────────────────────────────────────────────────


def z_ramas(t):
    """Where a tree's limbs leave its trunk: over its highest deck (the picture: the crown stands over every deck and pod)."""
    return max(ARBOLES[t]["horca"] - 3, max(z for tt, z, R, uso in PISOS.values() if tt == t) + 4.0)


def arranque(t, z, bajo):
    """Where the limbs that carry a deck's ring or a dome at height z leave the trunk: `bajo` metres under it, over the heads
    of whoever stands on the deck below; over the dining hall's roof, just under the deck."""
    if any(tt == t and uso == "comedor" and abs(zz + 8.0 - z) < 0.1 for tt, zz, R, uso in PISOS.values()):
        return z - 1.8
    return z - bajo


def arbol_res(m, t):
    """A great fig-baobab as S02 draws it: a fluted trunk flaring into buttress roots over its 12/10/9 m, opening at its
    fork into primary limbs (Ø 3–4 m) that rise and spread into a wide umbrella of lobed crowns; under each deck its
    radial limbs (the anchors), and ivy and purple wisteria on the bark."""
    A = ARBOLES[t]
    rama = lambda m_, *a, **k: _rama(m_, *a[:2], a[2] if len(a) > 2 else 10, FICUS, m_.var(CORTEZA_CLARA, 0.05), **k)  # the picture's pale fig bark
    c0 = Vector((*A["c"], 0))
    rb, H, hz, Rc = A["rb"], A["H"], A["horca"], A["copa"]
    # The limbs leave the trunk over its highest deck (the picture: the crown stands over every deck and pod).
    z0 = z_ramas(t)
    zs = [-3, 0, 1.5, 3.5, 6, 10, 15, 21, 27, z0 - 2, z0 + 2]
    rr = [1.15, 1.0, 0.98, 0.96, 0.94, 0.9, 0.86, 0.8, 0.76, 0.72, 0.66]  # S02: Ø basal 10/8/7 m; the roots give the flare
    rama(m, [eje(t, z) for z in zs], [rb * k for k in rr], 22, lobulos=7, hondo=0.14)
    # The picture's fig: the trunk is a bundle of stems fused and twisting round each other (two families, opposite ways),
    # standing out of its surface; they open into the limbs over the highest deck.
    n = {"A01": 8, "A02": 7, "A03": 6}[t]
    for i in range(n):
        s_ = 1 if i % 2 == 0 else -1
        pts, gs = [], []
        for z in [0.5] + [float(z) for z in range(2, round(z0) + 3, 2)]:
            k_ = rr[min(range(len(zs)), key=lambda j: abs(zs[j] - z))]
            a = TAU * (i // 2 + 0.5 * (i % 2)) / ((n + 1) // 2) + s_ * 0.035 * z
            pts.append(eje(t, z) + polar(rb * k_ * 0.74, a))
            gs.append(rb * k_ * 0.27)
        rama(m, pts, gs, 9, nivel=(0, 1))
    # Buttress roots out to the visible root radius (the stair's foot is kept clear on A01).
    libre = (RAD(150), RAD(275)) if t == "A01" else None  # low along the walk from the yard round to the stair tower
    n = 16 if t == "A01" else 13
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.12, 0.12)
        if libre and (libre[0] < a % TAU < libre[1] or libre[0] < a % TAU + TAU < libre[1]):
            # There the roots run low over the ground from under the stair (one steps over them).
            g = rb * 0.12
            rama(m, [c0 + polar(rb * 0.9, a, 0.0), c0 + polar(A["esc"][1] + 0.5, a + 0.05, -0.1), c0 + polar(A["raiz"] * 1.1, a + 0.12, -0.4)], [g, g * 0.8, g * 0.3], 7)  # under the knee
            continue
        L = A["raiz"] * m.rng.uniform(1.15, 1.4) * (1.0 if i % 2 else 0.8)
        g = rb * m.rng.uniform(0.2, 0.26)
        sube = rb * (m.rng.uniform(1.3, 1.9) if t == "A01" else m.rng.uniform(2.2, 3.0))  # S03: tall buttresses (A01 keeps its stair clear)
        if t == "A01":  # its roots stay low where one walks round to the stair
            pts = [c0 + polar(rb * 0.75, a, sube + 4), c0 + polar(rb * 1.15, a, sube * 0.6), c0 + polar(rb + (L - rb) * 0.4, a + 0.05, sube * 0.22), c0 + polar(L * 0.8, a + 0.1, 0.3), c0 + polar(L * 1.05, a + 0.13, -1.0)]
            rama(m, pts, [g * 0.9, g * 1.3, g * 1.05, g * 0.62, g * 0.3], 9)
        else:  # S02: A02 and A03's flare spreads wide over the ground
            pts = [c0 + polar(rb * 0.75, a, sube + 4), c0 + polar(rb * 1.15, a, sube * 0.6), c0 + polar(rb + (L - rb) * 0.42, a + 0.05, sube * 0.3), c0 + polar(L * 0.85, a + 0.1, 0.6), c0 + polar(L * 1.15, a + 0.13, -0.8)]
            rama(m, pts, [g * 0.9, g * 1.3, g * 1.1, g * 0.75, g * 0.35], 9)
        for s in (-1, 1):  # its side roots over the ground
            q = pts[2].lerp(pts[3], 0.5)
            rama(m, [q, q + polar(L * 0.25, a + s * 0.6, -0.2), q + polar(L * 0.45, a + s * 0.8, -0.8)], [g * 0.4, g * 0.25, g * 0.1], 6, nivel=(0, 1))
    # The primary limbs from the fork, up and out into the umbrella; each forks into two secondaries.
    k = 7 if t == "A01" else 6
    cima = max(H - 6.0, z0 + 4.0)  # the umbrella sits over the highest deck and its pods, as in the picture
    lob = []
    for i in range(k):
        a = TAU * (i + 0.3) / k + m.rng.uniform(-0.15, 0.15)
        p = eje(t, z0 + m.rng.uniform(-1, 1))
        g = rb * 0.36
        q1 = p.to_2d().to_3d() + polar(Rc * 0.38, a, z0 + (cima - z0) * 0.55)
        q2 = p.to_2d().to_3d() + polar(Rc * 0.5, a + 0.06, cima - 2)  # the tufts reach the table's Ø copa, no further
        rama(m, [p + polar(rb * 0.4, a), p + polar(rb * 0.7, a, 3), q1, q2], [g * 1.2, g, g * 0.7, g * 0.45], 11)
        for s in (-1, 1):
            q3 = p.to_2d().to_3d() + polar(Rc * 0.63, a + s * 0.33, cima - 3.0)
            rama(m, [q1, q1.lerp(q3, 0.5) + Z * 2.5, q3], [g * 0.5, g * 0.35, g * 0.2], 8, nivel=(0, 1))
            lob.append(q3)
        lob.append(q2)
    if os.environ.get("SIN_COPA"):  # the plan views: the decks under the crowns
        lob = []
    # The umbrella (S02/S03 frontal views): a dome of rounded clumps, the highest over the trunk and lower to its rim,
    # with sky between them and the limbs showing under them; one clump on each limb's tip.
    if lob:
        ce = Rc * 0.18
        for q in lob:
            copa(m, q + Z * (ce * 0.4), (ce, ce, ce * 0.62), round(15 * ce), 2.4, ACACIA, 0.28)
        # Wider than the table's Ø copa: the pictures' crowns spread past every deck and pod (the image wins).
        Rd = Rc * 1.15
        N = round(1.15 * (Rd / ce) ** 2)
        borde, techo = cima - 3.0, H - ce * 0.75
        for j in range(N):
            f = math.sqrt((j + 0.5) / N)
            q = Vector((*A["c"], 0)) + polar(Rd * f + m.rng.uniform(-0.4, 0.4) * ce, j * 2.39996 + m.rng.uniform(-0.2, 0.2), borde + (techo - borde) * math.sqrt(max(0.0, 1 - f * f)) + m.rng.uniform(-0.3, 0.3) * ce)
            k_ = m.rng.uniform(0.85, 1.15)
            copa(m, q, (ce * k_, ce * k_, ce * 0.75 * k_), round(15 * ce), 2.4, ACACIA, 0.28)
    e = Rc * 0.3
    for q in lob:
        for j in range(2):
            colgante(m, q + polar(e * m.rng.uniform(0.3, 1.0), m.rng.random() * TAU, -e * 0.15), m.rng.uniform(2, 6), 0.9)
    # The anchors: radial limbs from the trunk out under each deck's ring (S02 «anclaje de plataforma»).
    for kk, (tt, z, R, uso) in PISOS.items():
        if tt != t:
            continue
        nb = 10 if R > 13 else 8
        for i in range(nb):
            a = TAU * (i + 0.5) / nb
            za = arranque(t, z, 3.5)  # S03 «sección de plataforma»: the ribs fan out from just under the deck (not through the room below)
            p = eje(t, za)
            r = tronco_r(t, za)
            q = Vector((*A["c"], z - GRUESO)) + polar(R * 0.88, a)
            d = q - p
            g = 0.75 if R > 13 else 0.6
            # the sheets' gold support ribs (S03 «nervaduras de soporte», the biomaterial)
            _rama(m, [p + polar(r * 0.8, a), p + polar(r * 0.8, a) + Vector((d.x * 0.3, d.y * 0.3, d.z * 0.55)), p + Vector((d.x * 0.7, d.y * 0.7, d.z * 0.92)), q], [g * 1.6, g * 1.2, g * 0.9, g * 0.6], 9, COLOR, m.var(CANTO, 0.05), nivel=(0, 1))
    # Each dome's pod: two limbs from the trunk under it (S02 «anclaje de módulo»).
    for i in MODULOS:
        kk, c, a, rm, h, rp, tipo = modulo(i)
        if PISOS[kk][0] != t:
            continue
        z = c.z
        for s in (-1, 1):
            za = arranque(t, z, 4.5)  # over the heads on the deck below (and over the dining hall's roof)
            p = eje(t, za)
            q = c + polar(rp * 0.45, a + s * 1.2, -GRUESO - 0.2)
            d = q - p
            rama(m, [p + polar(tronco_r(t, za) * 0.8, a), p + Vector((d.x * 0.35, d.y * 0.35, d.z * 0.6)), p + Vector((d.x * 0.75, d.y * 0.75, d.z * 0.95)), q], [1.0, 0.8, 0.6, 0.45], 8, nivel=(0, 1))
    # Ivy and wisteria on the bark, ferns at the foot.
    for i in range(round(hz * rb * 1.6)):
        z, a = hz * m.rng.random() ** 1.1, TAU * m.rng.random()
        p, r = eje(t, z), tronco_r(t, z) * (1.25 if z < 3 else 1.0)
        if noise.noise(Vector((math.cos(a) * 1.4 + p.x * 0.1, math.sin(a) * 1.4, z * 0.06))) < -0.05:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, p + polar(r * 1.03 + m.rng.uniform(0, 0.3), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(1.2, 2.2), (luz, luz, luz * 0.9),
             GLICINA if m.rng.random() < 0.1 else (FOLLAJE if m.rng.random() < 0.35 else HIEDRA), (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(5 * rb)):
        a, q = TAU * m.rng.random(), rb * m.rng.uniform(1.4, 2.6)
        if libre and (libre[0] < a % TAU < libre[1] or libre[0] < a % TAU + TAU < libre[1]):
            continue
        for j in range(4):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, c0 + polar(q + m.rng.uniform(-1, 1), a + m.rng.uniform(-0.2, 0.2), m.rng.uniform(0.2, 1.2)), polar(0.8, a, 0.7), 1.8, (luz, luz, luz * 0.9), FLORES if j > 2 else FOLLAJE, (0, 1, 2) if j < 2 else (0,))


# ── S03: the decks ───────────────────────────────────────────────────────────────────────────────────────────────────


def abierto(a, huecos):
    return all(abs((a - h + math.pi) % TAU - math.pi) > w for h, w in huecos)


def cubierta(m, k):
    """A deck round its trunk (S03): boards in rings from its well to the rim (open where its stair comes up), the
    structural ring under it with its gold line and lights, the organic railing (open at bridges and domes), the green
    rim and the vines down from it."""
    t, z, R, uso = PISOS[k]
    c = centro_piso(k)
    ri = hueco_de(k)
    corte = corte_de(k)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        radios = sorted({ri, R - 0.25, *([corte[0], corte[1]] if corte else [])})
        while any(b - a > 3.0 for a, b in zip(radios, radios[1:])):
            a, b = next((a, b) for a, b in zip(radios, radios[1:]) if b - a > 3.0)
            radios = sorted([*radios, (a + b) / 2])
        for r0, r1 in zip(radios, radios[1:]):
            a0, a1 = 0.0, TAU
            if corte and corte[0] - 0.01 <= r0 and r1 <= corte[1] + 0.01:
                a0, a1 = corte[3], corte[2] + TAU
            n = max(12, round((a1 - a0) * r1 / 0.5))
            tablas_radiales(m, r0, r1, z + PISO_M, n, 0.05, a0, a1)
            anillo(m, [(r0, z - 0.1), (r1, z - 0.1), (r1, z - 0.35), (r0, z - 0.35)], 36, MADERA, (1.0, 0.84, 0.58), a0, a1, nivel=(0, 1, 2))  # the picture's honey-light underside
        nr = max(40, round(R * 3))
        anillo(m, [(R - 0.3, z + 0.08), (R + 0.15, z - 0.05), (R + 0.2, z - 0.6), (R - 0.4, z - GRUESO), (R - 2.2, z - GRUESO), (R - 2.4, z - 0.35)], nr, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(R + 0.2, z - 0.3), (R + 0.3, z - 0.38), (R + 0.2, z - 0.46)], nr, METAL, ORO, nivel=(0, 1))
        anillo(m, [(ri, z + 0.08), (ri + 0.3, z + 0.06), (ri + 0.3, z - 0.9), (ri, z - 0.9)], 40, COLOR, CANTO, nivel=(0, 1, 2))
        for i in range(round(R * 2)):
            a = TAU * (i + 0.5) / round(R * 2)
            caja(m, (0, 0, 0), (0.06, 0.4, 0.12), CIAN, (1, 1, 1), M=giro(a, polar(R + 0.2, a, z - 0.75)))
        if corte:
            for a in (corte[2], corte[3]):
                viga(m, polar(corte[0], a, z - 0.1), polar(corte[1], a, z - 0.1), 0.25, 0.4, mat=COLOR, col=CANTO, testa=False)
            pretil(m, [polar(corte[1] + 0.05, corte[2] + (corte[3] - corte[2]) * i / 10, z + PISO_M) for i in range(11)], 99)
    huecos = rumbos(k) + pods_de(k)
    nb = round(TAU * R / 0.5)
    run = []
    for i in range(nb + 1):
        if abierto(TAU * i / nb, huecos):
            run.append(c + polar(R - 0.15, TAU * i / nb, PISO_M))
        else:
            if len(run) > 1:
                pretil(m, run, 4)
            run = []
    if len(run) > 1:
        pretil(m, run, 4)
    vergel(m, c.to_2d().to_3d(), R + 0.2, z, [h for h, w in huecos], 1.0, ANCHO_PUENTE)
    for i in range(round(R * 0.35)):
        a = TAU * (i + m.rng.random()) / round(R * 0.35)
        if abierto(a, huecos):
            colgante(m, c + polar(R + 0.4, a, -1.0), m.rng.uniform(2, 8), 0.9, polar(1, a))
            if True:  # the original's purple wisteria (by every vine)
                q = c + polar(R + 0.3, a + 0.1, -0.8)
                for j in range(12):
                    ramo(m, q - Z * (j * 0.35) + polar(m.rng.uniform(-0.2, 0.2), a + 1.5), polar(1, a, -0.3), 0.75 - 0.05 * j, mat=GLICINA)


def escalera(m, k):
    """The winding stair that arrives at deck k: treads between its radii, honey-gold strings, railings both sides and its
    brackets to the trunk."""
    kk, t, z0, z1, r0, r1, v, fin = next(c for c in CARACOLES if c[0] == k)
    c = centro_caracol(k)
    a0 = fin - TAU * v
    H = z1 - z0
    n = round(H / 0.17)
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
            viga(m, p - Z * 0.25, q - Z * 0.25, 0.14, 0.45, mat=COLOR, col=CANTO, testa=False)
        pretil(m, [p + Z * 0.08 for p in pts[2:-2]], 6)
    for i in range(0, kp, 6):
        a = a0 + TAU * v * i / kp
        zz = z0 + H * i / kp
        if zz > 2.5:
            nervio(m, c + polar(r0 - 0.6, a, zz - 3.0), c + polar(r1, a, zz - 0.4), 0.3, (0.55, 0.38, 0.22))


# ── S04: the homes, each a glass dome on its pod ────────────────────────────────────────────────────────────────────


def bano(m, rm, ad, z):
    """S04 «baño e higiene»: a curved partition to one side of the door, a washbasin and a shower inside."""
    a0, a1 = ad - RAD(70), ad - RAD(28)
    r0 = rm - 2.0
    arco_macizo(m, r0, r0 + 0.1, z, z + 2.3, a0, a1, 8, MADERA, m.var(CANTO))
    arco_macizo(m, r0, rm - 0.3, z + 2.3, z + 2.4, a0, a1, 8, COLOR, CANTO)
    p = polar(rm - 0.9, (a0 + a1) / 2, z)
    torno(m, p, [(0.25, 0.8), (0.28, 0.85), (0.08, 0.9)], 12, PIEDRA, (0.95, 0.94, 0.9))
    barra(m, p, p + Z * 0.8, redondo(0.06, 6), METAL, ORO, testa=False)


def cocinita(m, rm, a, z):
    """S04 «cocina integrada»: a short counter along the wall with its hob and shelf."""
    p = polar(rm - 1.0, a, z)
    with m.con(giro(a + math.pi / 2, p)):
        caja(m, (0, 0, 0.45), (2.0, 0.6, 0.9), MADERA, m.var((1.3, 1.02, 0.64)))  # S04: light honey cabinets
        caja(m, (0, 0, 0.92), (2.1, 0.66, 0.05), PIEDRA, (0.9, 0.88, 0.82))
        for x in (-0.5, -0.1):
            torno(m, (x, 0, 0.95), [(0.1, 0), (0.1, 0.01)], 10, METAL, (0.2, 0.2, 0.2))
        caja(m, (0.55, 0.0, 0.95), (0.4, 0.3, 0.04), METAL, (0.8, 0.8, 0.8))
        caja(m, (0, 0.25, 1.7), (1.8, 0.3, 0.04), MADERA, m.var((1.3, 1.02, 0.64)))
        # S04's kitchen wall: upper cabinets and an open shelf with jars and plants over the counter, a tall unit beside it
        caja(m, (0, 0.2, 2.15), (2.0, 0.35, 0.6), MADERA, m.var((1.3, 1.02, 0.64)))
        caja(m, (1.35, 0.05, 1.0), (0.65, 0.6, 2.0), MADERA, m.var((1.3, 1.02, 0.64)))
        for x in (-0.7, -0.2, 0.3, 0.75):
            torno(m, (x, 0.25, 1.74), [(0.07, 0), (0.08, 0.14), (0.05, 0.2)], 8, VIDRIO, (0.7, 0.9, 0.8))
        maceta(m, (-0.85, 0.0, 0.95), 0.55, 12)


def interior(m, i, camas):
    """Inside a home (S04 «planta interior»): its beds at the back, kitchen and bath to the sides of the door, a sofa, a
    low table, rug, plants and a lantern; camas gathers each sleeping spot (where the feet lie, the mattress's top, the plan
    angle towards the head)."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    z = c.z + PISO_M
    ad = a + math.pi  # the door looks back at the tree
    fondo = a
    mesa_c = c + polar(rm * 0.18, ad, z - c.z)
    torno(m, mesa_c, [(1.5 if rm > 4 else 1.1, 0.015), (1.5 if rm > 4 else 1.1, 0.03)], 28, TELA, (0.86, 0.78, 0.6))
    beds = TIPOS[tipo][2]
    n = len(beds)
    for j, (w, spots) in enumerate(beds):
        b = fondo + (RAD(45 + 50 * j) if rm > 4 else 0)  # S04: the double bed to the left of the window, any other beside it
        q = c + polar(rm - 2.5, b)
        cama(m, Vector((q.x, q.y, z)), b, w, CANTO, (0.9, 0.84, 0.7), base=(1.0, 0.76, 0.48))  # S04: white bedding, a beige throw, a light wood frame
        lado = polar(1, b + math.pi / 2)
        for s in range(spots):
            off = (s - (spots - 1) / 2) * 0.62
            sp = q + polar(0.15, b) + lado * off  # the feet at the bed's foot, the head to its headboard
            camas.append((i, sp.x, sp.y, z + 0.62, b))
    if rm >= 4:
        with m.con(Matrix.Translation((c.x, c.y, 0))):
            bano(m, rm, ad, z)
            if rm > 5:
                sofa(m, (0, 0, 0), rm - 1.2, ad + RAD(55), ad + RAD(100), z, 3)
        mesa_redonda(m, mesa_c, 0.55, 0, 0.5, encima=lambda m: maceta(m, (0, 0, 0), 0.45))  # S04: a plant on the low table
        for j in range(4):
            puf(m, mesa_c + polar(0.95, ad + RAD(45) + j * TAU / 4), 0.34, m.var((0.5, 0.6, 0.28) if j % 2 else (0.85, 0.52, 0.22), 0.1))
        with m.con(Matrix.Translation((c.x, c.y, 0))):
            cocinita(m, rm, ad + RAD(120) if rm > 5 else ad + RAD(105), z)  # S04: the kitchen to the right
            if rm > 5:
                estanteria(m, polar(rm - 0.6, ad + RAD(140), z), ad + RAD(140) + math.pi, 1.2, 1.9, 0.36, 5)
            for s in (-1, 1):
                maceta(m, polar(rm - 0.7, ad + s * RAD(30), z), 1.2)
    else:
        with m.con(Matrix.Translation((c.x, c.y, 0))):
            cocinita(m, rm + 0.2, ad + RAD(-80), z)
            maceta(m, polar(rm - 0.6, ad + RAD(60), z), 1.0)
        mesa_c = None
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        # S04: a wooden wainscot round the glass, open at the door; potted plants round the room and green hanging from
        # the ribs' ring; the light comes from the glass and the crown's oculus (no hanging lantern)
        # S04's room: a honey-wood wall up to the dome's springing (2.4 m), open at the door and at the big window over the
        # beds' wall; a shelf on top of it.
        o, vent = RAD(28), RAD(22)
        for a0_, a1_ in ((ad + o, ad + math.pi - vent), (ad + math.pi + vent, ad + TAU - o)):
            arco_macizo(m, rm - 0.35, rm - 0.15, z, z + 2.4, a0_, a1_, 24, MADERA, m.var((1.55, 1.25, 0.85), 0.04))  # honey wood boards
            arco_macizo(m, rm - 0.62, rm - 0.1, z + 2.4, z + 2.48, a0_, a1_, 24, COLOR, CANTO)
        arco_macizo(m, rm - 0.35, rm - 0.15, z, z + 0.7, ad + math.pi - vent, ad + math.pi + vent, 8, MADERA, m.var((1.55, 1.25, 0.85), 0.04))  # the window's sill
        if rm > 4:
            maceta(m, polar(rm - 0.9, fondo + RAD(28), z), 1.5)  # S04: a big fern between the window and the bed
        for b in (RAD(80), RAD(170), RAD(250), RAD(310)):
            maceta(m, polar(rm - 0.75, ad + b, z), 1.1 if rm > 4 else 0.8)
        for j in range(24):  # S04: a ring of green hanging from the ribs over the room
            b = ad + TAU * (j + 0.5) / 24
            ramo(m, polar(rm * 0.62, b, z + h * 0.78), polar(1, b, -0.6), 0.9, mat=HIEDRA)
            colgante(m, polar(rm * 0.62, b + 0.1, z + h * 0.76), m.rng.uniform(0.8, 1.8), 0.45)


def pod(m, i, camas):
    """S04: a dome on its round pod at the deck's rim: boards, the structural ring and gold line, the railing round it
    (open towards the deck), the green and vines; the dome of honey-gold ribs and glass with its door to the tree, the
    variable-opacity membranes (cream canvas) on the private side, the ventilation crown on top; and its inside."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    t, z, R, uso = PISOS[kk]
    ct = centro_piso(kk)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        tablas_radiales(m, 0.0, rp - 0.2, z + PISO_M, max(16, round(TAU * rp / 0.5)), 0.05)
        anillo(m, [(0.0, z - 0.1), (rp - 0.2, z - 0.1), (rp - 0.2, z - 0.3), (0.0, z - 0.3)], 32, MADERA, (0.6, 0.48, 0.38), nivel=(0, 1, 2))
        anillo(m, [(rp - 0.3, z + 0.08), (rp + 0.15, z - 0.05), (rp + 0.2, z - 0.55), (rp - 0.3, z - GRUESO + 0.1), (rp - 1.6, z - GRUESO + 0.1), (rp - 1.8, z - 0.3)], max(32, round(rp * 4)), COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(rp + 0.2, z - 0.25), (rp + 0.3, z - 0.32), (rp + 0.2, z - 0.4)], max(32, round(rp * 4)), METAL, ORO, nivel=(0, 1))
        for j in range(8):
            b = TAU * j / 8
            viga(m, polar(0.5, b, z - 0.35), polar(rp - 1.0, b, z - GRUESO + 0.15), 0.25, 0.35, mat=COLOR, col=CANTO, testa=False)
        de = 0.0 if tipo.startswith("inv") or tipo == "crianza" else 1.0
        cupula(m, rm, z + PISO_M, h, n=max(12, round(TAU * rm / 2.2)), aros=4 if rm < 7 else 5, puertas=(a + math.pi,), tela=None, marco=CANTO, plena=0.7, aguja=False)
        # S04's honey-gold structural ribs, thick, meeting at the crown ring.
        nr = 8 if rm < 7 else 10
        for j in range(nr):
            b = a + math.pi + TAU * (j + 0.5) / nr
            tubo(m, [polar((rm + 0.22) * max(0.0, math.cos(u * math.pi / 2)) ** 0.7 + rm * 0.16 * (u > 0.97), b, z + 0.1 + (h + 0.15) * math.sin(min(u, 0.97) * math.pi / 2)) for u in (0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 0.97)], 0.2 + 0.012 * rm, COLOR, 7, col=(0.92, 0.62, 0.26))  # standing proud of the glass, deep gold
        anillo(m, [(rm - 0.15, z), (rm + 0.35, z), (rm + 0.35, z + 0.45), (rm - 0.15, z + 0.45)], 40, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(rm + 0.35, z + 0.2), (rm + 0.42, z + 0.24), (rm + 0.35, z + 0.28)], 40, METAL, ORO, nivel=(0, 1))
        # The ventilation crown (S04 «cúpula superior biológica, nodo de ventilación y luz»).
        torno(m, (0, 0, z + h - 0.05), [(rm * 0.17, 0), (rm * 0.2, 0.12), (rm * 0.2, 0.3), (rm * 0.16, 0.38), (0.05, 0.4)], 16, COLOR, CANTO)  # S04's flat crown ring
        bola(m, (0, 0, z + h + 0.3), max(0.25, rm * 0.05), 10, 6, mat=LUZ, col=(1, 0.95, 0.75))
    # Its railing, open where it meets the deck.
    nb = round(TAU * rp / 0.5)
    run = []
    for j in range(nb + 1):
        b = TAU * j / nb
        p = c + polar(rp - 0.15, b, PISO_M)
        if (p.to_2d() - ct.to_2d()).length < R + 0.3:
            if len(run) > 1:
                pretil(m, run, 99)
            run = []
        else:
            run.append(p)
    if len(run) > 1:
        pretil(m, run, 99)
    vergel(m, c.to_2d().to_3d(), rp + 0.2, z, [a + math.pi], 0.8, 2 * rp)
    for j in range(round(rp * 0.4)):  # a few long ones (the sheets: clusters, not a curtain)
        b = a + m.rng.uniform(-1.9, 1.9)
        colgante(m, c + polar(rp + 0.3, b, -0.9), m.rng.uniform(2, 7), 0.85, polar(1, b))
    if TIPOS[tipo][2]:
        interior(m, i, camas)
    elif tipo.startswith("inv"):
        invernadero(m, i)
    else:
        crianza(m, i)


# ── S06/S05: the greenhouses and the nursery ────────────────────────────────────────────────────────────────────────


def invernadero(m, i):
    """S06: curved beds of crops in rings, fruit trees in planters, the hanging vertical crops (S07)."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    z = c.z + PISO_M
    ad = a + math.pi
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        for r0, r1 in ((rm - 1.6, rm - 0.6), (rm - 3.6, rm - 2.6)):
            for s in (-1, 1):
                a0_, a1_ = sorted((ad + s * RAD(22), ad + s * RAD(22) + s * RAD(150)))  # (bancal fills only a0 < a1)
                bancal(m, r0, r1, a0_, a1_, z, 0.55, 1.4)
                for f in range(round((a1_ - a0_) * (r0 + r1) / 2 / 0.55)):  # S06: the beds overflow with leaves and flowers
                    t_ = a0_ + 0.05 + (a1_ - a0_ - 0.1) * (f + 0.5) / round((a1_ - a0_) * (r0 + r1) / 2 / 0.55)
                    mata(m, polar((r0 + r1) / 2, t_, z + 0.5), (0.55, 0.55, 0.65), 9, 0.42)
                    if f % 3 == 1:
                        ramo(m, polar(r0 - 0.02, t_, z + 0.45), polar(1, t_ + math.pi, -0.6), 0.5, mat=FLORES)
        for j in range(5):
            b = ad + math.pi + (j - 2) * RAD(26)
            p = polar(rm * 0.5, b, z)
            torno(m, p, [(0.55, 0), (0.6, 0.6), (0.5, 0.62)], 12, MADERA, m.var(NOGAL))
            rama(m, [p + Z * 0.6, p + Z * 1.8, p + polar(0.4, b, 2.6)], [0.12, 0.1, 0.06], 6)
            copa(m, p + Z * 3.0, (1.1, 1.1, 0.9), 40, 0.9)
            for f in range(10):
                bola(m, p + polar(m.rng.uniform(0.4, 1.1), m.rng.random() * TAU, 2.6 + m.rng.uniform(-0.4, 0.5)), 0.12, 6, 4, mat=COLOR, col=(0.95, 0.42, 0.1) if j % 2 else (0.9, 0.12, 0.1))
    for j in range(round(rm * 9)):  # S06: curtains of green hanging from the ribs overhead
        b = TAU * j / round(rm * 9)
        q = c + polar(rm * (0.72 if j % 2 else 0.5), b, z - c.z + h * (0.74 if j % 2 else 0.86))
        colgante(m, q, m.rng.uniform(1.6, 3.8), 0.6)
        ramo(m, q + Z * 0.2, polar(1, b, -0.4), 1.0, mat=HIEDRA)


def crianza(m, i):
    """S05: the nursery and family room: soft rugs, low tables, cushions and a reading corner round the middle."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    z = c.z + PISO_M
    ad = a + math.pi
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        for j, col in enumerate(((0.36, 0.56, 0.62), (0.86, 0.62, 0.3), (0.5, 0.66, 0.36))):
            b = ad + math.pi + (j - 1) * RAD(70)
            p = polar(rm * 0.5, b, z)
            torno(m, p, [(1.6, 0.02), (1.6, 0.05)], 24, TELA, col)
            mesa_redonda(m, p, 0.5, 0, 0.42)
            for s in range(4):
                puf(m, p + polar(1.05, b + s * TAU / 4), 0.32, m.var(TURQUESA, 0.2))
        sofa(m, (0, 0, 0), rm - 1.2, ad + RAD(130), ad + RAD(230), z, 5)
        for s in (-1, 1):
            estanteria(m, polar(rm - 0.7, ad + s * RAD(45), z), ad + s * RAD(45) + math.pi, 1.2, 1.5, 0.36, 3)
            maceta(m, polar(rm - 0.8, ad + s * RAD(75), z), 1.3)
    for j in range(4):
        lampara(m, c + polar(rm * 0.4, TAU * j / 4, z - c.z + h - 2.0), 0.35, 1.2)


# ── What each deck holds (S12) ──────────────────────────────────────────────────────────────────────────────────────


def vajilla(m):
    """S12's blue table setting: six plates with their glasses round a blue jug (z = 0 is the table top)."""
    for s in range(6):
        u = TAU * s / 6
        torno(m, polar(0.58, u), [(0.13, 0), (0.15, 0.015), (0.0, 0.016)], 12, METAL, (0.25, 0.45, 0.95))
        torno(m, polar(0.42, u + 0.35), [(0.03, 0), (0.035, 0.1), (0.0, 0.1)], 8, VIDRIO, (0.5, 0.75, 1.0))
    torno(m, (0, 0, 0), [(0.08, 0), (0.12, 0.12), (0.06, 0.26), (0.08, 0.3), (0.0, 0.3)], 12, METAL, (0.2, 0.4, 0.9))


def comedor(m, k, asientos):
    """S12 «comedor comunitario (A01-N1)»: a ring hall of arched glass round the glowing trunk under a planted roof, round
    tables with their chairs, the serving counter, lanterns; asientos gathers each chair (plan point, plan angle it faces)."""
    t, z, R, uso = PISOS[k]
    c = centro_piso(k).to_2d().to_3d()
    Rv, hh = COMEDOR
    z1 = z + PISO_M
    n = 18
    g = TAU / n
    puertas = {int((a % TAU) / g) for a, w in rumbos(k)} | {int((a % TAU) / g) for a, w in pods_de(k)}
    zarco = hh - 1.6
    bb = len(m.nivel)
    for i in range(n):
        p, q = c + polar(Rv, i * g), c + polar(Rv, (i + 1) * g)
        abajo = 3.0 if i in puertas else 0.0
        m.add([Vector((p.x, p.y, z1 + abajo)), Vector((q.x, q.y, z1 + abajo)), Vector((q.x, q.y, z1 + zarco)), Vector((p.x, p.y, z1 + zarco))], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.95, 0.9), 0.08), fija=True)
        arco_ = [p.lerp(q, s / 8) + Z * (z1 + zarco + 1.2 * math.sin(math.pi * s / 8) ** 0.7) for s in range(9)]
        m.add([Vector((p.x, p.y, z1 + zarco)), *arco_[1:-1], Vector((q.x, q.y, z1 + zarco))], [tuple(range(9))], VIDRIO, (0.85, 0.95, 0.9), fija=True)
        tubo(m, arco_, 0.13, COLOR, 5, col=CANTO)
        if i in puertas:
            viga(m, p + Z * (z1 + 3.0), q + Z * (z1 + 3.0), 0.14, 0.18, mat=COLOR, col=CANTO, testa=False)
        viga(m, p + Z * (z1 + zarco), q + Z * (z1 + zarco), 0.1, 0.12, mat=COLOR, col=CANTO, testa=False)
    nivelar(m, bb, (0, 1, 2))
    for i in range(n):
        p = c + polar(Rv, i * g, z1)
        barra(m, p, p + Z * hh, rect(0.5, 0.6), COLOR, CANTO, testa=False)  # S12: thick living columns between the arches
        enredadera(m, p + polar(0.3, i * g + math.pi), p + polar(0.3, i * g + math.pi, hh - 0.6), 0.32, 2.5, 0.6, 0.2)
        b_ = i * g  # S12: each column opens into an arch that curves up into the vault, like a tree's limb
        tubo(m, [c + polar(Rv - 0.3, b_, z1 + hh - 2.8), c + polar(Rv - 0.9, b_, z1 + hh - 1.5), c + polar(Rv - 2.4, b_, z1 + hh - 0.95)], 0.26, COLOR, 6, col=CANTO)
    ri = hueco_de(k) + 0.3  # S12: an open hall, the vault from the glass in to the glowing trunk (the stair is in its tower)
    rv = tronco_r(t, z1) + 0.15  # the glowing sleeve round the trunk
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        anillo(m, [(Rv - 0.2, z1), (Rv + 0.25, z1), (Rv + 0.25, z1 + 0.35), (Rv - 0.2, z1 + 0.35)], n * 3, METAL, ORO, nivel=(0, 1, 2))
        anillo(m, [(ri, z1 + hh + 0.3), (Rv + 1.0, z1 + hh + 0.3), (Rv + 1.0, z1 + hh - 0.3), (Rv - 0.3, z1 + hh - 0.8), (ri, z1 + hh - 0.8)], n * 3, MADERA, (1.0, 0.72, 0.42), nivel=(0, 1, 2))  # S12: the warm wooden vault
        anillo(m, [(ri, z1 + hh - 0.8), (ri + 1.6, z1 + hh - 0.8), (ri + 1.6, z1 + hh - 0.95), (ri, z1 + hh - 0.95)], 48, METAL, (0.9, 0.6, 0.25), nivel=(0, 1))  # its gold ring round the trunk
        anillo(m, [(ri + 0.2, z1 + hh + 0.32), (Rv + 0.7, z1 + hh + 0.32), (Rv + 0.7, z1 + hh + 0.5), (ri + 0.2, z1 + hh + 0.5)], n * 3, MUSGO, (0.8, 0.9, 0.7), nivel=(0, 1, 2))
    for i in range(n):  # the ceiling's radial ribs, from each post in to the stair's ring (S12's vault)
        b = i * g
        viga(m, c + polar(Rv - 0.2, b, z1 + hh - 0.9), c + polar(ri + 0.1, b, z1 + hh - 0.85), 0.22, 0.3, mat=COLOR, col=CANTO, testa=False)
        if True:  # S12: purple wisteria down every arch's post
            for j in range(10):
                ramo(m, c + polar(Rv - 0.8, b + 0.06, z1 + hh - 0.9 - 0.3 * j), polar(1, b, -0.3), 0.7 - 0.04 * j, mat=GLICINA)
        # the luminous tree's veins spreading over the vault from the trunk (S12: its glowing branches on the ceiling)
        q0 = eje(t, z1 + hh - 1.2) + polar(tronco_r(t, z1 + hh - 1.2), b)
        tubo(m, [q0, c + polar(ri - 0.3, b + 0.05, z1 + hh - 0.9), c + polar((ri + Rv) / 2, b + 0.1, z1 + hh - 0.95), c + polar(Rv - 0.8, b + 0.04, z1 + hh - 1.0)], 0.06, CIAN, 5, col=(0.75, 1, 1))
        tubo(m, [eje(t, z1 + hh - 2.4) + polar(rv, b), eje(t, z1 + hh - 1.3) + polar(rv + 0.5, b + 0.03), c + polar(ri + 0.6, b + 0.05, z1 + hh - 0.92)], 0.22, CIAN, 6, col=(0.85, 1, 1))  # the tree of light branching into the vault
    for i in range(round(Rv * 4)):
        a, r = m.rng.random() * TAU, m.rng.uniform(ri + 0.6, Rv + 0.6)
        e = m.rng.uniform(0.6, 1.3)
        mata(m, c + polar(r, a, z1 + hh + 0.55), (e, e, e * 0.8), 10, 0.85)
    # The glowing veins of the trunk inside the hall (S12: «el árbol luminoso»).
    # S12: the trunk itself glows white-blue inside the hall, veined with light
    tubo(m, [eje(t, z1 - 0.2 + (hh + 0.2) * j / 6) for j in range(7)], rv, CIAN, 28, col=(0.8, 0.95, 1.0))  # S12: white-blue, not cyan
    for i in range(36):
        b = TAU * i / 36
        pts = [eje(t, z1 + 0.3 + (hh - 0.3) * j / 8) + polar(rv + 0.03, b + 0.05 * math.sin(j * 1.4 + i)) for j in range(9)]
        tubo(m, pts, 0.07, CIAN, 4, col=(0.95, 1, 1))
    # S12: the pool of light round the trunk, its gold rim and glowing water.
    h0 = hueco_de(k)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        anillo(m, [(h0, z1), (h0 + 0.75, z1), (h0 + 0.75, z1 + 0.65), (h0 + 0.6, z1 + 0.7), (h0 + 0.6, z1 + 0.45), (h0, z1 + 0.45)], 48, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(rv - 0.05, z1 + 0.5), (h0 + 0.6, z1 + 0.5), (h0 + 0.6, z1 + 0.52), (rv - 0.05, z1 + 0.52)], 48, CIAN, (0.55, 0.95, 1.0), nivel=(0, 1))
    # S12: big round tables for six in a ring between the pool and the glass, keeping the doorways clear.
    rt = (h0 + 0.75 + Rv) / 2
    puertas_a = [(h_, (1.6 + 1.9) / rt) for h_, w_ in rumbos(k) + pods_de(k)]
    with m.con(Matrix.Translation((c.x, c.y, 0))):  # S12: a pale stone floor, its paths radiating from the pool to the doors
        anillo(m, [(h0 + 0.75, z1 + 0.01), (Rv - 0.2, z1 + 0.01), (Rv - 0.2, z1 + 0.03), (h0 + 0.75, z1 + 0.03)], 72, PIEDRA, (1.0, 0.93, 0.8), nivel=(0, 1))
        for h_, w_ in rumbos(k) + pods_de(k):
            for e in (-1, 1):
                viga(m, polar(h0 + 0.8, h_ + e * 0.9 / (h0 + 0.8), z1 + 0.035), polar(Rv - 0.3, h_ + e * 0.9 / (Rv - 0.3), z1 + 0.035), 0.12, 0.01, mat=PIEDRA, col=(0.62, 0.55, 0.45), testa=False)
    mesas = []
    for i in range(36):
        b = TAU * i / 36
        if abierto(b, puertas_a) and all(abs((b - o + math.pi) % TAU - math.pi) > 3.1 / rt for o in mesas):
            mesas.append(b)
    for b in mesas:
        p = c + polar(rt, b, z1)
        mesa_redonda(m, p, 0.85, 0, 0.75, encima=vajilla)
        for s in range(6):
            u = b + s * TAU / 6
            sp = p + polar(1.25, u)
            silla(m, sp, u + math.pi, tela=(0.95, 0.72, 0.28))  # S12: gold-cushioned chairs
            asientos.append((k, sp.x, sp.y, z1, u + math.pi))
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        for b in mesas:  # a lantern over each table
            lampara(m, polar(rt, b, z1 + hh - 1.4), 0.32, 0.9)


def mobiliario(m, k, asientos):
    """The open rings of the other decks (S12): workbenches, sofas, the library's shelves, the pantry, the clinic, the
    lookouts."""
    t, z, R, uso = PISOS[k]
    c = centro_piso(k).to_2d().to_3d()
    z1 = z + PISO_M
    r0 = ARBOLES[t]["esc"][1] + 1.2
    libres = [(h_, w_ + 0.2) for h_, w_ in rumbos(k) + pods_de(k)]
    corte = corte_de(k)
    sitios = [b for b in (TAU * (i + 0.5) / 10 for i in range(10)) if abierto(b, libres)]
    rr = (r0 + R - 1.3) / 2
    for j, b in enumerate(sitios):
        p = c + polar(rr, b, z1)
        if uso == "talleres":
            mesa(m, p, b + math.pi / 2, 2.0, 0.9, 0.9, sillas=0)
        elif uso == "reunion":
            sofa(m, c, rr + 0.8, b - 0.2, b + 0.2, z1, 3)
            mesa_redonda(m, p, 0.45, 0, 0.45)
        elif uso == "estudio":
            estanteria(m, c + polar(R - 1.0, b, z1), b + math.pi, 1.2, 2.0, 0.36, 5)
            mesa(m, p, b + math.pi / 2, 1.6, 0.8, 0.75)
            for s in (-1, 1):
                sp = p + polar(0.65, b + s * math.pi / 2) * 0 + polar(0.75, b + math.pi * (s > 0))
                silla(m, sp, b + (math.pi if s < 0 else 0))
                asientos.append((k, sp.x, sp.y, z1, b + (math.pi if s < 0 else 0)))
        elif uso == "despensa":
            estanteria(m, c + polar(R - 1.0, b, z1), b + math.pi, 1.2, 1.8, 0.4, 4, "frascos")
            for s in range(3):
                torno(m, p + polar(0.6, b + s * 2.1), [(0.32, 0), (0.38, 0.4), (0.32, 0.8), (0.0, 0.82)], 10, MADERA, m.var(NOGAL))
        elif uso == "mirador":
            banco(m, c + polar(R - 1.4, b, z1), b + math.pi / 2, 1.6, tela=TURQUESA)
        elif uso == "salud":
            if j % 2 == 0:
                cama(m, p, b, 0.9)
            else:
                torno(m, p, [(1.3, 0.02), (1.3, 0.05)], 20, TELA, (0.9, 0.7, 0.36))
                for s in range(4):
                    puf(m, p + polar(0.9, b + s * TAU / 4), 0.3, m.var(TURQUESA, 0.2))
        elif uso in ("huerto", "crianza"):
            maceta(m, c + polar(R - 1.2, b, z1), 1.6)
        if uso not in ("mirador", "huerto", "crianza"):
            maceta(m, c + polar(R - 0.9, b + 0.3, z1), 1.1)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        for i in range(6):
            lampara(m, polar(rr, TAU * (i + 0.5) / 6, z1 + 3.6), 0.3, 0.8)


# ── S08: the bridges ────────────────────────────────────────────────────────────────────────────────────────────────


def puente(m, p, q):
    """S08: a curved bridge 4 m wide: boards on two honey-gold girders, the living ribs under it, organic railings with
    their round knobs, vines hanging from both sides and green along it."""
    d = q - p
    L = d.to_2d().length
    u = d.normalized()
    lado = Vector((-u.y, u.x, 0)).normalized()
    w = ANCHO_PUENTE
    zt = lambda f: p.z + (q.z - p.z) * f + 4 * ARCO_PUENTE * f * (1 - f)
    P = lambda f: Vector((p.x + d.x * f, p.y + d.y * f, zt(f)))
    n = max(8, round(L / 0.5))
    for i in range(n):
        a, b = P(i / n), P((i + 1) / n)
        vs = [a - lado * w / 2, b - lado * w / 2, b + lado * w / 2, a + lado * w / 2]
        vs = vs + [v - Z * 0.12 for v in vs]
        uu = m.rng.random()
        m.add(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3)], MADERA, m.var(), [[(uu, 0), (uu + 0.5, 0), (uu + 0.5, w), (uu, w)]] * 2 + [[(0, 0), (0.07, 0), (0.07, 0.4), (0, 0.4)]] * 2, nivel=(0, 1))
    for s in (-1, 1):
        pts = [P(f / 24) + lado * (s * (w / 2 + 0.1)) - Z * 0.45 for f in range(25)]
        tubo(m, pts, 0.32, COLOR, 7, col=CANTO)
        pretil(m, [P(f / 24) + lado * (s * (w / 2 - 0.15)) + Z * 0.02 for f in range(25)], 5)
    # The living ribs underneath: a keel and its branching struts (S08 «costillas principales, ramificación viva»).
    quilla = [P(f / 16) - Z * (1.4 + 1.2 * math.sin(math.pi * f / 16)) for f in range(17)]
    tubo(m, quilla, 0.38, CORTEZA, 7)
    for f in range(1, 16, 2):
        for s in (-1, 1):
            nervio(m, quilla[f], P(f / 16) + lado * (s * w / 2) - Z * 0.4, 0.2, CANTO)
    for i in range(round(L * 0.9)):
        f = m.rng.random()
        s = 1 if m.rng.random() < 0.5 else -1
        colgante(m, P(f) + lado * (s * (w / 2 + 0.3)) - Z * 0.5, m.rng.uniform(1.5, 6), 0.7, lado * s)
        if i % 2:
            mata(m, P(f) + lado * (s * (w / 2 + 0.15)) - Z * 0.1, (0.5, 0.5, 0.45), 8, 0.55)


# ── S09/S10: solar leaves, the water captor, the waterfall and the pool ──────────────────────────────────────────────


def hoja_solar(m, t, ang, d, z, L):
    """S09: a photovoltaic leaf (10 x 6 m type; 6, 9 and 12 m long) over the crown: arched, its blue cells between gold
    veins under a clear cover, a gold rim, held by living ribs that branch from its stalk, with the glowing connection node."""
    A = ARBOLES[t]
    a = RAD(ang)
    base = Vector((*A["c"], 0)) + polar(d, a, z)
    W = L * 0.6
    fwd = polar(1, a + 0.5)
    side = polar(1, a + 0.5 + math.pi / 2)
    def P(x, y):  # leaf space: x along its middle (-1..1), y across (-1..1)
        ancho = W / 2 * max(0.0, 1 - x * x) ** 0.55
        q = base + fwd * (x * L / 2) + side * (y * ancho) + Z * (0.12 * L * (1 - y * y) * (1 - 0.5 * x * x) - 0.08 * L * x * x)
        return q + Z * (0.36 * (q.y - base.y))  # tilted to the sun (the south), as the original shows them
    pie = base - Z * 0.28 * L
    p0 = eje(t, z_ramas(t))
    rama(m, [p0, p0.lerp(pie, 0.45) + polar(2, a, 4), pie - Z * 0.5, pie + Z * 0.2], [0.9, 0.6, 0.4, 0.35], 8, COLOR, CANTO)  # the picture's gold stalk
    bola(m, pie + Z * 0.25, 0.4, 10, 6, mat=CIAN, col=(0.8, 1, 1))
    for x, y in ((-0.7, 0), (0.7, 0), (-0.35, 0.6), (-0.35, -0.6), (0.35, 0.6), (0.35, -0.6), (0, 0.85), (0, -0.85)):
        q = P(x, y) - Z * 0.18
        tubo(m, [pie + Z * 0.2, pie.lerp(q, 0.5) + Z * 0.5 * (1 - abs(x)), q], 0.13 if abs(x) > 0.5 else 0.1, COLOR, 5, col=CANTO)
    nx, ny = 12, 6
    bb = len(m.nivel)
    for i in range(nx):
        for j in range(ny):
            x0, x1 = -1 + 2 * i / nx, -1 + 2 * (i + 1) / nx
            y0, y1 = -1 + 2 * j / ny, -1 + 2 * (j + 1) / ny
            m.add([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], [(0, 1, 2, 3)], COLOR, m.var(AZUL, 0.12), fija=True)
            m.add([P(x0, y0) - Z * 0.1, P(x1, y0) - Z * 0.1, P(x1, y1) - Z * 0.1, P(x0, y1) - Z * 0.1], [(3, 2, 1, 0)], COLOR, CANTO, fija=True)
    nivelar(m, bb, (0, 1, 2))
    tubo(m, [P(-1 + 2 * i / 16, 0) + Z * 0.06 for i in range(17)], 0.12, METAL, 5, col=ORO)
    for i in range(1, nx):
        x = -1 + 2 * i / nx
        for s in (-1, 1):
            tubo(m, [P(x, 0) + Z * 0.06, P(x * 0.8 + 0.2, s * 0.5) + Z * 0.06, P(min(1, x * 0.6 + 0.35), s) + Z * 0.06], 0.05, METAL, 4, col=ORO)
    tubo(m, [P(-1 + 2 * i / 24, 1) + Z * 0.04 for i in range(25)] + [P(1 - 2 * i / 24, -1) + Z * 0.04 for i in range(25)], 0.14, METAL, 5, col=ORO)


def agua(m):
    """S10: the funnel captor on A01's top (hygroscopic membrane on gold ribs) and its glowing conduit down the trunk; the
    glass cone under A01-N1's rim where the water comes out, the waterfall and the pool with stones, ferns and its stream."""
    A = ARBOLES["A01"]
    R, zr = EMBUDO
    c = Vector((*A["c"], 0))
    z0 = zr - 6
    perfil = [(0.8, z0), (2.0, z0 + 2.0), (4.0, z0 + 4.2), (6.4, z0 + 5.4), (R, zr)]
    n = 16
    rama(m, [eje("A01", A["horca"] + 2), c + Z * (z0 - 5), c + Z * (z0 + 0.2)], [1.4, 1.0, 0.8], 10)
    bb = len(m.nivel)
    for i in range(n):
        for (r0, a0), (r1, a1) in zip(perfil, perfil[1:]):
            tt, uu = TAU * i / n, TAU * (i + 1) / n
            m.add([c + polar(r0, tt, a0), c + polar(r0, uu, a0), c + polar(r1, uu, a1), c + polar(r1, tt, a1)], [(0, 1, 2, 3)], VIDRIO, m.var((0.7, 0.9, 1.0), 0.06), fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(n):
        tubo(m, [c + polar(r, TAU * i / n, zz + 0.08) for r, zz in perfil], 0.14, METAL, 5, col=ORO)
    tubo(m, [c + polar(R, TAU * i / 40, zr + 0.1) for i in range(41)], 0.22, METAL, 6, col=ORO)
    bola(m, c + Z * (z0 + 0.6), 1.0, 12, 6, mat=CIAN, col=(0.8, 1, 1))
    # The conduit down the trunk to the first deck (S10 «conducción hídrica»).
    a = RAD(CASCADA)
    tubo(m, [eje("A01", z) + polar(tronco_r("A01", z) * 1.04, a + 0.25) for z in range(56, 18, -2)], 0.22, CIAN, 6, col=(0.7, 1, 1))
    # The cone under the deck's rim and the falling water.
    R1 = PISOS["A01-N1"][2]
    z1 = PISOS["A01-N1"][1]
    pc = c + polar(R1 - 0.2, a)
    perfil = [(3.8, z1 - 0.9), (2.6, z1 - 1.8), (1.3, z1 - 3.0), (0.8, z1 - 4.0)]  # the picture's glass tulip; ≥ 15 m clear under it
    bb = len(m.nivel)
    for i in range(14):
        for (r0, h0), (r1, h1) in zip(perfil, perfil[1:]):
            tt, uu = TAU * i / 14, TAU * (i + 1) / 14
            m.add([pc + polar(r0, tt, h0), pc + polar(r0, uu, h0), pc + polar(r1, uu, h1), pc + polar(r1, tt, h1)], [(0, 1, 2, 3)], VIDRIO, (0.75, 0.95, 1.0), fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(7):
        tubo(m, [pc + polar(r, TAU * i / 7, hz) for r, hz in perfil], 0.09, METAL, 4, col=ORO)
    (ex, ey), ea, eb = ESTANQUE
    zt = z1 - 4.0
    for x0, w_, dy in ((0.0, 1.2, 0.0), (-0.35, 0.6, -0.12), (0.4, 0.5, 0.1)):
        nn = 26
        vs = [pc + Vector((x0 + s_ * w_ / 2 + 0.08 * math.sin(i_ * 0.9 + x0), dy + 0.06 * math.sin(i_ * 1.3), 0)) + Z * (zt - (zt - 0.3) * i_ / nn) for i_ in range(nn + 1) for s_ in (-1, 1)]
        fs = [(2 * i_, 2 * i_ + 1, 2 * i_ + 3, 2 * i_ + 2) for i_ in range(nn)]
        m.add(vs, fs, AGUA, (0.8, 0.95, 1.0), [[(0, i_ * 2), (1, i_ * 2), (1, i_ * 2 + 2), (0, i_ * 2 + 2)] for i_ in range(nn)], fija=True, nivel=(0, 1, 2))
    for i in range(10):
        bola(m, pc.to_2d().to_3d() + Vector((m.rng.uniform(-1.5, 1.5), m.rng.uniform(-1.5, 1.5), m.rng.uniform(0.2, 1.2))), m.rng.uniform(0.4, 0.9), 8, 5, mat=AGUA, col=(0.92, 0.98, 1.0))
    b0 = len(m.nivel)
    with m.con(Matrix.Translation((ex, ey, 0))):
        nn = 40
        rim = [Vector((ea * math.cos(TAU * i_ / nn) * (1 + 0.08 * math.sin(3 * i_)), eb * math.sin(TAU * i_ / nn) * (1 + 0.08 * math.cos(2 * i_)), 0.2)) for i_ in range(nn)]
        m.add([Vector((0, 0, 0.2))] + rim, [(0, i_ + 1, (i_ + 1) % nn + 1) for i_ in range(nn)], AGUA, (0.5, 0.78, 0.92), fija=True, nivel=(0, 1, 2))
        for i_ in range(nn):
            if i_ % 2 == 0:
                roca(m, rim[i_] * 1.06 - Z * 0.3, (m.rng.uniform(0.9, 1.9), m.rng.uniform(0.8, 1.5), m.rng.uniform(0.6, 1.2)), 900 + i_, i_)
            if i_ % 3 == 0:
                helecho(m, rim[i_] * 1.15, m.rng.uniform(1.2, 2.0), i_)
    # Its stream, winding off to the south-east (S03/S10's isometric views).
    pts = [Vector((ex - 2, ey - 6, 0.18))]
    for i in range(9):
        pts.append(pts[-1] + Vector((-1.8 + 2.4 * math.sin(i * 0.9), -3.2, -0.002)))
    for p_, q_ in zip(pts, pts[1:]):
        dd = (q_ - p_).normalized()
        sd = Vector((-dd.y, dd.x, 0)) * 1.2
        m.add([p_ - sd, q_ - sd, q_ + sd, p_ + sd], [(0, 1, 2, 3)], AGUA, (0.5, 0.78, 0.92), fija=True, nivel=(0, 1, 2))
        for s in (-1, 1):
            if m.rng.random() < 0.6:
                roca(m, p_ + sd * s * 1.3 - Z * 0.2, (m.rng.uniform(0.5, 1.1), m.rng.uniform(0.4, 0.9), m.rng.uniform(0.3, 0.7)), int(p_.x * 10) + s, s)
    nivelar(m, b0, (0, 1, 2))


# ── The building, group by group ─────────────────────────────────────────────────────────────────────────────────────

CAMAS, ASIENTOS = [], []


def g_arbol(t):
    def g(m):
        arbol_res(m, t)
        for h in HOJAS:
            if h[0] == t:
                hoja_solar(m, *h)
    return g


def g_piso(k):
    def g(m):
        cubierta(m, k)
        if corte_de(k):
            escalera(m, k)
        if PISOS[k][3] == "comedor":
            comedor(m, k, ASIENTOS)
        else:
            mobiliario(m, k, ASIENTOS)
        for i in MODULOS:
            if MODULOS[i][0] == k:
                pod(m, i, CAMAS)
    return g


def g_puentes(m):
    for p, q in PUENTES:
        puente(m, *extremos(p, q))


def rellano(m, p, q):
    """A short flat landing bridge from a deck to the stair tower: boards on two gold girders, railings both sides."""
    d = q - p
    u = d.normalized()
    lado = Vector((-u.y, u.x, 0)).normalized()
    w = ANCHO_RELLANO
    p, q = p - u * 0.3, q + u * 0.2
    vs = [p - lado * w / 2, q - lado * w / 2, q + lado * w / 2, p + lado * w / 2]
    m.add(vs + [v - Z * 0.14 for v in vs], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3)], MADERA, m.var(), nivel=(0, 1))
    for s_ in (-1, 1):
        viga(m, p + lado * (s_ * (w / 2 + 0.05)) - Z * 0.35, q + lado * (s_ * (w / 2 + 0.05)) - Z * 0.35, 0.2, 0.42, mat=COLOR, col=CANTO, testa=False)
        pretil(m, [p.lerp(q, f / 6) + lado * (s_ * (w / 2 - 0.12)) + Z * 0.02 for f in range(1, 6)], 99)


def torre(m):
    """S08 «rampa espiral integrada»: a living column with the stair winding round it from the ground to A01-N1 and on to
    A01-N2, its landing bridges to both decks, ivy up the column and a small crown on top."""
    c = TORRE_C
    _rama(m, [c - Z, c + Z * 6, c + Z * 14, c + Z * 22, c + Z * 29.5], [0.75, 0.72, 0.68, 0.64, 0.55], 14, FICUS, m.var(CORTEZA_CLARA, 0.05), lobulos=5, hondo=0.12)
    for i in range(7):
        a = TAU * (i + 0.3) / 7
        _rama(m, [c + polar(0.5, a, 1.8), c + polar(0.75, a + 0.1, 0.35), c + polar(2.6, a + 0.2, -0.6)], [0.3, 0.24, 0.1], 7, FICUS, m.var(CORTEZA_CLARA, 0.05))
    for k in EN_TORRE:
        escalera(m, k)
    for k, p, q in rellanos():
        rellano(m, p, q)
    enredadera(m, c, c + Z * 28.5, 0.72, 5, 0.5, 0.35)
    copa(m, c + Z * 31.0, (3.6, 3.6, 1.7), 50, 1.8, ACACIA, 0.28)
    for j in range(8):
        colgante(m, c + polar(m.rng.uniform(1.5, 3.2), TAU * j / 8, 30.0), m.rng.uniform(1.0, 2.5), 0.6)


GRUPOS = {
    "arbolA01": (g_arbol("A01"), (0, 0, 30)),
    "arbolA02": (g_arbol("A02"), (*ARBOLES["A02"]["c"][:2], 24)),
    "arbolA03": (g_arbol("A03"), (*ARBOLES["A03"]["c"][:2], 21)),
    **{k: (g_piso(k), tuple(centro_piso(k))) for k in PISOS},
    "puentes": (g_puentes, (-10, 8, 22)),
    "torre": (torre, (TORRE_C.x, TORRE_C.y, 14)),
    "agua": (agua, (10, -6, 20)),
}


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    GRUPOS[grupo][0](m)
    return m


# ── Where one walks, sleeps and eats ─────────────────────────────────────────────────────────────────────────────────


def pisos_plano():
    """Every floor: the decks and each dome's pod (same height: one walks from one to the other)."""
    out = []
    for k, (t, z, R, uso) in PISOS.items():
        c = centro_piso(k)
        out.append((k, c.x, c.y, R, z, hueco_de(k), corte_de(k)))
    for i in MODULOS:
        kk, c, a, rm, h, rp, tipo = modulo(i)
        out.append((i, c.x, c.y, rp, c.z, 0.0, None))
    return out


def acceso(P, piso, x, y, z):
    _, cx, cy, R, zz, ri, cor = next(p for p in pisos_plano() if p[0] == piso)
    return acceso_en(P, cx, cy, R, x, y, z)


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas, 70)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    L = ["// Generado por tools/blender/residencias_comunitarias.py al exportar el modelo: no se edita a mano. Metros del plano del",
         "// modelo (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "export const PLANO_RESIDENCIAS = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, x, y, R, z, ri, corte in pisos_plano():
        cs = f", corte: [{num(*corte[:2], corte[2] % TAU, corte[2] % TAU + CORTE_ARCO)}]" if corte else ""
        L.append(f'    {{ id: "{k}", bx: {num(x)}, by: {num(y)}, r: {num(R)}, z: {num(z + PISO_M)}, hueco: {num(ri)}{cs}, ocupado: "{ocupado(P, x, y, R, z, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for p, q in PUENTES:
        a, b = extremos(p, q)
        L.append(f"    {{ p: [{num(a.x, a.y, a.z)}], q: [{num(b.x, b.y, b.z)}], ancho: {num(ANCHO_PUENTE)}, cae: {num(-ARCO_PUENTE)} }},")
    for k, a, b in rellanos():
        L.append(f"    {{ p: [{num(a.x, a.y, a.z)}], q: [{num(b.x, b.y, b.z)}], ancho: {num(ANCHO_RELLANO)}, cae: 0 }}, // rellano de la torre")
    L += ["  ],", "  caracoles: ["]
    for k, t, z0, z1, r0, r1, v, fin in CARACOLES:
        x, y = centro_caracol(k).to_2d()
        L.append(f'    {{ id: "{k}", bx: {num(x)}, by: {num(y)}, r0: {num(r0)}, r1: {num(r1)}, z0: {num(z0 + (PISO_M if z0 else 0))}, z1: {num(z1 + PISO_M)}, vueltas: {num(v)}, fin: {num(fin % TAU)} }},')
    RS = 80
    L += ["  ],", f'  suelo: {{ r: {RS}, celda: 0.5, ocupado: "{ocupado(P, 0, 0, RS, 0, 0.5)}" }},', "  troncos: ["]
    for t, A in ARBOLES.items():
        L.append(f"    [{num(*A['c'], A['raiz'])}], // {t}")
    L.append(f"    [{num(TORRE_C.x, TORRE_C.y, TORRE[3] + 0.6)}], // la torre de la escalera")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_RESIDENCIAS = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {num(c[0])}, by: {num(c[1])}, z: {num(c[2])} }},')
    L += ["] as const;", "", "/** Cada sitio para dormir (dos por cama de matrimonio): su módulo, el punto y la altura del colchón, hacia dónde queda la", " * cabecera, y el sitio libre desde el que se sube. */", "export const CAMAS_RESIDENCIAS = ["]
    for piso, x, y, z, a in CAMAS:
        ax, ay = acceso(P, piso, x, y, z - 0.62)
        L.append(f'  {{ piso: "{piso}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, cabecera: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", "", "/** Cada silla de las mesas: su piso, dónde, hacia dónde mira y el sitio libre desde el que se sienta. */", "export const ASIENTOS_RESIDENCIAS = ["]
    for piso, x, y, z, a in ASIENTOS:
        ax, ay = acceso(P, piso, x, y, z)
        L.append(f'  {{ piso: "{piso}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, mira: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta), "camas", len(CAMAS), "asientos", len(ASIENTOS))


# ── The sheets' views ────────────────────────────────────────────────────────────────────────────────────────────────

VISTAS = {
    # sheet, looking towards, its crop (sheet px), metres across and up, centre; or "persp", crop, size, target, eye, lens
    # One tree at a time (render it with only its groups): the sheet's elevation is not a projection of the three (the
    # dossier: «la tabla de coordenadas es más fiable que la planta ilustrada»), so each tree against its own drawing,
    # cropped by its labels (its Ø across, its height up), not by its pixels.
    "frontal-A02": ("S03", (0, -1, 0), (297, 164, 583, 352), (50, 54), (-39.5, -7.2, 25)),
    "frontal-A01": ("S03", (0, -1, 0), (498, 119, 886, 350), (60, 66), (0, 0, 31)),
    "frontal-A03": ("S03", (0, -1, 0), (831, 184, 1076, 352), (40, 48), (35.9, 17.2, 22)),
    "seccion": ("S03", (-1, 0, 0), (1185, 400, 1530, 712), (53, 48), (0, 0, 23.5)),  # its levels: 6.5 px/m, the ground at 709
    # the decks from above, without the crowns (SIN_COPA=1); the trees stand where this plan draws them (Berón 2026-12-21:
    # «las medidas son orientativas, lo importante es que en la captura se vean iguales»), not at the dossier table's
    "superior": ("S03", (0, 0, 1), (330, 575, 745, 725), (141, 109), (3.7, 1.4, 0)),
    "modulo": ("S04", "persp", (720, 268, 1030, 492), (31, 22.4), (7.73, 16.59, 28.8), (12.61, 26.98, 30.2), 30),  # from outside, radially, the pod filling the frame
    "interior": ("S04", "persp", (585, 826, 912, 1012), (32.7, 18.6), (8.44, 18.12, 28.6), (6.29, 13.51, 28.45), 18),  # at the door, eyes at 1.4 m, the horizon near the middle
    "comedor": ("S12", "persp", (277, 696, 536, 866), (25.9, 17), (0.0, 0.0, 20.9), (-7.07, 8.43, 21.6), 14),  # from the door aisle across the open hall to the glowing trunk
    "invernadero": ("S12", "persp", (543, 696, 792, 866), (24.9, 17), (-49.35, -24.26, 28.3), (-45.85, -18.2, 28.6), 15),  # A02-N2 seen from A02's side, shifted with A02 to S03's plan
    "iso": ("dossier-1", "persp", (0, 0, 1536, 1536), (20, 20), (-13, 2, 20), (-10, -86, 8), 28),  # its horizon and A01's foot
}


def cielo_y_suelo():
    """The savanna's sky and ground behind the renders compared with the sheets (as in the Matriz)."""
    s = bpy.context.scene
    s.render.film_transparent = False
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))  # fewer for the slow rooms' drafts
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.36, 0.62, 0.95, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    me = bpy.data.meshes.new("suelo")
    me.from_pydata([(-2000, -2000, 0), (2000, -2000, 0), (2000, 2000, 0), (-2000, 2000, 0)], [], [(0, 1, 2, 3)])
    mt = bpy.data.materials.new("hierba")
    mt.use_nodes = True
    mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.42, 0.4, 0.12, 1)
    me.materials.append(mt)
    s.collection.objects.link(bpy.data.objects.new("suelo", me))
    sol = bpy.data.objects.get("sol")
    if sol:  # the picture's light: from in front of the camera's side (south-east), high
        sol.rotation_euler = Vector((-0.35, 0.75, -0.62)).to_track_quat("-Z", "Y").to_euler()
    if os.environ.get("SIN_COPA"):  # the plan sheet: a drawing on a pale ground, no cast shadows
        mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.8, 0.8, 0.74, 1)
        if sol:
            sol.data.use_shadow = False


def par(salida, lamina, caja, ren, alto=760):
    """One view, one image: the sheet's crop and the render at the same size and framing, side by side (above and
    below when the view is wide)."""
    hoja = leer(lamina)
    r = leer(ren)[..., :3]
    h, w = r.shape[:2]
    w = round(w * alto / h)
    k = hoja.shape[1] / 1536  # the crops are in the original sheets' pixels
    x0, y0, x1, y1 = caja
    a = escalar(hoja[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k), :3], w, alto)
    b = escalar(r, w, alto)
    if w > alto * 1.2:
        out = np.concatenate([a, np.ones((10, w, 3), np.float32), b], 0)
    else:
        out = np.concatenate([a, np.ones((alto, 10, 3), np.float32), b], 1)
    im = imagen("par", np.clip(out, 0, 1))
    im.filepath_raw, im.file_format = salida, "JPEG"
    im.save()
    bpy.data.images.remove(im)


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
        comunes = {"madera", "testa", "tallado", "piedra", "musgo", "cuerda", "tela", "hiedra", "flores", "glicina", "corteza", "follaje", "helecho", "libros"}
        fotos = escribir_glb(resto[0], lejos, cerca, comunes)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos, fotos | comunes)
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 and resto[2] else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto(L=int(os.environ.get("NIVEL", "0")))
        cielo_y_suelo()
        for v in (resto[1].split(",") if len(resto) > 1 else VISTAS):
            hoja, hacia, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            if hacia == "persp":
                foto_lejos(ruta, None, c, w, h, px=int(os.environ.get("PX", "720")), persp=ojo[0], lente=ojo[1])
            else:
                foto_lejos(ruta, hacia, c, w, h, px=int(os.environ.get("PX", "720")))
            par(os.path.join(salida, v + "-comparacion.jpg"), os.path.join(DIR, hoja + ".jpg"), caja_px, ruta)
