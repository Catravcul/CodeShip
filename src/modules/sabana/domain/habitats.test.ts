// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { ESPECIES, sembrar } from "./flora";
import { leerHorneado } from "./horneado";
import { dondeFuera } from "@modules/polo/domain/hogares";
import { EMPLAZAMIENTOS, ESTACIONES_SABANA } from "../data/sab-map";
import { FAUNA_SAB_MAP, TRATOS_SAB_MAP } from "../data/fauna";
import { ESCALA_FUERA, HABITATS, QUIETA_M, enClaro, habitatDe, juntoAFauna, puedeEstar, sigueQuieta, sitioDe, type Habitat } from "./habitats";
import { KOPJES, altura, enCordillera, hidro, mascaras } from "./relieve";

const H = hidro();
const pend = (x: number, z: number): number => Math.hypot(altura(x + 4, z) - altura(x - 4, z), altura(x, z + 4) - altura(x, z - 4)) / 8;
/** Can its kind be here, in both seasons? */
const puede = (h: Habitat, x: number, z: number): boolean =>
  ESTACIONES_SABANA.every((e) => {
    const s = altura(x, z);
    const w = H.agua(x, z, s, e);
    return puedeEstar(h.especie, { hondo: w === undefined ? undefined : w - s, pend: pend(x, z), claro: enClaro(x, z) });
  });

