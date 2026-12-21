// caixa-que-avisa — firmware ESP32 (framework Arduino, PlatformIO).
//
// Sensor ultrassônico (JSN-SR04T, à prova d'água) na tampa da caixa
// mede a distância até a lâmina; o núcleo (caixa.h) vira litros pela
// geometria, estima consumo, projeta autonomia em horas e alerta com
// histerese (LED + buzzer) ANTES de secar. Cortes da rede inferidos
// ficam num anel na NVS (sobrevive ao apagão). Interface web só na
// rede de casa; webhook local assinado repassa o alerta à automação
// da casa (docs/alerta-local.md). Sem rede, apita e registra igual.
//
// Segurança: nenhuma credencial padrão. Sem secrets.h não há Wi-Fi,
// web nem OTA. Ler status/página e silenciar pela web exigem
// DEVICE_TOKEN (cabeçalho X-Device-Token ou Basic com o token como
// senha), conferido em tempo constante; sem token definido as
// rotas respondem 403 sem dado nenhum (fail-closed). OTA exige
// OTA_PASSWORD; webhook sem segredo não sai.
#include <Arduino.h>
#include <esp_task_wdt.h>
#include "esp09_guard.h"
#include "esp09_ota.h"
#include <ArduinoOTA.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>
#include <psa/crypto.h>
#include <time.h>

#include "caixa.h"
#include "local_url.h"
#include "monotonic.h"
#include "token.h"
#include "webhook.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID ""
#define WIFI_PASSWORD ""
#define CAIXA_NOME "Caixa d'agua"
#define CAIXA_CILINDRICA 1
#define CAIXA_ALTURA_UTIL_CM 100.0f
#define CAIXA_DIAMETRO_CM 113.0f
#define CAIXA_LARGURA_CM 100.0f
#define CAIXA_COMPRIMENTO_CM 125.0f
#define SENSOR_ALTURA_CM 110.0f
#define DEVICE_TOKEN ""
#define OTA_PASSWORD ""
#define ALERT_WEBHOOK_URL ""
#define ALERT_WEBHOOK_SECRET ""
#endif

