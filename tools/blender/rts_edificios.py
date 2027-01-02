"""THE WAR'S BUILDINGS, from Berón's RTS plates of 2026-12-27 (cast-love-rts: SAB-001…006 and BIO-001-A): each one made for the high
camera, keeping what its plate says cannot be lost (its trees, their heights, its decks, its emblem, its water).

    pip install bpy
    python3 tools/blender/rts_edificios.py [sab-001 … bio-001] [--glb <folder>]

The Polo's (polo-rts-…) are in rts_polo.py, the sea bed's (abismo-…) in rts_abismo.py and rts_abismo_ciudad.py, and the underground's
(oasis-…) in rts_oasis.py. It writes public/modelos/guerra/<id>.glb.gz (and, with --glb, <id>.glb to open in Blender). See them:
node tools/guerra/ver.mjs.
"""
import math
import os
import sys

import bpy  # noqa: F401  (mathutils comes with it)
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rts_piezas import TAU, Malla, V, lin, mezcla, uni  # noqa: E402
from rts_abismo import EDIFICIOS_ABISMO  # noqa: E402
from rts_abismo_ciudad import EDIFICIOS_CIUDAD  # noqa: E402
from rts_nubes import EDIFICIOS_NUBES  # noqa: E402
from rts_tierra import EDIFICIOS_TIERRA  # noqa: E402
from rts_oasis import EDIFICIOS_OASIS  # noqa: E402
from rts_polo import EDIFICIOS_POLO  # noqa: E402
from rts_polo_solar import EDIFICIOS_POLO_SOLAR  # noqa: E402

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
ORO = 0xF0B93A
VERDES = [0x7DBE2E, 0x93CE3C, 0x69AB26, 0x86C634]
VERDES_AM = [0x9CC93A, 0xB2D846, 0x84B52C]


def polar(x, z, r, a):
    return x + math.sin(a) * r, z + math.cos(a) * r


def sab001():
    """Physical Training Centre (plate RTS-E01 A): three towers on clusters of slender trunks, green pagodas, two heights of bridges
    (one straight, one arched), white banners with their red leaf, the golden emblem on the great roof."""
    M = Malla(1)
    T, MAD, RIEL, TEJA, NERVIO = 0x9A6638, 0xA87442, 0xC4964E, [0x35701A, 0x2C6014], 0xB8963F
    BLANCO, ROJO, LILA = 0xFBF7EE, 0xE2491F, 0x9A55E0
    HOJA = [0x3F7F1C, 0x4E9422, 0x336C16]

    def torre(x, z, r, n, alto, giro=0.0, falta=(), pie=2.3):
        """A cluster of slender trunks round a tower's middle, with their bushes."""
        for i in range(n):
            if i in falta:
                continue
            px, pz = polar(x, z, r, giro + i / n * TAU)
            M.tronco(px, pz, alto, pie * 0.9, pie * 0.4, T, pie * 0.55, 6, 0.4, 3, pie * 2.3, lob=0.1, x2=x + (px - x) * 0.92, z2=z + (pz - z) * 0.92)
        for i in range(n):
            px, pz = polar(x, z, r * 1.25, giro + (i + 0.5) / n * TAU)
            M.mata((px, 0, pz), pie * 1.05, HOJA, 3)

    def verde(x, y, z, r, n, tam, giro=0.0, cuelga=4.5):
        """The trees' own leaves, in clumps round the decks, and their vines."""
        for i in range(n):
            a = giro + i / n * TAU
            px, pz = polar(x, z, r * M.az.uniform(0.92, 1.08), a)
            t = HOJA[i % 3]
            h = y + M.az.uniform(-0.2, 0.2) * tam
            M.bola((px, h, pz), (tam * 0.95, tam * 0.6, tam * 0.95), mezcla(t, 0x183A0C, 0.8), mezcla(t, 0x183A0C, 0.3), 6, 3)
            for j in range(5):
                b = a + j * TAU / 4 + M.az.random()
                e = 0.0 if j == 0 else tam * 0.8
                M.roseta(V(px + math.sin(b) * e, h + tam * (0.5 if j == 0 else 0.1), pz + math.cos(b) * e), V(math.sin(b) * 0.8 * (j > 0), 1, math.cos(b) * 0.8 * (j > 0)), tam * 0.9, [mezcla(t, 0xE8F27A, 0.1 + 0.14 * (j == 0))], 6)
            if cuelga:
                for q in (0.2, -0.35):
                    qx, qz = polar(x, z, r + tam * 0.45, a + q)
                    M.cuelga((qx, h - tam * 0.2, qz), cuelga * M.az.uniform(0.6, 1.5), 0x4E9422, 0x86C238, 0.95)

    def kiosco(x, y, z, r, alto, dos=True):
        M.columnas(x, y, z, r * 0.72, alto, 8, 0.7, T)
        M.torno(x, z, [(r * 0.5, y, 0x5A3822), (r * 0.5, y + alto, 0x3E2616)], T, 8)
        M.tejado(x, y + alto, z, r * 1.15, r * 0.42, TEJA, NERVIO, 8, 0.3, giro=TAU / 16, r0=r * 0.42, cuernos=r * 0.14)
        if dos:
            M.columnas(x, y + alto + r * 0.2, z, r * 0.4, r * 0.42, 8, 0.5, T)
            M.tejado(x, y + alto + r * 0.58, z, r * 0.74, r * 0.52, TEJA, NERVIO, 8, 0.3, giro=TAU / 16, punta=r * 0.55, cuernos=r * 0.1)

    def paso(a, b, ancho=3.2, flecha=0.0, n=7):
        M.puente(a, b, ancho, flecha, MAD, RIEL, n, alto=1.5)

    # The middle tower: open in front, where its spiral stair climbs round a thin trunk.
    torre(0, 0, 9.6, 8, 27, 0, (0,), 2.5)
    for i in range(26):
        a = i * 0.62 + 2.6
        px, pz = polar(0, 6.5, 3.0, a)
        M.caja((px, 1.2 + i * 0.95, pz), (3.4, 0.4, 1.8), MAD, a + math.pi / 2)
    M.cinta([V(*(lambda p: (p[0], 2.9 + i * 1.9, p[1]))(polar(0, 6.5, 4.7, i * 1.24 + 2.6))) for i in range(13)], 0.6, RIEL, V(0, 0.2, 1), 36)
    M.tubo([(0, 0, 6.5), (0, 26.5, 6.5)], [0.9, 0.7], T, 5, 1)
    verde(0, 23.8, 0, 12.2, 8, 4.8, 0.4, 9)
    M.piso(0, 27, 0, 12.6, MAD, RIEL, alto=1.5)
    M.columnas(0, 27, 0, 8.6, 11, 10, 1.0, T)
    M.torno(0, 0, [(6.2, 27, 0x4A2C1A), (6.2, 43, 0x36200F)], T, 10)
    M.piso(0, 32.4, 0, 10.6, MAD, RIEL, alto=1.5)
    verde(0, 33.6, 0, 10.2, 6, 2.5, 0.63, 3)
    M.piso(0, 38, 0, 12.8, MAD, RIEL, alto=1.5)
    M.columnas(0, 38, 0, 9.4, 7, 12, 0.9, T)
    M.tejado(0, 44.6, 0, 14.4, 6.0, TEJA, NERVIO, 8, 0.34, giro=TAU / 16, r0=5.2, cuernos=2.1)
    M.columnas(0, 48, 0, 5.2, 3.2, 8, 0.7, T)
    M.tejado(0, 50.4, 0, 7.8, 4.4, TEJA, NERVIO, 8, 0.3, giro=TAU / 16, punta=5, cuernos=1.4)
    for i in range(16):
        px, pz = polar(0, 0, 13.2, i / 16 * TAU)
        M.cuelga((px, 44.4, pz), 3.8, 0xB98AF5, LILA, 1.0)
    # The emblem: a golden disc with its dark sprig, on the front of the roof and laid back to be read from above.
    d = uni(V(0, 0.5, 1))
    c = V(0, 48.6, 12.6)
    u, l = uni(V(0, 1, -0.5)), V(1, 0, 0)
    for r, col, o in ((3.9, 0xB87A1C, -0.25), (3.6, 0xFFD24A, 0.0), (3.0, 0xF2B52C, 0.12)):
        ps = [c + d * o + (u * math.cos(k / 18 * TAU) + l * math.sin(k / 18 * TAU)) * r for k in range(18)]
        M.pon([c + d * o, *ps], [(0, k + 1, (k + 1) % 18 + 1) for k in range(18)], col, 0.3)
    for a, h in ((0, 4.5), (0.85, 3.3), (-0.85, 3.3)):
        q = u * math.cos(a) + l * math.sin(a)
        w = l * math.cos(a) - u * math.sin(a)
        o = c + d * 0.3 - u * 2.2
        M.pon([o, o + q * h * 0.55 + w * h * 0.24, o + q * h, o + q * h * 0.55 - w * h * 0.24], [(0, 1, 2), (0, 2, 3)], 0x2C5A18, 0.3)
    M.pendon((0, 43.8, 10.4), 4.6, 9.6, RIEL, 0x4A2414)
    for s_ in (-1, 1):
        M.pendon((s_ * 7.8, 37.6, 10.9), 4.4, 12.5, RIEL, 0x4A2414, s_ * 0.5)
        M.pendon((s_ * 6.4, 26, 11.9), 3.8, 10.5, RIEL, 0x4A2414, s_ * 0.4)
        M.pendon((s_ * 7.8, 37.6, -10.9), 4.4, 12.5, RIEL, 0x4A2414, math.pi - s_ * 0.5)
    M.pendon((0, 43.8, -10.4), 4.4, 9.6, RIEL, 0x4A2414, math.pi)

    for s_ in (-1, 1):
        x = s_ * 35
        torre(x, 0, 6.4, 6, 24, 0.2, (), 2.1)
        verde(x, 21.0, 0, 9.2, 7, 4.6, 0.2 + s_, 9)
        M.piso(x, 24, 0, 8.8, MAD, RIEL, alto=1.5)
        M.columnas(x, 24, 0, 5.4, 6, 7, 0.8, T)
        M.piso(x, 30, 0, 8.4, MAD, RIEL, alto=1.5)
        kiosco(x, 30, 0, 7.6, 5)
        M.pendon((x, 23, 9.2), 3.8, 10.5, RIEL, 0x4A2414)
        M.pendon((x + s_ * 9.2, 23, 0), 3.8, 10.5, RIEL, 0x4A2414, s_ * math.pi / 2)
        M.pendon((x, 23, -9.2), 3.8, 10.5, RIEL, 0x4A2414, math.pi)
        M.pendon((x, 35.4, 5.4), 2.4, 5, RIEL, 0x4A2414)
        # The lower kiosk in front of each side tower.
        torre(x - s_ * 1, 15, 3.2, 5, 19, 0.5, (), 1.6)
        M.piso(x - s_ * 1, 19, 15, 6.2, MAD, RIEL, alto=1.5)
        kiosco(x - s_ * 1, 19, 15, 5.4, 4, False)
        verde(x - s_ * 1, 17.2, 15, 6, 5, 2.9, 0.7, 4)
        paso((s_ * 12.2, 27, 0), (x - s_ * 8.4, 24, 0), 3.6, -0.5)
        paso((s_ * 12.4, 38, 0), (x - s_ * 8, 30, 0), 3.2, 2.2, 8)
        paso((x - s_ * 1, 19, 9), (x, 24, 8), 2.8, 0.2, 3)
    # Behind, the tower that holds the back of the bridge.
    torre(0, -21, 4.6, 6, 22, 0.3, (), 1.9)
    M.piso(0, 22, -21, 7.2, MAD, RIEL, alto=1.5)
    verde(0, 20, -21, 7, 6, 3.6, 0.0, 5)
    kiosco(0, 22, -21, 5.8, 4.4, False)
    paso((0, 27, -12), (0, 22, -14.6), 3, 0.2, 3)
    return M


