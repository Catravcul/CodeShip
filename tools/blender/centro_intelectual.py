# The savanna's school, «Edificio 02 — Centro de Formación Intelectual», after Berón's ORIGINAL sheet (referencias/
# centro-intelectual/vista-general-1.jpg and 01-volumetria.jpg: 76 x 54 x 68 m): three living trees holding the reception
# and its open terraces, the chemistry and the physics tents, the biology glasshouse, the library under its dome and the
# observatory with its great telescope. The numbered sheets give the rooms; where they disagree, the original rules.
#
#   blender -b --factory-startup --python tools/blender/centro_intelectual.py -- exportar public/modelos/centro-intelectual.glb.gz src/modules/lengai/data/escuela-plano.ts
#   ... -- vistas <out dir> [iso,frontal,derecha,posterior,izquierda,superior,...]
#
# Plan: metres, x east, y north, its front to the south (-y); 0 is the foot of the central tree. Heights are the sheet's
# plus SUBE: its lowest deck (18 m) clears ITS acacias (10-14 m), and this savanna's reach 20 m.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import salas_escuela as salas
from edificio_arbol import *
from mobiliario_escuela import BRONCE, MARFIL, ORO

BLANDO.update({PENDON, CIAN})
# The sheets' brass is bright gold in daylight: less of a mirror, or with no sky to mirror it goes brown.
DEF_MAT["metal"] = (None, 0.4, 0.15, 0, (1, 1, 1))


def atomo_tex(fondo=(30, 74, 50), oro=(222, 176, 74), cian=(120, 220, 230)):
    """The school's banner (sheets 07 and 08): green cloth, the golden atom with its cyan nucleus, the gold hem."""
    import numpy as np
    n, h = 256, 704
    Y, X = np.mgrid[0:h, 0:n]
    x, y = (X + 0.5) / n * 2 - 1, ((Y + 0.5) - h * 0.42) / n * 2
    t = pnoise(max(n, h), 8, 3, 1.2, 62)[:h, :n]
    col = lerp(c255(*fondo) * 0.84, c255(*fondo), 0.6 + 0.6 * t)
    trazo = np.zeros((h, n))
    for g in (0, math.pi / 3, -math.pi / 3):
        u, v = x * math.cos(g) + y * math.sin(g), -x * math.sin(g) + y * math.cos(g)
        e = np.sqrt((u / 0.72) ** 2 + (v / 0.26) ** 2)
        trazo = np.maximum(trazo, np.clip(1 - np.abs(e - 1) / 0.07, 0, 1))
    nucleo = np.clip(1 - (np.sqrt(x * x + y * y) - 0.12) / 0.03, 0, 1)
    col = lerp(col, c255(*oro), trazo)
    col = lerp(col, c255(*cian), nucleo)
    rombo = np.abs(x) * 1.0 + np.abs(((Y + 0.5) - h * 0.86) / n * 2) * 0.8 < 0.16  # the small gold drop below
    col = lerp(col, c255(*oro), rombo * 1.0)
    col = lerp(col, c255(*oro), (np.abs(x) > 0.9) * 1.0)
    return np.clip(col, 0, 1), None


DEF_MAT["pendon"] = (atomo_tex, 0.9, 0, 0, None)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "centro-intelectual")
SUBE = 6.0
# Berón 2026-12-21, «sigue el diseño tal cual»: the drawings of sheet 01 stand 46 m tall for their 76 m width, not the
# table's 68. A takes a height of the table's plan (its z plus SUBE) to the drawings' elevation.
ALZADO = [(-10, -10), (0, 0), (2.5, 1.6), (8, 4.2), (24, 6.4), (34, 11.1), (37, 13.1), (46, 22.2), (50, 22.8), (56, 29.0), (62, 37.2), (74, 45), (90, 58)]


def A(z):
    for (a, b), (c, d) in zip(ALZADO, ALZADO[1:]):
        if z <= c or c == ALZADO[-1][0]:
            return b + (d - b) * (z - a) / (c - a)


H = lambda z: A(z + SUBE)
CANTO = (0.86, 0.64, 0.34)  # rims and brackets: pale polished wood
VERDE, CREMA_T, VAINILLA = (0.16, 0.36, 0.22), (0.93, 0.86, 0.72), (0.97, 0.92, 0.8)
RAD = math.radians

# id: (x, y, radius, height, inner radius of a ring). Measured on sheet 01 (plan 14 px/m, front 10.5 px/m).
CUBIERTAS = {
    "recepcion": (0.0, 0.0, 14.0, H(18.0), 0.0),
    "quimica": (-22.0, -9.0, 10.5, H(28.0), 0.0),
    "fisica": (25.0, -7.0, 10.5, H(31.0), 0.0),
    "aula": (8.6, -8.6, 7.0, H(31.0), 0.0),
    "biologia": (-19.0, 3.0, 10.5, H(40.0), 0.0),
    "biblioteca": (17.0, 5.0, 10.5, H(44.0), 0.0),
    "velas": (33.6, 5.6, 4.5, H(43.4), 0.0),
    "estudio": (-6.6, -4.2, 4.0, H(46.5), 0.0),
    "balcon": (5.6, -5.4, 3.6, H(50.0), 0.0),
    "lucernario": (17.0, 5.0, 10.5, H(50.0), 7.7),
    "investigacion": (-9.0, 5.6, 6.0, H(50.0), 0.0),
    "observatorio": (2.0, 6.0, 10.0, H(56.0), 0.0),
}
# The living trees: foot, and their trunks' middle line up (x, y, z) with its radius.
TRONCOS = {
    "centro": [(0, 0, A(-2.6), 7.6), (0, 0, A(0), 6.3), (0, 0, A(2.5), 5.3), (0.1, 0, A(8), 4.6), (0, 0, A(18 + SUBE), 4.2), (0, 0, A(31 + SUBE), 3.8), (0, 0.3, A(40 + SUBE), 3.4), (0.2, 0.8, A(47 + SUBE), 3.0), (0.6, 1.8, A(51 + SUBE), 2.4)],
    "izquierdo": [(-23, -8, A(-2.6), 5.8), (-23, -8, A(0), 4.2), (-23.1, -7.8, A(2.5), 3.3), (-23.4, -7, A(12), 2.8), (-24.6, -5, A(24), 2.5), (-27.6, -0.6, A(33.5), 2.1), (-30.6, 4, A(43), 1.8), (-30.8, 5, A(49), 1.4)],
    "derecho": [(25.5, -6, A(-2.6), 6.0), (25.5, -6, A(0), 4.4), (25.6, -5.8, A(2.5), 3.5), (25.6, -5, A(14), 3.0), (25.8, -2.6, A(27), 2.6), (26.6, 2, A(37), 2.2), (28.4, 9.2, A(47), 1.9), (28.2, 11.6, A(56), 1.5)],
}


# ── The ways: ramps, stairs and walkways, each a line of points with its width ───────────────────────────────────────


def helice(r0, r1, a0, a1, z0, z1, c=(0, 0)):
    """An arc round c from the plan angle a0 to a1 (degrees), its radius and height running evenly."""
    n = max(4, round(abs(a1 - a0) / 6))
    return [Vector((*c, 0)) + polar(r0 + (r1 - r0) * i / n, RAD(a0 + (a1 - a0) * i / n), z0 + (z1 - z0) * i / n) for i in range(n + 1)]


