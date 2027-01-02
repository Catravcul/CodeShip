/**
 * A7 (Berón 2026-12-14 21:44: «las imágenes de portada… a pantalla completa, con los guardianes dibujados fuera del
 * marco, envolviéndolo»): the frame of a sanctuary's cover and its guardian wrapped round it, drawn for the screen's
 * size (w × h px): the picture fills the frame; the guardian's body weaves over and under the frame's edge, out of it.
 * S1: the Wendigo on the glacier (R9; the anaconda in the selva); S2: the kraken's arms from the corners and its head over the top; S3: the dragon of clouds and
 * lightning; the second parts' guardians (D163; A7, Berón 2026-12-15: «imagen por área de sanctuary»): the island's
 * Quetzalcoatlus, its wings spread over the top and down the sides, and the bottom's Ichthyotitan, swimming round the
 * picture in the plankton it lights; the 1's savanna's deinothere (K7), walking along the top edge; S4: the oasis's dragon, an eel of travertine and moss swimming in the air down the left side. Which area has which: ui/loading-pictures.ts `PORTADAS`. Pure (an SVG string).
 */
export type Guardian = "anaconda" | "wendigo" | "kraken" | "dragon" | "dragon-hielo" | "quetzalcoatlus" | "ichthyotitan" | "deinoterio" | "dragon-oasis" | "tiranosaurio";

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
 * K7: the 1's savanna, the deinothere (emblemas-y-protectores.md): walking along the top edge of the picture, seen from
 * the side, its long column legs on the frame, grey-brown and hairless, the low long head, its short trunk and its
 * tusks from the lower jaw curving down and back like hooks over the frame's corner. Colours: ours (as an elephant's).
 */
function deinoterio(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const A = Math.max(m.arriba, 80);
  const H = Math.min(A * 0.82, f.w * 0.42);
  const L = H * 1.7;
  const x0 = f.x + f.w * 0.62 - L / 2;
  const y = f.y;
  const piel = "#7a6a5e";
  const oscuro = "#5a4a40";
  const borde = "#00000077";
  let s = "";
  // The legs: four tall columns on the frame's edge (far pair darker, behind).
  const pata = (x: number, lejos: boolean) => `<rect x="${r1(x)}" y="${r1(y - H * 0.6)}" width="${r1(H * 0.15)}" height="${r1(H * 0.6)}" rx="${r1(H * 0.04)}" fill="${lejos ? oscuro : piel}" stroke="${borde}" stroke-width="2"/><ellipse cx="${r1(x + H * 0.075)}" cy="${r1(y)}" rx="${r1(H * 0.09)}" ry="${r1(H * 0.025)}" fill="#2a1e14"/>`;
  s += pata(x0 + L * 0.2, true) + pata(x0 + L * 0.68, true);
  // The body: high and level, a little higher at the shoulders.
  const body = `M${r1(x0 + L * 0.06)} ${r1(y - H * 0.52)} C${r1(x0)} ${r1(y - H * 0.82)}, ${r1(x0 + L * 0.25)} ${r1(y - H * 0.96)}, ${r1(x0 + L * 0.5)} ${r1(y - H * 0.98)} C${r1(x0 + L * 0.68)} ${r1(y - H * 1.0)}, ${r1(x0 + L * 0.82)} ${r1(y - H * 0.95)}, ${r1(x0 + L * 0.86)} ${r1(y - H * 0.8)} L${r1(x0 + L * 0.86)} ${r1(y - H * 0.52)} Z`;
  s += `<path d="${body}" fill="${piel}" stroke="${borde}" stroke-width="2"/>`;
  // Its wrinkles.
  for (let i = 0; i < 6; i++) s += `<path d="M${r1(x0 + L * (0.2 + i * 0.1))} ${r1(y - H * 0.9)} q${r1(H * 0.03)} ${r1(H * 0.15)} 0 ${r1(H * 0.3)}" stroke="${oscuro}" stroke-width="1.5" fill="none"/>`;
  s += pata(x0 + L * 0.12, false) + pata(x0 + L * 0.6, false);
  s += `<path d="M${r1(x0 + L * 0.06)} ${r1(y - H * 0.78)} q${r1(-H * 0.1)} ${r1(H * 0.1)} ${r1(-H * 0.08)} ${r1(H * 0.3)}" stroke="${oscuro}" stroke-width="${r1(H * 0.035)}" fill="none" stroke-linecap="round"/>`;
  // The head, low and long, its ear and its eye.
  const hx = x0 + L * 0.9;
  const hy = y - H * 0.78;
  s += `<g transform="translate(${r1(hx)} ${r1(hy)})"><path d="M${r1(-H * 0.12)} ${r1(-H * 0.12)} C${r1(-H * 0.02)} ${r1(-H * 0.26)}, ${r1(H * 0.34)} ${r1(-H * 0.18)}, ${r1(H * 0.36)} ${r1(H * 0.06)} L${r1(H * 0.3)} ${r1(H * 0.22)} L${r1(-H * 0.06)} ${r1(H * 0.22)} Z" fill="${piel}" stroke="${borde}" stroke-width="2"/><ellipse cx="${r1(0)}" cy="${r1(0)}" rx="${r1(H * 0.07)}" ry="${r1(H * 0.1)}" fill="${oscuro}"/><circle cx="${r1(H * 0.2)}" cy="${r1(-H * 0.06)}" r="${r1(Math.max(1.5, H * 0.02))}" fill="#120c08"/>`;
  // The short trunk.
  s += `<path d="M${r1(H * 0.34)} ${r1(H * 0.08)} C${r1(H * 0.42)} ${r1(H * 0.3)}, ${r1(H * 0.4)} ${r1(H * 0.42)}, ${r1(H * 0.46)} ${r1(H * 0.5)}" stroke="${piel}" stroke-width="${r1(H * 0.08)}" fill="none" stroke-linecap="round"/>`;
  // The tusks from the lower jaw: down, then curving back like hooks.
  s += `<path d="M${r1(H * 0.22)} ${r1(H * 0.22)} C${r1(H * 0.26)} ${r1(H * 0.5)}, ${r1(H * 0.16)} ${r1(H * 0.66)}, ${r1(H * 0.02)} ${r1(H * 0.62)}" stroke="#e8dcc0" stroke-width="${r1(H * 0.055)}" fill="none" stroke-linecap="round"/></g>`;
  return `<g class="ld-guardian-deinoterio">${s}</g>`;
}

