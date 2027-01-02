"""THE PIECES OF THE UNDERGROUND SANCTUARY'S BUILDINGS (rts_oasis.py), from Berón's plates of 2026-12-28: bone that grips the rock,
vaulted leaves lit from under, decks on mushroom feet, violet domes, the small Commanders of water and of fire in any shape, and
the signs of their banners. Metres, the front towards +z.
"""
import math

import numpy as np

from rts_abismo import Abismo, azar
from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni
from rts_polo import UP, dirs

HUESO, HUESO2, HUECO = 0xD8B083, 0xF0D6AE, 0x7A4A2E
VIOLETA, MORADO, MAGENTA = 0x7A34B8, 0x4A1690, 0xB0288A
NARANJA, ORO, LUZ, AMBAR = 0xFF7A12, 0xF2B42E, 0xFFF0A8, 0xFFB03A
AGUA, AGUA2, AGUA3 = 0x0590D6, 0x35C6F6, 0xD4FBFF
FUEGO, FUEGO2, FUEGO3 = 0xE83E06, 0xFF8E12, 0xFFE878
ROCA, ROCA2 = 0x2C2630, 0x86788C
HOJAS = [0x3F8A1E, 0x5CA828, 0x2F6E1A]
TECHO = (VIOLETA, 0xA23AA8, 0xFF8A2A)  # a roof's leaf: its root, its blade and its rim
rad = math.radians


def orilla(ps, c, n=None):
    """The corners of a figure round `c`, as a fan."""
    return [c, *ps], [(0, i + 1, (i + 1) % len(ps) + 1) for i in range(len(ps))]


