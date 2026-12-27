# The savanna's fifth tree-building, «SAB-005 — Centro de Convivencia», after Berón's dossier V1.1 (2026-12-21,
# docs/design/referencias/convivencia/). Its figure 1 (original.jpg) rules; the six day views (vistas.jpg), S10 (the water
# tree), S11 (assembly) and the night sheets S12–S16 give the pieces. Measures are only orientative (Berón): what counts is
# that the render, in the same view, looks like the picture.
#
# Three colossal living trees apart (west, centre at the back, east), the water commander's tree BIO-001 rising out of its
# lake through aligned rings in the decks, the covered amphitheatre as the protagonist, decks at several heights joined
# by walkways and bridges, small glass domes, lanterns, purple banners, vines and flowers everywhere.
#
# Berón 2026-12-21: «son mundos aparte»: this script is the EXTERIOR scene only; its rooms are painted on their glass
# from outside (a warm fake interior). The real rooms are another scene (tools/blender/convivencia_salas.py).
#
#   python3 tools/blender/centro_convivencia.py -- exportar public/modelos/convivencia.glb.gz src/modules/lengai/data/convivencia-plano.ts
#   ... -- vistas <out dir> [frontal,posterior,...] [groups]
#
# Plan: metres, x east, y north, its front to the south (-y); 0 is the middle of the front view. 1 unit = 1 m.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *
from mobiliario_escuela import BRONCE, MARFIL, ORO, TURQUESA, banco as _b, mesa_redonda, silla
from centro_intelectual import anillo, nervio, nivelar

BLANDO.update({PENDON, CIAN, AGUA})
TILE.setdefault(AGUA, 4.0)
TILE.setdefault(CIAN, 1.0)
TILE.setdefault(METAL, 1.0)
TILE.setdefault(COLOR, 1.0)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "convivencia")
RAD = math.radians
_rama = rama

# The picture's palette.
CANTO = (0.86, 0.6, 0.3)       # the honey-gold living wood of rims, arches and supports
DORADO = (1.0, 0.78, 0.36)     # the glowing gold lines on every edge
CORTEZA_T = (0.95, 0.98, 0.68)  # the colossal trees' warm brown bark (round 9: less red)
COPA_T = (0.9, 1.08, 0.5)      # their bright yellow-green crowns
MALVA = (0.72, 0.55, 1.0)      # the translucent violet membranes
VIOLETA = (0.5, 0.18, 0.62)    # banners
SUELO_T = (0.96, 0.98, 0.84)
PILAR = (0.92, 0.6, 0.26)  # the arcades' golden wood    # the decks' rosy boards


# How much larger than it is drawn here the building stands, all but its furniture, railings and steps: so much that every
# piece of its rooms fits on its deck with two metres to pass (salas_en_sitio.py; docs/design/reglas.md §2.15).
ESCALA = 2.0

# ── The measures, read off the front view and the plan (vistas.jpg; 0.15 m per pixel) ────────────────────────────────

# Trees: foot, trunk radius at its foot, top of the crown, crown radius, where the limbs reach (zc), root reach, where
# the limbs leave (horca) and the crown's underside as the front view draws it (zcopa: a thin high umbrella).
ARBOLES = {
    "oeste": dict(c=(-34.0, 11.0), rb=4.0, H=35.0, Rc=14.0, zc=21.5, raiz=13.0, horca=12.0, zcopa=23.5),
    "centro": dict(c=(-3.5, 20.0), rb=4.6, H=43.5, Rc=17.5, zc=26.0, raiz=14.0, horca=17.0, zcopa=31.5),
    "este": dict(c=(31.0, 10.0), rb=4.0, H=37.5, Rc=17.5, zc=23.0, raiz=13.0, horca=13.0, zcopa=25.5),
}
N1, N2, N3, N4, N5 = 10.5, 16.5, 21.5, 26.0, 30.5

# The water commander's tree (BIO-001, S10): its axis, the lake round its foot (lobed, Ø ~20), where its branches start.
AGUA_C = (-20.0, 0.0)
LAGO = ((-19.0, -3.5), 11.0)
RAMAS_DESDE = 21.0
COPA_AGUA = (14.0, 43.0)  # its crown's radius and top

# The decks: each a round lobe (z, centre, radius); lobes at the same height join into one floor. Holes: the trunks that
# go through and the water tree's aligned rings.
LOBULOS = {
    # the main level (the picture's long deck from the west tree to the amphitheatre's back and the east tree)
    "oeste": (N2, (-31.5, 6.5), 10.0),
    "kiosco": (N2, (-38.5, -0.5), 4.8),
    "agua": (N2, AGUA_C, 8.6),
    "plaza": (N2, (-7.0, 1.0), 7.5),
    "centro": (N2, (-3.5, 15.0), 9.5),
    "este": (N2, (30.0, 5.5), 8.5),
    "domo-este": (N2, (39.5, -1.0), 6.2),
    # the lower level (the water's lower ring, the walk to the amphitheatre, its stage)
    "agua-bajo": (N1, AGUA_C, 7.4),
    "paso-bajo": (N1, (-12.0, -3.5), 5.0),
    "paso-bajo2": (N1, (-4.0, -6.0), 5.0),
    "escenario": (N1, (16.0, -8.0), 17.5),
    "atras-oeste": (N1, (-19.0, 20.0), 8.0),   # the posterior view: the lower level runs behind, between the trees
    "atras-este": (N1, (14.0, 19.0), 8.5),
    # the centre tree's higher decks
    "centro-3": (N3, (-3.5, 20.0), 11.0),
    "este-3": (20.5, (27.0, 13.0), 5.0),
    "centro-4": (N4, (-7.0, 19.0), 6.8),
    "centro-5": (N5, (4.0, 20.0), 5.2),
}
ANFI = Vector((16.0, -8.0, 0.0))  # the amphitheatre's middle: the stage at N1, the tiers up to N2 on its north half
ANFI_R = 17.5
GRADAS = (10.0, 15.2)  # the tiers' inner and outer radius
DOMO_R = 17.9  # the membrane's columns: at the outer rim of the walk behind the tiers, three abreast before them
DOMO_H = 27.5  # its top (between the front view's 24 m and the picture's taller shell)
# the walk round the amphitheatre's back at the main level (a ring sector)
ANILLO_ANFI = (15.0, 18.5, RAD(-5), RAD(185))

A_PASO = RAD(78.75)  # the flight up through the tiers, between two of the membrane's columns

# Bridges between lobes at different heights or with sky between: (from, to, width, rise in the middle)
PUENTES = [
    ("centro-3", "este-3", 4.0, 1.4),
]

# Glass domes (S15 «cristal transparente»): lobe, centre, radius, height; and the pavilions with arched roofs.
DOMOS = {
    "domo-este": dict(c=(39.8, -1.0), z=N2, R=5.2, h=5.6, puerta=RAD(135), abre=RAD(22.5)),
    "centro-5": dict(c=(4.0, 20.0), z=N5, R=3.2, h=3.8, puerta=RAD(157.5), abre=RAD(45)),
    "kiosco": dict(c=(-39.0, -0.5), z=N2, R=3.0, h=3.4, techo=True),
}


# The way up (ours: the sheets draw none): straight flights on living strings, foot and landing (plan m), and width.
# From the yard south of the plaza over the lower walk to the main level; from the plaza to the centre tree's N3 deck;
# from N3 to the pavilion's N4 deck.
ESCALERAS = [
    ((-7.0, -31.0, 0.0), (-7.0, -6.2, N2)),
    ((-3.5, -0.5, N2), (-3.5, 9.4, N3)),
    ((3.1, 25.0, N3), (-1.0, 21.6, N4)),
    # (Berón 2026-12-27, «navegar por el edificio completo»: every deck is walked up to. From the high east deck down to the
    # main one; up through the amphitheatre's tiers from its stage; from the walk behind it, and from the centre, down to the
    # two decks behind; from the pavilion's deck up to the glass dome's.)
    ((26.6, 2.9, N2), (26.4, 8.2, 20.5)),
    ((ANFI.x + 6.5 * math.cos(A_PASO), ANFI.y + 6.5 * math.sin(A_PASO), N1), (ANFI.x + 15.2 * math.cos(A_PASO), ANFI.y + 15.2 * math.sin(A_PASO), N2)),
    ((9.0, 15.5, N1), (5.9, 7.1, N2)),
    ((-19.0, 25.5, N1), (-11.6, 19.4, N2)),
    ((-7.5, 22.5, N4), (-0.93, 21.3, N5)),
]
ANCHO_ESC = 2.6  # three abreast (docs/design/reglas.md §2.15)


def lob(k):
    z, c, R = LOBULOS[k]
    return z, Vector((*c, 0.0)), R


def dentro_lobulo(p, z, sin=None, margen=0.0):
    """Whether plan point p lies on a lobe at height z (other than `sin`)."""
    for k, (zz, c, R) in LOBULOS.items():
        if k != sin and abs(zz - z) < 0.01 and math.hypot(p[0] - c[0], p[1] - c[1]) < R - margen:
            return k
    if abs(z - N2) < 0.01 and en_anillo_anfi(p, margen):
        return "anillo"
    return None


def en_anillo_anfi(p, margen=0.0):
    r = math.hypot(p[0] - ANFI.x, p[1] - ANFI.y)
    a = math.atan2(p[1] - ANFI.y, p[0] - ANFI.x)
    r0, r1, a0, a1 = ANILLO_ANFI
    return r0 + margen < r < r1 - margen and (a0 < a < a1 or a0 < a + TAU < a1)


def huecos_de(z, c, R):
    """The holes in a lobe: trunks that go through it and the water tree's well."""
    out = []
    for t, A in ARBOLES.items():
        if A["zc"] > z and math.hypot(A["c"][0] - c.x, A["c"][1] - c.y) < R + A["rb"]:
            out.append((Vector((*A["c"], 0)), radio_tronco(t, z) + 0.4))
    if math.hypot(AGUA_C[0] - c.x, AGUA_C[1] - c.y) < 0.1:
        out.append((Vector((*AGUA_C, 0)), 4.2 if z > N1 else 3.6))
    return out


def radio_tronco(t, z):
    A = ARBOLES[t]
    f = min(1.0, max(0.0, z / A["zc"]))
    return A["rb"] * (1.0 - 0.28 * f)


def suelo_bajo(p, z):
    """The highest deck under plan point p below height z (0: the ground)."""
    best = 0.0
    for k, (zz, c, R) in LOBULOS.items():
        if zz < z - 0.5 and math.hypot(p[0] - c[0], p[1] - c[1]) < R - 0.3:
            best = max(best, zz)
    return best


# ── The colossal trees (S01/S02: flared roots, a trunk of fused stems, an umbrella of round clumps with purple flowers) ──


def flores_copa(m, p, r):
    """A patch of purple flowers on a crown's clump (the picture's jacaranda-like clusters): round violet heads."""
    for i in range(9):
        q = p + Vector((m.rng.uniform(-1, 1) * r, m.rng.uniform(-1, 1) * r, m.rng.uniform(-0.15, 0.25) * r))
        e = r * m.rng.uniform(0.14, 0.24)
        bola(m, q, (e, e * 0.7), 6, 3, mat=COLOR, col=m.var((0.66, 0.4, 0.88), 0.12))
        for j in range(5):
            ramo(m, q + Vector((m.rng.uniform(-1, 1) * e * 1.6, m.rng.uniform(-1, 1) * e * 1.6, e * 0.4)), Vector((m.rng.uniform(-0.5, 0.5), m.rng.uniform(-0.5, 0.5), 1)), e * 2.4, (1, 1, 1), FLORES, (0, 1))


def eje(t, z):
    x, y = ARBOLES[t]["c"]
    k = min(1, z / 10) * 0.7
    return Vector((x + k * math.sin(z * 0.08 + x), y + k * math.cos(z * 0.06 + y), z))


