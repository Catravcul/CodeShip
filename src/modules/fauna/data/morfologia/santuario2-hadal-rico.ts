import { R, apendice, med, tronco } from "./santuario2";
import { ANDA, BOCA, CABEZA, NADA, blando, crustaceo, ficha, pez, pieza } from "./santuario2-mas";
import { conducta, type Especie } from "./conductas-s2-mas";
import type { Conducta } from "./conductas";
import { LADO, dato, real, supuesto, type Hueso, type Morfologia } from "./tipos";

/**
 * K10 (Berón 2026-12-16: «¿hay suficiente fauna en el fondo marino?… al ser un fondo marino cuidado por los miembros del
 * santuario imagino que podría tener más riqueza de flora y fauna de lo normal»): LA FAUNA NUEVA DEL FONDO DE LA FOSA DE
 * LAS SANDWICH DEL SUR, en la librería de morfología (reglas.md §1.8: su figura y sus cinco conductas con fuente;
 * aerial-sanctuary/data/fondo-hadal.ts). Las que nadan o andan (entran en la cadena): el anfípodo Bathycallisoma (visto
 * en esta fosa), la ofiura hadal (vista en esta fosa), la holoturia nadadora Enypniastes, el poliqueto de escamas
 * Macellicephala y el pez cusk Bassozetus. Las fijas, el «bosque» del fondo (sobre el sedimento o en la roca): la
 * esponja de vidrio Hyalonema, el crinoideo Bathycrinus, la pluma de mar Umbellula, el coral negro Bathypathes y el coral
 * bambú Keratoisis. Las que no se vieron en esta fosa son de su profundidad o de su región (el océano Austral): licencia
 * (el fondo cuidado, «nuestro», es más rico que el natural).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const JAM = "Jamieson et al. 2021, Deep-Sea Research II 194: 104987 (fosa de las Sandwich del Sur)";
const JAM15 = "Jamieson 2015, The Hadal Zone: Life in the Deepest Oceans (Cambridge University Press)";
const JOHNSEN = "Johnsen et al. 2012, Journal of Experimental Biology 215: 3335–3343 (casi todos los corales blandos y plumas de mar del fondo dan luz azul verdosa al tocarlos)";
const LADOS = [-1, 1] as const;
const hadal = (m: Morfologia): Morfologia => ({ ...m, donde: "el fondo de la fosa de las Sandwich del Sur (fauna hadal)" });

// ═════════════════════════════════════ LAS QUE NADAN O ANDAN ═════════════════════════════════════

/** ANFÍPODO BATHYCALLISOMA: pequeño, blanco rosado, ojos como manchas; en enjambre a la carroña. */
function esqueletoBathycallisoma(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = crustaceo(add, { ancho: 0.17, alto: 0.25, abdomen: 6, patas: 7, pata: 0.27, antena: 0.3 });
  for (const s of LADOS) add(pieza(`ojo-${LADO(s)}`, segs[0]!, "ojo", s, [s * 0.075, 0.07, 0.06], [0, 0, 0], [0.02, 0.06, 0.04], "ojo"));
  return hs;
}
export const BATHYCALLISOMA = hadal(ficha({
  id: "bathycallisoma-schellenbergi", nombre: "Anfípodo Bathycallisoma", latin: "Bathycallisoma schellenbergi", maestro: false,
  largo: dato(0.025, real(`${JAM} (la especie, en esta fosa); el largo, ~2,5 cm, supuesto de su familia (Scopelocheiridae)`)),
  esqueleto: esqueletoBathycallisoma(),
  paleta: { caparazon: 0xf0dcd4, patas: 0xe8ccc0, ojo: 0xc89070 },
  gestos: NADA, pasoHz: 1.5,
  marcha: dato("nada a ras del fondo con sus pleópodos, deprisa, hacia el olor de la carroña", real(JAM)),
  come: dato("carroña que cae de arriba: peces y calamares muertos", real(JAM)),
  medidas: [
    med("uno de los cuatro anfípodos carroñeros que filmó Five Deeps en esta fosa", real(JAM)),
    med("vive en las fosas del mundo entero, del Atlántico al Pacífico, de ~4 000 a 8 000 m", real(JAM15)),
    med("un crustáceo con el cuerpo aplastado de lado", real(W("Amphipoda"))),
    med("llega a la carroña después de Hirondellea y se queda con los restos", supuesto("nuestro, de lo que cuentan las cámaras con cebo (Jamieson 2015)")),
  ],
}));

