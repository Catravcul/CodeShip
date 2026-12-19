import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { GLOBE, GLOBE_CELL } from "@modules/sanctuary-one/data/globo";
import { LOBES, RECORRIDO_ANACONDA, TOWERS, WATER_Y, lobeRadius } from "@modules/sanctuary-one/data/site";
import { BAILE_ANACONDA, LOMO } from "@modules/sanctuary-one/domain/anaconda";
import { MACIZO, alturaMacizo } from "@modules/sanctuary-one/data/macizo";
import { AnacondaVista, CANAL } from "./s1-anaconda";

/**
 * T40 (Berón 2026-12-09, D28–D30): the anaconda in the scene, her real figure: her head level in the globe (never up),
 * never in it with an egg there, asleep with her head on the island's shore, her body under the water but for the top of
 * her back, which is floor.
 */
const wet = (v: THREE.Vector3): boolean =>
  v.y <= WATER_Y || GLOBE.layers.some((l) => l.y0 <= v.y && l.y1 > v.y && l.cells.has(`${Math.floor(v.x / GLOBE_CELL)},${Math.floor(v.z / GLOBE_CELL)}`));

function vertices(root: THREE.Object3D): THREE.Vector3[] {
  root.updateMatrixWorld(true);
  const out: THREE.Vector3[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    const p = o.geometry.attributes["position"] as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i += 2) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
  });
  return out;
}
const corre = (a: AnacondaVista, hora: number, seg: number, huevo = false, hasta?: (a: AnacondaVista) => boolean, parto = false) => {
  for (let s = 0; s < seg; s += 0.1) {
    a.update(0.1, s, hora, [], huevo, parto);
    if (hasta?.(a)) return;
  }
};

