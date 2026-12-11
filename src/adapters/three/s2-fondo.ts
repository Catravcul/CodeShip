import * as THREE from "three";
import { ENTRADA_S2 } from "@modules/aerial-sanctuary/data/fondo-marino";
import { bocaDelPozo, plantaEnMundo, type EsferaNave } from "@modules/aerial-sanctuary/data/planta-s2";
import { eclssRackModel, mountOnWall, type EclssRackModel } from "./eclss-racks";

/**
 * SANCTUARY 2 UNDER THE SEA FLOOR, DRAWN (D65, T65; docs/design/santuario2.md «Fondo marino y autosustento»):
 *
 * - the ISS racks of its plant (the same models as the ISS's, adapters/three/eclss-racks.ts), standing on its floor
 *   (sanctuary 1's crops, spirulina and compost there are drawn by sanctuary 1's scene, as its floors' things);
 * - where the excavation shows: round the mouth of the entrance's shaft the painted sky (the Milky Way, Berón's) is cut
 *   and the bare rock it lines is seen, dark basalt; the shaft's concrete collar, its ring of lamps and the water lock's
 *   inner gate closing its mouth (the submarine waits under it: sanctuary 1's model, data/planta-s2.ts). The rest of the sphere keeps its sky: the painting on the
 *   excavated rock (ficción), so the black hole, the solar system and the Milky Way stay in the ship.
 */
export interface FondoS2 {
  readonly root: THREE.Group;
  readonly racks: readonly EclssRackModel[];
  tick(dt: number): void;
}

/** A spherical band of radius `r` round `dir`, from `hueco` to `ang` rad off it (open in the middle), seen from inside. */
function casquete(r: number, hueco: number, ang: number, dir: THREE.Vector3, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.SphereGeometry(r, 128, 28, 0, Math.PI * 2, hueco, ang - hueco);
  // Its rock: lumps in and out (deterministic), and a colour that varies.
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Its pole is +y: the lumps by where a point is round it (x, z), at three sizes.
    const n = Math.sin(v.x * 0.11) * Math.cos(v.z * 0.13) + Math.sin(v.x * 0.37 + v.z * 0.29) * 0.5 + Math.sin(v.x * 0.9 - v.z * 0.7) * 0.25;
    const k = 1 + (n * 2.4) / r;
    pos.setXYZ(i, v.x * k, v.y * k, v.z * k);
    // Dark basalt, browner in its cracks, lighter on its bumps.
    const s = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(v.x * 0.53 + v.z * 0.41 + 2 * n));
    col.set([0.24 * s + 0.05 * n, 0.21 * s + 0.03 * n, 0.19 * s], i * 3);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return m;
}

/** Builds it for the ship's sphere `E` (its middle on the plan is the plant's too). */
export function buildFondoS2(E: EsferaNave): FondoS2 {
  const root = new THREE.Group();
  root.name = "s2-fondo";
  // ── The plant's ISS racks ──
  const P = plantaEnMundo(E.x, E.z);
  const racks: EclssRackModel[] = [];
  for (const p of P.piezas) {
    if (!p.rack) continue;
    const m = eclssRackModel(p.rack, { scale: 1 });
    m.setState("ok");
    // Facing the floor's middle (its rot: π faces −z), its front at its footprint's edge, at half its height.
    const aisle = new THREE.Vector3(-Math.sin(p.rot), 0, -Math.cos(p.rot)).multiplyScalar(-1);
    mountOnWall(m, new THREE.Vector3(p.wx + (aisle.x * p.d) / 2, P.y + p.h / 2, p.wz + (aisle.z * p.d) / 2), aisle);
    m.group.name = `s2-${p.id}`;
    root.add(m.group);
    racks.push(m);
  }
  // ── The excavation round the shaft's mouth ──
  const boca = bocaDelPozo(E, 0);
  const dir = new THREE.Vector3(boca.dir.x, boca.dir.y, boca.dir.z);
  const centro = new THREE.Vector3(E.x, E.y, E.z);
  // Not fogged, as the painted sky round it (the water's fog would wash it to grey).
  const roca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true, side: THREE.BackSide, fog: false });
  // The rock is ~4 m in from the sphere (the painting's lining is cut there); open where the shaft goes up.
  const ROCA = 4;
  const hueco = (ENTRADA_S2.pozoR + ENTRADA_S2.revestimiento) / (E.r - ROCA);
  const cap = casquete(E.r - ROCA, hueco, ENTRADA_S2.rocaR / E.r, dir, roca);
  cap.position.copy(centro);
  cap.name = "s2-roca-excavada";
  // In front of the painted sky (drawn 1,1 m outside the sphere), behind the water's things.
  cap.renderOrder = -1;
  root.add(cap);
  const up = (k: number) => new THREE.Vector3(boca.x, boca.y, boca.z).addScaledVector(dir, k);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  // The shaft's lining: concrete, up through the rock to the sea floor's lock-house (60 m), open at the mouth.
  const R = ENTRADA_S2.pozoR;
  const largo = 64;
  const pozo = new THREE.Mesh(new THREE.CylinderGeometry(R + ENTRADA_S2.revestimiento, R + ENTRADA_S2.revestimiento, largo, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x6f6c66, roughness: 0.95, side: THREE.DoubleSide, fog: false }));
  pozo.quaternion.copy(q);
  pozo.position.copy(up(largo / 2 - ROCA - 3));
  pozo.name = "s2-pozo";
  root.add(pozo);
  // Its collar at the mouth: a ring of concrete on the rock, and its lamps.
  const collar = new THREE.Mesh(new THREE.TorusGeometry(R + ENTRADA_S2.revestimiento + 0.8, 1.1, 10, 40), new THREE.MeshStandardMaterial({ color: 0xb3afa6, roughness: 0.9, fog: false }));
  collar.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
  collar.position.copy(up(-ROCA - 0.6));
  collar.name = "s2-pozo-brocal";
  root.add(collar);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff1c8, fog: false });
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize();
  const side2 = new THREE.Vector3().crossVectors(dir, side).normalize();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), lampMat);
    lamp.position.copy(up(-ROCA - 1.4)).addScaledVector(side, Math.cos(a) * (R + 2.6)).addScaledVector(side2, Math.sin(a) * (R + 2.6));
    root.add(lamp);
  }
  const luz = new THREE.PointLight(0xfff1c8, 2.2, 160, 1.2);
  luz.position.copy(up(-14));
  root.add(luz);
  // The water lock's inner gate, closing the shaft's mouth: a steel disc with its yellow ring and its wheel.
  const gate = new THREE.Group();
  gate.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.6, 32), new THREE.MeshStandardMaterial({ color: 0x5f666e, metalness: 0.5, roughness: 0.5, fog: false })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R - 0.4, 0.35, 8, 40), new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.6, fog: false }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.35;
  gate.add(ring);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.15, 8, 24), new THREE.MeshStandardMaterial({ color: 0x2b2f35 }));
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = -0.5;
  gate.add(wheel);
  gate.quaternion.copy(q);
  // Flush with the rock, in its collar: the shaft past it is in the rock (and behind the painted sky).
  gate.position.copy(up(-ROCA - 1));
  gate.name = "s2-esclusa-compuerta";
  root.add(gate);
  return {
    root,
    racks,
    tick(dt: number) {
      for (const r of racks) r.tick(dt);
    },
  };
}
