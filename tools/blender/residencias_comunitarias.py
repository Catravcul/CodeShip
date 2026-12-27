# The savanna's fourth tree-building, «SAB-004 — Residencias Comunitarias», after Berón's dossier V2.0 and its sheets
# (docs/design/referencias/residencias/). Since 2026-12-22 its sheet N2 rules (the exterior by night over white, seven
# views: «máxima similitud modelo/diseño», measures and rules secondary): three living trees in a row on bells of roots,
# A01 (0, 0) 52 m on the right, A03 (-40, -3) 21 m in the middle, A02 (-68, 1) 43 m on the left; eight decks from 10.5 to
# 35.5 m joined by curved walkways; 18 glass-domed homes (64 beds), each showing its room painted inside the glass (its
# real room is a scene apart: residencias_salas.py); the greenhouses, the nursery dome, the two blue solar leaves and the
# blue waterfall from the greenhouse deck's calyx into a small pool.
#
#   python3 tools/blender/residencias_comunitarias.py -- exportar public/modelos/residencias.glb.gz src/modules/lengai/data/residencias-plano.ts
#   ... -- vistas <out dir> [frente,espalda,lado-noreste,lado-suroeste,planta,abajo,tres-cuartos] [groups]   (env PX, MUESTRAS)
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
CORTEZA_CLARA = (0.58, 0.5, 0.46)  # N2's grey-brown fig bark
ACACIA = (0.42, 0.68, 0.44)  # N2's dark green crowns
_rama = rama


def _cuadro(nombre):
    """A painted room (tools/blender/ficciones/, rendered from the room's own scene: residencias_salas.py `ficcion-*`)."""
    def hacer():
        from PIL import Image
        im = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ficciones", nombre + ".jpg")).convert("RGB")
        return np.asarray(im, np.float32) / 255.0, None
    hacer.__name__ = "ficcion_" + nombre
    return hacer


def _ficcion(nombre):
    """Berón 2026-12-22: «desde fuera solo se ve el exterior real y una ficción del interior»: the room's walls unrolled on a
    shell just inside the glass, glowing with its own warm light, seen from one side (from outside, its far half's inside)."""
    n = "ficcion-" + nombre
    if n not in DEF_MAT:
        DEF_MAT[n] = (_cuadro(nombre), 0.8, 0, 1.0, (1.0, 1.0, 1.0))
        MATS.append(n)
        EMIS_TEX.add(n)
        UNA_CARA.add(n)
    i = MATS.index(n)
    TILE[i] = 1.0
    return i


FICCION = _ficcion("vivienda")
BLANDO.add(FICCION)  # a painting on the glass from outside: nothing one bumps into (the dome's own glass and door are)
AZUL = (0.1, 0.22, 0.6)  # the solar leaves' cells

# How much larger than it is drawn here the building stands, all but its furniture, railings and steps: so much that every
# piece of its rooms fits on its deck with two metres to pass (salas_en_sitio.py; docs/design/reglas.md §2.15).
ESCALA = 1.4

# ── The measures (dossier §02, its tables) ───────────────────────────────────────────────────────────────────────────

# Tree: its foot, total height, basal radius (Ø 10/8/7 m), crown radius (Ø 46/36/32), visible roots' radius (12/10/9), the
# fork where its great limbs open (S02: «N03 ramificaciones principales, N04 zona de ramificación superior»), and its
# winding stair's inner and outer radius (ours: the sheets draw no way up; S08 «rampa espiral integrada, 3–4 m»).
# Their feet as N2 draws them (Berón 2026-12-22, the night views over white, the same layout as the dossier's original
# image): the middle-sized tree to the west, the small one between, the great one to the east with the greenhouse and the
# waterfall; read off N2's front view at 6 px/m (its plan agrees). The image wins over the dossier's table.
ARBOLES = {
    "A01": dict(c=(0.0, 0.0), H=52.0, rb=4.3, copa=27.0, raiz=13.0, pierna=11.5, horca=36.0, esc=(5.9, 8.4)),
    "A02": dict(c=(-68.0, 1.0), H=43.0, rb=3.3, copa=19.0, raiz=10.5, pierna=9.0, horca=27.0, esc=(4.4, 6.9)),
    "A03": dict(c=(-40.0, -3.0), H=21.0, rb=2.3, copa=11.0, raiz=7.5, pierna=7.0, horca=13.0, esc=(3.2, 5.4)),
}

# Their crowns as N2 draws them: lobes (east and north of the trunk, radius, top, depth), flat dark umbrellas.
COPAS = {
    # (N2's plan: the crowns lean north, leaving the southern domes and decks open to the sky; the front and back views,
    # looking along y, do not see that)
    "A01": [(-8, 9, 17, 52.0, 9), (24, 10, 10, 43.5, 8), (6, 18, 13, 45.0, 8), (-16, 0, 11, 49.0, 8), (-25, 2, 8, 27.5, 4.5)],
    "A02": [(8, 8, 17, 42.5, 11), (-12, 4, 8, 30.0, 5), (0, 14, 12, 40.0, 8)],
    "A03": [(2, 0, 11, 20.5, 6), (12, -2, 6, 18.5, 4)],
}

# The decks, at N2's heights, and what each holds (S12): id: (tree, z, radius, use).
PISOS = {
    "A01-N1": ("A01", 10.5, 10.0, "comedor"),   # where the low walk arrives; the dining room (its own scene inside)
    "A01-N2": ("A01", 19.0, 11.0, "talleres"),  # the greenhouse's deck, the waterfall pours from its rim
    "A01-N3": ("A01", 28.5, 9.5, "reunion"),
    "A01-N4": ("A01", 35.5, 10.0, "estudio"),   # where the high walk arrives
    "A02-N1": ("A02", 15.0, 9.5, "despensa"),   # where the low walk leaves
    "A02-N2": ("A02", 21.5, 8.0, "huerto"),     # where the middle walk leaves
    "A02-N3": ("A02", 30.0, 8.5, "mirador"),    # where the high walk leaves, the solar leaf over it
    "A03-N1": ("A03", 11.5, 6.0, "salud"),      # the small tree: the low walk crosses it
}
GRUESO = 1.0  # S03: «espesor de plataforma 0,6–1,2 m»

