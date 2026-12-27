import { aveS3 } from "./santuario3-aves";
import { W, adornoPar, med, real, supuesto } from "./santuario3-comun";
import type { Morfologia } from "./tipos";

/**
 * TWO BIRDS THAT ARE ONLY INSIGNIAS OF THE KINGDOM OF CLOUDS (Berón 2026-12-27: «otros voladores que existan o hayan
 * existido y hayan sido afectados por los humanos»; docs/design/emblemas-y-protectores.md «Seis insignias por
 * santuario»): the passenger pigeon, extinct since 1914, and the white-rumped vulture, nearly so since the nineties. They
 * live in no sanctuary of ours: they fly with the dragon, and fight as insignias in the wars.
 */
const PM = W("Passenger_pigeon");
export const PALOMA_MIGRATORIA: Morfologia = aveS3({
  id: "paloma-migratoria", nombre: "Paloma migratoria", latin: "Ectopistes migratorius", donde: "Norteamérica, hasta 1914 (insignia)",
  largo: [0.4, real(`${PM}: el macho, 39–41 cm`)], envergadura: [0.62, supuesto("nuestro: la fuente no la da; en proporción a las otras palomas")],
  craneo: { l: 0.075, w: 0.075, h: 0.075 }, pico: { l: 0.045, w: 0.018, h: 0.018 }, ojo: 0.022, cuello: [{ l: 0.045, w: 0.075, h: 0.075 }, { l: 0.035, w: 0.07, h: 0.07 }],
  toracica: { l: 0.21, w: 0.15, h: 0.15 }, lumbar: { l: 0.08, w: 0.12, h: 0.11 }, pelvis: { l: 0.05, w: 0.1, h: 0.09 }, cola: { l: 0.03, w: 0.07, h: 0.026 },
  ala: [0.12, 0.14, 0.08], cuerda: [0.17, 0.17, 0.13], primaria: 0.46, punta: "punta", abanico: [0.5, 1.3], rectriz: 0.45, formaCola: "cuna",
  patas: [0.045, 0.07, 0.055], grosorPata: 0.014, dedos: { largo: 0.05, garra: 0.01 },
  paleta: { plumas: 0x6c7d93, vientre: 0xd08a6e, remeras: 0x4a4a50, rectrices: 0xe6e6e4, patas: 0xd0503c, pico: 0x1a1a1c, cabeza: 0x71849c, mandibula: 0x1a1a1c, parpado: 0x9a3a4a, bronce: 0xa8788a, blanco: 0xf2efe8, centro: 0x5a5652, mota: 0x1e1e22, ojo: 0xb01c30 },
  gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"], paso: [2.2, supuesto("nuestro")], aleteo: [6, supuesto("nuestro")], amp: 0.7, planeo: { diedro: 0.06, barrido: 0.15 },
  marcha: ["vuela deprisa en bandadas enormes; en tierra anda cabeceando", real(PM)],
  come: ["hayucos, bellotas y castañas, y bayas en verano", real(PM)],
  medidas: [
    med("cabeza gris azulada, dorso pizarra, pecho rojizo que aclara hacia el vientre blanco; el cuello, iridiscente", real(PM)),
    med("cola larga en cuña: las plumas de fuera blancas y las del centro pardo gris; motas negras en el ala", real(PM)),
    med("pico negro, patas rojas, iris carmín", real(PM)),
  ],
  cambiar: { cuello: { color: "bronce" }, "cobertoras-izq": { color: "plumas" }, "cobertoras-der": { color: "plumas" }, "rectriz-1-izq": { color: "centro" }, "rectriz-1-der": { color: "centro" } },
  mas: [
    { id: "vientre-blanco", padre: "columna-1", rol: "adorno", en: [0, -0.052, 0], tam: [0.09, 0.012, 0.08], color: "blanco" },
    ...[0, 1, 2].flatMap((i) => adornoPar(`mota-${i}`, "humero-{l}", [0.03 + i * 0.035, 0.009, -0.05 - (i % 2) * 0.05], [0.016, 0.004, 0.024], "mota")),
  ],
});

