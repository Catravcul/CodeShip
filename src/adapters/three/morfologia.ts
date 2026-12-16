import * as THREE from "three";
import { pose, type Pose } from "@modules/fauna/data/morfologia/gestos";
import type { GestoId, Hueso, Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { CuerpoNube, type OpcionesNube } from "./cuerpo-nube";
import { ComidaVista } from "./comida";

/**
 * Dibuja cualquier especie de la librería de morfología (docs/design/morfologia.md) con BLOQUES ARTICULADOS: cada hueso
 * es un nodo en su articulación (girado en su reposo, en el marco de su padre) con su bloque colgado alrededor; los
 * gestos (andar, volar, nadar, comer, alerta, calma) giran los nodos desde el reposo y estiran lo que se estira (los
 * párpados al cerrarse, la garganta de la ballena, las alas que se despliegan bajo los élitros). La cara va en los
 * mismos huesos: ojos compuestos o con su brillo, párpados, antenas, mandíbulas o probóscide.
 *
 * Una malla por bloque (para la galería y para ver una especie de cerca). Las escenas con muchos animales (T9b) pueden
 * instanciar por hueso, como `animal-bodies.ts`: la jerarquía y las poses son las mismas.
 */
const BLOQUE = new THREE.BoxGeometry(1, 1, 1);
/** Los cuerpos blandos (el pulpo): un elipsoide inscrito en la caja del bloque. */
const BLANDO = new THREE.SphereGeometry(0.5, 14, 10);
const MATS = new Map<string, THREE.Material>();
const BRILLAN = new Set<Hueso["rol"]>(["ojo-compuesto", "ocelo", "ojo", "pupila", "elitro"]);

function material(color: number, h: Hueso): THREE.Material {
  const brilla = BRILLAN.has(h.rol);
  const k = `${color}-${h.translucido ? 1 : 0}-${brilla ? 1 : 0}`;
  let m = MATS.get(k);
  if (!m) {
    m = h.translucido
      ? new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color, roughness: brilla ? 0.25 : 0.85, metalness: 0 });
    MATS.set(k, m);
  }
  return m;
}

export class FiguraMorfologica {
  /** En el suelo, mirando a +z; su escala es el largo real (por `escala`). */
  readonly root = new THREE.Group();
  /** El cuerpo entero, que sube, cabecea y se balancea con el gesto. */
  private readonly cuerpo = new THREE.Group();
  private readonly nodos = new Map<string, THREE.Object3D>();
  private readonly bloques = new Map<string, THREE.Mesh>();
  private marcas: THREE.Group | null = null;
  /** El esqueleto con sus medidas de ahora (`remodelar`: el pulpo cambia de proporciones al crecer). */
  private esq: readonly Hueso[];
  /** D149 (T114): si es de nube (`aspecto: "nube-electrica"`, el dragón), su cuerpo de nube con sus rayos. */
  readonly nube: CuerpoNube | undefined;
  /** El reloj de su último gesto (s): los rayos de la nube van con él. */
  private reloj = 0;
  /** H8: lo que come (la presa, la hierba…), si la pose lo trae. */
  private comida: ComidaVista | null = null;

  constructor(
    readonly m: Morfologia,
    opts: { escala?: number; nube?: OpcionesNube } = {},
  ) {
    this.root.name = `morfologia-${m.id}`;
    this.root.scale.setScalar(m.largo.valor * (opts.escala ?? 1));
    this.root.add(this.cuerpo);
    this.esq = m.esqueleto;
    for (const h of m.esqueleto) {
      const nodo = new THREE.Object3D();
      nodo.name = h.id;
      nodo.position.set(...h.en);
      nodo.rotation.set(...h.reposo);
      (h.padre ? this.nodos.get(h.padre)! : this.cuerpo).add(nodo);
      const b = new THREE.Mesh(h.blando ? BLANDO : BLOQUE, material(m.paleta[h.color] ?? 0xff00ff, h));
      b.position.set(...h.centro);
      b.scale.set(h.tam[0] * (h.plegado ?? 1), h.tam[1], h.tam[2]);
      b.castShadow = true;
      b.userData = { hueso: h.id, rol: h.rol, tam: h.tam };
      nodo.add(b);
      this.nodos.set(h.id, nodo);
      this.bloques.set(h.id, b);
    }
    if (m.aspecto === "nube-electrica") {
      this.nube = new CuerpoNube(this.root, [...this.bloques.values()], (b) => m.paleta[m.esqueleto.find((h) => h.id === b.userData.hueso)?.color ?? ""] ?? 0xffffff, m.id, opts.nube);
      this.root.add(this.nube.root);
      this.nube.update(0);
    }
  }

