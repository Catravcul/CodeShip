import { describe, expect, it } from "vitest";
import { FAUNA_POLO } from "../data/hinlopen";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { apartar, capacidad, centroFamilia, criasMedias, dondeFuera, especiesSinHogar, hogaresPolo, LUGARES_DE, rodear } from "./hogares";
import { lugar } from "./hielo";

describe("una familia por animal, cada una en su hogar (Berón 2026-12-17 14:58)", () => {
  it("cada especie del polo tiene exactamente un hogar, con una familia de adulto y crías", () => {
    expect(especiesSinHogar()).toEqual([]);
    expect(hogaresPolo().length).toBe(FAUNA_POLO.length);
    for (const h of hogaresPolo()) {
      expect(h.miembros.length, h.especie).toBeGreaterThanOrEqual(2);
      expect(h.miembros.some((m) => m.escala >= 1), h.especie).toBe(true);
      expect(h.miembros.some((m) => m.escala < 1), h.especie).toBe(true);
      expect(h.fuente.length, h.especie).toBeGreaterThan(20);
    }
  });

  it("un nómada rodea lo que no es mar para él: dentro de un círculo que evitar, sale a su borde por donde iba", () => {
    const evita = [{ x: -50, z: 36, r: 98 }];
    expect(rodear({ x: 200, z: 0 }, evita)).toEqual({ x: 200, z: 0 }); // outside: as it was
    const p = rodear({ x: -50 + 30, z: 36 + 40 }, evita);
    expect(Math.hypot(p.x + 50, p.z - 36)).toBeCloseTo(98, 6);
    expect(Math.atan2(p.z - 36, p.x + 50)).toBeCloseTo(Math.atan2(40, 30), 6); // out the way it was from the middle
    const c = rodear({ x: -50, z: 36 }, evita); // at its very middle: out, anywhere
    expect(Math.hypot(c.x + 50, c.z - 36)).toBeCloseTo(98, 6);
    // The orca fathers' loop crosses the Terreno Polar's colossal's floe: with it to avoid, never inside it.
    const orca = hogaresPolo().find((h) => h.especie === "orca")!.fuera.find((f) => f.modo === "nomada")!;
    let dentro = 0;
    for (let t = 0; t < orca.ruta!.vueltaMin; t += 0.05) {
      const q = dondeFuera(orca, t);
      if (Math.hypot(q.x + 50, q.z - 36) < 97.9) dentro++;
      const r = rodear(q, evita);
      expect(Math.hypot(r.x + 50, r.z - 36)).toBeGreaterThan(97.9);
    }
    expect(dentro).toBeGreaterThan(0);
  });

  it("una familia que nada en círculo lo nada entero fuera de los claros: se aparta lo justo, y si no los toca se queda", () => {
    const claros = [{ x: -250, z: -460, r: 132 }, { x: -50, z: -240, r: 110 }, { x: -280, z: -170, r: 104 }];
    expect(apartar({ x: 400, z: 300 }, 40, claros)).toEqual({ x: 400, z: 300 });
    expect(apartar({ x: 400, z: 300 }, 40, [])).toEqual({ x: 400, z: 300 });
    // a nomad (no circle of his own) where two clearings overlap: out of both, not out of one into the other
    const dos = [{ x: 0, z: 0, r: 100 }, { x: 190, z: 0, r: 100 }];
    for (const p of [{ x: 95, z: 3 }, { x: 92, z: -20 }, { x: 99, z: 0.5 }, { x: 60, z: 10 }]) {
      const c = apartar(p, 0, dos);
      for (const q of dos) expect(Math.hypot(c.x - q.x, c.z - q.z), `${p.x},${p.z}`).toBeGreaterThan(q.r - 0.01);
    }
    expect(apartar({ x: 60, z: 10 }, 0, [dos[0]!])).toEqual(rodear({ x: 60, z: 10 }, [dos[0]!]));
    // one clearing: out by the shortest way
    const uno = apartar({ x: -250 + 100, z: -460 }, 36, claros);
    expect(uno.x).toBeCloseTo(-250 + 168, 6);
    expect(uno.z).toBeCloseTo(-460, 6);
    // the whales' water of the Terreno Polar is between the Maestro's and Cultivo's, which nearly meet: to where their
    // edges cross, on the side that is not in Ciencias's
    for (const p of [{ x: -230, z: -300 }, { x: -239, z: -329 }, { x: -262, z: -320 }]) {
      const c = apartar(p, 36, claros);
      for (const q of claros) expect(Math.hypot(c.x - q.x, c.z - q.z), `${p.x},${p.z} de ${q.x},${q.z}`).toBeGreaterThan(q.r + 36 - 0.01);
      expect(Math.hypot(c.x - p.x, c.z - p.z), `${p.x},${p.z}`).toBeLessThan(130);
    }
  });

  it("cada hogar está dentro de la barrera y en el sitio de su especie", () => {
    const donde: Record<string, string[]> = {
      "oso-polar": ["pedrera"],
      "foca-anillada": ["banquisa"],
      morsa: ["tempano"],
      beluga: ["mar"],
      ballena: ["mar"],
      orca: ["mar"],
      arao: ["acantilado", "pedrera"],
      "gaviota-marfil": ["glaciar"],
      "zorro-artico": ["pedrera"],
      reno: ["playa"],
    };
    for (const h of hogaresPolo()) {
      expect(Math.hypot(h.x, h.z), h.especie).toBeLessThan(LIMITE_POLO.radioCalma);
      expect(donde[h.especie], h.especie).toContain(lugar(h.x, h.z));
    }
  });
});

