# The rooms of the «Centro de Formación Intelectual», furnished after sheets 06 to 16. Each works in its deck's own frame: 0, the
# middle of the floor; angles of the plan. What they must leave free: the ways in, and the places of the Mapa (escuela.ts).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mobiliario_escuela import *

G = math.radians


def sobre(m, p, a):
    """The frame of a thing at p that faces a: for dressing a table from outside it."""
    return en_sitio(m, p, a)


def verdes(m, R, angulos, e=1.1):
    """Pots along a rim."""
    for a in angulos:
        maceta(m, polar(R, G(a)), e * m.rng.uniform(0.85, 1.2), 18)


def faroles(m, r, z, n, a0=0.0, e=0.26, largo=1.0):
    for i in range(n):
        lampara(m, polar(r, a0 + TAU * i / n, z), e, largo)


def mesa_lab(m, r, a, w=2.6, d=0.85, taburetes=2, que=0):
    """A bench against the rim, worked at from inside: flasks and racks, microscopes, or tools."""
    t = G(a)

    def arriba(q):
        if que == 0:
            for i in range(3):
                matraz(q, (-w / 2 + 0.35 + i * w * 0.3, 0.12, 0), 1.0, (0, 1, 2)[i])
            gradilla(q, (w / 2 - 0.35, -0.12, 0))
            libro(q, (0.1, -0.2, 0), 0.4)
        elif que == 1:
            microscopio(q, (-w * 0.28, -0.02, 0), -math.pi / 2, 1.15)
            microscopio(q, (w * 0.24, -0.02, 0), -math.pi / 2, 1.15)
            gradilla(q, (0, 0.2, 0))
            matraz(q, (w / 2 - 0.2, 0.2, 0), 0.9, 1, (0.5, 1.0, 0.5))
            maceta(q, (-w / 2 + 0.25, 0.2, 0), 0.5, 8)
        else:
            for i in range(3):
                rueda(q, (-w / 2 + 0.4 + 0.5 * i, 0.15, 0.17 - 0.03 * i), (0, 1, 0), 0.17 - 0.03 * i, 10, 0.05)
            caja(q, (w / 2 - 0.4, 0.1, 0.12), (0.4, 0.25, 0.24), COLOR, TURQUESA)
            vacio(q, (w * 0.12, 0.05, 0))

    mesa(m, polar(r, t), t + math.pi, w, d, 0.92, arriba)
    for i in range(taburetes):
        taburete(m, polar(r - d / 2 - 0.35, t + (i - (taburetes - 1) / 2) * 1.2 / r))


# ── 06 · Reception ───────────────────────────────────────────────────────────────────────────────────────────────────


