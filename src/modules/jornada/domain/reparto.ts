/**
 * LA JORNADA DIARIA ALEATORIA (D148, Berón 2026-12-14: «se supone que todos los miembros del santuario son otorgados una
 * jornada diaria aleatoria para repartir a todos el personal en las áreas del santuario y mezclarlos para que varíen los
 * compañeros, se supone que esto también debería tener su test para asegurar que nuevos miembros se acoplen al modelo en
 * cada sanctuary»; docs/design/misiones-y-jornada.md §5). UN módulo para todos los santuarios (el 1, el 2 y el 3): cada
 * santuario da su modelo (sus áreas con su aforo, sus bloques y sus miembros, con lo fijo de cada uno y lo que puede
 * hacer) y aquí se reparte, cada día y cada bloque, a cada miembro en un área.
 *
 * Cómo (nuestro, licencia): el orden de los miembros en cada bloque se baraja con una semilla de santuario, día, bloque y
 * miembro (FNV-1a: determinista, el mismo día da siempre lo mismo); cada uno, por ese orden, toma el área que puede hacer
 * con sitio libre que pesa menos: una vez más por cada vez que ya estuvo hoy allí, y lo lleno que va para su parte
 * justa (su aforo sobre el de todas) (así las áreas se llenan
 * repartidas, y como el orden cambia en cada bloque y cada día, cambian los compañeros). Si un área queda vacía, pasa a
 * ella quien menos la ha hecho de la más llena. Lo fijo (dormir, comer, un puesto o un turno fijo: `fijo`) no entra en
 * el reparto: ocupa su sitio y su hueco si es un área del modelo. Puro.
 */
export interface AreaJornada {
  readonly id: string;
  /** Lo más que caben a la vez. */
  readonly aforo: number;
  /** Solo para lo fijo (un turno fijo, como la planta): el reparto no manda a nadie allí. */
  readonly soloFijo?: boolean;
}

export interface MiembroJornada {
  readonly id: string;
  /** Las áreas que puede hacer (lo que su especie puede); sin ella, todas. */
  readonly puede?: readonly string[];
  /** Lo fijo en el bloque `b` del día `dia` (un puesto, un turno): su sitio, fuera del reparto; sin él, se reparte. */
  readonly fijo?: (b: number, dia: number) => string | undefined;
}

export interface ModeloJornada {
  /** Lo que distingue a un santuario de otro en el azar («s2»). */
  readonly semilla: string;
  /** Los bloques que se reparten, por su orden en el día (la hora a la que empiezan, o su número). */
  readonly bloques: readonly number[];
  readonly areas: readonly AreaJornada[];
  readonly miembros: readonly MiembroJornada[];
}

/** Donde va un miembro en un bloque: el área y su hueco en ella (0…aforo−1; −1 si lo fijo no es un área del modelo). */
export interface Plaza {
  readonly area: string;
  readonly hueco: number;
  readonly fijo?: boolean;
}

