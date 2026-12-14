import * as THREE from "three";
import { ENTRADA_S2 } from "@modules/aerial-sanctuary/data/fondo-marino";
import { ESCLUSA_S2, FUERA_DE_LA_ESCLUSA, bocaDelPozo, compuertasAbiertas, enElPozo, plantaEnMundo, type EsferaNave } from "@modules/aerial-sanctuary/data/planta-s2";
import { limitingFactor } from "./limiting-factor";
import { textSign } from "./interior/sign";
import { eclssRackModel, mountOnWall, type EclssRackModel } from "./eclss-racks";

/**
 * SANCTUARY 2 UNDER THE SEA FLOOR, DRAWN (D65, T65; docs/design/santuario2.md «Fondo marino y autosustento»):
 *
 * - the ISS racks of its plant (the same models as the ISS's, adapters/three/eclss-racks.ts), standing on its floor
 *   (sanctuary 1's crops, spirulina and compost there are drawn by sanctuary 1's scene, as its floors' things);
 * - where the excavation shows: round the mouth of the entrance's shaft the painted sky (the Milky Way, Berón's) is cut
 *   and the bare rock it lines is seen, dark basalt; the shaft's concrete collar, its ring of lamps and the water lock's
 *   inner gate closing its mouth (D124: the upper gate, at the sphere's top; the submarine, the DSV Limiting Factor, waits under it). The rest of the sphere keeps its sky: the painting on the
 *   excavated rock (ficción), so the black hole, the solar system and the Milky Way stay in the ship.
 */
export interface FondoS2 {
  readonly root: THREE.Group;
  readonly racks: readonly EclssRackModel[];
  tick(dt: number): void;
  /**
   * D103 (T80): the submarine `k` m along the shaft's axis (data/planta-s2.ts viajeEsclusa), and the gates as they are
   * with it there (`cambiando`: the lock is changing its water). Returns her seat in its acrylic dome, and its yaw.
   */
  submarino(k: number, cambiando: boolean): { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number };
}

