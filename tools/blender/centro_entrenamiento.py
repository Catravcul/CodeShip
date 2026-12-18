# The «Centro de Entrenamiento Físico», the savanna's first tree-building, modelled after Berón's sheets (sections 01-15),
# section by section: each has its parts here and its views, set beside the sheet's own at the sheet's labelled metres.
#
#   blender -b --factory-startup --python tools/blender/centro_entrenamiento.py -- exportar public/modelos/centro-entrenamiento.glb.gz
#   ... -- comparar docs/design/referencias/centro-entrenamiento <out dir> 01,02,15   (renders under the sheets' own views)
#   ... -- guardar <file.blend>   (the whole, in the collections of sheet 15)
#
# When the sheets disagree, 15/15 («cotas definitivas») rules: 38 x 32 m, 13,30 m high; the eaves at 8,50 m, so the deck
# at 4,80 m (8,50 less the 3,70 m of headroom) under a 4,80 m roof. Each section's own labels come next.
import math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_arbol import *

HOJA = {h[:2]: h for h in ("01-cimentacion", "02-pilares", "03-arriostres", "04-plataforma", "05-yoga", "06-gimnasio", "07-artes-marciales",
                           "08-puentes", "09-escaleras", "10-cubiertas", "11-fachadas", "12-agua-luz", "13-vestuarios", "14-decoracion", "15-ensamblaje")}
OSC = (0.72, 0.66, 0.6)  # the darker timbers (rings, joists)


def polar(r, a, z=0.0):
    return Vector((r * math.cos(a), r * math.sin(a), z))


# ── 01 Cimentación ecológica ─────────────────────────────────────────────────────────────────────────────────────────


def pila_rocas(m, R, alto, semilla, r_int=0.45, musgo=0.35, pisos=3, plantas=1.0):
    """The stone footing: rings of boulders, each course smaller and further in, up to alto; ivy in its joints."""
    h = alto / (pisos * 0.78 + 0.22)
    for k in range(pisos):
        t = k / max(1, pisos - 1)
        re = R + (r_int + 0.42 - R) * t ** 0.9
        hk = h * (1.14 - 0.12 * k)
        fondo = min(re * 0.8, 1.25 - 0.3 * t)
        rc = re - fondo / 2
        n = max(5, round(TAU * rc / (1.2 - 0.3 * t)))
        for i in range(n):
            a = TAU * (i + 0.5 * (k % 2)) / n + m.rng.uniform(-0.07, 0.07)
            w = TAU * rc / n * m.rng.uniform(1.12, 1.3)
            p = polar(rc, a, k * h * 0.78 - 0.04)
            roca(m, p, (fondo * m.rng.uniform(0.95, 1.12), w, hk * m.rng.uniform(0.85, 1.12)), semilla * 100 + k * 20 + i, a, musgo)
            if m.rng.random() < 0.8 * plantas:
                q = polar(re * 0.96, a + math.pi / n, k * h * 0.78 + hk * 0.35)
                mata(m, q, (0.28, 0.28, 0.3), 7, 0.32)


def collar(m, z, r, alto=0.3, n=10):
    """The binding ring at a post's foot: two timber hoops and the rope between them."""
    for dz in (0, alto):
        aro(m, z + dz, r, 0.11, 0.1, n)
    atado(m, (0, 0, z + alto / 2 + 0.02), (0, 0, 1), r * 0.93, 3, 0.036, 18)


def aro(m, z, r, w, h, n, col=None, a0=0.0):
    """A hoop of n straight timbers, radius r to their middle line."""
    for i in range(n):
        a, b = a0 + TAU * i / n, a0 + TAU * (i + 1) / n
        viga(m, polar(r, a, z), polar(r, b, z), w, h, col=col or m.var(OSC))


def base_c01(m, variante="A"):
    """C01-A..D: the footing with its post, 2,80 m high."""
    R, musgo, plantas, sem = {"A": (2.1, 0.06, 1.0, 1), "B": (2.0, 0.0, 0.5, 2), "C": (2.1, 0.2, 2.0, 3), "D": (1.75, 0.08, 1.2, 4)}[variante]
    pila_rocas(m, R, 1.98, sem, r_int=0.8, musgo=musgo, plantas=plantas)
    tronco(m, (0, 0, 0.6), (0, 0, 2.8), 0.4, 0.4, 14)
    collar(m, 1.96, 0.66, 0.2)
    for i in range(7):
        a = TAU * i / 7 + 0.4
        mata(m, polar(1.15, a, 1.75), (0.35, 0.35, 0.45), int(5 * plantas) + 2, 0.36)


def modulo_c01(m):
    """The section's main views: the low footing, the post with its eight raking struts and the little deck, 2,80 m."""
    pila_rocas(m, 2.1, 0.56, 5, r_int=1.0, pisos=1, musgo=0.08)
    pila_rocas(m, 1.12, 0.84, 6, r_int=0.7, pisos=1, plantas=0.5, musgo=0.08)
    tronco(m, (0, 0, 0.4), (0, 0, 2.8), 0.42, 0.4, 14)
    collar(m, 0.72, 0.86, 0.14, 12)
    for i in range(8):
        a = TAU * i / 8 + math.pi / 8
        if i % 2:  # these flare out from the foot to the deck's rim
            viga(m, polar(0.5, a + 0.2, 0.95), polar(1.95, a + 0.2, 2.0), 0.22, 0.22)
        else:  # these rake in from the outer stones to the post, pegged to it under the deck
            p, q = polar(1.62, a - 0.2, 0.48), polar(0.45, a - 0.2, 1.85)
            viga(m, p, q, 0.22, 0.2)
            for t in (0.14, 0.82):
                atado(m, p.lerp(q, t), q - p, 0.15, 2, 0.02, 10)
    for i in range(4):  # the four standing posts round the trunk
        a = TAU * i / 4
        tronco(m, polar(0.62, a, 0.6), polar(0.62, a, 2.02), 0.15, 0.14, 9)
    plataforma(m, 2.12, 2.02, 0.16, 1.35)
    for i in range(16):
        a = TAU * i / 16 + m.rng.uniform(-0.1, 0.1)
        colgante(m, polar(2.2, a, 2.2), m.rng.uniform(0.25, 1.0), 0.3, polar(1, a))
    for i in range(7):
        mata(m, polar(1.95, TAU * i / 7 + 0.5, 2.2), (0.34, 0.34, 0.5), 13, 0.3)


# ── Decks and railings (section 04 details them; 01-03 carry a small one) ──────────────────────────────────────────────


def plataforma(m, R, z, g=0.16, r_hueco=0.0, postes=None, baranda=True, alto=0.36, cuerda=True):
    """A round deck of radial boards, its top at z + g, its rim beam and, round it, the railing."""
    cursos = [(0.06, R)] if R < 1.6 else [(0.06, R * 0.36), (R * 0.36, R * 0.68), (R * 0.68, R)]
    for r0, r1 in cursos:
        tablas_radiales(m, r0, r1, z + g, max(8, round(TAU * r1 / 0.42)))
    k = max(12, round(TAU * R / 1.0))
    aro(m, z + g / 2 - 0.02, R, 0.14, g + 0.04, k, m.var())
    aro(m, z - 0.03, R * 0.62, 0.12, 0.14, 10)
    if baranda:
        barandilla(m, R - 0.02, z + g, alto, postes or k, cuerda)


def tablas_radiales(m, r0, r1, z, n, g=0.05, a0=0.0, a1=TAU):
    """One course of radial boards between r0 and r1, their top at z."""
    for i in range(n):
        p0, p1 = a0 + (a1 - a0) * i / n + 0.006 / r1, a0 + (a1 - a0) * (i + 1) / n - 0.006 / r1
        dz = m.rng.uniform(-0.006, 0.006)
        vs = [polar(r, a, z + h + dz) for h in (-g, 0) for r, a in ((r0, p0), (r1, p0), (r1, p1), (r0, p1))]
        u, w0, w1 = m.rng.random(), (p1 - p0) * r0, (p1 - p0) * r1
        cara = [(u + (w1 - w0) / 2, r0), (u, r1), (u + w1, r1), (u + (w1 + w0) / 2, r0)]
        canto = [(u, r0), (u, r1), (u + 0.05, r1), (u + 0.05, r0)]
        m.add(vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MADERA, m.var(d=0.16), [cara[::-1], cara] + [canto] * 4)


def barandilla(m, R, z, alto, n, cuerda=True, a0=0.0):
    """Posts with their rope rails sagging between them."""
    for i in range(n):
        a, b = a0 + TAU * i / n, a0 + TAU * (i + 1) / n
        e = alto / 1.1
        tronco(m, polar(R, a, z - 0.12), polar(R, a, z + alto), 0.05 * e ** 0.5, 0.045 * e ** 0.5, 7, tramos=1)
        for h in (0.92, 0.5):
            p, q = polar(R, a, z + alto * h), polar(R, b, z + alto * h)
            if cuerda:
                tubo(m, [p.lerp(q, t) - Z * (0.18 * alto * t * (1 - t)) for t in (0, 0.25, 0.5, 0.75, 1)], 0.022 * e ** 0.5, CUERDA, 5)
            else:
                tronco(m, p, q, 0.045, n=7, tramos=1)


# ── 02 Pilares estructurales ─────────────────────────────────────────────────────────────────────────────────────────


def pilar_c02(m, variante="A", H=8.5, baranda=True):
    """The pillar: footing, a bundle of posts lashed together, eight struts flaring to the deck (its underside at H)."""
    r = {"A": 0.3, "B": 0.36, "C": 0.22, "D": 0.24}[variante]
    pila_rocas(m, 1.6, 1.75, 20 + ord(variante), r_int=0.8, pisos=2, plantas=1.0, musgo=0.06)
    tronco(m, (0, 0, 0.6), (0, 0, H), r * 1.1, r, 12)
    for i in range(6):
        a = TAU * i / 6 + 0.2
        tuerce = (lambda t, s=1 if i % 2 else -1: (0.16 * math.sin(t * TAU * 1.5) * s, 0)) if variante == "D" else None
        barra(m, polar(r * 2.3, a, 1.2), polar(r * 1.4, a, H * 0.8), redondo(r * (0.6 if variante != "D" else 0.42), 9), r1=0.85, tosco=0.14, tramos=8, curva=tuerce)
    collar(m, 1.74, 1.02, 0.3, 12)
    for z, v in ((2.2, 3), (H * 0.47, 4), (H * 0.66, 4)):
        atado(m, (0, 0, z), (0, 0, 1), r * (2.95 - 0.13 * (z - 1.2)), v, 0.045, 20, 0.06)
    # The two raking braces that cross the bundle, and the stub pegs at its foot.
    for a in (-math.pi / 2, math.pi / 2):
        s = polar(1, a + math.pi / 2)
        viga(m, polar(r * 2.75, a, H * 0.36) - s * 0.55, polar(r * 2.75, a, H * 0.53) + s * 0.6, 0.26, 0.2)
        for g in (-0.5, 0.6):
            atado(m, (0, 0, H * 0.44), (g * s.x, g * s.y, 1), (r * 2.6, r * 2.6), 2, 0.035, 18)
    for i in range(4):
        a = TAU * i / 4 + 0.6
        viga(m, polar(0.95, a, 1.5), polar(0.9, a, 2.05), 0.17, 0.17)
    R = 2.15
    for i in range(8):
        a = TAU * i / 8 + math.pi / 8
        p, q = polar(r * 1.7, a, H * 0.66), polar(R * 0.84, a, H - 0.02)
        viga(m, p, q, 0.24, 0.26)
        viga(m, polar(0.2, a, H + 0.06), polar(R + 0.22, a, H + 0.0), 0.28, 0.3)
        for s in (-1, 1):
            clavo(m, polar(R + 0.2, a, H + 0.06 + s * 0.04), polar(1, a), 0.02)
    plataforma(m, R, H + 0.16, 0.34, postes=14, baranda=baranda, alto=1.1, cuerda=False)
    enredadera(m, (0, 0, 2.2), (0, 0, H * 0.8), r * 2.4, 1.6, 0.34, 0.11)
    estandarte(m, polar(R + 0.28, -math.pi / 2 + 0.45, H + 0.3), -math.pi / 2 + 0.45, 0.8, 2.2)
    for i in range(22):
        a = TAU * i / 22 + m.rng.uniform(-0.1, 0.1)
        colgante(m, polar(R + 0.1, a, H + 0.45), m.rng.uniform(0.4, 2.2), 0.3, polar(1, a))
    for i in range(6):
        mata(m, polar(R, TAU * i / 6 + 0.3, H + 0.5), (0.35, 0.35, 0.5), 9, 0.32)


# ── 03 Riostras y uniones ────────────────────────────────────────────────────────────────────────────────────────────


def cabezal(m, z, r=0.3, w=0.5, h=0.62):
    """The joint block (C04) that takes the arms: a carved head with four faces."""
    caja(m, (0, 0, z), (2 * r, 2 * r, h), col=m.var((0.92, 0.88, 0.84)), bisel=0.1)
    for i in range(4):
        a = TAU * i / 4
        placa(m, polar(r + 0.05, a, z - 0.03), a, w * 0.8, h * 0.95, 0.07)


def riostra_c03(m):
    """The main brace: a post 2,80 m high, four arms in an X of 2,60 m, their struts at 35-45 degrees, the lashings."""
    barra(m, (0, 0, 0.05), (0, 0, 2.5), redondo(0.27, 8), tosco=0.08, tramos=5, r1=0.95)
    for i in range(4):
        a = (math.radians(30), math.radians(150), math.radians(210), math.radians(330))[i]
        b0, b1 = polar(0.2, a, 2.5), polar(1.46, a, 2.68)
        viga(m, b0, b1, 0.21, 0.23)
        for t0, t1 in ((0.2, 0.42), (0.82, 0.97)):  # the sleeves that clasp the arm, pegged
            viga(m, b0.lerp(b1, t0), b0.lerp(b1, t1), 0.27, 0.29)
        for s in (0.5, 0.85, 1.1, 1.36):
            clavo(m, b0.lerp(b1, (s - 0.2) / 1.26) + polar(0.106 if 0.8 < s < 1.2 else 0.136, a - math.pi / 2), polar(1, a - math.pi / 2), 0.026)
            clavo(m, b0.lerp(b1, (s - 0.2) / 1.26) + polar(0.106 if 0.8 < s < 1.2 else 0.136, a + math.pi / 2), polar(1, a + math.pi / 2), 0.026)
        viga(m, polar(0.24, a, 1.2), polar(1.12, a, 2.47), 0.17, 0.2)
        viga(m, polar(0.56, a, 0.0), polar(0.24, a, 0.62), 0.19, 0.17)
    cabezal(m, 2.46, 0.29, 0.5, 0.62)
    atado(m, (0, 0, 1.22), (0, 0, 1), 0.33, 3, 0.03, 18, 0.03)
    for s in (-1, 1):
        atado(m, (0, 0, 0.86), (s * 0.42, 0, 1), (0.33, 0.31), 2, 0.03, 18)
    atado(m, (0, 0, 0.56), (0, 0, 1), 0.36, 4, 0.03, 18)
    for i in range(9):
        mata(m, polar(0.5, TAU * i / 9, 0.05), (0.16, 0.16, 0.25), 3, 0.24)
    for a in (0.5, 2.6, 5.7):
        colgante(m, polar(1.35, a, 2.5), 0.45, 0.18)


def riostra_variante(m, v):
    """A-D: straight 0,30, curved 0,35, carved 0,32, organic 0,38, all 2,80 m."""
    w = {"A": 0.30, "B": 0.30, "C": 0.32, "D": 0.34}[v]
    curva = {"B": lambda t: (0.1 * math.sin(t * TAU), 0), "D": lambda t: (0.025 * math.sin(t * 9), 0)}.get(v)
    barra(m, (0, 0, 0), (0, 0, 2.8), rect(w, w * 0.8, 0.18), tramos=14, tosco=0.16 if v == "D" else 0.05, curva=curva, r1=1.08 if v == "D" else 1)
    for z, n in ((0.5, 3), (2.35, 2)):
        atado(m, ((curva(z / 2.8)[0] if curva else 0), 0, z), (0, 0, 1), (w * 0.56, w * 0.46), n, 0.026, 14, 0.04)
    y = -w * 0.4 - 0.01
    if v in "CD":  # raised tracery on the face: interlaced strands, and the leaf at the middle
        for s in (-1, 1):
            tubo(m, [(s * w * 0.3 * math.sin(t * math.pi * (5 if v == "C" else 3)), y, 0.75 + 1.4 * t) for t in [i / 30 for i in range(31)]], 0.016, MADERA, 5, col=(1, 0.95, 0.85))
    for z in (0.12, 2.68):
        clavo(m, (0, y + 0.012, z), (0, -1, 0))


# ── 04 Plataforma central ────────────────────────────────────────────────────────────────────────────────────────────


def poste(m, p, alto=1.25, w=0.2, cuerda=True, remate=True):
    """A railing's main post (0,20 m): square, its pyramid cap, the rope round its neck and its foot."""
    p = Vector(p)
    caja(m, p + Z * (alto / 2 - 0.1), (w, w, alto + 0.2), bisel=0.14)
    if remate:
        caja(m, p + Z * (alto + 0.01), (w * 1.28, w * 1.28, 0.07), bisel=0.1)
        barra(m, p + Z * (alto + 0.04), p + Z * (alto + 0.13), rect(w * 1.12, w * 1.12, 0.1), r1=0.3, testa=False)
    if cuerda:
        for z in (alto * 0.82, alto * 0.22):
            atado(m, p + Z * z, (0, 0, 1), w * 0.6, 2, 0.02, 8, 0.01, 4)


def baranda(m, pts, alto=1.1, cada=1.3, cuerda=False, postes=True, caido=0.1, bajo=True):
    """A railing over the polyline pts (a main post at each point): two log rails, or ropes that sag, short balusters
    between and the kerb beam below."""
    pts = [Vector(p) for p in pts]
    for i, p in enumerate(pts):
        if postes is True or (postes and i in postes):
            poste(m, p, alto + 0.06, 0.19)
        else:
            tronco(m, p - Z * 0.1, p + Z * alto, 0.055, 0.05, 7, tramos=1)
    for p, q in zip(pts, pts[1:]):
        L = (q - p).length
        for h, r in ((0.94, 0.05), (0.52, 0.038)):
            a, b = p + Z * alto * h, q + Z * alto * h
            if cuerda:
                tubo(m, [a.lerp(b, t) - Z * (4 * caido * t * (1 - t)) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], 0.028, CUERDA, 5)
            else:
                tronco(m, a, b, r, n=7, tramos=1)
        if bajo:
            viga(m, p + Z * 0.08, q + Z * 0.08, 0.09, 0.13)
        n = max(1, round(L / (cada * 0.62)))
        for k in range(1, n):
            c = p.lerp(q, k / n)
            s = 4 * caido * (k / n) * (1 - k / n) if cuerda else 0
            tronco(m, c, c + Z * (alto * 0.95 - s), 0.036, n=6, tramos=1)


def farolillo(m, p, e=1.0):
    """The lantern (0,30 x 0,60 m): a hexagonal glowing body, its bars, its roof and its finial; p is its foot."""
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        o = (0.42, 0.3, 0.2)
        barra(m, (0, 0, 0), (0, 0, 0.05), redondo(0.12, 6), METAL, o, testa=False)
        barra(m, (0, 0, 0.05), (0, 0, 0.36), redondo(0.085, 6), LUZ, (1, 1, 1), r1=1.2, testa=False)
        for i in range(6):
            a = TAU * i / 6
            viga(m, polar(0.092, a, 0.05), polar(0.112, a, 0.36), 0.018, 0.018, mat=METAL, col=o, testa=False)
        barra(m, (0, 0, 0.36), (0, 0, 0.39), redondo(0.16, 6), METAL, o, testa=False)
        barra(m, (0, 0, 0.39), (0, 0, 0.52), redondo(0.14, 6), METAL, o, r1=0.25, testa=False)
        barra(m, (0, 0, 0.52), (0, 0, 0.6), redondo(0.025, 6), METAL, o, r1=0.4, testa=False)


def emblema(m, z, r, c=(0, 0)):
    """The lotus and its red ring laid on the boards."""
    x, y = c
    m.add([(x - r, y - r, z), (x + r, y - r, z), (x + r, y + r, z), (x - r, y + r, z)], [(0, 1, 2, 3)], EMBLEMA, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]], fija=True)


