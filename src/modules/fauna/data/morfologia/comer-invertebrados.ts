import { MODOS_ALIMENTACION, campana, faseComer, suave } from "@modules/fauna/domain/alimentacion";
import { cabezaDe, punta, type Comida, type CtxComer } from "./comer";
import type { V3 } from "./tipos";

/**
 * H8: CÓMO COMEN LOS INSECTOS (adultos, larvas y ninfas) Y LA FAUNA DEL SANTUARIO 2 (cefalópodos, cnidarios, peces
 * abisales, filtradores…), por su modo (`fauna/domain/alimentacion.ts`, fuentes en la tabla `alimentacion.ts`). Las
 * piezas bucales de siempre (mandíbulas, glosa, espiritrompa, labelo, la boca de la hydra) salen del gesto de antes de su
 * plan (`base("comer")`); aquí se añaden las fases del modo (acercar, atrapar, llevar, tragar…) y la comida que se ve.
 */
const TAU = Math.PI * 2;
const pulso = (t: number, hz: number): number => Math.max(0, Math.sin(TAU * hz * t));
/** La pieza que hace de boca, de la más precisa a la más general. */
const BOCAS = ["labelo", "proboscide-3", "mandibula", "boca", "hipostoma", "manubrio", "pico", "osculo", "sifon-entrada", "obturaculo", "cabeza", "craneo"];

