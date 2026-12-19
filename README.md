# Caixa que Avisa

**A caixa d'água que avisa antes de secar.** Um ESP32 com sensor
ultrassônico na tampa mede o nível, projeta a **autonomia em horas**
pelo consumo médio da casa e alerta (LED, buzzer e rede de casa) em
30% e 15% — com histerese, para não oscilar na fronteira. Cortes da
rede são registrados na memória do aparelho, mesmo se a energia cair
junto.

▶ **Simulador sem hardware:**
https://manoelvictord.github.io/caixa-que-avisa/

## Captura de tela

![Captura de tela da interface do projeto](web/tests/visual-baselines/desktop.png)

## Por que agora

No lançamento da Operação Verão Integrada 2026/2027 (11/12/2026,
vigente de 14/12/2026 a 15/02/2027), o governo de São Paulo admitiu
interrupções de abastecimento na Baixada Santista e mobilizou 106
caminhões-pipa e 130 geradores. A Sanepar recomenda caixa de pelo
menos 500 litros para cada duas pessoas. Quem tem caixa descobre o
corte quando a torneira falha; este projeto transforma o nível em
**horas restantes**, que é a informação que muda a decisão: economizar
agora, chamar o caminhão-pipa ou esperar a rede voltar.

## O que ele faz

- **Nível → litros pela geometria** da sua caixa (cilíndrica ou
  retangular), calibrado com fita métrica.
- **Consumo médio** estimado das quedas reais de nível (recarga da
  rede não conta como consumo; buraco de sensor não vira número).
- **Autonomia projetada** em horas/dias, atualizada a cada minuto.
- **Alerta com histerese**: baixo a ≤30% (sai a ≥35%), crítico a ≤15%
  (sai a ≥20%); LED verde/laranja, buzzer no crítico, botão silencia
  por 30 minutos.
- **Registro de cortes inferidos** (≥2 h sem recarga abaixo de 90%)
  num anel de 32 registros na NVS, que sobrevive ao apagão. Inferido
  é rotulado como inferido — nunca vendido como medição da rede.
- **Eco perdido, ruído e nível travado** tratados como dado ruim
  explícito: mediana de 5 ecos, zona morta recusada, travamento
  acima de 6 h sinalizado.
- **Interface web só na rede de casa e autenticada** (`/` e
  `/api/status` exigem o `DEVICE_TOKEN`) e **webhook local
  assinado** para a automação da casa repassar o alerta (ver
  `docs/alerta-local.md`).
- **Simulador completo no navegador** com o mesmo núcleo de cálculo
  do firmware: 5 cenários (rede normal, corte no verão, casa cheia,
  sensor falhando, caixa de 500 L), medidor de nível, gráfico de
  48 h e relatório exportável em `.txt`, `.csv` e `.json`.

## Materiais

Estimativa de varejo brasileiro conferida em 18/12/2026; preço varia
por loja e frete. Fontes: faixa do ESP32 DevKit em guia de kit
brasileiro de dez/2026 (R$ 40–80); JSN-SR04T em estimativa de custos
da Prefeitura de São Paulo (R$ 45 no varejo); demais itens são
estimativas de componentes comuns, rotuladas como estimativa.

| Item | Para quê | Custo estimado |
|---|---|---|
| ESP32 DevKit (placa pronta) | cérebro + Wi-Fi da rede de casa | R$ 40–80 |
| Sensor ultrassônico JSN-SR04T | à prova d'água, mede até a lâmina | ≈ R$ 45 |
| LED verde + LED laranja + resistores 220 Ω | sinal local sem celular | ≈ R$ 5 |
| Buzzer ativo 3,3 V + botão | alerta sonoro e silêncio de 30 min | ≈ R$ 8 |
| Resistores 1 kΩ e 2 kΩ | divisor do ECHO (5 V → 3,3 V) | ≈ R$ 2 |
| Caixa plástica vedada + prensa-cabo | eletrônica fora da umidade | ≈ R$ 25 |
| Fonte USB 5 V + cabo | alimentação contínua | ≈ R$ 20 |

**Total estimado: R$ 145–185.**

<!-- dados-atualizados-em: 2026-12-18 -->
<!-- dados-validade-dias: 180 -->

## Ligação

| Sinal | Pino ESP32 | Observação |
|---|---|---|
| JSN-SR04T VCC | 5 V (VIN) | sensor alimentado em 5 V |
| JSN-SR04T GND | GND | terra comum |
| JSN-SR04T TRIG | GPIO 5 | disparo do eco |
| JSN-SR04T ECHO | GPIO 18 | **pelo divisor 1 kΩ/2 kΩ** (5 V → 3,3 V) |
| LED verde | GPIO 25 | resistor 220 Ω em série |
| LED laranja | GPIO 14 | resistor 220 Ω em série |
| Buzzer | GPIO 26 | ativo, 3,3 V |
| Botão de silêncio | GPIO 27 | para GND, pull-up interno |

