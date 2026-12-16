import * as THREE from "three";
import { torbellinosCerca, type LimiteNatural, type Torbellino } from "@modules/protecciones/domain/limite-escalonado";
import type { PaletaProteccion } from "@modules/protecciones/data/protecciones";

/**
 * LOS TORBELLINOS DEL BORDE DEL FONDO, dibujados (Berón 2026-12-16 13:31: «torbellinos y otros fenómenos naturales
 * exagerados para que hagan de verdaderos limitantes»; la corriente, domain/limites-fondo.ts). Cerca del borde, las
 * columnas que gira la corriente: sedimento levantado del fondo (las tormentas bentónicas, real; Hollister y McCave 1984)
 * que da vueltas, más deprisa cerca del eje, sube despacio y enciende el plancton (chispas azules: bioluminiscencia, real).
 * Solo las que están cerca de ella (`torbellinosCerca`); cada columna, alrededor de su altura (no se ve más lejos en la
 * oscuridad). Una sola llamada de dibujo.
 *
 * O7 (Berón 2026-12-16 17:37: «tampoco he visto los remolinos ni olas, se supone que deben ser lo suficientemente
 * fuertes como para ser visibles además van en escalada»): más columnas, más densas y vistas de más lejos; las del aviso,
 * pequeñas y lentas; y **la corriente** alrededor de ella (`estela`): sedimento y plancton arrastrados por el agua que la
 * empuja, que se ven en cuanto empieza a mecerla y cada vez más densos y rápidos.
 *
 * O7b: el mismo dibujo para la protección de cada santuario (protecciones/data/protecciones.ts), con su paleta: los
 * remolinos de nieve del piteraq (el hielo del 1), los de polvo (la sabana), los de cristales de hielo (el reino del 3) y
 * las trombas marinas (la isla).
 */
const MAX_COLUMNAS = 10;
const POR_COLUMNA = 900;
/** Lo que se ve de cada columna por encima y por debajo de ella (m) y de lejos (m). */
const ALTO_VISTO = 110;
const VER_M = 420;
/** O7: las motas de la corriente alrededor de ella y el cubo donde viven (m). */
const ESTELA = 1400;
const ESTELA_M = 70;

const h = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * O7: la corriente alrededor de ella (sedimento y plancton arrastrados por el agua que la empuja), sola: la usan las
 * columnas de abajo y, O13, la barrera esférica del fondo (que ya no tiene columnas). Una llamada de dibujo.
 */
export class CorrienteVista {
  readonly estela: THREE.Points;
  private readonly epos: Float32Array;
  private readonly ecol: Float32Array;

  constructor(
    private readonly suelo: (x: number, z: number) => number,
    material: THREE.PointsMaterial,
    private readonly paleta: PaletaProteccion = { polvo: [0.5, 0.4, 0.28], chispa: [0.35, 0.8, 1] },
    nombre = "fondo",
  ) {
    this.epos = new Float32Array(ESTELA * 3);
    this.ecol = new Float32Array(ESTELA * 4);
    for (let i = 0; i < ESTELA; i++) this.epos.set([(h(i, 21) - 0.5) * ESTELA_M, (h(i, 22) - 0.5) * ESTELA_M * 0.5, (h(i, 23) - 0.5) * ESTELA_M], i * 3);
    const ge = new THREE.BufferGeometry();
    ge.setAttribute("position", new THREE.BufferAttribute(this.epos, 3));
    ge.setAttribute("color", new THREE.BufferAttribute(this.ecol, 4));
    this.estela = new THREE.Points(ge, material);
    this.estela.frustumCulled = false;
    this.estela.name = `${nombre}-corriente`;
  }