def suave(*pts, n=6):
    """A smooth line (Catmull-Rom) through the points, its heights even between them."""
    P = [Vector(p) for p in pts]
    P = [P[0] * 2 - P[1], *P, P[-1] * 2 - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            q = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
            q.z = b.z + (c.z - b.z) * t
            out.append(q)
    return out + [P[-2]]


_rama = polar(6.7, RAD(-135), H(26.6))  # where the stair ends, the ramp begins and the chemistry bridge leaves
# id: (points, width, with steps). The way up winds clockwise round the trunk, as the sheet's ramps.
SENDAS = {
    "entrada": ([Vector((-1.5, -21.5, 0)), Vector((-1.5, -19.5, 0))] + helice(17.2, 17.2, -96, -356, 0, H(18)) + [Vector((15.6, 0, H(18))), Vector((13.0, 0, H(18)))], 3.2, False),
    "espiral": (helice(6.7, 6.7, -14, -135, H(18), H(26.6)), 3.0, True),
    "subida": (helice(6.7, 6.7, -135, -405, H(26.6), H(31)) + [Vector((6.6, -6.6, H(31)))], 3.0, False),
    "a-quimica": (suave(_rama, _rama + Vector((-2.2, -1.5, 0.4)), (-10.6, -8.0, H(27.8)), (-12.9, -8.5, H(28))), 2.6, False),
    "a-fisica": (suave((11.6, -8.4, H(31)), (14.0, -8.2, H(31)), (16.0, -7.8, H(31))), 3.4, False),
    "ronda": ([Vector((6.4, -6.4, H(31)))] + helice(6.7, 6.7, -50, -414, H(31), H(41.2))[1:] + [Vector((4.6, -7.6, H(41.5)))], 3.0, False),
    "paseo": (suave((-9.6, 1.2, H(40)), (-8.9, -2.6, H(40)), (-6.4, -6.6, H(40.1)), (-1.2, -8.7, H(40.7)), (4.6, -8.0, H(41.5)), (9.2, -6.2, H(42.9)), (12.6, -3.8, H(44))), 5.0, False),
    "a-velas": (suave((26.8, 5.3, H(44)), (28.2, 5.4, H(43.7)), (30.0, 5.5, H(43.4))), 2.4, False),
    "a-estudio": ([Vector((8.2, 8.2, H(44)))] + helice(7.2, 6.4, 62, 196, H(44), H(46.5)), 2.4, False),
    "escalinata": (suave((-5.0, -7.0, H(46.5)), (-2.6, -8.6, H(47)), (0.6, -8.6, H(47.8)), (3.4, -7.4, H(49.6)), (5.0, -6.4, H(50))), 2.2, True),
    "a-lucernario": (suave((7.4, -3.6, H(50)), (8.8, -2.2, H(50)), (9.8, -0.2, H(50))), 2.2, False),
    "galeria": (suave((8.6, 8.2, H(50)), (4.6, 8.6, H(50)), (0.4, 8.0, H(50)), (-4.4, 7.0, H(50))), 2.4, False),
    "al-observatorio": (suave((13.2, 12.2, H(50)), (11.8, 13.4, H(50)), n=3)[:-1] + helice(12.3, 11.4, 37, 150, H(50), H(56), (2, 6)) + [Vector((2, 6, 0)) + polar(8.6, RAD(158), H(56))], 2.2, True),
}


def en_senda(p, s, mas=0.0, dz=0.7):
    """Is p on the way s (its surface within dz)? Its height there, or None."""
    pts, ancho, _ = SENDAS[s]
    mejor = None
    for a, b in zip(pts, pts[1:]):
        d = (b - a).to_2d()
        L2 = d.length_squared
        if L2 < 1e-9:
            continue
        t = min(1, max(0, (p - a).to_2d().dot(d) / L2))
        q = a.lerp(b, t)
        if abs(q.z - p.z) < dz and (p - q).to_2d().length < ancho / 2 + mas and (mejor is None or abs(q.z - p.z) < abs(mejor - p.z)):
            mejor = q.z
    return mejor


# The sector cut out of a deck where a way comes up through it: (inner, outer radius, from, to in degrees).
CORTES = {}
# The rooms walled inside their deck's rim: the wall's radius (fachada, cupula), for where people work (caminos.ts plazas).
PAREDES = {"quimica": 8.75, "fisica": 8.75, "biologia": 7.8, "biblioteca": 7.9, "observatorio": 7.4}


def en_piso(p, k, mas=0.0, dz=0.5):
    x, y, R, z, ri = CUBIERTAS[k]
    d = math.hypot(p.x - x, p.y - y)
    if abs(p.z - z) > dz or d > R + mas or d < ri - mas:
        return False
    if k in CORTES:
        r0, r1, a0, a1 = CORTES[k]
        a = (math.degrees(math.atan2(p.y - y, p.x - x)) - a0) % 360
        if r0 < d < r1 and a < a1 - a0:
            return False
    return True


# ── The school's own carpentry: cream rims, thin bronze rails, cyan lamps ────────────────────────────────────────────


def nivelar(m, desde, niv):
    """Gives everything added since desde its levels of detail."""
    m.nivel[desde:] = [niv] * (len(m.nivel) - desde)


def anillo(m, perfil, n, mat, col, a0=0.0, a1=TAU, nivel=None, liso=False):
    """The closed profile [(r, z)] swept round the axis from a0 to a1."""
    entero = a1 - a0 > TAU - 1e-6
    k, filas = len(perfil), n if entero else n + 1
    vs = [polar(r, a0 + (a1 - a0) * i / n, z) for i in range(filas) for r, z in perfil]
    T, fs, uvs = TILE.get(mat, 1.0), [], []
    for i in range(n):
        j = (i + 1) % filas
        for q in range(k):
            w = (q + 1) % k
            fs.append((i * k + q, j * k + q, j * k + w, i * k + w))
            R = perfil[q][0] * (a1 - a0) / n / T
            g = math.dist(perfil[q], perfil[w]) / T
            uvs.append([(0, i * R), (0, (i + 1) * R), (g, (i + 1) * R), (g, i * R)])
    if not entero:
        fs += [tuple(range(k)), tuple(n * k + q for q in range(k))[::-1]]
        uvs += [[(0, 0)] * k] * 2
    m.add(vs, fs, mat, col, uvs, liso=liso, nivel=nivel)


def lampara_cian(m, p, e=1.0):
    """The sheet's lamp post: a bronze foot, the cyan crystal, its pointed cap."""
    p = Vector(p)
    b = len(m.nivel)
    barra(m, p, p + Z * 1.0 * e, redondo(0.075 * e, 6), METAL, BRONCE, testa=False)
    barra(m, p + Z * 1.0 * e, p + Z * 1.42 * e, redondo(0.085 * e, 6), CIAN, (1, 1, 1), r1=1.15, testa=False)
    barra(m, p + Z * 1.42 * e, p + Z * 1.78 * e, redondo(0.12 * e, 6), CIAN, (0.8, 0.95, 1), r1=0.08, testa=False)
    barra(m, p + Z * 0.96 * e, p + Z * 1.02 * e, redondo(0.13 * e, 6), METAL, ORO, testa=False)
    nivelar(m, b, (0, 1))


def pretil(m, pts, lamparas=3):
    """A thin railing along the points: slender posts, a round handrail and two wires; every few posts, a cyan lamp."""
    if len(pts) < 2:
        return
    b = len(m.nivel)
    tubo(m, [p + Z * 1.1 for p in pts], 0.06, METAL, 5, col=ORO)
    nivelar(m, b, (0, 1))
    b = len(m.nivel)
    m.add([p + Z * h for p in pts for h in (0.12, 1.0)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(pts) - 1)], VIDRIO, (0.85, 0.97, 0.95), fija=True, nivel=(0, 1))
    b = len(m.nivel)
    for h in (0.1, 1.0):
        tubo(m, [p + Z * h for p in pts], 0.025, METAL, 3, col=ORO)
    largo, cuando = 0.0, 0.0
    i = 0
    for p, q in zip(pts, pts[1:] + [None]):
        if largo >= cuando or q is None:
            if i % lamparas == 1:
                lampara_cian(m, p)
            else:
                barra(m, p - Z * 0.05, p + Z * 1.12, rect(0.08, 0.08), METAL, ORO, testa=False)
            i += 1
            cuando = largo + 1.7
        if q is not None:
            largo += (q - p).length
    m.nivel[b:] = [n if n == (0, 1) else (0,) for n in m.nivel[b:]]


def tramos_libres(pts, tapado):
    """The runs of points that nothing covers."""
    out, run = [], []
    for p in pts:
        if tapado(p):
            if len(run) > 1:
                out.append(run)
            run = []
        else:
            run.append(p)
    return out + ([run] if len(run) > 1 else [])