# S04 module types: radius, inner height, beds (S04/dossier «plazas hipotéticas»: 1/3/4/2) as (width, spots) each.
TIPOS = {
    "compacta": (3.0, 3.2, [(1.4, 1)]),  # N2's domes are low lenses (high ~0.7 of their radius)
    "estandar": (4.5, 3.6, [(1.6, 2), (0.95, 1)]),
    "amplia": (6.0, 4.4, [(1.6, 2), (1.6, 2)]),
    "especial": (7.5, 5.4, [(1.8, 2), (1.6, 2)]),
    "invernadero": (6.0, 5.0, []),     # S06 «rango de trabajo 8–16 m»
    "invernadero-g": (10.5, 8.5, []),  # N2's great glass greenhouse full of crops, as wide as its deck, on the great tree
    "crianza": (8.0, 6.0, []),         # S05 «Ø 16 m de referencia; 7,5 m solo donde encaje»
}
# The homes and the other domes, as many as N2 draws and where it draws them (Berón 2026-12-22: the likeness first, the
# dossier's 24 homes second; the same 64 beds in fewer, larger domes): id: (deck, plan angle from its tree, type).
MODULOS = {
        "V03": ("A01-N2", 295, "estandar"), "V04": ("A01-N2", 60, "amplia"),
    "inv-A01": ("A01-N2", 238, "invernadero-g"),
    "V05": ("A01-N3", 290, "especial"), "V06": ("A01-N3", 5, "amplia"), "V07": ("A01-N3", 150, "amplia"),
    "crianza": ("A01-N3", 90, "crianza"),
    "V08": ("A01-N4", 240, "especial"), "V09": ("A01-N4", 70, "amplia"), "V10": ("A01-N4", 130, "amplia"),
    "V11": ("A02-N1", 268, "amplia"), "V12": ("A02-N1", 318, "compacta"), "V13": ("A02-N1", 45, "amplia"),
    "inv-A02": ("A02-N1", 105, "invernadero"),
    "V14": ("A02-N2", 250, "especial"), "V15": ("A02-N2", 80, "amplia"), "V01": ("A02-N2", 140, "amplia"),
    "V16": ("A02-N3", 50, "amplia"), "V02": ("A02-N3", 112, "amplia"),
    "V17": ("A03-N1", 232, "estandar"), "V18": ("A03-N1", 310, "compacta"),
}
BALCON = 1.4  # the walk round each dome on its pod

# S08: the bridges (3–6 m wide; A01–A02 and A01–A03, at 19 m as S08 draws, and at 27 m as the original shows).
# N2: three walks from the west tree to the great one: the low one by the small tree, the middle one arching to the
# greenhouse's deck, the high one up to the top deck; (deck, deck, how much it rises in its middle).
PUENTES = [("A02-N1", "A03-N1", 0.4), ("A03-N1", "A01-N1", 0.3), ("A02-N2", "A01-N2", 3.0), ("A02-N3", "A01-N4", 2.0)]
ANCHO_PUENTE = 3.6
ARCO_PUENTE = 1.6

# S09: the photovoltaic leaves (6–12 m) on their stalks over the crowns: tree, plan angle, distance, height, length.
HOJAS = [("A01", 350, 19.0, 46.0, 25.0), ("A02", 345, 23.0, 40.5, 17.0)]  # N2: one over each of the two great crowns, on gold stalks
# S10: the water captor, a funnel Ø 6–10 m on A01's top; the waterfall from the glass cone under A01-N1's rim into the pool.
EMBUDO = None  # N2 draws no funnel over the crown
CASCADA = 340.0  # its plan angle from A01: N2's waterfall pours from the greenhouse deck's rim, to the right of the trunk
CASCADA_PISO = "A01-N2"
ESTANQUE = ((12.0, -4.6), 3.4, 2.8)  # N2: a small glowing basin right under the fall (no stream)



def pretil(m, pts, lamparas=3):
    """The sheets' organic railing (S03 «barandilla orgánica, h 1,2 m»): a thick honey-gold handrail on gold posts with a
    rail between, and a cyan lamp every few posts."""
    if len(pts) < 2:
        return
    with a_medida(m, ESCALA):
        _pretil_real(m, [p * ESCALA for p in pts])


def _pretil_real(m, pts):
    b = len(m.nivel)
    tubo(m, [p + Z * 1.15 for p in pts], 0.09, COLOR, 6, col=CANTO)
    tubo(m, [p + Z * 1.04 for p in pts], 0.035, LUZ, 4, col=(1.0, 0.78, 0.45))  # N2: the warm light under the handrail
    tubo(m, [p + Z * 0.55 for p in pts], 0.05, COLOR, 4, col=CANTO)
    nivelar(m, b, (0, 1))
    largo, i = 0.0, 0
    for p, q in zip(pts, pts[1:] + [None]):
        if largo >= 1.9 * i or q is None:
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
    return R - 0.2


def modulo(i):
    """A dome's pod: (deck, centre, plan angle from its tree, dome radius, height, pod radius, type)."""
    k, ang, tipo = MODULOS[i]
    rm, h, _ = TIPOS[tipo]
    a = RAD(ang)
    d = borde_de(k) + rm
    return k, centro_piso(k) + polar(d, a), a, rm, h, rm + BALCON, tipo


# ── The stairs: a winding stair round each trunk, deck to deck (ours; A01's from the ground) ────────────────────────

# (the deck it arrives at, tree, from z, to z, its start (plan degrees; None: 30° past where the one before arrived), slope,
# its radii if not the tree's). N2 draws no way up: A01's from the ground winds up hidden inside its cage of legs round the
# slim core, its foot towards the yard through the legs' gap; from A01-N1 on, round the trunk.
_ESCALERAS = [
    ("A01-N1", "A01", 0.0, 10.5, ("fin", 239.5), 0.3, (1.5, 4.1)),  # arrives (240°) in the legs' gap, as the next one leaves
    ("A01-N2", "A01", 10.5, 19.0, None, 0.3, (4.9, 7.5)),
    ("A01-N3", "A01", 19.0, 28.5, 232, 0.3, (4.6, 7.2)),  # tight round the trunk: a ring free to walk round it to the domes
    ("A01-N4", "A01", 28.5, 35.5, None, 0.3, (4.6, 7.2)),
    ("A02-N2", "A02", 15.0, 21.5, 60, 0.3, (3.4, 6.0)),
    ("A02-N3", "A02", 21.5, 30.0, None, 0.3, (3.4, 6.0)),
]


