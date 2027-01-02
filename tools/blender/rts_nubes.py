"""THE BUILDINGS OF THE CLOUD SANCTUARY, by hand from Berón's plates of 2027-01-01 (cast-love/air/clouds; docs/edificios-arbol/guerra-revision.md
«Nubes»): eight flying islands, each one with its lake, its small Commander of the water in it and its small Commander of the gas,
a living manta that holds it up; and the manta that is the sanctuary's colossal Commander.

    python3 tools/blender/rts_edificios.py nubes-alimentacion nubes-huerto …     the war's (public/modelos/guerra), on their mantas
    python3 tools/blender/rts_nubes.py                                           the open world's (public/modelos/nubes), finer, without
                                                                                 them, and src/modules/nubes-modelos/data/medidas.json

Metres, y up, the front towards +z; y = 0 is the ground people walk on, x = z = 0 the middle of the island. Each plate's front view is
taken at 160 m an island (`px`). `FINO`: the open world's, with people of their real size (the war's are taller, to be read from its sky).
"""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni  # noqa: E402
from rts_polo import UP, Polo, dirs  # noqa: E402

FINO = False
MARFIL, MARFIL2, ORO, ORO2 = 0xFFFEFC, 0xE6E0EC, 0xEAB036, 0xFFDC70
LILA, LILA2, LILA3 = 0xCDB4F2, 0xA98AE0, 0xE9DCFF
SOLAR, SOLAR2 = 0x1C3C9C, 0x3A66D0
NOCHE, TURQUESA, LUZ = 0x1E5068, 0x62C4CC, 0xFFD27A
VERDES = [0x6FB022, 0x4C8F1C, 0x93C42E]
OSCUROS = [0x74B428, 0x589C20, 0x94C838]
VIOLETA, ROSA = 0xB57AE6, 0xE48AD8
TIERRA, PRADO, SENDA = 0x6E5C4C, 0x80BC30, 0xF6EEE2
ROCA, ROCA2 = 0xD0B8A4, 0x9A8C9C
AGUA, AGUA2, BRILLO = 0x18A8CC, 0x0A6C98, 0xB4F2FF
VIVA, VIVA2 = 0x3CC4F6, 0xC4F6FF
ROPA = [0xF6F4EC, 0xF6F4EC, 0x7A5AB8, 0x2C4A78, 0xE8C050]
rad = math.radians
fin = lambda a, b: b if FINO else a


def px(escala, x0, y0):
    """A plate's pixel (its front view) as metres: (x, y)."""
    return lambda x, y: ((x - x0) * escala, (y0 - y) * escala)


class Nubes(Polo):
    def acaba(self):
        return self

    # ── Skins ─────────────────────────────────────────────────────────────────────────────────────────────────────
    def piel(self, S, nu, nv, tono, junta=ORO, marco=0.07, vidrio=False, cierra=False, sombra=0.5, salta=None, brillo=0.5):
        """A skin of panes over `S(u, v)` (both 0…1), each in its frame. `tono`: a colour, or `tono(i, j)`; `vidrio`: of glass."""
        for i in range(nu):
            for j in range(nv):
                if salta and salta(i, j):
                    continue
                e = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                P = [V(*S((a % nu if cierra else a) / nu, b / nv)) for a, b in e]
                if np.linalg.norm(P[0] - P[2]) < 1e-3:
                    continue
                c = sum(P) / 4
                k = 2 * marco * min(1.0, 6.0 / max(1.0, np.linalg.norm(P[0] - P[2]) ** 0.5))
                Q = [p + (c - p) * k for p in P]
                t = tono(i, j) if callable(tono) else tono
                (self.vidrio if vidrio else self).pon(Q, [(0, 1, 2), (0, 2, 3)], np.array([lin(t), lin(t), mezcla(t, 0xFFFFFF, 0.22 * brillo), mezcla(t, 0xFFFFFF, 0.1 * brillo)]), sombra)
                self.pon(P + Q, [(a, (a + 1) % 4, (a + 1) % 4 + 4) for a in range(4)] + [(a, (a + 1) % 4 + 4, a + 4) for a in range(4)], junta, sombra)

    def vela(self, p, punta, ancho, tono="solar", forma="hoja", comba=0.14, cae=0.12, mira=UP, nu=None, nw=None, canto=MARFIL):
        """A sail from `p` to `punta`: a solar roof, or a petal («lila», «rosa», «vidrio»). `forma`: «hoja» (both ends pointed), «ala» (wide where
        it is born) or «techo» (wide all along). `comba`: how much it arches along; `cae`: how much across; `mira`: where its face looks."""
        p, q = V(*p), V(*punta)
        d = q - p
        L = np.linalg.norm(d)
        d = d / L
        l = uni(np.cross(d, V(*mira)))
        nn = np.cross(l, d)
        W = {
            "hoja": lambda t: math.sin(math.pi * (0.04 + 0.96 * t) ** 0.8) ** 0.75 if t < 1 else 0.0,
            "ala": lambda t: max(0.0, 1 - t**1.7) ** 0.8 * (0.62 + 0.38 * min(1, t / 0.3)),
            "techo": lambda t: max(0.0, 1 - abs(2 * t - 1) ** 3.2) ** 0.5 * 0.94 + 0.06,
        }[forma]
        S = lambda t, s, o=0.0: p + d * L * t + nn * (comba * L * 4 * t * (1 - t) * 0.5 + comba * L * 0.5 * t * t - cae * ancho * (2 * s - 1) ** 2 + o) + l * (s - 0.5) * ancho * W(t)
        nu, nw = nu or fin(6, 10), nw or fin(4, 6)
        PAR = {"solar": (SOLAR, SOLAR2), "lila": (LILA, LILA3), "rosa": (0xF2C8E4, 0xFFF0F4), "verde": (0x8CC86A, 0xC8F0A8), "esmeralda": (0x2E8A50, 0x9CDC78), "oro": (0xE8A83C, 0xFFE9A8), "cristal": (0x8CD0CC, 0xE4F8EC), "marfil": (MARFIL, 0xFFFFFF)}
        g = max(0.35, ancho * 0.022)
        if tono == "vidrio":
            self.piel(lambda a, b: S(a, b), nu, nw, TURQUESA, ORO, 0.05, True)
        else:
            a, b = PAR[tono]
            ts = np.linspace(0, 1, nu + 1)
            if tono == "solar":
                self.piel(lambda u, v: S(u, v, g), nu, nw, lambda i, j: mezcla(a, b, 0.25 + 0.5 * ((i * 3 + j * 5) % 4) / 3), 0xDCE6FF, 0.04)
            else:  # a petal: its skin, its midrib and the veins that leave it, on both faces
                self.malla([[S(t, q, g * 0.3) for q in (0, 0.25, 0.5, 0.75, 1)] for t in ts], np.array([[mezcla(a, b, abs(q - 0.5) * 0.9 + 0.5 * t) for q in (0, 0.25, 0.5, 0.75, 1)] for t in ts]), 0.4, False)
                for o in (g * 0.9, -g * 1.6):
                    self.tubo([S(t, 0.5, o) for t in (0, 0.35, 0.7, 0.97)], [g * 0.7, g * 0.5, g * 0.15], ORO2, 4, 5, 0.3)
                    for i in range(fin(4, 7)):
                        t = 0.1 + 0.68 * i / fin(3, 6)
                        for s in (0.04, 0.96):
                            self.tubo([S(t, 0.5, o), S(min(0.99, t + 0.1), 0.5 + (s - 0.5) * 0.55, o), S(min(0.99, t + 0.15), s, o)], g * 0.3, ORO2, 3, 4, 0.3)
            self.malla([[S(t, s, -g) for s in (0, 0.5, 1)] for t in ts], np.array([mezcla(MARFIL, LILA3, t) for t in ts]), 0.7, False)
        # its rim: ivory and gold all round
        ts = np.linspace(0, 1, fin(9, 17))
        borde = [(t, 0.0) for t in ts] + [(t, 1.0) for t in ts[::-1]]
        B = [S(t, s) for t, s in borde]
        C = S(0.5, 0.5)
        fuera = [b + uni(b - C - d * ((b - C) @ d) * 0.5) * g * 1.5 for b in B]
        self.malla([[b + nn * g * 1.3 for b in B], [b + nn * g * 0.9 for b in fuera], [b - nn * g * 1.1 for b in fuera], [b - nn * g * 1.2 for b in B]], np.array([lin(ORO2), lin(ORO), lin(canto), lin(canto)]), 0.5)
        return S

    def pala(self, ps, ancho, grueso=1.0, mira=V(0, 0, 1), c=MARFIL, oro=ORO, n=None, c2=None):
        """A blade along a curve, ivory with golden edges: what these buildings' ribs, spines and arches are. `mira`: where its face looks."""
        P = curva(ps, n or max(3, (len(ps) - 1) * fin(4, 8)))
        T = np.gradient(P, axis=0)
        W = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(ancho))), np.atleast_1d(ancho)) / 2
        forma = ((-1, 0, 1), (-0.86, 0.62, 1), (-0.72, 0.7, 0), (0, 1, 0), (0.72, 0.7, 0), (0.86, 0.62, 1), (1, 0, 1), (0.8, -0.7, 0), (-0.8, -0.7, 0))
        filas, col = [], []
        for i, p in enumerate(P):
            t = uni(T[i])
            m = mira(i / (len(P) - 1)) if callable(mira) else mira
            l = uni(np.cross(t, m))
            nn = np.cross(l, t)
            k = mezcla(c, c2 if c2 is not None else c, i / (len(P) - 1))
            filas.append([p + l * a * W[i] + nn * b * grueso * min(1, W[i] * 1.6 / grueso) for a, b, _ in forma])
            col.append([lin(oro) if o else k for _, _, o in forma])
        self.malla(filas, np.array(col), 0.7)

    def camino(self, ps, ancho, c=MARFIL, baranda=True, n=None, bajo=MARFIL2, pretil=1.5):
        """A ramp or a walk in the air: its floor, its golden edges, its belly and its parapets."""
        P = curva(ps, n or max(3, (len(ps) - 1) * fin(5, 10)))
        T = np.gradient(P, axis=0) * V(1, 0, 1)
        W = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(ancho))), np.atleast_1d(ancho)) / 2
        L = np.array([uni(V(t[2], 0, -t[0])) for t in T]) * W[:, None]
        h = pretil if baranda else 0.25
        f = [P - L * 0.7 - UP * 1.5, P - L - UP * 0.5, P - L + UP * h, P - L * 0.95 + UP * h, P - L * 0.93, P + L * 0.93, P + L * 0.95 + UP * h, P + L + UP * h, P + L - UP * 0.5, P + L * 0.7 - UP * 1.5]
        col = [lin(x) for x in (bajo, ORO, MARFIL, ORO2, c, c, ORO2, MARFIL, ORO, bajo)]
        self.malla(np.stack(f, 1), np.array([col] * len(P)), 0.9)

    def piso_(self, x, y, z, rx, rz=None, suelo=SENDA, verde=0, grueso=1.6, baranda=True, n=None, bajo=MARFIL2, canto=MARFIL):
        """An oval deck: floor, ivory edge between two golden lines, rounded belly, glass rail, and `verde` plants on its rim."""
        rz = rz or rx
        o, n = rz / rx, n or fin(22, 40)
        g = grueso
        self.torno(x, z, [(0.01, y, suelo), (rx * 0.94, y, suelo)], suelo, n, ovalo=o)
        self.torno(x, z, [(rx * 0.94, y + 0.35, ORO2), (rx, y + 0.3, ORO), (rx * 1.012, y - g * 0.25, canto), (rx, y - g * 0.8, canto), (rx * 0.985, y - g, ORO), (rx * 0.86, y - g * 1.5, bajo), (rx * 0.45, y - g * 2.0, mezcla(bajo, 0x8A7460, 0.4))], canto, n, 0.8, ovalo=o)
        if baranda:
            self.torno(x, z, [(rx * 0.955, y + 1.5, ORO2), (rx * 0.965, y + 1.85, ORO2)], ORO, n, 0.4, ovalo=o)
            self.vidrio.torno(x, z, [(rx * 0.96, y + 0.3), (rx * 0.96, y + 1.5)], 0xC8F0FF, n, 0.2, ovalo=o)
        self.verde(lambda a: V(x + math.sin(a) * rx * 0.97, y + 0.3, z + math.cos(a) * rz * 0.97), verde, min(3.2, rx * 0.2 + 0.8))

    def verde(self, P, n, r, flor=0.25, cae=0.5, desde=0.0, arco=TAU):
        """Plants along a rim `P(angle)`: tufts, violet flowers by turns, and vines over the edge."""
        for i in range(n):
            p = P(desde + (i + self.az.uniform(0.1, 0.9)) / n * arco)
            if self.az.random() < flor:
                self.flores(p, r * 0.75, self.az.choice((VIOLETA, ROSA)))
            else:
                self.mata(p, r * self.az.uniform(0.75, 1.15), VERDES, 3)
            if self.az.random() < cae:
                self.cuelga(p + UP * 0.2, r * self.az.uniform(1.6, 3.6), self.az.choice(VERDES), 0xB4DA3C, r * 0.5)

    def sala(self, x, y, z, rx, rz, alto, dentro="luz", n=None, abre=1.0, arco=(0, TAU), postes=True):
        """A round room of glass: what is lit inside, its floor of light, its mullions; `abre`: its top's radius against its foot's."""
        n = n or fin(18, 32)
        a0, a1 = arco
        m = n
        TONOS = {"luz": [(0xDC9438, 0xFFE8A8), (0xF0B450, 0xFFF0C0), (0x4E98A8, 0xB4ECEC), (0xC07A2C, 0xFFDC90)], "agua": [(0x1C94BC, 0x7CE0F0), (0x1478A4, 0x54C8E4)], "frio": [(0x2A7088, 0x8CD4DC), (0x1E5A78, 0x62B4C8), (0xC89848, 0xFFE0A0)], "verde": [(0x3E8A1E, 0xA4D84A), (0x2E7028, 0x78C04A), (0x549C2A, 0xD0F080)], None: [(0, 0)]}[dentro]
        P = lambda a, k, h: V(x + math.sin(a) * rx * k, y + h, z + math.cos(a) * rz * k)
        for j in range(m):
            b0, b1 = a0 + (a1 - a0) * j / m, a0 + (a1 - a0) * (j + 1) / m
            lo, hi = TONOS[(j * 5 + j // 3) % len(TONOS)]
            if dentro:
                self.pon([P(b0, 0.93, 0), P(b1, 0.93, 0), P(b1, 0.93 * abre, alto), P(b0, 0.93 * abre, alto)], [(0, 1, 2), (0, 2, 3)], np.array([lin(lo), lin(lo), lin(hi), lin(hi)]), 0.25)
            self.vidrio.pon([P(b0, 1, 0), P(b1, 1, 0), P(b1, abre, alto), P(b0, abre, alto)], [(0, 1, 2), (0, 2, 3)], mezcla(0x9CDCEC, 0xFFFFFF, 0.5 * ((j * 7) % 5 == 0)), 0.0)
            if postes:
                w = (b1 - b0) * 0.06
                self.pon([P(b0 - w, 1.01, 0), P(b0 + w, 1.01, 0), P(b0 + w, abre * 1.01, alto), P(b0 - w, abre * 1.01, alto)], [(0, 1, 2), (0, 2, 3)], ORO if j % 3 == 0 else MARFIL, 0.5)
        for h in np.linspace(0, 1, max(2, round(alto / 8)) + 1)[:-1]:
            k = 1 + (abre - 1) * h
            self.malla([[P(a0 + (a1 - a0) * j / m, k * 1.012, alto * h + e) for j in range(m + 1)] for e in (0, 0.4)], ORO if h else MARFIL, 0.5, False)

    def domo(self, x, y, z, rx, rz, alto, tono=0x9CDCEC, nu=None, nv=None, vidrio=True, junta=MARFIL, marco=0.05, giro=0.0, arco=TAU, abre=1.0):
        """Half an egg of panes, of glass or of a skin."""
        nu, nv = nu or fin(12, 20), nv or fin(4, 6)
        S = lambda u, v: (x + math.sin(giro + u * arco) * rx * math.cos(v * math.pi / 2 * abre), y + math.sin(v * math.pi / 2 * abre) * alto, z + math.cos(giro + u * arco) * rz * math.cos(v * math.pi / 2 * abre))
        self.piel(S, nu, nv, tono, junta, marco, vidrio, arco > TAU - 0.01)

    def arcos(self, P, alto, hondo=1.6, dentro=(0xD08A34, 0xFFE6A8), c=MARFIL, gente=0, k=0.86, oro=ORO):
        """An arcade along the points `P` [(x, y, z)…], `alto` high (one, or one a point): each bay a round arch with its golden rim, lit behind."""
        H = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(alto))), np.atleast_1d(alto))
        m = fin(6, 12)
        for i in range(len(P) - 1):
            a, b = V(*P[i]), V(*P[i + 1])
            t = b - a
            f = uni(np.cross(UP, t))  # outwards: to the left hand of who walks from a to b seen from above
            f = -f if f[2] < 0 and abs(f[2]) > 0.3 else f
            h = lambda s: H[i] + (H[i + 1] - H[i]) * s
            A = [(0.5 - 0.445 * math.cos(q), k * math.sin(q) ** 0.62) for q in np.linspace(0, math.pi, m + 1)]
            A = [(A[0][0], 0.0), *A[1:-1], (A[-1][0], 0.0)]
            C = [a + t * s + UP * h(s) * y for s, y in A]
            D = [a + t * (s if 0 < j < m else (0 if j == 0 else 1)) + UP * h(s) for j, (s, _) in enumerate(A)]
            self.malla([D, C], np.array([lin(0xFFFFFF if c == MARFIL else c), lin(c)]), 0.7, False)
            self.cara([a, C[0], D[0]], c, 0.7)
            self.cara([b, C[-1], D[-1]], c, 0.7)
            self.malla([[p + f * 0.25 for p in C], [(p - (a + t * 0.5)) * 0.955 + a + t * 0.5 + f * 0.25 if j not in (0, m) else p * V(1, 0, 1) * 1 + UP * p[1] + t * (0.02 if j == 0 else -0.02) + f * 0.25 for j, p in enumerate(C)]], oro, 0.4, False)
            # what is behind: two panes lit from below, and their mullion
            e = -f * hondo
            for s0, s1, q in ((0.06, 0.36, 0), (0.36, 0.64, 1), (0.64, 0.94, 2)):
                y = k * 0.97
                lo, hi = (dentro if q != (i % 3) else (mezcla(dentro[0], NOCHE, 0.6), mezcla(dentro[1], 0x9CD8DC, 0.6)))
                self.pon([a + t * s0 + e, a + t * s1 + e, a + t * s1 + e + UP * h(s1) * y, a + t * s0 + e + UP * h(s0) * y], [(0, 1, 2), (0, 2, 3)], np.array([lin(lo), lin(lo), lin(hi), lin(hi)]), 0.2)
                self.pon([a + t * (s1 - 0.012) + e * 0.9, a + t * (s1 + 0.012) + e * 0.9, a + t * (s1 + 0.012) + e * 0.9 + UP * h(s1) * y, a + t * (s1 - 0.012) + e * 0.9 + UP * h(s1) * y], [(0, 1, 2), (0, 2, 3)], MARFIL, 0.3)
            if i < gente:
                self.persona(a + t * 0.5 + f * 2.5, math.degrees(math.atan2(f[0], f[2])))

    def patas(self, x, y, z, rx, rz, alto, n=5, giro=0.0, pie=0.35, w=1.6):
        """What holds a deck from below: ivory blades that open as branches from a narrow foot."""
        for i in range(n):
            a = giro + i / n * TAU
            d = V(math.sin(a) * rx, 0, math.cos(a) * rz)
            o = V(x, y, z)
            self.pala([o + d * pie, o + d * (pie + 0.06) + UP * alto * 0.5, o + d * 0.62 + UP * alto * 0.85, o + d * 0.93 + UP * alto], [w * 1.2, w * 0.8, w * 1.2, w * 1.8], w * 0.35, uni(V(-d[2], 0, d[0])))

    def ascensor(self, x, z, y0, y1, r, c=0x8CE8FF):
        """A lift: a tube of blue light between golden rings."""
        self.torno(x, z, [(r * 0.7, y0, 0x2A98C8), (r * 0.7, (y0 + y1) / 2, 0x58CCE8), (r * 0.7, y1, c)], c, 8, 0.1)
        self.vidrio.torno(x, z, [(r, y0), (r, y1)], 0xD8F8FF, 10, 0.0)
        n = max(2, round((y1 - y0) / 9))
        for i in range(n + 1):
            y = y0 + (y1 - y0) * i / n
            self.torno(x, z, [(r * 1.04, y - 0.5, ORO), (r * 1.1, y, ORO2), (r * 1.04, y + 0.5, ORO)], ORO, 10, 0.4)
        for i in range(4):
            a = (i + 0.5) / 4 * TAU
            q = V(math.sin(a), 0, math.cos(a)) * r * 1.02
            self.tubo([V(x, y0, z) + q, V(x, y1, z) + q], r * 0.09, MARFIL, 4, 1, 0.5)

    # ── What is alive ─────────────────────────────────────────────────────────────────────────────────────────────
    def arbol(self, p, alto, ancho, tonos=OSCUROS, c=0x7A5636, flor=None):
        """A cloud-forest tree: a bent trunk, its crown in flat clumps, vines under it (or all in flower)."""
        p = V(*p)
        g = self.az.random() * TAU
        d = V(math.sin(g), 0, math.cos(g)) * alto * 0.12
        t = p + d + UP * alto * 0.66
        self.tubo([p - UP * 0.8, p + d * 0.2 + UP * alto * 0.3, t], [alto * 0.085, alto * 0.05, alto * 0.04], c, 5, 3, 1.0, mezcla(c, 0xB89468, 0.3), 0.1)
        for i in range(3):
            a = g + i * 2.1
            e = V(math.sin(a), 0, math.cos(a))
            self.tubo([p + d * 0.6 + UP * alto * 0.48, t + e * ancho * 0.5], [alto * 0.035, alto * 0.015], c, 4, 1)
        T = [flor, mezcla(flor, 0xFFFFFF, 0.25), mezcla(flor, 0x7A4AB8, 0.2)] if flor else tonos
        bajo = 0x6A3A8A if flor else 0x2E6412
        if FINO:
            self.lobulos(t + UP * alto * 0.12, ancho, alto * 0.24, T, 6, hojas=30, bajo=bajo)
            return
        for i in range(5):  # clumps, flat below and light above, and tufts over them
            a, k = g + i * 1.257, 0.0 if i == 4 else 0.55
            q = t + V(math.sin(a) * ancho * k, alto * (0.1 if k else 0.2), math.cos(a) * ancho * k)
            self.bola(q, (ancho * 0.55, alto * 0.16, ancho * 0.55), mezcla(T[i % 3], bajo, 0.7), T[i % 3], 7, 3, 0.7)
        for i in range(9):
            a = i * 2.39996 + g
            k = math.sqrt((i + 0.5) / 9) * 0.95
            self.roseta(t + V(math.sin(a) * ancho * k, alto * (0.34 - 0.24 * k * k), math.cos(a) * ancho * k), V(math.sin(a) * k * 0.8, 1, math.cos(a) * k * 0.8), ancho * 0.3, [mezcla(x, 0xF0FA90 if not flor else 0xFFF0FF, 0.22) for x in T], 5)

    def persona(self, p, a=0.0, ropa=None):
        """Somebody: a robe and a head (the war's, taller: to be read from its sky)."""
        h = fin(4.0, 1.75)
        c = ropa if ropa is not None else self.az.choice(ROPA)
        p = V(*p)
        self.torno(p[0], p[2], [(h * 0.15, p[1], mezcla(c, 0x8A8098, 0.3)), (h * 0.1, p[1] + h * 0.5, c), (h * 0.14, p[1] + h * 0.76, c), (h * 0.04, p[1] + h * 0.84, 0xE2B48C)], c, 5, 0.4)
        self.bola(p + UP * h * 0.92, h * 0.085, 0xE2B48C, 0x2A1C16, 5, 3, 0.3)

    def grupo(self, sitios, y=0.0):
        for x, z in sitios:
            self.persona((x, y, z))
            if FINO:
                self.persona((x + 1.4, y, z + 0.7))

    # ── The island ────────────────────────────────────────────────────────────────────────────────────────────────
    def isla(self, lago, salto, rx=80.0, rz=62.0, hondo=33.0, arboles=(), flores=10, senda=(), claro=(), nenufares=6):
        """The flying island: its ground, its crag with roots, its lake [x, z, rx, rz] and the waterfall at `salto` degrees. `arboles`: [(x, z, height,
        width, flower?)…]; `senda`: the walk that comes in [(x, z)…]; `claro`: round places with nothing planted [(x, z, r)…]."""
        n = fin(48, 84)
        f1, f2 = self.az.random() * TAU, self.az.random() * TAU
        R = lambda a: 1 + 0.05 * math.sin(3 * a + f1) + 0.035 * math.sin(5 * a + f2) + 0.02 * math.sin(11 * a + f1)
        B = lambda a, k=1.0, y=0.0: V(math.sin(a) * rx * R(a) * k, y, math.cos(a) * rz * R(a) * k)
        self.borde, self.talla, self.hondo = B, (rx, rz), hondo
        A = [i / n * TAU for i in range(n)]
        # the ground, greener to its rim
        filas = [[B(a, k, -0.05 if k < 0.9 else -0.5 * (k > 0.97)) for a in A] for k in (0.0, 0.35, 0.65, 0.86, 1.0)]
        col = [[mezcla(t, 0xC0D84A, self.az.uniform(0, 0.35)) for _ in A] for t in (0x9CC04A, PRADO, PRADO, 0x62A022, 0x4C8A1C)]
        self.malla(filas, np.array(col), 0.8)
        # the crag: a lip of earth, ledges, and points that hang
        pico = [0.55 + 0.45 * abs(math.sin(a * 4.5 + f1)) * (0.6 + 0.4 * abs(math.sin(a * 2 + f2))) + self.az.uniform(-0.08, 0.08) for a in A]
        filas, col = [], []
        for k, h, t, tem in ((1.0, 0.018, 0x4C8A1C, 0), (0.985, 0.1, 0x7A6248, 0.01), (0.93, 0.28, ROCA, 0.03), (0.8, 0.5, mezcla(ROCA, ROCA2, 0.4), 0.05), (0.58, 0.74, mezcla(ROCA, ROCA2, 0.75), 0.07), (0.3, 0.92, ROCA2, 0.06), (0.0, 1.0, ROCA2, 0)):
            filas.append([B(a, k * (1 + self.az.uniform(-tem, tem) * 1.3), -hondo * h * (pico[i] if 0.05 < h < 0.95 else 1) - self.az.uniform(0, tem) * 20) for i, a in enumerate(A)])
            col.append([mezcla(t, 0xF4E4D4 if i % 2 else 0x4A3C48, self.az.uniform(0.05, 0.4)) for i in range(n)])
        self.malla(filas, np.array(col), 0.15)
        for i in range(fin(16, 30)):
            a = (i + self.az.random()) / fin(16, 30) * TAU
            k = self.az.uniform(0.45, 0.9)
            p = B(a, k, -hondo * (0.9 - 0.62 * k))
            r, h = self.az.uniform(3, 6), self.az.uniform(6, 13)
            self.torno(p[0], p[2], [(r, p[1] + 3, ROCA), (r * 0.7, p[1] - h * 0.3, mezcla(ROCA, ROCA2, 0.5)), (0.05, p[1] - h, ROCA2)], ROCA, 5, 0.1, self.az.random())
        # roots over the crag, in front above all
        for i in range(fin(12, 22)):
            a = self.az.uniform(-1.9, 1.9) if i % 4 else self.az.uniform(0, TAU)
            t = self.az.uniform(-0.12, 0.12)
            self.tubo([B(a, 0.99, -1), B(a + t * 0.5, 1.0, -hondo * 0.16), B(a + t, 0.93, -hondo * 0.34), B(a + t * 1.6, 0.82, -hondo * 0.55)], [0.9, 0.7, 0.5, 0.15], 0xC89C64, 4, 6, 0.5, 0x8A6640)
        # the lake: a floor of light, rings, lilies, stones on its shore
        x, z, lx, lz = lago
        self.lago = lago
        m = fin(26, 48)
        g1 = self.az.random() * TAU
        O = lambda a, k: (x + math.sin(a) * lx * k * (1 + 0.07 * math.sin(3 * a + g1)), 0.25, z + math.cos(a) * lz * k * (1 + 0.07 * math.sin(3 * a + g1)))
        self.orilla = O
        self.malla([[O(j / m * TAU, k) for j in range(m)] for k in (0.0, 0.3, 0.65, 0.92, 1.0)], np.array([lin(0x6AE4F0), lin(0x20B4D2), lin(0x0E86B0), lin(0x0C78A0), lin(0x58C8D4)]), 0.15)
        for k in (0.24, 0.36, 0.5):
            self.malla([[V(*O(j / m * TAU, k + e)) + UP * 0.12 for j in range(m)] for e in (0, 0.02)], BRILLO, 0.0)
        b = rad(salto)
        caida = B(b, 1.0)
        for i in range(fin(20, 36)):
            a = (i + self.az.uniform(-0.3, 0.3)) / fin(20, 36) * TAU
            p = V(*O(a, 1.06))
            if np.linalg.norm((p - caida) * V(1, 0, 1)) < 11:
                continue
            if i % 2:
                r = self.az.uniform(1.6, 3.2)
                self.bola(p + UP * r * 0.15, (r, r * 0.7, r * 0.85), 0x7E7A80, 0xC4BEBC, 6, 3, 0.8)
            else:
                self.mata(p, self.az.uniform(1.8, 2.8), VERDES, 3)
        for i in range(nenufares):
            a = 2.4 + i * 0.5 + self.az.uniform(-0.2, 0.2)
            q = V(*O(a + math.pi, self.az.uniform(0.6, 0.85))) + UP * 0.2
            self.torno(q[0], q[2], [(0.01, q[1], 0xC0DC4A), (self.az.uniform(1.6, 2.4), q[1], 0x6FB022)], 0x6FB022, 8, 0.3, 0.3, TAU * 0.9)
            if i % 3 == 1:
                for j in range(6):
                    d, _ = dirs(j * 60)
                    self.hoja(q + UP * 0.2, d + UP * 0.8, 2.4, 0.5, 0xF6A8DC, 0xFFF0FA, 0.0, sombra=0.2)
        # the waterfall: from the lake to the rim, and down
        c0 = V(*O(math.atan2((caida[0] - x) / lx, (caida[2] - z) / lz), 0.95))
        d = uni((caida - c0) * V(1, 0, 1)) if np.linalg.norm(caida - c0) > 1 else dirs(salto)[0]
        l = V(d[2], 0, -d[0])
        w = 7.5
        filo = B(b, 1.02)
        C = curva([c0 + UP * 0.35, (c0 + filo) / 2 + UP * 0.35, filo + UP * 0.3, filo + d * 3.5 - UP * 6, filo + d * 5 - UP * 24, filo + d * 5.6 - UP * 52], 15)
        for o, a0, t, t2 in ((0, 1.0, 0x5CDCF4, 0xD4FAFF), (0.35, 0.16, BRILLO, 0xFFFFFF)):
            for s in ((0,) if a0 == 1 else (-0.75, -0.38, 0.04, 0.42, 0.8)):
                self.malla([[p + l * w * (s + e * a0) * (1 - 0.2 * i / 15) + (d + UP) * (o + 0.5 * (1 - abs(e)) * (a0 == 1)) for e in (-1, -0.5, 0, 0.5, 1)] for i, p in enumerate(C)], np.array([mezcla(t, t2, max(0, i - 4) / 11) for i in range(16)]), 0.0, False)
        for i in range(fin(0, 8)):
            self.bola(C[-1] + V(self.az.uniform(-7, 7), self.az.uniform(-1, 5), self.az.uniform(-3, 3)), self.az.uniform(1.4, 3), 0xC8F0FA, 0xFFFFFF, 6, 3, 0.0)
        # the walk
        if senda:
            self.malla([[p - q, p + q] for p, q in self._lados(curva([V(a, 0.12, c) for a, c in senda], 12), 4.2)], SENDA, 0.8, False)
            for s in (-1, 1):
                P = [p + q * s for p, q in self._lados(curva([V(a, 0.1, c) for a, c in senda], 12), 4.4)]
                self.malla([[p + UP * 1.4 for p in P], [p + UP * 1.9 for p in P]], ORO, 0.5, False)
                for p in P[::2]:
                    self.caja(p, (0.5, 1.9, 0.5), ORO)
        # what grows: the rim, all round
        libre = lambda p, k=0.0: all((p[0] - a) ** 2 + (p[2] - c) ** 2 > (r + k) ** 2 for a, c, r in claro) and ((p[0] - x) / (lx + 3)) ** 2 + ((p[2] - z) / (lz + 3)) ** 2 > 1
        nb = fin(46, 90)
        for i in range(nb):
            a = (i + self.az.random() * 0.7) / nb * TAU
            p = B(a, self.az.uniform(0.9, 0.985), 0)
            if np.linalg.norm(p - caida) < 9 or any(np.linalg.norm(p - V(u, 0, w_)) < 7 for u, w_ in senda[:1]):
                continue
            r = self.az.uniform(3.6, 6.2)
            if i % 4 == 1:
                self.flores(p, r * 0.85, VIOLETA if i % 8 == 1 else ROSA)
            else:
                self.mata(p, r, VERDES, 4)
            if self.az.random() < 0.75:
                self.cuelga(B(a, 1.01, 0), self.az.uniform(6, 15), self.az.choice(VERDES), 0xB4DA3C, 2.6)
        for i in range(flores * 6):
            a, k = self.az.uniform(0, TAU), self.az.uniform(0.5, 0.9)
            p = B(a, k)
            if libre(p, 2):
                (self.flores(p, 2.8, self.az.choice((VIOLETA, ROSA))) if i % 3 == 0 else self.mata(p, 3.6, VERDES, 3))
        for i in range(fin(16, 34)):  # the wood behind and at its sides
            a = rad(self.az.uniform(62, 298))
            p = B(a, self.az.uniform(0.74, 0.93))
            if libre(p, 3):
                h = self.az.uniform(10, 17) * (1 if abs(a - math.pi) < 1.5 else 0.75)
                self.arbol(p, h, h * 0.58, OSCUROS if i % 2 else VERDES, flor=(VIOLETA if i % 5 == 0 else None))
        for q in arboles:
            self.arbol((q[0], 0, q[1]), q[2], q[3], flor=q[4] if len(q) > 4 else None)

    def _lados(self, P, ancho):
        T = np.gradient(P, axis=0)
        return [(p, uni(V(t[2], 0, -t[0])) * ancho) for p, t in zip(P, T)]

    def estandarte(self, p, a, ancho, largo, signo):
        """The building's banner: a golden rim, the cloth (it takes its side's colour) and its sign, facing `a` degrees."""
        d, l = dirs(a)
        p = V(*p)
        q = lambda x, y, o=0.0: p + l * x * ancho / 2 - UP * y * largo + d * o
        F = [(-1, 0), (1, 0), (1, 0.84), (0, 1), (-1, 0.84)]
        self.cara([q(x, y) for x, y in F], ORO2, 0.3)
        self.cara([q(x, y, -0.3) for x, y in F], ORO, 0.3)
        self.tela.pon([q(x * 0.84, 0.46 + (y - 0.46) * 0.92, 0.3) for x, y in F], [(0, 1, 2), (0, 2, 4), (4, 2, 3)], 0xFFFFFF, 0.3)
        signo(lambda ps, c=ORO2: self.cara([q(x * 0.84, 0.45 - y * 0.42 * ancho / largo, 0.6) for x, y in ps], c, 0.1))
        self.tubo([q(-1.2, -0.01), q(1.2, -0.01)], ancho * 0.05, ORO, 5, 1)