namespace {
constexpr int kPinTrig = 5;      // JSN-SR04T TRIG
constexpr int kPinEcho = 18;     // JSN-SR04T ECHO (divisor 1k/2k p/ 3,3 V)
constexpr int kPinLedOk = 25;    // verde: nível tranquilo
constexpr int kPinLedAlerta = 14;  // laranja boia: baixo/crítico/sem sensor
constexpr int kPinBuzzer = 26;
constexpr int kPinBotao = 27;    // silencia o buzzer por 30 min
constexpr uint64_t kIntervaloLeituraMs = 60000;
constexpr uint64_t kSilencioMs = 30ULL * 60 * 1000;
constexpr int kAmostras = 5;

const caixa::Geometria kGeo{CAIXA_CILINDRICA != 0, CAIXA_ALTURA_UTIL_CM,
                            CAIXA_DIAMETRO_CM, CAIXA_LARGURA_CM,
                            CAIXA_COMPRIMENTO_CM};

Preferences prefs;
WebServer server(80);
caixa::MonotonicClock relogio;
caixa::AlertaTracker alerta;
caixa::ConsumoTracker consumo;
caixa::CorteTracker cortes;
uint64_t ultima_leitura_ms = 0;
uint64_t silencio_ate_ms = 0;
bool tem_leitura = false;
float ultimos_litros = 0;
float ultimo_pct = 0;
bool web_ligada = false;

String HorarioIso() {
  time_t agora = time(nullptr);
  if (agora < 1700000000) return String("sem-horario-ntp");
  char buf[32];
  struct tm tmv;
  localtime_r(&agora, &tmv);
  strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%S-03:00", &tmv);
  return String(buf);
}

// Uma rajada de ecos: mediana das alturas válidas (ruído de respingo
// e eco perdido não viram nível). false = rajada inteira perdida.
bool LerLitros(float* litros) {
  float alturas[kAmostras];
  bool validas[kAmostras];
  for (int i = 0; i < kAmostras; ++i) {
    digitalWrite(kPinTrig, LOW);
    delayMicroseconds(2);
    digitalWrite(kPinTrig, HIGH);
    delayMicroseconds(10);
    digitalWrite(kPinTrig, LOW);
    const unsigned long pulso_us = pulseIn(kPinEcho, HIGH, 30000);
    // Velocidade do som ≈ 343 m/s: distância = pulso/2 × 0,0343 cm/µs.
    const float distancia_cm = pulso_us == 0 ? NAN : pulso_us * 0.01715f;
    validas[i] = caixa::AlturaDeDistancia(distancia_cm, SENSOR_ALTURA_CM,
                                          kGeo, &alturas[i]);
    delay(60);  // eco anterior dissipa antes do próximo disparo
  }
  float altura = 0;
  if (!caixa::Mediana(alturas, validas, kAmostras, &altura)) return false;
  *litros = caixa::LitrosPorAltura(altura, kGeo);
  return true;
}

void RegistrarCorte() {
  uint32_t idx = prefs.getUInt("corte_idx", 0);
  char chave[16];
  snprintf(chave, sizeof(chave), "corte_%u", idx % 32);
  char valor[224];
  snprintf(valor, sizeof(valor),
           "{\"fim\":\"%s\",\"duracao_min\":%llu,\"menor_pct\":%.1f,"
           "\"inferido\":true}",
           HorarioIso().c_str(),
           static_cast<unsigned long long>(
               cortes.ultimo_fechado_duracao_ms / 60000),
           static_cast<double>(cortes.ultimo_fechado_menor_pct));
  prefs.putString(chave, valor);
  prefs.putUInt("corte_idx", idx + 1);
  prefs.putUInt("corte_total", cortes.total_cortes);
}

String AssinarHmac(const String& base) {
  unsigned char mac[32];
  size_t mac_len = 0;
  const char* segredo = ALERT_WEBHOOK_SECRET;
  if (psa_crypto_init() != PSA_SUCCESS) return String();
  psa_key_attributes_t attrs = PSA_KEY_ATTRIBUTES_INIT;
  psa_set_key_usage_flags(&attrs, PSA_KEY_USAGE_SIGN_MESSAGE);
  psa_set_key_algorithm(&attrs, PSA_ALG_HMAC(PSA_ALG_SHA_256));
  psa_set_key_type(&attrs, PSA_KEY_TYPE_HMAC);
  psa_key_id_t chave = 0;
  psa_status_t st = psa_import_key(
      &attrs, reinterpret_cast<const uint8_t*>(segredo), strlen(segredo),
      &chave);
  psa_reset_key_attributes(&attrs);
  if (st != PSA_SUCCESS) return String();
  st = psa_mac_compute(chave, PSA_ALG_HMAC(PSA_ALG_SHA_256),
                       reinterpret_cast<const uint8_t*>(base.c_str()),
                       base.length(), mac, sizeof(mac), &mac_len);
  psa_destroy_key(chave);
  if (st != PSA_SUCCESS || mac_len != sizeof(mac)) return String();
  char hex[65];
  for (int i = 0; i < 32; ++i) snprintf(hex + i * 2, 3, "%02x", mac[i]);
  return String("sha256=") + hex;
}

void EnviarAlerta(const char* evento) {
  if (strlen(ALERT_WEBHOOK_URL) == 0 || strlen(ALERT_WEBHOOK_SECRET) == 0) return;
  if (!caixa::IsLocalUrl(ALERT_WEBHOOK_URL)) return;
  if (WiFi.status() != WL_CONNECTED) return;
  const uint64_t nonce = prefs.getULong64("alerta_nonce", 0) + 1;
  prefs.putULong64("alerta_nonce", nonce);  // gravado antes: nunca repete
  const time_t agora = time(nullptr);
  const int64_t timestamp =
      agora >= 1700000000 ? static_cast<int64_t>(agora) : 0;
  float lph = 0;
  float autonomia = 0;
  const bool tem_autonomia = tem_leitura && consumo.LitrosPorHora(&lph) &&
                             caixa::AutonomiaHoras(ultimos_litros, lph,
                                                   &autonomia);
  char corpo[640];
  if (!caixa::MontarPayloadAlerta(corpo, sizeof(corpo), evento, CAIXA_NOME,
                                  tem_leitura, ultimos_litros, ultimo_pct,
                                  tem_autonomia, autonomia,
                                  HorarioIso().c_str(), timestamp, nonce)) {
    return;
  }
  char base[768];
  if (!caixa::MontarBaseAssinatura(base, sizeof(base), timestamp, nonce,
                                   corpo)) {
    return;
  }
  const String assinatura = AssinarHmac(String(base));
  if (assinatura.isEmpty()) return;  // sem assinatura, nada sai
  HTTPClient http;
  http.setTimeout(5000);
  if (!http.begin(ALERT_WEBHOOK_URL)) return;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Caixa-Timestamp",
                 String(static_cast<long long>(timestamp)));
  http.addHeader("X-Caixa-Nonce",
                 String(static_cast<unsigned long long>(nonce)));
  http.addHeader("X-Caixa-Signature", assinatura);
  http.POST(reinterpret_cast<uint8_t*>(corpo), strlen(corpo));
  http.end();
}

