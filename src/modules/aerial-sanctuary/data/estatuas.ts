import { EGYPT_GODS, MURAL_PLANETS, MURAL_SCENES, OLYMPIANS, SUN_STORIES, type ArtKind, type MuralScene } from "./muros-nave";

/**
 * LAS ESTATUAS DE LOS MURALES (D77, T68; antes D43, D48, T50; docs/design/montana-hueca.md «Los murales como estatuas»).
 *
 * Berón (2026-12-11, D77): «la idea era tener estatuas, recrear los murales pero en 3D; el anterior intento falló porque
 * pareció que cambió las historias, posiciones y personajes de los murales; según veo los murales tienen pisos y cada piso
 * sus personajes en determinadas posiciones; al transformarlos en esferas la idea es recrear los pisos y los personajes y
 * colocarlos en las poses y posiciones que proponía el mural, por eso dije que desde cierta perspectiva se podría ver el
 * mural».
 *
 * THE MURAL, AS IT IS PAINTED (adapters/three/s3-murales-lienzo.ts, s3-sol-historias.ts): a disc with its bands («pisos»)
 * between two caps, each band its scenes side by side, each scene its figures laid over its width (the same `repartir` the
 * painting uses) at the painting's heights and facing the way it paints them. Here each band is a TERRACE (its slab, the
 * painted ground) and each figure a STATUE where the painting has it: its place across, its feet's height, its height,
 * the way it faces and its pose (`ESTATUAS`). Units: the mural's body radius (1), x to the right and y up seen from the
 * front (the mural's face). From the front viewpoint (data/centro-galactico.ts `miradorDe`) the statues read as the mural.
 * T50 (retired with T58) put the scenes in rings round each sphere: their order and places changed; here they are the
 * painting's (estatuas.test.ts checks each figure against the painting's own drawing calls).
 *
 * Every token of the murals' scenes (MURAL_SCENES `figures`) and every figure the Sun's stories paint is a statue (REAL:
 * the scene's work, `from`; the sculpture, ours, after the painting), drawn with blocks (adapters/three/s3-estatuas.ts),
 * painted in each culture's colours as the real works were.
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
  | "meditacion" // padmasana
  | "tiende" // arms out before it (Jesus heals, the child leads the blind)
  | "habla"; // one hand raised (Jesus calls, tells)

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
  // The Sun's stories (s3-sol-historias.ts paints them: each figure here is one it paints, in its pose).
  "jesus-cura": P("tiende", { jesus: true, halo: true, barba: true }),
  "jesus-llama": P("habla", { jesus: true, halo: true, barba: true }),
  "jesus-escribe": P("agachado", { jesus: true, halo: true, barba: true }),
  "jesus-ensena": P("sentado", { jesus: true, halo: true, barba: true }),
  camilla: O("camilla"),
  enfermo: P("tumbado", { ropa: "tunica" }),
  ciego: P("pie", { ropa: "tunica", lleva: "baston", barba: true }),
  nino: P("tiende", { ropa: "tunica", talla: 0.6 }),
  madre: P("arrodillado", { mujer: true, ropa: "manto" }),
  orante: P("arrodillado", { mujer: true, ropa: "manto" }),
  curado: P("brazos", { ropa: "tunica", lleva: "muleta", barba: true }),
  samaritano: P("arrodillado", { ropa: "manto", tocado: "turbante", lleva: "jarra", barba: true }),
  herido: P("tumbado", { ropa: "desnudo" }),
  "sacerdote-se-va": P("pie", { ropa: "manto", tocado: "turbante", barba: true }),
  "levita-se-va": P("pie", { ropa: "tunica", barba: true }),
  sicomoro: O("sicomoro"),
  zaqueo: P("sentado", { ropa: "manto", barba: true, talla: 0.85 }),
  vecino: P("pie", { ropa: "manto", barba: true }),
  vecina: P("reza", { mujer: true, ropa: "manto" }),
  monedas: O("monedas"),
  "acusador-suelta": P("pie", { ropa: "manto", barba: true }),
  acusador: P("pie", { ropa: "manto", lleva: "piedra", barba: true }),
  "acusador-se-va": P("pie", { ropa: "manto", barba: true }),
  mujer: P("reza", { mujer: true, ropa: "vestido" }),
  "mujer-cubre": P("tiende", { mujer: true, ropa: "manto" }),
  "barca-jesus": O("barca-jesus"),
  oyente: P("sentado", { ropa: "manto", barba: true }),
  oyenta: P("sentado", { mujer: true, ropa: "manto" }),
  sembrador: P("camina", { ropa: "tunica", lleva: "semillas", barba: true }),
  trigo: O("trigo"),
};


/** The painting's weights: how much of its register's width a token takes (the rest, 1). */
export const ANCHO_PINTADO: Readonly<Record<string, number>> = { barca: 2.6, apofis: 1.6, arado: 1.4, balanza: 1.2, ammit: 1.1, vaca: 1.4, jinete: 1.6, elefante: 1.8, ciervo: 1.5, jaguar: 1.6, coyote: 1.3, feitian: 1.6, apsara: 1.5, "jinete-dh": 1.5, peplo: 1.2 };