class Oasis(Abismo):
    def __init__(self, semilla):
        super().__init__(semilla)
        self.roca = Malla(semilla)

    # ── Bone, leaf and rock ───────────────────────────────────────────────────────────────────────────────────────
    def ala(self, p, a, largo, ancho, sube, cae, tonos=TECHO, abajo=AMBAR, nt=9, venas=5, orla=HUESO2, camba=0.2, gira=0.0, vena=ORO, borde=None, sombra=0.5, en=0.42, pie=0.3, vela=False, abanico=False, ladea=None):
        """A vaulted leaf from `p` towards `a`°: up by `sube`, then down to its point, `cae` under its root; violet above, lit under,
        with its rim and its net of veins. `gira`: degrees it bends sideways; `vela`: a wing, broad at its root and
        hollow to its point, as the roofs; `abanico`: a fan, thin at its root and hollow at its end, between two horns, as those of water;
        `ladea`: degrees its front side leans down, to be seen from before. Returns its point."""
        p = V(*p)
        P = curva([p + dirs(a + gira * t * t)[0] * largo * t + UP * y for t, y in ((0, 0), (0.3, sube * 0.86), (0.62, sube), (0.86, sube * 0.45 - cae * 0.4), (1, -cae))], 24)
        T = np.gradient(P, axis=0)
        W = lambda t: ancho / 2 * float(np.interp(t, [0, 0.18, en, 0.68, 0.86, 1], [pie, 0.66, 1.0, 0.78, 0.4, 0.0])) if not vela else ancho / 2 * float(np.interp(t, [0, 0.1, 0.24, 0.44, 0.62, 0.82, 1], [0.5, 0.86, 1.0, 0.8, 0.5, 0.2, 0.0]))

        if abanico:
            W = lambda t: ancho / 2 * float(np.interp(t, [0, 0.2, 0.45, 0.7, 0.88, 1], [0.16, 0.24, 0.46, 0.8, 1.0, 1.06]))
        rueda = rad(ladea if ladea is not None else 30 if vela else 0)

        def S(t, s, o=0.0):
            if abanico:
                t = t * (0.8 + 0.2 * abs(s) ** 1.6)
            i = min(23.999, max(0.0, t) * 24)
            k, f = int(i), i - int(i)
            q, d = P[k] * (1 - f) + P[k + 1] * f, uni(T[k] * (1 - f) + T[k + 1] * f)
            l = uni(np.cross(d, UP)) if abs(d[1]) < 0.985 else dirs(a + gira + 90)[0]
            n = np.cross(l, d)
            if rueda:
                l = uni(l - n * l[2] * math.tan(rueda) * min(1, 0.2 + t * 2.5))
                n = np.cross(l, d)
            w = W(t)
            return q + l * s * w - n * camba * w * s * s * 1.5 + n * o

        ts = [i / nt for i in range(nt + 1)]
        ss = (-1, -0.55, 0, 0.55, 1)
        c0, c1, c2 = tonos
        tono = lambda t, s: mezcla(mezcla(c0, c1, min(1, t * 1.3)), c2, min(1, 0.85 * abs(s) ** 3 + 0.8 * t**4))
        self.malla([[S(t, s) for s in ss] for t in ts], np.array([[tono(t, s) for s in ss] for t in ts]), sombra, False)
        g = max(0.12, ancho * 0.012)
        self.malla([[S(t, s, -g * 2.5) for s in ss] for t in ts], np.array([[mezcla(abajo, c2, 0.3 + 0.5 * t * abs(s)) for s in ss] for t in ts]), sombra * 0.5, False)
        r = borde or max(0.3, ancho * 0.024)
        for s in (-1, 1):
            self.tubo([S(t, s) for t in ts], [r, r, r * 0.4], orla, 4, nt, 0.3, mezcla(orla, c2, 0.5))
        if abanico:
            self.tubo([S(1, s) for s in ss], [r], orla, 4, 8, 0.3)
        if venas:
            tira = lambda A, B, w: self.pon([A - w, A + w, B + w * 0.6, B - w * 0.6], [(0, 1, 2), (0, 2, 3)], vena, 0.1)
            for i in range(nt):
                l = uni(S(ts[i], 1) - S(ts[i], -1)) * g * 1.5
                tira(S(ts[i], 0, 0.22), S(ts[i + 1], 0, 0.22), l)
            for s in (-1, 1):
                for k in range(venas):
                    t = 0.06 + 0.74 * k / venas
                    m, f = (t + 0.09, s * 0.52), (min(0.99, t + (0.24 if abanico else 0.2)), s * (0.7 if abanico and k > 2 else 0.98))
                    d = uni(P[min(24, int(t * 24) + 1)] - P[int(t * 24)]) * g
                    tira(S(t, 0, 0.22), S(*m, 0.22), d)
                    tira(S(*m, 0.22), S(*f, 0.22), d)
                    if k:  # the net: each rib to the next one's elbow
                        o = (t + 0.09 - 0.74 / venas, s * 0.52)
                        e = (t + 0.09 - 0.37 / venas, s * 0.66)
                        w = uni(np.cross(d, UP)) * g
                        tira(S(*o, 0.22), S(*e, 0.22), w)
                        tira(S(*e, 0.22), S(*m, 0.22), w)
        return P[-1]

    def hueso(self, ps, r, c=HUESO, c2=None, lados=5, n=None, sombra=0.55):
        self.tubo(ps, r, c, lados, n, sombra, c2, 0.06)

    def celosia(self, ps, rs, nu, nv, luz=FUEGO2, dentro=HUECO, abre=0.0, chato=1.0, marco=0.36, **k):
        """A trunk of bone full of holes, with its light (or its dark) within."""
        def f(u, v, q):
            k = max(0.0, q - 0.45) / 0.55
            return mezcla(HUESO, dentro, 0.75), mezcla(mezcla(dentro, 0x4A2018, 0.5), luz, k)
        self.manga(ps, rs, nu, nv, f, chato, hueso=HUESO, marco=marco, alza=max(rs) * 0.07, hondo=max(rs) * 0.16, lados=k.pop("lados", 6), sombra=0.5, **k)

    def garra(self, a, b, r, muro=True, c=HUESO):
        """A bough that leaves the building at `a` and grips the rock at `b`: the wall behind (`muro`) or the roof over it."""
        a, b = V(*a), V(*b)
        n = V(0, 0, -1) if muro else UP
        self.hueso([a, a + (b - a) * 0.45 - (UP if muro else n * 0) * r * 0.8, b - n * r * 0.4], [r * 1.25, r * 0.85, r * 1.1], c, lados=6, n=6)
        for i in range(5):
            q = i / 5 * TAU + azar(*b)
            d = (V(math.cos(q), math.sin(q), 0) if muro else V(math.cos(q), 0, math.sin(q))) * r
            self.hueso([b - n * r * 0.7, b + d * 1.7 + n * r * 0.1, b + d * 3.4 + n * r * 0.7], [r * 0.6, r * 0.42, r * 0.08], c, lados=4, n=4)
        self.bola(b - n * r * 0.9, r * 0.62, NARANJA, LUZ, 6, 3, 0.0)

    def penasco(self, filas, n=11, tono=(ROCA, ROCA2), vetas=0):
        """Rock (apart, `roca`): rings of an outline round a middle, broken; each [(middle), half its width, half its depth, its axis]."""
        M = self.roca
        F, C = [], []
        for i, (c, w, h, eje) in enumerate(filas):
            c, eje = V(*c), uni(V(*eje))
            l = V(1, 0, 0)
            u = uni(np.cross(eje, l))
            f = []
            for j in range(n):
                q = j / n * TAU
                k = 0.84 + 0.32 * azar(i, j, 3)
                f.append(c + (l * math.cos(q) * w + u * math.sin(q) * h) * k + eje * (azar(j, i, 5) - 0.5) * min(w, h) * 0.5)
            F.append(f)
            C.append([mezcla(tono[0], tono[1], azar(i, j, 8) ** 1.5) for j in range(n)])
        M.malla(F, np.array(C), 0.8)
        for f, k in ((F[0], 0), (F[-1], -1)):
            v, t = orilla(f, np.mean(f, 0))
            M.pon(v, t, mezcla(*tono, 0.35))
        for i in range(vetas):  # its embers and its crystals
            f = F[1 + int(azar(i, 1) * (len(F) - 2))]
            p = f[int(azar(i, 2) * n)]
            c = np.mean(f, 0)
            if i % 3:
                M.bola(p, 0.8 + azar(i, 4), 0xC05A10, 0xFFC050, 4, 2, 0.0)
            else:
                self.cristal(p, 4 + 3 * azar(i, 6), (0x2FC4F0, 0xA050F0)[i % 2], uni(p - c), M)

    def muro(self, w, h, z, fondo=9, y0=0):
        """The piece of wall behind a building that hangs from it, wider at its foot."""
        self.penasco([(((azar(i, 1) - 0.5) * w * 0.1, y0 + (h - y0) * t, z - fondo * 0.8), w / 2 * k, fondo * (1.25 - 0.45 * t), UP) for i, (t, k) in enumerate(((0, 1.0), (0.14, 0.93), (0.32, 0.86), (0.42, 0.9), (0.54, 0.84), (0.66, 0.8), (0.77, 0.73), (0.88, 0.64), (1, 0.4)))], 17, vetas=26)

    def voladizo(self, w, h, z):
        """The ledge a building hangs from: a stack of rock behind it that leans over it at its top, never past its middle, so as not to
        hide it from above."""
        self.penasco([((0, 0, z - 3), w * 0.42, 10, UP), ((1, h * 0.16, z - 3), w * 0.35, 8, UP), ((-1, h * 0.32, z - 4), w * 0.31, 7, UP), ((1, h * 0.48, z - 5), w * 0.28, 7, UP), ((0, h * 0.64, z - 5), w * 0.3, 7.5, UP), ((0, h * 0.8, z - 3), w * 0.35, 8.5, (0, 1, 0.12)), ((1, h * 0.95, z + 1), w * 0.4, 10, (0, 1, 0.2)), ((0, h * 1.03, z + 3), w * 0.33, 8, UP)], 15, vetas=22)
        for i in range(11):  # its stalactites
            x, zz = (azar(i, 1) - 0.5) * w * 0.66, z + 5 * azar(i, 2) + 5
            y = h * 0.86
            self.roca.torno(x, zz, [(0.05, y - 6 - 9 * azar(i, 3), mezcla(ROCA2, 0xC8A070, 0.4)), (1.7, y + 4, ROCA2)], ROCA2, 5)

    # ── What is built ─────────────────────────────────────────────────────────────────────────────────────────────
    def cubierta(self, p, r, n=16, baja=None, luces=6, flores=0, lianas=0, remate=True, ovalo=1.0):
        """A deck: its railing and its lamps, its mushroom foot of bone that ends in a hanging drop of light, its flowers and its vines."""
        x, y, z = p
        self.piso(x, y, z, r, 0xE0AE72, HUESO2, True, n, r * 0.1, HUECO, ovalo, max(1.2, r * 0.13))
        b = baja or r * 0.9
        self.torno(x, z, [(r * 0.86, y - r * 0.1, HUESO), (r * 0.5, y - b * 0.32, mezcla(HUESO, NARANJA, 0.35)), (r * 0.24, y - b * 0.66, mezcla(HUESO, NARANJA, 0.6)), (r * 0.12, y - b * 0.95, HUESO)], HUESO, 10, 0.6, ovalo=ovalo)
        for i in range(6):
            d, _ = dirs(i * 60 + 20)
            d = d * V(1, 1, ovalo)
            q = V(x, y, z)
            self.hueso([q + d * r * 0.93 - UP * r * 0.08, q + d * r * 0.56 - UP * b * 0.28, q + d * r * 0.26 - UP * b * 0.66, q + d * r * 0.1 - UP * b], [r * 0.055, r * 0.05, r * 0.035], HUESO2, lados=3, n=5)
        if remate:
            self.gota((x, y - b * 0.95, z), r * 0.2)
        for i in range(luces):
            d, _ = dirs(i * 360 / luces + 15)
            q = V(x, y, z) + d * V(1, 1, ovalo) * r * 0.96
            self.caja(q, (r * 0.07 + 0.3, r * 0.2 + 0.6, r * 0.07 + 0.3), FUEGO3, 0.3, 0.0)
        for i in range(flores):
            a = i * 137.5 + x
            q = V(x, y, z) + dirs(a)[0] * V(1, 1, ovalo) * r * 0.86
            (self.flor if i % 2 else self.ramo)(q, r * 0.15 + 0.7)
        for i in range(lianas):
            q = V(x, y, z) + dirs(i * 360 / lianas + 40 + x)[0] * V(1, 1, ovalo) * r * 0.99 - UP * r * 0.05
            self.cuelga(q, r * (0.5 + 0.5 * azar(i, x)), HOJAS[i % 3], 0xB060E8 if i % 2 else 0x8CD038, r * 0.09 + 0.5)

    def casa(self, p, r, alto=None, n=10, techo=(MORADO, 0x8A46C8)):
        """A lit pavilion under its violet dome, golden ribs over it."""
        x, y, z = p
        h = alto or r * 0.62
        for i in range(n):
            a, b = i / n * TAU, (i + 1) / n * TAU
            A, B = V(x + math.sin(a) * r * 0.86, y, z + math.cos(a) * r * 0.86), V(x + math.sin(b) * r * 0.86, y, z + math.cos(b) * r * 0.86)
            self.pon([A, B, B + UP * h, A + UP * h], [(0, 1, 2), (0, 2, 3)], np.array([lin(LUZ), lin(LUZ), lin(0xF08A20), lin(0xF08A20)]), 0.0)
            self.tubo([A * V(1, 1, 1) + (A - V(x, y, z)) * 0.08, A + (A - V(x, y, z)) * 0.08 + UP * h], [r * 0.055], HUECO if i % 2 else HUESO, 3, 1, 0.3)
        self.torno(x, z, [(r * 0.86, y + h * 0.42, HUECO), (r * 0.9, y + h * 0.5, HUECO)], HUECO, n, 0.2)
        self.torno(x, z, [(r * 0.84, y + h, HUECO), (r * 1.08, y + h * 0.98, HUESO), (r * 1.1, y + h * 1.12, HUESO2), (r * 0.96, y + h * 1.18, ORO)], HUESO, n * 2, 0.4)
        P = lambda a, k, s=1.0: V(x + math.sin(a) * math.cos(k) * r * s, y + h * 1.12 + math.sin(k) * r * 0.62 * s, z + math.cos(a) * math.cos(k) * r * s)
        ks = (0, 0.45, 0.95, math.pi / 2 - 0.01)
        self.malla([[P(j / n * TAU, k) for j in range(n)] for k in ks], np.array([mezcla(techo[0], NARANJA, 0.35), lin(techo[0]), lin(techo[1]), mezcla(techo[1], 0xFFFFFF, 0.3)]), 0.35)
        for j in range(0, n, 2):
            self.tubo([P(j / n * TAU, k, 1.02) for k in ks], [r * 0.045, r * 0.03], ORO, 3, 4, 0.2)
        self.torno(x, z, [(r * 0.1, y + h * 1.12 + r * 0.6, ORO), (0.02, y + h * 1.12 + r * 0.95, LUZ)], ORO, 5, 0.1)

    def galeria(self, p, r, h, a=0.0, techo=TECHO, pico=1.42, lianas=4, luces=7):
        """An open gallery under a shell: its deck, its lit rooms behind their arches, and a violet roof with a beak towards `a`°."""
        x, y, z = p
        self.cubierta(p, r, 18, r * 0.75, luces, 3, lianas)
        n = 12
        self.torno(x, z, [(r * 0.7, y + 0.1, LUZ), (r * 0.7, y + h * 0.5, 0xFFB850), (r * 0.7, y + h, 0xD8741A)], AMBAR, n, 0.0)
        self.torno(x, z, [(r * 0.71, y + h * 0.48, HUECO), (r * 0.76, y + h * 0.52, HUECO)], HUECO, n, 0.1)
        for i in range(n):
            d, d2 = dirs(i * 360 / n)[0], dirs((i + 0.5) * 360 / n)[0]
            o = V(x, y, z)
            self.tubo([o + d * r * 0.84, o + d * r * 0.82 + UP * h * 0.6, o + d2 * r * 0.84 + UP * h * 0.98], [r * 0.05, r * 0.04, r * 0.05], HUESO2, 3, 4, 0.2)
            if i % 2:
                self.tubo([o + dirs((i + 1) * 360 / n)[0] * r * 0.82 + UP * h * 0.6, o + d2 * r * 0.84 + UP * h * 0.98], [r * 0.04], HUESO2, 3, 2, 0.2)
            elif i % 4 == 0:
                self.gente(o + d2 * r * 0.76, i * 30, max(2.2, h * 0.5), 0x3A2030)
        m = 20
        R = lambda q: r * (1.06 + (pico - 1.06) * max(0.0, math.cos(q - rad(a))) ** 7 + 0.1 * max(0.0, -math.cos(q - rad(a))) ** 7)
        P = lambda q, k, o=0.0: V(x, y + h, z) + V(math.sin(q), 0, math.cos(q)) * R(q) * math.sin(k) + UP * (math.cos(k) * r * 0.46 + o - r * 0.1 * max(0.0, math.cos(q - rad(a))) ** 7 * math.sin(k) ** 4)
        ks = (0.02, 0.45, 0.85, 1.2, math.pi / 2)
        self.malla([[P(j / m * TAU, k) for j in range(m)] for k in ks], np.array([mezcla(techo[1], 0xFFFFFF, 0.1), lin(techo[1]), lin(techo[0]), mezcla(techo[0], techo[2], 0.25), lin(techo[2])]), 0.3)
        self.malla([[P(j / m * TAU, ks[-1]) for j in range(m)], [V(x, y + h * 0.99, z) + (P(j / m * TAU, ks[-1]) - V(x, y + h, z)) * V(1, 0, 1) * 0.6 for j in range(m)]], 0xE08A30, 0.2)
        self.tubo([P(j / m * TAU, ks[-1]) for j in range(m + 1)], [r * 0.045], HUESO2, 4, m, 0.2)
        g = r * 0.014
        for j in range(0, m, 2):  # its net
            q = j / m * TAU
            t = V(math.cos(q), 0, -math.sin(q)) * g
            self.malla([[P(q, k, 0.14) - t, P(q, k, 0.14) + t] for k in (0.85, 1.2, 1.55)], ORO, 0.1, False)
            for s in (-1, 1):
                b = q + s * TAU / m
                self.malla([[P(q, 0.85, 0.14) - t, P(q, 0.85, 0.14) + t], [P(b, 0.45, 0.14) - t, P(b, 0.45, 0.14) + t]], ORO, 0.1, False)
            self.malla([[P(q + TAU / m, k, 0.14) - t, P(q + TAU / m, k, 0.14) + t] for k in (0.45, 0.05)], ORO, 0.1, False)

    def cupula_clara(self, p, r, alto=None, dentro="luz", n=8, base=True, ojo=None):
        """A great dome of real glass in its frame of bone, lit within: `dentro`, what one sees there."""
        x, y, z = p
        h = alto or r * 0.95
        self.torno(x, z, [(r * 1.02, y - r * 0.08, HUESO), (r * 1.09, y, HUESO2), (r * 1.05, y + r * 0.1, ORO), (r * 0.95, y + r * 0.1, HUESO)], HUESO, n * 2, 0.3)
        self.torno(x, z, [(0.01, y + 0.1, LUZ), (r * 0.98, y + 0.1, 0xF09A34)], AMBAR, n * 2, 0.0)
        P = lambda a, k, s=1.0: V(x + math.sin(a) * math.cos(k) * r * s, y + r * 0.08 + math.sin(k) * h * s, z + math.cos(a) * math.cos(k) * r * s)
        ks = (0, 0.4, 0.8, 1.2, math.pi / 2 - 0.02)
        nn = n * 2
        self.vidrio.malla([[P(j / nn * TAU, k) for j in range(nn)] for k in ks], np.array([lin(0xFFC890), lin(0xC8A0F4), lin(0xA0A8FF), lin(0xC8D4FF), lin(0xFFFFFF)]), 0.0)
        for j in range(n):
            self.tubo([P(j / n * TAU, k, 1.015) for k in ks], [r * 0.028, r * 0.022], HUESO2, 3, 6, 0.1)
        for k in (0.4, 0.8):
            self.tubo([P(j / nn * TAU, k, 1.015) for j in range(nn + 1)], [r * 0.016], HUESO2, 3, nn, 0.1)
        for j in range(nn):  # the violet of the cave on some of its panes
            if (j * 5) % 3 == 0:
                k0, k1 = ks[2 - j % 2], ks[3 - j % 2]
                self.pon([P(j / nn * TAU, k0), P((j + 1) / nn * TAU, k0), P((j + 1) / nn * TAU, k1), P(j / nn * TAU, k1)], [(0, 1, 2), (0, 2, 3)], np.array([lin(0x6A3CC0), lin(0x6A3CC0), lin(0xB49AF0), lin(0xB49AF0)]), 0.0)
        if dentro == "huerto":
            for i in range(9):
                a, k = i * 2.4, math.sqrt((i + 0.4) / 9) * 0.8
                q = (x + math.sin(a) * r * k, y, z + math.cos(a) * r * k)
                self.mata(q, r * 0.27, HOJAS, 2)
                self.bola((q[0], y + r * 0.36, q[2]), r * 0.07, *((0xC81E10, 0xFF6A3A) if i % 3 else (0xF0A010, 0xFFE070)), 4, 2, 0.0)
        elif dentro == "luz":
            self.torno(x, z, [(r * 0.55, y, LUZ), (r * 0.5, y + h * 0.42, 0xF09028), (r * 0.58, y + h * 0.44, HUESO), (r * 0.3, y + h * 0.5, HUESO2), (0.01, y + h * 0.62, ORO)], AMBAR, 10, 0.0)
            for i in range(5):
                d, _ = dirs(i * 72 + 10)
                self.gente(V(x, y, z) + d * r * 0.76, i * 72, r * 0.26, 0x3A2030)

    def gota(self, p, r, tono=(NARANJA, LUZ), c=HUESO):
        """A lantern: a drop of light held by its bone petals, under `p`."""
        x, y, z = p
        self.torno(x, z, [(0.02, y - r * 3.6, ORO), (r * 0.55, y - r * 2.4, tono[0]), (r * 0.95, y - r * 1.4, tono[1]), (r * 0.5, y - r * 0.4, tono[0]), (r * 0.25, y, c)], c, 6, 0.0)
        for i in range(3):
            d, _ = dirs(i * 120)
            self.tubo([V(x, y, z), V(x, y - r * 1.3, z) + d * r * 1.12, V(x, y - r * 3.0, z) + d * r * 0.3], [r * 0.16, r * 0.12, r * 0.05], c, 3, 4, 0.2)

    def farol(self, p, baja, r, tono=(NARANJA, LUZ)):
        self.tubo([V(*p), V(*p) - UP * baja], [r * 0.12], HUESO, 3, 1, 0.3)
        self.gota(V(*p) - UP * baja, r, tono)

    def jaula(self, p, baja, r):
        """A hanging cabin: a violet ball caged in bone, its lit window all round."""
        x, y, z = p
        self.tubo([V(*p), V(*p) - UP * baja], [r * 0.1], HUESO, 3, 1, 0.3)
        c = V(x, y - baja - r, z)
        k = lambda q: (r * math.cos(q), c[1] + r * math.sin(q))
        self.torno(x, z, [(0.02, c[1] - r * 1.5, ORO), (r * 0.3, c[1] - r * 0.98, NARANJA), (*k(-0.75), MORADO), (*k(-0.25), 0xD06018), (*k(-0.2), LUZ), (*k(0.25), 0xFFB040), (*k(0.3), MORADO), (*k(0.95), 0x8A56D0), (0.02, c[1] + r, HUESO2)], VIOLETA, 10, 0.1)
        for i in range(5):
            d, _ = dirs(i * 72)
            self.tubo([c + d * r * 1.05 * math.cos(q) + UP * r * 1.05 * math.sin(q) for q in np.linspace(-1.4, 1.5, 6)], [r * 0.06], HUESO2, 3, 5, 0.2)
        self.torno(x, z, [(r * 1.07, c[1] - r * 0.22, HUESO), (r * 1.13, c[1] - r * 0.06, HUESO2)], HUESO, 10, 0.2)

    def arcada(self, a, b, ancho=4.0, flecha=3.0, n=7, lado=0.0):
        self.puente(a, b, ancho, flecha, 0xE0AE72, HUESO2, n, lado, 1.5)

    # ── What lives there ──────────────────────────────────────────────────────────────────────────────────────────
    def flor(self, p, r, tonos=(0xFF9A3A, 0xE0369A, 0xF884D0)):
        """A magenta lotus with its light."""
        p = V(*p)
        for m, k, sube, g in ((6, 1.0, 0.45, 0.0), (5, 0.72, 1.0, 0.5)):
            for i in range(m):
                d, _ = dirs((i + g) * 360 / m)
                self.hoja(p, uni(d + UP * sube), r * k * 1.25, r * 0.62, tonos[0], tonos[1] if m == 6 else tonos[2], 0.1, uni(UP - d * 0.5), 0.2)
        self.bola(p + UP * r * 0.35, r * 0.24, FUEGO2, LUZ, 5, 3, 0.0)

    def ramo(self, p, r):
        self.mata(p, r, HOJAS, 3)
        for i in range(4):
            d, _ = dirs(i * 90 + 20)
            self.bola(V(*p) + d * r * 0.6 + UP * r * 0.75, r * 0.32, 0x9030C0, 0xF090E8, 4, 2, 0.1)

    def seta(self, p, h, c=(0x5A20A8, 0xB468F0)):
        x, y, z = p
        self.torno(x, z, [(h * 0.12, y, AMBAR), (h * 0.08, y + h * 0.5, FUEGO3), (h * 0.18, y + h * 0.72, NARANJA), (h * 0.52, y + h * 0.66, 0xFFA050), (h * 0.5, y + h * 0.78, c[0]), (h * 0.3, y + h * 0.95, c[1]), (0.02, y + h, c[1])], AMBAR, 8, 0.15)

    def cristal(self, p, h, c=0x2FC4F0, hacia=UP, M=None):
        p, o = V(*p), uni(V(*hacia))
        l = uni(np.cross(o, V(0.3, 0.1, 0.9)))
        w = np.cross(l, o)
        for i in range(4):
            q = i * 1.9 + p[0]
            d = uni(o + (l * math.cos(q) + w * math.sin(q)) * (0.5 if i else 0.05))
            k = h * (1.0 if i == 0 else 0.62)
            e, f = uni(np.cross(d, l + w * 0.1)), None
            f = np.cross(e, d)
            aro = [p + d * k * 0.68 + (e * math.cos(b) + f * math.sin(b)) * k * 0.17 for b in np.linspace(0, TAU, 5)[:4]]
            (M or self).pon([p, *aro, p + d * k], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], np.array([lin(c)] + [mezcla(c, 0xFFFFFF, 0.1 + 0.25 * (b % 2)) for b in range(4)] + [mezcla(c, 0xFFFFFF, 0.75)]), 0.0)

    def charca(self, r, n=26, fuego=False, honda=False, piedras=0, x=0.0, z=0.0, ovalo=1.0):
        """The pool on the ground (y 0), its shore uneven."""
        t = (0xFFF0A0, 0xE84A08, 0x7A1E08, 0xFF9A20) if fuego else (0x18B4D8, 0x0A84A8, 0x044A6A, 0x4CD4E4) if honda else (0xB8FAFF, 0x0FA0DC, 0x07568E, 0x5CDCF4)
        o = [r * (1 + 0.035 * math.sin(3 * k / n * TAU + r) + 0.025 * math.sin(5 * k / n * TAU + 1)) for k in range(n)]
        self.malla([[(x + math.sin(k / n * TAU) * o[k] * q, 0.5 if q < 1 else 0.0, z + math.cos(k / n * TAU) * o[k] * q * ovalo) for k in range(n)] for q in (0.0, 0.4, 0.9, 0.97, 1.0)], np.array([lin(t[0]), lin(t[1]), lin(t[2]), lin(t[3]), lin(t[2])]), 0.0)
        for i in range(piedras):
            a = i / piedras * TAU
            k = r * 1.0
            s = r * 0.11 * (0.8 + 0.5 * azar(i, r))
            self.bola((x + math.sin(a) * k, s * 0.25, z + math.cos(a) * k * ovalo), (s, s * 0.75, s), 0x5A524E, 0xB0A498, 5, 3, 0.7)

    def cascada(self, p, y0, ancho, a=0, c=AGUA2, fuera=0.6, splash=True):
        """A fall from `p` down to `y0`: a sheet, its brighter threads and its foam."""
        p = V(*p)
        d, l = dirs(a)
        f = lambda s, o: [p + l * s + d * o, p + l * s + d * (fuera + o) - UP * min(2.0, (p[1] - y0) * 0.2), V(p[0], y0, p[2]) + l * s + d * (fuera + o)]
        self.cinta(f(0, 0), ancho, mezcla(c, AGUA, 0.35), d, 4, 0.0)
        for s, w in ((-0.34, 0.12), (0.02, 0.2), (0.33, 0.1)):
            self.cinta(f(s * ancho, 0.15), ancho * w, AGUA3, d, 4, 0.0)
        if splash:
            for i in range(4):
                e = dirs(a + 90 * i)[0]
                self.bola(V(p[0], y0 + ancho * 0.1, p[2]) + d * fuera + e * ancho * 0.5, ancho * 0.24, AGUA2, 0xF4FFFF, 5, 2, 0.0)

    # ── The small Commanders: water and fire, in any shape ─────────────────────────────────────────────────────────
    def tonos(self, fuego):
        return (FUEGO, FUEGO2, FUEGO3) if fuego else (AGUA, AGUA2, AGUA3)

    def llama(self, p, h, r, fuego=True, a=0.0, curva_=0.3):
        """A tongue of fire (or a leap of water), bent to `a`."""
        c, c2, c3 = self.tonos(fuego)
        p = V(*p)
        d, l = dirs(a)
        self.tubo([p, p + UP * h * 0.3 + d * h * curva_ * 0.5, p + UP * h * 0.65 + d * h * curva_ * 0.35, p + UP * h + d * h * curva_ * 1.1], [r * 0.6, r, r * 0.55, r * 0.05], 0xFFC83A if fuego else c2, 4, 6, 0.0, c if fuego else 0x8CE4FF)

    def arbolito(self, p, h, w, fuego, hojas=6, bajas=4, raices=7, copa=6, medio=None, gira=0.0, hebras=4, chorros=True, suelo=None):
        """The small Commander as a tree. `medio`: (from, to) degrees its leaves and roots take, to leave the rest to its mate."""
        c, c2, c3 = self.tonos(fuego)
        p = V(*p)
        a0, a1 = medio or (0, 360)
        paso = lambda i, n: a0 + (i + 0.5) / n * (a1 - a0) + gira
        for i in range(hebras):  # its trunk, of threads that twist
            g = lambda t: dirs(i * 360 / hebras + 150 * t)[0]
            self.tubo([p + g(t) * h * r + UP * h * t for t, r in ((0, 0.13), (0.14, 0.07), (0.3, 0.05), (0.46, 0.065), (0.6, 0.12))], [h * 0.046, h * 0.04, h * 0.036, h * 0.022], c, 4, 7, 0.0, c2)
        self.torno(p[0], p[2], [(h * 0.075, p[1], c3), (h * 0.035, p[1] + h * 0.2, c3), (h * 0.04, p[1] + h * 0.56, c2)], c2, 6, 0.0)
        for i in range(raices):
            d, l = dirs(paso(i, raices))
            s = 1 if i % 2 else -1
            self.tubo([p + d * h * 0.05 + UP * h * 0.15, p + d * w * 0.2 + UP * h * 0.055, p + d * w * 0.36 + l * s * w * 0.05 + UP * h * 0.02, p + d * w * 0.52 - l * s * w * 0.03], [h * 0.034, h * 0.026, h * 0.016, h * 0.004], c, 4, 5, 0.0, c2)
        hoja = (c2, c, FUEGO3) if fuego else (c2, 0x2AAAE8, AGUA3)
        for n, y, k, g in ((hojas, 0.56, 1.0, 0.0), (bajas, 0.34, 0.62, 0.5)):
            for i in range(n):
                a = paso(i + g * (medio is None), n)
                q = self.ala(p + UP * h * y, a, w * (0.56 if fuego else 0.52) * k, w * (0.2 if fuego else 0.32) * k, h * 0.15 * k, h * (0.14 if fuego else 0.05), hoja, c2 if fuego else c, 6, 0, c3, 0.3, 26 if fuego else 0, borde=h * 0.008, sombra=0.0, abanico=not fuego)
                if chorros and not fuego and (i % 2 == 0 or n < 5):
                    y0 = p[1] if suelo is None else suelo
                    self.cinta([q, V(q[0], y0, q[2])], h * 0.012, AGUA3, dirs(a)[0], 1, 0.0)
        for i in range(copa):
            a = i * 360 / copa + 20
            d, l = dirs(a)
            k = (1.0, 0.7)[i % 2]
            o = p + UP * h * 0.55
            if fuego:
                self.llama(o + d * h * 0.045 + UP * h * 0.05 * (1 - k), h * 0.34 * k + h * 0.06, h * 0.034, True, a, 0.42)
            else:
                f = o + d * w * 0.3 * k + UP * h * (0.42 - 0.12 * (1 - k))
                m = o + d * w * 0.13 * k + UP * h * 0.17
                self.tubo([o, m, f, f - d * w * 0.04 + UP * h * 0.03], [h * 0.03, h * 0.018, h * 0.01, h * 0.003], 0x18B4F4, 4, 6, 0.0, 0x7CE2FF)
                for s in (-1, 1):
                    e = m + (d * 0.4 + l * s) * w * 0.09 * k + UP * h * 0.15
                    self.tubo([m, (m + e) / 2 + l * s * w * 0.02, e], [h * 0.018, h * 0.012, h * 0.003], c2, 3, 2, 0.0, 0x9CECFF)
                self.bola(f + UP * h * 0.05, h * 0.013, c3, 0xFFFFFF, 4, 2, 0.0)
        self.llama(p + UP * h * 0.55, h * 0.45, h * 0.06, fuego, 0, 0.0)

    def helice(self, p, h, r, vueltas=1.5, tonos=((AGUA, 0x7CE2FF), (AGUA, 0x7CE2FF)), g=None, peldanos=9, giro=0.0):
        """The double helix, one thread of each mate (or both of water)."""
        p = V(*p)
        g = g or r * 0.16
        n = round(14 * vueltas)
        P = [[p + dirs(giro + s * 180 + 360 * vueltas * i / n)[0] * r + UP * h * i / n for i in range(n + 1)] for s in (0, 1)]
        for ps, (c, c2) in zip(P, tonos):
            self.tubo(ps, [g * 0.7, g, g, g * 0.6], c, 5, n, 0.0, c2)
            self.tubo([q + UP * g * 1.0 for q in ps], [g * 0.3], c2, 3, n, 0.0)
        for i in range(peldanos):
            k = round((i + 0.5) / peldanos * n)
            m = (P[0][k] + P[1][k]) / 2
            for ps, (c, c2) in zip(P, tonos):
                self.tubo([ps[k], m], [g * 0.32], c2, 3, 1, 0.0)

    def atomo(self, c, r, fuego=True, orbitas=3, nn=V(0, 0, 1)):
        c = V(*c)
        t, t2, t3 = self.tonos(fuego)
        self.bola(c, r * 0.27, t2, 0xFFFBD8 if fuego else 0xFFFFFF, 8, 5, 0.0)
        l = uni(np.cross(UP, nn))
        for i in range(orbitas):
            a = i / orbitas * math.pi + 0.0
            e, f = l * math.sin(a) + UP * math.cos(a), l * math.cos(a) - UP * math.sin(a) + nn * 0.55
            self.tubo([c + e * math.cos(q) * r + f * math.sin(q) * r * 0.36 for q in np.linspace(0, TAU, 17)], [r * 0.045], t2, 4, 16, 0.0, t2)
            q = 0.9 + i * 2
            self.bola(c + e * math.cos(q) * r + f * math.sin(q) * r * 0.36, r * 0.085, t3, 0xFFFFFF, 5, 3, 0.0)
        for i in range(8):
            d = l * math.sin(i * TAU / 8 + 0.2) + UP * math.cos(i * TAU / 8 + 0.2)
            w = np.cross(d, nn) * r * 0.05
            self.pon([c + d * r * 0.22 - w, c + d * r * 0.22 + w, c + d * r * 0.55], [(0, 1, 2)], t3, 0.0)

    def medusa(self, p, r, largo, n=9, abre=0.0, aros=False):
        """The Commander of water as a jellyfish, its bell at `p`."""
        p = V(*p)
        x, y, z = p
        self.torno(x, z, [(r * 0.7, y - r * 0.12, AGUA3), (r * 1.0, y, AGUA2), (r * 1.02, y + r * 0.12, 0x1BA4E6), (r * 0.8, y + r * 0.48, AGUA), (r * 0.42, y + r * 0.7, AGUA2), (0.02, y + r * 0.78, AGUA3)], AGUA2, 14, 0.0)
        for i in range(7):
            d, _ = dirs(i * 360 / 7)
            self.tubo([p + d * r * 1.03 + UP * r * 0.1, p + d * r * 0.83 + UP * r * 0.49, p + d * r * 0.4 + UP * r * 0.74, p + UP * r * 0.8], [r * 0.035, r * 0.02], AGUA3, 3, 4, 0.0)
        for i in range(n):
            d, l = dirs(i * 360 / n + 10)
            s = 1 if i % 2 else -1
            k = largo * (1.0 if i % 2 else 0.75)
            self.tubo([p + d * r * 0.86, p + d * r * (0.95 + abre * 0.5) - UP * k * 0.3 + l * s * r * 0.12, p + d * r * (0.62 + abre) - UP * k * 0.65 - l * s * r * 0.12, p + d * r * (0.8 + abre * 1.4) - UP * k], [r * 0.085, r * 0.07, r * 0.05, r * 0.015], AGUA2, 3, 7, 0.0, 0x8CE8FF)
        self.torno(x, z, [(r * 0.16, y - largo * 0.8, AGUA3), (r * 0.12, y - largo * 0.4, AGUA2), (r * 0.42, y - r * 0.05, AGUA3)], AGUA3, 6, 0.0)
        if aros:
            for k, h, e in ((1.35, 0.42, 0.18), (1.25, 0.1, -0.2)):
                self.tubo([p + V(math.sin(q) * r * k, r * h + math.sin(q + 1) * r * e, math.cos(q) * r * k) for q in np.linspace(0, TAU, 19)], [r * 0.045], AGUA2, 3, 18, 0.0)

    def sierpe(self, p, h, fuego, mira=1):
        """The small Commander as a dragon that rises out of its fountain; `mira`: the side (±1) it looks to."""
        c, c2, c3 = self.tonos(fuego)
        c3 = 0xFFC030 if fuego else 0x8CE8FF
        p = V(*p)
        Q = lambda x, y, z=0.0: p + V(x * mira, y, z) * h
        cuerpo = [Q(0.3, 0.0, 0.05), Q(0.05, 0.05, 0.22), Q(-0.24, 0.13, 0.08), Q(-0.2, 0.28, -0.08), Q(0.06, 0.4, -0.02), Q(0.14, 0.56, 0.04), Q(-0.02, 0.72, 0.05), Q(0.06, 0.86, 0.06), Q(0.22, 0.88, 0.08)]
        self.tubo(cuerpo, [h * 0.05, h * 0.09, h * 0.1, h * 0.095, h * 0.085, h * 0.07, h * 0.055, h * 0.06], c, 6, 26, 0.0, c2)
        self.tubo([Q(0.16, 0.9, 0.08), Q(0.26, 0.89, 0.08), Q(0.36, 0.84, 0.08), Q(0.46, 0.79, 0.08)], [h * 0.06, h * 0.075, h * 0.045, h * 0.018], c2, 6, 3, 0.0, c3)
        for s in (-1, 1):
            self.bola(Q(0.28, 0.915, 0.08 + s * 0.055), h * 0.014, 0xFFFFFF, None, 4, 2, 0.0)
            self.llama(Q(0.2, 0.92, 0.08 + s * 0.04), h * 0.24, h * 0.022, fuego, -90 * mira + s * 20, 0.8)
            self.llama(Q(0.14, 0.88, 0.08 + s * 0.05), h * 0.16, h * 0.018, fuego, -90 * mira + s * 45, 0.9)
        P = curva(cuerpo, 16)
        for i in range(3, 15):  # its crest
            t = uni(P[i + 1] - P[i - 1])
            n = uni(np.cross(t, V(0, 0, 1))) * -mira
            self.pon([P[i] - t * h * 0.03 + n * h * 0.05, P[i] + t * h * 0.04 + n * h * 0.05, P[i] + n * h * 0.15 - t * h * 0.05], [(0, 1, 2)], c3, 0.0)
        for i in range(7):
            d = dirs(i * 51)[0]
            self.llama(p + d * h * 0.3, h * (0.16 if i % 2 else 0.24), h * 0.03, fuego, i * 51, 0.3)

    def fuente(self, p, r, fuego):
        """The basin it comes out of."""
        x, y, z = p
        self.torno(x, z, [(r * 1.0, y, HUESO), (r * 1.04, y + r * 0.16, HUESO2), (r * 0.92, y + r * 0.16, ORO), (r * 0.9, y + r * 0.1, FUEGO if fuego else AGUA), (0.02, y + r * 0.13, FUEGO3 if fuego else AGUA3)], HUESO, 18, 0.1)

    def loto(self, p, r, alto=None, petalos=8, tallo=0.0, corazon=True, abre=0.6):
        """The Commander of fire as a lotus of flames."""
        p = V(*p)
        h = alto or r * 1.2
        for m, k, y, g, t in ((petalos, 1.0, 0.55, 0.0, (FUEGO2, FUEGO, 0xFFA020)), (petalos - 2, abre, 0.9, 0.5, (0xFFB020, FUEGO, 0xFFB428))):
            for i in range(m):
                a = (i + g) * 360 / m
                d, l = dirs(a)
                filas, col = [], []
                for j, (q, z, w) in enumerate(((0.08, 0.0, 0.1), (0.42, 0.12, 0.3), (0.72, 0.42, 0.3), (0.86, 0.75, 0.16), (1.0, 1.0, 0.0))):
                    o = p + d * r * k * q + UP * h * y * z
                    filas.append([o - l * r * w * k, o + UP * h * 0.02 - d * r * 0.06, o + l * r * w * k])
                    col.append([mezcla(t[1], t[2], j / 4), mezcla(t[0], t[2], j / 4), mezcla(t[1], t[2], j / 4)])
                self.malla(filas, np.array(col), 0.0, False)
        for i in range(5):
            self.llama(p + dirs(i * 72)[0] * r * 0.16, h * (0.85 if i % 2 else 0.65), r * 0.09, True, i * 72, 0.22)
        if corazon:
            self.bola(p + UP * h * 0.24, r * 0.25, FUEGO2, 0xFFFCE0, 8, 5, 0.0)
        if tallo:
            for i in range(4):
                g = lambda t: dirs(i * 90 + 160 * t)[0]
                self.tubo([p - UP * tallo + g(0) * r * 0.34, p - UP * tallo * 0.7 + g(0.3) * r * 0.13, p - UP * tallo * 0.3 + g(0.6) * r * 0.1, p + g(1) * r * 0.2], [r * 0.1, r * 0.07, r * 0.09], FUEGO, 4, 6, 0.0, FUEGO3)

    # ── Banners ───────────────────────────────────────────────────────────────────────────────────────────────────
    def estandarte(self, p, ancho, largo, a, signo, inclina=0.0, corto=False, percha=True):
        """A pointed banner of the plates: golden hem, the cloth (apart, its side's colour) and its sign in gold, on both faces.
        `corto`: the broad one of the middle, like a shield."""
        d, l = dirs(a)
        p = V(*p)
        w = ancho / 2
        baja = uni(-UP + d * math.tan(rad(inclina)))
        f = uni(np.cross(l, -baja))
        f = f if f @ d > 0 else -f
        q = lambda x, y, o=0.0: p + l * x * w + baja * y * largo + f * o
        B = [(-1, 0), (-0.5, 0.025), (0, 0.035), (0.5, 0.025), (1, 0)] + ([(1.06, 0.34), (0.9, 0.62), (0.5, 0.84), (0, 1), (-0.5, 0.84), (-0.9, 0.62), (-1.06, 0.34)] if corto else [(1, 0.42), (1, 0.84), (0.5, 0.9), (0, 1), (-0.5, 0.9), (-1, 0.84), (-1, 0.42)])
        c = (0, 0.45)
        e = lambda k, ky: [(x * k, c[1] + (y - c[1]) * ky) for x, y in B]
        k = 1 - min(0.2, 0.55 / w + 0.07)
        ky = 1 - (1 - k) * w / largo * 2.4
        self.malla([[q(*b) for b in B], [q(*b) for b in e(k, ky)]], np.array([lin(0xD08A1A), lin(0xFFD45A)]), 0.15)
        for s in (1, -1):
            v, t = orilla([q(*b, 0.12 * s) for b in e(k * 1.02, ky * 1.005)], q(*c, 0.12 * s))
            self.tela.pon(v, t, np.array([lin(0xFFFFFF)] + [mezcla(0xFFFFFF, 0x9A90B8, 0.25 + 0.5 * b[1]) for b in B]), 0.15)
            m = c[1] - (0.03 if corto else 0.02)
            r = w * 0.8
            def pon(ps, tono=ORO, z=0.0, s=s):
                ps = [q(x * r / w * s, m - y * r / largo, s * (0.3 + z)) for x, y in ps]
                v, t = orilla(ps, np.mean(ps, 0))
                self.pon(v, t, tono, 0.0)
            signo(pon)
            if not corto and largo > ancho * 3:  # its lower sprig
                for x in (-1, 0, 1):
                    pon([(x * 0.1, -1.9 if x else -1.75), (x * 0.55 - 0.1, -1.5 + (0 if x else 0.25)), (x * 0.62, -1.15 + (0 if x else 0.3)), (x * 0.3 + 0.1, -1.45 + (0 if x else 0.25))])
        if percha:
            self.tubo([q(-1.18, -0.01), q(1.18, -0.01)], [ancho * 0.045], HUESO2, 5, 1, 0.3)
            for x in (-1.2, 1.2):
                self.bola(q(x, -0.01), ancho * 0.075, 0xC07A1A, 0xFFE08A, 5, 3, 0.2)