def tablero(m, R, z, disco=0.7, n_vigas=16, hueco=(), alto=1.1, postes=16, verde=1.0, lado=1.7, r_int=0.0):
    """The big deck (its top at z): radial boards in courses, the raised middle disc with its band of ivy, the two rim
    hoops with the joists' heads and their carved plates, and the railing, open at the plan angles of hueco (a, half)."""
    rd = R * disco
    for r0, r1 in ((0.08, rd * 0.3), (rd * 0.3, rd * 0.64), (rd * 0.64, rd)):
        r0 = max(r0, r_int)
        if r1 - r0 < 0.1:
            continue
        tablas_radiales(m, r0, r1, z + 0.05, max(10, round(TAU * r1 / 0.42)))
    tablas_radiales(m, max(rd - 0.1, r_int), R, z, round(TAU * R / 0.45))
    m.add([polar(R, TAU * i / 24, z + 0.03) for i in range(24)], [tuple(range(24))], MADERA, (0.95, 0.85, 0.7), fija=True, nivel=(2,))
    k = postes * 2
    aro(m, z + 0.02, rd, 0.1, 0.12, k)
    aro(m, z - 0.2, R - 0.02, 0.16, 0.36, k)
    aro(m, z - 0.36, R * 0.66, 0.18, 0.24, 16)
    aro(m, z - 0.36, max(R * 0.3, r_int + 0.1), 0.2, 0.26, 10 if not r_int else 20)
    for i in range(n_vigas):
        a = TAU * (i + 0.5) / n_vigas
        viga(m, polar(max(R * 0.12, r_int), a, z - 0.2), polar(R + 0.2, a, z - 0.2), 0.18, 0.26)
        if i % 2 == 0:
            caja(m, (0, 0, 0), (0.16, 0.42, 0.46), M=giro(a, polar(R + 0.12, a, z - 0.24)), bisel=0.12)
            placa(m, polar(R + 0.22, a, z - 0.24), a, 0.3, 0.34, 0.05)
    # The railing: from one opening's edge to the next one's, in even spans.
    medio = lado / 2 / R
    abierto = lambda a: any(abs((a - h + math.pi) % TAU - math.pi) < medio for h in (x[0] for x in hueco))
    bordes = sorted(h % TAU for h, *_ in hueco)
    tramos = [(h + medio, (bordes[(i + 1) % len(bordes)] - h) % TAU or TAU) for i, h in enumerate(bordes)] or [(0, TAU + 2 * medio)]
    for a, ang in tramos:
        ang -= 2 * medio
        k = max(2, round(ang * postes / TAU))
        baranda(m, [polar(R - 0.1, a + ang * i / k, z) for i in range(k + 1)], alto, postes=range(0, k + 1) if bordes else range(k))
    for i in range(round(26 * verde)):
        a = TAU * i / round(26 * verde) + m.rng.uniform(-0.08, 0.08)
        colgante(m, polar(R + 0.12, a, z), m.rng.uniform(0.5, 2.4) ** 1.2, 0.36, polar(1, a))
        if not abierto(a):
            mata(m, polar(R - 0.1, a + 0.05, z - 0.05), (0.4, 0.4, 0.5), 7, 0.36)
    for i in range(round(60 * verde)):
        a = TAU * m.rng.random()
        ramo(m, polar(rd + m.rng.uniform(0.02, 0.25), a, z + 0.08), (m.rng.uniform(-0.5, 0.5), m.rng.uniform(-0.5, 0.5), 1), 0.32)


def fuste(m, H, r=0.95, R=6.0, n=10, pie=3.2, tirantes=8):
    """The great trunk of posts under a deck at H: its stone ring, the bundle, the lashings, and the struts in two tiers."""
    pila_rocas(m, pie, 0.85, 41, r_int=r + 0.5, pisos=1, plantas=1.3, musgo=0.1)
    pila_rocas(m, r + 1.0, 1.15, 42, r_int=r + 0.3, pisos=1, plantas=0.8, musgo=0.1)
    tronco(m, (0, 0, 0.3), (0, 0, H - 0.3), r * 0.86, r * 0.8, 16)
    for i in range(n):
        a = TAU * i / n
        barra(m, polar(r * 1.22, a, 0.5), polar(r * 1.0, a, H - 0.35), redondo(r * 0.3, 9), tosco=0.15, tramos=6)
        if i % 2 == 0:
            viga(m, polar(r * 2.05, a, 0.7), polar(r * 1.3, a, 2.1), 0.3, 0.26)
    for z, v in ((1.35, 3), (1.75, 3), (H * 0.6, 3)):
        atado(m, (0, 0, z), (0, 0, 1), r * 1.56 - 0.03 * z, v, 0.05, 28, 0.06)
    for i in range(tirantes):
        a = TAU * (i + 0.5) / tirantes
        p, q = polar(r * 1.2, a, H * 0.36), polar(R * 0.88, a, H - 0.5)
        viga(m, p, q, 0.34, 0.38)
        atado(m, p.lerp(q, 0.16), q - p, 0.24, 3, 0.03, 10, 0.02, 4)
        viga(m, polar(r * 1.2, a + 0.12, H * 0.6), polar(R * 0.5, a + 0.12, H - 0.5), 0.22, 0.24)
    enredadera(m, (0, 0, 1.2), (0, 0, H - 0.6), r * 1.35, 2.2, 0.42, 0.1)


def plataforma_c04(m, H=6.4, R=6.0):
    """The section's deck, 12 m across: the trunk, the deck, four stubs of walkway, the lanterns on the rail, the banners."""
    fuste(m, H, 0.95, R, pie=2.7)
    lados = [(TAU * i / 4, 0.2) for i in range(4)]
    tablero(m, R, H, hueco=lados)
    emblema(m, H + 0.065, 1.7)
    for a, _ in lados:
        with m.con(giro(a - math.pi / 2)):
            for s in (-1, 1):
                viga(m, (s * 0.62, R - 0.4, H - 0.12), (s * 0.62, R + 0.8, H - 0.12), 0.16, 0.2)
            for k in range(4):
                caja(m, (0, R - 0.02 + 0.22 * k, H + 0.0), (1.5, 0.2, 0.05))
    for i in range(4):
        farolillo(m, polar(R - 0.1, TAU * (i + 0.5) / 4, H + 1.38), 1.2)
    for a in (-math.pi / 2, math.pi / 2, 0.16, math.pi - 0.16, math.pi + 0.16, -0.16):
        estandarte(m, polar(R + 0.34, a, H - 0.45), a, 0.9, 2.4)


# ── 08 Puentes suspendidos ───────────────────────────────────────────────────────────────────────────────────────────


def puente(m, p0, p1, ancho=1.5, flecha=None, verde=1.0, postes_fin=True):
    """A hanging walkway from p0 to p1 (its boards' top): planks across on two ropes and two stringers, posts every
    metre or so, rope rails that follow its sag."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = math.hypot(d.x, d.y)
    f = L * 0.09 if flecha is None else flecha
    lado = Vector((-d.y, d.x, 0)).normalized()
    en = lambda t, s=0.0, z=0.0: p0.lerp(p1, t) + lado * s + Z * (z - 4 * f * t * (1 - t))
    n = round(L / 0.24)
    for i in range(n):
        t = (i + 0.5) / n
        viga(m, en(t, -ancho / 2 - m.rng.uniform(0, 0.05), -0.03), en(t, ancho / 2 + m.rng.uniform(0, 0.05), -0.03), 0.215, 0.05)
    k = max(3, round(L / 0.85))
    for s in (-1, 1):
        for i in range(k * 2):
            a, b = i / (k * 2), (i + 1) / (k * 2)
            viga(m, en(a, s * (ancho / 2 - 0.12), -0.13), en(b, s * (ancho / 2 - 0.12), -0.13), 0.1, 0.15, col=m.var(OSC))
        for i in range(k + 1):
            t = i / k
            if i in (0, k):
                if postes_fin:
                    poste(m, en(t, s * ancho / 2, -0.1), 1.35, 0.22)
                continue
            p = en(t, s * (ancho / 2 + 0.02))
            tronco(m, p - Z * 0.22, p + Z * 1.05, 0.055, 0.05, 7, tramos=1)
            atado(m, p + Z * 0.98, (0, 0, 1), 0.055, 2, 0.015, 7, 0.0, 4)
        for h, r in ((1.0, 0.035), (0.55, 0.024)):
            pts = []
            for i in range(k):
                for u in (0, 0.5):
                    pts.append(en((i + u) / k, s * (ancho / 2 + 0.02), h - (0.05 if u else 0)))
            tubo(m, pts + [en(1, s * (ancho / 2 + 0.02), h)], r, CUERDA, 5)
        for i in range(round(L * 0.9 * verde)):
            t = m.rng.random()
            colgante(m, en(t, s * (ancho / 2 + 0.08), -0.05), m.rng.uniform(0.2, 0.9), 0.28, lado * s)


def tramo_c08(m):
    """The sheet's plan: two round landings 5 m across, 10 m between their centres, and the bridge between them."""
    for s in (-1, 1):
        with m.con(Matrix.Translation((s * 5, 0, 0))):
            tablero(m, 2.5, 0, 0.62, 8, [(0 if s < 0 else math.pi, 0.3)], postes=10, verde=0.6)
            emblema(m, 0.065, 0.62)
    puente(m, (-2.75, 0, 0), (2.75, 0, 0), 1.5, 0.5)


def seccion_c08(m):
    """The bridge's end frame (the cross-section): 3 m between posts, 1,10 m of railing, the trestle of 0,85 m."""
    for y in (0, 1.1):
        for s in (-1, 1):
            poste(m, (s * (1.4 if y == 0 else 1.1), y, 0.85), 1.1 if y == 0 else 0.85, 0.22 if y == 0 else 0.16)
        for s, q in ((-1, 0), (0, 1)):
            for h in (0.82, 0.3):
                a, b = Vector((s * 1.35, y, 0.85 + h)), Vector((q * 1.35, y, 0.85 + h))
                tubo(m, [a.lerp(b, t) - Z * (0.3 * t * (1 - t) * (1 if y == 0 else 0.5)) for t in (0, 0.25, 0.5, 0.75, 1)], 0.03, CUERDA, 6)
        poste(m, (0, y, 0.85), 0.72, 0.1)
    for i in range(12):
        viga(m, (-1.375 + 0.25 * i, -0.15, 0.86), (-1.375 + 0.25 * i, 1.3, 0.86), 0.24, 0.05)
    viga(m, (-1.55, -0.12, 0.74), (1.55, -0.12, 0.74), 0.16, 0.2)
    for x in (-1.3, -0.45, 0.45, 1.3):
        caja(m, (x, -0.1, 0.52), (0.2, 0.2, 0.3))
        clavo(m, (x, -0.2, 0.74), (0, -1, 0), 0.03)
    for s in (-1, 1):
        caja(m, (s * 0.55, -0.1, 0.3), (0.22, 0.22, 0.62), bisel=0.12)
        caja(m, (s * 0.55, -0.1, 0.06), (0.32, 0.3, 0.12))
        viga(m, (s * 1.3, -0.1, 0.6), (s * 0.55, -0.1, 0.22), 0.14, 0.14)
        viga(m, (s * -0.03, -0.12, 0.24), (s * 0.52, -0.12, 0.66), 0.13, 0.14)
        for x in (0.75, 1.25, 1.5):
            colgante(m, (s * x, -0.25, 0.7), m.rng.uniform(0.2, 0.5), 0.2, (0, -1, 0))


# ── 09 Escaleras y accesos verticales ────────────────────────────────────────────────────────────────────────────────


def escalera(m, p0, p1, ancho=1.2, barandas=True, verde=0.4, cerrada=False):
    """A straight flight from the ground p0 up to p1 (the foot's and the landing's middle): two strings, treads pegged
    through them, the railing with its end posts."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    plano_d = Vector((d.x, d.y, 0)).normalized()
    lado = Vector((-plano_d.y, plano_d.x, 0))
    n = max(3, round(d.z / 0.19))
    for i in range(n):
        c = p0.lerp(p1, (i + 0.5) / n) + Z * (d.z / n * 0.5)
        h = math.hypot(d.x, d.y) / n
        a, b = c - lado * ancho / 2, c + lado * ancho / 2
        viga(m, a, b, max(0.26, h * 1.12), 0.06, up=Z)
        if cerrada:  # the riser under the tread
            q = Z * (-d.z / n * 0.5 - 0.02) - plano_d * (h * 0.36)
            viga(m, a + q, b + q, 0.03, d.z / n * 0.95, up=Z, col=m.var((0.8, 0.7, 0.6)))
    for s in (-1, 1):
        o = lado * (s * (ancho / 2 + 0.05))
        viga(m, p0 + o - Z * 0.04, p1 + o - Z * 0.04, 0.12, 0.34)
        if barandas:
            k = max(1, round(d.length / 1.6))
            pts = [p0.lerp(p1, i / k) + o + Z * 0.1 for i in range(k + 1)]
            baranda(m, pts, 1.0, postes=(0, k), bajo=False)
        for i in range(round(d.length * 1.2 * verde)):
            colgante(m, p0.lerp(p1, m.rng.uniform(0.3, 1)) + o * 1.06, m.rng.uniform(0.2, 0.7), 0.26, lado * s)


def helicoidal(m, H, R=2.0, vueltas=1.5, a0=0.0, r=0.42, ancho_min=0.0, abre=(0.0, 0.0)):
    """The winding stair round a trunk: treads from the trunk to R, the outer string and its railing; climbs to H. abre,
    the angles left without railing at its foot and its head (where one steps on and off sideways)."""
    n = round(H / 0.19)
    giro_t = TAU * vueltas
    for i in range(n):
        a = a0 + giro_t * (i + 0.5) / n
        z = H * (i + 1) / n - 0.03
        w = giro_t / n * 0.62
        vs = [polar(rr, a + s * w, z + h) for h in (-0.06, 0) for rr, s in ((r * 0.8, -1), (R, -1), (R, 1), (r * 0.8, 1))]
        u = m.rng.random()
        cara = [(u, 0.4), (u - 0.1, 2), (u + 0.3, 2), (u + 0.2, 0.4)]
        m.add(vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MADERA, m.var(), [cara[::-1], cara] + [[(u, 0), (u, 1.5), (u + 0.06, 1.5), (u + 0.06, 0)]] * 4)
        if i % 4 == 1:
            viga(m, polar(r * 0.8, a, z - 0.42), polar(R * 0.82, a, z - 0.08), 0.1, 0.12, col=m.var(OSC))
    k = round(TAU * R * vueltas / 0.62)
    pts = [polar(R, a0 + giro_t * i / k, H * i / k) for i in range(k + 1)]
    for p, q in zip(pts, pts[1:]):
        viga(m, p - Z * 0.02, q - Z * 0.02, 0.1, 0.3)
    i0, i1 = round(k * abre[0] / giro_t), k - round(k * abre[1] / giro_t)
    baranda(m, pts[i0:i1 + 1], 1.0, cada=9, postes=(0, i1 - i0), bajo=False)
    for i in range(round(k * 0.8)):
        t = m.rng.random()
        colgante(m, polar(R + 0.06, a0 + giro_t * t, H * t - 0.1), m.rng.uniform(0.2, 0.9), 0.28, polar(1, a0 + giro_t * t))


def helicoidal_c09(m):
    """The section's tower, 4 m across: the winding stair up to its round landing at 6,40 m, the trunk's head at 8,50 m."""
    H = 6.4
    pila_rocas(m, 0.95, 0.4, 61, r_int=0.5, pisos=1)
    tronco(m, (0, 0, 0), (0, 0, 8.5), 0.46, 0.4, 14, tosco=0.2)
    helicoidal(m, H, 1.95, 1.62, math.radians(-112 - 360 * 0.0), 0.44)
    n = 14
    for r0, r1 in ((0.4, 1.2), (1.2, 2.0)):
        tablas_radiales(m, r0, r1, H, max(10, round(TAU * r1 / 0.4)), a0=math.radians(112), a1=math.radians(410))
    for i in range(n):
        a, b = math.radians(112 + 298 * i / n), math.radians(112 + 298 * (i + 1) / n)
        viga(m, polar(2.0, a, H - 0.14), polar(2.0, b, H - 0.14), 0.14, 0.3)
        if i % 2 == 0:
            baranda(m, [polar(1.95, a, H), polar(1.95, math.radians(112 + 298 * (i + 2) / n), H)], 1.1)
            viga(m, polar(0.4, a, H - 1.15), polar(1.75, a, H - 0.2), 0.17, 0.19)
            farolillo(m, polar(1.8, a, H - 0.95), 1.0) if i % 4 == 0 else None
        colgante(m, polar(2.06, a, H), m.rng.uniform(0.4, 1.8), 0.3, polar(1, a))
        mata(m, polar(1.95, a, H), (0.3, 0.3, 0.4), 5, 0.3)
    enredadera(m, (0, 0, 0.5), (0, 0, 8.2), 0.45, 2.6, 0.34, 0.1)
    for a in (-math.pi / 2, 0, math.pi / 2):
        estandarte(m, polar(2.2, a, H - 0.2), a, 0.8, 1.7)


def tipo_c09(m, tipo):
    """The other ways up: the straight flight (1,20 m), the L (1,50 m), the curved ramp (2,00 m), the rope ladder (1,00 m)."""
    if tipo == "recta":
        with m.con(giro(-0.5)):
            escalera(m, (0, -1.3, 0), (0, 1.3, 2.3), 1.2)
    elif tipo == "ele":
        escalera(m, (0.9, -1.0, 0), (-0.55, -1.0, 1.15), 1.2)
        for i in range(6):
            viga(m, (-1.9 + 0.24 * i, -1.65, 1.15), (-1.9 + 0.24 * i, -0.35, 1.15), 0.23, 0.06)
        for x, y in ((-1.95, -1.65), (-0.6, -1.65), (-1.95, -0.35)):
            poste(m, (x, y, 0), 2.3)
        baranda(m, [(-1.95, -1.65, 1.15), (-0.6, -1.65, 1.15)], 1.0, postes=False)
        escalera(m, (-1.25, -0.35, 1.15), (-1.25, 1.1, 2.3), 1.2)
    elif tipo == "rampa":
        k = 12
        eje = [(polar(3.4, math.radians(-38 + 76 * i / k)) + Vector((-3.0, 0, 1.5 * i / k))) for i in range(k + 1)]
        for p, q in zip(eje, eje[1:]):
            t = (q - p).normalized()
            o = Vector((t.y, -t.x, 0)).normalized()
            for j in range(3):
                c = p.lerp(q, (j + 0.5) / 3)
                viga(m, c - o, c + o, 0.15, 0.05)
            for s in (-1, 1):
                viga(m, p + o * s - Z * 0.1, q + o * s - Z * 0.1, 0.12, 0.2)
        for s in (-1, 1):
            pts = [p + polar(1, math.radians(-38 + 76 * i / k)) * s for i, p in enumerate(eje)][::3]
            baranda(m, pts, 1.0, postes=(0, len(pts) - 1))
    else:
        for s in (-1, 1):
            tronco(m, (s * 0.5, 0, 0), (s * 0.42, 0.7, 2.5), 0.08, 0.07, 9)
        for i in range(7):
            t = (i + 0.7) / 7.6
            tronco(m, (-0.56 + 0.06 * t, 0.7 * t - 0.06, 2.5 * t), (0.56 - 0.06 * t, 0.7 * t - 0.06, 2.5 * t), 0.05, n=8, tramos=2)
            for s in (-1, 1):
                atado(m, (s * (0.5 - 0.08 * t), 0.7 * t - 0.03, 2.5 * t), (s * 0.6, 0.3, 1), 0.1, 2, 0.016, 9, 0.01, 4)


# ── 10 Cubiertas y tejados vegetales ─────────────────────────────────────────────────────────────────────────────────

MUSGO_DESDE = -0.22  # where the moss starts on a green roof (noise): lower, greener
TEJA = {"madera": (1.0, 0.92, 0.8), "vegetal": (0.8, 0.74, 0.6), "elfica": (0.3, 0.72, 0.6), "robusta": (0.55, 0.56, 0.66)}


class Faldon:
    """One tier of an n-sided roof: eaves radius R at z0 up to r at z0 + h, hollowed like the sheets', its corners lifted."""

    def __init__(self, R, r, z0, h, n=8, alza=0.45, hueco=1.22, a0=None, estrella=0.12):
        self.estrella = estrella
        self.R, self.r, self.z0, self.h, self.n, self.alza, self.hueco = R, r, z0, h, n, alza, hueco
        self.a0 = math.pi / n if a0 is None else a0

    def punto(self, lado, s, t, sal=0.0):
        """On side lado at s in -1..1 across it and t in 0..1 from the eaves to the top, sal metres above the boards."""
        ac, w = self.a0 + TAU * (lado + 0.5) / self.n, math.pi / self.n
        rr = (self.R + (self.r - self.R) * t) * (1 + (self.estrella * abs(s) ** 2.4 - 0.6 * self.estrella) * (1 - t) ** 1.5)  # the corners reach further out
        ap = rr * math.cos(w)
        z = self.z0 + self.h * t ** self.hueco + self.alza * abs(s) ** 3 * (1 - t) ** 3 + sal
        return polar(ap, ac, z) + polar(ap * math.tan(w) * s, ac + math.pi / 2)