/** Un número de 0 a 1 de una clave (FNV-1a de 32 bits). */
export function azar(clave: string): number {
  let h = 2166136261;
  for (let i = 0; i < clave.length; i++) h = Math.imul(h ^ clave.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Cuánto pesa lo lleno de un área frente a haberla hecho ya hoy (T120, nuestro: más, para que ninguna se llene de más). */
export const LLENO = 3;

/**
 * Las partes iguales de `n` entre áreas de aforo `aforos` (T120): a todas lo mismo, y lo que no cabe en una pequeña se
 * reparte entre las demás (llenar como agua).
 */
export function partesIguales(aforos: readonly number[], n: number): number[] {
  const out = aforos.map(() => 0);
  let quedan = n;
  let abiertas = aforos.map((_, i) => i);
  while (quedan > 1e-9 && abiertas.length) {
    const cada = quedan / abiertas.length;
    const llenas = abiertas.filter((i) => aforos[i]! - out[i]! <= cada);
    if (!llenas.length) {
      for (const i of abiertas) out[i] = out[i]! + cada;
      break;
    }
    for (const i of llenas) {
      quedan -= aforos[i]! - out[i]!;
      out[i] = aforos[i]!;
    }
    abiertas = abiertas.filter((i) => !llenas.includes(i));
  }
  return out;
}

function calcular(m: ModeloJornada, dia: number): Map<number, Map<string, Plaza>> {
  const out = new Map<number, Map<string, Plaza>>();
  const byId = new Map(m.areas.map((a) => [a.id, a]));
  const libres = m.areas.filter((a) => !a.soloFijo);
  const veces = new Map(m.miembros.map((p) => [p.id, new Map<string, number>()]));
  for (const b of m.bloques) {
    const r = new Map<string, Plaza>();
    const carga = new Map(m.areas.map((a) => [a.id, [] as string[]]));
    const sueltos: MiembroJornada[] = [];
    for (const p of m.miembros) {
      const f = p.fijo?.(b, dia);
      if (f === undefined) {
        sueltos.push(p);
        continue;
      }
      const en = carga.get(f);
      if (en && en.length < byId.get(f)!.aforo) en.push(p.id);
      r.set(p.id, { area: f, hueco: en ? en.length - 1 : -1, fijo: true });
    }
    const orden = sueltos.map((p) => ({ p, k: azar(`${m.semilla}|${dia}|${b}|${p.id}`) })).sort((x, y) => x.k - y.k);
    const puede = (p: MiembroJornada, a: AreaJornada) => !p.puede || p.puede.includes(a.id);
    const asignado = new Map<string, string>();
    // Su parte justa de los de este bloque: a partes iguales, sin pasar de su aforo (T120: antes, por su aforo, y la
    // calistenia y el gimnasio se llenaban más que el yoga).
    const parte = partesIguales(libres.map((a) => a.aforo), orden.length);
    const cuota = (a: AreaJornada) => Math.max(1, parte[libres.indexOf(a)]!);
    for (const { p } of orden) {
      const v = veces.get(p.id)!;
      let mejor: AreaJornada | undefined;
      let ms = Infinity;
      for (const a of libres) {
        const n = carga.get(a.id)!.length;
        if (!puede(p, a) || n >= a.aforo) continue;
        const s = (v.get(a.id) ?? 0) + LLENO * ((n + 1) / cuota(a)) + azar(`${m.semilla}|${dia}|${b}|${p.id}|${a.id}`) * 1e-3;
        if (s < ms) (ms = s), (mejor = a);
      }
      if (!mejor) continue;
      carga.get(mejor.id)!.push(p.id);
      asignado.set(p.id, mejor.id);
    }
    // Ningún área vacía mientras otra tenga más de uno: pasa a ella quien menos la ha hecho de la más llena.
    for (const a of libres) {
      if (carga.get(a.id)!.length) continue;
      const llena = libres.filter((x) => x !== a).reduce((x, y) => (carga.get(y.id)!.length / y.aforo > carga.get(x.id)!.length / x.aforo ? y : x));
      const de = carga.get(llena.id)!;
      if (de.length < 2) continue;
      const cand = de.filter((id) => asignado.has(id) && puede(m.miembros.find((q) => q.id === id)!, a));
      if (!cand.length) continue;
      const id = cand.reduce((x, y) => ((veces.get(y)!.get(a.id) ?? 0) < (veces.get(x)!.get(a.id) ?? 0) ? y : x));
      de.splice(de.indexOf(id), 1);
      carga.get(a.id)!.push(id);
      asignado.set(id, a.id);
    }
    for (const [aid, ids] of carga) {
      if (byId.get(aid)!.soloFijo) continue;
      ids.forEach((id, k) => {
        if (!asignado.has(id)) return;
        r.set(id, { area: aid, hueco: k });
        const v = veces.get(id)!;
        v.set(aid, (v.get(aid) ?? 0) + 1);
      });
    }
    out.set(b, r);
  }
  return out;
}

const MEMO = new WeakMap<ModeloJornada, Map<number, Map<number, Map<string, Plaza>>>>();

/** El reparto del día `dia` (entero): por bloque, la plaza de cada miembro. */
export function jornadaDelDia(m: ModeloJornada, dia: number): ReadonlyMap<number, ReadonlyMap<string, Plaza>> {
  const d = Math.floor(dia);
  let porDia = MEMO.get(m);
  if (!porDia) MEMO.set(m, (porDia = new Map()));
  let r = porDia.get(d);
  if (!r) {
    if (porDia.size > 32) porDia.clear();
    porDia.set(d, (r = calcular(m, d)));
  }
  return r;
}

/** La plaza del miembro `id` en el bloque `b` del día `dia` (undefined si no es suyo o el bloque no se reparte). */
export const plazaDe = (m: ModeloJornada, id: string, b: number, dia: number): Plaza | undefined => jornadaDelDia(m, dia).get(b)?.get(id);

/** Con quién está en el bloque `b` del día `dia` (los otros de su área, por orden de id). */
export function companerosDe(m: ModeloJornada, id: string, b: number, dia: number): string[] {
  const r = jornadaDelDia(m, dia).get(b);
  const yo = r?.get(id);
  if (!r || !yo) return [];
  return [...r].filter(([q, p]) => q !== id && p.area === yo.area).map(([q]) => q).sort();
}

/**
 * EL DESALOJO (T121, D158; la regla de distancia de Cold Sanctuary, `LaunchHeightRule`: al lanzar, nadie a menos de su
 * distancia): mientras dura, las áreas que cierra quedan sin nadie y quien iba a ellas (por el reparto o por lo fijo:
 * un puesto, un turno) va al `refugio`, un área sin límite fuera de la distancia; quien iba a un área que sigue abierta,
 * sigue allí. Es el mismo modelo con eso cambiado: al acabar el desalojo, el modelo de siempre (vuelven a su sitio).
 * Un miembro nuevo del modelo entra en el desalojo sin más. Puro.
 */
export interface Desalojo {
  /** El área segura (la de todos los desalojados). */
  readonly refugio: string;
  /** Si un área está dentro de la distancia (se cierra). Lo fijo que no es un área del modelo también se mira aquí. */
  readonly cierra: (area: string) => boolean;
}

export function conDesalojo(m: ModeloJornada, d: Desalojo): ModeloJornada {
  const areas = m.areas.filter((a) => !d.cierra(a.id));
  const abiertas = (p: MiembroJornada) => areas.some((a) => !a.soloFijo && (!p.puede || p.puede.includes(a.id)));
  return {
    semilla: m.semilla,
    bloques: m.bloques,
    // El refugio solo se llena con los desalojados (no le roba a nadie de un área abierta).
    areas: [...areas, { id: d.refugio, aforo: Math.max(1, m.miembros.length), soloFijo: true }],
    miembros: m.miembros.map((p) => {
      const queda = abiertas(p);
      return {
        ...p,
        fijo: (b: number, dia: number) => {
          const f = p.fijo?.(b, dia);
          if (f !== undefined) return d.cierra(f) ? d.refugio : f;
          return queda ? undefined : d.refugio;
        },
      };
    }),
  };
}