def arbol_colosal(m, t):
    A = ARBOLES[t]
    corteza = lambda: m.var(CORTEZA_T, 0.06)
    c0 = Vector((*A["c"], 0))
    rb, H, Rc, zc = A["rb"], A["H"], A["Rc"], A["zc"]
    z0 = A["horca"]  # where the great limbs leave (the sheets: low, the trunk a short massive bole)
    zs = [-2, 0, 2, 4.5, 7, z0 - 2, z0, z0 + 2.5]
    rr = [1.45, 1.18, 0.92, 0.77, 0.68, 0.66, 0.72, 0.72]  # S01: the bole narrows over its flare, a vase
    _rama(m, [eje(t, z) for z in zs], [rb * k for k in rr], 22, MADERA, corteza(), lobulos=8, hondo=0.16)
    # the picture's trunk: stems fused and twisting round each other, standing out of its surface
    n = 9
    for i in range(n):
        s_ = 1 if i % 2 == 0 else -1
        pts, gs = [], []
        for z in [0.3] + [float(z) for z in range(2, round(z0) + 2, 2)]:
            k_ = rr[min(range(len(zs)), key=lambda j: abs(zs[j] - z))]
            a = TAU * i / n + s_ * 0.05 * z
            pts.append(eje(t, z) + polar(rb * k_ * 0.82, a))
            gs.append(rb * k_ * 0.26)
        _rama(m, pts, gs, 9, MADERA, corteza(), nivel=(0, 1))
    # buttress roots: tall where they leave the trunk, then long and low over the ground, each with side roots
    nr = 14
    for i in range(nr):
        a = TAU * i / nr + m.rng.uniform(-0.12, 0.12)
        L = A["raiz"] * m.rng.uniform(1.0, 1.35) * (1.0 if i % 2 else 0.82)
        g = rb * m.rng.uniform(0.26, 0.32)
        sube = rb * m.rng.uniform(2.0, 2.8)  # S01 «raíces (base)»: stilt roots leaving high on the bole
        pts = [c0 + polar(rb * 0.75, a, sube + 3), c0 + polar(rb * 1.1, a, sube * 0.6), c0 + polar(rb + (L - rb) * 0.4, a + 0.05, sube * 0.22), c0 + polar(L * 0.82, a + 0.1, 0.35), c0 + polar(L * 1.05, a + 0.14, -0.8)]
        _rama(m, pts, [g * 0.9, g * 1.3, g * 1.05, g * 0.6, g * 0.28], 9, MADERA, corteza())
        for s in (-1, 1):
            q = pts[2].lerp(pts[3], 0.5)
            _rama(m, [q, q + polar(L * 0.22, a + s * 0.6, -0.2), q + polar(L * 0.42, a + s * 0.85, -0.7)], [g * 0.4, g * 0.25, g * 0.1], 6, MADERA, corteza(), nivel=(0, 1))
    # the limbs (S01/S02, the picture): five or six great limbs out of the bole's top, curving up and out like a vase to
    # the crown's underside, each forking in two and again, so the crown rests on a fan of limbs
    k = 6
    lob = []
    cima = H - 5.0
    for i in range(k):
        a = TAU * (i + 0.15) / k + m.rng.uniform(-0.18, 0.18)
        p = eje(t, z0 - 1.0)
        c2 = p.to_2d().to_3d()
        g = rb * 0.42
        q1 = c2 + polar(Rc * 0.28, a, z0 + (zc - z0) * 0.55)
        q2 = c2 + polar(Rc * 0.55, a + 0.04, zc + 0.5)
        _rama(m, [p + polar(rb * 0.45, a), p + polar(rb * 0.8, a, 2.0), q1, q2], [g * 1.15, g, g * 0.75, g * 0.5], 12, MADERA, corteza(), lobulos=3, hondo=0.08)
        for s in (-1, 1):
            q3 = c2 + polar(Rc * 0.8, a + s * 0.3, A["zcopa"] + 1.0)
            _rama(m, [q2, q2.lerp(q3, 0.5) + Z * 1.0, q3], [g * 0.45, g * 0.32, g * 0.18], 8, MADERA, corteza(), nivel=(0, 1))
            lob.append(q3)
            q4 = c2 + polar(Rc * 0.45, a + s * 0.45, cima - 1.0)
            _rama(m, [q2, q2.lerp(q4, 0.5) + Z * 0.5, q4], [g * 0.4, g * 0.3, g * 0.16], 8, MADERA, corteza(), nivel=(0, 1))
        lob.append(q2)
    # the umbrella: a dome of round clumps, flat-ish underneath, with sky between them; purple flower clusters on top
    if not os.environ.get("SIN_COPA"):
        ce = Rc * 0.19
        Rd = Rc - ce * 0.5
        N = round(1.25 * (Rd / ce) ** 2)
        borde, techo = A["zcopa"] + ce * 0.35, H - ce * 0.7
        for j in range(N):
            f = math.sqrt((j + 0.5) / N)
            alto = borde + (techo - borde) * math.sqrt(max(0.0, 1 - f ** 2.2))
            if f < (0.78 if t == "centro" else 0.55):  # the crown is hollow under its middle (the rooms on the decks stand under it): only its top layer
                alto = max(alto, techo - ce * 0.8)
            q = c0 + polar(Rd * f + m.rng.uniform(-0.4, 0.4) * ce, j * 2.39996 + m.rng.uniform(-0.2, 0.2), alto + m.rng.uniform(-0.3, 0.3) * ce)
            k_ = m.rng.uniform(0.85, 1.15)
            copa(m, q, (ce * k_, ce * k_, ce * 0.7 * k_), round(16 * ce), 2.4, COPA_T, 0.36)
            if m.rng.random() < 0.45 and f > 0.15:  # the picture's purple flower clusters on the clumps' tops
                flores_copa(m, q + Z * ce * 0.45, ce * 0.75)
        for q in lob:
            if q.z > A["zcopa"]:
                copa(m, q + Z * ce * 0.3, (ce * 0.8, ce * 0.8, ce * 0.5), round(10 * ce), 2.2, COPA_T, 0.25)
    # ivy up the bark, ferns and flowers round the foot
    for i in range(round(zc * rb * 1.4)):
        z, a = zc * m.rng.random() ** 1.1, TAU * m.rng.random()
        p, r = eje(t, z), radio_tronco(t, z) * (1.2 if z < 3 else 1.0)
        if noise.noise(Vector((math.cos(a) * 1.4 + p.x * 0.1, math.sin(a) * 1.4, z * 0.06))) < -0.05:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, p + polar(r * 1.03 + m.rng.uniform(0, 0.3), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(1.2, 2.0), (luz, luz, luz * 0.85),
             GLICINA if m.rng.random() < 0.08 else (FOLLAJE if m.rng.random() < 0.4 else HIEDRA), (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(4 * rb)):
        a, q = TAU * m.rng.random(), rb * m.rng.uniform(1.5, 2.8)
        for j in range(4):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, c0 + polar(q + m.rng.uniform(-1, 1), a + m.rng.uniform(-0.2, 0.2), m.rng.uniform(0.2, 1.0)), polar(0.8, a, 0.7), 1.6, (luz, luz, luz * 0.9), FLORES if j > 2 else FOLLAJE, (0, 1, 2) if j < 2 else (0,))
    # the anchors: radial gold-lined limbs from the trunk out under each lobe it holds
    for kk, (z, c, R) in LOBULOS.items():
        cv = Vector((*c, 0))
        if math.hypot(A["c"][0] - c[0], A["c"][1] - c[1]) > R or z > zc:
            continue
        nb = 9
        for i in range(nb):
            a = TAU * (i + 0.5) / nb
            q = cv + polar(R * 0.86, a, z - 0.9)
            if math.hypot(q.x - A["c"][0], q.y - A["c"][1]) < radio_tronco(t, z) + 1.5:
                continue
            za = z - 4.5
            p = eje(t, za)
            d = q - p
            u = d.to_2d().normalized().to_3d()
            p = p + u * radio_tronco(t, za) * 0.8
            d = q - p
            _rama(m, [p, p + Vector((d.x * 0.3, d.y * 0.3, d.z * 0.55)), p + Vector((d.x * 0.7, d.y * 0.7, d.z * 0.92)), q], [0.9, 0.7, 0.55, 0.4], 8, COLOR, m.var(CANTO, 0.05), nivel=(0, 1))


# ── The decks ────────────────────────────────────────────────────────────────────────────────────────────────────────


def contorno(k, paso=0.5):
    """The runs of a lobe's rim that are not inside another lobe at its height (where the railing and the rim go)."""
    z, c, R = lob(k)
    n = max(24, round(TAU * R / paso))
    puntos = [(c + polar(R, TAU * i / n), TAU * i / n) for i in range(n + 1)]
    libres = [not dentro_lobulo(p, z, sin=k, margen=0.25) and not en_puente(p, z) for p, a in puntos]
    runs, run = [], []
    for (p, a), l in zip(puntos, libres):
        if l:
            run.append((p, a))
        elif run:
            runs.append(run)
            run = []
    if run:
        if runs and libres[0]:
            runs[0] = run + runs[0][1:]
        else:
            runs.append(run)
    return [r for r in runs if len(r) > 1]


def extremos(p, q):
    zp, cp, Rp = lob(p)
    zq, cq, Rq = lob(q)
    d = (cq - cp).to_2d().normalized().to_3d()
    return cp + d * (Rp - 0.5) + Z * (zp + PISO_M), cq - d * (Rq - 0.5) + Z * (zq + PISO_M)


def en_puente(p, z):
    """Whether a lobe's rim at p (height z) must stay open: a bridge or a flight lands there."""
    tramos = [(*extremos(a_, b_), w) for a_, b_, w, _ in PUENTES] + [(Vector(a) + Z * PISO_M, Vector(b) + Z * PISO_M, ANCHO_ESC) for a, b in ESCALERAS]
    for a, b, w in tramos:
        if abs(a.z - PISO_M - z) > 0.1 and abs(b.z - PISO_M - z) > 0.1:
            continue
        d = (b - a).to_2d()
        L = d.length
        u = d / L
        v = Vector((p[0], p[1])) - a.to_2d()
        t = v.dot(u)
        if -1.5 < t < L + 1.5 and abs(v.cross(u)) < w / 2 + 0.3:
            return True
    return False


