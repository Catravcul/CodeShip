"""Toolkit for the characters drawn on a design sheet (Kushal, Nevaeh, Doménica): clothes, hair and shoes built from
scratch over the fitted body, each piece a clean parametric surface with a picture painted for it.

The body's own faces are too coarse and too irregular to cut clothes out of them (edges in steps). Here every garment
is a grid of rays cast onto the body from outside (`torno`): its hem, neckline and opening are curves of the grid, and
its picture is painted in metres, because each texel knows the point of the garment it falls on (`Lienzo`).

Blender space: +Z up, the figure looks down -Y, its left is +X. Angles go from the front (0) towards its left.
"""
import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

TAU = 2 * math.pi
LADOS = ((1, "Left"), (-1, "Right"))


def suave(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def curva(tabla, x):
    """A smooth line through (x, y) pairs (monotone cubic, so it never overshoots a hem or a sole)."""
    xs, ys = (np.array(q, float) for q in zip(*tabla))
    x = np.clip(np.asarray(x, float), xs[0], xs[-1])
    h, d = np.diff(xs), np.diff(ys) / np.diff(xs)
    m = np.concatenate([[d[0]], np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / np.where(d[:-1] + d[1:] == 0, 1, d[:-1] + d[1:]), 0), [d[-1]]]) if len(d) > 1 else np.array([d[0], d[0]])
    i = np.clip(np.searchsorted(xs, x, "right") - 1, 0, len(h) - 1)
    t = (x - xs[i]) / h[i]
    return (2 * t**3 - 3 * t**2 + 1) * ys[i] + (t**3 - 2 * t**2 + t) * h[i] * m[i] + (-2 * t**3 + 3 * t**2) * ys[i + 1] + (t**3 - t**2) * h[i] * m[i + 1]


def ruido(w, h, nx, ny, seed):
    """Smooth noise in 0..1 (h × w), nx × ny lumps."""
    g = np.random.default_rng(seed).random((ny + 2, nx + 2)).astype(np.float32)
    x, y = np.linspace(0, nx, w, dtype=np.float32), np.linspace(0, ny, h, dtype=np.float32)
    ix, iy = np.minimum(x.astype(int), nx), np.minimum(y.astype(int), ny)
    fx, fy = x - ix, y - iy
    fx, fy = fx * fx * (3 - 2 * fx), (fy * fy * (3 - 2 * fy))[:, None]
    a = g[iy][:, ix] * (1 - fx) + g[iy][:, ix + 1] * fx
    b = g[iy + 1][:, ix] * (1 - fx) + g[iy + 1][:, ix + 1] * fx
    return a * (1 - fy) + b * fy


def rgb(h):
    return np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], np.float32)


def linea(pts, n):
    """n points evenly spread along a smooth curve through pts (Catmull-Rom)."""
    p = np.array(pts, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, 16, endpoint=False)[:, None]
        out.append(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t**2 + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t**3))
    out = np.vstack(out + [p[-2][None]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))])
    q = np.linspace(0, s[-1], n)
    return np.stack([np.interp(q, s, out[:, k]) for k in range(3)], 1)


def marcos(p, ref):
    """Along a line of points: its tangent, and the two directions across it (the first nearest to `ref`)."""
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12
    ref = np.broadcast_to(np.asarray(ref, float), p.shape)
    a = ref - (ref * t).sum(1)[:, None] * t
    a /= np.linalg.norm(a, axis=1)[:, None] + 1e-12
    return t, a, np.cross(t, a)


# ── The body under the clothes ──────────────────────────────────────────────────────────────────────────────────────
def otra_pierna(k):
    """The joints of the other leg: a trouser leg must not follow it."""
    s = "Right" if k > 0 else "Left"
    return ("Thigh" + s, "Shin" + s, "Foot" + s)


