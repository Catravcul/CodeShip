import { describe, expect, it } from "vitest";
import { MACIZO, alturaMacizo, andableMacizo, entradaMacizo, esGlaciar, limitesMacizo, rejillaMacizo, solidosMacizo, techo, tocaMacizo } from "./macizo";
import { LOBES, TOWERS, lobeRadius } from "./site";
import { GLOBE } from "./globo";
import { POLINIA, aCanal } from "./canales";
import { buildS1Layout } from "./layout";
import { planViajes } from "./viajes";

/** Every land node of its grid. */
function tierra(): { x: number; z: number; h: number }[] {
  const R = rejillaMacizo();
  const out: { x: number; z: number; h: number }[] = [];
  for (let j = 0; j < R.nz; j++)
    for (let i = 0; i < R.nx; i++) {
      const h = R.h[j * R.nx + i]!;
      if (!Number.isNaN(h)) out.push({ x: R.x0 + i * R.paso, z: R.z0 + j * R.paso, h });
    }
  return out;
}

describe("las montañas del centro (Berón 2026-12-17 11:25: las montañas de las fotos, en el centro; R12–R13)", () => {
  const T = tierra();

  it("caben en el mar del medio: ni casquete, ni polinia, ni las vías abiertas, ni un edificio-árbol", () => {
    expect(T.length).toBeGreaterThan(4000);
    for (const p of T) {
      LOBES.forEach((l, i) => {
        if (l.r > 0) expect(Math.hypot(p.x - l.x, p.z - l.z) - lobeRadius(l, i, p.x, p.z), l.name).toBeGreaterThan(MACIZO.margen.orilla - 6);
      });
      expect(Math.hypot(p.x - GLOBE.x, p.z - GLOBE.z)).toBeGreaterThan(POLINIA);
      // The leads stay open (the anaconda's way in, the marine ones' channels out); only the shut one's way in is its sound.
      expect(aCanal(p.x, p.z, MACIZO.cierra)).toBeGreaterThan(MACIZO.margen.canal - 6);
      for (const t of TOWERS) expect(Math.hypot(p.x - t.x, p.z - t.z), t.id).toBeGreaterThan(100);
    }
  });

  it("quedan bajo la esfera que flota: ninguna cumbre a menos de 20 m de ella", () => {
    for (const p of T) expect(p.h).toBeLessThanOrEqual(techo(p.x, p.z) + 1e-6);
  });

  it("mucho mayores que el monte de antes (96 m de alto en un círculo de 93 m de radio)", () => {
    // (Its room is what the polynya, the leads, the marine ones' shores and homes and the caps leave: ~40 000 m².)
    expect(T.length * MACIZO.paso * MACIZO.paso).toBeGreaterThan(1.3 * Math.PI * 93 * 93);
    const B = limitesMacizo();
    expect(Math.max(B.x1 - B.x0, B.z1 - B.z0)).toBeGreaterThan(2 * 2 * 93);
    expect(Math.max(...T.map((p) => p.h))).toBeGreaterThan(110);
  });

  it("como Spitsbergen: varias cumbres de alturas distintas, solo al oeste de la esfera (sin simetría alrededor de ella)", () => {
    // Its summits: nodes higher than all within 25 m.
    const cumbres = T.filter((p) => p.h > 40 && T.every((q) => q === p || Math.hypot(q.x - p.x, q.z - p.z) > 25 || q.h < p.h));
    expect(cumbres.length).toBeGreaterThanOrEqual(4);
    const hs = cumbres.map((p) => p.h);
    expect(Math.max(...hs) - Math.min(...hs)).toBeGreaterThan(30);
    expect(Math.max(...hs)).toBeGreaterThan(110);
    // The east of the sphere stays sea (pack ice and open water).
    for (const p of T) {
      const rumbo = Math.atan2(p.z - GLOBE.z, p.x - GLOBE.x);
      expect(Math.abs(rumbo)).toBeGreaterThan(Math.PI / 3);
    }
  });

  it("se pisan su llano y sus repisas; sus caras no", () => {
    const andables = T.filter((p) => andableMacizo(p.x, p.z));
    expect(andables.length / T.length).toBeGreaterThan(0.15);
    // Ledges up the mountains, not only the strandflat.
    expect(andables.filter((p) => p.h > 30).length).toBeGreaterThan(50);
    expect(T.filter((p) => !andableMacizo(p.x, p.z) && p.h > 30).length).toBeGreaterThan(500);
    const e = entradaMacizo();
    expect(andableMacizo(e.x, e.z)).toBe(true);
  });

  it("su glaciar baja del circo entre las cumbres hasta un frente sobre el agua de la polinia", () => {
    const G = MACIZO.glaciar;
    expect(esGlaciar(G.a.x, G.a.z)).toBe(true);
    expect(alturaMacizo(G.a.x, G.a.z)!).toBeGreaterThan(40);
    // Walking down its middle: ice all the way, lower and lower, to the last ice over the water, then the sea.
    const dx = G.b.x - G.a.x, dz = G.b.z - G.a.z;
    let last: { t: number; h: number } | undefined;
    for (let t = 0; t <= 1.5; t += 0.01) {
      const h = alturaMacizo(G.a.x + dx * t, G.a.z + dz * t);
      if (h === undefined) break;
      last = { t, h };
    }
    expect(last!.t).toBeGreaterThan(0.85);
    expect(esGlaciar(G.a.x + dx * last!.t, G.a.z + dz * last!.t)).toBe(true);
    expect(last!.h).toBeGreaterThan(G.alto - 5);
  });

  it("sus sólidos: bajo cada repisa y tras cada cara, nunca por encima del suelo", () => {
    const S = solidosMacizo();
    expect(S.length).toBeGreaterThan(200);
    expect(S.length).toBeLessThan(2500);
    for (const s of S)
      for (const [x, z] of [[s.x0, s.z0], [s.x1 - 0.01, s.z1 - 0.01], [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2]] as const) {
        const h = alturaMacizo(x, z);
        if (h !== undefined) expect(s.y1, JSON.stringify(s)).toBeLessThanOrEqual(h + 1e-6);
      }
  });

  it("lo que flota se aparta de ellas", () => {
    const B = limitesMacizo();
    expect(tocaMacizo(MACIZO.x, MACIZO.z, 1)).toBe(true);
    expect(tocaMacizo(B.x1 + 200, B.z1 + 200, 10)).toBe(false);
  });

  it("no estorban a nadie: ninguna cosa del santuario cae en ellas, ni un viaje de los animales las cruza, ni el agua de un marino las toca", () => {
    const L = buildS1Layout(1);
    expect(L.instances.filter((q) => alturaMacizo(q.x, q.z) !== undefined).map((q) => q.model)).toEqual([]);
    const cruzan = new Set<string>();
    const vistas = new Set<unknown>();
    for (const [inst, p] of planViajes(L.instances, L.towers))
      for (const { puntos: r } of p.rutas) {
        if (vistas.has(r)) continue;
        vistas.add(r);
        for (let i = 1; i < r.length; i++) {
          const a = r[i - 1]!, b = r[i]!;
          const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2) + 1;
          for (let k = 0; k <= n; k++) if (alturaMacizo(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n) !== undefined) cruzan.add(inst.model);
        }
      }
    expect([...cruzan]).toEqual([]);
    for (const q of L.instances) {
      const w = q.wander;
      if (!w) continue;
      for (let a = 0; a < 2 * Math.PI; a += 0.3) expect(alturaMacizo(w.x + Math.cos(a) * w.r, w.z + Math.sin(a) * w.r), q.model).toBeUndefined();
    }
  });
});
