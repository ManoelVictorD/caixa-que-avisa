// Caixa que Avisa — painel + simulador sem hardware.
// Medidor de nível como elemento central (identidade litoral de verão),
// mesmo núcleo do firmware (simulator/src). Zero requisições externas,
// zero innerHTML com dado do usuário (textContent/createElementNS).
if (window.top !== null && window.top !== window.self) {
  window.top.location.href = window.self.location.href;
}
import {
  LIMIAR_BAIXO_PCT, LIMIAR_CRITICO_PCT, SCENARIOS, alertMessage,
  estadoLabel, formatarAutonomia, formatarLitros, generateScenario,
  percentual, relatorioCsv, relatorioJson, relatorioTexto, resumir,
  type Leitura, type Resumo, type ScenarioId,
} from "../../simulator/src/index.js";

const appEl = document.getElementById("app");
if (!appEl) throw new Error("elemento #app ausente");
const app: HTMLElement = appEl;

let cenario: ScenarioId = "corte-verao";
let consumoDia = 600;
let nomeCaixa = "Caixa d'água de casa";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, classe?: string, texto?: string,
) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto !== undefined) n.textContent = texto;
  return n;
}
function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = el("a"); a.href = url; a.download = nome;
  document.body.append(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
const NS = "http://www.w3.org/2000/svg";
function svgEl(tag: string, attrs: Record<string, string>, pai: SVGElement) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  pai.append(n);
  return n;
}

/** Medidor: a caixa em corte, água com onda, marcas de 30% e 15%. */
function medidor(resumo: Resumo): SVGSVGElement {
  const pct = resumo.pctAtual ?? 0;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 240 300");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", resumo.pctAtual === null
    ? "Medidor da caixa: sem leitura do sensor."
    : `Medidor da caixa: ${Math.round(pct)} por cento, ` +
      `${formatarLitros(resumo.litrosAtuais as number)} de ` +
      `${formatarLitros(resumo.capacidade)}.`);
  const x0 = 35, x1 = 205, yTopo = 30, yFundo = 270;
  const yDe = (p: number) => yFundo - (p / 100) * (yFundo - yTopo);
  svgEl("rect", { x: String(x0), y: String(yTopo), width: String(x1 - x0),
    height: String(yFundo - yTopo), rx: "16", fill: "#fffaf0",
    stroke: "#07304a", "stroke-width": "4" }, svg);
  if (resumo.pctAtual !== null && pct > 0) {
    const y = yDe(pct);
    const cor = resumo.estado === "normal" ? "#0e7c9c" : "#e4572e";
    svgEl("path", {
      d: `M${x0 + 4},${y} q21,-9 42,0 t42,0 t42,0 t38,0 ` +
         `L${x1 - 4},${yFundo - 4} L${x0 + 4},${yFundo - 4} Z`,
      fill: cor, opacity: "0.85",
    }, svg);
  }
  for (const [p, rotulo] of [[LIMIAR_BAIXO_PCT, "30% baixo"],
                             [LIMIAR_CRITICO_PCT, "15% crítico"]] as const) {
    svgEl("line", { x1: String(x0 - 8), x2: String(x1 + 8),
      y1: String(yDe(p)), y2: String(yDe(p)), stroke: "#b53a16",
      "stroke-dasharray": "6 4", "stroke-width": "2" }, svg);
    const t = svgEl("text", { x: String(x1 + 12), y: String(yDe(p) + 4),
      "font-size": "11", fill: "#b53a16", "font-weight": "700" }, svg);
    t.textContent = rotulo.split(" ")[0] as string;
  }
  const grande = svgEl("text", { x: "120", y: "160", "text-anchor": "middle",
    "font-size": "44", "font-weight": "800", fill: "#07304a" }, svg);
  grande.textContent = resumo.pctAtual === null ? "-" : `${Math.round(pct)}%`;
  const tampa = svgEl("text", { x: "120", y: "20", "text-anchor": "middle",
    "font-size": "12", fill: "#33566b" }, svg);
  tampa.textContent = "sensor na tampa ↓";
  return svg;
}