/** A register's figures laid out over its width (the painting's own layout): centres and slot widths. */
export function repartir(figs: readonly string[], x0: number, w: number): { f: string; c: number; sw: number }[] {
  const ws = figs.map((f) => ANCHO_PINTADO[f] ?? 1);
  const sum = ws.reduce((a, b) => a + b, 0);
  let x = x0;
  return figs.map((f, i) => {
    const sw = (w * ws[i]!) / sum;
    const c = x + sw / 2;
    x += sw;
    return { f, c, sw };
  });
}

/** What holds a statue up: the terrace, a plinth (the painted ground higher up: a hill, a bank), a tree, a boat, the bridge, nothing (it flies). */
export type Apoyo = "suelo" | "peana" | "arbol" | "barca" | "puente" | "vuelo";

/** A figure as a scene paints it, in its box (W wide, 160 tall, y down): its middle across, its feet, its height, its way. */
export interface FiguraPintada {
  readonly t: string;
  readonly u: number;
  readonly v: number;
  readonly h: number;
  readonly dir: 1 | -1;
  /** Its width across, px (else from its slot or its kind). */
  readonly w?: number;
  readonly apoyo?: Apoyo;
}

/** The drawings are made for scenes 160 px tall (s3-murales-lienzo.ts SCENE_H). */
export const ESCENA_PX = 160;
const HUMANOS_EG = new Set(["difunto", "noble", "faraon", "sacerdote", "reina", "esposa"]);
const side = (c: number, W: number): 1 | -1 => (c < W / 2 ? 1 : -1);
const VUELAN = new Set(["apsara", "feitian"]);

/** Where a scene's ground is (the feet of most of its figures), px from its top. */
export function sueloEscena(id: string): number {
  const sun = SUN_STORIES.find((s) => s.id === id);
  if (sun) return { betesda: 128, samaritano: 128, zaqueo: 130, adultera: 132, sembrador: 132 }[id] ?? 130;
  const sc = MURAL_SCENES.find((s) => s.id === id)!;
  const k = sc.kind;
  if (k === "egipcio" || k === "griego") return ESCENA_PX - 8;
  if (k === "maya" || k === "teotihuacan") return ESCENA_PX - 12;
  if (k === "song") return sc.id === "qm-rio" || sc.id === "qm-puente" ? ESCENA_PX - 12 : ESCENA_PX - 14;
  return ESCENA_PX - 10;
}

