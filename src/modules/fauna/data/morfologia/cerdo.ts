import { cuadrupedo } from "./vertebrado";
import { aveS3 } from "./santuario3-aves";
import { dato, real, supuesto, type Fuente, type Medida, type Morfologia } from "./tipos";

/**
 * EL CERDO Y LAS GALLINAS DEL SANTUARIO 1 (T63; Berón 2026-12-11, D67: «los cerdos son muy inteligentes y también las
 * gallinas… encajan aún más con la tierra además de ser animales que son torturados diariamente y merecen justicia y
 * visibilidad»). El cerdo gigante es la criatura emblema del 1 en lugar del pulpo (que se fue al 2, D66); las gallinas
 * lo acompañan en su bosque (docs/design/cerdo-gigante.md). Aquí su cuerpo real, por huesos, del tamaño de un animal
 * real (L): el escalado gigante lo pone la escena (`sanctuary-one/domain/cerdo.ts`).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto("Cold Sanctuary, Assets/Scripts/Avatar/CubeCreature.cs: la columna en bloques, cada uno de varias vértebras");
const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff };

// ── Cerdo doméstico (Sus scrofa domesticus) ─────────────────────────────────────────────────────────────────────────

const PIG = W("Domestic_pig");
/** Su largo de cabeza y cuerpo (m): un adulto mediano. */
export const CERDO_L = 1.6;
export const CERDO = cuadrupedo({
  id: "cerdo", nombre: "Cerdo", latin: "Sus scrofa domesticus", donde: "bosque y dehesa",
  largo: dato(CERDO_L, real(`${PIG}: «adult pigs… body length of 0.9–1.8 m»; pesan 50–350 kg`)),
  cabeza: {
    craneo: { l: 0.11, w: 0.11, h: 0.12 },
    hocico: { l: 0.11, w: 0.075, h: 0.075 },
    mandibula: { l: 0.19, w: 0.07, h: 0.035 },
    ojo: 0.014, ojoEn: [0.96, 0.3, 0.45],
    orejas: { tam: [0.06, 0.075, 0.012] },
  },
  cuello: { l: 0.07, w: 0.17, h: 0.18 }, cuelloAlza: 0.12,
  toracica: { l: 0.3, w: 0.25, h: 0.27 }, lumbar: { l: 0.26, w: 0.24, h: 0.26 }, pelvis: { l: 0.12, w: 0.22, h: 0.24 },
  cola: [{ l: 0.05, w: 0.02, h: 0.02 }, { l: 0.05, w: 0.017, h: 0.017 }, { l: 0.04, w: 0.015, h: 0.015 }],
  colaReposo: 1.1,
  delanteras: [0.1, 0.1, 0.09, 0.07], traseras: [0.12, 0.11, 0.09], grosorPata: 0.045, plantigrado: false,
  pezunas: { alto: 0.022, ancho: 0.05 },
  adornos: [
    // El disco del hocico (rinario): plano, con las dos narinas; con él hoza la tierra.
    { id: "disco", padre: "hocico", en: [0, 0, 0.057], tam: [0.08, 0.075, 0.01], color: "disco" },
    { id: "narina", padre: "hocico", en: [0.017, 0.006, 0.063], tam: [0.014, 0.022, 0.004], color: "nariz", espejo: true },
    // La cola en tirabuzón: un rizo al final.
    { id: "rizo", padre: "cola-2", en: [0.012, 0.01, -0.04], tam: [0.012, 0.03, 0.012], color: "pelo" },
    // Las cerdas del lomo, más largas y claras.
    { id: "cerdas", padre: "columna-0", en: [0, 0.137, 0], tam: [0.04, 0.01, 0.28], color: "cerdas" },
    // Las mamas de la hembra: dos filas (6–8 pares).
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `mama-${i}`, padre: "columna-1", en: [0.05, -0.13, 0.12 - i * 0.07] as const, tam: [0.016, 0.012, 0.016] as const, color: "disco", espejo: true })),
  ],
  paleta: { pelo: 0xf2a99a, cabeza: 0xf2a99a, pies: 0xe0968a, hocico: 0xf09a8c, disco: 0xd8766c, nariz: 0x6a3a38, mandibula: 0xe89a8c, ojo: 0x2a1a10, parpado: 0xe0968a, pezunas: 0x5a4a40, cerdas: 0xf8d0c4, ...COMUN },
  movimiento: {
    gestos: ["andar", "correr", "comer", "alerta", "calma"],
    pasoHz: dato(1.6, supuesto("nuestro: al paso")),
    marcha: dato("anda sobre las dos pezuñas centrales de cada pata (los dedos III y IV), con los espolones en alto; trota y, asustado, galopa", real(`${W("Pig")}: «pigs… walk on two toes»; ${W("Ungulate")}`)),
    come: dato("omnívoro: hoza la tierra con el disco del hocico buscando raíces, tubérculos, bellotas, hongos, lombrices e insectos; en el bosque, la montanera de bellotas", real(`${PIG}; ${W("Rooting_(animal_behavior)")}; ${W("Montanera")}`)),
  },
  medidas: [
    med("largo de cabeza y cuerpo de 0,9–1,8 m; 50–350 kg", real(PIG)),
    med("gestación de unos 114 días («tres meses, tres semanas y tres días»); camadas de 6–12 lechones de ~1,1–1,5 kg", real(`${PIG}; ${W("Pig")}`)),
    med("el disco del hocico (rinario), con cartílago y un hueso propio (el hueso prenasal), para hozar", real(`${W("Pig")}: «The snout… a special prenasal bone and a disk of cartilage at the tip»`)),
    med("casi sin glándulas sudoríparas útiles: se refresca revolcándose en el barro", real(`${PIG}; Bracke 2011, Applied Animal Behaviour Science 132: 1–13`)),
    med("orejas grandes y caídas o erguidas según la raza; cola en tirabuzón; cerdas escasas", real(PIG)),
    med("ungulado: anda sobre la punta de los dedos, la pezuña hendida", real(W("Ungulate"))),
    med("piel rosada de las razas blancas (Large White, Landrace)", real(W("Large_White_pig"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Gallina (Gallus gallus domesticus) ──────────────────────────────────────────────────────────────────────────────

const CH = W("Chicken");
const RJ = W("Red_junglefowl");
const GA_K = { l: 0.09, w: 0.085, h: 0.09 };
/** Su largo (m): una gallina de puesta. */
export const GALLINA_L = 0.45;
export const GALLINA: Morfologia = {
  ...aveS3({
    id: "gallina", nombre: "Gallina", latin: "Gallus gallus domesticus", donde: "la lengua del glaciar (la gallina maestra, D97; la isla de tierra hasta K6)",
    largo: [GALLINA_L, real(`${RJ}: la hembra del gallo bankiva, su antepasado, mide 41–46 cm; ${CH}`)],
    envergadura: [0.8, supuesto("nuestro, de fotos de gallinas de puesta con las alas abiertas")],
    craneo: GA_K, pico: { l: 0.045, w: 0.035, h: 0.04 }, ojo: 0.024,
    cuello: [{ l: 0.07, w: 0.08, h: 0.08 }, { l: 0.06, w: 0.075, h: 0.075 }],
    toracica: { l: 0.3, w: 0.24, h: 0.26 }, lumbar: { l: 0.12, w: 0.22, h: 0.22 }, pelvis: { l: 0.08, w: 0.18, h: 0.18 }, cola: { l: 0.05, w: 0.1, h: 0.05 },
    ala: [0.12, 0.12, 0.07], cuerda: [0.2, 0.2, 0.15], primaria: 0.3, punta: "redonda", rectriz: 0.25, formaCola: "redonda",
    patas: [0.12, 0.17, 0.13], grosorPata: 0.028, dedos: { largo: 0.09, garra: 0.018 },
    paleta: { plumas: 0x9a4e24, vientre: 0xb0683a, remeras: 0x6a3418, rectrices: 0x3a2418, patas: 0xe0b040, pico: 0xd8b060, cabeza: 0x9a4e24, mandibula: 0xd8b060, parpado: 0xc03028, cresta: 0xd42a22, oreja: 0xf0ece0 },
    gestos: ["andar", "correr", "volar", "comer", "alerta", "calma"], paso: [2.2, supuesto("nuestro: pasitos rápidos")], aleteo: [8, supuesto("nuestro: vuelo corto de gallinácea")], amp: 0.7,
    marcha: ["anda cabeceando (la cabeza queda fija y el cuerpo la alcanza); vuela poco, lo justo para subir a una rama a dormir", real(`${CH}: «chickens… can fly briefly… to perch»; ${W("Head_bobbing")}`)],
    come: ["escarba el suelo con las patas y picotea semillas, hierba, gusanos e insectos; es omnívora", real(CH)],
    medidas: [
      med("la cresta y las barbillas rojas (más pequeñas en la hembra); la oreja, una mancha clara bajo el ojo", real(CH)),
      med("pone casi un huevo al día; la clueca los incuba 21 días", real(CH)),
      med("de noche duerme en alto, en una percha o una rama, como el gallo bankiva en los árboles", real(`${RJ}; ${CH}`)),
      med("plumaje rojizo de las gallinas de puesta (como la Rhode Island Red), la cola oscura", real(W("Rhode_Island_Red"))),
    ],
    mas: [
      // La cresta (serrada) sobre el cráneo, las barbillas bajo el pico y la oreja clara.
      ...[0, 1, 2, 3].map((i) => ({ id: `cresta-${i}`, padre: "craneo", rol: "adorno" as const, en: [0, GA_K.h * 0.55 + (i % 2) * 0.006, GA_K.l * (0.4 - i * 0.2)] as const, tam: [0.01, 0.028, 0.02] as const, color: "cresta" })),
      { id: "barbilla", padre: "mandibula", rol: "adorno", en: [0, -0.022, 0.02], tam: [0.022, 0.03, 0.02], color: "cresta" },
      { id: "oreja-d", padre: "craneo", rol: "adorno", en: [GA_K.w * 0.5, -0.012, -0.01], tam: [0.004, 0.016, 0.014], color: "oreja" },
      { id: "oreja-i", padre: "craneo", rol: "adorno", en: [-GA_K.w * 0.5, -0.012, -0.01], tam: [0.004, 0.016, 0.014], color: "oreja" },
    ],
  }),
  santuario: 1,
};

export const CERDO_Y_GALLINAS: readonly Morfologia[] = [CERDO, GALLINA];
