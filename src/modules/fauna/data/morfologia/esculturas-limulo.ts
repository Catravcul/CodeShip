import type { Ancla, Escultura, Esfera, P3, Pieza, Seccion, Tubo } from "../../domain/escultura";

/**
 * J1 (T132, D170; Berón 2026-12-15: «veía un cubo gigante sobre la compuerta»): EL CANGREJO HERRADURA ESCULPIDO
 * (domain/escultura.ts, B8), sobre su esqueleto de la librería (santuario2-mas.ts `LIMULUS`, el que mueven sus gestos).
 * El adulto del fondo de la fosa (el emblema, ×776: 466 m) se dibujaba con los bloques de su esqueleto: de cerca, una
 * caja enorme. Ahora tiene su forma real: el caparazón en herradura, abombado y liso, con el borde de delante ancho y
 * redondo (el prosoma), la bisagra y el abdomen más estrecho (el opistosoma), la cola en espina (el telson) y los dos
 * ojos compuestos a los lados del caparazón; las patas quedan debajo, como en el animal. Unidades: las de su esqueleto.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });

/** Lo que tiene de ancho el caparazón (su prosoma, como el bloque de su esqueleto: 0,62) y lo plano que es por debajo. */
export const ANCHO_CAPARAZON = 0.62;
const BAJO = 0.25;

function limulo(): Pieza[] {
  const P: Pieza[] = [];
  const a = ANCHO_CAPARAZON / 2;
  // The carapace, one smooth dome from the broad round front of the prosoma, through the hinge, to the narrower
  // opisthosoma; flat underneath (the legs and the book gills, hidden under it).
  P.push(
    tubo(
      "caparazon",
      "caparazon",
      [A("segmento-0", 0, 0, 0.02), A("segmento-0", 0, 0, -0.15), A("segmento-1"), A("segmento-1", 0, 0, -0.15), A("segmento-1", 0, 0, -0.3)],
      [
        S(0, 0.06, 0.012, { bajo: BAJO }),
        S(0.04, 0.2, 0.04, { bajo: BAJO }),
        S(0.12, 0.27, 0.07, { bajo: BAJO }),
        S(0.25, a, 0.09, { bajo: BAJO }),
        S(0.42, 0.28, 0.08, { bajo: BAJO }),
        S(0.5, 0.2, 0.065, { bajo: BAJO }),
        S(0.56, 0.2, 0.06, { bajo: BAJO }),
        S(0.8, 0.15, 0.045, { bajo: BAJO }),
        S(0.96, 0.07, 0.02, { bajo: BAJO }),
        S(1, 0, 0, { bajo: BAJO }),
      ],
      24,
      18,
    ),
  );
  // The keel along the middle of the prosoma, low (its median ridge).
  P.push(tubo("quilla", "caparazon", [A("segmento-0", 0, 0.075, -0.02), A("segmento-0", 0, 0.085, -0.15), A("segmento-0", 0, 0.07, -0.29)], [S(0, 0, 0), S(0.2, 0.02, 0.018), S(0.8, 0.02, 0.018), S(1, 0, 0)], 8, 8));
  // The telson: a long straight spine, three-sided in life (drawn round).
  P.push(tubo("telson", "telson", [A("telson"), A("telson", 0, 0, -0.36)], [S(0, 0.022, 0.02), S(0.5, 0.014, 0.012), S(1, 0, 0)], 10, 8));
  // The two lateral compound eyes, on the carapace's shoulders.
  for (const l of ["izq", "der"]) P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [0, 0.012, 0], [0.022, 0.012, 0.038]));
  return P;
}

export const ESCULTURA_LIMULO: Escultura = {
  id: "limulus",
  piezas: limulo(),
  materiales: {
    caparazon: { color: 0x6e5634, vientre: 0xa88c5c, rugosidad: 0.45, textura: "queratina" },
    telson: { color: 0x5c4628, rugosidad: 0.45, textura: "queratina" },
    ojo: { color: 0x15130f, rugosidad: 0.1, brillo: 0.3 },
  },
  fuentes: [
    `real: el caparazón en herradura, liso y abombado, marrón oliva, en dos piezas con bisagra (prosoma y opistosoma), con espinas en el borde del de atrás; la cola, el telson, una espina larga; dos ojos compuestos laterales; las patas, bajo el caparazón (${W("Atlantic_horseshoe_crab")})`,
    "real: Shuster, Barlow y Brockmann (eds.) 2003, The American Horseshoe Crab, Harvard University Press (anatomía externa)",
  ],
};
