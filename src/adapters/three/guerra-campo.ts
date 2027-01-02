import * as THREE from "three";
import { HABITATS, MAPA } from "@modules/macrocosmos/data/mapa";
import { ANILLOS } from "@modules/macrocosmos/data/partida";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { AGUA, BOSQUE, COMANDANTE_AGUA, LIBRE, MONTANA, SECO, azar, ruido, type HabitatCampo, type Terreno } from "@modules/macrocosmos/domain/terreno";
import { abanico, acai, aguja, araucaria, arbolEscamas, arbolSellos, ceiba, cicada, colaCaballo, conosPardos, cristales, flores, heliconia, helecho, helechoArboreo, helechoBajo, islote, junta, magnolia, mata, nubeBaja, pino, pintada, secuoya, seta, tronco, victoriaRegia } from "./guerra-formas";
import { GUARIDAS, baobab, lirio } from "./guerra-guaridas";
import type { NieblaVista } from "./guerra-niebla";

/**
 * THE WAR'S FIELD, DRAWN (docs/design/macrocosmos.md §7.1): the ground of the match's own terrain (terreno.ts), its
 * mountains raised where one cannot walk, its woods grown where one cannot either, what grows on the open land, and round
 * it all the natural catastrophe that closes every sanctuary. Each stretch wears the biome of the side whose land it is
 * (Berón's template: «el campo de batalla junta sus biomas solo»). Cut in tiles: only those in view are drawn.
 */
interface Bioma {
  readonly suelo: readonly [number, number, number];
  readonly claro: number;
  readonly bosque: number;
  /** The mountain's foot, its side and its top. */
  readonly monte: readonly [number, number, number];
  readonly muro: number;
  /** Its rock in layers, one colour each, from the foot up (the walls of a gorge). */
  readonly estratos?: readonly number[];
}
export const BIOMAS: Readonly<Record<string, Bioma>> = {
  sabana: { suelo: [0xc2a15b, 0xa98a48, 0x93994a], claro: 0xb08c5c, bosque: 0x6f7a34, monte: [0x8a6a48, 0x9c7a5a, 0xcbb592], muro: 0x57506a },
  "polo-dragon": { suelo: [0xc9d8e2, 0xafcbdb, 0x9db6a4], claro: 0xa3bccb, bosque: 0x8db9cf, monte: [0x57616e, 0x77869a, 0xf6fbff], muro: 0xdfeaf2 },
  // The kingdom of clouds (Terreno-Nubes_v01): lush green with lilac in flower, cliffs of pale grey rock in ledges, white cloud at their top.
  reino: { suelo: [0x6f9e3c, 0x86ab4c, 0x9a8cbc], claro: 0x93ad5c, bosque: 0x4f8f34, monte: [0x8b8792, 0xa9a4ae, 0xc4c8da], muro: 0xb9cdf2, estratos: [0x8b8792, 0x7fae45, 0xa39eaa, 0x8fb64f, 0xb5b0bb, 0xc4c8da] },
  // The Hunza–Nagar gorge, the land the clouds had before: dust and artemisia, walls of ochre, rust and grey, snow on top.
  karakorum: { suelo: [0xbfa884, 0xa28d6b, 0x9a9a68], claro: 0xb99c76, bosque: 0x6f7a4c, monte: [0x86624a, 0xa87c58, 0xf1f4f7], muro: 0x74809f, estratos: [0x8a5f45, 0xb98a5e, 0x9a6b4e, 0xc9a273, 0x8d7f74, 0xb9aa98] },
  // The trench's floor: pale brown ooze and dark lava under the water's blue (guerra-niebla.ts tints it), reefs of coral rock.
  fondo: { suelo: [0x9c9a86, 0x827f74, 0x6f8584], claro: 0xb3ad96, bosque: 0x5a6f70, monte: [0x3c4450, 0x566470, 0xb98a86], muro: 0x14405a },
  // The oasis inside the earth, of Berón's plates: golden moss on brown rock, turquoise glow and patches of violet mycelium; walls of dark rock with gold in them.
  oasis: { suelo: [0xb98a4a, 0x3f7f7a, 0x8a5fa0], claro: 0xc79a5c, bosque: 0x4a3a62, monte: [0x43344e, 0x6d5468, 0xc79a5a], muro: 0x2c2038, estratos: [0x43344e, 0x5c465c, 0x8a6a58, 0x54405e, 0xb08850, 0x6a5068] },
  // Hell Creek (the terrain's plate of earth medio): fern green with pink in flower, hills banded in ochre, rose and cream.
  "earth-medium": { suelo: [0x6f9440, 0x87a84e, 0xa88a58], claro: 0xa98d5c, bosque: 0x456f34, monte: [0x9a6a4a, 0xc49468, 0xe6cfa4], muro: 0xb9c4bd, estratos: [0x9a6248, 0xd0a070, 0xb87858, 0xe4c898, 0xc08a84, 0xa87452] },
  // The flooded forest of Mamirauá: dark wet green, red earth of the cut banks.
  selva: { suelo: [0x4f7f36, 0x3f6a2e, 0x7a6a40], claro: 0x94784a, bosque: 0x2c5a2c, monte: [0x8a5a3c, 0x5f7a3a, 0x3f7a34], muro: 0xa9b8a8 },
};
const bioma = (id: string): Bioma => BIOMAS[id] ?? BIOMAS.sabana!;

/**
 * How each habitat looks (`id` of santuarios-guerra.ts `habitats`), as in its sanctuary's own scene: its ground, the
 * shore of its core, its water, and whether nothing grows on it (ice, gravel, scree, snow). Colours, ours.
 */
interface Paisaje { readonly suelo: number; readonly orilla?: number; readonly agua?: number; readonly pelado?: boolean }
export const PAISAJES: Readonly<Record<string, Paisaje>> = {
  // The savanna (sabana-map.md): the pool with its ring of mud, the short green grass, the dry open plain.
  charca: { suelo: 0x8f9a4c, orilla: 0x6b5a3e, agua: 0x4c8a96 },
  pradera: { suelo: 0x9fae4f },
  acacias: { suelo: 0xb09a55 },
  kopje: { suelo: 0xb39263, orilla: 0x9a8062 },
  llano: { suelo: 0xd2b76c },
  "baobab-hueco": { suelo: 0x8a5a3c, orilla: 0x5c3f33 },
  // The pole (polo.md): the pack ice with its breathing hole, the moss tundra, the scree, the snowdrift, the gravel beach.
  respiradero: { suelo: 0xd3e4ee, orilla: 0xb3d6e6, agua: 0x17394b, pelado: true },
  tundra: { suelo: 0x87975a },
  pedrera: { suelo: 0x8b8d90, pelado: true },
  guarida: { suelo: 0xd9e6ee, orilla: 0xc6d8e3, pelado: true },
  playa: { suelo: 0x8d8576, pelado: true },
  "jardin-verano": { suelo: 0x5f8f4a, orilla: 0x4b7a3f },
  // The clouds' (Terreno-Nubes_v01, H01–H05): the lagoons, the meadow of wind and flowers, the cloud forest, the cliffs with their crystals, the tableland.
  "humedal-nubes": { suelo: 0x6fae4a, orilla: 0x8fbf6a, agua: 0x2fb4d6 },
  "pradera-viento": { suelo: 0xb4cf58 },
  "bosque-niebla": { suelo: 0x4f8a3c },
  "farallones-nubes": { suelo: 0xa7a2aa, orilla: 0x8f8a98 },
  "meseta-nubes": { suelo: 0x9fb870 },
  // The gorge (bioma-s3.md, its first scene): the river's milky pool, the alpine meadow, the pine wood, the cliff, the scree.
  remanso: { suelo: 0x8f9c5e, orilla: 0xa9a08c, agua: 0x4fa3a5 },
  "pradera-alpina": { suelo: 0x7f9f4e },
  pinar: { suelo: 0x8a8354 },
  farallon: { suelo: 0xa89478, orilla: 0x8a7a68 },
  canchal: { suelo: 0x96908a, pelado: true },
  "nido-gigante": { suelo: 0x6d6a48, orilla: 0x57503f },
  "tronco-hueco": { suelo: 0x5d6a38, orilla: 0x4a3a28 },
  // The trench's floor (santuario2.md, fondo-hadal.ts): the open hatch and its light, the field of xenophyophores, the fall of carrion, the vents, the pillow lava.
  compuerta: { suelo: 0xa9a88f, orilla: 0x8f9aa0, agua: 0x7fe6f2, pelado: true },
  xenofioforos: { suelo: 0xb5ab8c },
  carrona: { suelo: 0x8f8878 },
  chimeneas: { suelo: 0x6b5c50, orilla: 0xc07a3c },
  volcan: { suelo: 0x3f434a, pelado: true },
  "lirios-gigantes": { suelo: 0x5d4f78, orilla: 0x7c5f96 },
  // The oasis (Berón's plates, macrocosmos.md §7.9): the hot spring's turquoise pool in its basin of travertine, the wood of mushrooms on its mycelium, the terraces, the roost, the garden of crystal.
  "lago-termal": { suelo: 0xd8b26c, orilla: 0xf0d79a, agua: 0x2fc4cc },
  "bosque-hongos": { suelo: 0x8a6a9e },
  terrazas: { suelo: 0xe6c27c, pelado: true },
  percha: { suelo: 0x7a6474, orilla: 0x5a4a60 },
  "jardin-cristal": { suelo: 0x6a5a92 },
  "hongo-madre": { suelo: 0x4f2f7a, orilla: 0x7d49b8 },
  // Hell Creek (earth-medium/data/cretacico.ts, E01–E04): the lagoon, the plain of ferns, the conifer wood's needles, the banded hills, the magnolias, the mother redwood.
  "laguna-cretacica": { suelo: 0x7f9c4c, orilla: 0xa08c5e, agua: 0x3f8f8a },
  "llanura-helechos": { suelo: 0x8fb848 },
  "bosque-coniferas": { suelo: 0x6a6a3c },
  "colinas-franjas": { suelo: 0xcaa070, orilla: 0xb07a5c, pelado: true },
  "claro-magnolias": { suelo: 0x94b058 },
  "secuoya-madre": { suelo: 0x5f5a34, orilla: 0x5a3626 },
  // The Amazon's (selva/domain/secciones.ts): the black water, the levee's grass, the wood's floor, the beach under the cut bank, the swamp, the mother kapok.
  "lago-varzea": { suelo: 0x5f8a3c, orilla: 0x6a5a38, agua: 0x1f3a34 },
  restinga: { suelo: 0x86a848 },
  sumauma: { suelo: 0x4a5f2e },
  "playa-charapa": { suelo: 0xdcc894, orilla: 0xb0704a, pelado: true },
  chavascal: { suelo: 0x4a5a38 },
  "ceiba-madre": { suelo: 0x3f5a2c, orilla: 0x4a4028 },
};

