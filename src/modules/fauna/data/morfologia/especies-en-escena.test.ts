import { describe, expect, it } from "vitest";
import { GUARDADAS_POLO_IDS, MORFOLOGIAS, morfologia } from "./index";
import { conductasDe } from "./conductas-catalogo";
import { SPECIES } from "@modules/aerial-sanctuary/data/bioma";
import { REAL_SPECIES } from "@modules/aerial-sanctuary/data/bioma-real";
import { KARAKORUM_SPECIES } from "@modules/aerial-sanctuary/data/bioma-karakorum";
import { CARBON_SPECIES } from "@modules/aerial-sanctuary/data/carbonifero";
import { LAKE_LARVAE, LARVAS_EN_LA_NAVE } from "@modules/aerial-sanctuary/data/larvas-lago";
import { MAESTROS, MAESTROS_S2 } from "@modules/aerial-sanctuary/data/maestros";
import { FAUNA_ABISAL } from "./santuario2";
import { FAUNA_HADAL } from "./santuario2-hadal";
import { ESPECIES_HADAL, FIJOS_HADAL } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { ENCARGADOS } from "@modules/aerial-sanctuary/data/encargados";
import { MODELS } from "@modules/sanctuary-one/data/catalog";
import { SPECIES_MODEL } from "@modules/sanctuary-one/data/site";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { MAESTROS_S1 } from "@modules/sanctuary-one/data/maestros";
import { FAUNA_SELVA } from "@modules/selva/data/mamiraua";
import { FAUNA_POLO } from "@modules/polo/data/hinlopen";
import { FAUNA_LENGAI } from "@modules/lengai/data/lengai";
import { FAUNA_SAB_MAP } from "@modules/sabana/data/fauna";

/**
 * EL CATÁLOGO PROPIO OBLIGATORIO (T38; Berón 2026-12-09, D22: «la anaconda y cada animal que se vaya a agregar debe
 * cumplir con su catálogo propio obligatorio»; reglas.md §1.8). Toda especie que aparece en una escena de los
 * santuarios —sus animales de catálogo (y sus crías), los colosales del globo, los de los icebergs, los poderosos, la
 * fauna de fuera y los insectos de la nave del 3, sus maestros y encargados— tiene su entrada en la librería de
 * morfología y sus conductas en la galería: cinco o más, de cuatro categorías o más, cada una con su fuente (la que
 * comprueba `conductas.test.ts`).
 */

/** Las crías del catálogo del santuario 1 (`models/servicios.ts`, el piso de cría): de qué especie son. */
const CRIA_DE: Readonly<Record<string, string>> = {
  osezno: "oso-polar",
  "cria-foca": "foca-anillada",
  "polluelo-pinguino": "pinguino",
  "cachorro-malamute": "malamute",
};

/**
 * Los colosales del santuario 1, que no son modelos del catálogo: la anaconda del globo (`s1-anaconda.ts`) y, desde T63
 * (D66–D67: el pulpo se fue al santuario 2), el cerdo gigante (`s1-cerdo.ts`) y la gallina, solo la maestra desde T77 (D97: `s1-maestros.ts`). Un colosal
 * nuevo se añade aquí.
 */
const COLOSALES_S1 = ["cerdo", "gallina", "anaconda"];

