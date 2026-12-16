import { describe, expect, it } from "vitest";
import { FLOOR_PLANS, half } from "./floors";
import { largestHole } from "./floors/kit";
import { COMPARTIDOS, HUECOS_PENDIENTES, PENDIENTES, PROMESAS, type Promesa } from "./floors/promesas";
import { TOWERS, type TowerSpec } from "./site";
import { buildTowers } from "./layout";
import { model } from "./catalog";
import { MIN_SCORE, realism } from "./realismo";
import { especsReino } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { columnasLanzacohetes } from "@modules/aerial-sanctuary/data/lanzacohetes";
import { columnasTorre } from "@modules/aerial-sanctuary/data/recepcion-s6";
import { PISOS_ARBOLES_NAVE, buildLayout } from "@modules/aerial-sanctuary/data/layout";

/**
 * LA GUARDA DE LOS PISOS AL DETALLE (Berón 2026-12-16: «¿Tenemos un guarda que se asegure que cada piso/construcción se
 * haga al detalle?»; reglas.md §2.14, guardas.md): todos los pisos de todos los santuarios, cada uno amueblado con lo
 * que su descripción promete (floors/promesas.ts), no con el kit de otro uso, y todo lo suyo real y en el suelo.
 */
type Piso = { readonly edificio: string; readonly torre?: string; readonly name: string; readonly desc: string; readonly furnish?: string };

/** Each group of tree-buildings that is built today, as its specs (the roomy ones of the 1, TOWERS_AMPLIOS, are kept, not built). */
const GRUPOS: readonly { readonly donde: string; readonly specs: readonly TowerSpec[] }[] = [
  { donde: "santuario 1 (y la nave y el reino del 3)", specs: TOWERS },
  { donde: "molinos del reino del 3", specs: especsReino().filter((t) => !TOWERS.some((q) => q.id === t.id)) },
  { donde: "lanzacohetes (39A)", specs: columnasLanzacohetes(500) },
  { donde: "torre de la Starship", specs: columnasTorre(500) },
];
const PISOS: readonly Piso[] = [
  ...GRUPOS.flatMap((g) => g.specs.flatMap((t) => [...t.floors, ...(t.cima ? [t.cima] : [])].map((f) => ({ edificio: t.building, torre: t.id, ...f })))),
  // The hall's trees (level 2): their floors, with their plans (floors/energia.ts).
  ...Object.values(PISOS_ARBOLES_NAVE).flatMap((t) => t.floors.map((name, i) => ({ edificio: t.building, name, desc: t.floorDesc[i] ?? "", ...(t.furnish[i] ? { furnish: t.furnish[i] } : {}) }))),
];
const libre = (f: Piso) => !f.name || /^piso libre/i.test(f.name);
const clave = (f: Piso) => `${f.edificio} · ${f.name}`;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** What a floor's description says, piece by piece: split at , ; : (not a decimal comma), what is in brackets left out. */
const trozos = (desc: string) => desc.replace(/\([^)]*\)/g, " ").split(/[,;:](?!\d)/).map((t) => t.trim()).filter(Boolean);
const piezas = (q: Promesa) => ("piezas" in q ? q.piezas : []);

/** Why a floor is not in detail (empty: it is). */
function faltas(f: Piso): string[] {
  const out: string[] = [];
  const fp = f.furnish ? FLOOR_PLANS.get(f.furnish) : undefined;
  if (!fp) return [`sin plano propio${f.furnish ? ` (${f.furnish} no existe)` : ""}`];
  const ps = PROMESAS[f.name];
  if (!ps) return ["sin sus promesas en floors/promesas.ts"];
  const d = norm(f.desc);
  for (const q of ps) if (!d.includes(norm(q.dice))) out.push(`promete «${q.dice}» y su descripción ya no lo dice`);
  for (const t of trozos(f.desc)) if (!ps.some((q) => norm(t).includes(norm(q.dice)))) out.push(`«${t}» sin su promesa`);
  const count = new Map<string, number>();
  for (const it of [...fp.items, ...(fp.ring ?? [])]) count.set(it.model, (count.get(it.model) ?? 0) + 1);
  for (const q of ps) {
    if (!("piezas" in q)) continue;
    const has = q.piezas.reduce((s, id) => s + (count.get(id) ?? 0), 0);
    if (has < (q.n ?? 1)) out.push(`«${q.dice}»: ${q.piezas.join(" o ")} ×${has} en el plano (pide ${q.n ?? 1})`);
  }
  return out;
}

const USADOS = [...new Set(PISOS.filter((f) => f.furnish && FLOOR_PLANS.has(f.furnish)).map((f) => f.furnish!))];