/** Gráfico de nível em 48 h, com limiares e buracos de sensor. */
function grafico(leituras: Leitura[], capacidade: number): SVGSVGElement {
  const W = 720, H = 280, P = 40;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "grafico");
  svg.setAttribute("role", "img");
  const pcts = leituras.map((l) =>
    l.litros === null ? null : percentual(l.litros, capacidade));
  const validos = pcts.filter((p): p is number => p !== null);
  svg.setAttribute("aria-label",
    `Gráfico do nível em 48 horas: mínimo ${Math.round(Math.min(...validos))} ` +
    `por cento, máximo ${Math.round(Math.max(...validos))} por cento; ` +
    `limiares de baixo em 30 e crítico em 15 por cento.`);
  const x = (i: number) => P + (i / (leituras.length - 1)) * (W - 2 * P);
  const y = (p: number) => H - P - (p / 100) * (H - 2 * P);
  for (const p of [0, 25, 50, 75, 100]) {
    svgEl("line", { x1: String(P), x2: String(W - P), y1: String(y(p)),
      y2: String(y(p)), stroke: "#d9c9a8", "stroke-width": "1" }, svg);
    const t = svgEl("text", { x: "6", y: String(y(p) + 4),
      "font-size": "12", fill: "#33566b" }, svg);
    t.textContent = `${p}%`;
  }
  for (const [p, cor] of [[LIMIAR_BAIXO_PCT, "#e4572e"],
                          [LIMIAR_CRITICO_PCT, "#b53a16"]] as const) {
    svgEl("line", { x1: String(P), x2: String(W - P), y1: String(y(p)),
      y2: String(y(p)), stroke: cor, "stroke-dasharray": "6 4",
      "stroke-width": "2" }, svg);
  }
  let d = "";
  pcts.forEach((p, i) => {
    if (p === null) return;
    const continua = i > 0 && pcts[i - 1] !== null;
    d += `${continua ? "L" : "M"}${x(i).toFixed(1)},${y(p).toFixed(1)}`;
  });
  svgEl("path", { d, fill: "none", stroke: "#0e7c9c", "stroke-width": "3",
    "stroke-linejoin": "round" }, svg);
  const eixo = svgEl("text", { x: String(W - P), y: String(H - 8),
    "text-anchor": "end", "font-size": "12", fill: "#33566b" }, svg);
  eixo.textContent = "48 h →";
  return svg;
}

const MATERIAIS: Array<[string, string, string]> = [
  ["ESP32 DevKit (placa pronta)", "cérebro + Wi-Fi da rede de casa", "R$ 40 a 80"],
  ["Sensor ultrassônico JSN-SR04T", "à prova d'água, mede até a lâmina", "≈ R$ 45"],
  ["LED verde + LED laranja + resistores 220 Ω", "sinal local sem celular", "≈ R$ 5"],
  ["Buzzer ativo 3,3 V + botão", "alerta sonoro e silêncio de 30 min", "≈ R$ 8"],
  ["Resistores 1 kΩ e 2 kΩ", "divisor do ECHO (5 V → 3,3 V)", "≈ R$ 2"],
  ["Caixa plástica vedada + prensa-cabo", "eletrônica fora da umidade", "≈ R$ 25"],
  ["Fonte USB 5 V + cabo", "alimentação contínua", "≈ R$ 20"],
];