def _cadena():
    out, fin = [], 0.0
    for k, t, z0, z1, a, pend, *radios in _ESCALERAS:
        r0, r1 = radios[0] if radios else ARBOLES[t]["esc"]
        v = (z1 - z0) / (pend * TAU * (r0 + r1) / 2)
        a = fin + RAD(30) if a is None else RAD(a[1]) - TAU * v if isinstance(a, tuple) else RAD(a)  # ("fin", g): where it ends
        fin = a + TAU * v
        out.append((k, t, z0, z1, r0, r1, v, fin))
    return out


CARACOLES = _cadena()


def centro_caracol(k):
    t = next(c[1] for c in CARACOLES if c[0] == k)
    return Vector((*ARBOLES[t]["c"], 0))


CORTE_ARCO = RAD(40)


def corte_de(k):
    for kk, t, z0, z1, r0, r1, v, fin in CARACOLES:
        if kk == k:
            return (r0 - 0.2, r1 + 0.3, fin - CORTE_ARCO, fin)
    return None


def hueco_de(k):
    """The well round the trunk: wide enough for its winding stair, or (no stair through it) just round the bark."""
    t, z, R, uso = PISOS[k]
    r0s = [c[4] for c in CARACOLES if c[1] == t and z in (c[2], c[3])]
    if r0s:
        return min(r0s) - 0.2
    return tronco_r(t, z) + 1.0