/** A spherical band of radius `r` round `dir`, from `hueco` to `ang` rad off it (open in the middle), seen from inside. */
export function casquete(r: number, hueco: number, ang: number, dir: THREE.Vector3, mat: THREE.Material): THREE.Mesh {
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
  // D124 (T96): no tunnel: just the lock's chamber, up to past its outer gate (before, T80: up the 60 m of rock to the
  // lock-house on the sea floor). Past the outer gate, the trench's scene (src/fondo-hadal.ts).
  const largo = FUERA_DE_LA_ESCLUSA + ROCA + 4;
  const pozo = new THREE.Mesh(new THREE.CylinderGeometry(R + ENTRADA_S2.revestimiento, R + ENTRADA_S2.revestimiento, largo, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x6f6c66, roughness: 0.95, side: THREE.DoubleSide, fog: false }));
  pozo.quaternion.copy(q);
  pozo.position.copy(up(largo / 2 - ROCA - 3));
  pozo.name = "s2-pozo";
  root.add(pozo);
  // Its collar at the mouth: a ring of concrete on the rock, and its lamps.
  const collar = new THREE.Mesh(new THREE.TorusGeometry(R + ENTRADA_S2.revestimiento + 0.8, Math.max(1.1, R * 0.05), 10, 64), new THREE.MeshStandardMaterial({ color: 0xb3afa6, roughness: 0.9, fog: false }));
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
    lamp.position.copy(up(-ROCA - 1.4)).addScaledVector(side, Math.cos(a) * (R + 2.6 + R * 0.05)).addScaledVector(side2, Math.sin(a) * (R + 2.6 + R * 0.05));
    root.add(lamp);
  }
  const luz = new THREE.PointLight(0xfff1c8, 2.2, 160 + 4 * R, 1.2);
  luz.position.copy(up(-14));
  root.add(luz);
  // T105 (D137: easy to find): its sign under it, like the plant's gate, seen from the floors far below.
  const cartel = textSign("⤒ Compuerta: al fondo del mar");
  // (D146: as big for the ship ×3, read from its middle.)
  cartel.scale.multiplyScalar(16 * (E.r / 1025));
  cartel.position.copy(up(-10));
  cartel.name = "s2-compuerta-arriba-cartel";
  root.add(cartel);
  // The water lock's two gates (D103, T80: inner at the mouth, outer above the chamber): each two steel leaves with a
  // yellow ring and a wheel, that slide apart into the rock to open.
  const acero = new THREE.MeshStandardMaterial({ color: 0x5f666e, metalness: 0.5, roughness: 0.5, fog: false, side: THREE.DoubleSide });
  const amarillo = new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.6, fog: false });
  // D146 (T110): the leaves as thick as the Panama locks' rolling gates for their span (ESCLUSA_S2.hojaGrosor), in a
  // steel frame (its ring round the opening and the rails the leaves slide on, into their niches in the rock).
  const G = ESCLUSA_S2.hojaGrosor;
  const compuerta = (k: number, name: string) => {
    const g = new THREE.Group();
    const hojas: THREE.Mesh[] = [];
    for (const lado of [-1, 1]) {
      const hoja = new THREE.Mesh(new THREE.CylinderGeometry(R, R, G, 48, 1, false, lado < 0 ? 0 : Math.PI, Math.PI), acero);
      g.add(hoja);
      hojas.push(hoja);
    }
    const t = Math.max(0.35, R * 0.02);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R - 2 * t, t, 8, 64), amarillo);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -G / 2 - t;
    g.add(ring);
    // The frame: a steel ring round the opening, set in the rock, and the two rails across it.
    const marco = new THREE.Mesh(new THREE.TorusGeometry(R + 1.5 * t, 2 * t, 10, 64), acero);
    marco.rotation.x = Math.PI / 2;
    g.add(marco);
    for (const lado of [-1, 1]) {
      const riel = new THREE.Mesh(new THREE.BoxGeometry(3.2 * R, G * 0.25, 3 * t), acero);
      riel.position.set(0, -G / 2 - t, lado * (R + 2 * t));
      g.add(riel);
    }
    g.quaternion.copy(q);
    g.position.copy(up(k));
    g.name = name;
    root.add(g);
    // The leaves (the x ≥ 0 half and the other) open along the gate's local x.
    return (abierta: number) => {
      hojas[0]!.position.set(abierta * R * 1.05, 0, 0);
      hojas[1]!.position.set(-abierta * R * 1.05, 0, 0);
    };
  };
  // Flush with the rock, in its collar: the shaft past it is in the rock (and behind the painted sky).
  const interior = compuerta(-ROCA - 1, "s2-esclusa-compuerta");
  const exterior = compuerta(ESCLUSA_S2.compuertaExterior, "s2-esclusa-compuerta-exterior");
  let abiertaI = 0;
  let abiertaE = 0;
  let quiereI = 0;
  let quiereE = 0;
  // Inside: lamps every 10 m up the shaft and a ladder of rungs up its wall (real: the shafts of Forsmark's SFR).
  const lamparas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), lampMat, Math.ceil(largo / 10) * 4);
  let nl = 0;
  const M = new THREE.Matrix4();
  for (let k = 2; k < largo - ROCA; k += 10)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const p = up(k).addScaledVector(side, Math.cos(a) * (R - 0.3)).addScaledVector(side2, Math.sin(a) * (R - 0.3));
      lamparas.setMatrixAt(nl++, M.compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
  lamparas.count = nl;
  lamparas.name = "s2-pozo-lamparas";
  root.add(lamparas);
  for (let k = 4; k < largo - ROCA; k += 30) {
    const l = new THREE.PointLight(0xfff1c8, 1.6, 40, 1.2);
    l.position.copy(up(k));
    root.add(l);
  }
  const peldano = new THREE.BoxGeometry(0.06, 0.06, 0.6);
  const peldanos = new THREE.InstancedMesh(peldano, new THREE.MeshStandardMaterial({ color: 0xd0c8a0, metalness: 0.4, roughness: 0.6, fog: false }), Math.ceil(largo / 0.3));
  let np = 0;
  for (let k = 0; k < largo - ROCA; k += 0.3) peldanos.setMatrixAt(np++, M.compose(up(k).addScaledVector(side, R - 0.25), q, new THREE.Vector3(1, 1, 1)));
  peldanos.count = np;
  peldanos.name = "s2-pozo-escala";
  root.add(peldanos);
  // Over the outer gate, the trench's black water (D124: the scene changes there).
  const negro = new THREE.Mesh(new THREE.CircleGeometry(R + 0.2, 32), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false }));
  negro.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
  negro.position.copy(up(largo - ROCA - 3.5));
  negro.name = "s2-esclusa-mar";
  root.add(negro);
  // D123 (T96): the submarine that goes that deep, the DSV Limiting Factor (adapters/three/limiting-factor.ts; before, sanctuary
  // 1's Triton 3300/3, only to 1 000 m), its own mesh so that it goes in and out of the lock.
  const sub = limitingFactor(false).group;
  sub.name = "s2-submarino";
  const yawSub = Math.atan2(-dir.x, -dir.z);
  sub.rotation.y = yawSub;
  root.add(sub);
  const ponerSub = (k: number) => {
    const p = enElPozo(E, k);
    sub.position.set(p.x, p.y - 1.2, p.z);
    return p;
  };
  ponerSub(-ENTRADA_S2.submarinoDentro);
  return {
    root,
    racks,
    tick(dt: number) {
      for (const r of racks) r.tick(dt);
      abiertaI += Math.sign(quiereI - abiertaI) * Math.min(Math.abs(quiereI - abiertaI), dt * 0.6);
      abiertaE += Math.sign(quiereE - abiertaE) * Math.min(Math.abs(quiereE - abiertaE), dt * 0.6);
      interior(abiertaI);
      exterior(abiertaE);
    },
    submarino(k: number, cambiando: boolean) {
      const c = compuertasAbiertas(k, cambiando);
      quiereI = c.interior ? 1 : 0;
      quiereE = c.exterior ? 1 : 0;
      const p = ponerSub(k);
      // Her seat, in its titanium sphere (low and to the front, its front towards −z).
      const f = new THREE.Vector3(0, 0, -0.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawSub);
      return { x: p.x + f.x, y: p.y - 1.2 + 0.85, z: p.z + f.z, yaw: yawSub };
    },
  };
}

