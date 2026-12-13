/**
 * The hydraulics of sanctuary 3 (T92, D117, docs/design/molinos-arbol.md §Hidráulica): the rules of a Pelton wheel and of
 * pumped storage, without a scene. Water: 1 000 kg/m³; g = 9,81 m/s².
 */
const RHO = 1000;
const G = 9.81;

/** A Pelton's power, kW: ρ g Q H η (Q in m³/s, H the net head in m). */
export const peltonKW = (q: number, h: number, eta: number): number => (RHO * G * q * h * eta) / 1000;

/** The flow a power asks for at head `h`, m³/s. */
export const caudalPara = (kW: number, h: number, eta: number): number => (kW * 1000) / (RHO * G * h * eta);

/** The speed of the jet out of the nozzle (Torricelli: all the head made speed), m/s. */
export const chorroMs = (h: number): number => Math.sqrt(2 * G * h);

/** What one cubic metre lifted `h` m keeps, kWh (as stored, times the round's `eta` when it comes back). */
export const kWhPorM3 = (h: number, eta: number): number => (RHO * G * h * eta) / 3.6e6;

/** How many hours `vol` m³ held at head `h` keep a demand of `kW`. */
export const horasDeReserva = (vol: number, h: number, eta: number, kW: number): number => (vol * kWhPorM3(h, eta)) / kW;
