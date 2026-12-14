import { ARMADURA_KRAKEN, BRAZOS_KRAKEN, BRAZO_PULPO_REAL, CABEZA_KRAKEN, FORMA_KRAKEN, FUENTES_KRAKEN, LEYENDA_KRAKEN, MENTE_PULPO, TALLA_KRAKEN } from "@modules/aerial-sanctuary/domain/kraken";
import { APENDICE, R, med } from "./santuario2";
import { dato, real, supuesto, type Hueso, type Morfologia, type V3 } from "./tipos";

/**
 * EL KRAKEN, PROTECTOR DEL SANTUARIO 2: UN PULPO GIGANTE DE CABEZA ENORME (D150, D151, T115; antes D133–D134, T103;
 * docs/design/emblemas-y-protectores.md). Berón, 2026-12-14: «el kraken debe comportarse como un pulpo, tener muchos
 * tentáculos y una cabeza gigante porque resaltará sobre todo por su enorme intelecto» (su imagen: un pulpo colosal gris
 * azulado de piel rugosa y ojos ámbar que brillan, docs/design/referencias/kraken-pulpo.webp). Ficción sobre el pulpo real
 * (los mismos ejes que pulpo.ts: la boca en el origen, +y hacia el manto, +z delante). Lo que lo distingue del pulpo
 * maestro (ocho brazos, rojizo, de 2 a 60 m):
 * - el MANTO, enorme y abombado (el doble que el de un pulpo para sus brazos), gris azulado, rugoso de papilas y manchado;
 * - la CABEZA ancha con dos OJOS ÁMBAR grandes de pupila en raya;
 * - CATORCE BRAZOS largos (el maestro tiene ocho) con dos filas de ventosas azuladas, que caen y enroscan la punta hacia
 *   sus ventosas;
 * - el sifón y el pico, debajo.
 * Plan «segmentado» (gestos-s2.ts: sus brazos son tentáculos que se mecen). En L, el largo del manto; sus medidas, de la
 * regla de su tamaño (aerial-sanctuary/domain/kraken.ts `FORMA_KRAKEN`: a la par con la anaconda del 1). En la nave se
 * dibuja con sus brazos agarrados a la cúpula (src/s2-kraken.ts). Su armadura (fase 2, D151) espera apagada.
 */
type Add = (h: Hueso) => void;
const F = FORMA_KRAKEN;
/** Las piezas de cada brazo en la librería (en la nave son más, domain/kraken.ts `PIEZAS_BRAZO`). */
const PIEZAS = 12;
/** Lo que caen sus brazos bajo el horizonte en su raíz y lo que enroscan la punta hacia las ventosas (rad; nuestro). */
const CAIDA = 0.3;
const rizo = (i: number): number => -(0.03 + 0.5 * (i / (PIEZAS - 1)) ** 3);
/** Su acimut (desde +z hacia −x), repartidos alrededor (nuestro). */
const angulo = (k: number): number => ((k + 0.5) * 2 * Math.PI) / BRAZOS_KRAKEN;

