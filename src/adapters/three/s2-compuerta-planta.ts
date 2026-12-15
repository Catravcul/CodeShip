import * as THREE from "three";
import { compuerta, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import type { EsferaNave } from "@modules/aerial-sanctuary/data/planta-s2";
import { ESCALA_NAVE } from "@modules/aerial-sanctuary/data/tallas-nave";
import { casquete } from "./s2-fondo";
import { cartelLegible, textSign } from "./interior/sign";

/**
 * THE NUCLEAR PLANT'S GATE IN THE SHIP'S WALL (D124, D125, T97; data/compuertas.ts «compuerta-planta»): where it is, the
 * painted sky gives way to the bare rock it lines (as round the upper gate, s2-fondo.ts), with the gate's concrete
 * collar, its ring of lamps and its round steel gate, closed (two leaves, a yellow ring, a wheel), and its sign. Behind
 * it, 60 m of rock or more and the plant's caverns (another scene: src/planta-nuclear.ts).
 */
const R = 7;
const ROCA = 4;
/**
 * T119 (D158; T110 made the ship ×3 and the gate, its collar and its sign stayed as they were, lost on a 3 km wall): the
 * gate grows with the ship (`ESCALA_NAVE.factor`: 21 m of radius at ×3) and its sign with it, a bit more, to be read
 * from across the ship's water (~8 m high). Nuestro.
 */
const K = ESCALA_NAVE.factor;
/** The sign's height, m (`textSign` is 0,32 m before scaling). */
const ALTO_CARTEL = 2.6 * K;

export function compuertaPlantaNave(E: EsferaNave): THREE.Group {
  const root = new THREE.Group();
  root.name = "s2-compuerta-planta";
  const c = compuerta("compuerta-planta");
  if (!c) return root;
  const p = dondeCompuerta(E, c, 0);
  const dir = new THREE.Vector3(p.dir.x, p.dir.y, p.dir.z);
  const roca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.BackSide, fog: false });
  const cap = casquete(E.r - ROCA, 0, (55 * K) / E.r, dir, roca);
  cap.position.set(E.x, E.y, E.z);
  cap.renderOrder = -1;
  root.add(cap);
  // The gate's group, its local +y pointing into the rock (out of the sphere).
  const g = new THREE.Group();
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const hondo = E.r - ROCA - 3.2 * K;
  g.position.set(E.x + dir.x * hondo, E.y + dir.y * hondo, E.z + dir.z * hondo);
  g.scale.setScalar(K);
  root.add(g);
  const m = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, fog: false, ...o });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(R + 1.6, 1.4, 10, 48), m(0xb3afa6, { roughness: 0.9 }));
  collar.rotation.x = Math.PI / 2;
  g.add(collar);
  const acero = m(0x5f666e, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
  for (const lado of [0, Math.PI]) {
    const hoja = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.6, 40, 1, false, lado, Math.PI), acero);
    g.add(hoja);
  }
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R - 0.5, 0.35, 8, 48), m(0xe0b020));
  aro.rotation.x = Math.PI / 2;
  aro.position.y = -0.4;
  g.add(aro);
  const volante = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.14, 8, 28), m(0xb8322a));
  volante.rotation.x = Math.PI / 2;
  volante.position.y = -0.7;
  g.add(volante);
  // The radiation trefoil on its leaves: magenta on yellow (ISO 361).
  const disco = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), m(0xe8bf1c, { side: THREE.DoubleSide }));
  disco.rotation.x = Math.PI / 2;
  disco.position.y = -0.35;
  disco.position.z = R * 0.5;
  g.add(disco);
  const trebol = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const hoja = new THREE.Mesh(new THREE.CircleGeometry(1.8, 16, k * ((2 * Math.PI) / 3) + Math.PI / 6, Math.PI / 3), m(0xa0368f, { side: THREE.DoubleSide }));
    trebol.add(hoja);
  }
  trebol.add(new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), m(0xa0368f, { side: THREE.DoubleSide })));
  trebol.rotation.x = Math.PI / 2;
  trebol.position.set(0, -0.4, R * 0.5);
  g.add(trebol);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xfff1c8, fog: false });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), lamp);
    l.position.set(Math.cos(a) * (R + 3.4), -0.8, Math.sin(a) * (R + 3.4));
    g.add(l);
  }
  const luz = new THREE.PointLight(0xfff1c8, 2, 90 * K, 1.2);
  luz.position.set(0, -14, 0);
  g.add(luz);
  const sign = textSign("☢ Planta nuclear");
  // In the gate's group (×K): its height ALTO_CARTEL in the world.
  sign.scale.multiplyScalar(ALTO_CARTEL / 0.32 / K);
  sign.position.set(0, -3, 0);
  sign.center.set(0.5, -1.6);
  // T129 (D5): y de lejos, legible desde el otro lado de la nave.
  g.add(cartelLegible(sign));
  return root;
}
