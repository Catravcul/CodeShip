/**
 * A Greek courtyard house as Olynthus's (data/catalogo-griego.ts DISTRIBUCION.casa; Berón 2026-12-07: «las habitaciones…
 * súper vacías, se debe revisar que sean realistas»): one door from the street into the court; north of the court the
 * pastas, a porch of wooden posts; behind it the rooms: the andron with its anteroom in a corner (off-centre door, seven
 * klinai round the walls), the kitchen (oikos) with its bath, the storeroom with its pithoi and a bedroom (the others
 * upstairs, by the wooden stair in the court). Real: the layout and the furniture (catalogue sources); supuesto: the
 * sizes of each room here and where each thing stands.
 *
 * Metres, real: x to the east, z to the south; the street door is on the north side (z0), the rooms on the south.
 */
import { g, room, W, type Cosa, type Edificio, type Fuente, type Lugar, type Muro } from "./academia";
import { pieza, sala } from "./catalogo-griego";

/** A doorway in one of a building's four outer walls. */
export type Puerta = { readonly side: "x0" | "x1" | "z0" | "z1"; readonly from: number; readonly to: number };

/** A plain rectangular building: its four walls (with their doors), rooms and things. */
export function casaRect(o: Omit<Edificio, "walls"> & { readonly door: Puerta | readonly Puerta[]; readonly inner?: Edificio["walls"] }): Edificio {
  const h = o.wallH;
  const doors: readonly Puerta[] = Array.isArray(o.door) ? o.door : [o.door as Puerta];
  const gap = (side: Puerta["side"]) => {
    const gs = doors.filter((d) => d.side === side).map((d) => g(d.from, d.to));
    return gs.length ? gs : undefined;
  };
  const { door: _door, inner, ...rest } = o;
  return {
    ...rest,
    walls: [W("x", o.z0, o.x0, o.x1, h, gap("z0")), W("x", o.z1, o.x0, o.x1, h, gap("z1")), W("z", o.x0, o.z0, o.z1, h, gap("x0")), W("z", o.x1, o.z0, o.z1, h, gap("x1")), ...(inner ?? [])],
  };
}

export interface CasaOlinto {
  readonly edificio: Edificio;
  /** The story's places in it: the court, the andron, the kitchen, the bath, the storeroom, the bedroom, the porch. */
  lugares(region: string, entrada: readonly (readonly [number, number])[]): Lugar[];
}

/**
 * The house: `lado` 18 (a working family's, like A vii 4) to 24 m; `puerta`, the street door's middle from x0; `quien`
 * names its rooms («de los labradores»); `extra`, the family's own things (a craft's tools, the dishes of the day).
 */
