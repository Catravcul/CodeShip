import { describe, expect, it } from "vitest";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { TALLA_HUMANA } from "@modules/magia/domain/talla";
import { FORMA_HUMANA, TALLA_PUESTO } from "../data/maestros";
import { CLASE_ABEJA, FORMA_ABEJA, HECHIZOS_ABEJA, JORNADA_ABEJA, NIVEL_ABEJA, SITIO_ABEJA, TALLA_ABEJA_HUMANA, claseDeAbeja, grimorioDeAbeja, paredDePanal, paredDeNave, flancoDeNube, flancoDeEsfera, puestoDeAbeja, troncoDeReposo, ETAPAS_ABEJA, VIDA_ABEJA, etapaAbeja, tamanoAbeja, tramoAbeja, vivaAbeja, type AbejaMiembro } from "./abeja-miembro";

const nacida: AbejaMiembro = { n: 1, nacido: 3.5 };

describe("la abeja gigante, miembro del santuario (Berón 2026-12-07)", () => {
  it("tiene la vida de una obrera: recién nacida, nodriza, constructora, guardiana y pecoreadora (Seeley 1982)", () => {
    expect(etapaAbeja(nacida, 4).label).toMatch(/Recién nacida/);
    expect(etapaAbeja(nacida, 3.5 + 5).label).toMatch(/Nodriza/);
    expect(etapaAbeja(nacida, 3.5 + 14).label).toMatch(/Constructora/);
    expect(etapaAbeja(nacida, 3.5 + 19).label).toMatch(/Guardiana/);
    expect(etapaAbeja(nacida, 3.5 + 30).label).toMatch(/Pecoreadora/);
    // In order, each later than the last.
    for (let i = 1; i < ETAPAS_ABEJA.length; i++) expect(ETAPAS_ABEJA[i]!.desde).toBeGreaterThan(ETAPAS_ABEJA[i - 1]!.desde);
  });

  it("no crece: un insecto sale de su última muda con su tamaño de adulto", () => {
    expect(tamanoAbeja(nacida, 3.5)).toBe(1);
    expect(tamanoAbeja(nacida, 3.5 + 100)).toBe(1);
  });

  it("vive lo que una obrera de invierno, la larga (unos 140 días), y no las 5 o 6 semanas del verano", () => {
    expect(VIDA_ABEJA).toBeGreaterThanOrEqual(120);
    expect(vivaAbeja(nacida, 3.5 + VIDA_ABEJA - 1)).toBe(true);
    expect(vivaAbeja(nacida, 3.5 + VIDA_ABEJA)).toBe(false);
  });

  it("D34: nace hechicera de nivel 3: su grimorio tiene al nacer los hechizos de los santuarios 1 a 3 del catálogo, enteros (T56, D53: todas sus opciones), sin aprender nada", () => {
    expect(NIVEL_ABEJA).toBe(3);
    const hasta3 = HECHIZOS.filter((h) => (h.santuario ?? 3) <= 3).map((h) => h.id);
    expect(HECHIZOS_ABEJA.map((h) => h.id)).toEqual(hasta3);
    // Del catálogo, sin copias: hoy los 14 (la talla, volar, el cambio de forma, rastrear, el aire, el rumbo, impulso,
    // seis manos, cuidar, nutrir (T82), el elemental, abismo y luz (T105) y la ecovisión (D10).
    for (const id of ["talla", "volar", FORMA_HUMANA.id, "rumbo-de-la-danza", "rastrear", "elemental"]) expect(hasta3, id).toContain(id);
    expect(HECHIZOS_ABEJA.length).toBe(14);
    for (const h of HECHIZOS_ABEJA) expect(HECHIZOS).toContain(h);
    const g = grimorioDeAbeja();
    expect(g.conocidos.map((h) => h.id)).toEqual(hasta3);
    expect(g.magnate).toBe(false);
    // Enteros: el centinela del avispón, el eco de la orca del 1 y el fuego, con sus ids de antes también.
    for (const id of ["rastrear:centinela", "rastrear:eco", "centinela", "rastro", "elemental:fuego", "fuego"]) expect(g.conoce(id), id).toBe(true);
    // Todas las opciones de Rastrear del catálogo (T56 las fundió; T69, D81, añadió las de los maestros del 1).
    expect(g.opcionesConocidas("rastrear")).toHaveLength(HECHIZOS.find((h) => h.id === "rastrear")!.opciones!.length);
    expect(g.lanzar(FORMA_HUMANA.id).ok).toBe(true);
  });

  it("D34: sin lecciones: desde que nace cumple su jornada como un integrante más (dormir, comer, descansar, sus puestos, la clase, vigilar, cargar, bailar)", () => {
    const tareas = new Set(JORNADA_ABEJA.map((t) => t.que));
    for (const q of ["dormir", "comer", "descansar", "puesto", "clase", "vigilar", "cargar", "bailar"] as const) expect(tareas.has(q), q).toBe(true);
    for (const t of JORNADA_ABEJA) expect(t.label, t.que).not.toMatch(/aprende|lecci/i);
    // Los bloques de tareas de los integrantes (domain/roster.ts): 9–11, 12–14 y 15–16, en su puesto; la clase, 16–18.
    expect(tramoAbeja(9.5).que).toBe("puesto");
    expect(tramoAbeja(12.5).que).toBe("puesto");
    expect(tramoAbeja(15.5).que).toBe("puesto");
    expect(tramoAbeja(16.5).que).toBe("clase");
    expect(tramoAbeja(11.5).que).toBe("comer");
    // Bees sleep at night (Kaiser 1988).
    expect(tramoAbeja(23).que).toBe("dormir");
    expect(tramoAbeja(3).que).toBe("dormir");
    expect(tramoAbeja(27).que).toBe("dormir");
  });

  it("en las clases y los pisos, en su forma humana (D34, D41; el hechizo de forma humana de los maestros, D7); fuera de ellos, abeja", () => {
    for (const t of JORNADA_ABEJA) expect(FORMA_ABEJA[t.que], t.que).toBe(SITIO_ABEJA[t.que].donde === "piso" ? "humana" : "abeja");
    expect(FORMA_ABEJA.puesto).toBe("humana");
    expect(FORMA_ABEJA.clase).toBe("humana");
    expect(FORMA_ABEJA.dormir).toBe("abeja");
    expect(FORMA_ABEJA.comer).toBe("abeja");
    expect(FORMA_ABEJA.descansar).toBe("abeja");
    // D41: «la abeja puede tomar los 1,85 de los demás insectos»: la misma talla humana que los maestros, de una constante común.
    expect(TALLA_ABEJA_HUMANA.value).toBe(TALLA_HUMANA.value);
    expect(TALLA_ABEJA_HUMANA.value).toBe(TALLA_PUESTO);
    expect(TALLA_ABEJA_HUMANA.value).toBe(1.85);
    expect(TALLA_ABEJA_HUMANA.reality).toBe("ficcion");
  });

  it("D1: sus puestos rotan: cada bloque de tareas, otro; cada día, otros; en pocos días ha llevado todos los de la nave", () => {
    const posts = [1, 2, 3, 4, 5, 7, 8, 9, 10, 13];
    const dia0 = [9.5, 12.5, 15.5].map((h) => puestoDeAbeja(0, h, posts));
    expect(new Set(dia0).size).toBe(3);
    expect([9.5, 12.5, 15.5].map((h) => puestoDeAbeja(1, h, posts))).not.toEqual(dia0);
    const vistos = new Set<number>();
    for (let d = 0; d < posts.length; d++) for (const h of [9.5, 12.5, 15.5]) vistos.add(puestoDeAbeja(d, h, posts)!);
    expect([...vistos].sort((a, b) => a - b)).toEqual(posts);
    // Fuera de un bloque de tareas, o sin puestos, ninguno.
    expect(puestoDeAbeja(0, 11.5, posts)).toBeUndefined();
    expect(puestoDeAbeja(0, 9.5, [])).toBeUndefined();
  });

  it("en la clase, un día enseña un hechizo del 3 y otro es alumna; enseña todos por turnos", () => {
    expect(claseDeAbeja(0).rol).not.toBe(claseDeAbeja(1).rol);
    const ensenados = new Set<string>();
    for (let d = 0; d < 2 * HECHIZOS_ABEJA.length; d++) {
      const c = claseDeAbeja(d);
      if (c.rol === "ensena") ensenados.add(c.hechizo.id);
    }
    expect(ensenados.size).toBe(HECHIZOS_ABEJA.length);
    expect(CLASE_ABEJA.fuente).toMatch(/D1/);
  });

  it("nunca se posa en el suelo como abeja (D20); sin panal ni troncos (D55, D56) duerme, descansa, come y baila agarrada a la pared de la nave, cabeza arriba; en los pisos va en su forma humana", () => {
    for (const t of JORNADA_ABEJA) {
      const s = SITIO_ABEJA[t.que];
      expect(s.donde, t.que).not.toBe("suelo");
      expect(t.label, t.que).not.toMatch(/en la isla|junto a su posadero de la isla|panal|cedro|raíz|tronco/);
      if (s.donde !== "aire") expect(s.donde, t.que).toMatch(/^(pared|piso)$/);
    }
    expect(SITIO_ABEJA.dormir.donde).toBe("pared");
    // The waggle dance on a vertical surface: its run's angle to the vertical tells the flowers' (von Frisch 1967).
    expect(SITIO_ABEJA.bailar.donde).toBe("pared");
    expect(SITIO_ABEJA.bailar.fuente).toMatch(/von Frisch 1967/);
  });

  it("D55: su sitio en la pared de la nave (una esfera): a la altura dada, en su acimut y al lado las siguientes, mirando hacia dentro, cabeza arriba", () => {
    const nave = { x: 100, y: 5, z: -50, r: 1000 };
    const a = paredDeNave(nave, -90, 60, 120, 1);
    const R = Math.sqrt(1000 * 1000 - 55 * 55);
    // Bee 1 at the azimuth (−90°: −z), on the wall a hand in, her normal level into the hall.
    expect(a.x).toBeCloseTo(100, 6);
    expect(a.z).toBeCloseTo(-50 - (R - 0.3), 6);
    expect(a.y).toBe(60);
    expect(a.nx).toBeCloseTo(0, 9);
    expect(a.nz).toBeCloseTo(1, 9);
    expect(a.superficie).toBe("roca");
    // The next ones beside her, one to each side by turns, `paso` m apart along the wall, at the same height.
    const s = Array.from({ length: 6 }, (_, i) => paredDeNave(nave, -90, 60, 120, i + 1));
    for (const q of s) {
      expect(Math.hypot(q.x - 100, q.z + 50)).toBeCloseTo(R - 0.3, 6);
      expect(q.y).toBe(60);
      expect(q.nx * (100 - q.x) + q.nz * (-50 - q.z)).toBeCloseTo(R - 0.3, 6);
    }
    expect(Math.sign(s[1]!.x - 100)).toBe(-Math.sign(s[2]!.x - 100));
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) expect(Math.hypot(s[i]!.x - s[j]!.x, s[i]!.z - s[j]!.z)).toBeGreaterThan(110);
  });

  it("su tronco: la corteza de pared más cercana al panal (D44: la raíz larga que baja por la pared al lago), mirando a la nave, el abdomen sobre el suelo y la cabeza bajo donde la raíz deja la pared", () => {
    // Two roots down a wall round (0, 0) of radius 1000, at azimuths 0 and 90°; a tree without one.
    const root = (az: number) => ({
      reposo: { y0: 1, y1: 240, nx: -Math.cos(az), nz: -Math.sin(az), at: (y: number) => ({ x: Math.cos(az) * (990 - y * 0.01), z: Math.sin(az) * (990 - y * 0.01) }) },
    });
    const p = troncoDeReposo([root(0), {}, root(Math.PI / 2)], { x: 0, z: 300 }, 0, 86)!;
    // The one at 90° (nearer the comb's face at (0, 300)), facing the hall.
    expect(p.x).toBeCloseTo(0, 6);
    expect(p.nz).toBeCloseTo(-1, 6);
    expect(p.z).toBeCloseTo(990 - p.y * 0.01, 6);
    expect(p.superficie).toBe("tronco");
    expect(p.y - 0.55 * 86).toBeGreaterThan(0);
    expect(p.y).toBeLessThanOrEqual(0.7 * 86 + 1e-9);
    // Never under the root's lowest point nor with her head over where it leaves the wall.
    const low = troncoDeReposo([{ reposo: { ...root(0).reposo, y1: 95 } }], { x: 0, z: 0 }, 0, 86)!;
    expect(low.y + 0.45 * 86).toBeLessThanOrEqual(95 + 1e-9);
    expect(low.y).toBeLessThan(0.7 * 86);
    expect(troncoDeReposo([], { x: 0, z: 0 }, 0, 86)).toBeUndefined();
    expect(troncoDeReposo([{}], { x: 0, z: 0 }, 0, 86)).toBeUndefined();
  });

  it("duerme en la cara de su panal (T25, D3), agarrada a los bordes de las celdas, cabeza arriba: las dos primeras en la cara sur (la de la entrada), a los lados de la celda de cría; las siguientes en la cara norte", () => {
    // A comb at (10, 90, 20), its mouths 92 m out of its midrib, cells 36 m apart.
    const panal = { x: 10, y: 90, z: 20, grosor: 92, paso: 36 };
    const a = paredDePanal(panal, 1);
    const b = paredDePanal(panal, 2);
    const c = paredDePanal(panal, 3);
    // South face (−z), its normal out of the comb; on each side of the brood cell, two cells off (not covering it).
    expect(a.nz).toBeCloseTo(-1, 9);
    expect(a.z).toBeCloseTo(20 - 92, 9);
    expect(b.nz).toBeCloseTo(-1, 9);
    expect(Math.abs(a.x - 10)).toBeCloseTo(72, 9);
    expect(Math.sign(a.x - 10)).toBe(-Math.sign(b.x - 10));
    expect(c.nz).toBeCloseTo(1, 9);
    expect(c.z).toBeCloseTo(20 + 92, 9);
    expect(a.superficie).toBe("panal");
    expect(a.y).toBe(90);
    // No two of the first eight on the same spot.
    const sitios = Array.from({ length: 8 }, (_, i) => paredDePanal(panal, i + 1));
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) expect(Math.hypot(sitios[i]!.x - sitios[j]!.x, sitios[i]!.z - sitios[j]!.z), `${i + 1}/${j + 1}`).toBeGreaterThan(10);
  });
});

