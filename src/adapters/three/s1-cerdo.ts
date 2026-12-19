import * as THREE from "three";
import { CERDO } from "@modules/fauna/data/morfologia/cerdo";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion } from "@modules/fauna/data/morfologia/conductas";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { ADULTO_M, cerdoAt, ESCALA, largoReal, RECIEN_NACIDO_M, SACO, type CerdoLook } from "@modules/sanctuary-one/domain/cerdo";
import { blastomeros, embrionForma, HILO_GROSOR_M, lineaEmbrion } from "@modules/sanctuary-one/domain/cerdo-concepto";
import { esqueletoFeto, fetoForma, formaCria, poseFeto, rutaHilo } from "@modules/sanctuary-one/domain/cerdo-feto";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { enLaBajada, type P3 } from "@modules/sanctuary-one/domain/anaconda";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import { FiguraMorfologica } from "./morfologia";
import { caraDeFigura, type CaraExpresiva } from "./cara-expresiva";

/**
 * THE GIANT PIG IN SANCTUARY 1 (T63, D67, D80, D85, D93; docs/design/cerdo-gigante.md): its embryo in the amniotic sac
 * hanging in the water globe (domain/cerdo.ts: the morphology library's pig, at the anaconda's scale, curled and pale,
 * growing day by day; born, it swims down the nozzle to the sea), the pigs in their giant form swimming the sea (where
 * and when: sanctuary-one.ts with domain/cerdo-miembro.ts; their human form is a person of the jornada), and the land
 * island's hens: foraging on the tundra by day, asleep huddled on the ground by the birches at night.
 */
/** Figures farther than this from the camera keep their last pose (m). */
const LEJOS = 900;
/** Seconds its giant form takes to grow from small when it changes (the masters' too: s1-maestros.ts). */
const CAMBIO_S = 1.5;

const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });

/** A pig's giant form now: where it swims, its heading, its length, what it does; `visible` false in its human form. */
export interface GiganteAhora {
  readonly visible: boolean;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly largo: number;
  readonly accion: Accion;
}

/** The share of the newborn's way out spent coming down the sphere to the anaconda's head (the rest, down her back). */
const SALE_ESFERA = 0.3;

export class CerdoVivos {
  /** The anaconda's back from under the sphere down to the sea (`bajadaPorElLomo`), while she waits for the newborn. */
  bajada: readonly P3[] = [];
  readonly g = new THREE.Group();
  private readonly embrion = new FiguraMorfologica(CERDO);
  private readonly piel: Record<string, THREE.MeshStandardMaterial> = {};
  private readonly saco: THREE.Mesh;
  /** D127: the conceptus (real sizes × ESCALA): the zona, its cells and their nuclei, the blastocyst, the thread. */
  private readonly concepto = new THREE.Group();
  private readonly zona: THREE.Mesh;
  private readonly celulas: THREE.Mesh[] = [];
  private readonly pronucleos: THREE.Mesh[] = [];
  private readonly blasto: THREE.Mesh;
  private readonly masaInterna: THREE.Mesh;
  private readonly hilo: THREE.Mesh;
  private readonly hiloIndices: number;
  private readonly largoRuta: number;
  private readonly medioRuta: THREE.Vector3;
  private readonly disco: THREE.Mesh;
  /** D127: the early embryo (days 13,5–22): its body, somites, heart, arches, limb buds and eyes. */
  private readonly temprano = new THREE.Group();
  private readonly segmentos: THREE.Mesh[] = [];
  private readonly somitas: THREE.InstancedMesh;
  private readonly corazon: THREE.Mesh;
  private readonly arcos: THREE.Mesh[] = [];
  private readonly yemas: THREE.Mesh[] = [];
  private readonly ojos: THREE.Mesh[] = [];
  /** D127: the newborn's umbilical cord, hanging from its belly. */
  private readonly cordon: THREE.Mesh;
  private readonly m4 = new THREE.Matrix4();
  private readonly gigantes = new Map<number, { fig: FiguraMorfologica; cambio: number; visto: boolean; forma: number; cara: CaraExpresiva | undefined; caraT: number }>();
  private readonly cam = new THREE.Vector3();
  private readonly caja = new THREE.Box3();
  private readonly tmp = new THREE.Vector3();
  /** The day its skeleton was last reshaped to (D104: the fetus's proportions; 114 the piglet's). */
  private diaForma = -1;