function render() {
  const def = SCENARIOS.find((s) => s.id === cenario) as (typeof SCENARIOS)[number];
  const leituras = generateScenario(cenario, consumoDia);
  const resumo = resumir(leituras, def.capacidade);
  app.replaceChildren();
  app.setAttribute("aria-busy", "false");

  const topo = el("header", "topo");
  const topoInterno = el("div", "topo-interno");
  const boia = el("div", "boia"); boia.setAttribute("aria-hidden", "true");
  const tituloBloco = el("div");
  tituloBloco.append(el("h1", undefined, "Caixa que Avisa"));
  tituloBloco.append(el("p", undefined,
    "O nível da caixa d'água medido por ultrassom, a autonomia projetada " +
    "em horas e o aviso antes de secar, no verão em que a rede falha, " +
    "saber quantas horas restam muda a decisão da casa."));
  topoInterno.append(boia, tituloBloco);
  topo.append(topoInterno);

  const main = el("main");
  const grade = el("div", "grade");

  const cartaoMedidor = el("section", "cartao medidor");
  cartaoMedidor.id = "medidor";
  cartaoMedidor.setAttribute("aria-label", "Medidor de nível e autonomia");
  cartaoMedidor.append(el("h2", undefined, nomeCaixa.trim() || "Caixa d'água"));
  cartaoMedidor.append(medidor(resumo));
  cartaoMedidor.append(el("p", "autonomia-rotulo", "autonomia estimada"));
  cartaoMedidor.append(el("div", "autonomia", formatarAutonomia(resumo.autonomiaH)));
  const selo = el("span", `selo ${resumo.estado}`, estadoLabel(resumo.estado));
  cartaoMedidor.append(selo);
  const numeros = el("div", "numeros");
  const numero = (valor: string, rotulo: string) => {
    const n = el("div", "numero");
    n.append(el("strong", undefined, valor), el("span", undefined, rotulo));
    return n;
  };
  numeros.append(
    numero(resumo.litrosAtuais === null ? "-" : formatarLitros(resumo.litrosAtuais), "na caixa"),
    numero(resumo.consumoLh === null ? "-"
      : `${resumo.consumoLh.toFixed(0)} L/h`, "consumo médio"),
    numero(String(resumo.cortes.length), "cortes inferidos"),
  );
  cartaoMedidor.append(numeros);

  const cartaoGrafico = el("section", "cartao");
  cartaoGrafico.id = "simulador";
  cartaoGrafico.append(el("h2", undefined, "Simulador sem hardware, 48 horas"));
  const cenarios = el("div", "cenarios");
  cenarios.setAttribute("role", "group");
  cenarios.setAttribute("aria-label", "Cenários do simulador");
  for (const s of SCENARIOS) {
    const b = el("button", undefined, s.rotulo);
    b.id = `cenario-${s.id}`;
    b.setAttribute("aria-pressed", String(s.id === cenario));
    b.addEventListener("click", () => { cenario = s.id; render(); });
    cenarios.append(b);
  }
  cartaoGrafico.append(cenarios, el("p", "descricao", def.descricao));
  cartaoGrafico.append(grafico(leituras, def.capacidade));

  const controles = el("div", "controles");
  const rotuloConsumo = el("label", undefined,
    `Consumo da casa: ${consumoDia} L/dia`);
  const slider = el("input");
  slider.type = "range"; slider.min = "200"; slider.max = "1500";
  slider.step = "50"; slider.value = String(consumoDia);
  slider.setAttribute("aria-label", "Consumo da casa em litros por dia");
  slider.addEventListener("input", () => {
    consumoDia = Number(slider.value); render();
    document.querySelector<HTMLInputElement>("input[type=range]")?.focus();
  });
  rotuloConsumo.append(slider);
  const rotuloNome = el("label", undefined, "Nome da caixa");
  const campoNome = el("input");
  campoNome.type = "text"; campoNome.value = nomeCaixa; campoNome.maxLength = 60;
  campoNome.addEventListener("change", () => { nomeCaixa = campoNome.value; render(); });
  rotuloNome.append(campoNome);
  controles.append(rotuloConsumo, rotuloNome);
  cartaoGrafico.append(controles);

  const feedback = el("p", "feedback");
  feedback.setAttribute("aria-live", "polite");
  const acoes = el("div", "acoes");
  const exportar = (rotulo: string, arquivo: string, conteudo: string, tipo: string) => {
    const b = el("button", undefined, rotulo);
    b.addEventListener("click", () => {
      baixar(arquivo, conteudo, tipo);
      feedback.textContent = `Relatório ${rotulo.split(" ")[1]} gerado.`;
    });
    return b;
  };
  acoes.append(
    exportar("Exportar .txt", "caixa-que-avisa.txt",
      relatorioTexto(resumo, nomeCaixa), "text/plain"),
    exportar("Exportar .csv", "caixa-que-avisa.csv",
      relatorioCsv(leituras, def.capacidade), "text/csv"),
    exportar("Exportar .json", "caixa-que-avisa.json",
      relatorioJson(resumo, nomeCaixa), "application/json"),
  );
  cartaoGrafico.append(acoes, feedback);
  grade.append(cartaoMedidor, cartaoGrafico);
  main.append(grade);

  const secoes = el("div", "secoes");
  const cartaoRegistro = el("section", "cartao");
  cartaoRegistro.append(el("h2", undefined, "Registro e alerta"));
  const registro = el("pre", undefined,
    `${alertMessage(resumo, nomeCaixa)}\n\n${relatorioTexto(resumo, nomeCaixa)}`);
  registro.id = "registro";
  registro.tabIndex = 0;
  registro.setAttribute("aria-label", "Registro de cortes e relatório da caixa");
  cartaoRegistro.append(registro);

  const cartaoMateriais = el("section", "cartao");
  cartaoMateriais.append(el("h2", undefined, "Materiais (estimativa dez/2026)"));
  const tabela = el("table");
  const cab = el("tr");
  cab.append(el("th", undefined, "Item"), el("th", undefined, "Para quê"),
    el("th", undefined, "Custo"));
  tabela.append(cab);
  for (const [item, uso, custo] of MATERIAIS) {
    const linha = el("tr");
    linha.append(el("td", undefined, item), el("td", undefined, uso),
      el("td", undefined, custo));
    tabela.append(linha);
  }
  cartaoMateriais.append(tabela, el("p", "descricao",
    "Total estimado: R$ 145 a 185. Fontes e data no README; preço varia por loja e frete."));
  secoes.append(cartaoRegistro, cartaoMateriais);
  main.append(secoes);

  const secoes2 = el("div", "secoes");
  const cartaoCalibracao = el("section", "cartao");
  cartaoCalibracao.id = "calibracao";
  cartaoCalibracao.append(el("h2", undefined, "Calibração guiada"));
  const passos = el("ol", "passos");
  for (const passo of [
    "Meça com fita o diâmetro interno (ou largura × comprimento) e a altura útil até o extravasor.",
    "Fixe o sensor na tampa, apontado para a lâmina, longe da entrada de água.",
    "Meça a distância do sensor ao fundo da caixa: é o SENSOR_ALTURA_CM do firmware.",
    "Confira com a régua: nível real × litros mostrados em dois pontos (cheia e metade).",
    "Ajuste a altura do sensor até o erro ficar abaixo de 3% e anote a data da calibração.",
  ]) passos.append(el("li", undefined, passo));
  cartaoCalibracao.append(passos);

  const cartaoLigacao = el("section", "cartao");
  cartaoLigacao.append(el("h2", undefined, "Ligação e segurança do aparelho"));
  const ligacao = el("ol", "passos");
  for (const passo of [
    "JSN-SR04T: VCC em 5 V, GND comum, TRIG no GPIO 5, ECHO no GPIO 18 pelo divisor 1 kΩ/2 kΩ.",
    "LED verde GPIO 25, LED laranja GPIO 14, buzzer GPIO 26, botão de silêncio GPIO 27.",
    "Sem credencial padrão: sem secrets.h não há Wi-Fi, web nem OTA; tudo local.",
    "Interface web só na rede de casa; silenciar exige token; webhook assinado HMAC.",
    "OTA só com senha definida por você; produção pede secure boot e imagem assinada.",
  ]) ligacao.append(el("li", undefined, passo));
  cartaoLigacao.append(ligacao);
  secoes2.append(cartaoCalibracao, cartaoLigacao);
  main.append(secoes2);

  main.append(el("p", "aviso",
    "Aviso honesto: estimativa de sensor de baixo custo, calibrada na sua " +
    "caixa. Não substitui a régua nem promete a hora exata de secar, " +
    "projeta pelo consumo médio medido."));
  const rodape = el("footer", undefined,
    "Caixa que Avisa · código aberto MIT · simulador com o mesmo núcleo do " +
    "firmware ESP32 · nenhum dado sai do seu navegador.");
  app.append(topo, main, rodape);
}

render();

// Atalho do manifest (ESP-07 A125): rola ate a secao pedida no hash.
if (location.hash.length > 1) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

// PWA (ESP-07): registro do service worker versionado.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* registro recusado nao impede ver a autonomia da caixa; perde-se so o uso fora de linha */ });
}
