# The furniture of a tree-building's rooms, set out again with room to walk (Berón 2026-12-27: «la regla del mínimo espacio
# entre elementos 3d», docs/design/reglas.md §2.15: three abreast, 2 m clear; and the rooms' inside «unido» to the outside).
#
# A room's builder draws its furniture where its sheet has it, for the sheet's small room. Here that mesh is taken apart
# into its pieces (a table with its chairs, a shelf with its jars, a bench) and each is set down again, whole and as large
# as drawn, on another floor: the room made wider, or the deck of the building where it belongs. The rules:
#   · a piece stands against the floor's edge or against another piece, or leaves PASO m to it: nothing in between;
#   · what stood against the wall stands against the edge, its back to it; what stood in the middle, about where it was;
#   · from every way in, a body 2 m wide reaches the others and stands before every piece; what does not fit is left out.
#
#   Notas(modulos): records what each builder adds while a room is furnished.   piezas(...)   acomodar(...)
import inspect
import math
import types

import numpy as np

from edificio_arbol import BLANDO
from kit_arbol import COLOR, Malla

PASO = 2.0  # clear between two things that do not touch, m
CUERPO = 0.88  # half the width of three abreast, less the cells' own error (their side is C, and the plan's, 0.2)
TOCA = 0.4  # nearer than this, two things stand together
C = 0.1  # the side of a cell of the floor's plan
GRANDE = 3.9  # a thing longer than this is several: its parts are looked at one by one
FAROL = 2.3  # how high a lamp stands on its post, clear of the heads
TAU = 2 * math.pi


class Notas:
    """While on, what each call from a room's builder adds to the mesh: a tree of runs of faces."""

    def __init__(self, *modulos, fuera=()):
        self.pila, self.raiz, self.modulos, self.fuera, self.viejas = [], None, modulos, set(fuera), []

    def __enter__(self):
        self.raiz = dict(f0=0, f1=0, hijos=[])
        self.pila = [self.raiz]
        abrir, cerrar = self._abrir, self._cerrar
        self._con, self._add = Malla.con, Malla.add
        con0, add0 = self._con, self._add

        class Con:
            def __init__(self, m, c):
                self.m, self.c = m, c

            def __enter__(self):
                abrir(self.m)
                return self.c.__enter__()

            def __exit__(self, *a):
                r = self.c.__exit__(*a)
                cerrar(self.m)
                return r

        def add(m, *a, **k):
            abrir(m)
            try:
                return add0(m, *a, **k)
            finally:
                cerrar(m)

        Malla.con, Malla.add = (lambda m, M: Con(m, con0(m, M))), add
        for mod in self.modulos:
            for k, f in list(vars(mod).items()):
                if not isinstance(f, types.FunctionType) or k in self.fuera or k.startswith("_"):
                    continue
                ps = list(inspect.signature(f).parameters)
                if ps and ps[0] == "m":
                    self.viejas.append((mod, k, f))
                    setattr(mod, k, self._envolver(f))
        return self

    def __exit__(self, *a):
        Malla.con, Malla.add = self._con, self._add
        for mod, k, f in self.viejas:
            setattr(mod, k, f)
        self.viejas = []

    def _envolver(self, f):
        def g(m, *a, **k):
            if not isinstance(m, Malla):
                return f(m, *a, **k)
            self._abrir(m)
            try:
                return f(m, *a, **k)
            finally:
                self._cerrar(m)
        g.__name__ = f.__name__
        return g

    def _abrir(self, m):
        n = dict(f0=len(m.f), f1=len(m.f), hijos=[])
        self.pila[-1]["hijos"].append(n)
        self.pila.append(n)

    def _cerrar(self, m):
        self.pila.pop()["f1"] = len(m.f)


