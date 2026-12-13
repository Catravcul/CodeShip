/**
 * THE DRAGON OF DRONES, sanctuary 3's protector (D121, T94; Berón 2026-12-12: «el protector del 3: el dragón de drones de
 * Cold Sanctuary, la contraparte de la anaconda del 1, vuela alrededor del reino»; docs/design/dragon-drones.md). Pure:
 * where each of its 48 light-show drones is at each moment of its day, and its cycle by the drones' real battery.
 *
 * Cold Sanctuary's `DroneDragon` (docs/areas/energia.md §7): 48 drones that draw a serpent for 45 s round a stopped
 * turbine and wait 5 min. Here the same 48 draw a dragon (head, body and wings) and fly a round of the kingdom of the
 * clouds; then they land on their charging pads in their hangar and charge. The drones and their limits are real (a
 * light-show quadcopter: data/dragon-drones.ts DRON); the figure, its round and that it protects, ficción (nuestro).
 *
 * The body follows the head along one way in the air (each drone flies the same wavy line a little later, as a snake's
 * body follows its head), the wings beat slowly from the shoulders; every drone keeps under the drone's real top speeds.
 */

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface DragonCfg {
  /** How many drones draw each part: the head (with its two eyes), the body and tail, both wings. */
  readonly partes: { readonly cabeza: number; readonly cuerpo: number; readonly alas: number };
  /** The spacing between neighbouring drones of the figure, m. */
  readonly separacion: number;
  /** The round: its middle on the plan, its radius, the azimuth (rad, from +x towards +z) where it starts, its height, m. */
  readonly centro: { readonly x: number; readonly z: number };
  readonly radio: number;
  readonly azInicio: number;
  readonly altura: number;
  /** Its way rises and falls (`m` m every `largo` m) and sways side to side (the serpent's sway). */
  readonly ola: { readonly m: number; readonly largo: number };
  readonly vaiven: { readonly m: number; readonly largo: number };
  /** The wings' beat: how far up and down (rad) and its period (s). */
  readonly aleteo: { readonly rad: number; readonly s: number };
  /** Its speed along its way, and the drone's top speeds (horizontal, vertical), m/s. */
  readonly velocidad: number;
  readonly maxH: number;
  readonly maxV: number;
  /** The drone's battery: whole flight time and show time, s; and how long it takes to charge, s. */
  readonly vueloMaxS: number;
  readonly showMaxS: number;
  readonly recargaS: number;
  /** The charging pads in the hangar, one per drone, in rows of `porFila` (each drone gets the one that keeps their ways apart). */
  readonly pads: readonly P3[];
  readonly porFila?: number;
}

export type ParteDragon = "cabeza" | "ojo" | "cuerpo" | "ala";
export type FaseDragon = "ronda" | "aterriza" | "recarga" | "despega";

export interface DronDragon extends P3 {
  readonly parte: ParteDragon;
  /** Its LED's colour (0xRRGGBB) and whether it is lit (in flight). */
  readonly color: number;
  readonly encendido: boolean;
}

/** The colours of its LEDs (RGBW LEDs make any; ours): eyes red, head gold, body green to teal, wings orange. */
const COLOR = { ojo: 0xff2a1a, cabeza: 0xffc040, cuerpo: [0x40ff70, 0x20c8ff] as const, ala: 0xff7a1a };

const lerpColor = (a: number, b: number, f: number): number => {
  const ch = (c: number, s: number) => (c >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * f) << s;
  return m(16) | m(8) | m(0);
};

/**
 * A point of its way `s` m from the round's start: round the middle at its radius, rising and falling slowly (`ola`) and
 * waving up and down as a serpent (`vaiven`): the figure is drawn upright, facing the kingdom (a show draws on the
 * plane its audience faces), so from the floors one sees the dragon's profile.
 */
function camino(c: DragonCfg, s: number): P3 {
  const a = c.azInicio + s / c.radio;
  const y = c.altura + c.ola.m * Math.sin((2 * Math.PI * s) / c.ola.largo) + c.vaiven.m * Math.sin((2 * Math.PI * s) / c.vaiven.largo);
  return { x: c.centro.x + c.radio * Math.cos(a), y, z: c.centro.z + c.radio * Math.sin(a) };
}
/** The round's own frame at `s` (not the sway's): ahead, out (from the middle), up. */
function marco(c: DragonCfg, s: number) {
  const a = c.azInicio + s / c.radio;
  return { T: { x: -Math.sin(a), z: Math.cos(a) }, N: { x: Math.cos(a), z: Math.sin(a) } };
}
const mover = (p: P3, F: ReturnType<typeof marco>, t: number, n: number, y: number): P3 => ({ x: p.x + F.T.x * t + F.N.x * n, y: p.y + y, z: p.z + F.T.z * t + F.N.z * n });