def tejado(m, f, tipo="vegetal", fila=0.42, verde=1.0):
    """The tier's courses of shingles, its boarded underside and rafters, the hip ribs with their upturned ends, the
    gutter-board round the eaves; green roofs also get their cover of plants."""
    cuesta = math.hypot(f.R - f.r, f.h)
    filas = max(3, round(cuesta / fila))
    base = TEJA[tipo]
    for lado in range(f.n):
        for k in range(filas):
            t0, t1 = k / filas, min(1.0, (k + 1.35) / filas)
            ancho = 2 * (f.R + (f.r - f.R) * (t0 + t1) / 2) * math.sin(math.pi / f.n)
            n = max(1, round(ancho / 0.34))
            for i in range(n):
                s0, s1 = -1 + 2 * i / n + 0.012, -1 + 2 * (i + 1) / n - 0.012
                q = m.rng.uniform(-0.12, 0.12) / filas
                a, b, c, d = f.punto(lado, s0, max(0, t0 + q * (k > 0)), 0.1), f.punto(lado, s1, max(0, t0 + q * (k > 0)), 0.1), f.punto(lado, s1, t1, 0.035), f.punto(lado, s0, t1, 0.035)
                g = Vector((0, 0, -0.05))
                u = m.rng.random()
                musgo = tipo == "vegetal" and noise.noise((a + c) * 0.28) > MUSGO_DESDE
                tinte, mat = (m.var((0.95, 1.0, 0.72), 0.16), MUSGO) if musgo else (m.var(base, 0.2), MADERA)
                cara = [(u, 0), (u + 0.3, 0), (u + 0.3, 0.6), (u, 0.6)]
                m.add([a, b, c, d, a + g, b + g], [(0, 1, 2, 3), (0, 4, 5, 1)], mat, tinte, [cara, [(u, 0), (u, 0.05), (u + 0.3, 0.05), (u + 0.3, 0)]], fija=True)
        # From afar, a plain slope instead of the shingles.
        for k in range(3):
            for j in range(4):
                s0, s1 = -1 + j / 2, -0.5 + j / 2
                q = [f.punto(lado, s, t, 0.06) for s, t in ((s0, k / 3), (s1, k / 3), (s1, (k + 1) / 3), (s0, (k + 1) / 3))]
                m.add(q, [(0, 1, 2, 3)], MUSGO if tipo == "vegetal" else MADERA, m.var((0.95, 1.0, 0.72) if tipo == "vegetal" else base, 0.12), [[(j, k), (j + 1, k), (j + 1, k + 1), (j, k + 1)]], fija=True, nivel=(1, 2))
        # The ceiling's boards, seen from inside.
        for k in range(4):
            for j in range(6):
                s0, s1 = -1 + j / 3, -1 + (j + 1) / 3
                q = [f.punto(lado, s, t, -0.07) for s, t in ((s0, k / 4), (s0, (k + 1) / 4), (s1, (k + 1) / 4), (s1, k / 4))]
                m.add(q, [(0, 1, 2, 3)], MADERA, m.var((0.82, 0.74, 0.66), 0.05), [[(j / 2, k * 0.9), (j / 2, k * 0.9 + 0.9), (j / 2 + 0.5, k * 0.9 + 0.9), (j / 2 + 0.5, k * 0.9)]], fija=True)
        for s in ((-0.5, 0, 0.5) if f.R > 3 else ()):  # rafters
            for k in range(3):
                viga(m, f.punto(lado, s, k / 3, -0.14), f.punto(lado, s, (k + 1) / 3, -0.14), 0.12, 0.18, testa=False)
        for s0, s1 in ((-1, -0.7), (-0.7, -0.35), (-0.35, 0.35), (0.35, 0.7), (0.7, 1)):  # the fascia
            viga(m, f.punto(lado, s0, 0, -0.06), f.punto(lado, s1, 0, -0.06), 0.1, 0.22)
        # The hip rib, its end curling up past the corner.
        pts = [f.punto(lado, 1, t, 0.13) for t in (0, 0.12, 0.3, 0.55, 0.8, 1)]
        fuera = (pts[0] - pts[1]).normalized()
        punta = [pts[0] + fuera * 0.35 + Z * 0.12, pts[0] + fuera * 0.55 + Z * 0.38] if f.alza > 0.2 else []
        cadena = punta[::-1] + pts
        for p, q in zip(cadena, cadena[1:]):
            viga(m, p, q, 0.22, 0.26, testa=False, col=m.var((1, 0.9, 0.76), 0.06))
        if verde and tipo != "vegetal":  # ivy along the hips and the eaves
            for i in range(round(cuesta * 4 * verde)):
                t = m.rng.random() ** 1.7
                ramo(m, f.punto(lado, 1 - 0.1 * m.rng.random(), t, 0.28), (m.rng.uniform(-0.5, 0.5), m.rng.uniform(-0.5, 0.5), 1), m.rng.uniform(0.3, 0.5))
            for i in range(round(f.R * 1.4 * verde)):
                ramo(m, f.punto(lado, m.rng.uniform(-1, 1), 0.08 * m.rng.random(), 0.14), polar(0.7, f.a0 + TAU * (lado + 0.5) / f.n, 1), m.rng.uniform(0.3, 0.5))
    if tipo == "vegetal" and verde:
        area = math.pi * (f.R + f.r) * cuesta * 0.97
        for i in range(round(area * 3.6 * verde)):
            lado, s, t = m.rng.randrange(f.n), m.rng.uniform(-0.96, 0.96), 1 - math.sqrt(m.rng.uniform((f.r / f.R) ** 2, 1))
            t = max(0.0, min(1.0, t / (1 - f.r / f.R)))
            # Patches: the cover thins out where the boards show, as on the sheet.
            p = f.punto(lado, s, t, 0.16)
            if noise.noise(p * 0.55) < MUSGO_DESDE - 0.08:
                continue
            e = f.punto(lado, s, min(1, t + 0.05)) - f.punto(lado, s, max(0, t - 0.05))
            nr = polar(1, f.a0 + TAU * (lado + 0.5) / f.n, 0).cross(Vector((0, 0, 1))).cross(e).normalized()
            nr = -nr if nr.z < 0 else nr
            nr += Vector([m.rng.uniform(-0.45, 0.45) for _ in range(3)])
            flor = m.rng.random() < 0.05
            ramo(m, p, nr, m.rng.uniform(0.4, 0.62), mat=FLORES if flor else HIEDRA)


def remate(m, z, e=1.0):
    """The roof's finial (0,60 x 1,20 m): a turned drop between two collars."""
    perfil = [(0.28, 0.0), (0.3, 0.06), (0.16, 0.12), (0.13, 0.2), (0.22, 0.3), (0.24, 0.4), (0.12, 0.56), (0.05, 0.72), (0.0, 0.95)]
    for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
        barra(m, (0, 0, z + z0 * e), (0, 0, z + z1 * e), redondo(max(r0, 0.01) * e, 8), r1=max(r1, 0.004) / max(r0, 0.01), col=(0.95, 0.82, 0.7), testa=False)


def cubierta(m, R, z, alto=4.8, tipo="vegetal", n=8, verde=1.0, glicinas=True, forma="doble"):
    """The pavilion's roof over eaves of radius R at z, alto metres to the finial's tip: the skirt, the small lantern storey
    with its slats and the cap."""
    k = alto / 4.8
    if forma == "simple":  # one cone, a small cap on it
        abajo = Faldon(R, 0.5, z, 3.55 * k, n, alza=0.08, hueco=1.02, estrella=0.03)
        tejado(m, abajo, tipo, verde=verde)
        tejado(m, Faldon(0.95 * k, 0.12, z + 3.5 * k, 0.5 * k, n, alza=0.03, hueco=1.0, estrella=0.03), tipo, 0.3, 0)
        remate(m, z + 3.95 * k, 0.9 * k)
        aleros(m, abajo, R, n, verde, glicinas)
        return abajo
    punta = {"doble": 0.28, "pagoda": 0.5, "redonda": 0.06}[forma]
    estrella = 0.03 if forma == "redonda" else 0.12
    r1, z1 = R * 0.36, z + 2.05 * k
    abajo = Faldon(R, r1, z, 2.05 * k, n, alza=punta, hueco=1.12, estrella=estrella)
    arriba = Faldon(R * 0.5, 0.16, z1 + 0.28 * k, 1.8 * k, n, alza=punta * 0.8, hueco=1.12, estrella=estrella)
    tejado(m, abajo, tipo, verde=verde)
    for i in range(n * 3):
        a = TAU * i / (n * 3)
        viga(m, polar(r1 * 0.97, a, z1 - 0.15), polar(r1 * 0.97, a, z1 + 0.42 * k), 0.1, 0.1)
    aro(m, z1 + 0.02, r1 * 0.99, 0.14, 0.14, n, a0=abajo.a0)
    tejado(m, arriba, tipo, 0.4, verde * 0.8)
    remate(m, z1 + 2.02 * k, 0.77 * k)
    aleros(m, abajo, R, n, verde, glicinas)
    return abajo


def aleros(m, abajo, R, n, verde, glicinas):
    """The vines and the wisteria hanging from the eaves."""
    if verde:
        for i in range(round(R * 7 * verde)):
            lado, s = m.rng.randrange(n), m.rng.uniform(-1, 1)
            p = abajo.punto(lado, s, 0, 0.1) * 1.005
            d = polar(1, abajo.a0 + TAU * (lado + 0.5) / n)
            p.z -= 0.1
            if glicinas and m.rng.random() < 0.22:
                for j in range(3):
                    glicina(m, p + polar(0.22 * j, m.rng.random() * TAU, -0.05), m.rng.uniform(0.7, 1.3))
            else:
                colgante(m, p, m.rng.uniform(0.3, 1.5), 0.34, d)


def glicina(m, p, largo):
    """A raceme of wisteria hanging from p: two crossed cards."""
    a, w = m.rng.random() * math.pi, largo * 0.24
    for k in (0, math.pi / 2):
        d = polar(w, a + k)
        p = Vector(p)
        m.add([p - d, p + d, p + d - Z * largo, p - d - Z * largo], [(0, 3, 2, 1)], GLICINA, m.var(d=0.15), [[(0, 1), (0, 0), (1, 0), (1, 1)]], fija=True)


def mensula(m, p, a, w=0.9, h=0.9, g=0.16):
    """A curved knee: from p (the post, under the beam) out along the plan angle a and up by h."""
    p = Vector(p)
    pts = [p + polar(w * (1 - math.cos(t)), a, h * math.sin(t)) for t in [math.pi / 2 * i / 4 for i in range(5)]]
    for q, r in zip(pts, pts[1:]):
        viga(m, q, r, g * 0.8, g, testa=False)


def columna(m, p, alto, w=0.34, a=0.0, hacia=(), talla=True):
    """A pavilion's post: plinth, shaft with its rope bands and carved leaf, capital; knees towards the plan angles hacia."""
    p = Vector(p)
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0.14), (w * 1.5, w * 1.5, 0.28), bisel=0.12)
        caja(m, (0, 0, alto / 2), (w, w, alto), bisel=0.14)
        caja(m, (0, 0, alto - 0.12), (w * 1.55, w * 1.55, 0.2), bisel=0.2)
        caja(m, (0, 0, alto - 0.34), (w * 1.28, w * 1.28, 0.16), bisel=0.2)
        for z in (0.62, alto * 0.62):
            atado(m, (0, 0, z), (0, 0, 1), w * 0.63, 2, 0.026, 8, 0.01, 4)
        if talla:
            placa(m, (w / 2 + 0.01, 0, alto * 0.42), 0, w * 0.8, w * 1.5, 0.03)
    for h in hacia:
        mensula(m, p + Z * (alto - 1.1) + polar(w * 0.45, h), h, 0.95, 1.0)


def pabellon(m, R, z, n=8, alto=3.7, R_col=None, vuelo=1.05, tipo="vegetal", alto_cub=4.8, accesos=(-math.pi / 2,), verde=1.0, faroles=True, banderas=True, hacer_tablero=True, glicinas=True, forma="doble", techo=True, centro=True):
    """An open pavilion on a deck of radius R at z: posts, double ring of beams, knees, railing, lanterns, banners, roof."""
    rc = R_col or R * 0.84
    if hacer_tablero:
        tablero(m, R, z, hueco=[(a, 0.0) for a in accesos], postes=n * 2, verde=verde, lado=1.5)
        emblema(m, z + 0.065, R * 0.24)
    angs = [TAU * (i + 0.5) / n for i in range(n)]
    for i, a in enumerate(angs):
        b = angs[(i + 1) % n]
        p, q = polar(rc, a, z), polar(rc, b, z)
        t = math.atan2(q.y - p.y, q.x - p.x)
        s = math.atan2(polar(rc, angs[i - 1]).y - p.y, polar(rc, angs[i - 1]).x - p.x)
        columna(m, p, alto - 0.22, 0.34 if R > 5.5 else 0.28, a, (t, s, a))
        for dz, w in ((-0.1, 0.26), (-0.62, 0.14)):
            viga(m, p + Z * (alto + dz), q + Z * (alto + dz), w, 0.28 if w > 0.2 else 0.14)
        viga(m, polar(rc * (0.12 if centro else 0.4), a, z + alto + 0.1), polar(R * vuelo * 0.98, a, z + alto + 0.02), 0.2, 0.26)
        if faroles:
            c = p.lerp(q, 0.5) * 1.0
            c.z = z + alto - 1.12
            tubo(m, [c + Z * 0.58, c + Z * 1.0], 0.012, METAL, 4, col=(0.3, 0.22, 0.16))
            farolillo(m, c, 1.0)
    if faroles and centro:
        tubo(m, [(0, 0, z + alto - 0.1), (0, 0, z + alto + 1.6)], 0.02, METAL, 5, col=(0.3, 0.22, 0.16))
        farolillo(m, (0, 0, z + alto - 1.1), 1.7)
    if banderas:
        for a in accesos:
            for a1 in sorted(angs, key=lambda x: abs((x - a + math.pi) % TAU - math.pi))[:2]:
                estandarte(m, polar(rc + 0.45, a1, z + alto - 0.35), a1, 0.8, 2.2)
    for a in angs:
        if verde:
            enredadera(m, polar(rc, a, z + 0.3), polar(rc, a, z + alto), 0.2, 1.3, 0.3, 0.26 / verde)
    if not techo:
        return None
    return cubierta(m, R * vuelo, z + alto, alto_cub, tipo, n, verde, glicinas, forma)


def cubierta_c10(m, tipo="vegetal"):
    """The section's pavilion: 14 m across, 8,50 m from the deck to the finial (3,70 + 4,80)."""
    pabellon(m, 7.0, 0, tipo=tipo, accesos=(-math.pi / 2,), verde=1.0 if tipo == "vegetal" else 0.12, vuelo=1.1)


# ── 11 Fachadas, ventanas y cerramientos: each stands at y = 0 facing -Y, its sill's middle at the origin ────────────


def calado(m, c, r, g=0.02, petalos=LOTO, lleno=True):
    """The lotus as tracery: its petals' outlines in round timber, in the plane y = c.y."""
    for i, p in enumerate(petalos[:-1]):
        if lleno:
            y, q = c[1] + 0.004 * i, sum(p, Vector((0, 0))) / len(p)
            vs = [(c[0] + v.x * r, y, c[2] + v.y * r) for v in p[::2]] + [(c[0] + q.x * r, y - 0.35 * g, c[2] + q.y * r)]
            n = len(vs) - 1
            m.add(vs, [(j, (j + 1) % n, n) for j in range(n)], MADERA, m.var((0.62, 0.46, 0.34)), fija=True)
        tubo(m, [(c[0] + q.x * r, c[1], c[2] + q.y * r) for q in p[::3]], g, MADERA, 4, cerrado=True, col=(1, 0.92, 0.78))


def arco(m, w, h, g=0.16, flecha=None, clave=True):
    """A door's or window's frame: posts with their rope collars and a round head, w x h outside."""
    f = w / 2 - g / 2 if flecha is None else flecha
    x = w / 2 - g / 2
    for s in (-1, 1):
        caja(m, (s * x, 0, (h - f) / 2), (g, g * 1.2, h - f))
        caja(m, (s * x, 0, 0.09), (g * 1.5, g * 1.6, 0.18))
        caja(m, (s * x, 0, h - f - 0.06), (g * 1.45, g * 1.5, 0.14))
    k = 9
    pts = [Vector((x * math.cos(math.pi * i / k), 0, h - f - g / 2 + f * math.sin(math.pi * i / k))) for i in range(k + 1)]
    for p, q in zip(pts, pts[1:]):
        viga(m, p, q, g, g * 1.2, up=(0, 1, 0))
        clavo(m, p.lerp(q, 0.5) + Vector((0, -g * 0.52, 0)), (0, -1, 0), 0.018)
    if clave:
        caja(m, (0, -0.03, h - g * 0.4), (g * 0.8, g * 1.5, g * 1.7), bisel=0.2)
        barra(m, (0, -g * 0.8, h - g * 0.4), (0, -g * 0.95, h - g * 0.4), redondo(0.04, 8), COLOR, (0.35, 0.6, 0.2), testa=False)
    return f


def ventana(m, tipo):
    if tipo in ("V01", "V02"):
        arco(m, 1.8, 2.4)
        viga(m, (-0.8, 0, 0.06), (0.8, 0, 0.06), 0.16, 0.12)
        if tipo == "V01":
            for z in (0.4, 0.75):
                viga(m, (-0.8, 0, z), (0.8, 0, z), 0.06, 0.07)
            for x in (-0.4, 0, 0.4):
                viga(m, (x, 0, 0.1), (x, 0, 0.78), 0.06, 0.06)
        else:
            calado(m, (0, 0, 1.22), 0.62, 0.028)
            for x in (-0.62, 0.62):
                viga(m, (x, 0, 0.1), (x, 0, 1.75), 0.05, 0.05)
            for z in (0.45, 0.78):
                viga(m, (-0.75, 0.01, z), (0.75, 0.01, z), 0.05, 0.05)
            viga(m, (0, 0.01, 0.1), (0, 0.01, 2.25), 0.05, 0.05)
    elif tipo == "V03":
        k = 16
        for i in range(k):
            a, b = TAU * i / k, TAU * (i + 1) / k
            viga(m, (0.54 * math.cos(a), 0, 0.6 + 0.54 * math.sin(a)), (0.54 * math.cos(b), 0, 0.6 + 0.54 * math.sin(b)), 0.12, 0.16, up=(0, 1, 0))
        calado(m, (0, 0, 0.64), 0.46, 0.022)
    else:
        for z in (0.04, 0.56):
            viga(m, (-0.6, 0, z), (0.6, 0, z), 0.12, 0.09)
        for x in (-0.56, 0.56):
            viga(m, (x, 0, 0), (x, 0, 0.6), 0.09, 0.12)
        calado(m, (0, 0, 0.32), 0.25, 0.016)
        for s in (-1, 1):
            tubo(m, [(s * 0.54, 0, 0.54), (s * 0.3, 0, 0.36), (s * 0.26, 0, 0.22), (s * 0.54, 0, 0.06)], 0.014, MADERA, 5)


def puerta(m, tipo):
    if tipo == "P03":
        panel_corredero(m, 2.0, 2.4)
        return
    w, h = (2.4, 2.7) if tipo == "P01" else (1.5, 2.4)
    g = 0.2
    f = arco(m, w, h, g, flecha=(w / 2 - g / 2) * (0.62 if tipo == "P01" else 0.9))
    x = w / 2 - g
    n = round(2 * x / 0.2)
    for i in range(n):
        x0 = -x + 2 * x * (i + 0.5) / n
        viga(m, (x0, 0.02, 0), (x0, 0.02, h - f - g * 0.6 + f * math.sqrt(max(0, 1 - (x0 / (x + 0.05)) ** 2))), 2 * x / n - 0.012, 0.07, up=(0, 1, 0), testa=False)
    for z in (0.35, h * 0.66):
        viga(m, (-x, -0.03, z), (x, -0.03, z), 0.05, 0.12, col=m.var(OSC))
    if tipo == "P01":
        calado(m, (0, -0.05, h * 0.5), 0.78, 0.035)
        caja(m, (0, -0.03, h * 0.45), (0.05, 0.05, h * 0.86))
    barra(m, (x * (0.16 if tipo == "P01" else 0.7), -0.06, h * 0.42), (x * (0.16 if tipo == "P01" else 0.7), -0.1, h * 0.42), redondo(0.045, 8), METAL, (0.5, 0.36, 0.2), testa=False)


def panel_corredero(m, w=2.0, h=2.4):
    """P03, the sliding screen: cloth behind a grid of slats, the green lotus on its middle."""
    viga(m, (-w / 2 - 0.1, 0, h - 0.08), (w / 2 + 0.1, 0, h - 0.08), 0.2, 0.17)
    viga(m, (-w / 2, 0, 0.06), (w / 2, 0, 0.06), 0.18, 0.12)
    for s in (-1, 1):
        viga(m, (s * (w / 2 - 0.06), 0, 0), (s * (w / 2 - 0.06), 0, h - 0.16), 0.12, 0.16, up=(0, 1, 0))
    caja(m, (0, 0.02, h / 2), (w - 0.2, 0.02, h - 0.28), TELA)
    for i in range(1, 6):
        x = -w / 2 + w * i / 6
        viga(m, (x, 0, 0.1), (x, 0, h - 0.16), 0.07 if i == 3 else 0.035, 0.06, up=(0, 1, 0))
    for z in (0.5, 1.0, 1.5, 2.0):
        viga(m, (-w / 2 + 0.1, 0, z * h / 2.4), (w / 2 - 0.1, 0, z * h / 2.4), 0.05, 0.035)
    r = w * 0.16
    m.add([(-r, -0.04, h * 0.5 - r), (r, -0.04, h * 0.5 - r), (r, -0.04, h * 0.5 + r), (-r, -0.04, h * 0.5 + r)], [(0, 1, 2, 3)], EMBLEMA, (1, 1, 1), [[(0.17, 0.17), (0.83, 0.17), (0.83, 0.83), (0.17, 0.83)]], fija=True)