/**
 * What stands on each kind of ground of a biome: its shape, how many per cell, and its smallest and largest scale. Few
 * triangles: there are thousands. With `habitat`, only in that one (`cerca`: within so many metres of its core's edge);
 * without, everywhere but in the habitats where nothing grows.
 */
interface Cosa { readonly en: number; readonly forma: () => THREE.BufferGeometry; readonly por: number; readonly min: number; readonly max: number; readonly habitat?: string; readonly cerca?: number }
const COSAS: Readonly<Record<string, readonly Cosa[]>> = {
  sabana: [
    // Umbrella acacias (Vachellia tortilis), the wood of the Serengeti.
    { en: BOSQUE, por: 0.27, min: 1, max: 1.6, forma: () => junta([tronco(0.3, 0.55, 5.6, 0x5f4630), mata(3.9, 6.2, 0, 0, 0.3, 0x8a9440), mata(2.6, 5.4, 2, 1, 0.34, 0x5f7a2c)]) },
    // Rounder trees and thickets between them (Commiphora, Balanites).
    { en: BOSQUE, por: 0.16, min: 0.8, max: 1.5, forma: () => junta([tronco(0.35, 0.6, 3.4, 0x6b5138), mata(2.6, 4.4, 0, 0, 0.85, 0x66762f), mata(1.9, 3.4, -1.6, 0.9, 0.8, 0x74893a)]) },
    // A baobab here and there.
    { en: BOSQUE, por: 0.012, min: 1.1, max: 1.7, forma: () => junta([tronco(1.5, 2.3, 7.5, 0x9a7f66, 7), mata(2.4, 8.8, 2.6, 0, 0.5, 0x7d8d3e), mata(2.4, 9, -2, 1.8, 0.5, 0x6d8037), mata(2.1, 9.2, -0.8, -2.4, 0.5, 0x7d8d3e)]) },
    { en: LIBRE, por: 0.16, min: 0.7, max: 1.5, forma: () => junta(Array.from({ length: 4 }, (_, i) => pintada(new THREE.ConeGeometry(0.17, 1.6, 3, 1, true).rotateX(0.35 * Math.cos(i * 1.6)).rotateZ(0.35 * Math.sin(i * 1.6)).translate(Math.sin(i * 1.6) * 0.4, 0.6, Math.cos(i * 1.6) * 0.4), i % 2 ? 0xd6b45e : 0xa9a04c))) },
    // Low bushes, which do not stop anyone.
    { en: LIBRE, por: 0.018, min: 0.6, max: 1.1, forma: () => junta([mata(1.1, 0.6, 0, 0, 0.8, 0x74863a), mata(0.8, 0.5, 1, 0.4, 0.8, 0x5f7a2c)]) },
    { en: MONTANA, por: 0.05, min: 1.2, max: 3, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.3, 1, 1), 0x8f7a62) },
    // The pool's reeds, on its shore.
    { en: LIBRE, habitat: "charca", cerca: 6, por: 0.55, min: 0.8, max: 1.4, forma: () => junta(Array.from({ length: 5 }, (_, i) => pintada(new THREE.ConeGeometry(0.14, 2.6, 3, 1, true).rotateZ(0.16 * Math.sin(i * 2.2)).translate(Math.sin(i * 2.4) * 0.6, 1.2, Math.cos(i * 2.4) * 0.6), i % 2 ? 0x7f9a44 : 0x9aa652))) },
    // Open acacia woodland, where the giraffes browse: one walks between the trees.
    { en: LIBRE, habitat: "acacias", por: 0.06, min: 1.1, max: 1.7, forma: () => junta([tronco(0.3, 0.55, 5.6, 0x5f4630), mata(3.9, 6.2, 0, 0, 0.3, 0x8a9440), mata(2.6, 5.4, 2, 1, 0.34, 0x5f7a2c)]) },
    // Granite blocks at the foot of the kopje.
    { en: LIBRE, habitat: "kopje", cerca: 7, por: 0.3, min: 0.9, max: 2.4, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.2, 0.9, 1), 0xa08a70) },
    // Termite mounds on the open plain.
    { en: LIBRE, habitat: "llano", por: 0.012, min: 0.8, max: 1.5, forma: () => junta([pintada(new THREE.ConeGeometry(0.9, 2.8, 5, 1, true).translate(0, 1.4, 0), 0xa8683f), pintada(new THREE.ConeGeometry(0.5, 1.5, 4, 1, true).translate(0.7, 0.75, 0.3), 0x9a5c38)]) },
    // The lair of the abomination: smaller baobabs round the great one, and acacia thorns.
    { en: LIBRE, habitat: "baobab-hueco", por: 0.022, min: 0.7, max: 1.1, forma: () => baobab(7) },
    { en: LIBRE, habitat: "baobab-hueco", por: 0.12, min: 0.7, max: 1.4, forma: () => junta([0, 1, 2, 3].map((i) => aguja(0.16, 2.4, Math.sin(i * 1.7) * 0.4, Math.cos(i * 1.7) * 0.4, 0.7 * Math.sin(i * 2.3), i % 2 ? 0xe6dcc0 : 0x8a6a4a))) },
  ],
  "polo-dragon": [
    // No tree grows at Hinlopen: what closes the way there is a wood of seracs, the needles of a broken glacier.
    { en: BOSQUE, por: 0.3, min: 0.9, max: 1.8, forma: () => junta([aguja(1.5, 7.5, 0, 0, 0.08, 0xd8edf7), aguja(1.1, 5, 1.7, 0.6, -0.2, 0xa8d6ea), aguja(0.9, 4, -1.4, 1, 0.25, 0xf4fafd)]) },
    { en: BOSQUE, por: 0.14, min: 0.8, max: 1.5, forma: () => junta([pintada(new THREE.BoxGeometry(2.4, 3.4, 1.6).rotateZ(0.3).rotateY(0.6).translate(0, 1.4, 0), 0xbfe2f1), aguja(0.9, 3.6, 1.6, -0.8, -0.3, 0x8fc7e0)]) },
    // Tundra: cushions of moss and polar willow, and Svalbard poppies.
    { en: LIBRE, por: 0.06, min: 0.6, max: 1.5, forma: () => junta([mata(1, 0.12, 0, 0, 0.3, 0x7f9a5a), mata(0.7, 0.1, 1, 0.5, 0.3, 0x9a8f4e)]) },
    { en: LIBRE, por: 0.035, min: 0.8, max: 1.4, forma: () => junta([mata(0.6, 0.1, 0, 0, 0.3, 0x6f8f55), ...[0, 1, 2].map((i) => mata(0.24, 0.8 + i * 0.12, Math.sin(i * 2.1) * 0.5, Math.cos(i * 2.1) * 0.5, 0.6, i ? 0xf6e27a : 0xfdfbe8))]) },
    { en: LIBRE, por: 0.012, min: 0.5, max: 1.1, forma: () => pintada(new THREE.IcosahedronGeometry(1.5, 0).scale(1.2, 0.8, 1), 0xd8edf7) },
    { en: MONTANA, por: 0.05, min: 1.2, max: 3, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.2, 1.1, 1), 0x66707e) },
    // Pressure ridges on the pack ice, and the cone of ice round the breathing hole.
    { en: LIBRE, habitat: "respiradero", por: 0.035, min: 0.7, max: 1.4, forma: () => junta([pintada(new THREE.BoxGeometry(2.2, 1.2, 1).rotateZ(0.35).rotateY(0.5).translate(0, 0.4, 0), 0xcfe6f2), pintada(new THREE.BoxGeometry(1.4, 0.9, 0.9).rotateZ(-0.3).translate(1.3, 0.3, 0.4), 0xa9d3e6)]) },
    { en: LIBRE, habitat: "respiradero", cerca: 3, por: 0.5, min: 0.7, max: 1.1, forma: () => pintada(new THREE.ConeGeometry(1.3, 0.9, 6, 1, true).translate(0, 0.35, 0), 0xdcedf5) },
    // Purple saxifrage in flower on the moss.
    { en: LIBRE, habitat: "tundra", por: 0.14, min: 0.7, max: 1.4, forma: () => junta([mata(0.9, 0.12, 0, 0, 0.3, 0x6f8f55), mata(0.45, 0.3, 0.3, 0.2, 0.5, 0xb05fa8), mata(0.35, 0.28, -0.4, -0.2, 0.5, 0xc77bc0)]) },
    // The scree's stones, and a green mound over the foxes' den.
    { en: LIBRE, habitat: "pedrera", por: 0.4, min: 0.5, max: 1.5, forma: () => pintada(new THREE.IcosahedronGeometry(0.8, 0).scale(1.2, 0.7, 1), 0x74787d) },
    { en: LIBRE, habitat: "pedrera", cerca: 9, por: 0.3, min: 1, max: 1.6, forma: () => mata(2.2, 0.2, 0, 0, 0.45, 0x7f9a5a) },
    // Drifted snow by the den (little, and low: a white heap looks like a bear).
    { en: LIBRE, habitat: "guarida", por: 0.03, min: 0.6, max: 1.1, forma: () => pintada(new THREE.IcosahedronGeometry(1.4, 0).scale(1.4, 0.45, 1), 0xffffff) },
    // Pebbles and driftwood on the beach.
    { en: LIBRE, habitat: "playa", por: 0.3, min: 0.5, max: 1.2, forma: () => pintada(new THREE.IcosahedronGeometry(0.5, 0).scale(1.2, 0.6, 1), 0x6f6a60) },
    { en: LIBRE, habitat: "playa", por: 0.02, min: 0.8, max: 1.4, forma: () => tronco(0.22, 0.3, 4.5, 0xb9ab96).rotateZ(Math.PI / 2).translate(0, 0.25, 0) },
    // The lair of the abomination: the summer garden, all moss, saxifrage and poppies.
    { en: LIBRE, habitat: "jardin-verano", por: 0.3, min: 0.8, max: 1.6, forma: () => junta([mata(0.9, 0.12, 0, 0, 0.3, 0x6fa04a), mata(0.5, 0.32, 0.3, 0.2, 0.5, 0xb84fb0), mata(0.4, 0.3, -0.5, -0.2, 0.5, 0xd07ac8)]) },
    { en: LIBRE, habitat: "jardin-verano", por: 0.25, min: 0.9, max: 1.6, forma: () => junta([mata(0.6, 0.1, 0, 0, 0.3, 0x5f8f45), ...[0, 1, 2].map((i) => mata(0.3, 0.9 + i * 0.12, Math.sin(i * 2.1) * 0.5, Math.cos(i * 2.1) * 0.5, 0.6, 0xffdf4a))]) },
  ],
  fondo: [
    // Its woods: bamboo and black coral (Keratoisis, Bathypathes), sea fans and glass sponges on their stalks (Hyalonema).
    { en: BOSQUE, por: 0.26, min: 0.9, max: 1.7, forma: () => abanico(0xe88a8a, 0xb8546a) },
    { en: BOSQUE, por: 0.16, min: 0.9, max: 1.6, forma: () => abanico(0xe9c27a, 0xa8743c) },
    { en: BOSQUE, por: 0.12, min: 0.9, max: 1.6, forma: () => junta([tronco(0.14, 0.2, 4.4, 0xdfe9ea), pintada(new THREE.CylinderGeometry(1.5, 0.6, 2.6, 7, 1, true).translate(0, 5.4, 0), 0xf0f6f2), mata(0.9, 1, 0.6, 0.4, 0.5, 0x7a6f8a)]) },
    { en: MONTANA, por: 0.07, min: 0.8, max: 1.8, forma: () => abanico(0xd8748a, 0x8a4a6a) },
    { en: MONTANA, por: 0.05, min: 1, max: 2.4, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.3, 1, 1), 0x4a5560) },
    // On the open ooze: sea lilies (Bathycrinus), sea pens (Umbellula) and nodules.
    { en: LIBRE, por: 0.03, min: 0.8, max: 1.4, forma: () => junta([tronco(0.07, 0.1, 2.2, 0xe6dcc0), ...[0, 1, 2, 3, 4].map((i) => pintada(new THREE.ConeGeometry(0.12, 1.3, 3, 1, true).translate(0, 0.65, 0).rotateZ(0.7).rotateY(i * 1.257).translate(0, 2.1, 0), 0xf0d9a0))]) },
    { en: LIBRE, por: 0.02, min: 0.8, max: 1.3, forma: () => junta([tronco(0.06, 0.12, 3, 0xcfd6e6), mata(0.55, 3.1, 0, 0, 0.8, 0xb46ad0)]) },
    { en: LIBRE, por: 0.05, min: 0.4, max: 1, forma: () => pintada(new THREE.IcosahedronGeometry(0.6, 0).scale(1.2, 0.7, 1), 0x3a3a3e) },
    // The hatch's rim of lamps.
    { en: LIBRE, habitat: "compuerta", cerca: 3, por: 0.4, min: 0.8, max: 1.1, forma: () => junta([tronco(0.3, 0.45, 1.4, 0x8a97a0), mata(0.45, 1.6, 0, 0, 1, 0xfff2b0)]) },
    // Xenophyophores: giant single cells, crumpled fans of their own mud.
    { en: LIBRE, habitat: "xenofioforos", por: 0.4, min: 0.7, max: 1.5, forma: () => junta([0, 1, 2].map((i) => mata(0.8, 0.5, Math.sin(i * 2.1) * 0.6, Math.cos(i * 2.1) * 0.6, 0.9, i ? 0xd2c49a : 0xe2d6b0))) },
    // What is left of a whale: ribs and vertebrae.
    { en: LIBRE, habitat: "carrona", por: 0.013, min: 1, max: 1.7, forma: () => junta([pintada(new THREE.CylinderGeometry(0.3, 0.12, 9, 5).rotateX(Math.PI / 2).translate(0, 0.5, 1), 0xd8cfb4), mata(1, 0.7, 0, -4.6, 0.6, 0xe9e2cc), ...[0, 1, 2, 3, 4].map((i) => pintada(new THREE.TorusGeometry(1.9 - i * 0.22, 0.15, 4, 9, Math.PI).translate(0, 0.1, i * 1.2 - 2.6), 0xe9e2cc))]) },
    { en: LIBRE, habitat: "carrona", por: 0.12, min: 0.5, max: 1, forma: () => pintada(new THREE.CylinderGeometry(0.5, 0.5, 0.7, 6).rotateX(1.2).translate(0, 0.3, 0), 0xd8cfb4) },
    // Black smokers with their tube worms.
    { en: LIBRE, habitat: "chimeneas", cerca: 12, por: 0.16, min: 0.8, max: 1.7, forma: () => junta([tronco(0.5, 1.3, 5.4, 0x4a3a34, 6), tronco(0.35, 0.8, 3.4, 0x6a4a38, 5).translate(1.3, 0, 0.4), mata(0.5, 5.6, 0, 0, 1, 0xff9a4a)]) },
    { en: LIBRE, habitat: "chimeneas", por: 0.1, min: 0.7, max: 1.3, forma: () => junta([0, 1, 2, 3].flatMap((i) => [tronco(0.1, 0.12, 1.4 + i * 0.25, 0xf2ece0).translate(Math.sin(i * 1.7) * 0.4, 0, Math.cos(i * 1.7) * 0.4), mata(0.2, 1.5 + i * 0.25, Math.sin(i * 1.7) * 0.4, Math.cos(i * 1.7) * 0.4, 1.3, 0xd8382e)])) },
    // Pillow lava, glowing in its cracks here and there.
    { en: LIBRE, habitat: "volcan", por: 0.34, min: 0.6, max: 1.6, forma: () => junta([mata(1, 0.2, 0, 0, 0.55, 0x2c3036), mata(0.8, 0.2, 1.1, 0.5, 0.55, 0x3a3f46)]) },
    { en: LIBRE, habitat: "volcan", por: 0.03, min: 0.7, max: 1.3, forma: () => junta([mata(1, 0.2, 0, 0, 0.5, 0x2c3036), mata(0.5, 0.45, 0.2, 0.3, 0.6, 0xff6a2a)]) },
    // The lair of the abomination: lesser lilies, sea pens and xenophyophores round the giant one.
    { en: LIBRE, habitat: "lirios-gigantes", por: 0.05, min: 0.8, max: 1.5, forma: () => lirio(5.5, 0xf0d9a0, 0xe08ab0) },
    { en: LIBRE, habitat: "lirios-gigantes", por: 0.08, min: 1, max: 1.8, forma: () => junta([tronco(0.08, 0.16, 3, 0xcfd6e6), mata(0.65, 3.1, 0, 0, 0.8, 0xc77af0)]) },
    { en: LIBRE, habitat: "lirios-gigantes", por: 0.14, min: 0.7, max: 1.4, forma: () => junta([0, 1, 2].map((i) => mata(0.8, 0.5, Math.sin(i * 2.1) * 0.6, Math.cos(i * 2.1) * 0.6, 0.9, i ? 0xd2c49a : 0xe2d6b0))) },
  ],
  oasis: [
    // Its woods: giant mushrooms, violet and amber, as in the plates.
    { en: BOSQUE, por: 0.24, min: 0.9, max: 1.8, forma: () => seta(6.2, 3.8, 0x8a4fc0, 0xc79af0) },
    { en: BOSQUE, por: 0.16, min: 0.8, max: 1.5, forma: () => seta(4.4, 3, 0xe08a34, 0xffd98a) },
    { en: BOSQUE, por: 0.16, min: 0.7, max: 1.3, forma: () => junta([seta(3, 1.7, 0x38b8b0, 0xa8fff0), seta(2, 1.2, 0x5a6fd0, 0xb8c8ff).translate(1.8, 0, 0.8)]) },
    // On its rock: stalagmites of travertine and veins of amethyst.
    { en: MONTANA, por: 0.08, min: 0.9, max: 2.2, forma: () => junta([aguja(0.9, 6, 0, 0, 0.04, 0xd9ad66), aguja(0.6, 3.6, 1.3, 0.4, -0.08, 0xc08f50), aguja(0.5, 2.8, -1, 0.7, 0.1, 0xe9c88a)]) },
    { en: MONTANA, por: 0.03, min: 0.8, max: 1.7, forma: () => cristales(0x9a5fe0, 0xd3b0ff) },
    // On the open ground: tufts that glow, violet flowers and small stalagmites.
    { en: LIBRE, por: 0.1, min: 0.8, max: 1.7, forma: () => junta([0, 1, 2, 3, 4].flatMap((i) => [tronco(0.05, 0.08, 1.3 + (i % 3) * 0.45, 0x7ff0e4, 3).translate(Math.sin(i * 1.9) * 0.6, 0, Math.cos(i * 1.9) * 0.6), mata(0.24, 1.35 + (i % 3) * 0.45, Math.sin(i * 1.9) * 0.6, Math.cos(i * 1.9) * 0.6, 0.7, i % 2 ? 0xc8fff8 : 0x5ff2e2)])) },
    { en: LIBRE, por: 0.045, min: 0.7, max: 1.3, forma: () => junta([mata(0.8, 0.15, 0, 0, 0.35, 0x4a8a78), ...[0, 1, 2].map((i) => mata(0.26, 0.55 + i * 0.1, Math.sin(i * 2.1) * 0.5, Math.cos(i * 2.1) * 0.5, 0.7, i ? 0xb77ae8 : 0xe6b8ff))]) },
    { en: LIBRE, por: 0.02, min: 0.6, max: 1.3, forma: () => junta([aguja(0.6, 2.6, 0, 0, 0.03, 0xe8c67c), aguja(0.4, 1.6, 0.8, 0.3, -0.06, 0xc9a05c)]) },
    // Dark stones under gold moss.
    { en: LIBRE, por: 0.03, min: 0.6, max: 1.4, forma: () => junta([pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.3, 0.7, 1), 0x4a3a44), mata(0.8, 0.45, 0.1, 0, 0.4, 0xd8a83a)]) },
    // Lips of travertine round the pool, one over another.
    { en: LIBRE, habitat: "lago-termal", cerca: 5, por: 0.5, min: 0.8, max: 1.3, forma: () => junta([pintada(new THREE.CylinderGeometry(1.7, 1.9, 0.5, 9).translate(0, 0.2, 0), 0xf0d79a), pintada(new THREE.CylinderGeometry(1.4, 1.4, 0.12, 9).translate(0, 0.48, 0), 0x46d6da)]) },
    // One walks between the giant mushrooms.
    { en: LIBRE, habitat: "bosque-hongos", por: 0.06, min: 0.9, max: 1.5, forma: () => seta(5.2, 3, 0x8a4fc0, 0xc79af0) },
    { en: LIBRE, habitat: "bosque-hongos", por: 0.05, min: 0.8, max: 1.3, forma: () => seta(2.6, 1.5, 0xe08a34, 0xffd98a) },
    // Terraces of hot spring, low, each with its water.
    { en: LIBRE, habitat: "terrazas", por: 0.13, min: 0.8, max: 1.7, forma: () => junta([0, 1, 2].flatMap((i) => [pintada(new THREE.CylinderGeometry(3 - i * 0.85, 3.2 - i * 0.85, 0.42, 11).translate(-i * 0.3, 0.2 + i * 0.4, -i * 0.35), i % 2 ? 0xd9a95c : 0xf0cf8c), pintada(new THREE.CylinderGeometry(2.7 - i * 0.8, 2.7 - i * 0.8, 0.1, 11).translate(-i * 0.3, 0.4 + i * 0.4, -i * 0.35), 0x46d6da)])) },
    { en: LIBRE, habitat: "percha", cerca: 8, por: 0.22, min: 0.9, max: 1.9, forma: () => junta([aguja(0.8, 4.6, 0, 0, 0.05, 0xb98a58), aguja(0.5, 2.6, 1, 0.5, -0.1, 0xd9ad66)]) },
    { en: LIBRE, habitat: "jardin-cristal", por: 0.07, min: 0.6, max: 1.3, forma: () => cristales(0x9a5fe0, 0xd3b0ff) },
    { en: LIBRE, habitat: "jardin-cristal", por: 0.12, min: 0.5, max: 1, forma: () => abanico(0xc77af0, 0x7a4fb0) },
    // The lair of the abomination: the mother mushroom's young, and crystals.
    { en: LIBRE, habitat: "hongo-madre", por: 0.07, min: 0.8, max: 1.5, forma: () => junta([seta(2.6, 1.5, 0x9a4fe0, 0xe6b8ff), seta(1.6, 0.9, 0x7a3fc0, 0xe6b8ff).translate(1.6, 0, 0.6)]) },
    { en: LIBRE, habitat: "hongo-madre", por: 0.05, min: 0.6, max: 1.2, forma: () => cristales(0xb06af0, 0xe6c8ff) },
  ],
  reino: [
    // The forest of the Carboniferous (Berón 2027-01-01: its flora too at twice its size): tree ferns, and over them scale trees.
    // (Twice the trees of the cliffs: at twice its real height, a scale tree would be 80 m, and would hide the field.)
    { en: BOSQUE, por: 0.2, min: 0.9, max: 1.5, forma: () => helechoArboreo(12) },
    { en: BOSQUE, por: 0.09, min: 0.9, max: 1.3, forma: () => arbolEscamas(19) },
    { en: BOSQUE, por: 0.05, min: 0.9, max: 1.3, forma: () => arbolSellos(15) },
    { en: BOSQUE, por: 0.12, min: 0.8, max: 1.5, forma: () => helechoBajo(4.5) },
    // On the cliffs: cloud that clings to them, crystals, a fern that holds on and, seldom, an islet in the air.
    { en: MONTANA, por: 0.035, min: 0.8, max: 1.6, forma: nubeBaja },
    { en: MONTANA, por: 0.022, min: 0.9, max: 1.9, forma: () => cristales(0x9a6fe6, 0xcdb0ff) },
    { en: MONTANA, por: 0.04, min: 0.6, max: 1, forma: () => helechoArboreo(9, 7) },
    { en: MONTANA, por: 0.005, min: 0.9, max: 1.6, forma: islote },
    // On the open ground: lilies and lilac, low ferns, pale stones with moss.
    { en: LIBRE, por: 0.07, min: 0.7, max: 1.4, forma: () => flores(0xb78af0, 0xe6a8ec) },
    { en: LIBRE, por: 0.05, min: 1.2, max: 2.2, forma: helecho },
    { en: LIBRE, por: 0.014, min: 0.5, max: 1.2, forma: () => junta([pintada(new THREE.IcosahedronGeometry(1.1, 0).scale(1.2, 0.8, 1), 0xb3aeb8), mata(0.8, 0.6, 0.1, 0, 0.4, 0x7fae45)]) },
    // Giant horsetails and pink lilies round the lagoons.
    { en: LIBRE, habitat: "humedal-nubes", cerca: 9, por: 0.16, min: 0.8, max: 1.5, forma: () => colaCaballo(9) },
    { en: LIBRE, habitat: "humedal-nubes", cerca: 8, por: 0.3, min: 0.8, max: 1.5, forma: () => junta(Array.from({ length: 6 }, (_, i) => pintada(new THREE.ConeGeometry(0.15, 2.8, 3, 1, true).rotateZ(0.2 * Math.sin(i * 2.2)).translate(Math.sin(i * 2.4) * 0.6, 1.3, Math.cos(i * 2.4) * 0.6), i % 3 ? 0x7fbf3f : 0xa67ae0))) },
    { en: LIBRE, habitat: "humedal-nubes", por: 0.06, min: 0.8, max: 1.3, forma: () => junta([pintada(new THREE.CylinderGeometry(1.5, 1.6, 0.12, 9).translate(0, 0.12, 0), 0x46c4de), pintada(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 7).translate(0.4, 0.22, 0.3), 0x8fce4a), mata(0.24, 0.4, 0.4, 0.3, 0.8, 0xf6a8dc)]) },
    // Tall grass in the wind, with its flowers.
    { en: LIBRE, habitat: "pradera-viento", por: 0.34, min: 0.7, max: 1.4, forma: () => junta(Array.from({ length: 5 }, (_, i) => pintada(new THREE.ConeGeometry(0.15, 1.9, 3, 1, true).rotateZ(-0.45 - 0.1 * (i % 3)).translate(Math.sin(i * 1.9) * 0.6, 0.8, Math.cos(i * 1.9) * 0.6), i % 2 ? 0xd6e07a : 0xa9cc4e))) },
    { en: LIBRE, habitat: "pradera-viento", por: 0.22, min: 0.8, max: 1.5, forma: () => flores(0xa878ec, 0xffe27a) },
    { en: LIBRE, habitat: "pradera-viento", por: 0.09, min: 1, max: 1.9, forma: conosPardos },
    // One walks between the great trees, in the mist.
    { en: LIBRE, habitat: "bosque-niebla", por: 0.045, min: 0.9, max: 1.3, forma: () => helechoArboreo(12) },
    { en: LIBRE, habitat: "bosque-niebla", por: 0.2, min: 1.3, max: 2.4, forma: helecho },
    { en: LIBRE, habitat: "farallones-nubes", cerca: 9, por: 0.24, min: 0.9, max: 2.3, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.1, 1.1, 1), 0xa29da8) },
    { en: LIBRE, habitat: "farallones-nubes", por: 0.07, min: 0.5, max: 1.3, forma: () => cristales(0x9a6fe6, 0xcdb0ff) },
    // Cushions in flower on the tableland, with low cloud here and there.
    { en: LIBRE, habitat: "meseta-nubes", por: 0.3, min: 0.7, max: 1.4, forma: () => junta([mata(0.9, 0.12, 0, 0, 0.35, 0x7fa84a), mata(0.45, 0.35, 0.3, 0.2, 0.5, 0xf4f0ff), mata(0.4, 0.3, -0.5, -0.2, 0.5, 0xc79af0)]) },
    { en: LIBRE, habitat: "meseta-nubes", por: 0.02, min: 0.5, max: 0.9, forma: nubeBaja },
    // The lair of the abomination: seed ferns, horsetails and trunks of scale tree, fallen.
    { en: LIBRE, habitat: "tronco-hueco", por: 0.05, min: 0.7, max: 1.2, forma: () => tronco(0.7, 0.9, 6, 0x62583f, 7).rotateZ(Math.PI / 2).translate(3, 0.6, 0) },
    { en: LIBRE, habitat: "tronco-hueco", por: 0.1, min: 0.7, max: 1.2, forma: () => helechoBajo(3.4) },
    { en: LIBRE, habitat: "tronco-hueco", por: 0.05, min: 0.6, max: 1, forma: () => colaCaballo(7, 0x5f9a4a) },
  ],
  "earth-medium": [
    // The open conifer forest of Hell Creek, with a broadleaf or a magnolia here and there.
    { en: BOSQUE, por: 0.2, min: 0.9, max: 1.5, forma: () => secuoya(15) },
    { en: BOSQUE, por: 0.08, min: 0.9, max: 1.3, forma: () => araucaria(14) },
    { en: BOSQUE, por: 0.06, min: 0.9, max: 1.4, forma: () => magnolia(6) },
    { en: BOSQUE, por: 0.14, min: 0.8, max: 1.4, forma: () => cicada(3) },
    // On the banded hills, the conifers that hold on and blocks fallen from the ledges.
    { en: MONTANA, por: 0.03, min: 0.5, max: 0.9, forma: () => araucaria(11) },
    { en: MONTANA, por: 0.05, min: 0.9, max: 2.2, forma: () => pintada(new THREE.BoxGeometry(1.8, 1.2, 1.5).rotateY(0.5).translate(0, 0.4, 0), 0xc89a74) },
    // Ferns, spikes in flower and low cycads on the open ground.
    { en: LIBRE, por: 0.1, min: 1.1, max: 2.1, forma: helecho },
    { en: LIBRE, por: 0.045, min: 0.7, max: 1.3, forma: () => flores(0xe08ab8, 0xa878d8) },
    { en: LIBRE, por: 0.012, min: 0.7, max: 1.1, forma: () => cicada(2.4) },
    // Horsetails, floating leaves and wet stones by the lagoon.
    { en: LIBRE, habitat: "laguna-cretacica", cerca: 9, por: 0.3, min: 0.7, max: 1.3, forma: () => colaCaballo(4.6, 0x5f9a44) },
    { en: LIBRE, habitat: "laguna-cretacica", por: 0.05, min: 0.8, max: 1.3, forma: () => magnolia(5) },
    { en: LIBRE, habitat: "llanura-helechos", por: 0.42, min: 1.2, max: 2.4, forma: helecho },
    { en: LIBRE, habitat: "llanura-helechos", por: 0.16, min: 0.8, max: 1.5, forma: () => flores(0xe08ab8, 0xf6e6a0) },
    // One walks between the redwoods, over ferns and cycads.
    { en: LIBRE, habitat: "bosque-coniferas", por: 0.045, min: 1, max: 1.5, forma: () => secuoya(16) },
    { en: LIBRE, habitat: "bosque-coniferas", por: 0.07, min: 0.9, max: 1.5, forma: () => cicada(2.8) },
    // The badlands: low banded knolls and blocks.
    { en: LIBRE, habitat: "colinas-franjas", por: 0.05, min: 0.7, max: 1.6, forma: () => junta([0, 1, 2, 3].map((i) => pintada(new THREE.CylinderGeometry(1.5 - i * 0.4, 1.9 - i * 0.4, 0.75, 7).rotateY(i * 0.5).translate(0, 0.35 + i * 0.72, 0), [0xb87858, 0xe4c898, 0xc08a84, 0xd0a070][i]!))) },
    { en: LIBRE, habitat: "colinas-franjas", cerca: 9, por: 0.22, min: 0.7, max: 1.8, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.2, 0.8, 1), 0xb88a68) },
    { en: LIBRE, habitat: "claro-magnolias", por: 0.06, min: 0.9, max: 1.4, forma: () => magnolia(6) },
    { en: LIBRE, habitat: "claro-magnolias", por: 0.2, min: 0.8, max: 1.4, forma: () => flores(0xf6d8e4, 0xf6e6a0) },
    // The lair of the abomination: young redwoods, cycads and a trunk fallen.
    { en: LIBRE, habitat: "secuoya-madre", por: 0.05, min: 0.7, max: 1.1, forma: () => secuoya(9) },
    { en: LIBRE, habitat: "secuoya-madre", por: 0.12, min: 0.8, max: 1.4, forma: () => cicada(2.4) },
    { en: LIBRE, habitat: "secuoya-madre", por: 0.025, min: 0.7, max: 1.1, forma: () => tronco(0.7, 0.95, 6, 0x7a3f2a, 7).rotateZ(Math.PI / 2).translate(3, 0.6, 0) },
  ],
  selva: [
    // The várzea: the canopy, a kapok over it, açaís and Cecropia, and heliconias under them.
    { en: BOSQUE, por: 0.2, min: 0.9, max: 1.5, forma: () => junta([tronco(0.3, 0.5, 6.5, 0x7a6a50, 5), mata(2.9, 7.6, 0, 0, 0.6, 0x3f7a30), mata(2.3, 6.8, 2, 0.8, 0.6, 0x2f6428), mata(2.2, 7, -1.6, -1.2, 0.6, 0x58943a)]) },
    { en: BOSQUE, por: 0.035, min: 0.9, max: 1.3, forma: () => ceiba(18) },
    { en: BOSQUE, por: 0.12, min: 0.8, max: 1.3, forma: () => acai(8.5) },
    { en: BOSQUE, por: 0.12, min: 1, max: 1.7, forma: heliconia },
    { en: MONTANA, por: 0.16, min: 0.8, max: 1.5, forma: () => junta([tronco(0.25, 0.4, 3.6, 0x7a6a50), mata(2.4, 4.4, 0, 0, 0.65, 0x3f7a30), mata(1.8, 3.8, 1.5, 0.6, 0.65, 0x58943a)]) },
    { en: MONTANA, por: 0.04, min: 0.8, max: 1.3, forma: () => acai(8) },
    { en: LIBRE, por: 0.06, min: 0.7, max: 1.2, forma: heliconia },
    { en: LIBRE, por: 0.08, min: 0.9, max: 1.7, forma: helecho },
    // Giant waterlilies by the shore of the black lake, and Cecropia over it.
    { en: LIBRE, habitat: "lago-varzea", cerca: 5, por: 0.4, min: 0.8, max: 1.3, forma: victoriaRegia },
    { en: LIBRE, habitat: "lago-varzea", por: 0.04, min: 0.9, max: 1.3, forma: () => junta([tronco(0.16, 0.26, 6, 0xb8b4a4, 5), ...[0, 1, 2, 3].map((i) => mata(1.1, 6.2 + (i % 2) * 0.5, Math.sin(i * 1.6) * 1.1, Math.cos(i * 1.6) * 1.1, 0.25, i % 2 ? 0x8fb07a : 0x6f9a5a))]) },
    // The levee's floating grass, high and bright.
    { en: LIBRE, habitat: "restinga", por: 0.36, min: 0.8, max: 1.5, forma: () => junta(Array.from({ length: 5 }, (_, i) => pintada(new THREE.ConeGeometry(0.15, 1.9, 3, 1, true).rotateZ(0.3 * Math.sin(i * 2.2)).translate(Math.sin(i * 1.3) * 0.5, 0.9, Math.cos(i * 1.3) * 0.5), i % 2 ? 0xa6c850 : 0x7fae3e))) },
    { en: LIBRE, habitat: "sumauma", por: 0.014, min: 1, max: 1.4, forma: () => ceiba(20) },
    { en: LIBRE, habitat: "sumauma", por: 0.14, min: 0.9, max: 1.6, forma: heliconia },
    // Driftwood the river leaves on the beach, and clods of the bank.
    { en: LIBRE, habitat: "playa-charapa", por: 0.025, min: 0.8, max: 1.4, forma: () => tronco(0.22, 0.34, 5, 0xa89a84).rotateZ(Math.PI / 2).translate(0, 0.25, 0) },
    { en: LIBRE, habitat: "playa-charapa", cerca: 6, por: 0.25, min: 0.6, max: 1.5, forma: () => pintada(new THREE.IcosahedronGeometry(0.9, 0).scale(1.2, 0.7, 1), 0xa0603e) },
    { en: LIBRE, habitat: "chavascal", por: 0.07, min: 0.8, max: 1.3, forma: () => acai(8) },
    { en: LIBRE, habitat: "chavascal", por: 0.05, min: 0.8, max: 1.4, forma: () => junta([pintada(new THREE.CylinderGeometry(1.7, 1.8, 0.12, 9).translate(0, 0.1, 0), 0x2f4a42), mata(0.5, 0.25, 0.6, 0.3, 0.4, 0x7fbf4a)]) },
    // The lair of the abomination: heliconias in flower and lily pads in its pools.
    { en: LIBRE, habitat: "ceiba-madre", por: 0.14, min: 0.9, max: 1.7, forma: heliconia },
    { en: LIBRE, habitat: "ceiba-madre", por: 0.05, min: 0.8, max: 1.2, forma: victoriaRegia },
  ],
  karakorum: [
    // Blue pine (Pinus wallichiana) and spruce, on the slopes that are not bare rock.
    { en: BOSQUE, por: 0.34, min: 0.9, max: 1.7, forma: () => pino(0x4f7050, 0x64855c) },
    { en: BOSQUE, por: 0.12, min: 0.7, max: 1.3, forma: () => pintada(new THREE.IcosahedronGeometry(1.4, 0).scale(1.2, 0.9, 1), 0x9a7a5c) },
    // Artemisia steppe: low grey-green cushions; and boulders fallen from the walls.
    { en: LIBRE, por: 0.09, min: 0.6, max: 1.3, forma: () => junta([mata(0.8, 0.3, 0, 0, 0.6, 0x9aa584), mata(0.5, 0.25, 0.8, 0.4, 0.6, 0x84906a)]) },
    { en: LIBRE, por: 0.014, min: 0.5, max: 1.3, forma: () => pintada(new THREE.IcosahedronGeometry(1.2, 0).scale(1.2, 0.8, 1), 0xa07c5e) },
    // Pillars of rock left standing on the walls, and a juniper that holds on.
    { en: MONTANA, por: 0.035, min: 1, max: 2, forma: () => pintada(new THREE.CylinderGeometry(0.7, 1.5, 4.6, 6, 1).translate(0, 1.6, 0), 0xa9805c) },
    { en: MONTANA, por: 0.03, min: 0.7, max: 1.2, forma: () => pino(0x5f6f48, 0x74825a) },
    // Sea buckthorn with its orange berries on the river's shore.
    { en: LIBRE, habitat: "remanso", cerca: 9, por: 0.3, min: 0.7, max: 1.3, forma: () => junta([mata(1.2, 1, 0, 0, 0.9, 0x8f9f78), mata(0.8, 1.3, 0.8, 0.3, 0.8, 0xa4b088), mata(0.45, 1.7, -0.4, 0.5, 0.8, 0xe08a2c)]) },
    // Cushions in flower and blue poppies in the meadow.
    { en: LIBRE, habitat: "pradera-alpina", por: 0.16, min: 0.7, max: 1.4, forma: () => junta([mata(0.8, 0.12, 0, 0, 0.3, 0x6f9444), mata(0.3, 0.5, 0.3, 0.2, 0.7, 0x5f86d6), mata(0.28, 0.4, -0.5, -0.2, 0.7, 0xd884ac)]) },
    // An open wood: one walks between the pines.
    { en: LIBRE, habitat: "pinar", por: 0.09, min: 1, max: 1.7, forma: () => pino(0x4f7050, 0x64855c) },
    { en: LIBRE, habitat: "farallon", cerca: 8, por: 0.3, min: 0.9, max: 2.4, forma: () => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.1, 1.1, 1), 0x9a8674) },
    { en: LIBRE, habitat: "canchal", por: 0.4, min: 0.5, max: 1.5, forma: () => pintada(new THREE.IcosahedronGeometry(0.8, 0).scale(1.2, 0.7, 1), 0x8a847e) },
    // The lair of the abomination: pine boughs fallen from the nest, young pines and bones of carrion.
    { en: LIBRE, habitat: "nido-gigante", por: 0.16, min: 0.7, max: 1.4, forma: () => junta([tronco(0.12, 0.2, 4.2, 0x6b4a34).rotateZ(1.45).translate(1.6, 0.25, 0), mata(0.7, 0.4, -1.8, 0.2, 0.5, 0x5f8a68)]) },
    { en: LIBRE, habitat: "nido-gigante", por: 0.03, min: 0.8, max: 1.2, forma: () => pino(0x3f6a5a, 0x5a8a74) },
    { en: LIBRE, habitat: "nido-gigante", por: 0.03, min: 0.8, max: 1.3, forma: () => junta([0, 1, 2, 3].map((i) => pintada(new THREE.TorusGeometry(1.1 - i * 0.12, 0.1, 4, 7, Math.PI).translate(0, 0, i * 0.7 - 1), 0xe9e2cc))) },
  ],
};