# ── The signs: figures in a circle of radius 1 ────────────────────────────────────────────────────────────────────────
def giro2(a, ps, x0=0.0, y0=0.0):
    s, c = math.sin(a), math.cos(a)
    return [(x0 + x * c + y * s, y0 - x * s + y * c) for x, y in ps]


disco = lambda r, x=0.0, y=0.0, n=12: [(x + math.sin(q / n * TAU) * r, y + math.cos(q / n * TAU) * r) for q in range(n)]


def laurel(pon, y=0.0, r=0.92, n=4):
    for s in (-1, 1):
        for i in range(n):
            a = rad(170 - i * 24)
            pon(giro2(s * (a - 1.1), [(0, -0.05), (0.1, 0.13), (0, 0.32), (-0.1, 0.13)], s * math.sin(a) * r, y + math.cos(a) * r))


def signo_casa(pon):
    pon([(-0.68, 0.22), (0, 0.86), (0.68, 0.22), (0.5, 0.18), (-0.5, 0.18)])
    for s in (-1, 1):
        pon([(s * 0.46, 0.2), (s * 0.15, 0.2), (s * 0.15, -0.38), (s * 0.46, -0.38)])
    pon([(-0.16, 0.2), (0.16, 0.2), (0.16, 0.0), (-0.16, 0.0)])
    laurel(pon)


