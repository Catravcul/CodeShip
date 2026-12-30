"""THE WAR'S BUILDINGS OF THE ICE SANCTUARY, by hand from Berón's plates of 2026-12-27 (docs/edificios-arbol/guerra-revision.md «Polo»):
the training, science, growing and living-together centres, floating towers round a column of sea water.

    python3 tools/blender/rts_edificios.py polo-rts-entrenamiento polo-rts-ciencias polo-rts-cultivo polo-rts-convivencia

Everything here is measured in the plate's own pixels (front view, y from the waterline up), and `Polo.acaba` brings it to
metres (`METRO`). Two things go in meshes of their own: the cloth of the banners (`tela`), that in the war takes its side's
colour, as the plates' «Banderas de identidad RTS» ask, and the glass (`vidrio`), that lets what is inside be seen.
"""
import math

import numpy as np

from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni

METRO = 0.2
#: The trunk of the six buildings (Berón 2026-12-30, on earth/ice's common base: a round lumen of 34 m of open water; «agrandar también el
#: exterior»): its outer radius, 18 m, and its wall, 1 m (ours: the sheets leave it open), in the plate's pixels. The plates of v01 draw it
#: thinner: each building says the radius of its water there (`Polo.ensancha`), and all that is round the trunk goes out by what it grows.
TRONCO, MURO = 90, 5
GRIS, CLARO, OSCURO, ORO, LUZ = 0xC6CEDE, 0xEEF2FC, 0x626C7E, 0xD99A22, 0xFFC247
VIDRIO, NOCHE = 0x78B4DC, 0x16406A
AGUA, AGUA2, BRILLO = 0x12ACD8, 0x0C86BE, 0xD4FFFF
HOJA = [0x6FA81E, 0x4E8F1C, 0x8DBE2A]
ROSA, LILA, BLANCA = 0xE070BC, 0x7A42CC, 0xF1ECDD
ARCO = [0xFF5FA8, 0xFF9A3C, 0xFFE24A, 0x59E08A, 0x3FC8F4, 0x8F6BFF]
rad = math.radians


def dirs(a):
    """Out from the middle at `a` (degrees; 0: the front, +z; 90: +x), and sideways."""
    a = rad(a)
    return V(math.sin(a), 0, math.cos(a)), V(math.cos(a), 0, -math.sin(a))


UP = V(0, 1, 0)


