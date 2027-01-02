# SAB-006 «Centro de Alimentación»: three living fruit trees in a triangle carrying the kitchens, the school, the stores and
# the greenhouses, under a membrane roof with four solar leaves and the great apple; before it, the lake where the Mini
# Comandante BIO-001's water falls. Modelled after Berón's package (SAB-006_Paquete_Blender), whose «Plantilla 00 V0.3»
# rules: its hero view first, then its elevations; the measures are orientative («la imagen manda»).
#
#   blender -b --factory-startup --python tools/blender/sab006.py -- vistas <out dir> [hero,frontal,...] [grupos]
#   ... -- exportar public/modelos/sab-006.glb.gz src/modules/lengai/data/sab006-grupos.ts
#
# Metres; +x east, +y north, the front (the apple, the lake) to the south. The rooms are another scene: sab006_salas.py.
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *  # noqa: F401,F403
from mathutils.bvhtree import BVHTree

PAQUETE = os.environ.get("SAB006", r"C:\Users\Blein\Documents\sabana-modelo-3d\sab006-trabajo\paquete")
PLANTILLA = os.path.join(PAQUETE, "Referencias", "00")


def _nuevo(nombre, hacer, rough, metal, emis, plano, tile, alfa=None):
    if nombre not in DEF_MAT:
        DEF_MAT[nombre] = (hacer, rough, metal, emis, plano)
        MATS.append(nombre)
    i = MATS.index(nombre)
    TILE[i] = tile
    if alfa is not None:
        ALFA[nombre] = alfa
    return i


def losa_tex():
    """The decks' floor: pale beige tiles, their joints a thin gold line."""
    n, k = TEX, 8
    yy, xx = np.mgrid[0:n, 0:n] / n
    fu, fv = (xx * k) % 1, (yy * k) % 1
    junta = (fu < 0.045) | (fv < 0.045)
    tinte = np.random.default_rng(61).uniform(0.95, 1.04, (k, k))
    col = c255(224, 196, 150)[None, None, :] * tinte[(yy * k).astype(int) % k, (xx * k).astype(int) % k][..., None]
    col[junta] = c255(204, 164, 104)
    return np.clip(col, 0, 1), normal_de(np.where(junta, -1.0, 0.0), 1.5)


def solar_tex():
    """A solar leaf's cells: deep blue glass, lighter towards each cell's heart, fine dark joints."""
    n, k = TEX, 6
    yy, xx = np.mgrid[0:n, 0:n] / n
    fu, fv = (xx * k) % 1, (yy * k) % 1
    borde = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv))
    luz = np.clip(borde / 0.5, 0, 1) ** 0.6
    col = lerp(np.broadcast_to(c255(34, 58, 190), (n, n, 3)), c255(92, 128, 255), luz)
    col = col * (1 + 0.06 * pnoise(n, 6, 6, 1, 71))[..., None]
    col[borde < 0.03] = c255(22, 34, 120)
    return np.clip(col, 0, 1), normal_de(np.where(borde < 0.03, -1.0, 0.0), 1.0)


def manzano_tex():
    """A rosette of the apple trees (the hero view, enlarged): long pointed leaves that spread from one heart, dark ones
    under, bright yellow-green ones over, each with its midrib and its lit tip (round 36; they were leaves strewn at random)."""
    n = 256
    Y, X = np.mgrid[0:n, 0:n]
    X, Y = X / n * 2 - 1, 1 - Y / n * 2
    rng = np.random.default_rng(77)
    col, alfa = np.zeros((n, n, 3)) + c255(46, 86, 20), np.zeros((n, n))
    for cuantas, l0, l1, ancho, k in ((11, 0.86, 0.99, 0.15, 0.1), (10, 0.76, 0.92, 0.145, 0.45), (8, 0.55, 0.72, 0.135, 0.75), (5, 0.3, 0.45, 0.11, 1.0)):
        a0 = rng.random() * TAU
        for i in range(cuantas):
            g, largo = a0 + TAU * (i + rng.uniform(-0.2, 0.2)) / cuantas, rng.uniform(l0, l1)
            u, w = X * math.cos(g) + Y * math.sin(g), -X * math.sin(g) + Y * math.cos(g)
            w = w - 0.1 * rng.uniform(-1, 1) * np.clip(u, 0, 1) ** 2  # a little bent
            t = np.clip(u / largo, 0, 1)
            medio = ancho * np.sin(np.pi * t ** 0.8) ** 0.85
            dentro_ = (u > 0) & (u < largo) & (np.abs(w) < medio)
            hoja = lerp(c255(68, 132, 26), c255(208, 234, 64), np.full((n, n), k * rng.uniform(0.75, 1.0))) * (0.62 + 0.5 * t)[..., None]
            hoja = np.where((np.abs(w) < 0.011)[..., None], hoja * 1.25 + 0.05, hoja)
            hoja = hoja * (1 - 0.45 * np.clip(np.abs(w) / (medio + 1e-6), 0, 1) ** 4)[..., None]
            col, alfa = np.where(dentro_[..., None], hoja, col), np.where(dentro_, 1.0, alfa)
    return np.clip(col, 0, 1), None, alfa


def oro_tex():
    """The gilded living wood, to be tinted by each part's own gold: a pale grain along v, long light streaks, a few
    darker rings where a limb was. Its grain runs along u: along a tube, as the kit winds them."""
    n = 256
    veta, fina = pnoise(n, 1.8, 26, 1.1, 81), pnoise(n, 4, 110, 1.0, 82)
    nudo = np.clip(1 - voronoi(n, 5, 83)[0] / 0.05, 0, 1)
    k = 0.62 + 0.26 * veta + 0.08 * fina - 0.2 * nudo
    col = lerp(np.broadcast_to(c255(176, 146, 108), (n, n, 3)), c255(255, 253, 244), k + 0.1)
    return np.clip(col, 0, 1), normal_de(0.3 * veta + 0.12 * fina - 0.4 * nudo, 0.5)


def acero_tex():
    """Brushed steel, to be tinted: fine streaks along u, slow clouds of light, a faint scuff here and there."""
    n = 256
    raya, nube = pnoise(n, 2.0, 90, 1.0, 85), pnoise(n, 4, 4, 1.3, 86)
    roce = np.clip((pnoise(n, 3.0, 40, 1.2, 87) - 0.55) * 5, 0, 1)
    k = 0.72 + 0.2 * raya + 0.2 * nube
    col = lerp(np.broadcast_to(c255(140, 146, 160), (n, n, 3)), c255(226, 227, 233), k)
    col = lerp(col, c255(150, 156, 170), 0.5 * roce)
    return np.clip(col, 0, 1), None  # (no relief: eleven rooms carry it, and it would not be seen)


def membrana_tex():
    """The membrane's skin: mother-of-pearl between blue, white and rose, webbed with fine gold veins in uneven cells
    (the hero view: «membrana» as an insect's wing, not an umbrella)."""
    n = TEX
    d1, d2, idx = voronoi(n, 46, 91)
    vena = np.clip(1 - (d2 - d1) / 0.018, 0, 1)
    a, b = pnoise(n, 3, 3, 1.3, 92), pnoise(n, 5, 5, 1.2, 93)
    col = lerp(np.broadcast_to(c255(96, 160, 255), (n, n, 3)), c255(226, 240, 255), 0.18 + 0.6 * a)
    col = lerp(col, c255(250, 206, 236), np.clip(0.4 * b, 0, 1))
    col = col * (0.94 + 0.1 * (idx % 5) / 4)[..., None]
    col = lerp(col, c255(236, 150, 30), vena)
    return np.clip(col, 0, 1), normal_de(0.6 * vena, 1.5)


def laguna_tex():
    """The lake: deep blue with pale ripples crossing, brighter where they meet."""
    n = 256
    yy, xx = np.mgrid[0:n, 0:n] / n
    onda = np.sin(TAU * (3 * xx + 1.2 * pnoise(n, 3, 3, 1.2, 95))) * np.sin(TAU * (3 * yy + 1.2 * pnoise(n, 3, 3, 1.2, 96)))
    cresta = np.clip((np.abs(onda) < 0.1) * 1.0 - 0.0, 0, 1) * np.clip(0.5 + pnoise(n, 6, 6, 1.1, 97), 0, 1)
    col = lerp(np.broadcast_to(c255(6, 70, 190), (n, n, 3)), c255(40, 150, 255), 0.5 + 0.5 * onda)
    col = lerp(col, c255(200, 240, 255), 0.75 * cresta)
    return np.clip(col, 0, 1), normal_de(0.4 * onda, 1.5)


MANZANO = _nuevo("manzano", manzano_tex, 0.7, 0, 0, None, 1.0)
ORO = _nuevo("oro", oro_tex, 0.3, 0, 0, None, 1.4)  # the gilded living wood of every frame, post and rim
ESMALTE = _nuevo("esmalte", None, 0.12, 0, 0, (1, 1, 1), 1.0)  # the apples' gloss
LOSA = _nuevo("losa", losa_tex, 0.55, 0, 0, None, 6.0)
SOLAR = _nuevo("solar", solar_tex, 0.18, 0, 0.25, (0.1, 0.2, 0.9), 3.0)
MEMBRANA = _nuevo("membrana", membrana_tex, 0.3, 0, 0, None, 1.0, alfa=0.84)
AGUAVIVA = _nuevo("aguaviva", None, 0.45, 0, 0.5, (0.012, 0.2, 0.8), 1.0)  # the Mini Comandante's blue water, aglow
ACERO = _nuevo("acero", acero_tex, 0.35, 0.3, 0, None, 1.6)
LAGUNA = _nuevo("laguna", laguna_tex, 0.5, 0, 0.3, (0.01, 0.12, 0.5), 9.0)  # the lake's own blue
CASCADA = _nuevo("cascada", None, 0.4, 0, 0.6, (0.06, 0.42, 0.9), 1.0)  # the falling water: lighter than the lake
ORO_C, ORO_O, CREMA_C = (0.86, 0.58, 0.07), (0.52, 0.3, 0.04), (0.97, 0.86, 0.62)
TILE.setdefault(COLOR, 1.0)  # (round 38) plain colour on a limb: the pale strands of the roots
ROJO, AMARILLO, VERDE = (0.86, 0.05, 0.04), (0.98, 0.7, 0.08), (0.2, 0.72, 0.1)
ORO_MARCO = (1.0, 0.74, 0.14)  # (round 33) the apple's frame: the sheets' bright yellow gold, where the rest is a warmer wood
TRONCO = (1.0, 0.78, 0.42)  # the pale bark warmed to the sheet's golden brown

# How much larger than it is drawn here the building stands, all but its furniture, railings and steps: so much that every
# piece of its rooms fits on its deck with two metres to pass (salas_en_sitio.py; docs/design/reglas.md §2.15).
ESCALA = 2.0
UNO = 1 / ESCALA  # a real metre, as drawn here

# ── The measures (read off the plantilla's hero and front views) ─────────────────────────────────────────────────────

# The front view (orthographic) gives the widths and heights at 0,079 m/px of its 760-px crop: the side trunks 60 m apart,
# the decks' rims 43 m from the middle, N0 at 16,6 m, N1 at 26 m, the side crowns' tops at 46,6 m, the middle one's at
# 55,7 m, the apple 17,4 x 15,8 m with its heart at 24,9 m and its frame's foot at 14,6 m.
N0, N1, N2, N3 = 16.6, 26.0, 31.5, 36.5  # the three decks, and the great greenhouses' own
ARBOLES = {  # where, the trunk's waist radius, where it forks, its crown's centre and radii, leaves, fruit
    "A": dict(c=(0, 25), r=5.0, horca=40.5, copa=(0, 26, 51.5), rc=(21, 17.5, 8.2), hojas=900, frutos=60),
    "B": dict(c=(-30, -8), r=4.8, horca=29, copa=(-35.5, -5, 41.3), rc=(20, 17, 8.4), hojas=820, frutos=54),
    "C": dict(c=(30, -8), r=4.8, horca=29, copa=(35.5, -5, 41.3), rc=(20, 17, 8.4), hojas=820, frutos=54),
}
LOBULOS = {"A": (15.0, 12.0), "B": (19.0, 15.0), "C": (19.0, 15.0)}  # each tree's decks: N0's and N1's radius
SALON = (0.0, 1.0)  # the central hall's centre; its decks:
R_SALON0, R_SALON1 = 11.0, 9.0
HUECO_SALON = 4.0  # the well of its winding stairs, through both decks
R_ALTO = 15.5  # the high terrace round the back trunk
PUENTES, SENDAS, CARACOLES = [], [], []  # what the builders lay to walk on, for the plan (escribir_grupos)
# Each greenhouse's centre, deck and dome, and its deck's height (the front view: two domes either side of the middle
# trunk, their tops at 42 m; the hero view: the western one the greater, 16 m across)
INVERNADEROS = {"centroO": ((-20, 10), 8.8, 7.0, N1, 4.8), "centroE": ((20, 10), 8.8, 7.0, N1, 4.8), "B": ((-20, -7), 8.2, 5.4, N2, 4.6), "C": ((20, -7), 8.2, 5.4, N2, 4.6),
                "altoO": ((-12.0, 17.2), 9.0, 7.6, N3, 5.4), "altoE": ((10.95, 20.75), 6.3, 5.6, N3, 5.2)}  # (the hero view rules: the western one, 15 m across; each on its own ring of deck, which joins the high terrace; domes and rings clear of the back trunk, 5,1 m of it there)
TAMBOR = {"centroO": 2.6, "centroE": 2.6, "altoO": 1.6}  # the great ones stand on a glazed drum (the rear view, the hero view)
SUBIDA_A, SUBIDA_R = math.radians(160), 3.0  # the winding stair up to the high terrace: its angle from the back trunk, its radius
MIRADOR = ((0.0, -17.6), 7.0, 6.0)  # the front terrace under the membrane (the side views, the view from below): centre, N0's and N1's radius
# (Round 35, Berón: the Mini Comandante behind the apple had no crown.) The side views and the sections A-A and B-B draw a
# whole tree of water under the membrane, which stands out before the decks like a shell with the apple on its rim: the
# roof's front and the apple stand 13 m further out than they did, and 2,5 m higher, which from the hero view's height is
# the same place on the sheet.
EMBLEMA = Vector((0, -44.8, 27.4))  # the apple's heart
MANZANA = (8.2, 7.4, 2.6)  # its half width, half height and half depth
V_PIE, V_IZQ, V_ALTO = Vector((0, -44.6, 16.6)), Vector((-26, -13, 30.6)), Vector((0, -6, 38.2))  # the membrane's corners (its tips out to the stalks of the leaves and turned up, as the front view)
LAGO = ((0, -39.5), 19.0, 12.5, 1.0)  # centre, half axes, the water's height
AGUA_EJE = (0, -35)  # the Mini Comandante's axis: 10 m behind the apple, 10 m before the front terrace


# ── Small helpers ────────────────────────────────────────────────────────────────────────────────────────────────────


def nivelar(m, niv, f, *a, **k):
    """Runs f(m, ...) and puts all it added in the levels of detail niv, whatever its size."""
    b = len(m.nivel)
    f(m, *a, **k)
    m.nivel[b:] = [niv] * (len(m.nivel) - b)


def bezier(p0, p1, p2, n):
    p0, p1, p2 = Vector(p0), Vector(p1), Vector(p2)
    return [p0 * (1 - t) ** 2 + p1 * (2 * t * (1 - t)) + p2 * (t * t) for t in (i / n for i in range(n + 1))]


def anillo(m, r0, r1, z, mat, col=(1, 1, 1), n=48, a0=0.0, a1=TAU, abajo=False, nivel=None):
    """A flat ring (or a sector of it) looking up, or down."""
    k = max(2, round(n * (a1 - a0) / TAU))
    vs = [polar(r, a0 + (a1 - a0) * i / k, z) for i in range(k + 1) for r in (r0, r1)]
    fs = [((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) if abajo else (2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2)) for i in range(k)]
    m.add(vs, fs, mat, col, fija=True, nivel=nivel)


def banda(m, r, z0, z1, mat, col=(1, 1, 1), n=48, a0=0.0, a1=TAU, dentro=False, nivel=None, r1=None):
    """A standing band round the axis: a rim's face, a wall (r1: its radius at the top)."""
    k = max(2, round(n * (a1 - a0) / TAU))
    vs = [polar(q, a0 + (a1 - a0) * i / k, z) for i in range(k + 1) for q, z in ((r, z0), (r1 or r, z1))]
    fs = [((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) if dentro else (2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)) for i in range(k)]
    T = TILE.get(mat, 1.0)
    uvs = [[(r * (a0 + (a1 - a0) * (i + di) / k) / T, z / T) for di, z in (((0, z0), (0, z1), (1, z1), (1, z0)) if dentro else ((0, z0), (1, z0), (1, z1), (0, z1)))] for i in range(k)]
    m.add(vs, fs, mat, col, uvs, liso=True, fija=True, nivel=nivel)


def lente(c0, R0, c1, R1):
    """Where one deck's rail (its centre and radius) runs inside another deck of its level: the angle to that one and half
    the arc. There the rail is left out: one walks from deck to deck."""
    d = math.hypot(c1[0] - c0[0], c1[1] - c0[1])
    return math.atan2(c1[1] - c0[1], c1[0] - c0[0]), math.acos(max(-1.0, min(1.0, (d * d + R0 * R0 - R1 * R1) / (2 * d * R0))))


