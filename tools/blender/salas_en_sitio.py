# The rooms' furniture where it belongs: on the decks and in the domes of their building, for the inside «unido» to the
# outside (settings.interioresUnidos; Berón 2026-12-27: «navegar por el edificio completo»). Each room's builder makes its
# furniture as for the room apart; acomodar.py sets its pieces out again on the building's own floor, whose shape, stairs and
# bridges are read from the building's walk plan (src/modules/lengai/data/*-plano.ts: export the building first).
#
#   python3 tools/blender/salas_en_sitio.py -- convivencia|residencias|sab006 <dir of the GLBs> <plan .png dir or -> [rooms]
#
# Writes <dir>/<glb>-sitio.glb.gz for each room, about its floor's middle, and data/salas-sitio-<building>.ts: where each
# stands and the cells its furniture takes.
import base64
import importlib
import json
import math
import os
import re
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import acomodar as ac  # noqa: E402

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
DATOS = os.path.join(REPO, "src", "modules", "lengai", "data")


class Plano:
    """A building's walk plan, as edificio_arbol.py writes it."""

    def __init__(self, fichero):
        s = open(os.path.join(DATOS, fichero), encoding="utf8").read()
        self.celda = float(re.search(r"celda: ([\d.]+)", s)[1])
        N = r"(-?[\d.]+)"
        self.pisos = {}
        for q in re.finditer(rf'id: "([^"]+)", bx: {N}, by: {N}, r: {N}, z: {N}, hueco: {N},(?: corte: \[([^\]]+)\],)?.*?ocupado: "([^"]*)"', s):
            bits = np.unpackbits(np.frombuffer(base64.b64decode(q[8]), np.uint8))
            n = int(math.sqrt(len(bits)))
            self.pisos[q[1]] = dict(x=float(q[2]), y=float(q[3]), r=float(q[4]), z=float(q[5]), hueco=float(q[6]),
                                    corte=[float(v) for v in q[7].split(",")] if q[7] else None, bits=bits[: n * n].reshape(n, n).astype(bool))
        self.pasos = []  # (points, width)
        for q in re.finditer(r"p: (\[[^\]]+\]), q: (\[[^\]]+\]), ancho: ([\d.]+)", s):
            self.pasos.append(([json.loads(q[1]), json.loads(q[2])], float(q[3])))
        for q in re.finditer(r"ancho: ([\d.]+), pts: (\[\[.*?\]\])", s):
            self.pasos.append((json.loads(q[2]), float(q[1])))
        self.caracoles = [tuple(float(q[i]) for i in range(1, 9)) for q in
                          re.finditer(rf"bx: {N}, by: {N}, r0: {N}, r1: {N}, z0: {N}, z1: {N}, vueltas: {N}, fin: {N}", s)]
        q = re.search(r"export const ESCALA_\w+ = ([\d.]+)", s)
        self.escala = float(q[1]) if q else 1.0  # how many times larger it stands than its script draws it
        # Where people sleep and sit, and where each steps onto it from (the Residencias' jornada): x, y, z, the radius kept clear.
        self.plazas = [p for q in re.finditer(rf"bx: {N}, by: {N}, z: {N}, (?:cabecera|mira): {N}, ax: {N}, ay: {N}", s)
                       for p in ((float(q[1]), float(q[2]), float(q[3]), 1.3), (float(q[5]), float(q[6]), float(q[3]), 1.1))]

    def piso(self, k, R=None, iguales=(), plazas=()):
        """The deck k to furnish (acomodar.Piso, about its middle), only as far as R from it if given; free where it is so
        in the domes `iguales` too, each turned to its door. plazas: (x, y, z, radius) where people live: kept clear."""
        P = self.pisos[k]
        cx, cy, r = P["x"], P["y"], P["r"]

        def libre(X, Y):
            ok = libre_en(P, X, Y)
            for k2 in iguales:
                g = self.puerta(k2) - self.puerta(k)
                ok &= libre_en(self.pisos[k2], X * math.cos(g) - Y * math.sin(g), X * math.sin(g) + Y * math.cos(g))
            return ok

        def libre_en(P, X, Y):
            r, n = P["r"], P["bits"].shape[0]
            lado = 2 * r / n
            d = np.hypot(X, Y)
            i, j = np.floor((X + r) / lado).astype(int), np.floor((Y + r) / lado).astype(int)
            ok = (d < r - 0.1) & (d > P["hueco"]) & (i >= 0) & (j >= 0) & (i < n) & (j < n)
            ok[ok] &= ~P["bits"][j[ok], i[ok]]
            if P["corte"]:
                r0, r1, a0, a1 = P["corte"]
                a = (np.arctan2(Y, X) - a0) % (2 * math.pi)
                ok &= ~((d > r0) & (d < r1) & (a < a1 - a0))
            return ok

        accesos, vedas = [], []
        for k2 in (k, *iguales):
            Q, g = self.pisos[k2], self.puerta(k) - self.puerta(k2) if iguales else 0.0
            for x, y, z, w in plazas:
                dx, dy = x - Q["x"], y - Q["y"]
                if -0.4 < z - Q["z"] < 0.9 and math.hypot(dx, dy) < Q["r"]:
                    vedas.append((dx * math.cos(g) - dy * math.sin(g), dx * math.sin(g) + dy * math.cos(g), w))
        for pts, w in self.pasos:
            for q, otro in ((pts[0], pts[1]), (pts[-1], pts[-2])):
                x, y = q[0] - cx, q[1] - cy
                if abs(q[2] - P["z"]) < 0.4 and math.hypot(x, y) < r + 1.2:
                    accesos.append((x, y))
            for a, b in zip(pts, pts[1:]):  # and nothing on a way that crosses the deck
                for t in np.linspace(0, 1, 40):
                    q = [a[i] + (b[i] - a[i]) * t for i in range(3)]
                    if -0.5 < q[2] - P["z"] < 0.5 or 0 <= q[2] - P["z"] < 2.3 or -1.5 < q[2] - P["z"] < 0:
                        vedas.append((q[0] - cx, q[1] - cy, w / 2 + 0.3))
        for x, y, r0, r1, z0, z1, v, fin in self.caracoles:
            if math.hypot(x - cx, y - cy) > r + r1 + 1:
                continue
            for z, a in ((z0, fin - 2 * math.pi * v), (z1, fin)):
                if abs(z - P["z"]) < 0.4:
                    q = (x - cx + (r0 + r1) / 2 * math.cos(a), y - cy + (r0 + r1) / 2 * math.sin(a))
                    accesos.append(q)
                    vedas.append((*q, (r1 - r0) / 2 + 0.9))
            for t in np.linspace(0, 1, 160):  # its first turn takes the deck under a head's height
                z, a = z0 + (z1 - z0) * t, fin - 2 * math.pi * v * (1 - t)
                if -1.5 < z - P["z"] < 2.3:
                    vedas.append((x - cx + (r0 + r1) / 2 * math.cos(a), y - cy + (r0 + r1) / 2 * math.sin(a), (r1 - r0) / 2 + 0.2))
        for k2, Q in self.pisos.items():  # where it runs into another at its height, one goes from one to the other
            d = math.hypot(Q["x"] - cx, Q["y"] - cy)
            if k2 != k and abs(Q["z"] - P["z"]) < 0.4 and 0.1 < d < r + Q["r"]:
                m = min(r - 0.3, max((d + r - Q["r"]) / 2, 0.5))
                q = ((Q["x"] - cx) / d * m, (Q["y"] - cy) / d * m)
                accesos.append(q)
                vedas.append((*q, 2.4))
        if R:  # one comes in by its door: where the way in meets its wall
            accesos = [(x * f, y * f) for x, y in accesos for f in (min(1.0, (R - 0.5) / max(math.hypot(x, y), 0.1)),)]
        F = ac.Piso(min(r, R or r), (lambda X, Y: libre(X, Y) & (np.hypot(X, Y) < R)) if R else libre, accesos)
        F.veda = np.zeros_like(F.libre)
        for x, y, w in vedas:
            F.veda |= np.hypot(F.X - x, F.Y - y) < w
        return F


    def puerta(self, k):
        """The plan angle at which the dome k opens: towards the deck it hangs from, the nearest at its height."""
        P = self.pisos[k]
        Q = min((q for i, q in self.pisos.items() if i != k and abs(q["z"] - P["z"]) < 0.4 and q["hueco"]), key=lambda q: math.hypot(q["x"] - P["x"], q["y"] - P["y"]))
        return math.atan2(Q["y"] - P["y"], Q["x"] - P["x"])


