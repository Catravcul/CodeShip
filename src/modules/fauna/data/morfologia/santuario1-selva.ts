import { cetaceo, cuadrupedo, tramo } from "./vertebrado";
import type { Adorno } from "./insecto";
import { ampliar, adornoPar, garras, type Nuevo } from "./santuario3-comun";
import { aveS3 } from "./santuario3-aves";
import { NADA, pez, pieza } from "./santuario2-mas";
import { dato, real, supuesto, type Fuente, type GestoId, type Hueso, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * LA FAUNA DE LA SELVA AMAZÓNICA DEL SANTUARIO 1 (Berón 2026-12-17; la várzea de Mamirauá, Brasil:
 * selva/data/mamiraua.ts; reglas.md §1.8, §6). Nueve especies reales de la reserva, además de la anaconda (anaconda.ts):
 * el boto y el manatí amazónico (sobre el cetáceo de `vertebrado.ts`), el caimán negro, el jaguar, el uacarí blanco, el
 * capibara y la charapa (sobre el cuadrúpedo), el hoatzín (el ave de `santuario3-aves.ts`) y el pirarucú (el pez de
 * `santuario2-mas.ts`). L es el largo de cabeza y cuerpo sin la cola (en el caimán, como en el cocodrilo del Nilo; en la
 * charapa, el caparazón; en el boto, el manatí, el hoatzín y el pirarucú, el largo total).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto("Cold Sanctuary, CubeCreature.cs: la columna en bloques, cada uno de varias vértebras; la cara de cubos (CubeFace.cs)");
const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff };
const RAMALHO = "Ramalho, Main, Alvarenga y Oliveira-Santos 2021, «Walking on water: the unexpected evolution of arboreal lifestyle in a large top predator in the Amazon flooded forests», Ecology 102: e03286, https://doi.org/10.1002/ecy.3286";
const mov = (gestos: readonly GestoId[], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], extra: Partial<Movimiento> = {}): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...extra,
});
/** Rayas o bandas sobre un bloque: `n` cajas finas a lo largo de su z (L). */
const bandas = (id: string, padre: string, n: number, z0: number, z1: number, w: number, h: number, color: string, y = 0): Adorno[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, padre, en: [0, y, z0 + ((z1 - z0) * (i + 0.5)) / n] as const, tam: [w, h, Math.abs(z1 - z0) / (2.2 * n)] as const, color }));
/**
 * Las rosetas del jaguar: en cada costado de un bloque (ancho w, alto h, largo l), `n` anillos de cuatro manchas negras
 * con su punto negro dentro (el leopardo no lleva el punto: así se distingue el jaguar).
 */
const rosetas = (id: string, padre: string, n: number, w: number, h: number, l: number, d: number): Adorno[] =>
  Array.from({ length: n }, (_, i) => {
    const y = (((i * 37) % 7) / 7) * h * 0.6 - h * 0.3;
    const z = (((i * 53) % 11) / 11) * l * 0.85 - l * 0.42;
    const x = w / 2 + 0.002;
    const anillo = ([[0, d], [0, -d], [d, 0], [-d, 0]] as const).map(([dy, dz], k): Adorno => ({ id: `${id}-${i}-${k}`, padre, en: [x, y + dy, z + dz], tam: [0.004, d * 0.7, d * 0.9], color: "rosetas", espejo: true }));
    const centro: Adorno = { id: `${id}-${i}-c`, padre, en: [x, y, z], tam: [0.004, d * 0.45, d * 0.45], color: "rosetas", espejo: true };
    return [...anillo, centro];
  }).flat();