def recepcion(m):
    rosa_suelo(m, 9.4, 9.75, 0)
    with m.con(Matrix.Translation((0, -10.1, 0))):  # the desk, its glowing atom over it
        mostrador(m, 1.7, G(170), G(370), 0)
        rosa_suelo(m, 2.15, 2.35, 0)
        for s in (-1, 1):  # the golden arch over it, with its medallion
            p = Vector((s * 3.1, -0.9, 0))
            barra(m, p, p + Z * 2.6, redondo(0.2, 10), COLOR, ORO, r1=0.8, testa=False)
            barra(m, p, p + Z * 0.4, redondo(0.32, 10), METAL, BRONCE, r1=0.8, testa=False)
            barra(m, p + Z * 1.5, p + Z * 1.9, redondo(0.2, 10), CIAN, (1, 1, 1), testa=False)
            maceta(m, p + Vector((0, 0.7, 0)), 1.5, 26)
        tubo(m, [(3.1 * math.cos(t), -0.9, 2.5 + 2.1 * math.sin(t)) for t in (math.pi * i / 12 for i in range(13))], 0.16, COLOR, 8, col=ORO)
        tubo(m, [(2.75 * math.cos(t), -0.9, 2.5 + 1.8 * math.sin(t)) for t in (math.pi * i / 12 for i in range(13))], 0.06, METAL, 6, col=BRONCE)
        barra(m, (0, -1.12, 4.55), (0, -0.68, 4.55), redondo(0.46, 18), COLOR, ORO, testa=False)
        barra(m, (0, -1.16, 4.55), (0, -0.64, 4.55), redondo(0.3, 14), CIAN, (1, 1, 1), testa=False)
        for a in (222, 318):
            terminal(m, polar(1.48, G(a), 1.05), G(a) + math.pi, 0.55)
        torno(m, (0, -1.35, 1.05), [(0.36, 0), (0.36, 0.06), (0.2, 0.1), (0.14, 0.4)], 14, METAL, ORO)
        atomo(m, (0, -1.35, 2.3), 0.85)
        silla(m, (-0.5, -0.4, 0), G(-115))
        silla(m, (0.5, -0.4, 0), G(-65))
    for a in (-128, -114, -66, -52):  # orientation and enrolment
        puesto(m, polar(12.1, G(a)), G(a) + math.pi, 1.7, 0.75)
    for a, r in ((-147, 11.3), (-165, 11.7), (-183, 11.2), (-12, 11.6), (26, 11.6), (-31, 11.6)):  # the original's open tables
        mesa_redonda(m, polar(r, G(a)), 0.68, 4, a0=G(a) + 0.5)
    for a in (110, 50):  # the waiting area, behind the trunk
        c = polar(11.5, G(a))
        sofa(m, c, 1.75, G(a) - 1.45, G(a) + 1.45, 0, 5)
        puf(m, c - polar(0.1, G(a)), 0.62)
    with m.con(Matrix.Translation(polar(11.6, G(150)))):
        isla(m, (0, 0, 0), 0.95, 0.8, lambda q: holograma(q, (0, 0, 0), 0.62))
    pizarra(m, polar(12.9, G(81)), G(81) + math.pi, 2.4, 1.5)
    verdes(m, 13.2, (-140, -156, -174, 166, 136, 96, 66, 30, 2, -22, -42, -78, -102), 1.25)


# ── 09 · Chemistry ───────────────────────────────────────────────────────────────────────────────────────────────────


def matraces_grandes(m):
    """Sheet 09's great glassware on the central bench: two tall round flasks with long necks on bronze rings, and a
    smaller conical one, all glowing, joined by glass tubes."""
    for x, y, r, cuello in ((-0.55, -0.35, 0.5, 1.5), (0.6, -0.25, 0.42, 1.25)):
        torno(m, (x, y, 0), [(0.3, 0), (0.34, 0.05), (0.3, 0.12)], 12, METAL, BRONCE)
        perfil = [(0.05, 0.08)] + [(r * math.sin(math.pi * k / 10), 0.08 + r * (1 - math.cos(math.pi * k / 10))) for k in range(1, 9)] + [(0.09, 0.08 + 2 * r * 0.98), (0.08, 0.08 + 2 * r + cuello), (0.11, 0.1 + 2 * r + cuello)]
        torno(m, (x, y, 0), perfil, 16, VIDRIO, (0.85, 1, 1))
        torno(m, (x, y, 0.1), [(0.05, 0)] + [(r * 0.93 * math.sin(math.pi * k / 10), r * 0.93 * (1 - math.cos(math.pi * k / 10))) for k in range(1, 8)] + [(0.01, r * 1.5)], 14, CIAN, (0.7, 1, 1))
        for k in (0.12 + 2 * r * 0.98, 0.08 + 2 * r + cuello * 0.5, 0.1 + 2 * r + cuello):  # the gilt collars that draw its neck
            torno(m, (x, y, k - 0.03), [(0.105, 0), (0.12, 0.03), (0.105, 0.06)], 10, METAL, ORO)
        barra(m, (x, y, 0.08 + 2 * r * 0.9), (x, y, 0.08 + 2 * r + cuello * 0.8), redondo(0.04, 6), CIAN, (0.75, 1, 1), testa=False)
    torno(m, (0.05, 0.55, 0), [(0.3, 0), (0.3, 0.04), (0.08, 0.55), (0.06, 0.9), (0.09, 0.92)], 14, VIDRIO, (0.85, 1, 1))
    torno(m, (0.05, 0.55, 0.02), [(0.27, 0), (0.27, 0.03), (0.15, 0.28)], 12, CIAN, (0.7, 1, 1))
    tubo(m, [(-0.55, -0.35, 2.55), (-0.3, -0.1, 2.75), (0.3, -0.1, 2.45), (0.6, -0.25, 2.2)], 0.025, VIDRIO, 5, col=(0.8, 1, 1))