# ── THE SIGNS ─────────────────────────────────────────────────────────────────────────────────────────────────────
def _hoja(x, y, a, L, w):
    s, c = math.sin(a), math.cos(a)
    return [(x, y), (x + s * L / 2 + c * w, y + c * L / 2 - s * w), (x + s * L, y + c * L), (x + s * L / 2 - c * w, y + c * L / 2 + s * w)]


def s_planta(f):
    for a, L in ((0, 1.0), (1.0, 0.85), (-1.0, 0.85)):
        f(_hoja(0, -0.15, a, L, 0.2))
    f([(-0.06, -0.9), (0.06, -0.9), (0.05, 0), (-0.05, 0)])


def s_sol(f):
    f([(math.sin(i / 12 * TAU) * 0.38, math.cos(i / 12 * TAU) * 0.38) for i in range(12)])
    for i in range(8):
        f(_hoja(math.sin(i / 8 * TAU) * 0.48, math.cos(i / 8 * TAU) * 0.48, i / 8 * TAU, 0.45, 0.12))


def s_engrane(f):
    C = lambda r, i: (math.sin(i / 16 * TAU) * r, math.cos(i / 16 * TAU) * r)
    for i in range(16):
        f([C(0.32, i), C(0.66 if i % 2 else 0.66, i), C(0.66, i + 1), C(0.32, i + 1)])
        if i % 2:
            f([C(0.64, i), C(0.9, i + 0.1), C(0.9, i + 0.9), C(0.64, i + 1)])


def s_gota(f):
    f([(0, 0.95), *[(math.sin(a) * 0.56, -0.25 - math.cos(a) * 0.56 * -1) for a in np.linspace(1.1, TAU - 1.1, 11)]])
    f([(math.sin(i / 10 * TAU) * 0.22 + 0.08, math.cos(i / 10 * TAU) * 0.22 - 0.35) for i in range(10)], 0x54D4F4)


def s_loto(f):
    for a in (1.15, -1.15, 0.6, -0.6, 0):
        f(_hoja(0, -0.6, a, 1.35, 0.24), ORO2 if a else 0xFFF6D8)


def s_atomo(f):
    for g in (0, 1.05, 2.1):
        P = [(math.cos(a) * 0.95 * math.cos(g) - math.sin(a) * 0.32 * math.sin(g), math.cos(a) * 0.95 * math.sin(g) + math.sin(a) * 0.32 * math.cos(g)) for a in np.linspace(0, TAU, 17)]
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            f([(x0 * 0.9, y0 * 0.9), (x0, y0), (x1, y1), (x1 * 0.9, y1 * 0.9)])
    f([(math.sin(i / 10 * TAU) * 0.2, math.cos(i / 10 * TAU) * 0.2) for i in range(10)], 0x8CF0FF)


def s_nudo(f):
    P = [((math.sin(a) + 2 * math.sin(2 * a)) * 0.31, (math.cos(a) - 2 * math.cos(2 * a)) * 0.31) for a in np.linspace(0, TAU, 31)]
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        n = uni(V(y0 - y1, x1 - x0)) * 0.09
        f([(x0 - n[0], y0 - n[1]), (x0 + n[0], y0 + n[1]), (x1 + n[0], y1 + n[1]), (x1 - n[0], y1 - n[1])])


def s_cruz(f):
    s_loto(lambda ps, c=ORO2: f([(x, y - 0.25) for x, y in ps], c))
    for a, b in ((0.1, 0.34), (0.34, 0.1)):
        f([(-a, 0.62 - b), (a, 0.62 - b), (a, 0.62 + b), (-a, 0.62 + b)], 0xFFFFFF)


# ── THE SMALL COMMANDERS OF THE WATER, each with its own shape ─────────────────────────────────────────────────────
def agranda(M, k=1.35):
    """Its small Commander, larger about its foot, as the plates draw it."""
    (p, h, w), = M.sitios
    M.mini.v = [p + (v - p) * k for v in M.mini.v]
    M.sitios = [(p, h * k, w * k)]
    return M


def _ondas(M, x, z):
    for r in (3, 5.5, 8.5):
        M.torno(x, z, [(r, 0.55, VIVA2), (r + 0.5, 0.55, VIVA2)], VIVA2, 20, 0.0)


def _hilo(M, ps, r, n=None, c=VIVA, c2=VIVA2, lados=6):
    M.tubo(ps, r, c, lados, n, 0.0, c2)


def _figura(M, o, h, brazos, pelo=1, falda=True):
    """A woman of water from the waist up, `h` tall: its skirt, a whirl. `brazos`: [(elbow, hand)…] from the shoulders, in heights."""
    q = lambda x, y, z=0.0: V(*o) + V(x, y, z) * h
    if falda:
        M.tubo([q(0.05, 0), q(-0.1, 0.16), q(0.02, 0.34), q(0, 0.5)], np.array([0.13, 0.1, 0.085, 0.06]) * h, VIVA, 8, 9, 0.0, VIVA2)
    M.tubo([q(0, 0.48), q(0, 0.56), q(0, 0.68), q(0, 0.76)], np.array([0.06, 0.052, 0.085, 0.035]) * h, VIVA, 7, 6, 0.0, VIVA2)
    M.bola(q(0, 0.84), (h * 0.058, h * 0.072, h * 0.06), 0x8CE4FC, 0xF0FFFF, 7, 5, 0.0)
    for s, (c, m) in zip((1, -1), brazos):
        _hilo(M, [q(s * 0.075, 0.72), q(*c), q(*m)], [h * 0.03, h * 0.024, h * 0.014], 6)
    for i in range(4):
        y = 0.88 - i * 0.03
        _hilo(M, [q(0.02 * pelo, y), q(0.14 * pelo, y + 0.05), q(0.24 * pelo, y - 0.02 - i * 0.02), q(0.34 * pelo, y + 0.03 - i * 0.03)], [h * 0.035, h * 0.028, h * 0.016, 0.05], 7)


def mini_danza(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 23, 17):
        _ondas(M, x, z)
        _figura(M, o, 23, [((0.2, 0.62, 0.05), (0.3, 0.5, 0.1)), ((-0.2, 0.6, 0.05), (-0.32, 0.66, 0.1))])
        for g, k in ((0, 1), (2.1, 0.8), (4.2, 0.9)):
            _hilo(M, [V(x + math.sin(g + t * 4.4) * (7.5 - 3.5 * t) * k, 0.8 + t * 12, z + math.cos(g + t * 4.4) * (6 - 3 * t) * k) for t in np.linspace(0, 1, 7)], [0.9, 0.8, 0.5, 0.1], 14)


def mini_roseta(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 23, 24):
        _ondas(M, x, z)
        c = V(x, 12.5, z)
        _hilo(M, [V(x, 0.4, z), V(x, 6, z)], [2.2, 1.0], 3)
        M.tubo([c + V(math.sin(a), math.cos(a), 0) * 5.4 for a in np.linspace(0, TAU, 21)], 0.5, VIVA2, 5, 30, 0.0)
        M.cara([c + V(math.sin(a) * 5.2, math.cos(a) * 5.2, -0.4) for a in np.linspace(0, TAU, 17)[:-1]], 0x2C9CDC, 0.0)
        for i in range(10):
            a = i / 10 * TAU
            d, l = V(math.sin(a), math.cos(a), 0), V(math.cos(a), -math.sin(a), 0)
            L = 7.4 if i == 0 else 5.6
            p = c + d * 5.8
            M.cara([p, p + d * L * 0.4 + l * 1.5 + V(0, 0, 0.5), p + d * L, p + d * L * 0.4 - l * 1.5 + V(0, 0, 0.5)], 0x5CCCF4, 0.0)
            _hilo(M, [p, p + d * L * 0.45 + l * 1.7, p + d * L, p + d * L * 0.45 - l * 1.7, p], 0.24, 14, VIVA2, 0xFFFFFF, 4)
        _figura(M, (x, 5.5, z + 0.8), 11.5, [((0.18, 0.7, 0.1), (0.3, 0.74, 0.1)), ((-0.18, 0.7, 0.1), (-0.3, 0.74, 0.1))])


def mini_artesano(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 24, 26):
        _ondas(M, x, z)
        M.torno(x - 3, z, [(5.5, 0.4), (3, 2), (2, 4), (3.4, 6), (6.5, 7), (6.8, 8.4), (0.01, 8.6)], VIVA, 10, 0.0, ovalo=0.6)
        c = V(x + 7, 13, z - 2)
        R = lambda a, r, o=0.0: c + V(math.sin(a) * r, math.cos(a) * r, o)
        for i in range(12):
            a, b = i / 12 * TAU, (i + 0.5) / 12 * TAU
            e = (i + 1) / 12 * TAU
            for o_ in (-0.7, 0.7):
                M.cara([R(a, 5.6, o_), R(a, 7.4, o_), R(e, 7.4, o_), R(e, 5.6, o_)], 0x74D8F8, 0.0)
                M.cara([R(a, 7.3, o_), R(a + 0.06, 9.4, o_), R(b - 0.02, 9.4, o_), R(b, 7.3, o_)], VIVA2, 0.0)
        M.tubo([R(a, 5.6) for a in np.linspace(0, TAU, 20)], 0.35, 0xFFFFFF, 4, 26, 0.0)
        _figura(M, (x + 3.5, 1, z), 19, [((0.14, 0.58, 0.1), (0.0, 0.46, 0.12)), ((-0.24, 0.66, 0.05), (-0.38, 0.84, 0.08))])
        m = V(x + 3.5 - 7.2, 17, z + 1.5)
        _hilo(M, [m - UP * 2, m + V(-1, 4.5, 0)], 0.32, 3)
        M.tubo([m + V(-4, 4.5, 0), m + V(2, 6.2, 0)], 1.9, VIVA2, 8, 1, 0.0, 0xFFFFFF)
        for s in (V(-4, 4.5, 0), V(2, 6.2, 0)):
            M.bola(m + s, 1.9, VIVA2, 0xFFFFFF, 8, 4, 0.0)


def mini_nautilo(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 24, 26):
        _ondas(M, x, z)
        c = V(x + 2, 14, z)
        filas, col = [], []
        for i in range(31):
            t = i / 30
            a = 2.5 + t * 8.2
            r = 0.9 * math.exp(t * 2.15)
            g = r * 0.5 + 0.2
            d = V(math.cos(a), math.sin(a), 0)
            filas.append([c + d * (r + g * math.cos(b) * 0.9) + V(0, 0, 1) * math.sin(b) * g * 0.9 for b in np.linspace(0, TAU, 9)[:-1]])
            col.append(lin(0xE8FFFF if i % 3 == 0 else 0x4CC4F2))
        M.malla(filas, np.array(col), 0.0)
        M.bola(c + V(0, 0, 1.4), 1.5, 0xFFE8A0, 0xFFFFFF, 7, 4, 0.0)
        b = filas[-1][0] * 0.5 + filas[-1][4] * 0.5
        for i in range(7):
            k = i - 3
            _hilo(M, [b + V(0, 0, k * 0.5), b + V(-4 - abs(k) * 0.3, -1 + k * 1.1, k), b + V(-8.5, 0.5 + k * 1.6, k * 1.5), b + V(-10 + (i % 2) * 2, 2.5 + k * 1.9, k)], [1.1, 0.8, 0.5, 0.25], 9)
        for s in (-2, 2):
            _hilo(M, [b + V(1, -1, 0), V(x + s - 1, 6, z + 1), V(x + s, 0.4, z + 1)], [1.6, 1.2, 1.8], 6)


def mini_atleta(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 26, 20):
        _ondas(M, x, z)
        _hilo(M, [V(x + 2, 0.3, z), V(x - 4, 3, z), V(x - 3, 8, z + 1), V(x + 3, 12, z)], [3.2, 2, 1.5, 1.1], 14)
        _hilo(M, [V(x - 3, 0.3, z), V(x - 6, 4, z - 2), V(x - 3, 10, z - 1), V(x + 2, 12.5, z)], [1.2, 0.9, 0.6, 0.4], 12)
        q = V(x + 3, 12, z)
        M.tubo([q, q + V(0.5, 3, 0), q + V(-0.5, 6.5, 0), q + V(-0.8, 8, 0)], [1.3, 1.2, 1.8, 0.7], VIVA, 7, 7, 0.0, VIVA2)
        M.bola(q + V(-1.2, 9.6, 0), (1.3, 1.6, 1.3), VIVA2, 0xFFFFFF, 7, 5, 0.0)
        for ps in ([(0, 7, 0), (-5, 8.6, 1), (-9, 7, 1)], [(-0.5, 7, 0), (-3, 11, -1), (-7, 12.5, -1)], [(0, 0.5, 0), (4.5, 1.5, 1), (5.5, -3, 1), (8, -4, 1)]):
            _hilo(M, [q + V(*p) for p in ps], [1.0, 0.75, 0.35], 7)
        for i in range(3):
            _hilo(M, [q + V(-1, 10.6 - i * 0.5, 0), q + V(2.5, 11.5 - i, 0), q + V(6, 10 - i * 1.3, 0)], [0.8, 0.5, 0.1], 6)


def mini_atomo(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 22, 24):
        _ondas(M, x, z)
        c = V(x, 12, z)
        M.torno(x, z, [(0.05, 7.2, VIVA2), (2.6, 9, VIVA), (3.3, 11, VIVA), (2.4, 13.4, VIVA2), (0.9, 15.6, 0xFFFFFF), (0.05, 18, 0xFFFFFF)], VIVA, 12, 0.0)
        for g in (0.15, 1.2, -0.95):
            P = [c + V(math.cos(a) * 11 * math.cos(g), math.cos(a) * 11 * math.sin(g) * 0.75 + math.sin(a) * 3, math.sin(a) * 6) for a in np.linspace(0, TAU, 25)]
            M.tubo(P, 0.38, VIVA2, 5, 40, 0.0)
            M.bola(P[4], 1.3, VIVA, 0xFFFFFF, 7, 5, 0.0)
        _hilo(M, [V(x, 0.3, z), V(x, 7, z)], [1.8, 0.3], 3)


def mini_trebol(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 24, 21):
        _ondas(M, x, z)
        c = V(x, 13.5, z)
        N = [c + V((math.sin(a) + 2 * math.sin(2 * a)) * 3.3, (math.cos(a) - 2 * math.cos(2 * a)) * 3.3, -math.sin(3 * a) * 2.2) for a in np.linspace(0, TAU, 40)]
        M.tubo(N, 1.25, VIVA, 7, 78, 0.0, VIVA)
        M.tubo([p + V(0, 0.3, 1.1) for p in N], 0.32, 0xFFFFFF, 4, 78, 0.0)
        _hilo(M, [V(x, 0.3, z), V(x - 0.8, 3, z), V(x, 7, z)], [2.4, 1.1, 0.9], 5)


