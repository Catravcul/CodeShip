import * as THREE from "three";
import { PODERES, PODER_EN_GUERRA, type PoderId } from "@modules/poderes/data/poderes";
import { energiaVisible } from "@modules/poderes/domain/talla";
import { TALLA_KRAKEN } from "@modules/aerial-sanctuary/domain/kraken";
import { LARGO_PROTECTOR } from "@modules/fauna/domain/protector";
import { LARGO_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { PoderVista, porHuesos } from "./poder-guardian";

/** The parts of each body its power runs along, from the head to the tail. */
const VOLADOR = ["craneo", "cuello", "columna-0", "columna-1", "cola-0"];
const HUESOS = {
  "dragon-sabana": ["cabeza", "cuello2", "pecho", "vientre", "cadera", "cola5", "cola10", "cola15", "cola20"],
  "dragon-hielo": [...VOLADOR, "cola-2", "cola-4", "cola-6", "cola-7"],
  dragon: [...VOLADOR, "cola-2", "cola-4", "cola-6", "cola-7"],
  quetzalcoatlus: VOLADOR,
  ichthyotitan: [...VOLADOR, "cola-2", "aleta-caudal"],
  "dragon-oasis": ["cabeza", "cuello", "vientre", "cola4", "cola8", "cola12", "cola16", "cola19", "cola22"],
} as const satisfies Partial<Record<PoderId, readonly string[]>>;
/** Between its back and the vault of its cavern. */
export const CABE_OASIS = 0.45;
/** The oasis's lives in a cavern: every other one is as long as the anaconda. */
const largoDe = (id: keyof typeof HUESOS): number => (id === "dragon-oasis" ? LARGO_DRAGON_OASIS.value : LARGO_PROTECTOR);

/** In a war it is among its people, seen from over it: smaller ghosts and a little fainter, so that who is under them is still seen. */
export const EN_GUERRA = { cabe: 0.5, fuerza: 0.85 } as const;
/**
 * The power of the guardian drawn by `raiz` (its group, moved by its own round). It hangs from the same parent as `raiz`.
 * In its sanctuary, as much as its size there lets out: none if it is colossal. `santuario`: it is in that one's war, shrunk
 * to fit among the buildings, so all of it is out.
 */
export function poderDeHuesos(id: keyof typeof HUESOS, raiz: THREE.Object3D, santuario?: string): PoderVista {
  const largo = largoDe(id);
  return new PoderVista({
    poder: PODERES[(santuario && PODER_EN_GUERRA[santuario]) || id], largo,
    ...(santuario ? { cabe: EN_GUERRA.cabe, ligero: true } : { energia: energiaVisible(largo), ...(id === "dragon-oasis" ? { cabe: CABE_OASIS } : {}) }),
    espina: porHuesos(raiz, HUESOS[id], id === "quetzalcoatlus" ? 5 : 0),
  });
}

/** In a war, that of a guardian drawn with its light model `g`, which has no bones: along the middle of its body. */
export function poderDeLigero(santuario: string, g: THREE.BufferGeometry): PoderVista | undefined {
  const id = PODER_EN_GUERRA[santuario];
  if (!id) return undefined;
  const lomo = lomoDe(g, 8);
  return new PoderVista({
    poder: PODERES[id], largo: lomo[0]!.z - lomo[7]!.z, cabe: EN_GUERRA.cabe, ligero: true,
    espina: (out) => (out.forEach((p, i) => p.copy(lomo[Math.min(i, lomo.length - 1)]!)), true),
  });
}
/** The middle of a body in `n` slices from its front (+z) to its back, followed from its trunk to each end: its tail may bend aside, and its wings are left out. */
export function lomoDe(g: THREE.BufferGeometry, n: number): readonly THREE.Vector3[] {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const p = g.getAttribute("position");
  const paso = (max.z - min.z) / (n - 1);
  const cerca = (max.x - min.x) * 0.12;
  const lomo = Array.from({ length: n }, (_, i) => new THREE.Vector3(0, 0, max.z - paso * i));
  // Round where it would go on straight (`alto`: how far over or under that, too).
  const centra = (i: number, junto: THREE.Vector3, alto = cerca): void => {
    const c = lomo[i]!;
    let [x, y, k] = [0, 0, 0];
    for (let v = 0; v < p.count; v++)
      if (Math.abs(p.getZ(v) - c.z) <= paso / 2 && Math.abs(p.getX(v) - junto.x) <= cerca && Math.abs(p.getY(v) - junto.y) <= alto) (x += p.getX(v)), (y += p.getY(v)), k++;
    c.x = k ? x / k : junto.x;
    c.y = k ? y / k : junto.y;
  };
  const medio = n >> 1;
  centra(medio, new THREE.Vector3(), Infinity);
  const sigue = (i: number, de: number): void => {
    const a = lomo[i + de]!;
    centra(i, Math.abs(i - medio) > 1 ? a.clone().multiplyScalar(2).sub(lomo[i + 2 * de]!) : a);
  };
  for (let i = medio - 1; i >= 0; i--) sigue(i, 1);
  for (let i = medio + 1; i < n; i++) sigue(i, -1);
  return lomo;
}

/** The kraken's: it is all arms, so its power is measured by its mantle and its head; it is as long as the others. */
export const poderDeKraken = (k: { espina(out: THREE.Vector3[]): boolean }): PoderVista =>
  new PoderVista({ poder: PODERES.kraken, largo: 2.8 * TALLA_KRAKEN.manto.largo, energia: energiaVisible(TALLA_KRAKEN.total), orden: -8, espina: (out) => k.espina(out) });

/** (She swims among the trees: her ghosts, a little smaller, leave the sky to be seen.) */
export const poderDeAnaconda = (a: { espina(out: THREE.Vector3[]): boolean }): PoderVista =>
  new PoderVista({ poder: PODERES.anaconda, largo: LARGO_PROTECTOR, energia: energiaVisible(LARGO_PROTECTOR), cabe: 0.7, espina: (out) => a.espina(out) });