def arcos_libres(huecos):
    """The arcs of a rim left between its openings [(angle, half width in radians)]; openings that overlap count as one."""
    if not huecos:
        return [(0.0, TAU)]
    seg = []
    for a, w in sorted(((a - h) % TAU, 2 * h) for a, h in huecos):
        if seg and a <= seg[-1][1]:
            seg[-1][1] = max(seg[-1][1], a + w)
        else:
            seg.append([a, a + w])
    if len(seg) > 1 and seg[-1][1] - TAU >= seg[0][0]:  # the last one runs round into the first
        seg[0] = [seg[-1][0] - TAU, max(seg[0][1], seg[-1][1] - TAU)]
        seg.pop()
    out = []
    for i, (a, fin) in enumerate(seg):
        b = seg[(i + 1) % len(seg)][0] + (TAU if i == len(seg) - 1 else 0)
        if b - fin > 0.05:
            out.append((fin, b))
    return out


def losa(m, c, R, z, hueco=0.0, g=1.7, n=56, radios=12):
    """A deck: beige tiles, its rim a deep band of gold with a pale stripe, and under it the gold spokes of a wheel."""
    niv = (0, 1, 2)
    with m.con(Matrix.Translation((c[0], c[1], 0))):
        anillo(m, hueco, R - 0.45, z, LOSA, (1, 1, 1), n, nivel=niv)
        anillo(m, R - 0.45, R, z + 0.14, ORO, ORO_C, n, nivel=niv)
        banda(m, R - 0.45, z, z + 0.14, ORO, ORO_C, n, dentro=True, nivel=niv)
        banda(m, R, z - g, z + 0.14, ORO, ORO_C, n, nivel=niv)
        banda(m, R + 0.03, z - g * 0.66, z - g * 0.34, COLOR, CREMA_C, n, nivel=(0, 1))
        anillo(m, hueco, R, z - g, ORO, ORO_C, n, abajo=True, nivel=niv)
        if hueco:
            banda(m, hueco, z - g, z, ORO, ORO_O, n, dentro=True, nivel=niv)
        for i in range(radios):
            a = TAU * i / radios
            viga(m, polar(max(hueco, 1.0), a, z - g - 0.3), polar(R - 0.5, a, z - g - 0.3), 0.55, 0.6, mat=ORO, col=ORO_O, testa=False)
        for q in (0.3, 0.55, 0.78, 0.97):
            if R * q - 0.2 > hueco + 0.5:  # (not across its well: the hall's first ring hung at head height over its winding stair)
                tubo(m, [polar(R * q - 0.2, TAU * i / 32, z - g - 0.35) for i in range(32)], 0.3, ORO, 5, True, ORO_C)


def barandal(m, c, R, z, huecos=(), alto=1.15 * UNO, paso=2.4, luces=4):
    """A rim's railing: gold posts, a gold rail above and below, glass between; a small lamp on some posts."""
    c = Vector((c[0], c[1], 0))
    for a0, a1 in arcos_libres(huecos):
        k = max(1, round(R * (a1 - a0) / paso))
        entero = a1 - a0 > TAU - 0.01
        for i in range(k if entero else k + 1):
            a = a0 + (a1 - a0) * i / k
            p = c + polar(R, a, z)
            barra(m, p, p + Z * alto, redondo(0.1 * UNO, 6), ORO, ORO_C, testa=False)
            if i % luces == 0:
                barra(m, p + Z * alto, p + Z * (alto + 0.75 * UNO), redondo(0.045 * UNO, 5), ORO, ORO_C, testa=False)
                nivelar(m, (0, 1), bola, p + Z * (alto + 0.95 * UNO), 0.24 * UNO, 7, 4, mat=LUZ, col=(1, 0.95, 0.8))
            else:
                bola(m, p + Z * (alto + 0.08 * UNO), 0.15 * UNO, 6, 4, mat=ORO, col=ORO_C)
            if i < k:
                b = a0 + (a1 - a0) * (i + 1) / k
                q = c + polar(R, b, z)
                m.add([p + Z * 0.22 * UNO, q + Z * 0.22 * UNO, q + Z * (alto - 0.1 * UNO), p + Z * (alto - 0.1 * UNO)], [(0, 1, 2, 3)], VIDRIO, (0.62, 0.82, 1.0), fija=True, nivel=(0, 1))
        fino = max(2, round(R * (a1 - a0) / 1.2))
        for dz, r in ((alto, 0.085 * UNO), (0.16 * UNO, 0.06 * UNO)):
            nivelar(m, (0, 1, 2) if dz == alto else (0, 1), tubo, [c + polar(R, a0 + (a1 - a0) * i / fino, z + dz) for i in range(fino + (0 if entero else 1))], r, ORO, 5, entero, ORO_C)


def pasarela(m, p0, p1, ancho=4.0, flecha=0.0, g=0.7):
    """A bridge between two decks: the same tiles and gold rim, glass rails; flecha, how much its middle rises."""
    p0, p1 = Vector(p0), Vector(p1)
    PUENTES.append((p0.copy(), p1.copy(), ancho, flecha))
    d = p1 - p0
    s = Vector((-d.y, d.x, 0)).normalized() * (ancho / 2)
    k = max(2, round(d.length / 2.7))
    pts = [p0.lerp(p1, i / k) + Z * (flecha * 4 * (i / k) * (1 - i / k)) for i in range(k + 1)]
    for a, b in zip(pts, pts[1:]):
        m.add([a - s, b - s, b + s, a + s], [(0, 1, 2, 3)], LOSA, fija=True, nivel=(0, 1, 2))
        m.add([a - s - Z * g, a + s - Z * g, b + s - Z * g, b - s - Z * g], [(0, 1, 2, 3)], ORO, ORO_O, fija=True, nivel=(0, 1, 2))
        for e in (-1, 1):
            q0, q1 = a + s * e, b + s * e
            m.add([q0 - Z * g, q1 - Z * g, q1 + Z * 0.14, q0 + Z * 0.14][::e], [(0, 1, 2, 3)], ORO, ORO_C, fija=True, nivel=(0, 1, 2))
            m.add([q0 + Z * 0.22 * UNO, q1 + Z * 0.22 * UNO, q1 + Z * 1.2 * UNO, q0 + Z * 1.2 * UNO], [(0, 1, 2, 3)], VIDRIO, (0.62, 0.82, 1.0), fija=True, nivel=(0, 1))
    for e in (-1, 1):
        for i, p in enumerate(pts):
            barra(m, p + s * e, p + s * e + Z * 1.3 * UNO, redondo(0.1 * UNO, 6), ORO, ORO_C, testa=False)
            bola(m, p + s * e + Z * 1.38 * UNO, 0.15 * UNO, 6, 4, mat=ORO, col=ORO_C)
        nivelar(m, (0, 1, 2), tubo, [p + s * e + Z * 1.3 * UNO for p in pts], 0.085 * UNO, ORO, 5, False, ORO_C)


def escalera(m, p0, p1, ancho=2.8):
    """A flight of steps from p0 to p1: tiled treads between two gold strings, a rail either side."""
    p0, p1 = Vector(p0), Vector(p1)
    if p0.z > p1.z:
        p0, p1 = p1, p0
    SENDAS.append(([p0.copy(), p1.copy()], ancho))
    d = p1 - p0
    s = Vector((-d.y, d.x, 0)).normalized() * (ancho / 2)
    k = max(3, round(d.z / (0.42 * UNO)))
    for i in range(k):
        a, b = p0 + d * (i / k), p0 + d * ((i + 1) / k)
        q0, q1 = Vector((a.x, a.y, b.z)), b
        m.add([q0 - s, q1 - s, q1 + s, q0 + s], [(0, 1, 2, 3)], LOSA, fija=True, nivel=(0, 1, 2))
        m.add([a - s, a + s, q0 + s, q0 - s], [(0, 1, 2, 3)], ORO, (0.66, 0.36, 0.04), fija=True, nivel=(0, 1))
    for e in (-1, 1):
        nivelar(m, (0, 1, 2), tubo, [p0 + s * e - Z * 0.1, p1 + s * e - Z * 0.1], 0.22, ORO, 5, False, ORO_C)
        nivelar(m, (0, 1), tubo, [p0 + s * e + Z * 1.2 * UNO, p1 + s * e + Z * 1.2 * UNO], 0.08 * UNO, ORO, 5, False, ORO_C)
        for i in range(0, k + 1, 5):
            q = p0 + d * (i / k) + s * e
            barra(m, q, q + Z * 1.2 * UNO, redondo(0.08 * UNO, 5), ORO, ORO_C, testa=False)


