"""Fits the plain head to the two portraits of a character sheet (front and near-profile) and writes caras_lamina.json.

    python3 tools/blender/ajustar_cara.py <human_base_meshes_bundle.blend> lale josedrilo      (with bpy and scipy)

The sheets are not in the repository: here there are only points read on them, in pixels of each portrait scaled to
800 px high. It looks for the pose of each portrait and for the smallest smooth push (personas_lamina.empujar) that
brings the head's landmarks, the edges of the lips, the jaw and the profile onto those points.
The "profiles" of the sheets are turned some 75 degrees, not 90: compare the model in the pose found here.
"""
import json
import os
import sys
from pathlib import Path

os.environ["PERSONA_SIN_MAIN"] = "1"
sys.path.insert(0, str(Path(__file__).parent))
import bpy
import numpy as np
from scipy.optimize import least_squares

import personas_lamina as M
import ropa_lamina as R

CENTRO = np.array([0, -.08, 1.60])                                   # what the cameras look at
GIRO = np.radians(75)                                                # how far the near-profiles are turned

# Landmarks on the plain head (metres; x is the person's left): nose tip and base, lips, chin, wings, corners, eyes, lobes
MARCAS = dict(tip=(0, -.161, 1.619), sub=(0, -.1455, 1.605), gro=(0, -.141, 1.5625), chin=(0, -.1415, 1.555), men=(0, -.125, 1.5395),
              nas=(0, -.136, 1.654), wing=(.0203, -.137, 1.613), cor=(.0285, -.1320, 1.5815), ei=(.0194, -.118, 1.648),
              eo=(.051, -.105, 1.650), lobe=(.076, -.0407, 1.599))