def nervio(m, p, q, g=0.3, col=MARFIL, cae=0.55, mat=COLOR):
    """A curved bracket from p (low, on the trunk) out and up to q (under the rim)."""
    p, q = Vector(p), Vector(q)
    c = Vector((p.x + (q.x - p.x) * (1 - cae), p.y + (q.y - p.y) * (1 - cae), p.z + (q.z - p.z) * 0.86))
    pts = [p * (1 - t) ** 2 + c * (2 * t * (1 - t)) + q * t * t for t in (0, 0.22, 0.45, 0.7, 1)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        viga(m, a, b, g * 0.6, g * (1.35 - 0.2 * i), mat=mat, col=col, testa=False)


def cubierta_redonda(m, k, verde=1.0, nervios=10, tronco_r=0.0, pie=4.0, bajo=True):
    """A deck of the school: boards in rings, the cream rim with its gold line, the brackets and boarding under it, its
    railing (open where a way or another deck meets it) and the green that hangs from it."""
    x, y, R, z, ri = CUBIERTAS[k]
    c = Vector((x, y, 0))
    corte = CORTES.get(k)
    with m.con(Matrix.Translation(c)):
        # The boards: rings about 3 m wide, the cut sector left out of those it crosses.
        radios = sorted({max(ri, 0.1), R - 0.25, *([corte[0], corte[1]] if corte else [])})
        while any(b - a > 3.4 for a, b in zip(radios, radios[1:])):
            a, b = next((a, b) for a, b in zip(radios, radios[1:]) if b - a > 3.4)
            radios = sorted([*radios, (a + b) / 2])
        for r0, r1 in zip(radios, radios[1:]):
            n = max(10, round(TAU * r1 / 0.5))
            a0, a1 = 0.0, TAU
            if corte and corte[0] - 0.01 <= r0 and r1 <= corte[1] + 0.01:
                a0, a1 = RAD(corte[3]), RAD(corte[2]) + TAU
                n = round(n * (a1 - a0) / TAU)
            tablas_radiales(m, r0, r1, z + PISO_M, n, 0.05, a0, a1)
            anillo(m, [(r0, z - 0.12), (r1, z - 0.12), (r1, z - 0.2), (r0, z - 0.2)], 24, MADERA, (0.62, 0.5, 0.4), a0, a1, nivel=(0, 1, 2))
            for s in ((-1, 1) if a1 - a0 < TAU - 0.01 else ()):
                a = a0 if s < 0 else a1
                viga(m, polar(r0, a, z - 0.1), polar(r1, a, z - 0.1), 0.2, 0.3, mat=COLOR, col=MARFIL, testa=False)
        n = max(28, round(R * 4))
        anillo(m, [(R - 0.3, z + 0.06), (R - 0.02, z + 0.1), (R + 0.12, z - 0.02), (R + 0.1, z - 0.3), (R - 0.16, z - 0.55), (R - 0.4, z - 0.5)], n, COLOR, CANTO, nivel=(0, 1, 2))
        anillo(m, [(R + 0.1, z - 0.1), (R + 0.16, z - 0.15), (R + 0.1, z - 0.2)], n, METAL, ORO, nivel=(0, 1))
        if ri:
            anillo(m, [(ri, z + 0.08), (ri + 0.2, z + 0.06), (ri + 0.2, z - 0.4), (ri, z - 0.4)], 40, COLOR, MARFIL, nivel=(0, 1, 2))
        for i in range(round(R * 2.4)):  # the rim's bolts and small lights
            a = TAU * (i + 0.5) / round(R * 2.4)
            caja(m, (0, 0, 0), (0.05, 0.34, 0.09), CIAN if i % 4 == 0 else METAL, (1, 1, 1) if i % 4 == 0 else ORO, M=giro(a, polar(R + 0.1, a, z - 0.3)))
    if bajo:
        for i in range(nervios):
            a = TAU * (i + 0.5) / nervios
            q = c + polar(R * 0.9, a, z - 0.4)
            p = c + polar(tronco_r or 0.4, a, z - pie)
            nervio(m, p, q, 0.42 if R > 7 else 0.28, CANTO if i % 2 else (0.5, 0.34, 0.2))
            viga(m, c + polar(max(ri, R * 0.15), a, z - 0.34), q + Z * 0.06, 0.16, 0.24, col=m.var(OSC))
        if not tronco_r:  # they gather in a turned boss, which a limb of the tree takes
            torno(m, c + Z * (z - pie - 0.9), [(0.05, 0), (0.2, 0.12), (0.34, 0.4), (0.62, 0.6), (0.66, 1.1), (0.5, 1.3)], 14, COLOR, CANTO)
            torno(m, c + Z * (z - pie - 0.2), [(0.68, 0), (0.74, 0.06), (0.74, 0.16), (0.68, 0.22)], 14, METAL, ORO)
            barra(m, c + Z * (z - pie - 1.25), c + Z * (z - pie - 0.88), redondo(0.1, 6), CIAN, (1, 1, 1), r1=0.6, testa=False)
        if tronco_r:
            with m.con(Matrix.Translation(c)):
                anillo(m, [(tronco_r - 0.1, z - pie + 0.3), (tronco_r + 0.22, z - pie + 0.3), (tronco_r + 0.22, z - pie - 0.35), (tronco_r - 0.1, z - pie - 0.35)], 24, METAL, ORO, nivel=(0, 1))
                anillo(m, [(tronco_r + 0.2, z - pie + 0.08), (tronco_r + 0.26, z - pie), (tronco_r + 0.2, z - pie - 0.1)], 24, CIAN, (1, 1, 1), nivel=(0, 1))
    tapa = lambda p: any(en_senda(p, s, 0.05) is not None for s in SENDAS) or any(en_piso(p, o, -0.15) for o in CUBIERTAS if o != k)
    borde = round(TAU * R / 0.45)
    circ = [c + polar(R - 0.12, TAU * i / borde, z + PISO_M) for i in range(borde)]
    ini = next((i for i, p in enumerate(circ) if tapa(p)), 0)
    circ = circ[ini:] + circ[:ini] + [circ[ini]]
    for run in tramos_libres(circ, tapa):
        pretil(m, run, 3)
    if ri:
        pretil(m, [c + polar(ri + 0.25, TAU * i / 60, z + PISO_M) for i in range(61)], 99)
    if corte:
        r0, r1, a0, a1 = corte
        arc = [c + polar(r1 + 0.1, RAD(a0 + (a1 - a0) * i / 24), z + PISO_M) for i in range(25)]
        arc += [c + polar(r1 + (r0 - r1) * i / 6, RAD(a1 if en_senda(c + polar(7.1, RAD(a0), z), "entrada", 0, 0.6) else a0), z + PISO_M) for i in range(7)]
        for run in tramos_libres(arc, lambda p: any(en_senda(p, s, 0.0, 0.35) is not None for s in SENDAS)):
            pretil(m, run, 99)
    huecos = [math.atan2(p.y - y, p.x - x) for p in circ[::2] if tapa(p)]
    vergel_claro(m, c, R, z, huecos, verde)


def vergel_claro(m, c, R, z, huecos, k):
    """The green in bunches, as on the original: the cream rim shows between them."""
    n = round(R * 0.95 * k)
    for i in range(n):
        a = TAU * (i + m.rng.uniform(0.1, 0.9)) / n
        ancho = m.rng.uniform(0.8, 2.0) / R
        for j in range(round(R * ancho * 9)):
            b = a + m.rng.uniform(-ancho, ancho)
            luz = m.rng.uniform(0.65, 1.0)
            ramo(m, c + polar(R + m.rng.uniform(0.05, 0.4), b, z + m.rng.uniform(-0.8, 0.25)), polar(1, b, 0.5), m.rng.uniform(0.5, 0.9), (luz, luz, luz * 0.9), FOLLAJE if j % 3 == 0 else HIEDRA)
        if i % 2:
            e = m.rng.uniform(0.5, 0.95)
            mata(m, c + polar(R + 0.15, a, z - 0.3), (e, e, e * 1.15), 12, 0.75)
        ramo(m, c + polar(R + 0.3, a, z - 0.6), polar(1, a, 0.3), 2.0, mat=HIEDRA, nivel=(1, 2))
        for j in range(round(R * ancho * 2.2) + 1):
            b = a + m.rng.uniform(-ancho, ancho) * 0.8
            colgante(m, c + polar(R + 0.22, b, z - 0.3), m.rng.uniform(0.9, 2.4) ** 2, 0.66, polar(1, b))


def senda(m, s, verde=0.6, desde_tronco=None):
    """A way: boards (or treads) across, cream stringers, its railings where no deck takes over, brackets to the trunk."""
    pts, ancho, peldanos = SENDAS[s]
    L = [0.0]
    for a, b in zip(pts, pts[1:]):
        L.append(L[-1] + (b - a).length)

    def en(d):
        d = min(max(d, 0), L[-1])
        i = min(next((i for i in range(len(L) - 1) if L[i + 1] >= d), len(L) - 2), len(L) - 2)
        return pts[i].lerp(pts[i + 1], (d - L[i]) / max(1e-6, L[i + 1] - L[i]))

    def lado(d):
        u = (en(d + 0.3) - en(d - 0.3)).to_2d().normalized()
        return Vector((-u.y, u.x, 0))

    paso = 0.34 if peldanos else 0.42
    n = round(L[-1] / paso)
    for i in range(n):
        d = (i + 0.5) * paso
        p, o, q0, q1 = en(d), lado(d), lado(d - paso / 2), lado(d + paso / 2)
        a, b = en(d - paso * 0.48), en(d + paso * 0.48)
        if peldanos:
            a, b = Vector((a.x, a.y, p.z)), Vector((b.x, b.y, p.z))
        h, w = Z * PISO_M, ancho / 2 - 0.06
        vs = [a - q0 * w + h, b - q1 * w + h, b + q1 * w + h, a + q0 * w + h]
        vs += [v - Z * 0.07 for v in vs]
        u = m.rng.random()
        cara = [(u, 0), (u + paso, 0), (u + paso, ancho), (u, ancho)]
        m.add(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3)], MADERA, m.var(), [cara, cara[::-1], [(0, 0), (0.07, 0), (0.07, 0.4), (0, 0.4)], [(0, 0), (0.07, 0), (0.07, 0.4), (0, 0.4)]], nivel=(0, 1))
    k = max(3, round(L[-1] / 0.9))
    D = [L[-1] * i / k for i in range(k + 1)]
    for a, b in zip(D[::3], D[3::3] + ([D[-1]] if k % 3 else [])):  # from afar, plain strips
        w = ancho / 2
        m.add([en(a) - lado(a) * w, en(b) - lado(b) * w, en(b) + lado(b) * w, en(a) + lado(a) * w], [(0, 1, 2, 3)], MADERA, (0.95, 0.85, 0.7), fija=True, nivel=(2,))
    for lad in (-1, 1):
        borde = [en(d) + lado(d) * (lad * (ancho / 2 + 0.02)) for d in D]
        tapado = lambda p: any(en_piso(p, o, -0.1, 0.45) for o in CUBIERTAS) or any(o != s and en_senda(p, o, -0.1, 0.45) is not None for o in SENDAS)
        for a, b in zip(borde, borde[1:]):
            viga(m, a - Z * 0.14, b - Z * 0.14, 0.16, 0.44, mat=COLOR, col=CANTO, testa=False)
        viga_oro = [p + Z * 0.02 for p in borde]
        for run in tramos_libres([p + Z * PISO_M for p in borde], tapado):
            pretil(m, run, 4)
        for i in range(round(L[-1] * 0.5 * verde)):
            d = m.rng.random() * L[-1]
            if d > 3 and en(d).z > 5:
                colgante(m, en(d) + lado(d) * (lad * (ancho / 2 + 0.12)) - Z * 0.2, m.rng.uniform(0.7, 2.0) ** 1.5, 0.42, lado(d) * lad)
    for d in D[::4]:  # the joists' ends
        viga(m, en(d) - lado(d) * (ancho / 2) - Z * 0.2, en(d) + lado(d) * (ancho / 2) - Z * 0.2, 0.14, 0.2, col=m.var(OSC))
    if desde_tronco:
        for d in D[::5]:
            p = en(d)
            if p.z < 2.2:
                continue
            a = math.atan2(p.y, p.x)
            r = math.hypot(p.x, p.y)
            rt = radio_tronco(p.z - 2.2)
            nervio(m, polar(rt - 0.1, a, max(0.3, p.z - 2.0 - 0.18 * r)), polar(r + ancho * 0.3, a, p.z - 0.35), 0.32, (0.5, 0.34, 0.2))


def radio_tronco(z, cual="centro"):
    P = TRONCOS[cual]
    for (_, _, z0, r0), (_, _, z1, r1) in zip(P, P[1:]):
        if z <= z1:
            return r0 + (r1 - r0) * max(0, (z - z0) / (z1 - z0))
    return P[-1][3]


def pendon_verde(m, p, a, ancho=1.9, alto=5.4):
    """The long green banner with the gold leaf, hung under a rim."""
    p = Vector(p) + polar(0.34, a)
    viga(m, p + polar(ancho * 0.66, a + math.pi / 2, 0.04), p - polar(ancho * 0.66, a + math.pi / 2, -0.04), 0.1, 0.1, mat=METAL, col=ORO, testa=False)
    estandarte(m, p, a, ancho, alto, PENDON)


# ── The roofs: glass domes and tents ─────────────────────────────────────────────────────────────────────────────────


