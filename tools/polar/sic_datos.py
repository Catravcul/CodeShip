"""THE SIC BODY CONTROLS' DATA, from Berón's documents (cast-love/earth/ice/Centro-Entrenamiento-Polar/plantillas/yoga-SIC: en
desarrollo, «0.1-propuesta», pending its reach tests), written as they are, without adding to them:

    python3 tools/polar/sic_datos.py <folder with control-pages-SIC.json, plantilla-rig-corporal-SIC.json, YOG-TAD-EXAMPLE-01.json>

→ src/modules/sic/data/sic-datos.ts (the 84 channels and their axes, the pages of both screens, the contract, and the example
exercise with its phases; what the documents leave null stays null: not authored, not evaluable).
"""
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

CABECERA = """// Written by tools/polar/sic_datos.py from cast-love/earth/ice (yoga-SIC): not by hand.
/** A body channel: its id, what it is measured at, its joint, and the axes its document lists for it. */
export interface CanalDato { readonly id: string; readonly referencia: string; readonly articulacion: string; readonly ejes: readonly string[] }
/** A page of pads: its id, its name, and its slots in order (null: an empty slot). */
export interface PaginaDato { readonly id: string; readonly nombre: string; readonly canales: readonly (string | null)[] }
/** A phase of an exercise: its channels, its contacts, what lets it advance; its targets, null while no instructor has authored them. */
export interface FaseDato { readonly id: string; readonly nombre: string; readonly canales: readonly string[]; readonly contactos: readonly string[]; readonly avanza: string; readonly objetivos: null | Readonly<Record<string, unknown>>; readonly revision: string }

"""

if __name__ == "__main__":
    carpeta = sys.argv[1]
    lee = lambda n: json.load(open(os.path.join(carpeta, n), encoding="utf-8"))
    pag, rig, tad = lee("control-pages-SIC.json"), lee("plantilla-rig-corporal-SIC.json"), lee("YOG-TAD-EXAMPLE-01.json")
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(", ", ": "))
    canales = [{"id": c["id"], "referencia": c["landmark"], "articulacion": c["joint"], "ejes": c["axes"]} for c in rig["channels"]]
    paginas = {k: [{"id": p["page_id"], "nombre": p["label"], "canales": p["slots"]} for p in pag["layouts"][e]["pages"]] for k, e in (("horizontal", "landscape"), ("vertical", "portrait"))}
    fases = [{"id": f["id"], "nombre": f["label"], "canales": f["channels"], "contactos": f["contacts"], "avanza": f["advance_condition"], "objetivos": f["target_by_channel"], "revision": f["review_status"]} for f in tad["phases"]]
    out = CABECERA
    out += f"/** Where it comes from, and its state there (en desarrollo: a proposal, not canon). */\nexport const SIC_FUENTE = {j({'esquema': rig['schema_id'], 'version': rig['schema_version'], 'estadoMandos': pag['status'], 'estadoRig': rig['status'], 'canales': pag['channels_total'], 'pendiente': pag['validation_needed']})} as const;\n\n"
    out += f"/** The contract of the controls (control-pages-SIC.json `contract`, plantilla-rig-corporal-SIC.json `control_contract`). */\nexport const SIC_CONTRATO = {j({**pag['contract'], **rig['control_contract']})} as const;\n\n"
    out += "export const SIC_CANALES: readonly CanalDato[] = [\n" + "".join(f"  {j(c)},\n" for c in canales) + "];\n\n"
    out += "export const SIC_PAGINAS: { readonly horizontal: readonly PaginaDato[]; readonly vertical: readonly PaginaDato[] } = {\n" + "".join(f"  {k}: [\n" + "".join(f"    {j(p)},\n" for p in v) + "  ],\n" for k, v in paginas.items()) + "};\n\n"
    out += f"/** The example exercise ({tad['exercise_id']}): a structure, not a prescription; no instructor has reviewed it. */\nexport const SIC_TADASANA: {{ readonly id: string; readonly titulo: string; readonly estado: string; readonly proposito: string; readonly variantes: readonly string[]; readonly nulo: string; readonly revision: Readonly<Record<string, string>>; readonly fases: readonly FaseDato[] }} = {{\n"
    out += f"  id: {j(tad['exercise_id'])},\n  titulo: {j(tad['title'])},\n  estado: {j(tad['status'])},\n  proposito: {j(tad['purpose'])},\n  variantes: {j(tad['variants'])},\n  nulo: {j(tad['null_means'])},\n  revision: {j(tad['review_status'])},\n  fases: [\n" + "".join(f"    {j(f)},\n" for f in fases) + "  ],\n};\n"
    with open(os.path.join(RAIZ, "src", "modules", "sic", "data", "sic-datos.ts"), "w", encoding="utf-8") as h:
        h.write(out)
    print(len(canales), "canales;", {k: len(v) for k, v in paginas.items()}, "páginas;", len(fases), "fases")
