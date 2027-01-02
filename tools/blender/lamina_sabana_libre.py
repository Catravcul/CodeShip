"""The Savannah's two final bosses in their freed form (Berón, 2026-12-26), from his sheets: «Sabana, forma liberada», as
people of bark on the game's skeleton. NOT IN THE GAME since 2026-12-27: Berón asked for a more animal freed form, and they
are beasts now (wendigo_sabana.py, which takes this file's pieces: `astilla`, `losa`, `raiz`, `hoja`). Kept for those pieces
and as the record of the sheets read as people.

    python3 tools/blender/lamina_sabana_libre.py <human_base_meshes_bundle.blend> salida.glb [ella|el]      # pip install bpy scikit-image scipy
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/sabana<mujer|hombre>libre.glb

Their own bodies turned to bark: splinters over the limbs, cracks that glow, claws of root. She keeps her face, under a crown
of branches; he has a beaked mask, stone on his chest and a great tail. On the game's skeleton, like their human forms.
Blender space: x their left, -y front, z up; 1.78 m to the crown, arms down. (The game draws them 3.20 m tall.)
"""
import math
import sys

import bpy
import numpy as np

import esculpir as E
import lamina_sabana as S_
import lamina_sabana_el as H_
import lamina_wendigo as W
import personas_lamina as L
import ropa_lamina as R
from lamina_sabana import ORO, SX, cara_a, rasta
from ropa_lamina import ss

CORTEZA, HONDA, CLARA = (0x170b06, 0x54301b), (0x0d0705, 0x351d10), (0x28140a, 0x7c4c29)
PIEDRA = (0x171310, 0x4b433b, 0x968a7b)
MADERA = (0x100805, 0x3a2415, 0x8a6038)
VERDE = ((0x141c0b, 0x3f5524), (0x1c240e, 0x5f7232), (0x231f0d, 0x7b7236))
FILO = 0xffb45a                                                       # the splinters' lit edges
BRASA = 0xff9a34


# ── Pieces ─────────────────────────────────────────────────────────────────────────────────────────────────────────

# His freed build, over his human card (figura.py measures it too, for a uniform to fit him).
EL_LIBRE = dict(muscle=.007, robust=.002, waistIn=.20, raiz=None)

def astilla(C, n, ancho, tonos, r, m=5, grueso=.42, filo=.5, punta=.03, borde=FILO, rasgo=.34, quiebro=.55):
    """A splinter of bark along the points C, its outside towards n: two flat faces that meet in a sharp keel, torn edges,
    and on some of them a thin rim of light, as he draws them."""
    P, _ = E.curva(C, m)
    T, A, N = E.marcos(P, n)
    s = np.linspace(0, 1, m)
    w = ancho * np.interp(s, (0, .22, .5, .8, 1), (.50, 1, .92, .55, punta))
    a, b, e = E.rgb(tonos[0]), E.rgb(tonos[1]), E.rgb(borde)
    k = r.normal(0, quiebro, m) * ((s > 0) & (s < .95))                # it breaks its line, like wood and not like a feather
    P = P + A * (k * ancho)[:, None] + N * (np.roll(k, 1) * ancho * .35 * (s > .2))[:, None]
    lit, k1, k2 = r.random() < filo ** .5, r.uniform(.75, 1.25), r.uniform(.30, .62)
    q = r.uniform(-.35, .35)
    j = 1 - rasgo * r.random((m, 2)) * ((s > 0) & (s < .9))[:, None]
    luz = min(.30, .0054 / ancho)                                      # the rim is as thin on a wide blade as on a narrow one
    filas = [(-1, 0, 0), (q, 1, 0), (q, 1, 1)] + ([(1 - luz, luz, 1), (1 - luz, luz, 2)] if lit else []) + [(1, 0, 2 if lit else 1)]
    V = np.stack([P + A * (x * w * np.where(x < 0, j[:, 0], j[:, 1]) if abs(x) > .36 else x * w)[:, None] + N * ((h * grueso - (1 - h) * .10) * w)[:, None] for x, h, _ in filas], 1)
    tono = (a + (b - a) * k1, a + (b - a) * k2, e * r.uniform(.7, 1.3))
    K = np.array([tono[c] * np.array((.55 if x < -.5 else 1)) for x, h, c in filas])[None] * (1 + .30 * (r.random((m, 1, 1)) - .5))
    n_ = len(filas)
    pares = [(0, 1), (2, 3), (4, 5)] if lit else [(0, 1), (2, 3)]
    F = [(i * n_ + u, i * n_ + v, i * n_ + n_ + v, i * n_ + n_ + u) for i in range(m - 1) for u, v in pares]
    return V.reshape(-1, 3), F, K.reshape(-1, 3)


def facetas(V, caras, K):
    """Flat faces: every face with its own corners."""
    W_, F, C = [], [], []
    for c, k in zip(caras, K):
        F.append(tuple(range(len(W_), len(W_) + len(c))))
        W_ += [V[i] for i in c]
        C += [k] * len(c)
    return np.array(W_), F, C


def astillada(q, r, var=.38):
    """A carved piece with its faces left flat, each its own tone, like split wood; the edges that look up catch the light."""
    V, F, K = np.asarray(q[0], float), q[1], np.asarray(q[2], float)
    caras, C = [], []
    for c in F:
        c = tuple(c)
        n = np.cross(V[c[1]] - V[c[0]], V[c[2]] - V[c[0]])
        n = n / (np.linalg.norm(n) + 1e-12)
        k = 1 + var * (r.random() - .55)
        caras.append(c)
        C.append(K[list(c)].mean(0) * k * (1 + .35 * n[2]) + (E.rgb(FILO) * .28 if r.random() < .05 else 0))
    return facetas(V, caras, C)


def losa(p, G, a, h, r, tonos=PIEDRA, alto=.30, puntas=None):
    """A slab of stone or bark on the body: an uneven many-sided plate with bevelled edges and a broken top. G: right, out, up."""
    n = 7
    if puntas is None:
        t = 2 * math.pi * (np.arange(n) + r.uniform(-.28, .28, n)) / n
        puntas = np.c_[np.cos(t), np.sin(t)] * r.uniform(.82, 1.08, (n, 1))
    puntas = np.asarray(puntas, float)
    n, e = len(puntas), min(a, h)
    fuera = np.c_[puntas[:, 0] * a, np.full(n, -.004), puntas[:, 1] * h]
    dentro = np.c_[puntas[:, 0] * a * .74, e * alto * r.uniform(.65, 1.15, n), puntas[:, 1] * h * .78]
    c = np.array([[r.uniform(-.2, .2) * a, e * alto * 1.35, r.uniform(-.2, .2) * h]])
    V = np.asarray(p) + np.concatenate([fuera, dentro, c]) @ np.asarray(G).T
    o, m, l = (E.rgb(q) for q in tonos)
    caras, K = [], []
    for i in range(n):
        k = (i + 1) % n
        caras += [(i, k, n + k, n + i), (n + i, n + k, 2 * n)]
        K += [l * r.uniform(.35, .75) if puntas[i, 1] + puntas[k, 1] > .2 else o * r.uniform(.8, 1.5), m * r.uniform(.45, 1.05)]
    return facetas(V, caras, K)


def roca(c, e, r, tonos=(0x0f0c0a, 0x3a322b, 0x8d8073)):
    """A loose stone: broken faces."""
    from scipy.spatial import ConvexHull
    V = r.normal(size=(13, 3))
    V = V / np.linalg.norm(V, axis=1)[:, None] * r.uniform(.8, 1.1, (13, 1)) * np.array((.85, .8, 1.15)) * e
    H = ConvexHull(V)
    o, m, l = (E.rgb(q) for q in tonos)
    caras, K = [], []
    for t in H.simplices:
        n = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]])
        t = list(t) if n @ V[t].mean(0) > 0 else [t[0], t[2], t[1]]
        n = n * np.sign(n @ V[t].mean(0)) / np.linalg.norm(n)
        caras.append(tuple(t))
        K.append((m if n[2] > -.1 else o) * r.uniform(.5, 1.2) + l * .35 * max(n[2], 0))
    return facetas(V + c, caras, K)


def abanico(P, w, r, p, G, hojas, tonos=((0x3a1d0a, 0x9a6730), (0x4a2810, 0xb98042)), borde=0xffd793):
    """A plate of carved, gilded wood: blades from one root, (x, z of the tip, half width, lift, bend). G: right, out, up."""
    G = np.asarray(G, float)
    for i, (x, z, a, f, c) in enumerate(hojas):
        q = [np.array(p) + G @ np.array(v, float) for v in ((x * .02, f * .4, z * .02), (x * .5 + c * z, f, z * .5 - c * x), (x, f * .5, z))]
        P.pon(astilla(q, G[:, 1], a, tonos[i % 2], r, 7, .45, 1, .02, borde, quiebro=0), w)
        P.pon(astilla([v + (0, 0, 0) for v in q[::1]], -G[:, 1], a * .98, tonos[0], r, 7, .10, 0, .02, quiebro=0), w)


def raiz(C, r0, r, tonos=CLARA, m=12, lados=5, punta=.06, nudos=.18):
    """A root or a branch along the points C: knotted, to a point, lighter on its ridge."""
    P, _ = E.curva(C, m)
    T, A, N = E.marcos(P, (.2, -1, .3))
    s, f = np.linspace(0, 1, m), r.uniform(0, 6)
    a, b = E.rgb(tonos[0]), E.rgb(tonos[1])
    V, K = [], []
    for i in range(m):
        g = r0 * (1 - (1 - punta) * s[i] ** 1.25) * (1 + nudos * math.sin(i * 1.9 + f)) * (.15 if i == 0 else 1)
        for j in range(lados):
            t = 2 * math.pi * j / lados + .35 * i
            V.append(P[i] + (A[i] * math.cos(t) + N[i] * math.sin(t)) * g * (1 + .18 * (j % 2)))
            K.append((a + (b - a) * (.25 + .75 * (j % 2)) * (.6 + .5 * s[i])) * r.uniform(.75, 1.25))
    F = [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for i in range(m - 1) for j in range(lados)]
    return V, F, K


def rama(P, p, v, l, g, r, w, tonos=CLARA):
    """A crooked bough from p along v, with two twigs."""
    v = np.asarray(v, float)
    c = [p + v * l * k + r.normal(0, l * .055, 3) * (k > 0) + (0, 0, .10 * l * math.sin(k * 3)) for k in (0, .3, .55, .8, 1)]
    P.pon(raiz(c, g, r, tonos, 11, 5, .10, .25), w)
    for k in (1, 3):
        d = v * .7 + r.normal(0, .55, 3)
        P.pon(raiz([c[k], c[k] + d * l * .16, c[k] + d * l * .24 + (0, 0, l * .08)], g * .55, r, tonos, 6, 4, .1, .2), w)


