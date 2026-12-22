import { describe, expect, it } from "vitest";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { WORKDAY } from "@modules/sanctuary-one/domain/motion";
import { Caminos } from "./caminos";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";
import { AREAS_SABANA, VECINOS_MATRIZ, VECINOS_RESIDENCIAS, comedorDe, dormitorioDe, plazaSabana } from "./jornada-sabana";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_RESIDENCIAS } from "./residencias";

const CAMINOS = { centro: new Caminos(EDIFICIO_CENTRO), escuela: new Caminos(EDIFICIO_ESCUELA), residencias: new Caminos(EDIFICIO_RESIDENCIAS), matriz: new Caminos(EDIFICIO_MATRIZ) } as const;

describe("la jornada de los humanos en la sabana (Berón 2026-12-20)", () => {
  it("cada sala tiene sitio para su aforo (1,2 m entre uno y otro) y se llega a cada sitio desde el pie del edificio", () => {
    for (const a of AREAS_SABANA) {
      const c = CAMINOS[a.edificio];
      const ps = c.plazas(a.piso, a.aforo);
      expect(ps.length, `${a.id}: ${ps.length} sitios de ${a.aforo}`).toBe(a.aforo);
      // The first and the last place (the others are on the same floor, in the same ring).
      for (const p of [ps[0]!, ps[ps.length - 1]!]) expect(c.ruta(c.pie, p), `${a.id}: sin camino`).toBeDefined();
    }
  });

  it("cada uno trabaja dentro de su sala, no en el balcón de fuera de su pared (Berón 2026-12-21)", () => {
    // The school's walled rooms and their walls' radius (centro_intelectual.py: the tents' glazing, the domes).
    const PAREDES: Record<string, number> = { quimica: 8.75, fisica: 8.75, biologia: 7.8, biblioteca: 7.9, observatorio: 7.4 };
    for (const a of AREAS_SABANA.filter((x) => x.edificio === "escuela" && PAREDES[x.piso])) {
      const p = EDIFICIO_ESCUELA.plano.pisos.find((q) => q.id === a.piso)!;
      for (const q of CAMINOS.escuela.plazas(a.piso, a.aforo)) expect(Math.hypot(q.bx - p.bx, q.by - p.by), a.id).toBeLessThan(PAREDES[a.piso]! - 0.5);
    }
  });

  it("en las salas de cristal de la Matriz, cada uno está dentro del cristal (no en el balcón)", () => {
    for (const a of AREAS_SABANA.filter((x) => x.edificio === "matriz")) {
      const p = EDIFICIO_MATRIZ.plano.pisos.find((q) => q.id === a.piso)!;
      expect(p.dentro, a.id).toBeDefined();
      for (const q of CAMINOS.matriz.plazas(a.piso, a.aforo)) expect(Math.hypot(q.bx - p.bx, q.by - p.by), a.id).toBeLessThan(p.dentro! - 0.5);
    }
  });

  it("cada humano, cada día y en cada actividad de su día, tiene su sitio, y nadie comparte el mismo", () => {
    for (let dia = 0; dia < 10; dia++)
      for (const [, act] of WORKDAY) {
        const usados = new Set<string>();
        for (const id of STAFF) {
          const p = plazaSabana(id, act, dia);
          expect(p.hueco, `${id} ${act} día ${dia}`).toBeLessThan(p.area.aforo);
          const k = `${p.area.id}:${p.hueco}`;
          expect(usados.has(k), `${id} y otro en ${k} (${act}, día ${dia})`).toBe(false);
          usados.add(k);
        }
      }
  });

  it("entrenan en el centro de entrenamiento y estudian y trabajan en la escuela", () => {
    for (const id of STAFF) {
      expect(plazaSabana(id, "entrenamiento", 3).area.edificio, id).toBe("centro");
      if (id !== "Sadhguru") expect(plazaSabana(id, "tareas", 3).area.edificio, id).toBe("escuela");
    }
  });

  it("viven repartidos entre las Residencias y la Matriz: cada uno con su cama y su silla, y se llega andando a las dos", () => {
    expect(VECINOS_RESIDENCIAS.length + VECINOS_MATRIZ.length).toBe(STAFF.length);
    expect(VECINOS_RESIDENCIAS.length).toBe(24);
    expect(VECINOS_MATRIZ.length).toBe(9);
    const camas = new Set<string>();
    const sillas = new Set<string>();
    for (const id of STAFF) {
      const d = dormitorioDe(id);
      const c = comedorDe(id);
      expect(d.area.edificio, id).toBe(c.area.edificio);
      for (const [p, usados, que] of [[d.puesto, camas, "cama"], [c.puesto, sillas, "silla"]] as const) {
        const k = `${p.piso}:${p.bx},${p.by}`;
        expect(usados.has(k), `${id} comparte ${que} ${k}`).toBe(false);
        usados.add(k);
        const cam = CAMINOS[d.area.edificio];
        expect(cam.ruta(cam.pie, { bx: p.ax, by: p.ay, z: p.z - (que === "cama" ? 0.62 : 0) }), `${id}: sin camino a su ${que}`).toBeDefined();
      }
    }
    // The family sleeps in the same home.
    expect(new Set(["Ducristin", "Gallarle", "Neo"].map((id) => dormitorioDe(id).area.id)).size).toBe(1);
  });
});