def mini_loto(M, x, z):
    o = (x, 0.3, z)
    with M.adorno(o, 20, 24):
        _ondas(M, x, z)
        M.torno(x, z, [(11, 0.6, VIVA2), (11.6, 0.6, VIVA2)], VIVA2, 26, 0.0)
        for L, n, e, g in ((9.5, 8, 0.55, 0), (7.5, 8, 1.05, 22)):
            for i in range(n):
                d, l = dirs(i * 360 / n + g)
                u = uni(d * math.cos(e) + UP * math.sin(e))
                p = V(x, 1.2, z) + d * 1.2
                M.pon([p, p + u * L * 0.5 + l * 2, p + u * L, p + u * L * 0.5 - l * 2, p + u * L * 0.5 - UP * 0.9], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([lin(0x2CACE8), lin(0x9CECFF), lin(0xFFFFFF), lin(0x9CECFF), lin(0x58CCF4)]), 0.0)
        M.torno(x, z, [(0.05, 10.5, VIVA2), (2.1, 12, VIVA), (2.5, 13.6, VIVA), (1.6, 15.8, VIVA2), (0.05, 19.6, 0xFFFFFF)], VIVA, 12, 0.0)


# ── THE MANTA: the Commander of the gas, small under each island, colossal by itself ───────────────────────────────
def manta(M, y=-26.0, ancho=92.0, largo=1.0, z0=0.0, cola=True, x0=0.0, gas=False):
    """The living manta, as Terreno-Nubes_v01 draws it: wings of glassy lilac with golden edges, scalloped behind, cells of light in them,
    its head in front with two blue eyes, a long double tail. `ancho`: half its span; `y`: where its back is; `gas`: with the bubbles of light
    inside its wings, as the plate of the Residencias has it."""
    e = ancho / 92.0
    nu = fin(30, 60)
    L = lambda s, o=0.0: V(x0 + s * ancho, y + (16 * abs(s) ** 2.8 - 7 * abs(s) * (1 - abs(s)) + o) * e, z0 + (46 - 26 * abs(s) ** 1.4 - 16 * abs(s) ** 4) * e * largo)

    def lomo(s, t):
        """Its back: from the golden front edge to the tail."""
        a = abs(s)
        fondo = -40 + 44 * a**1.4 * (1 if a < 0.97 else 1.05)
        p = L(s)
        z = z0 + fondo * e * largo
        g = (1 - a) ** 0.8 * math.sin(math.pi * min(1, t * 0.95 + 0.02)) ** 0.8 * 7
        return V(p[0], p[1] + (g - 3 * t) * e, p[2] + (min(p[2], z) - p[2]) * t)

    def capa(s, t, o=0.0):
        """What the plates show of it: the cape of its wings, that falls ahead from that edge to its scallops."""
        a = abs(s)
        D = 31 * (1 - a) ** 0.72 * (0.66 + 0.34 * (1 - abs(math.sin(math.pi * 2.4 * a))) ** 1.5) * min(1, 0.55 + a * 3)
        h = math.sin(math.pi * t) * 3 * (1 - a)
        return L(s) + V(0, -D * t + h * 0.6 + o * 0.5, D * 0.62 * t + h + o) * e

    s_ = np.linspace(-1, 1, nu * 2 + 1)
    def tono_lomo(s, t):
        a = abs(s)
        c = mezcla(mezcla(0x7C68F0, 0x58B0FC, 0.5 + 0.5 * math.sin(a * 7 + t * 3)), 0xE2D6FF, 0.3 + 0.2 * t)
        for ca, ct, tono in ((0.24, 0.3, 0x9CF4F0), (0.3, 0.72, 0xFFE8B0), (0.48, 0.45, 0xE0A8FF), (0.68, 0.5, 0x8CE0FF), (0.84, 0.5, 0xB8B0FF)):
            k = max(0.0, 1 - math.hypot((a - ca) / 0.1, (t - ct) / 0.3))
            c = mezcla(c, mezcla(tono, 0xFFFFFF, 0.5 * k), min(1, 1.5 * k))
        return mezcla(0xFFFFFF, c, min(1, a * 7))

    nl = fin(8, 14)
    M.malla([[lomo(s, t) for s in s_] for t in np.linspace(0, 1, nl + 1)], np.array([[tono_lomo(s, t) for s in s_] for t in np.linspace(0, 1, nl + 1)]), 0.1, False)
    alto = lambda s, t: lomo(s, t) + UP * 0.5 * e
    M.tubo([lomo(s, 1) for s in np.linspace(-1, 1, 41)], 0.7 * e, ORO2, 4, 40, 0.0)
    for s in (-1, 1):
        for a0 in (0.07, 0.3, 0.52, 0.72):
            M.tubo([alto(s * a0, 0.02), alto(s * (a0 + 0.05), 0.5), alto(s * (a0 + 0.02), 0.98)], [0.7 * e, 0.45 * e, 0.3 * e], 0xFFF0C4, 3, 6, 0.0)
        M.tubo([alto(s * a, 0.55 - 0.1 * math.sin(a * 14)) for a in np.linspace(0.07, 0.95, 12)], 0.4 * e, 0xFFF0C4, 3, 14, 0.0)
    nv = fin(7, 14)
    filas, col = [], []
    for t in np.linspace(0, 1, nv + 1):
        filas.append([capa(s, t) for s in s_])
        fc = []
        for s in s_:
            a = abs(s)
            c = mezcla(mezcla(0x7C68F0, 0x48A4FC, 0.5 + 0.5 * math.sin(a * 11 + t * 3)), 0xE2D6FF, 0.1 + 0.3 * t)
            for ca, ct, tono in ((0.17, 0.5, 0x9CF4F0), (0.33, 0.42, 0xE0A8FF), (0.5, 0.45, 0x8CE0FF), (0.67, 0.42, 0xFFE8B0), (0.82, 0.45, 0xB8B0FF)):  # its cells of light
                k = max(0.0, 1 - math.hypot((a - ca) / 0.075, (t - ct) / 0.36))
                c = mezcla(c, mezcla(tono, 0xFFFFFF, 0.4 * k), min(1, 1.6 * k))
            fc.append(mezcla(0xF8F4FF, c, min(1, a * 9)))
        col.append(fc)
    M.malla(filas, np.array(col), 0.0, False)
    n = fin(44, 100)
    M.tubo([L(s, 0.5) for s in np.linspace(-1, 1, n)], 1.15 * e, ORO2, 5, n, 0.1)
    M.tubo([capa(s, 1) for s in np.linspace(-1, 1, n * 2)], 0.6 * e, ORO2, 4, n * 2, 0.0)
    for s in (-1, 1):
        for a0 in np.linspace(0.08, 0.84, fin(7, 11)):
            M.tubo([capa(s * a0, 0.03, 0.4), capa(s * (a0 + 0.02), 0.5, 0.6), capa(s * (a0 + 0.1), 0.98, 0.4)], [0.5 * e, 0.34 * e, 0.2 * e], 0xFFF0C4, 3, 6, 0.0)
        for ca in () if gas else (0.17, 0.33, 0.5, 0.67, 0.82):  # rings round its cells
            r_ = 0.062 * (1 if ca < 0.8 else 0.7)
            M.tubo([capa(s * (ca + math.cos(q) * r_), 0.46 + math.sin(q) * 0.3, 0.5) for q in np.linspace(0, TAU, 11)], 0.24 * e, 0xFFF0C4, 3, 12, 0.0)
    if gas:  # its bubbles of light: lenses that swell under the skin, big ones in the middle of each wing and small ones about them
        m = fin(12, 22)
        for i, (a0, t0, da, dt) in enumerate(((0.19, 0.48, 0.085, 0.36), (0.365, 0.46, 0.08, 0.38), (0.53, 0.46, 0.07, 0.36), (0.67, 0.45, 0.055, 0.33), (0.79, 0.44, 0.045, 0.3), (0.275, 0.85, 0.032, 0.12), (0.45, 0.85, 0.028, 0.12), (0.285, 0.13, 0.026, 0.1), (0.45, 0.13, 0.026, 0.1), (0.605, 0.82, 0.022, 0.12))):
            dentro, medio = ((0xFFF0D0, 0xF4A8F0), (0xD8FFFF, 0x6CB4FF), (0xFFE4FA, 0xA888FF))[i % 3]
            for s in (-1, 1):
                filas = [[capa(s * (a0 + math.cos(q) * da * k), t0 + math.sin(q) * dt * k, 0.5 + h * da * 92) for q in np.linspace(0, TAU, m + 1)[:-1]] for k, h in ((0.0, 0.62), (0.35, 0.55), (0.7, 0.34), (0.92, 0.12), (1.0, 0.0))]
                # brighter above and to one side, as a bubble that holds light
                luz = [0.5 + 0.5 * math.sin(q + 0.6 * s) for q in np.linspace(0, TAU, m + 1)[:-1]]
                M.malla(filas, np.array([[mezcla(dentro, medio, 0.15 * l) for l in luz], [mezcla(dentro, medio, 0.2 + 0.4 * l) for l in luz], [mezcla(medio, 0x7C68F0, 0.5 * (1 - l)) for l in luz], [mezcla(0xC8B8FF, 0xFFFFFF, l) for l in luz], [lin(0xFFF0C4)] * m]), 0.0)
                M.tubo([*filas[4], filas[4][0]], (0.42 if i < 5 else 0.28) * e, ORO2, 3, m, 0.0)
                if i < 5:  # veins that swirl over it
                    for g in (0.4, 2.6, 4.6):
                        M.tubo([capa(s * (a0 + math.cos(g + k * 1.5) * da * k), t0 + math.sin(g + k * 1.5) * dt * k, 1.0 + 0.62 * (1 - k * k) * da * 92) for k in np.linspace(0.15, 0.95, 6)], [0.1 * e, 0.34 * e, 0.2 * e], 0xFFFFFF, 3, 7, 0.0)
    S = lambda s, t: lomo(s, t)
    # the head: a mask that looks down and ahead
    c = V(x0, y - 7 * e, z0 + 60 * e * largo)
    P = lambda a, b, d: c + V(a, b, d) * e
    M.malla([[P(-9, 5, -12), P(-4, 9, -12), P(0, 10.5, -12), P(4, 9, -12), P(9, 5, -12)], [P(-9.5, 2, -3), P(-4.5, 6, -2), P(0, 7.5, -1), P(4.5, 6, -2), P(9.5, 2, -3)], [P(-5.5, -4, 3), P(-3, -1, 5), P(0, 1, 6), P(3, -1, 5), P(5.5, -4, 3)], [P(-0.6, -15, 5), P(-0.4, -14.6, 6), P(0, -14.4, 6.6), P(0.4, -14.6, 6), P(0.6, -15, 5)]], np.array([lin(0xF0E8FF), lin(0xFFFFFF), lin(0xF4ECFF), lin(0xD8C8F4)]), 0.3, False)
    M.malla([[P(-9, 5, -12), P(0, -4, -14), P(9, 5, -12)], [P(-9.5, 2, -3), P(0, -8, -5), P(9.5, 2, -3)], [P(-5.5, -4, 3), P(0, -9, 0), P(5.5, -4, 3)], [P(-0.6, -15, 5), P(0, -15, 4.6), P(0.6, -15, 5)]], lin(0xDCCCF8), 0.1, False)
    for s in (-1, 1):
        M.tubo([P(s * 9.2, 5, -12), P(s * 9.8, 2, -3), P(s * 5.7, -4, 3.2), P(s * 0.6, -15, 5.4)], 0.55 * e, ORO2, 4, 9, 0.2)
        M.tubo([P(s * 1.2, 10.5, -12), P(s * 1.6, 7.3, -1), P(s * 1.2, 0.6, 6.2), P(0, -14, 6.8)], 0.4 * e, ORO2, 4, 9, 0.2)
        # its eyes
        M.pon([P(s * 7.4, 1.8, 1.4), P(s * 5.4, 2.7, 3.6), P(s * 3.1, -0.4, 5.9), P(s * 5.2, -0.9, 4.6)], [(0, 1, 2), (0, 2, 3)], 0x0E3C9A, 0.0)
        M.pon([P(s * 6.3, 1.5, 3.0), P(s * 5.2, 2.0, 4.2), P(s * 4.1, 0.2, 5.7), P(s * 5.1, 0.0, 5.0)], [(0, 1, 2), (0, 2, 3)], 0x7CE8FF, 0.0)
        # horns along its brow
        M.tubo([P(s * 8.5, 5, -10), P(s * 15, 9, -4), P(s * 20, 8, 4)], [1.6 * e, 1.0 * e, 0.15 * e], 0xFFFFFF, 5, 6, 0.3, ORO2)
    if cola:
        for s in (-1, 1):
            M.tubo([S(0, 1), V(x0 + s * 2 * e, y - 12 * e, z0 - 52 * e), V(x0 + s * 9 * e, y - 22 * e, z0 - 72 * e), V(x0 + s * 22 * e, y - 20 * e, z0 - 84 * e)], [3.2 * e, 1.6 * e, 0.8 * e, 0.15 * e], 0xE4D6FA, 6, 12, 0.3, ORO2)
    return S


# ── THE EIGHT ─────────────────────────────────────────────────────────────────────────────────────────────────────
def alimentacion():
    """Centro-de-Alimentacion-Nubes_v01: the market hall under its solar roof, the glass house over it, a spine of ivory that twists up to a
    crown of petals, and the tanks' glass pod."""
    M = Nubes(101)
    M.isla((37, 27, 34, 22), 48, arboles=[(-66, -12, 22, 11), (-54, -30, 25, 13), (-36, -42, 24, 12), (-70, 8, 15, 8), (52, -14, 27, 14), (66, 2, 24, 12), (36, -36, 24, 13), (8, -46, 22, 12), (68, 18, 13, 7, VIOLETA), (-46, -20, 15, 8, ROSA), (28, -22, 15, 8, VIOLETA)], senda=[(-58, 48), (-44, 30), (-20, 18), (8, 12)], claro=[(-25, 2, 40), (20, -6, 26)])
    # the hall: its arcade, its floor above, its long solar roof
    P = [(-70, 0, 20), (-56, 0, 17), (-38, 0, 14), (-18, 0, 12), (0, 0, 9), (16, 0, 5), (30, 0, -3)]
    M.arcos(P, [11, 14, 17, 19, 18, 15, 11], 4, gente=4)
    M.arcos([(-70, 0, 20), (-74, 0, 8), (-70, 0, -6)], [11, 10, 10], 2)
    M.camino([(-58, 15, 6), (-38, 18.5, 2), (-18, 20, 0), (2, 19, -2), (18, 15.5, -6), (31, 11.5, -10)], [14, 26, 26, 24, 18, 8], baranda=False)
    M.vela((-79, 12.5, 14), (6, 26, 0), 31, "solar", "ala", 0.1, 0.12, nu=9, nw=4)
    M.verde(lambda a: V(-22 + a * 52, 19.5 - a * 6, 12 - a * 9), 7, 2.6, 0.2, 1.0, 0, 1.0)
    for x in (-30, -24, -18):  # the market's crates
        M.caja((x, 0, 19), (4, 1.6, 2.6), 0xA8743C)
        for i in range(4):
            M.bola((x - 1.3 + i * 0.9, 1.8, 19 + (i % 2) * 0.7), 0.7, (0xD83A24, 0xF29A24, 0x7CB82A)[(i + x) % 3], None, 5, 3, 0.3)
    # the little canopy at the back left
    M.patas(-60, 12, -14, 15, 9, 12, 4)
    M.vela((-80, 22, -8), (-40, 31, -18), 20, "solar", "techo", 0.1)
    # first terrace: the glass house on its arches
    M.piso_(-22, 38, -6, 31, 19, verde=9)
    for i in range(6):
        a = rad(-75 + i * 30)
        b = rad(-45 + i * 30)
        M.arcos([(-22 + math.sin(a) * 28, 22, -6 + math.cos(a) * 16), (-22 + math.sin(b) * 28, 22, -6 + math.cos(b) * 16)], 14, 3, (0x4C7A30, 0xE0D890))
    for i in range(11):
        a = i * 2.4
        r = 13 * math.sqrt(i / 11)
        M.mata((-20 + math.sin(a) * r * 1.2, 38.3, -5 + math.cos(a) * r * 0.8), 4.2, VERDES, 3)
    M.domo(-20, 38.3, -5, 22, 14, 14.5)
    # upper terraces, smaller and smaller, full of plants
    M.sala(-8, 54, -12, 13, 10, 9, "frio")
    M.piso_(-12, 54, -11, 22, 14, verde=10)
    M.piso_(-6, 64.5, -12, 17, 12, verde=8)
    M.sala(-4, 65, -12, 9, 8, 8, "verde")
    M.piso_(-4, 75, -12, 20, 13, verde=10)
    M.arbol((-14, 75, -10), 11, 7)
    M.arbol((4, 75, -18), 12, 7)
    M.patas(-22, 40, -6, 12, 8, 13, 3)
    M.vela((-26, 56, -4), (-60, 48, 8), 14, "marfil", "hoja", 0.16, nu=8, nw=2)
    M.vela((-22, 67, -10), (-46, 68, -2), 9, "rosa", "hoja", 0.2)
    # the crown
    M.vela((-4, 76, -8), (-40, 91, -2), 19, "lila", "hoja", 0.1, mira=V(-0.2, 0.7, 0.7))
    M.vela((-2, 80, -12), (-20, 101, -12), 17, "rosa", "hoja", 0.14, mira=V(-0.5, 0.3, 0.8))
    M.vela((12, 74, -8), (42, 86, -4), 17, "lila", "hoja", -0.1, mira=V(0.1, 0.7, 0.7))
    # the spine
    M.ascensor(9, -4, 16, 88, 4)
    M.pala([(-4, 14, 3), (-2, 34, 4), (7, 50, 4), (17, 64, 1), (15, 80, -3), (5, 102, -5)], [7, 6, 7, 9, 9, 1.0], 1.6)
    M.pala([(22, 10, 0), (17, 30, 3), (11, 46, 1), (2, 62, -2), (0, 80, -4), (3, 103, -6)], [8, 6, 7, 9, 8, 1.0], 1.6)
    M.pala([(9, 10, -10), (10, 50, -10), (8, 99, -7)], [9, 7, 1], 1.5, V(0, 0, -1))
    for s in (0, 1.6):
        M.tubo([(-3 - s, 24, 6), (0 - s, 30, 7.5), (1 - s, 42, 7.5), (-4 - s, 48, 6), (-10 - s, 50, 2)], 0.7, 0xF2B61E, 6, 14, 0.4)
    # the pod of the tanks
    M.pala([(20, 14, -6), (24, 30, -8), (34, 41, -6), (44, 46, -4)], [7, 5, 9, 16], 1.5)
    M.pala([(16, 44, 2), (22, 38, 6), (30, 36, 6), (40, 40, 4)], [3, 5, 7, 9], 1.2, UP)
    M.piso_(37, 47, -4, 22, 16, verde=7)
    for i in range(5):
        x, z = 27 + i * 5, 5 - abs(i - 2) * 1.6
        M.torno(x, z, [(2, 47.5, 0x3E9A12), (2, 54, 0x8EDC2A), (2, 55, 0xE8F4D0), (0.01, 55.6, 0xE8F4D0)], 0x7CC81E, 8, 0.1)
    M.sala(37, 47.3, -4, 19.5, 13.5, 14, None, abre=1.06)
    M.sala(37, 47.3, -7, 15, 8, 13, "verde", postes=False)
    M.vela((12, 60, -5), (62, 59, -3), 34, "solar", "techo", 0.2, 0.16, nu=8, nw=5)
    M.estandarte((21, 41, 8), 8, 9, 17, s_planta)
    M.grupo([(-50, 36), (-38, 27), (-26, 23), (-8, 17), (6, 14)])
    mini_danza(M, 42, 26)
    return M


def huerto():
    """Huerto-Solar-Nubes_v02: round terraces set off from one another on branching pillars, two great solar sails, and the wings of the crown."""
    M = Nubes(102)
    M.isla((40, 26, 34, 21), 50, arboles=[(-68, -8, 22, 11), (-50, -36, 24, 12), (-20, -48, 22, 11), (50, -14, 22, 12), (66, 2, 24, 11), (34, -38, 23, 12), (-58, 26, 14, 8, ROSA), (-40, -24, 14, 8, VIOLETA), (26, -18, 14, 8, ROSA), (70, 20, 12, 7, VIOLETA)], senda=[(-44, 50), (-36, 34), (-20, 26), (-10, 14)], claro=[(-20, 0, 36), (16, -6, 22)])
    # ground hall and first terrace
    M.sala(-12, 0, -4, 20, 15, 14, "luz")
    for i in range(7):
        a = rad(-110 + i * 34)
        d = V(math.sin(a) * 30, 0, math.cos(a) * 21)
        M.pala([V(-16, 0, -2) + d * 0.72, V(-16, 7, -2) + d * 0.66, V(-16, 14, -2) + d * 0.95], [3, 2.4, 6], 1, uni(V(-d[2], 0, d[0])))
    M.piso_(-16, 16, -2, 37, 24, verde=5, grueso=2)
    M.sala(-10, 16.3, -4, 25, 17, 10, "luz")
    M.piso_(-9, 29, -4, 28, 19, verde=6, grueso=2.4)
    M.camino([(22, 3, 12), (30, 8, 4), (22, 14, -4), (10, 18, 8), (-4, 27, 16)], 5)
    M.sala(-2, 29.5, -6, 15, 12, 16, "frio")
    # the left sail on its branching pillars
    for x, z in ((-66, 12), (-66, -14), (-40, 16), (-42, -18)):
        M.pala([(x, 0, z), (x + 2, 18, z * 0.9), (x + 1, 32, z * 0.7)], [4.5, 2.6, 5], 1.2)
        for s in (-1, 1):
            M.pala([(x + 1.5, 16, z * 0.9), (x + s * 5, 28, z * 0.8), (x + s * 12, 36, z * 0.6)], [2.2, 1.6, 2.6], 0.8)
    M.vela((-82, 38, 4), (8, 36, 2), 44, "solar", "ala", 0.1, 0.1, nu=10, nw=6)
    # the upper terraces
    M.piso_(-4, 46, -8, 19, 14, verde=7)
    M.patas(-14, 46, -6, 12, 9, 12, 4)
    M.piso_(-20, 59.5, -6, 25, 17, verde=6, grueso=2)
    M.sala(-16, 60, -7, 17, 12, 9, "frio")
    M.piso_(-16, 71, -7, 24, 15, verde=9, grueso=2)
    M.arbol((-10, 71, -6), 13, 9)
    M.sala(2, 71, -10, 8, 7, 12, "frio")
    M.piso_(2, 84, -10, 10, 8, verde=3)
    # the right terrace and its umbrella
    M.pala([(14, 20, 0), (22, 34, 0), (36, 43, -2)], [7, 5, 12], 1.5)
    M.piso_(27, 44, -5, 19, 13, verde=6)
    for a in (-60, 0, 60, 120, 180, 240):
        d, l = dirs(a)
        M.pala([V(32, 44, -6) + d * 2, V(32, 52, -6) + d * 4, V(32, 59, -6) + d * 14], [1.8, 1.4, 2.4], 0.7, l)
    M.vela((0, 60, -2), (62, 60, -2), 40, "solar", "techo", 0.24, 0.16, nu=10, nw=6)
    M.vela((15, 27, 8), (30, 15, 12), 15, "solar", "techo", 0.3, mira=V(0.6, 0.6, 0.5))
    # the spine, its conduits, the crown
    M.ascensor(12, -4, 0, 78, 4)
    M.pala([(4, 8, 6), (4, 40, 5), (6, 76, 0), (4, 106, -4)], [5, 6, 9, 1.5], 1.8)
    M.pala([(20, 4, 0), (19, 50, 0), (15, 84, -2), (7, 104, -5)], [5, 5, 7, 1], 1.6)
    M.pala([(10, 4, -11), (10, 60, -11), (6, 103, -7)], [10, 9, 1], 1.5, V(0, 0, -1))
    for s, c in ((0, 0xF2B61E), (1.7, 0x2A2A30), (3.4, 0xF2B61E), (5.1, 0x2A2A30)):
        M.tubo([(-9 - s * 0.3, 32 + s, 12), (1 - s * 0.6, 34 + s, 10), (3 - s * 0.6, 44 + s * 0.4, 8), (3 - s * 0.5, 60 + s, 6.5), (12 - s, 66 + s, 4.5), (14 - s * 0.7, 84, 2)], 0.8, c, 6, 22, 0.4)
    M.vela((0, 84, -6), (-40, 104, -4), 27, "lila", "hoja", 0.12, mira=V(-0.3, 0.5, 0.8))
    M.vela((-2, 82, -4), (-50, 86, 4), 15, "rosa", "hoja", 0.14, mira=V(0, 0.8, 0.6))
    M.vela((14, 82, -3), (26, 97, -2), 9, "solar", "ala", 0.1, mira=V(0.3, 0.4, 0.8), nu=4, nw=2)
    M.vela((18, 74, -3), (35, 89, -2), 9, "solar", "ala", 0.1, mira=V(0.3, 0.4, 0.8), nu=4, nw=2)
    M.estandarte((-26, 28, 22), -10, 9, 15, s_sol)
    M.grupo([(-38, 38), (-28, 30), (-16, 22), (4, 16), (-4, 20)])
    M.grupo([(-36, 14), (-26, 17), (-12, 19)], 16.2)
    mini_roseta(M, 45, 24)
    return M


