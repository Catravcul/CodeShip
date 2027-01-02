import type { Hueso } from "./tipos";

/**
 * EN CUCLILLAS: cómo se sienta el cuadrúpedo de piernas largas que dobla del todo la cadera (el babuino, que come y
 * duerme sentado sobre sus callosidades). El gesto de sentarse de los pequeños (la ardilla, el macaco: `comer.ts`) no le
 * cabe: los pies se le hundirían. Aquí se yergue más, baja la grupa casi hasta el suelo, sube los muslos hacia delante,
 * deja las piernas casi a plomo desde las rodillas y los pies planos; la cola que cuelga se tiende detrás.
 *
 * Todo sale de sus huesos (largos, reposos y rangos), sin números por especie: el muslo sube lo que hace falta para que
 * el pie llegue al suelo con la cadera a su altura de sentado. Puro: devuelve giros (rad, alrededor de x, desde el
 * reposo: valen igual para los dos lados) y lo que se mueve el cuerpo; quien lo llama los pone con su `put`.
 * Giros «de mundo» en los comentarios: lo que el hueso se aparta de colgar a plomo; negativo, hacia delante.
 */
export const CUCLILLAS = {
  /** Muslo y pierna (L) desde los que el sentado de los pequeños ya no cabe. */
  piernas: 0.4,
  /** El juego de cadera que hace falta: el mínimo del rango del fémur (rad). */
  cadera: -1.5,
  /** Lo que se inclina el tronco al sentarse (rad; como el de los pequeños) y lo que se yergue de más. */
  tronco: 0.85,
  erguido: 0.25,
  /** Lo que la pierna se aparta de la vertical (rad). */
  pierna: 0.26,
  /** La altura del tobillo y de la mano planos (L). */
  tobillo: 0.03,
  /** El húmero con la mano en el suelo (rad de mundo; positivo: el codo atrás). */
  codo: 0.3,
  /** Húmero y antebrazo con la mano en la boca (rad de mundo). */
  boca: [-0.9, -2.6],
  /** Lo que baja la cola tendida hasta el suelo (rad). */
  cola: 0.25,
} as const;

export interface Cuclillas {
  /** Lo que el tronco se yergue de más que en el sentado de los pequeños (rad): la cabeza baja otro tanto. */
  readonly erguido: number;
  readonly cuerpo: { readonly y: number; readonly pitch: number };
  /** Los giros de las piernas y de la cola (id del hueso → rad alrededor de x). */
  readonly giros: Readonly<Record<string, number>>;
  /** Los giros de un brazo. `lleva`: 0, la mano apoyada en el suelo; 1, en la boca. */
  readonly brazo: (l: "izq" | "der", lleva: number) => Readonly<Record<string, number>>;
}

/** Quien puede: piernas largas y cadera que se dobla del todo. `k2`: de 0 (de pie) a 1 (sentado). */
export function cuclillas(esqueleto: readonly Hueso[], by: ReadonlyMap<string, Hueso>, k2: number): Cuclillas | undefined {
  const c0 = by.get("columna-0");
  const fem = by.get("femur-v-der");
  const tib = by.get("tibia-v-der");
  if (!c0 || !fem || !tib || fem.tam[1] + tib.tam[1] <= CUCLILLAS.piernas || (fem.rango?.[0][0] ?? 0) > CUCLILLAS.cadera) return undefined;
  // Dónde pisa: bajo la grupa. El cuerpo gira sobre el suelo, bajo él, y la cadera queda a su altura de sentado.
  const zPie = c0.en[2] - c0.tam[2] / 2 - (by.get("columna-1")?.tam[2] ?? 0) - (by.get("pelvis")?.tam[2] ?? 0) * 0.45;
  const p = -(CUCLILLAS.tronco + CUCLILLAS.erguido) * k2;
  const cadera = 0.7 * (by.get("pelvis")?.tam[1] ?? 0.2);
  const y = zPie * Math.sin(p) - c0.en[1] * Math.cos(p) + c0.en[1] + (cadera - c0.en[1]) * k2;
  const alza = Math.asin(Math.max(0, Math.min(0.95, (tib.tam[1] * Math.cos(CUCLILLAS.pierna) - (cadera - CUCLILLAS.tobillo)) / fem.tam[1])));
  const muslo = -(Math.PI / 2 + alza);
  const df = (muslo - p - fem.reposo[0]) * k2;
  const dt = (-CUCLILLAS.pierna - muslo - tib.reposo[0]) * k2;
  const giros: Record<string, number> = {};
  for (const l of ["izq", "der"] as const) {
    giros[`femur-v-${l}`] = df;
    giros[`tibia-v-${l}`] = dt;
    // El pie, plano: deshace lo que giran el cuerpo, el muslo y la pierna.
    giros[`pie-${l}`] = -(p + df + dt);
  }
  // La cola que cuelga (la «rota» del babuino) se tiende en el suelo, detrás: su segundo tramo baja un poco hasta él
  // y los demás siguen tendidos.
  const c1 = by.get("cola-1");
  if (c1 && c1.reposo[0] < -1) {
    // (El primer tramo, quieto en su reposo: lo que lo meciera el gesto de partida hundiría la punta.)
    giros["cola-0"] = 0;
    giros["cola-1"] = (-(p + (by.get("cola-0")?.reposo[0] ?? 0) + c1.reposo[0]) - CUCLILLAS.cola) * k2;
    for (const h of esqueleto) if (h.rol === "cola" && (h.indice ?? 0) > 1) giros[h.id] = (-h.reposo[0] + (h.indice === 2 ? CUCLILLAS.cola : 0)) * k2;
  }
  return {
    erguido: CUCLILLAS.erguido * k2,
    cuerpo: { y, pitch: p },
    giros,
    brazo: (l, lleva) => {
      const e = by.get(`escapula-${l}`);
      const h = by.get(`humero-${l}`);
      const r = by.get(`radio-cubito-${l}`);
      if (!e || !h || !r) return {};
      // La escápula va con el tronco; el hombro, a esta altura sobre el suelo.
      const wE = p + e.reposo[0];
      const hombro = (c0.en[1] + e.en[1]) * Math.cos(p) - (c0.en[2] + e.en[2]) * Math.sin(p) + y - e.tam[1] * Math.cos(wE);
      // En el suelo: el codo un poco atrás y el antebrazo hacia delante, lo justo para que la mano llegue.
      const suelo = -Math.acos(Math.max(0.15, Math.min(1, (hombro - CUCLILLAS.tobillo - h.tam[1] * Math.cos(CUCLILLAS.codo)) / r.tam[1])));
      const wH = CUCLILLAS.codo + (CUCLILLAS.boca[0] - CUCLILLAS.codo) * lleva;
      const wR = suelo + (CUCLILLAS.boca[1] - suelo) * lleva;
      const gh = (wH - wE - h.reposo[0]) * k2;
      const gr = (wR - wH - r.reposo[0]) * k2;
      // La mano, plana en el suelo; en la boca sigue al antebrazo.
      return { [`escapula-${l}`]: 0, [`humero-${l}`]: gh, [`radio-cubito-${l}`]: gr, [`mano-${l}`]: -(p + gh + gr) * (1 - lleva) };
    },
  };
}
