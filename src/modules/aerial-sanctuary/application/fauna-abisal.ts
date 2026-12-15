import { Ecosystem, type Agent, type Intent } from "@modules/fauna/application/ecosystem";
import { EAT_PER_DAY } from "@modules/fauna/domain/desires";
import { hash01 } from "@modules/fauna/domain/roam";
import { monthOf } from "@modules/fauna/domain/life-cycle";
import { sexOf, type Sex } from "@modules/fauna/domain/mating";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { ALIMENTOS_S2, DEFENSAS_S2, ESPECIES_S2, SIN_DEFENSA_S2, enCeloS2, epocaCeloS2, escalaS2, especieS2, faunaS2Plan, largoDibujoS2, rasgosS2, type AlimentoS2, type EspecieS2 } from "../data/fauna-s2";

/**
 * LA FAUNA ABISAL VIVA DEL SANTUARIO 2 (T64; T72, D86: «se debe reconstruir la cadena alimenticia abisal»;
 * docs/design/santuario2.md §La fauna abisal y su cadena alimenticia). Sus especies, su cadena y la regla de animales
 * por persona: data/fauna-s2.ts. Aquí viven, con el módulo compartido de fauna como el 1 y el 3 (fauna/application/
 * ecosystem.ts, de Cold Sanctuary): cada uno siente hambre y cansancio, huye de quien puede cazarlo, los cazadores
 * buscan, persiguen y atrapan a sus presas (acertando como la especie real) y las devoran, y los demás comen de los
 * productores (el tapete de bacterias de las fuentes, la nieve marina, el zooplancton) o de los restos de los cazados,
 * que se cuentan en kg (`Forage`). Un cazado deja sus restos (los come el isópodo) y su sitio lo ocupa una cría al cabo
 * de `REPONER_DIAS` (nuestro: la cría de la próxima puesta, resumida), que crece hasta adulta.
 *
 * El ecosistema decide en el plano (x, z); la altura la pone cada modo: por el fondo de la esfera, en las fuentes
 * hidrotermales del fondo, o a media agua (y quien persigue sube o baja hasta su presa). Siempre dentro del agua de la
 * esfera y fuera de las burbujas de aire. Sin motor: la escena dibuja lo que esto da.
 */
export interface Esfera {
  readonly c: { readonly x: number; readonly y: number; readonly z: number };
  readonly r: number;
}
/** Una burbuja de aire (data/agua-nave.ts, las de los pisos y las del sistema solar). */
export interface Bola {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

export interface Nadador {
  readonly id: string;
  readonly especie: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly gesto: GestoId;
  /** Segundos de su gesto (para su ciclo). */
  readonly tt: number;
  /** Su tamaño sobre el adulto (una cría, menos). */
  readonly talla: number;
  /** Lo que hace, en palabras («caza un pez linterna»). */
  readonly hace: string;
}

/** Decide cada tanto (s). */
const DECIDE_S = 0.25;
/** Días de juego hasta que una cría ocupa el sitio de un cazado, y los que tarda en ser adulta (nuestro). */
export const REPONER_DIAS = 0.5;
const CRECER_DIAS = 1;
/** De los restos de un cazado, lo que queda para los carroñeros (nuestro). */
const RESTOS = 0.4;
/** El fondo de la esfera: hasta dónde anda lo del fondo (sobre el radio). */
const FONDO_RHO = 0.62;
/** Las fuentes hidrotermales del fondo: tres chimeneas (nuestro: donde los pozos geotérmicos bajo la esfera, D65). */
export const FUENTES_S2 = 3;
/** El oasis de cada fuente: hasta dónde vive su fauna alrededor (m) y hasta qué altura sobre el fondo nadan (nuestro, T75). */
export const OASIS_M = 50;
const OASIS_ALTO_M = 60;

interface Bicho {
  readonly n: number;
  readonly id: string;
  readonly e: EspecieS2;
  x: number;
  y: number;
  z: number;
  yaw: number;
  home: { x: number; z: number; r: number };
  /** Nació (o volverá) a esta hora (días de juego); hasta entonces no está. */
  desde: number;
  muerto: boolean;
  intent?: Intent;
  tt: number;
  /** Su altura de crucero (a media agua). */
  y0: number;
  readonly sexo: Sex;
  /** Su madre (las crías, mientras lo son: la siguen y ella las defiende si su especie lo hace). */
  madre?: number;
  /** Se apareó: su próxima cría nace de ella. */
  prenada?: boolean;
}

export interface Evento {
  readonly dia: number;
  readonly que: "caza" | "nace" | "aparea";
  readonly cazador?: string;
  readonly presa?: string;
  readonly texto: string;
}

export class FaunaAbisal {
  readonly bichos: Bicho[] = [];
  private readonly eco: Ecosystem;
  /** Los productores y los restos, en kg reales. */
  readonly kg: Record<AlimentoS2, number>;
  readonly eventos: Evento[] = [];
  private acum = 0;
  private dia = 0;
  /** El día del año en que empieza su reloj (0: el 1 de enero). */
  readonly dia0: number;
  /** Las chimeneas de las fuentes (en el fondo). */
  readonly fuentes: { x: number; y: number; z: number }[] = [];

