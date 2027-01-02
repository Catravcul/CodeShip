"""THE INSIDES OF THE CLOUD SANCTUARY'S BUILDINGS, from Berón's plates of 2027-01-01 (cast-love/air/clouds, the small pictures under each
building; docs/design/nubes-abierto.md «Los interiores»): each building is an atrium with its lift of light and, round it, its rooms, open to the
sky as the plates draw them. Made with the same pieces as the buildings (rts_nubes.py).

    python3 tools/blender/nubes_salas.py [alimentacion huerto …]     public/modelos/nubes/sala-<id>.glb.gz and src/modules/nubes-modelos/data/salas.json

Metres, y up, y = 0 their floor; the building's way in looks to +z. A room is drawn on its own, its door towards +z and what it is for at its
back; `en` puts it (and each piece of furniture) in its place. `puesto`: where somebody stands in it, and what they do there.
"""
import json
import math
import os
import sys
from contextlib import contextmanager

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import rts_nubes as R  # noqa: E402
from rts_nubes import AGUA, AGUA2, BRILLO, LILA, LILA2, LILA3, MARFIL, MARFIL2, ORO, ORO2, ROSA, SOLAR, SOLAR2, VERDES, VIOLETA, VIVA, VIVA2, Nubes  # noqa: E402
from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni  # noqa: E402
from rts_polo import UP, dirs  # noqa: E402

R.FINO = True
ACERO, ACERO2, GRAFITO = 0xB8C0CC, 0xE8ECF2, 0x3A4250
NOCHE, CIAN = 0x0C2C44, 0x8CF0FF
TEJA, BARRO, MADERA, MADERA2 = 0xC8987C, 0xE8D4BC, 0xC89A62, 0x8A5E38
CREMA, GRANATE = 0xF4ECDC, 0x9A3038
rad = math.radians

# ── What the screens show: lines of light, in their own square (−1…1) ─────────────────────────────────────────────────────────
circ = lambda x, y, r, n=14, a0=0.0, a1=TAU, k=1.0: [(x + math.cos(a0 + (a1 - a0) * i / n) * r, y + math.sin(a0 + (a1 - a0) * i / n) * r * k) for i in range(n + 1)]
GLIFOS = {
    "gota": [[(0, 0.7), (0.35, 0.05), (0.4, -0.25), (0.2, -0.55), (-0.2, -0.55), (-0.4, -0.25), (-0.35, 0.05), (0, 0.7)]],
    "sol": [circ(0, 0, 0.3)] + [[(math.cos(a) * 0.42, math.sin(a) * 0.42), (math.cos(a) * 0.68, math.sin(a) * 0.68)] for a in np.linspace(0, TAU, 9)[:-1]],
    "hoja": [[(0, -0.7), (0, 0.6)], [(0, -0.3), (0.45, 0.1), (0, 0.65), (-0.45, 0.1), (0, -0.3)]],
    "onda": [[(x, 0.35 * math.sin(x * 7) * (1 - abs(x) * 0.6) + o) for x in np.linspace(-0.8, 0.8, 18)] for o in (-0.3, 0.3)],
    "celula": [circ(0, 0, 0.65), circ(0.1, 0.05, 0.24, 8), circ(-0.32, 0.25, 0.1, 6), circ(0.3, -0.35, 0.1, 6)],
    "engrane": [[(math.cos(i / 32 * TAU) * (0.66 if i % 4 < 2 else 0.5), math.sin(i / 32 * TAU) * (0.66 if i % 4 < 2 else 0.5)) for i in range(33)], circ(0, 0, 0.22, 10)],
    "grafico": [[(-0.8, -0.6), (-0.8, 0.6)], [(-0.8, -0.6), (0.8, -0.6)], [(-0.7, -0.4), (-0.3, 0.0), (0.0, -0.15), (0.35, 0.3), (0.75, 0.5)]] + [[(x, -0.6), (x, -0.6 + h)] for x, h in ((-0.5, 0.3), (-0.2, 0.5), (0.1, 0.4), (0.4, 0.65))],
    "red": [[(0, 0.5), (-0.6, -0.4)], [(0, 0.5), (0.6, -0.4)], [(0, 0.5), (0, -0.5)], circ(0, 0.5, 0.14, 8), circ(-0.6, -0.4, 0.14, 8), circ(0.6, -0.4, 0.14, 8), circ(0, -0.5, 0.14, 8)],
    "torre": [[(-0.3, -0.7), (0, 0.7), (0.3, -0.7)], [(-0.5, 0.25), (0.5, 0.25)], [(-0.2, -0.3), (0.2, -0.3)], [(-0.2, -0.3), (0.12, 0.1)], [(0.2, -0.3), (-0.12, 0.1)]],
    "cuerpo": [circ(0, 0.6, 0.13, 8), [(0, 0.46), (0, -0.05)], [(-0.4, 0.05), (-0.18, 0.4), (0.18, 0.4), (0.4, 0.05)], [(-0.2, -0.75), (0, -0.05), (0.2, -0.75)]],
    "isla": [circ(0, 0.1, 0.55, 14, k=0.3), [(-0.55, 0.1), (-0.25, -0.35), (0, -0.55), (0.3, -0.3), (0.55, 0.1)], [(-0.1, 0.1), (-0.1, 0.55), (0.1, 0.65), (0.1, 0.1)], circ(0, 0, 0.8, 20, k=0.5)],
    "cohete": [circ(-0.5, -0.9, 1.3, 14, 0.1, 1.3), [(0.4, 0.2), (0.62, 0.66), (0.5, 0.15), (0.4, 0.2)], [(0.3, 0.0), (0.4, 0.2)]],
    "animal": [[(-0.55, -0.6), (-0.5, 0.0), (-0.1, 0.1), (0.3, 0.05), (0.5, 0.35), (0.7, 0.3), (0.5, 0.05), (0.42, -0.15), (0.42, -0.6)], [(-0.35, -0.6), (-0.3, -0.15), (0.25, -0.2), (0.28, -0.6)], [(0.5, 0.35), (0.35, 0.7), (0.1, 0.75)], [(-0.5, 0.0), (-0.65, -0.2)]],
}


