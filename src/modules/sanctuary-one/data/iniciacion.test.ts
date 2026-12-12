import { describe, expect, it } from "vitest";
import { CUERPO, ESPERA, INICIACION, PASOS_INICIACION, REPOSO, sitioWorld, type Sitio } from "./iniciacion";
import { MOTIONS, type MotionId } from "./animaciones";
import { model } from "./catalog";
import { TOWERS } from "./site";
import { FLOOR_PLANS } from "./floors";
import { procedureReto } from "../application/challenges";
import { MICROCOSMOS } from "./simulacion";

describe("la iniciación del santuario 1 (Berón 2026-11-29, de Cold Sanctuary)", () => {
  it("el examen de llegada de Cold Sanctuary en retos de equipo, y al final la primera virtualización", () => {
    const ids = INICIACION.map((q) => q.id);
    expect(ids.at(-1)).toBe("ini-aristoteles");
    for (const k of ["ini-recepcion", "ini-biocontrol", "ini-constantes", "ini-auscultacion", "ini-frotis", "ini-ecg", "ini-vacuna", "ini-apto"]) expect(ids).toContain(k);
  });
  it("como en Cold Sanctuary: primer microcosmos, la Magnate a yoga, la República, la Magnate a la cocina, Aristóteles", () => {
    const order = ["ini-apto", "ini-virtualizacion", "ini-magnate-yoga", "ini-yoga", "ini-republica", "ini-magnate-cocina", "ini-cocina", "ini-aristoteles"];
    const ids = INICIACION.map((q) => q.id);
    expect(order.map((id) => ids.indexOf(id))).toEqual([...order.map((id) => ids.indexOf(id))].sort((a, b) => a - b));
    const micros = new Set(MICROCOSMOS.map((m) => m.id));
    for (const q of INICIACION.filter((x) => x.micro)) expect(micros.has(q.micro!), q.micro).toBe(true);
    for (const q of INICIACION.filter((x) => x.magnate)) expect(INICIACION[INICIACION.indexOf(q) + 1]!.furnish).toBe(q.magnate);
  });
  it("cada paso está en un piso que existe, junto a una cosa de ese piso", () => {
    const furnished = new Set(TOWERS.flatMap((t) => t.floors.map((f) => f.furnish)));
    for (const q of INICIACION) {
      expect(furnished.has(q.furnish), q.furnish).toBe(true);
      expect(FLOOR_PLANS.get(q.furnish)!.items.some((i) => i.model === q.model), `${q.id}: ${q.model}`).toBe(true);
    }
  });
  it("cada paso de cada reto tiene su animación para ella y para el médico, del catálogo, y su fuente", () => {
    for (const q of INICIACION.filter((x) => x.reto)) {
      const sr = q.reto!;
      const n = sr.procedure.steps.length;
      expect(PASOS_INICIACION[q.id]!.length, q.id).toBe(n);
      expect(sr.roles[0]!.steps!.length, q.id).toBe(n);
      for (const m of [...PASOS_INICIACION[q.id]!, ...sr.roles[0]!.steps!]) expect(Object.keys(MOTIONS), m).toContain(m);
      expect(sr.procedure.source).toMatch(/Cold Sanctuary/);
      expect(sr.procedure.wrong.length).toBeGreaterThanOrEqual(2);
      expect(procedureReto(sr.procedure).chore.exercises.length).toBe(n);
    }
  });

  // Berón 2026-12-07: «no hay animación por paso, Domenica se estaba sentando del lado opuesto a la silla y parecía
  // sobreponerse en lugar de sentarse encima».
  const retos = INICIACION.filter((x) => x.reto);
  const postura = (m: MotionId) => (MOTIONS[m] as { postura?: "sentada" | "tumbada" }).postura;
  it("cada paso tiene su animación: de un paso al siguiente cambia lo que hace ella o lo que hace el otro", () => {
    for (const q of retos) {
      const hers = PASOS_INICIACION[q.id]!;
      const role = q.reto!.roles[0]!;
      // Before the first step: she rests in her place, he waits.
      let prev = `${q.sitio ? REPOSO[q.sitio.postura] : "respirar"}|${role.motion}`;
      hers.forEach((m, i) => {
        const pair = `${m}|${role.steps![i]}`;
        expect(pair, `${q.id}, paso ${i + 1}`).not.toBe(prev);
        prev = pair;
      });
    }
  });
  it("el otro espera hasta que se resuelve el primer paso; luego hace el suyo", () => {
    for (const q of retos) for (const r of q.reto!.roles) expect(r.motion, q.id).toBe(ESPERA);
  });
  it("en la silla y la camilla, cada paso suyo es de su postura (sentada o tumbada); de pie, ninguno", () => {
    for (const q of retos) {
      const want = q.sitio && q.sitio.postura !== "de-pie" ? q.sitio.postura : undefined;
      for (const m of PASOS_INICIACION[q.id]!) expect(postura(m), `${q.id}: ${m}`).toBe(want);
      if (q.sitio) expect(postura(REPOSO[q.sitio.postura]), q.id).toBe(want);
    }
  });

  /** The thing's boxes (models/kit.ts parts: centre and size), widened `k` on the plan, at the origin unturned. */
  const boxes = (id: string, k: number) => (model(id).parts ?? []).map(([cx, cy, cz, sx, sy, sz]) => ({ x0: (cx - sx / 2) * k, x1: (cx + sx / 2) * k, z0: (cz - sz / 2) * k, z1: (cz + sz / 2) * k, top: cy + sy / 2, cx: cx * k, cz: cz * k }));
  type Box = ReturnType<typeof boxes>[number];
  const inside = (b: Box, x: number, z: number, m = 0) => x > b.x0 + m && x < b.x1 - m && z > b.z0 + m && z < b.z1 - m;
  /** What holds her up at (x, z): the highest box under her there (or under her feet, up to 0,15 m off: the boot wash's brush rows), or the floor. */
  const support = (bs: readonly Box[], x: number, z: number, under: number) => bs.filter((b) => inside(b, x, z, -0.15) && b.top <= under + 0.03).sort((a, b) => b.top - a.top)[0];
  const sitios = INICIACION.filter((q): q is typeof q & { sitio: Sitio } => !!q.sitio);

  it("su sitio queda encima de la cosa, no dentro: sobre el asiento, el colchón o las lamas, a cualquier escala de interiores", () => {
    expect(sitios.length).toBeGreaterThanOrEqual(7);
    for (const k of [1, 1.25, 1.5, 2])
      for (const q of sitios) {
        const s = q.sitio;
        const bs = boxes(q.model, k);
        const p = sitioWorld(s, { x: 0, z: 0, rot: 0, plan: k });
        const under = (s.y ?? 0) + CUERPO[s.postura].debajo;
        const sup = support(bs, p.x, p.z, under);
        const what = `${q.id} a ${k}×`;
        // Resting on what is under her (the floor when nothing), not sunk into it nor in the air…
        expect(under, what).toBeCloseTo(sup?.top ?? 0, 1);
        expect(Math.abs(under - (sup?.top ?? 0)), what).toBeLessThan(0.03);
        // …and nothing of the thing goes through her body where she is.
        for (const b of bs) if (inside(b, p.x, p.z, -0.05) && b !== sup) expect(b.top, `${what}: una pieza le atraviesa la cadera`).toBeLessThan(under + 0.03);
      }
  });

  it("sentada encima: la cadera sobre el asiento, las rodillas fuera de su borde y la espalda hacia el respaldo", () => {
    for (const k of [1, 1.25, 1.5, 2])
      for (const q of sitios.filter((x) => x.sitio.postura === "sentada")) {
        const s = q.sitio;
        const bs = boxes(q.model, k);
        const p = sitioWorld(s, { x: 0, z: 0, rot: 0, plan: k });
        const f = { x: Math.sin(p.yaw), z: Math.cos(p.yaw) };
        const C = CUERPO.sentada;
        const seat = support(bs, p.x, p.z, (s.y ?? 0) + C.debajo)!;
        const what = `${q.id} a ${k}×`;
        expect(inside(seat, p.x - f.x * C.atras, p.z - f.z * C.atras), `${what}: las nalgas en el asiento`).toBe(true);
        expect(inside(seat, p.x + f.x * C.rodillas, p.z + f.z * C.rodillas, 0.06), `${what}: las rodillas pasan el borde`).toBe(false);
        // The chair's back (its tallest piece) is behind her, not in front.
        if (q.model === "hospital-silla-examen") {
          const back = [...bs].sort((a, b) => b.top - a.top)[0]!;
          expect((back.cx - p.x) * f.x + (back.cz - p.z) * f.z, `${what}: el respaldo detrás`).toBeLessThan(0);
        }
      }
  });

  it("tumbada a lo largo de la camilla: la cabeza en la almohada, los hombros antes de ella y los talones sobre el colchón", () => {
    for (const k of [1, 1.25, 1.5, 2])
      for (const q of sitios.filter((x) => x.sitio.postura === "tumbada")) {
        const s = q.sitio;
        const bs = boxes(q.model, k);
        const p = sitioWorld(s, { x: 0, z: 0, rot: 0, plan: k });
        const f = { x: Math.sin(p.yaw), z: Math.cos(p.yaw) };
        const C = CUERPO.tumbada;
        const y = s.y ?? 0;
        const bed = support(bs, p.x, p.z, y + C.debajo)!;
        const at = (d: number) => ({ x: p.x + f.x * d, z: p.z + f.z * d });
        const what = `${q.id} a ${k}×`;
        // Along it: the bed is longer than wide, and she lies along its length.
        const along = bed.z1 - bed.z0 > bed.x1 - bed.x0 ? Math.abs(f.z) : Math.abs(f.x);
        expect(along, `${what}: a lo largo`).toBeCloseTo(1, 5);
        const head = at(-C.cabeza);
        expect(inside(bed, head.x, head.z), `${what}: la cabeza sobre la camilla`).toBe(true);
        const pillow = bs.find((b) => b !== bed && b.top > bed.top && inside(b, head.x, head.z));
        expect(pillow, `${what}: la cabeza en la almohada`).toBeDefined();
        // (Sunk at most 4 cm in it: it is soft.)
        expect(y + C.cabezaDebajo, `${what}: la cabeza encima de la almohada`).toBeGreaterThan(pillow!.top - 0.04);
        const sh = at(-C.hombros);
        expect(inside(pillow!, sh.x, sh.z, 0.02), `${what}: los hombros antes de la almohada`).toBe(false);
        const heels = at(C.talones);
        // At 1× (the real stretcher: its sheet 1,8 m, 0,6 of it under the pillow) her heels just pass its end.
        expect(inside(bed, heels.x, heels.z, -0.2), `${what}: los talones sobre la camilla`).toBe(true);
      }
  });
});

