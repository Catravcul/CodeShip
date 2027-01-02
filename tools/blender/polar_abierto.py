"""THE POLAR BUILDINGS FOR THE OPEN WORLD (Berón 2026-12-30: «asegúrate de crear los modelos a máximo detalle para el mundo abierto…
con bucles sin límite de iteración para que cada elemento esté hecho con lujo de detalles, creas renders en mismas vistas que
plantillas para comprobar igualdad»): the six of cast-love/earth/ice, each from the same plate as the war's light one
(tools/blender/rts_polo.py: it builds them with finer pieces, larger, and adds what a walker sees up close).

    python3 tools/blender/polar_abierto.py [polar-entrenamiento …]      → public/modelos/polar/<id>.glb.gz
                                                                        and src/modules/polo/data/polares-pisos.ts (their decks)
    python3 tools/polar/comparar.py <plates' folder> <pictures' folder>  (the review loop: docs/design/terreno-polar.md)

What changes from the war's (docs/design/terreno-polar.md «Los modelos»):
  · the WHOLE building is its plate's, larger: as many metres a pixel as make its trunk a round lumen of 34 m of free water
    (cast-love/earth/ice, its common direction since 2026-12-30; Berón 2026-12-30: «las láminas deben coincidir, la idea es
    que se agrandaba el edificio completo en escala, de modo que habrían crecido los pisos y todo»): `AGUA_LAMINA`;
  · the people and what they use are of their real size, 1,75 m (the plates draw them 5 m tall, to be read from the war's
    sky): what is theirs is drawn at 0,2 m a pixel and shrunk about where it stands (`Lujo.real`), and there is more of it,
    as the rooms and the terraces are larger;
  · every glass wall has its mullions and transoms, every railing its posts, rails and glass, every slab its edge of light,
    its paving and its beams, every bush its flowers one by one; what is round is round;
  · each room is furnished with what its sheet lists (Centro-Entrenamiento-Polar: FZA, CAR, CAL, YOG, DOJ, RIN, VES, REC).
"""
import json
import math
from contextlib import contextmanager
import os
import sys

import bpy  # noqa: F401  (its mathutils bakes the shade: rts_piezas.py `cocida`)
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

import rts_polo  # noqa: E402
from rts_piezas import TAU, Malla, V, lin, mezcla, uni  # noqa: E402
from rts_polo import HOJA, METRO, UP, Polo, dirs  # noqa: E402

RAIZ = os.path.join(AQUI, "..", "..")
rad = math.radians
#: The trunk of each: a round lumen of this much free water, m (earth/ice: README, base común, since 2026-12-30).
LUMEN_M = 34.0
#: The radius of the water of its trunk in each plate, in its pixels: the building is as large as makes it LUMEN_M / 2.
AGUA_LAMINA = {"polar-entrenamiento": 38, "polar-ciencias": 24, "polar-cultivo": 24, "polar-convivencia": 24, "polar-maestro": 25, "polar-residencias": 17}
#: What is drawn now is shrunk about a point: [(the point, how much)] (`Lujo.real`; every mesh of the building takes it).
_REAL = []
#: Out of doors, though of people's size (the way aboard, the deck's lamps, the terraces' parasols): always drawn.
_AIRE = []


def al_aire(f):
    def g(*a, **k):
        if _REAL:  # (within a room, it is the room's)
            return f(*a, **k)
        _AIRE.append(f)
        try:
            return f(*a, **k)
        finally:
            _AIRE.pop()

    g.__name__, g.__doc__ = f.__name__, f.__doc__
    return g

#: A person, in the plates' pixels (1,75 m).
H = 1.75 / METRO
PIEL = [0xF2C9A0, 0xD9A070, 0xA86E48, 0x7A4E32, 0xF6D8BC, 0xC68A5C]
PELO = [0x1C1410, 0x3A2616, 0x6A4A22, 0xD8C8A0, 0x101014, 0x8A8A90]
ROPA = [0x13A6C8, 0xF2762E, 0xF4F6FA, 0x1D3F7A, 0xE8C230, 0x8E5AD0, 0x2FB86A, 0xE0468C, 0x20242C]
ACERO, NEGRO, GOMA = 0xB8C0CC, 0x1A1D22, 0x2A2E34

# A body by its joints, in heights of its own: x to its right, y up, z ahead. (pelvis, neck, [elbow, hand] left and right, [knee, foot] left and right)
m = lambda p: (-p[0], p[1], p[2])
par = lambda codo, mano, rod, pie: ((codo, mano), (m(codo), m(mano)), (rod, pie), (m(rod), m(pie)))
POSES = {
    "pie": ((0, 0.52, 0), (0, 0.82, 0), *par((0.13, 0.63, 0), (0.14, 0.47, 0.03), (0.055, 0.27, 0.01), (0.06, 0.02, 0))),
    "anda": ((0, 0.52, 0), (0, 0.82, 0.01), ((0.13, 0.64, -0.05), (0.13, 0.49, 0.02)), ((-0.13, 0.64, 0.06), (-0.13, 0.5, 0.14)), ((0.055, 0.28, 0.08), (0.06, 0.02, 0.15)), ((-0.055, 0.27, -0.05), (-0.06, 0.04, -0.16))),
    "corre": ((0, 0.53, 0), (0, 0.82, 0.07), ((0.13, 0.64, -0.08), (0.12, 0.62, 0.08)), ((-0.13, 0.66, 0.1), (-0.11, 0.76, 0.17)), ((0.055, 0.34, 0.17), (0.06, 0.13, 0.09)), ((-0.055, 0.28, -0.1), (-0.06, 0.2, -0.28))),
    "lucha": ((0, 0.47, 0), (0, 0.76, 0.05), ((0.12, 0.62, 0.12), (0.07, 0.72, 0.22)), ((-0.12, 0.6, 0.1), (-0.06, 0.68, 0.2)), ((0.1, 0.25, 0.09), (0.12, 0.02, 0.14)), ((-0.1, 0.24, -0.05), (-0.12, 0.02, -0.12))),
    "patada": ((0, 0.5, -0.03), (0, 0.78, -0.1), ((0.14, 0.64, -0.02), (0.1, 0.7, 0.12)), ((-0.14, 0.62, -0.1), (-0.2, 0.5, -0.12)), ((0.06, 0.52, 0.2), (0.07, 0.58, 0.42)), ((-0.06, 0.25, -0.02), (-0.07, 0.02, -0.04))),
    "arbol": ((0, 0.52, 0), (0, 0.82, 0), ((0.1, 0.94, 0), (0.012, 1.07, 0)), ((-0.1, 0.94, 0), (-0.012, 1.07, 0)), ((0.2, 0.36, 0.03), (0.04, 0.4, 0)), ((-0.055, 0.27, 0), (-0.06, 0.02, 0))),
    "loto": ((0, 0.11, 0), (0, 0.42, 0), ((0.13, 0.26, 0.05), (0.19, 0.16, 0.14)), ((-0.13, 0.26, 0.05), (-0.19, 0.16, 0.14)), ((0.22, 0.07, 0.1), (-0.04, 0.06, 0.17)), ((-0.22, 0.07, 0.1), (0.04, 0.06, 0.17))),
    "perro": ((0, 0.5, -0.12), (0, 0.3, 0.2), ((0.09, 0.2, 0.34), (0.09, 0.02, 0.46)), ((-0.09, 0.2, 0.34), (-0.09, 0.02, 0.46)), ((0.06, 0.27, -0.26), (0.06, 0.02, -0.4)), ((-0.06, 0.27, -0.26), (-0.06, 0.02, -0.4))),
    "guerrero": ((0, 0.42, 0), (0, 0.72, 0), ((0.16, 0.72, 0.2), (0.16, 0.72, 0.4)), ((-0.16, 0.72, -0.2), (-0.16, 0.72, -0.4)), ((0.03, 0.3, 0.24), (0.03, 0.02, 0.3)), ((-0.03, 0.2, -0.2), (-0.03, 0.02, -0.38))),
    "pesas": ((0, 0.52, 0), (0, 0.82, 0), ((0.2, 0.93, 0), (0.24, 1.07, 0)), ((-0.2, 0.93, 0), (-0.24, 1.07, 0)), ((0.09, 0.27, 0.01), (0.1, 0.02, 0)), ((-0.09, 0.27, 0.01), (-0.1, 0.02, 0))),
    "sentadilla": ((0, 0.36, -0.08), (0, 0.62, 0.08), ((0.2, 0.52, 0.02), (0.22, 0.64, 0.06)), ((-0.2, 0.52, 0.02), (-0.22, 0.64, 0.06)), ((0.12, 0.3, 0.14), (0.11, 0.02, 0.04)), ((-0.12, 0.3, 0.14), (-0.11, 0.02, 0.04))),
    "muerto": ((0, 0.48, -0.12), (0, 0.62, 0.14), ((0.12, 0.44, 0.14), (0.12, 0.27, 0.12)), ((-0.12, 0.44, 0.14), (-0.12, 0.27, 0.12)), ((0.08, 0.27, 0.04), (0.08, 0.02, 0)), ((-0.08, 0.27, 0.04), (-0.08, 0.02, 0))),
    "tumbada": ((0, 0.1, -0.2), (0, 0.1, 0.12), ((0.16, 0.12, 0.16), (0.2, 0.34, 0.14)), ((-0.16, 0.12, 0.16), (-0.2, 0.34, 0.14)), ((0.07, 0.3, -0.36), (0.07, 0.02, -0.5)), ((-0.07, 0.3, -0.36), (-0.07, 0.02, -0.5))),
    "bici": ((0, 0.56, -0.07), (0, 0.8, 0.12), ((0.12, 0.7, 0.2), (0.1, 0.63, 0.31)), ((-0.12, 0.7, 0.2), (-0.1, 0.63, 0.31)), ((0.06, 0.42, 0.13), (0.06, 0.2, 0.1)), ((-0.06, 0.5, 0.12), (-0.06, 0.31, 0.0))),
    "remo": ((0, 0.19, -0.12), (0, 0.47, -0.2), ((0.13, 0.36, -0.1), (0.07, 0.33, 0.06)), ((-0.13, 0.36, -0.1), (-0.07, 0.33, 0.06)), ((0.07, 0.3, 0.12), (0.07, 0.13, 0.34)), ((-0.07, 0.3, 0.12), (-0.07, 0.13, 0.34))),
    "sienta": ((0, 0.3, 0), (0, 0.6, 0.01), ((0.13, 0.44, 0.04), (0.1, 0.33, 0.16)), ((-0.13, 0.44, 0.04), (-0.1, 0.33, 0.16)), ((0.07, 0.3, 0.22), (0.07, 0.02, 0.24)), ((-0.07, 0.3, 0.22), (-0.07, 0.02, 0.24))),
    "cuelga": ((0, 0.62, 0), (0, 0.92, 0), ((0.15, 1.02, 0), (0.13, 1.18, 0)), ((-0.15, 1.02, 0), (-0.13, 1.18, 0)), ((0.05, 0.4, 0.05), (0.05, 0.16, 0.0)), ((-0.05, 0.4, 0.05), (-0.05, 0.16, 0.0))),
    "cristo": ((0, 0.62, 0), (0, 0.92, 0), ((0.24, 0.9, 0), (0.42, 0.9, 0)), ((-0.24, 0.9, 0), (-0.42, 0.9, 0)), ((0.04, 0.38, 0.02), (0.04, 0.12, 0.04)), ((-0.04, 0.38, 0.02), (-0.04, 0.12, 0.04))),
    "senala": ((0, 0.52, 0), (0, 0.82, 0), ((0.16, 0.7, 0.1), (0.2, 0.8, 0.26)), ((-0.13, 0.63, 0), (-0.14, 0.47, 0.03)), ((0.055, 0.27, 0.01), (0.06, 0.02, 0)), ((-0.055, 0.27, 0.01), (-0.06, 0.02, 0))),
}


class Fina(Malla):
    """A mesh whose round things are round."""

    def pon(self, v, f, c, sombra=1.0):
        if _REAL:
            o, e = _REAL[-1]
            v = o + (np.asarray(v, float).reshape(-1, 3) - o) * e
        # (What is of people's size is the building's inside: in a mesh of its own, rts_piezas.py `guarda`.)
        if self.es_dentro is None:
            self.es_dentro = []
        self.es_dentro.append(np.full(len(np.asarray(v, float).reshape(-1, 3)), bool(_REAL) and not _AIRE))
        super().pon(v, f, c, sombra)

    def tubo(self, ps, r, c, lados=6, n=None, sombra=1.0, c2=None, veta=0.0):
        super().tubo(ps, r, c, lados if lados <= 4 or veta else max(lados + 2, round(lados * 1.5)), n, sombra, c2, veta)

    def bola(self, p, r, c, c2=None, n=8, m=5, sombra=1.0):
        g = 2 if float(np.max(np.atleast_1d(r))) > 14 else 1.5 if float(np.max(np.atleast_1d(r))) > 3 else 1
        super().bola(p, r, c, c2, max(n, round(n * g)), max(m, round(m * g)), sombra)

    def torno(self, x, z, perfil, c, n=16, sombra=1.0, giro=0.0, arco=TAU, ovalo=1.0):
        super().torno(x, z, perfil, c, n * 2 if max(p[0] for p in perfil) > 8 else n, sombra, giro, arco, ovalo)


