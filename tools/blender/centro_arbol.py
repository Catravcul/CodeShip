# The savanna's training centre after Berón's ORIGINAL sheet (referencias/centro-entrenamiento/vista-general-1.jpg: 72 x 65 x
# 48 m): the open central platform with the great pavilion rising behind it and the towers round it, all held up by living
# trees with timber supports, over the tallest acacia (20 m), green on every roof and rim. The numbered sheets' pieces
# (rooms, roofs, bridges, stairs, fittings) come from centro_entrenamiento.py.
#
#   blender -b --factory-startup --python tools/blender/centro_arbol.py -- exportar public/modelos/centro-entrenamiento.glb.gz src/modules/lengai/data/centro-plano.ts
#   ... -- vistas <out dir> [iso,frontal,lateral,superior,...]   (renders under the sheet's own views)
#
# Plan: metres, x east, y north, the way up at the south (-y); 0 is the plain under the platform's middle.
import base64
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import centro_entrenamiento
from centro_entrenamiento import *

centro_entrenamiento.MUSGO_DESDE = -0.5  # greener roofs than the numbered sheets'

LAMINA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "centro-entrenamiento", "vista-general-1.jpg")
PISO_M = 0.05  # the boards over a deck's z
ALTO_PLANTA = 5.4

# id: (x, y, radius, height of the deck). Measured on the sheet's «Planta Superior» (13,25 px/m, drawn at 0,88 so that the
# decks fill its 72 x 65 m); the heights, on its «Vista Frontal», raised so that the lowest deck clears the acacias.
CUBIERTAS = {
    "plataforma": (0.0, 0.0, 13.2, 25.0),
    "torre": (0.0, 23.9, 9.6, 25.0),
    "yoga": (-26.0, 16.2, 8.6, 27.0),
    "gimnasio": (-26.2, -12.8, 9.4, 24.0),
    "marciales": (30.0, -25.0, 7.6, 24.0),
    "observacion": (30.0, 26.0, 6.4, 27.0),
    "tatami": (19.6, 0.0, 5.3, 25.0),
    "este": (31.2, 0.0, 5.1, 26.4),
    "acceso": (0.0, -26.4, 7.2, 25.0),
    "jardin": (16.4, 18.4, 5.2, 26.0),
    "deposito": (16.1, -14.0, 5.0, 24.4),
}
# The upper floors: (the deck under them, radius, height).
ALTAS = {"meditacion": ("torre", 9.6, 25.0 + ALTO_PLANTA), "descanso": ("torre", 9.6, 25.0 + 2 * ALTO_PLANTA), "terraza": ("torre", 4.9, 43.6), "mirador": ("observacion", 5.2, 27.0 + ALTO_PLANTA),
         "yogaAlto": ("yoga", 6.4, 27.0 + ALTO_PLANTA),
         "discoGimnasio": ("gimnasio", 9.3, 29.0), "discoMarciales": ("marciales", 7.5, 29.0)}
PUENTES = [("plataforma", "torre", 3.0), ("plataforma", "yoga", 1.7), ("plataforma", "gimnasio", 1.7), ("plataforma", "tatami", 2.4), ("plataforma", "acceso", 2.4), ("plataforma", "jardin", 1.7),
           ("plataforma", "deposito", 1.7), ("torre", "yoga", 1.5), ("jardin", "observacion", 1.5), ("deposito", "marciales", 1.5), ("tatami", "este", 1.8),
           ("observacion", "este", 1.5), ("este", "marciales", 1.5), ("acceso", "marciales", 1.5), 
           # The second storey of bridges: from the tower's top gallery down to the side towers' upper floors.
           ("descanso", "mirador", 1.8), ("descanso", "yogaAlto", 1.8), ("torre", "observacion", 1.5)]


def nivel(k):
    """A floor's centre, radius and height, whichever it is."""
    if k in CUBIERTAS:
        return CUBIERTAS[k]
    b, R, z = ALTAS[k]
    return (*CUBIERTAS[b][:2], R, z)


# The winding stairs: (deck, inner and outer radius, from, to, turns, plan angle where they end, and for those that stand
# outside the rim: how far from the deck's middle and at which plan angle).
HELICES = {
    "acceso": ("acceso", 1.7, 3.9, -2.4, 25.0, 5.5, math.pi / 2),
    "torre": ("torre", 1.35, 3.2, 25.0, 25.0 + 2 * ALTO_PLANTA, 2.0, -math.pi / 2),
    "observacion": ("observacion", 0.5, 2.2, 27.0, 27.0 + ALTO_PLANTA, 1.0, math.atan2(-7.6, -13.6)),
    "yoga": ("yoga", 0.5, 2.2, 27.0, 27.0 + ALTO_PLANTA, 1.0, math.atan2(7.7, 26.0)),
    "gimnasio": ("gimnasio", 0.5, 2.2, 24.0, 29.0, 1.0, 1.502 + math.pi, 11.4, 1.502),
    "marciales": ("marciales", 0.5, 2.2, 24.0, 29.0, 1.0, 0.11 + math.pi, 9.6, 0.11),
}


def rumbos(cual):
    """The plan angles at which a deck's bridges leave it."""
    x, y, *_ = nivel(cual)
    return [math.atan2(nivel(b if a == cual else a)[1] - y, nivel(b if a == cual else a)[0] - x) for a, b, _ in PUENTES if cual in (a, b)]


def extremos(a, b):
    """A bridge's two ends, just inside its decks' rims."""
    A, B = nivel(a), nivel(b)
    p, q = Vector((*A[:2], 0)), Vector((*B[:2], 0))
    u = (q - p).normalized()
    return p + u * (A[2] - 0.1) + Z * A[3], q - u * (B[2] - 0.1) + Z * B[3]


def eje(k):
    """Where a winding stair's post stands."""
    b, *_ = h = HELICES[k]
    return Vector((*CUBIERTAS[b][:2], 0)) + (polar(h[7], h[8]) if len(h) > 7 else Vector())


# ── The living trees and their supports ──────────────────────────────────────────────────────────────────────────────


def raices(m, p, r, n=7):
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.2, 0.2)
        L = r * m.rng.uniform(2.0, 3.0)
        rama(m, [p + polar(r * 0.5, a, 2.6 * r ** 0.5), p + polar(r * 1.0, a, 1.1 * r ** 0.5), p + polar(r * 1.6, a + 0.1, 0.25), p + polar(L, a + 0.25, -1.6)], [r * 0.42, r * 0.4, r * 0.28, r * 0.12], 7)


