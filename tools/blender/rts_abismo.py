"""THE WAR'S BUILDINGS OF THE SEA BED, by hand from Berón's folder cast-love/water/abism (2026-12-27, docs/edificios-arbol/guerra-revision.md
«Abismo»): the Commander of the Abyss's Fire in its climate bubble, and the buildings, clusters of bubble-rooms in a living porous skin.

    python3 tools/blender/rts_edificios.py abismo-comandante abismo-maestro abismo-residencias abismo-entrenamiento abismo-ciencias abismo-cultivo abismo-convivencia abismo-mini

What the dossiers ask of all: hung in the water, touching the bed nowhere (so each floats over y 0, its light and its bubbles
under it), and great cloths and shields of its side. Only the Commander reaches the ground, by its sheathed roots, down to
its geothermal core. The Master Building and the Growing Centre have plates (v02), and the Commander has three; the Residence,
Sciences and Living-together, a sketch and a dossier; the Training Centre, nothing: it is ours, in their art.

Metres, the front towards +z. The cloth (`tela`) and the glass (`vidrio`) go apart, as the Polo's.
"""
import math

import numpy as np

from rts_piezas import TAU, Malla, V, curva, lin, mezcla, uni
from rts_polo import UP, Polo, dirs

HUESO, HUESO2, SOMBRA = 0xF6D3BB, 0xFFE9DA, 0xA8705F
CARNE, CARNE2, HONDO = 0xB0286F, 0x7A1A55, 0x4E1436
NARANJA, ORO, LUZ = 0xFF7A12, 0xFFB42A, 0xFFEFA0
AMBAR, CIAN, VIOLETA, VERDE, ROSA = 0xFFB648, 0x4FD6F6, 0xB66BFF, 0x7DF06A, 0xFF6FA8
NACAR = [0xA6D6F2, 0xC2B2F4, 0xE2C2F0, 0x93BCEC, 0xB2EEEA, 0xCDA8EE]
CORAL = [0xFF7F8E, 0xFF9E6B, 0x58C4F4, 0xE58BE0, 0xFFC1A0]
rad = math.radians


def azar(*k):
    """A number from 0 to 1, always the same for the same corner."""
    s = math.sin(sum((i + 1) * 12.9898 * x for i, x in enumerate(k)) + 4.1) * 43758.5453
    return s - math.floor(s)


