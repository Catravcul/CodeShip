import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { lugaresS2 } from "@modules/aerial-sanctuary/data/emblema-s2";
import { compuerta, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import { ESFERA } from "@modules/aerial-sanctuary/data/esfera";
import { largo } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { CICLO_LIMULO, avanzaLimulo, limuloEn, repasoLimulo, type EtapaLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { alturasKraken, giroKraken, salidaCangrejo, tramoKraken, type TareaKraken } from "@modules/aerial-sanctuary/domain/kraken";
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
 * then its way out; it plays when she first enters the black hole and when one swims out. The kraken (domain/kraken.ts,
 * T103: the legend's, as long as the anaconda) lies with its back against the roof under the top hatch and its ten arms
 * laid down the upper wall (each piece aimed at its joint from krakenEnNave); it watches while a crab grows, lets it by
 * when it swims out (the crab's way: between two arms and over its back), turns slowly round the hatch by day and lies
 * still by night. Its human form lives with the maestros (s3-biome.ts).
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
  private krakenYaw: number;
  private krakenQue: TareaKraken = "guarda";
  private salida: readonly P3[] = [];
  private salidaLargo = 0;
  private readonly salidaFin: P3;
  private readonly tag: HTMLElement;
  private visto = false;
  private repasoT = -1;
  private readonly foco = new THREE.Vector3();
  private t = 0;
  cineLibre: () => boolean = () => true;
  /** The last frame's state (the live checks). */
  last: { etapa?: string; largo: number; sale?: number; kraken: TareaKraken; krakenAt: P3; crabAt: P3 } = { largo: 0, kraken: "guarda", krakenAt: { x: 0, y: 0, z: 0 }, crabAt: { x: 0, y: 0, z: 0 } };

  constructor(parent: THREE.Object3D, ui: HTMLElement, _L: S3Layout) {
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
    // Its way out (T103): past the kraken, between two arms and over its back, to the top hatch (data/compuertas.ts),
    // 40 m in from it; worked out when it starts (the kraken stays still while it goes: domain/kraken.ts).
    const c = compuerta("compuerta-arriba");
    const fin = c ? dondeCompuerta({ ...ESFERA.centre, r: ESFERA.r }, c, 40) : { x: C.x, y: ESFERA.centre.y + ESFERA.r - 40, z: C.z };
    this.salidaFin = { x: fin.x, y: fin.y, z: fin.z };
    // The kraken (T103): its body from the morphology library at the legend's size, its arms laid along the wall.
    this.krakenYaw = this.S.yawKraken;
    this.kraken = new FiguraMorfologica(morfologia("kraken")!);
    this.kraken.root.scale.setScalar(this.S.escalaKraken);
    this.kraken.root.position.set(0, alturasKraken(this.S.esfera.r).lomoY, 0);
    // Its head (+z) to azimuth yawKraken (from +x towards +z): rotation.y = π/2 − yaw.
    this.kraken.root.rotation.y = Math.PI / 2 - this.S.yawKraken;
    this.krakenG.add(this.kraken.root);
    this.krakenG.name = "kraken";
    this.tiendeBrazos();
    this.krakenG.position.set(this.S.esfera.x, this.S.esfera.y, this.S.esfera.z);
    this.root.add(this.krakenG);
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
    // The kraken: watches while a crab grows in the cradle, lets it by as it swims out, turns round the hatch by day
    // (all of it, round the sphere's axis: what it reaches stays the same), still by night.
    const cuna = !ahora.vacia && ahora.sale === undefined;
    const tr = tramoKraken(hour, cuna, ahora.sale !== undefined);
    this.krakenQue = tr.que;
    if (tr.que === "ronda") this.krakenYaw += giroKraken(dt, S.esfera);
    // Rotating by −Δ about +y adds Δ to an azimuth measured from +x towards +z.
    this.krakenG.rotation.y = -(this.krakenYaw - S.yawKraken);
    const lomo = { x: S.esfera.x, y: S.esfera.y + alturasKraken(S.esfera.r).lomoY, z: S.esfera.z };
    this.last = { ...(ahora.etapa ? { etapa: ahora.etapa.id } : {}), largo: ahora.largo, ...(ahora.sale !== undefined ? { sale: ahora.sale } : {}), kraken: tr.que, krakenAt: lomo, crabAt: { x: this.crab.root.position.x, y: this.crab.root.position.y, z: this.crab.root.position.z } };
    // The label: by the cradle, its phase; by the kraken, what it does.
    const cam = camera.position;
    const cerca = Math.hypot(cam.x - C.x, cam.y - C.y, cam.z - C.z) < AGUJERO + 120;
    // In the upper half, under it or among its arms.
    const arriba = cam.y - S.esfera.y > 150 && Math.hypot(cam.x - S.esfera.x, cam.y - S.esfera.y, cam.z - S.esfera.z) < S.esfera.r;
    const text = cerca ? `El emblema, el cangrejo herradura · ${ahora.label}` : arriba ? `El kraken, protector del santuario · ${tr.label}` : "";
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
    if (sale === undefined) this.salida = [];
    else if (!this.salida.length) {
      this.salida = salidaCangrejo(this.S.esfera, this.krakenYaw, { x: C.x, y: C.y, z: C.z }, this.salidaFin);
      this.salidaLargo = largo(this.salida);
    }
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

  /**
   * Lays its arms along the wall (T103): each piece's node turned so its block (hanging along its −y) points from where its
   * joint is to the next joint of domain/kraken.ts krakenEnNave (at its first heading; the group then turns as a whole).
   */
  private tiendeBrazos(): void {
    const K = this.S.kraken;
    const E = this.S.esfera;
    const abajo = new THREE.Vector3(0, -1, 0);
    const j = new THREE.Vector3();
    const d = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const qp = new THREE.Quaternion();
    this.krakenG.updateMatrixWorld(true);
    K.brazos.forEach((b, k) => {
      for (let i = 0; i + 1 < b.length; i++) {
        const n = this.kraken.nodo(`brazo-${k}-${i}`);
        if (!n?.parent) continue;
        n.getWorldPosition(j);
        const t = b[i + 1]!;
        d.set(t.x - E.x - j.x, t.y - E.y - j.y, t.z - E.z - j.z).normalize();
        q.setFromUnitVectors(abajo, d);
        n.parent.getWorldQuaternion(qp);
        n.quaternion.copy(qp.invert().multiply(q));
        n.updateMatrixWorld(true);
      }
    });
  }

  /** The kraken's task now (the live checks). */
  get krakenHace(): TareaKraken {
    return this.krakenQue;
  }
}

/** How far from the black hole's middle its label shows (its reach). */
const AGUJERO = 163;