/** How far below the ground a habitat's water lies (m). */
export const HONDO = -0.9;
/** How tall each ledge of a gorge's walls is (m). */
const ESTRATO = 3.6;
/** Cells on a side of each tile, and of land beyond the field. */
const LOSETA = 40;
const FUERA = 14;
/** A flying island's edge: so far past the field's (m), and how far down its side goes; the sea of clouds lies a little above that. */
const CANTO = { lejosM: 9, hondoM: 64, marM: -46 } as const;

export class CampoGuerra {
  readonly root = new THREE.Group();
  /** The dark beyond everything (the fog of war's). */
  readonly fondo = new THREE.Color(0x05080b);
  private readonly muro: THREE.Mesh;
  /** The ground's heights, a point per cell (and `FUERA` more all round). */
  private readonly lado: number;
  private readonly alturas: Float32Array;
  /** All the field is one flying island (`islaVoladora`). */
  private readonly isla: boolean;

  constructor(
    private readonly t: Terreno,
    private readonly santuarios: readonly string[],
    private readonly niebla: NieblaVista,
  ) {
    this.root.name = "campo-guerra";
    this.lado = t.lado + FUERA * 2;
    this.isla = santuarios.every((s) => santuarioGuerra(s)?.islaVoladora);
    this.alturas = this.levanta();
    this.suelo();
    this.cosas();
    this.guaridas();
    this.root.add((this.muro = this.pared()));
    if (this.isla) this.marDeNubes();
  }

