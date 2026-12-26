"""Kushal's clothes, hair and shoes, from his design sheet (Berón, 2026-12-23). See lamina_base.py for the toolkit."""
import math

import numpy as np

from lamina_base import (LADOS, TAU, Lienzo, Monton, alisar, borla, bvh_rejilla, cinta, curva, lienzo_metal, lienzo_pelo, linea, material, mechon, otra_pierna, pestanas,
                         quitar_piel, ruido, suave, torno, zapato_corte)

MORADO, MORADO_OSC, MARINO, VERDE, VINO = 0x54205f, 0x33183f, 0x201d3c, 0x1b3432, 0x66213f
ORO, CUERO, GUANTE, LONA, GOMA, ROJO = 0xb48444, 0x4a3026, 0x38303a, 0x3a3248, 0xcfc2ba, 0x8e2237
CADERA = {"Hips": 1.0}


def signos(L, u, v, cajas, color, ancho, seed=2):
    """The sheet's worn golden writing: loose hooks, moons and strokes, each inside a box (centre and size, in the
    cloth's own metres u, v)."""
    g = np.random.default_rng(seed)
    formas = [[(-.4, .5), (.3, .4), (-.2, 0), (.4, -.1), (.1, -.5)], [(-.5, -.2), (-.1, .4), (.2, -.1), (.5, .4)],
              [(.3, .45), (-.3, .35), (-.42, 0), (-.25, -.38), (.32, -.42)], [(-.45, .3), (.45, .3), (.05, .28), (0, -.45)],
              [(-.4, -.45), (-.35, .4), (.35, .1), (-.3, -.05)], [(-.5, .1), (-.2, -.3), (.1, .2), (.4, -.25), (.5, .1)],
              [(0, .5), (.1, .1), (.45, 0), (.1, -.1), (0, -.5), (-.1, -.1), (-.45, 0), (-.1, .1), (0, .5)]]
    for i, (cu, cv, s) in enumerate(cajas):
        a, f = g.uniform(-.5, .5), np.array(formas[(i * 3 + seed) % len(formas)], float)
        f = f @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]) * s
        p = np.c_[f, np.zeros(len(f))]
        q = linea(p, 14)[:, :2] + (cu, cv)
        L.trazo(q, ancho * g.uniform(.7, 1.2), color, u, v, alfa=g.uniform(.65, .95), borde=ancho * .5)


def tela_oro(w, h, W, H, base, seed, alfa=1.0, franja=True, espinas=True):
    """The scarf's and the sash's cloth: worn, with golden signs, and a double line near its end (v=0)."""
    L = Lienzo(w, h, base)
    u, v = (L.U - .5) * W, L.V * H
    g = np.random.default_rng(seed)
    L.tela(0.16, seed)
    luz = 0xb87a48
    for i, z in enumerate(np.arange(.13, H - .02, .062)):                  # broken wandering lines, now one way, now the other
        sg, x = (1 if i % 2 else -1), np.linspace(-W / 2, W / 2, 9)
        p = linea(np.c_[x, z + sg * x * .45 + g.uniform(-.010, .010, 9), np.zeros(9)], 40)[:, :2]
        c0, c1 = sorted(g.uniform(0, 40, 2).astype(int))
        for tr in (p[:max(c0, 6)], p[min(max(c0 + 5, 8), 30):]):
            L.trazo(tr, .0026, luz, u, v, alfa=.9, borde=.0012)
    for z in np.arange(.155, H - .02, .048):
        for q in range(max(1, int(W / .050))):
            c = np.array([(q + .5) * .050 - int(W / .050) * .025 + g.uniform(-.012, .012), z + g.uniform(-.014, .014)])
            t, R, a0 = g.integers(0, 5), g.uniform(.008, .014), g.uniform(0, TAU)
            if t < 2:                                                      # a moon
                a = np.linspace(a0, a0 + 4.0, 14)
                L.trazo(np.c_[c[0] + R * np.cos(a), c[1] + R * np.sin(a)], .0030, luz, u, v, alfa=.9, borde=.0012)
            elif t == 2:                                                   # a hook that opens
                a = np.linspace(a0, a0 + 5.2, 16)
                L.trazo(np.c_[c[0] + R * (1.4 - .22 * (a - a0)) * np.cos(a), c[1] + R * (1.4 - .22 * (a - a0)) * np.sin(a)], .0024, luz, u, v, alfa=.85, borde=.0012)
            else:                                                          # strokes
                f = np.array([math.cos(a0), math.sin(a0)])
                L.trazo([c - f * R, c + (f[1] * R * .5, -f[0] * R * .5), c + f * R], .0026, luz, u, v, alfa=.85, borde=.0012)
    if franja:
        for z, a in ((.018, .003), (.070, .0024)):
            L.trazo([(-W / 2 - .01, z + .004), (-W / 6, z - .003), (W / 6, z + .004), (W / 2 + .01, z)], a, ORO, u, v, alfa=.9)
    if espinas:
        p = [(-W / 2 + i * W / 7, .028 + (.030 if i % 2 else 0)) for i in range(8)]
        L.trazo(p, .0024, ORO, u, v, alfa=.85)
    borde = suave(.006, 0, W / 2 - np.abs(u))
    L.c *= (1 - .45 * borde)[..., None]
    L.c *= (.86 + .28 * ruido(w, h, 40, 60, seed + 5))[..., None]
    return L


def sol(L, x, y, R, color, donde):
    """The emblem on his back: a sun of fine rays round an eye-shaped seal."""
    A, B = L.X - x, L.Z - y
    r, a = np.hypot(A, B), np.arctan2(B, A)

    def anillo(q, w):
        L.tinta(np.clip(.5 - (np.abs(r - q) - w / 2) / .0008, 0, 1) * donde, color, .92)
    anillo(.52 * R, .040 * R), anillo(.435 * R, .018 * R), anillo(.17 * R, .045 * R)
    for i in range(16):
        d = np.abs((a - TAU * i / 16 + math.pi) % TAU - math.pi) * r
        largo = R if i % 4 == 0 else .90 * R if i % 2 == 0 else .76 * R
        an = (.062 if i % 2 == 0 else .044) * R * np.clip((largo - r) / (largo - .56 * R), 0, 1)
        L.tinta(np.clip(.5 + (an - d) / .0008, 0, 1) * (r > .56 * R) * (r < largo) * donde, color, .92)
    for q in range(4):                                                     # the broken inner ring, turning
        t = np.linspace(.25, 1.35, 10) + q * math.pi / 2
        L.trazo(np.c_[x + (.33 - .05 * (t - t[0])) * R * np.cos(t), y + (.33 - .05 * (t - t[0])) * R * np.sin(t)], .030 * R, color, donde=donde)
    for s in (1, -1):
        t = np.linspace(0, math.pi, 12)
        L.trazo(np.c_[x + .36 * R * np.cos(t), y + s * .21 * R * np.sin(t)], .030 * R, color, donde=donde)
        L.trazo([(x + s * .36 * R, y), (x + s * .435 * R, y)], .04 * R, color, donde=donde)
        L.trazo([(x, y + s * .21 * R), (x, y + s * .435 * R)], .04 * R, color, donde=donde)


