import { describe, expect, it } from "vitest";
import { triangulos, type Pieza } from "../../domain/escultura";
import { APOYO_DEINO, ESCULTURA_DEINOTERIO, ESCULTURA_PANGOLIN, ZANCADA_DEINO_L, ZANCADA_PAN_L, marcos, piesDeino, poseDeinoterio, posePangolin } from "./esculturas-sabana";
import { ESCULTURAS_GALERIA } from "./esculturas-tiburones";
import { DEINOTERIO, PANGOLIN } from "./guardianes";
import type { Pose } from "./gestos";
import type { Morfologia, V3 } from "./tipos";

/** B8 (Berón 2026-12-16: «el protector parece raro y flotar y no lo he visto moverse… se debe crear a detalle»). */
const huesos = (p: Pieza): string[] => (p.tipo === "tubo" ? p.anclas.map((a) => a.hueso) : p.tipo === "membrana" ? [...p.borde, ...p.fuga].map((a) => a.hueso) : [p.hueso]);

/** Where a point of a bone is with a pose on (the figure's frame, L): its turns added to the rest, the body moved. */
function en(m: Morfologia, p: Pose, hueso: string, v: V3): [number, number, number] {
  const M = marcos({ ...m, esqueleto: m.esqueleto.map((h) => ({ ...h, reposo: [0, 1, 2].map((k) => h.reposo[k]! + (p.giro[h.id]?.[k] ?? 0)) as unknown as V3 })) });
  const f = M.get(hueso)!;
  const q = [0, 1, 2].map((i) => f.o[i]! + f.r[i * 3]! * v[0] + f.r[i * 3 + 1]! * v[1] + f.r[i * 3 + 2]! * v[2]);
  // The body: pitched (x) then rolled (z), raised.
  const { pitch: a, roll: b, y } = p.cuerpo;
  const [x0, y0, z0] = [q[0]! * Math.cos(b) - q[1]! * Math.sin(b), q[0]! * Math.sin(b) + q[1]! * Math.cos(b), q[2]!];
  return [x0, y0 * Math.cos(a) - z0 * Math.sin(a) + y, y0 * Math.sin(a) + z0 * Math.cos(a)];
}
const fin = (m: Morfologia, id: string): V3 => m.esqueleto.find((h) => h.id === id)!.centro.map((c) => 2 * c) as unknown as V3;

