# Matriz de testes — caixa-que-avisa (baseline A65)

46 camadas: evidência executável, N/A por **superfície inexistente**
ou GAP nomeado com dono/prazo — nunca silêncio. Ferramenta real com
comando; menção não conta (piso dos 694, A81–A91).

| # | Camada | Estado | Evidência / justificativa |
|---|---|---|---|
| 1 | Unidade | ✅ | Vitest 26 testes (núcleo/cenários) + Unity nativo (`test_caixa`, `test_local_url`, `test_monotonic`, `test_token`, `test_webhook`) no CI: `pio test -e native` |
| 2 | Componente | ✅ | Painel exercitado por interação real no console-check e no quality-check (cenários, slider, exportações) |
| 3 | Integração | ✅ | Cenário → resumo → cortes → relatório txt/csv/json; trackers integrados no Unity |
| 4 | Contrato/API | ✅ | Contrato do webhook e de `/api/status` documentados (`docs/alerta-local.md`) e gerados com campos fixos testados |
| 5 | Sistema | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Ponta a ponta sensor→ESP32→webhook exige bancada com hardware real |
| 6 | E2E/UI | ✅ | Console-check Playwright/Chromium com interação, console silencioso (A39) |
| 7 | Acessibilidade | ✅ | axe-core real 0 critical/serious nos 3 viewports (visual-regression) + quality-check: lang, h1 único, rótulos, foco, contraste dos tokens, aria no medidor/gráfico |
| 8 | Visual | ✅ | Regressão pixelmatch, baselines versionadas 1440×900/768×1024/390×844, capturas olhadas, overflow reprovado |
| 9 | Performance | ✅ | perf-budget com ratchet medido reprovando no CI + carregamento local no quality-check; firmware sem biblioteca externa |
| 10 | Carga | N/A | Sem servidor público; hospedagem estática e interface LAN de um usuário |
| 11 | Estresse | ✅ | Fuzz de 10 mil séries hostis + 10 mil distâncias hostis |
| 12 | Soak | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Aparelho 24/7 sem bancada longa; wrap de millis() corrigido e testado |
| 13 | Spike | N/A | Leitura fixa de 1/min; sem rajada de entrada no desenho |
| 14 | SAST | ✅ | Semgrep ERROR bloqueia + SARIF; CodeQL real no CI (`codeql-action/init`+`analyze`, `security-extended`, JS/TS do simulador e da web) |
| 15 | DAST | ✅ | ZAP baseline no site publicado, gate em HIGH |
| 16 | IAST | N/A | Sem servidor instrumentável; SAST+DAST cobrem |
| 17 | SCA | ✅ | npm audit HIGH+, Trivy CRITICAL/HIGH, Socket, Dependabot cooldown 7d |
| 18 | Secret scan | ✅ | Gitleaks histórico (trava A51) + TruffleHog verified/unknown |
| 19 | Fuzz | ✅ | Séries e distâncias hostis determinísticas no CI |
| 20 | Pentest | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Sem teste adversário de bancada do firmware/LAN nesta passada |
| 21 | Mutação | ✅ | 4 mutantes dirigidos (limiares 30/15, histerese, inclusivo) break 100% no CI |
| 22 | Property-based | ✅ | Invariantes no fuzz (percentuais, autonomia, durações, altura na caixa) |
| 23 | Snapshot | N/A | Saídas por asserção de conteúdo; baseline visual é a camada 8 |
| 24 | Compatibilidade | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Chromium headless é a referência do CI; sem matriz de navegadores |
| 25 | Dispositivo | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | ESP32 real em bancada pendente (HIL, camada 33) |
| 26 | Responsivo | ✅ | quality-check 390/768/1440 sem overflow; grade colapsa em 900px |
| 27 | Offline | ✅ | Firmware sem rede por desenho; painel sem requisição externa |
| 28 | Migração/dados | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Anel NVS sem versionamento testado em hardware |
| 29 | Backup/restore | ✅ | Relatório exportável é a cópia; anel NVS sobrevive ao apagão |
| 30 | Cobertura | ✅ | Vitest v8 thresholds linhas 99/funções 100/branches 95 (medido 100/100/98,15); host C++ por Unity, gcov N/A com bancada registrada na camada 33 |
| 31 | Build firmware | ✅ | `pio run -e esp32dev` bloqueante no CI e local |
| 32 | HIL/bancada | N/A neste ambiente | Sem bancada física aqui — superfície inexistente neste ambiente; lógica em host + build ESP32; GAP de hardware nomeado nas camadas 5/25 com dono/prazo |
| 33 | Firmware/boot | ⚠️ GAP (dono: Pôti, prazo: 2026-12-25) | Boot em hardware real não exercitado |
| 34 | Energia/consumo | N/A | Alimentado por USB; sem orçamento de bateria no desenho |
| 35 | EMI/ambiente | N/A | Sem bancada de compatibilidade eletromagnética neste ambiente |
| 36 | Calibração | ✅ | Calibração guiada em dois pontos com erro alvo <3% (README/painel); conferência em hardware é a camada 25 |
| 37 | Regressão | ✅ | CI completo a cada push; mutação protege limiares/histerese |
| 38 | Documentação | ✅ | README, ligação, alerta local, arquitetura, design, threat model, esta matriz |
| 39 | Licença/SBOM | ✅ | MIT + SBOM CycloneDX no CI |
| 40 | Uptime | ✅ | Workflow horário confere Pages, título, CSP |
| 41 | Frescor de dados | ✅ | Marca datada no README + `scripts/frescor-dados.py` no CI e semanal; frescor PlatformIO semanal |
| 42 | innerHTML seguro | ✅ | Zero innerHTML; ESLint reprova innerHTML/outerHTML/document.write (A88) |
| 43 | Estados/dados extremos | ✅ | Carregando/vazio/erro/sucesso no gate visual; nome longo, consumo extremo, eco perdido |
| 44 | Metamórfico/diferencial | ✅ | Mesmo núcleo TS × C++ com a mesma semântica e casos espelhados (limiares, histerese, corte) |
| 45 | Race/concorrência | N/A | Loop único no firmware e render síncrono no painel; sem estado compartilhado concorrente |
| 46 | Upgrade/rollback | ✅ | OTA só com senha; rollback por regravação USB documentado no plano de incidente |
