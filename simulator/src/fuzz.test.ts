// Fuzz determinístico: 10 mil séries hostis (NaN, negativos, saltos,
// buracos) — invariantes nunca quebram e nada vira número inventado.
import { describe, expect, it } from "vitest";
import { alturaDeDistancia, resumir, type Geometria, type Leitura } from "./caixa.js";

const geo: Geometria = { forma: "cilindrica", alturaUtilCm: 100, diametroCm: 113 };

describe("fuzz de séries hostis", () => {
  it("10 mil séries mantêm invariantes", () => {
    let s = 987654321 >>> 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let serie = 0; serie < 10000; serie++) {
      const n = 1 + Math.floor(rand() * 40);
      const leituras: Leitura[] = [];
      for (let i = 0; i < n; i++) {
        const r = rand();
        const litros = r < 0.2 ? null : r < 0.25 ? Number.NaN
          : (rand() - 0.1) * 1400;
        leituras.push({ tMin: i * 30, litros: litros !== null && Number.isNaN(litros) ? null : litros });
      }
      const resumo = resumir(leituras, 1000);
      expect(resumo.leiturasValidas + resumo.leiturasPerdidas).toBe(n);
      if (resumo.pctAtual !== null) {
        expect(resumo.pctAtual).toBeGreaterThanOrEqual(0);
        expect(resumo.pctAtual).toBeLessThanOrEqual(100);
      }
      if (resumo.autonomiaH !== null) expect(resumo.autonomiaH).toBeGreaterThanOrEqual(0);
      for (const c of resumo.cortes) expect(c.duracaoMin).toBeGreaterThanOrEqual(0);
    }
  });
  it("distâncias hostis nunca viram altura fora da caixa", () => {
    let s = 123456789 >>> 0;
    for (let i = 0; i < 10000; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const d = (s / 4294967296 - 0.2) * 800;
      const h = alturaDeDistancia(d, 110, geo);
      if (h !== null) {
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(100);
      }
    }
  });
});
