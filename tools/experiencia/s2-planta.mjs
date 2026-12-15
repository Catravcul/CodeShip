// PX-53 (D6, T129): Mapa → planta → compuerta, en el santuario 2 (la nave de agua), en un iPhone 13 con toques
// (docs/design/planta-nuclear.md, santuario2.md «El mecanismo genérico compuerta → otra escena»). Con «Ir» por
// teletransporte (Mapa › ⚙︎): el Mapa de la nave lleva a una sala de la planta (cruza la compuerta y aparece frente a su
// equipo, A4), con el mando entero del anfitrión (hechizos, «+», «−», Vista); dentro, el mismo Mapa lleva a otra sala;
// un sitio de la nave desde dentro la saca por la compuerta; en la nave, junto a la compuerta, el botón naranja abre su
// tarjeta y «Cruzar la compuerta» la deja en la esclusa de la planta; allí «Volver» la devuelve a la nave, delante de la
// compuerta. Sin errores en la página; ningún botón solapado; capturas `docs/screenshots/px53-*-movil.png`.
import { mkdirSync } from "node:fs";

const S = () => window.codeshipS3;
const estado = (p) =>
  p.evaluate(() => {
    const c = window.codeshipS3;
    const pl = c.compuertas.current?.debug?.planta;
    return { escena: pl ? "planta" : c.compuertas.current ? "otra" : "nave", x: pl?.x, z: pl?.z, body: c.body, mode: c.mode, pad: document.body.classList.contains("has-switch-pad") && !!document.querySelector(".switch-pad:not(.hidden)")?.checkVisibility() };
  });
/** El mando entero del anfitrión (T117, T119): los hechizos, «+», «−» y la Vista, a la vista. */
const mandoEntero = (p) =>
  p.evaluate(() => {
    const v = (sel) => !!document.querySelector(sel)?.checkVisibility();
    return { hechizos: v(".ap-toggle"), mas: v(".switch-pad .ap-plus"), menos: v(".switch-pad .ap-minus"), vista: v(".switch-pad .ap-capture"), sticks: document.querySelectorAll(".vstick").length };
  });