def tablero(m, k, verde=1.0):
    """A lobe's floor: rosy boards in rings round its middle (open over its holes and where another lobe already is),
    the honey underside, the thick gold-lined rim with its lights, the railing with lanterns, flowers and vines."""
    z, c, R = lob(k)
    huecos = huecos_de(z, c, R)
    prev = [kk for kk in LOBULOS if kk < k]
    radios = [0.0]
    while radios[-1] < R - 0.01:
        radios.append(min(R, radios[-1] + 1.4))
    for r0, r1 in zip(radios, radios[1:]):
        n = max(8, round(TAU * r1 / 0.9))
        for i in range(n):
            a0, a1 = TAU * i / n, TAU * (i + 1) / n
            mid = c + polar((r0 + r1) / 2, (a0 + a1) / 2)
            if any((mid - h).to_2d().length < hr for h, hr in huecos):
                continue
            if any(abs(LOBULOS[o][0] - z) < 0.01 and (mid.to_2d() - Vector(LOBULOS[o][1])).length < LOBULOS[o][2] for o in LOBULOS if o != k and o < k):
                continue
            if k == "escenario" and r1 > GRADAS[0] + 0.1 and ((mid - ANFI).to_2d().length > GRADAS[0]) and gradas_en(mid):
                continue
            vs = [c + polar(r, a, z + PISO_M) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
            u = m.rng.random()
            uv = [(a0 * r1 * 0.5 + u, r0 * 0.5), (a0 * r1 * 0.5 + u, r1 * 0.5), (a1 * r1 * 0.5 + u, r1 * 0.5), (a1 * r1 * 0.5 + u, r0 * 0.5)]
            m.add(vs, [(0, 1, 2, 3)], MADERA, m.var(SUELO_T, 0.06), [uv], fija=True, nivel=(0, 1, 2))
            vb = [c + polar(r, a, z - 0.45) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
            m.add(vb[::-1], [(0, 1, 2, 3)], MADERA, (1.0, 0.8, 0.55), [uv[::-1]], fija=True, nivel=(0, 1, 2))
    # the holes' rims: a gold-lined ring and its railing (the water's well glows round its edge)
    for h, hr in huecos:
        with m.con(Matrix.Translation((h.x, h.y, 0))):
            anillo(m, [(hr - 0.1, z + 0.12), (hr + 0.35, z + 0.12), (hr + 0.35, z - 0.6), (hr - 0.1, z - 0.6)], 36, COLOR, CANTO, nivel=(0, 1, 2))
            anillo(m, [(hr - 0.15, z - 0.2), (hr - 0.05, z - 0.25), (hr - 0.15, z - 0.32)], 36, LUZ, DORADO, nivel=(0, 1))
        if (h.to_2d() - Vector(AGUA_C)).length < 0.1:
            pretil(m, [h + polar(hr + 0.2, TAU * i / 40, z + PISO_M) for i in range(41)], 5)
    # rims and railings along the free outline
    for run in contorno(k):
        pts = [p for p, a in run]
        perfil_borde(m, pts, c, z)
        pretil(m, [p + (c - p).to_2d().normalized().to_3d() * 0.2 + Z * (z + PISO_M) for p in pts], 4)
        if verde:
            verdor(m, run, c, z, verde)


def perfil_borde(m, pts, c, z):
    """The deck's edge: a thick honey-gold fascia, a glowing gold line along it and small lights under."""
    b = len(m.nivel)
    sale = lambda p, d: p + (p - c).to_2d().normalized().to_3d() * d
    tubo(m, [sale(p, 0.05) + Z * (z - 0.25) for p in pts], 0.42, COLOR, 8, col=CANTO)
    tubo(m, [sale(p, 0.45) + Z * (z - 0.3) for p in pts], 0.07, LUZ, 5, col=DORADO)
    nivelar(m, b, (0, 1, 2))


def verdor(m, run, c, z, k=1.0):
    """Flowers and bushes along the rim, vines and wisteria hanging from it."""
    for i, (p, a) in enumerate(run[::3]):
        out = (p - c).to_2d().normalized().to_3d()
        q = p + Z * z
        if m.rng.random() < 0.6 * k:
            e = m.rng.uniform(0.4, 0.8)
            mata(m, q - out * 0.3 + Z * 0.1, (e, e, e), 9, 0.6)
            for j in range(4):
                ramo(m, q - out * m.rng.uniform(0.1, 0.6) + Z * m.rng.uniform(0.3, 0.8), out + Z, 0.45, mat=GLICINA if j % 2 else FLORES)
        if m.rng.random() < 0.6 * k:
            colgante(m, q + out * 0.5 - Z * 0.6, m.rng.uniform(1.2, 2.4) ** 2, 1.05, out)
            colgante(m, q + out * 0.6 + polar(0.4, m.rng.random() * TAU) - Z * 0.6, m.rng.uniform(1.0, 2.0) ** 2, 0.9, out)
        if m.rng.random() < 0.15 * k:
            for j in range(10):
                ramo(m, q + out * 0.5 - Z * (0.8 + j * 0.32), out - Z * 0.3, 0.7 - 0.04 * j, mat=GLICINA)


def farol(m, p, e=1.0):
    """The picture's lantern: a square gold-capped lamp of warm light on a honey post."""
    p = Vector(p)
    b = len(m.nivel)
    caja(m, p + Z * 0.7 * e, (0.22 * e, 0.22 * e, 1.4 * e), COLOR, CANTO)
    caja(m, p + Z * 1.62 * e, (0.42 * e, 0.42 * e, 0.5 * e), LUZ, (1.0, 0.86, 0.55))
    for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        caja(m, p + Vector((dx * 0.21 * e, dy * 0.21 * e, 1.62 * e)), (0.06 * e, 0.06 * e, 0.55 * e), METAL, ORO)
    torno(m, p + Z * 1.88 * e, [(0.32 * e, 0), (0.3 * e, 0.06 * e), (0.06 * e, 0.3 * e), (0.01, 0.34 * e)], 4, METAL, ORO)
    nivelar(m, b, (0, 1))


def pretil(m, pts, faroles=4):
    """The organic railing: a thick honey handrail glowing along its top, a lower rail, posts, and a lantern every few."""
    if len(pts) < 2:
        return
    with a_medida(m, ESCALA):
        _pretil_real(m, [p * ESCALA for p in pts], faroles)


def _pretil_real(m, pts, faroles):
    b = len(m.nivel)
    tubo(m, [p + Z * 1.1 for p in pts], 0.08, COLOR, 6, col=CANTO)
    tubo(m, [p + Z * 1.19 for p in pts], 0.035, LUZ, 4, col=DORADO)
    tubo(m, [p + Z * 0.5 for p in pts], 0.045, COLOR, 4, col=CANTO)
    nivelar(m, b, (0, 1))
    largo, i = 0.0, 0
    for p, q in zip(pts, pts[1:] + [None]):
        if largo >= 2.2 * i or q is None:
            if faroles < 50 and i % (faroles * 3) == 2:
                farol(m, p, 1.05)
            else:
                tubo(m, [p, p + Z * 1.1], 0.05, COLOR, 5, col=CANTO)
            i += 1
        if q is not None:
            largo += (q - p).length


# ── The supports: gold-lined living arches from the ground (S11 «ramas y soportes»; the picture's arcades) ─────────────


def pilar(m, base, techo, brazos, r=0.7):
    """A living pillar from `base` up to `techo`, opening into arms that reach the deck's underside at `brazos`; a gold
    line glows up its front and along its arms (the picture's lit arcades)."""
    base, techo = Vector(base), Vector(techo)
    H = techo.z - base.z
    _rama(m, [base - Z * 0.5, base + Z * 0.8, base.lerp(techo, 0.5), techo], [r * 1.6, r * 1.2, r * 0.9, r * 0.8], 10, COLOR, m.var(PILAR, 0.05), lobulos=4, hondo=0.1, nivel=(0, 1, 2))
    if base.z < 0.5:  # its roots
        for i in range(5):
            a = TAU * i / 5 + m.rng.uniform(-0.3, 0.3)
            _rama(m, [base + Z * 1.2 + polar(r * 0.5, a), base + polar(r * 1.6, a, 0.2), base + polar(r * 3.2, a + 0.1, -0.4)], [r * 0.45, r * 0.35, r * 0.12], 6, FICUS, m.var(CORTEZA_T, 0.05), nivel=(0, 1))
    tubo(m, [base + Z * 0.6 + Vector((0, -r * 0.95, 0)), techo + Vector((0, -r * 0.9, 0))], 0.06, LUZ, 4, col=DORADO)
    for q in brazos:
        q = Vector(q)
        d = q - techo
        mid = techo + Vector((d.x * 0.45, d.y * 0.45, d.z * 0.8))
        _rama(m, [techo - Z * 0.5, mid, q], [r * 0.75, r * 0.55, r * 0.4], 8, COLOR, m.var(PILAR, 0.05), nivel=(0, 1, 2))
        tubo(m, [techo + (d.to_2d().normalized().to_3d() * r * 0.2) - Z * 0.2, mid - Z * r * 0.5, q - Z * 0.35], 0.05, LUZ, 4, col=DORADO)


PILARES = []  # every arcade pillar placed so far (plan points): keep them apart


def soportes(m, k):
    """The arcade under a lobe (the picture): tapered living pillars along its free rim, from the deck or the ground
    below, with honey arches springing between them up to the rim and a gold line glowing under each arch."""
    z, c, R = lob(k)
    if k == "escenario":
        return  # its own tree-pillar and column hold it (soporte_escenario)
    huecos = huecos_de(z, c, R)
    bloqueado = lambda p: dentro_lago(p) or en_puente(p, suelo_bajo(p, z)) or any((p - h).to_2d().length < hr + 1.5 for h, hr in huecos) or any(
        math.hypot(p.x - A["c"][0], p.y - A["c"][1]) < A["rb"] * 1.6 for A in ARBOLES.values()) or gradas_en(p)
    for run in contorno(k):
        angs = [a for p, a in run]
        a0, a1 = angs[0], angs[-1]
        if a1 < a0:
            a1 += TAU
        n = max(1, round((a1 - a0) * R / 11.0))
        P = lambda a, zz, r=R - 0.6: c + polar(r, a, zz)
        cols = []
        for i in range(n + 1):
            a = a0 + (a1 - a0) * i / n
            p = P(a, 0)
            if bloqueado(p):
                continue
            z0 = suelo_bajo(p, z)
            if z - z0 < 2.5 or any((p - q).to_2d().length < 9.0 for q in PILARES):
                continue
            PILARES.append(p)
            cols.append((a, z0))
        for a, z0 in cols:
            top = z - min(7.0, (z - z0) * 0.6)
            pilar(m, P(a, z0), P(a, top), [P(a, z - 0.45, R - 2.5), P(a - 3.5 / R, z - 0.45), P(a + 3.5 / R, z - 0.45)], 1.35 if z - z0 > 8 else 1.0)  # Y-pillars (round 9)
        # the arches: from each pillar's head up to the rim and down to the next (the picture's arcades)
        for (a, z0), (b, z1) in zip(cols, cols[1:]):
            if (b - a) * R > 24:
                continue
            ta, tb = z - min(7.0, (z - z0) * 0.6), z - min(7.0, (z - z1) * 0.6)
            mid = (a + b) / 2
            arco = suave([P(a, ta), P(a + (mid - a) * 0.3, ta + (z - 0.45 - ta) * 0.72), P(mid, z - 0.45), P(b - (b - mid) * 0.3, tb + (z - 0.45 - tb) * 0.72), P(b, tb)], 5)
            tubo(m, arco, 0.75, COLOR, 8, col=PILAR)
            tubo(m, [x + (x - c).to_2d().normalized().to_3d() * 0.3 for x in arco], 0.06, LUZ, 3, col=DORADO)


def dentro_lago(p):
    return (Vector(p).to_2d() - Vector(LAGO[0])).length < LAGO[1] + 0.8


# ── BIO-001, the water commander's tree (S10): a braided trunk of water from the lake, every branch reaching up ────────


def arbol_agua(m):
    c = Vector((*AGUA_C, 0))
    rnd = random.Random(55)
    top_t = RAMAS_DESDE + 2.0
    # the trunk: a column of moving water, braided strands round a bright core, flaring a little at the lake
    _rama(m, [c, c + Z * 1.5, c + Z * 6, c + Z * 14, c + Z * top_t], [2.4, 1.8, 1.55, 1.4, 1.3], 18, CIAN, (0.12, 0.7, 1.0))
    _rama(m, [c, c + Z * 1.5, c + Z * 6, c + Z * 14, c + Z * top_t], [1.9, 1.3, 1.1, 1.0, 0.95], 12, CIAN, (0.3, 0.75, 1.0))
    for i in range(12):  # the strands of water flowing down it, gently twisting all the same way (S10 «transición tronco–río»)
        a0 = TAU * i / 12
        pts = [c + polar(1.45 + 0.1 * math.sin(z * 0.5 + i), a0 + 0.06 * z, z) for z in [x * 0.8 for x in range(int(top_t / 0.8) + 1)]]
        tubo(m, pts, 0.13, CIAN, 4, col=(0.55, 0.92, 1.0) if i % 3 else (0.9, 1, 1))
    # the splash ring in the lake
    for j in range(3):
        anillo(m, [(2.0 + j * 1.3, 0.12), (2.4 + j * 1.3, 0.12), (2.4 + j * 1.3, 0.04), (2.0 + j * 1.3, 0.04)], 32, CIAN, (0.7, 1, 1)) if False else None
    with m.con(Matrix.Translation(c)):
        for j in range(3):
            r = 2.2 + j * 1.4
            anillo(m, [(r, 0.1), (r + 0.25, 0.1), (r + 0.25, 0.02), (r, 0.02)], 36, CIAN, (0.75, 1, 1), nivel=(0, 1))
    # the crown: limbs from the trunk's top, forking again and again, every one turning up to the sky; glowing tips
    base = c + Z * top_t
    Rc, Ht = COPA_AGUA[0], COPA_AGUA[1] - top_t

    def brote(p, d, largo, r, nivel):
        q = p + d * largo
        lado0 = Vector((-d.y, d.x, 0)) * rnd.uniform(-0.18, 0.18) * largo
        tubo(m, suave([p, p.lerp(q, 0.33) + lado0, p.lerp(q, 0.66) - lado0, q], 3), r, CIAN, 5, col=(0.12, 0.72, 1.0) if nivel > 1 else (0.3, 0.85, 1.0))
        if nivel == 0:
            bola(m, q, 0.22, 6, 4, mat=CIAN, col=(0.55, 0.92, 1))
            f = q + Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), 0.8))  # S10 «hilos de extensión»
            tubo(m, [q, f], 0.05, CIAN, 3, col=(0.3, 0.8, 1))
            return
        h_ = Vector((d.x, d.y, 0))
        lado = Vector((-d.y, d.x, 0)).normalized() if h_.length > 0.05 else Vector((1, 0, 0))
        for s_ in (-1, 1):  # every fork opens sideways and turns a little more to the sky (S10: all branches reach up)
            if nivel < 4 and rnd.random() < 0.3:
                continue  # sparse, uneven forks (the picture: open sky between the twigs)
            nd = (d + lado * s_ * rnd.uniform(0.3, 0.75) + Vector((rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25), rnd.uniform(0.1, 0.35)))).normalized()
            brote(q, nd, largo * rnd.uniform(0.66, 0.82), r * 0.66, nivel - 1)

    for i in range(9):  # round 9: more, thinner limbs and one more fork level (the sheet's fine wavy twigs)
        a = TAU * i / 9 + 0.4 + rnd.uniform(-0.3, 0.3)
        d = (polar(rnd.uniform(0.55, 0.85), a) + Z * 0.85).normalized()
        brote(base - Z * rnd.uniform(0, 2.5), d, rnd.uniform(6.0, 7.4), 0.4, 4)