def sab002():
    """Intellectual Training Centre (plates RTS-E01 and E02): the observatory and its telescope, the atom on its arch, the river of
    the small Commander down the glass middle, the greenhouse, the round library, the tent pavilions, three trees."""
    M = Malla(2)
    T, PIEDRA, RIEL, VERDE, CREMA = 0xA4683A, 0xE2C89A, 0xE9B544, 0x17713E, 0xF4E4BE
    HOJA = [0x35761A, 0x44881F, 0x2C6815]

    def tocon(x, z, y, r, giro=0.0, raices=9):
        M.tronco(x, z, y, r * 0.8, r * 0.46, T, r * 0.74, 12, 0.5, raices, r * 0.95)
        for i in range(3):
            px, pz = polar(x, z, r * 1.2, giro + i * 2.1)
            M.mata((px, 0, pz), r * 0.26, HOJA, 3)

    def carpa(x, y, z, r, alto, giro=0.0):
        """A tent pavilion: its glass room with instruments' light, and the green and cream roof."""
        M.columnas(x, y, z, r * 0.84, alto, 6, 0.55, RIEL, giro)
        M.torno(x, z, [(r * 0.66, y, 0x1E6E86), (r * 0.66, y + alto * 0.85, 0x58CDE2)], 0x1E6E86, 10, 0.4)
        M.tejado(x, y + alto, z, r * 1.16, r * 0.8, [VERDE, VERDE, CREMA], RIEL, 12, 0.45, 0.6, giro + TAU / 24, punta=r * 0.25)

    def arbol(x, z, alto, pie, rx, ry, rz=None, ramas=3):
        M.tronco(x, z, alto, pie, pie * 0.52, T, pie * 0.7, 12, 0.6, 9, pie * 1.0, [(x + math.sin(i / ramas * TAU + 0.4) * rx * 0.55, alto + ry * 0.9, z + math.cos(i / ramas * TAU + 0.4) * (rz or rx) * 0.55) for i in range(ramas)])
        M.lobulos((x, alto + ry * 1.2, z), rx, ry, HOJA, 7, rz, hojas=18)

    # The trees, behind the glass: the great one over the greenhouse, and one at each end.
    arbol(-15, -14, 34, 6.4, 18, 5.2, 13, 4)
    arbol(25, -10, 28, 6.4, 12, 4.2)
    arbol(-35, -6, 21, 5.6, 10.5, 3.8)

    # The middle: decks round the river, the great arch with the atom, the observatory.
    for s_ in (-1, 1):
        M.tronco(s_ * 8, -1, 28, 5.6, 2.8, T, 3.4, 10, 0.4, 7, 6)
    M.tronco(0, -8, 28, 5.6, 3.2, T, 3.8, 10, 0.4, 6, 6)
    M.torno(0, -1, [(7.6, 9, 0x13566E), (7.6, 18, 0x2A9BB8), (7.6, 28, 0x155F7C)], 0x13566E, 16, 0.5)
    M.columnas(0, 9, -1, 7.9, 19, 10, 0.5, RIEL)
    M.piso(0, 9, 0, 12.6, PIEDRA, RIEL)
    M.piso(0, 17, 0, 11.6, PIEDRA, RIEL)
    M.piso(0, 23, 1, 9.6, PIEDRA, RIEL)
    M.piso(0, 28.4, -1, 13.2, PIEDRA, RIEL, n=24)
    M.tubo([(-9.6, 17, 8.6), (-9, 25, 9.4), (0, 31, 10.4), (9, 25, 9.4), (9.6, 17, 8.6)], [1.4, 1.3, 1.2, 1.3, 1.4], CREMA, 5, 12)
    M.tubo([(-10.9, 17, 8.4), (-10.3, 26, 9.2), (0, 32.7, 10.2), (10.3, 26, 9.2), (10.9, 17, 8.4)], [0.5], RIEL, 4, 12)
    M.cupula(0, 28.8, -1, 11.2, 11.6, 0x0A6478, 0xF2CE6C, 8, 4, w=0.34, brillo=0.3)
    # The telescope: out of the dome, up to the right.
    a, b = V(4, 35.5, 3), V(17, 45, 9.5)
    M.tubo([a, a + (b - a) * 0.62], [1.7, 1.7], 0xD99A22, 10, 1, 0.5)
    M.tubo([a + (b - a) * 0.58, b], [2.3, 2.5], 0xEDB432, 10, 1, 0.4)
    for k in (0.2, 0.58, 0.97):
        M.tubo([a + (b - a) * k, a + (b - a) * (k + 0.05)], [2.9, 2.9], 0xFFD25A, 10, 1, 0.3)
    M.bola(b, 2.2, 0x1FC4E6, 0xA8F4FF, 8, 4, 0.0)
    # The atom.
    c = V(0, 27.4, 13.4)
    for i in range(3):
        g = i * math.pi / 3
        ps = [c + V(math.cos(q) * 5.8 * math.cos(g) - math.sin(q) * 2.2 * math.sin(g), math.cos(q) * 5.8 * math.sin(g) + math.sin(q) * 2.2 * math.cos(g), 0.35 * math.sin(q + i)) for q in [k / 18 * TAU for k in range(19)]]
        M.tubo(ps, [0.55], 0xF5B92E, 4, 18, 0.2)
    M.bola(c, 2.0, 0x0FA8D4, 0x8CF0FF, 10, 5, 0.0)
    # The river and its pool.
    with M.adorno((0, 0.5, 8.6), 25.5, 13):
        M.arbol_agua(0, 8.6, 0.5, 26, 1.3, 5.8, 6, 0x10B4EC)
    M.estanque(0, 11.4, 6.6)

    # Left: the greenhouse over the laboratory tent, joined by its curved ramp.
    tocon(-28, 3, 17, 8)
    M.piso(-28, 18, 3, 10.8, PIEDRA, RIEL)
    M.cupula(-28, 18.4, 3, 8.6, 8.6, 0x8FC2B2, 0xF4FBF4, 8, 4, w=0.17, dentro=0x3E8A22, brillo=0.3)
    for i in range(5):
        px, pz = polar(-28, 3, 4.6, i * 1.3)
        M.bola((px, 20.6, pz), 1.5, 0xE86AA0 if i % 2 else 0x4E9A2C, 0xFFB3D0 if i % 2 else 0x7CC83A, 5, 3, 0.3)
    tocon(-25, 18, 8, 7, 1)
    M.piso(-25, 9, 18, 9.2, PIEDRA, RIEL)
    carpa(-25, 9, 18, 7.8, 5.4)
    M.puente((-11, 17, 2), (-18.4, 18, 2.4), 3.6, 0.4, PIEDRA, RIEL, 4)
    M.puente((-12, 9, 5), (-17.6, 9, 14.6), 3.2, 0.3, PIEDRA, RIEL, 5, 1)
    M.puente((-31, 18, 12.6), (-28.6, 9, 26), 3.0, 0.6, PIEDRA, RIEL, 6, -2.4)
    # Right: the round library with its shelves, the high pavilion and the low one.
    tocon(17, 7, 13, 6.4)
    M.piso(18, 14, 7, 10.2, PIEDRA, RIEL)
    libros = [0xA83C28, 0x245E98, 0xC89028, 0x2F7C48, 0x6B3C92, 0xB85C2A]
    for i in range(18):
        a0, a1 = i / 18 * TAU, (i + 1) / 18 * TAU
        for f in range(3):
            y = 14.4 + f * 1.75
            M.pon([(18 + math.sin(q) * 8.4, h, 7 + math.cos(q) * 8.4) for q, h in ((a0, y), (a1, y), (a1, y + 1.5), (a0, y + 1.5))], [(0, 1, 2), (0, 2, 3)], libros[(i * 5 + f * 2) % 6], 0.6)
    M.columnas(18, 14, 7, 8.7, 5.8, 9, 0.7, RIEL)
    M.piso(18, 20, 7, 9.8, PIEDRA, RIEL, False)
    M.cupula(18, 20.3, 7, 9, 6.8, 0x0A6E78, 0xF2CE6C, 8, 3, w=0.3, brillo=0.3)
    M.tronco(33, 2, 21, 4.6, 2.4, T, 3.6, 10, 0.4, 7, 5)
    M.piso(33, 22, 2, 7.2, PIEDRA, RIEL)
    carpa(33, 22, 2, 6.2, 4.6)
    tocon(30, 18, 8, 7)
    M.piso(30, 9, 18, 9.2, PIEDRA, RIEL)
    carpa(30, 9, 18, 7.8, 5.4)
    M.puente((12, 9, 5), (22.4, 9, 14.6), 3.2, 0.3, PIEDRA, RIEL, 5, -1)
    M.puente((26.6, 15, 12), (31, 9, 9.6), 3.0, 0.3, PIEDRA, RIEL, 4)
    M.puente((26.4, 20.4, 3.4), (11.6, 28.4, -1), 3.0, 1.5, PIEDRA, RIEL, 6)
    M.puente((-18.6, 18, -3), (-9.4, 17, -7.6), 3, 0.4, PIEDRA, RIEL, 4)
    # The green roofs that cover the walks between the middle and each side (they read from above).
    for s_, x, z, y in ((-1, -20, 3, 23.4), (1, 12, 4, 25.6)):
        M.cinta([V(s_ * 7.5, 28.6, 1), V((s_ * 7.5 + x) / 2, y + 2.6, (1 + z) / 2 + 1.5), V(x, y, z)], 6.4, VERDE, V(0, 1, 0), 6, 0.8)
        M.cinta([V(s_ * 7.5, 28.9, 1), V((s_ * 7.5 + x) / 2, y + 2.9, (1 + z) / 2 + 1.5), V(x, y + 0.3, z)], 1.2, RIEL, V(0, 1, 0), 6, 0.6)
    for x, y, z, g in ((-19.5, 17, 9.8, 0.5), (-37, 17, 8, -0.9), (9.8, 13, 13.8, -0.4), (26.6, 13, 13.4, 0.6), (40, 21, 4, 1.3), (-25, 8.2, 27.4, 0), (30, 8.2, 27.4, 0), (-28, 17, -8, math.pi), (33, 21, -5.4, math.pi), (12, 27.4, -9, 2.4), (-6, 8, 11.6, -0.3), (6, 8, 11.6, 0.3)):
        M.pendon((x, y, z), 3.2, 7.6, RIEL, 0xF5CF56, g)
    return M