def celosia(m, w=1.8, h=2.4, paso=0.24, medallon=True):
    """The lattice: two layers of crossed slats in a frame, the carved medallion in its middle."""
    for s in (-1, 1):
        viga(m, (s * (w / 2 - 0.05), 0, 0), (s * (w / 2 - 0.05), 0, h), 0.1, 0.14, up=(0, 1, 0))
        viga(m, (-w / 2, 0, h / 2 + s * (h / 2 - 0.05)), (w / 2, 0, h / 2 + s * (h / 2 - 0.05)), 0.14, 0.1)
    W, H = w / 2 - 0.08, h - 0.16
    for d in (-1, 1):
        for i in range(-round(H / paso), round(2 * W / paso) + 1):
            # The line x = -W + i*paso + t, z = t, clipped to the frame.
            t0, t1 = max(0, -i * paso), min(H, 2 * W - i * paso)
            if t1 - t0 > 0.08:
                x = lambda t: d * (-W + i * paso + t)
                viga(m, (x(t0), 0.015 * d, 0.08 + t0), (x(t1), 0.015 * d, 0.08 + t1), 0.035, 0.028, up=(0, 1, 0), testa=False)
    if medallon:
        barra(m, (0, 0.04, h * 0.54), (0, -0.05, h * 0.54), [(0, -0.46), (0.3, -0.24), (0.33, 0.2), (0, 0.46), (-0.33, 0.2), (-0.3, -0.24)], testa=False)
        calado(m, (0, -0.06, h * 0.56), 0.36, 0.016)


def cortina(m, w=2.0, h=2.4):
    """Two cloth curtains gathered to the sides, on their rod."""
    tronco(m, (-w / 2 - 0.08, 0, h - 0.06), (w / 2 + 0.08, 0, h - 0.06), 0.04, n=7, tramos=1)
    for s in (-1, 1):
        nx, nz = 12, 9
        vs, fs, uvs = [], [], []
        for j in range(nz + 1):
            v = j / nz
            boca = 0.5 - 0.34 * math.sin(min(1, v / 0.62) * math.pi / 2) if v < 0.62 else 0.16 + 0.12 * (v - 0.62) / 0.38
            for i in range(nx + 1):
                u = i / nx
                vs.append((s * (w / 2 - u * w * boca), 0.035 * math.sin(u * 22), h - 0.08 - v * (h - 0.16)))
        for j in range(nz):
            for i in range(nx):
                q = [j * (nx + 1) + i, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1, j * (nx + 1) + i + 1]
                fs.append(q)
                uvs.append([(i / 4, j / 3), (i / 4, (j + 1) / 3), ((i + 1) / 4, (j + 1) / 3), ((i + 1) / 4, j / 3)])
        m.add(vs, fs, TELA, (1, 1, 1), uvs, liso=True, fija=True)
        tubo(m, [(s * (w / 2 - w * 0.16 * u), -0.05 * math.sin(math.pi * u), h - 0.08 - 0.62 * (h - 0.16)) for u in (0, 0.25, 0.5, 0.75, 1)], 0.02, CUERDA, 5)


def jardinera(m, p, a=-math.pi / 2, w=1.2, d=0.4, h=0.42, flores=True, e=1.0):
    """The planter (1,20 x 0,40 m): boards between corner posts, earth, its bush of flowers spilling over the front."""
    with m.con(giro(a + math.pi / 2, p) @ Matrix.Scale(e, 4)):
        for s in (-1, 1):
            caja(m, (0, s * (d / 2 - 0.03), h / 2), (w - 0.08, 0.05, h - 0.04))
            caja(m, (s * (w / 2 - 0.03), 0, h / 2), (0.05, d - 0.08, h - 0.04))
            for q in (-1, 1):
                caja(m, (s * (w / 2 - 0.04), q * (d / 2 - 0.04), h / 2 + 0.02), (0.1, 0.1, h + 0.06))
        caja(m, (0, 0, h - 0.06), (w - 0.1, d - 0.1, 0.03), COLOR, (0.2, 0.13, 0.08))
        for i in range(round(42 * w)):
            q = (m.rng.uniform(-w / 2, w / 2), m.rng.uniform(-d / 2, d / 2) * 1.15, h + m.rng.uniform(0, 0.34))
            ramo(m, q, (q[0], q[1] * 2 - 0.3, 0.8), 0.28, mat=FLORES if flores and m.rng.random() < 0.7 else HIEDRA)
        for i in range(round(4 * w)):
            colgante(m, (m.rng.uniform(-w / 2, w / 2), -d / 2 - 0.04, h), m.rng.uniform(0.15, 0.4), 0.2, (0, -1, 0))


def adornos_c11(m):
    """The row of decorations: column, capital, bracket, frieze, banner, lantern, planter, at the sheet's spacing."""
    x = [-4.2, -2.85, -1.6, -0.2, 1.35, 2.45, 3.8]
    with m.con(Matrix.Translation((x[0], 0, 0))):
        caja(m, (0, 0, 0.7), (0.3, 0.3, 1.4), bisel=0.14)
        for z in (0.1, 1.3):
            caja(m, (0, 0, z), (0.42, 0.42, 0.18), bisel=0.2)
        for z in (0.3, 1.1):
            atado(m, (0, 0, z), (0, 0, 1), 0.19, 2, 0.026, 8, 0.0, 4)
        placa(m, (0, -0.16, 0.7), -math.pi / 2, 0.24, 0.44, 0.03)
    with m.con(Matrix.Translation((x[1], 0, 0.35))):
        caja(m, (0, 0, 0.75), (0.9, 0.4, 0.14))
        barra(m, (0, 0, 0), (0, 0, 0.7), rect(0.34, 0.3, 0.15), r1=1.5)
        for s in (-1, 1):
            mensula(m, (s * 0.18, 0, 0.1), 0 if s > 0 else math.pi, 0.26, 0.6, 0.12)
        placa(m, (0, -0.24, 0.36), -math.pi / 2, 0.3, 0.46, 0.04)
    with m.con(Matrix.Translation((x[2] - 0.35, 0, 0.35))):
        viga(m, (0, 0, 0), (0, 0, 0.8), 0.14, 0.14)
        viga(m, (-0.07, 0, 0.75), (0.8, 0, 0.75), 0.14, 0.14)
        mensula(m, (0.07, 0, 0.08), 0, 0.62, 0.6, 0.12)
        tubo(m, [(0.16 + 0.12 * math.cos(t) * (1 - t / 9), 0, 0.54 + 0.12 * math.sin(t) * (1 - t / 9)) for t in [i * 0.6 for i in range(13)]], 0.022, MADERA, 5)
    with m.con(Matrix.Translation((x[3], 0, 0.6))):
        for z in (0, 0.5):
            viga(m, (-0.7, 0, z), (0.7, 0, z), 0.12, 0.1)
        caja(m, (0, 0.03, 0.25), (1.36, 0.05, 0.42), col=(0.7, 0.66, 0.62))
        for k in (-0.45, 0, 0.45):
            calado(m, (k, -0.01, 0.28), 0.2, 0.014)
    estandarte(m, (x[4], 0, 1.45), -math.pi / 2, 0.62, 1.4)
    farolillo(m, (x[5], 0, 0.2), 1.9)
    jardinera(m, (x[6], 0, 0.3))


def vano(m, que, *args):
    {"ventana": ventana, "puerta": puerta}[que](m, *args)


def cerramiento(m, tipo):
    """A bay of the facade between two columns with one of the four enclosures."""
    for s in (-1, 1):
        columna(m, (s * 1.45, 0, 0), 2.9, 0.26, -math.pi / 2, (0 if s < 0 else math.pi,), talla=False)
    viga(m, (-1.7, 0, 2.95), (1.7, 0, 2.95), 0.24, 0.26)
    viga(m, (-1.7, 0, 0.06), (1.7, 0, 0.06), 0.24, 0.14)
    if tipo == "abierto":
        baranda(m, [(-1.3, 0, 0.1), (1.3, 0, 0.1)], 0.95, postes=False)
    elif tipo == "celosia":
        celosia(m, 2.6, 2.75)
        for s in (-1, 1):
            jardinera(m, (s * 0.85, -0.35, 0.05), w=0.5, d=0.4, flores=False)
    elif tipo == "corredero":
        panel_corredero(m, 2.6, 2.75)
    else:
        baranda(m, [(-1.3, 0.1, 0.1), (1.3, 0.1, 0.1)], 0.95, postes=False)
        cortina(m, 2.6, 2.75)


def fachada_c11(m, variante="A"):
    """The pavilion's facade variants on its own short posts: A open, B half-open (lattice), C closed (screens), D ceremonial."""
    z = 2.0
    f = pabellon(m, 7.0, z, vuelo=1.1)
    for i in range(8):
        pila = polar(5.9, TAU * (i + 0.5) / 8)
        with m.con(Matrix.Translation(pila)):
            roca(m, (0, 0, 0), (1.0, 1.0, 0.7), 300 + i, 0.3 * i)
            tronco(m, (0, 0, 0.5), (0, 0, z - 0.3), 0.24, n=10)
    escalera(m, (0, -7.0 - 2.0, 0), (0, -7.0, z), 2.4)
    for s in (-1, 1):
        jardinera(m, (s * 2.2, -8.6, 0))
    cierres(m, 5.88, z, {"A": {}, "B": {i: "celosia" for i in range(8)}, "C": {i: "corredero" for i in range(8)}, "D": {i: "cortina" for i in range(8)}}[variante])


def cierres(m, rc, z, que, n=8, alto=3.7, saltar=(6,)):
    """Fills the bays of a pavilion (bay i runs between the posts i and i + 1; 5 is the front's for n = 8)."""
    for i, tipo in que.items():
        a = TAU * (i + 1) / n
        if i in saltar:
            continue
        ap, w = rc * math.cos(math.pi / n), 2 * rc * math.sin(math.pi / n) - 0.5
        with m.con(giro(a + math.pi / 2, polar(ap, a, z))):
            if tipo == "celosia":
                for s in (-1, 1):
                    with m.con(Matrix.Translation((s * w / 4, 0, 0))):
                        celosia(m, w / 2, alto - 0.75, 0.3)
            elif tipo == "corredero":
                for s in (-1, 1):
                    with m.con(Matrix.Translation((s * w / 4, 0, 0))):
                        panel_corredero(m, w / 2, alto - 0.75)
            elif tipo == "cortina":
                cortina(m, w, alto - 0.75)
            elif tipo == "puerta":
                puerta(m, "P01")
            elif tipo == "arcos":
                for s in (-1, 1):
                    with m.con(Matrix.Translation((s * w / 4, 0, 0)) @ Matrix.Diagonal((0.98, 1, (alto - 0.75) / 2.4, 1))):
                        ventana(m, "V02")


# ── 05, 06, 07 Yoga, gimnasio y artes marciales: the rooms' own furniture and their pavilions ────────────────────────


def torno(m, p, perfil, n=12, mat=MADERA, col=(1, 1, 1), eje=None, e=1.0):
    """A turned solid: the profile [(radius, height)] about the axis eje from p."""
    p, d = Vector(p), Vector(eje or (0, 0, 1)).normalized()
    M, _ = marco(p, p + d)
    vs = [M @ Vector((r * e * math.cos(TAU * i / n), r * e * math.sin(TAU * i / n), z * e)) for r, z in perfil for i in range(n)]
    k, T = len(perfil), TILE.get(mat, 1.0)
    fs, uvs, v = [], [], 0.0
    for j in range(k - 1):
        dv = math.dist(perfil[j], perfil[j + 1]) * e / T
        R = max(perfil[j][0], perfil[j + 1][0]) * e * TAU / T
        for i in range(n):
            q = (i + 1) % n
            fs.append((j * n + i, j * n + q, (j + 1) * n + q, (j + 1) * n + i))
            uvs.append([(i / n * R, v), ((i + 1) / n * R, v), ((i + 1) / n * R, v + dv), (i / n * R, v + dv)])
        v += dv
    for j, orden in ((0, -1), (k - 1, 1)):
        fs.append(tuple(j * n + i for i in range(n))[::orden])
        uvs.append([(math.cos(TAU * i / n) * perfil[j][0] * e / T, math.sin(TAU * i / n) * perfil[j][0] * e / T) for i in range(n)][::orden])
    m.add(vs, fs, mat, col, uvs, liso=True)


def bola(m, p, r, n=10, k=6, **kw):
    """An ellipsoid of radii r = (round, high) centred at p."""
    a, h = r if isinstance(r, tuple) else (r, r)
    torno(m, Vector(p) - Vector(kw.get("eje") or (0, 0, 1)).normalized() * h, [(max(0.004, a * math.sin(math.pi * i / k)), h - h * math.cos(math.pi * i / k)) for i in range(k + 1)], n, **kw)


VERDE_TELA, CUERO = (0.36, 0.46, 0.24), (0.5, 0.2, 0.08)


def esterilla(m, a, r, cojin=0):
    """A yoga mat (0,70 x 1,80 m) lying radially at (r, a), its seat cushion and, on some, the rolled blanket."""
    with m.con(giro(a - math.pi / 2, polar(r, a, 0.055))):
        caja(m, (0, 0, 0.012), (0.72, 1.35, 0.024), TELA, VERDE_TELA)
        caja(m, (0, 0, 0.02), (0.78, 1.41, 0.016), TELA, (0.22, 0.3, 0.15))
        if cojin == 0:
            torno(m, (0, 0.2, 0.02), [(0.2, 0), (0.25, 0.04), (0.25, 0.1), (0.19, 0.14)], 12, TELA, m.var((0.42, 0.5, 0.27)))
        elif cojin == 1:
            caja(m, (0, 0.2, 0.06), (0.5, 0.42, 0.08), TELA, (0.8, 0.72, 0.55), bisel=0.3)
            torno(m, (0, 0.2, 0.1), [(0.18, 0), (0.23, 0.04), (0.23, 0.09), (0.17, 0.13)], 12, TELA, m.var((0.42, 0.5, 0.27)))
        else:
            tronco(m, (-0.3, 0.45, 0.1), (0.3, 0.45, 0.1), 0.08, n=10, tramos=1, mat=TELA, col=(0.85, 0.75, 0.55))


def maceta(m, p, e=1.0, hojas=22):
    """A stone bowl with its broad-leaved plant."""
    p = Vector(p)
    torno(m, p, [(0.16, 0), (0.2, 0.05), (0.27, 0.2), (0.3, 0.34), (0.26, 0.34), (0.24, 0.28)], 10, PIEDRA, (0.8, 0.74, 0.66), e=e)
    for i in range(hojas):
        a, h = m.rng.random() * TAU, m.rng.uniform(0.3, 1.0)
        ramo(m, p + polar(0.34 * e * h ** 0.5, a, (0.3 + 0.62 * h) * e), polar(1, a, 1.1 * h), 0.38 * e)


def meditante(m, p, a, e=1.0, mat=MADERA, col=(1, 0.8, 0.55)):
    """The carved figure seated in lotus (0,90 m at e = 1), facing the plan angle a."""
    k = dict(mat=mat, col=col)
    with m.con(giro(a + math.pi / 2, p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(0.36, 0), (0.4, 0.03), (0.34, 0.07), (0.4, 0.1), (0.36, 0.13)], 16, **k)
        for s in (-1, 1):
            torno(m, (s * 0.1, 0.03, 0.2), [(0.09, 0), (0.095, 0.1), (0.07, 0.24), (0.055, 0.28)], 8, eje=(s * 0.9, -0.55, -0.06), **k)
            torno(m, (s * 0.34, -0.14, 0.18), [(0.06, 0), (0.055, 0.14), (0.04, 0.3), (0.045, 0.36)], 8, eje=(-s, -0.2, 0.02), **k)
            torno(m, (s * 0.17, 0, 0.56), [(0.05, 0), (0.045, 0.12), (0.035, 0.24)], 8, eje=(s * 0.38, 0.05, -1), **k)
            torno(m, (s * 0.26, 0.01, 0.33), [(0.036, 0), (0.033, 0.12), (0.028, 0.25)], 8, eje=(-s * 0.8, -0.75, -0.18), **k)
            bola(m, (s * 0.17, 0, 0.56), 0.062, 8, 5, **k)
        torno(m, (0, 0.03, 0.13), [(0.17, 0), (0.155, 0.1), (0.125, 0.2), (0.15, 0.34), (0.16, 0.42), (0.1, 0.48), (0.045, 0.5), (0.045, 0.56)], 12, **k)
        bola(m, (0, 0.01, 0.76), (0.085, 0.11), 12, 8, **k)
        bola(m, (0, 0.03, 0.88), 0.045, 8, 5, **k)


def altar(m, p, a):
    """The altar: two steps, the carved chest with its lotus, the figure, candles and two pots."""
    with m.con(giro(a + math.pi / 2, p)):
        caja(m, (0, 0, 0.06), (1.9, 1.0, 0.12))
        caja(m, (0, 0.06, 0.4), (1.3, 0.62, 0.56))
        caja(m, (0, 0.06, 0.71), (1.5, 0.78, 0.07))
        for x in (-0.42, 0, 0.42):
            placa(m, (x, -0.26, 0.4), -math.pi / 2, 0.34, 0.42, 0.03)
        meditante(m, (0, 0.08, 0.745), -math.pi / 2, 1.0)
        for x in (-0.56, -0.45, 0.45, 0.56):
            h = 0.1 + 0.06 * (abs(x) > 0.5)
            torno(m, (x, -0.16, 0.745), [(0.035, 0), (0.035, h)], 8, TELA, (1, 0.93, 0.75))
            bola(m, (x, -0.16, 0.765 + h), (0.012, 0.03), 6, 4, mat=LUZ)
        for s in (-1, 1):
            maceta(m, (s * 1.25, 0.05, 0), 0.8)


def barra_dominadas(m, p, a, w=1.8, h=2.6):
    """The pull-up frame: two posts on splayed feet with their lashings, the bar between, two rope rings."""
    with m.con(giro(a + math.pi / 2, p)):
        for s in (-1, 1):
            viga(m, (s * w / 2, 0, 0), (s * w / 2, 0, h), 0.18, 0.18)
            viga(m, (s * w / 2, -0.5, 0.06), (s * w / 2, 0.5, 0.06), 0.2, 0.14)
            for q in (-1, 1):
                viga(m, (s * w / 2, q * 0.42, 0.12), (s * w / 2, q * 0.08, 0.85), 0.1, 0.12)
            atado(m, (s * w / 2, 0, 0.95), (0, 0, 1), 0.12, 3, 0.022, 8, 0.01, 4)
            atado(m, (s * w / 2, 0, h - 0.35), (0, 0, 1), 0.12, 3, 0.022, 8, 0.01, 4)
        viga(m, (-w / 2 - 0.2, 0, h - 0.08), (w / 2 + 0.2, 0, h - 0.08), 0.18, 0.18)
        tronco(m, (-w / 2, 0, h - 0.4), (w / 2, 0, h - 0.4), 0.03, n=8, tramos=1, mat=METAL, col=(0.3, 0.27, 0.25))


def anillas(m, p, a, largo=1.5):
    """A pair of gymnast's rings hanging from p."""
    for s in (-0.28, 0.28):
        q = Vector(p) + polar(s, a)
        tubo(m, [q, q - Z * largo], 0.012, CUERDA, 5)
        tubo(m, [q - Z * (largo + 0.11) + polar(0.11 * math.cos(t), a) + Z * 0.11 * math.sin(t) for t in [TAU * i / 12 for i in range(12)]], 0.018, MADERA, 6, cerrado=True)


def pesa(m, p, a, e=1.0):
    """A stone dumbbell: two hexagonal heads on a wooden grip, lying at p."""
    p = Vector(p) + Z * 0.15 * e
    d = polar(1, a)
    barra(m, p - d * 0.16 * e, p + d * 0.16 * e, redondo(0.032 * e, 8), testa=False)
    for s in (-1, 1):
        for x, r, w in ((0.15, 0.13, 0.05), (0.2, 0.165, 0.15), (0.35, 0.13, 0.04)):
            barra(m, p + d * s * x * e, p + d * s * (x + w) * e, redondo(r * e, 6), PIEDRA, (0.55, 0.57, 0.6), testa=False)


def estante_pesas(m, p, a):
    """The rack: two sloping shelves with six dumbbells."""
    with m.con(giro(a + math.pi / 2, p)):
        for s in (-1, 1):
            viga(m, (s * 0.85, 0.2, 0), (s * 0.85, 0.2, 1.0), 0.12, 0.12)
            viga(m, (s * 0.85, -0.25, 0), (s * 0.85, 0.15, 0.7), 0.1, 0.1)
        for z, y in ((0.3, -0.05), (0.72, 0.12)):
            caja(m, (0, y, z), (1.8, 0.42, 0.06))
            for x in (-0.55, 0, 0.55):
                pesa(m, (x, y, z + 0.02), math.pi / 2, 0.62 + 0.16 * (z < 0.5))