def lago(m):
    """The lake: a lobed pool of glowing turquoise water in cells (S10 «lago»), rimmed with mossy boulders, ferns and
    purple flowers."""
    c, R = Vector((*LAGO[0], 0)), LAGO[1]
    perf = lambda a: R * (1 + 0.08 * math.cos(6 * a) + 0.04 * math.sin(3 * a + 0.5))
    n = 72
    pts = [c + polar(perf(TAU * i / n), TAU * i / n, 0.15) for i in range(n)]
    m.add([c + Z * 0.15] + pts, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], CIAN, (0.1, 0.72, 0.95), fija=True, nivel=(0, 1, 2))
    # the cells' glowing lines (S10 «detalle de superficie»)
    rnd = random.Random(7)
    for i in range(30):
        a, r = rnd.random() * TAU, R * math.sqrt(rnd.random()) * 0.92
        p = c + polar(r, a, 0.18)
        q = p + polar(rnd.uniform(1.2, 2.4), rnd.random() * TAU)
        if (q - c).to_2d().length < perf(math.atan2(q.y - c.y, q.x - c.x)) - 0.3:
            tubo(m, [p, q], 0.04, CIAN, 3, col=(0.8, 1, 1))
    for i in range(30):
        a = TAU * i / 30 + rnd.uniform(-0.05, 0.05)
        p = c + polar(perf(a) + rnd.uniform(0.1, 0.6), a, 0.0)
        roca(m, p, (rnd.uniform(1.2, 2.0), rnd.uniform(1.0, 1.6), rnd.uniform(0.7, 1.1)), 100 + i, rz=a, musgo=0.5)
        if i % 2 == 0:
            for j in range(5):
                ramo(m, p + polar(rnd.uniform(0.5, 1.6), a + rnd.uniform(-0.3, 0.3), rnd.uniform(0.3, 0.9)), polar(1, a, 0.8), 0.8, mat=FLORES if j % 2 else GLICINA)
            helecho(m, p + polar(1.4, a, 0.0), rnd.uniform(0.8, 1.4), a)


# ── The amphitheatre (the protagonist): stage on its own pillar-tree, tiers to the main level, violet membrane ─────────


def gradas_en(p):
    r = (Vector(p) - ANFI).to_2d().length
    a = math.atan2(p[1] - ANFI.y, p[0] - ANFI.x)
    return GRADAS[0] <= r <= GRADAS[1] + 0.6 and 0.0 < a < math.pi


def anfiteatro(m):
    c = ANFI
    # the tiers: 8 steps from the stage up to the main level, on the north half, an aisle at each side and the middle
    filas = round(7 * ESCALA)  # (a seat stays as high as one sits)
    paso = (N2 - N1) / filas
    for j in range(filas):
        r0 = GRADAS[0] + (GRADAS[1] - GRADAS[0]) * j / filas
        r1 = GRADAS[0] + (GRADAS[1] - GRADAS[0]) * (j + 1) / filas
        zt = N1 + paso * (j + 1)
        with m.con(Matrix.Translation((c.x, c.y, 0))):
            medio = (ANCHO_ESC / 2 + 0.12) / r0  # open where the flight goes up, its cut ends closed
            col = m.var((0.84, 0.64, 0.46), 0.03)
            for b0, b1 in ((0.0, A_PASO - medio), (A_PASO + medio, math.pi)):
                anillo(m, [(r0, N1), (r0, zt), (r1, zt), (r1, N1)], 24, COLOR, col, b0, b1, nivel=(0, 1, 2))
                anillo(m, [(r0 + 0.02, zt - 0.02), (r0 + 0.02, zt + 0.03), (r0 + 0.18, zt + 0.03), (r0 + 0.18, zt - 0.02)], 24, LUZ, DORADO, b0, b1, nivel=(0, 1))
            for b in (A_PASO - medio, A_PASO + medio):
                m.add([polar(r0, b, N1), polar(r1, b, N1), polar(r1, b, zt), polar(r0, b, zt)], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, col, fija=True, nivel=(0, 1, 2))
    # the stage: a flower of light inlaid in its floor (S11 «flor»), seen from above
    with m.con(Matrix.Translation((c.x, c.y - 1.2, N1 + PISO_M + 0.02))):
        anillo(m, [(4.6, 0.0), (4.8, 0.0), (4.8, 0.01), (4.6, 0.01)], 48, LUZ, DORADO)
        anillo(m, [(1.0, 0.0), (1.15, 0.0), (1.15, 0.01), (1.0, 0.01)], 24, LUZ, DORADO)
        for i in range(8):
            a = TAU * i / 8
            pts = [polar(1.1, a - 0.35), polar(2.6, a - 0.25), polar(4.2, a), polar(2.6, a + 0.25), polar(1.1, a + 0.35)]
            tubo(m, pts, 0.06, LUZ, 4, col=DORADO)
            tubo(m, [polar(1.1, a + math.pi / 8), polar(3.0, a + math.pi / 8)], 0.04, LUZ, 3, col=DORADO)
    # the membrane (S15 «membrana translúcida»): a quarter-dome over the tiers on columns round their back, its front a
    # great gold arch over the stage; between columns its foot is cut in pointed arches; gold ribs and hoops
    n = 9
    zs = N2 + 1.6
    angs = [math.pi * i / (n - 1) for i in range(n)]
    for a in angs:
        p = c + polar(DOMO_R, a, N2)
        tubo(m, [p, p + Z * (zs - N2)], 0.3, MADERA, 8, col=CANTO)
        tubo(m, [p + polar(0.31, a + math.pi, 0.3), p + polar(0.31, a + math.pi, zs - N2)], 0.05, LUZ, 3, col=DORADO)
        torno(m, p, [(0.55, 0), (0.55, 0.35), (0.32, 0.6)], 10, METAL, ORO)
    P = lambda a, t: c + polar(DOMO_R * math.cos(t * math.pi / 2) ** 0.75, a, zs + (DOMO_H - zs) * math.sin(t * math.pi / 2) ** 0.8) + Vector((0, -5.5 * math.sin(t * math.pi / 2) ** 1.6, 0))  # bulging, its crown leaning out over the tiers (the picture)
    bahia = lambda a: 0.26 * math.sin(math.pi * ((a / (math.pi / (n - 1))) % 1.0)) ** 0.7  # the pointed cut between columns
    na, nt = 64, 12
    for i in range(na):
        a0, a1 = math.pi * i / na, math.pi * (i + 1) / na
        for j in range(nt):
            t0, t1 = j / nt, (j + 1) / nt
            if t1 <= bahia((a0 + a1) / 2):
                continue
            t0 = max(t0, bahia(a0), bahia(a1)) if t0 < bahia((a0 + a1) / 2) + 0.09 else t0
            m.add([P(a0, t0), P(a1, t0), P(a1, t1), P(a0, t1)], [(0, 1, 2, 3)], COLOR, m.var((0.7, 0.58, 0.95), 0.04), fija=True, nivel=(0, 1, 2))
    for a in angs:
        tubo(m, [P(a, j / 16) for j in range(17)], 0.6 if a in (0.0, math.pi) else 0.26, COLOR if a in (0.0, math.pi) else METAL, 8, col=CANTO if a in (0.0, math.pi) else ORO)
        if a in (0.0, math.pi):
            tubo(m, [P(a, j / 16) + Vector((0, -0.62, 0)) for j in range(17)], 0.09, LUZ, 4, col=DORADO)
    for t in (0.42, 0.75):
        tubo(m, [P(math.pi * j / 48, t) for j in range(49)], 0.11, METAL, 5, col=ORO)
    tubo(m, [P(math.pi * j / 160, bahia(math.pi * j / 160)) for j in range(161)], 0.14, METAL, 5, col=ORO)
    # secondary ribs: a fan of thinner gold lines between the main ones
    for i in range(n - 1):
        a = math.pi * (i + 0.5) / (n - 1)
        tubo(m, [P(a, bahia(a) + (1 - bahia(a)) * j / 12) for j in range(13)], 0.08, METAL, 4, col=ORO)
    # lanterns on the columns' feet and plants between them
    for a in angs[1:-1:2]:
        maceta(m, c + polar(DOMO_R - 0.1, a + 0.055, N2 + PISO_M), 0.8, 18)
    # banners and lanterns along the stage's front rim; the stage's pillar-tree and its column
    for a in (RAD(-60), RAD(-120), RAD(-20), RAD(-160)):
        pendon_violeta(m, c + polar(ANFI_R + 0.4, a, N1 - 0.5), a)
    for a in (RAD(-15), RAD(-75), RAD(-120), RAD(-170)):  # the picture's big lanterns on the stage's rim
        farol(m, c + polar(ANFI_R - 0.4, a, N1 + PISO_M), 1.7)


def suave(pts, n=6):
    """A smooth curve through the points (Catmull-Rom)."""
    pts = [Vector(p) for p in pts]
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n):
            t = j / n
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(pts[-1])
    return out


def pendon_violeta(m, p, a, ancho=1.1, alto=3.6):
    """The sanctuary's violet banner with its gold emblem (S15 «tejido del santuario»), hung from the rim."""
    p = Vector(p) + polar(0.35, a)
    lado = polar(1, a + math.pi / 2)
    b = len(m.nivel)
    tubo(m, [p - lado * ancho * 0.6, p + lado * ancho * 0.6], 0.06, METAL, 4, col=ORO)
    vs = [p - lado * ancho / 2, p + lado * ancho / 2, p + lado * ancho / 2 - Z * alto, p - Z * (alto + 0.5), p - lado * ancho / 2 - Z * alto]
    m.add(vs, [(0, 1, 2, 3, 4)], COLOR, VIOLETA, fija=True)
    m.add([v + polar(0.02, a) for v in vs][::-1], [(0, 1, 2, 3, 4)], COLOR, VIOLETA, fija=True)
    e = p + polar(0.04, a) - Z * alto * 0.45
    tubo(m, [e + Z * 0.6, e - Z * 0.6], 0.05, LUZ, 3, col=DORADO)
    tubo(m, [e - lado * 0.35, e + lado * 0.35], 0.05, LUZ, 3, col=DORADO)
    tubo(m, [e - lado * 0.3 + Z * 0.3, e + Z * 0.55, e + lado * 0.3 + Z * 0.3], 0.04, LUZ, 3, col=DORADO)
    nivelar(m, b, (0, 1))


