/**
 * Una vista desde arriba del relieve de la sabana (SAB-MAP-001), para compararlo con las láminas del diseño sin abrir el
 * juego: sombreado del relieve, agua, y encima los sectores y los emplazamientos.
 *
 *   node --no-warnings --experimental-transform-types --import file:///<repo>/tools/pruebas-sin-npm/reg.mjs tools/sabana/vista.ts <salida.png> [medio=4500] [px=1024] [capa=relieve|mascaras]
 *
 * (REPO=<repo> en el entorno, como tools/pruebas-sin-npm/correr.sh.)
 */
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { EMPLAZAMIENTOS } from "../../src/modules/sabana/data/sab-map.ts";
import { altura, cascada, hidro, mascaras, type Mascaras } from "../../src/modules/sabana/domain/relieve.ts";

const salida = process.argv[2] ?? "sabana-vista.png";
const medio = Number(process.argv[3] ?? 4500);
const N = Number(process.argv[4] ?? 1024);
const capa = process.argv[5] ?? "relieve";
const cx = Number(process.argv[6] ?? 0);
const cz = Number(process.argv[7] ?? 0);

const t0 = Date.now();
const H = hidro();
const paso = (2 * medio) / N;
const alt = new Float32Array((N + 1) * (N + 1));
let min = Infinity;
let max = -Infinity;
for (let j = 0; j <= N; j++)
  for (let i = 0; i <= N; i++) {
    const h = altura(cx - medio + i * paso, cz - medio + j * paso);
    alt[j * (N + 1) + i] = h;
    if (h < min) min = h;
    if (h > max) max = h;
  }
console.log(`relieve ${N}² en ${Date.now() - t0} ms; altura ${min.toFixed(1)} … ${max.toFixed(1)} m`);
const c = cascada();
console.log("cascada", c, "ríos:", H.rios.map((r) => `${r.def.id} ${r.nivel[0]!.toFixed(1)}→${r.nivel[r.nivel.length - 1]!.toFixed(1)} m, ${Math.round(r.s[r.s.length - 1]!)} m`).join("; "));
console.log("cuerpos:", H.cuerpos.map((q) => `${q.id} ${q.nivel.toFixed(1)}`).join("; "));

const rgb = new Uint8Array(N * N * 3);
const m: Mascaras = { humedad: 0, dosel: 0, desnudo: 0, roca: 0 };
const rampa: [number, number, number, number][] = [
  [0, 150, 160, 96],
  [25, 196, 178, 110],
  [60, 205, 170, 105],
  [130, 186, 140, 96],
  [260, 150, 125, 105],
  [420, 190, 185, 180],
  [560, 240, 240, 240],
];
for (let j = 0; j < N; j++)
  for (let i = 0; i < N; i++) {
    const x = cx - medio + (i + 0.5) * paso;
    const z = cz - medio + (j + 0.5) * paso;
    const a = alt[j * (N + 1) + i]!;
    const b = alt[j * (N + 1) + i + 1]!;
    const d = alt[(j + 1) * (N + 1) + i]!;
    const h = (a + b + d + alt[(j + 1) * (N + 1) + i + 1]!) / 4;
    const dx = (b - a) / paso;
    const dz = (d - a) / paso;
    // Light from the north-west, low.
    const l = Math.hypot(dx, dz, 1);
    const luz = Math.max(0, Math.min(1.25, 0.25 + 0.95 * ((dx * 0.55 + dz * 0.55 + 0.62) / l)));
    let r = 0;
    let g = 0;
    let bl = 0;
    if (capa === "mascaras") {
      mascaras(x, z, h, Math.hypot(dx, dz), m);
      r = 255 * Math.max(m.desnudo, m.roca * 0.6);
      g = 255 * Math.max(m.dosel, m.humedad * 0.5);
      bl = 255 * Math.max(m.humedad, m.roca * 0.6);
    } else {
      let k = 0;
      while (k < rampa.length - 2 && h > rampa[k + 1]![0]) k++;
      const p = rampa[k]!;
      const q = rampa[k + 1]!;
      const t = Math.max(0, Math.min(1, (h - p[0]) / (q[0] - p[0])));
      r = (p[1] + (q[1] - p[1]) * t) * luz;
      g = (p[2] + (q[2] - p[2]) * t) * luz;
      bl = (p[3] + (q[3] - p[3]) * t) * luz;
      const w = H.agua(x, z, h);
      if (w !== undefined) {
        const hondo = Math.min(1, (w - h) / 4);
        r = 70 - 40 * hondo;
        g = 130 - 50 * hondo;
        bl = 170 - 40 * hondo;
      }
      // Sector lines every km and the map's edge.
      const fx = Math.abs(((x + 4000) % 1000) + 1000) % 1000;
      const fz = Math.abs(((z + 4000) % 1000) + 1000) % 1000;
      if (Math.abs(x) <= 4000 && Math.abs(z) <= 4000 && (fx < paso || fz < paso)) {
        r *= 0.8;
        g *= 0.8;
        bl *= 0.8;
      }
      for (const e of EMPLAZAMIENTOS) {
        const dd = Math.hypot(x - e.x, z - e.z);
        if (Math.abs(dd - e.claro) < paso * 0.8 || dd < paso * 2) {
          r = 255;
          g = e.id === "SAB-002" ? 255 : 40;
          bl = 40;
        }
      }
    }
    const o = (j * N + i) * 3;
    rgb[o] = Math.max(0, Math.min(255, r));
    rgb[o + 1] = Math.max(0, Math.min(255, g));
    rgb[o + 2] = Math.max(0, Math.min(255, bl));
  }

function png(w: number, h: number, datos: Uint8Array): Buffer {
  const filas = Buffer.alloc((w * 3 + 1) * h);
  for (let j = 0; j < h; j++) Buffer.from(datos.buffer, j * w * 3, w * 3).copy(filas, j * (w * 3 + 1) + 1);
  const trozo = (tipo: string, d: Buffer): Buffer => {
    const b = Buffer.alloc(12 + d.length);
    b.writeUInt32BE(d.length, 0);
    b.write(tipo, 4, "ascii");
    d.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length);
    return b;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo("IHDR", ihdr), trozo("IDAT", deflateSync(filas)), trozo("IEND", Buffer.alloc(0))]);
}
writeFileSync(salida, png(N, N, rgb));
console.log(`escrita ${salida} (${Date.now() - t0} ms)`);