/** The figure flying, its head `sCabeza` m along its way, its wings at time `t` (s). Drones in order: head, body, wings. */
function figura(c: DragonCfg, sCabeza: number, t: number): { p: P3; parte: ParteDragon; color: number }[] {
  const d = c.separacion;
  const out: { p: P3; parte: ParteDragon; color: number }[] = [];
  const H = camino(c, sCabeza);
  const F = marco(c, sCabeza);
  // The head in profile (ahead, out, up, in spacings): snout, the two eyes (one each side), two horns, the jaw (6).
  const cabeza: [number, number, number, ParteDragon][] = [
    [1, 0, 0.1, "cabeza"],
    [0.1, 0.5, 0.45, "ojo"],
    [0.1, -0.5, 0.45, "ojo"],
    [-0.6, 0, 1.2, "cabeza"],
    [-1.1, 0, 0.95, "cabeza"],
    [0.7, 0, -0.6, "cabeza"],
  ];
  for (const [a, n, y, parte] of cabeza.slice(0, c.partes.cabeza)) out.push({ p: mover(H, F, a * d, n * d, y * d), parte, color: parte === "ojo" ? COLOR.ojo : COLOR.cabeza });
  // The body and tail, along the way behind the head.
  for (let i = 0; i < c.partes.cuerpo; i++) out.push({ p: camino(c, sCabeza - (i + 1) * d), parte: "cuerpo", color: lerpColor(COLOR.cuerpo[0], COLOR.cuerpo[1], i / Math.max(1, c.partes.cuerpo - 1)) });
  // The wings from the shoulders (the fourth of the body), raised and swept back, one to each side (a V seen from ahead):
  // 4 along each leading edge, 4 back along its trailing edge; they beat by turning about the body (in and out).
  const sh = sCabeza - 4 * d;
  const S = camino(c, sh);
  const G = marco(c, sh);
  const beat = c.aleteo.rad * Math.sin((2 * Math.PI * t) / c.aleteo.s);
  const porAla = Math.floor(c.partes.alas / 2);
  for (const lado of [1, -1]) {
    const phi = lado * (0.45 + beat);
    const puntos: [number, number][] = [];
    for (let k = 1; k <= 4; k++) puntos.push([(k + 0.5) * 1.1, 0.45]);
    for (const k of [4, 3, 2, 1]) puntos.push([(k + 0.5) * 1.0, 1.0]);
    for (const [l, th] of puntos.slice(0, porAla)) {
      const L = l * d;
      const up = L * Math.cos(th);
      out.push({ p: mover(S, G, -L * Math.sin(th), up * Math.sin(phi), up * Math.cos(phi)), parte: "ala", color: COLOR.ala });
    }
  }
  return out;
}

/**
 * Which pad each drone lands on (and takes off from): the figure's places and the pads both ordered along the round
 * (rows) and across it, so that the straight ways between them keep apart (as a show's plan does; ours).
 */
const ASIGNA = new WeakMap<DragonCfg, number[]>();
function asignacion(c: DragonCfg): number[] {
  const hecho = ASIGNA.get(c);
  if (hecho) return hecho;
  const f = figura(c, sInicio(c), 0).map((q) => q.p);
  const F = marco(c, 0);
  const tN = (p: P3) => [(p.x - c.centro.x) * F.T.x + (p.z - c.centro.z) * F.T.z, (p.x - c.centro.x) * F.N.x + (p.z - c.centro.z) * F.N.z] as const;
  const fila = c.porFila ?? 8;
  const orden = (ps: readonly P3[]) => {
    const ids = ps.map((_, i) => i).sort((a, b) => tN(ps[a]!)[0] - tN(ps[b]!)[0]);
    const out: number[] = [];
    for (let k = 0; k < ids.length; k += fila) out.push(...ids.slice(k, k + fila).sort((a, b) => tN(ps[a]!)[1] - tN(ps[b]!)[1]));
    return out;
  };
  const drones = orden(f);
  const pads = orden(c.pads);
  const a: number[] = [];
  drones.forEach((d, k) => (a[d] = pads[k]!));
  ASIGNA.set(c, a);
  return a;
}

