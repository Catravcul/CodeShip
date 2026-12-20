import { describe, expect, it } from "vitest";
import { Caminos, type PuntoPlano } from "./caminos";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";

/** Every 0,25 m of a way: the building lets one stand there with the feet at that height (what is walked is what is seen). */
function recorrible(c: Caminos, r: readonly PuntoPlano[]): string | undefined {
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1]!;
    const b = r[i]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.bx - a.bx, b.by - a.by) / 0.25));
    if (Math.abs(b.z - a.z) > 1.2 && Math.hypot(b.bx - a.bx, b.by - a.by) < 0.2) return `salto de ${(b.z - a.z).toFixed(2)} m en (${a.bx.toFixed(1)}, ${a.by.toFixed(1)})`;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const q = { bx: a.bx + (b.bx - a.bx) * t, by: a.by + (b.by - a.by) * t, z: a.z + (b.z - a.z) * t };
      if (!c.pisable(q.bx, q.by, q.z)) return `no se pisa (${q.bx.toFixed(2)}, ${q.by.toFixed(2)}) a ${q.z.toFixed(2)} m`;
    }
  }
  return undefined;
}

for (const [nombre, e] of [["el centro de entrenamiento", EDIFICIO_CENTRO], ["la escuela", EDIFICIO_ESCUELA]] as const) {
  describe(`los caminos de ${nombre}`, () => {
    const c = new Caminos(e);
    it("desde el pie se llega a cada piso por escaleras, rampas y puentes, pisando siempre", () => {
      for (const p of e.plano.pisos) {
        // A free place on the floor (the roof terrace, all plants and its spire, has none: no one goes there).
        const destino = c.plazas(p.id, 1)[0];
        if (!destino) continue;
        const r = c.ruta(c.pie, destino!);
        expect(r, `sin camino a ${p.id}`).toBeDefined();
        expect(recorrible(c, r!), p.id).toBeUndefined();
        // And back down.
        const v = c.ruta(destino!, c.pie);
        expect(v, `sin camino de ${p.id} al pie`).toBeDefined();
        expect(recorrible(c, v!), `${p.id} → pie`).toBeUndefined();
      }
    });
  });
}