/** OFIURA HADAL: un disco pequeño y cinco brazos largos y finos que reman sobre el sedimento. */
function esqueletoOfiura(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  add({ id: "disco", padre: null, rol: "segmento", lado: 0, en: [0, 0.03, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.16, 0.04, 0.16], color: "piel", rango: R([-0.15, -0.3, -0.15], [0.15, 0.3, 0.15]) });
  add(pieza("cabeza", "disco", "cabeza", 0, [0, 0.02, 0], [0, 0.01, 0], [0.09, 0.025, 0.09], "piel", { rango: CABEZA }));
  add(pieza("boca", "disco", "mandibula", 0, [0, -0.02, 0], [0, -0.01, 0], [0.05, 0.015, 0.05], "boca", { rango: BOCA }));
  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `brazo-${k}`, "disco", "falsa-pata", s, k, [Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07], [(Math.PI / 2) * Math.cos(a), 0, (-Math.PI / 2) * Math.sin(a)], 5, 0.42, 0.035, "brazo", 0.05, 0.7);
  }
  return hs;
}
export const OFIURA = hadal(ficha({
  id: "ofiura-hadal", nombre: "Ofiura hadal", latin: "Ophiuroidea (Ophiuridae)", maestro: false,
  largo: dato(0.12, real(`${JAM} (ofiuras en las cuencas del eje de esta fosa); el tamaño, ~12 cm de brazo a brazo, supuesto (${W("Brittle_star")})`)),
  esqueleto: esqueletoOfiura(),
  paleta: { piel: 0xd8c8b8, brazo: 0xc8b4a0, boca: 0x8a6a5a },
  gestos: ANDA, pasoHz: 0.6,
  marcha: dato("rema sobre el sedimento con dos brazos delante y tres detrás, más deprisa que una estrella de mar", real(W("Brittle_star"))),
  come: dato("recoge del sedimento la nieve marina y restos con los brazos, y carroña si la encuentra", real(W("Brittle_star"))),
  medidas: [
    med("las ofiuras viven desde la orilla hasta más de 8 000 m", real(W("Brittle_star"))),
    med("en esta fosa, Five Deeps las vio en las cuencas del eje", real(JAM)),
    med("muchas ofiuras dan luz verde o azul cuando las tocan", real("Mallefet et al. 2004; Wikipedia, https://en.wikipedia.org/wiki/Brittle_star")),
    med("que la hadal dé luz, licencia nuestra: no se ha medido", supuesto("nuestro (licencia del fondo cuidado)")),
  ],
}));

/** HOLOTURIA NADADORA ENYPNIASTES: rosa rojiza y transparente, con un velo delante y otro detrás con los que nada. */
function esqueletoEnypniastes(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 4, 0.8, (u) => 0.3 - 0.06 * u, (u) => 0.26 - 0.06 * u, "piel", [0, 0.3, 0.42]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.04], [0.24, 0.2, 0.08], "piel", { rango: CABEZA }));
  add(pieza("boca", "cabeza", "mandibula", 0, [0, -0.1, 0.06], [0, -0.01, 0.01], [0.1, 0.03, 0.05], "boca", { rango: BOCA }));
  for (let k = 0; k < 8; k++) add(pieza(`tentaculo-oral-${k}`, "boca", "adorno", 0, [Math.sin((k / 8) * 2 * Math.PI) * 0.045, -0.02, 0.02], [0, -0.02, 0], [0.02, 0.04, 0.02], "luz"));
  // El velo de delante (una capucha que rema) y el de detrás (la cola).
  add(pieza("velo", segs[0]!, "membrana", 0, [0, 0.12, 0.02], [0, 0.04, 0.08], [0.36, 0.02, 0.2], "velo", { translucido: true, rango: R([-0.6, 0, 0], [0.6, 0, 0]) }));
  add(pieza("aleta-caudal", segs.at(-1)!, "aleta-caudal", 0, [0, 0, -0.2], [0, 0, -0.06], [0.28, 0.02, 0.14], "velo", { translucido: true, rango: R([-0.5, 0, 0], [0.5, 0, 0]) }));
  for (const s of LADOS) for (let k = 0; k < 3; k++) add(pieza(`pie-${k}-${LADO(s)}`, segs[k + 1]!, "adorno", s, [s * 0.13, -0.11, 0], [0, -0.02, 0], [0.03, 0.04, 0.03], "piel"));
  return hs;
}
export const ENYPNIASTES = hadal(ficha({
  id: "enypniastes", nombre: "Enypniastes (holoturia nadadora)", latin: "Enypniastes eximia", maestro: false,
  largo: dato(0.25, real(`${W("Enypniastes")} (hasta ~25 cm; filmada en el océano Austral, frente a la Antártida Oriental, por la Australian Antarctic Division, 2018)`)),
  esqueleto: esqueletoEnypniastes(),
  paleta: { piel: 0xd8586a, velo: 0xe88a98, boca: 0x8a2a3a, luz: 0x60e0ff },
  gestos: ANDA, pasoHz: 0.4,
  marcha: dato("nada despacio a uno o dos metros del fondo remando con su velo, y se posa a comer", real(W("Enypniastes"))),
  come: dato("se posa, traga la capa de arriba del sedimento con la nieve marina y vuelve a nadar", real(W("Enypniastes"))),
  medidas: [
    med("su piel da luz azul verdosa cuando la tocan, y la suelta pegada al atacante para escapar", real(W("Enypniastes"))),
    med("tan transparente que se le ve el intestino lleno de sedimento", real(W("Enypniastes"))),
    med("vive de ~500 a más de 5 000 m; aquí, a 8 000 m, licencia (el fondo cuidado)", supuesto(`nuestro; la especie, ${W("Enypniastes")}`)),
    med("le llaman «el pollo sin cabeza» o el «monstruo del pantano» por su forma", real(W("Enypniastes"))),
  ],
}));

