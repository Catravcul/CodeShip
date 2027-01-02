import { CortejoVista } from "./adapters/three/cortejo-vista";
import { cabezaDelKraken } from "@modules/insignias/application/cortejos";
import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { lugaresS2 } from "@modules/aerial-sanctuary/data/emblema-s2";
import { largo } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { ANCHO_LIMULO, CICLO_LIMULO, ETAPAS_LIMULO, REPASO_LIMULO_S, adultoLimulo, avanzaLimulo, limuloEn, repasoLimulo, type LimuloAhora, type LugarLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { TALLA_KRAKEN, VEL_KRAKEN, avanceKraken, bolasKraken, chorroKraken, esquivaKraken, fueraDeBolas, krakenEnRonda, tramoKraken, type BolaKraken, type KrakenEnNave, type RondaKraken, type TareaKraken } from "@modules/aerial-sanctuary/domain/kraken";
import { RONDA_KRAKEN, recepcionKraken, rondaKraken, type RecepcionKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import { libreDelSistemaSolar } from "@modules/aerial-sanctuary/data/centro-galactico";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { juntoAlKraken } from "@modules/fauna/application/guardias";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import { ritmoCine } from "@modules/cinematicas/domain/orbita";
import { REPASO_LIMULO_TOTAL_S } from "@modules/cinematicas/data/cinematicas";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { Cine } from "./ui/cinematica";
import { poderDeKraken } from "./adapters/three/poderes-guardianes";
import type { PoderVista } from "./adapters/three/poder-guardian";
import { KrakenS2 } from "./s2-kraken";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { caraDeFigura, type CaraExpresiva } from "./adapters/three/cara-expresiva";
import { ESCULTURA_LIMULO } from "@modules/fauna/data/morfologia/esculturas-limulo";

type P3 = { x: number; y: number; z: number };

/**
 * THE 2'S EMBLEM AND PROTECTOR IN THE SHIP (D129, D130, T101; D145, T111; docs/design/emblemas-y-protectores.md), wired
 * with a few lines into aerial-sanctuary.ts (level 2 only). The horseshoe crab is conceived in the black hole's clean
 * middle, its womb, and is seen through its veil going through its real prenatal stages at the emblems' common scale
 * (domain/limulo.ts: the green egg among its clutch, its cleavage, the germ disc and band, the chorion that splits, the
 * clear capsule that swells, the embryo turning in it). K1, K2 (Berón 2026-12-15 16:55): the kraken (domain/kraken.ts,
 * T115: a giant octopus of huge head, as long as the anaconda; drawn by s2-kraken.ts; D166), which swims its round
 * through the whole ship face first (D171), goes in its last lap before the hatching to the black hole and waits there
 * (data/ronda-kraken.ts recepcionKraken; the egg waits for it if it must): the trilobite larva swims out to it, its first
 * contact, and from then on goes with it (O16: at play ahead of its mantle, fauna/domain/guardia.ts alCostado), growing molt by molt, and stays in the
 * ship with it, grown (before: a nursery on the lower wall and, grown, out by the top hatch to the trench's floor).
 * While the next egg grows, the one before, grown, is still in its wake (licencia: one crab drawn). Its cinematic (as
 * the pig's, D104): the review of its prenatal stages, then its birth and its swim to the kraken; it plays when she
 * first enters the black hole and at each hatching. By night the kraken lies in wait, the crab still behind it. Its
 * human form, the first of its clutch, lives with the maestros (s3-biome.ts).
 */
export class S2Emblema {
  readonly root = new THREE.Group();
  /** The clock (domain/limulo.ts): starts with an egg. */
  k = 0;
  private readonly S = lugaresS2();
  private readonly crab: FiguraMorfologica;
  private readonly crabTelson?: THREE.Object3D;
  /** K2: the crab in the kraken's wake, from its first molt to the adult (and, while an egg grows, the one before). */
  private readonly conKraken: FiguraMorfologica;
  /** J1 (D170): its real shape, not its skeleton's blocks (esculturas-limulo.ts). */
  private readonly conKrakenCuerpo: CuerpoEsculpido;
  /** B8: the young, sculpted too (it swims upside down: its legs and book gills show). */
  private readonly crabCuerpo: CuerpoEsculpido;
  private readonly crabCara: CaraExpresiva;
  private readonly conKrakenCara: CaraExpresiva;
  /** K2: where the kraken receives the newborn (worked out a little after loading; until then no crab follows it). */
  private recep?: RecepcionKraken;
  private recibe?: "va" | "espera";
  /** The egg (the chorion, green), its cells, the germ disc and band, the split chorion, the yolk, the clear capsule. */
  private readonly huevo: THREE.Mesh;
  private readonly celulas: THREE.Mesh;
  private readonly disco: THREE.Mesh;
  private readonly banda: THREE.Group;
  private readonly corion: THREE.Group;
  private readonly vitelo: THREE.Mesh;
  private readonly capsula: THREE.Mesh;
  /** Its clutch round it, at its same stage (real: they develop together): green eggs, then clear capsules. */
  private readonly puesta: THREE.InstancedMesh;
  private readonly puestaClara: THREE.InstancedMesh;
  private readonly puestaSitios: THREE.Vector3[] = [];
  private readonly luz: THREE.PointLight;
  private readonly kraken: KrakenS2;
  private readonly poder: PoderVista;
  /** D166: its round through the whole ship and how far along it it is (m). */
  private readonly ronda: RondaKraken = rondaKraken();
  private krakenS: number = RONDA_KRAKEN.inicio;
  private readonly krakenCabeza = new THREE.Vector3();
  private krakenQue: TareaKraken = "guarda";
  private salida: readonly P3[] = [];
  private salidaLargo = 0;
  /** T120: the kraken's body now (world m), for those who keep out of it; worked out at most every `CADA_KRAKEN` s. */
  private krakenK?: KrakenEnNave;
  /** The ship's other five insignias, with the kraken (modules/insignias/application/cortejos.ts). */
  readonly cortejo = new CortejoVista("nave", 0.35);
  private krakenBolasK: BolaKraken[] = [];
  private krakenVivo = 0.35;
  private krakenDesde = -Infinity;
  private readonly tag: HTMLElement;
  private visto = false;
  private repasoT = -1;
  /** The review plays for a hatching (then it is born when it ends), or only to show its phases. */
  private alNacer = false;
  private readonly foco = new THREE.Vector3();
  private t = 0;
  cineLibre: () => boolean = () => true;
  /** The last frame's state (the live checks). */
  last: { etapa?: string; lugar: LugarLimulo; largo: number; sale?: number; kraken: TareaKraken; krakenAt: P3; crabAt: P3; conKraken?: P3; recibe?: "va" | "espera" } = { lugar: "vientre", largo: 0, kraken: "guarda", krakenAt: { x: 0, y: 0, z: 0 }, crabAt: { x: 0, y: 0, z: 0 } };

  constructor(parent: THREE.Object3D, ui: HTMLElement, _L: S3Layout) {
    this.root.name = "emblema-s2";
    const C = this.S.cuna.c;
    const lim = morfologia("limulus")!;
    this.crab = new FiguraMorfologica(lim);
    this.crabTelson = this.crab.nodo("telson");
    this.crabCuerpo = new CuerpoEsculpido(this.crab, ESCULTURA_LIMULO);
    this.root.add(this.crab.root, this.cortejo.root);
    this.conKraken = new FiguraMorfologica(lim);
    this.conKraken.root.name = "emblema-s2-con-kraken";
    this.conKraken.root.scale.setScalar(adultoLimulo());
    this.conKraken.root.visible = false;
    this.conKrakenCuerpo = new CuerpoEsculpido(this.conKraken, ESCULTURA_LIMULO);
    // O14: their faces (its eyes: no mouth on top; fauna/domain/expresion.ts).
    this.crabCara = caraDeFigura(this.crab, { largoM: adultoLimulo(), escultura: ESCULTURA_LIMULO, mallas: [this.crabCuerpo.root] });
    this.conKrakenCara = caraDeFigura(this.conKraken, { largoM: adultoLimulo(), escultura: ESCULTURA_LIMULO, mallas: [this.conKrakenCuerpo.root], semilla: 0.9 });
    this.root.add(this.conKraken.root);
    // The egg (real: green to yellow-green, ~2 mm, opaque with yolk under its chorion).
    const verde = new THREE.MeshStandardMaterial({ color: 0x8aa83a, roughness: 0.45, emissive: 0x1c280a });
    const clara = new THREE.MeshStandardMaterial({ color: 0xe4f4ee, roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false });
    const crema = new THREE.MeshStandardMaterial({ color: 0xf2ecd0, roughness: 0.6, emissive: 0x2a2618 });
    this.huevo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 20), verde);
    // Its cleavage (superficial, over the yolk): the same egg, faceted into cells (ours: an icosphere, flat-shaded).
    const ico = new THREE.IcosahedronGeometry(0.505, 2);
    this.celulas = new THREE.Mesh(ico, new THREE.MeshStandardMaterial({ color: 0x9ab84a, roughness: 0.5, flatShading: true, emissive: 0x1c280a }));
    // Its furrows between the cells, darker.
    this.celulas.add(new THREE.LineSegments(new THREE.EdgesGeometry(ico), new THREE.LineBasicMaterial({ color: 0x3a4a14 })));
    // The germ disc: a pale cap on its side towards the lookout (south, a little up).
    this.disco = new THREE.Mesh(new THREE.SphereGeometry(0.508, 24, 10, 0, Math.PI * 2, 0, 0.6), crema);
    // The germ band: a pale arc round the egg with its segments and limb buds.
    this.banda = new THREE.Group();
    // Its arc lies over the egg's face towards the lookout (from below to above, round its south side).
    const tg = new THREE.TorusGeometry(0.5, 0.07, 8, 40, Math.PI * 1.15);
    tg.rotateZ(-Math.PI * 0.575);
    const arco = new THREE.Mesh(tg, crema);
    arco.scale.set(1, 1, 0.6);
    this.banda.add(arco);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.575 + (i + 0.5) * ((Math.PI * 1.15) / 9);
      const yema = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), crema);
      yema.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0);
      this.banda.add(yema);
    }
    // The chorion split in two: two green half shells, opening (stage 17–18).
    this.corion = new THREE.Group();
    for (const lado of [0, 1]) {
      const g = new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, lado ? Math.PI / 2 + 0.25 : 0, Math.PI / 2 - 0.25);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x7a9a32, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x18240a }));
      m.name = lado ? "corion-abajo" : "corion-arriba";
      this.corion.add(m);
    }
    // The yolk the embryo lives on (it shrinks as it grows).
    this.vitelo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshStandardMaterial({ color: 0xc8c060, roughness: 0.6, transparent: true, opacity: 0.85 }));
    // The inner membrane: clear, swelling (real: «a transparent spherical capsule»).
    this.capsula = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 20), clara);
    this.root.add(this.huevo, this.celulas, this.disco, this.banda, this.corion, this.vitelo, this.capsula);
    // The clutch (real: ~4 000 a clutch; ours: a few round it, on the cradle's floor), at the same stage.
    const N = 28;
    this.puesta = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 9), verde, N);
    this.puestaClara = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 14, 10), clara, N);
    const paso = ESCALA_EMBLEMA * 0.0036 * 1.15;
    for (let i = 0; i < N; i++) {
      const a = i * 2.399963 + 1.2;
      const r = paso * 1.2 * Math.sqrt(i + 1.4);
      this.puestaSitios.push(new THREE.Vector3(C.x + Math.cos(a) * r, C.y - paso * 0.35 - (i % 3) * paso * 0.25, C.z + Math.sin(a) * r * 0.8 + paso * 0.9));
    }
    this.root.add(this.puesta, this.puestaClara);
    // A soft light inside, so its phases are clearly seen through the veil (ours, D126), and one by its nursery.
    this.luz = new THREE.PointLight(0xbfe4ff, 3, 120, 1.2);
    this.luz.position.set(C.x, C.y + 14, C.z - 10);
    this.root.add(this.luz);
    // The kraken (T115; D166): a giant octopus swimming its round through the whole ship (s2-kraken.ts, from domain/kraken.ts).
    this.kraken = new KrakenS2(this.ronda, this.krakenS);
    this.poder = poderDeKraken(this.kraken);
    this.root.add(this.kraken.root, this.poder.root);
    parent.add(this.root);
    // K2: where it receives the newborn and its young's wake along its round (~0,5 s), worked out a little after loading.
    setTimeout(() => (this.recep = recepcionKraken()), 4000);
    this.tag = document.createElement("div");
    this.tag.className = "s3-pupa-etapa hud-aviso hidden";
    this.tag.setAttribute("role", "status");
    ui.appendChild(this.tag);
  }

  /** Test hook: the embryo about to hatch (its cinematic from its review). */
  verNacimiento(): void {
    this.k = CICLO_LIMULO.nace - 1e-6;
    // K2: the kraken there to receive it.
    this.recep ??= recepcionKraken();
    this.krakenEn = this.recep.s;
    this.recibe = "espera";
    this.cine();
  }

  private get repasando(): boolean {
    return this.repasoT >= 0 && this.repasoT < REPASO_LIMULO_TOTAL_S;
  }

  private ahora(): LimuloAhora {
    return limuloEn(this.k, this.S.cuna.r);
  }

  private cine(): void {
    if (!this.cineLibre()) return;
    const self = this;
    const ok = Cine.reproducir({
      id: "limulo-nace",
      get radioM() {
        if (self.repasando) return Math.max(3, repasoLimulo(self.repasoT, self.S.cuna.r).etapa.real * ESCALA_EMBLEMA * 2.4);
        // T120: born, the larva (2,7 m) fills the frame as the stages did (before, ×4: small, ~40 m away; now 0,8: ~9 m).
        return Math.max(1, self.last.largo * 0.8);
      },
      foco: () => (this.repasando ? this.foco.set(this.S.cuna.c.x, this.S.cuna.c.y, this.S.cuna.c.z) : this.foco.set(this.last.crabAt.x, this.last.crabAt.y, this.last.crabAt.z)),
      fin: () => !this.repasando && !this.alNacer,
      alSaltar: () => {
        this.repasoT = Infinity;
        if (this.alNacer) this.k = CICLO_LIMULO.cria + 1e-6;
        this.alNacer = false;
      },
      alAcabar: () => {
        this.repasoT = -1;
        this.alNacer = false;
      },
    });
    if (ok) {
      this.repasoT = 0;
      // Through the review it waits about to hatch (it is born when it ends).
      this.alNacer = this.k >= CICLO_LIMULO.nace - 1e-3 && this.k < CICLO_LIMULO.cria;
      if (this.alNacer) this.k = CICLO_LIMULO.nace - 1e-6;
    }
  }

  /** Each frame: its clock, the kraken and the label near them. */
  update(dt: number, hour: number, camera: THREE.Camera, body: P3): void {
    this.t += dt;
    const S = this.S;
    const C = S.cuna.c;
    const before = this.k;
    const nace = CICLO_LIMULO.nace;
    const cria = CICLO_LIMULO.cria;
    if (this.repasando) {
      this.repasoT += dt;
      // The review over: it hatches now.
      if (!this.repasando && this.alNacer) this.k = nace + 1e-6;
    } else {
      if (this.alNacer && this.k >= cria) this.alNacer = false;
      this.k = avanzaLimulo(this.k, dt);
      // K2: it hatches only with the kraken by the black hole to receive it (until then it waits, about to hatch).
      if (before < nace && this.k >= nace && this.recibe !== "espera") this.k = nace - 1e-6;
      // While its cinematic shows its swim out, it reaches the kraken as the cinematic ends.
      if (Cine.activa("limulo-nace") && this.k >= nace && this.k < cria && dt > 0) this.k = Math.min(cria, before + ritmoCine(cria - before, Cine.quedanS - 1, (this.k - before) / dt) * dt);
    }
    // Its cinematic: at each hatching, and the first time she enters the black hole.
    const dentro = Math.hypot(body.x - C.x, body.y - C.y, body.z - C.z) < S.cuna.r + 20;
    if (!Cine.activa() && ((before < nace && this.k >= nace) || (dentro && !this.visto))) {
      this.visto = this.visto || dentro;
      this.cine();
    }
    const ahora: LimuloAhora = this.repasando
      ? (() => {
          const r = repasoLimulo(this.repasoT, S.cuna.r);
          return { etapa: r.etapa, lugar: "vientre" as const, i: r.i, largo: r.etapa.real * ESCALA_EMBLEMA, real: r.etapa.real, label: r.etapa.label, anterior: true, u: (this.repasoT % REPASO_LIMULO_S) / REPASO_LIMULO_S };
        })()
      : this.ahora();
    this.pinta(ahora);
    // The kraken (D166): swims its round through the whole ship by day and while an egg grows in the black hole; lies in
    // wait by night. K2: in its last lap before the hatching it goes on (day or night) to the black hole and waits there
    // until the newborn is with it.
    const real = this.ahora();
    const R = this.recep;
    const largoRonda = this.ronda.largo;
    if (!R || real.lugar === "con-kraken") this.recibe = undefined;
    else if (real.lugar === "nace") this.recibe = "espera";
    else if (this.recibe !== "espera") this.recibe = (CICLO_LIMULO.nace - this.k) * 60 * CICLO_LIMULO.minutos <= largoRonda / VEL_KRAKEN ? "va" : undefined;
    const tr = tramoKraken(hour, real.lugar === "vientre", this.recibe);
    this.krakenQue = tr.que;
    const chorro = tr.nada && chorroKraken(this.t);
    if (tr.nada) {
      const paso = avanceKraken(dt, this.t);
      const falta = R ? (((R.s - this.krakenS) % largoRonda) + largoRonda) % largoRonda : Infinity;
      if (this.recibe === "va" && falta <= paso) {
        this.krakenS = R!.s;
        this.recibe = "espera";
      } else this.krakenS = (this.krakenS + paso) % largoRonda;
    }
    this.kraken.update(dt, this.t, this.krakenS, tr.que, tr.vivo, chorro, camera.position);
    this.poder.acompana(this.t, dt, tr.que === "acecha");
    this.krakenVivo = tr.vivo;
    // K2: in its wake, the young one growing (or, while an egg grows, the one before, grown).
    const enEstela = ahora.lugar === "con-kraken" ? ahora.largo : ahora.anterior ? adultoLimulo() : 0;
    const apr = R && enEstela > 0 ? this.pintaConKraken(enEstela, tr.nada) : undefined;
    if (!apr) this.conKraken.root.visible = false;
    // Its other insignias, round its mantle, giving way to its arms and to the crab.
    const K = krakenEnRonda(this.ronda, this.krakenS, this.t, this.krakenVivo);
    this.cortejo.update(this.t, cabezaDelKraken(K), [...bolasKraken(K), ...(apr ? juntoAlKraken(K, enEstela) : [])]);
    const cab = this.kraken.cabezaEn(this.krakenCabeza);
    const lomo = { x: cab.x, y: cab.y, z: cab.z };
    const p = ahora.lugar === "con-kraken" && apr ? apr : this.crab.root.position;
    this.last = { ...(ahora.etapa ? { etapa: ahora.etapa.id } : {}), lugar: ahora.lugar, largo: ahora.largo, ...(ahora.sale !== undefined ? { sale: ahora.sale } : {}), kraken: tr.que, krakenAt: lomo, crabAt: ahora.lugar === "vientre" ? { x: C.x, y: C.y, z: C.z } : { x: p.x, y: p.y, z: p.z }, ...(apr ? { conKraken: apr } : {}), ...(this.recibe ? { recibe: this.recibe } : {}) };
    // The label: by the black hole or by the crab, its phase; by the kraken, what it does.
    const cam = camera.position;
    const cerca = Math.hypot(cam.x - C.x, cam.y - C.y, cam.z - C.z) < AGUJERO + 120;
    const junto = ahora.lugar === "nace" && Math.hypot(cam.x - p.x, cam.y - p.y, cam.z - p.z) < Math.max(150, ahora.largo * 3);
    const conEl = !!apr && Math.hypot(cam.x - apr.x, cam.y - apr.y, cam.z - apr.z) < Math.max(150, enEstela * 4);
    // In the upper half, under it or among its arms.
    const arriba = cam.y - S.esfera.y > 900 && Math.hypot(cam.x - S.esfera.x, cam.y - S.esfera.y, cam.z - S.esfera.z) < S.esfera.r;
    const estela = ahora.lugar === "con-kraken" ? ahora.label : `Adulto, el anterior de su puesta: sigue con el kraken, jugando delante de su manto, mientras se gesta otro en el agujero negro`;
    const text = conEl ? `El emblema, el cangrejo herradura · ${estela}` : cerca || junto ? `El emblema, el cangrejo herradura · ${ahora.label}` : arriba ? `El kraken, protector del santuario · ${tr.label}` : "";
    if (this.tag.textContent !== text) this.tag.textContent = text;
    this.tag.classList.toggle("hidden", !text);
  }

  /** Its look now: the prenatal stages in the black hole; born, the larva swimming to the kraken (K2; then `pintaConKraken`). */
  private pinta(a: LimuloAhora): void {
    const C = this.S.cuna.c;
    const e = a.etapa;
    const d = e?.dibujo;
    const L = a.largo;
    const u = a.u;
    if (a.lugar !== "nace") this.salida = [];
    const verdeEntero = d === "huevo" || d === "segmentacion" || d === "disco" || d === "banda";
    this.huevo.visible = d === "huevo" || d === "disco" || d === "banda";
    this.celulas.visible = d === "segmentacion";
    this.disco.visible = d === "disco";
    this.banda.visible = d === "banda";
    this.corion.visible = d === "corion";
    this.capsula.visible = d === "corion" || d === "capsula" || d === "eclosion";
    this.vitelo.visible = d === "corion" || d === "capsula" || d === "eclosion";
    this.luz.visible = a.lugar === "vientre" || a.lugar === "nace";
    // The clutch, at the same stage while there is an egg.
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const enCuna = a.lugar === "vientre";
    this.puesta.visible = enCuna && verdeEntero;
    this.puestaClara.visible = enCuna && !verdeEntero;
    if (enCuna) {
      const im = verdeEntero ? this.puesta : this.puestaClara;
      this.puestaSitios.forEach((p, i) => im.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(L, L, L))));
      im.instanceMatrix.needsUpdate = true;
    }
    for (const o of [this.huevo, this.celulas, this.disco, this.banda, this.corion, this.vitelo, this.capsula]) {
      o.position.set(C.x, C.y, C.z);
      o.scale.setScalar(L);
    }
    // The disc and the band face the lookout (south and a little up); the disc widens through its stage.
    this.disco.rotation.set(-Math.PI / 2 + 0.5, 0, 0);
    this.banda.rotation.set(0, Math.PI / 2, 0);
    this.crab.root.visible = !!e && (d === "corion" || d === "capsula" || d === "eclosion" || a.lugar === "nace");
    if (!e) return;
    if (d === "corion") {
      // The green chorion splits and its halves part; inside, the membrane and the yolk with the small embryo on it.
      const abre = 0.06 + 0.45 * u;
      this.corion.children[0]!.position.set(0, abre, 0);
      this.corion.children[1]!.position.set(0, -abre, 0);
      this.corion.scale.setScalar(ETAPAS_LIMULO[0]!.real * ESCALA_EMBLEMA * 1.04);
    }
    if (d === "corion" || d === "capsula" || d === "eclosion") {
      // The yolk, from most of the egg to a little ball; the embryo on it, from small to filling the capsule.
      const vit = d === "corion" ? 0.78 : d === "capsula" ? 0.55 - 0.15 * u : 0.3;
      this.vitelo.scale.setScalar(L * vit);
      this.vitelo.position.set(C.x, C.y - L * 0.05, C.z + L * 0.16);
      const emb = d === "corion" ? 0.42 : d === "capsula" ? 0.6 + 0.12 * u : 0.8;
      this.crab.root.scale.setScalar(L * emb);
      this.crab.root.position.set(C.x, C.y - L * 0.2, C.z - L * 0.12);
      this.crab.root.quaternion.identity();
      // Stage 21: it turns inside (real: «very active inside its covering»).
      this.crab.root.rotation.set(0, d === "eclosion" ? this.t * 0.9 : 0.4, 0);
      this.crab.aplicar(pose(this.crab.m, d === "eclosion" ? "nadar" : "calma", this.t, d === "eclosion" ? 1 : 0.3));
      this.crabCuerpo.update();
      this.crabCara.update(this.t, d === "eclosion" ? "alegria" : "calma");
      if (this.crabTelson) this.crabTelson.scale.setScalar(0.12);
      return;
    }
    if (e.prenatal) return;
    if (a.lugar !== "nace") return;
    // Born (K2): the larva, without its long tail, swims upside down straight out of the black hole to the kraken, who
    // waits by it (data/ronda-kraken.ts recepcionKraken), to its place in its wake.
    if (this.crabTelson) this.crabTelson.scale.setScalar(0.15);
    this.crab.root.scale.setScalar(L);
    if (!this.salida.length) {
      const R = (this.recep ??= recepcionKraken());
      this.salida = [{ x: C.x, y: C.y, z: C.z }, R.cria];
      this.salidaLargo = largo(this.salida);
    }
    const w = this.enSalida(a.sale ?? 0);
    this.crab.root.position.set(w.p.x, w.p.y, w.p.z);
    this.crab.root.quaternion.identity();
    this.crab.root.rotation.set(0, w.yaw, Math.PI);
    this.crab.aplicar(pose(this.crab.m, "nadar", this.t, 0.8));
    this.crabCuerpo.update();
    this.crabCara.update(this.t, "alegria");
  }

  /**
   * O16 (Berón 2026-12-16 21:41: «los emblemas deben estar CERCA»): the crab of `L` m at play ahead of the kraken's
   * mantle, by the kraken as the scene has it now (going to the cradle too: revisión O12a), on the side its pair keeps
   * (fauna/application/guardias.ts `juntoAlKraken`, the one the scene test checks), kept off its arms; its back to the
   * wall as the kraken's.
   */
  private pintaConKraken(L: number, nada: boolean): P3 {
    const A0 = adultoLimulo();
    const K = krakenEnRonda(this.ronda, this.krakenS, this.t, this.krakenVivo);
    const C = juntoAlKraken(K, L);
    const m = C[1]!;
    const f = this.conKraken.root;
    f.visible = true;
    f.scale.setScalar(L);
    const z = new THREE.Vector3(C[0]!.x - C[2]!.x, C[0]!.y - C[2]!.y, C[0]!.z - C[2]!.z).normalize();
    const y = new THREE.Vector3(K.dorso.x, K.dorso.y, K.dorso.z);
    y.addScaledVector(z, -y.dot(z)).normalize();
    // B8: a young one swims upside down (real: the juveniles swim on their backs, beating their book gills); grown, the
    // right way up, as it walks the bottom.
    if (nada && L < A0 * 0.9) y.negate();
    const x = new THREE.Vector3().crossVectors(y, z).normalize();
    f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    f.position.set(m.x, m.y, m.z);
    this.conKraken.aplicar(pose(this.conKraken.m, nada ? "nadar" : "calma", this.t, nada ? 0.9 : 0.3));
    this.conKrakenCuerpo.update();
    this.conKrakenCara.update(this.t, nada ? "juego" : "alegria");
    return { x: m.x, y: m.y, z: m.z };
  }

  /** T120: the kraken's body now, in world m (recomputed every `CADA_KRAKEN` s). */
  krakenAhora(): KrakenEnNave {
    if (!this.krakenK || this.t - this.krakenDesde > CADA_KRAKEN) {
      this.krakenK = krakenEnRonda(this.ronda, this.krakenS, this.t, this.krakenVivo);
      this.krakenBolasK = bolasKraken(this.krakenK, 10);
      this.krakenDesde = this.t;
    }
    return this.krakenK;
  }
  /** T120: balls covering the kraken (the fauna keeps out of them, as out of the air bubbles). */
  krakenBolas(): readonly BolaKraken[] {
    this.krakenAhora();
    return this.krakenBolasK;
  }
  /** T120: the air bubbles and the kraken's balls together (the fauna keeps out of all of them); the same array until it moves. */
  aireConKraken<B extends { x: number; y: number; z: number; r: number }>(base: readonly B[]): readonly (B | BolaKraken)[] {
    this.krakenAhora();
    if (this.aireBase !== base || this.aireDesde !== this.krakenDesde) {
      this.aireBase = base;
      this.aireDesde = this.krakenDesde;
      this.aireJunto = [...base, ...this.krakenBolasK];
    }
    return this.aireJunto as readonly (B | BolaKraken)[];
  }
  private aireBase: readonly unknown[] | undefined;
  private aireDesde = NaN;
  private aireJunto: readonly unknown[] = [];
  /** T120: a way (a flight, a maestro's swim) bent round the kraken. */
  /** D1: a point of her free flight, out of the kraken's body (its covering balls). */
  fueraDelKraken<T extends P3>(p: T): T {
    return fueraDeBolas(p, this.krakenBolas(), 1.5);
  }

  esquivaKraken<T extends P3>(pts: readonly T[]): P3[] {
    // (Its detours keep clear of the Sun's and the planets' bubbles too.)
    return esquivaKraken(pts, this.S.esfera, this.krakenAhora(), undefined, (a, b) => {
      for (let f = 0; f <= 1; f += 0.1) if (!libreDelSistemaSolar({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }, 20, 0)) return false;
      return true;
    });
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

  /** Where the kraken is along its round (m; the live checks can move it). */
  /** 2026-12-16: los cuerpos que oye la «Ecovisión» (el kraken, el cangrejo y el que va con el kraken). */
  get cuerposEco(): readonly THREE.Object3D[] {
    return [this.kraken.root, this.crab.root, this.conKraken.root, ...this.cortejo.cuerpos];
  }

  get krakenEn(): number {
    return this.krakenS;
  }
  set krakenEn(s: number) {
    this.krakenS = ((s % this.ronda.largo) + this.ronda.largo) % this.ronda.largo;
    this.krakenDesde = -Infinity;
  }
  /** The kraken's task now (the live checks). */
  get krakenHace(): TareaKraken {
    return this.krakenQue;
  }
}

/** How often the kraken's body is worked out again for the others (s). */
const CADA_KRAKEN = 0.5;

/** How far from the black hole's middle its label shows (its reach). */
const AGUJERO = 163;
