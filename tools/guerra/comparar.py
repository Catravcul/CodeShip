"""THE REVIEW LOOP OF THE WAR'S BUILDINGS (docs/edificios-arbol/README.md «El bucle de revisión»): each view of each RTS plate of
Berón's, and under it the light model seen from the same side with the war's light, the same size.

    npx vite --port 5199 &
    python3 tools/guerra/comparar.py <cast-love-rts folder> <folder for the pictures> [sab-001 …]

writes <id>/<view>.jpg (plate left, model right) and <id>.jpg (all its views, to look at them at once).
Each view: its name, its plate, its cell there (x0, y0, x1, y1 from 0 to 1), the camera's turn round the model and its height (degrees).
"""
import json
import os
import subprocess
import sys

from PIL import Image

S1, S2, S3 = "SAB-001-Centro de Entrenamiento Físico/Plantillas_RTS/", "SAB-002-Centro de Formación Intelectual/SAB-002_RTS_Paquete_V1.0/01_PLANTILLAS_RTS_EDIFICIO/", "SAB-003-Matriz Fundacional/Plantillas_RTS/"
S4, S5, S6 = "SAB-004-Residencias Comunitarias/SAB-004_RTS/01_Plantillas_RTS/", "SAB-005-Centro de Convivencia/01_Plantillas_RTS/", "SAB-006-Centro de Alimentación/Plantillas/"
BIO = "BIO-001A_Plantillas_Iconos_Dossier_RTS_V1.2/03_RTS/RTS-01_Vistas_generales_moviles.png"


def celda(lamina, *vistas, tam=(1536, 1024)):
    """Views of a plate (of 1536 × 1024, or `tam`) by their pixels: (name, (x0, y0, x1, y1), turn, height)…"""
    return [(n, lamina, (x0 / tam[0], y0 / tam[1], x1 / tam[0], y1 / tam[1]), g, h) for n, (x0, y0, x1, y1), g, h in vistas]


def rejilla(lamina, nombres, columnas, filas, margen=0.0):
    """The cells of a plate drawn as a grid: [(name, turn, height)…] in reading order (None: a cell not looked at)."""
    out = []
    for i, n in enumerate(nombres):
        if n:
            c, f = i % columnas, i // columnas
            out.append((n[0], lamina, (c / columnas + margen, f / filas + margen, (c + 1) / columnas - margen, (f + 1) / filas - margen), n[1], n[2]))
    return out


