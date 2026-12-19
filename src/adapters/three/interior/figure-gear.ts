import * as THREE from "three";
import { ellipsoid, faceZ, HEAD, lathe, merge, tint } from "./figure-parts";
import type { FigureLook } from "./figure";

/**
 * What a person wears on the head, in one vertex-coloured geometry (head frame): glasses (square, round or dark),
 * a beanie with its folded cuff (Kushal's), a cap with its logo, a turban with its stripe (Sadhguru's), the cook's hat,
 * earrings and a nose ring (Doménica's). Undefined if nothing.
 */
export function headGear(l: FigureLook): THREE.BufferGeometry | undefined {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, c: number) => parts.push(tint(g, c));
  const P = Math.PI;
  if (l.glasses !== undefined) {
    const y = 0.136;
    for (const s of [1, -1]) {
      const x = 0.037 * s;
      const z = faceZ(x, y, l.jaw) + 0.012;
      const rim = new THREE.TorusGeometry(0.021, 0.0026, 3, l.roundGlasses ? 12 : 4);
      if (!l.roundGlasses) rim.rotateZ(P / 4).scale(1.05, 0.72, 1);
      add(rim.rotateY(0.25 * s).translate(x, y, z), l.glasses);
      if (l.sunglasses) add(new THREE.CircleGeometry(0.02, l.roundGlasses ? 16 : 4).rotateZ(l.roundGlasses ? 0 : P / 4).scale(1.05, l.roundGlasses ? 1 : 0.72, 1).rotateY(0.25 * s).translate(x, y, z - 0.001), 0x14161a);
      // The arm back to the ear.
      add(new THREE.BoxGeometry(0.004, 0.004, 0.1).translate(0.092 * s, y + 0.004, z - 0.055), l.glasses);
    }
    add(new THREE.BoxGeometry(0.02, 0.003, 0.003).translate(0, 0.14, faceZ(0, 0.14, l.jaw) + 0.01), l.glasses);
  }
  if (l.beanie !== undefined) {
    // The knitted crown, and the folded cuff round the forehead.
    add(ellipsoid(HEAD.rx * 1.16, HEAD.ry * 0.95, HEAD.rz * 1.14, 0, HEAD.y + 0.045, -0.004, 14, 9).translate(0, 0, 0), l.beanie);
    const cuff = lathe([[-0.025, 0.108], [0.0, 0.112], [0.025, 0.108]], 1, 14);
    cuff.scale(1, 1, HEAD.rz / HEAD.rx);
    add(cuff.translate(0, 0.205, -0.002), mix(l.beanie, 0x000000, 0.15));
  }
  if (l.cap) {
    add(ellipsoid(HEAD.rx * 1.12, HEAD.ry * 0.7, HEAD.rz * 1.1, 0, HEAD.y + 0.07, 0, 14, 9), l.cap[0]);
    const brim = new THREE.CylinderGeometry(0.075, 0.075, 0.008, 18, 1, false, -P / 2, P);
    brim.scale(1, 1, 1.2);
    add(brim.translate(0, 0.205, 0.095), l.cap[0]);
    add(new THREE.CircleGeometry(0.022, 12).translate(0, 0.25, HEAD.rz * 1.1 + 0.002), l.cap[1]);
  }
  if (l.hairStyle === "turbante" && l.turban) {
    for (let i = 0; i < 4; i++) {
      const t = new THREE.TorusGeometry(0.1 - i * 0.012, 0.032, 5, 14).rotateX(P / 2 - 0.15 + i * 0.05);
      t.scale(1, 1, 1.1);
      add(t.translate(0, 0.2 + i * 0.03, -0.01 + i * 0.002), l.turban[0]);
    }
    add(ellipsoid(0.08, 0.04, 0.085, 0, 0.29, 0), l.turban[0]);
    add(new THREE.TorusGeometry(0.104, 0.008, 5, 22).rotateX(P / 2 - 0.1).scale(1, 1, 1.1).translate(0, 0.225, 0.004), l.turban[1]);
  }
  if (l.hairStyle === "gorro-cocinero") {
    add(lathe([[0.19, 0.11], [0.24, 0.11], [0.29, 0.13], [0.37, 0.135], [0.4, 0]], 1, 12), 0xffffff);
  }
  if (l.earring) for (const s of [1, -1]) add(new THREE.TorusGeometry(0.01, 0.0022, 5, 12).rotateY(P / 2).translate(0.097 * s, 0.095, -0.002), 0xd9c060);
  if (l.noseRing) add(new THREE.TorusGeometry(0.0065, 0.0016, 5, 12).rotateY(P / 2 - 0.4).translate(0.011, 0.091, faceZ(0, 0.096, l.jaw) + 0.006), 0xd8dade);
  return parts.length ? merge(parts) : undefined;
}

function mix(a: number, b: number, k: number): number {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
