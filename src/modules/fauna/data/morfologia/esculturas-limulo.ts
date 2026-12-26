import type { Ancla, Escultura, Esfera, Lamina, P3, Pieza, Seccion, Tubo } from "../../domain/escultura";
import { marcos } from "./esculturas-sabana";
import { LIMULUS } from "./santuario2-mas";

/**
 * J1 (T132, D170; Berón 2026-12-15: «veía un cubo gigante sobre la compuerta»): EL CANGREJO HERRADURA ESCULPIDO
 * (domain/escultura.ts, B8), sobre su esqueleto de la librería (santuario2-mas.ts `LIMULUS`, el que mueven sus gestos).
 * El adulto del fondo de la fosa (el emblema, ×776: 466 m) se dibujaba con los bloques de su esqueleto: de cerca, una
 * caja enorme. Ahora tiene su forma real: el caparazón en herradura, abombado y liso, con el borde de delante ancho y
 * redondo (el prosoma), la bisagra y el abdomen más estrecho (el opistosoma), la cola en espina (el telson) y los dos
 * ojos compuestos a los lados del caparazón; las patas quedan debajo, como en el animal. Unidades: las de su esqueleto.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });
const LADOS = [
  [-1, "izq"],
  [1, "der"],
] as const;

/**
 * Lo que tiene de ancho el caparazón (su prosoma) de su largo con el telson: ~27 cm de los 60 de la hembra (FWS, Shuster
 * 1982; domain/limulo.ts ANCHO_LIMULO). B8 (Berón 2026-12-16: «parecía más bien una mantarraya»): antes, 0,62 y una sola
 * cúpula que se afilaba atrás; ahora el prosoma en herradura, la bisagra, el opistosoma con sus espinas y el telson largo.
 */
export const ANCHO_CAPARAZON = 0.45;
/** El largo del telson (L): tanto como el prosoma y el opistosoma juntos (Shuster, Barlow y Brockmann 2003). */
export const LARGO_TELSON = 0.5;
const BAJO = 0.2;
/** Where the shell lies over the root (L): its axis, low (the rim close to the bottom, the legs folded under it). */
const EJE_Y = 0.05;
/** The rest frames of its bones (its skeleton's: santuario2-mas.ts), to place what hangs from them. */
const M = marcos(LIMULUS);
/** A point given in the figure's frame, in bone `h`'s. */
const enHueso = (h: string, p: P3): P3 => {
  const f = M.get(h)!;
  const d = [p[0] - f.o[0], p[1] - f.o[1], p[2] - f.o[2]];
  // The rest turns are rotations: their inverse, the transpose.
  return [0, 1, 2].map((i) => f.r[i]! * d[0]! + f.r[3 + i]! * d[1]! + f.r[6 + i]! * d[2]!) as unknown as P3;
};
const AF = (h: string, p: P3): Ancla => ({ hueso: h, en: enHueso(h, p) });
/** The prosoma's half-width along it (u: 0 its front, 1 its hinge) and the opisthosoma's. */
const PROSOMA: readonly [number, number, number][] = [
  [0, 0.0, 0.006],
  [0.03, 0.11, 0.014],
  [0.1, 0.17, 0.026],
  [0.2, 0.2, 0.036],
  [0.35, 0.222, 0.044],
  [0.6, 0.225, 0.046],
  [0.85, 0.218, 0.04],
  [0.96, 0.2, 0.034],
  [1, 0.0, 0.0],
];
const Z_PRO = [0.45, 0.17] as const;
const OPISTO: readonly [number, number, number][] = [
  [0, 0.16, 0.03],
  [0.1, 0.172, 0.034],
  [0.45, 0.15, 0.032],
  [0.8, 0.095, 0.024],
  [0.95, 0.055, 0.014],
  [1, 0.0, 0.0],
];
const Z_OPI = [0.175, -0.06] as const;
const anchoEn = (perfil: readonly [number, number, number][], u: number): number => {
  let i = 1;
  while (i < perfil.length - 1 && perfil[i]![0] < u) i++;
  const [u0, a0] = perfil[i - 1]!;
  const [u1, a1] = perfil[i]!;
  return a0 + ((a1 - a0) * (u - u0)) / (u1 - u0 || 1);
};