describe("D64 (T65): la abeja reposa y duerme agarrada al flanco de su nube, cabeza arriba, nunca en el suelo", () => {
  const nube = { x: 100, z: -50, r: 80 };
  it("la primera, en su azimut, en el flanco de la nube, mirando hacia fuera (su cuerpo fuera de la nube)", () => {
    const a = flancoDeNube(nube, 90, 300, 120, 1);
    expect(a.x).toBeCloseTo(100, 6);
    expect(a.z).toBeCloseTo(-50 + 80, 6);
    expect(a.y).toBe(300);
    expect(a.nx).toBeCloseTo(0, 9);
    expect(a.nz).toBeCloseTo(1, 9);
    expect(a.superficie).toBe("nube");
  });
  it("las siguientes, a un lado y a otro por turnos, a `paso` m por el flanco, cada una mirando hacia fuera", () => {
    const sitios = [1, 2, 3, 4].map((n) => flancoDeNube(nube, 90, 300, 60, n));
    for (const q of sitios) {
      expect(Math.hypot(q.x - nube.x, q.z - nube.z)).toBeCloseTo(80, 6);
      expect(q.nx * (q.x - nube.x) + q.nz * (q.z - nube.z)).toBeCloseTo(80, 6);
    }
    expect(Math.sign(sitios[1]!.x - 100)).toBe(-Math.sign(sitios[2]!.x - 100));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(Math.hypot(sitios[i]!.x - sitios[j]!.x, sitios[i]!.z - sitios[j]!.z)).toBeGreaterThan(55);
  });
  it("cuando una vuelta del flanco está llena, la siguiente va `paso` más abajo: nunca dos demasiado juntas", () => {
    const sitios = Array.from({ length: 20 }, (_, i) => flancoDeNube(nube, 90, 300, 120, i + 1));
    for (let i = 0; i < 20; i++) for (let j = i + 1; j < 20; j++) expect(Math.hypot(sitios[i]!.x - sitios[j]!.x, sitios[i]!.y - sitios[j]!.y, sitios[i]!.z - sitios[j]!.z)).toBeGreaterThan(100);
    expect(Math.min(...sitios.map((q) => q.y))).toBeLessThan(300);
  });
});