  /**
   * O7: la corriente alrededor de ella: cada mota se mueve con el agua (`flujo`, m/s, la del borde) más deprisa de lo que
   * la empuja (para que se lea), con un remolino, y se ve tanto como la mece (`mece`, 0–1); en la calma, nada.
   */
  corriente(dt: number, yo: { x: number; y: number; z: number }, mece: number, flujo: { x: number; y: number; z: number }): void {
    const v = Math.hypot(flujo.x, flujo.y, flujo.z);
    const ux = v > 1e-6 ? flujo.x / v : 0;
    const uy = v > 1e-6 ? flujo.y / v : 0;
    const uz = v > 1e-6 ? flujo.z / v : 0;
    const rapido = 2 + 14 * mece + Math.min(v, 30) * 0.5;
    const visibles = Math.round(ESTELA * Math.min(1, mece * 1.6));
    const H = ESTELA_M / 2;
    for (let i = 0; i < ESTELA; i++) {
      let x = this.epos[i * 3]!;
      let y = this.epos[i * 3 + 1]!;
      let z = this.epos[i * 3 + 2]!;
      // With the water, and swirling round its own little eddy (one of several around her).
      const giro = 0.6 + 0.8 * h(i, 24);
      x += (ux * rapido + Math.sin(i + y * 0.1) * giro * mece * 3) * dt;
      y += (uy * rapido + Math.cos(i * 0.7 + x * 0.1) * giro * mece) * dt;
      z += (uz * rapido + Math.cos(i + y * 0.1) * giro * mece * 3) * dt;
      if (x - yo.x > H) x -= ESTELA_M;
      else if (yo.x - x > H) x += ESTELA_M;
      if (z - yo.z > H) z -= ESTELA_M;
      else if (yo.z - z > H) z += ESTELA_M;
      if (y - yo.y > H / 2) y -= ESTELA_M / 2;
      else if (yo.y - y > H / 2) y += ESTELA_M / 2;
      y = Math.max(y, this.suelo(x, z) + 0.3);
      this.epos.set([x, y, z], i * 3);
      const b = i < visibles ? (0.45 + 0.5 * h(i, 25)) * Math.min(1, 0.4 + mece) : 0;
      const [cr, cg, cb] = this.paleta.chispa;
      const [pr, pg, pb] = this.paleta.polvo;
      if (i % 6 === 0) this.ecol.set([cr, cg, cb, b], i * 4);
      else this.ecol.set([pr, pg, pb, b * 0.9], i * 4);
    }
    this.estela.geometry.getAttribute("position").needsUpdate = true;
    this.estela.geometry.getAttribute("color").needsUpdate = true;
  }

}

export class TorbellinosVista {
  readonly points: THREE.Points;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private cerca: Torbellino[] = [];
  private desde = { x: Infinity, z: Infinity };
  /** O7: la corriente que se ve alrededor de ella (una llamada más). */
  private readonly c: CorrienteVista;
  get estela(): THREE.Points {
    return this.c.estela;
  }

  constructor(
    private readonly L: LimiteNatural,
    private readonly suelo: (x: number, z: number) => number,
    material: THREE.PointsMaterial,
    materialEstela: THREE.PointsMaterial = material,
    /** O7b: los colores de su protección (sin ella, los del fondo: sedimento pardo y plancton azul). */
    private readonly paleta: PaletaProteccion = { polvo: [0.5, 0.4, 0.28], chispa: [0.35, 0.8, 1] },
    nombre = "fondo",
  ) {
    const n = MAX_COLUMNAS * POR_COLUMNA;
    this.pos = new Float32Array(n * 3);
    // RGBA: each mote fades by its alpha (normal blending: brown dust that reads on the pale sediment too).
    this.col = new Float32Array(n * 4);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(this.col, 4));
    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.name = `${nombre}-torbellinos`;
    this.c = new CorrienteVista(suelo, materialEstela, paleta, nombre);
  }

  /** O7: la corriente alrededor de ella (`CorrienteVista`). */
  corriente(dt: number, yo: { x: number; y: number; z: number }, mece: number, flujo: { x: number; y: number; z: number }): void {
    this.c.corriente(dt, yo, mece, flujo);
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
        const sube = (h(s, 1) * 2 * ALTO_VISTO + t * (3 + 6 * c.fuerza * h(s, 2))) % (2 * ALTO_VISTO);
        const y = Math.max(suelo + 0.5, yo.y - ALTO_VISTO + sube);
        const arriba = Math.max(0, y - suelo);
        // Most of it on the funnel's wall (so the column reads as one), some in its core.
        const rho = c.r * (j % 5 === 0 ? 0.1 + 0.5 * h(s, 3) : 0.7 + 0.3 * h(s, 3)) * (1 + Math.min(1.2, arriba / 400));
        // Faster near the axis (a vortex: ω ∝ 1/ρ), each column its own way round.
        const w = (c.sentido * (4 + 10 * c.fuerza)) / (rho + 3);
        const a = 2 * Math.PI * h(s, 4) + w * t;
        this.pos.set([c.x + rho * Math.cos(a), y, c.z + rho * Math.sin(a)], i * 3);
        // Sediment (brown dust) fading at the window's ends; one in seven, plankton flashing blue.
        const borde = Math.min(1, sube / 20, (2 * ALTO_VISTO - sube) / 20);
        if (j % 7 === 0) {
          const b = borde * Math.max(0, Math.sin(t * 3 + s)) ** 4;
          const [cr, cg, cb] = this.paleta.chispa;
          this.col.set([cr, cg, cb, b], i * 4);
        } else {
          const b = borde * (0.6 + 0.4 * h(s, 5)) * (0.7 + 0.3 * c.fuerza);
          // Each mote a little lighter or darker than its dust (as the sediment's 0,46–0,56).
          const k = 0.92 + 0.2 * h(s, 6);
          const [pr, pg, pb] = this.paleta.polvo;
          this.col.set([Math.min(1, pr * k), Math.min(1, pg * k), Math.min(1, pb * k), b], i * 4);
        }
      }
    }
    this.points.geometry.getAttribute("position").needsUpdate = true;
    this.points.geometry.getAttribute("color").needsUpdate = true;
  }
}
