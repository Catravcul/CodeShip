import * as THREE from "three";
import { C, Kit, mat } from "./casa-kit";
import { ISLA, MESAS, restaurante as dibujarRestaurante } from "./edificio-combate-art";
import { NUCLEO, PLACA, PLANTAS, type PlantaId } from "@modules/casa-santuario/data/casa";
import { PASILLO, PLACA_RECT, SALA_COMUN, altoDe, alturaPlanta, nombreCorto, planta, suitesDe, type Rect, type Suite } from "@modules/casa-santuario/domain/casa";

/**
 * THE CASA SANTUARIO, DRAWN (Berón 2026-12-17, his 22 reference photos): every floor is a compartment of its own (only
 * the one she is in is in the scene), at its real height; the exterior shows the whole glass tower with its gardened
 * terraces. Measures in metres, real scale (the building's data: modules/casa-santuario).
 */
export const TECHO = 3.4;
/** The ceiling of a planta: its floor-to-floor less the slab and services (0,8 m). */
export const techoDe = (id: PlantaId): number => altoDe(planta(id)) - 0.8;
const X0 = PLACA_RECT.x0;
const X1 = PLACA_RECT.x1;
const Z0 = PLACA_RECT.z0;
const Z1 = PLACA_RECT.z1;
const VUELO = PLACA.vuelo.v;

/** The lifts on the core's east face: ▲ goes up, ▼ goes down (destination dispatch, one car each way). */
export const ASCENSORES = { sube: { x: NUCLEO.x1, z: -3 }, baja: { x: NUCLEO.x1, z: 3 } } as const;
/** The street door, in the south facade. */
export const ENTRADA = { x: 0, z: Z1, ancho: 2.4 } as const;

export interface Persona {
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly pose: string;
  readonly y?: number;
  /** A yoga asana's id (Cold Sanctuary's data) instead of a pose. */
  readonly asana?: string;
}
export interface Lugar {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
  /** Where she stands when she goes there, and where she looks. */
  readonly ve?: { readonly x: number; readonly z: number; readonly yaw: number };
}
export interface Animales {
  readonly especie: "perro" | "gato";
  readonly n: number;
  readonly zona: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** Some sit on shelves (y over the floor). */
  readonly quietos?: readonly { x: number; y: number; z: number; yaw: number }[];
}
export interface Compartimento {
  readonly kit: Kit;
  readonly personas: readonly Persona[];
  readonly lugares: readonly Lugar[];
  readonly animales: readonly Animales[];
  /** Water (the dogs' pool): its surface height and where it is. */
  readonly agua?: { readonly y: number; readonly en: (x: number, z: number) => boolean; readonly fondo: number };
  /** Where she can walk beyond the plate (a terrace, the roof, the street). */
  readonly fuera?: (x: number, z: number) => boolean;
  readonly luz: { readonly cielo: number; readonly suelo: number; readonly fuerza: number; readonly fondo: number };
}

// ── Textures (drawn once) ─────────────────────────────────────────────────────────────────────────────────────────────