const char* EstadoTexto() {
  if (!tem_leitura) return "sem-sensor";
  switch (alerta.estado) {
    case caixa::Estado::kCritico: return "critico";
    case caixa::Estado::kBaixo: return "baixo";
    default: return "normal";
  }
}

void CabecalhosSeguranca() {
  server.sendHeader("X-Content-Type-Options", "nosniff");
  server.sendHeader("X-Frame-Options", "DENY");
  server.sendHeader("Cache-Control", "no-store");
  server.sendHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; "
      "form-action 'self'");
}

// Autenticação da interface local: DEVICE_TOKEN pelo cabeçalho
// X-Device-Token (automação) ou Basic com o token como senha
// (navegador). Sem token definido, nada autoriza (fail-closed,
// coerente com a rota de silenciar desde o nascimento).
bool Autorizado() {
  if (strlen(DEVICE_TOKEN) == 0) return false;
  if (caixa::TokenConfere(DEVICE_TOKEN,
                          server.header("X-Device-Token").c_str())) {
    return true;
  }
  return caixa::BasicConfere(server.header("Authorization").c_str(),
                             DEVICE_TOKEN);
}

// Recusa de leitura sem vazar dado da casa: com token definido,
// 401 + desafio Basic (o navegador pede a senha); sem token, 403
// seco — a rota está desligada, pedir senha seria teatro.
void RecusarLeitura(bool pagina) {
  CabecalhosSeguranca();
  const bool tem_token = strlen(DEVICE_TOKEN) > 0;
  if (tem_token) {
    server.sendHeader("WWW-Authenticate",
                      "Basic realm=\"Caixa que Avisa\", charset=\"UTF-8\"");
  }
  if (pagina) {
    server.send(
        tem_token ? 401 : 403, "text/html; charset=utf-8",
        "<!doctype html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"
        "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
        "<title>Caixa que Avisa</title></head><body><h1>Caixa que Avisa</h1>"
        "<p>Acesso restrito: informe o token do aparelho (senha do "
        "navegador ou cabeçalho X-Device-Token).</p></body></html>");
  } else {
    server.send(tem_token ? 401 : 403, "application/json",
                "{\"erro\":\"nao autorizado\"}");
  }
}

void RotaStatus() {
  if (!Autorizado()) {
    RecusarLeitura(false);
    return;
  }
  float lph = 0;
  float autonomia = 0;
  const bool tem_autonomia = tem_leitura && consumo.LitrosPorHora(&lph) &&
                             caixa::AutonomiaHoras(ultimos_litros, lph,
                                                   &autonomia);
  char corpo[512];
  snprintf(corpo, sizeof(corpo),
           "{\"caixa\":\"%s\",\"estado\":\"%s\",\"litros\":%s,"
           "\"percentual\":%s,\"autonomia_h\":%s,\"cortes_total\":%u,"
           "\"corte_aberto\":%s,\"nivel_travado\":%s,\"horario\":\"%s\"}",
           CAIXA_NOME, EstadoTexto(),
           tem_leitura ? String(ultimos_litros, 0).c_str() : "null",
           tem_leitura ? String(ultimo_pct, 1).c_str() : "null",
           tem_autonomia ? String(autonomia, 1).c_str() : "null",
           cortes.total_cortes, cortes.corte_aberto ? "true" : "false",
           cortes.nivel_travado ? "true" : "false", HorarioIso().c_str());
  CabecalhosSeguranca();
  server.send(200, "application/json", corpo);
}

