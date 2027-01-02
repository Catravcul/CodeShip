"""THE BUILDINGS OF EARTH MEDIO, by hand from Berón's plates of 2027-01-02 («Santuario-de-la-tierra»; docs/design/macrocosmos.md §7.6b and
docs/edificios-arbol/guerra-revision.md «Earth medio»): ten living towers of wood, each on its own island of thick soil that the joined
crowns of big trees hold up, with the animals passing below; the colossal Commander of the Earth and its small one.

    python3 tools/blender/rts_edificios.py tierra-maestro tierra-taller …     the war's (public/modelos/guerra)
    python3 tools/blender/rts_tierra.py                                       the open world's (public/modelos/tierra), finer, and
                                                                              src/modules/earth-medium/data/medidas.json

Metres, y up, the front towards +z; y = 0 is the island's floor, x = z = 0 its middle. The trunks go down to `-BAJO`: 45 m in the open
world, with 20 m free between two and 25 m to the lowest leaves, for a tyrannosaur of twice its size to pass.
"""
import fcntl
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import rts_nubes as rn  # noqa: E402
from rts_nubes import AGUA, AGUA2, BRILLO, Nubes, fin, rad, s_atomo, s_cruz, s_engrane, s_gota, s_loto, s_nudo, s_planta, s_sol  # noqa: E402
from rts_piezas import TAU, V, curva, lin, mezcla, uni  # noqa: E402
from rts_polo import UP, dirs  # noqa: E402

BAJO = 45.0
CLARA, MADERA, CORTEZA, CORTEZA2 = 0xE6C48C, 0xB98A52, 0x8A6240, 0x5E4028
CANTO, VIENTRE, SUELO = 0xDDB47C, 0xA87E50, 0xE4C894
ORO, ORO2, LUZ = 0xE0A030, 0xFFD874, 0xFFD27A
VERDES = [0x5E9C24, 0x3E7C1E, 0x86B432]
OSCUROS = [0x3E7A24, 0x2C6420, 0x5A9430]
LILA, LILA2, ROSA, MAGNOLIA = 0xB272E0, 0xDDB4FF, 0xF08CC8, 0xFFE0EE
SOIL, SOIL2, SOIL3 = 0x5A3A22, 0x7A4E2C, 0x9A6A3C
HONGO, HONGO2 = 0xF0902A, 0xFFC868
PIEDRA, PIEDRA2 = 0x8C847A, 0xC4B8A4
SOLAR, SOLAR2 = 0x2A4CA8, 0x5C84E0


