import * as THREE from "three";
import { columnasIsla } from "@modules/aerial-sanctuary/data/columnas-reino";
import { TALLA_DRAGON, rondaDragon } from "@modules/aerial-sanctuary/data/dragon";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { TALLA_ICHTHYOTITAN, rondaIchthyotitan } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { ESCALA_QUETZAL, TALLA_QUETZAL, rondaQuetzal } from "@modules/aerial-sanctuary/data/quetzalcoatlus";
import { rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import type { RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { TALLA_KRAKEN, avanceKraken, chorroKraken, enRonda } from "@modules/aerial-sanctuary/domain/kraken";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { QUETZALCOATLUS } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_QUETZAL, GIROS_VUELO_QUETZAL } from "@modules/fauna/data/morfologia/esculturas";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import { GESTO_NOMBRE, type GestoId, type Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { LARGO_PROTECTOR } from "@modules/fauna/domain/protector";
import { INSIGNIAS, type InsigniaDef } from "@modules/insignias/data/insignias";
import { JEFES, type JefeFinal } from "@modules/jefes/data/jefes";
import type { FormaJefe } from "@modules/jefes/domain/forma";
import { poderDe } from "@modules/poderes/data/poderes";
import { COLOSAL, PLENA, cambiaTalla, energiaVisible } from "@modules/poderes/domain/talla";
import { NOMBRE_ELEMENTO } from "@modules/poderes/domain/poder";
import { escenario, nombreEscenario } from "@modules/levels/data/escenarios";
import { ABOMINACION } from "@modules/macrocosmos/data/grupos-fauna";
import { ABOMINACIONES, type Abominacion } from "@modules/macrocosmos/data/abominaciones";
import { CAMBIO, CATASTROFES, DEFENSA_CATASTROFE, FORMA, FORMAS, type CatastrofeDef, type Forma } from "@modules/macrocosmos/data/catastrofe";
import type { Grande } from "@modules/macrocosmos/data/ejercito";
import { hechizo } from "@modules/macrocosmos/data/hechizos";
import { ENTRENA, HECHIZOS_DE_FAUNA } from "@modules/macrocosmos/data/hechizos-fauna";
import { formaHumana } from "@modules/macrocosmos/data/formas-humanas";
import { NIVEL_TITAN, TITANES, type Titan } from "@modules/macrocosmos/data/titanes";
import { QUIMERA, QUIMERAS, type Quimera } from "@modules/macrocosmos/data/quimeras";
import { largoDe } from "@modules/macrocosmos/data/partida";
import { natalesDe } from "@modules/macrocosmos/domain/natales";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { LARGO_DRAGON_OASIS, RONDA_DRAGON_OASIS, TALLA_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { rondaDragonPolo } from "@modules/polo/data/dragon-hielo";
import { rondaDragonSabMap } from "@modules/sabana/domain/guardian";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { CatastrofeVista, urlGigante } from "./adapters/three/catastrofe-guerra";
import { DragonHieloVista } from "./adapters/three/dragon-hielo";
import { DragonOasis, MODELO_DRAGON_OASIS } from "./adapters/three/dragon-oasis";
import { DragonSabana, MODELO_DRAGON_SABANA } from "./adapters/three/dragon-sabana";
import { EspiritusJefe } from "./adapters/three/espiritus";
import { MANIFIESTO } from "./adapters/three/jefe-final";
import { CuerpoEsculpido, animarEspecie } from "./adapters/three/esculpido";
import { TALLA_UNIDAD, CRECE_LIBRE, TITAN_ALTO, titanCampo, POSES_GENTE, abominacionCampo, criaturaHumana, encaja, ligero, materialGuerra, quimeraCampo, urlLigero, type PoseGente } from "./adapters/three/guerra-modelos";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import type { PoderVista } from "./adapters/three/poder-guardian";
import { poderDeHuesos, poderDeKraken } from "./adapters/three/poderes-guardianes";
import { IchthyotitanVista } from "./adapters/three/s2-ichthyotitan";
import { DragonVista } from "./adapters/three/s3-dragon";
import { BESTIAS, Wendigo, urlLiberado, type CuerpoWendigo } from "./adapters/three/wendigo";
import { ALTURA_FIGURA_M } from "./jefes-escena";
import { KrakenS2 } from "./s2-kraken";

/**
 * THE CATALOGUE OF GUARDIANS, INSIGNIAS AND WENDIGOS (Berón 2026-12-27: «una sección que sea justo para ellos […] y en
 * lugar de mostrar por separado las formas, serían parte de sus modos»): each of them once, with its shapes as modes one
 * picks: a Wendigo, normal or unleashed; the natural catastrophe, giant or catastrophe; a guardian, on its round or at
 * rest. Nobody is listed by hand who is already in the game's data: the catastrophes come from their list (macrocosmos/data/catastrofe.ts), the
 * insignias from their list and the Wendigos from the final bosses (guardianes-catalogo.test.ts checks that no one is
 * missing). Shown by src/guardianes-galeria.ts (`?guardianes`), each with the body it has in the game.
 */
export type Parte = "guardianes" | "insignias" | "wendigos" | "quimeras" | "abominaciones" | "titanes";
export const PARTES: readonly { readonly id: Parte; readonly nombre: string }[] = [
  { id: "guardianes", nombre: "Guardianes" },
  { id: "insignias", nombre: "Insignias" },
  { id: "wendigos", nombre: "Wendigos" },
  { id: "quimeras", nombre: "Quimeras" },
  { id: "abominaciones", nombre: "Abominaciones" },
  { id: "titanes", nombre: "Titanes" },
];

/** What the stage shows: a body at the catalogue's size, standing on y = 0 or (`vuela`) with its middle there. */
export interface Sujeto {
  readonly root: THREE.Object3D;
  readonly vuela?: boolean;
  /** The ball that holds it (m) and how high its middle is. */
  readonly radio: number;
  readonly centro: number;
  /** How high it has gone up from there now (a bird flying). */
  readonly alza?: number;
  /** Someone on the game's skeleton: with its clothes and its animations (persona-mandos.ts). */
  readonly persona?: CubeFigure;
  /** The spirits of its animals, half manifested round it (a Wendigo): the stage puts them where it stands. */
  readonly espiritus?: EspiritusJefe;
  /** The files it waits for, while `esperando`. */
  readonly archivos: readonly string[];
  readonly esperando: boolean;
  /** A beast that can wear a work uniform (uniforme-bestia.ts): puts it on, or takes it off (undefined). */
  viste?(uniforme: UniformeId | undefined): void;
  /** What it can do, if it is no person; `hace` starts one. */
  readonly acciones?: readonly { readonly id: string; readonly nombre: string }[];
  hace?(accion: string): void;
  /** Changes to another of its modes by itself; without it, that mode is another body. */
  cambia?(modo: string): void;
  frame(dt: number): void;
  dispose?(): void;
}

export interface ModoCatalogo {
  readonly id: string;
  readonly nombre: string;
  /** What it is like in this mode. */
  readonly que: string;
  readonly datos: readonly (readonly [string, string])[];
}

export interface EntradaCatalogo {
  readonly id: string;
  readonly parte: Parte;
  readonly nombre: string;
  /** Its name in the strip and for the search, if it says more. */
  readonly rotulo?: string;
  /** What it is, over its data: «Guardián», «Catástrofe natural», «Insignia», «Wendigo». */
  readonly clase: string;
  readonly escenario: string;
  /** Its shapes; one alone is not a choice. */
  readonly modos: readonly ModoCatalogo[];
  /** Its picture in the strip: a species' figure, or its own (public/portada/guardian-<id>.webp). */
  readonly mini: { readonly especie: Morfologia } | { readonly imagen: string };
  /** Its page in the animals' catalogue, with its behaviours. */
  readonly animal?: string;
  /** What humans did to it, and where that is from. */
  readonly historia?: { /** Its heading, where it is not what we did to it. */ readonly titulo?: string; readonly texto: string; readonly fuentes: readonly string[] };
  crea(modo: string): Sujeto;
}

/** The sanctuary of an entry by name; a land there is only to fight on, by its own. */
export const santuarioDe = (id: string): string => (escenario(id) ? nombreEscenario(id) : (santuarioGuerra(id)?.nombre ?? id));
const metros = (v: number): string =>
  v >= 1000 ? `${(v / 1000).toLocaleString("es", { maximumFractionDigits: 1 })} km` : v < 0.1 ? `${(v * 1000).toLocaleString("es", { maximumFractionDigits: 1 })} mm` : `${v.toLocaleString("es", { maximumFractionDigits: 2 })} m`;
const veces = (v: number): string => `×${v.toLocaleString("es")}`;
const NADA: readonly string[] = [];

// ── The guardians ──
/** How long the longest side of a guardian is on the stage (m). */
const TALLA = 5;

/** Takes a body that goes round its scene, kilometres away, to the middle of the stage at the catalogue's size. */
class Traida {
  readonly root = new THREE.Group();
  private readonly quita = new THREE.Group();
  /** `cuerpo`, and what goes with it in the same frame (its power). */
  constructor(readonly k: number, ...cuerpo: readonly THREE.Object3D[]) {
    this.root.scale.setScalar(k);
    this.quita.matrixAutoUpdate = false;
    this.quita.add(...cuerpo);
    this.root.add(this.quita);
  }
  /** `m`: where it is in its scene now. */
  desde(m: THREE.Matrix4): void {
    this.quita.matrix.copy(m).invert();
    this.quita.matrixWorldNeedsUpdate = true;
  }
}

/** Its size in each mode: its own in its sanctuary, unless the mode is another size. */
const tallaEn = (modo: string, suya: number): number => (modo === "encogido" ? COLOSAL / PLENA : modo === "colosal" ? COLOSAL : suya);
/** How much smaller it is seen when all its energy is out (not 16 times: it would not be seen on the stage). */
const MENGUA = 0.3;
/** A guardian that changes size before one's eyes: it shrinks, and its energy comes out (modules/poderes/domain/talla.ts). */
class Talla {
  private largo: number;
  private hacia: number;
  constructor(private readonly suya: number, modo: string, private readonly caja: Traida, private readonly poder: PoderVista) {
    this.largo = this.hacia = tallaEn(modo, suya);
  }
  cambia(modo: string): void {
    this.hacia = tallaEn(modo, this.suya);
  }
  frame(dt: number): void {
    this.largo = cambiaTalla(this.largo, this.hacia, dt);
    this.poder.energia = energiaVisible(this.largo);
    this.caja.root.scale.setScalar(this.caja.k * (1 - MENGUA * this.poder.energia));
  }
}

/** One of those that go round on the dragon's round (aerial-sanctuary/domain/dragon.ts): its clock kept to the round or to the rest. */
function enSuRonda(id: Parameters<typeof poderDeHuesos>[0], modo: string, R: RondaDragon, v: { readonly root: THREE.Object3D; readonly eje: THREE.Object3D; update(t: number, descansa: boolean): void; readonly archivos?: readonly string[]; esperando?(): boolean }): Sujeto {
  const talla = Math.max(R.largo, R.envergadura);
  const poder = poderDeHuesos(id, v.eje);
  // (Where its body hangs from, so that both are in the same frame.)
  (v.eje === v.root ? undefined : v.root)?.add(poder.root);
  const caja = new Traida(TALLA / talla, ...(v.eje === v.root ? [v.root, poder.root] : [v.root]));
  // (The ice dragon takes 60 s down to its floe.)
  const llega = Math.max(R.transicionS, 60);
  const suya = new Talla(COLOSAL, modo, caja, poder);
  let descansa = modo === "descanso";
  let t = 0;
  const m = new THREE.Matrix4();
  const giro = new THREE.Matrix4();
  return {
    root: caja.root,
    vuela: true,
    radio: TALLA * 0.55,
    centro: 0,
    archivos: v.archivos ?? NADA,
    get esperando() {
      return !!v.esperando?.();
    },
    cambia(a) {
      suya.cambia(a);
      if (descansa !== (a === "descanso")) t = 0;
      descansa = a === "descanso";
    },
    frame(dt) {
      t += dt;
      v.update(descansa ? R.rondaS + llega + (t % (R.descansoS - 2 * llega)) : R.transicionS + (t % (R.rondaS - 2 * R.transicionS)), descansa);
      // Its place and its way are left behind; its banks and bows stay.
      const { position: p, rotation: g } = v.eje;
      caja.desde(m.makeTranslation(p.x, p.y, p.z).multiply(giro.makeRotationY(g.y)));
      suya.frame(dt);
      poder.acompana(t, dt, descansa);
    },
  };
}

function kraken(modo: string): Sujeto {
  const R = rondaKraken();
  const k = new KrakenS2(R, 0);
  const poder = poderDeKraken(k);
  const caja = new Traida(TALLA / TALLA_KRAKEN.total, k.root, poder.root);
  const suya = new Talla(TALLA_KRAKEN.total, modo, caja, poder);
  let acecha = modo === "descanso";
  let t = 0;
  let s = 0;
  const m = new THREE.Matrix4();
  const [x, y, z] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  return {
    root: caja.root,
    vuela: true,
    radio: TALLA * 0.55,
    centro: 0,
    archivos: NADA,
    esperando: false,
    cambia(a) {
      suya.cambia(a);
      acecha = a === "descanso";
    },
    frame(dt) {
      t += dt;
      if (!acecha) s += avanceKraken(dt, t);
      k.update(dt, t, s, acecha ? "acecha" : "ronda", acecha ? 0 : 1, !acecha && chorroKraken(t));
      // Seen from the middle of its body, the way it swims to the front and its back up.
      const f = enRonda(R, s - TALLA_KRAKEN.total / 2);
      m.makeBasis(x.set(-f.b.x, -f.b.y, -f.b.z), y.set(f.a.x, f.a.y, f.a.z), z.set(f.t.x, f.t.y, f.t.z)).setPosition(f.p.x, f.p.y, f.p.z);
      caja.desde(m);
      suya.frame(dt);
      poder.acompana(t, dt, acecha);
    },
  };
}

/** The oasis's dragon, on its own clock and way (modules/oasis/domain/dragon.ts): its bends and its wave stay, its trip is left behind. */
function dragonOasis(modo: string): Sujeto {
  const { rondaS, descansoS, transicionS } = RONDA_DRAGON_OASIS;
  const d = new DragonOasis();
  const poder = poderDeHuesos("dragon-oasis", d.root);
  const caja = new Traida(TALLA / LARGO_DRAGON_OASIS.value, d.root, poder.root);
  const suya = new Talla(LARGO_DRAGON_OASIS.value, modo, caja, poder);
  let descansa = modo === "descanso";
  let t = 0;
  const m = new THREE.Matrix4();
  const giro = new THREE.Matrix4();
  return {
    root: caja.root, vuela: true, radio: TALLA * 0.55, centro: 0, archivos: [MODELO_DRAGON_OASIS],
    get esperando() {
      return !d.montado;
    },
    cambia(a) {
      suya.cambia(a);
      if (descansa !== (a === "descanso")) t = 0;
      descansa = a === "descanso";
    },
    frame(dt) {
      t += dt;
      d.update((descansa ? rondaS : 0) + transicionS + (t % ((descansa ? descansoS : rondaS) - 2 * transicionS)));
      // From the middle of its length, which is behind the joint its root stands on.
      const { position: p, rotation: g } = d.root;
      caja.desde(m.makeTranslation(p.x, p.y, p.z).multiply(giro.makeRotationY(g.y)).multiply(giro.makeTranslation(0, 0, (TALLA_DRAGON_OASIS.delante - TALLA_DRAGON_OASIS.detras) / 2)));
      suya.frame(dt);
      poder.acompana(t, dt, descansa);
    },
  };
}

/** Each guardian, by the escenario of its law (levels/data/ley-santuarios.ts). */
interface GuardianDef {
  readonly escenario: string;
  readonly id: string;
  readonly nombre: string;
  /** From end to end (m). */
  readonly largo: number;
  readonly que: string;
  readonly descansa: string;
  readonly crea: (modo: string) => Sujeto;
}
const volador = (R: RondaDragon, v: DragonVista) => ({ root: v.root, eje: v.root, update: (t: number) => v.update(t), ronda: R });
const GUARDIANES: readonly GuardianDef[] = [
  {
    escenario: "sabana", id: "dragon-sabana", nombre: "El dragón de la Sabana", largo: LARGO_PROTECTOR,
    que: "De piedra y corteza, vuela alrededor de la tormenta de polvo", descansa: "Planea dormido, con las alas quietas.",
    crea: (modo) => {
      const R = rondaDragonSabMap();
      const d = new DragonSabana(R);
      return enSuRonda("dragon-sabana", modo, R, { root: d.root, eje: d.root, update: (t) => d.update(t), archivos: [MODELO_DRAGON_SABANA], esperando: () => !d.montado });
    },
  },
  {
    escenario: "polo-dragon", id: "dragon-hielo", nombre: "El dragón de hielo", largo: TALLA_DRAGON.largo,
    que: "De hielo y carámbanos, vuela por fuera de la ventisca", descansa: "Sentado en su témpano, mirando al polo.",
    crea: (modo) => {
      const R = rondaDragonPolo();
      const d = new DragonHieloVista(R);
      return enSuRonda("dragon-hielo", modo, R, { root: d.root, eje: d.vista.root, update(t, descansa) {
        // Its floe waits for it on the sea, far below its round.
        d.tempano.visible = descansa;
        d.update(t);
      } });
    },
  },
  {
    escenario: "nave", id: "kraken", nombre: "El kraken", largo: TALLA_KRAKEN.total,
    que: "Un pulpo gigante de catorce brazos y cabeza enorme: nada a chorro por toda la nave", descansa: "De noche acecha quieto, oscuro y erizado.",
    crea: kraken,
  },
  {
    escenario: "fondo", id: "ichthyotitan", nombre: "El Ichthyotitan", largo: TALLA_ICHTHYOTITAN.largo,
    que: "Un reptil marino del Triásico: el plancton que roza se enciende en su piel", descansa: "Avanza despacio, casi sin mover la cola.",
    crea: (modo) => {
      const R = rondaIchthyotitan();
      const v = new IchthyotitanVista(R);
      return enSuRonda("ichthyotitan", modo, R, { root: v.root, eje: v.root, update: (t) => v.update(t) });
    },
  },
  {
    escenario: "reino", id: "dragon", nombre: "El dragón de las nubes", largo: TALLA_DRAGON.largo,
    que: "Su cuerpo es una nube con rayos por dentro: vuela alrededor de los molinos", descansa: "Planea dormido en lo alto, como la fragata.",
    crea: (modo) => {
      const R = rondaDragon(buildLayout(1.5, "nubes"), buildMolinos("reino", 1.5));
      return enSuRonda("dragon", modo, R, volador(R, new DragonVista(R)));
    },
  },
  {
    escenario: "isla", id: "quetzalcoatlus", nombre: "El Quetzalcoatlus", largo: TALLA_QUETZAL.largo,
    que: "El mayor animal que ha volado, un pterosaurio: ronda las columnas de los molinos", descansa: "Planea dormido, con las alas abiertas.",
    crea: (modo) => {
      const R = rondaQuetzal(buildMolinos("isla", 1.5, columnasIsla(1.5)));
      return enSuRonda("quetzalcoatlus", modo, R, volador(R, new DragonVista(R, { morf: QUETZALCOATLUS, escala: ESCALA_QUETZAL, nombre: "quetzalcoatlus-guardian", boca: 0.04, escultura: ESCULTURA_QUETZAL, giros: GIROS_VUELO_QUETZAL })));
    },
  },
  {
    escenario: "oasis", id: "dragon-oasis", nombre: "El dragón del oasis", largo: LARGO_DRAGON_OASIS.value,
    que: "Largo como una anguila, de branquias rosadas como el proteo, piel de travertino y musgo en el lomo: vuela por la caverna sin mover el cuerpo", descansa: "Dormido, a la deriva bajo la bóveda.",
    crea: dragonOasis,
  },
  {
    // (Our proposal: Berón has not named the guardian of earth medio yet.)
    escenario: "earth-medium", id: "tiranosaurio-colosal", nombre: "El tiranosaurio colosal", largo: LARGO_PROTECTOR,
    que: "De tierra, raíces y piedra, con un bosque de coníferas creciéndole en el lomo: no vuela, pasa a zancadas por encima de todo", descansa: "Quieto como una colina, con los árboles en paz.",
    crea: tiranosaurioColosal,
  },
];

/** The one that walks, in the poses of its war model. */
function tiranosaurioColosal(modo: string): Sujeto {
  const s = enPoses("tiranosaurio-colosal", quimeraCampo("tiranosaurio-colosal"), { radio: TALLA * 0.55, centro: TALLA * 0.3, mide: (g) => caja(g).max.z - caja(g).min.z });
  s.hace?.(modo === "descanso" ? "quieta" : "anda");
  return s;
}

/** What its power is made of, in a line. */
function poderEnPalabras(id: string): string {
  const p = poderDe(id)!;
  const emite = [p.rayos && "rayos", p.ondas && "ondas de energía"].filter(Boolean).join(" y ");
  return `aura, ${emite} y fantasmas de su zona: ${[...new Set(p.fantasmas)].map((f) => NOMBRE_ELEMENTO[f]).join(", ")}`;
}

/** What is said of its size and its energy when it is `largo` m long. */
function datosTalla(id: string, largo: number): ModoCatalogo["datos"] {
  const e = energiaVisible(largo);
  return [
    ["Tamaño", e ? `${metros(Math.round(largo))}: ${Math.round(COLOSAL / largo)} veces menor que su tamaño colosal` : `${metros(largo)}: colosal, como todos los guardianes`],
    ["Su poder", e ? poderEnPalabras(id) : "su cuerpo colosal lo esconde dentro; al encogerse, se ve"],
  ];
}

const guardian = (g: GuardianDef): EntradaCatalogo => {
  const datos = datosTalla(g.id, g.largo);
  return {
    id: g.id,
    parte: "guardianes",
    nombre: g.nombre,
    clase: "Guardián",
    escenario: g.escenario,
    modos: [
      { id: "ronda", nombre: "De guardia", que: `${g.que}.`, datos },
      { id: "descanso", nombre: "Descansando", que: g.descansa, datos },
      // The other size: shrunk, or for the one that lives shrunk, colossal.
      energiaVisible(g.largo)
        ? { id: "colosal", nombre: "Colosal", que: "A su tamaño entero, el que no cabe en su caverna.", datos: datosTalla(g.id, COLOSAL) }
        : { id: "encogido", nombre: "Encogido", que: "Se encoge donde le conviene, como en las guerras: su energía sale a la vista.", datos: datosTalla(g.id, COLOSAL / PLENA) },
    ],
    mini: { imagen: g.id },
    crea: g.crea,
  };
};

// ── The guardians that are a natural catastrophe ──
const NOMBRE_FORMA: Readonly<Record<Forma, string>> = { gigante: "Gigante", catastrofe: "Catástrofe" };
const QUE_FORMA: Readonly<Record<Forma, string>> = {
  gigante: "Golpea más fuerte, en poco sitio.",
  catastrofe: "Alcanza a todos los que tiene alrededor, con menos fuerza.",
};
/** The storm is some 40 m across in the war: the stage's metres for each of them. */
const K_CATASTROFE = 0.16;
/** How often it strikes, struck again and again (s). */
const GOLPE_S = 2.2;

function catastrofe(s: CatastrofeDef): EntradaCatalogo {
  return {
    id: `catastrofe-${s.escenario}`,
    parte: "guardianes",
    nombre: s.nombre,
    rotulo: `${s.nombre} (catástrofe natural)`,
    clase: "Guardián catástrofe natural",
    escenario: s.escenario,
    modos: FORMAS.map((f) => ({
      id: f,
      nombre: NOMBRE_FORMA[f],
      que: `${s.es[f]} ${QUE_FORMA[f]}`,
      datos: [
        ["Fuerza de cada golpe", `${veces(FORMA[f].fuerza * DEFENSA_CATASTROFE.fuerza)} la de su nivel`],
        ["Energía", `${veces(DEFENSA_CATASTROFE.energia)} la de su nivel: la defensa más poderosa de su santuario`],
        ["Alcance del golpe", `${FORMA[f].radioM} m alrededor de ${FORMA[f].centro === "blanco" ? "a quien golpea" : "sí misma"}`],
        ...(f === "gigante" ? [["Su poder", poderEnPalabras(`catastrofe-${s.escenario}`)] as const] : []),
        ["Paso", `${veces(FORMA[f].paso)}, sin salir de su base principal`],
      ],
    })),
    mini: { imagen: `catastrofe-${s.escenario}` },
    crea(modo) {
      const v = new CatastrofeVista(s.modelo, materialGuerra());
      const root = new THREE.Group();
      root.scale.setScalar(K_CATASTROFE);
      root.add(v.root);
      let forma = modo as Forma;
      let cambia = 0;
      let accion = "quieta";
      let t = 0;
      return {
        root,
        radio: 2.8,
        centro: 1.5,
        archivos: [urlGigante(s.modelo)],
        get esperando() {
          return !v.listo;
        },
        acciones: [{ id: "quieta", nombre: "Quieta" }, { id: "anda", nombre: "Andar" }, { id: "golpea", nombre: "Golpear" }],
        hace(a) {
          accion = a;
          t = 0;
        },
        // Its own spell: one shape turns into the other.
        cambia(a) {
          if (a !== forma) cambia = CAMBIO.duraS - cambia;
          forma = a as Forma;
        },
        frame(dt) {
          t += dt;
          cambia = Math.max(0, cambia - dt);
          v.frame(dt, { x: 0, z: 0, yaw: 0, forma, cambia, andando: accion === "anda", golpe: accion === "golpea" ? t % GOLPE_S : Infinity });
        },
      };
    },
  };
}

// ── The insignias ──
function insignia(i: InsigniaDef): EntradaCatalogo {
  const m = figuraDeEspecie(i.especie)!;
  return {
    id: i.id,
    parte: "insignias",
    nombre: i.nombre,
    clase: i.principal ? "Insignia principal" : "Insignia",
    escenario: i.escenario,
    modos: [{ id: "adulto", nombre: "Adulto", que: `Lo que le hemos hecho: ${i.explotada}.`, datos: [["Especie", `<i>${m.latin}</i>`], ["Tamaño real", metros(m.largo.valor)]] }],
    mini: { especie: m },
    animal: m.id,
    historia: { texto: i.explotada, fuentes: i.fuentes.map((f) => f.texto) },
    crea() {
      const fig = new FiguraMorfologica(m, { escala: 2 / m.largo.valor });
      const esc = ESCULTURAS_GALERIA[m.id];
      const cuerpo = esc && new CuerpoEsculpido(fig, esc);
      const { gestos } = m.movimiento;
      let gesto: GestoId = gestos[0]!;
      let t = 0;
      animarEspecie(fig, gesto, 0);
      cuerpo?.update();
      const caja = new THREE.Box3().setFromObject(fig.root);
      return {
        root: fig.root,
        radio: caja.getBoundingSphere(new THREE.Sphere()).radius,
        centro: Math.max(0.45, caja.getCenter(new THREE.Vector3()).y),
        get alza() {
          return fig.altura;
        },
        archivos: NADA,
        esperando: false,
        acciones: gestos.map((g) => ({ id: g, nombre: GESTO_NOMBRE[g] })),
        hace: (a) => void (gesto = a as GestoId),
        frame(dt) {
          t += dt;
          animarEspecie(fig, gesto, t);
          cuerpo?.update();
        },
        dispose: () => fig.dispose(),
      };
    },
  };
}

// ── The Wendigos ──
/** Those whose freed form is a beast with its own bones (adapters/three/wendigo.ts). */
export { BESTIAS };
/** Who wears a Wendigo's form on the game's skeleton (personFigure's name), if someone does; the first, by his name alone. */
export const figuraWendigo = (j: JefeFinal, forma: FormaJefe): string | undefined => (forma === "humana" ? (j.figuras?.humana ?? "Wendigo") : j.figuras?.liberada);

const AQUI = () => ({ x: 0, z: 0, rumbo: 0 });
function bestia(cuerpo: CuerpoWendigo, alto: number, espiritus: EspiritusJefe): Sujeto {
  const w = new Wendigo(alto / WENDIGO.altoM.value, undefined, AQUI, { vueloM: 0, zancadaS: ZANCADA_HEROE_S }, cuerpo);
  w.quieta = w.enTierra = true;
  void w.listo.then(() => w.root.traverse((o) => void ((o as THREE.Mesh).isMesh && (o.castShadow = true))));
  return {
    root: w.root,
    radio: alto * 0.62,
    centro: alto * 0.5,
    espiritus,
    archivos: [urlLiberado(cuerpo.modelo)],
    get esperando() {
      return !w.vestido;
    },
    acciones: [{ id: "de-pie", nombre: "De pie" }, { id: "andar", nombre: "Andar" }],
    hace: (a) => void (w.quieta = a !== "andar"),
    viste: (u) => void w.viste(u),
    frame: (dt) => w.frame(dt),
  };
}

function wendigo(j: JefeFinal): EntradaCatalogo {
  const alto = (f: FormaJefe): ModoCatalogo["datos"] => [["Altura", metros(j.alto[f])]];
  return {
    id: j.id,
    parte: "wendigos",
    // (The pole's have no surname in the game; beside the savannah's, theirs.)
    nombre: j.escenario === "polo-dragon" ? `${j.nombre} del Polo` : j.nombre,
    clase: "Wendigo",
    escenario: j.escenario,
    modos: [
      { id: "humana", nombre: "Normal", que: "Su forma humana, la de los tiempos de paz.", datos: alto("humana") },
      { id: "liberada", nombre: "Desatada", que: "Su forma liberada: más grande y más poderosa.", datos: alto("liberada") },
    ],
    mini: { imagen: j.id },
    crea(modo) {
      const forma = modo as FormaJefe;
      const quien = figuraWendigo(j, forma);
      // (As in its sanctuary, adapters/three/jefe-final.ts, with fewer strands of light: here one looks at the body.)
      const espiritus = new EspiritusJefe({ animales: j.espiritus[forma], luz: j.luz, alto: j.alto[forma], hasta: MANIFIESTO[forma], hebras: 9 });
      if (!quien) return bestia(BESTIAS[j.id]!, j.alto[forma], espiritus);
      const fig = personFigure(quien, true);
      // (As tall as in its sanctuary: src/jefes-escena.ts.)
      const sitio = new THREE.Group();
      sitio.scale.setScalar(j.alto[forma] / ALTURA_FIGURA_M);
      sitio.add(fig.root);
      return {
        root: sitio,
        radio: j.alto[forma] * 0.62,
        centro: j.alto[forma] * 0.5,
        persona: fig,
        espiritus,
        get archivos() {
          return fig.archivos;
        },
        get esperando() {
          return fig.esperando;
        },
        // (Moved by its own controls: persona-mandos.ts.)
        frame() {},
      };
    },
  };
}

// ── The chimeras and the abominations ──
const caja = (g: THREE.BufferGeometry): THREE.Box3 => {
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox!;
};
/** A creature of the field with a mesh for each pose (tools/blender/quimeras.py, abominaciones.py, titanes.py): still, walking or striking. */
function enPoses(archivo: string, poses: Promise<Readonly<Record<PoseGente, THREE.BufferGeometry>>>, talla: { readonly radio: number; readonly centro: number; readonly mide: (quieto: THREE.BufferGeometry) => number }): Sujeto {
  const root = new THREE.Group();
  const mallas = new Map<PoseGente, THREE.Mesh>();
  const mat = materialGuerra();
  void poses.then((g) => {
    // (All of them to the catalogue's size, whatever the war draws them at.)
    root.scale.setScalar(TALLA / talla.mide(g.quieto));
    for (const p of Object.keys(g) as PoseGente[]) {
      const m = new THREE.Mesh(g[p], mat);
      m.castShadow = true;
      m.visible = p === "quieto";
      mallas.set(p, m);
      root.add(m);
    }
  }, (err: unknown) => console.warn("catálogo:", archivo, err));
  let accion = "quieta";
  let t = 0;
  return {
    root,
    radio: talla.radio,
    centro: talla.centro,
    archivos: [urlLigero(archivo)],
    get esperando() {
      return !mallas.size;
    },
    acciones: [{ id: "quieta", nombre: "Quieta" }, { id: "anda", nombre: "Andar" }, { id: "golpea", nombre: "Golpear" }],
    hace(a) {
      accion = a;
      t = 0;
    },
    frame(dt) {
      t += dt;
      const pose: PoseGente = accion === "anda" ? (Math.sin(t * 6) > 0 ? "paso1" : "paso2") : accion === "golpea" && t % 1.5 < 0.6 ? "hechizo" : "quieto";
      for (const [p, m] of mallas) m.visible = p === pose;
    },
    dispose: () => mat.dispose(),
  };
}

/** The spells a being of the map carries in the wars, the passive one with which it trains its group the last. */
const hechizosDeFauna = (escenario: string, grande: Grande): readonly (readonly [string, string])[] => [
  ...(HECHIZOS_DE_FAUNA[escenario]?.[grande] ?? []).map((id) => hechizo(id)!).map((h) => [`${h.icono} ${h.nombre}`, h.da] as const),
  ...natalesDe({ especie: grande, grande, nivel: (grande === "quimera" ? QUIMERA : ABOMINACION).nivel }).map((h) => [`${h.icono} ${h.nombre}`, h.da] as const),
  [`${ENTRENA.icono} ${ENTRENA.nombre}`, ENTRENA.da],
];

/** The person it is until it frees itself (docs/design/macrocosmos.md §7.8d), with each thing of its own and whom it comes from. */
const modoHumano = (id: string, nombreDe: (de: string) => string): ModoCatalogo => ({
  id: "humana",
  nombre: "Normal",
  que: "Su forma humana: así anda por el campo hasta que un reto la deja por debajo de la mitad de su energía.",
  datos: formaHumana(id)!.distintivos.map((d) => [nombreDe(d.de), `${d.que[0]!.toUpperCase()}${d.que.slice(1)}`] as const),
});
const LIBERADA = { id: "liberada", nombre: "Liberada" } as const;
const SE_LIBERA = ["🔥 Forma liberada", "Recupera toda su energía y sus golpes y hechizos valen el doble, hasta que acaba el reto"] as const;
const comoPersona = (id: string): Sujeto => enPoses(`${id}-humano`, criaturaHumana(id, POSES_GENTE), { radio: TALLA * 0.66, centro: TALLA * 0.56, mide: () => 1 });

/** Each as the war draws it, in its poses. */
function quimera(q: Quimera): EntradaCatalogo {
  return {
    id: q.id,
    parte: "quimeras",
    nombre: q.nombre,
    clase: "Quimera",
    escenario: q.escenario,
    modos: [
      modoHumano(q.id, (x) => figuraDeEspecie(x)?.nombre ?? x),
      {
        ...LIBERADA,
        que: `${q.que} En las guerras va una con cada manada.`,
        datos: [
          ["Nivel", String(QUIMERA.nivel)],
          ["Largo", metros(largoDe(QUIMERA.nivel))],
          ["Energía", `${QUIMERA.energia}, como una insignia`],
          SE_LIBERA,
          ...hechizosDeFauna(q.escenario, "quimera"),
          ...q.mezcla.map((m) => [figuraDeEspecie(m.especie)?.nombre ?? m.especie, m.da] as const),
        ],
      },
    ],
    mini: { imagen: q.id },
    crea: (modo) => modo === "humana" ? comoPersona(q.id) : enPoses(q.id, quimeraCampo(q.id), { radio: TALLA * 0.55, centro: TALLA * 0.27, mide: (g) => caja(g).max.z - caja(g).min.z }),
  };
}

/** An abomination, as the war draws it. */
function abominacion(a: Abominacion): EntradaCatalogo {
  return {
    id: a.id,
    parte: "abominaciones",
    nombre: a.nombre,
    clase: "Abominación",
    escenario: a.escenario,
    modos: [
      modoHumano(a.id, (x) => a.mezcla.find((m) => m.especie === x)?.nombre ?? figuraDeEspecie(x)?.nombre ?? x),
      {
        ...LIBERADA,
        que: `${a.que} Mezcla de la fauna y la flora de su tierra, con forma humanoide.`,
        datos: [["Nivel", String(ABOMINACION.nivel)], ["Energía", String(ABOMINACION.energia)], SE_LIBERA, ...hechizosDeFauna(a.escenario, "abominacion"), ...a.mezcla.map((m) => [m.nombre ?? figuraDeEspecie(m.especie)?.nombre ?? m.especie, m.da] as const)],
      },
    ],
    mini: { imagen: a.id },
    crea: (modo) => modo === "humana" ? comoPersona(a.id) : enPoses(a.id, abominacionCampo(a.id), { radio: TALLA * 0.62, centro: TALLA * 0.5, mide: (g) => caja(g).max.y }),
  };
}

/** A titan, with what is real of its world. */
function titan(t: Titan): EntradaCatalogo {
  return {
    id: t.id,
    parte: "titanes",
    nombre: t.nombre,
    clase: "Titán",
    escenario: t.escenario,
    modos: [
      modoHumano(t.id, (x) => x),
      {
        ...LIBERADA,
        que: `${t.que} Un cuerpo de cielo estrellado con un mundo del Sistema Solar por cabeza y coraza.`,
        datos: [["Nivel", String(NIVEL_TITAN)], SE_LIBERA, ["Alto", metros(TITAN_ALTO * CRECE_LIBRE)], ["Mundo", t.astro], ...natalesDe({ especie: t.id, grande: "titan", nivel: NIVEL_TITAN }).map((h) => [`${h.icono} ${h.nombre}`, h.da] as const), ...t.rasgos.map((r) => [r.rasgo, r.da] as const)],
      },
    ],
    historia: { titulo: "Lo real de su mundo", texto: t.rasgos.map((r) => `${r.rasgo}: ${r.real[0]!.toLowerCase()}${r.real.slice(1)}`).join(". "), fuentes: [...new Set(t.rasgos.map((r) => r.fuente))] },
    mini: { imagen: t.id },
    crea: (modo) => modo === "humana" ? comoPersona(t.id) : enPoses(t.id, titanCampo(t.id), { radio: TALLA * 0.62, centro: TALLA * 0.5, mide: (g) => caja(g).max.y }),
  };
}

export const CATALOGO_GUARDIANES: readonly EntradaCatalogo[] = [
  ...GUARDIANES.map(guardian),
  ...CATASTROFES.map(catastrofe),
  ...INSIGNIAS.map(insignia),
  ...JEFES.map(wendigo),
  // (Those of the sanctuaries whose war map there is.)
  ...QUIMERAS.filter((q) => santuarioGuerra(q.escenario)).map(quimera),
  ...ABOMINACIONES.filter((a) => santuarioGuerra(a.escenario)).map(abominacion),
  ...TITANES.filter((t) => santuarioGuerra(t.escenario)).map(titan),
];