describe("fase 2: el padre fuera del hogar y el sitio de cada familia (Berón 2026-12-17 15:44)", () => {
  it("cada familia dice dónde está el padre; fuera de casa, cerca o nómada, siempre en sitios de su especie", () => {
    for (const h of hogaresPolo()) {
      expect(h.padre.length, h.especie).toBeGreaterThan(20);
      const enCasa = h.miembros.some((m) => /macho|padre/.test(m.rol));
      // The father is home or away (the humpback: a male apart; never both, never lost).
      expect(enCasa || h.fuera.length > 0, h.especie).toBe(true);
      for (const f of h.fuera) {
        const puntos = f.modo === "cerca" ? [dondeFuera(f, 0)] : Array.from({ length: 60 }, (_, i) => dondeFuera(f, (i / 60) * f.ruta!.vueltaMin));
        const bien = puntos.filter((p) => LUGARES_DE[h.especie]!.includes(lugar(p.x, p.z)) && Math.hypot(p.x, p.z) < LIMITE_POLO.radioCalma);
        expect(bien.length / puntos.length, `${h.especie} ${f.rol}`).toBeGreaterThanOrEqual(0.95);
      }
    }
  });

  it("cada hogar es lo bastante grande para su familia y, si va en manada, para toda la manada", () => {
    for (const h of hogaresPolo()) expect(capacidad(h).caben, `${h.especie}: ${capacidad(h).m2.toFixed(0)} m²`).toBeGreaterThanOrEqual(h.miembros.length * h.manada.familias);
  });
});

describe("manadas y seguridad (Berón 2026-12-17 16:32)", () => {
  it("van en manada las especies que viven en grupo; las solitarias, una familia", () => {
    const de = (e: string) => hogaresPolo().find((h) => h.especie === e)!.manada.familias;
    for (const e of ["morsa", "beluga", "arao", "gaviota-marfil"]) expect(de(e), e).toBeGreaterThan(1);
    for (const e of ["oso-polar", "foca-anillada", "zorro-artico", "reno", "ballena", "orca"]) expect(de(e), e).toBe(1);
    for (const h of hogaresPolo())
      for (let f = 0; f < h.manada.familias; f++) {
        const c = centroFamilia(h, f);
        expect(Math.hypot(c.x - h.x, c.z - h.z), `${h.especie} ${f}`).toBeLessThanOrEqual(h.areaM + 1);
      }
  });

  it("cada hogar tiene alrededor el radio libre que su especie busca para elegirlo", () => {
    const rutas = (e: string) =>
      hogaresPolo()
        .filter((q) => q.especie === e)
        .flatMap((q) => [...(q.especie === e && e !== "oso-polar" ? [{ x: q.x, z: q.z }] : []), ...q.fuera.flatMap((f) => (f.modo === "cerca" ? [dondeFuera(f, 0)] : Array.from({ length: 90 }, (_, i) => dondeFuera(f, (i / 90) * f.ruta!.vueltaMin))))]);
    for (const h of hogaresPolo()) {
      const s = h.seguridad;
      expect(s.motivo.length, h.especie).toBeGreaterThan(20);
      for (let x = -s.m; x <= s.m; x += Math.max(2, s.m / 10))
        for (let z = -s.m; z <= s.m; z += Math.max(2, s.m / 10)) {
          if (x * x + z * z > s.m * s.m) continue;
          expect(s.sinLugares ?? [], `${h.especie}: ${lugar(h.x + x, h.z + z)} a ${Math.hypot(x, z).toFixed(0)} m`).not.toContain(lugar(h.x + x, h.z + z));
        }
      for (const e of s.lejosDe ?? [])
        for (const p of rutas(e)) expect(Math.hypot(p.x - h.x, p.z - h.z), `${h.especie} lejos de ${e}`).toBeGreaterThanOrEqual(s.m);
      if (s.altoMinM !== undefined) expect(h.alto ?? 0, h.especie).toBeGreaterThanOrEqual(s.altoMinM);
    }
  });
});

describe("cada familia con su padre y sus crías (Berón 2026-12-17 21:03)", () => {
  it("en cada hogar hay crías, y cada familia de la manada tiene un padre (en casa o fuera, con su nombre)", () => {
    for (const h of hogaresPolo()) {
      expect(h.miembros.some((m) => m.escala < 1), `${h.especie}: sin crías`).toBe(true);
      const enCasa = h.miembros.filter((m) => /^padre/.test(m.rol)).length * h.manada.familias;
      const fuera = h.fuera.flatMap((f) => [f, ...(f.grupo ?? [])]).filter((m) => /^padre/.test(m.rol)).length;
      expect(enCasa + fuera, `${h.especie}: padres para ${h.manada.familias} familias`).toBeGreaterThanOrEqual(h.manada.familias);
    }
  });
});

describe("cuántas crías (Berón 2026-12-17 21:06: «el número medio redondeado de crías»)", () => {
  it("cada familia tiene las crías de la media redondeada de su especie (más, si acaso, la cría anterior que sigue con la madre)", () => {
    const anterior = /joven|añojo/;
    for (const h of hogaresPolo()) {
      const crias = h.miembros.filter((m) => m.escala < 1 && !anterior.test(m.rol) && !/madre de la cría/.test(m.rol));
      expect(crias.length, h.especie).toBe(criasMedias(h.especie));
    }
  });
});
