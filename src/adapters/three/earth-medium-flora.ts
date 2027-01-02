import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PorteTierra } from "@modules/earth-medium/domain/plantado";
import { CLAROS_TIERRA, LLEGADA_TIERRA } from "@modules/earth-medium/data/earth-medium";
import { agua, cauce, hacia, laguna, mezcla } from "@modules/earth-medium/domain/terreno";
import { manchaTierra } from "./earth-medium-terreno";
import { CUADRO, FORMAS, HIERBAS, carta, cartas, copa, fronda, loto, materialHojas, palo, roca, type CreceHierba, type Formas, type V } from "./nubes-abierto-flora";
import { azar, materialSuelo } from "./nubes-abierto-luz";

/**
 * LA FLORA DE EARTH MEDIO (docs/design/earth-medium.md): las coníferas de porte de secuoya, los árboles frondosos y las magnolias
 * en flor se hacen aquí; los helechos, las colas de caballo y los lotos son los de las nubes. Cada uno, de 1 m de alto.
 */
const CORTEZA = 0x6e4f38;

/** A conifer: a straight flared trunk and its boughs in rounds, drooping below and standing at the top. */
function conifera(vueltas: number, por: number, tramos: number, ancho: number, lados: number, bajo = 0.2): THREE.BufferGeometry {
  const [a, b] = [new THREE.Color(0x21401f), new THREE.Color(0x6d9440)];
  const ramas = Array.from({ length: vueltas }, (_, i) => {
    const s = i / (vueltas - 1);
    const y = bajo + (0.95 - bajo) * s;
    const l = (0.17 * (1 - s) ** 0.75 + 0.022) * (0.85 + 0.3 * azar(i, 3));
    return Array.from({ length: por }, (_, j) => fronda(j * (6.2832 / por) + i * 1.1 + 0.5 * azar(i * 7 + j, 5), 0.006, y, l, l * (0.75 * s), l * (0.5 - 0.3 * s), ancho * (0.55 + 0.6 * (1 - s)), a.clone().lerp(b, 0.25 + 0.5 * s + 0.3 * (azar(i * 5 + j, 6) - 0.5)), tramos));
  }).flat();
  const tronco: V[] = lados > 4 ? [[0, -0.02, 0], [0, 0.03, 0], [0.003, 0.4, 0], [0, 0.97, 0]] : [[0, -0.02, 0], [0, 0.96, 0]];
  const ps = [palo(tronco, 0.021, 0.003, CORTEZA, lados), cartas(ramas)];
  // Its tip.
  ps.push(cartas([0, 1.57].map((g) => carta([0, 0.975, 0], [Math.cos(g), 0.3, Math.sin(g)], 0.035, 0.07, CUADRO.hoja, b, 0))));
  return mergeGeometries(ps)!;
}
/** A broad tree, or a magnolia with its blossom. */
function copudo(flor: boolean, lejos = false): THREE.BufferGeometry {
  const b: [number, number, number, number, number][] = [[0, 0.8, 0, 0.21, 0.8], [0.2, 0.64, 0.04, 0.18, 0.75], [-0.15, 0.68, 0.16, 0.18, 0.75], [-0.1, 0.6, -0.2, 0.18, 0.75], [0.11, 0.7, 0.2, 0.15, 0.75], [0.14, 0.58, -0.17, 0.15, 0.75]];
  const [o, c] = flor ? [0x2f5526, 0x7da348] : [0x35591f, 0xa9b848];
  return mergeGeometries([
    palo([[0, -0.03, 0], [0.02, 0.22, 0], [-0.01, 0.48, 0.01]], 0.03, 0.018, 0x75604c, lejos ? 4 : 7),
    ...(lejos ? [] : b).map(([x, y, z]) => palo([[0, 0.36, 0], [x * 0.55, y - 0.18, z * 0.55], [x, y, z]], 0.014, 0.005, 0x75604c, 3)),
    cartas([...copa(b, lejos ? 4 : 14, lejos ? 1.8 : 1, CUADRO.hoja, o, c, 13), ...(flor ? copa(b, lejos ? 2 : 8, lejos ? 1.5 : 0.95, CUADRO.flor, 0xd795ac, 0xfff3f0, 29) : [])]),
  ])!;
}
/** A fallen trunk, 1 m long, a stub or two on it. */
const caido = (): THREE.BufferGeometry =>
  mergeGeometries([palo([[-0.5, 0.045, 0], [0, 0.05, 0.02], [0.5, 0.03, 0]], 0.055, 0.03, 0x7a624b, 7), palo([[0.1, 0.06, 0.01], [0.16, 0.15, 0.06]], 0.015, 0.006, 0x7a624b, 4), palo([[-0.2, 0.06, 0], [-0.22, 0.13, -0.07]], 0.015, 0.006, 0x6b7a3c, 4)])!;

let hechas: Formas | undefined;
export const formasTierra = (): Formas =>
  (hechas ??= {
    g: new Map<PorteTierra, THREE.BufferGeometry>([["conifera", conifera(17, 6, 3, 0.085, 7)], ["lejana", conifera(5, 4, 1, 0.16, 3, 0.16)], ["frondoso", copudo(false)], ["magnolia", copudo(true)], ["helecho", FORMAS.helecho()], ["mata", FORMAS.mata()], ["cola", FORMAS.cola()], ["tronco", caido()], ["roca", roca()], ["loto", loto()]]),
    lejos: new Map<PorteTierra, THREE.BufferGeometry>([["conifera", conifera(8, 5, 1, 0.13, 4)], ["frondoso", copudo(false, true)], ["magnolia", copudo(true, true)], ["helecho", FORMAS.helecho(true)], ["mata", FORMAS.mata(true)], ["cola", FORMAS.cola(true)]]),
    hoja: materialHojas(),
    roca: materialSuelo({ fuerza: 0.8 }),
    vivo: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    bajas: new Set<PorteTierra>(["mata", "cola", "tronco"]),
  });

/** What grows round whoever walks: low ferns and, here and there, spikes of blossom. No grass: there were no meadows of it then. */
export const creceTierra: CreceHierba = (x, y, z, s, malla) => {
  const NADA = { cual: 0, t: 0 };
  const w = agua(x, z, y);
  const r = azar(s, 3);
  if (w !== undefined) return w - y < 0.9 && w - y > 0.05 && r < 0.3 && azar(Math.floor(x / 9), Math.floor(z / 9)) > 0.5 ? { cual: HIERBAS.carrizo, t: 1.2 + 0.8 * azar(s, 4) } : NADA;
  const m = mezcla(x, z);
  if (m.lomas > 0.5 || hacia(x, z) > 1.3 || Math.abs((malla.suelo(x + 1.5, z) ?? y) - y) > 1.2) return NADA;
  if (cauce(x, z).fuera < 2 || laguna(x, z).e < 1.05) return NADA;
  const flor = manchaTierra(x, z);
  const pisado = CLAROS_TIERRA.some((c) => Math.hypot(x - c.x, z - c.z) < c.r) || Math.hypot(x - LLEGADA_TIERRA.x, z - LLEGADA_TIERRA.z) < 9;
  const t = pisado ? 0.45 : 1;
  if (r < flor.k * 0.5 * (1 - m.bosque)) return { cual: flor.cual ? HIERBAS.blanca : HIERBAS.violeta, t: t * (0.75 + 0.4 * azar(s, 4)) };
  if (r > (pisado ? 0.45 : m.bosque > 0.5 ? 0.6 : 0.9)) return NADA;
  return { cual: HIERBAS.helecho, t: t * (0.6 + 0.6 * azar(s, 4)) };
};
