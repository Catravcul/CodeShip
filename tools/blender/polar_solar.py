"""THE COLOSSAL SOLAR COMMANDER OF THE TERRENO POLAR, in full detail (docs/design/terreno-polar.md): the study of cast-love/earth/ice
(«Comandante-Solar-Polar_estudio-ortogonal_v02.png»: en desarrollo, a proposal), from the war's light model of the same study
(rts_polo_solar.py `comandante`: its shape, compared with the plate there), with its pieces finer and what the open world adds: the
floe of snow it stands on, walked on, with its igloos, its people at their size picking its strawberries, its reindeer; its veils
and the motes of its light.

    python3 tools/blender/polar_solar.py          → public/modelos/polar/polar-comandante.glb.gz and its measures in polares-pisos.ts

Three meshes: `polar-comandante` is what is light (drawn unlit); `-tela`, the floe and what is on it (lit by the day); `-vidrio`, its
veils. In the plate's pixels, as the buildings (0,2 m each).
"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import polar_abierto  # noqa: E402
import rts_polo_solar  # noqa: E402
from polar_abierto import H, Lujo, Marco  # noqa: E402
from rts_piezas import TAU, V, lin, mezcla, uni  # noqa: E402
from rts_polo import METRO, UP, dirs  # noqa: E402
from rts_polo_solar import LUZ, MORADO, NEGRO, VERDEAZUL, Solar, suave  # noqa: E402

ID = "polar-comandante"
#: Its floe: how far it reaches and how high its snow is over the sea (px). Its roots end at 364 and their bunches at 380.
R_TEMPANO, Y_NIEVE = 450.0, 2.2
#: The walk's floor on it: a circle inside its wavy edge.
R_SUELO = R_TEMPANO * 0.93
NIEVE, NIEVE_SOMBRA, HIELO, HIELO_HONDO = 0xE2EAFA, 0xBDCDEC, 0xBFE6F6, 0x6FB8DA  # (the plan's snow is blue: its cream roots show on it)


def orilla(a):
    """How far the floe reaches towards `a` (radians): never less than 0,945 of its radius."""
    return R_TEMPANO * (1 + 0.035 * math.sin(5 * a + 1) + 0.02 * math.sin(11 * a))


class _En:
    """Rts_polo_solar's skirt, on another mesh (its veils go to the glass)."""

    def __init__(self, m):
        self.malla = m.malla


