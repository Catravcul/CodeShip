import * as THREE from "three";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { BARBAS, CEJAS, COLORES_OJOS, COLORES_PELO, CUERPOS, LABIOS, PELOS, RASGOS, SIN_BARBA, SIN_PELO, TONOS, type BaseCuerpo, type Cuerpo } from "@modules/personajes/data/piezas";
import { normaliza, type Receta } from "@modules/personajes/domain/receta";
import type { Figura } from "./figura";
import { cargarPartes, estrechar, type Cargado, type Parte } from "./persona-modelo";
import { CUBRE_PELO, cargarFiguras, sinCabeza, urlUniforme } from "./uniforme-modelo";

/**
 * A PERSON BUILT FROM THEIR RECIPE (docs/design/creador-personajes.md): the head of their base with its features moved,
 * their hair in its colour, a uniform fitted to their build, and one skin painted for both. They come out as the same
 * rigged parts a person of the sanctuary's is made of (persona-modelo.ts), so that whatever moves those moves these.
 */
const DIR = `${import.meta.env.BASE_URL}modelos/piezas/`;
export const urlCabeza = (base: BaseCuerpo): string => `${DIR}cabeza-${base}.glb`;
export const urlPelo = (base: BaseCuerpo, id: string): string => `${DIR}pelo-${base}-${id}.glb`;

/** The tone the skin was painted at and the grey the hair was (componentes.py `TONO_BASE`, `GRIS_PELO`). */
const TONO_BASE = new THREE.Color(0xe8bfa0);
const GRIS_PELO = new THREE.Color(0xb4b4b4);
const colorDe = (xs: readonly { readonly id: string; readonly color: number }[], id: string): THREE.Color => new THREE.Color((xs.find((x) => x.id === id) ?? xs[0]!).color);

/** What multiplies the painted skin to give it a tone. */
export function tinteTono(tono: string): THREE.Color {
  const c = colorDe(TONOS, tono);
  return c.setRGB(c.r / TONO_BASE.r, c.g / TONO_BASE.g, c.b / TONO_BASE.b);
}

const pinturas = new Map<string, Promise<ImageData>>();
function pintura(archivo: string): Promise<ImageData> {
  let p = pinturas.get(archivo);
  if (!p) {
    p = (async () => {
      const r = await fetch(DIR + archivo);
      if (!r.ok) throw new Error(`${r.status} ${archivo}`);
      const b = await createImageBitmap(await r.blob());
      const c = document.createElement("canvas");
      [c.width, c.height] = [b.width, b.height];
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(b, 0, 0);
      b.close();
      return g.getImageData(0, 0, c.width, c.height);
    })();
    p.catch(() => pinturas.delete(archivo));
    pinturas.set(archivo, p);
  }
  return p;
}

/** The masks of a base in the order its pictures hold them, three to each (as in piezas.json; the catalogue's test checks it). */
const TINTAS: Readonly<Record<BaseCuerpo, readonly string[]>> = {
  hombre: [...CEJAS.map((c) => `cejas-${c.id}`), "labios", ...BARBAS.filter((b) => b.id !== SIN_BARBA).map((b) => `barba-${b.id}`), ...PELOS.hombre.map((p) => `raiz-${p.id}`)],
  mujer: [...CEJAS.map((c) => `cejas-${c.id}`), "labios", ...PELOS.mujer.map((p) => `raiz-${p.id}`)],
};
export const tintasDe = (base: BaseCuerpo): readonly string[] => TINTAS[base];