class Cuerpo:
    def __init__(self, body, pesos):
        self.obj, self.W = body, pesos
        self.co = np.array([tuple(v.co) for v in body.data.vertices])
        polys = [tuple(p.vertices) for p in body.data.polygons]
        W = pesos
        lado = {s: W[f"Shoulder{s}"] + W[f"Forearm{s}"] + W[f"Hand{s}"] for _, s in LADOS}
        arm = lado["Left"] + lado["Right"]
        cab = W["Head"]
        first = np.array([p[0] for p in polys])

        def bvh(mask):
            return BVHTree.FromPolygons([Vector(c) for c in self.co], [polys[i] for i in np.nonzero(mask[first])[0]])
        x, z = self.co[:, 0], self.co[:, 2]
        self.tronco = bvh((arm < 0.5) & (cab < 0.6) & (z > 0.60))
        self.brazo = {k: bvh(lado[s] > 0.25) for k, s in LADOS}
        self.pierna = {k: bvh((arm < 0.5) & (x * k > -0.002) & (z < 1.25)) for k, s in LADOS}
        self.cabeza = bvh((z > 1.44) & (np.abs(x) < 0.13))
        self.todo = bvh(np.ones(len(x), bool))
        self.eje_brazo = {k: self._eje(lado[s] > 0.6, 0.70, 1.42) for k, s in LADOS}
        self.eje_pierna = {k: self._eje((arm < 0.5) & (x * k > 0), 0.02, 0.84) for k, s in LADOS}
        self.kd = {}

    def _eje(self, mask, z0, z1):
        """The middle of a limb at each height."""
        c, zs, q = self.co[mask], [], []
        for z in np.arange(z0, z1 + 1e-6, 0.01):
            m = c[np.abs(c[:, 2] - z) < 0.012, :2]
            if len(m) > 3:
                zs.append(z), q.append((m.min(0) + m.max(0)) / 2)
        q = np.array(q)
        return lambda z: np.stack([np.interp(z, zs, q[:, 0]), np.interp(z, zs, q[:, 1])], -1)

    def pesos(self, pts, quita=(), n=8):
        """Skin weights for loose points: those of the body around them, without the joints in `quita`."""
        if quita not in self.kd:
            ok = np.nonzero(sum((self.W[j] for j in quita), np.zeros(len(self.co))) < 0.3)[0]
            kd = KDTree(len(ok))
            for i in ok:
                kd.insert(self.co[i], int(i))
            kd.balance()
            self.kd[quita] = kd
        kd, js = self.kd[quita], [j for j in self.W if j not in quita]
        tab = np.stack([self.W[j] for j in js], 1)
        out = np.zeros((len(pts), len(js)))
        for r, p in enumerate(pts):
            near = kd.find_n(p, n)
            w = np.array([1 / (d + 0.004) ** 2 for _, _, d in near])
            out[r] = (tab[[i for _, i, _ in near]] * w[:, None]).sum(0)
        out /= out.sum(1)[:, None] + 1e-9
        return js, out


def torno(bvh, eje, th, s, z0=9.0, tapa=0.24, plano=None, lejos=0.6):
    """Rays from outside onto the body, around a vertical axis: over z0 the ray tilts up, so that the surface closes
    over the shoulders. th and s (a height; above z0, the way over the shoulder) are arrays of one shape. Returns the
    origins, the directions and the distance to the body along them (misses filled from their neighbours).
    `plano`=side: nothing crosses the middle plane x=0 (each half of a pair of trousers)."""
    phi = np.clip((s - z0) / tapa, 0, 1) * math.radians(86)
    zc = np.minimum(s, z0)
    c = eje(zc) if callable(eje) else np.broadcast_to(np.array(eje, float), zc.shape + (2,))
    o = np.stack([c[..., 0], c[..., 1], zc], -1)
    d = np.stack([np.sin(th) * np.cos(phi), -np.cos(th) * np.cos(phi), np.sin(phi)], -1)
    r = np.full(th.shape, np.nan)
    for ix in np.ndindex(th.shape):
        q, v = Vector(o[ix]), Vector(d[ix])
        h = bvh.ray_cast(q + v * lejos, -v, lejos)
        if h[0] is not None:
            r[ix] = (h[0] - q).length
    for _ in range(200):
        bad = np.isnan(r)
        if not bad.any():
            break
        p = np.pad(r, 1, mode="edge")
        st = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]])
        cnt = (~np.isnan(st)).sum(0)
        r = np.where(bad & (cnt > 0), np.nansum(st, 0) / np.maximum(cnt, 1), r)
    if plano:
        lim = np.where(d[..., 0] * plano < -1e-6, o[..., 0] * plano / np.maximum(-d[..., 0] * plano, 1e-6), 9.0)
        r = np.minimum(r, lim)
    return o, d, np.nan_to_num(r, nan=0.05)


def bvh_rejilla(P, cerrado=True):
    """A garment as something to cast rays onto, for what goes over it."""
    nv, nu = P.shape[:2]
    f = [(r * nu + c, r * nu + (c + 1) % nu, (r + 1) * nu + (c + 1) % nu, (r + 1) * nu + c) for r in range(nv - 1) for c in range(nu if cerrado else nu - 1)]
    return BVHTree.FromPolygons([Vector(q) for q in P.reshape(-1, 3)], f)


def alisar(r, n=2, cerrado=False):
    """Cloth does not follow every hollow of the body."""
    for _ in range(n):
        p = np.pad(r, ((1, 1), (0, 0)), mode="edge")
        r = (p[:-2] + 2 * r + p[2:]) / 4
        p = np.pad(r, ((0, 0), (1, 1)), mode="wrap" if cerrado else "edge")
        r = (p[:, :-2] + 2 * r + p[:, 2:]) / 4
    return r


