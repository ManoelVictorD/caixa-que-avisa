# Auditoria especializada — AUD-01 a AUD-09 (baseline A98–A106)

Nascimento em 18/12/2026. Vereditos sobre o conteúdo do primeiro
commit; push novo invalida o veredito afetado (A78) e exige re-QA.
Auditor que reprova corrige na mesma passada (Manoel, 16/12 11:31).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Folha de contato textual do lote 18/12 e vizinhos IoT: frio-que-prova = gelo/branco com gráfico de faixa e dossiê lateral; aqui é litoral de verão (azul profundo/areia/laranja boia), **medidor em corte físico da caixa com onda** como centro e autonomia em horas como herói — diferenciação estrutural, não troca de cor. Tokens em `web/src/styles.css`, decisões em `docs/DESIGN.md`, paleta Armadaine ausente |
| AUD-02 Layout visual | PASSA | Screenshots 1440×900, 768×1024 e 390×844 olhados (baselines `web/tests/visual-baselines/`); rubrica: zero sobreposição, zero corte, zero overflow, marcas 30/15 legíveis |
| AUD-03 UX/navegação | PASSA | Tarefa principal (ver autonomia no corte) executada nos 3 viewports: cenário → medidor/autonomia → gráfico → registro → exportar; estados carregando/vazio/erro/sucesso nomeados |
| AUD-04 Acessibilidade/performance | PASSA | Axe 0 critical/serious nos 3 viewports; contraste dos tokens ≥4,5:1 medido; foco visível laranja; budget de bundle com ratchet |
| AUD-05 Front-end | PASSA | Console zero com interação, zero innerHTML (lint reprova), lint+typecheck verdes, UI em arquivo único abaixo de 500 linhas |
| AUD-06 Back-end/firmware | PASSA | Superfície firmware auditada: sem credencial padrão, webhook LAN HMAC anti-replay fail-closed, parsing anti-SSRF, Unity nativo e build ESP32; gaps de hardware nomeados com dono/prazo na matriz |
| AUD-07 Full-stack | PASSA | Mesmo núcleo no firmware e no simulador (casos espelhados de limiar/histerese/corte), contrato do webhook documentado, 26 testes + fuzz |
| AUD-08 Arsenal/referências | PASSA | `docs/ARSENAL-2026-12-18.md`: PlatformIO, Tasmota (conceito adaptado, sem código GPL), Home Assistant, Zephyr rejeitado com motivo, LVGL N/A sem tela |
| AUD-09 Cético independente | PASSA | Refutação tentada: autonomia inventada? Não — sem consumo estimável devolve "sem estimativa"; corte é rotulado inferido; eco perdido nunca vira nível; canário A49 plantado por leitura de arquivo, URL nunca acessada; HIL segue GAP nomeado, não PASSA disfarçado |

## Passada cética independente — 18/12/2026 05:30 (frente C, auditor ≠ construtor)

Método: HEAD remoto relido via API e conferido com o clone (limpo);
demo ao vivo baixada byte a byte e servida localmente (hashes dos assets
iguais aos do build do HEAD), screenshots frescos 1440/768/390 + página
inteira olhados com rubrica (sobreposição, fora de card, corte, overflow,
colisão de rótulo, contraste, identidade); console e axe medidos na
captura; cenários exercitados (corte no verão, sensor falhando, casa
cheia, rede normal, caixa de 500 L), nome da caixa com payload XSS
gigante e consumo nos extremos do controle; suíte do simulador local
(28/28), typecheck, lint, build, visual-regression (axe 0 nos 3
viewports, baselines dentro do teto), console-check (0 mensagens),
quality-check e perf-budget — todos verdes. (Primeira execução local
dos scripts de QA falhou por preview não ligado em 127.0.0.1; com o
preview como no CI, tudo verde — falha de ambiente da passada, não do
projeto.)

Tentativas de refutação: autonomia inventada sem consumo estimável
(não: cenários devolvem horas/dias coerentes com litros ÷ consumo e o
registro nomeia estimativa); nível fora do corte ou marcas 30/15
ilegíveis (não nos 3 viewports olhados); XSS pelo nome da caixa (não
executou, sem overflow); console sujo ao trocar cenário (0 mensagens);
gêmeo com canal-oficial (não: litoral/boia com corte físico da caixa ×
selo cartorial bordô — arquétipos e metáforas distintos). Nenhuma
refutação prosperou; nenhum defeito real encontrado nesta passada.

| Auditor | Veredito | Evidência da passada cética |
|---|---|---|
| AUD-01 | PASSA | Medidor em corte físico com onda e boia como centro; sem gêmeo com o outro repo da frente nem padrão repetido |
| AUD-02 | PASSA | 3 viewports + página inteira olhados: zero sobreposição/corte/fora de card; overflow 0; marcas 30/15 legíveis |
| AUD-03 | PASSA | Cenários exercitados mudam nível/autonomia/registro de forma coerente; exportações e calibração presentes |
| AUD-04 | PASSA | Axe 0 violações nos 3 viewports; quality-check e perf-budget verdes |
| AUD-05 | PASSA | Console 0 mensagens; XSS no nome não executou; zero innerHTML com dado |
| AUD-06 | PASSA | Firmware relido: webhook LAN HMAC com timestamp+nonce anti-replay, local_url anti-SSRF (só IPv4 privado/loopback, sem userinfo), sem credencial padrão |
| AUD-07 | PASSA | Mesmo núcleo simulador/firmware; 28/28 testes incluindo fuzz de invariantes |
| AUD-08 | PASSA | docs/ARSENAL-2026-12-18.md: PlatformIO/Tasmota/Home Assistant/Zephyr/LVGL com decisão e evidência conferidos |
| AUD-09 | PASSA | Refutações tentadas e registradas acima; nenhuma prosperou nesta passada |

## Onda G1 2026-12-19 — classes novas (wf-codeql-linguagens, gh-workflows-ativos)

- Causa/correcao: wf-codeql-linguagens: matriz CodeQL com c-cpp, javascript-typescript, python (security-extended, build-mode none, category por linguagem); gh-workflows-ativos: workflow CI estava disabled_manually e foi reativado via API (PUT actions/workflows/<id>/enable, HTTP 204) antes deste push.
- Verificacao: diff conferido arquivo a arquivo, scripts alterados executados localmente quando aplicavel e CI no HEAD deste commit acompanhado ate concluir; alertas CodeQL nao-Scorecard abertos conferidos apos o run.
- AUD-01..09: PASSA na ultima ocorrencia registrada (auditoria de 2026-12-19), sem regressao introduzida por esta correcao.

- Correcao na mesma passada (CI reativado): eslint reprovava public/sw.js por no-undef de self/caches/fetch; config ganhou bloco do service worker com globals.serviceworker, sem enfraquecer regra.