void RotaPagina() {
  if (!Autorizado()) {
    RecusarLeitura(true);
    return;
  }
  CabecalhosSeguranca();
  String pagina =
      "<!doctype html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"
      "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
      "<title>Caixa que Avisa</title><style>body{font-family:system-ui;"
      "background:#f7ecd7;color:#07304a;margin:2rem}strong{font-size:2rem}"
      "</style></head><body><h1>Caixa que Avisa</h1><p>Estado: <strong>";
  pagina += EstadoTexto();
  pagina += "</strong></p><p>";
  pagina += tem_leitura
                ? String(ultimos_litros, 0) + " L (" + String(ultimo_pct, 0) +
                      "%)"
                : String("Sem leitura do sensor");
  pagina += "</p><p>Detalhes em <a href=\"/api/status\">/api/status</a>. "
            "Interface só da rede de casa.</p></body></html>";
  server.send(200, "text/html; charset=utf-8", pagina);
}

void RotaSilenciar() {
  // Sem token definido, a rota nem existe na prática (fail-closed);
  // com token, a conferência é em tempo constante (token.h).
  if (!Autorizado()) {
    CabecalhosSeguranca();
    server.send(403, "application/json", "{\"erro\":\"token invalido\"}");
    return;
  }
  silencio_ate_ms = relogio.total_ms + kSilencioMs;
  CabecalhosSeguranca();
  server.send(200, "application/json", "{\"silenciado_min\":30}");
}

void AtualizarSaidas(uint64_t agora_ms) {
  const bool ok = tem_leitura && alerta.estado == caixa::Estado::kNormal;
  digitalWrite(kPinLedOk, ok ? HIGH : LOW);
  digitalWrite(kPinLedAlerta, ok ? LOW : HIGH);
  const bool apitar = !ok && agora_ms >= silencio_ate_ms;
  // Bipes curtos no crítico, contínuo desligado no baixo (LED basta):
  // buzzer só no crítico/sem sensor para não virar ruído ignorado.
  const bool grave = !tem_leitura ||
                     alerta.estado == caixa::Estado::kCritico;
  digitalWrite(kPinBuzzer, apitar && grave ? HIGH : LOW);
}
}  // namespace

// ESP-09 (2026-12-21): sequencia monotonica de versao persistida em
// NVS (anti-rollback). Downgrade detectado na partida fica registrado
// e sinalizado; a recusa na instalacao exige OTA assinado A/B e
// secure boot em hardware, aberto nomeado em docs/ESPECIALISTAS.md.
// O alerta local nunca e desligado por isto: aparelho de seguranca
// mudo e pior que aparelho em versao antiga sinalizada.
static constexpr uint32_t kFirmwareSeqEsp09 = 2;
static bool g_downgrade_detectado_esp09 = false;
static uint8_t g_medicao_esp09[32] = {};
static void VerificarAntiRollbackEsp09() {
  Preferences prefs_esp09;
  prefs_esp09.begin("esp09", false);
  const uint32_t persistida = prefs_esp09.getUInt("fw_seq", 0);
  if (caixa::DecidirVersao(kFirmwareSeqEsp09, persistida) ==
      caixa::DecisaoVersao::kDowngradeRecusado) {
    g_downgrade_detectado_esp09 = true;
    Serial.println("ESP-09: downgrade recusado, sequencia persistida maior");
  }
  // A sequencia persistida so avanca na confirmacao de saude da
  // imagem (Esp09OtaSaudeTick no loop): imagem nova que nao
  // confirma retorna a anterior sem virar downgrade.
  prefs_esp09.end();
  Serial.printf("ESP-09: sequencia %u, downgrade detectado: %s\n",
                static_cast<unsigned>(kFirmwareSeqEsp09),
                g_downgrade_detectado_esp09 ? "sim" : "nao");
  char particao_esp09[17] = "desconhecida";
  uint8_t hash_imagem_esp09[32] = {};
  caixa::ota_aparelho::ParticaoAtiva(particao_esp09, sizeof(particao_esp09));
  caixa::ota_aparelho::HashImagemAtiva(hash_imagem_esp09);
  caixa::MedirFirmwareCompleta("caixa-que-avisa", kFirmwareSeqEsp09, "producao",
                              particao_esp09, hash_imagem_esp09,
                              g_medicao_esp09);
  Serial.printf("ESP-09: medicao %02x%02x%02x%02x\n", g_medicao_esp09[0],
                g_medicao_esp09[1], g_medicao_esp09[2], g_medicao_esp09[3]);
}