def hoja(p, d, n, largo, r):
    """A green leaf from p towards d, its face to n, folded along its rib."""
    d = np.asarray(d, float) / np.linalg.norm(d)
    n = np.asarray(n, float) - d * (np.asarray(n, float) @ d)
    n /= np.linalg.norm(n) + 1e-9
    a = np.cross(d, n)
    V = [p, p + d * largo * .35 + a * largo * .26 + n * largo * .07, p + d * largo * .40 - n * largo * .02, p + d * largo * .35 - a * largo * .26 + n * largo * .07,
         p + d * largo * .72 + a * largo * .17 + n * largo * .03, p + d * largo * .74 - n * largo * .05, p + d * largo * .72 - a * largo * .17 + n * largo * .03, p + d * largo - n * largo * .14]
    o, c = (E.rgb(q) for q in VERDE[int(r.integers(0, 3))])
    k = r.uniform(.7, 1.3)
    K = [o * k, (o + c) * .5 * k, c * 1.2 * k, (o + c) * .5 * k, c * .8 * k, c * 1.2 * k, c * .8 * k, c * k]
    return V, [(0, 2, 1), (0, 3, 2), (1, 2, 5, 4), (2, 3, 6, 5), (4, 5, 7), (5, 6, 7)], K


def follaje(P, puntos, w, n, largo, r):
    """n leaves about each point (p, outwards)."""
    for p, d in puntos:
        for _ in range(n):
            v = np.asarray(d) * r.uniform(.2, .9) + r.normal(0, .75, 3) - (0, 0, .25)
            q = np.asarray(p) + r.normal(0, .014, 3) + np.asarray(d) * .004
            P.pon(hoja(q, v, np.asarray(d) + r.normal(0, .3, 3) + (0, 0, .3), largo * r.uniform(.6, 1.2), r), w if w is not None else P.piel(p, 40))


class Brasas:
    """The cracks that glow: thin ribbons on the skin, in one mesh of one light."""

    def __init__(self, P):
        self.P = W.Percha.__new__(W.Percha)
        self.P.__dict__.update(P.__dict__, V=[], F=[], C=[], P=[], cuenta={})

    def cinta(self, C, D, ancho, w):
        C, D = np.asarray(C, float), np.asarray(D, float)
        T, A, N = E.marcos(C, D)
        m = len(C)
        g = ancho * np.sin(math.pi * np.linspace(.12, 1, m)) ** .7 + .0002
        V = np.stack([C - A * g[:, None], C + A * g[:, None]], 1).reshape(-1, 3)
        self.P.pon((V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(m - 1)], np.ones((len(V), 3))), w)

    def grieta(self, M, t, z, largo, r, ancho=.0032, f=.004, sube=1, ramas=2, tuerce=.14):
        """A jagged line up (or down) the limb M from (t, z), with branches."""
        n = max(int(largo / .013), 4)
        C, D = [], []
        for i in range(n):
            p, d = M.en(t, z, f)
            C.append(p), D.append(d)
            t += r.choice((-1, 1)) * r.uniform(.3, 1) * tuerce
            z += sube * largo / n
        self.cinta(C, D, ancho, self.P.piel(np.repeat(C, 2, 0), 8))
        for _ in range(ramas):
            i = int(r.integers(1, n))
            q, _ = C[i], D[i]
            self.grieta(M, t + r.uniform(-.2, .2) - (n - i) * 0, z - sube * largo * (n - i) / n, largo * r.uniform(.25, .45), r, ancho * .6, f, sube * r.choice((-1, 1)), 0, tuerce * 2)

    def malla(self):
        o = self.P.malla("brasas", R.material("brasas", BRASA, 1))
        n = o.data.materials[0].node_tree.nodes["Principled BSDF"]
        n.inputs["Emission Color"].default_value = (*E.rgb(BRASA), 1)
        n.inputs["Emission Strength"].default_value = 1.0
        return o


def encorteza(body, Q, piel, luz=1.0, semilla=0, ama=.004):
    """The skin turns to bark where `piel(x, y, z)` is not 1: grain along the limbs, dark furrows, and some of them alight."""
    c, n = R.coords(body), R.normals(body)
    k = 1 - piel(c[:, 0], c[:, 1], c[:, 2])
    q = c * (1, 1, .28)
    g = R.noise3(q, 34, semilla) + .5 * R.noise3(q, 75, semilla + 1)
    R.put(body, c + n * (ama * k * g)[:, None])
    pos, ok = Q.bake_positions(body)
    im = S_.piel_de(body)
    px = np.array(im.pixels[:], np.float32).reshape(*pos.shape[:2], 4)
    p = pos.astype(float).reshape(-1, 3)
    k = 1 - piel(*p.T)
    q = p * (1, 1, .25)
    a, b = R.noise3(q, 42, semilla + 2), R.noise3(q, 95, semilla + 3)
    surco = np.exp(-(np.minimum(np.abs(a) / .16, np.abs(b) / .22)) ** 2)
    v = np.clip(.60 + .30 * R.noise3(q, 160, semilla + 4) + .25 * R.noise3(p, 18, semilla + 5) - .62 * surco, 0, 1)
    srgb = lambda h: np.array([(h >> i & 255) / 255 for i in (16, 8, 0)])
    T = np.array([srgb(t) for t in (0x120a06, 0x4e3320, 0x8c6540)])
    col = np.stack([np.interp(v, (0, .55, 1), T[:, i]) for i in range(3)], 1)
    base = px[..., :3].reshape(-1, 3)
    base = base * (1 - k[:, None]) + col * k[:, None]
    # the fire inside: along the deepest furrows, in patches
    zona = ss(.05, .55, R.noise3(p, 6.5, semilla + 9))
    fuego = .7 * np.exp(-(np.abs(a) / .035) ** 2) * ss(-.1, .35, b) * zona * (.25 + .75 * k) * luz
    halo = np.exp(-(a / .16) ** 2) * zona * (.15 + .85 * k) * luz * .22
    px[..., :3] = (base * (1 - .5 * fuego[:, None])).reshape(px[..., :3].shape)
    im.pixels.foreach_set(px.ravel())
    im.pack()
    e = np.ones_like(px)
    e[..., :3] = np.clip(fuego[:, None] * srgb(0xffb04a) + halo[:, None] * srgb(0xe0661a), 0, 1).reshape(px[..., :3].shape)
    e[~np.asarray(ok, bool)] = (0, 0, 0, 1)
    im2 = bpy.data.images.new("fuego", px.shape[1], px.shape[0])
    im2.pixels.foreach_set(e.astype(np.float32).ravel())
    im2.scale(1024, 1024)
    im2.pack()
    t = body.data.materials[0].node_tree
    d = t.nodes.new("ShaderNodeTexImage")
    d.image = im2
    b_ = next(q for q in t.nodes if q.type == "TEX_IMAGE" and q.image is im)
    if b_.inputs["Vector"].links:
        t.links.new(b_.inputs["Vector"].links[0].from_socket, d.inputs["Vector"])
    pb = t.nodes["Principled BSDF"]
    t.links.new(d.outputs["Color"], pb.inputs["Emission Color"])
    pb.inputs["Emission Strength"].default_value = 1.0


def cubrir(P, M, z0, z1, n, largo, ancho, r, abre=.25, sube=-1, tonos=(CORTEZA, HONDA, CLARA), t=(0, 2 * math.pi), f=.002, peso=None, filo=.5):
    """n splinters over the limb M between two heights, lying along it (down, or up with `sube` 1) and lifting at their points."""
    for i in range(n):
        a, z = r.uniform(*t), z0 + (z1 - z0) * (i + r.random()) / n
        p, d = M.en(a, z, f)
        l = largo * r.uniform(.65, 1.35)
        lado = np.cross(d, (0, 0, 1)) * r.normal(0, .30)
        v = np.array((0, 0, sube)) + lado
        C = [p, p + v * l * .5 + d * .005, p + v * l + d * l * abre * r.uniform(.02, .55)]
        P.pon(astilla(C, d, ancho * r.uniform(.6, 1.3), tonos[int(r.integers(0, len(tonos)))], r, filo=filo), P.piel(p, 12) if peso is None else peso)


def garras_mano(P, body, s, r, largo=.040):
    """Claws of horn at the five fingertips."""
    lado = "Left" if s > 0 else "Right"
    w = P.W[f"Hand{lado}"] > .5
    c = R.coords(body)[w]
    H = P.fijo(**{f"Hand{lado}": 1})
    libres = c.copy()
    puntas = []
    for _ in range(4):
        i = np.argmin(libres[:, 2])
        q = libres[i]
        puntas.append(q)
        libres = libres[np.linalg.norm((libres - q)[:, :2], axis=1) > .0175]
        if not len(libres):
            break
    k = c[(c[:, 2] > np.quantile(c[:, 2], .35))]
    adelante = np.array((-s * math.sin(GIRO), -math.cos(GIRO), 0))     # where the thumb points
    puntas.append(k[np.argmax(k @ adelante - .3 * k[:, 2])])
    for j, q in enumerate(puntas):
        v = np.array((0, -.25, -1.0)) if j < 4 else adelante * .8 - (0, 0, .7)
        v = v / np.linalg.norm(v)
        C = [q - v * .016, q + v * largo * .35 + (0, .003, 0), q + v * largo + (0, -.010, 0)]
        P.pon(raiz(C, .0125, r, (0x2a160a, 0xd8a058), 7, 5, .04, .05), H)
    n = R.coords(body)                                                 # bark over the hand's back and the fingers
    i = np.where(w)[0]
    N = R.normals(body)
    for j in r.choice(i, 90, replace=False):
        p, d = n[j], N[j]
        if d[0] * s * math.cos(GIRO) - d[1] * math.sin(GIRO) < -.2:                                 # (not on the palm)
            continue
        P.pon(astilla([p, p + (0, -.002, -.016) + d * .004, p + (0, -.004, -.042) + d * .003], d, .0090, CORTEZA if j % 2 else CLARA, r, 4), H)