class Abismo(Polo):
    def acaba(self):
        return self

    # ── The living skin ───────────────────────────────────────────────────────────────────────────────────────────
    def celdas(self, S, nu, nv, relleno, hueso=HUESO, marco=0.2, alza=0.5, hondo=0.2, cierra=True, brinca=0.16, lados=8, vidrio=False, sombra=0.7, salta=None, abre=None, fuera=1, brillo=0.0):
        """A skin of cells over a surface `S(u, v)` (both 0…1): a net of bone, `marco` of each cell wide and `alza` high, round oval
        cells `hondo` deep. `relleno(u, v, k)`: a cell's (edge, middle) colours. `vidrio`: the cells are of see-through glass;
        `salta(u, v)`: no cell there; `abre(u, v)`: its hole is open."""
        filas = max(1, nv)

        def P(x, y):
            # corners are shared: each one moves the same for all its cells
            kx, ky = round(x * 2) % (nu * 2), round(y * 3)
            dentro = 0 < ky < (filas - 1) * 3 + 1
            u = (x + (azar(kx, ky) - 0.5) * brinca * 2) / nu
            v = (y + 0.5 + (azar(ky, kx, 7) - 0.5) * brinca * 1.4 * dentro) / filas
            v = min(1.0, max(0.0, v))
            return (u % 1.0 if cierra else min(1.0, max(0.0, u))), v

        def normal(u, v):
            e = 0.004
            a = S((u + e) % 1.0 if cierra else min(1, u + e), v) - S((u - e) % 1.0 if cierra else max(0, u - e), v)
            b = S(u, min(1, v + e)) - S(u, max(0, v - e))
            n = np.cross(a, b)
            m = np.linalg.norm(n)
            return n / m * fuera if m > 1e-9 else UP * 0

        for j in range(filas):
            for i in range(nu):
                x = i + 0.5 * (j % 2) + (0 if cierra else 0.25)
                uc, vc = (x / nu) % 1.0, (j + 0.5) / filas
                if salta and salta(uc, vc):
                    continue
                esq = [(x, j + 2 / 3), (x + 0.5, j + 1 / 3), (x + 0.5, j - 1 / 3), (x, j - 2 / 3), (x - 0.5, j - 1 / 3), (x - 0.5, j + 1 / 3)]
                uv = [P(*q) for q in esq]
                borde = np.array([S(*q) for q in uv])
                N = [normal(*q) for q in uv]
                c = borde.mean(0)
                nc = uni(sum(N))
                cc = S(uc, vc)
                cc = c * 0.4 + cc * 0.6
                ext = np.array([b + n * alza for b, n in zip(borde, N)])
                # the oval inside: the hexagon, its corners rounded off
                m = lados
                ov = []
                for q in range(m):
                    t = q / m * 6
                    a, b = int(t) % 6, (int(t) + 1) % 6
                    f = t - int(t)
                    p = borde[a] * (1 - f) + borde[b] * f
                    d = p - cc
                    r = np.linalg.norm(d) or 1
                    medio = np.mean([np.linalg.norm(b_ - cc) for b_ in borde])
                    ov.append(cc + d * (1 - marco) * (0.72 + 0.28 * min(1.0, medio / r) if r > medio else 1.0))
                ov = np.array(ov)
                e, k = relleno(uc, vc, azar(i, j, 3))
                hs = lin(hueso)
                # net: from the hexagon to the oval
                v = [*ext, *(ov + nc * alza * 0.55)]
                f = []
                for q in range(m):
                    a = int(q / m * 6) % 6
                    b = int((q + 1) / m * 6) % 6
                    f.append((a, 6 + q, 6 + (q + 1) % m))
                    if a != b:
                        f.append((a, 6 + (q + 1) % m, b))
                self.pon(v, f, np.array([hs] * 6 + [mezcla(hueso, SOMBRA, 0.45)] * m), sombra)
                if abre and abre(uc, vc):
                    continue
                M = self.vidrio if vidrio else self
                M.pon([cc - nc * hondo + nc * (hondo + alza) * brillo, *(ov + nc * alza * 0.1)], [(0, q + 1, (q + 1) % m + 1) for q in range(m)], np.array([lin(k)] + [lin(e)] * m), 0.0 if vidrio else sombra * 0.8)

    def manga(self, ps, rs, nu, nv, relleno, chato=1.0, **k):
        """A sleeve of cells along a curve, `rs` its radii, `chato` its height for its width."""
        P = curva(ps, 24)
        T = np.gradient(P, axis=0)
        R = np.interp(np.linspace(0, 1, 25), np.linspace(0, 1, len(rs)), rs)
        L, l = [], np.cross(UP, uni(T[0])) if abs(uni(T[0])[1]) < 0.95 else V(1, 0, 0)
        for t in T:  # carried along the curve, so that it never turns over
            t = uni(t)
            l = uni(l - t * (l @ t))
            L.append(l)

        def S(u, v):
            i = min(23.999, v * 24)
            a, f = int(i), i - int(i)
            p, t, r = P[a] * (1 - f) + P[a + 1] * f, uni(T[a] * (1 - f) + T[a + 1] * f), R[a] * (1 - f) + R[a + 1] * f
            l = uni(L[a] * (1 - f) + L[a + 1] * f)
            w = np.cross(t, l)
            q = u * TAU
            return p + (l * math.cos(q) + w * math.sin(q) * chato) * r

        self.celdas(S, nu, nv, relleno, fuera=1, **k)

    def carne(self, calor=0.35):
        """Flesh: magenta cells, one in so many with the fire inside."""
        def f(u, v, k):
            if k < calor:
                return mezcla(CARNE2, NARANJA, 0.35), mezcla(NARANJA, ORO, k / max(calor, 0.01))
            return mezcla(HONDO, CARNE2, k), mezcla(CARNE2, CARNE, k)
        return f

    def nacar(self, luz=0.3):
        """Mother-of-pearl: blues, lilacs and pinks, by turns."""
        def f(u, v, k):
            a = lin(NACAR[int(k * 6) % 6])
            return a, mezcla(lin(NACAR[int(k * 17) % 6]), 0xFFFFFF, luz + 0.25 * k)
        return f

    def cupula_nacar(self, c, r, alto, nu=12, nv=4, v0=0.0, vidrio=False, hueso=HUESO, marco=0.12, alza=0.35, salta=None, flor=8, fz=1.0, hondo=-0.4):
        """A dome of mother-of-pearl, its cells closing into the flower at its top."""
        c = V(*c)
        tope = 0.8

        def S(u, v):
            h = (v0 + (tope - v0) * v) * math.pi / 2
            return c + V(math.sin(u * TAU) * math.cos(h) * r, math.sin(h) * alto, math.cos(u * TAU) * math.cos(h) * r * fz)

        self.celdas(S, nu, nv, self.nacar(), hueso, marco, alza, hondo, vidrio=vidrio, salta=salta, sombra=0.35, brillo=0.0)
        h = tope * math.pi / 2
        n = flor * 2
        ro = lambda i, k, y=0.0: c + V(math.sin(i / n * TAU) * math.cos(h) * r * k, math.sin(h + (math.pi / 2 - h) * (1 - k)) * alto + y, math.cos(i / n * TAU) * math.cos(h) * r * k * fz)
        for i in range(flor):
            j = i * 2
            (self.vidrio if vidrio else self).pon([ro(0, 0), ro(j, 0.62), ro(j + 1, 1.02), ro(j + 2, 0.62)], [(0, 1, 2), (0, 2, 3)], np.array([lin(LUZ), lin(NACAR[i % 6]), mezcla(NACAR[(i + 2) % 6], 0xFFFFFF, 0.4), lin(NACAR[i % 6])]), 0.0)
            self.tubo([ro(0, 0, 0.1), ro(j, 0.6, alza * 0.6), ro(j, 1.0, alza * 0.6)], [r * 0.012, r * 0.02], hueso, 3, 2, 0.2)
            self.tubo([ro(j, 0.6, alza * 0.6), ro(j + 1, 1.02, alza * 0.6), ro(j + 2, 0.6, alza * 0.6)], [r * 0.016], hueso, 3, 2, 0.2)
        self.bola(c + UP * alto * 1.0, r * 0.045, LUZ, 0xFFFFFF, 6, 3, 0.0)

    def sala(self, c, r, alto=None, tono=AMBAR, dentro="gente", nervios=6, giro=0.0, abajo=True, coral=0, orla=HUESO, boca=None):
        """A bubble-room: its shell of flesh below, its lit room behind the glass, its ribs and its ring; what `dentro` it holds."""
        c = V(*c)
        a = alto or r * 0.8
        n = 14
        # the shell below: bone lip, flesh, and a light under it
        if abajo:
            self.torno(c[0], c[2], [(r * 0.16, c[1] - a * 0.98, mezcla(ORO, LUZ, 0.3)), (r * 0.5, c[1] - a * 0.86, CARNE2), (r * 0.86, c[1] - a * 0.5, CARNE), (r * 1.0, c[1] - a * 0.12, mezcla(CARNE, HUESO, 0.5))], CARNE, n, 0.6)
            for i in range(nervios):
                d, _ = dirs(giro + (i + 0.5) / nervios * 360)
                self.tubo([c + d * r * 1.02 - UP * a * 0.1, c + d * r * 0.9 - UP * a * 0.52, c + d * r * 0.5 - UP * a * 0.9, c - UP * a * 1.04], [r * 0.06, r * 0.05, r * 0.03], orla, 3, 5, 0.6)
        self.torno(c[0], c[2], [(r * 1.0, c[1] - a * 0.14, SOMBRA), (r * 1.09, c[1] - a * 0.04, orla), (r * 1.07, c[1] + a * 0.07, HUESO2), (r * 0.97, c[1] + a * 0.07, orla)], orla, n, 0.5)
        # the room: a glowing floor, a lit drum in its middle with a dark band for its floors
        self.torno(c[0], c[2], [(0.01, c[1] + a * 0.02, mezcla(tono, 0xFFFFFF, 0.45)), (r * 0.98, c[1] + a * 0.02, mezcla(tono, 0x402040, 0.25))], tono, n, 0.0)
        if dentro != "vacio":
            self.torno(c[0], c[2], [(r * 0.5, c[1], mezcla(tono, 0xFFFFFF, 0.35)), (r * 0.46, c[1] + a * 0.32, tono), (r * 0.52, c[1] + a * 0.33, HUESO2), (r * 0.52, c[1] + a * 0.39, HUESO), (r * 0.34, c[1] + a * 0.4, mezcla(tono, 0xFFFFFF, 0.5)), (r * 0.26, c[1] + a * 0.7, mezcla(tono, 0xA04030, 0.25)), (0.01, c[1] + a * 0.78, HUESO)], tono, 10, 0.0)
        if dentro == "tanques":
            for i in range(5):
                d, _ = dirs(giro + i * 72)
                q = c + d * r * 0.74
                self.torno(q[0], q[2], [(r * 0.13, c[1] + a * 0.02, 0x51607A), (r * 0.13, c[1] + a * 0.1, mezcla(tono, 0x301050, 0.3)), (r * 0.13, c[1] + a * 0.42, mezcla(tono, 0xFFFFFF, 0.35)), (r * 0.14, c[1] + a * 0.44, 0xDCE6F2), (0.01, c[1] + a * 0.5, 0xDCE6F2)], tono, 6, 0.0)
        elif dentro == "gente":
            for i in range(4):
                g = giro + i * 90 + 40
                self.gente(c + dirs(g)[0] * r * 0.76 + UP * a * 0.03, g, max(1.9, r * 0.24), c=0x3A1830)
        # its glass, with its ribs
        self.vidrio.torno(c[0], c[2], [(r * 1.0, c[1] + a * 0.05, NACAR[0]), (r * 0.9, c[1] + a * 0.46, 0xDCEBFF), (r * 0.6, c[1] + a * 0.82, NACAR[1]), (0.01, c[1] + a * 1.02, 0xFFFFFF)], NACAR[0], n, 0.0)
        for i in range(nervios):
            d, _ = dirs(giro + i / nervios * 360)
            self.tubo([c + d * r * 1.02 + UP * a * 0.05, c + d * r * 0.9 + UP * a * 0.47, c + d * r * 0.58 + UP * a * 0.84, c + UP * a * 1.03], [r * 0.05, r * 0.035, r * 0.03], mezcla(orla, 0xE8D8FF, 0.4), 3, 5, 0.3)
        # what shines of the sky on it: pearl panes between some ribs
        for i in range(nervios):
            if i % 2:
                g = giro + (i + 0.5) / nervios * 360
                w = 360 / nervios * 0.36
                pts = lambda e, k, h: c + dirs(g + e)[0] * r * k + UP * a * h
                t = NACAR[i % 6]
                self.pon([pts(-w, 0.8, 0.64), pts(w, 0.8, 0.64), pts(w * 0.8, 0.44, 0.93), pts(-w * 0.8, 0.44, 0.93)], [(0, 1, 2), (0, 2, 3)], np.array([lin(t), lin(t), mezcla(t, 0xFFFFFF, 0.7), mezcla(t, 0xFFFFFF, 0.7)]), 0.0)
        for i in range(coral):
            g = giro + i * 360 / coral + self.az.uniform(-12, 12)
            self.coralito(c + dirs(g)[0] * r * 1.06, r * self.az.uniform(0.34, 0.5), self.az.choice(CORAL), dirs(g)[0])

    def cuello(self, a, b, r, tono=AMBAR, sube=0.0, nudos=True):
        """The neck between two bubbles: a waisted sleeve of glass and flesh, golden collars at its ends, a lit way inside."""
        a, b = V(*a), V(*b)
        m = (a + b) / 2 + UP * sube
        self.manga([a, m, b], [r * 1.35, r * 0.82, r * 1.35], 6, max(2, round(np.linalg.norm(b - a) / (r * 1.7))), self.carne(0.45), marco=0.22, alza=r * 0.13, hondo=r * 0.08, lados=6)
        if nudos:
            t = uni(b - a)
            l = uni(np.cross(t, UP))
            u = np.cross(l, t)
            for p in (a + t * r * 0.3, b - t * r * 0.3):
                self.tubo([p + (l * math.cos(q) + u * math.sin(q)) * r * 1.4 for q in np.linspace(0, TAU, 11)], [r * 0.16], ORO, 3, 10, 0.1)

    def coralito(self, p, h, c, hacia=None, ramas=5):
        """A bush of coral grown on the skin."""
        p = V(*p)
        o = uni((hacia if hacia is not None else UP * 0) * 0.7 + UP)
        l = uni(np.cross(o, V(0.3, 0.1, 0.9)))
        w = np.cross(l, o)
        c2 = mezcla(c, 0xFFFFFF, 0.45)
        for i in range(ramas):
            g = i / ramas * TAU + self.az.random()
            d = uni(o + (l * math.cos(g) + w * math.sin(g)) * (0.75 if i else 0.1))
            m = p + d * h * 0.55
            f = m + uni(d + o * 0.5) * h * 0.5
            self.tubo([p, m, f], [h * 0.1, h * 0.08, h * 0.07], c, 3, 2, 0.5, c2)
            e = m + uni(d + l * (0.9 if i % 2 else -0.9)) * h * 0.38
            self.tubo([m, e], [h * 0.07, h * 0.055], c, 3, 1, 0.5, c2)
            for q in (f, e):
                self.bola(q, h * 0.09, c2, 0xFFFFFF, 4, 2, 0.0)

    def arbol_luz(self, p, alto, ancho, n=9, giro=0.0, tono=ORO, raices=6, fz=1.0):
        """The tree of light inside: mineral and branched, no plant; from its foot to the ribs of the dome."""
        p = V(*p)
        k = V(1, 1, fz)
        g = alto * 0.055
        self.tubo([p, p + UP * alto * 0.2, p + UP * alto * 0.52], [g * 2.1, g * 1.15, g * 1.2], LUZ, 7, 5, 0.0, tono)
        for i in range(raices):
            d, _ = dirs(giro + i * 360 / raices)
            self.tubo([p + UP * alto * 0.1, p + d * k * ancho * 0.16 + UP * alto * 0.03, p + d * k * ancho * 0.34 + UP * alto * 0.01], [g, g * 0.7, g * 0.15], ORO, 3, 3, 0.0, LUZ)
        for i in range(n):
            d, l = dirs(giro + i * 360 / n)
            q = (1.0, 0.7)[i % 2]
            a = p + UP * alto * (0.42 + 0.06 * (i % 3))
            m = p + d * k * ancho * 0.3 * q + UP * alto * (0.66 + 0.1 * (1 - q))
            f = p + d * k * ancho * 0.62 * q + UP * alto * (0.86 + 0.3 * (1 - q))
            self.tubo([a, m, f], [g * 0.85, g * 0.55, g * 0.22], tono, 4, 5, 0.0, LUZ)
            for s in (-1, 1):
                e = p + (d * 0.72 + l * s * 0.32) * k * ancho * q + UP * alto * (0.74 + 0.2 * (i % 2))
                self.tubo([m, (m + e) / 2 + UP * alto * 0.05, e], [g * 0.45, g * 0.3, g * 0.1], tono, 3, 3, 0.0, LUZ)

    # ── What hangs under them, and what their side flies ───────────────────────────────────────────────────────────
    def quilla(self, c, r, baja, n=8, zarcillos=10, largo=8.0, fx=1.0, fz=1.0):
        """The belly: a star of light where the ribs meet (the plates' view from below), and tendrils that end free in the water."""
        c = V(*c)
        k = V(fx, 1, fz)
        self.torno(c[0], c[2], [(r, c[1], mezcla(CARNE, HUESO, 0.3)), (r * 0.72, c[1] - baja * 0.5, CARNE2), (r * 0.32, c[1] - baja * 0.9, mezcla(NARANJA, CARNE, 0.4)), (r * 0.16, c[1] - baja, ORO), (0.01, c[1] - baja * 1.12, LUZ)], CARNE, 18, 0.4) if fx == fz == 1 else self.malla(
            [[c + V(math.sin(i / 18 * TAU) * q * r * fx, -baja * h, math.cos(i / 18 * TAU) * q * r * fz) for i in range(18)] for q, h in ((1, 0), (0.72, 0.5), (0.32, 0.9), (0.16, 1), (0.01, 1.12))],
            np.array([mezcla(CARNE, HUESO, 0.3), lin(CARNE2), mezcla(NARANJA, CARNE, 0.4), lin(ORO), lin(LUZ)]), 0.4)
        for i in range(n):
            d, _ = dirs(i * 360 / n)
            self.tubo([c + d * k * r * 1.02, c + d * k * r * 0.74 - UP * baja * 0.56, c + d * k * r * 0.33 - UP * baja * 0.98, c - UP * baja * 1.1], [r * 0.05, r * 0.045, r * 0.03], HUESO, 4, 6, 0.4, ORO)
        for i in range(zarcillos):
            a = i * 360 / zarcillos + 11
            d, l = dirs(a)
            o = c + d * k * r * (0.62 if i % 2 else 0.86) - UP * baja * (0.62 if i % 2 else 0.3)
            h = largo * self.az.uniform(0.7, 1.1)
            self.zarcillo(o, h, d, l, r * 0.03)

    def zarcillo(self, o, h, d, l, g):
        s = 1 if self.az.random() > 0.5 else -1
        self.tubo([o, o - UP * h * 0.35 + d * h * 0.1, o - UP * h * 0.7 + l * s * h * 0.12, o - UP * h + d * h * 0.12 - l * s * h * 0.05], [g * 1.5, g, g * 0.7, g * 0.25], HUESO, 4, 6, 0.3, ORO)
        self.bola(o - UP * h + d * h * 0.12 - l * s * h * 0.05, g * 1.3, LUZ, None, 4, 2, 0.0)

    def suben(self, r, alto, n=26):
        """The bubbles that hold it up: they come out of the bed under it. Its light falls there too."""
        for i in range(n):
            a, k = i * 137.5, math.sqrt((i + 0.5) / n)
            h = alto * azar(i, 9)
            p = dirs(a)[0] * r * k * (0.45 + 0.55 * h / alto) + UP * (h + 0.7)
            e = 0.35 + 0.75 * self.az.random()
            self.bola(p, e, 0x7FD8EC, 0xF2FFFF, 5, 3, 0.0)

    def gallardete(self, ps, ancho, onda=1.2, n=16):
        """A long cloth of its side flying in the current, as the Growing Centre's plate has them: swelling, split in two at its tip."""
        P = curva(ps, n)
        T = np.gradient(P, axis=0)
        filas, col = [], []
        for i, (p, t) in enumerate(zip(P, T)):
            k = i / n
            w = ancho * (0.55 + 0.6 * math.sin(math.pi * min(1, k * 1.25)) ** 1.2) * (1 - 0.75 * max(0, (k - 0.7) / 0.3) ** 1.5)
            l = uni(np.cross(uni(t), V(0, 0, 1)))
            l = l if l[1] > 0 else -l
            z = V(0, 0, 1) * math.sin(k * 7) * onda
            # leaning back, so that it is read from above as from the front
            l = uni(l + V(0, 0, -0.75))
            filas.append([p + z + l * w * q for q in (-0.5, -0.17, 0.17, 0.5)])
            u = 0.5 + 0.5 * math.sin(k * 9)
            col.append([mezcla(0xFFFFFF, 0xB8A8D8, 0.15 + 0.5 * u), lin(0xFFFFFF), mezcla(0xFFFFFF, 0xC8C0E8, 0.6 * (1 - u)), mezcla(0xFFFFFF, 0xFFE9B0, 0.3)])
        self.tela.malla(filas, np.array(col), 0.15, False)
        F = np.array(filas)
        for j in (0, 3):
            self.tubo(F[:, j], [ancho * 0.035], ORO, 3, n, 0.0)

    def signo(self, c, r, dibujo, inclina=28, pico=True, atras=True):
        """The shield: a golden ring ending in a point, its pearl field and its sign in light, leaning to the camera; on both faces."""
        c = V(*c)
        for cara in (1, -1) if atras else (1,):
            nn = uni(V(0, math.sin(rad(inclina)) if cara > 0 else -math.sin(rad(inclina)), math.cos(rad(inclina)) * cara))
            l = V(cara, 0, 0)
            u = uni(np.cross(nn, l))
            P = lambda x, y, z=0.0: c + (l * x + u * y) * r + nn * (r * 0.06 + z * r)
            n = 24
            forma = lambda k: [(math.sin(q / n * TAU) * k, math.cos(q / n * TAU) * k - (0.36 * k * max(0, -math.cos(q / n * TAU) - 0.86) / 0.14 if pico else 0)) for q in range(n)]
            E, I = forma(1.0), forma(0.84)
            self.malla([[P(*q, -0.06) for q in forma(1.02)], [P(*q, 0.07) for q in E], [P(*q, 0.07) for q in I], [P(*q) for q in I]], np.array([lin(0xA8601C), lin(ORO), lin(0xFFD98A), lin(0xC07A22)]), 0.1)
            self.pon([P(0, 0), *[P(*q) for q in I]], [(0, q + 1, (q + 1) % n + 1) for q in range(n)], np.array([lin(0xF4E8FF)] + [mezcla(0x6C58B8, 0x4A86C8, 0.5 + 0.5 * math.sin(q)) for q in range(n)]), 0.0)
            dibujo(lambda ps, t, z=0.05: self.cara([P(x, y, z) for x, y in ps], t, 0.0))

    def basalto(self, r, n=11, alto=3.0, hueco=0.55):
        """Cracked rock of the bed."""
        for i in range(n):
            a = i * 360 / n + self.az.uniform(-9, 9)
            d, l = dirs(a)
            for k, h in ((hueco + 0.12, 1.0), (0.94, 0.55)):
                p = d * r * k * self.az.uniform(0.95, 1.06) + l * r * 0.1 * (h < 1)
                w = r * self.az.uniform(0.2, 0.3)
                hh = alto * h * self.az.uniform(0.7, 1.2)
                m = 6
                f0 = [p + V(math.sin(q / m * TAU + i) * w * self.az.uniform(0.85, 1.15), 0, math.cos(q / m * TAU + i) * w) for q in range(m)]
                t = [q * V(1, 0, 1) * 0.0 + p + (q - p) * 0.66 + UP * hh * self.az.uniform(0.8, 1.1) for q in f0]
                self.malla([f0, t], np.array([lin(0x2E2C38), lin(0x5A5666)]))
                self.pon([p + UP * hh, *t], [(0, q + 1, (q + 1) % m + 1) for q in range(m)], 0x6E6A7C)