VISTAS = {
    "sab-001": rejilla(S1 + "RTS-E01_Isometricas_A.png", [("frente", 0, 10), ("frente-derecha", 12, 14), ("frente-alto", 0, 14), ("espalda", 180, 10)], 2, 2),
    "sab-002": rejilla(S2 + "RTS-E01_Modelo_general_isometrico.png", [("iso-frente", 0, 18), ("iso-derecha", 28, 22), ("iso-izquierda", -12, 26), ("iso-lado", 78, 24)], 2, 2)
    + rejilla(S2 + "RTS-E02_Ortografica_A.png", [("frente", 0, 6), ("espalda", 180, 6), ("izquierda", -90, 6), ("derecha", 90, 6), ("cenital", 0, 89)], 2, 3),
    "sab-003": rejilla(S3 + "SAB-003_RTS-00_Vistas_generales.png", [("frente", 0, 10), ("frente-derecha", 24, 14), ("espalda-alta", 180, 14), ("espalda", 180, 8)], 2, 2, 0.01),
    "sab-004": [
        ("iso", S4 + "RTS-E01_Vistas_ortogonales.png", (0.0, 0.0, 0.37, 0.5), -32, 24),
        ("frente", S4 + "RTS-E01_Vistas_ortogonales.png", (0.37, 0.03, 0.68, 0.32), 0, 6),
        ("espalda", S4 + "RTS-E01_Vistas_ortogonales.png", (0.69, 0.0, 1.0, 0.32), 180, 6),
        ("izquierda", S4 + "RTS-E01_Vistas_ortogonales.png", (0.36, 0.32, 0.6, 0.63), -90, 6),
        ("derecha", S4 + "RTS-E01_Vistas_ortogonales.png", (0.68, 0.32, 1.0, 0.63), 90, 6),
        ("cenital", S4 + "RTS-E01_Vistas_ortogonales.png", (0.06, 0.58, 0.43, 1.0), 0, 89),
    ],
    "sab-005": rejilla(S5 + "RTS-00_Isometricas.png", [("frente-izquierda", -24, 27), ("frente-derecha", 22, 27), ("espalda-derecha", 150, 22), ("espalda-izquierda", -160, 22)], 2, 2, 0.012),
    "sab-006": rejilla(S6 + "RTS-00_Modelo_general.png", [("frente-izquierda", -14, 14), ("frente-derecha", 16, 14), ("espalda-derecha", 165, 14), ("espalda-izquierda", -165, 14)], 2, 2, 0.01),
    "bio-001-mini": [("referencia: el de SAB-005", S5 + "RTS-00_Isometricas.png", (0.05, 0.02, 0.24, 0.5), -24, 27)],
    "bio-001": rejilla(BIO, [("frente", 0, 8), ("espalda", 180, 8), ("derecha", 90, 8), ("izquierda", -90, 8), ("cenital", 0, 89), ("elevada", 15, 32)], 3, 2, 0.004),
    # The Polo's (tools/blender/rts_polo.py): its six plates, in one folder.
    "polo-rts-maestro": celda(
        "Edificio-Maestro-Polar_plantilla-ortografica_v01.png",
        ("frente", (20, 122, 342, 550), 0, 3), ("izquierda", (668, 122, 930, 550), -90, 3), ("derecha", (944, 122, 1212, 550), 90, 3), ("cenital", (1244, 118, 1528, 338), 0, 89),
    ),
    "polo-rts-residencias": celda(
        "Residencia-Polar_plantilla-ortografica_v01.png",
        ("frente", (22, 122, 338, 552), 0, 3), ("izquierda", (668, 122, 922, 552), -90, 3), ("derecha", (936, 122, 1212, 552), 90, 3), ("cenital", (1246, 118, 1524, 338), 0, 89),
    ),
    "polo-rts-entrenamiento": celda(
        "Centro-Entrenamiento-Polar_plantilla-ortografica_01.png",
        ("frente", (12, 2, 526, 428), 0, 3), ("izquierda", (600, 2, 938, 428), -90, 3), ("espalda", (1008, 2, 1530, 428), 180, 3), ("derecha", (54, 470, 420, 952), 90, 3), ("cenital", (472, 478, 928, 988), 0, 89),
    ),
    "polo-rts-ciencias": celda(
        "Centro-de-Ciencias-Polar_plantilla-ortografica_v01.png",
        ("frente", (28, 122, 320, 578), 0, 3), ("izquierda", (680, 122, 912, 578), -90, 3), ("derecha", (952, 122, 1190, 578), 90, 3), ("cenital", (1248, 120, 1522, 334), 0, 89), ("corona", (846, 640, 1270, 1010), 0, 3),
    ),
    "polo-rts-cultivo": celda(
        "Centro-de-Cultivo-Polar_plantilla-ortografica_v01.png",
        ("frente", (32, 122, 326, 562), 0, 3), ("izquierda", (678, 122, 914, 562), -90, 3), ("derecha", (956, 122, 1188, 562), 90, 3), ("cenital", (1240, 118, 1526, 330), 0, 89),
    ),
    "polo-rts-convivencia": celda(
        "Centro-de-Convivencia-Polar_plantilla-ortografica_v01.png",
        ("frente", (24, 122, 334, 558), 0, 3), ("izquierda", (666, 122, 922, 558), -90, 3), ("derecha", (944, 122, 1204, 558), 90, 3), ("cenital", (1238, 118, 1530, 336), 0, 89), ("foro", (708, 596, 1192, 976), 0, 12),
    ),
    "polo-rts-comandante": celda("Comandante-Solar-Polar_estudio-ortogonal_v02.png", ("frente", (20, 20, 540, 860), 0, 3), ("lado", (560, 20, 830, 860), 90, 3), ("cenital", (1240, 130, 1752, 690), 0, 89), tam=(1752, 897)),
    # The sea bed's (tools/blender/rts_abismo.py, rts_abismo_ciudad.py): the folder cast-love/water/abism.
    "abismo-comandante": [
        (n, "Comandante-Fuego-Abisal/Comandante-Fuego-Abisal_" + f, (x0 / 1672, y0 / 941, x1 / 1672, y1 / 941), g, h)
        for n, f, (x0, y0, x1, y1), g, h in (
            ("raices-y-nucleo", "componentes-raices-nucleo_v01.png", (8, 55, 456, 928), 0, 3), ("frente", "plantilla-ortografica_generada_v02.png", (6, 6, 558, 266), 0, 3),
            ("lado", "plantilla-ortografica_generada_v02.png", (566, 6, 1108, 266), 90, 3), ("cenital", "plantilla-ortografica_generada_v02.png", (640, 276, 1030, 592), 0, 89),
        )
    ],
    "abismo-maestro": celda(
        "Edificio-Maestro-Abisal/Edificio-Maestro-Abisal_plantilla-ortografica_generada_v02.png",
        ("frente", (6, 8, 762, 184), 0, 4), ("espalda", (774, 8, 1530, 184), 180, 4), ("lado", (6, 198, 762, 354), -90, 4), ("cenital", (120, 366, 660, 652), 0, 89),
    ),
    "abismo-cultivo": celda(
        "Centro-de-Cultivo-Abisal/Centro-de-Cultivo-Abisal_plantilla-ortografica_generada_v02.png",
        ("frente", (6, 6, 762, 182), 0, 4), ("espalda", (774, 6, 1530, 182), 180, 4), ("lado", (774, 192, 1530, 336), 90, 4), ("cenital", (80, 346, 700, 560), 0, 89), ("corte", (6, 572, 712, 1008), 0, 8),
    ),
    # The underground's (tools/blender/rts_oasis.py): its plates of 2026-12-28, in one folder.
    "oasis-comandante": celda("Comandante-del-Agua.png", ("frente", (12, 6, 450, 420), 0, 4), ("lado", (455, 6, 790, 420), 90, 4), ("espalda", (1130, 6, 1530, 420), 180, 4), ("cenital", (6, 434, 364, 718), 0, 89)),
    "oasis-comandante-fuego": celda("Comandante-del-Fuego.png", ("frente", (4, 0, 556, 392), 0, 4), ("lado", (560, 0, 892, 392), 90, 4), ("espalda", (1258, 0, 1672, 392), 180, 4), ("cenital", (50, 400, 440, 692), 0, 89), tam=(1672, 941)),
    "oasis-mini-agua": celda("Comandante-del-Agua.png", ("frente", (30, 740, 324, 1006), 0, 8), ("cenital", (890, 756, 1120, 980), 0, 89)),
    "oasis-mini-fuego": celda("Comandante-del-Fuego.png", ("frente", (464, 414, 776, 676), 0, 6), ("lado", (776, 414, 976, 676), 90, 6), tam=(1672, 941)),
    "oasis-maestro": celda("Brote.png", ("vista", (8, 8, 1130, 512), -8, 12), ("frente", (1142, 10, 1664, 200), 0, 3), ("lado", (580, 524, 1130, 692), 90, 3), ("cenital", (1142, 398, 1664, 684), 0, 89), tam=(1672, 941)),
    "oasis-entrenamiento": celda("Fuego-y-agua.png", ("vista", (0, 0, 962, 618), -16, 24), ("frente", (974, 0, 1532, 226), 0, 3), ("lado", (974, 462, 1532, 680), 90, 3), ("cenital", (4, 624, 490, 1000), 0, 60)),
    "oasis-residencias": celda("Residencia.png", ("vista", (0, 0, 968, 552), -12, 12), ("frente", (976, 0, 1532, 182), 0, 3), ("cenital", (4, 558, 428, 786), 0, 89)),
    "oasis-ciencias": celda("Ciencias.png", ("vista", (0, 0, 1026, 666), 0, 8), ("lado", (1032, 196, 1532, 350), -90, 3), ("cenital", (4, 676, 386, 1018), 0, 60)),
    "oasis-convivencia": celda("Convivencia.png", ("vista", (0, 0, 998, 564), 0, 6), ("lado", (1002, 162, 1268, 296), 90, 3), ("cenital", (1002, 300, 1268, 564), 0, 70)),
    "oasis-alimentacion": celda("Alimentacion.png", ("vista", (0, 0, 988, 658), 0, 4), ("frente", (994, 4, 1532, 212), 0, 3), ("cenital", (994, 496, 1236, 658), 0, 89)),
    "oasis-cultivo": celda("Cultivo.png", ("vista", (0, 0, 966, 760), 0, 4), ("lado", (1284, 4, 1532, 260), 90, 3), ("cenital", (1254, 266, 1532, 512), 0, 89)),
    # The clouds' (tools/blender/rts_nubes.py): the folder cast-love/air/clouds.
    **{
        f"nubes-{k}": celda(f"Edificios/{f}.png", *v)
        for k, f, *v in (
            ("alimentacion", "03-Centro-de-alimentacion/Propuesta-Centro-de-Alimentacion-Nubes_v01", ("frente", (240, 0, 990, 625), 0, 14)),
            ("huerto", "04-Huerto-solar/Propuesta-Huerto-Solar-Nubes_v02", ("frente", (190, 0, 980, 680), 0, 14)),
            ("taller", "05-Taller/Propuesta-Taller-Nubes_v01", ("frente", (190, 0, 990, 700), 0, 14)),
            ("hidrica", "06-Gestion-hidrica/Propuesta-Gestion-Hidrica-Nubes_v01", ("frente", (190, 0, 990, 700), 0, 14)),
            ("entrenamiento", "07-Centro-de-entrenamiento/Propuesta-Centro-de-Entrenamiento-Nubes_v01", ("frente", (0, 0, 798, 1000), 0, 18), ("espalda", (804, 0, 1148, 336), 180, 10), ("cenital", (1154, 0, 1536, 336), 0, 60)),
            ("ciencias", "08-Centro-de-ciencias/Propuesta-Centro-de-Ciencias-Nubes_v02", ("frente", (6, 6, 856, 624), 0, 16), ("cenital", (1162, 6, 1530, 624), 0, 60)),
            ("convivencia", "09-Centro-de-convivencia/Propuesta-Centro-de-Convivencia-Nubes_v01", ("frente", (4, 4, 816, 582), 0, 16), ("cenital", (1154, 4, 1530, 582), 0, 60)),
            ("hospital", "10-Hospital/Propuesta-Hospital-Nubes_v01", ("frente", (4, 4, 734, 582), 0, 18), ("cenital", (1158, 4, 1530, 582), 0, 60)),
        )
    },
    "nubes-maestro": celda("../nuevas/maestro.png", ("frente", (5, 60, 750, 490), 0, 6)),
    "nubes-residencias": celda("../nuevas/residencias.png", ("frente", (4, 4, 718, 564), 0, 20), ("elevacion", (728, 4, 1086, 564), 0, 4), ("cenital", (1096, 4, 1532, 564), 0, 72)),
    "nubes-dragon": celda("../nuevas/comandantes.png", ("frente", (640, 475, 1075, 820), 0, 10)),
    "nubes-comandante": celda("Terreno/Propuesta-Terreno-Nubes_v01.png", ("frente", (1062, 258, 1530, 636), 0, 8)),
    "nubes-mini": celda("Terreno/Propuesta-Terreno-Nubes_v01.png", ("frente", (1062, 470, 1530, 636), 0, 8)),
    "abismo-residencias": celda(
        "Residencia-Abisal/Residencia-Abisal_plantilla-ortografica_generada_v02.png",
        ("corte", (30, 426, 1070, 996), 0, 6), ("espalda", (520, 92, 1018, 248), 180, 4), ("derecha", (1030, 92, 1530, 248), 90, 4), ("cenital", (520, 256, 1018, 412), 0, 89),
    ),
    "abismo-ciencias": celda(
        "Centro-de-Ciencias-Abisal/Centro-de-Ciencias-Abisal_plantilla-ortografica_generada_v02.png",
        ("corte", (10, 292, 996, 762), 0, 6), ("frente", (8, 100, 314, 276), 0, 4), ("lado", (584, 100, 796, 276), 90, 4), ("cenital", (1024, 100, 1268, 276), 0, 89),
    ),
    "abismo-convivencia": celda(
        "Centro-de-Convivencia-Abisal/Centro-de-Convivencia-Abisal_plantilla-ortografica_generada_v02.png",
        ("frente", (8, 92, 762, 242), 0, 4), ("lado", (8, 252, 382, 504), -90, 6), ("cenital", (394, 252, 790, 504), 0, 89), ("foro", (8, 520, 822, 1004), 0, 8),
    ),
    "abismo-taller": [
        (n, "Taller-de-Biofabricacion-Abisal/Taller-de-Biofabricacion-Abisal_plantilla-ortografica_generada_v01.png", (x0 / 1672, y0 / 941, x1 / 1672, y1 / 941), g, h)
        for n, (x0, y0, x1, y1), g, h in (("frente", (30, 2, 290, 612), 0, 3), ("lado", (296, 2, 496, 612), 90, 3), ("espalda", (498, 2, 756, 612), 180, 3), ("cenital", (748, 6, 966, 218), 0, 89), ("corte", (916, 2, 1290, 646), 0, 3))
    ],
    "abismo-ingenieria": celda(
        "Centro-de-Ingenieria-Abisal/Centro-de-Ingenieria-Abisal_plantilla-ortografica_generada_v01.png",
        ("frente", (56, 4, 590, 380), 0, 3), ("lado", (606, 4, 970, 380), -90, 3), ("espalda", (1004, 4, 1526, 380), 180, 3), ("cenital", (20, 396, 400, 722), 0, 89),
    ),
}

