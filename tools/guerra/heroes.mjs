/**
 * THE WAR'S HEROES (docs/design/macrocosmos.md §7.3): for each human one may choose (modules/macrocosmos/data/heroes.ts), their face for
 * the page's selector (public/portada/cara-<id>.webp; Doménica's, Kushal's and Nevaeh's are painted and stay) and their
 * light model in the field's four poses (public/modelos/guerra/heroe-<id>.glb.gz). And, the same way, the final bosses in
 * their human form (public/modelos/guerra/<modelo>-humano.glb.gz; `jefes`: only them). Run it again when a person's model changes:
 *   npx vite --port 5199 &   then   node tools/guerra/heroes.mjs [lale …] | jefes
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const PINTADAS = ["domenica", "kushal", "nevaeh"];
const PUBLICO = new URL("../../public/", import.meta.url);
const URL_JUEGO = process.env.URL ?? "http://localhost:5199/";
const nav = await chromium.launch();
const pagina = async () => {
  const p = await nav.newPage();
  await p.goto(URL_JUEGO, { waitUntil: "domcontentloaded" });
  return p;
};
const primera = await pagina();
const soloJefes = process.argv[2] === "jefes";
const jefes = soloJefes || !process.argv.slice(2).length ? await primera.evaluate(async () => (await import("/tools/guerra/heroes-pagina.ts")).jefes()) : [];
const archivo = new Map(jefes.map((j) => [j.id, j.archivo]));
const cola = soloJefes ? [...archivo.keys()] : process.argv.slice(2).length ? process.argv.slice(2) : [...(await primera.evaluate(async () => (await import("/tools/guerra/heroes-pagina.ts")).todos())), ...archivo.keys()];
const fallos = [];
await Promise.all(
  [primera, pagina(), pagina()].map(async (q) => {
    const p = await q;
    for (let id = cola.shift(); id; id = cola.shift()) {
      try {
        const r = await p.evaluate(async (i) => (await import("/tools/guerra/heroes-pagina.ts")).cuerpo(i), id);
        const gz = gzipSync(Buffer.from(r.glb, "base64"), { level: 9 });
        writeFileSync(new URL(`modelos/guerra/${archivo.get(id) ?? `heroe-${id}`}.glb.gz`, PUBLICO), gz);
        if (!PINTADAS.includes(id) && !archivo.has(id)) writeFileSync(new URL(`portada/cara-${id}.webp`, PUBLICO), Buffer.from(await p.evaluate(async (i) => (await import("/tools/guerra/heroes-pagina.ts")).cara(i), id), "base64"));
        console.log(`${id}: ${r.antes} → ${r.despues} triángulos, ${Math.round(gz.length / 1024)} KB`);
      } catch (e) {
        fallos.push(id);
        console.error(id, e.message);
      }
    }
  }),
);
await nav.close();
if (fallos.length) process.exit(1);