class Tierra(Nubes):
    """Wood instead of ivory: the same pieces, with their own skins."""

    def pala(self, ps, ancho, grueso=1.0, mira=V(0, 0, 1), c=CLARA, oro=MADERA, n=None, c2=None):
        super().pala(ps, ancho, grueso, mira, c, oro, n, c2)

    def camino(self, ps, ancho, c=SUELO, baranda=True, n=None, bajo=VIENTRE, pretil=1.5):
        super().camino(ps, ancho, c, baranda, n, bajo, pretil)

    def piso_(self, x, y, z, rx, rz=None, suelo=SUELO, verde=0, grueso=1.6, baranda=True, n=None, bajo=VIENTRE, canto=CANTO):
        super().piso_(x, y, z, rx, rz, suelo, verde, grueso, baranda, n, bajo, canto)

    def arcos(self, P, alto, hondo=1.6, dentro=(0xD08A34, 0xFFE6A8), c=CLARA, gente=0, k=0.86, oro=MADERA):
        super().arcos(P, alto, hondo, dentro, c, gente, k, oro)

    def verde(self, P, n, r, flor=0.25, cae=0.5, desde=0.0, arco=TAU):
        for i in range(n):
            p = P(desde + (i + self.az.uniform(0.1, 0.9)) / n * arco)
            (self.flores(p, r * 0.75, self.az.choice((LILA, ROSA))) if self.az.random() < flor else self.mata(p, r * self.az.uniform(0.75, 1.15), VERDES, 3))
            if self.az.random() < cae:
                self.cuelga(p + UP * 0.2, r * self.az.uniform(1.6, 3.6), self.az.choice(VERDES), 0x9CC43A, r * 0.5)

    def jardin(self, x, y, z, rx, rz=None, n=8):
        """A roof in leaf: bushes, ferns and flowers all over it."""
        rz = rz or rx
        m = round(n * fin(1, 1.8))
        for i in range(m):
            a, k = i * 2.39996, math.sqrt((i + 0.4) / m) * 0.84
            p = V(x + math.sin(a) * rx * k, y + 0.2, z + math.cos(a) * rz * k)
            q = min(4.6, 1.5 + rx * 0.14) * self.az.uniform(0.8, 1.2)
            self.flores(p, q * 0.7, self.az.choice((LILA, ROSA, MAGNOLIA))) if i % 5 == 3 else self.helecho(p, q * 1.25) if i % 3 == 1 else self.mata(p, q, VERDES, 3)

    def rama(self, ps, r, n=None, lados=6, c=MADERA, c2=CLARA, veta=0.16):
        """A living bough: ribbed bark, lighter where it is young."""
        self.tubo(ps, r, c, lados, n or max(3, (len(ps) - 1) * fin(3, 6)), 0.55, c2, veta)

    def glicina(self, p, largo, n=3):
        """Wisteria: bunches of lilac that hang together."""
        for i in range(n):
            a = i * 2.3 + self.az.random()
            q = V(*p) + V(math.sin(a), 0, math.cos(a)) * (0 if i == 0 else largo * 0.16)
            self.cuelga(q, largo * self.az.uniform(0.7, 1.1), LILA, LILA2, largo * 0.15)

    def arbol_vivo(self, p, alto, ancho, flor=None, glicinas=0, tronco=True):
        """A flat-topped tree, as the plates': a bent trunk that opens in boughs, its crown in clumps; maybe with wisteria under it."""
        p = V(*p)
        g = self.az.random() * TAU
        t = p + UP * alto * 0.72
        if tronco:
            self.rama([p - UP, p + V(math.sin(g), 0, math.cos(g)) * alto * 0.08 + UP * alto * 0.35, t], [alto * 0.075, alto * 0.05, alto * 0.045], lados=5)
            for i in range(4):
                a = g + i * TAU / 4
                self.rama([p + UP * alto * 0.5, t + V(math.sin(a), 0.05, math.cos(a)) * ancho * 0.6], [alto * 0.035, alto * 0.014], lados=4, n=2)
        T = [flor, mezcla(flor, 0xFFFFFF, 0.3), mezcla(flor, 0x8A4AA8, 0.15)] if flor else VERDES
        self.lobulos(t + UP * alto * 0.12, ancho, alto * 0.2, T, fin(5, 7), hojas=fin(16, 40), bajo=0x7A3A7A if flor else 0x23520E)
        for i in range(glicinas):
            a = g + i * TAU / max(1, glicinas)
            self.glicina(t + V(math.sin(a), 0, math.cos(a)) * ancho * 0.8, alto * self.az.uniform(0.35, 0.6))

    def conifera(self, p, alto):
        """One of Hell Creek's conifers: a straight red trunk, its boughs in tiers."""
        p = V(*p)
        self.tubo([p - UP, p + UP * alto], [alto * 0.035, alto * 0.01], 0x7A4A30, 5, 2, 1.0)
        n = fin(6, 9)
        for i in range(n):
            y = alto * (0.26 + 0.7 * i / n)
            r = alto * 0.17 * (1 - 0.8 * i / n)
            m = 7
            g = self.az.random()
            self.malla([[p + UP * (y + alto * 0.13) for _ in range(m * 2)], [p + V(math.sin((j + g) / m * math.pi) * r * (1 if j % 2 else 0.62), y - (alto * 0.03 if j % 2 else 0), math.cos((j + g) / m * math.pi) * r * (1 if j % 2 else 0.62)) for j in range(m * 2)]], np.array([lin(0x4C8A34), lin(0x1E4A1E)]), 0.7)

    def helecho(self, p, r):
        """A fern: fronds in a crown, their tips down."""
        p = V(*p)
        g = self.az.random()
        for i in range(7):
            d, l = dirs(g * 50 + i * 360 / 7)
            P = [p + d * r * t + UP * r * (0.9 * t - 0.95 * t * t + 0.1) for t in (0, 0.35, 0.7, 1)]
            self.malla([[q - l * w, q + UP * r * 0.03, q + l * w] for q, w in zip(P, (r * 0.05, r * 0.2, r * 0.15, 0.01))], np.array([mezcla(0x2E6A16, 0xA4CC3C, k / 3) for k in range(4)]), 0.5, False)

    def hongo(self, p, r, alto=None):
        """The plates' lamp: an orange mushroom, lit within."""
        p = V(*p)
        h = alto or r * 1.2
        self.torno(p[0], p[2], [(r * 0.2, p[1], CLARA), (r * 0.12, p[1] + h * 0.6, CLARA), (r * 0.3, p[1] + h * 0.8, HONGO2), (r * 0.97, p[1] + h * 0.78, HONGO2), (r, p[1] + h * 0.84, HONGO), (r * 0.66, p[1] + h * 1.1, 0xE87820), (0.01, p[1] + h * 1.22, 0xFFB450)], HONGO, 10, 0.25)

    # ── The island on its trees ───────────────────────────────────────────────────────────────────────────────────
    def arbol_columna(self, x, z, r, techo=-12.0, abre=21.0, recto=False, ramas=9):
        """One of the trees that hold the island: its roots in the ground, its ribbed trunk, and the boughs that carry the soil."""
        y0 = -BAJO
        g = self.az.random() * TAU
        cuello = techo - (9 if recto else 11)
        n = fin(12, 20)
        P = [(1.75, y0 - 0.6), (1.38, y0 + 1.6), (1.18, y0 + 5), (1.0, y0 + 11), (0.9, (y0 + cuello) / 2), (0.92, cuello - 5), (1.12, cuello), (1.5, cuello + 4.5)]
        if recto:
            P = [(1.7, y0 - 0.6), (1.25, y0 + 1.6), (1.05, y0 + 5), (1.0, y0 + 12), (0.94, cuello - 5), (1.1, cuello), (1.45, cuello + 4)]
        lob = lambda j, k: 1 + (0.17 if j % 2 else -0.1) * (1.3 if k < 3 else 0.8)
        self.malla([[(x + math.sin(g + k * 0.06 + j / n * TAU) * r * q * lob(j, k), y, z + math.cos(g + k * 0.06 + j / n * TAU) * r * q * lob(j, k)) for j in range(n)] for k, (q, y) in enumerate(P)],
                   np.array([[mezcla(CORTEZA if j % 2 else CORTEZA2, MADERA, 0.15 + 0.5 * k / len(P)) for j in range(n)] for k in range(len(P))]), 0.8)
        self.raices(x, z, r * 1.1, r * 1.1, r * 1.5, fin(7, 11), CORTEZA, r * 0.3, g, 5, suelo=y0, c2=CORTEZA2)
        m = ramas
        for i in range(m):
            a = g + (i + self.az.uniform(-0.2, 0.2)) / m * TAU
            d = V(math.sin(a), 0, math.cos(a))
            l = V(d[2], 0, -d[0])
            o = V(x, cuello, z)
            k = abre * self.az.uniform(0.85, 1.1)
            e = o + d * k + UP * (techo - cuello + 1.5)
            m1 = o + d * k * 0.36 + UP * (techo - cuello) * 0.42
            m2 = o + d * k * 0.68 + UP * (techo - cuello) * 0.8
            self.tubo([o + d * r * 0.5 - UP * 1.5, m1, m2, e], [r * 0.5, r * 0.36, r * 0.25, r * 0.12], CORTEZA, 5, fin(4, 8), 0.8, MADERA, 0.14)
            for s in (-1, 1):
                self.tubo([m1 if s < 0 else m2, (m1 + e) / 2 + l * s * k * 0.16, e * V(1, 0, 1) + UP * (techo + 1.5) + l * s * k * 0.3 - d * k * (0.28 if s < 0 else 0.05)], [r * 0.22, r * 0.15, r * 0.06], CORTEZA, 4, 3, 0.8, MADERA)
        self.troncos.append([x, z, r * 1.25])

    def tierra(self, troncos, rx=80.0, rz=62.0, hondo=12.0, recto=False, abre=21.0, arboles=(), flores=10, sendas=(), claro=(), ramas=9, verdor=1.0, estanque=None):
        """The island: a thick plate of soil in strata on the crowns of its trees. `troncos` [(x, z, radius)…]; `claro`: where nothing is planted
        [(x, z, r)…]; `sendas`: its walks [[(x, z)…]…]; `estanque` (x, z, rx, rz): its pond."""
        n = fin(48, 88)
        f1, f2 = self.az.random() * TAU, self.az.random() * TAU
        R = lambda a: 1 + 0.045 * math.sin(3 * a + f1) + 0.03 * math.sin(5 * a + f2) + 0.015 * math.sin(11 * a + f1)
        B = lambda a, k=1.0, y=0.0: V(math.sin(a) * rx * R(a) * k, y, math.cos(a) * rz * R(a) * k)
        self.borde, self.talla, self.hondo, self.troncos, self.lago = B, (rx, rz), hondo, [], estanque
        A = [i / n * TAU for i in range(n)]
        self.malla([[B(a, k, -0.05 if k < 0.9 else -0.7) for a in A] for k in (0.0, 0.35, 0.65, 0.88, 1.0)], np.array([[mezcla(t, 0xA8C24A, self.az.uniform(0, 0.4)) for _ in A] for t in (0x8CB044, 0x7CA83A, 0x6E9E30, 0x548A22, 0x3E701A)]), 0.8)
        # its soil, in strata, and its belly among the boughs
        filas, col = [], []
        for k, h, t, tem in ((1.0, 0.06, 0x3E701A, 0), (1.0, 0.16, SOIL, 0.01), (0.985, 0.32, SOIL2, 0.02), (0.985, 0.42, SOIL3, 0.02), (0.95, 0.62, SOIL, 0.03), (0.9, 0.8, SOIL2, 0.04), (0.74, 1.0, SOIL, 0.05), (0.4, 1.06, SOIL, 0.05), (0.0, 1.0, SOIL, 0)):
            filas.append([B(a, k * (1 + self.az.uniform(-tem, tem)), -hondo * h * (1 + self.az.uniform(-tem, tem) * 2)) for a in A])
            col.append([mezcla(t, 0xC09058 if i % 3 == 0 else 0x3A2414, self.az.uniform(0.0, 0.3)) for i in range(n)])
        self.malla(filas, np.array(col), 0.4)
        for i in range(fin(22, 44)):  # roots that show in the soil
            a = self.az.uniform(0, TAU)
            t = self.az.uniform(-0.08, 0.08)
            self.tubo([B(a, 1.0, -1.5), B(a + t, 1.005, -hondo * 0.4), B(a + t * 2, 0.95, -hondo * 0.75), B(a + t * 2.4, 0.8, -hondo * 1.02)], [0.7, 0.55, 0.4, 0.15], MADERA, 4, 5, 0.5, CORTEZA)
        for x, z, r in troncos:
            self.arbol_columna(x, z, r, -hondo + 0.5, abre, recto, ramas)
        # the joined crowns: leaves under the rim, all round, and vines
        nb = int(fin(40, 84) * verdor)
        for i in range(nb):
            a = (i + self.az.random() * 0.6) / nb * TAU
            q = B(a, self.az.uniform(0.94, 1.03), -self.az.uniform(2.0, hondo * 0.55))
            r = self.az.uniform(4.0, 7.0)
            self.bola(q, (r, r * 0.55, r), 0x1E460E, self.az.choice(OSCUROS), 7, 3, 0.7)
            o = uni(q * V(1, 0, 1))
            for j in range(fin(2, 4)):
                self.roseta(q + o * r * 0.7 + V(self.az.uniform(-1, 1) * r * 0.5, r * 0.25, self.az.uniform(-1, 1) * r * 0.3), o + UP * 0.9, r * 0.62, [*VERDES, 0x9CC43A], 5)
            if i % 2 == 0:
                self.cuelga(q - UP * 1.5 + o * r * 0.3, self.az.uniform(6, 14), self.az.choice(OSCUROS), 0x86B432, 1.7)
        libre = lambda p, k=0.0: all((p[0] - a) ** 2 + (p[2] - c) ** 2 > (q + k) ** 2 for a, c, q in claro) and (not estanque or ((p[0] - estanque[0]) / (estanque[2] + 3)) ** 2 + ((p[2] - estanque[1]) / (estanque[3] + 3)) ** 2 > 1)
        for i in range(fin(44, 88)):  # the rim's own garden
            a = (i + self.az.random() * 0.7) / fin(44, 88) * TAU
            p = B(a, self.az.uniform(0.9, 0.985))
            if any(np.linalg.norm(p - V(s[0][0], 0, s[0][1])) < 7 for s in sendas):
                continue
            r = self.az.uniform(3.2, 5.4)
            if i % 4 == 1:
                self.flores(p, r * 0.85, self.az.choice((LILA, ROSA, MAGNOLIA)))
            elif i % 4 == 3:
                self.helecho(p, r * 1.3)
            else:
                self.mata(p, r, VERDES, 4)
        for i in range(flores * fin(12, 26)):
            a, k = self.az.uniform(0, TAU), self.az.uniform(0.35, 0.9)
            p = B(a, k)
            if libre(p, 2):
                (self.flores(p, 2.6, self.az.choice((LILA, ROSA, MAGNOLIA))) if i % 4 == 0 else self.helecho(p, 4.2) if i % 2 else self.mata(p, 3.4, VERDES, 3))
        for q in arboles:
            (self.conifera((q[0], 0, q[1]), q[2]) if q[3] is None else self.arbol_vivo((q[0], 0, q[1]), q[2], q[3], q[4] if len(q) > 4 else None, q[5] if len(q) > 5 else 0))
        for s in sendas:
            P = curva([V(a, 0.12, c) for a, c in s], 12)
            self.malla([[p - q, p + q] for p, q in self._lados(P, 3.6)], SUELO, 0.8, False)
        if estanque:
            x, z, lx, lz = estanque
            m = fin(24, 44)
            g = self.az.random() * TAU
            O = lambda a, k, y=0.25: (x + math.sin(a) * lx * k * (1 + 0.06 * math.sin(3 * a + g)), y, z + math.cos(a) * lz * k * (1 + 0.06 * math.sin(3 * a + g)))
            self.malla([[O(j / m * TAU, k) for j in range(m)] for k in (0.0, 0.4, 0.8, 1.0)], np.array([lin(0x6AE4F0), lin(0x20B4D2), lin(0x0E86B0), lin(0x58C8D4)]), 0.15)
            self.malla([[O(j / m * TAU, k, y) for j in range(m)] for k, y in ((1.0, 0.3), (1.0, 1.1), (1.1, 1.1), (1.12, 0))], np.array([lin(PIEDRA), lin(PIEDRA2), lin(CANTO), lin(PIEDRA)]), 0.6)
            for k in (0.3, 0.5):
                self.malla([[V(*O(j / m * TAU, k + e)) + UP * 0.1 for j in range(m)] for e in (0, 0.03)], BRILLO, 0.0)

    # ── The living tower ──────────────────────────────────────────────────────────────────────────────────────────
    def torre(self, x, z, pisos, r, h, y0=0.0, merma=0.94, vuela=1.42, trenza=5, verde=8, dentro="luz", ovalo=1.0, tronco=True, deriva=(0.0, 0.0), gente=1):
        """A tower of round terraces about a trunk of light: each floor its glass room, its deck and its garden; boughs braid up its outside.
        Returns the top of it (x, y, z, radius)."""
        D = V(deriva[0], 0, deriva[1])
        w = [V(0, 0, 0)] + [V(self.az.uniform(-1, 1), 0, self.az.uniform(-0.8, 0.8)) * r * 0.16 for _ in range(pisos - 1)] + [V(0, 0, 0)]
        sale = [vuela * (1.09 if i % 2 == 0 else 0.93) for i in range(pisos)]
        en = lambda i: V(x, y0 + i * h, z) + D * i + w[int(round(i))] if abs(i - round(i)) < 0.01 else V(x, y0 + i * h, z) + D * i
        for i in range(pisos):
            c, q = en(i), r * merma**i
            self.sala(c[0], c[1], c[2], q * 0.84, q * 0.84 * ovalo, h * 0.74, dentro, fin(14, 26))
            s = en(i + 1)
            self.torno(s[0], s[2], [(q * 0.84, s[1] - h * 0.3, CLARA), (q * 1.0, s[1] - 2.2, LUZ), (q * sale[i] * 0.8, s[1] - 1.9, VIENTRE)], CLARA, fin(16, 28), 0.5, ovalo=ovalo)
            self.piso_(s[0], s[1], s[2], q * sale[i], q * sale[i] * ovalo, verde=verde, grueso=1.3)
            if i < pisos - 1:
                for _ in range(gente):
                    a = self.az.uniform(-1.3, 1.3)
                    self.persona(s + V(math.sin(a), 0, math.cos(a) * ovalo) * q * sale[i] * 0.86)
        if tronco:
            for j in range(trenza):
                a = j / trenza * TAU + 0.4
                P = []
                for t in np.linspace(0, 1, pisos + 2):
                    i = t * pisos
                    c, q = en(i), r * merma**i
                    b = a + 0.9 * math.sin(t * 2.6 + j)
                    k = 1.5 - 0.5 * min(1, t * 6) if t < 0.17 else 1.0 + 0.14 * math.sin(t * 9 + j)
                    P.append(c + V(math.sin(b), 0, math.cos(b) * ovalo) * q * k)
                self.rama(P, [r * 0.17, r * 0.11, r * 0.09, r * 0.07], fin(pisos * 3 + 2, pisos * 6))
        t = en(pisos)
        return t[0], t[1], t[2], r * merma ** (pisos - 1) * vuela

    def corona(self, t, alto, ancho=1.15, flor=None, glicinas=4):
        """The crown over a tower's top terrace: one tree whose boughs rise from the braid."""
        x, y, z, r = t
        for i in range(6):
            a = i / 6 * TAU + 0.3
            d = V(math.sin(a), 0, math.cos(a))
            self.rama([V(x, y - 1, z) + d * r * 0.45, V(x, y + alto * 0.4, z) + d * r * 0.25, V(x, y + alto * 0.72, z) + d * r * 0.8], [r * 0.1, r * 0.07, r * 0.03], fin(4, 7), 5)
        self.arbol_vivo((x, y, z), alto, r * ancho, flor, glicinas)

    def puente_vivo(self, a, b, ancho=6.0, flecha=5.0, cae=9.0):
        """A bridge a bough grows under: its walk, its arch and its vines."""
        a, b = V(*a), V(*b)
        m = (a + b) / 2 + UP * flecha
        self.camino([a, (a + m) / 2 + UP * flecha * 0.25, m, (b + m) / 2 + UP * flecha * 0.25, b], ancho)
        for s in (-1, 1):
            l = uni(np.cross(b - a, UP)) * ancho * 0.36 * s
            self.rama([a - UP * cae + l, a * 0.75 + b * 0.25 + UP * (flecha * 0.35 - 2.4) + l, m - UP * 2.2 + l, a * 0.25 + b * 0.75 + UP * (flecha * 0.35 - 2.4) + l, b - UP * cae + l], [1.9, 1.3, 1.0, 1.3, 1.9], fin(8, 16), 5)
        for t in (0.2, 0.42, 0.63, 0.84):
            p = a * (1 - t) + b * t + UP * (flecha * 4 * t * (1 - t) - 1) + uni(np.cross(b - a, UP)) * ancho * 0.5 * (1 if t * 10 % 2 < 1 else -1)
            self.glicina(p, 7, 2) if t in (0.42,) else self.cuelga(p, 6, VERDES[0], 0x9CC43A, 1.6)

    def arcada_raiz(self, x, z, r, y, n=6, giro=0.0, pie=1.35, grosor=2.4, ovalo=1.0):
        """What the first terrace stands on: roots that open as arches, as the plates' foot."""
        for i in range(n):
            a = giro + i / n * TAU
            for s in (-1, 1):
                b = a + s * 0.5 * TAU / n
                d, e = V(math.sin(a), 0, math.cos(a) * ovalo), V(math.sin(b), 0, math.cos(b) * ovalo)
                o = V(x, 0, z)
                self.rama([o + d * r * pie - UP * 0.5, o + d * r * (pie * 0.85) + UP * y * 0.35, o + (d * 0.7 + e * 0.3) * r + UP * y * 0.75, o + e * r * 0.97 + UP * (y - 0.9)], [grosor, grosor * 0.7, grosor * 0.55, grosor * 0.4], fin(5, 9), 5)

    def vena(self, ps, r, c=0x4CE8EC, c2=0xC8FFFF):
        """Water one sees run: a lit core in a clear skin, with rings of wood."""
        self.tubo(ps, r * 0.78, c, 7, (len(ps) - 1) * fin(4, 8), 0.0, c2)
        self.vidrio.tubo([V(*p) for p in ps], r, 0xC8F8FF, 8, (len(ps) - 1) * fin(4, 8), 0.0, 0xFFFFFF)
        P = curva([V(*p) for p in ps], (len(ps) - 1) * 2)
        for i, p in enumerate(P[1:-1]):
            t = uni(P[i + 2] - P[i])
            self.tubo([p - t * 0.5, p + t * 0.5], r * 1.14, CLARA, 8, 1, 0.5)


def mini_tierra(M, x, z, y=0.3, k=1.0):
    """The small Commander of the Earth: a little being of root and rock, leaves on its head, gold in its veins (plate v02's elemental; the
    hero plate v03 draws it beside the colossal one)."""
    o = V(x, y, z)
    with M.adorno(o, 27 * k, 23 * k):
        _ser(M, o, k)


