import { describe, expect, it } from "vitest";
import {
  AlertaTracker, CorteTracker, alertMessage, alturaDeDistancia,
  autonomiaHoras, capacidadeLitros, classificar, consumoLitrosPorHora,
  estadoLabel, filtrarDistancias, formatarAutonomia, formatarLitros,
  litrosPorAltura, mediana, percentual, relatorioCsv, relatorioJson,
  relatorioTexto, resumir, type Geometria, type Leitura,
} from "./caixa.js";

const cil: Geometria = { forma: "cilindrica", alturaUtilCm: 100, diametroCm: 113 };
const ret: Geometria = { forma: "retangular", alturaUtilCm: 80, larguraCm: 100, comprimentoCm: 125 };

describe("geometria nível→litros", () => {
  it("cilíndrica de 113 cm × 100 cm ≈ 1003 L", () => {
    expect(capacidadeLitros(cil)).toBeCloseTo(1002.9, 0);
    expect(litrosPorAltura(50, cil)).toBeCloseTo(capacidadeLitros(cil) / 2, 6);
  });
  it("retangular 100×125×80 = 1000 L exatos", () => {
    expect(capacidadeLitros(ret)).toBe(1000);
    expect(litrosPorAltura(80, ret)).toBe(1000);
    expect(litrosPorAltura(0, ret)).toBe(0);
  });
  it("altura fora da caixa é limitada, nunca negativa nem acima", () => {
    expect(litrosPorAltura(-10, ret)).toBe(0);
    expect(litrosPorAltura(999, ret)).toBe(1000);
  });
  it("geometria inválida lança", () => {
    expect(() => capacidadeLitros({ forma: "cilindrica", alturaUtilCm: 0, diametroCm: 10 })).toThrow();
    expect(() => capacidadeLitros({ forma: "cilindrica", alturaUtilCm: 10 })).toThrow();
    expect(() => capacidadeLitros({ forma: "retangular", alturaUtilCm: 10, larguraCm: -1, comprimentoCm: 10 })).toThrow();
    expect(() => litrosPorAltura(Number.NaN, ret)).toThrow();
  });
});

describe("distância→altura (eco perdido, zona morta, ruído)", () => {
  it("converte distância válida", () => {
    expect(alturaDeDistancia(60, 110, cil)).toBe(50);
    expect(alturaDeDistancia(20, 110, cil)).toBe(90);
  });
  it("eco perdido e inválidos viram null, nunca número", () => {
    expect(alturaDeDistancia(null, 110, cil)).toBeNull();
    expect(alturaDeDistancia(Number.NaN, 110, cil)).toBeNull();
    expect(alturaDeDistancia(10, 110, cil)).toBeNull(); // zona morta
    expect(alturaDeDistancia(500, 110, cil)).toBeNull(); // além do alcance
    expect(alturaDeDistancia(120, 110, cil)).toBeNull(); // além do fundo
    expect(() => alturaDeDistancia(60, 0, cil)).toThrow();
  });
  it("mediana ignora perdidos e rajada vazia é null", () => {
    expect(mediana([null, 10, 12, 11])).toBe(11);
    expect(mediana([10, 12])).toBe(11);
    expect(mediana([null, null])).toBeNull();
    expect(mediana([])).toBeNull();
  });
  it("filtro descarta outlier de respingo", () => {
    // alturas: 50,51,49,90(respingo),null → mediana dos dentro ≈ 50
    expect(filtrarDistancias([60, 59, 61, 20, null], 110, cil)).toBe(50);
    expect(filtrarDistancias([null, null], 110, cil)).toBeNull();
  });
});

describe("classificação e histerese", () => {
  it("limiares inclusivos: 30 baixo, 15 crítico", () => {
    expect(classificar(31)).toBe("normal");
    expect(classificar(30)).toBe("baixo");
    expect(classificar(16)).toBe("baixo");
    expect(classificar(15)).toBe("critico");
    expect(classificar(null)).toBe("sem-sensor");
    expect(classificar(Number.NaN)).toBe("sem-sensor");
    expect(estadoLabel("critico")).toContain("Crítico");
    expect(estadoLabel("normal")).toContain("tranquilo");
    expect(estadoLabel("baixo")).toContain("baixo");
    expect(estadoLabel("sem-sensor")).toContain("Sem leitura");
  });
  it("histerese não oscila na fronteira", () => {
    const t = new AlertaTracker();
    expect(t.update(80)).toBe("nenhum");
    expect(t.update(30)).toBe("entrou-baixo");
    expect(t.update(33)).toBe("nenhum"); // ainda baixo (sai a 35)
    expect(t.estado).toBe("baixo");
    expect(t.update(35)).toBe("voltou-normal");
    expect(t.update(14)).toBe("entrou-critico");
    expect(t.update(18)).toBe("nenhum"); // crítico até 20
    expect(t.update(21)).toBe("entrou-baixo");
    expect(t.update(90)).toBe("voltou-normal");
  });
  it("sem sensor preserva estado e anuncia volta", () => {
    const t = new AlertaTracker();
    t.update(20);
    expect(t.update(null)).toBe("sem-sensor");
    expect(t.update(null)).toBe("nenhum");
    expect(t.update(22)).toBe("sensor-voltou");
    expect(t.estado).toBe("baixo");
    expect(t.update(null)).toBe("sem-sensor");
    expect(t.update(10)).toBe("entrou-critico");
  });
});

