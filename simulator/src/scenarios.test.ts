import { describe, expect, it } from "vitest";
import { resumir } from "./caixa.js";
import { SCENARIOS, generateScenario } from "./scenarios.js";

describe("cenários do simulador", () => {
  it("cinco cenários, 97 leituras de 30 min, determinísticos", () => {
    expect(SCENARIOS).toHaveLength(5);
    for (const s of SCENARIOS) {
      const a = generateScenario(s.id);
      const b = generateScenario(s.id);
      expect(a).toHaveLength(97);
      expect(a).toEqual(b);
      for (const l of a) {
        if (l.litros !== null) {
          expect(l.litros).toBeGreaterThanOrEqual(0);
          expect(l.litros).toBeLessThanOrEqual(s.capacidade);
        }
      }
    }
  });
  it("corte no verão cai abaixo do normal e registra corte", () => {
    const normal = resumir(generateScenario("normal"), 1000);
    const corte = resumir(generateScenario("corte-verao"), 1000);
    expect(corte.cortes.length).toBeGreaterThanOrEqual(1);
    expect(Math.min(...generateScenario("corte-verao").map((l) => l.litros ?? 9999)))
      .toBeLessThan(Math.min(...generateScenario("normal").map((l) => l.litros ?? 9999)));
    expect(normal.consumoLh).not.toBeNull();
  });
  it("sensor falhando tem ecos perdidos contados", () => {
    const r = resumir(generateScenario("sensor-falhando"), 1000);
    expect(r.leiturasPerdidas).toBeGreaterThan(10);
    expect(r.leiturasValidas + r.leiturasPerdidas).toBe(97);
  });
  it("caixa pequena usa 500 L e consumo maior seca mais rápido", () => {
    const pequena = generateScenario("caixa-pequena");
    expect(Math.max(...pequena.map((l) => l.litros ?? 0))).toBeLessThanOrEqual(500);
    const pouco = resumir(generateScenario("corte-verao", 300), 1000);
    const muito = resumir(generateScenario("corte-verao", 1200), 1000);
    expect((muito.litrosAtuais as number)).toBeLessThan(pouco.litrosAtuais as number);
  });
});
