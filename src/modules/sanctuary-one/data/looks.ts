/**
 * Each person's own look (Berón 2026-11-19: «me ha parecido que todos los humanos llevaban misma ropa y caras? En
 * Cold Sanctuary cada humano estaba customizado en forma y cara»). Ported from Cold Sanctuary's
 * Assets/Scripts/Avatar/CubeHair.cs `For(name)` and docs/diseno-personajes.md, whose looks were drawn from each
 * person's reference photo (the photos are not in its repository; their descriptions are, and are kept here). Everyone
 * else gets a varied look from their name, as Cold Sanctuary does, plus build and height so no two are alike.
 *
 * Colours are hex; Cold Sanctuary's 0–1 floats are converted with `C`.
 */
export type HairStyle = "corto" | "largo" | "mono" | "coleta" | "rizado" | "rapado" | "gorro-cocinero" | "degradado" | "largo-ondulado" | "media-melena" | "bob" | "turbante";
export type BeardStyle = "ninguna" | "completa" | "perilla" | "de-dias" | "larga";

export interface Look {
  readonly hairStyle: HairStyle;
  readonly hair: number;
  readonly skin: number;
  readonly eyes: number;
  readonly beard: BeardStyle;
  /** Height in metres. */
  readonly height: number;
  /** Build: −0,3 slim … +0,4 broad (Cold Sanctuary's BodyShape from strength and mass, here per person). */
  readonly build: number;
  /** Top (shirt, coat, scrubs, dress). */
  readonly top: number;
  readonly pants: number;
  readonly shorts?: boolean;
  /** Forearms covered (long sleeves) in this colour; undefined = bare forearms. */
  readonly sleeves?: number;
  /** No sleeves at all: upper arms bare too. */
  readonly sleeveless?: boolean;
  readonly shoes: number;
  readonly glasses?: number;
  /** A cap with its logo colour. */
  readonly cap?: readonly [number, number];
  readonly beanie?: number;
  /** Turban cloth and stripe. */
  readonly turban?: readonly [number, number];
  readonly lips?: number;
  /** A vest over the top: [vest, shirt underneath]. */
  readonly vest?: number;
  readonly stole?: number;
  readonly necklace?: number;
  readonly earring?: boolean;
  /** Fine arched brows and lashes. */
  readonly feminine?: boolean;
  /** Jaw width (0,66 narrow … 0,92 wide). */
  readonly jaw: number;
  // What the design sheets and Berón's photos add (2026-11-28), drawn by the sculpted figure; all optional.
  /** 0 straight … 1 a marked hourglass. */
  readonly curves?: number;
  /** A blunt fringe over the brows. */
  readonly bangs?: boolean;
  /** Long locks down the front, this many metres below the chin. */
  readonly frontLocks?: number;
  /** Hair parted in the middle. */
  readonly parted?: boolean;
  /** Puffed sleeves (with `sleeves`, down to a cuff). */
  readonly puff?: boolean;
  /** Wide trousers gathered at the ankle (bloomers). */
  readonly baggy?: boolean;
  /** Boots up the shin, in this colour. */
  readonly boots?: number;
  /** A skirt or dress from the waist: colour, length (m), flare, tights (legs in `pants`). */
  readonly skirt?: { readonly color: number; readonly len: number; readonly flare?: number; readonly tights?: boolean };
  /** An open jacket (its sleeves too) over the top. */
  readonly jacket?: number;
  /** A fleece collar on the vest or jacket. */
  readonly fleece?: number;
  readonly corset?: number;
  /** The corset's trim. */
  readonly trim?: number;
  /** A high collar round the neck. */
  readonly collar?: number;
  readonly tie?: number;
  readonly belt?: number;
  /** Trousers torn at the knees. */
  readonly torn?: boolean;
  readonly moustache?: boolean;
  readonly noseRing?: boolean;
  /** Round frames; dark lenses. */
  readonly roundGlasses?: boolean;
  readonly sunglasses?: boolean;
  /** Where the look comes from. */
  readonly source: string;
}

