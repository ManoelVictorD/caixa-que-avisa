// ESP-14 (2026-12-25): tabela de decisao da classificacao do nivel da
// caixa. Condicoes: leitura ausente ou nao finita, percentual ate 15,
// de 16 a 30, acima de 30. Colunas viaveis: 4, com fronteiras 15, 30
// e logo acima de cada limiar. Todas exercidas. Cobertura: 4 de 4.
import { describe, expect, it } from "vitest";
import { classificar } from "./caixa.js";

describe("tabela de decisao: classificar", () => {
  const colunas: Array<[number | null, string]> = [
    [null, "sem-sensor"], [Number.NaN, "sem-sensor"],
    [0, "critico"], [15, "critico"],
    [15.1, "baixo"], [30, "baixo"],
    [30.1, "normal"], [100, "normal"],
  ];
  for (const [pct, esperado] of colunas) {
    it(`${String(pct)} por cento da ${esperado}`, () => {
      expect(classificar(pct)).toBe(esperado);
    });
  }
});
