import { cuclillas } from "./cuclillas";
import { pose, gestoDe, type Pose } from "./gestos";
import { posePulpo } from "./pulpo";
import { accionSerpiente } from "./serpiente";
import { GESTO_NOMBRE, type GestoId, type Hueso, type Morfologia, type V3 } from "./tipos";
import type { Accion, AccionExtra } from "./conductas";

/**
 * LAS POSES DE LAS CONDUCTAS (T18, docs/design/morfologia.md §Conductas): lo que hacen los actores además de los seis
 * gestos de la librería. Cada acción parte de un gesto (`gestos.ts`) y gira algunas articulaciones más, siempre dentro
 * de su rango; lo que el esqueleto no puede (tumbarse de lado, erguirse sobre las patas traseras, saltar fuera del agua)
 * lo hace el cuerpo entero (`cuerpo.pitch`, `cuerpo.roll`), y la escena lo asienta en el suelo.
 */
const TAU = Math.PI * 2;

/** El gesto del que parte cada acción. */
const BASE: Readonly<Record<AccionExtra, GestoId>> = {
  dormir: "calma",
  tumbado: "calma",
  mamar: "comer",
  excavar: "comer",
  morder: "comer",
  erguido: "alerta",
  luchar: "alerta",
  saltar: "nadar",
  coletazo: "nadar",
  danzar: "andar",
  vibrar: "alerta",
  poner: "calma",
  acicalar: "calma",
  incubar: "calma",
  escupir: "alerta",
  amenaza: "alerta",
  quieto: "calma",
  embestir: "alerta",
  abalanzarse: "alerta",
};

export const ACCION_NOMBRE: Readonly<Record<AccionExtra, string>> = {
  dormir: "Duerme",
  tumbado: "Tumbada",
  mamar: "Mama",
  excavar: "Excava",
  morder: "Muerde",
  erguido: "Erguido",
  luchar: "Lucha",
  saltar: "Salta",
  coletazo: "Coletazo",
  danzar: "Danza",
  vibrar: "Vibra",
  poner: "Pone",
  acicalar: "Se acicala",
  incubar: "Incuba",
  escupir: "Escupe",
  amenaza: "Amenaza",
  quieto: "Quieto",
  embestir: "Embiste",
  abalanzarse: "Se abalanza",
};
export const nombreAccion = (a: Accion): string => (a in GESTO_NOMBRE ? GESTO_NOMBRE[a as GestoId] : (ACCION_NOMBRE[a as AccionExtra] ?? a));

export const esGesto = (a: Accion): a is GestoId => a in GESTO_NOMBRE;
/** The gesture an action starts from (T28: a far figure, which has only gestures, does that). */
export const gestoDeAccion = (a: Accion): GestoId => (esGesto(a) ? a : (BASE[a as AccionExtra] ?? "calma"));
export const esExtra = (a: Accion): a is AccionExtra => a in BASE;

