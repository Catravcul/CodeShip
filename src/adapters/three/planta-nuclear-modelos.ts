import * as THREE from "three";
import { EQUIPOS_PN, PLANTA_NUCLEAR, POZO_EVINCI, type EquipoPN } from "@modules/aerial-sanctuary/data/planta-nuclear";

/**
 * THE NUCLEAR PLANT'S MACHINES, DRAWN (D125, T97; data/planta-nuclear.ts EQUIPOS_PN, each from its source): every piece
 * at its real size, with its parts (reglas.md §1.7: from its source, its parts, three colours or more, nothing in the air).
 * The many small repeated parts (fuel elements, radiator fins, railing posts, dosimeters, pins) are instanced; the
 * detailed insides (the control room's desks, the consoles' screens) go in a LOD that drops them far away. The moving
 * parts the challenges act out are returned as handles (`PartesPN`). Shared geometries and materials, so few draw calls.
 */

const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1, ...o });
export const MAT_PN = {
  hormigon: mat(0xa29d94, { roughness: 0.95 }),
  hormigonOscuro: mat(0x6f6b65, { roughness: 0.95 }),
  acero: mat(0x7a828a, { metalness: 0.55, roughness: 0.45 }),
  aceroOscuro: mat(0x3f454b, { metalness: 0.5, roughness: 0.5 }),
  inox: mat(0xc4cacf, { metalness: 0.7, roughness: 0.3 }),
  blanco: mat(0xeceae4),
  gris: mat(0xb4b7ba),
  azul: mat(0x2c5d8f),
  verde: mat(0x3d7a4e),
  amarillo: mat(0xe8bf1c),
  naranja: mat(0xd9692b),
  rojo: mat(0xb8322a),
  magenta: mat(0xa0368f),
  negro: mat(0x1d1f22),
  madera: mat(0x9c6b3e),
  plomo: mat(0x5c6066, { metalness: 0.6, roughness: 0.5 }),
  grafito: mat(0x2e2f31, { roughness: 0.8 }),
  cobre: mat(0xb87333, { metalness: 0.7, roughness: 0.35 }),
  laton: mat(0xc9a64a, { metalness: 0.8, roughness: 0.3 }),
  aluminio: mat(0xd5dde2, { metalness: 0.6, roughness: 0.35 }),
  vidrio: new THREE.MeshStandardMaterial({ color: 0xbfe0ec, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, depthWrite: false }),
  vidrioPlomo: new THREE.MeshStandardMaterial({ color: 0xd6a84a, transparent: true, opacity: 0.55, roughness: 0.1, emissive: 0x3a2a08 }),
  luz: new THREE.MeshBasicMaterial({ color: 0xfff6dc }),
  pantalla: new THREE.MeshBasicMaterial({ color: 0x0d2433 }),
  ledVerde: new THREE.MeshBasicMaterial({ color: 0x2cff6a }),
  ledRojo: new THREE.MeshBasicMaterial({ color: 0xff3020 }),
  ledAmbar: new THREE.MeshBasicMaterial({ color: 0xffb020 }),
  ledApagado: new THREE.MeshBasicMaterial({ color: 0x23282c }),
} as const;
const M = MAT_PN;

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
const CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);

/** A box of w × h × d with its base at y (its middle at x, z). */
export function caja(p: THREE.Object3D, w: number, h: number, dd: number, m: THREE.Material, x: number, y: number, z: number, ry = 0): THREE.Mesh {
  const o = new THREE.Mesh(BOX, m);
  o.scale.set(w, h, dd);
  o.position.set(x, y + h / 2, z);
  o.rotation.y = ry;
  p.add(o);
  return o;
}
/** An upright cylinder of radius r and height h with its base at y. */
export function cil(p: THREE.Object3D, r: number, h: number, m: THREE.Material, x: number, y: number, z: number, lados: 8 | 20 = 20): THREE.Mesh {
  const o = new THREE.Mesh(lados === 8 ? CYL8 : CYL, m);
  o.scale.set(r, h, r);
  o.position.set(x, y + h / 2, z);
  p.add(o);
  return o;
}
/** A lying cylinder along x (`eje` "x") or z, its axis at height y. */
function tumbado(p: THREE.Object3D, r: number, largo: number, m: THREE.Material, x: number, y: number, z: number, eje: "x" | "z"): THREE.Mesh {
  const o = new THREE.Mesh(CYL, m);
  o.scale.set(r, largo, r);
  o.position.set(x, y, z);
  if (eje === "x") o.rotation.z = Math.PI / 2;
  else o.rotation.x = Math.PI / 2;
  p.add(o);
  return o;
}

/** A screen drawn on a canvas: `draw` paints it (call `refresh` after a change). */
export class Pantalla {
  readonly mesh: THREE.Mesh;
  readonly ctx: CanvasRenderingContext2D;
  readonly tex: THREE.CanvasTexture;
  constructor(w: number, h: number, px = 256, readonly draw?: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
    const c = document.createElement("canvas");
    c.width = px;
    c.height = Math.max(16, Math.round((px * h) / w));
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex }));
    this.refresh();
  }
  refresh(): void {
    const c = this.ctx.canvas;
    this.ctx.fillStyle = "#06141c";
    this.ctx.fillRect(0, 0, c.width, c.height);
    this.draw?.(this.ctx, c.width, c.height);
    this.tex.needsUpdate = true;
  }
}

/** A mimic diagram: lines, boxes and numbers, deterministic from `seed` (the control room's boards). */
function mimico(seed: number, titulo: string): (c: CanvasRenderingContext2D, W: number, H: number) => void {
  return (c, W, H) => {
    c.strokeStyle = "#3fb6e0";
    c.lineWidth = 3;
    let s = seed;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 9; i++) {
      const x = 20 + r() * (W - 80);
      const y = 40 + r() * (H - 70);
      c.strokeRect(x, y, 30 + r() * 40, 18 + r() * 20);
      c.beginPath();
      c.moveTo(x + 20, y + 10);
      c.lineTo(x + 20 + (r() - 0.5) * 160, y + 10 + (r() - 0.5) * 60);
      c.stroke();
    }
    c.fillStyle = "#9fe8b0";
    c.font = "bold 16px monospace";
    c.fillText(titulo, 10, 22);
    for (let i = 0; i < 5; i++) c.fillText(`${(r() * 900 + 100).toFixed(0)}`, W - 70, 50 + i * 22);
  };
}

