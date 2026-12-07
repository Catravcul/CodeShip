import type { GestoId, Hueso, Morfologia, V3 } from "./tipos";
import { TAREA_DE_GESTO, poseTarea } from "./insecto-humano-tareas";
import { gestoPulpo } from "./pulpo";
import { CERCANO, gestosMas } from "./gestos-mas";

/**
 * LOS GESTOS: movimiento y emoción con los mismos huesos (docs/design/morfologia.md; como `CubeGait.cs` y `CubeFace.cs`
 * de Cold Sanctuary). Andar, volar, nadar, comer, alerta y calma son funciones puras del tiempo: devuelven el giro de
 * cada hueso desde su reposo (siempre dentro de su rango), la escala de lo que se estira (párpados, la garganta de la
 * ballena, las alas plegadas bajo los élitros) y el balanceo del cuerpo entero.
 *
 * Los ritmos salen de la especie (`movimiento`): el trípode alterno de los insectos, el paso lateral de los cuadrúpedos,
 * la cola que ondula con amplitud creciente hacia la aleta caudal. Lo que en la realidad va demasiado rápido para el ojo
 * (250 aleteos por segundo) se ralentiza para verse (`ritmoVisible`), con su amplitud real.
 */
export interface Pose {
  readonly giro: Readonly<Record<string, V3>>;
  readonly escala: Readonly<Record<string, V3>>;
  /** El cuerpo entero: altura (L), cabeceo y balanceo (rad). */
  readonly cuerpo: { readonly y: number; readonly pitch: number; readonly roll: number };
}

const TAU = Math.PI * 2;

/** El gesto que la especie puede hacer: el pedido, o el más cercano que tenga. */
export function gestoDe(m: Morfologia, g: GestoId): GestoId {
  if (m.movimiento.gestos.includes(g)) return g;
  // T19b: correr y trepar caen en andar; planear y cernirse, en volar.
  const cerca = CERCANO[g];
  if (cerca && m.movimiento.gestos.includes(cerca)) return cerca;
  for (const alt of ["andar", "nadar", "volar", "calma"] as const) if (m.movimiento.gestos.includes(alt)) return alt;
  return m.movimiento.gestos[0]!;
}

/** Hz que se ven: lo muy rápido (las alas de una abeja) se dibuja a 12 Hz como mucho. */
export const ritmoVisible = (hz: number): number => (hz > 20 ? 12 : Math.min(hz, 12) * 0.6);

export function pose(m: Morfologia, pedido: GestoId, t: number, tempo = 1): Pose {
  // Los insecto-humanos hacen sus tareas (insecto-humano-tareas.ts): andar erguido, coger, enseñar, Tadasana.
  if (m.plan === "insecto-humano") return poseTarea(m, TAREA_DE_GESTO[pedido], t * tempo);
  const g = gestoDe(m, pedido);
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const giro: Record<string, [number, number, number]> = {};
  const escala: Record<string, V3> = {};
  const cuerpo = { y: 0, pitch: 0, roll: 0 };
  /** Suma un giro dado para el lado derecho (el izquierdo se refleja: y y z cambian de signo). */
  const put = (id: string, d: V3): void => {
    const h = by.get(id);
    if (!h) return;
    const s = h.lado < 0 ? -1 : 1;
    const c = giro[id] ?? [0, 0, 0];
    giro[id] = [c[0] + d[0], c[1] + s * d[1], c[2] + s * d[2]];
  };
  const rol = (r: Hueso["rol"]): Hueso[] => m.esqueleto.filter((h) => h.rol === r);
  const tt = t * tempo;
  if (m.plan === "insecto") insecto(m, g, tt, put, rol, escala, cuerpo, by);
  else if (m.plan === "cefalopodo") {
    // El pulpo (pulpo.ts): sus brazos y su manto, con los mismos giros que el nacimiento y el miembro del santuario.
    const p = gestoPulpo(g, tt);
    for (const [id, d] of Object.entries(p.pose.giro)) giro[id] = [d[0], d[1], d[2]];
    Object.assign(escala, p.pose.escala);
    Object.assign(cuerpo, p.cuerpo);
  } else gestosMas(m, g, tt, { put, rol, escala, cuerpo, by }, () => vertebrado(m, g, tt, put, rol, escala, cuerpo, by));
  // Nada sale de su rango; lo que no tiene rango no se mueve.
  for (const [id, d] of Object.entries(giro)) {
    const r = by.get(id)?.rango;
    if (!r) {
      delete giro[id];
      continue;
    }
    for (let k = 0; k < 3; k++) d[k] = Math.max(r[0][k]!, Math.min(r[1][k]!, d[k]!));
  }
  return { giro, escala, cuerpo };
}