def garras_pie(P, M, s, r, tonos=MADERA):
    """The foot as a root that grips the ground: four toes with claws, and one behind."""
    lado = "Left" if s > 0 else "Right"
    F, S = P.fijo(**{f"Foot{lado}": 1}), P.fijo(**{f"Shin{lado}": 1})
    x, y, _ = M.eje(.13)
    q = lambda a, b, z: (x + a, y + b, z)
    dedos, unas = [], []
    for a, l in ((-.045, .92), (-.016, 1.06), (.016, 1.04), (.046, .88)):
        dedos.append(E.barrido([q(a * .4, -.02, .085), q(a * .9, -.075, .066), q(a * 1.35, -.115 * l, .046), q(a * 1.6, -.158 * l, .022)], [.026, .023, .020, .015]))
        unas.append(E.barrido([q(a * 1.55, -.146 * l, .030), q(a * 1.7, -.180 * l, .028), q(a * 1.8, -.212 * l, .003)], [.0125, .0105, .0010]))
    dedos.append(E.barrido([q(0, .02, .08), q(.004, .065, .045), q(.006, .092, .020)], [.026, .020, .013]))
    unas.append(E.barrido([q(.006, .085, .026), q(.007, .110, .020), q(.008, .125, .003)], [.011, .009, .001]))
    pie = E.une(.012, E.elipsoide(q(0, -.015, .062), (.046, .066, .050)), E.barrido([q(0, .002, .185), q(0, -.002, .13), q(0, -.008, .08)], [.036, .038, .044]), *dedos)
    P.pon(astillada(W.talla(E.rugosa(E.rugosa(pie, .0080, 42, 3, (0, 1, .4)), .0035, 110, 5, (0, 1, .5)), .0050, 1700, tonos, (0, 1, .5), 120, 2, .4, .012), r), F)
    for a in (-.045, -.016, .016, .046):                               # bark along the toes
        for k in range(7):
            u, v = r.uniform(0, .75), r.uniform(-.017, .017)
            c = [q(a * (.6 + .9 * h) + v, -.03 - .115 * h, .090 - .058 * h + .010 * (1 - abs(v) / .017)) for h in (u, u + .14, u + .30)]
            P.pon(astilla(c, (v * 40, -.3, 1), r.uniform(.007, .012), (CORTEZA, CLARA, HONDA)[k % 3], r, 4, filo=.7), F)
    P.pon(W.talla(E.une(.001, *unas), .0030, 900, (0x2a160a, 0x8f5f2c, 0xf0c078), (0, 1, 0), 90, radio=.010), F)
    for k in range(20):                                                # roots down the ankle over the foot
        a = r.uniform(0, 2 * math.pi)
        p, d = M.en(a, r.uniform(.15, .26), .002)
        e = np.array((x, y, 0)) + d * (r.uniform(.050, .080), r.uniform(.055, .100), 0) + (0, -.02, r.uniform(.012, .05))
        P.pon(astilla([p, p + d * .018 - (0, 0, .05), e], d, r.uniform(.009, .016), (CORTEZA, CLARA, HONDA)[k % 3], r, 6), F if p[2] < .2 else S)


def piedras(P, r, w, n=9):
    """The spirits of earth: stones that float about the feet, with their own embers."""
    for k in range(n):
        a = 2 * math.pi * (k + r.random() * .6) / n
        d = r.uniform(.34, .62)
        c = np.array((math.sin(a) * d, -math.cos(a) * d * .8, r.uniform(.04, .16) if k % 3 else r.uniform(.25, .75)))
        e = r.uniform(.016, .040) * (1.2 if c[2] < .2 else .7)
        P.pon(roca(c, e, r), w)
        for i in range(2 if c[2] < .2 else 0):
            P.pon(roca(c + r.normal(0, e * 1.1, 3) + (0, 0, e), e * r.uniform(.2, .4), r), w)


# ── Her ────────────────────────────────────────────────────────────────────────────────────────────────────────────

def corona_ella(P, B, r):
    """Branches that rise from her brow like antlers, over a plate of three golden leaves."""
    C = P.fijo(Head=1)
    ram = []
    for q, g in (([(.030, -.118, 1.765), (.072, -.090, 1.800), (.112, -.070, 1.830), (.150, -.066, 1.880), (.158, -.072, 1.940)], .0125), ([(.092, -.080, 1.816), (.140, -.092, 1.818), (.186, -.096, 1.846), (.206, -.100, 1.892)], .0088),
                 ([(.128, -.068, 1.850), (.118, -.052, 1.900), (.128, -.044, 1.950)], .0092), ([(.156, -.094, 1.826), (.196, -.082, 1.818), (.236, -.084, 1.838)], .0060), ([(.050, -.104, 1.782), (.062, -.074, 1.840), (.052, -.060, 1.892), (.064, -.054, 1.930)], .0100),
                 ([(.080, -.070, 1.770), (.128, -.030, 1.780), (.172, -.006, 1.812), (.184, .000, 1.856)], .0090), ([(.146, -.018, 1.792), (.186, -.022, 1.786), (.216, -.016, 1.808)], .0055)):
        ram.append(E.barrido(q, [g, g * .95, g * .74, .0058]))
    P.pon(astillada(W.talla(E.rugosa(E.rugosa(E.espejo(E.une(.006, *ram)), .0026, 60, 4, (1, 0, .4)), .0018, 150, 5, (1, 0, .4)), .0021, 4200, (0x120a06, 0x422817, 0x946a3e), (1, 0, .4), 120, 3, .45, .008), r), C)
    d = np.array((0, -.90, .44))
    G = np.stack([(1, 0, 0), d, (0, .44, .90)], 1)
    for esc, f, hs in ((1, .0, ((0, .150, .017, .012, 0), (0, -.030, .008, .008, 0))), (1, .004, ((.040, .105, .013, .010, .08), (-.040, .105, .013, .010, -.08), (.075, .060, .011, .006, .10), (-.075, .060, .011, .006, -.10))),
                       (1, .010, ((0, .085, .012, .010, 0), (.022, .045, .008, .008, .1), (-.022, .045, .008, .008, -.1)))):
        abanico(P, C, r, np.array((0, -.150, 1.712)) + d * f, G, hs)
    B.cinta([np.array((0, -.150, 1.712)) + G @ np.array((0, .022, z)) for z in (-.015, .02, .05)], [d] * 3, .0030, C)
    for s in SX:                                                       # wings of light wood that sweep back over the temples
        for (x0, z0), pts, a in (((.014, 1.716), ((.055, -.128, 1.735), (.088, -.085, 1.765), (.104, -.030, 1.805)), .012), ((.012, 1.704), ((.060, -.118, 1.712), (.092, -.070, 1.732), (.112, -.010, 1.765)), .010), ((.03, 1.70), ((.076, -.100, 1.690), (.098, -.055, 1.700), (.122, .000, 1.722)), .008)):
            c = [np.array((x * s, y, z)) for x, y, z in ((x0, -.152, z0),) + pts]
            P.pon(astilla(c, (s, -.6, .5), a, (0x3a1d0a, 0x8a5a2a), r, 9, .5, 1, .02, 0xf6c880, quiebro=0), C)
    for s in SX:                                                       # the band of splinters round the head, and crescents at the ears
        for k in range(15):
            a = .35 + 2.5 * k / 14
            p = np.array((math.sin(a) * .092 * s, -.034 - math.cos(a) * .118, 1.738 - .030 * a + r.uniform(-.01, .01)))
            d = np.array((math.sin(a) * s, -math.cos(a), .2))
            v = np.array((math.cos(a) * s * .8, math.sin(a), .5 + .4 * r.random()))
            P.pon(astilla([p, p + v * .030 + d * .006, p + v * r.uniform(.055, .095) + d * .026], d, .0095, (CLARA, CORTEZA)[k % 2], r, filo=.9), C)
        o = np.array((.100 * s, -.040, 1.575))
        P.pon(W.llevar(W.talla(E.toro((0, 0, 0), .5, .045, (0, 1, 0)) if hasattr(E, 'toro') else E.barrido([(.5 * math.cos(u), 0, .5 * math.sin(u)) for u in np.linspace(0, 6.4, 40)], .045), .03, 500, ORO, radio=.08), o, cara_a((s * .75, -.65, 0)), .078), C)
        t = np.linspace(-.35 * math.pi, 1.35 * math.pi, 26)
        media = E.barrido(np.c_[.42 * np.cos(t), 0 * t, .42 * np.sin(t)], [.02, .09, .13, .09, .02], [.02, .05, .06, .05, .02], (0, 1, 0))
        P.pon(W.llevar(W.talla(media, .03, 500, ORO, radio=.08), o, cara_a((s * .75, -.65, 0)) @ np.array([[1, 0, 0], [0, 1, 0], [0, 0, -1.0]]), .066), C)


def mascara_ella(P, B, r):
    """Her own mask (Berón: «una máscara propia»): a long face of carved bark that narrows to a pointed chin, a ridge for
    a nose, brows that sweep back like wings, slanted eyes that burn, and her paint cut into it and alight: the dart on
    the brow, the strokes on the cheeks, the line down the chin."""
    C = P.fijo(Head=1)
    # (evenly spaced in height: `barrido` spreads its widths evenly along the line, and `sup` must agree with it)
    zs, cy, ax, by = (1.722, 1.6732, 1.6244, 1.5756, 1.5268, 1.478), (-.118, -.1246, -.126, -.126, -.132, -.142), (.040, .066, .066, .052, .026, .003), (.032, .050, .050, .046, .030, .004)

    def sup(x, z, f=0.0):
        """The mask's face at (x, z), f metres out."""
        a, b, c = (float(np.interp(z, zs[::-1], q[::-1])) for q in (ax, by, cy))
        return np.array((x, c - b * math.sqrt(max(1 - (x / a) ** 2, 0)) - f, z))
    linea = lambda pts, g, f=0.0: E.barrido([sup(x, z, f) for x, z in pts], g)
    cara = E.barrido([(0, y, z) for y, z in zip(cy, zs)], ax, by, (0, -1, 0), 260)
    nariz = E.barrido([sup(0, 1.706, .002), sup(0, 1.660, .006), sup(0, 1.618, .012), sup(0, 1.592, .004)], [.0050, .0065, .0085, .0035])
    ceja = E.espejo(E.barrido([sup(.004, 1.672, .004), sup(.028, 1.680, .006), sup(.050, 1.694, .006), (.082, -.112, 1.724), (.098, -.072, 1.760)], [.0060, .0090, .0085, .0065, .0012]))
    orla = E.espejo(linea([(.004, 1.486), (.022, 1.520), (.042, 1.565), (.057, 1.615), (.062, 1.660)], [.0030, .0060, .0065, .0060, .0020], .001))
    eje = E.eje((-.30, 0, .95), (.95, 0, .30))
    cuenca = E.espejo(E.elipsoide((.034, -.166, 1.648), (.021, .030, .0085), eje))
    pintura = (([(.004, 1.686), (.009, 1.704), (.015, 1.722)], .0032), ([(.019, 1.694), (.023, 1.708), (.025, 1.720)], .0022), ([(.020, 1.618), (.036, 1.621), (.050, 1.628)], .0030),
               ([(.040, 1.612), (.044, 1.596), (.042, 1.578)], .0030), ([(.050, 1.616), (.053, 1.602), (.052, 1.588)], .0024), ([(.0006, 1.560), (.0006, 1.535), (.0006, 1.512)], .0026))
    surcos = E.espejo(E.une(.001, *[linea(q, g) for q, g in pintura]))
    a = E.resta(.003, E.une(.008, cara, nariz, ceja, orla), cuenca, surcos)
    P.pon(astillada(W.talla(E.rugosa(E.rugosa(a, .0036, 45, 3, (0, -.5, 1)), .0016, 120, 5, (0, -.5, 1)), .0022, 5200, (0x0e0806, 0x3f2716, 0xa87644), (0, -.5, 1), 130, 2, .45, .009), r), C)
    B.P.pon(W.talla(E.espejo(E.elipsoide((.034, -.146, 1.648), (.0175, .014, .0052), eje)), .0022, 300, (0xffffff,) * 3), C)
    B.P.pon(W.talla(E.espejo(E.une(.001, *[linea(q, g * .8, -.0030) for q, g in pintura])), .0012, 900, (0xffffff,) * 3), C)
    for s in SX:                                                       # blades of light wood that lie back from it, edge to edge
        for (x, z), q, w in (((.052, 1.668), ((.078, -.104, 1.700), (.094, -.050, 1.742)), .012), ((.056, 1.640), ((.080, -.096, 1.662), (.098, -.036, 1.694)), .011),
                             ((.054, 1.608), ((.076, -.090, 1.622), (.094, -.030, 1.644)), .010), ((.046, 1.574), ((.068, -.086, 1.584), (.086, -.030, 1.596)), .009)):
            c = [v * (s, 1, 1) for v in (sup(x, z, .003),) + tuple(np.array(v) for v in q)]
            P.pon(astilla(c, (s, -.55, .35), w, (0x3a1d0a, 0x8a5a2a), r, 8, .5, 1, .04, 0xf6c880, quiebro=.10), C)