def sab003():
    """The Founding Matrix, the main building (plate RTS-00): the great dome with the tree of light, three solar fans over the crowns,
    the fall of water, the rooms' glass domes and the two garden domes on the side trees."""
    M = Malla(3)
    T, MAD, AZUL, VIDRIO = 0xB98A4E, 0xD6AA66, 0x2A45C0, 0xB9C2CA
    LILA, CIAN = 0xA45BE6, 0x49DCF7
    HOJA = [0x5C9A22, 0x70AE2C, 0x4A861C]

    def abanico(x, y, z, r, tallo, n=10, vuelca=0.26):
        """A solar fan: a shallow funnel of blue petals, scalloped, golden ribs and rim, leaning to the front to be read from above."""
        k_, s_ = math.cos(vuelca), math.sin(vuelca)
        P = lambda lx, ly, lz: V(x + lx, y + ly * k_ - lz * s_, z + ly * s_ + lz * k_)
        h = r * 0.34
        M.tubo([tallo, (V(*tallo) + V(x, y, z)) / 2 + V(0, 0, -r * 0.08), P(0, 0, 0)], [r * 0.11, r * 0.075, r * 0.13], 0xD9952E, 6, 4, 0.3, 0xFFE9A0)
        filas, tonos = [], [0xFFD98A, 0x2238A8, 0x2A45C0, 0x3D60DE, 0x587EF0]
        for k in (0.08, 0.3, 0.55, 0.8, 1.0):
            e = [1 if k < 1 else 0.86 + 0.14 * math.sin((j % 4) / 4 * math.pi) ** 0.6 for j in range(n * 4)]
            filas.append([P(math.sin(j / n / 4 * TAU) * r * k * e[j], h * k ** 1.3 * e[j], math.cos(j / n / 4 * TAU) * r * k * e[j]) for j in range(n * 4)])
        M.malla(filas, [lin(t) for t in tonos], 0.45)
        for j in range(0, n * 4, 4):
            M.tubo([filas[0][j], filas[2][j], filas[4][j]], [r * 0.022, r * 0.018, r * 0.012], 0xFFC642, 3, 3, 0.3)
            M.tubo([filas[1][j + 2], filas[4][j + 2]], [r * 0.007], 0xA9C4FF, 3, 1, 0.3)
        M.tubo(filas[4] + [filas[4][0]], [r * 0.016], 0xFFC642, 3, n * 4, 0.3)
        M.bola(P(0, r * 0.03, 0), r * 0.13, 0xFFC050, 0xFFF6C8, 6, 3, 0.0)

    def cuarto(x, y, z, r, huerto=False):
        M.piso(x, y, z, r * 1.2, MAD, ORO, n=18)
        if huerto:
            M.torno(x, z, [(r * 0.9, y + 0.3, 0x3F8A1E), (r * 0.6, y + r * 0.2, 0x58A82A), (0.01, y + r * 0.26, 0x7CC43A)], 0x3F8A1E, 10, 0.5)
            M.cupula(x, y + 0.3, z, r, r * 0.6, 0xC8DCE0, ORO, 8, 4, w=r * 0.028, brillo=0.25, dentro=0x5FA82E)
        else:
            M.cupula(x, y + 0.3, z, r, r * 0.8, VIDRIO, ORO, 7, 4, w=r * 0.03, dentro=0xDDB98C, brillo=0.4)

    # The middle tree: it splits over the great dome, and carries the crown behind the fan.
    M.tronco(0, -5, 38, 11, 5, T, 7.5, 18, 0.7, 14, 17, [(-17, 52, -12), (17, 52, -12), (0, 54, -20), (-8, 53, -6), (8, 53, -6)])
    for s in (-1, 1):
        M.tubo([(s * 4.4, 1, 8.4), (s * 3.4, 12, 4.8), (s * 4.8, 32, 1.6)], [0.6, 0.5, 0.45], CIAN, 4, 6, 0.0)
        M.tubo([(s * 9.5, 1, 2), (s * 7.5, 10, 0.2), (s * 6.4, 22, -1)], [0.5, 0.45, 0.4], CIAN, 4, 5, 0.0)
        M.tubo([(s * 4, 1, -18), (s * 2.6, 12, -13.4), (s * 4, 36, -11)], [0.6, 0.5, 0.45], CIAN, 4, 6, 0.0)
    M.lobulos((0, 54.5, -14), 25, 5.2, HOJA, 8, 14, hojas=26)
    for s in (-1, 1):
        M.lobulos((s * 19, 47, -10), 9.5, 3.4, HOJA, 6, 8, hojas=9)
    abanico(0, 45, 5, 17, (0, 37, -3), 10)
    M.piso(0, 13, 0, 15, MAD, ORO, n=24)
    M.piso(0, 23, 5, 16.5, MAD, ORO, n=26)
    # The great dome, open in front on the tree of light.
    M.torno(0, 8, [(12.6, 23.4, 0x0D4A6E), (12, 30, 0x0F6C94), (9, 37, 0x1489B0), (0.01, 40, 0x2BB3D6)], AZUL, 20, 0.35)
    M.cupula(0, 23.4, 8, 13.4, 16.4, 0x4E9FC4, ORO, 6, 4, 0.42, 0.5)
    c = V(0, 24.4, 21.8)
    for r, col, o in ((11.2, ORO, -0.4), (10.2, 0x0A3466, 0.0)):
        ps = [c + V(math.cos(k / 16 * math.pi) * r, math.sin(k / 16 * math.pi) * r * 1.2, o - 0.36 * math.sin(k / 16 * math.pi) * r) for k in range(17)]
        M.pon([c + V(0, 0, o), *ps], [(0, k + 1, k + 2) for k in range(16)], col, 0.25)
    y = lambda h: c + V(0, h, 0.8 - 0.36 * h)
    M.tubo([y(0.2), y(4.6)], [1.1, 0.6], 0x7DF3FF, 4, 2, 0.0)
    for s in (-1, 1):
        M.tubo([y(0.5), y(0.3) + V(s * 2.6, 0, 0)], [0.5, 0.15], 0x7DF3FF, 3, 1, 0.0)
        for h, w, k in ((3.0, 6.4, 6.6), (3.8, 4.6, 8.6), (4.3, 2.0, 9.8)):
            M.tubo([y(h), y(h + (k - h) * 0.45) + V(s * w * 0.6, 0, 0), y(k) + V(s * w, 0, 0)], [0.5, 0.36, 0.16], 0x7DF3FF, 3, 3, 0.0)
            M.bola(y(k) + V(s * w, 0, 0.1), 1.15, 0x4FE3FA, 0xDCFEFF, 6, 3, 0.0)
    M.bola(y(10.2), 1.2, 0x4FE3FA, 0xDCFEFF, 6, 3, 0.0)
    # The fall, from the deck to its pool.
    M.cinta([V(0, 23, 21.6), V(0, 20, 22.6), V(0, 1, 23)], 4.6, 0x2CC4F2, V(0, 0, 1), 5, 0.1)
    for q in (-1.5, 0, 1.5):
        M.cinta([V(q, 23.1, 21.8), V(q, 20, 22.85), V(q, 1, 23.3)], 0.6, 0xE2FFFF, V(0, 0, 1), 4, 0.0)
    M.estanque(0, 25, 7.4)
    for s in (-1, 1):
        for x, yy, z, r in ((16.5, 26, 6, 6.6), (13.5, 35, -3, 5.8)):
            cuarto(s * x, yy, z, r)
            M.tubo([(s * 5, yy - 9, -3), (s * x * 0.8, yy - 4, z - 1), (s * x, yy - 0.6, z)], [2.2, 1.5, 2], T, 6, 4)
        cuarto(s * 12, 27, -16, 5.6)
        # The side trees, each with its garden dome, its crown and its fan.
        x = s * 35
        M.tronco(x, 0, 22, 6.6, 3.2, T, 5.6, 14, 0.6, 11, 12)
        M.piso(x, 22.6, 2, 11.6, MAD, ORO, n=22)
        cuarto(x, 22.8, 3, 9.4, True)
        M.tronco(x - s * 3, -7, 38, 5, 2.8, T, 3.4, 10, 0.5, 7, 7, [(x - s * 11, 42, -9), (x + s * 6, 42, -10), (x - s * 3, 43, -15)])
        M.lobulos((x - s * 2, 43, -10), 13, 3.8, HOJA, 7, 9, hojas=14)
        abanico(x - s * 1, 43, 0, 12.5, (x - s * 3, 37, -6), 10)
        M.tubo([(x - s * 0.6, 1, 8.6), (x - s * 0.4, 12, 5.4), (x, 21, 4.4)], [0.6, 0.45, 0.3], CIAN, 4, 4, 0.0)
        M.puente((s * 14, 13, 3), (x - s * 5, 9, 4), 3.4, -1.4, MAD, ORO, 8, s * -2)
        M.piso(x, 8.8, 0, 7, MAD, ORO, n=16)
        M.puente((s * 15.8, 23, 1), (x - s * 10.4, 22.8, 0), 3, 1.2, MAD, ORO, 6)
        for i, (vx, vy, vz, l) in enumerate(((x + s * 9, 21, 8, 9), (x - s * 7, 21, 9.6, 8), (x + s * 11, 21, 0, 8), (s * 11, 21.6, 17, 8), (s * 15, 21.6, 10, 9), (x, 21, 13, 7), (x - s * 9, 21, 4, 10), (s * 8, 12, 13, 6), (x + s * 4, 21, 11.6, 9))):
            M.cuelga((vx, vy, vz), l, *((0xC79BF7, LILA) if i % 2 else (0x4E9422, 0x86C238)), 1.3)
    for i in range(9):
        a = 0.5 + i / 9 * (TAU - 1)
        px, pz = polar(0, -2, 19, a)
        M.mata((px, 0, pz), 3, HOJA, 5)
    for s in (-1, 1):
        for i in range(6):
            px, pz = polar(s * 35, 0, 12, i / 6 * TAU + 0.3)
            M.mata((px, 0, pz), 2.6, HOJA, 4)
    return M


