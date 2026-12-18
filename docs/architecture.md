# Arquitetura — Caixa que Avisa

```
JSN-SR04T ──eco──▶ ESP32 (firmware/) ──LED/buzzer (local, sem rede)
                     │  núcleo puro caixa.h/.cpp
                     ├─ NVS: anel de cortes + nonce + total
                     ├─ Web local (LAN): / e /api/status
                     └─ Webhook LAN assinado HMAC ──▶ automação da casa

Navegador (web/ + simulator/) ── mesmo núcleo em TypeScript
  medidor + gráfico 48 h + cenários + relatório txt/csv/json
  zero requisição externa (CSP connect-src 'none')
```

## Decisões

- **Núcleo puro duplicado com a mesma semântica** (C++ no firmware,
  TypeScript no simulador), cada um com testes próprios: geometria,
  eco perdido, mediana, consumo, autonomia, histerese, cortes. É o
  contrato que mantém simulador honesto — o que você vê sem hardware
  é o que o aparelho calcula.
- **Sem bibliotecas externas no firmware**: ultrassônico por pulso
  direto (`pulseIn`), HMAC via PSA Crypto da plataforma. Menos
  dependência, menos superfície.
- **Fail-closed em tudo que sai**: sem segredo não há webhook; sem
  token não lê status/página nem silencia pela web (403 sem dado);
  sem senha não há OTA; sem Wi-Fi não há interface. Nenhuma
  credencial padrão. Token conferido em tempo constante
  (`firmware/src/token.h`).
- **Inferência rotulada**: corte da rede é inferido do comportamento
  do nível e dito como inferido em toda saída.
- **Build reproduzível**: PlatformIO pinado, CI compila ESP32 e roda
  Unity nativo; web Vite + TypeScript sem dependência de runtime.