# ── The signs of each building ─────────────────────────────────────────────────────────────────────────────────────────
def giro2(a, ps):
    s, c = math.sin(a), math.cos(a)
    return [(x * c + y * s, -x * s + y * c) for x, y in ps]


def roseta(n=8, r=0.76, c=(NACAR[3], NACAR[1])):
    """The plates' own: a flower of light."""
    def f(pon):
        for i in range(n):
            pon(giro2(i / n * TAU, [(0, 0.1), (0.16, 0.42), (0.13, r * 0.88), (0, r), (-0.13, r * 0.88), (-0.16, 0.42)]), mezcla(c[i % 2], 0xFFFFFF, 0.25))
            pon(giro2((i + 0.5) / n * TAU, [(0.028, 0), (0.012, 0.7), (-0.012, 0.7), (-0.028, 0)]), LUZ, 0.09)
        pon([(math.sin(q / 10 * TAU) * 0.17, math.cos(q / 10 * TAU) * 0.17) for q in range(10)], 0xFFFFFF, 0.12)
    return f


def corona_signo(pon):
    """The Master Building: a sun of eight points over the wave."""
    for i in range(8):
        pon(giro2(i / 8 * TAU, [(0.13, 0.2), (0, 0.76 if i % 2 == 0 else 0.55), (-0.13, 0.2)]), ORO if i % 2 == 0 else 0xFFDF90)
    pon([(math.sin(q / 12 * TAU) * 0.3, math.cos(q / 12 * TAU) * 0.3) for q in range(12)], 0xFFF6D0, 0.09)


def hogar_signo(pon):
    """The Residence: a shell, home."""
    for i in range(7):
        a = rad(-66 + 22 * i)
        t = 0.72
        pon([(0, -0.52), (math.sin(a - 0.17) * t, math.cos(a - 0.17) * t - 0.08), (math.sin(a) * t * 1.1, math.cos(a) * t * 1.1 - 0.08), (math.sin(a + 0.17) * t, math.cos(a + 0.17) * t - 0.08)], HUESO2 if i % 2 else 0xFF9DB4)
    pon([(-0.22, -0.46), (0.22, -0.46), (0.14, -0.64), (-0.14, -0.64)], ORO, 0.08)


def ciencia_signo(pon):
    """Sciences: an eye that looks at the water, its drop of light within."""
    ojo = [(math.cos(q / 14 * TAU) * 0.76, math.sin(q / 14 * TAU) * 0.44 * (1 - 0.25 * abs(math.cos(q / 14 * TAU)) ** 3)) for q in range(14)]
    pon(ojo, 0xF4FCFF)
    c = lambda r: [(math.sin(q / 12 * TAU) * r, math.cos(q / 12 * TAU) * r) for q in range(12)]
    pon(c(0.37), 0x1A9CD8, 0.08)
    pon(c(0.2), 0x12305A, 0.1)
    pon([(x + 0.1, y + 0.12) for x, y in c(0.08)], 0xFFFFFF, 0.13)


def corro_signo(pon):
    """Living together: five that hold hands round the same light."""
    for i in range(5):
        a = i / 5 * TAU
        x, y = math.sin(a) * 0.48, math.cos(a) * 0.48
        pon([(x + math.sin(q / 8 * TAU) * 0.17, y + math.cos(q / 8 * TAU) * 0.17) for q in range(8)], [0xFF9DB4, ORO, 0x8CEB9A, 0x6FD8FF, 0xD6A2FF][i], 0.08)
        b = (i + 1) / 5 * TAU
        m = (a + b) / 2
        pon([(math.sin(a) * 0.6, math.cos(a) * 0.6), (math.sin(m) * 0.72, math.cos(m) * 0.72), (math.sin(b) * 0.6, math.cos(b) * 0.6), (math.sin(m) * 0.5, math.cos(m) * 0.5)], 0xFFF6E0)
    pon([(math.sin(q / 10 * TAU) * 0.2, math.cos(q / 10 * TAU) * 0.2) for q in range(10)], 0xFFFFFF, 0.08)


def tridente_signo(pon):
    """Training: the trident."""
    pon([(-0.055, -0.74), (0.055, -0.74), (0.055, 0.5), (-0.055, 0.5)], 0xFFF2D8)
    pon([(-0.14, 0.46), (0.14, 0.46), (0, 0.8)], 0xFFF2D8)
    for s in (-1, 1):
        pon([(0, -0.16), (0, -0.02), (s * 0.34, 0.1), (s * 0.44, -0.02)], 0xFFF2D8)
        pon([(s * 0.44, -0.02), (s * 0.34, 0.1), (s * 0.36, 0.42), (s * 0.46, 0.42)], 0xFFF2D8)
        pon([(s * 0.3, 0.4), (s * 0.52, 0.4), (s * 0.42, 0.66)], 0xFFF2D8)
    pon([(-0.2, -0.36), (0, -0.28), (0.2, -0.36), (0, -0.46)], ROSA, 0.08)


# ── The Commander ─────────────────────────────────────────────────────────────────────────────────────────────────────
def cuerno(M, base, a, r1, y0, y1, yp, ancho, gira=38, nu=5, nv=9, grosor=0.5, fuego=True):
    """An emitting lobe: out of the body, up, and down to its point, bent sideways as the plan's; magenta cells over it, fire under it."""
    ts = [0, 0.22, 0.48, 0.74, 0.92, 1.0]
    rs = [0.13, 0.36, 0.64, 0.88, 0.98, 1.0]
    ys = [y0, y0 + (y1 - y0) * 0.74, y1, y1 - (y1 - yp) * 0.2, y1 - (y1 - yp) * 0.58, yp]
    P = curva([base + dirs(a + gira * t**1.6)[0] * r1 * r + UP * y for t, r, y in zip(ts, rs, ys)], 24)
    T = np.gradient(P, axis=0)
    W = lambda t: ancho * float(np.interp(t, [0, 0.12, 0.36, 0.6, 0.82, 1], [0.6, 0.7, 1.0, 0.72, 0.32, 0.0]))

    def marco(v):
        i = min(23.999, max(0.0, v) * 24)
        k, f = int(i), i - int(i)
        p, t = P[k] * (1 - f) + P[k + 1] * f, uni(T[k] * (1 - f) + T[k + 1] * f)
        l = uni(np.cross(UP, t))
        return p, l, np.cross(t, l), W(v)

    def S(u, v):
        p, l, n, w = marco(v)
        q = (u - 0.5) * math.pi
        return p + l * math.sin(q) * w / 2 + n * math.cos(q) * w * grosor

    piel = lambda u, v, k: (mezcla(CARNE2, NARANJA, 0.25 * k + 0.35 * v * v), mezcla(CARNE, 0xE0489A if k > 0.6 else 0xC23484, k))
    M.celdas(S, nu, nv, piel, mezcla(HUESO, 0xF09AB0, 0.35), 0.13, ancho * 0.018, -ancho * 0.03, cierra=False, brinca=0.13, lados=6, fuera=-1, sombra=0.45)
    # under it, the fire: from the dark of its cells to the light of its vein
    filas, col = [], []
    for i in range(13):
        v = i / 12
        p, l, n, w = marco(v)
        filas.append([p - l * w / 2, p - l * w * 0.26 - n * w * 0.1, p - n * w * 0.17, p + l * w * 0.26 - n * w * 0.1, p + l * w / 2])
        col.append([lin(ORO), mezcla(0xC2380E, NARANJA, v), lin(LUZ), mezcla(0xC2380E, NARANJA, v), lin(ORO)])
    M.malla(filas, np.array(col), 0.12, False)
    F = np.array(filas)
    for j in (0, 4):
        M.tubo(F[:, j], [ancho * 0.055, ancho * 0.05, ancho * 0.02], NARANJA, 3, 12, 0.0, ORO)
    return P


