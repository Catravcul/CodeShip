import { Ecosystem, type Agent, type Intent } from "@modules/fauna/application/ecosystem";
import { hash01 } from "@modules/fauna/domain/roam";
import { sexOf } from "@modules/fauna/domain/mating";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { ALIMENTOS_HADAL, CASAS_HADAL, ESPECIES_HADAL, FOSA, especieHadal, faunaHadalPlan, largoDibujoHadal, rasgosHadal, type AlimentoHadal, type EspecieHadal } from "../data/fondo-hadal";
import type { Nadador } from "./fauna-abisal";
import { apoyoDe, puntoEnCasa } from "./fondo-rico";

/**
 * LA FAUNA HADAL VIVA (D123, T96; data/fondo-hadal.ts; docs/design/santuario2.md «El fondo de la fosa»). Como la abisal de
 * la nave (application/fauna-abisal.ts), con el `Ecosystem` compartido de Cold Sanctuary: hambre, huida, caza con el
 * acierto de su especie, y los que no cazan comen de la nieve marina y de la carroña, que se cuentan en kg. Aquí el
 * sitio es el fondo plano de una cuenca del eje de la fosa (y = 0): las holoturias andan por el sedimento; los
 * anfípodos nadan a ras del fondo y se juntan en la carroña que cae (lo que se ve en las cámaras con cebo: Jamieson et
 * al. 2021); el pez caracol los ronda. Un cazado vuelve como cría a los `REPONER_DIAS`. Sin motor: la escena dibuja.
 */
const DECIDE_S = 0.25;
export const REPONER_DIAS = 0.5;
const CRECER_DIAS = 1;
/** Dónde viven: alrededor de la carroña los carroñeros; las holoturias por la cuenca (m, nuestro). */
const CASA_CARRONA = 12;
/** J1 (D170: la fauna visible): las holoturias, por el sedimento alrededor de la compuerta (antes 120 m: no se veían). */
const CASA_FONDO = 45;

interface Bicho {
  readonly n: number;
  readonly id: string;
  readonly e: EspecieHadal;
  x: number;
  y: number;
  z: number;
  yaw: number;
  readonly home: { x: number; z: number; r: number };
  desde: number;
  muerto: boolean;
  intent?: Intent;
  tt: number;
  readonly y0: number;
  readonly sexo: ReturnType<typeof sexOf>;
}

export interface EventoHadal {
  readonly dia: number;
  readonly que: "caza" | "nace";
  readonly cazador?: string;
  readonly presa?: string;
  readonly texto: string;
}

export class FaunaHadal {
  readonly bichos: Bicho[] = [];
  readonly kg: Record<AlimentoHadal, number>;
  /** Lo comido de cada alimento (kg), para el censo y las pruebas. */
  readonly comido: Record<AlimentoHadal, number> = { nieve: 0, carrona: 0 };
  readonly eventos: EventoHadal[] = [];
  private readonly eco: Ecosystem;
  private acum = 0;
  private dia = 0;