def _muestra(m, f0, f1, paso=0.09, blando=False):
    """Points all over the faces f0 to f1 (not the leaves, unless there is nothing else)."""
    out = []
    for i in range(f0, f1):
        if m.mat[i] in BLANDO and not blando:
            continue
        q = [np.array(m.v[j]) for j in m.f[i]]
        for k in range(1, len(q) - 1):
            a, b, c = q[0], q[k], q[k + 1]
            n = int(min(80, max(1, math.ceil(max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)) / paso))))
            u, v = np.meshgrid(np.arange(n + 1) / n, np.arange(n + 1) / n)
            u, v = u[u + v <= 1 + 1e-6], v[u + v <= 1 + 1e-6]
            out.append(a + np.outer(u, b - a) + np.outer(v, c - a))
    return np.concatenate(out) if out else np.zeros((0, 3))


class Pieza:
    z = 0.0  # how much higher than drawn it is set down

    def __init__(self, tramos, pts):
        self.tramos, self.pts = tramos, pts  # runs of faces; points

    @property
    def caja(self):
        return self.pts.min(axis=0), self.pts.max(axis=0)


def piezas(m, notas, tramos=None, toca=0.1):
    """What a room is furnished with, piece by piece: the builders' calls, those longer than GRANDE by their parts, and
    then all that touches together again (a jar with its shelf, a chair with its table) while it is no larger than that.
    tramos: the runs of faces that are furniture (all of them, if None)."""
    atomos = []
    tramos = [(a, len(m.f) if b is None else b) for a, b in tramos] if tramos else [(0, len(m.f))]

    def ver(n):
        if n["f1"] <= n["f0"] or not any(a < n["f1"] and n["f0"] < b for a, b in tramos):
            return
        if not any(a <= n["f0"] and n["f1"] <= b for a, b in tramos):  # half shell, half furniture: its parts
            for h in n["hijos"]:
                ver(h)
            return
        pts = _muestra(m, n["f0"], n["f1"])
        if not len(pts):
            pts = _muestra(m, n["f0"], n["f1"], 0.4, True)
        if not len(pts):
            return
        d = pts.max(axis=0) - pts.min(axis=0)
        if max(d[0], d[1]) > GRANDE and n["hijos"]:
            for h in n["hijos"]:
                ver(h)
            return
        atomos.append(Pieza([(n["f0"], n["f1"])], pts))

    for n in notas.raiz["hijos"]:
        ver(n)
    # Together, whatever touches: cells of `toca`, each piece's own.
    n = len(atomos)
    padre = list(range(n))

    def raiz(a):
        while padre[a] != a:
            padre[a] = padre[padre[a]]
            a = padre[a]
        return a

    cajas = [list(a.caja) for a in atomos]
    vecinos = {}
    for i, a in enumerate(atomos):
        for c in {tuple(q) for q in np.floor(a.pts / toca).astype(int)}:
            vecinos.setdefault(c, set()).add(i)
    pares = {}
    for (x, y, z), s in vecinos.items():
        cerca = set(s)
        for dx, dy, dz in ((1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0), (1, -1, 0)):
            cerca |= vecinos.get((x + dx, y + dy, z + dz), set())
        cerca = sorted(cerca)
        for i in range(len(cerca)):
            for j in range(i):
                pares[(cerca[j], cerca[i])] = pares.get((cerca[j], cerca[i]), 0) + 1
    # what stands on something first, then the ones that touch the most
    for (i, j), _ in sorted(pares.items(), key=lambda q: (max(cajas[q[0][0]][0][2], cajas[q[0][1]][0][2]) <= 0.25, -q[1])):
        a, b = raiz(i), raiz(j)
        if a == b:
            continue
        lo, hi = np.minimum(cajas[a][0], cajas[b][0]), np.maximum(cajas[a][1], cajas[b][1])
        suelto = max(cajas[a][0][2], cajas[b][0][2]) > 0.25  # one of them hangs in the air alone: it goes with what holds it
        if max(hi[0] - lo[0], hi[1] - lo[1]) > (GRANDE * 1.35 if suelto else GRANDE):
            continue
        padre[b] = a
        cajas[a] = [lo, hi]
    grupos = {}
    for i in range(n):
        grupos.setdefault(raiz(i), []).append(i)
    return [Pieza([t for i in g for t in atomos[i].tramos], np.concatenate([atomos[i].pts for i in g])) for g in grupos.values()]