def _ser(M, o, k):
    P = lambda *p: o + V(*p) * k
    for i in range(8):  # its roots, in the ground
        a = i / 8 * TAU + 0.2
        d = V(math.sin(a), 0, math.cos(a))
        M.tubo([P(*(d * 2.2 + UP * 4.5)), P(*(d * 5 + UP * 1.8)), P(*(d * (8.5 + i % 3) + UP * 0.2))], [1.5 * k, 1.0 * k, 0.15 * k], MADERA, 5, 5, 0.5, CORTEZA, 0.15)
    # its body, twisted as it leans, of wood below and rock on its shoulders
    n, filas, col = 10, [], []
    for j, (h, r, dx, dz) in enumerate(((2, 3.6, 0, 0), (5, 3.3, 0.3, 0.2), (9, 2.7, 0.9, 0.5), (13, 3.4, 1.0, 0.9), (16, 3.7, 0.4, 1.0), (18, 2.0, -0.1, 1.2))):
        filas.append([P(dx + math.sin(i / n * TAU + j * 0.35) * r * (1.14 if i % 2 else 0.88), h, dz + math.cos(i / n * TAU + j * 0.35) * r * 0.85 * (1.14 if i % 2 else 0.88)) for i in range(n)])
        col.append([mezcla(CLARA if i % 2 else MADERA, CORTEZA, 0.15 + 0.3 * (i % 3 == 0)) for i in range(n)])
    M.malla(filas, np.array(col), 0.4)
    for s in (-1, 1):
        M.bola(P(0.5 + s * 3.5, 15.6, 0.8), (2.1 * k, 1.8 * k, 1.9 * k), PIEDRA, PIEDRA2, 6, 4, 0.5)
        M.tubo([P(0.5 + s * 3.6, 15, 0.9), P(0.5 + s * 6.2, 11.5, 2.2), P(0.5 + s * 7.2, 9.4 + (4 if s > 0 else 0), 5)], [1.1 * k, 0.85 * k, 0.6 * k], MADERA, 5, 5, 0.4, CLARA, 0.12)
        for i in range(3):
            M.tubo([P(0.5 + s * 7.2, 9.4 + (4 if s > 0 else 0), 5), P(0.5 + s * 7.2 + (i - 1) * 0.9, 9.2 + (4.8 if s > 0 else -0.6), 6.8)], [0.4 * k, 0.1 * k], CLARA, 4, 1, 0.3)
    c = P(-0.1, 20.6, 1.8)
    M.bola(c, (3.1 * k, 2.9 * k, 2.9 * k), MADERA, CLARA, 9, 6, 0.3)
    M.bola(c + V(0, -1.0, 2.0) * k, (1.5 * k, 1.1 * k, 1.1 * k), CLARA, None, 7, 4, 0.3)
    for s in (-1, 1):
        M.bola(c + V(s * 1.25, 0.35, 2.55) * k, 0.62 * k, 0xFFD24A, 0xFFF6C0, 7, 4, 0.0)
        M.tubo([c + V(s * 1.6, 1.8, 0.2) * k, c + V(s * 3.2, 4.2, -0.4) * k, c + V(s * 4.6, 6.4, 0.2) * k], [0.5 * k, 0.3 * k, 0.06 * k], MADERA, 5, 4, 0.3, CLARA)
        M.tubo([c + V(s * 2.9, 3.7, -0.3) * k, c + V(s * 2.4, 6.2, -0.8) * k], [0.28 * k, 0.05 * k], MADERA, 4, 2, 0.3, CLARA)
        M.hoja(c + V(s * 4.6, 6.2, 0.2) * k, V(s * 0.6, 0.6, 0.3), 2.6 * k, 1.5 * k, 0x4E9A24, 0xC4E45A, 0.3, sombra=0.1)
    for i in range(9):  # its hair of leaves, and a flower
        a = i * 2.39996
        M.hoja(c + V(math.sin(a) * 1.4, 2.3, math.cos(a) * 1.2) * k, V(math.sin(a) * 0.8, 1.0, math.cos(a) * 0.8), 4.0 * k, 1.9 * k, 0x3E8A1E, 0xB4DC4A, 0.35, sombra=0.2)
    for i in range(5):
        d, _ = dirs(i * 72)
        M.hoja(c + V(1.5, 2.9, 1.2) * k, d + UP * 0.6, 1.7 * k, 1.0 * k, LILA, 0xFFE0FF, 0.0, sombra=0.0)
    # the gold that runs in it
    for g, (r, sube) in enumerate(((3.5, 14), (3.4, 13))):
        M.tubo([P(0.6 + math.sin(t * 6 + g * 3.1) * (r + 0.5 * (1 - t)), 2.2 + sube * t, 0.5 + math.cos(t * 6 + g * 3.1) * r * 0.9) for t in np.linspace(0, 1, 9)], 0.42 * k, 0xFFC83A, 4, 18, 0.0, 0xFFF0A0)
    for i in range(7):
        a = i * 2.1
        M.bola(P(math.sin(a) * 7, 5 + i * 2.6, math.cos(a) * 6), 0.42 * k, 0xFFE27A, 0xFFFFFF, 5, 3, 0.0)


# ── THE BUILDINGS ─────────────────────────────────────────────────────────────────────────────────────────────────
#: The trees under them: a few very wide (the plates of the training and the gathering centres), or many straight columns (science, hospital).
ANCHOS = [(-52, 8, 8.5), (-16, 32, 8.0), (26, 28, 8.5), (56, -6, 8.0), (-32, -30, 7.5), (16, -30, 8.0)]
RECTOS = [(-59, 9, 4.6), (-38, 33, 4.8), (-7, 43, 5.0), (26, 40, 4.8), (51, 19, 4.6), (60, -12, 4.4), (-54, -22, 4.4), (-24, -38, 4.6), (8, -44, 4.6), (39, -37, 4.4), (-16, 2, 5.0), (20, 2, 5.0)]


def maestro():
    """Vistas-Edificio-Maestro-Earth_v01: five braided towers of round terraces, the middle one the tallest with its trunk of light in front,
    joined by arched boughs; roots that open in arches at its foot, orange mushrooms, wisteria and its waterfall."""
    M = Tierra(201)
    M.tierra(ANCHOS, arboles=[(-70, 18, 22, None), (70, 20, 24, None), (66, -22, 26, None), (-64, -26, 26, None), (-30, 50, 9, 6, MAGNOLIA), (60, 36, 9, 6, ROSA)], flores=8, sendas=[[(6, 60), (4, 48), (0, 34)]], claro=[(0, 0, 32), (-50, -4, 20), (46, -6, 20), (-22, -36, 16), (24, -36, 16)], estanque=(-22, 42, 17, 9))
    # the middle tower, over the arches of its roots
    M.arcada_raiz(0, 2, 21, 15, 7, 0.45, 1.45, 3.4)
    M.sala(0, 0, 2, 14, 14, 13, "luz")
    M.piso_(0, 15, 2, 27, 25, verde=12, grueso=2)
    t = M.torre(0, 2, 6, 18.5, 11.2, 15, 0.93, 1.4, 6, 9)
    for s in (-1, 1):  # the trunk that climbs its front, split in two and joined again
        M.rama([(s * 17, 0, 24), (s * 9, 12, 23.5), (s * 2.5, 26, 24), (s * 5, 42, 23), (s * 0.8, 58, 20.5), (s * 4, 72, 18), (s * 5, 84, 12)], [4.2, 3.2, 2.8, 2.4, 2.2, 1.8, 1.2], fin(18, 34), 7, CLARA, 0xFFE8B4)
    M.tubo([(0, 14, 21.5), (0, 40, 21), (0, 70, 16)], [2.4, 2.0, 1.2], 0xFFC45A, 7, 8, 0.0, 0xFFF0B8)
    M.corona(t, 20, 1.3, None, 6)
    # the other four, lower, each with its crown of its own
    for x, z, p, r, h, f, y in ((-52, 2, 4, 10.5, 9.4, None, 10), (47, 0, 5, 11, 9.8, None, 10), (-25, -37, 4, 9.5, 9.0, LILA, 10), (26, -37, 4, 9.5, 10.5, ROSA, 10)):
        M.arcada_raiz(x, z, r * 1.25, y, 6, 0.3, 1.35, 2.0)
        M.piso_(x, y, z, r * 1.5, verde=7)
        q = M.torre(x, z, p, r, h, y, 0.95, 1.42, 4, 6)
        M.corona(q, 13, 1.25, f, 3)
    for a, b, f in (((-42, 30, 6), (-22, 38, 8), 4), ((-41, 20, 8), (-24, 16, 10), 4), ((21, 38, 9), (37, 30, 5), 4), ((23, 16, 11), (36, 20, 7), 4), ((-30, 29, -25), (-15, 38, -12), 3), ((18, 38, -12), (30, 31, -25), 3), ((-14, 29, -41), (15, 31, -41), 6), ((-47, 29, -9), (-34, 29, -27), 3), ((36, 31, -27), (42, 30, -12), 3)):
        M.puente_vivo(a, b, 5.5, f)
    # its waterfall, down to the pond
    M.cinta([(12, 37, 26.5), (12, 33, 28.5), (12.4, 15.5, 29)], 5, 0x8CECFA, V(0, 0, 1), 6, 0.0)
    M.cinta([(12, 37, 26.9), (12, 33, 28.9), (12.4, 15.5, 29.4)], 1.6, 0xFFFFFF, V(0, 0, 1), 6, 0.0)
    for p, r in (((-15, 15, 24), 4.6), ((-30, 0, 16), 5), ((30, 0, 20), 5.4), ((34, 0, 12), 3.6), ((18, 15, 23), 3.6), ((-36, 0, 22), 3.4)):
        M.hongo(p, r, r * 1.5)
    M.estandarte((-9, 14, 27.8), -8, 7, 11, s_loto)
    M.estandarte((9, 14, 27.8), 8, 7, 11, s_loto)
    M.grupo([(0, 40), (5, 44), (-4, 36), (20, 38), (26, 30)])
    mini_tierra(M, 42, 36)
    return M


def residencias():
    """Vistas-Residencias-Earth_v01: three towers round a plaza with its fair, galleries between them, the park and the pool."""
    M = Tierra(202)
    M.tierra(ANCHOS, arboles=[(-70, -18, 24, None), (70, -14, 24, None), (-30, -46, 15, 10, LILA, 2), (34, -46, 15, 10, None, 2), (0, -54, 12, 8)], flores=8, sendas=[[(0, 61), (0, 50), (0, 36)]], claro=[(0, 14, 32), (-48, -6, 19), (48, -6, 19), (0, -28, 24), (-46, 34, 15), (46, 34, 17)])
    M.torno(0, 14, [(0.01, 0.3, 0xD8BCF0), (9, 0.3, 0xC8A8E8), (9.4, 0.32, ORO2), (18, 0.3, SUELO), (18.4, 0.32, ORO), (30, 0.3, 0xF2E2C4), (31, 0.15, CANTO)], SUELO, fin(28, 48), 0.6)
    for i in range(8):
        d, l = dirs(i * 45)
        c = V(0, 0.45, 14)
        M.cara([c + d * 1.5, c + d * 7 + l * 2.2, c + d * 15, c + d * 7 - l * 2.2], ORO2 if i % 2 else 0xF6E8FF, 0.1)
    # the towers: the middle one behind, the tallest
    for x, z, p, r, h, y, f, gl in ((0, -28, 6, 13.5, 11.5, 13, None, 6), (-48, -6, 4, 12, 10.6, 11, LILA, 4), (48, -6, 5, 12, 10.6, 11, None, 4)):
        M.arcada_raiz(x, z, r * 1.25, y, 6, 0.5, 1.4, 2.7)
        M.sala(x, 0, z, r * 0.85, r * 0.85, y - 2)
        M.piso_(x, y, z, r * 1.5, verde=8)
        t = M.torre(x, z, p, r, h, y, 0.95, 1.45, 6, 7, gente=2)
        M.corona(t, 16, 1.25, f, gl)
        M.arbol_vivo((x + (14 if x <= 0 else -14), y + h * 2, z - 6), 15, 10, None, 3)
    for a, b, f in (((-32, 32, -12), (-17, 36, -24), 3), ((17, 36, -24), (32, 32, -12), 3), ((-31, 13, -4), (-17, 14, -20), 2), ((17, 14, -20), (31, 13, -4), 2)):
        M.puente_vivo(a, b, 6.5, f)
    # the fair: a carousel and its stalls, striped lilac
    for x, z, r, alto in ((15, 20, 7.5, 9), (-17, 22, 6, 7), (-22, 8, 5, 6.5), (23, 4, 5, 6.5)):
        rn.carpa(M, x, 0.3, z, r, alto)
    # the park with its wooden games
    for i in range(4):
        M.rama([(-54 + i * 3.4, 0, 30), (-54 + i * 3.4, 6.5, 34), (-54 + i * 3.4, 0, 38)], 0.5, 8, 5)
    M.pala([(-41, 6, 33), (-38, 4, 36), (-36, 0.6, 41)], 3, 0.5, UP, LILA)
    M.caja((-42, 0, 32), (3, 6, 3), MADERA)
    # the pool and its sunshades
    M.torno(46, 34, [(0.01, 0.9, 0x6AE8F4), (8, 0.85, 0x2CC0E4), (11, 0.8, 0x1C9CCC), (11.2, 1.3, 0xFFFFFF), (13.2, 1.3, CANTO), (13.6, 0, SUELO)], AGUA, fin(20, 36), 0.1, ovalo=0.78)
    for a in (60, 95, 130, 165):
        d, _ = dirs(a)
        p = V(46, 0, 34) + d * V(16, 0, 13)
        M.tubo([p, p + UP * 6], 0.35, CLARA, 5, 1)
        M.torno(p[0], p[2], [(4.4, 5.6, 0xF6F0FF), (3.2, 6.9, 0xFFFFFF), (0.05, 7.6, 0xE4D0FA)], 0xFFFFFF, 8, 0.3)
    M.estandarte((-9, 12.5, -8.2), -6, 6, 11, s_loto)
    M.estandarte((9, 12.5, -8.2), 6, 6, 11, s_loto)
    M.grupo([(-4, 20), (3, 26), (8, 10), (-10, 14), (2, 40), (-2, 48), (-44, 42), (10, 30), (-14, 30)])
    mini_tierra(M, 0, 8, 0.5)
    return M