def comandante():
    """BIO-FUE-001-A, the Commander of the Abyss's Fire: the body of its plate v02 (eight lobes that turn, a crown, the fire in its
    middle), in the bubble it makes, over three sheathed roots, down to its geothermal core (the roots' plate)."""
    M = Abismo(31)
    R, Y, H = 52.0, 60.0, 52.0  # its bubble: radius, floor and height

    # The core under it, that comes up out of the cracked rock.
    M.basalto(41, 13, 5.5, 0.6)
    def nucleo(u, v):
        h = v * math.pi / 2 * 0.86
        k = 1 + 0.05 * math.cos(u * TAU * 8)
        return V(math.sin(u * TAU) * math.cos(h) * 28 * k, math.sin(h) * 17 + 9 * v**5, math.cos(u * TAU) * math.cos(h) * 28 * k)
    M.celdas(nucleo, 16, 5, lambda u, v, k: (mezcla(0xA02400, CARNE2, 0.5 * k * (1 - v)), mezcla(0xFF5A00, 0xFFC020, min(1, 0.15 + 0.7 * v + 0.3 * k))), mezcla(HUESO, 0xD8705C, 0.6), 0.16, 0.7, 0.6, sombra=0.3)
    for i in range(12):
        d, l = dirs(i * 30 + 8)
        M.tubo([UP * 24 + d * 2, UP * 14.5 + d * 18, UP * 5 + d * 29, UP * 1.2 + d * 38 + l * 4], [1.5, 1.2, 1.0, 0.3], HUESO, 4, 6, 0.4, 0xE8A080)
    # Its three great roots, waving, each in its sheath of clear membrane, with the fire going up inside; and thinner ones round them.
    for a, w, g in ((0, 0.0, 3.0), (120, 10.0, 2.3), (240, 10.0, 2.3)):
        d, l = dirs(a + 25)
        ps = [d * w * 0.35 + UP * 21, d * w * 1.0 + UP * 32 + l * w * 0.35, d * w * 1.25 + UP * 44 - l * w * 0.3, d * w * 0.9 + UP * (Y - 4)]
        M.tubo(ps, [g * 0.85, g * 0.5, g * 0.5, g * 0.8], 0xFF6A00, 6, 12, 0.0, 0xFFA010)
        P = curva(ps, 24)
        for s in range(3):  # the net of its sheath, winding
            M.tubo([p + (dirs(s * 120 + i * 21)[0]) * g * (1.25 + 0.5 * abs(i / 24 - 0.5) * 2) for i, p in enumerate(P)], [g * 0.13], 0xCFF0F6, 3, 24, 0.0)
        M.vidrio.tubo(ps, [g * 1.9, g * 1.3, g * 1.3, g * 1.8], 0x9FE0EE, 9, 14, 0.0, 0xD8F8FF)
    for i in range(6):
        d, l = dirs(i * 60 + 55)
        M.tubo([d * 40 + UP * (Y - 3), d * 34 + UP * (Y - 14) + l * 3, d * 25 + UP * 28 - l * 3, d * 30 + UP * 10, d * 36 + UP * 1.5], [0.75, 0.6, 0.55, 0.6, 0.2], 0xBFE6EC, 4, 12, 0.2, 0xF2C49A)

    # The floor of its bubble: the mat of roots of the plate from below, eight great ribs that fork, with their round holes of water.
    M.torno(0, 0, [(0.01, Y - 6.5, LUZ), (6, Y - 6, ORO), (20, Y - 4, mezcla(CARNE2, NARANJA, 0.3)), (33, Y - 1.6, HONDO)], CARNE2, 24, 0.3)
    M.torno(0, 0, [(33, Y - 1.2, 0x7A3A3A), (18, Y + 0.2, 0xB0583C), (0.01, Y + 0.6, NARANJA)], CARNE2, 24, 0.4)
    M.torno(0, 0, [(R * 0.98, Y - 1.8, 0x9FD4E4), (R * 1.015, Y - 0.6, 0xE4F6FC), (R * 1.0, Y + 0.9, 0xF6E4F4), (R * 0.96, Y + 0.4, 0xB4DCEC)], 0xD8EEF6, 40, 0.1)
    for i in range(8):
        a = i * 45
        d, l = dirs(a)
        M.tubo([UP * (Y + 1) + d * 9, UP * (Y + 0.9) + d * 25, UP * (Y - 0.2) + d * R * 0.98], [2.6, 1.8, 0.9], HUESO, 5, 6, 0.6)
        M.tubo([UP * (Y - 6) + d * 3, UP * (Y - 3.6) + d * 24, UP * (Y - 1) + d * R * 0.98], [1.6, 1.3, 0.8], HUESO, 4, 6, 0.3, 0xE8A888)
        for s in (-1, 1):
            e, _ = dirs(a + s * 22.5)
            f, _ = dirs(a + s * 14)
            M.tubo([UP * Y + d * 24, UP * (Y - 0.3) + (d + e) / 2 * 34, UP * (Y - 0.3) + e * 41, UP * (Y - 0.4) + dirs(a + s * 20)[0] * R * 0.98], [1.35, 1.1, 0.9, 0.6], HUESO, 4, 7, 0.5)
            M.tubo([UP * (Y - 0.1) + d * 38, UP * (Y - 0.3) + f * 47, UP * (Y - 0.4) + dirs(a + s * 9)[0] * R * 0.98], [0.9, 0.6, 0.4], HUESO, 3, 4, 0.5)

    # Its body: the heart of fire between its arches, flaring at its foot.
    B = V(0, Y, 0)
    def cuerpo(u, v):
        r = float(np.interp(v, [0, 0.15, 0.4, 0.62, 0.8, 1], [21, 15, 10.5, 12, 13.2, 8.5])) * (1 + 0.13 * math.cos(u * TAU * 8) * (1 - v * 0.6))
        return B + V(math.sin(u * TAU) * r, v * 30, math.cos(u * TAU) * r)
    M.celdas(cuerpo, 16, 6, lambda u, v, k: (mezcla(0xA82000, CARNE2, 0.35 * k), mezcla(0xFF6A00, 0xFFA814, k)), mezcla(HUESO, 0xE8946A, 0.45), 0.17, 0.7, 0.7, sombra=0.3, lados=8)
    for i in range(8):
        a = i * 45 + 22.5
        d, _ = dirs(a)
        M.tubo([B + d * 25 + UP * 0.6, B + d * 15 + UP * 7, B + d * 11.6 + UP * 15, B + d * 14.6 + UP * 24, B + d * 9 + UP * 31], [1.7, 1.5, 1.3, 1.3, 0.8], HUESO, 5, 9, 0.45)
    # Front and back, the great flame in its frame: a drop of light with its rays.
    for a in (0, 180):
        d, l = dirs(a)
        P = lambda x, y, z: B + d * z + l * x + UP * y
        gota = [(0, 5), (6, 13), (9, 21), (6.4, 27.5), (0, 31), (-6.4, 27.5), (-9, 21), (-6, 13)]
        z = lambda y: float(np.interp(y, [6, 13, 21, 27, 31], [16.5, 13.2, 15.4, 15.4, 12.6]))
        M.pon([P(0, 21, 14.6), *[P(x, y, z(y)) for x, y in gota]], [(0, i + 1, (i + 1) % 8 + 1) for i in range(8)], np.array([lin(0xFFF08A)] + [lin(0xFF6A08)] * 8), 0.0)
        M.tubo([P(x, y, z(y) + 0.5) for x, y in [*gota, gota[0]]], [1.0], HUESO, 4, 16, 0.3)
        for x, y in gota:
            M.cinta([P(0, 21, 16.2), P(x * 0.9, 21 + (y - 21) * 0.9, z(y) + 0.6)], 0.7, LUZ, d, 1, 0.0)
        M.bola(P(0, 21, 16.0), 2.4, 0xFFD24A, 0xFFFFFF, 7, 4, 0.0)
        M.cinta([P(0, 1.2, 24), P(0, 8, 17.0), P(0, 19, 15.8)], 1.8, 0xFFC428, d, 4, 0.0)

    # Its eight lobes, four high and four low, all turning the same way; the two at the front (and at the back) low, to show its heart.
    for i in range(8):
        alto = i % 4 in (1, 2)
        a = i * 45 + 22.5 + (0 if alto else 12 if i % 4 == 0 else -12)
        if alto:
            P = cuerno(M, B, a - 14, 44, 19, 38, 19, 15.5, 32, 5, 10)
        else:
            P = cuerno(M, B, a - 14, 45, 6, 19, 3.5, 13, 32, 5, 9)
        if alto:
            continue
        o = P[9] - UP * 1.4
        d = uni((o - B) * V(1, 0, 1))
        l = V(d[2], 0, -d[0])
        for s in (-1, 1):  # the arches that hold it, with the hole between them
            M.tubo([o + l * s * 1.4, o * V(1, 0, 1) - d * 2.5 + l * s * 3.2 + UP * (Y + 5), o * V(1, 0, 1) + d * 4 + l * s * 4.6 + UP * (Y + 0.6)], [0.9, 0.7, 1.0], HUESO, 4, 6, 0.45)
    # Its crown: a ring of horns that open, and its spire.
    M.torno(0, 0, [(9.4, Y + 28.5, HUESO), (13.4, Y + 30.2, HUESO2), (13, Y + 31.4, HUESO), (12, Y + 31.4, 0xFF7A00), (6, Y + 32.6, 0xFFC020), (0.01, Y + 33.5, LUZ)], HUESO, 16, 0.2)
    for i in range(8):
        cuerno(M, B, i * 45 + 22, 15 if i % 2 else 10.5, 30, 38 if i % 2 else 41, 42 if i % 2 else 46, 3.6, 12, 3, 4, 0.55)
    def espira(u, v):
        r = 4.6 * float(np.interp(v, [0, 0.35, 0.7, 1], [0.75, 1.0, 0.55, 0.02]))
        return B + V(math.sin(u * TAU) * r, 31 + v * 18.5, math.cos(u * TAU) * r)
    M.celdas(espira, 6, 5, lambda u, v, k: (lin(CARNE), mezcla(ORO if v < 0.6 else 0xE0489A, LUZ, 0.5 * k)), mezcla(HUESO, ORO, 0.3), 0.16, 0.2, 0.0, lados=6, sombra=0.2)

    # Its bubble: a thin net of pearl and the glass between.
    def esfera(u, v):
        h = v * math.pi / 2 * 0.84
        return B + V(math.sin(u * TAU) * math.cos(h) * R, math.sin(h) ** 0.94 * H, math.cos(u * TAU) * math.cos(h) * R)
    M.celdas(esfera, 13, 5, lambda u, v, k: (lin((0x5FB4E8, 0x9A84E8, 0xC08CE0, 0x58C8E0)[int(k * 4) % 4]), lin((0x8CD0F4, 0xB8A4F4)[int(k * 9) % 2])), mezcla(0xE4D4F6, 0xC8ECF8, 0.5), 0.032, 0.2, -0.6, vidrio=True, sombra=0.0, lados=12)
    h = math.pi / 2 * 0.84
    cima = lambda a, k: B + V(math.sin(rad(a)) * math.cos(h) * R * k, (1 - (1 - math.sin(h) ** 0.94) * k * k) * H, math.cos(rad(a)) * math.cos(h) * R * k)
    for i in range(8):
        M.tubo([cima(i * 45, 0.0), cima(i * 45 + 9, 0.55), cima(i * 45 + 22, 1.0)], [0.2, 0.3], 0xE6E2FA, 3, 3, 0.0)
        M.tubo([cima(i * 45 + 22, 1.0), cima(i * 45 + 44, 0.93), cima(i * 45 + 67, 1.0)], [0.3], 0xE6E2FA, 3, 3, 0.0)
        M.vidrio.pon([cima(0, 0), cima(i * 45 + 22, 1), cima(i * 45 + 67, 1)], [(0, 1, 2)], np.array([lin(0xFFFFFF), lin(NACAR[i % 6]), lin(NACAR[(i + 1) % 6])]), 0.0)
    # The great glints of the pearl on it.
    for a, k0, k1, w, t in ((-52, 0.5, 0.78, 13, 0xD9C6FF), (48, 0.56, 0.8, 11, 0xBFE6FF), (150, 0.5, 0.76, 12, 0xD9C6FF), (-150, 0.55, 0.8, 9, 0xBFE6FF)):
        filas = [[B + V(math.sin(rad(a + e * w * (0.4 + math.sin(math.pi * q)))) * math.cos(k) * R * 1.004, math.sin(k) ** 0.94 * H * 1.004, math.cos(rad(a + e * w * (0.4 + math.sin(math.pi * q)))) * math.cos(k) * R * 1.004) for e in (-1, -0.3, 0.3, 1)] for q, k in ((q, (k0 + (k1 - k0) * q) * math.pi / 2) for q in np.linspace(0, 1, 5))]
        M.vidrio.malla(filas, t, 0.0, False)
    for i in range(22):
        d, _ = dirs(i * 137.5)
        M.bola(d * (R * 0.55 + 14 * azar(i)) + UP * (8 + 46 * azar(i, 2)), 0.5 + 0.9 * azar(i, 5), 0x8FE0F0, 0xF4FFFF, 5, 3, 0.0)
    return M


def mini():
    """The small Fire of the Growing Centre's plate: a floating polyp, its warm heart in a clear bell, its threads as branches. It stands, 30 m
    wide, at the key places of the trench's land (macrocosmos.md §7.7): its heart is seen from afar."""
    M = Abismo(32)
    c = V(0, 9.5, 0)
    M.bola(c, 1.9, 0xFF3000, 0xFFC020, 16, 10, 0.0)
    # Its flames, in two crowns round the heart, and the vein that comes up to it.
    for n, r, h, a0, c1 in ((7, 2.1, 3.4, 0, 0xD81E00), (5, 1.2, 4.3, 20, 0xFF5A00)):
        for i in range(n):
            d, l = dirs(a0 + i * 360 / n)
            M.tubo([c + d * r * 0.7 - UP * 0.6, c + d * r * 1.15 + UP * 1.0 + l * 0.3, c + d * r * 0.8 + UP * 2.2 - l * 0.35, c + d * r * 0.4 + UP * h], [0.5, 0.42, 0.22, 0.03], c1, 5, 6, 0.0, 0xFFA010)
    M.tubo([V(0, 0.2, 0), V(0.5, 2.6, 0.2), V(-0.3, 5, -0.2), c - UP * 1.5], [1.5, 0.5, 0.4, 0.9], 0xFF4A10, 8, 9, 0.0, ORO)
    for i in range(12):
        d, l = dirs(i * 30)
        M.tubo([c + d * 1.2, c + d * 3 + UP * (0.8 if i % 2 else 0), c + d * 4.1 - UP * (0.6 if i % 2 else 1.5)], [0.3, 0.16, 0.05], 0xFF5A08, 3, 3, 0.0, ORO)
        s = 1 if i % 2 else -1
        M.tubo([c + d * 4.3 - UP * 1.4, c + d * 3.4 - UP * 3.6 + l * s * 0.7, c + d * 4.6 - UP * 6 - l * s * 0.6, c + d * (3.6 + 1.6 * (i % 3 == 0)) - UP * (7.6 + 1.5 * (i % 2))], [0.34, 0.26, 0.18, 0.06], 0xFF3C08, 3, 8, 0.0, ORO)
        M.bola(c + d * (3.6 + 1.6 * (i % 3 == 0)) - UP * (7.6 + 1.5 * (i % 2)), 0.3, LUZ, 0xFFFFFF, 4, 2, 0.0)
    for i in range(8):
        d, _ = dirs(i * 45 + 10)
        M.tubo([c + d * 4.9 - UP * 1.3, c + d * 4.4 + UP * 1.6, c + d * 2.4 + UP * 3.8, c + UP * 4.6], [0.24, 0.17, 0.14], 0xE4C8F6, 3, 6, 0.0)
    M.torno(0, 0, [(4.7, 8, 0xFFB0C8), (5.1, 8.25, 0xF6E0FF), (4.8, 8.6, 0xFFD0B8)], 0xF6E0FF, 16, 0.0)
    M.vidrio.torno(0, 0, [(4.9, 8.3, 0xE4B8FF), (4.5, 11.1, 0xBFE2FF), (2.5, 13.3, 0xE8D8FF), (0.01, 14.2, 0xFFFFFF)], 0xBFE2FF, 16, 0.0)
    return M


