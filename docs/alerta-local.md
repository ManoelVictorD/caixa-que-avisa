# Alerta local assinado — Caixa que Avisa

O aparelho **não** fala com a internet nem guarda credencial de
mensageiro. Quando o nível entra em baixo/crítico (ou o sensor some),
ele faz um POST para um endereço **da rede de casa** — por exemplo o
Home Assistant — que repassa ao WhatsApp/Telegram da família com as
credenciais que já moram lá.

## Contrato

- URL em `ALERT_WEBHOOK_URL` (secrets.h): só `http://` para
  `localhost`, `*.local` ou IPv4 privado (10/8, 172.16/12,
  192.168/16, 127/8). Userinfo, host público e https são recusados
  por parsing real (`firmware/src/local_url.h`): quem precisa de TLS
  termina na automação local.
- Sem `ALERT_WEBHOOK_SECRET`, **nada sai** (fail-closed).
- Cabeçalhos: `X-Caixa-Timestamp`, `X-Caixa-Nonce` (monotônico,
  persistido na NVS antes do envio) e `X-Caixa-Signature:
  sha256=<HMAC-SHA256 de "<timestamp>.<nonce>.<corpo>">`.
- O receptor deve: conferir o HMAC, rejeitar timestamp fora de
  ±5 min e nonce já visto (anti-replay).
- Corpo JSON: `evento` (`nivel-baixo`, `nivel-critico`,
  `voltou-normal`, `sem-sensor`, `sensor-voltou`), `caixa`,
  `litros`, `percentual`, `autonomia_h` (null sem estimativa),
  `horario`, `timestamp_epoch`, `nonce`, `texto` pronto para
  repassar.

Exemplo de texto: "Caixa que Avisa: nivel-critico em Caixa d'água de
casa (120 L, 12%). Confira a rede e economize."
