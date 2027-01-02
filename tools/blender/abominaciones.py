"""THE ABOMINATIONS OF THE WAR'S HARDEST GROUPS (docs/design/macrocosmos.md §7.8b; macrocosmos/data/abominaciones.ts): one per sanctuary,
a mix of its animals and its plants that stands on two legs; their looks, our proposal. Made for the war's high camera, about 5 m tall.

    pip install bpy scikit-image
    python3 tools/blender/abominaciones.py [abominacion-sabana …]

writes public/modelos/guerra/<id>.glb.gz, in the chimeras' way (quimeras.py): one skin blended from balls and cones, what grows laid on it,
and four meshes, `quieto`, `paso1`, `paso2` and `hechizo`. Metres, y up, the front towards +z, the feet on y = 0. No bare skull, no antlers
and no tail: those are the Wendigos'.
"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quimeras import RAIZ, Cuerpo, celdas, suave, tinta  # noqa: E402
from rts_piezas import TAU, V, curva, lin, mezcla, uni  # noqa: E402

LADOS = ((1, "d"), (-1, "i"))


class Humano(Cuerpo):
    """A body on two legs. Bones: `tronco` (from the hips), `cuello`, `cabeza`, and each side's `brazo-`, `brazo-…2` (from the elbow), `pierna-` and `pierna-…2`."""

    def armazon(self, cadera, cuello, cabeza):
        self.hueso("tronco", "raiz", cadera)
        self.hueso("cuello", "tronco", cuello)
        self.hueso("cabeza", "cuello", cabeza)

    def miembro(self, nombre, puntos, radios, c, zona, c2=None):
        """Both arms or both legs, from the +x one: five points, the elbow or knee at the third."""
        for s, l in LADOS:
            self.pata(f"{nombre}-{l}", [(s * x, y, z) for x, y, z in puntos], radios, c, zona, c2)
            if nombre == "brazo":
                self.huesos[f"brazo-{l}"] = ("tronco", self.huesos[f"brazo-{l}"][1])

    def dedos(self, p, l, n, largo, r, c, una, garra, abre=0.22, abajo=V(0, -1, 0.25)):
        """The fingers of a hand that hangs, across its front, curled a little, each with its claw; and a thumb."""
        s = 1 if l == "d" else -1
        self.fijo = f"brazo-{l}2"
        d = uni(abajo)
        for i in range(n + 1):
            pulgar = i == n
            q = V(*p) + (V(-s * r * 2.2, 0.02, r * 1.6) if pulgar else V((i - (n - 1) / 2) * abre * 0.62, 0, 0.02))
            e = uni(d + (V(-s * 0.35, 0.1, 0.65) if pulgar else V((i - (n - 1) / 2) * 0.16, 0, 0)))
            k = largo * (0.7 if pulgar else 1 - 0.09 * abs(i - (n - 1) / 2))
            a, b = q + e * k * 0.5 + V(0, 0, k * 0.1), q + e * k + V(0, 0, k * 0.02)
            self.tubo([q - e * r, a, b], [r, r * 0.85, r * 0.6], c, 6, 4)
            self.tubo([b - e * r * 0.3, b + e * garra * 0.6 + V(0, 0, garra * 0.02), b + e * garra - V(0, 0, garra * 0.25)], [r * 0.55, r * 0.36, 0.004], una, 5, 3, 0.8)
        self.fijo = None

    def flor(self, p, n, r, petalo, centro, m=5):
        """A flower facing `n`: its petals, cupped, and its middle."""
        n = uni(V(*n))
        a = uni(np.cross(n, V(0.31, 0.2, 0.93)))
        b = np.cross(n, a)
        g = self.az.random() * TAU
        for i in range(m):
            q = g + i / m * TAU
            d = a * math.cos(q) + b * math.sin(q)
            self.hoja(V(*p) + d * r * 0.1, d + n * 0.45, r, r * 1.05, mezcla(petalo, centro, 0.25), petalo, -0.12, n, 0.5)
        self.bola(V(*p) + n * r * 0.14, r * 0.24, centro, None, 5, 3, 0.4)

    def placa(self, o, t, r, tonos, abre=1.9, largo=0.24, sube=0.05, chato=1.0, m=10, frente=1):
        """A curved plate over a body of radius `r` round `o`, overlapping along `t`, its middle towards ±z."""
        t = uni(V(*t))
        x = V(1, 0, 0)
        w = uni(np.cross(x, t)) * frente
        w = w if w[2] * frente > 0 else -w
        filas, col = [], []
        for e, (k, h) in enumerate(((-0.1, 0.0), (0.45, 0.7), (0.9, 1.0), (1.0, 0.55))):
            filas.append([o + t * largo * k * (1 - 0.3 * abs(j / m * 2 - 1) ** 2) + (x * math.sin(a) * chato + w * math.cos(a)) * (r + sube * h) for j in range(m + 1) for a in [(j / m - 0.5) * 2 * abre]])
            col.append([mezcla(tonos[min(e, len(tonos) - 1)], tonos[-1], 0.25 * abs(j / m * 2 - 1)) for j in range(m + 1)])
        self.malla(filas, np.array(col).clip(0, 1), 0.85, False)


def pasos(zanca=0.5, brazo=0.4, codo=0.35, baja=0.08, golpe=None, extra=None):
    """The two steps, each leg with the other side's arm, and the blow."""

    def lado(s):
        p = {"raiz": (0, 0, 0, 0, -baja, 0), "tronco": (0.06, 0.1 * s, 0), "cabeza": (0, -0.1 * s, 0)}
        for q, l in ((s, "d"), (-s, "i")):
            p[f"pierna-{l}"] = (-q * zanca, 0, 0)
            p[f"pierna-{l}2"] = (0.12 if q > 0 else zanca * 0.9, 0, 0)
            p[f"brazo-{l}"] = (q * brazo, 0, 0)
            p[f"brazo-{l}2"] = (-codo * (1.3 if q < 0 else 0.6), 0, 0)
        return {**p, **(extra(s) if extra else {})}

    return {"paso1": lado(1), "paso2": lado(-1), "hechizo": golpe or alza()}


def alza(sube=2.2, abre=0.35, codo=0.55, echa=-0.12):
    """Both arms up, about to come down."""
    return {
        "tronco": (echa, 0, 0), "cabeza": (0.15, 0, 0), "brazo-d": (-sube, 0, -abre), "brazo-i": (-sube, 0, abre), "brazo-d2": (-codo, 0, 0), "brazo-i2": (-codo, 0, 0),
        "pierna-d": (-0.22, 0, 0), "pierna-d2": (0.25, 0, 0), "pierna-i": (0.2, 0, 0), "pierna-i2": (0.1, 0, 0),
    }


def sabana():
    """A hippo's head and hide on a baobab's legs, with a giraffe's arms, a warthog's tusks and a whole umbrella thorn on its back."""
    PIEL, ROSA, CREMA, CORTEZA = 0x7E6A6C, 0xD49A8C, 0xF1DDB0, 0xA08468
    G = Humano(21)
    G.armazon((0, 1.75, 0), (0, 3.3, 0.2), (0, 3.6, 0.45))
    G.cadena("raiz", [(-0.3, 1.72, 0), (0.3, 1.72, 0)], [0.5, 0.5], PIEL, "torso")
    G.cadena("tronco", [(0, 1.85, 0.05), (0, 2.35, 0.14), (0, 3.0, 0.02)], [0.66, 0.76, 0.66], PIEL, "torso", chato=1.12)
    G.cadena("tronco", [(-0.72, 3.12, 0), (0, 3.25, -0.05), (0.72, 3.12, 0)], [0.4, 0.45, 0.4], PIEL, "torso")
    G.cadena("cuello", [(0, 3.25, 0.12), (0, 3.58, 0.42)], [0.46, 0.42], PIEL, "torso")
    G.cadena("cabeza", [(0, 3.72, 0.45), (0, 3.72, 0.78)], [0.4, 0.33], PIEL, "cabeza", chato=1.05)
    G.cadena("cabeza", [(0, 3.66, 0.85), (0, 3.6, 1.15), (0, 3.54, 1.42)], [0.27, 0.27, 0.29], PIEL, "morro", chato=1.5)
    G.cadena("cabeza", [(0, 3.4, 0.6), (0, 3.16, 1.0), (0, 3.06, 1.3)], [0.22, 0.19, 0.2], PIEL, "quijada", chato=1.6)
    for s, l in LADOS:
        G.cadena("cabeza", [(s * 0.3, 4.05, 0.42), (s * 0.4, 4.18, 0.38)], [0.09, 0.07], PIEL, "cabeza")
        G.cadena("cabeza", [(s * 0.23, 3.98, 0.72), (s * 0.23, 4.0, 0.78)], [0.11, 0.1], PIEL, "cabeza")
        G.cadena("cabeza", [(s * 0.2, 3.76, 1.5), (s * 0.2, 3.78, 1.54)], [0.11, 0.1], PIEL, "morro")
    G.miembro("brazo", [(0.98, 3.1, 0), (1.25, 2.68, -0.02), (1.42, 2.2, 0.02), (1.5, 1.62, 0.2), (1.5, 1.12, 0.36)], [0.38, 0.29, 0.23, 0.25, 0.26], 0xD9A860, "brazo")
    G.miembro("pierna", [(0.42, 1.65, 0), (0.52, 1.25, 0.04), (0.54, 0.9, 0.08), (0.56, 0.45, 0.04), (0.57, 0.16, 0.06)], [0.46, 0.42, 0.37, 0.37, 0.46], CORTEZA, "tronco")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.34, 5)
        # The hide: rosy in the folds, the belly and round the mouth.
        cuerpo = z["torso"] + z["cabeza"] + z["morro"] + z["quijada"]
        c = tinta(c, ROSA, cuerpo * suave(0.35, -0.75, n[:, 1]) * 0.55)
        c = tinta(c, 0x5A484C, cuerpo * suave(0.02, 0.0, borde) * 0.5)
        c = tinta(c, 0x8E3A40, (z["quijada"] * suave(0.3, 0.8, n[:, 1]) + z["morro"] * suave(-0.45, -0.85, n[:, 1])) * suave(0.7, 0.85, p[:, 2]))
        # The giraffe's patches.
        c = tinta(c, CREMA, z["brazo"] * 0.95)
        c = tinta(c, 0x9A5420, np.clip(z["brazo"] * 1.3, 0, 1) * suave(0.03, 0.065, borde))
        # The baobab's bark: folds that go up the leg, paler outside.
        a = np.arctan2(p[:, 2] - 0.05, np.abs(p[:, 0]) - 0.54)
        veta = 0.5 + 0.5 * np.sin(a * 9 + 1.5 * np.sin(p[:, 1] * 4))
        c = tinta(c, 0x5E4632, z["tronco"] * suave(0.35, 0.0, veta) * 0.8)
        return tinta(c, 0xC4AA88, z["tronco"] * suave(0.7, 1.0, veta) * 0.6)

    G.piel(pinta, 11000)
    G.ojos(0.27, 4.03, 0.8, 0.055, 0xF2B632)
    G.fijo = "cabeza"
    for s in (-1, 1):
        G.bola((s * 0.2, 3.84, 1.6), (0.055, 0.04, 0.05), 0x2A1A1C, None, 6, 4, 0.2)
        # The hippo's own teeth, below, and the warthog's great tusks, out and up.
        G.tubo([(s * 0.12, 3.16, 1.4), (s * 0.13, 3.36, 1.5)], [0.05, 0.02], 0xF4E8C8, 6, 2, 0.6)
        G.tubo([(s * 0.36, 3.2, 1.22), (s * 0.66, 3.22, 1.46), (s * 0.82, 3.5, 1.56), (s * 0.7, 3.86, 1.5)], [0.085, 0.08, 0.058, 0.008], 0xE8D9B4, 7, 9, 0.6, 0xFFFBEF)
    # The umbrella thorn: its trunk out of the back, its boughs and its flat crown in two storeys.
    G.fijo = "tronco"
    MADERA = 0x6B4A30
    G.tubo([(0, 2.2, -0.45), (0.05, 2.95, -0.85), (-0.05, 3.7, -1.0), (0.05, 4.4, -0.8)], [0.3, 0.26, 0.19, 0.15], MADERA, 9, 10, 1.0, 0x8A6240, 0.12)
    for x, y, z, r in ((-1.1, 4.95, -0.7, 0.95), (1.15, 5.0, -0.85, 1.0), (0.05, 5.22, -0.25, 1.05), (0.0, 5.05, -1.55, 0.95)):
        G.tubo([(0.0, 4.2, -0.85), (x * 0.45, 4.6, -0.8 + (z + 0.8) * 0.4), (x * 0.9, y - 0.12, z)], [0.12, 0.08, 0.04], MADERA, 6, 5)
        G.lobulos((x, y, z), r, 0.24, [0x6F9A2C, 0x86AE38, 0x5C8626], 5, hojas=16, hoja=0.3)
    # Roots that hold the tree to the back, over the shoulders and the ribs.
    for s in (-1, 1):
        G.tubo([(s * 0.1, 3.0, -0.8), (s * 0.45, 3.45, -0.45), (s * 0.62, 3.52, 0.05), (s * 0.55, 3.2, 0.5), (s * 0.42, 2.75, 0.8)], [0.13, 0.11, 0.085, 0.06, 0.015], MADERA, 6, 12, 1.0, 0x8A6240)
        G.tubo([(s * 0.12, 2.4, -0.6), (s * 0.7, 2.35, -0.45), (s * 0.93, 2.2, 0.1), (s * 0.7, 2.0, 0.65)], [0.12, 0.09, 0.06, 0.012], MADERA, 6, 10, 1.0, 0x8A6240)
    # A skirt of the long grass of the plain.
    for fila in range(2):
        for i in range(30):
            a = (i + 0.5 * fila) / 30 * TAU
            o = V(math.sin(a) * 1.12, 0, math.cos(a))
            G.hoja(V(0, 1.98 - 0.14 * fila, 0.04) + o * 0.7, o * 0.4 + V(0, -1, 0), G.az.uniform(0.62, 0.95), 0.15, 0xC09238, [0xE8CB74, 0xD9B250][i % 2], 0.05, o)
    for s, l in LADOS:
        # The acacia's white thorns, in pairs along the forearm and on the shoulder.
        for hueso, a, b, n in ((f"brazo-{l}2", (s * 1.45, 2.05, 0.06), (s * 1.5, 1.3, 0.3), 5), (f"brazo-{l}", (s * 0.95, 3.4, -0.05), (s * 1.34, 2.6, -0.02), 4)):
            G.fijo = hueso
            for i in range(n):
                q = V(*a) + (V(*b) - V(*a)) * i / (n - 1)
                for e in (-0.5, 0.5):
                    d = uni(V(s, 0.35, e - 0.25))
                    G.tubo([q + d * 0.16, q + d * (0.6 - 0.03 * i)], [0.036, 0.003], 0xFFF6E0, 4, 1, 0.4)
        G.dedos((s * 1.5, 0.96, 0.4), l, 3, 0.36, 0.095, 0xC08A44, 0x3A2A1C, 0.2, 0.3)
        # The roots of its feet.
        G.fijo = f"pierna-{l}2"
        for i in range(8):
            a = (i + 0.4) / 8 * TAU
            o = V(math.sin(a), 0, math.cos(a))
            k = 0.95 if o[2] > 0.3 else 0.72
            G.tubo([V(s * 0.57, 0.36, 0.06) + o * 0.3, V(s * 0.57, 0.14, 0.06) + o * 0.55, V(s * 0.57, 0.03, 0.06) + o * k], [0.13, 0.09, 0.015], CORTEZA, 5, 4, 1.0, 0x5E4632)
    G.fijo = None
    return G, pasos(0.42, 0.35, 0.3)