# ── The buildings with a plate ────────────────────────────────────────────────────────────────────────────────────────
def en_domo(c, r, alto, fuera=1.2):
    """How far forward a dome (its middle, radius and height) is at a point of its window."""
    return lambda x, y: math.sqrt(max(0.0, (1 - ((y - c[1]) / alto) ** 2) * r * r - x * x)) + fuera


def ventana(M, c, rx, ry, z, nn=V(0, 0, 1), g=1.1, c1=HUESO):
    """The oval frame of a great window."""
    l = uni(np.cross(UP, nn))
    c = V(*c)
    M.tubo([c + l * math.sin(q) * rx + UP * math.cos(q) * ry + nn * z(math.sin(q) * rx, c[1] + math.cos(q) * ry) for q in np.linspace(0, TAU, 25)], [g], c1, 5, 24, 0.35)


def maestro():
    """The Master Building (plate v02): a great dome of pearl with its hall and its tree of light open in front, four bubble-rooms on
    porous arms and the web of the back with its holes. Its feet on the rock, that its dossier rejects, are now tendrils that end free."""
    M = Abismo(33)
    Y = 42.0  # its waist: the ring where the dome starts
    RD, HD = 27.0, 34.0
    c = V(0, Y, 0)
    delante = lambda u, k: min(u, 1 - u) * 360 < k
    # The dome, open in front; behind and above, of pearl.
    M.cupula_nacar(c + UP * 3, RD, HD, 14, 4, marco=0.1, alza=0.5, salta=lambda u, v: delante(u, 47) and v < 0.62)
    # Its belt of flesh, that the arms leave from.
    def cinto(u, v):
        r = RD * float(np.interp(v, [0, 0.45, 1], [0.86, 1.1, 1.0]))
        return V(math.sin(u * TAU) * r, Y - 10 + 14 * v, math.cos(u * TAU) * r)
    M.celdas(cinto, 26, 3, M.carne(0.3), HUESO, 0.2, 0.6, 0.6, salta=lambda u, v: delante(u, 30), sombra=0.5)

    # The hall: two galleries over the lower room, all lit, and the tree.
    for y, r, t in ((Y - 9.5, 24, AMBAR), (Y + 3, 25, 0xF2C27A), (Y + 11.5, 21.5, 0xF2C27A)):
        M.torno(0, 0, [(0.01, y, mezcla(t, 0xFFFFFF, 0.4)), (r, y, t)], t, 24, 0.0)
        M.torno(0, 0, [(r, y, HUESO2), (r + 0.4, y - 1.4, HUESO), (r - 2, y - 1.6, SOMBRA)], HUESO, 24, 0.3)
    for y0, y1, r in ((Y - 9.5, Y + 2, 19), (Y + 3, Y + 10.5, 18), (Y + 11.5, Y + 22, 15)):  # the lit wall behind, with its arches
        arcos = 18
        for i in range(arcos):
            a = 75 + 210 * i / arcos
            p, q = dirs(a)[0] * r, dirs(a + 210 / arcos)[0] * r
            M.pon([p + UP * y0, q + UP * y0, q + UP * y1, p + UP * y1], [(0, 1, 2), (0, 2, 3)], np.array([lin(0xFFE29A), lin(0xFFE29A), lin(0xE88A28), lin(0xE88A28)]), 0.0)
            M.tubo([p * 0.97 + UP * y0, p * 0.96 + UP * (y0 + (y1 - y0) * 0.7), (p + q) / 2 * 0.95 + UP * y1], [0.45, 0.4, 0.3], HUESO, 3, 3, 0.1)
    M.arbol_luz((0, Y - 9.5, 7), 39, 27, 9, 20, fz=0.62)
    for x, z, y, t in ((-15, 16, 3, 0), (16, 15, 3, 1), (-9, 21, 3, 3), (11, 20, 3, 0), (-14, 13, 11.5, 1), (13, 14, 11.5, 0), (-19, 9, 3, 2), (19, 9, 3, 3)):
        M.mata((x, Y + y, z), 2.1, [0x3F9A6A, 0x5FB48A, 0x2F7E6A], 2)
        M.coralito((x + 1.6, Y + y, z + 1), 3.2, CORAL[t])
    for i, (x, z, y) in enumerate(((-7, 22, 3), (6, 22.5, 3), (0, 23.5, 3), (-6, 20, 11.5), (5, 20, 11.5), (-9, 20, -9.5), (-3, 22, -9.5), (4, 22, -9.5), (10, 19, -9.5))):
        M.gente((x, Y + y, z), 0, 3.0, 0x4A2030)
    # The two openings of the front, in their frames: the great oval and the door.
    domo = en_domo((0, Y + 3, 0), RD, HD)
    ventana(M, (0, Y + 13.5, 0), 19.5, 14.5, domo, g=1.25)
    ventana(M, (0, Y - 4.6, 0), 13.5, 5.6, lambda x, y: math.sqrt((RD + 1.5) ** 2 - x * x) - 1.5, g=1.0)
    for s in (-1, 1):
        M.tubo([(s * x, y, domo(x, y) - 0.4) for x, y in ((12, Y + 25), (9, Y + 29), (5, Y + 33))], [0.9, 0.6], HUESO, 4, 4, 0.4)
        M.tubo([(s * 18.5, Y + 6, 21), (s * 17, Y - 3, 23), (s * 13, Y - 9, 22)], [0.9, 0.7], HUESO, 4, 4, 0.4)
    # What closes the wall between the frames: flesh cells at both sides of the window.
    for s in (-1, 1):
        def lado(u, v, s=s):
            a = s * (30 + 24 * u)
            k = 1 - 0.05 * v
            d, _ = dirs(a)
            return d * (RD + 0.6) * k + UP * (Y - 6 + 12 * v)
        M.celdas(lado, 3, 3, M.carne(0.5), HUESO, 0.22, 0.6, 0.4, cierra=False, fuera=s, sombra=0.5)

    # Its arms and rooms: left and right, and the two of the front.
    for a, r, y, rs in ((-90, 39.5, 36, 9.4), (90, 39.5, 36, 9.4), (-42, 38, 31, 9.4), (42, 38, 31, 9.4)):
        d, l = dirs(a)
        p = d * r + UP * y
        M.sala(p + UP * 1.5, rs, 9.0, AMBAR, "gente", 8, a)
        M.manga([d * 24 + UP * (Y - 1), d * 30 + UP * (Y - 2.5), d * (r - rs * 0.7) + UP * (y - 0.5)], [7.5, 4.6, 4.4], 10, 4, M.carne(0.35), 0.75, marco=0.2, alza=0.5, hondo=0.4, sombra=0.5)
        for s in (-1, 1):  # the flying ribs with their holes
            e = dirs(a + s * 25)[0]
            M.tubo([e * 26 + UP * (Y + 2), (e * 0.55 + d * 0.45) * 36 + UP * (y + 3), p + l * s * rs * 0.95 + UP * 1], [1.7, 1.1, 1.1], HUESO, 5, 6, 0.4)
            M.tubo([e * 25 + UP * (Y - 9), (e * 0.55 + d * 0.45) * 33 + UP * (y - 5), p + l * s * rs * 0.6 - UP * 5], [1.5, 0.9, 0.9], mezcla(HUESO, SOMBRA, 0.25), 4, 6, 0.4)
        for i in range(5):
            e, f = dirs(a + 72 * i)
            M.zarcillo(p + e * rs * 0.55 - UP * 5.5, 12, e, f, 0.4)
    # The back: the web of flesh, higher in the middle, with its great holes.
    for a, r1, y1, w in ((180, 36, 29, 6.4), (140, 40, 30, 5.6), (-140, 40, 30, 5.6), (115, 40, 32, 5.0), (-115, 40, 32, 5.0)):
        d, l = dirs(a)
        M.manga([d * 23 + UP * (Y + 1), d * 31 + UP * (Y - 1), d * r1 + UP * y1, d * (r1 - 3) + UP * (y1 - 8)], [7.6, w, w * 0.62, 0.8], 9, 6, M.carne(0.35), 0.7, marco=0.2, alza=0.5, hondo=0.4, sombra=0.5)
        M.zarcillo(d * (r1 - 3) + UP * (y1 - 7), 8, d, l, 0.7)
    borde = [dirs(a)[0] * r + UP * y for a, r, y in ((-96, 43, 34), (-115, 42, 33), (-128, 38, 34), (-140, 42, 32), (-160, 36, 34), (180, 38, 32), (160, 36, 34), (140, 42, 32), (128, 38, 34), (115, 42, 33), (96, 43, 34))]
    M.tubo(borde, [1.6], HUESO, 5, 40, 0.45)
    M.quilla((0, Y - 10, 0), 23.5, 11, 8, 12, 14)
    for i in range(14):
        a = 62 + i * 236 / 13
        M.coralito(dirs(a)[0] * (RD * 1.06) + UP * (Y + 3), 3.4, CORAL[i % 5], dirs(a)[0])
    # Its shield over the window, and the cloths of its side from its top.
    M.signo((0, Y + HD + 9.5, 5), 8.2, corona_signo)
    M.tubo([(0, Y + HD + 1, 0), (0, Y + HD + 4, 3.5)], [2.2, 1.4], HUESO, 6, 2, 0.4)
    for s in (-1, 1):
        M.gallardete([(s * 7.5, Y + HD + 9, 3), (s * 17, Y + HD + 13, 0), (s * 28, Y + HD + 5.5, 0), (s * 37, Y + HD + 8, -2), (s * 44, Y + HD + 1, -2)], 10)
    M.suben(24, 24, 40)
    return M


