import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EDIFICIOS, edificio, nivel, type Profesion, type Rol } from "@modules/macrocosmos/data/ejercito";
import { NEVAEH } from "@modules/macrocosmos/data/heroes";
import { hechizo } from "@modules/macrocosmos/data/hechizos";
import { colosalesDe, comandanteDe, mismosMinis, origenDe, santuarioGuerra, sobreNube } from "@modules/macrocosmos/data/santuarios-guerra";
import { COMANDANTE } from "@modules/macrocosmos/data/mapa";
import type { Receta } from "@modules/personajes/domain/receta";
import { LIBERADA, OFICIOS, PARTIDA, altoDe } from "@modules/macrocosmos/data/partida";
import { NATALES } from "@modules/macrocosmos/data/natales";
import { radioNatal, type Nacido } from "@modules/macrocosmos/domain/natales";
import { ROL, ROLES } from "@modules/macrocosmos/data/roles";
import type { Animal } from "@modules/macrocosmos/domain/fauna-campo";
import type { Recuerdo } from "@modules/macrocosmos/domain/niebla";
import { CAMBIO_S, suave } from "@modules/jefes/domain/forma";
import { claseDe, enCampo, radioDe, solidezDe, vuela, type Burbuja, type EdificioGuerra, type Partida, type Suceso, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { AgujerosGuerra } from "./agujero-guerra";
import { CatastrofeVista, piezasGigante } from "./catastrofe-guerra";
import type { PoderVista } from "./poder-guardian";
import { EN_GUERRA, poderDeLigero } from "./poderes-guardianes";
import { DUELO_FAUNA } from "@modules/macrocosmos/data/duelos-fauna";
import { TITAN } from "@modules/macrocosmos/data/neutrales";
import { energiaLlena } from "@modules/macrocosmos/domain/duelos-fauna";
import { comandanteAgua } from "./comandante-guerra";
import { MINI_PROPIO, MinisGuerra } from "./solar-guerra";
import { CampoGuerra, HONDO } from "./guerra-campo";
import { NieblaVista } from "./guerra-niebla";
import { FLOTA_BURBUJA, MarGuerra, formaBurbuja, inclina, materialBurbuja, tallaBurbuja } from "./mar-guerra";
import { Completos } from "./guerra-completos";
import { GenteLigera, pielPorInstancia } from "./guerra-gente";
import { marcaRol } from "./guerra-roles";
import { nave, vehiculo, type FormaVehiculo, type Marcha } from "./guerra-vehiculos";
import { CuerposTuristas, pasoDe } from "./turistas-vista";
import { TURISTAS_VISTOS, fila, paseo, type TuristaVisto } from "@modules/macrocosmos/domain/turistas-guerra";
import { INCENDIO, TERMINAL } from "@modules/macrocosmos/data/turismo";
import { CARGAS, EN_MANOS, formaCarga } from "./guerra-cargas";
import { cargaDe, uniformeDeFaena } from "@modules/macrocosmos/domain/jornada-guerra";
import { ROPA_OFICIO } from "@modules/personajes/data/piezas";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Carga } from "@modules/macrocosmos/data/jornada-guerra";
import { GENTE_ALTO, JEFE_HUMANO_ALTO, POSES_AGUA, POSES_GENTE, TALLA_UNIDAD, abominacionCampo, animalCampo, quimeraCampo, titanCampo, criaturaHumana, aparte, cristalPuesto, edificioPuesto, encaja, gente, genteAgua, heroe, heroeAgua, heroeVestido, insignia, jefeHumano, jefeHumanoAgua, ligero, maestro, maestroAgua, mapaDe, materialConMapa, materialGuerra, materialVidrio, nubeSuelo, pozaHielo, sitiosDe, sitiosPuestos, tallaEdificio, type PoseAgua, type SitioMini, especieMaestro, avioDe } from "./guerra-modelos";
import { modeloDePersona } from "./persona-modelo";

/**
 * A MATCH DRAWN (modules/macrocosmos/domain/partida.ts): it reads the match each frame and draws it, instanced: one call
 * for all the buildings of a kind, one for all the people of a kind in a pose. It decides nothing. It draws what ONE side
 * (`yo`) knows: whoever it sees now, and the rivals' buildings as it last saw them (domain/niebla.ts).
 */
export const COLOR_PROFESION: Readonly<Record<Profesion, number>> = {
  constructor: 0xf2a33a, agricultor: 0x7fbf4d, cientifico: 0xf4f7fb, ingeniero: 0x8f9bb0, guerrero: 0xc8453b, adepto: 0x4fb7ff,
  estratega: 0x6d4fb3, medico: 0x3fc79a, explorador: 0xc98a4a, piloto: 0xffc83a, simbiosis: 0x3fc7d6,
};
/** How much bigger a building is drawn for each step it has grown. */
const CRECE = 0.08;

export const ICONO_EDIFICIO: Readonly<Record<string, string>> = {
  principal: "🏛️", residencias: "🏠", campos: "🍎", invernadero: "☀️", taller: "⚙️", depuradora: "💧", convivencia: "🤝",
  comandante: "🌳", "comandante-fuego": "🔥", biblioteca: "🔬", hospital: "➕", gimnasio: "💪", terminal: "🛬",
};

/** The picture of a building, as its sanctuary has it. */
const iconoDe = (tipo: string, santuario: string): string => (tipo === "comandante" ? (santuarioGuerra(santuario)?.comandante ?? santuarioGuerra(santuario)?.colosal)?.icono : undefined) ?? ICONO_EDIFICIO[tipo] ?? "•";

/** How many people there may be on the biggest map: its population (8 places × `POBLACION.porPlaza`) and the heroes, whom nobody counts. */
const CAP_GENTE = 880;
/** And how many buildings, of one model and in all: with 400 people to house, a side raises dozens of Residencias. */
const CAP_MODELO = 128;
const CAP_EDIFICIOS = 480;
const CAP_DESTELLOS = 320;
const VUELO_S = 0.32;
/** How far from someone what is drawn of them may reach (m): the ring of a spell, or a guardian up in the air. */
const ANCHO_UNIDAD_M = 42;
const _vista = new THREE.Frustum();
const _bola = new THREE.Sphere();
/** How far behind its middle the camera stands, in times its height (it never turns). */
export const CAMARA_FUGA = 0.78;
const GUARDIAN_ALTO = 16;
/** The guardians that beat wings; the others are carried by their impulses, still (magia/domain/impulso.ts: flying is not swimming). */
const CON_ALAS: ReadonlySet<string> = new Set(["dragon", "dragon-hielo"]);
/** A flying guardian's impulses: how often (s), and the colour of the air they throw. */
const IMPULSO_GUARDIAN = { cadaS: 1.1, color: 0x9fdcff } as const;
/** Nevaeh's own colour, her portrait's place among the sides' (she is nobody's), and how long her coming is seen (s). */
const NEVAEH_COLOR = 0xe6a8ff;
const NEVAEH_BANDO = -1;
const LLEGA_S = 1.6;
/** How high in the sky a titan is first seen, coming down (m). */
const TITAN_CAE_M = 130;

/** How many times bigger than at the first level one stands at each, whoever they are (data/partida.ts `altoDe`). */
const crecida = (n: number): number => altoDe(n) / altoDe(1);
/** What a guardian, a giant already, grows with each level over the one it is born with. */
const CRECE_GUARDIAN = 0.08;
/** One of Nevaeh's that is still a person: as tall as anyone of its level. Freed, a titan grows as a final boss does, and the others are the creatures they were (§7.8d). */
const personaM = (a: Animal): number => altoDe(a.nivel);
/** How many times its kind's own size (`TALLA_UNIDAD`) someone has at their level. */
const talla = (u: UnidadGuerra, humano = !!u.secundario && !u.liberado): number => {
  const c = claseDe(u);
  if (c === 5) return (altoDe(u.nivel) * (humano ? 1 : LIBERADA)) / (humano ? TALLA_UNIDAD.jefeHumano : TALLA_UNIDAD.jefe);
  return c === 4 ? 1 + (u.nivel - c) * CRECE_GUARDIAN : altoDe(u.nivel) / altoDe(c);
};
/** How tall an abomination stands (m): a freed form, like the Wendigos'. */
const altoAbominacion = (a: Animal): number => altoDe(a.nivel) * LIBERADA;
/** How wide one is on the ground (m), and how near a tap counts as theirs. */
const pisa = (u: UnidadGuerra): number => (u.heroe || (u.secundario && !u.liberado) ? 1.9 * crecida(u.nivel) : [0, 1.7, 2.9, 5.6, 7.2, 5.6][claseDe(u)]! * talla(u));
const alcanza = (u: UnidadGuerra): number => (u.heroe || (u.secundario && !u.liberado) ? pisa(u) : [0, 1.5, 2.6, 4.8, 8, 4.8][claseDe(u)]! * talla(u));
/** The masters with a figure of their own; the others wear their animal's alone. */
/** How high its energy bar goes over someone `k` times their kind's size (m). */
const altoBarra = (u: UnidadGuerra, k: number, humano = !!u.secundario && !u.liberado): number =>
  humano ? JEFE_HUMANO_ALTO * k + 0.9 : [0, GENTE_ALTO * k + 0.9, TALLA_UNIDAD.maestro * k + 1.6, TALLA_UNIDAD.insigniaAlto * k + 0.5, GUARDIAN_ALTO + 7 * k, TALLA_UNIDAD.jefe * k + 2][claseDe(u)]!;
/** The instances a master is drawn with: its species and its role; a sorcerer's, its sanctuary's too, for its sphere is of that colour. */
const claveMaestro = (especie: string, u: UnidadGuerra, santuario: string): string => `2|${especie}|${u.profesion}|${u.profesion === "adepto" ? santuario : ""}`;

interface Destello { readonly de: readonly [number, number]; readonly a: readonly [number, number]; readonly color: THREE.Color; readonly r: number; readonly cuerpo: boolean; /** The blow lands on all within this (m). */ readonly area?: number; /** How high over the ground it lands (a floating building). */ readonly alto?: number; t: number }

/** Who swims, of the animals of the trench's floor (aerial-sanctuary/data/fondo-hadal.ts); the others walk on it. */
const NADAN: ReadonlySet<string> = new Set(["pez-caracol-hadal", "bassozetus", "enypniastes", "hirondellea-dubia", "eurythenes-andhakarae", "bathycallisoma-schellenbergi", "quimera-fondo"]);
/** And who flies: how high over the ground (m). */
const VUELAN: Readonly<Record<string, number>> = { "murcielago-cueva": 5.5, meganeura: 3.5, mazothairos: 2.5 };
/** The rings of the water where someone crosses the barrier. */
const CRUZA = new THREE.Color(0xc8f4ff);
/** The radius of the bubble someone goes in under water, in times how tall they are: with room for what they carry. */
const BURBUJA_PERSONA = 0.68;
/** How someone is in the water now: whether they swim, how much higher their energy bar goes, how high they are, how far they lean, and the bubble they go in, if they do: how high its middle and how big. */
interface Nado { readonly nada: boolean; readonly alza: number; readonly y: number; readonly cabeceo: number; readonly pompa?: { readonly y: number; readonly r: number } }
const EN_SECO: Nado = { nada: false, alza: 0, y: 0, cabeceo: 0 };
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const Y = new THREE.Vector3(0, 1, 0);

/**
 * The rainbow krill over a key place of the Solar's land: a ring over the plots (37 m from the middle) and a smaller one
 * inside, the other way, above what is built there (m; ours).
 */
const KRILL_CLAVE = { largoM: 10, fuera: { n: 9, r: 37, y: 22 }, dentro: { n: 5, r: 15, y: 16 } } as const;

/** How far up and aside the terminal's craft is first seen (m),. */
const VIENE_M = { alto: 46, lado: 62 } as const;
/** Someone with their hat, as tall as the game's figure stands, m; and their two steps on the field. */
const TURISTA_M = { alto: 1.85, zancada: 4.6 } as const;
/** How soon a vehicle drawn catches up with where the match, by tenths of a second, has it. */
const SIGUE = 11;

/** An instanced mesh filled anew each frame. */
class Tanda {
  readonly mesh: THREE.InstancedMesh;
  n = 0;
  constructor(g: THREE.BufferGeometry, m: THREE.Material, readonly cap: number, color = false) {
    this.mesh = new THREE.InstancedMesh(g, m, cap);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    if (color) this.mesh.setColorAt(0, _c.set(0xffffff));
  }
  pon(x: number, y: number, z: number, yaw: number, sx: number, sy = sx, sz = sx, color?: THREE.Color): void {
    if (this.n >= this.cap) return;
    this.mesh.setMatrixAt(this.n, _m.compose(_v.set(x, y, z), _q.setFromAxisAngle(Y, yaw), _s.set(sx, sy, sz)));
    if (color) this.mesh.setColorAt(this.n, color);
    this.n++;
  }
  /** One wherever that matrix says. */
  ponM(m: THREE.Matrix4, color?: THREE.Color): void {
    if (this.n >= this.cap) return;
    this.mesh.setMatrixAt(this.n, m);
    if (color) this.mesh.setColorAt(this.n, color);
    this.n++;
  }
  /** One that opens towards `hacia` (unit): its own +Y goes there. */
  ponHacia(x: number, y: number, z: number, hacia: THREE.Vector3, s: number, color: THREE.Color): void {
    if (this.n >= this.cap) return;
    _q.setFromUnitVectors(Y, hacia);
    this.mesh.setMatrixAt(this.n, _m.compose(_v.set(x, y, z), _q, _s.set(s, s, s)));
    this.mesh.setColorAt(this.n++, color);
  }
  /** The same, leaning forward by `cabeceo` about the middle of its `alto`. */
  ponInclinado(x: number, y: number, z: number, yaw: number, cabeceo: number, alto: number, sx: number, sy = sx): void {
    if (this.n >= this.cap) return;
    inclina(_v, _q, x, y, z, yaw, cabeceo, alto);
    this.mesh.setMatrixAt(this.n++, _m.compose(_v, _q, _s.set(sx, sy, sx)));
  }
  acaba(): void {
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    // Only what there is goes up to the card: most of these are nearly empty, and there are a hundred.
    if (this.n) for (const a of [this.mesh.instanceMatrix, this.mesh.instanceColor]) if (a) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * a.itemSize);
      a.needsUpdate = true;
    }
    this.n = 0;
  }
}