def soporte_escenario(m):
    """The stage's own living support (the picture: a broad tree-pillar under its front, flaring into roots, and a
    gold-ringed column at its east side)."""
    c = ANFI
    base = c + polar(5.0, RAD(-115))
    top = base + Z * (N1 - 3.5)
    brazos = [c + polar(r, a, N1 - 0.45) for r, a in ((15.0, RAD(-150)), (15.0, RAD(-80)), (9.0, RAD(-115)), (11.0, RAD(170)), (11.0, RAD(-10)), (8.0, RAD(60)))]
    # the picture: a short massive living trunk with buttress roots wide over the ground, its limbs fanning under the stage
    _rama(m, [base - Z, base + Z * 2, base + Z * 5, top], [3.3, 2.5, 2.0, 1.9], 16, MADERA, m.var(CORTEZA_T, 0.05), lobulos=6, hondo=0.15)
    for i in range(9):
        a = TAU * i / 9 + 0.2
        L = m.rng.uniform(6.5, 9.0)
        _rama(m, [base + polar(2.0, a, 5.0), base + polar(3.2, a, 2.0), base + polar(L * 0.6, a + 0.08, 0.4), base + polar(L * 1.1, a + 0.14, -0.6)], [1.0, 1.0, 0.6, 0.22], 8, MADERA, m.var(CORTEZA_T, 0.05))
    pilar(m, top - Z * 0.5, top, brazos, 1.2)
    q = c + polar(15.0, RAD(-25))
    tubo(m, [q, q + Z * (N1 - 0.4)], 0.55, COLOR, 10, col=CANTO)
    torno(m, q, [(1.1, 0), (1.1, 0.5), (0.8, 0.7), (0.6, 0.9)], 16, COLOR, CANTO)
    anillo_luz(m, q, 1.12, 0.3)
    arco = [base + Z * 1.5, base.lerp(q, 0.25) + Z * (N1 - 3.0), base.lerp(q, 0.5) + Z * (N1 - 1.0), base.lerp(q, 0.75) + Z * (N1 - 3.0), q + Z * 1.5]
    sa = suave(arco, 6)
    tubo(m, sa, 0.6, MADERA, 10, col=CANTO)
    tubo(m, [x - Z * 0.55 for x in sa], 0.08, LUZ, 4, col=DORADO)
    q2 = c + polar(14.0, RAD(60))
    base2 = q2
    pilar(m, base2, base2 + Z * (N1 - 3.5), [c + polar(15.5, RAD(40), N1 - 0.45), c + polar(15.5, RAD(85), N1 - 0.45)], 0.9)


def anillo_luz(m, c, r, z):
    with m.con(Matrix.Translation(Vector(c) + Z * z)):
        anillo(m, [(r, 0), (r + 0.06, 0), (r + 0.06, 0.08), (r, 0.08)], 24, LUZ, DORADO)


# ── Domes, kiosk and the centre tree's rooms ─────────────────────────────────────────────────────────────────────────


def domo(m, k):
    """A small glass dome (S15 «cristal transparente») with gold ribs and hoops, open by its door (`puerta`, a plan angle):
    one walks in."""
    D = DOMOS[k]
    c = Vector((*D["c"], 0))
    z, R, h = D["z"] + PISO_M, D["R"], D["h"]
    n = 16
    tt = [math.pi / 2 * j / 8 for j in range(9)]
    zb = 1.2  # the low drum
    P = lambda a, t: c + polar(R * math.cos(t), a, z + zb + (h - zb) * math.sin(t))
    paso = lambda a, mas=0.0: abs((a - D["puerta"] + math.pi) % TAU - math.pi) < D["abre"] - mas
    dintel = next(t for t in tt if zb + (h - zb) * math.sin(t) > 2.45)  # over the door the glass goes on
    for i in range(n):
        a0, a1 = TAU * i / n, TAU * (i + 1) / n
        abierto = paso((a0 + a1) / 2)
        if not abierto:
            m.add([c + polar(R, a0, z), c + polar(R, a1, z), c + polar(R, a1, z + zb), c + polar(R, a0, z + zb)], [(0, 1, 2, 3)], VIDRIO, (0.9, 0.95, 1.0), fija=True)
        for t0, t1 in zip(tt, tt[1:]):
            if abierto and t0 < dintel - 1e-6:
                continue
            m.add([P(a0, t0), P(a1, t0), P(a1, t1), P(a0, t1)], [(0, 1, 2, 3)], VIDRIO, m.var((0.85, 0.92, 1.0) if not D.get("techo") else (0.7, 0.6, 0.85), 0.05), fija=True)
    # its warm fake interior: a glowing room seen through the glass (Berón: «interiores ficticios»)
    farol_alto = c + Z * (z + h * 0.8)
    torno(m, farol_alto, [(0.05, -0.3), (0.3, 0.0), (0.05, 0.3)], 12, LUZ, (1.0, 0.8, 0.5))
    for i in range(n):
        a = TAU * i / n
        suelta = paso(a, 0.02)
        tubo(m, ([] if suelta else [c + polar(R, a, z)]) + [P(a, t) for t in tt if not suelta or t > dintel - 1e-6], 0.07, METAL, 4, col=ORO)
    g0, g1 = D["puerta"] + D["abre"], D["puerta"] - D["abre"] + TAU
    for g in (g0, g1):  # the door's posts
        tubo(m, [c + polar(R, g, z), P(g, 0.0), P(g, dintel)], 0.12, COLOR, 6, col=CANTO)
    tubo(m, [P(g1 - TAU + (g0 - g1 + TAU) * j / 12, dintel) for j in range(13)], 0.1, COLOR, 6, col=CANTO)
    tubo(m, [P(g0 + (g1 - g0) * j / 48, 0.0) for j in range(49)], 0.08, METAL, 4, col=ORO)
    tubo(m, [P(TAU * j / 48, math.pi / 2 * 0.62) for j in range(49)], 0.08, METAL, 4, col=ORO)
    torno(m, c + Z * (z + h), [(0.3, 0), (0.2, 0.3), (0.01, 0.8)], 8, METAL, ORO)
    tubo(m, [c + polar(R, g0 + (g1 - g0) * j / 48, z + 0.1) for j in range(49)], 0.12, COLOR, 6, col=CANTO)


def pabellon_arcos(m, c, z, R, h=4.0, n=8, a0=0.0, a1=TAU):
    """An open pavilion of honey pillars with pointed gold arches between them and a violet-membrane dome over (the
    centre tree's upper rooms in the picture)."""
    c = Vector(c)
    cols = [c + polar(R, a0 + (a1 - a0) * i / n, z) for i in range(n + (0 if a1 - a0 > TAU - 0.01 else 1))]
    for p in cols:
        tubo(m, [p, p + Z * h], 0.2, COLOR, 6, col=CANTO)
    ring = cols + ([cols[0]] if a1 - a0 > TAU - 0.01 else [])
    for p, q in zip(ring, ring[1:]):
        mid = p.lerp(q, 0.5) + Z * (h + 1.2)
        tubo(m, suave([p + Z * h, p.lerp(mid, 0.5) + Z * 0.7, mid, q.lerp(mid, 0.5) + Z * 0.7, q + Z * h], 4), 0.12, METAL, 5, col=ORO)
    cima = c + Z * (z + h + R * 0.55)
    for p in cols:
        tubo(m, suave([p + Z * h, p.lerp(cima, 0.5) + Z * (R * 0.3), cima], 4), 0.12, METAL, 5, col=ORO)
    for p, q in zip(ring, ring[1:]):
        A = suave([p + Z * h, p.lerp(cima, 0.5) + Z * (R * 0.3), cima], 4)
        B = suave([q + Z * h, q.lerp(cima, 0.5) + Z * (R * 0.3), cima], 4)
        for j in range(len(A) - 1):
            m.add([A[j], B[j], B[j + 1], A[j + 1]], [(0, 1, 2, 3)], VIDRIO, m.var(MALVA, 0.06), fija=True)
    return cima


def salas_luz(m, c, z, R, h, a0, a1, n):
    """A curved glass front on a deck: honey frames and big windows under an eave (the picture's glowing rooms on the centre
    tree). Nothing painted behind it: the deck it closes is a room one walks (until 2026-12-27, a warm wall stood there)."""
    c = Vector(c)
    for i in range(n):
        b0, b1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        p0, p1 = c + polar(R, b0, z), c + polar(R, b1, z)
        m.add([p0, p1, p1 + Z * h, p0 + Z * h], [(0, 1, 2, 3)], VIDRIO, (0.95, 0.9, 0.8), fija=True)
        tubo(m, [p0, p0 + Z * h], 0.14, COLOR, 5, col=CANTO)
        tubo(m, [p0 + Z * h * 0.62, p1 + Z * h * 0.62], 0.06, COLOR, 4, col=CANTO)
    tubo(m, [c + polar(R, a0 + (a1 - a0) * j / (n * 4), z + h) for j in range(n * 4 + 1)], 0.25, COLOR, 6, col=CANTO)
    tubo(m, [c + polar(R, a1, z), c + polar(R, a1, z + h)], 0.14, COLOR, 5, col=CANTO)
    # the roof: a ring of boards
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        anillo(m, [(R - 2.0, z + h), (R + 0.6, z + h), (R + 0.6, z + h + 0.3), (R - 2.0, z + h + 0.3)], 4 * n, MADERA, (1.0, 0.8, 0.6), a0, a1)


def kiosco(m):
    """The west kiosk (the picture: a small round pavilion with a hipped roof by the west tree)."""
    D = DOMOS["kiosco"]
    c = Vector((*D["c"], 0))
    z, R = D["z"] + PISO_M, D["R"]
    n = 8
    for i in range(n):
        a = TAU * i / n
        if i != 1:  # (the way in from the west deck, two bays wide)
            tubo(m, [c + polar(R, a, z), c + polar(R, a, z + 2.6)], 0.12, COLOR, 5, col=CANTO)
    salas_luz(m, c, z, R - 0.05, 2.6, RAD(90), TAU, 6)
    cubierta_tipo(m, (c.x, c.y), z + 2.9, R + 0.9, patas=0.0, alto=(R + 0.9) * 0.4)  # S09's petal roof
    tubo(m, [c + polar(R + 0.9, TAU * j / 32, z + 2.9) for j in range(33)], 0.08, LUZ, 4, col=DORADO)


def g_centro_alto(m):
    """The centre tree's upper decks and their rooms: a ring of glowing rooms at the main level behind, the arched
    pavilion on its N4 deck with the glass saucer under it, and the small glass dome on top."""
    A = ARBOLES["centro"]
    z, c, R = lob("centro")
    salas_luz(m, c, N2 + PISO_M, R - 0.6, 3.6, RAD(20), RAD(128), 5)
    z3, c3, R3 = lob("centro-3")
    salas_luz(m, c3, N3 + PISO_M, R3 - 0.8, 3.4, RAD(150), RAD(250), 4)
    z4, c4, R4 = lob("centro-4")
    pabellon_arcos(m, c4 + polar(1.5, RAD(200)), N4 + PISO_M, 4.5, 3.6, 7, RAD(120), RAD(330))
    # the glass saucer under N4 (the picture's white bowl under the upper deck)
    with m.con(Matrix.Translation((c4.x, c4.y, 0))):
        torno(m, Vector((0, 0, N4 - 3.2)), [(0.5, 0), (3.5, 0.6), (R4 * 0.85, 2.4), (R4 * 0.9, 2.8)], 24, VIDRIO, (0.95, 0.95, 1.0))
    domo(m, "centro-5")