def cultivo():
    """The Growing Centre (plate v02): the great bubble of the tree of light, open in front, fourteen rooms in two rings, each its small
    biome (amber, violet, blue and green tanks), coral on its rim, and over it all the shield with its two long cloths."""
    M = Abismo(34)
    Y = 48.0
    c = V(0, Y, 0)
    RX, RY = 22.0, 26.0
    delante = lambda u, k: min(u, 1 - u) * 360 < k
    M.cupula_nacar(c, RX, RY, 13, 4, marco=0.11, alza=0.5, salta=lambda u, v: delante(u, 50) and v < 0.62)
    def bajo(u, v):
        h = -v * math.pi / 2 * 0.75
        return c + V(math.sin(u * TAU) * math.cos(h) * RX, math.sin(h) * 17, math.cos(u * TAU) * math.cos(h) * RX)
    M.celdas(bajo, 18, 3, M.carne(0.4), HUESO, 0.2, 0.55, 0.4, fuera=-1, salta=lambda u, v: delante(u, 40) and v < 0.3, sombra=0.5)
    # Inside: its floor, its winding galleries, its gardens of coral and the tree.
    M.torno(0, 0, [(0.01, Y - 9.5, 0xFFE9A8), (19.5, Y - 9.5, 0xC88A48)], ORO, 22, 0.0)
    M.torno(0, 0, [(17.5, Y - 9.5, 0x2A3A6A), (19, Y, 0x2E5A8A), (16.5, Y + 11, 0x3A4A8A), (9, Y + 20, 0x4A3A80)], 0x2E4A7A, 20, 0.0, rad(62), rad(236))
    for y, r, a0, a1, sube in ((Y - 3.5, 18.5, -88, 5, 3.0), (Y + 3, 18.0, 5, 88, 4.5), (Y + 6, 17.5, -90, -30, 1.0)):
        g = np.linspace(a0, a1, 9)
        hs = [y + sube * (i / 8) for i in range(9)]
        M.malla([[dirs(a)[0] * (r - 4.6) + UP * h for a, h in zip(g, hs)], [dirs(a)[0] * r + UP * h for a, h in zip(g, hs)], [dirs(a)[0] * r + UP * (h - 0.9) for a, h in zip(g, hs)]], np.array([lin(0xFFDFA0), lin(HUESO2), lin(HUESO)]), 0.0, False)
    M.arbol_luz((0, Y - 9.5, 6), 29, 19, 10, 10, fz=0.6)
    for i, (x, y, z_) in enumerate(((-13, -9.5, 13), (-8, -9.5, 17), (9, -9.5, 17), (14, -9.5, 12), (-15, -1.5, 9), (15, 3.8, 9), (-10, -1, 15), (12, 5, 12))):
        M.coralito((x, Y + y, z_), 4.0, CORAL[i % 5], ramas=5)
    for x, y, z_ in ((-5, -9.5, 18.5), (3.5, -9.5, 19), (-12, -1, 13), (9, 4, 15)):
        M.gente((x, Y + y, z_), 0, 2.7, 0x4A2030)
    ventana(M, (0, Y + 3, 0), 16.5, 15.5, lambda x, y: en_domo(c, RX, RY if y > Y else 21)(x, y), g=1.25)
    M.tubo([dirs(a)[0] * RX * 1.03 + UP * (Y + 0.6) for a in range(52, 309, 16)], [1.0], HUESO, 5, 32, 0.4)

    # The rooms: (across, forward, height, radius, light, what they hold), as the plan has them; raised in the middle, as the front.
    S = [
        (33.5, 3, 34, 7.2, CIAN, "gente"), (16.5, 26, 32, 7.0, CIAN, "tanques"), (19, -23, 34, 7.4, VIOLETA, "tanques"), (29, 15.5, 45, 6.8, VERDE, "tanques"),
        (31.5, -5, 50, 6.8, AMBAR, "gente"), (24.5, 6.5, 60, 5.6, AMBAR, "gente"), (0, -26, 45, 7.8, CIAN, "gente"),
    ]
    puntos = []
    for i, (x, z_, y, r, t, q) in enumerate(S):
        for s in (-1, 1) if x else (1,):
            tt = {CIAN: AMBAR, VERDE: VIOLETA, VIOLETA: ROSA}.get(t, t) if s < 0 and i in (1, 2, 3) else t
            p = V(s * x, y, z_)
            M.sala(p, r, r * 0.92, tt, q, 7, 20 * i, coral=3 if abs(x) > 28 else 1)
            puntos.append((p, r))
    for i, (p, r) in enumerate(puntos):  # each to the hub and to its neighbour
        d = uni(p * V(1, 0, 1))
        cerca = [(q, w) for q, w in puntos if 0 < np.linalg.norm(p - q) < 20.5 and (q[0] > p[0] or (q[0] == p[0] and q[2] > p[2]))]
        for q, w in cerca:
            t = uni(q - p)
            M.cuello(p + t * r * 0.92 - UP * 0.8, q - t * w * 0.92 - UP * 0.8, 1.7)
        if np.linalg.norm(p * V(1, 0, 1)) < 34:
            o = d * RX * 0.93 + UP * (Y + (p[1] - Y) * 0.45)
            t = uni(o - p)
            M.cuello(p + t * r * 0.8, o, 2.3, sube=0.5)
    for s in (-1, 1):  # the ribs that hold the whole, under the lowest rooms
        M.tubo([(s * 9, Y - 15, 9), (s * 13, 26.5, 18), (s * 16.5, 24.5, 26)], [1.7, 1.1, 0.8], HUESO, 5, 6, 0.4)
        M.tubo([(s * 13, Y - 14, 2), (s * 24, 28, 4), (s * 33.5, 26.5, 3)], [1.7, 1.1, 0.8], HUESO, 5, 6, 0.4)
        M.tubo([(s * 9, Y - 15, -9), (s * 14, 28, -17), (s * 19, 26.5, -23)], [1.7, 1.1, 0.8], HUESO, 5, 6, 0.4)
    for i, (p, r) in enumerate(puntos):
        if p[1] < 36:
            d, l = dirs(math.degrees(math.atan2(p[0], p[2])))
            for k in (-1, 1):
                M.zarcillo(p + l * k * r * 0.35 - UP * r * 0.8, 9, d, l, 0.4)
    for i in range(11):
        a = 70 + i * 22
        M.coralito(dirs(a)[0] * RX * 0.96 + UP * (Y + 5 + 3 * (i % 2)), 3.6, CORAL[i % 5], dirs(a)[0])
    M.quilla((0, Y - 14, 0), 16.5, 9, 8, 12, 16)
    M.signo((0, Y + RY + 8.0, 7), 9.6, roseta())
    M.tubo([(0, Y + RY - 1, 0), (0, Y + RY + 2, 5)], [2.6, 1.6], HUESO, 6, 2, 0.4)
    for s in (-1, 1):
        M.gallardete([(s * 8.5, Y + RY + 8, 5), (s * 17, Y + RY + 13, 2), (s * 26, Y + RY + 6, 1), (s * 34, Y + RY + 8.5, 0), (s * 40.5, Y + RY + 0.5, -1)], 10)
    M.suben(20, 26, 40)
    return M


# ── The buildings without a finished plate ────────────────────────────────────────────────────────────────────────────
def concha(M, c, a, ancho, alto, n=7, filas=4, abre=78, fondo=0.35, vuelca=0.25, relleno=None, g=1.0, orla=ORO):
    """A great scallop standing on `c`, open towards `a`: pearl cells between its ribs, a scalloped golden rim."""
    c = V(*c)
    d, l = dirs(a)

    def S(u, v, borde=0.0):
        th = rad(-abre + 2 * abre * u)
        k = v * (1 + 0.07 * abs(math.sin(u * n * math.pi)))
        p = c + l * math.sin(th) * ancho * (0.12 + 0.88 * k) + UP * math.cos(th) * alto * k
        return p - d * ancho * fondo * math.sin(min(1.0, v) * math.pi * 0.62) * (1 - 0.35 * abs(math.sin(th))) + d * ancho * vuelca * v**2.2 * (0.6 + 0.4 * math.cos(th))

    M.celdas(S, n, filas, relleno or M.nacar(0.4), HUESO, 0.12, g * 0.35, 0.1, cierra=False, brinca=0.05, sombra=0.3)
    M.malla([[S(i / (n * 2), v) - d * g * (0.5 + 1.6 * math.sin(math.pi * v)) for i in range(n * 2 + 1)] for v in (0, 0.3, 0.6, 0.85, 1.0)], np.array([lin(CARNE2), lin(CARNE), mezcla(CARNE, HUESO, 0.4), mezcla(CARNE, HUESO, 0.7), lin(HUESO)]), 0.4, False)
    for i in range(n + 1):
        M.tubo([S(i / n, v) + d * g * 0.3 for v in (0, 0.25, 0.5, 0.75, 1.0)], [g * 1.1, g * 0.8, g * 0.6], HUESO, 4, 6, 0.3)
    M.tubo([S(i / (n * 2), 1.0) for i in range(n * 2 + 1)], [g * 0.75], orla, 4, n * 4, 0.1)
    return S


def pendon(M, p, ancho, largo, dibujo, a=0.0):
    """A great cloth of its side hanging from its yard, its sign on it, leaning back a little so that the camera reads it."""
    d, l = dirs(a)
    p = V(*p)
    baja = uni(V(0, -1, 0) + d * 0.28)
    M.tubo([p - l * ancho * 0.62, p + l * ancho * 0.62], [ancho * 0.035], ORO, 5, 1, 0.1)
    for s in (-1, 1):
        M.bola(p + l * s * ancho * 0.64, ancho * 0.07, ORO, LUZ, 6, 3, 0.0)
    Q = lambda x, y: p + l * x * ancho / 2 * (1 - 0.1 * y) + baja * largo * (y + (0.12 * (1 - abs(x)) if y > 0.99 else 0)) + d * (math.sin(y * 5) * 0.5 + 0.1)
    F = [[Q(x, y) for x in (-1, -0.5, 0, 0.5, 1)] for y in np.linspace(0, 1, 7)]
    M.tela.malla(F, np.array([[mezcla(0xFFFFFF, 0xC8C0E0, 0.25 * (j % 2) + 0.2 * (i % 2)) for j in range(5)] for i in range(7)]), 0.15, False)
    F = np.array(F)
    for borde in (F[:, 0], F[:, 4], F[-1]):
        M.tubo(borde, [ancho * 0.03], ORO, 3, 6, 0.0)
    m = Q(0, 0.45)
    n = uni(np.cross(baja, l))
    n = n if n @ d > 0 else -n
    dibujo(lambda ps, t, z=0.05: M.cara([m + (l * x - baja * y) * ancho * 0.42 + n * (0.5 + z * 3) for x, y in ps], t, 0.0))


def residencias():
    """The Residence (its dossier v0.2): a cluster of shells hung in the water, the common bubble in the middle and the homes round it in
    three heights, each a room of amber light under its scallop; on its skin, coral; and the great shield and cloths of its side."""
    M = Abismo(35)
    Y = 47.0
    RD, HD = 17.5, 20.0
    # The common room: its floor, its fire and its tree, behind its window; pearl over it.
    M.cupula_nacar((0, Y, 0), RD, HD, 12, 4, marco=0.12, alza=0.45, salta=lambda u, v: min(u, 1 - u) * 360 < 48 and v < 0.6)
    M.torno(0, 0, [(0.01, Y - 0.5, LUZ), (RD - 1, Y - 0.5, AMBAR)], AMBAR, 20, 0.0)
    M.torno(0, 0, [(RD * 0.72, Y - 0.5, 0xFFDD90), (RD * 0.7, Y + 8, 0xF09A34), (RD * 0.5, Y + 15, 0xB4582A)], AMBAR, 16, 0.0, rad(70), rad(220))
    M.torno(0, 0, [(RD * 0.95, Y + 6.4, HUESO2), (RD * 0.95, Y + 5.6, HUESO), (RD * 0.62, Y + 5.4, SOMBRA), (RD * 0.62, Y + 6.4, 0xF7CE88)], HUESO, 16, 0.0, rad(75), rad(210))
    M.arbol_luz((0, Y - 0.5, 3), 17, 14, 8, 10, fz=0.8)
    for x, z in ((-7, 12), (-2.5, 14), (3, 13.5), (8, 11)):
        M.gente((x, Y - 0.4, z), 0, 2.8, 0x4A2030)
    ventana(M, (0, Y + 7, 0), 12.6, 9.0, en_domo((0, Y, 0), RD, HD, 1.0), g=1.05)
    def vientre(u, v):
        q = float(np.interp(v, [0, 0.3, 0.7, 1], [1.04, 1.08, 0.86, 0.6]))
        return V(math.sin(u * TAU) * RD * q, Y + 1 - 12 * v, math.cos(u * TAU) * RD * q)
    M.celdas(vientre, 18, 3, M.carne(0.4), HUESO, 0.2, 0.55, 0.4, fuera=-1, sombra=0.5)
    # The homes: (angle, distance, height, radius); each opens outwards, its scallop at its back.
    casas = [
        (0, 23.5, 31, 7.6), (-52, 27.5, 32, 8.0), (52, 27.5, 32, 8.0), (-104, 28.5, 34, 8.0), (104, 28.5, 34, 8.0), (156, 27, 32, 7.8), (-156, 27, 32, 7.8),
        (-78, 29.5, 50, 7.4), (78, 29.5, 50, 7.4), (-128, 27, 52, 7.2), (128, 27, 52, 7.2), (180, 25, 50, 7.4),
        (-88, 19.5, 66, 6.2), (88, 19.5, 66, 6.2), (180, 15.5, 67, 6.2),
    ]
    for i, (a, q, y, r) in enumerate(casas):
        d, l = dirs(a)
        p = d * q + UP * y
        t = (AMBAR, 0xFFC878, 0xFFA85A)[i % 3]
        M.sala(p, r, r * 0.86, t, "gente", 6, a, coral=2)
        concha(M, p - d * r * 0.42 + UP * r * 0.05, a, r * 1.02, r * 1.32, 5, 2, 84, 0.42, 0.62, g=r * 0.055, orla=HUESO2)
        o = d * RD * (0.9 if y < 60 else 0.6) + UP * (Y + (y - Y) * 0.5)
        v = uni(o - p)
        M.cuello(p + v * r * 0.85, o, r * 0.26)
        if i % 2 == 0 or y < 40:
            e, f = dirs(a + 40)
            for k in (-1, 1):
                M.zarcillo(p + l * k * r * 0.4 - UP * r * 0.7, 9 if y < 40 else 4, d, l, 0.4)
    # The ribs that join them, as ropes of bone from home to home.
    for fila, y in ((casas[:7], 0), (casas[7:12], 0)):
        o = sorted(fila, key=lambda c: c[0])
        for (a, q, y0, r), (b, w, y1, r1) in zip(o, o[1:]):
            if b - a > 90:  # none crosses its window
                continue
            m = (a + b) / 2
            M.tubo([dirs(a)[0] * q + dirs(a)[1] * r * 0.9 + UP * (y0 - 2.5), dirs(m)[0] * (q + w) / 2 * 0.93 + UP * ((y0 + y1) / 2 - 5), dirs(b)[0] * w - dirs(b)[1] * r1 * 0.9 + UP * (y1 - 2.5)], [0.95, 0.65, 0.95], HUESO, 4, 6, 0.4)
    M.quilla((0, Y - 11, 0), 11.5, 9, 8, 10, 17)
    for i in range(12):
        a = 50 + i * 260 / 11
        M.coralito(dirs(a)[0] * RD * 1.0 + UP * (Y + 4 + 5 * (i % 2)), 3.8, CORAL[i % 5], dirs(a)[0])
    # Its shield on top, and two great cloths at its sides.
    M.signo((0, Y + HD + 11.5, 6), 9.6, hogar_signo)
    M.tubo([(0, Y + HD - 1, 0), (0, Y + HD + 4, 4)], [2.4, 1.6], HUESO, 6, 2, 0.4)
    for s in (-1, 1):
        M.tubo([(s * 6, Y + HD - 3, 3), (s * 15, Y + HD + 8, 5), (s * 22, Y + HD + 9.5, 7)], [1.3, 0.9, 0.5], HUESO, 5, 6, 0.4)
        pendon(M, (s * 22, Y + HD + 9, 8), 10, 18, hogar_signo)
    M.suben(24, 24, 40)
    return M