/** How long each part of its cycle lasts, s: taking off, the round, landing, charging; and the whole. */
export function cicloDragon(c: DragonCfg): { despegueS: number; rondaS: number; aterrizajeS: number; recargaS: number; totalS: number } {
  const rondaS = (2 * Math.PI * c.radio) / c.velocidad;
  // Straight from each pad to its place in the figure (and back), at 90 % of the top speeds, all arriving together.
  const A = asignacion(c);
  const ida = (f: readonly { p: P3 }[]) => Math.max(...f.map((q, i) => {
    const pad = c.pads[A[i]!]!;
    return Math.max(Math.hypot(q.p.x - pad.x, q.p.z - pad.z) / (0.9 * c.maxH), Math.abs(q.p.y - pad.y) / (0.9 * c.maxV));
  }));
  const despegueS = Math.ceil(ida(figura(c, sInicio(c), 0)) + 2);
  const aterrizajeS = Math.ceil(ida(figura(c, sInicio(c) + 2 * Math.PI * c.radio, rondaS)) + 2);
  return { despegueS, rondaS, aterrizajeS, recargaS: c.recargaS, totalS: despegueS + rondaS + aterrizajeS + c.recargaS };
}
/** Where its head starts the round: one body ahead of the round's start (its tail over the hangar). */
const sInicio = (c: DragonCfg) => (c.partes.cuerpo + 1) * c.separacion;

/** What it is doing at `t` s (t 0: the round begins), how far into it (s), and its drones' charge (0–1). */
export function estadoDragon(c: DragonCfg, t: number): { fase: FaseDragon; s: number; bateria: number; quedaS: number } {
  const C = cicloDragon(c);
  const u = ((t % C.totalS) + C.totalS) % C.totalS;
  const vuelo = C.despegueS + C.rondaS + C.aterrizajeS;
  const gasta = (s: number) => 1 - s / c.vueloMaxS;
  const tras = gasta(vuelo);
  if (u < C.rondaS) return { fase: "ronda", s: u, bateria: gasta(C.despegueS + u), quedaS: C.rondaS - u };
  if (u < C.rondaS + C.aterrizajeS) {
    const s = u - C.rondaS;
    return { fase: "aterriza", s, bateria: gasta(C.despegueS + C.rondaS + s), quedaS: C.aterrizajeS - s };
  }
  if (u < C.rondaS + C.aterrizajeS + C.recargaS) {
    const s = u - C.rondaS - C.aterrizajeS;
    return { fase: "recarga", s, bateria: tras + (1 - tras) * (s / C.recargaS), quedaS: C.recargaS - s };
  }
  const s = u - C.rondaS - C.aterrizajeS - C.recargaS;
  return { fase: "despega", s, bateria: gasta(s), quedaS: C.despegueS - s };
}

/** Every drone at `t` s: in the figure on its round, flying to or from its pad, or on its pad charging (unlit). */
export function formacionDragon(c: DragonCfg, t: number): DronDragon[] {
  const C = cicloDragon(c);
  const e = estadoDragon(c, t);
  const vuelta = 2 * Math.PI * c.radio;
  const A = asignacion(c);
  const pads = A.map((k) => c.pads[k]!);
  const at = (f: { p: P3; parte: ParteDragon; color: number }[], i: number, p: P3, encendido: boolean): DronDragon => ({ x: p.x, y: p.y, z: p.z, parte: f[i]!.parte, color: f[i]!.color, encendido });
  const lerp = (a: P3, b: P3, k: number): P3 => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });
  if (e.fase === "ronda") {
    const f = figura(c, sInicio(c) + c.velocidad * e.s, e.s);
    return f.map((q, i) => at(f, i, q.p, true));
  }
  if (e.fase === "aterriza") {
    const f = figura(c, sInicio(c) + vuelta, C.rondaS);
    return f.map((q, i) => at(f, i, lerp(q.p, pads[i]!, e.s / C.aterrizajeS), true));
  }
  if (e.fase === "despega") {
    const f = figura(c, sInicio(c), 0);
    return f.map((q, i) => at(f, i, lerp(pads[i]!, q.p, e.s / C.despegueS), true));
  }
  const f = figura(c, sInicio(c), 0);
  return f.map((_, i) => at(f, i, pads[i]!, false));
}
