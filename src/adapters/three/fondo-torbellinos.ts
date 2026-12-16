import * as THREE from "three";
import { torbellinosCerca, type LimiteNatural, type Torbellino } from "@modules/aerial-sanctuary/domain/limites-fondo";

/**
 * LOS TORBELLINOS DEL BORDE DEL FONDO, dibujados (Berón 2026-12-16 13:31: «torbellinos y otros fenómenos naturales
 * exagerados para que hagan de verdaderos limitantes»; la corriente, domain/limites-fondo.ts). Cerca del borde, las
 * columnas que gira la corriente: sedimento levantado del fondo (las tormentas bentónicas, real; Hollister y McCave 1984)
 * que da vueltas, más deprisa cerca del eje, sube despacio y enciende el plancton (chispas azules: bioluminiscencia, real).
 * Solo las que están cerca de ella (`torbellinosCerca`); cada columna, alrededor de su altura (no se ve más lejos en la
 * oscuridad). Una sola llamada de dibujo.
 */
const MAX_COLUMNAS = 7;
const POR_COLUMNA = 700;
/** Lo que se ve de cada columna por encima y por debajo de ella (m) y de lejos (m). */
const ALTO_VISTO = 80;
const VER_M = 260;

const h = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export class TorbellinosVista {
  readonly points: THREE.Points;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private cerca: Torbellino[] = [];
  private desde = { x: Infinity, z: Infinity };

  constructor(
    private readonly L: LimiteNatural,
    private readonly suelo: (x: number, z: number) => number,
    material: THREE.PointsMaterial,
  ) {
    const n = MAX_COLUMNAS * POR_COLUMNA;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.name = "fondo-torbellinos";
  }

  /** Las columnas a la vista ahora (para las pruebas en vivo). */
  get columnas(): readonly Torbellino[] {
    return this.cerca;
  }

  update(t: number, yo: { x: number; y: number; z: number }): void {
    // Which columns are near: recomputed every 20 m she moves.
    if (Math.hypot(yo.x - this.desde.x, yo.z - this.desde.z) > 20) {
      this.desde = { x: yo.x, z: yo.z };
      this.cerca = torbellinosCerca(this.L, yo.x, yo.z, VER_M)
        .sort((a, b) => Math.hypot(a.x - yo.x, a.z - yo.z) - Math.hypot(b.x - yo.x, b.z - yo.z))
        .slice(0, MAX_COLUMNAS);
    }
    for (let k = 0; k < MAX_COLUMNAS; k++) {
      const c = this.cerca[k];
      const suelo = c ? this.suelo(c.x, c.z) : 0;
      for (let j = 0; j < POR_COLUMNA; j++) {
        const i = k * POR_COLUMNA + j;
        if (!c) {
          this.pos.set([0, -1e5, 0], i * 3);
          continue;
        }
        const s = c.id * 977 + j;
        // Rising slowly through its window round her height; the funnel widens upwards (a twister of sediment).
        const sube = (h(s, 1) * 2 * ALTO_VISTO + t * (3 + 4 * h(s, 2))) % (2 * ALTO_VISTO);
        const y = Math.max(suelo + 0.5, yo.y - ALTO_VISTO + sube);
        const arriba = Math.max(0, y - suelo);
        // Most of it on the funnel's wall (so the column reads as one), some in its core.
        const rho = c.r * (j % 5 === 0 ? 0.1 + 0.5 * h(s, 3) : 0.7 + 0.3 * h(s, 3)) * (1 + Math.min(1.2, arriba / 400));
        // Faster near the axis (a vortex: ω ∝ 1/ρ), each column its own way round.
        const w = (c.sentido * 9) / (rho + 3);
        const a = 2 * Math.PI * h(s, 4) + w * t;
        this.pos.set([c.x + rho * Math.cos(a), y, c.z + rho * Math.sin(a)], i * 3);
        // Sediment (pale brown) fading at the window's ends; one in seven, plankton flashing blue.
        const borde = Math.min(1, sube / 20, (2 * ALTO_VISTO - sube) / 20);
        if (j % 7 === 0) {
          const b = borde * Math.max(0, Math.sin(t * 3 + s)) ** 4;
          this.col.set([0.25 * b, 0.75 * b, b], i * 3);
        } else {
          const b = borde * (0.55 + 0.4 * h(s, 5));
          this.col.set([0.78 * b, 0.7 * b, 0.58 * b], i * 3);
        }
      }
    }
    this.points.geometry.getAttribute("position").needsUpdate = true;
    this.points.geometry.getAttribute("color").needsUpdate = true;
  }
}