/** POLIQUETO DE ESCAMAS MACELLICEPHALA: un gusano de segmentos con patas de cerdas (parápodos) y dos filas de escamas en el lomo. */
function esqueletoMacellicephala(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 8, 0.88, (u) => 0.22 - 0.1 * u, (u) => 0.08 - 0.03 * u, "piel", [0, 0.05, 0.44]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.04], [0.12, 0.06, 0.07], "piel", { rango: CABEZA }));
  add(pieza("faringe", "cabeza", "mandibula", 0, [0, -0.01, 0.07], [0, 0, 0.02], [0.06, 0.04, 0.05], "boca", { rango: BOCA }));
  for (const s of LADOS) {
    add(pieza(`antena-${LADO(s)}`, "cabeza", "antena", s, [s * 0.03, 0.03, 0.07], [0, 0, 0.05], [0.01, 0.01, 0.1], "piel", { reposo: [-0.2, s * 0.3, 0] }));
    segs.forEach((g, k) => {
      apendice(add, `parapodo-${k}-${LADO(s)}`, g, "falsa-pata", s, k, [s * 0.1, -0.01, 0], [0, 0, s * 1.3], 2, 0.1, 0.03, "cerdas", 0.1, 0.4);
      if (k % 2 === 0) add(pieza(`escama-${k}-${LADO(s)}`, g, "adorno", s, [s * 0.05, 0.045, 0], [0, 0, 0], [0.11, 0.015, 0.12], "escama"));
    });
  }
  return hs;
}
export const MACELLICEPHALA = hadal(ficha({
  id: "macellicephala", nombre: "Poliqueto de escamas Macellicephala", latin: "Macellicephala sp. (Polynoidae)", maestro: false,
  largo: dato(0.05, supuesto(`~5 cm, del género (${W("Polynoidae")}); ${JAM15} (los poliquetos polinoides, en las fosas)`)),
  esqueleto: esqueletoMacellicephala(),
  paleta: { piel: 0xe0b090, cerdas: 0xf0d8b0, escama: 0xc89870, boca: 0x7a4a3a },
  gestos: ANDA, pasoHz: 1.0,
  marcha: dato("anda sobre el sedimento con sus parápodos de cerdas, ondulando el cuerpo", real(W("Polychaete"))),
  come: dato("caza animales pequeños sacando de golpe la faringe con sus mandíbulas, y come carroña", real(W("Polynoidae"))),
  medidas: [
    med("las escamas del lomo (élitros) de muchos polinoides dan destellos de luz y se sueltan para despistar", real(W("Polynoidae"))),
    med("los polinoides viven en todas las fosas hadales estudiadas", real(JAM15)),
    med("un anélido: pariente de las lombrices", real(W("Polychaete"))),
    med("que este dé luz, licencia nuestra (no medido en la especie hadal)", supuesto("nuestro (licencia del fondo cuidado)")),
  ],
}));

/** PEZ CUSK BASSOZETUS: alargado, de cabeza grande y cola que se afila, pardo claro y blando. */
function esqueletoCusk(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = pez(add, { n: 7, tronco: 0.82, ancho: 0.11, alto: 0.15, cabeza: [0.12, 0.13, 0.17], ojo: 0.025, boca: 0.12, cola: [0.01, 0.05, 0.08] });
  // La dorsal y la anal, largas, que llegan hasta la cola (los ofídidos).
  for (let k = 2; k < segs.length; k++) add(pieza(`anal-${k}`, segs[k]!, "adorno", 0, [0, -0.06, 0], [0, -0.02, 0], [0.008, 0.04, 0.12], "aleta"));
  return hs;
}
export const BASSOZETUS = hadal(ficha({
  id: "bassozetus", nombre: "Bassozetus (pez cusk)", latin: "Bassozetus sp. (Ophidiidae)", maestro: false,
  largo: dato(0.35, real(`${W("Bassozetus")} (de 20 a 60 cm según la especie); Linley et al. 2016, Deep-Sea Research I 114: 99–110 (ofídidos en lo hadal)`)),
  esqueleto: esqueletoCusk(),
  paleta: { piel: 0xc8b8a0, aleta: 0xb0a088, ojo: 0x202028 },
  gestos: NADA, pasoHz: 0.5,
  marcha: dato("nada despacio con la cabeza abajo, rozando el sedimento, ondulando las aletas largas de la cola", real(`${W("Cusk-eel")}; Linley et al. 2016`)),
  come: dato("caza lo que vive sobre el sedimento: gusanos, crustáceos y equinodermos pequeños", real(W("Cusk-eel"))),
  medidas: [
    med("un pariente, Abyssobrotula galatheae, se pescó a 8 370 m en la fosa de Puerto Rico", real(W("Abyssobrotula_galatheae"))),
    med("los ofídidos son, con los peces caracol, los peces de lo más hondo", real(JAM15)),
    med("en esta fosa no se filmó: aquí, licencia del fondo cuidado (su profundidad es la de otras fosas)", supuesto("nuestro: licencia del fondo cuidado")),
    med("las aletas dorsal y anal le recorren casi todo el cuerpo, como a una anguila", real(W("Cusk-eel"))),
  ],
}));

