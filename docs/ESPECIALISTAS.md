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
| ESP-09 | IoT/embarcado | PASSA | baseline/arsenal da disciplina → JSN-SR04T, mediana de ecos, histerese, NVS, LED/buzzer, webhook HMAC; HIL nomeado |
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
