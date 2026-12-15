import { describe, expect, it, vi } from "vitest";
import { buildLayout } from "../data/layout";
import { MAESTROS, MAESTROS_S2, TALLA_PUESTO, maestrosPlan } from "../data/maestros";
import { RESIDENTES_S2 } from "../data/fondo-marino";
import { AREAS_NAVE, COMEDOR_NAVE } from "../data/areas-nave";
import { BUNK } from "@modules/sanctuary-one/data/models/residencia";
import { TAREA } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { Maestros, perchasDe } from "./maestros";
import { CAMAS_RESIDENCIA, camasEnResidencia, huecosEnArea, libreEnPiso, plazasEnResidencia, sitioEnArea, sitioEnComedor } from "./sitio-aula";
import { ABEJAS_EN_ROTACION, COMENSALES, areaDe } from "./rotacion";
import { JornadaAbeja, areaDeAbeja, camaDeAbeja, comedorDeAbeja, type MundoAbeja } from "./abeja-jornada";

/**
 * T77 (D98, Berón 2026-12-11: «parece que los maestros de sanctuary2 están durmiendo en campos? Deberían usar las camas, y
 * esto va para los maestros de todos los sanctuaries y los animales emblema… deben aprovechar todas las instalaciones»;
 * «me parece que he visto a los maestros haciendo yoga en pisos que no son el de yoga»). En el 2 y el 3 duermen a talla
 * humana en las literas de los aposentos de la Residencia (la cima de Ciencias del santuario 1, en la nave y sobre las
 * nubes), y el yoga solo se hace en la sala de yoga.
 */
vi.setConfig({ testTimeout: 60000 });

const ESCENAS = [
  { nivel: 2 as const, escena: "nave" as const },
  { nivel: 3 as const, escena: "nubes" as const },
];