// ═════════════════════════════════════ LAS FIJAS: EL BOSQUE DEL FONDO ═════════════════════════════════════

/** ESPONJA DE VIDRIO HYALONEMA: un cuerpo como un vaso sobre un manojo de espículas largas clavado en el fango. */
function esqueletoHyalonema(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "base", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.04, 0.02, 0.04], color: "vidrio" });
  const tallo = tronco(add, 4, 0.55, () => 0.02, () => 0.02, "vidrio", [0, 0.02, 0], true, "base");
  for (let j = 0; j < 3; j++) add(pieza(`cuerpo-${j}`, tallo.at(-1)!, "adorno", 0, [0, 0.14 + 0.1 * j, 0], [0, 0, 0], [0.18 + 0.04 * j, 0.12, 0.18 + 0.04 * j], "esponja"));
  add(pieza("osculo", tallo.at(-1)!, "mandibula", 0, [0, 0.42, 0], [0, 0.01, 0], [0.12, 0.02, 0.12], "poro", { rango: BOCA }));
  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5;
    add(pieza(`raiz-${k}`, "base", "adorno", 0, [Math.sin(a) * 0.03, 0, Math.cos(a) * 0.03], [0, -0.01, 0], [0.006, 0.02, 0.06], "vidrio", { reposo: [0, a, 0] }));
  }
  return hs;
}
export const HYALONEMA = hadal(ficha({
  id: "hyalonema", nombre: "Hyalonema (esponja de vidrio)", latin: "Hyalonema sp.", maestro: false,
  largo: dato(0.5, real(`${W("Hyalonema")} (el cuerpo de unos 10–20 cm sobre su manojo de espículas, de hasta medio metro)`)),
  esqueleto: esqueletoHyalonema(),
  paleta: { vidrio: 0xe8f0ec, esponja: 0xe0d4b8, poro: 0x9a8a6a },
  gestos: NADA, pasoHz: 0.1,
  marcha: dato("no se mueve: vive clavada en el fango por su manojo de espículas de sílice; su larva nada antes de asentarse", real(W("Hexactinellid"))),
  come: dato("filtra el agua por sus poros: bacterias y la nieve marina más fina", real(W("Hexactinellid"))),
  medidas: [
    med("la «esponja de cuerda de vidrio»: el tallo es un manojo de espículas, como fibra de vidrio", real(W("Hyalonema"))),
    med("en su tallo viven anémonas y gusanos que aprovechan la altura", real(W("Hyalonema"))),
    med("las esponjas de vidrio llegan a más de 6 000 m; aquí, a 8 000 m, licencia (el fondo cuidado)", supuesto(`nuestro; ${JAM15}`)),
    med("su esqueleto es de sílice, el mismo material que el vidrio", real(W("Hexactinellid"))),
  ],
}));

/** CRINOIDEO BATHYCRINUS: un lirio de mar: un tallo fino, el cáliz y diez brazos con pínnulas abiertos en abanico. */
function esqueletoBathycrinus(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "raiz", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.05, 0.02, 0.05], color: "tallo" });
  const tallo = tronco(add, 5, 0.62, () => 0.018, () => 0.018, "tallo", [0, 0.02, 0], true, "raiz");
  add(pieza("caliz", tallo.at(-1)!, "cabeza", 0, [0, 0.124, 0], [0, 0.02, 0], [0.06, 0.05, 0.06], "caliz", { rango: CABEZA }));
  add(pieza("boca", "caliz", "mandibula", 0, [0, 0.05, 0], [0, 0.005, 0], [0.03, 0.01, 0.03], "caliz", { rango: BOCA }));
  for (let k = 0; k < 10; k++) {
    const a = (2 * Math.PI * k) / 10;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    const nodo = `brazo-${k}`;
    add(pieza(nodo, "caliz", "tentaculo", s, [Math.sin(a) * 0.03, 0.04, Math.cos(a) * 0.03], [0, 0, 0], [0.012, 0.012, 0.012], "brazo", { reposo: [0, a, 0] }));
    apendice(add, `${nodo}-t`, nodo, "tentaculo", s, k, [0, 0, 0], [0.6 - Math.PI, 0, 0], 4, 0.3, 0.014, "brazo", 0.25, 0.5);
  }
  return hs;
}
export const BATHYCRINUS = hadal(ficha({
  id: "bathycrinus", nombre: "Lirio de mar Bathycrinus", latin: "Bathycrinus sp.", maestro: false,
  largo: dato(0.4, real(`${W("Bathycrinus")} (crinoideos con tallo de las fosas, hasta más de 9 000 m); el alto, ~40 cm, supuesto`)),
  esqueleto: esqueletoBathycrinus(),
  paleta: { tallo: 0xe8e0d0, caliz: 0xd8c8a8, brazo: 0xf0e8d8 },
  gestos: NADA, pasoHz: 0.15,
  marcha: dato("no anda: vive sujeto al fondo por su raíz y dobla el tallo con la corriente", real(W("Crinoid"))),
  come: dato("abre los brazos en abanico contra la corriente y atrapa la nieve marina con sus pies, que la llevan a la boca por un surco", real(W("Crinoid"))),
  medidas: [
    med("los crinoideos con tallo de su familia viven en las fosas hadales, hasta más de 9 000 m", real(W("Bathycrinus"))),
    med("es un equinodermo, pariente de las estrellas y las holoturias", real(W("Crinoid"))),
    med("sus parientes fósiles llenaban los mares del Paleozoico", real(W("Crinoid"))),
    med("aquí crecen más juntos que en una fosa salvaje: licencia del fondo cuidado", supuesto("nuestro: licencia del fondo cuidado")),
  ],
}));