def vestir(m, eje_, r, H):
    """The ivy that climbs a trunk in great patches, and the thicket at its foot."""
    for i in range(round(r * H * 2.6)):
        z, a = H * m.rng.random() ** 0.85, TAU * m.rng.random()
        c = eje_(z)
        if noise.noise(Vector((math.cos(a) * 1.3 + c.x, math.sin(a) * 1.3 + c.y, z * 0.16))) < -0.14:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, c + polar(r * (1.12 + 0.25 * max(0, 1 - z / 3)) + m.rng.uniform(0, 0.25), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(1.0, 1.9), (luz, luz, luz * 0.9),
             FOLLAJE if m.rng.random() < 0.35 else HIEDRA, (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(9 * r)):
        a, q = TAU * m.rng.random(), r * m.rng.uniform(1.5, 2.9)
        e = m.rng.uniform(0.7, 1.5)
        for j in range(6):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, eje_(0) + polar(q + m.rng.uniform(-0.6, 0.6) * e, a + m.rng.uniform(-0.3, 0.3), e * m.rng.uniform(0.15, 0.85)), polar(0.8, a, 0.7), 1.25 * e, (luz, luz, luz * 0.9), FOLLAJE, (0, 1, 2) if j < 2 else (0,))


def arbol(m, p, r, H, R, ramas=7, fuera=(), hasta=None, horca=0.5, pies=True):
    """A great fig: its buttressed trunk from the ground at p, forking under a deck of radius R at H into limbs that reach
    its rim; fuera, the angles of those that go on past the rim and up, with their crowns; hasta, the height the trunk
    itself goes on to, through the deck."""
    p = Vector(p)
    h = H * horca
    tuerce = lambda z: p + Vector((0.5 * math.sin(z * 0.16 + p.x), 0.5 * math.cos(z * 0.13 + p.y), 0)) * (min(1, z / 6) * max(0, 1 - z / H) * 1.6) + Z * z
    zs = [-2.6, 0, 1.2, 3, 6, 9, h, h + 2.5] + ([H - 4, H, hasta] if hasta else [H - 2])
    rr = [1.5, 1.3, 1.12, 1.0, 0.94, 0.9, 0.9, 0.72] + ([0.62, 0.55, 0.45] if hasta else [0.5])
    rama(m, [tuerce(z) for z in zs], [r * k for k in rr], 16, lobulos=6)
    if pies:
        raices(m, p, r)
    vestir(m, tuerce, r, H - 2)
    for i in range(ramas):
        a = TAU * (i + 0.5 * m.rng.random()) / ramas
        z0 = h + m.rng.uniform(-2.0, 1.2)
        ra = r * m.rng.uniform(0.36, 0.48)
        q = tuerce(z0)
        rama(m, [q, q + polar(R * 0.22, a, (H - z0) * 0.26), q + polar(R * 0.52, a + 0.08, (H - z0) * 0.62), q + polar(R * 0.8, a + 0.1, H - z0 - 0.75)], [ra * 1.25, ra, ra * 0.78, ra * 0.5], 9)
    for a, alto, k in fuera:
        z0 = h + 0.5
        q = tuerce(z0)
        ra = r * 0.4
        c = p + polar(R + 1.9 * k, a, H + alto)
        rama(m, [q, q + polar(R * 0.42, a, (H - z0) * 0.3), p + polar(R + 0.9, a, H - 2.2), p + polar(R + 1.3, a, H + alto * 0.4), c - Z * 0.6], [ra * 1.3, ra * 1.05, ra * 0.8, ra * 0.62, ra * 0.3], 9)
        for j in range(4):
            b = a + TAU * j / 4 + 0.5
            rama(m, [p + polar(R + 1.3, a, H + alto * 0.45), c + polar(1.3 * k, b, 0.4)], [ra * 0.4, ra * 0.14], 6, nivel=(0, 1))
        copa(m, c + Z * 0.5, (3.7 * k, 3.7 * k, 2.1 * k), round(130 * k), 1.7)
        for j in range(round(8 * k)):
            colgante(m, c + polar(2.5 * k, m.rng.random() * TAU, -0.9 * k), m.rng.uniform(1.2, 4.0), 0.5)


def soportes(m, c, R, H, n=8, r=0.3, pie=1.0):
    n, r = round(n * 0.75), r * 1.35
    """What the builders added: tall posts under the rim on their stones, ring beams and crossed braces between them,
    knees to the deck, all lashed."""
    c = Vector(c)
    P = [c + polar(R * 0.82 * pie, TAU * (i + 0.5) / n) for i in range(n)]
    T = [c + polar(R * 0.8, TAU * (i + 0.5) / n, H - 0.55) for i in range(n)]
    niveles = [0.6, 0.84]
    for i in range(n):
        p, t, q, u = P[i], T[i], P[(i + 1) % n], T[(i + 1) % n]
        for k in range(3):
            roca(m, p + polar(0.45, TAU * k / 3 + i, -0.35), (0.95, 0.85, m.rng.uniform(0.8, 1.25)), 900 + 7 * i + k, k + i)
        s = c.x + i
        rama(m, [p - Z * 2.0, p, *(p.lerp(t, f) + Vector((math.sin(s * 3 + f * 5), math.cos(s * 2 + f * 4), 0)) * 0.22 for f in (0.25, 0.5, 0.75)), t], [r * k for k in (1.7, 1.45, 1.15, 1.05, 1.0, 0.95)], 9)
        for k, f in enumerate(niveles):
            a, b = p.lerp(t, f), q.lerp(u, f)
            viga(m, a, b, 0.2, 0.26)
            atado(m, a, t - p, r * 1.12, 3, 0.04, 12, 0.02, 4)
            if k < 1:
                e, g = p.lerp(t, niveles[k + 1]), q.lerp(u, niveles[k + 1])
                (viga(m, a, g, 0.16, 0.2) if (i + k) % 2 else viga(m, b, e, 0.16, 0.2))
        fuera = (t - c).to_2d().to_3d().normalized()
        viga(m, p.lerp(t, 0.86), t + fuera * (R * 0.17) + Z * 0.1, 0.2, 0.24)
        viga(m, p.lerp(t, 0.86), t - fuera * (R * 0.2) + Z * 0.1, 0.2, 0.24)
        enredadera(m, p + Z * 0.5, p.lerp(t, 0.95), r * 1.15, 4.5, 0.8, 0.5)


