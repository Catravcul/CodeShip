/**
 * THE WAR'S LIGHT MODELS (docs/design/macrocosmos.md «La vista»): simplifies the real tree-buildings of the savanna and
 * the pole and the guardians to a few thousand triangles each, in vertex colours, and leaves them in public/modelos/guerra/<id>.glb.gz.
 * Run it again when a building's real model changes:
 *   npx vite --port 5199 &   then   node tools/guerra/ligeros.mjs [dragon …]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

// The Sabana's six buildings and the Polo's six `polo-rts-…` are not here: they are made from the RTS plates (tools/blender/rts_edificios.py), not simplified.
const TODOS = ["dragon", "dragon-hielo", "wendigo", "wendigo-ella", "wendigo-sabana", "wendigo-sabana-ella", "wendigo-nubes", "wendigo-nubes-ella", "wendigo-mar", "wendigo-mar-ella", "wendigo-oasis", "wendigo-oasis-ella", "wendigo-tierra", "wendigo-tierra-ella", "polo-produccion", "ichthyotitan"];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : TODOS;
const ajenos = ids.filter((i) => !TODOS.includes(i));
if (ajenos.length) {
  console.error(`No se simplifican aquí: ${ajenos.join(", ")} (los de la Sabana y los polo-rts salen de tools/blender/rts_edificios.py).`);
  process.exit(1);
}
const DESTINO = new URL("../../public/modelos/guerra/", import.meta.url);
mkdirSync(DESTINO, { recursive: true });
const nav = await chromium.launch();
const fallos = [];
await Promise.all(
  ids.map(async (id) => {
    const p = await nav.newPage();
    try {
      await p.goto(process.env.URL ?? "http://localhost:5199/", { waitUntil: "domcontentloaded" });
      const r = await p.evaluate(async (i) => (await import("/tools/guerra/ligeros-pagina.ts")).ligero(i), id);
      const gz = gzipSync(Buffer.from(r.glb, "base64"), { level: 9 });
      writeFileSync(new URL(`${id.toLowerCase()}.glb.gz`, DESTINO), gz);
      console.log(`${id}: ${r.antes} → ${r.despues} triángulos, ${Math.round(gz.length / 1024)} KB, caja ${r.caja.join(" ")}`);
    } catch (e) {
      fallos.push(id);
      console.error(id, e.message);
    }
    await p.close();
  }),
);
await nav.close();
if (fallos.length) process.exit(1);
