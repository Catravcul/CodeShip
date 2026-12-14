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

/** The frame inside the screen: a margin all round where the guardian lies (px). */
export function marcoDe(w: number, h: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const m = Math.round(Math.max(28, Math.min(w, h) * 0.09));
  return { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
}

type P = { x: number; y: number };

/** A point at `t` (0–1) round the frame's edge, clockwise from its top-left corner, pushed `off` px outward. */
function enBorde(f: ReturnType<typeof marcoDe>, t: number, off: number): P {
  const per = 2 * (f.w + f.h);
  let d = (((t % 1) + 1) % 1) * per;
  if (d < f.w) return { x: f.x + d, y: f.y - off };
  d -= f.w;
  if (d < f.h) return { x: f.x + f.w + off, y: f.y + d };
  d -= f.h;
  if (d < f.w) return { x: f.x + f.w - d, y: f.y + f.h + off };
  d -= f.w;
  return { x: f.x - off, y: f.y + f.h - d };
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const ruta = (ps: readonly P[]) => ps.map((p, i) => `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`).join(" ");

/** A body round the frame from `t0` to `t1`, weaving across the edge (`amp` px, `n` waves), `grosor` px thick, tapering. */
function cuerpo(f: ReturnType<typeof marcoDe>, t0: number, t1: number, amp: number, n: number, grosor: number, color: string, dibujo: string, cls: string): { svg: string; cabeza: P; dir: P } {
  const N = 160;
  const pts: P[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    pts.push(enBorde(f, t0 + (t1 - t0) * u, amp * Math.sin(u * n * Math.PI * 2)));
  }
  // Tapering: the tail (start) thin, the neck (end) full: segments of decreasing width.
  const tramos = 8;
  let svg = "";
  for (let k = 0; k < tramos; k++) {
    const a = Math.floor((k * N) / tramos);
    const b = Math.floor(((k + 1) * N) / tramos);
    const g = grosor * (0.25 + (0.75 * (k + 1)) / tramos);
    const p = ruta(pts.slice(a, b + 1));
    svg += `<path class="${cls}" d="${p}" stroke="${color}" stroke-width="${r1(g)}" fill="none" stroke-linecap="round"/>`;
    svg += `<path d="${p}" stroke="${dibujo}" stroke-width="${r1(g * 0.45)}" stroke-dasharray="${r1(g * 0.6)} ${r1(g * 0.9)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  }
  const cabeza = pts[N]!;
  const prev = pts[N - 3]!;
  const l = Math.hypot(cabeza.x - prev.x, cabeza.y - prev.y) || 1;
  return { svg, cabeza, dir: { x: (cabeza.x - prev.x) / l, y: (cabeza.y - prev.y) / l } };
}

function anaconda(f: ReturnType<typeof marcoDe>, s: number): string {
  const g = s * 0.075;
  const c = cuerpo(f, 0.08, 0.94, g * 0.9, 9, g, "#556b2f", "#1f2a12", "ld-guardian-cuerpo");
  const { cabeza: h, dir: d } = c;
  const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI;
  return `${c.svg}<g transform="translate(${r1(h.x)} ${r1(h.y)}) rotate(${r1(ang)})"><ellipse rx="${r1(g * 1.1)}" ry="${r1(g * 0.7)}" cx="${r1(g * 0.5)}" fill="#556b2f"/><circle cx="${r1(g * 0.9)}" cy="${r1(-g * 0.3)}" r="${r1(g * 0.14)}" fill="#e8c34a"/><circle cx="${r1(g * 0.9)}" cy="${r1(g * 0.3)}" r="${r1(g * 0.14)}" fill="#e8c34a"/><path d="M${r1(g * 1.55)} 0 l${r1(g * 0.5)} ${r1(-g * 0.12)} M${r1(g * 1.55)} 0 l${r1(g * 0.5)} ${r1(g * 0.12)}" stroke="#c0392b" stroke-width="${r1(g * 0.08)}"/></g>`;
}

function kraken(f: ReturnType<typeof marcoDe>, s: number): string {
  const g = s * 0.06;
  let svg = "";
  // Two arms from each corner, each round its own stretch of the frame, curling at the tip.
  const per = 2 * (f.w + f.h);
  const desde = [0, f.w / per, (f.w + f.h) / per, (2 * f.w + f.h) / per];
  for (const t of desde)
    for (const lado of [-1, 1]) {
      const c = cuerpo(f, t, t + lado * 0.11, g * 0.7, 2.5, g, "#5e6f7c", "#9cb3c4", "ld-guardian-cuerpo");
      svg += c.svg;
      // Suckers along: a few pale dots near the tip; the tip curls.
      const h = c.cabeza;
      svg += `<path d="M${r1(h.x)} ${r1(h.y)} q${r1(c.dir.x * g * 1.4)} ${r1(c.dir.y * g * 1.4)} ${r1(-c.dir.y * g * 0.9)} ${r1(c.dir.x * g * 0.9)}" stroke="#5e6f7c" stroke-width="${r1(g * 0.35)}" fill="none" stroke-linecap="round"/>`;
    }
  // The head over the top edge, huge (the intellect), its eyes on the picture.
  const cx = f.x + f.w / 2;
  const cy = f.y - g * 0.4;
  svg += `<ellipse cx="${r1(cx)}" cy="${r1(cy - g * 0.3)}" rx="${r1(g * 3)}" ry="${r1(g * 1.7)}" fill="#5e6f7c"/><ellipse cx="${r1(cx)}" cy="${r1(cy - g * 0.7)}" rx="${r1(g * 2.2)}" ry="${r1(g * 1.1)}" fill="#71828e" opacity="0.6"/>`;
  for (const e of [-1, 1]) svg += `<circle cx="${r1(cx + e * g * 1.5)}" cy="${r1(cy + g * 0.3)}" r="${r1(g * 0.55)}" fill="#e8901c"/><rect x="${r1(cx + e * g * 1.5 - g * 0.35)}" y="${r1(cy + g * 0.22)}" width="${r1(g * 0.7)}" height="${r1(g * 0.16)}" fill="#140a04"/>`;
  return svg;
}

function dragon(f: ReturnType<typeof marcoDe>, s: number): string {
  const g = s * 0.08;
  const N = 46;
  let svg = "";
  let prev: P | undefined;
  let h: P = { x: 0, y: 0 };
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = enBorde(f, 0.62 + 0.86 * u, g * 0.55 * Math.sin(u * 7 * Math.PI * 2));
    const r = g * (0.35 + 0.65 * u) * (0.85 + 0.15 * Math.sin(i * 2.3));
    svg += `<circle class="ld-guardian-nube" cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(r)}" fill="#dfe6ee" opacity="0.92"/><circle cx="${r1(p.x - r * 0.25)}" cy="${r1(p.y - r * 0.3)}" r="${r1(r * 0.6)}" fill="#ffffff" opacity="0.7"/>`;
    // Lightning inside the body, every few puffs.
    if (prev && i % 4 === 0) svg += `<path class="ld-guardian-rayo" d="M${r1(prev.x)} ${r1(prev.y)} L${r1((prev.x + p.x) / 2 + r * 0.3)} ${r1((prev.y + p.y) / 2 - r * 0.3)} L${r1(p.x)} ${r1(p.y)}" stroke="#a8d8ff" stroke-width="${r1(Math.max(1.5, r * 0.12))}" fill="none"/>`;
    prev = p;
    h = p;
  }
  // The head: a cloud snout with its mouth full of lightning.
  svg += `<ellipse cx="${r1(h.x)}" cy="${r1(h.y)}" rx="${r1(g * 1.5)}" ry="${r1(g * 0.95)}" fill="#e8eef4"/><ellipse class="ld-guardian-boca" cx="${r1(h.x + g * 0.6)}" cy="${r1(h.y + g * 0.25)}" rx="${r1(g * 0.75)}" ry="${r1(g * 0.28)}" fill="#7fb8ff"/><path class="ld-guardian-rayo" d="M${r1(h.x + g * 0.1)} ${r1(h.y + g * 0.2)} l${r1(g * 0.3)} ${r1(g * 0.15)} l${r1(g * 0.25)} ${r1(-g * 0.15)} l${r1(g * 0.3)} ${r1(g * 0.18)}" stroke="#ffffff" stroke-width="2" fill="none"/><circle cx="${r1(h.x - g * 0.2)}" cy="${r1(h.y - g * 0.35)}" r="${r1(g * 0.16)}" fill="#ffe680"/>`;
  return svg;
}

/** The cover's overlay for a screen `w` × `h` px: its frame and the guardian round it (nothing but the frame without one). */
export function portadaGuardian(level: LevelId, w: number, h: number): string {
  const f = marcoDe(w, h);
  const s = Math.min(w, h);
  const quien = GUARDIAN_DE[level];
  const marco = `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="14" fill="none" stroke="#e8d9a8" stroke-width="3"/>`;
  const g = quien === "anaconda" ? anaconda(f, s) : quien === "kraken" ? kraken(f, s) : quien === "dragon" ? dragon(f, s) : "";
  return `<svg class="cs-loading-guardian" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${marco}${g}</svg>`;
}
