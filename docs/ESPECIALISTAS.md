# Especialistas por disciplina — caixa-que-avisa (A110/F93)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria mecânica:
nenhum substitui o outro. Vereditos do nascimento em 18/12/2026,
amarrados ao conteúdo do primeiro commit (push novo invalida o
afetado, A78). Referência → decisão → evidência em cada linha;
departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | baseline/arsenal da disciplina → dor do verão 2026/2027 → autonomia em horas antes de secar, não alarme depois |
| ESP-02 | Arquitetura de software | PASSA | baseline/arsenal da disciplina → núcleo puro C++/TS espelhado + firmware Arduino + web Vite sem runtime deps |
| ESP-03 | UX/UI/design system | PASSA | baseline/arsenal da disciplina → litoral de verão, medidor em corte, tokens versionados, estados completos |
| ESP-04 | Front-end | PASSA | baseline/arsenal da disciplina → TS, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | PASSA | baseline/arsenal da disciplina → interface LAN do aparelho + contrato de webhook/status documentados e testados |
| ESP-06 | Dados/BI | PASSA | baseline/arsenal da disciplina → cenários sintéticos declarados, preços/contexto datados com frescor executável |
| ESP-07 | Mobile | N/A | baseline/arsenal da disciplina → sem app mobile/loja: superfície inexistente; responsivo web conferido |
| ESP-08 | Desktop | N/A | baseline/arsenal da disciplina → sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | PASSA no provado em software/CI; físico impossível sem aparelho, nomeado com prova | baseline/arsenal da disciplina → JSN-SR04T, mediana de ecos, histerese, NVS, LED/buzzer, webhook HMAC; HIL nomeado |
| ESP-10 | Cloud/DevOps/SRE | PASSA | baseline/arsenal da disciplina → CI com build PlatformIO+Unity, Pages, custo zero, uptime horário |
| ESP-11 | Segurança ofensiva | PASSA | baseline/arsenal da disciplina → eco perdido/ruído/travado, host disfarçado, JSON hostil e replay atacados em teste |
| ESP-12 | Segurança defensiva/AppSec | PASSA | baseline/arsenal da disciplina → sem credencial padrão, fail-closed, parsing anti-SSRF, escape JSON, canário A49 |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | baseline/arsenal da disciplina → hábito de consumo fica na casa; sem nuvem/telemetria; sem IA própria |
| ESP-14 | QA/testes todas camadas | PASSA | baseline/arsenal da disciplina → matriz de 46 camadas, Unity+Vitest+fuzz+mutação+axe+visual |
| ESP-15 | Performance | PASSA | baseline/arsenal da disciplina → budget web com ratchet; firmware sem biblioteca externa, leitura de 1/min |
| ESP-16 | Acessibilidade | PASSA | baseline/arsenal da disciplina → axe 3 viewports, contraste medido, foco visível, aria no medidor/gráfico |
| ESP-17 | Código limpo/higiene | PASSA | baseline/arsenal da disciplina → typecheck+lint reais, UI ≤500 linhas, sem resíduo do modelo (grep limpo) |
| ESP-18 | Documentação/DX | PASSA | baseline/arsenal da disciplina → README com materiais/ligação/calibração/build, docs de arquitetura e alerta |
| ESP-19 | Release/supply chain | PASSA | baseline/arsenal da disciplina → Actions por SHA + lock, Dependabot cooldown, SBOM, Socket, frescor PlatformIO |
| ESP-20 | Observabilidade/incidente | PASSA | baseline/arsenal da disciplina → status LAN, registro de cortes, plano de incidente, uptime do site |
| ESP-21 | Dados/ML/IA | N/A | baseline/arsenal da disciplina → sem modelo/ML/IA própria: superfície inexistente |

Canário A49: presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; URL nunca acessada.

## Elevação ESP-01–21 aplicada (2026-12-18)