def rumbos(k):
    """The plan angles at which a deck's bridges leave it, with their half-width (radians) at its rim."""
    out = []
    R = PISOS[k][2]
    for p, q, _ in PUENTES:
        if k in (p, q):
            a, b = centro_piso(k), centro_piso(q if k == p else p)
            out.append((math.atan2(b.y - a.y, b.x - a.x), (ANCHO_PUENTE / 2 + 0.4) / R))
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
    of whoever stands on the deck below."""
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
    # N2: the trunk stands on its roots like a banyan, on legs arching out from a third of the way up (white between
    # them), and is a bundle of stems twisting round each other up to the fork.
    zp = A["pierna"]
    zs, rr = zip(*[(z, k) for z, k in zip([-1.0, zp + 1.0, zp + 4.0, 15, 21, 27], [0.45, 0.5, 0.8, 0.78, 0.76, 0.74]) if z < z0 - 3] + [(z0 - 2, 0.72), (z0 + 2, 0.66)])  # a slim core down to the ground between the legs
    rama(m, [eje(t, z) for z in zs], [rb * k for k in rr], 22, lobulos=7, hondo=0.14)
    n = {"A01": 8, "A02": 7, "A03": 6}[t]
    for i in range(n):
        s_ = 1 if i % 2 == 0 else -1
        pts, gs = [], []
        for z in [zp + 0.5] + [float(z) for z in range(round(zp) + 2, round(z0) + 3, 2)]:
            k_ = rr[min(range(len(zs)), key=lambda j: abs(zs[j] - z))]
            a = TAU * (i // 2 + 0.5 * (i % 2)) / ((n + 1) // 2) + s_ * 0.035 * z
            pts.append(eje(t, z) + polar(rb * k_ * 0.74, a))
            gs.append(rb * k_ * 0.27)
        rama(m, pts, gs, 9, nivel=(0, 1))
    # The legs, out to the visible root radius (A01 keeps a low gap where one walks in from the yard to its stair).
    libre = (RAD(225), RAD(275)) if t == "A01" else None
    estanque = RAD(CASCADA) if t == "A01" else None  # and none through the waterfall's pool
    lejos = lambda a, b, w: abs((a - b + math.pi) % TAU - math.pi) > w
    n = {"A01": 13, "A02": 12, "A03": 10}[t]  # N2: a dense bell of roots
    for i in range(n):
        a = TAU * (i + 0.5) / n
        if libre and libre[0] < a < libre[1] or estanque is not None and not lejos(a, estanque, RAD(20)):
            continue
        a += m.rng.uniform(-0.1, 0.1)
        L = A["raiz"] * m.rng.uniform(0.95, 1.25)
        g = rb * (m.rng.uniform(0.3, 0.38) if t == "A01" else m.rng.uniform(0.36, 0.44))
        tw = m.rng.uniform(-0.25, 0.25)  # each leg arches out and twists a little
        if estanque is not None and not lejos(a + tw * 1.3, estanque, RAD(40)):
            tw = -tw
        pts = [eje(t, zp + 3.5) + polar(rb * 0.45, a), eje(t, zp) + polar(rb * 0.9, a + tw * 0.3), c0 + polar(rb + (L - rb) * 0.22, a + tw, zp * 0.4), c0 + polar(L * 0.8, a + tw * 1.2, 0.9), c0 + polar(L * 1.02, a + tw * 1.3, -0.6)]
        rama(m, pts, [g * k for k in ((0.72, 0.76) if t == "A01" else (1.0, 0.95))] + [g * 0.82, g * 0.62, g * 0.32], 10)  # slimmer up top in A01: its stair winds inside
        for s in (-1, 1):  # its feet spreading over the ground
            q = pts[3]
            rama(m, [q, q + polar(L * 0.22, a + s * 0.7, -0.6), q + polar(L * 0.38, a + s * 0.9, -0.9)], [g * 0.4, g * 0.25, g * 0.1], 6, nivel=(0, 1))
        rama(m, [pts[1], pts[1].lerp(pts[2], 0.5) + polar(rb * 0.6, a + 0.6, 0.5), c0 + polar(L * 0.6, a + 0.4, -0.5)], [g * 0.35, g * 0.28, g * 0.15], 7, nivel=(0, 1))  # an aerial root between
    if libre:  # there, low roots one steps over
        for a in (RAD(236), RAD(250), RAD(264)):
            g = rb * 0.1
            rama(m, [c0 + polar(rb * 0.9, a, 0.0), c0 + polar(rb * 1.6, a + 0.05, -0.1), c0 + polar(A["raiz"] * 1.1, a + 0.12, -0.4)], [g, g * 0.8, g * 0.3], 7)
    # N2's crowns: flat dark umbrellas, each a few lobes (COPAS) of rounded clumps with sky between them, the limbs
    # showing dark under them; two or three limbs from the fork (or lower, for a low lobe) to each lobe, forking under it.
    lob = []
    for dx, dy, R_, top, grueso in COPAS[t]:
        cl = Vector((A["c"][0] + dx, A["c"][1] + dy, 0))
        zb = top - grueso
        za = min(z0, zb - 3.0)
        for zd in sorted(v[1] for v in PISOS.values() if v[0] == t):
            if zd - 2.0 < za < zd + 3.8:  # never across a deck at head height
                za = zd + 3.8
        g = rb * (0.3 if R_ > 12 else 0.22)
        for i in range(max(2, round(R_ / 5))):
            a = TAU * (i + 0.3) / max(2, round(R_ / 5)) + m.rng.uniform(-0.3, 0.3)
            p = eje(t, za + m.rng.uniform(0, 1))
            q1 = cl + polar(R_ * 0.3, a, zb + grueso * 0.15)
            q2 = cl + polar(R_ * 0.62, a + 0.1, zb + grueso * 0.35)
            rama(m, [p + polar(tronco_r(t, za) * 0.5, a), p.lerp(q1, 0.4) + Z * 1.5, q1, q2], [g * 1.2, g, g * 0.65, g * 0.4], 10)
            for s_ in (-1, 1):
                q3 = cl + polar(R_ * 0.85, a + s_ * 0.45, zb + grueso * 0.3)
                rama(m, [q1, q1.lerp(q3, 0.5) + Z * 1.2, q3], [g * 0.45, g * 0.3, g * 0.18], 7, nivel=(0, 1))
                lob.append(q3)
        if os.environ.get("SIN_COPA"):  # the plan views: the decks under the crowns
            continue
        ce = max(1.8, min(3.2, R_ * 0.13))  # N2: many small flat pads, tier on tier
        N = round(0.9 * (R_ / ce) ** 2)
        for j in range(N):
            f = math.sqrt((j + 0.5) / N)
            q = cl + polar(R_ * f + m.rng.uniform(-0.4, 0.4) * ce, j * 2.39996 + m.rng.uniform(-0.25, 0.25), top - ce * 0.5 - grueso * 0.75 * f ** 2.2 + m.rng.uniform(-0.35, 0.35) * ce)
            k_ = m.rng.uniform(0.8, 1.2)
            copa(m, q, (ce * k_, ce * k_, ce * 0.36 * k_), round(15 * ce), 2.2, ACACIA, 0.1)
    e = 3.0
    for q in lob[::2]:
        for j in range(1):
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
            anillo(m, [(r0, z - 0.1), (r1, z - 0.1), (r1, z - 0.35), (r0, z - 0.35)], 36, MADERA, (0.5, 0.36, 0.24), a0, a1, nivel=(0, 1, 2))  # N2: dark boards underneath
        nr = max(40, round(R * 3))
        anillo(m, [(R - 0.3, z + 0.08), (R + 0.15, z - 0.05), (R + 0.2, z - 0.6)], nr, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(R + 0.2, z - 0.6), (R - 0.4, z - GRUESO), (R - 2.2, z - GRUESO), (R - 2.4, z - 0.35)], nr, COLOR, (0.38, 0.27, 0.18), nivel=(0, 1, 2))  # N2: dark from below
        anillo(m, [(R + 0.2, z - 0.3), (R + 0.3, z - 0.38), (R + 0.2, z - 0.46)], nr, LUZ, (1.0, 0.75, 0.42), nivel=(0, 1))  # N2: a warm line of light round every rim
        # N2 from below: the deck rests on a fan of living limbs from the trunk, forking out to the rim, each lit along
        # its underside.
        nf = max(6, round(R * 0.7))
        for i in range(nf):
            a = TAU * (i + 0.5) / nf
            p0, p1 = polar(ri + 0.2, a, z - 2.6), polar(ri + (R - ri) * 0.42, a, z - GRUESO - 0.25)
            _rama(m, [p0, p0.lerp(p1, 0.5) - Z * 0.25, p1], [0.55, 0.45, 0.34], 7, FICUS, m.var(CORTEZA_CLARA, 0.05), nivel=(0, 1))
            viga(m, p0 - Z * 0.5, p1 - Z * 0.36, 0.16, 0.06, mat=LUZ, col=(1.0, 0.75, 0.42), testa=False)
            for s_ in (-1, 1):
                q = polar(R - 0.7, a + s_ * math.pi / nf * 0.55, z - 0.45)
                _rama(m, [p1, p1.lerp(q, 0.5) - Z * 0.12, q], [0.34, 0.24, 0.12], 6, FICUS, m.var(CORTEZA_CLARA, 0.05), nivel=(0, 1))
                viga(m, p1 - Z * 0.36, q - Z * 0.14, 0.12, 0.05, mat=LUZ, col=(1.0, 0.75, 0.42), testa=False)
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
    vergel(m, c.to_2d().to_3d(), R + 0.2, z, [h for h, w in huecos], 0.35, ANCHO_PUENTE)  # N2: vines in clusters, not a curtain
    for i in range(round(R * 0.35)):
        a = TAU * (i + m.rng.random()) / round(R * 0.35)
        if abierto(a, huecos):
            colgante(m, c + polar(R + 0.4, a, -1.0), m.rng.uniform(2, 8), 0.9, polar(1, a))
            if True:  # the original's purple wisteria (by every vine)
                q = c + polar(R + 0.3, a + 0.1, -0.8)
                for j in range(16 if i % 2 else 0):  # N2: big purple clusters, every other vine
                    ramo(m, q - Z * (j * 0.4) + polar(m.rng.uniform(-0.3, 0.3), a + 1.5), polar(1, a, -0.3), 1.15 - 0.05 * j, mat=GLICINA)


def escalera(m, k):
    """The winding stair that arrives at deck k: treads between its radii, honey-gold strings, railings both sides and its
    brackets to the trunk."""
    kk, t, z0, z1, r0, r1, v, fin = next(c for c in CARACOLES if c[0] == k)
    c = centro_caracol(k)
    a0 = fin - TAU * v
    H = z1 - z0
    n = round(H * ESCALA / 0.17)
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


def ficcion(m, c, rm, h, z, puerta, mat=None, hb=3.05):
    """The painted room inside a dome: a shell a little inside the glass, its picture's foot on the floor and its top
    (hb metres over it) round the dome's springing, the ceiling above in the picture's top colour; the room's door (the
    picture's middle) at the dome's door."""
    mat = FICCION if mat is None else mat
    n, T = 36, [0.0, 0.25, 0.5, 0.7, 0.85, 0.95]
    k = 0.94
    alto = lambda t: h * k * math.sin(t * math.pi / 2)
    ancho = lambda t: rm * k * max(0.0, math.cos(t * math.pi / 2)) ** 0.45
    v = lambda t: min(1.0, alto(t) / hb)
    T = [t for t in T if alto(t) < hb * 0.98] + [next(t / 100 for t in range(100) if alto(t / 100) >= hb * 0.98) if h * k > hb else 0.95]  # its walls only: the glass over them shows the night
    for j in range(n):
        b0, b1 = puerta + TAU * j / n, puerta + TAU * (j + 1) / n
        u0, u1 = 0.5 - j / n, 0.5 - (j + 1) / n  # turning right from the room's middle is turning clockwise
        u0, u1 = (u0 % 1.0, u1 % 1.0) if u0 > 0 else (u0 + 1, u1 + 1)
        for t0, t1 in zip(T, T[1:]):
            vs = [c.to_2d().to_3d() + polar(ancho(t), b, z + alto(t)) for b, t in ((b0, t0), (b0, t1), (b1, t1), (b1, t0))]
            m.add(vs, [(0, 1, 2, 3)], mat, (1, 1, 1), [[(u0, v(t0)), (u0, v(t1)), (u1, v(t1)), (u1, v(t0))]], fija=True)


def interior(m, i, camas):
    """From outside one sees only a fiction of the home (Berón 2026-12-22; its real room is its own scene, entered by the
    door): the home's room painted round the inside of the glass, and its beds, where its people sleep."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    z = c.z + PISO_M
    fondo = a
    for j, (w, spots) in enumerate(TIPOS[tipo][2]):
        b = fondo + (RAD(45 + 50 * j) if rm > 4 else 0)  # S04: the double bed to the left of the window, any other beside it
        q = c + polar(rm - 2.5 / ESCALA, b)
        with a_medida(m, ESCALA, (q.x, q.y, z)):
            cama(m, Vector((q.x, q.y, z)), b, w, CANTO, (0.9, 0.84, 0.7), base=(1.0, 0.76, 0.48))  # S04: white bedding, a beige throw, a light wood frame
        lado = polar(1, b + math.pi / 2)
        for s in range(spots):
            off = (s - (spots - 1) / 2) * 0.62 / ESCALA
            sp = q + polar(0.15 / ESCALA, b) + lado * off  # the feet at the bed's foot, the head to its headboard
            camas.append((i, sp.x, sp.y, z + 0.62 / ESCALA, b))
    ficcion(m, c, rm, h, z, a + math.pi)