# ── The groups ───────────────────────────────────────────────────────────────────────────────────────────────────────


def g_arbol(t):
    def g(m):
        arbol_colosal(m, t)
    return g


PENDONES = [("oeste", 250), ("oeste", 290), ("domo-este", 280), ("agua-bajo", 230), ("este", 300)]


def g_nivel(ks):
    def g(m):
        for k, a in PENDONES:
            if k in ks:
                z, c, R = lob(k)
                pendon_violeta(m, c + polar(R + 0.3, RAD(a), z - 0.6), RAD(a))
        for k in ks:
            tablero(m, k)
            soportes(m, k)
            if k in DOMOS and k not in ("kiosco",):
                domo(m, k)
    return g


def g_anfi(m):
    anfiteatro(m)
    soporte_escenario(m)
    anillo_anfi(m)


def anillo_anfi(m):
    """The walk round the amphitheatre's back at the main level, behind the membrane's columns."""
    r0, r1, a0, a1 = ANILLO_ANFI
    c = ANFI
    with m.con(Matrix.Translation((c.x, c.y, 0))):
        n = 60
        for i in range(n):
            b0, b1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            vs = [polar(r, b, N2 + PISO_M) for r, b in ((r0, b0), (r1, b0), (r1, b1), (r0, b1))]
            if all(dentro_lobulo(c + v, N2, margen=-0.0) not in (None, "anillo") for v in vs):
                continue
            m.add(vs, [(0, 1, 2, 3)], MADERA, m.var(SUELO_T, 0.06), fija=True)
            m.add([polar(r, b, N2 - 0.45) for r, b in ((r0, b1), (r1, b1), (r1, b0), (r0, b0))], [(0, 1, 2, 3)], MADERA, (1.0, 0.8, 0.55), fija=True)
    outer = [c + polar(r1, a0 + (a1 - a0) * i / 90) for i in range(91)]
    runs, run = [], []
    for p in outer:
        if not dentro_lobulo(p, N2, sin="anillo", margen=0.2) and not en_puente(p, N2):
            run.append(p)
        elif run:
            runs.append(run)
            run = []
    if run:
        runs.append(run)
    for r in runs:
        if len(r) > 1:
            perfil_borde(m, r, c, N2)
            pretil(m, [p + (c - p).to_2d().normalized().to_3d() * 0.2 + Z * (N2 + PISO_M) for p in r], 4)
            verdor(m, [(p, 0) for p in r], c, N2)
    # pillars under it
    for i in range(7):
        a = a0 + (a1 - a0) * (i + 0.5) / 7
        p = c + polar((r0 + r1) / 2, a)
        z0 = suelo_bajo(p, N2)
        if N2 - z0 > 2.5 and not gradas_en(p):
            pilar(m, p + Z * z0, p + Z * (N2 - 2.5), [c + polar(r1, a + 0.12, N2 - 0.45), c + polar(r1, a - 0.12, N2 - 0.45), c + polar(r0, a, N2 - 0.45)], 0.5)


def g_agua(m):
    lago(m)
    arbol_agua(m)


def g_puentes(m):
    for a, b, w, sube in PUENTES:
        p, q = extremos(a, b)
        # a steep one drops under the deck it leaves: no leafy arches or lantern posts there, they would come up through it
        llano = abs(q.z - p.z) < 0.35 * math.hypot(q.x - p.x, q.y - p.y)
        puente_tipo(m, p, q, w, sube, pergolas=(0.3, 0.68) if llano else (), faroles=llano)


def g_escaleras(m):
    """The flights, each on a pair of living pillars with gold lines (as the arcades)."""
    for a, b in ESCALERAS:
        a, b = Vector(a) + Z * PISO_M, Vector(b) + Z * PISO_M
        with a_medida(m, ESCALA):
            escalera(m, a * ESCALA, b * ESCALA, ANCHO_ESC * ESCALA, cerrada=True)
        for f in (0.35, 0.7):
            q = a.lerp(b, f)
            if q.z - suelo_bajo(q, q.z) > 3:
                z0 = suelo_bajo(q, q.z)
                pilar(m, Vector((q.x, q.y, z0)), Vector((q.x, q.y, q.z - 1.2)), [q - Z * 0.4 + Vector((ANCHO_ESC / 2, 0, 0)), q - Z * 0.4 - Vector((ANCHO_ESC / 2, 0, 0))], 0.45)


def g_kiosco(m):
    kiosco(m)


# ── S09: the roof type (membrane petals, solar panels) and S08: the bridge type ───────────────────────────────────

MEMBRANA = (0.72, 0.66, 0.95)  # S09's pale lilac petals, glowing from inside
SOLAR = (0.07, 0.11, 0.42)     # its dark blue solar panels
TABLON = (0.84, 0.52, 0.3)     # S08's honey boards


def cubierta_tipo(m, c, z, Rx, Ry=None, patas=1.9, alto=2.2, n=8, a0=0.0, verde=True, onda=None):
    """S09's roof: eight membrane petals with gold veins between honey ribs round a gold hub, a curved solar panel
    between each pair of petal tips, the rim beam with its blocks; with patas > 0 it stands on its own legs, an arch
    between each pair and a glowing foot. c is its middle on the floor at z."""
    c, Ry = Vector((c[0], c[1], 0)), Ry or Rx
    zr = z + patas  # the rim
    onda = alto * 0.3 if onda is None else onda  # the rim rises in a wave between each pair of legs (S09's elevations)
    sube = lambda a: onda * math.sin(n * (a - a0) / 2) ** 2
    P = lambda a, s_, dz=0.0: c + Vector((Rx * s_ * math.cos(a), Ry * s_ * math.sin(a), zr + alto * (1 - s_ * s_) ** 0.75 + dz + sube(a) * s_ ** 4))
    b = len(m.nivel)
    paso = TAU / n
    k_ = 14
    for j in range(n):
        a = a0 + paso * j
        # the petal: widest at two thirds of the radius, round at the rim; a puffed shell, peach at the hub, lilac out
        r_ = lambda u: 0.1 + 0.85 * u
        hw = lambda u: 0.25 * math.sin(math.pi * u ** 1.45) ** 0.72  # its half-width on the unit disc
        w_ = lambda u: math.atan2(hw(u), r_(u))  # as a half-angle
        izq = [P(a - w_(i / k_), r_(i / k_), 0.06) for i in range(k_ + 1)]
        der = [P(a + w_(i / k_), r_(i / k_), 0.06) for i in range(k_ + 1)]
        eje = [P(a, r_(i / k_), 0.06 + 0.5 * math.sin(math.pi * i / k_) ** 0.8) for i in range(k_ + 1)]
        tono = lambda i: tuple(c0 + (c1 - c0) * min(1.0, i / k_ * 1.3) for c0, c1 in zip((1.0, 0.7, 0.46), MEMBRANA))
        for i in range(k_):
            for A_, B_ in ((izq, eje), (eje, der)):
                mi0, mi1 = A_[i].lerp(B_[i], 0.5) + Z * 0.16 * math.sin(math.pi * i / k_), A_[i + 1].lerp(B_[i + 1], 0.5) + Z * 0.16 * math.sin(math.pi * (i + 1) / k_)
                m.add([A_[i], mi0, mi1, A_[i + 1]], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, m.var(tono(i), 0.02), fija=True)
                m.add([mi0, B_[i], B_[i + 1], mi1], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, m.var(tono(i), 0.02), fija=True)
        tubo(m, izq + der[::-1][1:], 0.19, COLOR, 6, cerrado=True, col=m.var(CANTO, 0.04))
        tubo(m, [q + Z * 0.17 for q in izq + der[::-1][1:]], 0.03, LUZ, 3, cerrado=True, col=DORADO)  # the rim's glowing line
        if verde:
            for q in (izq[k_ - 3], der[k_ - 3], izq[k_ - 6]):
                mata(m, q + Z * 0.16, (0.3, 0.3, 0.12), 5, 0.26)
        tubo(m, [q + Z * 0.02 for q in eje], 0.022, LUZ, 3, col=DORADO)
        for sg in (-1, 1):  # side veins
            for f0 in (0.3, 0.5, 0.7):
                i0 = round(f0 * k_)
                tubo(m, [eje[i0] + Z * 0.02, (izq if sg < 0 else der)[min(k_, i0 + 3)] + Z * 0.04], 0.014, LUZ, 3, col=DORADO)
        # the rib between this petal and the next, the solar panel on it by the rim
        ar = a + paso / 2
        tubo(m, [P(ar, 0.1 + 0.9 * i / 8, -0.12) for i in range(9)], 0.11, COLOR, 6, col=m.var(CANTO, 0.04))
        s0, s1 = 0.7, 0.97  # the panel fills the gap between the two petals' tips
        g = 4
        hueco = lambda s_: max(0.02, paso / 2 - w_(min(1.0, (s_ - 0.1) / 0.85)) - 0.16 / (max(0.3, s_) * (Rx + Ry) / 2))
        Q = lambda u, v: P(ar + hueco(s0 + (s1 - s0) * u) * (2 * v - 1), s0 + (s1 - s0) * u, 0.08)
        for iu in range(g):
            for iv in range(g):
                m.add([Q(iu / g, iv / g), Q((iu + 1) / g, iv / g), Q((iu + 1) / g, (iv + 1) / g), Q(iu / g, (iv + 1) / g)], [(0, 1, 2, 3), (3, 2, 1, 0)], METAL, m.var(SOLAR, 0.03), fija=True)
        for i in range(g + 1):
            tubo(m, [Q(i / g, v / g) + Z * 0.01 for v in range(g + 1)], 0.012 if 0 < i < g else 0.05, COLOR, 3, col=(0.55, 0.62, 0.85) if 0 < i < g else CANTO)
            tubo(m, [Q(u / g, i / g) + Z * 0.01 for u in range(g + 1)], 0.012 if 0 < i < g else 0.05, COLOR, 3, col=(0.55, 0.62, 0.85) if 0 < i < g else CANTO)
    torno(m, P(0, 0, -0.1), [(0.9, 0), (0.95, 0.12), (0.7, 0.3), (0.45, 0.34), (0.01, 0.36)], 16, METAL, ORO)
    tubo(m, [P(0, 0, 0.26) + polar(0.6, TAU * i / 16) for i in range(16)], 0.05, LUZ, 4, cerrado=True, col=DORADO)
    aro = [c + Vector((Rx * math.cos(TAU * i / 96), Ry * math.sin(TAU * i / 96), zr + sube(TAU * i / 96))) for i in range(96)]
    tubo(m, aro, 0.22, COLOR, 7, cerrado=True, col=m.var(CANTO, 0.04))
    tubo(m, [q - Z * 0.2 + Vector((q.x - c.x, q.y - c.y, 0)).normalized() * 0.12 for q in aro], 0.03, LUZ, 3, cerrado=True, col=DORADO)
    for j in range(n):
        a = a0 + paso * j
        q = c + Vector((Rx * math.cos(a), Ry * math.sin(a), zr))
        fuera = Vector((math.cos(a), math.sin(a), 0))
        caja(m, q, (0.62, 0.62, 0.56), COLOR, m.var(CANTO, 0.04), M=giro(a, q) @ Matrix.Translation(-q))
        caja(m, q + fuera * 0.32, (0.05, 0.36, 0.32), LUZ, DORADO, M=giro(a, q) @ Matrix.Translation(-q))
        if patas <= 0:
            continue
        pie = Vector((q.x, q.y, z))
        _rama(m, [pie, pie + Z * patas * 0.45, q - Z * 0.2], [0.5, 0.36, 0.42], 8, COLOR, m.var(CANTO, 0.05), nivel=(0, 1, 2))
        caja(m, pie + Z * 0.2, (0.95, 0.95, 0.4), COLOR, m.var(CANTO, 0.04), M=giro(a, pie) @ Matrix.Translation(-pie))
        caja(m, pie + Z * 0.5, (0.82, 0.82, 0.14), LUZ, DORADO, M=giro(a, pie) @ Matrix.Translation(-pie))
        a2 = a + paso  # the arch to the next leg, springing from half-way up
        arco = []
        for i in range(13):
            t = a + paso * i / 12
            arco.append(c + Vector((Rx * math.cos(t), Ry * math.sin(t), z + patas * (0.32 + 0.6 * math.sin(math.pi * i / 12) ** 0.6) + sube(t) * 0.9)))
        tubo(m, arco, lambda f: 0.32 - 0.08 * math.sin(math.pi * f), COLOR, 7, col=m.var(CANTO, 0.05))
        tubo(m, [x - Z * 0.16 for x in arco[1:-1]], 0.025, LUZ, 3, col=DORADO)
        if verde:
            mid = c + Vector((Rx * math.cos(a + paso / 2), Ry * math.sin(a + paso / 2), zr - 0.25 + onda * 0.8))
            for dx in (-0.3, 0.3):
                colgante(m, mid + Vector((-math.sin(a), math.cos(a), 0)) * dx, m.rng.uniform(0.9, 1.8), 0.5, Vector((math.cos(a + paso / 2), math.sin(a + paso / 2), 0)))
    nivelar(m, b, (0, 1, 2))