/** PLUMA DE MAR UMBELLULA: un tallo larguísimo y, en lo alto, un ramillete de pólipos grandes como una flor. */
function esqueletoUmbellula(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "bulbo", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.04, 0.03, 0.04], color: "tallo" });
  const tallo = tronco(add, 6, 0.82, () => 0.012, () => 0.012, "tallo", [0, 0.02, 0], true, "bulbo");
  add(pieza("cabeza", tallo.at(-1)!, "cabeza", 0, [0, 0.137, 0], [0, 0.02, 0.01], [0.05, 0.05, 0.05], "polipo", { rango: CABEZA }));
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    add(pieza(`polipo-${k}`, "cabeza", k === 0 ? "mandibula" : "tentaculo", s, [Math.sin(a) * 0.03, 0.02, Math.cos(a) * 0.03], [0, 0.04, 0], [0.04, 0.08, 0.04], "polipo", { reposo: [0.5 * Math.cos(a), 0, -0.5 * Math.sin(a)], rango: k === 0 ? BOCA : R([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]) }));
    for (let j = 0; j < 4; j++) add(pieza(`tentaculo-${k}-${j}`, `polipo-${k}`, "adorno", 0, [Math.sin(j * 1.6) * 0.02, 0.08, Math.cos(j * 1.6) * 0.02], [0, 0.015, 0], [0.008, 0.03, 0.008], "luz"));
  }
  return hs;
}
export const UMBELLULA = hadal(ficha({
  id: "umbellula", nombre: "Pluma de mar Umbellula", latin: "Umbellula sp.", maestro: false,
  largo: dato(1.2, real(`${W("Umbellula")} (los tallos más largos pasan de 2 m); el alto, 1,2 m, supuesto`)),
  esqueleto: esqueletoUmbellula(),
  paleta: { tallo: 0xe8d8c0, polipo: 0xf0a878, luz: 0x70e8ff },
  gestos: NADA, pasoHz: 0.1,
  marcha: dato("no se mueve: clava su bulbo en el fango y se alza sobre el tallo; se inclina con la corriente", real(W("Umbellula"))),
  come: dato("sus pólipos grandes atrapan con los tentáculos animales pequeños y la nieve marina que trae la corriente", real(W("Umbellula"))),
  medidas: [
    med("las plumas de mar del fondo dan luz azul verdosa cuando las tocan", real(JOHNSEN)),
    med("es una colonia: cada «flor» es un pólipo, y todos comparten el tallo", real(W("Sea_pen"))),
    med("hay Umbellula de los mares de la Antártida a más de 6 000 m; aquí, a 8 000 m, licencia (el fondo cuidado)", supuesto(`nuestro; ${W("Umbellula")}`)),
    med("si la sacan del fango puede volver a clavarse", real(W("Sea_pen"))),
  ],
}));

/** CORAL NEGRO BATHYPATHES: un tallo con ramitas finas a los lados, como una pluma, cubiertas de pólipos blancos. */
function esqueletoBathypathes(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "pie", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.05, 0.02, 0.05], color: "eje" });
  const tallo = tronco(add, 6, 0.9, () => 0.015, () => 0.015, "eje", [0, 0.02, 0], true, "pie");
  add(pieza("cabeza", tallo.at(-1)!, "cabeza", 0, [0, 0.15, 0], [0, 0.01, 0], [0.025, 0.025, 0.025], "polipo", { rango: CABEZA }));
  add(pieza("polipo-boca", "cabeza", "mandibula", 0, [0, 0.02, 0], [0, 0.01, 0], [0.02, 0.02, 0.02], "polipo", { rango: BOCA }));
  tallo.forEach((t, j) => {
    if (j < 2) return;
    for (const s of LADOS) apendice(add, `rama-${j}-${LADO(s)}`, t, "tentaculo", s, j, [s * 0.01, 0.05, 0], [0, 0, s * (Math.PI - 1.1)], 3, 0.36 - 0.04 * j, 0.008, "polipo", 0.05, 0.4);
  });
  return hs;
}
export const BATHYPATHES = hadal(ficha({
  id: "bathypathes", nombre: "Bathypathes (coral negro)", latin: "Bathypathes sp. (Antipatharia)", maestro: false,
  largo: dato(0.8, real(`${W("Antipatharia")} (los corales negros llegan hasta ~8 600 m); el alto, 80 cm, supuesto`)),
  esqueleto: esqueletoBathypathes(),
  paleta: { eje: 0x2a2420, polipo: 0xe8e0d4 },
  gestos: NADA, pasoHz: 0.1,
  marcha: dato("no se mueve: crece pegado a la roca de las paredes, de cara a la corriente", real(W("Antipatharia"))),
  come: dato("sus pólipos, con seis tentáculos, atrapan plancton y nieve marina", real(W("Antipatharia"))),
  medidas: [
    med("«negro» por su esqueleto de proteína y quitina, negro o pardo; los pólipos vivos son blancos o de colores", real(W("Antipatharia"))),
    med("los corales negros viven del agua somera a ~8 600 m: son los corales más hondos que se conocen", real(W("Antipatharia"))),
    med("algunos viven más de 4 000 años", real("Roark et al. 2009, PNAS 106: 5204–5208")),
    med("en las paredes de esta fosa, licencia del fondo cuidado", supuesto("nuestro: licencia del fondo cuidado")),
  ],
}));