def vergel(m, c, R, z, huecos=(), k=1.0, lado=1.7):
    """A rim as green as the sheet's: bushes and flowers along it, long vines down from it."""
    c = Vector(c)
    libre = lambda a: all(abs((a - h + math.pi) % TAU - math.pi) > (lado / 2 + 0.5) / R for h in huecos)
    n = round(R * 4.2 * k)
    for i in range(n):
        a = TAU * (i + m.rng.random()) / n
        colgante(m, c + polar(R + 0.2, a, z - 0.15), m.rng.uniform(0.8, 2.5) ** 2, 0.66, polar(1, a))
        if libre(a):
            e = m.rng.uniform(0.45, 0.95)
            mata(m, c + polar(R + 0.25, a, z - 0.35), (e, e, e * 1.1), 10, 0.7)
            if i % 3 == 0:
                for j in range(5):
                    ramo(m, c + polar(R + m.rng.uniform(0, 0.4), a + m.rng.uniform(-0.05, 0.05), z + m.rng.uniform(0.1, 0.5)), polar(1, a, 0.8), 0.45, mat=FLORES)
        if i % 4 == 0:
            for f in (0.25, 0.6):  # the same green from afar
                ramo(m, c + polar(R + 0.25, a, z - 1.6 * f), polar(1, a, 0.3), 1.5, mat=HIEDRA, nivel=(1, 2))


def anillo_verde(m, c, R, z, n=20):
    """The planted ring under a deck (the sheet's second tier): a narrow gallery of earth and ferns between the posts."""
    c = Vector(c)
    with m.con(Matrix.Translation(c)):
        aro(m, z, R, 0.5, 0.4, n)
        for i in range(n):
            a = TAU * (i + 0.5) / n
            for j in range(9):
                luz = m.rng.uniform(0.55, 1.0)
                ramo(m, polar(R + m.rng.uniform(-0.7, 0.9), a + m.rng.uniform(-0.5, 0.5) * TAU / n, z + m.rng.uniform(-0.3, 1.1)), polar(1, a, 0.6), m.rng.uniform(0.9, 1.5), (luz, luz, luz * 0.9),
                     FOLLAJE if j % 2 else HIEDRA, (0, 1, 2) if j < 3 else (0,))
            for j in range(2):
                colgante(m, polar(R + 0.2, a + m.rng.uniform(-0.1, 0.1), z), m.rng.uniform(1.0, 6.5), 0.7, polar(1, a))


def pendon(m, p, a, ancho=1.7, alto=5.2):
    """A long banner with its lotus, hung by its yard."""
    p = Vector(p) + polar(0.3, a)  # clear of the rim's vines
    viga(m, p + polar(ancho * 0.7, a + math.pi / 2, 0.05), p - polar(ancho * 0.7, a + math.pi / 2, -0.05), 0.12, 0.12)
    estandarte(m, p, a, ancho, alto)


# ── The decks ────────────────────────────────────────────────────────────────────────────────────────────────────────


def en(cual, giro_=0.0):
    x, y, _, z = CUBIERTAS[cual]
    return giro(giro_, (x, y, z))


def brocal(m, r, z, a, abre=0.42, n=12):
    """The railing round a stair's well, open where the stair meets the floor (plan angle a)."""
    baranda(m, [polar(r, a + abre + (TAU - 2 * abre) * i / n, z) for i in range(n + 1)], 1.05, postes=(0, n))


def plataforma(m):
    x, y, R, z = CUBIERTAS["plataforma"]
    arbol(m, (0, 0, 0), 2.3, z, R, 8, horca=0.46)
    for i in range(5):
        a = TAU * i / 5 + 0.75
        q = polar(8.0, a)
        arbol(m, q, 0.95, z, 5.0, 4, horca=0.6)
    soportes(m, (0, 0, 0), R, z, 10, 0.34)
    anillo_verde(m, (0, 0, 0), R * 0.86, z - 4.2, 26)
    h = rumbos("plataforma")
    tablero(m, R, z, disco=0.72, n_vigas=32, hueco=[(a, 0) for a in h], postes=36, verde=1.5, lado=2.4)
    emblema(m, z + 0.066, 5.4)
    vergel(m, (0, 0, 0), R, z, h, 1.0, 2.6)
    for a in (-math.pi / 2 - 0.5, -math.pi / 2 + 0.5, math.pi + 0.05, -0.28):
        pendon(m, polar(R + 0.45, a, z - 0.7), a, 2.1, 7.4)
    for i in range(14):  # the lanterns and the striking posts of the rim
        a = TAU * (i + 0.5) / 14
        if all(abs((a - b + math.pi) % TAU - math.pi) > 0.2 for b in h):
            q = polar(R - 1.0, a, z)
            if i % 3 == 0:
                poste_entreno(m, q)
            elif i % 3 == 1:
                maceta(m, q, 1.7, 30)
            else:
                baliza(m, q, 1.5)


