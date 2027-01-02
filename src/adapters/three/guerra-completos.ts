import * as THREE from "three";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import { marchaDe, vueltaDe } from "@modules/fauna/data/morfologia/vuelta";
import type { RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import type { Rol } from "@modules/macrocosmos/data/ejercito";
import { hechizo } from "@modules/macrocosmos/data/hechizos";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { ROPA_OFICIO, type BaseCuerpo } from "@modules/personajes/data/piezas";
import { carasDe, type Receta } from "@modules/personajes/domain/receta";
import { rondaDragonPolo } from "@modules/polo/data/dragon-hielo";
import { rondaDragonSabMap } from "@modules/sabana/domain/guardian";
import { BUCEO, type UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { DragonHieloVista } from "./dragon-hielo";
import { EN_GUERRA, poderDeHuesos } from "./poderes-guardianes";
import { DragonSabana } from "./dragon-sabana";
import { bakeFigure } from "./figura-lejana";
import { TALLA_UNIDAD, anchoInsignia, anchoMaestro, avioDe, aviosMaestro, cuerpoMaestro, especieMaestro, figuraMaestro, uniformeDe } from "./guerra-modelos";
import { CubeFigure } from "./interior/figure";
import { inclina } from "./mar-guerra";
import { FiguraMorfologica } from "./morfologia";
import { Multitud, partesDeFigura, rigida, type Gesto } from "./multitud";
import { cargarPartes, modeloDePersona, urlModeloPersona, type Cargado, type PersonaModelada } from "./persona-modelo";
import { cabezaDe, esPiel, partesDe, peloDe, pielLisa, ropaDe, tapaPelo, tinteTono } from "./personaje";
import { partesConUniforme } from "./uniforme-modelo";
import { CUERPO_EL, CUERPO_ELLA, CUERPO_MAR_EL, CUERPO_MAR_ELLA, CUERPO_NUBES_EL, CUERPO_NUBES_ELLA, CUERPO_OASIS_EL, CUERPO_OASIS_ELLA, CUERPO_SABANA_EL, CUERPO_SABANA_ELLA, CUERPO_TIERRA_EL, CUERPO_TIERRA_ELLA, Wendigo, type CuerpoWendigo } from "./wendigo";

/**
 * THE WAR WITH NOBODY SIMPLIFIED (Berón 2026-12-27: «vamos a crear el modo de guerras sin optimización, de momento ese modo
 * muestra los modelos sin optimizar de las unidades»; docs/design/macrocosmos.md §7.4): each unit with the model it has in
 * its sanctuary. Level 1 is people made of pieces (personaje.ts): each sanctuary's six faces, dressed by their trade. A
 * model is asked for when its first unit steps on the field; until it arrives, or if there is none, `pon` says so and the
 * light one stands in.
 */
export interface Quien {
  readonly id: number;
  readonly nivel: number;
  readonly profesion: Rol;
  readonly jefe?: number;
  /** A master's animal: the one it was born of, if any (domain/partida.ts `UnidadGuerra.especie`). */
  readonly especie?: string;
  readonly santuario: string;
  /** A final boss not freed yet: the man or the woman they are in peace. */
  readonly humano?: boolean;
  /** The person it is, if it is one (the hero, or a character who is a resident): a model of public/modelos/personas. */
  readonly heroe?: string;
  /** The recipe of the hero the player made, if it is theirs. */
  readonly receta?: Receta;
  /** The uniform of what they are at now (domain/jornada-guerra.ts `uniformeDeFaena`); none, their own clothes. */
  readonly ropa?: UniformeId;
}
export interface Donde {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** How much bigger than its size (`TALLA_UNIDAD`). */
  readonly k: number;
  readonly gesto: Gesto;
  /** Swimming under water: people wear the wetsuit then (in a bubble, their own clothes). */
  readonly agua?: boolean;
  /** How far a beast that swims leans forward (rad), about its middle. */
  readonly cabeceo?: number;
}

const CAP = { gente: 480, maestro: 160, insignia: 120, jefe: 24, unico: 8 } as const;
const PERSONA_M = 1.78;
const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _bola = new THREE.Sphere();

/** An animal's whole figure in the frames of its walk, one mesh for each: its bones do not match a person's. */
class Fotogramas {
  readonly root = new THREE.Group();
  readonly triangulos: number;
  private static readonly PASOS = 10;
  private readonly mallas: THREE.InstancedMesh[] = [];

  constructor(especie: string, cap: number, viste: (m: THREE.Material) => void) {
    const m = figuraDeEspecie(especie)!;
    const f = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
    viste(mat);
    let k = 0;
    const marca = (accion: Parameters<typeof poseAccion>[1], t: number) => {
      f.aplicar(poseAccion(m, accion, t), t);
      const g = bakeFigure(f.root, f.root, true)!;
      g.computeBoundingBox();
      const b = g.boundingBox!;
      k ||= anchoInsignia(b) / Math.max(b.max.x - b.min.x, b.max.z - b.min.z);
      g.translate(0, -b.min.y, 0).scale(k, k, k);
      const malla = new THREE.InstancedMesh(g, mat, cap);
      malla.count = 0;
      malla.frustumCulled = false;
      this.mallas.push(malla);
      this.root.add(malla);
    };
    // One whole round of its walk, so that the last frame leads to the first.
    const marcha = marchaDe(m);
    const vuelta = vueltaDe(m, marcha);
    for (let i = 0; i < Fotogramas.PASOS; i++) marca(marcha, (i / Fotogramas.PASOS) * vuelta);
    marca("calma", 0);
    marca("alerta", 0.6);
    f.dispose();
    this.triangulos = this.mallas[0]!.geometry.attributes.position!.count / 3;
  }

  /** No room for one more this frame, whatever it is doing. */
  get lleno(): boolean {
    return this.mallas.some((m) => m.count >= m.instanceMatrix.count);
  }

  pon(m: THREE.Matrix4, gesto: Gesto, fase: number): void {
    const vuelta = ((fase / (Math.PI * 2)) % 1 + 1) % 1;
    const malla = this.mallas[gesto === "anda" || gesto === "nada" ? Math.floor(vuelta * Fotogramas.PASOS) % Fotogramas.PASOS : gesto === "hechizo" ? Fotogramas.PASOS + 1 : Fotogramas.PASOS]!;
    if (malla.count < malla.instanceMatrix.count) malla.setMatrixAt(malla.count++, m);
  }
  acaba(): void {
    for (const m of this.mallas) (m.visible = m.count > 0), (m.instanceMatrix.needsUpdate = true);
  }
  empieza(): void {
    for (const m of this.mallas) m.count = 0;
  }
  dispose(): void {
    this.root.removeFromParent();
    (this.mallas[0]!.material as THREE.Material).dispose();
    for (const m of this.mallas) m.geometry.dispose(), m.dispose();
  }
}

/** A body with a life of its own (a dragon, a Wendigo of bones): one object for each unit. */
interface Cuerpo {
  readonly root: THREE.Object3D;
  /** What stands where the unit is; the rest of `root` goes with it. */
  readonly eje: THREE.Object3D;
  readonly listo: Promise<void>;
  mueve(t: number, dt: number, gesto: Gesto): void;
  dispose?(): void;
}
/** A guardian's clock kept to its round: in a war it does not go to rest, however long it lasts. */
const enRonda = (r: RondaDragon, t: number): number => r.transicionS + (t % (r.rondaS - 2 * r.transicionS));
/** A Wendigo of the war goes on foot, at its hero's stride, and where its unit is. */
const AQUI = () => ({ x: 0, z: 0, rumbo: 0 });
const A_PIE = { vueloM: 0, zancadaS: ZANCADA_HEROE_S } as const;
/** The final bosses' freed forms, beasts on the Wendigo's bones, by their model in `santuarios-guerra.ts` (tools/guerra/ligeros-pagina.ts makes their light models from the same). */
export const BESTIAS_GUERRA: Readonly<Record<string, CuerpoWendigo>> = { wendigo: CUERPO_EL, "wendigo-ella": CUERPO_ELLA, "wendigo-sabana": CUERPO_SABANA_EL, "wendigo-sabana-ella": CUERPO_SABANA_ELLA, "wendigo-nubes": CUERPO_NUBES_EL, "wendigo-nubes-ella": CUERPO_NUBES_ELLA, "wendigo-mar": CUERPO_MAR_EL, "wendigo-mar-ella": CUERPO_MAR_ELLA, "wendigo-tierra": CUERPO_TIERRA_EL, "wendigo-tierra-ella": CUERPO_TIERRA_ELLA, "wendigo-oasis": CUERPO_OASIS_EL, "wendigo-oasis-ella": CUERPO_OASIS_ELLA };
/** How each model of `santuarios-guerra.ts` is made whole: with bones of its own, or on the game's joints (a person's file). */
const CUERPOS: Readonly<Record<string, (santuario: string) => Cuerpo>> = {
  dragon: (santuario) => {
    const d = new DragonSabana(rondaDragonSabMap());
    const poder = poderDeHuesos("dragon-sabana", d.root, santuario);
    return { root: new THREE.Group().add(d.root, poder.root), eje: d.root, listo: d.listo, mueve: (t) => (d.update(enRonda(d.ronda, t)), poder.update(t, EN_GUERRA.fuerza)), dispose: () => poder.dispose() };
  },
  "dragon-hielo": (santuario) => {
    const ronda = rondaDragonPolo();
    const d = new DragonHieloVista(ronda);
    // Over the war it flies: its floe stays in the pole.
    d.tempano.visible = false;
    const poder = poderDeHuesos("dragon-hielo", d.vista.root, santuario);
    d.root.add(poder.root);
    return { root: d.root, eje: d.vista.root, listo: Promise.resolve(), mueve: (t) => (d.update(enRonda(ronda, t)), poder.update(t, EN_GUERRA.fuerza)), dispose: () => poder.dispose() };
  },
  ...Object.fromEntries(Object.entries(BESTIAS_GUERRA).map(([id, cuerpo]) => [id, () => unWendigo(new Wendigo(1, undefined, AQUI, A_PIE, cuerpo), cuerpo)])),
};

function unWendigo(w: Wendigo, cuerpo: CuerpoWendigo): Cuerpo {
  w.enTierra = true;
  return {
    root: w.root,
    eje: w.root,
    // Without its pieces it would stand as the code draws the pole's Wendigo: only he may (the others keep their light model).
    listo: w.listo.then(() => {
      if (!w.vestido && cuerpo !== CUERPO_EL) throw new Error(`${cuerpo.modelo}: sin sus piezas`);
    }),
    mueve(_t, dt, gesto) {
      w.quieta = gesto !== "anda" && gesto !== "nada";
      w.frame(dt);
    },
  };
}

interface Unico { readonly c: Cuerpo; readonly caja: THREE.Group; readonly k: number; readonly materiales: readonly THREE.Material[]; visto: boolean }
type Grupo = Multitud | Fotogramas;

export class Completos {
  readonly root = new THREE.Group();
  private readonly grupos = new Map<string, Grupo | "viene" | "no">();
  /** The scale that takes each group's model to one metre tall (people), or its own. */
  private readonly unicos = new Map<number, Unico | "viene" | "no">();
  private readonly caras = new Map<string, readonly Receta[]>();
  private readonly altos = new Map<string, number>();
  private readonly tonos = new Map<string, THREE.Color>();
  private readonly foco = new THREE.Frustum();
  private conFoco = false;
  private t = 0;
  private dt = 0;
  private viva = true;
  /** What was drawn last frame: units, and their triangles. */
  dibujado = { unidades: 0, triangulos: 0 };
  private cuenta = { unidades: 0, triangulos: 0 };

  constructor(private readonly viste: (m: THREE.Material) => void) {
    this.root.name = "guerra-completos";
  }

  /** Before the frame's units: the clock, and what the camera sees (whoever is out of it costs nothing). */
  empieza(dt: number, camara?: THREE.Camera): void {
    this.t += dt;
    this.dt = dt;
    this.conFoco = !!camara;
    if (camara) {
      camara.updateMatrixWorld();
      this.foco.setFromProjectionMatrix(_m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
    }
    for (const g of this.grupos.values()) if (g instanceof Fotogramas) g.empieza();
    for (const u of this.unicos.values()) if (typeof u === "object") u.visto = false;
  }

  /** Draws a unit whole; false: its model is not here (yet), draw the light one. */
  pon(u: Quien, d: Donde): boolean {
    const fase = this.t * 8 + u.id * 1.9;
    if (u.receta || u.heroe) return this.heroe(u, d, fase);
    if (u.nivel === 1) return this.gente(u, d, fase);
    const s = santuarioGuerra(u.santuario);
    if (!s) return false;
    if (u.nivel === 2) {
      const id = especieMaestro(u, u.santuario);
      const rol = u.profesion;
      const esfera = hechizo(`esfera-${s.esfera}`)!.color;
      return this.enGrupo(`2|${id}|${rol}|${rol === "adepto" ? esfera : ""}${d.agua ? AGUA : ""}`, async () => partesDeMaestro(id, rol, esfera, d.agua), CAP.maestro, d, fase, TALLA_UNIDAD.maestro, cuerpoMaestro(avioDe(rol)).alto);
    }
    if (u.nivel === 3) {
      const especie = s.insignias[u.jefe ?? 0]!.especie;
      const k = `3|${especie}`;
      if (!this.grupos.has(k)) this.pide(k, async () => new Fotogramas(especie, CAP.insignia, this.viste));
      return this.dibuja(k, d, fase, d.k, TALLA_UNIDAD.insigniaAncho);
    }
    const modelo = u.nivel === 4 ? s.guardian.modelo : u.nivel === 5 ? s.jefes?.[u.jefe ?? 0]?.modelo : undefined;
    if (!modelo) return false;
    if (u.humano) {
      // Their freed form is asked for meanwhile: it is there when its moment comes.
      this.pideUnico(u, modelo);
      const id = modeloDePersona(s.jefes![u.jefe ?? 0]!.humano);
      return !!id && this.enGrupo(`5h|${id}${d.agua ? AGUA : ""}`, () => personaEn(id, d.agua ? "buceo" : undefined), CAP.jefe, d, fase, TALLA_UNIDAD.jefeHumano);
    }
    return this.unico(u, modelo, d);
  }

  acaba(): void {
    for (const g of this.grupos.values()) if (typeof g === "object") g.acaba();
    for (const u of this.unicos.values()) if (typeof u === "object") u.caja.visible = u.visto;
    this.dibujado = this.cuenta;
    this.cuenta = { unidades: 0, triangulos: 0 };
  }

  /** Those who are no longer in the match leave their body. */
  olvida(vivos: (id: number) => boolean): void {
    for (const [id, u] of this.unicos) if (!vivos(id)) {
      if (typeof u === "object") this.despide(u);
      this.unicos.delete(id);
    }
  }

  private despide(u: Unico): void {
    u.caja.removeFromParent();
    for (const m of u.materiales) m.dispose();
    u.c.dispose?.();
  }

  /** People of the first level: a face of their sanctuary's, its hair and the uniform of their role, each drawn with those who share it. */
  private gente(u: Quien, d: Donde, fase: number): boolean {
    let caras = this.caras.get(u.santuario);
    if (!caras) this.caras.set(u.santuario, (caras = carasDe(u.santuario)));
    const i = u.id % caras.length;
    const r = caras[i]!;
    const deRopa = (q: Receta["ropa"]) => `ropa|${q}|${r.base}`;
    // Until the wetsuit or their work's uniform comes (or if it fails), they stay in their role's clothes.
    const rol = ROPA_OFICIO[u.profesion] ?? "entrenamiento";
    const toca = d.agua ? "buceo" : (u.ropa ?? rol);
    if (toca !== rol) this.pideGente(deRopa(toca), () => this.traje(toca, r.base));
    const ropa = this.cabe(deRopa(toca)) ? toca : rol;
    const cara = `cara|${u.santuario}|${i}`;
    const pelo = tapaPelo(ropa) ? undefined : `pelo|${u.santuario}|${i}`;
    const traje = deRopa(ropa);
    this.pideGente(cara, () => cabezaDe(r));
    if (pelo) this.pideGente(pelo, () => peloDe(r));
    this.pideGente(traje, () => this.traje(ropa, r.base));
    // All of someone or nothing: never a head without a body.
    const ks = pelo ? [cara, pelo, traje] : [cara, traje];
    if (ks.some((k) => !this.cabe(k))) return false;
    let tono = this.tonos.get(r.tono);
    if (!tono) this.tonos.set(r.tono, (tono = tinteTono(r.tono)));
    const alto = (TALLA_UNIDAD.gente / PERSONA_M) * (r.alturaM / 1.71);
    ks.forEach((k, n) => this.dibuja(k, d, fase, alto * d.k, TALLA_UNIDAD.gente, k === traje ? tono : undefined, n === 0));
    return true;
  }

  private async traje(ropa: Receta["ropa"], base: BaseCuerpo): Promise<Cargado> {
    return ropaDe(ropa, base, "medio", await pielLisa(base));
  }

  private heroe(u: Quien, d: Donde, fase: number): boolean {
    const r = u.receta;
    // At work, in its uniform (Berón 2027-01-02); under water, in the wetsuit; in their free time, as they dress.
    const ropa = d.agua ? "buceo" : u.ropa;
    const clave = ropa ? `${CAMBIADA}${ropa}` : "";
    if (r) return this.enGrupo(`heroe|propio|${u.id}${clave}`, () => partesDe(ropa ? { ...r, ropa } : r), CAP.unico, d, fase, TALLA_UNIDAD.gente, undefined, () => partesDe(r));
    const id = modeloDePersona(u.heroe!);
    return !!id && this.enGrupo(`heroe|${id}${clave}`, () => personaEn(id, ropa), CAP.unico, d, fase, TALLA_UNIDAD.gente, undefined, () => personaEn(id));
  }

  private pideGente(k: string, partes: () => Promise<Cargado>): void {
    if (!this.grupos.has(k)) this.pide(k, async () => new Multitud(await partes(), CAP.gente, this.viste, k.startsWith("ropa|") ? esPiel : undefined));
  }

  private pidePersona(k: string, partes: () => Promise<Cargado>, cap: number, mide?: number, suyas?: () => Promise<Cargado>): void {
    if (this.grupos.has(k)) return;
    this.pide(k, async () => {
      const ps = await partes();
      this.altos.set(k, mide ?? altoDe(suyas ? await suyas() : ps));
      return new Multitud(ps, cap, this.viste);
    });
  }

  /**
   * A model on the game's joints, `alto` metres tall. `mide`: how tall the figure counts as, when that is not its parts' top
   * (a master's body, whatever horns its animal's head has). `suyas`: in their own clothes, which say how tall they are
   * whatever hat their work puts on them, and which they wear until its uniform comes.
   */
  private enGrupo(k: string, partes: () => Promise<Cargado>, cap: number, d: Donde, fase: number, alto: number, mide?: number, suyas?: () => Promise<Cargado>): boolean {
    this.pidePersona(k, partes, cap, mide, suyas);
    // Until their wetsuit or uniform comes (or if it fails), they go in their own clothes.
    if (k.includes(CAMBIADA) && !this.cabe(k)) {
      k = k.slice(0, k.lastIndexOf(CAMBIADA));
      if (suyas) this.pidePersona(k, suyas, cap);
    }
    return this.dibuja(k, d, fase, (alto / (this.altos.get(k) ?? PERSONA_M)) * d.k, alto);
  }

  private pide(k: string, haz: () => Promise<Grupo>): void {
    this.grupos.set(k, "viene");
    haz().then(
      (g) => {
        if (!this.viva) return g.dispose();
        this.grupos.set(k, g);
        this.root.add(g.root);
      },
      (err: unknown) => {
        this.grupos.set(k, "no");
        console.warn("guerra-completos:", k, err);
      },
    );
  }

  /** Whether this group is here and has room for one more. */
  private cabe(k: string): boolean {
    const g = this.grupos.get(k);
    return typeof g === "object" && !g.lleno;
  }

  private dibuja(k: string, d: Donde, fase: number, escala: number, alto: number, tono?: THREE.Color, cuenta = true): boolean {
    const g = this.grupos.get(k);
    if (typeof g !== "object" || !this.cabe(k)) return false;
    if (!this.seVe(d, alto * d.k)) return true;
    inclina(_v, _q, d.x, d.y, d.z, d.yaw, d.cabeceo ?? 0, alto * d.k * 0.5);
    _m.compose(_v, _q, _s.setScalar(escala));
    if (g instanceof Multitud) g.pon(_m, d.gesto, fase, tono);
    else g.pon(_m, d.gesto, fase);
    if (cuenta) this.cuenta.unidades++;
    this.cuenta.triangulos += g.triangulos;
    return true;
  }

  private seVe(d: Donde, alto: number): boolean {
    return !this.conFoco || this.foco.intersectsSphere(_bola.set(_v.set(d.x, d.y + alto / 2, d.z), alto));
  }

  /** Has a body made for this unit, if it has none yet. */
  private pideUnico(u: Quien, modelo: string): void {
    if (this.unicos.has(u.id)) return;
    const haz = CUERPOS[modelo];
    this.unicos.set(u.id, haz ? "viene" : "no");
    if (haz)
      this.nace(u, haz(u.santuario)).then(
        (x) => {
          if (!this.viva || !this.unicos.has(u.id)) return this.despide(x);
          this.unicos.set(u.id, x);
          this.root.add(x.caja);
        },
        (err: unknown) => {
          if (this.unicos.has(u.id)) this.unicos.set(u.id, "no");
          console.warn("guerra-completos:", modelo, err);
        },
      );
  }

  private unico(u: Quien, modelo: string, d: Donde): boolean {
    this.pideUnico(u, modelo);
    const q = this.unicos.get(u.id);
    if (typeof q !== "object") return false;
    if (!this.seVe(d, u.nivel === 4 ? TALLA_UNIDAD.guardianAncho : TALLA_UNIDAD.jefe)) return true;
    q.visto = true;
    q.c.mueve(this.t + u.id * 7, this.dt, d.gesto);
    // Its own round moved `eje` somewhere: the box undoes it, and puts it where the unit is.
    const { eje } = q.c;
    eje.updateMatrix();
    const inv = new THREE.Matrix4().compose(eje.position, eje.quaternion, _s.set(1, 1, 1)).invert();
    inclina(_v, _q, d.x, d.y, d.z, d.yaw, d.cabeceo ?? 0, TALLA_UNIDAD.jefe * d.k);
    q.caja.matrix.compose(_v, _q, _s.setScalar(q.k * d.k)).multiply(inv);
    q.caja.matrixWorldNeedsUpdate = true;
    this.cuenta.unidades++;
    this.cuenta.triangulos += q.caja.userData.triangulos as number;
    return true;
  }

  private async nace(u: Quien, c: Cuerpo): Promise<Unico> {
    await c.listo;
    c.mueve(0, 0, "quieto");
    // (not `updateWorldMatrix`: a skinned mesh only follows its place through this one)
    c.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(c.eje, true);
    // Its model did not come (they say so only in the console): the light one stays.
    if (b.isEmpty()) throw new Error("sin modelo");
    const t = b.getSize(_v);
    const k = u.nivel === 4 ? TALLA_UNIDAD.guardianAncho / Math.max(t.x, t.z) : TALLA_UNIDAD.jefe / t.y;
    const caja = new THREE.Group();
    caja.matrixAutoUpdate = false;
    caja.add(c.root);
    let triangulos = 0;
    const vistos = new Map<THREE.Material, THREE.Material>();
    const materiales: THREE.Material[] = [];
    const suyo = (m: THREE.Material): THREE.Material => {
      let n = vistos.get(m);
      if (!n) {
        // A copy: the sanctuaries' own scenes share theirs, and this war's fog must not stay on them. Those with a shader
        // of their own (the clouds, the ice) keep it, and shine through the fog as they do.
        const suya = m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || (m as THREE.ShaderMaterial).isShaderMaterial;
        n = suya ? m : m.clone();
        if (!suya) this.viste(n), materiales.push(n);
        vistos.set(m, n);
      }
      return n;
    };
    c.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      m.castShadow = false;
      const g = m.geometry;
      triangulos += ((g.index?.count ?? g.attributes.position!.count) / 3) * ((m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1);
      m.material = Array.isArray(m.material) ? m.material.map(suyo) : suyo(m.material);
    });
    caja.userData.triangulos = triangulos;
    return { c, caja, k, materiales, visto: false };
  }

  /** Whether nothing asked for is still on its way (for the live checks). */
  get enCamino(): readonly string[] {
    return [...this.grupos, ...this.unicos].filter(([, g]) => g === "viene").map(([k]) => String(k));
  }

  dispose(): void {
    this.viva = false;
    for (const g of this.grupos.values()) if (typeof g === "object") g.dispose();
    for (const u of this.unicos.values()) if (typeof u === "object") this.despide(u);
    this.grupos.clear();
    this.unicos.clear();
    this.root.removeFromParent();
  }
}

/** A master's whole figure in the uniform of their role, with what tells their trade. */
function partesDeMaestro(id: string, rol: Rol, esfera: number, agua = false): Cargado {
  const oficio = avioDe(rol);
  const cuerpo = partesDeFigura(figuraMaestro(id, anchoMaestro(oficio), agua ? BUCEO : uniformeDe(rol)));
  if (!oficio) return cuerpo;
  // By their body, not by their animal's head (guerra-modelos.ts `cuerpoMaestro`).
  const { alto, brazo } = cuerpoMaestro(oficio);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true });
  return [...cuerpo, ...aviosMaestro(id, oficio, esfera, brazo, alto).map((g) => rigida(AVIO, g, material, "Chest"))];
}
const AVIO = "avio";
/** What the groups of those under water add to their name. */
const CAMBIADA = "~";
const AGUA = `${CAMBIADA}buceo`;
/** A person of the catalogue, in their clothes or, under water, in the wetsuit. */
const personaEn = (id: PersonaModelada, ropa?: UniformeId): Promise<Cargado> => (ropa ? partesConUniforme(id, ropa, new CubeFigure().articulaciones) : cargarPartes(urlModeloPersona(id)));

/** How tall someone is, not counting what they carry. */
function altoDe(ps: Cargado): number {
  let alto = 0;
  for (const p of ps) {
    if (p.nombre === AVIO) continue;
    if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();
    alto = Math.max(alto, p.geometry.boundingBox!.max.y);
  }
  return alto || PERSONA_M;
}