def taller():
    """Taller-Nubes_v01: the foundry under its great arch, the tower with its river of molten metal, the hall that looks out and the two kilns."""
    M = Nubes(103)
    M.isla((40, 27, 35, 21), 50, arboles=[(-68, -6, 22, 11), (-54, -34, 24, 12), (-24, -48, 22, 11), (68, 0, 27, 12), (52, -26, 24, 12), (20, -46, 22, 12), (-66, 18, 14, 8, VIOLETA), (60, 10, 11, 7, ROSA)], senda=[(-56, 48), (-50, 34), (-36, 28), (-24, 20)], claro=[(-26, 2, 42), (14, -6, 24)])
    # the foundry
    M.torno(-32, 2, [(0.01, 0.3, SENDA), (34, 0.3, SENDA)], SENDA, 24, 0.8, ovalo=0.8)
    for z, k in ((18, 1.0), (4, 1.04), (-10, 1.0)):
        for o in ((0, 0), (3.4, 0.6)) if z == 18 else ((0, 0),):
            M.pala([(-68 + o[0], 0, z + o[1]), (-62 + o[0], 20 * k, z + o[1]), (-42, 38 * k - o[0], z + o[1]), (-20, 38 * k - o[0], z + o[1]), (-4 - o[0], 20 * k, z + o[1]), (2 - o[0], 0, z + o[1])], [7, 5, 4.5, 4.5, 5, 7], 2)
    M.pon([(-64, 0, -12), (0, 0, -12), (-6, 24, -12), (-24, 37, -12), (-42, 37, -12), (-60, 20, -12)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], np.array([lin(0xC87828)] * 2 + [lin(0x5A4A44)] * 4), 0.3)
    M.vela((-78, 30, 3), (-4, 44, 3), 34, "solar", "techo", 0.16, 0.18, nu=9, nw=5)
    M.camino([(-60, 15, -4), (-44, 17, -8), (-22, 17, -8), (-6, 15, -4)], 6)
    # the press with its pour, its hearth, its two robot arms
    for y0, y1, r, c in ((26, 34, 6, 0x5A5A62), (20, 26, 9, 0xC8922A), (15, 20, 7.5, 0x4A4A52), (13, 15, 5, 0xE8B23A)):
        M.torno(-30, 4, [(r, y0, c), (r, y1, mezcla(c, 0xFFFFFF, 0.2)), (0.01, y1, c), ], c, 10, 0.4)
    M.torno(-30, 4, [(1.6, 13, 0xFFF2A0), (1.3, 8, 0xFFB030), (3, 5, 0xFF7A18)], 0xFFC040, 8, 0.0)
    M.torno(-30, 4, [(9, 0.4, 0x4A4046), (9.5, 4.6, 0x6A5A58), (8, 4.8, 0xFF8A1E), (0.01, 4.8, 0xFFE070)], 0x4A4046, 12, 0.1)
    for s, x in ((1, -48), (-1, -13)):
        M.caja((x, 0.3, 6), (5, 2.5, 5), 0x4A4A52)
        M.tubo([(x, 2.5, 6), (x - s * 2, 12, 6)], 1.5, 0xE8A82A, 6, 1)
        M.tubo([(x - s * 2, 12, 6), (x + s * 7, 15, 6)], 1.2, 0xE8A82A, 6, 1)
        M.tubo([(x + s * 7, 15, 6), (x + s * 10, 7, 5)], [1.0, 0.5], 0x3A3A42, 6, 1)
    # the canopy over it
    M.patas(-32, 42, -12, 16, 9, 10, 4)
    M.vela((-58, 54, -12), (-8, 50, -6), 27, "solar", "techo", 0.18, 0.14, nu=7, nw=4)
    # the tower: a shaft open in front, the molten river down it
    M.torno(-2, -8, [(9, 0, 0x3A4A54), (8, 60, 0x4E6068), (8, 92, 0x6E8488)], NOCHE, 12, 0.5)
    for y0, y1 in ((44, 58), (60, 74), (76, 90)):
        M.torno(-9, 1, [(1.9, y0, 0xFFEE90), (1.5, (y0 + y1) / 2, 0xFFA024), (1.8, y1, 0xFFD860)], 0xFFB030, 8, 0.0)
        M.torno(-9, 1, [(3, y0 - 3, 0x5A5A62), (5.2, y0 + 0.5, 0xC8922A), (4.2, y0 + 1, 0xFF9A28), (0.01, y0 + 1, 0xFFE070)], ORO, 12, 0.3)
    M.pala([(-15, 40, 2), (-16, 62, 3), (-18, 84, 1), (-32, 104, -4)], [5, 5, 7, 2], 1.5)
    M.pala([(-3, 40, 4), (-3, 66, 4), (1, 82, 2), (-10, 106, -4)], [6, 6, 8, 1.2], 1.8)
    M.pala([(9, 0, 2), (9, 34, 4), (4, 60, 3), (5, 84, 0), (8, 100, -4)], [8, 7, 5, 5, 1.5], 1.8)
    M.pala([(-2, 6, 10), (4, 24, 9), (-3, 40, 6)], [8, 7, 6], 1.6)
    M.pala([(-2, 4, -18), (-2, 60, -17), (-4, 98, -10)], [12, 10, 2], 1.5, V(0, 0, -1))
    M.ascensor(13, -6, 6, 92, 3)
    M.vela((-10, 86, -4), (-34, 108, -6), 20, "solar", "ala", 0.1, mira=V(-0.2, 0.4, 0.9), nu=5, nw=4)
    M.vela((-18, 74, -4), (-40, 88, -2), 11, "rosa", "hoja", 0.14, mira=V(0, 0.5, 0.9))
    M.piso_(-20, 66, -6, 15, 11, verde=7)
    M.arbol((-26, 66, -6), 12, 7)
    M.piso_(-14, 52, -4, 11, 9, verde=3)
    M.piso_(0, 37, 0, 17, 13, verde=4)
    # the hall that looks out, top right
    M.pala([(8, 66, -4), (20, 71, -4), (38, 69, -4)], [10, 6, 14], 2, UP)
    M.pala([(10, 50, -4), (22, 62, -4), (40, 67, -4)], [6, 4, 9], 1.4)
    M.torno(40, -4, [(0.01, 65, LUZ), (7, 65.5, LUZ), (7.5, 66, ORO), (17, 69, MARFIL2), (21, 72, MARFIL)], MARFIL, 24, 0.6, ovalo=0.75)
    M.piso_(40, 73, -4, 22, 16, verde=0)
    M.sala(40, 73.3, -4, 19, 13.5, 8.5, "frio", abre=1.05)
    M.vela((13, 83, -5), (66, 76, -3), 34, "solar", "techo", 0.22, 0.14, nu=8, nw=5)
    M.verde(lambda a: V(14 + a * 12, 80, -8), 5, 3, 0.4, 0.4, 0, 1)
    # the kilns' terrace
    M.pala([(14, 14, -6), (22, 24, -8), (40, 33, -8)], [8, 6, 16], 2)
    M.piso_(38, 34, -8, 27, 17, verde=8, grueso=2)
    for x, r, h in ((33, 9.5, 20), (50, 7, 14)):
        M.torno(x, -7, [(r * 0.9, 34.3, 0xC89878), (r, 34 + h * 0.3, 0xDCB090), (r * 0.86, 34 + h * 0.55, 0xC08262), (r * 0.82, 34 + h * 0.6, 0xE0B898), (r * 0.5, 34 + h * 0.86, 0xCCA080), (r * 0.42, 34 + h, 0x8A6A58), (0.01, 34 + h, 0x3A2A28)], 0xD0A080, 14, 0.5)
        for i in range(14):
            d, l = dirs(i / 14 * 360)
            c = V(x, 34 + h * 0.46, -7) + d * r * 0.95
            M.cara([c - l * r * 0.16, c - UP * h * 0.05, c + l * r * 0.16, c + UP * h * 0.05], 0x8A4A30, 0.3)
        c = V(x, 34.3, -7 + r * 0.98)
        M.cara([c + V(math.cos(q) * r * 0.42, math.sin(q) * h * 0.26, 0.3) for q in np.linspace(0, math.pi, 9)], 0x6A3A2A, 0.2)
        M.cara([c + V(math.cos(q) * r * 0.32, math.sin(q) * h * 0.2, 0.6) for q in np.linspace(0, math.pi, 9)], 0xFFA838, 0.0)
    M.piso_(24, 50, -6, 17, 11, verde=4)
    M.patas(54, 34, -12, 9, 7, 14, 4)
    M.vela((40, 51, -12), (72, 49, -12), 20, "solar", "techo", 0.2, 0.14)
    M.piso_(18, 22, 0, 12, 9, verde=4)
    M.estandarte((14, 36, 7), 8, 9, 18, s_engrane)
    M.grupo([(-50, 34), (-40, 26), (-20, 18), (-10, 16)])
    mini_artesano(M, 40, 24)
    return M


def hidrica():
    """Gestion-Hidrica-Nubes_v01: two bowls of clear water on spiral ramps about a mast with the sign of the drop, and falls from one to another."""
    M = Nubes(104)
    M.isla((36, 27, 37, 21), 48, arboles=[(-68, -6, 22, 10), (-56, -32, 24, 12), (-20, -48, 22, 12), (66, -2, 26, 11), (48, -28, 23, 12), (18, -46, 22, 11), (-66, 16, 14, 8, VIOLETA), (64, 14, 12, 7, ROSA)], senda=[(-58, 46), (-50, 32), (-36, 24), (-22, 14)], claro=[(-24, 0, 40), (14, -8, 26)])
    M.sala(-28, 0, -4, 20, 14, 16, "luz")
    for i in range(6):
        a = rad(-110 + i * 40)
        d = V(math.sin(a) * 29, 0, math.cos(a) * 20)
        M.pala([V(-28, 0, -2) + d * 1.1, V(-28, 9, -2) + d * 0.95, V(-28, 17, -2) + d * 0.7], [4, 3, 5], 1.1, uni(V(-d[2], 0, d[0])))
    M.camino([(-64, 0.5, 16), (-58, 10, 20), (-36, 17, 21), (-12, 20, 12), (2, 21, 4)], [9, 8, 8, 8, 7])
    M.piso_(-30, 19, -6, 26, 18, verde=8)

    def cuenco(x, y, z, r, h, o=0.78):
        """A bowl of water: gold foot, water seen through its glass, its rim of glazing."""
        M.torno(x, z, [(r * 0.5, y - 3, ORO), (r * 0.62, y, ORO2), (r * 0.3, y - 1, ORO)], ORO, 24, 0.4, ovalo=o)
        M.torno(x, z, [(r * 0.45, y, 0x1288B4), (r * 0.8, y + h * 0.22, 0x1CA8CC), (r * 0.94, y + h * 0.56, 0x54D4E8), (0.01, y + h * 0.58, 0xA8F4FA)], AGUA, 24, 0.1, ovalo=o)
        M.vidrio.torno(x, z, [(r * 0.5, y), (r * 0.86, y + h * 0.22), (r, y + h * 0.6), (r * 0.98, y + h)], 0xD0F8FF, 24, 0.0, ovalo=o)
        for i in range(12):
            a = i / 12 * TAU
            d = V(math.sin(a), 0, math.cos(a) * o)
            M.tubo([V(x, y, z) + d * r * 0.5, V(x, y + h * 0.22, z) + d * r * 0.87, V(x, y + h * 0.6, z) + d * r * 1.01, V(x, y + h, z) + d * r * 0.99], 0.3, ORO2, 4, 5, 0.3)
        M.torno(x, z, [(r * 1.0, y + h * 0.58, ORO), (r * 1.03, y + h * 0.62, ORO2)], ORO, 24, 0.3, ovalo=o)

    def caida(ps, w=3.0):
        M.pala(ps, w, 0.5, V(0, 0, 1), 0x3CC4E8, 0xB8F4FF)
        M.cinta([V(*p) + V(0, 0.4, 0.8) for p in ps], w * 0.3, 0xE8FFFF, V(0, 0, 1), None, 0.0)

    M.pala([(-46, 17, -2), (-50, 22, -2), (-54, 32, -2)], [6, 4, 6], 1.5)
    cuenco(-35, 20, 0, 20, 14)
    M.piso_(-34, 48, -10, 27, 17, verde=10)
    M.sala(-22, 36, -12, 14, 10, 11, "frio")
    M.patas(-44, 34, -12, 13, 9, 13, 5)
    M.vela((-76, 44, -2), (-16, 58, -12), 28, "solar", "ala", 0.16, 0.14, nu=7, nw=5)
    M.piso_(-22, 74, -8, 21, 13, verde=9)
    M.sala(-16, 51, -10, 11, 9, 22, "frio")
    M.arbol((-32, 74, -8), 14, 8)
    M.sala(-10, 75, -10, 8, 7, 14, "luz")
    caida([(-20, 84, -2), (-22, 79, 4), (-22, 66, 7), (-26, 56, 7), (-26, 50, 7)], 4)
    caida([(-28, 42, 4), (-33, 42, 7), (-36, 36, 10), (-36, 28, 10)], 5)
    # the mast, its green banner and its drop
    M.torno(-2, -8, [(10, 0, 0x6A5030), (8, 60, 0x3A6068), (6, 96, 0x3A7078)], NOCHE, 12, 0.5)
    M.pala([(-9, 2, 4), (-8, 40, 4), (-10, 70, 3), (-6, 92, 0), (-26, 107, -4)], [5, 5, 5, 6, 1.5], 1.6)
    M.pala([(6, 2, 4), (5, 40, 4), (-6, 62, 6), (3, 80, 4), (0, 98, -2), (-8, 105, -4)], [5, 5, 7, 7, 5, 1], 1.8)
    M.pala([(-2, 20, 3), (-2, 46, 3), (-2, 64, 3)], [7, 7, 5], 1.0, c=ORO2)
    M.pala([(-2, 2, -19), (-2, 60, -17), (-6, 100, -8)], [12, 10, 2], 1.5, V(0, 0, -1))
    M.estandarte((-5, 90, 6.6), 0, 11, 30, s_gota)
    # right: the high bowl, its crowns
    M.camino([(5, 21, 6), (20, 30, 12), (38, 37, 6), (48, 38, -8), (30, 36, -18), (10, 34, -14)], [7, 8, 11, 11, 9, 7])
    M.patas(26, 0, -6, 18, 11, 33, 6, 0.4, 0.5)
    M.sala(14, 0, -8, 13, 10, 30, "luz")
    M.piso_(18, 38, -8, 17, 12, verde=6)
    M.sala(16, 39, -8, 11, 9, 14, "luz")
    M.pala([(6, 62, 4), (14, 50, 8), (24, 48, 6), (34, 52, 2)], [4, 5, 6, 9], 1.4)
    cuenco(29, 55, -4, 20, 16)
    M.camino([(8, 62, -12), (14, 70, 6), (30, 72, 12), (50, 71, 2), (56, 70, -12), (36, 71, -20)], [6, 6, 7, 10, 10, 6])
    M.verde(lambda a: V(30 + math.sin(a) * 27, 71, -5 + math.cos(a) * 18), 12, 3.4, 0.35, 1.0, 0.3, 3.2)
    M.arbol((50, 71, -8), 11, 8)
    M.sala(18, 74, -10, 13, 9, 9, "luz")
    M.piso_(18, 85, -10, 17, 11, verde=6)
    M.vela((2, 86, -8), (42, 84, -8), 22, "solar", "techo", 0.16, 0.12)
    M.vela((0, 91, -4), (38, 99, -6), 24, "solar", "ala", 0.2, mira=V(0.1, 0.7, 0.7), nu=6, nw=5)
    caida([(8, 70, 2), (18, 73, 8), (22, 68, 10), (22, 64, 9)], 4)
    caida([(4, 48, 8), (10, 48, 11), (12, 42, 12), (12, 34, 12)], 4)
    caida([(10, 26, 13), (18, 27, 16), (22, 20, 18), (22, 3, 18)], 6)
    M.grupo([(-52, 36), (-42, 28), (-28, 18)])
    mini_nautilo(M, 40, 24)
    return M


def entrenamiento():
    """Centro-de-Entrenamiento-Nubes_v01: the open ring of the arena, the faceted gym over it, the dojo under its crescent and the lotus where
    one meditates, on a trunk of ivory roots; the lake, on the left."""
    M = Nubes(105)
    M.isla((-40, 20, 30, 22), -38, arboles=[(-68, 0, 20, 12), (-52, -26, 24, 13), (-30, -42, 24, 13), (-8, -46, 23, 12), (70, 2, 20, 11), (60, -28, 22, 12), (-8, 38, 13, 7, VIOLETA), (52, 32, 12, 8), (66, 18, 12, 7), (36, -46, 20, 11)], claro=[(26, 2, 40)], flores=16)
    c = (22, 0)
    # the arena: its floor, its ring of arches, its round walk, the spiral that goes up from it
    M.torno(c[0], c[1], [(0.01, 1.5, 0xF2D8A4), (8, 1.5, 0xF2D8A4), (8.2, 1.5, 0xC88A3C), (20, 1.5, 0xE6C48C), (29, 1.5, 0xDCB87C)], SENDA, 30, 0.7, ovalo=0.8)
    M.torno(c[0], c[1], [(8, 1.6, 0xF6E4BC), (8, 3.2, 0xC89048), (0.01, 3.2, 0xF8ECCC)], SENDA, 20, 0.6, ovalo=0.8)
    for i in range(8):
        d, _ = dirs(i * 45 + 22)
        M.caja((c[0] + d[0] * 7.4, 3.2, c[1] + d[2] * 5.9), (0.7, 2.6, 0.7), 0x7A4A24)
    for h in (4.2, 5.4):
        M.tubo([(c[0] + math.sin(a) * 7.4, h, c[1] + math.cos(a) * 5.9) for a in np.linspace(0, TAU, 17)], 0.18, 0xB83A2A, 3, 24, 0.2)
    n = 16
    Q = lambda i, r: (c[0] + math.sin(i / n * TAU) * r, 0, c[1] + math.cos(i / n * TAU) * r * 0.8)
    M.arcos([Q(i, 33) for i in range(n + 1)], 13, 4, (0xB88848, 0xFFE0A0))
    M.camino([(c[0] + math.sin(a) * 33, 14 + max(0, a - 1.2) * 1.0, c[1] + math.cos(a) * 26.4) for a in np.linspace(-1.9, 4.3, 15)], 9, n=fin(40, 80))
    M.camino([(53, 17, -10), (52, 21, -24), (30, 26, -26), (6, 29, -20), (-6, 31, -4), (6, 33, 12), (24, 34, 12)], [8, 7, 6, 6, 6, 5, 4])
    # the trunk: roots that plait up
    for g in range(5):
        M.pala([(34 + math.sin(g * 1.26 + t * 2.2) * (17 - 9 * min(1, t * 2) + 4 * t), 100 * 0.84 * t, -16 + math.cos(g * 1.26 + t * 2.2) * (11 - 5 * min(1, t * 2) + 2 * t)) for t in np.linspace(0, 1, 7)], [9, 5.5, 4.5, 4.5, 5, 6, 8], 1.8, lambda t, g=g: V(math.sin(g * 1.26 + t * 2.2), 0, math.cos(g * 1.26 + t * 2.2)))
    M.torno(34, -16, [(8, 0, NOCHE), (5.5, 40, 0x3E8A94), (6, 84, 0x62B4B8)], NOCHE, 10, 0.5)
    # the gym: a drum of facets
    M.piso_(20, 35, -6, 18, 14, verde=3)
    M.sala(20, 35.3, -6, 12, 9, 15, "luz")
    for i in range(5):  # its bars
        M.tubo([(12 + i * 4, 36, 2.5), (12 + i * 4, 42, 2.5)], 0.35, 0x20242C, 4, 1)
    M.piel(lambda u, v: (20 + math.sin((u + v * 0.5 / 10) * TAU) * (16.5 + 7 * math.sin(v * math.pi)), 36 + v * 17, -6 + math.cos((u + v * 0.5 / 10) * TAU) * (13 + 5 * math.sin(v * math.pi))), 10, 3, 0x9CDCE4, ORO2, 0.06, True, True)
    M.piso_(20, 54, -6, 18, 14, baranda=False)
    M.vela((34, 54, 4), (74, 62, -4), 17, "solar", "hoja", 0.2, mira=V(-0.1, 0.8, 0.5))
    # the dojo under its crescent
    M.piso_(6, 58, -4, 25, 16, verde=5)
    for a in range(-130, 131, 26):
        d, l = dirs(a)
        M.pala([(6 + d[0] * 22, 58, -4 + d[2] * 14), (6 + d[0] * 19, 66, -4 + d[2] * 12), (6 + d[0] * 23, 74, -4 + d[2] * 15)], [1.8, 1.4, 3], 0.7, l)
    M.vela((-25, 84, -2), (34, 76, -8), 33, "solar", "ala", -0.2, 0.14, nu=9, nw=4)
    M.grupo([(-6, 6), (2, 9), (10, 8)], 58.2)
    # the lotus
    M.piso_(32, 86, -14, 21, 16, verde=9, grueso=2.2)
    for r, h, e, g, t in ((11, 24, 0.3, 0, "vidrio"), (9, 30, 0.12, 30, "lila")):
        for i in range(6):
            d, l = dirs(i * 60 + g)
            o = V(32, 86.5, -14) + V(d[0] * r, 0, d[2] * r * 0.85)
            M.vela(o, o + UP * h - d * r * (0.62 if r < 10 else 0.2), 12, t, "hoja", 0.3, 0.1, -d, nu=4, nw=2)
    M.bola((32, 92, -14), 3.5, 0xFFE8A8, 0xFFFFFF, 8, 5, 0.0)
    M.vela((46, 90, -12), (72, 113, -10), 17, "solar", "hoja", 0.16, mira=V(-0.4, 0.6, 0.7))
    M.vela((16, 90, -12), (-10, 99, -8), 12, "solar", "hoja", 0.16, mira=V(0.3, 0.7, 0.7))
    M.vela((48, 20, 10), (82, 14, 12), 34, "solar", "ala", 0.3, 0.1, mira=V(0.3, 0.8, 0.5), nu=7, nw=5)
    M.pala([(40, 0, 24), (48, 14, 22), (52, 26, 6), (46, 34, -8)], [6, 4, 4, 6], 1.4)
    for s in (-1, 1):
        M.estandarte((22 + s * 15, 14, 26.5), s * 12, 7.5, 13, s_loto)
    M.grupo([(18, 4), (27, -3), (6, -6), (38, 6)], 3.2)
    M.grupo([(-4, 30), (10, 34), (28, 38)])
    mini_atleta(M, -42, 18)
    return M