# ── Meshes ──────────────────────────────────────────────────────────────────────────────────────────────────────────
class Monton:
    """Pieces gathered into one mesh with one material (one draw call in the game)."""

    def __init__(self, nombre, caja=None):
        self.caja = caja                                               # (the part of the picture its plain pieces use)
        self.nombre, self.v, self.f, self.uv, self.w, self.n = nombre, [], [], [], [], 0

    def pon(self, v, f, uv, peso, crudo=False):
        """uv: per vertex, or per face corner (a list per face). peso: a joint, {joint: weight}, or ("piel", quita)."""
        v = np.asarray(v, float)
        por_vert = isinstance(uv, np.ndarray) and len(uv) == len(v)
        luv = [[tuple(uv[i]) for i in q] for q in f] if por_vert else list(uv)
        if self.caja and not crudo:
            a, b, c, d = self.caja
            luv = [[(a + (b - a) * p, c + (d - c) * q) for p, q in k] for k in luv]
        self.uv += luv
        self.f += [tuple(i + self.n for i in q) for q in f]
        self.v.append(v)
        self.w.append((self.n, len(v), {peso: 1.0} if isinstance(peso, str) else peso))
        self.n += len(v)

    def rejilla(self, P, peso, cerrado=False, quita=None, dentro=0.0, uv=None):
        """A grid of points (rows × columns): columns are u, rows are v. `quita` drops faces; `dentro` gives the cloth
        an inner side, that far in, joined along its border."""
        nv, nu = P.shape[:2]
        cols = nu if cerrado else nu - 1
        U, V = np.linspace(0, 1, cols + 1), np.linspace(0, 1, nv)
        if uv:
            U, V = uv[0] + (uv[1] - uv[0]) * U, uv[2] + (uv[3] - uv[2]) * V
        f, luv, borde = [], [], {}
        for r in range(nv - 1):
            for c in range(cols):
                if quita is not None and quita[r, c]:
                    continue
                c2 = (c + 1) % nu
                q = (r * nu + c, r * nu + c2, (r + 1) * nu + c2, (r + 1) * nu + c)
                k = ((U[c], V[r]), (U[c + 1], V[r]), (U[c + 1], V[r + 1]), (U[c], V[r + 1]))
                f.append(q), luv.append(k)
                if dentro:
                    for i in range(4):
                        a, b = q[i], q[(i + 1) % 4]
                        if (b, a) in borde:
                            del borde[(b, a)]
                        else:
                            borde[(a, b)] = (k[i], k[(i + 1) % 4])
        P2 = P.reshape(-1, 3)
        if not dentro:
            return self.pon(P2, f, luv, peso)
        du = np.roll(P, -1, 1) - np.roll(P, 1, 1) if cerrado else np.gradient(P, axis=1)
        nr = np.cross(du, np.gradient(P, axis=0))
        nr /= np.linalg.norm(nr, axis=-1, keepdims=True) + 1e-12
        if isinstance(peso, dict):                                     # (weights per point: the inner side has its own points)
            peso = {j: q if np.isscalar(q) else np.tile(np.asarray(q), 2) for j, q in peso.items()}
        n = len(P2)
        f2 = f + [tuple(i + n for i in q[::-1]) for q in f] + [(b, a, a + n, b + n) for a, b in borde]
        l2 = luv + [k[::-1] for k in luv] + [(kb, ka, ka, kb) for ka, kb in borde.values()]
        self.pon(np.vstack([P2, P2 - nr.reshape(-1, 3) * dentro]), f2, l2, peso)

    def tubo(self, pts, r, peso, m=8, ref=(0.31, 0.9, 0.2), plano=1.0, u=(0, 1), v=(0, 1), tapas=True, giro=None):
        """A tube along points; r a number or one per point; `plano` flattens it along the second axis; `giro` turns
        its section along the way."""
        p = np.asarray(pts, float)
        t, a, b = marcos(p, ref)
        r = np.broadcast_to(np.asarray(r, float), (len(p),))
        w = TAU * np.arange(m) / m
        g = np.zeros(len(p)) if giro is None else np.broadcast_to(giro, (len(p),))
        ca, sa = np.cos(w), np.sin(w) * plano
        A = a * np.cos(g)[:, None] + b * np.sin(g)[:, None]
        B = b * np.cos(g)[:, None] - a * np.sin(g)[:, None]
        V = p[:, None] + r[:, None, None] * (A[:, None] * ca[None, :, None] + B[:, None] * sa[None, :, None])
        tri = 1 - np.abs(np.arange(m) * 2 / m - 1)                    # (mirrored round the tube: no seam)
        uv = np.stack(np.broadcast_arrays(u[0] + (u[1] - u[0]) * tri[None], np.linspace(v[0], v[1], len(p))[:, None]), -1).reshape(-1, 2)
        f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(len(p) - 1) for j in range(m)]
        if tapas:
            f += [tuple(range(m))[::-1], tuple((len(p) - 1) * m + j for j in range(m))]
        self.pon(V.reshape(-1, 3), f, uv, peso)

    def aro(self, c, eje, R, r, peso, n=28, m=8, uv=((0, 1), (0, 1))):
        e = Vector(eje).normalized()
        a = e.orthogonal().normalized()
        b = e.cross(a)
        c = Vector(c)
        pts = [c + (a * math.cos(TAU * i / n) + b * math.sin(TAU * i / n)) * R for i in range(n)]
        v, f, uvs = [], [], []
        for i, p in enumerate(pts):
            d = (p - c).normalized()
            for j in range(m):
                v.append(tuple(p + (d * math.cos(TAU * j / m) + e * math.sin(TAU * j / m)) * r))
                uvs.append((uv[0][0] + (uv[0][1] - uv[0][0]) * j / m, uv[1][0] + (uv[1][1] - uv[1][0]) * abs(2 * i / n - 1)))
        for i in range(n):
            for j in range(m):
                f.append((i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m))
        self.pon(v, f, np.array(uvs), peso)

    def bola(self, c, r, peso, n=10, m=6, uv=(0.5, 0.5)):
        r = np.broadcast_to(np.asarray(r, float), (3,))
        v, f = [], []
        for i in range(m + 1):
            for j in range(n):
                a, b = math.pi * i / m, TAU * j / n
                v.append((c[0] + r[0] * math.sin(a) * math.cos(b), c[1] + r[1] * math.sin(a) * math.sin(b), c[2] + r[2] * math.cos(a)))
        for i in range(m):
            for j in range(n):
                f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
        self.pon(v, f, np.tile(np.array(uv, float), (len(v), 1)), peso)

    def disco(self, c, eje, arriba, r, h, peso, uv=(0, 1, 0, 1), n=32, bisel=0.12):
        """A medallion: both faces show the picture in the uv box."""
        e = Vector(eje).normalized()
        b = (Vector(arriba) - e * Vector(arriba).dot(e)).normalized()
        a = b.cross(e)
        c, v, uvs, f = Vector(c), [], [], []
        for sg in (1, -1):
            o = len(v)
            for k, hh in ((1.0, 0.0), (1 - bisel, h / 2)):
                for j in range(n):
                    w = TAU * j / n
                    v.append(tuple(c + (a * math.cos(w) + b * math.sin(w)) * r * k + e * hh * sg))
                    uvs.append((uv[0] + (uv[1] - uv[0]) * (0.5 + 0.5 * k * math.cos(w)), uv[2] + (uv[3] - uv[2]) * (0.5 + 0.5 * k * math.sin(w))))
            v.append(tuple(c + e * h / 2 * sg)), uvs.append(((uv[0] + uv[1]) / 2, (uv[2] + uv[3]) / 2))
            for j in range(n):
                q = (o + j, o + (j + 1) % n, o + n + (j + 1) % n, o + n + j)
                g = (o + n + j, o + n + (j + 1) % n, o + 2 * n)
                f += [q, g] if sg > 0 else [q[::-1], g[::-1]]
        self.pon(v, f, np.array(uvs), peso, crudo=True)

    def aparte(self, nombre, peso="Head"):
        """Its pieces that hang only from `peso`, taken out into a mesh of their own (the game keeps what is on the head
        when a uniform hides the clothes, and knows it by its name: uniforme-modelo.ts)."""
        otro, v, w, nuevo, n = Monton(nombre), [], [], {}, 0
        for (i0, k, p), q in zip(self.w, self.v):
            if p == {peso: 1.0}:
                nuevo.update((i0 + i, otro.n + i) for i in range(k))
                otro.v.append(q), otro.w.append((otro.n, k, p))
                otro.n += k
            else:
                nuevo.update((i0 + i, -1 - (n + i)) for i in range(k))
                v.append(q), w.append((n, k, p))
                n += k
        f, uv = [], []
        for c, t in zip(self.f, self.uv):
            i = [nuevo[a] for a in c]
            if i[0] >= 0:
                otro.f.append(tuple(i)), otro.uv.append(t)
            else:
                f.append(tuple(-1 - a for a in i)), uv.append(t)
        self.v, self.w, self.n, self.f, self.uv = v, w, n, f, uv
        return otro

    def objeto(self, cuerpo, mat, suave_=True):
        me = bpy.data.meshes.new(self.nombre)
        V = np.vstack(self.v)
        me.from_pydata([tuple(q) for q in V], [], self.f)
        uv = me.uv_layers.new(name="UVMap")
        uv.data.foreach_set("uv", np.array([c for q in self.uv for c in q], np.float32).ravel())
        me.update()
        if suave_:
            me.shade_smooth()
        o = bpy.data.objects.new(self.nombre, me)
        bpy.context.scene.collection.objects.link(o)
        me.materials.append(mat)
        for i0, n, w in self.w:
            if isinstance(w, dict):
                w = {j: np.full(n, q) if np.isscalar(q) else np.asarray(q) for j, q in w.items()}
            else:
                js, tab = cuerpo.pesos(V[i0:i0 + n], *w[1:])
                w = {j: tab[:, i] for i, j in enumerate(js)}
            if any(len(q) != n for q in w.values()) or (sum(w.values()) < 0.05).any():
                raise ValueError(f"{self.nombre}: puntos sin peso")      # (the exporter would hang them from a bone the game lacks)
            for j, q in w.items():
                g = o.vertex_groups.get(j) or o.vertex_groups.new(name=j)
                for i in np.nonzero(q > 0.02)[0]:
                    g.add([int(i0 + i)], float(q[i]), "REPLACE")
        return o


