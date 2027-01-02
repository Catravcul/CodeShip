import * as THREE from "three";
import { DE_LEJOS, mallaCara } from "../../src/adapters/three/guerra-gente";
import { POSES_AGUA, POSES_GENTE } from "../../src/adapters/three/guerra-modelos";
import { CubeFigure } from "../../src/adapters/three/interior/figure";
import { montarPartes, type Cargado } from "../../src/adapters/three/persona-modelo";
import { cabezaDe, esPiel, peloDe, pielLisa, ropaDe } from "../../src/adapters/three/personaje";
import { SANTUARIOS_GUERRA } from "../../src/modules/macrocosmos/data/santuarios-guerra";
import { ROPAS_GUERRA } from "../../src/modules/macrocosmos/domain/jornada-guerra";
import type { BaseCuerpo } from "../../src/modules/personajes/data/piezas";
import { carasDe } from "../../src/modules/personajes/domain/receta";
import type { UniformeId } from "../../src/modules/sanctuary-one/domain/ropa";
import { adelgaza, adelgazada, enGlb, type Encuadre } from "./heroes-pagina";

/** Run in the page by gente.mjs: the pieces of a war's people (src/adapters/three/guerra-gente.ts), each near and far. */
const CUERPO = [{ triangulos: 1500 }, { triangulos: 420, sufijo: DE_LEJOS }];
const CARA = [{ triangulos: 750 }, { triangulos: 200, sufijo: DE_LEJOS }];

/** A head with any of the hairstyles, the long ones too (m), and its picture (px). */
const CABEZA: Encuadre = { x: 0, y: 1.55, m: 0.8, px: 128 };

export const ropas = (): readonly UniformeId[] => [...ROPAS_GUERRA, "buceo"];
export const santuarios = (): readonly string[] => SANTUARIOS_GUERRA.map((s) => s.escenario);

function monta(partes: Cargado): { readonly f: CubeFigure; readonly ms: THREE.Mesh[] } {
  const f = new CubeFigure();
  f.root.traverse((o) => void ((o as THREE.Mesh).isMesh && (o.visible = false)));
  const g = montarPartes("gente", partes, f.articulaciones);
  f.root.add(g);
  const ms: THREE.Mesh[] = [];
  g.traverse((o) => void ((o as THREE.Mesh).isMesh && ms.push(o as THREE.Mesh)));
  return { f, ms };
}

/** A uniform on the body of a base, its skin at the tone it was painted. */
export async function cuerpo(ropa: UniformeId, base: BaseCuerpo) {
  const partes = await ropaDe(ropa, base, "medio", await pielLisa(base));
  const { f, ms } = monta(partes);
  const piel = new Set(partes.filter(esPiel).map((p) => p.geometry));
  return adelgaza(f, ms, ropa === "buceo" ? POSES_AGUA : POSES_GENTE, CUERPO, { piel: (m) => piel.has(m.geometry) });
}

/** The heads of a sanctuary's people, standing: with their hair, and without it. */
export async function caras(santuario: string) {
  const todas = new THREE.Group();
  for (const [i, r] of carasDe(santuario).entries()) {
    const [cabeza, pelo] = await Promise.all([cabezaDe(r), peloDe(r)]);
    for (const [partes, gorro] of [[[...cabeza, ...pelo], false], [cabeza, true]] as const) {
      const { f, ms } = monta(partes);
      todas.add(...(await adelgazada(f, ms, ["quieto"], CARA, { encuadre: CABEZA, nombre: () => mallaCara(i, gorro) })).children);
    }
  }
  return { glb: await enGlb(todas), antes: 0, despues: todas.children.length };
}