def torre(m):
    """The great pavilion behind the platform: changing rooms, the meditation hall, the rest floor, the upper terrace."""
    x, y, R, z = CUBIERTAS["torre"]
    c = Vector((x, y, 0))
    frente = -math.pi / 2
    arbol(m, c, 2.2, z, R, 7, hasta=z + 2 * ALTO_PLANTA + 3.4, horca=0.48, fuera=((1.1, 5.0, 1.25), (2.4, 8.0, 1.1)))
    for a in (0.3, 2.0, 3.6):
        arbol(m, c + polar(6.2, a), 0.85, z, 4.6, 4, horca=0.6)
    soportes(m, c, R, z, 10, 0.32)
    anillo_verde(m, c, R * 0.88, z - 4.2)
    h = rumbos("torre")
    with m.con(Matrix.Translation(c)):
        with m.con(Matrix.Translation((0, 0, z))):
            helicoidal(m, 2 * ALTO_PLANTA, 3.2, 2.0, frente, 1.35, abre=(0.5, 0.5))
        for i in range(3):
            zi = z + i * ALTO_PLANTA
            sale = (h, rumbos("meditacion"), rumbos("descanso"))[i]
            tablero(m, R, zi, n_vigas=20, hueco=[(a, 0) for a in sale], postes=20, verde=1.2, lado=2.4, r_int=0.9 if i == 0 else 3.35)
            vergel(m, (0, 0, 0), R, zi, sale, 0.8, 2.6)
            if i:
                brocal(m, 3.32, zi, frente)
            pabellon(m, R, zi, n=10, alto=ALTO_PLANTA - 0.5 if i < 2 else 4.8, accesos=(frente,), verde=0.5, banderas=False, hacer_tablero=False, techo=False, centro=False)
            acogedor(m, R * 0.84, zi, ALTO_PLANTA - 0.5 if i < 2 else 4.8, 10, sale + [frente], (4.3, 7.0) if i else None)
        # Ground floor of the tower: the changing rooms (sheet 13).
        for s in (-1, 1):
            b = math.pi / 2 - s * 0.95
            taquillas(m, polar(8.0, b, z + PISO_M), b + math.pi, 6, 2)
            banco_vestuario(m, polar(6.3, b, z + PISO_M), b + math.pi / 2)
            placa_puerta(m, polar(7.6, b, z + 2.6), b + math.pi, "vestuarios", "Vestuario A" if s < 0 else "Vestuario B", 1.2)
            b = math.pi / 2 - s * 0.33
            ducha(m, polar(7.6, b, z + PISO_M), b + math.pi, 3)
            b = math.pi / 2 - s * 1.55
            lavabos(m, polar(7.6, b, z + PISO_M), b + math.pi, 2)
            b = -math.pi / 2 + s * 0.95
            bano(m, polar(6.2, b, z + PISO_M), s > 0)
            maceta(m, polar(8.2, -math.pi / 2 + s * 0.42, z + PISO_M), 1.4)
        # The meditation hall.
        zi = z + ALTO_PLANTA + PISO_M
        for i in range(12):
            a = frente + TAU * (i + 0.5) / 12
            if abs((a - math.pi / 2 + math.pi) % TAU - math.pi) > 0.35:
                esterilla_en(m, a, 5.6, zi, i % 3)
        with m.con(Matrix.Translation((0, 7.2, zi)) @ Matrix.Scale(1.3, 4)):
            altar(m, (0, 0, 0), -math.pi / 2)
        # The rest floor.
        zi += ALTO_PLANTA
        for i in range(5):
            a = frente + TAU * (i + 0.5) / 5
            tumbona(m, polar(6.0, a, zi), a + math.pi / 2)
            maceta(m, polar(7.6, a + TAU / 10, zi), 1.3)
        fuente(m, (0, 7.2, zi), -math.pi / 2)
        # The roof: the wide skirt, cut off flat by the terrace, its low tent and the spire at 48 m.
        z3 = z + 2 * ALTO_PLANTA + 4.8
        f = Faldon(R * 1.14, 4.6, z3, 3.0, 10, alza=0.0, hueco=1.0, estrella=0.0)  # straight slopes, as the sheet's
        tejado(m, f, "vegetal", 0.5, 1.3)
        aleros(m, f, R * 1.14, 10, 1.6, True)
        _, _, Rt, zt = nivel("terraza")
        tablero(m, Rt, zt, n_vigas=12, postes=14, verde=1.6)
        vergel(m, (0, 0, 0), Rt, zt, (), 1.0)
        for i in range(10):  # the corner posts that stand up from the terrace's and the roof's rims
            a = f.a0 + TAU * i / 10
            poste(m, polar(Rt - 0.1, a, zt), 1.75, 0.24)
            q = f.punto(i, 1, 0, 0.2)
            barra(m, q, q + Z * 1.2, redondo(0.13, 8), r1=0.35, testa=False)
        barra(m, (0, 0, zt), (0, 0, zt + 0.75), redondo(3.5, 10), testa=False)
        tejado(m, Faldon(3.9, 0.3, zt + 0.7, 1.2, 10, alza=0.0, hueco=1.0, estrella=0.0), "vegetal", 0.4, 1.2)
        barra(m, (0, 0, zt + 1.9), (0, 0, zt + 4.4), redondo(0.17, 8), r1=0.2, testa=False)
        remate(m, zt + 1.85, 1.2)
        emblema_luz(m, (0, -R * 1.17, z3 + 1.7), frente, 5.2)
        for s in (-1, 1):  # what holds it
            viga(m, (s * 1.3, -R * 1.17, z3 + 1.9), (s * 1.0, -R * 0.75, z3 + 1.6), 0.16, 0.18)
        # The banners that fall down the tower: the great one from the eaves, pairs from the top gallery all round.
        pendon(m, (0, -R * 1.17, z3 - 0.95), frente, 2.6, 8.6)
        for a in (frente - 0.62, frente + 0.62, math.pi / 2 - 0.5, math.pi / 2 + 0.5):
            pendon(m, polar(R + 0.5, a, z + 2 * ALTO_PLANTA - 0.45), a, 2.1, 7.4)
        for a in (math.pi / 2 - 0.5, math.pi / 2 + 0.5):
            pendon(m, polar(R + 0.5, a, z - 0.7), a, 2.1, 7.4)


def esterilla_en(m, a, r, z, cojin):
    with m.con(Matrix.Translation((0, 0, z - 0.05))):
        esterilla(m, a, r, cojin)


# ── What makes a floor cosy: lamps, garlands, curtains, a rug, and the wood that takes their light ─────────────────────

ALTO_SALA = {"yoga": 4.7, "gimnasio": 4.5, "marciales": 4.5}


def lampara(m, p, r, largo):
    """A paper lantern glowing on its cord."""
    p = Vector(p)
    tubo(m, [p + Z * r, p + Z * (r + largo)], 0.015, METAL, 4, col=HIERRO)
    bola(m, p, r, 10, 6, mat=LUZ, col=(1, 1, 1))
    for s in (-1, 1):
        barra(m, p + Z * (s * r * 0.9), p + Z * (s * r * 1.08), redondo(r * 0.36, 8), MADERA, OSC, testa=False)


def acogedor(m, rc, z, alto, n, pasos, alfombra):
    """Dresses a room whose n posts stand at rc: hanging lamps, a string of lights from post to post, curtains gathered in
    every other bay that no bridge needs, a rug (its radii); its wood then shines warm (iluminar)."""
    k = max(4, round(rc * 0.75))
    for i in range(k):
        lampara(m, polar(rc * 0.66, TAU * (i + 0.5) / k, z + alto - 1.05), 0.3, 0.75)
    for i in range(n):
        a = TAU * i / n
        p, q = polar(rc - 0.15, a - math.pi / n, z + alto - 0.75), polar(rc - 0.15, a + math.pi / n, z + alto - 0.75)
        cae = [p.lerp(q, t / 8) - Z * (1.6 * (t / 8) * (1 - t / 8)) for t in range(9)]
        tubo(m, cae, 0.012, CUERDA, 4)
        for c in cae[1:-1]:
            bola(m, c - Z * 0.07, 0.065, 6, 3, mat=LUZ, col=(1, 1, 1))
        if i % 2 == 0 and all(abs((a - b + math.pi) % TAU - math.pi) > math.pi / n + 0.12 for b in pasos):
            with m.con(giro(a + math.pi / 2, polar((rc - 0.02) * math.cos(math.pi / n), a, z + PISO_M))):
                cortina(m, 2 * rc * math.sin(math.pi / n) - 0.45, alto - 0.75)
    if alfombra:
        r0, r1 = alfombra
        for a0, a1, col, dz in ((r0, r1, (0.62, 0.2, 0.12), 0.02), (r0 + 0.18, r0 + 0.34, (0.94, 0.8, 0.5), 0.026), (r1 - 0.34, r1 - 0.18, (0.94, 0.8, 0.5), 0.026)):
            for i in range(40):
                t, u = TAU * i / 40, TAU * (i + 1) / 40
                m.add([polar(a0, t, z + PISO_M + dz), polar(a1, t, z + PISO_M + dz), polar(a1, u, z + PISO_M + dz), polar(a0, u, z + PISO_M + dz)], [(0, 1, 2, 3)], TELA, col, fija=True, nivel=(0, 1))