def sab004():
    """Community Residences: three separate trees in a triangle, blue domes, curved bridges, solar leaves and one fall."""
    M = Malla(4)
    T, MAD, AZUL, PASO = 0x8E5229, 0xD89A4C, 0x1450C8, 0xCFE6F5
    HOJAS = [0x62B022, 0x78C42E, 0x509A1C]

    def casa(x, y, z, r, piso=True, n=7, punta=True):
        if piso:
            M.piso(x, y, z, r * 1.3, MAD, 0xE5A53C, n=16)
        M.torno(x, z, [(r * 0.98, y + 0.2, 0x2F86DE), (r, y + r * 0.42, 0x7CC4F6)], AZUL, n * 2, 0.5)
        M.columnas(x, y, z, r * 1.0, r * 0.45, n, 0.5, ORO)
        M.cupula(x, y + r * 0.42, z, r, r * 0.86, AZUL, ORO, n, 3, w=r * 0.03, brillo=0.24)
        if punta:
            M.torno(x, z, [(r * 0.16, y + r * 1.27, ORO), (r * 0.2, y + r * 1.4, 0xFFE08A), (0.01, y + r * 1.75, ORO)], ORO, 5, 0.3)

    def cuelgan(x, y, z, r, n, giro=0.0):
        for i in range(n):
            px, pz = polar(x, z, r, giro + i / n * TAU)
            M.cuelga((px, y, pz), 4.6, 0x7DBE2E, 0x9FD143, 1.15)

    # The great tree, right.
    M.tronco(18, 4, 33, 9.4, 4.4, T, 5.6, 14, 0.6, 9, 10, [(5, 42.5, 2), (31, 42.5, 2), (18, 43, -9), (19, 43, 15), (10, 43, 11), (27, 43, -5)])
    M.lobulos((18, 44, 3), 21, 4.6, HOJAS, 8, hojas=24)
    M.piso(18, 15, 5, 13.6, MAD, 0xE5A53C, n=24)
    casa(18, 15.3, 12.4, 7.4, False, 8, False)
    M.pon([(18, 30.6, 12.4), (16.4, 27.6, 12.4), (18, 24.4, 12.4), (19.6, 27.6, 12.4), (18, 27.6, 14.0), (18, 27.6, 10.8)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)], 0x4FC0FF, 0.1)
    casa(27.5, 25, 3, 5.8)
    casa(9, 23, 0, 4.4)
    casa(27, 17.5, -7, 4.8)
    M.cinta([V(18, 15, 18.6), V(18, 13, 19.7), V(18, 0.6, 20)], 4.2, 0x3FCDF6, V(0, 0, 1), 5, 0.1)
    for q in (-1.3, 0, 1.3):
        M.cinta([V(18 + q, 15.1, 18.8), V(18 + q, 13, 19.95), V(18 + q, 0.6, 20.3)], 0.5, 0xE2FFFF, V(0, 0, 1), 4, 0.0)
    M.estanque(18, 21, 4.6, None)
    M.petalo((30.5, 16.5, 9), V(1, 0.3, 0.3), V(-0.25, 0.8, 0.6), 14, 8, 0x3A6EE0, ORO, 0.06, 3, 0.3, c2=0x8FBCFF)
    cuelgan(18, 13.8, 5, 13, 9, 0.7)
    # The middle tree, left.
    M.tronco(-19, 6, 25, 7.6, 3.6, T, 4.6, 12, 0.6, 8, 8.5, [(-29, 33, 5), (-9, 33, 5), (-19, 33.5, -4), (-19, 33.5, 14)])
    M.lobulos((-19, 34.5, 5), 16, 3.8, HOJAS, 7, hojas=18)
    M.piso(-19, 13, 7, 11, MAD, 0xE5A53C, n=22)
    casa(-18, 13.3, 13, 5.6, False)
    casa(-28, 19, 5, 5)
    casa(-11.5, 18, 1, 4.2)
    M.petalo((-28.6, 14.4, 11), V(-1, 0.3, 0.3), V(0.25, 0.8, 0.6), 13, 7.6, 0x3A6EE0, ORO, 0.06, 3, 0.3, c2=0x8FBCFF)
    cuelgan(-19, 11.8, 7, 10.5, 8, 0.2)
    # The small one, behind.
    M.tronco(-1, -20, 17, 6, 2.8, T, 3.8, 10, 0.6, 7, 7, [(-7, 22.5, -21), (5, 22.5, -21), (-1, 23, -15)])
    M.lobulos((-1, 23.6, -21), 10.5, 3.0, HOJAS, 6, hojas=12)
    M.piso(-1, 12, -19, 8.8, MAD, 0xE5A53C, n=18)
    casa(5.6, 12.6, -15, 4.2)
    casa(-7.8, 12.6, -16, 3.8)
    cuelgan(-1, 10.8, -19, 8.4, 6)
    M.puente((-8.6, 13, 9), (5.2, 15, 8), 3.4, -1.4, PASO, 0xE5A53C, 9, 1.5)
    M.puente((-20, 13, -3.6), (-9, 12, -17), 3, 0.6, PASO, 0xE5A53C, 7, -3)
    M.puente((7, 12, -18), (19, 15, -8.2), 3, 0.6, PASO, 0xE5A53C, 7, -3)
    return M