for (const { nivel, escena } of ESCENAS) {
  const L = buildLayout(1, escena);
  const plan = maestrosPlan(nivel);
  const ids = plan.puestos.map((p) => p.def.id);
  const camas = camasEnResidencia(L);
  const aposentos = L.hollow.s1.instances.filter((i) => i.area === CAMAS_RESIDENCIA.area && i.model.startsWith("res-habitacion"));
  const enLitera = (p: { x: number; y: number; z: number }) =>
    aposentos.some((it) => {
      // Al marco del aposento (su litera: BUNK_AT x −2,6, z 2,3, de 3,6 × 2,1 m).
      const dx = p.x - it.x, dz = p.z - it.z;
      const c = Math.cos(it.rot), s = Math.sin(it.rot);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      return Math.abs(lx + 2.6) <= BUNK.W / 2 && Math.abs(lz - 2.3) <= BUNK.L / 2 && Math.abs(p.y - (it.y + 0.75)) < 0.05;
    });

  describe(`D98 en el santuario ${nivel} (${escena}): cada maestro duerme en su cama de la Residencia`, () => {
    it("hay una cama por maestro (y por abeja hechicera en el 3), en la litera de un aposento, sin repetirse ni ser la tuya", () => {
      const hacen = ids.length + (nivel === 3 ? ABEJAS_EN_ROTACION : 0);
      expect(camas.length).toBeGreaterThanOrEqual(hacen);
      const tuya = L.machines.find((m) => m.id === "residencia-cama")!.seat!;
      for (const c of camas) {
        expect(enLitera(c.spot), JSON.stringify(c.spot)).toBe(true);
        expect(Math.hypot(c.spot.x - tuya.x, c.spot.z - tuya.z)).toBeGreaterThan(0.5);
        expect(c.talla).toBe(TALLA_PUESTO);
        expect(c.via?.length).toBeGreaterThan(0);
      }
      for (let i = 0; i < camas.length; i++) for (let j = i + 1; j < camas.length; j++) expect(Math.hypot(camas[i]!.spot.x - camas[j]!.spot.x, camas[i]!.spot.z - camas[j]!.spot.z, camas[i]!.spot.y - camas[j]!.spot.y)).toBeGreaterThan(0.8);
    });

    it("se llega andando desde el rellano de la cima por el suelo del piso, sin atravesar muebles, hasta el pie de la litera", () => {
      for (const c of camas.slice(0, ids.length)) {
        const v = c.via!;
        for (let k = 1; k < v.length; k++) expect(libreEnPiso(L, v[k - 1]!, v[k]!, TALLA_PUESTO), `${k}`).toBe(true);
      }
    });

    it("de noche (23 h y 3 h) cada maestro duerme en su cama, a talla humana y en su forma humana, no en un rellano ni en una nube", () => {
      for (const hora of [23, 3]) {
        const M = new Maestros(plan, perchasDe(plan), 60);
        M.camaEn = (id) => camas[ids.indexOf(id)];
        for (const h of M.paso(0.1, hora, 0)) {
          const c = camas[ids.indexOf(h.id)]!;
          expect(Math.hypot(h.x - c.spot.x, h.z - c.spot.z, h.y - c.spot.y), h.id).toBeLessThan(1e-6);
          expect(h.tarea, h.id).toBe("dormir");
          expect(h.talla, h.id).toBe(TALLA_PUESTO);
          expect(h.forma, h.id).toBe("humana");
          expect(h.label, h.id).toMatch(/cama/);
          expect(h.label, h.id).not.toMatch(/rellano|nube|rama/);
        }
      }
    });

    it("el yoga solo en la sala de yoga: en ninguna hora de ningún día un maestro hace una postura de yoga fuera de ella", () => {
      const yoga = huecosEnArea(L, "yoga");
      for (const id of ids) { const h = [7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18].find((x) => areaDe(id, x, 0) === "yoga"); if (h !== undefined) expect(sitioEnArea(L, id, "yoga", h, 0), id).toBeDefined(); }
      const vistos = new Set<string>();
      for (let dia = 0; dia < 4; dia++)
        for (let hora = 0; hora < 24; hora += 0.5) {
          const M = new Maestros(plan, perchasDe(plan), 60);
          M.areaEn = (id, a, h, d) => sitioEnArea(L, id, a, h, d);
          M.comedorEn = (id) => sitioEnComedor(L, id);
          M.camaEn = (id) => camas[ids.indexOf(id)];
          for (const h of M.paso(0.1, hora, dia)) {
            if (h.forma !== "humana" || TAREA(h.tarea).categoria !== "yoga") continue;
            vistos.add(h.id);
            expect(yoga.some((s) => Math.hypot(s.spot.x - h.x, s.spot.z - h.z, s.spot.y - h.y) < 1e-6), `${h.id} ${h.tarea} a las ${hora} del día ${dia}: ${h.label}`).toBe(true);
            expect(h.label).toContain(AREAS_NAVE.yoga.nombre);
          }
        }
      // Y sí lo hacen, en su sala.
      expect(vistos.size).toBeGreaterThan(ids.length / 2);
    });
  });
}

describe("D98: el 2 tiene dormitorios y comedor para sus residentes, sus maestros y su emblema", () => {
  it("las literas de la Residencia dan para los 12 residentes, los 14 maestros (el pulpo es uno de ellos) y el emblema (T101: el cangrejo herradura); el comedor también", () => {
    const L = buildLayout(1, "nave");
    const n = RESIDENTES_S2.value + maestrosPlan(2).puestos.length;
    expect(maestrosPlan(2).puestos.length).toBe(MAESTROS_S2.length + 1);
    expect(MAESTROS_S2.map((m) => m.id)).toContain("pulpo");
    expect(plazasEnResidencia(L)).toBeGreaterThanOrEqual(n);
    expect(COMEDOR_NAVE.aforo).toBeGreaterThanOrEqual(n);
    // Los comensales del 3 (sus 17 maestros y las entrenadoras de la isla) y la abeja hechicera caben a la vez.
    expect(COMENSALES.length + 1).toBeLessThanOrEqual(COMEDOR_NAVE.aforo);
    expect(MAESTROS.length).toBeGreaterThanOrEqual(MAESTROS_S2.length);
  });
});