class Polo(Malla):
    def __init__(self, semilla):
        super().__init__(semilla)
        self.tela = Malla(semilla)
        self.vidrio = Malla(semilla)

    #: How far out all that is round the trunk goes, from where its plate draws it (pixels). The pieces that are told by how far they are from
    #: the middle (`columna`, `costilla`, `mensula`, `base`, `cupulon`, `emblema`, `terraza`, `corona`…) add it themselves; what a building
    #: places by hand adds it with `G`, or with `lejos`.
    crece = 0

    def ensancha(self, agua):
        """`agua`: the radius of the water where the plate's trunk is thinnest. How far out the rest goes: every piece keeps its size."""
        self.crece = TRONCO - agua
        return self.crece

    def lejos(self, p):
        """The place `p` of the plate, moved out from the axis by what the trunk grows."""
        p = V(*p)
        h = math.hypot(p[0], p[2])
        return p if h < 1e-6 else p + V(p[0], 0, p[2]) / h * self.crece

    def anillo(self, perfil):
        """A turned profile round the axis, moved out the same way (its middle stays)."""
        return [(q[0] + self.crece if q[0] > 1 else q[0], *q[1:]) for q in perfil]

    def mas(self, n, radio):
        """How many of what goes in turns round a ring of `radio`, now that it is longer."""
        return round(n * (1 + self.crece / radio) ** 0.85)

    def cocida(self, rayos=40, lejos=0.3, fuerza=0.4):
        return super().cocida(rayos, lejos, fuerza)

    def acaba(self):
        for m in (self, self.tela, self.vidrio, self.mini):
            if m:
                m.v = [v * METRO for v in m.v]
        self.sitios = [(p * METRO, h * METRO, w * METRO) for p, h, w in self.sitios]
        return self

    def cara(self, ps, c, sombra=1.0):
        """A convex face through its corners."""
        self.pon(ps, [(0, i, i + 1) for i in range(1, len(ps) - 1)], c, sombra)

    # ── Slabs ─────────────────────────────────────────────────────────────────────────────────────────────────────
    def losa(self, borde, y0, y1, arriba=CLARO, canto=CLARO, abajo=GRIS, mete=0.93):
        """A slab over an outline [(x, z)…] seen from its middle: belly, edge and top."""
        P = np.array([(x, 0, z) for x, z in borde])
        c = P.mean(0)
        r = lambda k, y: c + (P - c) * k + UP * y
        n = len(P)
        if self.crece and np.linalg.norm(c) < 1:  # round the trunk: a ring, the water goes on through it
            den = lambda y: [uni(p) * TRONCO + UP * y for p in P]
            self.malla([den(y1), r(1, y1)], arriba)
            self.malla([r(1, y1), r(1, y0 + (y1 - y0) * 0.42)], canto)
            self.malla([r(1, y0 + (y1 - y0) * 0.42), r(mete, y0)], np.array([lin(canto), mezcla(abajo, 0xC4D4FF, 0.5)]))
            self.malla([r(mete, y0), den(y0)], mezcla(abajo, 0xB4C8FF, 0.5))
            return
        self.pon([c + UP * y1, *r(1, y1)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], arriba)
        self.malla([r(1, y1), r(1, y0 + (y1 - y0) * 0.42)], canto)
        self.malla([r(1, y0 + (y1 - y0) * 0.42), r(mete, y0)], np.array([lin(canto), mezcla(abajo, 0xC4D4FF, 0.5)]))
        self.pon([c + UP * y0, *r(mete, y0)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], mezcla(abajo, 0xB4C8FF, 0.5))

    def faja(self, borde, k, y0, y1, tonos, sombra=0.6, postes=None, ancho=0.7, parte=1, abre=None, vidrio=False):
        """An upright band along an outline (`k`: how far in), pane by pane in turns of `tonos` (`vidrio`: of glass), and its posts."""
        P = np.array([(x, 0, z) for x, z in borde])
        c = P.mean(0)
        P = c + (P - c) * k
        n = len(P)
        q = 0
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]
            m = max(1, round(np.linalg.norm(b - a) / parte)) if parte > 1 else 1
            for j in range(m):
                u, w = a + (b - a) * j / m, a + (b - a) * (j + 1) / m
                if abre is not None and abre((u + w) / 2):
                    continue
                t = tonos[q % len(tonos)]
                q += 1
                lo, hi = t if isinstance(t, tuple) else (t, t)
                (self.vidrio if vidrio else self).pon([u + UP * y0, w + UP * y0, w + UP * y1, u + UP * y1], [(0, 1, 2), (0, 2, 3)], np.array([lin(lo), lin(lo), lin(hi), lin(hi)]), sombra)
                if postes is not None:
                    t_ = uni(w - u) * ancho
                    o = uni(np.cross(w - u, UP)) * (0.5 if np.cross(w - u, UP) @ (u - c) > 0 else -0.5)
                    self.pon([u - t_ + o + UP * y0, u + t_ + o + UP * y0, u + t_ + o + UP * y1, u - t_ + o + UP * y1], [(0, 1, 2), (0, 2, 3)], postes, 0.6)

    def barra(self, borde, k, y, alto, c=0x6C737C, abre=None):
        """A railing: its hand rail and its posts."""
        self.faja(borde, k, y + alto * 0.8, y + alto, [c], 0.6, parte=14, abre=abre)
        self.faja(borde, k, y, y + alto * 0.8, [c], 0.6, parte=14, abre=lambda p: True)
        P = np.array([(x, 0, z) for x, z in borde])
        m = P.mean(0)
        P = m + (P - m) * k
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]
            n = max(1, round(np.linalg.norm(b - a) / 14))
            for j in range(n):
                p = a + (b - a) * j / n
                if abre is None or not abre(p):
                    t = uni(b - a) * 0.45
                    self.pon([p - t + UP * y, p + t + UP * y, p + t + UP * (y + alto), p - t + UP * (y + alto)], [(0, 1, 2), (0, 2, 3)], c, 0.6)

    # ── Water, ribs and brackets ──────────────────────────────────────────────────────────────────────────────────
    def columna(self, perfil, n=28, frente=44):
        """The column of sea, brightest in front and behind (±`frente`°), and the hoops of its glass wall. `perfil`: [(radius, height)…]."""
        filas, col = [], []
        if self.crece:
            perfil = [(r + self.crece - MURO, y) for r, y in perfil]
            n = max(n, 36)
        y0, y1 = perfil[0][1], perfil[-1][1]
        P = curva([V(r, y, 0) for r, y in perfil], 18)
        az = sorted({round(i / n * 360, 2) for i in range(n)} | {frente, 180 - frente, 180 + frente, 360 - frente, frente + 0.1, 180 - frente - 0.1, 180 + frente + 0.1, 360 - frente - 0.1})
        for r, y, _ in P:
            t = (y - y0) / (y1 - y0)
            filas.append([(math.sin(rad(a)) * r, y, math.cos(rad(a)) * r) for a in az])
            f = []
            for a in az:
                d = min(abs(((a + 180) % 360) - 180), abs(a - 180))
                if d <= frente + 0.01:
                    f.append(mezcla(mezcla(0x3CE2F8, AGUA, min(1, d / frente * 1.3)), AGUA2, 0.75 * math.sin(math.pi * min(1, t * 1.15)) ** 2))
                else:
                    f.append(mezcla(mezcla(0x2CCDEA, AGUA, abs(d - 90) / 45), AGUA2, 0.75 * math.sin(math.pi * min(1, t * 1.15)) ** 2))
            col.append(f)
        self.malla(filas, np.array(col), 0.25)
        R = lambda y: float(np.interp(y, P[:, 1], P[:, 0]))
        if self.crece:
            for y in np.arange(y0 + 26, y1 - 8, 34):
                self.torno(0, 0, [(R(y) + MURO - 1, y - 0.9, 0xB4E4F4), (R(y) + MURO, y, 0xF0FFFF), (R(y) + MURO - 1, y + 0.9, 0xB4E4F4)], 0xD6FFFF, 40, 0.0)
        return R

    def _veces(self, R, y):
        """How many times as wide as in its plate the water is there."""
        return R(y) / max(1, R(y) - self.crece + MURO) if self.crece else 1

    def luces(self, R, ys, y0, y1, medio=15, hilo=0.9, lados=(0, 180)):
        """In the water: a thread of light up its middle and the bright rings where its lights cross."""
        for a in lados:
            d, l = dirs(a)
            pts = [d * (R(y) + 0.8) + UP * y for y in np.linspace(y0, y1, 9)]
            self.cinta(pts, hilo * 1.5 * self._veces(R, y0) ** 0.5, 0x8FF4FF, d, 8, 0.0)
            for y in ys:
                r = R(y) + 1.0
                w = min(medio * self._veces(R, y), r * 0.62)
                arco = [V(math.sin(rad(a + b)) * r, y, math.cos(rad(a + b)) * r) for b in np.linspace(-1, 1, 5) * math.degrees(math.asin(w / r))]
                self.malla([[p - UP * 0.7 for p in arco], [p + UP * 0.7 for p in arco]], BRILLO, 0.0, False)
                c = d * (r + 0.4) + UP * y
                self.cara([c - l * 3.2, c - UP * 1.6, c + l * 3.2, c + UP * 3.4], 0xFFFFFF, 0.0)

    def burbujas(self, R, y0, y1, n, abre=26, lados=(0, 180)):
        """Air rising in the water."""
        n = round(n * self._veces(R, y0) ** 0.7)
        for a in lados:
            for i in range(n):
                y = y0 + (y1 - y0) * (i + self.az.random()) / n
                d, l = dirs(a + self.az.uniform(-abre, abre))
                p, e = d * (R(y) + 0.9) + UP * y, self.az.uniform(0.5, 1.2)
                self.cara([p - l * e, p - UP * e, p + l * e, p + UP * e], 0xD8FFFF, 0.0)

    def beluga(self, R, a, y, largo, sube=0.3, x=0.0, c=0x9FF2F6):
        """A whale swimming in the column."""
        d, l = dirs(a)
        f = uni(l + UP * sube)
        u = uni(np.cross(d, f)) * (1 if np.cross(d, f)[1] > 0 else -1)
        q = lambda s, t: (lambda p: p + d * (math.sqrt(max(1, (R(p[1]) + 1.4) ** 2 - (p @ l) ** 2)) - p @ d))(UP * y + l * x + f * s * largo + u * t * largo)
        self.cara([q(0.5, 0.02), q(0.36, 0.12), q(0.05, 0.13), q(-0.32, 0.03), q(-0.32, -0.02), q(0.05, -0.08), q(0.4, -0.06)], c, 0.0)
        self.cara([q(-0.3, 0.0), q(-0.52, 0.11), q(-0.44, 0.0), q(-0.52, -0.09)], c, 0.0)
        self.cara([q(0.14, -0.06), q(0.06, -0.17), q(0.0, -0.07)], c, 0.0)

    def costilla(self, a, perfil, ancho, grueso=5, c=CLARO, oro=0.0, n=14, tuerce=0.0, lado=0.0):
        """A rib of the tower at `a`°, along [(radius, height)…]; `oro`: the width of the golden light down it; `tuerce`: degrees it turns."""
        P = curva([V(r + self.crece, y, 0) for r, y in perfil], n)
        T = np.gradient(P, axis=0)
        filas, cols, linea = [], [], []
        w = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, len(np.atleast_1d(ancho))), np.atleast_1d(ancho))
        for i, (r, y, _) in enumerate(P):
            t = i / n
            d, l = dirs(a + tuerce * t)
            t2 = uni(T[i][:2])
            nn = d * t2[1] - UP * t2[0]
            nn = nn if nn @ d > 0 or abs(nn @ d) < 1e-6 else -nn
            p = d * r + UP * y + l * lado
            filas.append([p - l * w[i] / 2, p - l * w[i] * 0.4 + nn * grueso, p + l * w[i] * 0.4 + nn * grueso, p + l * w[i] / 2])
            k = mezcla(c, 0xFFFFFF, 0.2)
            cols.append([mezcla(c, 0x8FA0BC, 0.6), k, k, mezcla(c, 0x8FA0BC, 0.6)])
            linea.append((p + nn * (grueso + 0.5), l))
        self.malla(filas, np.array(cols), 0.8, False)
        if oro:
            self.malla([[p - l * oro / 2, p + l * oro / 2] for p, l in linea], 0xF2B63C, 0.2, False)

    def mensula(self, a, y, fuera, ancho, dentro, baja, c=CLARO, pie=0.55, luz=False, lado=0.0):
        """What holds a terrace: two beams that leave the tower upright and bend out under it, dark glass between them."""
        d, l = dirs(a)
        fuera, dentro = fuera + self.crece, dentro + self.crece
        n = 8
        W = lambda t: ancho * (pie + (1 - pie) * t)
        C = [(dentro + (fuera - dentro) * (1 - math.cos(k)), y - baja * (1 - math.sin(k)), k / (math.pi / 2)) for k in np.linspace(0, math.pi / 2, n + 1)]
        p = lambda r, h, s, t: d * r + UP * h + l * (s * W(t) + lado)
        # belly: dark glass between its two beams
        self.malla([[p(r, h, -0.7, t), p(r, h, 0.7, t)] for r, h, t in C], np.array([mezcla(0x4C9CCC, 0xC8D6F4, t) for _, _, t in C]), 0.7, False)
        for s in (-1, 1):
            self.malla([[p(r, h, s * 0.66, t), p(r, y, s * 0.66, t)] for r, h, t in C], np.array([mezcla(0x2A84B8, 0xF6C468 if luz else 0x8CBCE0, 0.75 * t) for _, _, t in C]), 0.5, False)
            self.malla([[p(r, h, s * 0.62, t) - UP * 1.2, p(r, h, s * 0.8, t) - UP * 1.6, p(r, h, s, t) - UP * 0.4, p(r - 4, h + 1.5, s, t) + UP * 3] for r, h, t in C], np.array([[lin(0xC8D2EC), lin(0xFAFCFF), lin(0xF0F4FF), lin(0xE2E8F8)]] * len(C)), 0.55, False)

    # ── Gardens ───────────────────────────────────────────────────────────────────────────────────────────────────
    def matas(self, ps, r, tonos, n=3):
        for p in ps:
            self.mata(p, r * self.az.uniform(0.8, 1.2), tonos, n)

    def flores(self, p, r, tono):
        """A bush in flower."""
        self.mata(p, r * 1.05, HOJA, 2)
        for i in range(4):
            a = i * 2.4 + self.az.random()
            k = 0 if i == 0 else r * 0.72
            self.bola((p[0] + math.sin(a) * k, p[1] + r * (0.9 if i == 0 else 0.6), p[2] + math.cos(a) * k), r * 0.46, mezcla(tono, 0x4A1A6A, 0.2), mezcla(tono, 0xFFFFFF, 0.2), 4, 2, 0.35)

    def liana(self, p, largo, ancho=4.2):
        """A hanging vine: leaves by turns at each side, smaller and lighter to its tip."""
        n = max(2, round(largo / 5.5))
        h = largo / n
        g = self.az.random() * TAU
        for i in range(n):
            k = mezcla(self.az.choice(HOJA), 0xB4DA3C, 0.45 * i / n)
            for s, y in ((1, 0.0), (-1, 0.5)):
                e = g + self.az.uniform(-0.5, 0.5)
                l = V(math.cos(e), 0, math.sin(e)) * s * ancho * (1.15 - 0.6 * i / n)
                o = V(p[0], p[1] - (i + y) * h, p[2])
                self.cara([o + UP * h * 0.3 - l * 0.12, o + l * 0.8 - UP * h * 0.1, o + l * 0.62 - UP * h * 1.05, o - l * 0.12 - UP * h * 0.6], k, 0.4)

    def coral(self, p, alto, c=0xC9A24A, c2=0xE6D98A):
        """The polar flora of the open terraces: a bare branched bush."""
        p = V(*p)
        for i in range(6):
            d, _ = dirs(i * 60 + self.az.uniform(-15, 15))
            m = p + d * alto * 0.28 + UP * alto * 0.5
            self.tubo([p, m, m + d * alto * 0.3 + UP * alto * 0.42], [alto * 0.05, alto * 0.04, alto * 0.02], c, 3, 2, 0.6, c2)
            for s in (-1, 1):
                e, _ = dirs(i * 60 + s * 45)
                self.tubo([m, m + e * alto * 0.26 + UP * alto * 0.36], [alto * 0.035, alto * 0.02], c2, 3, 1, 0.5)

    def tanque(self, c, y0, y1, r=6.5, tubos=((-1, 0), (0, 0.3), (1, 0)), a=0.0, tapa=True):
        """Spirulina growing: upright glass tubes of bright green, with their caps."""
        d, l = dirs(a)
        c = V(*c)
        h = y1 - y0
        for s, z in tubos:
            p = c + l * s * r * 1.9 + d * z * r
            self.torno(p[0], p[2], [(r * 0.8, y0 + 2, 0x4F9A10), (r * 0.8, y0 + h * 0.3, 0x7FD01C), (r * 0.8, y0 + h * 0.78, 0xA6E830)], 0x7FD01C, 8, 0.15)
            self.torno(p[0], p[2], [(r * 0.84, y0 + h * 0.78, 0xCFEFF2), (r * 0.84, y1 - 2, 0x8FBCD0)], VIDRIO, 8, 0.4)
            self.cinta([p + d * r * 0.9 + UP * (y0 + 3) - l * r * 0.35, p + d * r * 0.9 + UP * (y1 - 3) - l * r * 0.35], r * 0.24, 0xF1FFD0, d, 1, 0.0)
            for q in (y0, y1 - 3):
                self.torno(p[0], p[2], [(r, q, OSCURO), (r, q + 3, CLARO), (0.01, q + 3, CLARO)], GRIS, 8)

    def invernadero(self, c, a, largo, ancho, alto, dentro=HOJA, arcos=5, marco=0xE4EFF8, cama=0xC8892E, luz=None, cuarto=False):
        """A long glass house: what grows inside shows through its lower panes, the sky on its upper ones; its arches across and its ridge."""
        d, l = dirs(a)
        c = V(*c)
        n, m = 14, 5

        def P(j, k, s=1.0):
            q, h = j / n * TAU, k / m * math.pi / 2
            e = lambda v, g: math.copysign(abs(v) ** g, v)
            return c + (d * e(math.cos(q), 0.8) * largo + l * e(math.sin(q), 0.8) * ancho) * math.cos(h) ** 0.72 * s + UP * math.sin(h) * alto * s

        # the bed, and what grows on it, seen through the glass
        self.cara([P(j, 0, 0.97) + UP * 1.5 for j in range(n)], mezcla(dentro[1], 0x1E4A14, 0.4), 0.6)
        if cuarto:  # a lit room in its middle, with its door and its lamp; the plants, round it
            for k, h0, h1, t in ((1.0, 0.0, 0.3, 0xFFB83A), (1.0, 0.3, 0.56, 0xFFD878)):
                self.caja(c + UP * (1.5 + alto * h0), (ancho * 0.8, alto * (h1 - h0), largo * 0.95), t, rad(a), 0.0)
            for s in (-1, 1):
                for t in (-0.3, 0.22):
                    p = c + l * s * (ancho * 0.405) + d * t * largo + UP * 2
                    self.cara([p - d * 3, p + d * 3, p + d * 3 + UP * alto * 0.46, p - d * 3 + UP * alto * 0.46], 0xB07A34 if t > 0 else 0xFFF6D8, 0.0)
        q = max(6, round(largo * ancho / (190 if cuarto else 95)))
        for i in range(q):
            a_, r_ = i * 2.39996 + 0.4, 0.8 if cuarto else math.sqrt((i + 0.5) / q) * 0.84
            o = c + d * math.cos(a_) * largo * r_ + l * math.sin(a_) * ancho * r_
            h = alto * (0.62 - 0.36 * r_ * r_)
            t = dentro[i % len(dentro)]
            self.bola((o[0], o[1] + h * 0.42, o[2]), (alto * 0.24, h * 0.5, alto * 0.24), mezcla(t, 0x1E4A14, 0.5), mezcla(t, 0xE8F27A, 0.12), 5, 3, 0.6)
            self.roseta(o + UP * h * 0.8, UP + (o - c) / largo * 0.6, alto * 0.27, [mezcla(t, 0xE8F27A, 0.18)], 5)
        if luz:
            for i in range(6):
                self.caja(c + d * ((i % 3) - 1) * largo * 0.42 + l * (0.42 if i > 2 else -0.42) * ancho, (alto * 0.3, alto * (0.34 + 0.12 * (i % 2)), alto * 0.26), dentro[i % len(dentro)], rad(a), 0.3)
        # its panes, and again those that shine
        for k in range(m):
            for j in range(n):
                for o in (1.0, 1.012) if j in (1, 2, 8) or (k > 2 and j in (5, 9, 12)) else (1.0,):
                    v = [P(j, k, o), P(j + 1, k, o), P(j + 1, k + 1, o), P(j, k + 1, o)]
                    self.vidrio.pon(v, [(0, 1, 2), (0, 2, 3)] if k < m - 1 else [(0, 1, 2)], 0xF4FBFF if o > 1 else mezcla(0x6CBCF4, 0xBCE4FF, 0.2 * k), 0.0)
        w = 0.9
        for i in range(arcos):  # the arches, across
            t = (i + 0.5) / arcos * 2 - 1
            g = max(0.05, (1 - abs(t) ** 2.5) ** (1 / 2.0))
            arco = [c + d * t * largo * 0.99 + l * math.cos(b) * ancho * g * 1.03 + UP * math.sin(b) * alto * g * 1.03 for b in np.linspace(0, math.pi, 9)]
            self.malla([[p - d * w for p in arco], [p + d * w for p in arco]], marco, 0.2, False)
        for k in (1.0, 2.2):
            f = [P(j, k, 1.02) for j in range(n)]
            self.malla([[p - UP * 0.6 for p in f], [p + UP * 0.6 for p in f]], marco, 0.2)
        f = [P(j, 0, 1.03) for j in range(n)]
        self.malla([[p - UP * 1 for p in f], [p + UP * 4 for p in f]], np.array([lin(cama), mezcla(cama, 0xFFE09A, 0.5)]), 0.6)

    def bestia(self, p, a, alto, c=0x1E222C, cuernos=True):
        """A reindeer (or a wolf, without antlers), dark against the light, seen from both sides."""
        d, _ = dirs(a)
        p = V(*p)
        q = lambda x, y: p + d * x * alto + UP * y * alto
        self.cara([q(-0.36, 0.5), q(-0.3, 0.36), q(0.2, 0.34), q(0.3, 0.46), q(0.24, 0.6), q(-0.3, 0.6)], c, 0.1)
        for x in (-0.31, -0.2, 0.14, 0.24):
            self.cara([q(x - 0.035, 0.42), q(x + 0.035, 0.42), q(x + 0.02, 0), q(x - 0.02, 0)], c, 0.1)
        self.cara([q(0.14, 0.56), q(0.3, 0.46), q(0.42, 0.74), q(0.32, 0.78)], c, 0.1)
        self.cara([q(0.3, 0.8), q(0.34, 0.7), q(0.56, 0.68), q(0.56, 0.73), q(0.42, 0.82)], c, 0.1)
        if cuernos:
            for s in (-1, 1):
                for ps in (((0.36, 0.8), (0.3 + s * 0.1, 0.96), (0.36 + s * 0.12, 1.12)), ((0.31 + s * 0.09, 0.94), (0.4 + s * 0.12, 1.0))):
                    for (x0, y0), (x1, y1) in zip(ps, ps[1:]):
                        self.cara([q(x0 - 0.016, y0), q(x0 + 0.016, y0), q(x1 + 0.012, y1), q(x1 - 0.012, y1)], c, 0.1)

    def sombrilla(self, p, r=17, alto=27):
        self.tubo([p, p + UP * alto], [1.0], 0x8A6A3A, 4, 1)
        self.torno(p[0], p[2], [(r, p[1] + alto - 5, 0xD9A24A), (r * 0.47, p[1] + alto + 1, 0xF6E2B0), (0.01, p[1] + alto + 5, 0xFFF2CC)], 0xF0D9A0, 8, 0.4)

    def escudo(self, p, a, medio, alto, signo):
        """A shield on the tower, its top at `p`: golden rim, the field (cloth: its side's colour) and its sign."""
        d, l = dirs(a)
        p = V(*p)
        q = lambda x, y, o=0.0: p + l * x * medio + UP * -y * alto + d * (o - 2.2 * x * x)
        lado = [(0.5, 0.075), (1.0, 0.13), (0.97, 0.45), (0.8, 0.68), (0.45, 0.86)]
        B = [(0.0, 0.0), *lado, (0.0, 1.0), *[(-x, y) for x, y in reversed(lado)]]
        e = lambda k: [(x * k, 0.47 + (y - 0.47) * k) for x, y in B]
        n = len(B)
        self.malla([[q(x, y, -3) for x, y in B], [q(x, y, 1.5) for x, y in B], [q(x, y, 2.4) for x, y in e(0.93)], [q(x, y, 1.2) for x, y in e(0.85)]], np.array([lin(0xB07C18), lin(0xF2B82A), lin(0xFFE070), lin(0xE0A020)]), 0.4)
        self.tela.pon([q(0, 0.47, 1.4), *[q(x, y, 1.2) for x, y in e(0.86)]], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], 0xFFFFFF, 0.2)
        signo(lambda x, y, o=0.0: q(x * 0.8, y / alto, 2.0 + o), medio * 0.8, alto)

    def emblema(self, y, r0, r1, medio, signo, k=0.9):
        """The great sign of what the building is for, lying on its floating ring in front and behind, to be read from the game's
        camera (Berón's base of 2026-12-30: «un escudo o un icono de función gigantesco… legible desde la cámara superior»): a
        raft in the shape of a shield, golden rim, the field in its side's colour (cloth) and the sign, all but flat."""
        for a in (0, 180):
            d, l = dirs(a)
            r0_ = r0 + self.crece
            alto = r1 - r0
            q = lambda x, t, o=0.0: d * (r0_ + t * alto) + l * x * medio + UP * (y + o - 5 * t)
            lado = [(0.52, 0.02), (1.0, 0.0), (1.0, 0.45), (0.86, 0.68), (0.5, 0.88)]
            B = [(0.0, 0.05), *lado, (0.0, 1.0), *[(-x, t) for x, t in reversed(lado)]]
            e = lambda g: [(x * g, 0.46 + (t - 0.46) * g) for x, t in B]
            n = len(B)
            self.malla([[q(x, t, -9) for x, t in e(0.9)], [q(x, t, -2) for x, t in B], [q(x, t, 2.4) for x, t in e(0.985)], [q(x, t, 3.4) for x, t in e(0.93)], [q(x, t, 1.8) for x, t in e(0.87)]], np.array([lin(0x5C6880), lin(0xB07C18), lin(0xF6C03A), lin(0xFFE27A), lin(0xE0A020)]), 0.3)
            self.tela.pon([q(0, 0.46, 2.0), *[q(x, t, 1.8) for x, t in e(0.88)]], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], 0xFFFFFF, 0.0)
            signo(lambda x, h, o=0.0: q(x * k * 0.8, 0.46 + (h / alto - 0.46) * k, 2.6 + o * 2), medio * k * 0.8, alto)

    # ── Energy ────────────────────────────────────────────────────────────────────────────────────────────────────
    def placa(self, c, u, w, largo, ancho, nu=4, nw=2, marco=0xE9E6DD, redondo=0.0, doble=False):
        """A solar panel centred on `c`: `u` along it, `w` across; its white frame and its blue cells with their joints."""
        c, u, w = V(*c), uni(u), uni(w)
        nn = np.cross(w, u)
        nn = uni(nn if nn[1] > 0 else -nn)
        k = redondo
        pts = [(-1, -1), (1 - k, -1), (1, -1 + k * largo / ancho * 0.6), (1, 1 - k * largo / ancho * 0.6), (1 - k, 1), (-1, 1)] if k else [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        q = lambda a, b, o=0.0: c + u * a * largo / 2 + w * b * ancho / 2 + nn * o
        borde = [q(a, b) for a, b in pts]
        self.cara(borde, marco, 0.4)
        self.malla([borde, [p - nn * 2.6 for p in borde]], mezcla(marco, 0xB98A3A, 0.35), 0.8)
        self.cara([p - nn * 2.6 for p in borde], 0xA4B2CC, 0.5)
        ju, jw = 1.6 / largo, 1.6 / ancho
        for i in range(nu):
            for j in range(nw):
                a0, a1 = -0.95 + 1.9 * i / nu + ju, -0.95 + 1.9 * (i + 1) / nu - ju
                b0, b1 = -0.92 + 1.84 * j / nw + jw, -0.92 + 1.84 * (j + 1) / nw - jw
                v = [(a0, b0), (a1, b0), (a1, b1), (a0, b1)]
                if k and i == nu - 1 and j in (0, nw - 1):
                    v = [(a0, b0), (a1 - k * 0.9, b0), (a1, b0 + k * 1.1), (a1, b1), (a0, b1)] if j == 0 else [(a0, b0), (a1, b0), (a1, b1 - k * 1.1), (a1 - k * 0.9, b1), (a0, b1)]
                for o in (0.5, -3.1) if doble else (0.5,):
                    self.pon([q(a, b, o) for a, b in v], [(0, z, z + 1) for z in range(1, len(v) - 1)], np.array([mezcla(0x101F4C, 0x2F53A0, 0.5 * (a + 1) / 2 + 0.25 * (b + 1) / 2) for a, b in v]), 0.25)

    def krill(self, c, a, largo, sube=0.0, cara=None):
        """The small Solar Commander at rest: its arched body from gold to blue, its light inside, its legs, fan and feelers.
        `cara`: the way it shows its side (the body is flat that way, to be seen whole on a window)."""
        d, l = dirs(a)
        u = UP
        if cara is not None:
            l = uni(np.asarray(cara, float))
            u = uni(np.cross(d, l))
            u = u if u[1] >= 0 else -u
        d = uni(d + u * sube)
        c = V(*c)
        L = largo
        Q = lambda x, y, z=0.0: c + (d * x + u * y + l * z) * L
        X = [(0.4, -0.03, 0.012), (0.3, 0.03, 0.075), (0.16, 0.08, 0.115), (0.0, 0.09, 0.115), (-0.14, 0.05, 0.095), (-0.27, -0.03, 0.07), (-0.37, -0.12, 0.045), (-0.43, -0.2, 0.02)]
        tonos = [0xFFB04A, 0xFF9A50, 0xFF86B4, 0xE08CFF, 0xA79BFF, 0x7EB4FF, 0x66DCFF, 0xBFF6FF]
        for i in range(7):
            self.tubo([Q(*X[i][:2]), Q(*X[i + 1][:2])], [X[i][2] * L, X[i + 1][2] * L], tonos[i], 8, 1, 0.0, tonos[i + 1])
        for s in (-1, 1):  # its light, inside
            self.cara([Q(0.26, 0.03, s * 0.1), Q(0.12, 0.09, s * 0.125), Q(-0.08, 0.075, s * 0.12), Q(-0.2, 0.02, s * 0.1), Q(-0.06, 0.02, s * 0.12), Q(0.12, 0.02, s * 0.125)], 0xFFF3C8, 0.0)
            self.cara([Q(0.31, 0.055, s * 0.075), Q(0.285, 0.075, s * 0.08), Q(0.265, 0.055, s * 0.085), Q(0.285, 0.035, s * 0.08)], 0x5A2A4A, 0.0)
        for i in range(6):
            x = 0.24 - i * 0.085
            for s in (-1, 1):
                self.tubo([Q(x, -0.04, 0), Q(x + 0.01, -0.15, s * 0.05), Q(x - 0.05, -0.23, s * 0.07)], [0.012 * L, 0.009 * L, 0.004 * L], 0xFFD27A, 3, 2, 0.0, 0xFFB0D8)
        for s in (-1, 1):
            self.tubo([Q(0.38, 0.0), Q(0.55, 0.13, s * 0.05), Q(0.78, 0.1, s * 0.12)], [0.012 * L, 0.008 * L, 0.004 * L], 0xFFC0E8, 3, 5, 0.0, 0xB79BFF)
            self.tubo([Q(0.38, -0.02), Q(0.54, 0.0, s * 0.05), Q(0.72, -0.1, s * 0.1)], [0.01 * L, 0.007 * L, 0.003 * L], 0xFFC0E8, 3, 4, 0.0, 0xB79BFF)
            self.cara([Q(-0.41, -0.18), Q(-0.46, -0.3, s * 0.08), Q(-0.54, -0.26, s * 0.05)], 0x8FF0FF, 0.0)

    # ── Banners ───────────────────────────────────────────────────────────────────────────────────────────────────
    def bandera(self, p, ancho, largo, a, signo, percha=None, muesca=0.075, bola=True):
        """A long banner: golden hem with its swallow tail, the cloth (apart: it takes its side's colour) and its sign, on both faces."""
        d, l = dirs(a)
        p = V(*p)
        w = ancho / 2
        q = lambda x, y, o=0.0: p + l * x + UP * -y + d * o
        m = largo * muesca
        f = lambda x: 3.0 * (1 - (x / w) ** 2) if bola else 0.0  # its top hangs between its two ends
        xs = (-1, -0.5, 0, 0.5, 1)
        g = max(2.0, ancho * 0.075)
        # The hem, a band all round (never under the cloth), drawn double.
        fuera = [q(x * w, f(x * w)) for x in xs] + [q(w, largo), q(0, largo - m), q(-w, largo)]
        h = w - g
        dentro = [q(x * h, f(x * w) + g) for x in xs] + [q(h, largo - g * 2.1), q(0, largo - m - g * 1.5), q(-h, largo - g * 2.1)]
        self.malla([fuera, dentro], 0xF2C21E, 0.4)
        t = self.tela
        b = largo - g * 2.1
        c = np.array([lin(0xFFFFFF)] * 2 + [lin(0xFFFFFF) * 0.8] * 2)
        for s in (-1, 1):
            for x0, x1 in ((-1, -0.5), (-0.5, 0), (0, 0.5), (0.5, 1)):
                y = lambda x: b - m * (1 - abs(x)) * 0.96
                t.pon([q(x0 * h, f(x0 * w) + g, 0.05 * s), q(x1 * h, f(x1 * w) + g, 0.05 * s), q(x1 * h, y(x1), 0.05 * s), q(x0 * h, y(x0), 0.05 * s)], [(0, 1, 2), (0, 2, 3)], c, 0.4)
        for s in (-1, 1):
            signo(lambda x, y, o=0.0: q(x * w * s, y, s * (0.5 + o)), w, largo)
        # its pole
        a0, a1 = q(-w - 6, -3), q(w + 6, -3)
        self.tubo([a0, a1], [2.4], 0xC89A3A, 6, 1)
        for e in (a0, a1):
            self.bola(e, 4.4, 0xA87420, 0xF4CE62, 7, 4, 0.5)
        if percha is not None:
            self.tubo([V(*percha), (a0 + a1) / 2 + UP * 1], [3.4, 2.6], GRIS, 5, 1)

    def gente(self, p, a, alto, c=0x1E222C, pose="pie"):
        """Somebody, dark against the light: limbs as strips, seen from both sides."""
        d, l = dirs(a)
        p = V(*p)
        q = lambda x, y: p + l * x * alto + UP * y * alto
        POSES = {
            "pie": (((0, 0.8), (0, 0.45), 0.2), ((0, 0.47), (-0.08, 0), 0.1), ((0, 0.47), (0.08, 0), 0.1), ((0, 0.78), (-0.17, 0.45), 0.07), ((0, 0.78), (0.17, 0.45), 0.07)),
            "corre": (((0.05, 0.8), (0, 0.45), 0.2), ((0, 0.47), (0.2, 0.3), 0.11), ((0.2, 0.3), (0.12, 0.02), 0.08), ((0, 0.47), (-0.12, 0.24), 0.11), ((-0.12, 0.24), (-0.36, 0.2), 0.08), ((0.05, 0.76), (0.24, 0.6), 0.07), ((0.05, 0.76), (-0.18, 0.6), 0.07)),
            "lucha": (((0, 0.78), (0, 0.42), 0.22), ((0, 0.44), (0.26, 0), 0.11), ((0, 0.44), (-0.24, 0), 0.11), ((0, 0.74), (0.4, 0.72), 0.08), ((0, 0.74), (0.2, 0.56), 0.08)),
            "yoga": (((0, 0.62), (0, 0.2), 0.22), ((0, 0.14), (-0.34, 0.06), 0.14), ((0, 0.14), (0.34, 0.06), 0.14), ((0, 0.58), (-0.28, 0.22), 0.07), ((0, 0.58), (0.28, 0.22), 0.07)),
            "pesas": (((0, 0.78), (0, 0.42), 0.22), ((0, 0.44), (-0.18, 0), 0.1), ((0, 0.44), (0.18, 0), 0.1), ((0, 0.74), (-0.24, 1.12), 0.07), ((0, 0.74), (0.24, 1.12), 0.07), ((-0.62, 1.12), (0.62, 1.12), 0.05), ((-0.56, 0.98), (-0.56, 1.26), 0.08), ((0.56, 0.98), (0.56, 1.26), 0.08)),
            "bici": (((0.08, 0.92), (-0.12, 0.58), 0.19), ((-0.1, 0.58), (0.1, 0.36), 0.1), ((0.1, 0.36), (0, 0.12), 0.08), ((0.08, 0.88), (0.28, 0.66), 0.07), ((-0.42, 0.18), (-0.12, 0.18), 0.28), ((0.18, 0.18), (0.48, 0.18), 0.28), ((-0.26, 0.2), (0.3, 0.6), 0.04)),
        }
        cab = {"pie": (0, 0.92), "corre": (0.09, 0.93), "lucha": (0, 0.91), "yoga": (0, 0.76), "pesas": (0, 0.92), "bici": (0.15, 1.04)}[pose]
        for (x0, y0), (x1, y1), g in POSES[pose]:
            t = uni(V(x1 - x0, y1 - y0, 0))
            nx, ny = -t[1] * g / 2, t[0] * g / 2
            self.cara([q(x0 + nx, y0 + ny), q(x1 + nx * 0.7, y1 + ny * 0.7), q(x1 - nx * 0.7, y1 - ny * 0.7), q(x0 - nx, y0 - ny)], c, 0.1)
        self.cara([q(cab[0] + math.cos(k / 6 * TAU) * 0.09, cab[1] + math.sin(k / 6 * TAU) * 0.1) for k in range(6)], c, 0.1)

    def base(self, perfil, n=32, ventanas=8, alto=(8, 17), tonos=(0x4C5663, 0x6E7884, 0x8E969E), ancho=0.34, ovalo=1.0, giro=0.0, hueco=()):
        """The floating ring everything stands on: plates in turns of grey, lit windows round its edge. `perfil`: [(radius, height)…]."""
        k = 1 + self.crece / max(r for r, _ in perfil)
        perfil = self.anillo(perfil)
        if hueco:
            ancho /= k
        else:
            ventanas = round(ventanas * k)
        for i in range(len(perfil) - 1):
            (r0, y0), (r1, y1) = perfil[i], perfil[i + 1]
            for j in range(n):
                if j in hueco:
                    continue
                a0, a1 = j / n * TAU, (j + 1) / n * TAU
                t = lin(tonos[(j // 2 + (0 if i < 2 else 1)) % len(tonos)]) * (0.72 if i == 0 else 1)
                P = lambda a, r, y: V(math.sin(a) * r, y, math.cos(a) * r * ovalo)
                self.pon([P(a0, r0, y0), P(a1, r0, y0), P(a1, r1, y1), P(a0, r1, y1)], [(0, 1, 2), (0, 2, 3)], t)
        ys = [y for _, y in perfil]
        rs = [r for r, _ in perfil]
        for j in range(ventanas):
            m = giro + j / ventanas * TAU
            w = TAU / ventanas * ancho / 2
            P = lambda a, y, k=1.0: V(math.sin(a) * (np.interp(y, ys, rs) + 1.2) * k, y, math.cos(a) * (np.interp(y, ys, rs) + 1.2) * ovalo * k)
            for e, c, o in ((1.22, 0xD8D4CC, 1.0), (1.0, 0xFFC23E, 1.008)):
                ym, dy = sum(alto) / 2, (alto[1] - alto[0]) / 2 * (1.3 if e > 1 else 1)
                f = [[P(m + w * e * s, y, o) for s in (-1, -0.33, 0.33, 1)] for y in (ym - dy, ym, ym + dy)]
                self.malla(f, c if e > 1 else np.array([lin(0xF0A020), lin(0xFFD86A), lin(0xFFC23E)]), 0.7 if e > 1 else 0.0, False)

    def cupulon(self, y, r, alto, dentro, nervios, w=2.4, oro=0xE6B13A, m=6, n=24, fila=2):
        """The crown's dome: its panes, what is inside, its fine frame and its golden ribs at `nervios`°."""
        g = r + self.crece
        if self.crece:
            n = max(n, 32)
        P = lambda a, k, s=1.0: V(math.sin(a) * math.cos(k) * g * s, y + math.sin(k) * alto * s, math.cos(a) * math.cos(k) * g * s)
        for i in range(m):
            k0, k1 = i / m * math.pi / 2, (i + 1) / m * math.pi / 2
            for j in range(n):
                a0, a1 = j / n * TAU, (j + 1) / n * TAU
                for o in (1.0, 1.008) if j % 12 in (2, 3) or (i > 2 and j % 6 == 5) else (1.0,):  # (twice where it shines)
                    v = [P(a0, k0, o), P(a1, k0, o), P(a1, k1, o), P(a0, k1, o)]
                    self.vidrio.pon(v, [(0, 1, 2), (0, 2, 3)] if i < m - 1 else [(0, 1, 2)], 0xF4FBFF if o > 1 else mezcla(0x6CBCF4, 0xBCE4FF, i / m), 0.0)
        if dentro:  # the garden inside, round the open water
            q = self.mas(26, r)
            for i in range(q):
                a_ = i * 2.39996
                r_ = r * (0.6 + 0.3 * ((i * 0.618) % 1))
                o = self.lejos((math.sin(a_) * r_, y + 1, math.cos(a_) * r_))
                h = alto * (0.42 - 0.2 * (r_ / r - 0.6) / 0.3) * self.az.uniform(0.8, 1.15)
                t = dentro[i % len(dentro)]
                self.bola((o[0], o[1] + h * 0.45, o[2]), (6.5, h * 0.5, 6.5), mezcla(t, 0x1E4A14, 0.5), mezcla(t, 0xE8F27A, 0.12), 5, 3, 0.5)
                self.roseta(o + UP * h * 0.9, UP, 7.5, [mezcla(t, 0xE8F27A, 0.18)], 5)
        for i in range(1, m):
            k = i / m * math.pi / 2
            self.malla([[P(j / n * TAU, k + s * 0.012, 1.01) for j in range(n)] for s in (-1, 1)], 0xC4DCEA, 0.2)
        for j in range(0, n, 2):
            f = [P(j / n * TAU, i / m * math.pi / 2, 1.01) for i in range(m + 1)]
            l = dirs(j / n * 360)[1] * 0.5
            self.malla([[p - l, p + l] for p in f], 0xC4DCEA, 0.2, False)
        for a in nervios:
            _, l = dirs(a)
            f = [P(rad(a), i / m * math.pi / 2, 1.025) for i in range(m + 1)]
            q = [min(1, 0.35 + (m - i) * 0.3) for i in range(m + 1)]
            self.malla([[p - l * w * e, p + dirs(a)[0] * 1.4, p + l * w * e] for p, e in zip(f, q)], np.array([[lin(oro) * 0.75, mezcla(oro, 0xFFFFFF, 0.35), lin(oro) * 0.75]] * (m + 1)), 0.4, False)


def petalo(a, r0, r1, w, n=9, punta=1.0):
    """The outline of a terrace: straight sides from `r0` and a round end at `r1`, `w` half wide."""
    d, l = dirs(a)
    e = w * punta
    ps = [d * r0 - l * w * 0.8, *[d * (r1 - e + math.sin(k) * e) - l * math.cos(k) * w for k in np.linspace(0, math.pi, n)], d * r0 + l * w * 0.8]
    return [(p[0], p[2]) for p in ps]


def circulo(r, n=28, ovalo=1.0, fuera=0.0):
    """`fuera`: how far out it goes, all round, from where it was."""
    return [(math.sin(i / n * TAU) * (r + fuera), math.cos(i / n * TAU) * (r * ovalo + fuera)) for i in range(n)]


# ── THE THREE TOWERS ──────────────────────────────────────────────────────────────────────────────────────────────
def torre(M, pie, alto, cuello=27, base=30, cima=33, luces=(), belugas=(), oro_frente=False):
    """What the three towers share: the column, from `pie` to `alto`, and its ribs, that open at the foot and under the crown."""
    h = alto - pie
    R = M.columna([(base + 3, pie), (base - 1, pie + h * 0.14), (cuello - 2.5, pie + h * 0.4), (cuello - 3, pie + h * 0.72), (cuello + 1, pie + h * 0.93), (cima, alto)], 28, 46)
    M.luces(R, luces, pie + 2, alto - 6, 17)
    M.burbujas(R, pie + 4, alto - 10, 34)
    for i, (a, y, l, s, x) in enumerate(belugas):  # (its pod has room now: each goes to a side of its place, and another by it)
        M.beluga(R, a + (22 if i % 2 else -22), y, l * 1.15, s, x)
        M.beluga(R, a + (-20 if i % 2 else 20), y + 34, l * 0.95, -s * 0.6, x, 0x7FE4F0)
    for s in (-1, 1):
        for z in (0, 180):
            a = z + s * 49
            # beside the water, with its golden light
            M.costilla(a, [(base + 26, pie), (base + 8, pie + h * 0.1), (cuello + 0.5, pie + h * 0.33), (cuello, pie + h * 0.7), (cuello + 4, pie + h * 0.9), (cima + 17, alto)], (12, 9, 8, 8, 9, 12), 4.5, CLARO, 1.6, 16)
            # its golden bough, that opens under the crown
            M.costilla(z + s * 37, [(cuello + 1, pie + h * 0.62), (cuello + 2, pie + h * 0.8), (cuello + 9, pie + h * 0.93), (cima + 22, alto - 1)], (2.4, 4, 5, 8), 4, 0xE0A63C, 2.4, 9)
            M.costilla(z + s * 40, [(base + 12, pie), (base + 1, pie + h * 0.12), (cuello - 1, pie + h * 0.35), (cuello - 1, pie + h * 0.62)], (2.2, 1.8), 3, 0xD9A84A, 1.4, 9)
    M.luces(R, luces, pie + 2, alto - 6, 12, 0.7, (-104, 104))
    M.burbujas(R, pie + 4, alto - 10, 20, 14, (-104, 104))
    for s in (-1, 1):  # the outer ones, wide at the foot, a little to the front: beside them the water is seen from the sides
        M.costilla(s * 76, [(base + 70, pie), (base + 30, pie + h * 0.07), (cuello + 9, pie + h * 0.22), (cuello + 1, pie + h * 0.4), (cuello + 1, pie + h * 0.8), (cima + 18, alto)], (17, 12, 9, 9, 9, 10), 5, CLARO, 2.0, 16)
    return R


def terraza(M, a, y, reach, w, grueso=7, baja=46, dentro=26, cama=True, madera=(0xFFCB62, 0xF2B448, 0xFFE08C), vides=0, r0=20, luz=True, alto=9, punta=1.0):
    """A terrace of the towers: its slab with a round end, the lit band and the railing over it, its bracket and its vines."""
    G = M.crece
    b = petalo(a, r0 + G, reach + G, w, 11, punta)
    M.losa(b, y - grueso, y, CLARO, CLARO, GRIS, 0.92)
    d, l = dirs(a)
    detras = lambda p: p @ d < 34 + G
    if cama:
        M.faja(b, 0.97, y, y + alto, [(m, mezcla(m, 0xFFE9B0, 0.4)) for m in madera], 0.0, 0xB99A60, 0.35, 9, detras)
        M.losa(petalo(a, r0 + G, reach + G - 1.5, w * 0.97, 11, punta), y + alto - 1.6, y + alto, 0x86A848, CLARO, GRIS, 1)
    M.barra(b, 0.985, y + (alto if cama else 0), 6, 0x6B7480, detras)
    M.mensula(a, y - grueso + 1, reach * 0.8, w * 0.8, dentro, baja, luz=luz)
    for i in range(vides):
        k = (i + 0.5) / vides * 2 - 1
        p = d * (reach - w * punta * (1 - math.sqrt(max(0, 1 - k * k)))) + l * k * w
        M.liana(p + d * G + UP * (y - 2), M.az.uniform(16, 36), 4.8)
        M.liana(p * 0.93 + d * G + UP * (y - 3), M.az.uniform(8, 18), 4.0)
    return lambda r, s, h=0.0: d * (r + G) + l * s + UP * (y + (alto if cama else 0) + h)


def corona(M, y, r, aro, n=28):
    """The ring the dome stands on."""
    n = M.mas(n, aro)
    M.torno(0, 0, M.anillo([(aro * 0.62, y - 11, GRIS), (aro * 0.95, y - 7, CLARO), (aro, y - 5, 0xE6E7EC), (aro, y, 0xF0F0F2), (r * 0.98, y + 0.6, 0xF0F0F2)]), CLARO, n)
    M.torno(0, 0, M.anillo([(aro + 0.4, y - 4.4, 0xE8B33C), (aro + 0.4, y - 3, 0xE8B33C)]), ORO, n, 0.1)


def viga(M, a, y, r0, r1, w, c=0xF2B63C):
    """One of the beams that come out from under the crown, as the plans draw them: white, its golden light along its top."""
    d, l = dirs(a)
    r0, r1 = r0 + M.crece, r1 + M.crece
    M.caja(d * (r0 + r1) / 2 + UP * (y - 6), (w, 6, r1 - r0), CLARO, rad(a), 0.4)
    M.cinta([d * r0 + UP * (y + 0.5), d * (r1 - 3) + UP * (y + 0.5)], w * 0.5, c, UP, 1, 0.0)
    M.cara([d * (r1 + 0.4) + l * s * w * 0.28 + UP * (y - 3 + h) for s, h in ((-1, -1.6), (1, -1.6), (1, 1.6), (-1, 1.6))], c, 0.0)


def hoja_grande(M, ps, N, ancho, verde_=0.55, enves=False):
    """A great leaf along `ps`, open to `N`: white blade behind, its golden rim, green within (`verde_`: how much of it) and, with
    `enves`, on its back too."""
    P = curva(ps, 12)
    T = np.gradient(P, axis=0)
    N = uni(N)
    filas, verde, nervio, atras = [], [], [], []
    for i, (p, t) in enumerate(zip(P, T)):
        k = i / 12
        w = ancho * max(0.0, math.sin(math.pi * (0.1 + 0.9 * k) ** 0.92)) ** 0.8 + 2.4 * (1 - k)
        l = uni(np.cross(uni(t), N))
        nn = uni(np.cross(l, uni(t)))
        nn = nn if nn @ N > 0 else -nn
        filas.append([p - l * w + nn * w * 0.3, p - l * w * 0.94 + nn * w * 0.2, p - l * w * 0.5 - nn * w * 0.24, p - nn * w * 0.36, p + l * w * 0.5 - nn * w * 0.24, p + l * w * 0.94 + nn * w * 0.2, p + l * w + nn * w * 0.3])
        verde.append([p - l * w * verde_ + nn * w * 0.12, p - nn * w * 0.12, p + l * w * verde_ + nn * w * 0.12])
        atras.append([p + l * w * x - nn * (w * h + 0.9) for x, h in ((-0.72, 0.02), (-0.5, 0.24), (0, 0.36), (0.5, 0.24), (0.72, 0.02))])
        nervio.append([p - l * 0.9 + nn * (1.2 - w * 0.1), p + l * 0.9 + nn * (1.2 - w * 0.1)])
    M.malla(filas, np.array([[lin(0xF0C860), lin(0xFAFBFF), lin(0xE8ECF4), lin(0xFAFBFF), lin(0xE8ECF4), lin(0xFAFBFF), lin(0xF0C860)]] * 13), 0.3, False)
    M.malla(verde, np.array([[mezcla(0x8CDC34, 0xCDF45A, k / 12), mezcla(0x5CB82A, 0xA2E03A, k / 12), mezcla(0x8CDC34, 0xCDF45A, k / 12)] for k in range(13)]), 0.2, False)
    M.malla(nervio, 0xD8F07A, 0.1, False)
    if enves:
        M.malla(atras, np.array([[lin(0x9AE03A), lin(0x74C82E), lin(0xC4EE58), lin(0x74C82E), lin(0x9AE03A)]] * 13), 0.2, False)


def hoja_llana(M, a, r0, r1, ancho, y, sube):
    """A leaf lying over a deck, as the plans draw them: green in its white and golden rim."""
    d, l = dirs(a)
    r0, r1 = r0 + M.crece, r1 + M.crece
    W = [0.2, 0.62, 0.95, 1.0, 0.86, 0.52, 0.0]
    q = lambda i, k, o=0.0: d * (r0 + (r1 - r0) * i / 6) + l * W[i] * ancho * k + UP * (y + sube * (i / 6) ** 2 + abs(k) * W[i] * 3 + o)
    for k0, k1, c, o in ((-1, 1, 0xF0C860, 0.0), (-0.92, 0.92, 0xFAFBFF, 0.6)):
        M.malla([[q(i, k0, o), q(i, 0, o), q(i, k1, o)] for i in range(7)], c, 0.3, False)
    M.malla([[q(i, -0.62, 1.2), q(i, 0, 1.2), q(i, 0.62, 1.2)] for i in range(1, 7)], np.array([[lin(0x9AD42A), lin(0x4E9A1C), lin(0x7CBC22)]] * 6), 0.2, False)
    M.malla([[q(i, -0.05, 1.8), q(i, 0.05, 1.8)] for i in range(1, 7)], 0xD8F07A, 0.1, False)


def lanza(M, a, y, r0, r1, w):
    """A spear of light over a crown: white edge, molten gold within, its point outside."""
    d, l = dirs(a)
    r0, r1 = r0 + M.crece, r1 + M.crece
    R = r1 - r0
    P = [(0, 0.55), (0.35, 0.55), (0.62, 1.0), (0.85, 0.6), (1, 0)]
    for k, o, c in ((1.0, 0.0, (0xFAFCFF, 0xFAFCFF)), (0.66, 0.9, (0xFFAE2A, 0xFFF2B0))):
        M.malla([[d * (r0 + R * t) + l * w * g * k * e + UP * (y + o + (0.5 if e == 0 else 0)) for e in (-1, 0, 1)] for t, g in P], np.array([[lin(c[0]), lin(c[1]), lin(c[0])]] * 5), 0.1, False)


def disco_agua(M, y, r):
    """The column's water, seen from above through the crown (`r`: its radius there, in the plate)."""
    r += M.crece - MURO if M.crece else 0
    M.torno(0, 0, [(0.01, y, 0x38C8DC), (r * 0.5, y, 0x1AA0C0), (r, y, 0x0E7CA4)], AGUA, 36, 0.0)


# ── The signs of the banners: drawn on `q(x, y, out)`, x from −1 to 1 across, y down in the plate's pixels ──────────
def hojas_signo(M, q, w, y, k=1.0):
    for s in (-1, 1):
        M.cara([q(0.03 * s, y), q(0.62 * s * k, y - w * 0.5 * k), q(0.74 * s * k, y - w * 1.12 * k), q(0.36 * s * k, y - w * 0.86 * k), q(0.06 * s, y - w * 0.4 * k)], 0xA6DC1E, 0.0)
        M.cara([q(0.03 * s, y, 0.2), q(0.52 * s * k, y - w * 0.62 * k, 0.2), q(0.74 * s * k, y - w * 1.12 * k, 0.2)], 0x6EB414, 0.0)


def franja(M, q, ps, ancho, tonos):
    """A swoosh in stripes across the cloth: `ps` [(x, y)…]."""
    P = curva([V(x, y, 0) for x, y in ps], 8)
    n = len(tonos)
    for i, c in enumerate(tonos):
        g = lambda t, e: ancho * (e - 0.5) * (0.35 + 0.65 * math.sin(math.pi * min(1, 0.2 + t * 0.75)))
        M.malla([[q(p[0], p[1] + g(k / 8, i / n)), q(p[0], p[1] + g(k / 8, (i + 1) / n))] for k, p in enumerate(P)], c, 0.0, False)


def signo_ciencias(M, larga=False):
    """The compass of discovery and the light it follows; `larga`: on a long banner, drawn as tall as on the short one of the plate."""
    def f(q, w, largo):
        largo = min(largo, w * 5) if larga else largo
        y = largo * 0.36
        c = [(math.sin(i / 14 * TAU), math.cos(i / 14 * TAU)) for i in range(15)]
        M.malla([[q(x * 0.72, y - z * w * 0.72) for x, z in c], [q(x * 0.58, y - z * w * 0.58) for x, z in c]], 0xFFD238, 0.0, False)
        for i in range(4):
            a, b = i * TAU / 4, i * TAU / 4 + TAU / 8
            t = lambda k, e: q(math.sin(k) * e, y - math.cos(k) * w * e, 0.2)
            M.cara([t(a, 1.0), t(b, 0.2), t(0, 0), t(a - TAU / 8, 0.2)], 0xFFE66A, 0.0)
        M.cara([q(math.sin(k) * 0.24, y - math.cos(k) * w * 0.24, 0.4) for k in np.linspace(0, TAU, 9)[:-1]], 0xF4FFFF, 0.0)
        franja(M, q, [(0.7, largo * 0.5), (0.35, largo * 0.6), (-0.3, largo * 0.66), (-0.72, largo * 0.82)], largo * 0.13, [0xFFB347, 0xFF7E3A, 0xF2F2FF, 0x5AA8FF, 0x2F6BE8])
    return f


def signo_cultivo(M):
    def f(q, w, largo):
        y = largo * 0.225
        for i in range(12):
            a = i / 12 * TAU
            e = 0.98 if i % 2 == 0 else 0.76
            t = lambda k, h: q(math.sin(k) * h, y - math.cos(k) * w * h * 1.12)
            M.cara([t(a - 0.09, 0.44), t(a, e), t(a + 0.09, 0.44)], 0xFFDC28, 0.0)
        M.cara([q(math.sin(k) * 0.42, y - math.cos(k) * w * 0.42) for k in np.linspace(0, TAU, 13)[:-1]], 0xFFE83C, 0.0)
        hojas_signo(M, q, w, largo * 0.365, 1.0)
        franja(M, q, [(0.84, largo * 0.74), (0.3, largo * 0.8), (-0.4, largo * 0.83), (-0.84, largo * 0.88)], largo * 0.075, [0xF2C21E, 0x5FD8A0, 0x3FB878])
    return f


def signo_cultivo_llano(M):
    """The same sun over its two leaves, in the squarer field of the great shield."""
    def f(q, w, largo):
        y = largo * 0.32
        for i in range(12):
            a = i / 12 * TAU
            e = 0.72 if i % 2 == 0 else 0.56
            t = lambda k, h: q(math.sin(k) * h, y - math.cos(k) * w * h)
            M.cara([t(a - 0.1, 0.34), t(a, e), t(a + 0.1, 0.34)], 0xFFDC28, 0.0)
        M.cara([q(math.sin(k) * 0.33, y - math.cos(k) * w * 0.33) for k in np.linspace(0, TAU, 13)[:-1]], 0xFFE83C, 0.0)
        hojas_signo(M, q, w, largo * 0.86, 1.05)
    return f


def signo_convivencia(M, centro=0.36, t=1.0):
    def f(q0, w, largo):
        q = lambda x, h, o=0.0: q0(x * t, largo * centro + h * t, o)
        c = np.linspace(0, TAU, 17)
        M.malla([[q(math.sin(k) * 0.8, -math.cos(k) * w * 0.8) for k in c], [q(math.sin(k) * 0.74, -math.cos(k) * w * 0.74) for k in c]], 0xF4F8FF, 0.0, False)
        hojas_signo(M, q, w, w * 0.66, 1.15)
        for s in (-1, 1):
            for i in range(2 if s > 0 else 3):
                e, z = 0.62 - i * 0.16, w * (1.06 + (2 - i if s < 0 else 1 - i) * 0.2)
                ks = np.linspace(-1, 1, 6)
                g = lambda k, o: q(k * e, s * (z + o - w * 0.24 * k * k * e / 0.6))
                M.malla([[g(k, 0) for k in ks], [g(k, w * 0.09) for k in ks]], 0xF4F8FF, 0.0, False)
    return f


def arbol_signo(M, q, w, y, k):
    """The white tree of the main building's sign, its root at `y`."""
    for x0, y0, x1, y1, g in ((0, 0, 0, 0.85, 0.09), (0, 0.4, -0.34, 0.78, 0.06), (0, 0.4, 0.34, 0.78, 0.06), (0, 0.62, -0.2, 1.05, 0.05), (0, 0.62, 0.2, 1.05, 0.05), (-0.2, 0.62, -0.42, 0.56, 0.045), (0.2, 0.62, 0.42, 0.56, 0.045), (0, 0.8, 0, 1.14, 0.05)):
        nx, ny = (y1 - y0), -(x1 - x0)
        m = math.hypot(nx, ny)
        nx, ny = nx / m * g, ny / m * g
        M.cara([q((x + i * nx) * k, y - w * k * (h + i * ny), 0.5) for x, h, i in ((x0, y0, -1), (x0, y0, 1), (x1, y1, 0.6), (x1, y1, -0.6))], 0xF8FCFF, 0.0)


def signo_maestro(M, centro=0.4, k=1.0, olas=False):
    """A tree of light in the sun, between two leaves (and over the waves, on the shield)."""
    def f(q, w, largo):
        y = largo * centro
        c = np.linspace(0, TAU, 19)
        M.malla([[q(math.sin(t) * 0.74 * k, y - math.cos(t) * w * 0.74 * k) for t in c], [q(math.sin(t) * 0.58 * k, y - math.cos(t) * w * 0.58 * k) for t in c]], 0xFFB62E, 0.0, False)
        for i in range(13):
            t = (i - 6) * 0.27
            e = lambda z, h: q(math.sin(z) * h * k, y - math.cos(z) * w * h * k)
            M.cara([e(t - 0.06, 0.78), e(t, 1.0), e(t + 0.06, 0.78)], 0xFFC93A, 0.0)
        arbol_signo(M, q, w, y + w * 0.72 * k, k)
        hojas_signo(M, q, w, y + w * 1.12 * k, 1.05 * k)
        if olas:
            for i in range(2):
                M.malla([[q(x * (0.62 - i * 0.2), y + w * (1.2 + i * 0.14 + 0.05 * math.sin(x * 5) + o) * k) for x in np.linspace(-1, 1, 9)] for o in (0, 0.07)], 0xF4F8FF, 0.0, False)
    return f


def signo_hogar(M, centro=0.4, k=1.0):
    """A house under the sun, held by two leaves."""
    def f(q, w, largo):
        y = largo * centro
        M.cara([q(math.sin(t) * 0.34 * k, y - w * (0.78 + math.cos(t) * 0.34) * k) for t in np.linspace(0, TAU, 13)[:-1]], 0xFFC83A, 0.0)
        for s in (-1, 1):
            M.cara([q(0, y - w * 0.34 * k, 0.4), q(0, y - w * 0.18 * k, 0.4), q(0.5 * s * k, y + w * 0.16 * k, 0.4), q(0.58 * s * k, y + w * 0.06 * k, 0.4)], 0xF8FCFF, 0.0)
            M.cara([q(0.37 * s * k, y + w * 0.08 * k, 0.4), q(0.37 * s * k, y + w * 0.62 * k, 0.4), q(0.28 * s * k, y + w * 0.62 * k, 0.4), q(0.28 * s * k, y + w * 0.02 * k, 0.4)], 0xF8FCFF, 0.0)
        M.cara([q(-0.1 * k, y + w * 0.24 * k, 0.4), q(0.1 * k, y + w * 0.24 * k, 0.4), q(0.1 * k, y + w * 0.62 * k, 0.4), q(-0.1 * k, y + w * 0.62 * k, 0.4)], 0xF8FCFF, 0.0)
        hojas_signo(M, q, w, y + w * 1.3 * k, 1.0 * k)
    return f


def signo_fuerza(M, centro=0.44, k=1.0):
    """Somebody lifting a bar over their head, between two leaves: strength."""
    def f(q, w, largo):
        y = largo * centro
        p = lambda x, h, o=0.4: q(x * k, y - h * w * k, o)
        for (x0, y0), (x1, y1), g in (((0, 0.3), (0, -0.28), 0.34), ((-0.04, -0.2), (-0.34, -0.9), 0.2), ((0.04, -0.2), (0.34, -0.9), 0.2), ((-0.08, 0.24), (-0.46, 0.5), 0.15), ((0.08, 0.24), (0.46, 0.5), 0.15), ((-0.46, 0.46), (-0.42, 0.98), 0.14), ((0.46, 0.46), (0.42, 0.98), 0.14)):
            t = uni(V(x1 - x0, y1 - y0, 0)) * g / 2
            M.cara([p(x0 - t[1], y0 + t[0]), p(x1 - t[1] * 0.75, y1 + t[0] * 0.75), p(x1 + t[1] * 0.75, y1 - t[0] * 0.75), p(x0 + t[1], y0 - t[0])], 0xF8FCFF, 0.0)
        M.cara([p(math.sin(t) * 0.17, 0.56 + math.cos(t) * 0.19) for t in np.linspace(0, TAU, 11)[:-1]], 0xF8FCFF, 0.0)
        M.cara([p(-0.95, 0.94, 0.8), p(0.95, 0.94, 0.8), p(0.95, 1.05, 0.8), p(-0.95, 1.05, 0.8)], 0xFFC93A, 0.0)
        for s in (-1, 1):
            for x, h in ((0.66, 0.36), (0.82, 0.26)):
                M.cara([p(s * (x - 0.065), 1 - h, 1.0), p(s * (x + 0.065), 1 - h, 1.0), p(s * (x + 0.065), 1 + h, 1.0), p(s * (x - 0.065), 1 + h, 1.0)], 0xFFC93A, 0.0)
        hojas_signo(M, q, w * k, y + w * 1.5 * k, 0.95 * k)
    return f


def banderas(M, signo, x, z, y, ancho, largo, desde, giro=38, muesca=0.075):
    """Four banners, two on each side, turned to be seen from the front and from the sides, as every view of the plates draws them."""
    for sx in (-1, 1):
        for sz in (-1, 1):
            a = sx * (giro if sz > 0 else 180 - giro)
            M.bandera(M.lejos((sx * x, y, sz * z)), ancho, largo, a, signo, M.lejos((sx * desde[0], y + 5, sz * desde[1])), muesca)


def ciencias():
    """The Polar Science Centre: laboratory terraces in steps round the column, spirulina tanks between them, and the observatory
    with its golden telescope under the dome, where the small Commander rests."""
    M = Polo(22)
    G = M.ensancha(24)
    PLANTAS = [0x6FA81E, 0x4E8F1C, 0x9AC23A]
    M.base([(118, 0), (128, 6), (129, 16), (124, 21), (112, 22), (108, 23), (106, 26), (0.01, 26)], 32, 12, (8, 15), (0xA2AEC0, 0xC4CCDA, 0x7888A0), 0.36, 0.94)
    M.torno(0, 0, M.anillo([(104, 26.4, 0xE8BE5C), (101, 26.4, 0xE8BE5C)]), ORO, 32, 0.2, ovalo=0.94)
    torre(M, 26, 346, luces=(70, 137, 218, 276), belugas=((0, 76, 34, 0.1, 0), (180, 96, 34, 0.5, 0), (180, 236, 26, 0.3, 0)))
    for a in (24, 90, 156, 204, 270, 336):
        d, l = dirs(a)
        M.cinta([d * (60 + G) + UP * 26.8, d * (98 + G) + UP * 26.8], 4, 0xFFC94E, UP, 1, 0.0)

    def lab(a, y, reach, w, baja, domos, abierto=(), vides=0):
        P = terraza(M, a, y, reach, w, 8, baja, vides=vides)
        for r, s, la, an, al in domos:
            M.invernadero(P(r, s), a, la, an, al, PLANTAS, 5)
        for r, s, t, c in abierto:
            p = P(r, s)
            if c == "coral":
                M.coral(p, t)
            elif c == "rosa":
                M.flores(p, t * 0.6, ROSA)
                M.coral(p, t * 0.9, 0xB05A94, 0xF0A0CC)
            else:
                M.mata(p, t, HOJA, 4)
        return P

    # left, from the top down
    lab(-124, 268, 122, 38, 40, [(76, 0, 34, 32, 32)], [(48, 20, 9, ""), (46, -20, 9, "")])
    lab(-114, 186, 136, 40, 52, [], [(108, 10, 26, "coral"), (90, -16, 20, "rosa"), (72, 14, 20, "coral"), (60, -14, 15, ""), (112, -14, 12, ""), (88, 20, 14, "rosa"), (54, 18, 12, "")])
    lab(-114, 99, 144, 42, 62, [(104, 0, 38, 37, 43)], [(62, 22, 12, ""), (58, -22, 12, ""), (72, 0, 14, "rosa")])
    # right
    lab(130, 270, 92, 34, 36, [], [(70, 16, 11, ""), (64, -16, 9, "")])
    lab(64, 221, 124, 40, 48, [(90, 4, 32, 33, 34), (60, -14, 18, 18, 24)], [(56, 22, 11, "")])
    lab(64, 140, 140, 40, 54, [], [(112, -8, 24, "coral"), (94, 14, 20, "rosa"), (76, -14, 19, "rosa"), (62, 12, 14, ""), (108, 18, 12, ""), (58, -18, 12, "")])
    lab(136, 96, 100, 36, 48, [(68, 0, 26, 27, 30)], [(44, 18, 9, "")])

    # the tanks, on their brackets between terrace and terrace
    for a, r, y0, y1 in ((-114, 58, 208, 252), (-116, 60, 122, 172), (106, 64, 278, 316), (114, 60, 168, 208), (62, 58, 60, 108), (-150, 54, 200, 246), (150, 54, 122, 168)):
        d, l = dirs(a)
        if y0 not in (278,):
            M.losa(petalo(a, 24 + G, r + 16 + G, 24, 7), y0 - 7, y0, CLARO, CLARO, GRIS)
            M.mensula(a, y0 - 6, r + 4, 18, 26, 22)
        M.tanque(d * (r + G), y0, y1, 6.4, a=a)
        M.losa(petalo(a, 24 + G, r + 12 + G, 21, 7), y1, y1 + 4, CLARO, CLARO, GRIS)

    # the high deck: two wings with hedges, and the poles of the banners
    for a in (-90, 90):
        b = petalo(a, 22 + G, 114 + G, 56, 13, 0.9)
        M.losa(b, 325, 333, CLARO, 0xE6E4DE, GRIS, 0.9)
        d, l = dirs(a)
        M.barra(b, 0.98, 333, 8, 0x6B7480, lambda p, d=d: p @ d < 40 + G)
        M.mensula(a, 326, 96, 44, 27, 44)
        for i in range(17):
            k = (i + 0.5) / 17 * math.pi
            p = d * (64 + G + math.sin(k) * 44) - l * math.cos(k) * 50
            M.mata(p + UP * 332, 7.5, [0x6E8F2A, 0x8AA634, 0x557A20], 3)
        for s in (-1, 1):
            for r in (52, 64):
                M.mata(d * (r + G) + l * s * 46 + UP * 332, 7, [0x6E8F2A, 0x8AA634], 3)
    M.emblema(33, 44, 146, 50, signo_ciencias(M), 0.92)
    banderas(M, signo_ciencias(M, True), 118, 90, 318, 35, 244, (84, 44), 38, 0.1)

    # solar panels round the crown, high by the dome and low outside
    for a, r, w, l_, cae in ((90, 98, 34, 52, 0.5), (111, 98, 24, 48, 0.42), (69, 98, 24, 48, 0.42), (131, 94, 32, 50, 0.16), (149, 92, 28, 44, 0.06), (49, 94, 32, 50, 0.16), (31, 92, 28, 44, 0.06)):
        for s in (-1, 1):
            d, l = dirs(s * a)
            M.placa(d * (r + G) + UP * 354, d - UP * cae, l, l_, w, 3, 2)
            M.tubo([d * (r + G) + UP * 351, d * (r + G - 2) + UP * 333], [1.6], 0x7E8894, 4, 1)

    for a in (0, 180):
        viga(M, a, 351, 58, 108, 17)
    # the observatory
    corona(M, 356, 55, 66)
    M.cupulon(356, 55, 56, None, (-14, 14, 166, 194, 62, 118, -62, -118), 2.6, m=6, n=24)
    for i in range(28):
        d, _ = dirs((i + 0.5) / 28 * 360)
        M.mata(d * (58 + G) + UP * 356, 4.4, HOJA, 2)
    disco_agua(M, 357, 34)
    M.torno(0, 0, M.anillo([(29, 357, 0xD9A84A), (34, 357.5, 0xE8BE5C), (54, 357, 0xCBD2DC)]), CLARO, 36, 0.5)
    # over the water, a round platform on four slender beams: the column goes on open below it
    M.torno(0, 0, [(0.01, 356, GRIS), (26, 356, CLARO), (27, 359, 0xF0F0F2), (24, 360, 0xD9A84A), (0.01, 360, 0xCBD2DC)], CLARO, 20, 0.4)
    for a in (45, 135, 225, 315):
        d, l = dirs(a)
        M.caja(d * (25 + 30 + G) / 2 + UP * 355.5, (7, 3, 5 + G), CLARO, rad(a), 0.4)
        M.cinta([d * 27 + UP * 358.8, d * (28 + G) + UP * 358.8], 2.4, 0xF2B63C, UP, 1, 0.0)
    # the telescope on its mount, seen through the glass; its mouth out of it, up to the right and to the front
    e = uni(V(0.8, 0.5, 0.4))
    c = V(2, 380, 10)
    M.torno(2, 8, [(16, 357, 0xC08A2A), (11, 362, 0xF0C04C), (4, 369, 0xC08A2A), (6, 380, 0xF0C04C)], ORO, 8, 0.4)
    q = lambda t: c + e * t
    for t0, t1, r0, r1, k in ((-38, -31, 3.6, 5, 0xB9801E), (-31, 10, 5.8, 6.2, 0xE8B038), (10, 14, 8, 8, 0xFFD868), (14, 52, 6.6, 7, 0xF8C650), (52, 60, 8.8, 8.8, 0xFFDC70)):
        M.tubo([q(t0), q(t1)], [r0, r1], k, 10, 1, 0.3)
    M.bola(q(60), 6.6, 0x123A5A, 0x4FA8D0, 8, 4, 0.1)
    u = uni(np.cross(e, np.cross(UP, e)))
    M.tubo([q(-12) + u * 10, q(16) + u * 10], [2.8, 3.2], 0xD09A2C, 7, 1, 0.3)
    M.tubo([q(2), q(2) + u * 10], [1.8], 0xB9801E, 5, 1)
    M.bola((0, 413, 0), 5, 0xFFC84A, 0xFFF6D0, 8, 4, 0.0)
    return M.acaba()


def cultivo():
    """The Polar Growing Centre: four floors of glass gardens, each turned from the last, spirulina between them, vines and long banners."""
    M = Polo(23)
    G = M.ensancha(24)
    PL = [0x6FB41E, 0x4E9A1C, 0x9CCB2E]
    M.base([(96, 0), (112, 6), (121, 13), (121, 20), (113, 26), (106, 27), (105, 33), (0.01, 33)], 32, 8, (9, 21), (0x66768E, 0x8292A8, 0xA8B4C6), 0.3, 1.0)
    for i in range(36):
        d, l = dirs(i * 10 + 5)
        M.caja(d * (100 + G) + UP * 33, (15, 3.4, 5), 0xE8BE5C if i % 3 == 0 else CLARO, rad(i * 10 + 5))
    torre(M, 33, 348, luces=(180, 211, 248, 277, 337), belugas=((0, 68, 27, 0.2, 0), (0, 134, 22, 0.2, 0), (180, 150, 26, 0.3, 0), (180, 80, 26, 0.3, 0)))

    def piso(y, a_dom, r_dom, a_ab, r_ab, flor=False, placa=False, w=42):
        P = terraza(M, a_dom, y, r_dom, w, 7, 50, cama=False, vides=9)
        M.invernadero(P(r_dom - 44, 0), a_dom, 40, 36, 32, PL, 6)
        for s in (-1, 1):
            M.mata(P(r_dom - 88, s * 22), 8, PL, 3)
        if placa:
            d, l = dirs(a_dom)
            M.placa(P(r_dom + 3, 0, 22), d - UP * 0.75, l, 38, 42, 3, 2)
            for s in (-1, 1):
                M.tubo([P(r_dom - 2, s * 14), P(r_dom + 2, s * 14, 20)], [1.4], 0x7E8894, 4, 1)
        P = terraza(M, a_ab, y, r_ab, w * 0.86, 7, 44, vides=7, alto=6)
        for i in range(12):
            r, s = r_ab - 8 - (i // 3) * 15, ((i % 3) - 1) * 22 * (0.6 if i < 3 else 1)
            if flor:
                M.flores(P(r, s), 8.5, ROSA if i % 4 else BLANCA)
            else:
                M.mata(P(r, s), 9, PL, 4)

    piso(282, 62, 110, -62, 106)
    piso(225, -118, 118, 118, 90, placa=True)
    piso(167, 62, 118, -62, 106, True, placa=True)
    piso(107, -118, 122, 118, 102, True)
    # the tanks
    for a, r, y0, y1 in ((-58, 54, 292, 332), (122, 50, 236, 272), (62, 46, 234, 270), (-64, 50, 176, 214), (-122, 52, 118, 156), (58, 50, 118, 156), (122, 46, 176, 214), (-122, 50, 292, 332), (180, 40, 60, 96)):
        d, l = dirs(a)
        if a == 180:
            continue
        M.tanque(d * (r + G), y0, y1, 6.0, a=a)
        M.losa(petalo(a, 22 + G, r + 12 + G, 20, 7), y1, y1 + 4, CLARO, CLARO, GRIS)
        M.losa(petalo(a, 22 + G, r + 14 + G, 22, 7), y0 - 4, y0, CLARO, CLARO, GRIS)

    # the high deck: the ring, two long glazed beds to the sides
    M.losa(circulo(76, 40, 1.0, G), 331, 338, 0xB9C2CE, 0xE6E8EE, GRIS, 0.86)
    M.barra(circulo(74, 40, 1.0, G), 1.0, 338, 7, 0x8A94A0)
    for i in range(38):
        d, _ = dirs(i / 38 * 360 + 8)
        M.mata(d * (68 + G) + UP * 337, 7, [0x86A82A, 0xB8B83A, 0x6A9420], 3)
        if i % 2:
            M.liana(d * (74 + G) + UP * 333, M.az.uniform(12, 30), 5)
    for a in (-90, 90):
        d, l = dirs(a)
        M.losa(petalo(a, 60 + G, 122 + G, 24, 9), 329, 337, CLARO, 0xE6E4DE, GRIS, 0.9)
        M.mensula(a, 331, 92, 26, 27, 40)
        M.invernadero(d * (98 + G) + UP * 337, a, 24, 19, 11, PL, 3)
    for a in (0, 180):
        d, l = dirs(a)
        M.mensula(a, 332, 70, 22, 34, 14)
    for a in (-52, 52, 128, -128):
        d, l = dirs(a)
        M.placa(d * (103 + G) + UP * 360, d + UP * 0.2, l, 74, 38, 5, 2)
        for s in (-1, 1):
            M.tubo([d * (132 + G) + l * s * 15 + UP * 364, d * (88 + G) + l * s * 13 + UP * 337], [1.6], 0xA8B0BA, 4, 1)
    M.emblema(40, 44, 142, 48, signo_cultivo_llano(M), 0.92)
    banderas(M, signo_cultivo(M), 121, 92, 329, 34, 258, (100, 16))
    disco_agua(M, 358, 36)
    M.torno(0, 0, M.anillo([(31, 358.5, 0xE8B844), (40, 358.5, 0xE8B844), (56, 358, 0x7A8A5A)]), CLARO, 36, 0.4)

    for a in (0, 90, 180, 270):
        viga(M, a, 352, 60, 96 if a % 180 == 0 else 84, 13)
    # the crown
    corona(M, 357, 58, 68)
    M.cupulon(357, 58, 49, PL, (0, 45, 90, 135, 180, 225, 270, 315), 2.0, m=6, n=24)
    for i in range(26):
        d, _ = dirs(i / 26 * 360)
        M.mata(d * (55 + G) + UP * 358, 8, PL, 3)
    M.torno(0, 0, [(6.5, 404, 0xB9801E), (5.5, 408, 0xE8B844), (5, 420, 0xF6D26A), (3, 420, 0xB9801E), (0.01, 417, 0xFFF0B0)], ORO, 8, 0.2)
    for a in (0, 90, 180, 270):
        d, l = dirs(a)
        M.cinta([d * (61 + G) + UP * 356, d * (70 + G) + UP * 354, d * (72 + G) + UP * 346], 7, 0xF2B63C, d + UP, 3, 0.0)
    return M.acaba()


def convivencia():
    """The Polar Living-together Centre: the forum in its tilted ring, terraces of meeting, nursery and dining, great leaves at the crown."""
    M = Polo(24)
    G = M.ensancha(24)
    PL = [0x7DBE22, 0x5AA01C, 0xA6D22E]
    M.base([(100, 0), (116, 6), (123, 13), (123, 20), (114, 27), (108, 28), (107, 33), (0.01, 33)], 32, 8, (9, 21), (0x66768E, 0x8292A8, 0xA8B4C6), 0.34, 1.0)
    for i in range(36):
        d, l = dirs(i * 10 + 5)
        M.caja(d * (101 + G) + UP * 33, (15, 3, 5), 0xE8BE5C if i % 3 == 0 else CLARO, rad(i * 10 + 5))
    torre(M, 33, 346, luces=(224, 276, 300, 330), belugas=((0, 178, 32, 0.8, 0), (0, 110, 28, 0.25, 0), (0, 62, 32, 0.25, 0), (180, 190, 30, 0.6, 0), (180, 120, 30, 0.3, 0)))

    def jardin(P, ps, t=9):
        for i, (r, s, c) in enumerate(ps):
            if c == "f":
                M.flores(P(r, s), t, ROSA if i % 3 else 0xF0B0D8)
            else:
                M.mata(P(r, s), t * 1.1, PL, 4)

    # low gardens
    for a, r in ((-62, 104), (62, 98), (-125, 92), (125, 96)):
        P = terraza(M, a, 94, r, 36, 7, 44, cama=False, vides=6)
        jardin(P, [(r - 12, 0, "f"), (r - 14, 18, "g"), (r - 14, -18, "g"), (r - 32, 20, "f"), (r - 32, -20, "f"), (r - 34, 0, "g"), (r - 52, 12, "g"), (r - 52, -12, "f")])
    # the nursery's glass house, with its games
    P = terraza(M, -62, 141, 130, 46, 9, 52, cama=False, vides=9)
    M.invernadero(P(82, 0), -62, 42, 39, 37, [0x7DBE22, 0xF2A03A, 0x5AA01C, 0xE8506A, 0x9A5AD0, 0xF6D23A], 5, luz=0xF6D890, cama=0xE0A848)
    jardin(P, [(38, 28, "g"), (38, -28, "g"), (118, 0, "g")])
    P = terraza(M, 146, 141, 108, 40, 9, 50, cama=False, vides=8)
    M.invernadero(P(64, 0), 146, 36, 33, 32, PL, 5)
    d, l = dirs(-20)  # the games' rainbow, in it
    for i, k in enumerate((0xF0503A, 0xF6B83A, 0x5CC84A, 0x3A9AE0)):
        f = lambda e: [P(94, -4) + l * math.cos(q) * e + UP * math.sin(q) * e for q in np.linspace(0, math.pi, 9)]
        M.malla([f(22 - i * 3.6), f(18.6 - i * 3.6)], k, 0.0, False)
    # the dining terrace with its parasols
    P = terraza(M, 66, 141, 122, 46, 9, 52, cama=False, vides=9)
    for r, s in ((96, 14), (72, -22), (98, -20)):
        M.tubo([P(r, s), P(r, s, 27)], [1.0], 0x8A6A3A, 4, 1)
        q = P(r, s)
        M.torno(q[0], q[2], [(17, q[1] + 22, 0xD9A24A), (8, q[1] + 28, 0xF6E2B0), (0.01, q[1] + 32, 0xFFF2CC)], 0xF0D9A0, 8, 0.4)
        M.torno(q[0], q[2], [(7, q[1] + 8, 0xC89A5A), (0.01, q[1] + 8, 0xE0B878)], 0xC89A5A, 7, 0.6)
        for i in range(4):
            e, _ = dirs(i * 90 + 30)
            for k in (0, 90):
                M.gente(q + e * 11, 30 + k, 13)
    jardin(P, [(44, -30, "f"), (52, 26, "g"), (40, 30, "f"), (60, 30, "g"), (50, -34, "g")], 10)
    M.tubo([P(56, 22), P(56, 22, 14)], [1.6, 1.0], 0x6A4A2A, 4, 1)
    M.copa(tuple(P(56, 22, 22)), 11, 10, PL, 12)

    # the forum: its round floor, the steps behind the stage, warm walls, people, and the ring that turns round it, high in front
    def alrededor(r, a0, a1, n=30, ov=0.82):
        return [(math.sin(rad(a0 + (a1 - a0) * i / n)) * (r + G), math.cos(rad(a0 + (a1 - a0) * i / n)) * (r * ov + G)) for i in range(n + 1)]
    NF = 48
    F = circulo(100, NF, 0.86, G)
    M.losa(F, 214, 226, 0xD9C6A0, 0xF0EFEC, 0xC8A468, 0.86)
    for a in (-60, 60, -122, 122):
        M.mensula(a, 217, 82, 24, 27, 50, luz=True)
    for i in range(4):  # the steps, at the back
        r0, r1, h = 84 - i * 11, 73 - i * 11, 226 + (4 - i) * 5.4
        f = lambda r, y: [V(x, y, z) for x, z in alrededor(r, 108, 252, 18, 0.86)]
        M.malla([f(r1, h - 5.4), f(r1, h), f(r0, h)], np.array([lin(0xB98448), lin(0xE8C07A), lin(0xF6DCA4)]), 0.7, False)
        for j in range(9):
            x, z = alrededor((r0 + r1) / 2, 116 + i * 4, 244 - i * 4, 8, 0.86)[j]
            if abs(x) > 26:
                M.gente((x, h, z), 0, 12)
    for a0, a1 in ((50, 76), (-76, -50)):  # warm walls by the column
        f = lambda y: [V(x, y, z) for x, z in alrededor(40, a0, a1, 4, 0.95)]
        M.malla([f(226), f(262), f(300)], np.array([lin(0xF6C468), lin(0xFFE6AC), lin(0xD9A650)]), 0.0, False)
    for i, k in enumerate((0xF07AB4, 0xF6C83A, 0x5FCBE4, 0xA884F0, 0xF07AB4, 0xF6C83A)):  # the stage's curtain
        f = lambda y: [V(x, y, z) for x, z in alrededor(42, 50 + i * 4.4, 54.4 + i * 4.4, 1, 0.95)]
        M.malla([f(228), f(284)], np.array([lin(k), mezcla(k, 0xFFFFFF, 0.45)]), 0.0, False)
    for a, r in ((-48, 66), (-62, 74), (-36, 70), (44, 64), (56, 76), (68, 66), (34, 74), (-78, 70), (80, 74)):
        d, l = dirs(a)
        M.gente(M.lejos(d * r * V(1, 1, 0.86)) + UP * 226, 0, 15, 0x8A2A3A if a == 44 else 0x1E222C)
        p = M.lejos(d * (r + 9) * V(1, 1, 0.86))
        M.torno(p[0], p[2], [(5, 233, 0xB9814A), (0.01, 233.4, 0xE0B878)], 0xB9814A, 6, 0.6)
    NA = 60
    aro = lambda r, dy: [V(x, 268 + 27 * math.cos(i / NA * TAU) + dy, z) for i, (x, z) in enumerate(alrededor(r, 0, 360, NA, 0.8)[:-1])]
    M.malla([aro(101, -4), aro(108, -7), aro(111, -2), aro(110, 5), aro(101, 7), aro(99, 2), aro(101, -4)], np.array([lin(c) for c in (0xE8B858, 0xD0D2D8, 0xF2F2F2, 0xFAFAF8, 0xF0EFEC, 0xF6D694, 0xE8B858)]), 0.6)
    R = aro(106, 6)
    for i in range(NA):
        if 6 < i < NA - 6:  # (its front, over the water, stays clean)
            if i % 2:
                M.mata(R[i], 8.5, PL, 3)
            if i % 2 or i % 3 == 0:
                M.liana(R[i] - UP * 6, M.az.uniform(12, 26), 6)
    for i in range(NF):  # the forum's hanging gardens
        x, z = F[i]
        if abs(x) > 70:
            p = V(x * 0.985, 226, z * 0.985)
            if abs(x) > 104 or z < 0:
                M.mata(p, 8.5, PL, 3)
            M.liana(p - UP * 4 + V(x, 0, z) * 0.015, M.az.uniform(18, 38), 6.4)
            if i % 3 == 0:
                M.flores(p * V(0.96, 1, 0.96) + UP * 2, 9, ROSA)

    for s in (-1, 1):  # the glass houses of the forum, that the plates show from the sides
        M.invernadero(M.lejos((s * 66, 226, 40)), 90 * s, 24, 25, 30, PL, 4)

    # the high deck, a lens: warm lights under it, vines all round it
    b = circulo(128, NF, 0.66)
    B = lambda i, k, y: M.lejos((b[i][0] * k, y, b[i][1] * k))
    M.malla([[B(i, k, y) for i in range(NF)] for k, y in ((0.4, 330), (0.78, 322), (0.96, 324), (1.0, 329), (0.96, 335), (0.88, 336), (0.86, 334), (0.52, 340))], np.array([lin(c) for c in (0xF0BC60, 0xFFDC98, 0xC8CEDA, 0xF2F4FA, 0xFAFBFF, 0xF2F4FA, 0x6A8A2E, 0x5A7A28)]), 0.5)
    for i in range(70):  # its garden, that one sees from above
        a = i * 2.39996
        k = 0.58 + 0.27 * ((i * 0.618) % 1)
        p = M.lejos((math.sin(a) * 128 * k, 336, math.cos(a) * 84 * k))
        if math.hypot(p[0], p[2]) > 64 + G:
            M.flores(p, 9, ROSA if i % 2 else 0xF0B0D8) if i % 5 < 2 else M.mata(p, 11, PL, 4)
    for s in (-1, 1):
        M.caja((s * (92 + G), 335, 0), (52, 5, 9), 0xF2F4FA)
        M.caja((s * (78 + G), 340, 0), (22, 0.8, 5), 0xFFC94E, 0, 0.0)
    for a in (-60, 60, -122, 122):
        d, l = dirs(a)
        M.mensula(a, 328, 78, 20, 28, 34)
        p = M.lejos(d * V(82, 0, 66)) + UP * 322
        M.cara([p - l * 7 - UP * 2, p + l * 7 - UP * 2, p + l * 7 + UP * 5, p - l * 7 + UP * 5], 0xFFD25A, 0.0)
    for i in range(NF):
        if abs(b[i][0]) > 40:
            M.liana(B(i, 0.9, 324), M.az.uniform(12, 36), 6.4)
            if i % 2:
                M.liana(B(i, 0.72, 324), M.az.uniform(16, 38), 6)
    for a in (-52, 52, 128, -128):
        d, l = dirs(a)
        M.placa(d * (112 + G) + UP * 354, d + UP * 0.5, l, 72, 46, 4, 3, redondo=0.3)
        M.tubo([d * (118 + G) + UP * 350, d * (98 + G) + UP * 332], [2.4], 0xC4C6CE, 5, 1)
    M.emblema(40, 44, 142, 48, signo_convivencia(M, 0.46, 0.78), 0.92)
    banderas(M, signo_convivencia(M), 128, 94, 316, 39, 240, (92, 32), 38, 0.11)
    disco_agua(M, 352, 34)
    M.torno(0, 0, M.anillo([(29, 352.5, 0xE8B844), (38, 352.5, 0xE8B844), (55, 352, 0x7A8A5A)]), CLARO, 36, 0.4)

    for s in (-1, 1):  # the two white bands of the plan, one through the other
        f = lambda k, h: [V(s * 20 + math.sin(i / 44 * TAU) * (96 * k + G), h, math.cos(i / 44 * TAU) * (70 * k + G)) for i in range(44)]
        M.malla([f(1.03, 336), f(1.03, 341), f(0.95, 341), f(0.95, 336)], np.array([lin(0xE0A838), lin(0xFAFBFF), lin(0xFAFBFF), lin(0xE0A838)]), 0.4)

    # the crown: its dome, the pointed arches front and back, the great leaves
    corona(M, 351, 56, 66)
    M.cupulon(351, 56, 49, PL, (), 2.0, m=6, n=24)
    for i in range(28):
        d, _ = dirs(i / 28 * 360)
        M.mata(d * (53 + G) + UP * 352, 8.5, PL, 3)
    for a in (0, 90, 180, 270):
        d, l = dirs(a)
        if a % 180 == 0:
            for s in (-1, 1):
                P = curva([l * s * 40 + d * (53 + G) + UP * 351, l * s * 43 + d * (50 + G) + UP * 366, l * s * 30 + d * (36 + G * 0.7) + UP * 388, l * s * 9 + d * (12 + G * 0.25) + UP * 408, UP * 420], 10)
                g = np.linspace(4.4, 1.6, 11)
                M.malla([[p - l * e, p - l * e * 0.5 + d * 3.4 + UP * 2, p + l * e * 0.5 + d * 3.4 + UP * 2, p + l * e] for p, e in zip(P, g)], np.array([[lin(0xE0A838), lin(0xF6F4EC), lin(0xF6F4EC), lin(0xE0A838)]] * 11), 0.4, False)
        else:
            P = [d * (57 + G) * math.cos(k) + UP * (351 + 51 * math.sin(k)) for k in np.linspace(0, math.pi / 2, 9)]
            M.malla([[p - l * 3 * e, p + d * 1.5 + UP, p + l * 3 * e] for p, e in zip(P, np.linspace(1.2, 0.4, 9))], 0xF0E6C8, 0.4, False)
    M.torno(0, 0, [(6, 396, 0xE0A838), (3.4, 406, 0xF2C85A), (0.01, 420, 0xFFE69A)], ORO, 8, 0.2)

    for s in (-1, 1):
        hoja_grande(M, [M.lejos(p) for p in ((s * 33, 306, 40), (s * 41, 336, 56), (s * 57, 362, 66), (s * 80, 388, 72))], V(s * -0.12, 0.35, 1), 10)

    for a, r0, r1 in ((0, 60, 112), (180, 60, 112), (90, 100, 150), (-90, 100, 150)):
        hoja_llana(M, a, r0, r1, 17, 342, 5)
    return M.acaba()


def pisos(M, PL, vides=8):
    """What the main building and the homes share: a terrace with a lit glass house, or with people, parasols and garden."""
    def piso(a, y, reach, w, baja=46, casa=None, cosas=(), alto=5, r0=22, n=vides):
        P = terraza(M, a, y, reach, w, 7, baja, vides=n, alto=alto, r0=r0)
        if casa:
            r, s, la, an, al = casa
            M.invernadero(P(r, s), a, la, an, al, PL, 5, cuarto=True)
        for que, r, s, *t in cosas:
            p = P(r, s)
            if que == "mata":
                M.mata(p, t[0], PL, 4)
            elif que == "arbol":
                M.tubo([p, p + UP * t[0]], [1.8, 1.2], 0x7A5630, 4, 1)
                M.copa(tuple(p + UP * t[0] * 1.35), t[0] * 0.72, t[0] * 0.6, PL, 14)
            elif que == "flor":
                M.flores(p, t[0], ROSA if len(M.v) % 3 else 0xF0B0D8)
            elif que == "gente":
                M.gente(p, t[1] if len(t) > 1 else 0, t[0])
            elif que == "reno":
                M.bestia(p, t[1], t[0])
            elif que == "sombrilla":
                M.sombrilla(p, 15, 25)
        return P
    return piso


def maestro():
    """The Polar Main Building: terraces that open to the front and to the back by turns, the tree of light under its crown's
    dome, white claws round it, the great shield over the water."""
    M = Polo(25)
    G = M.ensancha(25)
    PL = [0x7DBE22, 0x5AA01C, 0xA6D22E]
    M.base([(100, 0), (117, 5), (125, 11), (125, 19), (118, 25), (112, 26), (110, 30), (0.01, 30)], 32, 8, (6, 17), (0x7888A0, 0x92A0B4, 0xB4BECE), 0.36, 1.0)
    for i in range(40):
        d, _ = dirs(i / 40 * 360 + 7)
        if abs(d[0]) > 0.36:
            M.mata(d * (97 + G) + UP * 30, M.az.uniform(6, 9), PL, 3)
            if i % 3 == 0:
                M.cinta([d * (72 + G) + UP * 30.6, d * (88 + G) + UP * 30.6], 7, 0xFFC94E, UP, 1, 0.0)
    M.barra(circulo(107, 38, 1.0, G), 1.0, 30, 8, 0x7A828C, lambda p: abs(p[0]) < 52)
    torre(M, 30, 334, 28, 31, 36, luces=(74, 136, 204, 224), belugas=((0, 200, 30, 0.45, 0), (0, 160, 34, 0.6, 0), (0, 108, 34, 0.6, 0), (180, 160, 34, 0.6, 0), (180, 108, 34, 0.6, 0)))
    M.beluga(lambda y: 33 + G - MURO, 0, 52, 28, 0.0)
    piso = pisos(M, PL)
    for s in (-1, 1):
        piso(s * 43, 90, 98, 21, 34, (76, 0, 18, 17, 22), (("mata", 92, 12, 6), ("mata", 92, -12, 6)), r0=34, n=5)
        piso(s * 136, 80, 82, 22, 30, None, (("arbol", 66, 0, 10), ("mata", 72, 10, 6), ("mata", 58, -10, 6)), n=4)
        piso(s * 136, 144, 158, 41, 58, (90, 0, 44, 32, 23), (("mata", 146, 0, 8), ("mata", 136, 24, 8), ("mata", 136, -24, 7), ("gente", 128, 12, 13), ("gente", 128, -14, 13)))
        piso(s * 50, 184, 100, 27, 40, None, (("flor", 84, 0, 8), ("flor", 76, 16, 8), ("flor", 76, -16, 7), ("gente", 64, 6, 13), ("mata", 62, 18, 7), ("mata", 60, -16, 7)), r0=36, n=5)
        piso(s * 136, 184, 86, 26, 36, None, (("mata", 72, 12, 7), ("mata", 72, -12, 7)), n=4)
        piso(s * 136, 240, 160, 42, 60, (92, 0, 40, 34, 31), (("arbol", 146, 0, 11), ("mata", 138, 22, 9), ("mata", 138, -22, 9), ("gente", 134, 10, 13), ("gente", 60, 26, 13)))
        P = piso(s * 56, 296, 182, 42, 62, None, (("arbol", 164, 14, 11), ("arbol", 160, -18, 12), ("mata", 170, 0, 8), ("flor", 118, 30, 9), ("flor", 106, 32, 8), ("gente", 144, 30, 15), ("gente", 132, 32, 15), ("gente", 92, 30, 15), ("mata", 78, 28, 9), ("mata", 78, -28, 9)))
        M.invernadero(P(112, -4), s * 56, 26, 22, 22, PL, 4, cuarto=True)
        piso(s * 122, 292, 108, 34, 44, None, (("arbol", 88, 0, 12), ("mata", 78, 20, 8), ("mata", 78, -20, 8)), n=6)

    # the crown: a dish with a white wing to each side, its boughs under it, the ring of glass houses and the garden
    NB = 60
    b = [(math.sin(t) * (106 + 42 * abs(math.sin(t)) ** 7), math.cos(t) * 106) for t in np.linspace(0, TAU, NB + 1)[:-1]]
    B = lambda i, k, y: M.lejos((b[i][0] * k, y, b[i][1] * k))
    M.malla([[B(i, k, y) for i in range(NB)] for k, y in ((0.32, 326), (0.7, 335), (0.96, 339), (1.0, 343), (0.97, 347), (0.0, 348))], np.array([lin(c) for c in (0xF0C878, 0xDCE4F6, 0xE6ECFA, 0xFAFCFF, 0xFAFCFF, 0xFAFCFF)]), 0.6)
    for a in (-50, 50, -76, 76, 130, -130, 104, -104):
        M.costilla(a, [(28, 258), (31, 292), (52, 320), (92, 336), (138 if abs(abs(a) - 90) < 20 else 116, 342)], (9, 10, 12, 11, 3), 5, CLARO, 1.6, 14)
    for i in range(NB):
        if abs(b[i][0]) > 44:
            M.liana(B(i, 0.9, 338), M.az.uniform(14, 38), 6)
            if i % 2:
                M.liana(B(i, 0.7, 335), M.az.uniform(14, 34), 6)
    n = 48
    f = lambda r, y: [V(math.sin(i / n * TAU) * (r + G), y, math.cos(i / n * TAU) * (r + G)) for i in range(n)]
    M.faja(circulo(99, n, 1.0, G), 1.0, 347, 354, [(0xF2B448, 0xFFE08C), (0xFFCB62, 0xFFEAB0), (0xF6C050, 0xFFE49A)], 0.0, 0xB99A60, 0.4)
    M.vidrio.malla([f(99, 354), f(96, 362), f(88, 366), f(80, 362), f(78, 348)], 0xA8DCFA, 0.0)
    for i in range(0, n, 2):
        d, l = dirs(i / n * 360)
        P = [d * (r + G) + UP * y for r, y in ((100, 348), (99.6, 354), (96.6, 362.6), (88, 366.8), (79.6, 362.6), (77, 348))]
        M.malla([[p - l * 0.6, p + l * 0.6] for p in P], 0xF4F8FF, 0.2, False)
        if i % 4:
            M.mata(d * (90 + G) + UP * 352, 9.5, PL, 4)
        else:
            M.gente(d * (88 + G) + UP * 348, i / n * 360, 13)
    M.torno(0, 0, M.anillo([(76, 348, 0xF4F7FF), (76, 351, 0xF4F7FF), (72, 351, 0xF4F7FF), (72, 348, 0xF4F7FF)]), CLARO, n, 0.4)
    for r0, r1, c in ((44, 72, 0x6CA82A), (77, 96, 0xD8C878)):  # the ground of the garden and that of the glass ring
        M.malla([f(r1, 348.6), f(r0, 348.6)], c, 0.2)
    for i in range(80):
        d, _ = dirs(i * 137.5)
        r = G + 49 + 20 * ((i * 0.618) % 1)
        M.flores(d * r + UP * 349, 7, ROSA) if i % 4 == 0 else M.mata(d * r + UP * 349, M.az.uniform(8, 12), PL, 3)
    M.torno(0, 0, M.anillo([(44, 348, 0xE8B844), (44, 352, 0xFAFCFF), (34, 352, 0xFAFCFF), (34, 349, 0xE8B844)]), CLARO, 36, 0.3)
    disco_agua(M, 350, 38)
    for a, r1 in ((0, 122), (180, 122), (90, 112), (-90, 112)):  # its four spears of light
        lanza(M, a, 367.5, 40, r1, 10)
    for a in (90, -90):  # a round glass house at each side, its leaf over it
        d, l = dirs(a)
        o = d * (122 + G)
        borde = [o + (d * math.cos(t) + l * math.sin(t)) * 27 for t in np.linspace(0, TAU, 19)[:-1]]
        for k0, k1, h0, h1, c in ((1.0, 1.0, 344, 353, 0xF6D070), (1.06, 0.94, 353, 354, 0xFAFCFF)):
            M.malla([[o + (p - o) * k0 + UP * h0 for p in borde], [o + (p - o) * k1 + UP * h1 for p in borde]], c, 0.2)
        M.malla([[p + UP * 352 for p in borde], [o + UP * 352] * 18], 0x9ACB48, 0.2)
        M.vidrio.malla([[o + (p - o) * k + UP * h for p in borde] for k, h in ((0.95, 354), (0.7, 361), (0.0, 364))], 0xA8DCFA, 0.0)
        hoja_llana(M, a, 94, 154, 17, 364, -5)

    # the tree of light, over the water, and its golden boughs under the dome, front and back
    luz = lambda t: mezcla(0xFFD86A, 0xF4FFFF, t)
    ramas = [([V(0, 350, 0), V(0, 368, 0), V(0, 398, 0)], (3.4, 1.4))]
    for i in range(7):
        d, _ = dirs(i / 7 * 360 + 90)
        h = 360 + (i % 3) * 4
        ramas.append(([V(0, h, 0), d * 14 + UP * (h + 9), d * 27 + UP * (h + 24)], (2.4, 1.0)))
        ramas.append(([d * 14 + UP * (h + 9), d * 27 + UP * (h + 11), d * 36 + UP * (h + 17)], (1.5, 0.8)))
        for p in (d * 27 + UP * (h + 25), d * 36 + UP * (h + 18), d * 20 + UP * (h + 19)):
            M.bola(p, 2.0, 0xBFF4FF, 0xFFFFFF, 5, 3, 0.0)
    for ps, r in ramas:
        M.tubo(ps, r, 0xFFE9A0, 5, 4, 0.0, 0xF6FFFF)
    # and drawn in light over the front of the crown, and over its back: its trunk from the shield, golden boughs along the rim
    # and white branches up the dome, between the two white wings that open from the tower
    def fuera(x, h):
        return 107.0 + G if h < 350 else max(math.sqrt(max(0.0, (78 + G) ** 2 * (1 - min(1, (h - 348) / 60) ** 2) - x * x)) + 2, (107.0 + G) * max(0, 1 - (h - 350) / 8))
    for z in (1, -1):
        def trazo(ps, g0, g1, c0, c1, m=8):
            P = curva([V(x, h, 0) for x, h in ps], m)
            T = np.gradient(P, axis=0)
            filas = []
            for i, (p, t) in enumerate(zip(P, T)):
                t = uni(t)
                g = g0 + (g1 - g0) * i / m
                filas.append([V(p[0] + e * -t[1] * g, p[1] + e * t[0] * g, z * fuera(p[0], p[1])) for e in (-1, 1)])
            M.malla(filas, np.array([mezcla(c0, c1, i / m) for i in range(m + 1)]), 0.0, False)
        trazo([(0, 326), (0, 346), (0, 372), (0, 392)], 6.5, 1.2, 0xFFF3BE, 0xFFFFFF)
        for s in (-1, 1):
            trazo([(s * 2, 330), (s * 9, 343), (s * 26, 350), (s * 48, 354)], 4.0, 1.4, 0xFFF3BE, 0xFFC94E)
            trazo([(s * 2, 336), (s * 8, 352), (s * 20, 362), (s * 30, 380)], 3.0, 0.9, 0xFFE9A0, 0xFFFFFF)
            trazo([(0, 356), (s * 7, 368), (s * 15, 374), (s * 24, 373)], 2.0, 0.8, 0xFFFFFF, 0xDFFBFF, 6)
            trazo([(0, 366), (s * 5, 378), (s * 13, 388)], 1.8, 0.7, 0xFFFFFF, 0xDFFBFF, 6)
            P = curva([M.lejos(p) for p in ((s * 30, 296, z * 60), (s * 42, 322, z * 92), (s * 74, 343, z * 100), (s * 118, 354, z * 80))], 10)
            ala = np.array([[lin(0xD0DCF4), lin(0xFAFCFF), lin(0xF4F8FF)]] * 11)
            M.malla([[p - UP * e, p + V(0, 0, z * e * 0.5), p + UP * e * 0.8] for p, e in zip(P, np.linspace(15, 2, 11))], ala, 0.4, False)
            P = curva([M.lejos(p) for p in ((s * 24, 300, z * 60), (s * 31, 328, z * 98), (s * 45, 350, z * 103), (s * 40, 378, z * 68))], 10)
            M.malla([[p - V(s * e, 0, 0), p + V(0, 0, z * e * 0.6), p + V(s * e, 0, 0)] for p, e in zip(P, np.linspace(9, 0.6, 11))], ala, 0.4, False)

    # the dome, open at its top, and the white claws round it
    M.cupulon(348, 74, 57, None, (), 2.0, m=6, n=24)
    for a, r, h in ((-64, 84, 404), (64, 84, 404), (-36, 82, 402), (36, 82, 402), (116, 84, 404), (-116, 84, 404), (144, 82, 402), (-144, 82, 402)):
        d, l = dirs(a)
        r += G
        P = curva([d * (r + 2) + UP * 344, d * (r + 9) + UP * 368, d * (r + 1) + UP * 392, d * (r - 16) + UP * (h + 8)], 10)
        g = [9.5 * (1 - (i / 10) ** 2.2) + 0.3 for i in range(11)]
        M.malla([[p - l * e, p + d * e * 0.8 + UP * e * 0.3, p + l * e, p - d * e * 0.3] for p, e in zip(P, g)], np.array([[lin(0xDCE4F4), lin(0xFAFCFF), lin(0xDCE4F4), lin(0xC4D0E8)]] * 11), 0.3)
    # the panels on its wings: those behind, higher
    for s in (-1, 1):
        for z, x, y in ((1, 112, 362), (-1, 96, 376)):
            M.placa(M.lejos((s * x, y, z * 58)), V(s * 0.86, -0.46, z * 0.36), V(-s * 0.42, 0, z * 0.9), 66, 44, 3, 3, redondo=0.35, doble=True)
            M.tubo([M.lejos((s * x, y - 3, z * 58)), M.lejos((s * (x - 8), 344, z * 54))], [2.2], 0xC4CCDC, 5, 1)

    for a in (0, 180):
        M.escudo(dirs(a)[0] * (60 + G) + UP * 330, a, 35, 99, signo_maestro(M, 0.43, 0.86, True))
    f = signo_maestro(M, 0.42)
    for s in (-1, 1):
        M.bandera(M.lejos((s * 141, 288, 96)), 31, 206, s * 38, f, M.lejos((s * 112, 293, 80)), 0.14)
        M.bandera(M.lejos((s * 118, 336, 0)), 41, 252, s * 90, f, M.lejos((s * 96, 338, 0)), 0.13)
    M.emblema(37, 46, 148, 52, signo_maestro(M, 0.42, 0.84, True), 0.95)
    return M.acaba()


def residencias():
    """The Polar Residence: homes under glass and terraces for every species, by turns to the front and to the back, a crown of
    leaves round its open garden, shields down the water."""
    M = Polo(26)
    G = M.ensancha(17)
    PL = [0x7DBE22, 0x5AA01C, 0xA6D22E]
    M.base([(98, 0), (115, 5), (123, 11), (123, 19), (116, 25), (110, 26), (108, 31), (0.01, 31)], 32, 8, (5, 17), (0x66768E, 0x8292A8, 0xA8B4C6), 0.36, 1.0)
    for i in range(40):
        d, _ = dirs(i * 9 + 4.5)
        if abs(d[0]) > 0.4:
            M.mata(d * (98 + G) + UP * 31, M.az.uniform(5, 7.5), PL, 3)
            if i % 4 == 0:
                M.flores(d * (91 + G) + UP * 31, 6, ROSA)
    for a in (-24, 24, 90, -90, 156, 204):
        d, l = dirs(a)
        M.cinta([d * (60 + G) + UP * 31.6, d * (88 + G) + UP * 31.6], 9, 0xFFC94E, UP, 1, 0.0)
    torre(M, 31, 332, 20, 24, 30, luces=(100, 186, 236, 262), belugas=((0, 246, 26, 0.5, 0), (0, 92, 20, 0.5, 0), (0, 52, 24, 0.1, 0), (180, 246, 26, 0.5, 0), (180, 92, 20, 0.5, 0)))
    piso = pisos(M, PL)
    V_ = lambda *q: tuple(q)
    # to the front: the glass houses
    piso(-60, 67, 84, 28, 36, (56, 0, 21, 21, 27), V_(("mata", 74, 12, 5)), r0=26, n=4)
    piso(60, 67, 86, 26, 36, (50, 0, 17, 18, 23), V_(("flor", 72, 8, 7), ("flor", 74, -8, 6), ("mata", 66, 14, 6)), r0=26, n=4)
    piso(-60, 131, 136, 38, 54, (80, -4, 42, 31, 42), V_(("reno", 74, 35, 34, 90), ("flor", 122, 6, 7), ("flor", 116, 22, 7), ("flor", 120, -14, 7), ("gente", 96, 34, 13)))
    piso(60, 200, 122, 37, 52, (68, -2, 33, 30, 37), V_(("flor", 108, 0, 8), ("flor", 104, 18, 8), ("mata", 102, -18, 8), ("mata", 92, 28, 7)))
    piso(-60, 272, 134, 37, 50, (72, -2, 35, 30, 33), V_(("flor", 116, 6, 8), ("flor", 110, 22, 8), ("mata", 118, -12, 8), ("mata", 100, 30, 7)))
    piso(60, 272, 124, 37, 50, (70, -2, 33, 30, 33), V_(("flor", 108, 8, 8), ("flor", 98, 28, 7), ("mata", 112, -8, 8), ("reno", 62, 33, 17, -90)))
    # to the back: people, parasols and trees
    aire = lambda r: V_(("sombrilla", r - 42, 2), ("gente", r - 28, 6, 17), ("gente", r - 18, -4, 17), ("arbol", r - 66, 12, 15), ("flor", r - 62, -14, 9), ("flor", r - 54, 22, 8), ("mata", r - 78, -8, 10))
    piso(-116, 196, 134, 36, 50, None, aire(134))
    piso(116, 122, 120, 35, 48, None, aire(120))
    piso(-120, 262, 104, 33, 42, None, aire(104), n=5)
    piso(120, 262, 104, 33, 42, None, aire(104), n=5)
    piso(116, 192, 108, 33, 42, None, aire(108), n=5)
    piso(-116, 122, 100, 32, 40, None, aire(100), n=5)
    # the garden that crosses in front of the water, and behind
    for z in (0, 180):
        arco = [dirs(z + k)[0] * (54 + G) for k in np.linspace(-72, 72, 19)]
        den = [dirs(z + k)[0] * TRONCO for k in np.linspace(72, -72, 19)]
        M.malla([[p + UP * 193 for p in arco], [p + UP * 200 for p in arco], [q + UP * 200 for q in reversed(den)], [q + UP * 193 for q in reversed(den)]], np.array([lin(0xE4EAF8), lin(CLARO), lin(CLARO), lin(GRIS)]), 0.5, False)
        for i in range(29):
            d, _ = dirs(z + (i - 14) * 5)
            M.flores(d * (45 + G) + UP * 200, M.az.uniform(8, 10), ROSA if i % 2 else 0xF0B0D8) if i % 3 != 1 else M.mata(d * (45 + G) + UP * 200, 11, PL, 5)
            M.liana(d * (53 + G) + UP * 198, M.az.uniform(6, 13), 4)

    # the crown: two thin decks, the open garden in its bowl with its lit room
    NB = 56
    for y, r, ov, punta in ((326, 92, 0.8, 46), (343, 88, 0.86, 26)):
        b = [(math.sin(t) * (r + punta * abs(math.sin(t)) ** 5), math.cos(t) * r * ov) for t in np.linspace(0, TAU, NB + 1)[:-1]]
        M.malla([[M.lejos((x * k, y + h, z * k)) for x, z in b] for k, h in ((0.3, -8), (0.8, -4), (1.0, 0), (0.95, 3.6), (0.0, 4))], np.array([lin(c) for c in (0xF0C878, 0xDCE4F6, 0xFAFCFF, 0xFAFCFF, 0xFAFCFF)]), 0.6)
        for i, (x, z) in enumerate(b):
            if abs(x) > 40:
                M.liana(M.lejos((x * 0.86, y - 3, z * 0.86)), M.az.uniform(14, 34), 6)
                if i % 3 == 0:
                    M.flores(M.lejos((x * 0.84, y + 2, z * 0.84)), 8, ROSA)
                elif i % 3 == 1:
                    M.mata(M.lejos((x * 0.84, y + 2, z * 0.84)), 8, PL, 4)
    M.torno(0, 0, M.anillo([(30, 326, 0xF0D090), (44, 336, 0xE8EEFA), (54, 350, 0xFAFCFF), (55, 354, 0xFAFCFF), (51, 354, 0xFAFCFF), (50, 351, 0xD9C08A), (0.01, 351, 0x8AAA3A)]), CLARO, 40, 0.5)
    M.barra(circulo(53, 40, 1.0, G), 1.0, 354, 7, 0x8A94A6)
    n = 42
    f = lambda r, y: [V(math.sin(i / n * TAU) * (r + G), y, math.cos(i / n * TAU) * (r + G)) for i in range(n)]
    M.vidrio.malla([f(47, 352), f(48, 373)], 0xA8DCFA, 0.0)
    M.malla([f(48, 373), f(48.6, 374.4)], 0xF4F8FF, 0.3)
    for i in range(0, n, 3):
        d, l = dirs(i / n * 360)
        M.cara([d * (47.4 + G) + UP * 352 - l * 0.6, d * (47.4 + G) + UP * 352 + l * 0.6, d * (48.4 + G) + UP * 373 + l * 0.6, d * (48.4 + G) + UP * 373 - l * 0.6], 0xE4EFF8, 0.2)
    # the lit room, round, and over it the pool where a beluga swims, seen from above
    luz = [(0xFFC860, 0xFFE8A8), (0xFFDC8C, 0xFFF2C8), (0xF8BE58, 0xFFE6A0)]
    M.faja(circulo(29, 40, 1.0, G), 1.0, 351, 370, luz, 0.0, 0xC8A468, 0.5)
    M.torno(0, 0, M.anillo([(26, 370, 0xE8B844), (36, 371, 0xFAFCFF), (36, 374, 0xFAFCFF), (26, 374, 0xFAFCFF), (26, 372.4, 0xE8B844)]), CLARO, 40, 0.3)
    disco_agua(M, 373, 32)
    M.cara([V(math.cos(t) * 19 * (1 - 0.25 * math.sin(t)), 374, math.sin(t) * 6.5 + math.cos(t) * -5) for t in np.linspace(0, TAU, 13)[:-1]], 0xF4FEFF, 0.0)
    M.cara([V(-15, 374, 3), V(-27, 374, -1), V(-24, 374, 7), V(-27, 374, 13)], 0xF4FEFF, 0.0)
    for s in (-1, 1):
        M.cara([V(8, 374, s * 5), V(2, 374, s * 11), V(0, 374, s * 5)], 0xD8F6FC, 0.0)
        M.gente((-10, 351, s * (39 + G)), 0, 16)
        M.gente((6, 351, s * (40 + G)), 0, 14)
    # the garden that covers the upper deck, all round, and four leaves lying over it
    jardin = lambda k: [M.lejos((x * k, 347.4 + (3 if k < 0.8 else 0), z * k)) for x, z in b]
    M.malla([jardin(0.93), jardin(0.72)], 0x74B02C, 0.3)
    for i in range(66):
        x, z = b[(i * 23) % NB]
        k = 0.76 + 0.13 * ((i * 0.618) % 1)
        M.flores(M.lejos((x * k, 348, z * k)), 8, ROSA) if i % 5 in (0, 3) else M.mata(M.lejos((x * k, 348, z * k)), M.az.uniform(8, 11), PL, 3)
    for a, r0, r1 in ((0, 52, 116), (180, 52, 116), (90, 52, 146), (-90, 52, 146)):
        hoja_llana(M, a, r0, r1, 17, 357, 3)
    for i in range(34):
        d, _ = dirs(i * 137.5)
        p = d * (G + 39 + 5 * ((i * 0.618) % 1)) + UP * 351
        M.flores(p, 7, ROSA) if i % 4 == 0 else M.mata(p, 8.5, PL, 4)
    for x, z in ((38, 8), (36, -18), (-38, -12), (-38, 14)):
        x, _, z = M.lejos((x, 0, z))
        M.tubo([V(x, 351, z), V(x, 368, z)], [1.8, 1.2], 0x7A5630, 4, 1)
        M.copa((x, 374, z), 10, 8, PL, 12)

    # its leaves: four great ones, seen by pairs from every side, and the small blades between them
    for a in (-42, 42, 138, -138):
        d, l = dirs(a)
        hoja_grande(M, [d * (72 + G) + UP * 346, d * (84 + G) + UP * 362, d * (104 + G) + UP * 384, d * (126 + G) + UP * 412], d * 0.55 + UP * 0.3 + V(0, 0, 0.7 if abs(a) < 90 else -0.7), 20, 0.74, True)
        z = 1 if abs(a) < 90 else -1  # its white stalk, from the shield's side up over the two decks
        P = curva([M.lejos(p) for p in ((math.copysign(18, d[0]), 296, z * 44), (math.copysign(30, d[0]), 324, z * 80), (math.copysign(44, d[0]), 344, z * 76), d * 82 + UP * 362)], 9)
        M.malla([[p - l * e, p + (V(0, 0, z) + d) * e * 0.4, p + l * e] for p, e in zip(P, np.linspace(9, 4, 10))], np.array([[lin(0xD0DCF4), lin(0xFAFCFF), lin(0xF0F4FF)]] * 10), 0.4, False)
    for a in (-22, 22, 158, -158, 68, -68, 112, -112):
        d, l = dirs(a)
        P = curva([d * (55 + G) + UP * 346, d * (68 + G) + UP * 366, d * (66 + G) + UP * 386, d * (52 + G) + UP * (408 if abs(abs(a) - 90) < 30 else 392)], 8)
        g = [6.5 * math.sin(math.pi * (0.25 + 0.75 * i / 8)) + 0.2 for i in range(9)]
        M.malla([[p - l * e, p + d * e * 0.5, p + l * e] for p, e in zip(P, g)], np.array([[lin(0xF0CE70), mezcla(0xE8F6F0, 0x8CCB6A, 1 - i / 8), lin(0xFAFCFF)] for i in range(9)]), 0.3, False)
    for a in (62, -62, 118, -118):
        d, l = dirs(a)
        M.placa(d * (116 + G) + UP * 366, d + UP * 0.42, l, 66, 44, 4, 3, redondo=0.3)
        M.tubo([d * (112 + G) + UP * 362, d * (92 + G) + UP * 345], [2.4], 0xC4CCDC, 5, 1)

    for a in (0, 180, 90, -90):
        d, _ = dirs(a)
        if a != -90:
            M.escudo(d * (G + (78 if a % 180 == 0 else 60)) + UP * (351 if a % 180 == 0 else 320), a, 28, 68, signo_hogar(M, 0.42, 0.9))
        M.escudo(d * (34 + G) + UP * 173, a, 20, 54, signo_hogar(M, 0.42, 0.9))
    M.emblema(38, 44, 142, 48, signo_hogar(M, 0.46, 0.8), 0.92)
    banderas(M, signo_hogar(M, 0.33, 1.15), 132, 95, 321, 34, 243, (76, 44), 38, 0.13)
    return M.acaba()


# ── THE TRAINING CENTRE ───────────────────────────────────────────────────────────────────────────────────────────
def entrenamiento():
    """The Polar Training Centre: glass galleries in steps round the column of water, the ring in the middle with the small
    Commander in its bubble, solar decks, flowers, the rainbow of its energy down the sides, on a platform with thrusters."""
    M = Polo(21)
    G = M.ensancha(38)
    L_ = 88 + G * 0.5  # how far to the side its side wings are: they go out from the middle by the corner
    GL = [(0xA8D8FF, 0xE8F4FF), (0x94CCFF, 0xD4ECFF), (0xBCE4FF, 0xF6FCFF)]
    CAL = [(0xB8A98C, 0xFFDC9C), (0x9CC0D8, 0xE2E8E4), (0xC8AC80, 0xFFE2A8), (0x90B8D4, 0xD6E8EE)]
    BL, MARCO = 0xF0F4FF, 0x566A84
    FL = [LILA, BLANCA, 0xE6C93C, LILA, 0xB08BE6]

    def ala(a, y, reach, w, lado=0.0, r0=84, alto=48, galeria=True, poses=(), chaflan=24, agua=False, cuarto=False):
        """A wing: its floor, its glass gallery and its roof with flowers round it and solar cells on it (or only a deck)."""
        d, l = dirs(a)
        r0, reach = r0 + G, reach + G
        P = lambda x, s: d * x + l * (s + lado)
        e = chaflan
        b = [P(r0, -w), P(reach - e, -w), P(reach, -w + e), P(reach, w - e), P(reach - e, w), P(r0, w)]
        borde = [(p[0], p[2]) for p in b]
        # its neck to the tower
        g = 17 if lado == 0 else w * 0.4
        h0 = -math.copysign(w * 0.45, lado) if lado else 0
        o = d * (30 + G) + l * math.copysign(min(abs(lado) * 0.25, 20), lado)
        v = [o - l * 13, P(r0 + 6, h0 - g), P(r0 + 6, h0 + g), o + l * 13]

        def une_torre(y0, y1):
            M.cara([p + UP * y1 for p in v], BL)
            M.cara([p + UP * y0 for p in v], GRIS)
            for i, j in ((0, 1), (2, 3)):
                M.cara([v[i] + UP * y0, v[j] + UP * y0, v[j] + UP * y1, v[i] + UP * y1], BL)

        M.losa(borde, y, y + 14, BL, BL, 0x9AA2B0, 0.95)
        une_torre(y + 5, y + 13)
        for s in (-1, 1):  # lights under its edge
            for x in (reach - e - 46, reach - e - 18):
                p = P(x, s * w * 0.985) + UP * (y + 3.4)
                M.cara([p - d * 11 - UP * 1.6 + l * s * 0.9, p + d * 11 - UP * 1.6 + l * s * 0.9, p + d * 11 + UP * 1.6 + l * s * 1.6, p - d * 11 + UP * 1.6 + l * s * 1.6], LUZ, 0.0)
        for s in (-0.4, 0.4):
            p = P(reach + 0.4, s * w) + UP * (y + 4)
            M.cara([p - l * 9 - UP * 1.6, p + l * 9 - UP * 1.6, p + l * 9 + UP * 1.6, p - l * 9 + UP * 1.6], LUZ, 0.0)
        techo = y + 14
        if galeria:
            M.faja(borde, 0.93, y + 14, y + 14 + alto, GL, 0.0, MARCO, 0.6, 17, vidrio=True)
            if not agua:  # the wall between its two rooms, pale and lit from above, with warm doors by the tower
                x1 = reach - e * 1.4
                M.cara([P(r0, 0) + UP * (y + 14), P(x1, 0) + UP * (y + 14), P(x1, 0) + UP * (y + 14 + alto), P(r0, 0) + UP * (y + 14 + alto)], np.array([lin(0xA8CCE8), lin(0xA8CCE8), lin(0xF4FAFF), lin(0xF4FAFF)]), 0.0)
                for s in (-1, 1):
                    for x in (r0 + 12, r0 + 30):
                        p = P(x, s * 0.8) + UP * (y + 16)
                        M.cara([p - d * 6.5, p + d * 6.5, p + d * 6.5 + UP * (alto - 6), p - d * 6.5 + UP * (alto - 6)], np.array([lin(0xE0B060), lin(0xE0B060), lin(0xFFE29A), lin(0xFFE29A)]), 0.0)
                    for x in np.linspace(r0 + 50, x1 - 8, 4):  # its lamps
                        p = P(x, s * w * 0.45) + UP * (y + 13 + alto)
                        M.cara([p - d * 8 - l * 2, p + d * 8 - l * 2, p + d * 8 + l * 2, p - d * 8 + l * 2], 0xFFE9A8, 0.0)
            largo = reach - r0 - e
            for s in (-1, 1):
                for i, pose in enumerate(poses):
                    M.gente(P(r0 + 44 + (largo - 50) * (i + 0.5) / len(poses), s * w * 0.7) + UP * (y + 14.5), a + 90 * s, 27, pose=pose)
                for i in range(4):
                    M.flores(P(reach - e - 34 + i * 12, s * (w - 2)) + UP * (y + 15), 6.4, FL[i % 5])
            for s in () if agua else (-0.55, -0.2):
                M.flores(P(reach - 2, s * w) + UP * (y + 15), 6.2, FL[int(-s * 10) % 5])
            techo = y + 14 + alto + 9
            M.losa(borde, y + 14 + alto, techo, BL, BL, 0xA6AEBC, 0.95)
            une_torre(y + 14 + alto + 1, techo - 1)
        c = P((r0 + reach) / 2, 0)
        n = 0
        for i in range(5):  # on the roof: flowers all round…
            p0, p1 = b[i], b[i + 1]
            k = max(1, round(np.linalg.norm(p1 - p0) / 13))
            for h in range(k):
                p = p0 + (p1 - p0) * (h + 0.5) / k
                if agua and i == 2 and abs((p - P(0, 0)) @ l) < 20:
                    continue
                M.flores(c + (p - c) * 0.93 + UP * techo, 7.4 if galeria else 5.0, FL[(n * 2 + i) % 5])
                n += 1
        M.barra(borde, 0.985, techo, 10, 0x7A828C)
        L = reach - r0 - 34  # … and the cells in the middle
        for s, q in ((-0.44, 1.0), (0.04, 1.0), (0.46, 0.55)) if a % 180 else ((-0.46, 0.72), (0, 1.0), (0.46, 0.72)):
            M.placa(P(reach - 22 - L * q / 2, s * w) + UP * (techo + 5), d, l, L * q, w * (0.42 if a % 180 else 0.36), max(3, round(L * q / 17)), 2)
        if cuarto:
            M.caja(P(r0 + 34, -w * 0.4) + UP * techo, (52, 30, 44), 0xB4BAC6, rad(a))
            M.caja(P(r0 + 34, -w * 0.4) + UP * (techo + 30), (40, 5, 34), 0x8890A0, rad(a))

    def puntal(a, x0, y0, x1, y1, g=12, lado=0.0):
        """A strut from under a wing to the tower."""
        d, l = dirs(a)
        p, q = d * (x0 + G) + l * lado + UP * y0, d * (x1 + G) + l * lado * 0.55 + UP * y1
        t = uni(q - p)
        n = uni(np.cross(l, t))
        f = [[o + l * s * g * 0.42 + n * h * g * 0.5 for s, h in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for o in (p, q)]
        M.malla(f, np.array([[lin(0xD0DEFF), lin(0xD0DEFF), lin(0xEEF4FF), lin(0xEEF4FF)]] * 2), 0.3)

    # The floating platform, open in front and behind for the water, and its thrusters.
    M.base([(140, 0), (163, 9), (168, 20), (164, 30), (152, 34), (0.01, 34)], 32, 8, (15, 22), (0x6E7A90, 0x8490A8, 0x9AA6BC), 0.13, 1.0, TAU / 16, (0, 31, 15, 16))
    M.torno(0, 0, M.anillo([(0.01, 1.2, 0x2FC0D0), (120, 1.2, 0x159AB2), (164, 1.2, 0x2BB4C8)]), AGUA, 32, 0.0)
    M.barra(circulo(150, 36, 1.0, G), 1.0, 34, 9, 0x79818B, lambda p: abs(p[0]) < 43)
    for z in (-1, 1):
        for x in (-1, 1):
            M.cara([V(x * 42, 0, z * (44 + G)), V(x * 42, 0, z * (164 + G)), V(x * 42, 34, z * (150 + G)), V(x * 42, 34, z * (44 + G))], 0x8A919B)
    for a in (28, 90, 152, 208, 270, 332):
        d, l = dirs(a)
        p = d * (176 + G) + UP * 18
        M.tubo([d * (150 + G) + UP * 18, d * (168 + G) + UP * 18], [9, 9], 0x4A515C, 8, 1)
        M.tubo([p - l * 17, p + l * 17], [12.5, 12.5], 0x6A7280, 10, 1)
        for s in (-1, 1):
            M.bola(p + l * s * 17, (9, 9, 9), 0x2A2F38, 0x4A515C, 8, 4)
            M.bola(p + l * s * 24, 4.6, 0xFFB52E, 0xFFE8A0, 6, 3, 0.0)
        q = d * (137 + G) + UP * 34
        M.caja(q + l * 22, (13, 6, 8), 0xF0A828, rad(a), 0.0)
        M.flores(q - l * 14, 7, FL[a % 5])
        M.flores(q - l * 27, 6.4, FL[(a + 1) % 5])

    # The column of water and the grey towers at its sides.
    R = M.columna([(38, 34), (38, 200), (38, 372)], 28, 50)
    M.luces(R, (128, 213, 279, 354), 80, 370, 30)
    M.burbujas(R, 82, 368, 26)
    for a in (0, 180):
        for b in (-1, 1):
            for x in (50, 57):
                d, _ = dirs(a + b * math.degrees(math.asin(x / (39 + G - MURO))))
                M.cinta([d * (39.4 + G - MURO) + UP * 78, d * (39.4 + G - MURO) + UP * 370], 2.4 if x == 50 else 1.3, 0xD6FFFF, d, 1, 0.0)
    for a, y, l_, u in ((158, 300, 34, 0.5), (202, 250, 30, -0.3), (-20, 268, 32, 0.4), (22, 300, 28, -0.3), (90, 110, 34, 0.4), (-90, 250, 34, 0.3)):
        M.beluga(R, a, y, l_, u)
    for s in (-1, 1):
        for z in (-1, 1):
            M.caja((s * (44 + G), 34, z * 30), (17, 344, 17), 0xB4BAC6)
            M.caja((s * (46 + G), 34, z * 30), (17, 344, 7), 0x8890A0)
        M.caja((s * (47 + G), 34, 0), (12, 330, 52), 0x34B0DA, 0, 0.3)
        M.torno(s * (66 + G), -6, [(12, 34, 0x1C8FB4), (12, 72, 0x4FB6D8), (12, 74, CLARO), (0.01, 75, CLARO)], AGUA, 10, 0.4)

    # The doors, front and back, in their golden frame, and the sea that comes in through them.
    for a in (0, 180):
        d, l = dirs(a)
        P = lambda x, y, z=0.0: d * (46 + G + z) + l * x + UP * y
        for x in (-35, 35):
            M.caja(P(x, 0, -12), (9, 77, 34), 0x8B93A2, rad(a))
            M.cara([P(x - 4, 2, 5.6), P(x + 4, 2, 5.6), P(x + 4, 77, 5.6), P(x - 4, 77, 5.6)], 0xFFC040, 0.0)
        M.caja(P(0, 70, -12), (78, 9, 34), 0x8B93A2, rad(a))
        M.cara([P(-39, 71, 5.8), P(39, 71, 5.8), P(39, 79, 5.8), P(-39, 79, 5.8)], 0xFFCC50, 0.0)
        for s in (-1, 1):
            M.cara([P(s * 1.2, 1, -1), P(s * 31, 1, -1), P(s * 31, 70, -1), P(s * 1.2, 70, -1)], np.array([lin(0x2FB8D8), lin(0x1E9AC0), lin(0x44B0D0), lin(0x66CCE4)]), 0.0)
        for x in (-24, -13, -4, 6, 17, 25):
            M.cara([P(x - 1, 1.5, -0.6), P(x + 1.4, 1.5, -0.6), P(x + 0.8, 16 + (x * 7) % 9, -0.6)], 0xE6FFFF, 0.0)
        M.cinta([d * (48 + G) + UP * 2 - l * 26, d * (48 + G) + UP * 2 + l * 26], 3, 0xE6FFFF, UP, 1, 0.0)

    # The ring round the middle: warm rooms behind its glass, its glass roof with spokes and lights.
    N = M.mas(30, 125)
    M.losa(circulo(125, N, 1.0, G), 138, 152, BL, BL, 0x9AA2B0, 0.9)
    M.faja(circulo(119, N, 1.0, G), 1.0, 152, 206, GL, 0.0, MARCO, 0.6, vidrio=True)
    M.faja(circulo(84, N, 1.0, G), 1.0, 152, 206, CAL, 0.0, abre=lambda p: abs(p[0]) < 74)  # its rooms; in front and behind, the column is seen
    M.torno(0, 0, M.anillo([(125, 206, GRIS), (125, 215, 0xEEF0F4), (117, 216, 0xEEF0F4)]), BL, N)
    f = lambda r: [(math.sin(i / N * TAU) * (r + G), 216 + (117 - r) * 0.06, math.cos(i / N * TAU) * (r + G)) for i in range(N)]
    M.vidrio.malla([f(117), f(90), f(66)], np.array([lin(0x8CCBF4), lin(0xD8F0FF), lin(0xB4DCF4)]), 0.0)
    M.malla([f(66), f(58)], 0xFFBE46, 0.0)
    M.malla([f(58), f(40)], 0xB8BEC8, 0.7)
    for i in range(20):
        d, _ = dirs(i * 18)
        M.cinta([d * (60 + G) + UP * 220.6, d * (118 + G) + UP * 217], 1.4, 0x5E6A7C, UP, 1, 0.6)
    M.barra(circulo(121, N, 1.0, G), 1.0, 215, 13, 0x9AA3AC)
    for i in range(28):
        d, l = dirs((i + 0.5) / 28 * 360)
        p = d * (122.6 + G) + UP * 143
        M.cara([p - l * 5 - UP * 2, p + l * 5 - UP * 2, p + l * 5 + UP * 2, p - l * 5 + UP * 2], LUZ, 0.0)
    for a in (-52, -32, -20, 20, 128, 150, 200, 220):
        M.flores(dirs(a)[0] * (108 + G) + UP * 216, 7, FL[a % 5])
    for a in (-60, -36, -24, 144, -144, 156):
        M.gente(dirs(a)[0] * (103 + G) + UP * 152, a, 26)
    # The bubble of the small Commander, half out of the ring.
    d, l = dirs(42)
    c = d * (98 + G) + UP * 184
    for g in ((l, UP), (d, UP), (d, l)):
        M.tubo([c + (g[0] * math.cos(q) + g[1] * math.sin(q)) * 38 for q in np.linspace(0, TAU, 21)], [0.8], 0xF0FBFF, 3, 20, 0.0)
    M.vidrio.bola(c, 36, 0xA8D0F8, 0xF0F8FF, 14, 7, 0.0)
    with M.adorno(c - UP * 30, 60, 56):
        M.krill(c + d * 24, 42 - 90, 66, -0.25, d)

    # The wings, from the top down: those of the sides in steps, the high ones behind; and those of front and back.
    ala(-90, 265, 250, 54, -L_, 84, 47, poses=("corre", "corre", "corre"))  # left, high (behind)
    ala(-90, 131, 250, 52, L_, 84, 44, poses=("pesas", "pie"))  # left, at the ring (in front)
    ala(90, 322, 244, 54, L_, 84, galeria=False, cuarto=True)  # right, the solar deck
    ala(90, 210, 243, 53, L_, 84, 47, poses=("pie", "lucha", "pie"))  # right, second
    ala(90, 64, 223, 52, -88, 62, 45, poses=("lucha", "lucha"))  # right, low (in front): nearer the tower, for whoever walks round it in the war
    ala(0, 288, 208, 58, 0, 104, 44, poses=("corre", "bici", "corre"), agua=True)
    ala(180, 320, 212, 58, 0, 104, galeria=False, cuarto=True)
    ala(180, 222, 204, 56, 0, 104, 44, poses=("pesas", "yoga"), agua=True)
    ala(180, 62, 190, 54, 0, 92, 46, poses=("pie", "pie"), agua=True)
    for a, lado, y, x in ((-90, -L_, 266, 170), (-90, L_, 132, 180), (90, L_, 324, 170), (90, L_, 212, 180), (90, -88, 65, 110)):
        for z in (-26, 26):
            puntal(a, x, y, 46, max(38, y - 86), 13, lado + z)
    for a, y, x in ((0, 289, 170), (180, 321, 170), (180, 223, 160), (180, 63, 140)):
        for z in (-47, 47):
            puntal(a, x, y, 46, max(36, y - 80), 12, z)
    # The great panels that stand up on the roofs, leaning in and to the light.
    for x, z, y, w, h in ((-216, -88, 350, 36, 36), (-168, -84, 356, 62, 48), (-104, -72, 352, 78, 40), (104, -72, 352, 78, 40), (168, -84, 356, 62, 48), (216, -88, 350, 36, 36)):
        c = V(x + math.copysign(G, x), y + 18, z - (L_ - 88))
        M.placa(c, V(1, 0, 0), V(math.copysign(0.42, x), -0.62, 0.78), w, h, max(2, round(w / 18)), 2, doble=True)
        for q in (-1, 1):
            M.tubo([c + V(q * w * 0.3, -2, 0), c + V(q * w * 0.3, -26, -4)], [1.6], 0x5E6A7C, 4, 1)
    for x in (-76, 76):
        x += math.copysign(G, x)
        M.placa(V(x, 400, -20), V(1, 0, 0), V(-x / 200, -0.5, 0.86), 36, 22, 2, 2, doble=True)
        M.caja((x, 366, -22), (6, 30, 6), 0x5E6A7C)
        M.tubo([V(x, 368, -22), V(x - math.copysign(24, x), 368, -22)], [2.4], 0x5E6A7C, 4, 1)
    M.placa(V(0, 372, -160 - G), V(1, 0, 0), V(0, 0.5, 0.86), 76, 50, 4, 2)

    # The rainbow of light down its sides: the small Commander's energy.
    def arco_iris(ps, normal, ancho=12, g=V(0, 0, 0)):
        P = curva([p + g for p in ps], (len(ps) - 1) * 3)
        T = np.gradient(P, axis=0)
        L = np.array([uni(np.cross(uni(t), normal)) for t in T])
        for i, c in enumerate(ARCO):
            M.malla([[p + l * ancho * (i / 6 - 0.5), p + l * ancho * ((i + 1) / 6 - 0.5)] for p, l in zip(P, L)], c, 0.0, False)

    for z in (-1, 1):
        d = V(0, 0, z)
        for s in (-1, 1):
            arco_iris([V(s * 45, 366, z * 31), V(s * 45, 336, z * 31), V(s * 60, 320, z * 31)], d, 9, V(s * G, 0, z * 9))
            arco_iris([V(s * 72, 296, z * 31), V(s * 48, 276, z * 31), V(s * 47, 270, z * 31), V(s * 47, 222, z * 31)], d, 11, V(s * G, 0, z * 9))
            arco_iris([V(s * 78, 138, z * 46), V(s * 48, 100, z * 34), V(s * 46.5, 92, z * 33), V(s * 46.5, 36, z * 33)], d, 12, V(s * G, 0, z * 9))
    for s in (-1, 1):
        d = V(s, 0, 0)
        arco_iris([V(s * 57, 372, 12), V(s * 57, 292, 12), V(s * 57, 276, -2), V(s * 57, 216, -2)], d, 12, d * G)
        arco_iris([V(s * 57, 138, -2), V(s * 57, 124, 14), V(s * 57, 36, 14)], d, 12, d * G)

    # The crown: its ring, its railing, the open water and the lamp.
    M.torno(0, 0, M.anillo([(50, 372, GRIS), (54, 376, 0xDCDFE8), (54, 392, 0xF0F2F6), (43, 393, 0xF0F2F6), (43, 388, OSCURO)]), BL, 36)
    disco_agua(M, 389, 48)
    for r in (32, 56, 78):
        M.torno(0, 0, [(r, 389.6, 0x9BF2F6), (r + 0.9, 389.6, 0x9BF2F6)], BRILLO, 24, 0.0)
    M.barra(circulo(51, 30, 1.0, G), 1.0, 392, 13, 0x5E6A7C)
    for i in range(14):
        d, l = dirs((i + 0.5) / 14 * 360)
        p = d * (54.8 + G) + UP * 383
        M.cara([p - l * 4 - UP * 2.4, p + l * 4 - UP * 2.4, p + l * 4 + UP * 2.4, p - l * 4 + UP * 2.4], LUZ, 0.0)
    M.torno(0, 0, [(16, 404, 0xF0A020), (17, 408, 0xFFD25A), (16, 412, 0xFFE08A), (11.5, 412, 0xFFC247), (11.5, 404, 0xD98A18), (16, 404, 0xD98A18)], ORO, 16, 0.0)
    for a in (0, 120, 240):
        d, _ = dirs(a)
        M.tubo([d * (48 + G) + UP * 393, d * 15 + UP * 405], [2.0], 0x7A828C, 4, 1)
    # Its sign, floating over the way the sea comes in, and its long banners at the ends of the wings.
    M.emblema(40, 88, 200, 54, signo_fuerza(M, 0.5, 0.72), 0.95)
    for s in (-1, 1):
        for z in (-1, 1):
            M.tubo([M.lejos((s * 212, 96, z * 147)), M.lejos((s * 212, 338, z * 147))], [2.6], 0x8A94A4, 5, 1)
    banderas(M, signo_fuerza(M, 0.2, 1.0), 232, 149, 330, 34, 232, (212, 147), 8, 0.09)
    return M.acaba()


EDIFICIOS_POLO = {"polo-rts-maestro": maestro, "polo-rts-residencias": residencias, "polo-rts-entrenamiento": entrenamiento, "polo-rts-ciencias": ciencias, "polo-rts-cultivo": cultivo, "polo-rts-convivencia": convivencia}