def ciencias():
    """Centro-de-Ciencias-Nubes_v02: the slim lift tower with its crystal and its orbits, the observatory, the faceted lab, the glass leaf of the
    living collection, the wind pod, and the crescent hall one walks over."""
    M = Nubes(106)
    M.isla((28, 25, 40, 20), 42, arboles=[(-70, -2, 20, 10), (-58, -24, 24, 12), (-36, -42, 26, 13), (-10, -48, 26, 13), (64, -8, 22, 12), (48, -34, 24, 12), (20, -48, 24, 12), (70, 12, 16, 8, VIOLETA), (54, -22, 24, 11, VIOLETA), (-50, -32, 15, 8, ROSA), (-70, 20, 12, 7)], claro=[(-32, 6, 40), (20, -10, 26)])
    # the crescent hall
    C = [(-12, 0, 0), (-30, 0, 1), (-46, 0, 8), (-58, 0, 20), (-52, 0, 34), (-36, 0, 42)]
    K = curva(C, 9)
    M.arcos(K, [13, 13, 12, 11, 10, 9, 8, 7, 5, 3], 3, gente=0)
    fuera = [p + uni(V(p[0] + 20, 0, p[2] - 24)) * 11 for p in K]
    M.arcos(fuera, [13, 13, 12, 11, 10, 9, 8, 7, 5, 3], -3)
    M.camino([(p + q) / 2 + UP * h for p, q, h in zip(K, fuera, (14, 14, 13, 12, 11, 10, 9, 7.5, 5.5, 3))], 15, c=LILA3, n=24)
    M.vela((-74, 15, 20), (-22, 24, -8), 20, "solar", "ala", 0.14, nu=9, nw=3)
    M.piso_(-22, 17, -8, 24, 15, verde=5)
    M.arcos([(-22 + math.sin(rad(a)) * 21, 2, -8 + math.cos(rad(a)) * 13) for a in range(-80, 81, 32)], 13, 3)
    # the lift tower: its crystal, its orbits
    M.piso_(4, 3, -4, 13, 11, verde=3, baranda=False)
    M.ascensor(4, -6, 3, 82, 5.5)
    for a in (-60, 60, 180):
        d, l = dirs(a)
        M.pala([V(4, 0, -6) + d * 11, V(4, 14, -6) + d * 6.6, V(4, 50, -6) + d * 6.4, V(4, 82, -6) + d * 7, V(4, 96, -6) + d * 4], [6, 3, 2.6, 4.5, 1], 1, d)
    for g, h, r in ((0, 24, 2.6), (40, 15, 2), (160, 17, 2), (270, 13, 1.8)):
        d, _ = dirs(g)
        o = V(4, 82, -6) + d * (0 if g == 0 else 2.6)
        M.torno(o[0], o[2], [(r * 0.8, 82, 0x58C0F0), (r, 82 + h * 0.6, 0x9CE8FF), (0.05, 82 + h, 0xFFFFFF)], 0x8CE0FF, 6, 0.0)
    for g, rr in ((0.2, 30), (-0.24, 26)):
        P = [V(4 + math.cos(a) * rr, 84 + math.cos(a) * rr * g * 0.7, -6 + math.sin(a) * rr * 0.55) for a in np.linspace(0, TAU, 33)]
        M.tubo(P, 0.5, ORO2, 5, 48, 0.1)
        for i in (3, 14, 24):
            M.bola(P[i], 2.4, 0x2C90E0, 0xC8F4FF, 9, 6, 0.0)
    # the observatory
    M.pala([(8, 62, -6), (14, 72, -8), (24, 76, -8)], [7, 5, 12], 1.6)
    M.torno(22, -8, [(4, 70, MARFIL2), (10, 73, MARFIL), (11, 76, ORO)], MARFIL, 18, 0.6, ovalo=0.8)
    M.piso_(22, 78, -8, 19, 14, verde=5)
    M.camino([(22 + math.sin(a) * 17, 81 + 9 * (1 - math.cos(a + 2.2)) * 0.5, -8 + math.cos(a) * 12.5) for a in np.linspace(-2.2, 4.0, 14)], 3, c=LILA3, baranda=False, n=36)
    M.tubo([(15, 84, -5), (29, 91, -3)], [1.9, 2.9], 0xE0A62C, 10, 1, 0.3, ORO2)
    M.tubo([(21, 79, -5), (21, 86, -5)], 1.3, 0x8A6A30, 6, 1)
    M.domo(22, 79, -8, 15, 11, 16, nu=10, nv=4)
    # the lab: a faceted ball of lilac glass
    M.pala([(-30, 15, -8), (-32, 24, -8), (-30, 32, -8)], [12, 7, 16], 3)
    M.piso_(-30, 33, -8, 17, 13, verde=6)
    M.sala(-30, 33.3, -8, 11, 9, 10, "frio")
    M.piel(lambda u, v: (-30 + math.sin((u + v * 1.5 / 6) * TAU) * 19 * (0.72 + 0.34 * math.sin(v * math.pi)) * (1 if v < 0.99 else 0.55), 33 + v * 21, -8 + math.cos((u + v * 1.5 / 6) * TAU) * 15 * (0.72 + 0.34 * math.sin(v * math.pi)) * (1 if v < 0.99 else 0.55)), 6, 3, lambda i, j: LILA if (i + j) % 2 else 0xE8DCFF, MARFIL, 0.09, True, True)
    M.torno(-30, -8, [(8, 54, LILA3), (4, 57, LILA), (0.01, 58, MARFIL)], LILA3, 6, 0.4, ovalo=0.8)
    M.vela((-44, 50, -10), (-20, 66, -14), 14, "solar", "ala", 0.12, mira=V(-0.2, 0.6, 0.8), nu=5, nw=3)
    M.vela((-28, 56, -12), (-10, 70, -16), 11, "solar", "ala", 0.12, mira=V(-0.2, 0.6, 0.8), nu=5, nw=3)
    M.vela((-58, 30, -14), (-42, 41, -14), 9, "solar", "hoja", 0.14)
    # the leaf of the living collection
    o = V(18, 18, -14)
    for i in range(4):
        M.piso_(25 + i * 4.5, 22 + i * 9, -14, 13 + (1.5 - abs(i - 1.5)) * 3 - i, 9, 0x9CCC5A, verde=8, baranda=False, grueso=1)
    M.vela(o, (60, 74, -14), 40, "vidrio", "hoja", 0.1, 0.0, V(-0.5, 0.45, 0.75), nu=7, nw=5)
    M.vela(o + V(2, -2, -11), (61, 74, -18), 40, "verde", "hoja", 0.1, 0.0, V(-0.5, 0.45, 0.75), nu=7, nw=5)
    M.vela((34, 62, -14), (64, 76, -14), 11, "solar", "hoja", 0.1, mira=V(-0.4, 0.7, 0.5))
    # the wind pod, its swirl
    M.patas(52, 0, 2, 15, 10, 17, 6, 0.3, 0.12, 3)
    M.piso_(50, 18, 0, 22, 15, verde=6)
    M.sala(50, 18.3, 0, 18, 12, 10, "agua")
    c = V(50, 24, 12.6)
    for g in (0, 2.1, 4.2):
        M.tubo([c + V(math.cos(g + t * 5) * t * 9, math.sin(g + t * 5) * t * 3.6, -abs(t) * 1.2) for t in np.linspace(0.08, 1, 8)], [0.3, 0.6, 0.2], 0xE8FFFF, 4, 14, 0.0)
    M.torno(50, 0, [(22.5, 27.5, ORO), (23.5, 29.5, MARFIL), (18, 32.5, LILA3), (10, 33.5, LILA), (0.01, 34, LILA)], LILA3, 28, 0.5, ovalo=0.7)
    M.vela((46, 34, -6), (82, 29, -6), 14, "solar", "hoja", 0.2)
    M.camino([(6, 16, 3), (18, 20, 3), (30, 18, 1)], 6)
    M.estandarte((4, 50, 2.4), 0, 11, 19, s_atomo)
    M.grupo([(-38, 27), (-30, 21), (-20, 15), (-26, 34), (-14, 22)])
    M.grupo([(-46, 13), (-54, 24)], 12)
    mini_atomo(M, 30, 24)
    return M


def convivencia():
    """Centro-de-Convivencia-Nubes_v01: the amphitheatre in its crescent, the glass nave with its fall, the dens, the hall where all train together."""
    M = Nubes(107)
    M.isla((34, 22, 38, 19), 40, arboles=[(-72, -4, 20, 10), (-60, -26, 22, 11), (-40, -42, 24, 12), (-16, -48, 26, 12), (18, -48, 26, 12), (70, -6, 22, 11), (44, -40, 24, 12), (64, 10, 12, 7, VIOLETA), (-52, -22, 14, 9, VIOLETA), (-28, -30, 16, 8, ROSA), (74, 8, 12, 6, ROSA), (-8, 14, 9, 6)], claro=[(-38, 16, 32), (-2, -10, 22), (42, -14, 24)], flores=14)
    # the amphitheatre: its stage, its steps, its wall of arches under the lilac walk
    c = (-32, 22)
    A = lambda a, r, y=0.0: V(c[0] + math.sin(rad(a)) * r * 1.12, y, c[1] + math.cos(rad(a)) * r * 0.9)
    M.torno(c[0], c[1], [(0.01, 1.2, 0xF2E8FF), (4, 1.2, LILA2), (4.3, 1.2, 0xF6ECDA), (9, 1.2, 0xF6ECDA), (9.3, 1.3, ORO), (10, 1.2, MARFIL), (10.4, 0, MARFIL2)], SENDA, 26, 0.6, ovalo=0.82)
    for i in range(8):
        d, _ = dirs(i * 45)
        M.cara([V(c[0], 1.35, c[1]), V(c[0] + d[0] * 5 + d[2] * 1.2, 1.35, c[1] + (d[2] * 5 - d[0] * 1.2) * 0.82), V(c[0] + d[0] * 8.4, 1.35, c[1] + d[2] * 8.4 * 0.82), V(c[0] + d[0] * 5 - d[2] * 1.2, 1.35, c[1] + (d[2] * 5 + d[0] * 1.2) * 0.82)], LILA2, 0.3)
    arco = np.linspace(-10, -215, 19)
    for k in range(5):
        r, y = 13 + k * 3.6, 1.2 + k * 2.3
        M.malla([[A(a, r, y - 2.3) for a in arco], [A(a, r, y) for a in arco], [A(a, r + 3.6, y) for a in arco]], np.array([lin(0xC8A878), lin(0xFFF6E4), lin(0xE8DCC8)]), 0.7, False)
        for a in arco[1:-1:fin(2, 1)]:
            M.persona(A(a + M.az.uniform(-3, 3), r + 1.6, y), 0, M.az.choice(ROPA + [LILA2, 0x4A6AA8]))
    M.arcos([A(a, 32, 0) for a in np.linspace(-8, -218, 13)], [8, 12, 16, 19, 20, 20, 20, 20], -3)
    M.camino([A(a, 34, y) for a, y in zip(np.linspace(-2, -222, 12), (4, 9, 14, 17.5, 20, 21, 21, 21, 21, 20, 19, 18))], 10, c=LILA, n=fin(34, 70))
    M.camino([A(-222, 34, 18), (-4, 20, 2), (12, 19, 8), (24, 14, 4), (38, 11, 2)], [9, 7, 6, 6, 6], c=LILA3)
    for a in (-150, -178, -206):
        p = A(a, 31.2, 18)
        M.estandarte(p, a + 180, 6, 12, s_nudo)
    # the nave: glass, ribs as praying hands, a fall down its middle
    M.piso_(2, 4, -12, 22, 15, verde=6, baranda=False)
    M.sala(2, 4.3, -12, 14, 10, 46, "frio", abre=0.9)
    for a in (-90, -54, -18, 18, 54, 90, 130, 180, 230):
        d, l = dirs(a)
        M.pala([V(2, 2, -12) + V(d[0] * 19, 0, d[2] * 14), V(2, 24, -12) + V(d[0] * 20, 0, d[2] * 14), V(2, 46, -12) + V(d[0] * 15, 0, d[2] * 11), V(2, 64, -12) + d * 3], [4, 3, 3.4, 1.5], 1.2, d)
    for s in (-1, 1):
        M.vela((2 + s * 20, 34, -12), (2 + s * 5, 62, -10), 17, "lila", "hoja", 0.24, mira=V(s * 0.7, 0.4, 0.6))
        M.pala([(2 + s * 15, 5, 3), (2 + s * 15, 22, 3), (2 + s * 9, 32, 3.5), (2, 38, 4)], [4, 3, 3, 1.5], 1.2)
    M.ascensor(2, -2, 4, 72, 3.2, 0xC8F8FF)
    M.cinta([(2, 62, 1.6), (2, 30, 2), (2, 4, 2.5), (4, 1, 9)], 4.5, 0xA8ECFF, V(0, 0.2, 1), 10, 0.0)
    M.sala(2, 60, -12, 10, 8, 14, "luz")
    M.piso_(2, 60, -12, 15, 11, verde=8)
    # the crown: crystals, the round garden with its disc, the orbit
    for x, h, r in ((2, 34, 2.6), (-2, 24, 2), (6, 26, 2), (-5, 17, 1.6)):
        M.torno(x, -12, [(r * 0.8, 74, 0x58C0F0), (r, 74 + h * 0.6, 0xA8ECFF), (0.05, 74 + h, 0xFFFFFF)], 0x8CE0FF, 6, 0.0)
    for s, t in ((-1, (-24, 96)), (-1, (-12, 100))):
        M.vela((2 + s * 6, 70, -10), (t[0], t[1], -8), 10, "lila", "hoja", 0.16, mira=V(-0.3, 0.4, 0.9))
    M.pala([(10, 64, -8), (16, 72, -8), (22, 77, -8)], [6, 5, 10], 1.4)
    M.piso_(20, 79, -10, 17, 13, verde=10)
    M.tubo([(20 + math.sin(a) * 9.5, 89 + math.cos(a) * 9.5, -10) for a in np.linspace(0, TAU, 25)], 0.9, ORO2, 6, 36, 0.2)
    M.cara([V(20 + math.sin(a) * 7, 89 + math.cos(a) * 7, -10) for a in np.linspace(0, TAU, 21)[:-1]], 0xF0DCFF, 0.0)
    for i in range(6):
        d = V(math.sin(i / 6 * TAU), math.cos(i / 6 * TAU), 0)
        l = V(d[1], -d[0], 0)
        o = V(20, 89, -9.6)
        M.cara([o, o + d * 3 + l * 1, o + d * 6, o + d * 3 - l * 1], 0xFFFFFF, 0.0)
        M.cara([p - V(0, 0, 0.8) for p in (o, o + d * 3 + l * 1, o + d * 6, o + d * 3 - l * 1)], 0xFFFFFF, 0.0)
    P = [V(10 + math.cos(a) * 38, 87 + math.cos(a) * 4, -10 + math.sin(a) * 20) for a in np.linspace(0, TAU, 33)]
    M.tubo(P, 0.55, ORO2, 5, 52, 0.1)
    for i in (2, 9, 17, 25):
        M.bola(P[i], 1.8, 0xF8E8B0, 0xFFFFFF, 8, 5, 0.0)
    # the dens, on the left
    for x, y, z, r, g in ((-44, 30, -14, 13, -20), (-26, 27, -6, 12, 10), (-34, 42, -18, 11, 0)):
        M.piso_(x, y, z, r * 1.15, r * 0.9, verde=7)
        M.domo(x, y, z, r, r * 0.8, r * 0.86, LILA, 9, 4, False, MARFIL, 0.1, rad(g + 50), TAU - rad(100))
        M.bola((x, y + r * 0.36, z), (r * 0.66, r * 0.42, r * 0.5), 0xD89048, 0xFFDCA0, 8, 5, 0.1)
        d, _ = dirs(g)
        M.tubo([V(x, y, z) + V(math.sin(rad(g) + b) * r, max(0, math.cos(b * 1.95)) * r * 0.86, math.cos(rad(g) + b) * r * 0.8) for b in np.linspace(-0.8, 0.8, 9)], 0.7, ORO2, 5, 14, 0.3)
        M.patas(x, 12, z, r, r * 0.7, y - 14, 5)
    M.vela((-42, 52, -18), (-24, 74, -16), 13, "solar", "hoja", 0.14, mira=V(-0.4, 0.5, 0.8))
    # the hall where all train, on the right
    M.sala(44, 0, -12, 24, 15, 18, "luz")
    M.arcos([(44 + math.sin(rad(a)) * 29, 0, -12 + math.cos(rad(a)) * 18) for a in range(-100, 101, 25)], 19, 3)
    M.piso_(44, 21, -12, 32, 21, verde=9, grueso=2.2)
    M.sala(44, 21.3, -12, 24, 16, 10, "luz", arco=(rad(-110), rad(110)))
    M.domo(46, 21.3, -12, 28, 18, 25, 0x9CE0DC, 12, 4, True, ORO2, 0.05, rad(-10), rad(150))
    M.domo(46, 21.3, -12, 27.5, 17.5, 25, LILA, 10, 4, False, ORO, 0.05, rad(140), rad(130))
    M.piso_(37, 38, -11, 19, 13, verde=5)
    M.grupo([(30, -2), (36, 0), (44, -1)], 38.2)
    M.camino([(22, 34, -6), (28, 45, 2), (46, 50, 2), (62, 42, -4), (70, 26, -8)], [5, 6, 7, 6, 4], c=LILA3, baranda=False)
    M.vela((34, 48, -16), (70, 82, -18), 21, "solar", "hoja", 0.12, mira=V(-0.5, 0.6, 0.6))
    M.cinta([(40, 20, 8), (40, 18, 10), (40, 1, 10)], 4, 0xA8ECFF, V(0, 0.2, 1), 6, 0.0)
    M.grupo([(-18, 26), (-14, 34), (-34, 44), (-6, 20), (6, 46)])
    mini_trebol(M, 40, 20)
    return M


def hospital():
    """Hospital-Nubes_v01: the lotus of glass in the middle, and about it the towers of each care: the round one, the library, the spiral of crystal,
    the rosy bubbles of the children and the shell of the animals. The lake, in front."""
    M = Nubes(108)
    M.isla((4, 27, 40, 19), 20, arboles=[(-74, 2, 16, 10), (-68, -18, 20, 11), (-30, -48, 26, 12), (20, -50, 28, 13), (66, -22, 24, 12), (44, -44, 26, 12), (-54, -36, 22, 11), (-66, 22, 16, 10, VIOLETA), (70, 4, 14, 9, VIOLETA), (-34, -10, 14, 8, ROSA), (28, -28, 20, 9, VIOLETA)], senda=[(-44, 46), (-48, 34), (-44, 24), (-36, 18)], claro=[(-50, 0, 24), (2, -10, 26), (52, 2, 24)], flores=14)
    # the lotus atrium
    M.piso_(3, 2, -6, 22, 15, verde=4, baranda=False)
    M.sala(3, 2.3, -7, 15, 10, 13, "luz")
    for i in range(8):
        d, l = dirs(i * 45)
        o = V(3, 3, -7) + V(d[0] * 17, 0, d[2] * 12)
        M.vela(o, V(3, 38, -7) + d * 1.5, 15, "lila" if i % 2 else "vidrio", "hoja", 0.34, 0.1, d + UP * 0.3, nu=5, nw=2)
        M.pala([o + d * 1, V(3, 18, -7) + V(d[0] * 17, 0, d[2] * 12), V(3, 30, -7) + V(d[0] * 9, 0, d[2] * 7), V(3, 40, -7)], [2.2, 1.8, 1.6, 0.8], 0.8, d)
    M.bola((3, 20, -7), 6, 0xFFE0A0, 0xFFFFFF, 10, 6, 0.0)
    M.arcos([(-34, 0, -8), (-26, 0, -6), (-18, 0, -5), (-13, 0, -3)], 19, 3)
    M.arcos([(19, 0, -3), (26, 0, -5), (36, 0, -7)], 19, 3)
    M.camino([(-36, 20, -12), (-24, 21, -10), (-12, 20, -12)], 9, c=LILA3)
    M.camino([(18, 20, -12), (28, 21, -10), (40, 20, -12)], 9, c=LILA3)
    # the round tower, left front
    x, z = -52, 4
    M.domo(x, 0, z, 22, 16, 19, LILA, 12, 3, False, ORO, 0.05, rad(42), rad(276))
    M.sala(x, 0, z, 19, 14, 12, "luz")
    for g in (-36, 0, 36):
        d, _ = dirs(g)
        M.pala([V(x, 0, z) + V(math.sin(rad(g - 17)) * 22.5, 0, math.cos(rad(g - 17)) * 17), V(x, 10, z) + V(math.sin(rad(g - 9)) * 22, 0, math.cos(rad(g - 9)) * 17), V(x, 15, z) + V(d[0] * 21, 0, d[2] * 16.5), V(x, 10, z) + V(math.sin(rad(g + 9)) * 22, 0, math.cos(rad(g + 9)) * 17), V(x, 0, z) + V(math.sin(rad(g + 17)) * 22.5, 0, math.cos(rad(g + 17)) * 17)], 2, 0.8)
    for y, r, t in ((18, 24, "luz"), (30, 20, "agua"), (41, 16, "frio")):
        M.piso_(x, y, z - 2, r, r * 0.74, LILA3, verde=7, grueso=2.2, canto=LILA3)
        M.sala(x, y + 0.3, z - 2, r * 0.8, r * 0.58, 9, t)
    M.piso_(x, 51, z - 2, 17, 12, LILA3, verde=7, canto=LILA)
    M.camino([(x + math.sin(a) * (27 - a * 1.2), 18 + a * 3.6, z - 2 + math.cos(a) * (19.5 - a)) for a in np.linspace(0.6, 7.6, 15)], 3.4, c=LILA3, n=fin(36, 80), baranda=False)
    M.vela((-66, 54, 0), (-34, 62, -4), 21, "solar", "ala", 0.2, 0.1, mira=V(-0.1, 0.8, 0.6))
    # the library, behind it
    M.sala(-30, 20, -24, 15, 11, 42, "luz", abre=0.94)
    for y in (30, 42, 54, 64):
        M.piso_(-30, y, -24, 19 - y * 0.05, 14, LILA3, verde=5, canto=LILA3)
    M.domo(-30, 64, -24, 13, 10, 12, 0xFFE0A8, 10, 3, False, ORO)
    for i, (dx, h) in enumerate(((0, 88), (-9, 82), (-18, 74))):
        M.vela((-38 - i * 3, 46, -16), (-44 + dx, h, -16), 11, "rosa", "hoja", 0.24, mira=V(-0.5, 0.2, 0.85))
    M.vela((-36, 66, -20), (-22, 92, -22), 15, "solar", "ala", 0.14, mira=V(0.0, 0.5, 0.9), nu=5, nw=4)
    # the spiral of crystal
    x, z = 12, -24
    M.sala(x, 0, z, 11, 10, 84, "agua", abre=0.86)
    M.cinta([(x, 86, z + 10), (x, 50, z + 11.4), (x - 2, 36, z + 12)], 5, 0xC8F6FF, V(0, 0, 1), 8, 0.0)
    for r, y, h in ((0, 84, 32), (1, 84, 22), (2, 84, 24), (3, 84, 18)):
        d, _ = dirs(r * 120)
        o = V(x, 84, z) + d * (4 if r else 0)
        M.torno(o[0], o[2], [(2, 84, 0x58C0F0), (2.6, 84 + h * 0.6, 0xB8F0FF), (0.05, 84 + h, 0xFFFFFF)], 0x9CE6FF, 6, 0.0)
    M.camino([(x + math.sin(a) * (21 - a * 0.42), 28 + a * 3.9, z + math.cos(a) * (18 - a * 0.36)) for a in np.linspace(0, 15.4, 32)], 5.5, c=LILA3, n=fin(66, 150), baranda=True, pretil=1.8)
    for i in range(9):
        a = i * 1.7
        p = V(x + math.sin(a) * (21 - a * 0.42), 30 + a * 3.9, z + math.cos(a) * (18 - a * 0.36))
        M.mata(p, 3.2, VERDES, 3)
        M.cuelga(p, 6, VERDES[i % 3], 0xB4DA3C, 1.6)
    for g, rr in ((0.1, 26), (-0.12, 21)):
        M.tubo([V(x + math.cos(a) * rr, 98 + math.cos(a) * rr * g, z + math.sin(a) * rr * 0.6) for a in np.linspace(0, TAU, 33)], 0.5, ORO2, 5, 48, 0.1)
    # the rosy bubbles
    M.piso_(46, 20, -20, 24, 15, verde=6)
    M.sala(46, 0, -20, 19, 12, 18, "luz")
    for bx, by, bz, r in ((36, 21, -14, 9), (53, 21, -14, 9.5), (44, 33, -18, 9), (57, 34, -22, 7.5), (48, 45, -20, 8.5), (40, 46, -24, 6)):
        M.piso_(bx, by, bz, r * 1.2, r, LILA3, verde=4, canto=0xF4C8E4, baranda=False)
        M.sala(bx, by + 0.2, bz, r, r * 0.84, r * 0.6, "luz", n=12)
        M.domo(bx, by + r * 0.6, bz, r * 1.08, r * 0.92, r * 0.72, 0xEAB4E4, 9, 3, False, ORO2, 0.05)
    M.vela((50, 54, -18), (68, 68, -18), 13, "solar", "hoja", 0.12, mira=V(-0.3, 0.6, 0.7))
    # the shell of the animals, right front
    M.piso_(52, 2.5, 4, 25, 15, baranda=False, verde=5)
    M.domo(50, 3, 2, 21, 13, 20, 0x9CE0DC, 10, 4, True, ORO2, 0.05, rad(-90), rad(180))
    M.domo(51, 3, 1, 23, 14, 23, LILA, 10, 4, False, ORO, 0.05, rad(90), rad(180))
    M.pala([(30, 2, 6), (38, 18, 8), (54, 29, 4), (76, 32, -4)], [5, 4, 5, 1], 1.4)
    M.pala([(74, 2, 6), (70, 18, 6), (72, 28, 0), (79, 35, -6)], [6, 5, 4, 1], 1.4)
    M.vela((40, 22, 4), (74, 33, -2), 19, "lila", "hoja", 0.2, mira=V(-0.1, 0.8, 0.5))
    M.vela((40, 38, -4), (70, 46, -4), 18, "solar", "hoja", 0.2, mira=V(-0.1, 0.8, 0.5))
    # a tapir-sized guest inside
    M.bola((52, 9, 6), (5.5, 2.8, 2.2), 0x6A4A34, 0xA87C58, 8, 5, 0.2)
    M.bola((58, 10.5, 6), (2, 1.8, 1.4), 0x6A4A34, 0xA87C58, 7, 4, 0.2)
    for dx in (-3.5, -2, 2.5, 4):
        M.tubo([(52 + dx, 8, 6), (52 + dx, 3, 6)], [0.9, 0.6], 0x6A4A34, 5, 1, 0.2)
    M.estandarte((3, 62, -11), 0, 11, 20, s_cruz)
    M.pala([(-3, 62.6, -13), (9, 62.6, -13)], 1.5, 0.8)
    M.grupo([(-46, 38), (-44, 26), (-34, 22), (-10, 10), (0, 9), (12, 9), (34, 20)])
    mini_loto(M, 4, 27)
    return M