/** Cada especie que sale en una escena, con dónde sale (para el mensaje). */
function especiesEnEscena(): Map<string, string> {
  const out = new Map<string, string>();
  const add = (id: string, donde: string) => {
    if (!out.has(id)) out.set(id, donde);
  };
  for (const m of MODELS.filter((x) => x.category === "animal" && !GUARDADAS_POLO_IDS.has(x.id))) add(CRIA_DE[m.id] ?? m.id, `santuario 1, catálogo: ${m.id}`);
  for (const id of Object.values(SPECIES_MODEL)) add(id, "santuario 1, fauna (y los icebergs)");
  for (const id of COLOSALES_S1) add(id, "santuario 1, el globo, el mar y la lengua del glaciar");
  for (const p of PODEROSOS) add(p.morf, `santuario 1, poderoso: ${p.id}`);
  // D81: los maestros del 1 (los animales explotados, data/maestros.ts).
  for (const m of MAESTROS_S1) add(m.id, "santuario 1, maestro");
  for (const s of SPECIES.filter((x) => x.kind === "animal")) add(s.id, "santuario 3, la nave");
  for (const s of REAL_SPECIES.filter((x) => x.kind === "animal")) add(s.id, "santuario 3, fuera");
  for (const s of CARBON_SPECIES.filter((x) => x.kind === "animal")) add(s.id, "santuario 3, el Carbonífero");
  if (LARVAS_EN_LA_NAVE) for (const l of LAKE_LARVAE) add(l.id, "santuario 3, el lago");
  for (const m of MAESTROS) add(m.id, "santuario 3, maestro");
  // T64: los maestros del 2 (criaturas acuáticas) y su fauna abisal.
  for (const m of MAESTROS_S2) add(m.id, "santuario 2, maestro");
  for (const id of FAUNA_ABISAL) add(id, "santuario 2, fauna abisal");
  // T96 (D123): la fauna hadal del fondo de la fosa (la escena de la compuerta de arriba).
  for (const e of ESPECIES_HADAL) add(e.id, "santuario 2, fondo de la fosa");
  for (const id of FAUNA_HADAL) add(id, "santuario 2, fondo de la fosa");
  // K10: el bosque fijo del fondo (esponjas, lirios y plumas de mar, corales).
  for (const f of FIJOS_HADAL) add(f.id, "santuario 2, fondo de la fosa (fijo)");
  for (const e of ENCARGADOS) add(e.id, "santuario 3, encargado");
  // T101 (D129, D130): el emblema del 2 (el cangrejo herradura, en el agujero negro y en el fondo de la fosa) y su protector, el kraken.
  for (const id of ["limulus", "kraken"]) add(id, "santuario 2, emblema y protector");
  // T104 (D135): el protector del 3, el dragón, alrededor del reino de las nubes.
  add("dragon", "santuario 3, protector");
  // R5, R9: el guardián del glaciar del 1, el Wendigo (ficción).
  add("wendigo", "santuario 1, héroe (3 m) en el glaciar y el polo");
  // Berón 2026-12-17: la selva amazónica del 1 (la várzea de Mamirauá) y su fauna real.
  for (const f of FAUNA_SELVA) add(f.id, "selva amazónica");
  // Berón 2026-12-17: el polo del 1 (el estrecho de Hinlopen) y su fauna real.
  for (const f of FAUNA_POLO) add(f.id, "polo");
  // Berón 2026-12-17: la sabana recreada del 1 (los kopjes de Gol), una familia por especie.
  for (const f of FAUNA_LENGAI) add(f.id, "sabana recreada");
  // SM4b: la sabana nueva (SAB-MAP-001), con las especies que añade a las de la recreada.
  for (const f of FAUNA_SAB_MAP) add(f.id, "sabana nueva");
  return out;
}

const cumple = (id: string): string[] => {
  const fallos: string[] = [];
  if (!morfologia(id)) fallos.push("no está en la librería de morfología");
  const cs = conductasDe(id);
  if (cs.length < 5) fallos.push(`tiene ${cs.length} conductas (mínimo 5)`);
  const cats = new Set(cs.map((c) => c.categoria)).size;
  if (cats < 4) fallos.push(`de ${cats} categorías (mínimo 4)`);
  return fallos;
};

describe("D22: toda especie que aparece en una escena tiene su catálogo propio", () => {
  it("cada una, con su morfología y cinco conductas o más de cuatro categorías o más", () => {
    const fallos: string[] = [];
    const todas = especiesEnEscena();
    for (const [id, donde] of todas) {
      const f = cumple(id);
      if (f.length) fallos.push(`${id} (${donde}): ${f.join(", ")}`);
    }
    expect(fallos, fallos.join("\n")).toEqual([]);
    // Lo que se mira de verdad: los dos santuarios, sus colosales y sus insectos.
    for (const id of ["anaconda", "cerdo", "gallina", "abeja", "oso-polar", "foca-anillada", "gaviota-marfil", "arao", "beluga", "tortuga", "iguana-marina", "malamute", "boto", "manati-amazonico", "caiman-negro", "jaguar", "uacari-blanco", "capibara", "hoatzin", "pirarucu", "charapa"]) expect(todas.has(id), id).toBe(true);
  });

  it("las hembras con figura propia (las cabras del Karakórum, retiradas de la isla en T81) están en la librería y tienen sus conductas", () => {
    for (const s of KARAKORUM_SPECIES.filter((x) => x.kind === "animal" && x.male !== undefined && x.male !== 1)) {
      const h = `${s.id}-hembra`;
      if (!morfologia(h)) continue;
      expect(conductasDe(h).length, h).toBeGreaterThan(0);
    }
  });

  it("y toda especie de la librería (salvo las fases de los insectos y las hembras) cumple lo mismo: nadie queda a medias", () => {
    const fallos = MORFOLOGIAS.filter((m) => m.plan !== "insecto-fase" && m.plan !== "insecto-humano" && !m.id.endsWith("-hembra"))
      .map((m) => [m.id, cumple(m.id)] as const)
      .filter(([, f]) => f.length)
      .map(([id, f]) => `${id}: ${f.join(", ")}`);
    expect(fallos, fallos.join("\n")).toEqual([]);
  });
});