let texturas: ReturnType<typeof crearTexturas> | undefined;
function crearTexturas() {
  const ruido = (c: CanvasRenderingContext2D, w: number, h: number, base: string, puntos: string[], n: number, r: number) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      c.fillStyle = puntos[i % puntos.length]!;
      const x = Math.random() * w;
      const y = Math.random() * h;
      c.beginPath();
      c.arc(x, y, r * (0.5 + Math.random()), 0, Math.PI * 2);
      c.fill();
    }
  };
  return {
    cesped: Kit.lienzo(256, 256, (c) => ruido(c, 256, 256, "#5f9a3a", ["#6fae45", "#4f8a30", "#78b850"], 2200, 1.6), [10, 10]),
    bandeja: Kit.lienzo(256, 64, (c) => ruido(c, 256, 64, "#7fb04a", ["#9ccc5a", "#6a9a3a", "#b4dc6a"], 900, 2.2), [14, 1]),
    lechuga: Kit.lienzo(256, 64, (c) => ruido(c, 256, 64, "#6a3f2a", ["#8fc45a", "#a8d46a", "#7a2f3a", "#9a3f4a", "#5aa040"], 600, 5), [8, 1]),
    tierra: Kit.lienzo(128, 128, (c) => ruido(c, 128, 128, "#5a3f2b", ["#4a3322", "#6b4c34"], 600, 1.5), [6, 6]),
    parquet: Kit.lienzo(256, 256, (c) => {
      for (let i = 0; i < 16; i++) {
        c.fillStyle = ["#c8a27a", "#bf9870", "#d2ad85", "#b89068"][i % 4]!;
        c.fillRect(0, i * 16, 256, 16);
        c.fillStyle = "rgba(60,40,20,0.25)";
        c.fillRect(((i * 97) % 200) + 20, i * 16, 2, 16);
        c.fillRect(0, i * 16 + 15, 256, 1);
      }
    }, [6, 6]),
    nogalSuelo: Kit.lienzo(256, 256, (c) => {
      for (let i = 0; i < 16; i++) {
        c.fillStyle = ["#6e4a2e", "#654329", "#77512f", "#5e3f26"][i % 4]!;
        c.fillRect(0, i * 16, 256, 16);
        c.fillStyle = "rgba(20,10,0,0.3)";
        c.fillRect(((i * 61) % 200) + 30, i * 16, 2, 16);
      }
    }, [8, 4]),
    alfombra: Kit.lienzo(256, 256, (c) => {
      c.fillStyle = "#5a1f24";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "#c9a25a";
      c.lineWidth = 6;
      c.strokeRect(14, 14, 228, 228);
      c.lineWidth = 2;
      c.strokeRect(30, 30, 196, 196);
      c.fillStyle = "#7a3036";
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.ellipse(128, 128, 90 - i * 10, 50 - i * 6, (i * Math.PI) / 8, 0, Math.PI * 2);
        c.strokeStyle = i % 2 ? "#c9a25a" : "#3a1418";
        c.stroke();
      }
    }),
    pasilloAlfombra: Kit.lienzo(128, 512, (c) => {
      c.fillStyle = "#2f3a4a";
      c.fillRect(0, 0, 128, 512);
      c.fillStyle = "#c9a25a";
      c.fillRect(6, 0, 4, 512);
      c.fillRect(118, 0, 4, 512);
      for (let y = 0; y < 512; y += 64) {
        c.beginPath();
        c.moveTo(64, y + 8);
        c.lineTo(100, y + 32);
        c.lineTo(64, y + 56);
        c.lineTo(28, y + 32);
        c.closePath();
        c.strokeStyle = "#c9a25a";
        c.lineWidth = 2;
        c.stroke();
      }
    }, [1, 8]),
    tallado: Kit.lienzo(256, 256, (c) => {
      c.fillStyle = "#e9dcc8";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "#8a5a2e";
      c.lineWidth = 7;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.arc(128, 128, 30 + k * 34, 0, Math.PI * 2);
        c.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        c.beginPath();
        c.ellipse(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64, 26, 10, a, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = "#8a5a2e";
      c.beginPath();
      c.arc(128, 128, 16, 0, Math.PI * 2);
      c.fill();
    }),
    huellas: Kit.lienzo(512, 128, (c) => {
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = "#7b4fb3";
      for (let i = 0; i < 6; i++) {
        const x = 40 + i * 85;
        const y = 64 + (i % 2 ? -18 : 18);
        c.beginPath();
        c.ellipse(x, y + 8, 14, 11, 0, 0, Math.PI * 2);
        c.fill();
        for (const [dx, dy] of [[-14, -10], [-5, -18], [5, -18], [14, -10]] as const) {
          c.beginPath();
          c.arc(x + dx, y + dy, 5, 0, Math.PI * 2);
          c.fill();
        }
      }
    }, [4, 1]),
    cuadros: [0x7b4fb3, 0xc0392b, 0x2e8b57, 0x2f6fb3].map((fondo, i) =>
      Kit.lienzo(128, 128, (c) => {
        c.fillStyle = `#${fondo.toString(16).padStart(6, "0")}`;
        c.fillRect(0, 0, 128, 128);
        // A dog's portrait (head, ears, muzzle), simple shapes.
        c.fillStyle = ["#d9a35a", "#2a2421", "#f2efe8", "#a86a3a"][i]!;
        c.beginPath();
        c.ellipse(64, 70, 30, 34, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(38, 44, 10, 20, -0.4, 0, Math.PI * 2);
        c.ellipse(90, 44, 10, 20, 0.4, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#111";
        c.beginPath();
        c.arc(52, 64, 4, 0, Math.PI * 2);
        c.arc(76, 64, 4, 0, Math.PI * 2);
        c.arc(64, 84, 6, 0, Math.PI * 2);
        c.fill();
      }),
    ),
  };
}
const tex = () => (texturas ??= crearTexturas());

/** A sign with text (the floor's number by the lifts, a name plate). */
function letrero(k: Kit, txt: string, x: number, y: number, z: number, w: number, h: number, rotY: number, fondo = "#1e2420", tinta = "#e8d6b0"): void {
  const t = Kit.lienzo(256, Math.round((256 * h) / w), (c) => {
    c.fillStyle = fondo;
    c.fillRect(0, 0, 256, c.canvas.height);
    c.fillStyle = tinta;
    c.font = `600 ${Math.round(c.canvas.height * 0.55)}px Georgia, serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 128, c.canvas.height / 2);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  k.g.add(m);
}

// ── The shell every floor shares: slab, ceiling, core with its lifts, glass facades, terrace with planters ─────────────

interface Cascara {
  readonly suelo: THREE.Material;
  readonly techo?: THREE.Material;
  /** South facade left open between these x (the garden of the 2). */
  readonly abierta?: readonly [number, number];
  readonly marco?: number;
  readonly sinTerraza?: boolean;
}
function cascara(k: Kit, id: PlantaId, o: Cascara): void {
  const TECHO = techoDe(id);
  const ALTO = altoDe(planta(id));
  const losa = mat(C.blanco, { rough: 0.6 });
  // The slab with its cantilevered terrace (white edge), the floor finish over it.
  k.caja(0, -0.16, 0, X1 - X0 + 2 * VUELO, 0.3, Z1 - Z0 + 2 * VUELO, losa);
  k.bloque({ x0: NUCLEO.x1, x1: X1, z0: Z0, z1: Z1 }, -0.02, 0, o.suelo);
  k.bloque({ x0: X0 - VUELO, x1: X1 + VUELO, z0: Z0 - VUELO, z1: Z1 + VUELO }, -0.025, -0.01, mat(0xcfc6b8, { rough: 0.9 }));
  k.bloque({ x0: X0, x1: X1, z0: Z0, z1: Z1 }, TECHO, TECHO + 0.1, o.techo ?? mat(C.blanco, { rough: 0.9 }));
  // The slab of the floor above and its terrace's underside (seen from the terrace).
  k.caja(0, ALTO - 0.16, 0, X1 - X0 + 2 * VUELO, 0.3, Z1 - Z0 + 2 * VUELO, losa);
  // The core: lifts, stair, ducts (stone).
  const piedra = mat(C.travertino, { rough: 0.8 });
  k.bloque({ x0: X0, x1: NUCLEO.x1, z0: Z0, z1: Z1 }, 0, TECHO, piedra, true);
  const acero = mat(0xb9bec4, { metal: 0.8, rough: 0.3 });
  const laton = mat(C.laton, { metal: 0.9, rough: 0.35 });
  for (const [z, sube] of [[ASCENSORES.sube.z, true], [ASCENSORES.baja.z, false]] as const) {
    k.caja(NUCLEO.x1 + 0.03, 1.1, z, 0.04, 2.2, 1.1, acero);
    k.caja(NUCLEO.x1 + 0.05, 1.1, z, 0.01, 2.2, 0.01, mat(0x555a60));
    k.caja(NUCLEO.x1 + 0.03, 2.28, z, 0.05, 0.12, 1.34, laton);
    for (const s of [-1, 1]) k.caja(NUCLEO.x1 + 0.03, 1.15, z + s * 0.62, 0.05, 2.3, 0.08, laton);
    // Its call panel and arrow.
    k.caja(NUCLEO.x1 + 0.03, 1.2, z + (sube ? 0.95 : -0.95), 0.03, 0.3, 0.14, acero);
    const flecha = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 3), mat(0xffd28a, { emissive: 0xffb84a, emissiveIntensity: 1.2 }));
    flecha.position.set(NUCLEO.x1 + 0.06, 1.25, z + (sube ? 0.95 : -0.95));
    flecha.rotation.z = sube ? 0 : Math.PI;
    k.g.add(flecha);
    letrero(k, sube ? "▲ Subir" : "▼ Bajar", NUCLEO.x1 + 0.06, 2.55, z, 0.8, 0.2, Math.PI / 2);
  }
  // The stair door (closed: the lifts carry her) and the floor's name.
  k.caja(NUCLEO.x1 + 0.03, 1.05, 7.5, 0.05, 2.1, 1.0, mat(C.nogal));
  letrero(k, "Escalera", NUCLEO.x1 + 0.06, 2.3, 7.5, 0.7, 0.18, Math.PI / 2);
  letrero(k, `${nombreCorto(id)} · ${planta(id).nombre}`, NUCLEO.x1 + 0.06, 2.0, 0, 2.4, 0.3, Math.PI / 2);
  // Glass facades (north, east, south: the south may open onto the terrace garden).
  const marco = o.marco ?? C.negro;
  k.cristal(NUCLEO.x1, Z0, X1, Z0, TECHO, 1.5, marco);
  k.cristal(X1, Z0, X1, Z1, TECHO, 1.5, marco);
  if (o.abierta) {
    if (o.abierta[0] > NUCLEO.x1) k.cristal(NUCLEO.x1, Z1, o.abierta[0], Z1, TECHO, 1.5, marco);
    if (o.abierta[1] < X1) k.cristal(o.abierta[1], Z1, X1, Z1, TECHO, 1.5, marco);
    k.caja((o.abierta[0] + o.abierta[1]) / 2, TECHO - 0.15, Z1, o.abierta[1] - o.abierta[0], 0.3, 0.12, mat(marco, { metal: 0.5 }));
  } else k.cristal(NUCLEO.x1, Z1, X1, Z1, TECHO, 1.5, marco);
  if (!o.sinTerraza) terraza(k, planta(id).n);
}

/** The terrace garden of floor `n`: planters along the edge, shrubs, small trees and a glass balustrade (the photos). */
function terraza(k: Kit, n: number): void {
  const jard = mat(0xdedad2, { rough: 0.8 });
  const borde = [
    { x0: X0 - VUELO, x1: X1 + VUELO, z0: Z0 - VUELO, z1: Z0 - VUELO + 0.7 },
    { x0: X0 - VUELO, x1: X1 + VUELO, z0: Z1 + VUELO - 0.7, z1: Z1 + VUELO },
    { x0: X1 + VUELO - 0.7, x1: X1 + VUELO, z0: Z0 - VUELO, z1: Z1 + VUELO },
    { x0: X0 - VUELO, x1: X0 - VUELO + 0.7, z0: Z0 - VUELO, z1: Z1 + VUELO },
  ];
  for (const r of borde) {
    k.bloque(r, 0, 0.6, jard, true);
    const largo = Math.max(r.x1 - r.x0, r.z1 - r.z0);
    const alongX = r.x1 - r.x0 > r.z1 - r.z0;
    for (let s = 0.4; s < largo; s += 0.9) {
      const x = alongX ? r.x0 + s : (r.x0 + r.x1) / 2;
      const z = alongX ? (r.z0 + r.z1) / 2 : r.z0 + s;
      const seed = Math.sin(x * 12.9 + z * 78.2 + n * 3.1) * 43758.5;
      const f = seed - Math.floor(seed);
      k.hoja(x, 0.75 + f * 0.25, z, 0.35 + f * 0.25, [C.hoja, C.hoja2, C.hoja3][Math.floor(f * 3)]!);
      if (f > 0.86) k.arbol(x, z, 2.6 + f, 0.9, 0.6, false);
      // Trailing plants over the edge (the photos' hanging green).
      if (f < 0.3) k.hoja(alongX ? x : r.x0 < 0 ? r.x0 - 0.1 : r.x1 + 0.1, 0.2, alongX ? (r.z0 < 0 ? r.z0 - 0.1 : r.z1 + 0.1) : z, 0.28, C.hoja2);
    }
  }
  const vidrio = mat(C.vidrio, { opacity: 0.22, rough: 0.05 });
  for (const [x, z, w, d] of [[0, Z0 - VUELO - 0.03, X1 - X0 + 2 * VUELO, 0.03], [0, Z1 + VUELO + 0.03, X1 - X0 + 2 * VUELO, 0.03], [X1 + VUELO + 0.03, 0, 0.03, Z1 - Z0 + 2 * VUELO], [X0 - VUELO - 0.03, 0, 0.03, Z1 - Z0 + 2 * VUELO]] as const) k.caja(x, 0.55, z, w, 1.1, d, vidrio);
}

// ── P0: the lobby and the dogs' park ──────────────────────────────────────────────────────────────────────────────────

/** The dogs' pool: a bone (a bar with two round lobes at each end), centred at (−5, 1). */
export const PISCINA = { x: -5, z: 1, largo: 7, ancho: 2.0, lobulo: 1.45, prof: 1.1 } as const;
export function enPiscina(x: number, z: number): boolean {
  const dx = x - PISCINA.x;
  const dz = z - PISCINA.z;
  if (Math.abs(dx) < PISCINA.largo / 2 && Math.abs(dz) < PISCINA.ancho / 2) return true;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (Math.hypot(dx - (sx * PISCINA.largo) / 2, dz - sz * PISCINA.lobulo * 0.75) < PISCINA.lobulo) return true;
  return false;
}

function calle(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "calle", { suelo: mat(C.travertino, { rough: 0.5 }) });
  // The park's turf, west of the fence (x < 6).
  k.bloque({ x0: NUCLEO.x1 + 0.6, x1: 6, z0: Z0 + 2.6, z1: Z1 - 0.2 }, 0, 0.02, mat(0xffffff, { map: t.cesped, rough: 1 }));
  // The pool's deck (concrete) and the bone of water.
  k.bloque({ x0: PISCINA.x - 6, x1: PISCINA.x + 6, z0: PISCINA.z - 3.4, z1: PISCINA.z + 3.4 }, 0, 0.03, mat(0xdad6cf, { rough: 0.8 }));
  const forma = new THREE.Shape();
  const L = PISCINA.largo / 2;
  const A = PISCINA.ancho / 2;
  const R = PISCINA.lobulo;
  const dz = R * 0.75;
  forma.moveTo(-L, -A);
  forma.lineTo(L, -A);
  forma.absarc(L, -dz, R, Math.PI * 0.9, Math.PI * 2.3, false);
  forma.absarc(L, dz, R, -Math.PI * 0.3, Math.PI * 1.1, false);
  forma.lineTo(-L, A);
  forma.absarc(-L, dz, R, Math.PI * 0.1, Math.PI * 1.3, false);
  forma.absarc(-L, -dz, R, Math.PI * 0.7, Math.PI * 1.9, false);
  const agua = new THREE.Mesh(new THREE.ShapeGeometry(forma, 24), new THREE.MeshStandardMaterial({ color: 0x5ec8e6, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(PISCINA.x, 0.035, PISCINA.z);
  k.g.add(agua);
  const vaso = new THREE.Mesh(new THREE.ShapeGeometry(forma, 24), mat(0x2f9fc4));
  vaso.rotation.x = -Math.PI / 2;
  vaso.position.set(PISCINA.x, -PISCINA.prof + 0.05, PISCINA.z);
  k.g.add(vaso);
  // The kennel suites along the north wall: glass fronts, raised beds, name plates (Battersea's kennels).
  const nombres = ["Luna", "Toro", "Miel", "Coco", "Rayo", "Nube", "Kira"];
  k.bloque({ x0: NUCLEO.x1, x1: 5.4, z0: Z0, z1: Z0 + 0.2 }, 0, TECHO, mat(0xffffff), true);
  for (let i = 0; i < 7; i++) {
    const x0 = NUCLEO.x1 + 0.3 + i * 2.85;
    const r: Rect = { x0, x1: x0 + 2.7, z0: Z0 + 0.2, z1: Z0 + 2.5 };
    k.bloque({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1 }, 0, 0.04, mat(0xc9c2b6, { rough: 0.4 }));
    k.caja(r.x0, 1.1, (r.z0 + r.z1) / 2, 0.08, 2.2, r.z1 - r.z0, mat(0xffffff), true);
    k.caja((r.x0 + r.x1) / 2, 1.1, r.z1, r.x1 - r.x0, 2.2, 0.03, mat(C.vidrio, { opacity: 0.2, rough: 0.05 }), true);
    k.caja((r.x0 + r.x1) / 2, 2.22, r.z1, r.x1 - r.x0, 0.06, 0.06, mat(0x7b4fb3));
    k.caja((r.x0 + r.x1) / 2, 0.22, (r.z0 + r.z1) / 2 - 0.3, 1.3, 0.12, 0.9, mat(C.nogal));
    k.caja((r.x0 + r.x1) / 2, 0.32, (r.z0 + r.z1) / 2 - 0.3, 1.2, 0.12, 0.8, mat([0x7b4fb3, 0xd8cdb9, 0x2f6fb3][i % 3]!));
    k.cil(r.x0 + 0.4, 0, r.z1 - 0.4, 0.14, 0.08, mat(0xb9bec4, { metal: 0.7 }));
    letrero(k, nombres[i]!, (r.x0 + r.x1) / 2, 1.9, r.z1 + 0.02, 0.6, 0.16, 0, "#ffffff", "#5b3a8a");
  }
  // The wall over the kennels: paw prints and four dog portraits (the photo's purple paws and paintings).
  const huellas = new THREE.Mesh(new THREE.PlaneGeometry(20, 0.5), new THREE.MeshBasicMaterial({ map: t.huellas }));
  huellas.position.set((NUCLEO.x1 + 5.4) / 2, 2.6, Z0 + 0.21);
  k.g.add(huellas);
  t.cuadros.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: c }));
    m.position.set(-12 + i * 5, 3.0, Z0 + 0.22);
    k.g.add(m);
  });
  // The white picket fence between the park and the lobby, its gate open at z ∈ [4, 6].
  const valla = mat(0xffffff, { rough: 0.6 });
  for (let z = Z0 + 2.6; z < Z1 - 0.2; z += 0.18) if (z < 4 || z > 6) k.caja(6, 0.5, z, 0.06, 1.0, 0.1, valla);
  for (const [a, b] of [[Z0 + 2.6, 4], [6, Z1 - 0.2]] as const) {
    k.caja(6, 0.85, (a + b) / 2, 0.06, 0.08, b - a, valla, true);
    k.caja(6, 0.3, (a + b) / 2, 0.06, 0.08, b - a, valla);
  }
  // The little white dog house of the photo.
  k.caja(2.5, 0.9, -4.5, 2.0, 1.8, 1.6, mat(0xffffff), true);
  const tejado = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.3, 0.9, 4, 1), mat(0x5b5f66));
  tejado.position.set(2.5, 2.25, -4.5);
  tejado.rotation.y = Math.PI / 4;
  tejado.scale.set(1.15, 1, 0.9);
  k.g.add(tejado);
  k.caja(2.5, 0.55, -3.69, 0.7, 1.0, 0.02, mat(0x222222));
  // Toys and a water bowl.
  k.bola(-9, 0.12, 5, 0.12, mat(0xf2c12e));
  k.bola(-1, 0.1, 7, 0.1, mat(0xe74c3c));
  k.cil(-12, 0, 7.5, 0.2, 0.1, mat(0xb9bec4, { metal: 0.7 }));
  // The lobby: reception desk of walnut and travertine, sofas, plants, the street door.
  k.caja(12, 0.55, -4, 5, 1.1, 0.9, mat(C.nogal), true);
  k.caja(12, 1.12, -4, 5.2, 0.05, 1.0, mat(C.travertino, { rough: 0.3 }));
  letrero(k, "Casa Santuario", 12, 2.6, Z0 + 0.05, 3.2, 0.45, 0, "#1e2420", "#d9b779");
  for (const [x, z, r] of [[10, 4, 0], [14, 4, Math.PI]] as const) {
    k.caja(x, 0.22, z, 2.2, 0.44, 0.9, mat(C.lino), true, r);
    k.caja(x, 0.6, z + (r ? -0.4 : 0.4), 2.2, 0.5, 0.15, mat(C.lino), false, r);
  }
  k.cil(12, 0, 4, 0.45, 0.42, mat(C.travertino, { rough: 0.3 }), true);
  for (const [x, z] of [[8, -8], [17.5, -8], [17.5, 8], [8, 8.5]] as const) k.maceta(x, z, 1.6);
  // The street door (sliding glass, open) in the south facade.
  k.caja(ENTRADA.x, 2.5, Z1 - 0.05, ENTRADA.ancho + 0.4, 0.15, 0.2, mat(C.laton, { metal: 0.9 }));
  return {
    kit: k.cerrar(),
    personas: [
      { nombre: "Recepcionista", x: 12, z: -4.9, yaw: 0, pose: "stand" },
      { nombre: "Cuidadora", x: -2, z: 4.6, yaw: Math.PI * 0.8, pose: "kneel" },
    ],
    lugares: [
      { id: "vestibulo", label: "Vestíbulo", desc: "La recepción de nogal y travertino, sofás de lino y la puerta de la calle", x: 12, z: 0, r: 5, ve: { x: 12, z: 2, yaw: 0 } },
      { id: "perros", label: "Acogida de perros", desc: "El parque de césped con la piscina en forma de hueso, las suites de los perros con frente de vidrio y la caseta", x: -5, z: 1, r: 9, ve: { x: 3.5, z: 6, yaw: Math.PI * 0.35 } },
    ],
    animales: [{ especie: "perro", n: 7, zona: { minX: NUCLEO.x1 + 1, maxX: 5.4, minZ: Z0 + 3, maxZ: Z1 - 0.8 } }],
    agua: { y: 0.035, en: enPiscina, fondo: -PISCINA.prof },
    luz: { cielo: 0xffffff, suelo: 0xd8d0c0, fuerza: 1.25, fondo: 0xe8e4dc },
  };
}

// ── P1: the vertical farm (AeroFarms: racks of trays under purple LED) ───────────────────────────────────────────────

function granja(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "granja", { suelo: mat(0x9a948a, { rough: 0.6 }), techo: mat(0x3a3d42) });
  const poste = mat(0xc9ccd2, { metal: 0.6, rough: 0.4 });
  const bandeja = mat(0xffffff, { map: t.bandeja, rough: 0.9 });
  const ledMorado = mat(0xd9a0ff, { emissive: 0xc070ff, emissiveIntensity: 1.6 });
  const ledBlanco = mat(0xffffff, { emissive: 0xf4f0ff, emissiveIntensity: 1.2 });
  const filas = [-8.2, -5.2, -2.2, 2.2, 5.2, 8.2];
  for (const [i, z] of filas.entries()) {
    const x0 = -12.5;
    const x1 = 17.5;
    for (let x = x0; x <= x1 + 1e-6; x += 2.5) {
      k.caja(x, 1.6, z - 0.6, 0.06, 3.2, 0.06, poste);
      k.caja(x, 1.6, z + 0.6, 0.06, 3.2, 0.06, poste);
    }
    k.obst.push({ x0: x0 - 0.1, x1: x1 + 0.1, z0: z - 0.7, z1: z + 0.7 });
    for (let tier = 0; tier < 8; tier++) {
      const y = 0.3 + tier * 0.38;
      k.caja((x0 + x1) / 2, y, z, x1 - x0, 0.05, 1.2, mat(0x2a2c2f));
      k.caja((x0 + x1) / 2, y + 0.05, z, x1 - x0, 0.04, 1.14, bandeja);
      k.caja((x0 + x1) / 2, y + 0.3, z, x1 - x0, 0.02, 0.1, (tier + i) % 3 === 0 ? ledBlanco : ledMorado);
    }
  }
  // The central aisle's floor stripe (yellow) and the scissor lift.
  k.bloque({ x0: -12.5, x1: 17.5, z0: -0.08, z1: 0.08 }, 0.001, 0.005, mat(0xf2c12e));
  k.caja(4, 0.4, 0, 1.6, 0.5, 0.8, mat(0xf2c12e), true);
  k.caja(4, 1.4, 0, 1.6, 0.06, 0.8, mat(0xf2c12e));
  for (const s of [-1, 1]) k.caja(4, 0.9, s * 0.3, 1.4, 0.04, 0.04, mat(0x333333), false, s * 0.5);
  // Nutrient tanks and the dosing skid by the core.
  for (const [j, z] of [-7, -4, 4, 7].entries()) k.cil(-13.8, 0, z, 0.55, 1.8, mat(j % 2 ? 0x2f6fb3 : 0x3a8fd0, { rough: 0.4 }), true);
  k.caja(-13.8, 0.6, 0, 0.8, 1.2, 1.2, mat(0xdcdcdc), true);
  return {
    kit: k.cerrar(),
    personas: [
      { nombre: "Agricultora", x: 4, z: 0, yaw: Math.PI / 2, pose: "reach", y: 1.43 },
      { nombre: "Agricultor", x: -8, z: 3.7, yaw: 0, pose: "stand-hands" },
    ],
    lugares: [{ id: "granja", label: "Granja vertical", desc: "Seis bastidores de ocho bandejas bajo LED morado y blanco (AeroFarms), tanques de solución nutritiva y la plataforma elevadora", x: 2, z: 0, r: 12, ve: { x: -12, z: 0, yaw: -Math.PI / 2 } }],
    animales: [],
    luz: { cielo: 0xe7d8ff, suelo: 0x6a5a7a, fuerza: 0.9, fondo: 0x2a2433 },
  };
}

// ── P2: the hydroponic greenhouse and the soil kitchen garden ────────────────────────────────────────────────────────

function huerto(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "huerto", { suelo: mat(0xb7b1a6, { rough: 0.8 }), abierta: [-10, 16] });
  // North half: NFT channel tables (white gutters on stands, lettuces in a row).
  const canal = mat(0xf2f2f0, { rough: 0.5 });
  const lechugaColores = [0x9ccc5a, 0x7fb04a, 0xb4dc6a];
  for (const z of [-8, -5.2, -2.4]) {
    k.obst.push({ x0: -12.6, x1: 16.6, z0: z - 0.85, z1: z + 0.85 });
    for (let x = -12.5; x <= 16.5; x += 2) for (const s of [-1, 1]) k.caja(x, 0.45, z + s * 0.6, 0.05, 0.9, 0.05, mat(0x888c90, { metal: 0.5 }));
    for (let c = 0; c < 6; c++) {
      const zc = z - 0.65 + c * 0.26;
      k.caja(2, 0.95 + (c % 2) * 0.12, zc, 29, 0.08, 0.12, canal);
      for (let x = -12.2; x < 16.4; x += 0.42) k.hoja(x, 1.08 + (c % 2) * 0.12, zc, 0.13, lechugaColores[Math.floor(Math.abs(Math.sin(x * 7 + c)) * 3)]!);
    }
  }
  // South half: soil beds in rows with their labels and a low wooden fence (the photos' kitchen garden).
  const madera = mat(0x8a6a4a, { rough: 0.9 });
  const lechugaRoja = mat(0xffffff, { map: t.lechuga, rough: 0.95 });
  const cultivos = ["Lechuga", "Lechuga roja", "Col", "Kale", "Acelga", "Tomate", "Albahaca", "Rábano"];
  for (let i = 0; i < 8; i++) {
    const x = -12 + i * 3.4;
    const r: Rect = { x0: x - 1.2, x1: x + 1.2, z0: 1.5, z1: 9.0 };
    k.bloque(r, 0, 0.35, madera, true);
    k.bloque({ x0: r.x0 + 0.06, x1: r.x1 - 0.06, z0: r.z0 + 0.06, z1: r.z1 - 0.06 }, 0.35, 0.37, i === 1 ? lechugaRoja : mat(0xffffff, { map: t.tierra, rough: 1 }));
    for (let z = 2; z < 8.8; z += 0.55)
      for (const dx of [-0.6, 0, 0.6]) {
        const c = cultivos[i]!;
        if (c === "Tomate") {
          k.caja(x + dx, 1.0, z, 0.03, 1.3, 0.03, mat(0x9a7a4a));
          k.hoja(x + dx, 0.9, z, 0.18, C.hoja);
          k.bola(x + dx + 0.1, 0.8, z, 0.05, mat(0xd9382b));
        } else if (c === "Col") k.hoja(x + dx, 0.5, z, 0.24, 0x8fb0a0);
        else if (c === "Lechuga roja") k.hoja(x + dx, 0.48, z, 0.18, 0x8a3040);
        else k.hoja(x + dx, 0.47, z, c === "Rábano" ? 0.1 : 0.17, c === "Kale" ? 0x2f5f33 : c === "Acelga" ? 0x4f8f3a : 0x9ccc5a);
      }
    letrero(k, cultivos[i]!, x, 0.55, r.z1 + 0.12, 0.7, 0.18, 0, "#f4efe4", "#3a2a1a");
  }
  // Workbench, harvest crates, seed trays and a sink by the core.
  k.caja(-13.4, 0.45, 5.5, 1.0, 0.9, 3.0, mat(C.roble), true);
  for (let i = 0; i < 4; i++) k.caja(-13.4, 0.96 + 0.001 * i, 4.4 + i * 0.7, 0.5, 0.08, 0.6, mat(0x2a2c2f));
  for (let i = 0; i < 5; i++) k.caja(-11 + i * 0.6, 0.15 + (i % 2) * 0.3, 9.4, 0.55, 0.3, 0.4, mat(0x2e7d32), true);
  return {
    kit: k.cerrar(),
    personas: [{ nombre: "Hortelana", x: -3.6, z: 5, yaw: -Math.PI / 2, pose: "kneel" }],
    lugares: [
      { id: "invernadero", label: "Invernadero hidropónico", desc: "Mesas de canales NFT: una lámina de solución nutritiva corre bajo las raíces de las lechugas", x: 2, z: -5, r: 7, ve: { x: 2, z: -0.4, yaw: 0 } },
      { id: "huerto", label: "Huerto en tierra", desc: "Ocho bancales con su cartel (lechugas, col, kale, acelga, tomate, albahaca, rábano) abiertos a la terraza", x: 0, z: 5, r: 7, ve: { x: 0, z: 0.4, yaw: Math.PI } },
    ],
    animales: [],
    fuera: (x, z) => z >= Z1 - 0.2 && z < Z1 + VUELO - 0.9 && x > -10 && x < 16,
    luz: { cielo: 0xfffbea, suelo: 0xb0a080, fuerza: 1.3, fondo: 0xe6efe2 },
  };
}

// ── P3: the cats (turf, shelves and bridges, cat trees, wooden houses, hammocks, stools) ────────────────────────────

function casita(k: Kit, x: number, y: number, z: number, rot = 0, s = 1): void {
  const m = mat(0xd9b88a, { rough: 0.7 });
  k.caja(x, y + 0.2 * s, z, 0.55 * s, 0.4 * s, 0.45 * s, m, y < 0.1, rot);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.42 * s, 0.25 * s, 4, 1), m);
  t.position.set(x, y + 0.52 * s, z);
  t.rotation.y = rot + Math.PI / 4;
  k.g.add(t);
  const ojo = new THREE.Mesh(new THREE.CircleGeometry(0.12 * s, 16), mat(0x2a2018));
  ojo.position.set(x + Math.sin(rot) * 0.23 * s, y + 0.18 * s, z + Math.cos(rot) * 0.23 * s);
  ojo.rotation.y = rot;
  k.g.add(ojo);
}

function arbolGato(k: Kit, x: number, z: number, h: number): { x: number; y: number; z: number }[] {
  const sisal = mat(0xc8b48a, { rough: 1 });
  const tabla = mat(0xd9b88a, { rough: 0.7 });
  k.cil(x, 0, z, 0.06, h, sisal, true);
  k.caja(x, 0.03, z, 0.7, 0.06, 0.7, tabla);
  const sitios: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const y = 0.5 + i * ((h - 0.5) / 3);
    const a = i * 1.9;
    const px = x + Math.cos(a) * 0.3;
    const pz = z + Math.sin(a) * 0.3;
    k.cil(px, y, pz, 0.26, 0.05, tabla);
    if (i === 3) k.cil(px, y + 0.05, pz, 0.24, 0.06, mat(0xefe6d6));
    sitios.push({ x: px, y: y + 0.05, z: pz });
  }
  return sitios;
}

function gatos(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "gatos", { suelo: mat(0xffffff, { map: t.cesped, rough: 1 }), techo: mat(0xf4efe6) });
  const tabla = mat(0xd9b88a, { rough: 0.7 });
  const quietos: { x: number; y: number; z: number; yaw: number }[] = [];
  // A warm wall along the north (inside the glass, x from the core to 8): shelves and bridges stepping up.
  k.bloque({ x0: NUCLEO.x1, x1: 8, z0: Z0 + 0.3, z1: Z0 + 0.5 }, 0, TECHO, mat(0xefe2cc), true);
  for (let i = 0; i < 12; i++) {
    const x = -14 + i * 1.8;
    const y = 0.7 + ((i * 0.55) % 2.2);
    k.caja(x, y, Z0 + 0.72, 0.7, 0.05, 0.42, tabla);
    if (i % 3 === 0) quietos.push({ x, y: y + 0.03, z: Z0 + 0.72, yaw: Math.PI });
    if (i % 4 === 1) casita(k, x, y + 0.03, Z0 + 0.72, 0, 0.8);
    if (i % 4 === 2) {
      // A hanging bridge to the next shelf.
      k.caja(x + 0.9, y + 0.25, Z0 + 0.72, 1.1, 0.03, 0.3, mat(0xa8865e), false);
    }
  }
  // A freestanding warm wall in the middle with shelves, bridges and houses on both faces (the cat-room photos).
  k.bloque({ x0: 4.4, x1: 4.6, z0: -6, z1: 2 }, 0, 2.9, mat(0xefe2cc), true);
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const y = 0.6 + i * 0.5;
      const z = -5.4 + i * 1.6 + (s > 0 ? 0.6 : 0);
      k.caja(4.5 + s * 0.32, y, z, 0.45, 0.05, 0.7, tabla);
      if (i % 2 === 0) casita(k, 4.5 + s * 0.32, y + 0.03, z, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0.7);
      else quietos.push({ x: 4.5 + s * 0.32, y: y + 0.03, z, yaw: s > 0 ? Math.PI / 2 : -Math.PI / 2 });
    }
  // Wall hammocks (round baskets) on the core wall.
  for (const z of [-6, -2, 2, 6]) {
    k.cil(NUCLEO.x1 + 0.35, 1.2 + (z % 4 === 0 ? 0.6 : 0), z, 0.3, 0.12, mat(0xc8b48a, { rough: 1 }));
    quietos.push({ x: NUCLEO.x1 + 0.35, y: 1.3 + (z % 4 === 0 ? 0.6 : 0), z, yaw: Math.PI / 2 });
  }
  // Cat trees as real trees (the last photo): trunks with branches and round platforms.
  for (const [x, z, h] of [[-10, -3, 2.6], [-4, 3, 2.2], [-1, -6, 2.4], [3, 5, 2.8], [10, 2, 2.4], [8, -5, 2.6], [15, -5, 2.0], [15, 5, 2.3]] as const) {
    for (const s of arbolGato(k, x, z, h)) quietos.push({ ...s, yaw: Math.random() * 6 });
  }
  // Wooden houses on the floor, round stools, cushions, beanbags, wall hammocks, litter boxes, the scratching posts.
  for (const [x, z, r] of [[-12, 6, 0], [-7, -6, 0.6], [6, 7, Math.PI], [13, 6, -0.4], [0, 0, 0.3]] as const) casita(k, x, 0, z, r);
  for (const [x, z] of [[-2, 6], [-1, 7.2], [1, 6.4], [8, -1], [9, -2.2], [17, 3]] as const) {
    k.cil(x, 0, z, 0.25, 0.4, tabla, true);
    k.cil(x, 0.4, z, 0.24, 0.05, mat(0xefe6d6));
  }
  for (const [x, z, c] of [[-14, 0, 0x8a9aa0], [5, 3, 0xd8cdb9], [12, -8, 0x7a8a6a]] as const) k.cil(x, 0, z, 0.35, 0.08, mat(c));
  for (const [x, z] of [[17.6, -8], [16.8, 8.6]] as const) k.bola(x, 0.35, z, 0.55, mat(0xe9e2d2), 0.6);
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * 2.6;
    k.caja(x, 0.12, -9.2, 0.6, 0.24, 0.45, mat(0xcfd8dc), true);
  }
  for (const [x, z] of [[-6, 8.8], [4, 8.8], [12, 8.8]] as const) {
    k.cil(x, 0, z, 0.08, 0.9, mat(0xc8b48a, { rough: 1 }), true);
    k.caja(x, 0.03, z, 0.4, 0.06, 0.4, tabla);
  }
  // Pendant lamps (the photo's cones).
  for (const [x, z] of [[-8, 0], [0, -2], [8, 4], [14, -2]] as const) {
    k.cil(x, TECHO - 0.9, z, 0.01, 0.9, mat(0x333333));
    k.cil(x, TECHO - 1.15, z, 0.3, 0.25, mat(0xf2e6c8, { emissive: 0xffe2a8, emissiveIntensity: 0.8 }), false, 0.06);
  }
  for (const [x, z] of [[17.5, -9], [-13.8, 9.2], [7.5, 9.2]] as const) k.maceta(x, z, 1.3, 0xd9b88a);
  return {
    kit: k.cerrar(),
    personas: [{ nombre: "Cuidador de gatos", x: 2, z: 5, yaw: Math.PI, pose: "sit" }],
    lugares: [{ id: "gatos", label: "Acogida de gatos", desc: "Libres por la altura: repisas, puentes, árboles rascadores con plataformas, casitas de madera, taburetes y cojines sobre césped", x: 2, z: 0, r: 12, ve: { x: -12, z: 4, yaw: -Math.PI / 2 } }],
    animales: [{ especie: "gato", n: 14, zona: { minX: NUCLEO.x1 + 1, maxX: X1 - 1, minZ: Z0 + 1.5, maxZ: Z1 - 1 }, quietos: quietos.filter((_, i) => i % 2 === 0).slice(0, 9) }],
    luz: { cielo: 0xfff6e6, suelo: 0xd8d0c0, fuerza: 1.25, fondo: 0xf1ece2 },
  };
}

// ── P4: the hospital (bright rooms with a window wall, electric bed, headwall with monitor, armchair) ──────────────

/** The four patient rooms on the south facade (6,5 × 8,8 m: ≥ 11,1 m² clear, FGI), the nurse station north. */
export const HABITACIONES_HOSPITAL: readonly Rect[] = [0, 1, 2, 3].map((i) => ({ x0: NUCLEO.x1 + i * 6.5, x1: NUCLEO.x1 + (i + 1) * 6.5, z0: PASILLO.z1, z1: Z1 }));

function habitacionHospital(k: Kit, r: Rect, paciente: boolean): void {
  const blanco = mat(0xf7f7f5, { rough: 0.5 });
  const cx = (r.x0 + r.x1) / 2;
  // The electric bed (the photo, Stryker/Hill-Rom type): head against the west wall, along x. Base on four castors, the
  // frame, the mattress in two sections (the back raised 30°), white head and foot boards, split side rails, a blanket.
  const bx = r.x0 + 1.55;
  const bz = r.z0 + 4.6;
  const gris = mat(0xb9c4cc, { metal: 0.5, rough: 0.35 });
  const crema = mat(0xf4f2ee, { rough: 0.4 });
  k.caja(bx, 0.08, bz, 2.25, 0.04, 1.02, mat(0x4a4f55), true);
  for (const dx of [-0.95, 0.95]) for (const dz of [-0.42, 0.42]) k.bola(bx + dx, 0.06, bz + dz, 0.06, mat(0x222222));
  k.caja(bx, 0.3, bz, 0.4, 0.4, 0.5, gris);
  k.caja(bx, 0.5, bz, 2.1, 0.06, 0.98, gris);
  k.caja(bx + 0.35, 0.62, bz, 1.4, 0.18, 0.92, mat(0xffffff, { rough: 0.9 }));
  const respaldo = k.caja(bx - 0.65, 0.78, bz, 0.8, 0.18, 0.92, mat(0xffffff, { rough: 0.9 }));
  respaldo.rotation.z = -0.5;
  k.caja(bx - 0.75, 1.02, bz, 0.4, 0.12, 0.6, mat(0xffffff));
  k.caja(bx + 0.55, 0.73, bz, 1.0, 0.05, 0.96, mat(0x9fc3d6, { rough: 1 }));
  k.caja(r.x0 + 0.42, 0.75, bz, 0.06, 0.65, 1.0, crema);
  k.caja(bx + 1.1, 0.68, bz, 0.06, 0.45, 1.0, crema);
  for (const dz of [-0.5, 0.5]) {
    k.caja(bx - 0.45, 0.82, bz + dz, 0.7, 0.22, 0.03, crema);
    k.caja(bx + 0.55, 0.8, bz + dz, 0.8, 0.18, 0.03, crema);
    k.caja(bx - 0.45, 0.86, bz + dz * 1.02, 0.2, 0.06, 0.01, mat(0x2f6fb3, { emissive: 0x1a4a8a, emissiveIntensity: 0.6 }));
  }
  k.obst.push({ x0: r.x0 + 0.4, x1: bx + 1.15, z0: bz - 0.55, z1: bz + 0.55 });
  // The headwall: white panel with a wood band, the monitor (green trace), gas outlets, the reading light.
  k.caja(r.x0 + 0.1, 1.45, bz, 0.08, 1.3, 2.6, blanco);
  k.caja(r.x0 + 0.12, 1.0, bz, 0.06, 0.12, 2.6, mat(C.roble));
  const pantalla = Kit.lienzo(128, 80, (c) => {
    c.fillStyle = "#0b1a14";
    c.fillRect(0, 0, 128, 80);
    c.strokeStyle = "#5fd38a";
    c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x < 128; x++) c.lineTo(x, 40 - (x % 32 === 10 ? 24 : x % 32 === 12 ? -10 : 0));
    c.stroke();
    c.fillStyle = "#5fd38a";
    c.font = "bold 18px sans-serif";
    c.fillText("72", 96, 22);
  });
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ map: pantalla }));
  mon.position.set(r.x0 + 0.16, 1.75, bz - 0.85);
  mon.rotation.y = Math.PI / 2;
  k.g.add(mon);
  for (const [dz, col] of [[0.6, 0x2e8b57], [0.72, 0x2f6fb3], [0.84, 0xf2f2f2]] as const) k.cil(r.x0 + 0.16, 1.3, bz + dz, 0.03, 0.03, mat(col));
  // IV pole, overbed table, the armchair and the sofa bed, a side table with a plant, the TV, the bathroom pod.
  k.cil(bx - 0.4, 0, bz + 0.85, 0.02, 1.9, mat(0xc9ccd2, { metal: 0.7 }));
  k.caja(bx - 0.4, 1.75, bz + 0.85, 0.12, 0.18, 0.04, mat(0xeaf4ff, { opacity: 0.7 }));
  k.caja(bx + 0.8, 0.85, bz - 0.8, 0.5, 0.04, 0.9, mat(C.roble));
  k.caja(r.x1 - 1.4, 0.25, r.z1 - 1.6, 0.9, 0.5, 0.9, mat(0xe0dbd2), true);
  k.caja(r.x1 - 1.4, 0.7, r.z1 - 1.18, 0.9, 0.5, 0.15, mat(0xe0dbd2));
  k.caja(cx + 0.3, 0.22, r.z1 - 0.9, 2.0, 0.44, 0.8, mat(0xc9c2b6), true);
  k.maceta(r.x1 - 0.5, r.z1 - 0.5, 1.4);
  k.caja(r.x1 - 0.1, 1.6, bz, 0.05, 0.7, 1.2, mat(0x111111));
  k.bloque({ x0: r.x1 - 2.4, x1: r.x1 - 0.1, z0: r.z0 + 0.1, z1: r.z0 + 2.4 }, 0, 2.4, blanco, true);
  k.caja(r.x1 - 1.25, 1.05, r.z0 + 2.41, 0.9, 2.1, 0.02, mat(C.roble));
  // Walls between rooms with the sliding door to the corridor (gap 1,4 m).
  k.muro(r.x0, PASILLO.z1, r.x1, PASILLO.z1, TECHO, blanco, [[0.4, 1.8]]);
  if (r.x1 < X1 - 1) k.muro(r.x1, PASILLO.z1, r.x1, Z1, TECHO, blanco);
  k.caja(r.x0 + 2.5, 1.05, PASILLO.z1 + 0.05, 1.45, 2.1, 0.04, mat(C.vidrio, { opacity: 0.3 }));
  void paciente;
}

function hospital(): Compartimento {
  const k = new Kit();
  cascara(k, "hospital", { suelo: mat(0xe9eae8, { rough: 0.35 }), marco: 0xd0d4d8 });
  const blanco = mat(0xf7f7f5, { rough: 0.5 });
  for (const [i, r] of HABITACIONES_HOSPITAL.entries()) habitacionHospital(k, r, i === 1);
  // East end of the south side: waiting area with sofas toward the window.
  k.caja(14, 0.22, 7, 3, 0.44, 0.9, mat(0x8aa0a8), true);
  k.maceta(17.5, 8.5, 1.5);
  // North side: the nurse station (counter with screens), the pharmacy and the vet room (walls with doors).
  k.caja(-7, 0.55, -2.4, 6, 1.1, 0.7, mat(0xffffff), true);
  k.caja(-7, 1.12, -2.4, 6.2, 0.05, 0.8, mat(C.roble));
  for (let i = 0; i < 3; i++) k.caja(-9 + i * 2, 1.4, -2.6, 0.5, 0.32, 0.03, mat(0x16323a, { emissive: 0x1a4a5a, emissiveIntensity: 0.6 }));
  k.muro(-1, PASILLO.z0, X1, PASILLO.z0, TECHO, blanco, [[1, 2.4], [10, 11.4]]);
  k.muro(9.5, Z0, 9.5, PASILLO.z0, TECHO, blanco);
  letrero(k, "Farmacia", 0.7, 2.5, PASILLO.z0 + 0.09, 1.2, 0.22, 0, "#2f6fb3", "#ffffff");
  letrero(k, "Veterinaria", 10.7, 2.5, PASILLO.z0 + 0.09, 1.3, 0.22, 0, "#2e8b57", "#ffffff");
  for (let i = 0; i < 4; i++) k.caja(2 + i * 1.8, 1.0, Z0 + 0.4, 1.6, 2.0, 0.5, mat(0xf2f4f6), true);
  k.caja(14, 0.45, -6, 1.2, 0.9, 2.2, mat(0xc9ccd2, { metal: 0.6 }), true);
  for (const [x, z] of [[-13.6, -8.5], [-13.6, -4]] as const) k.maceta(x, z, 1.4);
  // Ceiling light panels.
  for (let x = -12; x < 18; x += 4) k.caja(x, TECHO - 0.02, 0, 1.2, 0.02, 0.6, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.9 }));
  return {
    kit: k.cerrar(),
    personas: [
      { nombre: "Enfermera", x: -7.5, z: -1.75, yaw: Math.PI, pose: "stand" },
      { nombre: "Doctora", x: HABITACIONES_HOSPITAL[1]!.x0 + 2.6, z: PASILLO.z1 + 4.2, yaw: -Math.PI / 2, pose: "stand-hands" },
      { nombre: "Paciente", x: HABITACIONES_HOSPITAL[1]!.x0 + 1.2, z: PASILLO.z1 + 4.6, yaw: Math.PI / 2, pose: "supine", y: 0.62 },
    ],
    lugares: [
      { id: "hospital", label: "Hospital: control de enfermería", desc: "El control con sus pantallas, la farmacia y la veterinaria (compartida con la acogida)", x: -7, z: -3, r: 4, ve: { x: -2.5, z: 0.4, yaw: 0.9 } },
      { id: "habitacion-hospital", label: "Hospital: habitación", desc: "Luminosa, con ventanal: cama eléctrica, cabecero con monitor y gases, sillón, sofá cama, baño propio", x: HABITACIONES_HOSPITAL[0]!.x0 + 3, z: 6, r: 3.5, ve: { x: HABITACIONES_HOSPITAL[0]!.x0 + 3.6, z: 3, yaw: Math.PI } },
    ],
    animales: [],
    luz: { cielo: 0xffffff, suelo: 0xe0e4e8, fuerza: 1.45, fondo: 0xf4f6f8 },
  };
}

// ── P5–P6: the residence (classic luxury: chandelier, mouldings, heavy curtains; one suite per resident) ─────────

/** A suite drawn in its own frame: x across (0..8,5), z from the corridor (0) to the facade (8,8). */
function suiteLocal(k: Kit, residente: string): void {
  const t = tex();
  const pared = mat(0xefe4d0, { rough: 0.8 });
  const moldura = mat(0xf7f0e2, { rough: 0.6 });
  const oro = mat(0xc9a25a, { metal: 0.85, rough: 0.3 });
  const W = 8.5;
  const D = 8.8;
  k.bloque({ x0: 0, x1: W, z0: 0, z1: D }, 0.001, 0.004, mat(0xffffff, { map: t.nogalSuelo, rough: 0.5 }));
  // Walls: the corridor wall with the door, the party wall on the east (the next suite's mirror shares the west).
  k.muro(0, 0, W, 0, TECHO, pared, [[0.75, 1.75]]);
  k.muro(W, 0, W, D, TECHO, pared);
  // Wainscot panels (mouldings) on the party wall and the cornice all round.
  for (let z = 4; z < D - 0.4; z += 1.2) k.caja(W - 0.09, 0.55, z + 0.5, 0.02, 0.7, 1.0, moldura);
  k.caja(W - 0.1, TECHO - 0.08, D / 2, 0.06, 0.16, D, moldura);
  // The coffered ceiling with its gold cove ring and the crystal chandelier.
  for (let i = 1; i < 4; i++) k.caja((W / 4) * i, TECHO - 0.07, 6.2, 0.12, 0.14, 5.0, moldura);
  for (let i = 0; i < 3; i++) k.caja(W / 2, TECHO - 0.07, 4.2 + i * 2, W, 0.14, 0.12, moldura);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.04, 8, 40), mat(0xffe0a0, { emissive: 0xffc870, emissiveIntensity: 1.2 }));
  aro.rotation.x = Math.PI / 2;
  aro.position.set(W / 2, TECHO - 0.12, 6.2);
  k.g.add(aro);
  k.cil(W / 2, TECHO - 0.7, 6.2, 0.015, 0.7, oro);
  for (let tier = 0; tier < 3; tier++) {
    const rr = 0.55 - tier * 0.15;
    const y = TECHO - 0.75 - tier * 0.22;
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.02, 6, 24), oro);
    anillo.rotation.x = Math.PI / 2;
    anillo.position.set(W / 2, y, 6.2);
    k.g.add(anillo);
    for (let i = 0; i < 10 - tier * 2; i++) {
      const a = (i / (10 - tier * 2)) * Math.PI * 2;
      k.bola(W / 2 + Math.cos(a) * rr, y + 0.06, 6.2 + Math.sin(a) * rr, 0.045, mat(0xfff2d0, { emissive: 0xffd890, emissiveIntensity: 1.5 }));
      k.bola(W / 2 + Math.cos(a) * rr, y - 0.08, 6.2 + Math.sin(a) * rr, 0.025, mat(0xf4fbff, { opacity: 0.7, metal: 0.2, rough: 0.05 }));
    }
  }
  // The bathroom: walls with a door, freestanding tub, double vanity, walk-in shower.
  k.muro(2.6, 0, 2.6, 3.6, TECHO, pared);
  k.muro(2.6, 3.6, W, 3.6, TECHO, pared, [[0.5, 1.4]]);
  k.cil(6.9, 0, 1.7, 0.75, 0.6, mat(0xffffff, { rough: 0.2 }), true, 0.85);
  k.cil(6.9, 0.45, 1.7, 0.66, 0.16, mat(0xe8f4f8, { rough: 0.05 }), false, 0.76);
  k.caja(W - 0.35, 0.45, 1.7, 0.6, 0.9, 1.0, mat(C.travertino, { rough: 0.3 }), true);
  k.caja(4.5, 0.45, 0.35, 1.8, 0.9, 0.55, mat(C.nogal), true);
  k.caja(4.5, 0.92, 0.35, 1.9, 0.05, 0.6, mat(0xf2ede4, { rough: 0.2 }));
  k.caja(4.5, 1.7, 0.08, 1.6, 0.9, 0.02, mat(0xdfe8ec, { metal: 0.9, rough: 0.05 }));
  k.caja(3.3, 1.1, 0.9, 0.02, 2.2, 1.6, mat(C.vidrio, { opacity: 0.25 }), true);
  // The entry: wardrobe of walnut with brass handles.
  k.caja(0.35, 1.2, 2.2, 0.6, 2.4, 2.4, mat(C.nogal), true);
  for (const z of [1.6, 2.8]) k.caja(0.67, 1.2, z, 0.02, 0.4, 0.03, oro);
  // The bed: tall tufted headboard on the east wall, canopy-less, linen and a gold throw; nightstands and lamps.
  const by = 6.1;
  k.caja(W - 0.12, 1.25, by, 0.12, 2.0, 2.4, mat(0x7a5a46, { rough: 0.9 }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.bola(W - 0.18, 0.8 + i * 0.4, by - 0.8 + j * 0.8, 0.03, oro);
  k.caja(W - 1.3, 0.3, by, 2.2, 0.4, 2.0, mat(0x5a3a2a), true);
  k.caja(W - 1.3, 0.58, by, 2.15, 0.18, 1.95, mat(0xfaf6ee));
  k.caja(W - 1.9, 0.69, by, 0.6, 0.04, 2.0, mat(0xc9a25a, { rough: 0.6 }));
  for (const s of [-1, 1]) {
    k.caja(W - 0.55, 0.72, by + s * 0.45, 0.4, 0.18, 0.6, mat(0xffffff));
    k.caja(W - 0.3, 0.3, by + s * 1.5, 0.5, 0.6, 0.5, mat(C.nogal), true);
    k.cil(W - 0.3, 0.6, by + s * 1.5, 0.06, 0.4, oro);
    k.cil(W - 0.3, 1.0, by + s * 1.5, 0.22, 0.28, mat(0xf4e6c4, { emissive: 0xffe0a0, emissiveIntensity: 0.9 }), false, 0.14);
  }
  // The rug, the sofa and armchairs round a table with flowers, the writing desk.
  k.bloque({ x0: 1.0, x1: 5.0, z0: 4.4, z1: 8.0 }, 0.005, 0.012, mat(0xffffff, { map: t.alfombra, rough: 1 }));
  const terciopelo = mat(0x6a2f33, { rough: 0.95 });
  k.caja(1.0, 0.25, 6.2, 0.9, 0.5, 2.2, terciopelo, true);
  k.caja(0.62, 0.65, 6.2, 0.18, 0.6, 2.2, terciopelo);
  for (const z of [5.0, 7.4]) k.caja(1.0, 0.45, z, 0.9, 0.35, 0.15, terciopelo);
  for (const [x, z] of [[3.6, 5.0], [3.6, 7.4]] as const) {
    k.caja(x, 0.25, z, 0.8, 0.5, 0.8, mat(0xd9c29a, { rough: 0.95 }), true);
    k.caja(x + 0.35, 0.65, z, 0.12, 0.55, 0.8, mat(0xd9c29a, { rough: 0.95 }));
  }
  k.cil(2.4, 0, 6.2, 0.06, 0.5, oro);
  k.cil(2.4, 0.5, 6.2, 0.55, 0.04, mat(0xeef6fa, { opacity: 0.6, rough: 0.05 }), true);
  for (let i = 0; i < 6; i++) k.bola(2.4 + Math.cos(i) * 0.12, 0.7 + (i % 2) * 0.06, 6.2 + Math.sin(i) * 0.12, 0.07, mat([0xf4a6b8, 0xffffff, 0xf2c6d0][i % 3]!));
  k.caja(5.4, 0.38, 4.1, 1.3, 0.04, 0.6, mat(C.nogal));
  for (const dx of [-0.58, 0.58]) k.caja(5.4 + dx, 0.18, 4.1, 0.05, 0.36, 0.55, mat(C.nogal));
  // The facade: heavy curtains drawn aside, sheers, the window (the glass is the building's).
  const cortina = mat(0x4a5a3a, { rough: 1 });
  for (const x of [0.4, 2.9, 5.6, 8.1]) {
    for (let f = 0; f < 4; f++) k.caja(x + (f - 1.5) * 0.09, TECHO / 2 - 0.05, D - 0.25 + (f % 2) * 0.04, 0.12, TECHO - 0.2, 0.08, cortina);
  }
  k.caja(W / 2, TECHO - 0.15, D - 0.2, W, 0.25, 0.12, oro);
  k.caja(W / 2, TECHO / 2, D - 0.12, W - 1, TECHO - 0.3, 0.01, mat(0xffffff, { opacity: 0.25 }));
  // Her name by the door (the corridor side) is drawn by the floor; a framed painting over the sofa.
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ map: tex().cuadros[residente.length % 4]! }));
  cuadro.position.set(0.71 + 0.01, 1.8, 6.2);
  cuadro.rotation.y = Math.PI / 2;
  k.g.add(cuadro);
  k.caja(0.7, 1.8, 6.2, 0.02, 1.15, 1.55, oro);
}

/** The world rectangle of a local one (the suite frame turned to its row). */
function aMundo(s: Suite, r: Rect): Rect {
  if (s.fila === "sur") return { x0: s.x0 + r.x0, x1: s.x0 + r.x1, z0: s.z0 + r.z0, z1: s.z0 + r.z1 };
  // North row: turned 180° about its centre: local (x, z) → (x1 − x, z1 − z).
  return { x0: s.x1 - r.x1, x1: s.x1 - r.x0, z0: s.z1 - r.z1, z1: s.z1 - r.z0 };
}

function residencia(id: "residencia-a" | "residencia-b"): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, id, { suelo: mat(0xffffff, { map: t.nogalSuelo, rough: 0.5 }), techo: mat(0xf7f0e2), marco: 0x2a2420 });
  // The corridor: the runner, wainscot, brass sconces, the cove light.
  k.bloque({ x0: PASILLO.x0, x1: PASILLO.x1, z0: -0.8, z1: 0.8 }, 0.004, 0.01, mat(0xffffff, { map: t.pasilloAlfombra, rough: 1 }));
  const oro = mat(0xc9a25a, { metal: 0.85, rough: 0.3 });
  for (let x = PASILLO.x0 + 2; x < PASILLO.x1; x += 4.25)
    for (const z of [PASILLO.z0 + 0.1, PASILLO.z1 - 0.1]) {
      k.caja(x, 1.9, z, 0.08, 0.25, 0.08, oro);
      k.bola(x, 2.1, z, 0.08, mat(0xfff0c8, { emissive: 0xffd890, emissiveIntensity: 1.4 }));
    }
  k.caja((PASILLO.x0 + PASILLO.x1) / 2, TECHO - 0.05, 0, PASILLO.x1 - PASILLO.x0, 0.04, 0.3, mat(0xfff2d0, { emissive: 0xffe0a0, emissiveIntensity: 0.25 }));
  // The suites (Berón 2026-12-18: «se entra por una puerta así se puede poner más detalles dentro»): from the corridor only
  // their walls and closed doors; each door opens onto the suite's own compartment (suiteInterior), all alike for now.
  const pared = mat(0xefe4d0, { rough: 0.8 });
  const nogal = mat(C.nogal, { rough: 0.45 });
  const finSur = id === "residencia-a" ? SALA_COMUN.x0 : X1;
  k.muro(NUCLEO.x1, PASILLO.z0, X1, PASILLO.z0, TECHO, pared);
  k.muro(NUCLEO.x1, PASILLO.z1, finSur, PASILLO.z1, TECHO, pared);
  for (let x = NUCLEO.x1 + 0.6; x < X1; x += 1.4) for (const z of [PASILLO.z0 + 0.09, PASILLO.z1 - 0.09]) if (z < 0 || x < finSur) k.caja(x, 0.5, z, 1.1, 0.6, 0.02, mat(0xf7f0e2, { rough: 0.6 }));
  for (const s of suitesDe(id)) {
    const lado = s.fila === "sur" ? -1 : 1;
    const z = s.puerta.z + lado * 0.085;
    // The door: walnut leaf with two raised panels, its brass architrave, lever and number.
    k.caja(s.puerta.x, 1.1, z, 1.0, 2.2, 0.03, nogal);
    for (const y of [0.6, 1.55]) k.caja(s.puerta.x, y, z + lado * 0.02, 0.72, 0.7, 0.01, mat(0x4a2f1f, { rough: 0.5 }));
    k.caja(s.puerta.x, 2.26, z, 1.24, 0.12, 0.04, oro);
    for (const d of [-0.56, 0.56]) k.caja(s.puerta.x + d, 1.13, z, 0.08, 2.26, 0.04, oro);
    k.caja(s.puerta.x + 0.36, 1.05, z + lado * 0.04, 0.14, 0.03, 0.03, oro);
    letrero(k, `${s.numero} · ${s.residente}`, s.puerta.x + (s.fila === "sur" ? 1.2 : -1.2), 1.55, z + lado * 0.01, 0.9, 0.18, s.fila === "sur" ? Math.PI : 0, "#2a2420", "#d9b779");
  }
  // The west party wall of the first suites against the core is the core itself; the 5's common room.
  if (id === "residencia-a") {
    const r = SALA_COMUN;
    k.muro(r.x0, r.z0, r.x0, r.z1, TECHO, mat(0xefe4d0, { rough: 0.8 }));
    k.muro(r.x0, r.z0, r.x1, r.z0, TECHO, mat(0xefe4d0, { rough: 0.8 }), [[1.5, 4.5]]);
    // Fireplace, bookshelves, the long table and sofas.
    k.caja(r.x1 - 0.35, 0.6, (r.z0 + r.z1) / 2, 0.5, 1.2, 1.8, mat(C.travertino, { rough: 0.3 }), true);
    k.caja(r.x1 - 0.12, 0.45, (r.z0 + r.z1) / 2, 0.05, 0.5, 0.9, mat(0xff8a3a, { emissive: 0xff6a20, emissiveIntensity: 1.5 }));
    for (let i = 0; i < 4; i++) k.caja(r.x0 + 0.25, 1.4, r.z0 + 1.6 + i * 1.6, 0.4, 2.8, 1.5, mat(C.nogal), true);
    k.caja((r.x0 + r.x1) / 2, 0.75, r.z0 + 5, 4, 0.06, 1.1, mat(C.nogal), true);
    for (const z of [3.8, 8]) k.caja((r.x0 + r.x1) / 2 + 1, 0.25, z, 2.6, 0.5, 0.9, mat(0x6a2f33, { rough: 0.95 }), true);
  }
  return {
    kit: k.cerrar(),
    personas: id === "residencia-a" ? [{ nombre: "Kushal", x: (SALA_COMUN.x0 + SALA_COMUN.x1) / 2 + 1, z: 4.0, yaw: 0, pose: "sit" }] : [{ nombre: "Maite", x: 4, z: 0, yaw: Math.PI / 2, pose: "stand" }],
    lugares: [
      { id: `pasillo-${id}`, label: `Residencia ${id === "residencia-a" ? "A" : "B"}: pasillo`, desc: `El pasillo de 2,4 m con alfombra, apliques de latón y ${suitesDe(id).length} suites${id === "residencia-a" ? " y la sala común" : ""}`, x: 0, z: 0, r: 4, ve: { x: NUCLEO.x1 + 1.2, z: 0, yaw: -Math.PI / 2 } },
      ...suitesDe(id).map((s) => ({ id: `suite-${s.numero}`, label: `Suite ${s.numero} · ${s.residente}`, desc: "Clásica de lujo, se entra por su puerta: lámpara de araña, techo artesonado, cortinas pesadas, cama con cabecero capitoné y baño con bañera exenta", x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, r: 3, ve: anteSuite(s) })),
    ],
    animales: [],
    luz: { cielo: 0xfff0d8, suelo: 0x8a6a50, fuerza: 1.0, fondo: 0xe6dccb },
  };
}

/** Where she stands in the corridor before a suite's door (facing it). */
export const anteSuite = (s: Suite): { x: number; z: number; yaw: number } => (s.fila === "sur" ? { x: s.puerta.x, z: s.puerta.z - 0.8, yaw: Math.PI } : { x: s.puerta.x, z: s.puerta.z + 0.8, yaw: 0 });
/** A suite's own compartment, local frame (x 0–8,5 east, z 0–8,8 from the corridor wall to the facade): its door. */
export const PUERTA_SUITE = { x: 1.25, z: 0 } as const;
export const DENTRO_SUITE = { x: PUERTA_SUITE.x, z: 1.0, yaw: Math.PI } as const;

/** Inside a suite (one for all, Berón 2026-12-18 «las suites son iguales de momento»): the classic luxury room of the
 * photo, its closed door to the corridor, its own walls, ceiling and the window wall to the city. */
function suiteInterior(): Compartimento {
  const k = new Kit();
  const W = 8.5;
  const D = 8.8;
  k.caja(W / 2, -0.16, D / 2, W + 0.4, 0.3, D + 0.4, mat(C.blanco, { rough: 0.6 }));
  k.bloque({ x0: 0, x1: W, z0: 0, z1: D }, TECHO, TECHO + 0.1, mat(0xf7f0e2, { rough: 0.9 }));
  suiteLocal(k, "Suite");
  const pared = mat(0xefe4d0, { rough: 0.8 });
  k.muro(0, 0, 0, D, TECHO, pared);
  // The closed door in its gap (the way out: the orange button by it), brass architrave and lever.
  k.caja(PUERTA_SUITE.x, 1.1, 0.06, 1.0, 2.2, 0.04, mat(C.nogal, { rough: 0.45 }), true);
  for (const y of [0.6, 1.55]) k.caja(PUERTA_SUITE.x, y, 0.09, 0.72, 0.7, 0.01, mat(0x4a2f1f, { rough: 0.5 }));
  const oro = mat(0xc9a25a, { metal: 0.85, rough: 0.3 });
  k.caja(PUERTA_SUITE.x, 2.26, 0.09, 1.24, 0.12, 0.04, oro);
  k.caja(PUERTA_SUITE.x - 0.36, 1.05, 0.12, 0.14, 0.03, 0.03, oro);
  // The window wall of the facade (the city beyond), the cornice and skirting all round.
  k.cristal(0, D, W, D, TECHO, 1.4, 0x2a2420);
  const moldura = mat(0xf7f0e2, { rough: 0.6 });
  k.caja(0.1, TECHO - 0.08, D / 2, 0.06, 0.16, D, moldura);
  k.caja(W / 2, TECHO - 0.08, 0.1, W, 0.16, 0.06, moldura);
  for (let z = 4; z < D - 0.4; z += 1.2) k.caja(0.09, 0.55, z + 0.5, 0.02, 0.7, 1.0, moldura);
  // Two wall sconces by the bed and a console with a mirror at the entry.
  k.caja(0.3, 0.8, 1.0 + 2.6, 0.4, 0.05, 0.9, mat(C.nogal));
  k.caja(0.08, 1.6, 3.6, 0.02, 0.9, 0.7, mat(0xdfe8ec, { metal: 0.9, rough: 0.05 }));
  return {
    kit: k.cerrar(),
    personas: [],
    lugares: [],
    animales: [],
    fuera: (x, z) => x > 0.25 && x < W - 0.25 && z > 0.25 && z < D - 0.25,
    luz: { cielo: 0xfff0d8, suelo: 0x8a6a50, fuerza: 1.0, fondo: 0xe6dccb },
  };
}

// ── P1: the restaurant, with the building's big windows (Berón 2026-12-18) ───────────────────────────────────────────

/** The restaurant's centre on its floor (its island kitchen in the middle). */
export const RESTAURANTE = { x: 2, z: 0 } as const;

function restauranteCasa(): Compartimento {
  const k = new Kit();
  cascara(k, "restaurante", { suelo: mat(0x8a6a48, { rough: 0.6 }), techo: mat(0xf1e9da, { rough: 0.9 }), marco: 0x1a1a1a });
  const r = dibujarRestaurante({ ventanales: true });
  r.position.set(RESTAURANTE.x, 0.004, RESTAURANTE.z);
  k.g.add(r);
  // Its solids: the counter band (its staff gap on the +X end), the cooking line and the back counters, the tables.
  const X = RESTAURANTE.x;
  const b = ISLA.banda;
  for (const q of [
    { x0: -ISLA.hx, x1: ISLA.hx, z0: -ISLA.hz, z1: -ISLA.hz + b },
    { x0: -ISLA.hx, x1: ISLA.hx, z0: ISLA.hz - b, z1: ISLA.hz },
    { x0: -ISLA.hx, x1: -ISLA.hx + b, z0: -ISLA.hz, z1: ISLA.hz },
    { x0: ISLA.hx - b, x1: ISLA.hx, z0: -ISLA.hz, z1: ISLA.hueco.z0 },
    { x0: ISLA.hx - b, x1: ISLA.hx, z0: ISLA.hueco.z1, z1: ISLA.hz },
    { x0: -2.8, x1: 1.8, z0: -0.4, z1: 0.4 },
  ])
    k.obst.push({ x0: q.x0 + X, x1: q.x1 + X, z0: q.z0, z1: q.z1 });
  for (const [x, z] of MESAS) k.circ.push({ x: x + X, z, r: 1.05 });
  // Olive trees and planters along the glass (the photos' green).
  for (const z of [-8.6, 8.6]) for (let x = -12; x < 18; x += 6) k.maceta(x, z, 1.4);
  const personas: Persona[] = [
    { nombre: "Chef", x: X - 0.8, z: -0.75, yaw: 0, pose: "stand-hands" },
    { nombre: "Cocinera", x: X + 0.8, z: 0.75, yaw: Math.PI, pose: "stand-hands" },
    ...MESAS.slice(0, 8).map(([x, z], i) => {
      const a = 0.4 + (i % 3) * ((2 * Math.PI) / 3);
      return { nombre: `Comensal ${i + 1}`, x: x + X + Math.cos(a) * 0.85, z: z + Math.sin(a) * 0.85, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), pose: "sit" };
    }),
  ];
  return {
    kit: k.cerrar(),
    personas,
    lugares: [
      { id: "barra", label: "Restaurante: la barra", desc: "La barra de mármol y roble estriado con los taburetes de terciopelo; la cocina en el centro", x: X, z: -ISLA.hz - 0.9, r: 2, ve: { x: X, z: -ISLA.hz - 1.4, yaw: Math.PI } },
      { id: "cocina", label: "Restaurante: la cocina (centro)", desc: "Dentro de la barra: inducción y plancha bajo la campana, horno mixto, salamandra, cajones refrigerados", x: X, z: -1.1, r: 2, ve: { x: X + ISLA.hx - 1.6, z: 0, yaw: Math.PI / 2 } },
      { id: "comedor", label: "Restaurante: el comedor", desc: "Mesas redondas con mantel y sillones de terciopelo ante los grandes ventanales", x: X + 3.5, z: 4.6, r: 3, ve: { x: 15, z: 3, yaw: Math.PI / 2 + 0.3 } },
    ],
    animales: [],
    luz: { cielo: 0xfff3e0, suelo: 0x6b5a48, fuerza: 1.0, fondo: 0xd9cfbf },
  };
}

/** The ring in the basement is drawn by the ring's own building (edificio-combate): here only its place in the list. */
function ringSotano(): Compartimento {
  return { kit: new Kit(), personas: [], lugares: [], animales: [], luz: { cielo: 0x404050, suelo: 0x101014, fuerza: 0.5, fondo: 0x050507 } };
}

// ── P7: the gym (the dark strength room, the treadmills at the window, the glass atrium with its tree) ─────────────

export const ATRIO = { x: 11, z: -1, r: 3.4 } as const;

function gimnasio(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "gimnasio", { suelo: mat(0xffffff, { map: t.parquet, rough: 0.6 }), techo: mat(0x1d1f22) });
  // Strength room (west, x < 3): rubber floor, power racks, benches, dumbbells, plate trees, pendant lights.
  k.bloque({ x0: NUCLEO.x1, x1: 3, z0: Z0, z1: Z1 }, 0, 0.012, mat(C.goma, { rough: 1 }));
  const negro = mat(0x111214, { metal: 0.6, rough: 0.4 });
  const discos = [0xc0392b, 0x2f6fb3, 0xf2c12e, 0x2e8b57, 0x111214];
  for (let i = 0; i < 5; i++) {
    const x = -12.5 + i * 3.2;
    const z = -6.6;
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]] as const) k.caja(x + dx, 1.2, z + dz, 0.08, 2.4, 0.08, negro);
    k.caja(x, 2.4, z, 1.3, 0.08, 1.3, negro);
    k.obst.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7 });
    k.cil(x, 1.35, z + 0.66, 0.015, 0.01, negro);
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2, 8), mat(0xc9ccd2, { metal: 0.9 }));
    barra.rotation.x = Math.PI / 2;
    barra.rotation.z = Math.PI / 2;
    barra.position.set(x, 1.35, z + 0.66);
    k.g.add(barra);
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 20), mat(discos[i]!));
      d.rotation.z = Math.PI / 2;
      d.position.set(x + s * 0.9, 1.35, z + 0.66);
      k.g.add(d);
    }
    k.caja(x, 0.25, z + 1.8, 0.35, 0.45, 1.2, mat(0x1a1a1a), true);
  }
  // Dumbbell rack along the north glass, plate trees, the bag and the mat for her MMA.
  k.caja(-6, 0.45, Z0 + 0.9, 10, 0.9, 0.6, negro, true);
  for (let i = 0; i < 20; i++) k.caja(-10.7 + i * 0.5, 0.95, Z0 + 0.9, 0.12, 0.12, 0.4, mat(0x2a2c2f, { metal: 0.5 }));
  for (const [x, z] of [[-13.5, 0], [1.5, -6.5]] as const) {
    k.cil(x, 0, z, 0.05, 1.3, negro, true);
    for (let j = 0; j < 4; j++) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - j * 0.02, 0.2 - j * 0.02, 0.05, 18), mat(discos[j]!));
      d.position.set(x, 0.3 + j * 0.2, z);
      d.rotation.x = Math.PI / 2;
      k.g.add(d);
    }
  }
  k.bloque({ x0: -13.5, x1: -6, z0: 2.5, z1: 8.5 }, 0.012, 0.06, mat(0x1f3b5a, { rough: 0.9 }));
  k.cil(-4.5, 0.4, 6, 0.2, 1.2, mat(0x8c2f2b, { rough: 0.8 }), true);
  k.cil(-4.5, 1.6, 6, 0.01, 1.8, mat(0x333333));
  for (let x = -12; x < 3; x += 3.5)
    for (const z of [-3, 4]) {
      k.cil(x, TECHO - 0.6, z, 0.01, 0.6, mat(0x333333));
      k.cil(x, TECHO - 0.75, z, 0.35, 0.15, mat(0x2a2a2a), false, 0.25);
      k.cil(x, TECHO - 0.76, z, 0.3, 0.01, mat(0xffe2b0, { emissive: 0xffd28a, emissiveIntensity: 1.6 }));
    }
  // The atrium: a glass cylinder with soil, rocks, grasses and its tree (the luxury gym photo).
  const vid = new THREE.Mesh(new THREE.CylinderGeometry(ATRIO.r, ATRIO.r, TECHO, 48, 1, true), mat(C.vidrio, { opacity: 0.18, rough: 0.05, side: THREE.DoubleSide }));
  vid.position.set(ATRIO.x, TECHO / 2, ATRIO.z);
  k.g.add(vid);
  k.circ.push({ x: ATRIO.x, z: ATRIO.z, r: ATRIO.r });
  k.cil(ATRIO.x, 0, ATRIO.z, ATRIO.r - 0.05, 0.25, mat(0xffffff, { map: t.tierra, rough: 1 }));
  k.cil(ATRIO.x, TECHO - 0.05, ATRIO.z, ATRIO.r + 0.2, 0.1, mat(0xcfe8ff, { emissive: 0xeaf6ff, emissiveIntensity: 0.9 }));
  k.arbol(ATRIO.x, ATRIO.z, 3.1, 1.3, 0.25, false);
  for (let i = 0; i < 14; i++) {
    const a = i * 0.45;
    const rr = 1.2 + (i % 3) * 0.6;
    if (i % 4 === 0) k.bola(ATRIO.x + Math.cos(a) * rr, 0.35, ATRIO.z + Math.sin(a) * rr, 0.25, mat(0x8a8478, { rough: 1 }), 0.7);
    else k.hoja(ATRIO.x + Math.cos(a) * rr, 0.4, ATRIO.z + Math.sin(a) * rr, 0.22, C.hoja2);
  }
  // Treadmills in a row facing the south glass (the city), ellipticals and wooden bikes by the atrium.
  for (let i = 0; i < 7; i++) {
    const x = 4.5 + i * 2.1;
    k.caja(x, 0.12, Z1 - 1.6, 0.8, 0.22, 1.9, mat(0x1a1b1d), true);
    k.caja(x, 0.24, Z1 - 1.7, 0.55, 0.02, 1.5, mat(0x333538));
    for (const s of [-1, 1]) k.caja(x + s * 0.35, 0.75, Z1 - 0.8, 0.05, 1.2, 0.05, mat(0x9aa0a6, { metal: 0.7 }));
    k.caja(x, 1.35, Z1 - 0.75, 0.6, 0.35, 0.06, mat(0x0d1a24, { emissive: 0x1a3a5a, emissiveIntensity: 0.7 }));
  }
  for (const [x, z] of [[6, -6], [8.5, -7], [14, -7.5], [16.5, -6]] as const) {
    k.caja(x, 0.35, z, 0.5, 0.4, 1.4, mat(C.roble), true);
    k.cil(x, 0.35, z - 0.45, 0.28, 0.05, mat(C.roble));
    k.caja(x, 1.0, z + 0.4, 0.06, 1.0, 0.06, mat(C.roble));
  }
  // A curved light line on the ceiling over the cardio (the photo's ring of light).
  const luz = new THREE.Mesh(new THREE.TorusGeometry(7, 0.03, 6, 64, Math.PI), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.4 }));
  luz.rotation.x = Math.PI / 2;
  luz.position.set(11, TECHO - 0.06, 1);
  k.g.add(luz);
  return {
    kit: k.cerrar(),
    personas: [
      { nombre: "Atleta", x: 6.6, z: Z1 - 1.7, yaw: Math.PI, pose: "stand" },
      { nombre: "Levantadora", x: -9.3, z: -5.8, yaw: Math.PI, pose: "lunge" },
      { nombre: "Entrenador", x: -3.5, z: 5.5, yaw: -Math.PI / 2, pose: "brace" },
    ],
    lugares: [
      { id: "fuerza", label: "Gimnasio: zona de fuerza", desc: "Suelo de goma, jaulas de potencia con discos de colores, mancuernas, el tatami y el saco del MMA de Doménica", x: -6, z: -2, r: 7, ve: { x: -6, z: 2, yaw: 0 } },
      { id: "atrio", label: "Gimnasio: patio del árbol", desc: "Un patio de cristal con su árbol, rocas y hierbas en medio del gimnasio; las cintas miran a la ciudad", x: ATRIO.x, z: ATRIO.z, r: 5, ve: { x: ATRIO.x - 5.5, z: ATRIO.z + 2.8, yaw: -1.1 } },
    ],
    animales: [],
    luz: { cielo: 0xfff0d8, suelo: 0x3a3a40, fuerza: 0.85, fondo: 0x2a2d33 },
  };
}

// ── P8: the yoga shala (wood, the window to the forest, mats and bolsters, plants and candles, carved panels) ──────

function yoga(): Compartimento {
  const k = new Kit();
  const t = tex();
  cascara(k, "yoga", { suelo: mat(0xffffff, { map: t.parquet, rough: 0.55 }), techo: mat(0xe6d6bc), marco: 0x6e4a2e });
  // Wooden beams and a carved lattice band on the ceiling.
  for (let x = -14; x < 19; x += 3) k.caja(x, TECHO - 0.15, 0, 0.22, 0.3, 20, mat(0x8a5a2e));
  for (const z of [-5, 0, 5]) k.caja(2, TECHO - 0.12, z, 34, 0.22, 0.18, mat(0x8a5a2e));
  // Carved wood panels (mandalas) on the core wall and a small brass statue between them.
  const tallado = mat(0xffffff, { map: t.tallado, rough: 0.8 });
  for (const z of [-6.5, -0.2, 5.5]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), tallado);
    m.position.set(NUCLEO.x1 + 0.02, 1.6, z);
    m.rotation.y = Math.PI / 2;
    k.g.add(m);
  }
  // The rope wall (Iyengar) on the north side, with its rings.
  k.caja(-6, 1.5, Z0 + 0.35, 6, 3, 0.15, mat(C.roble), true);
  for (let i = 0; i < 6; i++) {
    for (const y of [0.9, 2.2]) k.bola(-8.5 + i, y, Z0 + 0.45, 0.05, mat(0x888888, { metal: 0.8 }));
    k.caja(-8.5 + i, 1.4, Z0 + 0.5, 0.03, 1.1, 0.03, mat(0xd8cdb9));
  }
  // Mats with their bolsters in rows, facing east (the forest).
  const esterilla = [mat(0x4a4a48, { rough: 1 }), mat(0x8a5a3a, { rough: 1 })];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const x = -8 + i * 6;
      const z = -6 + j * 3;
      k.caja(x, 0.004, z, 1.85, 0.008, 0.66, esterilla[(i + j) % 2]!);
      const b = k.cil(x - 0.7, 0.008, z, 0.13, 0.5, mat(0x3a3a3a, { rough: 1 }));
      b.rotation.x = Math.PI / 2;
      b.position.y = 0.13;
    }
  // Plants and candles along the windows (the photo with candles), hanging plants, blocks and straps by the wall.
  for (let x = -12; x < 18; x += 2.2) {
    k.maceta(x, Z1 - 0.6, 1.1 + (Math.abs(Math.sin(x)) * 0.9), 0x3a3a38);
    k.cil(x + 0.9, 0, Z1 - 0.4, 0.05, 0.18 + (x % 3) * 0.03, mat(0xfff4e0, { emissive: 0xffc070, emissiveIntensity: 1.3 }));
  }
  for (let z = -8; z < 9; z += 2.5) {
    k.cil(X1 - 0.5, 0, z, 0.05, 0.15, mat(0xfff4e0, { emissive: 0xffc070, emissiveIntensity: 1.3 }));
    k.maceta(X1 - 0.6, z + 1.2, 1.4, 0x3a3a38);
  }
  for (let x = -10; x < 18; x += 4) {
    k.cil(x, TECHO - 0.8, Z1 - 1, 0.01, 0.8, mat(0x6a5a40));
    for (let i = 0; i < 6; i++) k.hoja(x + Math.cos(i) * 0.2, TECHO - 0.95 - i * 0.12, Z1 - 1 + Math.sin(i) * 0.2, 0.14, C.hoja2);
  }
  for (let i = 0; i < 8; i++) k.caja(-13.6, 0.05 + i * 0.1, 8.2, 0.3, 0.1, 0.22, mat(0x6a4fb3 + i * 0x020202));
  // Wall sconces on the core wall.
  for (const z of [-3.3, 2.7]) k.caja(NUCLEO.x1 + 0.08, 2.0, z, 0.08, 0.3, 0.12, mat(0xfff0c8, { emissive: 0xffd890, emissiveIntensity: 1.2 }));
  // The teacher's low altar of carved teak under the forest window (the photos): candles in clusters, a brass bowl,
  // flowers; a carved wooden screen behind it, and big leafy plants (monstera, ficus) in baskets round the room.
  const teca = mat(0x7a4a26, { rough: 0.6 });
  const vela = mat(0xfff4e0, { emissive: 0xffc070, emissiveIntensity: 1.5 });
  k.caja(16.2, 0.2, 0, 0.7, 0.4, 3.2, teca, true);
  for (let i = 0; i < 14; i++) k.cil(16.0 + (i % 3) * 0.18, 0.4, -1.3 + i * 0.2, 0.035 + (i % 2) * 0.015, 0.08 + (i % 4) * 0.05, vela);
  k.cil(16.3, 0.4, 0.1, 0.16, 0.08, mat(C.laton, { metal: 0.9, rough: 0.3 }), false, 0.2);
  for (let i = 0; i < 5; i++) k.bola(16.4, 0.5 + (i % 2) * 0.05, -0.8 + i * 0.4, 0.07, mat([0xf4a6b8, 0xffffff, 0xf2c14e][i % 3]!));
  const celosia = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), mat(0xffffff, { map: t.tallado, rough: 0.8, side: THREE.DoubleSide }));
  celosia.position.set(17.3, 1.6, 0);
  celosia.rotation.y = -Math.PI / 2;
  k.g.add(celosia);
  k.caja(17.32, 2.85, 0, 0.1, 0.1, 3.6, teca);
  for (const [x, z] of [[-13.6, -8.4], [-13.6, 8.4], [17.8, -8.4], [17.8, 8.4], [2, -8.4], [8, 8.4]] as const) {
    k.cil(x, 0, z, 0.32, 0.45, mat(0xb89a6a, { rough: 1 }), true, 0.38);
    for (let i = 0; i < 9; i++) k.hoja(x + Math.cos(i * 2.4) * 0.35, 0.8 + (i % 3) * 0.35, z + Math.sin(i * 2.4) * 0.35, 0.3, i % 2 ? C.hoja : C.hoja3);
  }
  // Candles in glass on the floor by every second mat (the plants-and-candles photo).
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j += 2) k.cil(-8 + i * 6 + 1.15, 0, -6 + j * 3 + 0.25, 0.05, 0.1, vela);
  return {
    kit: k.cerrar(),
    personas: [
      { nombre: "Maestra de yoga", x: 14, z: 0, yaw: -Math.PI / 2, pose: "lotus" },
      { nombre: "Alumna 1", x: -2, z: -3, yaw: Math.PI / 2, pose: "down-dog" },
      { nombre: "Alumno 2", x: 4, z: 3, yaw: Math.PI / 2, pose: "lotus" },
      { nombre: "Alumna 3", x: -2, z: 3, yaw: Math.PI / 2, pose: "cobra" },
    ],
    lugares: [{ id: "yoga", label: "Shala de yoga", desc: "Tarima de madera, vigas y paneles tallados, ventanal al bosque, veinte esterillas con su cojín, plantas y velas, y la pared de cuerdas", x: 2, z: 0, r: 10, ve: { x: -12, z: 0, yaw: -Math.PI / 2 } }],
    animales: [],
    luz: { cielo: 0xffe8c8, suelo: 0x8a6a40, fuerza: 1.0, fondo: 0xe8dcc8 },
  };
}

// ── The roof: the dogs' agility terrace under its shade sail, solar panels, beehives ───────────────────────────────

function cubierta(): Compartimento {
  const k = new Kit();
  const t = tex();
  // The roof slab and the core's head (the lifts arrive here).
  k.caja(0, -0.16, 0, X1 - X0, 0.3, Z1 - Z0, mat(0xd8d2c8));
  k.bloque({ x0: X0, x1: NUCLEO.x1, z0: Z0, z1: Z1 }, 0, TECHO, mat(C.travertino, { rough: 0.8 }), true);
  k.bloque({ x0: X0 - 0.2, x1: NUCLEO.x1 + 0.2, z0: Z0 - 0.2, z1: Z1 + 0.2 }, TECHO, TECHO + 0.25, mat(C.blanco));
  for (const [z, sube] of [[ASCENSORES.sube.z, true], [ASCENSORES.baja.z, false]] as const) {
    k.caja(NUCLEO.x1 + 0.03, 1.1, z, 0.04, 2.2, 1.1, mat(0xb9bec4, { metal: 0.8, rough: 0.3 }));
    letrero(k, sube ? "▲ Subir" : "▼ Bajar", NUCLEO.x1 + 0.06, 2.55, z, 0.8, 0.2, Math.PI / 2);
  }
  letrero(k, "Cubierta · agility y energía", NUCLEO.x1 + 0.06, 2.0, 0, 2.4, 0.3, Math.PI / 2);
  // The turf with its agility course (FCI): hurdles, the tunnel, the weave poles, the A-frame, the tyre.
  k.bloque({ x0: -14, x1: 9, z0: Z0 + 0.6, z1: Z1 - 0.6 }, 0, 0.03, mat(0xffffff, { map: t.cesped, rough: 1 }));
  const colores = [0xf2c12e, 0x2f6fb3, 0xc0392b, 0x2e8b57];
  for (let i = 0; i < 4; i++) {
    const x = -10 + i * 3;
    const z = -5 + (i % 2) * 2;
    for (const s of [-1, 1]) k.caja(x, 0.5, z + s * 0.6, 0.05, 1.0, 0.05, mat(0xffffff), true);
    k.caja(x, 0.55, z, 0.03, 0.03, 1.2, mat(colores[i]!));
  }
  const tunel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 4, 20, 1, true), mat(0x2f6fb3, { side: THREE.DoubleSide, rough: 0.6 }));
  tunel.rotation.z = Math.PI / 2;
  tunel.position.set(-2, 0.33, 4);
  k.g.add(tunel);
  k.obst.push({ x0: -4, x1: 0, z0: 3.6, z1: 4.4 });
  for (let i = 0; i < 12; i++) k.cil(2 + i * 0.6, 0, -6, 0.015, 1.0, mat(i % 2 ? 0xffffff : 0xc0392b));
  k.obst.push({ x0: 1.9, x1: 8.7, z0: -6.1, z1: -5.9 });
  for (const s of [-1, 1]) {
    const r = k.caja(5 + s * 0.9, 0.85, 4, 2.0, 0.06, 0.9, mat(s > 0 ? 0xf2c12e : 0x2f6fb3), false);
    r.rotation.z = s * 0.95;
  }
  k.obst.push({ x0: 3.6, x1: 6.4, z0: 3.5, z1: 4.5 });
  const neum = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 10, 24), mat(0x111111));
  neum.position.set(-8, 1.0, 5);
  k.g.add(neum);
  for (const s of [-1, 1]) k.caja(-8, 0.7, 5 + s * 0.6, 0.06, 1.4, 0.06, mat(0xffffff), true);
  // The shade sail on four posts, the lounge with planters, the bowls.
  for (const [x, z] of [[-14, -9], [-6, -9], [-14, -1], [-6, 0]] as const) k.cil(x, 0, z, 0.05, 2.8, mat(0x444444, { metal: 0.6 }), true);
  const vela = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.6), mat(0xf4f1ea, { side: THREE.DoubleSide, rough: 1 }));
  vela.rotation.x = -Math.PI / 2 + 0.06;
  vela.position.set(-10, 2.75, -4.6);
  k.g.add(vela);
  k.caja(-12, 0.22, -7.5, 2.6, 0.44, 0.9, mat(0x3a3d42), true);
  k.caja(-12, 0.6, -7.9, 2.6, 0.5, 0.15, mat(0x3a3d42));
  for (const [x, z] of [[-14, -4], [-14, -2.6], [-9.5, -8.6]] as const) k.maceta(x, z, 1.0, 0x2a2c2f);
  // Solar panels on frames (east) and the stingless-bee hives.
  const panel = mat(0x1d2f4a, { metal: 0.4, rough: 0.25 });
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const p = k.caja(11 + i * 1.6, 0.8, -8 + j * 4.6, 1.5, 0.04, 2.0, panel, false);
      p.rotation.x = -0.25;
      k.obst.push({ x0: 11 + i * 1.6 - 0.75, x1: 11 + i * 1.6 + 0.75, z0: -8 + j * 4.6 - 1, z1: -8 + j * 4.6 + 1 });
    }
  for (let i = 0; i < 3; i++) {
    k.caja(10 - i * 0.01, 0.35, 8 - i * 1.1, 0.5, 0.4, 0.4, mat(0xd9b88a), true);
    k.caja(10, 0.58, 8 - i * 1.1, 0.6, 0.05, 0.5, mat(0x6e4a2e));
  }
  // The railing round the roof (glass with a black top rail).
  for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0], [X1, Z0, X1, Z1], [X1, Z1, X0, Z1]] as const) {
    k.caja((x0 + x1) / 2, 0.55, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.04, 1.1, Math.abs(z1 - z0) + 0.04, mat(C.vidrio, { opacity: 0.2 }));
    k.caja((x0 + x1) / 2, 1.1, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.06, 0.05, Math.abs(z1 - z0) + 0.06, mat(0x111111));
  }
  return {
    kit: k.cerrar(),
    personas: [{ nombre: "Adiestradora", x: -4, z: 0, yaw: 0, pose: "reach-one" }],
    lugares: [
      { id: "agility", label: "Cubierta: terraza de agility", desc: "Césped con vallas, túnel, eslalon de 12 palos, rampa y rueda (FCI), bajo un toldo, para los perros de la acogida", x: -3, z: 0, r: 8, ve: { x: -13, z: 2, yaw: -Math.PI / 2 - 0.3 } },
      { id: "energia", label: "Cubierta: paneles y colmenas", desc: "Paneles solares sobre bastidores y tres colmenas de abejas sin aguijón (meliponas)", x: 14, z: 0, r: 5, ve: { x: 9.5, z: 0, yaw: -Math.PI / 2 } },
    ],
    animales: [{ especie: "perro", n: 4, zona: { minX: -13, maxX: 8, minZ: Z0 + 1, maxZ: Z1 - 1 } }],
    luz: { cielo: 0xffffff, suelo: 0x9ab080, fuerza: 1.5, fondo: 0xbfd8ea },
  };
}

// ── The exterior: the glass tower with its gardened terraces, the plaza, the street ────────────────────────────────

/** The plot (fenced): the street door is its only way in or out of the building. */
export const PARCELA: Rect = { x0: -45, x1: 45, z0: -32, z1: 40 };

function exterior(): Compartimento {
  const k = new Kit();
  const t = tex();
  // The plaza, the lawns, the street.
  k.bloque({ x0: PARCELA.x0, x1: PARCELA.x1, z0: PARCELA.z0, z1: PARCELA.z1 }, -0.05, 0, mat(0xd8d2c6, { rough: 0.9 }));
  for (const r of [{ x0: -42, x1: -26, z0: -28, z1: 34 }, { x0: 26, x1: 42, z0: -28, z1: 34 }, { x0: -24, x1: 24, z0: -28, z1: -16 }])
    k.bloque(r, 0, 0.04, mat(0xffffff, { map: t.cesped, rough: 1 }));
  k.bloque({ x0: -80, x1: 80, z0: 41, z1: 52 }, -0.06, -0.02, mat(0x3a3d42, { rough: 0.9 }));
  for (let x = -76; x < 80; x += 6) k.caja(x, -0.015, 46.5, 3, 0.01, 0.2, mat(0xf4f4f2));
  // The fence round the plot (its limit) with the gate to the street.
  for (const [x0, z0, x1, z1] of [[PARCELA.x0, PARCELA.z0, PARCELA.x1, PARCELA.z0], [PARCELA.x1, PARCELA.z0, PARCELA.x1, PARCELA.z1], [PARCELA.x0, PARCELA.z0, PARCELA.x0, PARCELA.z1], [PARCELA.x0, PARCELA.z1, -4, PARCELA.z1], [4, PARCELA.z1, PARCELA.x1, PARCELA.z1]] as const) {
    k.caja((x0 + x1) / 2, 0.6, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.1, 1.2, Math.abs(z1 - z0) + 0.1, mat(0x2a2c2f, { metal: 0.5 }));
    const l = Math.hypot(x1 - x0, z1 - z0);
    for (let s = 0; s < l; s += 2.2) k.hoja(x0 + ((x1 - x0) * s) / l, 0.9, z0 + ((z1 - z0) * s) / l + (z0 === z1 ? -0.6 : 0), 0.7, C.hoja3);
  }
  // Trees round the plaza and benches.
  for (let i = 0; i < 18; i++) {
    const lado = i % 2 ? 1 : -1;
    k.arbol(lado * (30 + (i % 3) * 4), -24 + Math.floor(i / 2) * 6.5, 6 + (i % 4), 2.4);
  }
  for (const x of [-14, -7, 7, 14]) k.caja(x, 0.25, 22, 2, 0.45, 0.5, mat(C.roble), true);
  // The tower: per floor the slab with its terrace, the glass box (warm inside light), the planters and trees.
  const losa = mat(C.blanco, { rough: 0.6 });
  const vidrio = mat(0x5f7a88, { opacity: 0.55, rough: 0.05, metal: 0.4 });
  const dentro = mat(0xf0d8a8, { emissive: 0xffd08a, emissiveIntensity: 0.35 });
  for (const p of PLANTAS) {
    if (p.n < 0) continue;
    const n = p.n;
    const y = alturaPlanta(p.id);
    k.caja(0, y - 0.16, 0, X1 - X0 + (n ? 2 * VUELO : 0), 0.3, Z1 - Z0 + (n ? 2 * VUELO : 0), losa);
    if (p.id === "cubierta") break;
    const TECHO = techoDe(p.id);
    k.caja(0, y + TECHO / 2, 0, X1 - X0 - 0.2, TECHO - 0.1, Z1 - Z0 - 0.2, vidrio);
    k.caja(1.5, y + 0.9, 0, X1 - X0 - 4, 0.6, Z1 - Z0 - 1, dentro);
    for (let x = X0 + 1.5; x < X1; x += 1.5) for (const z of [Z0 + 0.05, Z1 - 0.05]) k.caja(x, y + TECHO / 2, z, 0.06, TECHO, 0.06, mat(C.negro, { metal: 0.6 }));
    if (n > 0) {
      for (const r of [
        { x0: X0 - VUELO, x1: X1 + VUELO, z0: Z0 - VUELO, z1: Z0 - VUELO + 0.7 },
        { x0: X0 - VUELO, x1: X1 + VUELO, z0: Z1 + VUELO - 0.7, z1: Z1 + VUELO },
        { x0: X1 + VUELO - 0.7, x1: X1 + VUELO, z0: Z0 - VUELO, z1: Z1 + VUELO },
        { x0: X0 - VUELO, x1: X0 - VUELO + 0.7, z0: Z0 - VUELO, z1: Z1 + VUELO },
      ]) {
        k.bloque(r, y, y + 0.6, mat(0xdedad2));
        const largo = Math.max(r.x1 - r.x0, r.z1 - r.z0);
        const alongX = r.x1 - r.x0 > r.z1 - r.z0;
        for (let s = 0.5; s < largo; s += 1.3) {
          const x = alongX ? r.x0 + s : (r.x0 + r.x1) / 2;
          const z = alongX ? (r.z0 + r.z1) / 2 : r.z0 + s;
          const f = Math.abs(Math.sin(x * 3.1 + z * 7.7 + n));
          k.hoja(x, y + 0.85 + f * 0.3, z, 0.45 + f * 0.3, [C.hoja, C.hoja2, C.hoja3][Math.floor(f * 2.99)]!);
          if (f > 0.85) k.arbol(x, z, 2.8, 1.0, y + 0.6, false);
          if (f < 0.25) k.hoja(x + (alongX ? 0 : r.x0 < 0 ? -0.4 : 0.4), y - 0.3, z + (alongX ? (r.z0 < 0 ? -0.4 : 0.4) : 0), 0.4, C.hoja2);
        }
      }
    }
  }
  // The core in stone over the roof, the roof garden's sail and panels (seen from the street).
  const ROOF = alturaPlanta("cubierta");
  k.bloque({ x0: X0, x1: NUCLEO.x1, z0: Z0, z1: Z1 }, 0, ROOF + TECHO, mat(C.travertino, { rough: 0.8 }));
  k.bloque({ x0: -14, x1: 9, z0: Z0 + 0.6, z1: Z1 - 0.6 }, ROOF, ROOF + 0.03, mat(0xffffff, { map: t.cesped }));
  for (let i = 0; i < 5; i++) k.caja(11 + i * 1.6, ROOF + 0.8, 0, 1.5, 0.04, 16, mat(0x1d2f4a, { metal: 0.4 }));
  // The building is solid from outside (its walls): the street door is the way in.
  k.obst.push({ x0: X0 - 0.1, x1: X1 + 0.1, z0: Z0 - 0.1, z1: Z1 + 0.1 });
  // The entrance canopy and its brass name.
  k.caja(ENTRADA.x, 3.0, Z1 + 1.4, 6, 0.15, 3, mat(C.blanco));
  letrero(k, "Casa Santuario", ENTRADA.x, 3.4, Z1 + 2.91, 3.4, 0.5, 0, "#1e2420", "#d9b779");
  return {
    kit: k.cerrar(),
    personas: [{ nombre: "Paseante", x: -10, z: 22.6, yaw: 0, pose: "sit" }],
    lugares: [
      { id: "exterior", label: "Exterior: la torre de terrazas", desc: "Torre de cristal de diez plantas sobre el ring del sótano con terrazas voladas de 3 m llenas de jardín (como el Bosco Verticale), núcleo de piedra y cubierta con paneles", x: 0, z: 24, r: 10, ve: { x: 6, z: 39, yaw: 0.1 } },
    ],
    animales: [],
    fuera: (x, z) => x > PARCELA.x0 + 0.5 && x < PARCELA.x1 - 0.5 && z > PARCELA.z0 + 0.5 && z < PARCELA.z1 - 0.5,
    luz: { cielo: 0xffffff, suelo: 0x9ab080, fuerza: 1.4, fondo: 0xbfd8ea },
  };
}

export type CompartimentoId = PlantaId | "exterior" | "suite";
const CONSTRUCTORES: Record<CompartimentoId, () => Compartimento> = {
  exterior,
  ring: ringSotano,
  calle,
  restaurante: restauranteCasa,
  granja,
  huerto,
  gatos,
  hospital,
  "residencia-a": () => residencia("residencia-a"),
  "residencia-b": () => residencia("residencia-b"),
  gimnasio,
  yoga,
  cubierta,
  suite: suiteInterior,
};
export const construir = (id: CompartimentoId): Compartimento => CONSTRUCTORES[id]();

// ── The view out of the windows: the city of Manaus and the forest round it (one panorama) ─────────────────────────

let panorama: THREE.Group | undefined;
export function vista(): THREE.Group {
  if (panorama) return panorama;
  const tx = Kit.lienzo(4096, 512, (c) => {
    const cielo = c.createLinearGradient(0, 0, 0, 512);
    cielo.addColorStop(0, "#6fa8d8");
    cielo.addColorStop(0.6, "#cfe4f2");
    cielo.addColorStop(1, "#e8efe8");
    c.fillStyle = cielo;
    c.fillRect(0, 0, 4096, 512);
    // Clouds.
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      c.ellipse((i * 431) % 4096, 60 + ((i * 53) % 140), 60 + (i % 5) * 20, 14 + (i % 3) * 6, 0, 0, Math.PI * 2);
      c.fill();
    }
    // The city (half the ring) and the forest canopy (the other half), the river between.
    for (let x = 0; x < 4096; x += 6) {
      const ciudad = x < 2048;
      if (ciudad) {
        const h = 40 + Math.abs(Math.sin(x * 0.013) * 90 + Math.sin(x * 0.051) * 60);
        c.fillStyle = ["#8a9aa8", "#7a8a98", "#9aa8b4"][Math.floor(x / 6) % 3]!;
        c.fillRect(x, 400 - h, 6, h);
        if (h > 100) {
          c.fillStyle = "rgba(255,240,200,0.5)";
          for (let y = 400 - h + 6; y < 400; y += 12) c.fillRect(x + 2, y, 2, 4);
        }
      } else {
        c.fillStyle = ["#3f6b3a", "#4f7d45", "#2f5a30"][Math.floor(x / 6) % 3]!;
        c.beginPath();
        c.arc(x, 380 - Math.abs(Math.sin(x * 0.02)) * 30, 14, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = "#3f6b3a";
    c.fillRect(2048, 380, 2048, 132);
    c.fillStyle = "#8a9a9a";
    c.fillRect(0, 400, 2048, 112);
    c.fillStyle = "#6a8a9a";
    c.fillRect(0, 440, 4096, 24);
  });
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(420, 420, 300, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false }));
  cil.position.y = 100;
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshBasicMaterial({ color: 0x6f8a5e, fog: false }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.3;
  panorama = new THREE.Group();
  panorama.add(cil, suelo);
  // Neighbouring blocks round the plot (the city), simple boxes.
  const bloques = mat(0xb4b8bc, { rough: 0.9 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = 110 + (i % 4) * 25;
    const h = 12 + ((i * 37) % 50);
    const b = new THREE.Mesh(new THREE.BoxGeometry(18, h, 18), bloques);
    b.position.set(Math.cos(a) * r, h / 2 - 0.3, Math.sin(a) * r);
    panorama.add(b);
  }
  return panorama;
}
