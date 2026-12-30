"""Pieces to make anyone with: heads whose features slide, hairstyles, and the masks their skin is painted with.

docs/design/creador-personajes.md. Nobody's face is here: both heads are Blender's Human Base Meshes (CC0) as they come,
with shape keys made by the same soft displacements that sculpt the sanctuary's people (persona_realista.py `sculpt`).
The hairstyles are the ways of combing already written there, grown again on the plain head. The bodies and the
clothes are the uniforms' (uniformes.py): a head goes over any of them, like a person of the sanctuary's.

    python3 tools/blender/componentes.py -- <human_base_meshes_bundle.blend> public/modelos/piezas [<only,these>]
    (or blender -b --factory-startup --python tools/blender/componentes.py -- …)

Leaves, for each base (hombre, mujer):
    cabeza-<base>.glb        the head and neck (`piel`, with the shape keys of RASGOS) and the two eyes
    pelo-<base>-<id>.glb     each hairstyle of PELOS, in plain grey: the game gives it its colour
    piel-<base>.webp         the whole skin at the tone TONO_BASE: the game multiplies it by each one's
    tinta-<base>-<n>.webp    masks over the upper half of that picture (the head), three to a picture (R, G, B), in the
                             order of `piezas.json`: brows, lips, beards and each hairstyle's roots
    piezas.json              what there is, for the game and its tests
"""
import json
import os
import sys

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ["PERSONA_SIN_MAIN"] = "1"
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
sys.argv = sys.argv[:1]                                  # (persona_realista reads its own)
import persona_realista as pr                            # noqa: E402
from glb_ligero import lighten                           # noqa: E402

BLEND, OUT = ARGS[0], ARGS[1]
ONLY = ARGS[2].split(",") if len(ARGS) > 2 and ARGS[2] else None

CARAS_LARGO = 44000                                      # (long wavy hair tears with less)
CARAS_PELO = 16000                                       # a hairstyle's triangles: the locks keep their drawing (docs §4)
TONO_BASE = 0xE8BFA0
GRIS_PELO = 0xB4B4B4

# ── The features that slide, each from -1 to 1: displacements about the face's landmarks (persona_realista `sculpt`) ──
RASGOS = {
    "mandibula": [("move", "jaw", (0.026, 0.045, 0.030), (0.0065, -0.001, 0.0)), ("move", "chin", (0.016, 0.03, 0.014), (0.0050, 0, 0), (0.026, 0.012, 0.0))],
    "menton": [("move", "chin", (0.022, 0.022, 0.015), (0, -0.0050, -0.0045))],
    "mejillas": [("move", "cheek", (0.020, 0.030, 0.020), (0.0045, -0.0050, 0.0), (0.004, 0, -0.012))],
    "pomulos": [("move", "cheek", (0.016, 0.028, 0.012), (0.0040, -0.0045, 0.0020), (0.012, 0.010, 0.006))],
    "nariz-ancha": [("move", "ala", (0.008, 0.013, 0.009), (0.0040, 0.0, 0.0)), ("scale", "nose_tip", (0.012, 0.014, 0.010), (1.22, 1.0, 1.05), (0, 0.004, 0))],
    "nariz-larga": [("move", "nose_tip", (0.011, 0.022, 0.012), (0, -0.0060, -0.0022))],
    "nariz-puente": [("move", "bridge", (0.007, 0.020, 0.014), (0, -0.0042, 0), (0, 0, -0.006))],
    "labios": [("scale", "mouth", (0.028, 0.020, 0.012), (1.03, 1.0, 1.28)), ("move", "mouth", (0.022, 0.014, 0.009), (0, -0.0028, 0))],
    "boca-ancha": [("scale", "mouth", (0.036, 0.024, 0.013), (1.18, 1.0, 1.0))],
    "sonrisa": [("move", "corner", (0.010, 0.014, 0.008), (0.0022, 0.0020, 0.0048)), ("move", "cheek", (0.014, 0.02, 0.011), (0.0012, -0.0028, 0.0022), (-0.002, 0, -0.012))],
    "cejas": [("move", "brow", (0.026, 0.024, 0.008), (0, -0.0040, -0.0012), (-0.006, 0, 0))],
    "ojos-rasgados": [("move", "eye", (0.0065, 0.02, 0.007), (0.0004, -0.0004, 0.0026), (0.0145, 0, 0.001)), ("move", "eye", (0.0055, 0.02, 0.006), (0, 0, -0.0012), (-0.0135, 0, 0))],
}

