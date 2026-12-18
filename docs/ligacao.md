# Ligação e instalação — Caixa que Avisa

## Esquema

```
JSN-SR04T                ESP32 DevKit
  VCC  ─────────────────  5V (VIN)
  GND  ─────────────────  GND
  TRIG ─────────────────  GPIO 5
  ECHO ─── 1kΩ ──┬──────  GPIO 18
                 2kΩ
                  │
                 GND        (divisor 5 V → 3,3 V)

LED verde   GPIO 25 ── 220Ω ── LED ── GND
LED laranja GPIO 14 ── 220Ω ── LED ── GND
Buzzer      GPIO 26 ── buzzer ativo ── GND
Botão       GPIO 27 ── botão ── GND   (pull-up interno)
```

## Instalação

1. A eletrônica (ESP32 + placa do sensor) fica **fora** da caixa
   d'água, em caixa plástica vedada com prensa-cabo, longe de sol
   direto e de respingo.
2. Só a cápsula ultrassônica entra na tampa, apontada para baixo,
   longe da entrada de água e da boia mecânica: jato de recarga na
   frente do sensor vira ruído (a mediana de 5 ecos absorve, mas não
   abuse).
3. Distância mínima sensor→lâmina com caixa cheia: respeite a zona
   morta de 20 cm do JSN-SR04T; se a tampa fica rente ao nível
   máximo, eleve o sensor num tubo curto.
4. Cabo do sensor sem emenda dentro da caixa; vedação do furo da
   tampa com silicone neutro.
5. Alimentação USB 5 V contínua; em apagão o aparelho apaga junto —
   o registro de cortes na NVS sobrevive e o estado volta na
   religação. Quem precisa de alerta durante apagão usa nobreak
   pequeno na fonte (fora do escopo da lista básica).

## Calibração

Ver calibração guiada no README. Erro alvo abaixo de 3% em dois
pontos (cheia e metade); recalibrar a cada limpeza da caixa.