def saco(m, p, a=0, alto=1.5, horca=True):
    """A leather punching bag (0,36 m across) on its post with an arm, or hanging from p when horca is False."""
    with m.con(giro(a, p)):
        z = 2.45 if horca else 0
        x = 0.62 if horca else 0
        if horca:
            viga(m, (0, 0, 0), (0, 0, 2.75), 0.18, 0.18)
            viga(m, (-0.2, 0, 2.6), (0.85, 0, 2.6), 0.14, 0.16)
            mensula(m, (0.06, 0, 1.95), 0, 0.5, 0.55, 0.1)
            for t in range(4):
                viga(m, polar(0.5, TAU * t / 4, 0.05), polar(0.04, TAU * t / 4, 0.05), 0.12, 0.1)
            atado(m, (0, 0, 1.5), (0, 0, 1), 0.12, 3, 0.022, 8, 0.01, 4)
        torno(m, (x, 0, z - 0.45 - alto), [(0.1, 0), (0.16, 0.04), (0.18, 0.12), (0.185, alto * 0.5), (0.18, alto - 0.12), (0.16, alto - 0.03), (0.08, alto)], 14, COLOR, CUERO)
        for h in (0.16, alto * 0.36, alto * 0.66, alto - 0.16):
            torno(m, (x, 0, z - 0.45 - alto + h), [(0.184, 0), (0.193, 0.005), (0.193, 0.04), (0.184, 0.045)], 14, COLOR, (0.2, 0.08, 0.04))
        for t in range(4):
            tubo(m, [(x + 0.14 * math.cos(TAU * t / 4), 0.14 * math.sin(TAU * t / 4), z - 0.48), (x, 0, z - 0.08)], 0.01, CUERDA, 4)
        torno(m, (x, 0, z - 0.1), [(0.02, 0), (0.035, 0.03), (0.02, 0.07)], 6, METAL, (0.4, 0.32, 0.22))


def banco_inclinado(m, p, a):
    """The exercise bench: the sloping board on its frame."""
    with m.con(giro(a, p)):
        for s in (-1, 1):
            viga(m, (-0.85, s * 0.2, 0.12), (0.75, s * 0.2, 1.02), 0.08, 0.14)
            viga(m, (0.62, s * 0.24, 0), (0.62, s * 0.24, 1.0), 0.1, 0.1)
        for k in range(3):
            viga(m, (-0.9, -0.14 + 0.14 * k, 0.2), (0.8, -0.14 + 0.14 * k, 1.15), 0.13, 0.05)
        viga(m, (0.62, -0.4, 0.06), (0.62, 0.4, 0.06), 0.14, 0.12)
        viga(m, (-0.85, -0.35, 0.08), (-0.85, 0.35, 0.08), 0.16, 0.14)
        viga(m, (0.62, -0.28, 0.55), (0.62, 0.28, 0.55), 0.08, 0.08)


def banco(m, p, a, w=1.4, d=0.42, h=0.46, tela=None):
    """A plain bench, its seat along the plan angle a; with a cushion of the colour tela."""
    with m.con(giro(a, p)):
        for y in (-d / 4, d / 4):
            caja(m, (0, y, h - 0.03), (w, d / 2 - 0.015, 0.07))
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.16), 0, (h - 0.06) / 2), (0.1, d * 0.82, h - 0.06))
        viga(m, (-w / 2 + 0.1, 0, h * 0.4), (w / 2 - 0.1, 0, h * 0.4), 0.06, 0.09)
        if tela:
            caja(m, (0, 0, h + 0.045), (w * 0.9, d * 0.9, 0.09), TELA, tela, bisel=0.3)


def muneco(m, p, a, alto=1.8):
    """The wooden dummy: the post on its stones, three arms and the leg, facing the plan angle a."""
    with m.con(giro(a, p)):
        for i in range(6):
            roca(m, polar(0.26, TAU * i / 6, 0.02), (0.3, 0.26, 0.24), 700 + i, i, cortes=6)
        tronco(m, (0, 0, 0), (0, 0, alto), 0.125, 0.115, 12)
        for z, b in ((alto * 0.8, 0.45), (alto * 0.77, -0.45)):
            tronco(m, polar(-0.16, b, z), polar(0.5, b, z), 0.035, 0.024, 8, tramos=1)
        tronco(m, (-0.16, 0, alto * 0.55), (0.5, 0, alto * 0.55), 0.035, 0.024, 8, tramos=1)
        tronco(m, (0, 0, alto * 0.4), (0.36, 0, alto * 0.3), 0.045, 0.04, 8, tramos=1)
        tronco(m, (0.36, 0, alto * 0.3), (0.4, 0, 0.04), 0.04, 0.035, 8, tramos=1)
        for z in (0.32, alto * 0.67):
            atado(m, (0, 0, z), (0, 0, 1), 0.13, 3, 0.02, 10, 0.01, 4)


def poste_entreno(m, p, alto=1.5):
    """The striking post: a log wrapped in rope on its stones."""
    p = Vector(p)
    for i in range(5):
        roca(m, p + polar(0.2, TAU * i / 5, 0.02), (0.26, 0.24, 0.2), 720 + i, i, cortes=6)
    tronco(m, p, p + Z * alto, 0.15, 0.14, 12)
    for z in (0.3, alto * 0.5, alto * 0.78):
        atado(m, p + Z * z, (0, 0, 1), 0.15, 5 if z > 0.5 else 3, 0.02, 12, 0.02, 4)


def tatami(m, z, lado=5.0):
    """The square of modules (1 m) with their dark border and the lotus in the middle."""
    n = round(lado)
    caja(m, (0, 0, z + 0.03), (lado + 0.24, lado + 0.24, 0.06), col=OSC)
    for i in range(n):
        for j in range(n):
            borde = i in (0, n - 1) or j in (0, n - 1)
            c = (0.46, 0.5, 0.3) if (i in (0, n - 1) and j in (0, n - 1)) else (0.9, 0.78, 0.55) if borde else (1.0, 0.9, 0.68)
            caja(m, (i - (n - 1) / 2, j - (n - 1) / 2, z + 0.06), (0.985, 0.985, 0.05), TELA, m.var(c, 0.05), bisel=0.15)
    emblema(m, z + 0.089, lado * 0.15)


def sala(m, cual, R=6.0, z=4.8, accesos=(-math.pi / 2,), tronco_abajo=True, verde=1.0, alto_cub=4.8, tipo=None, techo=True, alto=3.7):
    """One of the three rooms, on its tree: yoga (05), gimnasio (06) or marciales (07), its deck of radius R at z."""
    n, tipo0, forma = {"yoga": (12, "madera", "simple"), "gimnasio": (12, "madera", "redonda"), "marciales": (8, "robusta", "pagoda")}[cual]
    tipo = tipo or tipo0
    if tronco_abajo:
        fuste(m, z, 0.95 * R / 6, R, pie=2.6)
    pabellon(m, R, z, n=n, tipo=tipo, forma=forma, accesos=accesos, verde=verde, glicinas=False, vuelo=1.06, alto_cub=alto_cub, techo=techo, centro=techo, alto=alto)
    k = R / 6
    with m.con(Matrix.Translation((0, 0, z))):
        if cual == "yoga":
            for i in range(12):
                a = TAU * (i + 0.5) / 12
                if abs((a - math.pi / 2 + math.pi) % TAU - math.pi) > 0.4 and all(abs((a - b + math.pi) % TAU - math.pi) > 0.2 for b in accesos):
                    esterilla(m, a, 3.45 * k, i % 3)
            with m.con(Matrix.Translation((0, 4.3 * k, 0.02)) @ Matrix.Scale(1.3, 4)):
                altar(m, (0, 0, 0), -math.pi / 2)
            for a in (0.35, 2.8, 3.6, 5.8):
                maceta(m, polar(R * 0.8, a, 0.02), 1.0)
            for i in range(4):
                estandarte(m, polar(R * 0.8, math.pi / 2 + (i - 1.5) * 0.5, 3.3), -math.pi / 2 + (i - 1.5) * 0.5, 0.6, 1.5)
        elif cual == "gimnasio":
            barra_dominadas(m, polar(4.1 * k, 2.55), 2.55 + math.pi)
            barra_dominadas(m, polar(4.1 * k, 0.6), 0.6 + math.pi)
            estante_pesas(m, polar(4.3 * k, math.pi / 2, 0.02), -math.pi / 2)
            for a, b in ((3.5, 0.4), (3.75, 1.5), (5.75, 2.2)):
                pesa(m, polar(3.5 * k, a, 0.05), b, 1.25)
            for a in (3.1, 0.05):
                saco(m, polar(4.5 * k, a), a + math.pi)
            banco_inclinado(m, polar(3.7 * k, 4.05, 0.02), 4.05 + 1.9)
            banco_inclinado(m, polar(3.7 * k, 5.4, 0.02), 5.4 + 1.2)
            banco(m, polar(4.3 * k, 1.1, 0.02), 1.1 + math.pi / 2)
            banco(m, polar(4.3 * k, 2.05, 0.02), 2.05 + math.pi / 2)
            for a in (1.05, 2.1):
                anillas(m, polar(2.6 * k, a, alto + 0.05), a, alto - 2.25)
        else:
            tatami(m, 0.05, 5.0 if R > 5.5 else 4.0)
            for i in range(12):
                a = TAU * (i + 0.5) / 12
                if all(abs((a - b + math.pi) % TAU - math.pi) > 0.35 for b in accesos):
                    r = R * 0.76
                    if i in (0, 5):
                        poste_entreno(m, polar(r, a, 0.02))
                    elif i in (1, 4):
                        muneco(m, polar(r, a, 0.02), a + math.pi)
                    elif i in (6, 11):
                        saco(m, polar(r + 0.2, a, 0.02), a + math.pi)
                    else:
                        banco(m, polar(r, a, 0.02), a + math.pi / 2, 1.0, tela=(0.2, 0.22, 0.24))


def pieza(m, que, *args):
    """A single piece of furniture at the origin, for its view."""
    {"dominadas": lambda: barra_dominadas(m, (0, 0, 0), -math.pi / 2), "pesas": lambda: (pesa(m, (0, 0, 0), 0.3, 1.6), pesa(m, (0, 0, 0.55), 0.3, 1.6)),
     "saco": lambda: saco(m, (0, 0, 0)), "inclinado": lambda: banco_inclinado(m, (0, 0, 0), 0.5), "muneco": lambda: muneco(m, (0, 0, 0), -0.5),
     "poste": lambda: poste_entreno(m, (0, 0, 0)), "colgado": lambda: saco(m, (0, 0, 1.95), horca=False)}[que]()


# ── 12 Agua, drenaje e iluminación ───────────────────────────────────────────────────────────────────────────────────

COBRE, HIERRO, CREMA = (0.5, 0.3, 0.18), (0.2, 0.19, 0.19), (0.96, 0.9, 0.74)


def canalon(m, f, lados=None, g=0.125):
    """The gutter (0,25 x 0,18 m) under a tier's eaves: a half pipe, with its carved bracket at each corner."""
    sec = [(g * math.cos(a), g * 1.1 * math.sin(a)) for a in [math.pi + math.pi * i / 6 for i in range(7)]]
    sec += [(x * 0.82, y * 0.82) for x, y in reversed(sec)]
    for lado in (range(f.n) if lados is None else lados):
        d = polar(g * 0.9, f.a0 + TAU * (lado + 0.5) / f.n, -0.06)
        for s0, s1 in ((-0.94, -0.6), (-0.6, -0.2), (-0.2, 0.2), (0.2, 0.6), (0.6, 0.94)):
            barra(m, f.punto(lado, s0, 0) + d, f.punto(lado, s1, 0) + d, sec, METAL, COBRE, testa=False)


def bajante(m, pts, r=0.06):
    """The downpipe (0,12 m across) along pts, with its collars."""
    pts = [Vector(p) for p in pts]
    tubo(m, pts, r, METAL, 8, col=COBRE)
    for p, q in zip(pts, pts[1:]):
        n = max(1, round((q - p).length / 1.6))
        for i in range(n):
            c = p.lerp(q, (i + 0.5) / n)
            e = (q - p).normalized()
            barra(m, c - e * 0.05, c + e * 0.05, redondo(r * 1.35, 8), METAL, tuple(x * 0.75 for x in COBRE), testa=False)


def barril(m, p, R=0.6, h=1.2, tapa=True, patas=0.0, a=-math.pi / 2):
    """A barrel of staves with its iron hoops and the carved lotus; on a stand patas high."""
    p = Vector(p)
    if patas:
        for i in range(4):
            q = polar(R * 0.82, TAU * (i + 0.5) / 4)
            viga(m, p + q * 1.12, p + q + Z * (patas + 0.15), 0.13, 0.13)
        for s in (-1, 1):
            viga(m, p + Vector((-R, s * R * 0.55, patas - 0.06)), p + Vector((R, s * R * 0.55, patas - 0.06)), 0.12, 0.12)
        p += Z * patas
    n = 18
    pan = lambda z: R * (0.84 + 0.16 * math.sin(math.pi * (0.1 + 0.8 * z)))
    zs = (0, 0.2, 0.5, 0.8, 1)
    for i in range(n):
        a0, a1 = TAU * i / n + 0.012, TAU * (i + 1) / n - 0.012
        vs = [polar(pan(z) * k, b, z * h) + p for z in zs for k, b in ((1, a0), (1, a1), (0.9, a1), (0.9, a0))]
        fs, uvs, u = [], [], m.rng.random()
        for j in range(4):
            for q in range(4):
                w = (q + 1) % 4
                fs.append((j * 4 + q, j * 4 + w, j * 4 + 4 + w, j * 4 + 4 + q))
                uvs.append([(u, zs[j] * h), (u + 0.2, zs[j] * h), (u + 0.2, zs[j + 1] * h), (u, zs[j + 1] * h)])
        m.add(vs, fs + [(3, 2, 1, 0), (16, 17, 18, 19)], MADERA, m.var((1, 0.86, 0.66), 0.12), uvs + [[(0, 0), (0.2, 0), (0.2, 0.06), (0, 0.06)]] * 2)
    for z in (0.08, 0.3, 0.7, 0.92):
        torno(m, p + Z * (z * h - 0.03), [(pan(z) + 0.004, 0), (pan(z) + 0.016, 0.005), (pan(z) + 0.016, 0.055), (pan(z) + 0.004, 0.06)], 18, METAL, HIERRO)
    torno(m, p + Z * (h * (0.96 if tapa else 0.86)), [(pan(1) * 0.92, 0), (pan(1) * 0.92, 0.02)], 18, MADERA if tapa else AGUA, (0.9, 0.8, 0.66) if tapa else (1, 1, 1))
    if tapa:
        emblema3d(m, p + polar(R + 0.03, a, h * 0.5), a, 0.42)


def caida_agua(m, p, a, alto, w=0.3, fuera=0.22):
    """Falling water: a curved sheet from p out along a and down alto."""
    with m.con(giro(a + math.pi / 2, p)):
        k = 6
        pt = [(-fuera * math.sqrt(i / k), -alto * (i / k) ** 1.3) for i in range(k + 1)]
        vs = [(s * w / 2, y, z) for y, z in pt for s in (-1, 1)]
        m.add(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], AGUA, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]] * k, liso=True, fija=True)


def prefiltro(m, p, a=-math.pi / 2):
    """The filter box (0,80 x 0,60 x 0,60 m): stone blocks, the wooden spout, its water into the stone pool."""
    with m.con(giro(a + math.pi / 2, p)):
        for i, (x, y, z, sx, sy, sz) in enumerate(((-0.42, 0.1, 0.3, 0.34, 0.6, 0.6), (0.42, 0.1, 0.3, 0.34, 0.6, 0.6), (0, 0.26, 0.45, 0.6, 0.3, 0.9), (-0.45, 0.2, 0.75, 0.36, 0.4, 0.3), (0.45, 0.2, 0.75, 0.36, 0.4, 0.3), (0, -0.62, 0.1, 1.1, 0.16, 0.2), (-0.55, -0.35, 0.1, 0.18, 0.5, 0.2), (0.55, -0.35, 0.1, 0.18, 0.5, 0.2))):
            caja(m, (x, y, z), (sx, sy, sz), PIEDRA, m.var((0.8, 0.78, 0.74)), bisel=0.2)
        caja(m, (0, -0.3, 0.12), (0.95, 0.55, 0.04), AGUA)
        for s in (-1, 1):
            caja(m, (s * 0.2, -0.02, 0.96), (0.05, 0.5, 0.14))
        caja(m, (0, -0.02, 0.9), (0.42, 0.5, 0.04))
        caja(m, (0, -0.02, 0.94), (0.34, 0.48, 0.03), AGUA)
        caida_agua(m, (0, -0.27, 0.95), -math.pi / 2, 0.82, 0.32)
        for x, y in ((-0.7, -0.1), (0.72, 0.0), (-0.5, 0.45), (0.5, 0.5)):
            mata(m, (x, y, 0.05), (0.3, 0.3, 0.45), 9, 0.36)


def fuente(m, p, a=-math.pi / 2):
    """The drinking fountain (0,80 x 0,60 x 1,10 m): the stone pillar with its copper finial, the spout and the bowl."""
    with m.con(giro(a + math.pi / 2, p)):
        caja(m, (0, 0.16, 0.45), (0.5, 0.3, 0.9), PIEDRA, (0.72, 0.72, 0.7), bisel=0.14)
        caja(m, (0, 0.16, 0.93), (0.58, 0.38, 0.1), PIEDRA, (0.85, 0.83, 0.78), bisel=0.3)
        torno(m, (0, 0.16, 0.97), [(0.14, 0), (0.1, 0.03), (0.06, 0.06), (0.09, 0.1), (0.07, 0.14), (0.015, 0.2)], 10, METAL, COBRE)
        torno(m, (0, -0.1, 0), [(0.28, 0), (0.34, 0.14), (0.4, 0.36), (0.4, 0.46), (0.33, 0.46), (0.31, 0.4)], 14, PIEDRA, (0.8, 0.78, 0.74))
        torno(m, (0, -0.1, 0.4), [(0.32, 0), (0.32, 0.015)], 14, AGUA)
        caja(m, (0, -0.04, 0.78), (0.18, 0.16, 0.06))
        caida_agua(m, (0, -0.1, 0.79), -math.pi / 2, 0.38, 0.12, 0.1)
        placa(m, (0, 0, 0.6), -math.pi / 2, 0.26, 0.24, 0.02)


def drenaje(m, p, a=0.0):
    """The gravel bed where a downpipe lets its water into the ground."""
    p = Vector(p)
    for i in range(22):
        r, b = 0.62 * math.sqrt(m.rng.random()), m.rng.random() * TAU
        roca(m, p + polar(r, b, 0.0), tuple(m.rng.uniform(0.16, 0.3) for _ in range(3)), 900 + i, b, musgo=0.1, cortes=4)
    torno(m, p + Z * 0.12, [(0.3, 0), (0.3, 0.02)], 10, AGUA)


def farol_pared(m, p, a, e=1.0):
    """L02: the lantern on its curled iron arm, off a wall or a post."""
    with m.con(giro(a, p) @ Matrix.Scale(e, 4)):
        caja(m, (0.02, 0, 0.1), (0.04, 0.1, 0.22), METAL, HIERRO)
        tubo(m, [(0.03, 0, 0.12), (0.12, 0, 0.22), (0.24, 0, 0.2), (0.27, 0, 0.1)], 0.014, METAL, 5, col=HIERRO)
        farolillo(m, (0.27, 0, -0.36), 0.75)


def baliza(m, p, e=1.0):
    """L03: the path's beacon (0,20 x 0,90 m): a short post with the lantern on it."""
    p = Vector(p)
    caja(m, p + Z * 0.2, (0.16 * e, 0.16 * e, 0.4), bisel=0.14)
    caja(m, p + Z * 0.42, (0.22 * e, 0.22 * e, 0.06), bisel=0.2)
    caja(m, p + Z * 0.03, (0.22 * e, 0.22 * e, 0.08), bisel=0.2)
    farolillo(m, p + Z * 0.44, 0.78 * e)


# ── 13 Vestuarios, aseos y recuperación ──────────────────────────────────────────────────────────────────────────────


def taquillas(m, p, a, n=4, abierta=-1):
    """Lockers 0,40 x 0,50 x 2,10 m in a row facing a; the one numbered abierta stands open with its towels."""
    with m.con(giro(a + math.pi / 2, p)):
        W = 0.4 * n
        caja(m, (0, 0, 0.05), (W + 0.04, 0.5, 0.1), col=OSC)
        caja(m, (0, 0, 2.07), (W + 0.1, 0.56, 0.07))
        caja(m, (0, 0.23, 1.05), (W, 0.03, 1.95), col=OSC)
        for i in range(n + 1):
            caja(m, (-W / 2 + 0.4 * i, 0, 1.06), (0.04, 0.48, 1.94))
        for i in range(n):
            x = -W / 2 + 0.4 * i + 0.2
            with m.con(Matrix.Translation((x - 0.17, -0.235, 0)) @ Matrix.Rotation(-1.9 if i == abierta else 0, 4, "Z")):
                for k in range(2):
                    caja(m, (0.09 + 0.17 * k, 0, 1.06), (0.165, 0.03, 1.88), col=m.var((1, 0.9, 0.78)))
                for z in (0.3, 1.8):
                    caja(m, (0.17, -0.018, z), (0.33, 0.014, 0.09))
                caja(m, (0.27, -0.025, 1.12), (0.035, 0.02, 0.2), METAL, HIERRO)
                for z in (1.5, 1.56, 1.62):
                    caja(m, (0.17, -0.017, z), (0.18, 0.008, 0.02), COLOR, (0.12, 0.08, 0.05))
            if i == abierta:
                for z in (0.55, 1.3):
                    caja(m, (x, 0, z), (0.36, 0.44, 0.03))
                for k in range(3):
                    toalla(m, (x, 0, 0.6 + 0.07 * k))
                torno(m, (x - 0.08, -0.05, 1.315), [(0.035, 0), (0.035, 0.13), (0.012, 0.16), (0.012, 0.2)], 8, COLOR, (0.2, 0.26, 0.3))


