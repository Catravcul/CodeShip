import { describe, expect, it } from "vitest";
import { CULTURES, EGYPT_GODS, GARDINER, GLYPH_PHRASES, MURAL_FRAME, MURAL_PLANETS, MURAL_PLANET_SOURCE, MURAL_SCENES, OLYMPIANS, SANCTUARY_GOAL, SUN_MURAL, SUN_STORIES, type ArtKind } from "./muros-nave";

const kinds = Object.keys(CULTURES) as ArtKind[];

/** D2, D15, D31; D43 (T50) in spheres; D57 (T58) as on the wall, in relief: the planets keep their cultures and the Sun its stories. */
describe("los murales, en relieve en sus esferas (D43, D57): cada planeta con su cultura y el Sol con sus historias", () => {
  it("los ocho planetas en su orden, con su diámetro real", () => {
    expect(MURAL_PLANETS.map((p) => p.id)).toEqual(["mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"]);
  });
  it("el Sol muestra varias historias por fila, como Júpiter (D15): curar, abrir los ojos (otros pueblos, robar), proteger a la mujer y las parábolas", () => {
    const ids = SUN_STORIES.map((s) => s.id);
    expect(ids).toEqual(["betesda", "samaritano", "zaqueo", "adultera", "sembrador"]);
    const bands = new Set(SUN_STORIES.map((s) => s.band));
    expect(bands.size).toBeGreaterThanOrEqual(4);
    // Some band carries two stories, as Jupiter's (two a band); none more.
    const per = [...bands].map((b) => SUN_STORIES.filter((s) => s.band === b).length);
    expect(Math.max(...per)).toBe(2);
    for (const s of SUN_STORIES) {
      expect(s.label, s.id).toBe("ficción");
      expect(s.source, s.id).toMatch(/(Mateo|Marcos|Lucas|Juan) \d+:\d+/);
      expect(s.why.length, s.id).toBeGreaterThan(30);
      expect(s.reference, s.id).toMatch(/dominio público/);
    }
    expect(SUN_STORIES.find((s) => s.id === "betesda")!.title).toMatch(/Cristo/);
    expect(SUN_STORIES.find((s) => s.id === "samaritano")!.source).toMatch(/Lucas 10/);
    expect(SUN_STORIES.find((s) => s.id === "zaqueo")!.source).toMatch(/Lucas 19/);
    expect(SUN_STORIES.find((s) => s.id === "adultera")!.source).toMatch(/Juan 8/);
    expect(SUN_STORIES.find((s) => s.id === "adultera")!.why).toMatch(/Magdalena/);
    expect(SUN_STORIES.find((s) => s.id === "sembrador")!.source).toMatch(/Mateo 13/);
    // The sanctuary's goal, in Berón's words.
    expect(SANCTUARY_GOAL).toMatch(/protejan y cuiden y nutran/);
  });

  it("D31: un mismo color neutro (el del marco de piedra de cada mural), sin el color propio de cada planeta ni la fotosfera del Sol", () => {
    for (const p of MURAL_PLANETS) expect("colour" in p, p.id).toBe(false);
    expect("colour" in SUN_MURAL).toBe(false);
    // Neutral: hardly any hue (its channels within a few points of each other).
    const n = parseInt(MURAL_FRAME.hex.slice(1), 16);
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    expect(Math.max(...rgb) - Math.min(...rgb)).toBeLessThanOrEqual(24);
    expect(MURAL_FRAME.why.length).toBeGreaterThan(20);
  });

  it("todas las escenas, cada una una vez y en un planeta de su cultura; la que más tiene (Egipto), en Júpiter", () => {
    const shown = MURAL_PLANETS.flatMap((p) => p.scenes);
    expect([...shown].sort()).toEqual(MURAL_SCENES.map((s) => s.id).sort());
    for (const p of MURAL_PLANETS) for (const id of p.scenes) expect(MURAL_SCENES.find((s) => s.id === id)!.kind, `${p.id} ${id}`).toBe(p.kind);
    expect(MURAL_PLANETS.find((p) => p.id === "jupiter")!.kind).toBe("egipcio");
    for (const k of kinds) expect(MURAL_PLANETS.some((p) => p.kind === k), k).toBe(true);
    expect(new Set(MURAL_SCENES.map((s) => s.id)).size).toBe(MURAL_SCENES.length);
    for (const s of MURAL_SCENES) expect(s.from.length, s.id).toBeGreaterThan(5);
    for (const k of kinds) expect(CULTURES[k].source.length).toBeGreaterThan(20);
    // Each planet's colour and real diameter (NASA).
    for (const p of MURAL_PLANETS) expect(p.diameter, p.id).toBeGreaterThan(0.3);
    expect(MURAL_PLANET_SOURCE).toMatch(/NASA/);
  });

  it("D57: la composición del mural de la pared (T36–T42): Júpiter, Venus, la Tierra y Marte con dos escenas por banda; Saturno con sus anillos pintados", () => {
    expect(MURAL_PLANETS.filter((p) => p.perBand === 2).map((p) => p.id)).toEqual(["venus", "tierra", "marte", "jupiter"]);
    expect(MURAL_PLANETS.filter((p) => p.ring).map((p) => [p.id, p.ring])).toEqual([["saturno", 1.45]]);
  });
});