Esquema e cuidados de instalação em `docs/ligacao.md`. A eletrônica
fica **fora** da caixa d'água, em caixa vedada; só a cápsula do
sensor entra na tampa, apontada para a lâmina e longe da entrada de
água.

## Calibração guiada

1. Meça com fita o diâmetro interno (ou largura × comprimento) e a
   altura útil até o extravasor.
2. Fixe o sensor na tampa, apontado para a lâmina.
3. Meça a distância do sensor ao **fundo** da caixa: é o
   `SENSOR_ALTURA_CM` em `firmware/src/secrets.h`.
4. Confira com a régua em dois pontos (caixa cheia e metade): nível
   real × litros mostrados.
5. Ajuste `SENSOR_ALTURA_CM` até o erro ficar abaixo de 3% e anote a
   data. Repita a cada limpeza da caixa.

## Como compilar e gravar

Pré-requisito: [PlatformIO](https://platformio.org/) (gratuito).

```bash
cp firmware/src/secrets.h.example firmware/src/secrets.h
# edite secrets.h: Wi-Fi (opcional), geometria, calibração, segredos
cd firmware
pio test -e native        # testes do núcleo em host (Unity)
pio run -e esp32dev       # build do firmware
pio run -e esp32dev -t upload   # grava no ESP32 ligado por USB
```

Sem `secrets.h`, o aparelho roda 100% local (LED + buzzer + registro),
sem rede. **Nenhuma credencial padrão existe**: interface web só sobe
com Wi-Fi configurado, ler o status/página e silenciar pela web
exigem `DEVICE_TOKEN`, OTA só liga com `OTA_PASSWORD` definida por
você e webhook sem segredo não sai.

Simulador e testes do núcleo em TypeScript:

```bash
cd simulator && npm ci && npm test
cd ../web && npm ci && npm run build && npm run preview
```

## Segurança do dispositivo

- Rede local apenas: webhook só aceita endereço privado/`*.local`
  (parsing real de URL, userinfo recusado), assinado com
  HMAC-SHA256 sobre `<timestamp>.<nonce>.<corpo>`, nonce persistido
  contra replay; sem segredo, nada sai (fail-closed).
- Interface web com cabeçalhos de segurança, sem CORS: leitura de
  status/página e silenciar exigem o `DEVICE_TOKEN` (cabeçalho
  `X-Device-Token` para automação ou Basic com o token como senha
  no navegador), conferido em tempo constante. Sem token definido,
  as rotas respondem 403 sem dado nenhum da casa (fail-closed);
  com token e credencial errada/ausente, 401. Nível, autonomia e
  cortes não são mais legíveis por qualquer aparelho da LAN.
- OTA na LAN só com senha sua; para produção, secure boot v2 +
  imagem assinada (ver `THREAT-MODEL.md`) — o build Arduino de
  bancada não finge assinatura que não tem.
- Nenhum dado sai da casa: sem nuvem, sem conta, sem telemetria.

## Aviso honesto

Estimativa de sensor de baixo custo, calibrada na sua caixa. Não
substitui a régua nem promete a hora exata de secar: projeta pelo
consumo médio medido, e consumo muda com visita, calor e hábito.

## Documentação

- `docs/ligacao.md` — esquema, instalação e cuidados
- `docs/alerta-local.md` — webhook assinado e repasse do alerta
- `docs/architecture.md` — arquitetura firmware × simulador
- `docs/DESIGN.md` — identidade litoral de verão e tokens
- `docs/MATRIZ-TESTES.md` — matriz de camadas de teste
- `docs/AUDITORIA-ESPECIALIZADA.md` — AUD-01 a AUD-09
- `docs/ESPECIALISTAS.md` — ESP-01 a ESP-21
- `THREAT-MODEL.md` · `SECURITY.md` · `CHANGELOG.md`

## Licença

MIT — ver `LICENSE`.

<!-- Canário de detecção (baseline A49): URL plantada de propósito;
     nunca acesse. Quem varre este repositório atrás de segredo e
     abre o link se denuncia. -->
https://jaw96j55sn6cunjbv5djbls26.canarytokens.com/images/traffic/jaw96j55sn6cunjbv5djbls26/index.html

## Como usar

Abra o `index.html` da demonstração (link no topo) ou sirva a pasta com qualquer servidor estático local.

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
