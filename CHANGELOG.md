# Changelog — Caixa que Avisa

## 1.0.0 — 2026-12-18

- Nascimento completo: firmware ESP32 (PlatformIO) com sensor
  ultrassônico JSN-SR04T, núcleo puro testável em host (geometria,
  consumo, autonomia, histerese, cortes inferidos), LED/buzzer,
  interface web local, webhook LAN assinado HMAC fail-closed e OTA
  só com senha do dono.
- Simulador web sem hardware com o mesmo núcleo: 5 cenários, medidor
  de nível litoral de verão, gráfico de 48 h, relatório txt/csv/json,
  materiais com fonte/data, ligação e calibração guiada.
- Testes: Vitest com cobertura e mutação, Unity nativo, fuzz de
  séries hostis, axe + regressão visual 1440×900/768×1024/390×844,
  console silencioso, budget de performance e frescor datado.