// ── Boto (delfín rosado del Amazonas) ────────────────────────────────────────────────────────────────────────────────
const BOTO_W = W("Amazon_river_dolphin");
const boto = cetaceo({
  id: "boto", nombre: "Boto (delfín rosado)", latin: "Inia geoffrensis", donde: "los canales, lagos y el bosque inundado de Mamirauá",
  largo: dato(2.3, real(`${BOTO_W}: los machos, hasta 2,55 m y 185 kg; las hembras, hasta 2,15 m y 150 kg`)),
  // El rostro largo y fino (con pelos sensoriales) bajo el melón redondo; ojos pequeños.
  cabeza: { craneo: { l: 0.08, w: 0.1, h: 0.1 }, hocico: { l: 0.13, w: 0.035, h: 0.035 }, mandibula: { l: 0.2, w: 0.035, h: 0.02 }, ojo: 0.008, ojoEn: [1, -0.05, 0.35], espiraculos: 1 },
  // El cuello se dobla: las cervicales no están soldadas (gira la cabeza ~90°).
  cuello: { l: 0.07, w: 0.12, h: 0.12 }, toracica: { l: 0.24, w: 0.17, h: 0.17 }, lumbar: { l: 0.2, w: 0.14, h: 0.14 },
  caudal: [{ l: 0.1, w: 0.09, h: 0.1 }, { l: 0.08, w: 0.05, h: 0.07 }],
  // Sin aleta dorsal alta: una cresta baja y larga desde la mitad del cuerpo.
  aletaCaudal: { envergadura: 0.24, cuerda: 0.07 }, aletaDorsal: { alto: 0.025, largo: 0.2, donde: 0.3 },
  // Aletas pectorales grandes y anchas, como remos: gira cerrado entre los troncos.
  aletaPectoral: { huesos: [0.04, 0.05, 0.07], cuerda: 0.08 },
  adornos: [
    { id: "melon", padre: "craneo", en: [0, 0.03, 0.05], tam: [0.09, 0.07, 0.06], color: "cabeza" },
    { id: "dientes", padre: "mandibula", en: [0.015, 0.012, 0.1], tam: [0.004, 0.006, 0.17], color: "dientes", espejo: true },
    { id: "pelos", padre: "hocico", en: [0, 0.02, 0.06], tam: [0.03, 0.004, 0.1], color: "pelos" },
  ],
  paleta: { lomo: 0xd89aa0, vientre: 0xf0c0c4, cabeza: 0xe0a4aa, hocico: 0xe8b0b4, nariz: 0x7a5a60, mandibula: 0xecb8bc, aleta: 0xd08a92, ojo: 0x120808, parpado: 0xd89aa0, boca: 0xa05060, lengua: 0xc07080, dientes: 0xf4f0e8, pelos: 0xb07a80 },
  movimiento: mov(["nadar", "comer", "alerta", "calma"], [0.7, supuesto("nuestro: despacio, como nada entre los troncos")], ["ondula la cola de arriba abajo; despacio, girando el cuello y remando con las aletas grandes para pasar entre los troncos del bosque inundado", real(BOTO_W)], ["atrapa peces (al menos 53 especies), cangrejos y tortugas pequeñas con el rostro largo; tiene dientes de dos tipos, para sujetar y para triturar", real(BOTO_W)]),
  medidas: [
    med("rosa de adulto (más los machos, por las cicatrices de sus peleas); las crías nacen grises", real(BOTO_W)),
    med("cuello flexible: las vértebras cervicales sin soldar, gira la cabeza unos 90°", real(BOTO_W)),
    med("en vez de aleta dorsal, una cresta baja y larga desde la mitad del cuerpo", real(BOTO_W)),
    med("rostro largo y fino con pelos sensoriales; melón redondo; ojos pequeños", real(BOTO_W)),
    med("columna en bloques; pelvis vestigial; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Manatí amazónico ─────────────────────────────────────────────────────────────────────────────────────────────────
const MAN_W = W("Amazonian_manatee");
const manati = cetaceo({
  id: "manati-amazonico", nombre: "Manatí amazónico", latin: "Trichechus inunguis", donde: "los lagos y los prados flotantes de Mamirauá",
  largo: dato(2.2, real(`${MAN_W}: los adultos libres miden 1,62–2,30 m y pesan 120–270 kg; el más pequeño de los manatíes`)),
  cabeza: { craneo: { l: 0.09, w: 0.12, h: 0.11 }, hocico: { l: 0.06, w: 0.12, h: 0.09 }, mandibula: { l: 0.11, w: 0.08, h: 0.03 }, ojo: 0.007, ojoEn: [1, 0.15, 0.4], espiraculos: 2 },
  cuello: { l: 0.05, w: 0.17, h: 0.16 }, toracica: { l: 0.28, w: 0.26, h: 0.22 }, lumbar: { l: 0.22, w: 0.22, h: 0.19 },
  caudal: [{ l: 0.08, w: 0.16, h: 0.11 }],
  // La cola, un remo redondo y plano (no dos lóbulos): aquí la aleta caudal del cetáceo, ancha y corta, con su cuerda larga.
  aletaCaudal: { envergadura: 0.3, cuerda: 0.17 }, aletaDorsal: { alto: 0.005, largo: 0.06, donde: 0.4 },
  aletaPectoral: { huesos: [0.03, 0.04, 0.06], cuerda: 0.06 },
  adornos: [
    { id: "parche-pecho", padre: "vientre-0", en: [0, -0.04, 0.03], tam: [0.16, 0.02, 0.18], color: "parche" },
    { id: "labio", padre: "hocico", en: [0, -0.025, 0.04], tam: [0.13, 0.04, 0.05], color: "hocico" },
    { id: "vibrisas", padre: "hocico", en: [0, 0.01, 0.06], tam: [0.12, 0.004, 0.006], color: "vibrisas" },
    { id: "pliegue", padre: "columna-0", en: [0, 0.11, 0.08], tam: [0.24, 0.006, 0.01], color: "pliegue" },
  ],
  paleta: { lomo: 0x5a5a58, vientre: 0x6a6a66, cabeza: 0x5e5e5a, hocico: 0x6a6660, nariz: 0x2a2826, mandibula: 0x6a6660, aleta: 0x50504c, ojo: 0x0a0806, parpado: 0x5a5a58, parche: 0xf0dcd8, vibrisas: 0xd8d0c0, pliegue: 0x4a4a46, boca: 0x8a5a5a, lengua: 0xb07070 },
  movimiento: mov(["nadar", "comer", "alerta", "calma"], [0.4, supuesto("nuestro: lento")], ["nada despacio moviendo arriba y abajo la cola en remo; sube a respirar cada ~5 minutos sacando solo las narinas", real(MAN_W)], ["arranca plantas acuáticas (jacinto de agua, lechuga de agua, hierbas flotantes) con los labios prensiles; come ~8 % de su peso al día", real(MAN_W)]),
  medidas: [
    med("sin uñas en las aletas (de ahí «inunguis»); piel lisa, gris, con pelos sueltos", real(MAN_W)),
    med("una mancha blanca o rosa en el pecho, distinta en cada uno", real(MAN_W)),
    med("cola en remo redondo: dibujada con la aleta caudal del cetáceo, ancha, corta y casi sin lóbulos (aproximado: un sirenio no es un cetáceo; los lóbulos del constructor quedan pequeños y la cresta dorsal casi plana)", supuesto("nuestro: el cetáceo de vertebrado.ts como base del sirenio")),
    med("narinas arriba del hocico, que se cierran bajo el agua (dibujadas como los dos espiráculos)", real(W("Manatee"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Caimán negro ─────────────────────────────────────────────────────────────────────────────────────────────────────
const CAI_W = W("Black_caiman");
const caiman = cuadrupedo({
  id: "caiman-negro", nombre: "Caimán negro", latin: "Melanosuchus niger", donde: "los lagos y canales de la várzea de Mamirauá",
  largo: dato(2, real(`${CAI_W}: la mayoría de los adultos, 2,2–2,9 m de largo total; machos viejos de más de 5 m y 400–500 kg; aquí uno de ~4 m (la mitad, la cola)`)),
  cabeza: { craneo: { l: 0.12, w: 0.15, h: 0.07 }, hocico: { l: 0.2, w: 0.12, h: 0.05 }, mandibula: { l: 0.31, w: 0.12, h: 0.03 }, ojo: 0.026, ojoEn: [0.85, 0.95, 0.3] },
  cuello: { l: 0.1, w: 0.17, h: 0.09 }, cuelloAlza: 0,
  toracica: { l: 0.3, w: 0.27, h: 0.13 }, lumbar: { l: 0.22, w: 0.25, h: 0.12 }, pelvis: { l: 0.1, w: 0.2, h: 0.1 },
  cola: [0.2, 0.19, 0.18, 0.17, 0.16, 0.14].map((l, i) => ({ l, w: 0.16 - i * 0.022, h: 0.1 - i * 0.01 })),
  delanteras: [0.03, 0.07, 0.07, 0.05], traseras: [0.08, 0.08, 0.07], grosorPata: 0.045, plantigrado: true, colaReposo: -0.1,
  adornos: [
    ...bandas("escudo", "columna-0", 5, -0.14, 0.14, 0.15, 0.02, "escudos", 0.07),
    ...bandas("escudo-l", "columna-1", 4, 0, -0.21, 0.13, 0.02, "escudos", 0.065),
    ...bandas("banda-mandibula", "mandibula", 4, 0.05, 0.28, 0.125, 0.032, "bandas"),
    { id: "cresta-ojos", padre: "craneo", en: [0, 0.04, 0.06], tam: [0.12, 0.012, 0.015], color: "escudos" },
    { id: "dientes", padre: "hocico", en: [0, -0.03, 0], tam: [0.125, 0.012, 0.18], color: "dientes" },
  ],
  paleta: { pelo: 0x1e211c, cabeza: 0x22251f, pies: 0x1a1c18, hocico: 0x262822, nariz: 0x101210, mandibula: 0x8a8a7a, ojo: 0x6a5a1a, parpado: 0x1e211c, escudos: 0x141612, bandas: 0x3a3a32, dientes: 0xe8e0c8, ...COMUN },
  movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], [0.8, supuesto("nuestro")], ["nada ondulando la cola, con solo los ojos y las narinas fuera; de noche sale más a tierra que los caimanes pequeños", real(CAI_W)], ["caza de noche peces (pirañas incluidas), aves, tortugas y mamíferos como el capibara; los agarra, los sacude y los despedaza", real(CAI_W)]),
  medidas: [
    med("el mayor aligatórido vivo; negro verdoso, casi negro de adulto, con bandas grises o pardas en la mandíbula", real(CAI_W)),
    med("las crías, con bandas claras amarillas o blancas en los flancos que se borran con la edad", real(CAI_W)),
    med("ojos grandes de cazador nocturno, en lo alto de la cabeza", real(CAI_W)),
    med("escudos óseos (osteodermos) en filas por el lomo; cola larga y aplanada", real(W("Crocodilia"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo, las del cocodrilo del Nilo (santuario1-sabana.ts) con la cabeza más ancha", PROP),
  ],
});

// ── Jaguar ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const JAG_W = W("Jaguar");
const jaguar = cuadrupedo({
  id: "jaguar", nombre: "Jaguar", latin: "Panthera onca", donde: "el bosque inundado de Mamirauá (en las copas durante la crecida)",
  largo: dato(1.5, real(`${JAG_W}: 1,12–1,85 m de cabeza y cuerpo, cola de 45–75 cm, 68–75 cm a la cruz; ${RAMALHO}`)),
  // Cabeza grande y ancha, mandíbulas fuertes: el felino que mata mordiendo el cráneo.
  cabeza: { craneo: { l: 0.13, w: 0.14, h: 0.12 }, hocico: { l: 0.05, w: 0.1, h: 0.07 }, mandibula: { l: 0.13, w: 0.09, h: 0.04 }, ojo: 0.02, ojoEn: [0.85, 0.25, 0.72], orejas: { tam: [0.035, 0.03, 0.01] } },
  cuello: { l: 0.11, w: 0.13, h: 0.13 }, cuelloAlza: 0.25,
  toracica: { l: 0.32, w: 0.2, h: 0.24 }, lumbar: { l: 0.24, w: 0.17, h: 0.2 }, pelvis: { l: 0.12, w: 0.17, h: 0.19 },
  cola: [0, 1, 2, 3].map((i) => ({ l: 0.1, w: 0.045 - i * 0.004, h: 0.045 - i * 0.004 })),
  // Patas más cortas y gruesas que las del leopardo: trepa y nada.
  delanteras: [0.1, 0.12, 0.12, 0.08], traseras: [0.13, 0.15, 0.13], grosorPata: 0.055, plantigrado: false, colaReposo: -0.4,
  adornos: [
    ...rosetas("roseta", "columna-0", 6, 0.2, 0.24, 0.32, 0.025),
    ...rosetas("roseta-lomo", "columna-1", 4, 0.17, 0.2, 0.24, 0.022),
    { id: "vientre", padre: "columna-0", en: [0, -0.11, -0.02], tam: [0.16, 0.025, 0.28], color: "blanco" },
    ...bandas("anillo", "cola-3", 2, 0, -0.1, 0.034, 0.034, "rosetas"),
    { id: "mejillas", padre: "craneo", en: [0, -0.03, 0.1], tam: [0.12, 0.04, 0.04], color: "blanco" },
  ],
  paleta: { pelo: 0xd0a050, cabeza: 0xd0a050, pies: 0xc89848, hocico: 0xe8d4b0, nariz: 0x8a4a3a, mandibula: 0xe8d4b0, ojo: 0x2a1a08, parpado: 0x3a2a18, rosetas: 0x18120c, blanco: 0xf0e6d4, ...COMUN },
  movimiento: mov(["andar", "correr", "trepar", "nadar", "comer", "alerta", "calma"], [1.1, supuesto("nuestro")], ["digitígrado; acecha y embosca; trepa con las garras y nada muy bien: en Mamirauá vive 3–4 meses al año en las copas, cruzando a nado de árbol en árbol", real(`${JAG_W}; ${RAMALHO}`)], ["embosca y mata de un mordisco que atraviesa el cráneo o la nuca; en la várzea, perezosos, monos aulladores y caimanes", real(`${JAG_W}; ${RAMALHO}`)], { carrera: "galope" }),
  medidas: [
    med("rosetas negras con uno o varios puntos dentro (el leopardo no los tiene) sobre fondo amarillo leonado; vientre blanco", real(JAG_W)),
    med("cabeza ancha y la mordida más fuerte de los felinos para su tamaño: rompe caparazones y cráneos", real(JAG_W)),
    med("más robusto y de patas más cortas que el leopardo", real(JAG_W)),
    med("en Mamirauá, el único gran felino conocido que pasa meses seguidos en los árboles: crías incluidas", real(RAMALHO)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Uacarí blanco ────────────────────────────────────────────────────────────────────────────────────────────────────
const UAC_W = W("Bald_uakari");
const uacari = cuadrupedo({
  id: "uacari-blanco", nombre: "Uacarí blanco", latin: "Cacajao calvus calvus", donde: "las copas de la várzea de Mamirauá (solo vive aquí y cerca)",
  largo: dato(0.45, real(`${UAC_W}: 44–46 cm de cabeza y cuerpo de media, cola de ~15 cm, 2,75–3,45 kg`)),
  cabeza: { craneo: { l: 0.16, w: 0.17, h: 0.17 }, hocico: { l: 0.04, w: 0.09, h: 0.07 }, mandibula: { l: 0.13, w: 0.09, h: 0.05 }, ojo: 0.03, ojoEn: [0.5, 0.25, 0.92], orejas: { tam: [0.035, 0.04, 0.01] } },
  cuello: { l: 0.05, w: 0.12, h: 0.12 }, cuelloAlza: 0.6,
  toracica: { l: 0.3, w: 0.26, h: 0.26 }, lumbar: { l: 0.24, w: 0.22, h: 0.22 }, pelvis: { l: 0.14, w: 0.22, h: 0.2 },
  // La cola corta para un mono del Nuevo Mundo: un tercio del cuerpo, peluda y no prensil.
  cola: [{ l: 0.14, w: 0.06, h: 0.06 }, { l: 0.13, w: 0.06, h: 0.06 }], colaReposo: -0.9,
  delanteras: [0.1, 0.25, 0.24, 0.1], traseras: [0.25, 0.25, 0.15], grosorPata: 0.05, plantigrado: true,
  adornos: [
    // La cara calva roja (los capilares bajo la piel) y la frente sin pelo.
    { id: "cara", padre: "craneo", en: [0, 0, 0.16], tam: [0.13, 0.14, 0.012], color: "cara" },
    { id: "calva", padre: "craneo", en: [0, 0.086, 0.05], tam: [0.15, 0.01, 0.13], color: "cara" },
    // El pelo largo y lacio, blanco crema, que cuelga de los costados y los brazos.
    { id: "pelo-largo", padre: "columna-0", en: [0.13, -0.06, 0], tam: [0.02, 0.22, 0.3], color: "melena", espejo: true },
    { id: "pelo-largo-1", padre: "columna-1", en: [0.11, -0.05, -0.12], tam: [0.02, 0.2, 0.24], color: "melena", espejo: true },
    { id: "pelo-espalda", padre: "columna-0", en: [0, 0.14, -0.02], tam: [0.24, 0.03, 0.32], color: "melena" },
  ],
  paleta: { pelo: 0xeae2cc, cabeza: 0xd8382a, pies: 0x2a1a14, hocico: 0xd8382a, nariz: 0x8a1a14, mandibula: 0xd04030, ojo: 0xe0a030, parpado: 0xb02a20, cara: 0xe03a2a, melena: 0xf2ecd8, ...COMUN },
  movimiento: mov(["andar", "trepar", "correr", "comer", "alerta", "calma"], [2, supuesto("nuestro")], ["anda a cuatro patas por las ramas y salta entre las copas; en la crecida no baja nunca; en la vaciante baja al suelo a buscar semillas", real(UAC_W)], ["abre frutos duros y verdes con la mandíbula fuerte y los incisivos para comerse las semillas (67 % de lo que come)", real(UAC_W)], { carrera: "brinco" }),
  medidas: [
    med("cara calva escarlata: sin pigmento y con muchos capilares; se pone pálida si enferma", real(UAC_W)),
    med("pelaje largo y lacio, blanco crema en la subespecie blanca (C. c. calvus), la de Mamirauá", real(`${UAC_W}; ${W("Mamirauá_Sustainable_Development_Reserve")}`)),
    med("cola corta, la mitad del cuerpo o menos, no prensil", real(UAC_W)),
    med("anda sobre las palmas y las plantas (plantígrado); manos con pulgar", supuesto("nuestro, de fotos: como el macaco de explotados.ts")),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Capibara ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const CAP_W = W("Capybara");
const capibara = cuadrupedo({
  id: "capibara", nombre: "Capibara", latin: "Hydrochoerus hydrochaeris", donde: "las orillas y los prados de la várzea",
  largo: dato(1.2, real(`${CAP_W}: 1,06–1,34 m de cabeza y cuerpo, 50–62 cm a la cruz, 35–66 kg: el mayor roedor vivo`)),
  cabeza: { craneo: { l: 0.14, w: 0.13, h: 0.15 }, hocico: { l: 0.12, w: 0.11, h: 0.12 }, mandibula: { l: 0.2, w: 0.09, h: 0.04 }, ojo: 0.022, ojoEn: [0.95, 0.75, 0.5], orejas: { tam: [0.03, 0.035, 0.012] } },
  cuello: { l: 0.08, w: 0.15, h: 0.17 }, cuelloAlza: 0.15,
  toracica: { l: 0.32, w: 0.26, h: 0.3 }, lumbar: { l: 0.26, w: 0.25, h: 0.3 }, pelvis: { l: 0.12, w: 0.24, h: 0.28 },
  // Sin cola visible: un resto bajo el pelo.
  cola: [{ l: 0.02, w: 0.03, h: 0.03 }],
  delanteras: [0.08, 0.1, 0.09, 0.05], traseras: [0.12, 0.12, 0.08], grosorPata: 0.05, plantigrado: true, colaReposo: -1,
  adornos: [
    { id: "morrillo", padre: "hocico", en: [0, 0.065, 0.03], tam: [0.06, 0.012, 0.06], color: "morrillo" },
    { id: "incisivos", padre: "hocico", en: [0, -0.06, 0.11], tam: [0.035, 0.03, 0.01], color: "dientes" },
    { id: "membrana", padre: "mano-{l}", en: [0, -0.03, 0.02], tam: [0.05, 0.006, 0.05], color: "pies", espejo: true },
  ],
  paleta: { pelo: 0x8a6a48, cabeza: 0x8a6a48, pies: 0x5a4632, hocico: 0x7a5e40, nariz: 0x2a1e16, mandibula: 0x7a5e40, ojo: 0x1a1008, parpado: 0x6a5038, morrillo: 0x2a221a, dientes: 0xe8c070, ...COMUN },
  movimiento: mov(["andar", "correr", "nadar", "comer", "alerta", "calma"], [1.4, supuesto("nuestro")], ["anda y galopa sobre patas cortas con dedos medio palmeados; nada muy bien y aguanta hasta 5 minutos bajo el agua; descansa con solo los ojos, las orejas y la nariz fuera", real(CAP_W)], ["pace hierbas y plantas acuáticas al alba y al atardecer; se come sus heces de la mañana (cecotrofia) para digerir la celulosa", real(CAP_W)], { carrera: "galope" }),
  medidas: [
    med("cuerpo de barril, sin cola; ojos, orejas y narinas en lo alto de la cabeza, para mirar y respirar desde el agua", real(CAP_W)),
    med("pelo largo y áspero, pardo rojizo; dedos medio palmeados (cuatro delante, tres detrás)", real(CAP_W)),
    med("los machos, con una glándula olorosa negra y abultada sobre el hocico (el morrillo)", real(CAP_W)),
    med("incisivos anaranjados que crecen toda la vida", real(W("Rodent"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Charapa (tortuga arrau) ──────────────────────────────────────────────────────────────────────────────────────────
const CHA_W = W("Arrau_turtle");
const charapa = ampliar(
  cuadrupedo({
    id: "charapa", nombre: "Charapa (tortuga arrau)", latin: "Podocnemis expansa", donde: "los ríos, lagos y playas de arena de la várzea",
    largo: dato(0.7, real(`${CHA_W}: caparazón de hasta 1,07 m; las hembras adultas, 64–71 cm de media; los machos, 40–50 cm; hasta 90 kg`)),
    cabeza: { craneo: { l: 0.12, w: 0.11, h: 0.08 }, hocico: { l: 0.03, w: 0.07, h: 0.05 }, mandibula: { l: 0.13, w: 0.08, h: 0.025 }, ojo: 0.022, ojoEn: [0.95, 0.35, 0.6] },
    cuello: { l: 0.18, w: 0.09, h: 0.08 }, cuelloAlza: 0.1,
    toracica: { l: 0.45, w: 0.66, h: 0.22 }, lumbar: { l: 0.32, w: 0.7, h: 0.22 }, pelvis: { l: 0.14, w: 0.56, h: 0.2 },
    cola: [{ l: 0.06, w: 0.06, h: 0.04 }],
    delanteras: [0.04, 0.08, 0.08, 0.08], traseras: [0.08, 0.08, 0.1], grosorPata: 0.08, plantigrado: true, colaReposo: -0.3,
    paleta: { pelo: 0x4a4a3a, cabeza: 0x4e4e3c, hocico: 0x4e4e3c, nariz: 0x1a1a14, mandibula: 0x5a5a46, pies: 0x44443a, ojo: 0x14120e, parpado: 0x4e4e3c, boca: 0x7a4a40, lengua: 0xa06058, caparazon: 0x4a4a32, escudo: 0x2e2e20, plastron: 0xb0a070, garras: 0x2a2620, manchas: 0xc8b44a, membrana: 0x3a3a30 },
    movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], [0.5, supuesto("nuestro")], ["nada remando con las cuatro patas palmeadas; en tierra anda despacio y solo sale a asolearse y a poner en las playas", real(CHA_W)], ["come sobre todo frutos, semillas y hojas que caen al agua en el bosque inundado; a veces carroña", real(CHA_W)]),
    medidas: [
      med("la mayor tortuga de cuello de lado (pleurodira) de Sudamérica: esconde la cabeza doblando el cuello hacia un costado, no hacia dentro (aquí el cuello no se dobla de lado: aproximado)", real(`${CHA_W}; ${W("Pleurodira")}`)),
      med("caparazón ancho y aplanado, más ancho detrás; pardo, gris u oliva según las algas que lo cubren", real(CHA_W)),
      med("las crías y los machos, con manchas amarillas en la cabeza", real(W("Podocnemis"))),
      med("patas palmeadas con uñas", real(CHA_W)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: { "columna-0": { color: "caparazon" }, "columna-1": { color: "caparazon" }, pelvis: { color: "caparazon" } },
    huesos: [
      // El caparazón aplanado, más ancho detrás (expansa: «ensanchada»).
      { id: "caparazon-0", padre: "columna-0", rol: "adorno", en: [0, 0.02, -0.18], tam: [0.92, 0.16, 1.0], color: "caparazon" },
      { id: "caparazon-1", padre: "columna-0", rol: "adorno", en: [0, 0.13, -0.2], tam: [0.78, 0.1, 0.86], color: "caparazon" },
      { id: "caparazon-2", padre: "columna-0", rol: "adorno", en: [0, 0.2, -0.2], tam: [0.5, 0.06, 0.6], color: "caparazon" },
      { id: "caparazon-borde", padre: "columna-0", rol: "adorno", en: [0, -0.05, -0.2], tam: [0.96, 0.04, 1.04], color: "escudo" },
      ...[-0.45, -0.2, 0.05].map((z, i): Nuevo => ({ id: `escudo-${i}`, padre: "columna-0", rol: "adorno", en: [0, 0.235, z], tam: [0.24, 0.015, 0.02], color: "escudo" })),
      ...adornoPar("escudo-lado", "columna-0", [0.32, 0.16, -0.18], [0.1, 0.015, 0.02], "escudo"),
      { id: "plastron", padre: "columna-0", rol: "adorno", en: [0, -0.09, -0.18], tam: [0.66, 0.03, 0.9], color: "plastron" },
      ...adornoPar("mancha-cabeza", "craneo", [0.056, 0.02, 0.06], [0.004, 0.02, 0.04], "manchas"),
      { id: "mancha-frente", padre: "craneo", rol: "adorno", en: [0, 0.041, 0.07], tam: [0.04, 0.004, 0.04], color: "manchas" },
      ...garras({ mano: 0.08, pie: 0.1, g: 0.08, n: 4, largo: 0.02, pies: true }),
    ],
  },
);

// ── Hoatzín ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const HOA_W = W("Hoatzin");
const HOA_K = { l: 0.07, w: 0.065, h: 0.07 };
const hoatzin: Morfologia = {
  ...aveS3({
    id: "hoatzin", nombre: "Hoatzín", latin: "Opisthocomus hoazin", donde: "las ramas sobre el agua de la várzea",
    largo: [0.65, real(`${HOA_W}: 65 cm de largo total`)],
    envergadura: [0.9, supuesto("nuestro, de fotos: alas anchas y cortas, algo más que su largo (no hay una medida publicada a mano)")],
    craneo: HOA_K, pico: { l: 0.04, w: 0.035, h: 0.035 }, ojo: 0.018, ojoEn: [0.95, 0.2, 0.6],
    cuello: [{ l: 0.08, w: 0.05, h: 0.05 }, { l: 0.07, w: 0.045, h: 0.045 }],
    // El buche enorme (fermenta las hojas) ocupa el pecho: torácica alta y ancha.
    toracica: { l: 0.22, w: 0.17, h: 0.18 }, lumbar: { l: 0.12, w: 0.14, h: 0.14 }, pelvis: { l: 0.08, w: 0.12, h: 0.11 }, cola: { l: 0.06, w: 0.1, h: 0.04 },
    ala: [0.1, 0.12, 0.09], cuerda: [0.16, 0.16, 0.12], primaria: 0.18, punta: "redonda", rectriz: 0.3, formaCola: "redonda",
    patas: [0.07, 0.09, 0.06], grosorPata: 0.018, dedos: { largo: 0.05, garra: 0.01 },
    paleta: { plumas: 0x6a4a2a, vientre: 0xd8a868, remeras: 0x8a3a1a, rectrices: 0x3a2a1a, patas: 0x4a4a4a, pico: 0x2a2a2a, cabeza: 0x8a5a30, mandibula: 0x2a2a2a, parpado: 0x2a6ab8, ojo: 0x6a1010, cara: 0x2a7ad0, cresta: 0xb06a30, punta: 0xe8d4a0, pecho: 0xe8c898 },
    gestos: ["andar", "volar", "comer", "alerta", "calma"], paso: [1.6, supuesto("nuestro")], aleteo: [4, supuesto("nuestro")], amp: 0.7,
    marcha: ["trepa y anda torpe por las ramas, apoyándose en las alas; vuela mal, a trechos cortos, porque el buche le quita sitio al músculo del vuelo", real(HOA_W)], come: ["arranca hojas y brotes tiernos con el pico y los fermenta en el buche, como una vaca (fermentación en el intestino anterior)", real(`${HOA_W}; Grajal, Strahl, Parra, Domínguez y Neher 1989, Science 245: 1236`)],
    medidas: [
      med("cara sin plumas azul brillante, ojo granate y cresta de plumas rojizas y desflecadas", real(HOA_W)),
      med("dorso pardo con rayas claras, pecho crema, vientre y primarias rojizas; cola larga con la punta clara", real(HOA_W)),
      med("el buche enorme desplaza el esternón y los músculos del vuelo: vuela poco y mal", real(HOA_W)),
      med("los pollos tienen dos garras en cada ala para trepar de vuelta al nido", real(HOA_W)),
    ],
    mas: [
      // La cresta: plumas sueltas y largas que salen hacia arriba y atrás.
      ...[0, 1, 2, 3, 4].map((i): Nuevo => ({ id: `cresta-${i}`, padre: "craneo", rol: "adorno", en: [((i % 3) - 1) * 0.012, HOA_K.h * 0.5 + 0.02, HOA_K.l * (0.7 - i * 0.15)], reposo: [-0.5 - i * 0.1, 0, 0], centro: [0, 0.025, 0], tam: [0.006, 0.05, 0.008], color: "cresta" })),
      ...adornoPar("cara", "craneo", [HOA_K.w / 2 + 0.001, 0, HOA_K.l * 0.6], [0.003, 0.04, 0.045], "cara"),
      ...adornoPar("punta-cola", "cola", [0.03, 0, -0.06], [0.03, 0.01, 0.04], "punta"),
      { id: "buche", padre: "columna-0", rol: "adorno", en: [0, -0.04, 0.09], tam: [0.13, 0.12, 0.08], color: "pecho" },
    ],
  }),
  santuario: 1,
};

// ── Pirarucú ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const PIR_W = W("Arapaima_gigas");
function esqueletoPirarucu(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  // Largo y cilíndrico, la cabeza plana y huesuda, la boca hacia arriba.
  const segs = pez(add, { n: 8, tronco: 0.78, ancho: 0.13, alto: 0.15, cabeza: [0.12, 0.11, 0.17], ojo: 0.025, boca: 0.13, cola: [0.02, 0.12, 0.08] });
  // La dorsal y la anal, largas y muy atrás, casi juntas con la caudal: empujan como una sola cola.
  add(pieza("dorsal-larga", segs[6]!, "adorno", 0, [0, 0.06, 0], [0, 0.03, -0.04], [0.012, 0.06, 0.16], "rojo"));
  add(pieza("anal-larga", segs[6]!, "adorno", 0, [0, -0.06, 0], [0, -0.03, -0.04], [0.012, 0.06, 0.15], "rojo"));
  // Las escamas grandes, cada una con el borde rojo hacia la cola (pirarucú: «pez rojo»).
  segs.forEach((s, i) => {
    if (i < 3) return;
    for (const l of [-1, 1] as const) add(pieza(`escamas-${i}-${l < 0 ? "izq" : "der"}`, s, "adorno", l, [l * 0.13 * (1 - 0.7 * (i / 8)) * 0.5, 0, 0], [0, 0, 0], [0.004, 0.11 * (1 - 0.6 * (i / 8)), 0.06], i > 4 ? "rojo" : "escama"));
  });
  add(pieza("labio", "mandibula", "adorno", 0, [0, 0.01, 0.12], [0, 0, 0], [0.09, 0.012, 0.02], "piel"));
  return hs;
}
const pirarucu: Morfologia = {
  id: "pirarucu", nombre: "Pirarucú", latin: "Arapaima gigas", santuario: 1, donde: "los lagos y canales de la várzea de Mamirauá", plan: "segmentado",
  largo: dato(2.2, real(`${PIR_W}: normalmente ~2 m, hasta 4,5 m citados; adultos de hasta 200 kg`)),
  esqueleto: esqueletoPirarucu(),
  paleta: { piel: 0x4a5a4a, aleta: 0x3a3a30, ojo: 0xc0a040, escama: 0x6a7a66, rojo: 0xa03020 },
  movimiento: {
    gestos: NADA,
    pasoHz: dato(0.5, supuesto("nuestro: despacio, cerca del fondo y de la superficie")),
    marcha: dato("nada despacio ondulando la cola, con la dorsal y la anal atrás; cada 5–15 minutos sube a tragar aire con un sorbo ruidoso: respira con la vejiga como un pulmón y se ahoga si no sube", real(PIR_W)),
    come: dato("acecha peces y los aspira de golpe abriendo la boca; también come invertebrados, aves y frutos que caen al agua", real(PIR_W)),
  },
  medidas: [
    med("uno de los mayores peces de agua dulce del mundo", real(PIR_W)),
    med("gris verdoso; los machos maduros se ponen rojos hasta en el 70 % del cuerpo; las escamas de atrás, con borde rojo", real(PIR_W)),
    med("respira aire: la vejiga natatoria hace de pulmón", real(PIR_W)),
    med("cabeza plana y huesuda, con un órgano en la cabeza (mayor en los machos) que segrega para las crías", real(PIR_W)),
    med("el tronco en segmentos (el pez de santuario2-mas.ts); la dorsal y la anal, bloques largos atrás", supuesto("nuestro, de fotos")),
  ],
};

/** La fauna de la selva amazónica del 1 (la anaconda, aparte: anaconda.ts). Sus conductas: conductas-selva.ts. */
export const FAUNA_SELVA_MORF: readonly Morfologia[] = [boto, manati, caiman, jaguar, uacari, capibara, charapa, hoatzin, pirarucu];