def cupula(m, R, z, h, n=16, aros=4, puertas=(), abierta=None, tela=None, techo=0.0, marco=ORO, plena=0.8, aguja=True):
    """A glass dome on a floor at z: n curved ribs, hoops, a pane in each cell. puertas, the plan angles (moved to the
    middle of their bay) of its doorways; abierta (from, to), the bays left without glass or hoops; tela (from, to), those
    of canvas; techo, how far its ribs stop short of the axis."""
    g = TAU / n
    alto = lambda t: h * math.sin(t * math.pi / 2)
    ancho = lambda t: techo + (R - techo) * max(0.0, math.cos(t * math.pi / 2)) ** plena
    P = lambda a, t: polar(ancho(t), a, z + alto(t))
    dentro_de = lambda i, lim: lim is not None and (((i + 0.5) * g - RAD(lim[0])) % TAU) < RAD(lim[1] - lim[0])
    puerta = {int((a % TAU) / g) for a in puertas}
    T = [0, 0.18, 0.36, 0.54, 0.72, 0.87, 0.97]
    tp = next(t for t in (x / 100 for x in range(1, 100)) if alto(t) > 2.7)
    Tf = sorted({*T, tp} - ({min(T[1:], key=lambda t: abs(t - tp))} if puerta else {-1})) if puerta else T
    b = len(m.nivel)
    for i in range(n):
        for t0, t1 in zip(Tf, Tf[1:]):
            if (i in puerta and t1 <= tp + 1e-6) or dentro_de(i, abierta):
                continue
            esq = lambda a, t: P(a, t)
            if dentro_de(i, tela) and t0 >= 0.3:
                medio = [(i * g, t0), ((i + 0.5) * g, t0), ((i + 1) * g, t0), ((i + 1) * g, t1), ((i + 0.5) * g, t1), (i * g, t1)]
                vs = [esq(a, t) * 1.0 for a, t in medio]
                m.add(vs, [(0, 1, 4, 5), (1, 2, 3, 4)], TELA, m.var(CREMA_T, 0.04), [[(a * R, t * h) for a, t in (medio[0], medio[1], medio[4], medio[5])], [(a * R, t * h) for a, t in (medio[1], medio[2], medio[3], medio[4])]], liso=True, fija=True)
            else:
                m.add([esq(i * g, t0), esq((i + 1) * g, t0), esq((i + 1) * g, t1), esq(i * g, t1)], [(0, 1, 2, 3)], VIDRIO, m.var((0.8, 0.96, 0.95), 0.12), fija=True)
    nivelar(m, b, (0, 1, 2))
    b = len(m.nivel)
    for i in range(n):
        tubo(m, [P(i * g, t) for t in T] + [Vector((0, 0, z + h)) + polar(techo, i * g)], 0.085 if R > 5 else 0.06, METAL, 4, col=marco)
    nivelar(m, b, (0, 1, 2))
    b = len(m.nivel)
    for t in [0.02] + [T[1 + j * 5 // max(1, aros)] for j in range(aros)]:
        for i in range(n):
            if (i in puerta and alto(t) < 2.6) or dentro_de(i, abierta):
                continue
            viga(m, P(i * g, t), P((i + 1) * g, t), 0.08, 0.1, mat=METAL, col=marco, testa=False)
    nivelar(m, b, (0, 1))
    for i in puerta:  # the doorway's frame
        for s in (0, 1):
            viga(m, P((i + s) * g, 0), P((i + s) * g, tp), 0.16, 0.16, mat=COLOR, col=MARFIL, testa=False)
        viga(m, P(i * g, tp), P((i + 1) * g, tp), 0.16, 0.2, mat=COLOR, col=MARFIL, testa=False)
    if aguja:
        barra(m, (0, 0, z + h - 0.1), (0, 0, z + h + 0.35), redondo(max(0.34, techo + 0.1), 8), METAL, ORO, r1=0.5, testa=False)
        barra(m, (0, 0, z + h + 0.35), (0, 0, z + h + 0.8), redondo(0.16, 6), CIAN, (1, 1, 1), testa=False)
        barra(m, (0, 0, z + h + 0.8), (0, 0, z + h + 1.6), redondo(0.16, 6), CIAN, (0.85, 1, 1), r1=0.05, testa=False)


def carpa(m, rc, z, alero, punta, n=8, vuelo=1.6, crema=(), a0=0.0):
    """The sheet's laboratory tent: cream posts that branch into arches, the canvas from its peak down to eaves that
    arch between the posts; green bays with cream seams, and the bays of crema all cream."""
    g = TAU / n
    R = rc + vuelo

    def P(i, s, t):
        """Bay i, s across it (0..1), t from the peak (0) to the eaves (1)."""
        a = a0 + (i + s) * g
        arco_ = math.sin(math.pi * s)
        r = R * t * (1 - 0.07 * arco_ * t)
        k = z + punta - (punta - alero) * t ** 0.72 - 0.35 * math.sin(math.pi * t) + 0.75 * arco_ * t ** 4
        return polar(r, a, k)

    S, T = (0, 0.16, 0.36, 0.5, 0.64, 0.84, 1), (0.015, 0.2, 0.42, 0.66, 0.86, 1)
    b = len(m.nivel)
    for i in range(n):
        for s0, s1 in zip(S, S[1:]):
            col = VERDE if (s0 < 0.1 or s1 > 0.9) and i not in crema else CREMA_T
            m.add([P(i, s, t) for t in T for s in (s0, s1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(len(T) - 1)], TELA, m.var(col, 0.05),
                  [[(s0 * 4, T[j] * 8), (s1 * 4, T[j] * 8), (s1 * 4, T[j + 1] * 8), (s0 * 4, T[j + 1] * 8)] for j in range(len(T) - 1)], liso=True, fija=True)
    nivelar(m, b, (0, 1, 2))
    b = len(m.nivel)
    for i in range(n):
        for s0, s1 in zip(S, S[1:]):
            m.add([P(i, s, t) - Z * 0.07 for t in T[1:] for s in (s0, s1)], [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(len(T) - 2)], CALIDA, m.var((1.0, 0.86, 0.66), 0.06),  # inside, the sheets' wooden ceiling
                  [[(T[j + 1] * R, s0 * 8), (T[j + 2] * R, s0 * 8), (T[j + 2] * R, s1 * 8), (T[j + 1] * R, s1 * 8)] for j in range(len(T) - 2)], liso=True, fija=True)
    nivelar(m, b, (0, 1))
    for i in range(n):
        tubo(m, [P(i, 0, t) + Z * 0.04 for t in T], 0.08, METAL, 4, col=ORO)
        tubo(m, [P(i, 0, t) - Z * 0.14 for t in T], 0.13, METAL, 6, col=ORO)  # the ribs one sees from inside
        tubo(m, [P(i, 0.5, t) - Z * 0.12 for t in T[1:]], 0.08, METAL, 4, col=ORO)
        tubo(m, [P(i, 0, t) - Z * 0.36 for t in T[1:]], 0.2, MADERA, 6, col=(0.95, 0.72, 0.42))  # the great curved timber ribs
        for s in (0.25, 0.75):  # and the gilded arches between them
            tubo(m, [P(i, s, t) - Z * 0.16 for t in T[2:]], 0.06, METAL, 4, col=ORO)
        for t in (T[2], T[4]):
            lampara_cian(m, P(i, 0, t) - Z * 0.55, 0.35)
        for t in (T[2], T[3]):
            tubo(m, [P(i, s, t) - Z * 0.1 for s in S], 0.07, METAL, 4, col=ORO)
        lampara_cian(m, P(i, 0.5, 0.9) - Z * 1.6, 0.6)
        tubo(m, [P(i, s, 1) for s in S], 0.07, COLOR, 4, col=MARFIL)
        p = polar(rc, a0 + i * g, z)
        tope = P(i, 0, rc / R)
        barra(m, p, p + Z * (alero - 1.7), redondo(0.24, 8), COLOR, MARFIL, r1=0.7, testa=False)
        barra(m, p, p + Z * 0.35, redondo(0.36, 8), METAL, ORO, r1=0.8, testa=False)
        q = p + Z * (alero - 1.75)
        viga(m, q, Vector((p.x, p.y, tope.z - 0.05)), 0.2, 0.2, mat=COLOR, col=MARFIL, testa=False)
        for s in (0.34, -0.34):  # the branches that make the arches
            e = P(i if s > 0 else (i - 1) % n, s if s > 0 else 1 + s, 0.95)
            nervio(m, q, e - Z * 0.06, 0.2, MARFIL, 0.25)
        nervio(m, q, P(i, 0, 1) - Z * 0.05, 0.2, MARFIL, 0.3)
    barra(m, (0, 0, z + punta - 0.35), (0, 0, z + punta + 0.5), redondo(0.22, 8), METAL, ORO, r1=0.4, testa=False)
    barra(m, (0, 0, z + punta + 0.5), (0, 0, z + punta + 1.3), redondo(0.12, 6), CIAN, (1, 1, 1), r1=0.1, testa=False)


def vela(m, p, a, e=3.4, alto=2.9, abajo=0.0):
    """A shade sail on its leaning mast: a canvas with four corners, two high and two low."""
    p = Vector(p)
    mastil = p + Z * (alto + 1.5)
    barra(m, p, mastil, redondo(0.085, 6), COLOR, MARFIL, r1=0.6, testa=False)
    lampara_cian(m, mastil - Z * 1.0, 0.8)
    esq = [p + polar(0.15, a, alto + 1.2), p + polar(e * 0.75, a + 0.8, alto - 0.1), p + polar(e * 1.15, a, alto + 0.25), p + polar(e * 0.75, a - 0.8, alto - 0.1)]
    n, vs, fs, uvs = 5, [], [], []
    for i in range(n + 1):
        for j in range(n + 1):
            u, v = i / n, j / n
            uu, vv = u + 0.16 * math.sin(math.pi * v) * (0.5 - u) * 2, v + 0.16 * math.sin(math.pi * u) * (0.5 - v) * 2  # its hems pull in
            q = esq[0] * ((1 - uu) * (1 - vv)) + esq[1] * (uu * (1 - vv)) + esq[2] * (uu * vv) + esq[3] * ((1 - uu) * vv)
            vs.append(q - Z * 0.35 * math.sin(math.pi * u) * math.sin(math.pi * v))
    for i in range(n):
        for j in range(n):
            fs.append((i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1))
            uvs.append([(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)])
    m.add(vs, fs, TELA, CREMA_T, uvs, liso=True, fija=True, nivel=(0, 1, 2))
    for q in esq[1::2]:
        barra(m, Vector((q.x, q.y, p.z)), q + Z * 0.2, redondo(0.06, 6), COLOR, MARFIL, testa=False)


# ── The living trees ─────────────────────────────────────────────────────────────────────────────────────────────────


def sitio_tronco(cual, z):
    P = TRONCOS[cual]
    for (x0, y0, z0, r0), (x1, y1, z1, r1) in zip(P, P[1:]):
        if z <= z1:
            t = max(0, (z - z0) / (z1 - z0))
            return Vector((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z)), r0 + (r1 - r0) * t
    return Vector((*P[-1][:2], z)), P[-1][3]


def arbol_vivo(m, cual, copas, brazos=(), libre=None, hiedra=1.0, raiz=1.0):
    """One of the three great figs: its fluted trunk along TRONCOS, buttress roots (none in the sector libre, where the
    ramp lands), the limbs brazos [(height it leaves at, its end, thickness)] that hold the decks, and its crown: copas
    [(centre, radius, flatness)], each on its own limb."""
    P = TRONCOS[cual]
    zs = []
    for a, b in zip(P, P[1:]):
        k = max(1, round((b[2] - a[2]) / 4))
        zs += [a[2] + (b[2] - a[2]) * i / k for i in range(k)]
    zs.append(P[-1][2])
    ejes = [sitio_tronco(cual, z) for z in zs]
    rama(m, [p + Vector((0.25 * math.sin(p.z * 0.21 + P[0][0]), 0.25 * math.cos(p.z * 0.17), 0)) for p, _ in ejes], [r for _, r in ejes], 20, lobulos=7, hondo=0.15, nivel=(0, 1))
    rama(m, [p for p, _ in ejes[::2] + ejes[-1:]], [r for _, r in ejes[::2] + ejes[-1:]], 8, nivel=(2,))
    pie, r0 = sitio_tronco(cual, 1.0)
    n = 13 if cual == "centro" else 10
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.12, 0.12)
        corta = libre and (a - RAD(libre[0])) % TAU < RAD(libre[1] - libre[0])
        L = r0 * (m.rng.uniform(1.55, 1.75) if corta else m.rng.uniform(2.3, 3.0))
        g = r0 * m.rng.uniform(0.2, 0.3)
        sube = r0 * (0.9 if corta else m.rng.uniform(1.3, 2.1)) * raiz
        c = Vector((pie.x, pie.y, 0))
        rama(m, [c + polar(r0 * 0.62, a, sube + 1.6), c + polar(r0 * 1.02, a, sube * 0.5), c + polar(r0 * 1.02 + (L - r0) * 0.4, a + 0.06, sube * 0.14), c + polar(L * 0.82, a + 0.14, -0.1), c + polar(L, a + 0.2, -1.4)], [g * 0.9, g * 1.25, g * 1.0, g * 0.7, g * 0.3], 7)
    tope = P[-1][2]
    for z0, fin, g in brazos:
        p, r = sitio_tronco(cual, z0)
        q = Vector(fin)
        d = (q - p)
        rama(m, [p, p + Vector((d.x * 0.28, d.y * 0.28, d.z * 0.34)), p + Vector((d.x * 0.64, d.y * 0.64, d.z * 0.74)), q], [g * 1.35, g, g * 0.72, g * 0.45], 9)
    for c, R, plano in copas:
        c = Vector(c)
        p, r = sitio_tronco(cual, tope - 1.5 if c.z > tope else c.z - 6)
        d = c - p
        g = r * 0.62
        medio = p + Vector((d.x * 0.55, d.y * 0.55, d.z * 0.42))
        rama(m, [p, p + Vector((d.x * 0.2, d.y * 0.2, d.z * 0.24)), medio, p + Vector((d.x * 0.85, d.y * 0.85, d.z * 0.74)), c - Z * 0.5], [g * 1.5, g * 1.15, g * 0.85, g * 0.6, g * 0.3], 10)
        for j in range(7):
            a = TAU * j / 7 + m.rng.uniform(-0.3, 0.3)
            rama(m, [medio.lerp(c, 0.35 + 0.08 * j % 0.5), c + polar(R * 0.45, a, -R * plano * 0.55), c + polar(R * 0.8, a + 0.1, -R * plano * 0.1)], [g * 0.5, g * 0.34, g * 0.12], 6, nivel=(0, 1))
        R *= 1.28
        copa(m, c, (R, R, R * plano), round(32 * R), 2.2)
        for j in range(round(R * 1.6)):
            colgante(m, c + polar(R * m.rng.uniform(0.6, 0.95), m.rng.random() * TAU, -R * plano * 0.4), m.rng.uniform(1.5, 5.0), 0.6)
    # The ivy in patches up the trunk, the ferns and flowers at its foot.
    for i in range(round(tope * r0 * 1.5 * hiedra)):
        z, a = tope * m.rng.random(), TAU * m.rng.random()
        p, r = sitio_tronco(cual, z)
        if noise.noise(Vector((math.cos(a) * 1.4 + p.x, math.sin(a) * 1.4, z * 0.13))) < -0.04:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, p + polar(r * 1.12 + m.rng.uniform(0, 0.2), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(0.8, 1.5), (luz, luz, luz * 0.9), FOLLAJE if m.rng.random() < 0.35 else HIEDRA, (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(2.4 * r0)):
        a = TAU * (i + m.rng.random()) / round(2.4 * r0)
        if libre and (a - RAD(libre[0])) % TAU < RAD(libre[1] - libre[0]):
            continue
        q = Vector((pie.x, pie.y, 0)) + polar(r0 * m.rng.uniform(1.9, 2.6), a)
        e = m.rng.uniform(0.5, 1.3)
        roca(m, q - Z * 0.2, (e * 1.2, e, e * 0.8), 300 + i + round(pie.x), a)
        helecho(m, q + polar(e + 0.5, a + 0.6), m.rng.uniform(1.1, 1.7), a)
        for j in range(7):
            ramo(m, q + polar(m.rng.uniform(0.8, 1.5), a + j, m.rng.uniform(0.15, 0.7)), polar(0.7, a + j, 0.8), 0.9, mat=FLORES if j % 2 else FOLLAJE, nivel=(0, 1) if j < 4 else (0,))
    for i in range(round(11 * r0)):
        a, q = TAU * m.rng.random(), r0 * m.rng.uniform(1.4, 2.7)
        if libre and (a - RAD(libre[0])) % TAU < RAD(libre[1] - libre[0]):
            continue
        for j in range(5):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, Vector((pie.x, pie.y, 0)) + polar(q + m.rng.uniform(-0.6, 0.6), a + m.rng.uniform(-0.2, 0.2), m.rng.uniform(0.2, 1.0)), polar(0.8, a, 0.7), 1.4, (luz, luz, luz * 0.9), FLORES if i % 3 == 0 and j > 2 else FOLLAJE, (0, 1, 2) if j < 2 else (0,))


# ── The building, group by group ─────────────────────────────────────────────────────────────────────────────────────


def en_c(k):
    x, y, _, z, _ = CUBIERTAS[k]
    return Matrix.Translation((x, y, z + PISO_M))


def g_centro(m):
    """The central tree with the ramps that wind up it."""
    z5, z6 = H(50), H(56)
    arbol_vivo(m, "centro", copas=[((-13, 13, H(61)), 9.5, 0.42), ((-21, 8.5, H(59)), 8.5, 0.42), ((-15, 2.5, H(63)), 7.0, 0.4), ((-5, 18, H(62)), 7.0, 0.42)],
               brazos=[(H(46), (9.5, 8, z6 - 0.8), 1.0), (H(47), (-5, 9.5, z6 - 0.8), 1.0), (H(47), (4.5, -1.5, z6 - 0.8), 0.9), (H(47), (3, 14, z6 - 0.8), 0.9), (H(42), (-11.5, 8, z5 - 0.6), 0.8), (H(36), (11, 3, H(44) - 0.7), 0.9), (H(36), (9, 8, H(44) - 0.7), 0.7),
                       (H(37), (16.6, 4.9, H(44) - 4.4), 0.9), (H(42), (-8.7, 5.4, H(50) - 3.8), 0.6), (H(40), (-6.3, -4.0, H(45) - 3.0), 0.5), (H(45), (5.3, -5.1, H(50) - 3.0), 0.5), (H(24), (8.3, -8.3, H(31) - 3.4), 0.6)],
               libre=(-150, -20), raiz=0.6)
    portico(m, (-1.5, -24.6, 0), 0.0)
    for s, v in (("entrada", 0.3), ("espiral", 0.5), ("subida", 0.5), ("ronda", 0.7), ("paseo", 1.2), ("a-estudio", 0.7), ("galeria", 0.6)):
        senda(m, s, v, desde_tronco=s not in ("galeria",))


def portico(m, p, a, w=16.0, d=8.0, h=5.0):
    """Sheet 07's gate («Acceso desde el terreno»): a golden pavilion of pointed arches under a swept canvas roof whose
    eaves curl up at the corners, glazed gables ribbed in gold, the atom banner under the front gable, lamps and beds.
    Its front faces the local -y."""
    W, D, alto = w / 2 + 1.4, d / 2 + 1.0, 4.4
    nu, nv = 10, 8

    def techo(x, y):
        u, v = min(1.0, abs(x) / W), max(-1.0, min(1.0, y / D))
        z = h - 0.2 + alto * (1 - u) ** 1.8  # concave: steep at the ridge, flat to the eave
        z += 1.5 * max(0.0, (u - 0.7) / 0.3) ** 2.2  # the eave curls up at its tip
        return z + 0.8 * abs(v) ** 3 * u ** 1.5  # and more at the corners

    with m.con(giro(a, p)):
        for s in (-1, 1):  # the canvas, its cream lining under it, gold on its edges
            P = lambda i, j, dz=0.0: (s * W * i / nu, D * (2 * j / nv - 1), techo(s * W * i / nu, D * (2 * j / nv - 1)) + dz)
            for i in range(nu):
                for j in range(nv):
                    q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]
                    q = q if s > 0 else q[::-1]
                    uv = [[(0, 0), (0.4, 0), (0.4, 0.4), (0, 0.4)]]
                    m.add(q, [(0, 1, 2, 3)], TELA, CREMA_T, uv, liso=True, fija=True, nivel=(0, 1, 2))
                    q = [P(i, j, -0.08), P(i + 1, j, -0.08), P(i + 1, j + 1, -0.08), P(i, j + 1, -0.08)]
                    m.add(q[::-1] if s > 0 else q, [(0, 1, 2, 3)], COLOR, (0.96, 0.84, 0.58), uv, liso=True, fija=True, nivel=(0, 1))
            tubo(m, [P(nu, j) for j in range(nv + 1)], 0.14, METAL, 6, col=ORO)
            for j in (0, nv):
                tubo(m, [P(i, j) for i in range(nu + 1)], 0.17, METAL, 6, col=ORO)
                tubo(m, [P(i, j, -0.55) for i in range(nu + 1)], 0.09, METAL, 6, col=ORO)
                for i in range(nu):  # the gilded fascia board along the gable
                    m.add([P(i, j), P(i + 1, j), P(i + 1, j, -0.55), P(i, j, -0.55)], [(0, 1, 2, 3)], COLOR, CANTO, liso=True, fija=True, nivel=(0, 1, 2))
            for j in (0, nv):  # the curled tips
                c = Vector(P(nu, j))
                tubo(m, [c + Vector((s * 0.55 * k, (j / nv * 2 - 1) * 0.4 * k, 0.55 * k * k)) for k in (0, 0.5, 1, 1.5, 2)], 0.12, METAL, 6, col=ORO)
        tubo(m, [(0, D * (2 * j / nv - 1), techo(0, 0) + 0.05) for j in range(nv + 1)], 0.13, METAL, 6, col=ORO)
        for sy in (-1, 1):
            tubo(m, [(0, sy * (D + 0.4 * k), techo(0, 0) + 0.05 + 0.3 * k * k) for k in (0, 0.6, 1.2, 1.8)], 0.12, METAL, 6, col=ORO)
            y = sy * d / 2
            n = 8  # the glazed gable over the front and back beams, its gold ribs
            xs = [w / 2 * (2 * i / n - 1) for i in range(n + 1)]
            for x0, x1 in zip(xs, xs[1:]):
                m.add([(x0, y, h), (x1, y, h), (x1, y, techo(x1, y) - 0.12), (x0, y, techo(x0, y) - 0.12)], [(0, 1, 2, 3)], VIDRIO, (0.8, 0.96, 0.95), fija=True, nivel=(0, 1, 2))
            for x in xs[1:-1]:
                viga(m, (x, y, h), (x, y, techo(x, y) - 0.1), 0.08, 0.08, mat=METAL, col=ORO, testa=False)
            tubo(m, [(x, y, techo(x, y) - 0.1) for x in xs], 0.07, METAL, 6, col=ORO)
            cols = [-w / 2, -w / 6, w / 6, w / 2]
            for x in cols:  # the posts, on their feet, with a lamp near the top
                q = Vector((x, y, 0))
                barra(m, q, q + Z * h, redondo(0.22, 8), METAL, ORO, r1=0.8, testa=False)
                barra(m, q, q + Z * 0.45, redondo(0.34, 8), METAL, ORO, r1=0.8, testa=False)
                lampara_cian(m, q + Vector((0, -sy * 0.3, h - 1.0)), 0.8)
            viga(m, (-w / 2 - 0.3, y, h), (w / 2 + 0.3, y, h), 0.22, 0.3, mat=METAL, col=ORO, testa=False)
            for x0, x1 in zip(cols, cols[1:]):  # pointed arches between them
                tubo(m, [(x0 + (x1 - x0) * t, y, h - 1.9 + 1.85 * (1 - abs(2 * t - 1) ** 1.6)) for t in (i / 12 for i in range(13))], 0.17, METAL, 6, col=ORO)
        for sx in (-1, 1):
            x = sx * w / 2
            q = Vector((x, 0, 0))
            barra(m, q, q + Z * h, redondo(0.2, 8), METAL, ORO, r1=0.8, testa=False)
            viga(m, (x, -d / 2, h), (x, d / 2, h), 0.2, 0.28, mat=METAL, col=ORO, testa=False)
            for y0, y1 in ((-d / 2, 0), (0, d / 2)):
                tubo(m, [(x, y0 + (y1 - y0) * t, h - 1.8 + 1.75 * (1 - abs(2 * t - 1) ** 1.6)) for t in (i / 10 for i in range(11))], 0.15, METAL, 6, col=ORO)
            for sy in (-1, 1):
                maceta(m, (sx * (w / 2 + 0.8), sy * (d / 2 + 0.3), 0), 1.7, 26)
            for j in range(6):  # the planted beds beside the way, with rocks
                q = Vector((sx * (w / 2 + 1.6 + 0.5 * (j % 2)), -d / 2 - 1.2 - 1.6 * j, 0))
                helecho(m, q, m.rng.uniform(1.0, 1.5), m.rng.uniform(0, TAU))
                ramo(m, q + Vector((sx * 0.6, 0.3, 0.2)), Vector((sx, 0, 1)), 0.9, mat=FLORES)
                if j % 2:
                    roca(m, q + Vector((sx * 1.3, 0, -0.2)), (0.9, 0.7, 0.6), 700 + j + (sx > 0) * 10, j)
        lampara_cian(m, (0, 0, techo(0, 0) - 1.2), 1.2)
        pendon_verde(m, (0, -d / 2 - 0.15, techo(0, -d / 2) - 0.5), -math.pi / 2, 2.0, 3.6)
        caja(m, (0, 0, 0.0), (w + 0.6, d + 0.6, 0.06), PIEDRA, (0.88, 0.82, 0.7))
        for j in range(5):  # the paved way up to it
            caja(m, (0, -d / 2 - 1.2 - 1.5 * j, 0.0), (w * 0.3, 0.7, 0.06), PIEDRA, m.var((0.86, 0.8, 0.68), 0.05), M=Matrix.Rotation(0.03 * (j % 3), 4, "Z"))
            caja(m, (0, -d / 2 - 1.95 - 1.5 * j, 0.0), (w * 0.3, 0.7, 0.06), PIEDRA, m.var((0.86, 0.8, 0.68), 0.05))
        vela(m, (w / 2 + 2.8, 1.0, 0), RAD(-30), 3.4, 3.4)
        for sx in (-1, 1):  # the flowered beds that flank the path, as in the sheet's foreground
            for j in range(7):
                q = Vector((sx * m.rng.uniform(2.6, 5.2), -d / 2 - 1.5 - 1.1 * j, 0))
                helecho(m, q, m.rng.uniform(0.9, 1.5), m.rng.uniform(0, TAU))
                luz = m.rng.uniform(0.6, 1.0)
                ramo(m, q + Vector((0, 0, 0.1)), Vector((0, 0, 1)), 1.6, (luz, luz, luz * 0.9), FOLLAJE)
                for k in range(2):
                    ramo(m, q + Vector((m.rng.uniform(-0.6, 0.6), m.rng.uniform(-0.5, 0.5), 0.15)), Vector((m.rng.uniform(-0.4, 0.4), -0.3, 1)), m.rng.uniform(0.7, 1.1), mat=FLORES)
                if j in (1, 4):
                    roca(m, q + Vector((sx * 1.2, 0.2, -0.25)), (1.1, 0.8, 0.7), 720 + j + (sx > 0) * 10, j)
            for y in (-d / 2 - 2.0, -d / 2 - 6.0):  # big planters at the path's edge
                maceta(m, (sx * 2.3, y, 0), 2.0, 30)


def g_recepcion(m):
    cubierta_redonda(m, "recepcion", 1.1, 14, 3.9, 5.2)
    for a in (-128, -101, -52, -20, 200, 90):
        pendon_verde(m, polar(14.1, RAD(a), H(18) - 0.55), RAD(a), 1.6, 3.4)
    for a, r, g in ((-156, 10.1, 3.5), (176, 10.3, 2.9), (-24, 10.1, -0.6)):
        vela(m, polar(r, RAD(a), H(18) + PISO_M), g, 3.4, 3.2)
    z, n, rp, ha = H(18) + PISO_M, 12, 13.72, 4.6  # sheet 06: the arcade of cream posts and golden arches round the deck
    for i in range(n):
        t0, t1 = RAD(15 + 30 * i), RAD(45 + 30 * i)
        q = polar(rp, t0, z)
        barra(m, q, q + Z * ha, redondo(0.17, 8), COLOR, MARFIL, r1=0.8, testa=False)
        barra(m, q, q + Z * 0.4, redondo(0.26, 8), METAL, ORO, r1=0.8, testa=False)
        lampara_cian(m, q + polar(0.25, t0 + math.pi, 2.6), 0.7)
        tubo(m, [polar(rp, t0 + (t1 - t0) * k / 10, z + ha - 1.3 + 1.25 * (1 - abs(2 * k / 10 - 1) ** 1.6)) for k in range(11)], 0.1, METAL, 6, col=ORO)
    tubo(m, [polar(rp, TAU * k / 72, z + ha) for k in range(73)], 0.12, COLOR, 6, col=MARFIL)


def g_izquierda(m):
    """The left tree: chemistry's tent and, over and behind it, the biology glasshouse."""
    arbol_vivo(m, "izquierdo", copas=[((-31, 8, A(55.5)), 9.5, 0.42), ((-36, 1, A(52)), 7.0, 0.42), ((-27, 12, A(57.5)), 6.5, 0.42)],
               brazos=[(A(19), (-15, -9, H(28) - 0.7), 0.95), (A(19), (-26, -16, H(28) - 0.7), 0.9), (A(20), (-30, -8, H(28) - 0.7), 0.9), (A(19), (-18, -15.5, H(28) - 0.7), 0.8), (A(21), (-19, -2, H(28) - 0.7), 0.8),
                       (A(34), (-21, 3, H(40) - 0.7), 0.9), (A(35), (-23, 9, H(40) - 0.7), 0.8), (A(33), (-21, -3.5, H(40) - 0.7), 0.8), (A(32), (-19.3, 2.8, H(40) - 4.6), 0.9)], raiz=0.6)
    cubierta_redonda(m, "quimica", 1.2, 12, 0, 5.0)
    cubierta_redonda(m, "biologia", 1.2, 12, 0, 4.2)
    with m.con(en_c("quimica")):
        carpa(m, 9.1, 0, 4.4, 9.2, 8, 1.7, crema=(5,), a0=RAD(22.5))
        fachada(m, 8.75, 0, 4.4, 16, puertas=(RAD(3),), abierta=(105, 145))
    with m.con(en_c("biologia")):
        cupula(m, 7.8, 0, 8.4, 18, 4, puertas=(math.atan2(-1.8, 9.4),), plena=0.72)
    senda(m, "a-quimica", 1.0)
    for k, a in (("quimica", -20), ("quimica", 215), ("biologia", -35)):
        x, y, R, z, _ = CUBIERTAS[k]
        pendon_verde(m, Vector((x, y, 0)) + polar(R + 0.1, RAD(a), z - 0.55), RAD(a))


def g_derecha(m):
    """The right tree: physics and mechanics under the tent, its terrace, and the sail terrace higher up."""
    arbol_vivo(m, "derecho", copas=[((25, 13, A(66)), 9.0, 0.42), ((33, 10, A(63.5)), 7.5, 0.42), ((19.5, 17, A(64)), 6.5, 0.42), ((35.5, 1.5, A(33.5)), 3.6, 0.5)],
               brazos=[(A(21), (18, -8, H(31) - 0.7), 0.95), (A(21), (30, -14, H(31) - 0.7), 0.9), (A(22), (33, -5, H(31) - 0.7), 0.9), (A(21), (22, -14.5, H(31) - 0.7), 0.8), (A(40), (33, 5.5, H(43.4) - 0.6), 0.7), (A(39), (22, 9, H(44) - 0.7), 0.8), (A(38), (17.4, 5.1, H(44) - 4.4), 0.9), (A(39), (33.3, 5.5, H(43.4) - 3.4), 0.6)], raiz=0.6)
    cubierta_redonda(m, "fisica", 1.2, 12, 0, 5.0)
    cubierta_redonda(m, "velas", 1.0, 8, 0, 3.0)
    with m.con(en_c("fisica")):
        carpa(m, 9.1, 0, 4.4, 9.0, 8, 1.7, crema=(5,), a0=RAD(22.5))
        fachada(m, 8.75, 0, 4.4, 16, puertas=(RAD(185),), abierta=(58, 102))
    senda(m, "a-fisica", 1.0)
    senda(m, "a-velas", 0.6)
    z = H(43.4) + PISO_M
    vela(m, (30.9, 6.4, z), 0.9, 3.4, 3.0)
    vela(m, (34.2, 2.6, z), 0.6, 3.2, 2.8)
    for a in (-160, -55):
        pendon_verde(m, Vector((25, -7, 0)) + polar(10.6, RAD(a), H(31) - 0.55), RAD(a))


def g_aula(m):
    """The small open classroom where the ramps meet."""
    cubierta_redonda(m, "aula", 0.9, 8, 0, 3.0)
    for d in (0, -2.2, 2.2):  # held by the trunk
        nervio(m, polar(3.6, RAD(-45 + 6 * d), H(24)), Vector((8.6, -8.6, H(31) - 0.5)) + polar(d, RAD(45)), 0.5, CANTO)
    vela(m, (10.6, -11.4, H(31) + PISO_M), 2.2, 3.3, 2.9)
    for a in (-100, -38):
        pendon_verde(m, Vector((8.6, -8.6, 0)) + polar(4.7, RAD(a), H(31) - 0.55), RAD(a), 1.6, 4.4)


def g_biblioteca(m):
    """The library's glazed hall under its ring terrace and low dome."""
    cubierta_redonda(m, "biblioteca", 1.1, 12, 0, 4.0)
    cubierta_redonda(m, "lucernario", 0.7, 12, 0, 1.2)
    x, y, R, z, _ = CUBIERTAS["biblioteca"]
    with m.con(en_c("biblioteca")):
        fachada(m, 7.9, 0, 5.3, 16, puertas=(math.atan2(-8.8, -4.4), RAD(160), RAD(2)))
        for i in range(10):  # the cream posts that branch out to the terrace's rim
            a = TAU * (i + 0.5) / 10
            p = polar(8.9, a)
            barra(m, p, p + Z * 3.4, redondo(0.24, 8), COLOR, MARFIL, r1=0.75, testa=False)
            barra(m, p, p + Z * 0.35, redondo(0.36, 8), METAL, ORO, r1=0.8, testa=False)
            for q in (polar(10.2, a, 5.5), polar(9.2, a + 0.24, 5.5), polar(9.2, a - 0.24, 5.5)):
                nervio(m, p + Z * 3.3, q, 0.2, MARFIL, 0.3)
    with m.con(en_c("lucernario")):
        cupula(m, 7.5, 0.1, 4.6, 16, 2, plena=0.8)
        # Inside, sheet 13's wooden vault: curved timber ribs under the glass, gilded ones between, a timber hoop.
        V = lambda a, t, k=0.0: polar(7.5 * max(0.0, math.cos(t * math.pi / 2)) ** 0.8 - 0.25 - k, a, 0.1 + 4.6 * math.sin(t * math.pi / 2) - 0.2 - k)
        Tv = [x / 10 for x in range(0, 10)]
        for i in range(16):
            a = TAU * i / 16
            tubo(m, [V(a, t, 0.1) for t in Tv], 0.2, MADERA, 6, col=(0.95, 0.72, 0.42))
            tubo(m, [V(a + TAU / 32, t) for t in Tv[1:]], 0.06, METAL, 4, col=ORO)
            for t in (0.15, 0.55):
                lampara_cian(m, V(a, t, 0.45), 0.3)
        for t in (0.02, 0.45, 0.8):
            tubo(m, [V(TAU * j / 48, t, 0.12) for j in range(49)], 0.14 if t < 0.1 else 0.09, MADERA if t < 0.1 else METAL, 5, col=(0.95, 0.72, 0.42) if t < 0.1 else ORO)
    for s in ("a-lucernario", "al-observatorio"):
        senda(m, s, 0.8)
    for a in (-112, 20):
        pendon_verde(m, Vector((x, y, 0)) + polar(R + 0.1, RAD(a), z - 0.55), RAD(a), 1.8, 4.2)


def fachada(m, R, z, h, n, puertas=(), abierta=None):
    """A ring of glazed bays h tall: timber posts, pointed arches of bronze, glass; a doorway in the bays of puertas, none
    in those between the plan angles abierta (where a trunk goes by)."""
    g = TAU / n
    puerta = {int((a % TAU) / g) for a in puertas}
    for i in range(n):
        if abierta and (RAD(abierta[0]) - g) % TAU <= ((i + 0.5) * g) % TAU <= RAD(abierta[1]) + g:
            continue
        p, q = polar(R, i * g, z), polar(R, (i + 1) * g, z)
        viga(m, p, p + Z * h, 0.24, 0.24, mat=COLOR, col=CANTO)
        viga(m, p + Z * (h - 0.1), q + Z * (h - 0.1), 0.2, 0.3, mat=COLOR, col=CANTO)
        u = (q - p)
        en = lambda s, k: p + u * s + Z * k
        arco_ = [en(s, 2.7 + (h - 3.3) * (1 - abs(2 * s - 1) ** 1.7)) for s in (0, 0.12, 0.3, 0.5, 0.7, 0.88, 1)]
        tubo(m, arco_, 0.05, METAL, 4, col=BRONCE)
        if i in puerta:
            m.add([en(0, 2.7), en(1, 2.7), en(1, h), en(0, h)], [(0, 1, 2, 3)], VIDRIO, (0.8, 0.96, 0.95), fija=True, nivel=(0, 1, 2))
            viga(m, en(0, 2.7), en(1, 2.7), 0.14, 0.18, mat=COLOR, col=MARFIL, testa=False)
            continue
        m.add([en(0, 0), en(1, 0), en(1, h), en(0, h)], [(0, 1, 2, 3)], VIDRIO, m.var((0.8, 0.96, 0.95), 0.1), fija=True, nivel=(0, 1, 2))
        for k in (0.08, 1.0, 2.7):
            viga(m, en(0, k), en(1, k), 0.08, 0.1, mat=METAL, col=BRONCE, testa=False)
        viga(m, en(0.5, 0), en(0.5, h - 0.6), 0.06, 0.07, mat=METAL, col=BRONCE, testa=False)


def g_terrazas(m):
    """The open terraces of study and research."""
    cubierta_redonda(m, "estudio", 0.9, 8, 0, 2.6)
    cubierta_redonda(m, "balcon", 0.9, 8, 0, 2.6)
    cubierta_redonda(m, "investigacion", 1.0, 10, 0, 3.4)
    senda(m, "escalinata", 0.8)
    for k, a in (("investigacion", -110), ("investigacion", 175), ("balcon", -80)):
        x, y, R, z, _ = CUBIERTAS[k]
        pendon_verde(m, Vector((x, y, 0)) + polar(R + 0.1, RAD(a), z - 0.55), RAD(a), 1.5, 4.2)


def telescopio(m, p, a, elev=RAD(27), e=1.5):
    """The great refractor (sheet 16: 6 m long, 1,20 m of lens, its axis 3,20 m up, on its turning base of 2,80 m): a
    silver tube in golden rings, its toothed wheels, its finder; e times its size, as the original draws it."""
    PLATA = (0.62, 0.66, 0.7)
    with m.con(giro(a, p) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(1.4, 0), (1.4, 0.14), (1.28, 0.2), (1.28, 0.3), (1.0, 0.34), (0.86, 0.42), (0.62, 1.1), (0.5, 1.5), (0.64, 1.58), (0.64, 1.74)], 28, METAL, ORO)
        for i in range(16):  # the lit windows of its base
            caja(m, (0, 0, 0), (0.03, 0.22, 0.06), CIAN, (1, 1, 1), M=giro(TAU * i / 16, polar(1.39, TAU * i / 16, 0.07)))
        for i in range(8):
            t = TAU * i / 8
            viga(m, polar(0.84, t, 0.44), polar(0.52, t, 1.48), 0.07, 0.06, mat=METAL, col=BRONCE, testa=False)
        for q in (-1, 1):
            viga(m, (0, q * 0.5, 1.7), (0, q * 0.58, 2.5), 0.42, 0.12, mat=METAL, col=BRONCE, testa=False)
            salas.rueda(m, (0, q * 0.72, 2.4), (0, 1, 0), 0.62, 22, 0.08)
            barra(m, (0, q * 0.5, 2.4), (0, q * 0.82, 2.4), redondo(0.1, 12), METAL, BRONCE, testa=False)
        d = Vector((math.cos(elev), 0, math.sin(elev)))
        c = Vector((0, 0, 2.4))
        torno(m, c, [(0.2, -2.1), (0.25, -1.4), (0.31, -0.2), (0.4, 1.6), (0.48, 3.0), (0.5, 3.4)], 24, METAL, PLATA, eje=d)
        for x0, x1, r in ((-2.5, -2.3, 0.2), (-2.3, -2.0, 0.3), (-1.5, -1.25, 0.34), (-0.25, 0.25, 0.43), (1.5, 1.72, 0.5), (2.95, 3.15, 0.58), (3.15, 3.75, 0.64)):
            torno(m, c, [(r * 0.9, x0), (r, x0 + 0.03), (r, x1 - 0.03), (r * 0.9, x1)], 24, METAL, ORO, eje=d)
        torno(m, c + d * 3.72, [(0.54, 0), (0.5, 0.05), (0.3, 0.09), (0.01, 0.11)], 20, VIDRIO, (0.7, 0.9, 1), eje=d)
        torno(m, c + d * 3.7, [(0.01, 0), (0.55, 0), (0.55, 0.02)], 20, METAL, (0.16, 0.24, 0.36), eje=d)
        n = Vector((-d.z, 0, d.x))  # its finder, over the tube
        torno(m, c + n * 0.62 - d * 1.2, [(0.07, 0), (0.07, 1.3), (0.1, 1.32), (0.1, 1.6)], 12, METAL, ORO, eje=d)
        for x in (-0.9, 0.0):
            viga(m, c + d * x + n * 0.3, c + d * x + n * 0.6, 0.06, 0.06, mat=METAL, col=BRONCE, testa=False)