def toalla(m, p, a=0.0, col=(0.95, 0.92, 0.84)):
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0), (0.3, 0.36, 0.06), TELA, col, bisel=0.45)


def banco_vestuario(m, p, a, w=1.5):
    banco(m, p, a, w, 0.42, 0.45)
    for k in range(2):
        toalla(m, Vector(p) + polar(0.35, a, 0.48 + 0.065 * k), a)


def ducha(m, p, a, plazas=2):
    """A shower of plazas places: slabs of stone between, the back wall, pipes, broad heads, tiled floor with its drain."""
    with m.con(giro(a + math.pi / 2, p)):
        W = 1.05 * plazas
        for i in range(round(W / 0.6) + 1):
            for j in range(4):
                caja(m, (-W / 2 + 0.3 + 0.6 * i - 0.05, 0.62, 0.3 + 0.6 * j), (0.59, 0.1, 0.59), PIEDRA, m.var((0.82, 0.76, 0.68), 0.1), bisel=0.08)
        for i in range(plazas + 1):
            for z in (0.5, 1.5):
                caja(m, (-W / 2 + 1.05 * i, 0.1, z), (0.1, 0.95, 0.99), PIEDRA, m.var((0.7, 0.67, 0.62), 0.08), bisel=0.06)
        caja(m, (0, 0.05, 0.02), (W, 1.2, 0.05), PIEDRA, (0.6, 0.6, 0.6), bisel=0.1)
        for i in range(plazas):
            x = -W / 2 + 1.05 * (i + 0.5)
            tubo(m, [(x, 0.54, 0.95), (x, 0.54, 2.15), (x, 0.4, 2.25), (x, 0.12, 2.2)], 0.018, METAL, 6, col=HIERRO)
            torno(m, (x, 0.12, 2.12), [(0.14, 0), (0.15, 0.02), (0.05, 0.06), (0.02, 0.1)], 12, METAL, HIERRO)
            torno(m, (x, 0.54, 1.1), [(0.05, -0.02), (0.05, 0.03)], 8, METAL, COBRE, eje=(0, -1, 0))
            caja(m, (x, 0.05, 0.05), (0.26, 0.26, 0.012), METAL, HIERRO)


def lavabos(m, p, a, n=2):
    """The washstand: the cabinet, its stone top, n basins with taps, the round mirrors over them."""
    with m.con(giro(a + math.pi / 2, p)):
        W = 0.85 * n
        caja(m, (0, 0, 0.42), (W, 0.5, 0.76), bisel=0.04)
        caja(m, (0, -0.02, 0.83), (W + 0.1, 0.58, 0.07), PIEDRA, (0.95, 0.9, 0.82))
        for s in (-1, 1):
            viga(m, (s * (W / 2 - 0.04), 0.24, 0.8), (s * (W / 2 - 0.04), 0.24, 2.2), 0.1, 0.08)
        viga(m, (-W / 2, 0.24, 2.15), (W / 2, 0.24, 2.15), 0.1, 0.1)
        viga(m, (-W / 2, 0.24, 1.15), (W / 2, 0.24, 1.15), 0.06, 0.08)
        for i in range(n):
            x = -W / 2 + 0.85 * (i + 0.5)
            placa(m, (x, -0.26, 0.42), -math.pi / 2, 0.42, 0.5, 0.03)
            torno(m, (x, -0.02, 0.86), [(0.14, 0), (0.21, 0.06), (0.23, 0.13), (0.2, 0.13), (0.18, 0.1)], 12, PIEDRA, (1, 0.98, 0.94))
            torno(m, (x, -0.02, 0.94), [(0.185, 0), (0.185, 0.01)], 12, AGUA)
            tubo(m, [(x, 0.2, 0.86), (x, 0.2, 1.08), (x, 0.08, 1.1), (x, 0.04, 1.04)], 0.014, METAL, 6, col=COBRE)
            torno(m, (x, 0.22, 1.66), [(0.3, 0), (0.3, 0.05), (0.25, 0.055)], 16, eje=(0, -1, 0))
            torno(m, (x, 0.165, 1.66), [(0.25, 0), (0.25, 0.004)], 16, METAL, (0.75, 0.83, 0.85), eje=(0, -1, 0))


def cabinas(m, p, a, n=2):
    """The lavatories' cubicles: boarded doors with their lotus between posts."""
    with m.con(giro(a + math.pi / 2, p)):
        W = 0.95 * n
        for i in range(n + 1):
            viga(m, (-W / 2 + 0.95 * i, 0, 0), (-W / 2 + 0.95 * i, 0, 2.25), 0.12, 0.12)
            caja(m, (-W / 2 + 0.95 * i, 0.6, 1.1), (0.05, 1.1, 1.9))
        viga(m, (-W / 2 - 0.1, 0, 2.2), (W / 2 + 0.1, 0, 2.2), 0.14, 0.14)
        caja(m, (0, 1.16, 1.1), (W, 0.05, 1.9))
        for i in range(n):
            x = -W / 2 + 0.95 * (i + 0.5)
            for k in range(4):
                caja(m, (x - 0.3 + 0.2 * k, 0, 1.1), (0.195, 0.05, 1.8), col=m.var((0.95, 0.82, 0.68)))
            calado(m, (x, -0.04, 1.5), 0.16, 0.012)
            torno(m, (x + 0.3, -0.03, 1.05), [(0.03, 0), (0.035, 0.03), (0.02, 0.05)], 8, METAL, HIERRO, eje=(0, -1, 0))
            torno(m, (x, 0.75, 0), [(0.14, 0), (0.12, 0.15), (0.2, 0.36), (0.21, 0.42), (0.15, 0.43)], 12, PIEDRA, (1, 0.98, 0.94))


def tumbona(m, p, a, col=(0.93, 0.86, 0.72), plana=False):
    """The lounger (2,00 x 0,70 m), its head raised; plana: the massage couch with its pillow."""
    with m.con(giro(a, p)):
        h = 0.62 if plana else 0.36
        for s in (-1, 1):
            viga(m, (-1.0, s * 0.31, h), (1.0, s * 0.31, h), 0.07, 0.1)
            for x in (-0.85, 0.85):
                viga(m, (x, s * 0.31, 0), (x, s * 0.31, h), 0.08, 0.08)
        for k in range(7):
            caja(m, (-0.9 + 0.3 * k, 0, h + 0.03), (0.2, 0.62, 0.03))
        if plana:
            caja(m, (0, 0, h + 0.1), (1.96, 0.66, 0.11), TELA, col, bisel=0.3)
            caja(m, (0.78, 0, h + 0.2), (0.34, 0.5, 0.11), TELA, tuple(min(1, x * 1.3) for x in col), bisel=0.45)
        else:
            caja(m, (-0.35, 0, h + 0.1), (1.25, 0.62, 0.11), TELA, col, bisel=0.3)
            viga(m, (0.28, 0, h + 0.1), (0.98, 0, h + 0.55), 0.62, 0.11, mat=TELA, col=col, up=(0, 0, 1))
            for s in (-1, 1):
                viga(m, (0.75, s * 0.31, h), (0.9, s * 0.31, h + 0.42), 0.06, 0.06)


def bano(m, p, piedra=False):
    """The contrast bath (2,20 m across, 0,90 m high): a great tub of staves, or of stone blocks."""
    p = Vector(p)
    if not piedra:
        barril(m, p, 1.1, 0.9, tapa=False)
        for k in range(2):
            caja(m, p + Vector((1.35 + 0.28 * k, 0, 0.3 - 0.18 * k)), (0.3, 0.7, 0.07))
            for s in (-1, 1):
                caja(m, p + Vector((1.35 + 0.28 * k, s * 0.28, (0.28 - 0.18 * k) / 2)), (0.22, 0.07, 0.28 - 0.18 * k))
        return
    n = 14
    for j in range(2):
        for i in range(n):
            a = TAU * (i + 0.5 * j) / n
            caja(m, (0, 0, 0), (0.22, TAU * 1.0 / n - 0.015, 0.39), PIEDRA, m.var((0.68, 0.66, 0.64)), M=giro(a, p + polar(0.97, a, 0.2 + 0.4 * j)), bisel=0.1)
    for i in range(n):
        a = TAU * i / n
        caja(m, (0, 0, 0), (0.32, TAU * 1.02 / n - 0.01, 0.1), PIEDRA, m.var((0.9, 0.85, 0.76)), M=giro(a, p + polar(0.96, a, 0.85)), bisel=0.2)
    torno(m, p + Z * 0.76, [(0.88, 0), (0.88, 0.01)], 18, AGUA)
    toalla(m, p + Vector((-0.6, -0.76, 0.93)), 0.7)


def espaldera(m, p, a):
    """The wall bars (2,40 m high, 2,20 m wide): three uprights and the rungs."""
    with m.con(giro(a + math.pi / 2, p)):
        for x in (-1.06, 0, 1.06):
            viga(m, (x, 0, 0), (x, 0, 2.4), 0.1, 0.16, up=(0, 1, 0))
        for k in range(12):
            tronco(m, (-1.06, -0.05, 0.22 + 0.185 * k), (1.06, -0.05, 0.22 + 0.185 * k), 0.022, n=7, tramos=1)
        viga(m, (-1.14, 0, 2.4), (1.14, 0, 2.4), 0.2, 0.08)


def herbolario(m, p, a, w=1.4):
    """Bundles of herbs drying upside down from their rail."""
    with m.con(giro(a + math.pi / 2, p)):
        tronco(m, (-w / 2, 0, 0), (w / 2, 0, 0), 0.03, n=7, tramos=1)
        for i in range(round(w / 0.28)):
            x = -w / 2 + 0.14 + 0.28 * i
            tubo(m, [(x, 0, 0), (x, 0, -0.2)], 0.01, CUERDA, 4)
            for k in range(6):
                ramo(m, (x + m.rng.uniform(-0.05, 0.05), m.rng.uniform(-0.05, 0.05), -0.22 - 0.07 * k), polar(1, TAU * m.rng.random(), 0.1), 0.2 + 0.02 * k)


# ── 14 Decoración, señalización y emblemas ───────────────────────────────────────────────────────────────────────────

_C = lambda cx, cy, r, n=12, a0=0.0, a1=TAU: [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
ICONOS = {
    "yoga": [[(q.x * 0.5, q.y * 0.5) for q in p[::2]] + [(p[0].x * 0.5, p[0].y * 0.5)] for p in LOTO[:-1]],
    "gimnasio": [[(-0.3, 0), (0.3, 0)], [(-0.3, -0.25), (-0.3, 0.25)], [(0.3, -0.25), (0.3, 0.25)], [(-0.42, -0.16), (-0.42, 0.16)], [(0.42, -0.16), (0.42, 0.16)]],
    "marciales": [_C(0.02, 0.36, 0.08), [(0, 0.26), (-0.04, -0.02), (0.2, -0.16), (0.16, -0.44)], [(-0.04, -0.02), (-0.24, -0.16), (-0.42, -0.42)], [(0, 0.2), (0.24, 0.12), (0.42, 0.2)], [(0, 0.2), (-0.2, 0.06), (-0.3, 0.24)]],
    "vestuarios": [[(0, 0.12), (0.42, -0.2), (-0.42, -0.2), (0, 0.12), (0, 0.2), (0.07, 0.26), (0.02, 0.35), (-0.07, 0.3)]],
    "aseos": [_C(-0.2, 0.32, 0.08), [(-0.2, 0.2), (-0.34, -0.14), (-0.06, -0.14), (-0.2, 0.2)], [(-0.25, -0.14), (-0.25, -0.42)], [(-0.15, -0.14), (-0.15, -0.42)], _C(0.2, 0.32, 0.08), [(0.1, 0.2), (0.3, 0.2), (0.28, -0.1), (0.12, -0.1), (0.1, 0.2)], [(0.15, -0.1), (0.15, -0.42)], [(0.25, -0.1), (0.25, -0.42)]],
    "duchas": [[(-0.36, -0.4), (-0.36, 0.2), (-0.24, 0.34), (0.06, 0.34), (0.12, 0.2)], [(-0.1, 0.2), (0.34, 0.2)], *[[(x, 0.1), (x - 0.03, -0.3)] for x in (-0.04, 0.12, 0.28)]],
    "recuperacion": [[(x, -0.34), (x + 0.1, -0.12), (x - 0.04, 0.1), (x + 0.06, 0.34)] for x in (-0.28, -0.02, 0.24)],
    "hidratacion": [[(0, 0.42), (0.2, 0.06), (0.26, -0.14), (0.16, -0.34), (0, -0.4), (-0.16, -0.34), (-0.26, -0.14), (-0.2, 0.06), (0, 0.42)]],
    "disciplina": [[(0.24 * math.cos(b) + 0.22 * (1 - t / 13) * math.cos(b + 2.4 + t * 0.8), 0.24 * math.sin(b) + 0.22 * (1 - t / 13) * math.sin(b + 2.4 + t * 0.8)) for t in range(12)] for b in (math.pi / 2, math.pi / 2 + TAU / 3, math.pi / 2 + 2 * TAU / 3)],
}


def icono(m, cual, r, col=CREMA, g=0.035, y=0.0):
    """A pictogram of width 2r·0,5 in the plane y, drawn with strokes g thick (of r)."""
    for p in ICONOS[cual]:
        cerrado = math.dist(p[0], p[-1]) < 1e-6
        tubo(m, [(x * 2 * r, y, z * 2 * r) for x, z in (p[:-1] if cerrado else p)], g * 2 * r, COLOR, 4, cerrado=cerrado, col=col)


_letras = {}


def letras(m, texto, alto, col=(0.09, 0.04, 0.02), y=0.0, x=0.0):
    """Writing in the plane y, centred on x, its letters alto tall."""
    if texto not in _letras:
        c = bpy.data.curves.new("letras", "FONT")
        c.body, c.size, c.resolution_u, c.align_x, c.align_y = texto, 1.0, 1, "CENTER", "CENTER"
        ob = bpy.data.objects.new("letras", c)
        bpy.context.scene.collection.objects.link(ob)
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        _letras[texto] = [tuple(v.co) for v in me.vertices], [tuple(p.vertices) for p in me.polygons]
        bpy.data.objects.remove(ob)
    vs, fs = _letras[texto]
    m.add([(x + vx * alto * 1.35, y, vy * alto * 1.35) for vx, vy, _ in vs], fs, COLOR, col, fija=True)


def emblema3d(m, p, a, d=0.8, mat=COLOR, col=(0.2, 0.42, 0.1)):
    """The civilization's emblem (0,80 m): green petals inset in their carved golden outlines, facing a."""
    r = d * 0.58
    with m.con(giro(a + math.pi / 2, p)):
        for i, q in enumerate(LOTO[:-1]):
            c = sum(q, Vector((0, 0))) / len(q)
            vs = [(v.x * r, -0.01 * i, v.y * r) for v in q[::2]] + [(c.x * r, -0.01 * i - 0.02, c.y * r)]
            n = len(vs) - 1
            m.add(vs, [(j, (j + 1) % n, n) for j in range(n)], mat, m.var(col, 0.2) if mat == COLOR else col, fija=True)
            tubo(m, [(v.x * r, -0.01 * i, v.y * r) for v in q[::2]], d * 0.028, COLOR, 5, cerrado=True, col=(0.78, 0.52, 0.24))


def estandarte_signo(m, p, a, cual, w=0.8, h=2.2):
    """B02-B04: the plain banners, green, brown or purple, each with its sign sewn on."""
    col, signo = {"B02": ((0.16, 0.34, 0.14), "marciales"), "B03": ((0.52, 0.36, 0.24), "disciplina"), "B04": ((0.3, 0.16, 0.34), "yoga")}[cual]
    estandarte(m, p, a, w, h, TELA, col)
    with m.con(giro(a + math.pi / 2, Vector(p) + polar(0.09, a, -h * 0.5))):
        icono(m, signo, w * 0.36, (0.95, 0.84, 0.5) if cual == "B04" else CREMA, 0.05)


def placa_puerta(m, p, a, cual, texto, e=1.0):
    """A room's door plate (0,40 m): the arched board in its frame, its sign and its name."""
    with m.con(giro(a + math.pi / 2, p) @ Matrix.Scale(e, 4)):
        arc = [(0.2 * math.cos(t), 0.06 + 0.16 * math.sin(t)) for t in [math.pi * i / 8 for i in range(9)]]
        forma = [(0.2, -0.2), *arc, (-0.2, -0.2)]
        barra(m, (0, 0.02, 0), (0, -0.015, 0), [(-x, y) for x, y in forma], col=(0.7, 0.55, 0.42), testa=False)
        tubo(m, [(x, -0.015, z) for x, z in forma], 0.018, MADERA, 5, cerrado=True)
        torno(m, (0, -0.02, 0.22), [(0.03, 0), (0.03, 0.02), (0.015, 0.03)], 8, COLOR, (0.3, 0.6, 0.15), eje=(0, -1, 0))
        with m.con(Matrix.Translation((0, 0, 0.03))):
            icono(m, cual, 0.14, y=-0.022, g=0.045)
        with m.con(Matrix.Translation((0, 0, -0.15))):
            letras(m, texto, 0.045, CREMA, -0.022)


def senal(m, p, a=0.0, rumbos=None):
    """The signpost: one board (0,80 x 0,25 m) for each place, pointed, with its sign and name; rumbos turns each board."""
    tablas = [("yoga", "Yoga"), ("gimnasio", "Gimnasio"), ("marciales", "Artes Marciales"), ("vestuarios", "Vestuarios"), ("recuperacion", "Recuperación")]
    p = Vector(p)
    with m.con(giro(a, p)):
        viga(m, (0, 0, 0), (0, 0, 2.1), 0.18, 0.18)
        for z in (0.3, 2.0):
            atado(m, (0, 0, z), (0, 0, 1), 0.12, 3, 0.022, 8, 0.01, 4)
        emblema3d(m, (0, -0.02, 2.32), -math.pi / 2, 0.42)
        for i, (cual, texto) in enumerate(tablas):
            s = (rumbos or (1,) * 5)[i]
            with m.con(Matrix.Translation((0, -0.12, 1.78 - 0.31 * i))):
                f = [(-0.14, -0.125), (0.66, -0.125), (0.82, 0), (0.66, 0.125), (-0.14, 0.125)]
                f = f if s > 0 else [(-x, z) for x, z in reversed(f)]
                barra(m, (0, 0.025, 0), (0, -0.025, 0), f, col=m.var((1, 0.88, 0.7)), testa=False)
                with m.con(Matrix.Translation((s * -0.02, 0, 0))):
                    icono(m, cual, 0.09, (0.24, 0.42, 0.12), 0.045, -0.03)
                letras(m, texto, 0.085 if len(texto) < 13 else 0.068, y=-0.031, x=s * 0.36)


def celosia_adorno(m, tipo, w=1.2, h=2.4):
    """P01-P04: the four lattices (1,20 x 2,40 m): rhombus, vegetal, organic and geometric."""
    if tipo == "P01":
        celosia(m, w, h, 0.26, False)
        return
    for s in (-1, 1):
        viga(m, (s * (w / 2 - 0.05), 0, 0), (s * (w / 2 - 0.05), 0, h), 0.1, 0.12, up=(0, 1, 0))
        viga(m, (-w / 2, 0, h / 2 + s * (h / 2 - 0.05)), (w / 2, 0, h / 2 + s * (h / 2 - 0.05)), 0.12, 0.1)
    x1, z0, z1 = w / 2 - 0.1, 0.1, h - 0.1
    if tipo == "P02":
        caja(m, (0, 0.03, h / 2), (w - 0.16, 0.015, h - 0.16), COLOR, (0.2, 0.38, 0.1))
        for k in range(3):
            with m.con(Matrix.Translation((0, 0, 0.55 + 0.68 * k)) @ Matrix.Diagonal((0.8, 1, 1.05, 1))):
                calado(m, (0, 0, 0), 0.52, 0.024, lleno=False)
    elif tipo == "P03":
        for i, (x, s) in enumerate(((-0.3, 1), (0.1, 1), (0.42, -1), (-0.1, -1), (0.3, 1))):
            z = 0.1 + 0.42 * i
            for j, (k, g) in enumerate(((1.0, 0.04), (0.65, 0.03), (0.38, 0.024))):
                pts = [(x + s * 0.5 * k * t ** 1.6 * (1 if j % 2 == 0 else -0.8), 0, z + (1.1 - 0.2 * j) * t) for t in (0, 0.25, 0.5, 0.75, 1)]
                pts = [(max(-x1, min(x1, a)), b, max(z0, min(z1, c))) for a, b, c in pts]
                tubo(m, pts, g, MADERA, 5)
    else:
        r = x1 / 2
        n = round((z1 - z0) / r)
        rz = (z1 - z0) / n
        for j in range(n + 1):
            for i in range(-2, 3):
                cx, cz = i * r, z0 + j * rz
                for q in range(4):
                    pts = [(cx + r * math.cos(t), 0, cz + rz * math.sin(t)) for t in [math.pi / 2 * (q + k / 4) for k in range(5)]]
                    if all(abs(a) <= x1 + 0.01 and z0 - 0.01 <= c <= z1 + 0.01 for a, _, c in pts):
                        tubo(m, pts, 0.018, MADERA, 4)


def roseton(m, p, a, r=0.3):
    with m.con(giro(a + math.pi / 2, p)):
        torno(m, (0, 0.02, 0), [(r, 0), (r, 0.07), (r * 0.82, 0.07), (r * 0.82, 0.03)], 20, eje=(0, -1, 0))
        emblema3d(m, (0, -0.03, -r * 0.04), -math.pi / 2, r * 1.42)
        for i in range(8):
            t = TAU * i / 8
            clavo(m, (r * 0.91 * math.cos(t), -0.05, r * 0.91 * math.sin(t)), (0, -1, 0), 0.016)


def panel_baranda(m, p, a, w=1.2, h=0.9):
    """D03: the railing's panel with the lotus in green."""
    with m.con(giro(a + math.pi / 2, p)):
        for s in (-1, 1):
            viga(m, (s * w / 2, 0, 0), (s * w / 2, 0, h + 0.1), 0.1, 0.1)
        for z, g in ((h, 0.1), (h * 0.86, 0.05), (0.14, 0.05), (0.04, 0.09)):
            viga(m, (-w / 2, 0, z), (w / 2, 0, z), g, g * 0.8)
        emblema3d(m, (0, -0.01, h * 0.48), -math.pi / 2, 0.62)


def maceta_colgante(m, p, e=1.0):
    """The hanging pot (0,60 x 0,45 m): the turned wooden bowl on three ropes, its ivy falling; p is its hook."""
    p = Vector(p)
    with m.con(Matrix.Translation(p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, -0.95), [(0.03, 0), (0.06, 0.05), (0.2, 0.12), (0.28, 0.26), (0.3, 0.32), (0.25, 0.32)], 12)
        for i in range(3):
            tubo(m, [polar(0.28, TAU * i / 3, -0.64), (0, 0, -0.06)], 0.012, CUERDA, 4)
        torno(m, (0, 0, -0.08), [(0.03, 0), (0.04, 0.03), (0.02, 0.08)], 6, METAL, HIERRO)
        mata(m, (0, 0, -0.66), (0.32, 0.32, 0.2), 12, 0.3)
        for i in range(7):
            colgante(m, polar(0.3, TAU * i / 7, -0.62), m.rng.uniform(0.3, 0.7), 0.24, polar(1, TAU * i / 7))


def campanillas(m, p, e=1.0):
    """The wind chimes (0,25 x 0,60 m): bamboo tubes of differing length round their disc."""
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        tubo(m, [(0, 0, 0), (0, 0, -0.12)], 0.008, CUERDA, 4)
        torno(m, (0, 0, -0.16), [(0.11, 0), (0.12, 0.015), (0.1, 0.03), (0.02, 0.06)], 10)
        for i in range(7):
            q = polar(0.09, TAU * i / 7)
            l = 0.2 + 0.035 * i
            tubo(m, [q + Vector((0, 0, -0.16)), q + Vector((0, 0, -0.23))], 0.005, CUERDA, 4)
            barra(m, q + Vector((0, 0, -0.23 - l)), q + Vector((0, 0, -0.23)), redondo(0.018, 7), MADERA, (1, 0.9, 0.55))
        torno(m, (0, 0, -0.5), [(0.035, 0), (0.035, 0.015)], 8)


def brasero(m, p, e=1.0):
    """The brazier (0,80 x 0,50 m) on its carved foot, its embers and flames."""
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(0.3, 0), (0.28, 0.06), (0.2, 0.1), (0.17, 0.28), (0.2, 0.34)], 8, MADERA, (0.8, 0.66, 0.52))
        torno(m, (0, 0, 0.32), [(0.12, 0), (0.3, 0.08), (0.39, 0.22), (0.41, 0.28), (0.36, 0.28), (0.32, 0.2)], 14, METAL, HIERRO)
        for i in range(4):
            tubo(m, [polar(0.36, TAU * i / 4, 0.5), polar(0.46, TAU * i / 4, 0.54), polar(0.4, TAU * i / 4, 0.64)], 0.018, METAL, 5, col=HIERRO)
        for i in range(9):
            a, r = TAU * i / 9, 0.18 * (i % 3) / 2
            h = m.rng.uniform(0.2, 0.42) * (1.2 - r * 2.5)
            torno(m, polar(r, a, 0.52), [(0.07, 0), (0.085, h * 0.25), (0.045, h * 0.65), (0.004, h)], 6, LUZ)


