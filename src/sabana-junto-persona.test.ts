import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { PersonasSabana } from "./sabana-personas";
import { Caminos } from "@modules/lengai/domain/caminos";
import { INTERIORES } from "@modules/lengai/domain/interior-edificio";
import { juntoEnInterior, sitioJunto } from "@modules/sabana/domain/junto-persona";
import { EDIFICIOS_JORNADA } from "@modules/sabana/domain/pisos-edificios";

/**
 * «Ir» a cada humano de la sabana, a cada hora y varios días: ella aparece a su lado, de pie en suelo libre de su mismo
 * piso, y de allí se puede ir andando (Berón 2026-12-27). Recorre las plazas de verdad: si un plano reexportado pone un
 * mueble en una, falla aquí.
 */
const HORAS = [3, 7, 9.5, 12, 14, 16.6, 19.5, 22.5];
const DIAS = [0, 1, 2];
const suelos = { centro: 0, escuela: 0, matriz: 0, residencias: 0 };

describe("ir junto a cada humano de la sabana", () => {
  const caminos = new Map(Object.values(EDIFICIOS_JORNADA).map((e) => [e.id, { plano: e.plano, c: new Caminos(e.plano) }]));
  const gente = new PersonasSabana(HORAS[0]!, suelos);
  const cam = new THREE.Vector3(1e6, 0, 0);
  const casos = DIAS.flatMap((dia) =>
    HORAS.map((h) => {
      for (let i = 0; i < 60; i++) gente.frame(1, h, dia, cam, undefined);
      return { dia, h, lista: gente.lista() };
    }),
  );
  it("en su edificio (unido): a su lado, en suelo libre, y con camino hasta la puerta", () => {
    const mal: string[] = [];
    for (const { dia, h, lista } of casos)
      for (const p of lista) {
        const { plano, c } = caminos.get(p.edificio)!;
        const q = sitioJunto(p, (x, z) => {
          const y = plano.piso(x, z, p.y);
          return typeof y === "number" ? y : undefined;
        });
        const y = plano.piso(q.x, q.z, p.y);
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        const quien = `día ${dia}, ${h} h, ${p.nombre} ${p.que} (${p.edificio})`;
        if (typeof y !== "number" || Math.abs(y - p.y) > 0.5) mal.push(`${quien}: suelo ${y}, él a ${p.y}`);
        else if (d > 4 || d < 0.5) mal.push(`${quien}: a ${d.toFixed(1)} m`);
        else if (!c.ruta({ ...plano.aPlano(q.x, q.z), z: y }, c.pie)) mal.push(`${quien}: sin camino a la puerta`);
      }
    expect([...new Set(mal)]).toEqual([]);
  });
  it("en su sala aparte (separado): dentro de ella, a su lado, en suelo libre", () => {
    const mal: string[] = [];
    let n = 0;
    for (const { dia, h, lista } of casos)
      for (const p of lista) {
        const s = juntoEnInterior(p.edificio, p);
        if (!s) continue;
        n++;
        const en = INTERIORES[p.edificio]!;
        const y = en.suelo(s.en.x, -s.en.z, s.en.y);
        const d = Math.hypot(s.en.x - s.el.x, s.en.z - s.el.z);
        const quien = `día ${dia}, ${h} h, ${p.nombre} ${p.que} (${s.sala})`;
        if (en.en(s.en.x, -s.en.z)?.sala.id !== s.sala || y === undefined || Math.abs(y - s.en.y) > 0.5) mal.push(`${quien}: suelo ${y}, él a ${s.en.y}`);
        else if (d > 4 || d < 0.5) mal.push(`${quien}: a ${d.toFixed(1)} m`);
      }
    expect(n).toBeGreaterThan(20);
    expect([...new Set(mal)]).toEqual([]);
  });
  it("a quien va de camino por un edificio dibujado: siempre en suelo que se pisa, en la sala o en la escalera", () => {
    const mal = new Set<string>();
    let n = 0;
    for (const { id, plano } of [...caminos].map(([id, c]) => ({ id, plano: c.plano }))) {
      const andan = new PersonasSabana(16.6, suelos);
      const cerca = new THREE.Vector3(plano.sitio.en.x, 10, plano.sitio.en.z);
      for (const h of [16.6, 19.5, 22.5, 7, 9.5])
        for (let i = 0; i < 80; i++) {
          andan.frame(0.25, h, 0, cerca, id);
          if (i % 4) continue;
          for (const p of andan.lista()) {
            if (p.edificio !== id || !p.que.startsWith("de camino")) continue;
            n++;
            const s = juntoEnInterior(id, p);
            const y = s
              ? INTERIORES[id]!.suelo(s.en.x, -s.en.z, s.en.y)
              : (() => {
                  const q = sitioJunto(p, (x, z) => {
                    const v = plano.piso(x, z, p.y);
                    return typeof v === "number" ? v : undefined;
                  });
                  const v = plano.piso(q.x, q.z, p.y);
                  // (undefined: the plain's own ground, at the building's foot)
                  return v ?? (p.y < 0.5 ? 0 : undefined);
                })();
            if (typeof y !== "number" || Math.abs(y - (s ? s.en.y : p.y)) > 0.6) mal.add(`${id}, ${h} h, ${p.nombre} ${p.que} a ${p.y.toFixed(1)} m${s ? ` (${s.sala})` : ""}: suelo ${y}`);
          }
        }
    }
    expect(n).toBeGreaterThan(100);
    expect([...mal]).toEqual([]);
  });
});
