import { EGYPT_GODS, MURAL_PLANETS, MURAL_SCENES, OLYMPIANS, SUN_STORIES, type ArtKind } from "./muros-nave";

/**
 * LAS ESTATUAS DE LAS ESFERAS (D43, D48, T50; docs/design/montana-hueca.md «El centro galáctico»).
 *
 * Berón (2026-12-10, D43): «los murales pasen a ser objetos 3D, ¿quizás estatuas? Y estarían dentro de esferas
 * transparentes que harían de marco»; D48: las estatuas de cada esfera son las escenas de su mural («sí»): las culturas de
 * cada planeta y las cuatro historias de Jesús en el Sol.
 *
 * Every figure of every scene of the murals (MURAL_SCENES: its `figures`, the tokens its painting drew) is a statue here,
 * as a sculpture of the same scene: who it is, how it stands, what it holds (REAL: the scene's work, `from`; the
 * sculpture, ours, after the painting). The Sun's stories are groups of their own (SUN_GROUPS). Drawn with blocks
 * (adapters/three/s3-estatuas.ts), painted in each culture's colours as the real works were (the Parthenon's frieze and
 * the Egyptian reliefs were painted); laid on their sphere's equator by domain/estatuas.ts.
 */

export type Pose =
  | "pie" // standing
  | "camina"
  | "sentado"
  | "arrodillado"
  | "tumbado"
  | "agachado" // crouching (Jesus writing on the ground)
  | "brazos" // arms raised (adoration, the healed man, Tláloc, the goddess)
  | "reza" // hands joined before the chest
  | "tira" // pulling a rope (the trackers)
  | "carga" // a load on the shoulder
  | "toca" // playing an instrument
  | "danza"
  | "vuela" // flying, level, ribbons behind (apsaras, feitian)
  | "nada" // swimming, level
  | "meditacion"; // padmasana

export type Cabeza = "humana" | "chacal" | "halcon" | "ibis" | "cocodrilo" | "gata" | "carnero" | "escarabajo";
export type Tocado =
  | "disco"
  | "doble"
  | "atef"
  | "cuernos-disco"
  | "trono"
  | "pluma"
  | "disco-luna"
  | "nemes"
  | "buitre"
  | "casco"
  | "petaso"
  | "velo"
  | "hiedra"
  | "penacho"
  | "tlaloc"
  | "corona"
  | "futou"
  | "paja"
  | "turbante";
export type Lleva =
  | "uas"
  | "anj"
  | "paleta"
  | "cetro-flagelo"
  | "sistro"
  | "lanza"
  | "baston"
  | "jarra"
  | "cuenco"
  | "antorcha"
  | "cetro"
  | "martillo"
  | "tridente"
  | "rama"
  | "arco"
  | "sombrilla"
  | "carga"
  | "azada"
  | "cuerda"
  | "maraca"
  | "tambor"
  | "concha"
  | "trompeta"
  | "loto"
  | "laud"
  | "piedra"
  | "muleta"
  | "semillas"
  | "palo";
export type Ropa = "faldellin" | "tunica" | "vestido" | "momia" | "himation" | "desnudo" | "capa" | "manto";

export interface Persona {
  readonly forma: "persona";
  readonly pose: Pose;
  readonly cabeza?: Cabeza;
  readonly tocado?: Tocado;
  readonly lleva?: Lleva;
  readonly ropa?: Ropa;
  readonly mujer?: boolean;
  readonly barba?: boolean;
  readonly halo?: boolean;
  /** Its skin, when the work gives it a colour of its own (the Egyptian gods: Osiris green, Anubis black). */
  readonly piel?: "negro" | "verde" | "rojo" | "ocre" | "azul";
  /** Its height against a grown person's (a child, 0,6). */
  readonly talla?: number;
  /** Jesus (the Sun's stories): his white robe and red mantle, as the paintings of reference. */
  readonly jesus?: boolean;
}
export type AnimalId = "vaca" | "caballo" | "burro" | "camello" | "elefante" | "jaguar" | "coyote" | "ciervo" | "gato" | "ammit" | "serpiente";
export interface Animal {
  readonly forma: "animal";
  readonly animal: AnimalId;
  /** A rider on it. */
  readonly jinete?: boolean;
  /** The jataka of Chaddanta: six tusks. */
  readonly colmillos?: number;
}
export type ObjetoId =
  | "balanza"
  | "mesa"
  | "senet"
  | "barca"
  | "arado"
  | "palmera"
  | "aves"
  | "peplo"
  | "arbol"
  | "sauce"
  | "silla"
  | "barco"
  | "puente"
  | "tienda"
  | "puerta"
  | "carro"
  | "estela"
  | "mariposa"
  | "loto"
  | "mil-budas"
  | "sicomoro"
  | "monedas"
  | "barca-jesus"
  | "trigo"
  | "camilla";