def hito(m, p, e=1.0, semilla=40):
    """The cairn (0,60 x 0,80 m): five balanced stones."""
    z = 0.0
    for i, (r, h) in enumerate(((0.34, 0.24), (0.27, 0.19), (0.21, 0.16), (0.16, 0.13), (0.1, 0.1))):
        bola(m, Vector(p) + Vector((0.03 * math.sin(i * 2 + semilla), 0.03 * math.cos(i * 3), (z + h * 0.45) * e)), (r * e, h * 0.55 * e), 10, 6, mat=PIEDRA, col=m.var((0.9, 0.86, 0.78)))
        z += h * 0.92


def gimnasta(m, p, a, e=1.0):
    """The statue of the gymnast (0,80 x 0,80 x 1,60 m): bent knees wide, arms held out, on its base."""
    k = dict(mat=MADERA, col=(1.0, 0.82, 0.6))
    with m.con(giro(a + math.pi / 2, p) @ Matrix.Scale(e, 4)):
        caja(m, (0, 0, 0.06), (0.8, 0.8, 0.12), PIEDRA, (0.85, 0.82, 0.76), bisel=0.2)
        caja(m, (0, 0, 0.16), (0.68, 0.6, 0.1))
        for s in (-1, 1):
            torno(m, (s * 0.26, -0.02, 0.21), [(0.045, 0), (0.04, 0.06), (0.062, 0.2), (0.05, 0.36)], 8, eje=(s * 0.12, -0.12, 1), **k)
            torno(m, (s * 0.1, 0.02, 0.72), [(0.1, 0), (0.095, 0.1), (0.065, 0.28)], 8, eje=(s * 1.1, -0.35, -0.95), **k)
            bola(m, (s * 0.3, -0.07, 0.52), 0.062, 8, 5, **k)
            caja(m, (s * 0.26, -0.08, 0.235), (0.1, 0.22, 0.06), col=k["col"], bisel=0.3)
            bola(m, (s * 0.2, 0.01, 1.17), 0.075, 8, 5, **k)
            torno(m, (s * 0.2, 0.01, 1.17), [(0.055, 0), (0.06, 0.1), (0.042, 0.26)], 8, eje=(s, -0.1, 0.06), **k)
            torno(m, (s * 0.45, -0.015, 1.185), [(0.044, 0), (0.046, 0.08), (0.03, 0.26)], 8, eje=(s, -0.12, 0.02), **k)
            bola(m, (s * 0.74, -0.05, 1.19), (0.032, 0.06), 6, 4, eje=(s, 0, 0), **k)
        torno(m, (0, 0.02, 0.66), [(0.13, 0), (0.15, 0.06), (0.125, 0.18), (0.17, 0.38), (0.185, 0.48), (0.12, 0.56), (0.05, 0.585), (0.048, 0.64)], 12, **k)
        torno(m, (0, 0.02, 0.62), [(0.17, 0), (0.165, 0.1), (0.14, 0.14)], 10, col=(0.8, 0.6, 0.4))
        bola(m, (0, -0.005, 1.39), (0.082, 0.11), 12, 8, **k)


PIEZAS = {
    "deposito": lambda m: barril(m, (0, 0, 0), patas=0.55),
    "prefiltro": lambda m: prefiltro(m, (0, 0, 0)),
    "fuente": lambda m: fuente(m, (0, 0, 0)),
    "l01": lambda m: farolillo(m, (0, 0, 0)),
    "l02": lambda m: farol_pared(m, (0, 0, 0.4), -0.6),
    "l03": lambda m: baliza(m, (0, 0, 0)),
    "taquillas": lambda m: taquillas(m, (0, 0, 0), -math.pi / 2, 4, 3),
    "duchas": lambda m: ducha(m, (0, 0, 0), -math.pi / 2, 3),
    "aseos": lambda m: (lavabos(m, (-1.0, 0, 0), -math.pi / 2, 2), cabinas(m, (1.0, 0.1, 0), -math.pi / 2, 2)),
    "tumbonas": lambda m: (tumbona(m, (-0.9, 0, 0), 2.6), tumbona(m, (0.9, 0.5, 0), 2.6), bano(m, (1.6, -1.6, 0), True)),
    "camilla": lambda m: tumbona(m, (0, 0, 0), 0.3, (0.42, 0.66, 0.76), True),
    "bano": lambda m: bano(m, (0, 0, 0)),
    "espaldera": lambda m: espaldera(m, (0, 0, 0), -math.pi / 2),
    "herbolario": lambda m: herbolario(m, (0, 0, 1.2), -math.pi / 2),
    "placas13": lambda m: [placa_puerta(m, (-1.2 + 0.48 * i, 0, 0.2), -math.pi / 2, c, t) for i, (c, t) in enumerate((("vestuarios", "Vestuario A"), ("vestuarios", "Vestuario B"), ("duchas", "Duchas"), ("aseos", "Aseos"), ("recuperacion", "Recuperación"), ("hidratacion", "Hidratación")))],
    "emblema": lambda m: emblema3d(m, (0, 0, 0.42), -math.pi / 2),
    "estandartes": lambda m: (estandarte(m, (-1.75, 0, 2.2), -math.pi / 2), *[estandarte_signo(m, (-0.58 + 1.17 * i, 0, 2.2), -math.pi / 2, c) for i, c in enumerate(("B02", "B03", "B04"))]),
    "panel": lambda m: panel_baranda(m, (0, 0, 0), -math.pi / 2),
    "roseton": lambda m: roseton(m, (0, 0, 0.3), -math.pi / 2),
    "maceta": lambda m: maceta_colgante(m, (0, 0, 1.2)),
    "senal": lambda m: senal(m, (0, 0, 0)),
    "placas14": lambda m: [placa_puerta(m, (-0.96 + 0.48 * i, 0, 0.2), -math.pi / 2, c, t) for i, (c, t) in enumerate((("yoga", "Yoga"), ("gimnasio", "Gimnasio"), ("marciales", "Artes Marciales"), ("aseos", "Aseos"), ("hidratacion", "Recuperación")))],
    "celosias": lambda m: [vano_en(m, (-2.1 + 1.4 * i, 0, 0), celosia_adorno, f"P0{i + 1}") for i in range(4)],
    "campanillas": lambda m: campanillas(m, (0, 0, 0.7)),
    "brasero": lambda m: brasero(m, (0, 0, 0)),
    "hito": lambda m: hito(m, (0, 0, 0)),
    "gimnasta": lambda m: gimnasta(m, (0, 0, 0), -math.pi / 2),
}


def vano_en(m, p, hacer, *args):
    with m.con(Matrix.Translation(Vector(p))):
        hacer(m, *args)


def suelta(m, que):
    """One of PIEZAS alone, for its view."""
    PIEZAS[que](m)


# ── 15 Ensamblaje: the whole centre, 38 x 32 m, the deck at 4,80 m and 13,30 m to the tip ────────────────────────────

Z_PISO, R_CENTRAL, R_LATERAL = 4.8, 7.0, 5.0
LATERALES = {"yoga": (0.0, 15.0), "gimnasio": (-14.0, -4.9), "marciales": (14.0, -4.9)}
A_GIM = math.atan2(-4.9, -14.0)
A_MAR = math.atan2(-4.9, 14.0)


def cimientos(m):
    """01-03: the eight great posts on their stones with their braces, the inner four, the beams' ring."""
    H = Z_PISO
    for i in range(8):
        a = TAU * (i + 0.5) / 8
        p = polar(6.1, a)
        for k in range(5):
            b = TAU * k / 5 + a
            roca(m, p + polar(0.48, b, 0.0), (0.78, 0.7, m.rng.uniform(0.7, 1.15)), 500 + i * 7 + k, b)
        barra(m, p + Z * 0.2, p + Z * (H - 0.4), redondo(0.34, 12), tosco=0.12, tramos=4)
        for z in (1.25, H - 1.5):
            atado(m, p + Z * z, (0, 0, 1), 0.37, 3, 0.035, 12, 0.02, 4)
        for d in (a + math.pi / 2, a - math.pi / 2, a + math.pi):
            q = p + polar(1.35, d)
            viga(m, p + Z * (H - 1.75), q + Z * (H - 0.45), 0.2, 0.24)
        if i % 2:
            enredadera(m, p + Z * 0.8, p + Z * (H - 0.5), 0.36, 1.6, 0.4, 0.22)
        mata(m, p + polar(0.7, a, 0.05), (0.55, 0.55, 0.6), 12, 0.42)
    for i in range(4):
        a = TAU * (i + 0.5) / 4
        p = polar(2.75, a)
        caja(m, p + Z * 0.2, (0.8, 0.8, 0.4), PIEDRA, (0.75, 0.73, 0.7), bisel=0.2)
        barra(m, p + Z * 0.3, p + Z * (H - 0.4), redondo(0.25, 10), tosco=0.1, tramos=3)
        for k in range(4):
            viga(m, p + Z * (H - 1.4), p + polar(1.0, a + math.pi / 4 + k * math.pi / 2, H - 0.45), 0.16, 0.18)
        atado(m, p + Z * 1.1, (0, 0, 1), 0.27, 3, 0.03, 10, 0.02, 4)


def servicios(m):
    """13: the ground floor under the deck: paving, lockers, lavatories, showers, the recovery area and the water."""
    for i in range(-7, 8):
        for j in range(-7, 8):
            if math.hypot(i * 0.92, j * 0.92) < 6.2:
                x, y = i * 0.92, j * 0.92
                m.add([(x + s * 0.452, y + t * 0.452, 0.07) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], PIEDRA, m.var((0.82, 0.76, 0.68), 0.12), fija=True)
    torno(m, (0, 0, -0.1), [(6.75, 0), (6.75, 0.14), (6.6, 0.16)], 32, PIEDRA, (0.5, 0.48, 0.45))
    for s, txt in ((-1, "Vestuario A"), (1, "Vestuario B")):
        b = math.pi / 2 - s * 0.62  # the bay beside the north one
        taquillas(m, polar(5.45, b, 0.07), b + math.pi, 6, 2)
        banco_vestuario(m, polar(4.1, b, 0.07), b + math.pi / 2)
        placa_puerta(m, polar(5.1, b, 2.5), b + math.pi, "vestuarios", txt, 1.2)
        c = 0.0 if s > 0 else math.pi
        cabinas(m, (s * 4.3, 1.35, 0.07), c + math.pi, 2)
        lavabos(m, (s * 5.35, -0.75, 0.07), c + math.pi, 2)
        placa_puerta(m, (s * 4.2, 1.35, 2.62), c + math.pi, "aseos", "Aseos", 1.2)
        d = -math.pi / 2 + s * 0.98
        ducha(m, polar(5.0, d, 0.07), d + math.pi, 3)
        bano(m, (s * 2.55, -3.2, 0.07), s > 0)
        tumbona(m, (s * 1.6, -0.9, 0.07), math.pi / 2 + s * 0.35)
        maceta(m, (s * 2.2, 0.75, 0.07), 1.2)
        maceta(m, polar(5.6, math.pi / 2 - s * 0.16, 0.07), 1.3)
    espaldera(m, polar(5.3, -math.pi / 2 - 0.36, 0.07), math.pi / 2 - 0.36)
    tumbona(m, (0, 1.1, 0.07), 0.0, (0.42, 0.66, 0.76), True)
    fuente(m, (0, 2.5, 0.07), math.pi / 2)
    herbolario(m, (0, 0.2, 3.1), -math.pi / 2, 2.4)
    for i in range(4):
        farolillo(m, polar(1.9, TAU * i / 4, 2.9), 1.2)
        tubo(m, [polar(1.9, TAU * i / 4, 3.6), polar(1.9, TAU * i / 4, 4.4)], 0.012, METAL, 4, col=HIERRO)


def central(m):
    """04, 10, 11: the central pavilion on its deck, its arched windows, the reception and the units' spawn ring."""
    z = Z_PISO
    f = pabellon(m, R_CENTRAL, z, tipo="vegetal", forma="doble", accesos=(-math.pi / 2, math.pi / 2, A_GIM, A_MAR), vuelo=1.09, verde=0.9)
    cierres(m, 5.88, z, {0: "arcos", 2: "arcos", 4: "arcos", 6: "arcos"}, saltar=())
    emblema(m, z + 0.066, 1.5, (0, -4.3))
    canalon(m, f)
    with m.con(Matrix.Translation((0, -5.5, z))):  # the arch over the way in
        arco(m, 4.1, 3.35, 0.24, 1.15)
    emblema3d(m, (0, -7.2, z + 3.95), -math.pi / 2, 1.0)
    for a in (math.pi / 4, 3 * math.pi / 4):
        banco(m, polar(4.9, a, z), a + math.pi / 2, 1.8, tela=(0.36, 0.46, 0.24))
    with m.con(giro(0, (0, 3.4, z))):  # the reception's desk
        caja(m, (0, 0, 0.5), (2.2, 0.55, 1.0))
        caja(m, (0, 0, 1.04), (2.5, 0.75, 0.08))
        for x in (-0.7, 0, 0.7):
            placa(m, (x, -0.29, 0.5), -math.pi / 2, 0.5, 0.6, 0.03)
        farolillo(m, (0.95, 0, 1.08), 0.8)
        maceta(m, (-0.95, 0, 1.08), 0.5)
    for s in (-1, 1):
        maceta(m, polar(5.0, -math.pi / 2 + s * 0.48, z), 1.2)
        roseton(m, polar(5.6, math.pi / 2 + s * math.pi / 8, z + 2.1), -math.pi / 2, 0.3)
        maceta_colgante(m, polar(6.2, -math.pi / 2 + s * 0.66, z + 3.5))
        campanillas(m, polar(6.3, math.pi / 2 + s * 0.6, z + 3.4), 1.4)
    for a, c, t in ((A_GIM, "gimnasio", "Gimnasio"), (A_MAR, "marciales", "Artes Marciales")):
        s = 1 if a == A_MAR else -1
        placa_puerta(m, (s * 5.2, -2.0, z + 2.4), math.pi if s > 0 else 0, c, t, 1.6)
    placa_puerta(m, (2.0, 5.2, z + 2.4), -math.pi / 2, "yoga", "Yoga", 1.6)


def lateral(m, cual):
    """05-07: a side pavilion on its tree: the trunk, its roots among the rocks, the room turned towards the centre."""
    x, y = LATERALES[cual]
    with m.con(giro(math.atan2(-y, -x) + math.pi / 2, (x, y, 0))):
        sala(m, cual, R_LATERAL, Z_PISO, alto_cub=2.6, tipo="vegetal", verde=0.95)
        for i in range(7):
            a = TAU * i / 7 + 0.3
            r = m.rng.uniform(2.6, 3.8)
            pts = [polar(0.75, a, 1.7), polar(1.3, a + 0.06, 0.95), polar(2.0, a + 0.14, 0.42), polar(r, a + 0.2, -0.12)]
            for j, (p, q) in enumerate(zip(pts, pts[1:])):
                tronco(m, p, q, 0.36 - 0.09 * j, 0.27 - 0.09 * j, 8, tramos=1, testa=False)
            if i % 2:
                roca(m, polar(3.3, a + 0.5, 0), (m.rng.uniform(0.9, 1.6), m.rng.uniform(0.8, 1.3), m.rng.uniform(0.7, 1.5)), 620 + i, a)
            mata(m, polar(3.0, a + 0.75, 0), (0.6, 0.6, 0.6), 12, 0.45)


def accesos15(m):
    """08, 09: the three bridges and the main stair."""
    z = Z_PISO
    for x, y in LATERALES.values():
        d = Vector((x, y, 0))
        u = d.normalized()
        puente(m, u * (R_CENTRAL - 0.1) + Z * z, d - u * (R_LATERAL - 0.1) + Z * z, 1.5, 0.06)
    escalera(m, (0, -12.0, 0), (0, -R_CENTRAL, z), 2.4, cerrada=True, verde=0.9)


def instalaciones(m):
    """12: the downpipes to the barrels, the filter, the drains, the lanterns along the path."""
    z = Z_PISO
    for s in (-1, 1):
        a = -math.pi / 2 + s * 1.18  # the post between the front and the side
        arriba, pie = polar(7.5, a, z + 3.62), polar(7.35, a, 1.95)
        b = polar(8.2, a)
        bajante(m, [arriba, polar(7.1, a, z + 3.3), polar(7.35, a, z - 0.5), pie, b + Z * 1.86])
        barril(m, b, patas=0.55, a=a)
        prefiltro(m, b + polar(1.75, a - s * 1.15), a)
        c = math.pi / 2 + s * 0.95
        bajante(m, [polar(7.5, c, z + 3.62), polar(7.1, c, z + 3.3), polar(7.35, c, z - 0.5), polar(7.35, c, 0.3), polar(7.6, c, 0.14)])
        drenaje(m, polar(7.9, c))
        for k in range(3):
            baliza(m, (s * 1.75, -12.6 - 1.2 * k, 0), 1.1)
        for k in (0.3, 1.0):
            farol_pared(m, Vector((s * 1.25, -7.0 - 4.4 * k + 0.3, z * (1 - k) + 0.75)), 0 if s > 0 else math.pi, 1.1)