class Marco:
    """A place and its own directions: x to the side, y up, z ahead (`a` degrees, as rts_polo's `dirs`)."""

    def __init__(self, M, o, a):
        self.M, self.o, self.a = M, V(*o), a
        self.d, self.l = dirs(a)

    def p(self, x, y=0.0, z=0.0):
        return self.o + self.l * x + UP * y + self.d * z

    def en(self, x, y=0.0, z=0.0, giro=0.0):
        return Marco(self.M, self.p(x, y, z), self.a + giro)

    def caja(self, x, y, z, sx, sy, sz, c, sombra=1.0):
        self.M.caja(self.p(x, y, z), (sx, sy, sz), c, rad(self.a), sombra)

    def tubo(self, pts, r, c, lados=4, sombra=0.8, c2=None):
        self.M.tubo([self.p(*q) for q in pts], np.atleast_1d(r), c, lados, len(pts) - 1 if len(pts) < 4 else None, sombra, c2)

    def cara(self, pts, c, sombra=0.0):
        self.M.cara([self.p(*q) for q in pts], c, sombra)

    def bola(self, x, y, z, r, c, c2=None, n=6, m=4, sombra=0.8):
        self.M.bola(self.p(x, y, z), r, c, c2, n, m, sombra)

    def disco(self, x, y, z, r, grueso, c, eje="x", n=10, c2=None):
        """A wheel or a plate: its axle along x (the side), z (ahead) or y."""
        e = {"x": (grueso / 2, 0, 0), "z": (0, 0, grueso / 2), "y": (0, grueso / 2, 0)}[eje]
        self.M.tubo([self.p(x - e[0], y - e[1], z - e[2]), self.p(x + e[0], y + e[1], z + e[2])], [r, r], c, n, 1, 0.8)
        # its two faces
        u, w = {"x": (self.d, UP), "z": (self.l, UP), "y": (self.l, self.d)}[eje]
        for s in (-1, 1):
            q = self.p(x + s * e[0], y + s * e[1], z + s * e[2])
            self.M.cara([q + (u * math.cos(k / n * TAU) + w * math.sin(k / n * TAU)) * r for k in range(n)], c2 if c2 is not None else c, 0.6)