/** What of a recipe its skin's picture depends on: the same, the same picture. */
export const clavePiel = (r: Receta): string => [r.base, r.tono, r.labios, r.cejas, r.barba, r.pelo, r.colorPelo].join("|");
/** The skin's picture: its base at a tone, and over it the brows, the lips, the beard and the hair's roots. */
export async function pielDe(r: Receta): Promise<THREE.Texture> {
  const capa = async (id: string, color: THREE.Color, fuerza = 1) => {
    const n = TINTAS[r.base].indexOf(id);
    return { d: (await pintura(`tinta-${r.base}-${Math.floor(n / 3)}.webp`)).data, canal: n % 3, color, fuerza };
  };
  const pelo = colorDe(COLORES_PELO, r.colorPelo);
  const labios = LABIOS.find((l) => l.id === r.labios) ?? LABIOS[0]!;
  const tono = tinteTono(r.tono);
  // The mouth's own colour goes with the skin's; paint does not.
  const boca = new THREE.Color(labios.color);
  if (labios.id === "natural") boca.multiply(tono);
  const [base, ...capas] = await Promise.all([
    pintura(`piel-${r.base}.webp`),
    capa("labios", boca, labios.fuerza),
    // Brows are a little darker than very fair hair.
    capa(`cejas-${r.cejas}`, pelo.clone().multiplyScalar(0.75)),
    ...(r.barba === SIN_BARBA ? [] : [capa(`barba-${r.barba}`, pelo)]),
    ...(r.pelo === SIN_PELO ? [] : [capa(`raiz-${r.pelo}`, pelo)]),
  ]);
  const { width, height } = base;
  const out = new ImageData(new Uint8ClampedArray(base.data), width, height);
  const d = out.data;
  const lin = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
  const srgb = Uint8Array.from({ length: 4096 }, (_, i) => Math.round(new THREE.Color(i / 4095, 0, 0).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace).r * 255));
  const t = [tono.r, tono.g, tono.b];
  const cs = capas.map((c) => [c.color.r, c.color.g, c.color.b]);
  // The masks cover the picture's upper half, the head's.
  const cabeza = width * (height / 2) * 4;
  for (let i = 0; i < d.length; i += 4)
    for (let k = 0; k < 3; k++) {
      let v = lin[d[i + k]!]! * t[k]!;
      if (i < cabeza) for (let c = 0; c < capas.length; c++) {
        const q = capas[c]!;
        const m = Math.min(1, (q.d[i + q.canal]! / 255) * q.fuerza);
        if (m > 0.004) v += (cs[c]![k]! - v) * m;
      }
      d[i + k] = srgb[Math.min(4095, Math.max(0, Math.round(v * 4095)))]!;
    }
  const lienzo = document.createElement("canvas");
  [lienzo.width, lienzo.height] = [width, height];
  lienzo.getContext("2d")!.putImageData(out, 0, 0);
  return textura(lienzo);
}

function textura(c: HTMLCanvasElement): THREE.Texture {
  const x = new THREE.CanvasTexture(c);
  x.colorSpace = THREE.SRGBColorSpace;
  x.flipY = false;
  x.anisotropy = 4;
  return x;
}

const irises = new Map<string, THREE.Texture>();
/** An eyeball seen from the front: the white, the iris with its darker rim, the pupil, the lid's shade and a glint. */
function iris(id: string): THREE.Texture {
  let x = irises.get(id);
  if (x) return x;
  const c = document.createElement("canvas");
  c.width = c.height = 192;
  const g = c.getContext("2d")!;
  const color = `#${colorDe(COLORES_OJOS, id).getHexString()}`;
  const radio = (grados: number) => 96 * Math.sin((grados * Math.PI) / 180);
  const disco = (r: number, relleno: string | CanvasGradient) => {
    g.fillStyle = relleno;
    g.beginPath();
    g.arc(96, 96, r, 0, 7);
    g.fill();
  };
  g.fillStyle = "#e0d9d1";
  g.fillRect(0, 0, 192, 192);
  disco(radio(35), color);
  const borde = g.createRadialGradient(96, 96, radio(12), 96, 96, radio(35));
  borde.addColorStop(0, "rgba(255,240,210,.22)");
  borde.addColorStop(0.6, "rgba(0,0,0,0)");
  borde.addColorStop(1, "rgba(0,0,0,.6)");
  disco(radio(35), borde);
  disco(radio(13), "#080606");
  const sombra = g.createLinearGradient(0, 40, 0, 110);
  sombra.addColorStop(0, "rgba(20,10,8,.55)");
  sombra.addColorStop(1, "rgba(20,10,8,0)");
  g.fillStyle = sombra;
  g.fillRect(0, 0, 192, 192);
  g.fillStyle = "rgba(255,255,255,.9)";
  g.beginPath();
  g.arc(84, 86, 5, 0, 7);
  g.fill();
  irises.set(id, (x = textura(c)));
  return x;
}

