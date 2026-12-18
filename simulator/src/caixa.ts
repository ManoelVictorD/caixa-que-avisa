// caixa-que-avisa — núcleo de cálculo (mesma semântica do firmware).
//
// ESP32 + sensor ultrassônico medem a distância até a lâmina d'água;
// este núcleo transforma distância em nível, nível em litros pela
// geometria da caixa, estima o consumo médio, projeta a autonomia em
// horas e decide o alerta com histerese — para avisar ANTES de secar,
// não depois. Eco perdido, ruído e nível travado são tratados como
// dado ruim explícito, nunca como número inventado.

export const LIMIAR_BAIXO_PCT = 30;
export const LIMIAR_CRITICO_PCT = 15;
export const HISTERESE_PCT = 5;
export const ZONA_MORTA_CM = 20; // JSN-SR04T: abaixo disso o eco não é confiável
export const ALCANCE_MAX_CM = 450;
export const RECARGA_MIN_LITROS = 30;
export const CORTE_MIN_MINUTOS = 120;

export type FormaCaixa = "cilindrica" | "retangular";

export interface Geometria {
  forma: FormaCaixa;
  /** Altura útil de água (do fundo ao extravasor), em cm. */
  alturaUtilCm: number;
  /** Cilíndrica: diâmetro interno em cm. */
  diametroCm?: number;
  /** Retangular: largura e comprimento internos em cm. */
  larguraCm?: number;
  comprimentoCm?: number;
}

export interface Leitura {
  /** Minutos desde o início da série. */
  tMin: number;
  /** Litros estimados; null = eco perdido/sem leitura. */
  litros: number | null;
}

export type EstadoNivel = "normal" | "baixo" | "critico" | "sem-sensor";

export interface Corte {
  inicioMin: number;
  fimMin: number | null;
  duracaoMin: number;
  menorPct: number;
}

function finitoPositivo(v: number | undefined): v is number {
  return v !== undefined && Number.isFinite(v) && v > 0;
}

/** Área da seção horizontal da caixa, em cm². Lança em geometria inválida. */
export function areaCm2(g: Geometria): number {
  if (!finitoPositivo(g.alturaUtilCm)) throw new Error("altura útil inválida");
  if (g.forma === "cilindrica") {
    if (!finitoPositivo(g.diametroCm)) throw new Error("diâmetro inválido");
    const r = g.diametroCm / 2;
    return Math.PI * r * r;
  }
  if (!finitoPositivo(g.larguraCm) || !finitoPositivo(g.comprimentoCm)) {
    throw new Error("largura/comprimento inválidos");
  }
  return g.larguraCm * g.comprimentoCm;
}

/** Capacidade útil total em litros (1 L = 1000 cm³). */
export function capacidadeLitros(g: Geometria): number {
  return (areaCm2(g) * g.alturaUtilCm) / 1000;
}

/** Litros para uma altura de água, limitada à caixa (0..capacidade). */
export function litrosPorAltura(alturaAguaCm: number, g: Geometria): number {
  if (!Number.isFinite(alturaAguaCm)) throw new Error("altura inválida");
  const h = Math.min(Math.max(alturaAguaCm, 0), g.alturaUtilCm);
  return (areaCm2(g) * h) / 1000;
}

/**
 * Distância sensor→lâmina (cm) vira altura de água (cm).
 * `alturaSensorCm` é a distância do sensor ao fundo da caixa.
 * Devolve null para eco perdido/inválido: NaN, zona morta, além do
 * alcance ou distância maior que a altura do sensor (eco do fundo
 * fora da caixa / tampa aberta) — nunca inventa nível.
 */
export function alturaDeDistancia(
  distanciaCm: number | null,
  alturaSensorCm: number,
  g: Geometria,
): number | null {
  if (distanciaCm === null || !Number.isFinite(distanciaCm)) return null;
  if (!finitoPositivo(alturaSensorCm)) throw new Error("altura do sensor inválida");
  if (distanciaCm < ZONA_MORTA_CM || distanciaCm > ALCANCE_MAX_CM) return null;
  if (distanciaCm > alturaSensorCm) return null;
  const altura = alturaSensorCm - distanciaCm;
  return Math.min(Math.max(altura, 0), g.alturaUtilCm);
}

