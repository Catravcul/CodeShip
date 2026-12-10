import * as THREE from "three";

/**
 * EL EFECTO DE UN HECHIZO (T23, magia/domain/grimorio.ts): mientras dura su animación, quien lo lanza queda envuelto
 * en un anillo de luz que sube de los pies a la cabeza y una espiral de chispas (el color, el de cada hechizo). Como en
 * Cold Sanctuary («la nube mágica es el fallback reutilizable», capabilities-and-embodiment.md): el mismo efecto para
 * todo ser y todo hechizo; la talla además se ve en el cuerpo, que encoge o crece. Un juego de efectos reutilizables,
 * sin crear nada por fotograma.
 */
const CHISPAS = 28;
const MAX = 6;

interface Efecto {
  readonly g: THREE.Group;
  readonly anillo: THREE.Mesh;
  readonly chispas: THREE.Points;
  usado: boolean;
}

/** El color de un hechizo: la talla, violeta; los demás, uno propio por su id. */
export function colorHechizo(id: string): number {
  if (id === "talla") return 0xb57cff;
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return new THREE.Color().setHSL((h % 360) / 360, 0.75, 0.62).getHex();
}

export class HechizoEfectos {
  readonly root = new THREE.Group();
  private readonly pool: Efecto[] = [];

  constructor(parent: THREE.Object3D) {
    this.root.name = "hechizos";
    parent.add(this.root);
  }

  private nuevo(): Efecto {
    const g = new THREE.Group();
    const anillo = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.045, 6, 40),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    anillo.rotation.x = Math.PI / 2;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CHISPAS * 3), 3));
    const chispas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    chispas.frustumCulled = false;
    anillo.frustumCulled = false;
    g.add(anillo, chispas);
    g.visible = false;
    this.root.add(g);
    const e = { g, anillo, chispas, usado: false };
    this.pool.push(e);
    return e;
  }

  /** Al empezar el fotograma: todos libres (los que no se pongan, no se ven). */
  empezar(): void {
    for (const e of this.pool) e.usado = false;
  }

  /** Un hechizo `id` en `p` (los pies), de un cuerpo de `alto` m, a `u` (0–1) de su animación. */
  poner(id: string, p: { x: number; y: number; z: number }, alto: number, u: number): void {
    const e = this.pool.find((q) => !q.usado) ?? (this.pool.length < MAX ? this.nuevo() : undefined);
    if (!e) return;
    e.usado = true;
    e.g.visible = true;
    e.g.position.set(p.x, p.y, p.z);
    const col = colorHechizo(id);
    (e.anillo.material as THREE.MeshBasicMaterial).color.setHex(col);
    (e.chispas.material as THREE.PointsMaterial).color.setHex(col);
    const r = Math.max(0.5, alto * 0.45);
    // El anillo sube de los pies a la cabeza y se apaga al final.
    e.anillo.position.y = alto * Math.min(1, u * 1.1);
    e.anillo.scale.setScalar(r * (1 + 0.25 * Math.sin(u * Math.PI)));
    const fade = Math.min(1, (1 - u) * 4, u * 8);
    (e.anillo.material as THREE.MeshBasicMaterial).opacity = 0.9 * fade;
    (e.chispas.material as THREE.PointsMaterial).opacity = 0.95 * fade;
    (e.chispas.material as THREE.PointsMaterial).size = Math.max(0.08, alto * 0.05);
    const pos = e.chispas.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < CHISPAS; i++) {
      const f = i / CHISPAS;
      const a = f * Math.PI * 6 + u * Math.PI * 4;
      const rr = r * (0.7 + 0.5 * Math.sin(f * 9 + u * 5));
      pos.setXYZ(i, Math.cos(a) * rr, alto * ((f + u) % 1), Math.sin(a) * rr);
    }
    pos.needsUpdate = true;
  }

  /**
   * T48: un hechizo que dura sobre su cuerpo (andar o nadar más deprisa): mientras dura, un aro del color del hechizo
   * gira a sus pies y unas chispas le suben por las piernas, para que se vea que lo lleva (`queda`: los segundos que
   * le quedan; se apaga en el último).
   */
  aura(id: string, p: { x: number; y: number; z: number }, alto: number, t: number, queda: number): void {
    const e = this.pool.find((q) => !q.usado) ?? (this.pool.length < MAX ? this.nuevo() : undefined);
    if (!e) return;
    e.usado = true;
    e.g.visible = true;
    e.g.position.set(p.x, p.y, p.z);
    const col = colorHechizo(id);
    (e.anillo.material as THREE.MeshBasicMaterial).color.setHex(col);
    (e.chispas.material as THREE.PointsMaterial).color.setHex(col);
    const fade = Math.min(1, Math.max(0, queda));
    const r = Math.max(0.45, alto * 0.32);
    e.anillo.position.y = 0.06 + 0.04 * Math.sin(t * 4);
    e.anillo.scale.setScalar(r * (1 + 0.08 * Math.sin(t * 6)));
    (e.anillo.material as THREE.MeshBasicMaterial).opacity = 0.7 * fade;
    (e.chispas.material as THREE.PointsMaterial).opacity = 0.8 * fade;
    (e.chispas.material as THREE.PointsMaterial).size = Math.max(0.07, alto * 0.04);
    const pos = e.chispas.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < CHISPAS; i++) {
      const f = i / CHISPAS;
      const a = f * Math.PI * 2 + t * 2.5;
      pos.setXYZ(i, Math.cos(a) * r * 0.8, alto * 0.55 * ((f * 3 + t * 0.8) % 1), Math.sin(a) * r * 0.8);
    }
    pos.needsUpdate = true;
  }

  /** Al acabar el fotograma: se esconden los que no se pusieron. */
  terminar(): void {
    for (const e of this.pool) if (!e.usado) e.g.visible = false;
  }
}