def baranda_arcos(m, pts, alto=0.95, cada=3, faroles=True):
    """S08's railing: a kerb, a run of little arches under a thick honey rail with a gold line, a lantern post every few."""
    with a_medida(m, ESCALA):
        _baranda_real(m, [p * ESCALA for p in pts], alto, cada, faroles)


def _baranda_real(m, pts, alto, cada, faroles):
    tubo(m, [q + Z * alto for q in pts], 0.13, COLOR, 6, col=CANTO)
    tubo(m, [q + Z * (alto + 0.13) for q in pts], 0.03, LUZ, 3, col=DORADO)
    tubo(m, [q + Z * 0.14 for q in pts], 0.13, COLOR, 5, col=CANTO)
    for i, (a, b_) in enumerate(zip(pts, pts[1:] + [None])):
        if faroles and (i % cada == 0 or b_ is None):
            caja(m, a + Z * 0.62, (0.46, 0.46, 1.24), COLOR, m.var(CANTO, 0.04))
            caja(m, a + Z * 1.27, (0.56, 0.56, 0.1), COLOR, CANTO)
            caja(m, a + Z * 1.56, (0.46, 0.46, 0.5), LUZ, (1.0, 0.86, 0.42))
            for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                caja(m, a + Vector((dx * 0.2, dy * 0.2, 1.56)), (0.07, 0.07, 0.52), COLOR, CANTO)
            caja(m, a + Z * 1.86, (0.56, 0.56, 0.12), COLOR, CANTO)
        else:
            tubo(m, [a + Z * 0.14, a + Z * alto], 0.06, COLOR, 4, col=CANTO)
        if b_ is not None:
            tubo(m, [a.lerp(b_, k / 6) + Z * (0.24 + 0.52 * math.sin(math.pi * k / 6) ** 0.8) for k in range(7)], 0.06, COLOR, 4, col=CANTO)


def pergola_paso(m, c, lado, u, w, alto=2.9):
    """A leafy arch over a walk (S08): two honey hoops across it joined by rails, leaves on top and wisteria hanging."""
    for du in (-0.9, 0.0, 0.9):
        aro = [c + u * du + lado * (w / 2 * math.cos(math.pi * i / 12)) + Z * (1.2 + (alto - 1.2) * math.sin(math.pi * i / 12) ** 0.7) for i in range(13)]
        aro = [c + u * du + lado * (w / 2)] + aro + [c + u * du - lado * (w / 2)]
        tubo(m, aro, 0.1, COLOR, 6, col=m.var(CANTO, 0.04))
        for q in aro[3:12:2]:
            mata(m, q + Z * 0.12, (0.45, 0.45, 0.24), 7, 0.5)
        for q in aro[4:11:2]:
            for j in range(6):
                ramo(m, q - Z * (0.25 + 0.25 * j) + Vector((m.rng.uniform(-0.1, 0.1), m.rng.uniform(-0.1, 0.1), 0)), (m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.2), 0.34 * (1 - 0.12 * j), mat=GLICINA)
    for f in (0.3, 0.5, 0.7):
        q = c + lado * (w / 2 * math.cos(math.pi * f)) + Z * (1.2 + (alto - 1.2) * math.sin(math.pi * f) ** 0.7)
        tubo(m, [q - u * 1.25, q + u * 1.25], 0.07, COLOR, 4, col=CANTO)
        for k in range(2):
            mata(m, q + u * (-0.45 + 0.9 * k) + Z * 0.1, (0.4, 0.4, 0.22), 5, 0.5)


def puente_tipo(m, p, q, w, sube, pilas=2, bajo=None, pergolas=(0.3, 0.68), ese=0.0, faroles=True):
    """S08's bridge from p to q: boards across between two honey girders with a gold line, the arched railing with its
    lantern posts, leafy arches over the walk, and under it tree piers (pilas) that open in a Y, an arch rib from pier to
    pier; bajo, the ground the piers stand on (None: no piers, one arch from end to end); ese, an S-sway in plan;
    faroles, the railing's lantern posts (off where the bridge runs under a deck)."""
    d = q - p
    u = Vector((d.x, d.y, 0)).normalized()
    lado = Vector((-u.y, u.x, 0))
    n = max(12, round(d.length / 0.42))
    P = lambda f: p.lerp(q, f) + Z * (math.sin(math.pi * f) * sube) + lado * (ese * math.sin(TAU * f))
    b = len(m.nivel)
    for i in range(n):
        a, b_ = P(i / n), P((i + 1) / n)
        m.add([a - lado * w / 2, b_ - lado * w / 2, b_ + lado * w / 2, a + lado * w / 2], [(0, 1, 2, 3)], COLOR, m.var(TABLON if i % 2 else tuple(x * 0.84 for x in TABLON), 0.05), fija=True)  # a board across
        m.add([a + lado * w / 2 - Z * 0.3, b_ + lado * w / 2 - Z * 0.3, b_ - lado * w / 2 - Z * 0.3, a - lado * w / 2 - Z * 0.3], [(0, 1, 2, 3)], COLOR, (0.62, 0.38, 0.18), fija=True)
    cortes = [i / (pilas + 1) for i in range(pilas + 2)] if bajo is not None else [0.0, 1.0]
    for sg in (-1, 1):
        pts = [P(i / n) + lado * sg * (w / 2) for i in range(n + 1)]
        tubo(m, [x - Z * 0.22 for x in pts], 0.3, COLOR, 7, col=m.var(CANTO, 0.04))
        tubo(m, [x - Z * 0.3 + lado * sg * 0.29 for x in pts], 0.035, LUZ, 3, col=DORADO)
        baranda_arcos(m, [x - lado * sg * 0.12 for x in pts[::3]], faroles=faroles)
        for f0, f1 in zip(cortes, cortes[1:]):  # the arch rib of each span and its spandrel
            hondo = min(0.8 * (f1 - f0) * d.length / 2, 3.2 if bajo is None else (p.z - bajo) * 0.78)
            rib = [P(f0 + (f1 - f0) * k / 12) + lado * sg * (w / 2 - 0.1) - Z * (0.4 + hondo * abs(2 * k / 12 - 1) ** 2.0) for k in range(13)]
            tubo(m, rib, lambda f: 0.26 + 0.16 * abs(2 * f - 1), COLOR, 7, col=m.var((0.8, 0.5, 0.2), 0.05))
            tubo(m, [x - Z * 0.24 + lado * sg * 0.16 for x in rib[1:-1]], 0.05, LUZ, 4, col=DORADO)
            for k in (2, 4, 8, 10):
                mata(m, rib[k] + lado * sg * 0.3 + Z * 0.12, (0.3, 0.2, 0.14), 5, 0.3)
            for k in range(12):
                a, b_ = rib[k], rib[k + 1]
                ta, tb = P(f0 + (f1 - f0) * k / 12) + lado * sg * (w / 2 - 0.1) - Z * 0.3, P(f0 + (f1 - f0) * (k + 1) / 12) + lado * sg * (w / 2 - 0.1) - Z * 0.3
                m.add([a, b_, tb, ta], [(0, 1, 2, 3), (3, 2, 1, 0)], COLOR, m.var((0.8, 0.5, 0.22), 0.05), fija=True)
    if bajo is not None:
        for f in cortes:  # the tree piers, and one at each landing
            top = P(f) - Z * 0.4
            hondo = min(0.8 * (cortes[1] - cortes[0]) * d.length / 2, (p.z - bajo) * 0.78)
            cruz = top - Z * hondo
            pie = Vector((top.x, top.y, bajo))
            _rama(m, [pie, pie.lerp(cruz, 0.5), cruz + Z * 0.3], [1.05, 0.72, 0.95], 12, COLOR, m.var((0.82, 0.53, 0.24), 0.05), lobulos=4, hondo=0.08, nivel=(0, 1, 2))
            caja(m, pie + Z * 0.25, (2.0, 2.0, 0.5), COLOR, m.var(CANTO, 0.04), M=giro(math.atan2(u.y, u.x), pie) @ Matrix.Translation(-pie))
            tubo(m, [pie + polar(1.06, TAU * i / 16, 0.55) for i in range(16)], 0.06, LUZ, 4, cerrado=True, col=DORADO)
            for sg in (-1, 1):
                _rama(m, [cruz - Z * 0.3, cruz + lado * sg * (w / 3) + Z * hondo * 0.45, top + lado * sg * (w / 2 - 0.1)], [0.6, 0.45, 0.36], 8, COLOR, m.var(CANTO, 0.05), nivel=(0, 1, 2))
            _rama(m, [cruz - Z * 0.3, cruz.lerp(top, 0.5), top], [0.5, 0.4, 0.34], 8, COLOR, m.var(CANTO, 0.05), nivel=(0, 1, 2))  # the fan's middle limb
            for k in range(5):
                mata(m, cruz + polar(0.75, TAU * k / 5, m.rng.uniform(0.2, hondo * 0.6)), (0.3, 0.3, 0.2), 5, 0.3)
            tubo(m, [pie + Z * 0.6 - lado * 0.55, cruz - lado * 0.45], 0.035, LUZ, 3, col=DORADO)
            musgo = cruz.lerp(pie, 0.4)
            for k in range(6):
                ramo(m, musgo + polar(0.55, TAU * k / 6, m.rng.uniform(-0.6, 0.6)), polar(1, TAU * k / 6, 0.2), 0.6, mat=HIEDRA)
    for f0, f1 in zip(cortes, cortes[1:]):  # the X braces under each span (S08 «vista inferior»)
        for sg in (-1, 1):
            tubo(m, [P(f0 + (f1 - f0) * 0.08) + lado * sg * (w / 2 - 0.2) - Z * 0.5, P((f0 + f1) / 2) - Z * 0.45, P(f1 - (f1 - f0) * 0.08) - lado * sg * (w / 2 - 0.2) - Z * 0.5], 0.34, COLOR, 7, col=m.var((0.9, 0.62, 0.3), 0.05))
    for f in pergolas:
        pergola_paso(m, P(f), lado, u, w - 0.2, 2.7)
    for f in (0.02, 0.98):  # planters at both landings: a honey box of leaves and purple flowers
        for sg in (-1, 1):  # (their own name: P goes on needing q, the far end)
            jd = P(f) + lado * sg * (w / 2 + 0.55)
            caja(m, jd + Z * 0.22, (1.0, 0.8, 0.44), COLOR, m.var(CANTO, 0.04), M=giro(math.atan2(u.y, u.x), jd) @ Matrix.Translation(-jd))
            mata(m, jd + Z * 0.5, (0.55, 0.45, 0.4), 10, 0.6)
            for k in range(5):
                ramo(m, jd + Vector((m.rng.uniform(-0.35, 0.35), m.rng.uniform(-0.3, 0.3), 0.75)), (m.rng.uniform(-0.4, 0.4), m.rng.uniform(-0.4, 0.4), 1), 0.3, mat=GLICINA)
    nivelar(m, b, (0, 1, 2))


