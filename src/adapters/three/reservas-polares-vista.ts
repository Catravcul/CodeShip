import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { ARBOL_CARNIVORO, COLONIA_ADELIA, COLONIA_EMPERADOR, FAMILIAS_RESERVAS, POSADERO_PETREL, VENTISQUERO_SILVESTRE, celdaPolar, nidosAdelia } from "@modules/polo/domain/reservas-polares";
import { FiguraMorfologica } from "./morfologia";

/**
 * LAS RESERVAS NUEVAS DEL TERRENO POLAR, EN LA ESCENA (docs/design/terreno-polar.md «Las reservas»; sus sitios y sus
 * familias: modules/polo/domain/reservas-polares.ts): la colonia de Adelia con sus nidos de guijarros, la del emperador
 * al abrigo de su cresta, y el casquete silvestre con su cresta, su ventisquero, el posadero de los petreles y la celda
 * del árbol carnívoro de hielo con su miel, su enjambre y sus arañas. Lo vivo, al ×2 de fuera (reglas §6.3).
 * La forma de cada pieza es nuestra; el árbol, sus abejas y sus arañas son ficción del santuario.
 */
const FUERA = 2;
/** Deterministic 0…1 from two numbers (every stone falls the same way each time). */
const azar = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

interface Vivo {
  readonly f: FiguraMorfologica;
  readonly gesto: GestoId;
  readonly fase: number;
}

export class ReservasPolaresVista {
  readonly root = new THREE.Group();
  private readonly vivos: Vivo[] = [];
  private readonly abejas: THREE.InstancedMesh;
  private readonly panales: THREE.Vector3[] = [];
  private readonly aranas: THREE.Group[] = [];
  private readonly miel: THREE.MeshStandardMaterial;
  private readonly propios: (THREE.BufferGeometry | THREE.Material)[] = [];
  private readonly _m = new THREE.Matrix4();
  private readonly _q = new THREE.Quaternion();
  private readonly _e = new THREE.Euler();
  private readonly _v = new THREE.Vector3();
  private readonly _s = new THREE.Vector3();

  /**
   * `suelo`: the ground's height at a point (the gravel, the ice), m. `cresta`: the pressure ridges' height there.
   * `charca`: is the point in a melt pond? Nothing is put on one (in summer it is water, and the ice under it is lower:
   * off them the ground is the same all year, so what is placed once stays right when the season changes).
   */
  constructor(private readonly o: { suelo(x: number, z: number): number; cresta(x: number, z: number): number; charca(x: number, z: number): boolean }) {
    this.root.name = "reservas-polares";
    this.miel = this.mat(new THREE.MeshStandardMaterial({ color: 0xe9a13a, emissive: 0x7a3c00, emissiveIntensity: 0.55, roughness: 0.25, transparent: true, opacity: 0.9 }));
    this.adelia();
    this.emperador();
    this.silvestre();
    this.abejas = this.enjambre();
  }