def energia():
    """Propuesta-Centro-Energetico-Earth_v01: a tower of living trunks that turn about a glowing heart, under four huge leaves that take the
    sun; its foot, a mineral mound with a lit mouth, and the glass dome of the tests."""
    M = Tierra(204)
    M.tierra(ANCHOS, arboles=[(-66, -14, 20, 11), (-60, 14, 15, 9), (-40, -44, 22, 12), (30, -46, 20, 11), (66, -16, 18, 10), (18, 46, 10, 7), (-34, 42, 11, 7), (70, 10, 24, None), (-12, -54, 26, None)], flores=7, sendas=[[(-2, 61), (-4, 50), (-10, 38)]], claro=[(-8, 0, 40), (48, 18, 20)])
    # the mound
    n = fin(26, 44)
    f = lambda a, k: 1 + 0.07 * math.sin(3 * a + k) + 0.05 * math.sin(7 * a + 2 * k)
    M.malla([[(-8 + math.sin(i / n * TAU) * 41 * k * f(i / n * TAU, j), y * (1 + 0.12 * math.sin(i * 1.7 + j)), -2 + math.cos(i / n * TAU) * 34 * k * f(i / n * TAU, j)) for i in range(n)] for j, (k, y) in enumerate(((1.0, 0), (0.93, 7), (0.8, 13), (0.58, 18), (0.3, 20.5), (0, 21)))], np.array([[mezcla(t, 0xE4DCC8 if i % 3 else 0x5E564C, 0.28) for i in range(n)] for t in (PIEDRA, PIEDRA, PIEDRA2, PIEDRA2, 0x9CB058, 0x86A83A)]), 0.5)
    M.arcos([(-34 + i * 6.4, 0, 27 + 7.4 * math.sin((i + 0.3) / 7.6 * math.pi)) for i in range(9)], [6, 8.5, 10, 11, 11.5, 11, 10, 8.5, 6], 3, (0xE88A1E, 0xFFE28A))
    M.pala([(-37, 7, 26), (-22, 12, 33), (-8, 14, 35.5), (6, 12, 33), (20, 7, 26)], [2, 5, 6, 5, 2], 1.4, UP)
    for i in range(16):
        a = M.az.uniform(0, TAU)
        k = M.az.uniform(0.55, 0.9)
        M.mata((-8 + math.sin(a) * 41 * k, 17.5 - 11 * k * k, -2 + math.cos(a) * 34 * k), 4, VERDES, 3)
    # the heart: tall panes of amber, floor over floor
    for y, r, h in ((19, 15, 17), (37, 13.5, 16), (54, 12.5, 15), (70, 11, 14)):
        M.torno(-8, -2, [(r * 0.8, y, 0xE07810), (r * 0.82, y + h * 0.5, 0xFFB43A), (r * 0.8, y + h, 0xFFE694)], LUZ, fin(14, 24), 0.0)
        for i in range(12):
            d, _ = dirs(i * 30)
            p = V(-8, 0, -2) + d * r * 0.86
            M.tubo([p + UP * y, p + UP * (y + h)], 0.5, 0x5A3A1C, 4, 1, 0.3)
        M.piso_(-8, y + h + 0.8, -2, r * 1.16, verde=5, grueso=1.2)
    # the trunks that turn round it
    for j, (a0, g, R) in enumerate(((0.3, 2.3, 4.8), (1.7, -1.9, 4.2), (2.9, 2.1, 5.2), (4.0, -2.2, 4.6), (5.2, 1.9, 4.4), (5.9, -1.5, 3.4))):
        P = []
        for t in np.linspace(0, 1, 9):
            a = a0 + g * t
            k = 15.5 + 19 * (1 - t) ** 4 + 9 * max(0, t - 0.75) * 3
            P.append((-8 + math.sin(a) * k, 1 + 86 * t, -2 + math.cos(a) * k * 0.9))
        M.rama(P, [R, R * 0.8, R * 0.68, R * 0.6, R * 0.45], fin(20, 38), 7, CORTEZA, CLARA, 0.2)
        M.cuelga(P[6], 12, VERDES[1], 0x9CC43A, 2)
        M.mata(P[4], 3.6, VERDES, 3)
    # the four leaves, and a small one
    for p, q, w, comba in (((-14, 80, 2), (-76, 66, 14), 34, 0.2), ((-10, 84, -8), (-58, 92, -34), 32, 0.18), ((-6, 86, -2), (34, 128, 6), 40, 0.16), ((0, 80, -6), (62, 74, -18), 33, 0.22), ((-4, 78, 4), (38, 62, 34), 24, 0.24)):
        M.vela(p, q, w, "esmeralda", "hoja", comba, 0.14, nu=fin(8, 12), canto=ORO)
        d = V(*q) - V(*p)
        M.rama([V(*p) - UP * 12, V(*p) - UP * 2, V(*p) + d * 0.3 + UP * comba * 20], [2.8, 2.2, 0.8], 6, 5)
    # the dome of the tests, its rails, and the bough that reaches it
    M.torno(48, 18, [(15, 0.2, PIEDRA2), (15, 2, CANTO), (13.4, 2.2, SUELO), (0.01, 2.2, SUELO)], CANTO, 24, 0.6)
    M.domo(48, 2.2, 18, 13, 13, 12, marco=0.04, junta=MADERA)
    M.torno(48, 18, [(3.4, 2.2, 0x6A4A2A), (2.0, 4, 0xC86A28), (2.0, 8, 0xE88A34), (3.0, 8.6, ORO2)], ORO, 10, 0.2)
    for r in (5, 6.6):
        M.torno(48, 18, [(r, 10.2, 0x7CF0FF), (r + 0.5, 10.4, 0xE0FFFF)], 0x7CF0FF, 20, 0.0)
    M.pala([(18, 22, 4), (30, 20, 10), (40, 15, 16), (46, 14.5, 18)], [8, 7, 5, 2], 1.3, UP)
    M.piso_(28, 12, 2, 11, 9, verde=6)
    M.sala(28, 12, 1, 8, 6, 7)
    M.vela((20, 21, 0), (42, 19, 4), 17, "esmeralda", "techo", 0.14)
    M.patas(28, 1, 2, 9, 7, 10, 4)
    M.estandarte((-8, 52, 14.6), 0, 9, 19, s_sol)
    M.grupo([(-6, 44), (-14, 40), (2, 40), (36, 32), (-24, 38)])
    mini_tierra(M, 20, 32)
    return M


def alimentacion():
    """Propuesta-Centro-de-Alimentacion-Earth_v01: curved terraces of crops with solar roofs to the left, the golden lift against the living
    trunk, and the glass capsule of the green bioreactors to the right."""
    M = Tierra(203)
    M.tierra(ANCHOS, arboles=[(-68, -20, 26, None), (-60, 26, 9, 6, MAGNOLIA), (70, -8, 24, None), (60, -30, 18, 10), (28, -50, 20, 11), (-20, -54, 22, None), (66, 24, 12, 8, LILA)], flores=7, sendas=[[(-14, 61), (-12, 48), (-16, 30)]], claro=[(-26, -2, 40), (30, 0, 26), (4, -6, 22)])
    # the hall on its arches, and its long terrace of crops
    M.arcos([(-66 + i * 7.6, 0, 17 + 9 * math.sin((i + 0.5) / 9 * math.pi)) for i in range(10)], [9, 12, 14, 15, 15, 15, 15, 14, 12], 4, gente=5)
    def terraza(x, y, z, rx, rz, filas, sala=True):
        """A terrace of crops: its rows, and the glass house under it."""
        M.piso_(x, y, z, rx, rz, 0x9A7848, verde=9, grueso=2)
        for j in range(filas):
            k = 0.86 - j * 0.2
            for i in range(fin(15, 30)):
                a = -1.9 + 3.8 * i / fin(14, 29)
                M.mata((x + math.sin(a) * rx * k, y + 0.4, z + math.cos(a) * rz * k), 2.5, [0x7CC42A, 0x4E9A1E] if j % 2 == 0 else [0xB03A6A, 0x8A2A5A], 2)
    M.sala(-32, 15, -2, 25, 17, 11, "verde")
    terraza(-32, 15, -2, 37, 26, 1)
    M.patas(-50, 1, -6, 20, 14, 13, 6, w=2.4)
    terraza(-26, 28, -5, 29, 21, 3)
    M.sala(-22, 29, -8, 17, 12, 10, "luz")
    M.patas(-28, 16, -5, 24, 17, 12, 7)
    terraza(-22, 41, -8, 24, 17, 2)
    M.sala(-19, 42, -10, 13, 9, 9, "luz")
    M.patas(-22, 29, -8, 20, 14, 12, 6)
    M.piso_(-18, 52, -10, 21, 15, verde=12)
    M.vela((-26, 29, 20), (-76, 33, 14), 25, "solar", "ala", 0.14, 0.14, nu=7, nw=4, canto=CLARA)
    M.rama([(-70, 0, 20), (-66, 16, 16), (-60, 31, 14), (-44, 35, 15)], [3, 2, 1.6, 1], 12, 6)
    M.vela((-14, 57, -2), (-58, 64, 2), 24, "solar", "ala", 0.12, 0.14, nu=7, nw=4, canto=CLARA)
    M.rama([(-34, 41, -12), (-44, 54, -6), (-50, 62, -2)], [2.4, 1.8, 1], 8, 5)
    # the trunk and its lift
    for j, (a, g, R) in enumerate(((0.0, 1.6, 5.0), (1.5, -1.3, 4.4), (3.0, 1.5, 5.0), (4.4, -1.5, 4.4))):
        M.rama([(4 + math.sin(a + g * t) * (9.5 + 18 * (1 - t) ** 4), 98 * t, -8 + math.cos(a + g * t) * (8.5 + 16 * (1 - t) ** 4)) for t in np.linspace(0, 1, 9)], [R, R * 0.8, R * 0.7, R * 0.6, R * 0.5], fin(18, 36), 7, MADERA, CLARA, 0.18)
    M.torno(13, 5, [(2.6, 0, 0xE8A83C), (2.6, 45, 0xFFE08C), (2.6, 90, 0xFFF2C0)], LUZ, 8, 0.1)
    M.vidrio.torno(13, 5, [(3.6, 0), (3.6, 90)], 0xFFF4D8, 10, 0.0)
    for i in range(4):
        M.tubo([(13 + 3.7 * math.sin(i * TAU / 4 + 0.8), 0, 5 + 3.7 * math.cos(i * TAU / 4 + 0.8)), (13 + 3.7 * math.sin(i * TAU / 4 + 0.8), 90, 5 + 3.7 * math.cos(i * TAU / 4 + 0.8))], 0.5, ORO, 4, 1, 0.3)
    for y in range(6, 90, 12):
        M.torno(13, 5, [(3.9, y, ORO), (4.5, y + 1, ORO2), (3.9, y + 2, ORO)], ORO, 10, 0.3)
    # its top: small rooms, a ring of garden, the crown
    for i, (x, y, z, r) in enumerate(((10, 58, -10, 12), (9, 69, -11, 11), (7, 80, -10, 13))):
        M.sala(x, y, z, r * 0.8, r * 0.7, 9)
        M.piso_(x, y, z, r * 1.25, r * 1.05, verde=9)
    M.piso_(5, 91, -8, 22, 18, verde=14, grueso=2)
    M.corona((5, 91, -8, 20), 15, 1.25, None, 7)
    # the capsule of the tanks
    M.rama([(8, 20, -4), (22, 26, -2), (36, 27, 2)], [5, 4.4, 6], 8, 7)
    for a in (0.3, 1.5, 2.8, 4.2, 5.4):
        M.rama([(40 + math.sin(a) * 15, 0, 2 + math.cos(a) * 13), (40 + math.sin(a) * 7, 14, 2 + math.cos(a) * 6), (40 + math.sin(a) * 15, 27, 2 + math.cos(a) * 11)], [3, 2, 1.5], 8, 6)
    M.piso_(40, 28, 2, 27, 18, verde=5, grueso=2.4)
    for i in range(6):
        x, z = 25 + i * 6, 11 - abs(i - 2.5) * 1.9
        M.torno(x, z, [(2.5, 28.5, 0x3E9A12), (2.5, 38, 0x9CEC2A), (2.6, 38.2, 0xE8ECE8), (2.2, 40, 0xC8D0D0), (0.8, 41, 0xA8B0B0), (0.6, 43, 0xC8D0D0)], 0x7CC81E, 9, 0.0)
    M.sala(40, 28.4, -3, 19, 9, 15, "verde", postes=False)
    M.domo(40, 28.5, 2, 24, 16, 17, marco=0.03, nu=fin(14, 22), nv=4, junta=PIEDRA2)
    for s in (-1, 1):
        M.tubo([(40 + s * 8, 42, 6), (40 + s * 8, 48.5, 4), (40 + s * 14, 50, 0), (40 + s * 15, 44, -6)], 0.9, 0xC8CCCC, 6, 10, 0.4)
    M.piso_(36, 53, -6, 27, 17, verde=14, grueso=2)
    M.patas(36, 44, -6, 20, 12, 9, 4)
    M.jardin(36, 53, -6, 26, 16, 22)
    M.jardin(-18, 52, -10, 20, 14, 12)
    M.rama([(8, 38, -8), (20, 46, -8), (34, 51, -7)], [4, 3, 2], 8, 6)
    for i in range(3):  # what leaves the hall
        M.caja((-30 + i * 6, 0, 36), (4.4, 2, 3), 0xA8743C)
        for j in range(4):
            M.bola((-31.4 + i * 6 + j * 0.95, 2.3, 36 + (j % 2) * 0.8), 0.8, (0xD83A24, 0xF29A24, 0x7CB82A)[i], None, 5, 3, 0.2)
    M.estandarte((-20, 14.5, 25.5), -3, 7.5, 13, s_planta)
    M.grupo([(-12, 42), (-18, 46), (-36, 40), (12, 24), (20, 30)])
    mini_tierra(M, 38, 34)
    return M


