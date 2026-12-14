import type { LevelId } from "@modules/levels/data/levels";

/**
 * A7 (Berón 2026-12-14 21:44: «las imágenes de portada… a pantalla completa, con los guardianes dibujados fuera del
 * marco, envolviéndolo»): the frame of a sanctuary's cover and its guardian wrapped round it, drawn for the screen's
 * size (w × h px): the picture fills the frame; the guardian's body weaves over and under the frame's edge, out of it.
 * S1: the anaconda; S2: the kraken's arms from the corners and its head over the top; S3: the dragon of clouds and
 * lightning. Pure (an SVG string).
 */
export type Guardian = "anaconda" | "kraken" | "dragon";

export const GUARDIAN_DE: Readonly<Record<LevelId, Guardian | undefined>> = {
  terrestre: "anaconda",
  marino: "kraken",
  aereo: "dragon",
  subterraneo: undefined,
  nucleo: undefined,
  espacio: undefined,
};

/**
 * The cover's picture at its own size (as before A7: at most 86 % of the width or 460 px, 360 × 300), centred: the big
 * margin round it is where the guardian is drawn (Berón 2026-12-15: «se usase el margen que tenían para agregar al
 * protector»).
 */
export function marcoDe(w: number, h: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const fw = Math.round(Math.min(w * 0.86, 460));
  const fh = Math.round((fw * 300) / 360);
  return { x: Math.round((w - fw) / 2), y: Math.round((h - fh) / 2), w: fw, h: fh };
}

type P = { x: number; y: number };
type F = ReturnType<typeof marcoDe>;

const r1 = (v: number) => Math.round(v * 10) / 10;
const ruta = (ps: readonly P[]) => ps.map((p, i) => `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`).join(" ");

/** A smooth line through `c` (Catmull-Rom), `n` points per stretch. */
function curva(c: readonly P[], n = 16): P[] {
  const out: P[] = [];
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[Math.max(0, i - 1)]!;
    const p1 = c[i]!;
    const p2 = c[i + 1]!;
    const p3 = c[Math.min(c.length - 1, i + 2)]!;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(c[c.length - 1]!);
  return out;
}

/** A body along `pts`, from `g0` thick at its start to `g1` at its end, with its pattern (a dashed line along it). */
function trazo(pts: readonly P[], g0: number, g1: number, color: string, dibujo: string, borde = "#00000066"): string {
  const tramos = 10;
  let svg = "";
  const N = pts.length - 1;
  for (const capa of [0, 1, 2])
    for (let k = 0; k < tramos; k++) {
      const a = Math.floor((k * N) / tramos);
      const b = Math.min(N, Math.floor(((k + 1) * N) / tramos) + 1);
      const g = g0 + ((g1 - g0) * (k + 0.5)) / tramos;
      const d = ruta(pts.slice(a, b + 1));
      if (capa === 0) svg += `<path d="${d}" stroke="${borde}" stroke-width="${r1(g + 3)}" fill="none" stroke-linecap="round"/>`;
      else if (capa === 1) svg += `<path class="ld-guardian-cuerpo" d="${d}" stroke="${color}" stroke-width="${r1(g)}" fill="none" stroke-linecap="round"/>`;
      else svg += `<path d="${d}" stroke="${dibujo}" stroke-width="${r1(g * 0.42)}" stroke-dasharray="${r1(g * 0.55)} ${r1(g * 0.8)}" fill="none" stroke-linecap="round" opacity="0.75"/>`;
    }
  return svg;
}

/** The margins: the top one (from 0 to the picture) and the bottom one (from under the picture to the screen's end). */
const margenes = (f: F, h: number) => ({ arriba: f.y, abajo: h - (f.y + f.h), yb: f.y + f.h });

/**
 * S1, the anaconda: coiled in the bottom margin, it climbs the picture's right side (over its edge, out of it) and
 * its head looks down at the picture from the top margin.
 */
