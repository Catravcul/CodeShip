"""Doménica's clothes, hair and boots, from her design sheet (Berón, 2026-12-23). See lamina_base.py for the toolkit."""
import math

import numpy as np
from mathutils import Vector

from lamina_base import (LADOS, TAU, Lienzo, Monton, alisar, bvh_rejilla, cinta, curva, lienzo_metal, lienzo_pelo, linea,
                         marcos, material, mechon, pestanas, quitar_piel, ruido, suave, tope, torno, zapato_corte)

ROJO, AZUL, PETROLEO, CREMA, LINO, CUERO = 0x64222f, 0x2b2c3c, 0x27434d, 0xb8a28a, 0xcdbda9, 0x46342a
BRONCE, PELO, LUZ_PELO, FALDA = 0x8a7448, 0x43235a, 0x86589c, 0x2d2f3f
BRAZOS = ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight")
TRONCO = ("piel", BRAZOS + ("ShoulderLeft", "ShoulderRight", "Head"))
CADERA = {"Hips": 1.0}


def pintar(X, Y, Z, over, L):
    """White paint on the skin: the broken line down the forehead, the one under the lip, the ragged streaks below the
    eyes, and the angular signs of the forearms and hands."""
    blanco = 0xe9ddd2
    AX, cara = np.abs(X), Y < -.075
    ex, _, ez = L["eye"]
    borde = .0012 * np.sin(Z * 2100) + .0008 * np.sin(Z * 5200 + 1)

    def franja(d, w, s=.0008):
        return np.clip(.5 + (w / 2 - np.abs(d)) / s, 0, 1)
    for a, b, w in ((.018, .0245, .0030), (.028, .037, .0040), (.041, .056, .0036)):
        over(franja(X + borde * .4, w) * (Z > ez + a) * (Z < ez + b) * cara, blanco, .85)
    cz = L["mouth"][2]
    over(franja(X + borde * .4, .0052) * (Z < cz - .0195) * (Z > cz - .050) * cara, blanco, .88)
    # below the eyes: a band following the lid, its lower edge torn into points
    u = AX - ex
    arriba = ez - .0165 + 9.0 * u * u * (u > 0) + .10 * u
    dientes = .0022 + .0050 * np.abs(((AX * 145 + .15) % 1.0) - .5) * 2 * (.6 + .4 * np.sin(AX * 330))
    m = np.clip(.5 + (arriba - Z) / .0008, 0, 1) * np.clip(.5 + (Z - (arriba - dientes)) / .0008, 0, 1)
    over(m * (AX > .0235) * (AX < .058) * cara, blanco, .82)
    g = np.random.default_rng(5)                                          # freckles
    for _ in range(60):
        x, z = g.normal(0, .026), L["cheek"][2] + g.normal(.006, .009)
        over(np.clip(1.3 - np.hypot(X - x, Z - z) / g.uniform(.0006, .0011), 0, 1) * (Y < -.09), 0x6a3a28, .35)
    # the arms: z, and the way round each limb from its outer side, are the plane of the drawing
    for k in (1, -1):
        brazo = (X * k > .165) & (Z < 1.24) & (Z > .74)
        a = np.arctan2(-(Y + .005), (X * k - .212)) * .040
        def raya(pts, w=.0042, f=1.0):
            d = np.full(X.shape, 9., np.float32)
            for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
                dx, dy = x1 - x0, y1 - y0
                t = np.clip(((a - x0) * dx + (Z - y0) * dy) / (dx * dx + dy * dy), 0, 1)
                d = np.minimum(d, np.hypot(a - x0 - t * dx, Z - y0 - t * dy))
            over(np.clip(.5 + (w / 2 + borde * .5 - d) / .0010, 0, 1) * brazo, blanco, .80 * f)
        for z0, x0 in ((1.085, .030), (1.070, -.035)):
            raya([(x0 - .020, z0), (x0, z0 + .030), (x0 + .020, z0), (x0, z0 - .034), (x0 - .020, z0)])
            raya([(x0, z0 + .018), (x0, z0 - .022)], .0034), raya([(x0 - .010, z0 - .004), (x0, z0 + .008), (x0 + .010, z0 - .004)], .0032)
            raya([(x0 - .022, z0 - .038), (x0, z0 - .056), (x0 + .022, z0 - .038)])
            raya([(x0 - .024, z0 + .036), (x0 - .004, z0 + .050)]), raya([(x0 + .024, z0 + .036), (x0 + .006, z0 + .052)])
        raya([(.030, .900), (.044, .876), (.058, .900)], .0036), raya([(.034, .872), (.044, .852), (.054, .872)], .0032)


