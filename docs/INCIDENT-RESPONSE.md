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

Referencia: Google SRE Workbook, gestao de incidente com papeis nomeados.
Cenario deste projeto: firmware da caixa d'agua com alerta suprimido, segredo de Wi-Fi ou token vazado, ou aparelho estranho na rede de casa.

- **Comandante do incidente:** Manoel Victor Duarte, mantenedor. Decide
  conter, reverter ou despublicar, e declara o fim do incidente. Se ele
  estiver indisponivel, ninguem publica correcao em nome do projeto: o
  estado seguro e conter e aguardar, nunca improvisar publicacao.
- **Operacoes:** quem executa a contencao e a correcao, hoje o proprio
  mantenedor com apoio da Poti. Registra cada acao com horario e HEAD.
- **Comunicacao:** quem avisa quem reportou e, se houver dado de terceiro
  envolvido, prepara a comunicacao devida. Hoje o mantenedor, pelo canal
  do `SECURITY.md`, sem prometer prazo que nao possa cumprir.
- **Documento vivo do estado:** uma unica nota do incidente com sintoma,
  alcance, decisoes, horarios e HEAD afetado e corrigido, atualizada a
  cada mudanca de estado ate o encerramento. Sem documento vivo, o
  incidente nao esta sob comando.
