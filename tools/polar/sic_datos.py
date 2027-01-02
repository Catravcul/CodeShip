"""THE SIC BODY CONTROLS' DATA, from Berón's documents (cast-love/earth/ice/Centro-Entrenamiento-Polar/plantillas/yoga-SIC: en
desarrollo, «0.1-propuesta», pending its reach tests), written as they are, without adding to them:

    python3 tools/polar/sic_datos.py <folder with control-pages-SIC.json, plantilla-rig-corporal-SIC.json, the YOG-*.json
                                      exercises, and fichas/*.md (their sheets, for the phases' names in Spanish)>

→ src/modules/sic/data/sic-datos.ts (the 84 channels and their axes, the pages of both screens, the contract, and every
exercise that has phases, with them; what the documents leave null stays null: not authored, not evaluable).

The exercises go in the order of the practice (its sheets 24 and 26 to 33: the example, then the Mysore standing ones as each
hands over to the next); one the folder gains later goes after them, by its id.
"""
import glob
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

ORDEN = ["YOG-TAD-EXAMPLE-01", "YOG-MYS-SAL-B-01", "YOG-MYS-PAD-01", "YOG-MYS-PADH-01", "YOG-MYS-TRI-01", "YOG-MYS-PAR-TRI-01", "YOG-MYS-PARSV-01", "YOG-MYS-PARSV-REV-01"]

CABECERA = """// Written by tools/polar/sic_datos.py from cast-love/earth/ice (yoga-SIC): not by hand.
/** A body channel: its id, what it is measured at, its joint, and the axes its document lists for it. */
export interface CanalDato { readonly id: string; readonly referencia: string; readonly articulacion: string; readonly ejes: readonly string[] }
/** A page of pads: its id, its name, and its slots in order (null: an empty slot). */
export interface PaginaDato { readonly id: string; readonly nombre: string; readonly canales: readonly (string | null)[] }
/**
 * A phase of an exercise: its channels, its contacts, its breath, what she articulates in it and its contact or event (as
 * its sheet says them; without a sheet, the goal its JSON writes and no event), its branch and what lets it advance (each
 * null where its document leaves it so); its targets, null while no instructor has authored them.
 */
export interface FaseDato { readonly id: string; readonly nombre: string; readonly canales: readonly string[]; readonly contactos: readonly string[]; readonly respira: string | null; readonly meta: string | null; readonly evento: string | null; readonly rama: string | null; readonly avanza: string | null; readonly objetivos: null | Readonly<Record<string, unknown>>; readonly revision: string }
/** An exercise: its id, its title, its state, whose way of practising it follows and where that is published (null: none). */
export interface EjercicioDato { readonly id: string; readonly titulo: string; readonly estado: string; readonly linaje: string | null; readonly fuente: string | null; readonly fases: readonly FaseDato[] }

"""


def filas_de_ficha(carpeta, ejercicio, fases):
    """
    The phases as the exercise's sheet writes them, in Spanish (its table's rows «| P2 | Vinyasa 1 · … | what she articulates |
    its contact or event |»): by phase id, (name, what she articulates, contact or event).
    """
    limpia = lambda t: t.replace("**", "").replace("`", "").strip()
    mejor = {}
    for f in sorted(glob.glob(os.path.join(carpeta, "fichas", "*.md"))):
        texto = open(f, encoding="utf-8").read()
        if f"{ejercicio}.json" not in texto and f"`{ejercicio}`" not in texto:
            continue
        filas = {}
        for m in re.finditer(r"^\|\s*([A-Z]+[0-9X]+)\s*\|([^|]+)\|([^|]+)\|([^|]+)\|\s*$", texto, re.M):
            if m.group(1) in fases:
                filas[m.group(1)] = tuple(limpia(m.group(k)) for k in (2, 3, 4))
        if len(filas) > len(mejor):
            mejor = filas
    return mejor


def contacto(c):
    return c if isinstance(c, str) else " · ".join(str(c[k]) for k in ("body_region", "state", "object") if c.get(k))