def pod(m, i, camas):
    """S04: a dome on its round pod at the deck's rim: boards, the structural ring and gold line, the railing round it
    (open towards the deck), the green and vines; the dome of honey-gold ribs and glass with its door to the tree, the
    variable-opacity membranes (cream canvas) on the private side, the ventilation crown on top; and its inside."""
    kk, c, a, rm, h, rp, tipo = modulo(i)
    t, z, R, uso = PISOS[kk]
    ct = centro_piso(kk)
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        tablas_radiales(m, 0.0, rp - 0.2, z + PISO_M, max(16, round(TAU * rp / 0.5)), 0.05)
        anillo(m, [(0.0, z - 0.1), (rp - 0.2, z - 0.1), (rp - 0.2, z - 0.3), (0.0, z - 0.3)], 32, MADERA, (0.42, 0.3, 0.2), nivel=(0, 1, 2))
        anillo(m, [(rp - 0.3, z + 0.08), (rp + 0.15, z - 0.05), (rp + 0.2, z - 0.55)], max(32, round(rp * 4)), COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(rp + 0.2, z - 0.55), (rp - 0.3, z - GRUESO + 0.1), (rp - 1.6, z - GRUESO + 0.1), (rp - 1.8, z - 0.3)], max(32, round(rp * 4)), COLOR, (0.38, 0.27, 0.18), nivel=(0, 1, 2))
        anillo(m, [(rp + 0.2, z - 0.25), (rp + 0.3, z - 0.32), (rp + 0.2, z - 0.4)], max(32, round(rp * 4)), LUZ, (1.0, 0.75, 0.42), nivel=(0, 1))
        for j in range(8):  # N2 from below: pale limbs fanning out under the floor, lit along their edge
            b = TAU * j / 8
            p0, q = polar(0.4, b, z - 0.5), polar(rp - 1.0, b, z - GRUESO + 0.15)
            _rama(m, [p0, p0.lerp(q, 0.5) - Z * 0.15, q], [0.38, 0.3, 0.18], 6, FICUS, m.var(CORTEZA_CLARA, 0.05), nivel=(0, 1))
            viga(m, p0 - Z * 0.4, q - Z * 0.2, 0.12, 0.05, mat=LUZ, col=(1.0, 0.75, 0.42), testa=False)
        de = 0.0 if tipo.startswith("inv") or tipo == "crianza" else 1.0
        cupula(m, rm, z + PISO_M, h, n=max(12, round(TAU * rm / 2.2)), aros=4 if rm < 7 else 5, puertas=(a + math.pi,), tela=None, marco=CANTO, plena=0.45, aguja=False)
        # S04's honey-gold structural ribs, thick, meeting at the crown ring.
        nr = 8 if rm < 7 else 10
        for j in range(nr):
            b = a + math.pi + TAU * (j + 0.5) / nr
            tubo(m, [polar((rm + 0.22) * max(0.0, math.cos(u * math.pi / 2)) ** 0.7 + rm * 0.16 * (u > 0.97), b, z + 0.1 + (h + 0.15) * math.sin(min(u, 0.97) * math.pi / 2)) for u in (0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 0.97)], 0.1, COLOR, 6, col=(0.98, 0.8, 0.5))  # N2: thin pale-gold frames
        nc = max(12, round(TAU * rm / 2.2))  # its kerb, open at the door (the bay the dome leaves for it)
        ib = int((a + math.pi) % TAU / (TAU / nc))
        g0, g1 = (ib + 1) * TAU / nc, (ib + nc) * TAU / nc
        anillo(m, [(rm - 0.15, z), (rm + 0.35, z), (rm + 0.35, z + 0.45), (rm - 0.15, z + 0.45)], 40, COLOR, CANTO, g0, g1, nivel=(0, 1, 2))
        anillo(m, [(rm + 0.35, z + 0.2), (rm + 0.42, z + 0.24), (rm + 0.35, z + 0.28)], 40, METAL, ORO, g0, g1, nivel=(0, 1))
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
    vergel(m, c.to_2d().to_3d(), rp + 0.2, z, [a + math.pi], 0.3, 2 * rp)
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
    c, z, rm, h = c * ESCALA, (c.z + PISO_M) * ESCALA, rm * ESCALA, h * ESCALA  # as it stands: its furniture is as large as it is
    ad = a + math.pi
    with a_medida(m, ESCALA):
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
    c, z, rm, h = c * ESCALA, (c.z + PISO_M) * ESCALA, rm * ESCALA, h * ESCALA  # as it stands: its furniture is as large as it is
    ad = a + math.pi
    with a_medida(m, ESCALA):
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


