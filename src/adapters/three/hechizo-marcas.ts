import * as THREE from "three";

/**
 * LAS MARCAS DE LOS HECHIZOS EN EL MUNDO (T31; magia/domain/efectos.ts): lo que revela un hechizo de revelar (un haz de
 * luz que sube de cada ser revelado y un aro a sus pies, del color del hechizo, más fino cuanto más lejos) y el rumbo de
 * la danza (una fila de chispas por el suelo desde ella hacia su misión, que se mueve como el baile de la abeja). Un juego
 * reutilizable de marcas, sin crear nada por fotograma.
 */
const MAX_MARCAS = 32;

let redonda: THREE.Texture | undefined;
/** Una chispa redonda y suave (las partículas de los hechizos y los elementales), en vez del cuadrado de los puntos. */
export function chispaTextura(): THREE.Texture {
  if (redonda) return redonda;
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.4, "rgba(255,255,255,0.8)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  redonda = new THREE.CanvasTexture(c);
  return redonda;
}
const CHISPAS_RUMBO = 16;

interface Marca {
  readonly g: THREE.Group;
  readonly haz: THREE.Mesh;
  readonly aro: THREE.Mesh;
}

export class HechizoMarcas {
  readonly root = new THREE.Group();
  private readonly marcas: Marca[] = [];
  private readonly haz = new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1, true);
  private readonly aroGeo = new THREE.TorusGeometry(1, 0.08, 6, 28);
  private readonly rumbo: THREE.Points;
  private usadas = 0;

  constructor(parent: THREE.Object3D) {
    this.root.name = "hechizo-marcas";
    parent.add(this.root);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CHISPAS_RUMBO * 3), 3));
    this.rumbo = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd34d, size: 0.3, map: chispaTextura(), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.rumbo.frustumCulled = false;
    this.rumbo.visible = false;
    this.root.add(this.rumbo);
  }

  private nueva(): Marca {
    const mat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const haz = new THREE.Mesh(this.haz, mat());
    const aro = new THREE.Mesh(this.aroGeo, mat());
    aro.rotation.x = Math.PI / 2;
    const g = new THREE.Group();
    g.add(haz, aro);
    for (const o of [haz, aro]) o.frustumCulled = false;
    this.root.add(g);
    const m = { g, haz, aro };
    this.marcas.push(m);
    return m;
  }

  /** Al empezar el fotograma. */
  empezar(): void {
    this.usadas = 0;
    this.rumbo.visible = false;
  }

  /** Marca un ser en `p` (sus pies), de color `col`, a `d` m de ella; `t` el reloj (para que late). */
  marcar(p: { x: number; y: number; z: number }, col: number, d: number, t: number): void {
    if (this.usadas >= MAX_MARCAS) return;
    const m = this.marcas[this.usadas] ?? this.nueva();
    this.usadas++;
    m.g.visible = true;
    m.g.position.set(p.x, p.y, p.z);
    // Más grande cuanto más lejos, para que se vea (a 1 km un haz de unos 4 m de ancho y 120 m de alto).
    const w = Math.max(0.25, d * 0.004);
    const h = Math.max(6, Math.min(160, 6 + d * 0.12));
    m.haz.scale.set(w, h, w);
    m.haz.position.y = h / 2;
    m.aro.scale.setScalar(Math.max(0.9, w * 3) * (1 + 0.15 * Math.sin(t * 5)));
    m.aro.position.y = 0.1;
    for (const o of [m.haz, m.aro]) (o.material as THREE.MeshBasicMaterial).color.setHex(col);
    (m.haz.material as THREE.MeshBasicMaterial).opacity = 0.32 + 0.12 * Math.sin(t * 4);
  }

  /** El rumbo de la danza: chispas por el suelo desde `de` hacia `a` (hasta 25 m), que avanzan. */
  rumboA(de: { x: number; y: number; z: number }, a: { x: number; y: number; z: number }, t: number): void {
    const dx = a.x - de.x;
    const dz = a.z - de.z;
    const n = Math.hypot(dx, dz);
    if (n < 1) return;
    const largo = Math.min(25, n);
    const pos = this.rumbo.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < CHISPAS_RUMBO; i++) {
      const f = ((i + t * 3) % CHISPAS_RUMBO) / CHISPAS_RUMBO;
      // El baile: un zigzag que se abre y se cierra a lo largo del camino.
      const s = Math.sin(f * Math.PI * 6) * 0.4 * (1 - f);
      pos.setXYZ(i, de.x + (dx / n) * (1 + f * largo) + (-dz / n) * s, de.y + 0.25 + f * Math.min(4, Math.max(-4, a.y - de.y)) * (largo / n), de.z + (dz / n) * (1 + f * largo) + (dx / n) * s);
    }
    pos.needsUpdate = true;
    this.rumbo.visible = true;
  }

  /** Al acabar el fotograma: se esconden las que no se pusieron. */
  terminar(): void {
    for (let i = this.usadas; i < this.marcas.length; i++) this.marcas[i]!.g.visible = false;
  }
}