/** La pose de la acción en `t` (segundos desde que empezó). */
export function poseAccion(m: Morfologia, a: Accion, t: number): Pose {
  if (esGesto(a)) return pose(m, a, t);
  if (!esExtra(a)) return pose(m, "calma", t);
  if (m.plan === "cefalopodo") return enRango(m, pulpo(a, t));
  if (m.plan === "serpiente") return enRango(m, accionSerpiente(a, t));
  // T64: los del santuario 2 sin huesos de vertebrado hacen sus acciones con su gesto más cercano (gestos-s2.ts).
  if (m.plan === "segmentado") return enRango(m, accionSegmentado(m, a, t));
  const base = pose(m, gestoDe(m, BASE[a]), t);
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const giro: Record<string, [number, number, number]> = {};
  for (const [id, d] of Object.entries(base.giro)) giro[id] = [d[0], d[1], d[2]];
  const escala: Record<string, V3> = { ...base.escala };
  const cuerpo = { ...base.cuerpo };
  /** Pone el giro (para el lado derecho; el izquierdo se refleja). `suma` lo añade al del gesto. */
  const put = (id: string, d: V3, suma = false): void => {
    const h = by.get(id);
    if (!h) return;
    const s = h.lado < 0 ? -1 : 1;
    const c = suma ? (giro[id] ?? [0, 0, 0]) : [0, 0, 0];
    giro[id] = [c[0]! + d[0], c[1]! + s * d[1], c[2]! + s * d[2]];
  };
  const rol = (r: Hueso["rol"]): Hueso[] => m.esqueleto.filter((h) => h.rol === r);
  const ojos = (cierra: number, soloIzq = false): void => {
    for (const h of rol("parpado")) if (!soloIzq || h.lado < 0) escala[h.id] = [1, cierra, 1];
  };
  const ins = m.plan === "insecto" || m.plan === "insecto-humano";
  const s = Math.sin;

  switch (a) {
    case "quieto":
      for (const id of Object.keys(giro)) giro[id] = [0, 0, 0];
      cuerpo.y = 0;
      break;
    case "dormir":
      if (ins) {
        // Duermen con las antenas caídas y el cuerpo bajado (abejas: Kaiser 1988).
        put("antena-izq", [0.5, 0, 0]);
        put("antena-der", [0.5, 0, 0]);
        put("cabeza", [0.25, 0, 0]);
        for (const h of rol("femur")) put(h.id, [0, 0, 0.2], true);
        cuerpo.y = -0.01;
      } else {
        ojos(4.4, m.plan === "cetaceo");
        if (m.plan === "cetaceo") {
          // Los cetáceos duermen con medio cerebro: un ojo cerrado, flotando quietos (logging).
          for (const id of Object.keys(giro)) giro[id] = [0, 0, 0];
          put("aleta-caudal", [0.06 * s(TAU * 0.1 * t), 0, 0]);
          cuerpo.y = 0;
        } else if (m.plan === "ave") {
          // Sentado sobre las patas, la cabeza vuelta sobre la espalda.
          put("cuello", [0.4, 0.6, 0]);
          put("cuello-1", [0.2, 0.6, 0]);
          for (const l of ["izq", "der"]) {
            put(`femur-v-${l}`, [-0.6, 0, 0]);
            put(`tibia-v-${l}`, [0.9, 0, 0]);
          }
        } else {
          // Echado: la cabeza sobre las patas, respira despacio.
          put("cuello", [0.6, 0, 0]);
          put("craneo", [0.3, 0, 0]);
          for (const h of rol("oreja")) put(h.id, [0.5, 0, 0]);
          // El que se sienta en cuclillas (el babuino) duerme sentado, las manos en el suelo y la barbilla en el pecho.
          const cuc = m.plan === "cuadrupedo" ? cuclillas(m.esqueleto, by, 1) : undefined;
          if (cuc) {
            cuerpo.y = cuc.cuerpo.y;
            cuerpo.pitch = cuc.cuerpo.pitch;
            for (const [id, g] of Object.entries({ ...cuc.giros, ...cuc.brazo("izq", 0), ...cuc.brazo("der", 0) })) put(id, [g, 0, 0]);
            put("cuello", [0.75 + cuc.erguido, 0, 0]);
            put("craneo", [0.55, 0, 0]);
          } else if (m.plan === "cuadrupedo") {
            cuerpo.roll = 0.35;
            for (const l of ["izq", "der"]) {
              put(`escapula-${l}`, [-0.8, 0, 0]);
              put(`radio-cubito-${l}`, [0.9, 0, 0]);
              put(`femur-v-${l}`, [0.8, 0, 0]);
              put(`tibia-v-${l}`, [0.9, 0, 0]);
            }
          }
          const k = 1 + 0.04 * s(TAU * 0.2 * t);
          escala["columna-0"] = [k, k, 1];
        }
      }
      break;
    case "tumbado":
      // De lado (la madre que amamanta): el cuerpo entero gira; las patas se relajan.
      ojos(2);
      put("cuello", [0.1, 0.3, 0]);
      for (const h of rol("oreja")) put(h.id, [0.3, 0, 0]);
      if (m.plan === "cuadrupedo" || m.plan === "pinnipedo") cuerpo.roll = 1.35;
      else if (m.plan === "cetaceo") cuerpo.roll = 0.6;
      break;
    case "mamar":
      // La cría busca la mama: el cuello estirado, la cabeza arriba, la boca que chupa.
      put("cuello", [-0.2, 0, 0]);
      put("craneo", [-0.3, 0, 0]);
      put("mandibula", [0.12 + 0.1 * s(TAU * 2 * t), 0, 0]);
      ojos(2.2);
      break;
    case "excavar":
      if (ins) {
        // Las patas delanteras rascan y echan la tierra atrás.
        for (const l of ["izq", "der"]) {
          const ph = TAU * 2 * t + (l === "izq" ? 0 : Math.PI);
          put(`pata-0-${l}-coxa`, [0, -0.5 * s(ph), 0]);
          put(`pata-0-${l}-femur`, [0, 0, 0.3 * Math.max(0, s(ph))]);
        }
        put("cabeza", [0.3, 0, 0]);
        cuerpo.pitch = 0.15;
      } else if (m.plan === "pinnipedo") {
        // La foca de Weddell raspa el hielo con los caninos y los incisivos, girando la cabeza de lado a lado.
        put("cuello", [-0.5, 0.35 * s(TAU * 0.8 * t), 0]);
        put("craneo", [-0.2, 0, 0.3 * s(TAU * 0.8 * t)]);
        put("mandibula", [0.5, 0, 0]);
        cuerpo.pitch = -0.7;
      } else {
        // Cava con las delanteras alternas, la cabeza baja.
        for (const l of ["izq", "der"]) {
          const ph = TAU * 1.3 * t + (l === "izq" ? 0 : Math.PI);
          put(`escapula-${l}`, [-0.7 * s(ph), 0, 0]);
          put(`radio-cubito-${l}`, [0.6 * Math.max(0, s(ph)), 0, 0]);
        }
        put("cuello", [0.6, 0, 0]);
        cuerpo.pitch = 0.12;
      }
      break;
    case "morder":
      if (ins) {
        for (const h of rol("mandibula-insecto")) put(h.id, [0, 0.4 + 0.4 * s(TAU * 4 * t), 0]);
        put("cabeza", [0.2, 0.2 * s(TAU * 2 * t), 0]);
      } else {
        put("mandibula", [0.5 + 0.45 * s(TAU * 2 * t), 0, 0]);
        put("craneo", [0.1, 0.3 * s(TAU * t), 0]);
        put("cuello", [-0.1 + 0.2 * s(TAU * 2 * t), 0, 0]);
      }
      break;
    case "erguido":
    case "luchar":
      if (m.plan === "cuadrupedo") {
        // De pie sobre las patas traseras: el cuerpo entero se alza; las delanteras delante. La liebre, sentada sobre
        // los cuartos traseros (sus pies largos en el suelo), no de pie y tiesa (T20 pendiente).
        const sentada = m.id.startsWith("liebre");
        cuerpo.pitch = -1.15;
        put("cuello", [0.6, 0, 0]);
        for (const l of ["izq", "der"]) {
          const ph = a === "luchar" ? TAU * 1.1 * t + (l === "izq" ? 0 : Math.PI) : 0;
          put(`escapula-${l}`, [-0.9 + (a === "luchar" ? 0.6 * s(ph) : 0), 0, 0]);
          put(`radio-cubito-${l}`, [0.5, 0, 0]);
          if (sentada) {
            // T28: the hare boxes sitting up on its haunches (Aniskowicz et al. 1990; photos of boxing hares): the
            // thighs forward along the ground, the shanks folded back, the long feet flat; the forepaws batting.
            put(`femur-v-${l}`, [0.6, 0, 0]);
            put(`tibia-v-${l}`, [0.9, 0, 0]);
            put(`pie-${l}`, [-0.35, 0, 0]);
            put(`radio-cubito-${l}`, [0.2 + (a === "luchar" ? 0.5 * s(ph) : 0), 0, 0]);
          } else {
            put(`femur-v-${l}`, [-0.6, 0, 0]);
            put(`tibia-v-${l}`, [0.4, 0, 0]);
          }
        }
        if (sentada) {
          cuerpo.pitch = -0.95;
          put("cuello", [0.5, 0, 0]);
          // A hunched back, not a stick.
          put("columna-1", [0.32, 0, 0]);
        }
        if (a === "luchar") put("mandibula", [0.5 + 0.3 * s(TAU * 2 * t), 0, 0]);
      } else if (ins) {
        put("cabeza", [-0.3, 0, 0]);
        cuerpo.pitch = -0.5;
        if (a === "luchar") for (const h of rol("mandibula-insecto")) put(h.id, [0, 0.5 + 0.4 * s(TAU * 3 * t), 0]);
      } else {
        cuerpo.pitch = -0.4;
        if (a === "luchar") put("mandibula", [0.5 + 0.3 * s(TAU * 2 * t), 0, 0]);
      }
      break;
    case "saltar": {
      // Fuera del agua (breaching): sube de cabeza, gira en el aire y cae de lado (3 s).
      const k = Math.min(1, t / 3);
      cuerpo.pitch = -1.3 + 1.6 * k;
      cuerpo.roll = 1.2 * k;
      cuerpo.y = 1.4 * 4 * k * (1 - k);
      for (const h of rol("humero")) put(h.id, [0, 0, 0.4], true);
      break;
    }
    case "coletazo": {
      // Cabeza abajo, la cola fuera golpea el agua (lobtailing) o barre la ola.
      const ph = TAU * 0.6 * t;
      cuerpo.pitch = m.plan === "cetaceo" ? 0.9 : 0.3;
      for (const h of rol("cola")) put(h.id, [0.4 * s(ph - (h.indice ?? 0) * 0.5), 0, 0]);
      put("aleta-caudal", [0.7 * s(ph - 1.5), 0, 0]);
      break;
    }
    case "danzar": {
      // La danza del contoneo: el abdomen va de lado a lado (13–15 Hz, aquí a 6) y las alas zumban.
      const ph = TAU * 6 * t;
      for (const h of rol("abdomen")) put(h.id, [0, 0.25 * s(ph), 0], true);
      cuerpo.roll = 0.12 * s(ph);
      for (const h of [...rol("ala-anterior"), ...rol("ala-posterior")]) put(h.id, [0, 0, 0.12 * s(ph * 2)], true);
      break;
    }
    case "vibrar": {
      // Un ala abierta que vibra (el canto de cortejo de la mosca) o el abdomen que tiembla (la crisopa, el abejorro en la flor).
      const ph = TAU * 10 * t;
      const der = rol("ala-anterior").find((h) => h.lado > 0);
      if (der) put(der.id, [0, -Math.abs(der.reposo[1]) + 0.1, 1.1 + 0.15 * s(ph)]);
      for (const h of rol("abdomen")) put(h.id, [0.08 * s(ph), 0, 0], true);
      for (const h of rol("halterio")) put(h.id, [0, 0, 0.5 * s(ph)]);
      break;
    }
    case "poner":
      if (ins) {
        // El abdomen se dobla hacia abajo hasta el sustrato y late con cada huevo.
        rol("abdomen").forEach((h, i) => put(h.id, [0.25 + (i === 0 ? 0.1 : 0) + 0.08 * s(TAU * 0.7 * t - i), 0, 0]));
        put("aguijon", [0.4, 0, 0]);
        cuerpo.pitch = -0.08;
      } else {
        put("cuello", [0.3, 0, 0]);
        ojos(2);
        for (const h of rol("cola")) put(h.id, [-0.4, 0, 0]);
      }
      break;
    case "acicalar":
      if (ins) {
        // Se frota las antenas y los ojos con las patas delanteras.
        const ph = TAU * 2.2 * t;
        for (const l of ["izq", "der"]) {
          put(`pata-0-${l}-coxa`, [0, -0.7, 0]);
          put(`pata-0-${l}-femur`, [0, 0, 0.6 + 0.3 * s(ph + (l === "izq" ? 0 : Math.PI))]);
          put(`pata-0-${l}-tibia`, [0, 0, 0.5]);
        }
        put("cabeza", [0.3, 0, 0]);
        put("antena-izq", [0.4, 0, 0]);
        put("antena-der", [0.4, 0, 0]);
      } else {
        // El ave se peina las plumas con el pico (o la pareja se acicala).
        put("cuello", [0.6, 0.55 * s(TAU * 0.4 * t), 0]);
        put("cuello-1", [0.3, 0.5, 0]);
        put("mandibula", [0.15 + 0.1 * s(TAU * 3 * t), 0, 0]);
      }
      break;
    case "incubar":
      if (ins) {
        // La reina de abejorro calienta la cría con el cuerpo: el abdomen pegado, bombea.
        rol("abdomen").forEach((h) => put(h.id, [0.15 + 0.06 * s(TAU * 1.5 * t), 0, 0]));
        cuerpo.y = -0.015;
      } else {
        // Echada sobre el huevo, los ojos abiertos, la cabeza alta.
        for (const l of ["izq", "der"]) {
          put(`femur-v-${l}`, [-0.6, 0, 0]);
          put(`tibia-v-${l}`, [0.9, 0, 0]);
        }
        put("cuello", [-0.1, 0.25 * s(TAU * 0.2 * t), 0]);
      }
      break;
    case "escupir": {
      // El petrel lanza el aceite del estómago: el cuello adelante, el pico abierto, a golpes.
      const g = Math.max(0, s(TAU * 0.8 * t));
      put("cuello", [-0.4 - 0.3 * g, 0, 0]);
      put("mandibula", [0.2 + 0.4 * g, 0, 0]);
      cuerpo.pitch = 0.15 * g;
      break;
    }
    case "amenaza":
      if (ins) {
        // Se alza y abre las alas para parecer grande (la mantis, la mariposa): las patas delanteras abiertas.
        // La mariposa las abre planas (enseña las manchas); la mantis las levanta en abanico.
        const plana = by.has("proboscide-3");
        for (const h of [...rol("ala-anterior"), ...rol("ala-posterior")]) {
          const rz = h.reposo[2] * (h.lado < 0 ? -1 : 1);
          put(h.id, [0, -Math.abs(h.reposo[1]) + 0.1, plana ? -rz + 0.2 : 0.7]);
        }
        for (const h of rol("elitro")) put(h.id, [0, -0.45, 0.9]);
        for (const h of rol("ala-anterior")) if (h.plegado) escala[h.id] = [1, 1, 1];
        for (const h of rol("ala-posterior")) if (h.plegado) escala[h.id] = [1, 1, 1];
        put("abdomen-0", [-0.2, 0, 0]);
        cuerpo.pitch = -0.25;
      } else {
        // La cabeza baja, las orejas atrás y la boca abierta (el oso que embiste); el ave abre el pico.
        put("cuello", [0.3, 0, 0]);
        put("craneo", [-0.3, 0.15 * s(TAU * 0.7 * t), 0]);
        put("mandibula", [0.7, 0, 0]);
        for (const h of rol("oreja")) put(h.id, [0.6, 0, 0]);
        ojos(0.5);
      }
      break;
    case "embestir": {
      // T20: la cabeza baja y adelantada, los cuernos por delante (las cabras, el buey almizclero, el reno): el
      // cuerpo se lanza y retrocede cada 1,6 s; las delanteras se estiran al chocar. El ave estira el cuello y pica.
      const g = Math.max(0, s(TAU * 0.6 * t));
      put("cuello", [0.65 + 0.15 * g, 0, 0]);
      put("craneo", [0.35, 0, 0]);
      for (const h of rol("oreja")) put(h.id, [0.5, 0, 0]);
      if (m.plan === "cuadrupedo")
        for (const l of ["izq", "der"]) {
          put(`escapula-${l}`, [-0.35 - 0.25 * g, 0, 0]);
          put(`femur-v-${l}`, [0.35 + 0.2 * g, 0, 0]);
        }
      cuerpo.pitch = 0.1 + 0.08 * g;
      break;
    }
    case "abalanzarse": {
      // T20: el salto en arco del zorro sobre la presa que oye bajo la nieve (1,2 s): sube con el hocico arriba,
      // cae de cabeza con las delanteras juntas por delante y se queda clavado en la nieve.
      const k = Math.min(1, t / 1.2);
      cuerpo.y = 0.7 * 4 * k * (1 - k) - 0.12 * Math.max(0, k - 0.8) * 5;
      cuerpo.pitch = -0.6 + 1.9 * k;
      put("cuello", [-0.2 + 0.5 * k, 0, 0]);
      for (const l of ["izq", "der"]) {
        put(`escapula-${l}`, [-0.9, 0, 0]);
        put(`radio-cubito-${l}`, [-0.2, 0, 0]);
        put(`femur-v-${l}`, [0.7 * (1 - k) + 0.2, 0, 0]);
      }
      for (const h of rol("cola")) put(h.id, [-0.2 * k, 0, 0]);
      break;
    }
  }
  return enRango(m, { giro, escala, cuerpo });
}