const BD = W("White-rumped_vulture");
export const BUITRE_DORSIBLANCO: Morfologia = aveS3({
  id: "buitre-dorsiblanco", nombre: "Buitre dorsiblanco bengalí", latin: "Gyps bengalensis", donde: "el sur de Asia (insignia)",
  largo: [0.85, real(`${BD}: 75–93 cm`)], envergadura: [2.2, real(`${BD}: 1,92–2,6 m`)],
  craneo: { l: 0.075, w: 0.065, h: 0.065 }, pico: { l: 0.065, w: 0.04, h: 0.052 }, ojo: 0.014, cuello: [{ l: 0.09, w: 0.055, h: 0.055 }, { l: 0.08, w: 0.045, h: 0.045 }],
  toracica: { l: 0.22, w: 0.18, h: 0.17 }, lumbar: { l: 0.1, w: 0.16, h: 0.15 }, pelvis: { l: 0.07, w: 0.14, h: 0.13 }, cola: { l: 0.04, w: 0.08, h: 0.03 },
  ala: [0.24, 0.28, 0.13], cuerda: [0.29, 0.3, 0.25], primaria: 0.7, punta: "dedos", rectriz: 0.26, formaCola: "cuadrada",
  patas: [0.08, 0.11, 0.1], grosorPata: 0.024, dedos: { largo: 0.075, garra: 0.02 },
  paleta: { plumas: 0x2c2725, vientre: 0x3a322e, remeras: 0x1e1b1a, rectrices: 0x1e1b1a, patas: 0x4a4442, pico: 0xb9bfc6, cabeza: 0xc08f84, mandibula: 0x6a6a70, parpado: 0xb07a72, cuello: 0xc08f84, gorguera: 0xf4f1ea, blanco: 0xf4f1ea, plata: 0x8d8c8c, ojo: 0x3a2014 },
  gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"], paso: [1, supuesto("nuestro")], aleteo: [1.6, supuesto("nuestro: aletea poco; sube en las térmicas")], amp: 0.4, planeo: { diedro: 0.06, barrido: 0 },
  marcha: ["espera a que el sol caliente el aire y sube en las térmicas sin batir las alas", real(BD)],
  come: ["solo carroña: entre muchos limpian un buey en unos 20 minutos", real(BD)],
  medidas: [
    med("cuerpo negro con el lomo bajo, el obispillo y el revés del ala blancos; las secundarias, gris plata", real(BD)),
    med("cabeza y cuello sin plumas, rosados; gorguera blanca; pico plateado", real(BD)),
    med("alas anchas con las primarias de fuera separadas como dedos; cola corta", supuesto("de fotos de Gyps")),
  ],
  cambiar: { cuello: { color: "cuello" }, "cuello-1": { color: "cuello" }, "secundarias-izq": { color: "plata" }, "secundarias-der": { color: "plata" } },
  mas: [
    { id: "gorguera", padre: "columna-0", rol: "adorno", en: [0, 0.07, 0.1], tam: [0.17, 0.06, 0.07], color: "gorguera" },
    { id: "obispillo", padre: "columna-1", rol: "adorno", en: [0, 0.076, -0.02], tam: [0.13, 0.008, 0.1], color: "blanco" },
    ...["humero", "radio-cubito"].flatMap((h) => adornoPar(`reves-${h}`, `${h}-{l}`, [0.12, -0.016, -0.05], [0.2, 0.006, 0.09], "blanco")),
  ],
});

export const AVES_INSIGNIA: readonly Morfologia[] = [PALOMA_MIGRATORIA, BUITRE_DORSIBLANCO];
/** Those that are insignias and nothing else: no fauna of any sanctuary, no shape to take. */
export const SOLO_INSIGNIA: ReadonlySet<string> = new Set(AVES_INSIGNIA.map((m) => m.id));
