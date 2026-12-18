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
