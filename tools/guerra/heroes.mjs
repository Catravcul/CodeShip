/**
 * THE WAR'S HEROES (docs/design/macrocosmos.md §7.3): for each human one may choose (modules/macrocosmos/data/heroes.ts), their face for
 * the page's selector (public/portada/cara-<id>.webp; Doménica's, Kushal's and Nevaeh's are painted and stay) and their
 * light model in the field's four poses (public/modelos/guerra/heroe-<id>.glb.gz). And, the same way, the final bosses in
 * their human form (public/modelos/guerra/<modelo>-humano.glb.gz; `jefes`: only them). Run it again when a person's model changes:
 * Each one has a second file, `-agua`: in the wetsuit, swimming (`agua`: only those).
 * The final bosses' faces, for their button in the war, are public/portada/cara-<modelo>.webp (`jefes caras`: only those).
 * The chimeras, the abominations and the titans as people (`criaturas`: only them; docs §7.8d) go to <id>-humano.glb.gz, and only
 * the trench's have their `-agua`.
 * And what each human wears at work (domain/jornada-guerra.ts `ROPAS_GUERRA`), one file for each: heroe-<id>-<uniform>.glb.gz
 * (`ropas`: only those).
 *   npx vite --port 5199 &   then   node tools/guerra/heroes.mjs [agua | ropas] [lale …] | jefes [caras] [wendigo-tierra …] | criaturas [caras] [quimera-sabana …]
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const PINTADAS = ["domenica", "kushal", "nevaeh"];
const PUBLICO = new URL("../../public/", import.meta.url);
const URL_JUEGO = process.env.URL ?? "http://localhost:5199/";
const soloAgua = process.argv.includes("agua");
const soloCaras = process.argv.includes("caras");
const soloRopas = process.argv.includes("ropas");
const pedidos = process.argv.slice(2).filter((a) => !["agua", "caras", "ropas"].includes(a));
const nav = await chromium.launch();
const pagina = async () => {
  const p = await nav.newPage();
  await p.goto(URL_JUEGO, { waitUntil: "domcontentloaded" });
  return p;
};
const primera = await pagina();
const soloJefes = pedidos[0] === "jefes";
const soloCriaturas = pedidos[0] === "criaturas";
const criaturas = soloCriaturas || (!pedidos.length && !soloRopas) ? (await primera.evaluate(async () => (await import("/tools/guerra/heroes-pagina.ts")).criaturas())).filter((c) => pedidos.length < 2 || pedidos.includes(c.id)) : [];
const jefes = soloJefes || (!pedidos.length && !soloRopas) ? (await primera.evaluate(async () => (await import("/tools/guerra/heroes-pagina.ts")).jefes())).filter((j) => pedidos.length < 2 || pedidos.includes(j.archivo.replace("-humano", ""))) : [];
const archivo = new Map([...jefes, ...criaturas].map((j) => [j.id, j.archivo]));
const cola = soloJefes || soloCriaturas ? [...archivo.keys()] : pedidos.length ? pedidos : [...(await primera.evaluate(async () => (await import("/tools/guerra/heroes-pagina.ts")).todos())), ...archivo.keys()];
const fallos = [];
await Promise.all(
  [primera, pagina(), pagina()].map(async (q) => {
    const p = await q;
    for (let id = cola.shift(); id; id = cola.shift()) {
      try {
        for (const agua of soloCaras || soloRopas ? [] : soloAgua ? [true] : criaturas.some((c) => c.id === id) && !id.endsWith("-fondo") ? [false] : [false, true]) {
          const r = await p.evaluate(async ([i, a]) => (await import("/tools/guerra/heroes-pagina.ts")).cuerpo(i, a), [id, agua]);
          const gz = gzipSync(Buffer.from(r.glb, "base64"), { level: 9 });
          writeFileSync(new URL(`modelos/guerra/${archivo.get(id) ?? `heroe-${id}`}${agua ? "-agua" : ""}.glb.gz`, PUBLICO), gz);
          console.log(`${id}${agua ? " (agua)" : ""}: ${r.antes} → ${r.despues} triángulos, ${Math.round(gz.length / 1024)} KB`);
        }
        if (!soloAgua && !soloCaras && !archivo.has(id)) for (const [ropa, r] of Object.entries(await p.evaluate(async (i) => (await import("/tools/guerra/heroes-pagina.ts")).uniformes(i), id))) {
          const gz = gzipSync(Buffer.from(r.glb, "base64"), { level: 9 });
          writeFileSync(new URL(`modelos/guerra/heroe-${id}-${ropa}.glb.gz`, PUBLICO), gz);
          console.log(`${id} (${ropa}): ${r.antes} → ${r.despues} triángulos, ${Math.round(gz.length / 1024)} KB`);
        }
        if (!soloAgua && !soloRopas && !PINTADAS.includes(id)) writeFileSync(new URL(`portada/cara-${archivo.get(id)?.replace("-humano", "") ?? id}.webp`, PUBLICO), Buffer.from(await p.evaluate(async (i) => (await import("/tools/guerra/heroes-pagina.ts")).cara(i), id), "base64"));
      } catch (e) {
        fallos.push(id);
        console.error(id, e.message);
      }
    }
  }),
);
await nav.close();
if (fallos.length) process.exit(1);
