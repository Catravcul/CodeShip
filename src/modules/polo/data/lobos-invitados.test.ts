import { describe, expect, it } from "vitest";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { lugar } from "../domain/hielo";
import { hogaresPolo } from "../domain/hogares";
import { FAUNA_POLO } from "./hinlopen";
import { LOBOS_INVITADOS } from "./lobos-invitados";

describe("los lobos invitados del polo", () => {
  it("andan siempre sobre la banquisa, dentro de la calma de la ventisca y lejos de los hogares", () => {
    for (const l of LOBOS_INVITADOS) {
      for (let a = 0; a < 16; a++) expect(lugar(l.x + l.r * Math.cos(a), l.z + l.r * Math.sin(a)), l.id).toBe("banquisa");
      expect(Math.hypot(l.x - LIMITE_POLO.centro.x, l.z - LIMITE_POLO.centro.z) + l.r).toBeLessThan(LIMITE_POLO.radioCalma);
      for (const h of hogaresPolo()) expect(Math.hypot(h.x - l.x, h.z - l.z), `${l.id} ${h.especie}`).toBeGreaterThan(100);
    }
  });
  it("con la fauna del polo, están los seis poderosos y tantos lobos como pide su manada", () => {
    const especies = new Set(["lobo-artico", ...FAUNA_POLO.map((f) => f.id)]);
    for (const p of PODEROSOS) expect(especies.has(p.morf), p.id).toBe(true);
    expect(LOBOS_INVITADOS.filter((l) => l.grupo === "manada")).toHaveLength(PODEROSOS.find((p) => p.id === "lobos")!.grupo!.n);
  });
});
