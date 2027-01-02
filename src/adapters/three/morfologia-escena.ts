import * as THREE from "three";
import { FiguraMorfologica } from "./morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import { estadoActor, momentoEn, type Actor, type Conducta, type EstadoActor, type Forma, type Medio } from "@modules/fauna/data/morfologia/conductas";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";

/**
 * UNA CONDUCTA EN ESCENA (T18, docs/design/morfologia.md §Conductas): monta a todo el reparto —la madre y sus crías, la
 * pareja, el grupo, la presa o el depredador de otra especie (con su esqueleto de la librería), y las cosas (nido, huevo,
 * guarida, flor, agujero en el hielo, presa simple, las fases mínimas de los insectos)— a sus escalas relativas reales,
 * con el suelo o el agua de su medio, y reproduce la secuencia de cada uno en el tiempo.
 *
 * `u` es el tamaño (unidades de la escena) del largo del protagonista: todo lo demás se mide en esos largos.
 */
interface EnEscena {
  readonly a: Actor;
  readonly nodo: THREE.Group;
  readonly fig?: FiguraMorfologica;
  readonly forma?: FormaMalla;
  readonly mide: number;
}

/** Una forma simple, con su animación propia. */
interface FormaMalla {
  readonly g: THREE.Group;
  animar(e: EstadoActor): void;
}

export class EscenaConducta {
  readonly root = new THREE.Group();
  /**
   * Donde están el reparto y el medio: el mismo marco que `root`, o, si la conducta pasa en una pared (T38, el panal
   * vertical de la abeja, un tronco), de pie: su +z hacia arriba y su +y (lo que era arriba) hacia la cámara (+z).
   */
  private readonly plano = new THREE.Group();
  private readonly reparto: EnEscena[] = [];
  private readonly base: Morfologia;
  /** La caja de toda la escena (para encuadrar la cámara), en unidades de la escena. */
  readonly caja = new THREE.Box3();
  private readonly tmp = new THREE.Box3();

  constructor(
    readonly c: Conducta,
    readonly u: number,
  ) {
    this.root.name = `conducta-${c.especie}-${c.id}`;
    this.plano.name = c.pared ? "pared" : "suelo";
    this.root.add(this.plano);
    this.base = morfologia(c.especie)!;
    for (const a of c.reparto) {
      const nodo = new THREE.Group();
      nodo.name = a.id;
      this.plano.add(nodo);
      if (a.forma) {
        const mide = a.mide ?? 1;
        const f = formaMalla(a.forma, a.color);
        // La forma mide 1 en su grupo; el sobre la lleva a su tamaño (la forma anima su propia escala).
        const sobre = new THREE.Group();
        sobre.scale.setScalar(mide * u);
        sobre.add(f.g);
        nodo.add(sobre);
        this.reparto.push({ a, nodo, forma: f, mide });
      } else {
        const m = morfologia(a.especie ?? c.especie)!;
        const mide = a.mide ?? (a.especie && a.especie !== c.especie ? m.largo.valor / this.base.largo.valor : 1);
        const fig = new FiguraMorfologica(m, { escala: (mide * u) / m.largo.valor });
        nodo.add(fig.root);
        this.reparto.push({ a, nodo, fig, mide });
      }
      // La caja: por donde pasa cada uno, con su tamaño (el de su figura: los brazos del pulpo, las alas).
      const yo = this.reparto[this.reparto.length - 1]!;
      const tam = yo.fig ? new THREE.Box3().setFromObject(yo.fig.root).getSize(new THREE.Vector3()) : new THREE.Vector3(yo.mide * u, yo.mide * u, yo.mide * u);
      const radio = Math.max(tam.x, tam.z) * 0.5;
      for (const p of a.pasos)
        if (p.en) {
          const r = radio * (p.escala ?? 1);
          this.caja.expandByPoint(new THREE.Vector3(p.en[0] * u - r, p.en[1] * u, p.en[2] * u - r));
          this.caja.expandByPoint(new THREE.Vector3(p.en[0] * u + r, p.en[1] * u + tam.y * (p.escala ?? 1), p.en[2] * u + r));
        }
    }
    if (this.caja.isEmpty()) this.caja.set(new THREE.Vector3(-u, 0, -u), new THREE.Vector3(u, u, u));
    this.plano.add(medio(c, this.caja, u));
    if (c.pared) this.plano.rotation.set(-Math.PI / 2, Math.PI, 0, "YXZ");
  }

  /** Pone a cada uno en su instante `t` (s); devuelve el rótulo del momento. */
  actualizar(t: number): string | undefined {
    const c = this.c;
    // En la pared, se asienta en su marco (como en el suelo) y luego se pone de pie.
    if (c.pared) this.plano.rotation.set(0, 0, 0);
    for (const x of this.reparto) {
      const e = estadoActor(x.a, t, c.duracion);
      x.nodo.visible = e.visible;
      if (!e.visible) continue;
      x.nodo.position.set(e.en[0] * this.u, e.en[1] * this.u, e.en[2] * this.u);
      x.nodo.rotation.set(e.pitch, e.rumbo, e.roll, "YXZ");
      x.nodo.scale.setScalar(e.escala);
      if (x.forma) x.forma.animar(e);
      else if (x.fig) {
        // Lo que tiene principio (saltar) cuenta desde que empezó; lo que se repite (andar, nadar), con el reloj.
        x.fig.aplicar(poseAccion(x.fig.m, e.hace, e.hace === "saltar" ? e.desde : t));
        // En el suelo, lo más bajo toca el suelo (tumbada de lado, erguido, echado a dormir).
        const enSuelo = Math.abs(e.en[1]) < 0.03 && !AIRE.has(e.hace);
        if (enSuelo) {
          // Se sube o se baja el nodo (en el marco de la escena, sin giros) hasta que lo más bajo toque el suelo.
          this.root.updateMatrixWorld(true);
          this.tmp.setFromObject(x.fig.root);
          const suelo = this.root.position.y + e.en[1] * this.u;
          x.nodo.position.y += suelo - this.tmp.min.y;
        }
      }
    }
    if (c.pared) this.plano.rotation.set(-Math.PI / 2, Math.PI, 0, "YXZ");
    return momentoEn(c, t);
  }