function esqueletoKraken(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  const C = F.cabeza;
  // La cabeza: de la boca hacia arriba, ancha.
  add({ id: "cabeza", padre: null, rol: "cabeza", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, C.largo * 0.75, 0], tam: [C.ancho, C.largo * 1.6, C.hondo], color: "piel", rango: R([-0.4, -0.4, -0.4], [0.4, 0.4, 0.4]) });
  // El manto: el saco enorme encima, algo echado hacia atrás (como el del pulpo en reposo).
  add({ id: "manto", padre: "cabeza", rol: "manto", lado: 0, en: [0, C.largo * 1.2, -0.04], reposo: [-0.3, 0, 0], centro: [0, 0.5, 0], tam: [F.manto.ancho, 1, F.manto.hondo], color: "piel", rango: R([-0.4, -0.2, -0.2], [0.8, 0.2, 0.2]) });
  // Su piel rugosa: papilas y manchas oscuras repartidas por el manto (espiral de girasol; nuestro).
  for (let i = 0; i < 60; i++) {
    const u = (i + 0.5) / 60;
    const b = 1 - 2 * u;
    const a = i * 2.399963;
    const c = Math.sqrt(1 - b * b);
    const p: V3 = [Math.cos(a) * c * (F.manto.ancho / 2), 0.5 + b * 0.5, Math.sin(a) * c * (F.manto.hondo / 2)];
    const mancha = i % 3 === 0;
    add({ id: `${mancha ? "mancha" : "papila"}-${i}`, padre: "manto", rol: "adorno", lado: 0, en: p, reposo: [0, a, 0], centro: [0, 0, 0], tam: mancha ? [0.16, 0.1, 0.16] : [0.05, 0.05, 0.05], color: mancha ? "piel-osc" : "papila" });
  }
  for (const s of [-1, 1] as const) {
    const lado = s < 0 ? "izq" : "der";
    add({ id: `ojo-${lado}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * C.ancho * 0.44, C.largo * 1.05, C.hondo * 0.18], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [F.ojo * 0.8, F.ojo, F.ojo], color: "ojo" });
    // La pupila del pulpo, una raya horizontal.
    add({ id: `pupila-${lado}`, padre: `ojo-${lado}`, rol: "pupila", lado: s, en: [s * F.ojo * 0.36, 0, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [F.ojo * 0.1, F.ojo * 0.16, F.ojo * 0.62], color: "pupila", blando: false });
    // El párpado de piel sobre el ojo (rugoso).
    add({ id: `parpado-${lado}`, padre: "cabeza", rol: "adorno", lado: s, en: [s * C.ancho * 0.42, C.largo * 1.05 + F.ojo * 0.45, C.hondo * 0.15], reposo: [0, 0, s * 0.25], centro: [0, 0, 0], tam: [F.ojo * 0.9, F.ojo * 0.3, F.ojo * 1.05], color: "papila" });
  }
  add({ id: "sifon", padre: "cabeza", rol: "sifon", lado: 0, en: [0, C.largo * 0.8, C.hondo * 0.42], reposo: [0.5, 0, 0], centro: [0, 0, 0.04], tam: [0.08, 0.08, 0.14], color: "piel", rango: R([-0.8, -0.8, 0], [0.8, 0.8, 0]) });
  add({ id: "pico", padre: "cabeza", rol: "mandibula", lado: 0, en: [0, 0.02, 0], reposo: [0, 0, 0], centro: [0, -0.01, 0], tam: [0.07, 0.06, 0.07], color: "pico", blando: false, rango: R([-0.6, 0, 0], [0.6, 0, 0]) });
  // Los catorce brazos, desde la boca, abiertos alrededor; caen y enroscan la punta.
  const l = F.brazo / PIEZAS;
  const raiz = C.ancho * 0.3;
  for (let k = 0; k < BRAZOS_KRAKEN; k++) {
    const g = angulo(k);
    // La pieza cuelga hacia su −y: Rz la tumba hacia +x y Ry la lleva a su rumbo (−sen g, cos g).
    const psi = -(g + Math.PI / 2);
    const lado: -1 | 0 | 1 = Math.sin(g) > 1e-6 ? -1 : Math.sin(g) < -1e-6 ? 1 : 0;
    let padre = "cabeza";
    for (let i = 0; i < PIEZAS; i++) {
      const id = `brazo-${k}-${i}`;
      const gi = F.grosor * (1 - (0.85 * i) / (PIEZAS - 1));
      add({ id, padre, rol: "tentaculo", lado, indice: k, en: i === 0 ? [-Math.sin(g) * raiz, 0.05, Math.cos(g) * raiz] : [0, -l, 0], reposo: i === 0 ? [0, psi, Math.PI / 2 - CAIDA] : [0, 0, rizo(i)], centro: [0, -l / 2, 0], tam: [gi, l * 1.35, gi * 0.9], color: "piel", rango: APENDICE });
      // Dos filas de ventosas por su cara de abajo (su −x local).
      for (const f of [-1, 1] as const) add({ id: `ventosa-${k}-${i}-${f > 0 ? "a" : "b"}`, padre: id, rol: "ventosa", lado, en: [-gi * 0.4, -l * (f > 0 ? 0.3 : 0.75), f * gi * 0.22], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [gi * 0.2, gi * 0.42, gi * 0.42], color: "ventosa" });
      padre = id;
    }
  }
  return hs;
}

const T = TALLA_KRAKEN;
const m = (x: number): string => Math.round(x).toLocaleString("es-ES");

export const KRAKEN: Morfologia = {
  id: "kraken",
  nombre: "Kraken (protector del santuario 2; un pulpo gigante)",
  latin: "Kraken (ficción sobre Octopus vulgaris; la leyenda noruega, Pontoppidan 1752–53)",
  santuario: 2,
  donde: "agarrado a la cúpula de la nave del 2, alrededor de la compuerta de arriba (protector: guarda la salida de la cuna del emblema)",
  plan: "segmentado",
  largo: dato(T.manto.largo, supuesto(`nuestro: su manto, ${CABEZA_KRAKEN} veces el de un pulpo para sus brazos (brazos de ${BRAZO_PULPO_REAL / CABEZA_KRAKEN} mantos en vez de ${BRAZO_PULPO_REAL}, ${FUENTES_KRAKEN.fao}); ficción`)),
  esqueleto: esqueletoKraken(),
  paleta: { piel: 0x5e6f7c, "piel-osc": 0x3f4c57, papila: 0x71828e, ventosa: 0x9cb3c4, ojo: 0xe8901c, pupila: 0x140a04, pico: 0x2a1a10 },
  movimiento: {
    gestos: ["nadar", "comer", "alerta", "calma", "andar"],
    pasoHz: dato(0.15, supuesto("nuestro: despacio, como algo de 3,6 km")),
    marcha: dato("repta con los brazos agarrándose con las ventosas y, para ir deprisa, se impulsa con el chorro del sifón; cada brazo tantea por su cuenta", real(`${FUENTES_KRAKEN.wells}; ${FUENTES_KRAKEN.hochner}`)),
    come: dato("tantea las grietas con las puntas de los brazos, atrapa con las ventosas y lleva la presa al pico", real(FUENTES_KRAKEN.hochner)),
  },
  medidas: [
    med(`su manto, ${m(T.manto.largo)} m de largo, ${m(T.manto.ancho)} de ancho; su cabeza, ${m(T.cabeza.ancho)} m de ancho, con ojos de ${m(T.ojo)} m; ${BRAZOS_KRAKEN} brazos de ${m(T.brazo.largo)} m y ${m(T.brazo.grosor)} m de grueso en su raíz: ${m(T.total)} m de punta a punta, a la par con la anaconda del 1 (D134)`, supuesto("nuestro: aerial-sanctuary/domain/kraken.ts tallaKraken")),
    med(`el pulpo real tiene ~${Math.round(MENTE_PULPO.neuronas / 1e6)} millones de neuronas, dos tercios en los brazos, y ${MENTE_PULPO.cerebro}: por eso su cabeza enorme`, real(`${FUENTES_KRAKEN.hochner}; ${FUENTES_KRAKEN.cerebro}`)),
    med(`${MENTE_PULPO.aprende}; ${MENTE_PULPO.herramientas}`, real(`${FUENTES_KRAKEN.fiorito}; ${FUENTES_KRAKEN.finn}`)),
    med("cambia de color y de textura en una fracción de segundo (cromatóforos y papilas de la piel)", real(FUENTES_KRAKEN.hanlon)),
    med(`su historia, la de la leyenda: ${LEYENDA_KRAKEN.bajio}; ${LEYENDA_KRAKEN.remolino}`, real(LEYENDA_KRAKEN.source)),
    med(`fase 2 (D151, apagada: ${ARMADURA_KRAKEN.activa ? "encendida" : "aún no se dibuja"}): placas de armadura sobre el manto, ${ARMADURA_KRAKEN.filas} filas de ${ARMADURA_KRAKEN.porFila}`, supuesto("nuestro: domain/kraken.ts placasArmadura")),
  ],
};