# ── The hairstyles: whose combing each one reuses (only how it is combed; the face is nobody's) ──
PELOS = {
    "hombre": {"corto": "tote", "raya": "amykhuz", "tupe": "ducristin", "atras": "lale", "rizado": "adaguchi", "flequillo": "julian"},
    "mujer": {"liso": "karen", "atras": "alicita", "ondulado": "ivelyna", "melena": "luciana", "corto": "malena", "mono": "malena"},
}
MONO = dict(at=(0.0, 0.098, 1.700), r=0.036)              # the bun behind the head of `mono`
DE_PELO = ("hair", "short", "wavy", "curl", "crop", "capTuck", "sideLocks", "ringlets", "part", "shag", "locks", "swept", "combed",
           "sideburn", "scalpSoft", "curtain", "fade", "bun")
SIN = ("hairRough", "hairColor")

# (`lipZ`: the line between the lips lies this far from the mouth's landmark; without it the colour sits on the upper lip)
CARA = {
    "hombre": dict(base="hombre", armX=0.235, eyes=0x3A2418, eyeTex=True, eyeScale=0.97, eyeBack=0.0006, lidsOver=True, gazeUp=3.0, lipW=0.031, lipUp=0.0085, lipLo=0.0112, lipZ=-0.0030, lipForma=True,
                   lipAlpha=0.42, lipCurve=0.0015, blush=0.14, browArch=0.85, browThick=0.0036, browAlpha=0.9, browNoise=0.25, lashW=0.0018, irisDeg=33, bodyDecimate=0),
    "mujer": dict(base="mujer", armX=0.23, eyes=0x3A2418, eyeTex=True, eyeScale=0.97, eyeBack=0.0004, lidsOver=True, gazeUp=3.0, lipW=0.028, lipUp=0.0122, lipLo=0.0116, lipZ=-0.0065, lipForma=True,
                  lipAlpha=0.55, lipCurve=0.0020, blush=0.24, browArch=1.15, browThick=0.0026, browAlpha=0.85, browNoise=0.25, lashW=0.0022, lashOut=0.3, irisDeg=36, bodyDecimate=0,
                  # a softer face than the base mesh's: a narrower jaw and nose, a smaller chin, fuller lips, more open eyes
                  face=[("move", "jaw", (0.026, 0.045, 0.032), (-0.0060, 0.0, 0.0)), ("move", "chin", (0.018, 0.03, 0.014), (-0.0055, 0, 0), (0.030, 0.012, 0.0)),
                        ("move", "ala", (0.008, 0.013, 0.009), (-0.0022, 0.0, 0.0)), ("scale", "nose_tip", (0.012, 0.014, 0.010), (0.86, 1.0, 0.96), (0, 0.004, 0)),
                        ("scale", "mouth", (0.028, 0.020, 0.012), (0.96, 1.0, 1.20)), ("move", "mouth", (0.022, 0.014, 0.009), (0, -0.0018, 0)),
                        ("move", "cheek", (0.018, 0.028, 0.014), (0.0014, -0.0026, 0.0010), (0.004, 0, 0.002)),
                        ("move", "eye", (0.012, 0.02, 0.004), (0, -0.0006, 0.0013), (0, -0.008, 0.0085)), ("move", "eye", (0.0060, 0.02, 0.006), (0.0004, 0, 0.0012), (0.0145, 0, 0.001))]),
}
# ── The painted masks (besides each hairstyle's roots): what changes in P, and which of its colours is the mask ──
TINTAS = {
    "cejas-finas": (dict(browThick=0.0021), "browColor"),
    "cejas-medias": (dict(), "browColor"),
    "cejas-pobladas": (dict(browThick=0.0048, browArch=0.6, browAlpha=0.95), "browColor"),
    "labios": (dict(lipAlpha=0.75), "lipColor"),
    "barba-sombra": (dict(stubble=0.30), "beardColor"),
    "barba-corta": (dict(stubble=0.95, goatee=0.75, goateeW=0.024), "beardColor"),
    "barba-perilla": (dict(goatee=0.95, moustache=0.55), "beardColor"),
    "barba-candado": (dict(candado=dict(alpha=0.92, band=0.20), goatee=0.6), "beardColor"),
    "barba-bigote": (dict(moustache=1.0, moustMin=0.95, moustThick=0.0036, moustTuft=0.0), "beardColor"),
}
SOLO_HOMBRE = "barba-"


