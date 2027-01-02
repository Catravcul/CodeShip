import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { INSIGNIAS, companerasDe } from "@modules/insignias/data/insignias";
import { RADIO_CORTEJO } from "@modules/insignias/domain/cortejo";
import { cabezaDe, cortejoDe, cortejoEn } from "@modules/insignias/application/cortejos";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { FiguraMorfologica } from "./morfologia";
import { CortejoVista, TRIANGULOS_CORTEJO, geometriaCortejo } from "./cortejo-vista";

describe("el cortejo dibujado", () => {
  it("cada insignia es una sola malla ligera que se mueve y cabe en su bola", () => {
    for (const i of INSIGNIAS.filter((q) => !q.principal)) {
      const g = geometriaCortejo(i.especie);
      const poses = g.morphAttributes.position!;
      expect(poses.length, `${i.especie}: sus poses`).toBe(10);
      expect(g.getAttribute("position").count / 3, `${i.especie}: triángulos`).toBeLessThanOrEqual(TRIANGULOS_CORTEJO);
      const v = new THREE.Vector3();
      let r = 0;
      let mueve = 0;
      const a = poses[0]!;
      for (const p of poses) for (let k = 0; k < p.count; k++) {
        r = Math.max(r, v.fromBufferAttribute(p, k).length());
        mueve = Math.max(mueve, Math.hypot(p.getX(k) - a.getX(k), p.getY(k) - a.getY(k), p.getZ(k) - a.getZ(k)));
      }
      expect(r, i.especie).toBeLessThanOrEqual(RADIO_CORTEJO + 1e-4);
      expect(mueve, `${i.especie}: se mueve`).toBeGreaterThan(0.002); // (in the air, who has no wings only breathes)
    }
  });
  it("los insectos vuelan con sus alas, que en su figura son translúcidas", () => {
    for (const especie of ["abejorro", "mariposa", "saltamontes"]) {
      const f = new FiguraMorfologica(figuraDeEspecie(especie)!);
      const n = f.mallas.reduce((s, m) => s + (m.geometry.index ?? m.geometry.getAttribute("position")).count, 0);
      expect(geometriaCortejo(especie).getAttribute("position").count, especie).toBe(n);
    }
  });
  it("cada una está donde dice su puesto, mirando a donde va su guardián", () => {
    const v = new CortejoVista("isla");
    for (let i = 0; i < 6; i++) v.update(40);
    const c = cortejoDe("isla");
    const K = cabezaDe(c, 40);
    cortejoEn(c, K, 40).forEach((p, i) => {
      const id = companerasDe("isla")[i]!.id;
      const m = v.root.getObjectByName(id) as THREE.Mesh;
      expect(m.position.distanceTo(new THREE.Vector3(p.x, p.y, p.z)), id).toBeLessThan(1e-6);
      expect(new THREE.Vector3(0, 0, 1).applyQuaternion(m.quaternion).dot(new THREE.Vector3(K.frente.x, K.frente.y, K.frente.z)), id).toBeCloseTo(1, 6);
      expect(m.morphTargetInfluences!.reduce((s, w) => s + w, 0)).toBeCloseTo(1, 6);
      expect(v.en(id)!.equals(m.position)).toBe(true);
    });
    expect(v.root.children.length).toBe(5);
    expect(v.cuerpos.map((m) => m.name)).toEqual(companerasDe("isla").map((i) => i.id));
    expect(v.en("emblema:paloma")).toBeUndefined();
  });
});