function anaconda(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const g = Math.min(w * 0.11, Math.max(m.arriba, 60) * 0.32);
  const x0 = f.x;
  const x1 = f.x + f.w;
  const c = curva([
    { x: w * 0.12, y: m.yb + m.abajo * 0.8 },
    { x: w * 0.42, y: m.yb + m.abajo * 0.55 },
    { x: w * 0.7, y: m.yb + m.abajo * 0.82 },
    { x: w * 0.9, y: m.yb + m.abajo * 0.5 },
    { x: x1 + g * 0.15, y: m.yb - f.h * 0.05 },
    { x: x1 - g * 0.35, y: f.y + f.h * 0.5 },
    { x: x1 + g * 0.2, y: f.y + f.h * 0.1 },
    { x: w * 0.78, y: f.y - m.arriba * 0.38 },
    { x: w * 0.5, y: f.y - m.arriba * 0.55 },
  ]);
  const h0 = c[c.length - 1]!;
  const p = c[c.length - 4]!;
  const ang = (Math.atan2(h0.y - p.y, h0.x - p.x) * 180) / Math.PI;
  // Its blotches (the green anaconda's black ovals) along the back.
  let manchas = "";
  for (let i = 8; i < c.length - 6; i += 7) {
    const q = c[i]!;
    const gg = g * (0.35 + (0.65 * i) / c.length);
    manchas += `<ellipse cx="${r1(q.x)}" cy="${r1(q.y)}" rx="${r1(gg * 0.32)}" ry="${r1(gg * 0.22)}" fill="#1c2410" opacity="0.85"/>`;
  }
  const H = g * 1.15;
  const cabeza = `<g transform="translate(${r1(h0.x)} ${r1(h0.y)}) rotate(${r1(ang)})"><path d="M${r1(-H * 0.4)} ${r1(-H * 0.55)} Q${r1(H * 1.1)} ${r1(-H * 0.75)} ${r1(H * 1.7)} 0 Q${r1(H * 1.1)} ${r1(H * 0.75)} ${r1(-H * 0.4)} ${r1(H * 0.55)} Z" fill="#5b7330" stroke="#00000066" stroke-width="2"/><path d="M${r1(H * 0.2)} ${r1(-H * 0.35)} L${r1(H * 1.2)} ${r1(-H * 0.2)}" stroke="#2a3416" stroke-width="${r1(H * 0.12)}"/><circle cx="${r1(H * 0.95)}" cy="${r1(-H * 0.32)}" r="${r1(H * 0.13)}" fill="#e8c34a"/><circle cx="${r1(H * 0.98)}" cy="${r1(-H * 0.32)}" r="${r1(H * 0.05)}" fill="#111"/><path class="ld-guardian-lengua" d="M${r1(H * 1.65)} 0 l${r1(H * 0.45)} 0 l${r1(H * 0.2)} ${r1(-H * 0.14)} M${r1(H * 2.1)} 0 l${r1(H * 0.2)} ${r1(H * 0.14)}" stroke="#c0392b" stroke-width="${r1(H * 0.07)}" fill="none"/></g>`;
  return trazo(c, g * 0.25, g, "#5b7330", "#c2b23a") + manchas + cabeza;
}

/**
 * S2, the kraken: its huge head (the intellect) fills the top margin, eyes on the picture; its arms come down both
 * sides of the picture, over its edges, and curl in the bottom margin.
 */