def ciencias():
    """The Science Centre (its dossier and its sketch): an upright mineral sponge, its great pores open to the water, light and stairs within
    round a hollow trunk; the observation bubble in the middle of its front, a crown of lookouts, and instruments on long arms."""
    M = Abismo(36)
    Y0, Y1 = 22.0, 78.0
    PIEDRA, P2 = 0xF0D9CC, 0xFFF0E6
    perfil = lambda v: float(np.interp(v, [0, 0.12, 0.35, 0.62, 0.85, 1], [9, 17, 21.5, 22, 19.5, 15]))

    def esponja(u, v, k=1.0):
        a = u * TAU
        r = perfil(v) * k * (1 + 0.07 * math.sin(a * 5 + v * 5) + 0.05 * math.sin(a * 3 - v * 9))
        return V(math.sin(a) * r, Y0 + (Y1 - Y0) * v, math.cos(a) * r)

    frente = lambda u, v: min(u, 1 - u) * 360 < 34 and 0.36 < v < 0.76
    poro = lambda u, v: (int(u * 97) + int(v * 31)) % 3 > 0
    M.celdas(esponja, 13, 7, lambda u, v, k: (mezcla(0x1C4E7A, CARNE2, 0.3 * k), mezcla(CIAN, 0xFFFFFF, 0.3 * k) if k > 0.5 else mezcla(CARNE, VIOLETA, 0.5)), PIEDRA, 0.3, 1.0, 0.6, abre=poro, salta=frente, sombra=0.55, brinca=0.2)
    # The same skin from inside, darker, so that its pores have walls; and the trunk of light with its floors and its stair.
    M.celdas(lambda u, v: esponja(u, v, 0.9), 13, 7, lambda u, v, k: (lin(CARNE2), lin(CARNE)), mezcla(PIEDRA, SOMBRA, 0.75), 0.3, 0.2, 0.0, abre=lambda u, v: True, salta=frente, brinca=0.2, sombra=0.6)
    M.torno(0, 0, [(7, Y0 + 3, 0x2C9CD8), (6.2, 40, CIAN), (6.2, 62, 0x9FF0FF), (8, Y1 - 1, 0xE8FFFF)], CIAN, 14, 0.0)
    for y in (31, 41, 51, 61, 70):
        r = perfil((y - Y0) / (Y1 - Y0)) * 0.84
        M.torno(0, 0, [(6, y, 0xD8FFFF), (r, y, 0x62B8DC), (r, y - 1.2, HUESO), (6, y - 1.3, SOMBRA)], CIAN, 18, 0.0)
        for i in range(4):
            a = i * 90 + y * 7
            M.torno(*(dirs(a)[0] * r * 0.68)[[0, 2]], [(1.3, y, 0x3A5A8A), (1.3, y + 5.2, (VERDE, VIOLETA, AMBAR, ROSA)[i]), (0.01, y + 6, 0xE6F6FF)], CIAN, 6, 0.0)
    M.tubo([dirs(q)[0] * 9.4 + UP * (28 + (q / 900) * 44) for q in range(0, 901, 45)], [0.55], ORO, 3, 30, 0.0)
    # The observation bubble, that looks out from the front, in its thick frame.
    c = V(0, 53, 15)
    for k, y in ((11.4, 0.0), (9.6, 5.4), (9.6, -5.4)):
        M.torno(c[0], c[2], [(0.01, c[1] + y, 0xE6FFFF), (k * 0.94, c[1] + y, 0x54B4E0), (k * 0.94, c[1] + y - 0.8, HUESO2)], CIAN, 18, 0.0)
    for x, y in ((-5, 0), (0, 0), (5, 0), (-3, -5.4), (4, -5.4)):
        M.gente(c + V(x, y, 7.6 - abs(x) * 0.3), 0, 3.4, 0x20304A)
        M.caja(c + V(x + 1.6, y, 5.6), (1.8, 2.2, 1.0), 0x9FE8FF, 0, 0.0)
    M.vidrio.bola(c, 12.6, NACAR[0], 0xFFFFFF, 18, 10, 0.0)
    for g in (0, 45, 90, 135):
        e = dirs(g)[0]
        M.tubo([c + (e * math.cos(q) + UP * math.sin(q)) * 12.8 for q in np.linspace(0, TAU, 21)], [0.36], 0xE6DCF6, 3, 20, 0.0)
    M.tubo([c + V(math.sin(q) * 13.6, math.cos(q) * 13.6, -0.6) for q in np.linspace(0, TAU, 25)], [1.9], PIEDRA, 6, 24, 0.4)
    M.tubo([c + V(math.sin(q) * 13.2, math.cos(q) * 13.2, 1.2) for q in np.linspace(0, TAU, 25)], [0.6], ORO, 3, 24, 0.0)
    # The crown: lookouts round it and, over them, the great lens that turns to the open water.
    M.torno(0, 0, [(15, Y1 - 1, PIEDRA), (18.5, Y1 + 1.5, P2), (18, Y1 + 3, HUESO), (12, Y1 + 3, 0x6FC4E8), (0.01, Y1 + 3.2, 0xE6FFFF)], PIEDRA, 26, 0.3)
    for i in range(7):
        a = i * 360 / 7
        M.sala(dirs(a)[0] * 16.8 + UP * (Y1 + 4), 4.7, 4.4, CIAN if i % 2 else AMBAR, "tanques" if i % 3 == 0 else "vacio", 5, a)
    M.cupula_nacar((0, Y1 + 3, 0), 9.6, 9, 9, 3, marco=0.13, alza=0.3, flor=8)
    M.signo((0, Y1 + 21, 3), 8.6, ciencia_signo)
    M.tubo([(0, Y1 + 11, 0), (0, Y1 + 15, 1.5)], [1.9, 1.3], HUESO, 6, 2, 0.4)
    # Its arms, with the rooms where the water is sampled and their instruments.
    for a, q, y, r, t in ((-78, 33, 40, 7.6, CIAN), (78, 33, 40, 7.6, VERDE), (-122, 32, 62, 6.4, VIOLETA), (122, 32, 62, 6.4, AMBAR), (-50, 30, 26.5, 6.2, AMBAR), (50, 30, 26.5, 6.2, VIOLETA), (180, 31, 46, 7.0, CIAN)):
        d, l = dirs(a)
        p = d * q + UP * y
        M.sala(p, r, r * 0.9, t, "tanques", 6, a, coral=2)
        o = d * perfil((y - Y0) / (Y1 - Y0)) * 0.95 + UP * (y + 1)
        M.manga([o, (o + p) / 2 + UP * 0.8, p - d * r * 0.8], [4.0, 2.2, 2.6], 7, 3, M.carne(0.4), 0.85, marco=0.24, alza=0.4, hondo=0.3, lados=6)
        M.tubo([p + UP * r * 0.95, p + UP * r * 1.9 + d * 1.0], [0.3, 0.2], HUESO2, 4, 2, 0.2)
        M.bola(p + UP * r * 2.0 + d * 1.0, 0.95, t, 0xFFFFFF, 6, 4, 0.0)
        M.zarcillo(p - UP * r * 0.85, 8, d, l, 0.45)
    for s in (-1, 1):
        M.tubo([(s * 8, Y1 + 5, 0), (s * 17, Y1 + 15, 3), (s * 27, Y1 + 17, 5)], [1.5, 1.0, 0.5], HUESO, 5, 6, 0.4)
        pendon(M, (s * 27, Y1 + 16.5, 6), 11, 21, ciencia_signo)
    for i in range(16):
        u, v = azar(i, 1), 0.1 + 0.8 * azar(i, 2)
        if not frente(u, v):
            p = esponja(u, v, 1.02)
            M.coralito(p, 3.6, CORAL[i % 5], uni(p * V(1, 0, 1)))
    M.quilla((0, Y0 + 2, 0), 12.5, 7, 8, 12, 12)
    M.suben(18, 17, 36)
    return M


