import { describe, expect, it, vi } from "vitest";
vi.mock("./portada.css", () => ({}));
vi.mock("./marco.css", () => ({}));
import { faltaSala } from "./guerras";

describe("Guerras: cuándo se puede crear la sala", () => {
  const b = (tipo: "humano" | "ia", escenario = "sabana") => ({ nombre: "x", tipo, escenario });
  it("una persona contra la IA, con santuarios que ya tienen su versión de guerra", () => {
    expect(faltaSala([b("humano"), b("ia", "polo-dragon")])).toBeUndefined();
    expect(faltaSala([b("humano"), b("ia", "selva")])).toMatch(/versión de guerra/);
    expect(faltaSala([b("humano"), b("humano")])).toMatch(/un humano/);
    expect(faltaSala([b("ia"), b("ia")])).toMatch(/«Humano»/);
  });
});
