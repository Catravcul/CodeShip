/**
 * EN QUÉ ESCENARIOS SE PUEDE RETAR A TODA SU FAUNA (levels/data/escenarios.ts ids; reglas.md §6.7). Uno nuevo no pasa
 * `application/fauna.test.ts` sin su fila: cómo se reta, su adaptación (también en reglas.md §6.7) o lo que le falta.
 */
const PROPIA = "src/duelos-fauna.ts, desde la página del escenario (`EscenaPropia.retar`)";
export const RETAR_EN: Readonly<Record<string, { readonly como: string } | { readonly adaptacion: string } | { readonly falta: string }>> = {
  "polo-dragon": { como: `${PROPIA}; los seis poderosos, en su orden (src/s1-poderosos.ts)` },
  "terreno-polar": { como: PROPIA },
  sabana: { como: PROPIA },
  selva: { como: PROPIA },
  "earth-medium": { como: PROPIA },
  nubes: { como: PROPIA },
  oasis: { como: PROPIA },
  nave: { como: "src/aerial-sanctuary.ts: los abisales, nadando" },
  fondo: { como: "src/fondo-hadal.ts: los que nadan y andan, a nado; los cinco del bosque, fijos a la roca, ni se mueven ni atacan: no se retan (reglas.md §6.7)" },
  reino: { adaptacion: "no tiene fauna suelta; sus 17 insectos, en sus puestos (aerial-sanctuary/data/duelos-insectos.ts)" },
  isla: { como: "src/aerial-sanctuary.ts: los de Galápagos" },
  ring: { adaptacion: "un edificio en la ciudad, sin fauna silvestre: los perros y los gatos de la acogida se cuidan, no se retan" },
  planta: { adaptacion: "una instalación por dentro, sin fauna" },
  espacio: { adaptacion: "sin fauna; los asteroides tienen su duelo mental" },
  fotosfera: { adaptacion: "el plasma no tiene fauna" },
};
/** Whether all its fauna can be challenged, or it has its adaptation. */
export const conRetos = (escenario: string): boolean => {
  const e = RETAR_EN[escenario];
  return !!e && !("falta" in e);
};