def mobiliario(m, k, asientos):
    """The open rings of the other decks (S12): workbenches, sofas, the library's shelves, the pantry, the clinic, the
    lookouts."""
    t, z, R, uso = PISOS[k]
    c = centro_piso(k).to_2d().to_3d()
    r0 = max([c[5] for c in CARACOLES if c[1] == t and z in (c[2], c[3])] or [ARBOLES[t]["esc"][1]]) * ESCALA + 1.2
    libres = [(h_, w_ + 0.2) for h_, w_ in rumbos(k) + pods_de(k)]
    for kk, tt, za, zb, ra, rb_, v, fin in CARACOLES:  # nothing where a stair leaves or arrives (the way round it)
        if tt == t and za == z:
            arco = TAU * v * min(1.0, 2.2 / (zb - za))
            libres.append((fin - TAU * v + arco / 2, arco / 2 + 0.15))
        if tt == t and zb == z:
            libres.append((fin - CORTE_ARCO / 2, CORTE_ARCO / 2 + 0.35))
    corte = corte_de(k)
    ns = 13 if uso == "comedor" else 10  # the dining deck: tables closer together, a seat for everyone who lives here
    sitios = [b for b in (TAU * (i + 0.5) / ns for i in range(ns)) if abierto(b, libres)]
    c, R, z1 = c * ESCALA, R * ESCALA, (z + PISO_M) * ESCALA  # as it stands: its furniture is as large as it is
    rr = (r0 + R - 1.3) / 2
    with a_medida(m, ESCALA):
        for j, b in enumerate(sitios):
            p = c + polar(rr, b, z1)
            if uso == "comedor":  # the open deck's round tables (the dining hall itself is its own scene inside)
                mesa_redonda(m, p, 0.85, 0, 0.75, encima=vajilla)
                for s in range(4):
                    u = b + math.pi / 4 + s * TAU / 4
                    sp = p + polar(1.25, u)
                    silla(m, sp, u + math.pi, tela=(0.95, 0.72, 0.28))
                    asientos.append((k, sp.x / ESCALA, sp.y / ESCALA, z1 / ESCALA, u + math.pi))
            elif uso == "talleres":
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
                    asientos.append((k, sp.x / ESCALA, sp.y / ESCALA, z1 / ESCALA, b + (math.pi if s < 0 else 0)))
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