  private mat<T extends THREE.Material>(m: T): T {
    this.propios.push(m);
    return m;
  }
  /** All in one geometry (lumps have no index and tubes do: all without, so they join). */
  private une(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const sueltas = gs.map((q) => (q.index ? q.toNonIndexed() : q));
    const g = mergeGeometries(sueltas, false)!;
    for (const q of [...gs, ...sueltas]) q.dispose();
    this.propios.push(g);
    return g;
  }
  private malla(gs: THREE.BufferGeometry[], m: THREE.Material, nombre: string): THREE.Mesh {
    const g = this.une(gs);
    const mesh = new THREE.Mesh(g, m);
    mesh.name = nombre;
    this.root.add(mesh);
    return mesh;
  }
  /** A stone, a block of ice: a faceted lump of size (sx, sy, sz) at (x, y, z), turned. */
  private bulto(x: number, y: number, z: number, sx: number, sy: number, sz: number, k: number, caras = 0): THREE.BufferGeometry {
    const g = caras ? new THREE.DodecahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0);
    this._e.set(azar(k, 1) * 3, azar(k, 2) * 6.28, azar(k, 3) * 3);
    g.applyMatrix4(this._m.compose(this._v.set(x, y, z), this._q.setFromEuler(this._e), this._s.set(sx, sy, sz)));
    return g;
  }
  private figura(especie: string, escala: number, x: number, z: number, giro: number, gesto: GestoId, y?: number): FiguraMorfologica {
    const f = new FiguraMorfologica(morfologia(especie)!, { escala: escala * FUERA });
    f.root.position.set(x, y ?? this.o.suelo(x, z), z);
    f.root.rotation.y = giro;
    f.animar(gesto, this.vivos.length * 1.7);
    this.root.add(f.root);
    this.vivos.push({ f, gesto, fase: this.vivos.length * 1.7 });
    return f;
  }

  /** A1b: the pebble nests in rings on the gravel, and the family at theirs. */
  private adelia(): void {
    const piedras: THREE.BufferGeometry[] = [];
    const guano: THREE.BufferGeometry[] = [];
    for (const [i, n] of nidosAdelia().entries()) {
      const y = this.o.suelo(n.x, n.z);
      // Its rim of pebbles round the hollow (two rows, uneven), and a few inside.
      const cuantas = 20 + Math.floor(azar(i, 4) * 6);
      for (let k = 0; k < cuantas; k++) {
        const a = (k / cuantas) * Math.PI * 2 + azar(i, k) * 0.2;
        for (const [r, t] of [[n.r * 0.86, 0.11], [n.r * 0.62, 0.085]] as const) {
          const s = t * (0.7 + azar(i + 31, k + r) * 0.7);
          piedras.push(this.bulto(n.x + Math.cos(a) * r * (0.94 + azar(k, i) * 0.12), y + s * 0.45, n.z + Math.sin(a) * r * (0.94 + azar(i, k + 7) * 0.12), s * 1.2, s * 0.7, s, i * 97 + k + r));
        }
      }
      for (let k = 0; k < 7; k++) {
        const a = azar(i, k + 50) * 6.28;
        const r = azar(i + 9, k) * n.r * 0.45;
        piedras.push(this.bulto(n.x + Math.cos(a) * r, y + 0.03, n.z + Math.sin(a) * r, 0.07, 0.04, 0.06, i * 13 + k));
      }
      // The guano that fans out of each nest (pale streaks on the gravel).
      for (let k = 0; k < 5; k++) {
        const a = azar(i, k + 80) * 6.28;
        // (a narrow fan from the nest's rim outwards: what the sitting bird squirts over the rim)
        const largo = n.r * (1.5 + azar(i, k + 90) * 1.2);
        const g = new THREE.CircleGeometry(largo, 4, a, 0.1 + azar(k, i + 5) * 0.12);
        g.rotateX(-Math.PI / 2);
        g.translate(n.x, y + 0.02 + k * 0.002, n.z);
        guano.push(g);
      }
    }
    this.malla(piedras, this.mat(new THREE.MeshStandardMaterial({ color: 0x6f7377, roughness: 0.95, flatShading: true })), "adelia-nidos");
    this.malla(guano, this.mat(new THREE.MeshStandardMaterial({ color: 0xe6d3cc, roughness: 1, transparent: true, opacity: 0.3, depthWrite: false })), "adelia-guano");
    // Their two eggs' shells by the nest (hatched: the chicks are out), ours.
    const cascaras = [0, 1].map((k) => this.bulto(COLONIA_ADELIA.x + 0.5 + k * 0.22, this.o.suelo(COLONIA_ADELIA.x, COLONIA_ADELIA.z) + 0.06, COLONIA_ADELIA.z - 0.55 + k * 0.1, 0.08, 0.05, 0.1, 400 + k));
    this.malla(cascaras, this.mat(new THREE.MeshStandardMaterial({ color: 0xf2f1e6, roughness: 0.6 })), "adelia-cascaras");
    const F = FAMILIAS_RESERVAS.find((f) => f.especie === "pinguino")!;
    const [madre, padre, p1, p2] = F.miembros;
    this.figura("pinguino", madre!.escala, F.x, F.z, 0.6, "calma");
    this.figura("pinguino", padre!.escala, F.x + 1.7, F.z + 0.8, -1.9, "alerta");
    this.figura("pinguino", p1!.escala, F.x - 0.5, F.z + 0.55, 2.4, "calma");
    this.figura("pinguino", p2!.escala, F.x + 0.35, F.z + 0.75, 1.1, "alerta");
  }

  /** A1c: the lee of the ridge, with the blocks the pressure piled there, and the family on the bare ice. */
  private emperador(): void {
    const C = COLONIA_EMPERADOR;
    // Where the ridge is from here (its highest point round the colony): the wind's side.
    let lado = 0;
    let alto = 0;
    for (let a = 0; a < 32; a++)
      for (const r of [16, 20, 24, 28]) {
        const h = this.o.cresta(C.x + Math.cos((a / 32) * 6.283) * r, C.z + Math.sin((a / 32) * 6.283) * r);
        if (h > alto) [alto, lado] = [h, (a / 32) * 6.283];
      }
    const hielo: THREE.BufferGeometry[] = [];
    // Blocks of ice in an arc on that side (grounded bergy bits and ridge blocks, 1–4 m).
    for (let k = 0; k < 16; k++) {
      const a = lado + (k / 15 - 0.5) * 2.1;
      const r = C.r + 3 + azar(k, 60) * 5;
      const x = C.x + Math.cos(a) * r;
      const z = C.z + Math.sin(a) * r;
      const s = 0.8 + azar(k, 61) * (1 - Math.abs(k / 15 - 0.5)) * 3.2;
      hielo.push(this.bulto(x, this.o.suelo(x, z) + s * 0.55, z, s * (0.9 + azar(k, 62) * 0.6), s, s * (0.7 + azar(k, 63) * 0.6), 500 + k, 1));
      // (smaller ones spilt at its foot)
      for (let j = 0; j < 3; j++) {
        const [bx, bz] = [x + (azar(k, j + 64) - 0.5) * s * 2.6, z + (azar(j, k + 65) - 0.5) * s * 2.6];
        const t = 0.25 + azar(k + j, 66) * 0.4;
        hielo.push(this.bulto(bx, this.o.suelo(bx, bz) + t * 0.5, bz, t * 1.3, t, t, 600 + k * 5 + j, 1));
      }
    }
    // The snow the wind leaves behind the blocks (low drifts, their tails away from the wind).
    const nieve: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const a = lado + (k / 6 - 0.5) * 1.7;
      const r = C.r + 0.5;
      const g = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const [x, z] = [C.x + Math.cos(a) * r, C.z + Math.sin(a) * r];
      g.applyMatrix4(this._m.compose(this._v.set(x, this.o.suelo(x, z) - 0.02, z), this._q.setFromEuler(this._e.set(0, -a, 0)), this._s.set(3.4 + azar(k, 70) * 1.5, 0.35 + azar(k, 71) * 0.3, 1.2 + azar(k, 72))));
      nieve.push(g);
    }
    this.malla(hielo, this.mat(new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.35, flatShading: true })), "emperador-abrigo");
    this.malla(nieve, this.mat(new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 1 })), "emperador-nieve");
    const F = FAMILIAS_RESERVAS.find((f) => f.especie === "pinguino-emperador")!;
    const [padre, madre, pollo] = F.miembros;
    // Their backs to the wind's side; the chick on the father's feet, under his belly's fold.
    const cara = Math.atan2(-Math.cos(lado), -Math.sin(lado));
    const y = this.o.suelo(F.x, F.z);
    this.figura("pinguino-emperador", padre!.escala, F.x, F.z, cara, "calma");
    this.figura("pinguino-emperador", pollo!.escala, F.x + Math.sin(cara) * 0.42, F.z + Math.cos(cara) * 0.42, cara, "calma", y + 0.1);
    this.figura("pinguino-emperador", madre!.escala, F.x + Math.sin(cara + 0.5) * 2.3, F.z + Math.cos(cara + 0.5) * 2.3, cara + Math.PI + 0.5, "alerta");
  }

  /** W1: its pressure ridge and drift, the petrels' rock, the low flora, and the tree's own cell. */
  private silvestre(): void {
    const A = ARBOL_CARNIVORO;
    const W = celdaPolar("W1");
    const hielo: THREE.BufferGeometry[] = [];
    // A pressure ridge that closes most of the tree's cell (piled slabs, 1–3 m; open to the south-east).
    for (let k = 0; k < 46; k++) {
      const a = 0.9 + (k / 45) * 4.7;
      const r = A.r - 1.5 + (azar(k, 100) - 0.5) * 2.4;
      const x = A.x + Math.cos(a) * r;
      const z = A.z + Math.sin(a) * r;
      const s = 0.9 + azar(k, 101) * 1.6;
      if (this.o.charca(x, z)) continue;
      hielo.push(this.bulto(x, this.o.suelo(x, z) + s * 0.4, z, s * 1.5, s * 0.55, s * 0.9, 700 + k, 1));
      hielo.push(this.bulto(x + (azar(k, 102) - 0.5) * 1.4, this.o.suelo(x, z) + s * 0.95, z + (azar(k, 103) - 0.5) * 1.4, s, s * 0.4, s * 0.7, 800 + k, 1));
    }
    // A second, looser line across the cell's north (W1's own ridges).
    for (let k = 0; k < 22; k++) {
      const x = W.x - 40 + k * 3.6 + (azar(k, 110) - 0.5) * 2;
      const z = W.z - 46 + Math.sin(k * 0.5) * 3;
      const s = 0.7 + azar(k, 111) * 1.3;
      if (this.o.charca(x, z)) continue;
      hielo.push(this.bulto(x, this.o.suelo(x, z) + s * 0.4, z, s * 1.4, s * 0.6, s, 900 + k, 1));
    }
    this.malla(hielo, this.mat(new THREE.MeshStandardMaterial({ color: 0xc4e6f3, roughness: 0.4, flatShading: true })), "silvestre-crestas");
    // The drift in the ridge's lee, and the hollow of a snow cave in it (a dark mouth).
    const nieve: THREE.BufferGeometry[] = [];
    const V = VENTISQUERO_SILVESTRE;
    const [vx, vz] = [V.x, V.z];
    const v = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    v.applyMatrix4(this._m.compose(this._v.set(vx, this.o.suelo(vx, vz) - 0.05, vz), this._q.identity(), this._s.set(V.largo, V.altoM, V.ancho)));
    nieve.push(v);
    this.malla(nieve, this.mat(new THREE.MeshStandardMaterial({ color: 0xf3f7fa, roughness: 1 })), "silvestre-ventisquero");
    const boca = new THREE.CircleGeometry(1, 14);
    boca.applyMatrix4(this._m.compose(this._v.set(vx - 1.5, this.o.suelo(vx, vz) + 0.62, vz + V.ancho * 0.945), this._q.setFromEuler(this._e.set(-0.3, 0, 0)), this._s.set(1.25, 0.8, 1)));
    this.malla([boca], this.mat(new THREE.MeshBasicMaterial({ color: 0x0c1a24 })), "silvestre-cueva");

    // The petrels' perch: a bare dark rock with ledges, and the pair on them.
    const P = POSADERO_PETREL;
    const roca: THREE.BufferGeometry[] = [];
    const py = this.o.suelo(P.x, P.z);
    for (let k = 0; k < 9; k++) {
      const a = azar(k, 120) * 6.28;
      const r = azar(k, 121) * P.r * 0.55;
      const s = 1.6 + azar(k, 122) * 1.9;
      roca.push(this.bulto(P.x + Math.cos(a) * r, py + s * 0.5 + (k % 3) * 0.9, P.z + Math.sin(a) * r, s, s * 0.75, s * 0.9, 1000 + k, 1));
    }
    // (ledges: flat slabs out of its sides)
    for (let k = 0; k < 4; k++) {
      const a = k * 1.6 + 0.4;
      const g = new THREE.BoxGeometry(1.5, 0.22, 0.9);
      g.applyMatrix4(this._m.compose(this._v.set(P.x + Math.cos(a) * 2.5, py + 1.5 + k * 0.7, P.z + Math.sin(a) * 2.5), this._q.setFromEuler(this._e.set(0, -a, 0)), this._s.set(1, 1, 1)));
      roca.push(g);
    }
    this.malla(roca, this.mat(new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.95, flatShading: true })), "silvestre-posadero");
    const F = FAMILIAS_RESERVAS.find((f) => f.especie === "petrel-niveo")!;
    this.figura("petrel-niveo", F.miembros[0]!.escala, P.x + Math.cos(0.4) * 2.5, P.z + Math.sin(0.4) * 2.5, 1.2, "calma", py + 1.5 + 0.11);
    this.figura("petrel-niveo", F.miembros[1]!.escala, P.x + Math.cos(2) * 2.5, P.z + Math.sin(2) * 2.5, -0.6, "alerta", py + 1.5 + 0.7 + 0.11);
    // The low flora in the rock's lee: cushions of purple saxifrage and moss (no temperate wood here).
    const musgo: THREE.BufferGeometry[] = [];
    const flor: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 26; k++) {
      const a = azar(k, 130) * 6.28;
      const r = P.r * (0.75 + azar(k, 131) * 0.9);
      const [x, z] = [P.x + Math.cos(a) * r, P.z + Math.sin(a) * r];
      const s = 0.25 + azar(k, 132) * 0.4;
      if (this.o.charca(x, z)) continue;
      const g = new THREE.SphereGeometry(1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      g.applyMatrix4(this._m.compose(this._v.set(x, this.o.suelo(x, z), z), this._q.identity(), this._s.set(s, s * 0.35, s)));
      musgo.push(g);
      for (let j = 0; j < 5; j++) flor.push(this.bulto(x + (azar(k, j + 133) - 0.5) * s * 1.3, this.o.suelo(x, z) + s * 0.33, z + (azar(j, k + 134) - 0.5) * s * 1.3, 0.035, 0.02, 0.035, k * 7 + j));
    }
    this.malla(musgo, this.mat(new THREE.MeshStandardMaterial({ color: 0x5d7143, roughness: 1 })), "silvestre-musgo");
    this.malla(flor, this.mat(new THREE.MeshStandardMaterial({ color: 0xb45fc0, roughness: 0.8 })), "silvestre-saxifraga");

    this.arbol();
  }

  /** The carnivorous ice tree (fiction): a trunk of blue ice, long bare branches for its combs, the honey that hangs and pools. */
  private arbol(): void {
    const A = ARBOL_CARNIVORO;
    const y0 = this.o.suelo(A.x, A.z);
    const hielo: THREE.BufferGeometry[] = [];
    const cristal: THREE.BufferGeometry[] = [];
    const panal: THREE.BufferGeometry[] = [];
    const miel: THREE.BufferGeometry[] = [];
    const tubo = (ps: THREE.Vector3[], r0: number, r1: number, seg = 14): THREE.BufferGeometry => {
      const c = new THREE.CatmullRomCurve3(ps);
      const g = new THREE.TubeGeometry(c, seg, 1, 7, false);
      // Taper it: each ring's radius from r0 to r1.
      const p = g.getAttribute("position");
      for (let i = 0; i <= seg; i++) {
        const centro = c.getPointAt(i / seg);
        const r = r0 + (r1 - r0) * (i / seg);
        for (let j = 0; j <= 7; j++) {
          const k = i * 8 + j;
          this._v.fromBufferAttribute(p, k).sub(centro).multiplyScalar(r).add(centro);
          p.setXYZ(k, this._v.x, this._v.y, this._v.z);
        }
      }
      g.computeVertexNormals();
      return g;
    };
    // The trunk: twisted, wide at its foot, with buttress roots that grip the ice.
    const tronco = [0, 0.25, 0.5, 0.75, 1].map((t) => new THREE.Vector3(A.x + Math.sin(t * 2.6) * 0.7, y0 + t * A.altoM * 0.62, A.z + Math.cos(t * 2.1) * 0.6 - 0.6));
    hielo.push(tubo(tronco, 1.5, 0.6, 20));
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * 6.28 + 0.3;
      const largo = 3.2 + azar(k, 200) * 2.4;
      hielo.push(tubo([new THREE.Vector3(A.x + Math.cos(a) * 0.5, y0 + 1.5, A.z + Math.sin(a) * 0.5 - 0.5), new THREE.Vector3(A.x + Math.cos(a) * largo * 0.5, y0 + 0.5, A.z + Math.sin(a) * largo * 0.5), new THREE.Vector3(A.x + Math.cos(a + 0.2) * largo, y0 - 0.1, A.z + Math.sin(a + 0.2) * largo)], 0.5, 0.1, 8));
    }
    // The branches: long, bare and almost level, more of them the higher (room for the most combs), each ending in a
    // spray of ice needles; a comb hangs under most, and honey drips from it.
    const cima = tronco[4]!;
    for (let k = 0; k < 13; k++) {
      const t = 0.42 + (k / 12) * 0.58;
      const base = new THREE.Vector3().lerpVectors(tronco[2]!, cima, (t - 0.5) * 2 < 0 ? 0 : (t - 0.5) * 2).setY(y0 + t * A.altoM * 0.62);
      const a = k * 2.4 + azar(k, 210) * 0.5;
      const largo = 5 + azar(k, 211) * 4.2;
      const sube = 0.8 + azar(k, 212) * 2.2;
      const medio = new THREE.Vector3(base.x + Math.cos(a) * largo * 0.5, base.y + sube * 0.8, base.z + Math.sin(a) * largo * 0.5);
      const punta = new THREE.Vector3(base.x + Math.cos(a + 0.25) * largo, base.y + sube - 0.4, base.z + Math.sin(a + 0.25) * largo);
      hielo.push(tubo([base, medio, punta], 0.34, 0.07, 12));
      // (twigs)
      for (let j = 0; j < 3; j++) {
        const u = 0.45 + j * 0.2;
        const de = new THREE.Vector3().lerpVectors(medio, punta, (u - 0.45) * 1.6);
        const b = a + (j % 2 ? 0.9 : -0.9);
        const fin = new THREE.Vector3(de.x + Math.cos(b) * 1.5, de.y + 0.5 + azar(k, j + 213) * 0.5, de.z + Math.sin(b) * 1.5);
        hielo.push(tubo([de, new THREE.Vector3().lerpVectors(de, fin, 0.5).setY(de.y + 0.45), fin], 0.11, 0.03, 5));
        for (let n = 0; n < 5; n++) {
          const g = new THREE.ConeGeometry(0.05, 0.6 + azar(n, k + j) * 0.5, 4);
          g.translate(0, 0.3, 0);
          g.applyMatrix4(this._m.compose(fin, this._q.setFromEuler(this._e.set((azar(n, k) - 0.5) * 2.2, n * 1.3, (azar(k, n + j) - 0.5) * 2.2)), this._s.set(1, 1, 1)));
          cristal.push(g);
        }
      }
      for (let n = 0; n < 7; n++) {
        const g = new THREE.ConeGeometry(0.07, 0.9 + azar(n, k + 20) * 0.7, 4);
        g.translate(0, 0.45, 0);
        g.applyMatrix4(this._m.compose(punta, this._q.setFromEuler(this._e.set((azar(n, k + 3) - 0.5) * 2.4, n * 0.9, (azar(k, n + 9) - 0.5) * 2.4)), this._s.set(1, 1, 1)));
        cristal.push(g);
      }
      if (k % 4 === 3) continue;
      // Its comb: stacked hexagonal discs that narrow downwards, hung under the branch's middle by a stalk.
      const cuelga = new THREE.Vector3().lerpVectors(base, punta, 0.55).setY(medio.y - 0.35);
      const capas = 5 + (k % 3);
      for (let n = 0; n < capas; n++) {
        const r = 0.62 * Math.sin(((n + 0.8) / (capas + 0.6)) * Math.PI) + 0.12;
        const g = new THREE.CylinderGeometry(r, r * 0.92, 0.2, 6);
        g.translate(cuelga.x, cuelga.y - 0.35 - n * 0.22, cuelga.z);
        panal.push(g);
      }
      const tallo = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5);
      tallo.translate(cuelga.x, cuelga.y - 0.1, cuelga.z);
      panal.push(tallo);
      this.panales.push(new THREE.Vector3(cuelga.x, cuelga.y - 0.35 - capas * 0.11, cuelga.z));
      // The honey: a thread down from the comb to a drop, and the drop's pool on the ice.
      const fondo = cuelga.y - 0.35 - capas * 0.22;
      const hilo = new THREE.CylinderGeometry(0.02, 0.035, fondo - y0 - 0.1, 5);
      hilo.translate(cuelga.x, (fondo + y0 + 0.1) / 2, cuelga.z);
      miel.push(hilo);
      const gota = new THREE.SphereGeometry(0.09, 8, 6);
      gota.translate(cuelga.x, fondo - (fondo - y0) * (0.25 + azar(k, 220) * 0.5), cuelga.z);
      miel.push(gota);
      const charco = new THREE.CylinderGeometry(0.5 + azar(k, 221) * 0.5, 0.6 + azar(k, 221) * 0.5, 0.04, 12);
      charco.translate(cuelga.x, y0 + 0.03, cuelga.z);
      miel.push(charco);
    }
    // The web of honey: threads from branch to branch (comb to comb), sagging.
    for (let k = 0; k + 1 < this.panales.length; k++) {
      const [a, b] = [this.panales[k]!, this.panales[(k + 2) % this.panales.length]!];
      const m = new THREE.Vector3().lerpVectors(a, b, 0.5);
      m.y -= 0.9 + a.distanceTo(b) * 0.08;
      miel.push(tubo([a.clone(), m, b.clone()], 0.02, 0.02, 10));
    }
    // The big pool at its foot, where what comes to eat falls asleep.
    const pozo = new THREE.CylinderGeometry(2.6, 2.9, 0.05, 20);
    pozo.translate(A.x + 1.2, y0 + 0.035, A.z + 2.2);
    miel.push(pozo);
    this.malla(hielo, this.mat(new THREE.MeshStandardMaterial({ color: 0x8fd0ee, emissive: 0x0d3a55, emissiveIntensity: 0.35, roughness: 0.18, metalness: 0.05, flatShading: true })), "arbol-carnivoro");
    this.malla(cristal, this.mat(new THREE.MeshStandardMaterial({ color: 0xdff5ff, emissive: 0x2a6f8f, emissiveIntensity: 0.3, roughness: 0.1, transparent: true, opacity: 0.85 })), "arbol-agujas");
    this.malla(panal, this.mat(new THREE.MeshStandardMaterial({ color: 0xc98a2b, roughness: 0.7, flatShading: true })), "arbol-panales");
    this.malla(miel, this.miel, "arbol-miel");

    // The snow spiders (fiction): white, on the trunk's foot and the low roots, facing up to the combs.
    const F = FAMILIAS_RESERVAS.find((f) => f.especie === "arana-nieves")!;
    const blanco = this.mat(new THREE.MeshStandardMaterial({ color: 0xf2f6f8, roughness: 0.6 }));
    const ojos = this.mat(new THREE.MeshBasicMaterial({ color: 0x7fe0ff }));
    for (const [i, m] of F.miembros.entries()) {
      const g = new THREE.Group();
      const s = 0.55 * m.escala * FUERA;
      const cuerpo: THREE.BufferGeometry[] = [];
      const abdomen = new THREE.SphereGeometry(0.42, 10, 8);
      abdomen.scale(1, 0.8, 1.25);
      abdomen.translate(0, 0.42, -0.5);
      const torax = new THREE.SphereGeometry(0.27, 10, 8);
      torax.translate(0, 0.38, 0.12);
      cuerpo.push(abdomen, torax);
      // Eight legs: up from the body to a knee, down to the ice.
      for (let k = 0; k < 8; k++) {
        const lado = k < 4 ? 1 : -1;
        const a = ((k % 4) - 1.5) * 0.55;
        const rodilla = new THREE.Vector3(lado * 0.62 * Math.cos(a), 0.78, 0.12 + Math.sin(a) * 0.62);
        const pie = new THREE.Vector3(lado * 1.15 * Math.cos(a), 0, 0.12 + Math.sin(a) * 1.15);
        cuerpo.push(tubo([new THREE.Vector3(lado * 0.2, 0.38, 0.12), rodilla, pie], 0.045, 0.02, 6));
      }
      const malla = new THREE.Mesh(this.une(cuerpo), blanco);
      g.add(malla);
      const ojo = new THREE.SphereGeometry(0.035, 6, 5);
      this.propios.push(ojo);
      for (const [ex, ey] of [[-0.09, 0.47], [0.09, 0.47], [-0.045, 0.41], [0.045, 0.41]] as const) {
        const e = new THREE.Mesh(ojo, ojos);
        e.position.set(ex, ey, 0.37);
        g.add(e);
      }
      g.scale.setScalar(s);
      const a = 0.7 + i * 2.1;
      const r = 2.2 + i * 1.3;
      const [x, z] = [A.x + Math.cos(a) * r, A.z + Math.sin(a) * r];
      g.position.set(x, this.o.suelo(x, z), z);
      g.rotation.y = Math.atan2(A.x - x, A.z - z);
      g.name = `arana-nieves-${m.rol}`;
      this.root.add(g);
      this.aranas.push(g);
    }
  }

  /** The snow bees (fiction), as a group: pale motes that come and go between the combs. */
  private enjambre(): THREE.InstancedMesh {
    const g = new THREE.SphereGeometry(0.03 * FUERA, 6, 4);
    g.scale(1, 0.8, 1.7);
    this.propios.push(g);
    const im = new THREE.InstancedMesh(g, this.mat(new THREE.MeshStandardMaterial({ color: 0xf4fbff, emissive: 0x9fdcff, emissiveIntensity: 0.9, roughness: 0.4 })), 90);
    im.name = "abejas-nieves";
    im.frustumCulled = false;
    this.root.add(im);
    this.volar(0, im);
    return im;
  }
  private volar(t: number, im: THREE.InstancedMesh): void {
    const n = this.panales.length;
    for (let i = 0; i < im.count; i++) {
      // Each one loops round its comb, and now and then crosses to the next.
      const de = this.panales[i % n]!;
      const a = this.panales[(i + 1 + Math.floor(i / n)) % n]!;
      const k = 0.5 + 0.5 * Math.sin(t * (0.11 + azar(i, 300) * 0.1) + i);
      const cruza = k > 0.86 ? (k - 0.86) / 0.14 : 0;
      const w = t * (1.6 + azar(i, 301) * 1.4) + i * 2.1;
      const r = 0.5 + azar(i, 302) * 0.9;
      this._v.lerpVectors(de, a, cruza);
      this._v.x += Math.cos(w) * r;
      this._v.y += Math.sin(w * 1.3 + i) * 0.5 + 0.2;
      this._v.z += Math.sin(w) * r;
      this._q.setFromEuler(this._e.set(0, -w + Math.PI / 2, 0));
      im.setMatrixAt(i, this._m.compose(this._v, this._q, this._s.set(1, 1, 1)));
    }
    im.instanceMatrix.needsUpdate = true;
  }

  /** `cerca`: only what she is near moves (each family's gesture, the swarm, the honey's glow). */
  frame(t: number, cerca: { readonly x: number; readonly z: number }): void {
    for (const v of this.vivos) if (Math.hypot(v.f.root.position.x - cerca.x, v.f.root.position.z - cerca.z) < 90) v.f.animar(v.gesto, t + v.fase, 0.6);
    if (Math.hypot(ARBOL_CARNIVORO.x - cerca.x, ARBOL_CARNIVORO.z - cerca.z) > 160) return;
    this.volar(t, this.abejas);
    this.miel.emissiveIntensity = 0.5 + 0.2 * Math.sin(t * 0.8);
    for (const [i, a] of this.aranas.entries()) a.position.y = this.o.suelo(a.position.x, a.position.z) + 0.03 * Math.abs(Math.sin(t * 1.3 + i));
  }

  dispose(): void {
    for (const v of this.vivos) v.f.dispose();
    for (const p of this.propios) p.dispose();
    this.abejas.dispose();
    this.root.removeFromParent();
  }
}