def dibujar(F, ruta, titulo):
    """The furnished floor from above: white, no floor; grey, what the building has; brown, the furniture; red, the ways in."""
    from PIL import Image
    im = np.full((*F.libre.shape, 3), 255, np.uint8)
    im[F.borde > 0] = (214, 232, 214)
    im[F.veda & F.libre] = (236, 226, 190)
    im[(F.borde >= 1) & (F.lejos >= 1) & ~F.veda] = (170, 215, 175)
    im[F.puesto] = (120, 80, 50)
    for x, y, c in F.accesos:
        im[max(0, c[0] - 2):c[0] + 3, max(0, c[1] - 2):c[1] + 3] = (220, 40, 40)
    im = Image.fromarray(im[::-1]).resize((F.n * 2, F.n * 2))
    im.save(os.path.join(ruta, titulo + ".png"))


def _convivencia():
    import convivencia_salas as S

    def hacer(sala):
        amueblar, _ = S.preparar(sala)
        S.escena()
        m = S.MallaSala(sala, 7)
        with ac.Notas(S) as notas:
            amueblar(m)
        E = [(S.E(t), S.normal(t)) for t in range(0, 360, 2)]

        def muro(x, y):
            p, n = min(E, key=lambda q: (q[0].x - x) ** 2 + (q[0].y - y) ** 2)
            return math.hypot(p.x - x, p.y - y), math.atan2(n.y, n.x)
        return m, notas, None, muro
    en = {"S04-R01": "centro", "S04-R02": "atras-este", "S04-R03": "domo-este", "S04-R04": "centro-5", "S04-R05": "escenario", "S05-R01": "oeste", "S05-R02": "centro-4",
          "S05-R03": "atras-oeste", "S05-R04": "agua", "S06-R01": "centro-3", "S06-R02": "este", "S06-R03": "kiosco", "S07-R01": "plaza",
          "S07-R02": "paso-bajo", "S07-R03": "paso-bajo2"}
    return S, "convivencia-plano.ts", "convivencia", [(s, k, None, ()) for s, k in en.items()], hacer


