import * as THREE from "three";
import { radioBorde } from "@modules/earth-medium/domain/terreno";
import { CALIMA_TIERRA } from "./earth-medium-terreno";
import { boveda, cumulos, type Banco } from "./nubes-abierto-cielo";
import { azar } from "./nubes-abierto-luz";

/**
 * EL CIELO DE EARTH MEDIO (docs/design/earth-medium.md «El borde»): la bóveda de las nubes con su calima, los cúmulos altos y, pegado al
 * límite, el banco de niebla densa que los minis de Tierra y de Aire levantan para que nada de dentro salga.
 */
export function cieloTierra(suelo: (x: number, z: number) => number | undefined): THREE.Group {
  const root = new THREE.Group();
  root.name = "cielo";
  const altos: Banco[] = Array.from({ length: 60 }, (_, i) => {
    const a = i * 2.39996;
    const r = 2200 + 4200 * azar(i, 1);
    const w = 500 + 800 * azar(i, 2);
    return { x: Math.cos(a) * r, y: 620 + 700 * azar(i, 3), z: Math.sin(a) * r, w, h: w * 0.42, op: 0.9, cual: i % 4 };
  });
  const niebla: Banco[] = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    const r = radioBorde(a) * (1.09 + 0.14 * azar(i, 5));
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const w = 130 + 120 * azar(i, 6);
    return { x, y: (suelo(x, z) ?? 20) + w * 0.13, z, w, h: w * 0.36, op: 0.6, cual: i % 4 };
  });
  root.add(boveda(CALIMA_TIERRA), cumulos([...altos, ...niebla], CALIMA_TIERRA));
  return root;
}