/** The bar of whoever is worn out by their own doings (data/partida.ts `CANSA`). */
const CANSADO = 0x9fb4d8;

export class GuerraVista {
  readonly escena = new THREE.Scene();
  readonly campo: CampoGuerra;
  private readonly niebla: NieblaVista;
  readonly completos: Completos | undefined;
  private readonly manadas = new Map<string, Tanda>();
  /** The key places' small commanders, each the one of the sanctuary whose land it is, by its light model (`comandanteDe`), and their glass; the Solar's are its krill. */
  private readonly comandantes = new Map<string, Tanda>();
  private readonly krillClave: MinisGuerra;
  /** The animals' shadows: the white ones are seen on the snow. */
  private readonly sombras: Tanda;
  /** Whom Nevaeh makes, the chimeras, the abominations and the titans, by «<id>|<pose>». */
  private readonly grandes = new Map<string, Tanda>();
  /** And each of them as the person it is until it frees itself, by the same key. */
  private readonly humanas = new Map<string, Tanda>();
  /** Those of her people already fetched. */
  private readonly pedidos = new Set<string>();
  private readonly minis = new MinisGuerra(160);
  /** The cloth of the buildings that carry banners, each in its side's colour. */
  private readonly telas = new Map<string, Tanda>();
  /** And the glass of those that let one see inside. */
  private readonly vidrios = new Map<string, Tanda>();
  /** The crag those of the underground cling to, drawn only in their own land. */
  private readonly rocas = new Map<string, Tanda>();
  /** The buildings with a small Commander of their own (solar-guerra.ts `MINI_PROPIO`): their light model, and how many times its size it is drawn. */
  private readonly conMini = new Map<string, { readonly modelo: string; readonly escala: number }>();
  /** The small Commanders that adorn the buildings, as their plates draw them; where each stands in its building; and those of the map's land, in their place, where it is another's (`comandanteDe`). */
  private readonly adornos = new Map<string, Tanda>();
  private readonly sitiosMini = new Map<string, readonly SitioMini[]>();
  private readonly ajenos = new Map<string, { readonly t: Tanda; readonly vidrio?: Tanda; readonly ancho: number; readonly alto: number }>();
  /** Whole, with its cloth dyed: for the black hole that takes it. */
  private readonly enteros = new Map<string, THREE.BufferGeometry>();
  /** The banks of cloud the floating buildings stand on, and their shade on the ground. */
  private readonly nubes: Tanda;
  /** The smoke of what burns and the water that puts it out. */
  private readonly humos: Tanda;
  private readonly pozas: Tanda;
  private readonly sombrasNube: Tanda;
  /** The water of the field, where some side is of water; the bubbles of who builds in the other's medium; and in which each one was last seen. */
  private readonly mar: MarGuerra | undefined;
  private readonly burbujas: Readonly<Record<Burbuja, Tanda>> | undefined;
  /** The bubbles the people who do not swim go in under water. */
  private readonly pompas: Tanda | undefined;
  private readonly bajoAgua = new Map<number, boolean>();
  /** How far each one is into the water (0 walks, 1 swims), and how far it leans along its way. */
  private readonly nados = new Map<number, { agua: number; tumbado: number }>();
  /** Resolves when every light model has arrived (until then, and if one fails, the building made by code stands). */
  readonly listo: Promise<void>;
  /** The plots to choose from while one builds (side's plots; empty: none shown). */
  solares: readonly number[] = [];
  private readonly mat = materialGuerra();
  /** The same for what wears its side's colour: one material for both would have its shader looked for again at each change, every frame. */
  private readonly matTela = materialGuerra();
  private readonly geo = new Map<string, THREE.BufferGeometry>();
  private readonly edificios = new Map<string, Tanda>();
  private readonly obras = new Map<string, Tanda>();
  private readonly matVidrio = materialVidrio();
  /** What gives light of its own: under water it keeps its colour. */
  private readonly matFuego = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: 0x3a1000 });
  /** The pairs of water and fire: a light of their own, of no colour. */
  private readonly matPareja = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: 0x1c1c1c });
  private readonly matObra = new THREE.MeshLambertMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.3, flatShading: true });
  /** The people of chance, in their uniforms (guerra-gente.ts); and, until their pieces come or if they cannot, the boxes of guerra-modelos.ts `gente`. */
  private readonly ligera: GenteLigera;
  /** The materials of those who wear a picture, by it. */
  private readonly conMapa = new Map<THREE.Texture, THREE.Material>();
  private readonly gente = new Map<string, Tanda>();
  /** The tourists (turistas-vista.ts), by their shape in each pose. */
  private readonly cuerposTuristas = new CuerposTuristas();
  private readonly turistas = new Map<THREE.BufferGeometry, Tanda>();
  private readonly criaturas = new Map<string, Tanda>();
  /** Each hero in this match, by `<who>|<pose>` (guerra-modelos.ts `heroe`); until theirs arrives, one more of the people. */
  private readonly heroes = new Map<string, Tanda>();
  /** The final bosses as the men and women they are in peace, by sanctuary, which one and pose; and how far each one on the field is into its freed form (0–1). */
  private readonly humanos = new Map<string, Tanda>();
  private readonly libres = new Map<number, number>();
  private readonly retratos = new Map<number, THREE.Sprite>();
  /** How high each guardian that walks stands now (m). */
  private readonly alturas = new Map<number, number>();
  /** The guardians that are a catastrophe, each drawn on its own (data/catastrofe.ts). */
  private readonly catastrofes = new Map<number, CatastrofeVista>();
  /** The energy of each guardian drawn with its light model: shrunk to fight here, its body no longer hides it. */
  private readonly poderes = new Map<number, { readonly caja: THREE.Group; readonly vista: PoderVista }>();
  private readonly discos: Tanda;
  private readonly elegidos: Tanda;
  private readonly barras: Tanda;
  private readonly bolas: Tanda;
  private readonly ondas: Tanda;
  /** The mark of each role, over whoever has it. */
  private readonly marcas = new Map<Rol, Tanda>();
  /** What each one carries as they go about their day. */
  private readonly cargas = new Map<Carga, Tanda>();
  /** What brings the tourists and takes them about, by its kind and what it goes on, in two meshes: itself and what wears its side's colour. */
  private readonly transportes = new Map<string, readonly [Tanda, Tanda]>();
  /** Where each vehicle on the road is drawn, by its building, and how grown (it comes out of its building, and goes into it). */
  private readonly rodando = new Map<number, { x: number; z: number; yaw: number; k: number }>();
  /** Where each side's craft comes down: its terminal may fall with it there. */
  private readonly pistas = new Map<number, { readonly x: number; readonly y: number; readonly z: number }>();
  /** Round whoever is being helped (up to three each). */
  private readonly ayudas: Tanda;
  /** The rings of air a guardian in flight throws behind and under it. */
  private readonly impulsos: Tanda;
  private readonly charcos: Tanda;
  private readonly aros: Tanda;
  private readonly halos: Tanda;
  private readonly sitios: Tanda;
  private readonly emblemas = new Map<number, THREE.Sprite>();
  private readonly texturas = new Map<string, THREE.Texture>();
  private destellos: Destello[] = [];
  private readonly agujeros = new AgujerosGuerra();
  /** How each building was last drawn (how much bigger, how much of its height), by its place: as it stood when its black hole takes it. */
  private readonly erguidos = new Map<string, { readonly crece: number; readonly sube: number; readonly y: number }>();
  private readonly colores: THREE.Color[];
  private marca: { x: number; z: number; ataque: boolean; t: number } | undefined;
  /** The spell being aimed: who casts it, how far it reaches and how wide it lands. */
  private mira: { readonly de: number; readonly alcanceM: number; readonly radioM: number } | undefined;
  private readonly marcaMesh: THREE.Mesh;
  private t = 0;

  constructor(
    private readonly p: Partida,
    colores: readonly string[],
    private readonly yo = 0,
    /** The face of each side's hero (a picture's address), by side: seen over them even behind a building. */
    caras: readonly (string | undefined)[] = [],
    /** Who is drawn with their whole model (guerra-completos.ts): everybody, or only the heroes the player made (by id). */
    private readonly modelos: { readonly todos?: boolean; readonly propios?: ReadonlyMap<string, Receta> } = {},
  ) {
    this.colores = colores.map((c) => new THREE.Color(c));
    const { tierras } = p;
    if (p.terreno.mar.some((v) => v)) this.mar = new MarGuerra(p.terreno);
    this.niebla = new NieblaVista(p.niebla, yo, this.mar?.mascara);
    this.niebla.viste(this.mat);
    this.niebla.viste(this.matTela);
    this.niebla.viste(this.matObra);
    this.ligera = new GenteLigera((g, piel) => this.nueva(new Tanda(g, this.matDe(g, piel), CAP_GENTE, piel)));
    this.niebla.viste(this.matVidrio);
    this.niebla.viste(this.matFuego, true);
    this.niebla.viste(this.matPareja, true);
    if (modelos.todos || modelos.propios?.size) this.escena.add((this.completos = new Completos((m) => this.niebla.viste(m))).root);
    this.campo = new CampoGuerra(p.terreno, tierras, this.niebla);
    this.escena.add(this.campo.root);
    this.escena.background = this.campo.fondo;
    this.escena.fog = new THREE.Fog(this.campo.fondo, 330, 760);
    // What is fetched meanwhile.
    const pedidos: Promise<unknown>[] = [];
    const grandes = p.fauna.animales.filter((a) => a.grande);
    for (const id of new Set(grandes.map((a) => a.especie))) {
      const suyos = grandes.filter((a) => a.especie === id);
      const modelo = { quimera: quimeraCampo, abominacion: abominacionCampo, titan: titanCampo }[suyos[0]!.grande!](id);
      pedidos.push(modelo.then((g) => POSES_GENTE.forEach((k) => this.grandes.set(`${id}|${k}`, this.nueva(new Tanda(g[k], this.mat, suyos.length)))), (err: unknown) => console.warn("guerra:", id, err)));
      pedidos.push(...this.enPoses(this.humanas, id, suyos.length, id, (x) => criaturaHumana(x, POSES_GENTE), id.endsWith("-fondo") ? (x) => criaturaHumana(x, POSES_AGUA, true) : undefined));
    }
    for (const a of p.fauna.animales) if (!a.grande && !this.manadas.has(a.especie)) this.manadas.set(a.especie, this.nueva(new Tanda(animalCampo(a.especie), this.mat, p.fauna.animales.filter((o) => o.especie === a.especie).length)));
    this.krillClave = new MinisGuerra(p.terreno.puntos.length * (KRILL_CLAVE.fuera.n + KRILL_CLAVE.dentro.n));
    this.escena.add(this.minis.root, this.krillClave.root);
    this.escena.add(new THREE.HemisphereLight(0xf4f8ff, 0x9a7f58, 2.1));
    const sol = new THREE.DirectionalLight(0xfff0d2, 2.4);
    sol.position.set(-60, 120, 50);
    this.escena.add(sol);

    const plano = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o });
    const disco = new THREE.RingGeometry(0.62, 1, 22).rotateX(-Math.PI / 2);
    this.discos = this.nueva(new Tanda(disco, plano({ opacity: 0.85 }), CAP_GENTE * 2 + CAP_EDIFICIOS, true));
    this.elegidos = this.nueva(new Tanda(new THREE.RingGeometry(1.05, 1.32, 26).rotateX(-Math.PI / 2), plano({ color: 0xffffff }), CAP_GENTE));
    this.barras = this.nueva(new Tanda(new THREE.BoxGeometry(1, 0.42, 0.42), new THREE.MeshBasicMaterial({ fog: false }), CAP_GENTE * 2 + CAP_EDIFICIOS * 2, true));
    this.bolas = this.nueva(new Tanda(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92 }), CAP_DESTELLOS, true));
    this.ondas = this.nueva(new Tanda(new THREE.RingGeometry(0.7, 1, 20).rotateX(-Math.PI / 2), plano({ opacity: 0.8 }), CAP_DESTELLOS, true));
    this.ayudas = this.nueva(new Tanda(new THREE.RingGeometry(0.7, 1, 20).rotateX(-Math.PI / 2), plano({ opacity: 0.8 }), CAP_GENTE * 3, true));
    for (const r of ROLES) this.marcas.set(r, this.nueva(new Tanda(marcaRol(r, Math.atan2(1, CAMARA_FUGA)), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), CAP_GENTE, true)));
    for (const c of CARGAS) this.cargas.set(c, this.nueva(new Tanda(formaCarga(c), this.mat, CAP_GENTE)));
    this.impulsos = this.nueva(new Tanda(new THREE.CylinderGeometry(1, 0.8, 0.28, 32, 1, true), plano({ opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 60, true));
    // The spells that stay: their ground, and thin rings (their edge, the reach of the one being aimed).
    this.charcos = this.nueva(new Tanda(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), plano({ opacity: 0.24 }), 24, true));
    this.aros = this.nueva(new Tanda(new THREE.RingGeometry(0.955, 1, 56).rotateX(-Math.PI / 2), plano({ opacity: 0.9 }), 120 + CAP_GENTE + p.fauna.animales.length, true));
    this.halos = this.nueva(new Tanda(new THREE.RingGeometry(0.975, 1, 56).rotateX(-Math.PI / 2), plano({ opacity: 0.45 }), 160, true));
    this.humos = this.nueva(new Tanda(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), 240, true));
    this.sombras = this.nueva(new Tanda(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), plano({ color: 0x10181c, opacity: 0.24 }), p.fauna.animales.length + p.bandos.length + CAP_MODELO));
    this.sitios = this.nueva(new Tanda(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), plano({ color: 0xffd76a, opacity: 0.55, depthTest: false }), 17 + p.terreno.puntos.length * COMANDANTE.solares));
    for (const c of this.mar ? [...this.mar.cortinas, ...(this.mar.colmillos ? [this.mar.colmillos] : [])] : []) {
      this.niebla.viste(c.material as THREE.Material);
      this.escena.add(c);
    }
    // Where the sea meets other land, or somebody's own base lies in what is not its medium (the war is on another's map).
    if ((this.mar?.agua && this.mar.cortinas.length) || p.edificios.some((e) => p.burbuja(e))) {
      const de = (b: Burbuja) => {
        const t = this.nueva(new Tanda(formaBurbuja(b, CAMARA_FUGA), this.niebla.viste(materialBurbuja(b)), CAP_EDIFICIOS));
        // Over what it holds, and over the curtain behind it.
        t.mesh.renderOrder = 4;
        return t;
      };
      this.burbujas = { aire: de("aire"), agua: de("agua") };
    }
    if (this.mar?.agua) {
      this.pompas = this.nueva(new Tanda(formaBurbuja("aire", CAMARA_FUGA), this.niebla.viste(materialBurbuja("aire")), CAP_GENTE));
      this.pompas.mesh.renderOrder = 3;
    }
    this.nubes = this.nueva(new Tanda(nubeSuelo(), this.mat, CAP_EDIFICIOS));
    this.pozas = this.nueva(new Tanda(pozaHielo(), this.mat, CAP_EDIFICIOS));
    this.sombrasNube = this.nueva(new Tanda(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), plano({ color: 0x10141c, opacity: 0.34 }), CAP_EDIFICIOS));
    this.marcaMesh = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.3, 28).rotateX(-Math.PI / 2), plano({ color: 0xffffff }));
    this.marcaMesh.visible = false;
    this.escena.add(this.marcaMesh, this.agujeros.root);

    // In each role's uniform; under water only the warriors swim, in the wetsuit.
    for (const [k, g] of [...ROLES.flatMap((r) => POSES_GENTE.map((q) => [`${r}|${q}`, gente(q, r)] as const)), ...(this.mar?.agua ? POSES_AGUA.map((q) => [`guerrero|${q}`, genteAgua(q)] as const) : [])]) {
      this.gente.set(`${k}|cuerpo`, this.nueva(new Tanda(g.cuerpo, this.mat, CAP_GENTE)));
      this.gente.set(`${k}|ropa`, this.nueva(new Tanda(g.ropa, this.matTela, CAP_GENTE, true)));
    }
    const parejas = new Set(tierras.flatMap((s) => santuarioGuerra(s)?.colosal?.pareja?.minis ?? []));
    // (only what is of fire glows: the abyss's)
    const matMini = (id: string) => (parejas.has(id) ? this.matPareja : id === "abismo-mini" ? this.matFuego : this.mat);
    // (until its model arrives, one made here: comandante-guerra.ts)
    for (const id of new Set(p.terreno.puntos.map((q, i) => comandanteDe(p.santuarioClave(q.x, q.z), i).mini ?? ""))) {
      const t = this.nueva(new Tanda(comandanteAgua(), matMini(id), p.terreno.puntos.length));
      this.comandantes.set(id, t);
      const talla = { ancho: COMANDANTE.radioM * 2 };
      if (id) void Promise.all([ligero(id), aparte(id, "vidrio")]).then(([g, vidrio]) => {
        t.mesh.geometry = encaja(g, talla);
        if (vidrio) this.comandantes.set(`${id}|vidrio`, this.nueva(new Tanda(encaja(vidrio, talla, true, g), this.matVidrio, p.terreno.puntos.length)));
      }).catch((err: unknown) => console.warn("guerra:", id, err));
    }
    // The models that exist, meanwhile, one made here: each side's buildings, with the colossals of the land it fights on.
    for (const k of new Set(p.bandos.flatMap((b) => EDIFICIOS.filter((e) => !e.nucleo || colosalesDe(b.tierra).includes(e.id)).map((e) => this.clave(b.id, e.id))))) {
      const [s, tipo] = k.split("|") as [string, string];
      const id = santuarioGuerra(s)!.modelos[tipo];
      // (until their model arrives)
      this.geo.set(k, edificioPuesto(tipo, s));
      const cristal = id ? undefined : cristalPuesto(tipo, s);
      if (cristal) this.vidrios.set(k, this.nueva(new Tanda(cristal, this.matVidrio, CAP_MODELO)));
      if (id) pedidos.push(this.viste(k, id, tallaEdificio(tipo, s)).catch((err: unknown) => console.warn("guerra:", id, err)));
    }
    // The small Commanders of the land, where they take the place of those the buildings came with.
    const vienen = p.bandos.filter((b) => !mismosMinis(b.santuario, b.tierra)).map((b) => b.tierra);
    for (const id of new Set(vienen.flatMap((s) => santuarioGuerra(s)!.colosal?.pareja?.minis ?? comandanteDe(s).mini ?? [])))
      pedidos.push(Promise.all([ligero(id), aparte(id, "vidrio")]).then(([g, vidrio]) => {
        const puesto = encaja(g, { alto: 1 });
        puesto.computeBoundingBox();
        const { min, max } = puesto.boundingBox!;
        this.ajenos.set(id, { t: this.nueva(new Tanda(puesto, matMini(id), 320)), ...(vidrio ? { vidrio: this.nueva(new Tanda(encaja(vidrio, { alto: 1 }, true, g), this.matVidrio, 320)) } : {}), ancho: Math.max(max.x - min.x, max.z - min.z), alto: 1 });
      }).catch((err: unknown) => console.warn("guerra:", id, err)));
    // Each side's people of more power.
    for (const s of new Set(p.bandos.map((b) => b.santuario))) {
      const sg = santuarioGuerra(s)!;
      // Its six insignias, each its own animal: they are told apart by their shape.
      sg.insignias.forEach((q, i) => this.criaturas.set(`3|${s}|${i}`, this.nueva(new Tanda(insignia(q.especie), this.mat, 60))));
      const grande = (k: string, id: string, a: Parameters<typeof encaja>[1], suelo: boolean) =>
        pedidos.push(ligero(id).then((g) => void this.criaturas.set(k, this.nueva(new Tanda(encaja(g, a, suelo), this.mat, 24))), (err: unknown) => console.warn("guerra:", id, err)));
      pedidos.push(piezasGigante(sg.catastrofe.modelo).catch((err: unknown) => console.warn("guerra:", sg.catastrofe.modelo, err)));
      // One that walks has its poses, as the chimeras.
      if (sg.guardian.anda) pedidos.push(quimeraCampo(sg.guardian.modelo).then((g) => POSES_GENTE.forEach((q) => this.criaturas.set(`4|${s}|${q}`, this.nueva(new Tanda(g[q].scale(TALLA_UNIDAD.guardianAncho, TALLA_UNIDAD.guardianAncho, TALLA_UNIDAD.guardianAncho), this.mat, 24)))), (err: unknown) => console.warn("guerra:", sg.guardian.modelo, err)));
      else grande(`4|${s}`, sg.guardian.modelo, { ancho: TALLA_UNIDAD.guardianAncho }, false);
      sg.jefes?.forEach((j, i) => grande(`5|${s}|${i}`, j.modelo, { alto: TALLA_UNIDAD.jefe }, true));
      sg.jefes?.forEach((j, i) => pedidos.push(...this.enPoses(this.humanos, `${s}|${i}`, 12, j.modelo, jefeHumano, jefeHumanoAgua)));
    }
    // (one the player made has no light model: they are drawn whole, `entero`)
    // What is seen from the first moment; the uniforms of the other trades, when somebody wears them.
    if (!modelos.todos) {
      for (const r of new Set([...ROLES.map((q) => ROPA_OFICIO[q]!), ...(this.mar?.agua ? (["buceo"] as const) : [])])) pedidos.push(this.ligera.trae(r));
      for (const s of new Set(p.bandos.map((b) => b.santuario))) pedidos.push(this.ligera.traeCaras(s));
    }
    for (const id of new Set(p.unidades.flatMap((u) => (u.heroe && !modelos.propios?.has(u.heroe.id) ? [u.heroe.id] : []))))
      pedidos.push(...this.enPoses(this.heroes, id, 8, id, heroe, heroeAgua));
    pedidos.push(...this.enPoses(this.heroes, NEVAEH.id, 1, NEVAEH.id, heroe, heroeAgua));
    this.retratos.set(NEVAEH_BANDO, this.retrato(`${import.meta.env.BASE_URL}portada/cara-${NEVAEH.id}.webp`, new THREE.Color(NEVAEH_COLOR)));
    caras.forEach((c, i) => c && this.retratos.set(i, this.retrato(c, this.colores[i]!)));
    this.listo = Promise.all(pedidos).then(() => undefined);
  }

  /** Someone's body in each pose of the field, into `m` as `<k>|<pose>`; where there is sea, also those of under water. */
  private enPoses(m: Map<string, Tanda>, k: string, cap: number, id: string, seco: (id: string) => Promise<Readonly<Record<string, THREE.BufferGeometry>>>, agua?: typeof seco): Promise<void>[] {
    return [seco, ...(this.mar?.agua && agua ? [agua] : [])].map((f) =>
      f(id).then((gs) => Object.entries(gs).forEach(([pose, g]) => m.set(`${k}|${pose}`, this.nueva(new Tanda(g, this.matDe(g), cap)))), (err: unknown) => console.warn("guerra:", id, err)),
    );
  }

  /** What a light shape is painted with: its corners' colours, or its picture; `piel`: its bare skin in each one's tone. */
  private matDe(g: THREE.BufferGeometry, piel = false): THREE.Material {
    const mapa = mapaDe(g);
    if (!mapa) return this.mat;
    let m = this.conMapa.get(mapa);
    if (!m) {
      m = this.niebla.viste(materialConMapa(mapa));
      this.conMapa.set(mapa, piel ? pielPorInstancia(m) : m);
    }
    return m;
  }

  /** A face in a round frame of its side's colour, always in front. */
  private retrato(url: string, color: THREE.Color): THREE.Sprite {
    const c = Object.assign(document.createElement("canvas"), { width: 96, height: 96 });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const img = new Image();
    img.onload = () => {
      const g = c.getContext("2d")!;
      g.beginPath();
      g.arc(48, 48, 42, 0, 7);
      g.fillStyle = "#17242b";
      g.fill();
      g.save();
      g.clip();
      const w = (96 * img.width) / img.height;
      g.drawImage(img, 48 - w / 2, 2, w, 96);
      g.restore();
      g.lineWidth = 9;
      g.strokeStyle = `#${color.getHexString()}`;
      g.stroke();
      tex.needsUpdate = true;
    };
    img.src = url;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, fog: false }));
    s.renderOrder = 6;
    s.visible = false;
    this.escena.add(s);
    return s;
  }

  private nueva(t: Tanda): Tanda {
    this.escena.add(t.mesh);
    return t;
  }

  /** Its light model in place of the one made here, and the cloth of its banners. */
  private async viste(k: string, id: string, talla: { readonly ancho: number; readonly alto: number }): Promise<void> {
    const [g, lienzo, vidrio, roca, adorno, sitios] = await Promise.all([ligero(id), aparte(id, "tela"), aparte(id, "vidrio"), aparte(id, "roca"), aparte(id, "mini"), sitiosDe(id)]);
    const puesto = encaja(g, talla);
    this.cambia(k, puesto);
    if (lienzo) this.telas.set(k, this.nueva(new Tanda(encaja(lienzo, talla, true, g), this.matTela, CAP_MODELO, true)));
    if (vidrio) this.vidrios.set(k, this.nueva(new Tanda(encaja(vidrio, talla, true, g), this.matVidrio, CAP_MODELO)));
    if (roca) this.rocas.set(k, this.nueva(new Tanda(encaja(roca, talla, true, g), this.mat, CAP_MODELO)));
    if (adorno) this.adornos.set(k, this.nueva(new Tanda(encaja(adorno, talla, true, g), this.mat, CAP_MODELO)));
    puesto.computeBoundingBox();
    const escala = puesto.boundingBox!.max.y / (g.boundingBox!.max.y - g.boundingBox!.min.y);
    const m = MINI_PROPIO[id];
    if (m) this.conMini.set(k, { modelo: id, escala });
    // (one that flies over its crown leaves its place there to whoever comes)
    this.sitiosMini.set(k, sitiosPuestos([...sitios, ...(m ? [{ x: 0, y: m.y - m.largo * 0.4, z: 0, alto: m.largo * 0.85, ancho: m.largo * 0.85 }] : [])], g, escala));
  }

  /** How a building's shape is kept: whose it is (its sanctuary's; a colossal, the map's) and which. */
  private clave(bando: number, tipo: string): string {
    return `${origenDe(this.p.bandos[bando]!, tipo)}|${tipo}`;
  }

  /**
   * The small Commanders of a building at (x, y, z): its own on a land that has the same ones; on another's, that land's in
   * their places (Berón 2026-12-30: «un edificio que tenía un árbol de agua lo cambiaría por uno de fuego o de sol dependiendo
   * del mapa»). The Solar's only where they feed it (`sol`), and round it if it has no place for one.
   */
  private minisDe(e: Recuerdo, k: string, y: number, crece: number, sube: number, sol: boolean): void {
    const { tierra } = this.p.bandos[e.bando]!;
    const sitios = this.sitiosMini.get(k) ?? [];
    const suyos = mismosMinis(k.split("|")[0]!, tierra);
    const mini = suyos ? this.conMini.get(k) : undefined;
    if (suyos) this.adornos.get(k)?.pon(e.x, y, e.z, 0, crece, sube * crece, crece);
    if (sol) {
      if (mini) this.minis.propio(this.t, e.id, mini.modelo, e.x, y, e.z, mini.escala * crece);
      else if (suyos || !sitios.length) this.minis.ronda(this.t, e.id, e.x, e.z, radioDe(e.tipo) * 1.25 + 3, y + this.altoDe(k) * 0.55 * crece);
      else {
        const forma = MINI_PROPIO[santuarioGuerra(tierra)!.modelos[e.tipo] ?? ""]?.forma ?? "krill";
        sitios.forEach((s, i) => this.minis.en(this.t, e.id + i * 7, forma, e.x + s.x * crece, y + (s.y + s.alto * 0.55) * crece, e.z + s.z * crece, Math.min(s.ancho * 1.3, s.alto) * crece));
      }
    }
    if (suyos) return;
    sitios.forEach((s, i) => {
      const a = this.ajenos.get(comandanteDe(tierra, e.id + i).mini ?? "");
      if (!a) return;
      const q = Math.min(s.ancho / a.ancho, s.alto / a.alto) * crece;
      for (const t of [a.t, a.vidrio]) t?.pon(e.x + s.x * crece, y + s.y * crece * sube, e.z + s.z * crece, 0, q, q * sube, q);
    });
  }

  /** A building's shape with its banners in its side's colour, and its own minis where it wears them, in one piece. */
  private conTela(k: string, bando: number): THREE.BufferGeometry | undefined {
    const g = this.geo.get(k);
    const lienzo = this.telas.get(k)?.mesh.geometry;
    const adorno = mismosMinis(k.split("|")[0]!, this.p.bandos[bando]!.tierra) ? this.adornos.get(k)?.mesh.geometry : undefined;
    if (!g || (!lienzo && !adorno)) return g;
    let e = this.enteros.get(`${k}|${bando}`);
    if (!e) {
      const t = lienzo?.clone();
      const c = t?.attributes.color;
      const { r, g: v, b } = this.colores[bando]!;
      if (c) for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * r, c.getY(i) * v, c.getZ(i) * b);
      this.enteros.set(`${k}|${bando}`, (e = mergeGeometries([g, ...(t ? [t] : []), ...(adorno ? [adorno] : [])]) ?? g));
      t?.dispose();
    }
    return e;
  }

  /** How tall a building stands as it is drawn now (m). */
  private altoDe(k: string): number {
    const g = this.geo.get(k)!;
    if (!g.boundingBox) g.computeBoundingBox();
    return g.boundingBox!.max.y;
  }

  private cambia(k: string, g: THREE.BufferGeometry): void {
    this.geo.get(k)?.dispose();
    this.geo.set(k, g);
    for (const m of [this.edificios, this.obras]) {
      const t = m.get(k);
      if (t) t.mesh.geometry = g;
    }
  }

  private tanda(m: Map<string, Tanda>, k: string, mat: THREE.Material): Tanda {
    let t = m.get(k);
    if (!t) m.set(k, (t = this.nueva(new Tanda(this.geo.get(k)!, mat, CAP_MODELO))));
    return t;
  }

  /** A mark on the ground where the troop was sent (red, with a cross's shape in its turning: at a rival). */
  senala(x: number, z: number, ataque: boolean): void {
    this.marca = { x, z, ataque, t: 0 };
  }

  /** Shows (or hides, with none) how far the spell being aimed reaches, round its caster. */
  apunta(m: { readonly de: number; readonly alcanceM: number; readonly radioM: number } | undefined): void {
    this.mira = m;
  }

  /** What just happened, as light: spells flying, buildings into their black hole. */
  sucede(ss: readonly Suceso[]): void {
    for (const s of ss) {
      // Nothing is told of what happens in the dark.
      const vuela = s.tipo === "hechizo" || s.tipo === "conjuro";
      const [x, z] = vuela ? s.a : "x" in s ? [s.x, s.z] : [0, 0];
      if (!this.veo(x, z) && !(vuela && this.veo(...s.de))) continue;
      if (s.tipo === "hechizo") {
        if (this.destellos.length < CAP_DESTELLOS) this.destellos.push({ de: s.de, a: s.a, color: this.colores[s.bando] ?? new THREE.Color(NEVAEH_COLOR), r: s.grande ? 1.1 : 0.55, cuerpo: s.modo === "cuerpo", ...(s.radio ? { area: s.radio } : {}), alto: this.altoEn(...s.a), t: 0 });
      } else if (s.tipo === "liberado") {
        // Its passive spell: a ring of its side's colour opens from it, or of Nevaeh's.
        this.destellos.push({ de: [s.x, s.z], a: [s.x, s.z], color: s.especie ? new THREE.Color(NEVAEH_COLOR) : this.colores[s.bando]!, r: 1.5, cuerpo: true, area: s.especie?.startsWith("titan") ? 34 : 10, t: 0 });
      } else if (s.tipo === "conjuro") {
        // A spell of the catalogue, in its own colour: thrown, it flies and opens where it lands; round its caster, it opens from it.
        const h = hechizo(s.hechizo)!;
        this.destellos.push({ de: s.de, a: s.a, color: new THREE.Color(h.color), r: 1.5, cuerpo: h.donde === "propio", area: h.radioM || 3.5, t: 0 });
      } else if (s.tipo === "absorbido") {
        const k = this.clave(s.bando, s.edificio);
        const geo = this.conTela(k, s.bando);
        if (geo) this.agujeros.traga(geo, { x: s.x, z: s.z, r: radioDe(s.edificio), ...(this.erguidos.get(`${s.x}|${s.z}`) ?? { crece: 1, sube: 1, y: this.flota({ ...s, tipo: s.edificio }) }) }, this.vidrios.get(k)?.mesh.geometry);
      } else if (s.tipo === "nace" || s.tipo === "titan" || s.tipo === "pack") {
        // Nevaeh's: a wave of her colour opens from it, as far as it is big.
        for (const k of s.tipo === "titan" ? [1, 0.6] : [0.6]) this.destellos.push({ de: [s.x, s.z], a: [s.x, s.z], color: new THREE.Color(NEVAEH_COLOR), r: 1.5, cuerpo: true, area: (s.tipo === "titan" ? 46 : 14) * k, t: 0 });
      } else if (s.tipo === "alimentado") {
        this.destellos.push({ de: [s.x, s.z], a: [s.x, s.z], color: new THREE.Color(0x6ee06a), r: 1, cuerpo: true, area: 4, t: 0 });
      } else if (s.tipo === "rendido" || s.tipo === "vuelve" || s.tipo === "llega") {
        this.destellos.push({ de: [s.x, s.z], a: [s.x, s.z], color: this.colores[s.bando]!, r: s.tipo === "rendido" ? 1.6 : 1, cuerpo: true, t: 0 });
      }
    }
  }

  /** How high a building floats (m; 0: it stands on the ground), by its side and place: in a bubble of water, over the land; in one of air, on the seabed, whatever its side's do at home. */
  private flota(e: { readonly bando: number; readonly x: number; readonly z: number; readonly tipo?: string }): number {
    const en = this.p.burbuja(e);
    return en ? (en === "agua" ? FLOTA_BURBUJA : 0) : this.p.flota(e);
  }
  /** How far a building's shape reaches from its middle, and how tall it is. */
  private cajaDe(k: string): { readonly ancho: number; readonly alto: number } {
    const alto = this.altoDe(k);
    const { min, max } = this.geo.get(k)!.boundingBox!;
    return { ancho: Math.max(-min.x, max.x, -min.z, max.z), alto };
  }
  private altoEn(x: number, z: number): number {
    return this.erguidos.get(`${x}|${z}`)?.y ?? 0;
  }

  private veo(x: number, z: number): boolean {
    return this.p.niebla.ve(this.yo, x, z);
  }

  /** The buildings this side knows of: its group's, those in sight, and those it remembers. */
  private sabidos(): readonly (Recuerdo & { readonly recuerdo?: boolean })[] {
    return [
      ...this.p.edificios.filter((e) => this.p.aliados(e.bando, this.yo) || this.veo(e.x, e.z)),
      ...[...this.p.niebla.recuerdos[this.yo]!.values()].filter((e) => !this.veo(e.x, e.z)).map((e) => ({ ...e, recuerdo: true })),
    ];
  }

  private emblema(e: Recuerdo): THREE.Sprite {
    const paso = e.paso ?? 1;
    const k = `${e.tipo}|${e.bando}|${paso}`;
    const icono = iconoDe(e.tipo, this.p.bandos[e.bando]!.tierra);
    let tex = this.texturas.get(k);
    if (!tex) {
      const c = document.createElement("canvas");
      c.width = c.height = 96;
      const g = c.getContext("2d")!;
      g.beginPath();
      g.arc(48, 48, 43, 0, 7);
      g.fillStyle = "#fffaf0";
      g.fill();
      g.lineWidth = 9;
      g.strokeStyle = `#${this.colores[e.bando]!.getHexString()}`;
      g.stroke();
      g.font = "46px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#1c241f";
      g.fillText(icono, 48, paso > 1 ? 44 : 52);
      // A star for each step it has grown.
      if (paso > 1) {
        g.font = "bold 24px system-ui, sans-serif";
        g.fillStyle = "#b9770e";
        g.fillText("★".repeat(paso - 1), 48, 76);
      }
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.texturas.set(k, tex);
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, fog: false }));
    s.renderOrder = 5;
    s.scale.setScalar(e.tipo === "principal" ? 7 : 4.8);
    s.userData.paso = paso;
    this.escena.add(s);
    return s;
  }

  /** Draws the match as it is now. `elegidas`: the ids with a white ring; `mirado`: whoever is looked at, not one's own, with a gold one. */
  frame(dt: number, elegidas: ReadonlySet<number>, edificioElegido?: number, camara?: THREE.Camera, mirado?: number): void {
    this.t += dt;
    this.completos?.empieza(dt, camara);
    this.ligera.empieza(camara?.position.y ?? 0);
    this.campo.frame(this.t);
    this.mar?.frame(this.t);
    this.niebla.frame(dt);
    const { p } = this;
    const vistos = new Set<number>();
    // The buildings the minis of a Solar Commander feed (ejercito.ts `alumbrados`), and itself.
    const rondados = new Set<number>();
    for (const b of p.bandos) {
      const s = santuarioGuerra(b.tierra)?.comandante?.rinde;
      if (!s) continue;
      const suyos = p.edificios.filter((e) => e.bando === b.id && e.obra >= 1);
      const sol = suyos.find((e) => e.tipo === "comandante");
      if (!sol) continue;
      rondados.add(sol.id);
      for (const e of suyos.filter((q) => q !== sol).slice(0, s.hasta)) rondados.add(e.id);
    }
    for (const e of this.sabidos()) {
      vistos.add(e.id);
      const b = p.bandos[e.bando]!;
      const k = this.clave(e.bando, e.tipo);
      const r = radioDe(e.tipo);
      // Every front to the camera, which never turns: as in Berón's plates.
      const yaw = 0;
      // A floating one, on its cloud, rocking a little.
      const flota = this.flota(e);
      const y = flota && flota + 0.35 * Math.sin(this.t * 0.9 + e.id);
      const en = this.burbujas && p.burbuja(e);
      if (flota && !en) {
        if (sobreNube(santuarioGuerra(origenDe(b, e.tipo))!, e.tipo)) this.nubes.pon(e.x, y + 0.05, e.z, e.id, r * 1.08, flota * 0.6, r * 1.08);
        this.sombrasNube.pon(e.x, 0.14, e.z, 0, r * 0.98);
      }
      if (e.obra < 1) this.tanda(this.obras, k, this.matObra).pon(e.x, y, e.z, yaw, 1);
      const sube = e.obra < 1 ? 0.05 + 0.95 * e.obra : b.fuera ? 0.6 : 1;
      // Each step it has grown, a little bigger (until its plates of a grown building come).
      const crece = 1 + CRECE * ((e.paso ?? 1) - 1);
      this.tanda(this.edificios, k, this.mat).pon(e.x, y, e.z, yaw, crece, sube * crece, crece);
      this.telas.get(k)?.pon(e.x, y, e.z, yaw, crece, sube * crece, crece, b.fuera ? _c.set(0x777777) : this.colores[e.bando]!);
      this.vidrios.get(k)?.pon(e.x, y, e.z, yaw, crece, sube * crece, crece);
      if (p.agarra(e)) this.rocas.get(k)?.pon(e.x, 0, e.z, yaw, crece);
      this.erguidos.set(`${e.x}|${e.z}`, { crece, sube, y: flota });
      if (en) {
        // Its bubble, as big as what it holds from the first day of the works.
        const caja = this.cajaDe(k);
        const b = tallaBurbuja(caja.ancho * crece, caja.alto * crece);
        const late = 1 + 0.012 * Math.sin(this.t * 1.3 + e.id);
        this.burbujas![en].pon(e.x, y + b.y, e.z, 0, b.r * late, b.ry / late, b.r * late);
        if (flota) this.sombrasNube.pon(e.x, 0.14, e.z, 0, b.r * 0.9);
      }
      // On its pool of sea (not under water, nor the colossal, that stands on the snow), its side's ring round it.
      const poza = !!santuarioGuerra(b.santuario)?.enMar && !edificio(e.tipo)?.nucleo && !en;
      if (poza) this.pozas.pon(e.x, 0.2, e.z, e.id, r * 1.04, r * 1.04, r * 1.04);
      const disco = r * (poza ? 1.24 : 1.12);
      this.discos.pon(e.x, 0.12, e.z, 0, disco, 1, disco, b.fuera ? _c.set(0x777777) : this.colores[e.bando]!);
      // With its side's Solar Commander standing, the mini that gives it its energy: its own, over its crown, or a krill round it.
      const mini = this.conMini.get(k);
      this.minisDe(e, k, y, crece, sube, !e.recuerdo && sube === 1 && rondados.has(e.id));
      if (e.id === edificioElegido) this.elegidos.pon(e.x, 0.2, e.z, 0, r);
      const alto = this.altoDe(k) * crece * Math.max(0.4, sube) + (e.tipo === "principal" ? 5.4 : 4) + y;
      // (over its mini, not before it)
      const libre = mini ? MINI_PROPIO[mini.modelo]!.largo * mini.escala * crece * 0.5 : 0;
      let s = this.emblemas.get(e.id);
      if (s && s.userData.paso !== (e.paso ?? 1)) {
        s.removeFromParent();
        s.material.dispose();
        s = undefined;
      }
      if (!s) this.emblemas.set(e.id, (s = this.emblema(e)));
      s.position.set(e.x, alto + libre, e.z);
      s.material.opacity = b.fuera ? 0.25 : e.recuerdo ? 0.5 : 1;
      const queda = e.obra < 1 ? e.obra : e.solidez / solidezDe(e);
      if (e.obra >= 1 && queda < INCENDIO.bajo && !b.fuera && !e.recuerdo) this.humea(e.id, e.x, e.z, y + this.altoDe(k) * crece, r);
      if (queda < 0.999 && !b.fuera && !e.recuerdo) this.barra(e.x, alto - (e.tipo === "principal" ? 4.6 : 3.4), e.z, r * 1.2, queda, e.obra < 1 ? 0xffd257 : undefined);
    }
    for (const [id, s] of this.emblemas) if (!vistos.has(id)) {
      s.removeFromParent();
      s.material.dispose();
      this.emblemas.delete(id);
    }
    for (const c of this.catastrofes.values()) c.root.visible = false;
    for (const q of this.poderes.values()) q.caja.visible = false;
    for (const s of this.retratos.values()) s.visible = false;
    // Whoever is out of the picture, with the widest ring one may wear, is not drawn: a map may hold 800.
    camara?.updateMatrixWorld();
    if (camara) _vista.setFromProjectionMatrix(_m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
    for (const u of p.unidades) if (enCampo(u) && (u.bando === this.yo || this.veo(u.x, u.z))) if (camara && !_vista.intersectsSphere(_bola.set(_v.set(u.x, 0, u.z), ANCHO_UNIDAD_M))) this.bajoAgua.delete(u.id);
    else this.alguien(u, elegidas.has(u.id), dt, elegidas.size === 1);
    // Who is looked at (a rival, an animal): a gold ring that beats.
    const m = mirado === undefined ? undefined : (p.blanco(mirado)?.u ?? p.blanco(mirado)?.a);
    if (m && this.veo(m.x, m.z)) {
      const r = ("campoM" in m ? 1.3 + m.campoM * 0.5 : 1.6 * talla(m) + (claseDe(m) >= 3 ? 2.4 : 0)) * (1 + 0.05 * Math.sin(this.t * 5));
      for (const k of [1, 1.07]) this.aros.pon(m.x, 0.28, m.z, 0, r * k, 1, r * k, _c.set(0xffd257));
    }
    this.magnate();
    for (const [id, c] of this.catastrofes) if (!p.blanco(id)) {
      c.dispose();
      this.catastrofes.delete(id);
    }
    for (const [id, q] of this.poderes) if (!p.blanco(id)) {
      q.vista.dispose();
      q.caja.removeFromParent();
      this.poderes.delete(id);
    }
    p.terreno.puntos.forEach((q, i) => {
      const { mini } = comandanteDe(p.santuarioClave(q.x, q.z), i);
      if (!this.deSolar(q.x, q.z)) {
        for (const k of [mini ?? "", `${mini}|vidrio`]) this.comandantes.get(k)?.pon(q.x, 0, q.z, 0, 1, 1 + 0.015 * Math.sin(this.t * 1.7 + q.x), 1);
        return;
      }
      // On the Solar's land, its rainbow krill fly in rings over the plots, once one has seen the place.
      if (!p.niebla.conoce(this.yo, q.x, q.z)) return;
      this.krillClave.corro(this.t, i, q.x, q.z, KRILL_CLAVE.fuera.r, KRILL_CLAVE.fuera.y, KRILL_CLAVE.fuera.n, 1, KRILL_CLAVE.largoM);
      this.krillClave.corro(this.t, i + 40, q.x, q.z, KRILL_CLAVE.dentro.r, KRILL_CLAVE.dentro.y, KRILL_CLAVE.dentro.n, -1, KRILL_CLAVE.largoM);
    });
    this.completos?.acaba();
    this.completos?.olvida((id) => p.unidades.some((u) => u.id === id));
    this.animales(elegidas.size > 0, dt);
    this.viajes(dt);
    this.paseantes(dt);
    if (this.solares.length) {
      const late = 1 + 0.06 * Math.sin(this.t * 5);
      for (const i of this.solares) {
        const q = p.solar(p.bandos[this.yo]!, i);
        this.sitios.pon(q.x, 0.25, q.z, 0, 7.5 * late);
      }
    }
    this.hechizos();
    this.luces(dt);
    for (const m of [this.comandantes, this.edificios, this.telas, this.vidrios, this.rocas, this.adornos, this.obras, this.gente, this.cargas, this.criaturas, this.heroes, this.humanos, this.manadas, this.grandes, this.humanas]) for (const t of m.values()) t.acaba();
    for (const t of [this.discos, this.elegidos, this.barras, this.bolas, this.ondas, this.impulsos, this.charcos, this.aros, this.halos, this.sitios, this.sombras, this.humos, this.nubes, this.pozas, this.sombrasNube, this.ayudas, ...this.marcas.values(), ...Object.values(this.burbujas ?? {}), ...(this.pompas ? [this.pompas] : [])]) t.acaba();
    for (const a of this.ajenos.values()) for (const t of [a.t, a.vidrio]) t?.acaba();
    for (const ts of this.transportes.values()) for (const t of ts) t.acaba();
    this.ligera.acaba();
    this.minis.acaba();
    this.krillClave.acaba();
  }

  private ponTransporte(k: string, forma: () => FormaVehiculo, x: number, y: number, z: number, yaw: number, s: number, color: THREE.Color): void {
    let t = this.transportes.get(k);
    if (!t) {
      const { cuerpo, tela } = forma();
      this.transportes.set(k, (t = [this.nueva(new Tanda(cuerpo, this.mat, CAP_MODELO)), this.nueva(new Tanda(tela, this.matTela, CAP_MODELO, true))]));
    }
    t[0].pon(x, y, z, yaw, s);
    t[1].pon(x, y, z, yaw, s, undefined, undefined, color);
  }

  /** The craft over each terminal and the vehicles of the tourists, where this side sees them (domain/visitas.ts). */
  private viajes(dt: number): void {
    const { p } = this;
    const fuera = new Set<number>();
    for (const b of p.bandos) if (!b.fuera) {
      const t = p.turismo[b.id]!;
      const color = this.colores[b.id]!;
      const mio = p.aliados(b.id, this.yo);
      const e = p.terminal(b);
      if (e) this.pistas.set(b.id, { x: e.x, z: e.z, y: this.altoEn(e.x, e.z) + this.altoDe(this.clave(b.id, e.tipo)) * (this.erguidos.get(`${e.x}|${e.z}`)?.crece ?? 1) });
      const pista = this.pistas.get(b.id);
      if (t.vuelo && pista && (mio || this.veo(pista.x, pista.z))) {
        // Down from outside, ever slower, and away the same way.
        const sube = t.vuelo.t - TERMINAL.bajaS - TERMINAL.tierraS;
        const lejos = Math.min(1, Math.max(0, t.vuelo.t < TERMINAL.bajaS ? 1 - t.vuelo.t / TERMINAL.bajaS : sube / TERMINAL.subeS));
        const a = Math.atan2(pista.x - b.x, pista.z - b.z);
        const d = VIENE_M.lado * lejos * lejos * lejos;
        const [x, z] = [pista.x + Math.sin(a) * d, pista.z + Math.cos(a) * d];
        const agua = p.terreno.bajoAgua(pista.x, pista.z);
        this.ponTransporte(`nave|${agua}`, () => nave(agua), x, pista.y + VIENE_M.alto * lejos * lejos, z, a + (sube > 0 ? 0 : Math.PI), 1.15, color);
        this.sombras.pon(x, 0.1, z, a, 3.4, 1, 6);
      }
      for (const v of t.vehiculos) {
        let q = this.rodando.get(v.de);
        if (v.fase === "casa" && !q) continue;
        if (!q) this.rodando.set(v.de, (q = { x: v.x, z: v.z, yaw: v.yaw, k: 0 }));
        fuera.add(v.de);
        const s = 1 - Math.exp(-dt * SIGUE);
        q.x += (v.x - q.x) * s;
        q.z += (v.z - q.z) * s;
        q.yaw += Math.atan2(Math.sin(v.yaw - q.yaw), Math.cos(v.yaw - q.yaw)) * s;
        q.k = Math.min(1, Math.max(0, q.k + (v.fase === "casa" ? -dt : dt) * 3));
        if (!q.k) fuera.delete(v.de);
        else if (mio || this.veo(q.x, q.z)) {
          const m = this.marcha(b.tierra, q.x, q.z);
          const y = m === "submarino" ? 1.2 + Math.sin(this.t * 1.5 + v.de) * 0.25 : m === "colchon" ? 0.5 + Math.sin(this.t * 2 + v.de) * 0.12 : 0;
          this.ponTransporte(`${v.tipo}|${m}`, () => vehiculo(v.tipo, m), q.x, y, q.z, q.yaw, q.k, color);
          this.sombras.pon(q.x, 0.09, q.z, q.yaw, 2.8 * q.k, 1, (v.tipo === "bus" ? 6.6 : v.tipo === "bomberos" ? 5.8 : 5) * q.k);
          const arde = v.fuego?.echa && p.edificios.find((x) => x.id === v.fuego!.en);
          if (arde) this.chorro(q.x, y, q.z, arde);
        }
      }
    }
    for (const id of this.rodando.keys()) if (!fuera.has(id)) this.rodando.delete(id);
  }
  /** The tourists: before the terminal, those who wait, and before each building, those who visit it (domain/turistas-guerra.ts); this side's first. */
  private paseantes(dt: number): void {
    const { p } = this;
    this.cuerposTuristas.pasa(dt);
    let quedan: number = TURISTAS_VISTOS.todos;
    const suyos = [...p.bandos].filter((b) => !b.fuera).sort((a, b) => Number(b.id === this.yo) - Number(a.id === this.yo));
    for (const b of suyos) {
      const mio = p.aliados(b.id, this.yo);
      const van = (e: EdificioGuerra, ts: readonly TuristaVisto[]): void => {
        if (!mio && !this.veo(e.x, e.z)) return;
        ts.forEach((q, i) => {
          if (quedan-- > 0) this.turista(q, e.id + i);
        });
      };
      const e = p.terminal(b);
      const esperan = p.turismo[b.id]!.enTerminal;
      if (e && esperan) van(e, fila(e, b, radioDe(e.tipo), esperan));
      for (const q of p.edificios) if (q.bando === b.id && q.visitas > 0 && q.obra >= 1 && q !== e) van(q, paseo(q, b, radioDe(q.tipo), q.visitas, this.t));
    }
    for (const t of this.turistas.values()) t.acaba();
  }
  /** One of them; under water, in a bubble, as everyone who wears no wetsuit. */
  private turista(q: TuristaVisto, n: number): void {
    const [i, k] = [n % this.cuerposTuristas.cuantos, pasoDe(q.anda, q.m, TURISTA_M.zancada)];
    const g = this.cuerposTuristas.en(i, k);
    if (!g) return;
    let t = this.turistas.get(g);
    if (!t) this.turistas.set(g, (t = this.nueva(new Tanda(g, this.mat, TURISTAS_VISTOS.todos))));
    const agua = !!this.pompas && this.p.terreno.bajoAgua(q.x, q.z);
    const r = TALLA_UNIDAD.gente * BURBUJA_PERSONA;
    const y = agua ? r - TALLA_UNIDAD.gente * 0.5 + 0.5 + Math.sin(this.t * 1.5 + n * 1.7) * 0.25 : 0;
    t.pon(q.x, y, q.z, q.yaw, GENTE_ALTO / TURISTA_M.alto);
    if (agua) this.pompas!.pon(q.x, y + TALLA_UNIDAD.gente * 0.5, q.z, 0, r);
    else this.sombras.pon(q.x, 0.09, q.z, 0, 1.3);
  }
  /** The smoke of a building that burns: puffs that climb from its top, swell and go. */
  private humea(id: number, x: number, z: number, y: number, r: number): void {
    for (let i = 0; i < 5; i++) {
      const k = (this.t * 0.28 + i / 5 + id * 0.37) % 1;
      const a = i * 2.4 + id;
      this.humos.pon(x + Math.sin(a) * r * 0.35 + k * 3, y * 0.75 + k * 11, z + Math.cos(a) * r * 0.35, a, (0.7 + 2 * k) * Math.min(1, (1 - k) * 3), undefined, undefined, _c.set(k < 0.12 ? 0xff8a2a : 0x5b5f66));
    }
  }
  /** The water the fire engine throws on a building, from the cannon over its cab. */
  private chorro(x: number, y: number, z: number, e: { readonly x: number; readonly z: number }): void {
    for (let i = 0; i < 9; i++) {
      const k = (this.t * 1.3 + i / 9) % 1;
      this.humos.pon(x + (e.x - x) * k, y + 5 + Math.sin(k * Math.PI) * 5 + k * 2, z + (e.z - z) * k, i, 0.3 + 0.5 * k, undefined, undefined, _c.set(0xa9dcf5));
    }
  }
  /** What a vehicle goes on there. */
  private marcha(tierra: string, x: number, z: number): Marcha {
    const s = santuarioGuerra(tierra)!;
    return this.p.terreno.bajoAgua(x, z) ? "submarino" : s.enMar ? "orugas" : s.flotaM ? "colchon" : "ruedas";
  }

  /** Whether a key place stands on the land of a side with the Solar Commander. */
  private deSolar(x: number, z: number): boolean {
    return !!santuarioGuerra(this.p.santuarioClave(x, z) ?? "")?.comandante;
  }

  /** The animals, wherever one looks: each group in its habitat or on its way to another; one that gave up a duel, lying down. */
  private animales(conGente: boolean, dt: number): void {
    this.p.fauna.animales.forEach((a, i) => {
      if (a.fuera === "lejos" || !this.veo(a.x, a.z)) return;
      if (a.grande === "titan") return this.titan(a, conGente, dt);
      const ritmo = this.t * 8 + i * 1.7;
      // Those of the water, up to their backs in it.
      // The fish and the shrimps of the trench, over the ground.
      const vuela = VUELAN[a.especie];
      // (On its way to its pool, by land.)
      const enAgua = a.manada.donde === "agua" && !a.fuera && !a.rastro;
      const y = vuela ? vuela + (i % 4) * 0.7 + Math.sin(this.t * 1.6 + i * 2.1) * 0.8 : enAgua ? HONDO - a.campoM * (a.grande ? 0.22 : 0.5 * this.altoAnimal(a.especie)) : NADAN.has(a.especie) ? 0.5 + (a.grande ? 0 : a.campoM * 0.45) + Math.sin(this.t * 1.1 + i) * 0.3 : 0;
      const tumbado = !!a.duelo?.descansa;
      const k = a.campoM;
      const altoLibre = altoAbominacion(a);
      // A chimera or an abomination, a person until it frees itself; the change takes a moment.
      const libre = a.grande ? this.liberandose(a.id, !!a.duelo?.liberado, dt) : 1;
      const comoPersona = libre < 0.5 && this.humana(a, i, libre, { golpea: !!a.duelo && !tumbado && a.duelo.proximo - this.p.tiempo > DUELO_FAUNA.golpeS - 0.5, tumbado, suelo: enAgua ? HONDO : 0 });
      const ancho = comoPersona ? personaM(a) * 0.5 : k;
      if (!enAgua) this.sombras.pon(a.x, 0.09, a.z, a.yaw, ancho * 0.3, 1, ancho * 0.52);
      // In a duel or an assault, how far its protection is felt.
      if (a.duelo && !tumbado) this.proteccion(a);
      // With a titan, a ring of its colour.
      if (a.ataca !== undefined && !tumbado) this.aros.pon(a.x, 0.24, a.z, 0, 1 + k * 0.5, 1, undefined, _c.set(NEVAEH_COLOR));
      if (comoPersona) {
        // (drawn already)
      } else if (a.grande) {
        const golpea = !!a.duelo && !tumbado && a.duelo.proximo - this.p.tiempo > DUELO_FAUNA.golpeS - 0.5;
        const pose = tumbado ? "quieto" : golpea ? "hechizo" : a.andando || NADAN.has(a.especie) ? (Math.sin(this.t * (a.andando ? 6 : 2.2) + i) > 0 ? "paso1" : "paso2") : "quieto";
        // (Just freed, it grows into its size.)
        const e = (a.grande === "abominacion" ? altoLibre : k) * (libre < 1 && libre >= 0.5 ? 0.72 + 0.28 * suave(libre * 2 - 1) : 1);
        this.grandes.get(`${a.especie}|${pose}`)?.pon(a.x, y, a.z, a.yaw, e, tumbado ? e * 0.55 : e, e);
      } else this.manadas.get(a.especie)!.pon(a.x, y + (a.andando ? Math.abs(Math.sin(ritmo)) * 0.06 * a.campoM : 0), a.z, a.yaw + (a.andando ? Math.sin(ritmo) * 0.06 : 0), k, tumbado ? k * 0.55 : k, k);
      // In a duel, what is left of its energy; with people chosen, a ring under whom they may challenge.
      if (a.duelo && !tumbado && (a.ataca === undefined || this.p.duelos.energia(a) < energiaLlena(a) * 0.995)) this.barra(a.x, comoPersona ? personaM(a) + 1.6 + (this.bajoElMar(a) ? 2 : 0) : y + (a.grande === "abominacion" ? altoLibre + 2 : 2.2 + a.campoM * 0.8), a.z, 1.6 + a.campoM * 0.25, this.p.duelos.energia(a) / energiaLlena(a));
      if (conGente && this.p.duelos.puede(a)) this.discos.pon(a.x, 0.13, a.z, 0, 1 + a.campoM * 0.45, 1, 1 + a.campoM * 0.45, _c.set(0xffe9a8));
    });
  }

  /** How tall that animal's shape is, in times its length. */
  private altoAnimal(especie: string): number {
    const { geometry: g } = this.manadas.get(especie)!.mesh;
    if (!g.boundingBox) g.computeBoundingBox();
    return g.boundingBox!.max.y;
  }
  /** Whether it is one of the trench's, in its sea. */
  private bajoElMar(a: Animal): boolean {
    return a.especie.endsWith("-fondo") && this.p.terreno.bajoAgua(a.x, a.z);
  }
  /**
   * One of Nevaeh's as the person it is, in the pose of what it does, swelling as it frees itself (`libre`, 0 to a half);
   * worn out, lying on its back. False while its figure has not come: the creature is drawn.
   */
  private humana(a: Animal, i: number, libre: number, q: { readonly golpea: boolean; readonly tumbado: boolean; readonly suelo: number }): boolean {
    const agua = this.bajoElMar(a);
    const paso = Math.sin(this.t * (a.grande === "titan" ? 3 : 7) + i) > 0;
    const seca = q.golpea ? "hechizo" : a.andando ? (paso ? "paso1" : "paso2") : "quieto";
    const pose = q.tumbado || !agua ? seca : q.golpea ? "conjura" : a.andando ? (paso ? "nado1" : "nado2") : "flota";
    const t = this.humanas.get(`${a.especie}|${pose}`) ?? this.humanas.get(`${a.especie}|${seca}`);
    if (!t) return false;
    const alto = personaM(a) * (1 + suave(libre * 2) * 0.25);
    if (q.tumbado) t.ponInclinado(a.x, q.suelo + alto * (0.1 - 0.5), a.z, a.yaw, -Math.PI / 2, alto, alto);
    else t.pon(a.x, agua ? 1.2 + alto * (a.andando ? 0.3 : 0.1) + Math.sin(this.t * 1.5 + i) * 0.25 : q.suelo, a.z, a.yaw, alto);
    return true;
  }

  /** A titan: down from the sky, on foot to its sanctuary, and the pose of its blow as it lands. */
  private titan(a: Animal, conGente: boolean, dt: number): void {
    const t = this.p.titanes?.todos.find((o) => o.a === a);
    if (!t || !a.duelo) return;
    const cae = Math.max(0, t.baja) / TITAN.bajaS;
    const y = TITAN_CAE_M * cae * cae;
    const golpea = a.duelo.proximo - this.p.tiempo > TITAN.golpeS - 0.9;
    // A person, as big as a building, until somebody brings it under half its energy (§7.8d).
    // (It comes back as a person, however it left the last time.)
    if (cae && !a.duelo.liberado) this.libres.delete(a.id);
    const libre = this.liberandose(a.id, !!a.duelo.liberado, dt);
    const comoPersona = libre < 0.5 && this.humana(a, 0, libre, { golpea: golpea && !cae, tumbado: false, suelo: y });
    const alto = personaM(a) * (libre < 0.5 ? 1 : 1 + (LIBERADA - 1) * suave(libre * 2 - 1));
    const pose = cae ? "quieto" : golpea ? "hechizo" : a.andando ? (Math.sin(this.t * 3) > 0 ? "paso1" : "paso2") : "quieto";
    const r = TITAN.cuerpoM * (1 - 0.6 * cae);
    this.sombras.pon(a.x, 0.09, a.z, a.yaw, r * 1.2, 1, r);
    if (!comoPersona) this.grandes.get(`${a.especie}|${pose}`)?.pon(a.x, y, a.z, a.yaw, alto);
    this.aros.pon(a.x, 0.24, a.z, 0, TITAN.cuerpoM * 1.5, 1, undefined, _c.set(NEVAEH_COLOR));
    if (!cae) this.barra(a.x, alto + 2.5, a.z, 12, this.p.duelos.energia(a) / energiaLlena(a));
    if (!cae) this.proteccion(a);
    if (conGente && !cae) this.discos.pon(a.x, 0.13, a.z, 0, TITAN.cuerpoM * 1.35, 1, undefined, _c.set(0xffe9a8));
  }

  /** A character's own figure, asked for the first time one sees them: each is once in the match. */
  private pidePersona(id: string, ropa?: UniformeId): void {
    const k = ropa ? `${id}~${ropa}` : id;
    if (this.pedidos.has(k)) return;
    this.pedidos.add(k);
    // (A hero may be on several sides.)
    void Promise.all(ropa ? this.enPoses(this.heroes, k, 8, id, (x) => heroeVestido(x, ropa)) : this.enPoses(this.heroes, id, 1, id, heroe, heroeAgua));
  }
  /** The uniform of what someone is at now; none, in their free time. */
  private faena(u: UnidadGuerra): UniformeId | undefined {
    return uniformeDeFaena(u, (e) => this.p.blanco(e)?.e?.tipo);
  }

  private barra(x: number, y: number, z: number, ancho: number, k: number, color?: number): void {
    // The whole, dark, and in front what is left (green, amber, red; its length says it too).
    this.barras.pon(x, y, z, 0, ancho, 1, 0.8, _c.set(0x1b1f1d));
    this.barras.pon(x - (ancho * (1 - k)) / 2, y, z + 0.12, 0, ancho * k, 0.8, 1, _c.set(color ?? (k > 0.6 ? 0x6ee06a : k > 0.3 ? 0xffc23a : 0xff5a46)));
  }

  /** The guardian that changes shape: a giant that walks, or its storm. */
  private catastrofe(u: UnidadGuerra, santuario: string, dt: number): void {
    let c = this.catastrofes.get(u.id);
    if (!c) {
      this.catastrofes.set(u.id, (c = new CatastrofeVista(santuarioGuerra(santuario)!.catastrofe.modelo, this.mat)));
      this.escena.add(c.root);
    }
    c.root.visible = true;
    c.frame(dt, { x: u.x, z: u.z, yaw: u.yaw, forma: u.forma!, cambia: u.cambia ?? 0, andando: u.andando, golpe: this.p.tiempo - u.proximo + PARTIDA.golpeS });
  }

  /** A guardian's energy round its light model, where it is drawn. */
  private poder(u: UnidadGuerra, santuario: string, g: THREE.BufferGeometry, y: number, k: number): void {
    let q = this.poderes.get(u.id);
    if (!q) {
      const vista = poderDeLigero(santuario, g);
      if (!vista) return;
      this.poderes.set(u.id, (q = { caja: new THREE.Group().add(vista.root), vista }));
      this.escena.add(q.caja);
    }
    q.caja.visible = true;
    q.caja.position.set(u.x, y, u.z);
    q.caja.rotation.y = u.yaw;
    q.caja.scale.setScalar(k);
    q.vista.update(this.t + u.id * 7, EN_GUERRA.fuerza);
  }

  /** Someone with their whole model, `k` times their size; false: draw the light one. */
  private entero(u: UnidadGuerra, santuario: string, lanza: boolean, k: number, humano: boolean, n: Nado): boolean {
    const receta = (u.heroe && this.modelos.propios?.get(u.heroe.id)) || undefined;
    if (!this.completos || !(this.modelos.todos || receta)) return false;
    return this.completos.pon(
      { id: u.id, nivel: claseDe(u), profesion: u.profesion, jefe: u.jefe, especie: u.especie, santuario, humano, heroe: u.heroe?.id ?? u.persona, receta, ropa: this.faena(u) },
      { x: u.x, y: vuela(u) ? GUARDIAN_ALTO + Math.sin(this.t * 1.6 + u.id) * 1.4 : n.y, z: u.z, yaw: u.yaw, k, gesto: lanza ? "hechizo" : n.nada ? (u.andando ? "nada" : "flota") : u.andando ? "anda" : "quieto", agua: n.nada, cabeceo: n.cabeceo },
    );
  }

  /** How far a final boss, or one of Nevaeh's, is into its freed form now (0 the man or the woman, 1 freed), a step nearer what it is. */
  private liberandose(id: number, liberado: boolean, dt: number): number {
    const m = this.libres.get(id) ?? (liberado ? 1 : 0);
    const a = liberado ? Math.min(1, m + dt / CAMBIO_S) : Math.max(0, m - dt / CAMBIO_S);
    this.libres.set(id, a);
    return a;
  }

  /** How far the protection of who was born with one is felt: a thin ring that breathes. */
  private proteccion(q: Nacido & { readonly x: number; readonly z: number; readonly id: number }): void {
    const r = radioNatal(q, "proteccion");
    if (r) this.halos.pon(q.x, 0.26, q.z, 0, r * (0.97 + 0.03 * Math.sin(this.t * 2 + q.id)), 1, undefined, _c.set(NATALES.proteccion.color));
  }

  private alguien(u: UnidadGuerra, elegida: boolean, dt: number, sola: boolean): void {
    const c = this.colores[u.bando]!;
    const s = this.p.bandos[u.bando]!.santuario;
    // A final boss: a man or a woman until its passive spell frees it; the change takes a moment.
    const libre = u.secundario ? this.liberandose(u.id, !!u.liberado, dt) : 1;
    // The man or the woman swells as it goes; just freed, it grows into its size.
    const humano = libre < 0.5;
    const crece = (humano ? 1 + suave(libre * 2) * 0.4 : 0.72 + 0.28 * suave(libre * 2 - 1)) * talla(u, humano);
    const r = pisa(u);
    this.discos.pon(u.x, 0.14, u.z, 0, r, 1, r, c);
    if (elegida) this.elegidos.pon(u.x, 0.2, u.z, 0, r);
    // What spells have left on it: held or slowed, sheltered, in fury, silenced.
    const ahora = this.p.tiempo;
    if (u.frenada && ahora < u.frenada.hasta) this.ondas.pon(u.x, 0.3, u.z, 0, r * 1.3, 1, undefined, _c.set(u.frenada.paso ? 0x9fdcff : 0x4f9b3c));
    if (u.abrigo && ahora < u.abrigo.hasta) this.ondas.pon(u.x, 0.6, u.z, this.t, r * 1.55, 1, undefined, _c.set(0xffe9a8));
    if (u.furia && ahora < u.furia.hasta) this.ondas.pon(u.x, 0.45, u.z, -this.t * 2, r * (1.4 + 0.15 * Math.sin(this.t * 8)), 1, undefined, _c.set(0xff5a46));
    if (ahora < (u.callada ?? 0)) this.ondas.pon(u.x, 0.75, u.z, 0, r * 1.1, 1, undefined, _c.set(0x8d8f96));
    // How far its passive spells are felt: a thin ring that breathes.
    for (const id of u.hechizos) {
      const h = hechizo(id)!;
      if (h.donde === "pasivo" && h.radioM) this.halos.pon(u.x, 0.22, u.z, 0, h.radioM * (0.97 + 0.03 * Math.sin(this.t * 2 + u.id)), 1, undefined, _c.set(h.color));
    }
    // And the protection it was born with, if it was.
    this.proteccion(u);
    // Lending a hand in a building, its arms up now and then.
    const lanza = u.proximo - this.p.tiempo > 0.75 || ((u.orden.tipo === "obrar" || !!u.quehacer?.ahi) && !u.andando && !u.cansada && Math.sin(this.t * 4 + u.id) > 0);
    const ritmo = this.t * 9 + u.id;
    let alto = altoBarra(u, crece, humano);
    const n = this.nado(u, lanza, crece, humano, dt);
    const paso = Math.sin(ritmo) > 0;
    const seca = lanza ? "hechizo" : u.andando ? (paso ? "paso1" : "paso2") : "quieto";
    const pose = n.nada ? (lanza ? "conjura" : u.andando ? (paso ? "nado1" : "nado2") : "flota") : seca;
    // Someone with a face of their own keeps it: until their figure of under water comes (or if it fails), the dry one.
    const suya = (m: ReadonlyMap<string, Tanda>, k: string) => m.get(`${k}|${pose}`) ?? m.get(`${k}|${seca}`);
    const jefe = humano ? suya(this.humanos, `${s}|${u.jefe ?? 0}`) : undefined;
    if (u.persona) this.pidePersona(u.persona);
    const quien = u.heroe?.id ?? u.persona;
    const ropa = this.faena(u);
    // (A hero the player made is drawn whole, in their own pieces.)
    // (With whole models on, only whoever has none.)
    if (quien && ropa && !(this.modelos.todos && modeloDePersona(quien)) && !this.modelos.propios?.has(quien)) this.pidePersona(quien, ropa);
    const heroe = quien && ((!n.nada && ropa && this.heroes.get(`${quien}~${ropa}|${pose}`)) || suya(this.heroes, quien));
    const y = u.andando && !n.nada ? Math.abs(Math.cos(ritmo)) * 0.18 : 0;
    if (u.forma) {
      this.catastrofe(u, s, dt);
      alto = 24;
    } else if (u.animal) {
      // (A resident of the new race, of a resident's size.)
      this.maestroAnimal(u, s, (altoDe(u.nivel) / TALLA_UNIDAD.maestro) * (lanza ? 1.1 : 1), n.y, ritmo);
    } else if (this.entero(u, s, lanza, crece, humano, n)) {
      if (u.heroe) this.discos.pon(u.x, 0.16, u.z, 0, r * 1.35, 1, r * 1.35, _c.set(0xffd257));
    } else if (jefe) {
      jefe.pon(u.x, n.y + y * crece, u.z, u.yaw, crece);
    } else if (heroe) {
      heroe.pon(u.x, n.y + y * crece, u.z, u.yaw, crece);
      // A gold ring round its side's: who the hero is, seen from up here.
      if (u.heroe) this.discos.pon(u.x, 0.16, u.z, 0, r * 1.35, 1, r * 1.35, _c.set(0xffd257));
    } else if (claseDe(u) === 1 || humano) {
      const k = humano ? (TALLA_UNIDAD.jefeHumano / TALLA_UNIDAD.gente) * crece : crece;
      const rol = ROPA_OFICIO[u.profesion]!;
      if (humano || !this.ligera.pon({ id: u.id, santuario: s }, n.nada ? "buceo" : (ropa ?? rol), n.nada ? "buceo" : rol, pose, u.x, n.y + y * k, u.z, u.yaw, k)) {
        this.gente.get(`${u.profesion}|${pose}|cuerpo`)!.pon(u.x, n.y + y * k, u.z, u.yaw, k);
        this.gente.get(`${u.profesion}|${pose}|ropa`)!.pon(u.x, n.y + y * k, u.z, u.yaw, k, k, k, c);
      }
    } else {
      const buzo = n.nada && claseDe(u) === 2;
      const enAire = vuela(u);
      // (A guardian with no wings strides over whatever there is: on the ground, or up the mountain it crosses.)
      const anda = enAire && !!santuarioGuerra(s)!.guardian.anda;
      const zancada = Math.sin(this.t * 3.6 + u.id) > 0 ? "paso1" : "paso2";
      const t = buzo ? this.maestroBuzo(u, s, pose as PoseAgua) : claseDe(u) === 2 ? this.tandaMaestro(u, s) : this.criaturas.get(anda ? `4|${s}|${lanza ? "hechizo" : u.andando ? zancada : "quieto"}` : enAire ? `4|${s}` : `${claseDe(u)}|${s}|${u.jefe ?? 0}`);
      const alas = enAire && CON_ALAS.has(santuarioGuerra(s)!.guardian.modelo);
      if (anda) alto = (this.alturas.get(u.id) ?? 0) + 19 * crece;
      const y = anda ? this.sube(u, dt) : enAire ? GUARDIAN_ALTO + Math.sin(this.t * 1.6 + u.id) * 1.4 : n.nada ? n.y : n.y + (u.andando ? Math.abs(Math.sin(ritmo * 0.6)) * 0.45 : 0);
      const k = (lanza ? 1.1 : 1) * crece;
      if (n.cabeceo && !buzo) t?.ponInclinado(u.x, y, u.z, u.yaw + (u.andando ? Math.sin(ritmo * 0.45) * 0.1 : 0), n.cabeceo, (u.secundario ? TALLA_UNIDAD.jefe : 4) * k, k);
      else t?.pon(u.x, y, u.z, u.yaw + (u.andando && !enAire ? Math.sin(ritmo * 0.6) * 0.08 : 0), k, alas ? k * (1 + 0.25 * Math.sin(this.t * 3.2)) : k, k);
      if (enAire && t) this.poder(u, s, t.mesh.geometry, y, k);
    }
    // (A master turned into an animal of the sea breathes there.)
    if (n.pompa && !(u.animal && NADAN.has(especieMaestro(u, s)))) this.pompas?.pon(u.x, n.pompa.y, u.z, 0, n.pompa.r);
    // And a green one round the new race's, people and animals at once.
    if (u.raza) this.discos.pon(u.x, 0.16, u.z, 0, r * 1.22, 1, r * 1.22, _c.set(0x8ff0a8));
    // A silver ring round a Wendigo's, so it is found among the others from its first level.
    if (u.secundario) this.discos.pon(u.x, 0.16, u.z, 0, r * 1.3, 1, r * 1.3, _c.set(0xdfe7ef));
    if (!vuela(u)) alto += n.alza;
    else if (!u.forma && !santuarioGuerra(s)!.guardian.anda) this.impulsa(u, GUARDIAN_ALTO);
    const cara = u.heroe && this.retratos.get(u.bando);
    if (cara) {
      cara.visible = true;
      cara.scale.setScalar(4.2 + 0.4 * u.nivel);
      cara.position.set(u.x, alto + 3.4 + 0.2 * u.nivel, u.z);
    }
    if (this.mar?.agua && this.mar.cortinas.length && !u.forma) this.cruza(u, r);
    this.rol(u, alto, r, elegida && sola);
    const carga = cargaDe(u);
    if (carga) {
      const k = crece * (claseDe(u) === 2 ? TALLA_UNIDAD.maestro / TALLA_UNIDAD.gente : 1);
      this.cargas.get(carga)!.pon(u.x + Math.sin(u.yaw) * EN_MANOS.delante * k, n.y + y * k + (n.nada && u.andando ? EN_MANOS.nadando : EN_MANOS.alto) * k, u.z + Math.cos(u.yaw) * EN_MANOS.delante * k, u.yaw, k);
    }
    const lleno = this.p.lleno(u);
    if (u.energia < lleno * 0.995 || elegida) this.barra(u.x, alto, u.z, 2.4 + u.nivel * 0.9, u.energia / lleno, u.cansada ? CANSADO : undefined);
  }

  /** Nevaeh, where one sees her: her figure, as tall as the last level, a ring of light and her face over it; just come, a wave goes out from her. */
  private magnate(): void {
    const { nevaeh: n } = this.p;
    if (!this.veo(n.x, n.z)) return;
    const crece = crecida(8);
    const agua = this.p.terreno.bajoAgua(n.x, n.z);
    const pose = agua ? "flota" : "quieto";
    const y = agua ? 3 + Math.sin(this.t * 1.5) * 0.3 : 0;
    const alto = TALLA_UNIDAD.gente * crece + y;
    (this.heroes.get(`${NEVAEH.id}|${pose}`) ?? this.heroes.get(`${NEVAEH.id}|quieto`))?.pon(n.x, y, n.z, Math.sin(this.t * 0.4) * 0.5, crece);
    const r = NEVAEH.cercaM;
    this.discos.pon(n.x, 0.16, n.z, 0, r, 1, r, _c.set(NEVAEH_COLOR));
    this.halos.pon(n.x, 0.24, n.z, 0, r * (1.25 + 0.1 * Math.sin(this.t * 2)), 1, undefined, _c.set(NEVAEH_COLOR));
    if (n.lleva < LLEGA_S) this.ondas.pon(n.x, 0.5, n.z, 0, r + (24 * n.lleva) / LLEGA_S, 1, undefined, _c.set(0xffffff));
    const cara = this.retratos.get(NEVAEH_BANDO)!;
    cara.visible = true;
    cara.scale.setScalar(7.5);
    cara.position.set(n.x, alto + 5, n.z);
  }

  /** Its role: the mark over its head, which beats while it is at it; how far its help goes, if it alone is chosen; and round whoever is being helped, a ring of that role's colour. */
  private rol(u: UnidadGuerra, alto: number, r: number, elegida: boolean): void {
    const ahora = this.p.tiempo;
    const obra = ahora - (u.trabajo ?? -99) < ROL.sigueS;
    const k = (1.05 + 0.13 * u.nivel) * (obra ? 1.12 + 0.12 * Math.sin(this.t * 7 + u.id) : 1);
    // (beside the hero's portrait, which would cover it)
    const x = u.x + (u.heroe && this.retratos.has(u.bando) ? 3 + 0.2 * u.nivel : 0);
    this.marcas.get(u.profesion)!.pon(x, alto + 1.5 + k * 0.6, u.z, 0, k, k, k, _c.set(0xffffff));
    const alcance = u.profesion === "medico" || u.profesion === "estratega" ? OFICIOS[u.profesion].radioM : 0;
    if (alcance && elegida) this.aros.pon(u.x, 0.26, u.z, 0, alcance, 1, alcance, _c.set(COLOR_PROFESION[u.profesion]));
    for (const [i, q] of (["medico", "estratega"] as const).entries())
      if (ahora - (u.ayudada?.[q] ?? -99) < ROL.sigueS / 3) this.ayudas.pon(u.x, 0.34 + i * 0.08, u.z, 0, r * (1.15 + 0.22 * i + 0.08 * Math.sin(this.t * 6 + u.id)), 1, undefined, _c.set(COLOR_PROFESION[q]));
  }

  /** How high the ground a striding guardian treads is, followed without jolts. */
  private sube(u: UnidadGuerra, dt: number): number {
    const y = this.alturas.get(u.id) ?? 0;
    const va = y + (this.campo.altura(u.x, u.z) - y) * Math.min(1, dt * 3);
    this.alturas.set(u.id, va);
    return va;
  }

  /** In flight: two rings of air going out, behind if it is on its way and under it if it is still, widening and dying away. */
  private impulsa(u: UnidadGuerra, y: number): void {
    const [fx, fy, fz] = u.andando ? [-Math.sin(u.yaw) * 0.9, -0.44, -Math.cos(u.yaw) * 0.9] : [0, -1, 0];
    for (const n of [0, 0.5]) {
      const p = (this.t / (2 * IMPULSO_GUARDIAN.cadaS) + u.id * 0.37 + n) % 1;
      const d = (u.andando ? 9 : 2) + 8 * p;
      this.impulsos.ponHacia(u.x + fx * d, y + fy * d, u.z + fz * d, _s.set(fx, fy, fz), 3 + 4.5 * p, _c.set(IMPULSO_GUARDIAN.color).multiplyScalar(Math.min(1, p * 8) * (1 - p) ** 1.5));
    }
  }

  /** Crossing the barrier, the water opens in rings. */
  private cruza(u: UnidadGuerra, r: number): void {
    const agua = this.p.terreno.bajoAgua(u.x, u.z);
    if ((this.bajoAgua.get(u.id) ?? agua) !== agua && this.destellos.length < CAP_DESTELLOS) this.destellos.push({ de: [u.x, u.z], a: [u.x, u.z], color: CRUZA, r: 1, cuerpo: true, area: 3 + r * 1.6, t: 0 });
    this.bajoAgua.set(u.id, agua);
  }

  /**
   * Who is under water, whatever their sanctuary (Berón 2026-12-28 and 2026-12-30 17:05: «bajo el agua los guerreros se siguen
   * moviendo con el traje de nado y los demás usan la burbuja para poder llevar sus uniformes especiales»): off the ground,
   * the warriors lying along their way in the wetsuit or treading, the people of the other roles standing in a bubble in
   * their uniform, the insignias rocking and a freed final boss leaning into it. Who flies over all, and the catastrophe, as in the air.
   */
  private nado(u: UnidadGuerra, lanza: boolean, crece: number, humano: boolean, dt: number): Nado {
    if (!this.mar || u.forma || vuela(u)) return EN_SECO;
    const dentro = this.p.terreno.bajoAgua(u.x, u.z) ? 1 : 0;
    let m = this.nados.get(u.id);
    if (!m) this.nados.set(u.id, (m = { agua: dentro, tumbado: 0 }));
    m.agua += Math.sign(dentro - m.agua) * Math.min(Math.abs(dentro - m.agua), dt / 0.5);
    const va = dentro && u.andando && !lanza ? 1 : 0;
    m.tumbado += Math.sign(va - m.tumbado) * Math.min(Math.abs(va - m.tumbado), dt / 0.6);
    if (!m.agua) return EN_SECO;
    const alto = (humano ? TALLA_UNIDAD.jefeHumano : [0, TALLA_UNIDAD.gente, TALLA_UNIDAD.maestro, 5, 0, TALLA_UNIDAD.jefe][claseDe(u)]!) * crece;
    const bestia = !u.heroe && (claseDe(u) === 3 || (!!u.secundario && !humano));
    const sube = 1.2 + alto * (bestia ? 0.12 : 0.4);
    const mece = Math.sin(this.t * 1.5 + u.id * 1.7);
    if (!bestia && u.profesion !== "guerrero") {
      // It closes round them as they go in; they stand in it, off the ground.
      const r = alto * BURBUJA_PERSONA;
      const y = m.agua * (r - alto * 0.5 + 0.5 + mece * 0.25);
      return { nada: false, alza: y + r - alto * 0.5, y, cabeceo: 0, pompa: { y: y + alto * 0.5, r: r * suave(m.agua) } };
    }
    // One who stands in the water has the feet lower than one who lies in it: by how they are drawn, also on their way out.
    const tendido = m.agua > 0.5 && u.andando && !lanza;
    const y = m.agua * (sube * (bestia || tendido ? 1 : 0.4) + mece * 0.25);
    const cabeceo = !bestia ? 0 : claseDe(u) === 3 ? m.agua * mece * 0.13 : m.agua * suave(m.tumbado) * 1.1;
    return { nada: m.agua > 0.5, alza: m.agua * sube * 0.45, y, cabeceo };
  }

  /** A warrior master in the wetsuit, in one of the poses of under water: made the first time one is seen so. */
  private maestroBuzo(u: UnidadGuerra, santuario: string, pose: PoseAgua): Tanda {
    const id = especieMaestro(u, santuario);
    const k = `${claveMaestro(id, u, santuario)}|${pose}`;
    let t = this.criaturas.get(k);
    if (!t) this.criaturas.set(k, (t = this.nueva(new Tanda(maestroAgua(id, pose, avioDe(u.profesion), hechizo(`esfera-${santuarioGuerra(santuario)!.esfera}`)!.color), this.mat, 120))));
    return t;
  }

  /** A master as its animal (its spell, `TRANSFORMACION`), as big as it is as a person: on its feet, in the air or over the seabed, as the animals of the map. */
  private maestroAnimal(u: UnidadGuerra, santuario: string, k: number, y: number, ritmo: number): void {
    const id = especieMaestro(u, santuario);
    let t = this.criaturas.get(`animal|${id}`);
    if (!t) this.criaturas.set(`animal|${id}`, (t = this.nueva(new Tanda(encaja(animalCampo(id), { ancho: TALLA_UNIDAD.maestro * 1.35, alto: TALLA_UNIDAD.maestro }), this.mat, 120))));
    const sube = (VUELAN[id] ?? (NADAN.has(id) ? 1.2 : 0)) + (VUELAN[id] || NADAN.has(id) ? Math.sin(this.t * 1.6 + u.id) * 0.4 : u.andando ? Math.abs(Math.sin(ritmo * 0.6)) * 0.35 : 0);
    t.pon(u.x, y + sube, u.z, u.yaw + (u.andando ? Math.sin(ritmo * 0.6) * 0.08 : 0), k);
  }

  /**
   * A master's instances: those of the animal it was born of, which may be any the map has (Berón 2026-12-30 11:24), so
   * they are made when the first of them shows up; with what its trade carries, in its sanctuary's colour.
   */
  private tandaMaestro(u: UnidadGuerra, santuario: string): Tanda {
    const id = especieMaestro(u, santuario);
    const k = claveMaestro(id, u, santuario);
    let t = this.criaturas.get(k);
    if (!t) this.criaturas.set(k, (t = this.nueva(new Tanda(maestro(id, u.profesion, hechizo(`esfera-${santuarioGuerra(santuario)!.esfera}`)!.color), this.mat, 120))));
    return t;
  }

  /**
   * The spells that stay on the field, each in its colour over its ground: a blizzard closes in turning, with its snow
   * flying round; thorns stand still and bristle. And how far the spell being aimed reaches.
   */
  private hechizos(): void {
    for (const z of this.p.zonas) {
      if (z.bando !== this.yo && !this.veo(z.x, z.z)) continue;
      const h = hechizo(z.hechizo)!;
      const r = h.radioM;
      _c.set(h.color);
      this.charcos.pon(z.x, 0.22, z.z, 0, r, 1, r, _c);
      this.aros.pon(z.x, 0.3, z.z, 0, r, 1, r, _c);
      if (h.forma === "espinas") {
        // Spikes of its colour, each at its own place, quivering.
        for (let i = 0; i < 22; i++) {
          const a = i * 2.399963;
          const d = r * Math.sqrt((i + 0.5) / 22) * 0.95;
          const alto = 1.3 + ((i * 7) % 5) * 0.35 + 0.12 * Math.sin(this.t * 7 + i);
          this.bolas.pon(z.x + Math.cos(a) * d, alto * 0.5, z.z + Math.sin(a) * d, a, 0.28, alto, 0.28, _c);
        }
      } else {
        for (let i = 0; i < 3; i++) this.aros.pon(z.x, 0.4 + i * 0.3, z.z, 0, r * (1 - ((this.t * 0.45 + i / 3) % 1) * 0.85), 1, undefined, _c);
        for (let i = 0; i < 18; i++) {
          const a = i * 2.399963 + this.t * (1.6 + (i % 3) * 0.5);
          const d = r * (0.25 + 0.7 * ((i * 0.618) % 1));
          this.bolas.pon(z.x + Math.cos(a) * d, 1 + ((i * 5) % 7) * 0.55 + Math.sin(this.t * 3 + i) * 0.4, z.z + Math.sin(a) * d, 0, 0.32, 0.32, 0.32, _c.set(0xffffff));
        }
      }
    }
    const u = this.mira && this.p.blanco(this.mira.de)?.u;
    if (!u || u.descansa > 0) return void (this.mira = undefined);
    this.aros.pon(u.x, 0.3, u.z, 0, this.mira!.alcanceM * (1 + 0.01 * Math.sin(this.t * 6)), 1, undefined, _c.set(0xffffff));
  }

  private luces(dt: number): void {
    for (const h of this.destellos) {
      h.t += dt;
      const k = Math.min(1, h.t / VUELO_S);
      if (!h.cuerpo) this.bolas.pon(h.de[0] + (h.a[0] - h.de[0]) * k, 3.2 + (h.alto ?? 0) * k + Math.sin(k * Math.PI) * 3, h.de[1] + (h.a[1] - h.de[1]) * k, 0, h.r * (0.8 + 0.4 * k), undefined, undefined, h.color);
      if (h.cuerpo || k > 0.7) {
        const e = h.cuerpo ? k : (k - 0.7) / 0.3;
        // An area blow opens out to all it reaches.
        this.ondas.pon(h.a[0], 0.5 + (h.alto ?? 0) + e, h.a[1], 0, h.area ? h.area * (0.25 + 0.75 * e) : h.r * (1 + e * 2.2), 1, undefined, h.color);
      }
    }
    this.destellos = this.destellos.filter((h) => h.t < VUELO_S);
    // A building at zero gives off light, and a black hole takes it.
    this.agujeros.frame(dt, (x, y, z, r, color) => this.aros.pon(x, y, z, 0, r, 1, undefined, color));
    if (this.marca) {
      this.marca.t += dt;
      const k = this.marca.t / 0.7;
      this.marcaMesh.visible = k < 1;
      this.marcaMesh.position.set(this.marca.x, 0.4, this.marca.z);
      this.marcaMesh.scale.setScalar(1.6 - k);
      (this.marcaMesh.material as THREE.MeshBasicMaterial).color.set(this.marca.ataque ? 0xff4a3a : 0xffffff);
    }
  }

  /** How far a tap that meets the ground at (x, z) falls from someone `alto` tall: what stands up is seen further from the camera than its feet. */
  private hasta(q: { readonly x: number; readonly z: number }, alto: number, x: number, z: number): number {
    return Math.hypot(q.x - x, Math.max(q.z - alto * CAMARA_FUGA, Math.min(q.z, z)) - z);
  }
  /** The same for a unit; one in the air, by its body or by its ring on the ground, not by the way between. */
  private hastaUnidad(u: UnidadGuerra, x: number, z: number): number {
    if (vuela(u) && !u.forma && santuarioGuerra(this.p.bandos[u.bando]!.santuario)!.guardian.anda) return Math.min(this.hasta(u, 0, x, z), this.hasta({ x: u.x, z: u.z - (8 + (this.alturas.get(u.id) ?? 0)) * CAMARA_FUGA }, 0, x, z));
    if (vuela(u) && !u.forma) return Math.min(this.hasta(u, 0, x, z), this.hasta({ x: u.x, z: u.z - GUARDIAN_ALTO * CAMARA_FUGA }, 0, x, z));
    return this.hasta(u, u.forma ? 20 : altoBarra(u, talla(u)), x, z);
  }

  /** Whether that is Nevaeh, in sight. */
  nevaehBajo(x: number, z: number): boolean {
    const { nevaeh: n } = this.p;
    return this.veo(n.x, n.z) && this.hasta(n, altoDe(8), x, z) < NEVAEH.cercaM;
  }

  /** The animal it sees under a point of the ground, if any; a chimera or an abomination, far harder than its herd, only when none of the others is there. */
  animalBajo(x: number, z: number): Animal | undefined {
    const alto = (a: Animal) => (a.grande && !a.duelo?.liberado ? personaM(a) : a.grande === "titan" ? personaM(a) * LIBERADA : a.grande === "abominacion" ? altoAbominacion(a) : a.campoM * 0.5);
    const d = (a: Animal) => this.hasta(a, alto(a), x, z) - a.campoM / 2;
    return this.p.fauna.animales.filter((a) => a.fuera !== "lejos" && d(a) < 1.8 && this.veo(a.x, a.z)).sort((a, b) => Number(!!a.grande) - Number(!!b.grande) || d(a) - d(b))[0];
  }

  dispose(): void {
    this.completos?.dispose();
    for (const c of this.catastrofes.values()) c.dispose();
    for (const q of this.poderes.values()) q.vista.dispose();
    for (const s of this.retratos.values()) s.material.map?.dispose(), s.material.dispose();
    this.agujeros.dispose();
    for (const g of this.enteros.values()) g.dispose();
    this.minis.dispose();
    this.krillClave.dispose();
    this.niebla.dispose();
    this.mar?.dispose();
  }

  /** What this side knows to be under a point of the ground: a unit, a building (or the memory of one), or nobody. */
  bajo(x: number, z: number): UnidadGuerra | EdificioGuerra | Recuerdo | undefined {
    let mejor: UnidadGuerra | undefined;
    let dm = 9;
    for (const u of this.p.unidades) {
      const d = enCampo(u) && (u.bando === this.yo || this.veo(u.x, u.z)) ? this.hastaUnidad(u, x, z) - alcanza(u) : 99;
      if (d < 2.4 && d < dm) (dm = d), (mejor = u);
    }
    // (what stands up, or floats, is seen further from the camera than the ground it takes up: anywhere on it is it; but the
    // colossal is so wide that its whole height would take the taps meant for the plots behind)
    const lejos = (e: Recuerdo) => {
      const { crece, sube } = this.erguidos.get(`${e.x}|${e.z}`) ?? { crece: 1, sube: 1 };
      const alto = this.altoDe(this.clave(e.bando, e.tipo)) * crece * sube * (edificio(e.tipo)?.nucleo ? 0.4 : 0.85);
      const dz = Math.max(e.z - (this.flota(e) + alto) * CAMARA_FUGA, Math.min(e.z, z));
      return Math.hypot(e.x - x, dz - z);
    };
    // Of two, the one in front: it hides the other.
    return mejor ?? this.sabidos().filter((e) => !this.p.bandos[e.bando]!.fuera && lejos(e) < radioDe(e.tipo) + 1).sort((p, q) => q.z - p.z)[0];
  }
}