/**
 * D103 (T80): the painted sky (s3-wall-art.ts, 1,1 m outside the sphere) hid the shaft's inside from the ship («el cielo
 * pintado tapa todo lo que hay más allá de la pared»: relevo de T65): its material leaves a round hole where the shaft
 * comes in, so the lock, its gates and the submarine in the shaft are seen from the water and the shaft from inside.
 */
export function abrirCieloAlPozo(mesh: THREE.Mesh, E: EsferaNave): void {
  const boca = bocaDelPozo(E, 0);
  const ang = (ENTRADA_S2.pozoR + ENTRADA_S2.revestimiento + 0.4) / E.r;
  const mat = mesh.material as THREE.Material;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.pozoC = { value: new THREE.Vector3(E.x, E.y, E.z) };
    sh.uniforms.pozoDir = { value: new THREE.Vector3(boca.dir.x, boca.dir.y, boca.dir.z) };
    sh.uniforms.pozoCos = { value: Math.cos(ang) };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPozoW;").replace("#include <project_vertex>", "#include <project_vertex>\nvPozoW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPozoW;\nuniform vec3 pozoC;\nuniform vec3 pozoDir;\nuniform float pozoCos;")
      .replace("void main() {", "void main() {\n  if (dot(normalize(vPozoW - pozoC), pozoDir) > pozoCos) discard;");
  };
  mat.needsUpdate = true;
}