/** Mediana das amostras válidas; null se nenhuma válida (eco perdido). */
export function mediana(amostras: ReadonlyArray<number | null>): number | null {
  const validas = amostras
    .filter((v): v is number => v !== null && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (validas.length === 0) return null;
  const meio = Math.floor(validas.length / 2);
  return validas.length % 2 === 1
    ? (validas[meio] as number)
    : ((validas[meio - 1] as number) + (validas[meio] as number)) / 2;
}

/**
 * Filtra uma rajada de distâncias: descarta ecos inválidos e outliers
 * longe da mediana (ruído de respingo/condensação) e devolve a mediana
 * dos restantes. null = rajada inteira perdida.
 */
export function filtrarDistancias(
  amostras: ReadonlyArray<number | null>,
  alturaSensorCm: number,
  g: Geometria,
  toleranciaCm = 8,
): number | null {
  const alturas = amostras.map((d) => alturaDeDistancia(d, alturaSensorCm, g));
  const med = mediana(alturas);
  if (med === null) return null;
  const dentro = alturas.filter(
    (v): v is number => v !== null && Math.abs(v - med) <= toleranciaCm,
  );
  return mediana(dentro);
}

export function percentual(litros: number, capacidade: number): number {
  if (!finitoPositivo(capacidade) || !Number.isFinite(litros)) {
    throw new Error("percentual inválido");
  }
  return Math.min(100, Math.max(0, (litros / capacidade) * 100));
}

export function classificar(pct: number | null): EstadoNivel {
  if (pct === null || !Number.isFinite(pct)) return "sem-sensor";
  if (pct <= LIMIAR_CRITICO_PCT) return "critico";
  if (pct <= LIMIAR_BAIXO_PCT) return "baixo";
  return "normal";
}

export function estadoLabel(estado: EstadoNivel): string {
  switch (estado) {
    case "normal": return "Nível tranquilo";
    case "baixo": return "Nível baixo — economize";
    case "critico": return "Crítico — vai secar";
    case "sem-sensor": return "Sem leitura do sensor";
  }
}

/**
 * Consumo médio em L/h a partir da série: soma só as quedas entre
 * leituras válidas vizinhas (subida = recarga da rede, ignorada;
 * buraco de sensor quebra o trecho, nunca vira consumo inventado).
 * Devolve null sem trecho válido suficiente.
 */
export function consumoLitrosPorHora(leituras: ReadonlyArray<Leitura>): number | null {
  let queda = 0;
  let minutos = 0;
  for (let i = 1; i < leituras.length; i++) {
    const a = leituras[i - 1] as Leitura;
    const b = leituras[i] as Leitura;
    if (a.litros === null || b.litros === null) continue;
    const dt = b.tMin - a.tMin;
    if (!Number.isFinite(dt) || dt <= 0 || dt > 360) continue;
    if (b.litros < a.litros) {
      queda += a.litros - b.litros;
      minutos += dt;
    }
  }
  if (minutos < 60 || queda <= 0) return null;
  return queda / (minutos / 60);
}

/** Autonomia projetada em horas; null sem consumo estimável. */
export function autonomiaHoras(litros: number, consumoLh: number | null): number | null {
  if (consumoLh === null || !Number.isFinite(consumoLh) || consumoLh <= 0) return null;
  if (!Number.isFinite(litros) || litros < 0) return null;
  return litros / consumoLh;
}

export function formatarAutonomia(horas: number | null): string {
  if (horas === null || !Number.isFinite(horas)) return "sem estimativa ainda";
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  if (horas < 48) return `${horas.toFixed(1).replace(".", ",")} h`;
  return `${(horas / 24).toFixed(1).replace(".", ",")} dias`;
}

export function formatarLitros(litros: number): string {
  return `${Math.round(litros).toLocaleString("pt-BR")} L`;
}

export type EventoAlerta =
  | "nenhum" | "entrou-baixo" | "entrou-critico" | "voltou-normal"
  | "sem-sensor" | "sensor-voltou";

/**
 * Alerta com histerese: entra em baixo a ≤30% e só sai a ≥35%;
 * crítico a ≤15% e só sai a ≥20% — o buzzer não oscila na fronteira
 * quando a lâmina balança. Sem sensor não apaga o estado anterior:
 * ao voltar, continua de onde estava.
 */
export class AlertaTracker {
  estado: EstadoNivel = "normal";
  private semSensor = false;

  update(pct: number | null): EventoAlerta {
    if (pct === null || !Number.isFinite(pct)) {
      if (this.semSensor) return "nenhum";
      this.semSensor = true;
      return "sem-sensor";
    }
    const voltou = this.semSensor;
    this.semSensor = false;
    const anterior = this.estado;
    if (this.estado === "critico") {
      if (pct >= LIMIAR_BAIXO_PCT + HISTERESE_PCT) this.estado = "normal";
      else if (pct >= LIMIAR_CRITICO_PCT + HISTERESE_PCT) this.estado = "baixo";
    } else if (this.estado === "baixo") {
      if (pct <= LIMIAR_CRITICO_PCT) this.estado = "critico";
      else if (pct >= LIMIAR_BAIXO_PCT + HISTERESE_PCT) this.estado = "normal";
    } else {
      this.estado = classificar(pct);
    }
    if (voltou && this.estado === anterior) return "sensor-voltou";
    if (this.estado === anterior) return voltou ? "sensor-voltou" : "nenhum";
    if (this.estado === "critico") return "entrou-critico";
    if (this.estado === "baixo") return "entrou-baixo";
    return "voltou-normal";
  }
}

/**
 * Registro de cortes da rede (inferido, rotulado como inferido):
 * corte = período ≥2 h sem recarga (subida ≥30 L) com a caixa abaixo
 * de 90% — a rede parou de encher. Termina na recarga. Nível travado
 * (sensor preso) não vira corte eterno: leitura idêntica por >6 h é
 * marcada como suspeita em `nivelTravado`.
 */
export class CorteTracker {
  cortes: Corte[] = [];
  private ultimaRecargaMin: number | null = null;
  private ultimoLitros: number | null = null;
  private corteAberto: Corte | null = null;
  private mesmoValorDesdeMin: number | null = null;
  nivelTravado = false;

  constructor(private capacidade: number) {
    if (!finitoPositivo(capacidade)) throw new Error("capacidade inválida");
  }

  update(leitura: Leitura): void {
    const { tMin, litros } = leitura;
    if (litros === null || !Number.isFinite(litros)) return;
    const pct = percentual(litros, this.capacidade);
    if (this.ultimaRecargaMin === null) this.ultimaRecargaMin = tMin;
    if (this.ultimoLitros !== null && litros - this.ultimoLitros >= RECARGA_MIN_LITROS) {
      this.ultimaRecargaMin = tMin;
      if (this.corteAberto) {
        this.corteAberto.fimMin = tMin;
        this.corteAberto.duracaoMin = tMin - this.corteAberto.inicioMin;
        this.cortes.push(this.corteAberto);
        this.corteAberto = null;
      }
    }
    if (this.ultimoLitros !== null && Math.abs(litros - this.ultimoLitros) < 0.5) {
      if (this.mesmoValorDesdeMin === null) this.mesmoValorDesdeMin = tMin;
      this.nivelTravado = tMin - this.mesmoValorDesdeMin >= 360;
    } else {
      this.mesmoValorDesdeMin = null;
      this.nivelTravado = false;
    }
    if (!this.corteAberto && pct < 90 &&
        tMin - (this.ultimaRecargaMin as number) >= CORTE_MIN_MINUTOS) {
      this.corteAberto = {
        inicioMin: this.ultimaRecargaMin as number,
        fimMin: null,
        duracaoMin: tMin - (this.ultimaRecargaMin as number),
        menorPct: pct,
      };
    }
    if (this.corteAberto) {
      this.corteAberto.duracaoMin = tMin - this.corteAberto.inicioMin;
      this.corteAberto.menorPct = Math.min(this.corteAberto.menorPct, pct);
    }
    this.ultimoLitros = litros;
  }

  /** Cortes fechados + o aberto (se houver), em ordem. */
  todos(): Corte[] {
    return this.corteAberto ? [...this.cortes, this.corteAberto] : [...this.cortes];
  }
}

export interface Resumo {
  capacidade: number;
  litrosAtuais: number | null;
  pctAtual: number | null;
  estado: EstadoNivel;
  consumoLh: number | null;
  autonomiaH: number | null;
  cortes: Corte[];
  leiturasValidas: number;
  leiturasPerdidas: number;
  nivelTravado: boolean;
}

export function resumir(leituras: ReadonlyArray<Leitura>, capacidade: number): Resumo {
  const tracker = new CorteTracker(capacidade);
  const alerta = new AlertaTracker();
  let validas = 0;
  let perdidas = 0;
  let ultima: number | null = null;
  for (const l of leituras) {
    tracker.update(l);
    if (l.litros === null) {
      perdidas++;
      alerta.update(null);
    } else {
      validas++;
      ultima = l.litros;
      alerta.update(percentual(l.litros, capacidade));
    }
  }
  const pct = ultima === null ? null : percentual(ultima, capacidade);
  const consumo = consumoLitrosPorHora(leituras);
  return {
    capacidade,
    litrosAtuais: ultima,
    pctAtual: pct,
    estado: ultima === null ? "sem-sensor" : alerta.estado,
    consumoLh: consumo,
    autonomiaH: ultima === null ? null : autonomiaHoras(ultima, consumo),
    cortes: tracker.todos(),
    leiturasValidas: validas,
    leiturasPerdidas: perdidas,
    nivelTravado: tracker.nivelTravado,
  };
}

export function alertMessage(resumo: Resumo, caixaNome: string): string {
  const nome = caixaNome.trim() || "Caixa d'água";
  if (resumo.litrosAtuais === null || resumo.pctAtual === null) {
    return `Caixa que Avisa: sem leitura do sensor em ${nome}. Confira sensor e energia.`;
  }
  const base = `Caixa que Avisa: ${nome} com ${formatarLitros(resumo.litrosAtuais)} ` +
    `(${Math.round(resumo.pctAtual)}%), autonomia estimada de ` +
    `${formatarAutonomia(resumo.autonomiaH)}.`;
  if (resumo.estado === "critico") return `${base} Crítico: economize agora e confira a rede.`;
  if (resumo.estado === "baixo") return `${base} Nível baixo: reduza o consumo.`;
  return base;
}

export function relatorioTexto(resumo: Resumo, caixaNome: string): string {
  const linhas = [
    `CAIXA QUE AVISA — relatório de ${caixaNome.trim() || "Caixa d'água"}`,
    `Capacidade útil: ${formatarLitros(resumo.capacidade)}`,
    resumo.litrosAtuais === null
      ? "Nível atual: sem leitura do sensor"
      : `Nível atual: ${formatarLitros(resumo.litrosAtuais)} (${Math.round(resumo.pctAtual as number)}%) — ${estadoLabel(resumo.estado)}`,
    `Consumo médio estimado: ${resumo.consumoLh === null ? "sem estimativa" : `${resumo.consumoLh.toFixed(1).replace(".", ",")} L/h`}`,
    `Autonomia projetada: ${formatarAutonomia(resumo.autonomiaH)}`,
    `Leituras válidas: ${resumo.leiturasValidas} · ecos perdidos: ${resumo.leiturasPerdidas}`,
    resumo.nivelTravado ? "ATENÇÃO: nível travado há mais de 6 h — confira o sensor." : "Sensor: sem sinal de travamento.",
    "",
    `Cortes da rede inferidos (${resumo.cortes.length}):`,
  ];
  if (resumo.cortes.length === 0) linhas.push("Nenhum corte inferido no período.");
  for (const c of resumo.cortes) {
    linhas.push(
      `- início +${c.inicioMin} min, ${c.fimMin === null ? "ainda aberto" : `fim +${c.fimMin} min`}, ` +
      `duração ${formatarAutonomia(c.duracaoMin / 60)}, menor nível ${Math.round(c.menorPct)}%`,
    );
  }
  linhas.push("", "Estimativa de sensor de baixo custo; confira com a régua na calibração.");
  return linhas.join("\n");
}

export function relatorioCsv(leituras: ReadonlyArray<Leitura>, capacidade: number): string {
  const linhas = ["t_min,litros,percentual"];
  for (const l of leituras) {
    linhas.push(l.litros === null
      ? `${l.tMin},,`
      : `${l.tMin},${l.litros.toFixed(1)},${percentual(l.litros, capacidade).toFixed(1)}`);
  }
  return linhas.join("\n");
}

export function relatorioJson(resumo: Resumo, caixaNome: string): string {
  return JSON.stringify({ caixa: caixaNome.trim() || "Caixa d'água", ...resumo }, null, 2);
}
