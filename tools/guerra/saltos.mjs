// Mide los saltos de la interfaz de la guerra: qué botones cambian de sitio cuando algo aparece, desaparece o se gasta sin que
// nadie los toque (docs/design/macrocosmos.md §7, «Sin saltos»). Uso: npx vite --port 5199 & node tools/guerra/saltos.mjs
//   [--url http://localhost:5199/] [--ancho 390 --alto 664] [--fotos carpeta]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const arg = (n, d) => (process.argv.includes(`--${n}`) ? process.argv[process.argv.indexOf(`--${n}`) + 1] : d);
const [ancho, alto, fotos] = [Number(arg("ancho", 390)), Number(arg("alto", 664)), arg("fotos")];
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: ancho, height: alto }, hasTouch: true, isMobile: true, deviceScaleFactor: fotos ? 2 : 1 });
p.on("pageerror", (e) => console.log("ERROR", e.message));
await p.goto(`${arg("url", "http://localhost:5199/")}?prueba#guerras`);
await p.waitForFunction(() => window.codeshipPortada?.guerras.visible, null, { timeout: 60000 });
await p.evaluate(() => {
  const { guerras } = window.codeshipPortada;
  guerras.crear(guerras.bandos.map((x) => ({ ...x, color: "#a33", ia: x.tipo === "ia" })), { completos: false });
});
await p.waitForFunction(() => window.codeshipGuerra, null, { timeout: 60000 });
// (`.gu-fin`: lo de leer que va detrás de las cartas, y baja cuando se abre una más.)
// El reloj lo lleva la prueba: cada paso avanza la partida lo que se pide y dibuja una vez.
await p.evaluate(() => {
  const g = window.codeshipGuerra;
  const avanza = g.partida.avanza.bind(g.partida);
  g.partida.avanza = () => {};
  g.renderer.render = () => {};
  const clave = (e) => e.dataset.clave ?? (e.className.split(" ")[0] + JSON.stringify({ ...e.dataset, clave: undefined, rota: undefined, va: undefined, t: undefined }));
  const S = (window.S = {
    g,
    pasa(s) {
      for (let t = 0; t < s; t += 0.1) avanza(0.1);
      g.partida.sucesos.splice(0);
      g.hud.pinta();
    },
    foto: () => {
      const m = {};
      for (const e of document.querySelectorAll(".gu-hud button, .gu-hud h3:not(.gu-fin), .gu-hoja, .gu-hud .gu-aviso")) {
        const r = e.getBoundingClientRect();
        if (r.width && getComputedStyle(e).visibility !== "hidden") m[e.tagName === "BUTTON" ? clave(e) : e.tagName === "H3" ? e.firstChild.textContent.replace(/\d+/g, "#") : e.dataset.texto ?? "HOJA"] = [r.x, r.y, r.width, r.height].map(Math.round);
      }
      return m;
    },
    abre(tipo) { const e = g.partida.edificios.find((x) => x.bando === 0 && x.tipo === tipo); g.hud.abre({ tipo: "edificio", id: e.id }); return e; },
    hojaDe: (a, tipo) => { S.abre(tipo); document.querySelector(`.gu-accesos [data-a="${a}"]`).click(); },
    rico(n = 1e4) { for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"]) g.mio.recursos[k] = n; g.hud.pinta(); },
    levanta(tipo) { if (!g.partida.edificios.some((x) => x.bando === 0 && x.tipo === tipo)) g.partida.construir(g.mio, tipo, g.partida.libres(g.mio)[0]); const e = g.partida.edificios.find((x) => x.bando === 0 && x.tipo === tipo); if (e) { e.obra = 1; S.atiende(e); } },
    // Whoever attends it: with nobody inside it researches nothing, calls nobody in and gives no class.
    atiende(e) { if (!g.partida.atiende(e)) Object.assign(g.partida.nace(g.mio, 1, undefined, 0), { trabaja: e.id, plantilla: e.id, x: e.x, z: e.z, horas: { trabajo: -1e6, libre: 0, despierto: 0 } }); },
  });
  // (Nobody brings the base down meanwhile: the titan comes at minute 10.)
  g.partida.trampa(g.mio, "invencible", true);
  g.partida.fauna.manadas.length; void S;
  // Nadie le quita edificios ni gente mientras se mide: los casos pasan minutos de partida.
  g.partida.trampa(g.mio, "invencible", true);
});
let total = 0;
/** (`cambia`: se pide otra lista, y lo que había se va.) Prepara, mira, hace y vuelve a mirar: lo que sigue ahí tiene que estar donde estaba. */
async function caso(nombre, prepara, hace, cambia = false) {
  const r = await p.evaluate(([a, h, cambia]) => {
    try {
      eval(`(${a})()`);
      const antes = S.foto();
      eval(`(${h})()`);
      const luego = S.foto();
      if (cambia) return [];
      return Object.keys(antes).filter((k) => luego[k] && antes[k].some((v, i) => Math.abs(v - luego[k][i]) > 1)).map((k) => `${k.slice(0, 80)}: ${antes[k]} → ${luego[k]}`).concat(Object.keys(antes).filter((k) => !luego[k] && !/aviso|visita|formarse|llamar|"stat"|Residentes #/i.test(k)).map((k) => `(se va) ${k.slice(0, 80)}`));
    } catch (e) { return [`FALLA: ${e.message}`]; }
  }, [String(prepara), String(hace), cambia]);
  total += r.length;
  console.log(`${r.length ? "✗" : "✓"} ${nombre}${r.length ? ` (${r.length})` : ""}`);
  for (const l of r.slice(0, Number(arg("ver", 6)))) console.log(`    ${l}`);
  if (fotos) await p.screenshot({ path: `${fotos}/${nombre.replace(/[^a-zñáéíóú0-9]+/gi, "-")}.png` });
}
const toca = (sel) => `() => { const b = [...document.querySelectorAll('${sel}')].find((x) => !x.disabled); if (!b) throw Error('no hay ${sel}'); b.click(); S.g.hud.pinta(); }`;
await caso("maestro: llamar a un residente", () => { S.rico(); S.levanta("residencias"); S.abre("principal"); }, toca('[data-recluta="1"]'));
await caso("maestro: el residente llega", () => {}, () => S.pasa(40));
await caso("maestro: la cola se llena", () => S.rico(), `() => { for (let i = 0; i < 5; i++) { const b = document.querySelector('[data-recluta="1"]'); if (!b.disabled) b.click(); } S.g.hud.pinta(); }`);
await caso("maestro: llegan todos", () => {}, () => S.pasa(60));
await caso("maestro: faltan recursos", () => { S.rico(); }, () => S.rico(3));
await caso("maestro: cambiar a mejoras", () => { S.rico(); }, () => S.hojaDe("mejoras", "principal"), true);
await caso("maestro: comprar una mejora", () => {}, toca("[data-investiga]"));
await caso("maestro: subir de grado", () => {}, toca("[data-mejora]"));
await caso("maestro: acaban las mejoras", () => {}, () => S.pasa(200));
await caso("maestro: llamar a los dos Wendigos", () => { S.rico(); S.abre("principal"); }, `() => { for (const j of [0, 1]) document.querySelector('[data-recluta="5"][data-jefe="' + j + '"]').click(); S.pasa(60); }`);
await caso("maestro: cambiar a formaciones", () => { S.rico(); }, () => S.hojaDe("formaciones", "principal"), true);
await caso("maestro: formar al héroe", () => {}, toca("[data-forma]"));
await caso("maestro: otra a la cola, y dejarlas", () => S.rico(), `() => { (${toca("[data-forma]")})(); (${toca("[data-deja]")})(); (${toca("[data-forma]")})(); }`);
await caso("maestro: el héroe se forma", () => {}, () => { for (let i = 0; i < 300 && document.querySelector(".gu-marcha").textContent.includes("Nada"); i++) S.pasa(0.3); });
await caso("maestro: el héroe entra y acaba", () => {}, () => S.pasa(120));
await caso("ciencias: comprar un paquete", () => { S.levanta("biblioteca"); S.rico(); S.hojaDe("mejoras", "biblioteca"); }, toca("[data-investiga]"));
await caso("ciencias: llega el paquete", () => {}, () => S.pasa(120));
await caso("ciencias: otro a la cola", () => S.rico(), `() => { for (let i = 0; i < 2; i++) (${toca("[data-investiga]")})(); }`);
await caso("ciencias: ampliar", () => S.rico(), toca("[data-amplia]"));
await caso("ciencias: acaba todo", () => {}, () => S.pasa(300));
await caso("huerto: sale uno", () => { S.rico(); S.abre("invernadero"); }, toca("[data-sale]"));
await caso("huerto: salen todos", () => {}, toca("[data-sale]"));
await caso("huerto: entra el más cercano", () => {}, toca("[data-entra]"));
await caso("huerto: se paga a alguien de fuera", () => { S.g.mio.dinero = 500; S.g.hud.pinta(); }, toca("[data-contrata]"));
await caso("huerto: se va", () => {}, toca("[data-despide-externo]"));
await caso("huerto: llega a su puesto", () => {}, () => S.pasa(20));
await caso("huerto: ampliado, un puesto más", () => { S.g.mio.grado = 3; S.rico(); }, () => { const e = S.g.hud.hoja.id; S.g.mando.ampliar(e); S.pasa(40); });
await caso("huerto: automatizado", () => S.rico(), () => { S.g.mando.ampliar(S.g.hud.hoja.id); S.pasa(60); });
await caso("huerto: endurecer", () => { S.rico(); S.hojaDe("mejoras", "invernadero"); }, toca("[data-endurece]"));
await caso("huerto: endurecido", () => {}, () => S.pasa(30));
await caso("maestro: endurecer hasta el tope", () => { S.rico(1e6); S.hojaDe("mejoras", "principal"); }, `() => { for (let i = 0; i < 6; i++) { (${toca("[data-endurece]")})(); S.pasa(70); S.rico(1e6); } }`);
await caso("terminal: llega un vuelo", () => { S.rico(); S.abre("terminal"); }, () => S.pasa(20));
await caso("residencias: sale su transporte", () => { S.rico(); S.abre("residencias"); }, () => S.pasa(20));
await caso("mejoras: otro edificio", () => S.rico(), toca('[data-edificio][aria-pressed="false"]'), true);
await caso("entrenamiento: sale quien lo atiende", () => { S.rico(); S.levanta("gimnasio"); S.abre("gimnasio"); S.g.partida.investigar(S.g.mio, "fuerza"); S.g.hud.pinta(); }, toca("[data-sale]"));
await caso("entrenamiento: vuelve a estar atendido", () => {}, () => { S.atiende(S.g.partida.edificios.find((x) => x.bando === 0 && x.tipo === "gimnasio")); S.g.hud.pinta(); });
await caso("edificio dañado", () => S.abre("biblioteca"), () => { const e = S.g.partida.edificios.find((x) => x.bando === 0 && x.tipo === "biblioteca"); e.solidez *= 0.5; S.g.hud.pinta(); });
await caso("dañado y sin recursos", () => {}, () => { S.rico(0); S.pasa(12); });
await caso("construir: faltan recursos", () => { S.rico(); S.g.hud.abre({ tipo: "construir" }); }, () => S.rico(3));
await caso("roles: cambiar uno", () => { S.rico(); S.g.hud.abre({ tipo: "roles" }); }, toca('.gu-tabla-fila [data-rol][aria-pressed="false"]'));
await caso("tropa: gasta energía", () => { S.g.hud.abre(undefined); S.g.elige(S.g.partida.unidades.filter((u) => u.bando === 0 && !u.heroe)); }, () => { for (const u of S.g.mando.elegidas()) u.energia *= 0.3; S.g.hud.pinta(); });
await caso("residente: cambia de rol", () => { S.g.elige(S.g.partida.unidades.filter((u) => u.bando === 0 && !u.heroe).slice(0, 1)); }, () => { S.g.mando.elegidas()[0].profesion = "explorador"; S.g.hud.pinta(); });
await caso("héroe: gasta energía y lanza", () => { S.g.elige(S.g.partida.unidades.filter((u) => u.bando === 0 && u.heroe)); }, () => { const u = S.g.mando.elegidas()[0]; u.energia = 3; for (const h of u.hechizos) u.listos[h] = S.g.partida.tiempo + 25; S.g.hud.pinta(); });
await caso("recursos de 5 cifras", () => { S.rico(5); }, () => { S.rico(54321); });
await caso("avisos: llega otro", () => { S.g.hud.aviso("Tienes visita", "mal", { x: 0, z: 0 }); }, () => { S.g.hud.aviso("Investigación terminada: Cultivo", "bien"); });
await p.waitForTimeout(2500);
await caso("avisos: el primero se repite", () => S.g.hud.aviso("Aviso tres"), () => S.g.hud.aviso("Tienes visita", "mal", { x: 0, z: 0 }));
await p.evaluate(() => (window.A = S.foto()));
await p.waitForTimeout(2900);
await caso("avisos: se van los viejos", () => {}, () => { const [k, l] = ["Tienes visita", S.foto()]; const c = Object.keys(l).find((x) => x.includes(k)); if (!c || l[c][1] !== A[c][1]) throw Error(`${k}: ${A[c]} → ${l[c]}`); });
console.log(total ? `${total} saltos` : "Sin saltos");
await b.close();
process.exitCode = total ? 1 : 0;
