/**
 * Dibuja el Comandante Solar (colosal y mini) desde los giros de sus láminas.
 * Uso: node tools/solar/vistas.mjs <carpeta> [nombre …]
 */
import { createServer } from "vite";
import { writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [carpeta = "/tmp/solar", ...solo] = process.argv.slice(2);
mkdirSync(carpeta, { recursive: true });
const Q = Math.PI / 4;
const VISTAS = {
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`colosal-${i}`, { que: "colosal", giro: i * Q, w: 760, h: 760 }])),
  flor: { que: "colosal", giro: 0.3, zoom: 4.5, mira: 150, alza: 0.25, w: 900, h: 700 },
  cerca: { que: "colosal", giro: 0.3, zoom: 1.9, mira: 125, alza: 0.12, w: 1100, h: 800 },
  fresas: { que: "colosal", giro: 0.3, zoom: 4, mira: 48, w: 900, h: 800 },
  abajo: { que: "colosal", giro: 0.3, zoom: 2, mira: 95, alza: -0.6, w: 900, h: 800 },
  cenital: { que: "colosal", giro: 0.3, zoom: 1.5, mira: 125, alza: 0.9, w: 900, h: 800 },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`mini-${i}`, { que: "mini", giro: -i * Q, w: 720, h: 420 }])),
  "mini-cerca": { que: "mini", giro: -2 * Q, zoom: 1.6, w: 1440, h: 780 },
};
const server = await createServer({ server: { port: 5199, hmr: false }, logLevel: "error" });
await server.listen();
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage();
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.text().slice(0, 1500)));
p.on("pageerror", (e) => console.log(e.message));
await p.goto("http://localhost:5199/tools/solar/pagina.html");
await p.waitForFunction(() => window.vista, undefined, { timeout: 60000 });
for (const [n, v] of Object.entries(VISTAS)) {
  if (solo.length && !solo.some((s) => n.startsWith(s))) continue;
  writeFileSync(`${carpeta}/${n}.jpg`, Buffer.from((await p.evaluate((o) => window.vista(o), v)).split(",")[1], "base64"));
}
await b.close();
await server.close();
