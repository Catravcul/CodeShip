"""Nevaeh's clothes, hair and boots, from her design sheet (Berón, 2026-12-23). See lamina_base.py for the toolkit."""
import math

import numpy as np

from lamina_base import (LADOS, TAU, Lienzo, Monton, alisar, borla, bvh_rejilla, cinta, curva, lienzo_metal, linea, material, otra_pierna, pestanas,
                         quitar_piel, ruido, suave, tope, torno, zapato_corte)

CREMA, MORADO, CORSE, FAJIN, AZUL, BOTA = 0xd8cabd, 0x3a1c36, 0x33182e, 0x4c2142, 0x8b9cb2, 0x2a2030
ORO, TACON, PELO = 0xc4964c, 0x744a36, 0x1d1a2a
BRAZOS = ("HandLeft", "HandRight", "ForearmLeft", "ForearmRight")
PECHO = ("piel", BRAZOS + ("Head",))                                       # (a blouse goes with the skin of the shoulder)
TRONCO = ("piel", BRAZOS + ("ShoulderLeft", "ShoulderRight", "Head"))
CADERA = {"Hips": 1.0}


def greca(w, h, W, H, base, seed, borde=True):
    """The sash's cloth: golden angular signs in a column between two pairs of lines, and lines across its end (v=0)."""
    L = Lienzo(w, h, base)
    u, v = (L.U - .5) * W, L.V * H
    g = np.random.default_rng(seed)
    L.tela(.07, seed)
    formas = [[(-.5, -.5), (.5, .1), (-.5, .5)], [(-.5, .4), (.4, .5), (.1, -.5)], [(-.5, -.4), (0, .5), (.5, -.4)], [(-.4, .5), (-.4, -.4), (.5, -.1)],
              [(-.5, 0), (.1, .5), (.5, -.1), (-.1, -.5)], [(.5, .5), (-.4, .1), (.4, -.5)], [(-.5, .5), (.5, .2)], [(0, .5), (.45, 0), (-.3, -.5)]]
    A = W * .56
    x0 = W * .10
    for i, z in enumerate(np.arange(.050, H, .030)):
        for q in (-1, 1):
            f = np.array(formas[g.integers(0, len(formas))], float)
            f = f * (A * .40, .026) + (x0 + q * A * .24, z + (.013 if q > 0 else 0))
            L.trazo(f, .0036, ORO, u, v, alfa=.92, borde=.001)
    for x, a in ((x0 - A * .56, .0036), (x0 + A * .56, .0036), (W / 2 - .006, .0030)):
        L.trazo([(x, 0), (x, H)], a, ORO, u, v, alfa=.92, borde=.001)
    if borde:
        L.tinta((v < .040) * 1.0, base, .9)
        for z, a in ((.008, .005), (.034, .0032)):
            L.trazo([(-W, z), (W, z)], a, ORO, u, v, borde=.001)
        L.trazo([(-W / 2 + i * W / 9, .015 + (.013 if i % 2 else 0)) for i in range(10)], .0028, ORO, u, v, borde=.001)
    L.c *= (.92 + .16 * ruido(w, h, 40, 60, seed + 5))[..., None]
    return L


