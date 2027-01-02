/**
 * THE WAR'S MAP, DRAWN BEFORE IT IS PLAYED (docs/design/referencias/menus/guerras.jpg: «Mapa generado según los
 * santuarios participantes»): one island seen from above, shared out among the sides, each part with its biome's colours,
 * its relief and its trees. Only a picture: the battlefield itself is the macrocosm's (src/guerra.ts).
 */
export interface BiomaMapa {
  readonly bajo: string;
  readonly alto: string;
  /** What is scattered over it (trees, rocks), and how thick (0–1). */
  readonly mota: string;
  readonly espesura: number;
  /** How much its relief stands out. */
  readonly relieve: number;
}

const BIOMAS: Readonly<Record<string, BiomaMapa>> = {
  sabana: { bajo: "#a98a48", alto: "#d8b878", mota: "#5f6b2c", espesura: 0.16, relieve: 1 },
  "earth-medium": { bajo: "#5f8a3a", alto: "#d8a884", mota: "#2f5f2c", espesura: 0.3, relieve: 1.9 },
  selva: { bajo: "#2c5a2c", alto: "#5f8f3d", mota: "#1c4022", espesura: 0.5, relieve: 1.2 },
  "polo-dragon": { bajo: "#a9c5d6", alto: "#f6fbff", mota: "#7ba0bd", espesura: 0.08, relieve: 2.4 },
  nave: { bajo: "#1f5f78", alto: "#4aa3b0", mota: "#7de0d2", espesura: 0.12, relieve: 0.7 },
  planta: { bajo: "#5a626a", alto: "#8f989d", mota: "#3c434a", espesura: 0.2, relieve: 0.9 },
  fondo: { bajo: "#143546", alto: "#2c6275", mota: "#8a5fc0", espesura: 0.14, relieve: 1.4 },
  reino: { bajo: "#4f9a34", alto: "#c9b6e8", mota: "#2f6a2a", espesura: 0.34, relieve: 1.6 },
  // (the land the clouds had before, a map of its own: santuarios-guerra.ts `TIERRAS_ANTERIORES`)
  karakorum: { bajo: "#8f7250", alto: "#e6e2da", mota: "#4f6b45", espesura: 0.1, relieve: 2.6 },
  oasis: { bajo: "#4a3558", alto: "#d9b06a", mota: "#4fd0c8", espesura: 0.3, relieve: 1.8 },
  isla: { bajo: "#5b8a45", alto: "#a9b56b", mota: "#2f5a2f", espesura: 0.3, relieve: 1.5 },
  espacio: { bajo: "#2a2e55", alto: "#6a70a8", mota: "#dfe6ff", espesura: 0.12, relieve: 1.2 },
  fotosfera: { bajo: "#c4581c", alto: "#ffce5a", mota: "#ffe9a8", espesura: 0.2, relieve: 1.6 },
  ring: { bajo: "#8a6a4a", alto: "#c9a578", mota: "#5a4530", espesura: 0.12, relieve: 0.7 },
};

const rgb = (h: string): readonly [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const azar = (x: number, y: number): number => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
function ruido(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi));
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi));
  const a = azar(xi, yi) + (azar(xi + 1, yi) - azar(xi, yi)) * u;
  const b = azar(xi, yi + 1) + (azar(xi + 1, yi + 1) - azar(xi, yi + 1)) * u;
  return a + (b - a) * v;
}
const fbm = (x: number, y: number): number => ruido(x, y) * 0.53 + ruido(x * 2.1 + 9, y * 2.1) * 0.27 + ruido(x * 4.3, y * 4.3 + 5) * 0.13 + ruido(x * 8.7, y * 8.7) * 0.07;

/** Where side `i` of `n` has its base, from −1 to 1 (as the marks over the picture, portada.css `.gr-marca`). */
export function sitioBando(i: number, n: number): { readonly x: number; readonly y: number } {
  const a = (i / n) * Math.PI * 2 + Math.PI;
  return { x: 0.52 * Math.cos(a), y: 0.52 * Math.sin(a) };
}

/** Draws the island of these biomes (one per side, in order) on the canvas, at its own size. */
export function pintarMapa(lienzo: HTMLCanvasElement, escenarios: readonly string[]): void {
  const g = lienzo.getContext("2d");
  if (!g) return;
  const w = lienzo.width;
  const h = lienzo.height;
  const img = g.createImageData(w, h);
  const bases = escenarios.map((_, i) => sitioBando(i, escenarios.length));
  const biomas = escenarios.map((e) => {
    const b = BIOMAS[e] ?? BIOMAS.selva!;
    return { ...b, a: rgb(b.bajo), z: rgb(b.alto), m: rgb(b.mota) };
  });
  // Height above the sea: the island's dome, eaten by the noise.
  const alturas = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i / w) * 2 - 1;
      const y = (j / h) * 2 - 1;
      alturas[j * w + i] = 1 - Math.hypot(x, y) * 1.12 + (fbm(x * 2.6 + 3, y * 2.6 + 7) - 0.5) * 1.05 - 0.2;
    }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const x = (i / w) * 2 - 1;
      const y = (j / h) * 2 - 1;
      const alt = alturas[k]!;
      let c: [number, number, number];
      if (alt < 0) {
        const t = Math.min(1, -alt * 3.2);
        const ola = (ruido(x * 34, y * 60) - 0.5) * 9;
        c = [70 - 58 * t + ola, 158 - 108 * t + ola, 165 - 88 * t + ola];
      } else {
        // The nearest base, with its border bent by the noise; the river between two sides.
        const dx = x + (fbm(x * 3 + 20, y * 3) - 0.5) * 0.6;
        const dy = y + (fbm(x * 3, y * 3 + 40) - 0.5) * 0.6;
        let d1 = 9;
        let d2 = 9;
        let q = 0;
        bases.forEach((b, n) => {
          const d = Math.hypot(dx - b.x, dy - b.y);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            q = n;
          } else if (d < d2) d2 = d;
        });
        const b = biomas[q]!;
        const f = fbm(x * 6 + q * 17, y * 6);
        const t = Math.max(0, Math.min(1, (f - 0.28) * 2));
        c = [b.a[0] + (b.z[0] - b.a[0]) * t, b.a[1] + (b.z[1] - b.a[1]) * t, b.a[2] + (b.z[2] - b.a[2]) * t];
        const cel = 6;
        const ci = Math.floor(i / cel);
        const cj = Math.floor(j / cel);
        const mata = Math.hypot((i % cel) - 1.5 - 3 * azar(ci, cj + 7), (j % cel) - 1.5 - 3 * azar(ci + 7, cj)) < 1.8;
        if (mata && azar(ci + q * 31, cj) < b.espesura * (0.2 + f * 1.6)) c = [...b.m];
        // The light comes from the north-west.
        const luz = (fbm((x + 0.02) * 6 + q * 17, (y + 0.02) * 6) - f) * -4.5 * b.relieve;
        const s = 1 + Math.max(-0.45, Math.min(0.4, luz));
        c = [c[0] * s, c[1] * s, c[2] * s];
        if (alt < 0.035) c = [226, 206, 156];
        else if (escenarios.length > 1 && d2 - d1 < 0.028) c = [58, 128, 146];
      }
      img.data.set([c[0], c[1], c[2], 255], k * 4);
    }
  g.putImageData(img, 0, 0);
}