# ── Pictures ────────────────────────────────────────────────────────────────────────────────────────────────────────
class Lienzo:
    """A picture painted over a grid of points: X, Y, Z hold where each texel falls on the garment, in metres."""

    def __init__(self, w, h, color, P=None, cerrado=False):
        self.w, self.h = w, h
        self.c = np.empty((h, w, 3), np.float32)
        self.c[:] = rgb(color)
        self.a = np.ones((h, w), np.float32)
        self.U, self.V = np.meshgrid((np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h)
        if P is not None:
            if cerrado:
                P = np.concatenate([P, P[:, :1]], 1)
            self.X, self.Y, self.Z = (self.campo(P[..., k]) for k in range(3))

    def campo(self, g):
        """A value per grid point, spread over the texels."""
        nv, nu = g.shape
        x, y = self.U[0] * (nu - 1), self.V[:, 0] * (nv - 1)
        ix, iy = np.minimum(x.astype(int), nu - 2), np.minimum(y.astype(int), nv - 2)
        fx, fy = (x - ix), (y - iy)[:, None]
        g = np.asarray(g, float)
        a = g[iy][:, ix] * (1 - fx) + g[iy][:, ix + 1] * fx
        b = g[iy + 1][:, ix] * (1 - fx) + g[iy + 1][:, ix + 1] * fx
        return (a * (1 - fy) + b * fy).astype(np.float32)

    def tinta(self, m, color, alfa=1.0):
        m = np.clip(m * alfa, 0, 1)[..., None]
        self.c = self.c * (1 - m) + (rgb(color) if isinstance(color, int) else color) * m

    def dist(self, pts, A, B, donde=None, cerrado=False):
        """Distance from each texel (coordinates A, B) to a drawn line."""
        d = np.full(A.shape, 9.0, np.float32)
        pts = np.asarray(pts, np.float32)
        if cerrado:
            pts = np.vstack([pts, pts[:1]])
        lo, hi = pts.min(0) - 0.03, pts.max(0) + 0.03
        ok = (A > lo[0]) & (A < hi[0]) & (B > lo[1]) & (B < hi[1])
        if donde is not None:
            ok &= donde
        a, b = A[ok], B[ok]
        q = np.full(a.shape, 9.0, np.float32)
        for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
            dx, dy = x1 - x0, y1 - y0
            t = np.clip(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy + 1e-12), 0, 1)
            q = np.minimum(q, np.hypot(a - x0 - t * dx, b - y0 - t * dy))
        d[ok] = q
        return d

    def trazo(self, pts, ancho, color, A=None, B=None, donde=None, alfa=1.0, cerrado=False, borde=0.0007):
        A, B = (self.X if A is None else A), (self.Z if B is None else B)
        self.tinta(np.clip(0.5 - (self.dist(pts, A, B, donde, cerrado) - ancho / 2) / borde, 0, 1), color, alfa)

    def dentro(self, pts, A, B, donde=None):
        """Which texels fall inside a closed outline."""
        r = np.zeros(A.shape, bool)
        for (x0, y0), (x1, y1) in zip(pts, list(pts[1:]) + [pts[0]]):
            if y0 != y1:
                r ^= ((y0 > B) != (y1 > B)) & (A < (x1 - x0) * (B - y0) / (y1 - y0) + x0)
        return r if donde is None else r & donde

    def tela(self, fuerza=0.06, semilla=1, trama=0.02):
        """Wear and weave: broad stains and a fine grain."""
        n = 0.6 * ruido(self.w, self.h, 9, 7, semilla) + 0.4 * ruido(self.w, self.h, 31, 23, semilla + 1)
        g = np.random.default_rng(semilla + 2).random((self.h, self.w), np.float32)
        self.c *= (1 + fuerza * 2 * (n - 0.5) + trama * 2 * (g - 0.5))[..., None]

    def pliegues(self, disp, fuerza):
        """The hollows of the cloth's own folds, darker; its ridges, a touch lighter. `disp`: the grid's relief."""
        d = np.asarray(disp, float)
        lap = np.pad(d, 1, mode="edge")
        lap = lap[:-2, 1:-1] + lap[2:, 1:-1] + lap[1:-1, :-2] + lap[1:-1, 2:] - 4 * d
        s = lap / (np.abs(lap).std() * 2.5 + 1e-9)
        self.c *= np.clip(1 - fuerza * np.clip(self.campo(s), -0.45, 1.2), 0.3, 1.3)[..., None]

    def imagen(self, nombre):
        im = bpy.data.images.new(nombre, self.w, self.h, alpha=True)
        im.pixels.foreach_set(np.concatenate([np.clip(self.c, 0, 1), self.a[..., None]], -1).astype(np.float32).ravel())
        im.pack()
        return im