def signo_atomo(pon):
    n = 14
    for i in range(3):
        for j in range(n):
            e = lambda q, k: (math.sin(q) * 0.33 * k, math.cos(q) * 0.92 * (1 - (1 - k) * 0.36))
            q0, q1 = j / n * TAU, (j + 1.05) / n * TAU
            pon(giro2(i * math.pi / 3, [e(q0, 1), e(q1, 1), e(q1, 0.72), e(q0, 0.72)]), FUEGO3 if i else ORO, 0.02 * i)
    pon(disco(0.2), 0xFFFFE0, 0.08)


def signo_loto(pon):
    for a, k in ((0, 0.8), (0.55, 0.72), (-0.55, 0.72), (1.1, 0.6), (-1.1, 0.6)):
        pon(giro2(a, [(0, 0.02), (0.15, 0.3), (0, k), (-0.15, 0.3)], 0, 0.12), ORO if a else FUEGO3, 0.03 if a == 0 else 0)
    for s in (-1, 1):  # the hands
        pon([(s * 0.06, -0.42), (s * 0.4, -0.12), (s * 0.46, -0.26), (s * 0.12, -0.6)])
        pon([(s * 0.38, -0.12), (s * 0.9, 0.36), (s * 0.96, 0.24), (s * 0.5, -0.3)])
        pon([(s * 0.5, -0.02), (s * 0.74, 0.44), (s * 0.8, 0.36), (s * 0.6, 0.0)])
    laurel(pon, -0.1, 0.86, 2)


