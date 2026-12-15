import * as THREE from "three";
import type { Comida } from "@modules/fauna/data/morfologia/comer";

/**
 * H8: DIBUJA LA COMIDA DEL GESTO «COMER» (`fauna/data/morfologia/comer.ts`): la capibara de la anaconda, la hierba del
 * rumiante, la semilla del pinzón, el kril de la ballena… Cada tipo es un modelito de bloques de tamaño 1 (largo en z),
 * que se escala a su `tam` y se cuelga del hueso que dice la pose (o de la figura, en el suelo).
 */
const CAJA = new THREE.BoxGeometry(1, 1, 1);
const BOLA = new THREE.SphereGeometry(0.5, 12, 8);
const MATS = new Map<string, THREE.Material>();
const mat = (color: number, opacity = 1): THREE.Material => {
  const k = `${color}-${opacity}`;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...(opacity < 1 ? { transparent: true, opacity, depthWrite: false } : {}) });
    MATS.set(k, m);
  }
  return m;
};

type Pieza = [geo: "caja" | "bola", color: number, en: [number, number, number], tam: [number, number, number], opacidad?: number];

/** Los modelos (en unidades del tamaño de la comida). */
const MODELOS: Record<Exclude<Comida["tipo"], "bulto">, Pieza[]> = {
  presa: [
    ["caja", 0x7a5a3a, [0, 0, 0], [0.42, 0.4, 0.8]],
    ["caja", 0x6a4c30, [0, 0.06, 0.48], [0.3, 0.28, 0.26]],
    ["caja", 0x2a1e14, [0, 0.04, 0.62], [0.12, 0.1, 0.04]],
    ["caja", 0x5a4028, [-0.14, -0.26, 0.26], [0.09, 0.16, 0.09]],
    ["caja", 0x5a4028, [0.14, -0.26, 0.26], [0.09, 0.16, 0.09]],
    ["caja", 0x5a4028, [-0.14, -0.26, -0.28], [0.09, 0.16, 0.09]],
    ["caja", 0x5a4028, [0.14, -0.26, -0.28], [0.09, 0.16, 0.09]],
  ],
  pez: [
    ["caja", 0xb8c4cc, [0, 0, 0], [0.2, 0.32, 0.8]],
    ["caja", 0x6a7a88, [0, 0.12, 0], [0.18, 0.08, 0.7]],
    ["caja", 0x9aa8b2, [0, 0, -0.5], [0.04, 0.3, 0.22]],
  ],
  carne: [
    ["caja", 0x8a2a22, [0, 0, 0], [0.8, 0.3, 0.6]],
    ["caja", 0xe0d0b8, [0, 0.16, 0], [0.7, 0.05, 0.5]],
    ["caja", 0xeeeadf, [0.3, 0.05, 0], [0.1, 0.1, 0.8]],
  ],
  hueso: [
    ["caja", 0xeeeadf, [0, 0, 0], [0.12, 0.12, 1]],
    ["bola", 0xe6e0d0, [0, 0, 0.5], [0.24, 0.2, 0.2]],
    ["bola", 0xe6e0d0, [0, 0, -0.5], [0.24, 0.2, 0.2]],
  ],
  hierba: [-0.3, -0.15, 0, 0.15, 0.3, -0.22, 0.22].map((x, i): Pieza => ["caja", i % 2 ? 0x5a9a3a : 0x6fae48, [x, (0.6 + 0.3 * ((i * 7) % 3)) / 2, ((i * 5) % 3) * 0.12 - 0.12], [0.06, 0.6 + 0.3 * ((i * 7) % 3), 0.06]]),
  hoja: [
    ["caja", 0x4f8f2f, [0, 0, 0], [0.7, 0.04, 1]],
    ["caja", 0x3a6a22, [0, 0.03, 0], [0.05, 0.02, 0.95]],
  ],
  semilla: [
    [0, 0],
    [0.3, 0.2],
    [-0.25, 0.3],
    [0.15, -0.3],
    [-0.3, -0.2],
  ].map(([x, z]): Pieza => ["caja", 0xc9a050, [x!, 0.1, z!], [0.22, 0.18, 0.3]]),
  flor: [
    ["caja", 0x3f7f2a, [0, 0.4, 0], [0.06, 0.8, 0.06]],
    ...[0, 1, 2, 3, 4].map((i): Pieza => ["caja", 0xe8c040, [0.22 * Math.cos((i * Math.PI * 2) / 5), 0.82, 0.22 * Math.sin((i * Math.PI * 2) / 5)], [0.22, 0.05, 0.22]]),
    ["bola", 0xd07020, [0, 0.86, 0], [0.18, 0.1, 0.18]],
  ],
  fruta: [
    ["bola", 0xd8402a, [0, 0.4, 0], [0.8, 0.8, 0.8]],
    ["caja", 0x4a6a2a, [0, 0.85, 0], [0.05, 0.15, 0.05]],
  ],
  insecto: [
    ["caja", 0x2a2a22, [0, 0, 0], [0.35, 0.28, 0.9]],
    ["caja", 0xcfd8e0, [-0.35, 0.16, 0], [0.5, 0.03, 0.4], 0.5],
    ["caja", 0xcfd8e0, [0.35, 0.16, 0], [0.5, 0.03, 0.4], 0.5],
  ],
  pulgon: [["bola", 0x8ac040, [0, 0, 0], [0.8, 0.6, 1]]],
  krill: [...Array(14)].map((_, i): Pieza => ["caja", 0xe87a6a, [0.5 * Math.cos(i * 2.4) * ((i % 4) / 4 + 0.2), 0.4 * Math.sin(i * 1.7) * 0.6, 0.5 * Math.sin(i * 2.4) * ((i % 3) / 3 + 0.2)], [0.06, 0.06, 0.16]]),
  alga: [
    ["caja", 0x2f6a3a, [0, 0.02, 0], [1, 0.04, 1]],
    ...[0, 1, 2, 3].map((i): Pieza => ["caja", 0x3f8a3a, [0.3 * Math.cos(i * 1.6), 0.15, 0.3 * Math.sin(i * 1.6)], [0.18, 0.3, 0.05]]),
  ],
  almeja: [
    ["bola", 0x6a6a72, [0, 0.12, 0], [0.9, 0.28, 0.8]],
    ["caja", 0x4a4a52, [0, 0.12, 0], [0.92, 0.03, 0.82]],
  ],
  cangrejo: [
    ["caja", 0xc8582a, [0, 0.15, 0], [0.7, 0.25, 0.55]],
    ["caja", 0xb04a22, [-0.45, 0.12, 0.3], [0.25, 0.15, 0.25]],
    ["caja", 0xb04a22, [0.45, 0.12, 0.3], [0.25, 0.15, 0.25]],
  ],
  "nieve-marina": [["caja", 0xf0f0ea, [0, 0, 0], [1, 1, 1], 0.85]],
  sedimento: [["caja", 0x6a5a40, [0, 0.02, 0], [1.2, 0.04, 1.2]]],
  bacterias: [["caja", 0xe8c890, [0, 0.02, 0], [1, 0.03, 1], 0.9]],
  jalea: [["bola", 0xf2e6b0, [0, 0, 0], [1, 0.8, 1], 0.85]],
  estiercol: [["bola", 0x4a3a28, [0, 0, 0], [1, 1, 1]]],
  raiz: [
    ["caja", 0x9a6a3a, [0, 0.1, 0], [0.2, 0.2, 0.8]],
    ["caja", 0x8a5a2a, [0.25, 0.08, 0.1], [0.15, 0.15, 0.5]],
  ],
};