export function casaOlinto(o: { id: string; label: string; x0: number; z0: number; lado: number; puerta: number; quien: string; fuente: Fuente; color?: number; extra?: readonly Cosa[] }): CasaOlinto {
  const { id, x0, z0, lado: S, quien } = o;
  const H = 4;
  const big = S >= 22;
  const roomsD = big ? 10 : 8.5;
  const pastasD = big ? 3 : 2.5;
  const zc = z0 + S - roomsD - pastasD; // the court ends, the porch begins
  const zr = zc + pastasD; // the rooms begin
  const z1 = z0 + S;
  const x1 = x0 + S;
  const A = 5.5; // the andron's side
  const xk = x0 + A; // the kitchen
  const xc = xk + (big ? 7 : 5.5); // the bath and the storeroom
  const xd = xc + (big ? 4 : 3.5); // the bedroom
  const za = z1 - A; // the andron's door wall
  const zb = z1 - 3.5; // the bath's front
  const door = (mid: number, w = 1.4) => g(mid - w / 2, mid + w / 2);
  const dAnte = x0 + 2.3;
  const dCocina = (xk + xc) / 2;
  const dDespensa = (xc + xd) / 2;
  const dDormitorio = (xd + x1) / 2;
  const dAndron = x0 + 4.3;
  const inner: Muro[] = [
    W("x", zr, x0, x1, H, [door(dAnte), door(dCocina, 1.6), door(dDespensa), door(dDormitorio)]),
    W("z", xk, zr, z1, H),
    W("x", za, x0, xk, H, [door(dAndron)]),
    W("z", xc, zr, z1, H, [g(z1 - 2.6, z1 - 1.2)]),
    W("x", zb, xc, xd, H),
    W("z", xd, zr, z1, H),
  ];
  // The porch's wooden posts, every 3 m; one walks between them.
  const posts = Array.from({ length: Math.round((S - 3) / 3) + 1 }, (_, i) => ({ x: x0 + 1.5 + i * 3, z: zc, d: 0.3, h: H - 0.6 }));
  // The andron's seven klinai, head to foot round the walls (inside 5 × 5 m): two on the back wall, two on each side,
  // one by the door.
  const X0 = x0 + 0.25;
  const X1 = xk - 0.25;
  const Zd = za + 0.25;
  const Zb = z1 - 0.25;
  const q = Math.PI / 2;
  const klinai: Cosa[] = [
    pieza("kline", `${id}-kline-1`, X0 + 0.95, Zb - 0.425),
    pieza("kline", `${id}-kline-2`, X0 + 2.85, Zb - 0.425),
    pieza("kline", `${id}-kline-3`, X1 - 0.425, Zb - 0.95, { rot: q }),
    pieza("kline", `${id}-kline-4`, X1 - 0.425, Zb - 2.85, { rot: q }),
    pieza("kline", `${id}-kline-5`, X0 + 0.425, Zd + 0.95, { rot: q }),
    pieza("kline", `${id}-kline-6`, X0 + 0.425, Zd + 2.85, { rot: q }),
    pieza("kline", `${id}-kline-7`, X0 + 1.8, Zd + 0.425),
  ];
  const things: Cosa[] = [
    // The court: the cistern, Zeus Herkeios' altar, the stair up, a basin.
    pieza("cisterna", `${id}-cisterna`, x0 + 2.2, z0 + 2.2),
    pieza("altar", `${id}-altar`, x1 - 2.4, z0 + 2.6),
    pieza("escalera", `${id}-escalera`, x0 + 0.75, zc - 1.9),
    pieza("lekane", `${id}-lekane`, x0 + 3.4, z0 + 2.2),
    // The porch: the loom with its stool and wool basket, the shelf of dishes.
    pieza("telar", `${id}-telar`, x0 + 4.3 + (big ? 0.6 : 0), zr - 0.5),
    pieza("diphros", `${id}-telar-diphros`, x0 + 4.3 + (big ? 0.6 : 0), zr - 1.3),
    pieza("kiste", `${id}-telar-lana`, x0 + 5.9 + (big ? 0.6 : 0), zr - 1.4),
    pieza("estante", `${id}-vajilla`, (dCocina + 0.8 + dDespensa - 0.7) / 2, zr - 0.43, { label: "Estante con la vajilla: copas, platos, lekythoi" }),
    // The anteroom.
    pieza("lampadario", `${id}-ante-lampara`, x0 + 0.5, zr + 0.5),
    pieza("diphros", `${id}-ante-taburete`, x0 + 0.8, za - 0.7, { label: "Taburete (para descalzarse antes del banquete)" }),
    pieza("hidria", `${id}-ante-hidria`, xk - 0.6, zr + 0.55, { label: "Hidria para lavarse las manos antes del banquete" }),
    // The andron: the klinai, two small tables, the krater in the middle.
    ...klinai,
    pieza("trapeza", `${id}-trapeza-1`, X0 + 1.9, Zb - 1.2),
    pieza("trapeza", `${id}-trapeza-2`, X0 + 1.2, Zd + 1.9, { rot: q }),
    pieza("cratera", `${id}-cratera`, X0 + 2.5, Zd + 2.5),
    // The kitchen: the hearth on the back wall, the mill, the work table, the water, a brazier, the pots' shelf.
    pieza("hogar", `${id}-hogar`, (xk + xc) / 2, z1 - 0.75),
    pieza("molino", `${id}-molino`, xk + 0.75, z1 - 2.6, { rot: q }),
    pieza("mesa-trabajo", `${id}-mesa`, xk + 0.65, zr + 2.6, { rot: q, label: "Mesa de la cocina" }),
    pieza("hidria", `${id}-hidria`, xc - 0.55, zr + 0.6),
    pieza("brasero", `${id}-brasero`, xc - 0.7, z1 - 3.4),
    pieza("estante", `${id}-ollas`, xc - 0.45, zr + 2.6, { rot: q, label: "Estante con las ollas (chytrai) y las cazuelas (lopades)" }),
    // The bath.
    pieza("banera", `${id}-banera`, (xc + xd) / 2, z1 - 0.6),
    pieza("hidria", `${id}-banera-hidria`, xd - 0.5, zb + 0.6),
    // The storeroom.
    pieza("pithos", `${id}-pithos-1`, xc + 0.85, zb - 0.8, { label: "Tinaja (pithos) de cebada" }),
    pieza("pithos", `${id}-pithos-2`, xd - 0.85, zb - 0.8, { label: "Tinaja (pithos) de aceite" }),
    pieza("anforas", `${id}-anforas`, xc + 0.55, zr + 1.5, { rot: q, label: "Ánforas de vino" }),
    // The bedroom (the others are upstairs).
    pieza("cama", `${id}-cama`, xd + 0.75, z1 - 1.2),
    pieza("kibotos", `${id}-arcon`, x1 - 0.55, z1 - 1.1, { rot: q }),
    pieza("lampara", `${id}-lampara`, xd + 0.5, zr + 0.6),
    ...(big ? [pieza("cama", `${id}-cama-2`, xd + 2.85, z1 - 1.2), pieza("kibotos", `${id}-arcon-2`, xd + 2.85, z1 - 2.6), pieza("klismos", `${id}-silla`, x1 - 0.6, zr + 0.8)] : []),
    ...(o.extra ?? []),
  ];
  const edificio = casaRect({
    id,
    label: o.label,
    x0,
    x1,
    z0,
    z1,
    floor: 0.15,
    wallH: H,
    color: o.color ?? 0xd9c7a6,
    painted: true,
    fuente: o.fuente,
    door: { side: "z0", from: x0 + o.puerta - 0.8, to: x0 + o.puerta + 0.8 },
    inner,
    rooms: [
      sala("antesala", `${id}-antesala`, "Antesala del andrón", x0, xk, zr, za),
      sala("andron", `${id}-andron`, "Andrón (la sala del banquete)", x0, xk, za, z1),
      sala("cocina", `${id}-cocina`, `Cocina de ${quien}`, xk, xc, zr, z1),
      sala("bano", `${id}-bano`, "Baño", xc, xd, zb, z1),
      sala("despensa", `${id}-despensa`, "Despensa", xc, xd, zr, zb),
      sala("dormitorio", `${id}-dormitorio`, `Dormitorio de ${quien}`, xd, x1, zr, z1),
      sala("pastas", `${id}-pastas`, "Pórtico (pastas)", x0, x1, zc, zr),
    ],
    courts: [{ ...room(`${id}-patio`, `Patio de ${quien}`, x0, x1, z0, zc), tipo: "patio-casa" }],
    columns: posts,
    things,
  });
  // The ways in: through the street door, across the court, between two posts, through a room's door.
  const gate = x0 + o.puerta;
  const gapNear = (x: number) => x0 + 3 * Math.max(1, Math.min(Math.round((x - x0) / 3), posts.length - 1));
  const via = (rx: number): [number, number][] => {
    const gx = gapNear(rx);
    return [[gate, z0 - 1], [gate, z0 + 1], [gate, zc - 1.2], [gx, zc - 1.2], [gx, zc + 0.6], [rx, zc + 0.6], [rx, zr + 1]];
  };
  return {
    edificio,
    lugares(region, entrada) {
      const L = (sid: string, x: number, z: number, r: number, path: [number, number][]): Lugar => ({ id: `${id}-${sid}`, x, z, r, region, path: [...entrada, ...path] });
      return [
        L("patio", gate, (z0 + zc) / 2, 2, [[gate, z0 - 1], [gate, z0 + 1]]),
        L("pastas", gapNear(gate), zc + 0.6, 1, via(gapNear(gate)).slice(0, 5)),
        L("andron", X0 + 3.1, Zd + 1.2, 1, [...via(dAnte), [dAnte, zr + 1.4], [dAndron, zr + 1.4], [dAndron, za + 0.6]]),
        L("cocina", dCocina, (zr + z1) / 2 - 0.5, 1.5, via(dCocina)),
        L("bano", xc + 0.9, z1 - 1.9, 0.8, [...via(dCocina), [xc - 1.2, zr + 1], [xc - 1.2, z1 - 1.9], [xc + 0.9, z1 - 1.9]]),
        L("despensa", dDespensa, zr + 1.2, 0.8, via(dDespensa)),
        L("dormitorio", dDormitorio, zr + 1.4, 1, via(dDormitorio)),
      ];
    },
  };
}