class Lujo(Fina, Polo):
    """rts_polo's pieces, finer, and what the open world adds. Measured in the plate's pixels, like them."""

    #: The height of the plate's people in a room to furnish (None: nowhere), and that room's kind in turns.
    sala_alto = None
    #: (rts_piezas.py `adorno`)
    MINIS_APARTE = False

    #: Metres a pixel of its plate (`AGUA_LAMINA`), how many times the plates' common 0,2 m that is, and its inverse: what
    #: a thing of people's size, drawn at 0,2 m a pixel, is shrunk by. `ralo`: how much farther apart what repeats
    #: (posts, panes, planters) stands in the largest, not to carry more than a phone draws.
    metro, k, e, ralo = METRO, 1.0, 1.0, 1.0

    @contextmanager
    def real(self, o):
        """What is drawn inside is of people's size: drawn at 0,2 m a pixel, shrunk about `o`. (Not twice: inside another, it is its.)"""
        if _REAL or self.e == 1:
            yield
            return
        _REAL.append((V(*o), self.e))
        try:
            yield
        finally:
            _REAL.pop()

    def __init__(self, semilla):
        Polo.__init__(self, semilla)
        self.tela, self.vidrio = Fina(semilla), Fina(semilla)
        self.suelos = []
        self.turno = {}
        #: The terraces (rts_polo's `terraza`) and what the plate puts on them: what is added goes where nothing is.
        self.terrazas = []
        self.ocupado = []
        self._mudo = 0

    def ocupa(self, p, r):
        if not self._mudo:
            self.ocupado.append((float(p[0]), float(p[1]), float(p[-1]), float(r)))

    #: What goes inside each building's glass houses, along their aisle: (what, the least height of the house, its least half width).
    DENTRO = {
        "ciencias": (("mesa_lab", 14, 0), ("mesa_holo", 16, 30), ("mesa_lab", 14, 0), ("estanteria", 18, 0), ("banco", 0, 0)),
        "cultivo": (("hidroponia", 18, 0), ("torre_cultivo", 18, 0), ("cajones", 0, 0), ("hidroponia", 18, 0)),
        "convivencia": (("mesa_redonda", 0, 30), ("sofa", 0, 0), ("caballete", 14, 0), ("mesa_redonda", 0, 30), ("banco", 0, 0)),
        "maestro": (("banco_taller", 16, 0), ("estanteria", 18, 0), ("mesa_redonda", 0, 30), ("sofa", 0, 0)),
        "residencias": (("sofa", 0, 0), ("mesa_redonda", 0, 30), ("tumbona", 0, 0), ("sofa", 0, 0)),
    }
    que = None
    _sin_plantas = 0
    _dentro = 0

    def bola(self, *a, **k):
        if not self._sin_plantas:
            super().bola(*a, **k)

    def roseta(self, *a, **k):
        if not self._sin_plantas:
            super().roseta(*a, **k)

    def invernadero(self, c, a, largo, ancho, alto, dentro=rts_polo.HOJA, *mas, **k):
        """rts_polo's glass house, and inside it, in place of its mass of green, a room of its building: an aisle with what its sheets
        list, between two rows of planters with a tree or a bush each (the plate's green, at its size)."""
        self.ocupa(c, max(largo, ancho) * 1.02)  # (they are half its length and half its width)
        cuarto = k.get("cuarto", mas[4] if len(mas) > 4 else False)
        if cuarto or self.que not in self.DENTRO:
            return super().invernadero(c, a, largo, ancho, alto, dentro, *mas, **k)
        self._sin_plantas += 1
        super().invernadero(c, a, largo, ancho, alto, dentro, *mas, **k)
        self._sin_plantas -= 1
        self._mudo += 1
        F = Marco(self, V(*c) + UP * 1.6, a)
        with self.real(F.o):
            self._dentro_de(F, largo * self.k, ancho * self.k, alto * self.k, dentro)
        self._mudo -= 1

    def _dentro_de(self, F, largo, ancho, alto, dentro):
        """(Measured at 0,2 m a pixel: the house, as many times larger as its building.)"""
        paso = max(4.6, min(9.0, ancho * 0.3))
        F.cara([(-paso, 0, -largo * 0.86), (paso, 0, -largo * 0.86), (paso, 0, largo * 0.86), (-paso, 0, largo * 0.86)], 0xF2ECDD, 0.5)
        F.cara([(-0.3, 0.05, -largo * 0.84), (0.3, 0.05, -largo * 0.84), (0.3, 0.05, largo * 0.84), (-0.3, 0.05, largo * 0.84)], 0xE6B13A, 0.3)
        verdes = [t for t in dentro if ((t >> 8) & 255) > ((t >> 16) & 255)] or list(dentro)
        frutos = [t for t in dentro if t not in verdes] or [0xE8506A, 0xF2A03A]
        n = max(3, round(largo * 1.5 / 4.4 / self.ralo))
        for lado in (-1, 1):
            for i in range(n):
                z = ((i + 0.5) / n * 2 - 1) * largo * 0.8
                dentro_de = math.sqrt(max(0.0, 0.8 - (z / largo) ** 2))  # how far across the house reaches there
                x = lado * max(paso + 2.2, ancho * dentro_de * 0.74)
                if abs(x) > ancho * dentro_de * 0.9:
                    continue
                techo = alto * 0.9 * math.sqrt(max(0.05, 1 - (abs(x) / ancho) ** 2 - (z / largo) ** 2))
                F.caja(x, 0, z, 3.6, 1.2, 3.6, 0xE8E2D4, 0.6)
                F.caja(x, 1.2, z, 3.0, 0.1, 3.0, 0x5A4630, 0.4)
                t = verdes[(i + (lado > 0)) % len(verdes)]
                if (i + (lado > 0)) % 2 == 0 and techo > 9:  # a tree: its trunk, its crown in two, its fruit
                    h = min(techo * 0.86, self.az.uniform(9, 15))
                    F.tubo([(x, 1.2, z), (x + self.az.uniform(-0.4, 0.4), h * 0.62, z)], [0.5, 0.3], 0x7A5630, 5)
                    r = min(2.9, h * 0.26)
                    F.M.bola(F.p(x, h * 0.7, z), (r, r * 0.8, r), mezcla(t, 0x1E4A14, 0.4), mezcla(t, 0xE8F27A, 0.15), 7, 4, 0.6)
                    F.M.bola(F.p(x + 0.8, h * 0.84, z - 0.6), (r * 0.66, r * 0.6, r * 0.66), mezcla(t, 0xE8F27A, 0.1), mezcla(t, 0xE8F27A, 0.3), 6, 4, 0.5)
                    for j in range(4):
                        b = j * 1.7 + i
                        F.M.bola(F.p(x + math.sin(b) * r * 0.9, h * 0.62 + (j % 2) * r * 0.5, z + math.cos(b) * r * 0.9), 0.42, frutos[(i + j) % len(frutos)], None, 5, 3, 0.3)
                else:  # a bush, in flower or in fruit
                    self.mata(F.p(x, 1.3, z), min(2.6, techo * 0.5), [mezcla(t, 0x1E4A14, 0.3), t, mezcla(t, 0xE8F27A, 0.25)], 5)
                    for j in range(3):
                        b = j * 2.1 + i
                        F.M.bola(F.p(x + math.sin(b) * 1.3, 2.6 + (j % 2) * 0.8, z + math.cos(b) * 1.3), 0.4, frutos[(i + j) % len(frutos)], None, 5, 3, 0.3)
        lista = [q for q in self.DENTRO[self.que] if alto >= q[1] and ancho >= q[2]] or [("banco", 0, 0)]
        m = max(1, int(largo * 1.3 // (17 * self.ralo ** 0.5)))
        for i in range(m):
            cosa = lista[self._dentro % len(lista)][0]
            type(self)._dentro = self._dentro + 1
            getattr(self, cosa)(F.en(0, 0, ((i + 0.5) / m * 2 - 1) * largo * 0.62, 90 if i % 2 else -90))
        # its door, at each end: a frame and its light on the floor
        for z in (-1, 1):
            g = F.en(0, 0, z * largo * 0.93, 0 if z > 0 else 180)
            for x in (-2.6, 2.6):
                g.caja(x, 0, 0, 0.6, 10.5, 0.8, 0xE4EFF8, 0.4)
            g.caja(0, 10.5, 0, 5.8, 0.7, 0.8, 0xE6B13A, 0.4)
            g.cara([(-2.3, 0.06, -4), (2.3, 0.06, -4), (2.3, 0.06, 3), (-2.3, 0.06, 3)], 0xFFE9B8, 0.0)

    def tanque(self, c, y0, y1, r=6.5, *mas, **k):
        self.ocupa((c[0], y0, c[-1]), r + 3)
        super().tanque(c, y0, y1, r, *mas, **k)

    def copa(self, p, rx, *mas, **k):
        self.ocupa((p[0], p[1] - rx * 1.6, p[2]), 5)
        super().copa(p, rx, *mas, **k)

    def mata(self, p, r, *mas, **k):
        self.ocupa(p, r * 0.9)
        super().mata(p, r, *mas, **k)

    @al_aire
    def sombrilla(self, p, r=17, alto=27):
        self.ocupa(p, 4 * self.e)  # (its shade is free: a table goes under it)
        with self.real(p):
            super().sombrilla(p, r, alto)

    def cupula(self, x, y, z, r, *mas, **k):
        self.ocupa((x, y, z), r)
        super().cupula(x, y, z, r, *mas, **k)

    def caja(self, p, t, *mas, **k):
        if math.hypot(p[0], p[2]) > 46:
            self.ocupa(p, max(t[0], t[2]) * 0.6)
        super().caja(p, t, *mas, **k)

    def torno(self, x, z, perfil, *mas, **k):
        if math.hypot(x, z) > 30:
            self.ocupa((x, min(q[1] for q in perfil), z), max(q[0] for q in perfil) * (0.3 if min(q[1] for q in perfil) > 0 and max(q[0] for q in perfil) > 12 else 1))
        super().torno(x, z, perfil, *mas, **k)

    # ── What everything is made of ──────────────────────────────────────────────────────────────────────────
    def columna(self, perfil, n=28, frente=44):
        """The column of sea, round; and where it is a cylinder of glass (`aros`), its hoops and its uprights of light."""
        R = super().columna(perfil, 72, frente)
        if self.tronco is None:
            self.tronco, self.radio_tronco = (min(r for r, _ in perfil), perfil[0][1], perfil[-1][1]), R
        if self.aros:
            y0, y1 = perfil[0][1], perfil[-1][1]
            for y in np.arange(y0 + 22, y1 - 4, 22):
                self.torno(0, 0, [(R(y) + 0.5, y - 0.7, 0xBFEFFF), (R(y) + 1.1, y, 0xF0FFFF), (R(y) + 0.5, y + 0.7, 0xBFEFFF)], 0xD6FFFF, 36, 0.0)
            for i in range(24):
                d, _ = dirs((i + 0.5) * 360 / 24)
                self.cinta([d * (R(y) + 0.7) + UP * y for y in (y0 + 2, (y0 + y1) / 2, y1 - 2)], 0.5, 0xC8F6FF, d, 2, 0.0)
        return R

    aros = False
    tronco = None
    radio_tronco = None

    @al_aire
    def bestia(self, p, a, alto, c=0x1E222C, cuernos=True):
        """A reindeer (or a wolf, without antlers) of its size, where the plate draws its shadow."""
        with self.real(p):
            self._bestia(p, a, cuernos)

    def _bestia(self, p, a, cuernos):
        self.ocupa(p, 8 * self.e)
        F = Marco(self, p, a + 90)
        k = 1.25 / METRO / 0.62 if cuernos else 0.8 / METRO / 0.62  # to the withers: 1,25 m the reindeer, 0,8 m the wolf
        pelo, claro = (0x8A7A68, 0xE8E0D0) if cuernos else (0x8C9098, 0xE8ECF0)
        F.M.bola(F.p(0, 0.5 * k, 0), (0.13 * k, 0.14 * k, 0.33 * k) if abs(F.d[2]) > abs(F.d[0]) else (0.33 * k, 0.14 * k, 0.13 * k), claro, pelo, 8, 5, 0.7)
        for x in (-0.07, 0.07):
            for z in (-0.24, 0.22):
                F.tubo([(x * k, 0.44 * k, z * k), (x * k, 0.22 * k, (z + 0.02) * k), (x * k, 0, z * k)], [0.04 * k, 0.028 * k, 0.022 * k], pelo, 5, 0.7, 0x2A2420)
        F.tubo([(0, 0.56 * k, 0.26 * k), (0, 0.72 * k, 0.4 * k), (0, 0.8 * k, 0.5 * k)], [0.09 * k, 0.065 * k, 0.05 * k], pelo, 6, 0.7, claro)
        F.tubo([(0, 0.8 * k, 0.48 * k), (0, 0.76 * k, 0.66 * k)], [0.055 * k, 0.03 * k], pelo, 6, 0.7, 0x2A2420)
        F.tubo([(0, 0.56 * k, -0.32 * k), (0, 0.5 * k, -0.4 * k)], [0.03 * k, 0.012 * k], claro, 4, 0.7)
        for s in (-1, 1):
            F.cara([(s * 0.03 * k, 0.86 * k, 0.46 * k), (s * 0.09 * k, 0.9 * k, 0.44 * k), (s * 0.05 * k, 0.82 * k, 0.44 * k)], pelo, 0.6)
            if cuernos:
                F.tubo([(s * 0.03 * k, 0.84 * k, 0.46 * k), (s * 0.14 * k, 1.02 * k, 0.4 * k), (s * 0.2 * k, 1.22 * k, 0.44 * k), (s * 0.14 * k, 1.34 * k, 0.52 * k)], [0.016 * k, 0.01 * k], 0xD8C8A8, 4, 0.5)
                for t, (ux, uy, uz) in ((0.45, (0.08, 0.1, 0.1)), (0.75, (0.1, 0.06, -0.06)), (0.2, (0.02, 0.02, 0.14))):
                    o = (s * (0.03 + 0.17 * t) * k, (0.84 + 0.4 * t) * k, (0.46 - 0.04 * t) * k)
                    F.tubo([o, (o[0] + s * ux * k, o[1] + uy * k, o[2] + uz * k)], [0.01 * k, 0.006 * k], 0xD8C8A8, 3, 0.5)

    def losa(self, borde, y0, y1, arriba=rts_polo.CLARO, canto=rts_polo.CLARO, abajo=rts_polo.GRIS, mete=0.93):
        """The slab, its paving inside a border, a line of light along its edge, its beams underneath; and it is a deck to walk."""
        super().losa(borde, y0, y1, arriba, canto, abajo, mete)
        P = np.array([(x, 0, z) for x, z in borde])
        c = P.mean(0)
        n = len(P)
        g = y1 - y0
        r = lambda k, y: c + (P - c) * k + UP * y
        # the border of its paving, a shade under the rest, and the joints of its plates
        self.malla([r(0.995, y1 + 0.06), r(0.94, y1 + 0.06)], mezcla(arriba, 0x7C8CA8, 0.3), 0.5)
        self.malla([r(0.94, y1 + 0.07), r(0.925, y1 + 0.07)], mezcla(arriba, 0x30405C, 0.5), 0.5)
        for k in (0.72, 0.5, 0.28) if n > 8 else ():
            self.malla([r(k, y1 + 0.05), r(k - 0.008, y1 + 0.05)], mezcla(arriba, 0x50607C, 0.35), 0.4)
        # the light along its edge and the drip under it
        self.malla([r(1.004, y0 + g * 0.5), r(1.004, y0 + g * 0.62)], 0xE8F6FF, 0.0)
        self.malla([r(1.006, y0 + g * 0.42), r(0.99, y0 + g * 0.36), r(0.985, y0 + g * 0.42)], mezcla(canto, 0x5A6A84, 0.45), 0.7)
        # its beams, from the edge to the middle, and a ring that ties them
        for i in range(n):
            a, b = r(mete * 0.97, y0)[i], c + UP * (y0 - 0.2)
            if np.linalg.norm(a - b) > 30:
                self.tubo([a - UP * 1.2, a + (b - a) * 0.8 - UP * 2.2], [1.3, 1.6], mezcla(abajo, 0x8C9CB8, 0.4), 4, 1, 0.8)
        self.suelos.append({"borde": [(float(x), float(z)) for x, z in borde], "y": float(y1), "nombre": ""})

    def faja(self, borde, k, y0, y1, tonos, sombra=0.6, postes=None, ancho=0.7, parte=1, abre=None, vidrio=False):
        """A wall of glass is its panes, the mullion between each two, a sill, a head and a transom, and a lighter bar in the middle of each pane."""
        if not vidrio:
            return super().faja(borde, k, y0, y1, tonos, sombra, postes, ancho, parte, abre, vidrio)
        super().faja(borde, k, y0, y1, tonos, sombra, None, ancho, parte, abre, True)
        marco = postes if postes is not None else 0x566A84
        fino = mezcla(marco, 0xFFFFFF, 0.45)
        P = np.array([(x, 0, z) for x, z in borde])
        c = P.mean(0)
        P = c + (P - c) * k
        n = len(P)
        g = y1 - y0
        # (Of their size in a wall as many times larger: a pane is `parte` × 0,2 m wide, a little more in the largest, and
        # a transom crosses it every storey of people, some 3,4 m.)
        e = self.e
        ancho_p = parte * e * 1.2 * max(1.0, self.ralo)
        filas = max(1, round(g / e / (17 * max(1.0, self.ralo))))
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]
            mm = max(1, round(np.linalg.norm(b - a) / ancho_p)) if parte > 1 else 1
            o = uni(np.cross(b - a, UP))
            o = o * (0.45 if o @ (a - c) > 0 else -0.45) * max(e, 0.5)
            for j in range(mm):
                u, w = a + (b - a) * j / mm, a + (b - a) * (j + 1) / mm
                if abre is not None and abre((u + w) / 2):
                    continue
                for q in (u, w) if j == mm - 1 else (u,):
                    self.tubo([q + o + UP * y0, q + o + UP * y1], [ancho * 1.25 * max(e, 0.5)], marco, 4, 1, 0.6)
                for y, t, tono in ((y0 + 0.9 * e, 0.9, marco), (y1 - 0.8 * e, 0.8, marco), (y0 + 5.5 * e, 0.42, fino)):
                    self.tubo([u + o + UP * y, w + o + UP * y], [t * max(e, 0.5)], tono, 4, 1, 0.6)
                for f in range(1, filas):
                    self.tubo([u + o + UP * (y0 + g * f / filas), w + o + UP * (y0 + g * f / filas)], [0.6 * max(e, 0.5)], marco, 4, 1, 0.6)

    def barra(self, borde, k, y, alto, c=0x6C737C, abre=None):
        """A railing of people's size (1,2 m, whatever its building's): its hand rail, a rail under it and one at its foot, a post
        every 1,4 m (farther apart in the largest) and glass between them."""
        P = np.array([(x, 0, z) for x, z in borde])
        mid = P.mean(0)
        P = mid + (P - mid) * k
        claro = mezcla(c, 0xFFFFFF, 0.35)
        e = self.e
        alto = alto * e
        g = lambda t: t * max(e, 0.6)  # (a tube is not thinner than is seen)
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]
            n = max(1, round(np.linalg.norm(b - a) / (7 * e * self.ralo)))
            for j in range(n):
                p, q = a + (b - a) * j / n, a + (b - a) * (j + 1) / n
                if abre is not None and abre((p + q) / 2):
                    continue
                self.tubo([p + UP * y, p + UP * (y + alto)], [g(0.42)], c, 4, 1, 0.6)
                if j == n - 1:
                    self.tubo([q + UP * y, q + UP * (y + alto)], [g(0.42)], c, 4, 1, 0.6)
                self.tubo([p + UP * (y + alto), q + UP * (y + alto)], [g(0.6)], claro, 5, 1, 0.5)
                self.tubo([p + UP * (y + alto * 0.52), q + UP * (y + alto * 0.52)], [g(0.22)], c, 3, 1, 0.5)
                self.tubo([p + UP * (y + 0.9 * e), q + UP * (y + 0.9 * e)], [g(0.3)], c, 3, 1, 0.5)
                t = uni(q - p) * 0.45 * e
                self.vidrio.pon([p + t + UP * (y + 1.2 * e), q - t + UP * (y + 1.2 * e), q - t + UP * (y + alto * 0.94), p + t + UP * (y + alto * 0.94)], [(0, 1, 2), (0, 2, 3)], np.array([lin(0xA8D8FF), lin(0xA8D8FF), lin(0xF0FAFF), lin(0xF0FAFF)]), 0.0)

    @al_aire
    def flores(self, p, r, tono):
        """Where the plate draws a bush in flower, a bed of them of their size (one, at the plates' own measure)."""
        p = V(*p)
        if _REAL or self.e == 1:
            return self._flor(p, r, tono)
        for i in range(2 if self.k < 3 else 3):
            t = i * 2.4 + self.az.random()
            q = p + V(math.sin(t), 0, math.cos(t)) * (0 if i == 0 else r * self.az.uniform(0.5, 0.8))
            with self.real(q):
                self._flor(q, r * (self.az.uniform(1.5, 1.9) if i == 0 else self.az.uniform(1.0, 1.3)), tono, 5 if i == 0 else 2)

    def _flor(self, p, r, tono, cuantas=7):
        """A bush in flower: its leaves, and its flowers one by one, each with its petals round a golden heart; a few in bud."""
        self.mata(p, r * 1.05, HOJA, 4 if cuantas == 7 else 3)
        az = self.az
        claro, hondo = mezcla(tono, 0xFFFFFF, 0.3), mezcla(tono, 0x4A1A6A, 0.25)
        for i in range(cuantas):
            a = i * 2.4 + az.random()
            k = 0 if i == 0 else r * az.uniform(0.45, 0.9)
            e = V(math.sin(a) * (0.0 if i == 0 else 0.55), 1, math.cos(a) * (0.0 if i == 0 else 0.55))
            q = p + V(math.sin(a) * k, r * (1.0 if i == 0 else az.uniform(0.45, 0.8)), math.cos(a) * k)
            nn = uni(e)
            u = uni(np.cross(nn, V(0.3, 0.2, 0.9)))
            w = np.cross(nn, u)
            g = r * (0.42 if i else 0.5)
            np_ = 6 if cuantas == 7 else 5
            for j in range(np_):
                t = j / np_ * TAU + a
                d = u * math.cos(t) + w * math.sin(t)
                self.hoja(q + nn * g * 0.1, uni(d + nn * 0.35), g * 1.15, g * 0.8, hondo, claro, 0.25, nn, 0.35)
            self.bola(q + nn * g * 0.22, g * 0.3, 0xE8A820, 0xFFE880, 5 if cuantas == 7 else 4, 3 if cuantas == 7 else 2, 0.2)
        for i in range(3 if cuantas == 7 else 0):
            a = i * 2.1 + az.random() * 3
            q = p + V(math.sin(a) * r * 0.8, r * 0.5, math.cos(a) * r * 0.8)
            self.tubo([q - UP * r * 0.3, q], [0.18], 0x3E7A1E, 3, 1)
            self.bola(q, (r * 0.13, r * 0.2, r * 0.13), hondo, claro, 5, 3, 0.3)

    def placa(self, c, u, w, largo, ancho, nu=4, nw=2, marco=0xE9E6DD, redondo=0.0, doble=False):
        """A solar panel: in each cell its wafers and their silver lines; under it, its frame of tubes."""
        super().placa(c, u, w, largo, ancho, nu, nw, marco, redondo, doble)
        c, u, w = V(*c), uni(u), uni(w)
        nn = np.cross(w, u)
        nn = uni(nn if nn[1] > 0 else -nn)
        q = lambda a, b, o=0.0: c + u * a * largo / 2 + w * b * ancho / 2 + nn * o
        ju, jw = 1.6 / largo, 1.6 / ancho
        for i in range(nu):
            for j in range(nw):
                a0, a1 = -0.95 + 1.9 * i / nu + ju, -0.95 + 1.9 * (i + 1) / nu - ju
                b0, b1 = -0.92 + 1.84 * j / nw + jw, -0.92 + 1.84 * (j + 1) / nw - jw
                if redondo and i == nu - 1:
                    a1 -= redondo
                e = 0.22 / largo
                for t in (1, 2, 3):
                    a = a0 + (a1 - a0) * t / 4
                    self.cara([q(a - e, b0, 0.62), q(a + e, b0, 0.62), q(a + e, b1, 0.62), q(a - e, b1, 0.62)], 0x6C8CD0, 0.0)
                e = 0.2 / ancho
                for t in (1, 2):
                    b = b0 + (b1 - b0) * t / 3
                    self.cara([q(a0, b - e, 0.64), q(a1, b - e, 0.64), q(a1, b + e, 0.64), q(a0, b + e, 0.64)], 0xC8D4EC, 0.0)
        for b in (-0.6, 0.6):  # the tubes that carry it
            self.tubo([q(-0.96, b, -3.2), q(0.96, b, -3.2)], [0.55], 0x8C96A6, 4, 1, 0.8)
        for a in np.linspace(-0.9, 0.9, max(2, round(largo / 14))):
            self.tubo([q(a, -0.9, -3.4), q(a, 0.9, -3.4)], [0.4], 0x8C96A6, 4, 1, 0.8)

    # ── People, of their size ─────────────────────────────────────────────────────────────────────────
    def persona(self, o, a, pose="pie", alto=H, ropa=None):
        """Somebody of flesh, 1,75 m: body, limbs, head and shoes, dressed in the pole's colours."""
        with self.real(o):
            self._persona(o, a, pose, alto, ropa)

    def _persona(self, o, a, pose, alto, ropa):
        az = self.az
        pel, cue, bi, bd, pi, pd = POSES[pose]
        d, l = dirs(a)
        o = V(*o)
        e = alto * az.uniform(0.93, 1.06)
        q = lambda t: o + l * t[0] * e + UP * t[1] * e + d * t[2] * e
        piel = int(az.choice(PIEL))
        ropa = int(az.choice(ROPA)) if ropa is None else ropa
        pant = int(az.choice([0x20242C, 0x1D3F7A, 0x3A4252, ropa]))
        P, C = q(pel), q(cue)
        eje = uni(C - P)
        # (In a building several times larger there are several times more of them: each, of fewer faces.)
        fina = self.k < 1.5
        self.tubo([P - eje * 0.02 * e, P + (C - P) * 0.55, C], [0.088 * e, 0.098 * e, 0.07 * e], mezcla(ropa, 0x000000, 0.12), 6 if fina else 5, 2, 0.7, ropa)
        self.tubo([C, C + eje * 0.05 * e], [0.032 * e], piel, 4 if fina else 3, 1, 0.6)
        self.bola(C + eje * 0.115 * e, (0.062 * e, 0.075 * e, 0.066 * e), piel, int(az.choice(PELO)), 7 if fina else 6, 4, 0.5)
        lado = uni(np.cross(eje, d)) if abs(eje @ d) < 0.9 else l
        lado = lado if lado @ l > 0 else -lado
        for s, (codo, mano) in ((1, bi), (-1, bd)):
            hombro = C - eje * 0.03 * e + lado * s * 0.105 * e
            self.tubo([hombro, q(codo), q(mano)], [0.034 * e, 0.028 * e, 0.022 * e], ropa, 5 if fina else 4, 2, 0.7, piel)
            self.bola(q(mano), 0.026 * e, piel, None, 4, 3 if fina else 2, 0.6)
        for s, (rod, pie_) in ((1, pi), (-1, pd)):
            cadera = P + lado * s * 0.05 * e
            self.tubo([cadera, q(rod), q(pie_) + UP * 0.03 * e], [0.056 * e, 0.044 * e, 0.03 * e], pant, 5 if fina else 4, 2, 0.7)
            f = q(pie_)
            self.bola(f + d * 0.035 * e + UP * 0.02 * e, (0.036 * e, 0.026 * e, 0.07 * e) if abs(d[2]) > abs(d[0]) else (0.07 * e, 0.026 * e, 0.036 * e), NEGRO, 0xF4F6FA, 5 if fina else 4, 3 if fina else 2, 0.6)

    def grupo(self, p, a, n=3, radio=7.0):
        """A few people standing, walking or pointing, each its own way."""
        az = self.az
        radio = radio if _REAL else radio * self.e ** 0.5  # (a little more room between them in a larger place)
        for i in range(n):
            t = az.random() * TAU
            k = radio * az.uniform(0.25, 1.0)
            self.persona(V(*p) + V(math.sin(t) * k, 0, math.cos(t) * k), a + az.uniform(-140, 140), str(az.choice(["pie", "pie", "anda", "anda", "senala"])))

    def gente(self, p, a, alto, c=0x1E222C, pose="pie"):
        """Where the plate draws one giant, to be seen from the war's sky: a room with what its sheet lists and its people (in the
        training centre's wings), or a few people of their size."""
        if self.sala_alto is not None and alto == self.sala_alto:
            # The room is as many times larger as its building: what its sheet lists, as many times over across it and in
            # depth, each a set of people's size; the first row, 2,4 m inside the glass, as in the plate's.
            F = Marco(self, p, a)
            n = self.turno[pose] = self.turno.get(pose, -1) + 1
            cuantos = max(1, round(self.k * self.k * 0.6))
            ancho = max(1, round(self.k))
            filas = [min(ancho, cuantos - f * ancho) for f in range(math.ceil(cuantos / ancho))]
            for j, m in enumerate(filas):
                for i in range(m):
                    with self.real(F.o):
                        self.sala(F.en((i - (m - 1) / 2) * 46, 0, 12 * (self.k - 1) - j * 52), pose, n, fondo=j == len(filas) - 1)
            return
        self.ocupa(p, 9 * self.e)
        F = Marco(self, p, a)
        self.grupo(p, a, 3, 8)
        if self.az.random() < 0.6:
            self.banco(F.en(self.az.uniform(-9, 9) * self.e, 0, -5 * self.e), sentada=True)

    # ── What they use (Centro-Entrenamiento-Polar: the sheets of its rooms) ─────────────────────────────────────────────
    def banco(self, F, largo=9.0, sentada=False):
        F.caja(0, 2.0, 0, largo, 0.5, 2.4, 0xE8C48C, 0.6)
        for x in (-largo * 0.4, largo * 0.4):
            F.caja(x, 0, 0, 0.5, 2.0, 2.0, 0x7C8696, 0.8)
        if sentada:
            self.persona(F.p(self.az.uniform(-2, 2), 2.5 - 0.3 * H, 0.6), F.a, "sienta")

    def maceta(self, F, r=2.2):
        self.torno(F.o[0], F.o[2], [(r * 0.7, F.o[1]), (r, F.o[1] + r * 1.3), (r * 0.86, F.o[1] + r * 1.3)], 0xE4E8F0, 8, 0.7)
        self.mata(F.p(0, r * 1.2, 0), r * 1.9, HOJA, 5)

    def cinta_correr(self, F, quien=True):
        F.caja(0, 0, 0, 4.4, 1.0, 10, GOMA, 0.8)
        F.caja(0, 1.0, -0.6, 3.2, 0.12, 8.2, 0x0E1014, 0.5)
        for s in (-1, 1):
            F.caja(s * 1.9, 1.0, -0.6, 0.5, 0.2, 8.6, ACERO, 0.6)
            F.tubo([(s * 1.95, 1, 4.0), (s * 1.95, 6.4, 4.9)], 0.3, ACERO)
            F.tubo([(s * 1.95, 5.3, 4.7), (s * 1.95, 5.1, 1.6), (s * 1.95, 4.2, 0.6)], 0.22, NEGRO)
        F.caja(0, 6.0, 4.9, 4.4, 1.7, 0.7, 0x20242C, 0.6)
        F.cara([(-1.7, 6.3, 4.5), (1.7, 6.3, 4.5), (1.7, 7.5, 4.6), (-1.7, 7.5, 4.6)], 0x7FE8FF)
        if quien:
            self.persona(F.p(0, 1.15, -0.4), F.a, "corre")

    def bicicleta(self, F, quien=True):
        F.caja(0, 0, 2.6, 3.4, 0.4, 0.8, NEGRO, 0.8)
        F.caja(0, 0, -2.6, 3.4, 0.4, 0.8, NEGRO, 0.8)
        F.caja(0, 0.2, 0, 0.6, 0.4, 5.6, GOMA, 0.8)
        F.disco(0, 2.3, 2.3, 1.9, 0.5, ACERO, "x", 12, 0xF2762E)
        F.tubo([(0, 0.5, -1.4), (0, 4.9, -1.9)], 0.3, 0xE4E8F0)
        F.caja(0, 4.9, -2.2, 1.2, 0.3, 1.9, NEGRO, 0.6)
        F.tubo([(0, 2.3, 2.3), (0, 5.6, 2.9)], 0.3, 0xE4E8F0)
        F.tubo([(-1.3, 5.7, 3.0), (1.3, 5.7, 3.0)], 0.2, NEGRO)
        F.cara([(-0.6, 5.9, 3.1), (0.6, 5.9, 3.1), (0.6, 6.7, 3.3), (-0.6, 6.7, 3.3)], 0x7FE8FF)
        if quien:
            self.persona(F.p(0, 4.9 - 0.52 * H, -1.2), F.a, "bici")

    def remo(self, F, quien=True):
        F.caja(0, 1.0, -1, 0.7, 0.5, 11, ACERO, 0.7)
        for z in (-6, 4.4):
            F.caja(0, 0, z, 3, 1.0, 0.6, NEGRO, 0.8)
        F.disco(0, 2.8, 5.4, 2.0, 1.2, 0x2A3A4C, "x", 12, 0x86C8E8)
        F.caja(0, 1.5, -2.2, 1.6, 0.4, 1.6, NEGRO, 0.6)
        F.cara([(-0.6, 5.2, 5.2), (0.6, 5.2, 5.2), (0.6, 6.0, 5.4), (-0.6, 6.0, 5.4)], 0x7FE8FF)
        F.tubo([(0, 2.8, 5.0), (0, 0.34 * H + 1.2, -1.0)], 0.08, 0xD0D4DA, 3)
        if quien:
            self.persona(F.p(0, 1.9 - 0.19 * H, -1.2), F.a, "remo")

    def barra_pesas(self, F, y, discos=2, ancho=11.0, c=0xE04030):
        F.tubo([(-ancho / 2, y, 0), (ancho / 2, y, 0)], 0.16, 0xD8DCE2, 5)
        for s in (-1, 1):
            for i in range(discos):
                F.disco(s * (ancho / 2 - 1.2 - i * 0.5), y, 0, 1.12 - i * 0.14, 0.42, [c, 0x2A6FD0, 0xE8C230][i % 3], "x", 12, NEGRO)

    def jaula(self, F, pose="sentadilla"):
        """A power rack (FZA): four posts, its bars above, its hooks and safeties, the bar loaded and somebody under it."""
        for x in (-3.3, 3.3):
            for z in (-3, 3):
                F.caja(x, 0, z, 0.7, 12.4, 0.7, 0xC83428 if z > 0 else NEGRO, 0.8)
            F.caja(x, 12.0, 0, 0.7, 0.7, 6.7, NEGRO, 0.8)
            F.caja(x, 0, 0, 0.7, 0.5, 6.7, NEGRO, 0.8)
            F.caja(x, 3.2, 0, 0.4, 0.4, 6.0, 0xD8DCE2, 0.7)
        for z in (-3, 3):
            F.caja(0, 12.0, z, 7.3, 0.7, 0.7, NEGRO, 0.8)
        F.tubo([(-3.3, 12.6, 3.2), (3.3, 12.6, 3.2)], 0.2, 0xD8DCE2, 5)
        F.caja(0, 0, 0, 12, 0.3, 9, 0x2A2E34, 0.6)
        F.caja(0, 0.3, 0, 5.6, 0.06, 8.4, 0xC8A070, 0.4)
        e = H * self.az.uniform(0.96, 1.04)
        if pose == "sentadilla":
            self.barra_pesas(F.en(0, 0, 0.3), 0.66 * H + 0.3)
            self.persona(F.p(0, 0.36, 0), F.a, "sentadilla", e)
        elif pose == "pesas":
            self.barra_pesas(F.en(0, 0, 0), 1.08 * H + 0.3, 1)
            self.persona(F.p(0, 0.36, 0), F.a, "pesas", e)
        else:
            self.barra_pesas(F.en(0, 0, 3.4), 6.9)

    def banco_press(self, F, quien=True):
        F.caja(0, 1.9, 0, 1.6, 0.5, 6.4, NEGRO, 0.6)
        for z in (-2.6, 2.4):
            F.caja(0, 0, z, 2.2, 1.9, 0.5, ACERO, 0.8)
        for s in (-1, 1):
            F.caja(s * 2.9, 0, 2.6, 0.5, 5.6, 0.5, ACERO, 0.8)
        self.barra_pesas(F.en(0, 0, 2.6), 5.4 if not quien else 4.6, 2)
        if quien:
            self.persona(F.p(0, 2.4 - 0.1 * H, 0.2), F.a, "tumbada")

    def mancuernero(self, F, largo=16.0):
        for y in (1.6, 3.6):
            F.caja(0, y, 0, largo, 0.3, 2.2, ACERO, 0.7)
            for i, x in enumerate(np.arange(-largo / 2 + 1.2, largo / 2 - 0.6, 1.9)):
                r = 0.45 + 0.05 * (i % 5) + (0.15 if y < 2 else 0)
                for z in (-0.55, 0.55):
                    F.disco(x, y + 0.3 + r, z, r, 0.5, NEGRO, "z", 8)
                F.tubo([(x, y + 0.3 + r, -0.5), (x, y + 0.3 + r, 0.5)], 0.12, 0xD8DCE2, 3)
        for x in (-largo / 2 + 0.3, largo / 2 - 0.3):
            F.caja(x, 0, 0, 0.5, 4.2, 2.4, NEGRO, 0.8)

    def pesas_rusas(self, F, n=6):
        for i in range(n):
            x = (i - (n - 1) / 2) * 1.9
            r = 0.5 + 0.07 * i
            F.bola(x, r, 0, r, [0xE8C230, 0x2A6FD0, 0xE04030, 0x8E5AD0, 0x2FB86A, 0x20242C][i % 6], None, 7, 4)
            F.tubo([(x - r * 0.6, r * 1.7, 0), (x - r * 0.5, r * 2.5, 0), (x + r * 0.5, r * 2.5, 0), (x + r * 0.6, r * 1.7, 0)], 0.13, NEGRO, 3)

    def plataforma(self, F):
        """A lifting platform, the bar on it and somebody about to raise it."""
        F.caja(0, 0, 0, 13, 0.4, 12, 0x2A2E34, 0.6)
        F.caja(0, 0.4, 0, 6, 0.06, 11.6, 0xC8A070, 0.4)
        self.barra_pesas(F.en(0, 0, 1.2), 0.4 + 1.12, 2)
        self.persona(F.p(0, 0.46, 0), F.a, "muerto")

    def esterilla(self, F, pose=None, c=None):
        c = int(self.az.choice([0x8E5AD0, 0x13A6C8, 0x2FB86A, 0xE0468C, 0xF2762E])) if c is None else c
        F.caja(0, 0, 0, 3.3, 0.14, 9.2, c, 0.5)
        if pose:
            self.persona(F.p(0, 0.16, -0.6 if pose == "perro" else 0), F.a + (0 if pose in ("perro", "guerrero") else self.az.uniform(-15, 15)), pose)

    def tatami(self, F, lado=30.0):
        F.caja(0, 0, 0, lado + 4, 0.5, lado + 4, 0xC83428, 0.5)
        F.caja(0, 0.5, 0, lado, 0.08, lado, 0x2A8AB8, 0.4)
        F.caja(0, 0.58, 0, lado * 0.62, 0.05, lado * 0.62, 0xE8C230, 0.4)
        F.caja(0, 0.63, 0, lado * 0.58, 0.05, lado * 0.58, 0x2A8AB8, 0.4)
        self.persona(F.p(-3.2, 0.7, 0), F.a + 90, "lucha", ropa=0xF4F6FA)
        self.persona(F.p(3.4, 0.7, 0.6), F.a - 90, "patada", ropa=0x1D3F7A)
        self.persona(F.p(0, 0.7, -lado * 0.4), F.a, "senala", ropa=0x20242C)

    def cuadrilatero(self, F, lado=30.0):
        """The ring (RIN): its platform with its skirt, four posts, three ropes a side, its corners' pads, and two who box."""
        F.caja(0, 0, 0, lado, 4.6, lado, 0x1D3F7A, 0.7)
        F.caja(0, 4.6, 0, lado + 0.6, 0.3, lado + 0.6, 0xF4F6FA, 0.5)
        F.caja(0, 4.9, 0, lado - 3, 0.06, lado - 3, 0xDCE8F4, 0.4)
        k = lado / 2 - 1.5
        for i, (x, z) in enumerate(((-k, -k), (k, -k), (k, k), (-k, k))):
            F.caja(x, 4.9, z, 0.9, 7.2, 0.9, [0xE04030, 0xF4F6FA, 0x2A6FD0, 0xF4F6FA][i], 0.7)
            x2, z2 = ((k, -k), (k, k), (-k, k), (-k, -k))[i]
            for j, y in enumerate((7.2, 8.9, 10.6)):
                F.tubo([(x, y, z), (x2, y, z2)], 0.16, [0xE04030, 0xF4F6FA, 0x2A6FD0][j], 4)
        for x in (-k - 3.2, k + 3.2):  # its steps
            for j in range(3):
                F.caja(x + math.copysign(j * 0.9, x), 0, -3, 3.4 - j * 1.8 + 1.8, 1.5 * (3 - j), 5, 0x8C96A6, 0.7)
        self.persona(F.p(-3, 5.0, 0), F.a + 90, "lucha", ropa=0xE04030)
        self.persona(F.p(3, 5.0, 0.5), F.a - 90, "lucha", ropa=0x2A6FD0)
        self.persona(F.p(0, 5.0, -5), F.a, "pie", ropa=0xF4F6FA)

    def sacos(self, F, n=3, alto=15.0):
        """Heavy bags hung from a beam on two posts."""
        w = (n - 1) * 6 + 5
        for x in (-w / 2, w / 2):
            F.caja(x, 0, 0, 0.8, alto, 0.8, NEGRO, 0.8)
        F.caja(0, alto, 0, w + 0.8, 0.8, 0.8, NEGRO, 0.8)
        for i in range(n):
            x = (i - (n - 1) / 2) * 6
            F.tubo([(x, alto, 0), (x, alto - 3, 0)], 0.08, 0xD0D4DA, 3)
            F.tubo([(x, alto - 3, 0), (x, alto - 9.5, 0)], [1.5, 1.6, 1.5], [0xC83428, 0x20242C, 0x2A6FD0][i % 3], 9, 0.7)
        self.persona(F.p(-3, 0, 4.2), F.a + 180, "lucha")

    def rig(self, F, largo=30.0, alto=14.0):
        """The calisthenics rig (CAL): posts and bars at several heights, rings, a rope, wall bars; somebody hanging, somebody on the rings."""
        n = 4
        for i in range(n):
            x = -largo / 2 + largo * i / (n - 1)
            for z in (-3.5, 3.5):
                F.caja(x, 0, z, 0.7, alto, 0.7, NEGRO, 0.8)
            F.caja(x, alto - 0.7, 0, 0.7, 0.7, 7.7, NEGRO, 0.8)
        for z in (-3.5, 3.5):
            F.tubo([(-largo / 2, alto - 0.3, z), (largo / 2, alto - 0.3, z)], 0.3, NEGRO, 4)
        for i in range(n - 1):
            x0, x1 = -largo / 2 + largo * i / (n - 1), -largo / 2 + largo * (i + 1) / (n - 1)
            F.tubo([(x0, 1.2 * H + (i % 2) * 1.2, 3.5), (x1, 1.2 * H + (i % 2) * 1.2, 3.5)], 0.14, 0xD8DCE2, 5)
        self.persona(F.p(-largo / 2 + largo / (n - 1) / 2, 1.2 * H - 1.18 * H + 0.1, 3.5), F.a, "cuelga")
        # the rings, and who holds the cross on them
        x = 0.0
        for s in (-1, 1):
            F.tubo([(x + s * 0.42 * H, alto - 0.6, 0), (x + s * 0.42 * H, 0.94 * H + 2.2, 0)], 0.07, 0xE8D8B0, 3)
            F.disco(x + s * 0.42 * H, 0.9 * H + 1.7, 0, 0.6, 0.14, 0xC8A070, "z", 9)
        self.persona(F.p(x, 1.7 + 0.9 * H - 0.9 * H, 0), F.a, "cristo")
        # the rope and the wall bars
        F.tubo([(largo / 2 - 5, alto - 0.6, -1), (largo / 2 - 5, 0.4, -1)], 0.22, 0xD8B878, 5)
        for x in (largo / 2 + 4, largo / 2 + 8.6):
            for s in (-2, 2):
                F.caja(x + s, 0, -3.5, 0.4, 12.5, 0.6, 0xE8C48C, 0.7)
            for y in np.arange(1.2, 12.4, 1.1):
                F.tubo([(x - 2, y, -3.5), (x + 2, y, -3.5)], 0.13, 0xD8B878, 4)
        for i, x in enumerate((-largo / 2 - 4, -largo / 2 - 8)):  # boxes to jump on
            F.caja(x, 0, 2, 3.4, 2.5 + i * 1.3, 3.4, 0xE8C48C, 0.6)

    def taquillas(self, F, n=8, c=0x13A6C8):
        """Lockers (VES): a row of doors with their vents and handles, and its bench in front."""
        for i in range(n):
            x = (i - (n - 1) / 2) * 2.1
            F.caja(x, 0, 0, 2.0, 10, 2.4, mezcla(c, 0xFFFFFF, 0.12 * (i % 3)), 0.7)
            F.cara([(x - 0.7, 8.2, 1.24), (x + 0.7, 8.2, 1.24), (x + 0.7, 8.8, 1.24), (x - 0.7, 8.8, 1.24)], 0x20303C, 0.3)
            F.caja(x + 0.6, 4.8, 1.2, 0.2, 0.7, 0.2, 0xE8ECF2, 0.5)
        self.banco(F.en(0, 0, 6), n * 1.7)

    def ducha(self, F):
        for x in (-4, 0, 4):
            F.caja(x, 0, 0, 3.6, 11, 0.3, 0xDCEFF8, 0.6)
            F.tubo([(x, 10.4, 0.2), (x, 11.2, 1.4)], 0.15, 0xD8DCE2, 3)
            F.disco(x, 11.0, 1.6, 0.6, 0.15, 0xD8DCE2, "y", 8)
        for x in (-6, -2, 2, 6):
            F.caja(x, 0, 2, 0.25, 9.5, 4, 0xBFE6F8, 0.5)

    def banera(self, F, c=0x9FE8FF):
        """A tub of cold water (REC: recovery), and somebody in it up to the chest."""
        self.torno(F.o[0], F.o[2], [(3.6, F.o[1]), (4.2, F.o[1] + 3.6), (3.8, F.o[1] + 3.6), (3.6, F.o[1] + 3.0)], 0xE8ECF2, 12, 0.7)
        self.torno(F.o[0], F.o[2], [(0.01, F.o[1] + 3.0, 0xD8FAFF), (3.6, F.o[1] + 3.0, c)], c, 12, 0.0)
        self.persona(F.p(0, 3.0 - 0.62 * H, 0), F.a, "sienta")

    def tumbona(self, F, quien=True):
        F.caja(0, 1.4, -1, 3.2, 0.4, 7, 0xF4F6FA, 0.6)
        F.cara([(-1.6, 1.8, 2.5), (1.6, 1.8, 2.5), (1.6, 4.6, 4.6), (-1.6, 4.6, 4.6)], 0xF4F6FA, 0.6)
        for z in (-3.6, 2):
            F.caja(0, 0, z, 3.0, 1.4, 0.4, 0xC8A070, 0.8)
        if quien:
            self.persona(F.p(0, 1.9 - 0.1 * H, 0.4), F.a + 180, "tumbada")

    def camilla(self, F):
        F.caja(0, 3.4, 0, 3.4, 0.6, 9.6, 0xDCEFF8, 0.6)
        for z in (-3.6, 3.6):
            F.caja(0, 0, z, 2.6, 3.4, 0.5, ACERO, 0.8)
        self.persona(F.p(0, 4.1 - 0.1 * H, 0.6), F.a, "tumbada")
        self.persona(F.p(3.6, 0, 0), F.a - 90, "senala", ropa=0xF4F6FA)

    def fuente(self, F):
        F.caja(0, 0, 0, 2.2, 5, 1.8, 0xE4E8F0, 0.7)
        F.cara([(-0.8, 3.4, 0.95), (0.8, 3.4, 0.95), (0.8, 4.6, 0.95), (-0.8, 4.6, 0.95)], 0x7FE8FF)

    def espejo(self, F, largo, alto=11.0):
        F.caja(0, 1, 0, largo, alto, 0.3, 0x8C96A6, 0.5)
        F.cara([(-largo / 2 + 0.5, 1.5, 0.2), (largo / 2 - 0.5, 1.5, 0.2), (largo / 2 - 0.5, alto + 0.5, 0.2), (-largo / 2 + 0.5, alto + 0.5, 0.2)], np.array([lin(0xA8D0E8), lin(0xC8E4F4), lin(0xF4FBFF), lin(0xDCF0FA)]), 0.0)

    def balones(self, F, n=5):
        F.caja(0, 0, 0, n * 2.2, 0.4, 2.4, NEGRO, 0.8)
        for i in range(n):
            F.bola((i - (n - 1) / 2) * 2.1, 1.4, 0, 0.95, [0xF2762E, 0x2A6FD0, 0xE8C230, 0x2FB86A, 0xE04030][i % 5], None, 7, 4)

    def sala(self, F, pose, n, fondo=True):
        """A room of the training centre, seen through its glass: `F` stands 2,4 m inside the glass, looking out; the wall
        between the two rooms is 7,6 m behind (`fondo`: this set is the one by it: the mirror is on it). What each has is its
        sheet's list (FZA, CAR, CAL, YOG, DOJ, RIN, VES, REC); `n`: its turn among the rooms of its kind."""
        az = self.az
        nombre = ""
        if pose == "corre":  # CAR: cardio, the machines in a row looking out
            nombre = "Cardio"
            for i in range(5):
                self.cinta_correr(F.en((i - 2) * 6.4, 0, 1), az.random() < 0.8)
            for i in range(4):
                self.remo(F.en((i - 1.5) * 7, 0, -15), az.random() < 0.7)
            for i in range(4):
                self.bicicleta(F.en((i - 1.5) * 6, 0, -28), az.random() < 0.7)
            self.fuente(F.en(-17, 0, -36, 0))
            self.maceta(F.en(17, 0, -34))
        elif pose == "bici":
            nombre = "Cardio"
            for i in range(6):
                self.bicicleta(F.en((i - 2.5) * 5.6, 0, 2), az.random() < 0.85)
            for i in range(3):
                self.cinta_correr(F.en((i - 1) * 7, 0, -14), az.random() < 0.7)
            for i in range(3):
                self.remo(F.en((i - 1) * 8, 0, -28), az.random() < 0.7)
            self.persona(F.p(-16, 0, -6), F.a + 90, "senala", ropa=0xF4F6FA)
        elif pose == "pesas":  # FZA: strength
            nombre = "Fuerza"
            for i, x in enumerate((-15, 0, 15)):
                self.jaula(F.en(x, 0, -27, 0), ("sentadilla", "pesas", "vacia")[(i + n) % 3])
            self.plataforma(F.en(-13, 0, -8))
            self.banco_press(F.en(3, 0, -9, 90))
            self.banco_press(F.en(3, 0, -1, 90), False)
            self.mancuernero(F.en(14, 0, 6.5, 180), 15)
            self.pesas_rusas(F.en(-12, 0, 6.5), 6)
            self.balones(F.en(17, 0, -8, 90), 4)
            self.persona(F.p(16, 0, -1), F.a + 200, "pie")
            if fondo:
                self.espejo(F.en(0, 0, -37.2), 40)
        elif pose == "yoga":  # YOG: the mats in rows, the teacher in front, the mirror behind
            nombre = "Yoga"
            poses = ["arbol", "guerrero", "perro", "loto", "arbol", "loto", "guerrero", "perro", "arbol"]
            for i in range(3):
                for j in range(3):
                    self.esterilla(F.en((i - 1) * 9, 0, -26 + j * 11, 90), poses[(i * 3 + j + n) % 9] if az.random() < 0.85 else None)
            self.esterilla(F.en(19, 0, -14), "arbol", 0xF4F6FA)
            if fondo:
                self.espejo(F.en(0, 0, -37.2), 40)
            for x in (-19, 19):
                self.maceta(F.en(x, 0, 7))
            F.caja(-19, 0, -30, 3, 4, 8, 0xE8C48C, 0.6)  # its shelf of blocks and rolled mats
            for i in range(4):
                F.disco(-19, 4.6, -33 + i * 2, 0.6, 3.0, [0x8E5AD0, 0x13A6C8, 0x2FB86A, 0xE0468C][i], "x", 8)
        elif pose == "lucha":  # DOJ (the tatami and the bags) or RIN (the ring), in turns
            if n % 2 == 0:
                nombre = "Dojo"
                self.tatami(F.en(-2, 0, -13), 30)
                self.sacos(F.en(0, 0, -34), 4)
                self.balones(F.en(19, 0, 4, 90), 3)
            else:
                nombre = "Ring"
                self.cuadrilatero(F.en(0, 0, -14), 30)
                self.sacos(F.en(-19, 0, -34, 0), 2)
                self.banco(F.en(19, 0, 2, 90), 9, True)
        else:  # CAL (the rig), VES (lockers and showers) or REC (recovery), in turns
            k = n % 3
            if k == 0:
                nombre = "Calistenia"
                self.rig(F.en(-2, 0, -20), 26, 14)
                self.esterilla(F.en(-10, 0, -2, 90), "perro")
                self.esterilla(F.en(4, 0, -2, 90), None)
                self.pesas_rusas(F.en(14, 0, 5), 5)
            elif k == 1:
                nombre = "Vestuarios"
                self.taquillas(F.en(-9, 0, -35), 9, 0x13A6C8)
                self.taquillas(F.en(11, 0, -35), 8, 0xF2762E)
                self.ducha(F.en(-14, 0, -12, 90))
                self.banco(F.en(4, 0, -6), 12, True)
                self.maceta(F.en(18, 0, 6))
                self.grupo(F.p(6, 0, -14), F.a, 2, 6)
            else:
                nombre = "Recuperación"
                for x in (-13, -3):
                    self.banera(F.en(x, 0, -24))
                for i in range(3):
                    self.tumbona(F.en(-14 + i * 6.5, 0, 0), i != 1)
                self.camilla(F.en(11, 0, -22, 90))
                self.maceta(F.en(18, 0, -34))
                self.maceta(F.en(18, 0, 6))
        if self.suelos and nombre:
            s = self.suelos[-1]
            suyos = s["nombre"].split(" · ") if s["nombre"] else []
            s["nombre"] = " · ".join([*suyos, *([] if nombre in suyos else [nombre])])

    # ── What the other five have on their terraces (their sheets: CP modules, FOR/COM/GUA/ART/JAR, fichas 00–20, archive, workshop…) ──
    def silla(self, F, c=0xE8C48C):
        F.caja(0, 0, 0, 2.2, 2.2, 2.2, c, 0.7)
        F.caja(0, 2.2, -1.0, 2.2, 2.6, 0.3, c, 0.7)

    def mesa_redonda(self, F, n=4, comida=True):
        """A round table, its chairs, who sits at it, and what is on it."""
        self.torno(F.o[0], F.o[2], [(0.6, F.o[1]), (0.5, F.o[1] + 3.6), (4.2, F.o[1] + 3.7), (4.2, F.o[1] + 4.0), (0.01, F.o[1] + 4.0)], 0xF4EEE0, 10, 0.6)
        for i in range(n):
            g = F.en(0, 0, 0, i * 360 / n + 20)
            S = g.en(0, 0, -6.2)
            self.silla(S)
            if self.az.random() < 0.7:
                self.persona(S.p(0, 2.3 - 0.3 * H, 0.2), S.a, "sienta")
            if comida:
                self.torno(g.p(0, 0, -2.6)[0], g.p(0, 0, -2.6)[2], [(0.01, F.o[1] + 4.05, 0xFFFFFF), (0.9, F.o[1] + 4.1, 0xE8ECF2), (1.0, F.o[1] + 4.25, 0xE8ECF2)], 0xFFFFFF, 7, 0.3)
                F.M.bola(g.p(0, 4.4, -2.6), 0.45, [0xE8506A, 0x7DBE22, 0xF2A03A, 0xF6D23A][i % 4], None, 5, 3, 0.4)
        F.M.bola(F.p(0, 4.7, 0), (0.5, 0.9, 0.5), 0x8FD0F0, 0xE8F8FF, 6, 4, 0.3)

    def sofa(self, F):
        """A corner to sit: a sofa, an armchair, a low table with a lamp."""
        F.caja(0, 0, 0, 10, 2.0, 4, 0x2A8AB8, 0.7)
        F.caja(0, 2.0, -1.6, 10, 2.6, 0.9, 0x1D6A94, 0.7)
        for x in (-4.6, 4.6):
            F.caja(x, 2.0, 0, 0.8, 1.2, 4, 0x1D6A94, 0.7)
        for x in (-2.4, 2.4):
            F.caja(x, 2.0, 0.4, 3.2, 0.5, 2.6, [0xF2762E, 0xF4F6FA][x > 0], 0.6)
        F.caja(0, 0, 6, 5, 1.8, 3, 0xE8C48C, 0.6)
        F.M.bola(F.p(1.4, 2.5, 6), 0.7, 0xFFE9A8, 0xFFFFFF, 6, 4, 0.0)
        self.persona(F.p(-2.6, 2.6 - 0.3 * H, 0.5), F.a, "sienta")
        if self.az.random() < 0.6:
            self.persona(F.p(2.4, 2.6 - 0.3 * H, 0.5), F.a, "sienta")

    def hamaca(self, F):
        for x in (-7, 7):
            F.tubo([(x, 0, 0), (x * 0.86, 8.6, 0)], 0.3, 0x8A6A3A, 4)
            F.tubo([(x, 0, -2), (x, 0, 2)], 0.3, 0x8A6A3A, 4)
        self.malla([[F.p(x, 8.2 - 3.2 * math.cos(x / 6 * math.pi / 2) + abs(z) * 0.5, z) for z in (-1.8, 0, 1.8)] for x in np.linspace(-6, 6, 7)], 0xF2762E, 0.6, False)
        self.persona(F.p(0, 5.3 - 0.1 * H, 0), F.a + 90, "tumbada")

    def mesa_lab(self, F):
        """A bench of the laboratory: its instruments, its flasks, its screen, and who works at it."""
        F.caja(0, 0, 0, 12, 4.4, 3.6, 0xE8ECF4, 0.6)
        F.caja(0, 4.4, 0, 12.6, 0.3, 4, 0x3A4252, 0.5)
        F.caja(-3.6, 4.7, -0.4, 1.2, 0.5, 1.6, NEGRO, 0.6)  # the microscope
        F.tubo([(-3.6, 5.2, -0.9), (-3.6, 7.4, -0.9), (-3.6, 7.8, -0.1)], 0.3, 0xD8DCE2, 5)
        F.tubo([(-3.6, 7.6, -0.2), (-3.6, 6.2, 0.2)], [0.5, 0.3], NEGRO, 5)
        for i, (x, c) in enumerate(((0.4, 0x4FD0F0), (1.6, 0x7DE08A), (2.8, 0xF2A03A))):
            F.M.vidrio.bola(F.p(x, 5.5, 0.6), (0.6, 0.8, 0.6), 0xA8E0FF, 0xF0FAFF, 6, 4, 0.0)
            F.M.bola(F.p(x, 5.2, 0.6), (0.5, 0.45, 0.5), c, None, 5, 3, 0.0)
        F.caja(4.6, 4.7, -1.2, 3.2, 2.6, 0.3, NEGRO, 0.5)
        F.cara([(3.2, 5.0, -1.0), (6.0, 5.0, -1.0), (6.0, 7.0, -1.0), (3.2, 7.0, -1.0)], 0x7FE8FF)
        self.persona(F.p(self.az.uniform(-3, 3), 0, 3.6), F.a + 180, str(self.az.choice(["pie", "senala"])), ropa=0xF4F6FA)

    def estacion_meteo(self, F):
        """A mast with its vane, its cups and its box of instruments, and its little dish."""
        F.tubo([(0, 0, 0), (0, 16, 0)], 0.35, 0xD8DCE2, 5)
        for x, z in ((2.4, 0), (-1.2, 2.1), (-1.2, -2.1)):
            F.tubo([(0, 15.4, 0), (x, 15.4, z)], 0.12, 0xD8DCE2, 3)
            F.M.bola(F.p(x, 15.4, z), 0.55, NEGRO, None, 5, 3)
        F.cara([(0, 13.2, 0), (3.4, 13.8, 0), (3.4, 12.6, 0)], 0xF2762E, 0.3)
        F.caja(0, 5, 0.6, 2.6, 3.2, 1.6, 0xF4F6FA, 0.6)
        for x in (-3, 3):
            F.tubo([(x, 0, 2.4), (0, 4, 0)], 0.15, 0x8C96A6, 3)
        self.torno(F.p(5, 0, 0)[0], F.p(5, 0, 0)[2], [(0.01, F.o[1] + 5.0, 0xD8DCE2), (2.4, F.o[1] + 6.2, 0xF4F6FA), (2.5, F.o[1] + 6.4, 0xF4F6FA)], 0xF4F6FA, 10, 0.5)
        F.tubo([(5, 0, 0), (5, 5.0, 0)], 0.3, 0x8C96A6, 4)

    def telescopio(self, F):
        for i in range(3):
            g = F.en(0, 0, 0, i * 120)
            g.tubo([(0, 0, 2.6), (0, 6.2, 0)], 0.2, 0x3A4252, 4)
        F.tubo([(0, 6.0, -2.4), (0, 8.2, 3.2)], [0.9, 1.1], 0xE6B13A, 8)
        F.tubo([(0, 6.3, -2.6), (0, 6.0, -3.4)], 0.35, NEGRO, 5)
        self.persona(F.p(0, 0, -5.2), F.a, "senala")

    def estanteria(self, F, ancho=12.0, alto=11.0):
        """Shelves full: the archive's volumes, boxes and rolls."""
        for x in (-ancho / 2, ancho / 2):
            F.caja(x, 0, 0, 0.5, alto, 2.6, 0xC8A070, 0.7)
        for y in np.arange(0.4, alto + 0.1, (alto - 0.4) / 4):
            F.caja(0, y, 0, ancho, 0.3, 2.6, 0xC8A070, 0.7)
        for j in range(4):
            y = 0.7 + j * (alto - 0.4) / 4
            x = -ancho / 2 + 0.6
            while x < ancho / 2 - 1.2:
                w = self.az.uniform(0.5, 1.1)
                F.caja(x + w / 2, y, 0, w, self.az.uniform(1.5, 2.2), 2.0, int(self.az.choice([0x1D3F7A, 0xC83428, 0x2FB86A, 0xE8C230, 0x8E5AD0, 0xF4EEE0, 0x13A6C8])), 0.6)
                x += w + 0.08
        self.persona(F.p(self.az.uniform(-3, 3), 0, 3.4), F.a + 180, "senala")

    def caballete(self, F):
        """An easel with its canvas, who paints it, a stool and the pots of colour."""
        for x in (-1.6, 1.6):
            F.tubo([(x, 0, 0.6), (0, 9, -0.6)], 0.2, 0x8A6A3A, 4)
        F.tubo([(0, 0, -2.6), (0, 9, -0.6)], 0.2, 0x8A6A3A, 4)
        t = [0x3A9AE0, 0xF6D23A, 0xE8506A, 0x7DBE22]
        F.cara([(-2.6, 3.4, 0.5), (2.6, 3.4, 0.5), (2.6, 8.0, -0.3), (-2.6, 8.0, -0.3)], 0xF4EEE0, 0.3)
        for i in range(4):
            x, y = self.az.uniform(-1.8, 1.8), self.az.uniform(4.2, 7.2)
            F.cara([(x - 0.7, y - 0.5, 0.36 - (y - 3.4) * 0.174), (x + 0.7, y - 0.4, 0.36 - (y - 3.4) * 0.174), (x + 0.5, y + 0.6, 0.2 - (y - 3.4) * 0.174), (x - 0.5, y + 0.5, 0.2 - (y - 3.4) * 0.174)], t[i], 0.0)
        self.persona(F.p(0.6, 0, 4.4), F.a + 180, "senala")
        for i in range(3):
            F.M.bola(F.p(3.4 + i * 1.1, 0.5, 2), 0.5, t[i], None, 5, 3, 0.4)

    def juegos(self, F):
        """The nursery's games: a slide, a sand box, balls, and children (1,1 m) with who looks after them."""
        F.caja(-4, 0, 0, 3, 5.4, 3, 0xF6D23A, 0.6)
        self.malla([[F.p(-2.5, 5.4, z), F.p(1.5, 2.6, z), F.p(4.6, 0.3, z)] for z in (-1.2, 1.2)], 0xE8506A, 0.5, False)
        for z in (-1.3, 1.3):
            F.tubo([(-2.5, 6.4, z), (4.6, 1.2, z)], 0.15, 0x3A9AE0, 3)
        for i in range(4):
            F.tubo([(-5.6, i * 1.3 + 0.6, -1.2), (-5.6, i * 1.3 + 0.6, 1.2)], 0.12, 0x3A9AE0, 3)
        F.caja(5, 0, -6, 7, 0.8, 6, 0xC8A070, 0.6)
        F.caja(5, 0.8, -6, 6.2, 0.1, 5.2, 0xF2E0A8, 0.4)
        for i in range(4):
            F.M.bola(F.p(-3 + i * 1.6, 0.7, 5 + (i % 2)), 0.7, [0xE8506A, 0x3A9AE0, 0x7DBE22, 0xF6D23A][i], None, 6, 4, 0.5)
        for x, z, pose in ((5, -6, "loto"), (-2.5, 5.9, "pie"), (1, 5, "corre"), (6, 1, "anda")):
            self.persona(F.p(x, 5.5 if pose == "pie" else 0.9 if pose == "loto" else 0, z), F.a + self.az.uniform(-90, 90), pose, 0.62 * H)
        self.persona(F.p(-8, 0, -4), F.a + 60, "pie")

    def hidroponia(self, F):
        """A rack of trays under its lamps: three shelves of leaves at three ages, its pipe and its tank."""
        for x in (-6, 6):
            for z in (-1.6, 1.6):
                F.caja(x, 0, z, 0.4, 12.4, 0.4, 0xD8DCE2, 0.7)
        for j, y in enumerate((1.6, 5.2, 8.8)):
            F.caja(0, y, 0, 12.4, 0.7, 3.6, 0xF4F6FA, 0.6)
            F.cara([(-6, y + 2.9, -1.2), (6, y + 2.9, -1.2), (6, y + 2.9, 1.2), (-6, y + 2.9, 1.2)], 0xF0A0FF if j % 2 else 0xFFF0C0, 0.0)
            for i in range(6):
                self._mudo += 1
                self.mata(F.p(-5 + i * 2, y + 0.7, self.az.uniform(-0.5, 0.5)), 0.9 + 0.35 * j, [0x7DBE22, 0x5AA01C, 0xA6D22E, 0xC83C6A][: 3 + (j == 2)], 3)
                self._mudo -= 1
        F.tubo([(-6.6, 0.4, 0), (-6.6, 11, 0), (6.6, 11, 0)], 0.25, 0x3A9AE0, 4)
        F.caja(-8.6, 0, 0, 2.6, 3.6, 2.6, 0x3A9AE0, 0.6)
        if self.az.random() < 0.7:
            self.persona(F.p(self.az.uniform(-4, 4), 0, 3.8), F.a + 180, "senala", ropa=0x2FB86A)

    def torre_cultivo(self, F):
        """Three towers of leaves that grow in the air, and their crates of harvest."""
        for x in (-4, 0, 4):
            F.tubo([(x, 0, 0), (x, 11, 0)], 0.7, 0xF4F6FA, 6)
            for j in range(6):
                for k in range(3):
                    t = k * 2.09 + j * 0.9
                    self.hoja(F.p(x, 1.6 + j * 1.6, 0), V(math.sin(t), 0.45, math.cos(t)), 2.0, 1.3, 0x4E8F1C, 0x9ED23A, 0.3)
            F.M.bola(F.p(x, 11.4, 0), 0.8, 0x3A9AE0, 0xBFEFFF, 6, 4, 0.3)
        self.cajones(F.en(0, 0, 4.6))

    def cajones(self, F):
        """Crates of harvest: tomatoes, greens, roots; one being carried."""
        for i, (x, y, c) in enumerate(((-3.2, 0, 0xE8506A), (0, 0, 0x7DBE22), (3.2, 0, 0xF2A03A), (-1.6, 2.0, 0xF6D23A))):
            F.caja(x, y, 0, 3, 2.0, 2.2, 0xC8A070, 0.7)
            for k in range(5):
                F.M.bola(F.p(x - 1 + k * 0.5, y + 2.1, (k % 2) * 0.7 - 0.35), 0.45, c, None, 5, 3, 0.4)
        self.persona(F.p(6.4, 0, 0.6), F.a - 90, "muerto", ropa=0x2FB86A)
        F.caja(5.2, 0.27 * H, 0.6, 2.6, 1.6, 2.0, 0xC8A070, 0.7)

    def mesa_holo(self, F):
        """The table of coordination: its ring of light, the sanctuary's map floating over it, and who stands round it."""
        self.torno(F.o[0], F.o[2], [(3.6, F.o[1]), (3.0, F.o[1] + 3.6), (5.6, F.o[1] + 4.2), (5.6, F.o[1] + 4.6), (0.01, F.o[1] + 4.6)], 0x3A4252, 12, 0.6)
        self.torno(F.o[0], F.o[2], [(4.4, F.o[1] + 4.66, 0x7FE8FF), (5.2, F.o[1] + 4.66, 0x7FE8FF)], 0x7FE8FF, 16, 0.0)
        F.M.vidrio.bola(F.p(0, 8.0, 0), 2.6, 0x7FE8FF, 0xE8FFFF, 10, 6, 0.0)
        for i in range(5):  # the six buildings and the colossal, as points of light
            t = i * 1.26
            F.M.bola(F.p(math.sin(t) * 1.5, 7.2 + (i % 3) * 0.6, math.cos(t) * 1.5), 0.3, [0xFFC247, 0x7DE08A, 0xF2762E, 0xE0468C, 0xFFFFFF][i], None, 4, 3, 0.0)
        for i in range(4):
            g = F.en(0, 0, 0, i * 90 + 30)
            self.persona(g.p(0, 0, -8.4), g.a, str(self.az.choice(["pie", "senala"])))

    def banco_taller(self, F):
        """The workshop's bench: its vice, its tools on the wall, a lamp, what is being mended, and who mends it."""
        F.caja(0, 0, 0, 13, 4.2, 4, 0x8A6A3A, 0.7)
        F.caja(0, 4.2, 0, 13.6, 0.4, 4.4, 0xC8A070, 0.5)
        F.caja(0, 4.6, -2.0, 13, 6, 0.3, 0x3A4252, 0.6)
        for i in range(7):
            x = -5.4 + i * 1.8
            F.tubo([(x, 9.6, -1.8), (x, 9.6 - 2.2 - (i % 3) * 0.7, -1.8)], 0.16, [0xD8DCE2, 0xF2762E, 0xE8C230][i % 3], 4)
            F.caja(x, 9.5, -1.8, 0.9, 0.6, 0.3, 0xD8DCE2, 0.5)
        F.caja(-4.6, 4.6, 1.2, 1.6, 1.2, 1.4, 0x2A6FD0, 0.6)
        F.M.bola(F.p(2, 5.6, 0.4), (1.6, 1.0, 1.2), 0xD8DCE2, 0xF4F6FA, 7, 4, 0.5)
        F.tubo([(5.6, 4.6, -1.2), (5.6, 8, -1.2), (4.2, 8.6, 0)], 0.15, NEGRO, 4)
        F.M.bola(F.p(4.2, 8.4, 0), 0.6, 0xFFE9A8, 0xFFFFFF, 5, 3, 0.0)
        self.persona(F.p(1, 0, 3.8), F.a + 180, "senala", ropa=0xF2762E)

    CATALOGO = {
        "ciencias": ("mesa_lab", "estacion_meteo", "mesa_lab", "telescopio", "estanteria", "mesa_redonda", "maceta"),
        "cultivo": ("hidroponia", "torre_cultivo", "cajones", "hidroponia", "banco", "maceta"),
        "convivencia": ("mesa_redonda", "caballete", "juegos", "sofa", "mesa_redonda", "banco", "hamaca"),
        "maestro": ("mesa_holo", "estanteria", "banco_taller", "mesa_redonda", "sofa", "banco"),
        "residencias": ("sofa", "tumbona", "mesa_redonda", "hamaca", "maceta", "sofa", "banco"),
    }

    def amuebla(self, que, por_terraza=5, radio=9.0):
        """Puts on each terrace, where the plate leaves room, what the building's sheets list, in turns: each set of people's size,
        and as many more as the terrace is larger (not more than a phone draws)."""
        n = 0
        radio = radio * self.e * 1.25
        por_terraza = min(14, round(por_terraza * self.k ** 1.3))
        for a, y, reach, w, r0, punta in self.terrazas:
            d, l = dirs(a)
            e = w * punta
            libres = []
            for r in np.arange(max(r0, 50) + radio, reach - radio * 0.6, radio * 1.45):
                for q in np.arange(-w + radio, w - radio + 0.1, radio * 1.45):
                    # inside the round end, too
                    if r > reach - e and ((r - (reach - e)) / max(1e-6, e - radio * 0.6)) ** 2 + (q / max(1e-6, w - radio * 0.6)) ** 2 > 1:
                        continue
                    p = d * r + l * q + UP * y
                    if any(abs(oy - y) < 44 and oy > y - 6 and math.hypot(ox - p[0], oz - p[2]) < orr + radio * 0.85 for ox, oy, oz, orr in self.ocupado):
                        continue
                    libres.append((abs(q), r, p))
            # along the edges first (the middle is the way through), far from each other
            puestos = []
            for _, r, p in sorted(libres, key=lambda t: (-t[0], t[1])):
                if len(puestos) >= por_terraza:
                    break
                if all(np.linalg.norm(p - o) > radio * 2.1 * max(1.0, self.ralo) for o in puestos):
                    puestos.append(p)
            for p in puestos:
                cosa = self.CATALOGO[que][n % len(self.CATALOGO[que])]
                n += 1
                # facing the way through
                giro = a + (90 if (p - d * (p @ d)) @ l > 0 else -90) + 180
                self._mudo += 1
                getattr(self, cosa)(Marco(self, p, giro))
                self._mudo -= 1
                self.ocupado.append((float(p[0]), float(p[1]), float(p[2]), radio))
        return n

    def acaba(self):
        if self.extra:
            self.extra(self)
        super().acaba()  # (in metres at the plates' common 0,2 m a pixel; and now as many times larger as its trunk asks)
        for m in (self, self.tela, self.vidrio, self.mini):
            if m:
                m.v = [v * self.k for v in m.v]
        self.sitios = [(p * self.k, h * self.k, w * self.k) for p, h, w in self.sitios]
        return self

    extra = None