const v = new THREE.Vector3();

export class ComidaVista {
  private readonly piezas = new Map<string, THREE.Group>();

  constructor(
    private readonly raiz: THREE.Object3D,
    private readonly nodo: (id: string) => THREE.Object3D | undefined,
    private readonly bloque: (id: string) => THREE.Mesh | undefined,
  ) {}

  private modelo(tipo: Comida["tipo"], i: number, hueso: string): THREE.Group {
    const k = `${tipo}-${i}-${tipo === "bulto" ? hueso : ""}`;
    let g = this.piezas.get(k);
    if (!g) {
      g = new THREE.Group();
      g.name = `comida-${tipo}`;
      const ps: Pieza[] = tipo === "bulto" ? [["bola", 0, [0, 0, 0], [1, 1, 1.3]]] : MODELOS[tipo];
      for (const [geo, color, en, tam, op] of ps) {
        const m = new THREE.Mesh(geo === "caja" ? CAJA : BOLA, tipo === "bulto" ? ((this.bloque(hueso)?.material as THREE.Material) ?? mat(0x888888)) : mat(color, op));
        m.position.set(...en);
        m.scale.set(...tam);
        m.castShadow = true;
        g.add(m);
      }
      this.piezas.set(k, g);
    }
    return g;
  }

  /** Pone la comida de la pose (o nada). */
  poner(comida: readonly Comida[] | undefined): void {
    for (const g of this.piezas.values()) g.visible = false;
    if (!comida) return;
    this.raiz.updateMatrixWorld(true);
    comida.forEach((c, i) => {
      const g = this.modelo(c.tipo, i, c.hueso);
      const padre = c.hueso === "suelo" ? this.raiz : (this.nodo(c.hueso) ?? this.raiz);
      v.set(...c.en);
      if (c.enSuelo && padre !== this.raiz) {
        // Bajada al suelo bajo ese punto, en el marco de la figura.
        padre.localToWorld(v);
        this.raiz.worldToLocal(v);
        v.y = 0;
        if (g.parent !== this.raiz) this.raiz.add(g);
      } else if (g.parent !== padre) padre.add(g);
      g.position.copy(v);
      g.rotation.set(0, c.rumbo ?? 0, 0);
      // El tamaño va en L (el marco de la figura); los huesos no se escalan, así que vale igual.
      g.scale.setScalar(Math.max(1e-4, c.tam));
      g.visible = c.tam > 1e-3;
    });
  }
}