/**
 * S1's glacier (R9), the Wendigo: gaunt and hunched, it stands in the right margin, taller than the picture; its
 * deer's skull with the wide antlers leans over the top margin and one long clawed arm reaches down across the
 * picture's corner; its tail curls in the bottom margin.
 */
function wendigo(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const piel = "#5b4444";
  const oscuro = "#2e2626";
  const hueso = "#e4dccd";
  const asta = "#3b2e22";
  const borde = "#00000066";
  const x1 = f.x + f.w;
  const g = Math.max(10, Math.min(w * 0.06, 46));
  // Its spine, from the hips by the bottom right corner, hunched over the picture's right edge, up to the neck.
  const cadera = { x: Math.min(w - g, x1 + g * 0.6), y: m.yb + m.abajo * 0.35 };
  const hombro = { x: x1 - g * 0.4, y: f.y + f.h * 0.15 };
  const cabeza = { x: x1 - g * 2.2, y: f.y - Math.max(m.arriba, 60) * 0.4 };
  let s = "";
  const linea = (pts: { x: number; y: number }[], grosor: number, color: string) => {
    const c = curva(pts);
    s += trazo(c, grosor * 0.7, grosor, color, oscuro);
  };
  // The legs: digitigrade, bent, down into the bottom margin.
  for (const k of [-1, 1]) {
    const pie = { x: cadera.x + k * g * 0.9, y: Math.min(h - g * 0.3, m.yb + m.abajo * 0.92) };
    linea([cadera, { x: cadera.x + k * g * 0.5 - g * 0.8, y: (cadera.y + pie.y) / 2 }, { x: pie.x + g * 0.3, y: pie.y - g * 0.9 }, pie], g * 0.45, oscuro);
  }
  // The tail, long and thin, curling along the bottom margin, with its tuft.
  const cola = [cadera, { x: cadera.x - g * 2, y: cadera.y + m.abajo * 0.3 }, { x: w * 0.45, y: m.yb + m.abajo * 0.7 }, { x: w * 0.2, y: m.yb + m.abajo * 0.5 }, { x: w * 0.1, y: m.yb + m.abajo * 0.75 }];
  linea(cola, g * 0.18, piel);
  const fin = cola[cola.length - 1]!;
  for (let i = 0; i < 7; i++) s += `<path d="M${r1(fin.x)} ${r1(fin.y)} l${r1(-g * 0.6 + i * g * 0.15)} ${r1(g * 0.5 + (i % 2) * g * 0.2)}" stroke="#181515" stroke-width="${r1(g * 0.12)}" stroke-linecap="round"/>`;
  // The trunk: the spine and the ribs showing through.
  linea([cadera, { x: x1 + g * 1.1, y: f.y + f.h * 0.6 }, hombro], g * 0.9, piel);
  for (let i = 0; i < 6; i++) {
    const t = 0.35 + i * 0.09;
    const y = cadera.y + (hombro.y - cadera.y) * t;
    const x = cadera.x + (hombro.x - cadera.x) * t + g * 0.5;
    s += `<path d="M${r1(x - g * 0.6)} ${r1(y)} q${r1(g * 0.45)} ${r1(g * 0.25)} ${r1(g * 0.9)} 0" stroke="#7a3a36" stroke-width="${r1(g * 0.09)}" fill="none" stroke-linecap="round"/>`;
  }
  // The arms: very long; the near one reaches down over the picture's corner, four hooked claws.
  const mano = { x: x1 - f.w * 0.28, y: f.y + f.h * 0.72 };
  linea([hombro, { x: x1 - g * 0.2, y: f.y + f.h * 0.42 }, { x: x1 - f.w * 0.15, y: f.y + f.h * 0.6 }, mano], g * 0.3, oscuro);
  for (let i = 0; i < 4; i++) s += `<path d="M${r1(mano.x)} ${r1(mano.y)} q${r1(-g * 0.3 + i * g * 0.2)} ${r1(g * 0.6)} ${r1(-g * 0.1 + i * g * 0.22)} ${r1(g * 0.95)}" stroke="#101010" stroke-width="${r1(g * 0.09)}" fill="none" stroke-linecap="round"/>`;
  linea([hombro, { x: x1 + g * 1.4, y: f.y + f.h * 0.35 }, { x: Math.min(w - g * 0.4, x1 + g * 1.6), y: f.y + f.h * 0.75 }], g * 0.26, oscuro);
  // The black mane over the neck and shoulders.
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = hombro.x + (cabeza.x - hombro.x) * t * 0.8;
    const y = hombro.y + (cabeza.y - hombro.y) * t * 0.8;
    s += `<path d="M${r1(x)} ${r1(y)} l${r1(g * (0.2 + 0.4 * ((i * 7) % 3) / 2))} ${r1(g * 0.9)}" stroke="#181515" stroke-width="${r1(g * 0.22)}" stroke-linecap="round"/>`;
  }
  linea([hombro, { x: (hombro.x + cabeza.x) / 2 + g * 0.3, y: (hombro.y + cabeza.y) / 2 }, cabeza], g * 0.4, "#181515");
  // The deer's skull, the dark sockets with their cold glint, the teeth; the wide antlers with their tines.
  const H = g * 1.1;
  let cab = `<path d="M${r1(-H * 0.5)} ${r1(-H * 0.45)} Q${r1(H * 0.2)} ${r1(-H * 0.7)} ${r1(H * 0.45)} ${r1(-H * 0.2)} L${r1(H * 0.15)} ${r1(H * 1.1)} Q0 ${r1(H * 1.25)} ${r1(-H * 0.15)} ${r1(H * 1.1)} Z" fill="${hueso}" stroke="${borde}" stroke-width="2"/>`;
  cab += `<ellipse cx="${r1(-H * 0.2)}" cy="${r1(-H * 0.1)}" rx="${r1(H * 0.13)}" ry="${r1(H * 0.17)}" fill="#120c08"/><ellipse cx="${r1(H * 0.18)}" cy="${r1(-H * 0.1)}" rx="${r1(H * 0.13)}" ry="${r1(H * 0.17)}" fill="#120c08"/>`;
  cab += `<circle cx="${r1(-H * 0.2)}" cy="${r1(-H * 0.12)}" r="${r1(H * 0.04)}" fill="#9ad8e8"/><circle cx="${r1(H * 0.18)}" cy="${r1(-H * 0.12)}" r="${r1(H * 0.04)}" fill="#9ad8e8"/>`;
  for (let i = 0; i < 5; i++) cab += `<path d="M${r1(-H * 0.12 + i * H * 0.06)} ${r1(H * 0.95)} l0 ${r1(H * 0.14)}" stroke="#d8cfbe" stroke-width="${r1(H * 0.04)}"/>`;
  for (const k of [-1, 1]) {
    const bx = k * H * 0.3;
    const by = -H * 0.45;
    const tx = k * H * 2.1;
    const ty = -H * 1.5;
    cab += `<path d="M${r1(bx)} ${r1(by)} Q${r1(k * H * 1.2)} ${r1(-H * 0.6)} ${r1(tx)} ${r1(ty)}" stroke="${asta}" stroke-width="${r1(H * 0.14)}" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const px = bx + (tx - bx) * t;
      const py = by + (ty - by) * t - H * 0.25 * Math.sin(Math.PI * t);
      cab += `<path d="M${r1(px)} ${r1(py)} l${r1(k * H * 0.12)} ${r1(-H * (0.4 + 0.1 * i))}" stroke="${asta}" stroke-width="${r1(H * 0.08)}" stroke-linecap="round"/>`;
    }
  }
  s += `<g transform="translate(${r1(cabeza.x)} ${r1(cabeza.y)}) rotate(-12)">${cab}</g>`;
  return `<g class="ld-guardian-wendigo">${s}</g>`;
}

/**
 * The pole of the dragon (Berón 2026-12-18, his photo): the ice dragon. Its white-blue body of frost coils in the bottom
 * margin and climbs the picture's left side, a row of ice spikes down its back and tail, a blue see-through wing hung
 * with icicles behind it; its head in the top margin with its crown of shards, its cyan eye and its breath of frost.
 */
function dragonHielo(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const g = Math.min(w * 0.11, Math.max(m.arriba, 60) * 0.3);
  const x0 = f.x;
  const c = curva([
    { x: w * 0.92, y: m.yb + m.abajo * 0.8 },
    { x: w * 0.62, y: m.yb + m.abajo * 0.55 },
    { x: w * 0.3, y: m.yb + m.abajo * 0.8 },
    { x: w * 0.08, y: m.yb + m.abajo * 0.4 },
    { x: x0 - g * 0.1, y: m.yb - f.h * 0.1 },
    { x: x0 + g * 0.3, y: f.y + f.h * 0.45 },
    { x: x0 - g * 0.2, y: f.y + f.h * 0.08 },
    { x: w * 0.24, y: f.y - m.arriba * 0.38 },
    { x: w * 0.47, y: f.y - m.arriba * 0.5 },
  ], 10);
  const o = { x: f.x + f.w / 2, y: f.y + f.h / 2 };
  // The wing behind: a membrane between three long fingers from the shoulder, icicles under its bones.
  const sh = c[Math.floor(c.length * 0.62)]!;
  const G = g * 2.6;
  const dedos = [
    { x: sh.x + G * 1.5, y: sh.y - G * 1.2 },
    { x: sh.x + G * 1.9, y: sh.y - G * 0.4 },
    { x: sh.x + G * 1.6, y: sh.y + G * 0.35 },
  ];
  let ala = `<path class="ld-guardian-ala" d="M${r1(sh.x)} ${r1(sh.y)} L${dedos.map((p) => `${r1(p.x)} ${r1(p.y)}`).join(" L")} Q${r1(sh.x + G * 0.8)} ${r1(sh.y + G * 0.3)} ${r1(sh.x)} ${r1(sh.y + g * 0.6)} Z" fill="#5aa2d6" fill-opacity="0.62" stroke="#dff5ff" stroke-width="3" stroke-linejoin="round"/>`;
  for (const p of dedos) {
    ala += `<path d="M${r1(sh.x)} ${r1(sh.y)} L${r1(p.x)} ${r1(p.y)}" stroke="#e6f4fb" stroke-width="${r1(Math.max(2, g * 0.12))}" stroke-linecap="round"/>`;
    for (let k = 1; k < 6; k++) {
      const q = { x: sh.x + ((p.x - sh.x) * k) / 6, y: sh.y + ((p.y - sh.y) * k) / 6 };
      const L = g * (0.25 + 0.3 * Math.abs(Math.sin(k * 1.7)));
      ala += `<path class="ld-guardian-carambano" d="M${r1(q.x - g * 0.05)} ${r1(q.y)} L${r1(q.x)} ${r1(q.y + L)} L${r1(q.x + g * 0.05)} ${r1(q.y)} Z" fill="#e8f8ff" fill-opacity="0.9"/>`;
    }
  }
  let svg = `<g class="ld-guardian-dragon-hielo">${ala}`;
  svg += cuerpo(c, (u) => g * (0.18 + 0.62 * u), "#cfe3f0", "#ffffff", "#7ff8ff");
  // The spikes down its back and tail: ice points on its outer side.
  for (let i = 2; i < c.length - 2; i += 2) {
    const u = i / (c.length - 1);
    const { n } = rumbo(c, i, o);
    const p = c[i]!;
    const r = g * (0.18 + 0.62 * u) * 0.5;
    const L = g * (0.25 + 0.35 * u);
    const b = { x: p.x + n.x * r, y: p.y + n.y * r };
    svg += `<path d="M${r1(b.x - n.y * g * 0.09)} ${r1(b.y + n.x * g * 0.09)} L${r1(b.x + n.x * L)} ${r1(b.y + n.y * L)} L${r1(b.x + n.y * g * 0.09)} ${r1(b.y - n.x * g * 0.09)} Z" fill="#bfe8ff" stroke="#ffffff" stroke-width="1"/>`;
  }
  const hd = c[c.length - 1]!;
  const H = g * 1.05;
  // The head: a long wedge, a crown of shards swept back, the cyan eye, icicles under the jaw and the breath of frost.
  const corona = [-0.9, -0.55, -0.2, 0.15, 0.5].map((a, k) => `<path d="M${r1(-H * 0.35)} ${r1(-H * 0.3)} L${r1(-H * (1.3 + 0.25 * Math.cos(k)))} ${r1(-H * (0.6 + a))} L${r1(-H * 0.15)} ${r1(-H * 0.05)} Z" fill="#bfe8ff" stroke="#ffffff" stroke-width="1"/>`).join("");
  const barba = [0.1, 0.4, 0.7, 1.0].map((x, k) => `<path d="M${r1(H * x)} ${r1(H * 0.32)} l${r1(H * 0.05)} ${r1(H * (0.3 + 0.12 * k))} l${r1(H * 0.05)} ${r1(-H * (0.3 + 0.12 * k))} Z" fill="#e8f8ff"/>`).join("");
  const aliento = [0, 1, 2, 3, 4, 5, 6].map((k) => `<circle cx="${r1(H * (2.0 + k * 0.32))}" cy="${r1(H * (0.12 + 0.05 * Math.sin(k * 2.1)))}" r="${r1(H * (0.1 + k * 0.05))}" fill="#9ff4ff" fill-opacity="${r1(0.55 - k * 0.06)}"/>`).join("");
  svg += `<g transform="translate(${r1(hd.x)} ${r1(hd.y)})">${corona}<path d="M${r1(-H * 0.5)} ${r1(-H * 0.45)} Q${r1(H * 0.8)} ${r1(-H * 0.7)} ${r1(H * 1.9)} ${r1(-H * 0.05)} L${r1(H * 1.85)} ${r1(H * 0.12)} L${r1(-H * 0.4)} ${r1(H * 0.4)} Z" fill="#d8eaf4" stroke="#00000055" stroke-width="2"/><path class="ld-guardian-boca" d="M${r1(H * 0.2)} ${r1(H * 0.18)} L${r1(H * 1.85)} ${r1(H * 0.12)} L${r1(H * 1.7)} ${r1(H * 0.32)} L${r1(H * 0.25)} ${r1(H * 0.36)} Z" fill="#1a4c70"/>${barba}<circle cx="${r1(H * 0.6)}" cy="${r1(-H * 0.22)}" r="${r1(H * 0.13)}" fill="#7ff8ff"/><circle cx="${r1(H * 0.6)}" cy="${r1(-H * 0.22)}" r="${r1(H * 0.26)}" fill="#7ff8ff" fill-opacity="0.25"/>${aliento}</g></g>`;
  return svg;
}

/**
 * S4, the oasis's dragon (Berón's plate, docs/design/oasis.md): its long tail curls in the bottom margin, its body of
 * travertine climbs the picture's left side with moss on its back and pale plates on its belly, and its head looks along
 * the top margin with the olm's feathery gills, its tendrils and a small wing.
 */
function dragonOasis(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const g = Math.min(w * 0.12, Math.max(m.arriba, 60) * 0.32);
  const c = curva([
    { x: w * 0.7, y: m.yb + m.abajo * 0.42 },
    { x: w * 0.88, y: m.yb + m.abajo * 0.62 },
    { x: w * 0.68, y: m.yb + m.abajo * 0.84 },
    { x: w * 0.38, y: m.yb + m.abajo * 0.62 },
    { x: w * 0.1, y: m.yb + m.abajo * 0.48 },
    { x: f.x - g * 0.05, y: m.yb - f.h * 0.12 },
    { x: f.x + g * 0.35, y: f.y + f.h * 0.5 },
    { x: f.x - g * 0.15, y: f.y + f.h * 0.12 },
    { x: w * 0.2, y: f.y - m.arriba * 0.34 },
    { x: w * 0.44, y: f.y - m.arriba * 0.5 },
  ], 10);
  const o = { x: f.x + f.w / 2, y: f.y + f.h / 2 };
  const grueso = (u: number) => g * (0.12 + 0.72 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5));
  // The little wing at its shoulder, rosy, between three fingers.
  const s = c[Math.floor(c.length * 0.8)]!;
  const A = g * 1.9;
  const dedos = [[0.9, -1.25], [1.35, -0.75], [1.3, -0.1]].map(([x, y]) => ({ x: s.x + A * x!, y: s.y + A * y! }));
  let svg = `<g class="ld-guardian-dragon-oasis"><path d="M${r1(s.x)} ${r1(s.y)} L${dedos.map((p) => `${r1(p.x)} ${r1(p.y)}`).join(" L")} Q${r1(s.x + A * 0.5)} ${r1(s.y + A * 0.2)} ${r1(s.x)} ${r1(s.y + g * 0.4)} Z" fill="#d8968c" fill-opacity="0.72" stroke="#7a4a48" stroke-width="2" stroke-linejoin="round"/>`;
  for (const p of dedos) svg += `<path d="M${r1(s.x)} ${r1(s.y)} L${r1(p.x)} ${r1(p.y)}" stroke="#ecc4a0" stroke-width="${r1(Math.max(2, g * 0.12))}" stroke-linecap="round"/>`;
  svg += cuerpo(c, grueso, "#a596a6", "#e6dcc0", "#efe6cc");
  // The moss on its back (its outer side) and the pale plates of its belly.
  for (let i = 3; i < c.length - 3; i++) {
    const u = i / (c.length - 1);
    const { n } = rumbo(c, i, o);
    const p = c[i]!;
    const r = grueso(u) * 0.46;
    if (u > 0.3) svg += `<circle cx="${r1(p.x + n.x * r)}" cy="${r1(p.y + n.y * r)}" r="${r1(g * (0.09 + 0.07 * Math.abs(Math.sin(i * 1.9))))}" fill="${["#5f8a3a", "#7aa84a", "#4a7034"][i % 3]}"/>`;
    if (i % 2) svg += `<ellipse cx="${r1(p.x - n.x * r * 0.85)}" cy="${r1(p.y - n.y * r * 0.85)}" rx="${r1(grueso(u) * 0.13)}" ry="${r1(grueso(u) * 0.09)}" fill="#f3ecd8" stroke="#00000033" stroke-width="1"/>`;
  }
  // The head: long and blunt, the gills of the olm in three pairs of rosy plumes behind it, tendrils, an amber eye.
  const hd = c[c.length - 1]!;
  const H = g * 1.1;
  const branquias = [-1.05, -0.6, -0.15, 0.35].map((a, k) => {
    const L = H * (1.35 - 0.12 * k);
    const [x, y] = [-H * 0.2 - Math.cos(a) * L, Math.sin(a) * L - H * 0.15];
    const barbas = [0.35, 0.55, 0.75, 0.95].map((q) => `M${r1(-H * 0.2 + (x + H * 0.2) * q)} ${r1(-H * 0.1 + (y + H * 0.1) * q)} l${r1(-H * 0.16)} ${r1(-H * 0.2)} m${r1(H * 0.16)} ${r1(H * 0.2)} l${r1(-H * 0.2)} ${r1(H * 0.14)}`).join(" ");
    return `<path d="M${r1(-H * 0.2)} ${r1(-H * 0.1)} L${r1(x)} ${r1(y)} ${barbas}" stroke="#f2b496" stroke-width="${r1(H * 0.09)}" fill="none" stroke-linecap="round"/>`;
  }).join("");
  const hebras = [0.5, 0.95, 1.4].map((x, k) => `<path d="M${r1(H * x)} ${r1(H * 0.3)} q${r1(-H * 0.1)} ${r1(H * 0.4)} ${r1(H * 0.12)} ${r1(H * (0.7 - 0.12 * k))}" stroke="#f0c8a8" stroke-width="${r1(H * 0.08)}" fill="none" stroke-linecap="round"/>`).join("");
  svg += `<g transform="translate(${r1(hd.x)} ${r1(hd.y)})">${branquias}${hebras}<path d="M${r1(-H * 0.5)} ${r1(-H * 0.42)} Q${r1(H * 0.6)} ${r1(-H * 0.72)} ${r1(H * 1.7)} ${r1(-H * 0.28)} Q${r1(H * 2.05)} ${r1(-H * 0.02)} ${r1(H * 1.7)} ${r1(H * 0.16)} L${r1(-H * 0.4)} ${r1(H * 0.42)} Z" fill="#b9a4ac" stroke="#00000055" stroke-width="2"/><path d="M${r1(H * 0.25)} ${r1(H * 0.2)} Q${r1(H * 1)} ${r1(H * 0.12)} ${r1(H * 1.75)} ${r1(H * 0.02)}" stroke="#6a4a56" stroke-width="${r1(H * 0.07)}" fill="none"/><circle cx="${r1(H * 0.72)}" cy="${r1(-H * 0.28)}" r="${r1(H * 0.15)}" fill="#ffb84a"/><circle cx="${r1(H * 0.76)}" cy="${r1(-H * 0.28)}" r="${r1(H * 0.06)}" fill="#1a1208"/><circle cx="${r1(H * 1.68)}" cy="${r1(-H * 0.16)}" r="${r1(H * 0.05)}" fill="#5a4450"/></g></g>`;
  return svg;
}