  /** El centro y el radio de lo que hay que ver (de pie, si es una pared). */
  encuadre(): { centro: THREE.Vector3; radio: number } {
    const s = this.caja.getBoundingSphere(new THREE.Sphere());
    return { centro: s.center.applyEuler(this.plano.rotation), radio: s.radius };
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.propia) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  }
}

/** Lo que no se asienta en el suelo: vuela, nada, salta, planea, se cierne o se abalanza en arco. */
const AIRE: ReadonlySet<string> = new Set(["volar", "nadar", "saltar", "planear", "cernirse", "abalanzarse"]);

// ── El medio: suelo, hielo, agua ─────────────────────────────────────────────────────────────────────────────────────

const SUELO: Readonly<Record<Medio, number>> = {
  tierra: 0x6e5c40,
  hielo: 0xdfeaf2,
  nieve: 0xf2f5f8,
  agua: 0x4a6a6a,
  "bajo-hielo": 0x4a6a6a,
  roca: 0x6a6866,
  flores: 0x4a7a3a,
  colmena: 0xc8962e,
  hojarasca: 0x6a4a2a,
  tronco: 0x5a4632,
};

function mat(color: number, o: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
}
function malla(geo: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh {
  const x = new THREE.Mesh(geo, m);
  x.userData.propia = true;
  x.castShadow = true;
  x.receiveShadow = true;
  return x;
}

function medio(c: Conducta, caja: THREE.Box3, u: number): THREE.Group {
  const g = new THREE.Group();
  g.name = "medio";
  const r = Math.max(4 * u, Math.hypot(caja.max.x - caja.min.x, caja.max.z - caja.min.z) * 0.75);
  const cx = (caja.max.x + caja.min.x) / 2;
  const cz = (caja.max.z + caja.min.z) / 2;
  const disco = (y: number, color: number, o: THREE.MeshStandardMaterialParameters = {}): THREE.Mesh => {
    const d = malla(new THREE.CircleGeometry(r, 48), mat(color, o));
    d.rotation.x = -Math.PI / 2;
    d.position.set(cx, y, cz);
    d.castShadow = false;
    return d;
  };
  const agua = c.medio === "agua" || c.medio === "bajo-hielo" || c.superficie !== undefined;
  const fondo = Math.min(0, caja.min.y) - (agua && caja.min.y < 0 ? 0.3 * u : 0);
  if (c.medio === "agua" || c.medio === "bajo-hielo") g.add(disco(0, SUELO[c.medio]));
  else if (c.medio === "hielo" && c.superficie !== undefined) {
    // Hielo sobre el agua: una losa translúcida (se ve lo que nada debajo) y el fondo más abajo.
    g.add(disco(0, SUELO.hielo, { transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }));
    g.add(disco(fondo, SUELO.agua));
  } else g.add(disco(0, SUELO[c.medio]));
  if (c.medio === "colmena") {
    // El panal de fondo: hexágonos de cera.
    const hex = new THREE.CylinderGeometry(0.11 * u, 0.11 * u, 0.02 * u, 6);
    const m = mat(0xe0b040);
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const h = malla(hex, m);
        h.position.set(cx + i * 0.2 * u + (j % 2 ? 0.1 * u : 0), 0.005 * u, cz + j * 0.175 * u);
        h.castShadow = false;
        h.userData.propia = false;
        g.add(h);
      }
  }
  if (c.medio === "tronco") {
    // La corteza: surcos a lo largo del tronco (su +z, que en la pared es arriba).
    const surco = new THREE.BoxGeometry(0.06 * u, 0.03 * u, 2 * r * 0.9);
    const m = mat(0x3a2c1e);
    for (let i = -8; i <= 8; i++) {
      const h = malla(surco, m);
      const x = (i / 8) * r * 0.85;
      h.scale.z = Math.sqrt(Math.max(0.05, 1 - (x / r) ** 2));
      h.position.set(cx + x, 0.01 * u, cz);
      h.castShadow = false;
      g.add(h);
    }
  }
  // El agua como volumen azulado: lo que está sumergido se ve teñido, lo que asoma no.
  const volumen = (y0: number, y1: number): THREE.Mesh => {
    const v = malla(new THREE.CylinderGeometry(r, r, 1, 48, 1, true), mat(0x2a6a90, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
    const tapa = malla(new THREE.CircleGeometry(r, 48), mat(0x2a6a90, { transparent: true, opacity: 0.22, depthWrite: false }));
    v.scale.y = y1 - y0;
    v.position.set(cx, (y0 + y1) / 2, cz);
    v.castShadow = tapa.castShadow = false;
    tapa.rotation.x = -Math.PI / 2;
    tapa.position.y = 0.5;
    tapa.scale.set(1, 1, 1 / Math.max(1e-6, y1 - y0));
    v.add(tapa);
    return v;
  };
  if (c.medio === "hielo" && c.superficie !== undefined) g.add(volumen(fondo, -0.01 * u));
  if (c.superficie !== undefined && c.medio !== "hielo") {
    const y = c.superficie * u;
    if (c.medio === "bajo-hielo") g.add(disco(y, 0xe8f0f6, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    else g.add(disco(y, 0x3a82b0, { transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, roughness: 0.2 }));
  }
  return g;
}

// ── Las formas simples ───────────────────────────────────────────────────────────────────────────────────────────────

const ESF = new THREE.SphereGeometry(0.5, 14, 10);
const CAJA = new THREE.BoxGeometry(1, 1, 1);
const CIL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const ref = (geo: THREE.BufferGeometry, m: THREE.Material, pos: [number, number, number], tam: [number, number, number], rot: [number, number, number] = [0, 0, 0]): THREE.Mesh => {
  const x = new THREE.Mesh(geo, m);
  x.position.set(...pos);
  x.scale.set(...tam);
  x.rotation.set(...rot);
  x.castShadow = true;
  x.receiveShadow = true;
  return x;
};
const rnd = (i: number): number => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

/** Segmentos en fila (larva, oruga): `n` esferas a lo largo de z, curvadas en C si `c`. */
function segmentos(g: THREE.Group, n: number, color: number, cabeza: number, grosor: number, manchas?: number): THREE.Object3D[] {
  const segs: THREE.Object3D[] = [];
  const m = mat(color, { roughness: 0.6 });
  const mc = mat(cabeza);
  const mm = manchas !== undefined ? mat(manchas) : null;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const r = grosor * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, k * 1.2)));
    const s = ref(ESF, i === n - 1 ? mc : m, [0, r / 2, -0.5 + k], [r, r, (1 / n) * 1.5]);
    g.add(s);
    segs.push(s);
    if (mm && i % 2 === 0 && i < n - 1) for (const x of [-1, 1]) s.add(ref(ESF, mm, [x * 0.42, 0.25, 0], [0.22, 0.22, 0.3]));
  }
  return segs;
}

