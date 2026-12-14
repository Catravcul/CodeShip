import { compound, type Compound } from "@modules/trazos/data/compounds";

/**
 * SANCTUARY 3'S CHALLENGES DRAWN AS COMPOUNDS (Berón, 2026-11-25; docs/design/retos-trazos.md §Tabla): every challenge
 * of the aerial sanctuary is drawn as a real compound that stands for it, glyph by glyph, like a magic wand. Which
 * compound stands for which challenge is ours (**licencia**), each with why; the compounds and their facts are real
 * (trazos/data/compounds.ts). `match` is a chore id, or the start of one ending in «:» (the flights).
 */
export interface RetoCompound {
  readonly match: string;
  readonly compound: string;
  readonly why: string;
}

export const RETO_COMPOUNDS: readonly RetoCompound[] = [
  { match: "s3:puesto-1", compound: "celulosa", why: "La selección es papel: la solicitud, los requisitos y la carpeta ante el tribunal; el papel es celulosa" },
  { match: "s3:puesto-2", compound: "cloruro-plata", why: "Los electrodos del ECG son de plata y cloruro de plata (Ag/AgCl), los que se pegan para el electrocardiograma tumbada" },
  { match: "s3:puesto-3", compound: "fluoresceina", why: "El tinte marcador del equipo de supervivencia en el agua: la fluoresceína tiñe el mar de verde para que la vean desde el aire" },
  { match: "s3:puesto-4", compound: "oxigeno", why: "En la cámara hipobárica se prerrespira oxígeno y se aprende qué pasa sin él (hipoxia) al quitarse la máscara" },
  { match: "s3:puesto-5", compound: "glucosa", why: "En la centrífuga la sangre baja a las piernas y el cerebro se queda sin oxígeno ni glucosa, su único combustible: así llega el G-LOC" },
  { match: "s3:puesto-6", compound: "nitrogeno", why: "D119: el paseo de práctica en el agua de la nave; en la NBL se bucea con aire y con nitrox, aire con menos nitrógeno para alargar las horas bajo el agua (NASA, Neutral Buoyancy Laboratory)" },
  { match: "s3:puesto-7", compound: "agua", why: "La flotabilidad neutra es en agua: la piscina NBL de Houston, con el traje lastrado para no subir ni bajar" },
  { match: "s3:puesto-8", compound: "tetroxido", why: "El oxidante hipergólico de los motores Draco de la Dragon y del motor de descenso del LM: el N₂O₄ arde al tocar su combustible" },
  { match: "s3:puesto-9", compound: "epoxi", why: "Las vigas de Canadarm2 son de fibra de carbono en resina; el BADGE es la resina epoxi más común de esos compuestos (la del brazo no está publicada)" },
  { match: "s3:puesto-10", compound: "litio-cobalto", why: "Los Rutherford del Electron mueven sus bombas con motores eléctricos y baterías de polímero de litio; el LiCoO₂ es el cátodo típico de esas baterías (Rocket Lab no publica su química)" },
  { match: "s3:puesto-11", compound: "forsterita", why: "El olivino es el mineral más abundante de las condritas, los meteoritos más comunes que se recogen en el hielo azul" },
  { match: "s3:puesto-12", compound: "co", why: "La regla de la zanja y la tienda con el hornillo encendido: ventilar, porque el monóxido de carbono no se ve ni se huele" },
  { match: "s3:puesto-13", compound: "pet", why: "El traje es un tejido técnico; el poliéster (PET) es la fibra de base de esos tejidos (la composición del de SpaceX no está publicada)" },
  { match: "s3:lanzamiento-torre", compound: "nitrogeno", why: "La cabina que se cierra en la sala blanca y se prueba de fugas va llena de aire como el de la Tierra: un 78 % de nitrógeno" },
  { match: "s3:lanzamiento-cuenta", compound: "trietilaluminio", why: "En T−0 los Merlin se encienden con TEA-TEB: el trietilaluminio y el trietilborano arden solos al aire con el destello verde" },
  { match: "s3:lanzamiento-ascenso", compound: "co2", why: "En el ascenso el queroseno arde con el oxígeno líquido y sale sobre todo CO₂ y agua por las toberas" },
  { match: "s3:lanzamiento-acople", compound: "metano", why: "La cita es con la Starship, cuyos Raptor queman metano con oxígeno líquido" },
  { match: "s3-vuelo:", compound: "dodecano", why: "El S-92 quema Jet A, un queroseno; el dodecano es su modelo químico de una sola molécula" },
  { match: "s3-colmenas-cerana", compound: "glucosa", why: "Se mide la fuerza de la colonia por sus cuadros de cría y de miel: la miel es sobre todo glucosa y fructosa" },
  { match: "s3-transecto-mariposas", compound: "celulosa", why: "El paseo de Pollard se apunta a mano: cada apolo contada en la hoja de campo, papel de celulosa" },
  { match: "s3-trampas-escarabajos", compound: "sal", why: "Las trampas de caída llevan agua saturada de sal, que conserva a los escarabajos hasta la revisión" },
  // The campus's services in the hollow mountain (data/campus.ts CAMPUS_RETOS, montana-hueca.md).
  { match: "s3-sueno", compound: "oxigeno", why: "Para dormir bien, la habitación fresca y ventilada: aire con su oxígeno, sin CO₂ acumulado (en la ISS el CO₂ alto quita el sueño)" },
  { match: "s3-cata", compound: "agua", why: "La comida espacial se rehidrata: la bolsa se llena con el agua que dice su etiqueta" },
  { match: "s3-cuarentena", compound: "sal", why: "El suero fisiológico del médico de vuelo es agua con un 0,9 % de cloruro de sodio" },
  { match: "s3-clase-eclss", compound: "metano", why: "El reactor Sabatier del soporte vital junta CO₂ e hidrógeno y da agua y metano" },
  { match: "s3-odf", compound: "celulosa", why: "Los procedimientos del ODF se imprimen y se llevan en carpetas: papel, celulosa" },
  { match: "s3-guantera", compound: "nitrogeno", why: "La guantera de las muestras se llena de nitrógeno seco para que la roca no se oxide ni se moje" },
  { match: "s3-moscas", compound: "co2", why: "En el laboratorio de moscas se duermen con CO₂ para contarlas y pasarlas de vial" },
  { match: "s3-concentrado", compound: "glucosa", why: "El concentrado que los atrae es jarabe de azúcar y miel: azúcares como la glucosa" },
  { match: "s3-educar", compound: "glucosa", why: "Se les educa con un premio de agua azucarada, como a las abejas de von Frisch" },
  { match: "s3-colmena", compound: "glucosa", why: "La miel que se revisa en la colmena es sobre todo glucosa y fructosa" },
  { match: "s3-veggie", compound: "co2", why: "Las lechugas de Veggie toman el CO₂ del aire de la cabina para crecer" },
  { match: "s3-impresora", compound: "pet", why: "El filamento de la impresora es un poliéster (PETG, de la familia del PET)" },
  { match: "s3-reunion", compound: "celulosa", why: "En la reunión de los lunes se apuntan las tareas de la semana: papel, celulosa" },
  // D140 (T107): the reception of sanctuary 6 in the kingdom (data/recepcion-s6.ts RETOS_RECEPCION).
  { match: "s3-recepcion-captura", compound: "metano", why: "La Starship que vuelve del 6 se frena con sus Raptor, que queman metano con oxígeno líquido, hasta que los brazos de la torre la cazan" },
  { match: "s3-recepcion-integracion", compound: "tetroxido", why: "Antes de salir, la Dragon de carga se llena de hipergólicos: el N₂O₄ de sus Draco arde al tocar la monometilhidracina" },
  { match: "s3-recepcion-almacen", compound: "co2", why: "Lo frío que baja del 6 viaja en hielo seco y en congeladores: el hielo seco es CO₂ sólido a −78 °C" },
  { match: "s3-recepcion-losetas", compound: "forsterita", why: "Las losetas del escudo térmico son cerámica de silicatos; la forsterita es el silicato de magnesio de las cerámicas refractarias (la composición de las de SpaceX no está publicada)" },
  { match: "s3-recepcion-lanzar", compound: "oxigeno", why: "Una Starship llena lleva unas 3 800 t de oxígeno líquido, casi cuatro de cada cinco kilos de su propulsante" },
  // D160 (T123): the kingdom's factory (data/fabrica-reino.ts RETOS_FABRICA).
  { match: "s3-fabrica-fundir", compound: "tetrataenita", why: "El metal de los asteroides de tipo M que manda el 6 es hierro-níquel, como los meteoritos de hierro; la tetrataenita (FeNi) es su fase ordenada" },
  { match: "s3-fabrica-soldar", compound: "argon", why: "La junta del anillo se suelda bajo argón, el gas noble que la protege del aire mientras está fundida" },
  { match: "s3-fabrica-imprimir", compound: "titanio", why: "Las piezas del Rutherford se imprimen en titanio y superaleaciones, en polvo fundido por el láser (Rocket Lab)" },
  { match: "s3-fabrica-curar", compound: "epoxi", why: "El preimpregnado es fibra de carbono con resina epoxi sin curar; el autoclave la cura con presión y calor" },
  { match: "s3-fabrica-pruebas", compound: "nitrogeno", why: "La cámara de vacío térmico enfría su forro negro con nitrógeno líquido a −192 °C (Airbus, Toulouse)" },
];

/** The compound a sanctuary-3 challenge is drawn as (none for one not in the table: it keeps the sheet). */
export function compoundForChore(id: string): Compound | undefined {
  const r = RETO_COMPOUNDS.find((q) => (q.match.endsWith(":") ? id.startsWith(q.match) : id === q.match));
  return r ? compound(r.compound) : undefined;
}