describe("D98: la abeja hechicera (el emblema del 3) duerme en su cama y come en el comedor, en su forma humana", () => {
  const L = buildLayout(1, "nubes");
  const mundo: MundoAbeja = {
    largo: 86, agua: 0, centro: { x: 0, z: 0 },
    panal: () => ({ x: 70, y: 90, z: -90, nx: 0, nz: -1, superficie: "panal" }),
    tronco: () => undefined, techo: () => 900, bocas: [], posts: [], puesto: () => undefined,
    area: (n, a, h, d) => areaDeAbeja(L, n, a, h, d), cama: (n) => camaDeAbeja(L, n), comedor: (n) => comedorDeAbeja(L, n),
  };
  it("su cama es otra que las de los maestros, en una litera; de noche está en ella; a las comidas, sentada a la mesa", () => {
    const c = camaDeAbeja(L, 1)!;
    expect(c).toBeDefined();
    const deMaestros = camasEnResidencia(L).slice(0, MAESTROS.length);
    expect(deMaestros.some((m) => m.spot.x === c.spot.x && m.spot.z === c.spot.z)).toBe(false);
    for (const hora of [23, 2]) {
      const s = new JornadaAbeja(mundo).paso(0.1, { n: 1, nacido: 0 }, hora, 0);
      expect(s.forma).toBe("humana");
      expect(s.tarea).toBe("dormir");
      expect(Math.hypot(s.x - c.spot.x, s.z - c.spot.z)).toBeLessThan(1e-6);
      expect(s.label).toMatch(/cama/);
    }
    const m = comedorDeAbeja(L, 1)!;
    for (const hora of [6.5, 11.5, 19.5]) {
      const s = new JornadaAbeja(mundo).paso(0.1, { n: 1, nacido: 0 }, hora, 0);
      expect(s.forma).toBe("humana");
      expect(s.tarea).toBe("sentado-comer");
      expect(Math.hypot(s.x - m.spot.x, s.z - m.spot.z)).toBeLessThan(1e-6);
      expect(s.label).toMatch(/comedor/);
    }
  });
});

describe("T101 (D130): el emblema del 2, el cangrejo herradura, vive en su forma humana como los maestros (duerme, come, aprende)", () => {
  const L = buildLayout(1, "nave");
  const plan = maestrosPlan(2);
  const ids = plan.puestos.map((p) => p.def.id);
  const camas = camasEnResidencia(L);
  const M = () => {
    const m = new Maestros(plan, perchasDe(plan), 60);
    m.camaEn = (id) => camas[ids.indexOf(id)];
    m.comedorEn = (id) => sitioEnComedor(L, id);
    m.areaEn = (id, a, h, d) => sitioEnArea(L, id, a, h, d);
    return m;
  };
  const suyo = (hora: number, dia = 0) => M().paso(0.1, hora, dia).find((h) => h.id === "limulus")!;
  it("duerme en su cama y come en el comedor en su forma humana; D172: en su tiempo libre deja su forma humana en su aposento y su forma de cangrejo adulto ronda con el kraken", () => {
    expect(suyo(3).tarea).toBe("dormir");
    expect(suyo(11.5).label).toMatch(/comedor/);
    const libre = suyo(20.5);
    expect(libre.label).toMatch(/aposento/);
    expect(libre.label).toMatch(/aprendiz.*kraken/);
    // Its human form is not seen meanwhile (its crab's body is, with the kraken: s2-emblema.ts).
    expect(libre.oculto).toBe(true);
    expect(suyo(19.5).oculto).toBe(false);
    expect(suyo(21.7).oculto).toBe(false);
    for (let h = 0; h < 24; h += 0.5) expect(suyo(h).label, String(h)).toMatch(/emblema del santuario/);
  });
  it("en el aula aprende (no enseña) y nunca guía el yoga", () => {
    for (let dia = 0; dia < 4; dia++)
      for (let h = 7; h < 19; h += 1) {
        const s = suyo(h, dia);
        expect(s.label, `${dia} ${h}`).not.toMatch(/guía el yoga|enseña o aprende/);
      }
  });
});