/** A detail group shown only near (THREE.LOD): far, `lejos` (or nothing). */
function cerca(detalle: THREE.Object3D, dist: number, lejos?: THREE.Object3D): THREE.LOD {
  const l = new THREE.LOD();
  l.addLevel(detalle, 0);
  l.addLevel(lejos ?? new THREE.Object3D(), dist);
  return l;
}

/** The moving parts the challenges and the clock act out. */
export interface PartesPN {
  /** The portal's lamp: "fondo" (measuring, amber), "alarma" (red), "ok" (green) or off; its check source. */
  portal?: { luz(e: "apagado" | "fondo" | "alarma" | "ok"): void; fuente: THREE.Object3D };
  /** The TRIGA: its rods' drives (0 in, 1 out) and its glow (0–1). */
  triga?: { barras(b: readonly number[]): void; brillo(k: number): void; luz: THREE.PointLight };
  consolaTriga?: Pantalla;
  ventilacion?: { dp(k: number): void; tren(a: boolean): void; puerta(k: number): void; filtro(k: number, nuevo: boolean): void; bolsa: THREE.Object3D; niebla: THREE.Object3D };
  ciclotron?: { haz(on: boolean): void; linea(k: number): void; celda(on: boolean): void; vial: THREE.Object3D };
  pendulo?: { poner(angPlano: number, fase: number, caidos: number): void };
}

/** Builds the piece `e` (its middle at the origin, floor at 0); its moving parts go to `partes`. */
export function modeloPN(e: EquipoPN, partes: PartesPN): THREE.Object3D {
  const g = new THREE.Group();
  g.name = `pn-${e.id}`;
  const f = MODELOS[e.id] ?? MODELOS[e.id.replace(/-\d+$/, "")];
  if (f) f(g, e, partes);
  else caja(g, e.w, e.h, e.d, M.gris, 0, 0, 0);
  g.position.set(e.x, 0, e.z);
  return g;
}

type Modelo = (g: THREE.Group, e: EquipoPN, partes: PartesPN) => void;