if __name__ == "__main__":
    carpeta = sys.argv[1]
    lee = lambda n: json.load(open(os.path.join(carpeta, n), encoding="utf-8"))
    pag, rig = lee("control-pages-SIC.json"), lee("plantilla-rig-corporal-SIC.json")
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(", ", ": "))
    canales = [{"id": c["id"], "referencia": c["landmark"], "articulacion": c["joint"], "ejes": c["axes"]} for c in rig["channels"]]
    indice = {c["id"]: i for i, c in enumerate(canales)}
    paginas = {k: [{"id": p["page_id"], "nombre": p["label"], "canales": p["slots"]} for p in pag["layouts"][e]["pages"]] for k, e in (("horizontal", "landscape"), ("vertical", "portrait"))}

    con_fases = {}
    for f in glob.glob(os.path.join(carpeta, "YOG-*.json")):
        d = json.load(open(f, encoding="utf-8"))
        if d.get("phases"):
            con_fases[d["exercise_id"]] = d
    orden = [e for e in ORDEN if e in con_fases] + sorted(e for e in con_fases if e not in ORDEN)

    nulo = con_fases["YOG-TAD-EXAMPLE-01"]["null_means"]
    out = CABECERA
    out += f"/** Where it comes from, and its state there (en desarrollo: a proposal, not canon). */\nexport const SIC_FUENTE = {j({'esquema': rig['schema_id'], 'version': rig['schema_version'], 'estadoMandos': pag['status'], 'estadoRig': rig['status'], 'canales': pag['channels_total'], 'pendiente': pag['validation_needed']})} as const;\n\n"
    out += f"/** The contract of the controls (control-pages-SIC.json `contract`, plantilla-rig-corporal-SIC.json `control_contract`). */\nexport const SIC_CONTRATO = {j({**pag['contract'], **rig['control_contract']})} as const;\n\n"
    out += f"/** What a null means in an exercise (YOG-TAD-EXAMPLE-01.json `null_means`). */\nexport const SIC_NULO = {j(nulo)};\n\n"
    out += "export const SIC_CANALES: readonly CanalDato[] = [\n" + "".join(f"  {j(c)},\n" for c in canales) + "];\n\n"
    out += "export const SIC_PAGINAS: { readonly horizontal: readonly PaginaDato[]; readonly vertical: readonly PaginaDato[] } = {\n" + "".join(f"  {k}: [\n" + "".join(f"    {j(p)},\n" for p in v) + "  ],\n" for k, v in paginas.items()) + "};\n\n"
    out += "/** (A phase's channels, by their place in `SIC_CANALES`.) */\nconst de = (i: readonly number[]): readonly string[] => i.map((k) => SIC_CANALES[k]!.id);\n\n"
    out += "/**\n * The exercises that have phases, in the order of the practice: the example (a structure, not a prescription) and the Mysore\n * standing ones, each handing over to the next. No instructor has reviewed any: their targets are null.\n */\nexport const SIC_EJERCICIOS: readonly EjercicioDato[] = [\n"
    cuenta = []
    for e in orden:
        d = con_fases[e]
        fuente = d.get("source") or {}
        filas = filas_de_ficha(carpeta, e, {f["id"] for f in d["phases"]})
        out += f"  {{\n    id: {j(e)},\n    titulo: {j(d['title'])},\n    estado: {j(d['status'])},\n    linaje: {j(d.get('lineage_profile'))},\n    fuente: {j(fuente.get('primary') if isinstance(fuente, dict) else None)},\n    fases: [\n"
        for f in d["phases"]:
            cs = f.get("active_channels", f.get("channels"))
            desconocidos = [c for c in cs if c not in indice]
            assert not desconocidos, f"{e} {f['id']}: canales que el rig no tiene: {desconocidos}"
            ficha = filas.get(f["id"])
            resto = {
                "contactos": [contacto(c) for c in f["contacts"]],
                "respira": f.get("breath_event", f.get("breath_phase")),
                "meta": ficha[1] if ficha else f.get("qualitative_goal"),
                "evento": ficha[2] if ficha else None,
                "rama": f.get("branch"),
                "avanza": f.get("condition_to_advance", f.get("advance_condition")),
                "objetivos": f["target_by_channel"],
                "revision": f["review_status"],
            }
            out += f"      {{ id: {j(f['id'])}, nombre: {j(ficha[0] if ficha else f['label'])}, canales: de({j([indice[c] for c in cs])}), " + ", ".join(f"{k}: {j(v)}" for k, v in resto.items()) + " },\n"
        out += "    ],\n  },\n"
        cuenta.append(f"{e}: {len(d['phases'])} fases ({len(filas)} con su fila de ficha)")
    out += "];\n"
    with open(os.path.join(RAIZ, "src", "modules", "sic", "data", "sic-datos.ts"), "w", encoding="utf-8") as h:
        h.write(out)
    print(len(canales), "canales;", {k: len(v) for k, v in paginas.items()}, "páginas")
    print("\n".join(cuenta))