  constructor(
    private readonly E: Esfera,
    private readonly aire: () => readonly Bola[] = () => [],
    plan: ReadonlyMap<string, number> = faunaS2Plan(),
    seed = 1,
    dia0 = 0,
  ) {
    this.dia0 = dia0;
    this.kg = Object.fromEntries(ALIMENTOS_S2.map((a) => [a.id, a.kg0])) as Record<AlimentoS2, number>;
    const traits = Object.fromEntries(ESPECIES_S2.map((e) => [e.id, rasgosS2(e)]));
    const names = Object.fromEntries(ESPECIES_S2.map((e) => [e.id, e.nombre]));
    this.eco = new Ecosystem(traits, names, {}, {}, DEFENSAS_S2);
    for (let k = 0; k < FUENTES_S2; k++) {
      const a = (2 * Math.PI * k) / FUENTES_S2 + 0.4;
      const rho = E.r * 0.3;
      const x = E.c.x + Math.sin(a) * rho;
      const z = E.c.z + Math.cos(a) * rho;
      this.fuentes.push({ x, y: this.suelo(x, z), z });
    }
    let n = 0;
    for (const e of ESPECIES_S2)
      for (let i = 0; i < (plan.get(e.id) ?? 0); i++) {
        const h = this.casa(e, n * 31 + seed);
        const y0 = this.suelo(h.x, h.z) + 6 + OASIS_ALTO_M * hash01(n + seed * 7, 4);
        const b: Bicho = { n, id: `${e.id}:${i}`, e, x: h.x, y: 0, z: h.z, yaw: 2 * Math.PI * hash01(n, 5), home: h, desde: -CRECER_DIAS, muerto: false, tt: 0, y0, sexo: sexOf(n + seed * 101) };
        n++;
        b.y = this.alturaDe(b, b.x, b.z);
        this.salir(b);
        this.bichos.push(b);
      }
  }

  /** El fondo de la esfera bajo (x, z): su pared, un poco hacia dentro. */
  suelo(x: number, z: number): number {
    const { c, r } = this.E;
    return c.y - Math.sqrt(Math.max(0, r * r - (x - c.x) ** 2 - (z - c.z) ** 2)) * 0.97;
  }

  /**
   * Su territorio (T75): todos en los OASIS de las tres fuentes hidrotermales (la vida del abismo se apiña alrededor de
   * las fuentes: Van Dover 2000, «The Ecology of Deep-Sea Hydrothermal Vents»): los de las fuentes, sobre las
   * chimeneas; los del fondo, en el fango de alrededor; los que nadan, en el agua de encima. A tamaño real ×2 no se
   * encontrarían en una esfera de 2 km; el de ápice ronda más lejos.
   */
  private casa(e: EspecieS2, s: number): { x: number; z: number; r: number } {
    const f = this.fuentes[s % this.fuentes.length]!;
    const lejos = e.modo === "fuente" ? 10 : e.modo === "fondo" ? OASIS_M * 0.6 : OASIS_M * (e.nivel === "apice" ? 1.5 : 0.8);
    const a = 2 * Math.PI * hash01(s, 3);
    const rho = lejos * Math.sqrt(hash01(s, 6));
    const r = e.modo === "fuente" ? 12 : e.nivel === "apice" ? OASIS_M * 2 : OASIS_M;
    return { x: f.x + Math.sin(a) * rho, z: f.z + Math.cos(a) * rho, r };
  }

  private alturaDe(b: Bicho, x: number, z: number): number {
    if (b.e.modo === "fondo" || b.e.modo === "fuente") return this.suelo(x, z) + largoDibujoS2(b.e.id) * 0.15;
    return b.y0;
  }