function kraken(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const cx = w / 2;
  const R = Math.min(w * 0.36, Math.max(m.arriba, 80) * 0.48);
  // Its head whole in the top margin (its crown ~R·1,25 over its centre), its chin over the picture's edge.
  const cy = Math.max(R * 1.3 + 8, f.y - Math.max(m.arriba * 0.45, R * 0.55));
  const g = Math.min(w * 0.06, R * 0.28);
  const x0 = f.x;
  const x1 = f.x + f.w;
  let brazos = "";
  for (const lado of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const borde = lado < 0 ? x0 : x1;
      const ex = lado * (k - 1.5) * g * 0.7;
      const c = curva([
        { x: cx + lado * R * (0.25 + k * 0.17), y: cy + R * 0.7 },
        { x: borde + ex + lado * g * 0.3, y: f.y + f.h * (0.15 + k * 0.05) },
        { x: borde + ex - lado * g * 0.5, y: f.y + f.h * (0.55 + k * 0.08) },
        { x: borde + ex + lado * g * 0.4, y: m.yb + m.abajo * (0.1 + 0.08 * k) },
        { x: cx + lado * w * (0.15 + 0.08 * k), y: m.yb + m.abajo * (0.45 + 0.1 * k) },
        { x: cx + lado * w * (0.08 + 0.1 * k), y: m.yb + m.abajo * (0.62 + 0.08 * k) },
      ]);
      brazos += trazo(c, g * (1 - 0.1 * k), g * 0.18, "#5e6f7c", "#9cb3c4");
      // Its suckers: pale discs along the underside.
      for (let i = 10; i < c.length - 4; i += 6) brazos += `<circle cx="${r1(c[i]!.x - lado * g * 0.2)}" cy="${r1(c[i]!.y)}" r="${r1(g * 0.16)}" fill="#c9d7e0" opacity="0.8"/>`;
    }
  const cabeza = `<ellipse cx="${r1(cx)}" cy="${r1(cy - R * 0.25)}" rx="${r1(R * 0.85)}" ry="${r1(R)}" fill="#5e6f7c" stroke="#00000066" stroke-width="3"/><ellipse cx="${r1(cx - R * 0.2)}" cy="${r1(cy - R * 0.6)}" rx="${r1(R * 0.4)}" ry="${r1(R * 0.35)}" fill="#8796a2" opacity="0.5"/><ellipse cx="${r1(cx)}" cy="${r1(cy + R * 0.55)}" rx="${r1(R * 0.95)}" ry="${r1(R * 0.38)}" fill="#55646f"/>`;
  let ojos = "";
  for (const e of [-1, 1]) ojos += `<circle cx="${r1(cx + e * R * 0.52)}" cy="${r1(cy + R * 0.42)}" r="${r1(R * 0.2)}" fill="#e8901c" stroke="#3a2a10" stroke-width="2"/><rect x="${r1(cx + e * R * 0.52 - R * 0.13)}" y="${r1(cy + R * 0.39)}" width="${r1(R * 0.26)}" height="${r1(R * 0.07)}" rx="2" fill="#140a04"/>`;
  return brazos + cabeza + ojos;
}

/**
 * S3, the dragon of clouds and lightning: its body of puffs coils in the bottom margin, climbs the picture's left side
 * and its head, mouth full of lightning, looks at the picture from the top margin.
 */