describe("los hábitats de la sabana nueva", () => {
  it("cada especie de su fauna tiene un hábitat con su código del dossier, y cada hábitat su especie", () => {
    expect(HABITATS.map((h) => h.especie).sort()).toEqual(FAUNA_SAB_MAP.map((f) => f.id).sort());
    expect(new Set(HABITATS.map((h) => h.codigo)).size).toBe(HABITATS.length);
    for (const h of HABITATS) {
      expect(h.codigo, h.especie).toMatch(/^FAU-0\d\d$/);
      expect(TRATOS_SAB_MAP[h.especie], h.especie).toBeDefined();
      expect(habitatDe(h.especie)).toBe(h);
    }
  });

  it("cada hogar está dentro de la barrera y lejos de los edificios-árbol (suelo libre para la fauna)", () => {
    for (const h of HABITATS) {
      expect((h.x / 3350) ** 6 + (h.z / 3350) ** 6, h.especie).toBeLessThan(1);
      for (const e of EMPLAZAMIENTOS) expect(Math.hypot(h.x - e.x, h.z - e.z), `${h.especie} de ${e.id}`).toBeGreaterThan(e.claro + h.areaM + 250);
    }
  });

  it("cada miembro puede estar en su sitio y alrededor de su hogar, en la seca y en las lluvias", () => {
    for (const h of HABITATS) {
      h.miembros.forEach((_, i) => {
        const p = sitioDe(h, i);
        expect(puede(h, p.x, p.z), `${h.especie} ${i}`).toBe(true);
      });
      let bien = 0;
      for (let k = 0; k < 16; k++) if (puede(h, h.x + Math.cos(k * 0.3927) * h.areaM * 0.8, h.z + Math.sin(k * 0.3927) * h.areaM * 0.8)) bien++;
      expect(bien, h.especie).toBeGreaterThanOrEqual(12);
    }
  });

  it("los de agua viven en agua todo el año; el cocodrilo, en la orilla", () => {
    const hipo = habitatDe("hipopotamo")!;
    for (const e of ESTACIONES_SABANA) {
      const s = altura(hipo.x, hipo.z);
      expect(H.agua(hipo.x, hipo.z, s, e)! - s, e.id).toBeGreaterThan(1.5);
    }
    const croc = habitatDe("cocodrilo-nilo")!;
    expect(Math.abs(Math.min(...H.cuerpos.map((c) => H.sdf(c, croc.x, croc.z))))).toBeLessThan(12);
  });

  it("las jirafas viven entre acacias (lo que ramonean)", () => {
    const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
    const a = sembrar(leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer), (x, z, s) => H.agua(x, z, s));
    const acacia = ESPECIES.findIndex((e) => e.id === "acacia");
    const j = habitatDe("jirafa")!;
    let n = 0;
    for (let i = 0; i < a.n; i++) if (a.especie[i] === acacia && Math.hypot(a.x[i]! - j.x, a.z[i]! - j.z) < 150) n++;
    expect(n).toBeGreaterThanOrEqual(30);
  });

  it("el elefante y el búfalo tienen agua cerca (beben cada día)", () => {
    for (const [id, m] of [["elefante-africano", 150], ["bufalo-cafre", 300]] as const) {
      const h = habitatDe(id)!;
      expect(Math.min(...H.cuerpos.filter((c) => !c.estacional || id === "elefante-africano").map((c) => H.sdf(c, h.x, h.z))), id).toBeLessThan(m);
    }
  });

  it("junto a una familia: dentro de su hogar o a menos de la distancia segura de su borde", () => {
    const l = habitatDe("leon")!;
    expect(juntoAFauna(l.x, l.z, 0)).toBe(true);
    expect(juntoAFauna(l.x + l.areaM + l.vistaM - 1, l.z, 0)).toBe(true);
    // The middle of the lake: no one's home.
    expect(juntoAFauna(0, 400, 0)).toBe(false);
  });

  it("junto al padre que anda fuera, esté donde esté de su vuelta", () => {
    const e = habitatDe("elefante-africano")!;
    const toro = e.fuera.find((f) => f.ruta)!;
    const media = toro.ruta!.vueltaMin / 2;
    const aqui = dondeFuera(toro, 0);
    expect(juntoAFauna(aqui.x, aqui.z, 0)).toBe(true);
    // Half a loop later he is at the other side: where he was, no one (unless it is by the family's own home).
    if (Math.hypot(aqui.x - e.x, aqui.z - e.z) > e.areaM + e.vistaM) expect(juntoAFauna(aqui.x, aqui.z, media)).toBe(false);
    const alla = dondeFuera(toro, media);
    expect(juntoAFauna(alla.x, alla.z, media)).toBe(true);
  });

  it("los cazadores no viven junto a sus presas", () => {
    const caza = ["leon", "guepardo", "hiena-manchada", "leopardo-africano", "licaon"];
    const presas = ["nu", "cebra", "gacela-thomson", "bufalo-cafre", "jirafa", "facoquero", "babuino"];
    for (const c of caza) for (const p of presas) expect(Math.hypot(habitatDe(c)!.x - habitatDe(p)!.x, habitatDe(c)!.z - habitatDe(p)!.z), `${c} de ${p}`).toBeGreaterThan(400);
  });

  it("los licaones viven lejos de los leones, que los matan, y de las hienas, que les quitan las presas; el leopardo, lejos de los dos", () => {
    const d = (a: string, b: string): number => Math.hypot(habitatDe(a)!.x - habitatDe(b)!.x, habitatDe(a)!.z - habitatDe(b)!.z);
    for (const c of ["licaon", "leopardo-africano"]) for (const r of ["leon", "hiena-manchada"]) expect(d(c, r), `${c} de ${r}`).toBeGreaterThan(1500);
  });

  it("el Mapa la deja fuera del aviso de toda familia que la avisaría sin más: la que defiende a sus crías y la que no deja que se le acerquen", () => {
    for (const h of HABITATS) {
      const t = TRATOS_SAB_MAP[h.especie]!;
      const conCrias = h.miembros.some((m) => m.escala < 0.5);
      if (!t.motivos.includes("invadido") && !(conCrias && t.motivos.includes("crias"))) continue;
      // The Mapa leaves her `vistaM` from the middle of the home; its members roam up to `areaM` from it.
      expect(h.vistaM - h.areaM, `${h.codigo} ${h.especie}`).toBeGreaterThanOrEqual(t.avisoM * ESCALA_FUERA);
    }
  });

  it("recién llegada por el Mapa y quieta, no la toman en cuenta (las tímidas huirían al llegar: las deja dentro de su distancia de huida); en cuanto da un par de pasos, sí", () => {
    // Why the rule is needed: these are left nearer than they run from.
    const timidas = HABITATS.filter((h) => TRATOS_SAB_MAP[h.especie]!.sinMotivo === "huye" && h.vistaM < TRATOS_SAB_MAP[h.especie]!.avisoM * ESCALA_FUERA).map((h) => h.especie);
    expect(timidas).toEqual(expect.arrayContaining(["nu", "gacela-thomson", "guepardo"]));
    const llegada = { x: 100, z: -40 };
    expect(sigueQuieta(llegada, llegada)).toBe(true);
    expect(sigueQuieta(llegada, { x: 100 + QUIETA_M - 0.1, z: -40 })).toBe(true);
    expect(sigueQuieta(llegada, { x: 100, z: -40 - QUIETA_M - 0.1 })).toBe(false);
    // Not come by the Mapa: no such grace. Nor if she takes off or casts at them from where she stands.
    expect(sigueQuieta(undefined, llegada)).toBe(false);
    expect(sigueQuieta(llegada, { ...llegada, volando: true })).toBe(false);
    expect(sigueQuieta(llegada, { ...llegada, seDefiende: true })).toBe(false);
  });

  it("los licaones viven en lo abierto: llano, seco y casi sin árboles (lámina FAU-021)", () => {
    const h = habitatDe("licaon")!;
    const m = { humedad: 0, dosel: 0, desnudo: 0, roca: 0 };
    let dosel = 0;
    let n = 0;
    for (let a = 0; a < 16; a++)
      for (const r of [0, 60, 120]) {
        const x = h.x + Math.cos((a / 16) * Math.PI * 2) * r;
        const z = h.z + Math.sin((a / 16) * Math.PI * 2) * r;
        const pend = Math.hypot(altura(x + 4, z) - altura(x - 4, z), altura(x, z + 4) - altura(x, z - 4)) / 8;
        expect(pend, `pendiente en ${Math.round(x)}, ${Math.round(z)}`).toBeLessThan(0.15);
        dosel += mascaras(x, z, altura(x, z), pend, m).dosel;
        n++;
      }
    expect(dosel / n).toBeLessThan(0.08);
    expect(enCordillera(h.x, h.z)).toBe(0);
  });

  it("el leopardo y los babuinos viven al pie de un kopje (rocas donde esconderse y donde dormir), cada uno del suyo", () => {
    const pie = (id: string) => KOPJES.filter((k) => Math.abs(Math.hypot(habitatDe(id)!.x - k.x, habitatDe(id)!.z - k.z) - k.r) < 40).map((k) => k.id);
    expect(pie("leopardo-africano")).toHaveLength(1);
    expect(pie("babuino")).toHaveLength(1);
    expect(pie("leopardo-africano")).not.toEqual(pie("babuino"));
    expect(pie("leopardo-africano")).not.toEqual(pie("leon"));
  });

  it("el padre que no vive en casa está donde puede estar; el nómada, en toda su vuelta", () => {
    for (const h of HABITATS)
      for (const f of h.fuera) {
        const n = f.modo === "nomada" ? 48 : 1;
        for (let k = 0; k < n; k++) {
          const p = dondeFuera(f, (k / n) * (f.ruta?.vueltaMin ?? 1));
          expect(puede(h, p.x, p.z), `${h.especie} ${f.rol} ${k}: ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`).toBe(true);
          for (const e of EMPLAZAMIENTOS) expect(Math.hypot(p.x - e.x, p.z - e.z)).toBeGreaterThan(e.claro + 60);
        }
      }
  });
});