def sab005():
    """The Living-together Centre: three great trees in flower, the covered amphitheatre and the tree of water through its decks."""
    M = Malla(5)
    T, MAD, LILA, VIOLETA, LUZ = 0x9C7445, 0xD3A171, 0xA64BE8, 0x7E5FD0, 0xFFC850
    HOJAS = [0x4E9420, 0x62A82A, 0x3F801A]

    def flores(x, y, z, rx, ry, sitios):
        for a, k, r in sitios:
            px, pz = polar(x, z, rx * k, a)
            h = y + ry * math.sqrt(max(0, 1 - k * k)) * 0.98
            for i in range(5):
                b = i * 2.4
                q = 0 if i == 0 else r * 0.8
                M.roseta(V(px + math.sin(b) * q, h + r * 0.3 - (0.1 * r if i else 0), pz + math.cos(b) * q), V(math.sin(a) * k * 0.6, 1, math.cos(a) * k * 0.6), r * 0.8, [0xB45CF0, 0xC77DF8, 0x9A45DC], 5)

    def quiosco(x, y, z, r):
        M.piso(x, y, z, r * 1.55, MAD, ORO, n=16)
        M.columnas(x, y, z, r * 0.95, r * 0.8, 7, 0.55, ORO)
        M.torno(x, z, [(r * 0.8, y, 0xFFC45E), (r * 0.8, y + r * 0.8, 0xB9812F)], ORO, 10, 0.5)
        M.cupula(x, y + r * 0.8, z, r * 1.08, r * 0.8, VIOLETA, ORO, 7, 3, brillo=0.42)

    def arco(x, z, r, y):
        """The golden boughs that hold a deck."""
        for i in range(4):
            a = i / 4 * TAU + 0.78
            px, pz = polar(x, z, r * 0.62, a)
            qx, qz = polar(x, z, r * 0.95, a)
            M.tubo([(px, 0, pz), (px, y * 0.55, pz), (qx, y - 0.6, qz)], [1.0, 0.8, 1.3], 0xE0A045, 5, 4, 0.6, LUZ)

    M.tronco(3, -17, 35, 12, 6.4, T, 8, 16, 0.7, 13, 10, [(-9, 43, -18), (15, 43, -18), (3, 44, -28), (3, 44, -7), (-5, 44, -9), (11, 44, -26)])
    M.lobulos((3, 44.5, -18), 18.5, 5.2, HOJAS, 8, hojas=24)
    flores(3, 44.5, -18, 18.5, 5.2, ((0.5, 0.42, 2.8), (2.4, 0.5, 2.6), (-1.4, 0.55, 2.8), (3.6, 0.2, 2.6), (1.4, 0.72, 2.4), (-0.4, 0.8, 2.4), (4.6, 0.7, 2.4)))
    M.tronco(-29, -5, 25, 9.6, 5, T, 6.2, 14, 0.6, 11, 8.5, [(-38, 32, -6), (-21, 32, -7), (-29, 33, 2), (-29, 33, -13)])
    M.lobulos((-29, 33.5, -6), 13.5, 4.4, HOJAS, 7, hojas=16)
    flores(-29, 33.5, -6, 13.5, 4.4, ((0.7, 0.45, 2.6), (-1.2, 0.5, 2.4), (2.8, 0.4, 2.4), (4.4, 0.7, 2.2), (1.9, 0.78, 2.2)))
    M.tronco(31, -7, 26, 10, 5.2, T, 6.6, 14, 0.6, 11, 8.5, [(22, 33.5, -8), (40, 33.5, -8), (31, 34, 0), (31, 34, -15)])
    M.lobulos((31, 35, -8), 14.5, 4.6, HOJAS, 7, hojas=18)
    flores(31, 35, -8, 14.5, 4.6, ((-0.6, 0.45, 2.8), (1.6, 0.55, 2.6), (3.4, 0.35, 2.6), (0.4, 0.78, 2.2), (-2.2, 0.75, 2.2)))

    # The tree of water through its two ringed decks.
    ax, az = -12, 8
    with M.adorno((ax, 0.5, az), 47.5, 24):
        M.arbol_agua(ax, az, 0.5, 48, 2.0, 12, 9, 0x0590D6, giro=0.3, c2=0x30C8F6, copa=0.46)
    for x, z, r, y in ((ax, az, 12, 17.5), (16, 15, 16.4, 11), (3, -17, 14.5, 21)):
        for i in range(12):
            px, pz = polar(x, z, r * 0.97, i / 12 * TAU + 0.1)
            M.bola((px, y + 1.9, pz), 0.55, 0xFFD060, 0xFFF4C0, 4, 2, 0.0)
    M.estanque(ax, az, 10, n=16)
    for i in range(9):
        px, pz = polar(ax, az, 11.6, i / 9 * TAU)
        M.mata((px, 0, pz), 1.8, [0xB45CF0, 0xC77DF8] if i % 2 else HOJAS, 3)
    for y, r in ((9, 8.4), (17.5, 12)):
        for q, col in ((r, MAD),):
            M.torno(ax, az, [(4.2, y, col), (r * 0.97, y, mezcla(col, 0xFFFFFF, 0.12)), (r, y, ORO), (r, y - 1, 0xB87A34), (r * 0.8, y - 1.7, 0x6B4526), (4.2, y - 1.2, 0x5B3A20), (4.2, y, ORO)], col, 22)
        M.torno(ax, az, [(r * 0.96, y + 0.95, ORO), (r * 0.98, y + 1.3, 0xFFDC86)], ORO, 22)
        M.torno(ax, az, [(4.5, y + 0.8, ORO), (4.5, y + 1.3, 0xFFDC86)], ORO, 14)
        for i in range(11):
            px, pz = polar(ax, az, r * 0.965, i / 11 * TAU)
            M.palo((px, y, pz), 1.7, 0.4, ORO, i / 11 * TAU)
    arco(ax, az, 11, 17)

    # The amphitheatre: stage with its flower, steps, and the violet shell with golden ribs, open to the front.
    bx, bz, by = 16, 15, 11
    M.tronco(bx, bz, by, 7, 4.4, T, 7.6, 14, 0.5, 11, 5)
    for a in (0.9, -0.9, 2.4, -2.4):
        px, pz = polar(bx, bz, 11, a)
        M.tubo([(px, 0, pz), (px, by * 0.6, pz), (polar(bx, bz, 14, a)[0], by - 1, polar(bx, bz, 14, a)[1])], [1.3, 1, 1.5], 0xE0A045, 5, 3, 0.6, LUZ)
    M.piso(bx, by, bz, 16.4, 0xC79877, ORO, n=28)
    for i in range(8):
        a = i / 8 * TAU
        d = V(math.sin(a), 0, math.cos(a))
        l = V(d[2], 0, -d[0])
        o = V(bx, by + 0.14, bz + 5)
        M.pon([o, o + d * 2 + l * 0.8, o + d * 4, o + d * 2 - l * 0.8], [(0, 1, 2), (0, 2, 3)], 0xFFCB4F, 0.4)
    for i in range(5):
        r0, r1, y = 7.2 + i * 1.65, 8.85 + i * 1.65, by + 0.9 + i * 1.0
        M.torno(bx, bz + 1.5, [(r0, y - 0.95, 0x7F5560), (r0, y, 0xD9AFA0), (r1, y, 0xB98C8C)], MAD, 16, 1.0, math.pi * 0.52, math.pi * 0.96)
    M.torno(bx, bz + 1.5, [(15.4, by + 5.4, 0x8B5E3C), (15.4, by, 0x6B4526)], MAD, 16, 1.0, math.pi * 0.52, math.pi * 0.96)
    na, nk = 10, 4
    cas = lambda i, k, s=1.0: V(bx + math.sin(math.pi * (0.46 + 1.08 * i / na)) * 16.3 * math.cos(k / nk * math.pi / 2) * s, by + 5.6 + 10.4 * math.sin(k / nk * math.pi / 2) * s + (1.2 if i in (0, na) else 0) * (1 - k / nk), bz + 2.2 + math.cos(math.pi * (0.46 + 1.08 * i / na)) * 16.3 * math.cos(k / nk * math.pi / 2) * s + 5.4 * math.sin(k / nk * math.pi / 2))
    for i in range(na):
        for k in range(nk):
            q = mezcla(VIOLETA, 0xE6D6FF, 0.15 + 0.5 * (((i * 3 + k * 2) % 5) / 4))
            M.pon([cas(i, k), cas(i + 1, k), cas(i + 1, k + 1), cas(i, k + 1)], [(0, 1, 2), (0, 2, 3)], q, 0.35)
            if k < 3:
                M.cinta([cas(i, k, 1.02), cas(i + 1, k + 1, 1.02)], 0.32, 0xFFD36A, uni(cas(i, k) - V(bx, by, bz)), 1, 0.3)
                M.cinta([cas(i + 1, k, 1.02), cas(i, k + 1, 1.02)], 0.32, 0xFFD36A, uni(cas(i, k) - V(bx, by, bz)), 1, 0.3)
    M.tubo([cas(0, k) for k in range(nk + 1)] + [cas(na, k) for k in range(nk - 1, -1, -1)], [0.62], ORO, 5, 14, 0.4)
    M.tubo([cas(i, 0) for i in range(na + 1)], [0.5], ORO, 4, 14, 0.4)
    for i in (0, 2, 4, 6, 8, 10):
        p = cas(i, 0)
        M.tubo([(p[0], by, p[2]), tuple(p)], [0.7, 0.5], ORO, 5, 1)

    quiosco(-37, 18, 3, 4.6)
    quiosco(38, 17, 5, 5)
    quiosco(-7, 31, -10, 5)
    quiosco(14, 27, -9, 4.4)
    M.piso(3, 21, -17, 14.5, MAD, ORO, n=24)
    M.piso(3, 29, -17, 11.4, MAD, ORO, n=22)
    # The broad terrace behind the amphitheatre, from the ring of the water to the right tree, on its lit arches.
    M.puente((ax + 10, 17.5, az - 6), (10, 20, -6), 7, 0.6, MAD, ORO, 5, 1)
    M.puente((10, 20, -6), (26, 17.6, -1), 7, 0.8, MAD, ORO, 6, -2)
    for x, z in ((2, 0), (12, -3), (22, -1), (-22, 4), (-3, -5)):
        M.tubo([(x - 2.4, 0, z + 1), (x - 2, 12, z + 0.6), (x, 17, z), (x + 2, 12, z - 0.6), (x + 2.4, 0, z - 1)], [0.9, 0.8, 1.2, 0.8, 0.9], 0xE0A045, 5, 8, 0.6, LUZ)
    M.piso(-29, 18, -4, 11, MAD, ORO, n=20)
    M.piso(31, 17.4, -5, 11.4, MAD, ORO, n=20)
    M.puente((ax - 9, 17.5, az - 7), (-25, 18, 3), 5, 0.4, MAD, ORO, 5)
    M.puente((ax + 9, 17.5, az - 8), (-3, 21, -6), 3.6, 0.4, MAD, ORO, 5)
    M.puente((ax + 8, 9, az + 2), (3, by, 11), 3.4, 0.5, MAD, ORO, 4)
    M.puente((15, 21, -14), (24.6, 17.4, -8), 3.4, 1.2, MAD, ORO, 6)
    M.puente((-24, 18, -9), (-9, 21, -15), 3.4, 1.4, MAD, ORO, 7, 2)
    for x, y, z, l in ((-43, 17, 6, 6), (-32, 17, 9, 6), (44, 16, 8, 6), (33, 16, 10.6, 5), (4, 10, 22, 6), (28, 10, 22, 6), (1, 28, -7, 5), (-19, 16, 17, 5), (12, 20, -28, 7), (-6, 20, -26, 7)):
        M.cuelga((x, y, z), l, 0x4E9422, 0x86C238, 1.2)
    for x, y, z, g in ((ax - 6, 16.4, az + 10.6, -0.5), (bx - 8, by - 1, bz + 12.6, -0.5), (bx + 8, by - 1, bz + 12.6, 0.5), (3, 19.6, -30.2, math.pi)):
        M.pendon((x, y, z), 2.8, 7.4, ORO, 0xF3E2FF, g)
    return M


