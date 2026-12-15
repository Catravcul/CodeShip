/**
 * A7 (Berón 2026-12-14 21:44: «las imágenes de portada… a pantalla completa, con los guardianes dibujados fuera del
 * marco, envolviéndolo»): the frame of a sanctuary's cover and its guardian wrapped round it, drawn for the screen's
 * size (w × h px): the picture fills the frame; the guardian's body weaves over and under the frame's edge, out of it.
 * S1: the anaconda; S2: the kraken's arms from the corners and its head over the top; S3: the dragon of clouds and
 * lightning; the second parts' guardians (D163; A7, Berón 2026-12-15: «imagen por área de sanctuary»): the island's
 * Quetzalcoatlus, its wings spread over the top and down the sides, and the bottom's Ichthyotitan, swimming round the
 * picture in the plankton it lights; the 1's tundra's woolly mammoth (K5), walking along the top edge. Which area has which: ui/loading-pictures.ts `PORTADAS`. Pure (an SVG string).
 */
export type Guardian = "anaconda" | "kraken" | "dragon" | "quetzalcoatlus" | "ichthyotitan" | "mamut";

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

/** A body along `pts` whose thickness follows `grosor(u)` (u from 0 at its start to 1 at its end), shaded down its back. */
function cuerpo(pts: readonly P[], grosor: (u: number) => number, color: string, claro: string, halo?: string): string {
  const tramos = 28;
  const N = pts.length - 1;
  let svg = "";
  for (const capa of halo ? [3, 0, 1, 2] : [0, 1, 2]) {
    svg += capa === 3 ? `<g class="ld-guardian-halo" opacity="0.22">` : capa === 2 ? `<g opacity="0.5">` : "<g>";
    for (let k = 0; k < tramos; k++) {
      const a = Math.floor((k * N) / tramos);
      const b = Math.min(N, Math.floor(((k + 1) * N) / tramos) + 1);
      const g = grosor((k + 0.5) / tramos);
      const d = ruta(pts.slice(a, b + 1));
      if (capa === 3) svg += `<path d="${d}" stroke="${halo}" stroke-width="${r1(g + 14)}" fill="none" stroke-linecap="round"/>`;
      else if (capa === 0) svg += `<path d="${d}" stroke="#00000077" stroke-width="${r1(g + 3)}" fill="none" stroke-linecap="round"/>`;
      else if (capa === 1) svg += `<path d="${d}" stroke="${color}" stroke-width="${r1(g)}" fill="none" stroke-linecap="round"/>`;
      else svg += `<path d="${d}" stroke="${claro}" stroke-width="${r1(g * 0.38)}" fill="none" stroke-linecap="round"/>`;
    }
    svg += "</g>";
  }
  return svg;
}

/** The direction at point `i` of `c` (radians) and its normal pointing away from `o`. */
function rumbo(c: readonly P[], i: number, o: P): { readonly ang: number; readonly n: P; readonly t: P } {
  const a = c[Math.max(0, i - 2)]!;
  const b = c[Math.min(c.length - 1, i + 2)]!;
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const t = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
  let n = { x: -t.y, y: t.x };
  const p = c[i]!;
  if ((p.x - o.x) * n.x + (p.y - o.y) * n.y < 0) n = { x: -n.x, y: -n.y };
  return { ang: Math.atan2(t.y, t.x), n, t };
}
const deg = (r: number) => r1((r * 180) / Math.PI);

/**
 * S3's island, the Quetzalcoatlus (emblemas-y-protectores.md B2: the pterosaur as it was, no dragon in it): hanging over
 * the top of the picture, its feet gripping the frame's edge, its wings of membrane (one long fourth finger, three little
 * clawed fingers at the wrist) spread over the top margin and down both sides over the frame's edges, its long neck up
 * and its toothless beak, crested, pointing down at the picture. Pale pycnofibres, brown membrane (colours: ours).
 */