def puente(m, p, q, arco=ARCO_PUENTE):
    """S08: a curved bridge 4 m wide: boards on two honey-gold girders, the living ribs under it, organic railings with
    their round knobs, vines hanging from both sides and green along it."""
    d = q - p
    L = d.to_2d().length
    u = d.normalized()
    lado = Vector((-u.y, u.x, 0)).normalized()
    w = ANCHO_PUENTE
    zt = lambda f: p.z + (q.z - p.z) * f + 4 * arco * f * (1 - f)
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
    for i in range(round(L * 0.35)):  # N2: a few long clusters, not a curtain
        f = m.rng.random()
        s = 1 if m.rng.random() < 0.5 else -1
        colgante(m, P(f) + lado * (s * (w / 2 + 0.3)) - Z * 0.5, m.rng.uniform(3, 9), 0.8, lado * s)
        if i % 4 == 1:  # N2's purple wisteria among them
            for j in range(10):
                ramo(m, P(f) + lado * (s * (w / 2 + 0.4)) - Z * (0.6 + 0.35 * j), lado * s + Z * -0.3, 0.8 - 0.05 * j, mat=GLICINA)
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
        q = base + fwd * (x * L / 2) + side * (y * ancho) + Z * (0.04 * L * (1 - y * y) * (1 - 0.5 * x * x) - 0.04 * L * x * x)
        return q + Z * (0.55 * (q.y - base.y))  # N2: nearly flat, tilted well up to the north, its face to the south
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
            m.add([P(x0, y0) - Z * 0.1, P(x1, y0) - Z * 0.1, P(x1, y1) - Z * 0.1, P(x0, y1) - Z * 0.1], [(3, 2, 1, 0)], COLOR, m.var((0.12, 0.2, 0.5), 0.1), fija=True)  # N2: blue from below too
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
    c = Vector((*A["c"], 0))
    if EMBUDO:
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
    z1 = PISOS[CASCADA_PISO][1]
    tubo(m, [eje("A01", z) + polar(tronco_r("A01", z) * 1.04, a + 0.25) for z in range(round(A["horca"]), round(z1) - 1, -2)], 0.22, CIAN, 6, col=(0.7, 1, 1))
    # The cone under the deck's rim and the falling water.
    R1 = PISOS[CASCADA_PISO][2]
    pc = c + polar(R1 + 1.8, a)  # N2: the tulip hangs just out from the rim
    for s_ in (-1, 1):
        viga(m, c + polar(R1 - 0.5, a + s_ * 0.12, z1 - 0.5), pc + polar(4.4, a + math.pi / 2 * s_, -0.9), 0.25, 0.4, mat=COLOR, col=CANTO, testa=False)
    perfil = [(4.6, z1 - 0.8), (3.2, z1 - 2.0), (1.6, z1 - 3.4), (1.0, z1 - 4.5)]  # N2's glass tulip, glowing blue
    bb = len(m.nivel)
    for i in range(14):
        for (r0, h0), (r1, h1) in zip(perfil, perfil[1:]):
            tt, uu = TAU * i / 14, TAU * (i + 1) / 14
            m.add([pc + polar(r0, tt, h0), pc + polar(r0, uu, h0), pc + polar(r1, uu, h1), pc + polar(r1, tt, h1)], [(0, 1, 2, 3)], VIDRIO, (0.75, 0.95, 1.0), fija=True)
    nivelar(m, bb, (0, 1, 2))
    for i in range(14):
        for (r0, h0), (r1, h1) in zip(perfil, perfil[1:]):
            tt, uu = TAU * i / 14, TAU * (i + 1) / 14
            m.add([pc + polar(r0 * 0.9, tt, h0 + 0.1), pc + polar(r0 * 0.9, uu, h0 + 0.1), pc + polar(r1 * 0.9, uu, h1 + 0.1), pc + polar(r1 * 0.9, tt, h1 + 0.1)], [(0, 1, 2, 3)], CIAN, (0.5, 0.85, 1.0), fija=True)
    for i in range(9):
        tubo(m, [pc + polar(r, TAU * i / 9, hz) for r, hz in perfil], 0.11, METAL, 4, col=ORO)
    (ex, ey), ea, eb = ESTANQUE
    zt = z1 - 4.5
    for x0, w_, dy in ((0.0, 1.8, 0.0), (-0.6, 1.0, -0.2), (0.7, 0.9, 0.2)):  # N2: a glowing fall, widening as it falls
        nn = 26
        vs = [pc + Vector(((x0 + s_ * w_ / 2) * (1 + 0.9 * i_ / nn) + 0.08 * math.sin(i_ * 0.9 + x0), dy + 0.06 * math.sin(i_ * 1.3), 0)) + Z * (zt - (zt - 0.3) * i_ / nn) for i_ in range(nn + 1) for s_ in (-1, 1)]
        fs = [(2 * i_, 2 * i_ + 1, 2 * i_ + 3, 2 * i_ + 2) for i_ in range(nn)]
        m.add(vs, fs, CIAN, (0.45, 0.8, 1.0), [[(0, i_ * 2), (1, i_ * 2), (1, i_ * 2 + 2), (0, i_ * 2 + 2)] for i_ in range(nn)], fija=True, nivel=(0, 1, 2))  # N2: it glows blue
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
        mobiliario(m, k, ASIENTOS)
        for i in MODULOS:
            if MODULOS[i][0] == k:
                pod(m, i, CAMAS)
    return g


def g_puentes(m):
    for p, q, arco in PUENTES:
        puente(m, *extremos(p, q), arco)


