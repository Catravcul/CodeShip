import { BRAZOS_KRAKEN, FORMA_KRAKEN, FUENTES_KRAKEN, LEYENDA_KRAKEN, PIEZAS_BRAZO, TALLA_KRAKEN, anguloBrazo, baseBrazo, grosorPieza } from "@modules/aerial-sanctuary/domain/kraken";
import { APENDICE, R, med } from "./santuario2";
import { dato, real, supuesto, type Hueso, type Morfologia, type V3 } from "./tipos";

/**
 * EL KRAKEN, PROTECTOR DEL SANTUARIO 2 (D133, D134, T103; docs/design/emblemas-y-protectores.md): el monstruo de la
 * leyenda noruega tal como lo escribió Pontoppidan (1752–53; «The Natural History of Norway», 1755), ficción: no es el
 * calamar colosal ni un pulpo. Lo que lo distingue a la primera:
 * - el LOMO, una isla: un óvalo ancho y bajo (0,4 de ancho; «milla y media de contorno»), gris verdoso como la roca, con
 *   peñas, percebes y matas de algas encima, y unos picachos de roca: «primero se ven unas puntas o cuernos…»;
 * - DIEZ BRAZOS (el pulpo maestro tiene ocho) que nacen en un anillo bajo el vientre, abiertos alrededor como una falda y
 *   con las puntas alzadas como mástiles, con dos huecos anchos a los lados;
 * - la CABEZA, apenas un bulto en la punta del lomo, con dos ojos enormes y amarillos de pupila en raya; el pico y el
 *   sifón, debajo.
 * Plan «segmentado» (gestos-s2.ts: los brazos son tentáculos que se mecen). En L, el largo del lomo; sus medidas, de la
 * regla de su tamaño (aerial-sanctuary/domain/kraken.ts `FORMA_KRAKEN`: a la par con la anaconda del 1). En la nave sus
 * brazos se tienden por la pared (src/s2-emblema.ts).
 */
type Add = (h: Hueso) => void;
const F = FORMA_KRAKEN;
/** La altura del lomo en (x, z) (en L): un elipsoide de semiejes ancho/2, alto/2 y 1/2. */
const sobreLomo = (x: number, z: number): number => (F.alto / 2) * Math.sqrt(Math.max(0, 1 - (x / (F.ancho / 2)) ** 2 - (z / 0.5) ** 2));
/** Lo que sus brazos se doblan hacia arriba de pieza en pieza (rad; nuestro: las puntas alzadas, «como mástiles»). */
const RIZO = 0.065;
/** Lo que caen sus brazos desde el horizonte en su raíz (rad; nuestro). */
const CAIDA = 0.35;