def quimica(m):
    rosa_suelo(m, 3.0, 3.25, 0)
    isla(m, (0, 0, 0), 2.0, 0.92, lambda q: matraces_grandes(q))  # the sheet's great central bench
    for i in range(8):
        taburete(m, polar(2.5, TAU * i / 8 + 0.3))
    aro_luz(m, (0, 0, 0), 2.8, 4.3, 8.4)
    for a in (-60, -122, 55, 178):
        isla(m, polar(5.0, G(a)), 0.85, 0.92, lambda q: (matraz(q, (-0.3, 0.1, 0), 1.6, 0), matraz(q, (0.28, 0.2, 0), 1.5, 1), matraz(q, (0.1, -0.35, 0), 1.2, 2), gradilla(q, (-0.35, -0.4, 0), 0.4)), 14)
        for i in range(3):
            taburete(m, polar(5.0, G(a)) + polar(1.25, G(a) + TAU * i / 3 + math.pi))
    for a in (-90, -45, -135):  # the sheet's big glowing flasks along the open front
        mesa_lab(m, 7.9, a, 2.8, 0.85, 2, 0)
    for a in (82, 94, 208, 196):
        estanteria(m, polar(8.3, G(a)), G(a) + math.pi, 1.55, 2.4, 0.4, 4, "frascos")
    pizarra(m, polar(8.0, G(155)), G(155) + math.pi, 2.6, 1.6)
    mesa_lab(m, 7.9, 45, 2.6, 0.85, 2, 1)
    verdes(m, 9.75, (-22, -68, -112, -158, 170, 68, 26), 1.1)
    for a in (-22, -68, -112, -158, 170, 68, 26):
        p = polar(9.75, G(a))
        for j in range(5):
            ramo(m, p + polar(0.3, j, 0.7), polar(0.6, j, 0.8), 0.7, mat=FLORES)
    for x, h in ((-0.55, 3.4), (0.6, 2.9)):  # the tall glass columns of the sheet's still
        torno(m, (x, 0.5, 0.92), [(0.22, 0), (0.24, 0.3), (0.12, 0.6), (0.08, h)], 14, VIDRIO, (0.75, 1, 1))
        torno(m, (x, 0.5, 0.95), [(0.18, 0), (0.2, 0.28), (0.08, 0.5)], 12, CIAN, (1, 1, 1))
    faroles(m, 5.8, 3.6, 6, 0.4, 0.26, 1.6)


# ── 10 and 12 · Physics, mechanics and engineering ───────────────────────────────────────────────────────────────────