def signo_manzana(pon):
    pon([(0, 0.4), (0.24, 0.5), (0.5, 0.42), (0.62, 0.14), (0.54, -0.2), (0.32, -0.44), (0.1, -0.42), (-0.1, -0.42), (-0.32, -0.44), (-0.54, -0.2), (-0.62, 0.14), (-0.5, 0.42), (-0.24, 0.5)], ORO)
    pon([(-0.36, 0.26), (-0.22, 0.34), (-0.3, 0.02), (-0.44, 0.04)], 0xFFF6C8, 0.06)
    pon([(-0.04, 0.4), (0.05, 0.4), (0.12, 0.74), (0.02, 0.74)], 0xFFE08A)
    pon([(0.08, 0.6), (0.3, 0.86), (0.6, 0.86), (0.36, 0.62)], FUEGO3)
    laurel(pon, -0.06, 0.88, 2)


def signo_trigo(pon):
    for a, x, k in ((0, 0, 1.0), (0.6, 0.12, 0.8), (-0.6, -0.12, 0.8)):
        g = lambda ps, t=ORO, z=0.0: pon(giro2(a, [(u * k, v * k) for u, v in ps], x, -0.62), t, z)
        g([(-0.035, -0.1), (0.035, -0.1), (0.025, 1.2), (-0.025, 1.2)])
        g([(0, 1.12), (0.12, 1.3), (0, 1.6), (-0.12, 1.3)], FUEGO3, 0.02)
        for i in range(3):
            for s in (-1, 1):
                y = 0.42 + i * 0.27
                g([(s * 0.03, y), (s * 0.24, y + 0.16), (s * 0.24, y + 0.42), (s * 0.05, y + 0.22)], ORO if i % 2 else 0xFFD860)