def polo():
    """A walrus on a reindeer's legs, with a white bear's arms, under a mantle of moss with purple saxifrage and a crown of Svalbard poppies."""
    PIEL, PALIDA, NIEVE, RENO = 0x9A6248, 0xD9A486, 0xF3F1E8, 0x6A5444
    MUSGO = [0x6E9A3A, 0x8DB04A, 0x4F7A2E, 0xA88A32]
    G = Humano(23)
    G.armazon((0, 1.5, 0), (0, 3.15, 0.1), (0, 3.45, 0.25))
    G.cadena("raiz", [(-0.3, 1.5, 0), (0.3, 1.5, 0)], [0.5, 0.5], PIEL, "torso")
    G.cadena("tronco", [(0, 1.65, 0.08), (0, 2.25, 0.14), (0, 2.95, 0.0)], [0.72, 0.84, 0.68], PIEL, "torso", chato=1.1)
    G.cadena("tronco", [(-0.7, 2.95, -0.02), (0, 3.05, -0.05), (0.7, 2.95, -0.02)], [0.42, 0.5, 0.42], PIEL, "torso")
    G.cadena("cuello", [(0, 3.05, 0.05), (0, 3.45, 0.2)], [0.56, 0.48], PIEL, "cuello")
    G.cadena("cabeza", [(0, 3.66, 0.22), (0, 3.68, 0.42)], [0.43, 0.38], PIEL, "cabeza")
    for s in (-1, 1):
        G.cadena("cabeza", [(s * 0.15, 3.55, 0.7), (s * 0.19, 3.48, 0.84)], [0.24, 0.23], PALIDA, "morro")
    G.miembro("brazo", [(0.98, 2.92, 0), (1.24, 2.5, 0.02), (1.36, 2.08, 0.08), (1.4, 1.6, 0.3), (1.38, 1.2, 0.48)], [0.42, 0.36, 0.3, 0.3, 0.29], NIEVE, "brazo")
    G.miembro("pierna", [(0.4, 1.4, 0), (0.48, 1.08, 0.12), (0.5, 0.82, 0.1), (0.5, 0.45, -0.08), (0.5, 0.2, 0.0)], [0.44, 0.34, 0.24, 0.17, 0.18], RENO, "pata")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.26, 5)
        cuerpo = z["torso"] + z["cuello"] + z["cabeza"]
        # A walrus' creased hide, rosy on the chest.
        c = tinta(c, PALIDA, cuerpo * suave(0.1, 0.85, n[:, 2]) * 0.65)
        pliegue = np.sin(p[:, 1] * 21 + 1.3 * np.sin(p[:, 0] * 5))
        c = tinta(c, 0x6A3E2E, cuerpo * suave(0.72, 0.95, pliegue) * 0.55)
        # Moss where the mantle lies.
        verde = np.clip(z["torso"] + z["cuello"] * 0.8, 0, 1) * suave(0.25, -0.15, n[:, 2] - 0.55 * n[:, 1]) * suave(1.3, 1.7, p[:, 1])
        c = tinta(c, 0x55782E, verde)
        c = tinta(c, 0xCFDDE6, z["brazo"] * suave(0.0, -0.8, n[:, 1]) * 0.7)
        # The reindeer's legs, darker down, with a pale ring over the hoof.
        c = tinta(c, 0x3E3028, z["pata"] * suave(0.9, 0.5, p[:, 1]))
        return tinta(c, 0xE6DCCB, z["pata"] * suave(0.09, 0.04, np.abs(p[:, 1] - 0.28)))

    G.piel(pinta, 10500)
    G.ojos(0.285, 3.8, 0.66, 0.05, 0xE8A02A)
    G.fijo = "cabeza"
    for s in (-1, 1):
        # A frown.
        G.tubo([(s * 0.1, 3.84, 0.8), (s * 0.25, 3.91, 0.75), (s * 0.4, 3.93, 0.55)], [0.05, 0.075, 0.03], 0x6A3E2E, 6, 5)
    G.bola((0, 3.72, 0.93), (0.13, 0.08, 0.07), 0x2A1A18, None, 7, 4, 0.3)
    for s in (-1, 1):
        G.tubo([(s * 0.17, 3.42, 0.9), (s * 0.24, 3.0, 1.12), (s * 0.27, 2.5, 1.12), (s * 0.24, 2.12, 0.98)], [0.095, 0.092, 0.07, 0.012], 0xE6D6B0, 8, 9, 0.5, 0xFFFBEF)
        for i in range(14):
            q = V(s * (0.12 + 0.055 * (i % 5)), 3.4 + 0.07 * (i // 5), 1.06 - 0.03 * (i % 5))
            G.tubo([q, q + V(s * 0.1, -0.14, 0.1), q + V(s * 0.17, -0.34, 0.08)], [0.012, 0.01, 0.003], 0xF7EBCB, 3, 2, 0.2)
    # Its crown: a wreath of moss with the yellow poppies standing in it.
    for i in range(13):
        a = i / 13 * TAU
        o = V(math.sin(a), 0, math.cos(a))
        q = V(0, 4.0 - 0.05 * math.cos(a), 0.22) + o * 0.32
        G.roseta(q, o + V(0, 0.8, 0), 0.22, MUSGO, 6)
        t = q + o * 0.14 + V(0, G.az.uniform(0.16, 0.42), 0)
        G.tubo([q, t], [0.018, 0.014], 0x6B7F4A, 4, 2)
        G.flor(t, o * 0.8 + V(0, 0.8, 0), 0.19, 0xFFE45A, 0xE0A020, 5)
    # The mantle: rows of moss from the nape and the shoulders down to the knees, ragged, thick with saxifrage.
    G.fijo = "tronco"
    for fila in range(9):
        k = fila / 8
        y = 3.32 - 2.1 * k
        rx, rz = np.interp(k, [0, 0.2, 0.5, 1], [0.72, 1.16, 1.06, 1.0]), np.interp(k, [0, 0.2, 0.5, 1], [0.66, 0.78, 0.9, 0.9])
        for i in range(17):
            a = math.pi + (i + 0.5 * (fila % 2) - 8) / 8 * 1.95
            o = V(math.sin(a), 0, math.cos(a))
            q = V(o[0] * rx, y, o[2] * rz - 0.02)
            t = G.az.choice(MUSGO)
            G.hoja(q, V(o[0] * 0.4, -1, o[2] * 0.4), 0.52 * G.az.uniform(0.85, 1.2), 0.32, mezcla(t, 0x24400F, 0.35), t, -0.05, o)
    for i in range(46):
        a = math.pi + G.az.uniform(-1.9, 1.9)
        k = G.az.random() ** 1.2
        rx, rz = np.interp(k, [0, 0.2, 0.5, 1], [0.78, 1.22, 1.12, 1.06]), np.interp(k, [0, 0.2, 0.5, 1], [0.72, 0.86, 0.98, 0.98])
        o = V(math.sin(a), 0, math.cos(a))
        q = V(o[0] * rx, 3.34 - 1.95 * k, o[2] * rz)
        r = G.az.uniform(0.11, 0.17)
        for j in range(3):
            G.flor(q + V(G.az.uniform(-1, 1), G.az.uniform(-1, 1), G.az.uniform(-0.3, 0.3)) * r, o + V(0, 0.55, 0), r, [0xC0409E, 0xD85AB8, 0x9A2E86][j], 0xFFD070, 5)
    for s, l in LADOS:
        # A cushion of moss and flowers on each shoulder.
        G.bola((s * 0.82, 3.24, -0.04), (0.44, 0.22, 0.42), 0x4F7A2E, 0x7DA440, 10, 5)
        for i in range(17):
            y = 1 - 0.95 * (i + 0.5) / 17
            a = i * 2.39996
            o = V(math.sin(a) * math.sqrt(1 - y * y), y, math.cos(a) * math.sqrt(1 - y * y))
            q = V(s * 0.82, 3.24, -0.04) + o * V(0.45, 0.24, 0.43)
            if i % 3:
                G.flor(q, o + V(0, 0.4, 0), 0.15, 0xC0409E if i % 2 else 0xE070C4, 0xFFD070, 5)
            else:
                G.roseta(q, o, 0.22, MUSGO, 6)
        # Long hair on the elbows, and the bear's hands.
        for hueso, y0, y1, x, z in ((f"brazo-{l}", 2.75, 2.2, 1.24, 0.0), (f"brazo-{l}2", 1.95, 1.4, 1.4, 0.2)):
            G.fijo = hueso
            for i in range(20):
                k = i / 19
                a = i * 2.39996
                o = V(math.sin(a), 0, math.cos(a))
                G.hoja(V(s * x, y0 + (y1 - y0) * k, z + (0.24 * k if hueso[-1] == "2" else 0)) + o * 0.25, o * 0.5 + V(0, -1, -0.1), 0.36, 0.17, NIEVE, 0xCFDDE6, 0.05, o)
        G.dedos((s * 1.38, 1.0, 0.56), l, 4, 0.22, 0.1, NIEVE, 0x23262B, 0.38, 0.25)
        # Wide hooves, split.
        G.fijo = f"pierna-{l}2"
        for e in (-1, 1):
            G.tubo([(s * 0.5 + e * 0.1, 0.24, 0.0), (s * 0.5 + e * 0.14, 0.12, 0.14), (s * 0.5 + e * 0.12, 0.05, 0.36)], [0.14, 0.13, 0.04], 0x1C1714, 7, 4)
        G.fijo = None
    return G, pasos(0.4, 0.35, 0.3)


def karakorum():
    """A vulture that stands like a person, with a snow leopard's chest and arms, an ibex's legs and boughs of blue pine for wings."""
    HUMO, CLARO, NEGRO, CABRA = 0xC9C3B6, 0xF5F2EA, 0x2E2B2C, 0x8E6E4C
    AGUJA = [0x3F7A74, 0x5E9A90, 0x2C5E60]
    G = Humano(27)
    G.armazon((0, 2.0, 0), (0, 3.4, 0.12), (0, 4.02, 0.55))
    G.cadena("raiz", [(-0.2, 1.98, 0), (0.2, 1.98, 0)], [0.36, 0.36], HUMO, "torso")
    G.cadena("tronco", [(0, 2.05, 0), (0, 2.5, 0.08), (0, 3.1, 0.02)], [0.4, 0.42, 0.52], HUMO, "torso", chato=1.12)
    G.cadena("tronco", [(-0.62, 3.2, -0.02), (0, 3.28, -0.05), (0.62, 3.2, -0.02)], [0.28, 0.36, 0.28], HUMO, "torso")
    G.cadena("cuello", [(0, 3.3, 0.08), (0, 3.52, 0.4), (0, 3.78, 0.52), (0, 4.05, 0.52)], [0.28, 0.19, 0.155, 0.16], 0xE4D8C4, "cuello", 8)
    G.cadena("cabeza", [(0, 4.14, 0.5), (0, 4.13, 0.76)], [0.23, 0.18], 0xE4D8C4, "cabeza")
    G.miembro("brazo", [(0.78, 3.18, 0), (1.02, 2.8, -0.04), (1.16, 2.4, 0.0), (1.22, 1.95, 0.22), (1.22, 1.6, 0.4)], [0.27, 0.21, 0.165, 0.14, 0.12], HUMO, "brazo")
    G.miembro("pierna", [(0.3, 1.95, 0), (0.4, 1.5, 0.22), (0.4, 1.2, 0.14), (0.38, 0.62, -0.2), (0.38, 0.2, -0.02)], [0.38, 0.3, 0.19, 0.115, 0.115], CABRA, "cabra")

    def pinta(p, n, c, z):
        cuerpo = np.clip(z["torso"] + z["brazo"], 0, 1)
        c = tinta(c, CLARO, z["torso"] * suave(0.45, 0.95, n[:, 2]) * 0.9)
        d, borde, i = celdas(p, 0.27, 4)
        rosa = cuerpo * suave(0.95, 0.6, n[:, 2] * z["torso"])
        c = tinta(c, 0x9A9286, rosa * suave(0.11, 0.07, d) * 0.7)
        c = tinta(c, NEGRO, rosa * suave(0.045, 0.024, np.abs(d - 0.095)))
        # The legs: shaggy brown, dark in front below the knee.
        c = tinta(c, 0x3A2A1C, z["cabra"] * suave(1.1, 0.6, p[:, 1]) * 0.85)
        # Lichen, in crusts: on the shoulders, the thighs and the forearms.
        e, _, j = celdas(p + 5, 0.22, 9)
        costra = ((j * 7919) % 5 < 2) * suave(0.115, 0.08, e + 0.03 * np.sin(p[:, 0] * 40) * np.sin(p[:, 1] * 37))
        c = tinta(c, 0xF08A1E, costra * np.clip(z["cabra"] + z["brazo"] + z["torso"] * suave(0.2, -0.2, n[:, 2]), 0, 1))
        # A bare, bluish face.
        return tinta(c, 0x8FA3B8, z["cabeza"] * suave(0.5, 0.75, p[:, 2]) * 0.8)

    G.piel(pinta, 9500)
    G.ojos(0.165, 4.2, 0.74, 0.05, 0xFFC03A)
    G.fijo = "cabeza"
    # The hooked beak, and the brow over the eyes.
    G.tubo([(0, 4.12, 0.82), (0, 4.13, 1.08), (0, 4.04, 1.28), (0, 3.84, 1.32)], [0.145, 0.125, 0.085, 0.008], 0xC9B48A, 8, 9, 0.7, 0x3A3230)
    G.tubo([(0, 4.03, 0.82), (0, 3.98, 1.02), (0, 3.95, 1.15)], [0.1, 0.075, 0.02], 0xB09A70, 7, 4, 0.8, 0x3A3230)
    for s in (-1, 1):
        G.tubo([(s * 0.06, 4.3, 0.86), (s * 0.17, 4.29, 0.76), (s * 0.2, 4.24, 0.6)], [0.03, 0.045, 0.02], 0x6A7C90, 5, 4)
    G.fijo = "tronco"
    # The ruff.
    for fila, (n, l) in enumerate(((22, 0.55), (20, 0.42))):
        for i in range(n):
            a = (i + 0.5 * fila) / n * TAU
            o = V(math.sin(a), 0.25 - 0.1 * math.cos(a), math.cos(a) * 0.85)
            G.pluma(V(0, 3.42 + 0.07 * fila, 0.16) + o * 0.24, o + V(0, -0.1, 0), l, 0.2, 0xD8C6A2, 0xFFFCF2, V(0, 1, 0), 0.35, 2)

    def rama(P, r, hueso, largo=0.42, desde=3, m=22):
        """A bough of blue pine: its bark and its long needles in brushes, each thicker towards the end."""
        G.fijo = hueso
        G.tubo(P, [r, r * 0.75, r * 0.45, r * 0.18], 0x6B5444, 6, m // 2, 1.0, 0x8A7460)
        Q = curva(P, m)
        for i in range(desde, m + 1):
            t = uni(Q[min(m, i + 1)] - Q[max(0, i - 1)])
            u = uni(np.cross(t, V(0.2, 0.3, 0.93)))
            w = np.cross(t, u)
            k = i / m
            for j in range(7):
                a = i * 1.1 + j / 7 * TAU
                o = u * math.cos(a) + w * math.sin(a)
                c = AGUJA[(i + j) % 3]
                G.hoja(Q[i], o + t * 0.75 - V(0, 0.22, 0), largo * (0.75 + 0.4 * math.sin(k * math.pi)), 0.085, mezcla(c, 0x16302E, 0.35), mezcla(c, 0xBFE0D4, 0.4), 0.12, uni(np.cross(o, t)))
        return Q

    for s, l in LADOS:
        G.hueso(f"ala-{l}", "tronco", (s * 0.45, 3.3, -0.3))
        # The boughs, spread like the fingers of a wing; and the cones that hang from them.
        for P, r in (
            ([(s * 0.35, 3.2, -0.3), (s * 0.95, 3.9, -0.55), (s * 1.5, 4.5, -0.6), (s * 1.95, 5.05, -0.5)], 0.13),
            ([(s * 0.4, 3.15, -0.32), (s * 1.15, 3.6, -0.7), (s * 1.85, 3.95, -0.85), (s * 2.4, 4.1, -0.8)], 0.12),
            ([(s * 0.38, 3.0, -0.34), (s * 1.05, 3.1, -0.8), (s * 1.65, 3.05, -1.05), (s * 2.1, 2.75, -1.1)], 0.11),
            ([(s * 0.3, 2.8, -0.34), (s * 0.75, 2.6, -0.8), (s * 1.1, 2.25, -1.05), (s * 1.3, 1.75, -1.1)], 0.1),
        ):
            Q = rama(P, r, f"ala-{l}")
            for i in (10, 16):
                q = Q[i] + V(0, -0.08, 0)
                G.tubo([q, q - V(0, 0.18, -0.02), q - V(0, 0.42, -0.05)], [0.05, 0.085, 0.02], 0x9A6A3A, 6, 4, 0.8, 0xC79A5C)
        # The hands: a vulture's, scaled and black clawed.
        G.dedos((s * 1.22, 1.5, 0.46), l, 3, 0.34, 0.062, 0xA8A290, 0x1C1A1A, 0.26, 0.2)
        # Shaggy hair on the thighs and hocks, and the hooves.
        for hueso, y0, y1, x, z0, z1, r in ((f"pierna-{l}", 1.8, 1.3, 0.38, 0.1, 0.18, 0.28), (f"pierna-{l}2", 1.15, 0.75, 0.39, 0.1, -0.12, 0.13)):
            G.fijo = hueso
            for i in range(22):
                k = i / 21
                a = i * 2.39996
                o = V(math.sin(a), 0, math.cos(a))
                G.hoja(V(s * x, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k) + o * r, o * 0.4 + V(0, -1, -0.1), 0.34, 0.14, CABRA, 0x5A4028, 0.05, o)
        G.fijo = f"pierna-{l}2"
        for e in (-1, 1):
            G.tubo([(s * 0.38 + e * 0.06, 0.24, -0.04), (s * 0.38 + e * 0.085, 0.12, 0.06), (s * 0.38 + e * 0.07, 0.05, 0.22)], [0.1, 0.095, 0.03], 0x1C1714, 6, 4)
    # The sea buckthorn's skirt: long silver leaves with clusters of orange berries among them.
    G.fijo = "tronco"
    for fila in range(3):
        for i in range(22):
            a = (i + 0.5 * (fila % 2)) / 22 * TAU
            o = V(math.sin(a) * 1.1, 0, math.cos(a))
            G.hoja(V(0, 2.2 - 0.13 * fila, 0.02) + o * (0.42 + 0.03 * fila), o * (0.6 - 0.12 * fila) + V(0, -1, 0), G.az.uniform(0.5, 0.72), 0.1, 0x7A8E78, 0xC4D2BC, 0.05, o)
    for i in range(34):
        a = i * 2.39996
        o = V(math.sin(a) * 1.1, 0, math.cos(a))
        q = V(0, 2.18 - 0.42 * ((i * 7) % 34) / 34, 0.02) + o * (0.52 + 0.12 * ((i * 7) % 34) / 34)
        for j in range(3):
            G.bola(q + V(0.05 * (j - 1), 0.05 * (j % 2), 0.02 * j), 0.052, 0xF07A12, 0xFFB03A, 5, 3, 0.4)
    G.fijo = None
    golpe = {**alza(1.9, 0.5, 0.5), "ala-d": (0, 0, 0.35), "ala-i": (0, 0, -0.35)}
    return G, pasos(0.42, 0.4, 0.4, golpe=golpe, extra=lambda s: {"ala-d": (0, 0, 0.1 * s), "ala-i": (0, 0, -0.1 * s)})


def reino():
    """A scale tree that walks: its bark for legs and arms, an Arthropleura's plates on its chest, a griffinfly's head, a scorpion's claws and a tree fern's crown on its back."""
    CORTEZA, OSCURA, ROJO, NARANJA, AZUL = 0x80704E, 0x3F3626, 0x8E2F26, 0xD0703A, 0x2F74C8
    G = Humano(43)
    G.armazon((0, 2.0, 0), (0, 3.45, 0.1), (0, 3.72, 0.3))
    G.cadena("raiz", [(-0.22, 1.98, 0), (0.22, 1.98, 0)], [0.4, 0.4], CORTEZA, "corteza")
    G.cadena("tronco", [(0, 2.05, 0), (0, 2.55, 0.05), (0, 3.1, 0.0)], [0.42, 0.44, 0.56], CORTEZA, "corteza", chato=1.12)
    G.cadena("tronco", [(-0.68, 3.2, -0.02), (0, 3.28, -0.05), (0.68, 3.2, -0.02)], [0.32, 0.38, 0.32], CORTEZA, "corteza")
    G.cadena("cuello", [(0, 3.3, 0.05), (0, 3.6, 0.22)], [0.26, 0.2], 0x3A3038, "cuello")
    G.cadena("cabeza", [(0, 3.95, 0.25), (0, 3.9, 0.55)], [0.33, 0.24], 0x3A3038, "cabeza", chato=1.1)
    G.miembro("brazo", [(0.84, 3.18, 0), (1.1, 2.8, -0.04), (1.24, 2.4, 0.0), (1.3, 1.95, 0.22), (1.3, 1.6, 0.4)], [0.29, 0.22, 0.18, 0.19, 0.16], CORTEZA, "corteza")
    G.miembro("pierna", [(0.32, 1.95, 0), (0.42, 1.5, 0.14), (0.42, 1.1, 0.12), (0.42, 0.6, 0.0), (0.42, 0.22, 0.02)], [0.4, 0.33, 0.29, 0.3, 0.36], CORTEZA, "corteza")

    def pinta(p, n, c, z):
        # The leaf cushions of a scale tree: diamonds in crossed spirals round each limb.
        k = z["corteza"]
        giro_ = np.arctan2(p[:, 0] - np.sign(p[:, 0]) * np.where(p[:, 1] < 2.0, 0.42, np.where(np.abs(p[:, 0]) > 0.85, 1.2, 0)), p[:, 2] + 0.0)
        a, b = giro_ * 7 / TAU * 2 + p[:, 1] * 4.6, giro_ * 7 / TAU * 2 - p[:, 1] * 4.6
        rombo = np.minimum(np.abs((a % 1) - 0.5), np.abs((b % 1) - 0.5))
        c = tinta(c, OSCURA, k * suave(0.13, 0.04, rombo) * 0.9)
        c = tinta(c, 0xB8A878, k * suave(0.3, 0.44, rombo) * 0.6)
        # Moss where the rain falls, and a green light in its chest.
        c = tinta(c, 0x6F9A3C, k * suave(0.55, 0.9, n[:, 1]) * 0.8)
        return tinta(c, 0x2A2228, z["cabeza"] * suave(0.3, 0.0, n[:, 1]) * 0.6)

    G.piel(pinta, 9000)
    G.fijo = "cabeza"
    for s, l in LADOS:
        # The griffinfly's eyes, that meet on top; its jaws and its short feelers.
        G.bola((s * 0.2, 4.02, 0.48), 0.27, AZUL, 0x5FA8DC, 12, 8, 0.25)
        G.bola((s * 0.27, 4.13, 0.7), 0.05, 0xFFFFFF, None, 5, 3, 0.0)
        G.tubo([(s * 0.14, 3.72, 0.62), (s * 0.19, 3.6, 0.8), (s * 0.04, 3.52, 0.9)], [0.075, 0.06, 0.008], NARANJA, 6, 5, 0.85, 0x3A1A12)
        G.tubo([(s * 0.08, 4.16, 0.62), (s * 0.24, 4.5, 0.85), (s * 0.5, 4.72, 1.0)], [0.026, 0.018, 0.005], 0x2A2228, 5, 6)
    G.tubo([(0, 3.96, 0.72), (0, 3.84, 0.8), (0, 3.7, 0.78)], [0.1, 0.1, 0.05], 0xE0A040, 7, 5)
    # The plates: down its chest and its back, and over its shoulders.
    G.fijo = "tronco"
    TONOS = [0x7A261F, ROJO, 0xA83C2C, 0xE8A060]
    for k in range(5):
        y = 3.3 - 0.26 * k
        r = float(np.interp(y, [2.1, 2.55, 3.1, 3.4], [0.45, 0.47, 0.58, 0.42]))
        for f in (1, -1):
            G.placa(V(0, y, 0.0), (0, -1, 0), r, TONOS, 1.0, 0.3, 0.07, 1.14, 10, f)
    for s, l in LADOS:
        G.fijo = f"brazo-{l}"
        for k in range(3):
            o = V(s * (0.8 + 0.13 * k), 3.3 - 0.2 * k, 0)
            filas, col = [], []
            for e, (q, h) in enumerate(((0.0, 0.02), (0.14, 0.09), (0.28, 0.1), (0.32, 0.06))):
                filas.append([o + V(s * q * 0.75, -q * 0.6, 0) + V(s * 0.5 * math.cos(a), math.cos(a) * 0.85, math.sin(a)) * (0.33 - 0.03 * k + h) for a in np.linspace(-1.5, 1.5, 9)])
                col.append([mezcla(TONOS[e], NARANJA, 0.6 * (abs(j / 4 - 1) > 0.6)) for j in range(9)])
            G.malla(filas, np.array(col), 0.9, False)
        # The giant horsetails that grow between its shoulders.
        G.fijo = "tronco"
        for x, z, alto, echa in ((0.5, -0.28, 1.5, 0.3), (0.82, -0.2, 1.05, 0.5)):
            b = V(s * x, 3.38, z)
            d = uni(V(s * echa, 1, -0.15))
            G.tubo([b, b + d * alto * 0.5, b + d * alto], [0.075, 0.06, 0.035], 0x6FAE5A, 6, 6, 1.0, 0xA8D878)
            for i in range(1, 6):
                q = b + d * alto * i / 5.6
                for j in range(9):
                    a = j / 9 * TAU + i
                    o = V(math.cos(a), 0.55, math.sin(a))
                    G.hoja(q, o, 0.3 - 0.03 * i, 0.055, 0x4F8F3C, 0xA6D468, 0.05, V(0, 1, 0))
            G.bola(b + d * (alto + 0.06), 0.065, 0xC08A4A, 0xE0B070, 6, 5, 0.4)
        # The claws of its hands.
        G.fijo = f"brazo-{l}2"
        G.bola((s * 1.3, 1.5, 0.46), 0.2, 0x59606A, 0x7A828C, 9, 7, 0.4)
        for q in (-1, 1):
            G.tubo([(s * 1.3 + q * 0.11, 1.42, 0.5), (s * 1.3 + q * 0.2, 1.12, 0.62), (s * 1.3 + q * 0.05, 0.82, 0.72)], [0.115, 0.085, 0.008], NARANJA, 7, 6, 0.85, 0x3A1A12)
        # The roots it stands on.
        G.fijo = f"pierna-{l}2"
        for i in range(6):
            a = i / 6 * TAU + 0.3
            o = V(math.sin(a), 0, math.cos(a))
            G.tubo([V(s * 0.42, 0.34, 0.02) + o * 0.2, V(s * 0.42, 0.12, 0.02) + o * 0.42, V(s * 0.42, 0.02, 0.02) + o * 0.68], [0.13, 0.085, 0.012], CORTEZA, 6, 4, 0.8, 0x5A4C34)
    # The tree fern's crown, out of its back: its trunk in a mantle of roots, its fronds and the young ones still curled.
    G.hueso("copa", "tronco", (0, 3.3, -0.4))
    G.fijo = "copa"
    G.tubo([(0, 2.7, -0.42), (0, 3.6, -0.62), (0, 4.45, -0.72)], [0.3, 0.22, 0.17], 0x5A4030, 8, 8, 1.0, 0x7A5A40)
    b = V(0, 4.45, -0.72)
    for i in range(13):
        a = i / 13 * TAU + 0.24
        o = V(math.sin(a), 0, math.cos(a))
        l = 1.9 if o[2] < 0.35 else 0.75
        P = curva([b, b + o * l * 0.4 + V(0, 0.55, 0), b + o * l * 0.8 + V(0, 0.45, 0), b + o * l * 1.15 - V(0, 0.15, 0)], 12)
        G.tubo([P[0], P[4], P[8], P[12]], [0.04, 0.03, 0.02, 0.006], 0x6F8F34, 4, 8)
        for j in range(2, 13):
            t = uni(P[min(12, j + 1)] - P[j - 1])
            w = uni(np.cross(t, V(0, 1, 0)))
            k = j / 12
            for e in (-1, 1):
                G.hoja(P[j], w * e + t * 0.35 - V(0, 0.15, 0), 0.42 * math.sin(min(1, 0.3 + (1 - k) * 1.1) * math.pi / 2) + 0.06, 0.13, 0x3F8A2C, 0x9ACF4E if (i + j) % 2 else 0x74B83C, 0.1, V(0, 1, 0))
    for i in range(5):
        a = i / 5 * TAU
        o = V(math.sin(a), 0, math.cos(a))
        rizo = [b + o * 0.1, b + o * 0.16 + V(0, 0.4, 0)] + [b + o * (0.3 + 0.16 * math.cos(q) * (1 - i_ / 9)) + V(0, 0.62 + 0.16 * math.sin(q) * (1 - i_ / 9), 0) for i_, q in enumerate(np.linspace(math.pi, -math.pi * 1.1, 7))]
        G.tubo(rizo, [0.045] * 3 + [0.04, 0.035, 0.03, 0.025, 0.02, 0.012], 0x9ACF4E, 5, 16)
    # A skirt of hanging leaves, and its light between the plates.
    G.fijo = "tronco"
    for fila in range(2):
        for i in range(18):
            a = (i + 0.5 * fila) / 18 * TAU
            o = V(math.sin(a) * 1.1, 0, math.cos(a))
            G.hoja(V(0, 2.12 - 0.12 * fila, 0.0) + o * 0.42, o * 0.5 + V(0, -1, 0), G.az.uniform(0.5, 0.75), 0.13, 0x4F7A2C, 0xA6C85A, 0.05, o)
    G.fijo = None
    return G, pasos(0.36, 0.4, 0.4, golpe={**alza(1.9, 0.5, 0.5), "copa": (-0.15, 0, 0)}, extra=lambda s: {"copa": (0.04 * s, 0, 0.05 * s)})


def fondo():
    """A pale sea pig's flesh in a giant amphipod's plates, a brittle star at the end of each arm and a sea lily for a head."""
    CARNE, LILA, VINO = 0xEBDDE8, 0xB48CC4, 0x7E1F3C
    G = Humano(29)
    G.armazon((0, 1.95, 0), (0, 3.3, 0.02), (0, 3.55, 0.08))
    G.cadena("raiz", [(-0.2, 1.95, 0), (0.2, 1.95, 0)], [0.36, 0.36], CARNE, "torso")
    G.cadena("tronco", [(0, 2.0, 0), (0, 2.45, 0.06), (0, 3.05, 0.0)], [0.4, 0.43, 0.5], CARNE, "torso", chato=1.08)
    G.cadena("tronco", [(-0.6, 3.12, 0), (0, 3.2, 0), (0.6, 3.12, 0)], [0.27, 0.34, 0.27], CARNE, "torso")
    G.cadena("cuello", [(0, 3.25, 0.02), (0, 3.55, 0.08)], [0.24, 0.2], CARNE, "torso")
    G.cadena("cabeza", [(0, 3.72, 0.1), (0, 3.9, 0.12)], [0.33, 0.42], CARNE, "cabeza")
    G.miembro("brazo", [(0.76, 3.08, 0), (1.0, 2.7, -0.02), (1.12, 2.3, 0.02), (1.18, 1.95, 0.16), (1.2, 1.68, 0.28)], [0.26, 0.2, 0.17, 0.165, 0.19], CARNE, "brazo")
    G.miembro("pierna", [(0.28, 1.9, 0), (0.36, 1.45, 0.1), (0.38, 1.05, 0.1), (0.38, 0.55, -0.04), (0.38, 0.14, 0.02)], [0.34, 0.27, 0.2, 0.16, 0.17], CARNE, "pierna")

    def pinta(p, n, c, z):
        # Its flesh lets the inside show: lilac within, paler on the edges, with veins.
        d, borde, i = celdas(p, 0.3, 3)
        c = tinta(c, LILA, suave(0.2, 0.02, d) * 0.6)
        c = tinta(c, 0x8A4A9A, z["torso"] * suave(0.4, 0.0, np.linalg.norm((p - V(0, 2.5, 0.3)) * V(1, 0.6, 1), axis=1)) * 0.7)
        c = tinta(c, 0xC46A9A, suave(0.018, 0.0, borde) * 0.55)
        c = tinta(c, 0x4A1E50, z["cabeza"] * suave(3.95, 4.2, p[:, 1]) * 0.7)
        return tinta(c, 0xFFFFFF, suave(0.6, 1.0, n[:, 1]) * 0.35)

    G.piel(pinta, 7500)
    G.fijo = "cabeza"
    # No face: a ring of lights where its eyes would be, two of them larger, in front.
    for i in range(15):
        a = i / 15 * TAU
        r = 0.1 if i in (1, 14) else 0.035
        o = V(math.sin(a), 0, math.cos(a))
        G.bola(V(0, 3.88 + 0.05 * math.cos(a), 0.12) + o * 0.41, r, 0x7FF6FF, 0xE8FFFF, 7, 5, 0.0)
    # The sea lily's crown: ten arms that open and curl in, each with its pinnules.
    for i in range(10):
        a = (i + 0.5) / 10 * TAU
        o = V(math.sin(a), 0, math.cos(a))
        w = V(math.cos(a), 0, -math.sin(a))
        k = 1.0 + 0.12 * (i % 2)
        P = [V(0, 4.12, 0.12) + o * 0.25, V(0, 4.3, 0.12) + o * 0.42 * k, V(0, 4.75, 0.12) + o * 0.72 * k, V(0, 5.15, 0.12) + o * 0.82 * k, V(0, 5.38, 0.12) + o * 0.62 * k, V(0, 5.3, 0.12) + o * 0.45 * k]
        G.tubo(P, [0.07, 0.06, 0.048, 0.036, 0.024, 0.01], 0xC98A3A, 5, 14, 0.8, 0xFFE9A8)
        Q = curva(P, 22)
        for j in range(3, 22):
            t = uni(Q[min(22, j + 1)] - Q[j - 1])
            for e in (-1, 1):
                G.hoja(Q[j], w * e + t * 0.55, 0.3 * math.sin((j + 3) / 27 * math.pi) + 0.06, 0.055, 0xE0A848, 0xFFF3C8, 0.05, o, 0.6)
    # Its throat, among the arms.
    for i in range(12):
        a = i * 2.39996
        G.hoja(V(0, 4.25, 0.12), V(math.sin(a) * 0.5, 1, math.cos(a) * 0.5), 0.34, 0.1, 0xC46A9A, 0xFFD0E8, 0.0, V(math.sin(a), 0, math.cos(a)), 0.4)
    G.fijo = "tronco"
    # The amphipod's plates: down the chest and down the back.
    TONOS = [0x5A1530, VINO, 0xA8324A, 0xF2A8A0]
    for k in range(6):
        y = 3.12 - 0.2 * k
        r = np.interp(y, [2.0, 2.45, 3.1], [0.42, 0.47, 0.5])
        G.placa(V(0, y, 0.05), (0, -1, 0.02), r, TONOS, 0.95, 0.26, 0.06, 1.06)
        G.placa(V(0, y + 0.08, 0.0), (0, -1, -0.02), r, TONOS, 1.15, 0.26, 0.06, 1.06, frente=-1)
    # And its short legs, along the ribs, like a second pair of hands.
    for s in (-1, 1):
        for i in range(4):
            b = V(s * 0.42, 2.72 - 0.19 * i, 0.22)
            G.tubo([b, b + V(s * 0.3, 0.02, 0.22), b + V(s * 0.2, -0.2, 0.46), b + V(-s * 0.02, -0.34, 0.5)], [0.05, 0.042, 0.028, 0.005], 0xA8324A, 5, 7, 0.8, 0xF7C6A8)
        # The sea pig's papillae.
        for i in range(3):
            b = V(s * (0.2 + 0.06 * i), 3.2 - 0.32 * i, -0.42)
            G.tubo([b, b + V(s * 0.1, 0.3, -0.3), b + V(s * 0.16, 0.75 - 0.1 * i, -0.42)], [0.08, 0.05, 0.012], CARNE, 6, 5, 0.6, LILA)
    # The sea pens: tall stalks from the back, each with its bunch of lit polyps.
    for x, z, y, k in ((-0.42, -0.95, 4.75, 1.0), (0.1, -1.15, 5.2, 1.15), (0.55, -0.9, 4.5, 0.9)):
        P = [(x * 0.3, 2.9, -0.4), (x * 0.7, 3.5, -0.8), (x, 4.1, z * 1.05), (x, y, z)]
        G.tubo(P, [0.05, 0.042, 0.036, 0.045], 0xD9C8B0, 5, 9, 0.7, 0x8A5A9A)
        for i in range(9):
            a = i / 9 * TAU
            o = V(math.sin(a), 0, math.cos(a))
            t = V(x, y, z) + o * 0.3 * k + V(0, -0.02 if i % 2 else 0.16, 0)
            G.tubo([(x, y - 0.03, z), V(x, y + 0.14, z) + o * 0.16 * k, t], [0.04, 0.036, 0.045], 0x5A6AD0, 5, 4, 0.3, 0x58D8F0)
            G.flor(t, o + V(0, 0.3, 0), 0.14 * k, 0x9AF6FF, 0xF4FFFF, 6)
    # The xenophyophores: shoulders of frilled plates, like lace of clay.
    for s, l in LADOS:
        G.fijo = "tronco"
        for i in range(9):
            a = i / 9 * math.pi
            m = 11
            filas, col = [], []
            d = uni(V(math.cos(a) * 0.9 + s * 0.45, 0.75, math.sin(a) * 1.5 - 0.75))
            w = uni(np.cross(d, V(s * 0.4, 1, 0.1)))
            nn = np.cross(d, w)
            for e in range(4):
                k = e / 3
                filas.append([V(s * 0.68, 3.22, 0) + d * (0.1 + 0.44 * k) * math.cos((j / (m - 1) - 0.5) * 1.5 * k) + w * (j / (m - 1) - 0.5) * (0.16 + 0.62 * k) + nn * 0.065 * k * math.sin(j * 1.9 + i) for j in range(m)])
                col.append([mezcla([0x7A6A58, 0xA8947A, 0xCDB998, 0xF6EACC][e], 0x5A4A3C, 0.4 * (j % 2) * (e < 3)) for j in range(m)])
            G.malla(filas, np.array(col), 0.9, False)
        # The plates of the arm and the leg.
        for hueso, a, b, n, r0, r1 in ((f"brazo-{l}", (0.86, 2.92, -0.01), (1.08, 2.45, 0.0), 3, 0.25, 0.2), (f"brazo-{l}2", (1.12, 2.24, 0.03), (1.18, 1.88, 0.2), 3, 0.2, 0.2), (f"pierna-{l}", (0.33, 1.75, 0.05), (0.38, 1.2, 0.1), 4, 0.34, 0.24), (f"pierna-{l}2", (0.38, 0.98, 0.08), (0.38, 0.35, 0.0), 4, 0.22, 0.2)):
            G.fijo = hueso
            A, B = V(s * a[0], *a[1:]), V(s * b[0], *b[1:])
            for i in range(n):
                k = i / (n - 1)
                G.placa(A + (B - A) * k, B - A, r0 + (r1 - r0) * k, TONOS, 1.75, np.linalg.norm(B - A) / (n - 1) * 1.15, 0.045, m=8)
        # The brittle star: five ringed arms from the wrist, the longest almost to the ground.
        G.fijo = f"brazo-{l}2"
        mu = V(s * 1.2, 1.62, 0.3)
        G.bola(mu, (0.24, 0.17, 0.24), 0x7A4A5E, 0xD8B8A0, 10, 5)
        for i in range(5):
            a = i / 5 * TAU + 0.3
            o = V(math.sin(a), 0, math.cos(a))
            u = V(math.cos(a), 0, -math.sin(a)) * (1 if i % 2 else -1)
            k = 1 + 0.12 * (i % 3)
            Q = curva([mu + o * 0.14, mu + o * 0.36 - V(0, 0.2, 0), mu + o * 0.4 + u * 0.12 - V(0, 0.55 * k, 0), mu + o * 0.26 - u * 0.1 - V(0, 0.88 * k, 0), mu + o * 0.4 + u * 0.08 - V(0, 1.12 * k, 0)], 20)
            T = np.gradient(Q, axis=0)
            aro = []
            for j in range(21):
                t = uni(T[j])
                x = uni(np.cross(t, o + V(0.01, 0.4, 0.02)))
                y = np.cross(t, x)
                r = (0.075 - 0.0032 * j) * (1.15 if j % 2 else 0.88)
                aro.append([Q[j] + (x * math.cos(g / 6 * TAU) + y * math.sin(g / 6 * TAU)) * r for g in range(6)])
                if j % 2 and j < 19:
                    for e in (-1, 1):
                        G.hoja(Q[j], x * e + t * 0.4, 0.15 - 0.004 * j, 0.035, 0xF3E2C0, 0xFFF8E6, 0.0, y)
            G.malla(aro, np.array([mezcla(0x7A4A5E, 0xF3E2C0, float(j % 4 < 2)) for j in range(21)]), 0.8)
        # Flat feet with the amphipod's toes.
        G.garras((s * 0.38, 0.06, 0.08), V(s * 0.15, 0, 1), 3, 0.45, 0.2, 0.15, 0x5A1530, (0xA8324A, 0.16), f"pierna-{l}2")
        G.garras((s * 0.38, 0.06, -0.06), V(0, 0, -1), 1, 0, 0.14, 0.12, 0x5A1530, (0xA8324A, 0.1), f"pierna-{l}2")
    G.fijo = None
    return G, pasos(0.42, 0.35, 0.35, golpe=alza(2.0, 0.45, 0.3))


def oasis():
    """An eyeless olm that stands under a giant fungus' cap, with a cave beetle's amber breastplate, an amphipod's plates and violet crystals."""
    PALIDA, ROSA, AMBAR, VIOLETA = 0xF6E0D8, 0xE0A0A0, 0xD98A34, 0x7A34C8
    G = Humano(31)
    G.armazon((0, 1.85, 0), (0, 3.2, 0.05), (0, 3.6, 0.2))
    G.cadena("raiz", [(-0.22, 1.85, 0), (0.22, 1.85, 0)], [0.38, 0.38], PALIDA, "torso")
    G.cadena("tronco", [(0, 1.95, 0), (0, 2.4, 0.06), (0, 3.0, 0.0)], [0.42, 0.44, 0.54], PALIDA, "torso", chato=1.1)
    G.cadena("tronco", [(-0.64, 3.05, 0), (0, 3.15, -0.02), (0.64, 3.05, 0)], [0.3, 0.37, 0.3], PALIDA, "torso")
    G.cadena("cuello", [(0, 3.15, 0.03), (0, 3.6, 0.15)], [0.31, 0.27], PALIDA, "cuello")
    G.cadena("cabeza", [(0, 3.75, 0.15), (0, 3.72, 0.45)], [0.32, 0.27], PALIDA, "cabeza", chato=1.15)
    G.cadena("cabeza", [(0, 3.68, 0.6), (0, 3.62, 1.0)], [0.2, 0.15], PALIDA, "morro", chato=1.6)
    G.miembro("brazo", [(0.84, 3.0, 0), (1.08, 2.58, -0.03), (1.2, 2.14, 0.02), (1.28, 1.62, 0.22), (1.28, 1.2, 0.4)], [0.3, 0.22, 0.18, 0.2, 0.23], PALIDA, "brazo")
    G.miembro("pierna", [(0.32, 1.8, 0), (0.42, 1.38, 0.1), (0.44, 1.0, 0.1), (0.44, 0.52, -0.02), (0.44, 0.15, 0.03)], [0.38, 0.3, 0.23, 0.2, 0.22], PALIDA, "pierna")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.22, 6)
        # Skin that never saw the sun: rosy where the blood shows, folded along the ribs and the legs.
        c = tinta(c, ROSA, suave(0.25, -0.7, n[:, 1]) * 0.55)
        c = tinta(c, 0xC87A84, suave(0.8, 0.97, np.sin(p[:, 1] * 27)) * 0.45 * (1 - z["cabeza"] - z["morro"]))
        c = tinta(c, 0xE4B0A8, suave(0.02, 0.0, borde) * 0.4)
        boca = suave(0.028, 0.012, np.abs(p[:, 1] - 3.56 - 0.12 * np.abs(p[:, 0]))) * suave(0.45, 0.6, p[:, 2])
        c = tinta(c, 0x7A2A38, boca)
        # The mycelium that climbs its legs.
        hilo = suave(0.03, 0.01, np.abs(np.sin(np.arctan2(p[:, 2], np.abs(p[:, 0]) - 0.44) * 2.5 + 2 * np.sin(p[:, 1] * 3)) * 0.2))
        return tinta(c, VIOLETA, np.clip(z["pierna"] * suave(1.5, 0.2, p[:, 1]) * (0.35 + 0.65 * hilo), 0, 0.85))

    G.piel(pinta, 8500)

    def seta(p, eje, alto, r, c, c2, h=0.45, n=14, laminas=0xF2D8F0, pie=0xE8D4DC, sombra=0.7, brilla=0):
        """A fungus: its foot, its cap and the gills beneath, along `eje`."""
        eje = uni(V(*eje))
        a = uni(np.cross(eje, V(0.05, 0.1, 0.99)))
        b = np.cross(eje, a)
        p = V(*p)
        if pie is not None:
            G.tubo([p, p + eje * alto], [r * 0.24, r * 0.17], pie, 7, 3, sombra)
        q = p + eje * alto
        O = lambda j, x, y: q + (a * math.cos(j / n * TAU) + b * math.sin(j / n * TAU)) * r * x + eje * r * y
        perfil = ((1.0, -0.16), (1.03, -0.05), (0.9, 0.42 * h), (0.62, 0.78 * h), (0.3, 0.96 * h), (0.01, h))
        G.malla([[O(j, x * (1 + 0.035 * math.sin(j * 2.4)), y) for j in range(n)] for x, y in perfil], np.array([mezcla(c, c2, k) for k in (0.9, 0.5, 0.1, 0.0, 0.25, 0.4)]), sombra)
        G.malla([[O(j, x, y) for j in range(n)] for x, y in ((0.18, -0.02), (0.6, 0.02), (1.0, -0.16))], np.array([[mezcla(laminas, c, (0.55 if j % 2 else 0.0) + 0.2 * (1 - k)) for j in range(n)] for k in (0, 0.5, 1)]), 0.35)
        for i in range(brilla):
            g, k = i * 2.39996, 0.28 + 0.62 * ((i * 5) % brilla) / brilla
            y = np.interp(k, [0.01, 0.3, 0.62, 0.9, 1.03], [h, 0.96 * h, 0.78 * h, 0.42 * h, -0.05])
            G.bola(q + (a * math.cos(g) + b * math.sin(g)) * r * k + eje * r * y, (0.09, 0.05, 0.09), 0x7FF0E0, 0xF0FFFA, 6, 3, 0.0)
        return q

    # The cap over its head, wide, with its lit warts; the skin of the head goes up into its foot.
    G.fijo = "cabeza"
    seta((0, 3.8, 0.04), (0, 1, -0.3), 0.5, 1.2, 0x6A2AB8, 0xC46AF0, 0.55, 22, brilla=26, pie=0xF0D8DC)
    for s in (-1, 1):
        G.bola((s * 0.1, 3.7, 1.17), 0.025, 0x7A2A38, None, 5, 3, 0.3)
    G.fijo = "cuello"
    # The olm's gills: three red plumes on each side of the neck.
    for s in (-1, 1):
        for i, (dy, dz) in enumerate(((0.35, -0.25), (-0.1, -0.1), (-0.5, 0.05))):
            b, d = V(s * 0.24, 3.52 - 0.11 * i, 0.1), uni(V(s, dy, dz))
            G.tubo([b, b + d * 0.36, b + d * 0.7 + V(0, 0.08, 0)], [0.055, 0.042, 0.014], 0xD9505A, 5, 5, 0.5, 0xFF8A80)
            for j in range(10):
                q = b + d * (0.12 + 0.058 * j)
                for u in (V(0, 1, 0.2), V(0, -1, 0.2), V(0, 0.1, 1), V(0, 0.1, -1)):
                    G.hoja(q, d * 0.45 + u, 0.25 - 0.012 * j, 0.065, 0xC4303E, 0xFF9A8C, 0.1, V(s, 0, 0.1))
    G.fijo = "tronco"
    # The beetle's breastplate: two wing-cases that meet on the breastbone, and narrow plates below.
    TONOS = [0x8A4414, AMBAR, 0xF0B25A, 0x7A3E14]
    for s in (-1, 1):
        filas, col = [], []
        for e in range(8):
            k = e / 7
            y = 3.2 - 0.85 * k
            r = np.interp(y, [2.3, 2.7, 3.2], [0.47, 0.54, 0.5]) + 0.07 * math.sin(k * math.pi) ** 0.5
            hasta = 1.25 * math.sin(min(1, 0.35 + k * 0.9) * math.pi / 2) * (1 - 0.55 * k**3)
            filas.append([V(s * math.sin(a) * r * 1.1, y - 0.1 * (1 - g / 7) * k, 0.02 + math.cos(a) * r) for g in range(8) for a in [0.03 + hasta * g / 7]])
            col.append([mezcla(AMBAR, 0xFFD890, 0.6 * math.exp(-((g - 3) ** 2) / 3)) * (0.72 if g in (0, 7) else 1) * (0.8 if g % 2 else 1) for g in range(8)])
        G.malla(filas, np.array(col).clip(0, 1), 0.7, False)
    for k in range(3):
        G.placa(V(0, 2.38 - 0.15 * k, 0.05), (0, -1, 0), 0.45, TONOS, 1.0, 0.2, 0.05, 1.05)
    # Crystals from the back, in a fan, and lit fungi among them.
    def cristal(p, d, largo, r, c=VIOLETA, c2=0xE0B0FF):
        d = uni(V(*d))
        a = uni(np.cross(d, V(0.3, 0.2, 0.93)))
        b = np.cross(d, a)
        p = V(*p)
        aro = lambda k, x: [p + d * largo * k + (a * math.cos(j / 5 * TAU) + b * math.sin(j / 5 * TAU)) * r * x for j in range(5)]
        G.malla([aro(0, 0.75), aro(0.68, 1.0), aro(1, 0.02)], np.array([[mezcla(c, c2, min(1, k + 0.22 * (j % 2))) for j in range(5)] for k in (0.0, 0.45, 0.85)]), 0.35)

    for i, (x, y, l, r) in enumerate(((0, 2.95, 1.25, 0.15), (-0.3, 3.0, 1.0, 0.125), (0.32, 2.95, 1.05, 0.13), (-0.42, 2.6, 0.8, 0.11), (0.42, 2.55, 0.75, 0.105), (0.08, 2.45, 0.85, 0.12), (-0.15, 2.2, 0.55, 0.09), (0.2, 2.15, 0.5, 0.085))):
        cristal((x, y, -0.38), (x * 1.6, 0.35 + 0.1 * (y - 2.4), -0.8), l, r)
    for i in range(9):
        a = math.pi + (i - 4) * 0.3
        seta((math.sin(a) * 0.45, 2.75 - 0.09 * ((i * 4) % 9), math.cos(a) * 0.42), (math.sin(a), 0.9, math.cos(a)), 0.26 + 0.05 * (i % 3), 0.1, 0x3AC8C0, 0xC8FFF4, 0.8, 7, 0xF0FFFA, 0xBFE8E8, 0.1)
    for s, l in LADOS:
        # Shelves of orange fungus on the shoulders.
        G.fijo = "tronco"
        for i, (y, r, x) in enumerate(((3.22, 0.52, 0.74), (3.42, 0.38, 0.66), (3.05, 0.4, 0.95))):
            seta((s * x, y, -0.03 + 0.06 * i), (s * 0.3, 1, 0), 0.04, r, [0xE07A1E, 0xF09A3A, 0xC8601A][i], 0xFFE0A0, 0.35, 13, 0xFFE8C8, None)
        # The amphipod's pale plates on the arms and the legs.
        PLATA = [0xB08A90, 0xE8CCC8, 0xFFF0EA, 0xC890A0]
        for hueso, a, b, n, r0, r1 in ((f"brazo-{l}", (0.96, 2.78, -0.02), (1.16, 2.3, 0.0), 3, 0.24, 0.2), (f"brazo-{l}2", (1.21, 2.08, 0.04), (1.28, 1.5, 0.28), 4, 0.2, 0.23), (f"pierna-{l}", (0.37, 1.62, 0.06), (0.44, 1.12, 0.1), 3, 0.35, 0.27), (f"pierna-{l}2", (0.44, 0.95, 0.09), (0.44, 0.4, 0.0), 4, 0.25, 0.23)):
            G.fijo = hueso
            A, B = V(s * a[0], *a[1:]), V(s * b[0], *b[1:])
            for i in range(n):
                k = i / (n - 1)
                G.placa(A + (B - A) * k, B - A, r0 + (r1 - r0) * k, PLATA, 1.45, np.linalg.norm(B - A) / (n - 1) * 1.15, 0.05, m=8)
        # Fists with crystals on the knuckles, an olm's three fingers.
        G.dedos((s * 1.28, 1.06, 0.46), l, 3, 0.32, 0.085, PALIDA, 0x8A4AD8, 0.14, 0.27)
        G.fijo = f"brazo-{l}2"
        for i in range(5):
            cristal((s * (1.36 + 0.02 * i), 1.75 - 0.15 * i, 0.2 + 0.07 * i), (s, 0.45 - 0.1 * i, 0.15 * (i - 2)), 0.62 - 0.05 * abs(i - 2), 0.085)
        # An olm's two toes, broad, and fungi at the heel.
        G.garras((s * 0.44, 0.07, 0.12), V(s * 0.12, 0, 1), 3, 0.5, 0.1, 0.17, 0x8A4AD8, (PALIDA, 0.24), f"pierna-{l}2")
        G.fijo = f"pierna-{l}2"
        for i in range(4):
            a = math.pi + (i - 1.5) * 0.6
            seta((s * 0.44 + math.sin(a) * 0.2, 0.12 + 0.12 * (i % 2), math.cos(a) * 0.2), (math.sin(a) * 0.6, 1, math.cos(a) * 0.6), 0.2, 0.09, 0x3AC8C0, 0xC8FFF4, 0.8, 7, 0xF0FFFA, 0xBFE8E8, 0.1)
    G.fijo = None
    return G, pasos(0.42, 0.38, 0.35, golpe=alza(2.0, 0.55, 0.4))


def tierra():
    """Hell Creek's: a dome-head's brow, an ankylosaur's plates, a raptor's feathered arms and sickle claws, on the trunks of two redwoods, with a cycad's crown on its back and magnolias in flower."""
    PIEL, ARENA, HUESO, CORTEZA, OSCURA = 0x8A7A4A, 0xD9C490, 0xEADCB4, 0x8A4A2A, 0x4A2418
    G = Humano(71)
    G.armazon((0, 1.95, 0), (0, 3.4, 0.12), (0, 3.68, 0.3))
    G.cadena("raiz", [(-0.28, 1.95, 0), (0.28, 1.95, 0)], [0.46, 0.46], PIEL, "torso")
    G.cadena("tronco", [(0, 2.05, 0.02), (0, 2.5, 0.08), (0, 3.1, 0.0)], [0.5, 0.56, 0.62], PIEL, "torso", chato=1.14)
    G.cadena("tronco", [(-0.74, 3.22, 0), (0, 3.32, -0.05), (0.74, 3.22, 0)], [0.36, 0.42, 0.36], PIEL, "torso")
    G.cadena("cuello", [(0, 3.35, 0.05), (0, 3.66, 0.26)], [0.33, 0.27], PIEL, "torso")
    G.cadena("cabeza", [(0, 3.86, 0.3), (0, 3.84, 0.52)], [0.3, 0.26], PIEL, "cabeza")
    G.cadena("cabeza", [(0, 4.08, 0.28), (0, 4.14, 0.4)], [0.33, 0.31], HUESO, "cupula")
    G.cadena("cabeza", [(0, 3.72, 0.66), (0, 3.64, 0.9)], [0.17, 0.125], PIEL, "morro")
    G.miembro("brazo", [(0.96, 3.2, 0), (1.22, 2.78, -0.02), (1.36, 2.32, 0.0), (1.42, 1.84, 0.22), (1.42, 1.48, 0.38)], [0.34, 0.26, 0.2, 0.19, 0.2], PIEL, "brazo")
    G.miembro("pierna", [(0.4, 1.9, 0), (0.5, 1.45, 0.06), (0.52, 1.05, 0.08), (0.53, 0.6, 0.02), (0.54, 0.4, 0.04)], [0.44, 0.38, 0.33, 0.35, 0.39], CORTEZA, "tronco")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.14, 7)
        cuerpo = z["torso"] + z["brazo"] + z["cabeza"] + z["morro"]
        c = tinta(c, 0x4F4A2C, cuerpo * suave(0.028, 0.0, borde) * 0.6)
        c = tinta(c, ARENA, cuerpo * suave(0.1, 0.9, n[:, 2]) * suave(3.3, 2.9, p[:, 1]) * (1 - z["brazo"]) * 0.7)
        c = tinta(c, 0xC2582C, (z["cabeza"] + z["morro"]) * 0.55)
        c = tinta(c, 0xF8EED0, z["cupula"] * suave(0.2, 0.9, n[:, 1]) * 0.7)
        # A redwood's bark: long furrows, red and soft.
        a = np.arctan2(p[:, 2] - 0.05, np.abs(p[:, 0]) - 0.52)
        veta = 0.5 + 0.5 * np.sin(a * 11 + 1.1 * np.sin(p[:, 1] * 5))
        c = tinta(c, OSCURA, z["tronco"] * suave(0.4, 0.0, veta) * 0.9)
        return tinta(c, 0xC07A4A, z["tronco"] * suave(0.7, 1.0, veta) * 0.7)

    G.piel(pinta, 10000)
    G.ojos(0.22, 3.9, 0.67, 0.055, 0xFFC02A)
    G.fijo = "cabeza"
    # The knobs round its dome and on its snout, its beak.
    for i in range(13):
        a = (i / 12 - 0.5) * 4.6 + math.pi
        o = V(math.sin(a), 0, math.cos(a))
        b = V(0, 3.98, 0.32) + o * 0.33
        G.tubo([b, b + o * 0.11 + V(0, 0.03, 0)], [0.07, 0.01], HUESO, 5, 2, 0.8)
    for s in (-1, 1):
        for k in range(4):
            b = V(s * (0.19 - 0.035 * k), 3.86 - 0.05 * k, 0.68 + 0.08 * k)
            G.tubo([b, b + V(s * 0.03, 0.09, 0.02)], [0.04, 0.006], HUESO, 5, 2, 0.8)
    G.bola((0, 3.6, 0.98), (0.1, 0.075, 0.085), 0x3A2A1A, 0x6A5030, 7, 5, 0.7)
    # An ankylosaur's plates: two aprons of them on its breast and back, and one great one on each shoulder.
    G.fijo = "tronco"
    for f in (1, -1):
        for k in range(5):
            y = 3.32 - 0.27 * k
            r = float(np.interp(y, [2.0, 2.5, 3.1, 3.4], [0.52, 0.58, 0.65, 0.52]))
            for j in range(5 - k % 2):
                a = (j - (4 - k % 2) / 2) * 0.47
                o = V(math.sin(a) * 1.14, 0, math.cos(a) * f)
                q = V(0, y, 0.05) + o * r
                d, l = uni(V(o[0], 0.1, o[2])), uni(V(o[2], 0, -o[0]))
                u = V(0, 1, 0)
                aro = [q - d * 0.03 + (l * math.sin(b) * 0.155 + u * math.cos(b) * 0.15) for b in np.arange(6) / 6 * TAU]
                G.pon([q + d * 0.13, *aro], [(0, 1 + b, 1 + (b + 1) % 6) for b in range(6)], np.array([lin(0xFAF0D2), *[lin(HUESO) * 0.66] * 6]), 0.9)
    for s, l in LADOS:
        G.fijo = f"brazo-{l}"
        G.bola((s * 0.98, 3.4, 0), (0.36, 0.2, 0.36), 0xB89A62, HUESO, 9, 6, 0.8)
        for a in range(6):
            o = V(s * 0.55 * abs(math.cos(a)), 0, math.sin(a * TAU / 6))
            b = V(s * 1.05, 3.44, 0) + V(s * 0.2 * abs(math.cos(a * TAU / 6)), 0, 0.28 * math.sin(a * TAU / 6))
            G.tubo([b, b + uni(V(s * 0.7, 0.75, o[2] * 0.7)) * 0.34], [0.085, 0.008], HUESO, 6, 3, 0.8, 0xA08858)
        # The raptor's feathers down its forearms, its long fingers.
        G.fijo = f"brazo-{l}2"
        for i in range(10):
            k = i / 9
            b = V(s * (1.4 + 0.04 * k), 2.32 - 0.78 * k, 0.02 + 0.32 * k)
            G.pluma(b, V(s * 0.85, -0.55 - 0.35 * k, -0.7), 0.95 - 0.3 * k, 0.19, 0x2A3A4A, 0xE8D8B0 if i % 2 else 0x4A9AA8, V(s * 0.4, 0.5, 0.5), 0.15)
        G.dedos((s * 1.42, 1.32, 0.44), l, 3, 0.36, 0.085, PIEL, 0x1E1612, 0.24, 0.3)
        # The redwood's buttresses, and a raptor's sickle claw on each.
        G.fijo = f"pierna-{l}2"
        for i in range(8):
            a = i / 8 * TAU + 0.2
            o = V(math.sin(a), 0, math.cos(a))
            b = V(s * 0.54, 0, 0.04)
            G.tubo([b + o * 0.24 + V(0, 0.55, 0), b + o * 0.45 + V(0, 0.16, 0), b + o * 0.78 + V(0, 0.02, 0)], [0.13, 0.12, 0.015], CORTEZA, 6, 4, 0.8, OSCURA)
        G.tubo([(s * 0.42, 0.25, 0.5), (s * 0.4, 0.55, 0.72), (s * 0.4, 0.5, 1.0), (s * 0.4, 0.24, 1.04)], [0.1, 0.085, 0.055, 0.005], 0x1E1612, 7, 8, 0.6, 0x5A4A3A)
        # Young shoots of redwood on its thighs.
        G.fijo = f"pierna-{l}"
        for i in range(5):
            b = V(s * (0.82 - 0.02 * i), 1.75 - 0.2 * i, -0.14 + 0.07 * i)
            d = uni(V(s, 0.5, -0.2 + 0.15 * i))
            for j in range(6):
                for q in (-1, 1):
                    G.hoja(b + d * 0.07 * j, V(q * 0.3, 0.35, q) + d * 0.5, 0.16 - 0.012 * j, 0.035, 0x2F6A2C, 0x86B84A, 0.05)
    # The cycad on its back: a stout trunk of scales, its crown of stiff fronds, its cone.
    G.hueso("copa", "tronco", (0, 3.2, -0.45))
    G.fijo = "copa"
    G.tubo([(0, 2.35, -0.2), (0, 2.8, -0.5), (0, 3.4, -0.7), (0, 4.0, -0.8)], [0.22, 0.3, 0.33, 0.26], 0x5A4030, 9, 8, 1.0, 0x7A5A40, 0.14)
    b = V(0, 4.0, -0.8)
    for i in range(15):
        a = i / 15 * TAU + 0.2
        o = V(math.sin(a), 0, math.cos(a))
        l = 1.7 if o[2] < 0.3 else 0.62
        P = curva([b, b + o * l * 0.45 + V(0, 0.75, 0), b + o * l * 0.95 + V(0, 0.8, 0), b + o * l * 1.3 + V(0, 0.35, 0)], 11)
        G.tubo([P[0], P[4], P[8], P[11]], [0.045, 0.032, 0.02, 0.006], 0x7A8A34, 4, 7)
        for j in range(2, 12):
            t = uni(P[min(11, j + 1)] - P[j - 1])
            w = uni(np.cross(t, V(0, 1, 0)))
            for e in (-1, 1):
                G.hoja(P[j], w * e + t * 0.7 + V(0, 0.15, 0), 0.34 * math.sin(min(1, 0.35 + (1 - j / 11)) * math.pi / 2) + 0.05, 0.075, 0x2F7A3A, 0x8CC84A if (i + j) % 2 else 0x5FA83C, 0.05, V(0, 1, 0))
    G.bola(b + V(0, 0.3, 0), (0.17, 0.36, 0.17), 0xB8782A, 0xF0B85A, 9, 7, 0.7)
    # Magnolias at its shoulders, its neck and its waist.
    G.fijo = "tronco"
    for p, n, r in (((-0.55, 3.68, 0.2), (-0.3, 0.7, 0.7), 0.3), ((0.5, 3.66, 0.26), (0.4, 0.6, 0.8), 0.26), ((-0.3, 3.56, 0.48), (-0.2, 0.3, 1), 0.2), ((0.34, 2.14, 0.58), (0.3, 0.1, 1), 0.24), ((-0.36, 2.06, 0.54), (-0.4, 0, 1), 0.2), ((0.05, 2.02, 0.6), (0, -0.1, 1), 0.17)):
        for i in range(4):
            a = i / 4 * TAU + 0.5
            G.hoja(p, V(math.cos(a), math.sin(a), 0.1), r * 1.25, r * 0.5, 0x1F5A2A, 0x5A9A44, 0.1, V(0, 0, 1))
        G.flor(p, n, r, 0xFFF4EC, 0xE8A0B8, 7)
    for i in range(16):
        a = i / 16 * TAU
        o = V(math.sin(a) * 1.1, 0, math.cos(a))
        G.hoja(V(0, 2.02, 0.0) + o * 0.46, o * 0.5 + V(0, -1, 0), G.az.uniform(0.5, 0.72), 0.17, 0x2F6A2C, 0x9AC84E, 0.05, o)
    G.fijo = None
    return G, pasos(0.36, 0.38, 0.38, golpe={**alza(2.0, 0.5, 0.5), "copa": (-0.15, 0, 0)}, extra=lambda s: {"copa": (0.03 * s, 0, 0.04 * s)})


def selva():
    """The flooded forest's: a black caiman's jaws and back, a jaguar's arms, on the buttresses of two kapoks, with giant lily pads for a mantle, heliconias and hanging vines."""
    PIEL, VIENTRE, ORO, NEGRO, CORTEZA = 0x3A4638, 0xD8CC9A, 0xD89038, 0x1A1512, 0x9A9078
    G = Humano(73)
    G.armazon((0, 1.95, 0), (0, 3.35, 0.15), (0, 3.66, 0.4))
    G.cadena("raiz", [(-0.27, 1.93, 0), (0.27, 1.93, 0)], [0.45, 0.45], PIEL, "torso")
    G.cadena("tronco", [(0, 2.0, 0.02), (0, 2.5, 0.12), (0, 3.08, 0.0)], [0.5, 0.58, 0.6], PIEL, "torso", chato=1.16)
    G.cadena("tronco", [(-0.74, 3.18, 0), (0, 3.28, -0.06), (0.74, 3.18, 0)], [0.35, 0.42, 0.35], PIEL, "torso")
    G.cadena("cuello", [(0, 3.3, 0.06), (0, 3.64, 0.36)], [0.37, 0.31], PIEL, "torso")
    G.cadena("cabeza", [(0, 3.82, 0.4), (0, 3.8, 0.72)], [0.28, 0.23], PIEL, "cabeza", chato=1.2)
    G.cadena("cabeza", [(0, 3.76, 0.78), (0, 3.68, 1.15), (0, 3.66, 1.5)], [0.165, 0.14, 0.15], PIEL, "cabeza", chato=1.5)
    G.hueso("quijada", "cabeza", (0, 3.6, 0.5))
    G.cadena("quijada", [(0, 3.6, 0.5), (0, 3.38, 0.95), (0, 3.3, 1.38)], [0.17, 0.11, 0.1], VIENTRE, "quijada", chato=1.7)
    for s, l in LADOS:
        G.cadena("cabeza", [(s * 0.17, 4.0, 0.62), (s * 0.17, 4.02, 0.7)], [0.1, 0.09], PIEL, "cabeza")
    G.miembro("brazo", [(0.95, 3.16, 0), (1.2, 2.72, -0.02), (1.34, 2.26, 0.0), (1.4, 1.74, 0.22), (1.4, 1.3, 0.4)], [0.35, 0.28, 0.22, 0.22, 0.24], ORO, "brazo")
    G.miembro("pierna", [(0.4, 1.88, 0), (0.5, 1.42, 0.06), (0.52, 1.02, 0.08), (0.53, 0.55, 0.02), (0.54, 0.33, 0.04)], [0.43, 0.36, 0.3, 0.3, 0.32], CORTEZA, "tronco")

    def pinta(p, n, c, z):
        d, borde, i = celdas(p, 0.13, 7)
        piel = z["torso"] + z["cabeza"]
        c = tinta(c, 0x141A14, piel * suave(0.028, 0.0, borde) * 0.8)
        c = tinta(c, VIENTRE, z["torso"] * suave(0.45, 0.9, n[:, 2]) * suave(3.35, 3.1, p[:, 1]) * 0.95)
        c = tinta(c, 0x8A3A3C, z["quijada"] * suave(0.3, 0.8, n[:, 1]) + z["cabeza"] * suave(-0.4, -0.85, n[:, 1]) * suave(0.7, 0.85, p[:, 2]))
        d, borde, i = celdas(p, 0.2, 11)
        c = tinta(c, NEGRO, z["brazo"] * suave(0.04, 0.056, d) * suave(0.092, 0.076, d))
        # The kapok's smooth grey bark, green with moss.
        a = np.arctan2(p[:, 2] - 0.05, np.abs(p[:, 0]) - 0.52)
        c = tinta(c, 0x6A6250, z["tronco"] * suave(0.4, 0.0, 0.5 + 0.5 * np.sin(a * 6 + np.sin(p[:, 1] * 3))) * 0.6)
        return tinta(c, 0x6F9A3C, z["tronco"] * suave(0.1, 0.9, np.sin(p[:, 1] * 7 + a * 2)) * 0.5)

    G.piel(pinta, 10000)
    G.ojos(0.18, 4.04, 0.74, 0.06, 0xE8C02A)
    for y, d, lista, hueso in ((3.6, -1, [(0.22, 3.62, 0.85), (0.19, 3.56, 1.2), (0.17, 3.54, 1.55)], "cabeza"), (3.4, 1, [(0.18, 3.48, 0.9), (0.15, 3.41, 1.2), (0.1, 3.4, 1.45)], "quijada")):
        G.fijo = hueso
        P = curva(lista, 9)
        for s in (-1, 1):
            for i, p in enumerate(P):
                l_ = 0.15 if i % 2 else 0.1
                o = V(s * p[0], p[1], p[2])
                G.tubo([o, o + V(0, d * l_, 0)], [0.032, 0.004], 0xF6EFD8, 5, 2, 0.4)
    # Its scutes, from its nape down its back.
    G.fijo = "tronco"
    for k in range(9):
        y = 3.5 - 0.18 * k
        z = -float(np.interp(y, [1.9, 2.5, 3.1, 3.6], [0.46, 0.46, 0.6, 0.3]))
        for x in (-0.3, -0.1, 0.1, 0.3):
            b = V(x, y, z + 0.5 * x * x)
            G.pon([b + V(-0.08, 0.08, 0.05), b + V(0.08, 0.08, 0.05), b + V(0.08, -0.1, 0.05), b + V(-0.08, -0.1, 0.05), b + V(0, -0.04, -0.2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([lin(PIEL)] * 4 + [lin(0x9AA874)]), 0.9)
    # A mantle of giant lily pads, their red rims up, with a white flower.
    def nenufar(p, n, r):
        n = uni(V(*n))
        a = uni(np.cross(n, V(0.31, 0.2, 0.93)))
        b = np.cross(n, a)
        m = 20
        aro = lambda k, h: [V(*p) + (a * math.cos(j / m * TAU) + b * math.sin(j / m * TAU)) * r * k + n * h for j in range(m)]
        G.malla([aro(0.02, 0.0), aro(0.5, -0.012), aro(0.96, 0.0), aro(1.0, 0.1), aro(1.03, 0.11), aro(1.0, -0.02), aro(0.5, -0.06), aro(0.02, -0.06)],
                np.array([[mezcla(c, 0xB8DC6A, 0.35 if j % 4 == 0 and e < 3 else 0) for j in range(m)] for e, c in enumerate((0x9ACF4E, 0x5FA83C, 0x6FB844, 0xC0506A, 0xD87A8A, 0x8A2A4A, 0x8A2A4A, 0x8A2A4A))]), 0.7)
    for p, n, r in (((-0.98, 3.66, -0.06), (-0.4, 1, 0.12), 0.58), ((0.98, 3.66, -0.06), (0.4, 1, 0.12), 0.58), ((0, 3.72, -0.52), (0, 1, -0.45), 0.62), ((-0.66, 3.42, -0.66), (-0.5, 0.8, -0.8), 0.42), ((0.66, 3.42, -0.66), (0.5, 0.8, -0.8), 0.42)):
        nenufar(p, n, r)
    G.flor((-1.0, 3.72, -0.02), (-0.3, 1, 0.3), 0.3, 0xFFF6F2, 0xF0B0C8, 9)
    G.flor((-1.0, 3.78, -0.02), (-0.3, 1, 0.3), 0.19, 0xFFE8EE, 0xFFD84A, 7)
    # Heliconias out of its back: a stalk, its red boats edged with yellow, and broad leaves.
    G.hueso("copa", "tronco", (0, 3.2, -0.45))
    G.fijo = "copa"
    for x, alto, echa in ((-0.34, 1.5, -0.3), (0.36, 1.35, 0.32), (0.02, 1.85, 0.0)):
        b = V(x, 3.25, -0.52)
        d = uni(V(echa, 1, -0.25))
        G.tubo([b, b + d * alto * 0.6, b + d * alto], [0.05, 0.04, 0.02], 0x5A8A34, 6, 6, 0.9, 0xC8323A)
        t = uni(np.cross(d, V(0, 0, 1)))
        for i in range(6):
            q = b + d * alto * (0.48 + 0.1 * i)
            e = t * (1 if i % 2 else -1)
            l_ = 0.44 - 0.045 * i
            G.hoja(q, e + d * 0.55, l_, 0.17, 0xD8242E, 0xFFC83A, -0.1, V(0, 0, 1), 0.5)
            G.hoja(q - V(0, 0, 0.04), e + d * 0.55, l_, 0.17, 0xB01A28, 0xF0A030, -0.1, V(0, 0, -1), 0.5)
        for i in range(4):
            a = i / 4 * TAU + x * 3
            o = V(math.sin(a), 1.1, math.cos(a) * 0.6 - 0.35)
            G.hoja(b + V(0, 0.1, 0), o, 1.25, 0.34, 0x1F6A34, 0x7CC04A, 0.3, V(0, 0.4, 1))
    for s, l in LADOS:
        G.dedos((s * 1.4, 1.14, 0.46), l, 3, 0.3, 0.1, ORO, 0xF0E6D0, 0.2, 0.3)
        # A kapok's buttresses: blades that flare out to the ground; and its thorns.
        G.fijo = f"pierna-{l}2"
        for i in range(7):
            a = i / 7 * TAU + 0.2
            o = V(math.sin(a), 0, math.cos(a))
            w = V(o[2], 0, -o[0]) * 0.05
            b = V(s * 0.54, 0, 0.04)
            filas = [[b + o * r + V(0, y, 0) + w * q for q in (-1, 0, 1)] for r, y in ((0.28, 0.95), (0.4, 0.55), (0.6, 0.24), (0.92, 0.02))]
            base = [[b + o * 0.2 + V(0, y, 0) + w * q for q in (-1, 0, 1)] for y in (0.95, 0.5, 0.2, 0.0)]
            for lado in (0, 2):
                G.malla([[f[lado], g[lado]] for f, g in zip(filas, base)], np.array([[lin(0xB8AC90), lin(CORTEZA) * 0.7]] * 4), 0.8, False)
            G.malla(filas, 0xC4B89C, 0.8, False)
        # Lianas with leaves that hang from its arms and its waist.
        G.fijo = f"brazo-{l}"
        for i in range(4):
            b = V(s * (1.05 + 0.1 * i), 2.95 - 0.2 * i, -0.18)
            largo = 0.9 - 0.12 * i
            G.tubo([b, b + V(s * 0.05, -largo * 0.5, -0.06), b + V(0, -largo, 0)], [0.022, 0.018, 0.008], 0x4F6A2C, 4, 5)
            for j in range(6):
                G.hoja(b - V(0, largo * (j + 0.6) / 6, 0.02), V(s * (1 if j % 2 else -1), -0.5, 0.4), 0.2, 0.1, 0x2F7A2C, 0x9ACF4E, 0.1, V(0, 0, 1))
    G.fijo = "tronco"
    for i in range(18):
        a = i / 18 * TAU
        o = V(math.sin(a) * 1.12, 0, math.cos(a))
        G.hoja(V(0, 2.02, 0.02) + o * 0.47, o * 0.5 + V(0, -1, 0), G.az.uniform(0.5, 0.8), 0.2, 0x1F6A34, 0x8CCB4E, 0.05, o)
    G.fijo = None
    return G, pasos(0.38, 0.38, 0.36, golpe={**alza(2.0, 0.5, 0.5), "quijada": (0.25, 0, 0)}, extra=lambda s: {"copa": (0.03 * s, 0, 0.05 * s)})


HECHAS = {"abominacion-sabana": sabana, "abominacion-polo-dragon": polo, "abominacion-karakorum": karakorum, "abominacion-reino": reino, "abominacion-fondo": fondo, "abominacion-oasis": oasis, "abominacion-earth-medium": tierra, "abominacion-selva": selva}

if __name__ == "__main__":
    for k in sys.argv[1:] or HECHAS:
        G, poses = HECHAS[k]()
        n, b, t = G.guarda(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), poses)
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.1f} × {t[1]:.1f} × {t[2]:.1f} m", flush=True)