def fisica(m):
    rosa_suelo(m, 3.0, 3.25, 0)
    isla(m, (0, 0, 0), 1.9, 0.92, lambda q: holograma(q, (0, 0, 0), 1.5, "ruedas"))
    aro_luz(m, (0, 0, 0), 2.3, 4.3, 8.2)
    armilar(m, polar(5.6, G(-62)), 1.25, 1.0)  # the golden sphere of the original
    tesla(m, polar(6.9, G(140)), 1.15)
    pendulo(m, polar(6.9, G(112)), G(112) + math.pi, 2.2)
    mesa(m, polar(5.2, G(-112)), G(-112), 2.4, 0.95, 0.9, lambda q: banco_optico(q, 2.0))
    for s in (-0.6, 0.6):
        taburete(m, polar(4.35, G(-112)) + polar(s, G(-112) + math.pi / 2))
    mesa(m, polar(4.9, G(128)), G(128), 2.0, 0.95, 0.9, lambda q: (plasma(q, (-0.5, 0, 0), 0.3), vacio(q, (0.45, 0.1, 0))))
    for a in (-90, -135):
        mesa_lab(m, 7.9, a, 2.8, 0.85, 2, 2)
    puesto(m, polar(7.8, G(-155)), G(-155) + math.pi, 1.8, 0.75, 2)
    engranajes(m, polar(7.6, G(6)), G(6) + math.pi, 1.15)
    brazo(m, polar(6.2, G(-24)), G(-24) + math.pi * 0.75, 2.3)
    for a in (20,):
        puesto(m, polar(7.9, G(a)), G(a) + math.pi, 1.6, 0.7, 2)
    for a in (-68, -112, 182):
        puesto(m, polar(7.8, G(a)), G(a) + math.pi, 1.8, 0.75, 2)
    for a in (-45, -22, 0):
        puesto(m, polar(7.8, G(a)), G(a) + math.pi, 1.8, 0.75, 2)
    for a in (33, 45):
        estanteria(m, polar(8.3, G(a)), G(a) + math.pi, 1.55, 2.4, 0.4, 4, "piezas")
    mesa(m, polar(5.0, G(42)), G(42), 2.2, 1.1, 0.85, lambda q: (rueda(q, (-0.5, 0, 0.3), (0.2, 1, 0), 0.3, 14, 0.07), rueda(q, (0.1, 0.1, 0.18), (0.2, 1, 0), 0.18, 10, 0.07, METAL, BRONCE), libros_abiertos(q, 0.9, 0.6)), 1)
    pizarra(m, polar(8.1, G(158)), G(158) + math.pi, 2.6, 1.6)
    verdes(m, 9.75, (-22, -68, -112, -158, 158, 112, 22), 1.1)
    faroles(m, 5.8, 3.6, 6, 0.2, 0.26, 1.6)


def aula(m):
    mesa_redonda(m, (1.3, -1.1, 0), 0.75, 5, a0=0.3)
    pizarra(m, polar(3.9, G(-12)), G(168), 1.7, 1.2)
    verdes(m, 4.0, (-62, -112), 0.9)


# ── 11 · Biology ─────────────────────────────────────────────────────────────────────────────────────────────────────


def palmera(m, p, alto=3.2, e=1.0):
    """A tall broad-leaved plant in its tub."""
    p = Vector(p)
    torno(m, p, [(0.42, 0), (0.5, 0.1), (0.52, 0.5), (0.46, 0.52)], 12, PIEDRA, (0.85, 0.8, 0.7), e=e)
    for i in range(3):
        fin = p + polar(0.25 * e, TAU * i / 3, alto * m.rng.uniform(0.6, 0.8))
        rama(m, [p + Z * 0.4, p + polar(0.1, TAU * i / 3, alto * 0.4), fin], [0.07 * e, 0.06 * e, 0.04 * e], 6)
        for j in range(8):
            t = TAU * j / 8 + i
            ramo(m, fin + polar(0.5 * e, t, m.rng.uniform(-0.1, 0.4)), polar(0.8, t, 0.6), 1.15 * e, mat=FOLLAJE, nivel=(0, 1) if j % 2 else (0,))