describe("consumo e autonomia", () => {
  const serie = (vals: Array<number | null>, passo = 60): Leitura[] =>
    vals.map((litros, i) => ({ tMin: i * passo, litros }));
  it("estima consumo só das quedas, recarga ignorada", () => {
    // cai 100 L em 2 h, recarrega, cai 50 em 1 h → 150 L / 3 h = 50 L/h
    expect(consumoLitrosPorHora(serie([900, 850, 800, 950, 900]))).toBeCloseTo(50, 6);
  });
  it("buraco de sensor não vira consumo", () => {
    expect(consumoLitrosPorHora(serie([900, null, 100]))).toBeNull();
    expect(consumoLitrosPorHora(serie([900, 900, 900]))).toBeNull();
    expect(consumoLitrosPorHora(serie([900]))).toBeNull();
  });
  it("autonomia e formatação pt-BR", () => {
    expect(autonomiaHoras(500, 25)).toBe(20);
    expect(autonomiaHoras(500, null)).toBeNull();
    expect(autonomiaHoras(500, 0)).toBeNull();
    expect(autonomiaHoras(-1, 25)).toBeNull();
    expect(formatarAutonomia(null)).toContain("sem estimativa");
    expect(formatarAutonomia(0.5)).toBe("30 min");
    expect(formatarAutonomia(20)).toBe("20,0 h");
    expect(formatarAutonomia(72)).toBe("3,0 dias");
    expect(formatarLitros(1000)).toBe("1.000 L");
    expect(percentual(250, 1000)).toBe(25);
    expect(percentual(2000, 1000)).toBe(100);
    expect(() => percentual(1, 0)).toThrow();
  });
});

describe("registro de cortes e nível travado", () => {
  it("corte inferido abre sem recarga e fecha na recarga", () => {
    const t = new CorteTracker(1000);
    // 0..180 min caindo sem recarga (abaixo de 90% desde o início)
    for (let i = 0; i <= 6; i++) t.update({ tMin: i * 30, litros: 800 - i * 20 });
    expect(t.todos()).toHaveLength(1);
    expect(t.todos()[0]?.fimMin).toBeNull();
    t.update({ tMin: 210, litros: 950 }); // recarga fecha
    expect(t.todos()[0]?.fimMin).toBe(210);
    expect(t.todos()[0]?.menorPct).toBeCloseTo(68, 0);
  });
  it("caixa cheia sem recarga não é corte", () => {
    const t = new CorteTracker(1000);
    for (let i = 0; i <= 10; i++) t.update({ tMin: i * 30, litros: 960 });
    expect(t.todos()).toHaveLength(0);
  });
  it("nível idêntico por mais de 6 h marca travado", () => {
    const t = new CorteTracker(1000);
    for (let i = 0; i <= 14; i++) t.update({ tMin: i * 30, litros: 500 });
    expect(t.nivelTravado).toBe(true);
    t.update({ tMin: 450, litros: 480 });
    expect(t.nivelTravado).toBe(false);
    expect(() => new CorteTracker(0)).toThrow();
    t.update({ tMin: 480, litros: null }); // ignorado, sem quebrar
  });
});

describe("resumo e relatórios", () => {
  it("resume série com buracos e exporta txt/csv/json", () => {
    const leituras: Leitura[] = [
      { tMin: 0, litros: 900 }, { tMin: 60, litros: 850 },
      { tMin: 120, litros: null }, { tMin: 180, litros: 750 },
      { tMin: 240, litros: 700 },
    ];
    const r = resumir(leituras, 1000);
    expect(r.litrosAtuais).toBe(700);
    expect(r.pctAtual).toBe(70);
    expect(r.leiturasPerdidas).toBe(1);
    expect(r.consumoLh).not.toBeNull();
    expect(alertMessage(r, "Casa da praia")).toContain("Casa da praia");
    expect(relatorioTexto(r, "Casa da praia")).toContain("Autonomia projetada");
    expect(relatorioCsv(leituras, 1000)).toContain("120,,");
    expect(JSON.parse(relatorioJson(r, ""))).toMatchObject({ caixa: "Caixa d'água" });
  });
  it("série vazia/sem leitura não inventa nível", () => {
    const r = resumir([{ tMin: 0, litros: null }], 1000);
    expect(r.estado).toBe("sem-sensor");
    expect(r.autonomiaH).toBeNull();
    expect(alertMessage(r, "")).toContain("sem leitura");
    expect(relatorioTexto(r, "")).toContain("Nenhum corte");
  });
  it("alerta crítico e baixo têm texto próprio", () => {
    const crit = resumir([{ tMin: 0, litros: 200 }, { tMin: 60, litros: 100 }], 1000);
    expect(alertMessage(crit, "Caixa")).toContain("Crítico");
    const baixo = resumir([{ tMin: 0, litros: 400 }, { tMin: 60, litros: 250 }], 1000);
    expect(alertMessage(baixo, "Caixa")).toContain("Nível baixo");
  });
});