# frente, perfil: (landmark, side, x, y, weight); side -1 is the person's right. labios: the lips' edges in the front
# portrait (inner and outer, upper and lower). mandibula: the jaw's outline. contorno: the profile's outline.
LAMINAS = {
    "lale": dict(
        marcas=dict(up=(0, -.151, 1.5945), upb=(0, -.1465, 1.591), lot=(0, -.144, 1.575), lo=(0, -.150, 1.568)),
        abierta=True, ladeada=False, boca=(263, 366.5, 470), giro0=0.0, x0=(357, 470),
        frente=[("tip", 0, 357, 421, .4), ("sub", 0, 354, 458, .7), ("wing", -1, 297, 435, 1), ("wing", 1, 415, 422, 1), ("cor", -1, 263, 513, 1.5), ("cor", 1, 470, 484, 1.5), ("up", 0, 362, 490, .7), ("upb", 0, 362, 500, 1), ("lot", 0, 362, 532, 1), ("lo", 0, 362, 547, .7), ("men", 0, 352, 660, 1), ("eo", -1, 216, 377, .8), ("ei", -1, 303, 360, .8), ("ei", 1, 393, 346, .8), ("eo", 1, 482, 337, .8), ("lobe", -1, 185, 553, .3), ("lobe", 1, 553, 512, .3)],
        perfil=[("tip", 0, 554, 411, 1.5), ("sub", 0, 520, 446, 1), ("up", 0, 522, 466, 1.5), ("upb", 0, 512, 484, 1), ("lot", 0, 503, 505, 1), ("lo", 0, 514, 521, 1.5), ("gro", 0, 504, 551, 1), ("chin", 0, 512, 580, 1), ("men", 0, 465, 618, 1), ("nas", 0, 500, 332, 1.2), ("cor", -1, 419, 472, .6), ("eo", -1, 384, 336, .25), ("ei", -1, 458, 346, 1.8), ("wing", -1, 469, 415, .6), ("lobe", -1, 240, 475, .4)],
        labios=dict(arriba_dentro=[(290, 506), (310, 501), (330, 500), (362, 500), (390, 497), (420, 489), (445, 487)], abajo_dentro=[(285, 522), (310, 533), (330, 535), (362, 532), (390, 527), (420, 519), (445, 505)],
                    arriba_fuera=[(290, 498), (320, 486), (345, 483), (362, 485), (385, 479), (420, 478), (450, 482)], abajo_fuera=[(300, 543), (330, 556), (362, 560), (395, 554), (425, 538), (447, 520)]),
        mandibula=[(173, 380), (176, 420), (182, 460), (190, 500), (202, 545), (216, 580), (240, 613), (270, 636), (310, 654), (350, 661), (400, 657), (440, 645), (480, 622), (505, 600), (522, 573), (536, 540), (542, 500), (545, 460), (545, 430), (542, 395), (536, 355)],
        contorno=[(474, 200), (483, 215), (490, 235), (498, 250), (505, 265), (512, 280), (518, 295), (505, 345), (515, 358), (530, 376), (545, 395), (554, 411), (550, 425), (520, 448), (518, 455), (522, 465), (514, 521), (507, 536), (504, 550), (508, 565), (512, 582), (507, 597), (495, 608), (478, 616)]),
    "josedrilo": dict(
        marcas=dict(up=(0, -.151, 1.587), upb=(0, -.1475, 1.5815), lo=(0, -.149, 1.576)),
        abierta=False, ladeada=True, boca=(305, 410, 456), giro0=.35, x0=(370, 480),
        frente=[("sub", 0, 408, 470, .8), ("wing", -1, 363, 440, 1), ("cor", -1, 305, 492, 1.5), ("cor", 1, 456, 510, 1.5), ("upb", 0, 412, 513, 1), ("lo", 0, 402, 530, .7), ("men", 0, 390, 630, 1), ("eo", -1, 275, 334, .8), ("ei", -1, 370, 348, .8), ("ei", 1, 442, 352, .8), ("eo", 1, 515, 360, .8), ("lobe", -1, 172, 455, .3)],
        perfil=[("tip", 0, 554, 402, 1.5), ("sub", 0, 519, 434, 1), ("up", 0, 520, 465, 1.5), ("upb", 0, 508, 479, 1), ("lo", 0, 511, 494, 1.5), ("gro", 0, 495, 522, 1), ("chin", 0, 496, 552, 1), ("men", 0, 445, 590, 1), ("nas", 0, 518, 318, 1.2), ("cor", -1, 423, 466, .5), ("eo", -1, 386, 305, .25), ("ei", -1, 462, 320, 1.8), ("wing", -1, 473, 408, .6), ("lobe", -1, 212, 430, .4)],
        labios=dict(arriba_dentro=[(330, 502), (360, 506), (385, 511), (412, 514), (440, 514)], abajo_dentro=[],
                    arriba_fuera=[(340, 497), (375, 499), (400, 503), (425, 501)], abajo_fuera=[(345, 520), (365, 532), (395, 538), (420, 534), (435, 522)]),
        mandibula=[(193, 490), (200, 525), (220, 548), (260, 575), (300, 602), (340, 625), (390, 632), (420, 625), (440, 604), (460, 575), (480, 540), (497, 500), (511, 460), (521, 415), (526, 370), (536, 320), (537, 280)],
        contorno=[(505, 165), (520, 182), (527, 205), (533, 230), (538, 255), (543, 275), (546, 292), (524, 335), (535, 358), (545, 378), (554, 402), (550, 414), (519, 436), (518, 445), (520, 465), (511, 495), (497, 518), (494, 530), (496, 550), (492, 567), (480, 580), (465, 588)]),
}


def cabeza(bundle, pid):
    """The plain head's vertices, with only the eyelids sculpted (and the mouth open, if it smiles)."""
    import persona_realista as Q
    bpy.ops.wm.open_mainfile(filepath=bundle)
    P = dict(M.CARAS[pid], smileCurve=0.0, openW=.0285)
    Q.BASE_LEVEL = 2
    body, eyes, _ = Q.body_mesh("hombre")
    body, eyes = Q.fit_to_skeleton(body, eyes, "hombre", P)
    Q.sculpt(body, eyes, P)
    c = R.coords(body)
    c[:, 2] = np.where(c[:, 2] > 1.668, 1.668 + (c[:, 2] - 1.668) * P["craneo"], c[:, 2])
    return c[(c[:, 2] > 1.44) & (np.abs(c[:, 0]) < .12)]


def giro(guinada, cabeceo, ladeo):
    a, b, c = guinada, cabeceo, ladeo
    return (np.array([[np.cos(c), 0, -np.sin(c)], [0, 1, 0], [np.sin(c), 0, np.cos(c)]])
            @ np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
            @ np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]))