  /**
   * Cambia las medidas (los mismos huesos con otras proporciones: la edad del pulpo, pulpo.ts `esqueletoPulpo`): dónde
   * está cada articulación, su reposo y su bloque. La pose siguiente parte de ellas.
   */
  remodelar(esqueleto: readonly Hueso[]): void {
    this.esq = esqueleto;
    for (const h of esqueleto) {
      const n = this.nodos.get(h.id);
      const b = this.bloques.get(h.id);
      if (!n || !b) continue;
      n.position.set(...h.en);
      n.rotation.set(...h.reposo);
      b.position.set(...h.centro);
      b.scale.set(h.tam[0] * (h.plegado ?? 1), h.tam[1], h.tam[2]);
    }
  }

  /**
   * Un material propio para los bloques de un color de la paleta (los demás comparten los suyos): para teñir la piel de
   * un animal (el pulpo cambia de color) o hacerlo transparente sin tocar a los demás.
   */
  materialPropio(color: string, o: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ color: this.m.paleta[color] ?? 0xff00ff, roughness: 0.6, metalness: 0, ...o });
    for (const h of this.esq) if (h.color === color) this.bloques.get(h.id)!.material = m;
    return m;
  }

  /** Su esqueleto con las medidas de ahora (tras `remodelar`): la cara (O14) se pone en él. */
  get esqueleto(): readonly Hueso[] {
    return this.esq;
  }

  /** El nodo de un hueso (para colgarle algo: lo que lleva en la mano; T21). */
  nodo(id: string): THREE.Object3D | undefined {
    return this.nodos.get(id);
  }

  /** Las mallas de sus bloques (para recorrerlas: transparencias, sombras, la prueba de que cabe en el huevo). */
  get mallas(): readonly THREE.Mesh[] {
    return [...this.bloques.values()];
  }

  /**
   * Pone una pose: giro desde el reposo, escala de lo que se estira, el cuerpo entero. `t` (s): el reloj de la escena,
   * para lo que se mueve solo (los rayos y los bigotes de la nube del dragón).
   */
  aplicar(p: Pose, t = this.reloj): void {
    this.reloj = t;
    for (const h of this.esq) {
      const n = this.nodos.get(h.id)!;
      const d = p.giro[h.id];
      n.rotation.set(h.reposo[0] + (d?.[0] ?? 0), h.reposo[1] + (d?.[1] ?? 0), h.reposo[2] + (d?.[2] ?? 0));
      const e = p.escala[h.id];
      const b = this.bloques.get(h.id)!;
      b.scale.set(h.tam[0] * (e?.[0] ?? h.plegado ?? 1), h.tam[1] * (e?.[1] ?? 1), h.tam[2] * (e?.[2] ?? 1));
    }
    this.cuerpo.position.y = p.cuerpo.y;
    this.cuerpo.rotation.set(p.cuerpo.pitch, 0, p.cuerpo.roll);
    if (p.comida || this.comida) (this.comida ??= new ComidaVista(this.root, (id) => this.nodos.get(id), (id) => this.bloques.get(id))).poner(p.comida);
    this.nube?.update(t);
  }

  /** El gesto en el instante `t` (s). */
  animar(g: GestoId, t: number, tempo = 1): void {
    this.aplicar(pose(this.m, g, t, tempo), t);
  }

  /** Enseña las articulaciones (un punto rojo en cada una, visto a través del cuerpo). */
  verArticulaciones(si: boolean): void {
    if (si && !this.marcas) {
      this.marcas = new THREE.Group();
      const geo = new THREE.SphereGeometry(0.012, 8, 6);
      const mat = new THREE.MeshBasicMaterial({ color: 0xff3030, depthTest: false });
      for (const h of this.m.esqueleto) {
        if (h.rol === "adorno" || h.rol === "pupila") continue;
        const s = new THREE.Mesh(geo, mat);
        s.renderOrder = 10;
        s.userData = { marca: true };
        this.nodos.get(h.id)!.add(s);
      }
    }
    for (const n of this.nodos.values()) for (const c of n.children) if (c.userData.marca) c.visible = si;
    for (const b of this.bloques.values()) {
      const mat = b.material as THREE.MeshStandardMaterial;
      b.material = si ? fantasma(mat) : (b.userData.solido ?? mat);
      if (si) b.userData.solido = mat;
      // De nube: los huesos se ven (fantasma) y la nube no.
      if (this.nube) b.visible = si;
    }
    if (this.nube) this.nube.root.visible = !si;
  }

  /** A qué altura va el cuerpo (m de la escena): para que la cámara lo siga al volar. */
  get altura(): number {
    return this.cuerpo.position.y * this.root.scale.y;
  }

  /** Cuántas articulaciones y bloques tiene. */
  get piezas(): number {
    return this.bloques.size;
  }

  dispose(): void {
    this.root.removeFromParent();
  }
}

const FANTASMAS = new Map<THREE.Material, THREE.Material>();
function fantasma(m: THREE.MeshStandardMaterial): THREE.Material {
  let f = FANTASMAS.get(m);
  if (!f) {
    f = new THREE.MeshStandardMaterial({ color: m.color, transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.8 });
    FANTASMAS.set(m, f);
  }
  return f;
}