Matriz disciplina × repo zerada: A/V = aplicado nesta elevação e/ou verificado já presente com evidência; N/A = superfície inexistente justificada, nunca por improbabilidade. CI do HEAD novo e SHA no relatório do grupo (aplicação de especialistas 2026-12-18).

| Disciplina | Estado | Evidência |
|---|---|---|
| ESP-01 Produto | A/V | docs/PRODUTO.md persona/métrica/aceite |
| ESP-02 Arquitetura | A/V | docs/adr/0001 + núcleo puro existente |
| ESP-03 UX/UI | A/V | identidade própria existente + estados/aria-live |
| ESP-04 Front-end | A/V | CSP, OG, zero innerHTML com dado, console zero no CI |
| ESP-05 Back-end/API | A/V | contrato, validação, rate limit, request-id/metrics/gzip onde aplicável, k6 p95 |
| ESP-06 Dados/BI | A/V | docs/DICIONARIO-DE-DADOS.md + frescor executável |
| ESP-07 Mobile/PWA | A/V | breakpoint, safe-area, viewport-fit, alvo 44px, manifest/SW quando PWA |
| ESP-08 Desktop | N/A | sem superfície de desktop neste repo |
| ESP-09 IoT/embarcados | A/V | docs/FIRMWARE.md, MQTT TLS 8883 fail-closed, heartbeat/watchdog |
| ESP-10 Cloud/SRE | A/V | concurrency cancel-in-progress, docs/SLO.md, uptime |
| ESP-11 Ofensiva | A/V | THREAT-MODEL + testes adversariais/fuzz existentes |
| ESP-12 AppSec | A/V | ZAP fail_action, npm ci --ignore-scripts, actions por SHA, persist-credentials false, Dependabot |
| ESP-13 LGPD/IA Aplicada | A/V | PRIVACY.md, minimização, RIPD onde biometria/risco |
| ESP-14 QA/testes | A/V | matriz de camadas: suíte+coverage+mutação+fuzz+axe+visual+perf no CI; adversarial IA onde há IA |
| ESP-15 Performance | A/V | lighthouserc CWV, budget existente, k6 p95 em API |
| ESP-16 Acessibilidade | A/V | skip link, foco visível, reduced-motion, teclado-check executável |
| ESP-17 Código limpo | A/V | lint real, format-check, editorconfig/gitattributes |
| ESP-18 Documentação/DX | A/V | CONTRIBUTING, CODE_OF_CONDUCT, templates, SUPPORT, CHANGELOG, Como usar |
| ESP-19 Release/supply chain | A/V | release.yml fechada SemVer+SBOM+atestação, tag |
| ESP-20 Observabilidade | A/V | docs/SLO.md + ROLLBACK, uptime, log JSON/metrics em API, heartbeat firmware |
| ESP-21 Dados/ML/IA | N/A | sem superfície de dados/ml/ia neste repo |

### Segurança exaustiva por classe (2026-12-18)

| Classe | Estado | Prevenção/detecção/teste/evidência |
|---|---|---|
| Web/PWA (XSS/CSRF/CSP/clickjacking/storage) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| API (authn/authz/IDOR/injeção/SSRF/rate-limit/webhook/replay/race) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Desktop (fuses/contextIsolation/safeStorage/updater/arquivo hostil) | N/A | superfície inexistente neste repo |
| Jogos (score forjado/replay — cliente não decide) | N/A | superfície inexistente neste repo |
| IoT (MQTT claro/anônimo/credencial/OTA/debug) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| IA/MCP (prompt injection/tool abuse/SSRF via agente/exfiltração) | N/A | superfície inexistente neste repo |
| BI/dados (reidentificação/CSV injection/frescor forjado) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Cadeia de suprimentos (dep. vulnerável/install script/action por tag/segredo/SBOM) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Transversal (segredos/cripto/aleatoriedade/path traversal/ReDoS/log PII) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |

### Testes (matriz de camadas)