def sab006():
    """The Food Centre (plate RTS-00): three fruit trees close together, the tall one behind; glass garden domes on wide decks; the
    red apple in its golden ring among three solar petals; the tree of water rising from its pool to the emblem."""
    M = Malla(6)
    T, MAD, AMAR, VIDRIO = 0xC8873E, 0xE0AE58, 0xF2A922, 0x6FB4E0
    HOJAS = [0x6CB426, 0x82C832, 0x58A01E]

    def huerto(x, y, z, r):
        M.piso(x, y, z, r * 1.32, MAD, AMAR, n=20, cristal=0x9BD8EE, alto=1.7)
        M.torno(x, z, [(r * 0.92, y + 0.3, 0x3F8A1E), (r * 0.6, y + r * 0.18, 0x58A82A), (0.01, y + r * 0.24, 0x7CC43A)], 0x3F8A1E, 10, 0.5)
        M.cupula(x, y + 0.3, z, r, r * 0.68, VIDRIO, 0xF7C95A, 8, 4, w=r * 0.022, dentro=0x62B09A, brillo=0.3)

    def frutal(x, y, z, rx, ry, m, giro):
        M.lobulos((x, y, z), rx, ry, HOJAS, 7, hojas=round(rx * 1.5), bajo=0x2C5E12, hoja=0.32)
        for i in range(m):
            a = giro + i * 2.39996
            k = 0.3 + 0.62 * ((i * 0.618) % 1)
            px, pz = polar(x, z, rx * k, a)
            r = rx * 0.105
            h = y + ry * (1.0 - 0.9 * k * k) + r * 0.7
            M.bola((px, h, pz), r, *((0xE8A800, 0xFFE25A) if i % 3 == 2 else (0xB81414, 0xFF5038)), 7, 4, 0.2)

    M.tronco(0, -15, 46, 8.6, 4.8, T, 7, 16, 0.5, 13, 16, [(-9, 52, -16), (9, 52, -16), (0, 53, -24), (0, 53, -7)])
    frutal(0, 53, -15, 16, 5.4, 9, 0.3)
    for s in (-1, 1):
        x = s * 17
        M.tronco(x, 5, 25, 7.6, 4.6, T, 9, 14, 0.5, 12, 15, lob=0.2)
        M.tronco(x + s * 3, -1, 13, 4.4, 3.2, T, 4.4, 10, 0.4, 0, ramas=[(x - s * 4, 41, -2), (x + s * 10, 41, -2), (x + s * 3, 42, -8), (x + s * 3, 42, 4)], suelo=25)
        frutal(x + s * 3, 42.5, -2, 11.5, 4.4, 7, s)
        huerto(x + s * 2, 26, 8, 10.5)
        huerto(s * 9, 34, -6, 6.2)
        huerto(s * 9.5, 16.5, -2, 5.6)
        M.tubo([(s * 4, 12, -13), (s * 7, 22, -9), (s * 9, 33, -6)], [2.4, 1.8, 2.6], T, 6, 5)
        M.tubo([(s * 13, 6, 2), (s * 10, 12, -1), (s * 9.5, 16, -2)], [2.0, 1.6, 2.4], T, 6, 4)
        for i in range(4):
            px, pz = polar(x, 5, 13, i / 4 * TAU + 0.6)
            M.mata((px, 0, pz), 2.2, HOJAS, 3)
    # The emblem: three solar petals, the golden ring and the apple, leaning back to be read from above.
    c = V(0, 35, 13)
    n = uni(V(0, 0.55, 1))
    u = uni(V(0, 1, -0.55))
    w = V(1, 0, 0)
    for a, l in ((0, 21), (1.32, 17.5), (-1.32, 17.5)):
        M.petalo(c + n * -0.6, u * math.cos(a) + w * math.sin(a), n, l, 11.5, 0x1C4FC0, 0xFFC02E, 0.05, 3, 0.15, 0.56, 0x3F74E6)
    M.tubo([c + (u * math.cos(k / 18 * TAU) + w * math.sin(k / 18 * TAU)) * 7.2 for k in range(19)], [0.95], 0xFFC02E, 5, 18, 0.15)
    M.pon([c + n * -0.2] + [c + n * -0.2 + (u * math.cos(k / 18 * TAU) + w * math.sin(k / 18 * TAU)) * 7 for k in range(18)], [(0, k + 1, (k + 1) % 18 + 1) for k in range(18)], 0x123A9A, 0.2)
    M.bola(c + n * 1.2, (6.2, 6.0, 5.2), 0xA90F12, 0xFF3B2A, 14, 8, 0.15)
    M.bola(c + n * 5.4 + u * 2.4 - w * 2.4, (1.4, 1.7, 0.9), 0xFF8A74, 0xFFC9BC, 6, 3, 0.0)
    M.tubo([c + V(0, 6.2, 1.2), c + V(0.4, 9.4, 1.8)], [0.6, 0.45], 0x5B3618, 5, 1, 0.2)
    M.petalo(c + V(0.4, 8, 2.2), V(1, 0.55, 0.3), V(-0.3, 1, 0.7), 6.6, 3.8, 0x54A81E, 0x3C8212, 0.05, 2, 0.1, 0.5, 0xA3E04A)
    # The tree of water, from its pool to the emblem.
    with M.adorno((0, 0.5, 13), 30.5, 17):
        M.arbol_agua(0, 13, 0.5, 31, 3.2, 6.4, 9, 0x0590D6, puntas=False, giro=0.2, c2=0x30C8F6, copa=0.42)
    M.estanque(0, 15, 11, n=18)
    return M