function dragon(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const g = Math.min(w * 0.12, Math.max(m.arriba, 60) * 0.34);
  const x0 = f.x;
  const c = curva([
    { x: w * 0.9, y: m.yb + m.abajo * 0.85 },
    { x: w * 0.6, y: m.yb + m.abajo * 0.6 },
    { x: w * 0.3, y: m.yb + m.abajo * 0.85 },
    { x: w * 0.1, y: m.yb + m.abajo * 0.45 },
    { x: x0 - g * 0.1, y: m.yb - f.h * 0.1 },
    { x: x0 + g * 0.35, y: f.y + f.h * 0.5 },
    { x: x0 - g * 0.15, y: f.y + f.h * 0.1 },
    { x: w * 0.25, y: f.y - m.arriba * 0.4 },
    { x: w * 0.5, y: f.y - m.arriba * 0.55 },
  ], 10);
  let svg = "";
  let prev: P | undefined;
  c.forEach((p, i) => {
    const u = i / (c.length - 1);
    const r = g * (0.22 + 0.5 * u) * (0.85 + 0.15 * Math.sin(i * 2.3));
    svg += `<circle class="ld-guardian-nube" cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(r)}" fill="#cfd8e2"/><circle cx="${r1(p.x - r * 0.25)}" cy="${r1(p.y - r * 0.3)}" r="${r1(r * 0.62)}" fill="#f4f8fb"/>`;
    if (prev && i % 5 === 0) svg += `<path class="ld-guardian-rayo" d="M${r1(prev.x)} ${r1(prev.y)} L${r1((prev.x + p.x) / 2 + r * 0.35)} ${r1((prev.y + p.y) / 2 - r * 0.3)} L${r1((prev.x + p.x) / 2 - r * 0.2)} ${r1((prev.y + p.y) / 2 + r * 0.1)} L${r1(p.x)} ${r1(p.y)}" stroke="#9fd0ff" stroke-width="${r1(Math.max(2, r * 0.1))}" fill="none"/>`;
    prev = p;
  });
  const hd = c[c.length - 1]!;
  const H = g * 1.1;
  // The head: a long cloud snout, horns of cloud, an eye of light, the jaws open on lightning (D158, D159).
  svg += `<g transform="translate(${r1(hd.x)} ${r1(hd.y)})"><circle cx="${r1(-H * 0.5)}" cy="${r1(-H * 0.7)}" r="${r1(H * 0.35)}" fill="#dfe6ee"/><circle cx="${r1(-H * 0.1)}" cy="${r1(-H * 0.9)}" r="${r1(H * 0.28)}" fill="#dfe6ee"/><ellipse rx="${r1(H * 1.1)}" ry="${r1(H * 0.7)}" fill="#e8eef4"/><ellipse cx="${r1(H * 1.1)}" cy="${r1(-H * 0.15)}" rx="${r1(H * 0.9)}" ry="${r1(H * 0.38)}" fill="#e8eef4"/><ellipse cx="${r1(H * 1.0)}" cy="${r1(H * 0.45)}" rx="${r1(H * 0.85)}" ry="${r1(H * 0.25)}" fill="#dfe6ee"/><path class="ld-guardian-boca" d="M${r1(H * 0.25)} ${r1(H * 0.12)} L${r1(H * 1.9)} ${r1(H * 0.05)} L${r1(H * 1.8)} ${r1(H * 0.28)} L${r1(H * 0.3)} ${r1(H * 0.3)} Z" fill="#4f7dff"/><path class="ld-guardian-rayo" d="M${r1(H * 0.4)} ${r1(H * 0.2)} l${r1(H * 0.3)} ${r1(-H * 0.1)} l${r1(H * 0.2)} ${r1(H * 0.14)} l${r1(H * 0.3)} ${r1(-H * 0.12)} l${r1(H * 0.25)} ${r1(H * 0.12)} l${r1(H * 0.3)} ${r1(-H * 0.1)}" stroke="#ffffff" stroke-width="${r1(Math.max(2, H * 0.05))}" fill="none"/>${[0.5, 0.9, 1.3, 1.65].map((x) => `<path d="M${r1(H * x)} ${r1(H * 0.06)} l${r1(H * 0.06)} ${r1(H * 0.14)} l${r1(H * 0.06)} ${r1(-H * 0.14)}" fill="#ffffff"/>`).join("")}<circle cx="${r1(H * 0.45)}" cy="${r1(-H * 0.32)}" r="${r1(H * 0.14)}" fill="#fff3a0"/><circle cx="${r1(H * 0.45)}" cy="${r1(-H * 0.32)}" r="${r1(H * 0.06)}" fill="#5aa0ff"/></g>`;
  return svg;
}

/** The cover's overlay for a screen `w` × `h` px: the picture's frame and the guardian in the margin round it. */
export function portadaGuardian(level: LevelId, w: number, h: number): string {
  const f = marcoDe(w, h);
  const quien = GUARDIAN_DE[level];
  const marco = `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="14" fill="none" stroke="#e8d9a8" stroke-width="3"/>`;
  const g = quien === "anaconda" ? anaconda(f, w, h) : quien === "kraken" ? kraken(f, w, h) : quien === "dragon" ? dragon(f, w, h) : "";
  return `<svg class="cs-loading-guardian" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${marco}${g}</svg>`;
}