function formaMalla(f: Forma, color?: number): FormaMalla {
  const g = new THREE.Group();
  g.name = `forma-${f}`;
  let animar = (_e: EstadoActor): void => {};
  const latido = (e: EstadoActor, k = 0.06): void => {
    const s = e.hace === "latir" ? 1 + k * Math.sin(e.desde * Math.PI * 2 * 1.2) : 1;
    g.scale.setScalar(s * baseEscala);
  };
  let baseEscala = 1;
  switch (f) {
    case "huevo":
    case "huevos": {
      const m = mat(color ?? 0xf4f0e4, { roughness: 0.4 });
      const n = f === "huevo" ? 1 : 7;
      const huevos: THREE.Mesh[] = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = n === 1 ? 0 : 0.3;
        const h = ref(ESF, m, [r * Math.cos(a), 0.35, r * Math.sin(a)], n === 1 ? [0.7, 1, 0.7] : [0.25, 0.4, 0.25]);
        if (n > 1) h.position.y = 0.2;
        huevos.push(h);
        g.add(h);
      }
      animar = (e) => {
        latido(e, 0.04);
        // Al abrirse, la cáscara se parte: se encoge y se inclina.
        const k = e.hace === "abrir" ? Math.min(1, e.desde / 1.2) : 0;
        for (const h of huevos) {
          h.rotation.z = 0.6 * k;
          h.scale.y = (n === 1 ? 1 : 0.4) * (1 - 0.55 * k);
        }
      };
      break;
    }
    case "racimo-huevos": {
      // Festones que cuelgan del techo de la cueva (el origen arriba).
      const m = mat(color ?? 0xf2eed8, { roughness: 0.4 });
      const tallo = mat(0xd8d0b0);
      for (let k = 0; k < 3; k++) {
        const x = (k - 1) * 0.18;
        g.add(ref(CIL, tallo, [x, -0.5, 0], [0.02, 1, 0.02]));
        for (let i = 0; i < 14; i++) g.add(ref(ESF, m, [x + (rnd(i + k * 20) - 0.5) * 0.12, -0.08 - i * 0.065, (rnd(i * 3 + k) - 0.5) * 0.12], [0.07, 0.1, 0.07]));
      }
      animar = (e) => {
        g.rotation.z = 0.06 * Math.sin(e.desde * 1.3);
        g.rotation.x = 0.05 * Math.sin(e.desde * 0.9);
      };
      break;
    }
    case "huevo-tallo": {
      g.add(ref(CIL, mat(0xf0f0e8), [0, 0.45, 0], [0.03, 0.9, 0.03]));
      g.add(ref(ESF, mat(color ?? 0x9acf7a, { roughness: 0.4 }), [0, 0.95, 0], [0.12, 0.2, 0.12]));
      break;
    }
    case "ooteca": {
      const m = mat(color ?? 0xb08a5a);
      g.add(ref(ESF, m, [0, 0.3, 0], [0.6, 0.55, 1]));
      for (let i = 0; i < 5; i++) g.add(ref(CAJA, mat(0x8a6a40), [0, 0.56, -0.35 + i * 0.17], [0.3, 0.04, 0.05]));
      break;
    }
    case "capsula-huevos": {
      g.add(ref(CIL, mat(color ?? 0x9a7a50), [0, -0.1, 0], [0.25, 1, 0.25], [0.3, 0, 0]));
      g.add(ref(ESF, mat(0xe8e0c8), [0, 0.42, 0.13], [0.24, 0.12, 0.24]));
      break;
    }
    case "nido-piedras":
    case "nieve": {
      const nieve = f === "nieve";
      const m = mat(color ?? (nieve ? 0xf8fafc : 0x8a8680));
      g.add(ref(CIL, mat(nieve ? 0xe2eaf0 : 0x5a5650), [0, 0.01, 0], [0.8, 0.02, 0.8]));
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const s = 0.14 + 0.08 * rnd(i);
        g.add(ref(nieve ? ESF : CAJA, m, [0.45 * Math.cos(a), s * (nieve ? 0.15 : 0.4), 0.45 * Math.sin(a)], nieve ? [s * 1.5, s * 0.45, s * 1.2] : [s, s * 0.8, s], [0, a, 0]));
      }
      break;
    }
    case "nido-papel": {
      const m = mat(color ?? 0xb89a70);
      g.add(ref(ESF, m, [0, 0.5, 0], [0.8, 1, 0.8]));
      for (let i = 0; i < 4; i++) g.add(ref(CIL, mat(0x9a7c58), [0, 0.2 + i * 0.2, 0], [0.82 - Math.abs(i - 1.5) * 0.12, 0.04, 0.82 - Math.abs(i - 1.5) * 0.12]));
      break;
    }
    case "celda":
    case "panal": {
      // Las paredes de la celda, translúcidas: se ve la larva o la pupa dentro.
      const cera = mat(color ?? 0xe8c050, { roughness: 0.6, side: THREE.DoubleSide, ...(f === "celda" ? { transparent: true, opacity: 0.45, depthWrite: false } : {}) });
      const hex = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
      if (f === "celda") {
        g.add(ref(hex, cera, [0, 0.35, 0], [1, 0.7, 1]));
        g.add(ref(new THREE.CircleGeometry(0.5, 6), mat(0xc89a30), [0, 0.01, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]));
      } else
        for (let i = -3; i <= 3; i++)
          for (let j = -3; j <= 3; j++) g.add(ref(hex, cera, [i * 0.15 + (j % 2 ? 0.075 : 0), 0.02, j * 0.13], [0.15, 0.04, 0.15]));
      break;
    }
    case "vasija-miel": {
      g.add(ref(CIL, mat(color ?? 0xd8b050, { side: THREE.DoubleSide }), [0, 0.35, 0], [0.8, 0.7, 0.8]));
      g.add(ref(CIL, mat(0xe8a020, { roughness: 0.2 }), [0, 0.6, 0], [0.72, 0.04, 0.72]));
      break;
    }
    case "guarida-nieve": {
      // La cueva de nieve, en corte: falta el cuarto que da a la cámara (+x, +z) para ver dentro.
      const dentro = mat(0xcfdbe6, { side: THREE.DoubleSide });
      const cupula = new THREE.SphereGeometry(0.5, 24, 12, Math.PI, Math.PI * 1.5, 0, Math.PI / 2);
      g.add(ref(cupula, mat(color ?? 0xf4f7fa, { side: THREE.DoubleSide }), [0, 0, 0], [1, 0.7, 1]));
      g.add(ref(new THREE.SphereGeometry(0.47, 24, 12, Math.PI, Math.PI * 1.5, 0, Math.PI / 2), dentro, [0, 0, 0], [1, 0.66, 1]));
      g.add(ref(CIL, mat(0xb8c8d6), [0, 0.005, 0], [0.95, 0.01, 0.95]));
      break;
    }
    case "cueva": {
      // Roca: pared de atrás, pared izquierda y techo; abierta por delante y a la derecha (hacia la cámara).
      const roca = mat(color ?? 0x6e6a64);
      const oscura = mat(0x55524c);
      g.add(ref(CAJA, roca, [0, 0.3, -0.45], [1, 0.6, 0.12]));
      g.add(ref(CAJA, oscura, [-0.46, 0.3, 0], [0.1, 0.6, 1]));
      g.add(ref(CAJA, roca, [-0.1, 0.62, -0.1], [0.85, 0.08, 0.8], [0.05, 0, 0.05]));
      for (let i = 0; i < 5; i++) g.add(ref(CAJA, oscura, [-0.4 + i * 0.18, 0.05, -0.38 + rnd(i) * 0.1], [0.16, 0.1 + 0.08 * rnd(i + 3), 0.14], [0, rnd(i) * 2, 0]));
      break;
    }
    case "agujero-hielo": {
      g.add(ref(CIL, mat(0x123040, { roughness: 0.15 }), [0, 0.004, 0], [1, 0.008, 1]));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        g.add(ref(CAJA, mat(0xf4f8fb), [0.55 * Math.cos(a), 0.03, 0.55 * Math.sin(a)], [0.18, 0.06, 0.25], [0, -a, 0]));
      }
      break;
    }
    case "tempano": {
      const m = mat(color ?? 0xf0f5f8, { roughness: 0.5 });
      g.add(ref(CAJA, m, [0, -0.02, 0], [1, 0.1, 0.75]));
      g.add(ref(CAJA, mat(0xc8dce8), [0.1, -0.09, 0.05], [0.9, 0.06, 0.65]));
      animar = (e) => {
        g.rotation.x = e.hace === "ondear" ? 0.15 * Math.sin(e.desde * 4) : 0;
      };
      break;
    }
    case "ola": {
      const ola = new THREE.CylinderGeometry(0.25, 0.25, 1.6, 16, 1, true, 0, Math.PI);
      g.add(ref(ola, mat(0x9fd0e8, { transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 0.2 }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2]));
      g.add(ref(CAJA, mat(0xffffff, { transparent: true, opacity: 0.8 }), [0, 0.24, 0.05], [1.6, 0.04, 0.12]));
      animar = (e) => {
        g.scale.y = (0.6 + 0.4 * Math.sin(Math.min(1, e.desde / 2) * Math.PI)) * baseEscala;
      };
      break;
    }
    case "flor": {
      g.add(ref(CIL, mat(0x4a8a3a), [0, 0.42, 0], [0.04, 0.84, 0.04]));
      g.add(ref(CAJA, mat(0x5a9a4a), [0.08, 0.3, 0], [0.18, 0.02, 0.08], [0, 0, 0.4]));
      const p = mat(color ?? 0xf2d24a, { side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.add(ref(ESF, p, [0.13 * Math.cos(a), 0.86, 0.13 * Math.sin(a)], [0.2, 0.03, 0.11], [0, -a, 0]));
      }
      g.add(ref(ESF, mat(0xe0901a), [0, 0.88, 0], [0.11, 0.06, 0.11]));
      animar = (e) => {
        g.rotation.z = 0.04 * Math.sin(e.desde * 1.1);
      };
      break;
    }
    case "planta":
    case "hierba": {
      const verde = mat(color ?? 0x5a9a4a);
      if (f === "planta") {
        g.add(ref(CIL, verde, [0, 0.5, 0], [0.05, 1, 0.05]));
        for (let i = 0; i < 6; i++) g.add(ref(CAJA, mat(0x6aaa50), [(i % 2 ? 1 : -1) * 0.1, 0.25 + i * 0.12, 0], [0.2, 0.02, 0.09], [0, i * 1.1, (i % 2 ? -1 : 1) * 0.35]));
      } else for (let i = 0; i < 24; i++) g.add(ref(CAJA, verde, [(rnd(i) - 0.5) * 0.9, 0.2, (rnd(i + 50) - 0.5) * 0.9], [0.02, 0.2 + 0.25 * rnd(i + 9), 0.04], [(rnd(i + 5) - 0.5) * 0.4, rnd(i) * 3, (rnd(i + 7) - 0.5) * 0.4]));
      animar = (e) => {
        g.rotation.z = e.hace === "ondear" ? 0.05 * Math.sin(e.desde) : 0;
      };
      break;
    }
    case "fruta": {
      g.add(ref(ESF, mat(color ?? 0xd8642a, { roughness: 0.5 }), [0, 0.45, 0], [1, 0.9, 1]));
      for (let i = 0; i < 4; i++) g.add(ref(ESF, mat(0x6a3a1a), [(rnd(i) - 0.5) * 0.7, 0.6 + rnd(i + 2) * 0.2, 0.42], [0.15, 0.12, 0.05]));
      break;
    }
    case "pulgones": {
      const m = mat(color ?? 0x8ac25a, { roughness: 0.5 });
      for (let i = 0; i < 12; i++) g.add(ref(ESF, m, [(rnd(i) - 0.5) * 0.5, (rnd(i + 3) - 0.5) * 0.5, (rnd(i + 7) - 0.5) * 0.5], [0.12, 0.1, 0.17], [0, rnd(i) * 6, 0]));
      break;
    }
    case "pez":
    case "banco-peces": {
      const m = mat(color ?? 0x8a9aaa, { roughness: 0.4 });
      const n = f === "pez" ? 1 : 9;
      const peces: THREE.Group[] = [];
      for (let i = 0; i < n; i++) {
        const pz = new THREE.Group();
        pz.add(ref(ESF, m, [0, 0, 0], n === 1 ? [0.25, 0.3, 1] : [0.08, 0.1, 0.3]));
        const cola = ref(CAJA, m, [0, 0, n === 1 ? -0.55 : -0.17], n === 1 ? [0.03, 0.3, 0.2] : [0.01, 0.1, 0.07]);
        cola.name = "cola";
        pz.add(cola);
        pz.add(ref(ESF, mat(0x101010), [n === 1 ? 0.1 : 0.03, n === 1 ? 0.05 : 0.02, n === 1 ? 0.35 : 0.1], n === 1 ? [0.06, 0.06, 0.06] : [0.025, 0.025, 0.025]));
        if (n > 1) pz.position.set((rnd(i) - 0.5) * 0.7, (rnd(i + 4) - 0.5) * 0.4 + 0.2, (rnd(i + 8) - 0.5) * 0.7);
        peces.push(pz);
        g.add(pz);
      }
      animar = (e) => {
        peces.forEach((pz, i) => {
          pz.getObjectByName("cola")!.rotation.y = e.hace === "nadar" ? 0.5 * Math.sin(e.desde * 8 + i) : 0;
          if (n > 1 && e.hace === "nadar") pz.rotation.y = e.desde * 0.8 + i;
        });
      };
      break;
    }
    case "kril": {
      const m = mat(color ?? 0xe8703a, { roughness: 0.5 });
      const geo = new THREE.BoxGeometry(0.03, 0.02, 0.06);
      const n = 120;
      const im = new THREE.InstancedMesh(geo, m, n);
      const d = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        d.position.set((rnd(i) - 0.5), (rnd(i + 200) - 0.5) * 0.6, (rnd(i + 400) - 0.5));
        d.rotation.set(0, rnd(i) * 6, 0);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      g.add(im);
      animar = (e) => {
        g.rotation.y = e.desde * 0.2;
      };
      break;
    }
    case "barro": {
      // El anillo de barro que levanta el delfín: una cortina baja y turbia.
      const m = mat(color ?? 0x8a7a5a, { transparent: true, opacity: 0.6, depthWrite: false });
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        g.add(ref(ESF, m, [0.5 * Math.cos(a), 0.06 + rnd(i) * 0.12, 0.5 * Math.sin(a)], [0.14, 0.14, 0.14]));
      }
      animar = (e) => {
        g.rotation.y = e.desde * 0.3;
      };
      break;
    }
    case "burbujas":
    case "tinta":
    case "aceite": {
      const anillo = f === "burbujas";
      const m = mat(color ?? (anillo ? 0xe8f4fa : f === "tinta" ? 0x15151a : 0xe8b040), { transparent: true, opacity: anillo ? 0.55 : 0.75, roughness: 0.2 });
      const bs: THREE.Mesh[] = [];
      const n = anillo ? 40 : 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = anillo ? ref(ESF, m, [0.5 * Math.cos(a), rnd(i) * 0.6, 0.5 * Math.sin(a)], [0.07, 0.07, 0.07]) : f === "tinta" ? ref(ESF, m, [(rnd(i) - 0.5) * 0.6, 0.3 + (rnd(i + 3) - 0.5) * 0.5, (rnd(i + 6) - 0.5) * 0.6], [0.4, 0.4, 0.4]) : ref(ESF, m, [0, 0.1, i * 0.1], [0.06, 0.06, 0.08]);
        bs.push(b);
        g.add(b);
      }
      animar = (e) => {
        bs.forEach((b, i) => {
          if (anillo) b.position.y = ((rnd(i) * 0.6 + e.desde * 0.25) % 0.8) - 0.1;
          else if (f === "aceite") b.position.z = ((i * 0.1 + e.desde * 0.8) % 1);
        });
      };
      break;
    }
    case "cangrejo": {
      const m = mat(color ?? 0xc8562a);
      g.add(ref(ESF, m, [0, 0.18, 0], [0.6, 0.22, 0.45]));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) g.add(ref(CAJA, m, [s * 0.38, 0.1, -0.12 + i * 0.09], [0.3, 0.03, 0.03], [0, 0, s * -0.5]));
        g.add(ref(ESF, mat(0xa8401a), [s * 0.25, 0.2, 0.32], [0.16, 0.1, 0.2]));
        g.add(ref(ESF, mat(0x101010), [s * 0.08, 0.3, 0.2], [0.05, 0.05, 0.05]));
      }
      animar = (e) => {
        g.position.x = e.hace === "nadar" ? 0.15 * Math.sin(e.desde * 2) : 0;
      };
      break;
    }
    case "carrona": {
      // Un ratón muerto, de lado.
      const pelo = mat(color ?? 0x7a6a5a);
      g.add(ref(ESF, pelo, [0, 0.14, 0], [0.32, 0.28, 0.6]));
      g.add(ref(ESF, pelo, [0, 0.13, 0.36], [0.2, 0.18, 0.24]));
      g.add(ref(ESF, mat(0xe0a0a0), [0.08, 0.2, 0.36], [0.06, 0.08, 0.02]));
      g.add(ref(CIL, mat(0xc89a90), [0, 0.05, -0.55], [0.03, 0.45, 0.03], [Math.PI / 2, 0, 0]));
      for (const s of [-1, 1]) for (const z of [-0.15, 0.2]) g.add(ref(CAJA, mat(0xe0b0a0), [s * 0.1, 0.02, z], [0.04, 0.04, 0.08]));
      break;
    }
    case "estiercol": {
      const m = mat(color ?? 0x4a3a22, { roughness: 1 });
      g.add(ref(ESF, m, [0, 0.08, 0], [1, 0.18, 0.9]));
      g.add(ref(ESF, mat(0x5a4628, { roughness: 1 }), [0.05, 0.16, -0.05], [0.7, 0.12, 0.6]));
      break;
    }
    case "larva":
    case "oruga": {
      const oruga = f === "oruga";
      const segs = segmentos(g, oruga ? 11 : 7, color ?? (oruga ? 0x1a1a1a : 0xf5f0e0), oruga ? 0x2a2a2a : 0x8a5a2a, oruga ? 0.16 : 0.3, oruga ? 0xe8802a : undefined);
      animar = (e) => {
        latido(e, 0.03);
        const w = e.hace === "retorcerse" ? 1 : 0.2;
        segs.forEach((s, i) => {
          s.position.x = 0.04 * w * Math.sin(e.desde * 3 - i * 0.8);
          if (!oruga) s.position.y = 0.15 + 0.12 * Math.cos((i / segs.length) * Math.PI) * 0.5;
        });
      };
      break;
    }
    case "pupa":
    case "crisalida": {
      const m = mat(color ?? (f === "pupa" ? 0xe0c890 : 0x6a4a30), { roughness: 0.5 });
      g.add(ref(ESF, m, [0, 0.2, 0], [0.38, 0.36, 1]));
      for (let i = 0; i < 5; i++) g.add(ref(CIL, mat(0x8a6a40), [0, 0.2, -0.3 + i * 0.13], [0.36, 0.02, 0.32], [Math.PI / 2, 0, 0]));
      if (f === "crisalida") g.add(ref(ESF, mat(0xf0f0ea, { transparent: true, opacity: 0.35, depthWrite: false }), [0, 0.22, 0], [0.55, 0.5, 1.25]));
      animar = (e) => {
        latido(e, 0.02);
        if (e.hace === "abrir") g.rotation.z = 0.15 * Math.sin(e.desde * 12) * Math.max(0, 1 - e.desde / 1.5);
        else g.rotation.z = 0;
      };
      break;
    }
    case "ninfa":
    case "exuvia": {
      // La ninfa de libélula: cabeza ancha con ojos, tórax con esbozos de alas, abdomen ancho y seis patas.
      const exu = f === "exuvia";
      const o = exu ? { transparent: true, opacity: 0.45, depthWrite: false } : {};
      const m = mat(color ?? (exu ? 0xb89a60 : 0x5a5a32), o);
      g.add(ref(ESF, m, [0, 0.12, -0.15], [0.32, 0.16, 0.6]));
      g.add(ref(ESF, m, [0, 0.13, 0.22], [0.24, 0.16, 0.22]));
      g.add(ref(CAJA, m, [0, 0.13, 0.38], [0.26, 0.12, 0.14]));
      for (const s of [-1, 1]) {
        g.add(ref(ESF, mat(exu ? 0xc8b080 : 0x2a2a20, o), [s * 0.12, 0.18, 0.4], [0.09, 0.09, 0.09]));
        g.add(ref(CAJA, mat(exu ? 0xc8b080 : 0x4a5a2a, o), [s * 0.06, 0.22, 0.08], [0.06, 0.02, 0.22], [0, s * 0.2, 0]));
        for (let i = 0; i < 3; i++) g.add(ref(CAJA, m, [s * 0.2, 0.06, 0.3 - i * 0.1], [0.22, 0.02, 0.02], [0, s * (0.4 - i * 0.4), s * -0.4]));
      }
      animar = (e) => {
        if (!exu && e.hace === "retorcerse") g.position.x = 0.03 * Math.sin(e.desde * 3);
      };
      break;
    }
    case "pagalo": {
      // El págalo antártico (forma propia, T20): cuerpo pardo de gaviota fuerte, cabeza con pico negro ganchudo,
      // cola corta en cuña, patas negras; alas largas de dos tramos (brazo y mano) con la mancha blanca de las
      // primarias, que baten. Largo 1 = del pico a la cola (52–55 cm: Wikipedia, «South polar skua»).
      const m = mat(color ?? 0x6a5642);
      const oscuro = mat(0x4a3a2c);
      const negro = mat(0x18181a);
      g.add(ref(ESF, m, [0, 0, 0], [0.22, 0.2, 0.62]));
      g.add(ref(ESF, m, [0, 0.07, 0.3], [0.15, 0.15, 0.17]));
      g.add(ref(CAJA, negro, [0, 0.055, 0.41], [0.045, 0.05, 0.1]));
      g.add(ref(CAJA, negro, [0, 0.035, 0.46], [0.03, 0.06, 0.025], [0.5, 0, 0]));
      for (const x of [-0.055, 0.055]) g.add(ref(ESF, negro, [x, 0.1, 0.35], [0.03, 0.03, 0.03]));
      g.add(ref(CAJA, oscuro, [0, 0.01, -0.36], [0.16, 0.025, 0.16]));
      for (const x of [-0.04, 0.04]) g.add(ref(CAJA, negro, [x, -0.1, -0.16], [0.02, 0.02, 0.1]));
      const alas = [-1, 1].map((sg) => {
        const brazo = new THREE.Group();
        brazo.position.set(sg * 0.09, 0.04, 0.06);
        brazo.add(ref(CAJA, m, [sg * 0.2, 0, 0], [0.4, 0.025, 0.2]));
        const mano = new THREE.Group();
        mano.position.set(sg * 0.4, 0, 0);
        mano.add(ref(CAJA, oscuro, [sg * 0.2, 0, -0.03], [0.4, 0.02, 0.15]));
        mano.add(ref(CAJA, mat(0xeee8dc), [sg * 0.1, 0.012, -0.02], [0.08, 0.01, 0.12]));
        brazo.add(mano);
        g.add(brazo);
        return { brazo, mano, sg };
      });
      animar = (e) => {
        const posado = e.hace === "quieto";
        for (const { brazo, mano, sg } of alas) {
          brazo.rotation.z = posado ? sg * 0.25 : sg * 0.45 * Math.sin(e.desde * 5);
          mano.rotation.z = posado ? sg * 0.3 : sg * 0.25 * Math.sin(e.desde * 5 - 0.6);
        }
      };
      break;
    }
    case "morena": {
      // La morena (forma propia, T20): cuerpo de anguila sin aletas pectorales, alto y aplastado de lado, la aleta
      // dorsal a lo largo del lomo, cabeza con la boca abierta y dientes; ondula en S. Largo 1 = del morro a la cola.
      const m = mat(color ?? 0x4a5a32, { roughness: 0.5 });
      const segs: THREE.Group[] = [];
      const n = 12;
      let padre: THREE.Object3D = g;
      for (let i = 0; i < n; i++) {
        const sg = new THREE.Group();
        sg.position.z = i === 0 ? 0.45 : -1 / n;
        const k = i / (n - 1);
        const alto = 0.075 * (1 - 0.6 * k * k);
        sg.add(ref(CAJA, m, [0, 0, -0.5 / n], [alto * 0.55, alto, 1.15 / n]));
        sg.add(ref(CAJA, mat(0x6a7a40), [0, alto * 0.62, -0.5 / n], [0.01, alto * 0.35, 1.1 / n]));
        if (i === 0) {
          sg.add(ref(CAJA, m, [0, 0.012, 0.045], [0.042, 0.035, 0.07]));
          sg.add(ref(CAJA, mat(0x3a4428), [0, -0.025, 0.04], [0.036, 0.018, 0.07], [0.35, 0, 0]));
          for (const x of [-0.02, 0.02]) g.add(ref(ESF, mat(0xd8d060), [x, 0.03, 0.47], [0.014, 0.014, 0.014]));
          sg.add(ref(CAJA, mat(0xf0eee0), [0, -0.005, 0.07], [0.03, 0.012, 0.01]));
        }
        padre.add(sg);
        padre = sg;
        segs.push(sg);
      }
      g.position.y = 0.05;
      animar = (e) => {
        const w = e.hace === "nadar" ? 0.35 : 0.08;
        segs.forEach((sg, i) => (sg.rotation.y = w * Math.sin(e.desde * 3 - i * 0.6) * (i === 0 ? 0.3 : 1)));
      };
      break;
    }
    case "risco": {
      // Un risco de roca con repisas: la de abajo a 0,35, la de en medio a 0,65 y la de arriba a 1 (de su tamaño), de
      // fondo hacia atrás (−z); las cabras se ponen en las repisas (`en` con su altura).
      const roca = mat(color ?? 0x7a746c);
      const oscura = mat(0x5e5952);
      g.add(ref(CAJA, roca, [0, 0.175, 0.05], [1, 0.35, 0.4]));
      g.add(ref(CAJA, oscura, [0.05, 0.325, -0.25], [0.85, 0.65, 0.3]));
      g.add(ref(CAJA, roca, [-0.1, 0.5, -0.5], [0.7, 1, 0.3]));
      for (let i = 0; i < 7; i++) g.add(ref(CAJA, i % 2 ? roca : oscura, [-0.5 + rnd(i) * 1, 0.04 + rnd(i + 9) * 0.6, -0.1 - rnd(i + 3) * 0.5], [0.12 + rnd(i) * 0.1, 0.1, 0.1], [rnd(i) * 2, rnd(i + 1) * 2, 0]));
      break;
    }
    case "madriguera": {
      // Un montículo de tierra con la boca oscura hacia +z (la marmota, el zorro, la pika entre las piedras).
      const tierra = mat(color ?? 0x7a6448);
      g.add(ref(ESF, tierra, [0, 0, 0], [1, 0.45, 0.9]));
      g.add(ref(CIL, mat(0x1a140e), [0, 0.1, 0.36], [0.3, 0.06, 0.26], [Math.PI / 2 - 0.35, 0, 0]));
      for (let i = 0; i < 5; i++) g.add(ref(CAJA, mat(0x8a8278), [(rnd(i) - 0.5) * 0.9, 0.04, (rnd(i + 5) - 0.5) * 0.8], [0.09, 0.07, 0.08], [0, rnd(i) * 3, 0]));
      break;
    }
    case "almiar": {
      // El almiar de la pika: un montón de tallos y flores secos bajo una roca, que crece (escala) durante el verano.
      const heno = [mat(0xa8a050), mat(0x8a9a48), mat(0xc0a860)];
      for (let i = 0; i < 40; i++) {
        const a = rnd(i) * Math.PI * 2;
        const r = Math.sqrt(rnd(i + 40)) * 0.42;
        const y = (0.5 - r) * 0.7 * rnd(i + 80);
        g.add(ref(CAJA, heno[i % 3]!, [r * Math.cos(a), y + 0.03, r * Math.sin(a)], [0.018, 0.018, 0.3], [rnd(i + 3) - 0.5, a, rnd(i + 7) - 0.5]));
      }
      for (let i = 0; i < 6; i++) g.add(ref(ESF, mat(i % 2 ? 0xe0c040 : 0xb070c0), [(rnd(i + 9) - 0.5) * 0.5, 0.18, (rnd(i + 19) - 0.5) * 0.5], [0.05, 0.03, 0.05]));
      g.add(ref(CAJA, mat(0x7a746c), [0, 0.5, -0.25], [0.9, 0.12, 0.5], [0.2, 0, 0.05]));
      break;
    }
    case "hueso": {
      // Un hueso largo (fémur o tibia de cabra): la caña y los dos extremos.
      const m = mat(color ?? 0xece4d0, { roughness: 0.6 });
      g.add(ref(CIL, m, [0, 0.06, 0], [0.09, 1, 0.09], [0, 0, Math.PI / 2]));
      for (const x of [-0.5, 0.5]) {
        g.add(ref(ESF, m, [x, 0.06, 0.03], [0.14, 0.12, 0.12]));
        g.add(ref(ESF, m, [x, 0.06, -0.03], [0.14, 0.12, 0.12]));
      }
      animar = (e) => {
        g.rotation.z = e.hace === "retorcerse" ? e.desde * 6 : 0;
      };
      break;
    }
    case "carcasa": {
      // Un ungulado muerto de lado (una cabra o un yak): el cuerpo, las patas tiesas, la cabeza, las costillas al aire.
      const pelo = mat(color ?? 0x8a7458);
      const carne = mat(0x9a3a32);
      g.add(ref(ESF, pelo, [0, 0.16, 0], [0.35, 0.32, 0.62]));
      g.add(ref(ESF, carne, [0.12, 0.22, -0.02], [0.14, 0.2, 0.36]));
      for (let i = 0; i < 6; i++) g.add(ref(CAJA, mat(0xe8dcc8), [0.17, 0.2, -0.15 + i * 0.06], [0.015, 0.2, 0.02], [0, 0, 0.3]));
      g.add(ref(ESF, pelo, [0, 0.12, 0.42], [0.14, 0.14, 0.24]));
      g.add(ref(CAJA, mat(0x3a3028), [-0.05, 0.18, 0.4], [0.03, 0.03, 0.2], [0.6, 0, 0.5]));
      for (const z of [-0.22, 0.2]) for (const y of [0.06, 0.12]) g.add(ref(CAJA, pelo, [-0.3, y, z], [0.36, 0.035, 0.035], [0, 0, 0.15]));
      break;
    }
    case "nido-palos":
    case "nido-hierba": {
      // El nido de palos (águila, buitre, quebrantahuesos: una plataforma de ramas forrada de lana) o la taza de hierba
      // y musgo forrada de plumas (treparriscos, chova, paloma, ánsar, vencejo).
      const palos = f === "nido-palos";
      const m = mat(color ?? (palos ? 0x6a5236 : 0x8a8a52));
      const n = palos ? 26 : 30;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = palos ? 0.38 + 0.08 * rnd(i) : 0.36;
        g.add(ref(palos ? CIL : CAJA, m, [r * Math.cos(a), (palos ? 0.06 : 0.1) + (i % 3) * 0.04, r * Math.sin(a)], palos ? [0.035, 0.6, 0.035] : [0.12, 0.08, 0.18], [Math.PI / 2, a + 0.6 * (rnd(i + 2) - 0.5), 0]));
      }
      g.add(ref(CIL, mat(palos ? 0xd8d0c0 : 0xeae4d8), [0, 0.05, 0], [0.6, 0.06, 0.6]));
      break;
    }
    case "piedra": {
      g.add(ref(ESF, mat(color ?? 0x8a8680, { roughness: 0.6 }), [0, 0.35, 0], [1, 0.7, 0.85]));
      break;
    }
    case "almejas": {
      // Almejas en el fango del fondo: valvas pares, unas cerradas y otras abiertas (vaciadas por la morsa).
      const m = mat(color ?? 0xd8ccb4, { roughness: 0.5 });
      const valva = new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      g.add(ref(CIL, mat(0x5a5040), [0, 0.01, 0], [1.1, 0.02, 1.1]));
      for (let i = 0; i < 12; i++) {
        const x = (rnd(i) - 0.5) * 0.9;
        const z = (rnd(i + 30) - 0.5) * 0.9;
        const abierta = i % 3 === 0;
        g.add(ref(valva, m, [x, 0.02, z], [0.12, 0.06, 0.09], [0, rnd(i) * 3, 0]));
        g.add(ref(valva, m, [x + (abierta ? 0.1 : 0), abierta ? 0.02 : 0.03, z], [0.12, 0.06, 0.09], [abierta ? 0 : Math.PI, rnd(i) * 3, 0]));
      }
      break;
    }
    case "arbol": {
      // Un pino del Himalaya (Pinus wallichiana): tronco y tres pisos de copa en cono. Mide 1 de alto.
      g.add(ref(CIL, mat(0x5a4030), [0, 0.3, 0], [0.06, 0.6, 0.06]));
      const verde = mat(color ?? 0x3a5a34);
      const cono = new THREE.ConeGeometry(0.5, 1, 8);
      for (let i = 0; i < 3; i++) g.add(ref(cono, verde, [0, 0.4 + i * 0.2, 0], [0.42 - i * 0.1, 0.3, 0.42 - i * 0.1]));
      animar = (e) => {
        g.rotation.z = e.hace === "ondear" ? 0.02 * Math.sin(e.desde * 1.3) : 0;
      };
      break;
    }
    case "acacia": {
      // Una acacia de copa plana (Vachellia tortilis). Mide 1 de alto: el tronco, algo inclinado; una rama gruesa que
      // sale hacia +x a media altura (su cara de arriba, a 0,53: donde se tiende el leopardo) y la copa, en sombrilla.
      const madera = mat(0x5e4a36);
      const verde = mat(color ?? 0x5c7a3a);
      // La copa queda hacia −x y la rama sale desnuda hacia +x: se ve desde arriba quién está en ella.
      g.add(ref(CIL, madera, [0, 0.3, 0], [0.1, 0.62, 0.1], [0, 0, 0.06]));
      g.add(ref(CAJA, madera, [0.36, 0.5, 0], [0.8, 0.06, 0.09]));
      g.add(ref(CIL, madera, [-0.17, 0.72, 0.03], [0.055, 0.46, 0.055], [0.1, 0, 0.6]));
      g.add(ref(CIL, madera, [-0.04, 0.74, -0.08], [0.05, 0.36, 0.05], [-0.3, 0, 0.1]));
      g.add(ref(ESF, verde, [-0.3, 0.93, 0], [0.86, 0.13, 0.9]));
      g.add(ref(ESF, verde, [-0.05, 0.9, -0.3], [0.5, 0.1, 0.46]));
      animar = (e) => {
        g.rotation.z = e.hace === "ondear" ? 0.01 * Math.sin(e.desde * 1.1) : 0;
      };
      break;
    }
    case "enjambre": {
      // Insectos que suben con el aire caliente (el plancton aéreo del vencejo): puntos oscuros que giran.
      const m = mat(color ?? 0x2a2a24);
      const n = 80;
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.012, 0.03), m, n);
      const d = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        d.position.set(rnd(i) - 0.5, rnd(i + 200) - 0.5, rnd(i + 400) - 0.5);
        d.rotation.set(0, rnd(i) * 6, 0);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      g.add(im);
      animar = (e) => {
        g.rotation.y = e.desde * 0.6;
        g.rotation.x = 0.2 * Math.sin(e.desde);
      };
      break;
    }
    case "liquen": {
      // El liquen del reno (Cladonia) bajo la nieve escarbada: matas pálidas, ramificadas.
      const m = mat(color ?? 0xc8c8a8);
      for (let i = 0; i < 18; i++) g.add(ref(ESF, m, [(rnd(i) - 0.5) * 0.8, 0.04, (rnd(i + 30) - 0.5) * 0.8], [0.14, 0.08 + 0.05 * rnd(i + 3), 0.14]));
      break;
    }
  }
  const forma: FormaMalla = {
    g,
    animar: (e) => {
      baseEscala = 1;
      animar(e);
    },
  };
  return forma;
}
