/**
 * THE WAR'S LIGHT MODELS (docs/design/macrocosmos.md «La vista»): simplifies the real tree-buildings of the savanna and
 * the pole and their guardians to a few thousand triangles each, in vertex colours, and leaves them in public/modelos/guerra/<id>.glb.gz.
 * Run it again when a building's real model changes:
 *   npx vite --port 5199 &   then   node tools/guerra/ligeros.mjs [SAB-001 …]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const TODOS = ["SAB-001", "SAB-002", "SAB-003", "SAB-004", "SAB-005", "SAB-006", "dragon", "dragon-hielo", "wendigo", "polo-servicios", "polo-entrenamiento", "polo-ciencias", "polo-produccion", "polo-campos"];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : TODOS;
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