def proyectar(q, v):
    """Points -> pixels. v: yaw, pitch, roll, log of the scale, and the centre's place."""
    p, s = (q - CENTRO) @ giro(*v[:3]).T, np.exp(v[3])
    return np.stack([p[:, 0] * s + v[4], -p[:, 2] * s + v[5]], 1)


def repartir(c, zona, d):
    """Points of the zone spread some `d` apart."""
    q = c[zona]
    fuera = [q[np.argmin(q[:, 1])]]
    lejos = np.linalg.norm(q - fuera[0], axis=1)
    while lejos.max() > d:
        fuera.append(q[np.argmax(lejos)])
        lejos = np.minimum(lejos, np.linalg.norm(q - fuera[-1], axis=1))
    return fuera


def borde_de_labios(c, L, cual, puntos):
    """The lips' vertex under each point of an edge, by its share of the mouth's width."""
    x, y, z = c.T
    x0, xm, x1 = L["boca"]
    fuera = []
    for px, _ in puntos:
        t = (px - xm) / (x1 - xm if px > xm else xm - x0)
        m = np.where((np.abs(x - t * .0285) < .0011) & (y < -.118) & (z > 1.560) & (z < 1.600))[0]
        curva = np.sqrt(max(0, 1 - t * t))
        if L["abierta"]:                                             # the gap parts the two lips
            zz = np.sort(z[m])
            g = np.argmax(np.diff(zz))
            corte, alto = (zz[g] + zz[g + 1]) / 2, .0025 + .0045 * curva
            u, l = m[z[m] > corte], m[z[m] < corte]
            ud, ld = u[np.argmin(z[u])], l[np.argmax(z[l])]
            fuera.append(dict(arriba_dentro=ud, abajo_dentro=ld, arriba_fuera=u[np.argmin(np.abs(z[u] - z[ud] - alto))],
                              abajo_fuera=l[np.argmin(np.abs(z[l] - z[ld] + alto * 1.5))])[cual])
        else:
            raya = 1.5822 - .0008 * abs(t)
            w = dict(arriba_dentro=raya, arriba_fuera=raya + .002 + .006 * curva, abajo_fuera=raya - .002 - .009 * curva)[cual]
            fuera.append(m[np.argmin(np.abs(z[m] - w) + np.maximum(0, y[m] - y[m].min() - .012) * 9)])
    return fuera


