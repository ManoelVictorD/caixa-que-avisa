# Changelog — Caixa que Avisa

## [Não lançado]

### Adicionado
- Elevações ESP-01–21 aplicadas (2026-12-18): molde universal de especialistas, catálogo de boas práticas por disciplina, release fechada com SBOM/atestação, acessibilidade de teclado e transversal de repositório.

## 1.0.2 — 2026-12-18

- CodeQL real no CI (parecer ESP-12 de 18/12): job `codeql` com
  `codeql-action/init` + `analyze`, consultas `security-extended`
  sobre o JavaScript/TypeScript do simulador e da web, action fixada
  por SHA e permissões mínimas (`contents: read` +
  `security-events: write`). Antes só havia `upload-sarif` de
  Semgrep/Trivy — nenhum `init`, ou seja, nenhuma análise CodeQL.
  A matriz de testes afirmava "CodeQL default setup"; corrigida para
  o job real. Nenhum workflow existente foi alterado além da adição.
  O default setup (extended, JS/TS+Python) estava ligado nas
  configurações do repositório e recusou o upload do advanced no
  primeiro run; foi desligado via API e o job cobre as mesmas
  linguagens em matriz (javascript-typescript + python), sem perda
  de cobertura.

## 1.0.1 — 2026-12-18

- Segurança da interface local (parecer ESP-05): `GET /api/status` e
  a página inicial passam a exigir o `DEVICE_TOKEN` (cabeçalho
  `X-Device-Token` ou Basic com o token como senha) — nível,
  autonomia e cortes não são mais legíveis por qualquer aparelho da
  LAN. Sem token definido, 403 sem dado (fail-closed); credencial
  errada/ausente, 401 com desafio Basic.
- Comparação do token em tempo constante no núcleo puro
  (`firmware/src/token.h` + `test_token` no Unity nativo), no lugar
  do `String !=` que vazava por oráculo de tempo.
- Correção de coleta de cabeçalho: o WebServer só coleta
  `Authorization` por padrão; `X-Device-Token` agora é registrado
  com `collectHeaders` — antes o cabeçalho nunca chegava à rota e
  silenciar por automação sempre era recusado no hardware.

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
