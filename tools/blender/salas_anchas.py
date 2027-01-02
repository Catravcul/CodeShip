# The Convivencia's and the Residencias' rooms as scenes apart, with room to walk (Berón 2026-12-27: «no respetan la regla del
# mínimo espacio entre elementos 3d… incluso había una cama cubriendo la entrada»; docs/design/reglas.md §2.15): the shell
# of each room as its sheet has it, K times wider in plan (its heights as they were), and its furniture, as large as drawn, set
# out again in it by acomodar.py: 2 m clear between things, and the way from the door open.
#
#   python3 tools/blender/salas_anchas.py -- convivencia|residencias <dir of the GLBs> <plan .png dir or -> [rooms]
#
# Writes <dir>/<building>-<room>.glb.gz and, with all the rooms, data/<building>-obstaculos.ts: how much wider each is and
# the cells its furniture takes (salas-interiores.ts reads them).
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import acomodar as ac  # noqa: E402
from salas_en_sitio import DATOS, dibujar  # noqa: E402

CELDA = 0.2
# How many times wider each room is than its sheet.
ANCHA = {"convivencia": {"S07-R03": 2.0}, "residencias": {"vivienda": 1.6, "dormitorio": 2.1, "cocina": 1.5, "salon": 1.6, "bano": 1.6, "comedor": 1.35, "crianza": 1.25, "huerto": 1.35}}
ANCHA_CONVIVENCIA = 1.6


def convivencia():
    import convivencia_salas as S
    from residencias_salas import CRISTAL, sabana
    S.VENTANA = (CRISTAL, (0.85, 0.93, 1.0))

    def hacer(sala):
        amueblar, tipo = S.preparar(sala)
        S.escena()
        m = S.MallaSala(sala, 7)
        with ac.Notas(S) as notas:
            if tipo == "jardin":
                S.terraza(m)
                S.pergola_techo(m)
            else:
                S.cascara(m)
            n = len(m.f)
            amueblar(m)
        E = [(S.E(t), S.normal(t)) for t in range(0, 360, 2)]

        def muro(x, y):
            p, q = min(E, key=lambda e: (e[0].x - x) ** 2 + (e[0].y - y) ** 2)
            return (-1 if S.fuera_de(x, y) else 1) * math.hypot(p.x - x, p.y - y), math.atan2(q.y, q.x)

        def libre(x, y):
            return np.vectorize(lambda u, v: not S.fuera_de(u, v))(x, y)
        f = S.Malla("fondo", 3)
        sabana(f, S.A * ANCHA["convivencia"].get(sala, ANCHA_CONVIVENCIA) + 3)
        return m, notas, [[n, None]], muro, libre, S.A, (S.A, 0.0), f
    return S, {k: ANCHA["convivencia"].get(k, ANCHA_CONVIVENCIA) for k in S.SALAS}, hacer


def residencias():
    import residencias_salas as S

    def hacer(sala):
        S.escena()
        S.LUCES.clear()
        m = S.Malla(sala, 7)
        with ac.Notas(S) as notas:
            S.SALAS[sala][0](m)
        forma, llegada = S.SUELOS.get(sala, (("redonda", S.C_R - 1.1), (1.8, -6.8)))
        a, b = forma[1] + 0.3, forma[-1] + 0.3

        def muro(x, y):
            k = math.hypot(x / a, y / b) or 1e-6
            return math.hypot(x, y) * (1 / k - 1), math.atan2(y / b**2, x / a**2)
        f = S.Malla("fondo", 3)
        S.sabana(f, S.SALAS[sala][1] * ANCHA["residencias"][sala])
        return m, notas, m.muebles, muro, lambda x, y: (x / a) ** 2 + (y / b) ** 2 < 1, max(a, b), llegada, f
    return S, ANCHA["residencias"], hacer


