# Runbook de operação: Caixa que Avisa

Superfície: firmware ESP32 em `firmware/` (PlatformIO, sensor ultrassônico JSN-SR04T na tampa da caixa d'água, alerta local em LED e buzzer nos limiares de 30% e 15% com histerese), simulador em `simulator/` e painel web em `web/` publicado no GitHub Pages. O alerta que protege a casa é local e funciona sem internet.

Este runbook é o procedimento de incidente deste projeto (ESP-20,
observabilidade e incidente). O objetivo de disponibilidade e o
orçamento de erro estão em `docs/SLO.md`; a resposta a incidente de
segurança, quando existir, está em `docs/INCIDENT-RESPONSE.md`.

## Sintomas e primeiros sinais

- Painel publicado fora do ar ou sem os assets do aplicativo, com uptime vermelho.
- Nível travado num valor, autonomia em horas absurda ou leitura oscilando na fronteira dos limiares de 30% e 15%.
- Alerta local não dispara ao cruzar o limiar, dispara sem parar ou o buzzer e o LED discordam do painel.
- Aparelho reinicia sozinho, perde o registro de cortes da rede ou recusa atualização OTA assinada.
- Simulador e firmware discordam do mesmo cenário: um dos dois está errado e o teste nativo precisa dizer qual.

## Onde olhar: logs, métricas e health

- Actions: `uptime.yml` (painel, horário), `ci.yml` (testes nativos do firmware, simulador, web), `frescor-firmware.yml` e `pages.yml`.
- Bancada: log serial do ESP32, leitura crua do JSN-SR04T e estado dos limiares; sem aparelho, o simulador em `simulator/` reproduz o cenário.
- Firmware: `firmware/src/caixa.cpp`, `firmware/src/main.cpp` e os testes em `firmware/test/` rodados com `pio test -e native`.
- Painel: console do navegador e `web/`; documentos `docs/FIRMWARE.md`, `docs/alerta-local.md` e `docs/ligacao.md`.
- Alerta nunca fecha por silêncio: só fecha com a recuperação
  verificada ao vivo, do mesmo jeito que um usuário veria.

## Diagnóstico passo a passo

1. Separe as camadas: o painel caiu, o aparelho errou a leitura ou o alerta local falhou? Cada uma tem dono e correção diferentes.
2. Reproduza o cenário no simulador com os mesmos valores; se o simulador acerta e o aparelho erra, suspeite de sensor, fiação (TRIG no GPIO 5, alimentação de 5 V) e eco espúrio.
3. Confira histerese e limiares no log serial cruzando 30% e 15% nos dois sentidos, sem tocar no código antes de registrar o comportamento.
4. Se reinicia, leia o motivo do reset no log serial e confira fonte, brownout e a partição OTA ativa em `firmware/partitions_ota_ab.csv`.
5. Registre versão do firmware, HEAD, horário e leitura crua no início do incidente.

## Mitigação

- Painel quebrado: rollback da publicação web; o alerta local continua valendo e não depende do painel.
- Leitura errada em campo: volte o firmware para a última versão boa pela partição OTA anterior, conforme o rollback abaixo, e investigue em bancada.
- Alerta local falhando: trate como o incidente mais grave deste projeto, avise quem usa o aparelho e só feche com teste cruzando os limiares nos dois sentidos.
- Contenha antes de corrigir a causa: serviço de pé com a última
  versão boa vale mais que diagnóstico rápido com o serviço fora.

## Rollback

O procedimento completo está em `docs/ROLLBACK.md`. Resumo de
incidente: identifique a última versão boa pelo histórico de
publicações e Releases, volte para ela sem apagar dado local de
usuário, confirme ao vivo como espectador e só então investigue a
versão quebrada fora do ar. Rollback não é correção: a causa volta
como item rastreado com teste de regressão antes de republicar.

## Alerta por taxa de queima do orçamento de erro

SLO vigente em `docs/SLO.md`: 99% em janela móvel de 30 dias, ou
seja, orçamento de erro de 1% das verificações. A taxa de queima é
a taxa de erro observada dividida por 1%: queima de 1x consome o
orçamento exatamente no ritmo do mês; acima disso, o orçamento
acaba antes do fim da janela.

SLI medido: verificações horárias do workflow `.github/workflows/uptime.yml` sobre o painel publicado https://manoelvictord.github.io/caixa-que-avisa/.

| Severidade | Queima | Janela longa | Janela curta | Orçamento consumido | Ação |
|---|---|---|---|---|---|
| Página imediata | 14,4x | 1 h | 5 min | 2% em 1 h | acordar o dono e mitigar agora |
| Página | 6x | 6 h | 30 min | 5% em 6 h | mitigar no mesmo turno |
| Ticket | 3x | 24 h | 2 h | 10% em 24 h | corrigir com prazo no dia seguinte |
| Ticket | 1x | 3 dias | 6 h | 10% em 3 dias | planejar a correção na semana |

A janela curta confirma que a queima continua agora e evita alerta
por um pico já resolvido: as duas janelas precisam estar acima do
limiar ao mesmo tempo. Com SLO de 99%, queima de 14,4x significa
taxa de erro de 14,4% sustentada; 6x significa 6%; 3x significa 3%.

Tradução para a medição real deste projeto: com probe horário são cerca de 720 verificações no mês e o orçamento de 1% tolera cerca de 7 falhas do painel. O alerta local do aparelho não entra nessa conta: falha de alerta local relatada ou vista em bancada é incidente imediato, sem esperar taxa de queima, porque o dano é a caixa secar sem aviso.

Orçamento estourado no mês congela publicação de funcionalidade
nova até a confiabilidade voltar: só entra correção de incidente,
segurança e dado errado, registrada no CHANGELOG.

## Escalação

- Dono do projeto: Manoel Victor Duarte. Incidente de página
  imediata, veredito ou dado errado no ar e suspeita de segurança
  sobem para ele na hora, com sintoma, horário da primeira falha,
  HEAD publicado e o que já foi tentado.
- Quem detectar abre issue no repositório com esses quatro dados e
  mantém a issue como registro único do incidente até o fechamento.
- Suspeita de segurança segue também `SECURITY.md` e, quando
  existir, `docs/INCIDENT-RESPONSE.md`, sem esperar o fim do
  diagnóstico de disponibilidade.

## Pós-incidente

Sem culpa e na mesma passada do fechamento: causa, impacto com
horário de início e fim, orçamento de erro consumido, correção
aplicada, teste de regressão que reprova o defeito antigo e trava
nova no checklist ou no CI quando o defeito puder voltar. O resumo
vai para a issue do incidente e para o CHANGELOG quando o usuário
foi afetado. Se o runbook não cobriu o caso, ele é atualizado no
mesmo commit da correção.