def vestir(body, eyes, P, C):
    partes = []
    oro, cuero = Monton("metal", (.05, .45, .05, .45)), Monton("cuero")
    th0 = np.linspace(-math.pi, math.pi, 72, endpoint=False)

    # ── T-shirt: loose trunk with a round neck, and wide straight sleeves ──
    def tronco(th, s, holgura, z0=1.30):
        o, d, r = torno(C.tronco, (0, -.01), th, s, z0)
        return o, d, r + holgura

    def arriba(th, cuello, s1=1.60):
        """How far up each column goes before the neck's opening: cuello=(y, radius x, radius y before, height behind)."""
        s = np.linspace(1.36, s1, 40)
        T, S = np.meshgrid(th, s)
        o, d, r = tronco(T, S, .008)
        p = o + d * r[..., None]
        y = p[..., 1] - cuello[0]
        q = np.where(y > 0, (np.abs(p[..., 0]) < cuello[1]) & (p[..., 2] > cuello[3]), np.hypot(p[..., 0] / cuello[1], y / cuello[2]) < 1)
        return s[np.where(q.any(0), q.argmax(0), len(s) - 1)]

    def suaviza(a, n=4, cerrado=True):
        for _ in range(n):
            a = (np.roll(a, 1) + 2 * a + np.roll(a, -1)) / 4 if cerrado else np.convolve(np.pad(a, 1, mode="edge"), [.25, .5, .25], "valid")
        return a
    top = suaviza(arriba(th0, (-.018, .070, .070, 1.472)))
    v = np.linspace(0, 1, 40)[:, None]
    T, S = np.broadcast_to(th0, (40, 72)), 1.02 + (top - 1.02) * v
    o, d, r = tronco(T, S, .011)
    arr = .0035 * np.sin(5 * T + 26 * S) * suave(1.36, 1.15, S)
    G = o + d * (alisar(r, 3, True) + arr)[..., None]
    L = Lienzo(512, 512, MARINO, G, True)
    L.tela(.04, 3), L.pliegues(arr, .14)
    L.tinta((L.V > .965) * 1.0, 0x1a1838, .8), L.tinta((np.abs(L.V - .962) < .003) * 1.0, 0x100e22, .8)
    M = Monton("camiseta")
    M.rejilla(G, ("piel", ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight", "ShoulderLeft", "ShoulderRight", "Head")), True, dentro=.003, uv=(0, .98, 0, 1))      # (the vest's weights: it must not come through it)
    L.c[:, int(.985 * 512):] = rgbf(MARINO)
    for k, s in LADOS:
        th = np.linspace(-math.pi, math.pi, 32, endpoint=False)
        z = np.linspace(1.245, 1.535, 22)
        T, Sz = np.meshgrid(th, z)
        o, d, r = torno(C.brazo[k], C.eje_brazo[k], T, Sz, 1.385, .15)
        hol = .004 + .003 * suave(1.40, 1.22, Sz) + .003 * np.clip(np.sin(T) * k, 0, 1) * np.exp(-((Sz - 1.325) / .050) ** 2)
        arr = .0022 * np.sin(3 * T * k + 40 * Sz + 1) * suave(1.44, 1.30, Sz)
        A = o + d * (alisar(np.where(Sz < 1.385, .0475 + .009 * suave(1.385, 1.245, Sz), np.maximum(r, .034)), 6, True) + hol + arr)[..., None]
        A[..., 0] = np.where(A[..., 0] * k < .13, .13 * k, A[..., 0])
        M.rejilla(A, ("piel", ("Hand" + s, "Head", "Neck")), True, dentro=.003, uv=(.05, .45, .04, .5))
    partes.append(M.objeto(C, material("camiseta", L, rough=.9)))

    # ── Sleeveless vest: open, cropped at the waist, frayed armholes, four pockets, the sun on its back ──
    hueco = .40                                                           # (half the opening, radians)
    nu, nv = 110, 56
    u = np.linspace(0, 1, nu)
    th = hueco + (TAU - 2 * hueco) * u
    top = suaviza(arriba((th + math.pi) % TAU - math.pi, (-.010, .078, .078, 1.462)), 4, False)
    v = np.linspace(0, 1, nv)[:, None]
    zb = 1.088 + .010 * np.cos(th)
    T, S = np.broadcast_to(th, (nv, nu)), zb + (top - zb) * v
    o, d, r = tronco(T, S, .022)
    r = alisar(r, 5)
    for i in range(nv - 2, -1, -1):                                       # (it hangs straight from the chest)
        baja = S[i] < 1.30
        r[i] = np.where(baja, np.maximum(r[i], r[i + 1] * .990), r[i])
    ab = np.minimum(u, 1 - u) * (TAU - 2 * hueco)
    arr = (.0035 * np.sin(4 * T + 30 * S) + .003 * np.sin(9 * T - 17 * S)) * suave(1.42, 1.25, S)
    r = r + arr + .006 * suave(.25, 0, ab) * suave(1.45, 1.2, S)
    V = o + d * r[..., None]
    L = Lienzo(2048, 1024, MORADO, V)
    ath = np.abs(L.campo(np.where(T > math.pi, TAU - T, T)))
    esp = suave(1.75, 1.95, ath)
    L.tinta(esp, MORADO_OSC, .62)
    L.tela(.05, 11), L.pliegues(arr, .20)
    L.c *= (.90 + .2 * ruido(2048, 1024, 70, 40, 5))[..., None]
    X, Z = np.abs(L.X), L.Z
    fr = (L.Y < -.02) & (ath < 1.4)
    osc, claro = 0x2c0f38, 0x8a4a9a
    for xs, zt, w, h in ((.098, 1.352, .064, .074), (.100, 1.196, .070, .082)):       # pockets: bag, flap, button
        def q(a, b):
            return (xs + a * w / 2 + (.006 if zt < 1.3 else 0) * (b), zt - b * h)
        bol = [q(-1, .12), q(1, .12), q(1, .9), q(.6, 1), q(-.6, 1), q(-1, .9)]
        L.tinta(L.dentro(bol, X, Z, fr) * 1.0, 0x6c2c80, .55)
        L.trazo(bol, .0030, osc, X, Z, fr, cerrado=True)
        sol_ = [q(-1.06, 0), q(1.06, 0), q(1.06, .22), q(0, .42), q(-1.06, .22)]
        L.tinta(L.dentro([(a, b - .004) for a, b in sol_], X, Z, fr) * 1.0, osc, .65)
        L.tinta(L.dentro(sol_, X, Z, fr) * 1.0, 0x6f2f84, .95)
        L.trazo(sol_, .0028, osc, X, Z, fr, cerrado=True)
        L.trazo([q(-.95, .16), q(0, .34), q(.95, .16)], .0010, claro, X, Z, fr, alfa=.6)
        L.trazo([q(0, .5), q(0, .95)], .0016, osc, X, Z, fr, alfa=.7)
        L.tinta((np.hypot(X - q(0, .3)[0], Z - q(0, .3)[1]) < .0042) * fr, 0x2c1634)
        L.tinta((np.hypot(X - q(0, .3)[0], Z - q(0, .3)[1]) < .0030) * fr, 0x9a6a3c)
    dbor = L.campo(np.minimum(ab, 9) * r)                                  # (metres from the front edge)
    L.trazo([(.026, 1.0), (.026, 1.5)], .0018, osc, dbor, Z)
    L.trazo([(.023, 1.0), (.023, 1.5)], .0009, claro, dbor, Z, alfa=.5)
    for z in (1.115, 1.180, 1.245, 1.310, 1.375):
        m = np.hypot(dbor - .013, Z - z)
        L.tinta(np.clip((.0052 - m) / .0008, 0, 1) * fr, 0x24102e), L.tinta(np.clip((.0038 - m) / .0008, 0, 1) * fr, 0xa8783c)
    alto = L.campo(S - zb)
    L.trazo([(-9, .020), (9, .020)], .0022, osc, ath, alto), L.trazo([(-9, .003), (9, .003)], .004, osc, ath, alto)
    L.tinta(suave(.003, 0, np.abs(alto - .017)) * .4, claro)
    L.trazo([(.0, 1.418), (.17, 1.405)], .0022, osc, X, Z, L.Y > .0)       # the yoke's seam behind, and the side seams
    L.trazo([(1.72, 1.0), (1.60, 1.24)], .012, osc, ath, Z, alfa=.8)
    atras = L.Y > .01
    sol(L, -.012, 1.275, .096, ORO, atras)
    # the armholes: an oval cut through the cloth, with a grey ragged edge
    g = ruido(2048, 1024, 260, 130, 21) * .55 + ruido(2048, 1024, 600, 280, 22) * .45
    ax, bz = np.abs(L.X) - .148 - .012 * suave(1.36, 1.44, L.Z), L.Z - 1.262
    q = np.minimum(ax, bz) - .012 * np.exp(-((ax - bz) / .02) ** 2)       # (metres into the hole)
    L.tinta(suave(-.016, -.009, q + .012 * (g - .5)), 0x54465a, .95)
    L.c *= (1 - .45 * np.exp(-((q + .017 - .006 * (g - .5)) / .0018) ** 2))[..., None]
    L.a = np.where(q > .010 * (g - .5), 0, 1).astype(np.float32)
    flecos = Monton("flecos")
    al = np.random.default_rng(3)
    for k, _ in LADOS:
        jj, ii = np.nonzero((np.abs(q) < .0016) & (L.X * k > 0))
        p = np.stack([L.X[jj, ii], L.Y[jj, ii], L.Z[jj, ii]], 1)
        ang = np.arctan2(p[:, 2] - 1.36, p[:, 1])
        for a0 in np.linspace(-math.pi, math.pi, 92, endpoint=False) + al.uniform(-.02, .02, 92):
            j = np.argmin(np.abs(ang - a0))
            if abs(ang[j] - a0) > .06:
                continue
            q0, f = p[j], np.array([.55 * k, math.cos(a0) * -.25, .25 * math.sin(a0) + .15])
            q0 = q0 - f * .012
            l = al.uniform(.022, .048)
            d_ = np.array([0, -math.sin(a0), math.cos(a0)]) * al.uniform(-.012, .012)
            mechon(flecos, [q0, q0 + f * l * .55 + d_ * .4, q0 + f * l + d_ + (0, 0, -.25 * l)], al.uniform(.008, .016), .0022, (.4 * k, math.cos(a0) * .8, math.sin(a0) * .8), n=5, raiz=1.1, m=4,
                   peso=("piel", ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight", "ShoulderLeft", "ShoulderRight", "Head")), uv=(0, 1))
    tex = lienzo_pelo(0x5a4c5e, 0x8c7e8c, 9, 64, 64)
    partes.append(flecos.objeto(C, material("flecos", tex, rough=.95)))
    borde = (alto < .006 * (g > .62))
    L.a = np.where(borde, 0, L.a)
    M = Monton("chaleco")
    M.rejilla(V, ("piel", ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight", "ShoulderLeft", "ShoulderRight", "Head")), dentro=.0045)
    partes.append(M.objeto(C, material("chaleco", L, rough=.88, corte=True)))

    # the turned-down collar, with its points open on the chest
    nu = 60
    u = np.linspace(0, 1, nu)
    a = .52 + (TAU - 1.04) * u
    pto = suave(.16, 0, np.minimum(u, 1 - u))
    base = V[-1]
    bx = np.stack([np.interp(u, np.linspace(0, 1, V.shape[1]), base[:, k]) for k in range(3)], 1)
    n2 = np.stack([bx[:, 0], bx[:, 1] + .01], 1)
    n2 /= np.linalg.norm(n2, axis=1)[:, None]
    filas = []
    for t, (sal, sube) in zip(np.linspace(0, 1, 7), ((-.003, -.004), (-.004, .007), (-.001, .014), (.006, .014), (.013, .005), (.020, -.007), (.025, -.019))):
        baj = pto * suave(.5, 1, t)
        filas.append(np.c_[bx[:, 0] + n2[:, 0] * (sal + .012 * baj) + np.sign(bx[:, 0]) * .022 * baj, bx[:, 1] + n2[:, 1] * (sal + .010 * baj) - .006 * baj, bx[:, 2] + sube - .022 * baj])
    K = np.array(filas)
    L = Lienzo(512, 64, MORADO, K)
    L.tela(.12, 8)
    L.tinta((L.V > .86) * (L.V < .90) * 1.0, osc, .8), L.tinta((L.V > .97) * 1.0, osc, .8)
    M = Monton("cuello")
    M.rejilla(K, ("piel", ("Head", "ShoulderLeft", "ShoulderRight")), dentro=.003)
    partes.append(M.objeto(C, material("cuello", L, rough=.88)))

    # ── Trousers: loose, low crotch, creased, gathered over the shoe; the torn knees show the leg ──
    M = Monton("pantalon")
    telas = []
    Ls = []
    for k, s in LADOS:
        th = np.linspace(-math.pi, math.pi, 56, endpoint=False)
        z = np.concatenate([np.linspace(.176, .33, 26), np.linspace(.34, .84, 30), np.linspace(.86, 1.075, 12)])
        T, Sz = np.meshgrid(th, z)
        pie = C.eje_pierna[k]

        def eje(q, k=k, pie=pie):
            c = pie(np.minimum(q, .80))
            f = suave(.60, .86, q)[..., None]
            return c * (1 - f) + np.stack([np.full(q.shape, .070 * k), np.full(q.shape, -.012)], -1) * f
        o, d, r = torno(C.pierna[k], eje, T, Sz, plano=k)
        rad = curva([(.17, .050), (.20, .058), (.235, .068), (.285, .074), (.36, .064), (.50, .066), (.66, .076), (.80, .087), (.90, .092), (.98, .080), (1.08, .040)], Sz)
        r = np.maximum(alisar(r, 4, True) + .012, rad * (1 + .05 * np.cos(T)))
        lim = np.where(d[..., 0] * k < -1e-6, o[..., 0] * k / np.maximum(-d[..., 0] * k, 1e-6), 9)
        r = np.where(Sz > .74, np.minimum(r, np.maximum(lim - .001, .01)), np.minimum(r, np.maximum(lim - .006 - .02 * suave(.74, .55, Sz), .01)))
        tb = T * k
        arr = .0065 * np.sin(TAU * (Sz / .052) + 1.7 * np.sin(tb + .5) + .9 * np.sin(2 * tb)) * suave(.36, .24, Sz) * suave(.176, .20, Sz)
        arr += .0060 * np.sin(2.0 * tb + 13 * Sz + 1.2 * np.sin(9 * Sz)) * suave(.28, .42, Sz) * suave(1.0, .85, Sz)
        arr += .0035 * np.sin(5 * tb - 21 * Sz) * suave(.26, .40, Sz) * suave(1.0, .85, Sz)
        arr += .0028 * np.sin(TAU * Sz / .085 + 2.2 * np.abs(tb)) * suave(.62, .72, Sz) * suave(.88, .78, Sz) * suave(1.8, .2, np.abs(tb))
        G = o + d * (r + arr * suave(0, .02, lim - r + .012))[..., None]
        telas.append(G)
        L = Lienzo(768, 1024, VERDE, G, True)
        L.tela(.03, 30 + k), L.pliegues(arr, .13)
        L.c *= (.96 + .08 * ruido(768, 1024, 60, 90, 6))[..., None]
        L.trazo([(math.pi / 2, .1), (math.pi / 2, 1.1)], .010, 0x0f2422, L.campo(T * k), L.Z, alfa=.55)
        L.tinta((np.abs(L.Z - .194) < .0022) * 1.0, 0x0f2422, .7)
        tt = L.campo(T * k) * .075
        for t0, z0, t1, z1, cu in ((.2, .86, .9, .66, .1), (-.4, .82, .1, .60, -.1), (1.2, .92, 1.7, .70, .1), (-.9, .84, -.5, .70, .1), (.9, .58, .3, .47, .15), (-.6, .44, .3, .36, -.1), (1.5, .50, .8, .40, .1), (-.2, .345, .8, .31, .15),
                                   (.6, .300, -.5, .262, -.15), (-1.1, .300, -.2, .285, .1), (1.4, .285, .5, .245, .1), (-.9, .250, .3, .228, -.1), (2.6, .80, 2.3, .62, .1), (-2.6, .74, -2.2, .56, .1), (2.8, .40, 2.1, .33, .1), (-2.9, .30, -2.0, .27, .1), (2.4, .27, -3.0 + TAU, .245, .1)):
            q_ = linea([(t0 * .075, z0, 0), ((t0 + t1) / 2 * .075 + cu * .06, (z0 + z1) / 2, 0), (t1 * .075, z1, 0)], 10)[:, :2]
            d_ = L.dist(q_, tt, L.Z)
            f_ = suave(z1 - .005, z1 + (z0 - z1) * .3, L.Z) * suave(z0 + .005, z0 - (z0 - z1) * .3, L.Z)
            L.tinta(np.exp(-(d_ / .0045) ** 2) * f_, 0x0c1a1a, .45), L.tinta(np.clip(.5 + (.0011 - d_) / .0008, 0, 1) * f_, 0x081212, .75)
        # the tears: ragged holes with pale threads (his right knee, large, and a smaller one lower on the left leg's side)
        g = ruido(768, 1024, 60, 90, 40 + k) * .55 + ruido(768, 1024, 150, 220, 41 + k) * .45
        TT = L.campo(np.unwrap(T, axis=1))
        rotos = [(-.10, .520, .34, .062)] if k < 0 else [(.40, .440, .30, .044)]
        for t0, zc, dt, dz in rotos:
            q = np.abs((TT * k - t0 + .25 * (L.Z - zc) / dz * dt) / dt) ** 1.3 + np.abs((L.Z - zc) / dz) ** 1.2 - 1
            q2 = q + 1.1 * (g - .5)
            L.tinta(suave(.50, .34, q2), 0x42585a, .85)
            L.tinta(suave(.30, .12, q2) * (np.sin(TT * 160 + 30 * g) > -.2), 0x7a8a86, .45)
            L.c *= (1 - .6 * np.exp(-((q2 - .52) / .06) ** 2))[..., None]
            L.a = np.where(q2 < .06, 0, L.a).astype(np.float32)
        filo = L.Z < .177 + .004 * g
        L.a = np.where(filo, 0, L.a)
        Ls.append(L)
        M.rejilla(G, ("piel", ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight") + otra_pierna(k)), True, uv=(0, .5, 0, 1) if k > 0 else (.5, 1, 0, 1))
    J = Lienzo(1536, 1024, VERDE)
    J.c, J.a = np.concatenate([Ls[0].c, Ls[1].c], 1), np.concatenate([Ls[0].a, Ls[1].a], 1)
    partes.append(M.objeto(C, material("pantalon", J, rough=.92, corte=True)))

    # ── The green sash: wound round the hips over trousers and shirt, tied at his right, with a long embroidered tail ──
    M = Monton("fajin")
    nu = 90
    a = np.linspace(-math.pi, math.pi, nu, endpoint=False)
    vueltas = ((1.060, .034, .040, .10, 0.0), (1.028, .036, .034, -.16, 1.4))
    for i, (zc, h, sale, inc, fa) in enumerate(vueltas):
        t = np.linspace(-1, 1, 11)
        T, Tt = np.meshgrid(a, t)
        S = zc + inc * .16 * np.sin(T) + h * Tt - .010 * np.cos(T)
        o, d, r = torno(C.tronco, (0, -.012), T, np.clip(S, .9, 1.2))
        r = np.maximum(alisar(r, 6, True), .105)
        arr = .0042 * np.sin(6.5 * Tt + 1.6 * np.sin(T + fa) + fa) + .0020 * np.sin(13 * Tt - 2 * T)
        q = r + sale - .014 * np.abs(Tt) ** 3 + arr
        G = o + d * q[..., None]
        G[..., 2] = S
        M.rejilla(G, CADERA, True, uv=(0, .98, .01 + .16 * i, .165 + .16 * i))
    W_ = .80
    tex = Lienzo(1024, 1536, VERDE)
    banda = tex.V < 1 / 3
    tex.tela(.14, 50)
    g = np.random.default_rng(4)
    signos(tex, tex.U * W_, tex.V * .42, [(g.uniform(0, W_), g.uniform(.01, .13), .034) for _ in range(24)], 0xa88448, .0028, 9)
    pl = np.sin(6.5 * (((tex.V % .16) / .16) * 2 - 1) + 1.6 * np.sin(tex.U * TAU))
    tex.c *= np.where(banda, 1 - .28 * suave(-.2, -1, pl), 1)[..., None]
    # (upper half of the picture: the tails)
    cola = tela_oro(1024, 1024, .13, .52, 0x1f3d38, 12)
    tex.c[512:] = cola.c
    colas = [([(-.060, -.140, 1.040), (-.066, -.168, .985), (-.072, -.166, .86), (-.080, -.158, .70)], [(0, .040), (.25, .075), (1, .105)], .010, .0),
             ([(-.085, -.128, 1.035), (-.112, -.150, .96), (-.135, -.140, .80), (-.150, -.118, .575)], [(0, .036), (.3, .080), (1, .115)], .012, 1.2),
             ([(-.150, -.060, 1.02), (-.178, -.060, .92), (-.182, -.040, .74), (-.178, -.020, .50)], [(0, .040), (.4, .085), (1, .090)], .012, 2.1)]
    for j, (pts, an, hon, fa) in enumerate(colas):
        G, _ = cinta(pts, an, (1, .15 + .35 * j, 0) if j < 2 else (.25, 1, 0), 30, 13, (hon, 1.6, fa))
        G[0, :, 2] += np.linspace(.030, -.015, 13)                         # (the end cut on the bias)
        G[1:8, :, 2] += np.linspace(.030, -.015, 13) * np.linspace(.9, .1, 7)[:, None]
        w = np.linspace(.55, .0, 30)[:, None] * np.ones((1, 13))
        M.rejilla(G, {"Hips": 1 - w.ravel(), "ThighRight": w.ravel()}, uv=(0, 1, .337, .995), dentro=.002)
    # the knot
    for q0, q1, w in (((-.100, -.128, 1.066), (-.052, -.160, 1.020), .030), ((-.050, -.142, 1.066), (-.104, -.146, 1.018), .026)):
        m = [(q0[i] + q1[i]) / 2 - (.014 if i == 1 else 0) for i in range(3)]
        M.tubo(linea([q0, m, q1], 9), w * np.array([.5, .8, .95, 1, 1, 1, .95, .8, .5]), CADERA, m=10, plano=.55, ref=(0, 0, 1), u=(.1, .3), v=(.03, .15))
    partes.append(M.objeto(C, material("fajin", tex, rough=.92)))

    # ── The scarf: over the nape and both shoulders, its two ends down the left side of his back ──
    M, borlas = Monton("bufanda"), []
    tex = tela_oro(1024, 2048, .17, .95, VINO, 7)
    ga = np.sin(TAU * 2.2 * tex.U + 1.5 * np.sin(tex.V * 7))
    tex.c *= (1 - .22 * suave(-.1, -1, ga))[..., None]
    nu, m = 46, 15
    cam = linea([(-.128, .040, 1.468), (-.100, .062, 1.496), (-.055, .080, 1.518), (.010, .086, 1.522), (.070, .076, 1.518), (.120, .058, 1.500), (.150, .060, 1.462)], nu)
    debajo = (bvh_rejilla(V, False), bvh_rejilla(K, False))
    for q in cam:                                                         # (it lies on the vest, not in the air)
        h = [b.ray_cast((q[0], q[1] + e, 1.75), (0, 0, -1), .6)[0] for b in debajo for e in (-.015, 0, .010)]
        h = [p.z for p in h if p is not None]
        q[2] = max(h) + .016 if h and abs(q[0]) > .075 else q[2]
    cam = linea(cam[[0, 6, 13, 20, 26, 33, 39, 45]], nu)
    G = np.zeros((m, nu, 3))
    w = np.linspace(-1, 1, m)
    for i in range(nu):
        t = i / (nu - 1)
        fuera = np.array([cam[i, 0], cam[i, 1] + .02, 0])
        fuera /= np.linalg.norm(fuera)
        s = float(suave(.080, .135, abs(cam[i, 0])))                       # (upright at the nape, flat on the shoulders)
        cruza = np.array([0, -s, 1 - s]) / math.hypot(s, 1 - s)
        fuera = fuera * (1 - s) + np.array([0, 0, s])
        an = .047 * (.45 + .55 * math.sin(math.pi * min(1, max(0, .08 + .9 * t))) ** .5)
        for j in range(m):
            G[j, i] = cam[i] + cruza * (-w[j] * an * .9) + fuera * (.004 + .020 * (w[j] * .5 + .5) ** 1.3 + .0065 * math.sin(6.5 * w[j] + 5 * t))
    M.rejilla(G[::-1], ("piel", ("Head", "ShoulderLeft", "ShoulderRight", "ForearmLeft", "ForearmRight")), dentro=.004, uv=(0, 1, .55, .68))
    for pts, an, fa, bor in (([(.118, .078, 1.485), (.122, .122, 1.44), (.120, .142, 1.30), (.122, .160, 1.05), (.130, .172, .80), (.136, .170, .600)], [(0, .085), (.15, .120), (1, .150)], .4, 3),
                             ([(.142, .052, 1.480), (.160, .098, 1.42), (.166, .118, 1.28), (.176, .128, 1.05), (.184, .128, .86), (.186, .124, .745)], [(0, .06), (.2, .090), (1, .115)], 1.9, 3)):
        G, _ = cinta(pts, an, (1, -.12, 0) if fa < 1 else (.75, -.65, 0), 44, 17, (.0095, 2.1, fa))
        inc = np.linspace(.0, -.045, 17) if fa < 1 else np.linspace(-.030, .0, 17)
        G[:10, :, 2] += inc[None] * np.linspace(1, .05, 10)[:, None]
        pw = suave(1.10, .85, G[..., 2]).ravel()
        M.rejilla(G, {"Chest": 1 - pw, "Hips": pw}, uv=(0, 1, 0, .98), dentro=.0025)
        for b in range(bor):
            borlas.append(tuple(G[0, int(round((b + .3) / (bor - .4) * 16))]))
    partes.append(M.objeto(C, material("bufanda", tex, rough=.93)))
    tex = Lienzo(64, 64, 0x94304c)
    tex.c *= (.62 + .5 * (np.sin(tex.U * 60) * .5 + .5))[..., None]
    tex.c[34:] = rgbf(0x7c3a34)
    M = Monton("borlas")
    for c in borlas:
        borla(M, c, .088, .0110, "Hips")
    partes.append(M.objeto(C, material("borlas", tex, rough=.9)))

    # ── Rings, chains and charms at the hip ──
    cad = CADERA
    fx, fy = .052, -.158
    oro.aro((fx, fy, 1.040), (0, 1, .1), .021, .0036, cad)                 # the big ring on the sash
    oro.aro((fx + .030, fy + .006, 1.030), (.3, 1, .1), .013, .0026, cad)

    def cadena(pts, n, r=.0052, w=.0014, peso=cad):
        p = linea(pts, n)
        for i in range(n):
            t = p[min(i + 1, n - 1)] - p[max(i - 1, 0)]
            t /= np.linalg.norm(t)
            lado = np.cross(t, (0, 1, .2) if i % 2 else (1, 0, .2))
            oro.aro(p[i], lado, r, w, peso, n=10, m=5)
    cadena([(.100, -.138, 1.020), (.112, -.150, .96), (.118, -.150, .885)], 14)
    cadena([(.132, -.118, 1.020), (.136, -.134, .96), (.120, -.148, .885)], 14)
    oro.aro((.119, -.154, .846), (.25, 1, 0), .026, .0062, {"Hips": .5, "ThighLeft": .5})
    oro.aro((.119, -.151, .880), (1, .2, 0), .008, .0026, cad)
    for x, y, z, l in ((.074, -.158, 1.012, .030), (.055, -.162, 1.000, .040)):
        oro.tubo([(x, y, z + .008), (x, y, z - l * .4)], .0011, cad, m=5)
        oro.disco((x, y - .002, z - l), (0, -1, 0), (0, 0, 1), .0125, .004, cad, uv=(.5, 1, .5, 1))
    # behind, on his right: the belt, a chain swinging from its ring and a loop of cord
    atras_ = [bvh_rejilla(q) for q in telas]

    def detras(pts, n, sale):
        out = []
        for x, z in linea([(x, 0, z) for x, z in pts], n)[:, [0, 2]]:
            h = [b.ray_cast((x, .5, z), (0, -1, 0), .7)[0] for b in atras_]
            out.append((x, max([q.y for q in h if q is not None], default=.09) + sale, z))
        return out
    muslo = ("piel", ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight"))      # (it moves with the trousers under it)
    cadena(detras([(-.008, .955), (-.030, .905), (-.066, .855), (-.104, .832), (-.136, .846)], 30, .006), 30, .0072, .0019, muslo)
    cuero.tubo(linea(detras([(.004, .998), (-.040, .972), (-.085, .958), (-.135, .962)], 16, .005), 16), .0055, muslo, m=6, plano=.5)
    cuero.tubo(linea(detras([(-.090, .958), (-.092, .915), (-.108, .892), (-.124, .912), (-.128, .960)], 18, .005), 18), .0028, muslo, m=6)
    oro.aro(detras([(-.008, .966), (-.0081, .966)], 2, .006)[0], (0, 1, 0), .011, .0026, muslo)
    for x, y, z in ((-.140, -.080, 1.012), (-.160, -.030, 1.006)):
        oro.disco((x - .004, y - .010, z - .030), (x, y, 0), (0, 0, 1), .0120, .004, cad, uv=(.5, 1, .5, 1))

    # ── Necklaces: two dark beaded strings, a small moon above and a large one below; the bead between the brows ──
    def collar(pts, n, cu, r, peso=("piel", ("Head", "ShoulderLeft", "ShoulderRight"))):
        p = linea(pts + [(-x, y, z) for x, y, z in pts[-2::-1]], n)
        out = []
        for q in p:
            h = C.tronco.ray_cast((q[0], -.6, q[2]), (0, 1, 0), .7)
            out.append((q[0], min(q[1], h[0].y - .016) if h[0] is not None and q[1] < -.03 else q[1], q[2]))
        out = linea(out, n)
        cu.tubo(out, r * (1 + .28 * np.sin(np.arange(n) * 2.1)), peso, m=6)
        return out[n // 2]

    def luna(c, R):
        a = np.linspace(-2.35, .90, 20) + math.pi / 2 + .35
        a = np.linspace(math.radians(125), math.radians(395), 20)
        g = R * .30 * np.sin(np.linspace(0, math.pi, 20)) ** .8 + .0004
        oro.tubo(np.c_[c[0] + R * .74 * np.cos(a), np.full(20, c[1]), c[2] - R * .85 + R * .74 * np.sin(a)], g, "Chest", m=8, ref=(0, 1, 0))
        oro.aro((c[0], c[1], c[2] - .001), (1, 0, 0), .0034, .0012, "Chest", n=12, m=6)
    c = collar([(.070, .030, 1.505), (.074, -.030, 1.488), (.052, -.085, 1.452), (.018, -.104, 1.412), (0, -.108, 1.402)], 61, cuero, .0020)
    luna((c[0], c[1] - .003, c[2] - .003), .0125)
    c = collar([(.074, .030, 1.503), (.080, -.028, 1.484), (.066, -.085, 1.430), (.028, -.110, 1.362), (0, -.114, 1.338)], 81, cuero, .0024)
    luna((c[0], c[1] - .004, c[2] - .003), .0230)

    # ── Fingerless gloves over the wrist, leather straps round them ──
    guante(body, C, partes)
    for k, s in LADOS:
        eje = C.eje_brazo[k]
        for i, (z, dr, h) in enumerate(((.952, .0055, .0070), (.938, .0085, .0058), (.922, .0075, .0062))):
            a = np.linspace(-math.pi, math.pi, 26, endpoint=False)
            t = np.linspace(-1, 1, 5)
            T, Tt = np.meshgrid(a, t)
            S = z + .006 * np.sin(T + i * 2) + h * Tt
            o, d, r = torno(C.brazo[k], eje, T, S)
            G = o + d * (alisar(r, 2, True) + .006 + dr * (1 - .7 * Tt**2))[..., None]
            cuero.rejilla(G, {"Forearm" + s: 1.0}, True, uv=(0, 1, .1 + .3 * i, .35 + .3 * i))
        for j in range(3):
            a = .4 * k + j * .5
            o, d, r = torno(C.brazo[k], eje, np.array([[a]]), np.array([[.938]]))
            oro.bola((o + d * (r[0, 0] + .015))[0, 0], .0042, "Forearm" + s, 8, 5)

    # ── High-top canvas shoes ──
    zapatillas(partes, C)

    # ── Knitted cap ──
    gorro(partes, C)
    pelo(partes, C)

    # ── Earrings: a drop hanging from a hook, the medallion with its point ──
    for k, _ in LADOS:
        x, y, z = .0935 * k, -.004, 1.603
        oro.aro((x, y, z - .004), (1, 0, 0), .0055, .0011, "Head", n=16, m=6)
        oro.disco((x, y, z - .024), (1, 0, 0), (0, 0, 1), .0115, .0045, "Head", uv=(.5, 1, .5, 1))
        oro.aro((x, y, z - .024), (1, 0, 0), .0122, .0018, "Head", n=24, m=6)
        oro.tubo([(x, y, z - .036), (x, y, z - .041), (x, y, z - .052)], [.0014, .0030, .0004], "Head", m=6)
    def espiral(L, x, y, r_, a, osc):
        b = (r_ * 5.2 - a / TAU) % 1.0
        L.tinta(np.exp(-((b - .5) / .13) ** 2) * (r_ < .70), osc, .85)
    tex = lienzo_metal(ORO, espiral)
    mat = material("metal", tex, rough=.38, metal=.55)
    partes.append(oro.aparte("pendientes").objeto(C, mat))
    partes.append(oro.objeto(C, mat))
    tex = Lienzo(64, 256, CUERO)
    tex.c *= (.65 + .6 * (np.sin(tex.U * 40 + 6 * tex.V) * .5 + .5) ** 2)[..., None]
    tex.tela(.2, 6)
    partes.append(cuero.objeto(C, material("cuero", tex, rough=.7)))

    M = Monton("pestanas")                                                 # (heavy upper lids: the line of the lashes and the crease)
    pestanas(M, C, eyes, .0021, .006, .10, sobre=True, pliegue=.0055, abajo=.0011)
    partes.append(M.objeto(C, material("pestanas", None, 0x15100f, .7)))

    # the skin under it all goes away, save what the torn knees show
    c, W = C.co, C.W
    arm = sum(W[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for _, s in LADOS)
    tap = (c[:, 2] > 1.262) & (c[:, 2] < 1.50) & (np.abs(c[:, 0]) > .086)              # (shoulders and armpits: they came out with the arms up)
    tap |= (c[:, 2] < 1.40) & (c[:, 2] > 1.0) & (arm < .5) & (np.abs(c[:, 0]) < .15)
    tap |= (c[:, 2] < 1.02) & (arm < .4) & ~((c[:, 2] > .34) & (c[:, 2] < .62) & (np.abs(c[:, 0]) > .080))
    quitar_piel(body, tap)
    return partes


def rgbf(h):
    return np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], np.float32)


def guante(body, C, partes):
    """The glove: the hand's own faces, cut clean across the first finger joints and above the wrist, a little out."""
    import bmesh
    import bpy
    bm = bmesh.new()
    bm.from_mesh(body.data)
    lay = bm.verts.layers.deform.active
    idx = {g.name: g.index for g in body.vertex_groups}
    bm.verts.ensure_lookup_table()
    manos = set()
    for _, s in LADOS:
        for v in bm.verts:
            w = v[lay]
            if w.get(idx["Hand" + s], 0) + w.get(idx["Forearm" + s], 0) > .55 and v.co.z < 1.02:
                manos.add(v)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v in manos for v in f.verts)], context="FACES")
    for co, no in (((0, 0, .800), (0, 0, -1)), ((0, 0, .972), (0, 0, 1))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.normal_update()
    for v in bm.verts:
        z = v.co.z
        v.co += v.normal * (.0028 + .0035 * float(suave(.90, .965, z)) + .0012 * math.sin(z * 420 + 9 * v.co.y) * float(suave(.86, .92, z)))
    bord = [e for e in bm.edges if e.is_boundary]
    r = bmesh.ops.extrude_edge_only(bm, edges=bord)
    for v in [q for q in r["geom"] if isinstance(q, bmesh.types.BMVert)]:
        v.co -= v.normal * .004
    me = bpy.data.meshes.new("guantes")
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    o = bpy.data.objects.new("guantes", me)
    bpy.context.scene.collection.objects.link(o)
    for g in body.vertex_groups:
        o.vertex_groups.new(name=g.name)
    while me.color_attributes:
        me.color_attributes.remove(me.color_attributes[0])
    me.materials.append(material("guantes", None, GUANTE, .85))
    me.shade_smooth()
    partes.append(o)


def zapatillas(partes, C):
    tabla = [(0, -.010, .282), (.034, -.013, .283), (.048, -.012, .274), (.060, -.010, .252), (.074, -.009, .216), (.092, -.002, .178), (.115, .006, .148), (.145, .008, .128), (.186, .000, .124)]
    nivel = np.concatenate([np.linspace(.026, .062, 9), np.linspace(.067, .186, 19)])
    suela = [(-.02, .030), (.0, .034), (.05, .037), (.12, .041), (.19, .050), (.24, .049), (.29, .040)]

    def ancho(z, y):
        f = np.interp(z, [.02, .05, .08, .115, .15, .19], [1.0, .97, .88, .81, .84, .92])
        return curva(suela, y) * f * (1 - .16 * suave(.12, .06, z) * suave(.2, .29, y)) + .003 * suave(.12, .17, z)
    Pl = None
    U, S, K = Monton("zapatos"), Monton("suelas"), Monton("cordones")
    nu = 48
    for k, s in LADOS:
        pie = ((.100 * k, .106), (.243 * k, -.970))
        peso = "Foot" + s
        P = zapato_corte(U, k, pie, tabla, ancho, nivel, peso, nu)
        alto = suave(.11, .19, P[..., 2])
        U.rejilla(P, {"Foot" + s: 1 - .6 * alto.ravel(), "Shin" + s: .6 * alto.ravel()}, True, dentro=.004)
        a = np.linspace(-math.pi, math.pi, nu, endpoint=False)
        t = np.cos(a)
        # the rubber: straight wall, a rounded lip above and the tread's edge below
        filas = []
        for z, e in ((.0, -.006), (.0, .003), (.004, .0075), (.024, .0080), (.031, .0065), (.034, .001)):
            y = .1355 + .1475 * np.sign(t) * np.abs(t) ** .92
            x = curva(suela, y) * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .80
            y = y + e * np.sign(t) * np.abs(t) ** .92
            x = x + e * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .80
            zz = z + .008 * suave(.23, .30, y) * (1 if z < .02 else .6)
            filas.append(np.stack([pie[0][0] + pie[1][0] * y - pie[1][1] * x, pie[0][1] + pie[1][1] * y + pie[1][0] * x, zz], -1))
        G = np.array(filas)
        S.rejilla(G, peso, True)
        c = G[0].mean(0)
        S.pon(np.vstack([G[0], c]), [(j, nu, (j + 1) % nu) for j in range(nu)], np.full((nu + 1, 2), .05), peso)

        def en(z, ang, sale=.0):
            i = np.interp(z, nivel, np.arange(len(nivel)))
            j = (ang + math.pi) / TAU * nu
            i0, j0 = min(int(i), len(nivel) - 2), int(math.floor(j))
            q = (1 - (i - i0)) * ((1 - (j - j0)) * P[i0, j0 % nu] + (j - j0) * P[i0, (j0 + 1) % nu]) + (i - i0) * ((1 - (j - j0)) * P[i0 + 1, j0 % nu] + (j - j0) * P[i0 + 1, (j0 + 1) % nu])
            return q + np.array([pie[1][0] * .7, pie[1][1] * .7, .7]) * sale
        zs = np.linspace(.072, .168, 7)
        ap = .50
        for i in range(6):
            for sg in (1, -1):
                K.tubo([en(zs[i], sg * ap, .001), en(zs[i] * .75 + zs[i + 1] * .25, sg * ap * .5, .005), en((zs[i] + zs[i + 1]) / 2, 0, .0065 + .002 * sg), en(zs[i] * .25 + zs[i + 1] * .75, -sg * ap * .5, .005), en(zs[i + 1], -sg * ap, .001)], .0026, peso, m=5, plano=.6)
        top = en(.166, 0, .010)
        f = np.array([pie[1][0], pie[1][1], 0])
        lad = np.array([-pie[1][1], pie[1][0], 0])
        for sg in (1, -1):
            K.tubo(linea([top, top + lad * .022 * sg + f * .012 + (0, 0, .013), top + lad * .042 * sg + f * .014 + (0, 0, -.004), top + lad * .026 * sg + f * .012 + (0, 0, -.012), top], 14), .0025, peso, m=5, plano=.6)
            K.tubo(linea([top, top + lad * .012 * sg + f * .014 + (0, 0, -.014), top + lad * .024 * sg + f * .020 + (0, 0, -.044)], 8), .0024, peso, m=5, plano=.6)
        K.bola(top + f * .003, .0055, peso, 8, 5)
        # the tongue, standing over the collar
        L_ = []
        for z, w, y in ((.150, .024, .118), (.175, .026, .120), (.195, .025, .126), (.207, .018, .130)):
            L_.append([np.array([*pie[0], 0]) + f * (y - .010 * u * u) + lad * (w * u) + (0, 0, z - .006 * u**4) for u in np.linspace(-1, 1, 9)])
        U.rejilla(np.array(L_), {"Foot" + s: .5, "Shin" + s: .5}, dentro=.006, uv=(.01, .06, .86, .97))
        Pl = P if k > 0 else Pl
    L = Lienzo(1024, 512, LONA, Pl, True)
    hx, hy, fx, fy = .100, .106, .243, -.970
    A = (L.X - hx) * fx + (L.Y - hy) * fy                                 # along the foot
    L.tela(.16, 61)
    L.c *= (.88 + .24 * ruido(1024, 512, 50, 30, 3))[..., None]
    osc, claro = 0x1a1624, 0x6a607a
    ang = np.abs((L.U - .5) * TAU)
    lengua = (ang < .50) & (L.Z > .062)
    L.tinta(lengua * 1.0, 0x2c2638, .9)
    L.tinta(suave(.05, .0, np.abs(ang - .52)) * (L.Z > .060), osc, .9)
    L.tinta((np.abs(ang - .74) < .012) * (L.Z > .066) * 1.0, claro, .45)
    for z in np.linspace(.072, .168, 7):
        m = np.hypot((ang - .60) * .045, L.Z - z)
        L.tinta((m < .0036) * 1.0, 0xa89a94), L.tinta((m < .0019) * 1.0, 0x100c18)
    L.trazo([(.030, .03), (.034, .075), (.026, .12), (.022, .20)], .0016, osc, A, L.Z), L.trazo([(.034, .03), (.038, .075), (.030, .12), (.026, .20)], .0009, claro, A, L.Z, alfa=.5)
    L.trazo([(.0, .178), (.13, .178)], .0014, osc, A, L.Z)
    pun = suave(.2235, .2245, A - .10 * np.clip(.05 - L.Z, -1, 1) - .0009 * (np.degrees(ang) / 14) ** 2 * 0)
    L.tinta(pun, GOMA), L.tinta(suave(.0016, .0004, np.abs(A - .222 - .10 * np.clip(.05 - L.Z, -1, 1))), osc)
    L.tinta(pun * (ruido(1024, 512, 90, 60, 8) > .80), 0xa89a92, .35)
    partes.append(U.objeto(C, material("zapatos", L, rough=.85)))
    T = Lienzo(1024, 64, GOMA)
    T.tela(.14, 70)
    T.tinta((np.abs(T.V - .70) < .03) * 1.0, 0x5a4c54, .8), T.tinta((T.V > .93) * 1.0, 0x3a3038, .7), T.tinta((T.V < .22) * 1.0, 0x6a5c58, .8)
    T.tinta((ruido(1024, 64, 130, 9, 5) > .80) * 1.0, 0x8a7a74, .6)
    T.tinta(((np.abs(T.U * 11 % 1 - .5) < .006) & (T.V < .7)) * 1.0, 0x5a4c54, .6)
    partes.append(S.objeto(C, material("suelas", T, rough=.8)))
    partes.append(K.objeto(C, material("cordones", None, 0xd8ccc4, .9)))


def gorro(partes, C):
    n_ = 22
    a = np.linspace(-math.pi, math.pi, n_ * 8, endpoint=False)
    #      height, radius, how deep the ribs
    perfil = [(.004, .100, .0), (.000, .110, .3), (.000, .117, .7), (.006, .1215, 1), (.020, .1235, 1), (.040, .1240, 1), (.056, .1225, 1), (.064, .1185, .8), (.066, .1130, .5), (.062, .1085, .3),
              (.070, .1090, .7), (.082, .1080, 1), (.098, .1020, 1), (.114, .0910, 1), (.128, .0750, 1), (.139, .0560, .9), (.1455, .0350, .8), (.1480, .0160, .5), (.1484, .0, .0)]
    G = np.zeros((len(perfil), len(a), 3))
    costilla = 1 - np.abs(np.cos(a * n_ / 2)) ** 7
    for i, (h, r, c) in enumerate(perfil):
        R = r * 0.905 + .0042 * c * (costilla - .6)
        x, y = R * np.sin(a) * .985, -R * np.cos(a) * 1.06
        incl = (-.075 * y - .02 * x)
        G[i] = np.stack([x, y - .032 + .10 * h * .6, 1.714 + h * .84 + incl - .010 * (y > 0) * (y / .12) ** 2 * (1 if h < .06 else .5)], -1)
    L = Lienzo(1024, 512, ROJO, G, True)
    L.tela(.10, 81)
    c = 1 - np.abs(np.cos((L.U * TAU - math.pi) * n_ / 2)) ** 14
    L.c *= (.50 + .50 * c)[..., None]
    L.c *= (.94 + .12 * np.abs(np.sin(L.V * 150 + 2.5 * np.abs(np.cos((L.U * TAU) * n_ / 2)))))[..., None]
    L.tinta(suave(.03, 0, np.abs(L.V - 9 / 18)), 0x4a1020, .8)
    M = Monton("gorro")
    M.rejilla(G, "Head", True)
    partes.append(M.objeto(C, material("gorro", L, rough=.95)))


def pelo(partes, C):
    M = Monton("pelo")
    g = np.random.default_rng(12)

    def craneo(th, z, sale=0.0):
        o, d, r = torno(C.cabeza, (0, -.030), np.array([[th]]), np.array([[z]]))
        return (o + d * (r + sale)[..., None])[0, 0]

    def cae(th, fin, sale, w, grueso=.007, gira=0.0, punta=.010, z0=1.738):
        """A lock from under the cap at angle th, lying over the skull and falling free, down to the height `fin`."""
        zs = np.linspace(z0, fin, 6)
        pts = []
        for i, z in enumerate(zs):
            t = i / 5
            q = craneo(th + gira * t * t, max(z, 1.605), .004 + sale * min(1, .35 + t))
            c = np.array([0, -.030, 0])
            f = q - c
            f[2] = 0
            f /= np.linalg.norm(f)
            q = q + f * punta * max(0, t - .72) * 3.5 if z > 1.59 else q + f * (punta * max(0, t - .72) * 3.5 - .10 * (1.605 - z) * .6)
            pts.append((q[0], q[1], z))
        mechon(M, pts, w, grueso, "eje", onda=(g.uniform(.006, .014), g.uniform(.9, 1.8), g.uniform(0, 6)), n=15, uv=(g.uniform(0, .4), g.uniform(.6, 1)))
    # the back and the sides: three layers, the lower ones longer
    for capa, (fin, sale, n) in enumerate(((1.500, .004, 26), (1.535, .013, 24), (1.585, .021, 20))):
        for i in range(n):
            th = 1.95 + (TAU - 3.9) * (i + g.uniform(-.3, .3)) / (n - 1)
            cae(th, fin + g.uniform(-.014, .022), sale + g.uniform(0, .004), g.uniform(.014, .026), gira=g.uniform(-.22, .22), punta=g.uniform(.006, .062))
    for sg in (1, -1):
        # in front of the ear: from the temple to the jaw, longer towards the cheek
        for th, fin, sale, w in ((1.62, 1.625, .008, .022), (1.50, 1.585, .009, .024), (1.36, 1.560, .012, .026), (1.22, 1.545, .014, .024), (1.10, 1.558, .017, .022), (1.42, 1.60, .019, .022), (1.24, 1.590, .022, .022), (1.02, 1.590, .020, .018)):
            cae(sg * th, fin + g.uniform(-.006, .010), sale, w, gira=sg * g.uniform(-.06, .24), punta=g.uniform(-.004, .030))
        # the fringe, parted in the middle: it opens over the brow and comes down past the outer corner of the eye
        for x0, x1, x2, fin, w in ((.006, .056, .078, 1.590, .014), (.016, .063, .084, 1.560, .018), (.028, .070, .088, 1.580, .020), (.042, .078, .092, 1.600, .022), (.000, .046, .066, 1.625, .010), (.052, .082, .094, 1.562, .020)):
            def cara(x, z, sale):
                h = C.cabeza.ray_cast((x, -.4, z), (0, 1, 0), .5)
                return (sg * x, (h[0].y if h[0] is not None and h[0].y < -.02 else -.045) - sale, z)
            j = g.uniform(-.006, .006)
            mechon(M, [cara(x0, 1.735, .012), cara(x0 * .55 + x1 * .45, 1.712, .013), cara(x1, 1.678 + j, .011), cara(x1 * .4 + x2 * .6, 1.640 + j, .009), cara(x2, fin * .6 + 1.640 * .4, .009), cara(x2 - .003, fin, .012)],
                   w, .006, "eje", onda=(.0035, .9, g.uniform(0, 6)), n=16, uv=(g.uniform(0, .4), g.uniform(.6, 1)))
    # the short tail tied at the nape
    for i in range(12):
        a, r = TAU * i / 12, .016
        x, z = r * math.cos(a), r * math.sin(a)
        mechon(M, [(x * 1.6, .052, 1.590 + z), (x * .8, .082, 1.578 + z * .6), (x * 1.5, .108, 1.566 + z), (x * 2.2 + g.uniform(-.01, .01), .124 + g.uniform(-.006, .01), 1.530 + z), (x * 2.4 + g.uniform(-.014, .014), .122 + g.uniform(-.01, .016), 1.480 + g.uniform(-.02, .02))],
               .019, .009, (0, 1, .3), onda=(.004, 1, i), n=14)
    L = lienzo_pelo(0x15131a, 0x3a3644, 5)
    partes.append(M.objeto(C, material("pelo", L, rough=.62)))