def biologia(m):
    estanque(m, (0, 0, 0), 2.0, 0.5)
    for i in range(24):  # the pond's low golden railing (sheet 11)
        a = TAU * i / 24
        barra(m, polar(2.55, a), polar(2.55, a, 0.75), redondo(0.035, 5), METAL, ORO, testa=False)
    for h in (0.4, 0.75):
        anillo_de(m, (0, 0, h), 2.55, (0, 0, 1), 0.03, n=36)
    rosa_suelo(m, 2.8, 3.0, 0)
    bancal(m, 5.2, 6.9, G(98), G(162), 0, 0.5, 2.0)  # the crops, on the side of the living tree
    bancal(m, 5.2, 6.9, G(178), G(238), 0, 0.5, 2.0)
    bancal(m, 3.7, 4.3, G(105), G(155), 0, 0.4, 0.8)
    bancal(m, 3.7, 4.3, G(185), G(232), 0, 0.4, 0.8)
    for a, q in ((20, 1), (46, 0)):
        mesa_lab(m, 6.4, a, 2.3, 0.8, 2, q)
    camara_cultivo(m, polar(6.6, G(68)), G(68) + math.pi)
    biorreactor(m, polar(6.6, G(82)), 1.15)
    mesa(m, polar(4.6, G(-52)), G(-52), 1.9, 0.85, 0.88, lambda q: (microscopio(q, (-0.4, 0, 0), math.pi / 2, 1.1), microscopio(q, (0.45, 0, 0), math.pi / 2, 1.1)))
    for s in (-0.5, 0.5):
        taburete(m, polar(3.8, G(-52)) + polar(s, G(38)))
    puesto(m, polar(6.5, G(-44)), G(-44) + math.pi, 1.7, 0.7, 2)
    pizarra(m, polar(6.6, G(-74)), G(-74) + math.pi, 2.3, 1.5)
    for a, r, h in ((-98, 6.2, 3.6), (170, 6.4, 4.2), (4, 6.6, 3.2), (60, 4.2, 3.0), (-30, 6.6, 2.8)):
        palmera(m, polar(r, G(a)), h)
    for i in range(10):
        a = TAU * i / 10
        ramo(m, polar(1.3, a, 0.52), Z, 0.4, mat=FLORES)
        torno(m, polar(1.0 + 0.5 * (i % 2), a + 0.3, 0.5), [(0.01, 0), (0.28, 0), (0.28, 0.01)], 8, HELECHO, (0.6, 0.85, 0.5))
    for i in range(16):  # wisteria from the ribs
        a = TAU * i / 16 + 0.15
        glicina(m, polar(5.4, a, 5.4), m.rng.uniform(0.9, 1.8))
    for i in range(9):
        maceta_colgante(m, polar(4.4 + (i % 2) * 1.2, TAU * i / 9 + 0.4, 6.0 - (i % 2) * 0.8), 1.2)
    for a in (20, 46):
        with en_sitio(m, polar(6.0, G(a)), G(a) + math.pi):
            hoja(m, (0, 0.3, 2.45), 1.5, 0.95, PANTALLA)
            for s in (-0.7, 0.7):
                barra(m, (s, 0.3, 2.9), (s, 0.3, 4.6), redondo(0.015, 4), METAL, ORO, testa=False)
    faroles(m, 3.4, 4.0, 4, 0.2, 0.26, 2.4)
    for a in (-60, -100, 40, 85):  # the terrace outside
        banco(m, polar(9.5, G(a)), G(a) + math.pi / 2, 1.8, tela=TURQUESA)
    verdes(m, 9.75, (-80, -120, -40, 22, 62), 1.2)


# ── 13 · Library ─────────────────────────────────────────────────────────────────────────────────────────────────────

PUERTAS_B = (-116, 160, 2)