/** CORAL BAMBÚ KERATOISIS: un abanico de ramas con nudos (de calcita blanca y de proteína oscura), como cañas de bambú. */
function esqueletoKeratoisis(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "pie", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.06, 0.02, 0.06], color: "nudo" });
  const tallo = tronco(add, 4, 0.5, () => 0.03, () => 0.03, "caña", [0, 0.02, 0], true, "pie");
  add(pieza("cabeza", tallo.at(-1)!, "cabeza", 0, [0, 0.125, 0], [0, 0.01, 0], [0.03, 0.03, 0.03], "polipo", { rango: CABEZA }));
  add(pieza("polipo-boca", "cabeza", "mandibula", 0, [0, 0.02, 0], [0, 0.01, 0], [0.025, 0.02, 0.025], "polipo", { rango: BOCA }));
  tallo.forEach((t, j) => add(pieza(`nudo-${j}`, t, "adorno", 0, [0, 0.12, 0], [0, 0, 0], [0.036, 0.02, 0.036], "nudo")));
  for (let k = 0; k < 6; k++) {
    const s: -1 | 1 = k % 2 ? 1 : -1;
    const punta = apendice(add, `rama-${k}`, tallo[1 + (k % 3)]!, "tentaculo", s, k, [s * 0.015, 0.06, 0], [0, 0, s * (Math.PI - 0.5 - 0.15 * k)], 4, 0.45, 0.018, "caña", -0.08, 0.5);
    add(pieza(`polipos-${k}`, punta, "adorno", 0, [0, -0.1, 0], [0, 0, 0], [0.03, 0.03, 0.03], "luz"));
  }
  return hs;
}
export const KERATOISIS = hadal(ficha({
  id: "keratoisis", nombre: "Keratoisis (coral bambú)", latin: "Keratoisis sp. (Isididae)", maestro: false,
  largo: dato(1, real(`${W("Isididae")} (los corales bambú, de hasta unos metros); el alto, 1 m, supuesto`)),
  esqueleto: esqueletoKeratoisis(),
  paleta: { "caña": 0xf0ece0, nudo: 0x3a2c22, polipo: 0xf4e0d0, luz: 0x50f0c8 },
  gestos: NADA, pasoHz: 0.1,
  marcha: dato("no se mueve: crece pegado a la roca, en abanico de cara a la corriente", real(W("Isididae"))),
  come: dato("sus pólipos de ocho tentáculos plumosos atrapan plancton y nieve marina", real(W("Isididae"))),
  medidas: [
    med("los corales del fondo como él dan luz azul verdosa al tocarlos", real(JOHNSEN)),
    med("sus nudos: anillos de calcita blanca y de proteína oscura, como las cañas de bambú", real(W("Isididae"))),
    med("hay corales bambú en los montes submarinos del océano Austral; en esta fosa, licencia del fondo cuidado", supuesto(`nuestro; ${W("Isididae")}`)),
    med("crecen muy despacio: los más viejos tienen cientos de años", real(W("Isididae"))),
  ],
}));

/** Las que nadan o andan (entran en la cadena: aerial-sanctuary/data/fondo-hadal.ts `ESPECIES_HADAL`). */
export const MOVILES_HADAL_RICO: readonly Morfologia[] = [BATHYCALLISOMA, OFIURA, ENYPNIASTES, MACELLICEPHALA, BASSOZETUS];
/** Las fijas: el bosque del fondo (`FIJOS_HADAL`). */
export const FIJOS_HADAL_MORF: readonly Morfologia[] = [HYALONEMA, BATHYCRINUS, UMBELLULA, BATHYPATHES, KERATOISIS];
export const FAUNA_HADAL_RICA: readonly Morfologia[] = [...MOVILES_HADAL_RICO, ...FIJOS_HADAL_MORF];