def material(nombre, lienzo=None, color=0xffffff, rough=0.85, metal=0.0, corte=False):
    """`corte`: the picture's alpha cuts the cloth (frayed edges, tears, fringes)."""
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]
    if lienzo is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = lienzo.imagen(nombre)
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
        if corte:
            t.extension = "EXTEND"                                     # (a cut hem must not blend with the opposite edge)
            g = nt.nodes.new("ShaderNodeMath")
            g.operation = "ROUND"
            nt.links.new(t.outputs["Alpha"], g.inputs[0])
            nt.links.new(g.outputs[0], b.inputs["Alpha"])
    else:
        c = rgb(color).astype(float)
        b.inputs["Base Color"].default_value = (*np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    mat.use_backface_culling = False
    return mat


def quitar_piel(body, tapada):
    """The skin the clothes hide is removed (`tapada`: a flag per vertex)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(tapada[v.index] for v in f.verts)], context="FACES")
    bm.to_mesh(body.data)
    bm.free()
    body.data.update()


# ── Pieces the three share ──────────────────────────────────────────────────────────────────────────────────────────
def lienzo_pelo(color, luz, seed=1, w=128, h=256):
    """Strands running along a lock: v goes from the root to the tip."""
    L = Lienzo(w, h, color)
    fino = np.random.default_rng(seed).random((1, w)).astype(np.float32)
    fino = 0.5 * fino + 0.3 * np.roll(fino, 1, 1) + 0.2 * np.roll(fino, 2, 1)
    s = 0.7 * fino + 0.3 * ruido(w, h, 24, 5, seed)
    L.tinta(suave(0.45, 0.95, s) * (0.45 + 0.55 * np.sin(np.pi * np.clip(L.V * 1.15, 0, 1))), luz, 0.75)
    L.c *= (0.72 + 0.5 * s)[..., None]
    return L


def lienzo_metal(color, medalla, seed=3, n=512):
    """Worn metal: its lower left quarter plain (`caja` of the Monton), its upper right quarter a medallion that
    medalla(L, x, y, r, a) engraves (x, y in -1..1)."""
    L = Lienzo(n, n, color)
    L.tela(.16, seed)
    x, y = (L.U - .75) * 4, (L.V - .75) * 4
    r, a = np.hypot(x, y), np.arctan2(y, x)
    osc = rgb(color) * .28
    for q, w in ((.95, .05), (.80, .025)):
        L.tinta(np.exp(-((r - q) / w) ** 2) * (r < 1.2), osc, .85)
        L.tinta(np.exp(-((r - q + .05) / .02) ** 2) * (r < 1.2), rgb(color) * 1.35, .6)
    medalla(L, x, y, r, a, osc)
    return L


def mechon(M, pts, ancho, grueso, fuera, peso="Head", n=14, punta=0.0, raiz=0.75, onda=(0.0, 1.0, 0.0), uv=(0, 1), m=6, pesos=None):
    """A lock of hair: a lens-shaped section along a curve, thinning to a tip. `fuera`: the way its flat side faces
    (a direction, or "eje": away from the middle of the head). onda=(metres, waves, phase)."""
    p = linea(pts, n)
    t = np.linspace(0, 1, n)
    if isinstance(fuera, str):
        ref = np.stack([p[:, 0], p[:, 1] + 0.012, np.full(n, 0.0)], 1)
        ref[:, 2] = np.clip(p[:, 2] - 1.70, 0, 1) * 1.5
    else:
        ref = np.broadcast_to(np.asarray(fuera, float), p.shape)
    _, fr, lado = marcos(p, ref)
    if onda[0]:
        k = onda[0] * np.sin(TAU * onda[1] * t + onda[2]) * suave(0, 0.35, t)
        p = p + lado * k[:, None] + fr * (0.5 * onda[0] * np.cos(TAU * onda[1] * t * 0.8 + onda[2]) * suave(0, 0.35, t))[:, None]
        _, fr, lado = marcos(p, ref)
    w = ancho * np.interp(t, [0, 0.25, 0.6, 1], [raiz, 1, 0.85, punta]) * (0.97 if punta else 1)
    g = grueso * np.interp(t, [0, 0.25, 0.7, 1], [raiz, 1, 0.8, punta])
    a = TAU * np.arange(m) / m
    V = p[:, None] + lado[:, None] * (w[:, None] / 2 * np.cos(a)[None])[..., None] + fr[:, None] * (g[:, None] / 2 * np.sin(a)[None])[..., None]
    uvs = np.stack(np.broadcast_arrays(uv[0] + (uv[1] - uv[0]) * (0.5 + 0.5 * np.cos(a))[None], (0.02 + 0.96 * t)[:, None]), -1).reshape(-1, 2)
    f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)]
    M.pon(V.reshape(-1, 3), f, uvs, pesos(p, m) if pesos else peso)


def cinta(pts, ancho, lado, n, m=9, pliegue=(0.0, 2.0, 0.0), curva_=0.0):
    """Hanging cloth along a path: a grid (n rows from the END up, so that v=1 is where it hangs from). `ancho`: a
    number or (t, metres) pairs; pliegue=(depth, folds across, phase)."""
    p = linea(pts, n)[::-1]
    t = np.linspace(1, 0, n)
    _, a, nr = marcos(p, lado)
    w = curva(ancho, t) if isinstance(ancho, (list, tuple)) else np.full(n, ancho)
    u = np.linspace(-0.5, 0.5, m)
    prof = pliegue[0] * np.cos(TAU * pliegue[1] * u[None] + pliegue[2] + 1.2 * np.sin(3 * t)[:, None]) + curva_ * (1 - (2 * u[None]) ** 2)
    P = p[:, None] + a[:, None] * (w[:, None] * u[None])[..., None] + nr[:, None] * prof[..., None]
    return P, prof


def borla(M, c, largo, r, peso, hilo=(0, 0.45), cabeza=(0.5, 1)):
    """A tassel hanging from c: a knot, a tied neck and a skirt of threads that opens."""
    x, y, z = c
    p = [(x, y, z + 0.004), (x, y, z - 0.10 * largo), (x, y, z - 0.20 * largo), (x, y, z - 0.26 * largo), (x, y, z - 0.32 * largo), (x, y, z - 0.6 * largo), (x, y, z - largo)]
    M.tubo(p[:4], [0.35 * r, 0.8 * r, 0.75 * r, 0.45 * r], peso, m=8, v=cabeza)
    M.tubo(p[3:], [0.45 * r, 0.75 * r, 0.95 * r, 1.08 * r], peso, m=10, v=hilo)


def zapato_corte(M, k, pie, tabla, ancho, nivel, peso, n=40, uv=None):
    """An upper made of level slices: tabla=[(height, back, front)] along the foot, ancho(height, 0..1 along) the half
    width. pie=(heel point, forward direction). Returns the grid (for painting it)."""
    (hx, hy), (fx, fy) = pie
    a = np.linspace(-math.pi, math.pi, n, endpoint=False)
    P = np.zeros((len(nivel), n, 3))
    for i, z in enumerate(nivel):
        b, f = curva([(q[0], q[1]) for q in tabla], z), curva([(q[0], q[2]) for q in tabla], z)
        c, l = (b + f) / 2, (f - b) / 2
        t = np.cos(a)                                                   # 1 at the toe, -1 at the heel
        y = c + l * np.sign(t) * np.abs(t) ** 0.92
        x = ancho(z, y) * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.80
        x = np.where(np.abs(np.sin(a)) < 1e-6, 0, x)
        P[i] = np.stack([hx + fx * y - fy * x * 1.0, hy + fy * y + fx * x * 1.0, np.full(n, z)], -1)
    return P


def tope(C, th, holgura, fuera, desde=1.30, hasta=1.60, z0=1.30, eje=(0, -.01), n=60, suaviza=3):
    """How far up each column of a garment goes before `fuera` (a test on points) says it has reached its edge."""
    s = np.linspace(desde, hasta, n)
    T, S = np.meshgrid(th, s)
    o, d, r = torno(C.tronco, eje, T, S, z0)
    q = fuera(o + d * (r + holgura)[..., None])
    out = s[np.where(q.any(0), q.argmax(0), n - 1)]
    for _ in range(suaviza):
        out = (np.roll(out, 1) + 2 * out + np.roll(out, -1)) / 4
    return out


def pestanas(M, C, eyes, grueso=.0016, ala=.010, sube=.45, peso="Head", sobre=False, pliegue=0, abajo=0):
    """The line of the upper lashes, laid on the very edge of the lid (where, looking from the front, the skin gives
    way to the eyeball), thickening outwards and leaving in a wing.
    pliegue: the crease of the upper lid, a fine line this far above it.
    abajo: the lashes of the lower lid too, a line this thick along its outer two thirds."""
    for e in eyes:
        c = np.array([tuple(e.matrix_world @ v.co) for v in e.data.vertices])
        cen = (c.min(0) + c.max(0)) / 2
        r, sg = (c.max(0) - c.min(0)).max() / 2, 1 if cen[0] > 0 else -1
        ojo = BVHTree.FromPolygons([Vector(q) for q in c], [tuple(p.vertices) for p in e.data.polygons])
        pts = []
        for x in np.linspace(-.92, .98, 24) * r:
            for z in np.linspace(.95, -.5, 60) * r:
                q = Vector((cen[0] + sg * x, cen[1] - .06, cen[2] + z))
                a, b = ojo.ray_cast(q, (0, 1, 0), .1)[0], C.todo.ray_cast(q, (0, 1, 0), .1)[0]
                if a is not None and (b is None or a.y < b.y):
                    pts.append((q.x, a.y - .0010, q.z + .0004))
                    break
        if len(pts) < 6:
            continue
        if abajo:
            inf = []
            for x in np.linspace(-.60, .96, 18) * r:
                for z in np.linspace(-.95, .5, 60) * r:
                    q = Vector((cen[0] + sg * x, cen[1] - .06, cen[2] + z))
                    a, b = ojo.ray_cast(q, (0, 1, 0), .1)[0], C.todo.ray_cast(q, (0, 1, 0), .1)[0]
                    if a is not None and (b is None or a.y < b.y):
                        inf.append((q.x, min(a.y, b.y if b is not None else a.y) - .0008, q.z - .0006))
                        break
            if len(inf) >= 6:
                q = linea(np.array(inf)[::2], 14)
                for _ in range(3):
                    q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
                M.tubo(q, abajo * np.interp(np.linspace(0, 1, len(q)), [0, .5, .9, 1], [.25, .8, 1, .3]), peso, m=5, ref=(0, 0, 1), plano=.8)
        p = linea(np.array(pts)[[0, *range(2, len(pts) - 2, 3), -1]], 20)
        for _ in range(3):
            p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
        if sobre:                                                          # (a thick line sits on the lid, not under it)
            for q in p:
                h = [C.todo.ray_cast(Vector((q[0], cen[1] - .06, q[2] + dz)), (0, 1, 0), .1)[0] for dz in (0, .0012, .0024)]
                q[1] = min([q[1]] + [v.y - .0004 for v in h if v is not None and abs(v.y - q[1]) < .008])
        fin = p[-1]
        w = np.array([fin + np.array([sg * ala * t, .55 * ala * t, sube * ala * t]) for t in np.linspace(.12, 1, 7)])
        if sobre:                                                          # (the wing laid on the skin, not through it)
            for q in w:
                h = [C.todo.ray_cast(Vector((q[0], cen[1] - .06, q[2] + dz)), (0, 1, 0), .1)[0] for dz in (-.0015, 0, .0015)]
                q[1] = min([v.y - .0006 for v in h if v is not None], default=q[1])
        if pliegue:
            q = p[1:-1] + np.array([0, 0, 1]) * (pliegue * np.sin(np.linspace(.18, .86, len(p) - 2) * math.pi) ** .6)[:, None]
            for v in q:
                h = C.todo.ray_cast(Vector((v[0], cen[1] - .06, v[2])), (0, 1, 0), .1)[0]
                v[1] = h.y - .0001 if h is not None else v[1]
            M.tubo(q, .0010 * np.sin(np.linspace(.06, .94, len(q)) * math.pi) ** .5, peso, m=5, ref=(0, 0, 1))
        p = np.vstack([p, w])
        t = np.concatenate([np.linspace(0, .82, len(p) - len(w)), np.linspace(.85, 1, len(w))])
        M.tubo(p, grueso * np.interp(t, [0, .3, .82, .9, 1], [.35, .8, 1.35, 1.1, .1]), peso, m=6, ref=(0, 0, 1), plano=.8)