describe("la guarda de los pisos al detalle (Berón 2026-12-16)", () => {
  it("cada piso de cada santuario tiene su plano y cumple lo que dice su descripción, salvo los pendientes", () => {
    const mal = PISOS.filter((f) => !libre(f) && !(clave(f) in PENDIENTES)).map((f) => ({ k: clave(f), e: faltas(f) })).filter((x) => x.e.length);
    expect(mal.map((x) => `${x.k}: ${x.e.join("; ")}`)).toEqual([]);
  });
  it("ningún piso se amuebla con el kit de otro uso sin decir por qué (COMPARTIDOS)", () => {
    const by = new Map<string, Set<string>>();
    for (const f of PISOS) if (f.furnish) by.set(f.furnish, new Set([...(by.get(f.furnish) ?? []), f.name]));
    const mal = [...by].filter(([, names]) => names.size > 1).filter(([id, names]) => ![...names].every((n) => COMPARTIDOS[id]?.pisos.includes(n)));
    expect(mal.map(([id, names]) => `${id}: ${[...names].join(", ")}`)).toEqual([]);
    for (const [id, c] of Object.entries(COMPARTIDOS)) {
      expect(c.porque.length, id).toBeGreaterThan(12);
      expect(by.get(id)?.size ?? 0, `${id} ya no se comparte: fuera de COMPARTIDOS`).toBeGreaterThan(1);
    }
  });
  it("la lista de pendientes solo baja: el que ya cumple sale de ella, y no entra ninguno nuevo", () => {
    for (const k of Object.keys(PENDIENTES)) {
      const f = PISOS.find((q) => clave(q) === k);
      expect(f, `${k}: ya no existe`).toBeDefined();
      expect(faltas(f!), `${k}: ya cumple, sácalo de PENDIENTES`).not.toEqual([]);
    }
    // 10 el 2026-12-16, vaciada el mismo día: no entra ninguno.
    expect(Object.keys(PENDIENTES).length).toBe(0);
  });
  it("lo prometido está en la escena: cada pieza en su piso tal como se construye", () => {
    const mal: string[] = [];
    for (const g of GRUPOS) {
      const L = buildTowers(g.specs, 1.5);
      for (const a of L.areas) {
        const f = PISOS.find((q) => q.torre === a.link?.tower && q.name === a.label && q.furnish === a.furnish);
        if (!f || !a.furnish || clave(f) in PENDIENTES) continue;
        const here = new Set(L.instances.filter((i) => i.area === a.id || i.area === `${a.id}:anillo`).map((i) => i.model));
        for (const q of PROMESAS[f.name] ?? []) if (piezas(q).length && !piezas(q).some((id) => here.has(id))) mal.push(`${g.donde} · ${a.label}: «${q.dice}» no está en la escena`);
      }
    }
    expect(mal).toEqual([]);
  }, 60000);
  it("y en los árboles de la nave (nivel 2): cada pieza prometida en su piso, del catálogo del 1", () => {
    const L = buildLayout(1, "nave");
    const mal: string[] = [];
    for (const t of Object.values(PISOS_ARBOLES_NAVE))
      t.floors.forEach((name, i) => {
        if (!t.furnish[i]) return;
        const a = L.areas.find((q) => q.label.startsWith(`${name} (${t.building}`));
        if (!a) return void mal.push(`${t.building} · ${name}: sin su área`);
        const here = new Set(L.fixtures.filter((f) => f.area === a.id && f.kind === "modelo-s1").map((f) => f.text));
        for (const q of PROMESAS[name] ?? []) if (piezas(q).length && !piezas(q).some((id) => here.has(id))) mal.push(`${t.building} · ${name}: «${q.dice}» no está en la escena`);
      });
    expect(mal).toEqual([]);
  }, 60000);
  it("todo lo de los pisos de todos los santuarios tiene fuente, etiqueta y sus 80 puntos, sin nada en el aire", () => {
    const ids = [...new Set(USADOS.flatMap((id) => FLOOR_PLANS.get(id)!.items.map((i) => i.model)))];
    const low = ids.map((id) => ({ id, d: model(id), r: realism(model(id)) })).filter(({ d, r }) => r.score < MIN_SCORE || r.floating > 0 || d.source.length < 12 || !["real", "en-desarrollo", "licencia", "ficcion"].includes(d.reality));
    expect(low.map(({ id, r }) => `${id} (${r.score}: ${r.notes.join(", ")})`)).toEqual([]);
  });
  it("regla de distribución en todos los pisos (§2.10): ningún punto a más de 6 m de algo, salvo los huecos pendientes", () => {
    // The crowns are giant floors drawn by their own rules (E7), not by the distribution of a floor.
    const pisos = [...new Set(PISOS.filter((f) => f.furnish && FLOOR_PLANS.has(f.furnish) && !GRUPOS.some((g) => g.specs.some((t) => t.cima?.furnish === f.furnish))).map((f) => f.furnish!))];
    const hueco = (id: string) => largestHole(FLOOR_PLANS.get(id)!, half);
    const mal = pisos.filter((id) => !(id in HUECOS_PENDIENTES)).map((id) => ({ id, h: hueco(id) })).filter(({ h }) => h.r > 6);
    expect(mal.map(({ id, h }) => `${id}: hueco de ${h.r.toFixed(1)} m en (${h.x}, ${h.z})`)).toEqual([]);
    // The pending holes: 10 on 2026-12-16, emptied the same day; none enters.
    expect(Object.keys(HUECOS_PENDIENTES).filter((id) => !pisos.includes(id) || hueco(id).r <= 6)).toEqual([]);
    expect(Object.keys(HUECOS_PENDIENTES).length).toBe(0);
  });
});