def placas_ella(P, T, br, pi, body, r):
    """Plates of bark with gilded edges (Berón: «agrégale las placas»), as he wears his of stone: on the shoulders, down the
    flanks and the spine, on the forearms, the hips, the thighs and the shins. Her belly and her throat stay bare."""
    DORADA, OSCURA = (0x1a0d06, 0x5a3418, 0xe0a85c), (0x17110d, 0x4c4036, 0xa89580)      # gilded bark, and his grey stone
    todo = R.bvh_of([body])

    def pon(p, d, a, h, g=0.0, tonos=DORADA, alto=.26, peso=30):
        x = np.cross((0, 0, 1), d)
        x = x / (np.linalg.norm(x) + 1e-9)
        G = np.stack([x, d, np.cross(d, x)], 1) @ np.array([[math.cos(g), 0, -math.sin(g)], [0, 1, 0], [math.sin(g), 0, math.cos(g)]])
        P.pon(losa(p, G, a, h, r, tonos, alto), P.piel(p, peso))
    for s in SX:
        for i in range(7):                                             # the shoulder: plates over one another, the greatest on top
            a, h = -1.1 + 2.2 * i / 6, (i % 2) * .5
            p, d = R.land(todo, (.128 * s + .050 * s * h, .050 * math.sin(a), 1.45), (.6 * s * h + .2 * s, .6 * math.sin(a), 1), .10)
            p, d = np.array(p), np.array(d)
            x = np.cross((.2, 1, .1), d)
            x = x / np.linalg.norm(x)
            P.pon(losa(p + d * .007, np.stack([x, d, np.cross(d, x)], 1), r.uniform(.036, .050), r.uniform(.038, .054), r, DORADA if i % 3 else OSCURA, .45), P.piel(p, 40))
        for t, z, a, h, g, k in ((.56, 1.352, .058, .026, .40, 0), (.58, 1.305, .058, .034, .28, 1), (.54, 1.258, .052, .022, -.25, 0),                       # over the bodice, a V like his
                                 (.44, 1.200, .030, .021, .40, 1), (.42, 1.154, .029, .021, .32, 0), (.40, 1.108, .028, .021, .22, 1), (.38, 1.062, .025, .021, .12, 0),           # the belly's, the midline bare
                                 (.86, 1.196, .028, .046, -.35, 0), (.92, 1.128, .028, .048, -.25, 1), (.98, 1.060, .026, .044, -.15, 0), (1.42, 1.180, .028, .050, -.2, 1), (1.45, 1.085, .028, .050, -.1, 0),   # the flanks
                                 (2.45, 1.385, .046, .040, .3, 0), (2.62, 1.310, .040, .046, -.3, 1), (2.2, 1.225, .034, .050, .2, 0), (2.5, 1.150, .032, .046, .2, 1),                                        # the back
                                 (1.30, 1.000, .034, .030, .15, 0), (2.05, 1.000, .034, .030, -.1, 1), (.62, 1.418, .036, .020, .30, 0)):                                                                    # the hips, the collarbone
            p, d = T.en(s * t, z, .007)
            pon(p, d, a, h, g * s + r.uniform(-.08, .08), OSCURA if k else DORADA)
        A, g_ = br[s], pi[s]
        for t, z, a, h in ((1.9, 1.225, .032, .052), (1.2, 1.165, .028, .046), (2.6, 1.150, .026, .046), (1.6, 1.035, .030, .054), (.6, .985, .024, .046), (2.6, .975, .024, .046), (1.6, .930, .022, .034)):   # the arm, out and behind
            p, d = A.en(s * t, z, .008)
            pon(p, d, a, h, r.uniform(-.1, .1), OSCURA if z > 1.1 or t < 1 else DORADA, .34, 12)
        for t, z, a, h in ((.25, .585, .040, .056), (1.1, .560, .036, .060), (-.6, .540, .030, .050), (.2, .468, .042, .040), (.15, .385, .034, .058), (.9, .350, .028, .056), (.2, .290, .028, .050), (-.6, .300, .024, .048)):   # the thigh, the knee, the shin
            p, d = g_.en(s * t, z, .009)
            pon(p, d, a, h, r.uniform(-.1, .1), OSCURA if .45 < z < .55 or z < .36 else DORADA, .34, 12)
    for k, z in enumerate((1.400, 1.335, 1.270, 1.205, 1.140, 1.075)):   # down the spine
        p, d = T.en(math.pi, z, .009)
        pon(p, d, .022 - .001 * k, .034, 0, DORADA if k % 2 else OSCURA, .5)


def melena_raices(Q, r_, tonos, n=(84, 28, 96), largo=1.24, abre=.05):
    """Her locks grown to roots: dark, knotted, their ends light and lifted off the shoulders."""
    K = S_.Rastas(Q, r_)
    r = K.r
    g = lambda a: float(r.normal(0, a))
    pon0 = K.pon
    K.pon = lambda q: pon0(q)
    vieja = S_.rasta
    S_.rasta = lambda C, r0, r, t=None, oros=0, punta=.55, lados=5: raiz(C, r0 * 1.12, r, tonos[int(r.integers(0, len(tonos)))], len(C), 5, .08, .22)
    try:
        for i in range(n[0]):
            th = r.uniform(72, 288)
            lado = abs(((th + 180) % 360) - 180)
            z1 = r.uniform(largo, 1.44) if lado > 120 else r.uniform(1.36, 1.54)
            K.mecha(th + g(12), r.uniform(8, 74), th + g(10), r.uniform(.130, .185) + (.07 * r.random() if lado < 120 else .02), z1, r.uniform(.0085, .0135), r.uniform(.014, .036), r.uniform(.014, .030), 13, riza=r.uniform(.01, abre + .05))
        for i in range(n[1]):
            s = SX[i % 2]
            th = r.uniform(74, 92)
            K.mecha(s * (th - 8), r.uniform(20, 60), s * (th - 6 + g(8)), r.uniform(.110, .150), r.uniform(1.30, 1.52), r.uniform(.0070, .0100), r.uniform(.014, .024), .014, 13, riza=r.uniform(0, .06))
        for i in range(n[2]):
            a = math.radians(r.uniform(38, 322))
            if math.cos(a) > .25:
                a = math.pi - a                                        # (never over the brow)
            h = r.uniform(-14, 30)
            b = K.S.at(math.degrees(a), h, .000)[0]
            d = np.array((math.sin(a), -math.cos(a) * .8 + .35, 0))
            d /= np.linalg.norm(d)
            l = r.uniform(.14, .30) * float(np.interp(h, (0, 30), (1, .7)))
            u = r.random()                                             # they break out all down the mane, not in one tier
            b = b + d * .045 * u - (0, 0, .26 * u)
            cae = r.uniform(.25, 1.0) * l
            K.pon(raiz([b, b + d * l * .3 - (0, 0, cae * .30), b + d * l * .7 - (0, 0, cae * .75), b + d * l - (0, 0, cae * r.uniform(.6, 1.0))], r.uniform(.0105, .0165), r, tonos[i % len(tonos)], 11, 5, .08, .3))
    finally:
        S_.rasta = vieja
    base = K.base(lambda a: np.interp(abs(a), (0, 30, 50, 62, 80, 100, 180), (44, 42, 34, 14, -8, -16, -50)))
    return [base, K.P.malla("pelo", E.material("rastas", .7, 0, .25))]


GIRO = 1.05                                                           # the hands turned in, their backs to the front, as on both sheets


def manazas(body, Q, k):
    """Greater hands: grown about the wrist, wide, and turned so that they show their backs."""
    c = R.coords(body)
    W_ = Q.vgroup_weights(body)
    for lado in ("Left", "Right"):
        w = ss(.2, .9, W_[f"Hand{lado}"])
        m = W_[f"Hand{lado}"] > .5
        o = c[m][np.argsort(-c[m][:, 2])[:30]].mean(0)
        s = 1 if lado == "Left" else -1
        q = (c - o) * (1 + (k - 1) * w)[:, None]
        q[:, 1] *= 1 + .22 * w                                         # (wide across the knuckles)
        a = -GIRO * s * w
        c = np.where((w > 0)[:, None], o + np.stack([q[:, 0] * np.cos(a) - q[:, 1] * np.sin(a), q[:, 0] * np.sin(a) + q[:, 1] * np.cos(a), q[:, 2]], 1), c)
    R.put(body, c)


