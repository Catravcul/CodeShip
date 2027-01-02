import { LoadingManager } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * DOWNLOADS THAT TELL HOW FAR THEY ARE (Berón 2026-12-26: «en los catálogos […] deberíamos tener un indicador de carga»;
 * docs/design/portada.md, «La carga de un modelo»). The models of people, uniforms, buildings and rooms are fetched
 * through here, and whoever waits for them asks `Espera` for the real progress: bytes that have arrived, never a guess.
 */
interface Descarga {
  leidos: number;
  /** Its size in bytes, as soon as it is known. */
  total?: number;
  /** Once its bytes are here: its textures, some of them files of their own (SAB-002's). */
  texturas?: Texturas;
  estado: "cargando" | "listo" | "fallo";
}

export interface Texturas {
  readonly hechas: number;
  readonly de: number;
}

const descargas = new Map<string, Descarga>();

/** How a wait goes. `parte` is from 0 to 1, each file counting the same; `total` only when every file's size is known. */
export interface Avance {
  readonly parte: number;
  readonly leidos: number;
  readonly total?: number;
  /** The textures still on their way when every byte of the models has arrived. */
  readonly texturas?: Texturas;
  readonly fallo: boolean;
}

/** A binary glTF's whole length, written in its own header (the server's Content-Length is the packed size if it packs it). */
function largoGlb(b: Uint8Array): number | undefined {
  if (b.length < 12) return undefined;
  const v = new DataView(b.buffer, b.byteOffset, 12);
  return v.getUint32(0, true) === 0x46546c67 ? v.getUint32(8, true) : undefined;
}

async function leer(r: Response, d: Descarga): Promise<ArrayBuffer> {
  if (!r.headers.get("content-encoding")) d.total = Number(r.headers.get("content-length")) || undefined;
  if (!r.body) return r.arrayBuffer();
  const trozos: Uint8Array[] = [];
  const lector = r.body.getReader();
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    if (!trozos.length) d.total ??= largoGlb(value);
    trozos.push(value);
    d.leidos += value.length;
  }
  const todo = new Uint8Array(d.leidos);
  let en = 0;
  for (const t of trozos) {
    todo.set(t, en);
    en += t.length;
  }
  return todo.buffer;
}

/** Fetches `url` and builds something from its bytes; a failure of either is noted as the download's. */
export async function descargar<T>(url: string, montar: (datos: ArrayBuffer, texturas: (t: Texturas) => void) => T | Promise<T>): Promise<T> {
  const d: Descarga = { leidos: 0, estado: "cargando" };
  descargas.set(url, d);
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    const hecho = await montar(await leer(r, d), (t) => (d.texturas = t));
    d.estado = "listo";
    return hecho;
  } catch (err: unknown) {
    d.estado = "fallo";
    throw err;
  }
}

/** A model from its bytes, telling how its textures go. `base`: where its other files are, if it has them. */
export function montarGlb(datos: ArrayBuffer, texturas: (t: Texturas) => void, base = ""): Promise<GLTF> {
  const m = new LoadingManager();
  m.onProgress = (_url, hechas, de) => texturas({ hechas, de });
  return new GLTFLoader(m).parseAsync(datos, base);
}

/** One wait for some files. Those already here when it starts do not count, so its ring starts empty. */
export class Espera {
  private antes?: ReadonlySet<string>;

  /** `urls`: all it waits for; "" stands for a file whose address is not known yet. */
  avance(urls: readonly string[]): Avance {
    this.antes ??= new Set(urls.filter((u) => descargas.get(u)?.estado === "listo"));
    let parte = 0;
    let leidos = 0;
    let total: number | undefined = 0;
    let fallo = false;
    let texturas: Texturas | undefined;
    let n = 0;
    for (const u of urls) {
      if (this.antes.has(u)) continue;
      const d = descargas.get(u);
      n++;
      if (d?.estado === "cargando") texturas = d.texturas;
      fallo ||= d?.estado === "fallo";
      leidos += d?.leidos ?? 0;
      total = total === undefined || !d?.total ? undefined : total + d.total;
      if (d?.estado === "listo") parte++;
      else if (d?.total) parte += Math.min(1, d.leidos / d.total);
    }
    return { parte: n ? parte / n : 1, leidos, total: total || undefined, texturas, fallo };
  }
}