async function capture(j, label, title) {
  await j.page.waitForTimeout(700);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/px53-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/** El Mapa (−): la fila `id` y su «Ir». */
async function irPorMapa(j, id, title) {
  await j.tap(".areas-btn", "Mapa");
  await j.page.waitForTimeout(400);
  await j.tap(`.areas-window [data-pick="${id}"]`, `${title} en el mapa`);
  const ok = await j.tap(`.areas-window [data-area="${id}"]`, `Ir: ${title}`);
  await j.page.waitForTimeout(800);
  return ok;
}

/** Espera a que esté en `escena` (la compuerta abre su escena con un `import()`). */
async function hasta(j, escena, ms = 60000) {
  for (let t = 0; t < ms; t += 500) {
    const s = await estado(j.page);
    if (s.escena === escena) {
      await j.page.waitForTimeout(1500);
      return estado(j.page);
    }
    await j.page.waitForTimeout(500);
  }
  return estado(j.page);
}

export async function s2Planta(j) {
  const p = j.page;
  await j.tap('.start-screen .mw-pick[data-pick="marino"]', "Tarjeta: Santuario Marino");
  await j.tap('.start-screen .mw-go[data-go="marino"]', "Jugar: Santuario Marino");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 180000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 120000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1500);
  await j.resetPerf();
  const s0 = await estado(p);
  j.check("empieza en la nave de agua (santuario 2), con el mando", s0.escena === "nave" && s0.pad, JSON.stringify(s0));

  // «Ir» por teletransporte (Mapa › ⚙︎), como lo elegiría ella.
  j.check("«Ir» por teletransporte en el engranaje del Mapa", await j.s3Travel("teletransporte"));

  // ── Mapa → planta: la Central, tras la compuerta.
  await irPorMapa(j, "planta-nuclear:central", "Central: electricidad y energía");
  let s = await hasta(j, "planta");
  j.check("«Ir» a la Central desde el Mapa de la nave cruza la compuerta: está en la planta nuclear", s.escena === "planta", JSON.stringify(s));
  const btn1 = await j.interactionLabel();
  // A4: frente al equipo de la sala (no en la entrada): su botón naranja es el de un equipo de la Central.
  j.check("A4: aparece en la Central, frente a su equipo (el botón naranja lo nombra), no en la esclusa", s.x > 20 && !!btn1 && !/volver/i.test(btn1), `x ${s.x?.toFixed(1)}, z ${s.z?.toFixed(1)}, botón «${btn1}»`);
  const m1 = await mandoEntero(p);
  j.check("en la planta, el mando entero de la nave: hechizos, «+», «−» (Mapa), Vista y los dos joysticks", m1.hechizos && m1.mas && m1.menos && m1.vista && m1.sticks >= 2, JSON.stringify(m1));
  await capture(j, "central", "La Central de la planta, por el Mapa");

  // ── Dentro, el mismo Mapa lleva a otra sala de la planta (sin salir).
  await irPorMapa(j, "planta-nuclear:atomica", "Física atómica");
  await p.waitForTimeout(1200);
  const s2 = await estado(p);
  const btn2 = await j.interactionLabel();
  j.check("dentro, el Mapa lleva a otra sala (Física atómica) sin salir de la planta", s2.escena === "planta" && (Math.abs(s2.x - s.x) > 3 || Math.abs(s2.z - s.z) > 3) && !!btn2 && btn2 !== btn1, `de (${s.x?.toFixed(1)}, ${s.z?.toFixed(1)}) a (${s2.x?.toFixed(1)}, ${s2.z?.toFixed(1)}), botón «${btn2}»`);
  await capture(j, "atomica", "Física atómica, por el Mapa de dentro");

  // ── Un sitio de la nave desde dentro: sale por la compuerta.
  await irPorMapa(j, "planta-nuclear:compuerta", "Compuerta de la planta nuclear");
  s = await hasta(j, "planta", 4000);
  // La fila de la compuerta, desde dentro, la deja en la planta o en la nave delante de ella; las dos valen.
  if (s.escena === "planta") {
    await irPorMapa(j, "autosustento:esclusa", "Esclusa de la nave");
    s = await hasta(j, "nave");
  }
  j.check("un sitio de la nave desde el Mapa de dentro la saca por la compuerta: está en la nave", s.escena === "nave" && s.mode === "libre", JSON.stringify({ escena: s.escena, mode: s.mode, area: s.body.area }));

  // ── En la nave, delante de la compuerta: el botón naranja y su tarjeta.
  await irPorMapa(j, "planta-nuclear:compuerta", "Compuerta de la planta nuclear");
  await p.waitForTimeout(1500);
  s = await estado(p);
  const btn3 = await j.interactionLabel();
  j.check("«Ir» a la «Compuerta de la planta nuclear» la deja en la nave delante de ella, con su botón naranja", s.escena === "nave" && /ompuerta|lanta/.test(btn3), `botón «${btn3}», ${JSON.stringify(s.body)}`);
  await capture(j, "compuerta-nave", "Delante de la compuerta, en la nave");
  await j.tapInteraction("Botón naranja: la compuerta");
  await p.waitForTimeout(600);
  const cruzar = await j.tap('[data-act="compuerta"]', "Cruzar la compuerta: la planta nuclear");
  s = await hasta(j, "planta");
  j.check("«Cruzar la compuerta» la lleva a la planta, a la esclusa, con «Volver» en el botón naranja", cruzar && s.escena === "planta" && /volver/i.test(await j.interactionLabel()), JSON.stringify({ escena: s.escena, x: s.x, boton: await j.interactionLabel() }));
  await capture(j, "esclusa", "En la esclusa de la planta");

  // ── «Volver»: de nuevo en la nave, delante de la compuerta.
  await j.tapInteraction("Volver a la nave");
  s = await hasta(j, "nave");
  const m2 = await mandoEntero(p);
  j.check("«Volver» la deja en la nave, delante de la compuerta, con el mando de la nave", s.escena === "nave" && s.mode === "libre" && m2.menos && m2.sticks >= 2, JSON.stringify({ s, m2 }));
  await capture(j, "vuelta", "De vuelta en la nave");
  j.check("sin errores en la página", j.errors.length === 0, j.errors.slice(0, 3).join(" | "));
}