def signo_fuego_y_agua(pon):
    """The plate's: a flame that holds a drop."""
    pon([(-0.2, -0.86), (-0.56, -0.6), (-0.68, -0.2), (-0.56, 0.14), (-0.34, 0.4), (-0.24, 0.62), (-0.3, 0.95), (0.02, 0.62), (0.08, 0.3), (-0.1, 0.02), (-0.24, -0.26), (-0.18, -0.52)], 0xFF8A1A)
    pon([(-0.32, -0.62), (-0.48, -0.3), (-0.36, 0.06), (-0.16, 0.34), (-0.16, 0.06), (-0.32, -0.2)], FUEGO3, 0.04)
    pon([(-0.24, -0.84), (0.12, -0.92), (0.5, -0.74), (0.66, -0.4), (0.4, -0.58), (0.08, -0.66)], 0xFF8A1A)
    pon([(0.22, 0.44), (0.42, 0.08), (0.52, -0.18), (0.4, -0.44), (0.18, -0.54), (-0.04, -0.42), (-0.12, -0.18), (0.0, 0.1)], 0x18A8F4, 0.04)
    pon([(0.12, 0.06), (0.16, -0.16), (0.08, -0.36), (-0.02, -0.2)], 0xD8F8FF, 0.08)


def signo_brote(pon):
    """The plate's: a sprout of flames opening."""
    pon([(0, -0.7), (0.16, -0.1), (0.13, 0.4), (0, 0.98), (-0.13, 0.4), (-0.16, -0.1)], FUEGO3, 0.03)
    for s in (-1, 1):
        pon([(s * 0.05, -0.68), (s * 0.3, -0.2), (s * 0.42, 0.2), (s * 0.38, 0.66), (s * 0.2, 0.2), (s * 0.12, -0.2)])
        pon([(s * 0.08, -0.72), (s * 0.44, -0.4), (s * 0.64, -0.06), (s * 0.74, 0.34), (s * 0.44, 0.02), (s * 0.22, -0.38)])
        pon([(s * 0.08, -0.78), (s * 0.44, -0.66), (s * 0.72, -0.36), (s * 0.4, -0.5)])
