import { describe, expect, it } from "vitest";
import { SIC_CANALES, SIC_CONTRATO, SIC_EJERCICIOS, SIC_FUENTE, SIC_NULO, SIC_PAGINAS } from "../data/sic-datos";
import { CICLO, alGirar, avanzarFase, cambiarPlano, conEvento, ejercicioDe, elegirEjercicio, faseDe, gradosDe, interpretar, irAPagina, mover, nombreCanal, nuevaSesion, paginaDeCanal, paginasDe, pasarPagina, planosDe, respiracion, restablecer, senal, soltar, type SesionSic } from "./sesion";

const SIC_TADASANA = SIC_EJERCICIOS[0]!;
const distintos = (a: SesionSic, b: SesionSic): string[] => SIC_CANALES.map((c) => c.id).filter((id) => JSON.stringify(a.objetivos[id] ?? []) !== JSON.stringify(b.objetivos[id] ?? []));

describe("al girar la pantalla", () => {
  it("sigue en la página que tiene el primer canal de la que miraba, y lo movido se conserva", () => {
    let s = irAPagina(nuevaSesion(), "horizontal", 7);
    s = mover(s, "elbow.L", 0, 1, 0.2);
    const canal = paginasDe("horizontal")[7]!.canales.find((c) => c !== null)!;
    const v = alGirar(s, "horizontal", "vertical");
    expect(paginasDe("vertical")[v.pagina.vertical]!.canales).toContain(canal);
    expect(v.objetivos).toEqual(s.objetivos);
    expect(v.pagina.horizontal).toBe(7);
    expect(v.paso).toBe(s.paso); // (turning the screen is not a step of hers)
    const h = alGirar(v, "vertical", "horizontal");
    expect(paginasDe("horizontal")[h.pagina.horizontal]!.canales).toContain(paginasDe("vertical")[v.pagina.vertical]!.canales.find((c) => c !== null)!);
  });
});

