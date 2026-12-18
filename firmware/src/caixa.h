// caixa-que-avisa — núcleo de cálculo do firmware (lógica pura).
//
// Mesma semântica do simulador (simulator/src/caixa.ts): distância do
// ultrassônico vira altura, altura vira litros pela geometria, consumo
// médio projeta autonomia, alerta com histerese e registro de cortes
// da rede inferidos. Sem Arduino aqui: teste nativo Unity em host.
#pragma once

#include <cstdint>

namespace caixa {

constexpr float kLimiarBaixoPct = 30.0f;
constexpr float kLimiarCriticoPct = 15.0f;
constexpr float kHisteresePct = 5.0f;
constexpr float kZonaMortaCm = 20.0f;   // JSN-SR04T
constexpr float kAlcanceMaxCm = 450.0f;
constexpr float kRecargaMinLitros = 30.0f;
constexpr uint64_t kCorteMinMs = 120ULL * 60 * 1000;

struct Geometria {
  bool cilindrica;
  float altura_util_cm;
  float diametro_cm;     // cilíndrica
  float largura_cm;      // retangular
  float comprimento_cm;  // retangular
};

float AreaCm2(const Geometria& g);
float CapacidadeLitros(const Geometria& g);
float LitrosPorAltura(float altura_agua_cm, const Geometria& g);

// Distância sensor→lâmina (cm) → altura de água (cm). false = eco
// perdido/inválido (zona morta, além do alcance/fundo, NaN): o
// chamador trata como sem leitura, nunca como nível inventado.
bool AlturaDeDistancia(float distancia_cm, float altura_sensor_cm,
                       const Geometria& g, float* altura_cm);

// Mediana de até 9 amostras válidas (validas[i]=false ignora).
bool Mediana(const float* amostras, const bool* validas, int n, float* saida);

float Percentual(float litros, float capacidade);

enum class Estado { kNormal, kBaixo, kCritico, kSemSensor };
enum class Evento {
  kNenhum, kEntrouBaixo, kEntrouCritico, kVoltouNormal, kSemSensor,
  kSensorVoltou
};

Estado Classificar(float pct);

// Alerta com histerese: baixo a ≤30%, sai a ≥35%; crítico a ≤15%,
// sai a ≥20%. Sem sensor preserva o estado anterior.
struct AlertaTracker {
  Estado estado = Estado::kNormal;
  bool sem_sensor = false;
  Evento Update(bool tem_leitura, float pct);
};

// Consumo médio (L/h) por quedas entre leituras válidas vizinhas e
// autonomia projetada; false = sem estimativa suficiente.
struct ConsumoTracker {
  float ultimo_litros = 0;
  uint64_t ultimo_ms = 0;
  bool tem_ultimo = false;
  double queda_litros = 0;
  uint64_t queda_ms = 0;
  void Update(uint64_t agora_ms, bool tem_leitura, float litros);
  bool LitrosPorHora(float* lph) const;
};
bool AutonomiaHoras(float litros, float consumo_lph, float* horas);

// Registro de cortes da rede (inferido): ≥2 h sem recarga (subida
// ≥30 L) abaixo de 90%. Nível idêntico por >6 h = sensor travado.
struct CorteTracker {
  float capacidade = 1000.0f;
  uint64_t ultima_recarga_ms = 0;
  bool iniciado = false;
  float ultimo_litros = 0;
  bool tem_ultimo = false;
  bool corte_aberto = false;
  uint64_t corte_inicio_ms = 0;
  float corte_menor_pct = 100.0f;
  uint32_t total_cortes = 0;
  uint64_t ultimo_fechado_duracao_ms = 0;
  float ultimo_fechado_menor_pct = 100.0f;
  uint64_t mesmo_valor_desde_ms = 0;
  bool mesmo_valor_ativo = false;
  bool nivel_travado = false;

  // true quando um corte acabou de fechar (registrar na NVS).
  bool Update(uint64_t agora_ms, bool tem_leitura, float litros);
};

}  // namespace caixa