type Put = (id: string, d: V3) => void;
type Rol = (r: Hueso["rol"]) => Hueso[];
type Cuerpo = { y: number; pitch: number; roll: number };

function insecto(m: Morfologia, g: GestoId, t: number, put: Put, rol: Rol, escala: Record<string, V3>, cuerpo: Cuerpo, by: Map<string, Hueso>): void {
  const mv = m.movimiento;
  const paso = Math.min(mv.pasoHz?.valor ?? 2, 2.2);
  const raptoras = !!by.get("pata-0-der-espina-1");
  const antenas = (x: number, y: number): void => {
    put("antena-izq", [x, y, 0]);
    put("antena-der", [x, y, 0]);
  };
  // Las alas plegadas bajo los élitros, recogidas salvo al volar.
  for (const h of m.esqueleto) if (h.plegado) escala[h.id] = g === "volar" ? [1, 1, 1] : [h.plegado, 1, 1];
  const abdomen = (amp: number, hz: number, base = 0): void => rol("abdomen").forEach((h, i) => put(h.id, [base / (i + 1) + amp * Math.sin(TAU * hz * t - i * 0.5), 0, 0]));

  switch (g) {
    case "andar": {
      // Trípode alterno: P1 y P3 de un lado con P2 del otro; luego los otros tres.
      for (const c of rol("coxa")) {
        const par = c.indice ?? 0;
        const a = (par !== 1) === (c.lado < 0);
        const phi = TAU * paso * t + (a ? 0 : Math.PI);
        const p = 0.32 * Math.sin(phi);
        const sube = Math.max(0, Math.cos(phi));
        const base = c.id.replace(/-coxa$/, "");
        put(c.id, [0, -p, 0]);
        if (raptoras && par === 0) continue;
        put(`${base}-femur`, [0, 0, 0.3 * sube]);
        put(`${base}-tibia`, [0, 0, -0.15 * sube]);
      }
      antenas(-0.1, 0.12 * Math.sin(TAU * 0.9 * t));
      put("cabeza", [0, 0.08 * Math.sin(TAU * 0.5 * t), 0]);
      abdomen(0.03, paso, 0);
      cuerpo.y = 0.012 * Math.sin(2 * TAU * paso * t);
      break;
    }
    case "volar": {
      const hz = ritmoVisible(mv.aleteoHz?.valor ?? 100);
      const amp = mv.aleteoAmp?.valor ?? 0.8;
      const phi = TAU * hz * t;
      for (const h of [...rol("ala-anterior"), ...rol("ala-posterior")]) {
        const ry = Math.abs(h.reposo[1]);
        const rz = h.reposo[2] * (h.lado < 0 ? -1 : 1);
        const desfase = h.rol === "ala-posterior" ? (mv.desfaseAlas ?? 0) : 0;
        put(h.id, [0, -ry + 0.1, -rz + amp * Math.sin(phi + desfase)]);
      }
      // Los halterios a contratiempo de las alas (dípteros braquíceros).
      for (const h of rol("halterio")) put(h.id, [0, 0, -0.9 * Math.sin(phi)]);
      for (const h of rol("elitro")) put(h.id, [0, -0.45, 0.9]);
      // Las patas recogidas.
      for (const c of rol("coxa")) {
        const base = c.id.replace(/-coxa$/, "");
        put(c.id, [0, 0.2, 0]);
        put(`${base}-femur`, [0, 0, -0.35]);
        put(`${base}-tibia`, [0, 0, 0.3]);
      }
      antenas(-0.25, 0);
      abdomen(0.06, 1.2, -0.05);
      cuerpo.y = 0.7 + 0.04 * Math.sin(TAU * 1.1 * t);
      cuerpo.pitch = -0.12;
      break;
    }
    case "comer": {
      put("cabeza", [0.3, 0, 0]);
      const muerde = 0.35 + 0.3 * Math.sin(TAU * 2.5 * t);
      for (const h of rol("mandibula-insecto")) put(h.id, [0, muerde, 0]);
      const lame = Math.sin(TAU * 1.5 * t);
      if (by.has("labelo")) {
        put("proboscide", [-0.5 + 0.25 * lame, 0, 0]);
        put("labelo", [0.3 * lame, 0, 0]);
      } else if (by.has("proboscide-3")) {
        // La espiritrompa se desenrolla hasta la flor.
        put("proboscide", [-0.1, 0, 0]);
        for (const i of [1, 2, 3]) put(`proboscide-${i}`, [-1.15 + 0.12 * lame, 0, 0]);
      } else if (by.has("proboscide-1")) {
        put("proboscide", [-1.6 + 0.15 * lame, 0, 0]);
        put("proboscide-1", [-0.3 + 0.15 * lame, 0, 0]);
      } else put("proboscide", [0.2 + 0.15 * lame, 0, 0]);
      for (const h of rol("palpo")) put(h.id, [0.2 * Math.sin(TAU * 2 * t), 0, 0]);
      // Las patas delanteras sostienen la comida.
      put("pata-0-izq-coxa", [0, -0.25, 0]);
      put("pata-0-der-coxa", [0, -0.25, 0]);
      if (!raptoras) {
        put("pata-0-izq-femur", [0, 0, 0.25]);
        put("pata-0-der-femur", [0, 0, 0.25]);
      } else {
        put("pata-0-izq-tibia", [0, 0, 0.3 + 0.2 * lame]);
        put("pata-0-der-tibia", [0, 0, 0.3 + 0.2 * lame]);
      }
      antenas(0.05, 0.1 * Math.sin(TAU * 0.7 * t));
      abdomen(0.03, 0.5);
      break;
    }
    case "alerta": {
      antenas(-0.4 + 0.05 * Math.sin(TAU * 3 * t), 0.2);
      put("cabeza", [-0.2, 0.25 * Math.sin(TAU * 0.6 * t), 0]);
      for (const h of rol("femur")) if (!(raptoras && h.indice === 0)) put(h.id, [0, 0, -0.15]);
      put("abdomen-0", [0.15, 0, 0]);
      put("aguijon", [0.4, 0, 0]);
      for (const h of [...rol("ala-anterior"), ...rol("ala-posterior")]) put(h.id, [0, 0, 0.15 + 0.08 * Math.sin(TAU * 4 * t)]);
      if (raptoras)
        for (const s of ["izq", "der"]) {
          // La mantis amenaza: abre las patas raptoras.
          put(`pata-0-${s}-femur`, [0, 0, 0.3]);
          put(`pata-0-${s}-tibia`, [0, 0, 1]);
        }
      cuerpo.y = 0.02;
      break;
    }
    case "calma": {
      antenas(0.2 + 0.05 * Math.sin(TAU * 0.4 * t), 0.08 * Math.sin(TAU * 0.25 * t));
      put("cabeza", [0.05, 0.05 * Math.sin(TAU * 0.3 * t), 0]);
      abdomen(0.025, 0.35);
      for (const h of rol("cerco")) put(h.id, [0, 0.1 * Math.sin(TAU * 0.5 * t), 0]);
      break;
    }
    default:
      break;
  }
}