const MODELOS: Readonly<Record<string, Modelo>> = {
  // ── Acceso ──
  taquilla: (g, e) => {
    caja(g, e.w, e.h, e.d, M.gris, 0, 0, 0);
    caja(g, e.w + 0.1, 0.06, e.d + 0.05, M.aceroOscuro, 0, e.h, 0);
    // 4 rows × 16 dosimeters in their slots (instanced), each one's badge colour.
    const n = 64;
    const im = new THREE.InstancedMesh(BOX, M.amarillo, n);
    const T = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const c = i % 16;
      const r = Math.floor(i / 16);
      T.compose(new THREE.Vector3(-e.w / 2 + 0.2 + c * ((e.w - 0.4) / 15), 0.7 + r * 0.3, e.d / 2 + 0.02), new THREE.Quaternion(), new THREE.Vector3(0.06, 0.09, 0.02));
      im.setMatrixAt(i, T);
      im.setColorAt(i, new THREE.Color(i % 7 === 0 ? 0xe04040 : i % 5 === 0 ? 0x3a80d0 : 0xe8bf1c));
    }
    g.add(im);
    caja(g, 1.2, 0.3, 0.02, M.magenta, 0, 1.75, e.d / 2 + 0.01);
  },
  portal: (g, e, partes) => {
    // Two side columns with their detectors, a base plate with the foot sensors and a top with its lamp.
    for (const s of [-1, 1]) {
      caja(g, e.w, e.h, 0.22, M.blanco, 0, 0, (s * e.d) / 2);
      caja(g, 0.5, 1.1, 0.04, M.gris, 0, 0.6, (s * e.d) / 2 - s * 0.13);
      caja(g, 0.16, 0.24, 0.12, M.negro, 0.25, 1.1, (s * e.d) / 2 - s * 0.17);
    }
    caja(g, e.w, 0.08, e.d, M.aceroOscuro, 0, 0, 0);
    caja(g, e.w, 0.25, e.d + 0.22, M.blanco, 0, e.h - 0.25, 0);
    caja(g, 0.5, 0.3, 0.05, M.pantalla, -e.w / 2 + 0.05, 1.5, e.d / 2 - 0.11, Math.PI / 2);
    const lamp = cil(g, 0.08, 0.16, M.ledApagado, 0, e.h, 0);
    const fuente = caja(g, 0.08, 0.05, 0.08, M.amarillo, 0.25, 1.0, 0);
    fuente.visible = false;
    if (e.reto)
      partes.portal = {
        fuente,
        luz: (q) => {
          lamp.material = q === "alarma" ? M.ledRojo : q === "ok" ? M.ledVerde : q === "fondo" ? M.ledAmbar : M.ledApagado;
        },
      };
  },
  ducha: (g, e) => {
    caja(g, e.w, 0.12, e.d, M.blanco, 0, 0, 0);
    cil(g, 0.03, 2.3, M.inox, -e.w / 2 + 0.1, 0, 0);
    tumbado(g, 0.025, 0.6, M.inox, -e.w / 2 + 0.4, 2.3, 0, "x");
    cil(g, 0.12, 0.05, M.inox, -e.w / 2 + 0.7, 2.2, 0);
    caja(g, 0.35, 0.5, 0.15, M.amarillo, e.w / 2 - 0.2, 1.3, -e.d / 2 + 0.1);
  },
  // ── Central ──
  "sala-control": (g, e) => {
    const W = e.w;
    const D = e.d;
    const H = e.h;
    // Glass walls on a steel frame; the door in the south wall (2 m).
    caja(g, W, 0.1, D, M.gris, 0, 0, 0);
    caja(g, W, 0.15, D, M.blanco, 0, H, 0);
    for (const [w, dd, x, z] of [[W, 0.08, 0, D / 2], [0.08, D, -W / 2, 0], [0.08, D, W / 2, 0], [W / 2 - 1, 0.08, -W / 4 - 0.5, -D / 2], [W / 2 - 1, 0.08, W / 4 + 0.5, -D / 2]] as const) caja(g, w, H, dd, M.vidrio, x, 0, z);
    for (let x = -W / 2; x <= W / 2 + 0.01; x += 2) caja(g, 0.1, H, 0.1, M.aceroOscuro, x, 0, -D / 2);
    // Inside, near only: the boards along the north wall, three operators' desks and the shift supervisor's.
    const d = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const x = -W / 2 + 1.75 + i * 3.5;
      caja(d, 3.2, 2.6, 0.5, M.gris, x, 0, D / 2 - 0.4);
      const p = new Pantalla(3, 1.4, 256, mimico(17 + i * 31, ["REACTOR", "TUBOS DE CALOR", "BRAYTON", "RED 6,3 kV"][i]!));
      p.mesh.position.set(x, 1.85, D / 2 - 0.64);
      p.mesh.rotation.y = Math.PI;
      d.add(p.mesh);
      // Its row of switches and lamps.
      for (let k = 0; k < 6; k++) caja(d, 0.12, 0.12, 0.04, k % 3 === 0 ? M.ledVerde : k % 3 === 1 ? M.ledAmbar : M.rojo, x - 1.2 + k * 0.48, 0.9, D / 2 - 0.66);
    }
    for (let i = 0; i < 3; i++) {
      const x = -4 + i * 4;
      caja(d, 2.4, 0.75, 1, M.blanco, x, 0, 1.2);
      for (const k of [-0.7, 0, 0.7]) {
        caja(d, 0.6, 0.38, 0.04, M.negro, x + k, 0.95, 1.5);
        caja(d, 0.55, 0.32, 0.01, M.pantalla, x + k, 0.98, 1.47);
      }
      cil(d, 0.25, 0.5, M.azul, x, 0, 0.2, 8);
      caja(d, 0.5, 0.6, 0.08, M.azul, x, 0.5, -0.05);
    }
    caja(d, 2, 0.75, 1, M.madera, 0, 0, -2.5);
    caja(d, 0.6, 0.38, 0.04, M.negro, 0, 0.95, -2.2);
    cil(d, 0.25, 0.5, M.negro, 0, 0, -3.2, 8);
    g.add(cerca(d, 40));
  },
  "pozo-evinci": (g, e) => {
    const R = POZO_EVINCI.r;
    const hondo = POZO_EVINCI.hondo;
    // The concrete curb and its railing, the shaft's lining down to the reactor's cavern, its lamps, and the reactor.
    const curb = new THREE.Mesh(new THREE.TorusGeometry(R + 0.25, 0.25, 6, 40), M.hormigon);
    curb.rotation.x = Math.PI / 2;
    curb.position.y = 0.2;
    g.add(curb);
    const postes = new THREE.InstancedMesh(CYL8, M.amarillo, 32);
    const T = new THREE.Matrix4();
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      postes.setMatrixAt(i, T.compose(new THREE.Vector3(Math.cos(a) * (R + 0.45), 0.55, Math.sin(a) * (R + 0.45)), new THREE.Quaternion(), new THREE.Vector3(0.03, 1.1, 0.03)));
    }
    g.add(postes);
    for (const y of [0.6, 1.1]) {
      const pas = new THREE.Mesh(new THREE.TorusGeometry(R + 0.45, 0.03, 4, 48), M.amarillo);
      pas.rotation.x = Math.PI / 2;
      pas.position.y = y;
      g.add(pas);
    }
    const forro = new THREE.Mesh(new THREE.CylinderGeometry(R, R, hondo, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xb5afa4, roughness: 0.95, side: THREE.BackSide }));
    forro.position.y = -hondo / 2;
    g.add(forro);
    const fondo = new THREE.Mesh(new THREE.CircleGeometry(R, 32), M.hormigonOscuro);
    fondo.rotation.x = -Math.PI / 2;
    fondo.position.y = -hondo;
    g.add(fondo);
    const lamps = new THREE.InstancedMesh(BOX, M.luz, 24);
    for (let i = 0; i < 24; i++) {
      const a = (i % 6) * (Math.PI / 3);
      lamps.setMatrixAt(i, T.compose(new THREE.Vector3(Math.cos(a) * (R - 0.08), -2 - Math.floor(i / 6) * 5, Math.sin(a) * (R - 0.08)), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a), new THREE.Vector3(0.1, 0.5, 0.25)));
    }
    g.add(lamps);
    // The eVinci at the bottom: its vessel lying in its cradle (~2 m Ø × 6 m: ours, from «se lleva en contenedores»),
    // its heat-pipe head and the canister of its power conversion's hot leg going up the shaft.
    const r = new THREE.Group();
    caja(r, 6.6, 0.6, 2.6, M.aceroOscuro, 0, 0, 0);
    tumbado(r, 1.0, 6, M.blanco, 0, 1.6, 0, "x");
    tumbado(r, 1.05, 0.25, M.azul, -2.4, 1.6, 0, "x");
    tumbado(r, 1.05, 0.25, M.azul, 2.4, 1.6, 0, "x");
    tumbado(r, 0.75, 0.8, M.inox, 3.4, 1.6, 0, "x");
    cil(r, 0.25, hondo - 3, M.inox, 3.4, 2.2, 0);
    caja(r, 0.8, 0.4, 0.05, M.amarillo, 0, 2.2, 1.0);
    r.position.y = -hondo;
    g.add(r);
    // Its cavern's light, seen from above.
    const luzR = new THREE.PointLight(0xfff4e0, 30, 26, 1.2);
    luzR.position.set(0, -hondo + 7, 0);
    g.add(luzR);
  },
  conversion: (g, e) => {
    // Its skid; the air heat exchanger (upright), the turbine and its compressor (lying, tapered), the generator and
    // the recuperator; the ducts.
    caja(g, e.w, 0.3, e.d, M.aceroOscuro, 0, 0, 0);
    cil(g, 1.1, 3.2, M.gris, -3.8, 0.3, 0);
    cil(g, 1.15, 0.2, M.naranja, -3.8, 2.6, 0);
    const tc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.95, 3, 20), M.inox);
    tc.rotation.z = Math.PI / 2;
    tc.position.set(-0.6, 1.4, 0);
    g.add(tc);
    caja(g, 2.4, 1.8, 1.6, M.verde, 2.2, 0.3, 0);
    caja(g, 0.7, 1.2, 1.0, M.aceroOscuro, 3.9, 0.3, 0);
    caja(g, 1.8, 2.2, 1.6, M.gris, 0.2, 0.3, -1.1);
    tumbado(g, 0.35, 3.4, M.aluminio, -2.2, 2.6, 0, "x");
    caja(g, 0.6, 0.3, 0.02, M.amarillo, 2.2, 1.6, 0.81);
  },
  calefaccion: (g, e) => {
    caja(g, e.w, 0.2, e.d, M.aceroOscuro, 0, 0, 0);
    // A plate exchanger: its frame and 40 plates (instanced), the four nozzles; pipes up.
    caja(g, 0.3, 2.4, 1.4, M.azul, -2, 0.2, 0);
    caja(g, 0.3, 2.4, 1.4, M.azul, 2, 0.2, 0);
    const n = 40;
    const im = new THREE.InstancedMesh(BOX, M.inox, n);
    const T = new THREE.Matrix4();
    for (let i = 0; i < n; i++) im.setMatrixAt(i, T.compose(new THREE.Vector3(-1.8 + (i * 3.6) / n, 1.3, 0), new THREE.Quaternion(), new THREE.Vector3(0.05, 2.0, 1.2)));
    g.add(im);
    tumbado(g, 0.06, 4.4, M.inox, 0, 2.4, 0.4, "x");
    tumbado(g, 0.06, 4.4, M.inox, 0, 2.4, -0.4, "x");
    for (const [x, z, m] of [[-2.4, 0.4, M.rojo], [-2.4, -0.4, M.azul], [2.4, 0.4, M.rojo], [2.4, -0.4, M.azul]] as const) cil(g, 0.12, 0.4, m, x, 0.4, z);
    for (const [x, m] of [[-2.6, M.rojo], [2.6, M.azul]] as const) cil(g, 0.15, 2.8, m, x, 0.2, 2);
  },
  // ── Servicios ──
  subestacion: (g, e) => {
    caja(g, e.w, 0.2, e.d, M.hormigon, 0, 0, 0);
    for (const x of [-2.5, 2.5]) {
      // A transformer: its tank, its radiator fins (instanced), three bushings and its conservator.
      caja(g, 2.2, 2.2, 1.6, M.gris, x, 0.2, -0.6);
      const fins = new THREE.InstancedMesh(BOX, M.gris, 20);
      const T = new THREE.Matrix4();
      for (let i = 0; i < 20; i++) fins.setMatrixAt(i, T.compose(new THREE.Vector3(x - 1 + (i % 10) * 0.22, 1.2, i < 10 ? 0.4 : -1.6), new THREE.Quaternion(), new THREE.Vector3(0.04, 1.7, 0.4)));
      g.add(fins);
      for (let k = -1; k <= 1; k++) cil(g, 0.08, 0.7, M.naranja, x + k * 0.6, 2.4, -0.6, 8);
      tumbado(g, 0.25, 1.6, M.gris, x, 3.1, -1.2, "x");
      caja(g, 0.5, 0.3, 0.02, M.amarillo, x, 1.2, 0.21 - 0.6 + 0.8);
    }
    // The medium-voltage cabinets, along the back.
    for (let i = 0; i < 8; i++) {
      const x = -e.w / 2 + 0.7 + i * 1.22;
      caja(g, 1.15, 2.3, 0.9, M.blanco, x, 0.2, e.d / 2 - 0.6);
      caja(g, 0.3, 0.2, 0.02, M.pantalla, x, 1.6, e.d / 2 - 1.06);
      caja(g, 0.08, 0.08, 0.02, i % 2 ? M.ledVerde : M.ledRojo, x + 0.3, 1.9, e.d / 2 - 1.06);
    }
  },
  diesel: (g, e) => {
    for (const z of [-1.7, 1.7]) {
      // A genset: base, engine (V16 block), alternator, radiator; its exhaust up to the vault (ducted out with the air).
      caja(g, e.w, 0.3, 2.2, M.aceroOscuro, 0, 0, z);
      caja(g, 3.4, 1.7, 1.6, M.amarillo, -0.8, 0.3, z);
      caja(g, 1.6, 1.5, 1.4, M.negro, 1.9, 0.3, z);
      caja(g, 0.6, 2.2, 2, M.gris, -3.4, 0.3, z);
      cil(g, 0.22, 9.5, M.aceroOscuro, -0.8, 2, z + 0.5);
      tumbado(g, 0.3, 1.2, M.inox, -0.8, 2.2, z + 0.5, "x");
    }
  },
  "almacen-seco": (g, e) => {
    caja(g, e.w, 0.4, e.d, M.hormigon, 0, 0, 0);
    // Three casks of steel and concrete (Holtec HI-STORM: ~3,4 m Ø, ~6 m), their vents at foot and top, and the fence.
    for (const x of [-3.7, 0, 3.7]) {
      cil(g, 1.7, 5.6, M.hormigon, x, 0.4, 0);
      cil(g, 1.72, 0.3, M.acero, x, 5.8, 0);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        caja(g, 0.5, 0.3, 0.05, M.negro, x + Math.cos(a) * 1.71, 0.6, Math.sin(a) * 1.71, -a + Math.PI / 2);
        caja(g, 0.5, 0.3, 0.05, M.negro, x + Math.cos(a) * 1.71, 5.2, Math.sin(a) * 1.71, -a + Math.PI / 2);
      }
      caja(g, 0.6, 0.6, 0.02, M.amarillo, x, 3, 1.72);
    }
    const n = 30;
    const post = new THREE.InstancedMesh(CYL8, M.aceroOscuro, n);
    const T = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const per = 2 * (e.w + e.d);
      let u = (i / n) * per;
      let x: number;
      let z: number;
      if (u < e.w) [x, z] = [-e.w / 2 + u, -e.d / 2];
      else if ((u -= e.w) < e.d) [x, z] = [e.w / 2, -e.d / 2 + u];
      else if ((u -= e.d) < e.w) [x, z] = [e.w / 2 - u, e.d / 2];
      else [x, z] = [-e.w / 2, e.d / 2 - (u - e.w)];
      post.setMatrixAt(i, T.compose(new THREE.Vector3(x, 1.2, z), new THREE.Quaternion(), new THREE.Vector3(0.04, 2.4, 0.04)));
    }
    g.add(post);
  },
  ventilacion: (g, e, partes) => {
    // Two trains (A, B): each a housing with its prefilter and HEPA, its door; the fan; the duct up the vault.
    caja(g, e.w, 0.2, e.d, M.aceroOscuro, 0, 0, 0);
    const lampA = caja(g, 0.12, 0.12, 0.03, M.ledVerde, -2.6, 2.3, e.d / 2);
    const lampB = caja(g, 0.12, 0.12, 0.03, M.ledApagado, -2.2, 2.3, e.d / 2);
    caja(g, 2.6, 2.2, e.d - 0.2, M.inox, -1.4, 0.2, 0);
    caja(g, 1.2, 2.0, e.d - 0.4, M.gris, 1.0, 0.2, 0);
    tumbado(g, 0.7, 1.2, M.azul, 2.4, 1.2, 0, "x");
    cil(g, 0.5, 8.6, M.aluminio, 2.4, 1.9, 0);
    // The housing's door (it swings on its left edge) and the filter behind it.
    const bisagra = new THREE.Group();
    bisagra.position.set(-2.7, 0.3, e.d / 2 - 0.08);
    caja(bisagra, 1.0, 1.8, 0.06, M.amarillo, 0.5, 0, 0);
    g.add(bisagra);
    const filtro = new THREE.Group();
    caja(filtro, 0.6, 0.6, 0.3, M.blanco, 0, 0, 0);
    caja(filtro, 0.62, 0.05, 0.32, M.aceroOscuro, 0, 0.58, 0);
    filtro.position.set(-2.2, 0.9, 0.1);
    g.add(filtro);
    const bolsa = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, transparent: true, opacity: 0.55, roughness: 0.4 }));
    bolsa.scale.set(1, 1.2, 0.8);
    bolsa.visible = false;
    g.add(bolsa);
    // The differential pressure gauge: a dial and its needle.
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), M.blanco);
    dial.position.set(-0.4, 1.9, e.d / 2 - 0.09);
    g.add(dial);
    const aguja = new THREE.Group();
    aguja.position.set(-0.4, 1.9, e.d / 2 - 0.08);
    caja(aguja, 0.015, 0.13, 0.01, M.rojo, 0, 0, 0);
    g.add(aguja);
    const niebla = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
    niebla.position.set(-1.4, 1.4, e.d / 2 + 0.4);
    niebla.visible = false;
    g.add(niebla);
    partes.ventilacion = {
      bolsa,
      niebla,
      dp: (k) => (aguja.rotation.z = 2.2 - 4.4 * k),
      tren: (a) => {
        lampA.material = a ? M.ledVerde : M.ledApagado;
        lampB.material = a ? M.ledApagado : M.ledVerde;
      },
      puerta: (k) => (bisagra.rotation.y = -k * 1.6),
      filtro: (k, nuevo) => {
        filtro.position.set(-2.2, 0.9, 0.1 + k * 1.6);
        (filtro.children[0] as THREE.Mesh).material = nuevo ? M.blanco : M.gris;
        bolsa.position.copy(filtro.position).add(new THREE.Vector3(0, 0.3, 0.1));
      },
    };
  },
  "toma-pasiva": (g, e) => {
    tumbado(g, 0.3, e.w, M.verde, 0, 0.5, 0, "x");
    for (const x of [-1, 0, 1]) {
      cil(g, 0.18, 0.6, M.verde, x, 0.5, 0);
      const v = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 16), M.rojo);
      v.rotation.x = Math.PI / 2;
      v.position.set(x, 1.15, 0);
      g.add(v);
      cil(g, 0.03, 0.15, M.acero, x, 1.0, 0, 8);
    }
    caja(g, e.w, 0.08, e.d, M.amarillo, 0, 0, 0);
  },
  "panel-roca": (g, e) => {
    for (const x of [-2.6, 0, 2.6]) {
      caja(g, 2.2, 0.75, 1, M.blanco, x, 0, 0);
      caja(g, 0.6, 0.38, 0.04, M.negro, x, 0.95, 0.3);
      cil(g, 0.25, 0.5, M.rojo, x, 0, -0.9, 8);
    }
    const p = new Pantalla(6, 2.2, 384, (c, W, H) => {
      c.fillStyle = "#9fe8b0";
      c.font = "bold 20px monospace";
      c.fillText("ROCA · EXTENSÓMETROS · SUMIDERO", 12, 28);
      c.strokeStyle = "#3fb6e0";
      c.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        for (let i = 0; i < 60; i++) c.lineTo(20 + (i * (W - 40)) / 60, 60 + k * 32 + Math.sin(i * 0.4 + k) * 6);
        c.stroke();
      }
      c.fillText("Agua que entra: 0,4 L/min · OK", 12, H - 14);
    });
    p.mesh.position.set(0, 2.6, 1.6);
    p.mesh.rotation.y = Math.PI;
    g.add(p.mesh);
    caja(g, 6.2, 2.4, 0.1, M.aceroOscuro, 0, 1.4, 1.68);
  },
  // ── Planta Atómica ──
  "piscina-triga": (g, e, partes) => {
    const P = PLANTA_NUCLEAR.piscina;
    const L = P.largo;
    const A = P.ancho;
    const H = P.hondo;
    // The concrete parapet round the pool (1 m) and its stainless lip.
    for (const [w, dd, x, z] of [[L + 0.8, 0.4, 0, A / 2 + 0.2], [L + 0.8, 0.4, 0, -A / 2 - 0.2], [0.4, A, L / 2 + 0.2, 0], [0.4, A, -L / 2 - 0.2, 0]] as const) {
      caja(g, w, 1, dd, M.hormigon, x, 0, z);
      caja(g, w, 0.05, dd, M.inox, x, 1, z);
    }
    // The tank inside: its walls, lighter near the top, bluer down (vertex colours), and its floor.
    const tanque = new THREE.Group();
    const wall = (w: number, x: number, z: number, ry: number) => {
      const geo = new THREE.PlaneGeometry(w, H + 1, 1, 8);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const col = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const k = (pos.getY(i) + (H + 1) / 2) / (H + 1);
        col.set([0.42 * k * k + 0.01, 0.52 * k * k + 0.04, 0.6 * k * k + 0.12], i * 3);
      }
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
      m.position.set(x, 1 - (H + 1) / 2, z);
      m.rotation.y = ry;
      tanque.add(m);
    };
    wall(L, 0, -A / 2, 0);
    wall(L, 0, A / 2, Math.PI);
    wall(A, -L / 2, 0, Math.PI / 2);
    wall(A, L / 2, 0, -Math.PI / 2);
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(L, A), new THREE.MeshStandardMaterial({ color: 0x0c2233, roughness: 0.6 }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = -H;
    tanque.add(suelo);
    g.add(tanque);
    // The core on the floor: the graphite reflector ring, its grid plate, the 91 fuel elements (instanced, hexagonal).
    const N = PLANTA_NUCLEAR.nucleo;
    const nucleo = new THREE.Group();
    nucleo.position.set(0, -H, 0);
    const refl = new THREE.Mesh(new THREE.CylinderGeometry(N.reflectorR, N.reflectorR, 0.9, 32, 1, true), M.aluminio);
    refl.position.y = 0.55;
    nucleo.add(refl);
    cil(nucleo, N.reflectorR - 0.05, 0.1, M.grafito, 0, 0, 0, 20);
    cil(nucleo, 0.12, 0.1, M.aceroOscuro, 0.9, 0, 0, 8);
    const fuel = new THREE.InstancedMesh(CYL8, M.inox, N.elementos);
    const T = new THREE.Matrix4();
    let n = 0;
    for (let q = -5; q <= 5; q++)
      for (let r = -5; r <= 5; r++) {
        const s = -q - r;
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) > 5 || n >= N.elementos) continue;
        const x = N.pasoM * (q + r / 2);
        const z = N.pasoM * ((r * Math.sqrt(3)) / 2);
        fuel.setMatrixAt(n++, T.compose(new THREE.Vector3(x, 0.1 + N.largoElementoM / 2, z), new THREE.Quaternion(), new THREE.Vector3(N.diametroElementoM / 2, N.largoElementoM, N.diametroElementoM / 2)));
      }
    fuel.count = n;
    nucleo.add(fuel);
    // The four rods' guide tubes, from the core up to the bridge.
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const tube = cil(nucleo, 0.025, H + 1.1, M.aluminio, Math.cos(a) * 0.12, 0.9, Math.sin(a) * 0.12, 8);
      tube.name = `guia-barra-${i}`;
    }
    g.add(nucleo);
    // The Cherenkov glow: an additive halo round the core and its blue light on the tank.
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x3a9cff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1.5, 1.0, 1.5);
    // The glow going up the water from the core, fading (the blue seen from the bridge).
    const colGeo = new THREE.CylinderGeometry(0.5, 1.1, H - 0.5, 20, 6, true);
    const cp = colGeo.attributes.position as THREE.BufferAttribute;
    const cc = new Float32Array(cp.count * 3);
    for (let i = 0; i < cp.count; i++) {
      const k = 1 - (cp.getY(i) + (H - 0.5) / 2) / (H - 0.5);
      cc.set([0.25 * k * k, 0.6 * k * k, 1.0 * k * k], i * 3);
    }
    colGeo.setAttribute("color", new THREE.BufferAttribute(cc, 3));
    const columna = new THREE.Mesh(colGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    columna.position.y = -H + 0.5 + (H - 0.5) / 2;
    g.add(columna);
    halo.position.set(0, -H + 0.55, 0);
    g.add(halo);
    const nucleoBrilla = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.72, 20), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    nucleoBrilla.position.set(0, -H + 0.46, 0);
    g.add(nucleoBrilla);
    const luz = new THREE.PointLight(0x3a8cff, 0, 14, 1.2);
    luz.position.set(0, -H + 1.2, 0);
    g.add(luz);
    // The water: its surface, see-through, a little blue, and a faint blue volume.
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(L, A), new THREE.MeshStandardMaterial({ color: 0x5fb8e0, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.1, depthWrite: false }));
    agua.rotation.x = -Math.PI / 2;
    agua.position.y = 0.6;
    agua.name = "pn-agua-piscina";
    g.add(agua);
    const vol = new THREE.Mesh(new THREE.BoxGeometry(L - 0.02, H + 0.6, A - 0.02), new THREE.MeshBasicMaterial({ color: 0x0a5a90, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.BackSide }));
    vol.position.y = 0.6 - (H + 0.6) / 2;
    g.add(vol);
    partes.triga = {
      luz,
      barras: () => undefined,
      brillo: (k) => {
        (halo.material as THREE.MeshBasicMaterial).opacity = 0.85 * k;
        (columna.material as THREE.MeshBasicMaterial).opacity = 0.35 * k;
        (nucleoBrilla.material as THREE.MeshBasicMaterial).opacity = 0.9 * k;
        luz.intensity = 40 * k;
        (vol.material as THREE.MeshBasicMaterial).color.setHSL(0.58, 0.9, 0.2 + 0.18 * k);
      },
    };
  },
  "puente-triga": (g, e, partes) => {
    // The bridge across the pool: its deck grating, side rails, and the four rods' drives with their racks.
    const L = e.d;
    // Its deck: two walkways of grating with the slot over the core open between them (the rods' tubes go down it).
    for (const s of [-1, 1]) caja(g, (e.w - 0.8) / 2, 0.1, L, M.aceroOscuro, (s * (e.w + 0.8)) / 4, 1.0, 0);
    for (const z of [-L / 2 + 0.2, L / 2 - 0.2]) caja(g, e.w, 0.1, 0.3, M.aceroOscuro, 0, 1.0, z);
    for (const s of [-1, 1]) {
      for (let z = -L / 2; z <= L / 2 + 0.01; z += 1) cil(g, 0.025, 1.0, M.amarillo, (s * e.w) / 2, 1.1, z, 8);
      caja(g, 0.05, 0.05, L, M.amarillo, (s * e.w) / 2, 2.05, 0);
      caja(g, 0.05, 0.05, L, M.amarillo, (s * e.w) / 2, 1.55, 0);
    }
    const racks: THREE.Object3D[] = [];
    for (let i = 0; i < 4; i++) {
      const x = -0.45 + i * 0.3;
      caja(g, 0.22, 0.35, 0.3, i === 0 ? M.rojo : i === 3 ? M.azul : M.verde, x, 1.12, 0.4);
      const rack = cil(g, 0.03, 0.6, M.inox, x, 1.47, 0.4, 8);
      racks.push(rack);
      caja(g, 0.2, 0.08, 0.02, M.blanco, x, 1.3, 0.56);
    }
    const base = partes.triga;
    if (base)
      base.barras = (b) => {
        b.forEach((v, i) => {
          const r = racks[i]!;
          r.position.y = 1.47 + 0.3 + v * 0.38;
        });
      };
    partes.triga = base;
  },
  "consola-triga": (g, e, partes) => {
    // An L of desk panels with its recorders and the start-up screen (rods, period, power).
    caja(g, e.w, 0.8, e.d, M.gris, 0, 0, 0);
    const tab = caja(g, e.w, 0.06, 0.8, M.negro, 0, 0.8, -0.2);
    tab.rotation.x = -0.3;
    caja(g, e.w, 0.9, 0.3, M.gris, 0, 0.85, e.d / 2 - 0.15);
    for (let k = 0; k < 8; k++) caja(g, 0.1, 0.1, 0.05, k < 4 ? M.ledVerde : M.ledApagado, -1.6 + k * 0.45, 0.9, -0.3);
    caja(g, 0.25, 0.08, 0.25, M.rojo, 1.9, 0.86, -0.3);
    const p = new Pantalla(2.8, 0.75, 384);
    p.mesh.position.set(0, 1.35, e.d / 2 - 0.31);
    p.mesh.rotation.y = Math.PI;
    g.add(p.mesh);
    cil(g, 0.28, 0.5, M.azul, 0, 0, -1.2, 8);
    partes.consolaTriga = p;
  },
  conejo: (g, e) => {
    caja(g, e.w, e.h, e.d, M.blanco, 0, 0, 0);
    caja(g, 0.5, 0.3, 0.02, M.pantalla, 0, 1.1, -e.d / 2 - 0.01);
    tumbado(g, 0.04, 6, M.inox, -3.2, 1.4, 0, "x");
    caja(g, 0.2, 0.2, 0.02, M.magenta, 0, 0.6, -e.d / 2 - 0.01);
  },
  purificacion: (g, e) => {
    caja(g, e.w, 0.2, e.d, M.aceroOscuro, 0, 0, 0);
    for (const x of [-0.8, 0.2]) {
      cil(g, 0.35, 1.6, M.inox, x, 0.2, 0);
      cil(g, 0.37, 0.1, M.azul, x, 1.4, 0);
    }
    caja(g, 0.7, 1.4, 0.5, M.blanco, 1.0, 0.2, 0);
    caja(g, 0.4, 0.2, 0.02, M.pantalla, 1.0, 1.2, -0.26);
    tumbado(g, 0.04, 2.6, M.inox, 0, 1.85, 0, "x");
  },
  primario: (g, e) => {
    caja(g, e.w, 0.2, e.d, M.aceroOscuro, 0, 0, 0);
    tumbado(g, 0.45, 2.2, M.azul, -0.6, 0.8, 0, "x");
    cil(g, 0.3, 0.6, M.verde, 1.3, 0.2, 0);
    tumbado(g, 0.22, 0.6, M.aceroOscuro, 1.3, 0.5, 0.45, "z");
    tumbado(g, 0.1, 3, M.inox, 0, 1.5, -0.6, "x");
  },
  "mesa-geiger": (g, e) => {
    caja(g, e.w, 0.05, e.d, M.madera, 0, 0.85, 0);
    for (const [x, z] of [[-1.4, -0.4], [1.4, -0.4], [-1.4, 0.4], [1.4, 0.4]]) caja(g, 0.06, 0.85, 0.06, M.aceroOscuro, x!, 0, z!);
    caja(g, 0.6, 0.35, 0.4, M.vidrio, -0.6, 0.9, 0);
    caja(g, 0.62, 0.05, 0.42, M.negro, -0.6, 0.9, 0);
    caja(g, 0.25, 0.12, 0.15, M.amarillo, 0.6, 0.9, 0);
    cil(g, 0.02, 0.2, M.negro, 0.85, 0.9, 0, 8);
  },
  // ── Ciclotrón y física ──
  ciclotron: (g, e, partes) => {
    // Self-shielded: its shield of four blocks that open on rails, its base and, seen through the gap, the magnet's yoke.
    caja(g, e.w + 0.4, 0.2, e.d + 0.4, M.aceroOscuro, 0, 0, 0);
    caja(g, e.w, e.h - 0.2, e.d * 0.48, M.blanco, 0, 0.2, -e.d * 0.26);
    caja(g, e.w, e.h - 0.2, e.d * 0.48, M.blanco, 0, 0.2, e.d * 0.26);
    caja(g, e.w * 0.7, 1.4, 0.04, M.azul, 0, 0.6, e.d / 2 + 0.01);
    cil(g, 0.9, 1.4, M.aceroOscuro, 0, 0.5, 0);
    const haz = cil(g, 0.07, 0.06, M.ledApagado, 0, e.h, 0, 8);
    // The shielded line of the fluorine-18 to the hot cell, along the floor.
    const linea = tumbado(g, 0.06, 4.6, M.ledApagado, 2.3, 0.15, -2.6, "x");
    linea.rotation.set(0, -0.55, Math.PI / 2);
    const vial = new THREE.Object3D();
    partes.ciclotron = {
      vial,
      haz: (on) => (haz.material = on ? M.ledVerde : M.ledApagado),
      linea: (k) => (linea.material = k > 0 ? M.ledAmbar : M.ledApagado),
      celda: () => undefined,
    };
  },
  "ciclotron-consola": (g, e) => {
    caja(g, e.w, 0.75, e.d, M.blanco, 0, 0, 0);
    for (const k of [-0.9, 0, 0.9]) {
      caja(g, 0.6, 0.38, 0.04, M.negro, k, 0.95, -0.3);
      caja(g, 0.55, 0.32, 0.01, M.pantalla, k, 0.98, -0.33);
    }
    cil(g, 0.25, 0.5, M.azul, 0, 0, 0.9, 8);
  },
  "celda-caliente": (g, e, partes) => {
    // Lead-shielded box, its lead-glass window (yellow), two master-slave manipulators through its wall, the vial out.
    caja(g, e.w, e.h, e.d, M.plomo, 0, 0, 0);
    caja(g, 0.9, 0.6, 0.06, M.vidrioPlomo, 0, 1.2, e.d / 2 + 0.01);
    for (const x of [-0.6, 0.6]) {
      tumbado(g, 0.05, 0.9, M.inox, x, 1.9, e.d / 2 + 0.4, "z");
      cil(g, 0.04, 0.4, M.inox, x, 1.5, e.d / 2 + 0.82, 8);
    }
    caja(g, 0.3, 0.3, 0.02, M.magenta, 0.7, 0.5, e.d / 2 + 0.01);
    const luz = caja(g, 0.86, 0.56, 0.01, M.ledApagado, 0, 1.22, e.d / 2 - 0.01);
    const vial = cil(g, 0.04, 0.1, M.vidrioPlomo, 0.6, 0.85, e.d / 2 + 0.15, 8);
    vial.visible = false;
    caja(g, 0.4, 0.06, 0.3, M.plomo, 0.6, 0.78, e.d / 2 + 0.15);
    const c = partes.ciclotron;
    if (c) {
      c.celda = (on) => (luz.material = on ? M.ledAmbar : M.ledApagado);
      partes.ciclotron = { ...c, vial };
    }
  },
  pendulo: (g, e, partes) => {
    // The ring with its 24 pins (instanced: they fall as the plane turns), the brass bob and its wire up the shaft.
    const R = e.w / 2 - 0.3;
    const aro = new THREE.Mesh(new THREE.TorusGeometry(R, 0.12, 8, 64), M.laton);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 0.25;
    g.add(aro);
    const piso = new THREE.Mesh(new THREE.CircleGeometry(R, 48), M.madera);
    piso.rotation.x = -Math.PI / 2;
    piso.position.y = 0.02;
    g.add(piso);
    const N = 24;
    const pins = new THREE.InstancedMesh(CYL8, M.rojo, N);
    g.add(pins);
    const T = new THREE.Matrix4();
    const cuerpo = new THREE.Group();
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), M.laton);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), M.laton);
    punta.rotation.x = Math.PI;
    punta.position.y = -0.2;
    bola.add(punta);
    cuerpo.add(bola);
    const L = PLANTA_NUCLEAR.pendulo.largoM;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, L, 4), M.aceroOscuro);
    cuerpo.add(cable);
    g.add(cuerpo);
    partes.pendulo = {
      poner: (ang, fase, caidos) => {
        // Its swing: amplitude 2,4 m at the bob, along the plane `ang`.
        const amp = Math.asin(2.4 / L);
        const th = amp * Math.cos(fase);
        const top = new THREE.Vector3(0, 0.45 + L, 0);
        const dx = Math.sin(th) * L;
        const dy = L - Math.cos(th) * L;
        const b = new THREE.Vector3(Math.cos(ang) * dx, 0.45 + dy, Math.sin(ang) * dx);
        bola.position.copy(b);
        cable.position.copy(top).add(b).multiplyScalar(0.5);
        cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(b).normalize());
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          const down = i < caidos;
          T.compose(new THREE.Vector3(Math.cos(a) * (R - 0.25), down ? 0.06 : 0.17, Math.sin(a) * (R - 0.25)), down ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), Math.PI / 2) : new THREE.Quaternion(), new THREE.Vector3(0.025, 0.28, 0.025));
          pins.setMatrixAt(i, T);
        }
        pins.instanceMatrix.needsUpdate = true;
      },
    };
  },
  "banco-curie": (g, e) => {
    caja(g, e.w, 0.05, e.d, M.madera, 0, 0.85, 0);
    for (const [x, z] of [[-1.4, -0.4], [1.4, -0.4], [-1.4, 0.4], [1.4, 0.4]]) caja(g, 0.06, 0.85, 0.06, M.aceroOscuro, x!, 0, z!);
    caja(g, 0.4, 0.3, 0.3, M.laton, -0.8, 0.9, 0);
    cil(g, 0.08, 0.25, M.cobre, -0.8, 1.2, 0);
    caja(g, 0.5, 0.1, 0.2, M.madera, 0.3, 0.9, 0);
    cil(g, 0.05, 0.35, M.vidrio, 0.9, 0.9, 0, 8);
  },
};

/** All the pieces, with their handles. */
export function modelosPN(): { readonly root: THREE.Group; readonly partes: PartesPN } {
  const root = new THREE.Group();
  root.name = "pn-equipos";
  const partes: PartesPN = {};
  // The pool before its bridge (the bridge adds the rods' drives to the pool's handle).
  const orden = [...EQUIPOS_PN].sort((a, b) => (a.id === "piscina-triga" ? -1 : b.id === "piscina-triga" ? 1 : a.id === "ciclotron" ? -1 : b.id === "ciclotron" ? 1 : 0));
  for (const e of orden) root.add(modeloPN(e, partes));
  return { root, partes };
}