def taller():
    """Propuesta-Taller-Earth_v01: a workshop of root buttresses that climb to a tall chimney of trunk, its halls lit by the forge, and at its
    side the glass house of the building cane."""
    M = Tierra(205)
    M.tierra(ANCHOS, arboles=[(-70, 6, 20, 11), (-62, -28, 24, 12), (-36, -50, 28, None), (8, -54, 30, None), (40, -44, 20, 11), (68, -20, 26, None), (-58, 34, 12, 8)], flores=7, sendas=[[(4, 61), (6, 48), (4, 32)]], claro=[(-10, -6, 42), (48, 14, 28)])
    PISOS = ((-10, 0, -4, 33, 25, 15), (-10, 16.5, -6, 29, 21, 14), (-9, 32, -8, 23, 17, 13), (-8, 46.5, -9, 18, 14, 12), (-7, 60, -9, 13, 11, 11))
    for i, (x, y, z, rx, rz, h) in enumerate(PISOS):
        M.sala(x, y, z, rx, rz, h, None, n=fin(20, 36))
        M.torno(x, z, [(rx * 0.93, y, 0xC8641A), (rx * 0.94, y + h * 0.6, 0xFFB24A), (rx * 0.93, y + h, 0x8A4A1E)], LUZ, fin(18, 30), 0.1, ovalo=rz / rx)
        M.piso_(x, y + h + 1.2, z, rx * 1.16, rz * 1.16, verde=13, grueso=2.2)
    # the buttresses: each a root that is born far out and climbs to the chimney
    for j, (a, k, y1, R) in enumerate(((-0.35, 1.32, 62, 5.4), (0.45, 1.24, 50, 5), (-1.15, 1.35, 58, 5.2), (1.25, 1.2, 38, 4.6), (-2.0, 1.3, 60, 5), (2.1, 1.25, 52, 5), (3.1, 1.3, 64, 5.4))):
        d = V(math.sin(a), 0, math.cos(a))
        q = lambda t, r: V(-10, 0, -5) + d * V(33, 0, 26) * r + UP * y1 * t
        M.rama([q(-0.02, k * 1.2), q(0.1, k), q(0.35, 1.06), q(0.65, 0.84), q(0.9, 0.55), q(1, 0.4)], [R * 1.25, R, R * 0.8, R * 0.66, R * 0.5, R * 0.3], fin(14, 26), 7, MADERA, CLARA, 0.2)
        for s in (-1, 1):
            l = V(d[2], 0, -d[0]) * s
            M.rama([q(0.14, k * 0.97), q(0.05, k * 1.2) + l * 7, q(-0.02, k * 1.32) + l * 11], [R * 0.62, R * 0.45, R * 0.12], 6, 5)
        if j % 2 == 0:
            M.cuelga(q(0.64, 0.9), 14, VERDES[1], 0x9CC43A, 2.6)
    # the chimney: a trunk that ends in a cut, and three small ones
    n = fin(12, 20)
    F = [(-2, 30, -14, 9), (0, 52, -14, 8), (2, 74, -14, 7), (3, 90, -14, 6.4), (4, 99, -14, 6.8)]
    M.malla([[(x + math.sin(i / n * TAU) * r * (1.1 if i % 2 else 0.9), y + (7 * math.sin(i / n * TAU) if y > 95 else 0), z + math.cos(i / n * TAU) * r * (1.1 if i % 2 else 0.9)) for i in range(n)] for x, y, z, r in [*F, (4, 95, -14, 5.2), (4, 91, -14, 4.6)]], np.array([lin(MADERA), lin(MADERA), lin(CLARA), lin(CLARA), lin(0xF2DCAE), lin(CORTEZA2), lin(0x3A2414)]), 0.5)
    M.torno(4, -14, [(4.6, 93, 0x4A3220), (3.6, 91, 0xC85A1A), (0.01, 91, 0xFF9A3A)], 0x3A2414, 12, 0.2)
    for x, z, y0, y1 in ((-38, -10, 20, 50), (-33, -14, 20, 57), (-28, -18, 20, 46)):
        M.tubo([(x, y0, z), (x, y1, z)], [1.8, 1.4], CORTEZA, 7, 3, 0.6, 0x4A3A30)
        M.torno(x, z, [(1.9, y1 - 1, 0x6A5A50), (1.9, y1 + 1, 0x8A7A70)], 0x6A5A50, 8, 0.4)
    M.jardin(-7, 72.4, -5, 12, 9, 9)
    M.jardin(-38, 30, -14, 12, 12, 9)
    M.jardin(24, 30, 2, 15, 10, 7)
    # the round house of the left
    M.arcada_raiz(-38, -14, 12, 18, 5, 0.2, 1.3, 2.6)
    M.sala(-38, 19, -14, 11, 11, 10)
    M.piso_(-38, 18.5, -14, 14, verde=7)
    M.piso_(-38, 30, -14, 13.5, verde=9)
    # roofs that fly to the right, held by bows
    for p, q, w, y in (((6, 50, 0), (52, 47, 10), 25, 0), ((8, 33, 6), (60, 28, 14), 26, 0)):
        M.vela(p, q, w, "solar", "ala", 0.16, 0.14, nu=7, nw=4, canto=CLARA)
        M.rama([(18, p[1] - 30 if p[1] > 40 else 0, 10), (28, p[1] - 12, 11), (40, p[1] - 1, 11)], [3.4, 2.4, 1.4], 8, 6)
    M.piso_(24, 30, 2, 17, 12, verde=8)
    M.sala(22, 17, 2, 13, 10, 12, "luz")
    M.piso_(24, 16, 3, 20, 14, verde=9)
    M.patas(24, 1, 3, 16, 11, 14, 5, w=2.4)
    # the glass house of the cane
    L, R = 42, 15
    S = lambda u, v: (30 + u * L + (1 - math.sin(v * math.pi)) * 0, math.sin(v * math.pi) * 13 * (1 - 0.35 * abs(2 * u - 1) ** 3), 26 - math.cos(v * math.pi) * R * (1 - 0.25 * abs(2 * u - 1) ** 3))
    M.piel(S, fin(9, 14), fin(7, 10), 0xBFE8E4, CLARA, 0.04, True)
    M.caja((51, 0, 26), (40, 0.7, 26), SOIL2)
    for i in range(fin(44, 90)):
        x, z = 32 + M.az.random() * 38, 26 + M.az.uniform(-11, 11)
        h = M.az.uniform(6, 9.5) * (1 - abs(z - 26) / 26)
        M.tubo([(x, 0.6, z), (x, h, z)], 0.35, 0x7CB43A, 4, 1, 0.1, 0xB8DC5A)
        M.roseta((x, h, z), UP, 1.7, [0x6EB02E, 0x9CD04A], 4)
    M.estandarte((-9, 45, 17.5), 0, 9, 17, s_engrane)
    M.grupo([(4, 40), (10, 46), (-6, 42), (20, 46), (-30, 38)])
    mini_tierra(M, -38, 32)
    return M


def hidrica():
    """Propuesta-Gestion-Hidrica-Earth_v01: a rooted tower with its vein of turquoise water winding down its front to the round pond, mushroom
    domes of pottery and leaves that gather the rain."""
    M = Tierra(206)
    M.tierra(ANCHOS, arboles=[(-68, -14, 26, None), (-56, -36, 22, 12), (-20, -54, 30, None), (26, -52, 22, 12), (66, -22, 26, None), (70, 8, 16, 9), (-62, 26, 11, 7, LILA)], flores=7, sendas=[[(0, 61), (14, 50), (24, 42)]], claro=[(-6, -8, 40), (26, 32, 24)])
    # the tower: a heart of wood with lit mouths, wider below
    n = fin(16, 30)
    F = [(0, 31), (6, 27), (14, 22.5), (28, 18.5), (46, 16), (64, 14), (80, 12), (92, 10)]
    M.malla([[(-8 + math.sin(i / n * TAU) * r * (1.09 if i % 2 else 0.92) * (1.12 if j < 3 and i % 4 < 2 else 1), y, -10 + math.cos(i / n * TAU) * r * 0.9 * (1.09 if i % 2 else 0.92)) for i in range(n)] for j, (y, r) in enumerate(F)], np.array([[mezcla(MADERA if i % 2 else CORTEZA, CLARA, 0.1 + 0.08 * j) for i in range(n)] for j in range(len(F))]), 0.6)
    M.raices(-8, -10, 9, 25, 20, fin(11, 16), MADERA, 4.6, 0.2, 6, suelo=0, c2=CORTEZA)
    for x, y, z, w, h in ((-22, 9, 13, 8, 10), (6, 20, 10, 8, 10), (-18, 38, 5.5, 6.5, 9), (4, 44, 5, 6, 9), (-16, 60, 3, 6, 8), (0, 70, 2.5, 6, 8), (10, 9, 14, 7, 9), (-3, 86, 0, 6, 7)):
        rn.ojiva(M, (x, y, z + 1.4), w, h, math.degrees(math.atan2(x + 8, 24)), CLARA, 1.0)
    for x, y, z, rx, rz in ((8, 30, -4, 17, 13), (-26, 46, -8, 13, 11), (8, 57, -6, 15, 12), (-22, 74, -10, 13, 11), (4, 83, -8, 14, 12), (16, 18, 0, 18, 14)):
        M.piso_(x, y, z, rx, rz, verde=8)
        M.patas(x, y - 11, z, rx, rz, 10, 4)
        M.jardin(x, y, z + 2, rx * 0.9, rz * 0.9, 6)
    # the vein
    M.vena([(-4, 97, 4), (-2, 88, 9), (-9, 78, 10), (-16, 68, 11), (-12, 58, 13), (-2, 50, 13), (-5, 41, 14.5), (-17, 33, 16), (-16, 20, 20), (-15, 8, 25), (-8, 3.5, 32), (6, 2.6, 34), (14, 2, 34)], 3.0)
    # the pond, where the small one lives
    M.torno(28, 34, [(0.01, 1.7, 0x9CF8F8), (6, 1.65, 0x3CD0E0), (14, 1.6, 0x1C98B8), (14.2, 2.6, PIEDRA2), (16.4, 2.6, CANTO), (17, 0, PIEDRA)], AGUA, fin(24, 40), 0.1)
    for r in (5, 9):
        M.torno(28, 34, [(r, 1.85, BRILLO), (r + 0.5, 1.85, BRILLO)], BRILLO, 28, 0.0)
    M.torno(28, 34, [(17, 0.25, SUELO), (23, 0.2, SUELO), (23.3, 0, PIEDRA)], SUELO, 32, 0.6)
    # the domes: chambers of pottery on their stems
    def camara(x, y, z, r, base):
        M.rama([(x * 0.5 - 4, base, z * 0.5 - 4), (x, y - r * 0.9, z), (x, y, z)], [3.6, 2.6, r * 0.5], 8, 7)
        M.torno(x, z, [(r * 0.3, y - r * 0.5, CLARA), (r * 0.86, y + r * 0.06, VIENTRE), (r, y + r * 0.2, CANTO)], CLARA, 18, 0.5)
        M.torno(x, z, [(r * 0.84, y + r * 0.1, 0xE8902A), (r * 0.84, y + r * 0.42, 0xFFDC8A)], LUZ, 16, 0.0)
        for i in range(8):
            d, _ = dirs(i * 45)
            M.tubo([V(x, y + r * 0.15, z) + d * r * 0.9, V(x, y + r * 0.45, z) + d * r * 0.9], 0.5, CLARA, 4, 1)
        M.domo(x, y + r * 0.42, z, r * 1.12, r * 1.12, r * 0.62, lambda i, j: mezcla(0xF0E0C8, 0xD8BC98, ((i * 2 + j) % 3) / 2), nv=4, vidrio=False, junta=MADERA, marco=0.03)
    camara(-38, 46, 12, 15, 30)
    camara(26, 40, 6, 11, 26)
    camara(-34, 20, 22, 10, 8)
    camara(22, 66, 0, 8, 56)
    camara(-30, 82, -2, 7, 70)
    # the leaves that gather the rain
    for p, q, w, c in (((2, 96, -4), (-50, 92, 8), 30, 0.2), ((-4, 97, -8), (34, 108, -4), 28, 0.18), ((-8, 95, -10), (-14, 108, -50), 26, 0.16), ((10, 84, -2), (48, 74, 8), 22, 0.22), ((-20, 66, -12), (-58, 68, -24), 22, 0.2)):
        M.vela(p, q, w, "esmeralda", "hoja", c, 0.16, nu=fin(7, 11), canto=CLARA)
    for x, z, r in ((46, 14, 13), (58, 24, 10)):  # the shades by the pond
        M.tubo([(x, 0, z), (x + 1, 10, z), (x, 20, z)], [2, 1.2, 1.6], MADERA, 6, 5, 0.5, CLARA)
        for i in range(6):
            d, _ = dirs(i * 60 + 12)
            M.vela(V(x, 20, z), V(x, 17, z) + d * r, r * 0.95, "esmeralda", "hoja", 0.16, 0.1, nu=4, nw=2, canto=CLARA)
    M.estandarte((6, 40, 11.5), 12, 8, 15, s_gota)
    M.grupo([(10, 50), (20, 54), (46, 40), (4, 44), (36, 54)])
    mini_tierra(M, 28, 34, 1.8)
    return M