def edt(libre):
    """Each cell's distance to the nearest one that is not `libre`, m (0 there); far from any, a lot."""
    ny, nx = libre.shape
    g = np.where(libre, 1e4, 0.0)
    for i in range(1, nx):
        g[:, i] = np.minimum(g[:, i], g[:, i - 1] + 1)
    for i in range(nx - 2, -1, -1):
        g[:, i] = np.minimum(g[:, i], g[:, i + 1] + 1)
    k = np.arange(ny)
    d2 = (k[:, None] - k[None, :]) ** 2
    out = np.empty_like(g)
    g2 = g * g
    for i in range(nx):
        out[:, i] = np.sqrt((d2 + g2[:, i][None, :]).min(axis=1))
    return out * C


def _zona(pasa, semilla):
    """The cells of `pasa` joined to a seed cell."""
    v = np.zeros_like(pasa)
    if not pasa[semilla]:
        return v
    v[semilla] = True
    while True:
        w = v.copy()
        w[1:] |= v[:-1]
        w[:-1] |= v[1:]
        w[:, 1:] |= v[:, :-1]
        w[:, :-1] |= v[:, 1:]
        w &= pasa
        if (w == v).all():
            return v
        # (sweeps: a run at a time, not a cell)
        for _ in range(6):
            w[1:] |= w[:-1]
            w[:-1] |= w[1:]
            w[:, 1:] |= w[:, :-1]
            w[:, :-1] |= w[:, 1:]
            w &= pasa
        v = w


class Piso:
    """A floor to furnish: `libre(x, y)` true where one could stand (arrays), within R m of its middle; accesos: its ways
    in, points on it or by its edge."""

    def __init__(self, R, libre, accesos):
        self.R = R + 0.3
        self.n = math.ceil(2 * self.R / C)
        q = (np.arange(self.n) + 0.5) * C - self.R
        self.X, self.Y = np.meshgrid(q, q)
        self.libre = libre(self.X, self.Y)
        self.borde = edt(self.libre)
        self.puesto = np.zeros_like(self.libre)  # the furniture set down
        self.veda = np.zeros_like(self.libre)  # where none may go (a stair's foot, a way across)
        # The part three walk abreast in: the widest that hangs together; its ways in, where each is nearest to it.
        pasa = self.borde >= CUERPO
        queda, self.anda = pasa.copy(), np.zeros_like(pasa)
        while queda.sum() > self.anda.sum():
            z = _zona(queda, np.unravel_index(np.argmax(np.where(queda, self.borde, -1)), queda.shape))
            queda &= ~z
            if z.sum() > self.anda.sum():
                self.anda = z
        self.accesos = []
        for x, y in accesos:
            d = np.where(self.anda, np.hypot(self.X - x, self.Y - y), 1e9)
            c = np.unravel_index(np.argmin(d), d.shape)
            if d[c] < 4.2:
                self.accesos.append((x, y, c))
        self.lejos = np.full_like(self.borde, 99.0)

    def celdas(self, p):
        return np.floor((p[:, 1] + self.R) / C).astype(int), np.floor((p[:, 0] + self.R) / C).astype(int)

    def cabe(self, p, reserva=1.6):
        """Whether a piece whose plan is the points p can stand there; how near the edge and the rest it is."""
        j, i = self.celdas(p)
        if (i < 0).any() or (j < 0).any() or (i >= self.n).any() or (j >= self.n).any():
            return None
        a = self.borde[j, i].min()
        if a <= 0 or (TOCA < a < PASO) or self.veda[j, i].any():
            return None
        b = self.lejos[j, i].min()
        if b <= 0 or (TOCA < b < PASO):
            return None
        for x, y, _ in self.accesos:
            if np.hypot(p[:, 0] - x, p[:, 1] - y).min() < reserva:
                return None
        return a, b

    def poner(self, p):
        """Sets it down if everyone still gets everywhere; whether it did."""
        j, i = self.celdas(p)
        nuevo = self.puesto.copy()
        nuevo[j, i] = True
        lejos = edt(~nuevo)
        pasa = (self.borde >= CUERPO) & (lejos >= CUERPO)
        if self.accesos:
            z = _zona(pasa, self.accesos[0][2])
            if not all(z[a[2]] for a in self.accesos):
                return False
            if (pasa & self.anda & ~z).sum() * C * C > 1.5:  # a corner of the floor cut off from the rest
                return False
            # one gets to it, and to all that stood before; and no more than its own surroundings is lost
            if np.where(z, 1, 0).sum() < 0.12 * self.anda.sum():
                return False
            jz, iz = np.nonzero(z)
            for q in (*self.hechas, p):
                cx, cy = q[:, 0].mean(), q[:, 1].mean()
                k = np.hypot((iz + 0.5) * C - self.R - cx, (jz + 0.5) * C - self.R - cy)
                cerca = np.argsort(k)[:40]
                d = min(np.hypot(q[:, 0] - ((iz[c] + 0.5) * C - self.R), q[:, 1] - ((jz[c] + 0.5) * C - self.R)).min() for c in cerca[::8])
                if d > CUERPO + 0.7:
                    return False
        self.puesto, self.lejos = nuevo, lejos
        self.hechas.append(p)
        return True

    hechas = None
    recto = None  # the plan angle straight at the wall, for each angle from the middle (None: the same, a round floor)