const ESPECIES: readonly Especie[] = [
  {
    id: "bathycallisoma-schellenbergi", come: { forma: "carrona", mide: 3, nombre: "un pez muerto" }, cria: { mide: 0.3, nombre: "una cría" },
    cs: [
      ["alimentacion", "restos", "Con los restos", "Llega a la carroña con los demás anfípodos y arranca trocitos con sus mandíbulas.", JAM],
      ["social", "enjambre", "En enjambre", "Se amontona con cientos de anfípodos sobre la comida.", JAM],
      ["defensa", "huir", "Huye de un coletazo", "Si llega un pez, se dispara hacia atrás doblando el abdomen.", JAM15],
      ["crianza", "marsupio", "Las crías en su bolsa", "La hembra lleva los huevos bajo el pecho, en el marsupio, hasta que salen las crías.", W("Amphipoda")],
      ["sueno", "ayuno", "Aguanta sin comer", "Entre carroña y carroña pasa semanas casi quieta, con la energía guardada.", JAM15],
    ],
  },
  {
    id: "ofiura-hadal", come: { forma: "barro", mide: 0.5, nombre: "la nieve marina del sedimento" }, cria: { mide: 0.2, nombre: "una larva" },
    cs: [
      ["alimentacion", "recoger", "Recoge con los brazos", "Barre el sedimento con los brazos y lleva lo que coge a la boca, debajo del disco.", W("Brittle_star")],
      ["defensa", "soltar-brazo", "Suelta un brazo", "Si la atrapan, suelta el brazo y huye; luego le vuelve a crecer.", W("Brittle_star")],
      ["social", "alfombra", "En alfombra", "Muchas ofiuras se juntan, brazo con brazo, donde hay más comida.", W("Brittle_star")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Sueltan los huevos y el esperma al agua; la larva vive en el plancton.", W("Brittle_star")],
      ["sueno", "enterrada", "Medio enterrada", "Descansa con el disco hundido en el sedimento y las puntas de los brazos fuera.", W("Brittle_star")],
    ],
  },
  {
    id: "enypniastes", come: { forma: "barro", mide: 0.5, nombre: "el sedimento con la nieve marina" }, cria: { mide: 0.2, nombre: "una larva" },
    cs: [
      ["alimentacion", "posarse-a-comer", "Se posa a comer", "Baja nadando, se posa, traga la capa de arriba del sedimento y vuelve a subir.", W("Enypniastes")],
      ["defensa", "piel-de-luz", "Piel de luz", "Si la atacan, enciende la piel en azul verdoso y la suelta pegada al atacante, que queda marcado.", W("Enypniastes")],
      ["social", "nadar-a-la-vez", "Nadan cerca", "En los sitios con más nieve marina se ven varias nadando a la vez.", W("Enypniastes")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Las holoturias sueltan huevos y esperma al agua.", W("Sea_cucumber")],
      ["sueno", "flotar", "Flota quieta", "Se deja flotar a un metro del fondo con el velo abierto, gastando muy poco.", W("Enypniastes")],
    ],
  },
  {
    id: "macellicephala", come: { forma: "kril", mide: 0.4, nombre: "un anfípodo", presa: true }, cria: { mide: 0.15, nombre: "una larva" },
    cs: [
      ["caza", "faringe", "Saca la faringe", "Se acerca a un animal pequeño y saca de golpe la faringe con sus mandíbulas para atraparlo.", W("Polynoidae")],
      ["defensa", "escamas-de-luz", "Escamas de luz", "Si la tocan, sus escamas dan destellos y se sueltan; el atacante persigue la escama y el gusano escapa.", W("Polynoidae")],
      ["alimentacion", "a-la-carrona", "A la carroña", "Llega andando a la carroña y come lo que dejan los anfípodos.", JAM15],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Muchos poliquetos sueltan huevos y esperma al agua a la vez.", W("Polychaete")],
      ["sueno", "quieto", "Quieto bajo sus escamas", "Descansa pegado al sedimento, cubierto por sus escamas como por un tejado.", W("Polynoidae")],
    ],
  },
  {
    id: "bassozetus", come: { forma: "kril", mide: 0.15, nombre: "un gusano del fondo", presa: true }, cria: { mide: 0.04, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "cabeza-abajo", "Busca con la cabeza abajo", "Nada despacio rozando el sedimento con la cabeza y caza lo que se mueve en él.", `${W("Cusk-eel")}; Linley et al. 2016, Deep-Sea Research I 114: 99–110`],
      ["alimentacion", "junto-al-cebo", "Junto a la carroña", "A las cámaras con cebo llega a comer los gusanos y anfípodos de la carroña.", "Linley et al. 2016, Deep-Sea Research I 114: 99–110"],
      ["reproduccion", "huevos-flotantes", "Huevos que flotan", "Los ofídidos sueltan huevos en una masa gelatinosa que sube flotando.", W("Cusk-eel")],
      ["social", "solitario", "Solitario", "Va solo; si se encuentra con otro, se apartan.", "Linley et al. 2016, Deep-Sea Research I 114: 99–110"],
      ["sueno", "posado", "Posado en el fondo", "Se posa en el sedimento sobre sus aletas y se queda quieto.", W("Cusk-eel")],
    ],
  },
  {
    id: "hyalonema", fijo: true, come: { forma: "burbujas", mide: 0.2, nombre: "bacterias y nieve marina" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "barro", nombre: "el fango donde clava su tallo" },
    cs: [
      ["alimentacion", "filtrar", "Filtra el agua", "El agua entra por sus poros, deja lo que lleva en sus cámaras y sale por el ósculo de arriba.", W("Hexactinellid")],
      ["nido", "tallo", "Clavada en el fango", "Se sostiene en el fango blando con su manojo de espículas, como un ancla.", W("Hyalonema")],
      ["social", "huespedes", "Casa de otros", "En su tallo viven anémonas, gusanos y gambas que buscan altura sobre el fango.", W("Hyalonema")],
      ["reproduccion", "larva", "Su larva nada", "Su larva nada unos días y se asienta en el fango para crecer.", W("Hexactinellid")],
      ["defensa", "cerrar", "Para de bombear", "Si el agua trae demasiado sedimento, deja de bombear durante un rato.", "Leys et al. 2011, Marine Ecology Progress Series (esponjas de vidrio que paran de filtrar)"],
    ],
  },
  {
    id: "bathycrinus", fijo: true, come: { forma: "burbujas", mide: 0.2, nombre: "la nieve marina" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "barro", nombre: "su raíz en el fondo" },
    cs: [
      ["alimentacion", "abanico", "Abanico contra la corriente", "Abre los brazos en abanico contra la corriente y sus pies llevan la nieve marina a la boca.", W("Crinoid")],
      ["nido", "raiz", "Sujeto por su raíz", "Vive sujeto al fondo por la raíz de su tallo.", W("Crinoid")],
      ["defensa", "cerrarse", "Se cierra", "Si lo molestan, recoge los brazos sobre el cáliz como una flor que se cierra.", W("Crinoid")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Suelta los huevos y el esperma al agua; la larva nada y se fija.", W("Crinoid")],
      ["social", "pradera", "En praderas", "Donde la corriente trae comida crecen muchos juntos, como un prado.", W("Crinoid")],
    ],
  },
  {
    id: "umbellula", fijo: true, come: { forma: "kril", mide: 0.1, nombre: "un animal pequeño", presa: true }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "barro", nombre: "el fango donde clava su bulbo" },
    cs: [
      ["caza", "polipos", "Atrapa con sus pólipos", "Sus pólipos grandes atrapan con los tentáculos los animales pequeños que trae la corriente.", W("Umbellula")],
      ["defensa", "luz", "Da luz al tocarla", "Si algo la roza, una ola de luz azul verdosa recorre sus pólipos.", JOHNSEN],
      ["nido", "bulbo", "Clavada en el fango", "Hunde su bulbo en el fango y se alza sobre el tallo, por encima del fondo.", W("Sea_pen")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Las plumas de mar sueltan los huevos y el esperma al agua.", W("Sea_pen")],
      ["social", "colonia", "Una colonia", "Cada pólipo es un individuo, y todos comparten el tallo y la comida.", W("Sea_pen")],
    ],
  },
  {
    id: "bathypathes", fijo: true, come: { forma: "burbujas", mide: 0.15, nombre: "plancton y nieve marina" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "cueva", nombre: "la roca de la pared" },
    cs: [
      ["alimentacion", "tentaculos", "Seis tentáculos", "Cada pólipo extiende sus seis tentáculos y atrapa el plancton que pasa.", W("Antipatharia")],
      ["nido", "roca", "Pegado a la roca", "Crece pegado a la roca de las paredes, de cara a la corriente.", W("Antipatharia")],
      ["social", "huespedes", "Casa de otros", "En sus ramas viven gambas, cangrejos y ofiuras.", W("Antipatharia")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Sueltan los huevos y el esperma al agua, todos a la vez.", W("Antipatharia")],
      ["defensa", "esconder", "Recoge los pólipos", "Si lo tocan, recoge los tentáculos de sus pólipos.", W("Antipatharia")],
    ],
  },
  {
    id: "keratoisis", fijo: true, come: { forma: "burbujas", mide: 0.15, nombre: "plancton y nieve marina" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "cueva", nombre: "la roca de la pared" },
    cs: [
      ["alimentacion", "tentaculos", "Ocho tentáculos plumosos", "Cada pólipo abre sus ocho tentáculos plumosos y atrapa el plancton.", W("Isididae")],
      ["defensa", "luz", "Da luz al tocarlo", "Si algo lo roza, sus pólipos dan luz azul verdosa.", JOHNSEN],
      ["nido", "roca", "Pegado a la roca", "Crece pegado a la roca en abanico, de cara a la corriente.", W("Isididae")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Sueltan los huevos y el esperma al agua, todos a la vez.", W("Isididae")],
      ["social", "huespedes", "Casa de otros", "En sus ramas viven ofiuras, gambas y esponjas.", W("Isididae")],
    ],
  },
];
export const CONDUCTAS_S2_HADAL_RICO: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conducta(e, c)));