class Tronco:
    """The trunk with the way out measured like a limb's."""

    def __init__(self, T):
        self.T = T

    def en(self, t, z, f=0.0):
        return self.T.en(t, z, f)


def falda_hojas(P, F, r, lista, tonos, barre=.10, ancho=.034):
    """The skirt: long blades of bark over one another, blown to her left."""
    for t, l, w, f, ab in lista:
        c, d = F.baja(t, l, f, ab, vuela=.06)
        k = np.linspace(0, 1, len(c))[:, None] ** 1.8
        c = c + np.array((barre, .4 * barre * (1 if abs(t) > 1.2 else -.3), .15 * barre)) * k
        lado = np.cross(d, (0, 0, 1))
        c = c + np.outer(np.sin(np.linspace(0, r.uniform(2, 6), len(c)) + r.uniform(0, 6)), lado) * k * w * r.uniform(.3, 1.0)
        F.pon(astilla(c, d, w, tonos[int(r.integers(0, len(tonos)))], r, 10, .16, .9, .10, rasgo=.55, quiebro=.16))


def ella():
    import persona_realista as Q
    cara = dict(L.CARAS["sabana-ella"], eyes=0xffc45a, irisDeg=32, pupilDeg=4, eyeWhite=(.85, .62, .32))
    L.CARAS["sabana-ella-libre"] = Q.PERSONAS["sabana-ella-libre"] = cara
    sys.modules["lamina_sabana-ella-libre"] = sys.modules["lamina_sabana-ella"]
    body, eyes, teeth = L.desnudo("sabana-ella-libre")
    S_.sellar(body, Q)
    manazas(body, Q, 1.62)

    def piel(x, y, z):
        """Where her own skin stays: the face, the throat, the belly and the front of the thighs."""
        cara_ = ss(1.52, 1.56, z) * ss(.02, -.03, y)
        cuello = ss(1.33, 1.38, z) * ss(1.60, 1.55, z) * ss(.17, .12, np.abs(x)) * ss(.06, .0, y)
        vientre = ss(1.00, 1.05, z) * ss(1.30, 1.24, z) * ss(.145, .10, np.abs(x)) * ss(0, -.04, y) * .9
        muslo = ss(.46, .56, z) * ss(.95, .86, z) * ss(.03, -.03, y) * .45
        return np.clip(np.max([cara_, cuello, vientre, muslo], 0), 0, 1)
    encorteza(body, Q, piel, .40, 11, .0035)
    S_.brillo(eyes, 1.0)
    for o in eyes:                                                     # they burn
        for m in o.data.materials:
            b = m.node_tree.nodes['Principled BSDF']
            if b.inputs['Base Color'].links:
                m.node_tree.links.new(b.inputs['Base Color'].links[0].from_socket, b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value = .85
    T, P, r = W.Torso(body), W.Percha(body, Q), np.random.default_rng(91)
    P.body = body
    M, B, J = Tronco(T), Brasas(P), S_.Joyas()
    pelo = melena_raices(Q, 33, (HONDA, CORTEZA, CORTEZA, CLARA))
    br, pi = S_.extremidades(P, body)
    corona_ella(P, B, r)
    mascara_ella(P, B, r)
    placas_ella(P, T, br, pi, body, r)
    # the bodice of bark: a closed shell under splinters
    n, m = 90, 8
    V, K = [], []
    for j in range(m):
        k = j / (m - 1)
        for i in range(n):
            t = 2 * math.pi * i / n
            u = abs((t + math.pi) % (2 * math.pi) - math.pi)
            zt = 1.312 + .075 * math.exp(-((u - .62) / .36) ** 2) + .03 * ss(1.0, 2.0, u) + .006 * math.sin(i * 2.1)
            zb = 1.226 + .012 * math.sin(i * 1.3) - .05 * ss(1.4, 2.4, u)
            p, d = T.en(t, zb + (zt - zb) * k, .007)
            V.append(p)
            K.append((E.rgb(CORTEZA[0]) + (E.rgb(CLARA[1]) - E.rgb(CORTEZA[0])) * (.45 + .08 * math.sin(i * .5 + j))) * r.uniform(.92, 1.08))
    P.pon((V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)], K), P.piel(np.array(V)))
    for s in SX:
        for k, (pts, a, tt, fi) in enumerate((([(.07, 1.250), (.35, 1.222), (.85, 1.228), (1.5, 1.275)], .013, CLARA, 1), ([(.08, 1.300), (.24, 1.352), (.55, 1.386), (.85, 1.418)], .011, CLARA, 1),
                                             ([(.09, 1.275), (.45, 1.250), (.95, 1.262), (1.4, 1.315)], .017, CORTEZA, 1), ([(1.45, 1.30), (1.15, 1.345), (.95, 1.40)], .018, HONDA, 1))):
            q = [T.en(s * t, z, .011 + .002 * (k % 2)) for t, z in pts]
            P.pon(astilla([v[0] for v in q], np.mean([v[1] for v in q[:3]], 0), a, tt, r, 10, .28, fi, .25), P.piel(q[1][0], 20))
        for i in range(3):                                             # and splinters that break from them
            u = r.uniform(1.0, 1.3)
            p, d = T.en(s * u, r.uniform(1.225, 1.30), .013)
            q, e = T.en(s * (u + r.uniform(.12, .25)), 1.30 + .07 * r.random(), .022)
            P.pon(astilla([p, (p + q) / 2 + d * .005, q], d, r.uniform(.007, .012), (CORTEZA, CLARA)[i % 2], r, filo=.8), P.piel(p, 20))
        o = lambda x, y, z: np.array((x * s, y, z))
        for i in range(26):                                            # the shoulders: splinters outwards, long over the arm
            a, h = r.uniform(-1.3, 1.3), r.random()
            p = np.array(R.land(R.bvh_of([body]), (.105 * s + .080 * s * h, .055 * math.sin(a), 1.45), (.25 * s * h, .5 * math.sin(a), 1), .10)[0])
            v = np.array((s * r.uniform(.5, 1), .7 * math.sin(a), r.uniform(-.75, .25)))
            l = r.uniform(.12, .27)
            P.pon(astilla([p, p + v * l * .4 + (0, 0, .030), p + v * l * .75 + (0, 0, .010), p + v * l - (0, 0, .25 * l * r.random())], (0, .2 * math.sin(a), 1), r.uniform(.013, .023), (CLARA, CORTEZA, CORTEZA, HONDA)[i % 4], r, 7, filo=.9), P.piel(p, 40))
        for i in range(9 if s > 0 else 7):                             # and long boughs that sweep out over the arm
            a = -1.2 + 2.4 * i / 8 + r.normal(0, .1)
            p = np.array(R.land(R.bvh_of([body]), (.130 * s, .050 * math.sin(a), 1.45), (.15 * s, .5 * math.sin(a), 1), .10)[0])
            rama(P, p, (s * r.uniform(.75, 1), .75 * math.sin(a), r.uniform(-.75, -.15)), r.uniform(.22, .36), r.uniform(.011, .016), r, P.piel(p, 40), (CLARA, CORTEZA)[i % 2])
        A = br[s]
        cubrir(P, A, 1.38, 1.16, 22, .110, .0200, r, .05, filo=.6)
        cubrir(P, A, 1.15, .90, 28, .110, .0210, r, .08, filo=.7)
        cubrir(P, A, 1.02, 1.14, 9, .085, .0110, r, .45, 1, (CLARA, CORTEZA))
        garras_mano(P, body, s, r, .080)
        g = pi[s]
        cubrir(P, g, .60, .44, 18, .12, .0190, r, .12, t=(-2.4, 2.4))
        cubrir(P, g, .46, .18, 34, .130, .0250, r, .06, filo=.7)
        cubrir(P, g, .13, .30, 16, .110, .0170, r, .9, 1, (CLARA, CORTEZA), filo=1)
        garras_pie(P, g, s, r)
        for t, z, l in ((.6, 1.02, .16), (2.4, .95, .14), (4.0, 1.18, .14), (1.4, 1.20, .12)):
            B.grieta(A, t * s, z, l, r, f=.006)
        for t, z, l in ((.3, .52, .20), (1.4, .30, .20), (3.4, .34, .22), (5.2, .24, .18), (.9, .58, .18)):
            B.grieta(g, t * s, z, l, r, .0036, .007)
        for t, z, l in ((.35, 1.05, .15), (1.1, 1.06, .16), (2.5, 1.12, .20)):
            B.grieta(M, t * s, z, l, r, .0022, .004, ramas=1)
    cubrir(P, M, 1.45, 1.20, 60, .100, .0170, r, .16, t=(1.35, 2 * math.pi - 1.35), f=.012)
    # the collar: roots that cross under the throat, a plate of gold, and golden cracks on the breastbone
    for k in range(7):
        s = SX[k % 2]
        c = [np.array(R.land(T.b, (x * s, -.13, z), (0, -1, .2), .14, .34)[0]) + (0, -.008 - .002 * k, .002) for x, z in ((.095 - .006 * k, 1.462), (.055, 1.418 - .008 * k), (.010, 1.392 - .010 * k), (-.030, 1.402 - .008 * k))]
        P.pon(raiz(c, r.uniform(.0050, .0075), r, (CLARA, CORTEZA)[k % 2], 12), P.piel(c[1], 30))
    p, d = T.en(0, 1.402, .020)
    G = cara_a(d)
    G = np.stack([G[:, 0], d, np.cross(G[:, 0], d) * np.sign(np.cross(G[:, 0], d)[2])], 1)
    Ch = P.fijo(Chest=1)
    abanico(P, Ch, r, p, G, ((.075, .050, .010, .012, .05), (-.075, .050, .010, .012, -.05), (.090, .020, .009, .010, .05), (-.090, .020, .009, .010, -.05), (.040, -.030, .009, .008, 0), (-.040, -.030, .009, .008, 0), (0, -.075, .014, .012, 0), (0, .030, .012, .014, 0)))
    B.grieta(M, 0, 1.235, .13, r, .0040, .010, 1, 2)
    # hips: golden leaves for a belt, then the skirt
    H = P.fijo(Hips=1)
    F = S_.Falda(P, T, .972)
    S_.faldon(P, F, r)
    for capa, (z, f) in enumerate(((.985, .009), (1.000, .013), (.990, .017))):
        for i in range(30):
            t = 2 * math.pi * (i + r.random()) / 30
            p, d = F.en(t, z + r.uniform(-.012, .016), f)
            a = np.cross(d, (0, 0, 1)) * r.choice((-1, 1))
            l = r.uniform(.07, .13)
            q, _ = F.en(t + r.choice((-1, 1)) * l * 4.5, z + r.uniform(-.03, .03), f + .005)
            P.pon(astilla([p, (p + q) / 2 + d * .010, q], d, r.uniform(.012, .020), (CLARA, CORTEZA, MADERA[:2])[i % 3], r, filo=.8), H)
    placa = ((0, -.190, .040, .016, 0), (.050, -.075, .015, .012, .06), (-.050, -.075, .015, .012, -.06), (.110, .030, .017, .014, .10), (-.110, .030, .017, .014, -.10), (.125, -.008, .014, .010, .08), (-.125, -.008, .014, .010, -.08), (.050, .050, .013, .014, .05), (-.050, .050, .013, .014, -.05), (0, .040, .016, .020, 0))

    def hebilla(t, e, f):
        p, d = F.en(t, .990, f)
        x = np.cross((0, 0, 1), d)
        x = x / np.linalg.norm(x)
        abanico(P, H, r, p, np.stack([x, d, np.cross(d, x)], 1) * e, placa)
        return p, d
    p, d = hebilla(0, 1.45, .024)
    B.cinta([p + d * .026 + (0, 0, z) for z in (.02, -.02, -.07)], [d] * 3, .0035, H)
    for t, z, l in ((.16, .965, .17), (-.16, .965, .17), (.34, .985, .14), (-.34, .985, .14), (.55, .995, .11), (-.55, .995, .11)):
        p, d = F.en(t, z, .022)                                        # the great V of plates
        P.pon(astilla([p + (0, 0, .03), p - (0, 0, l * .45) + d * .012, p - (0, 0, l) + (-.04 * np.sign(t), 0, 0)], d, .030, (0x4a2810, 0xb98042) if abs(t) < .3 else CLARA, r, 7, .35, 1, .02, 0xffd793, quiebro=.08), H)
    for t in (.70, -.70, 1.45, -1.45, 2.3, -2.3, math.pi):
        hebilla(t, .80, .020)
    ls = [(r.uniform(-math.pi, math.pi), r.uniform(.24, .42), r.uniform(.026, .042), .014, .05) for _ in range(20)]
    ls += [(t, l, w, .022, ab) for t, l, w, ab in ((0, .52, .050, .02), (.2, .60, .046, .04), (-.2, .46, .044, .03), (.45, .56, .040, .06), (-.42, .40, .036, .05), (.8, .62, .044, .10), (1.1, .66, .046, .12), (1.45, .64, .046, .13), (1.8, .66, .048, .13), (2.2, .64, .050, .12),
                                                  (2.6, .66, .052, .10), (math.pi, .68, .054, .08), (-2.7, .62, .050, .10), (-2.3, .58, .046, .11), (-1.9, .56, .044, .11), (-1.5, .56, .042, .12), (-1.1, .50, .040, .10), (-.75, .46, .038, .08))]
    ls += [(t, r.uniform(.50, .68), r.uniform(.050, .066), .056, .09) for t in np.linspace(1.5, 2 * math.pi - 1.5, 15)]
    ls += [(t, r.uniform(.22, .34), r.uniform(.044, .058), .066, .07) for t in np.linspace(1.4, 2 * math.pi - 1.4, 13)]
    ls = [(t, l * (1.18 if l > .5 else 1), w * 1.6, f * .5, ab * 1.35) for t, l, w, f, ab in ls if not (.18 < abs(t) < .85 and l > .36)]
    ls += [(r.uniform(-math.pi, math.pi), r.uniform(.30, .60), r.uniform(.014, .024), .018, .10) for _ in range(16)]
    falda_hojas(P, F, r, ls, (CORTEZA, HONDA, CLARA, CORTEZA, (0x18110b, 0x4a3c29)))
    for t in (.6, -.9, 1.5, 2.4, -2.2, 3.1, -1.6):
        c, d = F.baja(t, .45, .020, .06)
        c2, _ = E.curva(c + r.normal(0, .004, c.shape), 14)
        B.cinta(c2 + np.array((.05, .02, 0)) * np.linspace(0, 1, 14)[:, None] ** 1.8, np.repeat([d], 14, 0), .0030, F.pesos(np.repeat(c2, 2, 0)))
    follaje(P, [F.en(t, .985, .022) for t in (1.05, 1.9, -1.2, -1.9, 2.7)], H, 9, .040, r)
    follaje(P, [(np.array((.15 * s, -.02, 1.455)), np.array((.3 * s, -.2, 1))) for s in SX], None, 7, .036, r)
    return terminar(Q, P, B, body, eyes, teeth, pelo)


