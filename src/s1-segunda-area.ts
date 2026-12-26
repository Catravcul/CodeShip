import * as THREE from "three";
import { EsferaVientre } from "./adapters/three/esfera-vientre";
import { DayNight } from "./adapters/three/day-night";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { enLaEstela } from "@modules/fauna/application/guardias";
import type { Walker } from "./adapters/input/walker";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { caraDeFigura, type CaraExpresiva } from "./adapters/three/cara-expresiva";
import { emocionDeRonda } from "@modules/fauna/domain/expresion";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import { ZANCADA_DEINO_L, ZANCADA_PAN_L, piesDeino, poseDeinoterio, posePangolin } from "@modules/fauna/data/morfologia/esculturas-sabana";
import { figuraDeEspecie, morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { RECIBE_MAXIMO, type Bola } from "@modules/fauna/domain/guardia";
import { EMBLEMA_AREA2_S1 } from "@modules/sanctuary-one/application/personajes";
import { faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { TratosHumano, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { inicioCaza, pasoCaza, type EstadoCaza, type PasoCaza, type PresaCerca } from "@modules/fauna/domain/caza";
import type { FormaEco } from "@modules/magia/domain/eco";
import { cajasDeEco, type CajaEco } from "@modules/magia/domain/eco-escena";
import type { Mar } from "@modules/magia/domain/elementales";
import type { SerConCuerpo } from "./adapters/three/eco-vision";
import { AREA2_S1, SITIO_CRIA, cicloGigante, trompaAlzada, radioGrupoArea, enAgua, enCamino, escalaGigante, guardiaGigante, rondaGigante, tallaGigante, vientreArea, type BiomaS1, type SitioArea } from "@modules/sanctuary-one/data/segunda-area";

/**
 * K7 (D163; antes K5, la tundra de Wrangel): LA SEGUNDA ÁREA DEL 1, la de `data/segunda-area.ts` (hoy la sabana del
 * Serengeti; docs/design/santuario1-sabana.md). Un trozo aparte (`import()`, como los microcosmos y las escenas tras las
 * compuertas del 2): se carga al ir allí desde el Mapa del 1 y se suelta al volver; mientras está abierta, el bucle del 1
 * le da el fotograma y no dibuja nada suyo. Todo sale de su bioma (`BiomaS1`): el terreno y su color, el agua, las
 * rocas, los árboles, la fauna al doble (y su migración), los tratos de cada animal con ella (K4), el protector rondando
 * y el emblema en su vientre. Ella anda en primera persona (el joystick la mueve, el otro mira); el Mapa del 1 lleva a
 * sus sitios y, con cualquier sitio del santuario de hielo, de vuelta.
 */
export interface AreaHost {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: Walker;
  say(texto: string, s?: number): void;
  /** A blow of an animal to her health (K4; the 1's Doménica). */
  golpe?(g: Golpe): void;
  /** 2026-12-16: ¿planta cara ahora (un hechizo contra lo de delante)? Un depredador suelta a quien se defiende. */
  seDefiende?(): boolean;
  /** The place she goes to from the Mapa (a site id), if any. */
  readonly destino?: string;
  /**
   * 2026-12-16 (Berón: «no aparecían las marchas de velocidad»): her pace here, m/s, from the 1's gears (on foot, in the
   * water and flying: domain/gears.ts `Marchas`, the flight's own), as on the ice. Without it, `PASO_MS`.
   */
  velocidad?(medio: "suelo" | "agua" | "aire"): number;
  /** The hour she arrives at (the ice's clock); without it, 10 h. Its own day goes on here at the 1's pace. */
  readonly hora?: number;
}

/** Her eyes over the ground (m) and her pace without the host's gears (m/s: a run, nuestro). */
const OJOS_M = 1.65;
const PASO_MS = 6;
/** The young's wake is worked out every so many metres of its growth (nuestro). */
const PASO_ESTELA_M = 10;
/** The animals' ways with her are looked at within this distance, and this often (s). */
const CERCA_M = 250;
const TRATOS_S = 0.25;

interface Animal {
  readonly f: FiguraMorfologica;
  readonly especie: string;
  readonly k: number;
  readonly agua: boolean;
  readonly migra: boolean;
  /** Where it wanders round (m), how far, its angle and its pace (rad/s × r). */
  c: { x: number; z: number };
  readonly r: number;
  a: number;
  readonly v: number;
  readonly gesto: GestoId;
  /** Where it is now (what the ways with her move). */
  p: { x: number; z: number };
  readonly madre: boolean;
  readonly fase: number;
  /** 2026-12-16: its hunt, if it is a predator (fauna/domain/caza.ts), and what it does in it now. */
  caza?: EstadoCaza;
  cazando?: PasoCaza;
  /** Brought down by a predator at this time (s): it lies there, then the herd has it again (licencia: the census holds). */
  muerta?: number;
}

/** A kill lies this long before it is gone, and its kind is back to its number after this, s (licencia). */
const CARRONA_S = 200;
const REAPARECE_S = 400;

/** The ground mesh's cells a side (its triangles' corners are at the exact height; `alturaMalla` in between). */
const SUELO_CELDAS = 240;

export class SegundaAreaEscena {
  readonly scene = new THREE.Scene();
  readonly B: BiomaS1 = AREA2_S1;
  /** Its hour now (0–24) and its sky. */
  hora = 10;
  private readonly cielo: DayNight;
  private readonly R = rondaGigante(this.B);
  private readonly ciclo = cicloGigante(this.R);
  private readonly guardia = guardiaGigante(this.B, this.B.protector.personaje.id);
  private readonly gigante: FiguraMorfologica;
  /** The mother in her womb, and the emblem's young (or the one before it, grown) with the protector. */
  /** O3: the womb sphere (see `nido`). */
  private esferaNido?: EsferaVientre;
  private readonly madre: FiguraMorfologica;
  private readonly cria: FiguraMorfologica;
  /** B8: their sculpted bodies (esculturas-sabana.ts), over their skeletons. */
  private readonly esculpidos: CuerpoEsculpido[] = [];
  /** O14: the faces of the protector and its young. */
  private readonly caras = new Map<FiguraMorfologica, CaraExpresiva>();
  /** B8: how far the protector and the young have walked, in strides (their feet stay put on the ground), and how much the protector browses. */
  private pasoGigante = 0;
  private pasoCria = 0;
  private criaAntes: { x: number; z: number } | null = null;
  private ramonea = 0;
  private readonly fauna: Animal[] = [];
  private readonly estelas = new Map<number, (t: number) => Bola[]>();
  private readonly tratos: TratosHumano;
  private tratosT = 0;
  private avisoAntes = "";
  private t = 0;
  /** The womb's clock (days): its real seconds, held at the birth until the protector is by the womb (K2). */
  private relojS = 0;
  private k = 0;
  private espera = false;
  private yaw = 0;
  private pitch = 0;
  private readonly yo = { x: 0, z: 0 };
  private readonly farAntes: number;
  private readonly propios: THREE.Object3D[];
  readonly debug: Record<string, unknown>;
  /**
   * O7b: its protection (protecciones/data/protecciones.ts, by the biome's id: the savanna's dust devils and haboob):
   * instead of the invisible wall it had at its edge.
   */
  private readonly proteccion: ProteccionEscena;

  constructor(private readonly host: AreaHost) {
    const B = this.B;
    const s = this.scene;
    s.background = new THREE.Color(B.cielo.fondo);
    s.fog = new THREE.Fog(B.cielo.niebla, B.cielo.nieblaDe, B.cielo.nieblaA);
    const hemi = new THREE.HemisphereLight(B.cielo.cielo, B.cielo.suelo, 1.1);
    s.add(hemi);
    const sol = new THREE.DirectionalLight(B.cielo.sol, 1.5);
    sol.position.set(-4000, 3500, 5000);
    s.add(sol);
    // 2026-12-17: its day and night (adapters/three/day-night.ts), on the 1's clock.
    this.hora = host.hora ?? 10;
    this.cielo = new DayNight(s, hemi, sol, { fondo: true, diaCielo: B.cielo.fondo, diaNiebla: B.cielo.niebla, solDia: 1.5, hemiDia: 1.1 });
    this.propios = [this.suelo(), this.agua(), this.rocas(), ...this.arboles(), this.nido()];
    s.add(...this.propios);
    this.gigante = new FiguraMorfologica(figuraDeEspecie(B.protector.personaje.especie)!, { escala: escalaGigante(B) });
    this.gigante.root.name = `protector-${B.id}`;
    const em = figuraDeEspecie(B.emblema.personaje.especie)!;
    this.madre = new FiguraMorfologica(em, { escala: ESCALA_EMBLEMA });
    this.cria = new FiguraMorfologica(em, { escala: ESCALA_EMBLEMA });
    s.add(this.gigante.root, this.madre.root, this.cria.root);
    // B8: sculpted, not blocks (the giant casts no shadow: a 3,6 km caster washes the shadow map).
    for (const f of [this.gigante, this.madre, this.cria]) {
      const esc = ESCULTURAS_GALERIA[f.m.id];
      const cuerpo = esc ? new CuerpoEsculpido(f, esc, { sombras: false }) : undefined;
      if (cuerpo) this.esculpidos.push(cuerpo);
      // O14: the protector's and its young's faces (fauna/domain/expresion.ts).
      if (f !== this.madre) this.caras.set(f, caraDeFigura(f, { largoM: f === this.gigante ? B.protector.real.largoM.value * escalaGigante(B) : B.emblema.largoM.value * ESCALA_EMBLEMA, ...(esc && cuerpo ? { escultura: esc, mallas: [cuerpo.root] } : {}), semilla: f === this.cria ? 1.3 : 0 }));
    }
    this.poblar();
    this.proteccion = new ProteccionEscena(B.id, s, (x, z) => this.sueloAqui(x, z), host.renderer.getPixelRatio(), (t, sec) => host.say(t, sec));
    this.tratos = new TratosHumano(B.tratos, B.nombres, undefined, (sp, p) => (B.fauna.find((f) => f.id === sp)?.agua ? enAgua(B, p.x, p.z) : !enAgua(B, p.x, p.z)));
    // The wakes of its young, from its birth to grown (while the cover is up).
    const nace = B.emblema.criaM.value * ESCALA_EMBLEMA;
    const adulto = B.emblema.largoM.value * ESCALA_EMBLEMA;
    for (let k = nace; ; k = Math.min(adulto, k + PASO_ESTELA_M)) {
      // O1/O2: the wake the common test checks (fauna/application/guardias.ts `enLaEstela`), at play.
      this.estelas.set(k, (t) => [...enLaEstela(EMBLEMA_AREA2_S1.id, k).cuerpo(t)]);
      if (k >= adulto) break;
    }
    const ll = this.sitio(B.llegada)!;
    this.yo.x = ll.x;
    this.yo.z = ll.z;
    // Looking towards the womb and the protector's round.
    this.yaw = Math.atan2(-(B.emblema.nido.x - ll.x), -(B.emblema.nido.z - ll.z));
    this.pitch = 0.1;
    this.farAntes = host.camera.far;
    host.camera.far = 30000;
    host.camera.updateProjectionMatrix();
    if (host.destino) this.ir(host.destino);
    host.say(B.bienvenida, 9);
    this.debug = { area: this, proteccion: this.proteccion, R: this.R, guardia: this.guardia, gigante: this.gigante, cria: this.cria, madre: this.madre, fauna: this.fauna };
  }

  private sitio(id: string): SitioArea | undefined {
    return this.B.sitios().find((q) => q.id === id);
  }

  // ── El sitio ──
  /**
   * The height the ground mesh draws at (x, z): its grid's triangles between the exact heights at their corners. Who
   * stands on it (her, the animals, the trees) stands here, never in the mesh where a bank drops between two corners.
   */
  private alturaMalla(x: number, z: number): number {
    const B = this.B;
    const s = (2 * B.half) / SUELO_CELDAS;
    const fx = Math.min(SUELO_CELDAS - 1e-6, Math.max(0, (x + B.half) / s));
    const fz = Math.min(SUELO_CELDAS - 1e-6, Math.max(0, (z + B.half) / s));
    const ix = Math.floor(fx);
    const iz = Math.floor(fz);
    const u = fx - ix;
    const v = fz - iz;
    const x0 = -B.half + ix * s;
    const z0 = -B.half + iz * s;
    const ha = B.altura(x0, z0);
    const hb = B.altura(x0, z0 + s);
    const hd = B.altura(x0 + s, z0);
    if (u + v <= 1) return ha + (hd - ha) * u + (hb - ha) * v;
    const hc = B.altura(x0 + s, z0 + s);
    return hc + (hb - hc) * (1 - u) + (hd - hc) * (1 - v);
  }

  private suelo(): THREE.Mesh {
    const B = this.B;
    const g = new THREE.PlaneGeometry(2 * B.half, 2 * B.half, SUELO_CELDAS, SUELO_CELDAS);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = B.altura(x, z);
      pos.setY(i, y);
      col.set(B.color(x, z, y), i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    m.name = `suelo-${B.id}`;
    return m;
  }

  /** One sheet of water at its level: the ground is over it everywhere but in the river's bed and the pools. */
  private agua(): THREE.Mesh {
    const B = this.B;
    const g = new THREE.PlaneGeometry(2 * B.half, 2 * B.half);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: B.aguaColor, roughness: 0.3, metalness: 0.1 }));
    m.position.y = B.aguaY - 0.2;
    m.name = `agua-${B.id}`;
    return m;
  }

  /** The rock outcrops (kopjes): rounded boulders heaped (deterministic). */
  private rocas(): THREE.Group {
    const B = this.B;
    const grupo = new THREE.Group();
    grupo.name = `rocas-${B.id}`;
    const geo = new THREE.SphereGeometry(1, 14, 10);
    let semilla = 5;
    const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    for (const r of B.rocas) {
      const mat = new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.85, flatShading: true });
      const y0 = this.alturaMalla(r.x, r.z);
      for (let i = 0; i < 7; i++) {
        const a = azar() * 6.28;
        const d = i ? (0.25 + 0.5 * azar()) * r.r : 0;
        const m = new THREE.Mesh(geo, mat);
        const rr = r.r * (i ? 0.3 + 0.3 * azar() : 0.65);
        m.scale.set(rr, (i ? 0.5 + 0.4 * azar() : 1) * r.alto, rr * (0.8 + 0.4 * azar()));
        m.position.set(r.x + Math.cos(a) * d, y0 - 2, r.z + Math.sin(a) * d);
        m.rotation.y = azar() * 6.28;
        grupo.add(m);
      }
    }
    return grupo;
  }

  /** The trees at the base flora's scale (reglas.md §6.3): trunks and crowns, instanced. */
  private arboles(): THREE.Object3D[] {
    const B = this.B;
    const ts = B.arboles();
    const k = B.fuera;
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 1 }), ts.length);
    const copas = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 0.85, 1, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), ts.length);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    ts.forEach((t, i) => {
      const y = this.alturaMalla(t.x, t.z);
      o.position.set(t.x, y + (t.alto * k) / 2, t.z);
      o.scale.set(k * t.alto * 0.08, t.alto * k, k * t.alto * 0.08);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      tronco.setMatrixAt(i, o.matrix);
      const alto = t.forma === "parasol" ? t.copa * 0.22 : t.copa * 1.4;
      o.position.set(t.x, y + t.alto * k - (t.forma === "parasol" ? 0 : alto * k * 0.3), t.z);
      o.scale.set(t.copa * k, alto * k, t.copa * k * 0.9);
      o.rotation.y = (i * 1.7) % 6.28;
      o.updateMatrix();
      copas.setMatrixAt(i, o.matrix);
      copas.setColorAt(i, c.setHex(t.color));
    });
    tronco.name = `troncos-${B.id}`;
    copas.name = `copas-${B.id}`;
    return [tronco, copas];
  }

  /**
   * The emblem's womb. O3 (Berón 2026-12-16: «Todos los emblemas deben nacer de esferas, donde se desarrollan»): a
   * translucent sphere resting on the ground (adapters/three/esfera-vientre.ts; before, a burrow's mound), the young
   * one growing inside; at its birth it opens and the protector, its mother (K2), takes it along.
   */
  private nido(): THREE.Group {
    const N = this.B.emblema.nido;
    const g = new THREE.Group();
    g.name = `vientre-${this.B.id}`;
    const r = Math.max(N.r, N.alto);
    g.position.set(N.x, this.alturaMalla(N.x, N.z) + r, N.z);
    this.esferaNido = new EsferaVientre(r, 0xf6ead0, "esfera-vientre");
    g.add(this.esferaNido.root);
    return g;
  }

  /** The base fauna at ×2 (reglas.md §6.3): round its places, or with the migration (nuestro). */
  private poblar(): void {
    const B = this.B;
    const sitios = new Map(B.sitios().map((q) => [q.id, q]));
    let semilla = 7;
    const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    for (const e of B.fauna) {
      const m = morfologia(e.id);
      const s = sitios.get(e.sitio);
      if (!m || !s) continue;
      const tieneCrias = B.tratos[e.id]?.motivos.includes("crias") ?? false;
      // N2: the group together, round its middle in its place (radioGrupoArea).
      const R = radioGrupoArea(B, e, s);
      for (let i = 0; i < e.n; i++) {
        const f = new FiguraMorfologica(m, { escala: B.fuera });
        f.root.name = `${B.id}-${e.id}-${i}`;
        this.scene.add(f.root);
        const r = e.agua ? 10 + azar() * 25 : 3 + azar() * R * 0.5;
        const ra = R * Math.sqrt(azar());
        const aa = azar() * 6.28;
        let c = { x: s.x + ra * Math.cos(aa), z: s.z + ra * Math.sin(aa) };
        if (!e.agua) c = this.enSeco(c, r, s);
        const a = azar() * 6.28;
        this.fauna.push({ f, especie: e.id, k: i, agua: !!e.agua, migra: !!e.migra, c, r, a, v: (0.15 + azar() * 0.2) * (azar() < 0.5 ? 1 : -1), gesto: e.agua ? "nadar" : azar() < 0.45 ? "comer" : "andar", p: { x: c.x + r * Math.cos(a), z: c.z + r * Math.sin(a) }, madre: tieneCrias && i % 3 === 0, fase: azar() * 6.28 });
      }
    }
  }

  /** A land animal's wander circle, pushed out from its site's centre until it keeps clear of water and rock (a herd
   *  at a waterhole stands on its shore; lions at the kopje's foot). */
  private enSeco(c: { x: number; z: number }, r: number, s: SitioArea): { x: number; z: number } {
    const B = this.B;
    const libre = (x: number, z: number) => !enAgua(B, x, z) && !B.rocas.some((q) => Math.hypot(x - q.x, z - q.z) < q.r * 1.1);
    const claro = (p: { x: number; z: number }) => [0, 1, 2, 3, 4, 5, 6, 7].every((k) => libre(p.x + r * Math.cos(k * 0.785), p.z + r * Math.sin(k * 0.785))) && libre(p.x, p.z);
    let dx = c.x - s.x;
    let dz = c.z - s.z;
    const d = Math.hypot(dx, dz);
    if (d < 1) [dx, dz] = [1, 0];
    else [dx, dz] = [dx / d, dz / d];
    let p = c;
    for (let k = 0; k < 400 && !claro(p); k++) p = { x: p.x + dx * 5, z: p.z + dz * 5 };
    return p;
  }

  /** Where the migration's herd is now (its head). */
  private manada(): { x: number; z: number; mes: string } | undefined {
    const M = this.B.migracion;
    if (!M) return undefined;
    const e = enCamino(M, this.t / M.vueltaS);
    return { ...e.p, mes: e.mes };
  }

  /** A1, O16: whom she follows (the Mapa's protector or its young), on the plan. */
  private readonly siguiendo = new Seguimiento();

  /** «Ir» from the Mapa: in front of the place (its edge), looking at it; the protector and its young, with them. */
  ir(sitio: string): boolean {
    this.siguiendo.parar();
    if (sitio === SITIO_CRIA) {
      // O16: beside the young, wherever it plays by its protector now, and with it until she moves the stick.
      const c = this.dondeCria();
      const r = 1.5 * this.B.emblema.largoM.value * ESCALA_EMBLEMA;
      const d = Math.hypot(c.x, c.z) || 1;
      this.yo.x = c.x - (c.x / d) * r;
      this.yo.z = c.z - (c.z / d) * r;
      this.yaw = Math.atan2(-(c.x - this.yo.x), -(c.z - this.yo.z));
      this.pitch = 0.05;
      this.siguiendo.empezar("la cría", () => ({ ...this.dondeCria(), y: 0 }), { x: this.yo.x, y: 0, z: this.yo.z });
      this.host.say(`Junto al emblema, con su protector: vas con él hasta que muevas el joystick`, 5);
      return true;
    }
    const s = this.sitio(sitio);
    if (!s) return false;
    let c = { x: s.x, z: s.z };
    let r = s.r;
    const esProtector = !!s.movil && s.id !== "migracion";
    if (esProtector) {
      const e = estadoDragon(this.R, this.t + this.ciclo);
      c = { x: e.en.x, z: e.en.z };
      r = tallaGigante(this.B).largo * 1.2;
    }
    if (s.id === "migracion") {
      const h = this.manada();
      if (h) c = { x: h.x, z: h.z };
      r = 120;
    }
    const N = this.B.emblema.nido;
    const esNido = s.x === N.x && s.z === N.z;
    if (esNido) r = N.r * 2.6;
    // From the middle towards it, stopping short of it (the womb: from outside, in front of its mouth).
    const d = Math.hypot(c.x, c.z) || 1;
    const u = esNido ? { x: -Math.sin(N.bocaRad), z: -Math.cos(N.bocaRad) } : { x: c.x / d, z: c.z / d };
    // A place in the water (the ford, the pool): on its bank, a little back from the edge.
    if (!esNido && !s.movil && enAgua(this.B, c.x, c.z)) {
      let k = 0;
      while (k < s.r * 3 && enAgua(this.B, c.x - u.x * k, c.z - u.z * k)) k += 5;
      r = k - 40;
    }
    this.yo.x = c.x - u.x * (r + 60);
    this.yo.z = c.z - u.z * (r + 60);
    this.yaw = Math.atan2(-(c.x - this.yo.x), -(c.z - this.yo.z));
    this.pitch = esProtector ? 0.3 : esNido ? 0.12 : 0.05;
    // O16: the protector, with it until she moves the stick.
    if (esProtector) this.siguiendo.empezar(s.nombre, () => ({ ...this.dondeProtector(), y: 0 }), { x: this.yo.x, y: 0, z: this.yo.z });
    this.host.say(esProtector ? `En: ${s.nombre}: vas con él hasta que muevas el joystick` : `En: ${s.nombre}`, 4);
    return true;
  }

  /** The young's body in the protector's wake at its size: the nearest of the sizes worked out as the scene is built. */
  private estela(largo: number): (t: number) => Bola[] {
    let best = 0;
    let d = Infinity;
    for (const k of this.estelas.keys()) if (Math.abs(k - largo) < d) (d = Math.abs(k - largo)), (best = k);
    return this.estelas.get(best)!;
  }

  private giganteCerca(): boolean {
    const N = vientreArea(this.B);
    return this.guardia.cuerpo(this.t).some((b) => Math.hypot(b.x - N.x, b.y - N.y, b.z - N.z) - b.r <= RECIBE_MAXIMO);
  }

  /** Where the protector's middle is and where the emblem's young is now (the Mapa's «Personajes»). */
  dondeProtector(): { x: number; y: number; z: number } {
    const e = estadoDragon(this.R, this.t + this.ciclo);
    return { x: e.en.x, y: e.en.y, z: e.en.z };
  }
  dondeCria(): { x: number; y: number; z: number } {
    const p = this.cria.root.position;
    return { x: p.x, y: p.y, z: p.z };
  }

  // ── 2026-12-16: su grimorio aquí (Berón: «he ido a la sabana y no podía utilizar hechizos») ──
  /** Su talla (el grimorio del 1 la pone cada fotograma): sus ojos suben con ella. */
  talla = 1;
  /**
   * Berón 2026-12-16 («que en la sabana no hayan vistas es un error… es parte de los controles globales»): her view from
   * behind (the 1's Vista): her own figure (the ice's), set by the host each frame while the third person is on; `dist`,
   * the camera's distance (× her size); `anima`, her figure's stride (metres walked this frame) and whether she flies.
   */
  tercera?: { readonly figura: THREE.Object3D; readonly dist: number; anima(metros: number, dt: number, volando: boolean): void };
  /** «Volar»: en el aire, a `alto` m sobre el suelo; A sube y X baja (mantener); al cancelarlo, baja hasta posarse. */
  volando = false;
  alto = 0;
  subir = false;
  bajar = false;
  private posando = false;
  /** Despega (el grimorio lo pide al lanzar «Volar»). */
  despegar(): string | undefined {
    this.volando = true;
    this.posando = false;
    this.alto = Math.max(this.alto, 2);
    return undefined;
  }
  /** Baja hasta posarse en el suelo o el agua. */
  aterrizar(): string | undefined {
    this.posando = true;
    return undefined;
  }
  private sueloAqui(x: number, z: number): number {
    return Math.max(this.B.aguaY, this.alturaMalla(x, z));
  }
  /** Sus pies ahora (para el grimorio: sus efectos salen de aquí). */
  pies(): { x: number; y: number; z: number } {
    return { x: this.yo.x, y: this.sueloAqui(this.yo.x, this.yo.z) + this.alto, z: this.yo.z };
  }
  /** Hacia dónde mira (la cámara). */
  mirada(): { rumbo: number; inclinacion: number } {
    return { rumbo: this.yaw, inclinacion: this.pitch };
  }
  /** ¿Está en el agua (el río, las pozas)? */
  enElAgua(): boolean {
    return !this.volando && enAgua(this.B, this.yo.x, this.yo.z);
  }
  /** El mundo para los elementales y el eco: el terreno tal como se dibuja y el agua del río y las pozas. */
  mar(): Mar {
    const B = this.B;
    return { agua: (x, z) => (enAgua(B, x, z) ? B.aguaY : undefined), suelo: (x, z) => this.alturaMalla(x, z) };
  }
  /** Los seres de aquí, con su cuerpo: la fauna de base (×2), el protector, el emblema y su cría. */
  seres(): (SerConCuerpo & { nombre: string; especie?: string })[] {
    const B = this.B;
    const fig = (f: FiguraMorfologica, nombre: string, especie: string, largo: number) => {
      const p = f.root.position;
      return { x: p.x, y: p.y, z: p.z, clase: "animal" as const, nombre, especie, largo, yaw: f.root.rotation.y, objeto: f.root };
    };
    return [
      ...this.fauna.map((a) => fig(a.f, a.especie, a.especie, morfologia(a.especie)!.largo.valor * B.fuera)),
      fig(this.gigante, B.protector.personaje.nombre, B.protector.personaje.especie, tallaGigante(B).largo),
      fig(this.madre, B.emblema.personaje.nombre, B.emblema.personaje.especie, B.emblema.largoM.value * ESCALA_EMBLEMA),
      fig(this.cria, `${B.emblema.personaje.nombre} (cría)`, B.emblema.personaje.especie, this.cria.root.scale.x),
    ];
  }
  /** Lo sólido que no es el terreno: los kopjes (una esfera cada uno) y los árboles (su copa y su tronco, una caja). */
  private cajasEco?: CajaEco[];
  private rocasEco?: FormaEco[];
  formasEco(o: { x: number; y: number; z: number }, alcance: number): FormaEco[] {
    const B = this.B;
    const k = B.fuera;
    this.rocasEco ??= B.rocas.map((r): FormaEco => ({ tipo: "esfera", x: r.x, y: this.alturaMalla(r.x, r.z) - 2, z: r.z, r: (0.65 * r.r + r.alto) / 2 }));
    this.cajasEco ??= B.arboles().map((t) => {
      const y = this.alturaMalla(t.x, t.z);
      const w = t.copa * k;
      return { x0: t.x - w, x1: t.x + w, y0: y, y1: y + t.alto * k + (t.forma === "parasol" ? t.copa * 0.22 * k : t.copa * 0.7 * k), z0: t.z - w, z1: t.z + w };
    });
    return [...this.rocasEco.filter((q) => q.tipo === "esfera" && Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) - q.r <= alcance), ...cajasDeEco(this.cajasEco, o, alcance)];
  }

  /** What the HUD line says here. */
  linea(): string {
    const e = estadoDragon(this.R, this.t + this.ciclo);
    const f = faseEn(this.B.emblema.fases, this.k).fase;
    const h = this.manada();
    const emb = this.B.emblema.personaje.nombre.replace(/\s*\(.*\)$/, "").replace(/^El /, "");
    const pro = this.B.protector.personaje.nombre.replace(/\s*\(.*\)$/, "");
    return `Santuario 1 · ${this.B.chip} · ${pro}, ${e.label} · ${emb.charAt(0).toUpperCase()}${emb.slice(1)}: ${this.espera ? "a punto de nacer, espera a su guardián" : f.nombre}${h ? ` · Migración: ${h.mes}` : ""}`;
  }

  frame(dt: number): void {
    const B = this.B;
    this.t += dt;
    this.hora = (this.hora + (24 * dt) / S1_DAY_REAL_S) % 24;
    this.cielo.update(this.hora, this.host.camera);
    const w = this.host.walker;
    const look = w.look(dt);
    this.yaw += look.yaw;
    this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch + look.pitch));
    const mv = w.move();
    // A1, O16 (tasks/application/seguir.ts): with whom she follows, until she moves the stick (which says so meanwhile).
    const sigo = this.siguiendo.frame(dt, mv.forward !== 0 || mv.right !== 0, { x: this.yo.x, y: 0, z: this.yo.z });
    if (sigo?.en) {
      this.yo.x = sigo.en.x;
      this.yo.z = sigo.en.z;
    }
    w.sigue(this.siguiendo.activo);
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const ms = this.host.velocidad?.(this.volando ? "aire" : this.enElAgua() ? "agua" : "suelo") ?? PASO_MS;
    const antes = { x: this.yo.x, z: this.yo.z };
    this.yo.x += (fx * mv.forward - fz * mv.right) * ms * dt;
    this.yo.z += (fz * mv.forward + fx * mv.right) * ms * dt;
    // O7b: its protection pushes her back in escalation (no wall); the terrain's edge, only as a last safety (its top
    // is inside it: protecciones.test.ts).
    const pie = { x: this.yo.x, y: this.sueloAqui(this.yo.x, this.yo.z) + this.alto, z: this.yo.z };
    if (this.proteccion.frame(dt, pie).nivel > 0) {
      const q = this.proteccion.empujar(pie, dt);
      this.yo.x = q.x;
      this.yo.z = q.z;
    }
    const lim = B.half - 50;
    this.yo.x = Math.max(-lim, Math.min(lim, this.yo.x));
    this.yo.z = Math.max(-lim, Math.min(lim, this.yo.z));
    const cam = this.host.camera;
    // 2026-12-16: «Volar» (A sube, X baja; al cancelarlo, baja hasta posarse) y la Talla (sus ojos suben con ella).
    if (this.volando) {
      const v = this.posando ? -12 : ((this.subir ? 1 : 0) - (this.bajar ? 1 : 0)) * 10 * Math.max(1, this.talla);
      this.alto = Math.max(0, Math.min(3000, this.alto + v * dt));
      if (this.posando && this.alto <= 0) this.volando = this.posando = false;
    } else this.alto = 0;
    cam.position.set(this.yo.x, this.sueloAqui(this.yo.x, this.yo.z) + OJOS_M * this.talla + this.alto, this.yo.z);
    cam.rotation.set(0, 0, 0);
    cam.rotation.order = "YXZ";
    cam.rotation.y = this.yaw;
    cam.rotation.x = this.pitch;
    // The Vista from behind: her figure at her feet, facing where she looks, and the camera back and a little up.
    const T3 = this.tercera;
    if (T3) {
      const pies = this.sueloAqui(this.yo.x, this.yo.z) + this.alto;
      const fig = T3.figura;
      fig.visible = true;
      fig.position.set(this.yo.x, pies, this.yo.z);
      fig.rotation.set(0, this.yaw + Math.PI, 0);
      const ojo = pies + OJOS_M * this.talla;
      const d = T3.dist * this.talla;
      const lb = w.libre(dt, this.pitch);
      const cy = this.yaw + lb.yaw;
      const cp = this.pitch + lb.pitch;
      cam.position.set(this.yo.x + Math.sin(cy) * d * Math.cos(cp), ojo + 0.4 * Math.min(1, this.talla) - Math.sin(cp) * d, this.yo.z + Math.cos(cy) * d * Math.cos(cp));
      cam.lookAt(this.yo.x, ojo - 0.2 * Math.min(1, this.talla), this.yo.z);
      T3.anima(Math.hypot(this.yo.x - antes.x, this.yo.z - antes.z), dt, this.volando);
    }
    this.proteccion.mecer(cam, this.yaw);

    // The protector on its round. B8: the deinotherium walks it (esculturas-sabana.ts): its legs' phase is what it has
    // walked over its stride (no foot slides), each foot on the ground under it, browsing as it rests.
    const e = estadoDragon(this.R, this.t + this.ciclo);
    const g = this.gigante.root;
    const yaw = Math.atan2(e.rumbo.x, e.rumbo.z);
    const y0 = this.alturaMalla(e.en.x, e.en.z);
    g.position.set(e.en.x, y0, e.en.z);
    g.rotation.y = yaw;
    if (this.gigante.m.id === "deinoterio") {
      const k = g.scale.x;
      this.pasoGigante = ((e.az - this.R.azInicio) * this.R.radio) / (ZANCADA_DEINO_L * k);
      this.ramonea += ((e.fase === "ronda" ? 0 : 1) - this.ramonea) * Math.min(1, dt / 8);
      const suelo: Record<string, number> = {};
      const [c, sn] = [Math.cos(yaw), Math.sin(yaw)];
      for (const [id, f] of Object.entries(piesDeino(this.pasoGigante))) {
        const x = e.en.x + (f.x * c + f.z * sn) * k;
        const z = e.en.z + (-f.x * sn + f.z * c) * k;
        suelo[id] = (this.alturaMalla(x, z) - y0) / k;
      }
      this.gigante.aplicar(poseDeinoterio(this.pasoGigante, this.t, suelo, this.ramonea, trompaAlzada(this.R, e)), this.t);
    } else this.gigante.animar(e.fase === "ronda" ? "andar" : "comer", this.t);

    // The womb's clock: held just before the birth while the protector is away (K2: it is born with it there).
    const E = B.emblema;
    const k = kDeReloj(E.reloj, this.relojS + dt);
    this.espera = this.k < E.naceK && k >= E.naceK && !this.giganteCerca();
    if (!this.espera) this.relojS += dt;
    this.k = this.espera ? this.k : k;
    const v = E.vientre.en(this.k);
    const N = E.nido;
    // The mother at the womb's mouth, always; the young, from its birth, out to the protector and with it.
    const boca = { x: N.x + Math.sin(N.bocaRad) * N.r * 0.75, z: N.z + Math.cos(N.bocaRad) * N.r * 0.75 };
    // O3: its sphere, whole while it grows inside, opening as it is born; O3/K2: no mother of its kind there (the protector mothers it).
    this.esferaNido?.update(this.t, v.lugar === "vientre" ? 0 : v.lugar === "saliendo" ? Math.max(0, Math.min(1, this.k - E.naceK)) : 1);
    this.madre.root.visible = false;
    this.madre.root.position.set(boca.x, this.alturaMalla(boca.x, boca.z), boca.z);
    this.madre.root.rotation.y = N.bocaRad;
    // B8: she stands up on her legs and tail at the burrow's mouth, sniffing the air.
    if (this.madre.m.id === "pangolin-terrestre") this.madre.aplicar(posePangolin(0, this.t, 1), this.t);
    else this.madre.animar("calma", this.t);
    const largo = v.lugar === "vientre" ? E.largoM.value * ESCALA_EMBLEMA : v.largo;
    // Before its birth the one before it (grown) goes with the protector (licencia, as the 2's crab).
    const b = this.estela(largo)(this.t);
    const centro = b.reduce((a, q) => ({ x: a.x + q.x / b.length, z: a.z + q.z / b.length }), { x: 0, z: 0 });
    let p = centro;
    if (v.lugar === "saliendo") {
      const u = Math.max(0, Math.min(1, (this.k - E.naceK) / 1));
      p = { x: boca.x + (centro.x - boca.x) * u, z: boca.z + (centro.z - boca.z) * u };
    }
    const c = this.cria.root;
    c.scale.setScalar(largo);
    c.position.set(p.x, this.alturaMalla(p.x, p.z), p.z);
    const head = b[0]!;
    c.rotation.y = Math.atan2(head.x - centro.x, head.z - centro.z);
    // B8: the young walks on its hind legs, its stride from what it has walked.
    if (this.cria.m.id === "pangolin-terrestre") {
      if (this.criaAntes) this.pasoCria += Math.hypot(p.x - this.criaAntes.x, p.z - this.criaAntes.z) / (ZANCADA_PAN_L * largo);
      this.criaAntes = { x: p.x, z: p.z };
      this.cria.aplicar(posePangolin(this.pasoCria, this.t), this.t);
    } else this.cria.animar("andar", this.t);
    for (const q of this.esculpidos) q.update();
    // O14: the protector at play on its round (calm browsing), its young at play by it.
    this.caras.get(this.gigante)?.update(this.t, emocionDeRonda(e.fase), dt);
    this.caras.get(this.cria)?.update(this.t, "juego", dt);

    this.animales(dt);
  }

  /** The base fauna: wandering, the migration, and what they do with her near (K4). */
  private animales(dt: number): void {
    const B = this.B;
    const M = B.migracion;
    this.tratosT += dt;
    let acciones: ReturnType<TratosHumano["paso"]>["acciones"] | undefined;
    if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.fauna.forEach((a, id) => {
        // A kill does nothing to her; nor anything while she flies (as on the ice: s1-tratos.ts).
        if (this.volando || a.muerta !== undefined) return;
        if (Math.abs(a.p.x - this.yo.x) > CERCA_M || Math.abs(a.p.z - this.yo.z) > CERCA_M) return;
        // Hunger comes and goes (nuestro): the predators are hungry a part of the time.
        const hambre = 0.5 + 0.3 * Math.sin(this.t / 240 + a.fase);
        near.push({ id, especie: a.especie, x: a.p.x, z: a.p.z, escala: B.fuera, vinculo: 0, conCrias: a.madre, hambre, radio: (morfologia(a.especie)!.largo.valor * B.fuera) / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: this.yo.x, z: this.yo.z, medio: enAgua(B, this.yo.x, this.yo.z) ? "agua" : "tierra", seDefiende: this.host.seDefiende?.() ?? false }, near);
      this.tratosT = 0;
      acciones = r.acciones;
      this.ultimas = r.acciones;
      for (const gp of r.golpes) if (gp.dano.severidad > 0) this.host.golpe?.(gp);
      if (r.mensajes.length) this.host.say(r.mensajes[r.mensajes.length - 1]!, 5);
      else if (r.aviso && r.aviso !== this.avisoAntes) this.host.say(`⚠ ${r.aviso}`, 6);
      this.avisoAntes = r.aviso ?? "";
    }
    const acc = acciones ?? this.ultimas;
    if (acciones) this.cazas(TRATOS_S, acc);
    this.fauna.forEach((a, id) => {
      // A kill lies on its side; after a while it is gone, and later its herd has it again.
      if (a.muerta !== undefined) {
        const desde = this.t - a.muerta;
        if (desde > REAPARECE_S) {
          a.muerta = undefined;
          a.f.root.visible = true;
          a.f.root.rotation.z = 0;
        } else {
          a.f.root.visible = desde < CARRONA_S;
          return;
        }
      }
      // Hunting: on the move, eating at its kill, or (the ambusher) still in wait.
      const quieto = a.caza?.fase === "come" || (a.caza?.fase === "acecha" && this.B.caza?.[a.especie]?.modo === "embosca");
      const caza = !acc.get(id) && a.cazando && (a.cazando.speed > 0 || quieto) ? a.cazando : undefined;
      const ac = acc.get(id) ?? (caza ? { fase: "caza", hacia: caza.hacia, speed: caza.speed, encara: caza.hacia ?? a.caza?.en ?? { x: a.p.x + Math.sin(a.f.root.rotation.y), z: a.p.z + Math.cos(a.f.root.rotation.y) } } : undefined);
      const f = a.f.root;
      let gesto: GestoId = a.gesto;
      if (ac) {
        // Its way with her: stand facing her, charge, flee, come to play (the scene moves it).
        if (ac.hacia && ac.speed > 0) {
          const dx = ac.hacia.x - a.p.x;
          const dz = ac.hacia.z - a.p.z;
          const d = Math.hypot(dx, dz) || 1;
          const paso = Math.min(d, ac.speed * dt); // TratosHumano already scales its speed by `escala`
          a.p = { x: a.p.x + (dx / d) * paso, z: a.p.z + (dz / d) * paso };
          f.rotation.y = Math.atan2(dx, dz);
        } else f.rotation.y = Math.atan2(ac.encara.x - a.p.x, ac.encara.z - a.p.z);
        gesto = ac.fase === "caza" ? (a.caza?.fase === "come" ? "comer" : a.caza?.fase === "persigue" ? "correr" : "andar") : ac.fase === "amenaza" || ac.fase === "vigila" ? "alerta" : ac.fase === "carga" || ac.fase === "huye" || ac.fase === "ataca" ? "correr" : ac.fase === "carino" || ac.fase === "tolera" ? "calma" : "andar";
        // When it lets her be, it wanders on from here.
        a.c = { x: a.p.x - a.r * Math.cos(a.a), z: a.p.z - a.r * Math.sin(a.a) };
      } else if (a.migra && M) {
        const n = B.fauna.find((q) => q.id === a.especie)!.n;
        const u = this.t / M.vueltaS - (M.largo * (a.k + (a.especie === "cebra" ? 0.5 : 0))) / Math.max(1, n);
        const e = enCamino(M, u);
        const lado = ((a.k * 37) % 11) / 10 - 0.5;
        a.p = { x: e.p.x - e.rumbo.z * lado * M.ancho, z: e.p.z + e.rumbo.x * lado * M.ancho };
        f.rotation.y = Math.atan2(e.rumbo.x, e.rumbo.z);
        gesto = enAgua(B, a.p.x, a.p.z) && morfologia(a.especie)!.movimiento.gestos.includes("nadar") ? "nadar" : "andar";
      } else {
        a.a += (a.v * dt) / Math.max(1, a.r);
        a.p = { x: a.c.x + a.r * Math.cos(a.a), z: a.c.z + a.r * Math.sin(a.a) };
        f.rotation.y = Math.atan2(-Math.sin(a.a) * Math.sign(a.v), Math.cos(a.a) * Math.sign(a.v));
      }
      const suelo = this.alturaMalla(a.p.x, a.p.z);
      const largo = morfologia(a.especie)!.largo.valor * B.fuera;
      f.position.set(a.p.x, suelo < B.aguaY ? B.aguaY - (a.agua ? 0.25 : 0.35) * largo * 0.4 : suelo, a.p.z);
      a.f.animar(gesto, this.t);
    });
  }
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();

  /**
   * 2026-12-16 (Berón: los animales «pueden cazarse entre ellos»): each predator of the area (`B.caza`) hunts its prey
   * near it when hungry (the same hunger that comes and goes as with her): it stalks or waits, rushes, chases and brings
   * it down or gives up (fauna/domain/caza.ts); one busy with her (`tratos`) does not hunt.
   */
  private cazas(dt: number, tratos: ReadonlyMap<number, unknown>): void {
    const C = this.B.caza;
    if (!C) return;
    const vivas: PresaCerca[] = [];
    this.fauna.forEach((a, id) => {
      if (a.muerta === undefined) vivas.push({ id, especie: a.especie, x: a.p.x, z: a.p.z });
    });
    this.fauna.forEach((a, id) => {
      const c = C[a.especie];
      if (!c || a.muerta !== undefined || tratos.has(id)) return;
      const hambre = 0.5 + 0.3 * Math.sin(this.t / 240 + a.fase);
      const lejos = c.veM * this.B.fuera * 1.3;
      const cerca = vivas.filter((q) => q.id !== id && Math.abs(q.x - a.p.x) < lejos && Math.abs(q.z - a.p.z) < lejos);
      const r = pasoCaza(a.caza ?? inicioCaza(), c, a.p, cerca, hambre, dt, Math.random(), this.B.fuera);
      a.caza = r.estado;
      a.cazando = r;
      if (r.mata !== undefined) {
        const presa = this.fauna[r.mata]!;
        presa.muerta = this.t;
        presa.f.root.rotation.z = Math.PI / 2;
        if (Math.hypot(a.p.x - this.yo.x, a.p.z - this.yo.z) < 600) {
          const n = (k: string) => (this.B.nombres[k] ?? k).replace(/^una /, "la ").replace(/^un /, "el ");
          const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
          this.host.say(`${cap(n(a.especie))} ha cazado ${(this.B.nombres[presa.especie] ?? presa.especie)}`, 4);
        }
      }
      // When it is done, it wanders on from where it is.
      if (r.estado.fase === "busca" || r.estado.fase === "descansa") a.c = { x: a.p.x - a.r * Math.cos(a.a), z: a.p.z - a.r * Math.sin(a.a) };
    });
  }

  dispose(): void {
    this.host.walker.sigue(false);
    this.proteccion.dispose();
    this.host.camera.far = this.farAntes;
    this.host.camera.updateProjectionMatrix();
    // Only its own meshes (the figures share their blocks with the 1's: FiguraMorfologica.dispose lets go of theirs).
    for (const o of this.propios)
      o.traverse((q) => {
        const m = q as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      });
    for (const f of [this.gigante, this.madre, this.cria, ...this.fauna.map((a) => a.f)]) f.dispose();
  }
}

export const crearSegundaArea = (host: AreaHost): SegundaAreaEscena => new SegundaAreaEscena(host);
