import { ave, cuadrupedo, tramo } from "./vertebrado";
import { AVE_SUSTITUIDO, ampliar, par, primarias, pupilas, rectrices, type Nuevo } from "./santuario3-comun";
import { dato, real, supuesto, type Fuente, type GestoId, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * LAS ESPECIES QUE LA SABANA NUEVA (SAB-MAP-001; docs/design/sabana-map.md) AÑADE A LAS DEL SERENGETI DE
 * `santuario1-sabana.ts`: las que el dossier de fauna pide y aún no tenían ficha (SM4b). Primera tanda: el facóquero
 * común (FAU-020), el rinoceronte negro (FAU-009) y el avestruz masái (FAU-022), macho y hembra. Por huesos y con su
 * cara, sobre el cuadrúpedo y el ave de `vertebrado.ts`; L es el largo de cabeza y cuerpo, sin la cola (en el avestruz,
 * su altura). Cada medida, con su fuente; lo que ninguna fuente da (el largo de la cola del facóquero), dicho como
 * nuestro.
 */
export const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
export const ADW = (p: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${p}/`;
export const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
export const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
export const BLOQUES = supuesto("Cold Sanctuary, CubeCreature.cs: la columna en bloques, cada uno de varias vértebras; la cara de cubos (CubeFace.cs)");
export const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff };
const PACE: readonly GestoId[] = ["andar", "correr", "comer", "alerta", "calma"];
export const mov = (paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], extra: Partial<Movimiento> = {}): Movimiento => ({
  gestos: PACE,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...extra,
});

// ── Facóquero común (el del este de África, P. a. massaicus) ────────────────────────────────────────────────────────
const FAC_W = W("Common_warthog");
const FAC_A = ADW("Phacochoerus_africanus");
/** Su largo de cabeza y cuerpo (m): un adulto mediano (0,9–1,5 m). */
export const FACOQUERO_L = 1.25;
const FAC_H = { l: 0.15, w: 0.105, h: 0.08 };
const FAC_K = { l: 0.13, w: 0.13, h: 0.12 };
const facoqueroBase = cuadrupedo({
  id: "facoquero", nombre: "Facóquero común", latin: "Phacochoerus africanus massaicus", donde: "la sabana abierta, junto a sus madrigueras",
  largo: dato(FACOQUERO_L, real(`${FAC_W}: 0,9–1,5 m de cabeza y cuerpo y 63,5–85 cm a la cruz; las hembras, 45–75 kg, y los machos, 60–150 kg; ${FAC_A}: lo mismo`)),
  // La cabeza, grande, larga y plana, con los ojos muy arriba y atrás: ve por encima de la hierba mientras come.
  cabeza: { craneo: FAC_K, hocico: FAC_H, mandibula: { l: 0.26, w: 0.085, h: 0.03 }, ojo: 0.012, ojoEn: [0.96, 0.32, 0.3], orejas: { tam: [0.028, 0.045, 0.01] } },
  cuello: { l: 0.06, w: 0.16, h: 0.18 }, cuelloAlza: -0.12,
  toracica: { l: 0.28, w: 0.21, h: 0.27 }, lumbar: { l: 0.26, w: 0.19, h: 0.23 }, pelvis: { l: 0.12, w: 0.17, h: 0.2 },
  cola: [{ l: 0.09, w: 0.014, h: 0.014 }, { l: 0.09, w: 0.012, h: 0.012 }, { l: 0.08, w: 0.01, h: 0.01 }],
  colaReposo: -1.15,
  delanteras: [0.13, 0.13, 0.15, 0.1], traseras: [0.17, 0.16, 0.13], grosorPata: 0.042, plantigrado: false,
  pezunas: { alto: 0.02, ancho: 0.04 },
  piezas: [
    // Los colmillos de arriba (los caninos): salen a los lados del hocico y se curvan hacia arriba.
    tramo("colmillo", "hocico", [FAC_H.w * 0.42, -FAC_H.h * 0.2, FAC_H.l * 0.72], [0, 0, -1.25], 0.07, 0.02, "colmillos", "colmillo"),
    tramo("colmillo-1", "colmillo-{l}", [0, 0.07, 0], [0, 0, 1.0], 0.07, 0.013, "colmillos", "colmillo"),
    // Los de abajo, mucho más cortos y afilados: se afilan contra los de arriba.
    { id: "canino", padre: "mandibula", rol: "colmillo", en: [0.036, 0, 0.21], reposo: [0, 0, -0.7], centro: [0, 0.016, 0], tam: [0.011, 0.032, 0.011], color: "colmillos", espejo: true },
  ],
  adornos: [
    // El disco del hocico, con las dos narinas: con él levanta la tierra.
    { id: "disco", padre: "hocico", en: [0, 0, FAC_H.l + 0.004], tam: [FAC_H.w * 1.04, FAC_H.h * 1.04, 0.01], color: "disco" },
    { id: "narina", padre: "hocico", en: [0.02, 0.006, FAC_H.l + 0.009], tam: [0.014, 0.02, 0.004], color: "nariz", espejo: true },
    // Los tres pares de verrugas: bajo los ojos (las mayores), delante de ellos y en la mandíbula, con cerdas blancas.
    { id: "verruga-ojo", padre: "craneo", en: [FAC_K.w * 0.56, -FAC_K.h * 0.05, FAC_K.l * 0.5], tam: [0.04, 0.03, 0.035], color: "verrugas", espejo: true },
    { id: "verruga-hocico", padre: "hocico", en: [FAC_H.w * 0.55, FAC_H.h * 0.15, FAC_H.l * 0.3], tam: [0.02, 0.018, 0.022], color: "verrugas", espejo: true },
    { id: "patilla", padre: "mandibula", en: [0.05, -0.012, 0.07], tam: [0.012, 0.02, 0.06], color: "patillas", espejo: true },
    // La crin: de la nuca a la mitad del lomo.
    { id: "crin-cuello", padre: "cuello", en: [0, 0.1, 0.03], tam: [0.02, 0.05, 0.08], color: "crin" },
    { id: "crin", padre: "columna-0", en: [0, 0.15, 0.01], tam: [0.022, 0.055, 0.27], color: "crin" },
    { id: "crin-lomo", padre: "columna-1", en: [0, 0.128, -0.06], tam: [0.018, 0.03, 0.12], color: "crin" },
    // El mechón del final de la cola.
    { id: "mechon", padre: "cola-2", en: [0, 0, -0.085], tam: [0.018, 0.018, 0.04], color: "crin" },
  ],
  paleta: { pelo: 0x7a6e66, cabeza: 0x756a62, pies: 0x5e544e, hocico: 0x6e625a, disco: 0x4e4440, nariz: 0x1e1816, mandibula: 0x6a5e56, ojo: 0x1a120c, parpado: 0x6a5e56, colmillos: 0xe8e0c8, verrugas: 0x5e544e, patillas: 0xe8e4d8, crin: 0x3a2e26, pezunas: 0x2a2420, ...COMUN },
  movimiento: mov(
    [1.8, supuesto("nuestro: al trote corto")],
    ["trota con la cabeza alta y, si se asusta, corre a 48 km/h con la cola tiesa hacia arriba, que avisa a los suyos", real(`${FAC_W}: «speeds of up to 48 km/h» y «run with their tails sticking up»; ${FAC_A}: la cola en alto es la alarma`)],
    ["pace hierba corta en las lluvias; en la seca saca bulbos, rizomas y raíces con el hocico y los colmillos, apoyado en las muñecas, que tienen callos", real(`${FAC_W}; ${FAC_A}: «on their wrist joints, which are calloused and padded»`)],
    { carrera: "galope" },
  ),
  medidas: [
    med("dos pares de colmillos: los de arriba salen a los lados y se curvan hacia arriba (25–64 cm en los machos, 15–25 cm en las hembras); los de abajo, mucho más cortos y afilados", real(`${FAC_A}; ${FAC_W}`)),
    med("tres pares de verrugas en la cara, de tejido conjuntivo: las de bajo los ojos llegan a 15 cm en los machos; las de la mandíbula llevan cerdas blancas", real(FAC_A)),
    med("crin a lo largo del espinazo, hasta la mitad del lomo; el resto, casi sin pelo; la cola, larga y con un mechón", real(`${FAC_W}; ${FAC_A}`)),
    med("piel gris, a veces parda o rosada, casi desnuda", real(FAC_W)),
    med("gestación de 170–175 días; 1–7 crías (3 de media), que pasan seis o siete semanas en la madriguera antes de salir con su madre", real(FAC_A)),
    med("duerme en madrigueras que no cava (las del cerdo hormiguero) y entra en ellas marcha atrás, con los colmillos hacia la boca", real(FAC_W)),
    med("ungulado: anda sobre las pezuñas", real(W("Ungulate"))),
    med("largo de la cola: unos 32 cm", supuesto("nuestro, de fotos: ninguna de las dos fuentes lo da")),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

/**
 * Come de rodillas (`comer.ts`, «pacer-de-rodillas»): sus manos se doblan del todo hacia atrás, bajo los antebrazos, y
 * se apoya en las muñecas. El constructor no les da tanto juego: aquí se lo da.
 */
const facoquero: Morfologia = {
  ...facoqueroBase,
  esqueleto: facoqueroBase.esqueleto.map((h) => (h.rol === "mano" && h.rango ? { ...h, rango: [h.rango[0], [1.75, h.rango[1][1], h.rango[1][2]]] as const } : h)),
};

// ── Rinoceronte negro (el oriental, D. b. michaeli: el del Serengeti y el Ngorongoro) ───────────────────────────────
const RIN_W = W("Black_rhinoceros");
const RIN_A = ADW("Diceros_bicornis");
/** Su largo de cabeza y cuerpo (m): 3–3,75 m. */
export const RINOCERONTE_L = 3.3;
const RIN_H = { l: 0.11, w: 0.09, h: 0.095 };
const rinoceronte = cuadrupedo({
  id: "rinoceronte-negro", nombre: "Rinoceronte negro", latin: "Diceros bicornis michaeli", donde: "el matorral y los pastos cortos, cerca de un revolcadero",
  largo: dato(RINOCERONTE_L, real(`${RIN_A}: 3–3,75 m de cabeza y cuerpo, 1,4–1,8 m a la cruz, 800–1 400 kg y unos 0,7 m de cola; ${RIN_W}: 2,8–3,75 m y 1,32–1,8 m`)),
  // Los ojos, pequeños y a los lados; las orejas, tubos que giran cada uno por su cuenta.
  cabeza: { craneo: { l: 0.11, w: 0.11, h: 0.12 }, hocico: RIN_H, mandibula: { l: 0.2, w: 0.08, h: 0.035 }, ojo: 0.008, ojoEn: [0.96, 0.05, 0.75], orejas: { tam: [0.022, 0.05, 0.02] } },
  cuello: { l: 0.08, w: 0.17, h: 0.21 }, cuelloAlza: -0.1,
  toracica: { l: 0.3, w: 0.26, h: 0.31 }, lumbar: { l: 0.22, w: 0.27, h: 0.29 }, pelvis: { l: 0.18, w: 0.25, h: 0.27 },
  cola: [{ l: 0.1, w: 0.02, h: 0.02 }, { l: 0.1, w: 0.015, h: 0.015 }],
  colaReposo: -1.2,
  delanteras: [0.1, 0.1, 0.12, 0.08], traseras: [0.13, 0.11, 0.08], grosorPata: 0.075, plantigrado: false,
  piezas: [
    // Los dos cuernos, de queratina, uno tras otro sobre el hocico: el de delante, el más largo, se curva hacia atrás.
    { id: "cuerno", padre: "hocico", rol: "cuerno", en: [0, RIN_H.h * 0.5, RIN_H.l * 0.8], reposo: [0.4, 0, 0], centro: [0, 0.025, 0], tam: [0.045, 0.05, 0.05], color: "cuerno" },
    { id: "cuerno-medio", padre: "cuerno", rol: "cuerno", en: [0, 0.05, 0], reposo: [-0.25, 0, 0], centro: [0, 0.025, 0], tam: [0.03, 0.05, 0.034], color: "cuerno" },
    { id: "cuerno-punta", padre: "cuerno-medio", rol: "cuerno", en: [0, 0.05, 0], reposo: [-0.25, 0, 0], centro: [0, 0.025, 0], tam: [0.016, 0.05, 0.018], color: "cuerno" },
    { id: "cuerno-atras", padre: "hocico", rol: "cuerno", en: [0, RIN_H.h * 0.5, RIN_H.l * 0.22], reposo: [0.15, 0, 0], centro: [0, 0.02, 0], tam: [0.036, 0.04, 0.04], color: "cuerno" },
    { id: "cuerno-atras-punta", padre: "cuerno-atras", rol: "cuerno", en: [0, 0.04, 0], reposo: [-0.1, 0, 0], centro: [0, 0.02, 0], tam: [0.018, 0.04, 0.02], color: "cuerno" },
  ],
  adornos: [
    // El labio de arriba, en punta y prensil: con él agarra las ramitas.
    { id: "labio", padre: "hocico", en: [0, -RIN_H.h * 0.38, RIN_H.l + 0.008], tam: [0.032, 0.03, 0.026], color: "hocico" },
    { id: "mechon", padre: "cola-1", en: [0, 0, -0.1], tam: [0.022, 0.03, 0.03], color: "mechon" },
    // La panza baja.
    { id: "panza", padre: "columna-1", en: [0, -0.152, -0.09], tam: [0.23, 0.03, 0.2], color: "pies" },
  ],
  paleta: { pelo: 0x7c756e, cabeza: 0x78716a, pies: 0x69625c, hocico: 0x706963, nariz: 0x3a3432, mandibula: 0x6c655f, ojo: 0x1a120c, parpado: 0x69625c, cuerno: 0x3e3830, mechon: 0x2a2420, ...COMUN },
  movimiento: mov(
    [0.9, supuesto("nuestro: al paso, pesado")],
    ["anda con la cabeza más alta que el rinoceronte blanco; a la carrera llega a 55 km/h, sobre los dedos", real(`${RIN_W}: «55 km/h» y «running on its toes»`)],
    ["ramonea: agarra ramitas, hojas y brotes de matas espinosas y acacias con el labio de arriba, que acaba en punta, y los corta con las muelas; unos 23,6 kg al día, por la mañana y al atardecer", real(`${RIN_A}: «an average of 23.6 kg»; ${RIN_W}`)],
    { carrera: "galope" },
  ),
  medidas: [
    med("dos cuernos de queratina, sin hueso: el de delante, de 42 a 128 cm; el de atrás, de 20 a 50 cm", real(RIN_A)),
    med("el labio de arriba en punta y prensil (el del rinoceronte blanco es cuadrado): es ramoneador", real(`${RIN_A}; ${RIN_W}`)),
    med("piel gris, del pardo amarillento al pardo oscuro según la tierra en la que se revuelca; sin pelo, salvo el fleco de las orejas y el mechón de la cola", real(RIN_A)),
    med("ve mal (a 25–30 m); oye bien y se fía sobre todo del olfato", real(RIN_A)),
    med("gestación de unos 15 meses; una cría de 20–25 kg, que anda detrás de su madre (la del rinoceronte blanco va delante)", real(RIN_A)),
    med("se revuelca en el barro para refrescarse en las horas de más calor", real(`${RIN_A}; ${RIN_W}`)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Avestruz masái (S. c. massaicus: el del sur de Kenia y el este de Tanzania) ─────────────────────────────────────
const AVE_W = W("Common_ostrich");
const AVE_A = ADW("Struthio_camelus");
/** La altura del macho y de la hembra (m): su L. El macho, 2,1–2,75 m; la hembra, 1,75–1,9 m. */
export const AVESTRUZ_ALTO = { macho: 2.4, hembra: 1.85 } as const;
const AV_K = { l: 0.045, w: 0.04, h: 0.036 };
const AV_PICO = { l: 0.055, w: 0.032, h: 0.016 };
const AV_OJO = 0.021;
const AV_CUELLO = [{ l: 0.21, w: 0.034, h: 0.034 }, { l: 0.21, w: 0.028, h: 0.028 }] as const;
const AV_COLA = { l: 0.05, w: 0.09, h: 0.06 };
const AV_ALA = [0.09, 0.08, 0.05] as const;
const AV_CUERDA = [0.1, 0.1, 0.08] as const;
const AV_PATAS = [0.1, 0.2, 0.19] as const;
const AV_G = 0.022;
/** Lo que el cuello se alza en reposo (rad): casi vertical, en una ese suave; el cráneo lo deshace para mirar al frente. */
const AV_ALZA = [-1.22, -0.15] as const;

/** Lo que se doblan los dedos sobre el tarso: siguen planos en el suelo cuando se inclina para comer. */
const DEDO = [[-0.6, 0, 0], [0.3, 0, 0]] as const;
/** Sus dos dedos (el único ave con dos): el de dentro, grande y con una uña como una pezuña; el de fuera, sin uña. */
const dedosAvestruz = (): Nuevo[] =>
  par((s, l) => {
    const y = -AV_PATAS[2] + AV_G * 0.3;
    return [
      { id: `dedo-0-${l}`, padre: `pie-${l}`, rol: "dedo", lado: s, indice: 0, en: [-s * AV_G * 0.2, y, 0], reposo: [-0.05, -s * 0.06, 0], centro: [0, 0, 0.0375], tam: [AV_G * 1.15, AV_G * 0.6, 0.075], color: "patas", rango: DEDO },
      { id: `una-0-${l}`, padre: `dedo-0-${l}`, rol: "adorno", lado: s, en: [0, -AV_G * 0.05, 0.08], tam: [AV_G * 0.75, AV_G * 0.5, 0.02], color: "garras" },
      { id: `dedo-1-${l}`, padre: `pie-${l}`, rol: "dedo", lado: s, indice: 1, en: [s * AV_G * 0.55, y, 0], reposo: [-0.05, s * 0.5, 0], centro: [0, 0, 0.02], tam: [AV_G * 0.7, AV_G * 0.5, 0.04], color: "patas", rango: DEDO },
    ];
  });

const avestruz = (macho: boolean): Morfologia => {
  const alto = macho ? AVESTRUZ_ALTO.macho : AVESTRUZ_ALTO.hembra;
  const base = ave({
    id: macho ? "avestruz" : "avestruz-hembra", nombre: macho ? "Avestruz masái (macho)" : "Avestruz masái (hembra)", latin: "Struthio camelus massaicus", donde: "el llano abierto de hierba corta",
    largo: dato(alto, real(`${AVE_W}: «Males stand 2.1 to 2.75 m» y pesan 100–130 kg; las hembras, «about 1.75 to 1.9 m» y 90–120 kg (aquí L es su altura)`)),
    cabeza: { craneo: AV_K, mandibula: { l: AV_K.l * 0.92 + AV_PICO.l, w: AV_PICO.w * 0.85, h: AV_PICO.h * 0.4 }, ojo: AV_OJO, ojoEn: [0.95, 0.12, 0.55] },
    pico: AV_PICO, cuello: AV_CUELLO,
    toracica: { l: 0.16, w: 0.17, h: 0.2 }, lumbar: { l: 0.08, w: 0.18, h: 0.2 }, pelvis: { l: 0.2, w: 0.16, h: 0.19 }, cola: AV_COLA, timoneras: [0.11, AV_COLA.w],
    ala: AV_ALA, cuerda: AV_CUERDA, patas: AV_PATAS, grosorPata: AV_G,
    paleta: macho
      ? { plumas: 0x1b1a1c, vientre: 0x1b1a1c, remeras: 0xf1eee6, rectrices: 0xf1eee6, patas: 0xd9a39a, muslos: 0xdba9a0, cuello: 0xdc9f98, pico: 0xc8a082, cabeza: 0xcfa69c, mandibula: 0xc8a082, parpado: 0xc9a097, ojo: 0x2a1a10, pupila: 0x050505, boca: 0x8a4a50, lengua: 0xc07080, garras: 0x2a2420 }
      : { plumas: 0x86735f, vientre: 0x8f7c68, remeras: 0xcfc6b4, rectrices: 0xcfc6b4, patas: 0xbfa69a, muslos: 0xc2aa9e, cuello: 0xbfa398, pico: 0xb89a80, cabeza: 0xb39c8e, mandibula: 0xb89a80, parpado: 0xb09a8c, ojo: 0x2a1a10, pupila: 0x050505, boca: 0x8a4a50, lengua: 0xc07080, garras: 0x2a2420 },
    movimiento: {
      gestos: PACE,
      pasoHz: dato(1.2, supuesto("nuestro: zancadas largas al paso")),
      marcha: dato("anda a zancadas; a la carrera aguanta 55 km/h y llega a unos 70, con zancadas de 3 a 5 m, y las alas le sirven de timón", real(`${AVE_W}: «can run for a long time at a speed of 55 km/h», «3 to 5 m ... in a single stride» y «The wings also function as stabilisers»`)),
      come: dato("baja el cuello hasta el suelo y picotea escogiendo semillas, flores, hierba y brotes; llena el gaznate y traga el bolo (hasta 210 ml), que se ve bajar por el cuello; traga piedras, que muelen la comida", real(`${AVE_W}: «they will fill their gullet with food» y «they swallow pebbles that act as gastroliths»; ${AVE_A}: «very selective feeders»`)),
    },
    medidas: [
      med("el ave más alta y pesada: el macho, 2,1–2,75 m y 100–130 kg; la hembra, 1,75–1,9 m y 90–120 kg", real(AVE_W)),
      med("dos dedos en cada pie: el de dentro, con una uña que recuerda a una pezuña; el de fuera, sin uña", real(`${AVE_W}: «having just two toes on each foot» y «The outer toe has no nail.»`)),
      med("tarso de 39 a 53 cm; ojo de 50 mm de diámetro, con el que ve venir al depredador desde muy lejos", real(AVE_W)),
      med("alas de unos 2 m de envergadura que no lo levantan: no vuela", real(`${AVE_W}: «reach a span of about 2 m»`)),
      med("el macho, negro con las plumas de las alas y la cola blancas; la hembra y los jóvenes, pardos grisáceos; la cabeza y el cuello, casi desnudos; en el masái, el cuello y los muslos rosados", real(`${AVE_W}; ${AVE_A}: «Males are black and white, females gray brown.»`)),
      med("huevos de 15 cm y 1,4 kg en un nido común que raspa el macho; incuban las hembras de día y el macho de noche, 35–45 días", real(AVE_W)),
      med("pico de 13 cm, ancho y plano", supuesto("nuestro, de fotos y cráneos de museo")),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  });
  return ampliar(base, {
    quitar: AVE_SUSTITUIDO,
    cambiar: {
      // El cuello, casi vertical y desnudo; su juego, el que hace falta para bajar el pico al suelo (comer.ts).
      cuello: { reposo: [AV_ALZA[0], 0, 0], color: "cuello", rango: [[-0.5, -0.6, -0.2], [2.6, 0.6, 0.2]] },
      "cuello-1": { reposo: [AV_ALZA[1], 0, 0], color: "cuello", rango: [[-0.9, -0.6, -0.2], [1.2, 0.6, 0.2]] },
      craneo: { reposo: [-(AV_ALZA[0] + AV_ALZA[1]), 0, 0], rango: [[-2.6, -0.6, -0.3], [0.7, 0.6, 0.3]] },
      // Los muslos, desnudos.
      "femur-v-izq": { color: "muslos", tam: [0.06, AV_PATAS[0], 0.075] },
      "femur-v-der": { color: "muslos", tam: [0.06, AV_PATAS[0], 0.075] },
    },
    huesos: [
      ...primarias({ mano: AV_ALA[2], cuerda: AV_CUERDA[2], largo: 0.15, punta: "redonda" }),
      // El ala plegada, un bulto de plumas sueltas sobre el costado.
      ...par((s, l) => [{ id: `ala-bulto-${l}`, padre: "columna-0", rol: "adorno" as const, lado: s, en: [s * 0.092, 0.03, -0.05] as const, tam: [0.022, 0.12, 0.2] as const, color: "plumas" }]),
      ...rectrices({ cola: AV_COLA, largo: 0.11, forma: "redonda" }),
      ...dedosAvestruz(),
      ...pupilas(AV_OJO),
    ],
  });
};

export const FAUNA_SABANA_MAP_MORF: readonly Morfologia[] = [facoquero, rinoceronte, avestruz(true), avestruz(false)];