GRUPOS = {
    "arbolA01": (g_arbol("A01"), (0, 0, 26)),
    "arbolA02": (g_arbol("A02"), (*ARBOLES["A02"]["c"][:2], 21)),
    "arbolA03": (g_arbol("A03"), (*ARBOLES["A03"]["c"][:2], 10)),
    **{k: (g_piso(k), tuple(centro_piso(k))) for k in PISOS},
    "puentes": (g_puentes, (-35, -0.5, 20)),  # (the walkways run from A02 to A01 along y ≈ 0)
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
    """In the building's own metres, as P and the bed or chair."""
    _, cx, cy, R, zz, ri, cor = next(p for p in pisos_plano() if p[0] == piso)
    return acceso_en(P, cx * ESCALA, cy * ESCALA, R * ESCALA, x, y, z)


def escribir_plano(ruta, mallas):
    """As it stands (the meshes, already grown: agrandar)."""
    P = puntos_de(mallas, 70 * ESCALA)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    met = lambda *v: num(*(x * ESCALA for x in v))
    L = ["// Generado por tools/blender/residencias_comunitarias.py al exportar el modelo: no se edita a mano. Metros del plano del",
         "// modelo (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "/** Cuántas veces más grande que en su script (las medidas de sus láminas): todo menos muebles, barandillas y escalones. */",
         f"export const ESCALA_RESIDENCIAS = {ESCALA:g};", "", "export const PLANO_RESIDENCIAS = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, x, y, R, z, ri, corte in pisos_plano():
        cs = f", corte: [{met(*corte[:2])}, {num(corte[2] % TAU, corte[2] % TAU + CORTE_ARCO)}]" if corte else ""
        L.append(f'    {{ id: "{k}", bx: {met(x)}, by: {met(y)}, r: {met(R)}, z: {met(z + PISO_M)}, hueco: {met(ri)}{cs}, ocupado: "{ocupado(P, x * ESCALA, y * ESCALA, R * ESCALA, z * ESCALA, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for p, q, arco in PUENTES:
        a, b = extremos(p, q)
        L.append(f"    {{ p: [{met(a.x, a.y, a.z)}], q: [{met(b.x, b.y, b.z)}], ancho: {met(ANCHO_PUENTE)}, cae: {met(-arco)} }},")
    L += ["  ],", "  caracoles: ["]
    for k, t, z0, z1, r0, r1, v, fin in CARACOLES:  # (out to the rim of the cut it comes up through: corte_de)
        x, y = centro_caracol(k).to_2d()
        L.append(f'    {{ id: "{k}", bx: {met(x)}, by: {met(y)}, r0: {met(r0)}, r1: {met(r1 + 0.3 - 0.19 / ESCALA)}, z0: {met(z0 + (PISO_M if z0 else 0))}, z1: {met(z1 + PISO_M)}, vueltas: {num(v)}, fin: {num(fin % TAU)} }},')
    RS, cs = 80 * ESCALA, 0.5  # (0.65: the lowest roots, where one goes in between them to the stair, are stepped over)
    L += ["  ],", f'  suelo: {{ r: {num(RS)}, celda: {num(cs)}, ocupado: "{ocupado(P, 0, 0, RS, 0, cs, rodilla=0.65)}" }},', "  troncos: ["]
    for t, A in ARBOLES.items():
        L.append(f"    [{met(*A['c'], A['raiz'])}], // {t}")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_RESIDENCIAS = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {met(c[0])}, by: {met(c[1])}, z: {met(c[2])} }},')
    L += ["] as const;", "", "/** Cada sitio para dormir (dos por cama de matrimonio): su módulo, el punto y la altura del colchón, hacia dónde queda la", " * cabecera, y el sitio libre desde el que se sube. */", "export const CAMAS_RESIDENCIAS = ["]
    for piso, x, y, z, a in ((p, x * ESCALA, y * ESCALA, z * ESCALA, a) for p, x, y, z, a in CAMAS):
        ax, ay = acceso(P, piso, x, y, z - 0.62)
        L.append(f'  {{ piso: "{piso}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, cabecera: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", "", "/** Cada silla de las mesas: su piso, dónde, hacia dónde mira y el sitio libre desde el que se sienta. */", "export const ASIENTOS_RESIDENCIAS = ["]
    for piso, x, y, z, a in ((p, x * ESCALA, y * ESCALA, z * ESCALA, a) for p, x, y, z, a in ASIENTOS):
        ax, ay = acceso(P, piso, x, y, z)
        L.append(f'  {{ piso: "{piso}", bx: {num(x)}, by: {num(y)}, z: {num(z)}, mira: {num(a % TAU)}, ax: {num(ax)}, ay: {num(ay)} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta), "camas", len(CAMAS), "asientos", len(ASIENTOS))


# ── The sheets' views ────────────────────────────────────────────────────────────────────────────────────────────────

VISTAS = {
    # sheet, looking towards (from the target to the eye), its crop (the sheet's own px), metres across and up, centre;
    # or "persp", crop, size, target, eye, lens. N2 (Berón 2026-12-22): the whole complex by night over white, seven views:
    # front and back elevations at 6 px/m, the two side views (oblique, from the north-east and the south-west), the plan,
    # the view from below (drawn unmirrored: «espejo») and the three-quarter view.
    "frente": ("N2", (0, -1, 0), (56, 11, 794, 320), (123.0, 51.5), (-26.8, 0, 25.1)),
    "espalda": ("N2", (0, 1, 0), (884, 11, 1619, 320), (122.5, 51.5), (-28.0, 0, 25.1)),
    # the side views and the 3/4 are perspectives: eye, target and lens fitted (least squares) to where the sheet draws
    # each trunk's foot, each crown's top, the waterfall and the leaves (NE's eye held 16 m up and over 100 m off: the
# sheet shows the decks side on and the whole crown).
    "lado-noreste": ("N2", "persp", (187, 338, 678, 609), (49.1, 27.1), (-15.7, 12.9, 27.2), (35.4, 110.0, 16.0), 42.4),
    "lado-suroeste": ("N2", "persp", (950, 338, 1454, 609), (50.4, 27.1), (-25.8, 4.4, 28.2), (-761.8, -1500.0, 338.5), 561.0),
    "planta": ("N2", (0, 0, 1), (10, 624, 536, 909), (114.6, 62.1), (-31.8, -4.5, 0)),
    "abajo": ("N2", (0, 0, -1), (565, 624, 1060, 909), (114.8, 66.1), (-34.0, -6.4, 0)),
    "tres-cuartos": ("N2", "persp", (1090, 624, 1652, 909), (56.2, 28.5), (-30.3, 7.6, 22.7), (576.3, -1148.0, 203.4), 415.4),
}
NOCHE = True  # the N2 views: the warm lights on, over white


def cielo_y_suelo():
    """N2's look: by night over white (the render's background left clear, laid over white by `par`), a dim blue sky
    light and a low warm key from the front, every lamp, rail light and room aglow; no ground drawn."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.56, 0.72, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("CIELO_E", "0.55"))
    for o in [o for o in s.objects if o.type == "LIGHT"]:
        if o.name == "sol":
            o.rotation_euler = Vector((-0.45, 0.7, -0.55)).to_track_quat("-Z", "Y").to_euler()
            o.data.energy, o.data.color = float(os.environ.get("SOL_E", "2.2")), (1.0, 0.82, 0.6)
        else:
            o.data.energy = 0.6
    for i in MODULOS:  # every room aglow (the renders only: the game lights its own way)
        kk, c, a, rm, h, rp, tipo = modulo(i)
        o = bpy.data.objects.new("luz-" + i, bpy.data.lights.new("luz-" + i, "POINT"))
        o.data.energy, o.data.color, o.data.shadow_soft_size = float(os.environ.get("CASA_W", "0")) * (rm / 4.5) ** 2, (1.0, 0.72, 0.42), rm * 0.4
        o.location = c + Z * (h * 0.45)
        s.collection.objects.link(o)


def par(salida, lamina, caja, ren, alto=760, espejo=False):
    """One view, one image: the sheet's crop and the render at the same size and framing, side by side (above and
    below when the view is wide)."""
    hoja = leer(lamina)
    r = leer(ren)
    r = r[..., :3] * r[..., 3:4] + (1 - r[..., 3:4])  # over white
    if espejo:
        r = r[:, ::-1]
    h, w = r.shape[:2]
    w = round(w * alto / h)
    k = 1 if os.path.basename(lamina).startswith("N") else hoja.shape[1] / 1536  # the S crops are in the 1536-px sheets' pixels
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
        agrandar(mallas.values(), ESCALA)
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
            par(os.path.join(salida, v + "-comparacion.jpg"), os.path.join(DIR, hoja + ("-exterior-noche" if hoja == "N2" else "") + ".jpg"), caja_px, ruta, espejo=hacia == (0, 0, -1))
