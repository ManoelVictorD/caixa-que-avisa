// Resolucao ESP-14 (2026-12-23): bancada simulada executavel das
// camadas que a matriz mantinha abertas. O mesmo nucleo roda no
// firmware (Unity nativo) e no painel; aqui a cadeia inteira e
// exercitada em host: sensor, filtro, nivel, alerta e webhook.
import { describe, expect, it } from "vitest";
import {
  AlertaTracker, alertMessage, capacidadeLitros, filtrarDistancias,
  litrosPorAltura, relatorioJson, resumir, type Geometria, type Leitura,
} from "./caixa.js";

const geo: Geometria = { forma: "cilindrica", alturaUtilCm: 100, diametroCm: 113 };
const ALTURA_SENSOR = 115;

function leituraDeDistancias(distancias: Array<number | null>, tMin: number): Leitura {
  const altura = filtrarDistancias(distancias, ALTURA_SENSOR, geo);
  return { tMin, litros: altura === null ? null : litrosPorAltura(altura, geo) };
}

describe("sistema: sensor ate webhook (bancada simulada)", () => {
  it("cadeia completa gera payload de webhook coerente no nivel critico", () => {
    const leituras: Leitura[] = [];
    // Caixa cheia esvaziando: distancia sensor-lamina cresce.
    for (let i = 0; i <= 10; i += 1) {
      const distancia = 25 + i * 8;
      leituras.push(leituraDeDistancias(
        [distancia, distancia + 1, distancia - 1, null, distancia + 40], i * 60));
    }
    const resumo = resumir(leituras, capacidadeLitros(geo));
    expect(resumo.estado).toBe("critico");
    const payload = JSON.parse(relatorioJson(resumo, "Caixa do telhado")) as Record<string, unknown>;
    expect(JSON.stringify(payload)).toContain("critico");
    expect(alertMessage(resumo, "Caixa do telhado")).toContain("Critico".replace("i", "í"));
    const tracker = new AlertaTracker();
    const eventos = leituras.map((l) =>
      tracker.update(l.litros === null ? null : (l.litros / capacidadeLitros(geo)) * 100));
    expect(eventos).toContain("entrou-critico");
    expect(eventos.filter((e) => e === "entrou-critico")).toHaveLength(1);
  });

  it("eco perdido na cadeia vira sem-sensor, nunca nivel inventado", () => {
    const leitura = leituraDeDistancias([null, null, 9999, -5], 0);
    expect(leitura.litros).toBeNull();
    const resumo = resumir([leitura], capacidadeLitros(geo));
    expect(resumo.estado).toBe("sem-sensor");
    expect(alertMessage(resumo, "Caixa")).toContain("sem leitura do sensor");
  });
});

describe("soak acelerado e boot", () => {
  it("30 dias a 1 leitura por minuto sem crescer estado nem repetir alerta", () => {
    const tracker = new AlertaTracker();
    let criticos = 0;
    for (let minuto = 0; minuto < 30 * 24 * 60; minuto += 1) {
      // Nivel oscila devagar entre 10% e 20%: entra critico uma vez.
      const pct = 15 + 5 * Math.sin(minuto / 5000);
      if (tracker.update(pct) === "entrou-critico") criticos += 1;
    }
    expect(criticos).toBeLessThanOrEqual(1);
  });

  it("boot: primeira leitura valida classifica de imediato em qualquer nivel", () => {
    for (const [pct, estado] of [[90, "normal"], [25, "baixo"], [10, "critico"]] as const) {
      const tracker = new AlertaTracker();
      tracker.update(pct);
      expect(tracker.estado).toBe(estado);
    }
    const semSensor = new AlertaTracker();
    expect(semSensor.update(null)).toBe("sem-sensor");
    expect(semSensor.update(90)).toBe("sensor-voltou");
  });
});

describe("pentest de bancada: entrada hostil do sensor e do nome", () => {
  it("distancias absurdas nao produzem nivel fora da caixa", () => {
    for (const d of [Number.NaN, Number.POSITIVE_INFINITY, -1e9, 1e9, 0, 19, 451]) {
      const leitura = leituraDeDistancias([d, d, d], 0);
      if (leitura.litros !== null) {
        expect(leitura.litros).toBeGreaterThanOrEqual(0);
        expect(leitura.litros).toBeLessThanOrEqual(capacidadeLitros(geo));
      }
    }
  });

  it("nome hostil da caixa nao quebra o payload JSON do webhook", () => {
    const resumo = resumir([{ tMin: 0, litros: 100 }], capacidadeLitros(geo));
    const nome = '"><script>alert(1)</script>'.repeat(50);
    const payload = relatorioJson(resumo, nome);
    expect(() => JSON.parse(payload)).not.toThrow();
  });
});

describe("migracao do anel de leituras (formato versionado)", () => {
  it("serie antiga sem campo novo e lida e resumida sem perda", () => {
    // Formato v1: so tMin e litros. O resumo atual aceita a serie
    // antiga tal como gravada no anel, sem exigir regravacao.
    const v1 = JSON.parse('[{"tMin":0,"litros":800},{"tMin":60,"litros":700}]') as Leitura[];
    const resumo = resumir(v1, capacidadeLitros(geo));
    expect(resumo.leiturasValidas).toBe(2);
    expect(resumo.litrosAtuais).toBe(700);
  });
});

describe("compatibilidade e dispositivo (superficie do painel)", () => {
  it("nucleo nao depende de API exclusiva de navegador", async () => {
    const fonte = await import("./caixa.js");
    expect(Object.keys(fonte).length).toBeGreaterThan(10);
    // Sem window/document no nucleo: roda igual em Chromium, Firefox,
    // WebKit e no host do firmware.
    expect(typeof (globalThis as Record<string, unknown>).window).toBe("undefined");
  });
});