def _de_su_talla(f):
    def g(self, F, *a, **k):
        with self.real(F.o):
            return f(self, F, *a, **k)

    g.__name__, g.__doc__ = f.__name__, f.__doc__
    return g


# (Every piece of `Lujo` that stands at a `Marco`, `F`: a bench, a machine, a room's set.)
for _n, _f in list(vars(Lujo).items()):
    if callable(_f) and not _n.startswith("_") and _f.__code__.co_varnames[:2] == ("self", "F"):
        setattr(Lujo, _n, _de_su_talla(_f))


# ── What each building adds to its plate's shape ──────────────────────────────────────────────────────────────────────
def circulo(r, n=32):
    return [(math.sin(i / n * TAU) * r, math.cos(i / n * TAU) * r) for i in range(n)]


@al_aire
def muelle(M, a, r, casco, y, ancho=14.0):
    """The way aboard, of people's size: a pontoon on the water; over it, a tower of stairs that goes up outside the hull
    (`casco`: its widest) in flights that turn back at each landing; and a gangway from its head to the deck (`r`: its edge).
    `r`, `casco` and `y`, in the plate's pixels; the rest, at 0,2 m a pixel from the deck's edge, shrunk about it."""
    k, e = M.k, M.e
    O = dirs(a)[0] * (r - 3)
    F = Marco(M, O, a)
    Y = y * k  # the deck's height
    z0 = (casco + 5 - (r - 3)) * k  # the head of the stairs
    n = max(4, math.ceil((Y - 2.2) / 1.6))
    paso, tramo, carril, rellano = 2.4, 14, 8.0, 14.0
    L = tramo * paso
    alto = lambda i: Y - (Y - 2.2) * (i + 1) / n
    al_mundo = lambda q: O + (q - O) * e
    x_w, x_e = ancho / 2, ancho / 2 + L  # the flights run between them; a landing beyond each

    def piso(x_a, x_b, z_a, z_b, h, nombre="", **mas):
        M.suelos.append({"borde": [(float(q[0]), float(q[2])) for q in map(al_mundo, (F.p(x_a, 0, z_a), F.p(x_b, 0, z_a), F.p(x_b, 0, z_b), F.p(x_a, 0, z_b)))], "y": float(h * e), "nombre": nombre, **mas})

    def losa(x_a, x_b, z_a, z_b, h, tabla=0xC8A070):
        F.caja((x_a + x_b) / 2, h - 1.0, (z_a + z_b) / 2, x_b - x_a, 1.0, z_b - z_a, 0xE8ECF4, 0.6)
        F.cara([(x_a + 0.5, h + 0.03, z_a + 0.5), (x_a + 0.5, h + 0.03, z_b - 0.5), (x_b - 0.5, h + 0.03, z_b - 0.5), (x_b - 0.5, h + 0.03, z_a + 0.5)], tabla, 0.4)

    def baranda(pts):
        for t, g in ((5.4, 0.4), (2.8, 0.2)):
            F.tubo([(x, h + t, z) for x, h, z in pts], g, 0xD8DCE2 if t > 5 else 0x8C96A6, 4)
        for x, h, z in pts:
            F.tubo([(x, h, z), (x, h + 5.4, z)], 0.25, 0x8C96A6, 4)

    suelos = []  # (what is walked, noted while it is drawn)
    with M.real(O):
        # the gangway, from the deck's edge to the head of the tower
        losa(-ancho / 2, ancho / 2, 0, z0, Y)
        suelos.append((-ancho / 2, ancho / 2, 0, z0, Y + 0.03))
        for s_ in (-1, 1):
            baranda([(s_ * ancho / 2, Y, z) for z in np.linspace(4, z0, max(3, round(z0 / 9)))])
            F.tubo([(s_ * ancho * 0.4, Y - 1.2, z0 - 1), (s_ * ancho * 0.25, Y - 9 * k, z0 - 7 * k)], 0.6 * k ** 0.5, 0xAEB8C8, 4)
        # its head: the landing the gangway comes to
        losa(-x_w, x_w, z0, z0 + 2 * carril, Y)
        suelos.append((-x_w, x_w, z0, z0 + 2 * carril, Y + 0.03))
        baranda([(-x_w, Y, z0), (-x_w, Y, z0 + 2 * carril), (x_w, Y, z0 + 2 * carril)])
        # the flights: out along the hull, and back
        for i in range(n):
            f, j = divmod(i, tramo)
            za = z0 + (f % 2) * carril
            xa = x_w + j * paso if f % 2 == 0 else x_e - (j + 1) * paso
            h = alto(i)
            F.caja(xa + paso / 2, h - 1.0, za + carril / 2, paso + 0.3, 1.0, carril, 0xE8ECF4, 0.6)
            F.cara([(xa + (0.1 if f % 2 == 0 else paso - 0.7), h + 0.03, za), (xa + (0.7 if f % 2 == 0 else paso - 0.1), h + 0.03, za), (xa + (0.7 if f % 2 == 0 else paso - 0.1), h + 0.03, za + carril), (xa + (0.1 if f % 2 == 0 else paso - 0.7), h + 0.03, za + carril)], 0xFFC247)
            suelos.append((xa - 0.15, xa + paso + 0.15, za, za + carril, h))
            if j == tramo - 1 and i < n - 1:  # its landing, where it turns back
                xl = (x_e, x_e + rellano) if f % 2 == 0 else (-x_w, x_w)
                losa(xl[0], xl[1], z0, z0 + 2 * carril, h)
                suelos.append((xl[0], xl[1], z0, z0 + 2 * carril, h))
                xo = xl[1] if f % 2 == 0 else xl[0]
                baranda([(xo, h, z0), (xo, h, z0 + 2 * carril)])
        for f in range(math.ceil(n / tramo)):
            i0, i1 = f * tramo, min(n, (f + 1) * tramo)
            xa, xb = (x_w, x_w + (i1 - i0) * paso) if f % 2 == 0 else (x_e, x_e - (i1 - i0) * paso)
            ha, hb = (Y if f == 0 else alto(i0 - 1)), alto(i1 - 1)
            for z in (z0 + (f % 2) * carril, z0 + (f % 2) * carril + carril):
                if z in (z0, z0 + 2 * carril):  # (the rail between the two flights is one)
                    baranda([(xa + (xb - xa) * t, ha + (hb - ha) * t, z) for t in np.linspace(0, 1, 4)])
            F.tubo([(xa, ha - 1.4, z0 + (f % 2) * carril + carril / 2), (xb, hb - 1.4, z0 + (f % 2) * carril + carril / 2)], 0.9, 0xAEB8C8, 4)
        # the tower's legs, from the pontoon to its head
        for x in (-x_w, x_w, x_e, x_e + rellano):
            for z in (z0, z0 + 2 * carril):
                F.tubo([(x, 2, z), (x, Y - 1 if x <= x_w else alto(tramo - 1) - 1, z)], 0.7, 0xAEB8C8, 5)
        # the pontoon under it all, its piles and its lamps
        xa, xb, za, zb = -x_w - 6, x_e + rellano + 6, z0 - 3, z0 + 2 * carril + 12
        F.caja((xa + xb) / 2, -1.2, (za + zb) / 2, xb - xa + 2, 3.2, zb - za + 2, 0x8C96A6, 0.8)
        F.caja((xa + xb) / 2, 2.0, (za + zb) / 2, xb - xa, 0.2, zb - za, 0xC8A070, 0.5)
        for t in np.arange(xa + 2, xb, 3.6):
            F.cara([(t, 2.22, za), (t + 0.3, 2.22, za), (t + 0.3, 2.22, zb), (t, 2.22, zb)], 0x8A6A44, 0.4)
        for x in (xa + 1, xb - 1):
            for z in (za + 1, zb - 1):
                F.tubo([(x, -1, z), (x, 5.2, z)], 0.9, 0xF2762E, 6)
                F.bola(x, 5.6, z, 1.1, 0xFFE9A8, 0xFFFFFF, 6, 4, 0.0)
        M.grupo(F.p((xa + xb) / 2, 2.2, zb - 6), a + 180, 2, 5)
        # a boat moored to it
        B = F.en((xa + xb) / 2, 0, zb + 5, 90)
        M.malla([[B.p(-w, h, z), B.p(-w * 0.6, h - 2.2, z), B.p(w * 0.6, h - 2.2, z), B.p(w, h, z)] for z, w, h in ((-11, 2.4, 2.4), (-6, 3.6, 2.2), (2, 3.6, 2.2), (8, 2.6, 2.5), (12, 0.05, 3.2))], 0xF2762E, 0.7, False)
        B.caja(0, 0.6, -2, 5.6, 0.3, 14, 0xE8C48C, 0.5)
        B.caja(0, 0.9, -5, 4.4, 3.4, 4.6, 0xF4F6FA, 0.6)
        B.cara([(-1.9, 2.6, -2.66), (1.9, 2.6, -2.66), (1.9, 3.9, -2.66), (-1.9, 3.9, -2.66)], 0x7FD8FF)
    for q in suelos:
        piso(*q, "", paso=True)
    piso(xa, xb, za, zb, 2.2, "Muelle")


