import * as THREE from "three";
import { CERDO, GALLINA, GALLINA_L } from "@modules/fauna/data/morfologia/cerdo";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion } from "@modules/fauna/data/morfologia/conductas";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { cerdoAt, RECIEN_NACIDO_M, SACO } from "@modules/sanctuary-one/domain/cerdo";
import { dondeCerdo, largoM, tramoCerdo, type CerdoMiembro, type P2 } from "@modules/sanctuary-one/domain/cerdo-miembro";
import { LECCIONES_CERDO, type LeccionCerdo } from "@modules/sanctuary-one/data/cerdo-lecciones";
import { BARRO, GALLINA_M, GALLINAS, NIDO, PUNTOS, ROBLES } from "@modules/sanctuary-one/data/bosque-cerdo";
import { onLand } from "@modules/sanctuary-one/data/site";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { FiguraMorfologica } from "./morfologia";

/**
 * THE GIANT PIG'S OAK WOOD IN SANCTUARY 1 (T63, D67; docs/design/cerdo-gigante.md): the land equivalent of the octopus'
 * water globe. Draws the wood (data/bosque-cerdo.ts: the ring of giant oaks, the nest of grass and branches, the
 * wallow), the embryo in its amniotic sac in the nest (domain/cerdo.ts: the morphology library's pig, one model all
 * along, curled and pale, growing day by day; at birth the sac breaks and the piglet stands and walks out), the pigs
 * born there going about their day (domain/cerdo-miembro.ts), and their hens: foraging round the oaks by day, flying
 * up to roost on the low branches at dusk (as the red junglefowl does in trees) and down at dawn.
 */
const ROBLE_CORTEZA = 0x5a4632;
const ROBLE_HOJAS = [0x3f6a2a, 0x4d7a32, 0x36602a];
/** Figures farther than this from the camera keep their last pose (m): the island is far from most of the sanctuary. */
const LEJOS = 900;

interface Vivo {
  readonly fig: FiguraMorfologica;
  at: THREE.Vector3;
  yaw: number;
  largo: number;
}

const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });

function roble(r: (typeof ROBLES)[number], i: number): THREE.Group {
  const g = new THREE.Group();
  g.name = `roble-${i}`;
  g.position.set(r.x, 0, r.z);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, r.alto * 0.7, 10), mat(ROBLE_CORTEZA));
  tronco.position.y = r.alto * 0.35;
  tronco.castShadow = true;
  g.add(tronco);
  // The low branch where the hens roost, towards the nest; and two more up into the crown.
  const haciaNido = Math.atan2(NIDO.x - r.x, NIDO.z - r.z);
  for (const [y, len, giro, sube] of [[r.rama, r.copa * 1.1, 0, 0.12], [r.alto * 0.55, r.copa * 0.9, 2.2, 0.5], [r.alto * 0.6, r.copa * 0.9, -2.1, 0.5]] as const) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, len, 8), mat(ROBLE_CORTEZA));
    const pivot = new THREE.Group();
    pivot.position.y = y;
    pivot.rotation.y = haciaNido + giro;
    b.rotation.x = Math.PI / 2 - sube;
    b.position.set(0, Math.sin(sube) * len * 0.5, Math.cos(sube) * len * 0.5);
    pivot.add(b);
    g.add(pivot);
  }
  // The crown: a few overlapping masses of leaves.
  const hojas = new THREE.SphereGeometry(1, 12, 9);
  for (let j = 0; j < 5; j++) {
    const a = (j / 5) * Math.PI * 2 + i;
    const c = new THREE.Mesh(hojas, mat(ROBLE_HOJAS[(i + j) % 3]!));
    const s = r.copa * (j === 0 ? 1 : 0.72);
    c.scale.set(s, s * 0.7, s);
    c.position.set(j === 0 ? 0 : Math.cos(a) * r.copa * 0.6, r.alto - r.copa * 0.6 + (j === 0 ? 0 : -r.copa * 0.15), j === 0 ? 0 : Math.sin(a) * r.copa * 0.6);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

/** Where a hen roosts on an oak's low branch (world m). */
function percha(i: number): THREE.Vector3 {
  const r = ROBLES[i % ROBLES.length]!;
  const a = Math.atan2(NIDO.x - r.x, NIDO.z - r.z);
  const d = 5 + (Math.floor(i / ROBLES.length) * 6) % (r.copa * 0.9);
  return new THREE.Vector3(r.x + Math.sin(a) * d, r.rama + 1.4, r.z + Math.cos(a) * d);
}

export class CerdoVivos {
  readonly g = new THREE.Group();
  private readonly embrion = new FiguraMorfologica(CERDO);
  private readonly piel: Record<string, THREE.MeshStandardMaterial> = {};
  private readonly saco: THREE.Mesh;
  private readonly blasto: THREE.Mesh;
  private readonly vivos = new Map<number, Vivo>();
  private readonly gallinas: { fig: FiguraMorfologica; at: THREE.Vector3; yaw: number }[] = [];
  private readonly cam = new THREE.Vector3();
  private readonly caja = new THREE.Box3();
  private readonly tmp = new THREE.Vector3();

  constructor(parent: THREE.Object3D) {
    this.g.name = "robledal-del-cerdo";
    parent.add(this.g);
    // The forest floor of leaf litter, the nest (a bed of grass in a ring of branches) and the wallow beside it.
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(NIDO.r + 34, 48), mat(0x6a5a3a));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.set(NIDO.x, 0.06, NIDO.z);
    suelo.receiveShadow = true;
    this.g.add(suelo);
    const cama = new THREE.Mesh(new THREE.CylinderGeometry(NIDO.r * 0.9, NIDO.r * 0.95, 1.6, 40), mat(0xc8b070));
    cama.position.set(NIDO.x, 0.8, NIDO.z);
    cama.receiveShadow = true;
    this.g.add(cama);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(NIDO.r * 0.92, 3.2, 8, 40), mat(0x7a5a38));
    borde.rotation.x = Math.PI / 2;
    borde.position.set(NIDO.x, 2, NIDO.z);
    this.g.add(borde);
    const rama = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const b = new THREE.Mesh(rama, mat(i % 2 ? 0x6a4a2c : 0x8a6a40));
      b.scale.set(1.2, 1.2, 9 + (i % 4) * 2);
      b.position.set(NIDO.x + Math.cos(a) * NIDO.r * 0.92, 3 + (i % 3) * 0.8, NIDO.z + Math.sin(a) * NIDO.r * 0.92);
      b.rotation.set(0.2 * ((i % 3) - 1), -a + 0.5, 0);
      this.g.add(b);
    }
    const barro = new THREE.Mesh(new THREE.CircleGeometry(BARRO.r, 28), mat(0x4e3a28, { roughness: 0.35 }));
    barro.rotation.x = -Math.PI / 2;
    barro.position.set(BARRO.x, 0.09, BARRO.z);
    this.g.add(barro);
    ROBLES.forEach((r, i) => this.g.add(roble(r, i)));

    // D80: the embryo in its sac, hanging in the water globe's middle (where the octopus egg hung, GLOBE.huevo). A faint
    // glow of its own, so its stages are seen in the globe's dark water from its edge.
    this.saco = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0xe8d8d0, emissive: 0x5a3a36, transparent: true, opacity: 0.32, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }));
    this.saco.scale.set(SACO.ancho / 2, SACO.ancho / 2.4, SACO.largo / 2);
    this.saco.position.set(GLOBE.huevo.x, GLOBE.huevo.y, GLOBE.huevo.z);
    this.blasto = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(0xf0c8c0, { transparent: true, opacity: 0.8 }));
    this.blasto.position.copy(this.saco.position);
    for (const k of Object.keys(CERDO.paleta)) this.piel[k] = this.embrion.materialPropio(k, { transparent: true });
    this.g.add(this.saco, this.blasto, this.embrion.root);

    for (let i = 0; i < GALLINAS; i++) {
      const fig = new FiguraMorfologica(GALLINA, { escala: GALLINA_M / GALLINA_L });
      const r = ROBLES[i % ROBLES.length]!;
      const at = new THREE.Vector3(r.x, 0, r.z);
      this.g.add(fig.root);
      this.gallinas.push({ fig, at, yaw: 0 });
    }
  }

  /** The embryo and newborn's figure (the camera of its birth's cinematic follows it). */
  get embrionFig(): THREE.Object3D {
    return this.embrion.root;
  }
  /** Where a pig is now (world m), for the HUD and the teaching button. */
  donde(n: number): THREE.Vector3 | undefined {
    return this.vivos.get(n)?.at;
  }
  /** Its length now (m). */
  largo(n: number): number {
    return this.vivos.get(n)?.largo ?? 0;
  }
  /** Where the hens are (world m). */
  get gallinasEn(): readonly THREE.Vector3[] {
    return this.gallinas.map((q) => q.at);
  }

  update(dt: number, t: number, k: number, pigs: readonly CerdoMiembro[], hour: number, ahora: number, camera: THREE.Camera, teaching?: { n: number; leccion: LeccionCerdo }): void {
    camera.getWorldPosition(this.cam);
    const cerca = (p: THREE.Vector3) => p.distanceTo(this.cam) < LEJOS;
    this.embrionEn(k, t);
    // The pigs: one figure each, made on birth, gone at death.
    for (const [n, v] of this.vivos) if (!pigs.some((p) => p.n === n)) (v.fig.dispose(), this.vivos.delete(n));
    pigs.forEach((p, sitio) => {
      let v = this.vivos.get(p.n);
      if (!v) {
        const fig = new FiguraMorfologica(CERDO);
        this.g.add(fig.root);
        // It takes over from the newborn where that one reached the sea, under the globe's nozzle (D80), and swims ashore.
        v = { fig, at: new THREE.Vector3(GLOBE.x, 0, GLOBE.z), yaw: 0, largo: RECIEN_NACIDO_M };
        this.vivos.set(p.n, v);
      }
      v.largo = largoM(p, ahora);
      v.fig.root.scale.setScalar(v.largo);
      const meta: P2 = dondeCerdo(p, LECCIONES_CERDO, hour, PUNTOS, sitio);
      const dx = meta.x - v.at.x;
      const dz = meta.z - v.at.z;
      const d = Math.hypot(dx, dz);
      const vel = 1.2 * Math.sqrt(v.largo) * (d > 200 ? 2 : 1);
      const anda = d > v.largo * 0.15;
      if (anda) {
        const s = Math.min(d, vel * dt);
        v.at.x += (dx / d) * s;
        v.at.z += (dz / d) * s;
        const quiere = Math.atan2(dx, dz);
        v.yaw += Math.atan2(Math.sin(quiere - v.yaw), Math.cos(quiere - v.yaw)) * Math.min(1, dt * 1.5);
      }
      // Over water (between the island and the south one) it swims, its back above the surface: pigs swim well.
      v.at.y = onLand(v.at.x, v.at.z) ? 0 : -v.largo * 0.32;
      v.fig.root.position.copy(v.at);
      v.fig.root.rotation.y = v.yaw;
      if (!cerca(v.at)) return;
      const tr = tramoCerdo(p, LECCIONES_CERDO, hour).que;
      const ens = teaching?.n === p.n ? teaching.leccion.muestra : undefined;
      const a: Accion = anda ? (d > 200 ? "correr" : "andar") : ens === "voz" ? "alerta" : ens === "hocico" ? "excavar" : ens === "andar" ? "andar" : tr === "dormir" ? "dormir" : tr === "barro" ? "tumbado" : tr === "arar" || tr === "buscar" ? "excavar" : tr === "gallinas" ? "alerta" : "calma";
      v.fig.aplicar(poseAccion(CERDO, a, t + p.n));
    });
    this.gallinasEn_(dt, t, hour, cerca);
  }

  private embrionEn(k: number, t: number): void {
    const p = cerdoAt(k);
    const gone = k >= 1.1;
    this.saco.visible = p.saco > 0.01 && !gone;
    (this.saco.material as THREE.MeshStandardMaterial).opacity = 0.32 * p.saco;
    // The early conceptus: a ball that stretches into a thread (days 11–12), then gives way to the body.
    this.blasto.visible = p.blasto > 0.005 && !gone;
    const b = p.blasto * SACO.ancho;
    this.blasto.scale.set(b / Math.sqrt(p.hilo), b / Math.sqrt(p.hilo), b * p.hilo * 0.5);
    const fig = this.embrion;
    fig.root.visible = p.largo > 0 && !gone;
    if (!fig.root.visible) return;
    const largo = p.largo * RECIEN_NACIDO_M;
    fig.root.scale.setScalar(largo);
    // Pale and see-through as an embryo, its pink skin as it grows (palido 1 … 0).
    for (const [key, m] of Object.entries(this.piel)) {
      m.color.set(0xf4e4e0).lerp(new THREE.Color(CERDO.paleta[key] ?? 0xffffff), 1 - p.palido);
      m.opacity = 1 - p.palido * 0.35;
    }
    // Curled in the sac, lying on its side; born (D80), it swims down the globe's nozzle, on its axis, to the sea's
    // surface under it (its back out of the water), and from there ashore (update).
    const mar = -largo * 0.32;
    const y = p.curl > 0.5 ? this.saco.position.y - largo * 0.25 : this.saco.position.y + (mar - this.saco.position.y) * p.sale;
    fig.root.position.set(GLOBE.huevo.x, y, GLOBE.huevo.z);
    // Head down while it dives along the nozzle, level again at the surface.
    fig.root.rotation.set(p.curl > 0.5 ? 0 : (Math.PI / 2.4) * Math.sin(Math.PI * Math.min(1, p.sale * 1.1)), 0, p.curl > 0.5 ? Math.PI / 2 : 0);
    const a: Accion | GestoId = p.curl > 0.5 ? "dormir" : p.sale > 0 ? "andar" : "alerta";
    fig.aplicar(poseAccion(CERDO, a, t));
    if (p.curl > 0.5) {
      // Curled in the sac: its whole posed body, centred in it, and never out of it (a little room to spare).
      fig.root.updateMatrixWorld(true);
      const caja = this.caja.setFromObject(fig.root);
      const tam = caja.getSize(this.tmp);
      const cabe = Math.min(1, (SACO.largo * 0.8) / Math.max(tam.x, tam.z), (SACO.ancho * 0.75) / tam.y);
      if (cabe < 1) fig.root.scale.multiplyScalar(cabe);
      fig.root.updateMatrixWorld(true);
      const c = this.caja.setFromObject(fig.root).getCenter(this.tmp);
      fig.root.position.add(this.saco.position).sub(c);
    }
  }

  private gallinasEn_(dt: number, t: number, hour: number, cerca: (p: THREE.Vector3) => boolean): void {
    // Up to roost at dusk (19:00–19:30), down at dawn (6:00–6:30); by day they forage round their oak towards the nest.
    const noche = hour >= 19.5 || hour < 6;
    const sube = hour >= 19 && hour < 19.5;
    const baja = hour >= 6 && hour < 6.5;
    this.gallinas.forEach((h, i) => {
      const r = ROBLES[i % ROBLES.length]!;
      let meta: THREE.Vector3;
      let a: Accion = "calma";
      if (noche || sube || baja) {
        const arriba = percha(i);
        const f = noche ? 1 : sube ? (hour - 19) * 2 : 1 - (hour - 6) * 2;
        meta = new THREE.Vector3(arriba.x, arriba.y * f, arriba.z);
        a = noche ? "dormir" : "volar";
        h.at.lerp(meta, Math.min(1, dt * 2));
      } else {
        // A slow loop on the leaf litter round its oak, outside the nest, pausing to scratch and peck (real: Nicol 2015).
        const fase = t * 0.03 + i * 1.7;
        const cx = r.x + (NIDO.x - r.x) * 0.12;
        const cz = r.z + (NIDO.z - r.z) * 0.12;
        meta = new THREE.Vector3(cx + Math.cos(fase) * 10, 0, cz + Math.sin(fase * 1.3) * 10);
        const dx = meta.x - h.at.x;
        const dz = meta.z - h.at.z;
        const d = Math.hypot(dx, dz);
        h.at.y = Math.max(0, h.at.y - dt * 20);
        if (d > 0.5) {
          const s = Math.min(d, dt * 3);
          h.at.x += (dx / d) * s;
          h.at.z += (dz / d) * s;
          h.yaw = Math.atan2(dx, dz);
        }
        const ciclo = (t * 0.25 + i * 0.37) % 3;
        a = ciclo < 1 ? "andar" : ciclo < 2 ? "excavar" : "comer";
      }
      h.fig.root.position.copy(h.at);
      h.fig.root.rotation.y = h.yaw;
      if (cerca(h.at)) h.fig.aplicar(poseAccion(GALLINA, a, t + i));
    });
  }
}