def peinado(quien):
    P = pr.PERSONAS[quien]
    return {k: v for k, v in P.items() if k.startswith(DE_PELO) and k not in SIN and k != "headband"}


def pixeles(img):
    a = np.empty(pr.ATLAS * pr.ATLAS * 4, np.float32)
    img.pixels.foreach_get(a)
    bpy.data.images.remove(img)
    return a.reshape(pr.ATLAS, pr.ATLAS, 4)[..., :3]


def mascara(body, eyes, P, cambia, color):
    """How much of a colour the painting lays at each place: what changes between painting it white and black."""
    en = [pixeles(pr.paint_skin(body, eyes, {**P, **cambia, color: c})) for c in (0xFFFFFF, 0x000000)]
    return np.clip((en[0] - en[1]).mean(-1), 0, 1)


def guarda(rgb, path, calidad):
    h, w = rgb.shape[:2]
    img = bpy.data.images.new("salida", w, h, alpha=False)
    img.pixels.foreach_set(np.concatenate([rgb, np.ones((h, w, 1), np.float32)], -1).astype(np.float32).ravel())
    img.filepath_raw, img.file_format = path, "WEBP"
    img.save(quality=calidad)
    bpy.data.images.remove(img)


def exporta(objs, path):
    for o in list(bpy.data.objects):
        o.select_set(False)
    rig = pr.game_rig(objs)
    for o in [*objs, rig]:
        o.hide_set(False)
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_skins=True, export_animations=False, export_vertex_color="ACTIVE",
                              export_apply=False, export_morph=True, export_morph_normal=True, export_image_format="WEBP", export_image_quality=84)
    lighten(path)
    bpy.data.objects.remove(rig)
    return os.path.getsize(path)


def aligera(o, meta):
    o.data.calc_loop_triangles()
    n = len(o.data.loop_triangles)
    if n <= meta:
        return
    m = o.modifiers.new("menos", "DECIMATE")
    m.ratio = meta / n
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def solo_cabeza(body):
    """Cuts the body below the neck, a little over the seam where a uniform's own skin takes over (uniforme-modelo.ts)."""
    head = body.vertex_groups["Head"].index
    w = np.zeros(len(body.data.vertices))
    for v in body.data.vertices:
        for g in v.groups:
            if g.group == head:
                w[v.index] = g.weight
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(w[v.index] for v in f.verts) <= 0.6], context="FACES")
    bm.to_mesh(body.data)
    bm.free()