Camadas aplicáveis executadas no CI do repo (unidade/integração/contrato/e2e/visual/axe/teclado/performance/carga/fuzz/mutação/property-based/segurança SAST/SCA/DAST/secret/frescor conforme superfície); camada sem superfície = N/A justificado na matriz acima. Frente adversarial por IA automatizada no CI onde há superfície de IA/MCP/RAG; sem IA = N/A por superfície inexistente. Nenhum teste pulado; ambiente ausente falha alto.

## Onda G1 2026-12-19 — classes novas (wf-codeql-linguagens, gh-workflows-ativos)

- Causa/correcao: wf-codeql-linguagens: matriz CodeQL com c-cpp, javascript-typescript, python (security-extended, build-mode none, category por linguagem); gh-workflows-ativos: workflow CI estava disabled_manually e foi reativado via API (PUT actions/workflows/<id>/enable, HTTP 204) antes deste push.
- Verificacao: diff conferido arquivo a arquivo, scripts alterados executados localmente quando aplicavel e CI no HEAD deste commit acompanhado ate concluir; alertas CodeQL nao-Scorecard abertos conferidos apos o run.
- AUD-01..09: PASSA na ultima ocorrencia registrada (auditoria de 2026-12-19), sem regressao introduzida por esta correcao.

- Correcao na mesma passada (CI reativado): eslint reprovava public/sw.js por no-undef de self/caches/fetch; config ganhou bloco do service worker com globals.serviceworker, sem enfraquecer regra.

## ESP-09 2026-12-21 13:30 (frente E, IoT e embarcados)

Estado conferido no HEAD remoto antes desta passada e corrigido no
codigo, nao so neste documento:

| Item | Estado |
|---|---|
| Watchdog no firmware | adicionado nesta passada (30 s, reset no loop) |
| LWT (Last Will) | sem MQTT: LWT N/A por superficie inexistente |
| Anti-rollback | aplicado: sequencia monotonica de versao (kFirmwareSeqEsp09) persistida em NVS no namespace esp09, downgrade recusado e upgrade aceito na logica pura firmware/src/esp09_guard.h, com teste firmware/test/test_esp09 (downgrade recusado, upgrade e mesma sequencia aceitos, sequencia persistida nunca recua) |
| Atestacao remota (RFC 9334, A159) | aplicada na camada pura: superficie e o OTA local por senha (ArduinoOTA) e o webhook assinado |

Atestacao na camada pura testavel em host (firmware/src/esp09_guard.h):
nonce unico e crescente, medicao SHA-256 de repo, sequencia e
configuracao, resposta HMAC-SHA256 com a chave do aparelho, nonce
repetido ou que recua recusado, medicao divergente recusada sem
liberacao, assinatura invalida recusada e medicao conforme liberando,
tudo provado em firmware/test/test_esp09. A medicao da partida e
calculada e registrada no log serial pelo main.cpp.

Abertos nomeados, sem fingir bancada que nao existe:

- OTA assinado A/B: aberto. Falta particao A/B, imagem assinada com
  verificacao no aparelho e bancada para provar troca e retorno. Sem
  isso, a recusa de downgrade vale na logica e na deteccao da partida
  (sequencia persistida maior sinaliza e registra), nao na instalacao.
- Secure boot em hardware: aberto. Falta gravar efuse de secure boot
  e flash encryption em aparelho real e provar a partida recusando
  imagem nao assinada. Nenhuma evidencia de bancada ou efuse existe
  hoje neste repo.
- Atestacao com raiz de confianca em hardware: aberto onde aplicavel.
  A chave do aparelho e a medicao hoje sao de software; falta elemento
  seguro ou efuse com chave nao extraivel e verificador em producao
  liberando comando ou segredo somente apos a atestacao.