# ── THE COMMANDER OF THE GAS ──────────────────────────────────────────────────────────────────────────────────────
def islote(M, y, r=34.0):
    """The little island the plate draws on its back: a sail of glass with golden edges, a violet tree, roots that hold the manta."""
    N = Nubes(7)
    N.isla((4, 20, 11, 6), 20, r, r * 0.8, r * 0.5, arboles=[(-20, -2, 11, 7), (-12, -14, 12, 7), (19, 0, 20, 11, VIOLETA)], flores=6, nenufares=2)
    N.piso_(2, 1.4, -3, 12, 9, baranda=False, grueso=1)
    N.piel(lambda u, v: ((-5 + 1 * v + 13 * v**2.2) * (1 - u) + (9 - 1.5 * v + 5 * v**2) * u, 15 * u * (1 - v) + 2 + 41 * v, -3), 3, 7, lambda i, j: mezcla(0x6C78F4, 0x9CE4FF, ((i * 2 + j * 3) % 5) / 4), ORO2, 0.05)
    N.pala([(-6, 1.5, -3), (-5, 20, -3), (2, 34, -3), (13, 43, -3)], [4, 3, 2.6, 0.8], 1.6)
    N.pala([(9, 1.5, -3), (8, 17, -3), (9, 28, -3), (13, 43, -3)], [3.4, 2.4, 2, 0.8], 1.6)
    for i in range(7):
        a = i / 7 * TAU
        N.tubo([(math.sin(a) * r * 0.5, -r * 0.2, math.cos(a) * r * 0.4), (math.sin(a) * r * 0.42, -r * 0.5, math.cos(a) * r * 0.34), (math.sin(a) * r * 0.55, -r * 0.8, math.cos(a) * r * 0.5)], [1.6, 1.2, 0.5], 0xA87C4C, 5, 6, 0.6, 0x7A5636)
    for de, a in ((N, M), (N.vidrio, M.vidrio)):
        for v, f, c, s in zip(de.v, de.f, de.c, de.s):
            a.v.append(v + V(0, y, 0))
            a.c.append(c)
            a.s.append(s)
            a.f.append(f + 0)
        # the faces already count from the start of their mesh: on to where this one was
        base = a.n
        for i in range(len(de.f)):
            a.f[len(a.f) - len(de.f) + i] = de.f[i] + base
        a.n += de.n