def iluminar(m, c, r, z0, z1):
    """The wood inside a lit room becomes the warm one."""
    for i, f in enumerate(m.f):
        if m.mat[i] == MADERA:
            p = sum((m.v[j] for j in f), Vector()) / len(f)
            if z0 < p.z < z1 and math.hypot(p.x - c[0], p.y - c[1]) < r:
                m.mat[i] = CALIDA


# The rooms that get it: the floor one stands on, how far out, how far up.
LUCES = {"torre": [("torre", 0.92, 2 * ALTO_PLANTA + 6.0)], "yoga": [("yoga", 0.9, 4.9), ("yogaAlto", 0.9, 5.2)], "gimnasio": [("gimnasio", 0.9, 4.7)],
         "marciales": [("marciales", 0.9, 4.7)], "observacion": [("observacion", 0.82, ALTO_PLANTA - 0.3), ("mirador", 0.9, 5.2)], "este": [("este", 0.9, 5.2)]}


def emblema_luz(m, p, a, d):
    """The lit medallion on the great roof: the glowing lotus on its disc of dark wood, ringed in gold."""
    p = Vector(p)
    barra(m, p - polar(0.1, a), p + polar(0.02, a), redondo(d * 0.5, 24), MADERA, (0.5, 0.36, 0.26), testa=False)
    for i in range(20):
        t, u = TAU * i / 20, TAU * (i + 1) / 20
        g = lambda v: p + polar(math.cos(v) * d * 0.52, a + math.pi / 2, math.sin(v) * d * 0.52)
        viga(m, g(t), g(u), 0.2, 0.3, mat=COLOR, col=(0.86, 0.6, 0.26), testa=False)
        g = lambda v: p + polar(0.05, a) + polar(math.cos(v) * d * 0.455, a + math.pi / 2, math.sin(v) * d * 0.455)
        viga(m, g(t), g(u), 0.07, 0.07, mat=LUZ, col=(1, 1, 1), testa=False)
    emblema3d(m, p + polar(0.12, a) - Z * d * 0.04, a, d * 0.72, LUZ, (1, 1, 1))


def yoga_alto(m, c):
    """Yoga's upper floor: a skirt of roof over the room below, the winding stair up its middle, the kiosk with cushions."""
    _, _, R, z = CUBIERTAS["yoga"]
    _, _, R1, z1 = nivel("yogaAlto")
    _, _, r1, _, _, v, a1, *_ = HELICES["yoga"]
    h = rumbos("yogaAlto")
    with m.con(Matrix.Translation(c)):
        f = Faldon(R * 1.08, R1 - 0.3, z + ALTO_SALA["yoga"] + 0.05, 0.62, 12, alza=0.2, hueco=1.0, estrella=0.04)
        tejado(m, f, "vegetal", 0.5, 1.2)
        aleros(m, f, R * 1.08, 12, 1.2, False)
        tronco(m, (0, 0, z - 0.4), (0, 0, z1 + 4.6), 0.42, 0.34, 12)
        with m.con(Matrix.Translation((0, 0, z))):
            helicoidal(m, z1 - z, r1, v, a1 - TAU * v, 0.5, abre=(0.5, 0.5))
        tablero(m, R1, z1, hueco=[(a, 0) for a in h], postes=14, verde=1.3, r_int=2.35)
        brocal(m, 2.32, z1, a1, 0.5, 8)
        with m.con(giro(h[0])):
            acogedor(m, R1 * 0.84, z1, 4.3, 8, [0.0], (3.1, 5.0))
            pabellon(m, R1, z1, n=8, alto=4.3, accesos=(0.0,), verde=0.8, hacer_tablero=False, centro=False, alto_cub=4.6, glicinas=False, forma="redonda")
            for i in range(6):
                esterilla_en(m, math.pi + (i - 2.5) * 0.62, 4.0, z1 + PISO_M, i % 3)
    vergel(m, c, R1, z1, h, 0.9)


def salon(m, cual, alto_cub, fuera, n_soportes=8, disco=None):
    """One of the three great rooms on its tree, turned so that its way in faces the platform."""
    x, y, R, z = CUBIERTAS[cual]
    c = Vector((x, y, 0))
    arbol(m, c, 2.0, z, R, 7, horca=0.5, fuera=fuera)
    for i in range(3):
        a = TAU * i / 3 + 0.4 + x
        arbol(m, c + polar(R * 0.62, a), 0.75, z, R * 0.45, 4, horca=0.62)
    soportes(m, c, R, z, n_soportes, 0.28)
    anillo_verde(m, c, R * 0.86, z - 4.0)
    h = rumbos(cual)
    g = h[0] + math.pi / 2
    subida = [HELICES[cual][8]] if disco else []
    with m.con(giro(g, c)):
        sala(m, cual, R, z, accesos=[a - g for a in h + subida], tronco_abajo=False, verde=1.35, alto_cub=alto_cub, tipo="vegetal", techo=not disco and cual != "yoga", alto=ALTO_SALA[cual])
        acogedor(m, R * 0.84, z, ALTO_SALA[cual], 8 if cual == "marciales" else 12, [a - g for a in h + subida], None)
    vergel(m, c, R, z, h + subida, 1.0)
    if cual == "yoga":  # the west tower's upper floor, the twin of the observation tower's
        yoga_alto(m, c)
    if disco:  # the sheet's open practice disc on top, and the winding stair that climbs to it past the rim
        _, _, R1, z1 = nivel(disco)
        _, r0, r1, _, _, v, a1, *_ = HELICES[cual]
        q = eje(cual)
        arbol(m, q, 0.7, z - 0.2, 2.4, 4, horca=0.7)
        with m.con(Matrix.Translation(q)):
            tronco(m, (0, 0, z - 1.5), (0, 0, z1 + 1.3), 0.42, 0.3, 12)
            farolillo(m, (0, 0, z1 + 1.3), 1.6)
            with m.con(Matrix.Translation((0, 0, z))):
                helicoidal(m, z1 - z, r1, v, a1 - TAU * v, 0.5, abre=(0.5, 0.5))
        with m.con(Matrix.Translation(c)):
            tablero(m, R1, z1, n_vigas=20, hueco=[(a, 0) for a in subida], postes=20, verde=1.4)
            emblema(m, z1 + 0.066, R1 * 0.3)
            for i in range(10):
                a = subida[0] + TAU * (i + 0.5) / 10
                (muneco(m, polar(R1 * 0.74, a, z1 + PISO_M), a + math.pi) if i % 3 == 1 else poste_entreno(m, polar(R1 * 0.74, a, z1 + PISO_M)) if i % 3 else maceta(m, polar(R1 * 0.86, a, z1 + PISO_M), 1.7, 30))
        vergel(m, c, R1, z1, subida, 1.2)
    a = math.atan2(y, x)
    pendon(m, c + polar(R + 0.45, a, z - 0.7), a)
    pendon(m, c + polar(R + 0.45, -math.pi / 2 + (0.35 if x < 0 else -0.35), z - 0.7), -math.pi / 2 + (0.35 if x < 0 else -0.35))