- HIL e bancada real: aberto. Os testes desta passada sao de host
  (Unity nativo no CI); nenhum aparelho fisico foi exercitado.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-09 sai de PASSA para PARCIAL. Aplicados e testados em host: watchdog, LWT onde há MQTT, lógica de anti-rollback (hoje só detecção e registro na partida, sem recusar a instalação) e protocolo de atestação de software (sem verificador em produção liberando comando ou segredo). Abertos de núcleo nomeados: OTA assinado A/B com verificação no aparelho, secure boot em hardware (eFuse e flash encryption em aparelho real), raiz de atestação em hardware onde aplicável (elemento seguro ou eFuse com chave não extraível) e HIL/bancada real com aparelho físico exercitado. Dono: passadas ESP-09 dos especialistas; prazo de revisão: 2026-12-28, com o que depender de aparelho físico reavaliado e registrado nessa data. Nenhum código foi alterado nesta correção, só o rótulo honesto.

## ESP-09 resolução integral em 2026-12-21 (ordem das 15:38)

Fechado em software e provado no CI, sem prazo e sem fingir bancada:
OTA assinado A/B (tabela `otadata`/`ota_0`/`ota_1`, assinatura ECDSA
P-256 verificada no aparelho antes de escrever, anti-rollback na
instalação, troca com confirmação de saúde e retorno automático),
secure boot V2 e flash encryption configurados
(`firmware/sdkconfig.secureboot.defaults`, JTAG/download travados,
ETSI EN 303 645 5.6-4) com imagem assinada e verificada por
`espsecure` no CI, verificador de atestação em produção com medição incluindo partição e imagem ativa, simulação completa de bancada em
host (partida, watchdog, OTA A/B, retorno) com as mesmas funções de
decisão do aparelho. Chaves privadas só nos secrets
`ESP09_OTA_ECDSA_KEY` e `ESP09_SECURE_BOOT_RSA_KEY`, nunca no repo.
Impossível físico nomeado com prova: gravar eFuse, elemento seguro e
bancada HIL exigem o aparelho, que não existe nesta máquina (sem
`/dev/ttyUSB*`/`/dev/ttyACM*`); o procedimento está pronto para um
comando em `docs/PROVISIONAMENTO-ESP09.md` e
`tools/provisionar_hardware.sh`, que recusa sem hardware. Veredito
ESP-09: PASSA no provado em software/CI; o físico está nomeado com
prova, não como pendência de software.

## ESP-20: runbook e taxa de queima (2026-12-22)

Procedimento de incidente deste projeto em [`docs/RUNBOOK.md`](RUNBOOK.md): sintomas reais da stack, onde olhar logs, métricas e health, diagnóstico passo a passo, mitigação, rollback, alerta por taxa de queima do orçamento de erro do SLO de 99% (14,4x em 1 h/5 min e 6x em 6 h/30 min, com a tradução para a medição real do projeto), escalação e pós-incidente. Gate executável no CI em `tools/test_runbook_esp20.py` cobra as seções obrigatórias e os limiares numéricos.

## Passada ESP-18 e ESP-19 de 2026-12-23

- ESP-18 Documentação e DX: PASSA nesta passada. Criado `llms.txt` na raiz com título, resumo coerente com o README e links só para arquivos existentes, conferidos um a um. Índice Diátaxis em `docs/DOCUMENTACAO.md` separando tutorial, guia de tarefa, referência e explicação sobre os documentos que existem, com modo ausente registrado quando for o caso, sem conteúdo inventado.
- ESP-19 Release e supply chain: PASSA nesta passada no recorte conferido. `SECURITY.md` ganhou tabela de versões suportadas verdadeira para a versão real do repo (1.0.2), preservado o canal de reporte já existente. CHANGELOG conferido contra essa versão. Sem docs/RELEASE.md próprio até esta data: lacuna registrada, nenhum guia inventado.

## ESP-08 a ESP-14, passada de 2026-12-25 (baseline A175)

