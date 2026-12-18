// Cenários determinísticos do simulador (sem hardware): séries de
// 48 h a cada 30 min. Determinístico = mesma série sempre (regressão
// visual e testes estáveis); ruído por LCG com semente fixa.
import type { Leitura } from "./caixa.js";

export type ScenarioId =
  | "normal" | "corte-verao" | "casa-cheia" | "sensor-falhando" | "caixa-pequena";

export interface Scenario {
  id: ScenarioId;
  rotulo: string;
  descricao: string;
  capacidade: number;
}

export const SCENARIOS: Scenario[] = [
  { id: "normal", rotulo: "Rede normal", capacidade: 1000,
    descricao: "A rede enche todo dia; o nível oscila entre 65% e 95%." },
  { id: "corte-verao", rotulo: "Corte no verão", capacidade: 1000,
    descricao: "Interrupção de 36 h em onda de calor: a autonomia decide." },
  { id: "casa-cheia", rotulo: "Casa cheia", capacidade: 1000,
    descricao: "Visitas no feriado: consumo dobra e a caixa cai rápido." },
  { id: "sensor-falhando", rotulo: "Sensor falhando", capacidade: 1000,
    descricao: "Ecos perdidos e ruído de condensação na tampa." },
  { id: "caixa-pequena", rotulo: "Caixa de 500 L", capacidade: 500,
    descricao: "Caixa pequena para quatro pessoas, corte de um dia." },
];

function ruido(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  };
}

/** Gera a série do cenário. `consumoDia` = L/dia da casa (ajustável). */
export function generateScenario(id: ScenarioId, consumoDia = 600): Leitura[] {
  const cenario = SCENARIOS.find((s) => s.id === id) as Scenario;
  const cap = cenario.capacidade;
  const rand = ruido(20261218 + id.length * 977);
  const leituras: Leitura[] = [];
  let litros = cap * 0.92;
  const passoMin = 30;
  const passos = 97; // 48 h
  for (let i = 0; i < passos; i++) {
    const tMin = i * passoMin;
    const hora = (tMin / 60) % 24;
    const fatorHora = hora >= 6 && hora < 9 ? 2.2 : hora >= 18 && hora < 22 ? 1.8
      : hora >= 0 && hora < 5 ? 0.25 : 1;
    let consumo = (consumoDia / 48) * fatorHora;
    if (id === "casa-cheia") consumo *= 2.1;
    if (id === "caixa-pequena") consumo *= 1.15;
    const emCorte =
      (id === "corte-verao" && tMin >= 360 && tMin < 360 + 36 * 60) ||
      (id === "caixa-pequena" && tMin >= 300 && tMin < 300 + 24 * 60);
    let recarga = 0;
    if (!emCorte && litros < cap * 0.95) recarga = Math.min(cap * 0.95 - litros, cap * 0.06);
    litros = Math.min(cap, Math.max(0, litros - consumo + recarga));
    let registrado: number | null = litros + rand() * cap * 0.008;
    if (id === "sensor-falhando") {
      if (i % 7 === 3 || (i >= 40 && i < 48)) registrado = null;
      else if (i % 11 === 5) registrado = litros + cap * 0.12;
    }
    leituras.push({
      tMin,
      litros: registrado === null ? null
        : Math.min(cap, Math.max(0, registrado)),
    });
  }
  return leituras;
}