function limulo(): Pieza[] {
  const P: Pieza[] = [];
  const sec = (perfil: readonly [number, number, number][]) => perfil.map(([u, a, b]) => S(u, a, b, { bajo: BAJO }));
  // The prosoma: the horseshoe, broad and round in front, smooth and domed, its hinge edge straight across behind.
  P.push(tubo("prosoma", "caparazon", [AF("segmento-0", [0, EJE_Y, Z_PRO[0]]), AF("segmento-0", [0, EJE_Y, (Z_PRO[0] + Z_PRO[1]) / 2]), AF("segmento-0", [0, EJE_Y, Z_PRO[1]])], sec(PROSOMA), 24, 18));
  // Its keel down the middle with a small spine, and the two ridges where the compound eyes sit.
  P.push(tubo("quilla", "caparazon", [AF("segmento-0", [0, EJE_Y + 0.036, 0.42]), AF("segmento-0", [0, EJE_Y + 0.048, 0.3]), AF("segmento-0", [0, EJE_Y + 0.045, 0.19])], [S(0, 0, 0), S(0.15, 0.012, 0.01), S(0.85, 0.012, 0.012), S(1, 0, 0)], 8, 6));
  P.push(tubo("espina-quilla", "espinas", [AF("segmento-0", [0, EJE_Y + 0.05, 0.25]), AF("segmento-0", [0, EJE_Y + 0.066, 0.23])], [S(0, 0.006, 0.006), S(1, 0, 0)], 4, 6));
  for (const [s, l] of LADOS) {
    P.push(tubo(`cresta-${l}`, "caparazon", [AF("segmento-0", [s * 0.1, EJE_Y + 0.036, 0.42]), AF("segmento-0", [s * 0.135, EJE_Y + 0.036, 0.33]), AF("segmento-0", [s * 0.15, EJE_Y + 0.028, 0.2])], [S(0, 0, 0), S(0.2, 0.008, 0.006), S(0.8, 0.008, 0.006), S(1, 0, 0)], 8, 6));
    // The lateral compound eyes (~1 000 ommatidia each, where lateral inhibition was found), bean-shaped on the ridges.
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, enHueso(`ojo-${l}`, [s * 0.133, EJE_Y + 0.04, 0.335]), [0.009, 0.006, 0.02]));
    // The median ocelli, a pair of tiny eyes at the front of the keel.
    P.push(esfera(`ocelo-${l}`, "ojo", "segmento-0", enHueso("segmento-0", [s * 0.007, EJE_Y + 0.04, 0.405]), [0.004, 0.003, 0.004]));
    // The genal spines: the prosoma's back corners drawn out backwards beside the opisthosoma.
    P.push(tubo(`genal-${l}`, "espinas", [AF("segmento-0", [s * 0.205, EJE_Y, 0.2]), AF("segmento-0", [s * 0.2, EJE_Y - 0.004, 0.13]), AF("segmento-0", [s * 0.19, EJE_Y - 0.006, 0.08])], [S(0, 0.022, 0.009, { bajo: 0.4 }), S(0.6, 0.012, 0.006), S(1, 0, 0)], 6, 6));
    // The six movable spines on each side of the opisthosoma (each on its joint), and the fixed ones between them.
    for (let i = 0; i < 6; i++) {
      const z = 0.15 - 0.036 * i;
      const a = anchoEn(OPISTO, (Z_OPI[0] - z) / (Z_OPI[0] - Z_OPI[1]));
      P.push(tubo(`espina-${i}-${l}`, "espinas", [AF(`espina-${i}-${l}`, [s * (a - 0.012), EJE_Y - 0.004, z]), AF(`espina-${i}-${l}`, [s * (a + 0.032 - 0.003 * i), EJE_Y - 0.008, z - 0.022])], [S(0, 0.006, 0.004), S(1, 0, 0)], 4, 6));
      if (i < 5) P.push(tubo(`fija-${i}-${l}`, "espinas", [AF("segmento-1", [s * (a - 0.01), EJE_Y - 0.002, z - 0.018]), AF("segmento-1", [s * (a + 0.006), EJE_Y - 0.004, z - 0.026])], [S(0, 0.006, 0.004), S(1, 0, 0)], 3, 6));
    }
    // Underneath: the chelicerae by the mouth, and five pairs of legs folded under the prosoma (the first four with
    // pincers; the fifth, the pushers, with their leaf-like flabellum), hidden from above.
    P.push(tubo(`queli-${l}`, "patas", [AF(`queli-${l}`, [s * 0.015, 0.035, 0.36]), AF(`queli-${l}`, [s * 0.02, 0.03, 0.39])], [S(0, 0.006, 0.006), S(1, 0.003, 0.003)], 4, 6));
    for (let k = 0; k < 5; k++) {
      // Drawn on the prosoma (the coxa's swing in the library's gestures would lift them through the shell).
      const b = "segmento-0";
      const z = 0.36 - 0.035 * k;
      const alto = 0.4 + 0.04 * k;
      P.push(tubo(`pata-${k}-${l}`, "patas", [AF(b, [s * 0.03, 0.038, z]), AF(b, [s * 0.09, 0.05, z - 0.01]), AF(b, [s * (0.135 + 0.008 * k), 0.045, z - 0.02 - 0.012 * k]), AF(b, [s * (0.15 + 0.01 * k), 0.006, z - 0.01 - 0.02 * k * alto])], [S(0, 0.012, 0.011), S(0.35, 0.01, 0.009), S(0.7, 0.008, 0.007), S(1, 0.005, 0.004)], 8, 6));
      const tip: P3 = [s * (0.15 + 0.01 * k), 0.006, z - 0.01 - 0.02 * k * alto];
      if (k < 4) for (const d of [-1, 1]) P.push(tubo(`pinza-${k}-${d < 0 ? 0 : 1}-${l}`, "patas", [AF(b, tip), AF(b, [tip[0] + d * 0.006, tip[1] - 0.004, tip[2] + 0.012])], [S(0, 0.003, 0.003), S(1, 0.0008, 0.0008)], 3, 6));
      else for (const d of [-1.5, 1.5]) P.push(esfera(`flabelo-${d}-${l}`, "patas", b, enHueso(b, [tip[0] + d * 0.004, tip[1] + 0.004, tip[2] - 0.006]), [0.004, 0.002, 0.008]));
    }
    // The book gills: five pairs of overlapping plates under the opisthosoma (each with ~100 leaves), beating as it breathes and swims.
    for (let k = 0; k < 5; k++) {
      const h = `branquia-${k}-${l}`;
      const z = 0.14 - 0.035 * k;
      P.push({ id: `branquia-${k}-${l}`, tipo: "lamina", hueso: h, en: enHueso(h, [0, EJE_Y - 0.012, z]), ejes: [[s, 0, 0], [0, 0, -1]], contorno: [[0, -0.016], [0.09 - 0.01 * k, -0.016], [0.105 - 0.012 * k, 0], [0.09 - 0.01 * k, 0.018], [0, 0.018]], grosor: 0.004, material: "branquia" } satisfies Lamina);
    }
  }
  // The opisthosoma: narrower, hexagonal in outline, hinged to the prosoma (a small gap between them).
  P.push(tubo("opistosoma", "caparazon", [AF("segmento-1", [0, EJE_Y, Z_OPI[0]]), AF("segmento-1", [0, EJE_Y, (Z_OPI[0] + Z_OPI[1]) / 2]), AF("segmento-1", [0, EJE_Y, Z_OPI[1]])], sec(OPISTO), 16, 16));
  // The small spines down its middle.
  for (let i = 0; i < 3; i++) P.push(tubo(`espina-dorsal-${i}`, "espinas", [AF("segmento-1", [0, EJE_Y + 0.03, 0.13 - 0.05 * i]), AF("segmento-1", [0, EJE_Y + 0.044, 0.115 - 0.05 * i])], [S(0, 0.006, 0.006), S(1, 0, 0)], 3, 6));
  // The telson: a long straight spine (it rights itself with it), three-sided in life.
  P.push(tubo("telson", "telson", [AF("telson", [0, EJE_Y - 0.004, Z_OPI[1] + 0.01]), AF("telson", [0, EJE_Y - 0.006, Z_OPI[1] - LARGO_TELSON / 2]), AF("telson", [0, EJE_Y - 0.008, Z_OPI[1] - LARGO_TELSON])], [S(0, 0.02, 0.016), S(0.3, 0.014, 0.013), S(0.7, 0.009, 0.008), S(1, 0, 0)], 14, 6));
  return P;
}