def comandante():
    """The colossal one on a battlefield: the manta of Terreno-Nubes_v01 with its islet on its back, raining from its wings into the lake below."""
    M = Nubes(109)
    n = 40
    R = [66 + 3 * math.sin(3 * k / n * TAU) + 2 * math.sin(7 * k / n * TAU + 1) for k in range(n)]
    M.malla([[(math.sin(k / n * TAU) * R[k] * q, 0.6, math.cos(k / n * TAU) * R[k] * q) for k in range(n)] for q in (0.0, 0.5, 0.86, 1.0)], np.array([lin(0x9CF0FA), lin(0x28B4DA), lin(0x0E7CAC), lin(0x62D0DC)]), 0.1)
    for r in (16, 30, 44):
        M.torno(0, 0, [(r, 0.9, BRILLO), (r + 1, 0.9, BRILLO)], BRILLO, 36, 0.0)
    for i in range(30):
        a = i / 30 * TAU
        r = R[i * n // 30] * 1.03
        q = V(math.sin(a) * r, 0, math.cos(a) * r)
        if i % 3 == 0:
            M.bola(q, (4, 3, 3.4), 0x7E7A80, 0xC8C2C0, 6, 3)
        elif i % 3 == 1:
            M.mata(q, 5, VERDES, 4)
        else:
            M.flores(q, 4, VIOLETA)
    # mist that rises, and the rain it is turned into
    for g in range(3):
        M.vidrio.tubo([V(math.sin(g * 2.1 + t * 5) * (34 - 20 * t), 3 + 62 * t, math.cos(g * 2.1 + t * 5) * (26 - 16 * t)) for t in np.linspace(0, 1, 8)], [5.5, 4.5, 3.5, 2], 0xDCEFFA, 7, 20, 0.15, 0xFFFFFF)
    for i in range(18):
        a = i * 2.39996
        r = M.az.uniform(20, 60)
        M.bola((math.sin(a) * r, 4, math.cos(a) * r * 0.9), (M.az.uniform(8, 14), M.az.uniform(2.4, 4), M.az.uniform(6, 10)), 0xCFE4F4, 0xFFFFFF, 11, 5, 0.1)
    y = 84
    S = manta(M, y, 104, z0=0)
    for s in (-1, 1):
        for a in np.linspace(0.16, 0.66, 9):
            p = S(s * a, 0.55)
            M.cinta([p - UP * 2, V(p[0], 2, p[2])], 1.3, 0x9CE8FA, V(0, 0, 1), 2, 0.0)
            M.cinta([p - UP * 2, V(p[0], 2, p[2])], 1.3, 0xD8FAFF, V(1, 0, 0), 2, 0.0)
    islote(M, y + 24)
    return M


def mini(gas=False):
    """The small Commander of the gas at a key place: the manta over the mist it lifts (`gas`: with its bubbles of light)."""
    M = Nubes(110)
    for g in range(3):
        M.vidrio.tubo([V(math.sin(g * 2.1 + t * 4.4) * (17 - 9 * t), 1.5 + 42 * t, math.cos(g * 2.1 + t * 4.4) * (17 - 9 * t)) for t in np.linspace(0, 1, 7)], [3.6, 2.8, 2, 0.8], 0xCFE8F8, 6, 15, 0.0, 0xFFFFFF)
    for i in range(11):
        a = i * 2.39996
        r = 5 * math.sqrt(i) * 1.3
        M.bola((math.sin(a) * r, 3, math.cos(a) * r), (8.5, 4.0, 7.5), 0xC4DCF2, 0xFFFFFF, 11, 5, 0.1)
    manta(M, 56, 38, gas=gas)
    return M


# ── THE MASTER BUILDING (Berón's plate of 2027-01-01 17:06, «Matriz fundacional») ──────────────────────────────────
PIEDRA, PIEDRA2, PIEDRA3 = 0xC2AC8C, 0x94806A, 0xDCCAAC


def muro(M, a, b, y0, y1, nx, ny, tono=PIEDRA):
    """A wall of old stone from `a` to `b` (x, z): its courses, each block its own tone."""
    for i in range(nx):
        for j in range(ny):
            o = 0.5 * (j % 2) / nx
            u0, u1 = (max(0.0, min(1.0, (i + k) / nx - o * (0 < i + k < nx))) for k in (0, 1))
            P = [V(a[0] + (b[0] - a[0]) * u, y0 + (y1 - y0) * v, a[1] + (b[1] - a[1]) * u) for u, v in ((u0, j / ny), (u1, j / ny), (u1, (j + 1) / ny), (u0, (j + 1) / ny))]
            M.cara(P, mezcla(tono, PIEDRA2 if M.az.random() < 0.6 else PIEDRA3, M.az.uniform(0.05, 0.6)), 0.7)


def torreon(M, x, z, w, d, y0, y1, nx=6, ny=6, almenas=True):
    """A square keep: four walls, its cornice, its roof and its battlements."""
    E = [(x - w / 2, z + d / 2), (x + w / 2, z + d / 2), (x + w / 2, z - d / 2), (x - w / 2, z - d / 2)]
    for a, b in zip(E, E[1:] + E[:1]):
        muro(M, a, b, y0, y1, nx, ny)
    M.caja((x, y1 - 1.2, z), (w + 2, 1.2, d + 2), PIEDRA3)
    M.caja((x, y1, z), (w + 1, 0.6, d + 1), PIEDRA2)
    if almenas:
        for (ax, az), (bx, bz) in zip(E, E[1:] + E[:1]):
            n = max(2, round(math.hypot(bx - ax, bz - az) / 3.4))
            for i in range(n):
                t = (i + 0.5) / n
                M.caja((ax + (bx - ax) * t, y1 + 0.5, az + (bz - az) * t), (1.7, 2.2, 1.7), mezcla(PIEDRA, PIEDRA3, M.az.random()))


def ojiva(M, p, w, h, a=0.0, marco=PIEDRA3, grueso=0.9, luz=(0xF0B458, 0xFFF0C4)):
    """A pointed window with its tracery: golden light below, sky above. `p`: the middle of its sill; `a`: where it looks (degrees)."""
    f, l = dirs(a)
    p = V(*p)
    k = h * 0.58
    lado = [(1, 0), (1, k)] + [(1 - t**1.7, k + (h - k) * math.sin(t * math.pi / 2) ** 0.95) for t in np.linspace(0, 1, 5)[1:]]
    F = lado + [(-x, y) for x, y in lado[::-1][1:]]
    q = lambda x, y, o=0.0, e=1.0: p + l * x * w / 2 * e + UP * (y if y == 0 else k + (y - k) * e if y > k else y) + f * o
    C = q(0, k * 0.8, 0.2)
    P = [q(x, y, 0.2) for x, y in F]
    tono = lambda y: mezcla(mezcla(luz[0], luz[1], min(1, y / k)), 0x9CD4F0, max(0.0, min(1.0, (y - k * 0.5) / (h * 0.6))) * 0.75)
    M.pon([C, *P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], np.array([tono(k * 0.8), *[tono(y) for _, y in F]]), 0.15)
    for o, e, c, r in ((0.35, 1.1, marco, grueso), (0.6, 0.94, ORO2, grueso * 0.35)):
        M.tubo([q(x, y, o, e) for x, y in F], r, c, 5, len(F) * 2, 0.5)
    for x in (-0.34, 0.34):
        M.tubo([q(x, 0, 0.5), q(x, k, 0.5), q(0, k + (h - k) * 0.55, 0.5)], grueso * 0.3, ORO2, 4, 7, 0.3)
    for y in (k * 0.33, k * 0.66, k):
        M.tubo([q(-0.94, y, 0.45), q(0.94, y, 0.45)], grueso * 0.22, ORO2, 4, 1, 0.3)


def lona(M, A, B, C, D, encoge=0.5, comba=0.0, n=None, oro=True):
    """A sail stretched between four points (going round), its edges drawn in as of a tent: white, with the light of a pearl."""
    A, B, C, D = (V(*p) for p in (A, B, C, D))
    o = (A + B + C + D) / 4
    nn = uni(np.cross(C - A, D - B))
    lado = lambda p, q: (lambda t: p + (q - p) * t + (o - (p + q) / 2) * encoge * 4 * t * (1 - t))
    ab, dc, ad, bc = lado(A, B), lado(D, C), lado(A, D), lado(B, C)
    S = lambda u, v: ab(u) * (1 - v) + dc(u) * v + ad(v) * (1 - u) + bc(v) * u - (A * (1 - u) * (1 - v) + B * u * (1 - v) + C * u * v + D * (1 - u) * v) + nn * comba * 16 * u * (1 - u) * v * (1 - v)
    n = n or fin(8, 14)
    ts = np.linspace(0, 1, n + 1)

    def tono(u, v):
        w = math.sin(u * 9 + v * 5) * 0.5 + 0.5
        c = mezcla(0xFFFFFF, 0xDCC8FF, 0.25 + 0.5 * w)
        return mezcla(c, 0xB4E4FF if w < 0.5 else 0xFFD4EE, 0.45 * abs(2 * w - 1))

    M.malla([[S(u, v) for u in ts] for v in ts], np.array([[tono(u, v) for u in ts] for v in ts]), 0.25, False)
    if oro:
        for E in (ab, dc, ad, bc):
            if np.linalg.norm(E(0) - E(1)) > 1:
                M.tubo([E(t) for t in np.linspace(0, 1, 9)], 0.4, ORO, 5, 10, 0.3)
        for t in (0.33, 0.67):
            M.tubo([S(t, v) + nn * 0.2 for v in np.linspace(0, 1, 7)], 0.22, 0xC8B0E8, 3, 8, 0.2)
    return S


def mastil(M, x, z, y0, y1, r=1.5):
    """A mast of pale wood, with its golden point."""
    M.tubo([(x, y0, z), (x, y1, z)], [r, r * 0.6], 0xC8A880, 7, 4, 0.5, 0xA88860)
    for y in np.linspace(y0 + (y1 - y0) * 0.3, y1, 4):
        M.torno(x, z, [(r * 1.05, y - 0.6, ORO), (r * 1.3, y, ORO2), (r * 1.05, y + 0.6, ORO)], ORO, 8, 0.4)
    M.torno(x, z, [(r * 0.7, y1, ORO), (0.05, y1 + r * 4, ORO2)], ORO, 7, 0.3)


def cipres(M, x, z, h):
    """A dark conifer, as those at the foot of its walls."""
    M.tubo([(x, -0.5, z), (x, h * 0.3, z)], h * 0.04, 0x6A4A30, 5, 1)
    for i in range(4):
        y = h * (0.12 + 0.2 * i)
        r = h * 0.24 * (1 - i * 0.21)
        M.torno(x, z, [(r, y, 0x2E7A1E), (r * 0.5, y + h * 0.16, 0x4C9A26), (0.03, y + h * 0.32, 0x7CBC3A)], 0x3E8A1E, 7, 0.6, i * 0.7)


def s_viento(f):
    """The sign of its banner: two gusts that cross."""
    for g in (1, -1):
        P = [(g * (-0.9 + 1.8 * t), 0.5 * math.sin(t * 5.2 + (0 if g > 0 else 0.6)) * (1 - 0.35 * t) + 0.1 * g) for t in np.linspace(0, 1, 15)]
        for i, ((x0, y0), (x1, y1)) in enumerate(zip(P, P[1:])):
            n = uni(V(y0 - y1, x1 - x0)) * 0.1 * math.sin(math.pi * (i + 0.8) / 15)
            f([(x0 - n[0], y0 - n[1]), (x0 + n[0], y0 + n[1]), (x1 + n[0], y1 + n[1]), (x1 - n[0], y1 - n[1])])


def mini_dragon(M, x, z):
    """The small Commander of the water of «Comandantes y recursos»: a little dragon of water that leaps from its lake, its crest open."""
    o = (x, 0.3, z)
    with M.adorno(o, 25, 20):
        _ondas(M, x, z)
        E = lambda a, b, c=0.0: V(x + a, 0.3 + b, z + c)
        M.tubo([E(-5, 0), E(-3.5, 5), E(-3, 10), E(-1, 15, 0.5), E(3.5, 18, 1)], [3.4, 2.1, 1.8, 1.7, 1.3], VIVA, 8, 16, 0.0, 0x8CE0FF)
        for i in range(7):  # the water that climbs with it
            a = i / 7 * TAU
            M.tubo([E(-5 + math.sin(a) * 5.5, 0, math.cos(a) * 4), E(-4 + math.sin(a) * 2.6, 4, math.cos(a) * 2.4), E(-3 + math.sin(a + 0.7) * 2, 10, math.cos(a + 0.7) * 1.9), E(-1 + math.sin(a + 1.4) * 1.9, 15, math.cos(a + 1.4) * 1.8)], [0.9, 0.5, 0.45, 0.2], VIVA2, 4, 10, 0.0, 0xFFFFFF)
        # head: brow, snout
        H = [(3, 18.2, 1.9, 1.7), (6, 19, 2.0, 1.7), (9, 18.2, 1.3, 1.0), (12.5, 16.4, 0.5, 0.45)]
        M.malla([[E(a + 0.25 * math.sin(q) * r, b + math.sin(q) * r, 1 + math.cos(q) * w) for q in np.linspace(0, TAU, 9)[:-1]] for a, b, w, r in H], np.array([lin(0x5CCCF8), lin(0xA8ECFF), lin(0x7CDCFF), lin(0xFFFFFF)]), 0.0)
        for s in (-1, 1):
            M.bola(E(7, 19.5, 1 + s * 1.7), 0.45, 0x0C4C9C, 0x1C6CC0, 5, 3, 0.0)
            M.tubo([E(8, 17.5, 1 + s), E(6, 13.5, 1 + s * 2.4), E(7.5, 11, 1 + s * 2.6)], [0.4, 0.25, 0.05], VIVA2, 4, 6, 0.0)
        for i, (a, b, c) in enumerate(((-6, 27, -3), (-9, 24, 1), (-10.5, 20.5, 4), (-3, 28.5, 1), (-10, 16.5, 0))):  # the crest: petals of water
            p, q = E(4, 18.5, 1 + c * 0.2), E(a, b, c)
            d = q - p
            l = uni(np.cross(d, V(0.2, 0.3, 1))) * 2.4
            M.pon([p, p + d * 0.55 + l, q, p + d * 0.55 - l, p + d * 0.5 + V(0, 0, 0.9)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([lin(0x3CB4F0), lin(0xB8F0FF), lin(0xFFFFFF), lin(0x9CE4FF), lin(0x58C8F8)]), 0.0)
        M.tubo([E(-4, 7), E(-9, 9, 1), E(-12, 6.5, 1)], [0.9, 0.5, 0.05], VIVA2, 5, 8, 0.0)


def maestro():
    """Edificio Maestro — Matriz fundacional: the first building, of old stone, and what grew round it later, white, with sails on their masts."""
    M = Nubes(113)
    X = lambda x: (x - 730) * 0.115
    Y = lambda y: (490 - y) * 0.172
    M.isla((39, 35, 25, 14), 38, arboles=[(-57, -4, 24, 13, VIOLETA), (67, -2, 22, 12, VIOLETA), (26, 15, 15, 8, VIOLETA), (-66, 6, 14, 8), (-46, -36, 22, 11), (-18, -48, 22, 12), (18, -48, 24, 12), (50, -34, 22, 12)], senda=[(-5, 50), (-5, 38), (-5, 27)], claro=[(-5, 4, 27), (-40, 2, 22), (18, -12, 22), (45, 2, 21), (-5, 40, 12)], flores=14)
    for x, z, h in ((-68, 14, 14), (-60, 20, 17), (-30, 26, 17), (-25, 23, 20), (13, 24, 18), (9, 27, 13), (-73, -6, 15), (70, 12, 13)):
        cipres(M, x, z, h)
    # the bastion at the rim that carries the banner, its stair and its parapets
    torreon(M, -5, 55, 19, 13, -25, 0.6, 7, 7, False)
    for s in (-1, 1):
        M.caja((-5 + s * 8.6, 0.6, 61), (2.2, 3.4, 2.2), PIEDRA3)
        M.mata((-5 + s * 12, 0, 56), 4.5, VERDES, 4)
        M.cuelga((-5 + s * 9.8, 0.5, 61.5), 13, VERDES[1], 0xB4DA3C, 2.6)
    M.estandarte((-5, 0.2, 62.2), 0, 9.5, 21, s_viento)
    M.piso_(-5, 1.0, 36, 15, 9, SENDA, grueso=1.2, baranda=False)
    # THE OLD CORE: the keep, its two turrets in front, its gabled porch, its tower
    cx, cz = X(683), 4
    torreon(M, cx, cz, 30, 24, 0, 27, 9, 9)
    for s in (-1, 1):
        for k, z in ((1, cz + 12), (1, cz - 12)):
            M.torno(cx + s * 15, z, [(4.6, 0, PIEDRA2), (4.2, 2.5, PIEDRA), (3.8, 12, PIEDRA2), (3.9, 12.6, PIEDRA3), (3.6, 20, PIEDRA), (3.5, 29, PIEDRA2), (4.4, 30, PIEDRA3), (4.4, 31.6, PIEDRA), (3.6, 31.6, PIEDRA2), (0.1, 32, PIEDRA2)], PIEDRA, 8, 0.7, TAU / 16)
            for i in range(4):
                d, _ = dirs(i * 90 + 45)
                M.caja((cx + s * 15 + d[0] * 3.7, 31.4, z + d[2] * 3.7), (1.5, 2, 1.5), PIEDRA3)
        for y in (5, 16):
            ojiva(M, (cx + s * 9.6, y, cz + 12.2), 3, 6.6, 0, grueso=0.5)
            ojiva(M, (cx + s * 15.2, y, cz), 5, 8, s * 90, grueso=0.6)
    # porch
    pz = cz + 15.5
    for s in (-1, 1):
        M.caja((cx + s * 6.4, 0, pz), (2.6, 25, 6), PIEDRA)
        M.caja((cx + s * 6.4, 0, pz + 1.2), (3.4, 2.5, 6.4), PIEDRA3)
        M.caja((cx + s * 6.4, 14, pz + 0.8), (3.1, 1, 6), PIEDRA3)
        M.torno(cx + s * 6.4, pz + 1.5, [(1.3, 25, PIEDRA3), (0.05, 31, ORO2)], PIEDRA3, 4, 0.5)
    G = [(-8, 23), (0, 33), (8, 23)]
    for o, c in ((3.4, PIEDRA3), (-3, PIEDRA2)):
        M.cara([V(cx + x, y, pz + o) for x, y in ((-7.4, 21), (7.4, 21), (7.4, 24), (0, 32.5), (-7.4, 24))], c, 0.5)
    for (x0, y0), (x1, y1) in zip(G, G[1:]):
        M.cara([V(cx + x0, y0, pz + 4), V(cx + x1, y1, pz + 4), V(cx + x1, y1, pz - 9), V(cx + x0, y0, pz - 9)], 0x8A7868, 0.5)
        M.tubo([(cx + x0, y0, pz + 4.1), (cx + x1, y1, pz + 4.1)], 0.7, PIEDRA3, 5, 1, 0.4)
    ojiva(M, (cx, 1.4, pz + 2.6), 9.6, 23.5, 0, grueso=1.0)
    M.caja((cx, 0, pz + 4), (13, 1.3, 7), PIEDRA3)
    # its tower
    torreon(M, cx, cz - 2, 14, 13, 27, 45, 5, 6)
    ojiva(M, (cx, 32, cz + 4.7), 4, 8.5, 0, grueso=0.6)
    for s in (-1, 1):
        for z in (cz + 4.5, cz - 8.5):
            M.torno(cx + s * 7, z, [(2, 27, PIEDRA2), (1.9, 46, PIEDRA), (2.5, 47, PIEDRA3), (2.5, 49, PIEDRA3), (0.05, 52, 0x8A7868)], PIEDRA, 7, 0.6)
        for p, l in (((cx + s * 14, 27.5, cz + 11), 17), ((cx + s * 7.6, 25, pz + 2), 11), ((cx + s * 15, 27, cz + 2), 15)):
            M.mata(p, 3.4, VERDES, 4)
            M.cuelga(p, l, VERDES[0], 0xB4DA3C, 2.6)
    # THE WHITE WINGS, on the left: two curved galleries, one over the other, and the sail on its two masts
    A1 = [(X(262), 0, 18), (X(300), 0, 24), (X(370), 0, 24), (X(440), 0, 21), (X(520), 0, 17)]
    M.arcos(A1, [9, 12, 14, 15, 15], 3, gente=3)
    M.arcos([(X(262), 0, 18), (X(245), 0, 8), (X(262), 0, -4)], [9, 9, 9], 2)
    M.camino([(X(248), 10, 8), (X(300), 14, 13), (X(390), 16.5, 13), (X(470), 17.5, 9), (X(540), 17, 5)], [10, 20, 22, 20, 16], n=fin(14, 28))
    M.arcos([(X(375), 17, 12), (X(430), 17, 13), (X(490), 17, 11), (X(548), 17, 8)], [8, 11, 12, 11], 3)
    M.camino([(X(360), 24, 0), (X(430), 29, 3), (X(500), 30.5, 2), (X(560), 29, 0)], [8, 17, 18, 14], n=fin(12, 24))
    M.verde(lambda a: V(X(390) + a * 20, 30 - abs(a - 0.5) * 3, 10 - a * 3), 5, 2.8, 0.3, 1, 0, 1)
    mastil(M, X(335), 14, 0, 46)
    mastil(M, X(594), -6, 20, 53)
    lona(M, (X(335), 45, 14), (X(594), 52, -6), (X(560), 31, 8), (X(385), 19, 22), 0.34, 3)
    lona(M, (X(335), 45, 14), (X(594), 52, -6), (X(520), 33, -22), (X(320), 16, -16), 0.32, 3)
    M.tubo([(X(335), 44, 14), (X(300), 2, 27)], 0.3, ORO2, 4, 2)
    # THE NAVE, behind the core: the tall hall of glass under its great sail
    nx, nz = 12, -16
    M.sala(nx, 0, nz, 25, 17, 25, "luz")
    for i in range(9):
        d, l = dirs(-80 + i * 20)
        q = V(nx, 0, nz)
        M.pala([q + V(d[0] * 26, 0, d[2] * 18), q + V(d[0] * 26, 14, d[2] * 18), q + V(d[0] * 24, 26, d[2] * 17)], [3.4, 1.8, 4], 1, d)
    M.piso_(nx, 26, nz, 27, 19, verde=12, grueso=2.2)
    M.sala(nx - 2, 26.3, nz, 20, 14, 22, "frio")
    for i in range(8):
        d, l = dirs(-77 + i * 22)
        q = V(nx - 2, 26, nz)
        M.pala([q + V(d[0] * 21, 0, d[2] * 15), q + V(d[0] * 21, 14, d[2] * 15), q + V(d[0] * 19, 23, d[2] * 14)], [2.6, 1.5, 3.4], 0.9, d)
    M.piso_(nx - 1, 48.5, nz, 20, 14, verde=7, grueso=2)
    M.sala(nx - 1, 48.8, nz, 14, 10, 18, "frio", abre=0.8)
    M.domo(nx - 1, 66.8, nz, 11.5, 8.5, 9, 0xE8DCFF, 10, 3, False, ORO2)
    # the round pavilion with its garden, to the right of the nave
    px_, pz_ = X(915), -2
    M.sala(px_, 0, pz_, 10, 9, 38, "luz")
    M.arcos([(px_ + math.sin(rad(a)) * 11.5, 23, pz_ + math.cos(rad(a)) * 10.5) for a in range(-100, 101, 25)], 15, 2)
    M.piso_(px_, 39.5, pz_, 13, 11, verde=11, grueso=2)
    M.piso_(px_, 22, pz_, 13.5, 12, verde=5, grueso=1.8)
    M.arbol((px_ - 3, 39.5, pz_ - 3), 9, 6)
    # the masts and the great sails
    mastil(M, X(806), -10, 30, 82, 1.9)
    mastil(M, X(926), -8, 38, 95, 2.3)
    a, b = (X(926), 93, -8), (X(806), 80, -10)
    lona(M, a, (X(1115), 47, 6), (X(890), 29, 15), (X(945), 52, 4), 0.34, 4)
    lona(M, a, (X(1115), 47, 6), (X(1040), 41, -22), (X(900), 60, -24), 0.5, 2)
    lona(M, (X(918), 78, -8), b, (X(612), 35, -2), (X(770), 47, 8), 0.24, 6)
    lona(M, b, (X(700), 64, -26), (X(600), 30, -14), (X(690), 49, 0), 0.26, 5)
    lona(M, a, (X(880), 74, 0), (X(850), 44, 9), (X(905), 46, 7), 0.28, 2)
    M.pala([(X(1115), 47, 6), (X(1075), 30, 4), (X(1050), 24, 2)], [1, 2, 2.4], 0.8)
    M.tubo([(X(1115), 47, 6), (X(1130), 24, 10)], 0.35, ORO2, 4, 2)
    # THE ROTUNDA, on the right
    rx, rz_ = X(1120), 2
    M.sala(rx, 0, rz_, 15.5, 13, 18, "luz")
    M.arcos([(rx + math.sin(rad(a)) * 17.5, 0, rz_ + math.cos(rad(a)) * 15) for a in range(-125, 126, 25)], 18, 3, gente=10)
    M.piso_(rx, 21, rz_, 20.5, 17, verde=16, grueso=3.4)
    M.sala(rx, 21.2, rz_ - 2, 9, 7, 6, "verde")
    M.domo(rx, 27.2, rz_ - 2, 10, 8, 6, 0xE8DCFF, 9, 3, False, ORO2)
    M.arbol((rx - 10, 21, rz_ - 4), 15, 9, flor=VIOLETA)
    M.arbol((rx + 9, 21, rz_ - 7), 12, 8, flor=VIOLETA)
    M.piso_(rx - 2, 1.2, rz_ + 17, 20, 7, SENDA, verde=5, grueso=1.3, baranda=False)
    M.camino([(X(960), 22, 6), (X(1000), 14, 15), (X(1045), 6, 21), (X(1070), 1.5, 24)], 5)
    M.grupo([(-10, 40), (-1, 38), (3, 34), (-14, 34), (rx - 8, 20), (rx + 4, 20)], 1.3)
    mini_dragon(M, 42, 34)
    return M


# ── THE GAS, as the plates of 2027-01-01 17:06 draw it: bubbles of light in a net of veils ─────────────────────────
GAS, GAS2, GAS3, LUMBRE = 0xC8ACFF, 0x9A7CF4, 0xF6F0FF, 0xFFF0B0
# ── THE RESIDENCES (Berón's plate of 2027-01-01 17:24) ──────────────────────────────────────────────────────────────
def ave(M, x, z):
    """Its small Commander of the water: a bird that takes off from a whirl of the pond, its wings up."""
    with M.adorno((x, 0.3, z), 21, 19):
        E = lambda a, b, c=0.0: V(x + a, 0.3 + b, z + c)
        _ondas(M, x, z)
        for i, (r, y) in enumerate(((9.5, 0.8), (8.2, 1.7), (9.0, 2.6), (7.4, 3.4))):  # the whirl
            M.tubo([E(math.sin(a + i) * r, y + 0.5 * math.sin(a * 2 + i), math.cos(a + i) * r * 0.8) for a in np.linspace(0, TAU * 0.86, 15)], [0.15, 0.6, 0.7, 0.5, 0.1], VIVA2 if i % 2 else VIVA, 4, 22, 0.0, 0xFFFFFF)
        M.tubo([E(7.2, 3.4, 1), E(5, 5.5, 3), E(1, 7, 2), E(-1, 9, 0.6), E(-1.5, 11, 0)], [0.2, 0.8, 1.0, 1.2, 1.5], VIVA, 6, 16, 0.0, VIVA2)
        M.tubo([E(2, 8.6), E(-0.6, 10.6), E(-3.4, 12.8), E(-5.6, 15), E(-7, 16)], [0.5, 1.9, 2.1, 1.25, 1.15], 0x5CCCF8, 8, 14, 0.0, 0xD8F8FF)
        M.bola(E(-7.3, 16.3), (1.7, 1.4, 1.35), 0x9CE8FF, 0xFFFFFF, 8, 5, 0.0)
        M.tubo([E(-8.5, 16.3), E(-12, 15.6)], [0.6, 0.05], 0xFFFFFF, 5, 1, 0.0)
        for s in (-1, 1):
            M.bola(E(-7.9, 16.8, s * 1.1), 0.3, 0x0C4C9C, 0x1C6CC0, 5, 3, 0.0)
            for i, (a, b, c) in enumerate(((9, 23, 5), (11, 19.5, 6.5), (11.5, 16, 7), (9.5, 12.8, 6.5))):  # its feathers
                p, q = E(-3.4 + i * 0.9, 13.3 - i * 0.5, s * 1.2), E(a - 2 * (s < 0), b, s * c)
                d = q - p
                l = uni(np.cross(d, V(0.1, 0.2, s))) * (2.0 - 0.2 * i)
                M.pon([p, p + d * 0.6 + l, q, p + d * 0.6 - l, p + d * 0.5 + V(0, 0, 0.7 * s)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([lin(0x3CB4F0), lin(0xB8F0FF), lin(0xFFFFFF), lin(0x9CE4FF), lin(0x58C8F8)]), 0.0)
        for i in range(3):  # its tail
            M.tubo([E(1.4, 9.2), E(6, 8.6 - i, i - 1), E(11, 10 - i * 2, (i - 1) * 2.4)], [0.8, 0.5, 0.05], VIVA2, 4, 8, 0.0, 0xFFFFFF)


def carpa(M, x, y, z, r, alto, n=10, postes=6, pico=0.55):
    """A tent of the fair: posts, a striped cloth of lilac and white with its valance, lit inside."""
    for i in range(postes):
        d, _ = dirs(i * 360 / postes + 30)
        M.tubo([V(x, y, z) + d * r * 0.9, V(x, y + alto, z) + d * r * 0.9], r * 0.05, ORO2, 4, 1, 0.4)
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU
        P = lambda q, k, h: V(x + math.sin(q) * r * k, y + h, z + math.cos(q) * r * k)
        c = 0xB48CEC if i % 2 else 0xFFFDF8
        for k0, h0, k1, h1 in ((1.08, alto, 0.5, alto + r * pico * 0.42), (0.5, alto + r * pico * 0.42, 0.03, alto + r * pico)):
            M.pon([P(a, k0, h0), P(b, k0, h0), P(b, k1, h1), P(a, k1, h1)], [(0, 1, 2), (0, 2, 3)], c, 0.4)
        M.pon([P(a, 1.08, alto), P(b, 1.08, alto), P((a + b) / 2, 1.1, alto - r * 0.24)], [(0, 1, 2), (0, 2, 1)], c, 0.4)
    M.torno(x, z, [(r * 1.07, y + alto - 0.1, ORO2), (r * 1.12, y + alto + 0.3, ORO), (r * 1.05, y + alto + 0.5, ORO2)], ORO, n, 0.4)
    M.bola((x, y + alto + r * pico, z), max(0.6, r * 0.08), ORO2, 0xFFF4C0, 6, 4, 0.1)


def residencias():
    """Residencias-Nubes: three towers of terraces about the square: the crescent, the high one with its crystal, the one of petals; the fair
    with its carousel, the pool, the park and the pond. The plate's island is deeper than it is wide."""
    M = Nubes(117)
    M.isla((45, 30, 25, 27), 52, rx=80, rz=74, hondo=22, arboles=[(-71, -2, 20, 12, VIOLETA), (-66, 16, 15, 9, VIOLETA), (-26, 10, 12, 7), (-20, 31, 11, 6.5), (33, -4, 14, 8, VIOLETA), (-25, -12, 14, 7, VIOLETA), (14, 50, 11, 6), (-32, -62, 24, 13), (30, -64, 24, 13), (-60, -50, 22, 12), (60, -50, 22, 12), (71, -12, 18, 10), (-62, 38, 13, 7, VIOLETA), (20, 62, 9, 5, VIOLETA), (-17, 60, 9, 5), (-74, -22, 20, 11), (76, -28, 20, 11), (-18, -60, 30, 13), (19, -61, 30, 13), (70, 2, 15, 9, VIOLETA), (-72, 30, 12, 7), (30, 60, 10, 6), (-34, 54, 10, 6, VIOLETA), (-22, -28, 15, 7), (24, -27, 15, 7, ROSA), (18, 32, 9, 5, VIOLETA)], senda=[(6, 70), (9, 56), (5, 42), (6, 30), (0, 18)], claro=[(0, 0, 31), (-44, -28, 27), (46, -28, 30), (0, -44, 22), (-42, 36, 25), (-4, 52, 17), (12, 56, 10)], flores=16)
    # THE SQUARE: pale stone, its flower of lilac and gold
    M.torno(0, 2, [(0.01, 0.5, 0xFBF2F4), (29, 0.5, 0xF2E6E4), (29.6, 0.5, ORO), (30.2, 0.3, MARFIL2), (30.4, -0.3, MARFIL2)], SENDA, 40, 0.7, ovalo=0.9)
    for r in (13, 12, 4):
        M.torno(0, 7, [(r, 0.62, ORO), (r + 0.5, 0.62, ORO2)], ORO, 32, 0.2, ovalo=0.9)
    M.torno(0, 7, [(0.01, 0.58, 0xFFF4FF), (11.8, 0.58, 0xE4D0FA)], LILA, 32, 0.3, ovalo=0.9)
    for L, w, g, c, h in ((11, 2.4, 0, LILA2, 0.64), (9, 2.6, 22.5, 0xFFFFFF, 0.68), (5, 1.5, 0, ORO2, 0.72)):
        for i in range(8):
            d, l = dirs(i * 45 + g)
            M.cara([V(0, h, 7) + q * V(1, 1, 0.9) for q in (d * 0.3, d * L * 0.55 + l * w, d * L, d * L * 0.55 - l * w)], c, 0.2)
    # THE HIGH TOWER: its shaft of crystal and light, balconies on both sides of it, its crown
    x, z = 0, -44
    M.sala(x, 0, z, 15, 12, 12, "luz")
    M.arcos([(x + math.sin(rad(a)) * 17, 0, z + math.cos(rad(a)) * 14) for a in range(-100, 101, 25)], 12, 3)
    M.piso_(x, 13.5, z, 19, 15.5, verde=8, grueso=2)
    M.sala(x, 13.8, z, 9.5, 8.5, 72, "agua", abre=0.94)
    for i, y in enumerate((23, 32, 41, 50, 59, 68, 77)):
        for s in (-1, 1):
            k = 1 - 0.035 * i
            cx = x + s * 9.5
            M.piso_(cx, y, z + 1, 7.6 * k, 8.6 * k, verde=3 if (i + (s > 0)) % 2 else 1, grueso=1.3, n=fin(14, 26))
            M.sala(cx, y - 8.6, z + 1, 5.4 * k, 6.2 * k, 7.3, "luz", n=fin(9, 16))
    for s in (-1, 1):
        M.pala([(x + s * 8, 0, z + 14), (x + s * 7.5, 12, z + 13), (x + s * 5.4, 45, z + 10), (x + s * 6, 74, z + 10), (x + s * 11, 86, z + 10)], [3.4, 2.4, 1.8, 2.2, 5], 1.2)
        M.pala([(x + s * 18, 14, z + 6), (x + s * 19, 40, z + 4), (x + s * 15, 70, z + 4), (x + s * 17, 85, z + 2)], [3, 2, 2.2, 4.5], 1.2, V(s, 0, 0.5))
    for y in (20, 47, 70):  # lilies of light up the shaft
        for a, L in ((0, 17), (-0.42, 13), (0.42, 13), (-0.85, 9), (0.85, 9)):
            M.cara([V(x, y, z + 9.9), V(x + math.sin(a) * L * 0.5 - math.cos(a) * 1.6, y + math.cos(a) * L * 0.5, z + 10), V(x + math.sin(a) * L, y + math.cos(a) * L, z + 9.7), V(x + math.sin(a) * L * 0.5 + math.cos(a) * 1.6, y + math.cos(a) * L * 0.5, z + 10)], 0xE8FCFF if a else 0xFFFFFF, 0.0)
    M.piso_(x, 86, z, 18, 14.5, verde=14, grueso=2.6, canto=LILA3)
    M.sala(x, 86.3, z, 9, 7.5, 6, "luz")
    M.piso_(x, 93.5, z, 11.5, 9.5, verde=6, grueso=1.4, baranda=False)
    for dx, dz, h, r in ((0, 0, 29, 2.8), (-4, 1, 18, 2), (4, 1, 20, 2), (1.5, 4, 13, 1.6)):
        M.torno(x + dx, z + dz, [(r * 0.8, 94, 0x58C0F0), (r, 94 + h * 0.55, 0xB8F0FF), (0.05, 94 + h, 0xFFFFFF)], 0x9CE6FF, 6, 0.0)
    for s, px_, py in ((-1, -23, 109), (1, 25, 108), (1, 13, 116)):
        M.vela((x + s * 5, 93, z + 3), (px_, py, z + 2), 12, "solar", "hoja", 0.14, mira=V(-s * 0.35, 0.35, 0.85))
    for g, rr in ((0.1, 30), (-0.1, 26)):
        P = [V(x + math.cos(a) * rr, 97 + math.cos(a) * rr * g, z + math.sin(a) * rr * 0.6) for a in np.linspace(0, TAU, 33)]
        M.tubo(P, 0.55, ORO2, 5, 48, 0.1)
        for i in (1, 12, 22):
            M.bola(P[i], 1.3, 0xF8E8B0, 0xFFFFFF, 7, 4, 0.0)
    # THE CRESCENT, on the left: its floors, embraced by a wave of lilac that rises from the square and curls over them
    x, z = -45, -28
    for i, (y, r) in enumerate(((0, 25), (10, 24.5), (19, 23), (28, 20.5), (37, 17))):
        alto = (9 if i else 10) - 1.8
        M.sala(x - i * 0.6, y + 0.2, z - i * 1.2, r * 0.86, r * 0.72, alto, "luz")
        M.piso_(x - i * 0.6, y + alto + 1.8, z - i * 1.2, r, r * 0.84, LILA3, verde=5 + i, grueso=1.9, canto=MARFIL if i % 2 else LILA3)
        if i < 4:
            M.grupo([(x - 2 + 6 * (i % 2), z + r * 0.74)], y + alto + 1.8)
    M.arcos([(x + math.sin(rad(a)) * 26, 0, z + math.cos(rad(a)) * 22) for a in range(-70, 101, 24)], 9.6, 3)
    onda = [(-22, 0, 2), (-33, 5, 2), (-51, 12, -1), (-66, 23, -9), (-69, 36, -19), (-60, 47, -23), (-45, 53, -23), (-29, 54, -24), (-20, 49, -26)]
    M.pala(onda, [3, 8, 12, 13, 13, 13, 11, 7, 1.5], 1.8, V(0.1, 0.5, 0.85), LILA, ORO2, c2=LILA3)
    M.pala([(a * 0.97, b + 0.2, c + 1.9) for a, b, c in onda[1:-1]], 1.3, 0.5, V(0.1, 0.5, 0.85), 0xFFFFFF)
    M.pala([(-70, 0, -14), (-73, 12, -20), (-69, 26, -28), (-58, 36, -32)], [4, 6, 6, 2], 1.3, V(-0.7, 0.3, 0.6), MARFIL)
    for p, q, w in (((-44, 54, -26), (-76, 62, -20), 14), ((-36, 55, -28), (-58, 76, -27), 13)):
        M.vela(p, q, w, "solar", "hoja", 0.2, mira=V(0.2, 0.65, 0.7))
    for dx, dz in ((-9, -2), (6, -7), (-2, 2)):
        M.arbol((x + dx, 48, z + dz), 9, 5.5, OSCUROS)
    # THE ONE OF PETALS, on the right: long terraces, each one ends in a wave
    x, z = 46, -28
    for i, (y, r, dx) in enumerate(((0, 27, 3), (10, 27, 2), (19, 24, -1), (28, 21, 0), (37, 17, -4), (46, 13, -5))):
        alto = (9 if i else 10) - 1.8
        M.sala(x + dx, y + 0.2, z - i, r * 0.84, r * 0.66, alto, "luz")
        M.piso_(x + dx, y + alto + 1.8, z - i, r, r * 0.8, LILA3, verde=6 + i, grueso=1.9, canto=LILA3 if i % 2 else MARFIL)
        if i < 5:
            s = 1 if i % 2 else -1
            Y = y + alto + 1.6
            M.pala([V(x + dx, Y, z - i) + q for q in (V(-s * r * 0.5, 2.2, r * 0.74), V(s * r * 0.2, 1.4, r * 0.85), V(s * r * 0.75, 0.6, r * 0.62), V(s * r * 1.06, -2, r * 0.15), V(s * r * 1.1, -8.5, r * 0.1))], [1.5, 5.5, 7.5, 6, 2], 1.3, V(0, 0.45, 0.9), LILA, ORO2)
            M.grupo([(x + dx - s * 6, z - i + r * 0.7)], y + alto + 1.8)
    M.arcos([(x + 3 + math.sin(rad(a)) * 28, 0, z + math.cos(rad(a)) * 22) for a in range(-100, 71, 24)], 9.6, 3)
    for p, q, w in (((39, 56, -31), (24, 73, -30), 12), ((45, 56, -32), (56, 78, -33), 12), ((58, 38, -24), (80, 55, -24), 13)):
        M.vela(p, q, w, "solar", "hoja", 0.16, mira=V(-0.25, 0.5, 0.8))
    for dx, y, dz in ((-6, 55, -6), (3, 55, -6), (16, 29, 2), (-17, 29, 0)):
        M.arbol((x + dx, y, z + dz), 9, 5.5, OSCUROS)
    # the walks between them, on arches
    for s in (-1, 1):
        for y, z0 in ((20, -30), (37.5, -37)):
            M.camino([(s * 8, y, z0 - 2), (s * 18, y + 1.2, z0 + 2), (s * 31, y, z0 + 1)], 6, c=LILA3, n=fin(6, 12))
            M.tubo([(s * (8 + 22 * t), y - 1.5 - 11 * (2 * t - 1) ** 4, z0 + 3) for t in np.linspace(0, 1, 9)], 1.0, MARFIL, 5, 12, 0.6)
        M.grupo([(s * 17, -28)], 21.2)
        M.estandarte((s * 22, 19, -24.5), 0, 5, 11, s_loto)
    # THE FAIR: the carousel, its stalls, the rings of play
    x, z = 20, -6
    M.torno(x, z, [(0.01, 2, 0xF2E0C8), (9.6, 2, SENDA), (10, 1.8, ORO2), (10.2, 0.5, LILA)], SENDA, 24, 0.5)
    M.torno(x, z, [(2.6, 2, 0xF0B450), (2.6, 9.5, 0xFFF0C0)], LUZ, 10, 0.0)
    carpa(M, x, 2, z, 9.6, 8, 16, 8, 0.72)
    for i in range(8):  # its horses, each on its golden pole
        d, l = dirs(i * 45 + 10)
        p = V(x, 4.6 + 0.8 * (i % 2), z) + d * 7
        M.tubo([p - UP * 2.4, p + UP * 4.6], 0.2, ORO2, 4, 1, 0.1)
        c = 0xFFFFFF if i % 2 else 0xD8C0FA
        M.tubo([p - l * 1.5, p + l * 1.2, p + l * 1.9 + UP * 1.5, p + l * 2.8 + UP * 1.3], [0.7, 0.75, 0.5, 0.3], c, 5, 6, 0.2)
        for e in (-1.1, 1):
            M.tubo([p + l * e, p + l * (e + 0.5) - UP * 1.7], [0.3, 0.16], c, 3, 1, 0.3)
    for px_, pz, r in ((-20, -4, 6.2), (-13, -15, 4.8), (-26, 8, 4.6), (12, -19, 4.4)):
        carpa(M, px_, 0.5, pz, r, 5.4)
        M.caja((px_, 0.5, pz + r * 0.35), (r * 1.1, 2.2, 1.4), 0xC89858)
        for k in range(4):
            M.bola((px_ + (k - 1.5) * r * 0.26, 3.1, pz + r * 0.35), 0.6, (0xE86A8C, 0xF0C040, 0x8CD45A, 0x8C6AE8)[k], None, 5, 3, 0.2)
        M.bola((px_, 5, pz), 1.1, 0xFFC860, 0xFFF4C8, 6, 4, 0.0)
    for i, r in enumerate((3.2, 2.5, 1.9)):
        M.tubo([(23 + i * 2.2 + math.sin(a) * r, 0.6 + r + math.cos(a) * r, 12 - i * 2) for a in np.linspace(0, TAU, 17)], 0.4, ORO2, 5, 18, 0.3)
    # THE POOL, at the left in front: its water, its edge, its arbour and its loungers
    x, z = -43, 36
    R = lambda a, k=1.0: (1 + 0.13 * math.sin(2 * a + 0.6) + 0.06 * math.sin(3 * a)) * k
    O = lambda a, k, y: V(x + math.sin(a) * 19 * R(a, k), y, z + math.cos(a) * 11.5 * R(a, k))
    A = np.linspace(0, TAU, fin(30, 54), endpoint=False)
    M.malla([[O(a, k, y) for a in A] for k, y in ((0.0, 0.9), (0.55, 0.9), (0.98, 0.9), (1.0, 1.5), (1.06, 1.5), (1.24, 0.8), (1.3, 0.0))], np.array([lin(t) for t in (0x8CF2FA, 0x44D0EC, 0x22B4DC, 0xFFFFFF, ORO2, 0xFBF0EA, 0xE8DCD8)]), 0.35)
    for k in (0.3, 0.55, 0.78):
        M.malla([[O(a, k + e, 1.0) for a in A] for e in (0, 0.03)], 0xE0FCFF, 0.0)
    for a, k in ((0.5, 0.5), (1.7, 0.6), (2.8, 0.35), (4.2, 0.6), (5.3, 0.45)):
        M.bola(O(a, k, 1.5), fin(0.9, 0.3), 0xE2B48C, 0x2A1C16, 6, 4, 0.1)
        M.torno(*O(a, k, 0)[[0, 2]], [(fin(1.6, 0.7), 1.05, 0xFFFFFF), (fin(2.0, 0.9), 1.05, 0xFFFFFF)], 0xFFFFFF, 10, 0.0)
    for i in range(6):  # the arbour: arches with its cloth
        q = -60 + i * 6.4
        M.tubo([(q, 0, 23 - 3 * math.sin(i / 5 * 3.14)), (q, 7, 21), (q, 10.5, 16.5), (q, 7, 12.5), (q, 0, 11.5)], [0.8, 0.7, 0.6, 0.7, 0.8], MARFIL, 5, 12, 0.5, ORO2)
    M.malla([[(-60.5 + 33 * u, 7.4 + 3.6 * math.sin(v * math.pi), 21.5 - 9.5 * v) for v in np.linspace(0, 1, 6)] for u in np.linspace(0, 1, 7)], np.array([lin(0xFFFFFF if i % 2 else LILA3) for i in range(7)]), 0.4, False)
    for i in range(6):
        p = V(-61 + i * 6, 0.9, 26 - 1.4 * (i % 2))
        M.caja(p, (1.8, 0.8, 4.2), 0xFFFFFF)
        M.caja(p + V(0, 0.8, -1.4), (1.8, 1.3, 1.0), LILA)
    for px_, pz in ((-66, 32), (-20, 42)):  # parasols
        M.tubo([(px_, 0, pz), (px_, 6, pz)], 0.3, ORO2, 4, 1, 0.4)
        M.torno(px_, pz, [(4.2, 5.4, LILA2), (2.2, 6.6, 0xFFFFFF), (0.05, 7.6, ORO2)], LILA, 10, 0.4)
    # THE PARK: its lawn, the slide, arches of wicker to sit under, a picnic
    M.torno(-4, 53, [(0.01, 0.25, 0xA8D850), (15, 0.25, 0x8CC83C), (15.6, 0.1, 0xF2E6D8)], PRADO, 26, 0.5, ovalo=0.7)
    for dz in (0, 2.6):
        M.tubo([(-13, 0.2, 50 + dz), (-12, 5, 50 + dz), (-9, 7.5, 50 + dz), (-6, 5, 50 + dz), (-5, 0.2, 50 + dz)], 0.45, 0xE0B060, 5, 14, 0.4)
    for i in range(5):
        M.tubo([(-12.6 + i * 0.45, 1 + i * 1.3, 50), (-12.6 + i * 0.45, 1 + i * 1.3, 52.6)], 0.25, 0xE0B060, 4, 1, 0.4)
    M.pala([(-8.5, 7, 51.3), (-5, 4.6, 52.4), (-2.4, 2, 54), (1, 0.9, 56)], 2.6, 0.5, UP, LILA2, 0xFFFFFF)
    for cx, cz in ((5, 47), (-15, 58)):
        for i in range(4):
            M.tubo([(cx - 3.5, 0.2, cz - 2 + i * 1.3), (cx - 2.6, 4, cz - 2 + i * 1.3), (cx, 5.6, cz - 2 + i * 1.3), (cx + 2.6, 4, cz - 2 + i * 1.3), (cx + 3.5, 0.2, cz - 2 + i * 1.3)], 0.35, 0xE0B060, 4, 10, 0.4)
        M.bola((cx, 0.8, cz), (2.6, 0.8, 1.6), LILA2, LILA3, 8, 4, 0.4)
    M.cara([V(-6, 0.45, 60), V(-1, 0.45, 61), V(0, 0.45, 57.6), V(-5, 0.45, 56.8)], 0xD8B8F4, 0.3)
    M.grupo([(-5, 58.6), (-2, 59.4), (4, 50), (-16, 55), (-1, 49), (-12, 54), (8, 62), (6, 50), (8, 38), (-24, 47), (-63, 30), (-58, 25)], 0.2)
    M.grupo([(-7, 20), (-12, 12), (-3, 24), (3, 20), (12, 16), (15, 9), (9, 2), (-4, -4), (-9, -3), (4, -12), (-3, -17), (-16, 4), (-20, 14), (17, 20), (1, 7), (-26, 0), (5, 13)], 0.5)
    for px_, pz in ((-14, 27), (16, 27), (-30, 20), (14, 40), (-22, 58), (26, -14)):  # lanterns
        M.tubo([(px_, 0, pz), (px_, 5, pz)], 0.28, ORO, 4, 1, 0.4)
        M.bola((px_, 5.6, pz), (0.9, 1.2, 0.9), 0xFFC860, 0xFFF8DC, 6, 4, 0.0)
    # the rim in flower, above all in front
    M.verde(lambda a: M.borde(a, 0.955), fin(44, 80), 5.2, 0.55, 0.7, rad(-100), rad(136))
    M.verde(lambda a: M.borde(a, 0.955), fin(12, 24), 5.2, 0.55, 0.7, rad(62), rad(48))
    for cx, cy, cz, rx, rz in ((-45, 0, -28, 29, 25), (46, 0, -28, 31, 25), (0, 0, 2, 31.5, 28.5)):
        M.verde(lambda a: V(cx + math.sin(a) * rx, cy, cz + math.cos(a) * rz), fin(12, 22), 4, 0.6, 0.0, rad(-75), rad(150))
    for cx, cy, cz, rx, rz in ((-46, 29, -30, 22, 18), (-47, 46, -33, 16, 13), (48, 29, -30, 26, 20), (46, 46, -32, 19, 15), (0, 13.5, -44, 18, 15), (0, 86, -44, 17, 14)):
        M.verde(lambda a: V(cx + math.sin(a) * rx, cy, cz + math.cos(a) * rz), fin(7, 14), 3.6, 0.35, 0.9, rad(-100), rad(200))
    ave(M, 45, 30)
    return agranda(M, 0.82)


VELO = [0xFFFFFF, 0xE6D8FF, 0xFBE0F0, 0xD0C4F8]


def burbuja(M, p, r, mira=V(0.1, 0.25, 1), alto=1.0, n=None, venas=7):
    """A bubble of gas: a skin of lilac pearl, the light within it seen through the side it turns to `mira`, and its net of veins."""
    p, mira = V(*p), uni(V(*mira))
    n = n or fin(14, 26)
    m = n // 2 + 1
    E = lambda i, j, k=1.0: V(math.sin(i / m * math.pi) * math.sin(j / n * TAU), -math.cos(i / m * math.pi) * alto, math.sin(i / m * math.pi) * math.cos(j / n * TAU)) * r * k
    def tono(q):
        d = uni(q)
        c = mezcla(mezcla(GAS2, GAS, 0.5 + 0.5 * d[1]), 0xC8ECFF if d[0] > 0 else 0xFFD0F0, 0.5 * abs(d[0]))
        k = max(0.0, d @ mira)
        c = c + (lin(0xFFC4E4) - c) * min(1.0, max(0.0, k - 0.4) * 1.5)  # (by rose, not to dirty the lilac with gold)
        return c + (lin(LUMBRE) - c) * min(1.0, max(0.0, k - 0.74) * 3.4)
    Q = [[E(i, j) for j in range(n)] for i in range(m + 1)]
    M.malla([[p + q for q in f] for f in Q], np.array([[tono(q + UP * 1e-6) for q in f] for f in Q]), 0.0)
    for i in range(venas):
        a = i * 2.39996
        e = uni(V(math.sin(a), math.cos(a * 1.7) * 0.8, math.cos(a)))
        u = uni(np.cross(e, V(0.3, 1, 0.2)))
        w = np.cross(e, u)
        o = 0.25 * math.sin(a * 3)
        M.tubo([p + (e * o + (u * math.cos(t) + w * math.sin(t)) * math.sqrt(1 - o * o)) * V(1, alto, 1) * r * 1.01 for t in np.linspace(0, TAU * 0.8, 10)], [r * 0.02, r * 0.055, r * 0.02], VELO[i % 3], 3, fin(12, 24), 0.0)


def velo(M, ps, ancho, lado, c=GAS3, c2=GAS, n=None, alza=0.25):
    """A veil along a curve, ruffled across: wide where `ancho` says, with a lighter cord on each side."""
    P = curva(ps, n or (len(ps) - 1) * fin(4, 8))
    T = np.gradient(P, axis=0)
    W = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(ancho))), np.atleast_1d(ancho))
    F, C = [], []
    for i, p in enumerate(P):
        l = uni(np.cross(T[i], V(*lado)))
        e = uni(np.cross(l, T[i]))
        t = i / (len(P) - 1)
        F.append([p + l * W[i] * s + e * W[i] * alza * math.sin(s * 7 + t * 5) for s in (-0.5, -0.25, 0, 0.25, 0.5)])
        C.append([mezcla(mezcla(c, c2, t), 0xFFFFFF if k % 2 else 0xCDB8F8, 0.4) for k in range(5)])
    M.malla(F, np.array(C), 0.0, False)
    for k in (0, 4):
        M.tubo([f[k] for f in F[::2]] + [F[-1][k]], [0.6, 0.5, 0.1], 0xFFFFFF, 3, len(F), 0.0)