  /** Dentro del agua de la esfera y fuera de las burbujas de aire (con su cuerpo). */
  private salir(b: Bicho): void {
    const { c, r } = this.E;
    const L = largoDibujoS2(b.e.id);
    for (const q of this.aire()) {
      const dx = b.x - q.x;
      const dy = b.y - q.y;
      const dz = b.z - q.z;
      const d = Math.hypot(dx, dy, dz);
      const min = q.r + L * 0.6 + 4;
      if (d >= min) continue;
      if (d < 1e-6) {
        b.y = q.y - min;
        continue;
      }
      b.x = q.x + (dx * min) / d;
      b.y = q.y + (dy * min) / d;
      b.z = q.z + (dz * min) / d;
    }
    const dx = b.x - c.x;
    const dy = b.y - c.y;
    const dz = b.z - c.z;
    const d = Math.hypot(dx, dy, dz);
    const max = r * 0.97 - L * 0.3;
    if (d > max) {
      b.x = c.x + (dx / d) * max;
      b.y = c.y + (dy / d) * max;
      b.z = c.z + (dz / d) * max;
    }
    const rho = Math.hypot(b.x - c.x, b.z - c.z);
    if ((b.e.modo === "fondo" || b.e.modo === "fuente") && rho > r * FONDO_RHO) {
      b.x = c.x + ((b.x - c.x) * r * FONDO_RHO) / rho;
      b.z = c.z + ((b.z - c.z) * r * FONDO_RHO) / rho;
    }
  }

  /** El calendario de la escena (el del tablón: su mes, 1–12); sin él, el suyo desde `dia0`. */
  calendario?: () => number;

  /** El mes (1–12) de su reloj. */
  mes(): number {
    return this.calendario?.() ?? monthOf(this.dia, this.dia0);
  }