@al_aire
def cubierta(M, r, y, n=12, a0=0.0):
    """On the floating deck: its bollards and lamps round the edge, its hatches, its crates, and its ring to walk."""
    n = round(n * M.k)
    for i in range(n):
        d, l = dirs(a0 + (i + 0.5) / n * 360)
        p = d * (r - 4 * M.e) + UP * y
        with M.real(p):
            M.torno(p[0], p[2], [(1.3, y), (1.0, y + 2.4), (1.7, y + 3.0), (1.7, y + 3.6), (0.01, y + 3.8)], 0x3A4252, 8, 0.8)
        q = d * (r - 14 * M.e) + l * 9 + UP * y
        with M.real(q):
            M.tubo([q, q + UP * 9 * 2], [0.35], 0x8C96A6, 4, 1, 0.7)
            M.bola(q + UP * 9.6 * 2, 0.9, 0xFFE9A8, 0xFFFFFF, 6, 4, 0.0)
        h = d * (r - 26) - l * 12 + UP * y
        with M.real(h):
            M.caja(h, (7, 0.3, 7), 0x7C8696, rad(a0 + (i + 0.5) / n * 360), 0.6)
            M.tubo([h + UP * 0.5 - l * 2, h + UP * 1.4, h + UP * 0.5 + l * 2], [0.2], 0xF2762E, 3, 2, 0.5)
    M.suelos.append({"borde": circulo(r - 1, 40), "y": float(y), "nombre": "Cubierta"})