def g_tipo_cubierta(m):
    cubierta_tipo(m, (0, 0), 0.0, 6.2, 5.0)


def g_tipo_puente(m):
    p, q = Vector((-11.0, 0, 3.4)), Vector((11.0, 0, 3.4))
    puente_tipo(m, p, q, 3.0, 0.3, bajo=0.0, ese=0.85)
    for e, sg in ((p, -1), (q, 1)):  # a piece of deck at each end
        c = e + Vector((sg * 4.0, 0, 0))
        torno(m, c - Z * 0.5, [(0.01, 0), (4.2, 0), (4.3, 0.2), (4.3, 0.5), (0.01, 0.5)], 40, COLOR, m.var(TABLON, 0.05))
        tubo(m, [c + polar(4.3, TAU * i / 48, -0.15) for i in range(48)], 0.26, COLOR, 6, cerrado=True, col=CANTO)


# the sheets' types on their own (not part of the building's export): for `vistas`
TIPOS = {"tipo-cubierta": g_tipo_cubierta, "tipo-puente": g_tipo_puente}


GRUPOS = {
    "arbolOeste": (g_arbol("oeste"), (-34, 11, 20)),
    "arbolCentro": (g_arbol("centro"), (-3.5, 20, 24)),
    "arbolEste": (g_arbol("este"), (31, 10, 20)),
    "agua": (g_agua, (-20, 0, 18)),
    "principal": (g_nivel(["oeste", "kiosco", "agua", "plaza", "centro", "este", "domo-este"]), (0, 4, N2)),
    "bajo": (g_nivel(["agua-bajo", "paso-bajo", "paso-bajo2", "escenario", "atras-oeste", "atras-este"]), (2, 4, N1)),
    "anfiteatro": (g_anfi, (14, -7, 16)),
    "alto": (g_nivel(["centro-3", "este-3", "centro-4", "centro-5"]), (0, 18, 25)),
    "salas": (g_centro_alto, (-4, 18, 24)),
    "kiosco": (g_kiosco, (-39, -0.5, 18)),
    "puentes": (g_puentes, (18, 10, 19)),
    "escaleras": (g_escaleras, (-4, -8, 12)),
}


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    (TIPOS[grupo] if grupo in TIPOS else GRUPOS[grupo][0])(m)
    return m


# ── The sheets' views ────────────────────────────────────────────────────────────────────────────────────────────────

ESC = 0.15  # metres per pixel of vistas.jpg
VISTAS = {
    # sheet, looking towards, its crop (sheet px), centre (m) — ortho views at the sheet's own scale; or "persp", crop,
    # target, eye, lens (the original picture)
    "frontal": ("vistas", (0, -1, 0), (0, 0, 724, 310), (0.0, 0.0, (293 - 155) * ESC)),
    "posterior": ("vistas", (0, 1, 0), (724, 0, 1448, 310), (0.0, 0.0, (293 - 155) * ESC)),
    "superior": ("vistas", (0, 0, 1), (0, 700, 724, 1060), (0.0, 0.0, 0.0)),
    "original": ("original", "persp", (0, 0, 1672, 941), (1.0, 3.0, 17.0), (22.0, -88.0, 36.0), 30),
    # S09 and S08, the types on their own (groups tipo-cubierta, tipo-puente): the last number is the metres across the
    # crop's longer side
    "cubierta-iso": ("S09", (-0.28, -1, 0.62), (5, 58, 705, 588), (0.0, 0.0, 2.0), 13.4),
    "cubierta-planta": ("S09", (0, 0, 1), (712, 58, 1110, 328), (0.0, 0.0, 0.0), 14.6),
    "cubierta-inferior": ("S09", (0, -0.8, -1), (1118, 58, 1532, 328), (0.0, 0.0, 2.2), 14.0),
    "cubierta-frontal": ("S09", (0, -1, 0), (5, 598, 412, 785), (0.0, 0.0, 2.3), 13.6),
    "cubierta-posterior": ("S09", (0, 1, 0), (420, 598, 828, 785), (0.0, 0.0, 2.3), 13.6),
    "cubierta-izquierda": ("S09", (-1, 0, 0), (835, 598, 1178, 785), (0.0, 0.0, 2.3), 12.6),
    "cubierta-derecha": ("S09", (1, 0, 0), (1185, 598, 1532, 785), (0.0, 0.0, 2.3), 12.6),
    "puente-iso": ("S08", (-0.75, -1, 0.5), (5, 58, 1000, 492), (0.0, 0.0, 2.4), 21.0),
    "puente-frontal": ("S08", (0, -1, 0), (40, 562, 490, 670), (0.0, 0.0, 3.0), 24.5),
    "puente-posterior": ("S08", (0, 1, 0), (552, 562, 1002, 670), (0.0, 0.0, 3.0), 24.5),
    "puente-izquierda": ("S08", (-1, 0, 0), (72, 698, 228, 832), (0.0, 0.0, 3.1), 7.4, (893.0, 898.0)),
    "puente-derecha": ("S08", (1, 0, 0), (284, 698, 440, 832), (0.0, 0.0, 3.1), 7.4, (893.0, 898.0)),
    "puente-planta": ("S08", (0, 0, 1), (468, 704, 738, 822), (0.0, 0.0, 0.0), 24.0),
    "puente-inferior": ("S08", (0, 0, -1), (758, 704, 1028, 826), (0.0, 0.0, 0.0), 24.0),
}


def cielo_y_suelo():
    """A pale studio ground and sky, as the sheets are drawn (white backgrounds)."""
    s = bpy.context.scene
    s.render.film_transparent = True  # `par` lays the render over white: the sky's light can then be warm and low
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.9, 0.76, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("CIELO_E", "0.5"))
    me = bpy.data.meshes.new("suelo")
    me.from_pydata([(-2000, -2000, 0), (2000, -2000, 0), (2000, 2000, 0), (-2000, 2000, 0)], [], [(0, 1, 2, 3)])
    mt = bpy.data.materials.new("estudio")
    mt.use_nodes = True
    mt.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.95, 0.94, 0.94, 1)
    mt.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1)
    mt.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.55
    me.materials.append(mt)
    s.collection.objects.link(bpy.data.objects.new("suelo", me))
    sol = bpy.data.objects.get("sol")
    if sol:
        sol.rotation_euler = Vector((-0.3, 0.6, -0.75)).to_track_quat("-Z", "Y").to_euler()
        sol.data.energy, sol.data.color = float(os.environ.get("SOL_E", "3.6")), (1.0, 0.84, 0.6)  # the picture's golden light


def par(salida, lamina, caja, ren, alto=620):
    """One view, one image: the sheet's crop above, the render below, the same size and framing."""
    from PIL import Image
    a = Image.open(lamina).convert("RGB").crop(caja)
    b = Image.open(ren).convert("RGBA")
    blanco = Image.new("RGBA", b.size, (255, 255, 255, 255))
    b = Image.alpha_composite(blanco, b).convert("RGB")
    w = round(a.width * alto / a.height)
    a, b = a.resize((w, alto)), b.resize((w, alto))
    vertical = w > alto * 1.2
    out = Image.new("RGB", (w, alto * 2 + 10) if vertical else (w * 2 + 10, alto), (255, 255, 255))
    out.paste(a, (0, 0))
    out.paste(b, (0, alto + 10) if vertical else (w + 10, 0))
    out.save(salida, quality=88)


def foto_vista(ruta, v, px):
    s = bpy.context.scene
    cam = s.camera
    hoja, hacia, caja, centro, *ojo = VISTAS[v]
    cam.data.clip_start, cam.data.clip_end = 0.5, 3000
    w, h = caja[2] - caja[0], caja[3] - caja[1]
    s.render.resolution_y, s.render.resolution_x = px, round(px * w / h)
    c = Vector(centro)
    if hacia == "persp":
        cam.data.type, cam.data.lens, cam.location = "PERSP", ojo[1], Vector(ojo[0])
        cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    else:
        d = Vector(hacia)
        d = d.normalized()
        cam.data.type, cam.data.ortho_scale = "ORTHO", ojo[0] if ojo else max(w, h) * ESC
        if len(ojo) > 1:  # only a slice of the model (an end view)
            cam.data.clip_start, cam.data.clip_end = ojo[1]
        cam.location = c + d * 900
        cam.rotation_euler = (0, 0, 0) if d.z > 0.9 else (math.pi, 0, 0) if d.z < -0.9 else (-d).to_track_quat("-Z", "Y").to_euler()
    piso = bpy.data.objects.get("suelo")
    if piso:
        piso.hide_render = hacia != "persp" and Vector(hacia).z < -0.2  # from below, the studio ground would hide it all
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)
    return hoja, caja


# ── The game's plan: where one walks (read off the meshes) ───────────────────────────────────────────────────────────


def escribir_plano(ruta, mallas):
    """data/convivencia-plano.ts: every lobe as a round floor, the bridges, the flights, the plain under it, the trunks."""
    P = puntos_de(mallas, 40 * ESCALA)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    met = lambda *v: num(*(x * ESCALA for x in v))
    L = ["// Generado por tools/blender/centro_convivencia.py al exportar el modelo: no se edita a mano. Metros del plano del",
         "// modelo (x al este, y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "/** Cuántas veces más grande que en su script (las medidas de sus láminas): todo menos muebles, barandillas y escalones. */",
         f"export const ESCALA_CONVIVENCIA = {ESCALA:g};", "", "export const PLANO_CONVIVENCIA = {", f"  celda: {CELDA},", "  pisos: ["]
    r0, r1, a0, a1 = ANILLO_ANFI
    L.append(f'    {{ id: "anillo", bx: {met(ANFI.x)}, by: {met(ANFI.y)}, r: {met(r1)}, z: {met(N2 + PISO_M)}, hueco: {met(r0)}, corte: [0, 99, {num(a1)}, {num(a0 + TAU)}], ocupado: "{ocupado(P, ANFI.x * ESCALA, ANFI.y * ESCALA, r1 * ESCALA, N2 * ESCALA, CELDA)}" }},')
    for k, (z, c, R_) in LOBULOS.items():
        L.append(f'    {{ id: "{k}", bx: {met(c[0])}, by: {met(c[1])}, r: {met(R_)}, z: {met(z + PISO_M)}, hueco: 0, ocupado: "{ocupado(P, c[0] * ESCALA, c[1] * ESCALA, R_ * ESCALA, z * ESCALA, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for a_, b_, w, sube in PUENTES:
        a, b = extremos(a_, b_)
        L.append(f"    {{ p: [{met(a.x, a.y, a.z)}], q: [{met(b.x, b.y, b.z)}], ancho: {met(w)}, cae: {met(-sube)} }},")
    L += ["  ],", "  caracoles: [],", "  sendas: ["]
    for i, (a, b) in enumerate(ESCALERAS):
        L.append(f'    {{ id: "escalera-{i + 1}", ancho: {met(ANCHO_ESC)}, pts: [[{met(a[0], a[1], a[2] + PISO_M)}], [{met(b[0], b[1], b[2] + PISO_M)}]] }},')
    RS, cs = 60 * ESCALA, 0.5 * ESCALA
    L += ["  ],", f'  suelo: {{ r: {num(RS)}, celda: {num(cs)}, ocupado: "{ocupado(P, 0, 0, RS, 0, cs)}" }},', "  troncos: ["]
    for t, A in ARBOLES.items():
        L.append(f"    [{met(*A['c'], A['raiz'])}], // {t}")
    L.append(f"    [{met(*AGUA_C, 3)}], // el árbol de agua")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_CONVIVENCIA = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {met(c[0])}, by: {met(c[1])}, z: {met(c[2])} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta))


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
            ruta = os.path.join(salida, v + ".png")
            hoja, caja = foto_vista(ruta, v, int(os.environ.get("PX", "560")))
            par(os.path.join(salida, v + "-comparacion.jpg"), os.path.join(DIR, hoja + ".jpg"), caja, ruta)
            print("VISTA", v, flush=True)