class Salas(Nubes):
    def __init__(self, semilla, acento=LILA, hondo=LILA2, cojin=0x6A4AA8):
        super().__init__(semilla)
        self.acento, self.hondo, self.cojin = acento, hondo, cojin
        self.puestos, self.pozas = [], []
        self.mini = Malla(semilla)  # what shines by itself: screens, lamps, fire, holograms

    def pon(self, v, f, c, sombra=1.0):
        if sombra == 0.0:
            self.mini.pon(v, f, c, 0.0)
        else:
            super().pon(v, f, c, sombra)

    def cocida(self, rayos=40, lejos=0.07, fuerza=0.72):
        """The shade of a room is that of what is near: under a table, behind a shelf."""
        return super().cocida(rayos, lejos, fuerza)

    # ── Putting things in their place ─────────────────────────────────────────────────────────────────────────────
    @contextmanager
    def en(self, x=0.0, z=0.0, a=0.0, y=0.0):
        """What is made within is moved there, its front (+z) turned to `a` degrees."""
        ms = (self, self.vidrio, self.tela, self.mini)
        n, p, w = [len(m.v) for m in ms], len(self.puestos), len(self.pozas)
        yield
        s, k = math.sin(rad(a)), math.cos(rad(a))
        for m, i in zip(ms, n):
            for j in range(i, len(m.v)):
                v = m.v[j]
                m.v[j] = np.stack([x + v[:, 0] * k + v[:, 2] * s, v[:, 1] + y, z - v[:, 0] * s + v[:, 2] * k], 1)
        for j in range(p, len(self.puestos)):
            q = self.puestos[j]
            self.puestos[j] = {**q, "x": x + q["x"] * k + q["z"] * s, "z": z - q["x"] * s + q["z"] * k, "y": q["y"] + y, "a": q["a"] + a}

        for j in range(w, len(self.pozas)):
            q = self.pozas[j]
            self.pozas[j] = {**q, "x": x + q["x"] * k + q["z"] * s, "z": z - q["x"] * s + q["z"] * k, "y": q["y"] + y, "a": q["a"] + a}

    def puesto(self, x, z, a, hace, y=0.0):
        self.puestos.append({"x": x, "z": z, "y": y, "a": a, "hace": hace})

    # ── The room itself ───────────────────────────────────────────────────────────────────────────────────────────
    frente = 0.62
    pared = 0xFFFFFF  # its walls, above

    def _P(self, a, r, y=0.0):
        """A point of the room's outline at `r` of its middle: round behind, shorter on the side of the door."""
        k = math.cos(a)
        return V(math.sin(a) * r, y, k * r * (self.frente if k > 0 else 1))

    def suelo(self, r, c=0xFBF8FF, dibujo=True, frente=0.62, n=64):
        """Its polished floor of tiles, its rings of gold and its belly."""
        self.frente = frente
        t = self.acento
        R_ = [0.0, *np.linspace(0.1, 1.0, 15)]
        A = [i / n * TAU for i in range(n)]
        tono = lambda i, j: mezcla(mezcla(c, t, 0.16 + 0.2 * ((i // 4 + j // 2) % 2) * (1 if dibujo else 0.4)), 0x8C86A0, 0.05 * ((i * 7 + j * 3) % 5) / 4)
        for j in range(len(R_) - 1):  # (tile by tile: each its own colour)
            for i in range(n):
                q = [self._P(A[i], r * R_[j]), self._P(A[(i + 1) % n], r * R_[j]), self._P(A[(i + 1) % n], r * R_[j + 1]), self._P(A[i], r * R_[j + 1])]
                self.pon(q if j else [q[0], q[2], q[3]], [(0, 1, 2), (0, 2, 3)] if j else [(0, 1, 2)], tono(i, j), 1.0)
        if dibujo:
            for q in (0.3, 0.94):
                self.malla([[self._P(a, r * q, 0.014) for a in A], [self._P(a, r * q + 0.08, 0.014) for a in A]], ORO, 0.5)
            for i in range(8):  # a flower of its colour
                a = i * TAU / 8
                self.cara([self._P(a, r * 0.05, 0.014), self._P(a + 0.36, r * 0.17, 0.014), self._P(a, r * 0.28, 0.014), self._P(a - 0.36, r * 0.17, 0.014)], mezcla(t, self.hondo, 0.35 + 0.3 * (i % 2)), 0.9)
        for (q0, y0, c0), (q1, y1, c1) in zip(B := [(1, 0, ORO), (1.02, -0.3, MARFIL), (0.96, -0.6, MARFIL2), (0.5, -1.0, MARFIL2), (0.01, -1.05, MARFIL2)], B[1:]):
            self.malla([[self._P(a, r * q0, y0) for a in A[::2]], [self._P(a, r * q1, y1) for a in A[::2]]], np.array([lin(c0), lin(c1)]), 0.6)

    def jardinera(self, r, a0, a1, asiento=True):
        """A curved bed of plants by the door, with a seat along its inner side."""
        A = [rad(a0 + (a1 - a0) * i / 8) for i in range(9)]
        p = lambda a, q, y: self._P(a, r, y) * V(q, 1, q)
        self.malla([[p(a, 0.74, 0) for a in A], [p(a, 0.74, 0.55) for a in A], [p(a, 0.755, 0.58) for a in A], [p(a, 0.765, 0.5) for a in A], [p(a, 0.9, 0.5) for a in A], [p(a, 0.91, 0.55) for a in A], [p(a, 0.91, 0) for a in A]], np.array([lin(MARFIL), lin(ORO2), lin(ORO), lin(0x5A4030), lin(0x5A4030), lin(ORO), lin(MARFIL2)]), 0.8, False)
        for a in (A[0], A[-1]):
            self.cara([p(a, 0.74, 0), p(a, 0.74, 0.55), p(a, 0.91, 0.55), p(a, 0.91, 0)], MARFIL, 0.8)
        for i, a in enumerate(np.linspace(A[0], A[-1], 7)[1:-1]):
            q = p(a, 0.83, 0.5)
            if i % 2:
                self.flores(q, 0.5, (VIOLETA, ROSA)[i // 2 % 2])
            else:
                self.mata(q, 0.85, VERDES, 5)
        if asiento:
            self.malla([[p(a, 0.68, 0) for a in A[1:-1]], [p(a, 0.67, 0.42) for a in A[1:-1]], [p(a, 0.74, 0.44) for a in A[1:-1]]], np.array([lin(MADERA2), lin(mezcla(self.cojin, 0xFFFFFF, 0.15)), lin(self.cojin)]), 0.8, False)
            for a in (A[1], A[-2]):
                self.cara([p(a, 0.68, 0), p(a, 0.67, 0.42), p(a, 0.74, 0.44), p(a, 0.74, 0)], MADERA2, 0.8)

    def portada(self, r, desde=24, hasta=56, arbol=True):
        """What grows at both sides of the door, as in front of every picture of the plates: a bed of plants with its seat, and a tree in its pot."""
        for s in (-1, 1):
            self.jardinera(r, s * desde, s * hasta)
            if arbol:
                q = self._P(rad(s * (hasta + 11)), r * 0.84)
                with self.en(q[0], q[2]):
                    self.torno(0, 0, [(0.42, 0, MARFIL), (0.6, 0.6, MARFIL), (0.64, 0.68, ORO), (0.5, 0.6, 0x5A4030), (0.01, 0.6, 0x5A4030)], MARFIL, 14)
                    self.arbol((0, 0.6, 0), 3.0, 1.25, VERDES, flor=VIOLETA if s > 0 else None)

    def cascara(self, r, alto=7.0, ribs=10, muro=(), puertas=((0, 2.3),), vides=True, techo=True, lampara=True, hueco=0.3, petril=True, panal=False, colgantes=6, portada=True):
        """What closes it: ribs of ivory and gold that rise from its floor to a ring over its middle, pointed arches between them, glass above, and below
        a parapet with plants. `muro`: [(from, to)…] degrees with a wall instead; `puertas`: [(degrees, half width in m)…]."""
        P = lambda a, q, y: self._P(a, r * q, y)
        if portada:
            self.portada(r)
        dif = lambda a, b: abs((a - b + math.pi) % TAU - math.pi)
        puerta = lambda a, m=0.0: any(dif(a, rad(p)) * r < w + m for p, w in puertas)
        enmuro = lambda a: any((a - rad(u)) % TAU <= rad(v - u) + 1e-6 for u, v in muro)
        # its ribs, a door between two
        A = [(i + 0.5) / ribs * TAU for i in range(ribs)]
        for a in A:
            if puerta(a, 0.1):
                continue
            perfil = [P(a, 1.0, 0), P(a, 1.03, alto * 0.42), P(a, 0.84, alto * 0.8), P(a, hueco, alto)]
            self.pala(perfil, [0.62, 0.34, 0.3, 0.2], 0.2, V(-math.sin(a), 0.2, -math.cos(a)), MARFIL, ORO, 10)
        n = 30
        C = [i / n * TAU for i in range(n)]
        self.malla([[P(a, hueco * q, alto + y) for a in C] for q, y in ((1.06, -0.12), (1.1, 0.12), (0.92, 0.12), (0.9, -0.12))], np.array([lin(ORO), lin(ORO2), lin(MARFIL), lin(ORO)]), 0.4)
        S = lambda u, q: curva([P(u, 1.0, 0), P(u, 1.03, alto * 0.42), P(u, 0.84, alto * 0.8), P(u, hueco, alto)], 12)[q]
        for i, a in enumerate(A):  # pointed arches, and their vines
            b = a + TAU / ribs
            m = (a + b) / 2
            self.tubo([S(a, 4), S(a + (m - a) * 0.5, 6), S(m, 7)], 0.06, ORO2, 4, 5, 0.3)
            self.tubo([S(b, 4), S(b + (m - b) * 0.5, 6), S(m, 7)], 0.06, ORO2, 4, 5, 0.3)
            self.tubo([S(m, 7), S(m, 9), S(m, 12)], 0.045, ORO, 3, 4, 0.3)
            if vides and not puerta(m) and i % 2 == 0:
                p = S(a + 0.06, 7)
                self.verde(lambda q: p + V(math.sin(q), 0, math.cos(q)) * 0.35, 2, 0.5, 0.5, 0.0)
                for _ in range(3):
                    self.cuelga(p + V(self.az.uniform(-0.5, 0.5), 0, self.az.uniform(-0.5, 0.5)), self.az.uniform(0.8, 2.2), self.az.choice(VERDES), 0xB4DA3C, 0.24)
        if techo:
            nu = ribs * 2
            tono = mezcla(self.acento, 0xFFFFFF, 0.35)
            for i in range(nu):
                a, b = i / nu * TAU, (i + 1) / nu * TAU
                for q0, q1 in ((7, 10), (10, 12)):
                    self.vidrio.pon([S(a, q0), S(b, q0), S(b, q1), S(a, q1)], [(0, 1, 2), (0, 2, 3)], mezcla(tono, CIAN, 0.4 * ((i * 3 + q0) % 4) / 3), 0.0)
        if panal:  # a honeycomb of mullions instead of plain glass
            for f in range(3):
                for i in range(ribs * 2):
                    a = (i + 0.5 * (f % 2)) / (ribs * 2) * TAU
                    d = TAU / (ribs * 2) / 2
                    if puerta(a, 0.5) or enmuro(a):
                        continue
                    q = 2 + f * 2
                    self.tubo([S(a - d, q + 1), S(a, q), S(a + d, q + 1)], 0.035, ORO2, 3, 2, 0.3)
                    self.tubo([S(a, q), S(a, q - 1)], 0.035, ORO2, 3, 1, 0.3)
        # its edge: parapet with plants, or wall
        m = 72
        for i in range(m):
            a, b = i / m * TAU, (i + 1) / m * TAU
            c = (a + b) / 2
            if puerta(c):
                continue
            if enmuro(c):
                h = alto * 0.42
                self.pon([P(a, 0.985, 0), P(b, 0.985, 0), P(b, 1.0, h), P(a, 1.0, h)], [(0, 1, 2), (0, 2, 3)], np.array([lin(MARFIL2), lin(MARFIL2), lin(self.pared), lin(self.pared)]), 0.6)
                self.pon([P(a, 1.02, 0), P(b, 1.02, 0), P(b, 1.03, h), P(a, 1.03, h)], [(0, 1, 2), (0, 2, 3)], MARFIL2, 0.6)
                for y in (0.12, h):
                    self.pon([P(a, 0.975, y - 0.07), P(b, 0.975, y - 0.07), P(b, 0.975, y + 0.07), P(a, 0.975, y + 0.07)], [(0, 1, 2), (0, 2, 3)], ORO, 0.4)
                if i % 4 == 0:  # pilasters of gold and, between two, a strip of warm light or something that climbs
                    d = (P(a, 0.97, 0) - P(a, 0.985, 0))
                    for y0, y1, c_ in ((0.12, h, ORO2),):
                        w = (P(b, 0.975, 0) - P(a, 0.975, 0)) * 0.14
                        self.pon([P(a, 0.97, y0) - w, P(a, 0.97, y0) + w, P(a, 0.985, y1) + w, P(a, 0.985, y1) - w], [(0, 1, 2), (0, 2, 3)], c_, 0.5)
                elif i % 4 == 2:
                    if i % 8 == 2:
                        w = (P(b, 0.975, 0) - P(a, 0.975, 0)) * 0.3
                        self.pon([P(a, 0.975, h * 0.3) - w, P(a, 0.975, h * 0.3) + w, P(a, 0.98, h * 0.86) + w, P(a, 0.98, h * 0.86) - w], [(0, 1, 2), (0, 2, 3)], np.array([lin(0xFFD890), lin(0xFFD890), lin(0xFFF6DC), lin(0xFFF6DC)]), 0.0)
                    self.mata(P(a, 0.97, h), 0.6, VERDES, 3)
                    for o in (-0.3, 0.25):
                        self.cuelga(P(a + o / r, 0.955, h), self.az.uniform(0.8, 2.0), self.az.choice(VERDES), 0xB4DA3C, 0.26)
            elif petril:
                h = 0.95
                f = [P(a, 0.97, 0), P(a, 0.97, h), P(a, 1.03, h), P(a, 1.03, 0)]
                g = [P(b, 0.97, 0), P(b, 0.97, h), P(b, 1.03, h), P(b, 1.03, 0)]
                self.malla([f, g], np.array([[lin(MARFIL), lin(ORO2), lin(ORO), lin(MARFIL2)]] * 2), 0.6, False)
                if i % 3 == 0:
                    q = P(c, 1.08, 0.55)
                    if i % 2:
                        self.flores(q, 0.55, self.az.choice((VIOLETA, ROSA)))
                    else:
                        self.mata(q, 0.75, VERDES, 3)
                    self.cuelga(P(c, 1.1, 0.5), self.az.uniform(1.0, 2.4), self.az.choice(VERDES), 0xB4DA3C, 0.3)
        if lampara:
            self.tubo([(0, alto, 0), (0, alto - 1.0, 0)], 0.04, ORO, 4, 1)
            self.torno(0, 0, [(r * 0.1, alto - 1.0, ORO), (r * 0.115, alto - 1.1, ORO2), (r * 0.1, alto - 1.18, 0xFFE8B0), (0.01, alto - 1.3, 0xFFFFF4)], 0xFFF6DC, 20, 0.0)
        for i in range(colgantes):  # pots by its edge, inside
            a = (i + 0.5) / colgantes * TAU + 0.3
            if not puerta(a, 1.4) and not enmuro(a):
                with self.en(*(P(a, 0.9, 0)[[0, 2]])):
                    self.maceta(0.38)

    # ── Small things ──────────────────────────────────────────────────────────────────────────────────────────────
    def maceta(self, r=0.35, flor=None):
        self.torno(0, 0, [(r * 0.7, 0, MARFIL), (r, r * 1.3, MARFIL), (r * 1.06, r * 1.4, ORO), (r * 0.8, r * 1.3, 0x5A4030), (0.01, r * 1.3, 0x5A4030)], MARFIL, 10)
        (self.flores if flor or (flor is None and self.az.random() < 0.35) else lambda p, q, _: self.mata(p, q, VERDES, 4))((0, r * 1.5, 0), r * 1.7, self.az.choice((VIOLETA, ROSA)))

    def panel(self, p, a, w, h, glifo=None, inclina=0.0, c=NOCHE, marco=ACERO2, luz=CIAN, doble=False):
        """A screen with its frame, looking to `a` degrees; `inclina`: how much it lies back."""
        d, l = dirs(a)
        u = uni(UP * math.cos(rad(inclina)) - d * math.sin(rad(inclina)))
        nn = np.cross(l, u) if np.cross(l, u) @ d > 0 else np.cross(u, l)
        q = lambda x, y, o=0.0: V(*p) + l * x * w / 2 + u * y * h / 2 + nn * o
        g = min(0.05, h * 0.06)
        E = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        B = [q(x * (1 + 2 * g / w), y * (1 + 2 * g / h), 0) for x, y in E]
        self.pon(B + [b - nn * 0.05 for b in B], [(0, 1, 2), (0, 2, 3), (4, 5, 6), (4, 6, 7)] + [(i, (i + 1) % 4, (i + 1) % 4 + 4) for i in range(4)] + [(i, (i + 1) % 4 + 4, i + 4) for i in range(4)], marco, 0.5)
        self.pon([q(x, y, 0.008) for x, y in E], [(0, 1, 2), (0, 2, 3)], np.array([lin(c), lin(c), mezcla(c, luz, 0.3), mezcla(c, luz, 0.22)]), 0.0)
        e = min(w, h) / 2
        for ps in GLIFOS.get(glifo, ()):
            T = [q(x * e * 2 / w, y * e * 2 / h, 0.016) for x, y in ps]
            for s, t in zip(T, T[1:]):
                n = uni(np.cross(t - s, nn)) * e * 0.035
                self.pon([s - n, s + n, t + n, t - n], [(0, 1, 2), (0, 2, 3)], luz, 0.0)
        return q

    def mesa(self, w=1.8, d=0.9, h=0.78, c=MARFIL, pie=True):
        self.caja((0, h - 0.07, 0), (w, 0.07, d), c)
        self.caja((0, h - 0.1, 0), (w * 1.01, 0.03, d * 1.01), ORO)
        if pie:
            for s in (-1, 1):
                self.caja((s * (w / 2 - 0.22), 0, 0), (0.1, h - 0.1, d * 0.72), ACERO2)

    def mueble(self, w=2.4, d=0.7, h=0.92, c=MARFIL):
        """A workbench with its drawers."""
        self.caja((0, 0.08, 0), (w, h - 0.13, d * 0.94), c)
        self.caja((0, 0, 0), (w * 0.97, 0.1, d * 0.8), GRAFITO)
        self.caja((0, h - 0.05, 0), (w * 1.02, 0.05, d * 1.05), ACERO2)
        n = max(1, round(w / 0.6))
        for i in range(n):
            x = -w / 2 + (i + 0.5) * w / n
            for y in (0.3, 0.62):
                self.caja((x, y, d * 0.48), (w / n * 0.5, 0.025, 0.03), ORO)
            self.caja((x + w / n / 2, 0.1, d * 0.475), (0.012, h - 0.18, 0.01), 0xA8A4B4)

    def silla(self, c=None):
        """It looks to +z."""
        c = self.cojin if c is None else c
        self.torno(0, 0, [(0.26, 0.02, ACERO), (0.05, 0.07, ACERO), (0.04, 0.4, ACERO)], ACERO, 8)
        self.caja((0, 0.4, 0), (0.5, 0.09, 0.48), c)
        self.malla([[V(x, y, -0.23 - (0.06 if y > 0.6 else 0) + 0.05 * abs(x) * 4) for x in (-0.24, 0, 0.24)] for y in (0.46, 0.75, 1.0)], c, 0.7, False)
        self.tubo([(-0.25, 1.0, -0.24), (0, 1.03, -0.29), (0.25, 1.0, -0.24)], 0.02, ORO, 4, 4)

    def cojines(self, r=0.55, c=None, h=0.24):
        c = self.cojin if c is None else c
        self.torno(0, 0, [(0.01, 0, c), (r * 0.9, 0.02, c), (r, h * 0.5, mezcla(c, 0xFFFFFF, 0.12)), (r * 0.85, h, mezcla(c, 0xFFFFFF, 0.25)), (0.01, h * 1.05, mezcla(c, 0xFFFFFF, 0.3))], c, 14)

    def banco(self, w=1.8, c=MADERA):
        self.caja((0, 0.38, 0), (w, 0.08, 0.5), c)
        for s in (-1, 1):
            self.caja((s * w * 0.38, 0, 0), (0.1, 0.38, 0.42), mezcla(c, MADERA2, 0.5))

    def frasco(self, x, y, z, c, h=0.26, r=0.06, forma="bote"):
        p = [(r, y, c), (r, y + h * 0.55, mezcla(c, 0xFFFFFF, 0.25)), (r * 0.4, y + h * 0.75, 0xE8F4FF), (r * 0.45, y + h, ACERO2)] if forma == "bote" else [(r * 1.5, y, c), (r * 0.5, y + h * 0.7, mezcla(c, 0xFFFFFF, 0.3)), (r * 0.5, y + h, 0xE8F4FF)]
        self.torno(x, z, p, c, 7, 0.15)

    def estante(self, w=2.4, h=2.3, d=0.42, niveles=4, cosa=None, c=MARFIL, fondo=True, luz=True):
        """Shelves against a wall, full of `cosa(x, y, i, j)`."""
        for s in (-1, 1):
            self.caja((s * w / 2, 0, 0), (0.07, h, d), c)
            self.caja((s * w / 2, 0, d / 2), (0.08, h, 0.02), ORO)
        if fondo:
            self.pon([(-w / 2, 0, -d / 2), (w / 2, 0, -d / 2), (w / 2, h, -d / 2), (-w / 2, h, -d / 2)], [(0, 1, 2), (0, 2, 3)], mezcla(c, self.hondo, 0.2), 0.7)
        for j in range(niveles + 1):
            y = 0.1 + (h - 0.14) * j / niveles
            self.caja((0, y - 0.03, 0), (w, 0.05, d), c)
            if luz and j:
                self.caja((0, y - 0.06, d * 0.4), (w * 0.94, 0.03, 0.03), 0xFFF2C8, sombra=0.0)
            if cosa and j < niveles:
                n = max(1, round(w / 0.42))
                for i in range(n):
                    cosa(-w / 2 + (i + 0.5) * w / n, y + 0.02, i, j)

    def libros(self, x, y, i, j):
        for k in range(4):
            h = self.az.uniform(0.24, 0.34)
            self.caja((x - 0.15 + k * 0.095, y, 0.02), (0.08, h, 0.24), self.az.choice((0x7A5AB8, 0x2C4A78, 0xE8DCC0, 0xA84A4A, 0x3A7A68, 0xD8A840)))

    def planta(self, x, y, i, j, c=None):
        self.mata((x, y + 0.02, 0), 0.2, VERDES if c is None else c, 2)

    def tanque(self, r=0.8, h=2.6, c=0x6CE030, c2=None, tuberia=2.0, pie=0.5, tapa=ACERO2, burbujas=6):
        """A glass vessel between steel caps, full, its pipe going up."""
        c2 = c2 or mezcla(c, 0xFFFFFF, 0.4)
        self.torno(0, 0, [(r * 1.05, 0, GRAFITO), (r * 1.1, pie * 0.3, ACERO), (r * 1.1, pie, ACERO2), (r * 1.02, pie + 0.06, ORO), (0.01, pie + 0.06, ACERO)], ACERO, 16)
        self.torno(0, 0, [(r * 0.88, pie + 0.06, c), (r * 0.88, pie + h * 0.5, mezcla(c, c2, 0.5)), (r * 0.88, pie + h * 0.86, c2), (0.01, pie + h * 0.87, c2)], c, 16, 0.1)
        self.vidrio.torno(0, 0, [(r, pie), (r, pie + h)], 0xE8FCFF, 16, 0.0)
        self.torno(0, 0, [(r * 1.04, pie + h, ORO), (r * 1.1, pie + h + 0.08, tapa), (r * 1.06, pie + h + 0.3, tapa), (r * 0.5, pie + h + 0.55, ACERO), (r * 0.2, pie + h + 0.6, ACERO)], tapa, 16)
        for i in range(burbujas):
            a = i * 2.4
            self.bola((math.sin(a) * r * 0.9, pie + 0.3 + (h - 0.6) * ((i * 0.37) % 1), math.cos(a) * r * 0.9), 0.05, 0xFFFFFF, c2, 5, 3, 0.0)
        if tuberia:
            self.tubo([(0, pie + h + 0.5, 0), (0, pie + h + 0.5 + tuberia * 0.5, 0), (0, pie + h + 0.6 + tuberia * 0.5, -0.3), (0, pie + h + 0.6 + tuberia * 0.5, -1.0)], r * 0.16, ACERO, 7, 8)

    def control(self, glifos=("grafico",), w=1.0, silla=True, hace="estudiar", arco=0.0, pie=None):
        """A desk of screens, one after another, bent round whoever sits at it (on its +z side)."""
        n = len(glifos)
        for i, g in enumerate(glifos):
            a = (i - (n - 1) / 2) * arco
            R_ = (n * w / max(0.2, rad(arco) * n)) if arco else 0
            x, z = (math.sin(rad(a)) * -R_, R_ - math.cos(rad(a)) * R_) if arco else ((i - (n - 1) / 2) * w * 1.04, 0)
            with self.en(-x if arco else x, z, -a):
                self.mueble(w, 0.75, 0.76)
                self.panel((0, 1.16, -0.18), 0, w * 0.84, 0.52, g, 8)
                self.caja((0, 0.77, 0.16), (w * 0.5, 0.03, 0.18), GRAFITO)
        if silla:
            with self.en(0, 0.95, 180):
                self.silla()
        if hace:
            self.puesto(0, 1.75 if silla else 1.0, 180, hace)

    def microscopio(self):
        self.caja((0, 0, 0), (0.2, 0.04, 0.26), GRAFITO)
        self.tubo([(0, 0.02, -0.1), (0, 0.28, -0.11), (0, 0.36, 0.0)], 0.03, ACERO2, 6, 4)
        self.tubo([(0, 0.14, 0.03), (0, 0.36, 0.0), (0, 0.44, 0.08)], [0.03, 0.04, 0.03], GRAFITO, 6, 4)
        self.caja((0, 0.11, 0.02), (0.14, 0.02, 0.14), ACERO)

    def tubos(self, ps, r=0.12, c=ACERO, aros=True):
        P = [V(*p) for p in ps]
        for a, b in zip(P, P[1:]):
            self.tubo([a, b], r, c, 7, 1)
            self.bola(b, r * 1.12, c, c, 7, 4)
            if aros:
                self.tubo([a + (b - a) * 0.48, a + (b - a) * 0.52], r * 1.35, ORO, 7, 1)

    def farol(self, h=1.1):
        self.caja((0, 0, 0), (0.24, h * 0.55, 0.24), MARFIL2)
        self.caja((0, h * 0.55, 0), (0.2, h * 0.35, 0.2), 0xFFD890, sombra=0.0)
        self.caja((0, h * 0.9, 0), (0.28, h * 0.1, 0.28), ORO)

    def cartel(self, p, a, signo, w=0.8, h=1.9):
        self.estandarte(p, a, w, h, signo)

    def piscina(self, rx=3.0, rz=2.2, c=AGUA, borde=MARFIL, h=0.45):
        o = rz / rx
        n = 30
        if rx > 2:  # big enough to swim in: where, and how high its water is
            self.pozas.append({"x": 0.0, "z": 0.0, "y": h - 0.1, "rx": rx * 0.97, "rz": rz * 0.97, "a": 0.0})
        self.torno(0, 0, [(rx * 0.97, h - 0.12, c), (rx * 0.97, h, borde), (rx * 1.1, h, borde), (rx * 1.12, h - 0.08, ORO), (rx * 1.14, 0, MARFIL2)], borde, n, 0.6, ovalo=o)
        self.torno(0, 0, [(0.01, h - 0.1, 0x8CF0FA), (rx * 0.5, h - 0.1, c), (rx * 0.98, h - 0.1, mezcla(c, AGUA2, 0.4))], c, n, 0.1, ovalo=o)
        for q in (0.35, 0.62):
            self.torno(rx * 0.1, 0, [(rx * q, h - 0.085, BRILLO), (rx * q + 0.05, h - 0.085, BRILLO)], BRILLO, n, 0.0, ovalo=o)

    def rocas(self, x0, x1, z, h, n=7):
        for i in range(n):
            r = self.az.uniform(0.4, 0.75)
            x = x0 + (x1 - x0) * (i + 0.5) / n
            for k in range(max(1, round(h / 0.9))):
                self.bola((x + self.az.uniform(-0.2, 0.2), k * 0.8 + 0.2, z + self.az.uniform(-0.2, 0.2) - k * 0.1), (r, r * 0.8, r * 0.8), 0x7E7A80, 0xCFC8C4, 7, 4)

    def cascada(self, w, h, z, y0=0.35):
        P = [(0, h, z - 0.5), (0, h + 0.05, z), (0, h * 0.5, z + 0.25), (0, y0, z + 0.35)]
        self.cinta(P, w, 0x8CE8FA, V(0, 0.3, 1), 9, 0.0)
        for s in (-0.3, 0.05, 0.34):
            self.cinta([V(*p) + V(s * w, 0.02, 0.04) for p in P], w * 0.1, 0xF4FFFF, V(0, 0.3, 1), 9, 0.0)
        self.bola((0, y0, z + 0.4), (w * 0.6, 0.16, 0.3), 0xFFFFFF, 0xE8FCFF, 8, 3, 0.0)

    def libre(self):
        return self


# ── THE PIECES OF EACH TRADE ───────────────────────────────────────────────────────────────────────────────────────────────────────
def seta(M, x, y, i, j, c=0xE8D8C4):
    for k in range(2):
        q = M.az.uniform(-0.1, 0.1)
        h = M.az.uniform(0.1, 0.18)
        M.torno(x + q + k * 0.16 - 0.08, q, [(0.025, y, 0xFFF8EC), (0.02, y + h, 0xFFF8EC), (0.1, y + h, c), (0.07, y + h + 0.05, mezcla(c, 0xFFFFFF, 0.3)), (0.01, y + h + 0.07, c)], c, 7)


def vasija(M, x, y, i, j, k=1.0):
    h = M.az.uniform(0.2, 0.32) * k
    r = h * M.az.uniform(0.32, 0.42)
    M.torno(x, 0, [(r * 0.6, y, BARRO), (r, y + h * 0.5, 0xF4E8D8), (r * 0.5, y + h * 0.85, BARRO), (r * 0.7, y + h, 0xF4E8D8)], BARRO, 9)


def poroso(M, x, y, i, j):
    """A piece grown from mycelium: a block full of holes."""
    M.caja((x, y, 0), (0.3, 0.2, 0.26), 0xF0E6D0)
    for a, b in ((-0.08, 0.06), (0.08, 0.13), (0.0, 0.1), (-0.09, 0.15)):
        M.torno(x + a, 0, [], 0) if False else M.pon([(x + a + math.cos(q) * 0.035, y + b + math.sin(q) * 0.035, 0.132) for q in np.linspace(0, TAU, 7)[:-1]], [(0, k, k + 1) for k in range(1, 5)], 0x8A7458, 0.3)


def placas(M, x, y, i, j, c=(0xF08CC0, 0x8CE05A)):
    M.torno(x, 0, [(0.12, y, 0xE8F8FF), (0.12, y + 0.05, 0xE8F8FF), (0.1, y + 0.05, c[j % 2]), (0.01, y + 0.06, c[j % 2])], 0xFFFFFF, 9, 0.2)
    M.torno(x, 0, [(0.12, y + 0.14, 0xE8F8FF), (0.12, y + 0.19, 0xE8F8FF), (0.1, y + 0.19, c[j % 2]), (0.01, y + 0.2, c[j % 2])], 0xFFFFFF, 9, 0.2)


def verdura(M, x, y, i, j):
    c = (0x7CC83A, 0xE0402A, 0xF0A030, 0x9AD050)[(i + j) % 4]
    for a in (-0.09, 0.09):
        M.bola((x + a, y + 0.1, 0.05), 0.1, mezcla(c, 0x204010, 0.2), c, 6, 4, 0.5)


def cajon(M, w=1.2, d=0.8, h=0.6, c=(0x7CC83A, 0x9AD050)):
    """A crate of what has been picked."""
    for i in range(3):
        y = h * i / 3
        for s in (-1, 1):
            M.caja((0, y + 0.02, s * d / 2), (w, h / 3 * 0.86, 0.04), mezcla(MADERA, 0xFFFFFF, 0.1 * i))
            M.caja((s * w / 2, y + 0.02, 0), (0.04, h / 3 * 0.86, d), MADERA)
    for i in range(round(w / 0.2)):
        for j in range(round(d / 0.2)):
            k = c[(i * 3 + j) % len(c)]
            M.bola((-w / 2 + 0.1 + i * 0.2, h + M.az.uniform(-0.03, 0.05), -d / 2 + 0.1 + j * 0.2), 0.13, mezcla(k, 0x1E3A10, 0.35), k, 6, 3, 0.6)


def bancal(M, w, d=0.9, h=0.5, fruto=None, alto=0.55):
    """A bed of crops: its leaves and, if it has them, its fruit."""
    M.caja((0, 0, 0), (w, h, d), MARFIL)
    M.caja((0, h, 0), (w * 1.01, 0.05, d * 1.03), ORO)
    M.caja((0, h + 0.04, 0), (w * 0.96, 0.03, d * 0.9), 0x5A4030)
    for i in range(max(2, round(w / 0.5))):
        x = -w / 2 + (i + 0.5) * w / max(2, round(w / 0.5))
        M.mata((x, h + 0.05, M.az.uniform(-0.12, 0.12)), alto, VERDES if i % 4 != 3 else [0x8A4AA0, 0x6A3A88], 3)
        if fruto:
            for k in range(4):
                M.bola((x + M.az.uniform(-0.22, 0.22), h + alto * M.az.uniform(0.4, 1.0), d * 0.3 + M.az.uniform(0, 0.15)), 0.07, mezcla(fruto, 0x400808, 0.2), fruto, 6, 4, 0.2)


def armario(M, w=1.5, d=0.9, h=2.3):
    """A power cabinet, its cables going up."""
    M.caja((0, 0, 0), (w, 0.12, d), GRAFITO)
    M.caja((0, 0.12, 0), (w * 0.97, h, d * 0.97), ACERO2)
    for s in (-1, 1):
        M.caja((s * w * 0.475, 0.12, d * 0.475), (0.06, h, 0.05), ORO)
    M.caja((0, 0.2, d * 0.49), (0.015, h - 0.2, 0.02), 0x8A94A4)
    M.cara([V(x * 0.3, 1.55 + y * 0.3, d * 0.5) for x, y in ((0.1, 1), (-0.5, -0.1), (-0.05, -0.1), (-0.15, -1), (0.5, 0.2), (0.05, 0.2), (0.4, 1))], 0xF8C020, 0.0)
    for i in range(6):
        M.caja((w * 0.24, 0.35 + i * 0.07, d * 0.49), (w * 0.3, 0.03, 0.02), 0x6A7484)
    for k in range(3):
        x = (k - 1) * w * 0.25
        M.tubo([(x, h + 0.1, 0), (x, h + 0.9, 0), (x, h + 1.3, -0.4), (x, h + 1.35, -1.6)], 0.08, 0xF0B020 if k == 1 else GRAFITO, 6, 8)


def solar(M, w=1.1, h=1.9, incl=60.0, y=0.3, pies=True):
    """A solar panel on its trestle."""
    M.panel((0, y + h / 2 * math.sin(rad(incl)), 0), 0, w, h, None, 90 - incl, SOLAR, ACERO2, SOLAR2)
    d = V(0, math.sin(rad(incl)), -math.cos(rad(incl)))
    nn = V(0, math.cos(rad(incl)), math.sin(rad(incl)))
    o = V(0, y + h / 2 * math.sin(rad(incl)), 0) + nn * 0.02
    for i in range(1, 4):
        x = -w / 2 + w * i / 4
        M.pon([o + V(x - 0.008, 0, 0) - d * h / 2, o + V(x + 0.008, 0, 0) - d * h / 2, o + V(x + 0.008, 0, 0) + d * h / 2, o + V(x - 0.008, 0, 0) + d * h / 2], [(0, 1, 2), (0, 2, 3)], 0xDCE6FF, 0.0)
    for i in range(1, 7):
        q = o + d * (-h / 2 + h * i / 7)
        M.pon([q + V(-w / 2, 0, 0) - d * 0.008, q + V(w / 2, 0, 0) - d * 0.008, q + V(w / 2, 0, 0) + d * 0.008, q + V(-w / 2, 0, 0) + d * 0.008], [(0, 1, 2), (0, 2, 3)], 0xDCE6FF, 0.0)
    if pies:
        for s in (-1, 1):
            M.tubo([(s * w * 0.42, 0, 0.3), o + V(s * w * 0.42, 0, 0) - nn * 0.06], 0.03, ACERO, 5, 1)
            M.tubo([(s * w * 0.42, 0, -0.6), o + V(s * w * 0.42, 0, 0) + d * h * 0.3 - nn * 0.06], 0.03, ACERO, 5, 1)


def herramientas(M, w=2.6):
    """A wall board with its tools."""
    M.caja((0, 1.0, 0), (w, 1.3, 0.05), 0x9AA4B2)
    for i in range(round(w / 0.28)):
        x = -w / 2 + 0.2 + i * 0.28
        h = M.az.uniform(0.3, 0.55)
        y = 1.15 + 0.62 * (i % 2)
        M.caja((x, y, 0.05), (0.05, h * 0.75, 0.04), ACERO2 if i % 3 else ORO)
        M.caja((x, y + h * 0.7, 0.05), (0.13, 0.1, 0.05), GRAFITO)


def horno(M, r=1.9, h=4.0):
    """A kiln: a bottle of pale brick with its drawn bands and its mouth of fire."""
    P = [(r, 0), (r * 1.02, h * 0.28), (r * 0.92, h * 0.48), (r * 0.6, h * 0.7), (r * 0.34, h * 0.84), (r * 0.36, h)]
    M.torno(0, 0, [(a, b, TEJA if i % 2 else 0xE0B89C) for i, (a, b) in enumerate(P)], TEJA, 20)
    M.torno(0, 0, [(r * 0.3, h, 0x4A2A20), (0.01, h, 0x4A2A20)], TEJA, 12)
    for y, q in ((h * 0.3, 1.035), (h * 0.46, 0.965)):  # a zigzag between two bands
        n = 20
        Z = [V(math.sin(i / n * TAU) * r * q, y + (0.12 if i % 2 else -0.12), math.cos(i / n * TAU) * r * q) for i in range(n + 1)]
        for a, b in zip(Z, Z[1:]):
            M.tubo([a, b], 0.035, 0xF8ECDC, 4, 1)
    A = [(math.cos(q) * 0.72, 0.5 + math.sin(q) * 0.85) for q in np.linspace(0, math.pi, 11)]
    M.cara([V(x, y, r * 1.06) for x, y in A] , 0xFF8A20, 0.0)
    M.cara([V(x * 0.62, 0.5 + (y - 0.5) * 0.6, r * 1.075) for x, y in A], 0xFFE070, 0.0)
    for (a, b), (c, d) in zip(A, A[1:]):
        M.tubo([(a * 1.12, 0.5 + (b - 0.5) * 1.12, r * 1.02), (c * 1.12, 0.5 + (d - 0.5) * 1.12, r * 1.02)], 0.13, 0xB87A5C, 5, 1)
    M.caja((0, 0, r * 1.05), (1.9, 0.48, 0.7), 0xD8B094)


def prensa(M):
    """The press and the metal it lets fall, white hot, in its mould."""
    for s in (-1, 1):
        M.caja((s * 1.9, 0, 0), (0.7, 5.0, 1.2), GRAFITO)
        M.caja((s * 1.9, 0, 0.62), (0.3, 5.0, 0.06), ORO)
    M.caja((0, 4.2, 0), (4.6, 1.0, 1.5), ACERO)
    M.caja((0, 2.9, 0), (2.2, 1.3, 1.3), GRAFITO)
    M.caja((0, 2.65, 0), (1.5, 0.3, 1.0), ACERO2)
    M.torno(0, 0, [(0.16, 2.7, 0xFFF6C0), (0.2, 1.6, 0xFFD050), (0.34, 0.95, 0xFF9A20)], 0xFFD050, 10, 0.0)
    M.caja((0, 0, 0), (2.8, 0.8, 1.9), GRAFITO)
    M.caja((0, 0.8, 0), (2.3, 0.1, 1.5), 0xFF8A18, sombra=0.0)
    M.caja((0, 0.86, 0), (1.3, 0.08, 0.9), 0xFFE890, sombra=0.0)
    for i in range(22):
        a, k = i * 2.4, M.az.uniform(0.3, 1.3)
        M.bola((math.sin(a) * k, 0.95 + M.az.uniform(0, 0.9) * (1.4 - k), math.cos(a) * k), 0.035, 0xFFE070, 0xFFFFFF, 4, 2, 0.0)


def brazo(M, c=0xF0A820):
    """A robot arm, over its foot, reaching to +z."""
    M.torno(0, 0, [(0.5, 0, GRAFITO), (0.46, 0.35, GRAFITO), (0.34, 0.6, c), (0.01, 0.62, c)], c, 12)
    J = [(0, 0.6, 0), (0, 1.9, -0.45), (0, 2.5, 0.9), (0, 1.7, 1.7)]
    for a, b, r in zip(J, J[1:], (0.22, 0.17, 0.11)):
        M.tubo([a, b], [r, r * 0.8], c, 7, 2)
        M.bola(b, r * 1.25, GRAFITO, ACERO, 8, 5)
    for s in (-1, 1):
        M.tubo([(0, 1.7, 1.7), (s * 0.16, 1.5, 1.85), (s * 0.08, 1.3, 1.95)], 0.035, ACERO, 4, 3)


def pieza(M, r=0.35, h=0.3, dientes=True, c=ACERO):
    """A turned piece, or a gear."""
    n = 24
    A = [r * (1.0 if not dientes or i % 4 < 2 else 0.82) for i in range(n)]
    P = lambda k, y: [V(math.sin(i / n * TAU) * A[i] * k, y, math.cos(i / n * TAU) * A[i] * k) for i in range(n)]
    M.malla([P(1, 0), P(1, h), P(0.45, h), P(0.45, 0.02)], np.array([lin(c), lin(ACERO2), lin(ACERO2), lin(GRAFITO)]), 0.8)


def captador(M, r=1.7, h=3.6):
    """A cup that takes the water of the clouds: its solar lid, threads of water down to its neck."""
    M.torno(0, 0, [(0.5, 0, MARFIL), (0.2, 0.3, ACERO2), (0.14, h * 0.4, ACERO2), (0.2, h * 0.5, ORO)], ACERO2, 12)
    n = 20
    M.torno(0, 0, [(0.01, h * 1.16, SOLAR2), (r * 0.5, h * 1.11, SOLAR), (r, h, SOLAR2)], SOLAR, n, 0.2)
    M.torno(0, 0, [(r, h - 0.06, ORO2), (r * 1.04, h, ORO), (r, h + 0.06, ORO2)], ORO, n, 0.3)
    for i in range(8):
        d, _ = dirs(i * 45)
        M.tubo([UP * h * 1.17, d * r * 0.5 + UP * h * 1.12, d * r + UP * (h + 0.02)], 0.03, ORO2, 3, 3, 0.2)
    for i in range(n):
        a = i / n * TAU
        d = V(math.sin(a), 0, math.cos(a))
        M.cinta([d * r * 0.95 + UP * (h - 0.05), d * r * 0.5 + UP * h * 0.72, d * 0.2 + UP * h * 0.5], 0.05, 0xD8F8FF if i % 2 else 0x9CE4FA, d, 4, 0.0)


def telescopio(M):
    M.torno(0, 0, [(0.55, 0, MARFIL), (0.3, 0.25, GRAFITO), (0.2, 1.3, GRAFITO), (0.3, 1.45, ORO)], GRAFITO, 12)
    a, b = V(0, 1.1, 1.0), V(0, 2.9, -1.7)
    M.tubo([a, a * 0.55 + b * 0.45], [0.16, 0.24], MARFIL, 12, 1)
    M.tubo([a * 0.55 + b * 0.45, b], [0.3, 0.38], MARFIL, 14, 1)
    for t in (0.0, 0.42, 0.7, 0.98):
        q = a * (1 - t) + b * t
        M.tubo([q, q + (b - a) * 0.03], 0.2 if t < 0.1 else 0.29 if t < 0.5 else 0.4, ORO, 14, 1)
    M.bola(b + (b - a) * 0.02, 0.33, 0x2C70A8, 0x9CE4FA, 10, 4, 0.0)


def tunel(M, L=4.6, r=1.05):
    """The wind tunnel: a glass tube between golden rings, and the air seen in it."""
    y = r + 0.55
    P = lambda x, a, k: V(x, y + math.cos(a) * r * k, math.sin(a) * r * k)
    n = 20
    for x in (-L / 2, 0, L / 2):
        M.malla([[P(x + e, i / n * TAU, k) for i in range(n)] for e, k in ((-0.12, 1.02), (-0.08, 1.14), (0.08, 1.14), (0.12, 1.02))], ORO, 0.4)
    M.vidrio.malla([[P(x, i / n * TAU, 1.0) for i in range(n)] for x in (-L / 2, L / 2)], 0xBCEBFF, 0.0)
    for k in range(7):
        h = (k - 3) * r * 0.24
        ps = [(x, y + h * (1 - 0.5 * math.exp(-((x - 0.3) ** 2))) + 0.12 * math.sin(x * 2 + k), 0.25 * math.sin(x * 1.3 + k * 2)) for x in np.linspace(-L / 2, L / 2, 7)]
        M.tubo(ps, 0.025, VIVA2 if k % 2 else VIVA, 3, 16, 0.0)
    for q in (1.0, 0.66, 0.34):
        M.tubo([(1.0 + math.cos(a) * 0.6 * q * (1 - a / 14), y + math.sin(a) * 0.6 * q * (1 - a / 14), 0) for a in np.linspace(0, 5.4, 12)], 0.03, 0xFFFFFF, 3, 16, 0.0)
    for s in (-1, 1):
        M.caja((s * L * 0.34, 0, 0), (0.35, 0.6, 1.5), MARFIL)
        M.caja((s * L * 0.34, 0.55, 0), (0.4, 0.06, 1.6), ORO)


def cristal(M, c, r=0.25, n=6):
    """A mineral: points of crystal from one foot."""
    for i in range(n):
        a = i * 2.4
        k = 0 if i == 0 else r * 0.55
        h = r * M.az.uniform(1.0, 2.0) * (1.4 if i == 0 else 1)
        o = V(math.sin(a) * k, 0, math.cos(a) * k)
        t = o * 1.9 + UP * h
        M.tubo([o, o + (t - o) * 0.75, t], [r * 0.3, r * 0.26, 0.005], c, 6, 2, 0.3, mezcla(c, 0xFFFFFF, 0.5))


def cama(M, w=1.9, l=2.2, c=None):
    """Its head at −z."""
    c = M.cojin if c is None else c
    M.caja((0, 0, 0), (w, 0.3, l), MARFIL)
    M.caja((0, 0.28, 0), (w * 1.02, 0.05, l * 1.01), ORO)
    M.caja((0, 0.32, 0.02), (w * 0.95, 0.26, l * 0.95), CREMA)
    M.caja((0, 0.57, l * 0.2), (w * 1.0, 0.05, l * 0.34), c)
    for s in (-1, 1):
        M.bola((s * w * 0.23, 0.68, -l * 0.36), (w * 0.2, 0.13, 0.22), 0xE8E0F0, 0xFFFFFF, 8, 4)
        M.bola((s * w * 0.14, 0.7, -l * 0.25), (w * 0.14, 0.12, 0.14), c, mezcla(c, 0xFFFFFF, 0.3), 8, 4)
    A = [V(math.cos(q) * w * 0.55, 0.3 + math.sin(q) * 1.15, -l / 2) for q in np.linspace(0, math.pi, 11)]
    M.cara(A, LILA3, 0.5)
    for a, b in zip(A, A[1:]):
        M.tubo([a, b], 0.05, ORO2, 5, 1)


def sofa(M, w=2.2, c=CREMA):
    """It looks to +z."""
    M.caja((0, 0.05, 0), (w, 0.36, 0.85), c)
    for s in (-1, 1):
        M.bola((s * w * 0.48, 0.4, 0), (0.16, 0.3, 0.45), c, 0xFFFFFF, 8, 5)
    M.bola((0, 0.55, -0.36), (w * 0.5, 0.42, 0.2), c, 0xFFFFFF, 12, 5)
    for i, k in enumerate((M.cojin, 0xFFFFFF, M.hondo)):
        M.bola(((i - 1) * w * 0.28, 0.58, -0.08), (0.24, 0.2, 0.1), k, mezcla(k, 0xFFFFFF, 0.3), 7, 4)


def ring(M, r=3.6):
    """The ring: a round platform, its posts of wood and its three ropes."""
    M.torno(0, 0, [(0.01, 0.5, 0xF6EEDC), (r * 0.4, 0.5, 0xE8D8B8), (r * 0.42, 0.505, ORO), (r * 0.7, 0.5, 0xF6EEDC), (r, 0.5, 0xEADCC0), (r * 1.06, 0.44, ORO), (r * 1.1, 0.2, 0xCFC4B8), (r * 1.22, 0.2, 0xE8DECE), (r * 1.24, 0, 0xCFC4B8)], 0xF6EEDC, 32)
    n = 8
    P = [V(math.sin((i + 0.5) / n * TAU) * r * 0.97, 0.5, math.cos((i + 0.5) / n * TAU) * r * 0.97) for i in range(n)]
    for i, p in enumerate(P):
        M.caja(p, (0.2, 1.35, 0.2), MADERA2, (i + 0.5) / n * TAU)
        M.caja(p + UP * 1.35, (0.24, 0.08, 0.24), ORO, (i + 0.5) / n * TAU)
        if i != n - 1:  # the way in, in front
            for y in (0.45, 0.82, 1.18):
                M.tubo([p + UP * y, (p + P[(i + 1) % n]) / 2 + UP * (y - 0.03), P[(i + 1) % n] + UP * y], 0.03, 0xC8382C, 5, 4, 0.5)


def pesas(M, w=2.2):
    """A rack: its uprights, the bar loaded, plates on its back."""
    for s in (-1, 1):
        for z in (-0.5, 0.5):
            M.caja((s * w * 0.42, 0, z), (0.09, 2.5, 0.09), 0x1E222A)
        M.caja((s * w * 0.42, 2.42, 0), (0.09, 0.09, 1.1), 0x1E222A)
        for y in (0.6, 1.0, 1.4):
            M.tubo([(s * w * 0.42 + s * 0.05, y, -0.5), (s * w * 0.42 + s * 0.3, y, -0.5)], 0.2, 0x2A2E38, 12, 1)
            M.cara([V(s * w * 0.42 + s * 0.305, y + math.sin(q) * 0.2, -0.5 + math.cos(q) * 0.2) for q in np.linspace(0, TAU, 13)[:-1]], 0x3A4250, 0.5)
    M.caja((0, 2.42, -0.5), (w * 0.9, 0.09, 0.09), 0x1E222A)
    M.tubo([(-w * 0.68, 1.15, 0.58), (w * 0.68, 1.15, 0.58)], 0.025, ACERO2, 6, 1)
    for s in (-1, 1):
        for k, r in ((0.55, 0.24), (0.6, 0.24), (0.645, 0.17)):
            M.tubo([(s * w * (k - 0.01), 1.15, 0.58), (s * w * (k + 0.01), 1.15, 0.58)], r, 0x1E222A if r > 0.2 else ORO, 14, 1)
            M.cara([V(s * w * (k + 0.011), 1.15 + math.sin(q) * r, 0.58 + math.cos(q) * r) for q in np.linspace(0, TAU, 15)[:-1]], 0x2C323E if r > 0.2 else ORO2, 0.5)


def mancuernas(M, w=2.0):
    M.caja((0, 0.3, 0), (w, 0.06, 0.4), 0x1E222A)
    M.caja((0, 0.75, -0.12), (w, 0.06, 0.34), 0x1E222A)
    for s in (-1, 1):
        M.caja((s * w * 0.45, 0, -0.05), (0.08, 0.8, 0.45), 0x1E222A)
    for y, z in ((0.44, 0), (0.88, -0.12)):
        for i in range(round(w / 0.3)):
            x = -w / 2 + 0.2 + i * 0.3
            M.tubo([(x, y, z - 0.14), (x, y, z + 0.14)], 0.02, ACERO2, 5, 1)
            for s in (-1, 1):
                M.bola((x, y, z + s * 0.13), (0.075, 0.075, 0.05), 0x1E222A, 0x4A5262, 8, 4)


def rocodromo(M, w=3.6, h=4.2):
    """A climbing wall, leaning out, with its holds."""
    M.malla([[V(x * w / 2, y * h, 0.25 * math.sin(y * 3 + x * 2) + (0.5 * (y - 0.6) if y > 0.6 else 0)) for x in np.linspace(-1, 1, 7)] for y in np.linspace(0, 1, 7)], np.array([mezcla(0xE8DCC8, 0xC8BCA8, k) for k in np.linspace(0, 1, 7)]), 0.8, False)
    for i in range(30):
        x, y = M.az.uniform(-0.92, 0.92), M.az.uniform(0.08, 0.95)
        z = 0.25 * math.sin(y * 3 + x * 2) + (0.5 * (y - 0.6) if y > 0.6 else 0)
        M.bola((x * w / 2, y * h, z + 0.06), (0.11, 0.08, 0.09), M.az.choice((0xE85A4A, 0x4A9AE0, 0xF0B840, 0x6AC06A, 0xB070D8)), None, 6, 3, 0.3)


def gradas(M, r0, niveles=3, a0=-120, a1=120, paso=1.0, alto=0.45, cojines=True, n=28):
    """Steps to sit on, round what is looked at, from `a0` to `a1` degrees (0: behind, −z)."""
    A = [rad(180 + a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    P = lambda a, r, y: V(math.sin(a) * r, y, math.cos(a) * r)
    for k in range(niveles):
        r, y = r0 + k * paso, (k + 1) * alto
        M.malla([[P(a, r, y - alto) for a in A], [P(a, r, y) for a in A], [P(a, r + paso, y) for a in A]], np.array([lin(MARFIL2), lin(ORO2), lin(MARFIL)]), 0.7, False)
        if cojines:
            for i in range(2, n - 1, 3):
                if (i + k) % 2:
                    q = P((A[i] + A[i + 1]) / 2, r + paso * 0.5, y)
                    with M.en(q[0], q[2], 0, y):
                        M.cojines(0.34, (M.cojin, mezcla(M.hondo, 0xFFFFFF, 0.3))[(i // 3) % 2], 0.14)
    y, r = niveles * alto, r0 + niveles * paso
    M.malla([[P(a, r, 0) for a in A], [P(a, r, y + 0.5) for a in A], [P(a, r - 0.12, y + 0.5) for a in A], [P(a, r - 0.12, y) for a in A]], np.array([lin(MARFIL2), lin(ORO), lin(ORO2), lin(MARFIL)]), 0.7, False)
    for i in (0, n):
        for k in range(niveles):
            M.cara([P(A[i], r0 + k * paso, 0), P(A[i], r0 + k * paso, (k + 1) * alto), P(A[i], r0 + niveles * paso, (k + 1) * alto), P(A[i], r0 + niveles * paso, 0)], MARFIL2, 0.7)


def helice(M, h=6.0, r=0.9):
    """Two ribbons of light going up round each other, from their rings in the floor."""
    for q in (r * 3.2, r * 2.5, r * 1.8):
        y = 0.16 * (r * 3.4 - q) / r
        M.torno(0, 0, [(q, 0, MARFIL2), (q, y, ORO2), (q - r * 0.65, y, MARFIL)], MARFIL, 30)
    M.torno(0, 0, [(r * 1.15, 0.38, 0xFFFFFF), (0.01, 0.4, 0xE8D8FF)], 0xFFFFFF, 20, 0.0)
    for f, c in ((0, 0xD8B8FF), (math.pi, 0x9CE8FF)):
        ts = np.linspace(0, 1, 26)
        P = [V(math.sin(t * 8 + f) * r * (0.5 + 0.7 * math.sin(math.pi * t) + 0.3 * t), 0.4 + h * t, math.cos(t * 8 + f) * r * (0.5 + 0.7 * math.sin(math.pi * t) + 0.3 * t)) for t in ts]
        M.malla([[p - UP * 0.28, p + UP * 0.28] for p in P], np.array([mezcla(c, 0xFFFFFF, 0.5 * abs(math.sin(t * 9))) for t in ts]), 0.0, False)
        M.tubo([p + UP * 0.28 for p in P[::2]], 0.04, ORO2, 3, 26, 0.0)
    M.vidrio.torno(0, 0, [(0.34, 0.4), (0.34, 0.4 + h)], 0xFFFFFF, 10, 0.0)


def camilla(M, arco=True):
    """A bed for the sick, in its shell, with the arch that looks inside."""
    M.torno(0, 0, [(0.62, 0, MARFIL2), (0.45, 0.25, MARFIL2), (0.55, 0.5, MARFIL)], MARFIL, 18, ovalo=1.9)
    M.torno(0, 0, [(0.62, 0.5, MARFIL), (0.72, 0.62, ORO2), (0.68, 0.64, ORO), (0.6, 0.58, CREMA), (0.01, 0.6, 0xFFFFFF)], MARFIL, 20, ovalo=1.75)
    M.bola((0, 0.7, -0.85), (0.3, 0.1, 0.2), 0xE8E0F0, 0xFFFFFF, 8, 4)
    M.caja((0, 0.6, 0.45), (0.95, 0.05, 1.0), M.cojin)
    if arco:
        A = [V(math.cos(q) * 1.15, 0.2 + math.sin(q) * 2.0, -0.35) for q in np.linspace(-0.1, math.pi + 0.1, 15)]
        M.malla([[p + V(0, 0, -0.35) for p in A], [p * V(1.1, 1.06, 1) + V(0, 0, 0) for p in A], [p + V(0, 0, 0.35) for p in A]], np.array([lin(ORO), lin(MARFIL), lin(ORO)]), 0.5, False)
        for s in (-1, 1):
            M.tubo([p * V(1.02, 1.01, 1) + V(0, 0, s * 0.35) for p in A], 0.04, ORO2, 4, 14)


def cuna(M):
    for s in (-1, 1):
        A = [V(math.cos(q) * 0.42, 0.28 + math.sin(q) * 0.75, s * 0.32) for q in np.linspace(0, math.pi, 9)]
        M.tubo(A, 0.03, ORO2, 4, 9)
        M.tubo([(s * 0.42, 0.28, -0.32), (s * 0.42, 0.28, 0.32)], 0.03, ORO2, 4, 1)
    M.caja((0, 0.3, 0), (0.78, 0.3, 0.6), MARFIL)
    M.bola((0, 0.62, 0.05), (0.33, 0.1, 0.24), M.hondo, LILA3, 8, 4)
    M.bola((0, 0.66, -0.16), (0.12, 0.07, 0.08), 0xFFFFFF, None, 6, 3)
    M.bola((0, 1.45, 0), 0.1, 0xFFE8A8, 0xFFFFFF, 6, 4, 0.0)


def nido(M, r=1.9, h=2.7):
    """A burrow of wood with a bed of cushions inside, for who sleeps curled up. It opens to +z."""
    n = 12
    A = np.linspace(rad(50), rad(310), n + 1)
    f = lambda a, q, y: V(math.sin(a) * r * q, y, math.cos(a) * r * q)
    M.malla([[f(a, 1.0, 0) for a in A], [f(a, 1.08, h * 0.45) for a in A], [f(a, 0.8, h * 0.85) for a in A], [f(a, 0.05, h * 1.02) for a in A]], np.array([lin(0x7A5638), lin(0xA87C50), lin(0xB88C5C), lin(0xC89C68)]), 0.9, False)
    a0, a1 = A[0], A[-1]
    B = [f(a0, 1.0, 0), f(a0, 1.06, h * 0.45), f(a0, 0.7, h * 0.88), V(0, h * 1.05, r * 0.1), f(a1, 0.7, h * 0.88), f(a1, 1.06, h * 0.45), f(a1, 1.0, 0)]
    M.tubo(B, 0.13, MADERA, 6, 16, 0.8, MADERA2, 0.1)
    M.torno(0, 0, [(r * 0.86, 0, M.cojin), (r * 0.9, 0.3, mezcla(M.cojin, 0xFFFFFF, 0.15)), (r * 0.6, 0.38, LILA3), (0.01, 0.34, 0xFFFFFF)], M.cojin, 16)
    for i in range(5):
        a = rad(90 + i * 45)
        M.bola(f(a, 0.68, 0.5), (0.4, 0.26, 0.26), M.cojin if i % 2 else LILA3, 0xFFFFFF, 8, 4)
    M.bola((0, h * 0.72, -r * 0.1), (0.14, 0.2, 0.14), 0xFFC860, 0xFFF4C8, 6, 4, 0.0)
    for i in range(6):
        p = f(rad(70 + i * 44), 0.95, h * 0.72)
        M.mata(p, 0.55, VERDES, 3)


def holo(M, r=1.2, y=0.8, glifo="isla"):
    """A round table and, over it, its map of light."""
    M.torno(0, 0, [(r * 0.35, 0, MARFIL2), (r * 0.3, y * 0.5, MARFIL), (r * 0.8, y * 0.86, MARFIL), (r * 1.02, y * 0.93, ORO), (r, y, ORO2), (r * 0.9, y, 0x1A5A7A), (0.01, y, 0x3CB0D0)], MARFIL, 28)
    for q in (0.35, 0.6, 0.82):
        M.torno(0, 0, [(r * q, y + 0.01, CIAN), (r * q + 0.02, y + 0.01, CIAN)], CIAN, 28, 0.0)
    if glifo:
        for k in (0, 90):
            d, l = dirs(k)
            for ps in GLIFOS[glifo]:
                M.tubo([l * x * r * 0.55 + UP * (y + 0.75 + b * 0.6) for x, b in ps], 0.018, CIAN, 3, len(ps) * 2, 0.0)


# ── THE ROOMS, each with its door to +z ───────────────────────────────────────────────────────────────────────────────────────────
# ── Centro de alimentación
def policultivo(M):
    M.suelo(11)
    M.cascara(11, alto=10, ribs=12, colgantes=0)
    # terraces of crops that go up round a walk, as in the plate, and the lift of glass
    for k, (r, y, a0, a1) in enumerate(((8.9, 0, 100, 260), (9.5, 3.0, 110, 205), (9.5, 5.4, 150, 255))):
        n = 11
        if y:
            A = [rad(a0 + (a1 - a0) * i / 24) for i in range(25)]
            for q0, q1, c in ((r + 0.9, r - 1.5, MARFIL), (r - 1.5, r - 1.5, ORO2)):
                M.malla([[V(math.sin(a) * q, yy, math.cos(a) * q) for a in A] for q, yy in ((q0, y - 0.25), (q1, y - 0.3), (q1, y))], c, 0.8, False)
        for i in range(n):
            a = a0 + (a1 - a0) * (i + 0.5) / n
            d, _ = dirs(a)
            with M.en(d[0] * r, d[2] * r, a + 180, y):
                bancal(M, r * rad((a1 - a0) / n) * 0.96, 1.0, 0.5, (0xE83828, None, 0xF0A020, None, 0xE83828)[(i + k) % 5])
                if y and i % 2:
                    M.cuelga((0, 0.4, 0.6), 1.5, VERDES[0], 0xB4DA3C, 0.3)
    M.ascensor(6.3, -3.2, 0, 8.4, 0.9)
    for s, f in ((-1, 0xE83828), (1, None)):
        with M.en(s * 4.2, 1.5, -s * 90):
            bancal(M, 3.2, 1.0, 0.5, f)
    with M.en(0, -2.2):
        bancal(M, 2.6, 1.2, 0.45, None, 0.8)
    M.puesto(-2.6, 1.2, -90, "trabajar")
    M.puesto(1.5, -5.9, 180, "trabajar")
    M.puesto(-4.2, -5.0, 220, "trabajar")
    M.puesto(0.8, 0.4, 30, "charlar")


def hongos(M):
    M.suelo(9)
    M.cascara(9, alto=6.5, muro=((110, 250),))
    for i, c in enumerate((0xE8D8C4, 0xC8906A, 0xB0A0C4)):
        d, _ = dirs(232 - i * 21)
        with M.en(d[0] * 8.2, d[2] * 8.2, 52 - i * 21):
            M.estante(2.7, 2.7, 0.6, 4, lambda x, y, i, j, c=c: seta(M, x, y, i, j, c))
    for i in range(3):
        d, _ = dirs(165 - i * 24)
        with M.en(d[0] * 7.2, d[2] * 7.2):
            M.tanque(0.95, 2.9, 0x50C81C, 0xC4F46A, 1.4)
    with M.en(0.6, -1.6):
        M.mueble(3.6, 0.9)
        for x, c in ((-1.3, 0x7CE03A), (-1.0, 0xB0F05A), (1.2, 0x7CE03A), (1.45, 0x50B820)):
            M.frasco(x, 0.92, 0.0, c, 0.3, 0.08, "matraz")
        with M.en(-0.4, 0.05, 0, 0.92):
            M.microscopio()
        M.panel((0.45, 1.22, -0.1), 0, 0.7, 0.48, "celula", 8)
    M.puesto(0.3, -0.4, 180, "trabajar")
    M.puesto(-4.9, -3.6, 232, "trabajar")
    with M.en(4.6, 2.2, -60):
        M.control(("hoja", "grafico"), 1.0)


def carne(M):
    M.suelo(9)
    M.cascara(9, alto=6.5, muro=((115, 245),))
    for i in range(4):
        d, _ = dirs(222 - i * 22)
        with M.en(d[0] * 6.9, d[2] * 6.9):
            M.tanque(0.95, 1.9, 0xE85A70, 0xFFC0C8, 1.4, 0.9)
            M.bola((0, 1.75, 0), (0.62, 0.5, 0.62), 0xC8243C, 0xF08090, 8, 5, 0.1)
    M.tubos([(-5.4, 4.5, -5.2), (-2, 4.5, -7.2), (2, 4.5, -7.2), (5.4, 4.5, -5.2)], 0.14)
    with M.en(-2.3, -1.0, 15):
        M.control(("celula", "grafico"), 1.1)
    with M.en(2.6, -1.0, -10):
        M.mueble(2.6, 0.9)
        M.caja((0, 0.94, 0), (1.1, 0.05, 0.6), ACERO2)
        M.bola((0, 1.05, 0), (0.4, 0.13, 0.22), 0xC83048, 0xF0909C, 9, 4, 0.3)
        for a, b in ((-0.2, 0.05), (0.05, -0.05), (0.2, 0.06)):
            M.bola((a, 1.16, b), (0.1, 0.02, 0.03), 0xFFF0EC, None, 5, 2, 0.1)
        M.vidrio.caja((0, 0.97, 0), (1.1, 0.4, 0.6), 0xE8FCFF, sombra=0.0)
    M.puesto(2.4, 0.3, 170, "trabajar")
    M.puesto(0.4, -4.6, 180, "mirar")


def cosecha(M):
    M.suelo(10)
    M.cascara(10, alto=7, muro=((120, 240),))
    for i in range(3):  # cold stores with their glass doors
        with M.en(-3.9 + i * 1.75, -7.9 - (0.35 if i == 2 else 0), 12 - i * 6):
            M.estante(1.6, 2.5, 0.7, 4, lambda x, y, i, j: verdura(M, x, y, i, j), ACERO2)
            M.vidrio.pon([(-0.8, 0.1, 0.4), (0.8, 0.1, 0.4), (0.8, 2.5, 0.4), (-0.8, 2.5, 0.4)], [(0, 1, 2), (0, 2, 3)], 0xBCEBFF, 0.0)
            M.caja((0, 2.5, 0), (1.72, 0.45, 0.85), MARFIL)
    with M.en(4.2, -5.6):  # the digester of what is left over
        M.torno(0, 0, [(1.5, 0, GRAFITO), (1.55, 0.4, ACERO2), (1.6, 2.6, ACERO2), (1.62, 2.7, ORO), (1.5, 2.9, ORO2), (1.1, 3.6, ACERO2), (0.4, 4.0, ORO), (0.3, 4.4, ACERO)], ACERO2, 22)
        M.pon([(x * 0.6, 1.2 + y * 0.9, 1.62) for x, y in ((-1, 0), (1, 0), (1, 1), (-1, 1))], [(0, 1, 2), (0, 2, 3)], np.array([lin(0x50C81C)] * 2 + [lin(0xD0FF7A)] * 2), 0.0)
        M.tubo([(0, 4.3, 0), (0, 5.2, 0), (-1.5, 5.4, -0.5), (-4, 5.4, -1)], 0.24, ACERO, 8, 10)
    for x, z, c in ((-4.6, -1.6, (0x7CC83A, 0x9AD050)), (-4.6, -0.2, (0xE03828, 0xF05838)), (-3.1, -1.6, (0xE03828, 0x7CC83A)), (-3.1, -0.2, (0x9AD050, 0xF0B030)), (-5.2, 2.2, (0xF0A030, 0xF0C850)), (-3.8, 2.4, (0x8A4AA0, 0x7CC83A))):
        with M.en(x, z):
            cajon(M, 1.25, 1.0, 0.75, c)
    with M.en(3.4, 1.0, -30):  # the cart that takes it round
        M.caja((0, 0.3, 0), (1.1, 0.7, 1.7), MARFIL)
        M.caja((0, 0.35, 0), (1.16, 0.12, 1.76), ORO)
        M.caja((0, 1.0, -0.3), (0.9, 0.45, 0.9), GRAFITO)
        for s in (-1, 1):
            for z in (-0.55, 0.55):
                M.tubo([(s * 0.46, 0.2, z), (s * 0.6, 0.2, z)], 0.2, 0x20242C, 10, 1)
        M.panel((0, 1.2, 0.17), 0, 0.5, 0.3, "hoja", 10)
    M.puesto(-1.9, -0.9, -90, "trabajar")
    M.puesto(3.0, -2.6, 155, "trabajar")
    M.puesto(-1.6, -5.8, 185, "mirar")


# ── Huerto solar
def conversion(M):
    M.suelo(10)
    M.cascara(10, alto=7.5, ribs=14, panal=True)
    with M.en(0, -3.6):
        M.control(("onda", "sol", "grafico", "torre", "red"), 1.25, arco=17)
    for s in (-1, 1):
        with M.en(s * 5.2, 0.6, -s * 70):
            M.control(("grafico", "sol"), 1.1)
    M.puesto(1.4, 0.2, 200, "charlar")
    M.puesto(-1.0, -0.2, 170, "mirar")


def generacion(M):
    M.suelo(10, c=0xE8ECF2)
    M.cascara(10, alto=6.8, muro=((130, 230),))
    for i in range(4):
        with M.en(-4.4 + i * 2.2, -6.6, 0):
            armario(M)
    for s in (-1, 1):
        for k in range(2):
            with M.en(s * 7.0, -2.6 + k * 2.2, -s * 90):
                armario(M)
        M.caja((s * 4.6, 0.012, -1), (0.12, 0.01, 8.4), 0xF0B020)
    M.caja((0, 0.012, -5.2), (9.2, 0.01, 0.12), 0xF0B020)
    with M.en(0, -2.0):
        M.control(("torre",), 1.0, silla=False, hace="trabajar")
    M.puesto(-3.4, -4.6, 180, "trabajar")
    M.puesto(4.6, -0.8, 90, "mirar")


def mantenimiento(M):
    """A walk in the open along a wing of panels."""
    M.suelo(10, c=0xDCE2EA)
    M.cascara(10, alto=6, techo=False, lampara=False, ribs=10, vides=False)
    for i in range(5):
        with M.en(-5.6 + i * 2.8, -5.4 + 0.35 * abs(i - 2) ** 1.5):
            solar(M, 2.6, 4.6, 42, 0.5)
    for i in range(3):
        with M.en(5.9 - i * 0.2, 0.4 + i * 1.9, -75):
            solar(M, 1.5, 2.3, 50, 0.3)
    with M.en(-5.8, 1.2, 75):
        M.mueble(2.2, 0.7)
        for i in range(4):
            M.frasco(-0.8 + i * 0.3, 0.92, 0, 0x8CD8F0, 0.28, 0.07)
        M.cojines(0.01)
    with M.en(-3.4, 3.6, 30):
        M.torno(0, 0, [(0.2, 0, ORO), (0.24, 0.35, ORO), (0.2, 0.33, 0x8CD8F0), (0.01, 0.33, 0x8CD8F0)], ORO, 10)
    M.puesto(-1.6, -2.2, 180, "trabajar")
    M.puesto(2.2, -2.2, 175, "trabajar")
    M.puesto(-4.2, 1.0, -100, "trabajar")


def paneles(M):
    M.suelo(9)
    M.cascara(9, alto=6.5, muro=((140, 260),))
    with M.en(-4.9, -6.2, 38):
        herramientas(M, 3.0)
        M.mueble(3.2, 0.8)
    for i, a in enumerate((20, -5, -30)):
        with M.en(0.2 + i * 2.3, -6.0 + i * i * 0.45, a):
            solar(M, 1.5, 2.3, 72, 0.5)
    with M.en(-0.6, -1.4):
        M.mesa(3.4, 1.3, 0.9, 0xD8DEE8)
        with M.en(0.3, 0, 0, 0.72):
            solar(M, 1.1, 1.3, 10, 0.12, False)
        for x in (-1.3, -1.0, 1.35):
            M.caja((x, 0.9, 0.2), (0.22, 0.12, 0.3), GRAFITO if x > 0 else ORO)
    with M.en(5.0, 0.8, -75):
        M.control(("sol",), 1.1)
    M.puesto(-0.5, 0.0, 180, "trabajar")
    M.puesto(-3.6, -4.2, 215, "trabajar")
    M.puesto(2.2, -3.6, 170, "trabajar")


# ── Taller
def metalurgia(M):
    M.suelo(11, c=0xC8C4C4, dibujo=False)
    M.cascara(11, alto=8, muro=((100, 260),), vides=False)
    with M.en(0, -5.6):
        prensa(M)
    for s in (-1, 1):
        with M.en(s * 4.3, -3.6, -s * 62):
            brazo(M)
    M.tubos([(-9, 5.6, -4), (-3.4, 5.6, -7.6), (3.4, 5.6, -7.6), (9, 5.6, -4)], 0.28)
    M.tubos([(-3.4, 5.6, -7.6), (-3.4, 4.6, -6.2)], 0.2)
    for x, z, r, d in ((-3.6, 2.4, 0.7, False), (-2.6, 1.2, 0.45, True), (3.4, 2.4, 0.6, True), (4.9, 1.4, 0.5, False), (-4.9, 1.0, 0.4, False)):
        with M.en(x, z):
            pieza(M, r, 0.5, d)
            if not d:
                with M.en(0, 0, 0, 0.5):
                    pieza(M, r * 0.6, 0.35, False)
    with M.en(6.6, -1.0, -80):
        M.estante(2.6, 1.9, 0.5, 3, lambda x, y, i, j: M.caja((x, y, 0), (0.3, 0.12, 0.34), (0xF0C050, ACERO2, 0xC87A4A)[j % 3]), GRAFITO, False, False)
    with M.en(-6.4, -0.6, 80):
        M.control(("engrane", "grafico"), 1.1, silla=False, hace="trabajar")
    M.puesto(-1.0, -2.2, 190, "mirar")
    M.puesto(4.9, -0.8, 90, "trabajar")


def ceramica(M):
    M.suelo(10, c=0xEFE4D8)
    M.cascara(10, alto=7, muro=((100, 260),))
    for s in (-1, 1):
        with M.en(s * 2.25, -5.4, -s * 8):
            horno(M)
    for i, s in enumerate((-1, 1)):
        for k in range(2):
            with M.en(s * (7.6 - k * 0.5), -3.0 + k * 2.7 - 1.2, -s * (78 - k * 8)):
                M.estante(2.4, 2.5, 0.6, 4, lambda x, y, i, j: vasija(M, x, y, i, j), MADERA, False, False)
    with M.en(0.3, -0.6):  # the wheel
        M.torno(0, 0, [(0.5, 0, GRAFITO), (0.46, 0.5, ACERO), (0.6, 0.55, ACERO2), (0.01, 0.57, ACERO2)], ACERO, 16)
        M.torno(0, 0, [(0.2, 0.57, BARRO), (0.42, 0.95, 0xF4E8D8), (0.38, 1.15, BARRO), (0.2, 1.3, BARRO), (0.27, 1.42, 0xF4E8D8)], BARRO, 16)
    for x, z, k in ((-3.4, 1.6, 2.6), (-2.7, 2.3, 1.8), (3.2, 1.6, 3.0), (2.6, 2.4, 1.9), (3.9, 2.4, 2.0)):
        with M.en(x, z):
            vasija(M, 0, 0, 0, 0, k)
    M.puesto(0.3, 0.5, 180, "trabajar")
    M.puesto(-5.6, -1.6, -95, "trabajar")
    M.puesto(1.9, -2.3, 195, "mirar")


def precision(M):
    M.suelo(9)
    M.cascara(9, alto=6.5, ribs=14, panal=True)
    with M.en(0, -3.4):
        M.mueble(4.2, 1.0)
        M.caja((-0.9, 0.92, -0.1), (0.7, 0.1, 0.6), GRAFITO)
        M.caja((-0.9, 1.02, -0.32), (0.3, 1.1, 0.2), ACERO2)
        M.tubo([(-0.9, 2.0, 0), (-0.9, 1.35, 0)], [0.14, 0.08], ACERO, 10, 1)
        M.panel((0.35, 1.28, -0.15), 0, 0.95, 0.62, "engrane", 8)
        for x, r in ((1.2, 0.2), (1.65, 0.16)):
            with M.en(x, 0.1, 0, 0.92):
                pieza(M, r, 0.14)
    for a, g in ((-64, ("engrane", "grafico")), (62, ("red", "onda"))):
        d, _ = dirs(a + 180)
        with M.en(d[0] * 5.6, d[2] * 5.6, a):
            M.control(g, 1.05)
    with M.en(3.6, 2.6, -40):
        M.mesa(1.7, 1.0, 0.8)
        for x, z, r in ((-0.5, 0.1, 0.26), (0.1, -0.2, 0.2), (0.45, 0.2, 0.24)):
            with M.en(x, z, 0, 0.8):
                pieza(M, r, 0.12)
    M.puesto(-0.5, -2.1, 180, "trabajar")
    M.puesto(2.6, 1.6, 140, "charlar")


def biofabricacion(M):
    M.suelo(9)
    M.cascara(9, alto=6.5, muro=((100, 250),))
    for i in range(2):
        with M.en(-4.4 + i * 2.5, -5.7 - i * 0.7):
            M.tanque(1.05, 2.4, 0xF0D890, 0xFFF6D8, 1.4, 0.7)
            for k in range(9):  # the mycelium in it
                a = k * 2.4
                M.tubo([(math.sin(a) * 0.95, 1.0 + k * 0.2, math.cos(a) * 0.95), (math.sin(a + 0.7) * 0.98, 1.3 + k * 0.16, math.cos(a + 0.7) * 0.98), (math.sin(a + 1.2) * 0.95, 1.1 + k * 0.2, math.cos(a + 1.2) * 0.95)], 0.03, 0xFFFFF0, 3, 5, 0.0)
    for i in range(2):
        d, _ = dirs(150 - i * 26)
        with M.en(d[0] * 7.9, d[2] * 7.9, -30 - i * 26):
            M.estante(2.9, 2.5, 0.5, 3, lambda x, y, i, j: poroso(M, x, y, i, j))
    with M.en(0.6, -1.5):
        M.mueble(3.8, 1.0)
        M.panel((0.1, 1.24, -0.2), 0, 0.8, 0.52, "celula", 8)
        for x in (-1.4, -0.9, 1.0, 1.45):
            with M.en(0, 0.1):
                poroso(M, x, 0.92, 0, 0)
    M.puesto(0.3, -0.2, 180, "trabajar")
    M.puesto(-2.6, -3.5, 195, "mirar")
    M.puesto(4.0, -3.8, 130, "trabajar")


# ── Gestión hídrica
def captacion(M):
    M.suelo(11)
    M.cascara(11, alto=8.5, ribs=12, techo=False, lampara=False)
    for x, z, k in ((-4.6, -4.2, 1.0), (0, -6.0, 1.1), (4.6, -4.2, 1.0), (-5.6, 1.0, 0.85), (5.6, 1.0, 0.85)):
        with M.en(x, z):
            captador(M, 2.1 * k, 4.4 * k)
            M.torno(0, 0, [(0.9, 0.3, 0x58C8E8), (0.01, 0.3, 0x9CECFA)], AGUA, 16, 0.0)
            M.torno(0, 0, [(0.9, 0.28, ORO), (0.95, 0.38, ORO2), (1.05, 0.38, MARFIL), (1.1, 0, MARFIL2)], MARFIL, 18)
    with M.en(0, -1.8):
        M.control(("gota",), 1.0, silla=False, hace="trabajar")
    M.puesto(2.6, -1.8, 140, "mirar")
    M.puesto(-3.0, 1.9, -60, "charlar")


def tratamiento(M):
    M.suelo(10)
    M.cascara(10, alto=7, muro=((110, 250),))
    for x, z, r, h, c in ((-3.6, -5.6, 1.15, 3.0, 0x28B8DC), (-1.2, -6.6, 0.75, 2.2, 0x58D0EC), (1.4, -6.8, 0.8, 2.9, 0xC8D8DC), (3.5, -6.0, 0.8, 2.9, 0xE8E4D4), (5.4, -4.6, 0.8, 2.9, 0xC8D8DC)):
        with M.en(x, z):
            M.tanque(r, h, c, None, 0, 0.5, ACERO2, 14)
    M.tubos([(-3.6, 4.2, -5.6), (-3.6, 5.2, -5.6), (-1.2, 5.2, -6.6), (-1.2, 3.4, -6.6)], 0.2, 0x28A8D0)
    M.tubos([(-1.2, 1.0, -5.8), (1.4, 1.0, -5.9)], 0.16, 0x28A8D0)
    M.tubos([(1.4, 4.0, -6.8), (1.4, 4.7, -6.8), (3.5, 4.7, -6.0), (5.4, 4.7, -4.6), (5.4, 4.0, -4.6)], 0.16, ACERO)
    with M.en(0.4, -1.8):
        M.mueble(3.6, 0.9)
        M.panel((-0.3, 1.22, -0.15), 0, 0.85, 0.52, "gota", 8)
        for i in range(5):
            M.frasco(0.6 + i * 0.24, 0.92, 0, (0xBCEBFF, 0x8CD8F0, 0x58C0E0, 0xDCF4FF, 0x9CE4C8)[i], 0.28, 0.07)
    with M.en(-5.6, 0.4, 72):
        M.control(("onda", "gota"), 1.05)
    M.puesto(0.2, -0.6, 180, "trabajar")
    M.puesto(3.4, -3.9, 170, "mirar")


def biofiltracion(M):
    M.suelo(10)
    M.cascara(10, alto=7.5, ribs=12)
    for x, z, r in ((-4.9, -4.0, 1.35), (-1.7, -6.0, 1.45), (1.9, -6.0, 1.45), (5.0, -4.0, 1.35), (6.0, 0.4, 1.1), (-6.0, 0.4, 1.1)):
        with M.en(x, z):
            h = 2.0
            M.torno(0, 0, [(r * 1.05, 0, GRAFITO), (r * 1.08, 0.2, ACERO2), (r * 1.02, 0.24, ORO), (r * 0.95, 0.24, 0x6A6460), (r * 0.95, 0.75, 0x9A948C), (0.01, 0.78, 0x8A8680)], ACERO2, 20, 0.5)
            M.torno(0, 0, [(r * 0.93, 0.75, 0x3CA890), (r * 0.93, h * 0.95, 0x9CECD8), (0.01, h * 0.96, 0x8CE0C8)], AGUA, 20, 0.1)
            M.vidrio.torno(0, 0, [(r, 0.24), (r, h)], 0xE0FFF4, 20, 0.0)
            M.torno(0, 0, [(r * 1.02, h - 0.05, ORO), (r * 1.05, h + 0.06, ORO2), (r * 0.96, h + 0.06, MARFIL)], ORO, 20, 0.4)
            for i in range(14):
                a = i * 2.4
                M.bola((math.sin(a) * r * 0.96, 0.3 + 0.4 * ((i * 0.37) % 1), math.cos(a) * r * 0.96), 0.1, 0x5A5650, 0xB8B0A8, 5, 3, 0.3)
                if i % 2:  # roots
                    M.tubo([(math.sin(a) * r * 0.5, h, math.cos(a) * r * 0.5), (math.sin(a) * r * 0.9, h * 0.75, math.cos(a) * r * 0.9), (math.sin(a + 0.3) * r * 0.945, h * 0.5, math.cos(a + 0.3) * r * 0.945)], [0.05, 0.03, 0.01], 0xE8D8B0, 4, 5, 0.2)
            for i in range(4):
                a = i * 1.7
                M.mata((math.sin(a) * r * 0.5, h, math.cos(a) * r * 0.5), r * 0.7, VERDES, 5)
            M.cuelga((r * 0.9, h, r * 0.4), 1.2, VERDES[0], 0xB4DA3C, 0.3)
    with M.en(0, -1.6):
        M.control(("hoja", "gota"), 1.05)
    M.puesto(-3.0, -3.2, 215, "trabajar")
    M.puesto(3.2, -3.0, 145, "mirar")


def reservas(M):
    M.suelo(11)
    M.cascara(11, alto=8, muro=((105, 255),))
    for s in (-1, 1):
        with M.en(s * 4.9, -5.6):
            M.tanque(2.1, 2.6, 0x18A0CC, 0x6CDCF4, 0, 1.6, ACERO2, 10)
        M.tubos([(s * 4.9, 1.0, -3.6), (s * 2.6, 1.0, -3.9), (s * 2.6, 3.0, -4.6), (0, 3.0, -4.8)], 0.3, 0x28B0D8)
    with M.en(0, -5.0):
        M.torno(0, 0, [(0.8, 0, GRAFITO), (0.7, 0.3, ACERO2), (0.6, 4.4, ACERO2), (0.8, 4.6, ORO), (0.6, 5.0, ORO2)], ACERO2, 16)
        M.panel((0, 3.0, 0.75), 0, 0.9, 0.9, "gota", 0, 0x0A5A80, ORO2)
    with M.en(0, -1.6):
        M.control(("onda", "red", "gota"), 1.25, arco=16)
    with M.en(6.6, 1.4, -75):
        M.control(("grafico",), 1.1)
    M.puesto(-2.8, -1.6, 200, "trabajar")


# ── Centro de entrenamiento
def dojo(M):
    M.suelo(14, c=0xF4EAD8)
    M.cascara(14, alto=9, ribs=14, muro=(), hueco=0.34, colgantes=4)
    with M.en(0, -2.4):
        ring(M, 4.2)
    M.puesto(-1.1, -2.4, 90, "lucha", 0.5)
    M.puesto(1.1, -2.4, -90, "lucha", 0.5)
    for a in (150, 180, 210, 105, 255):
        d, _ = dirs(a)
        with M.en(d[0] * 11.4, d[2] * 11.4, a + 180):
            M.banco(2.6)
            for x in (-0.8, 0.7):
                M.torno(x, 0, [(0.045, 0.46, 0x3AA8A0), (0.045, 0.68, 0x3AA8A0), (0.02, 0.74, ACERO2)], ACERO2, 7)
            M.caja((0, 0.46, 0), (0.5, 0.1, 0.3), 0xFFFFFF)
    for s in (-1, 1):
        with M.en(s * 9.0, 3.6, -s * 110):
            for i in range(3):
                M.caja((i * 1.4 - 1.4, 0.0, 0), (0.75, 0.03, 1.9), (0x3A8A88, 0x7A5AB8, 0xC88A50)[i])
        M.puesto(s * 9.2, 3.2, -s * 110, "asana")
        M.puesto(s * 7.3, 6.6, -s * 140, "mirar")
        with M.en(s * 3.4, 7.6):
            M.farol(1.3)
        with M.en(s * 10.4, -1.8, -s * 80):
            pesas(M)
            M.puesto(0, 1.5, 180, "fuerza")
    for a in (160, 200, 120, 240):
        d, _ = dirs(a)
        M.estandarte(d * 12.4 + UP * 6.4, a + 180, 1.1, 2.4, R.s_nudo)


def fuerza(M):
    M.suelo(14, c=0xF0E6D6)
    M.cascara(14, alto=9, ribs=14, hueco=0.34, colgantes=4, muro=((225, 285),))
    M.torno(-7.0, -1.4, [(0.01, 0.015, 0x4A4E58), (5.2, 0.015, 0x5A5E68), (5.3, 0.02, ORO)], 0x4A4E58, 28, 0.6)
    for i in range(3):
        with M.en(-9.6 + i * 0.5, -4.6 + i * 2.9, 90):
            pesas(M)
            M.puesto(0, 1.6, 180, "fuerza")
    with M.en(-11.9, -3.6 + 2.4, 82):
        rocodromo(M, 5.5, 3.6)
    with M.en(-5.6, -6.8, 25):
        mancuernas(M, 2.6)
        M.puesto(0.2, 1.4, 180, "fuerza")
    for x, z, h in ((-4.2, 2.6, 0.5), (-5.2, 3.4, 0.7), (-3.9, 3.9, 0.35)):
        M.caja((x, 0, z), (0.8, h, 0.7), MADERA, 0.3)
    for x in (-3.3, -2.5):
        M.tubo([(x, 7.2, -4.2), (x, 2.6, -4.2)], 0.02, 0x2A2A30, 4, 1)
        M.tubo([(x + math.sin(q) * 0.16, 2.42 + math.cos(q) * 0.16, -4.2) for q in np.linspace(0, TAU, 9)], 0.025, MADERA, 5, 12)
    # the pool, its rocks and its fall; the yoga, over its steps behind
    with M.en(5.8, -1.0):
        M.piscina(4.4, 3.2, 0x20B4D2, 0xE8DCCC)
    with M.en(10.6, -3.2, -70):
        M.rocas(-2.4, 2.4, 0, 2.2, 7)
        M.cascada(1.7, 2.4, 0.5, 0.4)
        for x in (-2.2, 2.3, -1.2):
            M.mata((x, 2.0, -0.2), 0.8, VERDES, 3)
    for k in range(3):
        M.torno(0.6, -10.4, [(4.2 - k * 0.5, 0.2 * k, 0xE8DCCC), (4.2 - k * 0.5, 0.2 * (k + 1), ORO2), (0.01, 0.2 * (k + 1), 0xF6EEDC)], 0xF6EEDC, 26, 0.7, ovalo=0.62)
    for i in range(3):
        x = -1.1 + i * 1.7
        M.caja((x, 0.6, -10.2), (0.7, 0.03, 1.7), (0x7A5AB8, 0x3A8A88, 0xC86A8A)[i])
        M.puesto(x, -10.2, 0, "asana" if i != 1 else "meditar", 0.62)
    with M.en(4.6, 4.4, 190):
        M.banco(2.0)
        for k in range(3):
            M.tubo([(-0.5 + k * 0.2, 0.55, -0.16), (-0.5 + k * 0.2, 0.55, 0.16)], 0.09, 0xFFFFFF, 8, 1)
    for x, z in ((1.6, 2.6), (1.0, -5.6), (9.6, 4.6)):
        with M.en(x, z):
            M.farol(1.2)


# ── Centro de ciencias
def atmosfera(M):
    M.suelo(11)
    M.cascara(11, alto=8, ribs=12, techo=False, lampara=False)
    with M.en(-5.0, -5.2, 28):
        tunel(M)
        M.puesto(-0.6, 1.9, 180, "mirar")
    with M.en(4.6, -5.4, 20):
        M.torno(0, 0, [(1.6, 0, MARFIL2), (1.6, 0.5, ORO2), (1.6 * 0.97, 0.5, MARFIL), (0.01, 0.5, MARFIL)], MARFIL, 20)
        with M.en(0, 0, 0, 0.5):
            telescopio(M)
    for x, z in ((-1.0, -8.6), (1.4, -9.0), (7.6, -2.6)):  # vanes and cups that measure the wind
        M.tubo([(x, 0, z), (x, 4.2, z)], 0.05, ACERO, 5, 1)
        for k in range(3):
            d, _ = dirs(k * 120 + x * 30)
            M.tubo([(x, 4.2, z), V(x, 4.2, z) + d * 0.5], 0.02, ACERO, 4, 1)
            M.bola(V(x, 4.2, z) + d * 0.5, 0.11, GRAFITO, ACERO2, 7, 4)
    with M.en(1.2, -1.2, -12):
        M.control(("onda", "isla", "onda"), 1.15, arco=15)
    M.puesto(4.0, -2.4, 160, "mirar")
    M.puesto(-4.6, 1.2, -140, "charlar")


def quimica(M):
    M.suelo(9)
    M.cascara(9, alto=7, ribs=12, muro=((215, 275),), panal=True)
    T = (0x3C8CE8, 0xF0A030, 0xB05AE0, 0x3CC8A0, 0xE85A9A, 0x58C8F0)
    for i in range(2):
        d, _ = dirs(262 - i * 26)
        with M.en(d[0] * 8.1, d[2] * 8.1, 82 - i * 26):
            M.estante(2.9, 2.4, 0.45, 3, lambda x, y, i, j: [M.frasco(x + e, y, 0.02, T[(i * 2 + j + k) % 6], 0.3, 0.07, "bote" if (i + j) % 2 else "matraz") for k, e in enumerate((-0.1, 0.1))])
    with M.en(-2.9, -2.6, 40):
        M.mueble(3.0, 0.9)
        for i in range(6):
            M.frasco(-1.2 + i * 0.32, 0.92, 0.05, T[i], 0.26, 0.06, "matraz")
        M.puesto(0, 1.15, 180, "trabajar")
    with M.en(1.8, -6.0, -8):
        M.mueble(3.8, 0.8)
        for x in (-1.1, 0.2):
            M.caja((x, 0.92, -0.05), (0.9, 0.8, 0.6), MARFIL)
            M.panel((x + 0.1, 1.45, 0.27), 0, 0.42, 0.3, "grafico")
        M.puesto(-0.4, 1.1, 180, "trabajar")
    with M.en(3.2, -0.2, -25):
        M.mesa(3.4, 1.0, 0.95)
        for i, c in enumerate((0x3C8CE8, 0xE8A83C, 0x9A50D8, 0xE8F4FF)):
            with M.en(-1.25 + i * 0.84, 0, 0, 0.95):
                M.caja((0, 0, 0), (0.62, 0.05, 0.55), ORO2)
                cristal(M, c, 0.22)
                M.vidrio.caja((0, 0.05, 0), (0.62, 0.55, 0.55), 0xE8FCFF, sombra=0.0)
        M.puesto(0.3, 1.2, 180, "mirar")


def biologia(M):
    M.suelo(9)
    M.cascara(9, alto=7, ribs=12, muro=((100, 165),))
    for i in range(3):
        with M.en(-4.9 + i * 1.9, -5.4 - i * 0.7):
            M.tanque(0.7, 1.8, 0x50C81C, 0xD0F47A, 1.2, 1.0)
    for i in range(2):
        d, _ = dirs(150 - i * 24)
        with M.en(d[0] * 7.9, d[2] * 7.9, -30 - i * 24):
            M.estante(2.9, 2.5, 0.6, 4, lambda x, y, i, j: placas(M, x, y, i, j), ACERO2)
            M.caja((0, 2.5, 0), (3.0, 0.3, 0.7), self_acento(M))
            M.puesto(0, 1.6, 180, "trabajar")
    with M.en(-0.6, -1.4):
        M.mueble(3.6, 0.95)
        with M.en(-0.6, 0.1, 0, 0.92):
            M.microscopio()
        M.panel((0.35, 1.24, -0.15), 0, 0.8, 0.54, "celula", 8, 0x0C3A2C, ACERO2, 0xB4FF9A)
        with M.en(1.35, 0, 0, 0.92):
            M.maceta(0.18, False)
    with M.en(-0.9, -0.3, 180):
        M.silla()
    M.puesto(0.5, -0.3, 180, "estudiar")
    for x, z in ((-6.0, 0.0), (-5.2, 2.0), (5.4, 1.6)):
        with M.en(x, z):
            M.maceta(0.55, False)


def self_acento(M):
    return mezcla(M.acento, M.hondo, 0.5)


def aula(M):
    M.suelo(11)
    M.cascara(11, alto=7.5, ribs=12, muro=((135, 225),))
    M.torno(0, -6.4, [(3.6, 0, MARFIL2), (3.6, 0.25, ORO2), (3.6 * 0.97, 0.25, MARFIL), (0.01, 0.25, MARFIL)], MARFIL, 26, ovalo=0.6)
    A = [rad(180 + a) for a in np.linspace(-38, 38, 9)]  # the curved screen
    f = lambda a, y, q=9.7: V(math.sin(a) * q, y, math.cos(a) * q)
    M.malla([[f(a, 1.0) for a in A], [f(a, 2.9) for a in A], [f(a, 4.8) for a in A]], np.array([lin(NOCHE), lin(0x123E66), lin(0x1C6088)]), 0.0, False)
    for y in (1.0, 4.8):
        M.tubo([f(a, y, 9.65) for a in A], 0.07, ORO2, 5, 16)
    for (a0, g, k) in ((192, "isla", 1.5), (167, "cohete", 1.3)):
        o = f(rad(a0), 2.9, 9.5)
        d, l = dirs(a0 + 180)
        for ps in GLIFOS[g]:
            M.tubo([o + l * x * k + UP * y * k for x, y in ps], 0.03, CIAN, 3, len(ps) * 2, 0.0)
    for fila, (r, n) in enumerate(((4.2, 4), (6.6, 6))):
        for i in range(n):
            a = (i - (n - 1) / 2) * (rad(128) / n)
            if abs(a) < 0.16:
                continue
            x, z = math.sin(a) * r, -3.6 + math.cos(a) * r
            with M.en(x, z, math.degrees(a)):
                M.mesa(1.45, 0.6, 0.76)
                M.panel((0, 0.94, 0.05), 0, 0.5, 0.32, "isla" if i % 2 else "onda", 30)
                with M.en(0, 0.75, 180):
                    M.silla()
                if (i + fila) % 2:
                    M.puesto(0, 1.45, 180, "estudiar")
    M.puesto(0.8, -6.4, 0, "charlar", 0.25)


# ── Centro de convivencia
def arena(M):
    M.suelo(14, frente=1.0)
    M.cascara(14, alto=10, ribs=14, hueco=0.36, colgantes=0, portada=False)
    gradas(M, 8.6, 4, -128, 128, 1.05)
    for i in range(8):
        d, l = dirs(i * 45)
        M.cara([d * 0.8 + UP * 0.02, d * 2.4 + l * 0.9 + UP * 0.02, d * 4.2 + UP * 0.02, d * 2.4 - l * 0.9 + UP * 0.02], mezcla(M.acento, M.hondo, 0.4 * (i % 2)), 0.3)
    M.tubo([(math.sin(q) * 1.1, 3.4 + math.cos(q) * 1.1, -2.0) for q in np.linspace(0, TAU, 17)], 0.07, VIVA2, 5, 24, 0.0)
    for x, z, a in ((-3.0, -1.2, 70), (-1.0, -3.4, 30), (2.6, -2.6, -60), (2.2, 1.4, -120)):
        M.puesto(x, z, a, "lucha")
    for a, k in ((215, 1), (180, 0), (150, 2), (125, 1), (238, 2), (165, 1)):
        d, _ = dirs(a)
        r = 8.6 + k * 1.05 + 0.5
        M.puesto(d[0] * r, d[2] * r, a + 180, "meditar", 0.45 * (k + 1) + 0.14)
    for a in (140, 165, 195, 220):
        d, _ = dirs(a)
        M.estandarte(d * 12.9 + UP * 7.0, a + 180, 1.3, 2.9, R.s_nudo)


def habitaciones(M):
    M.suelo(11)
    M.cascara(11, alto=7.5, ribs=12)
    with M.en(-5.6, -5.0, 48):
        nido(M, 2.2, 3.0)
        M.puesto(0.3, 0.3, 0, "meditar", 0.38)
    with M.en(4.9, -5.2, -40):  # the room of who lives in water, in its glass
        M.piscina(2.8, 2.2, 0x1CB0CC, MARFIL, 0.6)
        M.vidrio.torno(0, 0, [(3.0, 0.6), (2.9, 2.6), (1.6, 3.6)], 0xBCF4FF, 24, 0.0, rad(70), rad(220), 0.8)
        for a in (100, 180, 260):
            d, _ = dirs(a)
            M.tubo([V(d[0] * 3.0, 0.5, d[2] * 2.4), V(d[0] * 2.9, 2.6, d[2] * 2.3), V(d[0] * 1.6, 3.6, d[2] * 1.3)], 0.06, ORO2, 5, 8)
        for i in range(3):
            M.roseta(V(-1.2 + i * 0.9, 0.52, -0.6 + 0.5 * (i % 2)), UP, 0.35, [0x6FB022], 6)
    with M.en(0, -7.6):  # and of who hangs: a perch, rings
        for s in (-1, 1):
            M.tubo([(s * 1.9, 0, 0), (s * 1.9, 4.6, 0)], 0.09, ORO, 6, 1)
        M.tubo([(-1.9, 4.6, 0), (0, 4.9, 0), (1.9, 4.6, 0)], 0.1, MADERA, 6, 6)
        for x in (-1.0, 0.0, 1.0):
            M.tubo([(x, 4.75, 0), (x, 3.1, 0)], 0.02, 0x2A2A30, 4, 1)
            M.tubo([(x + math.sin(q) * 0.3, 2.8 + math.cos(q) * 0.3, 0) for q in np.linspace(0, TAU, 11)], 0.035, ORO2, 5, 14)
        M.cojines(1.5, None, 0.35)
    with M.en(0.2, -1.4):
        holo(M, 0.9, 0.6, None)
        for a in (40, 150, 270):
            d, _ = dirs(a)
            with M.en(d[0] * 1.7, d[2] * 1.7):
                M.cojines(0.6)
            M.puesto(d[0] * 1.7, d[2] * 1.7, a + 180, "charlar" if a == 40 else "estudiar", 0.26)
    for s in (-1, 1):
        with M.en(s * 7.0, 1.8, -s * 85):
            M.estante(2.2, 1.9, 0.4, 3, lambda x, y, i, j: (M.libros if (i + j) % 3 else M.planta)(x, y, i, j))


def estudio(M):
    M.suelo(10)
    M.cascara(10, alto=7.5, ribs=12, muro=((205, 275), (95, 155)), panal=True)
    for a in (262, 238, 216, 104, 126, 148):
        d, _ = dirs(a)
        with M.en(d[0] * 9.1, d[2] * 9.1, a + 180):
            M.estante(3.1, 2.9, 0.45, 5, M.libros)
    with M.en(0, -2.6):
        holo(M, 2.3, 0.82, "isla")
        for i, a in enumerate((30, 90, 150, 210, 270, 330)):
            d, _ = dirs(a)
            with M.en(d[0] * 3.1, d[2] * 3.1, a + 180):
                M.silla() if i % 2 else M.cojines(0.6, None, 0.45)
            if i % 2 == 0:
                M.puesto(d[0] * 3.1, d[2] * 3.1, a + 180, "estudiar", 0.47)
    M.puesto(-3.6, 2.0, 100, "charlar")
    M.puesto(-2.2, 2.0, -80, "charlar")
    M.puesto(6.6, -3.6, 118, "mirar")


def foro(M):
    M.suelo(11)
    M.cascara(11, alto=10, ribs=12, lampara=False)
    with M.en(0, -3.6):
        helice(M, 7.6, 1.1)
    for fila in range(2):
        for i in range(5):
            a = (i - 2) * 24
            if fila == 1 and i == 2:
                continue
            d, _ = dirs(a)
            x, z = d[0] * (6.4 + fila * 2.3), -3.6 + d[2] * (6.4 + fila * 2.3)
            if abs(x) < 1.4:
                continue
            with M.en(x, z):
                M.cojines(0.65)
            if (i + fila) % 2 == 0:
                M.puesto(x, z, a + 180, "meditar", 0.26)
    for a in (110, 140, 220, 250):
        d, _ = dirs(a)
        M.estandarte(d * 9.9 + UP * 6.6, a + 180, 1.4, 3.6, R.s_nudo)
    M.puesto(-4.6, -5.4, 70, "mirar")


# ── Hospital
def diagnostico(M):
    M.suelo(11)
    M.cascara(11, alto=7.5, ribs=12)
    for x, z, a in ((-5.4, -3.8, 50), (0, -6.4, 0), (5.4, -3.8, -50)):
        with M.en(x, z, a):
            camilla(M)
            M.panel((1.5, 1.7, -0.7), -20, 0.8, 1.1, "cuerpo")
            M.tubo([(1.5, 0, -0.75), (1.5, 1.2, -0.75)], 0.04, ACERO2, 5, 1)
            M.puesto(-1.35, 0.5, 90, "trabajar")
    with M.en(-5.6, 1.8, 80):
        M.control(("cuerpo", "onda"), 1.05)
    with M.en(5.6, 1.8, -80):
        M.mueble(2.4, 0.7)
        for i in range(5):
            M.frasco(-0.8 + i * 0.36, 0.92, 0, (0xBCEBFF, 0xC8A8F0, 0xF4C8DC, 0x9CE4C8, 0xFFE0A0)[i], 0.24, 0.06)
    M.puesto(1.8, 0.2, -120, "charlar")


def maternidad(M):
    M.suelo(11)
    M.cascara(11, alto=7, ribs=12, muro=((140, 220),))
    with M.en(-4.6, -5.0, 35):
        cama(M, 1.9, 2.2)
        M.puesto(1.6, -0.2, -90, "charlar")
    for i in range(4):
        d, _ = dirs(168 - i * 19)
        with M.en(d[0] * 8.3, d[2] * 8.3, -12 - i * 19):
            cuna(M)
    M.puesto(3.2, -5.4, 155, "mirar")
    with M.en(4.6, -0.4):  # the corner to play
        M.torno(0, 0, [(0.01, 0.02, mezcla(M.hondo, 0xFFFFFF, 0.35)), (2.2, 0.02, mezcla(M.hondo, 0xFFFFFF, 0.55)), (2.3, 0.03, ORO2)], LILA, 24, 0.6)
        for x, z, c in ((-0.5, 0.2, 0xE85A4A), (-0.2, 0.35, 0x4A9AE0), (-0.35, 0.28, 0xF0C040), (0.7, -0.5, 0x6AC06A)):
            M.caja((x, 0.03 if c != 0xF0C040 else 0.23, z), (0.2, 0.2, 0.2), c, x)
        for a in (100, 170, 240):
            d, _ = dirs(a)
            with M.en(d[0] * 1.7, d[2] * 1.7):
                M.cojines(0.5)
        M.puesto(0.3, 0.9, 190, "meditar", 0.03)
    with M.en(-5.6, 1.0, 75):
        sofa(M, 2.4, mezcla(M.hondo, 0xFFFFFF, 0.4))
    with M.en(-3.6, 1.2):
        holo(M, 0.55, 0.45, None)
    M.puesto(-3.4, 2.5, -110, "charlar")


def clinica(M):
    M.suelo(11)
    M.cascara(11, alto=7.5, ribs=12, muro=((120, 240),))
    for a in (228, 132):
        d, _ = dirs(a)
        with M.en(d[0] * 10.1, d[2] * 10.1, a + 180):
            M.estante(3.4, 2.9, 0.45, 5, M.libros)
    d, _ = dirs(180)
    M.panel((0, 3.0, -9.9), 0, 5.6, 3.2, "animal", 0, 0x143C66, ORO2)
    M.torno(0, -5.6, [(2.6, 0, MARFIL2), (2.6, 0.25, ORO2), (2.6 * 0.97, 0.25, MARFIL), (0.01, 0.25, MARFIL)], MARFIL, 24, ovalo=0.7)
    with M.en(1.1, -5.6, 90, 0.25):
        camilla(M, False)
    M.puesto(-0.9, -6.2, 20, "charlar", 0.25)
    for fila, r in enumerate((5.0, 7.3)):
        for i in range(4 + fila * 2):
            n = 4 + fila * 2
            a = (i - (n - 1) / 2) * (rad(120) / n)
            if abs(a) < 0.14:
                continue
            x, z = math.sin(a) * r, -4.6 + math.cos(a) * r
            with M.en(x, z, math.degrees(a)):
                M.mesa(1.5, 0.55, 0.76)
                M.panel((0, 0.86, 0), 0, 0.34, 0.24, "cuerpo", 60)
                with M.en(0, 0.72, 180):
                    M.silla()
                if (i + fila) % 2 == 0:
                    M.puesto(0, 1.45, 180, "estudiar")


def veterinaria(M):
    M.suelo(12, c=0xF2F4E8)
    M.cascara(12, alto=8.5, ribs=12, techo=False, lampara=False)
    # two beds of moss on rock, as big as the clouds' animals need, and a soft one; a fall behind
    for x, z, r, k, c in ((-4.6, -4.6, 3.0, 0.75, 0x7CA83A), (4.8, -4.2, 2.6, 0.8, None)):
        with M.en(x, z):
            if c:
                M.torno(0, 0, [(r, 0, 0xA89C90), (r * 1.02, 0.25, 0xC8BCAE), (r * 0.94, 0.42, c), (0.01, 0.5, mezcla(c, 0xD0E87A, 0.4))], c, 26, 0.8, ovalo=k)
                for i in range(9):
                    a = i * 0.7
                    M.mata((math.sin(a) * r * 0.98, 0.2, math.cos(a) * r * k * 0.98), 0.5, VERDES, 3)
            else:
                M.cojines(r, None, 0.5)
                for i in range(4):
                    d, _ = dirs(120 + i * 40)
                    M.bola(d * r * 0.8 + UP * 0.55, (0.7, 0.3, 0.45), M.cojin if i % 2 else LILA3, 0xFFFFFF, 9, 4)
    with M.en(0, -10.0):
        M.rocas(-2.6, 2.6, 0, 3.4, 7)
        M.cascada(1.8, 3.4, 0.6, 0.4)
        with M.en(0, 1.5):
            M.piscina(1.7, 1.0, 0x20B4D2, 0xC8BCAE, 0.4)
    M.puesto(-2.6, -2.0, 215, "trabajar")
    M.puesto(2.6, -2.4, 130, "trabajar")
    M.puesto(0.4, -6.6, 180, "mirar")
    with M.en(6.6, 2.0, -75):
        M.control(("animal",), 1.1)
    with M.en(-6.8, 1.8, 75):
        M.estante(2.4, 1.9, 0.45, 3, lambda x, y, i, j: M.frasco(x, y, 0, (0x9CE4C8, 0xC8A8F0, 0xFFE0A0)[(i + j) % 3], 0.3, 0.08))


# ── Residencias
def habitacion(M):
    M.suelo(11, c=0xFBF4EC)
    M.cascara(11, alto=7, ribs=12, muro=((215, 300),))
    with M.en(-5.6, -3.4, 62):
        cama(M, 2.3, 2.4)
        for s in (-1, 1):
            with M.en(s * 1.6, -0.9):
                M.farol(0.9)
    for a in (292, 226):
        d, _ = dirs(a)
        with M.en(d[0] * 10.1, d[2] * 10.1, a + 180):
            M.estante(3.0, 2.7, 0.42, 4, lambda x, y, i, j: (M.libros if (i + j) % 2 else M.planta)(x, y, i, j))
    with M.en(-1.6, 0.8):
        M.torno(0, 0, [(0.01, 0.02, mezcla(M.hondo, 0xFFFFFF, 0.2)), (1.6, 0.02, M.hondo), (1.65, 0.025, ORO2), (2.1, 0.02, mezcla(M.hondo, 0xFFFFFF, 0.3)), (2.15, 0.025, ORO2)], LILA2, 28, 0.6)
        M.torno(0, 0, [(0.3, 0, ORO), (0.06, 0.1, ORO), (0.06, 0.4, ORO), (0.75, 0.42, ORO2), (0.75, 0.47, MARFIL), (0.01, 0.48, MARFIL)], MARFIL, 20)
        with M.en(0, 0, 0, 0.47):
            M.maceta(0.16, True)
        with M.en(-1.9, 0.2, 90):
            sofa(M, 2.3)
    with M.en(5.6, -5.2):  # breakfast, before the view
        M.torno(0, 0, [(0.35, 0, ORO), (0.06, 0.1, ORO), (0.06, 0.7, ORO), (0.7, 0.74, ORO2), (0.01, 0.76, 0xFFFFFF)], MARFIL, 20)
        M.torno(0.15, 0.1, [(0.06, 0.76, 0xFFFFFF), (0.11, 0.9, 0xFFFFFF), (0.05, 0.96, ORO)], MARFIL, 8)
        for a in (30, 210):
            d, _ = dirs(a)
            with M.en(d[0] * 1.2, d[2] * 1.2, a + 180):
                M.silla(CREMA)
    M.tubo([(0, 5.8, 0), (0, 4.9, 0)], 0.03, ORO, 4, 1)
    M.bola((0, 4.4, 0), (0.45, 0.65, 0.45), 0xFFD890, 0xFFFFFF, 8, 5, 0.0)
    M.puesto(3.2, -4.4, 120, "mirar")
    M.puesto(-1.2, 2.5, 190, "charlar")
    M.puesto(0.4, 2.2, -120, "charlar")


def galeria(M):
    M.suelo(11, c=0xFBF4EC)
    M.cascara(11, alto=7.5, ribs=12, muro=((150, 210),))
    for a in (196, 180, 164):
        d, _ = dirs(a)
        with M.en(d[0] * 10.0, d[2] * 10.0, a + 180):
            M.estante(2.7, 3.0, 0.42, 5, M.libros)
    for x, z in ((-5.0, -3.6), (5.0, -3.6), (-5.4, 2.0), (5.4, 2.0)):  # round seats under their shade
        with M.en(x, z, math.degrees(math.atan2(-x, -z))):
            M.torno(0, 0, [(1.35, 0, MADERA), (1.4, 0.32, MADERA), (1.3, 0.34, ORO2), (1.2, 0.46, CREMA), (0.01, 0.5, 0xFFFFFF)], MADERA, 22)
            A = [rad(a) for a in np.linspace(70, 290, 12)]
            M.malla([[V(math.sin(a) * 1.3, 0.3, math.cos(a) * 1.3) for a in A], [V(math.sin(a) * 1.42, 0.95, math.cos(a) * 1.42) for a in A]], np.array([lin(MADERA), lin(mezcla(MADERA, 0xFFFFFF, 0.3))]), 0.7, False)
            for i in range(3):
                d, _ = dirs(130 + i * 50)
                M.bola(d * 1.0 + UP * 0.68, (0.34, 0.25, 0.16), M.cojin if i % 2 else LILA3, 0xFFFFFF, 7, 4)
            M.puesto(0.1, 0.2, 0, "estudiar" if x < 0 else "estudiar", 0.48)
    with M.en(0, -3.4):
        holo(M, 1.0, 0.6, None)
        for i in range(4):
            M.caja((-0.3 + i * 0.2, 0.6, 0.1 * (i % 2)), (0.16, 0.05, 0.24), (0x7A5AB8, 0xE8DCC0, 0x3A7A68, 0xA84A4A)[i], i)
    for s in (-1, 1):
        with M.en(s * 2.2, -5.8):
            M.farol(1.5)


# ── Edificio Maestro: the old stone, and every trade of the sanctuary in one hall
def consejo(M):
    M.suelo(11, c=0xE8E0D4)
    M.cascara(11, alto=8.5, ribs=12, muro=((100, 160), (200, 260)))
    with M.en(0, -2.8):
        M.torno(0, 0, [(4.6, 0, 0xC8BCA8), (4.6, 0.2, ORO2), (4.6 * 0.97, 0.2, 0xF0E8DA), (0.01, 0.2, 0xF0E8DA)], MARFIL, 30)
        with M.en(0, 0, 0, 0.2):
            holo(M, 2.2, 0.82, "isla")
            for i in range(8):
                d, _ = dirs(i * 45 + 22.5)
                with M.en(d[0] * 3.2, d[2] * 3.2, i * 45 + 202.5):
                    M.silla(0x3A3F7D)
        for i, h in ((1, "estudiar"), (4, "charlar"), (6, "estudiar")):
            d, _ = dirs(i * 45)
            M.puesto(d[0] * 3.3, d[2] * 3.3, i * 45 + 180, "charlar" if h == "charlar" else "mirar", 0.2)
    for a in (122, 238):
        d, _ = dirs(a)
        with M.en(d[0] * 10.0, d[2] * 10.0, a + 180):
            M.estante(3.6, 3.0, 0.45, 5, M.libros, MADERA)
    for a in (105, 145, 215, 255):
        d, _ = dirs(a)
        M.estandarte(d * 10.2 + UP * 6.2, a + 180, 1.2, 2.8, R.s_viento)
    for s in (-1, 1):
        with M.en(s * 4.4, 5.6):
            M.farol(1.5)


def fundacional(M):
    M.suelo(15, c=0xDCD2C4, frente=0.9)
    M.cascara(15, alto=11, ribs=16, muro=((60, 300),), hueco=0.34, colgantes=0)
    for i in range(12):  # columns of the first stone
        d, _ = dirs(65 + i * 21.2)
        p = d * 13.2
        M.torno(p[0], p[2], [(0.75, 0, 0xB8AC9C), (0.6, 0.4, 0xC8BCAA), (0.5, 0.5, 0xD8CCBA), (0.46, 4.0, 0xD8CCBA), (0.7, 4.5, 0xB8AC9C), (0.75, 4.7, ORO)], 0xD0C4B4, 10)
    lugares = [(82 + i * 24.5) for i in range(9)]
    hechos = (_cama, _bancal, _energia, _fragua, _agua, _combate, _ciencia, _mesa, _cura)
    for a, f in zip(lugares, hechos):
        d, _ = dirs(a)
        with M.en(d[0] * 9.9, d[2] * 9.9, a + 180):
            f(M)
    holo_y = 0.0
    M.torno(0, 0, [(3.0, 0, 0xB8AC9C), (3.0, 0.25, ORO2), (2.0, 0.25, 0xE8E0D4), (2.0, 0.5, ORO), (0.01, 0.5, 0xF4ECE0)], MARFIL, 28)
    with M.en(0, 0, 0, 0.5 + holo_y):
        M.arbol((0, 0, 0), 5.2, 2.2, flor=VIOLETA)
    for a in (40, 160, 280):
        d, _ = dirs(a)
        M.puesto(d[0] * 4.2, d[2] * 4.2, a + 60, "charlar")


def _cama(M):
    cama(M, 1.7, 2.1, 0x3A3F7D)


def _bancal(M):
    bancal(M, 3.0, 1.2, 0.5, 0xE83828)
    M.puesto(0, 1.5, 180, "trabajar")


def _energia(M):
    for s in (-1, 1):
        with M.en(s * 0.9, 0):
            solar(M, 1.5, 2.3, 65, 0.4)


def _fragua(M):
    with M.en(0, -0.4):
        horno(M, 1.25, 3.2)
    with M.en(1.9, 1.0):
        pieza(M, 0.4, 0.4)
    M.puesto(-0.9, 1.7, 160, "trabajar")


def _agua(M):
    with M.en(0, -0.3):
        M.tanque(1.2, 2.4, 0x28B8DC, None, 1.0, 0.6)


def _combate(M):
    M.torno(0, 0, [(1.9, 0, 0xB8AC9C), (1.9, 0.12, ORO), (0.01, 0.12, 0xC8584A)], GRANATE, 22)
    M.puesto(-0.8, 0, 90, "lucha", 0.12)
    M.puesto(0.8, 0, -90, "lucha", 0.12)


def _ciencia(M):
    M.mueble(2.8, 0.8)
    with M.en(-0.6, 0, 0, 0.92):
        M.microscopio()
    for i in range(4):
        M.frasco(0.2 + i * 0.26, 0.92, 0, (0x3C8CE8, 0xF0A030, 0xB05AE0, 0x3CC8A0)[i], 0.28, 0.07, "matraz")
    M.puesto(-0.4, 1.1, 180, "trabajar")


def _mesa(M):
    M.mesa(2.6, 1.1, 0.76, MADERA)
    for s in (-1, 1):
        with M.en(0, s * 0.95, 0):
            M.banco(2.2)
    for x in (-0.8, 0.0, 0.8):
        M.torno(x, 0, [(0.08, 0.76, 0xFFFFFF), (0.16, 0.82, 0xFFFFFF), (0.13, 0.81, 0xE0A850)], 0xFFFFFF, 9)


def _cura(M):
    camilla(M, False)
    with M.en(1.4, -0.8):
        M.farol(1.0)


# ── THE BUILDINGS: their rooms in order, from the left of who comes in ───────────────────────────────────────────────────────────────
VERDE = dict(acento=0xD8EEC0, hondo=0x7CB04A, cojin=0x2E6A4A)
EDIFICIOS = {
    "maestro": (dict(acento=0xE0D4C0, hondo=0xB8A078, cojin=0x3A3F7D), R.s_viento, (("fundacional", "El salón fundacional", 15, fundacional, "Las diez funciones del santuario en una sola sala, como al principio: dormir, cultivar, captar sol, forjar, guardar agua, entrenar, investigar, comer juntos y curar"), ("consejo", "La sala de coordinación", 11, consejo, "La mesa con el mapa de luz de las islas, donde se llevan el santuario y sus grados"))),
    "residencias": (dict(), R.s_viento, (("habitacion", "La habitación", 11, habitacion, "Para residentes y turistas: la cama, el rincón de estar y el desayuno ante las vistas"), ("galeria", "La galería de lectura", 11, galeria, "Entre las torres: asientos redondos, libros y silencio"))),
    "alimentacion": (VERDE, R.s_planta, (("policultivo", "Policultivo vertical", 11, policultivo, "Terrazas de cultivo de piso en piso, con su ascensor"), ("hongos", "Hongos y algas", 9, hongos, "Estantes de setas y columnas de algas"), ("carne", "Carne cultivada", 9, carne, "Los biorreactores donde crece la carne sin animales"), ("cosecha", "Cosecha y biomasa", 10, cosecha, "Las cámaras frías, las cajas y el digestor de lo que sobra"))),
    "huerto": (dict(acento=0xF4E4B0, hondo=0xE0A838, cojin=0xC88A28), R.s_sol, (("conversion", "Control y conversión", 10, conversion, "De la luz de los paneles a la energía de todas las islas"), ("generacion", "Generación solar central", 10, generacion, "Los armarios que reparten la corriente"), ("mantenimiento", "Mantenimiento fotovoltaico", 10, mantenimiento, "La pasarela al aire libre, junto a los paneles que se limpian"), ("paneles", "Taller de paneles", 9, paneles, "Donde se montan y se reparan los paneles propios"))),
    "taller": (dict(acento=0xE8DCC8, hondo=0xC89848, cojin=0x8A5A28), R.s_engrane, (("metalurgia", "Metalurgia y formado", 11, metalurgia, "La prensa, el metal al blanco y los brazos que lo mueven"), ("ceramica", "Cerámica", 10, ceramica, "Dos hornos de botella, el torno y las vasijas"), ("precision", "Componentes de precisión", 9, precision, "Engranajes medidos al microscopio"), ("biofabricacion", "Biofabricación controlada", 9, biofabricacion, "Piezas que crecen: micelio en tanques cerrados"))),
    "hidrica": (dict(acento=0xBCE8F0, hondo=0x3CA8C8, cojin=0x1E6A88), R.s_gota, (("captacion", "Captación y condensación", 11, captacion, "Copas que recogen el agua de las nubes"), ("tratamiento", "Calidad y tratamiento", 10, tratamiento, "El agua, medida y limpia, de tanque en tanque"), ("biofiltracion", "Biofiltración controlada", 10, biofiltracion, "Raíces y grava que la filtran"), ("reservas", "Reservas y distribución", 11, reservas, "Las dos cisternas y el reparto a las islas"))),
    "entrenamiento": (dict(acento=0xF0DCB8, hondo=0xC8965A, cojin=0x2E7A78), R.s_nudo, (("dojo", "El dojo", 14, dojo, "El ring redondo, con sitio alrededor para mirar y calentar"), ("fuerza", "Fuerza, yoga y piscina", 14, fuerza, "Las jaulas de pesas, el rocódromo, la piscina con su cascada y el yoga en lo alto"))),
    "ciencias": (dict(), R.s_atomo, (("atmosfera", "Ciencias del aire", 11, atmosfera, "El túnel de viento, el telescopio y los anemómetros"), ("quimica", "Química y materiales", 9, quimica, "Reactivos, medidas y minerales en sus urnas"), ("biologia", "Biología", 9, biologia, "Cultivos, microscopio y biorreactores"), ("aula", "Simulación y formación", 11, aula, "El aula con su gran pantalla: cómo vuela una isla, cómo sale una nave"))),
    "convivencia": (dict(), R.s_nudo, (("arena", "La arena", 14, arena, "Juegos y campeonatos de seres de toda especie, con gradas"), ("habitaciones", "Habitaciones para cada forma de vida", 11, habitaciones, "Una madriguera, un estanque y unas anillas: cada quien duerme a su manera"), ("estudio", "La mesa de estudio", 10, estudio, "Maestros y aprendices de varias especies, alrededor de un mapa de luz"), ("foro", "El foro de la hélice", 11, foro, "Dos cintas de luz que suben juntas: donde se reúnen"))),
    "hospital": (dict(), R.s_loto, (("diagnostico", "Diagnóstico", 11, diagnostico, "Camillas con su arco de luz, para cualquier cuerpo"), ("maternidad", "Maternidad y guardería", 11, maternidad, "La cama del parto, las cunas y el rincón de juegos"), ("clinica", "Aula clínica", 11, clinica, "Donde se aprende a curar"), ("veterinaria", "Medicina animal", 12, veterinaria, "Lechos de musgo al aire libre para los animales del santuario"))),
}
#: How short each room is on the side of its door (`suelo`), those that are not as the others.
FRENTE = {"arena": 1.0, "fundacional": 0.9}
ATRIO, PASO = 9.0, 4.4
#: The buildings whose walks to their rooms are longer: with many rooms, so that each has its place.
LARGO = {}


def atrio(M, angulos, signo):
    """The round hall where the rooms meet: its lift of light in a ring of plants, a door to each, the way in to +z."""
    M.suelo(ATRIO, frente=1.0)
    M.cascara(ATRIO, alto=10, ribs=2 * (len(angulos) + 1), puertas=((0, 2.3), *((a, 2.3) for a in angulos)), lampara=False, hueco=0.3, colgantes=0, portada=False)
    M.ascensor(0, 0, 0.4, 9.6, 1.0, mezcla(M.acento, 0xFFFFFF, 0.5))
    M.torno(0, 0, [(1.1, 0.5, 0x5A4030), (1.7, 0.5, 0x5A4030), (1.72, 0.55, ORO2), (1.95, 0.55, ORO), (1.95, 0, MARFIL)], MARFIL, 24)
    for i in range(10):
        a = i / 10 * TAU
        p = V(math.sin(a) * 1.4, 0.45, math.cos(a) * 1.4)
        (M.flores(p, 0.42, (VIOLETA, ROSA)[i % 4 // 2]) if i % 2 else M.mata(p, 0.55, VERDES, 3))
    for a in (0, *angulos):  # an arch over each door
        d, l = dirs(a)
        A = [d * ATRIO * 1.0 + l * math.cos(q) * 2.5 + UP * (math.sin(q) ** 0.7 * 3.9) for q in np.linspace(0, math.pi, 15)]
        M.malla([[p - d * 0.25 for p in A], [p + (p - d * ATRIO) * 0.1 - d * 0.2 for p in A], [p + (p - d * ATRIO) * 0.1 + d * 0.2 for p in A], [p + d * 0.25 for p in A]], np.array([lin(ORO2), lin(MARFIL), lin(MARFIL), lin(ORO2)]), 0.5, False)
    b = [a + (angulos[0]) / 2 for a in angulos[:-1]] if len(angulos) > 1 else []
    for a in b[:: max(1, len(b) // 2)]:
        d, _ = dirs(a)
        M.estandarte(d * 8.3 + UP * 6.0, a + 180, 1.2, 2.7, signo)
    for s in (-1, 1):
        M.puesto(s * 3.6, 4.2, s * 130, "charlar")
    # And in twos between the doors, each to the other.
    for a in b[1:] if len(angulos) > 2 else [180]:
        d, l = dirs(a)
        for r in (4.4, 6.6) if len(angulos) > 2 else (3.6, 5.2, 6.8):
            for s in (-1, 1):
                p = d * r + l * s * 0.7
                M.puesto(p[0], p[2], math.degrees(math.atan2(-l[0] * s, -l[2] * s)), "charlar")


def paso(M, L):
    """The walk from the hall to a room: along +z, from 0 to L."""
    w = 2.1
    M.pon([(-w, -0.02, 0), (w, -0.02, 0), (w, -0.02, L), (-w, -0.02, L)], [(0, 1, 2), (0, 2, 3)], 0xF6F0FF, 0.6)
    M.pon([(-w, -0.5, 0), (w, -0.5, 0), (w, -0.5, L), (-w, -0.5, L)], [(0, 1, 2), (0, 2, 3)], MARFIL2, 0.6)
    for s in (-1, 1):
        x = s * w
        M.malla([[V(x, -0.5, z), V(x, 0.9, z), V(x + s * 0.18, 0.9, z), V(x + s * 0.18, -0.5, z)] for z in (0, L)], np.array([[lin(MARFIL), lin(ORO2), lin(ORO), lin(MARFIL2)]] * 2), 0.6, False)
        M.flores((x + s * 0.45, 0.35, L / 2), 0.55, VIOLETA if s > 0 else ROSA)
        M.mata((x + s * 0.45, 0.35, L / 2 - 0.9), 0.6, VERDES, 3)


dos = lambda x: round(float(x), 2)


def edificio(k, clase=Salas):
    estilo, signo, salas = EDIFICIOS[k]
    M = clase(400 + list(EDIFICIOS).index(k), **estilo)
    n = len(salas)
    angulos = [360 / (n + 1) * (i + 1) for i in range(n)]
    atrio(M, angulos, signo)
    for p in M.puestos:
        p["sala"] = "atrio"
    fuera = []
    for a, (sid, nombre, r, f, desc) in zip(angulos, salas):
        d, _ = dirs(a)
        with M.en(d[0] * (ATRIO - 0.15), d[2] * (ATRIO - 0.15), a):
            paso(M, LARGO.get(k, PASO) + 0.3)
        D = ATRIO + LARGO.get(k, PASO) + r * FRENTE.get(sid, 0.62)
        i = len(M.puestos)
        with M.en(d[0] * D, d[2] * D, a + 180):
            f(M)
            assert M.frente == FRENTE.get(sid, 0.62)
        for p in M.puestos[i:]:
            p["sala"] = sid
        fuera.append({"id": sid, "nombre": nombre, "desc": desc, "x": d[0] * D, "z": d[2] * D, "r": r, "frente": dos(r * M.frente), "a": a})
    return M, fuera


def main(ids, clase=Salas, carpeta="nubes", ruta=("nubes-modelos", "data", "salas.json")):
    """The rooms' models (public/modelos/<carpeta>) and where everything is in them; also those of another sanctuary (tierra_salas.py)."""
    raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    ruta = os.path.join(raiz, "src", "modules", *ruta)
    datos = json.load(open(ruta)) if os.path.exists(ruta) else {}
    for k in ids:
        M, salas = edificio(k, clase)
        datos[k] = {
            "atrioM": ATRIO,
            "radioM": dos(max(math.hypot(s["x"], s["z"]) + s["r"] for s in salas)),
            "salas": [{**s, "x": dos(s["x"]), "z": dos(s["z"]), "a": dos(s["a"])} for s in salas],
            "puestos": [{"sala": p["sala"], "x": dos(p["x"]), "y": dos(p["y"]), "z": dos(p["z"]), "a": dos(p["a"] % 360), "hace": p["hace"]} for p in M.puestos],
            "pozas": [{i: dos(v) for i, v in p.items()} for p in M.pozas],
        }
        n, b, t = M.guarda(os.path.join(raiz, "public", "modelos", carpeta, f"sala-{k}.glb.gz"), f"sala-{k}")
        print(f"sala-{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.0f} × {t[1]:.0f} × {t[2]:.0f} m, {len(M.puestos)} puestos", flush=True)
    with open(ruta, "w") as h:
        json.dump({k: datos[k] for k in EDIFICIOS if k in datos}, h, indent=1, ensure_ascii=False)
        h.write("\n")


if __name__ == "__main__":
    import bpy  # noqa: F401  (mathutils comes with it)

    main(sys.argv[1:] or [*EDIFICIOS])
