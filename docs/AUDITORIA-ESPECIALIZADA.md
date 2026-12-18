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