describe("D120 (T94): la abeja reposa y duerme agarrada a su esfera blanquecina, cabeza arriba, nunca en el suelo", () => {
  const E = { x: 100, y: 360, z: -50, r: 110 };
  const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  it("la primera, en su azimut y en el ecuador de la esfera, `fuera` m fuera de ella, mirando hacia fuera", () => {
    const a = flancoDeEsfera(E, 90, 120, 1, 8);
    expect(a.x).toBeCloseTo(100, 6);
    expect(a.z).toBeCloseTo(-50 + 118, 6);
    expect(a.y).toBeCloseTo(360, 6);
    expect(a.nz).toBeCloseTo(1, 9);
    expect(a.superficie).toBe("esfera");
  });
  it("las siguientes, por turnos a cada lado y, llena una vuelta, en la de arriba o la de abajo: siempre pegadas a la esfera y a más de un paso", () => {
    const sitios = Array.from({ length: 14 }, (_, i) => flancoDeEsfera(E, 90, 100, i + 1, 8));
    for (const q of sitios) {
      expect(d3(q, E)).toBeCloseTo(118, 0);
      expect(Math.abs(q.y - E.y)).toBeLessThan(E.r * Math.sin(Math.PI / 3) + 1e-6);
      expect(Math.hypot(q.nx, q.nz)).toBeCloseTo(1, 9);
      expect(q.nx * (q.x - E.x) + q.nz * (q.z - E.z)).toBeGreaterThan(0);
    }
    for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) expect(d3(sitios[i]!, sitios[j]!), `${i} ${j}`).toBeGreaterThan(80);
    expect(Math.max(...sitios.map((q) => q.y))).toBeGreaterThan(E.y + 10);
    expect(Math.min(...sitios.map((q) => q.y))).toBeLessThan(E.y - 10);
  });
  it("llena la esfera, la siguiente se agarra a las de antes, un paso más afuera: nunca dos en el mismo sitio", () => {
    const sitios = Array.from({ length: 40 }, (_, i) => flancoDeEsfera(E, 90, 100, i + 1, 8));
    for (let i = 0; i < 40; i++) for (let j = i + 1; j < 40; j++) expect(d3(sitios[i]!, sitios[j]!), `${i} ${j}`).toBeGreaterThan(50);
  });
});