  constructor(plan: ReadonlyMap<string, number> = faunaHadalPlan(), seed = 1) {
    this.kg = Object.fromEntries(ALIMENTOS_HADAL.map((a) => [a.id, a.kg0])) as Record<AlimentoHadal, number>;
    this.eco = new Ecosystem(Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, rasgosHadal(e)])), Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, e.nombre])));
    let n = 0;
    for (const e of ESPECIES_HADAL)
      for (let i = 0; i < (plan.get(e.id) ?? 0); i++) {
        const s = n * 31 + seed;
        let home: { x: number; z: number; r: number };
        if (e.casas?.length) {
          // K10: las especies nuevas, repartidas por sus casas (los sitios del Mapa y la compuerta: fondo-rico.ts).
          const casa = e.casas[i % e.casas.length]!;
          const p = puntoEnCasa(casa, s);
          home = { ...p, r: Math.min(CASAS_HADAL[casa].r, e.modo === "fondo" ? 10 : 16) };
        } else {
          const c = e.modo === "fondo" ? { x: 0, z: 0 } : FOSA.carrona;
          const lejos = e.modo === "fondo" ? CASA_FONDO : CASA_CARRONA * (e.nivel === "apice" ? 2.5 : 1);
          const a = 2 * Math.PI * hash01(s, 3);
          const rho = lejos * Math.sqrt(hash01(s, 6));
          home = { x: c.x + Math.sin(a) * rho, z: c.z + Math.cos(a) * rho, r: lejos };
        }
        const L = largoDibujoHadal(e.id);
        const y0 = e.modo === "fondo" ? L * 0.15 : 0.5 + (e.nivel === "apice" ? 3 : 1.5) * hash01(s, 4);
        const b: Bicho = { n, id: `${e.id}:${i}`, e, x: home.x, y: y0, z: home.z, yaw: 2 * Math.PI * hash01(n, 5), home, desde: -CRECER_DIAS, muerto: false, tt: 0, y0, sexo: sexOf(n + seed * 101) };
        this.dentro(b);
        this.bichos.push(b);
        n++;
      }
  }

  private talla(b: Bicho): number {
    return Math.max(0.4, Math.min(1, 0.4 + (0.6 * (this.dia - b.desde)) / CRECER_DIAS));
  }

  /** En la cuenca: el fondo plano, sobre el sedimento. */
  private dentro(b: Bicho): void {
    b.x = Math.max(-FOSA.fondoHalfX, Math.min(FOSA.fondoHalfX, b.x));
    b.z = Math.max(-FOSA.fondoHalfZ, Math.min(FOSA.fondoHalfZ, b.z));
    b.y = Math.max(0, b.y);
  }

  private comer(a: Agent, raciones: number): number {
    const e = especieHadal(a.species);
    if (!e?.come) return 1;
    let falta = e.racionKg * raciones;
    const quiere = falta;
    for (const f of e.come) {
      const t = Math.min(falta, this.kg[f]);
      this.kg[f] -= t;
      this.comido[f] += t;
      falta -= t;
      if (falta <= 1e-12) break;
    }
    return quiere > 0 ? 1 - falta / quiere : 1;
  }

  paso(dt: number, dd: number, t: number): void {
    this.dia += dd;
    for (const a of ALIMENTOS_HADAL) {
      const v = this.kg[a.id] + a.llega * dd - a.pierde * this.kg[a.id] * dd;
      this.kg[a.id] = Math.max(0.01, Math.min(a.maxKg, v));
    }
    for (const b of this.bichos)
      if (b.muerto && this.dia >= b.desde) {
        b.muerto = false;
        b.x = b.home.x;
        b.z = b.home.z;
        b.y = b.y0;
        b.intent = undefined;
        this.eventos.push({ dia: this.dia, que: "nace", presa: b.e.id, texto: `nace ${b.e.nombre}` });
      }
    this.acum += dt;
    if (this.acum >= DECIDE_S) {
      const ddDecide = (dd * this.acum) / Math.max(dt, 1e-9);
      const agentes: Agent[] = this.bichos.map((b) => {
        const talla = b.muerto ? 0 : this.talla(b);
        return { id: b.n, species: b.e.id, x: b.x, z: b.z, home: b.home, scale: talla, young: talla < 0.7, inWater: true, sex: b.sexo };
      });
      const r = this.eco.step(this.acum, ddDecide, t, agentes, (a, m) => this.comer(a, m));
      this.acum = 0;
      for (const b of this.bichos) b.intent = r.intents.get(b.n);
      for (const k of r.kills) {
        const presa = this.bichos[k.prey]!;
        const cazador = this.bichos[k.hunter]!;
        presa.muerto = true;
        presa.desde = this.dia + REPONER_DIAS;
        this.kg.carrona = Math.min(20, this.kg.carrona + presa.e.masaKg * 0.4);
        this.eventos.push({ dia: this.dia, que: "caza", cazador: cazador.e.id, presa: presa.e.id, texto: `${cazador.e.nombre} caza ${presa.e.nombre}` });
      }
      if (this.eventos.length > 200) this.eventos.splice(0, this.eventos.length - 200);
    }
    for (const b of this.bichos) {
      if (b.muerto) continue;
      b.tt += dt;
      const L = largoDibujoHadal(b.e.id);
      const it = b.intent;
      let to = it?.to;
      let v = it?.speed ?? 0;
      if (!to && (!it || it.doing === "habito" || it.doing === "volver")) {
        const k = Math.floor((t + 997 * b.n) / 20);
        const a = 2 * Math.PI * hash01(b.n * 13 + k, 8);
        const rr = b.home.r * Math.sqrt(hash01(b.n * 17 + k, 9));
        to = it?.doing === "volver" ? b.home : { x: b.home.x + Math.sin(a) * rr, z: b.home.z + Math.cos(a) * rr };
        v = b.e.crucero * L;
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
      const otro = it?.other !== undefined ? this.bichos[it.other] : undefined;
      const y = otro && it?.doing === "cazar" && b.e.modo === "nada" ? otro.y : b.y0 + (b.e.modo === "nada" ? 0.3 * Math.sin(t * 0.7 + b.n) : 0);
      b.y += (y - b.y) * Math.min(1, dt * 0.8);
      this.dentro(b);
    }
  }

  nadadores(): Nadador[] {
    const out: Nadador[] = [];
    for (const b of this.bichos) {
      if (b.muerto) continue;
      const d = b.intent?.doing;
      const mueve: GestoId = b.e.modo === "fondo" ? "andar" : "nadar";
      const gesto: GestoId = d === "devorar" || d === "comer" ? "comer" : d === "descansar" ? "calma" : mueve;
      const talla = this.talla(b);
      // Berón 2026-12-16 (nothing floating, nothing buried): `y` over the ground (domain/terreno-fosa.ts `sueloFondo`)
      // puts the lowest point of the body at its height: a crawler on the ground, a swimmer never under it.
      const piso = -apoyoDe(b.e.id).pie * largoDibujoHadal(b.e.id) * talla;
      const y = b.e.modo === "fondo" ? piso : Math.max(piso, b.y);
      out.push({ id: b.id, especie: b.e.id, x: b.x, y, z: b.z, yaw: b.yaw, gesto, tt: b.tt, talla, hace: b.intent?.verb ?? "" });
    }
    return out;
  }
}