export function comerInvertebrado(c: CtxComer): Comida[] {
  const { m, t, put, by, escala, modo } = c;
  const f = faseComer(modo, t)!;
  const k = f.k;
  const s = suave(k);
  const H = cabezaDe(by);
  const tipo = MODOS_ALIMENTACION[modo].comida;
  const bocaId = BOCAS.find((b) => by.has(b)) ?? m.esqueleto[0]!.id;
  const enBoca = (mas = 0): V3 => punta(by.get(bocaId), mas);
  const en = (mas: number, tam: number, extra: Partial<Comida> = {}): Comida => ({
    tipo: tipo ?? "bacterias",
    hueso: bocaId,
    en: enBoca(H * mas),
    tam: H * tam,
    ...extra,
  });
  const suelo = (tam: number, mas = 0): Comida => en(mas, tam, { enSuelo: true });
  /** Partículas que llegan a la boca desde `lejos` (en cabezas), en un flujo continuo. */
  const flujo = (n: number, lejos: number, tam: number): Comida[] =>
    [...Array(n)].map((_, i) => {
      const u = (((t * 0.5 + i / n) % 1) + 1) % 1;
      const a = (i * 2.4) % TAU;
      const r = H * lejos * (1 - u);
      const b = enBoca();
      return {
        tipo: tipo ?? "nieve-marina",
        hueso: bocaId,
        en: [b[0] + r * 0.5 * Math.cos(a), b[1] + r * 0.5 * Math.sin(a), b[2] + r],
        tam: H * tam,
      };
    });
  const bocaAbre = (a: number): void => {
    for (const h of m.esqueleto) {
      if (!h.rango) continue;
      if (h.rol === "mandibula") put(h.id, [a, 0, 0]);
      else if (h.rol === "mandibula-insecto") put(h.id, [0, a * 0.8, 0]);
    }
  };
  const mastica = (hz = 2.5): void => {
    for (const h of m.esqueleto) if (h.rol === "mandibula-insecto" && h.rango) put(h.id, [0, 0.35 + 0.3 * Math.sin(TAU * hz * t), 0]);
  };

  switch (modo) {
    // ── Insectos ─────────────────────────────────────────────────────────────────────────────────────────────────
    case "masticar-mandibulas":
      c.base("comer");
      if (f.id === "sujetar") return [en(0.8 * (1 - s), 1)];
      return [en(0.15, 1 - 0.55 * k)];
    case "lamer-chupar":
      c.base("comer");
      if (f.id === "posarse") put("cabeza", [0.2 * s, 0, 0]);
      return [suelo(1.6)];
    case "sifonear": {
      c.base("comer");
      // La espiritrompa se desenrolla hasta la flor y se vuelve a enrollar.
      const u = f.id === "desenrollar" ? s : f.id === "libar" ? 1 : 1 - s;
      for (const i of [1, 2, 3]) put(`proboscide-${i}`, [1.15 * (1 - u), 0, 0]);
      return [suelo(1.8)];
    }
    case "esponjear":
      c.base("comer");
      if (f.id === "bajar") put("proboscide", [0.4 * (1 - s), 0, 0]);
      return [suelo(1.6)];
    case "raptorial": {
      const raptora = by.has("pata-0-der-espina-1");
      if (!raptora) {
        // La libélula caza al vuelo con la cesta de sus patas y se come la presa volando.
        c.base("volar");
        if (f.id === "masticar") {
          mastica(3);
          return [en(0.15, 0.8 * (1 - 0.6 * k))];
        }
        return [en((f.id === "acechar" ? 3 : 3 * (1 - s)) + 0.15, 0.8)];
      }
      if (f.id === "masticar") {
        c.base("comer");
        return [en(0.15, 0.9 * (1 - 0.55 * k))];
      }
      // La mantis acecha inmóvil, gira la cabeza hacia la presa y dispara las patas raptoras.
      const g = f.id === "golpe" ? campana(k) : 0;
      put("cabeza", [0.1, 0.25 * Math.sin(TAU * 0.25 * t) * (f.id === "acechar" ? 1 : 0), 0]);
      for (const l of ["izq", "der"]) {
        put(`pata-0-${l}-femur`, [0, 0, 0.55 * g]);
        put(`pata-0-${l}-tibia`, [0, 0, 1.1 * g]);
      }
      return [en(f.id === "acechar" ? 2.5 : 2.5 * (1 - s) + 0.15, 0.9)];
    }
    case "mascara": {
      // La náyade: la máscara se dispara en un instante y vuelve con la presa a las mandíbulas.
      const k3 = f.id === "disparar" ? campana(k) : 0;
      put("cabeza", [0.3 - 0.25 * k3, 0, 0]);
      put("mascara", [-2.2 * k3, 0, 0]);
      put("mascara-1", [2.2 * k3, 0, 0]);
      for (const h of m.esqueleto) if (h.rol === "palpo") put(h.id, [0, 0.5 * k3, 0]);
      if (f.id === "masticar") {
        mastica();
        return [en(0.1, 0.7 * (1 - 0.5 * k))];
      }
      return [en(f.id === "acechar" ? 2.6 : 2.6 * (1 - s) + 0.1, 0.7)];
    }
    case "oruga-hoja":
      c.base("comer");
      return [suelo(2.2 * (1 - 0.4 * ((t / 6) % 1)), 0.2)];
    case "alimentada":
      c.base("comer");
      if (f.id === "pedir") put("cabeza", [-0.3 * pulso(t, 2), 0.2 * Math.sin(TAU * 1.3 * t), 0]);
      if (f.id === "pedir") return [];
      return [en(0.2, f.id === "recibir" ? 0.5 * s : 0.5 * (1 - s))];
    case "ganchos-bucales":
      c.base("comer");
      return [suelo(1.6)];
    case "perforar-succionar":
      c.base("comer");
      if (f.id === "acercar") return [en(1.6 * (1 - s) + 0.1, 0.8)];
      // Se vacía: la presa encoge mientras la sorbe.
      return [en(0.1, f.id === "perforar" ? 0.8 : 0.8 * (1 - 0.6 * s))];
    // ── Santuario 2 ─────────────────────────────────────────────────────────────────────────────────────────────
    case "masticar-patas": {
      c.base("comer");
      // Las bases espinosas de las patas trituran bajo el cuerpo, a turnos.
      for (const h of m.esqueleto) {
        const q = /^pata-(\d+)-(izq|der)-0$/.exec(h.id);
        if (q) put(h.id, [0, 0.3 * Math.sin(TAU * 2 * t + Number(q[1]) * 0.8 + (q[2] === "izq" ? Math.PI : 0)), 0]);
      }
      return [
        {
          tipo: tipo!,
          hueso: "suelo",
          en: [0, 0.02, 0.05 + 0.15 * (1 - (f.id === "coger" ? s : 1))],
          tam: H * 0.8 * (f.id === "masticar" ? 1 - 0.4 * k : 1),
        },
      ];
    }
    case "tentaculos-a-boca": {
      c.base("comer");
      if (f.id === "tragar") bocaAbre(0.6 * campana(k));
      const lejos = f.id === "tender" ? 3 : f.id === "atrapar" ? 3 : f.id === "llevar" ? 3 * (1 - s) : 0;
      return [en(lejos + 0.1, f.id === "tragar" ? 0.6 * (1 - s) : 0.6)];
    }
    case "succion":
    case "senuelo":
    case "colmillos":
    case "mandibula-proyectable":
    case "succion-cortar": {
      // Peces: la boca se abre de golpe (y la cabeza se alza, o las mandíbulas salen) y la presa entra.
      const golpe = ["succionar", "engullir", "abrir", "empalar", "disparar"].includes(f.id);
      const a = golpe ? campana(k) : f.id === "cortar" ? 0.5 + 0.2 * Math.sin(TAU * 1.5 * t) : 0;
      bocaAbre((modo === "succion" ? 0.6 : 0.75) * a);
      if (modo === "colmillos") put("cabeza", [-0.3 * a, 0, 0]);
      if (modo === "mandibula-proyectable" && by.has("mandibula")) escala["mandibula"] = [1, 1, 1 + 0.8 * a];
      if (modo === "succion") for (const h of m.esqueleto) if (h.rol === "segmento" && h.indice === 0) escala[h.id] = [1 + 0.12 * a, 1 + 0.12 * a, 1];
      if (modo === "succion-cortar" && f.id === "cortar") put("cabeza", [0, 0.25 * Math.sin(TAU * 1.5 * t), 0.2 * Math.sin(TAU * 1.5 * t)]);
      if (modo === "senuelo") for (const h of m.esqueleto) if (h.rol === "esca") put(h.id, [0.4 * Math.sin(TAU * 1.3 * t), 0.35 * Math.cos(TAU * 0.9 * t), 0]);
      if (["succionar", "engullir", "abrir", "empalar", "disparar"].includes(f.id)) return [en(1.2 * (1 - s) + 0.1, 0.7)];
      if (["acercar", "senuelo", "acechar"].includes(f.id)) return [en(modo === "senuelo" ? 1.8 : 1.3 + 0.8 * (1 - s), 0.7)];
      if (f.id === "cortar") return [en(0.2, 1.1 * (1 - 0.4 * k))];
      // Traga a bocados.
      bocaAbre(0.15 + 0.1 * Math.sin(TAU * 2 * t));
      return [en(0.1 - 0.6 * s, 0.7 * (1 - s))];
    }
    case "brazos-pico": {
      c.base("comer");
      // La presa, bajo la membrana: se acerca abrazada y se parte con el pico.
      const z = f.id === "abrazar" ? 0.3 * (1 - s) + 0.08 : f.id === "llevar" ? 0.08 * (1 - s) : 0;
      return [
        {
          tipo: tipo!,
          hueso: "suelo",
          en: [0, 0.03, z],
          tam: Math.max(H, 0.12) * (f.id === "picar" ? 0.8 * (1 - 0.5 * k) : 0.8),
        },
      ];
    }
    case "filamentos-moco":
      c.base("comer");
      return flujo(6, 4, 0.12);
    case "filtrador-sesil":
      c.base("comer");
      bocaAbre(f.id === "aspirar" ? 0.35 : 0.35 + 0.3 * campana(k));
      return flujo(8, 3, 0.08);
    case "corona-ciliada":
      c.base("comer");
      for (const h of m.esqueleto) if (h.rol === "tentaculo") put(h.id, [0, 0, 0.3 * Math.sin(TAU * 6 * t + (h.lado < 0 ? Math.PI : 0))]);
      return flujo(8, 2.5, 0.08);
    case "quimiosintesis":
      // Sin boca: el penacho se abre y se cierra, rojo de hemoglobina.
      c.base("comer");
      for (const h of m.esqueleto) if (h.rol === "tentaculo") put(h.id, [-0.35 * (f.id === "abrir" ? s : 1 - s), 0, 0]);
      return [];
    case "pastar-bacterias":
      c.base("comer");
      for (const h of m.esqueleto) if (h.rol === "tentaculo") put(h.id, [0.4 * pulso(t, 1.2), 0, 0]);
      return [suelo(2)];
    case "depositivoro":
      c.base("comer");
      // Un tentáculo bucal tras otro se dobla hasta la boca con su carga de sedimento.
      for (const h of m.esqueleto) if (h.rol === "tentaculo") put(h.id, [0.7 * pulso(t + (h.indice ?? 0) * 0.3, 0.8), 0, 0]);
      return [suelo(2.4)];
    case "estomago-evertido": {
      // Los brazos se arquean sobre la almeja; la boca se abre y el estómago sale dentro de ella.
      const ab = f.id === "abrazar" ? s : 1;
      for (const h of m.esqueleto) {
        const q = /^brazo-\d+-(\d+)$/.exec(h.id);
        if (q) put(h.id, [-0.35 * ab * (Number(q[1]) === 0 ? 1 : 0.5) + (f.id === "abrir" ? 0.08 * Math.sin(TAU * 1.5 * t) : 0), 0, 0]);
      }
      const ev = f.id === "evertir" ? s : 0;
      bocaAbre(0.7 * ev);
      if (by.has("boca")) escala["boca"] = [1 + ev, 1 + 0.5 * ev, 1 + ev];
      return [{ tipo: tipo!, hueso: "suelo", en: [0, 0.01, 0], tam: H * 1.4 }];
    }
    default:
      c.base("comer");
      return tipo ? [en(0.2, 0.8)] : [];
  }
}