# ── Him ────────────────────────────────────────────────────────────────────────────────────────────────────────────

ADELANTE = np.array((0, -.048, -.022))                                # he carries his head low and forward


def mascara(P, B, r):
    """The beaked mask of bark, its burning eyes, the golden crest, the horns and what hangs beside them."""
    C = P.fijo(Head=1)
    o = lambda f: E.poner(f, ADELANTE)
    craneo = E.elipsoide((0, -.030, 1.690), (.080, .108, .092))
    pico = E.barrido([(0, -.085, 1.735), (0, -.148, 1.692), (0, -.198, 1.645), (0, -.220, 1.600), (0, -.222, 1.562)], [.062, .050, .034, .0170, .0020], [.055, .048, .034, .0185, .0020], (0, -1, .35))
    bajo = E.barrido([(0, -.050, 1.612), (0, -.120, 1.585), (0, -.172, 1.545)], [.046, .030, .003], [.028, .020, .003], (0, 0, 1))
    ceja = E.espejo(E.barrido([(.006, -.188, 1.690), (.040, -.158, 1.692), (.080, -.112, 1.716), (.120, -.066, 1.760), (.142, -.040, 1.800)], [.0095, .0140, .0135, .0095, .0012]))
    pomulo = E.espejo(E.barrido([(.020, -.186, 1.630), (.056, -.138, 1.632), (.086, -.080, 1.655), (.112, -.028, 1.700)], [.0070, .0140, .0140, .0015]))
    carrillo = E.espejo(E.barrido([(.044, -.120, 1.610), (.066, -.082, 1.590), (.080, -.040, 1.560), (.092, -.018, 1.520)], [.0120, .0150, .0110, .0015]))
    quilla = E.barrido([(0, -.150, 1.735), (0, -.196, 1.690), (0, -.226, 1.642), (0, -.238, 1.598), (0, -.226, 1.556)], [.006, .008, .006, .004, .001])
    cuenca = E.espejo(E.elipsoide((.044, -.168, 1.662), (.021, .026, .0095), E.eje((-.42, 0, .9), (.9, 0, .42))))
    boca = E.espejo(E.barrido([(.006, -.222, 1.555), (.024, -.170, 1.590), (.050, -.110, 1.608)], [.0035, .0045, .0035]))
    a = E.resta(.003, E.une(.010, craneo, E.une(.008, pico, bajo), ceja, pomulo, carrillo, quilla), cuenca, boca)
    P.pon(astillada(W.talla(E.rugosa(E.rugosa(o(a), .0050, 45, 3, (0, -.5, 1)), .0020, 120, 5, (0, -.5, 1)), .0022, 5200, (0x0a0604, 0x2e1d12, 0x7a5534), (0, -.5, 1), 130, 2, .45, .009), r), C)
    ojo = W.talla(o(E.espejo(E.elipsoide((.043, -.150, 1.662), (.0175, .014, .0056), E.eje((-.42, 0, .9), (.9, 0, .42))))), .0022, 300, (0xffffff,) * 3)
    B.P.pon(ojo, C)
    tz = o_ = np.array((0, -.176, 1.722)) + ADELANTE
    d = np.array((0, -.86, .51))
    G = np.stack([(1, 0, 0), d, (0, .51, .86)], 1)
    abanico(P, C, r, tz, G, ((0, .165, .020, .008, 0), (.045, .125, .012, .006, .10), (-.045, .125, .012, .006, -.10), (.092, .085, .012, .004, .12), (-.092, .085, .012, .004, -.12), (.075, .035, .010, .003, .10), (-.075, .035, .010, .003, -.10), (0, -.055, .013, .010, 0), (.026, -.030, .008, .008, 0), (-.026, -.030, .008, .008, 0)))
    for e, g, luz in ((1, .012, 0), (.62, .018, 1)):                   # the diamond, with its fire
        V = [tz + G @ np.array(v) for v in ((0, g, .068 + .030 * (e - .5)), (.016 * e, g, .040), (0, g, .012 - .012 * (e - .5)), (-.016 * e, g, .040), (0, g + .007, .040))]
        q = facetas(V, [(0, 3, 4), (3, 2, 4), (2, 1, 4), (1, 0, 4)], [np.ones(3)] * 4 if luz else [E.rgb(0xf0c480), E.rgb(0xa8743a), E.rgb(0x7a4f24), E.rgb(0xd8a45c)])
        (B.P if luz else P).pon(q, C)
    for s in SX:                                                       # plates of bark that lie back over the mask, edge to edge
        for q, a in (([(.004, -.222, 1.640), (.022, -.200, 1.680), (.030, -.176, 1.730)], .012), ([(.010, -.205, 1.690), (.050, -.170, 1.708), (.096, -.110, 1.745), (.140, -.050, 1.800)], .015), ([(.014, -.196, 1.712), (.050, -.160, 1.738), (.084, -.100, 1.785), (.110, -.030, 1.840)], .013),
                     ([(.018, -.200, 1.632), (.056, -.150, 1.640), (.092, -.085, 1.668), (.130, -.020, 1.716)], .013), ([(.016, -.200, 1.610), (.050, -.140, 1.612), (.086, -.070, 1.630), (.122, .000, 1.668)], .012), ([(.012, -.206, 1.590), (.044, -.138, 1.588), (.078, -.066, 1.594), (.108, .010, 1.620)], .011),
                     ([(.016, -.206, 1.640), (.016, -.222, 1.605), (.002, -.226, 1.560)], .010), ([(.020, -.150, 1.578), (.040, -.105, 1.580), (.070, -.040, 1.560), (.086, .02, 1.540)], .011), ([(.050, -.125, 1.775), (.080, -.070, 1.800), (.092, .010, 1.830)], .012)):
            c = [np.array((x * s, y, z)) + ADELANTE for x, y, z in q]
            P.pon(astilla(c, (s, -.55, .35), a, (0x2a2019, 0xa08e7a) if q[0][1] < -.203 else ((0x140b06, 0x4a3120), (0x100806, 0x342116))[int(a * 1000) % 2], r, 8, .5, 1, .05, quiebro=.12), C)
    P.pon(astillada(W.talla(E.rugosa(E.barrido([(0, .000, 1.36), (0, -.020, 1.50), (0, -.050, 1.59), (0, -.058, 1.62)], [.060, .056, .052, .040]), .006, 60, 3, (0, 0, 1)), .006, 700, MADERA, (0, 0, 1), 90, 2, .4, .02), r), P.fijo(Neck=1))
    for i in range(34):                                                # sinews of root from the jaw to the breastbone
        t = r.uniform(-1.5, 1.5)
        d = np.array((math.sin(t), -math.cos(t), 0))
        P.pon(astilla([np.array((0, -.055, 1.63)) + d * .045, np.array((0, -.030, 1.52)) + d * .062, np.array((0, -.035, 1.40)) + d * (.085, .070, 0)], d, r.uniform(.009, .016), (CORTEZA, HONDA, CLARA)[i % 3], r, 6, filo=.5), P.fijo(Neck=.8, Chest=.2))
    cu = []
    for q, g in (([(.050, -.105, 1.762), (.104, -.090, 1.790), (.168, -.078, 1.796), (.222, -.080, 1.842), (.226, -.092, 1.910), (.196, -.104, 1.962)], .0205), ([(.150, -.080, 1.800), (.168, -.066, 1.850), (.158, -.062, 1.900)], .0090), ([(.080, -.080, 1.760), (.140, -.040, 1.760), (.196, -.020, 1.782), (.232, -.020, 1.826)], .0110),
                 ([(.040, -.080, 1.780), (.066, -.050, 1.840), (.060, -.040, 1.900), (.078, -.040, 1.940)], .0110), ([(.186, -.030, 1.778), (.222, -.044, 1.774), (.250, -.050, 1.796)], .0062)):
        cu.append(E.barrido(q, [g, g, g * .8, .0032] if len(q) < 6 else [g, g, g, g * .8, g * .5, .0032]))
    P.pon(astillada(W.talla(E.rugosa(o(E.espejo(E.une(.008, *cu))), .0050, 55, 4, (1, 0, .4)), .0023, 4200, (0x100805, 0x3a2415, 0x9a6c40), (1, 0, .4), 120, 3, .35, .009), r), C)
    for s in SX:                                                       # tusks of light wood at the jaw, as on the sheet
        for q, g in (([(.088, -.075, 1.665), (.112, -.072, 1.630), (.106, -.094, 1.590), (.082, -.112, 1.572)], .0085), ([(.092, -.030, 1.650), (.116, -.030, 1.600), (.112, -.048, 1.545), (.094, -.062, 1.512)], .0085)):
            P.pon(raiz([np.array((x * s, y, z)) + ADELANTE for x, y, z in q], g, r, (0x5a3a1c, 0xd2a468), 12, 6, .05, .05), C)
    follaje(P, [(np.array((x * s, y, z)), np.array((x * 8 * s, .6, .3))) for s in SX for x, y, z in ((.075, .06, 1.70), (.080, .07, 1.62), (.05, .09, 1.55), (.03, .10, 1.72))], C, 6, .042, r)
    for i in range(40):                                                # over the skull
        x, y = r.uniform(-.055, .055), r.uniform(-.10, .06)
        p = np.array((x, y - .03, 1.690 + .092 * math.sqrt(max(0, 1 - (x / .08) ** 2 - (y / .108) ** 2)) - .002)) + ADELANTE
        l = r.uniform(.07, .14)
        v = np.array((x * 5, 1, .10 - 3 * max(y, 0)))
        P.pon(astilla([p, p + v * l * .5 + (0, 0, .012), p + v * l], (x * 8, .1, 1), r.uniform(.011, .018), (CORTEZA, CLARA, HONDA)[i % 3], r, filo=.8), C)
    for i in range(230):                                               # the mane: splinters from the crown back and down the neck
        a = r.uniform(.75, 2 * math.pi - .75)
        h = r.random()
        z = 1.775 - .27 * h
        rad = np.array((.080, .108)) * (1 - .25 * (h > .6))
        d = np.array((math.sin(a), -math.cos(a), 0))
        p = np.array((d[0] * rad[0], d[1] * rad[1] - .030 + .012, z)) + ADELANTE * (1 - h * .6)
        l = r.uniform(.07, .17)
        v = d * r.uniform(.10, .60) + (0, .35, -r.uniform(.5, 1.1) + .8 * (h < .25))
        w = C if h < .62 else P.fijo(Neck=.6, Head=.4)
        if i % 3:
            P.pon(astilla([p, p + v * l * .5 + d * .008, p + v * l], d + (0, 0, .3), r.uniform(.009, .017), (CORTEZA, HONDA, CLARA)[i % 3], r, filo=.6), w)
        else:
            P.pon(raiz([p, p + v * l * .5 + d * .012, p + v * l * 1.25 + (0, 0, .02)], .0065, r, CLARA if i % 2 else CORTEZA, 8), w)