describe("la anaconda en la escena (T40)", () => {
  it("K2: de día ya no mete la cabeza en el globo: hace su guardia por su anillo", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    for (let s = 0; s < 400; s += 0.5) {
      a.update(0.5, s, 12, [], false);
      expect(a.estado, String(s)).toBe("anillo");
    }
    expect(a.enGuardia).toBeGreaterThanOrEqual(0);
  });

  it("K2: va a recibir al cerdo que nace: por el canal hasta el pie de la boquilla, y lo espera allí a nivel, en el agua; nada de ella fuera salvo su lomo", { timeout: 120000 }, () => {
    const root = new THREE.Group();
    const a = new AnacondaVista(root);
    for (let s = 0; s < 400 && a.estado !== "asomada"; s += 0.1) {
      a.update(0.1, s, 12, [], true, true);
      if (a.estado !== "entra" || Math.round(s * 10) % 20 !== 0) continue;
      expect(a.recibe).toBe("va");
      const fuera = vertices(root).filter((v) => !wet(v) && v.y > WATER_Y + 6);
      expect(fuera.slice(0, 2).map((v) => v.toArray().map(Math.round)), String(s)).toEqual([]);
    }
    expect(a.estado).toBe("asomada");
    expect(a.recibe).toBe("espera");
    corre(a, 12, 3, true, undefined, true);
    const cabeza = a.figura.root;
    const z = new THREE.Vector3(0, 0, 1).applyQuaternion(cabeza.quaternion);
    expect(Math.abs(z.y)).toBeLessThan(0.18);
    // In the water under the floating sphere (never up to it).
    expect(cabeza.position.y).toBeLessThan(WATER_Y + 6);
    expect(Math.hypot(a.cabeza.x - GLOBE.x, a.cabeza.z - GLOBE.z)).toBeLessThan(250);
    // (Her head, level in the water, has its eyes and nostrils out of it, as on her ring.)
    const fuera = vertices(root.getObjectByName("anaconda-cuerpo")!).filter((v) => !wet(v) && v.y > WATER_Y + LOMO + 0.2);
    expect(fuera.slice(0, 2).map((v) => v.toArray().map(Math.round))).toEqual([]);
    // Born and down, she backs out to her ring and her guard.
    corre(a, 12, 300, false, (q) => q.estado === "anillo");
    expect(a.estado).toBe("anillo");
  });

  it("con un huevo de pulpo en el globo no mete la cabeza (D28: uno debe salir para que entre el otro)", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    for (let s = 0; s < 300; s += 0.1) {
      a.update(0.1, s, 12, [], true);
      expect(a.libre).toBe(true);
    }
  });

  it("de noche duerme con la cabeza apoyada en la primera orilla, el glaciar o su costa (K6, K8: donde estaba la isla)", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    corre(a, 23, 400, false, (q) => q.estado === "dormida");
    expect(a.estado).toBe("dormida");
    const c = a.cabeza;
    expect(LOBES.some((l, i) => l.r > 0 && /^(Glaciar|Costa):/.test(l.name) && Math.hypot(c.x - l.x, c.z - l.z) < lobeRadius(l, i, c.x, c.z))).toBe(true);
    // Her chin on the ground (the ice's top, 0 m).
    a.figura.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(a.figura.root.getObjectByName("craneo")!.children[0]!);
    expect(box.min.y).toBeGreaterThan(-3);
    expect(box.min.y).toBeLessThan(8);
  });

  it("su cuerpo, bajo el agua salvo el lomo; y el lomo es suelo que se pisa", () => {
    const root = new THREE.Group();
    const a = new AnacondaVista(root);
    corre(a, 19, 5);
    expect(a.estado).toBe("anillo");
    // Her body (the tube) under the water but for the top of her back; her head too, but for her eyes and nostrils on
    // top of it (real: to breathe and watch with the body under water).
    const vs = vertices(root.getObjectByName("anaconda-cuerpo")!);
    expect(Math.max(...vs.map((v) => v.y))).toBeLessThan(WATER_Y + LOMO + 0.2);
    const cab = new THREE.Box3().setFromPoints(vertices(a.figura.root));
    expect(cab.max.y).toBeGreaterThan(WATER_Y + LOMO);
    expect(cab.max.y - WATER_Y).toBeLessThan(0.2 * (cab.max.y - cab.min.y));
    const p = a.lomoAhora[600]!;
    const pisos = a.pisos(p.x, p.z);
    expect(pisos.length).toBeGreaterThan(5);
    for (const f of pisos) expect(f.y).toBeCloseTo(WATER_Y + LOMO, 3);
    // Standing on her back, she is carried with it as she swims.
    const antes = { x: p.x, z: p.z };
    a.update(0.1, 5.1, 19, []);
    const d = a.lleva(antes.x, antes.z);
    expect(Math.hypot(d.x, d.z)).toBeGreaterThan(1);
  });

  it("T47 (D37): nada alrededor de los edificios-árbol, sin morderse la cola, y de su círculo va a la boquilla del globo (K2, a recibir al cerdo) y a la isla sin pasar por las bases de los árboles", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    corre(a, 19, 5);
    const R = RECORRIDO_ANACONDA;
    const lomo = a.lomoAhora;
    // On her circle (O10: in her S, out of it, never in), round the trees, her head and her tail far apart (more than a
    // quarter of the circle between them).
    for (const p of lomo) {
      expect(Math.hypot(p.x - R.x, p.z - R.z)).toBeGreaterThan(R.r - 1);
      expect(Math.hypot(p.x - R.x, p.z - R.z)).toBeLessThan(R.r + BAILE_ANACONDA.lado + 1);
    }
    const cola = lomo[lomo.length - 1]!;
    expect(Math.hypot(a.cabeza.x - cola.x, a.cabeza.z - cola.z)).toBeGreaterThan(R.r * 1.4);
    const lejos = (q: AnacondaVista) => {
      for (const p of q.lomoAhora) for (const t of TOWERS) expect(Math.hypot(p.x - t.x, p.z - t.z), t.id).toBeGreaterThan(60);
    };
    corre(a, 12, 600, false, (q) => q.estado === "asomada", true);
    expect(a.estado).toBe("asomada");
    lejos(a);
    const b = new AnacondaVista(new THREE.Group());
    corre(b, 23, 600, false, (q) => q.estado === "dormida");
    expect(b.estado).toBe("dormida");
    lejos(b);
  });

  it("T47 (D37): su cuello se ve siempre igual: ningún anillo de su cuerpo da media vuelta respecto al anterior (se estrujaba al subir al globo; K2: al ir a recibir al cerdo)", { timeout: 120000 }, () => {
    const root = new THREE.Group();
    const a = new AnacondaVista(root);
    const tubo = root.getObjectByName("anaconda-cuerpo") as THREE.Mesh;
    const lados = 18;
    let visto = 0;
    for (let s = 0; s < 600 && visto < 40; s += 0.2) {
      a.update(0.2, s, 12, [], false, true);
      if (a.estado !== "entra" && a.estado !== "asomada") continue;
      if (Math.round(s * 5) % 25 !== 0 && a.estado === "entra") continue;
      visto++;
      const p = tubo.geometry.attributes["position"] as THREE.BufferAttribute;
      const n = p.count / lados;
      let peor = 0;
      let pliegue = Infinity;
      const centro = (i: number) => {
        const c = [0, 0, 0];
        for (let k = 0; k < lados; k++) for (let j = 0; j < 3; j++) c[j]! += p.getComponent(i * lados + k, j) / lados;
        return c;
      };
      let c0 = centro(0);
      for (let i = 0; i < n - 2; i++) {
        const c1 = centro(i + 1);
        const dc = [c0[0]! - c1[0]!, c0[1]! - c1[1]!, c0[2]! - c1[2]!];
        const ldc = Math.hypot(dc[0]!, dc[1]!, dc[2]!) || 1;
        for (let k = 0; k < lados; k++) {
          const o = i * lados + k;
          const q = o + lados;
          const d = [p.getX(o) - p.getX(q), p.getY(o) - p.getY(q), p.getZ(o) - p.getZ(q)];
          peor = Math.max(peor, Math.hypot(d[0]!, d[1]!, d[2]!));
          // How far each point of her skin goes on along her from one ring to the next (it folds back where negative).
          pliegue = Math.min(pliegue, (d[0]! * dc[0]! + d[1]! * dc[1]! + d[2]! * dc[2]!) / ldc);
        }
        c0 = c1;
      }
      // Rings 8 m apart along her back: on the outside of the turn up (her belly, round her back's turn) up to ~5 times
      // that, never her whole width (half a turn); and never folding back on the inside.
      expect(peor, `${a.estado} ${s.toFixed(1)}`).toBeLessThan(45);
      expect(pliegue, `${a.estado} ${s.toFixed(1)}`).toBeGreaterThan(0.5);
    }
    expect(visto).toBeGreaterThan(5);
  });

  it("O10: baila mientras hace su guardia: su cuerpo en S por fuera de su anillo, tan larga como es, y a ratos alza la cabeza, a nivel", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    const R = RECORRIDO_ANACONDA;
    let fuera = 0;
    let alzada = 0;
    let baja = 0;
    for (let s = 0; s < 320; s += 0.5) {
      a.update(0.5, s, 12, [], false);
      expect(a.estado).toBe("anillo");
      const lomo = a.lomoAhora;
      for (const p of lomo) fuera = Math.max(fuera, Math.hypot(p.x - R.x, p.z - R.z) - R.r);
      let l = 0;
      for (let i = 1; i < lomo.length; i++) l += Math.hypot(lomo[i]!.x - lomo[i - 1]!.x, lomo[i]!.y - lomo[i - 1]!.y, lomo[i]!.z - lomo[i - 1]!.z);
      expect(l / a.tam.largo, `${s}`).toBeGreaterThan(0.97);
      expect(l / a.tam.largo, `${s}`).toBeLessThan(1.03);
      if (a.alzada > 0.9 * BAILE_ANACONDA.alza * a.tam.cabezaLargo) {
        alzada++;
        // Her head level (D28: never looking up), out of the water.
        const z = new THREE.Vector3(0, 0, 1).applyQuaternion(a.figura.root.quaternion);
        expect(Math.abs(z.y)).toBeLessThan(0.31);
        expect(a.figura.root.position.y).toBeGreaterThan(WATER_Y + 0.5 * a.tam.cabezaLargo);
      }
      if (a.alzada === 0) baja++;
    }
    expect(fuera, "en S, hacia fuera").toBeGreaterThan(0.9 * BAILE_ANACONDA.lado);
    expect(alzada, "alza la cabeza").toBeGreaterThan(0);
    expect(baja, "a ratos").toBeGreaterThan(alzada);
  });
});

describe("R13: su vía a la esfera queda abierta entre las montañas del centro", () => {
  it("su canal no es el que cierran las montañas, y de él a la esfera no hay roca", () => {
    const deg = (CANAL * 180) / Math.PI;
    for (const c of MACIZO.cierra) expect(Math.abs(c - deg)).toBeGreaterThan(1);
    const ix = Math.cos(CANAL) * 200, iz = Math.sin(CANAL) * 200;
    for (let t = 0; t <= 1; t += 0.01)
      for (const off of [-20, 0, 20]) {
        const x = ix + (GLOBE.x - ix) * t, z = iz + (GLOBE.z - iz) * t;
        const l = Math.hypot(GLOBE.x - ix, GLOBE.z - iz);
        expect(alturaMacizo(x - ((GLOBE.z - iz) / l) * off, z + ((GLOBE.x - ix) / l) * off)).toBeUndefined();
      }
  });
});
