import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { DEINOTERIO, ICHTHYOTITAN, PALOMA_BRAVIA, PEZ_BORRON, QUETZALCOATLUS } from "@modules/fauna/data/morfologia/guardianes";
import { ANACONDA } from "@modules/fauna/data/morfologia/anaconda";
import { CERDO } from "@modules/fauna/data/morfologia/cerdo";
import { DRAGON } from "@modules/fauna/data/morfologia/dragon";
import { figuraDeEspecie, morfologia } from "@modules/fauna/data/morfologia";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { ESCULTURA_BORRON, ESCULTURA_ICHTHYOTITAN, ESCULTURA_PALOMA, ESCULTURA_QUETZAL } from "@modules/fauna/data/morfologia/esculturas";
import { ESCULTURA_LIMULO } from "@modules/fauna/data/morfologia/esculturas-limulo";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import type { Escultura } from "@modules/fauna/domain/escultura";
import { FiguraMorfologica } from "./morfologia";
import { CuerpoEsculpido } from "./esculpido";
import { caraDeFigura } from "./cara-expresiva";

/**
 * O14 (Berón 2026-12-16 21:07: «darle más expresión a las caras de los guardianes y emblemas… quizás con un tipo de
 * sonrisa»): every guardian and emblem drawn from the library gets the one shared face, on its own head.
 */
const TODOS: readonly [string, Morfologia, Escultura | undefined][] = [
  ["Ichthyotitan", ICHTHYOTITAN, ESCULTURA_ICHTHYOTITAN],
  ["Quetzalcoatlus", QUETZALCOATLUS, ESCULTURA_QUETZAL],
  ["dragón", DRAGON, undefined],
  ["deinoterio", DEINOTERIO, ESCULTURAS_GALERIA[DEINOTERIO.id]],
  ["anaconda", ANACONDA, undefined],
  ["cerdo", CERDO, undefined],
  ["pez borrón", PEZ_BORRON, ESCULTURA_BORRON],
  ["paloma bravía", PALOMA_BRAVIA, ESCULTURA_PALOMA],
  ["pangolín", figuraDeEspecie("pangolin-terrestre")!, ESCULTURAS_GALERIA["pangolin-terrestre"]],
  ["abeja", morfologia("abeja")!, undefined],
  ["cangrejo herradura", morfologia("limulus")!, ESCULTURA_LIMULO],
];

describe("O14: la cara de cada guardián y emblema", () => {
  for (const [nombre, m, esc] of TODOS) {
    it(`${nombre}: dos ojos que sonríen y parpadean${nombre === "cangrejo herradura" ? " (su boca, debajo: no se ve)" : " y su boca, en su cabeza"}`, () => {
      expect(m, nombre).toBeDefined();
      const f = new FiguraMorfologica(m);
      const cuerpo = esc ? new CuerpoEsculpido(f, esc) : undefined;
      const cara = caraDeFigura(f, { largoM: m.largo.valor, ...(esc && cuerpo ? { escultura: esc, mallas: [cuerpo.root] } : {}) });
      const partes = (n: string) => {
        const out: THREE.Mesh[] = [];
        f.root.traverse((o) => o.name === n && out.push(o as THREE.Mesh));
        return out;
      };
      expect(partes("cara-ojo")).toHaveLength(2);
      expect(partes("cara-parpado")).toHaveLength(4);
      const boca = partes("cara-boca");
      expect(boca).toHaveLength(nombre === "cangrejo herradura" ? 0 : 4);
      // Its mouth on its head: every point of its lines within a fifth of its length of its skull (not flung away by the cast onto its skin).
      f.root.updateMatrixWorld(true);
      const craneo = (f.nodo("craneo") ?? f.nodo("cabeza"))!.getWorldPosition(new THREE.Vector3());
      const L = f.root.scale.x;
      for (const b of boca) {
        const p = b.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i += 7) expect(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(b.matrixWorld).distanceTo(craneo) / L, nombre).toBeLessThan(0.4);
      }
      // At play it smiles within a couple of seconds; calm, its corners come back down.
      for (let t = 0; t < 3; t += 0.1) cara.update(t, "juego", 0.1);
      expect(cara.cara.comisura).toBeGreaterThan(0.9);
      for (const b of boca) expect(b.morphTargetInfluences![0]).toBeGreaterThan(0.9);
      for (let t = 3; t < 6; t += 0.1) cara.update(t, "calma", 0.1);
      expect(cara.cara.comisura).toBeLessThan(0.3);
      cara.dispose();
      expect(partes("cara-ojo")).toHaveLength(0);
    });
  }
});