function quetzalcoatlus(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const A = Math.max(m.arriba, 80);
  const g = Math.min(w * 0.1, A * 0.26);
  const cx = w / 2;
  const by = f.y - A * 0.36;
  let alas = "";
  for (const s of [-1, 1]) {
    const borde = s < 0 ? f.x : f.x + f.w;
    const S = { x: cx + s * g * 0.55, y: by - g * 0.15 };
    const W = { x: cx + s * Math.min(w * 0.4, f.w * 0.48), y: Math.max(g * 0.6, f.y - A * 0.78) };
    const T = { x: borde - s * g * 0.2, y: f.y + f.h * 0.3 };
    const dedo = { x: borde + s * g * 0.9, y: f.y - A * 0.05 };
    const H = { x: cx + s * g * 0.45, y: by + g * 0.45 };
    const borra = { x: borde - s * g * 0.25, y: f.y - A * 0.04 };
    const c2 = { x: cx + s * f.w * 0.3, y: f.y - A * 0.04 };
    alas += `<path class="ld-guardian-ala" d="M${r1(S.x)} ${r1(S.y)} L${r1(W.x)} ${r1(W.y)} Q${r1(dedo.x)} ${r1(dedo.y)} ${r1(T.x)} ${r1(T.y)} C${r1(borra.x)} ${r1(borra.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(H.x)} ${r1(H.y)} Z" fill="#9a6e52" fill-opacity="0.94" stroke="#00000077" stroke-width="2.5" stroke-linejoin="round"/>`;
    // Its actinofibrils: fine lines from the finger to the trailing edge.
    for (let k = 1; k < 6; k++) {
      const u = k / 6;
      const a = { x: (1 - u) * (1 - u) * W.x + 2 * u * (1 - u) * dedo.x + u * u * T.x, y: (1 - u) * (1 - u) * W.y + 2 * u * (1 - u) * dedo.y + u * u * T.y };
      const v = 1 - u * 0.8;
      const z = 1 - v;
      const b = { x: z ** 3 * T.x + 3 * z * z * v * borra.x + 3 * z * v * v * c2.x + v ** 3 * H.x, y: z ** 3 * T.y + 3 * z * z * v * borra.y + 3 * z * v * v * c2.y + v ** 3 * H.y };
      alas += `<path d="M${r1(a.x)} ${r1(a.y)} L${r1((a.x + b.x) / 2)} ${r1((a.y + b.y) / 2)}" stroke="#6e4a36" stroke-width="1.2" opacity="0.6"/>`;
    }
    // The arm and the long metacarpal, the fourth finger along the leading edge, the three little fingers and the pteroid.
    alas += `<path d="M${r1(S.x)} ${r1(S.y)} L${r1(W.x)} ${r1(W.y)}" stroke="#e8dccb" stroke-width="${r1(g * 0.2)}" stroke-linecap="round"/><path d="M${r1(W.x)} ${r1(W.y)} Q${r1(dedo.x)} ${r1(dedo.y)} ${r1(T.x)} ${r1(T.y)}" stroke="#d8c8b0" stroke-width="${r1(g * 0.1)}" fill="none" stroke-linecap="round"/>`;
    for (const k of [0, 1, 2]) alas += `<path d="M${r1(W.x)} ${r1(W.y)} l${r1(-s * g * (0.18 + 0.06 * k))} ${r1(-g * (0.22 - 0.1 * k))} l${r1(-s * g * 0.06)} ${r1(g * 0.06)}" stroke="#3a2a20" stroke-width="${r1(Math.max(1.5, g * 0.05))}" fill="none" stroke-linecap="round"/>`;
    alas += `<path d="M${r1(S.x + (W.x - S.x) * 0.85)} ${r1(S.y + (W.y - S.y) * 0.85)} l${r1(-s * g * 0.5)} ${r1(g * 0.12)}" stroke="#e8dccb" stroke-width="${r1(g * 0.05)}"/>`;
  }
  // Its legs down to the frame, the feet gripping its edge.
  let patas = "";
  for (const s of [-1, 1]) {
    const x = cx + s * g * 0.35;
    const xf = cx + s * g * 0.6;
    patas += `<path d="M${r1(x)} ${r1(by + g * 0.35)} Q${r1(x + s * g * 0.3)} ${r1((by + f.y) / 2)} ${r1(xf)} ${r1(f.y - 3)}" stroke="#cdbfa8" stroke-width="${r1(g * 0.14)}" fill="none" stroke-linecap="round"/>`;
    for (const d of [-1, 0, 1]) patas += `<path d="M${r1(xf)} ${r1(f.y - 3)} q${r1(d * g * 0.12)} ${r1(g * 0.08)} ${r1(d * g * 0.16)} ${r1(g * 0.2)}" stroke="#3a2a20" stroke-width="${r1(Math.max(1.5, g * 0.05))}" fill="none" stroke-linecap="round"/>`;
  }
  const torso = `<ellipse cx="${r1(cx)}" cy="${r1(by)}" rx="${r1(g * 0.62)}" ry="${r1(g * 0.5)}" fill="#e8e0d4" stroke="#00000066" stroke-width="2"/><ellipse cx="${r1(cx)}" cy="${r1(by + g * 0.12)}" rx="${r1(g * 0.38)}" ry="${r1(g * 0.3)}" fill="#f6f0e6"/>`;
  // Its long neck up (an S), the head at its top looking down at the picture.
  const Hd = g * 0.55;
  const ny = Math.max(Hd * 1.6, by - g * 2.2);
  const cuello = curva([{ x: cx, y: by - g * 0.3 }, { x: cx - g * 0.35, y: (by + ny) / 2 }, { x: cx + g * 0.2, y: ny }]);
  const N = cuello[cuello.length - 1]!;
  const ang = 62;
  const cabeza = `<g transform="translate(${r1(N.x)} ${r1(N.y)}) rotate(${ang})"><path d="M${r1(-Hd * 0.1)} ${r1(-Hd * 0.3)} L${r1(-Hd * 1.3)} ${r1(-Hd * 1.0)} L${r1(Hd * 0.45)} ${r1(-Hd * 0.32)} Z" fill="#c8502a" stroke="#00000066" stroke-width="1.5"/><ellipse rx="${r1(Hd * 0.6)}" ry="${r1(Hd * 0.38)}" fill="#e8e0d4" stroke="#00000066" stroke-width="1.5"/><path d="M${r1(Hd * 0.3)} ${r1(-Hd * 0.3)} L${r1(Hd * 3.0)} ${r1(Hd * 0.02)} L${r1(Hd * 0.3)} ${r1(Hd * 0.3)} Z" fill="#d8c8a0" stroke="#00000066" stroke-width="1.5"/><path d="M${r1(Hd * 0.35)} ${r1(Hd * 0.04)} L${r1(Hd * 2.8)} ${r1(Hd * 0.03)}" stroke="#6a5a3a" stroke-width="${r1(Math.max(1, Hd * 0.05))}"/><circle cx="${r1(Hd * 0.05)}" cy="${r1(-Hd * 0.08)}" r="${r1(Hd * 0.13)}" fill="#f2c230"/><circle cx="${r1(Hd * 0.07)}" cy="${r1(-Hd * 0.08)}" r="${r1(Hd * 0.06)}" fill="#111"/></g>`;
  return `<g class="ld-guardian-vuelo">${alas}${patas}${trazo(cuello, g * 0.32, g * 0.22, "#e8e0d4", "#d8cfc0")}${torso}${cabeza}</g>`;
}