function vertebrado(m: Morfologia, g: GestoId, t: number, put: Put, rol: Rol, escala: Record<string, V3>, cuerpo: Cuerpo, by: Map<string, Hueso>): void {
  const mv = m.movimiento;
  const f = mv.pasoHz?.valor ?? 1;
  // Los párpados: cuánto tapan el ojo según el gesto, y un parpadeo cada 3,7 s.
  const tapa: Record<GestoId, number> = { alerta: 0.5, andar: 1.3, nadar: 1.3, volar: 1.2, comer: 1.6, calma: 2.6, correr: 0.9, planear: 1.2, cernirse: 0.7, trepar: 1.1 };
  const parpadeo = t % 3.7 > 3.55;
  for (const h of rol("parpado")) escala[h.id] = [1, parpadeo ? 4.4 : tapa[g], 1];
  const lados = [-1, 1] as const;
  const L = (s: -1 | 1): string => (s < 0 ? "izq" : "der");
  const respira = (hz: number): void => {
    const k = 1 + 0.03 * Math.sin(TAU * hz * t);
    escala["columna-0"] = [k, k, 1];
  };

  switch (g) {
    case "andar":
      if (m.plan === "cuadrupedo") {
        // Paso lateral: trasera izquierda, delantera izquierda, trasera derecha, delantera derecha.
        const fase: Record<string, number> = { "femur-v-izq": 0, "escapula-izq": 0.25, "femur-v-der": 0.5, "escapula-der": 0.75 };
        for (const [id, off] of Object.entries(fase)) {
          const phi = TAU * (f * t - off);
          const sube = Math.max(0, Math.cos(phi));
          const s = id.endsWith("izq") ? "izq" : "der";
          put(id, [-0.35 * Math.sin(phi), 0, 0]);
          if (id.startsWith("escapula")) {
            put(`radio-cubito-${s}`, [0.6 * sube, 0, 0]);
            put(`mano-${s}`, [0.3 * sube, 0, 0]);
          } else {
            put(`tibia-v-${s}`, [0.45 * sube, 0, 0]);
            put(`pie-${s}`, [0.3 * sube, 0, 0]);
          }
        }
        put("cuello", [0.06 * Math.sin(TAU * 2 * f * t), 0, 0]);
        for (const h of rol("cola")) put(h.id, [0, 0.15 * Math.sin(TAU * f * t), 0]);
        cuerpo.y = 0.008 * Math.sin(TAU * 2 * f * t);
      } else if (m.plan === "pinnipedo") {
        // La foca sobre el hielo: ondula el cuerpo y empuja con las aletas delanteras (galope).
        const phi = TAU * f * t;
        put("columna-0", [-0.1 * Math.sin(phi), 0, 0]);
        put("columna-1", [0.2 * Math.sin(phi - 0.8), 0, 0]);
        put("pelvis", [0.25 * Math.sin(phi - 1.6), 0, 0]);
        put("cuello", [0.15 * Math.sin(phi + 0.8), 0, 0]);
        for (const s of lados) put(`escapula-${L(s)}`, [-0.4 * Math.sin(phi), 0, 0]);
        cuerpo.y = 0.03 * Math.max(0, Math.sin(phi));
      } else if (m.plan === "ave") {
        const phi = TAU * f * t;
        for (const s of lados) {
          const ps = phi + (s < 0 ? 0 : Math.PI);
          const sube = Math.max(0, Math.cos(ps));
          put(`femur-v-${L(s)}`, [-0.35 * Math.sin(ps), 0, 0]);
          put(`tibia-v-${L(s)}`, [0.4 * sube, 0, 0]);
          put(`pie-${L(s)}`, [-0.3 * sube, 0, 0]);
        }
        put("cuello", [0.12 * Math.sin(2 * phi), 0, 0]);
        cuerpo.roll = 0.05 * Math.sin(phi);
      }
      break;
    case "nadar":
      if (m.plan === "cetaceo") {
        // La cola sube y baja; la onda crece y se retrasa hacia la aleta caudal.
        const phi = TAU * f * t;
        const cola = rol("cola");
        put("columna-0", [-0.03 * Math.sin(phi), 0, 0]);
        put("columna-1", [0.06 * Math.sin(phi), 0, 0]);
        cola.forEach((h, i) => put(h.id, [(0.14 + 0.1 * i) * Math.sin(phi - (i + 1) * 0.7), 0, 0]));
        put("aleta-caudal", [0.55 * Math.sin(phi - (cola.length + 1) * 0.7), 0, 0]);
        for (const s of lados) put(`humero-${L(s)}`, [0, 0, 0.1 * Math.sin(phi / 2)]);
        cuerpo.y = 0.02 * Math.sin(phi);
      } else if (m.plan === "pinnipedo") {
        // Las focas nadan con las aletas traseras, de lado a lado; las delanteras, pegadas.
        const phi = TAU * f * t;
        put("columna-1", [0, 0.15 * Math.sin(phi + 0.6), 0]);
        put("pelvis", [0, 0.3 * Math.sin(phi), 0]);
        put("cola", [0, 0.25 * Math.sin(phi - 1), 0]);
        for (const s of lados) put(`humero-${L(s)}`, [0.3, 0, 0]);
        cuerpo.y = 0.25;
      } else if (m.plan === "cuadrupedo") {
        // El oso nada a braza de perro con las delanteras; las traseras, de timón.
        const phi = TAU * f * t;
        for (const s of lados) {
          const ps = phi + (s < 0 ? 0 : Math.PI);
          put(`escapula-${L(s)}`, [-0.5 * Math.sin(ps), 0, 0]);
          put(`radio-cubito-${L(s)}`, [0.4 * Math.max(0, Math.cos(ps)), 0, 0]);
          put(`femur-v-${L(s)}`, [0.5, 0, 0]);
        }
        put("cuello", [-0.3, 0, 0]);
        cuerpo.y = -0.2;
      }
      break;
    case "volar": {
      // El ave extiende el ala (húmero, antebrazo, mano) y bate; el petrel alterna aleteo y planeo.
      const hz = ritmoVisible(mv.aleteoHz?.valor ?? 4);
      const amp = mv.aleteoAmp?.valor ?? 0.6;
      const phi = TAU * hz * t;
      const planea = t % 2.5 > 1.5 ? 0.15 : 1;
      for (const s of lados) {
        const l = L(s);
        put(`humero-${l}`, [0, -by.get(`humero-${l}`)!.reposo[1] * s + 0.1, amp * planea * Math.sin(phi)]);
        put(`radio-cubito-${l}`, [0, -by.get(`radio-cubito-${l}`)!.reposo[1] * s, 0.15 * planea * Math.sin(phi - 0.6)]);
        put(`mano-${l}`, [0, -by.get(`mano-${l}`)!.reposo[1] * s, 0.3 * planea * Math.sin(phi - 1)]);
        put(`femur-v-${l}`, [0.6, 0, 0]);
        put(`tibia-v-${l}`, [0.8, 0, 0]);
      }
      put("cola", [-0.1, 0, 0]);
      put("cuello", [-0.2, 0, 0]);
      cuerpo.y = 1.2 + 0.05 * Math.sin(phi);
      break;
    }
    case "comer": {
      const abre = Math.sin(TAU * 1.5 * t);
      if (m.plan === "cetaceo") {
        if (by.has("espiraculo-1")) {
          // Ballena (misticeto): abre la boca casi en ángulo recto y la garganta se hincha de agua y kril.
          const a = 0.45 + 0.4 * Math.sin(TAU * 0.3 * t);
          put("mandibula", [a, 0, 0]);
          escala["garganta"] = [1, 1 + 1.2 * a, 1];
        } else put("mandibula", [0.2 + 0.2 * Math.sin(TAU * 1.2 * t), 0, 0]);
        put("craneo", [-0.1, 0, 0]);
      } else if (m.plan === "ave") {
        put("cuello", [0.6 + 0.2 * abre, 0, 0]);
        put("mandibula", [0.2 + 0.15 * abre, 0, 0]);
      } else if (m.plan === "pinnipedo") {
        put("cuello", [-0.2, 0, 0]);
        put("craneo", [0, 0.15 * Math.sin(TAU * 1.5 * t), 0]);
        put("mandibula", [0.25 + 0.2 * Math.sin(TAU * 2 * t), 0, 0]);
      } else {
        put("cuello", [0.7, 0, 0]);
        put("craneo", [0.3, 0, 0]);
        put("mandibula", [0.3 + 0.25 * abre, 0, 0]);
      }
      respira(0.4);
      break;
    }
    case "alerta":
      put("cuello", [m.plan === "cetaceo" ? -0.08 : -0.3, 0, 0]);
      put("craneo", [-0.1, 0.35 * Math.sin(TAU * 0.4 * t), 0]);
      for (const h of rol("oreja")) put(h.id, [-0.4, 0, 0]);
      if (m.plan === "cetaceo") {
        // Se asoma vertical a mirar (spyhop).
        cuerpo.pitch = -0.9;
        cuerpo.y = 0.2;
      } else for (const h of rol("cola").slice(0, 1)) put(h.id, [0.3, 0, 0]); // x positivo la sube (T19b: antes la bajaba; solo la base, sin enroscar las colas largas)
      respira(0.8);
      break;
    case "calma":
      put("cuello", [m.plan === "cetaceo" ? 0.05 : 0.15, 0, 0]);
      for (const h of rol("oreja")) put(h.id, [0.4, 0, 0]);
      if (m.plan === "cetaceo") put("aleta-caudal", [0.12 * Math.sin(TAU * 0.15 * t), 0, 0]);
      else for (const h of rol("cola").slice(0, 1)) put(h.id, [-0.15, 0, 0]);
      respira(0.25);
      break;
  }
}