  constructor(parent: THREE.Object3D) {
    this.g.name = "cerdo-gigante";
    parent.add(this.g);
    // D80: the embryo in its sac, hanging in the water globe's middle (where the octopus egg hung, GLOBE.huevo). A faint
    // glow of its own, so its stages are seen in the globe's dark water from its edge.
    this.saco = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0xe8d8d0, emissive: 0x5a3a36, transparent: true, opacity: 0.32, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }));
    this.saco.scale.set(SACO.ancho / 2, SACO.ancho / 2.4, SACO.largo / 2);
    this.saco.position.set(GLOBE.huevo.x, GLOBE.huevo.y, GLOBE.huevo.z);
    // D127: the conceptus at the sac's middle, at its real size × ESCALA (a zygote of 12 cm; a thread of 776 m).
    const celula = mat(0xf4e4d8, { transparent: true, opacity: 0.82, emissive: 0x5a4038, roughness: 0.5 });
    const nucleo = mat(0xa07868, { emissive: 0x3a2420 });
    const esfera = new THREE.SphereGeometry(1, 20, 14);
    this.zona = new THREE.Mesh(esfera, new THREE.MeshStandardMaterial({ color: 0xe8f0f4, emissive: 0x3a4448, transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    for (let i = 0; i < 32; i++) this.celulas.push(new THREE.Mesh(esfera, celula));
    for (let i = 0; i < 2; i++) this.pronucleos.push(new THREE.Mesh(esfera, nucleo));
    this.blasto = new THREE.Mesh(esfera, mat(0xf0d0c4, { transparent: true, opacity: 0.45, emissive: 0x4a302a, depthWrite: false, side: THREE.DoubleSide }));
    this.masaInterna = new THREE.Mesh(esfera, celula);
    const ruta = rutaHilo();
    const curva = new THREE.CatmullRomCurve3(ruta.map((q) => new THREE.Vector3(...q)));
    // 1 mm thick (HILO_GROSOR_M) × ESCALA: 0,8 m.
    const tubo = new THREE.TubeGeometry(curva, ruta.length * 2, (HILO_GROSOR_M / 2) * ESCALA, 6, false);
    this.largoRuta = curva.getLength();
    this.medioRuta = curva.getPointAt(0.5);
    this.hiloIndices = tubo.index!.count;
    // Self-lit (ours): a 0,8 m thread is seen from 200 m in the globe's dark water only if it glows.
    this.hilo = new THREE.Mesh(tubo, mat(0xffe0d4, { emissive: 0xe08070, roughness: 0.5 }));
    this.disco = new THREE.Mesh(esfera, mat(0xfff0e0, { emissive: 0x6a5040 }));
    this.concepto.add(this.zona, ...this.celulas, ...this.pronucleos, this.blasto, this.masaInterna, this.hilo, this.disco);
    this.concepto.position.copy(this.saco.position);
    // The early embryo: built once, placed each frame along its centre line (cerdo-concepto.ts).
    const carne = mat(0xf2d0c6, { transparent: true, opacity: 0.9, emissive: 0x5a3832, roughness: 0.55 });
    for (let i = 0; i < 26; i++) this.segmentos.push(new THREE.Mesh(esfera, carne));
    this.somitas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xe8b4a8, { emissive: 0x5a3028 }), 96);
    this.corazon = new THREE.Mesh(esfera, mat(0xc84a48, { emissive: 0x601818 }));
    for (let i = 0; i < 3; i++) this.arcos.push(new THREE.Mesh(esfera, carne));
    for (let i = 0; i < 4; i++) this.yemas.push(new THREE.Mesh(esfera, carne));
    for (let i = 0; i < 2; i++) this.ojos.push(new THREE.Mesh(esfera, mat(0x3a2a2a, { emissive: 0x100808 })));
    this.temprano.add(...this.segmentos, this.somitas, this.corazon, ...this.arcos, ...this.yemas, ...this.ojos);
    this.temprano.position.copy(this.saco.position);
    for (const k of Object.keys(CERDO.paleta)) this.piel[k] = this.embrion.materialPropio(k, { transparent: true });
    // The cord: a soft pink tube from the navel (real: it hangs from the newborn and dries in days); ~12 cm of a 28 cm piglet.
    this.cordon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 8).translate(0, -0.07, 0), mat(0xd89088, { emissive: 0x3a2020 }));
    this.cordon.position.set(0, -0.12, 0.06);
    this.cordon.rotation.x = 0.35;
    this.embrion.nodo("columna-1")?.add(this.cordon);
    this.g.add(this.saco, this.concepto, this.temprano, this.embrion.root);
  }

  /** The embryo and newborn's figure (the camera of its birth's cinematic follows it). */
  get embrionFig(): THREE.Object3D {
    return this.embrion.root;
  }
  /** The sac's middle (where the replay of its gestation is looked at, D104). */
  get sacoEn(): THREE.Vector3 {
    return this.saco.position;
  }
  /** A pig's giant figure (for the tests and the hooks), if it has one. */
  gigante(n: number): FiguraMorfologica | undefined {
    return this.gigantes.get(n)?.fig;
  }

  /** Each frame: the embryo (gestation clock `k`), the pigs' giant forms (`vivos`, by number), the hens. */
  update(dt: number, t: number, k: number, vivos: ReadonlyMap<number, GiganteAhora>, hour: number, camera: THREE.Camera): void {
    camera.getWorldPosition(this.cam);
    const cerca = (p: THREE.Vector3) => p.distanceTo(this.cam) < LEJOS;
    this.embrionEn(k, t);
    for (const [n, v] of this.gigantes) if (!vivos.has(n)) (v.cara?.dispose(), v.fig.dispose(), this.gigantes.delete(n));
    for (const [n, a] of vivos) {
      let v = this.gigantes.get(n);
      if (!v) {
        const fig = new FiguraMorfologica(CERDO);
        fig.root.name = `cerdo-gigante-${n}`;
        this.g.add(fig.root);
        v = { fig, cambio: 1, visto: false, forma: -1, cara: undefined, caraT: t };
        this.gigantes.set(n, v);
      }
      // Its form changes with the spell: the giant grows from small in a second and a half (as the masters').
      if (a.visible && !v.visto) v.cambio = 0;
      v.visto = a.visible;
      v.fig.root.visible = a.visible;
      if (!a.visible) continue;
      v.cambio = Math.min(1, v.cambio + dt / CAMBIO_S);
      const e = 0.05 + 0.95 * (1 - (1 - v.cambio) ** 3);
      v.fig.root.scale.setScalar(a.largo * e);
      // D127: a piglet keeps its newborn's proportions (big head, long legs), growing into the grown pig's.
      const f = Math.round(Math.min(1, Math.max(0, (a.largo - RECIEN_NACIDO_M) / (ADULTO_M - RECIEN_NACIDO_M))) * 50) / 50;
      if (f !== v.forma) {
        v.forma = f;
        v.fig.remodelar(esqueletoFeto(CERDO.esqueleto, formaCria(f)));
        // O14: its face on its head as it is now.
        v.cara?.dispose();
        v.cara = caraDeFigura(v.fig, { largoM: a.largo, semilla: n });
      }
      // Swimming: its back out of the water (pigs swim well; real), the rest under it.
      v.fig.root.position.set(a.x, WATER_Y - a.largo * e * 0.32, a.z);
      v.fig.root.rotation.y = a.yaw;
      // Giant, it is seen from afar: its pose always (it is one figure).
      v.fig.aplicar(poseAccion(CERDO, a.accion, t + n));
      // O14: glad, at play following the anaconda (its emblem's game, fauna/domain/expresion.ts).
      v.cara?.update(t, "juego", Math.max(0, t - v.caraT));
      v.caraT = t;
    }
  }

  private embrionEn(k: number, t: number): void {
    const p = cerdoAt(k);
    const gone = k >= 1.1;
    this.saco.visible = p.saco > 0.01 && !gone;
    (this.saco.material as THREE.MeshStandardMaterial).opacity = 0.32 * p.saco;
    this.conceptoEn(p, gone);
    this.tempranoEn(p, gone, t);
    this.cordon.visible = p.fase === "lechon";
    const fig = this.embrion;
    fig.root.visible = (p.fase === "feto" || p.fase === "lechon") && !gone;
    if (!fig.root.visible) return;
    // D104: the fetus's own proportions (big head, limb buds, no hooves or bristles yet), reshaped each half day.
    const dia = p.curl > 0.5 ? Math.round(p.dia * 2) / 2 : 114;
    if (dia !== this.diaForma) {
      this.diaForma = dia;
      fig.remodelar(esqueletoFeto(CERDO.esqueleto, fetoForma(dia)));
    }
    const largo = p.largo * RECIEN_NACIDO_M;
    fig.root.scale.setScalar(largo);
    // Pale and see-through as an embryo, its pink skin as it grows (palido 1 … 0).
    for (const [key, m] of Object.entries(this.piel)) {
      m.color.set(0xf0b4aa).lerp(new THREE.Color(CERDO.paleta[key] ?? 0xffffff), 1 - p.palido);
      m.opacity = 1 - p.palido * 0.2;
      // A glow of its own, so it is seen in the globe's dark water through the sac (D104).
      m.emissive.set(0x3a2420).multiplyScalar(0.6 + 0.6 * p.palido);
    }
    // Curled in the sac, lying on its side; born (D80), it swims down the sphere, on its axis, out of its bottom onto the
    // anaconda's head, reared up under it, and walks down her back to the sea (Berón 2026-12-16 13:31: «la anaconda se
    // colocaría bajo el globo para que el cerdo se pose sobre ella y así pueda bajar»; `bajada`, set each frame); from
    // there it swims on (its giant form, update). Without her (never at a birth: it waits for her), straight down.
    const mar = -largo * 0.32;
    const b = this.bajada;
    if (p.curl > 0.5) fig.root.position.set(GLOBE.huevo.x, this.saco.position.y - largo * 0.25, GLOBE.huevo.z);
    else if (b.length < 2) {
      // O8 (Berón 2026-12-16 17:37: «que la anaconda espere bajo el agua y cuando el lechón caiga le ayude a nadar y salir a
      // la superficie jugando»): it falls from the sphere into the sea and under it (`CAE`: the first share of its way);
      // then, nudged up by her head from below, it comes up in a playful turn round the axis and floats at the surface.
      const CAE = 0.55;
      const hondo = mar - 0.6 * largo;
      if (p.sale < CAE) {
        const u = p.sale / CAE;
        const y = this.saco.position.y + (hondo - this.saco.position.y) * u * u;
        fig.root.position.set(GLOBE.huevo.x, y, GLOBE.huevo.z);
      } else {
        const u = (p.sale - CAE) / (1 - CAE);
        const s = u * u * (3 - 2 * u);
        const giro = 2 * Math.PI * u;
        const r = 0.5 * largo * Math.sin(Math.PI * u);
        fig.root.position.set(GLOBE.huevo.x + Math.cos(giro) * r, hondo + (mar - hondo) * s, GLOBE.huevo.z + Math.sin(giro) * r);
      }
    }
    else if (p.sale < SALE_ESFERA) {
      const u = p.sale / SALE_ESFERA;
      const a = b[0]!;
      fig.root.position.set(GLOBE.huevo.x + (a.x - GLOBE.huevo.x) * u, this.saco.position.y + (a.y - this.saco.position.y) * u, GLOBE.huevo.z + (a.z - GLOBE.huevo.z) * u);
    } else {
      // On her back, facing down it, its feet on it (the figure's origin is at its feet).
      const u = (p.sale - SALE_ESFERA) / (1 - SALE_ESFERA);
      const q = enLaBajada(b, u);
      const r = enLaBajada(b, Math.min(1, u + 0.02));
      const s0 = u + 0.02 > 1 ? enLaBajada(b, 0.98) : q;
      const dx = r.x - s0.x;
      const dz = r.z - s0.z;
      fig.root.position.set(q.x, q.y, q.z);
      fig.root.rotation.set(Math.atan2(s0.y - r.y, Math.hypot(dx, dz) || 1e-6), Math.atan2(dx, dz), 0, "YXZ");
    }
    // Head down while it dives along the nozzle, level again at the surface.
    // D104: curled upright in the sac (no longer on its side), so its C (head on its chest) is seen from the side.
    // On its way down the sphere to her, head down, level again as it lands on her head.
    const baja = b.length < 2 ? Math.min(1, p.sale * 1.1) : Math.min(1, p.sale / SALE_ESFERA);
    if (p.curl > 0.5 || b.length < 2 || p.sale < SALE_ESFERA) fig.root.rotation.set(p.curl > 0.5 ? 0 : (Math.PI / 2.4) * Math.sin(Math.PI * baja), 0, 0, "XYZ");
    const a: Accion | GestoId = p.curl > 0.5 ? "dormir" : p.sale > 0 ? "andar" : "alerta";
    fig.aplicar(p.curl > 0.5 ? poseFeto(fetoForma(p.dia)) : poseAccion(CERDO, a, t));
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

  /** D127: the cells, the blastocyst and the thread, at their real size × ESCALA (cerdo-concepto.ts). */
  private conceptoEn(p: CerdoLook, gone: boolean): void {
    const c = p.concepto;
    const ve = !gone && c.visible > 0.01 && p.fase !== "lechon";
    this.concepto.visible = ve;
    if (!ve) return;
    const R = (c.ancho / 2) * ESCALA;
    const celulas = c.celulas;
    // The zona pellucida round the cells and the blastocyst until it hatches (day 7): a clear shell that opens.
    this.zona.visible = c.zona > 0.01;
    this.zona.scale.setScalar(R * (1 + 0.15 * (1 - c.zona)));
    (this.zona.material as THREE.MeshStandardMaterial).opacity = 0.28 * c.zona;
    const bs = blastomeros(celulas);
    const dentro = R * 0.8;
    this.celulas.forEach((m, i) => {
      const b = bs[i];
      m.visible = !!b;
      if (b) m.position.set(b.en[0] * dentro, b.en[1] * dentro, b.en[2] * dentro), m.scale.setScalar(b.r * dentro * (celulas >= 16 ? 1.15 : 1));
    });
    // The zygote's two pronuclei (the mother's and the father's), side by side before they join.
    this.pronucleos.forEach((m, i) => {
      m.visible = celulas === 1;
      m.position.set((i ? 1 : -1) * dentro * 0.18, 0.05 * dentro, dentro * 0.2);
      m.scale.setScalar(dentro * 0.16);
    });
    // The blastocyst: a hollow ball of thin cells with its inner cell mass (the future pig) on one side; it stretches.
    const bola = celulas === 0 && c.largo / c.ancho < 4;
    const larga = Math.max(1, c.largo / c.ancho);
    this.blasto.visible = bola;
    this.masaInterna.visible = bola && c.cavidad > 0.2;
    if (bola) {
      const r = c.zona > 0.5 ? dentro : R;
      this.blasto.scale.set(r, r, r * larga);
      this.masaInterna.scale.set(r * 0.42, r * 0.3, r * 0.42 * Math.min(larga, 2));
      this.masaInterna.position.set(0, r * 0.66, 0);
    }
    // The thread: today's length round the path's middle (it grows both ways), 1 mm thick × ESCALA.
    const hilo = celulas === 0 && !bola;
    this.hilo.visible = hilo;
    this.disco.visible = hilo || (bola && larga > 1.5);
    if (hilo) {
      const share = Math.min(1, (c.largo * ESCALA) / this.largoRuta);
      // TubeGeometry lays its indices segment by segment (6 radial quads × 6 indices each).
      const segs = this.hiloIndices / 36;
      const n = Math.max(1, Math.round(segs * share));
      this.hilo.geometry.setDrawRange(Math.floor((segs - n) / 2) * 36, n * 36);
      const m = this.hilo.material as THREE.MeshStandardMaterial;
      m.transparent = c.visible < 1;
      m.opacity = c.visible;
      this.disco.position.copy(this.medioRuta);
    } else this.disco.position.set(0, 0, 0);
    // The embryonic disc on the thread's middle (~1 mm), from which the embryo grows.
    this.disco.scale.set(0.0012 * ESCALA, 0.0004 * ESCALA, 0.0016 * ESCALA);
  }

  /** D127: the early embryo (days 13,5–22) along its centre line: a disc, then a C with somites, heart, arches, buds, eyes. */
  private tempranoEn(p: CerdoLook, gone: boolean, t: number): void {
    const ve = !gone && p.fase === "embrion";
    this.temprano.visible = ve;
    if (!ve) return;
    const f = embrionForma(p.dia);
    const L = largoReal(p.dia) * ESCALA;
    const plano = 0.3 + 0.7 * (1 - f.plano);
    const ancho = 1 + 0.8 * f.plano;
    // Centred in the sac: the centre line's middle at the sac's middle.
    let cy = 0, cz = 0;
    for (let i = 0; i <= 10; i++) {
      const q = lineaEmbrion(f.flexion, i / 10);
      cy += q[0] / 11;
      cz += q[1] / 11;
    }
    const at = (s: number) => {
      const q = lineaEmbrion(f.flexion, s);
      const a = Math.max(1e-4, f.flexion * 1.55 * Math.PI) * (s - 0.5);
      // Its point (m, from the sac's middle) and its back's direction (y, z).
      return { y: (q[0] - cy) * L, z: (q[1] - cz) * L, ny: Math.cos(a), nz: Math.sin(a) };
    };
    const cab = f.cabeza;
    const radio = (s: number): number => {
      if (s < 0.15) return 0.055 * (0.35 + (0.65 * s) / 0.15) * (0.5 + 0.5 * f.cola);
      if (s <= 1 - cab) return 0.055;
      const h = (s - (1 - cab)) / cab;
      return 0.055 + 0.085 * Math.sin(Math.min(1, h * 1.4) * (Math.PI / 2)) * (h > 0.85 ? Math.cos(((h - 0.85) / 0.15) * (Math.PI / 2.4)) : 1);
    };
    const n = this.segmentos.length;
    this.segmentos.forEach((m, i) => {
      const s = i / (n - 1);
      const q = at(s);
      const r = radio(s) * L;
      m.position.set(0, q.y, q.z);
      m.rotation.set(-Math.atan2(q.nz, q.ny), 0, 0);
      m.scale.set(r * ancho, r * plano, r * 1.1);
    });
    // The somites: pairs of blocks along its back, formed from the neck towards the tail.
    let k = 0;
    for (let i = 0; i < f.somitas && k < 95; i++) {
      const s = 0.68 - (i * 0.52) / 44;
      const q = at(s);
      const r = radio(s) * L;
      for (const x of [-1, 1]) {
        this.tmp.set(x * r * 0.45 * ancho, q.y + q.ny * r * 0.7 * plano, q.z + q.nz * r * 0.7);
        this.m4.compose(this.tmp, new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan2(q.nz, q.ny), 0, 0)), new THREE.Vector3(0.028 * L, 0.02 * L, 0.016 * L));
        this.somitas.setMatrixAt(k++, this.m4);
      }
    }
    this.somitas.count = k;
    this.somitas.instanceMatrix.needsUpdate = true;
    // Under its head: the heart (it beats, ~2 a second here: ours) and the pharyngeal arches.
    const qc = at(0.7);
    const rc = radio(0.7) * L;
    this.corazon.visible = f.corazon > 0.02;
    this.corazon.position.set(0, qc.y - qc.ny * rc * 1.2, qc.z - qc.nz * rc * 1.2);
    this.corazon.scale.setScalar(0.065 * L * f.corazon * (1 + 0.12 * Math.max(0, Math.sin(t * Math.PI * 4))));
    this.arcos.forEach((m, i) => {
      const q = at(0.8 + i * 0.045);
      const r = radio(0.8 + i * 0.045) * L;
      const v = Math.min(1, Math.max(0, f.arcos - i));
      m.visible = v > 0.02;
      m.position.set(0, q.y - q.ny * r * 0.85, q.z - q.nz * r * 0.85);
      m.scale.set(r * 0.9, 0.03 * L * v, 0.022 * L * v);
    });
    // The limb buds: forelimbs (day 17) and hind limbs (day 18), paddles by day 21–22.
    this.yemas.forEach((m, i) => {
      const delante = i < 2;
      const b = delante ? f.brazos : f.piernas;
      const s = delante ? 0.6 : 0.3;
      const q = at(s);
      const r = radio(s) * L;
      m.visible = b > 0.02;
      m.position.set((i % 2 ? 1 : -1) * r * 0.95 * ancho, q.y - q.ny * r * 0.3, q.z - q.nz * r * 0.3);
      m.scale.set(0.02 * L * b, (0.025 + 0.05 * b) * L * b, (0.03 + 0.03 * b) * L);
    });
    // The eyes: dark spots on the head's sides from day ~18.
    const qo = at(0.93);
    const ro = radio(0.93) * L;
    this.ojos.forEach((m, i) => {
      m.visible = f.ojo > 0.02;
      m.position.set((i ? 1 : -1) * ro * 0.82 * ancho, qo.y, qo.z);
      m.scale.setScalar(0.028 * L * f.ojo);
    });
  }
}