const C = (r: number, g: number, b: number): number => (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
const SKIN = { light: C(0.93, 0.8, 0.7), mid: C(0.84, 0.66, 0.52), tan: C(0.72, 0.54, 0.4), dark: C(0.5, 0.36, 0.26) } as const;
const CS = "Cold Sanctuary, Assets/Scripts/Avatar/CubeHair.cs For() y docs/diseno-personajes.md";
const PHOTO = `${CS} (descrito de su foto de referencia)`;

const base = (o: Partial<Look> & Pick<Look, "hairStyle" | "hair" | "skin" | "eyes" | "height" | "top" | "pants" | "jaw">, source = PHOTO): Look => ({ beard: "ninguna", build: 0, shoes: 0x2a2a2e, source, ...o });

/** Berón's own reference photos and sheets (uploaded 2026-11-28): each look below that cites it was redrawn from them. */
const BERON = "Foto de referencia de Berón (2026-11-28)";
const SHEET = "Hoja de diseño de Berón (2026-11-28) y su retrato del santuario 6";

/**
 * Doménica, the player (her portrait, src/assets/domenica-face.webp, Berón's drawing): long wavy lavender hair parted
 * in the middle, brown eyes, a nose ring and earrings, a green top.
 */
export const DOMENICA_LOOK: Look = base({ hairStyle: "largo-ondulado", parted: true, frontLocks: 0.1, hair: 0x9f86d6, skin: 0xf0c4a4, eyes: 0x5a3420, feminine: true, jaw: 0.7, curves: 0.45, lips: 0xc46e72, noseRing: true, earring: true, height: 1.62, build: -0.05, top: 0x4f9f3c, pants: 0x2c3c58, shoes: 0x3a3a42 }, "Retrato de Doménica (dibujo de Berón, src/assets/domenica-face.webp)");

/** The people Cold Sanctuary dressed from their photos and sheets, redrawn from Berón's photos where he sent them. */
const NAMED: Readonly<Record<string, Look>> = {
  linduarda: base({ hairStyle: "mono", hair: C(0.08, 0.06, 0.06), skin: C(0.86, 0.68, 0.55), eyes: C(0.25, 0.16, 0.1), feminine: true, jaw: 0.7, lips: C(0.7, 0.38, 0.4), height: 1.6, build: -0.05, top: C(0.45, 0.66, 0.86), pants: C(0.45, 0.66, 0.86), sleeves: C(0.95, 0.95, 0.93), collar: C(0.95, 0.95, 0.93), glasses: C(0.85, 0.7, 0.4), roundGlasses: true, shoes: C(0.95, 0.95, 0.95) }, BERON),
  lizmibet: base({ hairStyle: "rizado", hair: C(0.6, 0.32, 0.2), skin: C(0.93, 0.77, 0.67), eyes: C(0.3, 0.2, 0.12), feminine: true, jaw: 0.84, lips: C(0.78, 0.5, 0.52), glasses: C(0.72, 0.72, 0.75), height: 1.55, build: 0.1, top: C(0.97, 0.97, 0.95), pants: C(0.97, 0.97, 0.95), sleeves: C(0.97, 0.97, 0.95), skirt: { color: C(0.97, 0.97, 0.95), len: 0.78, flare: 1.3 }, shoes: C(0.85, 0.75, 0.6) }, BERON),
  // Tote (the head of construction, «JefeConstruccion» in Cold Sanctuary): his photo, pink shirt, grey trousers, dark glasses.
  jefeconstruccion: base({ hairStyle: "corto", hair: 0x1c1a18, skin: 0xb27e60, eyes: 0x2a1c12, jaw: 0.88, glasses: 0x1a1a1c, sunglasses: true, height: 1.68, build: 0.25, top: 0xe8c6d0, sleeves: 0xe8c6d0, pants: 0x8a8681, belt: 0x3a2a20, shoes: 0x5a3a24 }, BERON),
  tote: base({ hairStyle: "corto", hair: 0x1c1a18, skin: 0xb27e60, eyes: 0x2a1c12, jaw: 0.88, glasses: 0x1a1a1c, sunglasses: true, height: 1.68, build: 0.25, top: 0xe8c6d0, sleeves: 0xe8c6d0, pants: 0x8a8681, belt: 0x3a2a20, shoes: 0x5a3a24 }, BERON),
  sadhguru: base({ hairStyle: "turbante", hair: C(0.92, 0.92, 0.9), skin: C(0.56, 0.39, 0.28), eyes: C(0.15, 0.1, 0.08), turban: [C(0.95, 0.93, 0.87), C(0.5, 0.15, 0.25)], beard: "larga", moustache: true, jaw: 0.86, height: 1.72, build: 0.05, top: C(0.5, 0.72, 0.62), sleeveless: true, pants: C(0.96, 0.96, 0.94), stole: C(0.97, 0.97, 0.96), necklace: C(0.9, 0.82, 0.5), shoes: C(0.56, 0.39, 0.28) }, BERON),
  andrea: base({ hairStyle: "rizado", hair: C(0.2, 0.14, 0.1), skin: C(0.9, 0.72, 0.6), eyes: C(0.3, 0.2, 0.12), jaw: 0.82, earring: true, height: 1.78, build: 0.05, top: C(0.07, 0.07, 0.08), pants: C(0.07, 0.07, 0.08), shorts: true, necklace: C(0.8, 0.8, 0.83), shoes: C(0.32, 0.2, 0.13) }, BERON),
  goluis: base({ hairStyle: "degradado", hair: C(0.1, 0.08, 0.07), skin: C(0.74, 0.55, 0.42), eyes: C(0.18, 0.12, 0.08), jaw: 0.92, beard: "perilla", earring: true, height: 1.75, build: 0.4, top: C(0.93, 0.9, 0.86), pants: C(0.2, 0.22, 0.28) }, BERON),
  panterilia: base({ hairStyle: "largo", hair: C(0.66, 0.46, 0.22), skin: SKIN.mid, eyes: C(0.78, 0.58, 0.18), feminine: true, jaw: 0.76, height: 1.68, build: -0.25, top: C(0.45, 0.5, 0.32), pants: C(0.3, 0.28, 0.22) }, CS),
  gohageneis: base({ hairStyle: "degradado", hair: C(0.07, 0.06, 0.06), skin: C(0.66, 0.46, 0.33), eyes: C(0.2, 0.13, 0.08), jaw: 0.84, cap: [C(0.15, 0.3, 0.75), C(0.98, 0.8, 0.15)], height: 1.76, build: 0.15, top: C(0.95, 0.95, 0.93), pants: C(0.85, 0.12, 0.12), shorts: true }, BERON),
  irosene: base({ hairStyle: "largo-ondulado", hair: C(0.86, 0.8, 0.64), skin: C(0.93, 0.76, 0.66), eyes: C(0.45, 0.58, 0.62), feminine: true, jaw: 0.86, lips: C(0.82, 0.55, 0.55), height: 1.55, build: -0.05, top: C(0.85, 0.32, 0.3), pants: C(0.3, 0.26, 0.3) }, BERON),
  // Nevaeh, the Magnate: Berón's sheet. Navy hime cut (blunt fringe, long front locks), brown eyes, purple lips, white
  // blouse with a high collar, purple bolero with puffed sleeves, maroon corset with gold trim, light-blue bloomers
  // gathered into navy laced boots; a marked hourglass.
  nevaeh: base({ hairStyle: "bob", bangs: true, frontLocks: 0.2, hair: 0x22355a, skin: 0xf2dcb2, eyes: 0x5a3418, feminine: true, jaw: 0.66, curves: 0.95, lips: 0x5e3a72, height: 1.66, build: -0.02, top: 0xf2f2f0, collar: 0xf2f2f0, jacket: 0x6c2a6e, puff: true, sleeves: 0x6c2a6e, corset: 0x6a2a24, trim: 0xd9ab3a, pants: 0xaecbdb, baggy: true, boots: 0x2a2d4c, shoes: 0x2a2d4c }, SHEET),
  // Kushal: Berón's sheet. Red beanie, black hair to the jaw, round glasses, stubble; a navy tee under a purple vest
  // with a sheepskin collar; dark-green trousers torn at a knee; grey sneakers.
  kushal: base({ hairStyle: "media-melena", hair: 0x121214, skin: 0xdaa491, eyes: 0x2a1c14, jaw: 0.72, beard: "de-dias", beanie: 0xb3282d, glasses: 0x2a2a2c, roundGlasses: true, height: 1.75, build: -0.05, top: 0x1f2463, vest: 0x5b2a86, fleece: 0xd8cfb8, pants: 0x1f5a45, torn: true, shoes: 0x8a8f98 }, SHEET),
  nesvitor: base({ hairStyle: "corto", hair: 0x46423e, skin: 0xa8735a, eyes: 0x2a1c12, jaw: 0.86, moustache: true, height: 1.66, build: 0.1, top: 0xf0f0ee, jacket: 0x1e1f22, pants: 0x3a3a40 }, BERON),
  amykhuz: base({ hairStyle: "corto", hair: 0x1a1410, skin: 0xd9a888, eyes: 0x2a1c12, jaw: 0.8, height: 1.72, build: 0, top: 0x1f2433, pants: 0x1f2228 }, BERON),
  karen: base({ hairStyle: "largo", hair: 0x2a1a12, skin: 0xd09a7a, eyes: 0x2a1c12, feminine: true, jaw: 0.72, lips: 0xb0606a, height: 1.58, build: -0.05, top: 0xf4f2ee, sleeveless: true, skirt: { color: 0x2e2433, len: 0.42, flare: 1.5 }, pants: 0x2e2433, shoes: 0x2a2a2e }, BERON),
  alicita: base({ hairStyle: "largo", hair: 0x141210, skin: 0xe0a888, eyes: 0x2a1c12, feminine: true, jaw: 0.74, lips: 0xb8646a, height: 1.56, build: 0, top: 0x6a8c3a, jacket: 0x18191c, pants: 0x2a2a30 }, BERON),
  ducristin: base({ hairStyle: "corto", hair: 0x1a1a1e, skin: 0xc89272, eyes: 0x2a1c12, jaw: 0.82, height: 1.72, build: 0.05, top: 0xf4f4f4, jacket: 0x22283a, tie: 0x5a8fc0, pants: 0x22283a, shoes: 0x141416 }, BERON),
  josedrilo: base({ hairStyle: "media-melena", hair: 0x4a3426, skin: 0xdcae90, eyes: 0x3a2a1c, jaw: 0.74, beard: "de-dias", height: 1.78, build: -0.1, top: 0x272424, jacket: 0x2d1f1a, pants: 0x452d23 }, BERON),
  maite: base({ hairStyle: "largo-ondulado", hair: 0x7a4a30, skin: 0xe8bca0, eyes: 0x4a2c1c, feminine: true, jaw: 0.72, lips: 0xc0706e, height: 1.62, build: 0, top: 0x2a2a2e, jacket: 0x5a4030, pants: 0x2a3450 }, BERON),
  shalva: base({ hairStyle: "corto", hair: 0x4a3a2c, skin: 0xd9a888, eyes: 0x3a2a1c, jaw: 0.85, height: 1.74, build: 0.05, top: 0x3c4a2e, sleeves: 0x3c4a2e, pants: 0x5a6a80 }, BERON),
  adaguchi: base({ hairStyle: "corto", hair: 0x1e1612, skin: 0xc08a6a, eyes: 0x2a1c12, jaw: 0.78, earring: true, height: 1.65, build: 0.05, top: 0x18181a, sleeveless: true, necklace: 0xc0c0c8, pants: 0x1c1c1c }, BERON),
  // The Wendigo woman, the pole's other final boss (Berón's sheet «Wendigo Guardian Character Sheet», 2026-12-26: dark
  // grey skin painted with pale light, very long black hair, pale eyes); her antlers, bones and feathers are only on
  // her model. As tall as the man (Berón 2026-12-27: «sus tamaños son similares en las dos formas»). Freed, she is no
  // person but a beast of bone like his (adapters/three/wendigo.ts). (Before `wendigo`: lookKey takes the first key it
  // finds inside a name.)
  wendigomujer: base({ hairStyle: "largo", hair: 0x191820, skin: 0x6f5f64, eyes: 0x9cc0ee, feminine: true, jaw: 0.7, lips: 0x33232a, height: 1.92, build: -0.05, top: 0x211c20, sleeveless: true, pants: 0x211c20, shoes: 0x211c20 }, "Hoja de diseño de Berón (2026-12-26)"),
  // The Wendigo as a man (Berón's sheet «Wendigo Spirit Concept Sheet», 2026-12-26: 1,92 m, pale grey skin, long
  // black hair, pale blue eyes, all in black); his bones, feathers and chains are only on his model.
  wendigo: base({ hairStyle: "largo", hair: 0x121116, skin: 0xa08e8f, eyes: 0x7c9fd0, jaw: 0.74, height: 1.92, build: -0.05, top: 0x18171d, sleeveless: true, pants: 0x1d1c22, shoes: 0x19181d }, "Hoja de diseño de Berón (2026-12-26)"),
  // The Savannah's two final bosses (Berón's sheets, 2026-12-26), as humans and freed: what they wear is on their models.
  // (The freed ones first: lookKey takes the first name it finds inside.)
  sabanamujer: base({ hairStyle: "largo", hair: 0x17110e, skin: 0x5a3828, eyes: 0xb87a34, feminine: true, jaw: 0.74, height: 1.92, build: 0, top: 0x6b4a30, sleeveless: true, pants: 0x4a3322, shoes: 0x3a281c }, "Lámina de Berón (2026-12-26)"),
  sabanahombre: base({ hairStyle: "largo", hair: 0x17110e, skin: 0x4e3022, eyes: 0xb87a34, jaw: 0.85, height: 1.92, build: 0.1, top: 0x4e3022, sleeveless: true, pants: 0x4a3322, shoes: 0x3a281c }, "Lámina de Berón (2026-12-26)"),
  // The clouds' two final bosses (Berón 2026-12-27, provisional and ours): what they wear is on their models.
  nubesmujer: base({ hairStyle: "largo", hair: 0x14110f, skin: 0xb47c58, eyes: 0x2e1b10, feminine: true, jaw: 0.72, lips: 0xa3473c, height: 1.92, build: -0.05, top: 0x333d49, sleeveless: true, pants: 0x333d49, shoes: 0xb47c58 }, "Diseño nuestro, provisional (2026-12-27)"),
  nubeshombre: base({ hairStyle: "largo", hair: 0x14110f, skin: 0xa36a48, eyes: 0x2c1a10, jaw: 0.8, height: 1.92, build: 0, top: 0x3a3029, sleeveless: true, pants: 0x3a3029, shoes: 0xa36a48 }, "Diseño nuestro, provisional (2026-12-27)"),
  // The sea floor's two (provisional and ours): what they wear is on their models.
  marmujer: base({ hairStyle: "largo", hair: 0x17100c, skin: 0x8d5a38, eyes: 0x24140b, feminine: true, jaw: 0.72, lips: 0x8f3f38, height: 1.92, build: -0.05, top: 0x1d4a50, sleeveless: true, pants: 0x1d4a50, shoes: 0x8d5a38 }, "Diseño nuestro, provisional (2026-12-27)"),
  marhombre: base({ hairStyle: "largo", hair: 0x17100c, skin: 0x7d4c2e, eyes: 0x24140b, jaw: 0.8, height: 1.92, build: 0.05, top: 0x1d4a50, sleeveless: true, pants: 0x1d4a50, shoes: 0x7d4c2e }, "Diseño nuestro, provisional (2026-12-27)"),
  // The underground oasis's two, Brazilians (Berón 2026-12-28; provisional and ours): what they wear is on their models.
  oasismujer: base({ hairStyle: "rizado", hair: 0x6b3214, skin: 0xb67a4e, eyes: 0xa8752c, feminine: true, jaw: 0.72, lips: 0xa44a3e, height: 1.92, build: -0.05, top: 0x4a1230, sleeveless: true, pants: 0x4a1230, shoes: 0xb67a4e }, "Diseño nuestro, provisional (2026-12-28)"),
  oasishombre: base({ hairStyle: "rizado", hair: 0x24160f, skin: 0x8f5a38, eyes: 0x6f8a4a, jaw: 0.8, height: 1.92, build: 0.05, top: 0x173a60, sleeveless: true, pants: 0x173a60, shoes: 0x8f5a38 }, "Diseño nuestro, provisional (2026-12-28)"),
  // The Earth sanctuary's two (provisional and ours): what they wear is on their models.
  tierramujer: base({ hairStyle: "rizado", hair: 0x7a2c12, skin: 0xc8946c, eyes: 0x4f7a3c, feminine: true, jaw: 0.72, lips: 0xb05a52, height: 1.92, build: -0.05, top: 0x3b2440, sleeveless: true, pants: 0x3b2440, shoes: 0xc8946c }, "Diseño nuestro, provisional (2027-01-02)"),
  tierrahombre: base({ hairStyle: "rizado", hair: 0x33271b, skin: 0xa06e4a, eyes: 0x8a6a2c, jaw: 0.8, height: 1.92, build: 0.05, top: 0x2c3a1e, sleeveless: true, pants: 0x2c3a1e, shoes: 0xa06e4a }, "Diseño nuestro, provisional (2027-01-02)"),
  // The water ship's and the island's (provisional and ours): what they wear is on their models.
  navemujer: base({ hairStyle: "rizado", hair: 0x2c2a3c, skin: 0xe0b494, eyes: 0x6a5ac0, feminine: true, jaw: 0.72, lips: 0xb0585c, height: 1.92, build: -0.05, top: 0x2a2450, sleeveless: true, pants: 0x2a2450, shoes: 0xe0b494 }, "Diseño nuestro, provisional (2027-01-02)"),
  navehombre: base({ hairStyle: "rizado", hair: 0x3a2a1c, skin: 0x7a4a30, eyes: 0x3f8a8c, jaw: 0.8, height: 1.92, build: 0.05, top: 0x123a44, sleeveless: true, pants: 0x123a44, shoes: 0x7a4a30 }, "Diseño nuestro, provisional (2027-01-02)"),
  islamujer: base({ hairStyle: "rizado", hair: 0x4a2c18, skin: 0x8a5638, eyes: 0x3a8a78, feminine: true, jaw: 0.72, lips: 0x8a4038, height: 1.92, build: -0.05, top: 0x3a1418, sleeveless: true, pants: 0x3a1418, shoes: 0x8a5638 }, "Diseño nuestro, provisional (2027-01-02)"),
  islahombre: base({ hairStyle: "rizado", hair: 0x2a2422, skin: 0xb98560, eyes: 0x6a4a24, jaw: 0.8, height: 1.92, build: 0.05, top: 0x3a3a1c, sleeveless: true, pants: 0x3a3a1c, shoes: 0xb98560 }, "Diseño nuestro, provisional (2027-01-02)"),
  lale: base({ hairStyle: "corto", hair: 0x16120f, skin: 0xd6a07e, eyes: 0x2a1c12, jaw: 0.8, height: 1.75, build: -0.05, top: 0xefefef, jacket: 0x151517, pants: 0x18181a }, BERON),
  ivelyna: base({ hairStyle: "largo", hair: 0x0e0c0c, skin: 0xd9a88c, eyes: 0x2a1c12, feminine: true, jaw: 0.7, lips: 0xc06a70, height: 1.58, build: -0.05, top: 0xf2f2f2, skirt: { color: 0xf4f1ea, len: 0.3, flare: 1.6 }, pants: 0xf4f1ea, shoes: 0xf2f2f2 }, BERON),
  malena: base({ hairStyle: "mono", hair: 0x3a2a22, skin: 0xdcae8e, eyes: 0x3a2a1c, feminine: true, jaw: 0.76, lips: 0xb8646a, height: 1.6, build: 0, top: 0xefe8dc, jacket: 0xd6c2a4, pants: 0xefe9dd, shoes: 0xe8e2d8 }, BERON),
  // Julian («Julito» in Berón's photo): curly hair, round glasses, a white linen shirt.
  julian: base({ hairStyle: "rizado", hair: 0x2a1c14, skin: 0xd9a88c, eyes: 0x2a1c12, jaw: 0.74, glasses: 0xc8b48a, roundGlasses: true, height: 1.75, build: -0.1, top: 0xf4f1ea, pants: 0xc8b89a }, BERON),
  // Neo, Ducristin and Gallarle's child (1,23 m in Cold Sanctuary's scene): a fringe, a red top under a beige jacket.
  neo: base({ hairStyle: "corto", bangs: true, hair: 0x2a1c14, skin: 0xe8bca0, eyes: 0x3a2a1c, jaw: 0.7, height: 1.23, build: -0.15, top: 0xb0262a, jacket: 0xc9b79a, pants: 0x2a2a30 }, BERON),
  // Gallarle and Luciana (gallarle_luciana.jpg, left to right): Gallarle's dark hair to the shoulders, a black blazer
  // over a white top; Luciana's long straight brown hair parted in the middle, a cream dress with puffed sleeves.
  gallarle: base({ hairStyle: "media-melena", hair: 0x1e1612, skin: 0xe6b898, eyes: 0x3a2416, feminine: true, jaw: 0.78, lips: 0xb06a6a, earring: true, height: 1.62, build: 0.08, top: 0xf2efe8, jacket: 0x18181a, pants: 0x1c1c20 }, BERON),
  luciana: base({ hairStyle: "largo", parted: true, hair: 0x3a2418, skin: 0xefcab0, eyes: 0x4a2c1a, feminine: true, jaw: 0.68, lips: 0xc07f7a, height: 1.63, build: -0.15, top: 0xf2ecdc, puff: true, sleeves: 0xf2ecdc, skirt: { color: 0xf2ecdc, len: 0.5, flare: 1.35 }, pants: 0xf2ecdc, shoes: 0xd8cbb4 }, BERON),
};

/** The key of someone Cold Sanctuary or Berón dressed by name («domenica», «nevaeh», «jefeconstruccion»…), if any. */
export function lookKey(name: string): string | undefined {
  const n = name.toLowerCase().replace(/[^a-záéíóúñ]/g, "");
  if (n === "doménica" || n === "domenica") return "domenica";
  for (const k of Object.keys(NAMED)) if (n === k || (k.length > 4 && n.includes(k))) return k;
  return undefined;
}

/** The look of someone Cold Sanctuary or Berón dressed by name, if any. */
export function namedLook(name: string): Look | undefined {
  const k = lookKey(name);
  if (k === "domenica") return DOMENICA_LOOK;
  return k ? NAMED[k] : undefined;
}

/** A stable hash of a name (Cold Sanctuary uses .NET's string hash; any stable one keeps each look fixed). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const STYLES: readonly HairStyle[] = ["corto", "largo", "mono", "coleta", "rizado", "degradado", "media-melena", "bob", "rapado"];
const HAIR = [C(0.15, 0.1, 0.08), C(0.4, 0.26, 0.15), C(0.85, 0.7, 0.4), C(0.6, 0.2, 0.1), C(0.55, 0.55, 0.58), C(0.07, 0.06, 0.06)];
const SKINS = [SKIN.light, SKIN.mid, SKIN.tan, SKIN.dark];
const EYES = [C(0.25, 0.18, 0.12), C(0.15, 0.1, 0.08), C(0.35, 0.5, 0.6), C(0.35, 0.45, 0.25)];
const TOPS = [0x3d6fa8, 0xb03a48, 0x2f8f6a, 0xd9a420, 0x6a4a8c, 0xe8e4da, 0x2a2a30, 0xc8643c, 0x4f8a9c, 0x8a9a3c];
const PANTS = [0x2a3446, 0x3a3a40, 0x5a4a3a, 0x24303a, 0x6a6a70, 0x1f2a24];
const SHOES = [0x2a2a2e, 0xe8e8e8, 0x6b4a2a, 0x3b6fc2];

/** The look of a person by name: Cold Sanctuary's own if it dressed them, else a varied one from the name. */
export function lookOf(name: string): Look {
  const named = namedLook(name);
  if (named) return named;
  const n = name.toLowerCase().replace(/[^a-záéíóúñ]/g, "");
  return varied(n, hash(n));
}

function varied(n: string, h: number): Look {
  const pick = <T>(xs: readonly T[], k: number): T => xs[Math.floor(h / k) % xs.length]!;
  const hairStyle = pick(STYLES, 1);
  const feminine = ["largo", "mono", "coleta", "bob", "largo-ondulado"].includes(hairStyle) ? h % 5 !== 0 : h % 7 === 0;
  return {
    hairStyle,
    hair: pick(HAIR, 11),
    skin: pick(SKINS, 13),
    eyes: pick(EYES, 17),
    beard: feminine ? "ninguna" : (["ninguna", "ninguna", "de-dias", "completa", "perilla"] as const)[Math.floor(h / 19) % 5]!,
    height: Math.round((feminine ? 1.58 : 1.68) * 100 + (Math.floor(h / 23) % 16)) / 100,
    build: ((Math.floor(h / 29) % 9) - 3) / 10,
    top: pick(TOPS, 31),
    pants: pick(PANTS, 37),
    ...(h % 3 === 0 ? { sleeves: pick(TOPS, 41) } : {}),
    shoes: pick(SHOES, 43),
    ...(h % 6 === 1 ? { glasses: 0x2a2a30 } : {}),
    feminine,
    jaw: 0.7 + (Math.floor(h / 47) % 20) / 100,
    source: `${CS}: aspecto variado por su nombre (sin ficha ni foto)`,
  };
}