def burbujas(M, e=1.0, y=0.0):
    """The small Commander of the gas that holds an island (80 × 62 m): bubbles under its rock, bound by veils that gather below it."""
    B = [(-48, -32, 22, 18), (-16, -37, 38, 17), (20, -36, 37, 18), (51, -31, 20, 16), (-34, -33, -26, 18), (30, -33, -27, 18), (0, -44, 4, 20), (0, -32, -42, 14)]
    for x, h, z, r in B:
        burbuja(M, V(x, h * 0.9, z) * e + UP * y, r * e, V(x * 0.01, 0.35, 1), 0.95, fin(12, 22), fin(5, 8))
    k = V(e, e * 0.84, e)  # (shallow: below its island it takes height from the building)
    n = fin(34, 60)
    for i in range(n):  # veils: from under the rim, round the bubbles, to the knot below
        a = i / n * TAU + 0.1 * math.sin(i * 5)
        s, c = math.sin(a), math.cos(a)
        g = 0.35 * (1 if i % 2 else -1)
        P = [V(74 * s, -12, 57 * c), V(71 * math.sin(a + g), -30 - 5 * (i % 3), 56 * math.cos(a + g)), V(50 * math.sin(a + g * 2.2), -50 - 4 * (i % 2), 42 * math.cos(a + g * 2.2)), V(13 * math.sin(a + g * 3), -63, 11 * math.cos(a + g * 3)), V(9 * math.sin(a + g * 5), -74 - 4 * (i % 3), 8 * math.cos(a + g * 5))]
        M.tubo([p * k + UP * y for p in P], np.array([0.5, 1.1, 1.0, 1.2, 0.2]) * e, VELO[i % 4], 4, fin(12, 22), 0.0, VELO[(i + 1) % 4])
    for s in (-1, 1):
        for a in (35, 70):
            d, _ = dirs(s * a)
            velo(M, [V(*p) * k + UP * y for p in ((d[0] * 68, -18, d[2] * 52), (d[0] * 64, -40, d[2] * 50), (d[0] * 34, -56, d[2] * 30), (d[0] * 8, -66, d[2] * 8))], [3 * e, 10 * e, 9 * e, 1], d)


def dragon(M, o=(0, 0, 0)):
    """The colossal one: a dragon of translucent gas, its body of bubbles alight, wrapped in long filaments that stream back from its head."""
    o = V(*o)
    at = lambda p: o + V(*p)
    # the spine, from the tail (left, behind) to the nape, and how thick its body is there
    eje = [V(-128, 20, -36), V(-104, 6, -6), V(-78, 2, 14), V(-46, 14, 10), V(-14, 26, 0), V(20, 30, 0), V(48, 26, 10), V(68, 22, 20)]
    gordo = [2, 12, 30, 34, 27, 19, 12, 9]
    N = fin(40, 80)
    E = curva(eje, N)
    R = np.interp(np.linspace(0, 1, N + 1), np.linspace(0, 1, len(gordo)), gordo)
    T = np.gradient(E, axis=0)
    # the bubbles in it
    for p, r in (((-88, 8, 8), 29), ((-46, 17, 8), 33), ((-10, 28, 5), 23), ((-26, -12, 16), 16), ((18, 22, 9), 17), ((4, 2, 14), 12), ((-112, -12, 4), 13), ((-64, -18, 16), 15)):
        burbuja(M, at(p), r, V(0.15, 0.4, 1), 0.94, fin(18, 34), 9)
    def junto(i, a, k=1.0):
        t = uni(T[i])
        l = uni(np.cross(t, UP))
        u = np.cross(l, t)
        return E[i] + (l * math.sin(a) + u * math.cos(a)) * R[i] * k
    # its skin of filaments: they leave the nape and wind about it, and come loose at the tail
    F = fin(44, 84)
    for j in range(F):
        a0, g = j / F * TAU, 1.5 * math.sin(j * 2.1)
        i0 = (j * 7) % (N // 3)
        idx = np.linspace(N, i0, 11).astype(int)
        P = [at(junto(i, a0 + g * (1 - i / N), 1.1 + 0.12 * math.sin(i * 0.5 + j))) for i in idx]
        q = P[-1] + (P[-1] - P[-2]) * 0.9 + UP * 9 * math.sin(j * 1.7)
        M.tubo([*P, q], [1.5, 2.1, 1.6, 1.3, 0.15], VELO[j % 4], 4, fin(24, 46), 0.0, VELO[(j + 1) % 3])
    # a back of gauze over the spine, that the light goes through
    V_ = M.vidrio
    V_.malla([[at(junto(i, a, 1.12)) for a in np.linspace(0, TAU, 15)[:-1]] for i in range(0, N + 1, 2)], 0xE8DCFF, 0.0)
    # its neck and its head: sections (along, height, half width, up, down), looking to +x and a little to the camera
    hx = uni(V(1, 0.0, 0.42))
    hz = uni(np.cross(hx, UP))
    hy = np.cross(hz, hx)
    c = E[-1]
    H = lambda a, b, s=0.0: at(c + hx * a + hy * b + hz * s)
    cab = [(-8, 0, 10, 10, 10), (2, 2, 11.5, 11, 10), (12, 4, 11.5, 11, 8), (20, 4.5, 10, 9, 7.5), (30, 3, 8.4, 7.4, 6.5), (40, 1.8, 7.4, 6.8, 6), (47, 1, 6.2, 6, 5.4), (51.5, 0.2, 4.2, 4.2, 4), (53.5, -0.4, 1.6, 1.8, 2)]  # (a straight snout, deep and blunt)
    k = 14
    filas, col = [], []
    for i, (a, b, w, su, ba) in enumerate(cab):
        fila, fc = [], []
        for j in range(k):
            q = j / k * TAU
            s, h = math.sin(q), math.cos(q)
            fila.append(H(a, b + h * (su if h > 0 else ba), math.copysign(abs(s) ** 0.85, s) * w))
            fc.append(mezcla(mezcla(0xD4C2F8, 0xFFFFFF, 0.5 + 0.5 * h), 0xFFE8C8, 0.25 * (i < 3)))
        filas.append(fila)
        col.append(fc)
    M.malla(filas, np.array(col), 0.15)
    # the lower jaw
    M.malla([[H(a, b + h, s * w) for s, h in ((-1, 0), (-0.6, -2.4), (0, -3.2), (0.6, -2.4), (1, 0))] for a, b, w in ((8, -6, 9), (20, -5.4, 8.6), (30, -5, 7.4), (40, -4.8, 6.2), (47, -4.6, 4.8), (51, -4, 1.5))], np.array([lin(0xCDB8F4), lin(0xE4D6FF), lin(0xE8DCFF), lin(0xF0E6FF), lin(0xF4ECFF), lin(0xFFFFFF)]), 0.15, False)
    for s in (-1, 1):
        # eye, brow, the long line of its mouth
        M.pon([H(18, 8.2, s * 9.2), H(24, 8.4, s * 8.8), H(28.5, 5.4, s * 7.4), H(22, 5.2, s * 9.7)], [(0, 1, 2), (0, 2, 3)], 0x4A2C7A, 0.0)
        M.pon([H(20.5, 7.6, s * 9.9), H(24, 7.5, s * 9.3), H(25.5, 6.0, s * 8.7), H(22, 5.9, s * 9.9)], [(0, 1, 2), (0, 2, 3)], 0xFFD884, 0.0)
        M.tubo([H(6, 10, s * 9.5), H(17, 10.6, s * 10.2), H(29, 7.4, s * 7.4), H(40, 7.6, s * 4.4), H(49, 5.6, s * 2.6)], [2.2, 1.8, 1.1, 0.4], 0xFFFFFF, 5, 12, 0.1, 0xE8DCFF)
        M.tubo([H(4, -6, s * 10), H(18, -1.6, s * 9.9), H(32, -2.0, s * 8.3), H(42, -2.6, s * 6.9), H(49, -2.8, s * 5.0), H(53, -2.6, s * 1.4)], [1.4, 1.1, 0.9, 0.7, 0.3], 0xA890DC, 5, 14, 0.1)
        M.bola(H(50, 2.2, s * 4.3), 0.9, 0x7A5AB0, None, 5, 3, 0.0)  # nostril
        # its mane: what streams back from brow and cheek
        for j in range(fin(13, 24)):
            u = j / fin(12, 23)
            p = [H(20 - 16 * u, 11 - 17 * u, s * (7 + 4 * math.sin(u * 3))), H(2 - 10 * u, 17 - 22 * u, s * (14 + 3 * u)), H(-22, 20 - 30 * u, s * (17 + 5 * u)), H(-50 - 9 * (j % 4), 24 - 40 * u + 5 * math.sin(j * 2), s * (15 + 9 * u))]
            M.tubo(p, [1.5, 1.6, 1.0, 0.12], VELO[j % 4], 4, fin(12, 22), 0.0, VELO[(j + 2) % 4])
        for a, b, L in ((30, 1, 26), (22, 4, 34), (12, 6, 30), (36, -1, 18)):  # barbels under its jaw
            M.tubo([H(a, -7 - b * 0.4, s * b), H(a - 3, -16, s * (b + 2)), H(a - 10, -10 - L * 0.7, s * (b + 3)), H(a - 6, -10 - L, s * (b + 2))], [1.1, 0.8, 0.5, 0.08], VELO[j % 2], 4, 10, 0.0)
        # horns
        M.tubo([H(8, 11, s * 6), H(-6, 20, s * 11), H(-24, 26, s * 15), H(-38, 24, s * 17)], [2.6, 1.9, 1.1, 0.1], 0xFFFFFF, 6, 14, 0.1, GAS)
    # the veils that trail from its neck, its back and its belly: long, narrow, curling
    for ps, w in (
        (((44, 18, 18), (34, -6, 28), (8, -28, 36), (-26, -40, 34), (-58, -56, 40)), (3, 8, 7, 4, 0.5)),
        (((30, 12, -10), (10, -12, -26), (-24, -30, -38), (-64, -34, -40), (-104, -50, -34)), (3, 9, 8, 4, 0.5)),
        (((-10, 50, -4), (-44, 60, -14), (-84, 54, -24), (-120, 66, -30), (-152, 60, -24)), (3, 10, 9, 5, 0.5)),
        (((-50, 46, 4), (-84, 44, 2), (-116, 30, 8), (-142, 38, 16), (-164, 30, 14)), (3, 9, 8, 4, 0.5)),
        (((-92, -14, 22), (-112, -24, 26), (-130, -18, 20), (-148, -32, 14), (-166, -30, 16)), (3, 8, 6, 3, 0.5)),
        (((18, 42, -4), (-10, 58, -12), (-44, 72, -20), (-78, 70, -28), (-110, 82, -30)), (2, 8, 7, 4, 0.5)),
        (((56, 12, 22), (54, -8, 30), (64, -24, 36), (84, -28, 38), (100, -20, 36)), (2, 6, 5, 3, 0.5)),
        (((36, 12, 24), (20, -14, 38), (26, -34, 42), (6, -50, 40)), (2, 6, 4, 0.5)),
    ):
        velo(M, [at(p) for p in ps], w, V(0.1, 0.5, 1), alza=0.5)
        for e in (-5, 4):  # and a loose thread at each side
            M.tubo([at(V(*p) + V(e, e * 1.2 * math.sin(i * 1.9 + e), e * 0.8)) for i, p in enumerate(ps)], [0.9, 1.2, 0.8, 0.1], VELO[e % 4], 4, fin(12, 26), 0.0)


def comandante_dragon():
    """On a battlefield: the dragon over the lake that the damp it gathers fills."""
    M = Nubes(115)
    n = 44
    R = [60 + 3 * math.sin(3 * k / n * TAU) + 2 * math.sin(7 * k / n * TAU + 1) for k in range(n)]
    M.malla([[(math.sin(k / n * TAU) * R[k] * 1.25 * q, 0.6, math.cos(k / n * TAU) * R[k] * q) for k in range(n)] for q in (0.0, 0.5, 0.86, 1.0)], np.array([lin(0x9CF0FA), lin(0x28B4DA), lin(0x0E7CAC), lin(0x62D0DC)]), 0.1)
    for r in (16, 30, 44):
        M.torno(0, 0, [(r * 1.25, 0.9, BRILLO), (r * 1.25 + 1, 0.9, BRILLO)], BRILLO, 36, 0.0, ovalo=0.8)
    for i in range(34):
        a = i / 34 * TAU
        r = R[i * n // 34] * 1.03
        q = V(math.sin(a) * r * 1.25, 0, math.cos(a) * r)
        (M.bola(q, (4, 3, 3.4), 0x7E7A80, 0xC8C2C0, 6, 3) if i % 3 == 0 else M.mata(q, 5, VERDES, 4) if i % 3 == 1 else M.flores(q, 4, VIOLETA))
    for i in range(16):
        a = i * 2.39996
        r = M.az.uniform(20, 56)
        M.bola((math.sin(a) * r * 1.2, 4, math.cos(a) * r * 0.85), (M.az.uniform(8, 14), M.az.uniform(2.4, 4), M.az.uniform(6, 10)), 0xCFE4F4, 0xFFFFFF, 11, 5, 0.1)
    dragon(M, (26, 105, 0))  # high enough over its lake to be as tall as the other colossals
    for x, z, y in ((-50, 18, 95), (-36, 12, 93), (-22, 22, 89), (4, 16, 93), (28, 16, 99), (44, 14, 105)):
        for q in (V(0, 0, 1), V(1, 0, 0)):
            M.cinta([(x, y, z), (x, 2, z)], 1.5, 0xC4F4FF, q, 2, 0.0)
    return M


def sola(ancho, y, gas=False):
    """The manta by itself (the open world's): its back at `y`."""
    M = Nubes(111)
    manta(M, y, ancho, gas=gas)
    return M


ISLAS = {"maestro": maestro, "residencias": residencias, "alimentacion": alimentacion, "huerto": huerto, "taller": taller, "hidrica": hidrica, "entrenamiento": entrenamiento, "ciencias": ciencias, "convivencia": convivencia, "hospital": hospital}
ISLAS = {k: (lambda f=f: agranda(f())) for k, f in ISLAS.items()}


def en_guerra(f):
    """A building of the war: its island on its small Commander of the gas, all standing on y = 0."""
    def g():
        M = f()
        GAS_DE_GUERRA(M)
        base = -min(float(v[:, 1].min()) for v in M.v)
        for m in (M, M.tela, M.vidrio, M.mini):
            if m:
                m.v = [v + V(0, base, 0) for v in m.v]
        M.sitios = [(p + V(0, base, 0), h, w) for p, h, w in M.sitios]
        return M
    return g


def manta_de_gas(M):
    """The manta with its bubbles of light within (the plate of the Residencias), under the rock of an island and as far ahead as its rim."""
    manta(M, -24.0 + (33 - M.hondo) * 1.1, 94, z0=(M.talla[1] - 62) * 0.8, gas=True)


#: What goes under the islands of the war: `manta_de_gas`, `burbujas` (the plates of 2027-01-01 17:06) or `lambda M: manta(M, -24, 94)`
#: (Terreno-Nubes_v01); the last two are kept in case Berón prefers them.
GAS_DE_GUERRA = manta_de_gas


EDIFICIOS_NUBES = {**{f"nubes-{k}": en_guerra(f) for k, f in ISLAS.items()}, "nubes-comandante": comandante, "nubes-mini": mini, "nubes-dragon": comandante_dragon, "nubes-mini-gas": lambda: mini(True)}


# ── THE OPEN WORLD'S ──────────────────────────────────────────────────────────────────────────────────────────────
def abierto(ids):
    """Finer, in metres, without their mantas (they go apart, for the open world to beat their wings), and their measures."""
    global FINO
    FINO = True
    raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    fuera = os.path.join(raiz, "public", "modelos", "nubes")
    os.makedirs(fuera, exist_ok=True)
    ruta = os.path.join(raiz, "src", "modules", "nubes-modelos", "data", "medidas.json")
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    med = json.load(open(ruta)) if os.path.exists(ruta) else {"islas": {}, "mantas": {}}
    dos = lambda *a: [round(float(x), 2) for x in a]
    for k in ids:
        if k in ISLAS:
            M = ISLAS[k]()
            lo, hi = (f([f(v[:, 1]) for v in M.v]) for f in (min, max))
            med["islas"][k] = {"radioM": dos(*M.talla), "altoM": dos(hi)[0], "hondoM": dos(-lo)[0], "lago": dos(*M.lago), "mini": dos(*M.sitios[0][0])}
        elif k == "dragon":  # it looks to +x, its middle at the origin
            M = Nubes(116)
            dragon(M)
            v = np.concatenate([*M.v, *(M.vidrio.v if M.vidrio else [])])
            lo, hi = v.min(0), v.max(0)
            med["mantas"][k] = {"largoM": dos(hi[0] - lo[0])[0], "anchoM": dos(hi[2] - lo[2])[0], "bajaM": dos(-lo[1])[0], "subeM": dos(hi[1])[0], "desdeX": dos(lo[0])[0], "hastaX": dos(hi[0])[0]}
        else:
            ancho = {"manta": 92.0, "manta-gas": 92.0, "colosal": 400.0}[k]
            M = sola(ancho, 0.0, k == "manta-gas")
            v = np.concatenate(M.v)
            med["mantas"][k] = {"anchoM": dos(v[:, 0].max() - v[:, 0].min())[0], "bajaM": dos(-v[:, 1].min())[0], "subeM": dos(v[:, 1].max())[0]}
        n, b, t = M.guarda(os.path.join(fuera, f"nubes-{k}.glb.gz"), f"nubes-{k}")
        print(f"nubes-{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.0f} × {t[1]:.0f} × {t[2]:.0f} m", flush=True)
    with open(ruta, "w") as h:
        json.dump(med, h, indent=1, ensure_ascii=False, sort_keys=True)
        h.write("\n")


if __name__ == "__main__":
    import bpy  # noqa: F401  (mathutils comes with it)

    abierto(sys.argv[1:] or [*ISLAS, "manta", "manta-gas", "colosal", "dragon"])