/** Nada sale de su rango; lo que no tiene rango no se mueve. */
function enRango(m: Morfologia, ps: Pose): Pose {
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const giro: Record<string, V3> = {};
  for (const [id, d] of Object.entries(ps.giro)) {
    const r = by.get(id)?.rango;
    if (!r) continue;
    giro[id] = [0, 1, 2].map((k) => Math.max(r[0][k]!, Math.min(r[1][k]!, d[k]!))) as unknown as V3;
  }
  return { ...ps, giro };
}

/** El pulpo, con sus posturas de pulpo.ts. */
function pulpo(a: AccionExtra, t: number): Pose {
  const conCuerpo = (p: Pose, y: number, pitch = 0): Pose => ({ ...p, cuerpo: { y, pitch, roll: 0 } });
  switch (a) {
    case "dormir":
      return conCuerpo(enroscado(posePulpo({ brazos: "dormir", t, respira: 0.5, onda: 0.2 }), t), 0.15);
    case "incubar":
    case "acicalar": {
      // La madre limpia los huevos con las puntas de los brazos y les sopla agua con el sifón.
      const p = posePulpo({ brazos: "trepar", t, respira: 1, onda: 0.8, trabaja: true });
      return conCuerpo({ ...p, giro: { ...p.giro, sifon: [0, 0.7 * Math.sin(t * 1.5), 0] } }, 0.5);
    }
    case "amenaza":
    case "escupir":
      return conCuerpo(posePulpo({ brazos: "chorro", t, chorro: 1, respira: 1 }), 0.6, Math.PI / 2);
    case "morder":
    case "excavar":
      return conCuerpo(posePulpo({ brazos: "gatear", t, respira: 1, trabaja: true }), 0.4);
    case "quieto":
      return conCuerpo(enroscado(posePulpo({ brazos: "dormir", t: 0, onda: 0 }), 0), 0.15);
    default:
      return conCuerpo(posePulpo({ brazos: "flotar", t, respira: 1, onda: 0.6 }), 0.6);
  }
}

