"""THE REVIEW LOOP OF THE POLAR BUILDINGS OF THE OPEN WORLD (docs/design/terreno-polar.md «El bucle»; Berón 2026-12-30: «creas renders en
mismas vistas que plantillas para comprobar igualdad»): each view of each plate of cast-love/earth/ice and, beside it, the model of
public/modelos/polar seen from the same side, the same size. The plates and their cells are the war's (tools/guerra/comparar.py
`VISTAS`, the same plates), read from there.

    npx vite --port 5199 &
    python3 tools/polar/comparar.py <plates' folder> <folder for the pictures> [polar-entrenamiento …] [--cerca]

writes <id>/<view>.jpg (plate left, model right) and <id>-a.jpg… (its views, to look at them at once). With --cerca, also each view cut
in a grid of 3 × 2 and enlarged (<id>/<view>-<n>.jpg), to compare what is small: the people, the rooms, the railings.
"""
import json
import os
import subprocess
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "guerra"))
from comparar import VISTAS as DE_GUERRA  # noqa: E402

#: Each open-world building and the war's of the same plate.
PLANTILLA = {
    "polar-entrenamiento": "polo-rts-entrenamiento",
    "polar-ciencias": "polo-rts-ciencias",
    "polar-cultivo": "polo-rts-cultivo",
    "polar-convivencia": "polo-rts-convivencia",
    "polar-maestro": "polo-rts-maestro",
    "polar-residencias": "polo-rts-residencias",
    "polar-comandante": "polo-rts-comandante",
}
FONDO = 0xE6ECF7
COLS, FILAS = 3, 2

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    cerca = "--cerca" in sys.argv
    laminas, destino, *ids = args
    destino = os.path.abspath(destino)
    ids = ids or list(PLANTILLA)
    recortes, pedidas = {}, {}
    for k in ids:
        recortes[k] = []
        for nombre, lamina, (x0, y0, x1, y1), giro, grados in DE_GUERRA[PLANTILLA[k]]:
            im = Image.open(os.path.join(laminas, lamina)).convert("RGB")
            im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
            entero = im.resize((round(im.width * 520 / im.height), 520))
            recortes[k].append((nombre, entero))
            pedidas.setdefault(k, []).append({"giro": giro, "grados": grados, "w": entero.width, "h": entero.height, "fondo": FONDO})
            if cerca:
                for n in range(COLS * FILAS):
                    c, f = n % COLS, n // COLS
                    trozo = im.crop((round(im.width * c / COLS), round(im.height * f / FILAS), round(im.width * (c + 1) / COLS), round(im.height * (f + 1) / FILAS)))
                    trozo = trozo.resize((round(trozo.width * 520 / trozo.height), 520), Image.LANCZOS)
                    recortes[k].append((f"{nombre}-{n}", trozo))
                    pedidas[k].append({"giro": giro, "grados": grados, "w": trozo.width, "h": trozo.height, "fondo": FONDO, "zoom": FILAS, "cx": (c + 0.5) / COLS * 2 - 1, "cy": 1 - (f + 0.5) / FILAS * 2, "entero": [entero.width, entero.height]})
    os.makedirs(destino, exist_ok=True)
    js = os.path.join(destino, "vistas.json")
    with open(js, "w") as h:
        json.dump(pedidas, h)
    subprocess.run(["node", os.path.join(AQUI, "ver.mjs"), destino], check=True, env={**os.environ, "VISTAS": js}, cwd=os.path.join(AQUI, "..", ".."))
    for k in ids:
        os.makedirs(os.path.join(destino, k), exist_ok=True)
        pares = []
        for n, (nombre, im) in enumerate(recortes[k]):
            mio = Image.open(os.path.join(destino, f"{k}-{n}.jpg"))
            par = Image.new("RGB", (im.width * 2 + 6, im.height), "white")
            par.paste(im, (0, 0))
            par.paste(mio, (im.width + 6, 0))
            par.save(os.path.join(destino, k, f"{nombre}.jpg"), quality=90)
            if "-" not in nombre or not cerca:
                pares.append(par)
            os.remove(os.path.join(destino, f"{k}-{n}.jpg"))
        for h in range(0, len(pares), 4):
            grupo = pares[h : h + 4]
            ancho = max(p.width for p in grupo)
            columnas = 2 if len(grupo) > 2 else 1
            filas = -(-len(grupo) // columnas)
            hoja = Image.new("RGB", (ancho * columnas + 8 * (columnas - 1), 528 * filas), "white")
            for i, p in enumerate(grupo):
                hoja.paste(p, ((i % columnas) * (ancho + 8), (i // columnas) * 528))
            hoja.thumbnail((2400, 2400))
            hoja.save(os.path.join(destino, f"{k}{'-' + 'abc'[h // 4] if len(pares) > 4 else ''}.jpg"), quality=88)
    os.remove(js)
