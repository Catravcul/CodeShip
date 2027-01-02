/**
 * THE PEOPLE OF THE WARS (docs/design/macrocosmos.md §7.4): the residents dealt by chance, out of the same pieces as the
 * character creator's, thinned: public/modelos/guerra/gente-<uniform>-<base>.glb.gz and gente-caras-<escenario>.glb.gz.
 * Run it again when a uniform or the pieces change, or there is a new sanctuary in the wars.
 *   npx vite --port 5199 &   then   node tools/guerra/gente.mjs [obra cocina … | sabana …]
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const DESTINO = new URL("../../public/modelos/guerra/", import.meta.url);
const nav = await chromium.launch();
const pagina = async () => {
  const p = await nav.newPage();
  await p.goto(process.env.URL ?? "http://localhost:5199/", { waitUntil: "domcontentloaded" });
  return p;
};
const primera = await pagina();
const { ropas, santuarios } = await primera.evaluate(async () => {
  const m = await import("/tools/guerra/gente-pagina.ts");
  return { ropas: m.ropas(), santuarios: m.santuarios() };
});
const pedidos = process.argv.slice(2);
const cola = [...ropas.flatMap((r) => ["mujer", "hombre"].map((b) => ["cuerpo", r, b])), ...santuarios.map((s) => ["caras", s])].filter(([, x]) => !pedidos.length || pedidos.includes(x));
let fallos = 0;
await Promise.all([primera, pagina(), pagina()].map(async (q) => {
  const p = await q;
  for (let t = cola.shift(); t; t = cola.shift()) {
    const [que, a, b] = t;
    const archivo = que === "caras" ? `gente-caras-${a}` : `gente-${a}-${b}`;
    try {
      const r = await p.evaluate(async ([f, x, y]) => (await import("/tools/guerra/gente-pagina.ts"))[f](x, y), [que, a, b]);
      const gz = gzipSync(Buffer.from(r.glb, "base64"), { level: 9 });
      writeFileSync(new URL(`${archivo}.glb.gz`, DESTINO), gz);
      console.log(`${archivo}: ${r.antes || ""} → ${r.despues}, ${Math.round(gz.length / 1024)} KB`);
    } catch (e) {
      fallos++;
      console.error(archivo, e.message);
    }
  }
}));
await nav.close();
if (fallos) process.exit(1);