describe("los mandos corporales SIC (cast-love/earth/ice, yoga-SIC: propuesta)", () => {
  it("son los 84 canales del documento, cada uno en una página y solo en una, en las dos pantallas: 8 mandos en horizontal, 6 en vertical", () => {
    expect(SIC_CANALES).toHaveLength(84);
    expect(SIC_FUENTE.canales).toBe(84);
    expect(new Set(SIC_CANALES.map((c) => c.id)).size).toBe(84);
    for (const [o, n, paginas] of [["horizontal", 8, 11], ["vertical", 6, 14]] as const) {
      const ps = paginasDe(o);
      expect(ps).toHaveLength(paginas);
      for (const p of ps) expect(p.canales, p.id).toHaveLength(n);
      const todos = ps.flatMap((p) => p.canales.filter((c): c is string => c !== null));
      expect([...todos].sort()).toEqual(SIC_CANALES.map((c) => c.id).sort());
      for (const c of SIC_CANALES) expect(ps[paginaDeCanal(o, c.id)]!.canales, c.id).toContain(c.id);
    }
    expect(SIC_PAGINAS.horizontal[2]).toMatchObject({ id: "H03", nombre: "Brazo proximal" });
  });

  it("cada canal tiene su nombre para el mando y sus grados: los ejes opuestos de un mismo giro son uno solo", () => {
    expect(nombreCanal("scapula.L")).toBe("Escápula L");
    expect(nombreCanal("digit.R.index.PIP")).toBe("Índice R PIP");
    expect(nombreCanal("toe.L.1.MTP")).toBe("Dedo pie 1 L MTP");
    expect(nombreCanal("breath.thorax.virtual")).toBe("Respiración tórax");
    for (const c of SIC_CANALES) {
      expect(nombreCanal(c.id), c.id).not.toContain(".");
      expect(gradosDe(c.id).length, c.id).toBeGreaterThan(0);
      expect(planosDe(c.id), c.id).toBe(Math.ceil(gradosDe(c.id).length / 2));
    }
    expect(gradosDe("elbow.L")).toEqual(["flexión ↔ extensión", "plano derivado"]);
    expect(gradosDe("forearm.R")).toEqual(["pronación ↔ supinación"]);
    expect(gradosDe("shoulder.L")).toEqual(["flexión", "abducción", "rotación"]);
    expect(gradosDe("ankle.L")[0]).toBe("dorsiflexión ↔ flexión plantar");
  });

  it("un mando mueve su canal y ninguno más (sin macros de postura), poco a poco y hasta su tope", () => {
    expect(SIC_CONTRATO.one_channel_per_pad).toBe(true);
    expect(SIC_CONTRATO.pose_macro).toBe(false);
    const s0 = nuevaSesion();
    expect(distintos(s0, nuevaSesion())).toEqual([]);
    const s1 = mover(s0, "shoulder.L", 1, 0.5, 0.1);
    expect(distintos(s0, s1)).toEqual(["shoulder.L"]);
    // across (x) its second degree, up (y) its first; a tenth of a second is a small step, not a snap
    expect(s1.objetivos["shoulder.L"]![0]).toBeGreaterThan(0);
    expect(s1.objetivos["shoulder.L"]![0]).toBeLessThan(0.2);
    expect(s1.objetivos["shoulder.L"]![1]).toBeCloseTo(2 * s1.objetivos["shoulder.L"]![0]!, 6);
    let s = s1;
    for (let i = 0; i < 400; i++) s = mover(s, "shoulder.L", 1, 1, 0.1);
    expect(s.objetivos["shoulder.L"]!.slice(0, 2)).toEqual([1, 1]);
    // its third degree, on its second plane
    const s2 = mover(cambiarPlano(s, "shoulder.L"), "shoulder.L", 0, -1, 0.1);
    expect(s2.plano["shoulder.L"]).toBe(1);
    expect(s2.objetivos["shoulder.L"]![2]).toBeLessThan(0);
    expect(s2.objetivos["shoulder.L"]!.slice(0, 2)).toEqual([1, 1]);
    expect(cambiarPlano(s2, "shoulder.L").plano["shoulder.L"]).toBe(0);
    expect(() => mover(s0, "no-es-un-canal", 1, 1, 0.1)).toThrow();
  });

  it("al soltar el mando se queda donde llegó, y al cambiar de página se conservan los objetivos", () => {
    expect(SIC_CONTRATO.release_keeps_last_reached_target).toBe(true);
    expect(SIC_CONTRATO.page_change_preserves_targets_and_contacts).toBe(true);
    const s1 = mover(mover(nuevaSesion(), "knee.R", 0, 1, 0.5), "palm.L", 1, 0, 0.5);
    const suelta = soltar(s1, "knee.R");
    expect(suelta.objetivos).toEqual(s1.objetivos);
    let s = suelta;
    for (let i = 0; i < 30; i++) s = pasarPagina(s, i % 2 ? "horizontal" : "vertical", i % 3 ? 1 : -1);
    s = irAPagina(s, "horizontal", 7);
    expect(s.objetivos).toEqual(s1.objetivos);
    expect(s.pagina.horizontal).toBe(7);
    expect(pasarPagina(irAPagina(s, "horizontal", 10), "horizontal", 1).pagina.horizontal).toBe(0);
    expect(pasarPagina(irAPagina(s, "vertical", 0), "vertical", -1).pagina.vertical).toBe(13);
  });

  it("restablecer vuelve un canal, o todos, a como estaba de pie; es lo único que mueve más de uno", () => {
    const s1 = mover(mover(nuevaSesion(), "knee.R", 0, 1, 0.5), "palm.L", 1, 0, 0.5);
    expect(distintos(restablecer(s1, "knee.R"), nuevaSesion())).toEqual(["palm.L"]);
    expect(distintos(restablecer(s1), nuevaSesion())).toEqual([]);
  });

  it("la respiración va sola hasta que ella toma uno de sus canales, y vuelve a ir sola al cancelar", () => {
    expect(SIC_CONTRATO.breathing_on_cancel).toBe("automatic");
    const s0 = nuevaSesion();
    expect(s0.respira).toBe("automatica");
    const a = respiracion(s0, 0);
    const b = respiracion(s0, 2);
    expect(a.torax).not.toBeCloseTo(b.torax, 3);
    for (const v of [a.torax, a.diafragma, a.abdomen, b.torax]) expect(Math.abs(v)).toBeLessThanOrEqual(1);
    const s1 = mover(s0, "breath.abdomen.virtual", 0, 1, 0.5);
    expect(s1.respira).toBe("manual");
    expect(respiracion(s1, 0)).toEqual(respiracion(s1, 2)); // hers: where she left it
    expect(respiracion(s1, 0).abdomen).toBeGreaterThan(0);
    expect(restablecer(s1, "breath.abdomen.virtual").respira).toBe("automatica");
    expect(restablecer(s1).respira).toBe("automatica");
  });

  it("el ejercicio de ejemplo (Tadasana) tiene sus nueve fases con sus canales, y nada se da por encajado: sin objetivos de instructor no se evalúa", () => {
    expect(SIC_TADASANA.id).toBe("YOG-TAD-EXAMPLE-01");
    expect(SIC_NULO).toContain("no equivale a encajado");
    expect(SIC_TADASANA.fases.map((f) => f.id).join("")).toBe("ABCDEFGHI");
    const ids = new Set(SIC_CANALES.map((c) => c.id));
    for (const f of SIC_TADASANA.fases) {
      expect(f.objetivos, f.id).toBeNull();
      for (const c of f.canales) expect(ids.has(c), `${f.id}: ${c}`).toBe(true);
    }
    let s = nuevaSesion();
    expect(s.fase).toBe(0);
    expect(senal(s)).toMatchObject({ fase: "A", movidos: [] });
    expect(senal(s).pendientes).toEqual(SIC_TADASANA.fases[0]!.canales);
    s = mover(s, "ankle.L", 0, 1, 0.3);
    s = mover(s, "jaw", 0, 1, 0.3); // (not of this phase: it moves, and is no part of its signal)
    expect(senal(s).movidos).toEqual(["ankle.L"]);
    expect(senal(s).pendientes).not.toContain("ankle.L");
    const i = interpretar(s);
    expect(i.evaluable).toBe(false);
    expect(i.encajado).toBe(false);
    expect(i.texto).toContain("instructor");
    s = avanzarFase(s, 1);
    expect(s.fase).toBe(1);
    expect(s.objetivos["ankle.L"]![0]).toBeGreaterThan(0); // what she reached stays through the phases
    expect(senal(s).movidos).toEqual([]); // the signal is of what she moves in this phase
    for (let k = 0; k < 20; k++) s = avanzarFase(s, 1);
    expect(s.fase).toBe(8);
    expect(avanzarFase(nuevaSesion(), -1).fase).toBe(0);
    // At an end, the phase she is in keeps what she did in it.
    s = mover(s, SIC_TADASANA.fases[8]!.canales[0]!, 0, 1, 0.2);
    expect(avanzarFase(s, 1)).toBe(s);
    const primera = mover(nuevaSesion(), "ankle.L", 0, 1, 0.2);
    expect(avanzarFase(primera, -1)).toBe(primera);
  });

  it("los ejercicios de pie de Mysore de la carpeta: cada uno con sus fases, sus canales del rig y su fuente; ninguno con objetivos, así que ninguno se evalúa", () => {
    expect(SIC_EJERCICIOS.map((e) => e.id)).toEqual(["YOG-TAD-EXAMPLE-01", "YOG-MYS-SAL-B-01", "YOG-MYS-PAD-01", "YOG-MYS-PADH-01", "YOG-MYS-TRI-01", "YOG-MYS-PAR-TRI-01", "YOG-MYS-PARSV-01", "YOG-MYS-PARSV-REV-01"]);
    expect(SIC_EJERCICIOS.map((e) => e.fases.length)).toEqual([9, 17, 6, 7, 6, 6, 6, 6]);
    const ids = new Set(SIC_CANALES.map((c) => c.id));
    for (const e of SIC_EJERCICIOS) {
      expect(new Set(e.fases.map((f) => f.id)).size, e.id).toBe(e.fases.length);
      for (const f of e.fases) {
        expect(f.objetivos, `${e.id} ${f.id}`).toBeNull();
        expect(f.canales.length, `${e.id} ${f.id}`).toBeGreaterThan(0);
        for (const c of f.canales) expect(ids.has(c), `${e.id} ${f.id}: ${c}`).toBe(true);
        expect(f.nombre.length, `${e.id} ${f.id}`).toBeGreaterThan(0);
      }
      // (Mysore's: a published branch as their source, said as one branch and not as the practice's rule.)
      if (e.id.startsWith("YOG-MYS-")) {
        expect(e.fuente, e.id).toMatch(/^https:\/\//);
        expect(e.linaje, e.id).toContain("Ashtanga Yoga Denver"); // (one published branch, not the practice's rule)
        for (const f of e.fases) expect(f.evento, `${e.id} ${f.id}`).not.toBeNull(); // its sheet's row, in Spanish
      }
      const s = elegirEjercicio(nuevaSesion(), SIC_EJERCICIOS.indexOf(e));
      expect(interpretar(s)).toMatchObject({ evaluable: false, encajado: false });
    }
  });

  it("elegir otro ejercicio empieza por su primera fase y no mueve su cuerpo ni sus páginas (sin encaje de postura); el mismo, no cambia nada", () => {
    let s = mover(nuevaSesion(), "ankle.L", 0, 1, 0.3);
    s = cambiarPlano(irAPagina(avanzarFase(s, 1), "horizontal", 3), "shoulder.L");
    expect(elegirEjercicio(s, 0)).toBe(s);
    const pad = elegirEjercicio(s, 2);
    expect(ejercicioDe(pad).id).toBe("YOG-MYS-PAD-01");
    expect(pad).toMatchObject({ ejercicio: 2, fase: 0, movidos: [], paso: "tarea" });
    expect(faseDe(pad).id).toBe("P0");
    expect(pad.objetivos).toBe(s.objetivos);
    expect(pad.plano).toBe(s.plano);
    expect(pad.pagina).toBe(s.pagina);
    // Its phases are its own: to its last one and no further; its signal, of its channels.
    let fin = pad;
    for (let k = 0; k < 30; k++) fin = avanzarFase(fin, 1);
    expect(fin.fase).toBe(5);
    expect(senal(pad).pendientes).toEqual(SIC_EJERCICIOS[2]!.fases[0]!.canales);
    // Round the list either way.
    expect(elegirEjercicio(s, -1).ejercicio).toBe(SIC_EJERCICIOS.length - 1);
    expect(elegirEjercicio(pad, SIC_EJERCICIOS.length).ejercicio).toBe(0);
  });

  it("el ciclo de aprendizaje: tarea, inspección, preparación, acción, señal, interpretación y restablecimiento, según lo que ella hace", () => {
    expect(CICLO).toEqual(["tarea", "inspección", "preparación", "acción", "señal", "interpretación", "restablecimiento"]);
    let s = nuevaSesion();
    expect(s.paso).toBe("tarea");
    s = conEvento(s, "mira");
    expect(s.paso).toBe("inspección");
    s = pasarPagina(s, "horizontal", 1);
    expect(s.paso).toBe("preparación");
    s = mover(s, "elbow.L", 0, 1, 0.2);
    expect(s.paso).toBe("acción");
    s = soltar(s, "elbow.L");
    expect(s.paso).toBe("señal");
    s = conEvento(s, "revisa");
    expect(s.paso).toBe("interpretación");
    s = restablecer(s);
    expect(s.paso).toBe("restablecimiento");
    expect(avanzarFase(s, 1).paso).toBe("tarea");
  });
});