def caracol(m, c, z0, z1, r=3.4, vueltas=2.5, a0=0.0, pie=True):
    """A winding stair round a gold stem, from the ground to a deck: the building's way up."""
    c = Vector((c[0], c[1], 0))
    CARACOLES.append((c.x, c.y, 0.8, r, z0, z1, vueltas, a0 + TAU * vueltas))
    rama(m, [c + Z * (z0 - 1.0), c + Z * (z0 + 1.5), c + Z * (z0 + 6), c + Z * (z1 - 3), c + Z * (z1 + 1.2)], [1.7 if pie else 0.8, 1.0 if pie else 0.8, 0.85, 0.85, 0.7], 10, FICUS, TRONCO, lobulos=6, hondo=0.14)
    h = 0.42 * UNO
    k = round((z1 - z0) / h)
    for i in range(k):
        a, b = a0 + TAU * vueltas * i / k, a0 + TAU * vueltas * (i + 1) / k
        z = z0 + (z1 - z0) * (i + 1) / k
        m.add([c + polar(0.8, a, z), c + polar(r, a, z), c + polar(r, b, z), c + polar(0.8, b, z)], [(0, 1, 2, 3)], LOSA, fija=True, nivel=(0, 1, 2))
        m.add([c + polar(0.8, a, z - h), c + polar(0.8, a, z), c + polar(r, a, z), c + polar(r, a, z - h)], [(0, 3, 2, 1)], ORO, ORO_O, fija=True, nivel=(0, 1))
        if i % 4 == 0:
            barra(m, c + polar(r, a, z), c + polar(r, a, z + 1.2 * UNO), redondo(0.07 * UNO, 5), ORO, ORO_C, testa=False)
    H = lambda t, dz: c + polar(r, a0 + TAU * vueltas * t, z0 + (z1 - z0) * t + dz)
    nivelar(m, (0, 1, 2), tubo, [H(i / (k // 2), 1.2 * UNO) for i in range(k // 2 + 1)], 0.09 * UNO, ORO, 5, False, ORO_C)
    nivelar(m, (0, 1, 2), tubo, [H(i / (k // 2), -0.15) for i in range(k // 2 + 1)], 0.2, ORO, 5, False, ORO_C)
    if not pie:
        return
    p = c + polar(r + 1.2, a0 - 0.5, z0)  # its gate at the foot: a gold arch, a lamp over it
    t = Vector((-math.sin(a0 - 0.5), math.cos(a0 - 0.5), 0)) * 1.6
    nivelar(m, (0, 1, 2), tubo, [p - t, p - t + Z * 2.6, p + Z * 4.0, p + t + Z * 2.6, p + t], 0.26, ORO, 6, False, ORO_C)
    nivelar(m, (0, 1), bola, p + Z * 4.5, 0.35, 8, 5, mat=LUZ, col=(1, 0.95, 0.8))


def ascensor(m, c, z1, a0=0.0):
    """«Núcleo de circulación vertical» (S09-B): a tube of blue glass from the ground up through the decks, its cabin,
    four gold limbs flared at the foot and at the head, a door at the ground."""
    c = Vector((c[0], c[1], 0))
    alto = z1 + 3.4
    with m.con(Matrix.Translation(c)):
        banda(m, 1.5, 0.3, alto, VIDRIO, (0.45, 0.78, 1.0), 16, nivel=(0, 1, 2))
        nivelar(m, (0, 1, 2), tubo, [Vector((0, 0, 0.3)), Vector((0, 0, alto))], 0.42, SAVIA, 6, False, (0.8, 0.94, 1.0))
        torno(m, (0, 0, 0), [(2.6, 0), (2.6, 0.3), (1.6, 0.3)], 16, ORO, ORO_C)
        z = 4.0
        while z < alto:
            nivelar(m, (0, 1, 2), tubo, [polar(1.53, TAU * i / 16, z) for i in range(16)], 0.14, ORO, 5, True, ORO_C)
            z += 4.2
        torno(m, (0, 0, 7.0), [(0.0, 0), (1.3, 0), (1.3, 2.7), (0.0, 2.7)], 12, ACERO, (0.84, 0.86, 0.9))  # the cabin on its way
        nivelar(m, (0, 1), tubo, [polar(1.32, TAU * i / 12, 9.3) for i in range(12)], 0.07, CIAN, 4, True)
        torno(m, (0, 0, alto), [(1.7, 0), (1.9, 0.3), (1.2, 0.9), (0.0, 1.2)], 16, ORO, ORO_C)
        for i in range(4):
            a = a0 + TAU * (i + 0.5) / 4
            pts = [polar(4.2, a, -0.3), polar(2.6, a, 2.2), polar(1.95, a, 6.0), polar(1.85, a, z1 - 1.0), polar(1.95, a, alto - 1.6), polar(3.4, a, alto + 0.6)]
            nivelar(m, (0, 1, 2), tubo, pts, lambda t: 0.62 - 0.6 * t + 0.5 * t * t, ORO, 7, False, ORO_C)
            nivelar(m, (0, 1), tubo, [polar(2.42, a, 1.6), polar(2.16, a, 4.2)], 0.09, CIAN, 4, False)
        with m.con(giro(a0)):  # its door at the ground
            caja(m, (1.62, 0, 1.6), (0.3, 2.2, 3.2), ACERO, (0.8, 0.82, 0.86), bisel=0.04)
            caja(m, (1.79, 0, 1.6), (0.04, 0.05, 2.9), ACERO, (0.45, 0.47, 0.5))
            caja(m, (1.79, 0, 3.0), (0.04, 1.5, 0.12), CIAN, (1, 1, 1))


def mesa(m, p, a, largo=4.2):
    """A terrace's table (the hero view): round, of gilded wood on a turned foot, its stools tucked under its rim."""
    with a_medida(m, ESCALA, p):
        _mesa(m, p, a, largo)


def _mesa(m, p, a, largo):
    p, r = Vector(p), largo * 0.36
    nivelar(m, (0,), torno, p, [(r * 0.5, 0), (r * 0.42, 0.1), (0.16, 0.24), (0.14, 0.6), (r * 0.55, 0.78)], 8, ORO, ORO_O)
    nivelar(m, (0,), torno, p, [(r * 0.55, 0.78), (r, 0.8), (r * 1.03, 0.88), (r, 0.95), (0.01, 0.95)], 16, ORO, (1.0, 0.76, 0.24))
    nivelar(m, (1,), torno, p, [(0.3, 0), (0.3, 0.8), (r, 0.82), (r, 0.95), (0.01, 0.95)], 8, ORO, (1.0, 0.76, 0.24))
    for i in range(5):
        q = p + polar(r - 0.02, a + TAU * (i + 0.5) / 5)
        nivelar(m, (0,), torno, q, [(0.24, 0), (0.12, 0.12), (0.12, 0.42), (0.34, 0.5), (0.34, 0.6), (0.01, 0.62)], 7, ORO, (1.0, 0.72, 0.2) if i % 2 else ORO_C)


def nevera(m, p, a, w=2.6, h=4.2):
    """A steel cold cabinet: two doors, their handles and a line of cold light."""
    with a_medida(m, ESCALA, p):
        _nevera(m, p, a, w, h)


def _nevera(m, p, a, w, h):
    with m.con(giro(a, p)):
        caja(m, (0, 0, h / 2), (w, 1.5, h), ACERO, (0.84, 0.86, 0.9), bisel=0.04)
        caja(m, (0, -0.76, h / 2), (0.05, 0.04, h * 0.92), ACERO, (0.45, 0.47, 0.5))
        for s in (-1, 1):
            caja(m, (s * 0.22, -0.8, h * 0.55), (0.08, 0.08, h * 0.3), ACERO, (0.55, 0.57, 0.6))
        caja(m, (0, -0.77, h - 0.25), (w * 0.8, 0.03, 0.1), CIAN, (1, 1, 1))


def tanque(m, p, r=1.3, h=4.6):
    """A steel tank on three legs, its top a dome with a valve."""
    with a_medida(m, ESCALA, p):
        _tanque(m, p, r, h)


def _tanque(m, p, r, h):
    p = Vector(p)
    torno(m, p, [(r * 0.5, 0.7), (r, 1.1), (r, h - r * 0.55), (r * 0.72, h - r * 0.18), (r * 0.2, h), (r * 0.2, h + 0.25), (0.0, h + 0.25)], 12, ACERO, (0.82, 0.84, 0.88))
    for i in range(3):
        barra(m, p + polar(r * 0.8, TAU * i / 3), p + polar(r * 0.7, TAU * i / 3, 1.0), redondo(0.1, 5), ACERO, (0.6, 0.62, 0.66), testa=False)
    nivelar(m, (0, 1), tubo, [p + polar(r + 0.02, TAU * i / 12, h * 0.55) for i in range(12)], 0.06, ACERO, 4, True, (0.55, 0.57, 0.62))


def pabellon(m, c, rc, z, alto, n=10, equipo="frio", a0=0.0):
    """A deck's open room round the trunk: gold columns and their arches, the steel equipment between them and the core."""
    c = Vector((c[0], c[1], 0))
    tops = []
    for i in range(n):
        a = a0 + TAU * i / n
        p = c + polar(rc, a, z)
        torno(m, p, [(0.55, 0), (0.42, 0.3), (0.3, 0.8), (0.27, alto - 1.2), (0.45, alto - 0.4), (0.62, alto)], 8, ORO, ORO_C)
        tops.append(p + Z * (alto - 1.3))
    for i in range(n):
        p, q = tops[i], tops[(i + 1) % n]
        medio = p.lerp(q, 0.5) + Z * 1.15
        nivelar(m, (0, 1, 2), tubo, bezier(p, medio + Z * 1.15, q, 8), 0.17, ORO, 5, False, ORO_C)
        a = a0 + TAU * (i + 0.5) / n
        pe = c + polar(rc * 0.72, a, z)
        if equipo == "frio":
            (nevera(m, pe, a + math.pi / 2, 3.3, 5.4) if i % 3 else tanque(m, pe, 1.6, 5.6))
        elif equipo == "tanques":
            (tanque(m, pe, 1.6, 5.6) if i % 2 else nevera(m, pe, a + math.pi / 2, 3.0, 4.8))
    with m.con(Matrix.Translation(c)):  # its core wall, round the trunk
        banda(m, rc * 0.5, z, z + alto, COLOR, (0.42, 0.28, 0.16), 20, nivel=(0, 1, 2))
    nivelar(m, (0, 1), tubo, [c + polar(rc * 0.5 + 0.04, TAU * i / 20, z + alto * 0.6) for i in range(20)], 0.1, CIAN, 4, True)


CUPULAS = []  # each greenhouse built: its mesh and its own faces there, its foot, radius, drum and height (for `choques`)


def cupula(m, c, r, z, n=16, k=5, alto=None, tambor=0.0, puertas=()):
    """A greenhouse: a glass dome ribbed in gold on a gold ring (or on a glazed drum), green inside. With puertas (plan
    angles) one walks in through a bay left open at each: from near by its floor is clear for its room's own furniture
    (salas_en_sitio.py), from afar it is seen as green as ever."""
    i0 = len(m.f)
    _cupula(m, c, r, z, n, k, alto, tambor, puertas)
    CUPULAS.append((m, i0, len(m.f), Vector((c[0], c[1], z)), r, 0.9 + tambor, alto or r))


def _cupula(m, c, r, z, n, k, alto, tambor, puertas):
    c = Vector((c[0], c[1], z))
    h = alto or r
    b = 0.9 + tambor
    with m.con(Matrix.Translation(c)):
        vanos = sorted({math.floor(a % TAU / (TAU / n)) for a in puertas})  # the bays left open, up to the first hoop
        tramos = [(TAU * (i + 1) / n, TAU * (j + (n if j <= i else 0)) / n) for i, j in zip(vanos, vanos[1:] + vanos[:1])] or [(0.0, TAU)]
        for a0, a1 in tramos:
            banda(m, r, 0, 0.9, ORO, ORO_C, n * 2, a0, a1, nivel=(0, 1, 2))
            if tambor:
                banda(m, r - 0.05, 0.9, b - 0.35, VIDRIO, (0.7, 0.9, 1.0), n * 2, a0, a1, nivel=(0, 1, 2))
                banda(m, r, b - 0.35, b, ORO, ORO_C, n * 2, a0, a1, nivel=(0, 1, 2))
        for i in vanos:  # each door's gold posts and lintel
            for a in (TAU * i / n, TAU * (i + 1) / n):
                nivelar(m, (0, 1, 2), tubo, [polar(r, a, 0), polar(r, a, b)], 0.16, ORO, 6, False, ORO_C)
            if tambor:
                nivelar(m, (0, 1, 2), tubo, [polar(r, TAU * i / n, b), polar(r, TAU * (i + 1) / n, b)], 0.16, ORO, 6, False, ORO_C)
        if tambor:
            for i in range(n):
                barra(m, polar(r, TAU * i / n, 0.9), polar(r, TAU * i / n, b - 0.3), redondo(0.13, 5), ORO, ORO_C, testa=False)
        P = lambda i, j: polar(r * math.cos(math.pi / 2 * j / k), TAU * i / n, b + h * math.sin(math.pi / 2 * j / k))
        vs = [P(i, j) for j in range(k + 1) for i in range(n)]
        fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n) if j or tambor or i not in vanos]
        m.add(vs, fs, VIDRIO, (0.7, 0.9, 1.0), liso=True, fija=True, nivel=(0, 1, 2))
        for i in range(n):
            nivelar(m, (0, 1, 2) if i % 2 == 0 else (0, 1), tubo, [P(i, j) for j in range(k + 1)], 0.1, ORO, 4, False, ORO_C)
        for j in range(1, k):
            nivelar(m, (0, 1), tubo, [P(i, j) for i in range(n)], 0.08, ORO, 4, True, ORO_C)
        bola(m, (0, 0, b + h + 0.2), 0.4, 8, 5, mat=ORO, col=ORO_C)
        verde = (1, 2) if puertas else None  # (its plants, from near by, are its room's)
        anillo(m, 0, r, 0.5, COLOR, (0.3, 0.42, 0.16), 16, nivel=verde or (0, 1, 2))
        for i in range(round(r * 5)):
            a, q = m.rng.random() * TAU, r * 0.85 * math.sqrt(m.rng.random())
            e = m.rng.uniform(0.9, 1.7)
            pon = (lambda *x: nivelar(m, verde, *x)) if puertas else (lambda f, *x: f(m, *x))
            pon(mata, polar(q, a, 0.6), (e, e, e * 1.4), 7, 1.3)
        for i in range(round(r)):
            a, q = m.rng.random() * TAU, r * 0.6 * math.sqrt(m.rng.random())
            barra(m, polar(q, a, 0.0 if puertas else 0.5), polar(q, a, 0.5 + h * 0.45), redondo(0.12, 5), ORO, ORO_O, testa=False)
            copa(m, polar(q, a, 0.5 + h * 0.5), (1.5, 1.5, 1.0), 16, 1.5, (0.8, 1.0, 0.45), 0.1)


# ── The trees ────────────────────────────────────────────────────────────────────────────────────────────────────────


def copa6(m, c, r, n=90, t=1.5, tinte=(1.0, 1.0, 1.0), claro=0.0):
    """The kit's crown (copa) in the apple trees' own great leaves; returns where each bough went."""
    c = Vector(c)
    lobulos = [(Vector((0, 0, 0.25 * r[2])), 0.72)]
    for i in range(7):
        a, q = TAU * i / 7 + m.rng.uniform(-0.3, 0.3), m.rng.uniform(0.55, 0.85)
        lobulos.append((Vector((math.cos(a) * q * r[0], math.sin(a) * q * r[1], m.rng.uniform(-0.35, 0.3) * r[2])), m.rng.uniform(0.38, 0.58)))
    out = []
    for o, e in lobulos:
        cuantas = round(n * e * 0.28)
        for i in range(cuantas):
            z = 1 - 1.6 * (i + 0.5) / cuantas
            a, q = i * 2.39996 + m.rng.uniform(-0.4, 0.4), math.sqrt(max(0, 1 - z * z))
            d = Vector((q * math.cos(a), q * math.sin(a), z))
            p = c + o + Vector((d.x * r[0], d.y * r[1], d.z * r[2] * 0.9)) * (e * m.rng.uniform(0.6, 1.05))
            luz = 0.33 + claro + 0.62 * max(0.0, z) + 0.16 * (p.z - c.z) / r[2] + m.rng.uniform(-0.12, 0.16)  # (round 38: each head lit above, dark in the folds between)
            nr = d + Vector([m.rng.uniform(-0.5, 0.5) for _ in range(3)]) + Vector((0, 0, 0.3))
            out.append(p)
            for f, niv in ((1.0, (0,)), (1.7, (1, 2))) if i % 3 == 0 else ((1.0, (0,)),):
                ramo(m, p, nr, t * f * m.rng.uniform(0.75, 1.3), (min(1, luz * tinte[0]), min(1, luz * tinte[1]), min(1, luz * tinte[2])), MANZANO, niv)
    return out


def perfil(r, z):
    """The trunk's radius at a height: a wide flared foot."""
    return r * (0.9 + 1.2 * math.exp(-max(z, 0) / 2.8))


def eje_de(k):
    p = Vector((*ARBOLES[k]["c"], 0))
    return lambda z: p + Vector((0.6 * math.sin(z * 0.11 + p.x), 0.6 * math.cos(z * 0.09 + p.y), z))


def g_arbol(k):
    def g(m):
        A = ARBOLES[k]
        p, r, H, eje = Vector((*A["c"], 0)), A["r"], A["horca"], eje_de(k)
        zs = [-2.5, 0, 1.5, 3.5, 6, 9, 13, 18, 23, H - 3, H]
        pt = lambda z: r * (0.9 + 0.45 * math.exp(-max(z, 0) / 2.8))  # the braid's own radius: it flares little, the roots stand clear of it
        rama(m, [eje(z) for z in zs], [pt(z) * 0.5 for z in zs], 14, FICUS, tuple(0.3 * x for x in TRONCO), lobulos=9, hondo=0.1)
        # The trunk is a braid (the hero view): four thick stems wind one way and four the other, over and under each
        # other, the dark heart showing in the diamonds between them.
        w = 0.16  # radians a metre: two stems cross every 5 m
        for i in range(8):
            giro_, hebra = (1, i // 2) if i % 2 == 0 else (-1, i // 2)
            pts, rad, z = [], [], -1.5
            while z <= H + 0.1:
                q = pt(z)
                cruce = 2 * w * z / (TAU / 4)  # whole at each crossing
                if giro_ > 0:
                    fuera = 0.16 * math.cos(math.pi * (cruce + hebra))
                else:
                    fuera = -0.16 if hebra % 2 == 0 else 0.16
                a = TAU * hebra / 4 + giro_ * w * z + 0.12 * math.sin(z * 0.23 + i)
                pts.append(eje(z) + polar(q * (0.7 + fuera), a))
                rad.append(q * (0.235 + 0.03 * math.sin(z * 0.37 + 2 * i)))
                z += 1.5
            rama(m, pts, rad, 8, FICUS, m.var(TRONCO if giro_ > 0 else tuple(0.7 * x for x in TRONCO), 0.06))
        for i in range(12):  # the great roots: each leaves the braid high and arches out to the ground, the air showing under it
            a, L, w = TAU * (i + m.rng.uniform(-0.25, 0.25)) / 12, r * m.rng.uniform(3.4, 4.3), m.rng.uniform(-0.35, 0.35)
            g_ = 0.86 if i % 2 else 0.68
            pts = [eje(10.5) + polar(pt(10.5) * 0.62, a), eje(6.6) + polar(r * 1.08, a + w * 0.1), p + polar(r * 1.62, a + w * 0.25, 3.1),  # a bell: steep by the trunk, then sweeping flat over the ground
                   p + polar(max(r * 2.5, L * 0.66), a + w * 0.6, 1.05), p + polar(L * 0.9, a + w, 0.2), p + polar(L, a + w * 1.3, -0.9)]
            # (Round 34 of the exterior: a quarter fatter, as the hero view's: each great root nearly as thick as a stem of the braid where it leaves it.)
            rama(m, *suave(pts, [r * g_ * q for q in (0.375, 0.4, 0.36, 0.275, 0.16, 0.05)]), 8, FICUS, m.var(TRONCO if i % 2 else tuple(0.72 * x for x in TRONCO), 0.1))
            # (Round 38, the hero view) pale strands ride its back, winding, and part from it over the ground
            for s_ in (-1, 0, 1):
                hilo = [q_ + polar(1, a + w * 0.3).cross(Z) * (s_ * r * 0.17 * math.cos(1.3 * j + i)) + (polar(r * e_ * 0.8, a) + Z * (r * e_ * 0.62)) for j, (q_, e_) in enumerate(zip(pts, [g_ * x for x in (0.375, 0.4, 0.36, 0.275, 0.16, 0.05)]))]
                fin_ = p + polar(L * (1.12 + 0.08 * s_), a + w * 1.2 + s_ * 0.16, 0.02)
                rama(m, *suave(hilo[:-1] + [fin_], [r * x for x in (0.05, 0.075, 0.085, 0.085, 0.07, 0.015)]), 5, COLOR, m.var((0.88, 0.67, 0.42), 0.08), nivel=(0, 1) if s_ else (0, 1, 2))
            for j in range(3):  # its rootlets, pale over the ground
                b2 = a + w * 0.8 + m.rng.uniform(-0.6, 0.6)
                rama(m, [pts[4], p + polar(L * 1.02, (a + w + b2) / 2, 0.12), p + polar(L * m.rng.uniform(1.1, 1.3), b2, -0.4)], [r * 0.1, r * 0.07, r * 0.02], 5, COLOR, (0.86, 0.64, 0.4), nivel=(0, 1))
            b = a + w * 0.6 + m.rng.choice((-1, 1)) * m.rng.uniform(0.3, 0.5)
            rama(m, [pts[3], p + polar(L * 0.94, (a + w * 0.6 + b) / 2, 0.3), p + polar(L * m.rng.uniform(1.05, 1.25), b, -0.7)], [r * 0.2, r * 0.13, r * 0.04], 6, FICUS, TRONCO)
            for s_ in (-1, 1):  # (round 36: the hero view's great roots end in long pale fingers that wind out over the ground)
                v0, L3 = a + w * 0.8, L * (1.22 + 0.1 * s_)
                dedo = [p + polar(L * 0.7 + (L3 - L * 0.7) * t, v0 + s_ * 0.2 * t + 0.07 * math.sin(6 * t + i), 0.5 * (1 - t) ** 2 + 0.05 - 0.3 * t ** 3) for t in (0, 0.25, 0.5, 0.75, 1)]
                rama(m, dedo, [r * q for q in (0.14, 0.1, 0.08, 0.055, 0.015)], 5, COLOR, m.var((0.88, 0.67, 0.42), 0.08), nivel=(0, 1) if s_ > 0 else (0,))
            for j in range(5):  # moss and small green on it
                t = m.rng.uniform(0.3, 0.95)
                luz = m.rng.uniform(0.6, 1.0)
                ramo(m, p + polar(L * t, a + w * t, 0.9 - 0.6 * t + r * 0.25 * (1 - t)), (0, 0, 1), m.rng.uniform(1.2, 2.2), (luz, luz, luz * 0.8), HIEDRA, (0, 1) if j else (0, 1, 2))
        for i in range(12):  # and between them the lesser roots, leaving it lower down
            a = TAU * (i + 0.5 + m.rng.uniform(-0.2, 0.2)) / 12
            L2, w2 = r * m.rng.uniform(2.3, 3.0), m.rng.uniform(-0.4, 0.4)
            pts = [eje(6.5) + polar(pt(6.5) * 0.7, a), eje(3.8) + polar(r * 1.12, a + w2 * 0.2), p + polar(r * 1.75, a + w2 * 0.5, 1.3), p + polar(L2 * 0.85, a + w2 * 0.8, 0.3), p + polar(L2, a + w2, -0.7)]
            rama(m, pts, [r * q for q in (0.2, 0.215, 0.18, 0.12, 0.035)], 6, FICUS, m.var(tuple(0.5 * x for x in TRONCO), 0.1))  # (round 38: in the shade of the great ones)
        rr, dados = random.Random(900 + ord(k)), m.rng.getstate()  # (its own dice: the crown and the apples stay where they were)
        for i in range(44):  # the tangle of fine pale roots over the ground between the great ones (the hero view), winding out
            a, w3 = TAU * (i + rr.uniform(-0.4, 0.4)) / 44, rr.uniform(-0.5, 0.5)
            d0, d1 = r * rr.uniform(1.7, 2.6), r * rr.uniform(3.3, 4.9)
            pts = [p + polar(d0 + (d1 - d0) * t, a + w3 * t + 0.09 * math.sin(7 * t + i), 0.75 * (1 - t) ** 2 + 0.1 - 0.35 * t ** 3) for t in (0, 0.3, 0.55, 0.8, 1)]
            rama(m, pts, [r * q for q in (0.125, 0.11, 0.085, 0.055, 0.015)], 4, COLOR if i % 3 else FICUS, m.var((0.84, 0.62, 0.38) if i % 3 else TRONCO, 0.08), nivel=(0, 1) if i % 2 else (0,))
            if i % 3 == 0:  # and it forks
                b3 = a + w3 + rr.choice((-1, 1)) * rr.uniform(0.25, 0.5)
                rama(m, [pts[2], p + polar(d1 * 0.86, (a + w3 * 0.8 + b3) / 2, 0.12), p + polar(d1 * rr.uniform(0.95, 1.1), b3, -0.3)], [r * 0.05, r * 0.035, r * 0.01], 4, FICUS, (1.0, 0.86, 0.6), nivel=(0,))
        for i in range(12):  # (round 36) and roots that cross from one great root's back to its neighbour's foot: they interlace
            a, s_ = TAU * (i + rr.uniform(-0.2, 0.2)) / 12, 1 if i % 2 else -1
            b4 = a + s_ * rr.uniform(0.55, 0.85)
            rama(m, [p + polar(r * 1.75, a, 2.3), p + polar(r * 2.2, a + (b4 - a) * 0.3, 1.45), p + polar(r * 2.7, a + (b4 - a) * 0.65, 0.75), p + polar(r * 3.2, b4, 0.2), p + polar(r * 3.7, b4 + s_ * 0.12, -0.3)],
                 [r * q for q in (0.1, 0.12, 0.1, 0.07, 0.02)], 5, FICUS, m.var((1.0, 0.86, 0.6), 0.08), nivel=(0, 1))
        for i in range(18):  # moss and ferns on the ground among them
            a, d = TAU * rr.random(), r * rr.uniform(1.9, 4.2)
            luz = rr.uniform(0.6, 1.0)
            ramo(m, p + polar(d, a, 0.25), (0, 0, 1), rr.uniform(1.4, 2.6), (luz, luz, luz * 0.8), HIEDRA, (0, 1) if i % 2 else (0,))
        m.rng.setstate(dados)
        cc, (rx, ry, rz) = Vector(A["copa"]), A["rc"]
        # (Round 38) the limbs that carry the crown, as the hero and the rear views draw them: they part low, spread like an
        # umbrella's ribs, fork twice under the leaves, and the sky shows between them.
        for i in range(8):
            a = TAU * (i + 0.5 * m.rng.random()) / 8
            q = eje(H - m.rng.uniform(1.0, 4.5)) + polar(r * 0.42, a)
            fin = cc + Vector((math.cos(a) * rx * 0.74, math.sin(a) * ry * 0.74, m.rng.uniform(-0.15, 0.2) * rz))
            for giro_ in (0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.48, -0.48):  # it turns aside from a greenhouse or a landing
                a_ = a + giro_
                q_, fin_ = eje(q.z) + polar(r * 0.42, a_), Vector((cc.x + math.cos(a_) * rx * 0.74, cc.y + math.sin(a_) * ry * 0.74, fin.z))
                if rama_libre([q_ - Z * 2.5 - polar(r * 0.12, a_), q_, q_.lerp(fin_, 0.25) + Z * 0.9, q_.lerp(fin_, 0.5) + Z * 0.6, q_.lerp(fin_, 0.76) + Z, fin_], r * 0.27):
                    a, q, fin = a_, q_, fin_
                    break
            else:
                continue
            medio, tono = q.lerp(fin, 0.5) + Z * 0.6, m.var(TRONCO if i % 2 else tuple(0.76 * x for x in TRONCO), 0.08)
            rama(m, [q - Z * 2.5 - polar(r * 0.12, a), q, q.lerp(fin, 0.25) + Z * 0.9, medio, q.lerp(fin, 0.76) + Z * 1.0, fin], [r * x for x in (0.3, 0.3, 0.25, 0.2, 0.13, 0.05)], 8, FICUS, tono)
            for s_ in (-1, 1):
                b = a + s_ * rr.uniform(0.3, 0.5)
                punta = cc + Vector((math.cos(b) * rx * 0.78, math.sin(b) * ry * 0.78, rr.uniform(-0.1, 0.25) * rz))
                o = medio if s_ > 0 else q.lerp(fin, 0.25) + Z * 0.9
                if rama_libre([o, o.lerp(punta, 0.5) + Z * 1.0, punta], r * 0.15):
                    rama(m, [o, o.lerp(punta, 0.5) + Z * 1.0, punta], [r * 0.15, r * 0.1, r * 0.03], 6, FICUS, tono, nivel=(0, 1))
        rama(m, [eje(H - 2), eje(H).lerp(cc, 0.5), cc + Z * (rz * 0.2)], [r * 0.5, r * 0.3, r * 0.12], 8, FICUS, tuple(0.7 * x for x in TRONCO))
        hojas = copa6(m, cc, (rx, ry, rz), A["hojas"], 4.3, (0.96, 0.95, 0.52), 0.2)
        for i in range(6):  # the heads of foliage that give it its clouded outline
            a = TAU * (i + 0.5) / 5 + 0.4
            o = Vector((math.cos(a) * rx * 0.55, math.sin(a) * ry * 0.55, rz * 0.4)) if i < 5 else Vector((0, 0, rz * 0.6))
            hojas += copa6(m, cc + o, (rx * 0.4, ry * 0.4, rz * 0.55), A["hojas"] // 6, 4.0, (0.96, 0.95, 0.52), 0.26)
        dados = m.rng.getstate()  # (its own dice: the rest of the tree stays as it was)
        m.rng.seed(1200 + ord(k))
        for i in range(7):  # the clumps that droop round its rim (the hero view: a crown of rounded heads, not a flat lens)
            a = TAU * (i + m.rng.uniform(-0.25, 0.25)) / 7
            cae = 0.3 * m.rng.uniform(0.45, 0.75) - 0.12  # (round 39, the rear and the side views: behind, too, the limbs show under it; it hung 3 m lower there)
            if k == "A" and math.sin(a) < -0.2:  # (the hero view: the back tree's crown stays clear of the great dome before it)
                cae = -0.2
            if k != "A" and math.sin(a) < 0.3:  # (the hero view: the front trees' crowns stand clear of their upper deck, the limbs showing under them)
                cae = -0.15
            o = Vector((math.cos(a) * rx * 0.86, math.sin(a) * ry * 0.86, -rz * cae))
            copa6(m, cc + o, (rx * 0.3, ry * 0.3, rz * 0.6), A["hojas"] // 12, 4.0, (0.84, 0.87, 0.46), 0.1)
        m.rng.setstate(dados)
        # (Round 38) the crown is an umbrella: nothing hangs under its middle, where the limbs show...
        bajo_copa = lambda v: v.z < cc.z - 0.06 * rz and ((v.x - cc.x) / rx) ** 2 + ((v.y - cc.y) / ry) ** 2 < 0.55
        hojas = [q for q in hojas if not bajo_copa(q)]
        quitar_hojas(m, bajo_copa)
        for i in range(22):  # ...and strings of leaves droop from its rim
            a = TAU * (i + rr.uniform(-0.3, 0.3)) / 22
            if (k == "A" and math.sin(a) < -0.2) or (k != "A" and rr.random() < 0.2):
                continue
            q = cc + Vector((math.cos(a) * rx * rr.uniform(0.86, 0.98), math.sin(a) * ry * rr.uniform(0.86, 0.98), -rz * 0.22))
            for j in range(rr.randint(2, 4)):
                luz = 0.85 - 0.1 * j
                ramo(m, q - Z * (1.5 * j), polar(1, a, 0.1), 2.3 - 0.3 * j, (luz, luz, luz * 0.55), MANZANO, (0, 1) if j < 2 else (0,))
        # the apples, red and gold, each on a bough of the crown's outside; most to the front, where the sheets look from
        fuera = [(q, q - cc) for q in hojas if math.sqrt(((q.x - cc.x) / rx) ** 2 + ((q.y - cc.y) / ry) ** 2 + ((q.z - cc.z) / rz) ** 2) > 0.7 and q.z > cc.z - 0.8 * rz]
        m.rng.shuffle(fuera)
        puestos = []
        for q, d in fuera:
            if len(puestos) >= A["frutos"]:
                break
            if (d.y > 0.25 * ry and m.rng.random() < 0.6) or any((q - o).length < 3.7 for o in puestos):
                continue
            puestos.append(q)
            pf = q + d.normalized() * 0.9
            nivelar(m, (0, 1, 2), bola, pf, (1.85, 1.7), 10, 6, mat=ESMALTE, col=ROJO if len(puestos) % 8 < 5 else AMARILLO)
            barra(m, pf + Z * 1.4, pf + Z * 2.0, redondo(0.08, 4), ORO, ORO_O, testa=False)
        for i in range(round(r * 9)):  # the green at its foot: bushes and ferns among the roots
            a, q = TAU * m.rng.random(), r * m.rng.uniform(2.2, 5.5)
            e = m.rng.uniform(0.9, 1.8)
            mata(m, p + polar(q, a, 0.1), (e, e, e * 1.1), 7, 1.2)
            if i % 4 == 0:
                helecho(m, p + polar(q + 1.0, a + 0.2, 0.1), m.rng.uniform(1.6, 2.6), a)
        for i in range(round(r * 14)):  # ivy up the trunk, in patches
            z, a = H * 0.8 * m.rng.random() ** 0.8, TAU * m.rng.random()
            if noise.noise(Vector((math.cos(a) * 1.3 + p.x, math.sin(a) * 1.3 + p.y, z * 0.16))) < 0.05:
                continue
            luz = m.rng.uniform(0.6, 1.0)
            ramo(m, eje(z) + polar(pt(z) * 0.98, a), polar(1, a, 0.4), m.rng.uniform(1.4, 2.4), (luz, luz, luz * 0.85), HIEDRA, (0, 1, 2) if i % 3 == 0 else (0,))
        podar(m)
    return g


def suave(pts, radios, n=2):
    """A limb's points and radii with n steps to each stretch, bent through them (Catmull-Rom): no elbows."""
    P = [Vector(p) for p in pts]
    P, R = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]], list(radios)
    ps, rs = [], []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for j in range(n):
            t = j / n
            ps.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            rs.append(R[i - 1] + (R[i] - R[i - 1]) * t)
    return ps + [P[-2]], rs + [R[-1]]


def rama_libre(pts, radio):
    """Whether a limb through pts, that thick, stays clear of every greenhouse and of the head of the stairs beside B and C."""
    for p, q in zip(pts, pts[1:]):
        for i in range(9):
            v = p.lerp(q, i / 8)
            for k, (ci, _, rd, zi, hd) in INVERNADEROS.items():
                d, R, b = math.hypot(v.x - ci[0], v.y - ci[1]), rd + radio + 0.5, 0.9 + TAMBOR.get(k, 0.0)
                if d < R and zi - radio < v.z < zi + b + 0.5 + radio + hd * math.sqrt(1 - (d / R) ** 2):
                    return False
            if 28 < v.z < 34.8 + radio and math.hypot(abs(v.x) - 26.3, v.y + 0.8) < 1.8 + radio:
                return False
    return True


def quitar_hojas(m, fuera):
    """The crown's leaves whose every corner fuera says no to."""
    deja = [i for i, (f, mat) in enumerate(zip(m.f, m.mat)) if not (mat is MANZANO and all(fuera(m.v[j]) for j in f))]
    if len(deja) < len(m.f):
        for lista in ("f", "mat", "col", "uv", "liso", "fija", "nivel"):
            setattr(m, lista, [getattr(m, lista)[i] for i in deja])


def podar(m):
    """The crown's leaves that would hang inside a greenhouse's glass are cut away (`choques` found them in four domes)."""
    domos = [(ci, rd + 0.4, zi, 0.9 + TAMBOR.get(k, 0.0) + 0.4, hd) for k, (ci, _, rd, zi, hd) in INVERNADEROS.items()]

    def dentro(v):
        for (x, y), r, z, b, h in domos:
            d = math.hypot(v.x - x, v.y - y)
            if d < r and z < v.z < z + b + h * math.sqrt(1 - (d / r) ** 2):
                return True
        return False

    deja = [i for i, (f, mat) in enumerate(zip(m.f, m.mat)) if not (mat is MANZANO and any(dentro(m.v[j]) for j in f))]
    if len(deja) < len(m.f):
        for lista in ("f", "mat", "col", "uv", "liso", "fija", "nivel"):
            setattr(m, lista, [getattr(m, lista)[i] for i in deja])


def hueco_de(c, R, p, q, ancho):
    """The gap a rail (centre c, radius R) needs where a flight of steps from p (its end at that deck) towards q crosses it:
    its angle and its half width. (Not simply p's angle: a flight that leaves a rim askew crosses the rail further on.)"""
    p, q = Vector(p), Vector(q)
    d = Vector((q.x - p.x, q.y - p.y, 0))
    L = d.length
    d /= L
    a0 = math.atan2(p.y - c[1], p.x - c[0])
    dev = []
    for i in range(-360, 361):
        a = a0 + math.pi * i / 720
        x, y = c[0] + R * math.cos(a) - p.x, c[1] + R * math.sin(a) - p.y
        if abs(x * d.y - y * d.x) < ancho / 2 + 0.45 and -1.5 < x * d.x + y * d.y < L / 2:
            dev.append(a - a0)
    return a0 + (max(dev) + min(dev)) / 2, (max(dev) - min(dev)) / 2 + 0.02


# ── The decks round each tree ────────────────────────────────────────────────────────────────────────────────────────


def hacia(k, q):
    """The plan angle from tree k's foot towards the point q."""
    c = ARBOLES[k]["c"]
    return math.atan2(q[1] - c[1], q[0] - c[0])


def mensulas(m, k, R, z, n=8, grueso=0.6):
    """The gold limbs that branch from the trunk to carry a deck: each a Y under its rim."""
    eje, r = eje_de(k), ARBOLES[k]["r"]
    for i in range(n):
        a = TAU * (i + 0.5) / n
        p0 = eje(z - 8.5) + polar(perfil(r, z - 8.5) * 0.7, a)
        nudo = eje(z - 3.4) + polar(R * 0.46, a)
        b = bezier(p0, eje(z - 5.5) + polar(R * 0.2, a), nudo, 5)
        rama(m, b, [grueso * (1 - 0.3 * j / 5) for j in range(6)], 7, FICUS, m.var(TRONCO, 0.08))
        for s in (-1, 1):
            b = bezier(nudo, eje(z - 1.7) + polar(R * 0.7, a + s * 0.12), eje(z - 1.35) + polar(R * 0.9, a + s * 0.3), 4)
            rama(m, b, [grueso * (0.66 - 0.08 * j) for j in range(5)], 6, FICUS, m.var(TRONCO, 0.08))


def cuenco(m, k, R, z, g=1.7, hondo=5.2, n=48, nr=7, radios=16):
    """(The hero view and the one from below) a tree's lowest deck sits in a dish of gilded wood: the trunk opens into it
    like the cup of a flower, and from below it is a wheel, gold ribs down it and gold rings round it."""
    eje, c = eje_de(k), Vector((*ARBOLES[k]["c"], 0))
    r0 = perfil(ARBOLES[k]["r"], z - g - hondo) * 0.8  # (sunk into the trunk's braid)

    def P(q, a, e=0.0):
        """A point of the dish: q from the trunk (0) to under the rim (1), e metres out from its skin."""
        zz = z - g - 0.6 - (hondo - 0.6) * (1 - q) ** 1.6
        o = eje(zz).lerp(c, q)
        return Vector((o.x, o.y, zz)) + polar(r0 + (R - 0.7 - r0) * q + e, a)

    vs = [P(j / nr, TAU * i / n) for j in range(nr + 1) for i in range(n)] + [c + polar(R - 0.3, TAU * i / n, z - g) for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(nr + 1) for i in range(n)]
    m.add(vs, fs, FICUS, (0.85, 0.6, 0.3), liso=True, fija=True, nivel=(0, 1, 2))  # (round 35: brown wood in its shade, as the hero view; the gold is its boughs')
    for i in range(radios):
        a = TAU * (i + 0.5) / radios
        nivelar(m, (0, 1, 2), tubo, [P(j / 8, a, 0.12) for j in range(6)], lambda t_: 0.5 - 0.14 * t_, ORO, 6, False, (1.0, 0.78, 0.3))
        for s_ in (-1, 1):  # each bough forks before the rim and meets its neighbour's in an arch
            nivelar(m, (0,), tubo, [P(0.625 + 0.375 * j / 5, a + s_ * math.pi / radios * (j / 5) ** 0.7, 0.12) for j in range(6)], lambda t_: 0.36 - 0.1 * t_, ORO, 5, False, (1.0, 0.78, 0.3))
    for q in (0.35, 0.625, 0.97):
        nivelar(m, (0, 1), tubo, [P(q, TAU * i / 40, 0.05) for i in range(40)], 0.2, ORO, 5, True, (1.0, 0.78, 0.3))


def g_lobulo(k):
    def g(m):
        c, (R0, R1) = ARBOLES[k]["c"], LOBULOS[k]
        cv, r = Vector((*c, 0)), ARBOLES[k]["r"]
        ab = hacia(k, SALON)
        pasos0 = [(ab, 2.4 / R0)]
        inv = {"A": ("centroO", "centroE"), "B": ("centroO",), "C": ("centroE",)}[k]  # N1 meets the great greenhouses' decks: A by a bridge, B and C where they overlap
        pasos1 = [(ab, 2.4 / R1)] + [(hacia(k, INVERNADEROS[g][0]), 2.4 / R1) if k == "A" else lente(c, R1 - 0.25, INVERNADEROS[g][0], INVERNADEROS[g][1]) for g in inv]
        if k == "A":  # and the bridge to the winding stair up to the high terrace
            pasos1.append((SUBIDA_A - math.atan((0.8 + SUBIDA_R) / 2 / (R1 - 0.6)), 1.6 / R1))
        libres = list(pasos1)
        if k != "A":
            # The stair down from its greenhouse's deck to this terrace, which lies under it: straight out from that deck's
            # rim on the side away from the membrane (until round 26 it left by the front, beside the membrane's tip, and
            # went through it: `choques`). No table where it lands.
            ci, Ri = INVERNADEROS[k][:2]
            th = hacia(k, ci) + math.pi - (1 if k == "B" else -1) * 0.9
            cabeza, pie_ = Vector((*ci, 0)) + polar(Ri - 0.1, th, N2), Vector((*ci, 0)) + polar(Ri + 6.3, th, N1)
            libres.append((math.atan2(pie_.y - c[1], pie_.x - c[0]), 0))
        for z, R, pasos, equipo in ((N0, R0, pasos0, "frio"), (N1, R1, pasos1, "tanques")):
            losa(m, c, R, z, hueco=perfil(r, z) + 0.9)  # (0.9: the trunk's axis sways up to 0.85 m from the deck's middle)
            barandal(m, c, R - 0.25, z, pasos)
            rc = R * 0.56
            if z == N0:  # the cold room round the trunk, under N1
                pabellon(m, c, rc, z, N1 - N0 - 1.0, 10, equipo, ab)
            else:  # N1 is an open terrace (the hero view): a few tanks against the trunk, the tables round them
                for i in range(0):
                    a = ab + math.pi + (i - 3) * 0.5
                    tanque(m, cv + polar(perfil(r, z) + 2.2, a, z), 1.35, 3.8)
                nivelar(m, (0, 1), tubo, [cv + polar(perfil(r, z) + 0.75, TAU * i / 20, z + 0.5) for i in range(20)], 0.12, CIAN, 4, True)
            nm = round(R * 0.5)
            if z == N1:  # and a ring of them nearer the trunk
                for i in range(6):
                    mesa(m, cv + polar(R * 0.52, ab + TAU * i / 6, z), ab + TAU * i / 6 + math.pi / 2, 3.2)
            for i in range(nm):  # the terrace's tables, against its rail and clear of the ways in
                a, largo = ab + TAU * (i + 0.5) / nm, 3.6 if z == N1 else 4.2
                if all(abs((a - b + math.pi) % TAU - math.pi) > 0.3 for b, _ in (libres if z == N1 else pasos)):
                    mesa(m, cv + polar(R - 0.6 - (largo * 0.36 + 0.35) * UNO, a, z), a + math.pi / 2, largo)
            for i in range(round(R * 2.7)):  # vines and wisteria down from the rim, thickest at its outer end
                a = ab + math.pi + m.rng.uniform(-1, 1) ** 3 * math.pi
                fuera_ = abs((a - ab) % TAU - math.pi) < 0.9
                colgante(m, cv + polar(R + 0.15, a, z - 1.0), m.rng.uniform(1.2, 2.9 if fuera_ else 2.2) ** 2, 1.0, polar(1, a))
                if i % 3 == 0 and z == N0 and fuera_:
                    for j in range(3):
                        glicina(m, cv + polar(R + 0.2, a + 0.1 + 0.05 * j, z - 1.0), m.rng.uniform(2.5, 4.5))
            for i in range(round(R * 0.5)):  # planters at the rim, a palm in some
                a = TAU * (i + 0.3) / round(R * 0.5)
                e = m.rng.uniform(0.9, 1.4) * UNO
                mata(m, cv + polar(R - 1.2 * UNO, a, z + 0.1), (e, e, e * 1.3), 8, 1.1 * UNO)
            if z == N0:  # a palm at each of its outer ends (the front view)
                for da in (-0.5, 0.6):
                    palmera(m, cv + polar(R - 1.2, ab + math.pi + da, z), m.rng.uniform(4.2, 5.2))
                for i in range(10):  # the slender posts that carry N1's rim, an arch between each two
                    a, b = TAU * i / 10, TAU * (i + 1) / 10
                    pa, pb = cv + polar(R1 - 0.5, a, z), cv + polar(R1 - 0.5, b, z)
                    barra(m, pa, pa + Z * (N1 - N0 - 1.0), redondo(0.14, 6), ORO, ORO_C, testa=False)
        mensulas(m, k, R0, N0)
        cuenco(m, k, R0, N0)
        mensulas(m, k, R1, N1, 6)
        if k in INVERNADEROS:  # its greenhouse, on a deck of its own towards the hall
            ci, Ri, rd, _, hd = INVERNADEROS[k]
            civ = Vector((ci[0], ci[1], 0))
            losa(m, ci, Ri, N2, g=0.8, n=40, radios=8)
            barandal(m, ci, Ri - 0.25, N2, [hueco_de(ci, Ri - 0.25, cabeza, pie_, 2.8)])
            cupula(m, ci, rd, N2, 14, 4, hd, puertas=(math.atan2(cabeza.y - ci[1], cabeza.x - ci[0]),))
            for i in range(10):
                p = civ + polar(Ri * 0.8, TAU * i / 10)
                if (p - cv).length < R1 - 1:
                    torno(m, p + Z * N1, [(0.4, 0), (0.26, 0.6), (0.24, N2 - N1 - 1.4), (0.5, N2 - N1 - 0.8)], 8, ORO, ORO_C)
            escalera(m, cabeza, pie_, 2.8)
    return g


# ── The central hall ─────────────────────────────────────────────────────────────────────────────────────────────────


def g_centro(m):
    sx, sy = SALON
    s = Vector((sx, sy, 0))
    ang = {k: math.atan2(ARBOLES[k]["c"][1] - sy, ARBOLES[k]["c"][0] - sx) for k in ARBOLES}
    for z, R, hueco in ((N0, R_SALON0, HUECO_SALON), (N1, R_SALON1, HUECO_SALON)):
        losa(m, SALON, R, z, hueco=hueco)
        pasos = [(a, 2.4 / R) for a in ang.values()] + [(-math.pi / 2, 2.4 / R)]  # to each tree, and to the front terrace
        barandal(m, SALON, R - 0.25, z, pasos)
        if hueco:
            barandal(m, SALON, hueco + 0.3, z, [(0.6 + math.pi, 0.45), (1.0, 0.45)] if z == N0 else [(0.6 + math.pi, 0.45)], paso=1.6, luces=99)  # open where each stair lands, and at N0 where the next one starts
        for k, a in ang.items():  # the bridges to each tree's deck
            c, Rk = Vector((*ARBOLES[k]["c"], 0)), LOBULOS[k][0 if z == N0 else 1]
            p0, p1 = s + polar(R - 0.6, a, z), c + polar(Rk - 0.6, a + math.pi, z)
            if (p1 - p0).dot(polar(1, a)) > 0.5:
                pasarela(m, p0, p1, 4.0, 0.0)
    caracol(m, SALON, 0.0, N0, 3.8, 2.5, 0.6)  # the way up from the ground, under the hall's middle
    caracol(m, SALON, N0, N1, 3.8, 1.5, 0.6, pie=False)  # and on up to N1, through the hall
    for k in ("centroO", "centroE"):  # from the back tree's N1 to each great greenhouse's deck (and across it, to the side tree's)
        a, b = Vector((*ARBOLES["A"]["c"], N1)), Vector((*INVERNADEROS[k][0], N1))
        d = (b - a).normalized()
        pasarela(m, a + d * (LOBULOS["A"][1] - 0.6), b - d * (INVERNADEROS[k][1] - 0.6), 4.0, 0.0)
    for i in range(6):  # the hall's columns, N0 to N1
        p = s + polar(R_SALON1 - 0.9, TAU * (i + 0.5) / 6, N0)
        torno(m, p, [(0.6, 0), (0.42, 0.5), (0.3, 1.2), (0.28, N1 - N0 - 2.4), (0.6, N1 - N0 - 1.0)], 8, ORO, ORO_C)
    ea = eje_de("A")
    for k in ("centroO", "centroE"):  # the two great greenhouses over its rear, either side of the back trunk
        ci, Ri, rd, zi, hd = INVERNADEROS[k]
        civ = Vector((ci[0], ci[1], 0))
        losa(m, ci, Ri, zi, g=0.9, n=44, radios=10)
        aA, aL = math.atan2(25 - ci[1], -ci[0]), math.atan2(-8 - ci[1], (-30 if ci[0] < 0 else 30) - ci[0])
        ol = "B" if ci[0] < 0 else "C"
        barandal(m, ci, Ri - 0.25, zi, [(aA, 3.2 / Ri), lente(ci, Ri - 0.25, ARBOLES[ol]["c"], LOBULOS[ol][1])])
        cupula(m, ci, rd, zi, 18, 5, hd, TAMBOR[k], (aA, lente(ci, Ri, ARBOLES[ol]["c"], LOBULOS[ol][1])[0]))
        lado = "B" if ci[0] < 0 else "C"
        for o in ("A", lado):  # carried by a limb from each of its two trunks, and by the living arch under it
            eo = eje_de(o)
            a = hacia(o, ci)
            q = eo(13.5) + polar(perfil(ARBOLES[o]["r"], 13.5) * 0.7, a)
            fin = civ.lerp(Vector((*ARBOLES[o]["c"], 0)), 0.22) + Z * (zi - 1.4)
            lim = bezier(q, q.lerp(fin, 0.55) + Z * 1.0, fin, 8)
            rama(m, lim, [0.95 - 0.06 * j for j in range(9)], 8, FICUS, TRONCO)
            for s_ in (-1, 1):
                rama(m, [fin, fin + polar(Ri * 0.5, a + s_ * 1.3, 0.2)], [0.5, 0.3], 6, FICUS, TRONCO)
    RA = R_ALTO  # the high terrace round the back trunk, under its crown, and its two small greenhouses (the front and rear views)
    ca = ARBOLES["A"]["c"]
    losa(m, ca, RA, N3, hueco=perfil(ARBOLES["A"]["r"], N3) + 0.9, g=1.0, n=48, radios=10)
    # each dome's own ring of deck, joined to the terrace: no rail where they overlap
    us, ut, rm = polar(1, SUBIDA_A), polar(1, SUBIDA_A + math.pi / 2), (0.8 + SUBIDA_R) / 2
    barandal(m, ca, RA - 0.25, N3, [lente(ca, RA - 0.25, *INVERNADEROS[k_][0:2]) for k_ in ("altoO", "altoE")] + [(SUBIDA_A + math.atan(rm / RA), 1.55 / RA)])
    # The way up to this terrace: a winding stair hung from a bough of the back tree, out past the rim on its north-west
    # (the rear view draws its stair on that side); a bridge to its foot from the back tree's N1, another from its head
    # to the terrace. (Until round 26 two straight flights rose from the great greenhouses' decks: with the domes' rings
    # in place they ran under them and came up through the deck: the reviewer, 2026-12-25.)
    cs = Vector((*ca, 0)) + us * (RA + 0.6 + SUBIDA_R)
    caracol(m, cs, N1, N3, SUBIDA_R, 1.5, SUBIDA_A - math.pi / 2, pie=False)
    pasarela(m, Vector((*ca, N1)) + us * (LOBULOS["A"][1] - 0.6) - ut * rm, cs - ut * rm + Z * N1, 2.4)
    pasarela(m, cs + ut * rm + Z * N3, Vector((*ca, N3)) + us * (RA - 0.6) + ut * rm, 2.4)
    q = ea(N3 + 3.0) + polar(perfil(ARBOLES["A"]["r"], N3 + 3.0) * 0.7, SUBIDA_A)
    fin = cs + Z * (N3 + 1.6)
    rama(m, bezier(q, q.lerp(fin, 0.5) + Z * 2.4, fin, 8), [0.85 - 0.05 * j for j in range(9)], 8, FICUS, TRONCO)
    mensulas(m, "A", RA, N3, 6, 0.5)
    for k_ in ("altoO", "altoE"):
        co, Ro = INVERNADEROS[k_][:2]
        losa(m, co, Ro, N3, g=0.9, n=44 if k_ == "altoO" else 36, radios=10 if k_ == "altoO" else 8)
        barandal(m, co, Ro - 0.25, N3, [lente(co, Ro - 0.25, ca, RA)])
        fin = Vector((*co, N3 - 1.4)).lerp(Vector((*ca, N3 - 1.4)), 0.2)  # a limb of the back trunk carries it
        q = ea(N3 - 9.0) + polar(perfil(ARBOLES["A"]["r"], N3 - 9.0) * 0.7, hacia("A", co))
        rama(m, bezier(q, q.lerp(fin, 0.55) + Z * 1.0, fin, 8), [0.9 - 0.06 * j for j in range(9)], 8, FICUS, TRONCO)
        for s_ in (-1, 1):
            rama(m, [fin, fin + polar(Ro * 0.55, hacia("A", co) + s_ * 1.2, 0.2)], [0.5, 0.3], 6, FICUS, TRONCO)
    for k in ("altoO", "altoE"):
        ci, Ri, rd, zi, hd = INVERNADEROS[k]
        cupula(m, ci, rd, zi, 18 if k in TAMBOR else 14, 5 if k in TAMBOR else 4, hd, TAMBOR.get(k, 0.0), (lente(ci, Ri, ca, RA)[0],) if k == "altoO" else ())
    for i in range(5):
        a = math.pi / 2 + (i - 2) * 0.42
        mesa(m, Vector((*ca, N3)) + polar(RA * 0.72, a), a + math.pi / 2, 3.4)
    for i in range(12):
        a = TAU * m.rng.random()
        colgante(m, Vector((*ca, 0)) + polar(RA + 0.15, a, N3 - 0.9), m.rng.uniform(1.2, 2.4) ** 2, 0.9, polar(1, a))
    (mx, my), Rm0, Rm1 = MIRADOR  # the front terrace under the membrane, behind the apple
    mv = Vector((mx, my, 0))
    for z, R, Rs in ((N0, Rm0, R_SALON0), (N1, Rm1, R_SALON1)):
        losa(m, MIRADOR[0], R, z, hueco=2.1, radios=8)
        barandal(m, MIRADOR[0], R - 0.25, z, [(math.pi / 2, 2.4 / R)])
        pasarela(m, mv + Vector((0, R - 0.6, z)), s + Vector((0, -(Rs - 0.6), z)), 4.0, 0.0)
        for i in range(3):
            mesa(m, mv + polar(R * 0.55, math.pi * (1.25 + 0.25 * i), z), math.pi * (1.25 + 0.25 * i) + math.pi / 2, 3.4)
    ascensor(m, MIRADOR[0], N1, -math.pi / 2)  # the lift's glass tube up through its middle (S09-B)
    for i in range(6):  # its posts, N0 to N1
        p = mv + polar(Rm1 - 0.5, TAU * (i + 0.5) / 6, N0)
        barra(m, p, p + Z * (N1 - N0 - 1.0), redondo(0.16, 6), ORO, ORO_C, testa=False)
    for e in (-1, 1):  # and the two limbs that reach under it from the side trees
        k = "B" if e < 0 else "C"
        q = eje_de(k)(8.5) + polar(perfil(ARBOLES[k]["r"], 8.5) * 0.7, hacia(k, MIRADOR[0]))
        fin = mv + Vector((e * Rm0 * 0.55, 0, N0 - 1.3))
        rama(m, bezier(q, q.lerp(fin, 0.6) + Z * 1.0, fin, 8), [0.85 - 0.05 * j for j in range(9)], 8, FICUS, TRONCO)
        for s_ in (-1, 1):
            rama(m, [fin, fin + Vector((-e * 1.5, s_ * 3.2, 0.3))], [0.5, 0.3], 6, FICUS, TRONCO)
    for a_, b_ in (("B", "C"), ("B", "A"), ("C", "A")):  # the living arches from trunk to trunk that carry the hall
        e0, e1 = eje_de(a_), eje_de(b_)
        p0, p1 = e0(7.0), e1(7.0)
        d = (p1 - p0).normalized()
        p0, p1 = p0 + d * perfil(ARBOLES[a_]["r"], 7) * 0.6, p1 - d * perfil(ARBOLES[b_]["r"], 7) * 0.6
        medio = p0.lerp(p1, 0.5).lerp(Vector((sx, sy, 0)), 0.3)
        medio.z = N0 + 3.0
        arco_ = bezier(p0, medio, p1, 14)
        rama(m, arco_, [1.15 - 0.45 * math.sin(math.pi * i / 14) for i in range(15)], 9, FICUS, TRONCO)
        for t in (0.3, 0.7):
            q = arco_[round(14 * t)]
            rama(m, [q, Vector((q.x, q.y, N0 - 1.2))], [0.45, 0.35], 6, FICUS, TRONCO)
        rama(m, [arco_[7], arco_[7].lerp(s + Z * (N0 - 1.2), 0.5) + Z * 0.6, s + polar(4, math.atan2(arco_[7].y - sy, arco_[7].x - sx), N0 - 1.2)], [0.6, 0.5, 0.4], 6, FICUS, TRONCO)
    for i in range(14):
        a = TAU * m.rng.random()
        colgante(m, s + polar(R_SALON0 + 0.15, a, N0 - 1.0), m.rng.uniform(1.2, 2.8) ** 2, 0.9, polar(1, a))


# ── The roof: the membrane, the solar leaves and the apple ───────────────────────────────────────────────────────────


def borde_membrana(t):
    """The membrane's rim, t in 0..4 round its four corners: foot, east, top, west; the lower edges hollow, the upper full."""
    der = Vector((-V_IZQ.x, V_IZQ.y, V_IZQ.z))
    esq = [V_PIE, der, V_ALTO, V_IZQ]
    i, f = int(t) % 4, t - int(t)
    a, b = esq[i], esq[(i + 1) % 4]
    medio = a.lerp(b, 0.5)
    if i in (0, 3):  # foot to tip: hollowed towards the heart
        # (Round 33 tried it climbing beside the apple and turning out at its shoulder: the sheets, enlarged, draw it
        # straight from the tip to the frame's lower side, as here.)
        # (Round 33 also tried its tips 6 m further forward, to bring them down in the hero view: the skin then passed
        # before the apple's frame and hid its sides.)
        ctrl = medio + Vector((medio.x * 0.3, -19.0, 4.0))  # (front view: the lower rim rises straight to the tip, it does not belly down)
    else:  # tip to top: a gentle arc up to the peak
        ctrl = medio + Vector((medio.x * 0.3, -5.0, 0.8))  # (front and hero views: its outline falls from the peak to the tips, it does not sag between them)
    return a * (1 - f) ** 2 + ctrl * (2 * f * (1 - f)) + b * (f * f)


def membrana(m):
    """«Cubierta principal»: a pale webbed membrane spread like two wings from the foot under the apple, hooded forward
    over it at either side (the side views), its veins uneven as a living wing's (the hero view)."""
    C = Vector((0, -36.5, 40.4))  # (round 33: 2,4 m higher and its tips 2,8 m lower: in the hero view the tips are level with the apple's top and the crest stands 0,6 of the apple above them) its heart and crest, behind the apple: a hood (side views), the peak of the front view
    na = 48.0
    rng = random.Random(606)
    costillas = sorted(na * (k + rng.uniform(-0.28, 0.28)) / 17 for k in range(17))  # where its great ribs reach the rim
    arriba, frente = Vector((0, -0.35, 0.94)), Vector((0, -1, 0.12))

    def entre(j):
        """The ribs either side of j, and how far between them (0..1)."""
        j %= na
        for a, b in zip(costillas, costillas[1:] + [costillas[0] + na]):
            if a <= j < b or a <= j + na < b:
                return a, b, ((j if j >= a else j + na) - a) / (b - a)
        return costillas[0], costillas[1], 0.0

    def P(t, j):
        bt = 4 * (j % na) / na
        q = borde_membrana(bt)
        if 1 <= bt < 3:  # the upper edge scalloped from rib to rib
            q = q.lerp(C, 0.07 * math.sin(math.pi * entre(j)[2]))
        ala = min(1.0, max(0.0, (abs(q.x) - 7) / 9)) * min(1.0, max(0.0, (C.y - q.y) / 10))  # the hood: beside the apple, not over it
        cuelga = min(1.0, max(0.0, (abs(q.x) - 5) / 10)) * min(1.0, max(0.0, (q.z - 22) / 10))  # a gull's wing: each wing hangs between the crest and its tip (front view)
        p = C.lerp(q, t)
        p.z = C.z + (q.z - C.z) * t ** 1.7  # (round 35) a shell, round over its crest (hero, front and side views), not a tent
        return p + arriba * (1.5 * (1 - t * t)) + frente * (3.0 * ala * math.sin(math.pi * t) ** 0.8) - Z * (1.0 * cuelga * math.sin(math.pi * t))

    cols = [a + (b - a) * f / 3 for a, b in zip(costillas, costillas[1:] + [costillas[0] + na]) for f in range(3)]
    nr, nc = 8, len(cols)
    vs = [P(i / nr, j) for i in range(nr + 1) for j in cols]
    fs = [(i * nc + k, i * nc + (k + 1) % nc, (i + 1) * nc + (k + 1) % nc, (i + 1) * nc + k) for i in range(nr) for k in range(nc)]
    U = lambda i, k: (k / nc * 6.5 * (0.3 + 0.7 * i / nr), i / nr * 1.3)
    uvs = [[U(i, k), U(i, k + 1), U(i + 1, k + 1), U(i + 1, k)] for i in range(nr) for k in range(nc)]
    m.add(vs, fs, MEMBRANA, (1, 1, 1), uvs, liso=True, fija=True, nivel=(0, 1, 2))
    nivelar(m, (0, 1, 2), tubo, [P(1, j) for j in cols], lambda t: 0.9 if t < 0.26 or t > 0.74 else 0.42, ORO, 6, True, ORO_C)
    for k, (a, b) in enumerate(zip(costillas, costillas[1:] + [costillas[0] + na])):
        nivelar(m, (0, 1, 2), tubo, [P(i / 8, a) for i in range(1, 9)], lambda t: 0.3 - 0.14 * t, ORO, 5, False, ORO_C)
        t0, lado = rng.uniform(0.4, 0.62), rng.choice((0.42, 0.58))  # it forks on its way out
        nivelar(m, (0, 1), tubo, [P(t0 + (1 - t0) * i / 4, a + (b - a) * lado * (i / 4) ** 1.3) for i in range(5)], lambda t: 0.17 - 0.07 * t, ORO, 4, False, ORO_C)
        for q in range(rng.choice((2, 3, 3))):  # the cross veins, each where it will, sagging to the heart
            t1 = rng.uniform(0.22, 0.92)
            t2 = min(0.97, max(0.15, t1 + rng.uniform(-0.12, 0.12)))
            pts = [P(t1 + (t2 - t1) * i / 4 - 0.035 * math.sin(math.pi * i / 4), a + (b - a) * i / 4) for i in range(5)]
            nivelar(m, (0, 1) if q else (0, 1, 2), tubo, pts, 0.11, ORO, 4, False, ORO_C)


def palmera(m, p, alto):
    """A small palm in a rim's planter."""
    p = Vector(p)
    cima = p + Vector((m.rng.uniform(-0.4, 0.4), m.rng.uniform(-0.4, 0.4), alto))
    tubo(m, bezier(p, p.lerp(cima, 0.5) + Vector((0.3, 0, 0)), cima, 5), lambda t: 0.2 - 0.07 * t, COLOR, 5, False, (0.5, 0.36, 0.2))
    for i in range(9):
        a = TAU * i / 9 + m.rng.uniform(-0.2, 0.2)
        for j in range(4):
            t = (j + 0.5) / 4
            ramo(m, cima + polar(2.3 * t, a, 0.7 * math.sin(math.pi * t * 0.9) - 1.0 * t * t), polar(0.3, a, 1), 1.2, (0.75, 1.0, 0.5), FOLLAJE, (0, 1) if j % 2 else (0, 1, 2))


def hoja_solar(m, base, punta, ancho, comba=0.1, arriba=(0, -0.75, 0.66)):
    """A solar leaf from its base to its tip: blue cells above (the side `arriba`) and, dimmer, below, rimmed and veined in gold."""
    M, L = marco(base, punta, up=Vector(arriba))
    nu, nv = 20, 6
    # (the hero and front views: its edge in five lobes a side, a vein to each notch between them)
    w = lambda t: ancho / 2 * math.sin(math.pi * min(1, t * 0.97 + 0.03)) ** 0.7 * (0.8 + 0.2 * abs(math.sin(5 * math.pi * t)) ** 0.5)
    P = lambda t, s: Vector((s * w(t), comba * L * 4 * t * (1 - t) + 0.16 * abs(s) ** 2 * w(t), t * L))
    T = TILE[SOLAR]
    with m.con(M):
        vs = [P(i / nu, j / nv * 2 - 1) for i in range(nu + 1) for j in range(nv + 1)]
        fs = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
        uvs = [[(vs[q].x / T, vs[q].z / T) for q in f] for f in fs]
        m.add(vs, fs, SOLAR, (1, 1, 1), uvs, liso=True, fija=True, nivel=(0, 1, 2))
        m.add([v - Vector((0, 0.14, 0)) for v in vs], [f[::-1] for f in fs], SOLAR, (0.7, 0.74, 0.9), uvs, liso=True, fija=True, nivel=(0, 1, 2))  # glazed below too (side views)
        for s in (-1, 1):
            nivelar(m, (0, 1, 2), tubo, [P(i / nu, s) for i in range(nu + 1)], 0.28, ORO, 5, False, ORO_C)
        nivelar(m, (0, 1, 2), tubo, [P(i / nu, 0) + Vector((0, 0.05, 0)) for i in range(nu + 1)], lambda t: 0.42 - 0.26 * t, ORO, 5, False, ORO_C)
        for i in range(1, 5):
            t = i / 5
            for s in (-1, 1):
                nivelar(m, (0, 1, 2) if i % 2 else (0, 1), tubo, [P(t - 0.13 * (1 - q), s * q) + Vector((0, 0.04, 0)) for q in (0, 0.5, 1)], 0.15, ORO, 4, False, ORO_C)


def hojas_solares(m):
    """«Cuatro pétalos solares»: two forked gold stalks, one from each tip of the membrane, a leaf on each arm."""
    # (the hero view draws the high ones, 22 and 17 m long; the front view the low ones, 15 m long at 36 m)
    for e, hojas in ((-1, ((Vector((-22.5, -24, 50.0)), Vector((-45, -27, 55.0)), 7.4), (Vector((-23, -25, 37)), Vector((-41, -29, 41.5)), 6.4))),
                     (1, ((Vector((20, -24, 47.0)), Vector((37.5, -27, 50.5)), 7.0), (Vector((23, -25, 36)), Vector((39.5, -29, 39.5)), 6.2)))):
        pie = Vector((e * abs(V_IZQ.x), V_IZQ.y, V_IZQ.z))
        nudo = pie + Vector((e * 0.5, -2.5, 3.0))
        tubo(m, [pie - Z * 0.8, pie, nudo], 0.95, ORO, 7, False, ORO_C)  # (round 33: the tips came down 2,4 m; its stub stays over the heads on the high terrace)
        for base, punta, ancho in hojas:
            ctrl = nudo.lerp(base, 0.45) + Vector((-e * 3.5, -3.0, 1.5 if base.z > nudo.z + 6 else -1.0))
            # (the hero view: a stout gold stalk that swells just before the leaf; it ends no wider than the leaf's
            # own start, half a metre: opened to its very end, its flat cap showed as a gold disc 2.2 m across)
            tubo(m, bezier(nudo, ctrl, base, 14), lambda t: 0.85 - 0.4 * t + 0.24 * math.exp(-(((t - 0.84) / 0.08) ** 2)), ORO, 6, False, ORO_C)
            hoja_solar(m, base, punta, ancho)


SILUETA = ((0, 0.8), (0.24, 0.92), (0.5, 1.0), (0.76, 0.92), (0.94, 0.66), (1.0, 0.3), (0.97, -0.02), (0.87, -0.33), (0.71, -0.61), (0.52, -0.84), (0.32, -0.98), (0.14, -0.97), (0, -0.89))


def silueta(t):
    """The apple's outline (unit half width), t round from its top, traced off the hero view (round 35): a heart, its two
    round shoulders either side of the stalk's dip, widest a third of the way down, a narrow foot with its notch."""
    d = abs((t + math.pi) % TAU - math.pi) / math.pi * 12
    lado = 1.0 if (t % TAU) < math.pi else -1.0
    i = min(11, int(d))
    f = d - i
    q = lambda k: Vector((-SILUETA[-k][0], SILUETA[-k][1])) if k < 0 else Vector((-SILUETA[24 - k][0], SILUETA[24 - k][1])) if k > 12 else Vector(SILUETA[k])
    p0, p1, p2, p3 = q(i - 1), q(i), q(i + 1), q(i + 2)
    p = 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
    return p.x * lado, p.y


def marco_manzana(t):
    """The gold frame's outer line: the apple's, 1,35 m out, drawn down to a point at the membrane's foot."""
    a, b, _ = MANZANA
    d = math.pi - abs((t + math.pi) % TAU - math.pi)  # from the foot
    lado = 1.0 if (t % TAU) < math.pi else -1.0
    zona = 0.8

    def fuera(u):
        x, z = silueta(u)
        x, z = x * a, z * b
        q = math.hypot(x, z)
        return x * (1 + 1.35 / q), z * (1 + 1.35 / q)

    if d >= zona:
        return fuera(t)
    x, z = fuera(math.pi - lado * zona)  # below there, straight (a little hollow) to the point
    s = 1 - d / zona
    return x * (1 - s) ** 1.25, z + (V_PIE.z - EMBLEMA.z - z) * s


def emblema_manzana(m):
    """The great apple before the membrane: glossy red, its gold frame, its leaf and stalk, the struts that hold it."""
    a, b, d = MANZANA
    nt, nr = 48, 9
    for cara in (-1, 1):
        vs = [EMBLEMA + Vector((silueta(TAU * j / nt)[0] * a * math.sin(math.pi / 2 * i / nr), cara * d * math.cos(math.pi / 2 * i / nr), silueta(TAU * j / nt)[1] * b * math.sin(math.pi / 2 * i / nr))) for i in range(nr + 1) for j in range(nt)]
        fs = [(i * nt + j, i * nt + (j + 1) % nt, (i + 1) * nt + (j + 1) % nt, (i + 1) * nt + j)[::cara] for i in range(nr) for j in range(nt)]
        b0 = len(m.col)
        m.add(vs, fs, ESMALTE, ROJO, [[(0, 0)] * 4] * len(fs), liso=True, fija=True, nivel=(0, 1, 2))
        for q, f in enumerate(fs):  # the sheet's painted gloss: lighter up and to the west, a white shine, deep red below
            c = sum((vs[v] for v in f), Vector()) / 4 - EMBLEMA
            x, z = c.x / a, c.z / b
            luz = max(0.0, min(1.0, 0.5 - 0.35 * x + 0.55 * z))
            brillo = max(0.0, 1 - math.hypot((x + 0.42) / 0.3, (z - 0.42) / 0.2)) ** 0.7 * 0.75
            col = Vector((0.6, 0.02, 0.03)).lerp(Vector((0.97, 0.12, 0.08)), luz).lerp(Vector((1, 0.9, 0.86)), brillo)
            m.col[b0 + q] = tuple(col)
    # the frame: a broad band of gold round it, pointed at its foot
    ext, inte = [marco_manzana(TAU * j / nt) for j in range(nt)], [(silueta(TAU * j / nt)[0] * a * 0.97, silueta(TAU * j / nt)[1] * b * 0.97) for j in range(nt)]
    for y, cara in ((-0.75, 1), (0.75, -1)):
        vs = [EMBLEMA + Vector((x, y, z)) for q in (inte, ext) for x, z in q]
        m.add(vs, [(j, (j + 1) % nt, nt + (j + 1) % nt, nt + j)[::cara] for j in range(nt)], ORO, ORO_MARCO, fija=True, nivel=(0, 1, 2))
    vs = [EMBLEMA + Vector((x, y, z)) for y in (-0.75, 0.75) for x, z in ext]
    m.add(vs, [(j, nt + j, nt + (j + 1) % nt, (j + 1) % nt) for j in range(nt)], ORO, ORO_O, fija=True, nivel=(0, 1, 2))
    nivelar(m, (0, 1), tubo, [EMBLEMA + Vector((x * 0.6 + xi * 0.4, -0.8, z * 0.6 + zi * 0.4)) for (x, z), (xi, zi) in zip(ext, inte)], 0.16, ORO, 4, True, (1.0, 0.8, 0.35))
    cima = EMBLEMA + Vector((0, 0, b * 0.72))
    nivelar(m, (0, 1, 2), tubo, bezier(cima, cima + Vector((-0.2, -0.7, 2.4)), cima + Vector((-1.3, -1.0, 4.4)), 6), lambda t: 0.46 - 0.16 * t + 0.34 * t ** 6, ORO, 6, False, ORO_O)
    # the leaf: a green almond up and to the east of the stalk
    base, punta = cima + Vector((0.5, -1.2, 1.5)), cima + Vector((8.0, -1.4, 7.2))
    M, L = marco(base, punta, up=Vector((0, -1, 0)))
    w = lambda t: 2.15 * math.sin(math.pi * min(1, t * 0.96 + 0.04)) ** 0.75
    with m.con(M):
        for cara in (-1, 1):
            vs = [Vector((s * w(i / 10), cara * 0.5 * (1 - s * s) * math.sin(math.pi * i / 10) ** 0.5, i / 10 * L)) for i in range(11) for s in (-1, -0.5, 0, 0.5, 1)]
            fs = [(i * 5 + j, i * 5 + j + 1, (i + 1) * 5 + j + 1, (i + 1) * 5 + j)[::cara] for i in range(10) for j in range(4)]
            m.add(vs, fs, ESMALTE, VERDE, [[(0, 0)] * 4] * len(fs), liso=True, fija=True, nivel=(0, 1, 2))
        for s in (-1, 1):
            nivelar(m, (0, 1, 2), tubo, [Vector((s * w(i / 10), 0, i / 10 * L)) for i in range(11)], 0.2, ORO, 5, False, ORO_C)
        nivelar(m, (0, 1), tubo, [Vector((0, 0.5 * math.sin(math.pi * i / 10) ** 0.5 + 0.03, i / 10 * L)) for i in range(11)], 0.09, ORO, 4, False, (0.5, 0.85, 0.2))
    for x, z in ((-5, 3), (5, 3), (-4, -3.5), (4, -3.5), (0, 0)):  # the struts back to the membrane
        p = EMBLEMA + Vector((x, d * 0.5, z))
        tubo(m, [p, p + Vector((0, 2.4, 1.0))], 0.28, ORO, 5, False, ORO_O)


def g_cubierta(m):
    membrana(m)
    hojas_solares(m)
    emblema_manzana(m)


# ── The lake and the Mini Comandante BIO-001 ─────────────────────────────────────────────────────────────────────────


def roca_calida(m, *a, **k):
    """The kit's boulder warmed to the sheets' stone, a rosy tan (its moss stays green)."""
    b = len(m.col)
    roca(m, *a, **k)
    m.col[b:] = [c if mt == MUSGO else (c[0], c[1] * 0.86, c[2] * 0.76) for c, mt in zip(m.col[b:], m.mat[b:])]


def canto(m, c, s, semilla, rz=0.0, musgo=0.35, sub=2):
    """(Round 33) a river boulder of size s = (x, y, z) sitting on its c: round and worn, as the sheets' stones are (the
    kit's is chiselled), a few soft lumps to it, lighter above, moss on some of what looks up. One skin, its moss
    painted on it: a second material would be a second skin and a hard seam round every patch (seen in the game).
    sub: 2 is 80 faces, enough from afar; 3, 320, for a great stone one stands beside."""
    import bmesh

    rng = random.Random(semilla)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    lob = [(Vector([rng.uniform(-1, 1) for _ in range(3)]).normalized(), rng.uniform(-0.16, 0.22)) for _ in range(5)]
    for v in bm.verts:
        d = v.co.normalized()
        k = 1 + sum(a * max(0.0, d.dot(n)) ** 2 for n, a in lob)
        z = max(d.z * k, -0.45 + (d.z * k + 0.45) * 0.15)  # it sits: its underside nearly flat
        v.co = Vector((d.x * k * s[0] / 2, d.y * k * s[1] / 2, (z + 0.5) / 1.5 * s[2]))
    bm.normal_update()  # (the reviewer of round 33) or f.normal below is the sphere's, and the light top and the moss fall where it looked before it was squashed
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    M = giro(rz, c)
    vs = [M @ v.co for v in bm.verts]
    tono = rng.uniform(0.86, 1.04)
    manchas = [(Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(0.9, 1.6))).normalized(), rng.uniform(0.80, 0.93)) for _ in range(3)] if rng.random() < musgo * 2 else []
    fs, cols = [], []
    for f in bm.faces:
        n = f.normal
        k = tono * (0.66 + 0.3 * max(0.0, n.z))
        verde = any(n.dot(d) > ancho for d, ancho in manchas)  # its moss: a patch or three on what looks up, not a speckle
        fs.append(tuple(v.index for v in f.verts))
        cols.append((0.5 * k, 0.72 * k, 0.3 * k) if verde else (min(1, k), min(1, k * 0.86), min(1, k * 0.76)))
    b = len(m.col)
    m.add(vs, fs, PIEDRA, (1, 1, 1), liso=True, fija=True)
    m.col[b:] = cols
    bm.free()


def macizo(m, p, e, bajo=False):
    """(The hero view) a round head of green, bright as the sheet's, under a bush's leaves: the garden is lumps, not sprigs.
    bajo: a cushion under the knee, for the clearing one walks: the plan's ground takes whatever is hard from knee to
    head for a wall (round 30: the first of them stood on the first steps of the stair under the hall)."""
    h = 0.42 if bajo else e * 0.62
    nivelar(m, (0, 1), bola, Vector(p) + Z * (0.05 if bajo else e * 0.22), (e * 0.8, h), 7, 4, mat=MUSGO, col=m.var((0.8, 1.0, 0.42), 0.1))


def g_agua(m):
    (cx, cy), rx, ry, za = LAGO
    c = Vector((cx, cy, 0))
    E = lambda a, k=1.0, z=0.0: c + Vector((rx * k * math.cos(a), ry * k * math.sin(a), z))
    n = 40
    m.add([E(TAU * i / n, 1.0, za) for i in range(n)], [tuple(range(n))], LAGUNA, (1, 1, 1), fija=True, nivel=(0, 1, 2))
    vs = [E(TAU * i / n, k, z) for i in range(n) for k, z in ((1.0, za + 0.05), (1.22, 0.0))]  # the bank
    m.add(vs, [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)], MUSGO, (0.8, 0.9, 0.6), fija=True, nivel=(0, 1, 2))
    presas = (-2.6, -1.85, -1.33, -0.7)  # the small weirs that spill over it, each in a gap of its stones
    # The great stones of its rim (the hero view: big, and touching). They fill what each two weirs leave between them, the
    # last one beside a weir clear of its fall by 1.45 m from its middle, lumps and all (a stone's lumps stretch it to 1.35).
    piedras, bordes = [], sorted(presas) + [min(presas) + TAU]
    for a0, a1 in zip(bordes, bordes[1:]):
        fino = [a0 + (a1 - a0) * j / 400 for j in range(401)]
        largo = [0.0]
        for u, v in zip(fino, fino[1:]):
            largo.append(largo[-1] + (E(u, 1.08) - E(v, 1.08)).length)
        libre = largo[-1] - 2.9
        s = min(5.4, libre / 1.35)
        n_ = 1 + max(0, math.ceil((libre - 1.35 * s) / (s * 0.76)))
        for j in range(n_):
            d = 1.45 + (0.675 * s + (libre - 1.35 * s) * j / (n_ - 1) if n_ > 1 else libre / 2)
            q_ = m.rng.uniform(0.86, 1.0)
            piedras.append((fino[min(range(401), key=lambda i_: abs(largo[i_] - d))], s * q_, m.rng.uniform(2.3, 3.0) * min(1, s / 4.5)))
    for i, (a, s, alto_) in enumerate(piedras):
        nivelar(m, (0,), canto, E(a, 1.08, 0.0) - Z * 0.3, (s, s * 0.8, alto_ + 0.5), 600 + i, a, 0.5, 3)
        nivelar(m, (1, 2), canto, E(a, 1.08, 0.0) - Z * 0.3, (s, s * 0.8, alto_ + 0.5), 600 + i, a, 0.5, 2)
    for i, a in enumerate(presas):  # (the hero view: white water stepping down between the stones into a small pool)
        lado = Vector((-math.sin(a), math.cos(a), 0)) * 1.05
        p0, p1, p2, p3 = E(a, 0.97, za + 0.03), E(a, 1.1, za + 0.03), E(a, 1.19, 0.5), E(a, 1.3, 0.06)
        m.add([p0 - lado, p0 + lado, p1 + lado, p1 - lado, p2 - lado * 1.15, p2 + lado * 1.15, p3 + lado * 1.3, p3 - lado * 1.3], [(0, 1, 2, 3), (3, 2, 5, 4), (4, 5, 6, 7)], SAVIA, (0.8, 0.95, 1.0), fija=True, nivel=(0, 1, 2))
        for s_ in (-0.6, -0.15, 0.3, 0.7):  # its threads of foam
            m.add([q + lado * s_ + d for q in (p1, p2) for d in (-lado * 0.09 + Z * 0.03, lado * 0.09 + Z * 0.03)][:2] + [p2 + lado * 1.15 * s_ + lado * 0.1 + Z * 0.03, p2 + lado * 1.15 * s_ - lado * 0.1 + Z * 0.03], [(0, 1, 2, 3)], CIAN, (1, 1, 1), fija=True, nivel=(0, 1))
        with m.con(Matrix.Translation(E(a, 1.36, 0.0))):  # the pool at its foot, ringed in small stones
            m.add([polar(1.9, TAU * j / 10, 0.07) for j in range(10)], [tuple(range(10))], LAGUNA, (1, 1, 1), fija=True, nivel=(0, 1, 2))
        for j in range(5):
            b = a + math.pi * (0.5 + j / 4) - math.pi  # round its outer side
            nivelar(m, (0, 1), canto, E(a, 1.36, 0.0) + polar(2.1, a + (j - 2) * 0.7) - Z * 0.15, (1.5, 1.3, 0.9), 640 + 5 * i + j, b, 0.5)
    eje = Vector((*AGUA_EJE, 0))
    for r_ in (2.2, 3.8, 5.6, 7.6):  # the rings where the water lands
        with m.con(Matrix.Translation(eje)):
            anillo(m, r_ - 0.14, r_ + 0.14, za + 0.04, CIAN, (1, 1, 1), 28, nivel=(0, 1, 2) if r_ < 5 else (0, 1))
    for i in range(30):  # lilies
        a, k = TAU * m.rng.random(), m.rng.uniform(0.3, 0.9)
        p = E(a, k, za + 0.05)
        if (p - eje).to_2d().length < 2.5:
            continue
        m.add([p + polar(0.9, TAU * j / 8) for j in range(8)], [tuple(range(8))], COLOR, (0.3, 0.62, 0.16), fija=True, nivel=(0, 1))
        if i % 2:
            bola(m, p + Z * 0.25, (0.3, 0.25), 6, 4, mat=COLOR, col=(1.0, 0.7, 0.8))
    for i in range(70):  # the green of the clearing between the three trees: bushes, ferns and flowers on the ground
        p = Vector((m.rng.uniform(-34, 34), m.rng.uniform(-22, 24), 0.05))
        if ((p.x - cx) / (rx * 1.25)) ** 2 + ((p.y - cy) / (ry * 1.25)) ** 2 < 1 or any((p.to_2d() - Vector(A["c"])).length < A["r"] * 2.4 for A in ARBOLES.values()):
            continue
        e = m.rng.uniform(1.0, 2.0)
        macizo(m, p, e, True)
        mata(m, p, (e, e, e * 1.1), 8, 1.3)
        if i % 3 == 0:
            helecho(m, p + Vector((1.2, 0.4, 0)), m.rng.uniform(1.6, 2.6), m.rng.random() * TAU)
        if i % 4 == 0:
            for j in range(4):
                ramo(m, p + Vector((m.rng.uniform(-0.8, 0.8), m.rng.uniform(-0.8, 0.8), e * 0.9)), (0, -0.5, 1), 0.9, mat=FLORES)
    for i in range(40):  # the green and the flowers of its bank
        a = TAU * m.rng.random()
        p = E(a, m.rng.uniform(1.1, 1.45), 0.1)
        e = m.rng.uniform(0.8, 1.6)
        macizo(m, p, e, math.sin(a) < 0.1)  # (low along the front bank: tall, they closed pockets between the stones and the weirs)
        mata(m, p, (e, e, e * 1.1), 7, 1.1)
        if i % 3 == 0:
            for j in range(4):
                ramo(m, p + Vector((m.rng.uniform(-0.6, 0.6), m.rng.uniform(-0.6, 0.6), e * 0.9)), (0, -0.5, 1), 0.8, mat=FLORES)
    dados = m.rng.getstate()
    m.rng.seed(1906)
    for a in (0.45, 1.05, 1.9, 2.7):  # (the hero view: palms in the garden behind the pool; none in the stream that feeds it)
        palmera(m, E(a, 1.5, 0.0), m.rng.uniform(3.6, 5.0))
    m.rng.setstate(dados)
    orilla = [E(2.5, 0.96, za + 0.03), Vector((-17, -13, 0.7)), Vector((-13, -3, 0.75)), Vector((-5, 6, 0.8)), Vector((3, 13, 0.85))]
    for q in range(len(orilla) - 1):  # the stream that feeds it, from under the hall (the hero view)
        a_, b_ = orilla[q], orilla[q + 1]
        lado = (b_ - a_).cross(Z).normalized()
        wa, wb = 2.6 - 0.45 * q, 2.6 - 0.45 * (q + 1)
        m.add([a_ - lado * wa, a_ + lado * wa, b_ + lado * wb, b_ - lado * wb], [(0, 3, 2, 1)], LAGUNA, (1, 1, 1), fija=True, nivel=(0, 1, 2))
        for s in (-1, 1):
            for t in (0.2, 0.7):
                e = m.rng.uniform(1.4, 2.4)
                nivelar(m, (0, 1, 2), roca_calida, a_.lerp(b_, t) + lado * s * (wa + 0.8) - Z * 0.6, (e, e * 0.8, e * 0.7), 700 + q * 4 + int(t * 10) + s, 0.0, 0.5)
                mata(m, a_.lerp(b_, t + 0.15) + lado * s * (wa + 1.6) - Z * 0.5, (1.2, 1.2, 1.3), 7, 1.1)
    for i in range(10):  # the spray at its foot
        a = TAU * i / 10
        nivelar(m, (0, 1), tubo, bezier(eje + polar(1.2, a, za + 0.2), eje + polar(2.2, a, za + 2.0), eje + polar(3.4, a, za + 0.1), 6), 0.1, SAVIA, 4, False, (0.8, 0.95, 1.0))


def flor_de_agua(m, p, n, e, niv=(0,)):
    """One of its flowers (S10-C): six petals of pale lilac water, a white light at their heart."""
    n = Vector(n).normalized()
    u = n.orthogonal().normalized()
    v = n.cross(u)
    vs, fs, col = [], [], []
    for i in range(6):
        a = TAU * i / 6
        d, l = u * math.cos(a) + v * math.sin(a), v * math.cos(a) - u * math.sin(a)
        b = len(vs)
        vs += [p, p + d * e * 0.5 + l * e * 0.24 + n * e * 0.3, p + d * e * 0.55 + n * e * 0.2, p + d * e * 0.5 - l * e * 0.24 + n * e * 0.3, p + d * e + n * e * 0.22]
        fs += [(b, b + 2, b + 1), (b, b + 3, b + 2), (b + 1, b + 2, b + 4), (b + 2, b + 3, b + 4)]
    b0 = len(m.col)
    m.add(vs, fs + [f[::-1] for f in fs], ESMALTE, (0.8, 0.7, 1.0), liso=True, fija=True, nivel=niv)
    for i in range(len(fs)):
        m.col[b0 + i] = m.col[b0 + len(fs) + i] = (0.93, 0.84, 1.0) if i % 4 < 2 else (0.74, 0.6, 1.0)
    nivelar(m, (0,), bola, p + n * e * 0.12, (e * 0.16, e * 0.16), 6, 4, mat=CASCADA, col=(1, 1, 1))


def gota(m, p, largo, e):
    """A drop hanging by its thread of water."""
    q = p - Z * largo
    nivelar(m, (0,), tubo, [p, p.lerp(q, 0.5), q], lambda t: 0.05 + 0.05 * t, SAVIA, 4, False, (0.8, 0.94, 1.0))
    nivelar(m, (0,), torno, q - Z * 2.2 * e, [(0.01, 0), (0.62 * e, 0.35 * e), (0.8 * e, 0.8 * e), (0.45 * e, 1.5 * e), (0.06, 2.3 * e)], 8, CASCADA, (1, 1, 1))


def g_comandante(m):
    """The Mini Comandante BIO-001 (S10-C and S10-D; the plantilla's side views and sections): a whole tree of water in
    the lake, behind the apple and under the membrane's shell: its roots spread over the pool, its trunk is a loose braid
    of living water, and it opens into three tiers of limbs that arch out and droop, with their flowers and drops."""
    eje, za, rr = Vector((*AGUA_EJE, 0)), LAGO[3], m.rng
    R = lambda z: 1.75 + 3.6 * math.exp(-(z - za) / 2.3) + 1.1 * max(0.0, (z - 8) / 6) ** 2
    colores = ((CASCADA, (1, 1, 1)), (SAVIA, (0.8, 0.94, 1.0)), (AGUAVIVA, (1, 1, 1)), (CASCADA, (0.75, 0.9, 1.0)))
    torno(m, eje + Z * za, [(R(z) * 0.72, z - za) for z in (za, 2.2, 3.6, 5.5, 8, 11, 14, 16.5)] + [(0.9, 18.0), (0.05, 19.5)], 14, CASCADA, (0.8, 0.92, 1.0))
    # Each tier: how many limbs, where they leave the trunk, the height of their arch and of their tip, their reach east and west,
    # to the back and to the front (there the apple and the membrane's foot stand).
    pisos = ((9, 9.0, 20.5, 16.0, 13.5, 8.3, 5.2), (8, 12.0, 29.0, 24.5, 13.5, 8.6, 4.0), (7, 14.5, 36.0, 32.0, 9.0, 8.0, 2.8))
    k = 0
    for n_, z0, cima, fin, rx, atras, frente in pisos:
        for i in range(n_):
            a = TAU * (i + 0.5 + rr.uniform(-0.18, 0.18)) / n_ + 0.3 * z0
            mat, col = colores[k % 4]
            k += 1
            gira = 0.11 * (1 if k % 3 else -1)
            q = rr.uniform(0.88, 1.0)
            fuera = Vector((math.cos(a) * rx * q, math.sin(a) * (atras if math.sin(a) > 0 else frente) * q, 0))
            r0 = rr.uniform(0.6, 0.82)
            # its root and its strand of the trunk, wound a little, up to where it leaves it
            tr = []
            z = za - 0.5
            while z < z0:
                tr.append(eje + polar(R(z) * 0.82 + (0.25 if k % 2 else 0), a - gira * (z0 - z), z))
                z += 1.0 if z < 5 else 1.7
            p0 = eje + polar(R(z0) * 0.8, a, z0)
            t0 = tr[0] + polar(rr.uniform(0.8, 2.2), a - gira * z0 + rr.uniform(-0.3, 0.3), -0.25)
            c1 = p0 + Z * (cima - z0) * 0.62 + fuera * 0.12
            c2 = eje + fuera * 0.72 + Z * (cima + (cima - fin) * 0.9)
            p3 = eje + fuera + Z * fin
            B = lambda t: p0 * (1 - t) ** 3 + c1 * (3 * t * (1 - t) ** 2) + c2 * (3 * t * t * (1 - t)) + p3 * t ** 3
            brazo = [B(j / 12) for j in range(13)]
            n0 = len(tr) + 1
            pts = [t0] + tr + brazo
            grosor = lambda t, n0=n0, N=len(pts), r0=r0: r0 * (0.35 + 0.65 * min(1, t * (N - 1) / 3)) if t * (N - 1) < n0 else r0 * (1 - 0.9 * ((t * (N - 1) - n0) / (N - 1 - n0)) ** 1.15) + 0.02
            nivelar(m, (0,), tubo, pts, grosor, mat, 6, False, col)
            nivelar(m, (1, 2), tubo, pts[::2] + [pts[-1]], grosor, mat, 4, False, col)
            for j, t in enumerate((0.42, 0.62, 0.8)):  # the shoots off it, curling up and over
                p = B(t)
                b = a + (1 if (j + k) % 2 else -1) * rr.uniform(0.5, 0.9)
                L = rr.uniform(1.8, 3.2) * (1.15 - 0.4 * t)
                lat = Vector((math.cos(b), math.sin(b) * (0.8 if math.sin(b) > 0 else 0.45), 0))
                br = [p, p + lat * L * 0.35 + Z * L * 0.35, p + lat * L * 0.8 + Z * L * 0.42, p + lat * L * 1.1 + Z * L * 0.1]
                nivelar(m, (0,), tubo, bezier(br[0], br[1], br[2], 5) + [br[3]], lambda t_: 0.24 - 0.2 * t_, SAVIA if j % 2 else mat, 5, False, (0.8, 0.94, 1.0) if j % 2 else col)
                if (k + j) % 3 == 0:
                    gota(m, br[3], rr.uniform(0.6, 1.6), rr.uniform(0.3, 0.45))
                elif (k + j) % 3 == 1:
                    flor_de_agua(m, br[2] + Z * 0.15, lat * 0.5 + Z, rr.uniform(1.0, 1.4))
            gota(m, p3, rr.uniform(0.9, 2.4), rr.uniform(0.42, 0.62))
            if k % 2:
                flor_de_agua(m, B(0.9) + Z * 0.2, fuera * 0.06 + Z, rr.uniform(1.3, 1.8), (0, 1, 2))
    for i in range(7):  # the flowers on its trunk and among its roots
        z = (3.2, 4.4, 7.5, 9.8, 12.0, 3.6, 6.0)[i]
        a = 2.3 * i + 0.6
        flor_de_agua(m, eje + polar(R(z) + 0.55, a, z), polar(1, a, 0.5), rr.uniform(1.0, 1.5), (0, 1))
    for i in range(16):  # the fine threads that wind over the braid, brighter
        a, g_ = TAU * i / 16, 0.16 * (1 if i % 2 else -1)
        nivelar(m, (0,), tubo, [eje + polar(R(z) * 0.95 + 0.3, a + g_ * z, z) for z in (za, 1.8, 3, 4.5, 6.5, 9, 11.5, 14)], 0.09, CIAN, 4, False, (0.85, 0.97, 1.0))


# ── The groups, each with its centre (they pick their level of detail apart) ─────────────────────────────────────────

GRUPOS = {
    **{"arbol" + k: (g_arbol(k), (*A["c"], 26)) for k, A in ARBOLES.items()},
    **{"lobulo" + k: (g_lobulo(k), (*A["c"], 22)) for k, A in ARBOLES.items()},
    "centro": (g_centro, (0, 6, 24)),
    "cubierta": (g_cubierta, (0, -12, 32)),
    "agua": (g_agua, (0, -21, 6)),
    "comandante": (g_comandante, (0, -35, 18)),
}


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    GRUPOS[grupo][0](m)
    return m


# ── The plantilla's views ────────────────────────────────────────────────────────────────────────────────────────────

# view: its box in the plantilla (1536 x 1024), then either the direction it looks from, metres across and up and the
# centre; or "persp", the target, the eye and the lens.
VISTAS = {
    "hero": ((0, 60, 670, 440), "persp", (-1, -4, 22.0), (101, -898, 180.5), 262.0),
    "frontal": ((680, 10, 1090, 225), (0, -1, 0), (123.0, 64.7), (0, 0, 28.5)),
    "posterior": ((1100, 10, 1530, 225), (0, 1, 0), (126.0, 63.0), (0, 0, 27.8)),
    "lateral-izq": ((680, 235, 1090, 435), (-1, 0, 0), (126.0, 61.5), (0, 2, 27.1)),
    "lateral-der": ((1100, 235, 1530, 435), (1, 0, 0), (132.0, 61.5), (0, 2, 27.1)),
    "cenital": ((5, 445, 355, 675), (0, 0, 1), (141.0, 92.6), (0, -2, 0)),  # (wider than the sheet: the model is deeper, the lake out in front as in the hero view)
    "inferior": ((365, 445, 690, 675), (0, 0, -1), (131.0, 92.7), (0, -2, 0)),
}


def luces_de_lamina():
    """The sheet's look: a bright day over white, the sun from the front and the west, a fill from the front and the east
    (the renders only: the game lights it its own way)."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.93, 1.0, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("CIELO_E", "0.8"))
    for i, o in enumerate([o for o in s.objects if o.type == "LIGHT"]):
        o.data.use_shadow = i == 0 and os.environ.get("SOMBRAS", "1") == "1"
        if i:
            o.data.energy, o.data.color = 1.5, (1.0, 0.95, 0.85)
            o.rotation_euler = Vector((-0.5, 0.75, -0.42)).to_track_quat("-Z", "Y").to_euler()
    bajo = bpy.data.objects.new("bajo", bpy.data.lights.new("bajo", "SUN"))  # and a glow from the ground: the gold under the decks
    bajo.data.energy, bajo.data.color, bajo.data.use_shadow = 1.6, (1.0, 0.9, 0.72), False
    bajo.rotation_euler = (math.pi, 0, 0)
    s.collection.objects.link(bajo)
    for n in ("laguna", "aguaviva", "savia"):  # the waters keep their own colour, whatever sky they would mirror
        if n in bpy.data.materials:
            bpy.data.materials[n].node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.0


def bajo_tierra():
    """What lies under the ground (the trunks' feet, the roots' ends) is not drawn in the sheet's views: a holdout box."""
    mat = bpy.data.materials.new("nada")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out, h = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeHoldout")
    nt.links.new(h.outputs[0], out.inputs[0])
    L, z0, z1 = 400.0, -40.0, -0.06
    vs = [(x, y, z) for z in (z0, z1) for x, y in ((-L, -L), (L, -L), (L, L), (-L, L))]
    fs = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new("nada")
    me.from_pydata(vs, [], fs)
    me.materials.append(mat)
    ob = bpy.data.objects.new("nada", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def foto_lejos(ruta, hacia_, centro, ancho, alto, px=620, persp=None, lente=50):
    s = bpy.context.scene
    cam = s.camera
    cam.data.clip_start, cam.data.clip_end = 0.5, 3000
    s.render.resolution_y, s.render.resolution_x = px, round(px * ancho / alto)
    c = Vector(centro)
    if persp:
        cam.data.type, cam.data.lens, cam.location = "PERSP", lente, Vector(persp)
        cam.data.sensor_fit = "HORIZONTAL"
        cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    else:
        d = Vector(hacia_)
        cam.data.type, cam.data.ortho_scale, cam.location = "ORTHO", max(ancho, alto), c + d * 900
        cam.data.clip_start = 900 + 10.5 if d.z < -0.9 else 0.5  # from below: the structure, cut over the roots (the sheet's «estructura»)
        cam.rotation_euler = (0, 0, 0) if d.z > 0.9 else (math.pi, 0, math.pi) if d.z < -0.9 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


def par(salida, lamina, caja_px, ren, alto=760):
    """One view, one image: the sheet's crop and the render at the same size and framing (above and below when wide)."""
    hoja = leer(lamina)
    r = leer(ren)
    r = r[..., :3] * r[..., 3:4] + (1 - r[..., 3:4])  # over white
    h, w = r.shape[:2]
    w = round(w * alto / h)
    x0, y0, x1, y1 = caja_px
    a = escalar(hoja[y0:y1, x0:x1, :3], w, alto)
    b = escalar(r, w, alto)
    if w > alto * 1.25:
        out = np.concatenate([a, np.ones((10, w, 3), np.float32), b], 0)
    else:
        out = np.concatenate([a, np.ones((alto, 10, 3), np.float32), b], 1)
    im = imagen("par", np.clip(out, 0, 1))
    im.filepath_raw, im.file_format = salida, "JPEG"
    im.save()
    bpy.data.images.remove(im)


def pisos_plano():
    """Every deck one walks on: its name, centre, radius, height and the radius of the well at its middle."""
    out = []
    for k, A in ARBOLES.items():
        for i, (z, R) in enumerate(zip((N0, N1), LOBULOS[k])):
            out.append((f"arbol{k}-n{i}", *A["c"], R, z, perfil(A["r"], z) + 0.9))
    out += [("salon-n0", *SALON, R_SALON0, N0, HUECO_SALON), ("salon-n1", *SALON, R_SALON1, N1, HUECO_SALON)]
    for k in ("centroO", "centroE", "B", "C"):
        ci, Ri, _, zi, _ = INVERNADEROS[k]
        out.append((f"invernadero-{k}", *ci, Ri, zi, 0.0))
    out.append(("alto-A", *ARBOLES["A"]["c"], R_ALTO, N3, perfil(ARBOLES["A"]["r"], N3) + 0.9))
    for k in ("altoO", "altoE"):
        out.append((f"invernadero-{k}", *INVERNADEROS[k][0], INVERNADEROS[k][1], N3, 0.0))
    (mx, my), Rm0, Rm1 = MIRADOR
    return out + [("mirador-n0", mx, my, Rm0, N0, 2.1), ("mirador-n1", mx, my, Rm1, N1, 2.1)]


BLANDO.update({MANZANO, CIAN})  # leaves and strips of light: nothing one bumps into (the water is: the lake is not waded)
R_SUELO = 62  # the ground the plan reads round the building's middle: its roots, rocks and lake


def choques(mallas):
    """What the views do not show (three batches running, a dome moved made a new clash): something hard in the way up a
    flight of steps; a trunk, a rail or a deck through a greenhouse's glass, or leaves inside it; a trunk through a deck.
    Prints each and returns how many."""
    from types import SimpleNamespace
    mallas, n = list(mallas), 0
    P = puntos_de(mallas, N3 + 14, [(0.3, N3 + 14)])
    for i, (x, y, r0, r1, z0, z1, v, fin) in enumerate(CARACOLES):  # a winding stair: the room over each turn of its treads
        rho, ang = np.hypot(P[:, 0] - x, P[:, 1] - y), np.arctan2(P[:, 1] - y, P[:, 0] - x)
        en = (rho > r0 + 0.4) & (rho < r1 - 0.45)  # (clear of its stem and of its own rail)
        malo = np.zeros(len(P), bool)
        for k_ in range(math.ceil(v) + 1):
            t = ((ang - (fin - TAU * v)) % TAU) / TAU + k_
            h = P[:, 2] - (z0 + (z1 - z0) * t / v)
            malo |= en & (t > 0.03) & (t < v - 0.03) & (h > 0.5) & (h < 2.1)
        if malo.any():
            n += 1
            print("CHOQUE caracol", i, "en", [round(x, 1), round(y, 1)], ":", int(malo.sum()), "puntos en su paso, hacia", P[malo].mean(0).round(1).tolist(), "; radio", rho[malo].min().round(2), "a", rho[malo].max().round(2), "; alto", P[malo][:, 2].min().round(2), "a", P[malo][:, 2].max().round(2), flush=True)
    for i, (pts, ancho) in enumerate([([p, q], a) for p, q, a, fl in PUENTES if not fl] + SENDAS):
        for p, q in zip(pts, pts[1:]):
            L = math.hypot(q.x - p.x, q.y - p.y)
            if L < 0.5:
                continue
            ux, uy = (q.x - p.x) / L, (q.y - p.y) / L
            t = ((P[:, 0] - p.x) * ux + (P[:, 1] - p.y) * uy) / L
            lat = np.abs((P[:, 0] - p.x) * uy - (P[:, 1] - p.y) * ux)
            h = P[:, 2] - (p.z + (q.z - p.z) * t)
            malo = (t > 0.04) & (t < 0.96) & (lat < ancho / 2 - 0.4) & (h > 0.75) & (h < 2.35)  # (over the line of its steps' noses: a tread stands up to half a metre over the line from foot to head)
            s = P[malo]
            if len(s):
                n += 1
                print("CHOQUE paso", i, "(puentes, luego escaleras) de", [round(v, 1) for v in p], "a", [round(v, 1) for v in q], ":", len(s), "puntos en su paso, hacia", s.mean(0).round(1).tolist(), "; a lo largo, por décimas:", np.histogram(t[malo], 10, (0, 1))[0].tolist(), "; de lado:", np.histogram(lat[malo], 4, (0, ancho / 2))[0].tolist(), "; de alto:", np.histogram(h[malo], 4, (0.75, 2.35))[0].tolist(), flush=True)
    dentro = lambda Q, c, r, b, h, m_: (np.hypot(Q[:, 0] - c.x, Q[:, 1] - c.y) < r - m_) & (Q[:, 2] > c.z + 0.45) & (
        Q[:, 2] < c.z + b + h * np.sqrt(np.clip(1 - (np.hypot(Q[:, 0] - c.x, Q[:, 1] - c.y) / r) ** 2, 0, 1)) - m_)
    for m, i0, i1, c, r, b, h in CUPULAS:
        ajeno = SimpleNamespace(v=m.v, f=m.f[:i0] + m.f[i1:], mat=m.mat[:i0] + m.mat[i1:])
        Q = puntos_de([x for x in mallas if x is not m] + [ajeno], c.z + b + h + 1, [(c.z + 0.45, c.z + b + h)])
        s = Q[dentro(Q, c, r, b, h, 0.35)]
        if len(s):
            n += 1
            print("CHOQUE cúpula en", [round(v, 1) for v in c], ":", len(s), "puntos duros ajenos dentro, hacia", s.mean(0).round(1).tolist(), flush=True)
        for x in mallas:
            ids = sorted({j for f_, mat in zip(x.f, x.mat) if mat is MANZANO and x is not m for j in f_})
            if not ids:
                continue
            V = np.array([x.v[j] for j in ids], np.float32)
            s = V[dentro(V, c, r, b, h, 0.2)]
            if len(s) > 3:
                n += 1
                print("CHOQUE cúpula en", [round(v, 1) for v in c], ":", len(s), "vértices de hojas de", x.nombre, "dentro, hacia", s.mean(0).round(1).tolist(), flush=True)
    for k, x, y, R, z, ri in pisos_plano():
        for a, A in ARBOLES.items():
            if z >= A["horca"]:
                continue
            e, pr = eje_de(a)(z), perfil(A["r"], z)
            d = math.hypot(e.x - x, e.y - y)
            if d < R + pr - 0.1 and not (ri and d + pr < ri + 0.05):
                n += 1
                print("CHOQUE terraza", k, "con el tronco", a, ": su eje a", round(d, 2), "m del centro; tronco de", round(pr, 2), "m; terraza de", R, "con hueco", round(ri, 2), flush=True)
    # The Mini Comandante's crown touches nothing: neither the apple nor its frame, nor the membrane, nor a deck.
    arbol = {x.nombre: BVHTree.FromPolygons(x.v, x.f) for x in mallas if x.nombre != "agua"}
    for g, b in arbol.items():
        toca = arbol["comandante"].overlap(b) if g != "comandante" else []
        if toca:
            x = next(x for x in mallas if x.nombre == g)
            ps = [sum((x.v[j] for j in x.f[i]), Vector()) / len(x.f[i]) for _, i in toca]
            n += 1
            print("CHOQUE el Comandante del Agua con", g, ":", len(toca), "caras, hacia", [[round(c, 1) for c in p] for p in ps[::max(1, len(ps) // 6)]], flush=True)
    print("CHOQUES", n, flush=True)
    return n


def escribir_grupos(ruta, mallas):
    """The model's groups and where one walks: the decks with what stands on each between knee and head (read off the
    mesh, already grown: agrandar), the bridges, the winding stairs under the hall, the flights of steps, and what is solid on the ground."""
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    met = lambda *v: num(*(x * ESCALA for x in v))
    P = puntos_de(mallas, N3 * ESCALA + 2, [(0.5, 1.6 * ESCALA)] + [(z * ESCALA + 0.5, z * ESCALA + 1.6) for z in (N0, N1, N2, N3)])
    L = ["// Generado por tools/blender/sab006.py al exportar el modelo: no se edita a mano. Metros del plano del modelo (x al este,",
         "// y al norte; el frente, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "/** Cuántas veces más grande que en su script (las medidas de su plantilla): todo menos muebles, barandillas y escalones. */",
         f"export const ESCALA_SAB006 = {ESCALA:g};", "", "export const PLANO_SAB006 = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, x, y, R, z, ri in pisos_plano():
        L.append(f'    {{ id: "{k}", bx: {met(x)}, by: {met(y)}, r: {met(R)}, z: {met(z)}, hueco: {met(ri)}, ocupado: "{ocupado(P, x * ESCALA, y * ESCALA, R * ESCALA, z * ESCALA, CELDA)}" }},')
    L += ["  ],", "  puentes: ["]
    for p, q, ancho, flecha in PUENTES:
        L.append(f"    {{ p: [{met(*p)}], q: [{met(*q)}], ancho: {met(ancho)}, cae: {met(-flecha)} }},")
    L += ["  ],", "  caracoles: ["]
    for i, (x, y, r0, r1, z0, z1, v, fin) in enumerate(CARACOLES):  # (0.11: out to the well's rim)
        L.append(f'    {{ id: "caracol-{i}", bx: {met(x)}, by: {met(y)}, r0: {met(r0)}, r1: {met(r1 + 0.11)}, z0: {met(z0)}, z1: {met(z1)}, vueltas: {num(v)}, fin: {num(fin % TAU)} }},')
    L += ["  ],", "  sendas: ["]
    for i, (pts, ancho) in enumerate(SENDAS):
        L.append(f'    {{ id: "escalera-{i}", ancho: {met(ancho)}, pts: [{", ".join(f"[{met(*p)}]" for p in pts)}] }},')
    L += ["  ],", f'  suelo: {{ r: {met(R_SUELO)}, celda: {met(0.5)}, ocupado: "{ocupado(P, 0, 0, R_SUELO * ESCALA, 0, 0.5 * ESCALA, 1.55 * ESCALA)}" }},', "  troncos: ["]
    for k, A in ARBOLES.items():
        L.append(f"    [{met(*A['c'], A['r'] * 2.4)}], // {k}")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_SAB006 = ["]
    print("PLANO", len(P), "puntos;", len(PUENTES), "puentes,", len(CARACOLES), "caracoles,", len(SENDAS), "escaleras", flush=True)
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {met(c[0])}, by: {met(c[1])}, z: {met(c[2])} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    escena()
    if modo == "exportar":
        mallas = {g: levantar(g) for g in GRUPOS}
        for g, m in mallas.items():
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
        # Nothing is written while something clashes (sab006-revision.md: «tiene que dar cero»).
        if choques(mallas.values()):
            sys.exit("CHOQUES: no se exporta; arréglalos y vuelve a exportar")
        agrandar(mallas.values(), ESCALA)
        escribir_grupos(resto[1], mallas.values())
        nodos = lambda *L: [(f"{g}-{('cerca', 'media', 'lejos')[i]}", m.objeto(L=i)) for g, m in mallas.items() for i in L]
        lejos, cerca = nodos(1, 2), nodos(0)
        fotos = escribir_glb(resto[0], lejos, cerca)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos, fotos)
    elif modo == "choques":
        if choques([levantar(g) for g in GRUPOS]):
            sys.exit(1)
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 and resto[2] else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto(L=int(os.environ.get("NIVEL", "0")))
        luces_de_lamina()
        nada = bajo_tierra()
        lamina = os.path.join(PLANTILLA, os.environ.get("LAMINA", "00_Plantilla_original_V03.png"))
        for v in (resto[1].split(",") if len(resto) > 1 and resto[1] else VISTAS):
            caja_px, hacia_, *q = VISTAS[v]
            nada.hide_render = v == "inferior"
            ruta = os.path.join(salida, v + ".png")
            px = int(os.environ.get("PX", "760"))
            if hacia_ == "persp":
                c, ojo, lente = q
                x0, y0, x1, y1 = caja_px
                foto_lejos(ruta, None, c, x1 - x0, y1 - y0, px=px, persp=ojo, lente=lente)
            else:
                (w, h), c = q
                foto_lejos(ruta, hacia_, c, w, h, px=px)
            par(os.path.join(salida, v + "-comparacion.jpg"), lamina, caja_px, ruta)
            print("VISTA", v, flush=True)