/** How far a feature goes at 1, in times what Blender moved: enough to tell two people apart from the shoulders up. */
const ALCANCE = 1.8;
/** A head's geometry with its features moved: the shape keys are added up here, so that what is drawn has none left. */
function conRasgos(g0: THREE.BufferGeometry, rasgos: Receta["rasgos"]): THREE.BufferGeometry {
  const g = g0.clone();
  g.morphAttributes = {};
  for (const atributo of ["position", "normal"] as const) {
    const claves = g0.morphAttributes[atributo];
    const de = g0.attributes[atributo]!;
    if (!claves) continue;
    const v = new Float32Array(de.count * 3);
    for (let i = 0; i < de.count; i++) (v[i * 3] = de.getX(i)), (v[i * 3 + 1] = de.getY(i)), (v[i * 3 + 2] = de.getZ(i));
    RASGOS.forEach((k, n) => {
      const w = (rasgos[k] ?? 0) * ALCANCE;
      const m = claves[n];
      if (!w || !m) return;
      for (let i = 0; i < de.count; i++) (v[i * 3]! += m.getX(i) * w), (v[i * 3 + 1]! += m.getY(i) * w), (v[i * 3 + 2]! += m.getZ(i) * w);
    });
    g.setAttribute(atributo, new THREE.BufferAttribute(v, 3));
  }
  g.normalizeNormals();
  return g;
}

/** The men's mannequin is a big man: against him, a middling one. */
const MANIQUI_GRANDE: Readonly<Record<BaseCuerpo, number>> = { hombre: 0.9, mujer: 1 };
const figurasHechas = new Map<string, Figura>();
/** A build, from the mannequin's: each part of the body wider or narrower. One object for each, as `estrechar` keeps its garments by it. */
export function figuraDe(maniqui: Figura, base: BaseCuerpo, cuerpo: Cuerpo): Figura {
  const k = `${base}|${cuerpo}`;
  let f = figurasHechas.get(k);
  if (!f) {
    const x = CUERPOS.find((q) => q.id === cuerpo)!;
    const d = MANIQUI_GRANDE[base];
    const c = { tronco: x.tronco * d, vientre: x.vientre * d, pierna: x.pierna * d, brazo: x.brazo * d };
    const por = (xs: readonly number[], f: (y: number) => number) => xs.map((x, i) => x * f(maniqui.y1[i]!));
    // The belly gives most at the waist; at the chest and the hips, the trunk's own share.
    const tronco = (y: number) => c.tronco + (c.vientre - c.tronco) * Math.exp(-(((y - 1.08) / 0.12) ** 2));
    // Down to the ankles a leg goes back to the mannequin's, and to its shoes.
    const pierna = (y: number) => 1 + (c.pierna - 1) * Math.min(1, Math.max(0, (y - 0.15) / 0.35));
    const brazo = (xs: readonly number[]) => xs.map((x, i) => x * (1 + (c.brazo - 1) * Math.min(1, (i / (xs.length - 1)) * 2)));
    f = { ...maniqui, w: por(maniqui.w, tronco), f: por(maniqui.f, tronco), b: por(maniqui.b, tronco), pw: por(maniqui.pw, pierna), pf: por(maniqui.pf, pierna), pb: por(maniqui.pb, pierna), aw: brazo(maniqui.aw), ad: brazo(maniqui.ad) };
    figurasHechas.set(k, f);
  }
  return f;
}

/** A uniform's skin is called so by its part; a head's, by its material (persona_realista.py). */
export const esPiel = (p: Parte): boolean => p.nombre === "piel" || (Array.isArray(p.material) ? p.material[0] : p.material)?.name === "piel";
const std = (p: Parte): THREE.MeshStandardMaterial => (Array.isArray(p.material) ? p.material[0] : p.material) as THREE.MeshStandardMaterial;