def observacion(m):
    """The observation tower: two floors round a winding stair, and the open east deck with its tatami."""
    x, y, R, z = CUBIERTAS["observacion"]
    c = Vector((x, y, 0))
    arbol(m, c, 1.7, z, R, 6, horca=0.5, fuera=((0.5, 3.0, 1.1), (2.0, 5.0, 1.0)))
    soportes(m, c, R, z, 8, 0.26)
    anillo_verde(m, c, R * 0.86, z - 4.0, 14)
    h = rumbos("observacion")
    _, r0, r1, _, _, v, a1, *_ = HELICES["observacion"]
    with m.con(Matrix.Translation(c)):
        tronco(m, (0, 0, z - 0.4), (0, 0, z + 2 * ALTO_PLANTA - 0.7), 0.42, 0.34, 12)
        with m.con(Matrix.Translation((0, 0, z))):
            helicoidal(m, ALTO_PLANTA, r1, v, a1 - TAU * v, 0.5, abre=(0.5, 0.5))
        tablero(m, R, z, hueco=[(a, 0) for a in h], postes=14, verde=1.3)
        pabellon(m, R, z, n=8, alto=ALTO_PLANTA - 0.5, R_col=4.9, accesos=(h[0],), verde=0.5, banderas=False, hacer_tablero=False, techo=False, centro=False)
        tablero(m, 5.2, z + ALTO_PLANTA, hueco=[(a, 0) for a in rumbos("mirador")], postes=12, verde=1.3, r_int=2.35)
        brocal(m, 2.32, z + ALTO_PLANTA, a1, 0.5, 8)
        acogedor(m, 4.9, z, ALTO_PLANTA - 0.5, 8, h, None)
        acogedor(m, 5.2 * 0.84, z + ALTO_PLANTA, 4.3, 8, rumbos("mirador"), None)
        pabellon(m, 5.2, z + ALTO_PLANTA, n=8, alto=4.3, accesos=(h[0],), verde=0.8, hacer_tablero=False, centro=False, alto_cub=4.4, glicinas=False, forma="redonda")
        for i in range(4):
            a = h[0] + TAU * (i + 0.5) / 4
            banco(m, polar(3.8, a, z + ALTO_PLANTA + PISO_M), a + math.pi / 2, 1.5, tela=(0.36, 0.46, 0.24))
            maceta(m, polar(5.6, a, z + PISO_M), 1.3)
    vergel(m, c, R, z, h, 1.0)
    vergel(m, c, 5.2, z + ALTO_PLANTA, rumbos("mirador"), 0.8)
    pendon(m, c + polar(R + 0.45, 0.75, z - 0.7), 0.75)


def este(m):
    """The east: the open deck with the tatami and the posts, and the small covered lookout past it."""
    for cual, fuera in (("tatami", ((1.2, 2.5, 0.9),)), ("este", ((0.6, 3.0, 1.0), (-0.7, 2.5, 0.9)))):
        x, y, R, z = CUBIERTAS[cual]
        c = Vector((x, y, 0))
        arbol(m, c, 1.45, z, R, 6, horca=0.52, fuera=fuera)
        soportes(m, c, R, z, 6, 0.24)
        h = rumbos(cual)
        with m.con(Matrix.Translation(c)):
            tablero(m, R, z, hueco=[(a, 0) for a in h], postes=12, verde=1.3, lado=2.0)
            if cual == "tatami":
                tatami(m, z + PISO_M, 4.0)
                for a in (0.8, 2.35, -0.8, -2.35):
                    muneco(m, polar(4.0, a, z + PISO_M), a + math.pi) if a > 0 else saco(m, polar(4.2, a, z + PISO_M), a + math.pi)
            else:
                acogedor(m, R * 0.84, z, 4.3, 8, h, None)
                pabellon(m, R, z, n=8, alto=4.3, accesos=(h[0],), verde=1.0, hacer_tablero=False, banderas=False, alto_cub=3.8, glicinas=False, forma="redonda")
                emblema(m, z + 0.066, 1.3)
                for a in (0.45, -0.45):
                    banco(m, polar(3.3, a, z + PISO_M), a + math.pi / 2, 1.5, tela=(0.5, 0.2, 0.08))
        vergel(m, c, R, z, h, 1.0, 2.2)


