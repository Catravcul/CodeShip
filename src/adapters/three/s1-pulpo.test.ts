import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildS1Layout } from "@modules/sanctuary-one/data/layout";
import { GLOBE, GLOBE_CELL } from "@modules/sanctuary-one/data/globo";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import { LECCIONES } from "@modules/sanctuary-one/data/pulpo-lecciones";
import { ENVOLTURA } from "@modules/sanctuary-one/domain/pulpo-miembro";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { PULPO, dormidoEnAgua, enroscarse, esqueletoPulpo, posePulpo, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { FiguraMorfologica } from "./morfologia";
import { PulpoVivos } from "./s1-pulpo";

/**
 * T39 (Berón 2026-12-09, D25: «ahora el pulpo tiene partes fuera del agua cuando baja al mar»): the grown octopus, the
 * real figure in the scene, goes up the nozzle to sleep in the globe and down to the sea in the morning with no part of
 * it out of the water; and its body's envelope (domain/pulpo-miembro.ts ENVOLTURA) holds the figure's.
 */
const wet = (v: THREE.Vector3): boolean =>
  v.y <= WATER_Y || GLOBE.layers.some((l) => l.y0 <= v.y && l.y1 > v.y && l.cells.has(`${Math.floor(v.x / GLOBE_CELL)},${Math.floor(v.z / GLOBE_CELL)}`));

/** Its visible vertices (every third), world m. */
function vertices(fig: FiguraMorfologica): THREE.Vector3[] {
  fig.root.updateMatrixWorld(true);
  const out: THREE.Vector3[] = [];
  fig.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    const p = o.geometry.attributes["position"] as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i += 3) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
  });
  return out;
}

describe("el pulpo adulto entra, duerme y sale del globo sin nada fuera del agua (T39, D25)", () => {
  it("su envoltura de pie (de a chorro a dormido enroscado, en cada paso de enroscarse) contiene la figura", () => {
    const fig = new FiguraMorfologica(PULPO);
    fig.root.scale.setScalar(1);
    fig.remodelar(esqueletoPulpo(proporciones(330)));
    for (const t of [0, 0.9, 1.8, 2.7])
      for (const w of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
        fig.aplicar(enroscarse(posePulpo({ brazos: "chorro", t, chorro: 1, respira: 1, onda: 1 }), dormidoEnAgua(t), w));
        for (const v of vertices(fig)) {
          const b = ENVOLTURA.find((q) => v.y >= q.desde && v.y <= q.hasta);
          expect(b, `t ${t} w ${w} y ${v.y.toFixed(2)}`).toBeDefined();
          expect(Math.hypot(v.x, v.z), `t ${t} w ${w} y ${v.y.toFixed(2)}`).toBeLessThanOrEqual(b!.r);
        }
      }
  }, 30_000);

  // K9: the 1's globe is now a sphere the size of the pig's sac (data/globo.ts): the grown octopus (in the 1 no more
  // since T63, its code kept unhooked for the 2) no longer fits in it; this check comes back with its home in the 2.
  it.skip("de noche sube a dormir al globo y por la mañana baja al mar: ni un vértice fuera del agua", () => {
    const L = buildS1Layout(1);
    const root = new THREE.Group();
    const vivos = new PulpoVivos(root, L);
    const now = 400;
    const adulto = { n: 1, nacido: now - 330, lecciones: LECCIONES.map((l) => l.id) };
    let peor = 0;
    let donde = "";
    const mira = (hora: number, seg: number) => {
      for (let s = 0; s < seg; s += 0.1) {
        vivos.update(0.1, s, [adulto], hora, now);
        if (Math.round(s * 10) % 5 !== 0) continue;
        const vs = vertices(vivos.figura(1)!);
        const fuera = vs.filter((v) => !wet(v));
        if (fuera.length > peor) {
          peor = fuera.length;
          const v = fuera[0]!;
          donde = `${hora} h, ${s.toFixed(1)} s: ${v.x.toFixed(0)}, ${v.y.toFixed(0)}, ${v.z.toFixed(0)}`;
        }
      }
    };
    // On watch at 6,5 h; at 21 h it goes up to sleep.
    mira(6.5, 20);
    mira(21, 90);
    const at = vivos.figura(1)!.root.position;
    expect(Math.hypot(at.x - GLOBE.x, at.z - GLOBE.z)).toBeLessThan(2);
    expect(at.y).toBeCloseTo(GLOBE.duermeY, -1);
    // At 6.5 h, on watch: down the nozzle and out to the sea.
    mira(6.5, 90);
    expect(vivos.figura(1)!.root.position.y).toBeLessThan(WATER_Y - ML_ADULTO);
    expect(peor, donde).toBe(0);
  }, 30_000);

  it("espera bajo la boquilla mientras la anaconda tiene la cabeza en el globo (D27)", () => {
    const L = buildS1Layout(1);
    const vivos = new PulpoVivos(new THREE.Group(), L);
    const adulto = { n: 1, nacido: 70, lecciones: LECCIONES.map((l) => l.id) };
    for (let s = 0; s < 20; s += 0.1) vivos.update(0.1, s, [adulto], 6.5, 400, undefined, false);
    for (let s = 0; s < 60; s += 0.1) vivos.update(0.1, s, [adulto], 21, 400, undefined, false);
    const at = vivos.figura(1)!.root.position;
    expect(at.y).toBeLessThan(WATER_Y - ML_ADULTO);
    const visto = vivos.cerca([adulto], 21)[0]!;
    expect(visto.aDormir).toBe(true);
    expect(visto.distancia).toBeLessThan(2);
    for (let s = 0; s < 60; s += 0.1) vivos.update(0.1, s, [adulto], 21, 400, undefined, true);
    expect(vivos.figura(1)!.root.position.y).toBeCloseTo(GLOBE.duermeY, -1);
  });
});