const DIBUJO: Readonly<Record<Guardian, (f: F, w: number, h: number) => string>> = { anaconda, wendigo, kraken, dragon, "dragon-hielo": dragonHielo, quetzalcoatlus, ichthyotitan, deinoterio, "dragon-oasis": dragonOasis, tiranosaurio };

/**
 * Earth medio, the colossal tyrannosaur: of earth, roots and stone, a wood of conifers on its back. It stands behind the
 * picture, its head open over the top edge and its tail down the left side to the bottom margin.
 */
function tiranosaurio(f: F, w: number, h: number): string {
  const m = margenes(f, h);
  const A = Math.max(m.arriba, 80);
  const [x0, x1] = [f.x, f.x + f.w];
  const g = Math.min(A * 0.42, f.w * 0.2);
  const [tierra, clara, oscura] = ["#6b4f35", "#a58558", "#3c2c1e"];
  const lomo = curva([
    { x: x1 - g * 1.5, y: f.y - A * 0.46 },
    { x: x1 - f.w * 0.42, y: f.y - g * 0.42 },
    { x: x0 + f.w * 0.3, y: f.y - g * 0.5 },
    { x: x0 - g * 0.05, y: f.y + f.h * 0.1 },
    { x: x0 - g * 0.1, y: f.y + f.h * 0.6 },
    { x: x0 + g * 0.5, y: m.yb + m.abajo * 0.16 },
    { x: w * 0.5, y: m.yb + Math.min(m.abajo * 0.24, g * 1.2) },
    { x: x1 - g * 0.3, y: m.yb + Math.min(m.abajo * 0.16, g * 0.8) },
  ]);
  const grosor = (u: number): number => g * (u < 0.12 ? 0.72 + 3.2 * u : 1.1 * (1 - u) ** 1.15 + 0.08);
  // The conifers along its back.
  let pinos = "";
  const o = { x: f.x + f.w / 2, y: f.y + f.h / 2 };
  for (let k = 0; k < 15; k++) {
    const i = Math.round(lomo.length * (0.12 + 0.036 * k));
    const { n } = rumbo(lomo, i, o);
    const p = lomo[i]!;
    const q = { x: p.x + n.x * grosor(i / lomo.length) * 0.42, y: p.y + n.y * grosor(i / lomo.length) * 0.42 };
    const a = g * (0.5 + 0.18 * Math.sin(k * 2.1)) * (k > 9 ? 0.6 : 1);
    const giro = deg(Math.atan2(n.y, n.x) + Math.PI / 2);
    pinos += `<g transform="translate(${r1(q.x)} ${r1(q.y)}) rotate(${giro})"><path d="M0 ${r1(a * 0.1)} L0 ${r1(-a * 0.3)}" stroke="#4a3322" stroke-width="${r1(a * 0.09)}"/>${[0, 1, 2].map((j) => `<path d="M${r1(-a * (0.25 - 0.06 * j))} ${r1(-a * (0.2 + 0.24 * j))} L0 ${r1(-a * (0.58 + 0.24 * j))} L${r1(a * (0.25 - 0.06 * j))} ${r1(-a * (0.2 + 0.24 * j))} Z" fill="${j % 2 ? "#4f7f3c" : "#3c6a30"}"/>`).join("")}</g>`;
  }
  // Its foot on the picture's edge, three claws over it.
  const pie = (x: number, s: number): string => `<path d="M${r1(x - s * 0.5)} ${r1(f.y - s * 0.7)} Q${r1(x - s * 0.7)} ${r1(f.y + s * 0.1)} ${r1(x - s * 0.5)} ${r1(f.y + s * 0.16)} L${r1(x + s * 0.6)} ${r1(f.y + s * 0.16)} Q${r1(x + s * 0.5)} ${r1(f.y - s * 0.3)} ${r1(x + s * 0.35)} ${r1(f.y - s * 0.7)} Z" fill="${tierra}" stroke="#00000077" stroke-width="2"/>${[-0.35, 0.02, 0.4].map((d) => `<path d="M${r1(x + s * (d - 0.1))} ${r1(f.y + s * 0.08)} L${r1(x + s * d)} ${r1(f.y + s * 0.5)} L${r1(x + s * (d + 0.12))} ${r1(f.y + s * 0.08)} Z" fill="#e6dcc0" stroke="#00000055"/>`).join("")}`;
  // The head: deep jaws open, teeth, a small eye under its brow.
  const H = g * 0.62;
  const hd = lomo[0]!;
  const dientes = (y: number, s: 1 | -1, n: number, de: number, a: number): string => Array.from({ length: n }, (_, i) => `<path d="M${r1(H * (de + ((a - de) * i) / n))} ${r1(H * y)} l${r1(H * 0.07)} ${r1(s * H * (0.2 + 0.08 * (i % 2)))} l${r1(H * 0.07)} ${r1(-s * H * (0.2 + 0.08 * (i % 2)))}" fill="#fff6e0"/>`).join("");
  const cabeza = `<g transform="translate(${r1(hd.x)} ${r1(hd.y)}) rotate(8)"><path d="M${r1(-H * 0.5)} ${r1(H * 0.1)} L${r1(H * 1.75)} ${r1(H * 0.62)} Q${r1(H * 1.9)} ${r1(H * 0.84)} ${r1(H * 1.6)} ${r1(H * 0.9)} L${r1(H * 0.1)} ${r1(H * 0.86)} Q${r1(-H * 0.5)} ${r1(H * 0.8)} ${r1(-H * 0.6)} ${r1(H * 0.3)} Z" fill="${oscura}" stroke="#00000077" stroke-width="2"/>${dientes(0.58, -1, 6, 0.5, 1.6)}<path d="M${r1(-H * 0.7)} ${r1(-H * 0.5)} Q${r1(-H * 0.1)} ${r1(-H * 1.0)} ${r1(H * 0.6)} ${r1(-H * 0.72)} L${r1(H * 1.9)} ${r1(-H * 0.4)} Q${r1(H * 2.15)} ${r1(-H * 0.2)} ${r1(H * 2.0)} ${r1(H * 0.12)} L${r1(H * 0.2)} ${r1(H * 0.2)} Q${r1(-H * 0.4)} ${r1(H * 0.5)} ${r1(-H * 0.7)} ${r1(H * 0.3)} Z" fill="${tierra}" stroke="#00000077" stroke-width="2"/>${dientes(0.12, 1, 8, 0.4, 1.95)}<path d="M${r1(H * 0.2)} ${r1(-H * 0.62)} Q${r1(H * 0.5)} ${r1(-H * 0.86)} ${r1(H * 0.84)} ${r1(-H * 0.56)}" stroke="${oscura}" stroke-width="${r1(H * 0.13)}" fill="none" stroke-linecap="round"/><circle cx="${r1(H * 0.56)}" cy="${r1(-H * 0.44)}" r="${r1(H * 0.12)}" fill="#ffc23a"/><circle cx="${r1(H * 0.59)}" cy="${r1(-H * 0.44)}" r="${r1(H * 0.05)}" fill="#140a04"/><ellipse cx="${r1(H * 1.8)}" cy="${r1(-H * 0.22)}" rx="${r1(H * 0.09)}" ry="${r1(H * 0.05)}" fill="#140a04"/><path d="M${r1(-H * 0.5)} ${r1(-H * 0.5)} q${r1(H * 0.5)} ${r1(-H * 0.3)} ${r1(H * 0.9)} ${r1(-H * 0.18)}" stroke="#6f9440" stroke-width="${r1(H * 0.16)}" fill="none" stroke-linecap="round"/></g>`;
  return `<g class="ld-guardian-tiranosaurio">${pinos}${cuerpo(lomo, grosor, tierra, clara)}${pie(x0 + f.w * 0.3, g * 0.9)}${pie(x0 + f.w * 0.56, g * 0.7)}${cabeza}</g>`;
}

/** The cover's overlay for a screen `w` × `h` px: the picture's frame and the guardian (if any) in the margin round it. */
export function portadaGuardian(quien: Guardian | undefined, w: number, h: number): string {
  const f = marcoDe(w, h);
  const marco = `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="14" fill="none" stroke="#e8d9a8" stroke-width="3"/>`;
  const g = quien ? DIBUJO[quien](f, w, h) : "";
  return `<svg class="cs-loading-guardian" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${marco}${g}</svg>`;
}
