import { bultoTragado, campana, faseComer, suave } from "@modules/fauna/domain/alimentacion";
import { TRAMOS } from "./anaconda";
import { tramoId } from "./serpiente";
import type { Comida, CtxComer } from "./comer";

/**
 * H8: CÓMO COME LA ANACONDA (modo «constrictor», `fauna/domain/alimentacion.ts`). Real (Cundall y Greene 2000,
 * «Feeding in snakes»; ADW Eunectes murinus): acecha con la lengua, golpea y muerde la cabeza de la presa, se enrolla
 * alrededor y aprieta hasta pararle la circulación; luego la traga entera, cabeza primero: la boca se desencaja (las dos
 * mitades de la mandíbula se separan y «caminan» por turnos sobre la presa) y el cuello la empuja; el bulto baja por el
 * cuerpo hasta el estómago, y al final bosteza para recolocar la mandíbula.
 *
 * La cabeza es la raíz del esqueleto (mira a +z) y los tramos cuelgan en cadena hacia −z; el giro y de un tramo es la
 * curvatura del cuerpo ahí. La presa (una capibara joven, ~0,13 L) va en el marco de la cabeza.
 */
const TAU = Math.PI * 2;

export function comerSerpiente(c: CtxComer): Comida[] {
  const { by, put, escala, cuerpo, t } = c;
  const f = faseComer("constrictor", t)!;
  const s = suave(f.k);
  const cab = by.get("craneo")!;
  const hl = cab.tam[2];
  const hw = cab.tam[0];
  const tr = by.get("columna-0")!;
  const tl = Math.abs(by.get("columna-1")?.en[2] ?? tr.tam[2]);
  const d = tr.tam[1];
  const largo = 0.13;
  const presa = (en: [number, number, number], rumbo = Math.PI, tam = largo): Comida => ({ tipo: "presa", hueso: "craneo", en, tam, rumbo });
  const suelo = -d / 2;
  const alto = largo * 0.4;
  const ondula = (amp: number, hz: number, desde = 0): void => {
    for (let j = desde; j < TRAMOS; j++) put(tramoId(j), [0, amp * (0.55 + 0.45 * (j / TRAMOS)) * Math.sin(TAU * (hz * t - (1.3 * j) / TRAMOS)), 0]);
  };
  const lengua = (): void => {
    const k = Math.max(0, Math.sin(TAU * 2 * t));
    escala["lengua"] = [1, 1, 1 + 2.2 * k];
  };

  switch (f.id) {
    case "acecho": {
      // Quieta en S, la cabeza un poco alzada, oliendo con la lengua; la presa delante.
      ondula(0.12, 0, 1);
      cuerpo.pitch = -0.12;
      put("columna-0", [0.12, 0, 0]);
      lengua();
      return [presa([0, suelo + alto / 2, hl + largo * 1.1])];
    }
    case "golpe": {
      // Se lanza (el cuello en S se estira) con la boca abierta y muerde: la presa queda en la boca.
      ondula(0.12 * (1 - s), 0, 1);
      cuerpo.pitch = -0.12 * (1 - s);
      put("mandibula", [1.1 * campana(Math.min(1, f.k * 1.4)), 0, 0]);
      return [presa([0, suelo + alto / 2, hl + largo * (1.1 - 0.62 * s)])];
    }
    case "enrollar": {
      // El cuerpo da vuelta y media alrededor de la presa, cada vuelta un poco más arriba; aprieta a latidos.
      const R = largo * 0.46;
      const n = Math.min(TRAMOS - 6, Math.round((1.5 * TAU * R) / tl));
      const kap = (s * TAU * 1.5) / n;
      const aprieta = 1 - 0.06 * Math.max(0, Math.sin(TAU * 1.2 * t)) * s;
      let fi = 0;
      let x = 0;
      let z = 0;
      let cx = 0;
      let cz = 0;
      let nc = 0;
      const vuelta = Math.min(n, Math.round(TAU / Math.max(kap, 1e-6)));
      for (let j = 0; j < TRAMOS; j++) {
        const curva = j >= 1 && j <= n ? kap / aprieta : 0;
        put(tramoId(j), [j >= 1 && j <= n ? -0.025 * s : 0, curva, 0]);
        fi += curva;
        x += -Math.sin(fi) * tl;
        z += -Math.cos(fi) * tl;
        if (j >= 1 && j <= vuelta) {
          cx += x;
          cz += z;
          nc++;
        }
      }
      // La presa, en el centro de las vueltas; la cabeza le sigue mordiendo.
      cx /= Math.max(1, nc);
      cz /= Math.max(1, nc);
      put("mandibula", [0.25, 0, 0]);
      return [presa([cx * s, suelo + alto / 2, (hl + largo * 0.48) * (1 - s) + cz * s], Math.PI - (Math.PI / 2) * s, largo * aprieta)];
    }
    case "tragar": {
      // Suelta las vueltas; la boca desencajada, la cabeza más ancha que nunca, las mandíbulas «caminan» por turnos.
      ondula(0.05, 0.1, 2);
      const camina = Math.sin(TAU * 0.9 * t);
      put("mandibula", [1.25 + 0.25 * Math.abs(camina), 0, 0]);
      put("craneo", [0, 0.12 * camina, 0.22 * camina]);
      // La piel de la cabeza se estira alrededor de la presa (más ancha que la cabeza: ~×3).
      const a = campana(Math.min(1, f.k * 1.25));
      escala["craneo"] = [1 + 2.3 * a, 1 + 1.9 * a, 1 + 0.3 * a];
      escala["mandibula"] = [1 + 2.3 * a, 1 + 0.5 * a, 1 + 0.3 * a];
      for (const j of [0, 1, 2]) escala[tramoId(j)] = [1 + (1.6 - 0.4 * j) * a, 1 + (1.6 - 0.4 * j) * a, 1];
      // La presa entra cabeza primero, hasta desaparecer.
      const z = hl + largo * 0.5 - (hl + largo * 0.6) * s;
      const out: Comida[] = z > -largo * 0.45 ? [presa([0, cab.centro[1] * 0.5, z], Math.PI, largo * (1 - 0.15 * s))] : [];
      bulto(c, t, hw);
      return out;
    }
    default: {
      // Reposo: el bulto baja hasta el estómago; bosteza para recolocar la mandíbula.
      ondula(0.06, 0.08, 2);
      put("mandibula", [1.2 * campana(Math.min(1, Math.max(0, (f.k - 0.08) / 0.18))), 0, 0]);
      bulto(c, t, hw);
      return [];
    }
  }
}

/** Engorda los tramos donde va la presa tragada (una campana de unos 8 tramos de ancho). */
function bulto(c: CtxComer, t: number, _hw: number): void {
  const b = bultoTragado("constrictor", t);
  if (!b) return;
  const j0 = b.donde * TRAMOS;
  for (let j = 0; j < TRAMOS; j++) {
    const x = (j - j0) / 3;
    const g = Math.exp(-x * x);
    if (g < 0.03) continue;
    const k = Math.max(1 + b.grueso * g, c.escala[tramoId(j)]?.[0] ?? 1);
    c.escala[tramoId(j)] = [k, k, 1];
  }
}