/**
 * S2's bottom, the Ichthyotitan (emblemas-y-protectores.md B4: the ~25 m ichthyosaur of Lomax et al. 2024): its deep
 * fish's body swims round the picture, from its tail's crescent fin in the bottom margin, up the left side over the
 * frame's edge, to its head in the top margin, its long toothed snout over the picture, its great eye with its ring of
 * bones; its four flippers and its dorsal fin; round it, the blue plankton it lights (how it is seen in the dark).
 */
function ichthyotitan(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const A = Math.max(m.arriba, 80);
  const g = Math.min(w * 0.2, A * 0.3);
  const x1 = f.x + f.w;
  const o = { x: f.x + f.w / 2, y: f.y + f.h / 2 };
  const c = curva([
    { x: x1 + g * 0.05, y: f.y + f.h * 0.3 },
    { x: x1 - g * 0.1, y: f.y - A * 0.12 },
    { x: w * 0.66, y: f.y - A * 0.5 },
    { x: w * 0.36, y: f.y - A * 0.52 },
    { x: w * 0.2, y: f.y - A * 0.3 },
  ]);
  const grosor = (u: number) => g * (u < 0.55 ? 0.14 + 0.86 * Math.sin((Math.PI / 2) * (u / 0.55)) : 1 - 0.4 * ((u - 0.55) / 0.45) ** 1.4);
  const L = c.length - 1;
  const at = (u: number) => Math.round(u * L);
  // The flippers (front pair big, back pair small) and the dorsal fin, under and over the body.
  const aleta = (u: number, lado: 1 | -1, largo: number, ancho: number) => {
    const i = at(u);
    const r = rumbo(c, i, o);
    const p = c[i]!;
    const gg = grosor(u);
    const q = { x: p.x + r.n.x * lado * gg * 0.42, y: p.y + r.n.y * lado * gg * 0.42 };
    const a = deg(r.ang) + 180 + lado * 32;
    return `<g transform="translate(${r1(q.x)} ${r1(q.y)}) rotate(${a})"><ellipse cx="${r1(largo * 0.5)}" rx="${r1(largo * 0.55)}" ry="${r1(ancho)}" fill="#24394a" stroke="#00000077" stroke-width="2"/></g>`;
  };
  const dorsal = (() => {
    const u = 0.6;
    const i = at(u);
    const r = rumbo(c, i, o);
    const p = c[i]!;
    const gg = grosor(u);
    const b = { x: p.x + r.n.x * gg * 0.4, y: p.y + r.n.y * gg * 0.4 };
    const tip = { x: b.x + r.n.x * g * 0.75 - r.t.x * g * 0.5, y: b.y + r.n.y * g * 0.75 - r.t.y * g * 0.5 };
    return `<path d="M${r1(b.x + r.t.x * g * 0.45)} ${r1(b.y + r.t.y * g * 0.45)} Q${r1(tip.x + r.t.x * g * 0.3)} ${r1(tip.y + r.t.y * g * 0.3)} ${r1(tip.x)} ${r1(tip.y)} L${r1(b.x - r.t.x * g * 0.45)} ${r1(b.y - r.t.y * g * 0.45)} Z" fill="#24394a" stroke="#00000077" stroke-width="2"/>`;
  })();
  // The tail's crescent fin at its start, across its line.
  const t0 = rumbo(c, 2, o);
  const Lc = g * 1.1;
  const cola = `<g transform="translate(${r1(c[0]!.x)} ${r1(c[0]!.y)}) rotate(${r1(deg(t0.ang) + 180)})"><path d="M${r1(-Lc * 0.1)} 0 Q${r1(Lc * 0.25)} ${r1(-Lc * 0.6)} ${r1(Lc * 0.75)} ${r1(-Lc * 1.15)} Q${r1(Lc * 0.4)} ${r1(-Lc * 0.35)} ${r1(Lc * 0.3)} 0 Q${r1(Lc * 0.4)} ${r1(Lc * 0.35)} ${r1(Lc * 0.75)} ${r1(Lc * 1.15)} Q${r1(Lc * 0.25)} ${r1(Lc * 0.6)} ${r1(-Lc * 0.1)} 0 Z" fill="#2e4a5e" stroke="#00000077" stroke-width="2"/></g>`;
  // The head: a long snout full of teeth, the great eye with its sclerotic ring.
  const e = rumbo(c, L - 1, o);
  const E = c[L]!;
  const H = grosor(1);
  let dientes = "";
  for (let k = 0; k < 9; k++) {
    const x = H * (0.7 + k * 0.22);
    dientes += `<path d="M${r1(x)} ${r1(H * 0.02)} l${r1(H * 0.05)} ${r1(H * 0.12)} l${r1(H * 0.05)} ${r1(-H * 0.12)}" fill="#f4f0e6"/>`;
  }
  const cabeza = `<g transform="translate(${r1(E.x)} ${r1(E.y)}) rotate(${deg(e.ang)})"><ellipse rx="${r1(H * 0.75)}" ry="${r1(H * 0.5)}" fill="#2e4a5e" stroke="#00000077" stroke-width="2"/><path d="M${r1(H * 0.3)} ${r1(-H * 0.34)} Q${r1(H * 1.6)} ${r1(-H * 0.2)} ${r1(H * 2.9)} ${r1(-H * 0.03)} L${r1(H * 2.9)} ${r1(H * 0.06)} Q${r1(H * 1.6)} ${r1(H * 0.22)} ${r1(H * 0.3)} ${r1(H * 0.34)} Z" fill="#2e4a5e" stroke="#00000077" stroke-width="2"/><path d="M${r1(H * 0.3)} ${r1(H * 0.1)} Q${r1(H * 1.6)} ${r1(H * 0.2)} ${r1(H * 2.9)} ${r1(H * 0.06)}" fill="#8fb0c0" opacity="0.7"/><path d="M${r1(H * 0.6)} ${r1(H * 0.02)} L${r1(H * 2.85)} ${r1(H * 0.01)}" stroke="#0a141c" stroke-width="${r1(Math.max(1, H * 0.04))}"/>${dientes}<circle cx="${r1(H * 0.1)}" cy="${r1(-H * 0.12)}" r="${r1(H * 0.3)}" fill="#c8d8e0"/><circle cx="${r1(H * 0.1)}" cy="${r1(-H * 0.12)}" r="${r1(H * 0.24)}" fill="none" stroke="#5a6a74" stroke-width="${r1(H * 0.08)}" stroke-dasharray="${r1(H * 0.07)} ${r1(H * 0.04)}"/><circle cx="${r1(H * 0.12)}" cy="${r1(-H * 0.12)}" r="${r1(H * 0.13)}" fill="#0a141c"/><circle cx="${r1(H * 0.07)}" cy="${r1(-H * 0.17)}" r="${r1(H * 0.04)}" fill="#ffffff"/></g>`;
  // The plankton it lights: blue sparks along its outline.
  let plancton = "";
  for (let i = 3; i < L; i += 3) {
    const u = i / L;
    const r = rumbo(c, i, o);
    const lado = i % 2 ? 1 : -1;
    const d = grosor(u) * 0.5 + 6 + (i % 5) * 3;
    plancton += `<circle class="ld6-star" style="animation-delay:${(i % 7) * 0.25}s" cx="${r1(c[i]!.x + r.n.x * lado * d)}" cy="${r1(c[i]!.y + r.n.y * lado * d)}" r="${i % 4 ? 1.6 : 2.6}" fill="#5fe0ff"/>`;
  }
  return `<g class="ld-guardian-nado">${aleta(0.82, -1, g * 1.0, g * 0.22)}${aleta(0.4, -1, g * 0.6, g * 0.15)}${cola}${dorsal}${cuerpo(c, grosor, "#2e4a5e", "#8fb0c0", "#5fe0ff")}${aleta(0.82, 1, g * 1.0, g * 0.22)}${aleta(0.4, 1, g * 0.6, g * 0.15)}${cabeza}${plancton}</g>`;
}