  /** La madre de una cría que nace: una hembra adulta viva de su especie; la que se apareó, primero; la más cercana a su casa. */
  private madrePara(b: Bicho): Bicho | undefined {
    let best: Bicho | undefined;
    let bd = Infinity;
    for (const o of this.bichos) {
      if (o === b || o.muerto || o.e !== b.e || o.sexo !== "hembra" || this.talla(o) < 1) continue;
      const d = Math.hypot(o.x - b.home.x, o.z - b.home.z) - (o.prenada ? 1e6 : 0);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    return best;
  }

  /** ¿Está en celo ahora? (Los adultos de su especie en su época.) */
  enCelo(b: Bicho): boolean {
    return !b.muerto && this.talla(b) >= 1 && enCeloS2(b.e.id, b.n, this.mes());
  }

  /** Su tamaño sobre el adulto, desde fuera (el censo). */
  tallaDe(b: Bicho): number {
    return this.talla(b);
  }

  /** Su tamaño sobre el adulto (una cría crece hasta él). */
  private talla(b: Bicho): number {
    return Math.max(0.4, Math.min(1, 0.4 + (0.6 * (this.dia - b.desde)) / CRECER_DIAS));
  }

  /** Lo que comen los que no cazan: de sus alimentos, por orden, lo que haya (la parte de su ración que encontraron). */
  private comer(a: Agent, raciones: number): number {
    const e = especieS2(a.species);
    if (!e?.come) return 1;
    let falta = e.racionKg * raciones;
    const quiere = falta;
    for (const f of e.come) {
      const t = Math.min(falta, this.kg[f]);
      this.kg[f] -= t;
      falta -= t;
      if (falta <= 1e-12) break;
    }
    return quiere > 0 ? 1 - falta / quiere : 1;
  }

  /** Los productores crecen, la nieve cae y los restos se pudren (días de juego). */
  private alimentos(dd: number): void {
    for (const a of ALIMENTOS_S2) {
      let v = this.kg[a.id];
      if (a.crece) {
        const motor = a.id === "zooplancton" ? this.kg.nieve / (this.kg.nieve + 1) : 1;
        v += a.crece * motor * v * (1 - v / a.maxKg) * dd;
      }
      if (a.llega) v += a.llega * dd;
      v -= a.pierde * v * dd;
      this.kg[a.id] = Math.max(0.01, Math.min(a.maxKg, v));
    }
  }

  /** Cada fotograma: `dt` s y `dd` días de juego; `t`, el reloj (s). */
  paso(dt: number, dd: number, t: number): void {
    this.dia += dd;
    this.alimentos(dd);
    this.acum += dt;
    // Vuelven: una cría en el sitio de cada cazado.
    for (const b of this.bichos)
      if (b.muerto && this.dia >= b.desde) {
        b.muerto = false;
        // D103 (T80): nace de una hembra adulta de su especie, junto a ella (la que se apareó, si la hay).
        const m = this.madrePara(b);
        b.madre = m?.n;
        if (m) m.prenada = false;
        const a = 2 * Math.PI * hash01(b.n, this.eventos.length + 3);
        const L = largoDibujoS2(b.e.id);
        b.x = m ? m.x + Math.sin(a) * L * 2 : b.home.x;
        b.z = m ? m.z + Math.cos(a) * L * 2 : b.home.z;
        b.y = m ? m.y : this.alturaDe(b, b.x, b.z);
        b.intent = undefined;
        this.salir(b);
        this.eventos.push({ dia: this.dia, que: "nace", presa: b.e.id, texto: m ? `nace una cría de ${b.e.nombre.replace(/^una? /, "")} junto a su madre` : `nace ${b.e.nombre}` });
      }
    if (this.acum >= DECIDE_S) {
      const ddDecide = (dd * this.acum) / Math.max(dt, 1e-9);
      const mes = this.mes();
      const agentes: Agent[] = this.bichos.map((b) => {
        const talla = b.muerto ? 0 : this.talla(b);
        const cria = talla > 0 && talla < 1;
        const madre = cria && b.madre !== undefined && !this.bichos[b.madre]!.muerto ? b.madre : undefined;
        return { id: b.n, species: b.e.id, x: b.x, z: b.z, home: b.home, scale: talla, young: talla < 0.7, inWater: true, sex: b.sexo, estrus: talla >= 1 && enCeloS2(b.e.id, b.n, mes), ...(madre !== undefined ? { mother: madre } : {}) };
      });
      const r = this.eco.step(this.acum, ddDecide, t, agentes, (a, m) => this.comer(a, m));
      for (const m of r.matings) {
        const h = this.bichos[m.female]!;
        h.prenada = true;
        this.eventos.push({ dia: this.dia, que: "aparea", presa: h.e.id, texto: `${h.e.nombre} se aparea` });
      }
      this.acum = 0;
      for (const b of this.bichos) {
        b.intent = r.intents.get(b.n);
        // El carroñero que también caza (el isópodo): si no tiene presa a mano y tiene hambre, come restos o nieve.
        const nd = this.eco.needsOf(b.n);
        if (b.muerto || !b.e.caza || !b.e.come || !nd || nd.hunger < 0.3 || (b.intent && b.intent.doing !== "buscar" && b.intent.doing !== "habito")) continue;
        const fed = this.comer({ id: b.n, species: b.e.id, x: b.x, z: b.z, home: b.home, scale: 1, young: false, inWater: true }, ((EAT_PER_DAY + b.e.hambre) * ddDecide) / b.e.hambre);
        if (fed <= 0) continue;
        this.eco.setNeeds(b.n, { hunger: Math.max(0, nd.hunger - (EAT_PER_DAY + b.e.hambre) * ddDecide * fed), fatigue: nd.fatigue });
        b.intent = { doing: "comer", verb: "come restos del fondo", speed: 0 };
      }
      for (const k of r.kills) {
        const presa = this.bichos[k.prey]!;
        const cazador = this.bichos[k.hunter]!;
        presa.muerto = true;
        presa.desde = this.dia + REPONER_DIAS;
        this.kg.carrona = Math.min(50, this.kg.carrona + presa.e.masaKg * RESTOS);
        this.eventos.push({ dia: this.dia, que: "caza", cazador: cazador.e.id, presa: presa.e.id, texto: `${cazador.e.nombre} caza ${presa.e.nombre}` });
      }
      if (this.eventos.length > 200) this.eventos.splice(0, this.eventos.length - 200);
    }
    // Se mueven: hacia donde decidieron o, en calma, paseando por su territorio.
    for (const b of this.bichos) {
      if (b.muerto) continue;
      b.tt += dt;
      const L = largoDibujoS2(b.e.id);
      const it = b.intent;
      let to = it?.to;
      let v = it?.speed ?? 0;
      if (!to && (!it || it.doing === "habito" || it.doing === "volver")) {
        // Su paseo: un punto de su territorio cada medio minuto, a su nado de crucero.
        const k = Math.floor((t + 997 * b.n) / 30);
        const a = 2 * Math.PI * hash01(b.n * 13 + k, 8);
        const rr = b.home.r * Math.sqrt(hash01(b.n * 17 + k, 9));
        to = it?.doing === "volver" ? b.home : { x: b.home.x + Math.sin(a) * rr, z: b.home.z + Math.cos(a) * rr };
        v = b.e.crucero * L * (b.e.modo === "flota" ? 0.3 : 1);
      }
      if (to && v > 0) {
        const dx = to.x - b.x;
        const dz = to.z - b.z;
        const d = Math.hypot(dx, dz);
        const s = Math.min(d, v * dt);
        if (d > 1e-6) {
          b.x += (dx / d) * s;
          b.z += (dz / d) * s;
          const dy = Math.atan2(Math.sin(Math.atan2(dx, dz) - b.yaw), Math.cos(Math.atan2(dx, dz) - b.yaw));
          b.yaw += dy * Math.min(1, dt * 2);
        }
      }
      // La altura: la de su modo; quien caza a media agua va a la altura de su presa.
      const otro = it?.other !== undefined ? this.bichos[it.other] : undefined;
      const y = otro && it?.doing === "cazar" && (b.e.modo === "nada" || b.e.modo === "flota") ? otro.y : this.alturaDe(b, b.x, b.z);
      b.y += (y - b.y) * Math.min(1, dt * 0.8);
      this.salir(b);
    }
  }

  /** Dónde está cada uno y qué gesto hace (los cazados, hasta que nace su cría, no están). */
  nadadores(): Nadador[] {
    const out: Nadador[] = [];
    for (const b of this.bichos) {
      if (b.muerto) continue;
      const d = b.intent?.doing;
      const anda = b.e.modo === "fondo" || b.e.modo === "fuente";
      const mueve: GestoId = anda ? "andar" : "nadar";
      const gesto: GestoId = d === "devorar" || d === "comer" ? "comer" : d === "huir" || d === "cazar" || d === "buscar" ? mueve : d === "descansar" || b.e.modo === "flota" ? "calma" : mueve;
      out.push({ id: b.id, especie: b.e.id, x: b.x, y: b.y, z: b.z, yaw: b.yaw, gesto, tt: b.tt, talla: this.talla(b), hace: b.intent?.verb ?? "" });
    }
    return out;
  }
}

/** Su escala de dibujo: el largo de su morfología por esto (D87, T75: ×2; sin tope desde D175). */
export const escalaAbisal = escalaS2;

/** Una fila del censo de la fauna abisal (D103, T80: «el censo de la fauna del 2 a la vista, como el tablón del 3»). */
export interface FilaCensoS2 {
  readonly id: string;
  readonly nombre: string;
  readonly nivel: EspecieS2["nivel"];
  /** Los que nadan ahora, y de ellos las crías. */
  readonly vivos: number;
  readonly crias: number;
  /** Los adultos en celo ahora y las hembras que esperan cría. */
  readonly enCelo: number;
  readonly prenadas: number;
  /** Su época de celo, en palabras. */
  readonly epoca: string;
  /** Lo que come (alimentos y presas) y quién lo come, en palabras. */
  readonly come: readonly string[];
  readonly loComen: readonly string[];
  /** Cazados y nacidos (de los eventos que se guardan). */
  readonly cazados: number;
  readonly nacidos: number;
  /** Cómo defienden las madres a sus crías (o por qué no). */
  readonly madres: string;
}

const sinArticulo = (s: string): string => s.replace(/^una? /, "");

/** El censo de la fauna abisal tal como está ahora: una fila por especie, por niveles (presas, meso, ápice). */
export function censoS2(f: FaunaAbisal): FilaCensoS2[] {
  const alimento = new Map(ALIMENTOS_S2.map((a) => [a.id, a.nombre.replace(/^(el|la|los|las) /, "")]));
  return ESPECIES_S2.map((e) => {
    const suyos = f.bichos.filter((b) => b.e === e && !b.muerto);
    const crias = suyos.filter((b) => f.tallaDe(b) < 1).length;
    const ev = f.eventos.filter((x) => x.presa === e.id);
    const def = DEFENSAS_S2[e.id];
    return {
      id: e.id,
      nombre: sinArticulo(e.nombre),
      nivel: e.nivel,
      vivos: suyos.length,
      crias,
      enCelo: suyos.filter((b) => f.enCelo(b)).length,
      prenadas: suyos.filter((b) => b.prenada).length,
      epoca: epocaCeloS2(e.id),
      come: [...(e.caza ?? []).map((p) => sinArticulo(especieS2(p)!.nombre)), ...(e.come ?? []).map((a) => alimento.get(a)!)],
      loComen: ESPECIES_S2.filter((x) => x.caza?.includes(e.id)).map((x) => sinArticulo(x.nombre)),
      cazados: ev.filter((x) => x.que === "caza").length,
      nacidos: ev.filter((x) => x.que === "nace").length,
      madres: def ? def.verb : (SIN_DEFENSA_S2[e.id] ?? ""),
    };
  });
}