def _residencias():
    import residencias_salas as S

    def hacer(sala):
        S.escena()
        S.LUCES.clear()
        m = S.Malla(sala, 7)
        with ac.Notas(S) as notas:
            S.SALAS[sala][0](m)
        forma = S.SUELOS.get(sala, (("redonda", S.C_R - 0.6), None))[0]
        a, b = (forma[1] + 0.3, forma[-1] + 0.3)

        def muro(x, y):
            k = math.hypot(x / a, y / b) or 1e-6
            return max(0.0, math.hypot(x, y) * (1 / k - 1)), math.atan2(y / b**2, x / a**2)
        return m, notas, m.muebles, muro
    # (room, deck, how far out inside its wall as its script draws it, the other domes like it: the same furniture turned to each door)
    en = [("comedor", "A01-N2", None, ()), ("crianza", "crianza", 8.0, ()),
          ("vivienda", "V04", 6.2, ("V06", "V07", "V09", "V10", "V15", "V01", "V02")), ("dormitorio", "V05", 7.6, ("V08", "V14")),
          ("salon", "V13", 6.2, ()), ("cocina", "V16", 6.2, ()), ("bano", "V11", 6.2, ())]
    return S, "residencias-plano.ts", "residencias", en, hacer


def _sab006():
    import sab006_salas as S

    def hacer(sala):
        D = S.SALAS[sala]
        S.limpiar()
        m = S.Malla("sab-006-" + sala, 11 + list(S.SALAS).index(sala))
        vars(S).update(zip(("Z_FUSTE", "H_ARCO", "H_VIGA", "H_TECHO"), D.get("altos", S.ALTOS)), SEP=D.get("sep", 0.7), DORADO=bool(D.get("seta")))
        with ac.Notas(S) as notas:
            D["hacer"](m)
        return m, notas, None, lambda x, y: (max(0.0, S.RS - 0.7 - math.hypot(x, y)), math.atan2(y, x))
    en = [("comedor", "arbolB-n0"), ("distribucion", "arbolC-n0"), ("escuela", "arbolB-n1"), ("preparacion", "arbolC-n1"), ("almacen", "arbolA-n0"), ("cocina", "arbolA-n1"),
          ("procesamiento", "invernadero-centroO"), ("conservacion", "invernadero-C"), ("laboratorio", "invernadero-B"), ("camara", "invernadero-centroE"), ("invernadero", "invernadero-altoO")]
    dentro = {"invernadero-centroO": 6.9, "invernadero-centroE": 6.9, "invernadero-B": 5.3, "invernadero-C": 5.3, "invernadero-altoO": 7.5}  # inside its glass
    return S, "sab006-grupos.ts", "sab-006", [(a, k, dentro.get(k), ()) for a, k in en], hacer