def rabo(P, B, r):
    """The tail: from the small of his back out behind and round to his left, a sheaf of roots that ends in curled tips."""
    H = P.fijo(Hips=1)
    c = [(0, .080, .960), (.010, .170, .800), (.050, .260, .580), (.140, .340, .360), (.290, .380, .215), (.470, .350, .165), (.630, .280, .215)]
    C, s = E.curva(c, 90)
    T, A, N = E.marcos(C, (0, 0, 1))
    g = lambda k: float(np.interp(k, (0, .15, .45, .75, 1), (.050, .062, .080, .088, .060)))
    P.pon(W.talla(E.rugosa(E.rugosa(E.barrido(c, [.045, .055, .066, .070, .068, .055, .020]), .010, 22, 3, (0, 0, 0.01) if False else (.4, .4, -.8)), .003, 80, 4, (.4, .4, -.8)), .0065, 3800, (0x0e0805, 0x3c2616, 0x7a5636), (.4, .4, -.8), 70, 2, .4, .02), H)
    for i in range(240):
        k = r.uniform(.02, .93) ** .85
        j = int(k * 89)
        t = r.uniform(0, 2 * math.pi)
        d = A[j] * math.cos(t) + N[j] * math.sin(t)
        l = r.uniform(.12, .22)
        p = C[j] + d * g(k) * .85
        q = C[min(j + int(l * 95), 89)] + T[min(j + int(l * 95), 89)] * max(0, (j + l * 95 - 89) / 95) * 1.0
        q = q + d * g(k) * r.uniform(1.0, 1.55)
        P.pon(astilla([p, (p + q) / 2 + d * .012, q], d, r.uniform(.013, .024), (CORTEZA, HONDA, CLARA, CORTEZA)[i % 4], r, 6, filo=.6), H)
    for i in range(20):                                                # the end: roots that curl up
        t = r.uniform(0, 2 * math.pi)
        d = A[-1] * math.cos(t) + N[-1] * math.sin(t)
        p = C[-10] + d * .035
        l = r.uniform(.12, .24)
        P.pon(raiz([p, p + T[-1] * l * .5 + d * .03, p + T[-1] * l * .85 + d * .05 + (0, 0, .05), p + T[-1] * l * .75 + d * .04 + (0, 0, .10)], .011, r, CLARA if i % 2 else CORTEZA, 11), H)
    for i in range(34):                                                # fire between them
        t, a, n = r.uniform(-1.4, 1.9), int(r.integers(8, 55)), int(r.integers(14, 30))
        j = np.arange(a, min(a + n, 90))
        w = t + np.cumsum(r.normal(0, .13, len(j)))
        D = A[j] * np.cos(w)[:, None] + N[j] * np.sin(w)[:, None]
        B.cinta(C[j] + D * np.array([g(q / 89) * 1.10 + .008 for q in j])[:, None], D, r.uniform(.004, .010), H)