describe("Las culturas de los murales y sus escenas (montana-hueca.md)", () => {
  it("Egipto: doce escenas en las bandas de Júpiter, con humanos y dioses con cabeza de animal", () => {
    const eg = MURAL_SCENES.filter((s) => s.kind === "egipcio");
    expect(eg.length).toBeGreaterThanOrEqual(12);
    const gods = new Set(EGYPT_GODS.map((g) => g.id));
    const used = new Set(eg.flatMap((s) => s.figures).filter((f) => gods.has(f)));
    for (const id of ["anubis", "horus", "thot", "sobek", "bastet", "osiris", "isis"]) expect(used, id).toContain(id);
    expect(EGYPT_GODS.filter((g) => g.head !== "humano").length).toBeGreaterThanOrEqual(7);
    for (const s of eg) expect(s.figures.some((f) => ["difunto", "reina", "noble", "faraon", "sacerdote", "esposa"].includes(f)) || s.id === "barca-ra", s.id).toBe(true);
  });

  it("China Song: el rollo de Qingming entero, en su orden, en lugar de la cantería y los tocapus incas (que no eran pinturas)", () => {
    const qm = MURAL_SCENES.filter((s) => s.kind === "song").map((s) => s.id);
    expect(qm).toEqual(["qm-afueras", "qm-rio", "qm-puente", "qm-puerta", "qm-calles", "qm-gentes"]);
    expect(Object.keys(CULTURES)).not.toContain("inca");
    // The scroll's six sections on one planet (the Earth: the life of a city), a band each, in order.
    expect(MURAL_PLANETS.find((p) => p.kind === "song")!.scenes).toEqual(qm);
  });

  it("Grecia: los doce olímpicos en el orden del friso este, cada uno distinto de los demás", () => {
    expect(OLYMPIANS.length).toBe(12);
    const gr = MURAL_SCENES.filter((s) => s.kind === "griego").flatMap((s) => s.figures);
    const ids = OLYMPIANS.map((o) => o.id);
    expect(gr.filter((f) => ids.includes(f))).toEqual(["hermes", "dioniso", "demeter", "ares", "hera", "zeus", "atenea", "hefesto", "poseidon", "apolo", "artemisa", "afrodita"]);
    const look = (o: (typeof OLYMPIANS)[number]) => `${o.seat}|${o.beard}|${o.hair}|${o.dress}|${o.attribute}`;
    expect(new Set(OLYMPIANS.map(look)).size).toBe(12);
    expect(OLYMPIANS.find((o) => o.id === "zeus")!.seat).toBe("trono");
  });

  it("los jeroglíficos: signos de la lista de Gardiner, una sola vez en ella", () => {
    const codes = GARDINER.map((g) => g.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const p of GLYPH_PHRASES) for (const s of p.signs) expect(codes, `${p.id} ${s}`).toContain(s);
    for (const c of codes) expect(c).toMatch(/^(Aa|[A-IK-Z])\d+[A-Z]?$/);
  });


});