  /** Whose land a point is, as it is drawn: a habitat is all its own side's; the dry middle, where a side of water or of the underground is the nearest, wears the nearest one's of the open air (with none, its own). */
  private de(x: number, z: number): string {
    const { t, santuarios } = this;
    const suyo = santuarios[t.habitatEn(x, z)?.lado ?? t.dueno(x, z)]!;
    if (!t.barrera || t.bajo(x, z) !== SECO || t.celda(x, z) < 0 || !santuarioGuerra(suyo)!.medio) return suyo;
    const secos = t.bases.map((b, i) => ({ s: santuarios[i]!, d: Math.hypot(x - b.x, z - b.z) })).filter((b) => !santuarioGuerra(b.s)!.medio);
    return secos.sort((a, b) => a.d - b.d)[0]?.s ?? suyo;
  }
  /** Which habitat of its sanctuary a habitat of the field is. */
  private idDe(h: HabitatCampo): string {
    return santuarioGuerra(this.santuarios[h.lado]!)?.habitats[h.hueco]?.id ?? "";
  }
  /** The middle of a column or row of the ground, its margin included. */
  private medio(i: number): number {
    return this.t.medio(i - FUERA);
  }
  /** How far past the edge of the flying island a point is (m; the edge is not a round one). */
  private pasado(x: number, z: number): number {
    return Math.hypot(x, z) - this.t.radio - CANTO.lejosM - (ruido(x / 26 + 5, z / 26) - 0.5) * 22;
  }
  /** How high the ground is there (m), smoothed over the cells round it; never below the field's: where a colossal one sets its feet. */
  altura(x: number, z: number): number {
    const [i, j] = [Math.round(x / MAPA.celdaM + this.t.lado / 2 - 0.5) + FUERA, Math.round(z / MAPA.celdaM + this.t.lado / 2 - 0.5) + FUERA];
    let s = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) s += Math.max(0, this.alturas[Math.min(this.lado - 1, Math.max(0, j + b)) * this.lado + Math.min(this.lado - 1, Math.max(0, i + a))]!);
    return s / 25;
  }
  private tipo(i: number, j: number): number {
    const [a, b] = [i - FUERA, j - FUERA];
    if (a < 0 || b < 0 || a >= this.t.lado || b >= this.t.lado) return MONTANA;
    const k = b * this.t.lado + a;
    // (A lair's core is no mountain: flat ground, under its landmark.)
    return this.t.habitats[this.t.deHabitat[k]! - 1]?.nucleo === "guarida" ? LIBRE : this.t.celdas[k]!;
  }

  /** The mountains: higher the farther in from where one walks. */
  private levanta(): Float32Array {
    const n = this.lado;
    const d = new Float32Array(n * n).fill(99);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (this.tipo(i, j) !== MONTANA) d[j * n + i] = 0;
    const baja = (k: number, q: number, c: number) => {
      if (q >= 0 && q < d.length && d[q]! + c < d[k]!) d[k] = d[q]! + c;
    };
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) for (const [a, c] of [[-1, 1], [-n, 1], [-n - 1, 1.41], [-n + 1, 1.41]] as const) baja(j * n + i, j * n + i + a, c);
    for (let j = n - 2; j > 0; j--) for (let i = n - 2; i > 0; i--) for (const [a, c] of [[1, 1], [n, 1], [n + 1, 1.41], [n - 1, 1.41]] as const) baja(j * n + i, j * n + i + a, c);
    const h = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const [x, z] = [this.medio(i), this.medio(j)];
      if (d[k]! > 0 && bioma(this.de(x, z)).estratos) {
        // A gorge's wall: it rises at once, in ledges.
        const alto = (9 + Math.min(d[k]!, 6) * 2.7) * (0.7 + ruido(x / 17, z / 17) * 0.55) + azar(i, j) * 0.8;
        const e = alto / ESTRATO;
        h[k] = (Math.floor(e) + (e - Math.floor(e)) ** 4) * ESTRATO;
      } else if (d[k]! > 0) h[k] = (3.4 + Math.min(d[k]!, 7) * 3.1) * (0.55 + ruido(x / 13, z / 13) * 0.6 + azar(i, j) * 0.28);
      else if (this.tipo(i, j) === BOSQUE) h[k] = ruido(x / 10, z / 10) * 1.2;
      else if (this.tipo(i, j) === AGUA) h[k] = HONDO;
      const cae = this.isla ? this.pasado(x, z) : 0;
      if (cae > 0) h[k] = Math.max(-CANTO.hondoM, h[k]! - (cae / MAPA.celdaM) ** 1.5 * (16 + azar(i, j) * 9));
    }
    return h;
  }

  private suelo(): void {
    const n = this.lado;
    const M = MAPA.celdaM;
    const mat = this.niebla.viste(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const c = new THREE.Color();
    const o = new THREE.Color();
    const H = (i: number, j: number) => this.alturas[Math.min(n - 1, Math.max(0, j)) * n + Math.min(n - 1, Math.max(0, i))]!;
    for (let bj = 0; bj < n - 1; bj += LOSETA) for (let bi = 0; bi < n - 1; bi += LOSETA) {
      const w = Math.min(LOSETA, n - 1 - bi);
      const a = Math.min(LOSETA, n - 1 - bj);
      const v = (w + 1) * (a + 1);
      const pos = new Float32Array(v * 3);
      const nor = new Float32Array(v * 3);
      const col = new Float32Array(v * 3);
      const idx: number[] = [];
      for (let j = 0; j <= a; j++) for (let i = 0; i <= w; i++) {
        const k = j * (w + 1) + i;
        const [gi, gj] = [bi + i, bj + j];
        const [x, z, y] = [this.medio(gi), this.medio(gj), H(gi, gj)];
        pos.set([x, y, z], k * 3);
        const [nx, nz] = [H(gi - 1, gj) - H(gi + 1, gj), H(gi, gj - 1) - H(gi, gj + 1)];
        const l = Math.hypot(nx, 2 * M, nz);
        nor.set([nx / l, (2 * M) / l, nz / l], k * 3);
        this.tinte(c, o, gi, gj, x, z, y);
        col.set([c.r, c.g, c.b], k * 3);
        if (i < w && j < a) idx.push(k, k + w + 1, k + 1, k + 1, k + w + 1, k + w + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.setIndex(idx);
      const m = new THREE.Mesh(g, mat);
      m.name = "suelo";
      this.root.add(m);
    }
  }

  private tinte(c: THREE.Color, o: THREE.Color, i: number, j: number, x: number, z: number, y: number): void {
    const b = bioma(this.de(x, z));
    const r = ruido(x / 18, z / 18) * 0.65 + ruido(x / 6, z / 6) * 0.35;
    const t = this.tipo(i, j);
    if (t === MONTANA) {
      const k = Math.min(1, y / 22) + (r - 0.5) * 0.3;
      c.set(b.monte[0]).lerp(o.set(b.monte[1]), Math.max(0, Math.min(1, k * 2)));
      // (in a gorge, each ledge its layer's colour)
      if (b.estratos) c.lerp(o.set(b.estratos[Math.max(0, Math.round(y / ESTRATO + (r - 0.5) * 0.6 + 8)) % b.estratos.length]!), 0.8);
      c.lerp(o.set(b.monte[2]), Math.max(0, Math.min(1, k * 2.6 - (b.estratos ? 1.9 : 1.25))));
    } else {
      c.set(b.suelo[0]).lerp(o.set(b.suelo[1]), Math.min(1, r * 1.3)).lerp(o.set(b.suelo[2]), Math.max(0, ruido(x / 34 + 9, z / 34) - 0.45) * 1.7);
      if (t === BOSQUE) c.lerp(o.set(b.bosque), 0.7);
      // Trodden earth round each main building; damp ground round the water commanders.
      const cerca = Math.min(...this.t.bases.map((q) => Math.hypot(x - q.x, z - q.z)));
      c.lerp(o.set(b.claro), Math.max(0, Math.min(0.75, (ANILLOS.at(-1)![1] + 12 - cerca) / 30)) * (0.6 + r * 0.6));
      const agua = Math.min(...this.t.puntos.map((q) => Math.hypot(x - q.x, z - q.z)));
      c.lerp(o.set(0x5f9a6a), Math.max(0, Math.min(0.6, (46 - agua) / 30)));
      // Water at the feet of BIO-001's; embers under the small Fire of the trench; under the oasis's pairs, its spring.
      if (t === COMANDANTE_AGUA) c.set(this.t.bajoAgua(x, z) ? 0xff8a3a : this.t.bajoTierra(x, z) ? 0x46d6da : 0x3f93b8);
      // Its habitat's own ground, fading at its edge; the shore of its core; its water.
      const h = this.t.habitatEn(x, z);
      const p = h && PAISAJES[this.idDe(h)];
      if (h && p) {
        const d = Math.hypot(x - h.x, z - h.z);
        c.lerp(o.set(p.suelo), Math.max(0, Math.min(0.85, (h.radioM - d) / 9)) * (0.75 + r * 0.4));
        if (p.orilla && h.nucleo) c.lerp(o.set(p.orilla), Math.max(0, Math.min(0.8, (h.nucleoM + 8 - d) / 6)));
        if (t === AGUA) c.set(p.agua ?? 0x4c8a96).multiplyScalar(0.9 + r * 0.2);
      }
    }
    c.multiplyScalar(0.94 + azar(i * this.lado + j, 3) * 0.12);
  }

  private cosas(): void {
    const mat = this.niebla.viste(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const n = this.lado;
    const q = new THREE.Quaternion();
    const Y = new THREE.Vector3(0, 1, 0);
    // [tile, thing] → where each one stands.
    const sitios = new Map<string, THREE.Matrix4[]>();
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const t = this.tipo(i, j);
      if (t === COMANDANTE_AGUA || t === AGUA) continue;
      const [x0, z0] = [this.medio(i), this.medio(j)];
      if (this.isla && this.pasado(x0, z0) > -4) continue;
      const s = this.de(x0, z0);
      const base = Math.min(...this.t.bases.map((b) => Math.hypot(x0 - b.x, z0 - b.z)));
      const h = this.t.habitatEn(x0, z0);
      const id = h ? this.idDe(h) : "";
      (COSAS[s] ?? COSAS.sabana!).forEach((cosa, k) => {
        if (cosa.en !== t || azar(i * n + j, k + 20) >= cosa.por || (t === LIBRE && base < 26)) return;
        if (h?.nucleo === "guarida" && Math.hypot(x0 - h.x, z0 - h.z) < h.nucleoM + 3) return;
        if (cosa.habitat ? cosa.habitat !== id || (cosa.cerca !== undefined && Math.hypot(x0 - h!.x, z0 - h!.z) > h!.nucleoM + cosa.cerca) : PAISAJES[id]?.pelado) return;
        const x = x0 + (azar(i, j * 3 + k) - 0.5) * MAPA.celdaM;
        const z = z0 + (azar(j, i * 3 + k) - 0.5) * MAPA.celdaM;
        const e = cosa.min + (cosa.max - cosa.min) * azar(i + k, j + 5);
        const clave = `${s}|${k}|${Math.floor(i / LOSETA)}|${Math.floor(j / LOSETA)}`;
        const m = new THREE.Matrix4().compose(new THREE.Vector3(x, this.alturas[j * n + i]! - (t === MONTANA ? 0.6 : 0.1), z), q.setFromAxisAngle(Y, azar(i, j + 50) * 6.28), new THREE.Vector3(e, e * (0.85 + azar(j, i) * 0.3), e));
        const l = sitios.get(clave);
        if (l) l.push(m);
        else sitios.set(clave, [m]);
      });
    }
    const formas = new Map<string, THREE.BufferGeometry>();
    for (const [clave, ms] of sitios) {
      const [s, k] = clave.split("|") as [string, string];
      const f = `${s}|${k}`;
      if (!formas.has(f)) formas.set(f, (COSAS[s] ?? COSAS.sabana!)[Number(k)]!.forma());
      const m = new THREE.InstancedMesh(formas.get(f)!, mat, ms.length);
      ms.forEach((x, i) => m.setMatrixAt(i, x));
      m.computeBoundingSphere();
      m.name = `cosas-${f}`;
      this.root.add(m);
    }
  }

  /** What stands in the middle of each abomination's lair, and tells it from afar. */
  private guaridas(): void {
    const mat = this.niebla.viste(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const formas = new Map<string, THREE.BufferGeometry>();
    for (const h of this.t.habitats) if (h.nucleo === "guarida") {
      const id = this.idDe(h);
      if (!formas.has(id)) formas.set(id, GUARIDAS[id]!());
      const m = new THREE.Mesh(formas.get(id)!, mat);
      m.name = `guarida-${id}`;
      m.position.set(h.x, -0.2, h.z);
      m.scale.setScalar(h.nucleoM / HABITATS.huecos[h.hueco]!.nucleoM);
      this.root.add(m);
    }
  }

  /** Under a flying island, the sea of clouds, as far as one sees. */
  private marDeNubes(): void {
    const R = this.t.radio;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const mar = new THREE.Mesh(pintada(new THREE.RingGeometry(R * 0.9, R + 900, 48, 1).rotateX(-Math.PI / 2), 0xb9cbe6), mat);
    (mar.geometry as THREE.BufferGeometry).computeVertexNormals();
    mar.position.y = CANTO.marM;
    const n = Math.round(R * 1.5);
    const nubes = new THREE.InstancedMesh(nubeBaja(), mat, n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996;
      // (Thicker by the island.)
      const r = R + 14 + 330 * azar(i, 3) ** 1.7;
      const e = 5 + azar(i, 7) * 7;
      nubes.setMatrixAt(i, m.compose(new THREE.Vector3(Math.sin(a) * r, CANTO.marM - 2, Math.cos(a) * r), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i), new THREE.Vector3(e, e * (0.5 + azar(i, 11) * 0.5), e)));
    }
    nubes.computeBoundingSphere();
    mar.name = "mar-nubes";
    nubes.name = "mar-nubes-bancos";
    this.root.add(mar, nubes);
  }

  /** The catastrophe on the edge: a wall of cloud, its biome's colour on each stretch, fading upwards. */
  private pared(): THREE.Mesh {
    const g = new THREE.CylinderGeometry(this.t.radio + 30, this.t.radio + 6, 76, 96, 5, true).translate(0, 34, 0);
    const p = g.attributes.position!;
    const col = new Float32Array(p.count * 4);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      c.set(bioma(this.de(x, z)).muro).multiplyScalar(0.8 + 0.4 * ruido(x / 14, z / 14 + p.getY(i) / 9));
      col.set([c.r, c.g, c.b, Math.max(0, 0.85 - (p.getY(i) + 5) / 78) * (0.7 + 0.5 * ruido(x / 20, z / 20))], i * 4);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(g, this.niebla.viste(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false })));
    m.name = "catastrofe";
    m.renderOrder = 2;
    return m;
  }

  frame(t: number): void {
    // Turning would carry each stretch to another's land: it breathes instead.
    this.muro.scale.y = 1 + 0.06 * Math.sin(t * 0.5);
    this.muro.rotation.y = 0.03 * Math.sin(t * 0.17);
  }
}
