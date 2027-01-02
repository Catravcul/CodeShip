"""THE INSIDES OF EARTH MEDIO'S TEN BUILDINGS, from the small pictures of Berón's plates of 2027-01-02 («Santuario-de-la-tierra/Edificios»;
docs/design/earth-medium.md «Los interiores»): a hall with its lift and, round it, the rooms each plate shows. Made as the clouds'
(nubes_salas.py), whose pieces and those rooms that are the same trade it takes, in living wood: boughs instead of ribs of ivory, wisteria and lamps of mushroom.

    python3 tools/blender/tierra_salas.py [energia taller …]     public/modelos/tierra/sala-<id>.glb.gz and src/modules/earth-medium/data/salas.json

Metres, y up, y = 0 their floor; a room is drawn on its own, its door towards +z and what it is for at its back.
"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import nubes_salas as S  # noqa: E402
import rts_nubes as R  # noqa: E402
from rts_piezas import TAU, V, curva, lin, mezcla  # noqa: E402
from rts_polo import UP, dirs  # noqa: E402
from rts_tierra import CLARA, CORTEZA, HONGO, HONGO2, LILA, LILA2, MADERA, MAGNOLIA, PIEDRA, PIEDRA2, ROSA, SOIL, VERDES, VIENTRE, Tierra  # noqa: E402

rad = math.radians
TABLA, TABLA2 = 0xF0DCB4, 0xB98A52
for _k, _v in dict(MARFIL=TABLA, MARFIL2=TABLA2, LILA3=0xE8D8F4).items():
    setattr(S, _k, _v)
ORO, ORO2, ACERO, ACERO2, GRAFITO, NOCHE, CIAN = S.ORO, S.ORO2, S.ACERO, S.ACERO2, S.GRAFITO, S.NOCHE, S.CIAN
COBRE, COBRE2, AMBAR, VERDE_P = 0xB8602C, 0xF09A58, 0xFFB43C, 0x0C3A2C


class SalasTierra(S.Salas, Tierra):
    pared = 0xFFE2AC

    def suelo(self, r, c=0xF4E6CC, **o):
        super().suelo(r, c, **o)

    def cascara(self, r, alto=7.0, ribs=10, **o):
        """The same shell, with a living bough up each rib, wisteria from its ring and lamps of mushroom by the walls."""
        super().cascara(r, alto, ribs, **o)
        puertas, hueco = o.get("puertas", ((0, 2.3),)), o.get("hueco", 0.3)
        libre = lambda a, m: all(abs((a - p + 180) % 360 - 180) * rad(1) * r > w + m for p, w in puertas)
        for i in range(ribs):
            a = (i + 0.5) / ribs * 360
            if not libre(a, 0.5):
                continue
            g = rad(a)
            P = lambda q, y, e=0.0: self._P(g + e, r * q, y)
            self.rama([P(1.04, -0.3, 0.05), P(1.02, alto * 0.22, -0.04), P(1.02, alto * 0.45, 0.04), P(0.84, alto * 0.8, -0.05), P(hueco, alto, 0.02)], [0.34, 0.24, 0.19, 0.14, 0.08], 12, 6, CORTEZA, MADERA)
            for s in (-1, 1):
                self.tubo([P(1.03, 0.35, s * 0.02), P(1.05, 0.1, s * 0.07), P(1.02, -0.3, s * 0.13)], [0.16, 0.12, 0.05], CORTEZA, 5, 4, 0.8)
            if i % 3 == 1:
                self.glicina(P(0.8, alto * 0.82), min(2.4, alto * 0.28), 3)
            if i % 4 == 2 and libre(a, 2.2) and r > 8:
                q = P(0.9, 0)
                self.hongo((q[0], 0, q[2]), 0.42, 1.3)


# ── THE PIECES OF THIS SANCTUARY ─────────────────────────────────────────────────────────────────────────────────────────────
def puesto_feria(M, c=LILA, cosa=None, w=2.6):
    """A stall: its counter with what it sells, its awning in stripes. Who sells is behind."""
    M.caja((0, 0, 0.5), (w, 0.95, 0.6), MADERA)
    M.caja((0, 0.95, 0.5), (w * 1.05, 0.07, 0.72), CLARA)
    for s in (-1, 1):
        for z in (-0.9, 0.75):
            M.tubo([(s * w * 0.5, 0, z), (s * w * 0.5, 2.6 if z < 0 else 2.25, z)], 0.06, CORTEZA, 6, 1)
    n = 8
    for i in range(n):
        x0, x1 = (-0.54 + 1.08 * i / n) * w, (-0.54 + 1.08 * (i + 1) / n) * w
        k = mezcla(c, 0xFFFFFF, 0.85 if i % 2 else 0.0)
        M.malla([[(x0, 2.6, -1.0), (x1, 2.6, -1.0)], [(x0, 2.65, 0.0), (x1, 2.65, 0.0)], [(x0, 2.25, 1.15), (x1, 2.25, 1.15)], [(x0, 1.98, 1.18), (x1, 1.98, 1.18)]], k, 0.5, False)
    for x in (-0.6, 0.6):
        M.bola((x * w * 0.5, 2.0, 0.4), (0.12, 0.17, 0.12), AMBAR, 0xFFF0C0, 7, 4, 0.0)
    if cosa:
        for i in range(round(w / 0.3) - 1):
            cosa(M, -w / 2 + 0.32 + i * 0.3, 1.02, i)


fruta = lambda M, x, y, i: [M.bola((x + a, y + 0.08 + b, 0.5 + d), 0.09, mezcla(c, 0x402010, 0.15), c, 6, 4, 0.5) for c in [(0xE8402A, 0xF0A030, 0x8CC83A, 0xD860A0)[i % 4]] for a, b, d in ((-0.08, 0, -0.1), (0.08, 0, -0.1), (0, 0, 0.1), (0, 0.13, 0))]
artesania = lambda M, x, y, i: M.torno(x, 0.5, [(0.07, y, S.BARRO), (0.11, y + 0.14, (0xC87A4A, 0xF4E8D8, 0x9A6AC0)[i % 3]), (0.05, y + 0.26, S.BARRO), (0.08, y + 0.32, 0xF4E8D8)], S.BARRO, 8)


def cinta_correr(M):
    """A treadmill; who runs looks to +z."""
    M.caja((0, 0.06, 0), (0.85, 0.16, 2.0), GRAFITO)
    M.caja((0, 0.22, -0.05), (0.6, 0.015, 1.8), 0x14181E)
    for s in (-1, 1):
        M.tubo([(s * 0.38, 0.2, 0.75), (s * 0.38, 1.2, 0.95)], 0.045, ACERO2, 6, 1)
        M.tubo([(s * 0.38, 1.1, 0.9), (s * 0.38, 1.05, 0.25)], 0.035, GRAFITO, 6, 1)
    M.panel((0, 1.32, 0.92), 180, 0.72, 0.4, "grafico", 12)


def estatico(M):
    """A bicycle that goes nowhere."""
    M.caja((0, 0, 0), (0.16, 0.08, 1.3), GRAFITO)
    for z in (-0.6, 0.6):
        M.caja((0, 0, z), (0.6, 0.07, 0.1), GRAFITO)
    M.tubo([(0, 0.05, -0.1), (0, 0.9, -0.35)], 0.05, ACERO2, 6, 1)
    M.bola((0, 0.95, -0.37), (0.15, 0.07, 0.19), GRAFITO, 0x4A5262, 8, 4)
    M.tubo([(-0.05, 0.45, 0.42), (0.05, 0.45, 0.42)], 0.34, COBRE, 16, 1)
    for s in (-1, 1):
        M.cara([V(s * 0.055, 0.45 + math.sin(q) * 0.34, 0.42 + math.cos(q) * 0.34) for q in np.linspace(0, TAU, 17)[:-1]], COBRE2, 0.5)
    M.tubo([(0, 0.4, 0.42), (0, 1.15, 0.5)], 0.045, ACERO2, 6, 1)
    M.tubo([(-0.28, 1.2, 0.36), (0, 1.17, 0.5), (0.28, 1.2, 0.36)], 0.03, GRAFITO, 5, 4)


def cana(M, x, z, h, r=0.09):
    """A technical cane: its rings, and its narrow leaves."""
    d = V(M.az.uniform(-0.3, 0.3), 0, M.az.uniform(-0.3, 0.3))
    n = max(4, round(h / 0.75))
    P = [V(x, 0, z) + d * (k / n) ** 2 + UP * h * k / n for k in range(n + 1)]
    for k, (a, b) in enumerate(zip(P, P[1:])):
        M.tubo([a, b], [r, r * 0.93], mezcla(0x6A9A2E, 0xA8CC4A, M.az.random() * 0.6), 6, 1, 0.9)
        M.tubo([b - UP * 0.03, b + UP * 0.03], r * 1.16, 0xD8D890, 6, 1, 0.6)
        if k > n * 0.4:
            for i in range(3):
                e, _ = dirs(k * 77 + i * 130 + x * 50)
                M.hoja(b, e + UP * 0.3, 0.75, 0.15, 0x4A8A24, 0xA4D048, 0.5)


def bobina(M, r=1.25, w=1.3):
    """A coil of copper round the shaft (along x)."""
    n = 9
    for i in range(n):
        x = (i - (n - 1) / 2) * w / n
        M.tubo([(x - w / n * 0.42, 0, 0), (x + w / n * 0.42, 0, 0)], r * (1 if i % 2 else 0.96), COBRE if i % 2 else COBRE2, 20, 1, 0.6)
    for s in (-1, 1):
        M.tubo([(s * w * 0.5, 0, 0), (s * (w * 0.5 + 0.16), 0, 0)], r * 1.14, GRAFITO, 20, 1)
        for q, c in ((1.14, 0x4A5262), (0.55, ORO)):
            M.cara([V(s * (w * 0.5 + 0.165 + (0.01 if q < 1 else 0)), math.sin(t) * r * q, math.cos(t) * r * q) for t in np.linspace(0, TAU, 21)[:-1]], c, 0.5)


def bateria(M, w=1.5, h=2.4):
    M.caja((0, 0, 0), (w, h, 1.0), GRAFITO)
    M.caja((0, h, 0), (w * 1.04, 0.12, 1.06), COBRE)
    for j in range(3):
        y = 0.3 + j * (h - 0.4) / 3
        M.caja((0, y, 0.5), (w * 0.82, 0.5, 0.04), 0x1A1E26)
        for i in range(4):
            M.caja(((i - 1.5) * w * 0.19, y + 0.08, 0.53), (w * 0.12, 0.34, 0.02), AMBAR if (i + j) % 5 else 0x8CF0A0, sombra=0.0)


def caballete(M, c=0):
    """An easel with its picture, to +z."""
    for a, b in (((-0.45, 0, 0.15), (-0.08, 1.9, -0.1)), ((0.45, 0, 0.15), (0.08, 1.9, -0.1)), ((0, 0, -0.65), (0, 1.8, -0.12))):
        M.tubo([a, b], 0.03, MADERA, 5, 1)
    M.caja((0, 0.72, 0.1), (0.95, 0.05, 0.12), MADERA)
    F = [(-0.5, 0.78, 0.11), (0.5, 0.78, 0.11), (0.5, 1.58, 0.0), (-0.5, 1.58, 0.0)]
    M.pon([V(*p) for p in F], [(0, 1, 2), (0, 2, 3)], np.array([lin(k) for k in ((0x4A7A3A, 0x6A9A3A, 0xF0B070, 0x9AC0E8), (0x8A4A2A, 0xB87A3A, 0xF0D8A0, 0xF0A0B0), (0x2A6A7A, 0x3A8A8A, 0xD8ECF0, 0xC0A0E0))[c % 3]]), 0.4)
    for i in range(3):  # a long neck, a back, a hill
        x = -0.28 + i * 0.27
        M.tubo([(x, 0.9 + 0.1 * i, 0.125), (x + 0.1, 1.15, 0.09), (x + 0.2, 1.05 + 0.1 * i, 0.1)], 0.018, (0x3A2A1A, 0xFFF0D0, 0x3A2A1A)[i], 4, 4, 0.2)


def craneo(M, k=1.0, c=0xF0E4CC):
    """The cast of a horned skull, looking to +z."""
    M.bola((0, 0.5 * k, 0), (0.42 * k, 0.36 * k, 0.6 * k), c, 0xFFFFFF, 12, 7)
    M.bola((0, 0.36 * k, 0.6 * k), (0.2 * k, 0.24 * k, 0.45 * k), c, 0xFFFFFF, 10, 6)
    A = np.linspace(-0.25, math.pi + 0.25, 13)
    M.malla([[V(math.cos(q) * 0.4 * k, 0.55 * k + math.sin(q) * 0.3 * k, -0.15 * k) for q in A], [V(math.cos(q) * 0.95 * k, 0.6 * k + math.sin(q) * 0.85 * k, -0.6 * k) for q in A]], np.array([lin(c), lin(mezcla(c, MADERA, 0.35))]), 0.7, False)
    for s in (-1, 1):
        M.tubo([(s * 0.2 * k, 0.75 * k, 0.15 * k), (s * 0.28 * k, 1.05 * k, 0.5 * k), (s * 0.24 * k, 1.2 * k, 0.95 * k)], [0.11 * k, 0.08 * k, 0.01], c, 7, 6)
        M.bola((s * 0.34 * k, 0.55 * k, 0.28 * k), (0.07 * k, 0.1 * k, 0.1 * k), 0x2A2018, None, 7, 4)
    M.tubo([(0, 0.55 * k, 0.85 * k), (0, 0.8 * k, 1.05 * k)], [0.09 * k, 0.01], c, 7, 3)


def telon(M, w, h, z, c=0xA82838, pliegues=26, x0=0.0, recogido=False):
    """A curtain in folds."""
    A = np.linspace(-0.5, 0.5, pliegues * 2 + 1)
    f = lambda a, y, k: V(x0 + a * w * k, y, z + 0.14 * math.sin(a * pliegues * TAU))
    M.malla([[f(a, h, 1) for a in A], [f(a, h * 0.45, 0.62 if recogido else 1) for a in A], [f(a, 0.02, 0.85 if recogido else 1) for a in A]], np.array([lin(mezcla(c, 0xFFFFFF, 0.1)), lin(c), lin(mezcla(c, 0x200008, 0.45))]), 0.8, False)


def mostrador(M, w=4.0, c=MADERA, glifo="hoja"):
    """A curved counter, its front to +z, who attends behind it."""
    A = [rad(a) for a in np.linspace(-62, 62, 17)]
    r = w / 2 / math.sin(rad(62))
    f = lambda a, q, y: V(math.sin(a) * (r + q), y, math.cos(a) * (r + q) - r)
    M.malla([[f(a, 0, 0) for a in A], [f(a, 0.08, 0.5) for a in A], [f(a, 0.0, 1.02) for a in A], [f(a, 0.08, 1.1) for a in A], [f(a, -0.7, 1.1) for a in A], [f(a, -0.6, 0) for a in A]], np.array([lin(CORTEZA), lin(c), lin(ORO2), lin(CLARA), lin(CLARA), lin(c)]), 0.8, False)
    for i in (0, -1):
        M.cara([f(A[i], 0, 0), f(A[i], 0, 1.1), f(A[i], -0.7, 1.1), f(A[i], -0.6, 0)], c, 0.8)
    M.panel((0.5, 1.36, -0.45), 180, 0.7, 0.42, glifo, 8)
    with M.en(-0.9, -0.5, 0, 1.1):
        M.maceta(0.15, True)


def signo(M, p, a, ps, k, c, ancho=0.05):
    """Lines of light on a wall, looking to `a`."""
    _, l = dirs(a)
    for q in ps:
        M.tubo([V(*p) + l * x * k + UP * y * k for x, y in q], ancho, c, 4, max(3, len(q) * 2), 0.0)


CRUZ = [[(-0.2, -0.6), (0.2, -0.6), (0.2, -0.2), (0.6, -0.2), (0.6, 0.2), (0.2, 0.2), (0.2, 0.6), (-0.2, 0.6), (-0.2, 0.2), (-0.6, 0.2), (-0.6, -0.2), (-0.2, -0.2), (-0.2, -0.6)]]


def arriates(M, lugares, r=0.9):
    for i, (x, z) in enumerate(lugares):
        M.torno(x, z, [(r * 1.05, 0, PIEDRA2), (r * 1.1, 0.4, PIEDRA2), (r * 0.92, 0.45, CLARA), (r * 0.9, 0.38, SOIL), (0.01, 0.42, SOIL)], PIEDRA2, 16)
        M.helecho((x, 0.4, z), r * 1.5)
        for k in range(3):
            a = k * 2.1 + i
            M.flores((x + math.sin(a) * r * 0.6, 0.5, z + math.cos(a) * r * 0.6), 0.42, (LILA, ROSA, MAGNOLIA)[(k + i) % 3])


# ── 1. Edificio Maestro
def nucleo(M):
    """The table with the map of the land, in the heart of the tree."""
    M.suelo(12, c=0xF0DCB8)
    M.cascara(12, alto=9.5, ribs=12, hueco=0.34)
    with M.en(0, -2.4):
        M.torno(0, 0, [(2.4, 0, CORTEZA), (2.2, 0.5, MADERA), (2.7, 0.8, CLARA), (2.75, 0.88, ORO2), (2.3, 0.9, ORO), (2.28, 0.86, 0x0E4A4C), (0.01, 0.86, 0x1A7470)], MADERA, 34)
        C = [(x * 0.0113, z * 0.0113) for x, z in ((175, 0), (175, 82), (107, 124), (10, 122), (-93, 96), (-157, 49), (-177, -14), (-143, -71), (-83, -108), (-8, -126), (67, -132), (142, -101), (173, -31))]
        M.cara([V(x, 0.9, z) for x, z in C], 0x4C9A44, 0.0)
        M.tubo([V(x, 0.91, z) for x, z in C + C[:1]], 0.025, CIAN, 4, 40, 0.0)
        M.tubo([V(x * 0.0113, 0.92, z * 0.0113) for x, z in ((18, -125), (14, -70), (-14, -22), (26, 38), (12, 73), (70, 110))], 0.045, 0x4CC0F0, 4, 20, 0.0)
        for i in range(10):
            d, _ = dirs(i * 36)
            M.bola(V(d[0] * 1.6, 0.98, d[2] * 1.15), 0.07, AMBAR, 0xFFF0C0, 6, 4, 0.0)
        for i in range(8):
            d, _ = dirs(i * 45 + 22.5)
            with M.en(d[0] * 3.5, d[2] * 3.5, i * 45 + 202.5):
                M.silla(0x6A4A8A)
        for a in (0, 90, 180, 270):
            d, _ = dirs(a)
            M.puesto(d[0] * 3.5, d[2] * 3.5, a + 180, "charlar" if a % 180 else "mirar")
    with M.en(-7.6, -5.6, 50):  # the board where its level is kept
        M.caja((0, 0, 0), (2.6, 0.7, 0.5), MADERA)
        M.panel((0, 2.0, 0), 0, 2.5, 2.3, "hoja", 4, VERDE_P, CLARA, 0xB4FF9A)
        M.puesto(0.3, 1.9, 180, "estudiar")
    with M.en(7.4, -5.8, -52):
        M.estante(3.2, 2.9, 0.45, 5, M.libros, MADERA)
    for a in (130, 180, 230):
        d, _ = dirs(a)
        M.estandarte(d * 10.6 + UP * 6.4, a + 180, 1.3, 3.0, R.s_planta)


def recreacion(M):
    """Science and biofabrication: what is grown again, in vessels of glass."""
    M.suelo(11, c=0xEEE4D0)
    M.cascara(11, alto=8.5, ribs=12, hueco=0.34)
    for x, z, r, h, c, flor in ((-5.6, -3.8, 1.2, 2.9, 0xE8FCF0, None), (-2.0, -6.8, 1.5, 3.6, 0xE8FCF0, None), (2.6, -6.6, 1.15, 2.9, 0xF0E0FF, LILA), (6.0, -3.6, 1.1, 2.6, 0xF0E0FF, LILA)):
        with M.en(x, z):
            M.torno(0, 0, [(r * 1.05, 0, GRAFITO), (r * 1.1, 0.25, ORO), (r * 1.1, 0.55, ACERO2), (r, 0.6, ORO2), (r * 0.95, 0.6, SOIL), (0.01, 0.66, SOIL)], ACERO, 20)
            M.vidrio.torno(0, 0, [(r, 0.6), (r, 0.6 + h)], c, 20, 0.0)
            M.torno(0, 0, [(r * 1.04, 0.6 + h, ORO), (r * 1.1, 0.75 + h, ACERO2), (r * 0.5, 1.1 + h, ACERO), (r * 0.2, 1.5 + h, ACERO)], ACERO2, 20)
            M.torno(0, 0, [(r * 0.9, 0.57 + h, 0xFFF8D8), (0.01, 0.57 + h, 0xFFFFFF)], 0xFFFFFF, 16, 0.0)
            M.tubo([(0, 0.6, 0), (0.1, 0.6 + h * 0.4, 0)], 0.07, CORTEZA, 6, 3)
            for k in range(4):
                a = k * 1.9
                p = (math.sin(a) * r * 0.35, 0.75 + h * (0.3 + 0.15 * k), math.cos(a) * r * 0.35)
                M.flores(p, r * 0.5, flor) if flor else M.mata(p, r * 0.62, VERDES, 5)
            M.helecho((0, 0.65, 0), r * 0.75)
    with M.en(-0.2, -1.6):
        M.mueble(4.0, 0.95, c=CLARA)
        with M.en(-0.9, 0.1, 0, 0.92):
            M.microscopio()
        for i in range(5):
            S.placas(M, 0.1 + i * 0.3, 0.92, 0, i, (0x8CE05A, 0xC88CF0))
        M.puesto(-0.9, 1.15, 180, "trabajar")
    with M.en(6.4, 1.0, -72):
        M.control(("celula", "hoja"), 1.1)
    M.puesto(-3.6, -4.2, 210, "mirar")
    M.puesto(1.0, -4.9, 150, "trabajar")


def comunidad(M):
    """A street inside the tree: the brook down its middle, a stall on one side and on the other, a bed for who is ill."""
    M.suelo(13, c=0xEADCC8)
    M.cascara(13, alto=9, ribs=14, hueco=0.34, colgantes=2)
    P = [(-0.6, 0, -9.6), (1.0, 0, -6.4), (-0.9, 0, -3.4), (0.6, 0, -0.8), (-0.2, 0, 1.2)]
    Q = curva([V(*p) for p in P], 20)
    for s in (-1, 1):  # low banks: one steps over
        M.tubo([q + V(s * 0.95, 0.08, 0) for q in Q], 0.16, PIEDRA2, 6, 20)
    M.cinta([q + UP * 0.06 for q in Q], 1.8, 0x3CC0E0, UP, 20, 0.1)
    for o in (-0.4, 0.15, 0.5):
        M.cinta([q + V(o, 0.085, 0) for q in Q], 0.1, 0xD8FAFF, UP, 20, 0.0)
    with M.en(-0.6, -10.6):
        M.rocas(-1.6, 1.6, 0, 2.2, 5)
        M.cascada(1.3, 2.3, 0.5, 0.12)
    for i, (x, z) in enumerate(((-1.9, -6.6), (2.4, -4.4), (-2.4, -1.8), (2.0, 0.8))):
        M.helecho((x, 0, z), 0.9)
        M.flores((x + 0.4, 0.25, z + 0.5), 0.45, (LILA, ROSA)[i % 2])
    for z, a, c, cosa in ((-5.2, -62, LILA, fruta), (-0.6, -88, 0x8AB04A, artesania)):
        with M.en(7.6, z, a):
            puesto_feria(M, c, cosa, 3.0)
            M.puesto(0.2, -0.35, 0, "trabajar")
            M.puesto(-0.4, 1.9, 180, "mirar")
    with M.en(-7.4, -4.0, 62):  # the alcove where one is looked after
        A = [V(math.cos(q) * 2.3, 0.1 + math.sin(q) * 3.1, -1.5) for q in np.linspace(0, math.pi, 15)]
        M.cara(A, CLARA, 0.5)
        M.malla([A, [p * V(1, 1, 0) + V(0, 0, 1.2) for p in A]], np.array([lin(CLARA), lin(MADERA)]), 0.6, False)
        M.rama([p * V(1, 1, 0) + V(0, 0, 1.2) for p in A], 0.16, 14)
        signo(M, (0, 2.2, -1.42), 0, CRUZ, 0.6, AMBAR)
        with M.en(0, 0.1, 90):
            S.cama(M, 1.5, 2.2, 0xE8E0D0)
        M.puesto(1.0, 1.7, 200, "trabajar")
    with M.en(-7.2, 2.0, 80):
        M.banco(2.4)
        M.puesto(-0.5, 0.9, 180, "charlar")
        M.puesto(0.6, 1.6, 200, "charlar")
    for a in (140, 220):
        d, _ = dirs(a)
        M.estandarte(d * 11.4 + UP * 6.4, a + 180, 1.2, 2.8, R.s_gota if a < 180 else R.s_planta)


# ── 2. Residencias
def plaza(M):
    """The square: its flower in the floor, stalls of the fair and the merry-go-round."""
    M.suelo(15, c=0xEADDEE, frente=0.9)
    M.cascara(15, alto=10.5, ribs=16, techo=False, lampara=False, hueco=0.4, colgantes=0)
    for i in range(8):
        d, l = dirs(i * 45)
        M.cara([d * 0.5 + UP * 0.02, d * 1.9 + l * 0.75 + UP * 0.02, d * 3.6 + UP * 0.02, d * 1.9 - l * 0.75 + UP * 0.02], LILA2 if i % 2 else LILA, 0.4)
    with M.en(0, -8.0):  # the merry-go-round
        M.torno(0, 0, [(3.3, 0, MADERA), (3.3, 0.3, ORO2), (3.2, 0.32, CLARA), (0.01, 0.32, CLARA)], CLARA, 32)
        M.torno(0, 0, [(0.5, 0.32, LILA), (0.4, 1.9, 0xFFFFFF), (0.6, 3.5, ORO2)], LILA2, 16)
        n = 16
        for i in range(n):
            a, b = i / n * TAU, (i + 1) / n * TAU
            f = lambda q, r, y: V(math.sin(q) * r, y, math.cos(q) * r)
            M.pon([f(a, 3.5, 3.3), f(b, 3.5, 3.3), f(b, 0.3, 4.9), f(a, 0.3, 4.9)], [(0, 1, 2), (0, 2, 3)], LILA if i % 2 else 0xFFF6FF, 0.5)
            M.pon([f(a, 3.5, 3.3), f(b, 3.5, 3.3), f(b, 3.5, 2.9), f((a + b) / 2, 3.5, 2.75), f(a, 3.5, 2.9)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], 0xFFF6FF if i % 2 else ORO2, 0.5)
        M.bola((0, 5.1, 0), (0.2, 0.35, 0.2), ORO, ORO2, 8, 5)
        for i in range(8):  # its mounts: long necks and horned heads, of wood
            d, _ = dirs(i * 45)
            with M.en(d[0] * 2.4, d[2] * 2.4, i * 45 + 90):
                y, c = 0.95 + 0.18 * (i % 3), (0x6AA84A, 0xE09A4A, 0x8A6AC8, 0xD86A6A)[i % 4]
                M.tubo([(0, 0.32, 0), (0, 3.2, 0)], 0.035, ORO, 6, 1)
                M.bola((0, y, 0), (0.2, 0.24, 0.5), c, mezcla(c, 0xFFFFFF, 0.4), 9, 5)
                M.tubo([(0, y + 0.05, 0.35), (0, y + 0.45, 0.6), (0, y + 0.62, 0.72)], [0.13, 0.08, 0.1], c, 6, 5)
                M.tubo([(0, y, -0.4), (0, y - 0.05, -0.75), (0, y + 0.1, -1.0)], [0.12, 0.06, 0.02], c, 6, 4)
                for s in (-1, 1):
                    for z in (-0.28, 0.28):
                        M.tubo([(s * 0.13, y - 0.1, z), (s * 0.14, y - 0.5, z + 0.1)], [0.07, 0.045], c, 5, 2)
        M.puesto(1.2, 4.4, 190, "mirar")
        M.puesto(-1.6, 4.3, 165, "mirar")
    for a, c, cosa in ((104, LILA, fruta), (132, 0xE8A04A, artesania), (228, LILA, artesania), (256, 0x8AB04A, fruta)):
        d, _ = dirs(a)
        with M.en(d[0] * 11.4, d[2] * 11.4, a + 180):
            puesto_feria(M, c, cosa, 3.4)
            M.puesto(0.3, -0.35, 0, "trabajar")
            M.puesto(-0.5, 2.0, 180, "mirar")
    for s in (-1, 1):
        M.puesto(s * 5.0, -1.0, s * 100, "charlar")
        M.puesto(s * 5.9, 0.4, s * 100 + 180, "charlar")
        with M.en(s * 8.2, 5.4, -s * 130):
            M.banco(2.4)
            M.puesto(0, 1.0, 180, "charlar")
    B = [V(math.sin(t) * 12.5, 6.4 - 1.0 * math.sin((t * 5) % math.pi), math.cos(t) * 12.5) for t in np.linspace(rad(70), rad(290), 41)]
    for i, p in enumerate(B):  # its garland of lamps
        M.bola(p, 0.12, (AMBAR, 0xD8A0FF)[i % 2], 0xFFF8E0, 6, 4, 0.0)
    M.tubo([p + UP * 0.1 for p in B], 0.02, GRAFITO, 3, 60)


def parque(M):
    """The garden to play in, and the pool under its shades."""
    M.suelo(15, c=0x8CB84A, dibujo=False, frente=0.9)
    M.cascara(15, alto=9, ribs=14, techo=False, lampara=False, hueco=0.42, colgantes=0)
    for i in range(9):  # the stepping stones to the pool
        M.torno(0.5 * math.sin(i * 1.3) + i * 0.32, 10.6 - i * 1.25, [(0.55, 0.0, PIEDRA2), (0.52, 0.06, PIEDRA2), (0.01, 0.07, 0xE8DCC8)], PIEDRA2, 9)
    with M.en(4.6, -5.0):
        M.piscina(5.2, 3.5, 0x20B8D8, 0xE8DCC8)
        for k in range(3):  # its steps, in front
            M.caja((-2.2, 0, 4.9 - k * 0.42), (1.6, 0.14 * (k + 1), 0.46), 0xE8DCC8)
    for x, z in ((-0.6, -10.2), (4.6, -11.0), (9.6, -9.4)):  # shades of petals
        M.tubo([(x, 0, z), (x, 3.0, z)], [0.13, 0.08], MADERA, 7, 2)
        n = 10
        M.malla([[V(x, 2.85, z)] * n, [V(x + math.sin(i / n * TAU) * 1.3, 3.25, z + math.cos(i / n * TAU) * 1.3) for i in range(n)], [V(x + math.sin(i / n * TAU) * 2.3, 2.85 + 0.3 * (i % 2), z + math.cos(i / n * TAU) * 2.3) for i in range(n)]], np.array([lin(0xF4E8FF), lin(0xFFFFFF), lin(LILA2)]), 0.5)
    for i in range(4):  # where to lie
        with M.en(-1.9 + i * 0.2, -8.3 + i * 1.5, 70):
            M.malla([[(x, y, z) for x in (-0.35, 0.35)] for y, z in ((0.75, -0.9), (0.38, -0.35), (0.38, 0.95))], CLARA, 0.6, False)
            for s in (-1, 1):
                M.caja((s * 0.3, 0, 0.3), (0.06, 0.36, 1.1), MADERA)
    with M.en(-7.6, -5.4, 30):  # the climbing domes and the slide
        for k in range(3):
            z = (k - 1) * 1.1
            M.rama([(math.cos(q) * 2.0, math.sin(q) * 2.5, z) for q in np.linspace(0, math.pi, 11)], 0.09, 12, 5)
        for q in np.linspace(0.35, math.pi - 0.35, 7):
            M.tubo([(math.cos(q) * 2.0, math.sin(q) * 2.5, -1.1), (math.cos(q) * 2.0, math.sin(q) * 2.5, 1.1)], 0.05, MADERA, 5, 1)
        M.caja((3.0, 2.0, 0), (1.3, 0.12, 1.3), CLARA)
        for s in (-1, 1):
            for z in (-0.55, 0.55):
                M.tubo([(3.0 + s * 0.55, 0, z), (3.0 + s * 0.55, 3.0, z)], 0.07, CORTEZA, 6, 1)
        P = [V(3.0, 2.1, 0.6), V(3.0, 1.5, 1.5), V(3.0, 0.7, 2.6), V(3.0, 0.3, 3.5), V(3.0, 0.3, 4.0)]
        M.cinta(P, 0.9, LILA, V(0, 1, 0.5), 10, 0.5)
        for s in (-1, 1):
            M.tubo([p + V(s * 0.45, 0.14, 0) for p in P], 0.06, LILA2, 5, 10)
        M.puesto(-0.4, 3.0, 180, "mirar")
    with M.en(-5.8, 2.6):  # the picnic
        M.torno(0, 0, [(0.01, 0.03, 0xF0E0F8), (1.5, 0.03, LILA2), (1.55, 0.03, ORO2)], LILA2, 4, 0.5, math.pi / 4)
        M.caja((0.4, 0.03, -0.3), (0.5, 0.3, 0.35), MADERA)
        for a in (30, 160, 280):
            d, _ = dirs(a)
            M.puesto(d[0] * 0.95, d[2] * 0.95, a + 180, "comer", 0.04)
    arriates(M, ((-10.6, -1.4), (10.8, -0.6), (8.8, 3.4), (-9.8, 5.4)), 1.1)
    for x, z in ((-11.6, 1.8), (11.6, 2.0)):
        M.arbol_vivo((x, 0, z), 5.0, 2.3, MAGNOLIA if x < 0 else ROSA)
    for x, z in ((1.9, 2.2), (-2.6, 6.4)):
        with M.en(x, z):
            M.farol(1.2)
    M.puesto(6.6, 0.6, 190, "charlar")
    M.puesto(5.0, 0.9, 120, "charlar")


# ── 3. Centro de Alimentación
def propagacion(M):
    """Seedlings on their shelves of light, each under its dome."""
    M.suelo(9, c=0xEEF0DC)
    M.cascara(9, alto=6.5, ribs=12, muro=((105, 255),))
    def bandeja(x, y, i, j):
        M.caja((x, y, 0), (0.36, 0.09, 0.44), 0xFFFFFF)
        M.mata((x, y + 0.14, 0), 0.19, (0x5AA02A, 0x8CD048, 0xB4E060), 4)
    for i in range(4):
        d, _ = dirs(234 - i * 36)
        with M.en(d[0] * 7.7, d[2] * 7.7, 54 - i * 36):
            M.estante(3.0, 2.8, 0.6, 4, bandeja, ACERO2, False)
    with M.en(0.2, -2.2):
        M.mueble(4.0, 1.0, c=CLARA)
        with M.en(0.9, 0.05, 0, 0.92):
            M.microscopio()
        M.panel((0.1, 1.22, -0.15), 0, 0.8, 0.54, "hoja", 8, VERDE_P, ACERO2, 0xB4FF9A)
        for i in range(3):
            x = -1.65 + i * 0.42
            M.torno(x, 0.1, [(0.17, 0.92, 0xFFFFFF), (0.17, 0.98, SOIL), (0.01, 0.99, SOIL)], 0xFFFFFF, 12)
            M.mata((x, 1.06, 0.1), 0.13, (0x5AA02A, 0x8CD048), 4)
            M.vidrio.torno(x, 0.1, [(0.18, 0.96), (0.16, 1.16), (0.01, 1.25)], 0xE8FFF4, 12, 0.0)
    with M.en(0.9, -0.9, 180):
        M.silla(0xE8E0D0)
    M.puesto(-0.6, -1.0, 180, "trabajar")
    M.puesto(-4.6, -3.4, 232, "trabajar")
    M.puesto(4.4, -3.6, 130, "mirar")


def bioprocesos(M):
    """Closed vessels: algae, mycelium and the meat that is grown without animals."""
    M.suelo(10, c=0xE8E4DC)
    M.cascara(10, alto=7.5, ribs=12, muro=((110, 250),))
    for x, z, r, h, c, c2 in ((-4.6, -4.6, 1.6, 3.0, 0x58C81C, 0xC4F46A), (-0.6, -6.9, 1.25, 2.6, 0xB48CE8, 0xF0E0FF), (2.7, -6.4, 1.1, 2.3, 0xF0C870, 0xFFF4D0), (5.6, -4.2, 1.1, 2.3, 0xE86A78, 0xFFD0D4)):
        with M.en(x, z):
            M.tanque(r, h, c, c2, 0, 0.9, ACERO2, 14)
            for a in (-60, 60):
                d, _ = dirs(a)
                M.caja(d * r * 1.04 + UP * 0.9, (0.14, h, 0.14), ACERO, rad(a))
            M.panel((0, 0.55, r * 1.14), 0, 0.5, 0.34, "onda")
    M.tubos([(-4.6, 4.9, -4.6), (-4.6, 5.7, -4.6), (-0.6, 5.7, -6.9), (-0.6, 4.4, -6.9)], 0.2)
    M.tubos([(-0.6, 5.7, -6.9), (2.7, 5.7, -6.4), (5.6, 5.7, -4.2), (5.6, 4.2, -4.2)], 0.16)
    M.tubos([(2.7, 5.7, -6.4), (2.7, 4.2, -6.4)], 0.14)
    with M.en(-0.6, -2.4):
        M.control(("celula", "grafico"), 1.1, silla=False, hace="trabajar")
    with M.en(6.4, 0.6, -75):
        M.mueble(2.6, 0.9, c=ACERO2)
        M.caja((0, 0.94, 0), (1.1, 0.05, 0.6), ACERO2)
        M.bola((0, 1.05, 0), (0.4, 0.13, 0.22), 0xC83048, 0xF0909C, 9, 4, 0.3)
        M.vidrio.caja((0, 0.97, 0), (1.1, 0.4, 0.6), 0xE8FCFF, sombra=0.0)
        M.puesto(0, 1.3, 180, "trabajar")
    M.puesto(-2.0, -4.0, 250, "mirar")
    M.puesto(3.0, -4.3, 180, "trabajar")


# ── 4. Centro Energético
def rotor(M):
    """The shaft with its two coils of copper, as tall as two people."""
    M.suelo(11, c=0xD8CCB8, dibujo=False)
    M.cascara(11, alto=8, ribs=12, muro=((110, 250),))
    with M.en(0, -5.0):
        M.caja((0, 0, 0), (9.6, 0.5, 3.4), GRAFITO)
        M.caja((0, 0.5, 0), (9.8, 0.08, 3.5), COBRE)
        with M.en(0, 0, 0, 2.3):
            M.tubo([(-4.6, 0, 0), (4.6, 0, 0)], 0.26, ACERO2, 14, 1)
            M.tubo([(-0.9, 0, 0), (0.9, 0, 0)], 0.85, ORO, 20, 1)
            for s in (-1, 1):
                M.tubo([(s * 0.9, 0, 0), (s * 1.15, 0, 0)], [0.85, 0.5], ORO2, 20, 1)
                with M.en(s * 2.75, 0):
                    bobina(M, 1.5, 1.7)
        for x in (-4.3, -1.35, 1.35, 4.3):
            M.caja((x, 0.55, 0), (0.45, 1.6, 1.1), ACERO)
        for x in np.linspace(-4.7, 4.7, 9):
            M.tubo([(x, 0.58, 1.95), (x, 1.5, 1.95)], 0.035, ORO2, 5, 1)
        for y in (1.05, 1.5):
            M.tubo([(-4.7, y, 1.95), (4.7, y, 1.95)], 0.035, ORO2, 5, 1)
    M.tubos([(-4.6, 5.8, -7.4), (4.6, 5.8, -7.4)], 0.22, COBRE)
    for s in (-1, 1):
        M.tubos([(s * 2.75, 3.9, -5.4), (s * 2.75, 5.8, -7.4)], 0.14, COBRE)
        with M.en(s * 6.4, 0.6, -s * 70):
            M.control(("onda", "grafico") if s < 0 else ("torre",), 1.05, silla=False, hace="trabajar")
    M.puesto(-1.6, -1.9, 180, "mirar")
    M.puesto(2.2, -1.8, 175, "trabajar")


def mando(M):
    """The wall of screens, and its two desks in a curve."""
    M.suelo(10, c=0xD8D0BC)
    M.cascara(10, alto=7, ribs=14, muro=((110, 250),))
    for j, y in enumerate((1.9, 3.1)):
        for i in range(7):
            a = 180 + (i - 3) * 15
            d, _ = dirs(a)
            if i == 3:
                continue
            M.panel(d * 9.0 + UP * y, a + 180, 2.1, 1.05, ("red", "grafico", "onda", "sol", "torre", "grafico", "onda")[(i + j * 3) % 7], 0, VERDE_P, GRAFITO, 0x8CFFC0)
    M.panel((0, 2.5, -8.95), 0, 2.25, 2.3, "hoja", 0, VERDE_P, ORO, 0xC4FF9A)
    for fila, (z, n) in enumerate(((-4.4, 5), (-0.9, 3))):
        with M.en(0, z):
            M.control(("red", "onda", "sol", "grafico", "torre")[:n], 1.35, arco=15, silla=fila == 0, hace="trabajar" if fila else "estudiar")
    M.puesto(-3.4, -2.2, 190, "trabajar")
    M.puesto(3.5, -2.2, 165, "mirar")
    M.puesto(-5.4, 1.4, 110, "charlar")
    M.puesto(-4.1, 1.5, -80, "charlar")


def reserva(M):
    """The batteries, in two rows, under their boughs."""
    M.suelo(10, c=0xCCC0AC, dibujo=False)
    M.cascara(10, alto=7, ribs=12, muro=((110, 250),))
    for i in range(5):
        with M.en(-4.4 + i * 2.2, -6.0 - 0.9 * (1 - abs(i - 2) / 2)):
            bateria(M, 1.9, 2.6)
    for s in (-1, 1):
        for k in range(2):
            with M.en(s * (7.1 - 0.2 * k), -2.6 + k * 2.3, -s * (80 + k * 6)):
                bateria(M, 1.9, 2.2)
        M.tubos([(s * 4.4, 2.7, -6.0), (s * 4.4, 4.2, -6.4), (0, 4.2, -7.4)], 0.13, COBRE)
        M.caja((s * 5.3, 0.012, -1.4), (0.12, 0.01, 6.0), 0xF0B020)
    with M.en(0, -2.6):
        M.control(("torre", "grafico"), 1.0, silla=False, hace="trabajar")
    M.puesto(-2.4, -4.2, 185, "mirar")
    M.puesto(5.0, -0.6, 90, "trabajar")


def tesla(M):
    """The resonant node: its tower of copper, and the rings of light that go from it."""
    M.suelo(11, c=0xD0C8B4)
    M.cascara(11, alto=9, ribs=12, techo=False, lampara=False, hueco=0.36)
    with M.en(0, -4.0):
        for k, r in enumerate((3.4, 2.8, 2.2)):
            M.torno(0, 0, [(r, 0.15 * k, PIEDRA), (r, 0.15 * (k + 1), COBRE2), (r - 0.05, 0.15 * (k + 1), PIEDRA2), (0.01, 0.15 * (k + 1), PIEDRA2)], PIEDRA2, 32)
        for i in range(22):
            y = 0.5 + i * 0.16
            M.tubo([(0, y, 0), (0, y + 0.11, 0)], 0.72 - 0.012 * i, COBRE if i % 2 else COBRE2, 20, 1, 0.5)
        M.torno(0, 0, [(0.35, 4.0, GRAFITO), (0.3, 4.5, ACERO), (1.05, 4.6, COBRE2), (1.2, 4.8, ORO2), (1.05, 5.0, COBRE2), (0.2, 5.05, COBRE)], COBRE2, 26, 0.4)
        M.bola((0, 5.35, 0), 0.3, 0x8CE8FF, 0xFFFFFF, 10, 6, 0.0)
        for r, y in ((1.7, 5.2), (2.7, 5.35), (3.8, 5.55), (4.9, 5.8)):
            M.tubo([(math.sin(q) * r, y, math.cos(q) * r) for q in np.linspace(0, TAU, 33)], 0.045, 0x5CC8FF, 4, 40, 0.0)
        for i in range(6):
            d, l = dirs(i * 60 + 15)
            M.tubo([UP * 5.3, d * 0.8 + UP * 5.5 + l * 0.2, d * 1.4 + UP * 5.25 - l * 0.15, d * 2.2 + UP * 5.6], [0.05, 0.03, 0.03, 0.01], 0xC8F4FF, 4, 5, 0.0)
        for i in range(8):
            d, _ = dirs(i * 45 + 22.5)
            M.tubo([d * 3.9, d * 3.9 + UP * 1.0], 0.05, ORO2, 5, 1)
            e, _ = dirs(i * 45 + 67.5)
            if i != 7:
                M.tubo([d * 3.9 + UP * 0.95, e * 3.9 + UP * 0.95], 0.035, ORO2, 5, 1)
    for s in (-1, 1):
        with M.en(s * 6.8, -0.4, -s * 72):
            M.control(("onda", "red") if s > 0 else ("grafico",), 1.05)
    M.puesto(-1.6, 1.6, 170, "mirar")
    M.puesto(1.5, 1.7, 195, "mirar")
    M.puesto(-5.4, -5.4, 75, "trabajar")


# ── 5. Taller
def canaveral(M):
    """The technical garden: canes to build with, on both sides of a walk."""
    M.suelo(12, c=0xC8B080, dibujo=False)
    M.cascara(12, alto=10, ribs=14, panal=True, colgantes=0, lampara=False, hueco=0.36)
    for s in (-1, 1):
        for k in range(3):
            with M.en(s * (4.6 + 0.2 * k), -7.4 + k * 3.3):
                w, l = 4.6 if k else 3.4, 2.7
                M.caja((0, 0, 0), (w, 0.45, l), MADERA)
                M.caja((0, 0.45, 0), (w * 1.02, 0.06, l * 1.03), CLARA)
                M.caja((0, 0.48, 0), (w * 0.94, 0.05, l * 0.9), SOIL)
                for i in range(9):
                    x, z = ((i % 3) - 1) * w * 0.3 + M.az.uniform(-0.2, 0.2), (i // 3 - 1) * l * 0.28 + M.az.uniform(-0.15, 0.15)
                    with M.en(x, z, 0, 0.5):
                        cana(M, 0, 0, M.az.uniform(4.2, 6.6), M.az.uniform(0.07, 0.12))
        M.puesto(s * 1.3, -2.4, s * 90, "trabajar")
    for i in range(16):
        M.caja((0, 0.01, -9.0 + i * 0.86), (2.9, 0.05, 0.78), mezcla(CLARA, MADERA, 0.5 * ((i * 3) % 4) / 3))
    with M.en(0.9, -9.6):
        for i in range(7):  # those cut, by size
            M.tubo([(-1.6, 0.12 + 0.2 * (i % 2), -0.3 + 0.1 * i), (1.3, 0.12 + 0.2 * (i % 2), -0.3 + 0.1 * i)], 0.1, 0xC8B45A, 7, 1)
    with M.en(6.6, 4.2, -125):
        M.control(("hoja",), 1.0, silla=False, hace="estudiar")
    M.puesto(0.2, -7.2, 180, "mirar")


def reciclaje(M):
    """What comes back: taken to pieces and sorted, each to its bin."""
    M.suelo(10, c=0xC8BCA8, dibujo=False)
    M.cascara(10, alto=7, ribs=12, muro=((110, 250),))
    flechas = [[(math.sin(rad(a + b)) * 0.7, math.cos(rad(a + b)) * 0.7) for b in range(0, 90, 15)] + [(math.sin(rad(a + 70)) * 0.95, math.cos(rad(a + 70)) * 0.95), (math.sin(rad(a + 92)) * 0.68, math.cos(rad(a + 92)) * 0.68), (math.sin(rad(a + 66)) * 0.45, math.cos(rad(a + 66)) * 0.45)] for a in (0, 120, 240)]
    M.caja((0, 2.5, -8.8), (2.9, 2.9, 0.08), 0xF4ECD8)
    signo(M, (0, 3.95, -8.7), 0, flechas, 1.1, 0x3A9A4A, 0.09)
    cosas = (ACERO2, 0xD89A6A, 0x8CD8E8, 0x8AC04A)
    for i, c in enumerate((0x6A7280, 0xB8602C, 0x3A8AA0, 0x4A8A3A)):  # metal, ceramics, glass, parts to use again
        with M.en(-4.2 + i * 2.8, -6.7 - 0.7 * (1 - abs(i - 1.5) / 1.5)):
            M.malla([[(x * k, y, z * k * 0.8) for x, z in ((-0.9, -0.9), (0.9, -0.9), (0.9, 0.9), (-0.9, 0.9))] for k, y in ((0.85, 0), (1.05, 1.25), (1.1, 1.3), (0.98, 1.3), (0.95, 1.0), (0.01, 1.0))], c, 0.8)
            for k in range(10):
                x, z = M.az.uniform(-0.7, 0.7), M.az.uniform(-0.5, 0.5)
                (M.caja((x, 1.0, z), (0.34, M.az.uniform(0.15, 0.5), 0.26), cosas[i], k) if i % 2 else M.bola((x, 1.18, z), M.az.uniform(0.13, 0.25), cosas[i], None, 7, 4))
    with M.en(-0.2, -2.2):
        M.mesa(4.4, 1.5, 0.9, MADERA)
        with M.en(-1.2, 0, 0, 0.9):
            S.pieza(M, 0.42, 0.25)
        M.caja((0.3, 0.9, 0.1), (0.7, 0.35, 0.5), ACERO, 0.3)
        for x in (1.1, 1.5, 1.8):
            M.caja((x, 0.9, 0.3), (0.1, 0.06, 0.5), (ORO, GRAFITO, 0xC8382C)[round(x * 2) % 3], x)
    for s in (-1, 1):
        with M.en(s * 7.4, -1.8, -s * 80):
            M.estante(3.0, 2.6, 0.6, 4, lambda x, y, i, j: M.caja((x, y, 0), (0.33, 0.2 + 0.1 * ((i + j) % 2), 0.4), (MADERA, ACERO, COBRE, 0x6A8A5A)[(i * 2 + j) % 4]), MADERA, False, False)
        M.puesto(s * 5.2, -1.6, s * 90, "trabajar")
    M.puesto(-0.9, -0.7, 180, "trabajar")
    M.puesto(1.6, -4.6, 185, "trabajar")


def forja(M):
    """Metals and ceramics: the forge with its hood, the anvil, and the kiln of brick."""
    M.suelo(11, c=0xB8A894, dibujo=False)
    M.cascara(11, alto=8, ribs=12, muro=((110, 250),))
    with M.en(-4.6, -5.6, 32):
        M.caja((0, 0, 0), (2.6, 1.0, 1.9), PIEDRA)
        M.caja((0, 1.0, 0), (2.7, 0.12, 2.0), GRAFITO)
        for i in range(16):
            M.bola((M.az.uniform(-0.9, 0.9), 1.16, M.az.uniform(-0.6, 0.6)), 0.15, (0xFF7A1C, 0xFFC040, 0x3A2420)[i % 3], 0xFFE08C if i % 3 < 2 else None, 6, 4, 0.0 if i % 3 < 2 else 0.5)
        for i in range(5):
            x = -0.6 + i * 0.3
            M.malla([[(x - 0.16, 1.15, 0), (x + 0.16, 1.15, 0)], [(x - 0.1, 1.5, 0.05), (x + 0.1, 1.5, 0.05)], [(x + 0.04, 1.85 + 0.2 * (i % 2), 0), (x + 0.05, 1.85 + 0.2 * (i % 2), 0)]], np.array([lin(0xFFE07A), lin(0xFF9A2C), lin(0xFF5A1C)]), 0.0, False)
        for s in (-1, 1):
            M.caja((s * 1.15, 1.1, -0.75), (0.2, 1.4, 0.2), GRAFITO)
        M.torno(0, -0.1, [(1.6, 2.5, COBRE), (1.5, 2.7, COBRE), (0.5, 3.8, GRAFITO), (0.42, 6.6, GRAFITO)], GRAFITO, 4, 0.8, math.pi / 4)
    with M.en(-1.6, -2.6, 20):  # the anvil on its stump
        M.torno(0, 0, [(0.5, 0, CORTEZA), (0.45, 0.6, CORTEZA), (0.43, 0.6, CLARA), (0.01, 0.61, CLARA)], CORTEZA, 12)
        M.caja((0, 0.6, 0), (0.42, 0.18, 0.3), GRAFITO)
        M.caja((0, 0.78, 0), (0.85, 0.2, 0.32), 0x5A6270)
        M.bola((0.5, 0.88, 0), (0.28, 0.08, 0.1), 0x5A6270, None, 8, 4)
        M.caja((-0.15, 0.98, 0), (0.5, 0.05, 0.09), 0xFF8A2C, sombra=0.0)
        M.puesto(-0.1, 1.1, 180, "trabajar")
    with M.en(4.4, -5.6, -30):  # the kiln
        n = 18
        f = lambda a, q, y: V(math.sin(a) * 1.9 * q, y, math.cos(a) * 1.9 * q)
        for j in range(7):
            y0, y1 = j * 0.42, (j + 1) * 0.42
            k = lambda y: math.sqrt(max(0.02, 1 - (max(0, y - 0.9) / 2.1) ** 2))
            for i in range(n):
                a, b = (i + 0.5 * (j % 2)) / n * TAU, (i + 1 + 0.5 * (j % 2)) / n * TAU
                if j < 3 and abs((a + b) / 2 % TAU) < 0.35 or j < 3 and abs((a + b) / 2 % TAU - TAU) < 0.35:
                    continue
                M.pon([f(a, k(y0), y0), f(b, k(y0), y0), f(b, k(y1), y1), f(a, k(y1), y1)], [(0, 1, 2), (0, 2, 3)], mezcla(0xB8683C, 0xE8B080, ((i * 5 + j * 3) % 7) / 7), 0.8)
        M.torno(0, 0, [(1.2, 0.35, 0xFF8A2C), (0.01, 0.4, 0xFFE08C)], 0xFFC040, 14, 0.0)
        M.tubo([(-0.65, 0, 1.85), (-0.5, 1.15, 1.85), (0, 1.45, 1.8), (0.5, 1.15, 1.85), (0.65, 0, 1.85)], 0.13, PIEDRA2, 6, 10)
        M.tubo([(0, 2.9, 0), (0, 6.6, -0.3)], 0.35, 0xB8683C, 10, 2)
        M.puesto(-0.3, 3.0, 180, "trabajar")
    with M.en(7.8, -0.6, -82):
        M.estante(3.0, 2.6, 0.6, 4, lambda x, y, i, j: S.vasija(M, x, y, i, j), MADERA, False, False)
    with M.en(-7.6, -0.6, 82):
        S.herramientas(M, 3.0)
        M.mueble(3.0, 0.8, c=MADERA)
        M.puesto(0.4, 1.2, 180, "trabajar")
    for x, z, k in ((5.0, 1.4, 2.4), (5.9, 1.9, 1.8), (-4.8, 2.4, 2.0)):
        with M.en(x, z):
            S.vasija(M, 0, 0, 0, 0, k)
    M.puesto(1.4, -1.0, 150, "mirar")


# ── 6. Gestión Hídrica
def entrada(M):
    """Where the water comes in: written down where it is from, and sampled."""
    M.suelo(10, c=0xDCD8C0)
    M.cascara(10, alto=7, ribs=12, muro=((130, 230),))
    with M.en(-3.4, -6.6, 24):
        M.panel((0, 2.5, 0), 0, 3.6, 2.3, "gota", 0, VERDE_P, MADERA, 0xB4F4E0)
        for s in (-1, 1):
            M.tubo([(s * 1.7, 0, -0.1), (s * 1.7, 1.4, -0.1)], 0.1, CORTEZA, 6, 1)
    for i in range(4):  # a tap for each source
        with M.en(1.0 + i * 1.7, -7.4 + i * i * 0.3, -6 - i * 8):
            c = (0x8CD8F0, 0x58B8C8, 0x7CC8A8, 0xB8E4F4)[i]
            M.tubos([(0, 5.2, -0.4), (0, 2.2, -0.4), (0, 2.2, 0.1)], 0.15, 0x2A9AC0)
            M.tubo([(-0.25, 2.5, -0.4), (0.25, 2.5, -0.4)], 0.05, ORO, 6, 1)
            M.tubo([(0, 2.1, 0.12), (0, 0.9, 0.12)], [0.07, 0.1], c, 7, 2, 0.0)
            M.torno(0, 0.1, [(0.5, 0, PIEDRA), (0.62, 0.8, PIEDRA2), (0.64, 0.88, CLARA), (0.55, 0.85, c), (0.01, 0.85, 0xE8FCFF)], PIEDRA2, 16)
    with M.en(0.2, -2.6):
        M.mesa(4.6, 1.2, 0.92, CLARA)
        for i in range(9):
            M.frasco(-1.9 + i * 0.34, 0.92, 0.1 * (i % 2), (0xBCEBFF, 0x8CD8F0, 0x58C0E0, 0xDCF4FF, 0x9CE4C8)[i % 5], 0.3, 0.08, "matraz" if i % 3 == 0 else "bote")
        M.panel((1.7, 1.2, -0.1), 0, 0.8, 0.5, "grafico", 8)
        M.puesto(-0.9, 1.3, 180, "trabajar")
        M.puesto(1.5, 1.3, 185, "estudiar")
    M.puesto(-3.0, -4.6, 205, "mirar")
    M.puesto(3.4, -4.9, 170, "trabajar")


def mando_agua(M):
    """The gallery that watches how much there is, how clean and where it goes."""
    M.suelo(10, c=0xDCD8C0)
    M.cascara(10, alto=7, ribs=12, muro=((115, 245),))
    for i, g in enumerate(("onda", "gota", "grafico")):
        a = 180 + (i - 1) * 27
        d, _ = dirs(a)
        M.panel(d * 8.9 + UP * 2.7, a + 180, 3.6, 2.2, g, 0, VERDE_P, MADERA, 0x9CF4E8)
    with M.en(0, -3.6):
        M.control(("onda", "gota", "red", "grafico", "onda"), 1.3, arco=16)
    for s in (-1, 1):  # the valves, by hand if all else fails
        with M.en(s * 7.0, -0.6, -s * 78):
            M.tubos([(-1.6, 1.2, -0.5), (1.6, 1.2, -0.5)], 0.17, 0x2A9AC0)
            for k in (-1, 0, 1):
                M.tubo([(k * 1.0, 1.2, -0.5), (k * 1.0, 1.2, 0.0)], 0.05, ACERO2, 6, 1)
                M.tubo([(k * 1.0 + math.sin(q) * 0.3, 1.2 + math.cos(q) * 0.3, 0.0) for q in np.linspace(0, TAU, 13)], 0.045, (0xC8382C, ORO, 0x3A8A5A)[k + 1], 6, 16)
                M.tubo([(k * 1.0 - 0.3, 1.2, 0), (k * 1.0 + 0.3, 1.2, 0)], 0.03, ACERO2, 5, 1)
            M.puesto(0.4, 1.2, 180, "trabajar")
    M.puesto(-3.0, -1.2, 180, "mirar")
    M.puesto(3.4, 1.8, -110, "charlar")
    M.puesto(2.1, 1.3, 70, "charlar")


def retorno(M):
    """What comes back to be used again, and what its filters hold, each apart."""
    M.suelo(9, c=0xCCC8B4, dibujo=False)
    M.cascara(9, alto=7, ribs=12, muro=((115, 245),))
    for x, z, c, c2 in ((-3.0, -5.2, 0x4AA88A, 0xA8E8CC), (3.0, -5.2, 0x8A6A3A, 0xD8B878)):
        with M.en(x, z):
            M.torno(0, 0, [(2.3, 0, 0xF0B020), (2.3, 0.3, GRAFITO), (2.15, 0.3, GRAFITO), (2.1, 0.08, PIEDRA), (0.01, 0.08, PIEDRA)], GRAFITO, 26)
            M.tanque(1.5, 2.9, c, c2, 0, 0.6, ACERO2, 8)
            M.panel((0, 1.5, 1.6), 0, 0.7, 0.5, "onda" if x < 0 else "celula")
    M.tubos([(-3.0, 4.1, -5.2), (-3.0, 5.0, -5.2), (3.0, 5.0, -5.2), (3.0, 4.1, -5.2)], 0.17, 0x2A9AC0)
    with M.en(6.4, -1.0, -76):  # filters, clean and used
        M.estante(2.6, 2.3, 0.6, 3, lambda x, y, i, j: M.torno(x, 0, [(0.15, y, ACERO2), (0.15, y + 0.06, 0xF4F0E4 if j else 0x9A8A5A), (0.15, y + 0.42, 0xF4F0E4 if j else 0x9A8A5A), (0.15, y + 0.48, ACERO2), (0.01, y + 0.48, ACERO2)], ACERO2, 9), ACERO2, False, False)
    with M.en(-6.0, 0.0, 76):
        M.control(("gota", "red"), 1.0, silla=False, hace="trabajar")
    M.puesto(0.0, -2.4, 180, "mirar")
    M.puesto(4.4, -1.2, 95, "trabajar")


# ── 7. Centro de Entrenamiento
def pesas(M):
    """Weights: racks, benches and bars, on a floor that takes a fall."""
    M.suelo(11, c=0xDCC8A4)
    M.cascara(11, alto=8, ribs=12, hueco=0.34)
    M.torno(0, -3.4, [(0.01, 0.015, 0x4A4E58), (7.2, 0.015, 0x5A5E68), (7.3, 0.02, ORO)], 0x4A4E58, 30, 0.6, ovalo=0.66)
    for i, a in enumerate((222, 194, 166, 138)):
        d, _ = dirs(a)
        with M.en(d[0] * 7.6, d[2] * 7.6, a + 180):
            S.pesas(M)
            M.puesto(0, 1.6, 180, "fuerza")
    for x in (-2.2, 2.2):  # benches with their bar
        with M.en(x, -2.4, 0):
            M.caja((0, 0.4, 0), (0.4, 0.1, 1.6), GRAFITO)
            M.caja((0, 0, 0), (0.12, 0.4, 1.3), ACERO)
            for s in (-1, 1):
                M.tubo([(s * 0.55, 0, -0.6), (s * 0.55, 1.15, -0.6)], 0.05, GRAFITO, 6, 1)
                for k in (0.85, 0.95):
                    M.tubo([(s * (k - 0.03), 1.15, -0.55), (s * (k + 0.03), 1.15, -0.55)], 0.26, GRAFITO, 14, 1)
            M.tubo([(-1.15, 1.15, -0.55), (1.15, 1.15, -0.55)], 0.025, ACERO2, 6, 1)
    for s in (-1, 1):
        with M.en(s * 8.0, 0.0, -s * 86):
            S.mancuernas(M, 2.9)
            M.puesto(0.3, 1.5, 180, "fuerza")
    M.puesto(0, -0.6, 180, "fuerza")


def cardio(M):
    M.suelo(11, c=0xE8D4AC)
    M.cascara(11, alto=8, ribs=12, hueco=0.34)
    for i in range(5):
        a = 180 + (i - 2) * 19
        d, _ = dirs(a)
        with M.en(d[0] * 7.4, d[2] * 7.4, a):
            cinta_correr(M)
            M.puesto(0, 0.1, 0, "fuerza", 0.24)
    for s in (-1, 1):
        for k in range(2):
            with M.en(s * (5.4 + k * 0.4), -2.2 + k * 2.2, s * 110):
                estatico(M)
    with M.en(0, -2.0):  # water, in the middle
        M.torno(0, 0, [(0.7, 0, MADERA), (0.55, 0.8, CLARA), (0.75, 0.95, ORO2), (0.6, 0.9, 0x58C8E8), (0.01, 0.92, 0xD8FAFF)], CLARA, 20)
        for k in range(5):
            d, _ = dirs(k * 72)
            M.torno(d[0] * 0.64, d[2] * 0.64, [(0.05, 0.97, 0x8CD8F0), (0.05, 1.15, 0xE8F8FF), (0.01, 1.2, ORO)], 0x8CD8F0, 7)
    M.puesto(1.6, -1.2, -120, "charlar")
    M.puesto(-1.5, -0.9, 120, "charlar")


def calistenia(M):
    """Bars, rings, ladders, boxes to jump and a beam."""
    M.suelo(11, c=0xE4D0A8)
    M.cascara(11, alto=8.5, ribs=12, hueco=0.34)
    M.torno(0, -4.0, [(0.01, 0.02, 0x4A7A4A), (5.6, 0.02, 0x5A8A52), (5.7, 0.025, ORO2)], 0x5A8A52, 30, 0.6, ovalo=0.72)
    with M.en(0, -5.0):
        for s in (-1, 1):
            for z in (-1.1, 1.1):
                M.tubo([(s * 3.4, 0, z), (s * 3.4, 3.0, z)], 0.08, GRAFITO, 7, 1)
            M.tubo([(s * 3.4, 3.0, -1.1), (s * 3.4, 3.0, 1.1)], 0.06, GRAFITO, 6, 1)
        for z in (-1.1, 1.1):
            M.tubo([(-3.4, 3.0, z), (3.4, 3.0, z)], 0.06, GRAFITO, 6, 1)
        for i in range(8):  # the ladder overhead
            x = -3.1 + i * 0.44
            M.tubo([(x, 3.0, -1.1), (x, 3.0, 1.1)], 0.035, ACERO2, 6, 1)
        for x in (1.2, 1.9):
            M.tubo([(x, 3.0, 0), (x, 2.1, 0)], 0.02, ORO, 4, 1)
            M.tubo([(x + math.sin(q) * 0.17, 1.93 + math.cos(q) * 0.17, 0) for q in np.linspace(0, TAU, 11)], 0.03, MADERA, 6, 14)
        M.puesto(1.5, 1.0, 180, "fuerza")
        M.puesto(-1.8, 1.9, 180, "fuerza")
    for x, z, h in ((-6.6, -3.0, 0.45), (-7.4, -1.8, 0.7), (-6.2, -1.4, 0.95)):
        M.caja((x, 0, z), (0.95, h, 0.85), MADERA, 0.3)
        M.caja((x, h, z), (0.97, 0.03, 0.87), CLARA, 0.3)
    with M.en(6.4, -1.8, 80):  # the beam
        M.caja((0, 0.55, 0), (4.0, 0.16, 0.2), CLARA)
        for s in (-1, 1):
            M.caja((s * 1.6, 0, 0), (0.2, 0.55, 0.7), MADERA)
    for i in range(5):  # tyres of rope to go through
        x, z = -2.0 + i * 0.95, 0.4 + 0.45 * (i % 2)
        M.tubo([(x + math.sin(q) * 0.36, 0.07, z + math.cos(q) * 0.36) for q in np.linspace(0, TAU, 13)], 0.06, LILA if i % 2 else AMBAR, 6, 16)
    M.puesto(4.6, 0.6, 100, "mirar")
    M.puesto(-4.4, 0.6, -120, "fuerza")


def yoga(M):
    """The quiet room: mats, light and ferns."""
    M.suelo(10, c=0xF4E4C4)
    M.cascara(10, alto=7.5, ribs=12, hueco=0.34)
    for fila, (r, n) in enumerate(((3.4, 3), (6.2, 5))):
        for i in range(n):
            a = 180 + (i - (n - 1) / 2) * (48 if fila == 0 else 34)
            d, _ = dirs(a)
            x, z = d[0] * r, -0.2 + d[2] * r
            with M.en(x, z, a + 180):
                M.caja((0, 0.01, 0), (0.8, 0.03, 2.0), (0x8A6AC0, 0x6A9A5A, 0xC88A50)[(i + fila) % 3])
            M.puesto(x, z, a + 180, "asana" if (i + fila) % 3 else "meditar", 0.04)
    with M.en(0.0, 1.0):
        M.torno(0, 0, [(0.9, 0, MADERA), (0.9, 0.14, ORO2), (0.01, 0.15, CLARA)], CLARA, 20)
        M.puesto(0, 0, 180, "asana", 0.16)
    arriates(M, ((-7.2, 1.4), (7.2, 1.4)), 0.8)
    for s in (-1, 1):
        with M.en(s * 7.9, -2.4, -s * 74):
            M.estante(1.8, 1.4, 0.5, 2, lambda x, y, i, j: M.tubo([(x, y + 0.12, -0.2), (x, y + 0.12, 0.22)], 0.11, (0x8A6AC0, 0x6A9A5A, 0xC88A50, LILA2)[(i + j) % 4], 9, 1), MADERA, False, False)


def banos(M):
    """Lockers, rest and first aid; and the pool, which the plate still leaves «en estudio»."""
    M.suelo(13, c=0xE8DCC4)
    M.cascara(13, alto=8.5, ribs=14, hueco=0.36, muro=((228, 288),))
    with M.en(4.2, -5.2):
        M.piscina(5.4, 3.3, 0x1CB0CC, 0xD8C8A4)
        for k in range(3):
            M.caja((-2.0, 0, 4.7 - k * 0.42), (1.6, 0.14 * (k + 1), 0.46), 0xD8C8A4)
    for i in range(6):
        a = 278 - i * 8.5
        d, _ = dirs(a)
        with M.en(d[0] * 12.0, d[2] * 12.0, a + 180):
            M.caja((0, 0, 0), (1.5, 2.3, 0.6), MADERA)
            for s in (-1, 1):
                M.caja((s * 0.37, 0.12, 0.3), (0.68, 2.05, 0.03), CLARA)
                M.bola((s * 0.1, 1.15, 0.34), 0.04, ORO, None, 6, 3)
    for x, z, a in ((-6.6, -3.4, 62), (-7.4, 0.2, 88)):
        with M.en(x, z, a):
            M.banco(2.6, CLARA)
            M.caja((0.7, 0.46, 0), (0.45, 0.12, 0.32), 0xFFFFFF)
            M.puesto(-0.4, 0.9, 180, "charlar" if z < -1 else "mirar")
    with M.en(-4.4, -9.0, 20):  # first aid
        M.caja((0, 1.5, -0.5), (2.6, 2.2, 0.08), 0xF8F4EA)
        signo(M, (0, 2.6, -0.42), 0, CRUZ, 0.8, 0xE03838, 0.07)
        with M.en(0, 0.5, 90):
            S.camilla(M, False)
        M.puesto(1.9, 0.9, 235, "trabajar")
    arriates(M, ((10.4, 0.2), (8.4, 2.6)), 0.9)
    M.puesto(7.4, -0.2, 190, "mirar")
    M.puesto(0.4, 1.6, 150, "charlar")
    M.puesto(1.4, 0.4, -30, "charlar")


# ── 8. Centro de Ciencias
def fisica(M):
    """The tall microscope, with its screens, and what measures."""
    M.suelo(9, c=0xE8ECE8)
    M.cascara(9, alto=7.5, ribs=12, panal=True, hueco=0.34)
    with M.en(0, -5.0):
        M.torno(0, 0, [(1.3, 0, GRAFITO), (1.3, 0.3, ACERO2), (1.0, 0.35, ACERO2), (0.01, 0.36, ACERO2)], ACERO, 22)
        M.caja((0, 0.36, 0), (1.5, 0.9, 1.1), 0xF4F4F0)
        for y0, y1, r in ((1.26, 2.0, 0.5), (2.0, 2.7, 0.42), (2.7, 3.3, 0.5), (3.3, 4.1, 0.34), (4.1, 4.5, 0.44)):
            M.tubo([(0, y0 + 0.03, 0), (0, y1 - 0.03, 0)], r, 0xF4F4F0 if r > 0.4 else ACERO, 18, 1)
            M.tubo([(0, y1 - 0.05, 0), (0, y1 + 0.05, 0)], r * 1.12, GRAFITO, 18, 1)
        M.tubos([(0.4, 3.0, 0), (1.1, 3.0, 0), (1.1, 0.4, -0.2)], 0.07)
    for s in (-1, 1):
        with M.en(s * 2.6, -3.9, -s * 16):
            M.control(("celula", "onda") if s < 0 else ("grafico", "celula"), 1.0)
        with M.en(s * 6.6, -0.4, -s * 78):
            M.mueble(3.0, 0.9, c=0xF4F4F0)
            if s < 0:
                S.pieza(M, 0.01, 0.01)
                for i in range(4):
                    M.caja((-1.0 + i * 0.66, 0.92, 0), (0.5, 0.3 + 0.12 * (i % 2), 0.5), GRAFITO if i % 2 else ACERO2)
                    M.panel((-1.0 + i * 0.66, 1.08, 0.27), 0, 0.3, 0.18, "onda")
            else:  # the pendulum
                for q in (-0.6, 0.6):
                    M.tubo([(q, 0.92, 0), (q, 1.9, 0)], 0.03, ORO, 5, 1)
                M.tubo([(-0.6, 1.9, 0), (0.6, 1.9, 0)], 0.03, ORO, 5, 1)
                for i in range(5):
                    x = -0.3 + i * 0.15
                    M.tubo([(x, 1.9, 0), (x, 1.3, 0)], 0.008, GRAFITO, 3, 1)
                    M.bola((x, 1.24, 0), 0.074, ACERO2, 0xFFFFFF, 9, 6)
            M.puesto(0.2, 1.2, 180, "trabajar")
    for x, z in ((-3.4, 2.6), (3.6, 2.6)):
        with M.en(x, z):
            M.maceta(0.5, False)


# ── 9. Centro de Convivencia, Artes y Cultura
def foro(M):
    """The great hall of the plate: its flower in the floor, curved benches of stone, the long mural of beasts."""
    M.suelo(15, c=0xF0E0C8, frente=0.9)
    M.cascara(15, alto=11.5, ribs=14, hueco=0.36, muro=((140, 220),), colgantes=0)
    for i in range(12):
        d, l = dirs(i * 30)
        k = 3.9 if i % 2 else 2.7
        M.cara([d * 0.4 + UP * 0.02, d * k * 0.5 + l * 0.62 + UP * 0.02, d * k + UP * 0.02, d * k * 0.5 - l * 0.62 + UP * 0.02], (0xD86A4A, 0x3A7A4A)[i % 2], 0.4)
    A = [rad(a) for a in np.linspace(146, 214, 25)]
    f = lambda a, y, q=14.3: V(math.sin(a) * q, y, math.cos(a) * q * 1.0)
    M.malla([[f(a, 1.2) for a in A], [f(a, 2.6) for a in A], [f(a, 4.6) for a in A]], np.array([lin(0x9A9A5A), lin(0xF0D8A0), lin(0xF4B880)]), 0.3, False)
    for i, a0 in enumerate((154, 170, 186, 203)):  # who was here, in profile
        o, (_, l) = f(rad(a0), 1.9, 14.15), dirs(a0 + 180)
        k = (1.5, 1.1, 1.7, 1.2)[i]
        P = lambda x, y: o + l * x * k + UP * y * k
        c = (0x6A4A2A, 0x4A6A3A, 0x7A4A3A, 0x5A5A4A)[i]
        M.tubo([P(-1.15, 0.25), P(-0.6, 0.42), P(0, 0.6), P(0.4, 0.5), P(0.7, 0.95 if i % 2 == 0 else 0.5), P(0.98, 1.35 if i % 2 == 0 else 0.45)], [0.02, 0.13 * k, 0.26 * k, 0.2 * k, 0.1 * k, 0.11 * k], c, 7, 14, 0.3)
        for x in (-0.3, 0.3):
            M.tubo([P(x, 0.4), P(x + 0.05, -0.15)], [0.1 * k, 0.07 * k], c, 5, 2, 0.3)
    for a0, a1, r in ((35, 85, 8.2), (100, 140, 9.6), (220, 260, 9.6), (275, 325, 8.2)):
        B = [rad(a) for a in np.linspace(a0, a1, 11)]
        g = lambda a, q, y: V(math.sin(a) * q, y, math.cos(a) * q)
        M.malla([[g(a, r, 0) for a in B], [g(a, r - 0.06, 0.45) for a in B], [g(a, r + 0.75, 0.48) for a in B], [g(a, r + 0.8, 0.95) for a in B], [g(a, r + 1.0, 0.95) for a in B], [g(a, r + 1.0, 0) for a in B]], np.array([lin(PIEDRA2), lin(CLARA), lin(0xF4E8D0), lin(CLARA), lin(CLARA), lin(PIEDRA2)]), 0.8, False)
        for i in (0, -1):
            M.cara([g(B[i], r, 0), g(B[i], r, 0.46), g(B[i], r + 0.75, 0.48), g(B[i], r + 0.8, 0.95), g(B[i], r + 1.0, 0.95), g(B[i], r + 1.0, 0)], PIEDRA2, 0.8)
        for a in B[1::2]:
            M.helecho(g(a, r + 1.5, 0), 0.9)
        for k, a in enumerate((B[3], B[7])):
            p = g(a, r - 0.7, 0)
            M.puesto(p[0], p[2], math.degrees(a) + (180 if k else 90), "charlar")
    for x, z, a in ((-1.9, -4.4, 60), (-0.5, -3.7, -110), (2.6, -4.6, 180), (0.9, 1.4, 20)):
        M.puesto(x, z, a, "mirar" if a == 180 else "charlar")
    for a in (110, 135, 225, 250):
        d, _ = dirs(a)
        M.estandarte(d * 13.0 + UP * 7.6, a + 180, 1.5, 3.4, R.s_nudo)


def teatro(M):
    """The stage with its painted backdrop and its curtain of red, and the seats in rows."""
    M.suelo(13, c=0xA87850)
    M.cascara(13, alto=10, ribs=14, hueco=0.34, muro=((120, 240),), lampara=False, colgantes=0)
    with M.en(0, -7.6):
        M.caja((0, 0, 0), (11.0, 0.9, 5.0), MADERA)
        M.caja((0, 0.9, 0.05), (11.2, 0.08, 5.2), CLARA)
        for s in (-1, 1):  # the steps up, at both ends
            for k in range(3):
                M.caja((s * 4.9, 0, 3.9 - k * 0.5), (1.3, 0.3 * (k + 1), 0.55), CLARA)
        B = np.linspace(-4.6, 4.6, 13)
        M.malla([[V(x, 0.98, -1.9) for x in B], [V(x, 2.6, -1.9) for x in B], [V(x, 5.4, -1.9) for x in B]], np.array([lin(0x6A4A7A), lin(0xF08A6A), lin(0xFFD08A)]), 0.2, False)
        for x, h, w in ((-3.0, 2.2, 1.9), (0.4, 3.0, 2.5), (3.2, 1.9, 1.7)):  # its mountains
            M.cara([V(x - w, 1.0, -1.86), V(x + w, 1.0, -1.86), V(x + 0.25, 1.0 + h, -1.86), V(x - 0.25, 1.0 + h, -1.86)], 0x4A3A6A, 0.2)
        M.tubo([(-2.4, 4.6, -1.8), (-1.4, 4.9, -1.8), (-0.9, 4.6, -1.8), (-0.4, 4.9, -1.8), (0.6, 4.6, -1.8)], [0.02, 0.09, 0.12, 0.09, 0.02], 0x3A2A3A, 5, 10, 0.2)
        for s in (-1, 1):
            telon(M, 2.6, 5.2, 1.7, 0xA82838, 7, s * 4.5, True)
        with M.en(0, 0, 0, 5.1):  # (its valance)
            telon(M, 11.0, 1.3, 1.75, 0xB83040, 26)
        A = [V(math.cos(q) * 5.9, 0.2 + math.sin(q) ** 0.8 * 6.6, 2.0) for q in np.linspace(0, math.pi, 19)]
        M.malla([[p - V(0, 0, 0.3) for p in A], [p * V(1.09, 1.07, 1) for p in A], [p + V(0, 0, 0.3) for p in A]], np.array([lin(ORO), lin(ORO2), lin(ORO)]), 0.5, False)
        for x, z, a in ((-2.6, 0.2, 20), (-0.9, 0.9, -15), (0.9, 0.9, 15), (2.6, 0.2, -20)):
            M.puesto(x, z, a, "asana", 0.98)
    for fila in range(4):
        r = 7.0 + fila * 1.45
        for i in range(7 + fila):
            a = (i - (6 + fila) / 2) * 11.0 / (r / 8)
            d, _ = dirs(a)
            x, z = d[0] * r, -8.2 + d[2] * r
            if abs(x) < 0.95 or z > 5.2:
                continue
            with M.en(x, z, a + 180):
                M.caja((0, 0.1, 0), (0.62, 0.36, 0.5), 0xA82838)
                M.caja((0, 0.4, -0.27), (0.62, 0.7, 0.12), 0xC03848)
                for s in (-1, 1):
                    M.caja((s * 0.35, 0.1, 0), (0.07, 0.6, 0.52), MADERA)
            if (i * 2 + fila) % 5 == 0:
                M.puesto(x, z, a + 180, "meditar", 0.46)
    for s in (-1, 1):
        for k in range(3):
            M.hongo((s * (8.6 + k * 0.9), 0, -3.6 + k * 2.4), 0.34, 1.1)


def taller_arte(M):
    """Sculpture, clay and painting, in the light of its windows."""
    M.suelo(11, c=0xE4C8A0)
    M.cascara(11, alto=8, ribs=12, panal=True, muro=((215, 260), (100, 145)), hueco=0.34)
    with M.en(-2.8, -3.8, 20):
        M.mesa(3.2, 1.6, 0.85, MADERA)
        with M.en(0.1, 0, 20, 0.85):
            craneo(M, 0.95)
        for x in (-1.3, 1.3):
            M.torno(x, 0.5, [(0.12, 0.85, 0xC8C0B4), (0.14, 1.05, 0xC8C0B4), (0.01, 1.04, 0xF4F0E8)], 0xC8C0B4, 9)
        M.puesto(-0.4, 1.5, 180, "trabajar")
        M.puesto(1.9, -0.6, -80, "trabajar")
    for i, (x, z, a) in enumerate(((3.2, -5.6, -18), (5.6, -3.6, -46), (6.6, -0.8, -76))):
        with M.en(x, z, a):
            caballete(M, i)
            M.puesto(0.15, 1.3, 180, "trabajar")
            with M.en(-0.8, 1.0):
                M.torno(0, 0, [(0.25, 0, MADERA), (0.22, 0.65, CLARA), (0.01, 0.66, CLARA)], MADERA, 9)
                for k in range(3):
                    M.bola((-0.08 + k * 0.08, 0.7, 0), 0.05, (0xE03838, 0xF0B030, 0x3A7AD0)[k], None, 6, 3)
    for a, cosa in ((226, lambda x, y, i, j: S.vasija(M, x, y, i, j)), (250, M.libros), (118, lambda x, y, i, j: S.vasija(M, x, y, i, j))):
        d, _ = dirs(a)
        with M.en(d[0] * 9.9, d[2] * 9.9, a + 180):
            M.estante(3.1, 2.8, 0.5, 4, cosa, MADERA)
    with M.en(0.6, -8.8):  # the weaving: a skeleton walks
        M.caja((0, 1.7, 0), (4.2, 2.9, 0.07), 0xE8D0A0)
        for y in (1.72, 4.5):
            M.tubo([(-2.2, y, 0.05), (2.2, y, 0.05)], 0.07, MADERA, 6, 1)
        H = 0x5A3A22
        M.tubo([(-1.9, 2.9, 0.08), (-1.0, 3.3, 0.08), (0, 3.4, 0.08), (0.8, 3.6, 0.08), (1.4, 3.9, 0.08)], 0.05, H, 5, 14, 0.3)
        M.bola((1.6, 3.9, 0.08), (0.28, 0.17, 0.05), H, None, 8, 4)
        for i in range(7):
            x = -0.6 + i * 0.2
            M.tubo([(x, 3.38, 0.08), (x + 0.1, 3.0, 0.08), (x, 2.75, 0.08)], 0.022, H, 4, 4, 0.3)
        for x in (-0.5, 0.1):
            M.tubo([(x, 3.3, 0.08), (x + 0.25, 2.6, 0.08), (x - 0.05, 2.1, 0.08), (x + 0.25, 2.0, 0.08)], 0.045, H, 5, 6, 0.3)
    with M.en(-5.6, 1.2, 70):
        M.mesa(2.2, 1.0, 0.8, MADERA)
        for k in range(4):
            with M.en(-0.75 + k * 0.5, 0, 0, 0.8):
                S.vasija(M, 0, 0, 0, 0, 1.1)
        M.puesto(0, 1.2, 180, "trabajar")


def biblioteca(M):
    """Books up to the boughs, a shell to read in, and the showcase with a skeleton."""
    M.suelo(11, c=0xD8B484)
    M.cascara(11, alto=8.5, ribs=12, muro=((105, 255),), hueco=0.34)
    for i in range(6):
        a = 245 - i * 26
        d, _ = dirs(a)
        with M.en(d[0] * 10.0, d[2] * 10.0, a + 180):
            M.estante(3.9, 3.4, 0.5, 6, M.libros, MADERA)
    for x, z, a in ((-5.2, -4.4, 48), (-6.2, 0.6, 84)):  # where one curls up to read
        with M.en(x, z, a):
            n = 12
            A = np.linspace(rad(70), rad(290), n + 1)
            f = lambda q, k, y: V(math.sin(q) * 1.35 * k, y, math.cos(q) * 1.35 * k)
            M.malla([[f(q, 1.0, 0) for q in A], [f(q, 1.12, 0.9) for q in A], [f(q, 0.85, 1.9) for q in A], [f(q, 0.1, 2.35) for q in A]], np.array([lin(CORTEZA), lin(MADERA), lin(CLARA), lin(CLARA)]), 0.8, False)
            M.cojines(1.05, 0x7A5A9A, 0.42)
            M.bola((0, 1.95, -0.2), 0.12, AMBAR, 0xFFF8E0, 7, 4, 0.0)
            M.puesto(0, 0.1, 0, "meditar", 0.44)
    with M.en(3.6, -4.6, -22):
        M.mesa(3.0, 1.3, 0.78, MADERA)
        M.hongo((0, 0.78, 0), 0.26, 0.55)
        for s in (-1, 1):
            for x in (-0.8, 0.8):
                with M.en(x, s * 1.05, 0 if s < 0 else 180):
                    M.silla(0x6A8A5A)
            M.puesto(s * 0.8, 1.9 * s, 180 if s > 0 else 0, "estudiar")
            M.caja((s * 0.8, 0.78, s * 0.3), (0.42, 0.04, 0.3), 0xF8F0DC)
    with M.en(5.8, 0.4, -74):  # the showcase
        M.caja((0, 0, 0), (2.4, 0.9, 1.2), MADERA)
        M.caja((0, 0.9, 0), (2.45, 0.05, 1.25), ORO2)
        M.caja((0, 0.95, 0), (2.2, 0.06, 1.05), 0xD8C49A)
        H = 0x6A4A2A
        M.tubo([(-0.9, 1.05, 0.1), (-0.3, 1.05, -0.1), (0.3, 1.05, 0.05), (0.75, 1.05, -0.1)], 0.03, H, 5, 12)
        M.bola((0.85, 1.06, -0.12), (0.15, 0.05, 0.08), H, None, 7, 4)
        for i in range(6):
            M.tubo([(-0.35 + i * 0.13, 1.05, -0.24), (-0.35 + i * 0.13, 1.05, 0.2)], 0.014, H, 4, 1)
        M.vidrio.caja((0, 0.98, 0), (2.25, 0.55, 1.1), 0xE8FCFF, sombra=0.0)
        M.puesto(-0.2, 1.4, 180, "mirar")
    with M.en(0, -8.4):  # the great fern, drawn
        M.caja((0, 3.7, -0.7), (2.6, 3.0, 0.07), 0xF4E8C8)
        P = [V(-0.7, 3.9, -0.62), V(-0.1, 5.0, -0.62), V(0.6, 6.3, -0.62)]
        M.tubo(P, 0.03, 0x3A6A2A, 4, 8, 0.3)
        for k in range(9):
            q = P[0] + (P[2] - P[0]) * (k + 0.5) / 9
            for s in (-1, 1):
                M.hoja(q, V(s * 0.9, 0.35 - s * 0.4, 0), 0.7 * (1 - k / 12), 0.17, 0x3A7A2A, 0x6AA848, 0.0, V(0, 0, 1), 0.3)


# ── 10. Hospital
def recepcion(M):
    """Who comes in, where they wait, and the first look at what they have."""
    M.suelo(11, c=0xF4ECDC)
    M.cascara(11, alto=7.5, ribs=12, hueco=0.34, muro=((145, 215),))
    with M.en(0, -4.4):
        mostrador(M, 5.6, MADERA, "cuerpo")
        M.puesto(-0.5, -1.4, 0, "trabajar")
        M.puesto(1.4, -1.5, 10, "trabajar")
        M.puesto(-1.2, 1.3, 170, "charlar")
    signo(M, (0, 3.6, -9.7), 0, CRUZ, 1.3, 0x3A9A5A, 0.1)
    for s in (-1, 1):
        with M.en(s * 7.0, -1.2, -s * 80):
            S.sofa(M, 2.8, 0xD8CCB0)
            M.puesto(0.3, 1.5, 180 if s > 0 else 150, "charlar")
    with M.en(6.0, -6.0, -42):  # the triage
        S.camilla(M, False)
        M.panel((1.4, 1.7, -0.6), -20, 0.8, 1.1, "cuerpo")
        M.tubo([(1.4, 0, -0.65), (1.4, 1.2, -0.65)], 0.04, ACERO2, 5, 1)
        M.puesto(-1.3, 0.5, 90, "trabajar")
    arriates(M, ((-7.6, -5.0), (-5.4, 2.4), (5.6, 2.4)), 0.8)


def cirugia(M):
    """A clean round of steel, its table under the great lamp."""
    M.suelo(10, c=0xE4F0EE, dibujo=False)
    M.cascara(10, alto=6.5, ribs=14, hueco=0.42, muro=((40, 320),), vides=False, colgantes=0, portada=False, lampara=False)
    with M.en(0, -3.2):
        M.torno(0, 0, [(0.5, 0, ACERO), (0.3, 0.2, ACERO2), (0.3, 0.8, ACERO2)], ACERO2, 16)
        M.caja((0, 0.82, 0), (0.95, 0.14, 2.3), ACERO2)
        M.caja((0, 0.96, 0), (0.85, 0.1, 2.2), 0x38C0C4)
        M.tubo([(0, 6.2, 0), (0, 3.7, 0)], 0.07, ACERO2, 7, 1)
        for i in range(7):
            d, _ = dirs(i * 60)
            r = 0.62 if i < 6 else 0
            M.torno(d[0] * r, d[2] * r, [(0.3, 3.45, ACERO2), (0.32, 3.3, ACERO2), (0.27, 3.27, 0xFFFFF0), (0.01, 3.26, 0xFFFFFF)], 0xFFFFFF, 12, 0.0)
        for s in (-1, 1):
            M.puesto(s * 1.0, 0.1, -s * 90, "trabajar")
        with M.en(1.7, -0.9, -40):
            M.caja((0, 0.85, 0), (1.0, 0.05, 0.5), ACERO2)
            for q in (-0.42, 0.42):
                M.tubo([(q, 0, 0), (q, 0.85, 0)], 0.025, ACERO, 5, 1)
            for k in range(6):
                M.caja((-0.35 + k * 0.14, 0.9, 0), (0.03, 0.02, 0.3), ACERO)
    for a, g in ((150, "cuerpo"), (210, "onda"), (115, "onda"), (245, "grafico")):
        d, _ = dirs(a)
        M.panel(d * 8.9 + UP * 2.1, a + 180, 1.6, 1.1, g)
    for a in (95, 130, 180, 230, 265):
        d, _ = dirs(a)
        with M.en(d[0] * 8.7, d[2] * 8.7, a + 180):
            M.mueble(2.6, 0.7, c=0xF4F8F6)
            if a != 180:
                for k in range(4):
                    M.frasco(-0.8 + k * 0.45, 0.92, 0, (0xBCEBFF, 0x9CE4C8, 0xE8F4FF)[k % 3], 0.24, 0.06)
    M.puesto(-3.6, 0.6, 140, "mirar")
    M.puesto(6.2, -3.2, 110, "trabajar")


def recuperacion(M):
    """Beds before the forest, for bodies of several sizes."""
    M.suelo(12, c=0xF0E4CC)
    M.cascara(12, alto=7.5, ribs=14, hueco=0.34)
    for i, (a, w, l) in enumerate(((236, 1.5, 2.2), (208, 1.5, 2.2), (152, 2.6, 3.0), (118, 1.1, 1.6))):
        d, _ = dirs(a)
        with M.en(d[0] * 8.0, d[2] * 8.0, a + 180):
            S.cama(M, w, l, (0x6A9A7A, 0x7A6AA8, 0xC89A5A, 0xC87A8A)[i])
            with M.en(w * 0.5 + 0.5, -l * 0.3):
                M.caja((0, 0, 0), (0.5, 0.6, 0.45), MADERA)
                with M.en(0, 0, 0, 0.6):
                    M.maceta(0.12, True)
            if i % 2 == 0:
                M.puesto(-w * 0.5 - 0.7, 0.2, 90, "charlar")
    with M.en(0, -8.6):
        S.sofa(M, 2.6, 0xD8CCB0)
    for s in (-1, 1):
        for x, z in ((s * 3.6, 1.6),):
            with M.en(x, z, -s * 120):
                M.silla(0x6A9A7A)
        arriates(M, ((s * 7.6, 2.2),), 0.9)
    M.puesto(0.3, -6.8, 180, "mirar")
    M.puesto(-0.8, -1.2, 150, "trabajar")


# ── THE BUILDINGS: the rooms each plate shows, in order from the left of who comes in ────────────────────────────────────────────────
BOSQUE = dict(acento=0xDCE4B8, hondo=0x6A9A3C, cojin=0x2E6A4A)
OCRE = dict(acento=0xF0DCB0, hondo=0xC8924A, cojin=0x7A4A2A)
AGUA = dict(acento=0xC4E4DC, hondo=0x3C9AA0, cojin=0x1E6A6A)
LILAS = dict(acento=0xE8D8F0, hondo=0xA27AC8, cojin=0x6A4A8A)
S.EDIFICIOS.clear()
S.EDIFICIOS.update({
    "maestro": (LILAS, R.s_planta, (
        ("nucleo", "El núcleo", 12, nucleo, "La mesa con el mapa vivo del santuario, en el corazón del árbol: desde aquí se coordina"),
        ("recreacion", "Ciencia y biofabricación", 11, recreacion, "La flora que se recrea, en sus vasos de vidrio"),
        ("comunidad", "Comunidad y cuidado", 13, comunidad, "Una calle dentro del árbol: el arroyo, los puestos y la alcoba donde se cuida a quien enferma"))),
    "residencias": (LILAS, R.s_planta, (
        ("habitacion", "La habitación", 11, S.habitacion, "Para residentes y turistas: la cama, el rincón de estar y el desayuno ante el valle"),
        ("plaza", "Plaza, tiendas y feria", 15, plaza, "Los puestos, las luces y el tiovivo de dinosaurios de madera"),
        ("parque", "Parque y piscina", 15, parque, "Jardín para jugar y una piscina de verdad, con su agua aparte de la del valle"))),
    "alimentacion": (BOSQUE, R.s_planta, (
        ("propagacion", "Propagación", 9, propagacion, "Los plantones, en estantes con su luz"),
        ("cultivo", "Cultivo vertical", 11, S.policultivo, "Terrazas de cultivo de piso en piso"),
        ("bioprocesos", "Bioprocesos", 10, bioprocesos, "Algas, micelio y carne cultivada sin animales, en tanques cerrados"),
        ("cosecha", "Cosecha y biomasa", 10, S.cosecha, "Las cámaras frías, los cajones y el digestor de lo que sobra"))),
    "energia": (OCRE, R.s_sol, (
        ("conversion", "Conversión electromagnética", 11, rotor, "El rotor y sus dos bobinas de cobre"),
        ("control", "Control energético", 10, mando, "La pared de pantallas: cuánta energía hay, cuánta se guarda y adónde va"),
        ("reserva", "Almacenamiento y reserva", 10, reserva, "Las baterías, para la noche y los días nublados"),
        ("tesla", "Nodo resonante", 11, tesla, "La bobina que reparte energía sin cables a todo el santuario (ficción, inspirada en Tesla)"))),
    "taller": (OCRE, R.s_engrane, (
        ("huerto", "Huerto técnico de material", 12, canaveral, "Cañas que se cultivan para construir"),
        ("reciclaje", "Desmontaje y reciclaje", 10, reciclaje, "Lo que vuelve se desarma y se separa: metal, cerámica, vidrio y piezas"),
        ("biofabricacion", "Biofabricación viva", 9, S.biofabricacion, "Piezas de fibra y micelio que crecen en sus tanques"),
        ("forja", "Metales y cerámicas", 11, forja, "La fragua, el yunque y el horno de ladrillo"),
        ("precision", "Precisión, montaje y metrología", 9, S.precision, "Donde se mide y se monta cada pieza"))),
    "hidrica": (AGUA, R.s_gota, (
        ("entrada", "Entrada y muestreo", 10, entrada, "De dónde viene cada agua, y la mesa donde se analiza"),
        ("tratamiento", "Tratamiento por corriente", 10, S.tratamiento, "Cada corriente en su tanque, sin mezclarse"),
        ("reservas", "Reservas separadas", 11, S.reservas, "El agua guardada según su calidad y su uso"),
        ("control", "Galería de control", 10, mando_agua, "Caudal, calidad y reserva, con válvulas que se cierran a mano"),
        ("retorno", "Retorno y residuos de filtro", 9, retorno, "El agua que vuelve a usarse y lo que dejan los filtros, aparte"))),
    "entrenamiento": (OCRE, R.s_nudo, (
        ("fuerza", "Fuerza y levantamiento", 11, pesas, "Las jaulas, los bancos y las barras"),
        ("cardio", "Cardio y acondicionamiento", 11, cardio, "Cintas de correr y bicicletas ante el bosque"),
        ("calistenia", "Calistenia y agilidad", 11, calistenia, "Barras, anillas, cajones de salto y la barra de equilibrio"),
        ("dojo", "Dojo y arena", 14, S.dojo, "El ring redondo, con sitio alrededor para mirar y calentar"),
        ("yoga", "Yoga y movilidad", 10, yoga, "La sala tranquila"),
        ("agua", "Vestuarios, recuperación y piscina", 13, banos, "Las taquillas, los primeros auxilios y la piscina, que la lámina deja en estudio"))),
    "ciencias": (BOSQUE, R.s_atomo, (
        ("biologia", "Biología y ecología", 9, S.biologia, "Cultivos, microscopio y plantas del valle"),
        ("quimica", "Química y materiales", 9, S.quimica, "Reactivos, análisis y minerales en sus urnas"),
        ("fisica", "Física e instrumentación", 9, fisica, "El microscopio electrónico y los bancos de medida"),
        ("aula", "Datos, aula y seminario", 11, S.aula, "La gran pantalla con lo que miden los sensores, y los pupitres"))),
    "convivencia": (OCRE, R.s_nudo, (
        ("teatro", "Artes escénicas", 13, teatro, "El escenario, su telón y las butacas"),
        ("arte", "Artes visuales y plásticas", 11, taller_arte, "Escultura, barro y pintura, con el valle de modelo"),
        ("foro", "El foro", 15, foro, "La gran sala de encuentro, con su mural"),
        ("biblioteca", "Literatura y archivo", 11, biblioteca, "Libros, rincones para leer y la memoria del santuario"),
        ("arena", "La arena", 14, S.arena, "Campeonatos y festivales de seres de toda especie, con gradas"))),
    "hospital": (BOSQUE, R.s_loto, (
        ("recepcion", "Recepción y triaje", 11, recepcion, "Donde se llega, se espera y se mira qué necesita cada quien"),
        ("cirugia", "Cirugía", 10, cirugia, "El quirófano, bajo su gran lámpara"),
        ("recuperacion", "Recuperación", 12, recuperacion, "Camas de varios tamaños ante el bosque"),
        ("maternidad", "Maternidad e infancia", 11, S.maternidad, "La cama del parto, las cunas y el rincón de juegos"),
        ("fauna", "Atención animal y rehabilitación", 12, S.veterinaria, "Lechos de musgo al aire libre, para volver pronto al valle"),
        ("docencia", "Docencia clínica", 11, S.clinica, "Donde se aprende a curar"))),
})
S.FRENTE.update({"plaza": 0.9, "parque": 0.9, "foro": 0.9})


def largos():
    """How long each building's walks are: the shortest with which no room touches the next (a round of its floor and its shell)."""
    for k, (_, _, salas) in S.EDIFICIOS.items():
        paso = rad(360 / (len(salas) + 1))
        for L in np.arange(S.PASO, 24, 0.2):
            C = [(S.ATRIO + L + r * S.FRENTE.get(i, 0.62), r) for i, _, r, _, _ in salas]
            if all(math.hypot(a - b * math.cos(paso), b * math.sin(paso)) > (p + q) * 1.04 + 0.6 for (a, p), (b, q) in zip(C, C[1:])):
                S.LARGO[k] = float(L)
                break


largos()

if __name__ == "__main__":
    import bpy  # noqa: F401  (mathutils comes with it)

    S.main(sys.argv[1:] or [*S.EDIFICIOS], SalasTierra, "tierra", ("earth-medium", "data", "salas.json"))
