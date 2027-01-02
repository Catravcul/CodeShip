/**
 * Hornea el relieve de la sabana (SAB-MAP-001): evalúa `altura` y `mascaras` (src/modules/sabana/domain/relieve.ts) en
 * rejilla y lo guarda comprimido en public/modelos/sabana-relieve.bin.gz, que es lo que el juego carga, dibuja y pisa.
 * Hay que volver a correrlo cada vez que cambie el relieve o el agua (lo vigila horneado.test.ts).
 *
 *   REPO="$(pwd -W)" node --no-warnings --experimental-transform-types --import "file:///$REPO/tools/pruebas-sin-npm/reg.mjs" tools/sabana/hornear.ts
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { codificarHorneado, hornear } from "../../src/modules/sabana/domain/horneado.ts";
import { OPCIONES_HORNEADO } from "../../src/modules/sabana/domain/horneado-opciones.ts";
import { altura, mascaras, type Mascaras } from "../../src/modules/sabana/domain/relieve.ts";

const t0 = Date.now();
const m: Mascaras = { humedad: 0, dosel: 0, desnudo: 0, roca: 0 };
const h = hornear(
  altura,
  (x, z, alt, pend, out) => {
    mascaras(x, z, alt, pend, m);
    out[0] = m.humedad;
    out[1] = m.dosel;
    out[2] = m.desnudo;
    out[3] = m.roca;
  },
  OPCIONES_HORNEADO,
);
let min = Infinity;
let max = -Infinity;
for (const v of h.alt) {
  if (v < min) min = v;
  if (v > max) max = v;
}
const crudo = codificarHorneado(h);
const gz = gzipSync(crudo, { level: 9 });
const salida = process.argv[2] ?? "public/modelos/sabana-relieve.bin.gz";
writeFileSync(salida, gz);
console.log(`${salida}: ${(gz.length / 1048576).toFixed(2)} MB (${(crudo.length / 1048576).toFixed(1)} MB sin comprimir); alturas ${(h.base + min * h.cuanto).toFixed(1)} … ${(h.base + max * h.cuanto).toFixed(1)} m; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
