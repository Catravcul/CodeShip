import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const [,, key, val, wait, out, ...acts] = process.argv;
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
const ctx = await b.newContext({ ...devices["iPhone 13"] });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e)));
p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto("http://localhost:4173/?prueba");
await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), [key, val]);
await p.reload();
await p.waitForTimeout(Number(wait));
for (const a of acts) {
  if (a.startsWith("js:")) { console.log("js", JSON.stringify(await p.evaluate(a.slice(3)))); }
  else if (a.startsWith("wait:")) await p.waitForTimeout(Number(a.slice(5)));
  else if (a.startsWith("shot:")) await p.screenshot({ path: a.slice(5) });
}
await p.screenshot({ path: out });
console.log("errors", errs.slice(0, 8));
await b.close();
