import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { formaFeto } from "@modules/sabana/domain/gestacion-lago";
import { esqueletoFeto, poseFeto } from "@modules/sanctuary-one/domain/cerdo-feto";
import { fundirFeto } from "./feto-fundido";

describe("el feto fundido sobre el esqueleto de su especie", () => {
  for (const id of ["pangolin-terrestre", "elefante-africano", "rinoceronte-negro", "leon", "licaon", "guepardo", "morsa", "oso-polar", "ballena", "beluga", "reno", "zorro-artico"])
    it(`${id}: una sola piel cerrada, hacia fuera, de embrión a cría`, () => {
      const m = figuraDeEspecie(id)!;
      for (const p of [0, 0.5, 1]) {
        const f = formaFeto({ curvatura: 1 - p, cabeza: 0.5 - 0.22 * p, miembros: 0.15 + 0.85 * p, parecido: p });
        const g = fundirFeto(m, esqueletoFeto(m.esqueleto, f), poseFeto(f), p);
        const pos = g.attributes.position as THREE.BufferAttribute;
        const x = g.index!;
        expect(x.count / 3).toBeGreaterThan(600);
        expect(x.count / 3).toBeLessThan(16000);
        let vol = 0;
        const aristas = new Map<string, number>();
        const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (let i = 0; i < x.count; i += 3) {
          const t = [x.getX(i), x.getX(i + 1), x.getX(i + 2)] as const;
          expect(Math.min(...t)).toBeGreaterThanOrEqual(0);
          vol += a.fromBufferAttribute(pos, t[0]).dot(b.fromBufferAttribute(pos, t[1]).cross(c.fromBufferAttribute(pos, t[2]))) / 6;
          for (const [u, v] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as const) {
            const k = u < v ? `${u}-${v}` : `${v}-${u}`;
            aristas.set(k, (aristas.get(k) ?? 0) + (u < v ? 1 : -1));
          }
        }
        expect(vol).toBeGreaterThan(0.02);
        expect([...aristas.values()].every((n) => n === 0)).toBe(true);
        expect((g.userData.ombligo as THREE.Vector3).length()).toBeLessThan(1);
      }
    });
});
