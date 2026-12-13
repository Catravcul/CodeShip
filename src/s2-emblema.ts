import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { lugaresS2 } from "@modules/aerial-sanctuary/data/emblema-s2";
import { compuerta, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import { obstaculosVuelo } from "@modules/aerial-sanctuary/data/montana";
import { ESFERA } from "@modules/aerial-sanctuary/data/esfera";
import { caminoDeVuelo, largo } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { CICLO_LIMULO, avanzaLimulo, limuloEn, repasoLimulo, type EtapaLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { enRonda, tramoKraken, VEL_KRAKEN, type TareaKraken } from "@modules/aerial-sanctuary/domain/kraken";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import { ritmoCine } from "@modules/cinematicas/domain/orbita";
import { REPASO_LIMULO_TOTAL_S } from "@modules/cinematicas/data/cinematicas";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { Cine } from "./ui/cinematica";

type P3 = { x: number; y: number; z: number };

/**
 * THE 2'S EMBLEM AND PROTECTOR IN THE SHIP (D129, D130, T101; docs/design/emblemas-y-protectores.md), wired with a few
 * lines into aerial-sanctuary.ts (level 2 only). The horseshoe crab grows in the black hole's clean middle, seen through
 * its veil (domain/limulo.ts: the egg among its clutch, the embryo in its capsule, the trilobite larva and its molts),
 * at the emblems' common scale; when the next molt would not fit it swims out, round the floors, to the top hatch (to
 * the trench's floor: src/fondo-hadal.ts draws the adult). Its cinematic (as the pig's, D104): the review of its phases,
 * then its way out; it plays when she first enters the black hole and when one swims out. The kraken (domain/kraken.ts)
 * guards the cradle, patrols the ship and lies in ambush by night. Its human form lives with the maestros (s3-biome.ts).
 */
export class S2Emblema {
  readonly root = new THREE.Group();
  /** The cradle's clock (domain/limulo.ts): starts with an egg. */
  k = 0;
  private readonly S = lugaresS2();
  private readonly crab: FiguraMorfologica;
  private readonly crabTelson?: THREE.Object3D;
  private readonly huevo: THREE.Mesh;
  private readonly puesta: THREE.InstancedMesh;
  private readonly capsula: THREE.Mesh;
  private readonly luz: THREE.PointLight;
  private readonly kraken: FiguraMorfologica;
  private readonly krakenG = new THREE.Group();
  private readonly krakenPos = new THREE.Vector3();
  private krakenYaw = 0;
  private krakenQue: TareaKraken = "guarda";
  private readonly salida: readonly P3[];
  private readonly salidaLargo: number;
  private readonly tag: HTMLElement;
  private visto = false;
  private repasoT = -1;
  private readonly foco = new THREE.Vector3();
  private t = 0;
  cineLibre: () => boolean = () => true;
  /** The last frame's state (the live checks). */
  last: { etapa?: string; largo: number; sale?: number; kraken: TareaKraken; krakenAt: P3; crabAt: P3 } = { largo: 0, kraken: "guarda", krakenAt: { x: 0, y: 0, z: 0 }, crabAt: { x: 0, y: 0, z: 0 } };

  constructor(parent: THREE.Object3D, ui: HTMLElement, L: S3Layout) {
    this.root.name = "emblema-s2";
    const C = this.S.cuna.c;
    const lim = morfologia("limulus")!;
    this.crab = new FiguraMorfologica(lim);
    this.crabTelson = this.crab.nodo("telson");
    this.root.add(this.crab.root);
    // The egg (real: green, ~2 mm) and its clutch round it on the cradle's floor (real: ~4 000 a clutch; ours: a few).
    const verde = new THREE.MeshStandardMaterial({ color: 0x7a9a3a, roughness: 0.5, emissive: 0x18240a });
    this.huevo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), verde);
    this.root.add(this.huevo);
    const N = 36;
    this.puesta = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), verde, N);
    const m = new THREE.Matrix4();
    const d = ESCALA_EMBLEMA * 0.002;
    for (let i = 0; i < N; i++) {
      const a = i * 2.399963;
      const r = d * 1.1 * Math.sqrt(i + 1);
      m.compose(new THREE.Vector3(C.x + Math.cos(a) * r, C.y - d * 0.6 - (i % 3) * d * 0.4, C.z + Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(d, d, d));
      this.puesta.setMatrixAt(i, m);
    }
    this.root.add(this.puesta);
    // The embryo's capsule: clear, swollen (real: «a transparent spherical capsule»).
    this.capsula = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshStandardMaterial({ color: 0xd8f0e8, roughness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }));
    this.root.add(this.capsula);
    // A soft light inside, so its phases are clearly seen through the veil (ours, D126).
    this.luz = new THREE.PointLight(0xbfe4ff, 3, 260, 1.2);
    this.luz.position.set(C.x, C.y + 40, C.z - 30);
    this.root.add(this.luz);
    // Its way out: round the floors' bubbles to the top hatch (data/compuertas.ts), 40 m in from it.
    const c = compuerta("compuerta-arriba");
    const fin = c ? dondeCompuerta({ ...ESFERA.centre, r: ESFERA.r }, c, 40) : { x: C.x, y: ESFERA.centre.y + ESFERA.r - 40, z: C.z };
    this.salida = caminoDeVuelo({ x: C.x, y: C.y, z: C.z }, { x: fin.x, y: fin.y, z: fin.z }, obstaculosVuelo(L).filter((b) => b.id !== "agujero-negro"), L.hollow.recinto);
    this.salidaLargo = largo(this.salida);
    // The kraken: the colossal squid's body (the library's cephalopod swims level: its mantle behind, its arms ahead).
    this.kraken = new FiguraMorfologica(morfologia("kraken")!);
    this.kraken.root.scale.setScalar(this.S.kraken.manto);
    this.krakenG.add(this.kraken.root);
    this.krakenG.name = "kraken";
    this.root.add(this.krakenG);
    const p0 = enRonda(this.S.rondaCuna, 0);
    this.krakenPos.set(p0.x, p0.y, p0.z);
    this.krakenYaw = p0.yaw;
    parent.add(this.root);
    this.tag = document.createElement("div");
    this.tag.className = "s3-pupa-etapa hud-aviso hidden";
    this.tag.setAttribute("role", "status");
    ui.appendChild(this.tag);
  }

  /** Test hook: the crab about to swim out (its cinematic from its review). */
  verNacimiento(): void {
    this.k = 1 - 1e-6;
    this.cine();
  }

  private get repasando(): boolean {
    return this.repasoT >= 0 && this.repasoT < REPASO_LIMULO_TOTAL_S;
  }

  private cine(): void {
    if (!this.cineLibre()) return;
    const self = this;
    const ok = Cine.reproducir({
      id: "limulo-nace",
      get radioM() {
        if (self.repasando) return Math.max(3, repasoLimulo(self.repasoT, self.S.cuna.r).etapa.real * ESCALA_EMBLEMA * 1.6);
        return Math.max(20, self.last.largo * 1.2);
      },
      foco: () => (this.repasando ? this.foco.set(this.S.cuna.c.x, this.S.cuna.c.y, this.S.cuna.c.z) : this.foco.set(this.last.crabAt.x, this.last.crabAt.y, this.last.crabAt.z)),
      fin: () => !this.repasando && (this.k >= 1 + CICLO_LIMULO.sale || this.k < 1),
      alSaltar: () => {
        this.repasoT = Infinity;
        this.k = 1 + CICLO_LIMULO.sale + 1e-6;
      },
      alAcabar: () => {
        this.repasoT = -1;
      },
    });
    if (ok) {
      this.repasoT = 0;
      // Through the review it waits at the edge (it swims out after it).
      if (this.k >= 1) this.k = 1 - 1e-6;
    }
  }

  /** Each frame: its clock, the kraken and the label near them. */
  update(dt: number, hour: number, camera: THREE.Camera, body: P3): void {
    this.t += dt;
    const S = this.S;
    const C = S.cuna.c;
    const before = this.k;
    if (this.repasando) {
      this.repasoT += dt;
    } else {
      this.k = avanzaLimulo(this.k, dt);
      if (Cine.activa("limulo-nace") && this.k >= 1 && this.k < 1 + CICLO_LIMULO.sale && dt > 0) this.k = Math.min(1 + CICLO_LIMULO.sale, before + ritmoCine(1 + CICLO_LIMULO.sale - before, Cine.quedanS - 1, (this.k - before) / dt) * dt);
    }
    // Its cinematic: when one swims out, and the first time she enters the black hole.
    const dentro = Math.hypot(body.x - C.x, body.y - C.y, body.z - C.z) < S.cuna.r + 20;
    if (!Cine.activa() && ((before < 1 && this.k >= 1) || (dentro && !this.visto))) {
      this.visto = this.visto || dentro;
      this.cine();
    }
    const ahora = this.repasando ? (() => {
      const r = repasoLimulo(this.repasoT, S.cuna.r);
      return { etapa: r.etapa, largo: r.etapa.real * ESCALA_EMBLEMA, sale: undefined as number | undefined, label: r.etapa.label, vacia: false, u: (this.repasoT % 2.5) / 2.5 };
    })() : limuloEn(this.k, S.cuna.r);
    this.pinta(ahora.etapa, ahora.largo, ahora.sale, ahora.u);
    // The kraken: guards the cradle while a crab grows in it, patrols by day, waits by night.
    const cuna = !ahora.vacia && ahora.sale === undefined;
    const tr = tramoKraken(hour, cuna);
    this.krakenQue = tr.que;
    this.mueveKraken(dt, tr.que);
    const tt = this.t;
    this.kraken.aplicar(pose(this.kraken.m, tr.que === "acecha" ? "calma" : "nadar", tt, 0.5));
    this.krakenG.position.copy(this.krakenPos);
    this.krakenG.rotation.y = this.krakenYaw;
    this.last = { ...(ahora.etapa ? { etapa: ahora.etapa.id } : {}), largo: ahora.largo, ...(ahora.sale !== undefined ? { sale: ahora.sale } : {}), kraken: tr.que, krakenAt: { x: this.krakenPos.x, y: this.krakenPos.y, z: this.krakenPos.z }, crabAt: { x: this.crab.root.position.x, y: this.crab.root.position.y, z: this.crab.root.position.z } };
    // The label: by the cradle, its phase; by the kraken, what it does.
    const cam = camera.position;
    const cerca = Math.hypot(cam.x - C.x, cam.y - C.y, cam.z - C.z) < AGUJERO + 120;
    const kd = cam.distanceTo(this.krakenPos);
    const text = cerca ? `El emblema, el cangrejo herradura · ${ahora.label}` : kd < S.kraken.total * 1.2 ? `El kraken, protector del santuario · ${tr.label}` : "";
    if (this.tag.textContent !== text) this.tag.textContent = text;
    this.tag.classList.toggle("hidden", !text);
  }

  /** The crab at its stage: the egg, the capsule with the embryo, the larva without its long tail, the juveniles. */
  private pinta(e: EtapaLimulo | undefined, L: number, sale: number | undefined, u: number): void {
    const C = this.S.cuna.c;
    const fase = e?.fase;
    this.huevo.visible = fase === "huevo";
    this.puesta.visible = fase === "huevo" || fase === "embrion";
    this.capsula.visible = fase === "embrion";
    this.crab.root.visible = !!e && fase !== "huevo";
    if (!e) return;
    if (fase === "huevo") {
      this.huevo.position.set(C.x, C.y, C.z);
      this.huevo.scale.setScalar(L);
      return;
    }
    if (fase === "embrion") {
      this.capsula.position.set(C.x, C.y, C.z);
      this.capsula.scale.setScalar(L);
      // The embryo inside, curled small (ours: 0,6 of the capsule, growing through its stage).
      this.crab.root.scale.setScalar(L * (0.45 + 0.15 * u));
      this.crab.root.position.set(C.x, C.y - L * 0.15, C.z);
      this.crab.aplicar(pose(this.crab.m, "calma", this.t));
      if (this.crabTelson) this.crabTelson.scale.setScalar(0.25);
      return;
    }
    if (this.crabTelson) this.crabTelson.scale.setScalar(fase === "larva" ? 0.15 : 1);
    this.crab.root.scale.setScalar(L);
    let p: P3 = { x: C.x, y: C.y - L * 0.1, z: C.z };
    let yaw = this.t * 0.05;
    if (sale !== undefined && this.salidaLargo > 0) {
      const q = this.enSalida(sale);
      p = q.p;
      yaw = q.yaw;
    }
    this.crab.root.position.set(p.x, p.y, p.z);
    this.crab.root.rotation.y = yaw;
    // The larva and the young swim upside down beating their book gills (real: Wikipedia); then it walks.
    this.crab.root.rotation.z = fase === "larva" || sale !== undefined ? Math.PI : 0;
    this.crab.aplicar(pose(this.crab.m, sale !== undefined || fase === "larva" ? "nadar" : "andar", this.t, 0.6));
    if (sale !== undefined && sale >= 0.999) this.crab.root.visible = false;
  }

  private enSalida(s: number): { p: P3; yaw: number } {
    let d = Math.max(0, Math.min(1, s)) * this.salidaLargo;
    const w = this.salida;
    for (let i = 1; i < w.length; i++) {
      const a = w[i - 1]!;
      const b = w[i]!;
      const l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      if (d <= l || i === w.length - 1) {
        const f = l > 0 ? Math.min(1, d / l) : 0;
        return { p: { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }, yaw: Math.atan2(b.x - a.x, b.z - a.z) };
      }
      d -= l;
    }
    return { p: w[w.length - 1]!, yaw: 0 };
  }

  private mueveKraken(dt: number, que: TareaKraken): void {
    const S = this.S;
    // On a ring it goes on from where it is round the ring's axis (never across it, nor into the cradle); by night, to its place.
    const R = que === "guarda" ? S.rondaCuna : S.rondaNave;
    const a = Math.atan2(this.krakenPos.z - R.c.z, this.krakenPos.x - R.c.x);
    const meta = que === "acecha" ? S.acecho : enRonda(R, dt, a);
    const dx = meta.x - this.krakenPos.x;
    const dy = meta.y - this.krakenPos.y;
    const dz = meta.z - this.krakenPos.z;
    const d = Math.hypot(dx, dy, dz);
    const paso = 4 * VEL_KRAKEN * dt;
    let yaw = meta.yaw;
    if (d > Math.max(paso, 1)) {
      this.krakenPos.x += (dx / d) * paso;
      this.krakenPos.y += (dy / d) * paso;
      this.krakenPos.z += (dz / d) * paso;
      if (d > 30) yaw = Math.atan2(dx, dz);
    } else this.krakenPos.set(meta.x, meta.y, meta.z);
    const dyaw = Math.atan2(Math.sin(yaw - this.krakenYaw), Math.cos(yaw - this.krakenYaw));
    this.krakenYaw += dyaw * Math.min(1, dt * 0.8);
  }

  /** The kraken's task now (the live checks). */
  get krakenHace(): TareaKraken {
    return this.krakenQue;
  }
}

/** How far from the black hole's middle its label shows (its reach). */
const AGUJERO = 163;
