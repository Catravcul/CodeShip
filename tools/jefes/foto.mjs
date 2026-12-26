// node tools/jefes/foto.mjs <query> <png> [w h]   (with `npx vite` running): waits for the page to say «listo».
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , consulta, png, w = 1400, h = 900] = process.argv;
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 900)));
p.on("pageerror", (e) => console.log("error:", e.message));
await p.goto(`http://localhost:5173/tools/jefes/?${consulta}`);
await p.waitForFunction(() => document.title === "listo", null, { timeout: 60000 });
await p.screenshot({ path: png });
await b.close();