# How near two things are one piece, where it is not that they touch: a table and the chairs drawn a little off it.
JUNTO = {"comedor": 0.4}
# The decks have room for the long tables and counters whole; where one does not, how long its parts may be, m.
PARTES = {"S06-R03": 3.9, "S04-R02": 6.0, "procesamiento": 4.0}


EDIFICIOS = {"convivencia": _convivencia, "residencias": _residencias, "sab006": _sab006}


def escribir(cual, glb, filas, todas):
    """data/salas-sitio-<building>.ts; with only some rooms made, theirs in it (several may run at once, some rooms each)."""
    import fcntl
    ruta = os.path.join(DATOS, f"salas-sitio-{cual}.ts")
    with open(ruta, "a+", encoding="utf8", newline="\n") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        if not todas:
            f.seek(0)
            de = lambda q: re.search(r'id: "([^"]+)"', q)[1]
            hechas = {de(q) for q in filas}
            filas = [q for q in re.findall(r"^  \{ id: .*$", f.read(), re.M) if de(q) not in hechas] + filas
            orden = [f"{glb}:{s}" for s, *_ in SALAS]
            filas.sort(key=lambda q: orden.index(de(q)))
        f.truncate(0)
        f.write(f"// Generado por tools/blender/salas_en_sitio.py -- {cual}: no se edita a mano. Los muebles de cada sala, puestos en su piso del\n"
                "// edificio (x, y, z: su medio y su suelo en el plano del edificio, m); `ocupado`: las celdas de 0,2 m, en un cuadro de lado\n"
                "// 2·r, con algo sólido entre la rodilla y la cabeza, en bits (base64).\n"
                'import type { SalaEnSitio } from "../domain/salas-sitio";\n\n'
                f"export const SITIO_{cual.upper()}: readonly SalaEnSitio[] = [\n" + "\n".join(filas) + "\n];\n")


if __name__ == "__main__":
    cual, salida, dibujos, *resto = sys.argv[sys.argv.index("--") + 1:]
    S, plano, glb, SALAS, hacer = EDIFICIOS[cual]()
    P = Plano(plano)
    os.makedirs(salida, exist_ok=True)
    filas = []
    for sala, k, R, iguales in SALAS:
        if resto and sala not in resto[0].split(","):
            continue
        ac.GRANDE = PARTES.get(sala, 9.5)
        m, notas, tramos, muro = hacer(sala)
        ps = ac.piezas(m, notas, tramos, JUNTO.get(sala, 0.1))
        F = P.piso(k, R and R * P.escala, iguales, P.plazas)
        _, fuera = ac.acomodar(m, ps, muro, F, K=F.R / 6, colgar=False, nombre=f"{sala} en {k}")
        if fuera:  # (Berón 2026-12-27: «agrandar las salas sin quitar nada»)
            sys.exit(f"{sala}: {fuera} muebles sin sitio; hay que darle más suelo")
        if dibujos != "-":
            dibujar(F, dibujos, sala)
        r = math.ceil(F.R)
        ruta = os.path.join(salida, f"{glb}-{sala}-sitio.glb.gz")
        S.escribir_glb(ruta, [(sala, m.objeto(L=0))])
        ocupado = ac.bits(m, r, 0.2)
        for k2 in (k, *iguales):
            Q = P.pisos[k2]
            giro = P.puerta(k2) - P.puerta(k) if iguales else 0.0
            filas.append(f'  {{ id: "{glb}:{sala}", glb: "{glb}-{sala}-sitio", piso: "{k2}", x: {Q["x"]:g}, y: {Q["y"]:g}, z: {Q["z"]:g}, giro: {giro:.3f}, r: {r}, ocupado: "{ocupado if k2 == k else ""}" }},')
        print("GLB", sala, m.tris(0), os.path.getsize(ruta), flush=True)
    escribir(cual, glb, filas, not resto)