if __name__ == "__main__":
    laminas, destino, *ids = sys.argv[1:]
    destino = os.path.abspath(destino)  # ver.mjs runs from the repository's root
    ids = ids or [k for k, v in VISTAS.items() if os.path.exists(os.path.join(laminas, v[0][1]))]
    aqui = os.path.dirname(os.path.abspath(__file__))
    recortes, pedidas = {}, {}
    for k in ids:
        recortes[k] = []
        for nombre, lamina, (x0, y0, x1, y1), giro, grados in VISTAS[k]:
            im = Image.open(os.path.join(laminas, lamina)).convert("RGB")
            im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
            im = im.resize((round(im.width * 520 / im.height), 520))
            recortes[k].append((nombre, im))
            pedidas.setdefault(k, []).append({"giro": giro, "grados": grados, "w": im.width, "h": im.height, "fondo": 0xE6ECF7 if k.startswith("polo-") else 0x1C4A66 if k.startswith("abismo-") else 0x8CB8EC if k.startswith("nubes-") else 0x3C3A42 if k.startswith("oasis-") else 0x8F8F93})
    os.makedirs(destino, exist_ok=True)
    js = os.path.join(destino, "vistas.json")
    with open(js, "w") as h:
        json.dump(pedidas, h)
    subprocess.run(["node", os.path.join(aqui, "ver.mjs"), destino], check=True, env={**os.environ, "VISTAS": js}, cwd=os.path.join(aqui, "..", ".."))
    for k in ids:
        os.makedirs(os.path.join(destino, k), exist_ok=True)
        pares = []
        for n, (nombre, im) in enumerate(recortes[k]):
            mio = Image.open(os.path.join(destino, f"{k}-{n}.jpg"))
            par = Image.new("RGB", (im.width * 2 + 6, im.height), "white")
            par.paste(im, (0, 0))
            par.paste(mio, (im.width + 6, 0))
            par.save(os.path.join(destino, k, f"{nombre}.jpg"), quality=90)
            pares.append(par)
            os.remove(os.path.join(destino, f"{k}-{n}.jpg"))
        # Sheets of four pairs at most, to look at them at once.
        for h in range(0, len(pares), 4):
            grupo = pares[h : h + 4]
            ancho = max(p.width for p in grupo)
            columnas = 2 if len(grupo) > 2 else 1
            filas = -(-len(grupo) // columnas)
            hoja = Image.new("RGB", (ancho * columnas + 8 * (columnas - 1), 528 * filas), "white")
            for i, p in enumerate(grupo):
                hoja.paste(p, ((i % columnas) * (ancho + 8), (i // columnas) * 528))
            hoja.thumbnail((2000, 2000))
            hoja.save(os.path.join(destino, f"{k}{'-' + 'abc'[h // 4] if len(pares) > 4 else ''}.jpg"), quality=86)
    os.remove(js)