def biblioteca(m):
    lejos_de = lambda a, d: all(abs((a - p + 180) % 360 - 180) > d for p in PUERTAS_B)
    rosa_suelo(m, 1.75, 1.95, 0)
    for i in range(32):
        a = 360 * i / 32
        if lejos_de(a, 13) and not -72 < (a + 180) % 360 - 180 < -22:
            estanteria(m, polar(7.35, G(a)), G(a) + math.pi, 1.36, 1.05, 0.38, 2)
    arbol_sala(m)
    aro_luz(m, (0, 0, 0), 2.6, 4.2, 9.6, 36)
    for a in (40, 82, 124, 202):
        mesa(m, polar(4.6, G(a)), G(a) + math.pi / 2, 2.4, 1.2, 0.75, lambda q: (libros_abiertos(q, 1.6, 0.7), lamparita(q, (0, 0, 0))), 2)
    pizarra(m, polar(7.1, G(-46)), G(-46) + math.pi, 3.4, 2.0)  # the mathematics class
    for r, n in ((5.2, 2), (3.9, 2)):
        for s in range(n):
            t = G(-46) + (s - (n - 1) / 2) * 1.7 / r
            mesa(m, polar(r, t), t, 1.3, 0.6, 0.74, lambda q: abierto(q, (0, 0.05, 0)))
            silla(m, polar(r - 0.55, t), t)
    puesto(m, polar(5.9, G(-88)), G(-88) + math.pi, 1.5, 0.7)
    faroles(m, 5.4, 4.0, 8, 0.2, 0.26, 1.0)
    for a in (40, 80, 120, -60):
        banco(m, polar(9.75, G(a)), G(a) + math.pi / 2, 1.8, tela=TURQUESA)
    verdes(m, 9.8, (22, 60, 100, 140, -40, -80), 1.1)


def arbol_sala(m):
    """Sheet 13's tree: its fluted trunk up through the reading room into the dome, its roots in a round bed of ferns."""
    arco_macizo(m, 1.9, 2.15, 0, 0.62, 0, TAU, 28, CALIDA, (0.9, 0.74, 0.55))
    arco_macizo(m, 1.86, 2.2, 0.62, 0.7, 0, TAU, 28, METAL, ORO)
    torno(m, (0, 0, 0.6), [(0.01, 0), (1.9, 0), (1.9, 0.02)], 28, MUSGO, (0.7, 0.8, 0.6))
    rama(m, [(0, 0, 0), (0.05, 0, 1.7), (0.1, 0.05, 3.2)], [1.3, 1.15, 1.0], 16, lobulos=7, hondo=0.18)
    for i in range(4):  # at head height it opens into four thick limbs that carry its crown up into the dome (sheet 13)
        a = TAU * i / 4 + 0.5
        rama(m, [polar(0.15, a, 2.6), polar(0.9, a, 3.6), polar(1.8, a + 0.1, 4.8), polar(2.6, a + 0.2, 6.4), polar(2.9, a + 0.25, 8.6)], [0.75, 0.55, 0.42, 0.3, 0.14], 9)
        for k in range(4):  # the leafy masses and ivy that wrap it
            b = a + (k - 1.5) * 0.35
            ramo(m, polar(1.0 + 0.3 * k, b, 3.4 + 0.4 * k), polar(1, b, -0.2), 1.6, mat=FOLLAJE)
            ramo(m, polar(1.2 + 0.2 * k, b + 0.2, 4.0 + 0.3 * k), polar(1, b, -0.8), 1.3)
        copa(m, polar(2.0, a + 0.2, 5.4), (1.5, 1.5, 0.8), 40, 1.0)
    for i in range(6):
        a = TAU * i / 6 + 0.3
        rama(m, [polar(0.5, a, 1.0), polar(1.0, a, 0.55), polar(1.6, a + 0.1, 0.45)], [0.36, 0.26, 0.12], 7)
        copa(m, polar(2.6, a + 0.35, 9.4), (1.9, 1.9, 0.9), 48, 1.2)
    for i in range(20):
        a = TAU * i / 20 + m.rng.uniform(-0.1, 0.1)
        mata(m, polar(m.rng.uniform(1.4, 1.75), a, 0.6), (0.8, 0.8, 1.0), 12, 0.45)
        ramo(m, polar(1.5, a + 0.2, 0.7), polar(0.5, a, 1), 1.4, mat=FOLLAJE)
        helecho(m, polar(m.rng.uniform(1.2, 1.7), a + 0.25, 0.62), m.rng.uniform(1.6, 2.2), a)
        ramo(m, polar(1.6, a + 0.12, 0.95), polar(1, a, 0.6), 0.6, mat=FLORES)