def extra_entrenamiento(M):
    cubierta(M, 152, 34, 12)
    muelle(M, 62, 152, 168, 34)
    muelle(M, 242, 152, 168, 34)
    # crates and drums by the doors, and people on the deck
    for a in (24, 156, 204, 336):
        F = Marco(M, dirs(a)[0] * 118 + UP * 34, a)
        with M.real(F.o):
            for i, (x, z, s) in enumerate(((0, 0, 5), (5.4, 0.6, 4.4), (2.2, 0.4, 3.6), (-7, 1, 5), (-6.6, 1.2, 4))):
                F.caja(x, 5 if i in (2, 4) else 0, z, s, s, s, [0xF2762E, 0x13A6C8, 0xE8C230, 0x13A6C8, 0xF2762E][i], 0.7)
            M.grupo(F.p(-14, 0, 8), a, 3, 6)
    # the glass roof of the ring is walked too, and the crown's rim
    M.suelos.append({"borde": circulo(120, 40), "y": 216.5, "nombre": "Mirador del anillo"})
    for s in M.suelos:
        if not s["nombre"] and abs(s["y"] - 152) < 0.1:
            s["nombre"] = "Anillo: pasillo y krill"
    # in the ring, benches and plants along the glass, a desk by each door, people walking
    m = round(18 * M.k)
    for i in range(m):
        a = (i + 0.5) * 360 / m
        if abs(((a + 90) % 180) - 90) < 28 or 22 < a < 62:
            continue
        F = Marco(M, dirs(a)[0] * (120 - 8 * M.e) + UP * 152, a + 180)
        if i % 3 == 0:
            M.banco(F, 9, M.az.random() < 0.7)
        elif i % 3 == 1:
            M.maceta(F, 2.4)
        else:
            M.grupo(F.p(0, 0, 8 * M.e), a, 2, 5)
    for a in (-66, 66, 114, 246):
        F = Marco(M, dirs(a)[0] * 90 + UP * 152, a)
        with M.real(F.o):
            F.caja(0, 0, 3, 12, 5, 2.4, 0xF4F6FA, 0.6)
            F.caja(0, 5, 3, 12.6, 0.3, 3, 0xE8C48C, 0.5)
            M.persona(F.p(0, 0, 0.6), a, "pie", ropa=0x13A6C8)