def g_observatorio(m):
    cubierta_redonda(m, "observatorio", 1.0, 12, 0, 4.6)
    x, y, R, z, _ = CUBIERTAS["observatorio"]
    with m.con(en_c("observatorio")):
        fachada(m, 7.4, 0, 3.0, 20, puertas=(RAD(150),))
        anillo(m, [(7.3, 3.0), (8.5, 3.0), (8.6, 2.75), (7.3, 2.7)], 40, COLOR, CANTO)
        anillo(m, [(8.45, 4.05), (8.62, 4.05), (8.62, 4.15), (8.45, 4.15)], 40, METAL, ORO)
        for i in range(60):
            q = polar(8.53, TAU * i / 60, 3.0)
            torno(m, q, [(0.07, 0), (0.09, 0.2), (0.05, 0.5), (0.08, 0.85), (0.06, 1.05)], 6, COLOR, MARFIL)
        cupula(m, 7.4, 3.0, 8.0, 20, 4, abierta=(-62, -8), techo=0.5, plena=0.78)
        telescopio(m, polar(2.2, RAD(-34)), RAD(-34), RAD(33), 1.6)
        Dh = lambda a, t, k=1.0: polar((0.5 + 6.9 * max(0.0, math.cos(t * math.pi / 2)) ** 0.78) * k + 0.12, RAD(a), 3.0 + 8.0 * math.sin(t * math.pi / 2) * k + 0.1)
        b = len(m.nivel)
        Ts, As = (0.06, 0.25, 0.45, 0.62, 0.78, 0.9, 0.98), (-92, -82, -73, -64)
        for a0, a1 in zip(As, As[1:]):
            for t0, t1 in zip(Ts, Ts[1:]):
                m.add([Dh(a0, t0), Dh(a1, t0), Dh(a1, t1), Dh(a0, t1)], [(0, 1, 2, 3)], COLOR, (0.08, 0.1, 0.22), fija=True)
        nivelar(m, b, (0, 1, 2))
        for a in As:
            tubo(m, [Dh(a, t) * 1.0 + Z * 0.04 for t in Ts], 0.09, METAL, 4, col=ORO)
        for t in Ts[::2]:
            tubo(m, [Dh(a, t) for a in range(-92, -63, 3)], 0.07, METAL, 4, col=ORO)
        # The glazed bowl under the floor.
        n, b = 20, len(m.nivel)
        B = lambda i, t: polar(8.8 * math.cos(t) ** 0.7, TAU * i / n, -0.6 - 3.4 * math.sin(t))
        for i in range(n):
            for t0, t1 in ((0, 0.5), (0.5, 1.0), (1.0, 1.4)):
                m.add([B(i, t0), B(i + 1, t0), B(i + 1, t1), B(i, t1)], [(0, 1, 2, 3)], VIDRIO, (0.25, 0.42, 0.6), fija=True)
            tubo(m, [B(i, t) for t in (0, 0.35, 0.7, 1.05, 1.4)], 0.06, METAL, 4, col=ORO)
        nivelar(m, b, (0, 1, 2))