if __name__ == "__main__":
    cual, salida, dibujos, *resto = sys.argv[sys.argv.index("--") + 1:]
    S, SALAS, hacer = {"convivencia": convivencia, "residencias": residencias}[cual]()
    os.makedirs(salida, exist_ok=True)
    filas = []
    for sala, K in SALAS.items():
        if resto and sala not in resto[0].split(","):
            continue
        m, notas, tramos, muro, libre, R, puerta, fondo = hacer(sala)
        ps = ac.piezas(m, notas, tramos, 0.4 if sala == "comedor" else 0.1)
        # The shell, wider: all that is no piece of furniture.
        suyo = {v for p in ps for a, b in p.tramos for f in m.f[a:b] for v in f}
        for i, v in enumerate(m.v):
            if i not in suyo:
                v.x, v.y = v.x * K, v.y * K
        # What of the shell stands on its floor (the tree of water, a gallery's posts) stops one too.
        mueble = np.zeros(len(m.f), bool)
        for p in ps:
            for f0, f1 in p.tramos:
                mueble[f0:f1] = True
        cortes = np.flatnonzero(np.diff(np.concatenate([[1], mueble.astype(int), [1]])))
        q = np.concatenate([ac._muestra(m, a, b) for a, b in zip(cortes[::2], cortes[1::2])])
        q = q[(q[:, 2] > 0.35) & (q[:, 2] < 1.8)]
        fijo = {tuple(c) for c in np.floor(q[:, :2] / ac.C).astype(int)}
        solido = np.vectorize(lambda x, y: (math.floor(x / ac.C), math.floor(y / ac.C)) in fijo)
        F = ac.Piso(R * K, lambda x, y: libre(x / K, y / K) & ~solido(x, y), [(puerta[0] * K, puerta[1] * K)])
        # From the door, the way straight in stays open as far as the room's middle third.
        px, py = puerta[0] * K, puerta[1] * K
        for t in np.linspace(0, 0.55, 30):
            F.veda |= np.hypot(F.X - px * (1 - t), F.Y - py * (1 - t)) < 1.3

        def recto(f):
            r = R
            while muro(r * math.cos(f), r * math.sin(f))[0] < 0:
                r -= 0.05
            return muro(r * math.cos(f), r * math.sin(f))[1]
        F.recto = recto

        def colgado(x, y):
            """What hangs, where it hung: as far from the wall as it was, or else from the middle, as wide as the room is now."""
            d, a = muro(x, y)
            if d > 0.9:
                return 0.0, x * K, y * K
            u = (x + d * math.cos(a), y + d * math.sin(a))
            return 0.0, u[0] * K - d * math.cos(a), u[1] * K - d * math.sin(a)
        _, fuera = ac.acomodar(m, ps, muro, F, K=K, ancla=colgado, nombre=f"{sala} ×{K}", resto=True)
        if fuera:  # (Berón 2026-12-27: «agrandar las salas sin quitar nada»)
            sys.exit(f"{sala}: {fuera} muebles sin sitio; hay que darle más suelo")
        if dibujos != "-":
            dibujar(F, dibujos, "ancha-" + sala)
        # What stops one: the things set down, what of the shell stands on the floor, and what one cannot get into from the door.
        suelo = libre(F.X / K, F.Y / K)
        anda = F.libre & ~F.puesto
        va = ac._zona(anda, np.unravel_index(np.argmin(np.where(anda, np.hypot(F.X - px, F.Y - py), 1e9)), anda.shape))
        j, i = np.nonzero(suelo & ~va | F.puesto)
        cs = sorted({(math.floor((x * ac.C - F.R) / CELDA), math.floor((y * ac.C - F.R) / CELDA)) for x, y in zip(i + 0.5, j + 0.5)})
        filas.append(f'  "{sala}": {{ ancha: {K}, x: {px:.2f}, y: {py:.2f}, celdas: [{", ".join(f"[{(a + 0.5) * CELDA:.1f}, {(b + 0.5) * CELDA:.1f}]" for a, b in cs)}] }},')
        ruta = os.path.join(salida, f"{cual}-{sala}.glb.gz")
        S.escribir_glb(ruta, [(sala, m.objeto(L=0)), ("sabana", fondo.objeto(L=1))])
        print("GLB", sala, m.tris(0), os.path.getsize(ruta), len(cs), flush=True)
    ruta = os.path.join(DATOS, f"{cual}-obstaculos.ts")
    if resto:  # only theirs, in the file as it stands
        with open(ruta, encoding="utf8") as f:
            s = f.read().split("\n")
        for fila in filas:
            s[next(i for i, q in enumerate(s) if q.startswith(fila.split(":")[0] + ":"))] = fila
        with open(ruta, "w", encoding="utf8", newline="\n") as f:
            f.write("\n".join(s))
    else:
        with open(ruta, "w", encoding="utf8", newline="\n") as f:
            f.write(f"// Generado por tools/blender/salas_anchas.py -- {cual}: no se edita a mano. De cada sala: cuántas veces más ancha es que su\n"
                    "// lámina (`ancha`), su puerta (x, y, ya ensanchada) y las celdas que ocupan sus muebles (su medio, en el plano de la sala, m).\n"
                    f"export const CELDA_{cual.upper()} = {CELDA};\n"
                    f"export const SALAS_ANCHAS_{cual.upper()}: Readonly<Record<string, {{ readonly ancha: number; readonly x: number; readonly y: number; readonly celdas: readonly (readonly [number, number])[] }}>> = {{\n"
                    + "\n".join(filas) + "\n};\n")