def extra_de(que, r, casco, y, muelles=(62, 242), ovalo=1.0):
    """What every floating tower adds: on its terraces, what its sheets list; its deck to walk, with bollards and lamps, and its two ways aboard."""
    def extra(M):
        n = M.amuebla(que)
        print(f"  {que}: {len(M.terrazas)} terrazas, {n} conjuntos", flush=True)
        cubierta(M, r * min(1.0, ovalo), y, 10)
        for a in muelles:
            muelle(M, a, r * min(1.0, ovalo), casco, y)
    return extra


#: Each building: rts_polo's function for its plate, what it adds, the plate's giants that are rooms to furnish, and whether its trunk is a cylinder of glass.
EXTRAS = {
    "polar-entrenamiento": (rts_polo.entrenamiento, extra_entrenamiento, 27, True),
    "polar-ciencias": (rts_polo.ciencias, extra_de("ciencias", 106, 129, 26, (90, 270), 0.94), None, False),
    "polar-cultivo": (rts_polo.cultivo, extra_de("cultivo", 105, 121, 33), None, False),
    "polar-convivencia": (rts_polo.convivencia, extra_de("convivencia", 107, 123, 33), None, False),
    "polar-maestro": (rts_polo.maestro, extra_de("maestro", 110, 125, 30), None, False),
    "polar-residencias": (rts_polo.residencias, extra_de("residencias", 108, 123, 31), None, False),
}