GRUPOS = {
    "centro": (g_centro, (0, 0, H(26))),
    "recepcion": (g_recepcion, (0, 0, H(18))),
    "izquierda": (g_izquierda, (-21, -3, H(34))),
    "derecha": (g_derecha, (26, -3, H(34))),
    "aula": (g_aula, (8.6, -8.6, H(31))),
    "biblioteca": (g_biblioteca, (17, 5, H(46))),
    "terrazas": (g_terrazas, (-4, 0, H(48))),
    "observatorio": (g_observatorio, (2, 6, H(57))),
}


# The furnished decks of each group, and how high their lamps light the wood.
MUEBLES = {
    "recepcion": ("recepcion",),
    "izquierda": ("quimica", "biologia"),
    "derecha": ("fisica", "velas"),
    "aula": ("aula",),
    "biblioteca": ("biblioteca", "lucernario"),
    "terrazas": ("estudio", "balcon", "investigacion"),
    "observatorio": ("observatorio",),
}
LUCES = {"quimica": 9.0, "biologia": 7.8, "fisica": 9.0, "biblioteca": 7.9, "observatorio": 7.4}
salas.vela = vela


def levantar(grupo, muebles=True):
    m = Malla(grupo, sum(map(ord, grupo)))
    GRUPOS[grupo][0](m)
    for k in MUEBLES.get(grupo, ()) if muebles else ():
        b = len(m.f)
        with m.con(en_c(k)):
            getattr(salas, k)(m)
        print("SALA", k, sum(len(f) - 2 for f in m.f[b:]))
        if k in LUCES:
            x, y, _, z, _ = CUBIERTAS[k]
            iluminar(m, (x, y), LUCES[k], z - 0.1, z + 5.2)
    return m