def bio001(madera=11500):
    """BIO-001-A, the colossal Commander of Water: THE SAME TREE as the open world's (comandante_forma.py: its trunk, roots, boughs and
    where each leaf, flower and river-fruit goes), each part made light on its own way, never the whole simplified: the wood's skin
    with few triangles and its bark's colours in its corners, fewer leaves but larger, with their lobes and golden edge; the
    flowers and fruits, light ones in the same places. What is under the water stays out: here its lake is drawn from above."""
    import comandante_forma as F
    import comandante_piezas as Q
    import fast_simplification
    from comandante_colosal import colocar

    M = Malla(7)
    eje = lambda a: np.column_stack([np.asarray(a)[:, 0], np.asarray(a)[:, 2], -np.asarray(a)[:, 1]])
    A = F.monta()
    X, T, campo, lo, P, ids, V2, NU = F.piel(A)
    # Under the water nothing is seen: out before the budget is shared.
    T = T[(X[T][:, :, 2] > -1.0).any(1)]
    for agg in (5, 7, 9):  # (one pass stops short of the target)
        if len(T) > madera * 1.05:
            X, T = fast_simplification.simplify(np.asarray(X, np.float32), np.asarray(T, np.int32), target_count=madera, agg=agg)
    X, T = np.asarray(X, float), np.asarray(T, np.int64)
    _, UV, C, negro = F.vestir(X, T, campo, lo, 0.45, P, ids, V2, NU)
    tex = Q.corteza(256)[0]
    tex = tex.reshape(32, 8, 32, 8, 3).mean((1, 3))  # the bark's picture as seen from afar
    uv = np.asarray(UV).reshape(-1, 2) % 1
    t = tex[np.minimum(31, (uv[:, 1] * 32).astype(int)), np.minimum(31, (uv[:, 0] * 32).astype(int))]
    suma, cuantos = np.zeros((len(X), 3)), np.zeros((len(X), 1))
    np.add.at(suma, T.ravel(), t)
    np.add.at(cuantos, T.ravel(), 1)
    c = suma / np.maximum(1, cuantos) * C * 1.25
    M.pon(eje(X), T[~negro], np.clip(c, 0, 1), 0.35)
    M.pon(eje(X), T[negro], 0x08080C, 0.2)
    # The twigs apart from the skin (those that show), and the turquoise channels, wider than life: they are its mark from afar.
    for w, k in A.tubos:
        r = w[:, 3].max()
        if 0.4 <= r < 0.8 and w[:, 2].max() > 0:
            w = w[np.linspace(0, len(w) - 1, 4).astype(int)]
            M.tubo(list(eje(w[:, :3])), [max(0.35, float(q)) for q in w[:, 3]], 0xA88254, 3, 3, 0.4)
    for w in A.canales:
        w = np.asarray(w)
        w = w[w[:, 2] > 0]
        if len(w) > 3:
            w = w[np.linspace(0, len(w) - 1, max(3, min(12, len(w) // 5))).astype(int)]
            M.tubo(list(eje(w[:, :3])), [0.5], 0x35DADA, 3, len(w) - 1, 0.0)

    def lleva(o, puntos, escala=1.0):
        """Points of a piece's own space, where the open world's tree has that piece."""
        R, p = colocar(o)
        return eje(np.asarray(puntos, float) @ (R.T * escala) + p)

    # The leaves: its own leaf (plate 07) with five lobes on each side, two thirds of them, larger.
    ORLA, HOJA, NERVIO = lin(0x3A2F22), lin(0x15131A), lin(0x24212B)
    hojas = [o for o in A.org if o[0].startswith("hoja")]
    ts = (0.12, 0.3, 0.42, 0.62, 0.74, 0.92)
    for n, o in enumerate(hojas):
        if n % 3 == 2:
            continue
        cae = (0.30, 0.20, 0.42)[int(o[0][-1])]
        z = lambda t: 0.16 * math.sin(min(1, t * 1.25) * math.pi * 0.72) - cae * t**2.3
        ancho = lambda t: 0.29 * math.sin(math.pi * ((t - 0.055) / 0.945) ** 0.72) ** 0.72
        eje_ = [(0, 0, 0)] + [(t * (1 - 0.13 * t * t), 0, z(t)) for t in (0.4, 0.72)] + [(0.92, 0, z(1) - 0.03)]
        v, col, f = list(eje_), [HOJA, NERVIO, NERVIO, ORLA], []
        for s in (-1, 1):
            b = len(v)
            for i, t in enumerate(ts):
                w = ancho(t) * (1.0 if i % 2 else 0.76) if i else ancho(t) * 0.9
                v.append((t * (1 - 0.13 * t * t) + (0.05 if i % 2 else 0), s * w, z(t) - 0.42 * w * t + 0.05 * w))
                col.append(ORLA if i % 2 else HOJA)
            f += [(0, b, b + 1), (0, b + 1, 1), (1, b + 1, b + 2), (1, b + 2, b + 3), (1, b + 3, 2), (2, b + 3, b + 4), (2, b + 4, b + 5), (2, b + 5, 3)]
        M.pon(lleva(o, v, 1.2), f, np.array(col), 0.35)
        # Its golden veins, thin: the middle one and a pair to its lobes, just over the leaf.
        x = lambda t: t * (1 - 0.13 * t * t)
        g = [(0, -0.012, 0.012), (0, 0.012, 0.012), (x(0.72), 0, z(0.72) + 0.012)]
        for s in (-1, 1):
            w = ancho(0.62) * 0.92
            g += [(x(0.36), 0, z(0.36) + 0.014), (x(0.42), 0, z(0.42) + 0.014), (x(0.62) + 0.04, s * w, z(0.62) - 0.42 * w * 0.62 + 0.05 * w + 0.012)]
        M.pon(lleva(o, g, 1.2), [(0, 1, 2), (3, 4, 5), (6, 7, 8)], 0xD09A3A, 0.2)

    def flor(o, k):
        v, f, col = [], [], []
        for m, r, h, g0 in ((7, 1.0, 0.28, 0.0), (5, 0.6, 0.62, 0.4)):
            for i in range(m):
                g = g0 + i / m * TAU
                d, l = V(math.cos(g), math.sin(g), 0), V(-math.sin(g), math.cos(g), 0)
                b = len(v)
                e = d * r * 0.5 + V(0, 0, h * 0.4)
                v += [V(0, 0, 0), e + l * r * 0.3, d * r + V(0, 0, h), e - l * r * 0.3]
                f += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
                col += [lin(0xFFB03A), lin(0xFFE9BE), lin(0xFFF8E6), lin(0xFFE9BE)]
        q = lleva(o, v, k)
        M.pon(q, f, np.array(col), 0.1)
        M.bola(lleva(o, [(0, 0, 0.2)], k)[0], float(np.linalg.norm(q[2] - q[0])) * 0.2, 0xFF9A14, 0xFFEE7A, 5, 3, 0.0)

    flores = sorted((o for o in A.org if o[0] == "flor"), key=lambda o: -o[4])
    for i, o in enumerate(flores):
        if i < 44:
            flor(o, 1.35 if o[4] < 6 else 1.15)
    for i, o in enumerate(o for o in A.org if o[0] == "capullo"):
        if i % 3 == 0:
            p = lleva(o, [(0, 0, 0), (0, 0, 1.0)], 1.5)
            M.tubo([p[0], (p[0] + p[1]) / 2, p[1]], [0.5, 1.3, 0.1], 0xFFE2B0, 4, 2, 0.1)
    for i, o in enumerate(o for o in A.org if o[0] == "mata"):
        if i % 10 == 0:
            M.mata(lleva(o, [(0, 0, 0)])[0], o[4] * 1.1, VERDES, 3)
    # The river-fruits: glass over glowing water, golden ribs; and the thin river of each down to the lake.
    for o in (o for o in A.org if o[0] == "fruto"):
        n = 9
        g = [k / n * TAU for k in range(n)]
        perfil = ((0.05, -1.4, 0xF4FFFF), (0.5, -0.98, 0x8CFFF2), (0.96, -0.28, 0x2CDCCC), (0.95, 0.4, 0x5CC8A4), (0.5, 1.0, 0x8CA648), (0.12, 1.3, 0xA88254))
        M.malla([lleva(o, [(r * math.cos(a), r * math.sin(a), h) for a in g]) for r, h, _ in perfil], np.array([lin(q) for *_, q in perfil]), 0.1)
        for i in range(6):
            a = i / 6 * TAU
            d, l = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
            M.malla([lleva(o, [d * r - l * w + V(0, 0, h), d * r + l * w + V(0, 0, h)]) for r, h, w in ((0.14, 1.42, 0.08), (0.7, 1.08, 0.24), (1.08, 0.4, 0.13), (1.04, -0.3, 0.05), (0.52, -0.98, 0.04))], 0xB08A54, 0.3, False)
    for x, y, z, r in A.rios:
        p = eje([(x, y, z)])[0]
        for a, tono in ((0.0, 0xC8F6F8), (math.pi / 2, 0x8FE6EC)):
            M.cinta([p, V(p[0], 0.8, p[2])], max(0.5, r * 0.5), tono, V(math.sin(a), 0, -math.cos(a)), 1, 0.0)
        M.torno(p[0], p[2], [(1.2, 1.0, 0xF4FFFF), (4.2, 0.9, 0x8DF6F2)], 0x8DF6F2, 7, 0.0)
    # Its lake, with an uneven shore (never a plate): deep under the tree, light at its edge.
    orilla = [82 + 2.6 * math.sin(3 * k / 28 * TAU) + 1.8 * math.sin(5 * k / 28 * TAU + 1) for k in range(28)]
    M.malla([[(math.sin(k / 28 * TAU) * orilla[k] * q, 0.6, math.cos(k / 28 * TAU) * orilla[k] * q) for k in range(28)] for q in (0.0, 0.55, 0.9, 1.0)], np.array([lin(0x0A4A58), lin(0x0E6E7C), lin(0x1A9CA4), lin(0x74DCD0)]), 0.3)
    return M


def bio001_mini():
    """A small Commander, an extension of the colossal one (BIO-001-A «Extensiones mini»): threads of water pressed into a clear trunk,
    bare branches open to the sky and its lake below; no bark, no flowers, no core of its own. Drawn as SAB-005's plate draws its own."""
    M = Malla(8)
    AGUA, CLARA = 0x06A6E2, 0x62E6FF
    orilla = [26 + 1.2 * math.sin(3 * k / 20 * TAU) + 0.9 * math.sin(5 * k / 20 * TAU + 1) for k in range(20)]
    M.malla([[(math.sin(k / 20 * TAU) * orilla[k] * q, 0.5, math.cos(k / 20 * TAU) * orilla[k] * q) for k in range(20)] for q in (0.0, 0.5, 0.88, 1.0)], np.array([lin(0xA8F6FF), lin(0x10A4DC), lin(0x0A78B8), lin(0x58D8EE)]), 0.0)
    for k in (0.42, 0.7):
        M.torno(0, 0, [(26 * k, 0.62, 0xD8FFFF), (26 * (k + 0.035), 0.62, 0xD8FFFF)], 0xD8FFFF, 20, 0.0)
    for i in range(7):
        a = i / 7 * TAU + 0.3
        M.tubo([V(math.sin(a) * 3.6, 8, math.cos(a) * 3.6), V(math.sin(a) * 8, 2.4, math.cos(a) * 8), V(math.sin(a + 0.25) * 16, 0.6, math.cos(a + 0.25) * 16)], [1.8, 1.2, 0.25], AGUA, 4, 4, 0.0, CLARA)
    M.torno(0, 0, [(8.5, 0.5, 0xB8FAFF), (5.4, 6, 0x2CC8F4), (4.3, 16, AGUA), (4.0, 30, AGUA), (4.8, 40, 0x2CC8F4)], AGUA, 9, 0.0)
    for i in range(4):
        a = i / 4 * TAU
        M.cinta([V(math.sin(a + y / 14) * (4.5 + (0 if y > 8 else (8 - y) * 0.5)), y, math.cos(a + y / 14) * (4.5 + (0 if y > 8 else (8 - y) * 0.5))) for y in (2, 10, 20, 30, 40)], 1.2, 0xD8FFFF, V(math.sin(a), 0, math.cos(a)), 8, 0.0)
    # Its branches go out and then up, as a candelabrum, each with its twigs and a drop of light at its tip.
    for i in range(10):
        a = i / 10 * TAU + 0.2
        k = (1.0, 0.62, 0.84)[i % 3]
        d = V(math.sin(a), 0, math.cos(a))
        l = V(d[2], 0, -d[0])
        o = V(0, 37, 0) + d * 1.5
        fin = o + d * 27 * k + l * 3 + V(0, 24 + 12 * (1 - k) / 0.38, 0)
        M.tubo([o, o + d * 11 * k + V(0, 5, 0), o + d * 22 * k + l * 1.5 + V(0, 11, 0), o + d * 27 * k + l * 3 + V(0, 19, 0), fin], [2.5, 1.9, 1.2, 0.7, 0.25], AGUA, 4, 8, 0.0, CLARA)
        m = o + d * 17 * k + V(0, 8.5, 0)
        for b, h, w in ((a + 1.0, 13, 7), (a - 0.9, 16, 6), (a + 0.2, 10, 9)):
            e = m + V(math.sin(b), 0, math.cos(b)) * w * k + V(0, h, 0)
            M.tubo([m, m + V(math.sin(b), 0, math.cos(b)) * w * k + V(0, h * 0.35, 0), e], [0.8, 0.5, 0.2], 0x1CBDF2, 3, 3, 0.0, 0x9CF2FF)
            M.bola(e, 0.8, 0xF4FFFF, None, 4, 2, 0.0)
        M.bola(fin, 1.2, 0xF4FFFF, None, 4, 2, 0.0)
    M.tubo([(0, 38, 0), (1.5, 52, 0.5), (0, 66, 0)], [3.4, 1.8, 0.3], AGUA, 5, 4, 0.0, CLARA)
    return M


# Berón 2026-12-27: «entonces para rts se tendrían que elevar para que sean más altos y así igualarlos»: each one of the Sabana's on
# longer trunks than its plate's (from, to: where they are bare; how much more; the whole, a little taller).
ELEVA = {
    "sab-001": (3, 15, 27, 1.14),
    "sab-002": (2, 7.5, 27, 1.14),
    "sab-003": (3, 8, 23, 1.12),
    "sab-004": (3, 10.5, 24, 1.14),
    "sab-005": (2.5, 7.5, 30, 1.14),
    "sab-006": (4, 14, 11, 1.06),
}

EDIFICIOS = {"sab-001": sab001, "sab-002": sab002, "sab-003": sab003, "sab-004": sab004, "sab-005": sab005, "sab-006": sab006, "bio-001": bio001, "bio-001-mini": bio001_mini, **EDIFICIOS_POLO, **EDIFICIOS_POLO_SOLAR, **EDIFICIOS_ABISMO, **EDIFICIOS_CIUDAD, **EDIFICIOS_OASIS, **EDIFICIOS_NUBES, **EDIFICIOS_TIERRA}

if __name__ == "__main__":
    args = sys.argv[1:]
    glb = None
    if "--glb" in args:
        i = args.index("--glb")
        glb = args[i + 1]
        os.makedirs(glb, exist_ok=True)
        del args[i : i + 2]
    for k in args or EDIFICIOS:
        M = EDIFICIOS[k]()
        if k in ELEVA:
            for m in (M, M.tela, M.vidrio, M.mini):
                if m and m.n:
                    m.eleva(*ELEVA[k])
        n, b, t = M.guarda(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), k)
        if glb:
            M.guarda(os.path.join(glb, f"{k}.glb"), k)
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.0f} × {t[1]:.0f} × {t[2]:.0f} m", flush=True)