/**
 * K5: the 1's tundra, the woolly mammoth (emblemas-y-protectores.md): walking along the top edge of the picture, seen
 * from the side, its column legs on the frame, its long brown guard hair hanging like a skirt, the high domed head and
 * the shoulder hump, the small ears, its tusks curving out, up and in, and its trunk hanging down over the frame's
 * corner. Colours: ours (the hair of the frozen mammoths, reddish brown).
 */
function mamut(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const A = Math.max(m.arriba, 80);
  // Its height over the frame (withers), as much of the top margin as there is.
  const H = Math.min(A * 0.82, f.w * 0.42);
  const L = H * 1.75;
  const x0 = f.x + f.w * 0.62 - L / 2;
  const y = f.y;
  const pelo = "#6a4a30";
  const oscuro = "#4e3622";
  const borde = "#00000077";
  let s = "";
  // The legs: four columns on the frame's edge (far pair darker, behind).
  const pata = (x: number, lejos: boolean) => `<rect x="${r1(x)}" y="${r1(y - H * 0.5)}" width="${r1(H * 0.17)}" height="${r1(H * 0.5)}" rx="${r1(H * 0.05)}" fill="${lejos ? oscuro : pelo}" stroke="${borde}" stroke-width="2"/><ellipse cx="${r1(x + H * 0.085)}" cy="${r1(y)}" rx="${r1(H * 0.1)}" ry="${r1(H * 0.03)}" fill="#2a1e14"/>`;
  s += pata(x0 + L * 0.2, true) + pata(x0 + L * 0.68, true);
  // The body: high at the shoulders, sloping to the rump, with the hump of fat.
  const body = `M${r1(x0 + L * 0.06)} ${r1(y - H * 0.42)} C${r1(x0)} ${r1(y - H * 0.75)}, ${r1(x0 + L * 0.25)} ${r1(y - H * 0.92)}, ${r1(x0 + L * 0.5)} ${r1(y - H * 0.98)} C${r1(x0 + L * 0.66)} ${r1(y - H * 1.04)}, ${r1(x0 + L * 0.8)} ${r1(y - H * 0.98)}, ${r1(x0 + L * 0.86)} ${r1(y - H * 0.8)} L${r1(x0 + L * 0.86)} ${r1(y - H * 0.42)} Z`;
  s += `<path d="${body}" fill="${pelo}" stroke="${borde}" stroke-width="2"/>`;
  // The guard hair hanging from the flank and belly (a skirt of strands).
  for (let i = 0; i <= 18; i++) {
    const xx = x0 + L * (0.07 + (0.78 * i) / 18);
    s += `<path d="M${r1(xx)} ${r1(y - H * 0.5)} q${r1(H * 0.02)} ${r1(H * 0.12)} ${r1(-H * 0.01)} ${r1(H * (0.2 + 0.04 * (i % 3)))}" stroke="${oscuro}" stroke-width="${r1(Math.max(2, H * 0.035))}" fill="none" stroke-linecap="round"/>`;
  }
  s += pata(x0 + L * 0.12, false) + pata(x0 + L * 0.6, false);
  // The tail, short.
  s += `<path d="M${r1(x0 + L * 0.06)} ${r1(y - H * 0.7)} q${r1(-H * 0.12)} ${r1(H * 0.1)} ${r1(-H * 0.1)} ${r1(H * 0.28)}" stroke="${oscuro}" stroke-width="${r1(H * 0.04)}" fill="none" stroke-linecap="round"/>`;
  // The head, high and domed, its small ear, its eye.
  const hx = x0 + L * 0.9;
  const hy = y - H * 0.85;
  s += `<g transform="translate(${r1(hx)} ${r1(hy)})"><path d="M${r1(-H * 0.12)} ${r1(H * 0.12)} C${r1(-H * 0.1)} ${r1(-H * 0.32)}, ${r1(H * 0.3)} ${r1(-H * 0.36)}, ${r1(H * 0.3)} ${r1(H * 0.02)} L${r1(H * 0.22)} ${r1(H * 0.3)} L${r1(-H * 0.05)} ${r1(H * 0.3)} Z" fill="${pelo}" stroke="${borde}" stroke-width="2"/><ellipse cx="${r1(H * 0.02)}" cy="${r1(H * 0.02)}" rx="${r1(H * 0.06)}" ry="${r1(H * 0.08)}" fill="${oscuro}"/><circle cx="${r1(H * 0.18)}" cy="${r1(-H * 0.02)}" r="${r1(Math.max(1.5, H * 0.022))}" fill="#120c08"/>`;
  // The tusks: out, down and up, curving in.
  s += `<path d="M${r1(H * 0.22)} ${r1(H * 0.24)} C${r1(H * 0.6)} ${r1(H * 0.7)}, ${r1(H * 1.0)} ${r1(H * 0.4)}, ${r1(H * 0.78)} ${r1(H * 0.02)}" stroke="#e8dcc0" stroke-width="${r1(H * 0.06)}" fill="none" stroke-linecap="round"/>`;
  // The trunk, hanging down over the frame's top edge and curling at the tip.
  s += `<path d="M${r1(H * 0.26)} ${r1(H * 0.22)} C${r1(H * 0.36)} ${r1(H * 0.7)}, ${r1(H * 0.3)} ${r1(H * 1.1)}, ${r1(H * 0.42)} ${r1(H * 1.3)} q${r1(H * 0.1)} ${r1(H * 0.08)} ${r1(H * 0.12)} ${r1(-H * 0.04)}" stroke="${pelo}" stroke-width="${r1(H * 0.09)}" fill="none" stroke-linecap="round"/></g>`;
  return `<g class="ld-guardian-mamut">${s}</g>`;
}

const DIBUJO: Readonly<Record<Guardian, (f: F, w: number, h: number) => string>> = { anaconda, kraken, dragon, quetzalcoatlus, ichthyotitan, mamut };

/** The cover's overlay for a screen `w` × `h` px: the picture's frame and the guardian (if any) in the margin round it. */
export function portadaGuardian(quien: Guardian | undefined, w: number, h: number): string {
  const f = marcoDe(w, h);
  const marco = `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="14" fill="none" stroke="#e8d9a8" stroke-width="3"/>`;
  const g = quien ? DIBUJO[quien](f, w, h) : "";
  return `<svg class="cs-loading-guardian" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${marco}${g}</svg>`;
}