/** A planet's scene as its painting lays it (s3-murales-lienzo.ts: drawEgyptian, drawGreek, drawSong, drawMaya, …). */
function figurasDe(sc: MuralScene, W: number): FiguraPintada[] {
  const H = ESCENA_PX;
  switch (sc.kind) {
    case "egipcio":
      return repartir(sc.figures, 4, W - 8).map(({ f, c }, i) => {
        const god = EGYPT_GODS.find((d) => d.id === f);
        const h = god ? 96 * (f === "osiris" ? 0.92 : 1) : HUMANOS_EG.has(f) ? 96 * 0.94 : 96 * (f === "barca" ? 1.1 : 0.9);
        return { t: f, u: c + (i > 0 ? 6 : 0), v: H - 8, h, dir: side(c, W) };
      });
    case "griego":
      return repartir(sc.figures, 6, W - 12).map(({ f, c }) => {
        const o = OLYMPIANS.find((q) => q.id === f);
        if (o) return { t: f, u: c, v: H - 8, h: 118, dir: o.faces };
        const beast = f === "jinete" || f === "vaca";
        return { t: f, u: c, v: H - 8, h: beast ? 104 : 108, dir: beast ? 1 : side(c, W) };
      });
    case "maya":
      return repartir(sc.figures, 6, W - 12).map(({ f, c }) => ({ t: f, u: f === "glifos" ? W / 2 : c, v: H - 12, h: f === "glifos" ? 120 : 96, dir: f === "glifos" ? 1 : side(c, W) }));
    case "teotihuacan":
      return repartir(sc.figures, 6, W - 12).map(({ f, c }) => ({ t: f, u: c, v: H - 12, h: f === "diosa" || f === "tlaloc" ? 100 : 92, dir: side(c, W) }));
    case "song": {
      const river = sc.id === "qm-rio" || sc.id === "qm-puente";
      const bank = river ? H * 0.58 : H - 14;
      if (sc.id === "qm-puente") {
        // The Rainbow Bridge (painted by hand, not by its tokens): the arch, 22 people on its deck, the boat lowering its mast, two stalls.
        const cx = W * 0.55;
        const span = Math.min(W * 0.7, 420);
        const top = 34;
        const foot = bank + 4;
        const gente = Array.from({ length: 22 }, (_, i): FiguraPintada => {
          const t = (i + 0.5) / 22;
          return { t: "gente", u: cx - span / 2 + t * span, v: foot + (top - 18 - foot) * (1 - (2 * t - 1) ** 2), h: 26, dir: i % 2 ? 1 : -1, apoyo: "puente" };
        });
        return [
          { t: "puente", u: cx, v: foot, h: foot - (top - 18), dir: 1, w: span },
          ...gente,
          { t: "barco", u: cx - span * 0.32, v: H - 12, h: 70, dir: 1 },
          { t: "tienda", u: 40, v: bank, h: 46, dir: 1 },
          { t: "tienda", u: W - 40, v: bank, h: 46, dir: -1 },
        ];
      }
      const SIZE: Record<string, number> = { tienda: 1.6, puerta: 1.9, arbol: 1.2, sauce: 1.1, barco: 1.1, camello: 1, carro: 1, "jinete-song": 1 };
      return repartir(sc.figures, 8, W - 16).map(({ f, c }) => ({ t: f, u: c, v: river && f === "barco" ? H - 12 : bank, h: (SIZE[f] ?? 0.8) * (river ? 60 : 72), dir: (c < W / 2 ? -1 : 1) as 1 | -1 }));
    }
    case "ajanta":
    case "dunhuang":
      return repartir(sc.figures, 6, W - 12).map(({ f, c }) => {
        const buda = f.startsWith("buda") || f === "mil-budas";
        const h = ["buda", "buda-ensenando", "buda-halo"].includes(f) ? 110 : VUELAN.has(f) ? 128 : 96;
        return { t: f, u: f === "mil-budas" ? W / 2 : c, v: H - 10, h, dir: buda ? 1 : side(c, W), ...(VUELAN.has(f) ? { apoyo: "vuelo" as const } : {}) };
      });
  }
}