def entrenamiento():
    """Propuesta-Centro-de-Entrenamiento-Earth_v01: a long house under roofs that roll as waves and rise to a tower, its halls open behind big
    bows, the red banner, and the glass pool that hangs at its side."""
    M = Tierra(207)
    M.tierra(ANCHOS, hondo=15, arboles=[(-72, -4, 16, 10), (-50, -40, 26, None), (-20, -50, 20, 12), (22, -50, 28, None), (56, -34, 20, 11), (72, 4, 14, 8), (-64, 24, 9, 6, ROSA), (60, 32, 9, 6, LILA)], flores=7, sendas=[[(-4, 61), (-4, 48), (-4, 34)]], claro=[(-40, 2, 26), (0, 0, 32), (40, 0, 28)])
    # the lower halls: bows with what one trains in behind
    P = [(-56, 0, 14), (-42, 0, 21), (-26, 0, 25), (-6, 0, 27), (14, 0, 27), (32, 0, 24), (47, 0, 18), (58, 0, 9)]
    M.arcos(P, [14, 17, 19, 20, 20, 18, 15, 12], 9, (0xD88A34, 0xFFE8A8), gente=3)
    M.camino([(-58, 17.5, 4), (-40, 20.5, 8), (-20, 21.5, 11), (4, 22, 12), (26, 20.5, 11), (46, 17, 6), (60, 14, 0)], [18, 28, 32, 34, 32, 26, 14], baranda=False)
    M.verde(lambda a: V(-46 + a * 92, 21 - 3 * (2 * a - 1) ** 2, 25 - 10 * (2 * a - 1) ** 2), fin(13, 22), 3.0, 0.2, 1.0, 0, 1.0)
    for i in range(fin(20, 34)):
        t = (i + 0.5) / fin(20, 34)
        M.mata((-52 + t * 104, 21.5 - 3.5 * (2 * t - 1) ** 2, 21 - 9 * (2 * t - 1) ** 2 + M.az.uniform(-4, 2)), 3, VERDES, 3)
    for i in range(4):  # the red ring, and posts of iron
        M.tubo([(6 + (i % 2) * 15, 0, 30 + (i // 2) * 9), (6 + (i % 2) * 15, 4.6, 30 + (i // 2) * 9)], 0.5, 0xC02A2A, 5, 1, 0.2)
    M.caja((13.5, 0, 34.5), (17, 1.2, 11), 0xB03030)
    M.caja((13.5, 1.2, 34.5), (15, 0.15, 9), 0xE8D8B8)
    for y in (2.6, 3.8):
        M.tubo([(6, y, 30), (21, y, 30), (21, y, 39), (6, y, 39), (6, y, 30)], 0.18, 0xF0F0F0, 4, 16, 0.0)
    for i in range(5):
        M.tubo([(-38 + i * 5, 0, 31), (-38 + i * 5, 8, 31), (-33 + i * 5, 8, 31), (-33 + i * 5, 0, 31)], 0.35, 0x4A4E54, 4, 9, 0.3)
    # the second floor, set back
    M.arcos([(-34, 22, 10), (-20, 22, 15), (-4, 22, 17), (12, 22, 16), (26, 22, 11)], [13, 16, 17, 17, 15], 6)
    M.sala(-46, 21, -2, 15, 11, 12, "luz")
    M.sala(44, 19, -2, 15, 11, 9, "luz")
    M.piso_(44, 29, -2, 18, 13, verde=10)
    M.jardin(48, 29, 0, 13, 10, 9)
    # the roofs: waves of pale shingle
    def ola(ps, ancho, c=0xE8DCC4, cae=6.0):
        """A roof that rolls: its ridge along `ps`, its eaves lower, with its rim of wood."""
        C = curva([V(*p) for p in ps], (len(ps) - 1) * fin(5, 9))
        W = np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, len(ancho)), ancho)
        us = np.linspace(-1, 1, fin(7, 11))
        filas = [[p + V(0, -cae * u * u, u * w / 2) for u in us] for p, w in zip(C, W)]
        col = np.array([[mezcla(c, 0xB89C74, 0.6 * ((i + j) % 2) * 0.5 + 0.15 * abs(u)) for j, u in enumerate(us)] for i in range(len(C))])
        M.malla(filas, col, 0.5, False)
        M.malla([[q - UP * 1.1 for q in f] for f in filas], VIENTRE, 0.8, False)
        for s in (0, -1):
            M.tubo([f[s] - UP * 0.5 for f in filas], 1.15, MADERA, 6, len(filas) * 1, 0.6, CLARA)
        for f in (filas[0], filas[-1]):
            M.tubo([q - UP * 0.5 for q in f], 1.15, MADERA, 6, 8, 0.6, CLARA)
    ola([(-77, 30, 6), (-62, 37, 3), (-44, 36, 2), (-30, 30, 0)], [12, 30, 32, 22])
    ola([(-42, 46, -2), (-24, 46, 2), (-4, 41, 4), (12, 44, 2), (22, 56, -2), (31, 75, -6), (41, 90, -8)], [18, 36, 38, 36, 30, 20, 5])
    for a in ((-72, 0, 14), (-70, 0, -6), (-58, 0, 17)):
        M.rama([a, (a[0] + 2, 18, a[2] * 0.9), (a[0] + 9, 31, a[2] * 0.6)], [2.8, 1.9, 1.2], 8, 6)
    # the tower under the last wave
    for i, (y, r) in enumerate(((22, 13), (35, 12), (48, 11), (61, 8.5))):
        M.sala(33, y, -6, r, r * 0.9, 11.5, "luz")
        M.piso_(33, y + 12.3, -6, r * 1.15, r * 1.04, verde=6, grueso=1.2)
    M.rama([(48, 18, -4), (47, 40, -6), (44, 64, -7), (41, 89, -8)], [3.4, 2.6, 2, 0.6], 14, 6)
    # the pool that hangs at the right, under its island's rim
    M.rama([(62, -12, 24), (74, -9, 30), (80, -7, 33)], [3, 2.4, 1.6], 6, 6)
    M.torno(70, 31, [(2, -15, MADERA), (11, -11, VIENTRE), (15, -6, CLARA), (15.6, -3.2, CANTO), (14.4, -3.2, CANTO)], CLARA, 22, 0.5)
    M.torno(70, 31, [(0.01, -4, 0x8CF4F4), (14.3, -4, 0x24A8C8)], AGUA, 22, 0.0)
    M.vidrio.torno(70, 31, [(15, -6), (15.4, 0)], 0xC8F4FF, 22, 0.0)
    # its banner hangs under the wave; the plate's red one takes its side's colour
    M.estandarte((9, 40, 20.4), 4, 9, 18, s_loto)
    M.grupo([(-8, 44), (-14, 38), (28, 40), (34, 36), (-26, 42)])
    mini_tierra(M, -50, 36)
    return M


def ciencias():
    """Propuesta-Centro-de-Ciencias-Earth_v01: two blades of wood that rise together with glass between them, round floors stepped at their
    side, and wings of glass petals over the low houses."""
    M = Tierra(208)
    M.tierra(RECTOS, recto=True, abre=17, ramas=8, arboles=[(-70, 0, 18, 11), (-60, -28, 22, 12), (-26, -52, 22, 12), (22, -52, 24, 13), (62, -24, 22, 12), (70, 8, 16, 10), (-54, 34, 11, 8), (52, 38, 11, 8)], flores=7, sendas=[[(4, 61), (4, 48), (6, 34)]], claro=[(-44, 2, 26), (2, -4, 32), (44, 0, 26)])
    # the floors that step up to the blades
    for i, (x, y, r, h) in enumerate(((-12, 0, 27, 12), (-10, 14, 26, 12), (-8, 28, 23, 11), (-6, 41, 20, 11), (-4, 54, 17, 10), (-2, 66, 13.5, 10), (0, 78, 10, 9))):
        M.sala(x, y, -6, r * 0.9, r * 0.74, h, "luz" if i % 3 else "frio")
        M.piso_(x, y + h + 1, -6, r, r * 0.84, verde=13 if i % 2 == 0 else 6, grueso=1.8)
    # the two blades, and what shines between them
    M.pala([(-16, 0, 26), (-6, 18, 22), (3, 40, 18), (8, 66, 12), (12, 90, 6), (20, 112, -2)], [7, 7, 7.5, 7, 5.5, 0.6], 2.6)
    M.pala([(32, 0, 22), (22, 18, 20), (15, 40, 17), (15, 66, 12), (17, 90, 6), (21, 114, -2)], [7, 7, 7, 6.5, 5, 0.6], 2.6)
    M.pala([(12, 0, -28), (15, 40, -22), (17, 80, -12), (20, 112, -3)], [9, 8, 6, 0.6], 2.4, V(0, 0, -1))
    L = lambda y: np.interp(y, [0, 18, 40, 66, 90, 112], [-13, -3, 6, 10, 13, 20])
    D = lambda y: np.interp(y, [0, 18, 40, 66, 90, 112], [29, 19, 12.5, 13.5, 16.5, 21])
    Z = lambda y: np.interp(y, [0, 18, 40, 66, 90, 112], [23, 20, 16.5, 11, 5, -2])
    M.piel(lambda u, v: (L(v * 108) * (1 - u) + D(v * 108) * u, v * 108, Z(v * 108)), 4, fin(16, 26), lambda i, j: mezcla(mezcla(0xFFB040, 0xFFE8A0, min(1, j / fin(7, 11))), 0x8CD4D0, max(0, min(1, (j - fin(6, 10)) / fin(5, 8)))) * (0.94 + 0.12 * ((i * 3 + j * 2) % 4) / 3), MADERA, 0.05, sombra=0.1)
    # the crown of glass between the tower and its blade
    S = lambda u, v: (V(-12, 82, 2) * (1 - u) + V(-2, 88, 4) * u) * (1 - v) + V(17, 106, 0) * v + V(0, 9, 0) * math.sin(v * math.pi) * (1 - u) - V(7, 0, 0) * math.sin(v * math.pi) * (1 - u)
    M.piel(S, 3, 7, lambda i, j: mezcla(0x7CCCD0, 0xE0F8F0, ((i + j * 2) % 4) / 3), CLARA, 0.05, sombra=0.1)
    M.vela((-2, 88, 2), (-34, 100, 4), 17, "oro", "hoja", 0.2, canto=CLARA)
    # the left house: a wing of glass over it
    M.sala(-44, 0, 4, 24, 15, 13, "luz")
    M.piso_(-44, 14, 4, 26, 17, verde=10)
    M.vela((-18, 18, 8), (-82, 31, 8), 34, "cristal", "ala", -0.06, 0.2, nu=8, nw=5, canto=CLARA)
    M.rama([(-76, 0, 12), (-74, 14, 11), (-80, 30, 9)], [2.6, 1.8, 0.6], 8, 6)
    M.rama([(-22, 0, 24), (-34, 12, 22), (-58, 24, 20), (-80, 30.5, 9)], [3, 2.2, 1.8, 0.8], 12, 6)
    # the right house, and its two petals
    for y, r, h in ((0, 24, 12), (14, 22, 11)):
        M.sala(46, y, -1, r * 0.94, r * 0.7, h, "luz")
        M.piso_(46, y + h + 1, -1, r, r * 0.76, verde=11)
    M.jardin(46, 26, 2, 19, 13, 10)
    M.jardin(-44, 14, 5, 22, 14, 9)
    M.vela((26, 26, -4), (82, 50, 2), 31, "cristal", "hoja", 0.14, 0.22, nu=8, nw=5, canto=CLARA)
    M.vela((20, 24, -14), (58, 58, -14), 28, "esmeralda", "hoja", 0.16, 0.2, nu=8, canto=CLARA)
    M.rama([(68, 0, 12), (72, 20, 10), (76, 38, 7), (82, 50, 2)], [3, 2.2, 1.6, 0.6], 10, 6)
    M.torno(4, 33, [(0.01, 0.3, 0xF2E4C6), (8, 0.3, SUELO), (8.4, 0, CANTO)], SUELO, 24, 0.6)
    M.estandarte((4, 40, 19.6), 0, 8, 17, s_atomo)
    M.grupo([(0, 40), (8, 44), (-22, 34), (30, 32), (14, 36)])
    mini_tierra(M, -30, 38)
    return M


def convivencia():
    """Propuesta-Centro-de-Convivencia-Earth_v02: the arts, culture and championships: the theatre with its red curtain, the dome of the forum
    with its tree of glass, towers crowned with petals, the painted wall and the round arena, all on one plaza."""
    M = Tierra(209)
    M.tierra(ANCHOS, arboles=[(-72, -14, 18, 11), (-50, -42, 22, 12), (-4, -54, 24, 13), (46, -44, 20, 12), (72, -14, 18, 11), (-62, 30, 9, 6, ROSA), (64, 30, 10, 7, LILA), (34, 48, 8, 5, ROSA)], flores=6, sendas=[[(-79, 12), (-66, 18), (-46, 26)], [(4, 61), (4, 52), (4, 40)]], claro=[(-48, 0, 24), (0, 10, 36), (52, 0, 24), (-22, -28, 18), (28, -28, 18)])
    M.torno(2, 26, [(0.01, 0.35, 0xE89A5A), (4, 0.35, 0xF2C88A), (4.4, 0.36, 0x6A9A4A), (16, 0.34, 0xF2E4C8), (24, 0.3, SUELO), (24.5, 0, CANTO)], SUELO, fin(28, 44), 0.6)
    for i in range(10):
        d, l = dirs(i * 36)
        c = V(2, 0.5, 26)
        M.cara([c + d * 4, c + d * 8 + l * 2, c + d * 14, c + d * 8 - l * 2], 0xD86A3A if i % 2 else 0x5A9A4A, 0.1)
    def redonda(x, z, r, y0, pisos, h, tope, dentro="luz"):
        """A round tower of arches, floor over floor; on top, petals or a garden."""
        for i in range(pisos):
            y = y0 + i * h
            A = [(x + math.sin(b) * r, y, z + math.cos(b) * r) for b in np.linspace(1.56, -1.56, 9)]
            M.arcos(A, h - 1.6, 2.6)
            M.torno(x, z, [(r * 0.96, y, CLARA), (r * 0.96, y + h, CLARA)], CLARA, 18, 0.6, math.pi - 1.6, 3.2)
            M.torno(x, z, [(r, y + h - 1.6, CLARA), (r * 1.07, y + h - 1.2, MADERA), (r * 1.1, y + h - 0.4, CANTO), (r * 0.9, y + h, SUELO), (0.01, y + h, SUELO)], CANTO, fin(20, 32), 0.6)
        y = y0 + pisos * h
        if tope == "petalos":
            for i in range(12):
                d, _ = dirs(i * 30)
                o = V(x, y - 1, z) + d * r * 0.55
                M.vela(o, V(x, y + r * 0.34, z) + d * r * 1.75, r * 0.75, "esmeralda" if i % 2 else "oro", "hoja", 0.2, 0.1, nu=4, nw=2, canto=CLARA)
            M.domo(x, y, z, r * 0.7, r * 0.7, r * 0.45, 0xFFE8A8, 10, 3, True, CLARA)
        else:
            M.verde(lambda a: V(x + math.sin(a) * r, y, z + math.cos(a) * r), 13, r * 0.24, 0.25, 0.7)
            M.jardin(x, y, z, r * 0.9, r * 0.9, 10)
            M.arbol_vivo((x, y, z - r * 0.2), r * 0.95, r * 0.62)
    # the theatre, open to the plaza
    redonda(-50, -4, 20, 0, 1, 11, None)
    n = fin(14, 24)
    bo = lambda k, o=0.0: [V(-46 + math.cos(a) * 17 * k, max(0, math.sin(a) * 32 * k), 17 + o) for a in np.linspace(0, math.pi, n)]
    M.malla([bo(1.16), bo(1.16, 1.5), bo(1.0, 3.0), bo(0.93, 1.5), bo(0.93, -3)], np.array([lin(CLARA), lin(CANTO), lin(ORO2), lin(MADERA), lin(0x7A1A20)]), 0.5, False)
    M.torno(-46, 3, [(19.5, 0, CLARA), (19.8, 20, CLARA), (17, 30, CLARA), (10, 36, 0x86B040), (0.01, 38.5, 0x6A9A30)], CLARA, 26, 0.5, math.pi * 0.42, math.pi * 1.16)
    M.verde(lambda a: V(-46 + math.cos(a) * 15, 34 + math.sin(a) * 3, 6 - math.sin(a) * 12), 12, 3.4, 0.2, 0.6, 0, math.pi)
    M.pon([(-60, 0, 9), (-32, 0, 9), (-32, 24, 9), (-46, 29, 9), (-60, 24, 9)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], np.array([lin(0x6A3AA8), lin(0x6A3AA8), lin(0xE87AB8), lin(0xFFC890), lin(0xE87AB8)]), 0.1)
    for s in (-1, 1):  # its curtain
        filas = [[V(-46 + s * (15.4 - w * (1.0 - 0.45 * math.sin(t * math.pi * 0.9))), y, 15.6 + 0.9 * math.sin(w * 2.4)) for w in np.linspace(0, 10, 11)] for t, y in zip(np.linspace(0, 1, 6), np.linspace(1.6, 27, 6))]
        M.malla([[q * V(1, 1, 1) if q[1] < 30 * math.sqrt(max(0.03, 1 - ((q[0] + 46) / 16.2) ** 2)) else V(q[0], 30 * math.sqrt(max(0.03, 1 - ((q[0] + 46) / 16.2) ** 2)), q[2]) for q in f] for f in filas], np.array([[lin(0xC81E2E if j % 2 else 0x8A101C) for j in range(11)] for _ in range(6)]), 0.2, False)
    M.caja((-46, 0, 13), (29, 1.6, 9), 0xC08A4A)
    for i in range(4):
        M.persona((-54 + i * 5.2, 1.6, 13), 0, (0xF0B040, 0xE85A8A, 0x6AC0E0, 0xF0F0F0)[i])
    # the dome of the forum: its tree holds the glass
    M.domo(2, 15, -4, 29, 20, 15, lambda i, j: mezcla(0x9CDCC8, 0xFFF0B0, ((i * 2 + j) % 4) / 3), fin(16, 26), 5, True, CLARA, 0.06)
    for i in range(12):
        d, _ = dirs(i * 30 + 15)
        q = V(2, 0, -4) + d * V(29, 0, 20)
        M.rama([q, q + UP * 9, V(2, 0, -4) + d * V(27.5, 0, 19) + UP * 16.5], [1.9, 1.3, 1.9], 6, 6)
    M.torno(2, -4, [(28, 15, CLARA), (29.5, 15.3, ORO2), (30.3, 16, CANTO), (29, 16.8, ORO)], CANTO, 32, 0.5, ovalo=0.69)
    M.rama([(2, 0, -4), (2, 9, -4), (2, 18, -4)], [4.2, 2.6, 3], 7, 8)
    for i in range(10):
        d, _ = dirs(i * 36)
        M.rama([V(2, 14, -4), V(2, 22, -4) + d * V(10, 0, 7), V(2, 21, -4) + d * V(21, 0, 14)], [1.5, 1.1, 0.5], 6, 5, 0xE8B858, ORO2)
    M.torno(2, -4, [(20, 0.3, 0xFFD88A), (0.01, 0.3, 0xFFF0C0)], LUZ, 24, 0.0, ovalo=0.69)
    # the towers behind, crowned
    redonda(-22, -28, 12.5, 0, 5, 13, "petalos")
    redonda(28, -28, 13.5, 0, 5, 13.5, "petalos")
    redonda(3, -36, 11, 0, 3, 12, None)
    redonda(-40, -28, 9, 12, 2, 11, None)
    # the painted wall
    M.pon([(28, 2, 8), (44, 2, 12), (44, 19, 12), (28, 19, 8)], [(0, 1, 2), (0, 2, 3)], np.array([lin(0xC8B878), lin(0xC8B878), lin(0xF0D8A0), lin(0xF0D8A0)]), 0.2)
    def cuello_largo(x, y, k, s):
        """A long-necked one, painted."""
        o = V(x, y, 8.35 + (x - 28) / 16 * 4)
        t = V(16, 0, 4) / 16.5 * k
        for ps, g in (([(-4, 2.2), (0, 3), (3, 2.4), (5, 5), (6.6, 7.6), (8, 7.8)], [0.3, 1.5, 1.3, 0.7, 0.45, 0.5]), ([(-4, 2.2), (-6.5, 1.4), (-9, 1.8)], [0.5, 0.3, 0.05]), ([(-1.4, 2), (-1.5, 0)], [0.55, 0.4]), ([(2, 2), (2.1, 0)], [0.55, 0.4])):
            M.tubo([o + t * a * s + UP * b * k for a, b in ps], [q * k for q in g], 0x4A6A4A, 4, (len(ps) - 1) * 3, 0.1)
    cuello_largo(35, 4.5, 0.85, 1)
    cuello_largo(41, 4, 0.5, -1)
    M.camino([(26, 20.5, 2), (36, 21, 5), (47, 20.5, 6)], 13)
    M.verde(lambda a: V(27 + a * 18, 20.8, 9 + a * 3.6), 6, 2.6, 0.3, 1, 0, 1.0)
    # the round house of the right: the library below, the arena within
    redonda(54, 2, 19, 0, 3, 13.5, None)
    for s in (-1, 1):
        M.camino([(2 + s * 24, 15.5, -2), (2 + s * 29, 10, 8), (2 + s * 27, 4, 18), (2 + s * 20, 0.6, 26)], 6)
    M.camino([(-74, 0.6, 13), (-80, 0.6, 11), (-87, -0.5, 7)], 7)
    M.estandarte((-27, 30, 17.5), -4, 6.5, 16, s_nudo)
    M.estandarte((29.5, 30, 14), 8, 6.5, 16, s_nudo)
    M.estandarte((54, 34, 22), 0, 7, 17, s_nudo)
    M.grupo([(-10, 34), (-4, 40), (4, 36), (10, 42), (16, 34), (-16, 28), (22, 30), (-2, 22), (8, 20), (26, 42), (-24, 38)])
    mini_tierra(M, 2, 27, 0.5)
    return M


def hospital():
    """Propuesta-Hospital-Earth_v02: a ring of pavilions under petals of glass round the court of the emergencies, with its ambulance and the
    pool of the patients that come by water."""
    M = Tierra(210)
    M.tierra(RECTOS, recto=True, abre=17, ramas=8, arboles=[(-66, -28, 18, 11), (-36, -50, 22, 12), (0, -56, 22, 12), (36, -50, 22, 12), (66, -28, 18, 11), (-64, 34, 9, 6), (64, 32, 9, 6), (-22, 48, 7, 5, ROSA), (52, 44, 8, 6, MAGNOLIA)], flores=6, sendas=[[(0, 61), (0, 52), (0, 40)]], claro=[(0, 22, 34), (-54, 12, 19), (54, 12, 19), (-34, -22, 20), (34, -22, 20), (0, -32, 22)])
    M.torno(0, 20, [(0.01, 0.35, 0xF2E6CC), (14, 0.35, 0xE8D4AC), (14.4, 0.36, ORO2), (30, 0.3, 0xD8CCB4), (31, 0.3, CANTO), (31.5, 0, PIEDRA)], SUELO, fin(32, 52), 0.6)
    for a, b in (((-2.4, 9), (2.4, 9)), ((-9, 2.4), (9, 2.4))):  # the cross of the court
        M.cara([(-b[0] if a[0] > 0 else a[0], 0.55, 12 + a[1]), (b[0], 0.55, 12 + a[1]), (b[0], 0.55, 12 - a[1]), (a[0], 0.55, 12 - a[1])], 0xD82A2A, 0.0)
    # the great hall: petals that close as a bud, glass between them
    for y, rx in ((0, 21), (15, 20), (30, 17)):
        M.sala(0, y, -32, rx, rx * 0.72, 14, "luz")
        M.piso_(0, y + 14.4, -32, rx * 1.05, rx * 0.77, verde=6, grueso=1.2)
    M.domo(0, 45, -32, 17, 12, 24, lambda i, j: mezcla(0xFFE29A, 0xBFE8E0, ((i * 2 + j) % 4) / 3), fin(14, 24), 5, True, CLARA, 0.05)
    for a, k, top in ((0.72, 1.0, 76), (-0.72, 1.0, 76), (1.7, 1.15, 66), (-1.7, 1.15, 66), (2.7, 1.1, 72), (-2.7, 1.1, 72)):
        d = V(math.sin(a) * 1.05, 0, math.cos(a) * 0.86)
        o = V(0, 0, -32)
        M.pala([o + d * 24 * k, o + d * 27.5 * k + UP * 20, o + d * 25 * k + UP * 42, o + d * 13 * k + UP * 62, o + d * 1.5 + UP * top], [6, 6, 7, 6, 0.6], 2.2, d)
    for s in (-1, 1):  # the two petals in front, open
        M.vela((s * 12, 34, -16), (s * 2, 74, -25), 21, "cristal", "hoja", 0.1, 0.16, mira=V(s * 0.3, 0.3, 1), nu=7, nw=4, canto=CLARA)
        M.vela((s * 22, 34, -30), (s * 30, 66, -32), 22, "cristal", "hoja", 0.14, 0.16, mira=V(s, 0.4, 0.3), nu=7, nw=4, canto=CLARA)
    # the four pavilions round the court, each under its petal
    for x, z, r, pisos, alto in ((-54, 12, 15.5, 2, 15), (-34, -20, 16.5, 3, 15), (34, -20, 16.5, 3, 15), (54, 12, 15.5, 2, 15)):
        s = 1 if x > 0 else -1
        for i in range(pisos):
            M.sala(x, i * alto, z, r, r * 0.84, alto - 1.6, "luz")
            M.piso_(x, (i + 1) * alto - 1, z, r * 1.13, r * 0.95, verde=7, grueso=1.4)
        y = pisos * alto - 1
        M.sala(x + s * 1.5, y, z - 1, r * 0.8, r * 0.66, 9, "luz")
        M.vela((x - s * r * 1.35, y + 5, z + 4), (x + s * r * 1.5, y + 22, z - 4), r * 1.9, "cristal", "hoja", 0.2, 0.24, nu=8, nw=5, canto=CLARA)
        M.vela((x - s * r * 0.9, y + 4, z + r * 0.9), (x + s * r * 1.5, y + 11, z + r * 0.8), r * 0.95, "esmeralda", "hoja", 0.2, 0.2, nu=6, canto=CLARA)
        for b in (0.5, -0.5, 1.9, -1.9, 3.1):
            d = V(math.sin(b), 0, math.cos(b) * 0.84)
            q = V(x, 0, z) + d * r * 1.1
            M.rama([q, q + d * 1.5 + UP * y * 0.5, q + d * 0.5 + UP * (y + 5)], [2.0, 1.4, 1.3], 8, 6)
    for a, b in (((-42, 14, 3), (-38, 14, -6)), ((-20, 15, -24), (-16, 15, -27)), ((16, 15, -27), (20, 15, -24)), ((38, 14, -6), (42, 14, 3))):
        M.camino([a, ((a[0] + b[0]) / 2, 16, (a[2] + b[2]) / 2), b], 6)
    # the pool where they come by water, palms, the ambulance and the car
    M.torno(20, 30, [(0.01, 0.75, 0x6CE8EC), (7, 0.7, 0x24B4CC), (11, 0.65, 0x128CA8), (11.2, 1.5, 0xFFFFFF), (13, 1.5, CANTO), (13.4, 0, PIEDRA)], AGUA, 32, 0.1, ovalo=0.75)
    for x, z in ((-17, 4), (17, 4), (-24, 20), (34, 24)):
        M.torno(x, z, [(4.4, 0, CANTO), (4.4, 1.6, CANTO), (3.8, 1.6, 0x6A9A30), (0.01, 1.8, 0x6A9A30)], CANTO, 14, 0.5)
        M.tubo([(x, 1.5, z), (x + 0.5, 6, z), (x, 10, z)], [0.9, 0.6, 0.5], CORTEZA, 5, 4, 0.5, MADERA)
        for i in range(9):
            d, _ = dirs(i * 40)
            M.hoja(V(x, 10, z), d + UP * 0.5, 6, 2.2, 0x3E8A24, 0x9CCC3C, 0.6, sombra=0.3)
    M.caja((-4, 1.2, 32), (15, 6, 7), 0xFFFFFF, 0.3)
    M.caja((-4, 3.6, 32), (15.2, 1.4, 7.2), 0xD82A2A, 0.3)
    c, e = math.cos(0.3), math.sin(0.3)
    en = lambda a, y, b: V(-4 + a * c + b * e, y, 32 - a * e + b * c)
    M.pon([en(7.5, 1.2, -3.4), en(11, 1.2, -3.4), en(11, 3.6, -3.4), en(7.5, 7, -3.4), en(7.5, 1.2, 3.4), en(11, 1.2, 3.4), en(11, 3.6, 3.4), en(7.5, 7, 3.4)], [(0, 1, 2), (0, 2, 3), (4, 5, 6), (4, 6, 7), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6)], np.array([lin(0xFFFFFF)] * 2 + [lin(0xF4F8FA), lin(0x3A5A6A)] + [lin(0xFFFFFF)] * 2 + [lin(0xF4F8FA), lin(0x3A5A6A)]), 0.2)
    for a in (-4.5, 7):
        for b in (-3.6, 3.6):
            M.bola(en(a, 1.4, b), (1.4, 1.4, 1.0), 0x22262A, None, 8, 4, 0.2)
    for w, h in ((1.2, 3.6), (3.6, 1.2)):
        M.cara([en(-2 - w / 2, 5.6 - h / 2, 3.75), en(-2 + w / 2, 5.6 - h / 2, 3.75), en(-2 + w / 2, 5.6 + h / 2, 3.75), en(-2 - w / 2, 5.6 + h / 2, 3.75)], 0xD82A2A, 0.0)
    M.caja((-22, 1, 33), (8, 3, 5), 0x9A9A5A, -0.5)
    M.caja((-22.4, 4, 33), (5, 2.4, 4.4), 0x4A6A6A, -0.5)
    M.estandarte((0, 42, -14.6), 0, 9, 18, s_cruz)
    M.grupo([(8, 14), (-10, 16), (-6, 42), (12, 44), (30, 14), (-30, 34)])
    mini_tierra(M, 40, 38)
    return M


def comandante():
    """The colossal one (Plantilla-inicial v03, «Comandantes y simbiosis»): a being of twisted wood and rock that leans out of its grove, gold
    running through it to the small ones at its feet, with waterfalls, moss and lilac flowers."""
    M = Tierra(211)
    n = fin(40, 64)
    R = [78 + 4 * math.sin(3 * k / n * TAU) + 3 * math.sin(7 * k / n * TAU + 1) for k in range(n)]
    an = lambda k: k / n * TAU
    M.malla([[(math.sin(an(k)) * R[k] * q, y, math.cos(an(k)) * R[k] * q * 0.9) for k in range(n)] for q, y in ((1.0, 0), (0.96, 2.6), (0.6, 3.4), (0.0, 4))], np.array([lin(SOIL2), lin(0x5A8A28), lin(0x7CAA38), lin(0x8CB848)]), 0.6)
    # the pool its water falls to
    M.malla([[(-6 + math.sin(an(k)) * 46 * q, 3.9, 46 + math.cos(an(k)) * 20 * q) for k in range(n)] for q in (0.0, 0.5, 0.88, 1.0)], np.array([lin(0x9CF0FA), lin(0x28B4DA), lin(0x0E7CAC), lin(0x62D0DC)]), 0.1)
    for i in range(30):
        a = i / 30 * TAU
        q = V(-6 + math.sin(a) * 48, 3, 46 + math.cos(a) * 21.5)
        (M.bola(q, (4.2, 3.2, 3.6), PIEDRA, 0xB4B86A, 6, 3) if i % 3 == 0 else M.helecho(q, 6) if i % 3 == 1 else M.flores(q, 4, M.az.choice((LILA, ROSA))))
    # its body: three coils of wood that turn about one another, rock between them
    C = lambda t: V(-30 + 46 * t + 14 * math.sin(t * 3.0), 8 + 108 * t ** 0.9, -12 + 26 * math.sin(t * 2.2) * 0.9)
    for j in range(7):
        P, W = [], []
        for t in np.linspace(0, 1, 12):
            a = j / 7 * TAU + t * 3.6
            k = (30 * (1 - t) ** 1.3 + 9) * (1.0 if j % 2 else 0.8)
            P.append(C(t) + V(math.cos(a) * k, math.sin(a) * k * 0.18, math.sin(a) * k * 0.72))
            W.append((11 * (1 - t) ** 0.8 + 3.6) * (1.1 if j % 2 else 0.9))
        M.tubo(P, W, MADERA if j % 2 else CORTEZA, 9, fin(26, 48), 0.6, CLARA, 0.12)
    for t, r in ((0.05, 26), (0.22, 22), (0.4, 18), (0.58, 14), (0.75, 11)):
        M.bola(C(t), (r, r * 1.0, r * 0.8), CORTEZA2, PIEDRA2, 10, 6, 0.7)
    # its head, as a hooded one that looks down to its left: brow, snout, lit eyes
    h = C(1.0) + V(2, 2, 4)
    M.tubo([h + V(-14, -8, -6), h + V(-4, 8, -2), h + V(12, 11, 6), h + V(27, 2, 13)], [9, 13.5, 12, 5.5], MADERA, 11, 16, 0.5, CLARA, 0.1)
    M.tubo([h + V(-2, -6, 2), h + V(12, 0, 9), h + V(25, -5, 14)], [9, 8.5, 4], CORTEZA, 9, 10, 0.5, MADERA, 0.1)
    for s in (-1, 1):
        q = h + V(14, 5.5, 8) + V(-4.4, 0, 9.6) * s
        M.bola(q, 2.9, 0xFFC42A, 0xFFF8D0, 8, 5, 0.0)
        M.tubo([q + V(-6, 2.6, 0), q + V(0, 4.2, s * 1.2), q + V(6, 1.8, 0)], [1.0, 2.2, 0.7], CORTEZA2, 6, 6, 0.4)
        M.tubo([h + V(-6, 12, s * 7), h + V(-12, 28, s * 14), h + V(-4, 40, s * 20), h + V(-10, 50, s * 22)], [3.8, 2.8, 1.8, 0.3], MADERA, 6, 12, 0.4, CLARA, 0.14)
        M.tubo([h + V(-11, 26, s * 13), h + V(-24, 34, s * 15), h + V(-28, 42, s * 18)], [2.2, 1.4, 0.2], MADERA, 5, 6, 0.4, CLARA)
        for p in ((-10, 50, 22), (-28, 42, 18), (-4, 40, 20)):
            M.lobulos(h + V(p[0], p[1], p[2] * s), 9, 5, [LILA, LILA2, ROSA] if p[1] == 42 else VERDES, 5, hojas=14, bajo=0x6A3A7A if p[1] == 42 else 0x23520E)
    # its arms: great boughs that come down to the ground
    for ps, w in (([C(0.66) + V(10, 4, 8), (44, 74, 26), (60, 44, 34), (58, 14, 36), (52, 4, 42)], [10, 8.5, 7, 6, 5]), ([C(0.6) + V(-14, 2, 6), (-52, 66, 14), (-66, 40, 20), (-62, 12, 26), (-54, 4, 34)], [10, 8.5, 7, 6, 5])):
        M.tubo(ps, w, MADERA, 9, 22, 0.5, CLARA, 0.13)
        f = V(*ps[-1])
        for i in range(5):
            d, _ = dirs(-50 + i * 25 + (180 if False else 0))
            M.tubo([f, f + d * 9 + UP * 1, f + d * 17 - UP * 2], [3.2, 2.2, 0.5], MADERA, 6, 5, 0.5, CLARA, 0.1)
    M.raices(-28, -10, 16, 34, 34, 13, MADERA, 6, 0.1, 6, suelo=2, c2=CORTEZA)
    # the grove that arches behind it
    for x, z, a, b in ((-64, -34, 84, 30), (62, -36, 78, 28), (4, -58, 92, 34), (-34, -54, 74, 24), (38, -56, 70, 24)):
        M.rama([(x, 0, z), (x * 0.96, a * 0.4, z), (x * 0.86, a * 0.78, z * 0.9)], [7.5, 5, 4], 12, 8, CORTEZA, MADERA, 0.18)
        M.arbol_vivo((x * 0.86, a * 0.62, z * 0.9), a * 0.34, b, LILA if x == 62 else None, 7)
    # gold: threads that wind about it and reach the small ones
    for g in range(4):
        P = [C(t) + V(math.cos(g * 1.57 + t * 11) * (37 * (1 - t) ** 1.2 + 15), 3, math.sin(g * 1.57 + t * 11) * (28 * (1 - t) ** 1.2 + 14)) for t in np.linspace(0, 1, 17)]
        M.tubo(P, [1.3, 1.0, 0.6], 0xFFB82A, 5, fin(44, 80), 0.0, 0xFFF4B0)
    ser = ((-50, 52), (46, 54))
    for x, z in ser:
        M.tubo([C(0.3) + V(0, -6, 26), ((x - 6) * 0.6, 22, 44), (x * 0.9, 30, z - 6), (x * 1.12, 16, z + 4), (x, 8, z)], [1.2, 0.9, 0.5], 0xFFC83A, 5, 24, 0.0, 0xFFF4B0)
    for i in range(40):
        a = i * 2.39996
        M.bola((math.sin(a) * M.az.uniform(20, 62), M.az.uniform(10, 120), math.cos(a) * M.az.uniform(20, 50) + 8), M.az.uniform(0.6, 1.3), 0xFFE27A, 0xFFFFFF, 5, 3, 0.0)
    # falls
    for x, y, z, w in ((-20, 40, 24, 8), (8, 30, 30, 6), (30, 44, 22, 5)):
        M.bola((x, y - 1, z - 5), (11, 4.5, 9), 0x3A6A1E, 0x86B440, 9, 4, 0.5)
        for o, e, t, t2 in ((0, 1.0, 0x58D4F0, 0xC8F6FF), (0.5, 0.35, 0xE8FFFF, 0xFFFFFF)):
            M.cinta([(x, y + 1.6, z - 4), (x, y + 1.4, z + 2 + o), (x, y - 8, z + 5 + o), (x, 4.4, z + 6 + o)], w * e, t if e == 1 else t2, V(0, 0.2, 1), 9, 0.0)
    for i in range(46):
        t = M.az.uniform(0.02, 0.8)
        a = M.az.uniform(-0.4, 3.5)
        k = 30 * (1 - t) ** 1.3 + 15
        q = C(t) + V(math.cos(a) * k, 5, math.sin(a) * k * 0.75)
        (M.flores(q, 4.4, M.az.choice((LILA, ROSA))) if i % 3 == 0 else M.mata(q, 4.6, VERDES, 3))
    for x, z in ser:
        _ser(M, V(x, 4, z), 0.95)
    for v in M.v:  # its foot goes into the ground, not under it: a model stands on its lowest point
        np.maximum(v[:, 1], 0, out=v[:, 1])
    return M


def mini():
    """The small Commander by itself, at a key place of the map: on its mound, with its flowers."""
    M = Tierra(212)
    M.torno(0, 0, [(15, 0, SOIL2), (14, 1.6, 0x5A8A28), (8, 2.6, 0x7CAA38), (0.01, 3, 0x8CB848)], SOIL2, 18, 0.5)
    for i in range(9):
        a = i / 9 * TAU
        q = V(math.sin(a) * 12.5, 1.2, math.cos(a) * 12.5)
        (M.flores(q, 2.4, LILA if i % 2 else ROSA) if i % 3 == 0 else M.helecho(q, 4) if i % 3 == 1 else M.bola(q, (2.4, 1.8, 2), PIEDRA, PIEDRA2, 6, 3))
    _ser(M, V(0, 2.4, 0), 1.5)
    return M


ISLAS = {"maestro": maestro, "residencias": residencias, "alimentacion": alimentacion, "energia": energia, "taller": taller, "hidrica": hidrica, "entrenamiento": entrenamiento, "ciencias": ciencias, "convivencia": convivencia, "hospital": hospital}


def en_guerra(f, bajo=44.0):
    """A building of the war: standing on y = 0."""
    def g():
        global BAJO
        antes, BAJO = BAJO, bajo
        try:
            M = f()
        finally:
            BAJO = antes
        for m in (M, M.tela, M.vidrio, M.mini):
            if m:
                m.v = [np.asarray(v) * V(1, 1, 1) + V(0, bajo, 0) for v in m.v]
        for m in (M, M.mini):
            if m:
                for v in m.v:
                    np.maximum(v[:, 1], 0, out=v[:, 1])
        M.sitios = [(p + V(0, bajo, 0), h, w) for p, h, w in M.sitios]
        return M
    return g


#: The low and wide ones stand on taller trees in a war, where all share one height (`MEDIDAS`), as the Sabana's do (`ELEVA`).
ALTOS = {"hospital": 60.0, "convivencia": 62.0}
EDIFICIOS_TIERRA = {f"tierra-{k}": en_guerra(f, ALTOS.get(k, 44.0)) for k, f in ISLAS.items()}
EDIFICIOS_TIERRA |= {"tierra-comandante": comandante, "tierra-mini": mini}


# ── THE OPEN WORLD'S ──────────────────────────────────────────────────────────────────────────────────────────────
def abierto(ids):
    """Finer, in metres, from the ground their trees root in to their top, and their measures."""
    rn.FINO = True
    raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    fuera = os.path.join(raiz, "public", "modelos", "tierra")
    os.makedirs(fuera, exist_ok=True)
    ruta = os.path.join(raiz, "src", "modules", "earth-medium", "data", "medidas.json")
    med = {}
    dos = lambda *a: [round(float(x), 2) for x in a]
    for k in ids:
        M = {**ISLAS, "comandante": comandante, "mini": mini}[k]()
        v = np.concatenate(M.v)
        lo, hi = v.min(0), v.max(0)
        med[k] = {"altoM": dos(hi[1])[0], "bajoM": dos(-lo[1])[0]} | (
            {"radioM": dos(*M.talla), "gruesoM": dos(M.hondo)[0], "troncos": [dos(*t) for t in M.troncos], "mini": dos(*M.sitios[0][0])} | ({"lago": dos(*M.lago)} if M.lago else {})
            if k in ISLAS else {"radioM": dos(max(-lo[0], hi[0]), max(-lo[2], hi[2]))})
        n, b, t = M.guarda(os.path.join(fuera, f"tierra-{k}.glb.gz"), f"tierra-{k}")
        print(f"tierra-{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.0f} × {t[1]:.0f} × {t[2]:.0f} m", flush=True)
    with open(ruta, "a+") as h:  # several of these may run at once, each with its own ids
        fcntl.flock(h, fcntl.LOCK_EX)
        h.seek(0)
        med = json.loads(h.read() or "{}") | med
        h.truncate(0)
        json.dump(med, h, indent=1, ensure_ascii=False, sort_keys=True)
        h.write("\n")


if __name__ == "__main__":
    import bpy  # noqa: F401  (mathutils comes with it)

    abierto(sys.argv[1:] or [*ISLAS, "comandante", "mini"])