export interface Objeto {
  readonly forma: "objeto";
  readonly objeto: ObjetoId;
}
export type Estatua = Persona | Animal | Objeto;

const P = (pose: Pose, o: Omit<Persona, "forma" | "pose"> = {}): Persona => ({ forma: "persona", pose, ...o });
const A = (animal: AnimalId, o: Omit<Animal, "forma" | "animal"> = {}): Animal => ({ forma: "animal", animal, ...o });
const O = (objeto: ObjetoId): Objeto => ({ forma: "objeto", objeto });

/** An Egyptian god (EGYPT_GODS) as a statue: its head, crown, what it holds and its skin, standing (Osiris on his throne). */
function dios(id: string): Persona {
  const d = EGYPT_GODS.find((g) => g.id === id)!;
  const crown: Record<string, Tocado | undefined> = { ninguna: undefined, disco: "disco", doble: "doble", atef: "atef", "cuernos-disco": "cuernos-disco", trono: "trono", pluma: "pluma", "disco-luna": "disco-luna" };
  const lleva: Record<string, Lleva> = { uas: "uas", anj: "anj", paleta: "paleta", "cetro-flagelo": "cetro-flagelo", sistro: "sistro", lanza: "lanza" };
  const tocado = crown[d.crown];
  return P(id === "osiris" ? "sentado" : "pie", {
    cabeza: d.head === "humano" ? "humana" : d.head,
    ...(tocado ? { tocado } : {}),
    lleva: lleva[d.holds]!,
    ropa: id === "osiris" ? "momia" : ["isis", "hathor", "maat", "bastet"].includes(id) ? "vestido" : "faldellin",
    mujer: ["isis", "hathor", "maat", "bastet"].includes(id),
    piel: d.skin,
  });
}

/** An Olympian (OLYMPIANS) as the east frieze sits them: hair, beard, dress and attribute (Jenkins 1994). */
function olimpico(id: string): Persona {
  const o = OLYMPIANS.find((g) => g.id === id)!;
  const tocado: Record<string, Tocado | undefined> = { casco: "casco", petaso: "petaso", velo: "velo", "corona-hiedra": "hiedra" };
  const lleva: Record<string, Lleva | undefined> = { hermes: undefined, dioniso: "baston", demeter: "antorcha", ares: "lanza", hera: undefined, zeus: "cetro", atenea: "lanza", hefesto: "muleta", poseidon: "tridente", apolo: "rama", artemisa: "arco", afrodita: "sombrilla" };
  const t = id === "hermes" ? "petaso" : id === "atenea" ? "casco" : tocado[o.hair];
  const l = lleva[id];
  return P("sentado", { barba: o.beard, mujer: ["demeter", "hera", "atenea", "artemisa", "afrodita"].includes(id), ropa: o.dress === "desnudo" ? "desnudo" : o.dress === "peplo" || o.dress === "chiton" ? "vestido" : "himation", ...(t ? { tocado: t } : {}), ...(l ? { lleva: l } : {}) });
}

/**
 * Every token of the murals' scenes (MURAL_SCENES `figures`) as a statue. Egypt (Hunefer, Nefertari, Nebamun, Sennedjem,
 * Horemheb, Kom Ombo), the Parthenon's frieze, the Qingming scroll, Bonampak, Teotihuacan, Ajanta and Dunhuang.
 */