function esqueletoKraken(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  // El lomo: la isla.
  add({ id: "lomo", padre: null, rol: "manto", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [F.ancho, F.alto, 1], color: "lomo" });
  add({ id: "vientre", padre: "lomo", rol: "adorno", lado: 0, en: [0, -0.3 * F.alto, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [F.ancho * 0.8, F.alto * 0.5, 0.8], color: "vientre" });
  // Peñas, percebes y algas sobre el lomo (nuestro: repartidos en espiral de girasol, sin cubrir la cabeza).
  for (let i = 0; i < 46; i++) {
    const u = Math.sqrt((i + 0.5) / 46) * 0.86;
    const a = i * 2.399963;
    const x = Math.cos(a) * u * (F.ancho / 2);
    const z = Math.sin(a) * u * 0.5 - 0.04;
    if (z > 0.36) continue;
    const y = sobreLomo(x, z);
    const tipo = i % 5;
    if (tipo === 0) add({ id: `pico-roca-${i}`, padre: "lomo", rol: "adorno", lado: 0, en: [x, y, z], reposo: [0.15 * Math.sin(i), a, 0.12 * Math.cos(i)], centro: [0, 0.035, 0], tam: [0.035, 0.09, 0.03], color: "roca", blando: false });
    else if (tipo === 1) add({ id: `alga-${i}`, padre: "lomo", rol: "adorno", lado: 0, en: [x, y, z], reposo: [0.25 * Math.sin(a), 0, 0.25 * Math.cos(a)], centro: [0, 0.03, 0], tam: [0.012, 0.07, 0.012], color: "alga" });
    else if (tipo === 2) add({ id: `percebes-${i}`, padre: "lomo", rol: "adorno", lado: 0, en: [x, y, z], reposo: [0, a, 0], centro: [0, 0.004, 0], tam: [0.05, 0.016, 0.04], color: "percebe" });
    else add({ id: `pena-${i}`, padre: "lomo", rol: "adorno", lado: 0, en: [x, y - 0.006, z], reposo: [0.2 * Math.cos(i), a, 0.15 * Math.sin(i)], centro: [0, 0.008, 0], tam: [0.07, 0.03, 0.055], color: tipo === 3 ? "roca" : "roca-clara", blando: false });
  }
  // La cabeza: un bulto en la punta (+z) del lomo, con los ojos a los lados; debajo, el sifón y el pico.
  add({ id: "cabeza", padre: "lomo", rol: "craneo", lado: 0, en: [0, 0.01, 0.43], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [F.ancho * 0.55, F.alto * 0.9, 0.17], color: "lomo" });
  for (const s of [-1, 1] as const) {
    const lado = s < 0 ? "izq" : "der";
    add({ id: `ojo-${lado}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * F.ancho * 0.255, 0.012, 0.02], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.035, 0.075, 0.075], color: "ojo" });
    add({ id: `pupila-${lado}`, padre: `ojo-${lado}`, rol: "pupila", lado: s, en: [s * 0.016, 0, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.01, 0.014, 0.05], color: "pupila" });
    add({ id: `ceja-${lado}`, padre: "cabeza", rol: "adorno", lado: s, en: [s * F.ancho * 0.24, 0.05, 0.02], reposo: [0, 0, s * 0.3], centro: [0, 0, 0], tam: [0.03, 0.02, 0.09], color: "roca", blando: false });
  }
  add({ id: "sifon", padre: "cabeza", rol: "sifon", lado: 0, en: [0, -0.045, 0.06], reposo: [0.5, 0, 0], centro: [0, 0, 0.02], tam: [0.04, 0.035, 0.07], color: "vientre" });
  add({ id: "pico", padre: "vientre", rol: "mandibula", lado: 0, en: [0, -0.04, 0], reposo: [0, 0, 0], centro: [0, -0.01, 0], tam: [0.06, 0.04, 0.06], color: "pico", blando: false, rango: R([-0.6, 0, 0], [0.6, 0, 0]) });
  // Los diez brazos, desde su anillo bajo el vientre (domain/kraken.ts `baseBrazo`), abiertos hacia fuera.
  const l = F.brazo / PIEZAS_BRAZO;
  for (let k = 0; k < BRAZOS_KRAKEN; k++) {
    const g = anguloBrazo(k);
    // La pieza cuelga hacia su −y: Rz la tumba hacia +x y Ry la lleva a su rumbo (−sen g, cos g).
    const psi = -(g + Math.PI / 2);
    const lado: -1 | 0 | 1 = Math.sin(g) > 1e-6 ? -1 : Math.sin(g) < -1e-6 ? 1 : 0;
    let padre = "lomo";
    for (let i = 0; i < PIEZAS_BRAZO; i++) {
      const id = `brazo-${k}-${i}`;
      const gi = grosorPieza(i);
      add({ id, padre, rol: "tentaculo", lado, indice: k, en: i === 0 ? (baseBrazo(k) as V3) : [0, -l, 0], reposo: i === 0 ? [0, psi, Math.PI / 2 - CAIDA] : [0, 0, RIZO], centro: [0, -l / 2, 0], tam: [gi, l * 1.6, gi * 0.85], color: "piel", rango: APENDICE });
      // Las ventosas, pálidas, en la cara de abajo de las piezas pares.
      if (i % 3 === 1 && i < PIEZAS_BRAZO - 2) add({ id: `ventosa-${k}-${i}`, padre: id, rol: "ventosa", lado, en: [-gi * 0.42, -l * 0.5, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [gi * 0.25, gi * 0.6, gi * 0.6], color: "ventosa" });
      padre = id;
    }
  }
  return hs;
}

const T = TALLA_KRAKEN;
const m = (x: number): string => Math.round(x).toLocaleString("es-ES");

export const KRAKEN: Morfologia = {
  id: "kraken",
  nombre: "Kraken (protector del santuario 2; el de la leyenda)",
  latin: "Kraken (leyenda noruega; Pontoppidan 1752–53)",
  santuario: 2,
  donde: "la mitad de arriba de la nave del 2, bajo la compuerta de arriba (protector: guarda la salida de la cuna del emblema)",
  plan: "segmentado",
  largo: dato(T.lomo.largo, real(`${FUENTES_KRAKEN.pontoppidan}: su lomo, «about an English mile and a half in circumference» (2 414 m de contorno; aquí un óvalo de ${m(T.lomo.largo)} × ${m(T.lomo.ancho)} m, 0,4 de ancho: nuestro); ficción`)),
  esqueleto: esqueletoKraken(),
  paleta: { lomo: 0x6e7a60, vientre: 0xc08a70, roca: 0x45484a, "roca-clara": 0x7a7a72, percebe: 0xe0dccb, alga: 0x2f6a34, ojo: 0xf0c030, pupila: 0x0a0a0a, pico: 0x2a1a10, piel: 0xb4503a, ventosa: 0xf0d2bc },
  movimiento: {
    gestos: ["nadar", "comer", "alerta", "calma", "andar"],
    pasoHz: dato(0.15, supuesto("nuestro: despacio, como algo del tamaño de una isla")),
    marcha: dato(`sube despacio desde el fondo hasta que su lomo asoma como una isla y sus brazos se alzan como mástiles; luego se hunde despacio, y ${LEYENDA_KRAKEN.remolino.replace(/^al hundirse despacio /, "")}`, real(`${FUENTES_KRAKEN.pontoppidan}; ${FUENTES_KRAKEN.britannica}`)),
    come: dato(LEYENDA_KRAKEN.come, real(`${FUENTES_KRAKEN.pontoppidan}; ${FUENTES_KRAKEN.britannica}`)),
  },
  medidas: [
    med(`el lomo, «milla y media inglesa de contorno» (el menor de los tamaños que le contaron): ${m(T.lomo.largo)} m de largo`, real(FUENTES_KRAKEN.pontoppidan)),
    med("los brazos salen del agua como cuernos que engordan al subir, tan altos y gruesos como los mástiles de un barco mediano", real(FUENTES_KRAKEN.britannica)),
    med(LEYENDA_KRAKEN.bajio, real(FUENTES_KRAKEN.britannica)),
    med(`su tamaño en el juego, a la par con la anaconda del 1 (D134): ${m(T.total)} m de lomo y brazo, brazos de ${m(T.brazo.largo)} m y ${m(T.brazo.grosor)} m de grueso en su raíz (nuestro)`, supuesto("nuestro: aerial-sanctuary/domain/kraken.ts tallaKraken")),
    med("antes que él, la hafgufa del «Espejo del rey» (Konungs skuggsjá, c. 1250), el mayor monstruo del mar, que se toma por islas; Linneo lo puso como Microcosmus (1735)", real(FUENTES_KRAKEN.wiki)),
  ],
};
