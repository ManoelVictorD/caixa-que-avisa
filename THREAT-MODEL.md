# Threat model — Caixa que Avisa

Aparelho doméstico que mede nível de água e alerta na rede de casa.
Ativos: credenciais do Wi-Fi e segredos do dono, integridade do
alerta (não apitar falso nem calar no corte real), privacidade do
hábito de consumo da casa. Fora de escopo: atacante com acesso físico
prolongado ao ESP32 (flash lida por USB) — mitigação é segredo fora
do repositório e troca em incidente, não promessa de cofre.

## Ameaças e controles (trilha IoT — baseline A62)

| Ameaça | Controle |
|---|---|
| Credencial padrão de fábrica explorada na LAN | Nenhuma existe: sem `secrets.h` não há Wi-Fi, web nem OTA; token de escrita e senha OTA definidos pelo dono, vazio = desligado (fail-closed) |
| Webhook redirecionado para fora (SSRF/exfiltração) | Parsing real de URL: só `http://` para localhost/`*.local`/IPv4 privado, userinfo recusado, teste nativo de hosts disfarçados (`test_local_url`) |
| Alerta forjado ou repetido (replay) na LAN | HMAC-SHA256 sobre `<timestamp>.<nonce>.<corpo>`, nonce monotônico persistido antes do envio, janela de 5 min no receptor (`docs/alerta-local.md`) |
| JSON injetado pelo nome da caixa | Escape JSON real, valor inválido vira `null`, buffer pequeno recusa em vez de enviar cortado (`test_webhook`) |
| Interface web do aparelho abusada | Só LAN, cabeçalhos de segurança, sem CORS, leitura (`/`, `/api/status`) e escrita (`/api/silenciar`) só com `DEVICE_TOKEN` (`X-Device-Token` ou Basic, senha = token), 404 JSON sem vazar caminho |
| Token adivinhado por oráculo de tempo na LAN | Comparação em tempo constante no núcleo puro (`firmware/src/token.h`, `test_token`): sem saída antecipada, comprimento na acumulação; sem token definido, 403 sem dado (fail-closed) |
| Hábito da casa lido por qualquer aparelho da LAN | Status/página autenticados desde 18/12/2026 (parecer ESP-05): nível, autonomia e cortes exigem o token; recusa não vaza estado nem nível |
| OTA com imagem trocada | OTA só na LAN e só com senha do dono; produção pede secure boot v2 + flash encryption + imagem assinada (ESP-IDF) — o build Arduino de bancada declara esse limite em vez de fingir assinatura |
| Sensor enganado (eco perdido, respingo, travado) | Mediana de 5 ecos, zona morta/alcançe recusados, sem leitura nunca vira número, nível idêntico >6 h sinalizado como travado |
| Alerta oscilando na fronteira (fadiga) | Histerese 30/35% e 15/20%; buzzer só no crítico/sem sensor; silêncio de 30 min por botão/token |
| Corte inventado vendido como fato | Corte é inferido do nível e rotulado `inferido` em registro, relatório e status |
| Hábito de consumo vazando | Sem nuvem, sem telemetria, sem conta; simulador roda só no navegador (CSP `connect-src 'none'`) |
| Segredo no repositório | `secrets.h` no `.gitignore`, Gitleaks com `[extend] useDefault`, TruffleHog verificado, secret scanning + push protection |
| Cadeia de suprimentos (CI/deps) | Actions por SHA + `actions.lock`, Dependabot com cooldown, Socket, Trivy, Semgrep, SBOM, Scorecard, dependency review |
| Relógio virando (millis 32 bits, ~49,7 dias) | Relógio monotônico de 64 bits testado em host (`test_monotonic`) |
| Apagão apagando a prova | Anel de cortes e nonce na NVS; estado restaurado na religação |

## Catálogos (A57–A64)

OWASP IoT Top 10 e ETSI EN 303 645 cobertos nos itens acima
(credencial única, interface insegura, atualização, privacidade);
ASVS aplicado à interface web local e ao simulador (A58); sem
LLM/agente (A59 N/A por superfície inexistente); KEV/inventário via
Dependabot + frescor PlatformIO semanal (A60); proveniência por
SBOM e Actions pinadas (A61); humano/físico: instalação fora da
caixa d'água e troca de segredos em incidente (A63); detecção
exercitada: canário A49, uptime do site, ZAP semanal (A64).

## Residuais declarados

- HTTP puro na LAN para webhook e interface: o nível exige o token,
  mas o token trafega em claro — quem captura o tráfego da rede de
  casa captura a credencial. TLS termina na automação local se o
  dono quiser; rede de convidados/VLAN separada reduz a exposição.
  Assinatura HMAC protege integridade/autenticidade do alerta, não
  confidencialidade.
- Sem bancada física neste nascimento: HIL, boot em hardware e
  calibração real são GAP nomeado na matriz de testes, com a lógica
  provada em host e o build ESP32 verde no CI.
- Autonomia é projeção por consumo médio, não garantia.

<!-- Canário de detecção (baseline A49): URL plantada de propósito;
     nunca acesse. -->
https://jaw96j55sn6cunjbv5djbls26.canarytokens.com/images/traffic/jaw96j55sn6cunjbv5djbls26/index.html