def desgaste(L, seed, k=.62):
    """The worn weave: where the lighter yarn has gone."""
    n = .5 * ruido(L.w, L.h, L.w // 14, L.h // 14, seed) + .5 * ruido(L.w, L.h, L.w // 6, L.h // 6, seed + 1)
    return np.clip((k - n) / .10 + .5, 0, 1)


SIGNOS = [[(-.4, .4), (.4, .4), (.4, -.4), (-.15, -.4), (-.15, .1), (.12, .1)], [(-.45, -.45), (0, .45), (.45, -.45), (.15, -.45), (0, -.05), (-.15, -.45)],
          [(-.45, .45), (.05, 0), (-.45, -.45)], [(0, .5), (.42, 0), (0, -.5), (-.42, 0), (0, .5)], [(-.4, .45), (-.4, -.45), (.4, .45), (.4, -.45)]]


def telar(L, m, q, bandas, seed, paso=.090):
    """Woven stripes: bandas=[(metres from the hem, to, colour, motif or None)] and their angular signs, worn."""
    d = desgaste(L, seed)
    onda = .0016 * np.sin(q * 190) + .0012 * np.sin(q * 77 + 2)
    n0 = int(np.floor(q.min() / paso))
    for i, (a, b, c, mot) in enumerate(bandas):
        w = np.clip(.5 + (m + onda - a) / .0012, 0, 1) * np.clip(.5 + (b - m - onda) / .0012, 0, 1)
        claro = sum(rgbs(c)) > 1.4
        L.tinta(w * (.35 + .65 * d if claro else 1), c, .96)
        if mot is None:
            continue
        h = b - a
        qq = (q + (i % 2) * paso / 2) - np.floor((q + (i % 2) * paso / 2) / paso) * paso - paso / 2
        n = np.floor((q + (i % 2) * paso / 2) / paso).astype(int) - n0
        zona = (m > a) & (m < b)
        for j, s in enumerate(SIGNOS):
            p = np.array(s) * (paso * .72, h * .74) + (0, (a + b) / 2)
            L.trazo(p, max(.0055, h * .085), mot, qq, m, zona & ((n * 2 + i) % len(SIGNOS) == j), alfa=.95)
    L.c *= (.86 + .28 * ruido(L.w, L.h, L.w // 5, L.h // 5, seed + 3))[..., None]
    L.tela(.10, seed + 7, .05)


def rgbs(h):
    return [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]


def fleco(L, m, q, largo, color, paso=.0085, seed=1):
    """A knotted fringe: below m=0 the cloth is threads, cut one by one by the picture's alpha."""
    n = np.floor(q / paso).astype(int)
    g = np.random.default_rng(seed).random(4096)
    x = (q / paso) % 1.0 - .5 - .16 * np.sin(m * 130 + g[n % 4096] * 6)
    fin = largo * (.62 + .38 * g[(n + 77) % 4096])
    zona = m < 0
    hilo = (np.abs(x) < .33 * (1 - .35 * np.clip(-m / fin, 0, 1))) & (-m < fin)
    L.tinta(zona * 1.0, color, .95)
    L.c = np.where((zona & (np.abs(x) > .20))[..., None], L.c * .72, L.c)
    L.a = np.where(zona & ~hilo, 0, L.a).astype(np.float32)


def vestir(body, eyes, P, C):
    partes = []
    metal, cuero, hueso = Monton("metal", (.05, .45, .05, .45)), Monton("cuero"), Monton("cuentas")
    th0 = np.linspace(-math.pi, math.pi, 84, endpoint=False)

    # ── The linen top: wide straps, a round neckline, cropped with a loose torn hem ──
    def escote(p):
        x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
        return np.where(y < 0, np.hypot(x / .082, (z - 1.452) / .088) < 1, (x < .088) & (z > 1.40)) | (x < .06) & (z > 1.44)
    top = tope(C, th0, .008, escote, 1.31)
    bajo = 1.186 + .012 * np.cos(2 * th0) + .006 * np.sin(5 * th0)
    v = np.linspace(0, 1, 48)[:, None]
    T, S = np.broadcast_to(th0, (48, 84)), bajo + (top - bajo) * v
    o, d, r = torno(C.tronco, (0, -.01), T, S, 1.31)
    r = alisar(r, 3, True)
    for i in range(46, -1, -1):
        r[i] = np.where(S[i] < 1.26, np.maximum(r[i], r[i + 1] * .982), r[i])
    arr = .0035 * np.sin(9 * T + 2 * np.sin(3 * T)) * suave(1.27, 1.20, S) + .0012 * np.sin(14 * T + 40 * S)
    G = o + d * (r + .008 + arr)[..., None]
    L = Lienzo(1024, 768, LINO, G, True)
    L.tela(.07, 3, .06), L.pliegues(arr, .25)
    L.c *= (1 - .06 * (np.sin(L.U * 1500) * np.sin(L.V * 900) > .2))[..., None]
    ax = np.abs(L.X)
    L.tinta(np.exp(-(ax / .016) ** 2) * (L.Y < -.05) * suave(1.22, 1.26, L.Z) * suave(1.37, 1.30, L.Z), 0x8a7462, .45)
    L.tinta(np.exp(-((L.Z - 1.236 - .25 * np.maximum(.05 - ax, 0)) / .010) ** 2) * (L.Y < 0), 0x8a7462, .55)
    for sg in (1, -1):
        L.trazo([(sg * .088, 1.40), (sg * .092, 1.33), (sg * .080, 1.245)], .0013, 0x8a7462, donde=L.Y < 0, alfa=.8)
    L.trazo([(0, 1.20), (0, 1.365)], .0013, 0x8a7462, donde=L.Y < 0, alfa=.8)
    for y, a in ((.965, .006), (.985, .010)):
        L.tinta((np.abs(L.V - y) < a) * 1.0, 0xa08c78, .7)
    L.tinta((L.V < .05) * 1.0, 0x9a846e, .5)
    n = ruido(1024, 768, 160, 90, 4)
    L.a = np.where(L.V < .045 * (n > .55), 0, 1).astype(np.float32)
    hueco = (ax > .152) & (L.Z > 1.275)                                    # (the armholes)
    L.a = np.where(hueco, 0, L.a).astype(np.float32)
    L.tinta(suave(.140, .150, ax) * (L.Z > 1.26), 0x9a846e, .7)
    M = Monton("top")
    M.rejilla(G, TRONCO, True, dentro=.003)
    partes.append(M.objeto(C, material("top", L, rough=.95, corte=True)))

    faja, capas = vendas(partes, C, metal, cuero, hueso)
    falda(partes, C, capas, metal, hueso)
    pon = poncho(partes, C)
    botas(partes, C, metal)
    joyas(partes, C, metal, cuero, hueso)
    melena(partes, C, pon, hueso)

    def rueda(L, x, y, r_, a, osc):                                       # her discs: a wheel of eight points
        L.tinta(np.exp(-((r_ - .24) / .04) ** 2), osc, .9), L.tinta((r_ < .12) * 1.0, 0xc8a24c, .7)
        for q in range(8):
            dd = np.abs((a - TAU * q / 8 + math.pi) % TAU - math.pi) * r_
            L.tinta(np.clip(.5 + (.085 * (1.02 - r_) - dd) / .02, 0, 1) * (r_ > .26) * (r_ < .78), 0xc8a24c, .75)
            L.tinta(np.exp(-((dd - .085 * (1.02 - r_) - .02) / .02) ** 2) * (r_ > .26) * (r_ < .78), osc, .7)
        L.tinta((np.sin(a * 40) > .3) * (r_ > .84) * (r_ < .92), osc, .7)
    partes.append(metal.objeto(C, material("metal", lienzo_metal(BRONCE, rueda), rough=.45, metal=.45)))
    L = Lienzo(64, 256, CUERO)
    L.c *= (.65 + .6 * (np.sin(L.U * 40 + 6 * L.V) * .5 + .5) ** 2)[..., None]
    partes.append(cuero.objeto(C, material("cuero", L, rough=.8)))
    L = Lienzo(256, 32, CREMA)                                            # beads: a strip of colours, one per bead
    for i, c in enumerate((0x7c2c30, 0x2c5560, 0xc8b8a0, 0x3a2a24, 0x9a5a34, 0x34384e, 0xd8ccb8, 0x5a1c26)):
        L.c[:, i * 32:(i + 1) * 32] = rgbs(c)
    partes.append(hueso.objeto(C, material("cuentas", L, rough=.5)))
    M = Monton("pestanas")
    pestanas(M, C, eyes, .0014, .006, .25)
    partes.append(M.objeto(C, material("pestanas", None, 0x120a0a, .6)))

    c, W = C.co, C.W
    arm = sum(W[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for _, s in LADOS)
    tap = (c[:, 2] > 1.215) & (c[:, 2] < 1.33) & (arm < .3) | (c[:, 2] < .455) | (c[:, 2] > .80) & (c[:, 2] < 1.05) & (arm < .3)
    quitar_piel(body, tap)
    return partes


def cuenta(M, c, r, i, peso, alto=1.0):
    M.bola(c, (r, r, r * alto), peso, 8, 5, uv=((i % 8 + .5) / 8, .5))


def vendas(partes, C, metal, cuero, hueso):
    """The bare midriff with its crossed straps, and the belts one over the other."""
    M = Monton("vendas")
    a = np.linspace(-math.pi, math.pi, 88, endpoint=False)
    tex = Lienzo(1024, 1024, ROJO)
    filas = [(0x5e2630, 0x9a7a62), (0x3a3038, 0x7c5a4a), (0x6a2a34, 0xb09a80), (0x4a3a30, 0x8a6a50), (0x2e3244, 0x9a4a3a), (0x7a6a58, 0x5a2630), (0x5a2230, 0x2c4450), (0x3c2c26, 0x7a5a44)]
    u, vv = tex.U * .9, (tex.V * 8) % 1.0
    for i, (c1, c2) in enumerate(filas):
        z = np.floor(tex.V * 8) == i
        tex.tinta(z * 1.0, c1)
        g = np.random.default_rng(i)
        for q in range(22):
            x, b = g.uniform(0, .9), g.uniform(.2, .8)
            tex.trazo([(x, b * .1), (x + g.uniform(.02, .07), b * .1 + g.uniform(-.02, .02))], g.uniform(.004, .012), c2, u, vv * .1, z, alfa=g.uniform(.4, .9), borde=.003)
        tex.c = np.where(z[..., None], tex.c * (1 - .45 * np.maximum(suave(.16, 0, vv), suave(.84, 1, vv)))[..., None], tex.c)
    tex.tela(.14, 12, .06)
    capas = [(1.0, C.tronco)]

    def vuelta(z, h, sale, inc, fila, fa=0.0, frente=0.0, pli=.0024):
        t = np.linspace(-1, 1, 9)
        T, Tt = np.meshgrid(a, t)
        S = z + inc * .14 * np.sin(T) + frente * np.cos(T) + h * Tt
        o, d, r = torno(C.tronco, (0, -.012), T, S)
        r = alisar(r, 5, True) + sale * (1 - .55 * np.abs(Tt) ** 3) + pli * np.sin(5.5 * Tt + 1.5 * np.sin(2 * T + fa) + fa)
        G = o + d * r[..., None]
        M.rejilla(G, ("piel", BRAZOS + ("ShoulderLeft", "ShoulderRight")), True, uv=(0, 1, fila / 8 + .006, (fila + 1) / 8 - .006))
        return bvh_rejilla(G)
    # over the skin: two red wraps that cross in front, and leather straps to the clasp
    vuelta(1.160, .012, .010, .16, 0, .3), vuelta(1.150, .010, .013, -.16, 2, 1.9), vuelta(1.126, .006, .009, .10, 7, .8), vuelta(1.120, .006, .012, -.12, 3, 2.7)
    # the belts, on the hip
    fuera = [vuelta(1.086, .021, .020, .05, 5, .5), vuelta(1.062, .020, .027, -.08, 6, 2.0), vuelta(1.034, .020, .030, .06, 0, 1.0, .006), vuelta(1.008, .017, .034, -.05, 1, 3.0, .004), vuelta(.990, .012, .038, .05, 3, 4.0, .002)]
    partes.append(M.objeto(C, material("vendas", tex, rough=.92)))

    def frente(x, z, sale):
        q = [b.ray_cast(Vector((x, -.6, z)), Vector((0, 1, 0)), .7)[0] for b in fuera + [C.tronco]]
        return (x, min(p.y for p in q if p is not None) - sale, z)
    # the clasps, and the big silver one of the belt
    c = frente(0, 1.152, .006)
    metal.disco(c, (0, -1, 0), (0, 0, 1), .0165, .009, "Chest", uv=(.5, 1, .5, 1))
    metal.disco(frente(.004, 1.036, .006), (0, -1, 0), (0, 0, 1), .031, .010, CADERA, uv=(.5, 1, .5, 1), n=40)
    metal.aro(frente(.004, 1.036, .006), (0, 1, 0), .030, .0028, CADERA, n=40)
    cuero.tubo(linea([frente(0, 1.205, .004), frente(.003, 1.18, .006), frente(0, 1.155, .004)], 8), .0028, "Chest", m=6)
    cuero.tubo(linea([frente(0, 1.140, .004), frente(-.003, 1.115, .006), frente(0, 1.095, .004)], 8), .0028, "Chest", m=6)
    # what hangs from the belt: medals, leaves of metal, beads on strings
    g = np.random.default_rng(6)
    for i, x in enumerate((-.150, -.128, -.106, -.086, -.066, -.045, .052, .074, .098, .122, .146)):
        z0, l = .992 + .05 * abs(x), g.uniform(.030, .085)
        p = frente(x, max(z0 - .010, .985), .016)
        fin = (p[0] + g.uniform(-.004, .004), p[1] - .014 - .10 * l, z0 - l)
        cuero.tubo([p, ((p[0] + fin[0]) / 2, (p[1] + fin[1]) / 2 - .003, (p[2] + fin[2]) / 2), fin], .0014, CADERA, m=5)
        for b in range(3):
            t = .35 + .2 * b
            cuenta(hueso, tuple(np.array(p) * (1 - t) + np.array(fin) * t), .0040, i + b * 3, CADERA)
        if i % 3 != 1:
            R = g.uniform(.013, .020)
            metal.disco((fin[0], fin[1], fin[2] - R), (g.uniform(-.3, .3), -1, 0), (0, 0, 1), R, .005, CADERA, uv=(.5, 1, .5, 1), n=24)
        else:
            mechon(metal, [(fin[0], fin[1], fin[2] + .004), (fin[0], fin[1] - .003, fin[2] - .020), (fin[0], fin[1], fin[2] - .050)], .020, .004, (0, -1, 0), CADERA, n=8, raiz=.4)
    return fuera, fuera


def falda(partes, C, fuera, metal, hueso):
    """The skirt: long and torn behind and at the sides, open over both thighs, with loose panels in front."""
    M = Monton("falda")
    tex = Lienzo(2048, 2048, FALDA)
    pesos_ = lambda P: None                                                # noqa: E731

    def pierna(G, k=.75):
        x, z = G[..., 0].ravel(), G[..., 2].ravel()
        w = k * suave(.98, .62, z)
        iz = suave(-.06, .06, x)
        return {"Hips": 1 - w, "ThighLeft": w * iz, "ThighRight": w * (1 - iz)}
    # three layers, from inside to outside: pale torn lining, dark cloth to the calf, a patterned short overskirt
    lados = np.linspace(0, 1, 120)
    defs = (("forro", .95, lambda f: .34 - .10 * np.cos(f) + .055 * np.abs(((f * 2.1) % 1) - .5) * 2, .052, .10, 5.5, (0, .5, 0, .5)),
            ("larga", .82, lambda f: .47 - .115 * np.clip(-np.cos(f), 0, 1) ** 2 + .050 * np.abs(((f * 1.55 + .2) % 1) - .5) * 2, .062, .155, 4.0, (0, 1, .5, 1)),
            ("corta", .62, lambda f: .800 + .055 * np.abs(((f * 1.9 + .35) % 1) - .5) * 2 - .02 * np.cos(f), .070, .085, 6.0, (.5, 1, 0, .5)))
    from lamina_base import BVHTree  # noqa: F401
    for idx, (nom, ab, fz, sale, vuelo, npl, caja) in enumerate(defs):
        th = ab + (TAU - 2 * ab) * lados
        zf = fz(np.where(th > math.pi, th - TAU, th))
        n = 44
        v = np.linspace(0, 1, n)[:, None]
        T, S = np.broadcast_to(th, (n, 120)), zf + (1.012 - zf) * v
        o, d, r = torno(C.tronco, (0, -.005), T, np.clip(S, .86, 1.1))
        r0 = r[-1] * 0 + alisar(r, 5)[S.argmax(0), np.arange(120)]
        cad = alisar(r, 5).max(0)
        caida = np.clip((1.012 - S), 0, 1)
        rad = np.where(caida < .10, r0 + (cad - r0) * suave(0, .10, caida), cad) + .010 + sale * .30 + vuelo * caida
        pl = (.004 + .040 * caida) * np.sin(npl * 2 * T + 1.1 * np.sin(3 * T) + idx * 1.7) * .62
        G = np.stack([rad * np.sin(T) * 1.0 + pl * np.sin(T), -.005 - rad * np.cos(T) * .94 - pl * np.cos(T), S], -1)
        w, h = int(2048 * (caja[1] - caja[0])), int(2048 * (caja[3] - caja[2]))
        L = Lienzo(w, h, {"forro": 0x6e6254, "larga": FALDA, "corta": AZUL}[nom], G)
        m = L.Z - L.campo(np.broadcast_to(zf, S.shape))
        q = L.campo(T) * .24
        L.pliegues(pl, .22)
        base = L.c.copy()
        if nom == "larga":
            telar(L, m, q, [(.0, .012, 0x4a3038, None), (.016, .062, FALDA, 0x9a5a44), (.066, .070, 0x8a4a40, None), (.078, .105, FALDA, 0x36566a)], 21, .080)
            g = np.random.default_rng(3)                                  # (faint threads of colour all over)
            nn = ruido(w, h, 300, 150, 8)
            L.tinta((nn > .80) * 1.0, 0x465e74, .5), L.tinta((ruido(w, h, 260, 130, 9) > .84) * 1.0, 0x7a4038, .4)
        elif nom == "corta":
            telar(L, m, q, [(.0, .010, CREMA, None), (.010, .055, ROJO, CREMA), (.055, .062, CREMA, None), (.062, .105, PETROLEO, 0xa05a3c), (.105, .111, CREMA, None), (.111, .16, 0x4a2a30, CREMA), (.16, .24, AZUL, 0x7a4038)], 25, .075)
        else:
            L.tela(.2, 27, .08)
            L.tinta(suave(.10, 0, m), 0x4a3a34, .5)
        L.c = L.c * .75 + L.c * (base / (np.array(rgbs(FALDA)) + 1e-3)).clip(.5, 1.4) * .25
        # torn into strips at the hem
        nn = .5 * ruido(w, h, w // 9, 6, 31 + idx) + .5 * ruido(w, h, w // 26, 9, 41 + idx)
        L.a = np.where(m < (.085 if nom != "corta" else .022) * (np.clip(nn - .34, 0, 1) * 1.8) ** 1.4, 0, 1).astype(np.float32)
        y0, x0 = int(2048 * caja[2]), int(2048 * caja[0])
        tex.c[y0:y0 + h, x0:x0 + w], tex.a[y0:y0 + h, x0:x0 + w] = L.c, L.a
        M.rejilla(G, pierna(G), uv=caja, dentro=.002)
    partes.append(M.objeto(C, material("falda", tex, rough=.95, corte=True)))

    # the loose panels in front
    M = Monton("panos")
    tex = Lienzo(1536, 1024, LINO)
    L = Lienzo(512, 1024, 0xa89682)
    L.tela(.16, 3, .08), L.tinta((ruido(512, 1024, 40, 60, 2) > .72) * 1.0, 0x6a5648, .4)
    tex.c[:, :512] = L.c
    L = Lienzo(512, 1024, ROJO)
    u, vv = (L.U - .5) * .075, L.V * .52
    telar(L, np.abs(u), vv, [(.0, .014, 0x3a2430, None), (.030, .034, CREMA, None), (.0345, .040, 0x7a2c38, None)], 33, .05)
    zz = np.abs(((vv / .052) % 1) - .5) * 2
    for q in range(10):
        L.trazo(np.array(SIGNOS[q % 5]) * (.034, .040) + (0, .030 + q * .052), .0050, [CREMA, 0xa0503c, 0x3a5c68][q % 3], u, vv)
    L.c *= (.8 + .4 * ruido(512, 1024, 90, 160, 6))[..., None]
    tex.c[:, 512:1024] = L.c
    L = Lienzo(512, 1024, FALDA)
    L.tela(.12, 5, .06), L.tinta((ruido(512, 1024, 130, 200, 8) > .80) * 1.0, 0x50647a, .5)
    telar(L, L.V * .55, L.U * .12, [(.02, .032, 0x7a3c38, None), (.036, .075, FALDA, 0x9a5a44), (.080, .085, 0x7a3c38, None)], 35, .040)
    tex.c[:, 1024:] = L.c
    nn = ruido(1536, 1024, 220, 8, 3)
    tex.a = np.where(tex.V < .07 * np.clip(nn - .3, 0, 1) * 1.6, 0, 1).astype(np.float32)
    for pts, an, caja, pli, lado, corte in (
            ([(.082, -.205, 1.000), (.090, -.232, .90), (.092, -.240, .72), (.092, -.240, .470)], [(0, .080), (.3, .098), (1, .125)], (.67, .995), (.010, 1.7, .4), (1, .22, 0), .04),
            ([(-.050, -.214, 1.000), (-.054, -.240, .92), (-.052, -.246, .80), (-.050, -.244, .650)], [(0, .062), (.3, .092), (1, .120)], (.005, .33), (.007, 1.3, 1.0), (1, -.12, 0), .06),
            ([(.018, -.220, 1.005), (.020, -.252, .92), (.022, -.262, .74), (.024, -.262, .500)], [(0, .055), (1, .072)], (.338, .662), (.003, .6, 0), (1, .03, 0), -.03),
            ([(-.112, -.180, .995), (-.124, -.212, .92), (-.130, -.222, .84), (-.134, -.222, .745)], [(0, .05), (1, .070)], (.34, .66), (.005, 1.0, 2), (1, -.65, 0), .03)):
        G, _ = cinta(pts, an, lado, 30, 11, pli)
        inc = corte * np.linspace(-1, 1, 11)
        G[:12, :, 2] += inc[None] * np.linspace(1, .04, 12)[:, None]
        M.rejilla(G, pierna(G, .85), uv=(caja[0], caja[1], 0, 1), dentro=.002)
    # cords and narrow rags between them
    g = np.random.default_rng(9)
    for i in range(16):
        x = g.uniform(-.17, .17)
        y = -.225 + 1.6 * x * x + g.uniform(-.015, .01)
        l = g.uniform(.15, .36)
        G, _ = cinta([(x, y + .03, 1.0), (x * 1.05, y - .012, .93), (x * 1.08, y - .020, .93 - l * .5), (x * 1.08 + g.uniform(-.01, .01), y - .018, .93 - l)], g.uniform(.007, .016), (1, 3 * x, 0), 14, 3, (.001, .5, 0))
        c0 = g.uniform(0, .95)
        M.rejilla(G, pierna(G, .85), uv=(c0, c0 + .03, .1, 1))
        if i % 2:
            cuenta(hueso, tuple(G[0, 1]), .0055, i, {"Hips": .4, "ThighLeft" if x > 0 else "ThighRight": .6}, 1.4)
    partes.append(M.objeto(C, material("panos", tex, rough=.95, corte=True)))
    # the short under-trousers
    M = Monton("calzon")
    for k, s in LADOS:
        th = np.linspace(-math.pi, math.pi, 40, endpoint=False)
        T, Sz = np.meshgrid(th, np.linspace(.735, 1.03, 16))
        pie = C.eje_pierna[k]

        def eje(q, pie=pie, k=k):
            f = suave(.60, .86, q)[..., None]
            return pie(np.minimum(q, .80)) * (1 - f) + np.stack([np.full(q.shape, .085 * k), np.zeros(q.shape)], -1) * f
        o, d, r = torno(C.pierna[k], eje, T, Sz, plano=k)
        M.rejilla(o + d * (alisar(r, 3, True) + .006)[..., None], ("piel", BRAZOS), True, dentro=.003)
    L = Lienzo(256, 256, 0x4a2630)
    L.tela(.2, 3, .08), L.tinta((L.V < .16) * (np.sin(L.U * 150) > 0), 0x8a6a58, .7)
    partes.append(M.objeto(C, material("calzon", L, rough=.95)))


def poncho(partes, C):
    """Over both shoulders and open in front: from the neck it follows the shoulder and the arm, then hangs; short at
    the arms, down to a point behind."""
    nu, nv = 150, 56
    ab = .74
    th = ab + (TAU - 2 * ab) * np.linspace(0, 1, nu)
    f = np.abs(np.where(th > math.pi, TAU - th, th))                       # (0 in front, π behind)
    bajo = curva([(.74, 1.235), (1.05, 1.180), (1.5, 1.150), (1.95, 1.090), (2.35, .985), (2.75, .850), (math.pi, .715)], f)
    cy = -.004
    G = np.zeros((nv, nu, 3))
    perfiles = []
    ro = np.linspace(.070, .36, 40)
    for j, t in enumerate(th):
        dx, dy = math.sin(t), -math.cos(t)
        p = []
        for q in ro:
            h = C.todo.ray_cast(Vector((dx * q, cy + dy * q, 1.505)), Vector((0, 0, -1)), 1.2)[0]
            p.append((q, h.z if h is not None else -1))
        p = np.array(p)
        borde = p[p[:, 1] > 1.20][-1, 0] if (p[:, 1] > 1.20).any() else .15
        perfiles.append((p, borde))
    borde = np.array([q[1] for q in perfiles])
    for _ in range(10):
        borde = np.convolve(np.pad(borde, 1, mode="edge"), [.25, .5, .25], "valid")
    tab = np.zeros((nu, 24))                                               # height at fractions of the way to the edge
    for j, (p, _) in enumerate(perfiles):
        q = np.linspace(.070, borde[j], 24)
        z = np.interp(q, p[:, 0], np.where(p[:, 1] < 1.2, 1.2, p[:, 1]))
        z = np.minimum(np.maximum.accumulate(z[::-1])[::-1], 1.490)
        tab[j] = z
    for _ in range(10):
        tab = (np.pad(tab, ((1, 0), (0, 0)), mode="edge")[:-1] + 2 * tab + np.pad(tab, ((0, 1), (0, 0)), mode="edge")[1:]) / 4
        tab[:, 1:-1] = (tab[:, :-2] + 2 * tab[:, 1:-1] + tab[:, 2:]) / 4
    largo_ = np.zeros(nu)
    for j, t in enumerate(th):
        q = np.linspace(.070, borde[j], 24)
        zc = tab[j] + .016
        zc = np.minimum(zc, zc[0] + .004)
        caida = np.linspace(zc[-1] - .022, bajo[j] - .052, 26)
        vuelo = borde[j] + .012 + .010 * suave(0, .05, zc[-1] - caida) + (.16 - .06 * suave(1.9, 1.4, f[j])) * np.clip(zc[-1] - .05 - caida, 0, 1) * (.55 + .30 * suave(2.2, 3.0, f[j]))
        r = np.concatenate([q, vuelo])
        z = np.concatenate([zc, caida])
        s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(z)))])
        largo_[j] = s[-1]
        sn = np.linspace(0, s[-1], nv)
        r, z = np.interp(sn, s, r), np.interp(sn, s, z)
        for _ in range(4):
            r[1:-1] = (r[:-2] + 2 * r[1:-1] + r[2:]) / 4
            z[1:-1] = (z[:-2] + 2 * z[1:-1] + z[2:]) / 4
        G[::-1, j] = np.stack([r * math.sin(t), cy - r * math.cos(t), z], 1)
    T = np.broadcast_to(th, (nv, nu))
    cae = np.clip(1.40 - G[..., 2], 0, 1)
    pl = (.030 * np.clip(cae, 0, .5)) * np.sin(13 * T + 1.3 * np.sin(4 * T)) + .003 * np.sin(24 * T + 3 * np.sin(5 * T)) * suave(0, .1, cae)
    G[..., 0] += pl * np.sin(T)
    G[..., 1] -= pl * np.cos(T)
    L = Lienzo(2048, 1024, ROJO, G)
    m = (L.V * L.campo(np.broadcast_to(largo_, T.shape))) - .052
    q = (L.campo(T) - math.pi) * .27
    telar(L, m, q, [(0, .010, CREMA, None), (.010, .042, PETROLEO, None), (.042, .050, CREMA, None), (.050, .062, 0x7a2c38, None), (.062, .070, CREMA, None), (.070, .150, ROJO, CREMA), (.150, .158, CREMA, None), (.158, .180, AZUL, None),
                    (.180, .187, CREMA, None), (.187, .275, ROJO, CREMA), (.275, .283, CREMA, None), (.283, .335, PETROLEO, 0xa8584a), (.335, .343, CREMA, None), (.343, .435, ROJO, CREMA), (.435, .443, CREMA, None), (.443, .50, AZUL, 0x9a4a3c),
                    (.50, .508, CREMA, None), (.508, .60, ROJO, CREMA), (.60, .607, CREMA, None), (.607, .70, PETROLEO, CREMA)], 51, .105)
    L.pliegues(pl, .22)
    fleco(L, m, q, .050, 0xb09a82)
    M = Monton("poncho")
    M.rejilla(G, ("piel", ("HandLeft", "HandRight", "Head")), dentro=.0035)
    partes.append(M.objeto(C, material("poncho", L, rough=.95, corte=True)))
    return bvh_rejilla(G, False)


def botas(partes, C, metal):
    tabla = [(0, -.012, .272), (.030, -.015, .273), (.046, -.014, .262), (.062, -.012, .236), (.080, -.010, .196), (.104, -.008, .158), (.135, -.004, .132), (.18, .0, .118)]
    suela = [(-.02, .031), (.0, .036), (.05, .039), (.12, .042), (.18, .051), (.225, .051), (.28, .042)]
    nivel = np.concatenate([np.linspace(.022, .06, 8), np.linspace(.068, .16, 11), np.linspace(.18, .475, 22)])
    nu = 48
    U, S, F, V = Monton("botas"), Monton("suelas"), Monton("piel-cana"), Monton("correas")

    def ancho(z, y):
        return curva(suela, y) * np.interp(z, [.02, .06, .10, .16], [1, .98, .95, 1.0])
    for k, s in LADOS:
        pie = ((.097 * k, .102), (.180 * k, -.984))
        P = zapato_corte(U, k, pie, tabla, ancho, nivel, None, nu)
        a = np.linspace(-math.pi, math.pi, nu, endpoint=False)
        T, Sz = np.meshgrid(a, nivel)
        eje = C.eje_pierna[k]
        o, d, r = torno(C.pierna[k], eje, T, np.maximum(Sz, .10))
        r = np.maximum(alisar(r, 3, True) + .010, curva([(.10, .048), (.17, .052), (.28, .062), (.36, .070), (.48, .074)], Sz))
        arr = (.0050 * np.sin(TAU * Sz / .046 + 1.8 * np.sin(T * k + .5) + np.sin(2 * T)) + .002 * np.sin(TAU * Sz / .021 + 3 * np.sin(T))) * suave(.10, .17, Sz)
        cana = o + d * (r + arr)[..., None]
        fz = suave(.095, .165, Sz)[..., None]
        P = P * (1 - fz) + cana * fz
        alto = suave(.10, .18, P[..., 2]).ravel()
        U.rejilla(P, {"Foot" + s: 1 - alto, "Shin" + s: alto}, True, dentro=.006)
        if k > 0:
            Pl, al = P, arr
        t, sn = np.cos(a), np.sin(a)
        filas = []
        for z, e in ((.0, -.001), (.001, .003), (.020, .0055), (.028, .005), (.031, .0)):
            y = .1285 + .144 * np.sign(t) * np.abs(t) ** .92
            x = curva(suela, y) * np.sign(sn) * np.abs(sn) ** .80
            y, x = y + e * np.sign(t) * np.abs(t) ** .92, x + e * np.sign(sn) * np.abs(sn) ** .80
            hueco = .007 * suave(.075, .085, y) * suave(.135, .115, y) * (z < .01)
            filas.append(np.stack([pie[0][0] + pie[1][0] * y - pie[1][1] * x, pie[0][1] + pie[1][1] * y + pie[1][0] * x, z + hueco], -1))
        G = np.array(filas)
        S.rejilla(G, "Foot" + s, True)
        S.pon(np.vstack([G[0], G[0].mean(0)]), [(j, nu, (j + 1) % nu) for j in range(nu)], np.full((nu + 1, 2), .1), "Foot" + s)
        # straps wound up the leg, some crossing; the broad woven one below the fur
        bota = bvh_rejilla(P)
        th = np.linspace(-math.pi, math.pi, 44, endpoint=False)

        def correa(z, h, inc, fila, sale=.005, fa=0.0):
            tt = np.linspace(-1, 1, 5)
            Tc, Tt = np.meshgrid(th, tt)
            Sc = z + inc * .06 * np.sin(Tc * k + fa) + h * Tt
            o, d, r = torno(bota, eje, Tc, Sc, lejos=.2)
            V.rejilla(o + d * (alisar(r, 3, True) + sale * (1 - .7 * Tt**2) + .0012)[..., None], "Shin" + s, True, uv=(0, 1, fila / 4 + .01, (fila + 1) / 4 - .01))
        for z, h, inc, fila, fa in ((.170, .008, .30, 0, 0), (.196, .007, -.42, 1, .8), (.222, .009, .40, 0, 1.4), (.250, .008, -.36, 1, 2.2), (.276, .009, .44, 0, 2.8), (.300, .007, -.34, 1, 3.6), (.342, .026, .10, 2, .4), (.402, .013, -.14, 3, 1.0), (.462, .013, .05, 0, 0)):
            correa(z, h, inc, fila, .0065 if h > .02 else .005, fa)
        for y0 in (.0,):                                                  # the buckled strap over the instep
            pts = []
            for u in np.linspace(-1, 1, 15):
                h = bota.ray_cast(Vector((pie[0][0] + pie[1][0] * .125 + .98 * u * .06, pie[0][1] + pie[1][1] * .125 + pie[1][0] * u * .06, .30)), Vector((-.55 * u, .35, -1)).normalized(), .5)[0]
                if h is not None:
                    pts.append((h.x, h.y, h.z + .002))
            if len(pts) > 5:
                V.tubo(linea(pts, 20), .0075, "Foot" + s, m=6, plano=.40, ref=(0, -1, .5), u=(.1, .9), v=(.05, .20))
        # fur: tufts that hang from two cuffs
        g = np.random.default_rng(4 + k)
        for z0, l in ((.452, .034), (.440, .040), (.392, .032), (.380, .036)):
            for i in range(34):
                t0 = TAU * (i + g.uniform(-.4, .4)) / 34
                o, d, r = torno(bota, eje, np.array([[t0]]), np.array([[z0]]), lejos=.2)
                p, d = (o + d * (r[0, 0] + .003))[0, 0], d[0, 0]
                ll = l * g.uniform(.8, 1.25)
                tan = np.array([-d[1], d[0], 0]) * g.uniform(-.008, .008)
                mechon(F, [p, p + d * .010 + tan * .5 - (0, 0, ll * .45), p + d * .008 + tan - (0, 0, ll)], g.uniform(.012, .018), .005, tuple(d), "Shin" + s, n=5, m=4, raiz=.8, uv=(g.uniform(0, .5), 1))
    L = Lienzo(1024, 1024, CUERO, Pl, True)
    L.tela(.18, 61, .05), L.pliegues(al, .28)
    hx, hy, fx, fy = .097, .102, .180, -.984
    A = (L.X - hx) * fx + (L.Y - hy) * fy
    osc, claro = 0x1c120c, 0x7a5e48
    lat = np.abs((L.X - hx) * -fy + (L.Y - hy) * fx)
    for a0, cu in ((.205, 1.2), (.060, -.4)):                             # the toe's and the heel's seams
        dd = np.abs(A - a0 + cu * lat ** 1.2 * .8)
        L.tinta(np.clip(.5 + (.0014 - dd) / .001, 0, 1) * (L.Z < .10), osc, .9), L.tinta(np.exp(-((dd - .004) / .0010) ** 2) * (L.Z < .10), claro, .45)
    L.tinta(suave(.05, .025, L.Z), osc, .45)
    L.tinta((ruido(1024, 1024, 120, 120, 6) > .82) * 1.0, claro, .3)
    partes.append(U.objeto(C, material("botas", L, rough=.75)))
    partes.append(S.objeto(C, material("suelas", None, 0x2c211a, .85)))
    partes.append(F.objeto(C, material("piel-cana", lienzo_pelo(0x7a6450, 0xc0a88c, 4, 64, 64), rough=.95)))
    tex = Lienzo(512, 512, CUERO)
    v4 = tex.V * 4 % 1
    for i, c in enumerate((0x3a2a20, 0x4e3a2c, 0x5a2430, 0x2e3a48)):
        tex.tinta((np.floor(tex.V * 4) == i) * 1.0, c)
    tex.tela(.16, 5, .06)
    z = np.floor(tex.V * 4) == 2
    for c, a in ((CREMA, .16), (0x2c4450, .0)):
        zz = np.abs(((tex.U * 9 + a) % 1) - .5) * 2
        tex.tinta(np.clip(.5 + (.10 - np.abs(v4 - .2 - .6 * zz + (a > 0) * .0 - (a == 0) * .22)) / .04, 0, 1) * z, c, .85)
    tex.c *= (1 - .45 * np.maximum(suave(.18, 0, v4), suave(.82, 1, v4)))[..., None]
    partes.append(V.objeto(C, material("correas", tex, rough=.85)))


def joyas(partes, C, metal, cuero, hueso):
    CUELLO = ("piel", ("Head", "ShoulderLeft", "ShoulderRight"))
    # the choker: three cords and a small medal
    for dz, sale, r in ((.012, .005, .0040), (.002, .007, .0052), (-.010, .008, .0040)):
        a = np.linspace(-math.pi, math.pi, 49)
        S = 1.492 + dz - .014 * np.cos(a)
        o, d, rr = torno(C.tronco, (0, -.012), a[None], S[None])
        p = (o + d * (np.clip(rr, .044, .064) + sale)[..., None])[0]
        p[-1] = p[0]
        if r > .005:
            for i, q in enumerate(linea(p, 64)[:-1]):
                cuenta(hueso, q, .0052, i * 5 + i // 3, {"Neck": 1.0}, 1.0)
        else:
            cuero.tubo(p, r, {"Neck": 1.0}, m=7, tapas=False)
    metal.disco((0, p[24][1] - .008, 1.478), (0, -1, 0), (0, 0, 1), .0135, .007, "Neck", uv=(.5, 1, .5, 1))

    def pecho(x, z, sale=.014):
        h = C.tronco.ray_cast(Vector((x, -.6, z)), Vector((0, 1, 0)), .7)[0]
        return (x, (h.y if h is not None else -.05) - sale, z)
    # two strings of beads over the collarbones, and the large medallion with its drops
    for pts, n in (([(-.076, .010, 1.482), (-.080, -.045, 1.462), pecho(-.056, 1.425), pecho(-.022, 1.402), pecho(0, 1.398), pecho(.022, 1.402), pecho(.056, 1.425), (.080, -.045, 1.462), (.076, .010, 1.482)], 40),
                   ([(-.094, .010, 1.474), (-.100, -.050, 1.448), pecho(-.080, 1.400), pecho(-.045, 1.366), pecho(-.020, 1.352)], 26), ([(.094, .010, 1.474), (.100, -.050, 1.448), pecho(.080, 1.400), pecho(.045, 1.366), pecho(.020, 1.352)], 26)):
        for i, q in enumerate(linea(pts, n)):
            cuenta(hueso, q, .0046 if i % 4 else .0060, i * 3 + i // 5, CUELLO, 1.0)
    c = pecho(0, 1.352, .022)
    metal.disco(c, (0, -1, .18), (0, 0, 1), .031, .009, "Chest", uv=(.5, 1, .5, 1), n=40)
    metal.aro(c, (0, 1, -.18), .0305, .0032, "Chest", n=40)
    for x in (-.016, 0, .016):
        q = np.array(c) + (x, -.002, -.030 - .004 * (x == 0))
        cuenta(hueso, q + (0, 0, -.004), .0040, int(x * 100) + 5, "Chest")
        mechon(metal, [q + (0, 0, -.008), q + (0, -.002, -.020), q + (0, 0, -.036 - .010 * (x == 0))], .010, .003, (0, -1, 0), "Chest", n=7, raiz=.4)
    for k, s in LADOS:
        # earrings
        x, y, z = .0920 * k, -.010, 1.592
        metal.aro((x, y, z), (1, 0, 0), .0065, .0019, "Head", n=16, m=6)
        metal.disco((x + .007 * k, y, z - .038), (k, -.55, 0), (0, 0, 1), .0300, .006, "Head", uv=(.5, 1, .5, 1), n=40)
        metal.aro((x + .007 * k, y, z - .038), (k, -.55, 0), .0295, .0028, "Head", n=40)
        # the wrists: leather, cords and beads piled up; higher, the dark wraps round the arm
        eje = C.eje_brazo[k]
        a = np.linspace(-math.pi, math.pi, 30, endpoint=False)
        for i, (z, h, sale) in enumerate(((.992, .0060, .0075), (.978, .0050, .0100), (.966, .0060, .0070), (.950, .0085, .0080), (.934, .0050, .0110), (.923, .0052, .0080))):
            T, Tt = np.meshgrid(a, np.linspace(-1, 1, 5))
            o, d, r = torno(C.brazo[k], eje, T, z + .005 * np.sin(T * 1 + i * 1.7) + h * Tt)
            G = o + d * (alisar(r, 3, True) + sale * (1 - .55 * Tt**2))[..., None]
            cuero.rejilla(G, "Forearm" + s, True, uv=(0, 1, .1 * i, .1 * i + .15))
            if i in (1, 4):
                for j in range(0, 30, 2):
                    q = G[2, j] + d[2, j] * .002
                    cuenta(hueso, q, .0042, j + i, "Forearm" + s)
            if i == 3:
                q = G[2, 22 if k > 0 else 8] + d[2, 22 if k > 0 else 8] * .003
                metal.disco(q, d[2, 22 if k > 0 else 8], (0, 0, 1), .0095, .005, "Forearm" + s, uv=(.5, 1, .5, 1), n=20)
        for i, (z, h, sale) in enumerate(((1.168, .015, .010), (1.146, .013, .013), (1.126, .011, .009))):
            T, Tt = np.meshgrid(a, np.linspace(-1, 1, 7))
            o, d, r = torno(C.brazo[k], eje, T, z + .010 * np.sin(T * k + i * 1.4) + h * Tt)
            cuero.rejilla(o + d * (alisar(r, 3, True) + sale * (1 - .5 * Tt**2) + .0015 * np.sin(5 * Tt + 2 * T))[..., None], ("piel", ("Head",)), True, uv=(0, 1, .3 * i, .3 * i + .3))


def melena(partes, C, pon, hueso):
    M = Monton("pelo")
    g = np.random.default_rng(5)
    cen = np.array([0, -.035, 1.660])

    def craneo(p, sale):
        d = np.array(p, float) - cen
        d /= np.linalg.norm(d)
        h = C.cabeza.ray_cast(Vector(cen + d * .4), Vector(-d), .5)[0]
        return np.array(h) + d * sale if h is not None else np.array(p) + d * sale

    def sobre(x, z, sale):
        """Behind the back: on the poncho, never inside it."""
        h = pon.ray_cast(Vector((x, .7, z)), Vector((0, -1, 0)), .8)[0]
        return np.array([x, max(h.y if h is not None else .07, .062) + sale, z])

    def uv():
        a = g.uniform(0, .5)
        return a, a + g.uniform(.3, .5)
    # from the parting, back over the skull to behind the ear, and down the back in waves
    for k in (1, -1):
        for i in range(26):
            t = i / 25
            y0 = -.118 + .150 * t
            j = g.uniform(-1, 1)
            z1 = 1.700 - .055 * (1 - t) + .008 * j
            p = [craneo((.004 * k, y0, 1.80 - .3 * max(0, y0 - 0) ** 1), .004), craneo((.040 * k, y0 + .010, 1.765 - .030 * (1 - t)), .009), craneo((.078 * k, -.045 + .080 * t, z1), .010), craneo((.080 * k, .022 + .050 * t, 1.650 + .010 * j), .012)]
            x = (.098 - .070 * t) * k + .006 * j
            fin = 1.17 + g.uniform(-.05, .06)
            p += [np.array([x * 1.0, .055 + .030 * t + .004 * j, 1.575]), sobre(x * 1.06, 1.47, .012 + .008 * g.random()), sobre(x * 1.05, 1.35, .014 + .010 * g.random()), sobre(x * .95 + .01 * j, fin, .012 + .012 * g.random())]
            mechon(M, p, g.uniform(.024, .034), .012, "eje", ("piel", BRAZOS + ("ShoulderLeft", "ShoulderRight")) if False else None, n=26, onda=(g.uniform(.005, .009), g.uniform(2.2, 3.2), g.uniform(0, 6)), uv=uv(), raiz=.5, pesos=caida)
        # beside the neck, over the collar and a little to the front
        for i in range(7):
            j = g.uniform(-1, 1)
            x = .092 * k
            p = [craneo((.030 * k, -.105 + .010 * i, 1.75), .007), craneo((.074 * k, -.060 + .012 * i, 1.705), .012), np.array([.092 * k, .012 + .004 * i, 1.640]), np.array([.096 * k, .034 + .004 * i, 1.560]),
                 np.array([(.108 + .003 * i) * k, .032 + .010 * i, 1.500]), np.array([(.122 + .004 * j) * k, .030 + .016 * i, 1.462]), sobre((.118 + .006 * j) * k, 1.36, .016), sobre((.112 + .008 * j) * k, 1.24 + .03 * j, .016)]
            mechon(M, p, g.uniform(.020, .028), .011, "eje", None, n=24, onda=(.006, 2.4, g.uniform(0, 6)), uv=uv(), raiz=.5, pesos=caida)
        # loose locks that frame the face
        for x1, y1, x2, y2, fin, w in ((.074, -.100, .086, -.078, 1.470, .010), (.066, -.112, .080, -.094, 1.555, .007), (.080, -.085, .094, -.060, 1.430, .012), (.058, -.120, .074, -.106, 1.610, .005)):
            p = [craneo((.010 * k, -.115, 1.765), .006), craneo((.044 * k, -.120, 1.735), .008), np.array([x1 * k, y1, 1.685]), np.array([x2 * k, y2, 1.620]), np.array([(x2 + .002) * k, y2 - .004, (1.62 + fin) / 2]), np.array([(x2 + .006) * k, y2 - .016, fin])]
            mechon(M, p, w * 1.5, w * .7, "eje", "Head", n=22, onda=(.0045, 2.0, g.uniform(0, 6)), uv=uv())

    def trenza(pts, r, vueltas, n=90, pesos=None, peso="Head"):
        p = linea(pts, n)
        _, a, b = marcos(p, np.stack([p[:, 0], p[:, 1] + .012, np.full(n, .02)], 1))
        t = np.linspace(0, 1, n)
        fino = 1 - .45 * suave(.8, 1, t)
        for h in range(3):
            f = TAU * (vueltas * t / 2 + h / 3)
            q = p + b * (r * 1.05 * np.sin(f) * fino)[:, None] + a * (r * .50 * np.sin(2 * f) * fino)[:, None]
            M.tubo(q, r * .80 * fino, peso if pesos is None else pesos(q, 8), m=8, ref=(0, 1, 0), v=(0, 1), u=(.1 + .25 * h, .4 + .25 * h))
    # the crown: from each temple over the ear to the back of the head
    for k in (1, -1):
        trenza([craneo((.020 * k, -.125, 1.755), .010), craneo((.060 * k, -.090, 1.735), .014), craneo((.088 * k, -.030, 1.712), .016), craneo((.084 * k, .030, 1.700), .018), craneo((.045 * k, .075, 1.690), .020), craneo((.004 * k, .090, 1.680), .022)], .0098, 13)
        # and the two that come down to meet the middle one
        trenza([craneo((.064 * k, .055, 1.690), .018), np.array([.066 * k, .105, 1.590]), sobre(.062 * k, 1.47, .030), sobre(.050 * k, 1.36, .036), sobre(.022 * k, 1.245, .036)], .0165, 11, pesos=caida)
    trenza([craneo((0, .09, 1.675), .018), np.array([0, .122, 1.590]), sobre(0, 1.47, .040), sobre(0, 1.36, .048), sobre(0, 1.245, .044)], .0185, 11, pesos=caida)
    q = sobre(0, 1.236, .040)
    for i in range(9):                                                    # the tie, and the loose end below it
        a = TAU * i / 9
        cuenta(hueso, q + (.030 * math.cos(a), .020 * math.sin(a), 0), .0068, i, "Chest")
    for i in range(14):
        a = TAU * i / 14
        f = np.array([math.cos(a), math.sin(a), 0])
        mechon(M, [q + f * (.020, .012, 0), q + f * (.034, .020, 0) + (0, .004, -.035), q + f * (.030, .016, 0) + (0, .004, -.080), q + f * (.014 + g.uniform(0, .02), .012, 0) + (0, .002, -.130 - g.uniform(0, .03))], .024, .012, tuple(f + (0, .2, 0)), None, n=14, onda=(.005, 1.4, i), uv=uv(), pesos=caida)
    L = lienzo_pelo(PELO, LUZ_PELO, 8, 256, 512)
    partes.append(M.objeto(C, material("pelo", L, rough=.55)))
    # the feathers behind her right temple, tied with red beads
    M = Monton("plumas")
    base = craneo((-.080, .045, 1.700), .026)
    for i, (fin, w, c) in enumerate((((-.150, .120, 1.545), .030, 0), ((-.122, .150, 1.520), .028, 1), ((-.172, .085, 1.575), .024, 0))):
        fin = np.array(fin)
        med = (base + fin) / 2 + (-.014, .006, .012)
        n = 20
        p = linea([base, med, fin], n)
        t = np.linspace(0, 1, n)
        _, a, b = marcos(p, (-.25, -1, .1))
        an = w * np.interp(t, [0, .12, .2, .55, .88, 1], [.06, .06, .55, 1, .75, .05])
        u = np.linspace(-.5, .5, 7)
        G = p[:, None] + b[:, None] * (an[:, None] * u[None])[..., None] + a[:, None] * (.004 * (1 - (2 * u[None]) ** 2) * (an[:, None] / w))[..., None]
        M.rejilla(G, "Head", uv=(.5 * c, .5 * c + .5, 0, 1))
        cuenta(hueso, base + (fin - base) * .05, .0072, 0 if i != 1 else 4, "Head"), cuenta(hueso, base + (fin - base) * .12, .0060, 1 + i, "Head")
    cuenta(hueso, base, .0095, 0, "Head")
    L = Lienzo(512, 512, 0xd8cfc4)
    c = L.U * 2 % 1 - .5
    osc = np.where(L.U > .5, suave(.35, .60, L.V), suave(.62, .74, L.V + .10 * np.abs(c)))
    L.tinta(osc, 0x27242a), L.tinta((np.abs(L.V - .66) < .05) * (L.U < .5) * 1.0, 0x33505e, .6)
    L.c *= (.82 + .30 * (np.sin((L.V * 1.0 - np.abs(c) * .9) * 260) * .5 + .5))[..., None]
    L.tinta(np.clip(.5 + (.022 - np.abs(c)) / .01, 0, 1), 0x8a7a66, .9)
    corte = ((L.V - np.abs(c) * .9) * 11 + (L.U > .5) * .4) % 1
    L.a = np.where((np.abs(c) > .30) & (corte < .13) & (L.V > .2), 0, 1).astype(np.float32)
    partes.append(M.objeto(C, material("plumas", L, rough=.8, corte=True)))


def caida(p, m):
    """Long hair goes with the head above the shoulders and with the back below them."""
    w = np.repeat(suave(1.47, 1.60, np.asarray(p)[:, 2]), m)
    return {"Head": w, "Chest": 1 - w}