export const ESTATUAS: Readonly<Record<string, Estatua>> = {
  // Egypt (Wilkinson 2003; the papyri and tombs of each scene).
  ...Object.fromEntries(EGYPT_GODS.map((g) => [g.id, dios(g.id)])),
  difunto: P("reza", { ropa: "tunica" }),
  sacerdote: P("pie", { ropa: "faldellin", lleva: "jarra" }),
  momia: P("pie", { ropa: "momia" }),
  esposa: P("pie", { mujer: true, ropa: "vestido" }),
  reina: P("pie", { mujer: true, ropa: "vestido", tocado: "buitre" }),
  noble: P("pie", { ropa: "faldellin", lleva: "baston" }),
  faraon: P("pie", { ropa: "faldellin", tocado: "nemes", lleva: "cuenco" }),
  balanza: O("balanza"),
  ammit: A("ammit"),
  mesa: O("mesa"),
  senet: O("senet"),
  barca: O("barca"),
  apofis: A("serpiente"),
  aves: O("aves"),
  gato: A("gato"),
  arado: O("arado"),
  palmera: O("palmera"),
  // The Parthenon's east frieze (the twelve, seated) and the procession.
  ...Object.fromEntries(OLYMPIANS.map((o) => [o.id, olimpico(o.id)])),
  peplo: O("peplo"),
  doncella: P("pie", { mujer: true, ropa: "vestido", lleva: "jarra" }),
  jinete: A("caballo", { jinete: true }),
  portador: P("carga", { ropa: "himation", lleva: "jarra" }),
  vaca: A("vaca"),
  // The Qingming scroll.
  arbol: O("arbol"),
  burro: A("burro"),
  campesino: P("camina", { tocado: "paja", lleva: "azada", ropa: "tunica" }),
  silla: O("silla"),
  sauce: O("sauce"),
  barco: O("barco"),
  sirgador: P("tira", { tocado: "paja", lleva: "cuerda", ropa: "tunica" }),
  porteador: P("carga", { tocado: "paja", lleva: "carga", ropa: "tunica" }),
  puente: O("puente"),
  tienda: O("tienda"),
  puerta: O("puerta"),
  camello: A("camello"),
  gente: P("camina", { tocado: "futou", ropa: "tunica" }),
  carro: O("carro"),
  "jinete-song": A("caballo", { jinete: true }),
  // Bonampak.
  "noble-maya": P("pie", { tocado: "penacho", ropa: "capa" }),
  maraca: P("toca", { tocado: "penacho", lleva: "maraca", ropa: "faldellin" }),
  tambor: P("toca", { tocado: "penacho", lleva: "tambor", ropa: "faldellin" }),
  tortuga: P("toca", { tocado: "penacho", lleva: "concha", ropa: "faldellin" }),
  trompeta: P("toca", { tocado: "penacho", lleva: "trompeta", ropa: "faldellin" }),
  glifos: O("estela"),
  guerrero: P("camina", { tocado: "penacho", lleva: "lanza", ropa: "faldellin" }),
  cautivo: P("arrodillado", { ropa: "desnudo" }),
  danzante: P("danza", { tocado: "penacho", ropa: "capa" }),
  // Teotihuacan.
  "sacerdote-teo": P("camina", { tocado: "penacho", lleva: "cuenco", ropa: "capa" }),
  diosa: P("brazos", { mujer: true, tocado: "penacho", ropa: "vestido" }),
  jugador: P("camina", { lleva: "palo", ropa: "faldellin" }),
  mariposa: O("mariposa"),
  nadador: P("nada", { ropa: "faldellin" }),
  jaguar: A("jaguar"),
  coyote: A("coyote"),
  tlaloc: P("brazos", { tocado: "tlaloc", ropa: "faldellin" }),
  // Ajanta.
  loto: O("loto"),
  padmapani: P("pie", { tocado: "corona", lleva: "loto", ropa: "faldellin" }),
  dama: P("pie", { mujer: true, ropa: "vestido" }),
  devoto: P("reza", { ropa: "tunica" }),
  buda: P("meditacion", { halo: true, ropa: "manto" }),
  elefante: A("elefante", { colmillos: 6 }),
  rey: P("sentado", { tocado: "corona", ropa: "faldellin" }),
  apsara: P("vuela", { mujer: true, ropa: "vestido" }),
  "buda-ensenando": P("meditacion", { halo: true, ropa: "manto", lleva: "loto" }),
  // Dunhuang.
  feitian: P("vuela", { mujer: true, ropa: "vestido" }),
  "mil-budas": O("mil-budas"),
  ciervo: A("ciervo"),
  "jinete-dh": A("caballo", { jinete: true }),
  bodisatva: P("pie", { tocado: "corona", halo: true, ropa: "vestido" }),
  "buda-halo": P("meditacion", { halo: true, ropa: "manto" }),
  "musico-dh": P("toca", { lleva: "laud", ropa: "vestido", mujer: true }),
  pipa: P("danza", { mujer: true, lleva: "laud", ropa: "vestido" }),
  // The Sun's stories (SUN_GROUPS): our sculpture after the Gospels and the public-domain paintings of SUN_STORIES.
  "jesus-cura": P("brazos", { jesus: true, halo: true, barba: true }),
  "jesus-llama": P("pie", { jesus: true, halo: true, barba: true, lleva: "rama" }),
  "jesus-escribe": P("agachado", { jesus: true, halo: true, barba: true }),
  "jesus-ensena": P("sentado", { jesus: true, halo: true, barba: true }),
  camilla: O("camilla"),
  ciego: P("camina", { ropa: "tunica", lleva: "baston" }),
  nino: P("pie", { ropa: "tunica", talla: 0.6 }),
  madre: P("arrodillado", { mujer: true, ropa: "manto" }),
  orante: P("reza", { mujer: true, ropa: "manto" }),
  curado: P("brazos", { ropa: "tunica", lleva: "muleta" }),
  samaritano: P("arrodillado", { ropa: "manto", tocado: "turbante", lleva: "jarra" }),
  herido: P("tumbado", { ropa: "desnudo" }),
  "sacerdote-se-va": P("camina", { ropa: "manto", tocado: "turbante" }),
  sicomoro: O("sicomoro"),
  monedas: O("monedas"),
  acusador: P("pie", { ropa: "manto", lleva: "piedra" }),
  "acusador-se-va": P("camina", { ropa: "manto" }),
  mujer: P("arrodillado", { mujer: true, ropa: "vestido" }),
  "mujer-cubre": P("pie", { mujer: true, ropa: "manto" }),
  "barca-jesus": O("barca-jesus"),
  oyente: P("sentado", { ropa: "manto" }),
  oyenta: P("sentado", { mujer: true, ropa: "manto" }),
  sembrador: P("camina", { ropa: "tunica", lleva: "semillas", tocado: "paja" }),
  trigo: O("trigo"),
};

