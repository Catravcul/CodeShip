import * as THREE from "three";
import { aligera, menosTriangulos } from "@modules/nubes-abierto/domain/ligero";
import { detalle } from "./detalle-mundo";
import { figureFarMaterial } from "./figura-lejana";
import type { CubeFigure } from "./interior/figure";

/**
 * UNA PERSONA VISTA DE LEJOS (docs/design/rendimiento-mundo.md): entera son de 100 000 a 350 000 triángulos en una docena
 * de piezas, y casi todos son su pelo. A partir de unos metros, con el pelo aligerado; de lejos, toda ella en una sola malla de
 * unos pocos miles, en la postura en que está. Cada malla se hace una vez y se guarda, y nunca dos en el mismo momento: hacer
 * las de un corro entero de golpe pararía el juego en un móvil.
 */
/** El lado de las celdas que juntan sus esquinas, m: de lejos, y el del pelo de quien se ve entero a unos metros. */
const CELDA_M = 0.04;
const PELO_M = 0.01;
/** Lo que se aligera antes de ponerlo en su postura (lo que luego se junta en celdas de CELDA_M no se nota), m. */
const ANTES_M = 0.02;
/** Su pelo, por el nombre de la pieza (como `vestirModelo`, que lo oculta entero o nada: lo demás lo recorta él y aquí no se
 * toca), si tiene más triángulos que `MELENA`. */
const PELO = /pelo|hair|rizo|mech|barba/i;
const MELENA = 15000;
const esPelo = (o: THREE.Object3D): boolean => PELO.test(String(o.userData.parte ?? ""));
const esCuerpo = (o: THREE.Mesh): boolean => !Array.isArray(o.material) && /^piel/i.test(o.material.name);
/** Entre hacer una y la siguiente, de quien sea, ms. */
const DESCANSO_MS = 120;
/** Más lejos que esto, quien aún no tiene su malla ligera no se dibuja hasta tenerla, m. */
const ESPERA_M = 60;
let libreEn = 0;
/** Quien espera turno más cerca de la cámara: la siguiente malla es la suya (`t`: cuándo lo pidió). */
let primera: { readonly de: PersonaLigera; readonly d: number; readonly t: number } | undefined;
/** Quiénes se dibujan enteros mientras esperan su malla, y desde cuándo lo piden: no más que `enteras` del ajuste. */
const esperan = new Map<PersonaLigera, number>();
function esperaEntera(p: PersonaLigera, t: number): boolean {
  for (const [q, desde] of esperan) if (t - desde > 1000) esperan.delete(q);
  if (!esperan.has(p) && esperan.size >= detalle().enteras) return false;
  esperan.set(p, t);
  return true;
}

const hechos = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();
/** La misma geometría (sus mismas esquinas, sin copiarlas) con menos triángulos. */
function menos(g: THREE.BufferGeometry, celda: number): THREE.BufferGeometry {
  const suyas = hechos.get(g) ?? new Map<number, THREE.BufferGeometry>();
  hechos.set(g, suyas);
  let o = suyas.get(celda);
  if (!o) {
    o = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) o.setAttribute(k, a);
    o.setIndex(new THREE.BufferAttribute(menosTriangulos(posDe(g), g.index!.array, celda), 1));
    suyas.set(celda, o);
  }
  return o;
}
function posDe(g: THREE.BufferGeometry): ArrayLike<number> {
  const p = g.attributes.position!;
  if (!(p as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute && p.array instanceof Float32Array && !p.normalized) return p.array;
  const o = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) o.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
  return o;
}

/** Los colores de una textura, en pequeño: cada esquina toma el de su sitio. */
const LADO = 128;
const paletas = new WeakMap<THREE.Texture, Uint8ClampedArray | null>();
function paleta(t: THREE.Texture): Uint8ClampedArray | null {
  let p = paletas.get(t);
  if (p === undefined) {
    p = null;
    try {
      const c = document.createElement("canvas");
      c.width = c.height = LADO;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(t.image as CanvasImageSource, 0, 0, LADO, LADO);
      p = x.getImageData(0, 0, LADO, LADO).data;
    } catch {
      // (A picture that cannot be read: its material's own colour.)
    }
    paletas.set(t, p);
  }
  return p;
}