def vestir(body, eyes, P, C):
    partes = []
    oro = Monton("metal", (.05, .45, .05, .45))
    th0 = np.linspace(-math.pi, math.pi, 80, endpoint=False)

    # ── Blouse: a deep neckline over the bust, high at the nape; behind, the purple bodice and the bare waist ──
    def escote(p):
        x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
        copa = 1.292 + 1.35 * np.maximum(x - .004, 0) - .020 * np.exp(-((x - .030) / .022) ** 2)
        # (in front it closes towards the neck: the cloth covers the shoulders up to its foot)
        return np.where(y < .0, (z > copa) & (x < np.interp(z, [1.36, 1.42, 1.46], [.085, .062, .050])) | (z > 1.470), (x < .072) & (z > 1.478))
    top = tope(C, th0, .006, escote, 1.27, suaviza=2)
    atras = suave(1.7, 2.3, np.abs(th0))
    bajo = 1.205 + atras * (.058 + .030 * np.cos(th0 - math.pi))
    v = np.linspace(0, 1, 48)[:, None]
    T, S = np.broadcast_to(th0, (48, 80)), bajo + (top - bajo) * v
    o, d, r = torno(C.tronco, (0, -.01), T, S, 1.30)
    arr = .0022 * np.sin(7 * T + 30 * S) * suave(.9, 1.4, np.abs(T)) * suave(2.3, 1.8, np.abs(T))
    r = np.maximum(alisar(r, 5, True), r - .001)                          # (smooth, but never under the bust)
    # under the bust the cloth hangs from its fullest point and is only gathered in at the bodice: a round, full bust in profile
    fil = np.arange(48)[:, None]
    ap = np.where(S < 1.36, r, 0).argmax(0)[None]
    u = np.clip((ap - fil) / np.maximum(ap, 1), 0, 1)
    cae = r[:1] + (np.take_along_axis(r, ap, 0) - r[:1]) * (1 - u ** 2.5)
    r = np.where(fil < ap, r + (np.maximum(r, cae) - r) * suave(1.35, .95, np.abs(T)), r)
    G = o + d * (r + .006 + arr)[..., None]
    L = Lienzo(1024, 1024, CREMA, G, True)
    L.tela(.03, 3)
    ax = np.abs(L.X)
    sombra = np.exp(-((ax - .012) / .014) ** 2) * (L.Y < -.05) * suave(1.24, 1.30, L.Z)
    L.tinta(sombra, 0x9a8478, .35)
    L.tinta(suave(1.250, 1.215, L.Z) * (L.Y < 0), 0x9a8478, .45)
    for sg in (1, -1):                                                    # the seams under each cup
        L.trazo([(sg * .004, 1.292), (sg * .022, 1.262), (sg * .060, 1.244), (sg * .105, 1.262), (sg * .135, 1.31)], .0016, 0x8a7468, donde=L.Y < 0, alfa=.8)
        for q in range(5):
            L.trazo([(sg * (.022 + .022 * q), 1.222), (sg * (.026 + .021 * q), 1.246)], .0014, 0x9a8478, donde=L.Y < 0, alfa=.55)
    L.tinta((L.V > .955) * (L.Y < .0) * 1.0, 0xe6dacd, .9), L.tinta((np.abs(L.V - .953) < .004) * (L.Y < 0) * 1.0, 0x8a7468, .8)
    esp = (L.Y > .0) * suave(.118, .114, ax + .10 * np.maximum(L.Z - 1.42, 0))
    L.tinta(esp, MORADO), L.tinta(np.exp(-((ax + .10 * np.maximum(L.Z - 1.42, 0) - .114) / .0022) ** 2) * (L.Y > 0), 0x1a0c1a, .9)
    L.trazo([(0, 1.2), (0, 1.5)], .0018, 0x1a0c1a, donde=L.Y > 0, alfa=.8)
    for sg in (1, -1):
        L.trazo([(sg * .055, 1.24), (sg * .050, 1.36), (sg * .070, 1.47)], .0016, 0x1a0c1a, donde=L.Y > 0, alfa=.7)
        L.trazo([(sg * .058, 1.24), (sg * .053, 1.36), (sg * .073, 1.47)], .0008, 0x6a4460, donde=L.Y > 0, alfa=.6)
    L.tinta((L.V < .035) * esp, 0x1a0c1a, .7)
    M = Monton("blusa")
    M.rejilla(G, PECHO, True, dentro=.003)
    partes.append(M.objeto(C, material("blusa", L, rough=.88)))

    # puffed sleeves, gathered at the shoulder and above the elbow
    M = Monton("mangas")
    for k, s in LADOS:
        th = np.linspace(-math.pi, math.pi, 72, endpoint=False)
        t = np.linspace(0, 1, 26)
        cz = C.eje_brazo[k](np.array(1.36))
        z = 1.196 + (1.462 - 1.196) * t
        rad = curva([(0, .046), (.035, .047), (.07, .066), (.16, .084), (.29, .086), (.45, .076), (.62, .061), (.78, .049), (.92, .036), (1, .012)], t)
        Tt, Tz = np.meshgrid(th, t)
        pl = np.sin(11 * Tt + 1.5 * np.sin(2 * Tt)) * .0050 * (suave(.42, .05, Tz) * suave(0, .05, Tz) + .8 * suave(.55, .85, Tz) * suave(1, .93, Tz))
        pl += .0045 * np.sin(4 * Tt + 9 * Tz)* suave(.1, .3, Tz)
        R = rad[:, None] + pl
        cx = cz[0] + k * (.010 * np.exp(-((t - .28) / .2) ** 2) - .024 * suave(.5, 1, t))
        G = np.stack([cx[:, None] + R * np.sin(Tt) * .98, cz[1] - R * np.cos(Tt) * 1.06, np.broadcast_to(z[:, None], Tt.shape) - .010 * suave(.05, .25, Tz) * suave(.6, .2, Tz)], -1)
        G[..., 0] = np.where(G[..., 0] * k < .118, .118 * k + .1 * (G[..., 0] - .118 * k), G[..., 0])
        M.rejilla(G, ("piel", ("Hand" + s, "Head", "Neck")), True, dentro=.003)
    L = Lienzo(1024, 512, CREMA, G, True)
    L.tela(.03, 5), L.pliegues(pl, .14)
    L.tinta((np.abs(L.V - .055) < .006) * 1.0, 0x8a7468, .8)
    g = np.random.default_rng(8)
    for q in range(26):                                                   # creases that die away from the gathers
        x, up = g.uniform(0, 1), q % 2
        a, b = (.07, g.uniform(.16, .34)) if up else (.93, g.uniform(.62, .80))
        dd = L.dist([(x, a), (x + g.uniform(-.02, .02), b)], L.U, L.V)
        L.tinta(np.exp(-(dd / .0030) ** 2) * np.clip(np.abs(L.V - b) / abs(b - a), 0, 1), 0x7a645a, .7)
    partes.append(M.objeto(C, material("mangas", L, rough=.88)))

    # ── Corset: boned, its golden edge following the bust ──
    v = np.linspace(0, 1, 24)[:, None]
    arriba = 1.232 - .012 * np.cos(2 * th0) * suave(1.2, .2, np.abs(th0)) - .030 * suave(1.9, 2.8, np.abs(th0))
    T, S = np.broadcast_to(th0, (24, 80)), 1.030 + (arriba - 1.030) * v
    o, d, r = torno(C.tronco, (0, -.01), T, S)
    r = alisar(r, 5, True) + .009
    G = o + d * r[..., None]
    L = Lienzo(1024, 512, CORSE, G, True)
    L.tela(.05, 9)
    Tc = L.campo(np.abs(T))
    for a in (.0, .42, .86, 1.35, 1.9, 2.5):
        L.tinta(np.exp(-((Tc - a) / .012) ** 2), 0x120810, .85), L.tinta(np.exp(-((Tc - a - .035) / .008) ** 2), 0x5e3a56, .6)
    for a in (.21, .64):                                                  # the stitched golden lines on its front
        L.tinta(np.clip(.5 + (.010 - np.abs(Tc - a - .10 * np.sin((L.V - .2) * 3))) / .006, 0, 1) * (np.sin(L.V * 260) > -.3) * (L.V < .86), ORO, .75)
    L.tinta((L.V > .93) * 1.0, ORO), L.tinta((np.abs(L.V - .925) < .008) * 1.0, 0x1a0c10, .9), L.tinta((np.abs(L.V - .965) < .006) * 1.0, 0x8a6028, .7)
    M = Monton("corse")
    M.rejilla(G, TRONCO, True, dentro=.004)
    partes.append(M.objeto(C, material("corse", L, rough=.7)))

    # ── Harem trousers: loose from the hip, widest at the knee, gathered over the boots ──
    M, Ls, telas = Monton("pantalon"), [], []
    for k, s in LADOS:
        th = np.linspace(-math.pi, math.pi, 72, endpoint=False)
        z = np.concatenate([np.linspace(.335, .47, 24), np.linspace(.485, .88, 26), np.linspace(.90, 1.030, 12)])
        T, Sz = np.meshgrid(th, z)
        pie = C.eje_pierna[k]

        def eje(q, k=k, pie=pie):
            c = pie(np.minimum(q, .80)) + np.array([.012 * k, .0]) * suave(.75, .5, q)[..., None]
            f = suave(.60, .86, q)[..., None]
            return c * (1 - f) + np.stack([np.full(q.shape, .080 * k), np.full(q.shape, .0)], -1) * f
        o, d, r = torno(C.pierna[k], eje, T, Sz, plano=k)
        rad = curva([(.335, .067), (.350, .072), (.375, .098), (.42, .118), (.50, .120), (.60, .113), (.70, .103), (.80, .092), (.88, .082), (.98, .060), (1.08, .040)], Sz)
        r = np.maximum(alisar(r, 2, True) + .005, rad)                    # (close to her figure from the hip to the knee)
        lim = np.where(d[..., 0] * k < -1e-6, o[..., 0] * k / np.maximum(-d[..., 0] * k, 1e-6), 9)
        r = np.minimum(r, np.maximum(lim - .001 - .006 * suave(.76, .60, Sz), .01))
        tb = T * k
        arr = .0065 * np.sin(9 * tb + 1.3 * np.sin(3 * tb)) * suave(.46, .37, Sz) * suave(.335, .355, Sz)
        arr += .0080 * np.sin(3 * tb + 11 * Sz + .9 * np.sin(2 * tb)) * suave(.36, .46, Sz) * suave(.95, .80, Sz)
        arr += .0035 * np.sin(6 * tb - 14 * Sz) * suave(.36, .46, Sz) * suave(.95, .80, Sz)
        G = o + d * (r + arr * suave(0, .02, lim - r + .008))[..., None]
        telas.append(bvh_rejilla(G))
        L = Lienzo(768, 1024, AZUL, G, True)
        L.tela(.02, 30 + k), L.pliegues(arr, .16)
        tt = L.campo(T * k) * .10
        for t0, z0, t1, z1, cu in ((.2, .98, .9, .72, .1), (-.5, .96, -.9, .70, -.1), (1.3, .92, 1.6, .60, .1), (.1, .74, .6, .52, .1), (-.4, .70, .2, .50, -.1), (.9, .60, .3, .44, .15), (-.8, .56, -.1, .43, .1), (1.7, .55, 1.1, .42, .1),
                                   (0, .365, .1, .44, 0), (.45, .365, .6, .45, 0), (-.5, .365, -.7, .44, 0), (1.0, .365, 1.2, .43, 0), (-1.1, .365, -1.3, .44, 0), (1.6, .365, 1.9, .43, 0), (2.4, .365, 2.5, .45, 0), (-2.2, .365, -2.4, .44, 0),
                                   (2.7, .95, 2.2, .70, .1), (-2.7, .84, -2.0, .74, .1), (2.4, .70, 2.8, .50, .1), (-2.4, .66, -2.8, .46, .1)):
            q_ = linea([(t0 * .10, z0, 0), ((t0 + t1) / 2 * .10 + cu * .08, (z0 + z1) / 2, 0), (t1 * .10, z1, 0)], 10)[:, :2]
            d_ = L.dist(q_, tt, L.Z)
            f_ = np.clip(np.abs(L.Z - z1) / abs(z0 - z1), 0, 1) * (np.minimum(z0, z1) - .004 < L.Z) * (np.maximum(z0, z1) + .004 > L.Z)
            L.tinta(np.exp(-(d_ / .009) ** 2) * f_, 0x54657c, .45), L.tinta(np.clip(.5 + (.0010 - d_) / .0008, 0, 1) * f_, 0x3a4658, .75)
        L.tinta((np.abs(L.Z - .352) < .0022) * 1.0, 0x3a4658, .7)
        Ls.append(L)
        M.rejilla(G, ("piel", BRAZOS + otra_pierna(k)), True, uv=(0, .5, 0, 1) if k > 0 else (.5, 1, 0, 1))
    J = Lienzo(1536, 1024, AZUL)
    J.c = np.concatenate([Ls[0].c, Ls[1].c], 1)
    partes.append(M.objeto(C, material("pantalon", J, rough=.9)))

    fajin(partes, C, oro, telas)
    botas(partes, C, oro)
    joyas(partes, C, oro)
    mechas = Monton("mechas-oro", oro.caja)
    rastas(partes, C, mechas)

    def solar(L, x, y, r_, a, osc):                                       # the sun engraved on her discs
        L.tinta(np.exp(-((r_ - .30) / .035) ** 2), osc, .85), L.tinta((r_ < .13) * 1.0, osc, .55)
        for q in range(8):
            dd = np.abs((a - TAU * q / 8 + math.pi) % TAU - math.pi) * r_
            L.tinta(np.clip(.5 + (.045 * (.6 + .6 * r_) - dd) / .02, 0, 1) * (r_ > .34) * (r_ < .74), osc, .8)
    mat = material("metal", lienzo_metal(ORO, solar), rough=.34, metal=.55)
    partes.append(oro.aparte("pendientes").objeto(C, mat))
    partes.append(mechas.objeto(C, mat))                                  # (the gold of the hair, hidden with it)
    partes.append(oro.objeto(C, mat))
    M = Monton("pestanas")
    pestanas(M, C, eyes, .0040, .012, .55, sobre=True, pliegue=.0090, abajo=.0020)
    partes.append(M.objeto(C, material("pestanas", None, 0x0a0809, .6)))

    c, W = C.co, C.W
    arm = sum(W[f"{j}{s}"] for j in ("Shoulder", "Forearm", "Hand") for _, s in LADOS)
    ath = np.abs(np.arctan2(c[:, 0], -(c[:, 1] + .01)))
    tap = (c[:, 2] < 1.02) & (arm < .4) | (c[:, 2] > 1.05) & (c[:, 2] < 1.185) & (arm < .4)
    tap |= (c[:, 2] > 1.22) & (c[:, 2] < 1.27) & (arm < .4) & (ath < 1.5)
    tap |= (c[:, 2] > 1.31) & (c[:, 2] < 1.44) & (arm < .4) & (ath > 2.0)
    tap |= (arm > .6) & (c[:, 2] > 1.235) & (c[:, 2] < 1.43) | (c[:, 2] > 1.27) & (c[:, 2] < 1.52) & (np.abs(c[:, 0]) > .104)      # (the arm inside the puffed sleeve)
    quitar_piel(body, tap)
    return partes