/** Someone's skin and eyes: the head of their base, its features moved; `piel`, their skin's picture if it is already painted. */
export async function cabezaDe(r: Receta, piel: THREE.Texture | Promise<THREE.Texture> = pielDe(r)): Promise<Cargado> {
  const [cabeza, mapa] = await Promise.all([cargarPartes(urlCabeza(r.base)), piel]);
  return cabeza.map((p) => {
    const m = std(p).clone();
    m.color.set(0xffffff);
    m.map = esPiel(p) ? mapa : iris(r.ojos);
    return { ...p, nombre: esPiel(p) ? "piel-cabeza" : `ojo-${p.nombre}`, material: m, geometry: esPiel(p) ? conRasgos(p.geometry, r.rasgos) : p.geometry };
  });
}

/** Someone's hair, in its colour; nothing for the shaven. */
export async function peloDe(r: Receta): Promise<Cargado> {
  if (r.pelo === SIN_PELO) return [];
  const tinte = colorDe(COLORES_PELO, r.colorPelo);
  tinte.setRGB(tinte.r / GRIS_PELO.r, tinte.g / GRIS_PELO.g, tinte.b / GRIS_PELO.b);
  return (await cargarPartes(urlPelo(r.base, r.pelo))).map((p) => {
    const m = std(p).clone();
    // (a painted lock is white under its picture; a plain one, the hair's grey)
    if (m.map) m.color.copy(tinte);
    else m.color.multiply(tinte);
    return { ...p, nombre: `pelo-${p.nombre}`, material: m };
  });
}

const lisas = new Map<BaseCuerpo, Promise<THREE.Material>>();
/** The skin of a body at the tone it was painted: a crowd's instances carry each one's (`tinteTono`). */
export function pielLisa(base: BaseCuerpo): Promise<THREE.Material> {
  let p = lisas.get(base);
  if (!p) {
    p = pielDe({ ...normaliza({ base, pelo: SIN_PELO }), tono: "t2" }).then((map) => new THREE.MeshStandardMaterial({ name: "piel", map, roughness: 0.62 }));
    p.catch(() => lisas.delete(base));
    lisas.set(base, p);
  }
  return p;
}

const cuellos = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/** A uniform fitted to a build; its skin wears `piel`. */
export async function ropaDe(ropa: UniformeId, base: BaseCuerpo, cuerpo: Cuerpo, piel: THREE.Material): Promise<Cargado> {
  const [partes, F] = await Promise.all([cargarPartes(urlUniforme(ropa, base)), cargarFiguras()]);
  const de = F?.maniquies[base];
  const figura = de ? { de, a: figuraDe(de, base, cuerpo) } : undefined;
  return partes.map((p) => {
    let geometry = estrechar(p.geometry, p.huesos, undefined, figura);
    if (!esPiel(p)) return { ...p, geometry };
    let sin = cuellos.get(geometry);
    if (!sin) cuellos.set(geometry, (sin = sinCabeza(geometry, p.huesos)));
    geometry = sin;
    return { ...p, geometry, material: piel };
  });
}

export const tapaPelo = (ropa: UniformeId): boolean => CUBRE_PELO.has(ropa);

/** Everything a recipe wears and is, ready for `montarPartes` on a figure's joints. */
export async function partesDe(r: Receta, piel?: THREE.Texture | Promise<THREE.Texture>): Promise<Cargado> {
  const [cabeza, pelo] = await Promise.all([cabezaDe(r, piel), tapaPelo(r.ropa) ? [] : peloDe(r)]);
  return [...cabeza, ...pelo, ...(await ropaDe(r.ropa, r.base, r.cuerpo, std(cabeza.find(esPiel)!)))];
}
/** How much a figure of the game (1.78 m) is scaled for this one's height. */
export const escalaDe = (r: Receta): number => r.alturaM / 1.78;