def ajustar(c, L, rigidez=900.0, vueltas=14):
    """The push: centres, radii, which bumps may be lopsided, and amplitudes. And the two poses."""
    x, y, z = c.T
    alta = (y < -.115) & (x >= -.0005)
    grupos = [(repartir(c, (y < -.02) & (x >= -.0005) & (z > 1.525) & (z < 1.725) & (np.abs(x) < .075), .030), .030),
              (repartir(c, alta & (x < .04) & (z > 1.53) & (z < 1.635), .0135), .0125),
              (repartir(c, alta & (x < .036) & (z > 1.560) & (z < 1.603), .0085), .0070)]
    C = np.array([p for g, _ in grupos for p in g])
    S = np.array([s for g, s in grupos for _ in g])
    C[:, 0] = np.where(C[:, 0] < .004, 0, C[:, 0])
    ladeadas = np.where((S < .01) & L["ladeada"])[0]
    cerca = lambda n, s: int(np.argmin(((c - np.array(dict(MARCAS, **L["marcas"])[n]) * (s or 1, 1, 1)) ** 2).sum(1)))
    iF, iP = (np.array([cerca(n, s) for n, s, *_ in L[k]]) for k in ("frente", "perfil"))
    tF, tP = (np.array([q[2:4] for q in L[k]], float) for k in ("frente", "perfil"))
    wF, wP = (np.array([q[4] for q in L[k]]) for k in ("frente", "perfil"))
    derecha = lambda v: np.array([250 * v[1], 250 * v[7], 250 * (v[6] - GIRO)])          # heads held level, and the usual turn
    marcas = lambda q, v: np.concatenate([((proyectar(q[iF], v[:6]) - tF) * wF[:, None]).ravel(), ((proyectar(q[iP], v[6:]) - tP) * wP[:, None]).ravel()])
    s0 = np.log(2300)
    v = least_squares(lambda v: np.concatenate([marcas(c, v), derecha(v)]), [L["giro0"], 0, 0, s0, *L["x0"], 1.25, 0, 0, s0, 420, 460]).x
    for cual, peso in (("arriba_dentro", 1.2), ("abajo_dentro", 1.2), ("arriba_fuera", .8), ("abajo_fuera", .8)):
        p = L["labios"][cual]
        if p:
            iF, tF, wF = np.append(iF, borde_de_labios(c, L, cual, p)), np.concatenate([tF, np.array(p, float)]), np.append(wF, [peso] * len(p))
    J, K = np.array(L["mandibula"], float), np.array(L["contorno"], float)
    n = np.gradient(J, axis=0)[:, ::-1] * (-1, 1)
    n /= np.linalg.norm(n, axis=1)[:, None]
    n *= np.sign(((J - J.mean(0)) * n).sum())
    cara = np.where((y < .005) & (z > 1.535) & (z < 1.70) & ~((np.abs(x) > .066) & (y > -.052) & (z > 1.585)))[0]
    medio = np.where((y < -.09) & (z > 1.522) & (z < 1.725))[0]
    A = np.zeros((len(C) + len(ladeadas), 3))
    freno = rigidez * np.concatenate([np.select([S > .02, S > .01], [.5, 1.3], 2.2), np.full(len(ladeadas), 1.8)])
    for _ in range(vueltas):
        q = M.empujar(c, C, S, ladeadas, A)
        pf, pp = proyectar(q[cara], v[:6]), proyectar(q[medio], v[6:])
        iJ = np.array([cara[m[np.argmax((pf[m] - t) @ k)]] for t, k in zip(J, n) for h in [np.abs((pf - t) @ (-k[1], k[0]))] for m in [np.where(h <= max(14, h.min()))[0]]])
        iK = np.array([medio[m[np.argmax(pp[m, 0])]] for t in K for h in [np.abs(pp[:, 1] - t[1])] for m in [np.where(h <= max(5, h.min()))[0]]])
        v = least_squares(lambda v: np.concatenate([marcas(q, v), ((proyectar(q[iJ], v[:6]) - J) * n).sum(1), proyectar(q[iK], v[6:])[:, 0] - K[:, 0], derecha(v)]), v).x
        filas, metas = [], []

        def pedir(i, v, t, d, w):                                    # d: the direction of each demand on the picture
            g, s = giro(*v[:3]), np.exp(v[3])
            e = d[:, :1] * s * g[0] - d[:, 1:] * s * g[2]
            h, k = M.empujes(c[i], C, S, ladeadas)
            filas.append(np.concatenate([h * e[:, :1], k * e[:, 1:2], k * e[:, 2:]], 1) * w[:, None])
            metas.append(((t - proyectar(c[i], v)) * d).sum(1) * w)
        eje = lambda i, d: np.repeat([d], len(i), 0).astype(float)
        for i, u, t, w in ((iF, v[:6], tF, wF), (iP, v[6:], tP, wP)):
            pedir(i, u, t, eje(i, (1, 0)), w)
            pedir(i, u, t, eje(i, (0, 1)), w)
        pedir(iJ, v[:6], J, n, np.ones(len(iJ)))
        pedir(iK, v[6:], K, eje(iK, (1, 0)), np.ones(len(iK)))
        F, m = np.concatenate(filas), np.concatenate(metas)
        a = np.linalg.lstsq(np.concatenate([F, np.diag(np.tile(freno, 3))]), np.concatenate([m, np.zeros(A.size)]), rcond=None)[0]
        A = a.reshape(3, -1).T
    print("giros", np.degrees(v[[0, 1, 2, 6, 7, 8]]).round(1), "error medio (px)", np.sqrt(((m - F @ a) ** 2).mean()).round(2))
    return dict(centros=C.round(5).tolist(), radios=S.tolist(), ladeadas=ladeadas.tolist(), empuje=A.round(6).tolist())


if __name__ == "__main__":
    f = Path(__file__).parent / "caras_lamina.json"
    D = json.loads(f.read_text()) if f.exists() else {}
    for pid in sys.argv[2:]:
        D[pid] = ajustar(cabeza(sys.argv[1], pid), LAMINAS[pid])
    f.write_text("{\n" + ",\n".join(f'"{k}": ' + json.dumps(v, separators=(",", ":")) for k, v in D.items()) + "\n}\n")