void setup() {
  // Watchdog de tarefa (ESP-09): loop travado por mais de 30 s
  // reinicia o aparelho em vez de congelar o alerta local.
#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3
  esp_task_wdt_config_t wdt_cfg_esp09 = {.timeout_ms = 30000,
                                         .idle_core_mask = 0,
                                         .trigger_panic = true};
  esp_task_wdt_init(&wdt_cfg_esp09);
#else
  esp_task_wdt_init(30, true);
#endif
  esp_task_wdt_add(nullptr);
  VerificarAntiRollbackEsp09();
  pinMode(kPinTrig, OUTPUT);
  pinMode(kPinEcho, INPUT);
  pinMode(kPinLedOk, OUTPUT);
  pinMode(kPinLedAlerta, OUTPUT);
  pinMode(kPinBuzzer, OUTPUT);
  pinMode(kPinBotao, INPUT_PULLUP);
  prefs.begin("caixa-que-avisa", false);
  cortes.capacidade = caixa::CapacidadeLitros(kGeo);
  cortes.total_cortes = prefs.getUInt("corte_total", 0);
  if (strlen(WIFI_SSID) > 0) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    configTime(-3 * 3600, 0, "pool.ntp.br", "time.google.com");
    // O WebServer só coleta Authorization por padrão; sem registrar
    // X-Device-Token aqui, server.header() voltaria sempre vazio e
    // nenhuma automação conseguiria autenticar pelo cabeçalho.
    static const char* kCabecalhosColetados[] = {"X-Device-Token"};
    server.collectHeaders(kCabecalhosColetados, 1);
    server.on("/", HTTP_GET, RotaPagina);
    server.on("/api/status", HTTP_GET, RotaStatus);
    server.on("/api/silenciar", HTTP_POST, RotaSilenciar);
    server.onNotFound([]() {
      CabecalhosSeguranca();
      server.send(404, "application/json", "{\"erro\":\"nao encontrado\"}");
    });
    server.begin();
    web_ligada = true;
    if (strlen(OTA_PASSWORD) > 0) {
      ArduinoOTA.setHostname("caixa-que-avisa");
      ArduinoOTA.setPassword(OTA_PASSWORD);
      ArduinoOTA.begin();
    }
  }
}

void loop() {
  caixa::ota_aparelho::Esp09OtaSaudeTick(kFirmwareSeqEsp09);
  esp_task_wdt_reset();
  const uint64_t agora_ms = relogio.Update(millis());
  if (web_ligada) {
    server.handleClient();
    if (strlen(OTA_PASSWORD) > 0) ArduinoOTA.handle();
  }
  if (digitalRead(kPinBotao) == LOW) silencio_ate_ms = agora_ms + kSilencioMs;
  if (ultima_leitura_ms != 0 &&
      agora_ms - ultima_leitura_ms < kIntervaloLeituraMs) {
    delay(50);
    return;
  }
  ultima_leitura_ms = agora_ms;
  float litros = 0;
  tem_leitura = LerLitros(&litros);
  if (tem_leitura) {
    ultimos_litros = litros;
    ultimo_pct = caixa::Percentual(litros, cortes.capacidade);
  }
  consumo.Update(agora_ms, tem_leitura, ultimos_litros);
  if (cortes.Update(agora_ms, tem_leitura, ultimos_litros)) RegistrarCorte();
  switch (alerta.Update(tem_leitura, ultimo_pct)) {
    case caixa::Evento::kEntrouBaixo: EnviarAlerta("nivel-baixo"); break;
    case caixa::Evento::kEntrouCritico: EnviarAlerta("nivel-critico"); break;
    case caixa::Evento::kVoltouNormal: EnviarAlerta("voltou-normal"); break;
    case caixa::Evento::kSemSensor: EnviarAlerta("sem-sensor"); break;
    case caixa::Evento::kSensorVoltou: EnviarAlerta("sensor-voltou"); break;
    case caixa::Evento::kNenhum: break;
  }
  AtualizarSaidas(agora_ms);
}