def lamparita(m, p):
    """A reading lamp."""
    p = Vector(p)
    torno(m, p, [(0.1, 0), (0.1, 0.02), (0.02, 0.04), (0.015, 0.3)], 8, METAL, ORO)
    torno(m, p + Z * 0.28, [(0.15, 0), (0.08, 0.13)], 10, LUZ, (1, 1, 1))


# ── The open terraces ────────────────────────────────────────────────────────────────────────────────────────────────


def velas(m):
    mesa_redonda(m, (0.6, 1.9, 0), 0.62, 4, a0=0.4)
    mesa_redonda(m, (1.6, -1.3, 0), 0.62, 4, a0=0.1)
    verdes(m, 3.9, (60, 5, -40, 110, -120), 1.0)


def estudio(m):
    mesa_redonda(m, (-1.5, -0.5, 0), 0.62, 4, a0=0.5)
    vela(m, (-2.9, 1.2, 0), G(-40), 3.2, 2.9)
    verdes(m, 3.45, (160, 215, 262), 0.9)


def balcon(m):
    banco(m, (1.4, -1.9, 0), G(50), 1.5, tela=TURQUESA)
    verdes(m, 3.05, (-20, -90), 0.9)


def lucernario(m):
    for a in (-55, -130, 85, 130, 0):
        banco(m, polar(9.9, G(a)), G(a) + math.pi / 2, 1.6, tela=TURQUESA)
    verdes(m, 10.0, (-40, -70, -110, -145, 68, 105, 145, 15), 1.1)


def investigacion(m):
    """The open-air workshop of ideas: charts, a star globe, a small telescope, under its sail."""
    celeste(m, polar(3.4, G(-58)), 1.2)
    atril(m, polar(4.4, G(-100)), G(80))
    mesa(m, (-1.6, 0.6, 0), G(60), 2.4, 1.2, 0.75, lambda q: (libros_abiertos(q, 1.5, 0.8), lamparita(q, (0.1, 0.2, 0))), 2)
    puesto(m, polar(4.5, G(190)), G(10), 1.6, 0.7)
    vela(m, polar(4.9, G(140)), G(-40), 4.0, 3.2)
    verdes(m, 5.4, (-35, -78, -125, 165, 215, 100, 62), 1.0)


# ── 15 and 16 · Observatory ──────────────────────────────────────────────────────────────────────────────────────────


def observatorio(m):
    rosa_suelo(m, 2.6, 2.95, 0, (0.14, 0.2, 0.42))
    rosa_suelo(m, 4.5, 4.65, 0)
    for a in (20, 48, 252, 278, 300, 322, 344):
        puesto(m, polar(6.3, G(a)), G(a) + math.pi, 2.0, 0.75, 2)
    puesto(m, polar(6.2, G(84)), G(84) + math.pi, 2.6, 0.8, 3)  # the telescope's own console
    for a in (182, 196, 210, 112):
        estanteria(m, polar(6.6, G(a)), G(a) + math.pi, 1.4, 2.3, 0.36, 5)
    astrolabio(m, polar(5.5, G(232)), G(52), 0.75)
    celeste(m, polar(5.0, G(66)), 1.15)
    armilar(m, polar(4.2, G(190)), 0.7, 0.9)
    atril(m, polar(4.8, G(-96)), G(84))
    for i in range(8):
        a = G(130 + 23 * i)
        lampara(m, polar(5.6, a, 3.4), 0.24, 1.6)
    for a in (140, 175, 205, 235, 262):  # wisteria under the canvas bays
        glicina(m, polar(5.7, G(a), 5.6), m.rng.uniform(0.9, 1.7))
    for a in (60, 100, 215, 260):
        banco(m, polar(9.1, G(a)), G(a) + math.pi / 2, 1.8, tela=TURQUESA)
    verdes(m, 9.3, (42, 80, 190, 238, 285), 1.2)


# Filled by the building's script with its own sail, so that there is one of each.
vela = None