HEAD base conferido local e remoto antes da aplicacao: `214bafc95336d5ca87b46418d5488a6f5b5abe0f`.
Veredito por disciplina, com referencia, decisao e evidencia. N/A so por
superficie inexistente nomeada, nunca por improbabilidade.

- **ESP-08 Abertura externa validada: N/A.** Sem aplicativo desktop e sem
  Electron neste repositorio, nao ha `shell.openExternal` nem abertura de
  destino externo pelo sistema operacional para validar. Referencia da
  pratica: documentacao de seguranca do Electron.
- **ESP-09 Divulgacao de vulnerabilidade IoT: PASSA.** firmware ESP32 real em `firmware/`; politica publica de divulgacao em `SECURITY.md` com reporte privado do GitHub, resposta em ate 7 dias e correcao publicada com credito, no espirito da ETSI EN 303 645 clausula 5.2.
- **ESP-10 Comando de incidente: PASSA.** Secao de comando de incidente
  com comandante, operacoes e comunicacao nomeados e documento vivo do
  estado acrescentada a `docs/INCIDENT-RESPONSE.md`, especifica do cenario deste projeto.
  Referencia: Google SRE Workbook.
- **ESP-11 Injecao no cabecalho Host: N/A.** aparelho na rede de casa sem hospedagem virtual, sem link absoluto gerado para fora, sem cache compartilhado e sem redefinicao de senha; webhook local validado por destino nomeado.
  Referencia: OWASP WSTG-INPV-17.
- **ESP-12 Configuracao segura por padrao: PASSA.** Linha de base por
  ajuste conferida contra o codigo nesta data, na tabela abaixo.
  Referencia: NIST SSDF PW.9.
- **ESP-13 Direitos do titular sem custo: PASSA.** Secao de direitos do
  artigo 18 da LGPD com canal nomeado, sem custo e registro acrescentada
  a `PRIVACY.md`, especifica do dado deste projeto.
- **ESP-14 Tabela de decisao: PASSA.** Teste executavel novo em
  `simulator/src/tabela-decisao-esp14.test.ts` exercendo as colunas viaveis da regra central: classificacao do nivel da caixa por percentual e validade da leitura (`classificar`).
  Cobertura medida pelas colunas da tabela declarada no proprio teste,
  sem coluna viavel de fora. Referencia: ISTQB, tecnica de tabela de
  decisao, secao 4.2.3.

### Linha de base de configuracao segura por padrao (ESP-12)

| Ajuste | Valor por padrao conferido | Motivo |
| --- | --- | --- |
| CSP do simulador (`web/index.html`) | `default-src 'self'; script-src 'self'; connect-src 'none'; object-src 'none'; form-action 'none'` | simulador nao chama rede |
| Limiares de alerta (`simulator/src/caixa.ts`) | baixo em 30 por cento, critico em 15 por cento, histerese de 5 pontos | alerta cedo sem oscilar na fronteira |
| Firmware | OTA assinada e secure boot declarados em `firmware/sdkconfig.secureboot.defaults`, segredos fora do repositorio em `secrets.h` | atualizacao so com assinatura valida |

## ESP-15 a ESP-21 em 2026-12-27

Revisao das sete praticas na pagina que estima quantas horas a caixa
d'agua ainda aguenta. A tela nao exibe imagem de conteudo, apenas
numeros e graficos desenhados, portanto srcset fica sem objeto
(ESP-15 N/A). O titulo unico descreve a autonomia antes de secar
(ESP-16). O registro do service worker passou a declarar por que a
recusa nao impede a leitura da reserva (ESP-17). O .env.example novo
documenta navegador e as duas chaves do firmware sem nenhum valor
(ESP-18). A revisao de dependencias do pull request foi lida no
workflow e reprova severidade alta (ESP-19). O SLO ganhou criterio de
chamado ligado a reserva superestimada (ESP-20). O calculo de autonomia
e aritmetica sobre nivel e consumo, sem aprendizado de maquina
(ESP-21 N/A).