/** Todo lo que se ve de una figura, en su postura de ahora, en una malla del espacio de `g`. */
export function enUnaMalla(root: THREE.Object3D, g: THREE.Object3D): THREE.BufferGeometry | undefined {
  g.updateWorldMatrix(true, false);
  g.updateMatrixWorld(true); // (this one, and not the other, refreshes the skinned meshes)
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const peso: number[] = []; // (the skin under the clothes, and the scalp under the hair, hardly count)
  const [v, c, m] = [new THREE.Vector3(), new THREE.Color(), new THREE.Matrix4()];
  root.traverseVisible((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh || (o as THREE.InstancedMesh).isInstancedMesh) return;
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial | undefined;
    const suya = (mesh.userData.entera as THREE.BufferGeometry | undefined) ?? mesh.geometry;
    if (!mat || mat.transparent || !suya.attributes.position) return;
    const geo = suya.index && suya.index.count > 9000 ? menos(suya, ANTES_M) : suya;
    const p = geo.attributes.position!;
    const uv = geo.attributes.uv;
    const tinte = mat.vertexColors ? geo.attributes.color : undefined;
    const mapa = mat.map && uv ? paleta(mat.map) : null;
    const nueva = new Int32Array(p.count).fill(-1);
    m.multiplyMatrices(inv, mesh.matrixWorld);
    const n = geo.index ? geo.index.count : p.count;
    for (let t = 0; t < n; t++) {
      const i = geo.index ? geo.index.getX(t) : t;
      if (nueva[i]! < 0) {
        nueva[i] = pos.length / 3;
        v.fromBufferAttribute(p, i);
        if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
        v.applyMatrix4(m);
        pos.push(v.x, v.y, v.z);
        if (mapa) {
          const en = (q: number): number => Math.min(LADO - 1, Math.floor((q - Math.floor(q)) * LADO));
          const k = (en(mat.map!.flipY ? 1 - uv!.getY(i) : uv!.getY(i)) * LADO + en(uv!.getX(i))) * 4;
          c.setRGB(mapa[k]! / 255, mapa[k + 1]! / 255, mapa[k + 2]! / 255, THREE.SRGBColorSpace);
        } else c.setRGB(1, 1, 1);
        if (mat.color) c.multiply(mat.color);
        if (tinte) c.setRGB(c.r * tinte.getX(i), c.g * tinte.getY(i), c.b * tinte.getZ(i));
        col.push(c.r, c.g, c.b);
        peso.push(esCuerpo(mesh) ? 1 : 1000);
      }
      idx.push(nueva[i]!);
    }
  });
  if (!idx.length) return undefined;
  const l = aligera(pos, col, idx, CELDA_M, peso);
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.BufferAttribute(l.pos, 3));
  o.setAttribute("color", new THREE.BufferAttribute(l.color, 3));
  o.setIndex(new THREE.BufferAttribute(l.indice, 1));
  o.computeVertexNormals();
  return o;
}

export class PersonaLigera {
  private readonly hechas = new Map<string, THREE.BufferGeometry>();
  private malla?: THREE.Mesh;
  /** Las posturas hechas con la ropa de antes: se ven hasta tener las nuevas. */
  private readonly viejas = new Set<string>();

  /** `f`: la figura entera; `g`: lo que la mueve (la malla ligera va en él, en su sitio). */
  constructor(
    private readonly f: CubeFigure,
    private readonly g: THREE.Object3D,
  ) {}

  /** Ha cambiado (su ropa): las posturas hechas se vuelven a hacer, cada una en su turno. */
  olvida(): void {
    for (const k of this.hechas.keys()) this.viejas.add(k);
  }

  /** Entera, a `d` m de la cámara: su pelo, con todos sus mechones solo de cerca. */
  entera(d: number): void {
    this.f.root.visible = true;
    if (this.malla) this.malla.visible = false;
    this.aligeraPelo(d);
  }

  private aligeraPelo(d: number): void {
    const lejos = d > detalle().pelo * (this.pelado ? 0.9 : 1);
    this.pelado = lejos;
    this.f.root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || !esPelo(m)) return;
      const suya = m.userData.entera as THREE.BufferGeometry | undefined;
      if (!lejos) {
        if (suya) {
          m.geometry = suya;
          delete m.userData.entera;
        }
        return;
      }
      if (suya || !m.geometry.index || m.geometry.index.count < MELENA * 3 || Object.keys(m.geometry.morphAttributes).length) return;
      const ya = hechos.get(m.geometry)?.has(PELO_M);
      const t = performance.now();
      if (!ya && t < libreEn) return;
      m.userData.entera = m.geometry;
      m.geometry = menos(m.geometry, PELO_M);
      if (!ya) libreEn = performance.now() + DESCANSO_MS;
    });
  }
  private pelado = false;

  /**
   * En una sola malla, en `postura`, a `d` m de la cámara; `posa` pone la figura en ella, solo si aún no está hecha. Devuelve si `posa` se ha
   * llamado (la figura entera ya no está como estaba).
   */
  ligera(postura: string, d: number, posa: () => void): boolean {
    let hecha = this.hechas.get(postura);
    let posada = false;
    const t = performance.now();
    // (Su modelo o su uniforme tardan en llegar: hasta entonces aún no es ella.)
    const pide = (!hecha || this.viejas.has(postura)) && !this.f.esperando;
    if (pide && (!primera || primera.de === this || d < primera.d || t - primera.t > 500)) primera = { de: this, d, t };
    if (pide && t >= libreEn && primera?.de === this) {
      primera = undefined;
      this.f.root.visible = true;
      posa();
      posada = true;
      this.f.update(10);
      hecha = enUnaMalla(this.f.root, this.g);
      if (hecha) {
        this.hechas.get(postura)?.dispose();
        this.hechas.set(postura, hecha);
      }
      this.viejas.delete(postura);
      libreEn = performance.now() + DESCANSO_MS;
    }
    if (hecha) {
      if (!this.malla) this.g.add((this.malla = new THREE.Mesh(hecha, figureFarMaterial())));
      this.malla.geometry = hecha;
    }
    // (Until its turn comes, as it was: whole, or in the pose it had. Far off, or with as many
    // waiting whole as the setting allows, not yet: a whole crowd weighs too much.)
    const hay = !!this.malla && (!!hecha || this.hechas.size > 0);
    if (this.malla) this.malla.visible = hay;
    this.f.root.visible = !hay && d < ESPERA_M && esperaEntera(this, t);
    if (this.f.root.visible) this.aligeraPelo(d);
    else if (hay) esperan.delete(this);
    return posada;
  }
}