/** The Sun's stories as s3-sol-historias.ts paints them (FICCIÓN: our composition after the Gospels), figure by figure. */
function figurasDelSol(id: string, W: number): FiguraPintada[] {
  const c = W / 2;
  switch (id) {
    case "betesda":
      return [
        { t: "ciego", u: c - 0.36 * W, v: 128, h: 80, dir: 1 },
        { t: "nino", u: c - 0.28 * W, v: 128, h: 50, dir: 1 },
        { t: "madre", u: c - 0.17 * W, v: 128, h: 78, dir: 1 },
        { t: "jesus-cura", u: c - 6, v: 128, h: 104, dir: 1 },
        // The man on his mat (lying(c + 34, 128, 1,1): 74 long, his head to the left).
        { t: "camilla", u: c + 34 + 15 * 1.1, v: 128, h: 6, dir: -1, w: 74 },
        { t: "enfermo", u: c + 34 + 14 * 1.1, v: 124, h: 36, dir: -1, w: 58 },
        { t: "orante", u: c + 0.24 * W, v: 128, h: 70, dir: -1 },
        { t: "curado", u: c + 0.36 * W, v: 128, h: 78, dir: -1 },
      ];
    case "samaritano":
      return [
        { t: "herido", u: W * 0.16 + 14 * 1.15, v: 132, h: 38, dir: -1, w: 60 },
        { t: "samaritano", u: W * 0.42, v: 130, h: 84, dir: -1 },
        { t: "burro", u: W * 0.56 + 26 * 1.05, v: 128, h: 57, dir: 1, w: 58 },
        { t: "sacerdote-se-va", u: W * 0.8, v: 104, h: 26, dir: 1 },
        { t: "levita-se-va", u: W * 0.9, v: 106, h: 24, dir: 1 },
      ];
    case "zaqueo":
      return [
        { t: "vecina", u: W * 0.12, v: 130, h: 74, dir: 1 },
        { t: "vecino", u: W * 0.24, v: 130, h: 80, dir: 1 },
        { t: "jesus-llama", u: W * 0.4, v: 130, h: 98, dir: 1 },
        { t: "monedas", u: W * 0.56 + 12, v: 130, h: 6, dir: 1, w: 30 },
        { t: "sicomoro", u: W * 0.68, v: 128, h: 118, dir: 1, w: 140 },
        { t: "zaqueo", u: W * 0.68 - 26, v: 62, h: 38, dir: -1, apoyo: "arbol" },
      ];
    case "adultera":
      return [
        { t: "mujer-cubre", u: W * 0.08, v: 132, h: 80, dir: 1 },
        { t: "mujer", u: W * 0.18, v: 132, h: 86, dir: 1 },
        { t: "jesus-escribe", u: W * 0.38, v: 132, h: 96, dir: 1 },
        { t: "acusador-suelta", u: W * 0.56, v: 132, h: 84, dir: 1 },
        { t: "acusador", u: W * 0.66, v: 132, h: 84, dir: -1 },
        { t: "acusador-se-va", u: W * 0.77, v: 132, h: 84, dir: -1 },
        { t: "acusador-se-va", u: W * 0.88, v: 132, h: 84, dir: -1 },
      ];
    case "sembrador":
      return [
        { t: "barca-jesus", u: W * 0.14, v: 138, h: 68, dir: 1, w: W * 0.22 },
        { t: "jesus-ensena", u: W * 0.1, v: 126, h: 78, dir: 1, apoyo: "barca" },
        { t: "oyenta", u: W * 0.33, v: 132, h: 58, dir: -1 },
        { t: "oyente", u: W * 0.39, v: 132, h: 58, dir: -1 },
        { t: "oyenta", u: W * 0.45, v: 132, h: 58, dir: -1 },
        { t: "oyente", u: W * 0.51, v: 132, h: 58, dir: -1 },
        { t: "aves", u: W * 0.66, v: 110, h: 14, dir: 1, w: W * 0.1, apoyo: "vuelo" },
        { t: "sembrador", u: W * 0.72, v: 128, h: 82, dir: 1 },
        { t: "trigo", u: W * 0.91 + 12, v: 126, h: 44, dir: 1, w: 30 },
      ];
    default:
      return [];
  }
}

/** A scene's figures as its painting puts them in its box of W × 160 px (the Sun's stories or a planet's scene). */
export function figurasPintadas(id: string, W: number): FiguraPintada[] {
  if (SUN_STORIES.some((s) => s.id === id)) return figurasDelSol(id, W);
  return figurasDe(MURAL_SCENES.find((s) => s.id === id)!, W);
}

/** A statue in its mural: its scene and its order in it, its place (x across, y its feet, from the mural's middle), its height and width, the way it faces and what holds it up. Units: the body's radius. */
export interface EstatuaMural {
  readonly token: string;
  readonly escena: string;
  readonly orden: number;
  readonly x: number;
  readonly y: number;
  readonly alto: number;
  readonly ancho: number;
  readonly dir: 1 | -1;
  readonly apoyo: Apoyo;
}
/** A band of a mural as a terrace: its top and bottom, its ground (the slab's top), its width (the disc's chord at its middle), its scenes across and its statues. */
export interface PisoMural {
  readonly k: number;
  readonly arriba: number;
  readonly abajo: number;
  readonly suelo: number;
  readonly ancho: number;
  readonly escenas: readonly { readonly id: string; readonly x0: number; readonly x1: number }[];
  readonly estatuas: readonly EstatuaMural[];
}
export interface MuralEnEstatuas {
  readonly id: string;
  /** How far the caps (the names) start from the middle, radii. */
  readonly cap: number;
  readonly pisos: readonly PisoMural[];
}

/** The mural's bands (bandedDisc in s3-murales-lienzo.ts): the Sun's, one a story band, caps at 0,84; a planet's, its scenes `perBand` a band, caps at 0,8. */
export function bandasDe(id: string): { cap: number; filas: string[][] } {
  if (id === "sol") {
    const rows = 1 + Math.max(...SUN_STORIES.map((s) => s.band));
    return { cap: 0.84, filas: Array.from({ length: rows }, (_, k) => SUN_STORIES.filter((s) => s.band === k).map((s) => s.id)) };
  }
  const p = MURAL_PLANETS.find((q) => q.id === id)!;
  const per = p.perBand ?? 1;
  return { cap: 0.8, filas: Array.from({ length: Math.ceil(p.scenes.length / per) }, (_, k) => p.scenes.slice(k * per, k * per + per)) };
}

