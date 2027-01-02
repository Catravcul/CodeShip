import { describe, expect, it } from "vitest";
import { companerosDe, jornadaDelDia, partesIguales, plazaDe, type ModeloJornada } from "./domain/reparto";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { MAESTROS_S1 } from "@modules/sanctuary-one/data/maestros";
import { JORNADA_S1_ENTRENO, JORNADA_S1_TAREAS } from "@modules/sanctuary-one/data/jornada";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "@modules/aerial-sanctuary/data/maestros";
import { TRAINERS } from "@modules/aerial-sanctuary/data/trainers";
import { PERSONAL_PN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { JORNADA_SABANA_ENTRENO, JORNADA_SABANA_LIBRE, JORNADA_SABANA_TAREAS } from "@modules/lengai/domain/jornada-sabana";
import { ABEJAS_EN_ROTACION, JORNADA_S2, JORNADA_S3, idAbeja } from "@modules/aerial-sanctuary/application/rotacion";

/**
 * D148 (T112): LA JORNADA DIARIA ALEATORIA DE TODOS LOS SANTUARIOS. El censo de cada santuario sale de sus listas de
 * miembros (el personal, los maestros, las entrenadoras, el personal de la planta y la forma humana del emblema): si se
 * añade un miembro y no entra en el modelo de su santuario, esta prueba falla. Fuera del reparto, solo lo que aquí se dice
 * y por qué.
 */
const CENSO: readonly { readonly santuario: number; readonly modelos: readonly ModeloJornada[]; readonly censo: readonly string[]; readonly fuera: Readonly<Record<string, string>> }[] = [
  {
    santuario: 1,
    modelos: [JORNADA_S1_ENTRENO, JORNADA_S1_TAREAS],
    censo: [...STAFF, ...MAESTROS_S1.map((m) => m.id)],
    // Los cerdos (el emblema del 1, en su forma humana) nacen en el globo y llevan su propia jornada (data/jornada.ts cerdoPlaces).
    fuera: {},
  },
  // Los humanos del 1 en la sabana recreada (Berón 2026-12-20): entrenan en su centro y trabajan en su escuela.
  { santuario: 1, modelos: [JORNADA_SABANA_ENTRENO, JORNADA_SABANA_TAREAS, JORNADA_SABANA_LIBRE], censo: [...STAFF], fuera: {} },
  { santuario: 2, modelos: [JORNADA_S2], censo: [...MAESTROS_S2.map((m) => m.id), EMBLEMA_S2.id, ...PERSONAL_PN.quienes], fuera: {} },
  {
    santuario: 3,
    modelos: [JORNADA_S3],
    censo: [...MAESTROS.map((m) => m.id), ...TRAINERS.map((t) => t.id), ...Array.from({ length: ABEJAS_EN_ROTACION }, (_, i) => idAbeja(i + 1))],
    // Las entrenadoras del glaciar viven y entrenan en su campamento, lejos de la nave (data/trainers.ts base «glaciar»).
    fuera: Object.fromEntries(TRAINERS.filter((t) => t.base === "glaciar").map((t) => [t.id, "vive en el campamento del glaciar"])),
  },
];
const DIAS = 30;

describe("D148: la jornada diaria aleatoria, en todos los santuarios", () => {
  for (const S of CENSO) {
    describe(`santuario ${S.santuario}`, () => {
      it("cada miembro de su censo entra en su modelo (o está fuera por una razón dicha), sin repetir", () => {
        for (const m of S.modelos) {
          const ids = m.miembros.map((q) => q.id);
          expect(new Set(ids).size, m.semilla).toBe(ids.length);
          for (const id of S.censo) if (!S.fuera[id]) expect(ids, `${id} no tiene jornada en ${m.semilla}`).toContain(id);
          for (const id of ids) expect(S.censo, `${id} no está en el censo`).toContain(id);
        }
      });

      it("cada día, en cada bloque, cada uno en un sitio y solo uno; ningún área por encima de su aforo ni dos en el mismo hueco", () => {
        for (const m of S.modelos)
          for (let d = 0; d < DIAS; d++)
            for (const b of m.bloques) {
              const r = jornadaDelDia(m, d).get(b)!;
              for (const q of m.miembros) expect(r.get(q.id), `${q.id} el día ${d}, bloque ${b}`).toBeDefined();
              for (const a of m.areas) {
                const en = [...r.values()].filter((p) => p.area === a.id);
                expect(en.length, `${a.id} el día ${d}`).toBeLessThanOrEqual(a.aforo);
                const hs = en.map((p) => p.hueco).filter((h) => h >= 0);
                expect(new Set(hs).size).toBe(hs.length);
              }
            }
      });

      it("las áreas se llenan repartidas: ninguna vacía mientras haya gente suelta para ella, ninguna con más de la mitad", () => {
        for (const m of S.modelos)
          for (let d = 0; d < DIAS; d++)
            for (const b of m.bloques) {
              const r = [...jornadaDelDia(m, d).get(b)!.values()];
              const sueltos = r.filter((p) => !p.fijo);
              const libres = m.areas.filter((a) => !a.soloFijo);
              if (sueltos.length < 2 * libres.length) continue;
              for (const a of libres) {
                const n = r.filter((p) => p.area === a.id).length;
                expect(n, `${m.semilla} ${a.id} el día ${d}, bloque ${b}`).toBeGreaterThan(0);
                expect(n).toBeLessThanOrEqual(Math.ceil(sueltos.length / 2));
              }
            }
      });

      it("T120: equilibradas: ningún área pasa de su parte igual (sin pasar de los aforos) más dos", () => {
        for (const m of S.modelos)
          for (let d = 0; d < DIAS; d++)
            for (const b of m.bloques) {
              const r = [...jornadaDelDia(m, d).get(b)!.values()];
              const libres = m.areas.filter((a) => !a.soloFijo);
              const sueltos = r.filter((p) => !p.fijo).length;
              const parte = partesIguales(libres.map((a) => a.aforo), sueltos);
              libres.forEach((a, i) => {
                const n = r.filter((p) => p.area === a.id && !p.fijo).length;
                expect(n, `${m.semilla} ${a.id} el día ${d}, bloque ${b}`).toBeLessThanOrEqual(Math.ceil(parte[i]!) + 2);
              });
            }
      });

      if (S.santuario === 2)
        it("T120: en el 2, la calistenia a las 9 ya no se llena (de 6 de 15 a 5 como mucho)", () => {
          for (let d = 0; d < DIAS; d++) {
            const r = [...jornadaDelDia(JORNADA_S2, d).get(9)!.values()];
            expect(r.filter((p) => p.area === "calistenia").length, `día ${d}`).toBeLessThanOrEqual(5);
          }
        });

      it("los mezcla: los compañeros cambian de un día a otro y nadie va siempre con los mismos", () => {
        for (const m of S.modelos) {
          const b = m.bloques[Math.min(1, m.bloques.length - 1)]!;
          const sueltos = m.miembros.filter((q) => !q.fijo || [...Array(DIAS).keys()].some((d) => q.fijo!(b, d) === undefined));
          for (const q of sueltos) {
            const dias = [...Array(DIAS).keys()].filter((d) => !plazaDe(m, q.id, b, d)!.fijo);
            const vistos = new Set(dias.map((d) => companerosDe(m, q.id, b, d).join()));
            expect(vistos.size, `${m.semilla}: ${q.id} siempre con los mismos`).toBeGreaterThan(1);
          }
          // Ninguna pareja de sueltos va junta todos los días.
          for (const x of sueltos)
            for (const y of sueltos) {
              if (x.id >= y.id) continue;
              const dias = [...Array(DIAS).keys()].filter((d) => !plazaDe(m, x.id, b, d)!.fijo && !plazaDe(m, y.id, b, d)!.fijo);
              if (dias.length < 5) continue;
              const juntos = dias.filter((d) => plazaDe(m, x.id, b, d)!.area === plazaDe(m, y.id, b, d)!.area).length;
              expect(juntos, `${m.semilla}: ${x.id} y ${y.id}`).toBeLessThan(dias.length);
            }
        }
      });
    });
  }
});