def acceso(m):
    """The main way in: the stair that winds up the south tree, its deck, and the yard at its foot."""
    x, y, R, z = CUBIERTAS["acceso"]
    c = Vector((x, y, 0))
    _, r0, r1, z0, z1, v, a1 = HELICES["acceso"]
    arbol(m, c, 1.6, z, R, 0, hasta=z + 3.5, horca=0.5, pies=False)
    # Its crown over the stair's head, and the limbs out to it.
    for i in range(5):
        a = TAU * i / 5
        rama(m, [c + Z * (z + 2.6), c + polar(1.8, a, z + 4.6), c + polar(3.6, a + 0.15, z + 5.6)], [0.5, 0.34, 0.14], 8)
    copa(m, c + Vector((1.2, -1.0, z + 5.6)), (4.6, 4.6, 1.7), 190, 1.7)
    soportes(m, c, R, z, 8, 0.28)
    h = rumbos("acceso")
    with m.con(Matrix.Translation(c)):
        with m.con(Matrix.Translation((0, 0, z0))):
            helicoidal(m, z1 - z0, r1, v, a1 - TAU * v, r0, abre=(0.0, 0.5))
        tablero(m, R, z, n_vigas=16, hueco=[(a, 0) for a in h], postes=16, verde=1.4, lado=2.4, r_int=4.05)
        brocal(m, 4.02, z, a1 - 0.2, 0.5)
        for a in (0.0, math.pi, -math.pi / 2):
            banco(m, polar(6.0, a, z + PISO_M), a + math.pi / 2, 1.8, tela=(0.36, 0.46, 0.24))
        senal(m, polar(6.0, 0.95, z + PISO_M), 0.0, (-1, -1, 1, -1, 1))
        # The foot: the signpost, lanterns, the brazier, the cairns and the statue.
        for i in range(6):
            baliza(m, polar(6.0 + 1.3 * (i // 2), -math.pi / 2 + (0.32 if i % 2 else -0.32) / (1 + 0.2 * (i // 2)), 0), 1.3)
        senal(m, (-2.2, -9.6, 0), 0.0, (-1, -1, 1, -1, -1))
        brasero(m, (-4.6, -8.2, 0), 1.3)
        gimnasta(m, (7.4, -8.6, 0), -math.pi / 2, 1.4)
        hito(m, (-6.6, -8.8, 0), 1.3)
    vergel(m, c, R, z, h, 1.0, 2.6)
    for s in (-1, 1):
        pendon(m, c + polar(R + 0.45, -math.pi / 2 + s * 0.5, z - 0.7), -math.pi / 2 + s * 0.5)


def huertos(m):
    """The planted terraces on the way to the towers: the garden (north-east) and the store with its water (south-east)."""
    for cual, fuera in (("jardin", ((-0.9, 2.6, 1.0),)), ("deposito", ((-2.2, 2.2, 0.9), (0.6, 3.0, 1.0)))):
        x, y, R, z = CUBIERTAS[cual]
        c = Vector((x, y, 0))
        arbol(m, c, 1.5, z, R, 6, horca=0.52, fuera=fuera)
        soportes(m, c, R, z, 6, 0.24)
        h = rumbos(cual)
        with m.con(Matrix.Translation(c)):
            tablero(m, R, z, hueco=[(a, 0) for a in h], postes=12, verde=1.6)
            libres = [a for a in (TAU * i / 8 for i in range(8)) if all(abs((a - b + math.pi) % TAU - math.pi) > 0.55 for b in h)]
            for i, a in enumerate(libres):
                q = polar(3.9, a, z + PISO_M)
                if cual == "jardin" or i % 2:
                    jardinera(m, q, a + math.pi, w=1.6, d=0.6)
                else:
                    barril(m, q, 0.55, 1.15, a=a + math.pi)
            if cual == "jardin":
                fuente(m, (0, 0, z + PISO_M), h[0])
            else:
                estante_pesas(m, polar(1.4, h[0] + math.pi / 2, z + PISO_M), h[0] - math.pi / 2)
                barril(m, polar(1.5, h[0] - math.pi / 2, z + PISO_M), 0.6, 1.2, tapa=False)
        vergel(m, c, R, z, h, 1.2)


def pasarelas(m, lista):
    for a, b, w in lista:
        p, q = extremos(a, b)
        puente(m, p, q, w, (q - p).length * CAIDA, 1.6)
        u = (q - p).normalized()
        for i in range(round((q - p).length * 1.3)):  # longer vines, and the same from afar
            t, s = m.rng.random(), m.rng.choice((-1, 1))
            o = Vector((-u.y, u.x, 0)) * (s * (w / 2 + 0.1))
            colgante(m, p.lerp(q, t) + o - Z * ((q - p).length * CAIDA * 4 * t * (1 - t)), m.rng.uniform(0.8, 2.6), 0.4, o)


CAIDA = 0.03

# What each level-of-detail group holds, by the deck it is centred on.
GRUPOS = {
    "plataforma": [(plataforma, ()), (pasarelas, (PUENTES[:5],))],
    "torre": [(torre, ()), (pasarelas, ([PUENTES[7]],))],
    "yoga": [(salon, ("yoga", 4.6, ((2.2, 4.5, 1.3), (3.4, 3.0, 1.1), (1.2, 5.5, 1.0)))), (pasarelas, ([PUENTES[15]],))],
    "gimnasio": [(salon, ("gimnasio", 4.8, ((3.0, 1.5, 1.3), (3.9, 0.5, 1.1), (4.9, 1.0, 1.0)), 8, "discoGimnasio"))],
    "marciales": [(salon, ("marciales", 4.6, ((-0.75, 1.5, 1.25), (-1.8, 0.6, 1.0)), 8, "discoMarciales")), (pasarelas, ([PUENTES[9], PUENTES[12], PUENTES[13]],))],
    "observacion": [(observacion, ()), (pasarelas, ([PUENTES[8], PUENTES[11], PUENTES[14], PUENTES[16]],))],
    "este": [(este, ()), (pasarelas, ([PUENTES[10]],))],
    "acceso": [(acceso, ())],
    "jardin": [(huertos, ()), (pasarelas, (PUENTES[5:7],))],
}


def levantar(grupo):
    m = Malla(grupo, sum(map(ord, grupo)))
    for hacer, args in GRUPOS[grupo]:
        hacer(m, *args)
    for piso, f, alto in LUCES.get(grupo, ()):
        x, y, R, z = nivel(piso)
        iluminar(m, (x, y), R * f, z, z + alto)
    return m


# ── Where one walks: the plan for the page, read off the finished mesh ───────────────────────────────────────────────

BLANDO = {HIEDRA, FLORES, GLICINA, FOLLAJE, HELECHO, CUERDA, EMBLEMA, ESTANDARTE, LUZ}
CELDA = 0.2


def ocupado(puntos, cx, cy, R, z, celda):
    """The cells of a floor (a square of side 2R) with something solid between knee and head height, as bits."""
    n = math.ceil(2 * R / celda)
    s = puntos[(puntos[:, 2] > z + 0.55) & (puntos[:, 2] < z + 1.55)]
    i, j = np.floor((s[:, 0] - cx + R) / celda).astype(int), np.floor((s[:, 1] - cy + R) / celda).astype(int)
    d = (i >= 0) & (i < n) & (j >= 0) & (j < n)
    g = np.zeros((n, n), np.uint8)
    g[j[d], i[d]] = 1
    return base64.b64encode(np.packbits(g.ravel()).tobytes()).decode()


def puntos_de(mallas):
    """Points all over the hard faces, closer than a cell."""
    out = []
    for m in mallas:
        tri = []
        for f, mat in zip(m.f, m.mat):
            if mat not in BLANDO:
                for k in range(1, len(f) - 1):
                    tri.append((m.v[f[0]], m.v[f[k]], m.v[f[k + 1]]))
        t = np.array(tri, np.float32)
        lado = np.maximum(np.linalg.norm(t[:, 1] - t[:, 0], axis=1), np.maximum(np.linalg.norm(t[:, 2] - t[:, 0], axis=1), np.linalg.norm(t[:, 2] - t[:, 1], axis=1)))
        n = np.clip(np.ceil(lado / 0.12), 1, 260).astype(int)
        for k in np.unique(n):
            q = t[n == k]
            u, v = np.meshgrid(np.arange(k + 1) / k, np.arange(k + 1) / k)
            u, v = u[u + v <= 1 + 1e-6], v[u + v <= 1 + 1e-6]
            for parte in np.array_split(q, max(1, len(q) * len(u) // 4_000_000)):
                p = (parte[:, None, 0] * (1 - u - v)[None, :, None] + parte[:, None, 1] * u[None, :, None] + parte[:, None, 2] * v[None, :, None]).reshape(-1, 3)
                out.append(p[(p[:, 2] < 45)])
    return np.vstack(out)


def escribir_plano(ruta, mallas):
    P = puntos_de(mallas)
    num = lambda *v: ", ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in v)
    pisos = [(k, x, y, R, z, {"acceso": 4.05}.get(k, 0)) for k, (x, y, R, z) in CUBIERTAS.items()]
    pisos += [(k, *nivel(k), {"meditacion": 3.35, "descanso": 3.35, "mirador": 2.35, "yogaAlto": 2.35}.get(k, 0)) for k in ALTAS]
    L = ["// Generado por tools/blender/centro_arbol.py al exportar el modelo: no se edita a mano. Metros del plano del modelo (x al este,",
         "// y al norte; la subida, al sur). `ocupado`: las celdas con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         f"export const CELDA_CENTRO_M = {CELDA};", "",
         "/** Cada piso: su centro, su radio, su altura y el hueco de su escalera. */", "export const PISOS_CENTRO = ["]
    for k, x, y, R, z, r in pisos:
        L.append(f'  {{ id: "{k}", bx: {num(x)}, by: {num(y)}, r: {num(R)}, z: {num(z + PISO_M)}, hueco: {num(r)}, ocupado: "{ocupado(P, x, y, R, z, CELDA)}" }},')
    L += ["] as const;", "", "/** Los puentes: de borde a borde, su ancho y lo que cuelga en medio. */", "export const PUENTES_CENTRO = ["]
    for a, b, w in PUENTES:
        p, q = extremos(a, b)
        L.append(f'  {{ de: "{a}", a: "{b}", p: [{num(p.x, p.y, p.z + PISO_M)}], q: [{num(q.x, q.y, q.z + PISO_M)}], ancho: {num(w)}, cae: {num((q - p).length * CAIDA)} }},')
    L += ["] as const;", "", "/** Las escaleras de caracol: alrededor de qué punto, entre qué radios, de qué altura a cuál, sus vueltas y dónde acaban. */", "export const CARACOLES_CENTRO = ["]
    for k, (b, r0, r1, z0, z1, v, a1, *_) in HELICES.items():
        L.append(f'  {{ id: "{k}", bx: {num(eje(k).x)}, by: {num(eje(k).y)}, r0: {num(r0)}, r1: {num(r1)}, z0: {num(z0)}, z1: {num(z1 + PISO_M)}, vueltas: {num(v)}, fin: {num(a1)} }},')
    RS = 42
    L += ["] as const;", "", "/** El suelo de la llanura bajo el edificio: los troncos, los postes y lo del pie de la escalera. */",
          f'export const SUELO_CENTRO = {{ r: {RS}, celda: 0.4, ocupado: "{ocupado(P, 0, 0, RS, 0, 0.4)}" }} as const;', "",
          "/** Los pies de los árboles y los postes (centro y radio): donde no crece una acacia. */", "export const TRONCOS_CENTRO = ["]
    for k, (x, y, R, z) in CUBIERTAS.items():
        L.append(f"  [{num(x, y, R * 0.82 + 1)}], // {k}")
    L += ["] as const;", ""]
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L))
    print("PLANO", ruta, os.path.getsize(ruta))


# ── The sheet's views ────────────────────────────────────────────────────────────────────────────────────────────────

VISTAS = {
    "iso": ("persp", (70, 0, 750, 512), (6.8, 5.12), (2, 0, 24), (-30, -104, 73), 46),
    "frontal": ("frontal", (775, 45, 1072, 250), (72 * 297 / 283, 48 * 205 / 190 * 1.03), (0, 24.5)),
    "lateral": ("lateral", (1085, 60, 1315, 250), (72, 59), (0, 26)),
    "posterior": ("posterior", (1325, 60, 1528, 250), (72, 59), (0, 26)),
    "superior": ("superior", (795, 278, 1150, 574), (84, 70), (0.5, 0)),
    "plaza": ("persp", (70, 0, 750, 512), (6.8, 5.12), (0, 12, 30), (-9, -15, 29.5), 24),
    "bajo": ("persp", (70, 0, 750, 512), (6.8, 5.12), (0, -4, 20), (-26, -62, 1.7), 26),
    "medita": ("persp", (70, 0, 750, 512), (6.8, 5.12), (0, 30, 31), (-5, 17.5, 31.6), 22),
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
        # Two files: what one sees on arriving, and the close detail, which the page fetches after it.
        fotos = escribir_glb(resto[0], lejos, cerca)
        escribir_glb(resto[0].replace(".glb", "-cerca.glb"), cerca, lejos, fotos)
    elif modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for g in GRUPOS:
            m = levantar(g)
            print("GRUPO", g, *(m.tris(L) for L in range(3)))
            m.objeto()
        for v in (resto[1].split(",") if len(resto) > 1 else VISTAS):
            tipo, caja_px, (w, h), c, *ojo = VISTAS[v]
            ruta = os.path.join(salida, v + ".png")
            if tipo == "persp":
                foto(ruta, None, c, w, h, 620, ojo[0], ojo[1])
            else:
                foto(ruta, EJES[tipo], {"frontal": (c[0], 0, c[1]), "posterior": (c[0], 0, c[1]), "lateral": (0, c[0], c[1]), "superior": (*c, 0)}[tipo], w, h, 620)
            comparar(os.path.join(salida, f"cmp-{v}.jpg"), LAMINA, [(caja_px, ruta)], 620)
            print("VISTA", v)