# ── Where one walks ──────────────────────────────────────────────────────────────────────────────────────────────────


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas, 90)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    L = ["// Generado por tools/blender/centro_intelectual.py al exportar el modelo: no se edita a mano. Metros del plano del modelo (x al",
         "// este, y al norte; la entrada, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         'import type { PlanoEdificio } from "../domain/edificio-arbol";', "", "export const PLANO_ESCUELA = {", f"  celda: {CELDA},", "  pisos: ["]
    for k, (x, y, R, z, ri) in CUBIERTAS.items():
        corte = ""
        if k in CORTES:
            r0, r1, a0, a1 = CORTES[k]
            corte = f", corte: [{num(r0, r1, RAD(a0), RAD(a1))}]"
        dentro = f", dentro: {num(PAREDES[k])}" if k in PAREDES else ""
        L.append(f'    {{ id: "{k}", bx: {num(x)}, by: {num(y)}, r: {num(R)}, z: {num(z + PISO_M)}, hueco: {num(ri)}{corte}{dentro}, ocupado: "{ocupado(P, x, y, R, z, CELDA)}" }},')
    L += ["  ],", "  sendas: ["]
    for s, (pts, ancho, _) in SENDAS.items():
        L.append(f'    {{ id: "{s}", ancho: {num(ancho)}, pts: [{", ".join(f"[{num(p.x, p.y, p.z + (PISO_M if p.z > 0.01 else 0))}]" for p in pts)}] }},')
    RS = 42
    L += ["  ],", f'  suelo: {{ r: {RS}, celda: 0.4, ocupado: "{ocupado(P, 0, 0, RS, 0, 0.4)}" }},', "  troncos: ["]
    for k, r in (("centro", 17.5), ("izquierdo", 10.5), ("derecho", 12)):
        L.append(f"    [{num(*TRONCOS[k][1][:2], r)}], // {k}")
    L += ["  ],", "} as const satisfies PlanoEdificio;", "", "/** Los grupos del modelo y su centro: cada uno elige su nivel de detalle. */", "export const GRUPOS_ESCUELA = ["]
    for g, (_, c) in GRUPOS.items():
        L.append(f'  {{ id: "{g}", bx: {num(c[0])}, by: {num(c[1])}, z: {num(c[2])} }},')
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta))


# ── The sheet's views ────────────────────────────────────────────────────────────────────────────────────────────────

GENERAL, VOLUMEN = "vista-general-1", "01-volumetria"
VISTAS = {
    "iso": (GENERAL, "persp", (0, 0, 1536, 1024), (15.36, 10.24), (0, 0, 39), (-3, -178, 88), 62),
    "frontal": (VOLUMEN, (0, -1, 0), (5, 470, 335, 672), (84, 78), (0, 0, 36)),
    "derecha": (VOLUMEN, (1, 0, 0), (335, 470, 570, 672), (72, 78), (0, 0, 36)),
    "posterior": (VOLUMEN, (0, 1, 0), (570, 470, 866, 672), (84, 78), (0, 0, 36)),
    "izquierda": (VOLUMEN, (-1, 0, 0), (866, 470, 1095, 672), (72, 78), (0, 0, 36)),
    "recepcion": ("06-recepcion", "persp", (182, 48, 706, 390), (15.6, 10.2), (0, -5, H(18) + 1.6), (-7, -27, H(18) + 6.5), 34),
    "quimica": ("09-quimica", "persp", (12, 688, 520, 950), (15.6, 8), (-22, -9, H(28) + 1.5), (-15.2, -13.6, H(28) + 2.4), 19),
    "fisica": ("12-mecanica", "persp", (10, 638, 430, 866), (15.6, 8.5), (25.5, -7, H(31) + 1.5), (17.2, -9.5, H(31) + 2.5), 19),
    "biologia": ("11-biologia", "persp", (711, 56, 1536, 366), (15.6, 6.4), (-19, 3.6, H(40) + 1.4), (-12.6, 1.2, H(40) + 2.4), 19),
    "biblioteca": ("13-biblioteca", "persp", (10, 612, 398, 818), (15.6, 8.4), (17.6, 6, H(44) + 1.4), (13.2, -1.2, H(44) + 2.4), 18),
    "observatorio": ("16-telescopio", "persp", (0, 56, 744, 364), (15.6, 6.5), (3, 5.4, H(56) + 2.2), (-3.4, 9.2, H(56) + 2.3), 18),
    "superior": (VOLUMEN, (0, 0, 1), (28, 758, 318, 968), (83, 60), (0, 3, 0)),
}


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    escena()
    if modo == "exportar":
        mallas = {g: levantar(g) for g in GRUPOS}
        for g, m in mallas.items():
            print("GRUPO", g, *(m.tris(L) for L in range(3)))
        escribir_plano(resto[1], mallas.values())
        nodos = lambda *L: [(f"{g}-{('cerca', 'media', 'lejos')[i]}", m.objeto(L=i)) for g, m in mallas.items() for i in L]
        lejos, cerca = nodos(1, 2), nodos(0)
        # The pictures it shares with the training centre come from that one's file, already in the page.
        comunes = {"madera", "testa", "tallado", "piedra", "musgo", "cuerda", "tela", "hiedra", "flores", "glicina", "corteza", "follaje", "helecho"}
        fotos = escribir_glb(resto[0], lejos, cerca, comunes)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos, fotos | comunes)
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in (resto[2].split(",") if len(resto) > 2 else GRUPOS):
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)), flush=True)
            m.objeto()
        for v in (resto[1].split(",") if len(resto) > 1 else VISTAS):
            hoja, hacia, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            if hacia == "persp":
                foto(ruta, None, c, w, h, 620, ojo[0], ojo[1])
            else:
                foto(ruta, hacia, c, w, h, 620)
            comparar(os.path.join(salida, f"cmp-{v}.jpg"), os.path.join(DIR, hoja + ".jpg"), [(caja_px, ruta)], 620)
            print("VISTA", v, flush=True)