class Colosal(Lujo, Solar):
    def __init__(self, semilla):
        super().__init__(semilla)
        self.suelo_y_vida()
        # What is on the floe is lit by the day: its own mesh (the `tela` of the buildings); what follows is light.
        T = self.tela
        T.v, T.f, T.c, T.s, T.n = self.v, self.f, self.c, self.s, self.n
        self.v, self.f, self.c, self.s, self.n = [], [], [], [], 0

    # ── The floe, and who lives on it ────────────────────────────────────────────────────────────────────────────
    def suelo_y_vida(self):
        n = 96
        anillos = [(104, -0.6), (118, 0.0), (150, 0.0), (200, 0.0), (250, 0.0), (300, 0.0), (350, 0.0), (400, 0.0), (None, -0.3), ("canto", -3.4), ("bajo", -16.0), ("fondo", -17.0)]
        filas, cols = [], []
        for r, dy in anillos:
            f, c = [], []
            for j in range(n):
                a = j / n * TAU
                R = orilla(a)
                q = {None: R, "canto": R + 2.5, "bajo": R * 0.95, "fondo": 0.01}.get(r, r)
                duna = 0.9 * math.sin(a * 7 + q * 0.045) * math.sin(q * 0.03) if isinstance(r, (int, float)) and r > 118 else 0.0
                f.append((math.sin(a) * q, Y_NIEVE + dy + duna, math.cos(a) * q))
                c.append(lin(HIELO_HONDO if r in ("bajo", "fondo") else HIELO if r == "canto" else mezcla(NIEVE, NIEVE_SOMBRA, 0.5 - 0.5 * duna / 0.9 if duna else 0.25)))
            filas.append(f)
            cols.append(c)
        self.malla(filas, np.array(cols), 0.5)
        # Blocks of ice at its edge, and cracks of blue.
        for i in range(26):
            a = i / 26 * TAU + self.az.uniform(-0.08, 0.08)
            q = orilla(a) - self.az.uniform(4, 16)
            g = self.az.uniform(4, 9)
            self.caja((math.sin(a) * q, Y_NIEVE - 0.5, math.cos(a) * q), (g, g * self.az.uniform(0.5, 1.1), g * 1.4), mezcla(HIELO, 0xFFFFFF, self.az.uniform(0.2, 0.7)), a + self.az.uniform(-0.6, 0.6), 0.5)
        # Two igloos, as in the plan, beyond the ends of its roots; their people; the harvest of its strawberries; reindeer.
        for a, r in ((45.0, 418.0), (228.0, 416.0)):
            d, l = dirs(a)
            self.iglu(Marco(self, d * r + UP * Y_NIEVE, a + 180))
            F = Marco(self, d * (r - 34) + UP * Y_NIEVE, a)
            self.cajones(F.en(22, 0, 0, 90))
            self.trineo(F.en(-24, 0, 6, 20))
            for x, z, pose, alto in ((6, -6, "pie", H), (-7, -2, "senala", H), (2, 8, "anda", 0.62 * H), (-2, 12, "corre", 0.62 * H)):
                self.persona(F.p(x, 0, z), a + self.az.uniform(120, 240), pose, alto)
        for a, r, pose, mira in ((0, 176, "senala", 180), (88, 180, "pie", 270), (182, 172, "senala", 0), (270, 178, "pie", 90), (20, 398, "anda", 110), (100, 404, "muerto", 280), (128, 410, "anda", 40),
                                 (160, 396, "senala", 340), (196, 402, "muerto", 16), (262, 408, "anda", 172), (300, 400, "senala", 120), (334, 404, "muerto", 154)):
            d, _ = dirs(a)
            self.persona(d * r + UP * Y_NIEVE, mira, pose)
        for a, r, g in ((112, 424, 30), (120, 430, 50), (318, 426, 200), (286, 428, 170)):
            d, _ = dirs(a)
            self.bestia(d * r + UP * Y_NIEVE, g, 9)
        # Lamps on poles round it, by its landings, and the landing of the carpets to the front.
        for i in range(12):
            a = i * 30 + 15
            d, _ = dirs(a)
            p = d * (orilla(math.radians(a)) - 22) + UP * Y_NIEVE
            self.tubo([p, p + UP * 15], [0.5, 0.35], 0x8A6A3A, 5)
            self.bola(p + UP * 16, 1.3, 0xFFE9A8, 0xFFFFFF, 6, 4, 0.0)

    def iglu(self, F, r=17.0):
        """An igloo: its rows of blocks, its tunnel and the light inside."""
        filas, cols = [], []
        for i in range(9):
            h = i / 8 * math.pi / 2
            filas.append([F.p(math.sin(b) * r * math.cos(h), r * 0.92 * math.sin(h), math.cos(b) * r * math.cos(h)) for b in np.linspace(0, TAU, 25)[:-1]])
            cols.append([lin(mezcla(NIEVE, NIEVE_SOMBRA, 0.75 if (i + j // 2) % 2 else 0.15)) for j in range(24)])
        self.malla(filas, np.array(cols), 0.6)
        arco = [(math.cos(t) * 4.6, max(0.0, math.sin(t)) * 6.4) for t in np.linspace(0, math.pi, 9)]
        self.malla([[F.p(x, y, z) for x, y in arco] for z in (r * 0.86, r + 7)], mezcla(NIEVE, NIEVE_SOMBRA, 0.4), 0.6, False)
        F.cara([(x * 0.86, y * 0.86, r + 7.05) for x, y in arco], 0xFFC870, 0.0)
        F.cara([(-3.6, 0.06, r + 7), (3.6, 0.06, r + 7), (5, 0.06, r + 15), (-5, 0.06, r + 15)], 0xFFE7B8, 0.0)

    def trineo(self, F):
        for x in (-2.2, 2.2):
            F.tubo([(x, 0.3, -6), (x, 0.3, 5), (x, 1.6, 6.6)], 0.25, 0x8A6A3A, 4)
            for z in (-4, 0, 4):
                F.tubo([(x, 0.3, z), (x, 2.0, z)], 0.2, 0x8A6A3A, 4)
        F.caja(0, 2.0, -0.5, 5.0, 0.4, 10, 0xC8A070, 0.6)
        for z, c in ((-3, 0xE8506A), (0.5, 0xDE1024)):
            F.caja(0, 2.4, z, 3.6, 2.2, 3, 0xC8A070, 0.7)
            for k in range(6):
                F.M.bola(F.p(-1.2 + (k % 3) * 1.2, 4.7, z - 0.6 + (k // 3) * 1.2), 0.6, c, None, 5, 3, 0.4)

    # ── Its pieces, finer ────────────────────────────────────────────────────────────────────────────────────────
    def tela_viva(self, perfil, nu, nv, *mas, **k):
        super().tela_viva(perfil, nu * 2, nv * 2, *mas, **k)

    def petalo_luz(self, p, d, n, largo, ancho, cierra=0.35, c0=LUZ, c1=0xB49CFF, punta=0xF6ECFF):
        """Rts_polo_solar's petal, of thirteen rows by nine, with its veins of light."""
        d, n = uni(d), uni(n)
        l = uni(np.cross(d, n))
        filas, cols = [], []
        m, q = 12, (-1, -0.78, -0.5, -0.24, 0, 0.24, 0.5, 0.78, 1)
        for i in range(m + 1):
            t = i / m
            w = ancho * math.sin(math.pi * min(1, 0.1 + 0.9 * t) ** 0.85) ** 0.75 * (1 if i < m else 0) + (1.2 if i < m else 0)
            o = p + d * largo * (t - 0.12 * cierra * t * t) + n * largo * (cierra * t * t - 0.16 * math.sin(math.pi * t))
            filas.append([o + l * w * x + n * w * 0.24 * x * x for x in q])
            b = mezcla(mezcla(c0, c1, suave(0.05, 0.6, t)), punta, suave(0.62, 1, t))
            cols.append([lin(mezcla(mezcla(b, 0xFFFFFF, 0.6 * abs(x) ** 2), LUZ, (0.75 * (1 - t)) * (1 - abs(x)) + (0.35 if j in (2, 6) else 0.0) * (1 - t))) for j, x in enumerate(q)])
        self.malla(filas, np.array(cols), 0.12, False)

    def hoja_negra(self, p, d, largo, ancho, arriba=UP):
        """Rts_polo_solar's black leaf, of eleven ribs, with the veins the plan draws on it."""
        d = uni(d)
        l = uni(np.cross(d, arriba))
        n = uni(np.cross(l, d))
        T = np.linspace(0, 1, 11)
        W = [math.sin(math.pi * t ** 0.72) ** 0.8 for t in T]
        c = [p + d * largo * t + n * largo * (0.2 * math.sin(math.pi * t * 0.8) - 0.16 * t * t) for t in T]
        brillo = MORADO if self.az.random() < 0.55 else VERDEAZUL
        for s in (-1, 1):
            f = [[m, m + l * s * w * ancho * 0.3 + n * w * ancho * 0.1, m + l * s * w * ancho * 0.62 + n * w * ancho * 0.17, m + l * s * w * ancho + n * w * ancho * 0.2] for m, w in zip(c, W)]
            self.malla(f, np.array([[lin(NEGRO), mezcla(NEGRO, brillo, 0.3 if s < 0 else 0.7), mezcla(NEGRO, brillo, 0.4 if s < 0 else 0.95), mezcla(NEGRO, 0x9C86D8, 0.3)]] * len(T)), 0.35, False)
            for i in range(2, 10, 2):  # its side veins, from the rib forward to its edge
                a, b = c[i] + n * (W[i] * ancho * 0.06 + 0.5), c[i + 1] + l * s * W[i + 1] * ancho * 0.9 + n * (W[i + 1] * ancho * 0.2 + 0.5)
                g = d * max(0.5, ancho * 0.03)
                self.pon([a - g, a + g, b], [(0, 1, 2)], mezcla(0xE9CFA4, brillo, 0.35), 0.0)
        self.malla([[m - l * 0.9 + n * 0.8, m + l * 0.9 + n * 0.8] for m in c], 0xE9CFA4, 0.0, False)


def extra(M):
    """What the open world adds to what is light: the veil that hangs under its bell (glass) and the motes that rise from it."""
    az = M.az
    Solar.tela_viva(_En(M.vidrio), [(150, 402), (176, 330), (186, 240), (178, 150), (190, 96)], 144, 12, 9, 16, 60, lambda a, v: mezcla(rts_polo_solar.aurora(a / TAU * 2 + v * 0.6), 0xFFFFFF, 0.3), 0.3, 0.6)
    for i in range(140):
        a, r = az.uniform(0, TAU), 40 + 300 * math.sqrt(az.random())
        y = az.uniform(20, 760) if r < 230 else az.uniform(8, 120)
        g = az.uniform(0.7, 1.8)
        M.bola((math.sin(a) * r, y, math.cos(a) * r), g, int(az.choice([0xFFF3CE, 0xFFD680, 0xE6D2FF, 0xBFF6F2])), 0xFFFFFF, 5, 3, 0.0)
        if i % 5 == 0:  # some, with their thread of light under them
            M.tubo([V(math.sin(a) * r, y - g, math.cos(a) * r), V(math.sin(a) * r, y - g * 9, math.cos(a) * r)], [g * 0.3, 0.05], 0xFFF3CE, 3, 1, 0.0)


def construye():
    viejo = rts_polo_solar.Solar

    class Suyo(Colosal):
        pass

    Suyo.extra = staticmethod(extra)
    rts_polo_solar.Solar = Suyo
    try:
        return rts_polo_solar.comandante()
    finally:
        rts_polo_solar.Solar = viejo


def medidas(M):
    """Its height and its floe, in metres, as the buildings' (it has no trunk of water)."""
    alto = max(float(v[:, 1].max()) for v in M.v)
    borde = [[round(math.sin(a) * R_SUELO * METRO, 2), round(math.cos(a) * R_SUELO * METRO, 2)] for a in np.linspace(0, TAU, 49)[:-1]]
    return {"alto": round(alto, 2), "tronco": {"r": 0, "y0": 0, "y1": 0}, "pisos": [{"y": round(Y_NIEVE * METRO, 2), "nombre": "Témpano del Comandante Solar", "borde": borde}]}


if __name__ == "__main__":
    M = construye()
    polar_abierto.guarda_todo({ID: (M, medidas(M))})