/** The box each scene is painted in (px across; s3-murales-lienzo.ts bandedDisc: 160 tall, as wide as its share). */
export const anchoPx = (sw: number, hr: number): number => Math.max(ESCENA_PX / 2, Math.round((ESCENA_PX * sw) / hr));

const cache = new Map<string, MuralEnEstatuas>();
/**
 * A mural as terraces and statues (D77): each band of the painted disc a terrace, each figure of each scene a statue
 * where the painting has it. Pure; the same every time.
 */
export function muralEnEstatuas(id: string): MuralEnEstatuas {
  const hit = cache.get(id);
  if (hit) return hit;
  const { cap, filas } = bandasDe(id);
  const hr = (2 * cap) / filas.length;
  const pisos = filas.map((ids, k): PisoMural => {
    const yTop = -cap + k * hr;
    const ym = yTop + hr / 2;
    const w = 2 * Math.sqrt(1 - ym * ym);
    const sw = w / ids.length;
    const suelo = Math.max(...ids.map(sueloEscena));
    const escenas = ids.map((sid, i) => ({ id: sid, x0: -w / 2 + i * sw, x1: -w / 2 + (i + 1) * sw }));
    const estatuas: EstatuaMural[] = [];
    escenas.forEach((e) => {
      const W = anchoPx(sw, hr);
      const px = sw / W;
      const py = hr / ESCENA_PX;
      const figs = figurasPintadas(e.id, W);
      const slots = new Map(figs.map((f, i) => [i, f.w ?? (W / Math.max(1, figs.filter((g) => !g.apoyo || g.apoyo === "suelo").length)) * 0.9]));
      figs.forEach((f, i) => {
        const apoyo: Apoyo = f.apoyo ?? (suelo - f.v > 2 ? "peana" : "suelo");
        estatuas.push({ token: f.t, escena: e.id, orden: i, x: e.x0 + f.u * px, y: -(yTop + f.v * py), alto: f.h * py, ancho: slots.get(i)! * px, dir: f.dir, apoyo });
      });
    });
    return { k, arriba: -yTop, abajo: -(yTop + hr), suelo: -(yTop + suelo * hr / ESCENA_PX), ancho: w, escenas, estatuas };
  });
  const out = { id, cap, pisos };
  cache.set(id, out);
  return out;
}

/** Which culture's colours a sphere's statues take (the Sun: its own, the Gospels'). */
export const culturaDe = (id: string): ArtKind | "evangelio" => (id === "sol" ? "evangelio" : MURAL_PLANETS.find((p) => p.id === id)!.kind);

/**
 * How wide a statue is, in heights of a standing person (nuestro: as the painting's figures): the most it may take
 * across (adapters/three/s3-estatuas.ts fits it in).
 */
export function ancho(e: Estatua): number {
  if (e.forma === "persona") {
    const base = { tiende: 0.6, habla: 0.5, tumbado: 1.1, vuela: 1.2, nada: 1.1, sentado: 0.6, meditacion: 0.65, arrodillado: 0.5, agachado: 0.55, danza: 0.55, brazos: 0.5, tira: 0.55, carga: 0.5 }[e.pose as string] ?? 0.45;
    return base * (e.talla ?? 1);
  }
  if (e.forma === "animal") return { vaca: 1.3, caballo: 1.3, burro: 1.0, camello: 1.4, elefante: 1.7, jaguar: 1.1, coyote: 0.9, ciervo: 1.0, gato: 0.45, ammit: 1.0, serpiente: 1.6 }[e.animal];
  return { balanza: 0.8, mesa: 0.6, senet: 0.7, barca: 2.2, arado: 1.6, palmera: 0.7, aves: 0.8, peplo: 0.9, arbol: 1.0, sauce: 1.0, silla: 1.3, barco: 1.8, puente: 2.6, tienda: 1.4, puerta: 1.6, carro: 1.5, estela: 0.8, mariposa: 0.5, loto: 0.45, "mil-budas": 1.4, sicomoro: 1.2, monedas: 0.4, "barca-jesus": 1.8, trigo: 0.9, camilla: 1.0 }[e.objeto];
}