/**
 * T20: el pulpo dormido recoge del todo los brazos: salen casi en horizontal y se enroscan sobre sí mismos bajo el
 * cuerpo (cada tramo, 0,42 rad hacia las ventosas), así que queda bajo y compacto, más pequeño que su cueva (antes los
 * brazos colgaban casi rectos y abultaba más que ella).
 */
function enroscado(p: Pose, t: number): Pose {
  const giro: Record<string, V3> = { ...p.giro };
  for (const id of Object.keys(giro)) {
    const m = /^brazo-(izq|der)-(\d)-(\d)$/.exec(id);
    if (!m) continue;
    const j = Number(m[3]);
    const g = giro[id]!;
    // El reposo del primer tramo baja 0,9 rad; el de los demás, 0,06: se dan en giro desde el reposo.
    giro[id] = j === 0 ? [0.25 - 0.9, g[1], g[2]] : [0.42 + 0.02 * Math.sin(t * 0.8 + j), g[1], g[2]];
  }
  return { ...p, giro };
}

/**
 * T64: las acciones de los del plan «segmentado» (santuario2.ts): con su gesto más cercano; dormir y estar quieto, la
 * calma muy lenta y el cuerpo bajado; morder, comer; luchar y amenazar, la alerta; poner y excavar, andar despacio.
 */
function accionSegmentado(m: Morfologia, a: AccionExtra, t: number): Pose {
  switch (a) {
    case "dormir":
    case "quieto":
    case "tumbado":
    case "incubar": {
      const p = pose(m, "calma", t * 0.3);
      return { ...p, cuerpo: { ...p.cuerpo, y: p.cuerpo.y - 0.02 } };
    }
    case "morder":
    case "mamar":
      return pose(m, "comer", t);
    case "luchar":
    case "amenaza":
    case "embestir":
    case "abalanzarse":
    case "erguido":
      return pose(m, "alerta", t * 1.5);
    case "poner":
    case "excavar":
    case "acicalar":
      return pose(m, gestoDe(m, "andar"), t * 0.4);
    default:
      return pose(m, gestoDe(m, BASE[a]), t);
  }
}