def el():
    import persona_realista as Q
    L.CARAS["sabana-el-libre"] = dict(L.CARAS["sabana-el"], **EL_LIBRE)
    L.RETOQUES["sabana-el-libre"] = L.RETOQUES["sabana-el"]
    body, eyes, teeth = L.desnudo("sabana-el-libre")
    W.curtir(body, Q)
    manazas(body, Q, 1.42)
    encorteza(body, Q, lambda x, y, z: 0 * x, .45, 5, .006)
    T, P, r = W.Torso(body), W.Percha(body, Q), np.random.default_rng(17)
    P.body = body
    M, B = Tronco(T), Brasas(P)
    br, pi = S_.extremidades(P, body)
    n0, m0 = len(P.V), len(B.P.V)
    mascara(P, B, r)
    for lista, i0 in ((P.V, n0), (B.P.V, m0)):                         # a narrower head, as he draws it
        for i in range(i0, len(lista)):
            v = np.array(lista[i], float)
            alto = ss(1.86, 1.74, v[..., 2])                          # (not the horns)
            v[..., 0] = v[..., 0] * (1 - .15 * alto)
            lista[i] = v
    # stone on the chest and the shoulders, bark round it
    todo = R.bvh_of([body])
    for s in SX:
        LOSA = (0x130d08, 0x44301f, 0xb08a5c)
        for t, z, an, al, k, f, g0 in ((.50, 1.392, .098, .040, 0, .001, .42), (.52, 1.340, .088, .050, 1, .008, .30), (.48, 1.290, .084, .036, 0, .006, -.30), (.98, 1.335, .044, .072, 0, .007, .35), (2.25, 1.390, .060, .048, 1, .010, .3), (2.55, 1.325, .054, .060, 0, .012, -.3), (2.1, 1.300, .044, .070, 1, .010, .2), (2.6, 1.225, .044, .050, 0, .010, .3), (.13, 1.300, .026, .062, 0, .008, -.2),
                                       (.30, 1.236, .056, .026, 1, .006, .45), (.29, 1.184, .052, .026, 0, .006, .35), (.27, 1.132, .050, .027, 1, .006, .25), (.25, 1.078, .046, .030, 0, .006, .15), (.24, 1.030, .042, .026, 1, .006, .1),
                                       (.80, 1.225, .036, .062, 0, .004, -.5), (.78, 1.150, .034, .066, 1, .003, -.4), (.72, 1.070, .034, .062, 0, .003, -.3), (1.25, 1.200, .034, .075, 0, .002, -.4), (1.2, 1.09, .034, .075, 0, .002, -.3)):
            p, d = T.en(s * t, z, f)
            x = np.cross((0, 0, 1), d)
            x = x / np.linalg.norm(x)
            g = g0 * s + r.uniform(-.08, .08)
            G = np.stack([x, d, np.cross(d, x)], 1) @ np.array([[math.cos(g), 0, -math.sin(g)], [0, 1, 0], [math.sin(g), 0, math.cos(g)]])
            P.pon(losa(p, G, an, al, r, (0x17110d, 0x4c4036, 0xa89580) if k else LOSA, .15 if z > 1.05 else .20), P.piel(p, 30))
        for i in range(13):                                            # boulders and boughs of the shoulder
            a, h = r.uniform(-1.3, 1.3), r.random()
            p, d = R.land(todo, (.140 * s + .065 * s * h, .055 * math.sin(a), 1.44), (.7 * s * h + .15 * s, .6 * math.sin(a), 1), .10)
            p, d = np.array(p), np.array(d)
            x = np.cross((.2, 1, .1), d)
            x = x / np.linalg.norm(x)
            P.pon(losa(p + d * .006, np.stack([x, d, np.cross(d, x)], 1), r.uniform(.030, .048), r.uniform(.034, .055), r, PIEDRA if i % 3 == 0 else LOSA, .5), P.piel(p, 40))
        for i in range(30):
            a, h = r.uniform(-1.5, 1.5), r.random()
            p = np.array(R.land(todo, (.095 * s + .100 * s * h, .055 * math.sin(a), 1.44), (.35 * s * h, .5 * math.sin(a), 1), .10)[0])
            v = np.array((s * r.uniform(.6, 1), .7 * math.sin(a), r.uniform(-.8, .35)))
            l = r.uniform(.09, .20)
            P.pon(astilla([p, p + v * l * .4 + (0, 0, .026), p + v * l * .75 + (0, 0, .008), p + v * l - (0, 0, .3 * l * r.random())], (0, .2 * math.sin(a), 1), r.uniform(.017, .031), (CLARA, CORTEZA, HONDA, CORTEZA)[i % 4], r, 7, filo=.8), P.piel(p, 40))
        for i in range(9):
            a = -1.3 + 2.6 * i / 8 + r.normal(0, .1)
            p = np.array(R.land(todo, (.150 * s, .050 * math.sin(a), 1.44), (.15 * s, .5 * math.sin(a), 1), .10)[0])
            rama(P, p, (s * r.uniform(.6, 1), .9 * math.sin(a), r.uniform(-.8, .15)), r.uniform(.16, .30), r.uniform(.010, .015), r, P.piel(p, 40), (CLARA, CORTEZA)[i % 2])
        follaje(P, [(np.array((x * s, y, 1.495 - .45 * (x - .1))), np.array((.4 * s, y * 4, 1))) for x, y in ((.12, -.06), (.16, .02), (.19, -.05), (.14, .05), (.20, .04), (.10, .05), (.17, -.08))], None, 30 if s < 0 else 9, .080 if s < 0 else .060, r)
        A, g = br[s], pi[s]
        for i in range(16):                                            # plates over the shoulder's muscle
            t, z = r.uniform(0, 2 * math.pi), 1.25 + .15 * i / 15
            p, d = A.en(t, z, .004)
            x = np.cross((0, 0, 1), d)
            x = x / (np.linalg.norm(x) + 1e-9)
            P.pon(losa(p, np.stack([x, d, np.cross(d, x)], 1), r.uniform(.020, .030), r.uniform(.034, .052), r, LOSA, .22), P.piel(p, 30))
        cubrir(P, A, 1.40, 1.15, 28, .120, .0240, r, .05)
        cubrir(P, A, 1.15, .94, 30, .120, .0235, r, .08)
        cubrir(P, A, 1.00, 1.16, 14, .100, .0130, r, .45, 1, (CLARA, CORTEZA))
        garras_mano(P, body, s, r, .074)
        cubrir(P, g, .62, .42, 30, .130, .0220, r, .10)
        cubrir(P, g, .46, .18, 36, .130, .0265, r, .06)
        cubrir(P, g, .13, .32, 20, .120, .0190, r, .9, 1, (CLARA, CORTEZA), filo=1)
        cubrir(P, g, .34, .50, 10, .090, .0160, r, .9, 1, (CLARA, CORTEZA), (-1.2, 1.2))
        garras_pie(P, g, s, r)
        for t, z, l in ((.5, 1.00, .20), (2.2, .95, .18), (4.0, 1.16, .16), (1.3, 1.18, .15), (5.2, 1.02, .16)):
            B.grieta(A, t * s, z, l, r, .0042, .010)
        for t, z, l in ((.2, .46, .20), (1.3, .28, .24), (3.3, .32, .24), (5.2, .22, .20), (.9, .52, .20)):
            B.grieta(g, t * s, z, l, r, .0046, .012)
        for t, z, l in ((.10, 1.33, .10), (.45, 1.22, .14), (.9, 1.05, .20), (1.3, 1.20, .16), (2.4, 1.18, .20), (2.7, 1.32, .12)):
            B.grieta(M, t * s, z, l, r, .0036, .014, ramas=1)
    cubrir(P, M, 1.47, 1.02, 170, .110, .0180, r, .18, t=(1.0, 2 * math.pi - 1.0))
    for i in range(56):                                                # fibres of bark between the slabs, down and inwards
        t, z = r.uniform(-1.3, 1.3), r.uniform(1.06, 1.42)
        q = [T.en(t * (1 - .30 * k), z - .055 * k, .005) for k in (0, .5, 1)]
        P.pon(astilla([v[0] for v in q], q[1][1], r.uniform(.008, .014), (CORTEZA, CLARA, HONDA)[i % 3], r, filo=.5), P.piel(q[1][0], 20))
    # the star of fire: on the breastbone, and greater between the shoulder blades
    for t, z, e in ((0, 1.345, .62), (math.pi, 1.345, 1.35)):
        p, d = T.en(t, z, .034 if t else .022)
        lado = np.cross(d, (0, 0, 1))
        for v, l, w in (((0, 0, 1), .080, .0090), ((0, 0, -1), .130, .0095), (lado, .070, .0070), (-lado, .070, .0070), (lado * .6 + (0, 0, .6), .040, .0045), (-lado * .6 + (0, 0, .6), .040, .0045), (lado * .6 - (0, 0, .6), .045, .0045), (-lado * .6 - (0, 0, .6), .045, .0045)):
            k = np.linspace(0, 1, 7)
            q = p + np.outer(k, np.asarray(v, float)) * l * e + np.outer(np.sin(k * 9), lado) * .0025
            V = np.concatenate([q - np.cross(d, v) * (w * e * (1 - k) + .0003)[:, None], q + np.cross(d, v) * (w * e * (1 - k) + .0003)[:, None]])
            B.P.pon((V, [(i, i + 1, i + 8, i + 7) for i in range(6)] + [(i + 7, i + 8, i + 1, i) for i in range(6)], np.ones((14, 3))), P.fijo(Chest=1))
    H = P.fijo(Hips=1)
    F = S_.Falda(P, T, .972)
    S_.faldon(P, F, r)
    for i in range(80):                                                # the belt of roots
        t = 2 * math.pi * i / 80 + r.random() * .1
        f = r.uniform(.009, .020)
        z = r.uniform(.965, 1.030)
        q = [F.en(t + k * r.uniform(.14, .24), z - .012 * k + r.uniform(-.008, .008), f + .006 * k)[0] for k in range(3)]
        P.pon(astilla(q, F.en(t + .2, z)[1], r.uniform(.011, .020), (CLARA, CORTEZA, HONDA)[i % 3], r, filo=.6), H)
    p, d = F.en(0, .985, .026)
    x = np.cross((0, 0, 1), d)
    x = x / np.linalg.norm(x)
    abanico(P, H, r, p, np.stack([x, d, np.cross(d, x)], 1), ((0, -.215, .024, .016, 0), (.045, -.130, .015, .012, .05), (-.045, -.130, .015, .012, -.05), (.080, .095, .015, .014, -.10), (-.080, .095, .015, .014, .10), (.115, .045, .014, .010, -.05), (-.115, .045, .014, .010, .05), (.040, .050, .012, .016, 0), (-.040, .050, .012, .016, 0), (0, .050, .015, .020, 0)))
    follaje(P, [F.en(t, 1.000, .024) for t in (.5, .85, 1.3, 1.9, -.55, -.95, -1.4, -2.0, 2.6)], H, 14, .054, r)
    ls = [(r.uniform(-math.pi, math.pi), r.uniform(.22, .42), r.uniform(.036, .058), .014, .06) for _ in range(26)]
    ls += [(t + r.uniform(-.1, .1), r.uniform(.46, .74), r.uniform(.050, .080), .022, .17) for t in np.linspace(.62, 2 * math.pi - .62, 24)]
    ls += [(t, l, w, .026, .03) for t, l, w in ((0, .60, .034), (.16, .50, .028), (-.16, .52, .028), (.32, .44, .026), (-.32, .46, .026))]
    ls += [(r.uniform(-math.pi, math.pi), r.uniform(.30, .62), r.uniform(.014, .024), .036, .17) for _ in range(16)]
    ls = [q for q in ls if not (.22 < abs((q[0] + math.pi) % (2 * math.pi) - math.pi) < .66 and q[1] > .42)]   # open over the thighs
    falda_hojas(P, F, r, ls, (CORTEZA, HONDA, CORTEZA, CLARA), .02)
    for t in (.4, -.5, 1.0, -1.2, 1.8, -1.9, 2.6, -2.7):
        c, d = F.baja(t, .48, .040, .10)
        c2, _ = E.curva(c, 16)
        B.cinta(c2 + np.outer(np.sin(np.arange(16) * 1.9), np.cross(d, (0, 0, 1))) * .005, np.repeat([d], 16, 0), .0042, F.pesos(np.repeat(c2, 2, 0)))
    rabo(P, B, r)
    piedras(P, r, H)
    for o in eyes + teeth:
        bpy.data.objects.remove(o)
    return terminar(Q, P, B, body, [], [], [], sin_cabeza=True)


def terminar(Q, P, B, body, eyes, teeth, pelo, sin_cabeza=False):
    print("TRI por parte", P.cuenta)
    traje, brasas = P.malla("corteza", E.material("corteza", .78, 0, .2)), B.malla()
    fuera = P.W["FootLeft"] + P.W["FootRight"] > .6
    if sin_cabeza:
        fuera |= P.W["Head"] > .6
    L.quitar(body, fuera)
    R.apply_mod(body, "DECIMATE", ratio=.08 if sin_cabeza else .16)
    if not sin_cabeza:
        L.luz_suave(body, eyes)
    E.oclusion([traje] + pelo[1:], [traje, body] + pelo, .07, 12, .60)
    todo = [body] + eyes + teeth + pelo + [traje, brasas]
    S_.menor(todo, .86 if sin_cabeza else .90)
    Q.game_rig(todo)
    return todo


if __name__ == "__main__":
    S_.hacer({"ella": ella, "el": el}[sys.argv[3]], sys.argv[1:])