def fajin(partes, C, oro, telas):
    M = Monton("fajin")
    n = 96
    a = np.linspace(-math.pi, math.pi, n, endpoint=False)
    t = np.linspace(0, 1, 13)
    T, Tt = np.meshgrid(a, t)
    alto = 1.095 - .026 * np.sin(T)
    bajo = 1.002 - .018 * np.sin(T) - .075 * suave(1.6, 2.7, np.abs(T)) * (1 - .5 * np.sin(T))
    S = bajo + (alto - bajo) * Tt
    o, d, r = torno(C.tronco, (0, -.005), T, np.maximum(S, .80))
    for b in telas:                                                       # (over the trousers below; above them it hugs the waist)
        r = np.maximum(r, np.nan_to_num(torno(b, (0, -.005), T, np.clip(S, .80, 1.04))[2]) - .30 * suave(1.035, 1.075, S))
    r = np.maximum(alisar(r, 2, True), .10 * suave(.6, .1, Tt))

    def anillo(c, lado, rx=.0330, rz=.0190):                               # (oval here: her narrow waist makes it round)
        a_, l = np.linspace(0, TAU, 37), np.array(lado) / np.linalg.norm(lado)
        oro.tubo([np.array(c) + l * rx * math.cos(q) + np.array([0, 0, rz * math.sin(q)]) for q in a_], [.0062] * 37, CADERA, m=8)
    arr = .0045 * np.sin(4.5 * TAU * Tt * .8 + 1.8 * np.sin(T + .6)) + .0015 * np.sin(20 * Tt + 3 * T)
    G = o + d * (r + .011 - .003 * Tt + .005 * np.sin(np.pi * Tt) + arr)[..., None]
    G[..., 2] = S
    M.rejilla(G, {"Hips": 1 - .5 * Tt.ravel(), "Back": .5 * Tt.ravel()}, True, dentro=.004, uv=(0, 1, .01, .24))
    tex = Lienzo(1024, 2048, FAJIN)
    fr = greca(256, 1024, .085, .42, FAJIN, 5, False)
    # the front of the band carries the drawing along it; the rest is plain cloth in folds
    b = np.rot90(fr.c).copy()                                              # (256 × 1024)
    iy = (np.linspace(0, 255, 512)).astype(int)
    banda = b[iy]
    Uf = (np.arange(1024) + .5) / 1024
    m = (suave(.20, .24, Uf) * suave(.53, .49, Uf))[None, :, None]
    tex.c[:512] = tex.c[:512] * (1 - m) + banda * m
    pl = np.sin(4.5 * TAU * (tex.V / .25) * .8 + 1.8 * np.sin((tex.U - .5) * TAU + .6))
    tex.c[:512] *= (1 - .32 * suave(-.2, -1, pl[:512]))[..., None]
    for y in (.017, .233):
        tex.tinta((np.abs(tex.V - y) < .0035) * 1.0, ORO, .9)
    tex.c[512:] = greca(1024, 1536, .15, .56, FAJIN, 6).c
    colas = [([(.048, -.158, 1.030), (.050, -.180, .960), (.046, -.182, .80), (.040, -.176, .635)], [(0, .040), (.25, .085), (1, .130)], (1, .1, 0), (.013, 1.7, .3), "Left"),
             ([(.062, -.150, 1.025), (.084, -.166, .950), (.096, -.166, .82), (.104, -.158, .700)], [(0, .036), (.3, .085), (1, .110)], (.93, .35, 0), (.012, 1.5, 1.8), "Left"),
             # (behind, one broad cloth that flies out over the right hip)
             ([(-.075, .088, 1.035), (-.122, .160, .915), (-.178, .205, .76), (-.235, .225, .590)], [(0, .100), (.3, .210), (1, .330)], (.80, .60, 0), (.024, 2.6, .2), "Right")]
    bor = Monton("borlas")
    for j, (pts, an, lado, pli, s) in enumerate(colas):
        m_ = 17
        G, _ = cinta(pts, an, lado, 34, m_, pli)
        u = np.linspace(-1, 1, m_)
        pico = -.055 * (1 - np.abs(u)) ** 1.0 + .020 * u * (1 if j % 2 else -1)
        G[:14, :, 2] += pico[None] * np.linspace(1, .03, 14)[:, None]
        w = np.linspace(.6, 0, 34)[:, None] * np.ones((1, m_))
        M.rejilla(G, {"Hips": 1 - w.ravel(), "Thigh" + s: w.ravel()}, dentro=.0025, uv=(0, 1, .255, .995))
        for q in (0, m_ // 2, m_ - 1):
            borla(bor, tuple(G[0, q] + (0, 0, .002)), .085 if q == m_ // 2 else .062, .0125 if q == m_ // 2 else .0095, {"Hips": .4, "Thigh" + s: .6})
    # the knot by the ring
    M.tubo(linea([(.030, -.146, 1.062), (.052, -.176, 1.030), (.085, -.150, 1.005)], 9), .024 * np.array([.5, .8, 1, 1.05, 1, 1, .95, .8, .5]), CADERA, m=10, plano=.5, ref=(0, 0, 1), u=(.70, .95), v=(.03, .2))
    partes.append(M.objeto(C, material("fajin", tex, rough=.85)))
    L = Lienzo(64, 64, ORO)
    L.c *= (.58 + .55 * (np.sin(L.U * 55) * .5 + .5))[..., None]
    L.c[34:] = np.array([.80, .60, .30], np.float32)
    partes.append(bor.objeto(C, material("borlas", L, rough=.7)))
    anillo((.048, -.180, 1.036), (1, -.15, 0))
    oro.bola((.048, -.176, 1.036), (.010, .005, .010), CADERA)
    anillo((.128, -.124, .985), (1, -.7, 0))
    oro.tubo([(.131, -.128, .965), (.134, -.134, .935), (.135, -.134, .895)], [.0030, .0042, .0036], CADERA)


def botas(partes, C, oro):
    lift = .046
    tabla = [(0, -.004, .262), (.018, -.006, .264), (.032, -.006, .250), (.046, -.004, .218), (.062, -.002, .180), (.085, -.001, .146), (.115, .0, .122), (.16, .002, .112)]
    suela = [(-.02, .022), (.0, .026), (.05, .029), (.10, .029), (.17, .042), (.215, .042), (.27, .026)]
    nivel = np.concatenate([np.linspace(.010, .05, 9), np.linspace(.060, .150, 11), np.linspace(.165, .339, 20)])
    nu = 48
    U, S = Monton("botas"), Monton("suelas")

    def alza(y):
        return lift * suave(.185, .055, y)

    def ancho(z, y):
        f = np.interp(z, [.01, .035, .06, .10, .16], [1, .98, 1.02, 1.22, 1.40])
        return curva(suela, y) * f
    Pl = None
    for k, s in LADOS:
        pie = ((.097 * k, .098), (.160 * k, -.987))
        P = zapato_corte(U, k, pie, tabla, ancho, nivel, None, nu)
        a = np.linspace(-math.pi, math.pi, nu, endpoint=False)
        A = (P[..., 0] - pie[0][0]) * pie[1][0] + (P[..., 1] - pie[0][1]) * pie[1][1]
        P[..., 2] += alza(A) * suave(.16, .05, P[..., 2])
        T, Sz = np.meshgrid(a, nivel)
        o, d, r = torno(C.pierna[k], C.eje_pierna[k], T, np.maximum(Sz, .09))
        r = np.maximum(alisar(r, 3, True) + .007, curva([(.09, .040), (.16, .042), (.26, .051), (.33, .054), (.37, .055)], Sz))
        arr = .0030 * np.sin(TAU * Sz / .038 + 2 * np.sin(T * k + .5)) * suave(.24, .14, Sz)
        cana = o + d * (r + arr)[..., None]
        cana[..., 2] = Sz
        f = suave(.085, .165, Sz)[..., None]
        P = P * (1 - f) + cana * f
        alto = suave(.09, .17, P[..., 2]).ravel()
        U.rejilla(P, {"Foot" + s: 1 - alto, "Shin" + s: alto}, True, dentro=.003)
        Pl = P if k > 0 else Pl
        t, sn = np.cos(a), np.sin(a)
        filas = []
        for z, e in ((.0, -.004), (.0, .0), (.009, .0022), (.013, .001), (.014, -.003)):
            y = .129 + .135 * np.sign(t) * np.abs(t) ** .92
            x = curva(suela, y) * np.sign(sn) * np.abs(sn) ** .80
            y, x = y + e * np.sign(t) * np.abs(t) ** .92, x + e * np.sign(sn) * np.abs(sn) ** .80
            filas.append(np.stack([pie[0][0] + pie[1][0] * y - pie[1][1] * x, pie[0][1] + pie[1][1] * y + pie[1][0] * x, z + alza(y) * .98 + .004 * suave(.22, .27, y)], -1))
        G = np.array(filas)
        S.rejilla(G, "Foot" + s, True)
        S.pon(G[0], [(j, (nu - j) % nu, (nu - j - 1) % nu, j + 1) for j in range(1, nu // 2 - 1)], np.full((nu, 2), .1), "Foot" + s)
        filas = []                                                         # the block heel
        for z, q in ((.0, .86), (.002, .90), (.030, .94), (.047, 1.04)):
            y = .024 + .029 * q * np.sign(t) * np.abs(t) ** .55 - .10 * (1 - z / .047) * .03
            x = .0265 * q * np.sign(sn) * np.abs(sn) ** .55
            filas.append(np.stack([pie[0][0] + pie[1][0] * y - pie[1][1] * x, pie[0][1] + pie[1][1] * y + pie[1][0] * x, np.full(nu, z)], -1))
        G = np.array(filas)
        S.rejilla(G, "Foot" + s, True)
        S.pon(np.vstack([G[0], G[0].mean(0)]), [(j, nu, (j + 1) % nu) for j in range(nu)], np.full((nu + 1, 2), .1), "Foot" + s)
        # the golden trim at the top: a band, its brooch and the drop
        th = np.linspace(-math.pi, math.pi, 40, endpoint=False)
        T, Sz = np.meshgrid(th, np.array([.322, .324, .335, .337]))
        o, d, r = torno(C.pierna[k], C.eje_pierna[k], T, Sz)
        r = np.maximum(alisar(r, 3, True) + .007, .0572) + np.array([.0005, .0040, .0040, .0005])[:, None]
        G = o + d * r[..., None]
        G[..., 2] += -.010 * np.cos(T)
        oro.rejilla(G, "Shin" + s, True)
        c = G[1:3, 20].mean(0)
        oro.disco((c[0], c[1] - .004, c[2]), (0, -1, 0), (0, 0, 1), .0125, .006, "Shin" + s, uv=(.5, 1, .5, 1))
        oro.tubo([(c[0], c[1] - .004, c[2] - .010), (c[0], c[1] - .006, c[2] - .022), (c[0], c[1] - .005, c[2] - .046)], [.0036, .0062, .0008], "Shin" + s)
    L = Lienzo(1024, 1024, BOTA, Pl, True)
    L.tela(.08, 41)
    hx, hy, fx, fy = .097, .098, .160, -.987
    A = (L.X - hx) * fx + (L.Y - hy) * fy
    osc, claro = 0x0e0a14, 0x5a4a64
    g = np.random.default_rng(3)
    an = (L.U - .5) * TAU
    for q in range(16):                                                   # creases round the ankle
        z, x = g.uniform(.085, .24), g.uniform(-2.6, 2.6)
        q_ = linea([(x * .05, z, 0), ((x + .45) * .05, z - .006, 0), ((x + .9) * .05, z + g.uniform(-.004, .012), 0)], 8)[:, :2]
        dd = L.dist(q_, an * .05, L.Z)
        L.tinta(np.exp(-(dd / .0030) ** 2), osc, .55), L.tinta(np.exp(-((dd - .005) / .0025) ** 2), claro, .22)
    L.tinta(np.exp(-((np.abs(an) - 1.55) / .020) ** 2) * (L.Z > .05), osc, .7)
    pun = suave(.2155, .2165, A - .30 * np.abs((L.X - hx) * -fy + (L.Y - hy) * fx) ** 1.2 * 1.6)
    L.tinta(pun, ORO), L.tinta(np.exp(-((A - .30 * np.abs((L.X - hx) * -fy + (L.Y - hy) * fx) ** 1.2 * 1.6 - .2145) / .0016) ** 2), osc, .9)
    L.tinta((L.V > .985) * 1.0, osc, .7)
    partes.append(U.objeto(C, material("botas", L, rough=.52)))
    T = Lienzo(128, 128, TACON)
    T.tela(.10, 6)
    T.c *= (.85 + .25 * T.V)[..., None]
    partes.append(S.objeto(C, material("suelas", T, rough=.6)))


def joyas(partes, C, oro):
    # choker: a wide band with an oval pearl, and a drop with a dark stone
    th = np.linspace(-math.pi, math.pi, 60, endpoint=False)
    filas = ((-.0165, .0010), (-.0160, .0045), (-.0125, .0050), (-.0105, .0032), (.0105, .0032), (.0125, .0050), (.0160, .0045), (.0165, .0010))
    T, H = np.meshgrid(th, [q[0] for q in filas])
    base = 1.484 - .012 * np.cos(T)
    o, d, r = torno(C.tronco, (0, -.012), T, base + H * .5)
    r = np.clip(alisar(r, 4, True), .047, .074)
    G = o + d * (np.maximum(r[:1], r) * 0 + r.max(0, keepdims=True) * .35 + r * .65 * 1 + np.array([q[1] for q in filas])[:, None] + .001)[..., None]
    G[..., 2] = base + H
    oro.rejilla(G, {"Neck": 1.0}, True)
    c = G[3:5, 30].mean(0)
    x, y, z = c[0], c[1] - .002, c[2]
    oro.disco((x, y, z), (0, -1, -.1), (0, 0, 1), .0175, .007, "Neck", uv=(.5, 1, .5, 1))
    oro.aro((x, y - .003, z), (0, 1, .1), .0145, .0024, "Neck", n=28)
    oro.aro((x, y - .001, z - .034), (0, 1, .1), .0110, .0024, "Neck", n=24)
    oro.disco((x, y, z - .034), (0, -1, -.1), (0, 0, 1), .0110, .004, "Neck", uv=(.5, 1, .5, 1))
    oro.aro((x, y - .002, z - .0205), (1, 0, 0), .0036, .0013, "Neck", n=12, m=5)
    M = Monton("piedras")
    M.bola((x, y - .004, z), (.0105, .0050, .0125), "Neck", 16, 10, uv=(.25, .5))
    M.bola((x, y - .002, z - .034), (.0072, .0045, .0082), "Neck", 14, 8, uv=(.75, .5))
    M.bola((.048, -.180, 1.036), (.0085, .0045, .0085), "Hips", 12, 8, uv=(.75, .5))
    L = Lienzo(32, 16, 0xd4cdd8)
    L.c[:, 16:] = Lienzo(16, 16, 0x3c4260).c
    partes.append(M.objeto(C, material("piedras", L, rough=.2)))
    for k, s in LADOS:
        for z, inc, e in ((.972, .10, .0042), (.957, -.08, .0040), (.941, .05, .0046)):
            c = C.eje_brazo[k](np.array(z))
            o, d, r = torno(C.brazo[k], C.eje_brazo[k], np.linspace(-math.pi, math.pi, 24, endpoint=False)[None], np.full((1, 24), z))
            oro.aro((c[0], c[1], z), (inc * k, .12, 1), float(np.median(r)) + .0060, e, "Forearm" + s, n=36)
        # earrings: the hook and the engraved disc
        x, y, z = .0905 * k, -.012, 1.594
        oro.aro((x, y, z), (1, 0, 0), .0075, .0022, "Head", n=18, m=6)
        oro.disco((x + .008 * k, y, z - .042), (.62 * k, -1, 0), (0, 0, 1), .0340, .006, "Head", uv=(.5, 1, .5, 1), n=40)
        oro.aro((x + .008 * k, y, z - .042), (.62 * k, -1, 0), .0332, .0032, "Head", n=40, m=8)


def rastas(partes, C, oro):
    M = Monton("pelo")
    g = np.random.default_rng(7)

    def rasta(pts, r, n=16, fin=.35, peso="Head", ini=1.0):
        p = linea(pts, n)
        l = np.linalg.norm(np.diff(p, axis=0), axis=1).sum()
        t = np.linspace(0, 1, n)
        rr = r * np.interp(t, [0, .06, .9, 1], [ini, 1, .9, fin]) * (1 + .03 * np.sin(np.arange(n) * 2.3 + g.uniform(0, 6)))
        M.tubo(p, rr, peso, m=7, v=(0, max(1, round(l / .055))))
        return p

    def cuenta(p, i, r, l=.007):
        t = p[i + 1] - p[i - 1]
        t /= np.linalg.norm(t)
        oro.tubo([p[i] - t * l, p[i] - t * l * .8, p[i] + t * l * .8, p[i] + t * l], [r * .8, r, r, r * .8], "Head", m=10)
    cen, B = np.array([0, -.035, 1.665]), None
    eje = np.array([0, .87, .49])
    from mathutils import Vector

    def craneo(d, sale):
        d = d / np.linalg.norm(d)
        h = C.cabeza.ray_cast(Vector(cen + d * .4), Vector(-d), .5)[0]
        return (np.array(h) if h is not None else cen + d * .1) + d * sale
    # rows from the hairline to the bun, lying on the skull
    linea_pelo = [(0.0, 1.745), (.12, 1.738), (.30, 1.734), (.52, 1.733), (.70, 1.722), (.86, 1.703), (1.00, 1.680), (1.15, 1.655), (1.35, 1.650), (1.65, 1.650), (1.95, 1.600), (2.3, 1.585), (3.1416, 1.578)]
    db = np.array([0, .82, .57])
    B = craneo(db, -.004)
    n = 40

    def nacimiento(th):
        z = float(np.interp(abs(th), *zip(*linea_pelo)))
        h = C.cabeza.ray_cast(Vector((.4 * math.sin(th), -.035 - .4 * math.cos(th), z)), Vector((-math.sin(th), math.cos(th), 0)), .5)[0]
        return (np.array(h) - cen) / np.linalg.norm(np.array(h) - cen)
    # the front ones leave a parting in the middle, run aside along the forehead and turn back to the bun
    corona = db / np.linalg.norm(db)
    for k in (1, -1):
        for j in range(9):
            f0, lado = .015 + .082 * j, 1.02 - .06 * j
            pts = []
            for u in np.linspace(0, 1, 6):
                d = nacimiento(k * (.045 + (lado - .045) * u))
                f = f0 + (.20 + .025 * j) * u ** 2
                pts.append(craneo(d * (1 - f) + corona * f, 0))
            d1 = nacimiento(k * lado)
            f1 = f0 + .20 + .025 * j
            for t in np.linspace(f1, .93, 4)[1:]:
                d = d1 * (1 - t) + corona * t
                d[0] += .08 * k * math.sin(math.pi * t)
                pts.append(craneo(d, 0))
            # (they stand off the skull on their way: the hair has body over the head, it is not a cap)
            pts = [p + (p - cen) / np.linalg.norm(p - cen) * (.0050 + .0110 * math.sin(math.pi * q / 8) ** .8) for q, p in enumerate(pts)]
            rasta(pts, .0112, 26, 1.0, ini=.45)
    for i in range(n):
        th = -math.pi + TAU * (i + .5) / n
        if abs(th) < .92:
            continue
        d0 = nacimiento(th)
        pts = []
        for t in np.linspace(0, .93, 8):
            d = d0 * (1 - t) + db * t
            d[0] += .10 * math.sin(math.pi * t) * math.sin(th) * (1 if abs(th) < 1.6 else .3)
            pts.append(craneo(d, .0040 + .0075 * math.sin(math.pi * t / .93) ** .8))
        if abs(th) < 1.7:                                                  # (the crown behind the parting, between row and row)
            rasta([p + (0, 0, .001) for p in linea(pts, 24)[7:]], .0098, 14, 1.0, ini=.5)
            q = [craneo((d0 * (1 - t) + db * t) + (.17 * math.sin(math.pi * t) * math.sin(th), 0, .10 * math.sin(math.pi * t)), .004) for t in np.linspace(.22, .93, 6)]
            rasta(q, .0098, 16, 1.0, ini=.5)
        rasta(pts, .0102, 18, 1.0, ini=.12)
    # the bun: long loops that swirl from its foot over the edge to the heart, like a rose
    e1 = np.array([1.0, 0, 0])
    e2 = np.cross(eje, e1)

    def polar(a, r, h):
        return B + eje * h + (e1 * math.cos(a) + e2 * math.sin(a)) * r
    # (loose: no two loops of a size, some of them standing out; a lower ring, an upper one between them, and the heart)
    sale = (1.0, 1.13, .95, 1.06, .92, 1.16, 1.02, .94, 1.12, .98, 1.08, .93, 1.14, 1.0, 1.07, .95, 1.10)
    for i, k in enumerate(sale):
        a, h = TAU * i / len(sale) + g.uniform(-.09, .09), g.uniform(-.006, .008)
        rasta([polar(a, .044, .000), polar(a + .05, .074 * k, .010 + h), polar(a + .20, .093 * k, .030 + h), polar(a + .42, .088 * k, .054 + h), polar(a + .62, .066, .068), polar(a + .85, .040, .064)], .0150, 20, .7)
    for i in range(12):
        a, k, h = TAU * (i + .5) / 12 + g.uniform(-.10, .10), g.uniform(.90, 1.14), g.uniform(-.004, .007)
        rasta([polar(a, .060, .046), polar(a + .16, .074 * k, .064 + h), polar(a + .42, .068 * k, .084 + h), polar(a + .75, .044, .090), polar(a + 1.10, .022, .080)], .0138, 18, .7)
    for i in range(7):
        a, k = TAU * i / 7 + g.uniform(-.10, .10), g.uniform(.92, 1.10)
        rasta([polar(a, .044, .078), polar(a + .30, .046 * k, .094), polar(a + .80, .032, .102), polar(a + 1.45, .012, .096)], .0125, 14, .6)
    rasta([polar(q * .9, .024 - .0033 * q, .100 + .0012 * q) for q in range(8)], .0100, 18, .6)
    M.bola(polar(0, 0, .040), (.070, .060, .060), "Head", 16, 10)
    # the golden band round its foot
    a = np.linspace(-math.pi, math.pi, 64, endpoint=False)
    dbn = db / np.linalg.norm(db)
    c2 = np.cross(dbn, e1)
    G = np.array([[craneo(dbn * math.cos(f) + (e1 * math.cos(q) + c2 * math.sin(q)) * math.sin(f), sale) for q in a] for f, sale in ((.66, .004), (.67, .0190), (.70, .0210), (.79, .0210), (.82, .0190), (.83, .004))])
    for _ in range(3):
        G = (np.roll(G, 1, 1) + 2 * G + np.roll(G, -1, 1)) / 4
    oro.rejilla(G, "Head", True)
    for q in (0.6, 1.5, 2.5, 3.8, 5.0):
        p = np.array([polar(q - .1, .089, .030), polar(q, .094, .040), polar(q + .1, .090, .052)])
        cuenta(p, 1, .0172, .006)
    # loose ones: beside the face, behind the ears, and from the bun down the nape
    sueltas = []
    for k in (1, -1):
        # (the ones beside the face are born in the rows of the forehead, stand up and out before they fall, and reach the middle of the bust)
        raiz = nacimiento(k * 1.22)                                        # (at the temple: the round forehead stays clear)
        alza = craneo(raiz, .015)
        sueltas += [([craneo(raiz * .78 + corona * .22, .004), craneo(raiz * .92 + corona * .08, .011), alza, (.102 * k, -.078, 1.612), (.101 * k, -.074, 1.580),
                      (.096 * k, -.068, 1.545), (.095 * k, -.080, 1.480), (.101 * k, -.104, 1.430), (.109 * k, -.142, 1.380), (.113 * k, -.180, 1.332)], .0105, (22, 26)),
                    ([(.074 * k, .035, 1.690), (.096 * k, .040, 1.630), (.094 * k, .042, 1.560), (.098 * k, .044, 1.480)], .0082, (23,)),
                    ([(.050 * k, .080, 1.760), (.092 * k, .098, 1.735), (.110 * k, .096, 1.675), (.116 * k, .086, 1.600)], .0085, (22,)),
                    ([(.026 * k, .086, 1.705), (.034 * k, .108, 1.650), (.036 * k, .092, 1.575), (.040 * k, .094, 1.505)], .0085, (23,))]
    sueltas += [([(0, .090, 1.70), (-.004, .112, 1.650), (.002, .094, 1.585), (-.004, .098, 1.525)], .0085, ())]
    for pts, r, cu in sueltas:
        p = rasta(pts, r, 28, .4)
        for i in cu:
            cuenta(p, i, r * 1.28)
    L = Lienzo(64, 128, PELO)
    s = (L.V * 3 + L.U * .5) % 1.0                                         # (the twist of the locks)
    L.c *= (.90 + .14 * np.sin(np.pi * s) ** .7)[..., None]
    L.tinta(np.exp(-((s - .55) / .16) ** 2) * suave(.3, .9, L.U), 0x4a4666, .22)
    L.c *= (.9 + .2 * np.random.default_rng(2).random((128, 64), np.float32))[..., None]
    partes.append(M.objeto(C, material("pelo", L, rough=.68)))