def _planta(pts):
    """The plan of a piece between the floor and over one's head: its cells' middles, at C (and its rim alone, to try places fast)."""
    q = pts[(pts[:, 2] < 2.1) & (pts[:, 2] > 0.06)]
    if not len(q):
        return np.zeros((0, 2))
    c = np.unique(np.floor(q[:, :2] / C).astype(int), axis=0)
    return (c + 0.5) * C


def acomodar(m, ps, sala, piso, K=1.0, colgar=True, dice=print, nombre="", ancla=None, resto=False):
    """Sets the pieces ps of the mesh m down on `piso`. sala(x, y): in the sheet's room, how far a point is from the wall
    and the plan angle straight at the wall there. K: how many times wider this floor is than the sheet's room, for where
    each piece wants to be. colgar: whether what hangs high (a lamp, a wall's painting) goes along, or is left out (a deck
    has no walls to hang it from). resto: whether what is no piece
    (the shell) stays in the mesh. The mesh is changed; returns how many pieces stand and how many were left out, hanging ones and rugs included."""
    piso.hechas = []
    fuera, movidas = [], []
    pared, centro, altas, llanas = [], [], [], []
    for p in ps:
        lo, hi = p.caja
        cx, cy = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2
        p.c = np.array([cx, cy])
        if hi[2] < 0.13:
            llanas.append(p)
            continue
        if lo[2] > 0.3:
            altas.append(p)
            continue
        p.planta = _planta(p.pts)
        if not len(p.planta):
            altas.append(p)
            continue
        d = [sala(x, y) for x, y in p.planta[:: max(1, len(p.planta) // 60)]]
        cerca = min(d, key=lambda q: q[0])
        p.area = len(p.planta) * C * C
        if cerca[0] < 0.55:
            p.muro = sala(cx, cy)[1]
            pared.append(p)
        else:
            centro.append(p)

    def lugar(p, giro, x, y):
        c, s = math.cos(giro), math.sin(giro)
        q = p.planta - p.c
        return np.stack([q[:, 0] * c - q[:, 1] * s + x, q[:, 0] * s + q[:, 1] * c + y], axis=1)

    def denso(q):  # turned, its cells could leave gaps: a finer cloud
        h = C / 2
        return np.concatenate([q, q + [h, 0], q + [0, h], q + [h, h]])

    def intentar(p, cands):
        cands.sort(key=lambda c: c[0])
        ya = []
        for _, g, x, y in cands:
            if any(math.hypot(x - u, y - v) < 1.3 for u, v in ya):
                continue  # it did not fit a step from there
            if len(ya) > 12:
                break
            ya.append((x, y))
            if piso.poner(denso(lugar(p, g, x, y))):
                p.giro, p.x, p.y = g, x, y
                movidas.append(p)
                return True
        return False

    def del_borde(p):
        """Places along the floor's edge, its back to it, near the way it faced."""
        out = []
        a0 = math.atan2(p.c[1], p.c[0])
        for k in range(120):
            f = TAU * k / 120
            u = np.array([math.cos(f), math.sin(f)])
            giro = (piso.recto(f) if piso.recto else f) - p.muro
            # out along f until it no longer fits
            for r in np.arange(piso.R, 0.5, -0.1):
                q = lugar(p, giro, *(u * r))
                v = piso.cabe(q)
                if v is None:
                    continue
                if v[0] <= TOCA:
                    da = abs((f - a0 + math.pi) % TAU - math.pi)
                    out.append((da - (0.25 if v[1] <= TOCA else 0), giro, *(u * r)))
                break
        return out

    def del_medio(p):
        out = []
        for x in np.arange(-piso.R, piso.R, 0.4):
            for y in np.arange(-piso.R, piso.R, 0.4):
                if abs(x) > piso.R or not piso.anda[tuple(q[0] for q in piso.celdas(np.array([[x, y]])))]:
                    continue
                for g in (0.0, math.pi / 2):
                    q = lugar(p, g, x, y)
                    if piso.cabe(q):
                        out.append((math.hypot(x - p.c[0] * K, y - p.c[1] * K) + (1.0 if g else 0), g, x, y))
        return out

    orden = sorted(centro, key=lambda p: -p.area)[:1]  # the room's main thing first (its stage, its great table)
    orden += sorted(pared, key=lambda p: -p.area) + sorted((p for p in centro if p not in orden), key=lambda p: -p.area)
    for p in orden:  # what does not fit at the edge may stand free, and the other way round
        a, b = (del_borde, del_medio) if p in pared else (del_medio, del_borde)
        if p not in pared:
            p.muro = sala(*p.c)[1]
        if not intentar(p, a(p)) and not intentar(p, b(p)):
            fuera.append(p)

    # What stands on something goes with it (a pan on its counter, the board of a table told apart from its feet, the leaves of a pot).
    for p in [] if ancla else altas[:]:
        lo, hi = p.caja
        def encima(q):
            if q.caja[1][2] < lo[2] - (1.0 if lo[2] < 2.2 else 0.25) or q.caja[0][2] > lo[2]:
                return 0
            return int(((q.planta >= lo[:2]) & (q.planta <= hi[:2])).all(axis=1).sum())
        base = max((q for q in movidas if hasattr(q, "planta") and len(q.planta)), key=encima, default=None)
        if base is None or not encima(base):
            continue
        c, s = math.cos(base.giro), math.sin(base.giro)
        d = p.c - base.c
        p.giro, p.x, p.y = base.giro, d[0] * c - d[1] * s + base.x, d[0] * s + d[1] * c + base.y
        movidas.append(p)
        altas.remove(p)
    # A deck has no ceiling and no walls to hang things from, and nothing is left out (Berón 2026-12-27): leaves go with the
    # nearest piece; a lamp stands on a post of its own, at the back of the nearest piece that has none.
    postes, con_farol = [], set()
    for p in [] if ancla or colgar else altas[:]:
        lo, hi = p.caja
        lejos = lambda q: float(np.hypot(*(q.planta - p.c).T).min())
        cerca = sorted((q for q in movidas if len(getattr(q, "planta", ()))), key=lejos)
        if not cerca:
            continue
        if lo[2] < 2.05:
            base, d = cerca[0], p.c - cerca[0].c
        else:
            base = next((q for q in cerca if id(q) not in con_farol), cerca[0])
            con_farol.add(id(base))
            mundo = lugar(base, base.giro, base.x, base.y)
            d = base.planta[np.argmax(np.hypot(*mundo.T))] - base.c
            p.z = max(FAROL, base.caja[1][2] + 0.1) - lo[2]
            postes.append((p, p.z + lo[2]))
        c, s = math.cos(base.giro), math.sin(base.giro)
        p.giro, p.x, p.y = base.giro, d[0] * c - d[1] * s + base.x, d[0] * s + d[1] * c + base.y
        movidas.append(p)
        altas.remove(p)
    # A rug goes under what it lies under; what hangs, with the wall or the ceiling it hangs from, or not at all.
    for p in llanas + (altas if colgar else []):
        mejor = min(movidas, key=lambda q: np.hypot(*(q.c - p.c)), default=None)
        lo, hi = p.caja
        if p in llanas and mejor is not None and np.hypot(*(mejor.c - p.c)) < max(1.2, (hi[0] - lo[0]) / 2) and max(hi[0] - lo[0], hi[1] - lo[1]) < GRANDE:
            c, s = math.cos(mejor.giro), math.sin(mejor.giro)
            d = p.c - mejor.c
            p.giro, p.x, p.y = mejor.giro, d[0] * c - d[1] * s + mejor.x, d[0] * s + d[1] * c + mejor.y
            movidas.append(p)
        elif p in altas and ancla:
            p.giro, p.x, p.y = ancla(p.c[0], p.c[1])
            movidas.append(p)
        elif p in llanas:  # a rug under nothing: where it was
            p.giro, p.x, p.y = 0.0, p.c[0] * K, p.c[1] * K
            movidas.append(p)
        else:
            fuera.append(p)
    if not colgar:
        fuera += altas
    # The mesh: its faces' own corners moved, the left-out pieces' faces gone.
    quita = np.full(len(m.f), not resto)
    if not resto:
        for p in movidas:
            for f0, f1 in p.tramos:
                quita[f0:f1] = False
    vistos = set()
    for p in movidas:
        c, s = math.cos(p.giro), math.sin(p.giro)
        for f0, f1 in p.tramos:
            for v in {v for f in m.f[f0:f1] for v in f}:
                assert v not in vistos  # (each call adds its own corners)
                vistos.add(v)
                q = m.v[v]
                x, y = q.x - p.c[0], q.y - p.c[1]
                q.x, q.y, q.z = x * c - y * s + p.x, x * s + y * c + p.y, q.z + p.z
    for p in fuera:
        for f0, f1 in p.tramos:
            quita[f0:f1] = True
    quedan = [i for i in range(len(m.f)) if not quita[i]]
    for campo in ("f", "mat", "col", "uv", "liso", "fija", "nivel"):
        setattr(m, campo, [getattr(m, campo)[i] for i in quedan])
    for p, z in postes:
        r = 0.045
        esquinas = [(p.x + sx * r, p.y + sy * r, h) for h in (0.0, z + 0.03) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        m.add(esquinas, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4, 5, 6, 7)], COLOR, (0.36, 0.25, 0.16))
    suelo = [p for p in fuera if p not in altas and p not in llanas]
    dice("ACOMODA", nombre, f"{len(pared)} de pared, {len(centro)} del medio, {len(altas)} altas, {len(llanas)} alfombras; fuera {len(suelo)}:", " ".join(f"{p.area:.1f}m²" for p in suelo),
         "" if colgar else "; sin colgar: " + " ".join(f"{p.caja[1][0] - p.caja[0][0]:.1f}x{p.caja[1][1] - p.caja[0][1]:.1f} a {p.caja[0][2]:.1f} m" for p in fuera if p not in suelo), flush=True)
    return len(movidas), len(fuera)


def bits(m, R, celda, alto=(0.55, 1.55)):
    """The cells of a square of side 2R with something solid between knee and head, as a building's decks (base64)."""
    import base64
    from edificio_arbol import puntos_de
    pts = puntos_de([m], techo=3)
    pts = pts[(pts[:, 2] > alto[0]) & (pts[:, 2] < alto[1])]
    n = math.ceil(2 * R / celda)
    i, j = np.floor((pts[:, 0] + R) / celda).astype(int), np.floor((pts[:, 1] + R) / celda).astype(int)
    d = (i >= 0) & (i < n) & (j >= 0) & (j < n)
    g = np.zeros((n, n), np.uint8)
    g[j[d], i[d]] = 1
    return base64.b64encode(np.packbits(g.ravel()).tobytes()).decode()