def jardin(m):
    """14: the planters, the signpost, the statue, the brazier and cairns, the bars in the yard, the boulders."""
    for s in (-1, 1):
        jardinera(m, (s * 2.75, -11.4, 0), e=2.0)
        jardinera(m, (s * 2.6, -9.0, 0), e=1.6)
        estandarte_signo(m, (s * 3.9, -7.35, Z_PISO - 0.35), -math.pi / 2, "B02" if s < 0 else "B03")
        for i in range(5):
            a = -math.pi / 2 + s * (0.62 + 0.14 * i)
            k = m.rng.uniform(0.8, 1.7)
            roca(m, polar(m.rng.uniform(9.5, 11.5), a, 0), (k, k * 0.85, k * m.rng.uniform(0.6, 1.0)), 800 + i * 2 + (s > 0), a * 3)
    senal(m, (3.6, -13.0, 0), 0.0, (-1, -1, 1, -1, -1))
    barra_dominadas(m, (-5.6, -12.2, 0), -math.pi / 2)
    barra_dominadas(m, (-8.0, -11.4, 0), -math.pi / 2 - 0.3, 1.5, 2.2)
    gimnasta(m, (5.8, -11.9, 0), -math.pi / 2, 1.25)
    muneco(m, (8.0, -11.3, 0), -math.pi / 2)
    brasero(m, (-3.5, -13.2, 0), 1.2)
    hito(m, (-6.9, -13.6, 0), 1.2)
    hito(m, (7.1, -13.3, 0), 1.0, 41)
    for i in range(64):
        a = TAU * m.rng.random()
        r = m.rng.uniform(7.4, 9.6)
        if abs(math.cos(a) * r) > 2.2 or math.sin(a) > 0:
            mata(m, polar(r, a, 0), (0.75, 0.75, m.rng.uniform(0.6, 1.2)), 12, 0.62)
    for i in range(26):  # ferns in the shade of the decks' edge
        a = TAU * (i + m.rng.random() * 0.7) / 26
        p = polar(m.rng.uniform(7.2, 9.0), a, 0)
        if abs(p[0]) > 2.4 or p[1] > 0:
            helecho(m, p, m.rng.uniform(1.5, 2.6), a)


PARTES = [
    ("01_Fundacion", cimientos, ()), ("04_Pabellon_Central", central, ()), ("05_Sala_Yoga", lateral, ("yoga",)), ("06_Gimnasio", lateral, ("gimnasio",)),
    ("07_Artes_Marciales", lateral, ("marciales",)), ("08_Puentes_Escaleras", accesos15, ()), ("12_Instalaciones", instalaciones, ()),
    ("13_Servicios", servicios, ()), ("14_Decoracion", jardin, ()),
]


def conjunto(m):
    for _, hacer, args in PARTES:
        hacer(m, *args)


# ── The views: (what is built, [(view, sheet crop, its metres (width, height), the crop's centre (x or y, z))]) ───────
# Each crop is calibrated with the sheet's own dimension lines: a pair of pixels and their metres on each axis.


def recorte(x, y, mx, mz, caja_px):
    """Pixels x = (x0, x1) span mx metres about 0, y = (top, ground) span mz from the ground: the crop's metres."""
    kx, ky = mx / (x[1] - x[0]), mz / (y[1] - y[0])
    x0, y0, x1, y1 = caja_px
    cx = (x[0] + x[1]) / 2
    return caja_px, ((x1 - x0) * kx, (y1 - y0) * ky), (((x0 + x1) / 2 - cx) * kx, (y[1] - (y0 + y1) / 2) * ky)


def planta(x, y, mx, my, caja_px):
    (c, t, (cx, cy)) = recorte(x, y, mx, my, caja_px)
    return c, t, (cx, cy - my / 2)


SECCIONES = {
    "01": [
        (modulo_c01, (), [("frontal", *recorte((637, 852), (148, 360), 4.2, 2.8, (610, 138, 880, 370))),
                          ("lateral", *recorte((976, 1177), (148, 360), 4.2, 2.8, (945, 138, 1200, 370))),
                          ("superior", *planta((1272, 1482), (156, 350), 4.2, 4.2, (1262, 138, 1492, 365)))]),
        (base_c01, ("A",), [("frontal", *recorte((537, 654), (541, 688), 4.2, 2.8, (520, 530, 668, 697)))]),
        (base_c01, ("C",), [("frontal", *recorte((821, 939), (541, 688), 4.2, 2.8, (806, 530, 965, 697)))]),
    ],
    "02": [
        (pilar_c02, ("A",), [("frontal", *recorte((530, 629), (210, 402), 3.2, 8.5, (490, 140, 655, 410))),
                             ("posterior", *recorte((862, 960), (214, 402), 3.2, 8.5, (828, 140, 990, 410))),
                             ("superior", *planta((1015, 1182), (170, 346), 4.75, 4.75, (1008, 158, 1190, 352)))]),
        (pilar_c02, ("D",), [("frontal", *recorte((524, 622), (768, 950), 3.2, 8.5, (510, 742, 640, 960)))]),
    ],
    "03": [
        (riostra_c03, (), [("frontal", *recorte((542, 722), (157, 375), 2.6, 2.8, (525, 145, 740, 385))),
                           ("lateral", *recorte((790, 858), (168, 377), 0.75, 2.8, (765, 150, 885, 385))),
                           ("superior", *planta((923, 1110), (200, 342), 2.6, 1.95, (905, 190, 1130, 355)))]),
        (riostra_variante, ("A",), [("frontal", *recorte((808, 843), (515, 713), 0.42, 2.8, (800, 498, 852, 722)))]),
        (riostra_variante, ("B",), [("frontal", *recorte((926, 970), (515, 713), 0.5, 2.8, (918, 498, 978, 722)))]),
        (riostra_variante, ("C",), [("frontal", *recorte((1036, 1082), (515, 713), 0.46, 2.8, (1030, 498, 1090, 722)))]),
        (riostra_variante, ("D",), [("frontal", *recorte((1156, 1204), (515, 713), 0.5, 2.8, (1150, 498, 1212, 722)))]),
    ],
    "04": [
        (plataforma_c04, (), [("frontal", *recorte((621, 833), (143, 289), 12.5, 8.5, (610, 136, 845, 296))),
                              ("superior", *planta((634, 817), (320, 503), 13.6, 13.6, (628, 325, 840, 495))),
                              ("persp", (12, 75, 560, 512), (5.48, 4.37), (0, 0, 4.6), (2.5, -15.5, 10.2)),
                              ("persp", (12, 545, 270, 782), (2.58, 2.37), (2.2, -5.6, 6.7), (4.6, -10.4, 8.3))]),
    ],
    "08": [
        (tramo_c08, (), [("frontal", (1180, 518, 1505, 622), (12.4, 3.97), (0, -0.1)),
                         ("superior", *planta((765, 1057), (819, 950), 10.0, 5.0, (700, 805, 1122, 968)))]),
        (seccion_c08, (), [("frontal", *recorte((1228, 1470), (187, 420), 3.0, 1.95, (1200, 165, 1500, 430)))]),
    ],
    "09": [
        (helicoidal_c09, (), [("frontal", *recorte((631, 769), (160, 408), 4.0, 8.5, (615, 140, 785, 422))),
                              ("lateral", *recorte((843, 975), (160, 408), 4.0, 8.5, (828, 140, 990, 422))),
                              ("posterior", *recorte((1036, 1168), (160, 408), 4.0, 8.5, (1020, 140, 1185, 422)))]),
        (tipo_c09, ("recta",), [("persp", (300, 535, 437, 720), (1.37, 1.85), (0, 0, 1.25), (3.2, -7, 3.6))]),
        (tipo_c09, ("ele",), [("persp", (588, 535, 726, 720), (1.38, 1.85), (0, 0, 1.25), (-3.2, -7, 3.6))]),
        (tipo_c09, ("rampa",), [("persp", (745, 535, 880, 720), (1.35, 1.85), (0, 0.4, 1.1), (3.2, -8, 4.4))]),
        (tipo_c09, ("cuerda",), [("persp", (1050, 800, 1225, 950), (1.75, 1.5), (0, 0, 1.2), (1.4, -5.4, 2.0))]),
    ],
    "10": [
        (cubierta_c10, (), [("frontal", *recorte((641, 824), (150, 269), 14.0, 8.5, (610, 130, 845, 275))),
                            ("superior", *planta((893, 1052), (335, 454), 14.0, 14.0, (878, 320, 1060, 462))),
                            ("persp", (12, 78, 572, 478), (5.6, 4.0), (0, 0, 2.9), (9, -24, 6.5))]),
        (cubierta_c10, ("madera",), [("frontal", (18, 795, 182, 945), (17.4, 9.6), (0, 4.0))]),
        (cubierta_c10, ("elfica",), [("frontal", (356, 785, 524, 945), (17.4, 9.6), (0, 4.0))]),
        (cubierta_c10, ("robusta",), [("frontal", (534, 785, 686, 945), (17.4, 9.6), (0, 4.0))]),
    ],
    "11": [
        (fachada_c11, ("A",), [("persp", (12, 80, 562, 402), (5.5, 3.22), (0, 0, 4.6), (3.5, -27, 5.2))]),
        (vano, ("ventana", "V01"), [("frontal", (586, 440, 698, 575), (2.1, 2.6), (0, 1.2))]),
        (vano, ("ventana", "V02"), [("frontal", (712, 440, 825, 575), (2.1, 2.6), (0, 1.2))]),
        (vano, ("ventana", "V03"), [("frontal", (832, 455, 940, 565), (1.35, 1.35), (0, 0.6))]),
        (vano, ("ventana", "V04"), [("frontal", (945, 465, 1058, 542), (1.35, 0.8), (0, 0.3))]),
        (vano, ("puerta", "P01"), [("frontal", (1088, 440, 1235, 577), (2.8, 2.95), (0, 1.35))]),
        (vano, ("puerta", "P02"), [("frontal", (1250, 440, 1345, 577), (1.85, 2.65), (0, 1.2))]),
        (vano, ("puerta", "P03"), [("frontal", (1360, 440, 1514, 577), (2.5, 2.65), (0, 1.2))]),
        (cerramiento, ("celosia",), [("persp", (172, 445, 304, 556), (1.32, 1.11), (0, 0, 1.5), (0.6, -6.4, 1.8))]),
        (cerramiento, ("corredero",), [("persp", (310, 445, 438, 556), (1.28, 1.11), (0, 0, 1.5), (0.6, -6.4, 1.8))]),
        (cerramiento, ("cortina",), [("persp", (445, 445, 560, 556), (1.15, 1.11), (0, 0, 1.5), (0.6, -6.4, 1.8))]),
        (adornos_c11, (), [("frontal", (470, 655, 1165, 780), (9.9, 1.95), (0, 0.8))]),
    ],
    "05": [
        (sala, ("yoga",), [("persp", (12, 80, 512, 412), (5.0, 3.32), (0, 0, 7.6), (7.5, -20, 9.6), 46),
                           ("persp", (12, 430, 414, 716), (4.02, 2.86), (0, 1.6, 6.3), (0, -4.9, 6.6), 20),
                           ("superior", *planta((1008, 1210), (765, 960), 12.0, 12.0, (990, 755, 1225, 970)))]),
    ],
    "06": [
        (sala, ("gimnasio",), [("persp", (12, 80, 558, 428), (5.46, 3.48), (0, 0, 8.0), (4.5, -19, 9.6), 46),
                               ("persp", (12, 445, 556, 728), (5.44, 2.83), (0, 1.6, 6.3), (0.5, -4.9, 6.7), 20),
                               ("superior", *planta((1212, 1468), (125, 388), 12.5, 12.5, (1195, 115, 1485, 398)))]),
        (pieza, ("dominadas",), [("persp", (690, 825, 800, 975), (1.1, 1.5), (0, 0, 1.3), (2.2, -6.5, 2.2))]),
        (pieza, ("pesas",), [("persp", (808, 865, 900, 972), (0.92, 1.07), (0, 0, 0.5), (0.5, -3.6, 1.3))]),
        (pieza, ("saco",), [("persp", (908, 820, 972, 975), (0.64, 1.55), (0.3, 0, 1.4), (1.5, -7.5, 2))]),
        (pieza, ("inclinado",), [("persp", (980, 845, 1092, 970), (1.12, 1.25), (0, 0, 0.55), (1.0, -4.2, 1.9))]),
    ],
    "07": [
        (sala, ("marciales",), [("persp", (12, 80, 548, 418), (5.36, 3.38), (0, 0, 7.6), (1.5, -20.5, 9.4), 46),
                                ("persp", (12, 430, 568, 722), (5.56, 2.92), (0, 1.6, 6.3), (0, -4.9, 6.6), 20),
                                ("superior", *planta((1226, 1480), (122, 384), 12.5, 12.5, (1200, 100, 1490, 398)))]),
        (pieza, ("muneco",), [("persp", (710, 812, 795, 975), (0.85, 1.63), (0, 0, 0.9), (0.8, -5.2, 1.5))]),
        (pieza, ("poste",), [("persp", (832, 815, 892, 975), (0.6, 1.6), (0, 0, 0.75), (0.5, -4.6, 1.4))]),
        (pieza, ("colgado",), [("persp", (938, 812, 992, 975), (0.54, 1.63), (0, 0, 0.85), (0.3, -5.6, 1.1))]),
    ],
    "12": [
        (suelta, ("deposito",), [("persp", (630, 525, 772, 690), (1.42, 1.65), (0, 0, 0.95), (0.6, -5, 1.5), 84)]),
        (suelta, ("prefiltro",), [("persp", (455, 545, 605, 700), (1.5, 1.55), (0, -0.1, 0.5), (1.0, -4.2, 1.6), 84)]),
        (suelta, ("fuente",), [("persp", (850, 780, 1004, 952), (1.54, 1.72), (0, 0, 0.55), (0.5, -3.4, 1.3), 84)]),
        (suelta, ("l01",), [("persp", (1125, 530, 1222, 640), (0.97, 1.1), (0, 0, 0.3), (0.2, -1.9, 0.35), 84)]),
        (suelta, ("l02",), [("persp", (1230, 530, 1314, 640), (0.84, 1.1), (0.1, 0, 0.25), (0.4, -1.7, 0.35), 84)]),
        (suelta, ("l03",), [("persp", (1324, 530, 1412, 640), (0.88, 1.1), (0, 0, 0.48), (0.3, -2.6, 0.7), 84)]),
    ],
    "13": [
        (suelta, ("taquillas",), [("persp", (560, 855, 722, 1000), (1.62, 1.45), (0, 0, 1.05), (-1.3, -5.2, 1.6), 84)]),
        (suelta, ("duchas",), [("persp", (240, 424, 425, 572), (1.85, 1.48), (0, 0, 1.2), (-1.6, -5.6, 1.7), 84)]),
        (suelta, ("aseos",), [("persp", (434, 424, 625, 572), (1.91, 1.48), (0, 0, 1.1), (-1.2, -6.2, 1.6), 84)]),
        (suelta, ("tumbonas",), [("persp", (850, 424, 1276, 600), (4.26, 1.76), (0.4, -0.3, 0.5), (-0.6, -7.2, 2.2), 84)]),
        (suelta, ("camilla",), [("persp", (437, 650, 540, 756), (1.03, 1.06), (0, 0, 0.4), (1.2, -4.2, 1.7), 84)]),
        (suelta, ("bano",), [("persp", (549, 650, 652, 756), (1.03, 1.06), (0, 0, 0.45), (0.2, -5.4, 1.7), 84)]),
        (suelta, ("espaldera",), [("persp", (660, 650, 748, 756), (0.88, 1.06), (0, 0, 1.2), (0.3, -6.6, 1.5), 84)]),
        (suelta, ("herbolario",), [("persp", (757, 650, 845, 756), (0.88, 1.06), (0, 0, 0.9), (0.2, -3.4, 1.0), 84)]),
        (suelta, ("placas13",), [("persp", (1003, 858, 1520, 970), (5.17, 1.12), (0, 0, 0.2), (0, -6, 0.2), 84)]),
    ],
    "14": [
        (suelta, ("emblema",), [("persp", (588, 108, 780, 312), (1.92, 2.04), (0, 0, 0.42), (0, -1.9, 0.42), 84)]),
        (suelta, ("estandartes",), [("persp", (1045, 108, 1522, 292), (4.77, 1.84), (0, 0, 1.15), (0, -9.5, 1.2), 84)]),
        (suelta, ("panel",), [("persp", (295, 405, 422, 550), (1.27, 1.45), (0, 0, 0.5), (0.3, -3.2, 0.8), 84)]),
        (suelta, ("roseton",), [("persp", (430, 405, 552, 550), (1.22, 1.45), (0, 0, 0.3), (0, -1.6, 0.3), 84)]),
        (suelta, ("maceta",), [("persp", (924, 405, 1042, 550), (1.18, 1.45), (0, 0, 0.7), (0.1, -3.2, 0.8), 84)]),
        (suelta, ("senal",), [("persp", (1095, 395, 1290, 606), (1.95, 2.11), (0.3, 0, 1.3), (0.4, -5.2, 1.4), 84)]),
        (suelta, ("placas14",), [("persp", (12, 652, 466, 755), (4.54, 1.03), (0, 0, 0.2), (0, -5.0, 0.2), 84)]),
        (suelta, ("celosias",), [("persp", (494, 650, 902, 765), (5.9, 2.5), (0, 0, 1.2), (0, -11.5, 1.2), 84)]),
        (suelta, ("campanillas",), [("persp", (925, 650, 1074, 760), (1.49, 1.1), (0, 0, 0.36), (0.1, -2.3, 0.36), 84)]),
        (suelta, ("brasero",), [("persp", (1086, 655, 1224, 760), (1.38, 1.05), (0, 0, 0.45), (0.2, -3.0, 0.9), 84)]),
        (suelta, ("hito",), [("persp", (1236, 655, 1372, 760), (1.36, 1.05), (0, 0, 0.4), (0.1, -2.9, 0.6), 84)]),
        (suelta, ("gimnasta",), [("persp", (1384, 652, 1522, 760), (1.38, 1.08), (0, 0, 0.8), (0.4, -4.9, 1.1), 84)]),
    ],
    "15": [
        (conjunto, (), [("persp", (12, 100, 586, 392), (5.74, 2.92), (0, 0.5, 5.4), (0, -50, 22), 42),
                        ("superior", *planta((1166, 1510), (108, 360), 38.0, 32.0, (1158, 100, 1520, 365))[:2], (0, 4.0)),
                        ("persp", (900, 640, 1180, 790), (2.8, 1.5), (0, -6, 6.0), (0, -24, 5.2), 40)]),
    ],
}


def comparar_seccion(sec, laminas, salida):
    pares = []
    for hacer, args, vistas in SECCIONES[sec]:
        escena()
        nombre = "-".join((hacer.__name__, *args))
        m = Malla(nombre, 7)
        hacer(m, *args)
        ob = m.objeto()
        zs = [v.co.z for v in ob.data.vertices]
        print("PIEZA", sec, nombre, "tris", m.tris(), "dim", [round(d, 2) for d in ob.dimensions], "z", round(min(zs), 2), round(max(zs), 2))
        for i, (vista, caja_px, (w, h), c, *ojo) in enumerate(vistas):
            ruta = os.path.join(salida, f"{sec}-{nombre}-{i}-{vista}.png")
            if vista == "persp":  # the sheet's pictures in perspective: (w, h) only gives the frame's shape
                foto(ruta, None, c, w, h, persp=ojo[0], lente=ojo[1] if len(ojo) > 1 else 58)
            else:
                centro = {"frontal": (c[0], 0, c[1]), "posterior": (-c[0], 0, c[1]), "lateral": (0, c[0], c[1]), "superior": (*c, 0)}[vista]
                foto(ruta, EJES[vista], centro, w, h)
            pares.append((caja_px, ruta))
        if vistas and hacer is SECCIONES[sec][0][0]:
            L = max(ob.dimensions)
            foto(os.path.join(salida, f"{sec}-34.png"), None, (0, 0, max(zs) * 0.5), 3, 3, 640, (L * 0.95, -L * 1.5, max(zs) * 0.5 + L * 0.45))
    comparar(os.path.join(salida, f"cmp-{sec}.jpg"), os.path.join(laminas, HOJA[sec] + ".jpg"), pares)


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    if modo == "comparar":
        laminas, salida, secs = resto
        os.makedirs(salida, exist_ok=True)
        for sec in secs.split(","):
            comparar_seccion(sec, laminas, salida)
    elif modo == "exportar":
        escena()
        m = Malla("centro-entrenamiento", 7)
        conjunto(m)
        escribir_glb(resto[0], [(n, m.objeto(L=i)) for i, n in enumerate(("cerca", "media", "lejos"))])
    elif modo == "guardar":
        escena()
        raiz = bpy.data.collections.new("CTR_TrainingCenter")
        bpy.context.scene.collection.children.link(raiz)
        for nombre, hacer, args in PARTES:
            c = bpy.data.collections.new(nombre)
            raiz.children.link(c)
            m = Malla(nombre, 7)
            hacer(m, *args)
            m.objeto(c)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(resto[0]), compress=True)