def construye(k):
    """A building of the plate's shape with the fine pieces: rts_polo's own function, run with `Lujo` in the place of `Polo`."""
    hace, extra, sala, aros = EXTRAS[k]
    viejo = rts_polo.Polo

    class Suyo(Lujo):
        pass

    Suyo.extra = staticmethod(extra) if extra else None
    Suyo.sala_alto = sala
    Suyo.aros = aros
    Suyo.que = k.split("-", 1)[1]
    Suyo._dentro = 0
    Suyo.metro = LUMEN_M / 2 / AGUA_LAMINA[k]
    Suyo.k = Suyo.metro / METRO
    Suyo.e = 1 / Suyo.k
    Suyo.ralo = max(1.0, Suyo.k / 1.6)
    rts_polo.Polo = Suyo
    terraza = rts_polo.terraza

    def con_nota(M, a, y, reach, w, grueso=7, baja=46, dentro=26, cama=True, *mas, **k):
        """rts_polo's terrace, and a note of where it is, to furnish it afterwards."""
        P = terraza(M, a, y, reach, w, grueso, baja, dentro, cama, *mas, **k)
        alto = k.get("alto", mas[4] if len(mas) > 4 else 9)
        M.terrazas.append((a, y + (alto if cama else 0), reach, w, k.get("r0", mas[2] if len(mas) > 2 else 20), k.get("punta", mas[5] if len(mas) > 5 else 1.0)))
        return P

    rts_polo.terraza = con_nota
    try:
        M = hace()
    finally:
        rts_polo.Polo, rts_polo.terraza = viejo, terraza
    assert abs(M.tronco[0] - AGUA_LAMINA[k]) < 0.01, f"{k}: el agua de su tronco mide {M.tronco[0]} px en su lámina, no {AGUA_LAMINA[k]}"
    return M


def medidas(M):
    """Its decks, in metres, for the walk (modules/polo/data/polares.ts): each one's height, its name if it has one, and its outline;
    its trunk of water (its narrowest radius: LUMEN_M / 2; from where to where), its height and how far its farthest piece is from its axis."""
    r, y0, y1 = M.tronco
    m = M.metro

    def al_eje(b):
        d = False
        for i in range(len(b)):
            (x0, z0), (x1, z1) = b[i], b[i - 1]
            if (z0 > 0) != (z1 > 0) and 0 < (x1 - x0) * (0 - z0) / (z1 - z0) + x0:
                d = not d
        return d

    # A deck round the axis is a ring: its hole, the trunk there (its water is as wide as its glass, and half a metre of wall).
    hueco = lambda s: {"hueco": round(M.radio_tronco(min(max(s["y"], y0), y1)) * m + 0.5, 2)} if y0 - 1 < s["y"] < y1 + 1 and al_eje(s["borde"]) else {}
    # The trunk's outer face (its water and half a metre of wall) at each height: where it widens (its foot, its crown), in steps.
    perfil = []
    for y in np.arange(y0, y1 + 1e-6, 2 / m):
        q = [round(float(y) * m, 2), round(max(M.radio_tronco(min(y + d, y1)) for d in (0, 1 / m, 2 / m)) * m + 0.5, 2)]
        if perfil and abs(perfil[-1][1] - q[1]) < 0.4:
            continue
        perfil.append(q)
    # How far from its axis its farthest piece is, in all and towards each ten degrees (from its front, +z, to its right, +x):
    # its banners and its solar leaves reach past its decks, high up.
    todo = np.concatenate([v[:, [0, 2]] for v in M.v])
    lejos = np.hypot(todo[:, 0], todo[:, 1])
    sector = (np.degrees(np.arctan2(todo[:, 0], todo[:, 1])) % 360 // 10).astype(int) % 36
    return {
        "alto": round(float(max(v[:, 1].max() for v in M.v)), 2),
        "radio": round(float(lejos.max()), 2),
        "sectores": [round(float(lejos[sector == i].max()), 1) if (sector == i).any() else 0 for i in range(36)],
        "tronco": {"r": round(r * m, 2), "y0": round(y0 * m, 2), "y1": round(y1 * m, 2), "perfil": perfil},
        "pisos": [{"y": round(s["y"] * m, 2), "nombre": s["nombre"], **({"paso": True} if s.get("paso") else {}), **hueco(s), "borde": [[round(x * m, 2), round(z * m, 2)] for x, z in s["borde"]]} for s in M.suelos],
    }


CABECERA = """// Written by tools/blender/polar_abierto.py with the models (public/modelos/polar): not by hand.
/** A deck of a polar building, in its own metres (x to its right, z to its front): its height, its name if it has one, its outline. `paso`: a step of its stairs. `hueco`: round the trunk, the radius of its hole (the trunk's water and wall go through it). */
export interface PisoMedido { readonly y: number; readonly nombre: string; readonly paso?: boolean; readonly hueco?: number; readonly borde: readonly (readonly [number, number])[] }
/** A polar building as modelled: its height, how far from its axis its farthest piece is (`radio`: its banners and its crown reach past its decks; `sectores`: towards each ten degrees, from its front, +z, to its right, +x), its trunk of water (narrowest radius, from where to where; `perfil`: from each height up, the radius of its wall's outer face) and its decks. */
export interface EdificioMedido { readonly alto: number; readonly radio?: number; readonly sectores?: readonly number[]; readonly tronco: { readonly r: number; readonly y0: number; readonly y1: number; readonly perfil?: readonly (readonly [number, number])[] }; readonly pisos: readonly PisoMedido[] }

export const MEDIDAS_POLARES: Readonly<Record<string, EdificioMedido>> = """


RUTA_PISOS = os.path.join(RAIZ, "src", "modules", "polo", "data", "polares-pisos.ts")


def guarda_todo(hechos):
    """Writes each model (`{id: (its mesh, its measures)}`) and the measures of all (those of the others stay)."""
    todos = json.loads(open(RUTA_PISOS).read().split(" = ", 1)[1].rstrip().rstrip(";")) if os.path.exists(RUTA_PISOS) else {}
    os.makedirs(os.path.join(RAIZ, "public", "modelos", "polar"), exist_ok=True)
    for k, (M, m) in hechos.items():
        todos[k] = m
        n, b, t = M.guarda(os.path.join(RAIZ, "public", "modelos", "polar", f"{k}.glb.gz"), k)
        print(f"{k}: {n} triángulos, {b // 1024} kB, {t[0]:.0f} × {t[1]:.0f} × {t[2]:.0f} m, {len(m['pisos'])} pisos", flush=True)
    with open(RUTA_PISOS, "w") as h:
        h.write(CABECERA + json.dumps(dict(sorted(todos.items())), separators=(",", ":"), ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    for k in [a for a in sys.argv[1:] if not a.startswith("-")] or list(EXTRAS):
        M = construye(k)
        guarda_todo({k: (M, medidas(M))})  # (the measures before `guarda`: in metres already, after `acaba`)
