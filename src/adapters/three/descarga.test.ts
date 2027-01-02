import { afterEach, describe, expect, it, vi } from "vitest";
import { descargar, Espera } from "./descarga";

/** A server that hands each file over piece by piece, when told. */
function servidor(cabeceras: Record<string, string>, status = 200) {
  let c!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({ start: (x) => void (c = x) });
  vi.stubGlobal("fetch", async () => new Response(body, { status, headers: cabeceras }));
  const respiro = () => new Promise((ok) => setTimeout(ok, 0));
  return {
    da: async (b: Uint8Array) => (c.enqueue(b), respiro()),
    cierra: async () => (c.close(), respiro()),
    corta: async () => (c.error(new Error("sin red")), respiro()),
  };
}
const bytes = (d: ArrayBuffer) => d.byteLength;

afterEach(() => vi.unstubAllGlobals());

describe("la descarga de un modelo", () => {
  it("dice cuánto ha llegado de verdad, y lo entrega entero", async () => {
    const s = servidor({ "content-length": "100" });
    const e = new Espera();
    const fin = descargar("a", (d) => new Uint8Array(d));
    await s.da(new Uint8Array(25).fill(1));
    expect(e.avance(["a"])).toEqual({ parte: 0.25, leidos: 25, total: 100, fallo: false });
    await s.da(new Uint8Array(75).fill(2));
    await s.cierra();
    const d = await fin;
    expect([d.length, d[24], d[25]]).toEqual([100, 1, 2]);
    expect(e.avance(["a"]).parte).toBe(1);
  });

  it("si el servidor lo manda comprimido, toma el tamaño de la cabecera del propio glb", async () => {
    const s = servidor({ "content-length": "10", "content-encoding": "gzip" });
    const e = new Espera();
    const fin = descargar("b", bytes);
    const glb = new Uint8Array(20);
    new DataView(glb.buffer).setUint32(0, 0x46546c67, true);
    new DataView(glb.buffer).setUint32(8, 40, true);
    await s.da(glb);
    expect(e.avance(["b"])).toMatchObject({ parte: 0.5, total: 40 });
    await s.da(new Uint8Array(20));
    await s.cierra();
    expect(await fin).toBe(40);
  });

  it("avisa si se corta, si no existe o si el archivo no se puede montar", async () => {
    const s = servidor({ "content-length": "100" });
    const cortada = descargar("c", bytes).catch(() => "mal");
    await s.da(new Uint8Array(5));
    await s.corta();
    expect(await cortada).toBe("mal");
    expect(new Espera().avance(["c"]).fallo).toBe(true);
    servidor({}, 404);
    await expect(descargar("d", bytes)).rejects.toThrow("404");
    expect(new Espera().avance(["d"]).fallo).toBe(true);
    const t = servidor({});
    const rota = descargar("e", () => { throw new Error("no es un glb"); }).catch(() => "mal");
    await t.cierra();
    expect(await rota).toBe("mal");
    expect(new Espera().avance(["e"]).fallo).toBe(true);
  });

  it("varios archivos cuentan igual; el que ya estaba no cuenta, y el que aún no se conoce sí", async () => {
    // «a» is here since the first test.
    const s = servidor({ "content-length": "10" });
    const e = new Espera();
    expect(e.avance(["a", "f", ""]).parte).toBe(0);
    const fin = descargar("f", bytes);
    await s.da(new Uint8Array(10));
    await s.cierra();
    await fin;
    expect(e.avance(["a", "f", ""])).toMatchObject({ parte: 0.5, total: undefined });
  });
});