describe("B8: el deinoterio y el pangolín, esculpidos y andando", () => {
  it("cada ancla en un hueso suyo, cada material definido, fuentes reales, ligeros para un móvil, en la galería", () => {
    for (const [E, m, max] of [[ESCULTURA_DEINOTERIO, DEINOTERIO, 16000], [ESCULTURA_PANGOLIN, PANGOLIN, 16000]] as const) {
      const ids = new Set(m.esqueleto.map((h) => h.id));
      for (const p of E.piezas) {
        for (const h of huesos(p)) expect(ids.has(h), `${p.id}: ${h}`).toBe(true);
        expect(E.materiales[p.material], p.id).toBeDefined();
      }
      expect(E.fuentes.some((f) => f.startsWith("real:"))).toBe(true);
      expect(triangulos(E), E.id).toBeLessThanOrEqual(max);
      expect(ESCULTURAS_GALERIA[m.id]).toBe(E);
    }
  });

  it("el deinoterio: colmillos solo abajo, trompa, orejas, cuatro patas con su suela y sus uñas, cola", () => {
    const ids = ESCULTURA_DEINOTERIO.piezas.map((p) => p.id);
    for (const id of ["cuerpo", "craneo", "trompa", "mandibula", "colmillo-izq", "colmillo-der", "oreja-izq", "oreja-der", "brazo-izq", "pierna-der", "cola", "cerdas"]) expect(ids, id).toContain(id);
    // The tusks hang from the lower jaw (none in the upper).
    for (const p of ESCULTURA_DEINOTERIO.piezas.filter((q) => q.id.startsWith("colmillo"))) expect(huesos(p).every((h) => h.startsWith("colmillo-"))).toBe(true);
    expect(DEINOTERIO.esqueleto.find((h) => h.id === "colmillo-0-izq")!.padre).toBe("mandibula");
    expect(ids.filter((i) => i.startsWith("una-")).length).toBe(18);
  });

  it("el deinoterio a su alzada real: ~3,6 m a la cruz de sus 7 m (0,51 L)", () => {
    const c = DEINOTERIO.esqueleto.find((h) => h.id === "columna-0")!;
    expect((c.en[1] + c.tam[1] / 2) * 7).toBeCloseTo(3.6, 0);
  });

  it("anda: cada pie que apoya pisa el suelo que tiene debajo y no resbala; ninguno se hunde", () => {
    for (const suelo of [{}, { "del-izq": 0.012, "tras-der": -0.01, "del-der": 0.004 }] as Record<string, number>[]) {
      const quieto: Record<string, number> = {};
      for (let i = 0; i <= 40; i++) {
        const fase = i / 40;
        const P = poseDeinoterio(fase, i * 0.3, suelo);
        const pies = piesDeino(fase);
        for (const [k, f] of Object.entries(pies)) {
          const l = k.endsWith("izq") ? "izq" : "der";
          const id = k.startsWith("del") ? `mano-${l}` : `pie-${l}`;
          const p = en(DEINOTERIO, P, id, fin(DEINOTERIO, id));
          const g = suelo[k] ?? 0;
          expect(p[1], `${k} ${fase}`).toBeGreaterThan(g - 0.004);
          if (f.apoya && f.q > 0.02 && f.q < 0.98) {
            expect(Math.abs(p[1] - g - 0.026), `${k} ${fase} pisa`).toBeLessThan(0.006);
            // Over the ground it stays put: its place in the figure goes back as the figure goes forward.
            const mundo = p[2] + fase * ZANCADA_DEINO_L;
            const ciclo = Math.floor(fase - (k === "tras-izq" ? 0 : k === "del-izq" ? 0.25 : k === "tras-der" ? 0.5 : 0.75));
            const key = `${k}-${ciclo}`;
            if (quieto[key] === undefined) quieto[key] = mundo;
            expect(Math.abs(mundo - quieto[key]!), `${k} ${fase} resbala`).toBeLessThan(0.006);
          }
        }
      }
    }
    expect(APOYO_DEINO).toBeGreaterThan(0.5);
  });

  it("anda de verdad: las patas, la cabeza, la trompa, las orejas y la cola se mueven con el paso", () => {
    const a = poseDeinoterio(0, 0);
    const b = poseDeinoterio(0.3, 1.2);
    for (const id of ["humero-izq", "femur-v-der", "cuello", "trompa-2", "oreja-izq", "cola-0"]) {
      const d = [0, 1, 2].map((k) => Math.abs((a.giro[id]?.[k] ?? 0) - (b.giro[id]?.[k] ?? 0)));
      expect(Math.max(...d), id).toBeGreaterThan(0.01);
    }
  });

  it("el pangolín: escamas solapadas (cientos, una malla por hueso) en lomo, cola y patas; sin escamas en el vientre", () => {
    const esc = ESCULTURA_PANGOLIN.piezas.filter((p) => p.tipo === "lamina" && p.material === "escamas");
    expect(esc.length).toBeGreaterThan(150);
    for (const p of esc) expect(p.tipo === "lamina" && p.grupo, p.id).toBe("escamas");
    expect(new Set(esc.map((p) => (p.tipo === "lamina" ? p.hueso : ""))).size).toBeLessThan(30);
    // None under the trunk's belly; under the tail, yes.
    const M = marcos(PANGOLIN);
    const abajo = (hb: RegExp, d: number) =>
      esc.filter((p) => p.tipo === "lamina" && hb.test(p.hueso)).filter((p) => {
        if (p.tipo !== "lamina") return false;
        const f = M.get(p.hueso)!;
        const y = f.o[1] + f.r[3]! * p.en[0] + f.r[4]! * p.en[1] + f.r[5]! * p.en[2];
        return y < f.o[1] - d;
      }).length;
    expect(abajo(/^columna-/, 0.06)).toBe(0);
    expect(abajo(/^cola-/, 0.02)).toBeGreaterThan(5);
    expect(esc.some((p) => p.tipo === "lamina" && /^femur|^humero/.test(p.hueso))).toBe(true);
    // Its big digging claws: the middle one the longest.
    expect(ESCULTURA_PANGOLIN.piezas.filter((p) => p.id.startsWith("garra-")).length).toBe(10);
  });

  it("el pangolín anda sobre las patas de atrás: los pies en el suelo, las manos y la cola en el aire", () => {
    for (let i = 0; i <= 20; i++) {
      const P = posePangolin(i / 20, i * 0.1);
      for (const l of ["izq", "der"]) {
        const p = en(PANGOLIN, P, `pie-${l}`, [0, 0, 0]);
        expect(p[1], `talón ${l} ${i}`).toBeGreaterThan(-0.005);
        expect(p[1], `talón ${l} ${i}`).toBeLessThan(0.07);
        expect(en(PANGOLIN, P, `mano-${l}`, fin(PANGOLIN, `mano-${l}`))[1], `mano ${l}`).toBeGreaterThan(0.08);
      }
      for (const c of ["cola-1", "cola-2", "cola-3", "cola-4"]) expect(en(PANGOLIN, P, c, [0, 0, 0])[1], c).toBeGreaterThan(0.03);
      // Its head over the ground, ahead of its hips.
      expect(en(PANGOLIN, P, "craneo", [0, 0, 0])[1]).toBeGreaterThan(0.15);
    }
    // One foot down at every moment.
    for (let i = 0; i < 20; i++) {
      const P = posePangolin(i / 20, 0);
      const ys = ["izq", "der"].map((l) => en(PANGOLIN, P, `pie-${l}`, [0, 0, 0])[1]);
      expect(Math.min(...ys)).toBeLessThan(0.015);
    }
    expect(ZANCADA_PAN_L).toBeGreaterThan(0);
  });
});