/**
 * THE SUN'S STORIES AS GROUPS (D48: «las cuatro historias de Jesús en el Sol»): each story of SUN_STORIES and its figures,
 * as its painting (s3-sol-historias.ts until T50) composed them. Four groups: Betesda; the good Samaritan with Zacchaeus
 * (one band of the mural, one quarter of the Sun); the woman Jesus protects; the parable of the sower.
 */
export const SUN_GROUPS: Readonly<Record<string, readonly string[]>> = {
  betesda: ["curado", "camilla", "jesus-cura", "ciego", "nino", "madre", "orante"],
  samaritano: ["sacerdote-se-va", "herido", "samaritano", "burro"],
  zaqueo: ["sicomoro", "jesus-llama", "monedas"],
  adultera: ["acusador-se-va", "acusador", "jesus-escribe", "mujer", "mujer-cubre"],
  sembrador: ["barca-jesus", "oyente", "oyenta", "oyente", "sembrador", "aves", "trigo"],
};

/** A scene to set in a sphere: its id and its statues' tokens, in order. */
export interface Grupo {
  readonly id: string;
  readonly figuras: readonly string[];
}

/** The scenes of a sphere (the Sun's stories, or a planet's mural scenes), in their order. */
export function gruposDe(id: string): Grupo[] {
  if (id === "sol") return SUN_STORIES.map((s) => ({ id: s.id, figuras: SUN_GROUPS[s.id]! }));
  const p = MURAL_PLANETS.find((q) => q.id === id);
  if (!p) return [];
  return p.scenes.map((s) => ({ id: s, figuras: MURAL_SCENES.find((m) => m.id === s)!.figures }));
}

/** Which culture's colours a sphere's statues take (the Sun: its own, the Gospels'). */
export const culturaDe = (id: string): ArtKind | "evangelio" => (id === "sol" ? "evangelio" : MURAL_PLANETS.find((p) => p.id === id)!.kind);

/**
 * How wide a statue is along its row, in heights of a standing person (nuestro: as the painting's figures, WIDE in
 * s3-wall-art.ts until T50).
 */
export function ancho(e: Estatua): number {
  if (e.forma === "persona") {
    const base = { tumbado: 1.1, vuela: 1.2, nada: 1.1, sentado: 0.6, meditacion: 0.65, arrodillado: 0.5, agachado: 0.55, danza: 0.55, brazos: 0.5, tira: 0.55, carga: 0.5 }[e.pose as string] ?? 0.45;
    return base * (e.talla ?? 1);
  }
  if (e.forma === "animal") return { vaca: 1.3, caballo: 1.3, burro: 1.0, camello: 1.4, elefante: 1.7, jaguar: 1.1, coyote: 0.9, ciervo: 1.0, gato: 0.45, ammit: 1.0, serpiente: 1.6 }[e.animal];
  return { balanza: 0.8, mesa: 0.6, senet: 0.7, barca: 2.2, arado: 1.6, palmera: 0.7, aves: 0.8, peplo: 0.9, arbol: 1.0, sauce: 1.0, silla: 1.3, barco: 1.8, puente: 2.6, tienda: 1.4, puerta: 1.6, carro: 1.5, estela: 0.8, mariposa: 0.5, loto: 0.45, "mil-budas": 1.4, sicomoro: 1.2, monedas: 0.4, "barca-jesus": 1.8, trigo: 0.9, camilla: 1.0 }[e.objeto];
}
