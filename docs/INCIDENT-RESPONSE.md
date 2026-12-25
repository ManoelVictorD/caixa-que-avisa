# Resposta a incidente — Caixa que Avisa

1. **Segredo vazou** (secrets.h commitado, token exposto): troque
   Wi-Fi/token/senha OTA/segredo do webhook no aparelho e no
   receptor; o nonce antigo não volta a valer porque o segredo muda.
2. **Aparelho se comportando estranho na LAN**: desligue da tomada,
   regrave o firmware por USB a partir deste repositório
   (`pio run -e esp32dev -t upload`) e só religue com segredos novos.
3. **Alerta falso repetido**: confira calibração e posição do sensor
   (jato de recarga na frente da cápsula); o registro de cortes é
   inferido e pode refletir sensor travado — sinalizado no status.
4. **Vulnerabilidade no código**: reporte pelo Private Vulnerability
   Reporting (SECURITY.md); correção sai com teste de regressão.
5. **Site do simulador**: é estático e sem dado de visitante; em
   incidente, republicar a partir do `main` limpo restaura o estado.

## Comando de incidente (ESP-10, 2026-12-25)

Neste projeto o incidente pode estar na tampa da caixa d'água, não no
site. Um ESP32 com sensor ultrassônico mede o nível, projeta a autonomia
em horas e avisa por LED, buzzer e rede de casa aos 30% e aos 15%, com
histerese. Se o alerta some, a casa só descobre o corte quando a
torneira falha. Os papéis nomeados do Google SRE Workbook são aplicados
ao aparelho, ao firmware e ao simulador publicado.

| Momento | Sinal concreto | Primeira atitude |
| --- | --- | --- |
| Declaração | Nível travado, salto impossível entre leituras ou silêncio do buzzer abaixo de 15% | Tratar a caixa como sem medição e conferir o nível à mão |
| Declaração | Aparelho desconhecido na rede de casa ou webhook recusado por assinatura e nonce | Cortar webhook e acesso web do aparelho |
| Declaração | Relato pelo Private Vulnerability Reporting do GitHub | Abrir o documento vivo e preservar versão e registros |
| Contenção | Suspeita de firmware ou segredo comprometido | Desligar OTA, trocar segredos e regravar firmware conhecido |
| Reversão | Leitura volta a acompanhar o nível real | Testar os limiares de 30% e 15% antes de confiar de novo |

Comandante do incidente: Manoel Victor Duarte, dono da decisão de
desligar funções do aparelho, revogar segredo ou publicar firmware
corrigido. Operações: o mantenedor com apoio da Pôti, lendo registros de
corte guardados na memória do aparelho, conferindo sensor, histerese e
autonomia projetada, e preparando a correção com teste de regressão.
Comunicação: o mantenedor, respondendo ao relato em até sete dias como
está no `SECURITY.md` e avisando a casa, em linguagem direta, se o
aviso de caixa vazia está ou não confiável naquele momento.

O que está em risco é concreto: o segredo de Wi-Fi e os tokens guardados
fora do git em `secrets.h`, a assinatura HMAC-SHA256 do webhook local e,
acima de tudo, a confiança no alerta. Contenção física vem antes da
correção elegante: conferir a água à mão, economizar como se estivesse
no limiar baixo e só então mexer em código. Reversão é regravar a versão
íntegra conhecida, trocar segredo vazado no roteador e no aparelho, e
provar LED, buzzer e aviso de rede nos dois limiares. O simulador
estático, sem dado de visitante, republica-se do `main` limpo.

Documento vivo do estado: nota única com leitura do sensor, nível real
conferido, versão do firmware, horários de corte e de alerta, decisão do
comandante e prova dos testes de limiar, atualizada até o encerramento.