def convivencia():
    """The Living-together Centre (its dossier and its sketch): an open shell that turns round an empty middle of water; its terraces rise as
    a spiral to the great scallop at the back, under which is the forum, in its bubble; four bridges and a small bubble on each."""
    M = Abismo(37)
    Y = 38.0
    # The ring: a spiral of three turns of terrace, each step higher towards the back, with its lit rooms under its floor.
    R = lambda a: 27.5 + 2.0 * math.cos(rad(a * 9))
    alto = lambda a: 15 * (abs(((a + 180) % 360) - 180) / 180) ** 1.5
    n = 54
    az = [i / n * 360 for i in range(n)]
    def anillo(k, dy):
        return [dirs(a)[0] * (R(a) * k + (0 if k > 0.9 else 0)) + UP * (Y + alto(a) + dy) for a in az]
    M.malla([anillo(0.62, 0), anillo(1.04, 0)], np.array([lin(0xFFE2A4), lin(0xE9B878)]), 0.35)
    M.malla([anillo(1.04, 0), anillo(1.1, 0.9), anillo(1.1, -0.9), anillo(1.0, -2)], np.array([lin(HUESO2), lin(HUESO2), lin(HUESO), lin(SOMBRA)]), 0.5)
    M.malla([anillo(0.62, 0), anillo(0.58, 0.8), anillo(0.57, -1.4), anillo(0.64, -2)], np.array([lin(HUESO2), lin(ORO), lin(HUESO), lin(SOMBRA)]), 0.4)
    def panza(u, v):
        a = u * 360
        th = v * math.pi
        k = 0.82 + 0.21 * math.cos(th)
        return dirs(a)[0] * R(a) * k + UP * (Y + alto(a) - 1.6 - math.sin(th) * (8 + alto(a) * 0.55))
    M.celdas(panza, 30, 5, lambda u, v, k: (lin(0xE07A20), lin(LUZ)) if k < 0.42 else (mezcla(HONDO, CARNE2, k), lin(CARNE)), HUESO, 0.19, 0.6, 0.5, fuera=-1, sombra=0.45)
    for a in range(24, 340, 14):  # its people, gardens and lamps
        p = dirs(a)[0] * R(a) * 0.84 + UP * (Y + alto(a))
        if a % 4 == 0:
            M.coralito(p + dirs(a)[0] * 3.4, 3.6, CORAL[(a // 14) % 5])
        else:
            M.gente(p, a + 180, 3.2, 0x4A2030, ("pie", "pie", "corre")[a % 3])
    # The great scallop at the back, and the smaller ones that come down at both sides, as its sketch's lobes.
    concha(M, (0, Y + 11, -17), 0, 33, 39, 9, 5, 80, 0.32, 0.30, g=1.25)
    for s in (-1, 1):
        concha(M, V(s * 25, Y + 6, -9), -s * 52, 17, 23, 6, 3, 76, 0.32, 0.34, g=0.9)
        concha(M, V(s * 27.5, Y + 2.5, 9), -s * 82, 11, 13.5, 5, 2, 76, 0.32, 0.34, g=0.7)
    # The forum: its bubble over the water, its stage and its steps.
    c = V(0, Y + 6, -4)
    M.torno(c[0], c[2], [(0.01, c[1] + 0.8, 0xFFF6D8), (7, c[1] + 0.8, 0xFFD690), (7, c[1], HUESO2), (13.5, c[1], 0xF2B060), (14.4, c[1] + 0.8, HUESO2), (14.6, c[1] - 1, HUESO), (9, c[1] - 4.5, CARNE), (3, c[1] - 7, NARANJA), (0.01, c[1] - 7.6, LUZ)], AMBAR, 24, 0.1)
    for k, h in ((9, 1.2), (11, 2.4), (12.8, 3.6)):  # rows of seats, behind and at the sides
        M.torno(c[0], c[2], [(k, c[1], SOMBRA), (k, c[1] + h, HUESO2), (k + 1.6, c[1] + h, 0xFFC98C)], HUESO, 16, 0.0, rad(75), rad(210))
        for i in range(7):
            g = 85 + i * 31
            M.gente(c + dirs(g)[0] * (k + 0.8) + UP * h, g + 180, 2.5, (0x4A2030, 0x22405A, 0x5A3A1A)[i % 3])
    M.gente(c + V(-2.5, 0.9, 1), 0, 4.2, 0x7A1A55)
    M.gente(c + V(2.5, 0.9, 1), 0, 4.2, 0x1A4A7A)
    M.vidrio.bola(c + UP * 2, (14.4, 12, 14.4), NACAR[1], 0xFFFFFF, 18, 10, 0.0)
    for g in range(0, 180, 30):
        e = dirs(g)[0]
        M.tubo([c + UP * 2 + e * math.cos(q) * 14.5 + UP * math.sin(q) * 12.1 for q in np.linspace(0, math.pi, 13)], [0.36], 0xF0E0FA, 3, 12, 0.0)
    # Four bridges from the ring to the forum, and on them the four small bubbles.
    for a in (45, 135, 225, 315):
        d, l = dirs(a)
        o, p = c + d * 14 - UP * 0.3, d * R(a) * 0.64 + UP * (Y + alto(a))
        M.puente(o, p, 3.2, 1.6, 0xF0C890, HUESO2, 5)
    for a, t in ((-24, ROSA), (24, CIAN), (-58, VERDE), (58, AMBAR)):
        d, l = dirs(a)
        p = d * 34.5 + UP * (Y - 5 + alto(a))
        M.sala(p, 5.8, 5.4, t, "gente", 6, a, coral=2)
        M.cuello(p - d * 5, d * 28.5 + UP * (Y - 3.5 + alto(a)), 1.8)
        for k in (-1, 1):
            M.zarcillo(p + l * k * 2.4 - UP * 4, 11, d, l, 0.4)
    for i in range(16):
        a = i * 22.5
        d, l = dirs(a)
        M.zarcillo(d * R(a) * 0.82 + UP * (Y + alto(a) - 9 - alto(a) * 0.5), 12 + alto(a) * 0.4, d, l, 0.6)
    # The water that comes down through its empty middle, as a thread of light.
    M.torno(0, 0, [(0.05, 13, LUZ), (0.5, 20, LUZ), (1.0, Y - 6, ORO), (2.4, Y - 1.4, LUZ)], ORO, 8, 0.0)
    for i in range(6):
        d, l = dirs(i * 60)
        M.tubo([V(0, Y - 4, -4) + d * 2, d * 10 + UP * (Y - 12), d * R(i * 60) * 0.8 + UP * (Y + alto(i * 60) - 9 - alto(i * 60) * 0.5)], [1.3, 0.9, 1.1], HUESO, 5, 7, 0.4, 0xF2B088)
    M.signo((0, Y + 54, -12), 8.8, corro_signo)
    M.tubo([(0, Y + 41, -20), (0, Y + 47, -15)], [1.8, 1.2], HUESO, 6, 2, 0.4)
    for s in (-1, 1):
        M.gallardete([(s * 8, Y + 53, -13), (s * 17, Y + 56.5, -15), (s * 26, Y + 49.5, -15), (s * 34, Y + 51, -16), (s * 40, Y + 43, -16)], 9.5)
    M.suben(22, 26, 42)
    return M


def entrenamiento():
    """The Training Centre. It has no dossier yet: ours, in the art of the others. A ring in a great bubble, held by claws as the
    Commander's lobes; round it, a tube where a current runs, to swim against; below, the hall of strength."""
    M = Abismo(38)
    Y = 44.0
    # The ring: its bubble, its floor, its ropes and who fights in it.
    c = V(0, Y, 0)
    M.torno(0, 0, [(0.01, Y + 1.6, 0xFFF0D8), (9.5, Y + 1.6, 0xF6C48C), (9.5, Y + 0.1, ROSA), (18.6, Y + 0.1, 0xD8845A), (19.6, Y + 1, HUESO2), (20.4, Y - 0.6, HUESO), (19, Y - 2.4, SOMBRA)], HUESO, 28, 0.15)
    M.torno(0, 0, [(5.4, Y + 1.75, CARNE), (6.1, Y + 1.75, CARNE)], CARNE, 24, 0.0)
    for i in range(8):
        d, _ = dirs(i * 45 + 22.5)
        M.tubo([d * 9.3 + UP * (Y + 1.5), d * 9.3 + UP * (Y + 6.2)], [0.42], ORO, 4, 1, 0.0)
    for h in (3.4, 4.7, 6.0):
        M.tubo([dirs(i * 45 + 22.5)[0] * 9.3 + UP * (Y + h) for i in range(9)], [0.16], 0xFFFFFF, 3, 16, 0.0)
    M.gente((-2.6, Y + 1.7, 0.8), 0, 7.4, 0x5A1230, "lucha")
    M.gente((2.6, Y + 1.7, 0.8), 180, 7.4, 0x12406A, "lucha")
    for i in range(11):
        a = i * 360 / 11
        M.gente(dirs(a)[0] * 14.8 + UP * (Y + 0.2), a + 180, 3.1, 0x4A2030, ("pie", "pesas", "corre", "yoga")[i % 4])
    M.vidrio.torno(0, 0, [(19.6, Y + 0.6, NACAR[0]), (21, Y + 6, 0xE2F2FF), (19, Y + 14, NACAR[1]), (12.5, Y + 20.5, NACAR[2]), (0.01, Y + 23.5, 0xFFFFFF)], NACAR[0], 24, 0.0)
    for i in range(12):
        d, _ = dirs(i * 30 + 15)
        M.tubo([d * 19.8 + UP * (Y + 0.6), d * 21.2 + UP * (Y + 6), d * 19.2 + UP * (Y + 14), d * 12.6 + UP * (Y + 20.7), d * 4 + UP * (Y + 23.4)], [0.34], 0xF0E0FA, 3, 9, 0.0)
    M.cupula_nacar((0, Y + 19.5, 0), 11.5, 6.5, 10, 2, marco=0.14, alza=0.35, flor=8)
    # The claws that hold it: out of the belly, up and over; between them it is open.
    for i in range(6):
        a = i * 60 + 30
        d, l = dirs(a)
        ps = [d * 9 + UP * (Y - 14), d * 21 + UP * (Y - 9), d * 27 + UP * (Y + 5), d * 23.5 + UP * (Y + 19), d * 11 + UP * (Y + 27.5)]
        M.manga(ps, [5.0, 4.0, 3.2, 2.2, 0.5], 7, 9, M.carne(0.4), 0.8, marco=0.17, alza=0.35, hondo=0.0, lados=6, sombra=0.4)
        M.tubo([p + d * 0.6 * (1 - k / 5) for k, p in enumerate(ps)], [1.4, 1.0, 0.7, 0.4], NARANJA, 3, 12, 0.0, ORO)
        M.tubo([d * 11 + UP * (Y + 27.5), d * 6 + UP * (Y + 31), d * 3.4 + UP * (Y + 36)], [1.0, 0.7, 0.1], ORO, 5, 5, 0.0, LUZ)
    # The current: a ring of glass round it all, the water that runs in it and who swims against it.
    RT, YT, rt = 34.5, Y - 3.0, 5.0
    aro = lambda a, q, k=1.0: dirs(a)[0] * (RT + math.cos(q) * rt * k) + UP * (YT + math.sin(q) * rt * k)
    M.vidrio.malla([[aro(i * 10, j / 10 * TAU) for j in range(10)] for i in range(37)], np.array([lin(0x9FE6FF) if i % 2 else lin(0xDDF6FF) for i in range(37)]), 0.0)
    M.malla([[aro(i * 10, q, 0.86) for q in (-2.7, -2.1, -1.57, -1.0, -0.45)] for i in range(37)], np.array([[lin(0x46C8EE), lin(0x1688C4), lin(0x0E68A8), lin(0x1688C4), lin(0x46C8EE)]] * 37), 0.1, False)
    for j, q in enumerate((-2.2, -1.57, -0.9)):
        for i in range(9):
            a = i * 40 + j * 13
            M.malla([[aro(a + e, q - 0.07, 0.8), aro(a + e, q + 0.07, 0.8)] for e in (0, 8, 16, 24)], 0xD6FFFF, 0.0, False)
    for i in range(12):
        a = i * 30 + 15
        M.tubo([aro(a, q, 1.06) for q in np.linspace(0, TAU, 13)], [0.75 if i % 2 else 0.5], HUESO if i % 2 else ORO, 4, 12, 0.3)
    for i in range(8):  # the swimmers: body, arms ahead, head
        a = i * 45 + 5
        d, l = dirs(a)
        p = aro(a, 0, 0) + UP * 0.4
        t = (0x7A1A4A, 0x1A4A8A, 0x8A4A12)[i % 3]
        M.tubo([p - l * 3.2 - UP * 0.4, p - l * 0.6, p + l * 1.4], [0.3, 0.75, 0.7], t, 5, 3, 0.0)
        M.bola(p + l * 2.2 + UP * 0.2, 0.62, 0xC98A62, None, 6, 4, 0.0)
        M.tubo([p + l * 1.2 + d * 0.6, p + l * 3.6 + d * 0.4], [0.28, 0.2], 0xC98A62, 3, 1, 0.0)
    for i in range(6):
        a = i * 60 + 30
        d, l = dirs(a)
        M.tubo([d * 25 + UP * (Y - 4), d * 29.4 + UP * (YT + 0.5)], [2.0, 1.4], HUESO, 5, 2, 0.4)
        for s in (-1, 1):
            M.tubo([d * 17 + l * s * 2 + UP * (Y - 12), dirs(a + s * 14)[0] * 27 + UP * (Y - 11), aro(a + s * 20, -1.2, 1.1)], [1.3, 0.9, 0.7], HUESO, 4, 5, 0.4)
    # Below, the hall of strength: a lit drum of arches in the flesh.
    M.torno(0, 0, [(15.5, Y - 3, HUESO), (15.8, Y - 4, HUESO2), (13, Y - 4.4, 0xFFE0A0), (13, Y - 12, 0xE8862A), (15.6, Y - 12.4, 0xFFD890), (16.4, Y - 13, HUESO2), (15, Y - 15, CARNE)], HUESO, 24, 0.0)
    for i in range(18):
        a = i * 20
        M.tubo([dirs(a)[0] * 15.6 + UP * (Y - 12.6), dirs(a)[0] * 15.4 + UP * (Y - 6.4), dirs(a + 10)[0] * 15.4 + UP * (Y - 4.0), dirs(a + 20)[0] * 15.4 + UP * (Y - 6.4)], [0.5], HUESO, 4, 6, 0.2)
        if i % 2:
            M.gente(dirs(a + 10)[0] * 14.4 + UP * (Y - 12.3), a + 10, 4.2, 0x4A1A30, ("pesas", "lucha", "corre")[i % 3])
    M.quilla((0, Y - 14.5, 0), 15, 10, 8, 14, 17)
    for i in range(12):
        a = i * 30 + 15
        M.coralito(aro(a, 1.1, 1.12), 3.0, CORAL[i % 5], dirs(a)[0])
    # Its shield over the claws and its cloths.
    M.signo((0, Y + 38, 3), 9.2, tridente_signo)
    M.tubo([(0, Y + 25, 0), (0, Y + 31, 1.5)], [2.4, 1.3], HUESO, 6, 2, 0.4)
    for s in (-1, 1):
        M.gallardete([(s * 8, Y + 37, 2), (s * 17, Y + 41, 0), (s * 26, Y + 34, 0), (s * 33, Y + 36, -1), (s * 39.5, Y + 27.5, -1)], 9.5)
    M.suben(22, 22, 40)
    return M


EDIFICIOS_ABISMO = {
    "abismo-comandante": comandante, "abismo-mini": mini, "abismo-maestro": maestro, "abismo-cultivo": cultivo, "abismo-residencias": residencias,
    "abismo-ciencias": ciencias, "abismo-convivencia": convivencia, "abismo-entrenamiento": entrenamiento,
}