def hace(base):
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    P = dict(CARA[base], skin=TONO_BASE, hairColor=GRIS_PELO, lipColor=0xA85A58)
    body, eyes, nmap = pr.body_mesh(base)
    P["_nmap"] = nmap
    body, eyes = pr.fit_to_skeleton(body, eyes, base, P)
    antes = np.empty(len(body.data.vertices) * 3)
    body.data.vertices.foreach_get("co", antes)
    # each feature's displacement, on the plain face: they add up, so they can be mixed
    deltas, ojos0 = {}, [np.array([tuple(v.co) for v in e.data.vertices]) for e in eyes]
    for k, ops in RASGOS.items():
        pr.sculpt(body, eyes, dict(base=base, face=ops))
        d = np.empty_like(antes)
        body.data.vertices.foreach_get("co", d)
        deltas[k] = d - antes
        body.data.vertices.foreach_set("co", antes)
        body.data.update()
        for e, c in zip(eyes, ojos0):
            e.data.vertices.foreach_set("co", c.ravel())
    pr.sculpt(body, eyes, P)
    pr.face_to_head(body)
    for e in eyes:
        pr.rigid(e, "Head")

    # the pictures, before anything is cut
    piel = pixeles(pr.paint_skin(body, eyes, {**P, "browAlpha": 0.0}))
    guarda(piel, os.path.join(OUT, f"piel-{base}.webp"), 86)
    tintas = {k: v for k, v in TINTAS.items() if base == "hombre" or not k.startswith(SOLO_HOMBRE)}
    capas = [(k, mascara(body, eyes, P, *v)) for k, v in tintas.items()]
    pelos = {}
    for k, quien in PELOS[base].items():
        Q = {**P, **peinado(quien)}
        capas.append((f"raiz-{k}", mascara(body, eyes, Q, {}, "hairColor")))
        o = pr.build_hair(body, Q)
        o.name = o.data.name = f"pelo-{k}"
        aligera(o, CARAS_LARGO if k in ("ondulado", "melena", "raya") else CARAS_PELO)
        pelos[k] = [o]
        if k == "mono":
            b = pr.ring_mesh("mono", MONO["at"], (0, 1, 0.3), MONO["r"] / 2, MONO["r"] / 2, GRIS_PELO, "Head", n=32, m=14)
            pelos[k].append(b)
    hechas = []
    for i in range(0, len(capas), 3):
        tres = capas[i:i + 3]
        rgb = np.zeros((pr.ATLAS // 2, pr.ATLAS, 3), np.float32)
        for c, (_, m) in enumerate(tres):
            rgb[..., c] = m[pr.ATLAS // 2:]                # (the head's cells are the atlas' upper half; Blender's rows go up)
        guarda(rgb, os.path.join(OUT, f"tinta-{base}-{i // 3}.webp"), 92)
        hechas += [k for k, _ in tres]

    pr.skin_material(body, P)
    pr.eye_material(eyes, P)
    pesos = {}
    for k, os_ in pelos.items():
        pesos[k] = exporta(os_, os.path.join(OUT, f"pelo-{base}-{k}.glb"))
    ref = body.shape_key_add(name="base", from_mix=False)
    co = np.empty_like(antes)
    body.data.vertices.foreach_get("co", co)
    ref.data.foreach_set("co", co)
    for k, d in deltas.items():
        body.shape_key_add(name=k, from_mix=False).data.foreach_set("co", co + d)
    solo_cabeza(body)
    n = exporta([body, *eyes], os.path.join(OUT, f"cabeza-{base}.glb"))
    print("PIEZAS", base, "cabeza", n, "caras", len(body.data.polygons), "pelos", pesos, "tintas", hechas)
    return dict(rasgos=list(RASGOS), pelos=list(PELOS[base]), tintas=hechas)


def main():
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "piezas.json")
    d = json.load(open(path)) if os.path.exists(path) else dict(tono=TONO_BASE, pelo=GRIS_PELO, bases={})
    for base in ONLY or ("hombre", "mujer"):
        d["bases"][base] = hace(base)
    json.dump(d, open(path, "w"), ensure_ascii=False, separators=(",", ":"))


main()