export const ESCULTURA_LIMULO: Escultura = {
  id: "limulus",
  piezas: limulo(),
  materiales: {
    caparazon: { color: 0x6e5634, vientre: 0xa88c5c, rugosidad: 0.45, textura: "queratina" },
    telson: { color: 0x5c4628, rugosidad: 0.45, textura: "queratina" },
    espinas: { color: 0x5a4426, rugosidad: 0.5 },
    patas: { color: 0x7a5a36, rugosidad: 0.55 },
    branquia: { color: 0xb08a68, rugosidad: 0.6, dobleCara: true },
    ojo: { color: 0x2a2620, rugosidad: 0.15, brillo: 0.15 },
  },
  fuentes: [
    `real: el caparazón en herradura, liso y abombado, marrón oliva, en dos piezas con bisagra (prosoma y opistosoma), con espinas en el borde del de atrás; la cola, el telson, una espina larga; dos ojos compuestos laterales; las patas, bajo el caparazón (${W("Atlantic_horseshoe_crab")})`,
    "real: Shuster, Barlow y Brockmann (eds.) 2003, The American Horseshoe Crab, Harvard University Press (anatomía externa: el prosoma con sus espinas genales, la quilla y las crestas de los ojos; el opistosoma con seis espinas móviles por lado; el telson tan largo como el cuerpo; debajo, los quelíceros, cinco pares de patas —cuatro con pinza y las empujadoras con su flabelo— y cinco pares de branquias en libro)",
    `real: diez ojos; los dos compuestos laterales y dos ocelos en la quilla (Battelle 2006, «The eyes of Limulus polyphemus», Arthropod Structure & Development 35: 261–274); los jóvenes nadan boca arriba (${W("Atlantic_horseshoe_crab")})`,
  ],
};
