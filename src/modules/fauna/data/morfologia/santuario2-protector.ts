import { DIAS, esqueletoPulpo, proporciones, BRAZOS } from "./pulpo";
import { R, apendice, med } from "./santuario2";
import { LADO, dato, real, supuesto, type Hueso, type Morfologia } from "./tipos";

/**
 * EL KRAKEN, PROTECTOR DEL SANTUARIO 2 (D129, D130, T101; docs/design/emblemas-y-protectores.md): la criatura de las
 * sagas (ficción) con el cuerpo real del CALAMAR COLOSAL (Mesonychoteuthis hamiltoni), hecho del esqueleto del pulpo
 * como el calamar vampiro: el manto largo (en ML, el largo del manto), ocho brazos cortos (~1 m de 2,5 m de manto) con
 * ganchos en lugar de solo ventosas, los dos tentáculos más largos con su maza y sus ganchos, los ojos más grandes del
 * reino animal (27 cm: ~0,11 ML) y las aletas grandes de la punta del manto. Su tamaño en la nave: aerial-sanctuary/
 * data/emblema-s2.ts (a la escala de la cuna del emblema).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
type Add = (h: Hueso) => void;

const COLOSAL = { ...proporciones(DIAS.adulto), brazo: 0.42, grosor: 0.07, membrana: 0, ojo: 0.11, ventosas: 8, cabeza: 0.42, manto: 0.46 };
function esqueletoKraken(): Hueso[] {
  const hs = esqueletoPulpo(COLOSAL);
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  for (const s of [-1, 1] as const) {
    // Las aletas de la punta del manto, grandes y redondeadas.
    add({ id: `aleta-${LADO(s)}`, padre: "manto", rol: "membrana", lado: s, en: [s * COLOSAL.manto * 0.42, 0.86, 0], reposo: [0, 0, s * -0.15], centro: [s * 0.16, 0, 0], tam: [0.34, 0.03, 0.3], color: "aleta", rango: R([0, 0, -0.6], [0, 0, 0.6]) });
    // Los dos tentáculos, más largos que los brazos, con su maza al final.
    const fin = apendice(add, `tentaculo-${LADO(s)}`, "cabeza", "tentaculo", s, 5, [s * 0.05, 0.02, 0.12], [0.35, s * 0.15, 0], 6, 0.85, 0.04, "piel", 0.04, 0.4);
    add({ id: `maza-${LADO(s)}`, padre: fin, rol: "tentaculo", lado: s, en: [0, -0.14, 0], reposo: [0, 0, 0], centro: [0, -0.06, 0], tam: [0.07, 0.16, 0.05], color: "piel" });
    for (let j = 0; j < 4; j++) add({ id: `gancho-maza-${LADO(s)}-${j}`, padre: `maza-${LADO(s)}`, rol: "adorno", lado: s, en: [0, -0.02 - 0.03 * j, 0.03], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.02, 0.02, 0.03], color: "gancho", blando: false });
  }
  // Los ganchos de los brazos (giratorios o de tres puntas), en la mitad de cada brazo.
  for (const b of BRAZOS) for (const j of [3, 4, 5]) add({ id: `gancho-${b.id.slice(6)}-${j}`, padre: `${b.id}-${j}`, rol: "adorno", lado: b.lado, en: [0, -0.03, 0.02], reposo: [0, 0, 0], centro: [0, -0.01, 0], tam: [0.018, 0.03, 0.018], color: "gancho", blando: false });
  return hs;
}

export const KRAKEN: Morfologia = {
  id: "kraken",
  nombre: "Kraken (protector del santuario 2; el cuerpo del calamar colosal)",
  latin: "Mesonychoteuthis hamiltoni",
  santuario: 2,
  donde: "el agua de la nave (protector: guarda la cuna del emblema)",
  plan: "cefalopodo",
  largo: dato(2.5, real(`${W("Colossal_squid")}: el manto del ejemplar de 2007, 2,5 m (~4,2 m en total)`)),
  esqueleto: esqueletoKraken(),
  paleta: { piel: 0xb8402e, ventosa: 0xe8c0b0, membrana: 0x8a2a20, ojo: 0x8ab8d8, pupila: 0x0a0a10, pico: 0x2a1a10, aleta: 0xa8382a, gancho: 0xe8e0c8 },
  movimiento: {
    gestos: ["nadar", "andar", "comer", "alerta", "calma"],
    pasoHz: dato(0.3, supuesto("nuestro: despacio, como un cazador al acecho de metabolismo lento")),
    marcha: dato("nada despacio con las aletas y a chorro por el sifón; un cazador al acecho de metabolismo muy lento, entre 200 y 4 000 m en el océano Austral", real(`${W("Colossal_squid")}; Rosa y Seibel 2010, Journal of the Marine Biological Association of the UK 90: 1375–1378`)),
    come: dato("caza peces como la merluza negra (Dissostichus) y otros calamares con los ganchos de los brazos y los tentáculos, y los corta con el pico", real(W("Colossal_squid"))),
  },
  medidas: [
    med("el invertebrado más pesado conocido: 495 kg el ejemplar de 2007 (estimas de 600–700 kg por los picos)", real(W("Colossal_squid"))),
    med("los ojos más grandes de los animales documentados: 27–30 cm de diámetro, hasta 40 cm", real(W("Colossal_squid"))),
    med("ganchos en los brazos y los tentáculos, giratorios o de tres puntas: el único de su familia con ellos", real(W("Colossal_squid"))),
    med("el kraken, el monstruo marino de las sagas nórdicas, es ficción: aquí, con el cuerpo del calamar colosal", real(W("Kraken"))),
  ],
};
